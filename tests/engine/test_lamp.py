"""LAMP: the single writer of a lamp. Claims over the central bus domain ``lamp`` are arbitrated
(central lock / off / on > hand pause > priority, newest on a tie > base state); a losing claim
stays registered, a hand change becomes the base and is learned (``LEARN``), the base comes back
with its colour, the state survives a restart (FakeClock)."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks.lamp import Lamp
from custom_components.yaac.blocks.lamp_core import parse_claim
from custom_components.yaac.engine.central import RULES, CentralBus, CentralSource
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import ValidationError
from custom_components.yaac.engine.manager import Manager

from .helpers import Rig, plan
from .test_manager import FakeIO

T0 = 100000.0


def light(bri: float, ct: int | None = None, hs: list[float] | None = None) -> dict[str, Any]:
    return {
        "on": bri > 0,
        "bri": bri,
        "mode": "ct" if ct else "hs" if hs else "bri",
        "ct": ct,
        "hs": hs,
        "rgb": None,
    }


def claim(
    source: str = "mgr/m:s1",
    prio: float = 50,
    kind: str = "manual",
    ts: float | None = None,
    scene: Any = 1,
    src: str = "p/m",
    up_s: float | None = None,
    down_s: float | None = None,
    **level: Any,
) -> dict[str, Any]:
    c: dict[str, Any] = {
        "src": src,
        "source": source,
        "scene": scene,
        "prio": prio,
        "kind": kind,
        "level": level or {"bri": 60, "ct": 2700},
    }
    if ts is not None:
        c["ts"] = ts
    if up_s is not None:
        c["up_s"] = up_s
    if down_s is not None:
        c["down_s"] = down_s
    return c


def empty(source: str = "mgr/m:s1", scene: Any = 1, src: str = "p/m") -> dict[str, Any]:
    """The level-less room-empty claim: ends the hand pause, releases the claim of its key."""
    return {"src": src, "source": source, "scene": scene, "kind": "auto", "room_empty": True}


def rig(params: dict[str, Any] | None = None, restore: dict[str, Any] | None = None) -> Rig:
    p = plan(
        [
            ("st", "IN_LIGHT"),
            ("l", "LAMP", {"lamp": "wz", "up_s": 2, "down_s": 4, **(params or {})}),
        ],
        ["st.OUT>l.STATE"],
    )
    r = Rig(p, start=T0, restore=restore)
    r.set(st=light(40, ct=2400))
    return r


def bus(r: Rig, *claims: dict[str, Any], **flags: bool) -> None:
    r.rt.set_hidden("l", "_central", {"claims": list(claims), "sources": [], **flags})


def out(r: Rig, port: str = "OUT") -> Any:
    return r.out("l", port)


def data(bri: int, **extra: Any) -> dict[str, Any]:
    return {"brightness_pct": bri, **extra}


# -- claims and arbitration ---------------------------------------------------------------
def test_claim_is_written_with_its_fade() -> None:
    r = rig()
    assert out(r) is None  # nothing claimed: the lamp is not driven
    bus(r, claim(up_s=3, bri=60, ct=2700))
    assert out(r) == data(60, color_temp_kelvin=2700, transition=3)
    assert out(r, "OWNER") == "p/m:1"
    assert out(r, "ON") is True and out(r, "BRI") == 60


def test_default_fade_times_of_the_lamp() -> None:
    r = rig()
    bus(r, claim(bri=60))
    assert out(r) == data(60, transition=2)  # up_s default


def test_higher_priority_wins_and_the_loser_stays_registered() -> None:
    r = rig()
    bus(r, claim("a", prio=20, kind="auto", bri=30), claim("b", prio=50, bri=80, up_s=1))
    assert out(r)["brightness_pct"] == 80
    assert out(r, "STATUS")["claims"] == 2
    # the winner ends: the auto claim takes over with its own fade
    bus(r, claim("a", prio=20, kind="auto", bri=30, down_s=7))
    assert out(r) == data(30, transition=7)
    assert out(r, "OWNER") == "p/m:1"


def test_equal_priority_newest_wins() -> None:
    r = rig()
    bus(r, claim("a", prio=50, ts=T0 + 5, bri=20), claim("b", prio=50, ts=T0 + 9, bri=70))
    assert out(r)["brightness_pct"] == 70
    bus(r, claim("a", prio=50, ts=T0 + 11, bri=20), claim("b", prio=50, ts=T0 + 9, bri=70))
    assert out(r)["brightness_pct"] == 20


def test_arrival_time_is_the_tie_break_without_ts() -> None:
    r = rig()
    bus(r, claim("a", bri=20))
    r.clock.advance(5)
    bus(r, claim("a", bri=20), claim("b", bri=70))
    assert out(r)["brightness_pct"] == 70


def test_malformed_claims_are_ignored() -> None:
    assert parse_claim({"level": {"ct": 2700}}) is None
    assert parse_claim("x") is None
    r = rig()
    bus(r, {"src": "p/m", "source": "x"}, claim(bri=40))
    assert out(r)["brightness_pct"] == 40


def test_claims_for_other_lamps_are_ignored() -> None:
    r = rig()
    bus(r, {**claim(bri=90), "lamp": "other"})
    assert out(r) is None
    bus(r, {**claim(bri=90), "lamp": "wz"})
    assert out(r)["brightness_pct"] == 90


# -- the base state -----------------------------------------------------------------------
def test_base_comes_back_with_colour_and_the_down_time_of_the_ended_claim() -> None:
    r = rig()
    r.clock.advance(20)
    bus(r, claim(bri=80, hs=[30, 90], up_s=1, down_s=9))
    assert out(r)["hs_color"] == [30.0, 90.0]
    r.clock.advance(20)
    bus(r)  # the claim ends
    assert out(r) == data(40, color_temp_kelvin=2400, transition=9)
    assert out(r, "WHY") == "No claim left: back to the state before"
    # the lamp is not ours any more
    assert out(r, "OWNER") == "" and out(r, "STATUS")["owned"] is False


def test_base_off_when_the_lamp_was_off() -> None:
    r = rig()
    r.set(st=light(0))
    r.clock.advance(20)
    bus(r, claim(bri=50))
    r.clock.advance(20)
    bus(r)
    assert out(r)["brightness_pct"] == 0


def test_claim_after_restore_snapshots_again() -> None:
    r = rig()
    r.clock.advance(20)
    bus(r, claim(bri=80))
    bus(r)
    r.clock.advance(20)
    r.set(st=light(25, ct=3000))
    bus(r, claim(bri=10, ct=2000))
    r.clock.advance(20)
    bus(r)
    assert out(r) == data(25, color_temp_kelvin=3000, transition=4)


# -- central ------------------------------------------------------------------------------
def test_central_lock_off_on_beat_every_claim() -> None:
    r = rig()
    bus(r, claim(bri=60))
    before = out(r)
    bus(r, claim(bri=95, prio=99), lock=True)
    assert out(r, "WHY").startswith("Central lock")
    assert out(r) == before  # locked: nothing changes
    bus(r, claim(bri=95, prio=99), off=True)
    assert out(r)["brightness_pct"] == 0
    bus(r, claim(bri=10), on=True)
    assert out(r)["brightness_pct"] == 100
    bus(r, claim(bri=10))  # the central ends, the claim is back
    assert out(r)["brightness_pct"] == 10


def test_central_off_then_base() -> None:
    r = rig()
    r.clock.advance(20)
    bus(r, off=True)
    assert out(r)["brightness_pct"] == 0
    bus(r)
    assert out(r) == data(40, color_temp_kelvin=2400, transition=4)


def test_en_false_does_not_write() -> None:
    p = plan(
        [("en", "IN_BOOL"), ("l", "LAMP", {"lamp": "wz"})],
        ["en.OUT>l.EN"],
    )
    r = Rig(p, start=T0)
    r.set(en=False)
    bus(r, claim(bri=60))
    assert out(r) is None
    r.set(en=True)
    assert out(r)["brightness_pct"] == 60


# -- hand pause and LEARN -----------------------------------------------------------------
def settle(r: Rig) -> None:
    r.clock.advance(15)  # write settling (hand_settle 10 s + transition)


def hand(r: Rig, state: dict[str, Any]) -> None:
    r.set(st=state)
    r.clock.advance(6)  # stays longer than 5 s


def test_hand_change_pauses_auto_claims_until_room_empty() -> None:
    r = rig()
    bus(r, claim("auto", prio=20, kind="auto", scene=2, bri=60, ct=2700))
    settle(r)
    hand(r, light(90, ct=2700))
    assert out(r, "HAND") is True
    # the hand level is not the base: the state before the first claim stays
    assert out(r, "STATUS")["base"] == {"bri": 40.0, "ct": 2400}
    # the auto claim is suppressed: a new auto level changes nothing
    first = out(r)
    bus(r, claim("auto", prio=20, kind="auto", scene=2, bri=30, ct=2700))
    assert out(r) == first
    # a level-less claim that says the room was empty ends the pause and releases the claim:
    # the lamp goes back to the state before the scene
    bus(r, empty("auto", scene=2))
    assert out(r, "HAND") is False
    assert out(r)["brightness_pct"] == 40 and out(r)["color_temp_kelvin"] == 2400
    assert out(r, "OWNER") == ""


def test_room_empty_claim_with_a_level_still_works() -> None:
    r = rig()
    bus(r, claim("auto", prio=20, kind="auto", scene=2, bri=60, ct=2700))
    settle(r)
    hand(r, light(90, ct=2700))
    bus(r, {**claim("auto", prio=20, kind="auto", scene=2, bri=30, ct=2700), "room_empty": True})
    assert out(r, "HAND") is False and out(r)["brightness_pct"] == 30


def test_level_less_claim_without_room_empty_is_malformed() -> None:
    r = rig()
    bus(r, {"src": "p/m", "source": "x", "kind": "auto", "prio": 20})
    assert out(r) is None and out(r, "STATUS")["claims"] == 0


def test_hand_level_is_kept_while_the_claims_that_hold_the_lamp_are_paused() -> None:
    r = rig()
    bus(r, claim("auto", prio=20, kind="auto", scene=2, bri=60, ct=2700))
    settle(r)
    hand(r, light(90, ct=2700))
    r.clock.advance(60)
    assert out(r, "OWNER") == "" and out(r, "HAND") is True
    assert out(r)["brightness_pct"] == 60  # no echo of the hand level, not pulled back to the base
    # ... but a second hand change is not the base either
    hand(r, light(20, ct=2000))
    assert out(r, "STATUS")["base"] == {"bri": 40.0, "ct": 2400}
    bus(r, empty("auto", scene=2))
    assert out(r)["brightness_pct"] == 40


def test_hand_change_without_a_claim_becomes_the_new_base() -> None:
    r = rig()
    bus(r, claim("auto", prio=20, kind="auto", scene=2, bri=60, ct=2700))
    settle(r)
    bus(r)  # the claim ends: the lamp is back at its base (40 %, 2400 K) and not ours any more
    assert out(r)["brightness_pct"] == 40 and out(r, "STATUS")["owned"] is False
    r.set(st=light(75, ct=2600))  # a hand change while no claim holds the lamp
    r.clock.advance(30)
    assert out(r, "HAND") is False and out(r, "LEARN") is None
    # the next claim snapshots the lamp as it is now: that is the base it returns to
    bus(r, claim("auto", prio=20, kind="auto", scene=2, bri=60, ct=2700))
    settle(r)
    assert out(r, "STATUS")["base"] == {"bri": 75.0, "ct": 2600}
    bus(r)
    assert out(r)["brightness_pct"] == 75 and out(r)["color_temp_kelvin"] == 2600


def test_hand_change_is_not_overwritten_by_a_manual_claim_but_a_new_one_wins() -> None:
    r = rig()
    bus(r, claim("cine", bri=20, ct=2200))
    settle(r)
    hand(r, light(55, ct=2200))
    writes = out(r)
    bus(r, claim("cine", bri=20, ct=2200))  # the same claim again: still suppressed
    assert out(r) == writes
    bus(r, claim("cine", bri=55, ct=2200))  # the manager stored the learned level: nothing new
    assert out(r) == writes  # the lamp is at 55 already: no write
    bus(r, claim("cine", bri=55, ct=2200), claim("dinner", bri=35, ct=2400))
    assert out(r)["brightness_pct"] == 35  # a claim that arrives later is not suppressed


def test_hand_change_during_a_scene_claim_emits_learn() -> None:
    r = rig()
    bus(r, claim("cine", scene=7, bri=20, ct=2200))
    assert out(r, "LEARN") is None
    settle(r)
    hand(r, light(55, ct=2300))
    learn = out(r, "LEARN")
    assert learn["scene"] == 7 and learn["lamp"] == "wz"
    assert learn["source"] == "cine" and learn["src"] == "p/m"
    assert learn["level"] == {"bri": 55.0, "ct": 2300}


def test_hand_off_is_learned_as_off() -> None:
    r = rig()
    bus(r, claim("cine", scene=7, bri=20))
    settle(r)
    hand(r, light(0))
    assert out(r, "LEARN")["level"] == {"bri": 0.0}
    assert out(r, "HAND") is True


def test_hand_change_without_a_scene_emits_no_learn() -> None:
    r = rig()
    bus(r, claim("x", scene=None, bri=20))
    settle(r)
    hand(r, light(60))
    assert out(r, "HAND") is True and out(r, "LEARN") is None


def test_no_hand_detection_during_the_settling_time() -> None:
    r = rig()
    bus(r, claim(bri=60))
    r.clock.advance(3)
    r.set(st=light(10))  # the lamp still travels to the target
    r.clock.advance(6)
    assert out(r, "HAND") is False


def test_claim_ending_during_a_hand_pause_keeps_the_hand_level() -> None:
    r = rig()
    bus(r, claim(bri=60))
    settle(r)
    hand(r, light(90))
    bus(r)  # the claim ends without room_empty: the lamp stays as the user set it (no write back)
    assert out(r, "OWNER") == ""
    assert out(r)["brightness_pct"] != 40


# -- fade with colour ---------------------------------------------------------------------
def test_step_fade_blends_the_colour() -> None:
    r = rig({"fade_mode": "steps", "fade_step_s": 1})
    r.clock.advance(20)
    bus(r, claim(bri=80, ct=4000, up_s=8))
    seen: list[dict[str, Any]] = []
    for _ in range(12):
        r.clock.advance(1)
        d = out(r)
        if not seen or seen[-1] != d:
            seen.append(d)
    assert seen[-1] == data(80, color_temp_kelvin=4000)
    cts = [d["color_temp_kelvin"] for d in seen]
    assert cts == sorted(cts) and 2400 < cts[1] < 4000  # blended from the lamp's 2400 K
    assert [d["brightness_pct"] for d in seen] == sorted(d["brightness_pct"] for d in seen)
    assert all("transition" not in d for d in seen)


def test_step_fade_back_to_the_base_colour() -> None:
    r = rig({"fade_mode": "steps", "fade_step_s": 1})
    r.clock.advance(20)
    bus(r, claim(bri=80, ct=4000, up_s=1, down_s=6))
    r.clock.advance(20)
    r.set(st=light(80, ct=4000))  # the lamp reports what was commanded
    bus(r)
    r.clock.advance(3)
    mid = out(r)
    assert 40 < mid["brightness_pct"] < 80 and 2400 < mid["color_temp_kelvin"] < 4000
    r.clock.advance(10)
    assert out(r) == data(40, color_temp_kelvin=2400)


# -- retain -------------------------------------------------------------------------------
def test_restart_keeps_base_pause_and_claims() -> None:
    r = rig()
    c = claim("cine", prio=50, scene=3, bri=20, ct=2200)
    a = claim("auto", prio=20, kind="auto", scene=2, bri=60)
    bus(r, c, a)
    settle(r)
    hand(r, light(55, ct=2200))
    kept = r.rt.retained_states(every=True)
    r2 = rig(restore=kept)
    r2.clock.advance(1)
    assert out(r2, "HAND") is True
    assert out(r2, "STATUS")["base"] == {"bri": 40.0, "ct": 2400}
    assert out(r2, "STATUS")["claims"] == 2
    # the managers deliver the claims again: the pause holds, the base comes back after them
    bus(r2, c, a)
    assert out(r2, "HAND") is True
    bus(r2)
    assert out(r2, "OWNER") == ""


def test_retained_claims_are_dropped_when_nobody_delivers() -> None:
    r = rig()
    bus(r, claim(bri=60))
    kept = r.rt.retained_states(every=True)
    r2 = rig(restore=kept)
    r2.clock.advance(1)
    assert out(r2, "STATUS")["claims"] == 1
    r2.clock.advance(40)  # the grace time of the managers is over
    assert out(r2, "STATUS")["claims"] == 0


def test_retained_claim_keeps_the_light_over_a_restart() -> None:
    r = rig()
    c = claim(bri=60, ct=2700)
    bus(r, c)
    kept = r.rt.retained_states(every=True)
    r2 = rig(restore=kept)
    r2.clock.advance(1)
    assert out(r2, "OWNER") == "p/m:1"
    bus(r2, c)
    assert out(r2, "OWNER") == "p/m:1"


# -- the bus ------------------------------------------------------------------------------
def test_bus_delivers_claims_of_several_sources_to_one_target() -> None:
    sent: list[Any] = []
    b = CentralBus(FakeClock(T0), lambda t, v: None, lambda d, t, v: sent.append((d, t, v)))
    lamp = ("p", "l")
    b.update(("p", "m1"), {"claims": [claim("a", bri=30)]}, [lamp], domain="lamp")
    b.update(
        ("p", "m2"),
        {"claims": [claim("a", bri=70)], "lock": False, "off": True},
        [lamp],
        domain="lamp",
    )
    dom, target, value = sent[-1]
    assert (dom, target) == ("lamp", lamp)
    assert [c["src"] for c in value["claims"]] == ["p/m1", "p/m2"]  # one per source, same name
    assert value["off"] is True and value["lock"] is False
    assert [s["block"] for s in value["sources"]] == ["m1", "m2"]
    b.release(("p", "m2"))  # the manager stops: its claims are gone at once
    assert [c["src"] for c in sent[-1][2]["claims"]] == ["p/m1"]
    b.release(("p", "m1"))
    assert sent[-1][2] is None


def test_claims_of_two_sources_with_the_same_name_do_not_collide() -> None:
    r = rig()
    bus(r, {**claim("s1", bri=30), "src": "p/m1"}, {**claim("s1", bri=70), "src": "p/m2"})
    assert out(r, "STATUS")["claims"] == 2


def test_lamp_rules_registered() -> None:
    assert "lamp" in RULES
    src = CentralSource({"claims": "nope"}, [], domain="lamp")
    assert RULES["lamp"].merge([(("p", "m"), src)], 0.0)["claims"] == []


# -- params and the duplicate check -------------------------------------------------------
def test_check_params() -> None:
    assert Lamp.check_params({"lamp": "wz", "entity": "light.wz"}) == []
    assert Lamp.check_params({}) != []
    assert Lamp.check_params({"lamp": "x", "entity": "switch.x"}) != []
    assert Lamp.check_params({"lamp": "x", "fade_mode": "no"}) != []


def lamp_plan(pid: str, *blocks: tuple[str, dict[str, Any]]) -> dict[str, Any]:
    return {
        "id": pid,
        "name": pid,
        "enabled": False,
        "blocks": [{"id": b, "type": "LAMP", "params": p} for b, p in blocks],
        "wires": [],
    }


def manager() -> Manager:
    mgr = Manager(FakeClock(), FakeIO())
    mgr.load([])
    mgr.start()
    return mgr


def test_duplicate_lamp_id_or_entity_is_refused() -> None:
    mgr = manager()
    mgr.save(lamp_plan("a", ("l1", {"lamp": "wz", "entity": "light.wz"})))
    with pytest.raises(ValidationError, match="lamp 'wz' already used by LAMP l1 in plan 'a'"):
        mgr.save(lamp_plan("b", ("l1", {"lamp": "wz"})))
    with pytest.raises(ValidationError, match="entity 'light.wz' already used"):
        mgr.save(lamp_plan("b", ("l1", {"lamp": "other", "entity": "light.wz"})))
    with pytest.raises(ValidationError, match="already used by l1"):
        mgr.save(lamp_plan("c", ("l1", {"lamp": "x"}), ("l2", {"lamp": "x"})))
    mgr.save(lamp_plan("b", ("l1", {"lamp": "kueche", "entity": "light.kueche"})))
    # saving a plan again does not collide with itself
    state = mgr.get("a")
    mgr.save(state.data, int(state.data["rev"]))


def test_equal_brightness_session_start_uses_up_time_and_restore_the_down_time() -> None:
    r = rig()
    r.set(st=light(60, hs=[272.0, 78.0]))
    r.clock.advance(20)
    bus(r, claim(bri=60, ct=2700, up_s=3, down_s=9))
    assert out(r) == data(60, color_temp_kelvin=2700, transition=3)
    r.clock.advance(20)
    bus(r)  # the claim ends: back to the purple 60 %, equal brightness
    assert out(r)["transition"] == 9


# -- garbage colour temperature, learning must not undo a hand change -------------------------
def test_garbage_colour_temperature_is_unknown() -> None:
    from custom_components.yaac.blocks import light_core as core
    from custom_components.yaac.engine.io import light_data

    assert core.level_from_data({"bri": 24, "ct": 15}) == {"bri": 24.0}
    assert core.level_from_data({"bri": 24, "color_temp_kelvin": 30000}) == {"bri": 24.0}
    assert core.level_from_data({"bri": 24, "ct": 3289}) == {"bri": 24.0, "ct": 3289}
    assert core.clean_state(light(24, ct=15)) == {"on": True, "bri": 24.0}
    d = light_data("on", {"brightness": 128, "color_mode": "color_temp", "color_temp_kelvin": 15})
    assert d is not None and d["ct"] is None and d["mode"] == "bri"


def test_hand_change_with_garbage_ct_learns_brightness_only() -> None:
    r = rig()
    bus(r, claim("cine", scene=7, bri=20, ct=2200))
    settle(r)
    hand(r, light(55, ct=15))
    assert out(r, "LEARN")["level"] == {"bri": 55.0, "ct": 2200}  # the scene colour is kept


# -- review fixes: no echo write, stale reports, colour-only hand changes ----------------------
def test_hand_adopt_writes_no_echo_and_learns() -> None:
    r = rig()
    bus(r, claim("cine", scene=7, bri=60, ct=2700))
    settle(r)
    before = out(r)
    hand(r, light(80, ct=2700))
    assert out(r, "HAND") is True and out(r, "LEARN")["level"] == {"bri": 80.0, "ct": 2700}
    assert out(r) == before  # OUT unchanged: nothing is written to the lamp


def test_stale_constant_state_after_write_is_no_hand_change() -> None:
    r = rig()
    r.set(st=light(23.9, ct=2700))  # a bulb that reports a mid-fade value and then never again
    bus(r, claim("cine", scene=7, bri=60, ct=2700))
    r.clock.advance(60)
    assert out(r, "HAND") is False and out(r, "LEARN") is None
    assert out(r)["brightness_pct"] == 60


def test_real_change_after_settle_is_hand_change_without_echo() -> None:
    r = rig()
    r.set(st=light(23.9, ct=2700))
    bus(r, claim("cine", scene=7, bri=60, ct=2700))
    r.clock.advance(60)
    assert out(r, "HAND") is False
    first = out(r)
    hand(r, light(35, ct=2700))
    assert out(r, "HAND") is True and out(r, "LEARN")["level"] == {"bri": 35.0, "ct": 2700}
    assert out(r) == first


def test_colour_only_hand_change_across_modes() -> None:
    r = rig()
    r.set(st=light(60, ct=2700))
    bus(r, claim("cine", scene=7, bri=60, ct=2700))
    settle(r)
    hand(r, light(60, hs=[0.0, 100.0]))
    assert out(r, "HAND") is True
    assert out(r, "LEARN")["level"] == {"bri": 60.0, "hs": [0.0, 100.0]}


def test_same_colour_in_hs_and_rgb_is_no_deviation() -> None:
    from custom_components.yaac.blocks.lamp_core import _col_dev

    assert _col_dev(("hs", [0.0, 100.0]), ("rgb", [255.0, 0.0, 0.0])) is False
    assert _col_dev(("hs", [0.0, 100.0]), ("rgb", [0.0, 255.0, 0.0])) is True
    assert _col_dev(("ct", 2700), ("rgb", [255.0, 160.0, 60.0])) is True


def test_time_curve_comes_back_after_room_empty_following_a_hand_change() -> None:
    r = rig()
    ts = T0 + 1
    bus(r, claim("curve", kind="time", prio=10, scene=3, ts=ts, bri=30, ct=2700))
    settle(r)
    hand(r, light(70, ct=2700))
    assert out(r, "HAND") is True
    # the curve moves (same stamp, other level): still held back by the hand change
    bus(r, claim("curve", kind="time", prio=10, scene=3, ts=ts, bri=35, ct=2700))
    r.clock.advance(1)
    assert out(r, "HAND") is True
    bus(r, empty("curve", scene=3))
    assert out(r, "HAND") is False
    bus(r, claim("curve", kind="time", prio=10, scene=3, ts=ts, bri=40, ct=2700))
    assert out(r)["brightness_pct"] == 40


def test_clearing_the_learned_level_applies_the_scene_level() -> None:
    r = rig()
    ts = T0 + 1
    bus(r, claim("cine", scene=7, ts=ts, bri=20, ct=2200))
    settle(r)
    hand(r, light(55, ct=2200))
    assert out(r, "HAND") is True
    # CLEAR_LEARN: the manager republishes the claim with the scene level (same stamp)
    bus(r, claim("cine", scene=7, ts=ts, bri=25, ct=2200))
    r.clock.advance(1)
    assert out(r)["brightness_pct"] == 25


# -- return to the level before a hand change must reach the lamp (OUT_DATA writes on change) --
@pytest.mark.parametrize("mode", ["transition", "steps"])
def test_return_to_the_same_level_after_a_hand_change_is_written(mode: str) -> None:
    r = rig({"fade_mode": mode, "up_s": 0, "down_s": 0} if mode == "steps" else {"fade_mode": mode})
    r.set(st=light(60, ct=2700))
    ts = T0 + 1
    bus(r, claim("cine", scene=7, ts=ts, bri=60, ct=2700))
    settle(r)
    seen = [out(r)]
    hand(r, light(30, ct=2700))
    assert out(r, "HAND") is True and out(r) == seen[0]  # no echo
    # a manual claim again with the same level (new stamp): the lamp must be driven back
    bus(r, claim("cine", scene=7, ts=ts + 100, bri=60, ct=2700))
    r.clock.advance(10)
    after = out(r)
    assert after is not None and after != seen[0]  # a changed value: OUT_DATA sends it
    assert after["brightness_pct"] == 60


def test_empty_learn_message_does_not_mark_the_lamp_invalid() -> None:
    r = rig()
    bus(r, claim(bri=60, ct=2700))
    assert out(r, "LEARN") is None  # no hand change learned: no message
    assert r.rt.status["l"] == "ok"


def test_unclaimed_lamp_without_out_is_not_invalid() -> None:
    r = rig()
    bus(r)
    assert out(r, "OUT") is None  # nobody drives the lamp: nothing to write
    assert r.rt.status["l"] == "ok"


# -- editor preview -----------------------------------------------------------------------
def preview(r: Rig, level: dict[str, Any] | None, ttl: float = 60.0) -> None:
    blk = r.rt.blocks["l"]
    assert blk.set_preview(level, ttl)  # type: ignore[attr-defined]
    r.rt.set_hidden("l", "_ha", {"preview": r.clock.now()})


def test_preview_beats_claims_expires_and_the_claim_comes_back() -> None:
    r = rig()
    r.clock.advance(20)
    bus(r, claim(bri=60, ct=2700, down_s=5))
    assert out(r)["brightness_pct"] == 60
    preview(r, {"bri": 90, "hs": [200, 80]})
    assert out(r)["brightness_pct"] == 90 and out(r, "OWNER") == "preview"
    assert out(r, "WHY") == "Preview in the scene editor"
    r.clock.advance(61)  # no refresh: expired, the claim is back
    bus(r, claim(bri=60, ct=2700, down_s=5))
    assert out(r) == data(60, color_temp_kelvin=2700, transition=5)
    assert out(r, "OWNER") == "p/m:1"


def test_preview_cancel_returns_to_base_and_is_not_retained() -> None:
    r = rig()
    r.clock.advance(20)
    preview(r, {"bri": 80})
    assert out(r)["brightness_pct"] == 80
    assert "preview" not in str(r.rt.blocks["l"].get_state())  # type: ignore[attr-defined]
    preview(r, None)
    bus(r)
    assert out(r)["brightness_pct"] == 40  # the base before the preview


def test_preview_is_no_hand_change_and_not_learned() -> None:
    r = rig()
    r.clock.advance(20)
    bus(r, claim(bri=60))
    preview(r, {"bri": 90})
    r.set(st=light(90))  # the lamp shows the preview
    for _ in range(30):
        r.clock.advance(2)
        preview(r, {"bri": 90})
    assert out(r, "HAND") is False and out(r, "LEARN") is None


def test_central_lock_beats_the_preview() -> None:
    r = rig()
    bus(r, claim(bri=60))
    before = out(r)
    bus(r, claim(bri=60), lock=True)
    preview(r, {"bri": 100})
    assert out(r) == before


def test_malformed_preview_is_refused() -> None:
    r = rig()
    assert r.rt.blocks["l"].set_preview({"ct": 2700}) is False  # type: ignore[attr-defined]
