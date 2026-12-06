"""ROOM_RAISE: per-room setpoint raise in heat-pump boost after the setpoint learner, with cap,
overheat / sun guard, minimum boost length, cooling off by default and the learner pause
(FakeClock)."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

H = 3600.0


def rig(params: dict[str, Any] | None = None, **start: Any) -> Rig:
    p = plan(
        [
            ("ofs", "IN_REAL"),
            ("sp", "IN_REAL"),
            ("troom", "IN_REAL"),
            ("sun", "IN_REAL"),
            ("bh", "IN_REAL"),
            ("rr", "ROOM_RAISE", params or {}),
        ],
        [
            "ofs.OUT>rr.OFS",
            "sp.OUT>rr.SP",
            "troom.OUT>rr.T_ROOM",
            "sun.OUT>rr.SUN",
            "bh.OUT>rr.BOOST_H",
        ],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(**{"ofs": 0.0, "sp": 21.0, "troom": 21.0, "sun": 0.0, "bh": 3.0, **start})
    return r


def o(r: Rig, port: str = "OUT") -> Any:
    return r.out("rr", port)


def test_raise_follows_the_boost_with_the_room_value() -> None:
    r = rig({"room_k": 0.8})
    assert (o(r), o(r, "RAISE"), o(r, "WHY"), o(r, "LEARN")) == (21.0, 0.0, "off", True)
    r.set(ofs=1.0)  # SG_READY.ROOM_OFS: boost (the global k does not matter here)
    assert (o(r), o(r, "RAISE"), o(r, "WHY")) == (21.8, 0.8, "raise")
    assert o(r, "LEARN") is False
    r.set(sp=21.5)  # the learned / scheduled setpoint moves: the raise stays on top
    assert o(r) == 22.3
    r.set(ofs=0.0)
    assert (o(r), o(r, "RAISE")) == (21.5, 0.0)


def test_room_with_zero_k_does_not_take_part() -> None:
    r = rig({"room_k": 0.0}, ofs=1.0)
    assert (o(r, "RAISE"), o(r, "WHY"), o(r, "LEARN")) == (0.0, "no_raise", True)


def test_cap_at_room_max() -> None:
    r = rig({"room_k": 1.5, "room_max_c": 22.0}, sp=21.0, troom=20.8)
    r.set(ofs=1.0)
    assert (o(r), o(r, "RAISE"), o(r, "WHY")) == (22.0, 1.0, "max")
    r.set(sp=22.5)  # setpoint already above the cap: no raise, never lowered
    assert (o(r), o(r, "RAISE")) == (22.5, 0.0)


def test_short_boost_blocks_are_skipped() -> None:
    r = rig({"min_boost_h": 2.0}, bh=0.5)
    r.set(ofs=1.0)
    assert (o(r, "RAISE"), o(r, "WHY")) == (0.0, "short")
    r.set(bh=3.0)  # decided at the start of the block: stays skipped
    assert o(r, "RAISE") == 0.0
    r.set(ofs=0.0)
    r.set(ofs=1.0)  # a new, long block
    assert o(r, "RAISE") == 1.0


def test_unwired_boost_length_and_sun_are_not_checked() -> None:
    p = plan(
        [("ofs", "IN_REAL"), ("sp", "IN_REAL"), ("rr", "ROOM_RAISE")],
        ["ofs.OUT>rr.OFS", "sp.OUT>rr.SP"],
    )
    r = Rig(p)
    r.set(ofs=1.0, sp=20.0)
    assert (o(r), o(r, "WHY")) == (21.0, "raise")


def test_overheat_and_sun_guard() -> None:
    r = rig({"margin_k": 0.5}, troom=21.6)
    r.set(ofs=1.0)  # already 0.6 K above the setpoint: no raise in this block
    assert (o(r, "RAISE"), o(r, "WHY")) == (0.0, "warm")
    r.set(ofs=0.0, troom=21.0)
    r.set(ofs=1.0)
    assert o(r, "RAISE") == 1.0
    r.set(troom=22.5)  # setpoint + raise + margin reached (sun through the window)
    assert (o(r, "RAISE"), o(r, "WHY")) == (0.0, "warm")
    r.set(troom=21.0)  # not again within the same block (no flapping thermostat writes)
    assert o(r, "RAISE") == 0.0
    r.set(ofs=0.0)
    r.set(ofs=1.0)
    assert o(r, "RAISE") == 1.0
    r.set(sun=450.0)  # strong irradiance: the raise ends
    assert (o(r, "RAISE"), o(r, "WHY")) == (0.0, "sun")
    r.set(ofs=0.0)
    r.set(ofs=1.0)
    assert (o(r, "RAISE"), o(r, "WHY")) == (0.0, "sun")


def test_cooling_raise_off_by_default_and_mirrored_when_on() -> None:
    r = rig(ofs=-1.0)
    assert (o(r, "RAISE"), o(r, "WHY")) == (0.0, "cool_off")
    r = rig({"cool": True}, ofs=-1.0, sp=24.0, troom=24.0)
    assert (o(r), o(r, "RAISE")) == (23.0, -1.0)
    r.set(troom=22.4)  # overcooled past raise + margin
    assert (o(r, "RAISE"), o(r, "WHY")) == (0.0, "warm")


def test_learner_pause_during_and_after_the_raise() -> None:
    r = rig({"learn_pause_h": 3.0})
    r.set(ofs=1.0)
    assert o(r, "LEARN") is False
    r.clock.advance(2 * H)
    r.set(ofs=0.0)
    assert o(r, "LEARN") is False
    r.clock.advance(3 * H - 10)
    assert o(r, "LEARN") is False
    r.clock.advance(11)  # woken at the end of the pause
    assert o(r, "LEARN") is True


def test_retain() -> None:
    r = rig()
    r.set(ofs=1.0)
    state = r.rt.blocks["rr"].get_state()
    assert state["active"] is True and state["block"] is True
    r2 = rig(ofs=1.0, bh=0.1)  # a fresh start would skip this short block
    r2.rt.blocks["rr"].set_state(state)
    r2.set(troom=21.1)  # the restored block keeps its decision (no new start check)
    assert o(r2, "RAISE") == 1.0


def test_learner_does_not_learn_the_raise_or_the_hand_back() -> None:
    """ROOM_RAISE after SETPOINT_LEARN: the learner's SP is the raised commanded value and
    its EN is LEARN. YAAC's raise moves ACT towards SP (own write) and a resident turning the
    thermostat back during the raise is not counted (learner paused)."""
    p = plan(
        [
            ("ofs", "IN_REAL"),
            ("base", "IN_REAL"),
            ("act", "IN_REAL"),
            ("rr", "ROOM_RAISE"),
            ("sl", "SETPOINT_LEARN", {"hold_s": 600}),
        ],
        [
            "ofs.OUT>rr.OFS",
            "base.OUT>rr.SP",
            "rr.OUT>sl.SP",
            "rr.LEARN>sl.EN",
            "act.OUT>sl.ACT",
        ],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(ofs=0.0, base=21.0, act=21.0)
    r.set(ofs=1.0)
    r.set(act=22.0)  # the thermostat follows YAAC's raised write
    r.clock.advance(1200)
    r.set(act=21.0)  # the resident turns it back during the raise
    r.clock.advance(1200)
    learner = r.rt.blocks["sl"]
    assert learner.counts == {}
    r.set(ofs=0.0)
    r.clock.advance(4 * H)  # pause over: a real manual change counts again
    r.set(act=22.0)
    r.clock.advance(1200)
    assert learner.counts != {}
