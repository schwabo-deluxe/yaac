"""SG_READY: contacts, priorities, hold times, lock limits and the daily budget (FakeClock)."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.engine import sg_rules
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

FAST = {"hold_min": 1, "boost_hold_min": 2, "lock_max_min": 5, "lock_pause_min": 3}


def rig(params: dict[str, Any] | None = None) -> Rig:
    p = plan(
        [
            ("lock", "IN_BOOL"),
            ("boost", "IN_BOOL"),
            ("force", "IN_BOOL"),
            ("en", "IN_BOOL"),
            ("sg", "SG_READY", {**FAST, **(params or {})}),
        ],
        ["lock.OUT>sg.LOCK", "boost.OUT>sg.BOOST", "force.OUT>sg.FORCE", "en.OUT>sg.EN"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(lock=False, boost=False, force=False, en=True)
    return r


def st(r: Rig) -> Any:
    return r.out("sg", "STATE")


def test_contacts_and_decode_round_trip() -> None:
    for state in (1, 2, 3, 4):
        for swap in (False, True):
            assert sg_rules.decode(*sg_rules.contacts(state, swap), swap) == state
    assert sg_rules.contacts(1) == (True, False)
    assert sg_rules.contacts(1, True) == (False, True)


def test_priorities_and_outputs() -> None:
    r = rig()
    assert st(r) == 2
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, False)
    r.set(boost=True)
    assert st(r) == 3  # normal held long ago: at once
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, True)
    r.set(force=True)
    assert st(r) == 4  # 3 <-> 4 at once
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (True, True)
    r.set(lock=True)
    assert st(r) == 4  # S5: an economic lock waits for the boost hold
    r.clock.advance(120.01)
    assert st(r) == 1
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (True, False)


def test_short_boost_pulse_still_holds_boost_hold_min() -> None:
    r = rig()
    r.set(boost=True)
    r.clock.advance(5)
    r.set(boost=False)
    assert st(r) == 3
    r.clock.advance(110)
    assert st(r) == 3
    r.clock.advance(5.01)  # woken at 120 s
    assert st(r) == 2


def test_force_without_use_force_gives_boost_and_swap() -> None:
    r = rig({"use_force": False, "swap": True})
    r.set(force=True)
    assert st(r) == 3
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (True, False)


def test_en_false_returns_to_normal_after_hold() -> None:
    r = rig()
    r.set(boost=True)
    r.set(en=False)
    assert st(r) == 3
    r.clock.advance(120.01)
    assert st(r) == 2


def test_lock_ends_at_max_then_pause() -> None:
    r = rig()
    r.set(lock=True)
    assert st(r) == 1
    r.clock.advance(300.01)  # lock_max 5 min
    assert st(r) == 2
    assert r.out("sg", "LOCK_LEFT") < 360 - 4.9
    r.clock.advance(170)
    assert st(r) == 2  # pause 3 min
    r.clock.advance(10.01)
    assert st(r) == 1


def test_lock_released_respects_hold() -> None:
    r = rig()
    r.set(lock=True)
    r.clock.advance(20)
    r.set(lock=False)
    assert st(r) == 1  # hold_min 1 min
    r.clock.advance(40.01)
    assert st(r) == 2


def test_daily_lock_budget_and_midnight_reset() -> None:
    r = rig({"lock_max_min": 60, "lock_pause_min": 0, "lock_day_max_min": 90})
    r.set(lock=True)
    r.clock.advance(3600.01)
    assert st(r) == 2  # single lock used up
    r.clock.advance(60.01)  # no pause, but hold_min in normal
    assert st(r) == 1
    r.clock.advance(1800.01)
    assert st(r) == 2  # daily budget used up
    assert r.out("sg", "LOCK_LEFT") == 0
    r.clock.advance(86460 - r.clock.now())  # just past local midnight: budget back
    assert st(r) == 1
    assert r.out("sg", "LOCK_LEFT") > 80


def test_retain_keeps_machine_state() -> None:
    r = rig()
    r.set(lock=True)
    r.clock.advance(120)
    r.set(boost=True)  # an execution accounts the 120 s
    state = r.rt.blocks["sg"].get_state()
    assert state["m_state"] == 1
    r2 = rig()
    r2.rt.blocks["sg"].set_state(state)
    r2.set(lock=True)
    assert st(r2) == 1
    assert r2.rt.blocks["sg"].m.lock_s >= 120


def test_lock_from_normal_is_immediate_and_from_boost_waits_for_the_hold() -> None:
    """S5: a price lock 30 s after a boost start does not stop the compressor inside its
    minimum run time; from normal it starts at once."""
    r = rig()
    r.set(lock=True)
    assert st(r) == 1
    r = rig()
    r.set(boost=True)
    r.clock.advance(30)
    r.set(lock=True)
    assert st(r) == 3
    r.clock.advance(60)
    assert st(r) == 3
    r.clock.advance(30.01)  # woken when boost_hold_min (2 min) has passed
    assert st(r) == 1


def test_en_false_releases_a_lock_at_once() -> None:
    """S5: EN false ends a running lock at once, not after hold_min."""
    r = rig({"hold_min": 10})
    r.set(lock=True)
    assert st(r) == 1
    r.clock.advance(10)
    r.set(en=False)
    assert st(r) == 2
    assert (r.out("sg", "SG1"), r.out("sg", "SG2")) == (False, False)


def test_room_offset_in_boost_and_force_with_sign_by_season() -> None:
    """ROOM_OFS = +boost_room_k in boost / force (heating), −boost_room_k with COOL, else 0."""
    p = plan(
        [
            ("boost", "IN_BOOL"),
            ("force", "IN_BOOL"),
            ("lock", "IN_BOOL"),
            ("cool", "IN_BOOL"),
            ("sg", "SG_READY", {**FAST, "boost_room_k": 1.5}),
        ],
        ["boost.OUT>sg.BOOST", "force.OUT>sg.FORCE", "lock.OUT>sg.LOCK", "cool.OUT>sg.COOL"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(boost=False, force=False, lock=False, cool=False)
    assert r.out("sg", "ROOM_OFS") == 0.0
    r.set(boost=True)
    assert r.out("sg", "ROOM_OFS") == 1.5
    r.set(force=True)
    assert st(r) == 4 and r.out("sg", "ROOM_OFS") == 1.5
    r.set(cool=True)
    assert r.out("sg", "ROOM_OFS") == -1.5
    r.set(force=False, boost=False)
    r.clock.advance(120.01)
    assert st(r) == 2 and r.out("sg", "ROOM_OFS") == 0.0
    r.set(lock=True)
    assert st(r) == 1 and r.out("sg", "ROOM_OFS") == 0.0


def test_room_offset_default_is_one_kelvin() -> None:
    r = rig()
    r.set(boost=True)
    assert r.out("sg", "ROOM_OFS") == 1.0
