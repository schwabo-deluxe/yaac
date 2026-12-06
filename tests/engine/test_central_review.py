"""Regression tests of the review of the central blinds (lock vs. position feedback, start order,
command ids over a reboot, protection over commands, sheets, day_end, retained timers)."""

from __future__ import annotations

import copy
from datetime import datetime
from typing import Any

from custom_components.yaac.blocks import blind_central
from custom_components.yaac.engine import calendar as cal
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.manager import Manager

from .helpers import Rig, plan
from .test_builtin_snippets import BERLIN
from .test_central_shade import ENV, IN, central_plan, pulse, shaded, start, status, target_plan
from .test_manager import FakeIO


def test_lock_with_position_feedback_does_not_turn_into_hand() -> None:
    tp = target_plan()
    tp["blocks"][0]["params"]["env"] = {**ENV, "pos_blind": 100.0}
    mgr, io, clock = start([tp, central_plan()], lock=True)
    clock.advance(20 * 60)  # the shading starts under the lock, the blind does not move
    st = status(mgr)
    assert st["pos_blind"] is None and st["hand_blind"] is False
    io.set(IN + "lock", False)
    clock.advance(1)
    st = status(mgr)
    assert st["hand_blind"] is False
    assert st["pos_blind"] in (0.0, 0.4)  # drives to the shading position
    assert "hand" not in str(st["why_blind"]).lower()


def test_start_order_does_not_end_a_lock_for_a_moment() -> None:
    mgr, io, clock = start([target_plan(), central_plan()])
    shaded(mgr, clock)
    io.set(IN + "lock", True)
    clock.advance(60)
    assert status(mgr)["pos_blind"] is None
    seen: list[Any] = []
    orig = mgr._on_output

    def spy(state: Any, bid: str, value: Any) -> None:
        if state.id == "t" and isinstance(value, dict):
            seen.append(value.get("pos_blind"))
        orig(state, bid, value)

    mgr._on_output = spy  # type: ignore[method-assign]
    mgr.stop()
    clock.advance(5)
    mgr.start()  # the target plan is listed first, the central plan must start before it
    clock.advance(2)
    assert [p for p in seen if p is not None] == []  # never driven while the lock holds
    assert status(mgr)["central"] is True and status(mgr)["pos_blind"] is None
    mgr.reload([copy.deepcopy(p.data) for p in mgr.plans.values()])
    clock.advance(2)
    assert [p for p in seen if p is not None] == []


def test_commands_work_after_a_reboot_with_a_lower_clock() -> None:
    clock1 = FakeClock(1_000_000.0)
    io1 = FakeIO()
    mgr1 = Manager(clock1, io1)
    mgr1.load([target_plan(), central_plan()])
    mgr1.start()
    pulse(io1, "up", clock1)
    assert status(mgr1)["hand_blind"] is True
    retained = copy.deepcopy(mgr1.retained)
    plans = [copy.deepcopy(p.data) for p in mgr1.plans.values()]
    # reboot: a new manager whose clock starts from 0 again (a monotonic clock)
    clock2, io2 = FakeClock(0.0), FakeIO()
    mgr2 = Manager(clock2, io2)
    mgr2.load(plans)
    mgr2.retained = retained
    mgr2.start()
    pulse(io2, "auto", clock2)
    assert status(mgr2)["hand_blind"] is False
    pulse(io2, "down", clock2)
    assert status(mgr2)["hand_blind"] is True  # the new command ran


def test_local_wind_guard_ranks_above_a_central_command() -> None:
    tp = target_plan()
    tp["blocks"][0]["params"]["env"] = {**ENV, "gust": 90.0}
    mgr, io, clock = start([tp, central_plan()])
    clock.advance(11 * 60)
    assert status(mgr)["wind_blind"] is True
    pulse(io, "down", clock)
    st = status(mgr)
    assert st["pos_blind"] not in (0.0, 0.4) and st["hand_blind"] is False


def test_sheet_off_with_the_central_block_releases_its_states() -> None:
    c = central_plan()
    for b in c["blocks"]:
        b["sheet"] = "s2"
    c["sheets"] = [{"id": "s1", "name": "A"}, {"id": "s2", "name": "B"}]
    mgr, io, clock = start([target_plan(), c])
    shaded(mgr, clock)
    mgr.central_set("c", "z", "lock", True)
    assert status(mgr)["pos_blind"] is None
    sheets = [{"id": "s1", "name": "A"}, {"id": "s2", "name": "B", "enabled": False}]
    mgr.set_sheets("c", sheets, mgr.plans["c"].plan.rev)
    clock.advance(1)
    assert status(mgr).get("central") is False and status(mgr)["pos_blind"] in (0.0, 0.4)


def test_day_end_keeps_the_position_over_a_switch_point_until_midnight() -> None:
    mgr, io, clock = start([target_plan(), central_plan(central_hand_until="day_end")])
    pulse(io, "up", clock)  # before the shading starts: its switch point is still to come
    assert status(mgr)["hand_blind"] is True
    clock.advance(11 * 60)  # the shading would start now and end a manual position
    assert status(mgr)["hand_blind"] is True and status(mgr)["shade_blind"] is True
    midnight = blind_central.end_of_day(clock.now())
    clock.advance(midnight - clock.now() - 60)
    assert status(mgr)["hand_blind"] is True
    clock.advance(180)
    assert status(mgr)["hand_blind"] is False


def test_rules_hand_still_ends_at_the_switch_point() -> None:
    mgr, io, clock = start([target_plan(), central_plan()])
    pulse(io, "up", clock)
    clock.advance(11 * 60)
    assert status(mgr)["hand_blind"] is False  # (the old behaviour of a manual position)


def test_end_of_day_on_days_of_23_and_25_hours() -> None:
    old = (cal.SITE.tz, cal.SITE.lat, cal.SITE.lon)
    cal.configure(BERLIN, 48.14, 11.58)
    try:
        for noon, nxt in (
            (datetime(2026, 3, 29, 12, 0, tzinfo=BERLIN), datetime(2026, 3, 30, tzinfo=BERLIN)),
            (datetime(2026, 10, 25, 12, 0, tzinfo=BERLIN), datetime(2026, 10, 26, tzinfo=BERLIN)),
        ):
            assert blind_central.end_of_day(noon.timestamp()) == nxt.timestamp()
    finally:
        cal.SITE.tz, cal.SITE.lat, cal.SITE.lon = old


def test_a_manual_move_after_a_central_command_ends_the_central_origin() -> None:
    s = {"hand": True, "settle_until": 0.0, "t_cmd": 0.0, "wind": False, "shade": False}
    cst: dict[str, Any] = {"hand_c": True, "c_pos": 100.0, "c_emit": 100.0}
    out: dict[str, Any] = {"pos": None, "tilt": None, "why": "x"}
    cen = {"lock": False, "wind": False, "shade_off": False}
    tx = {k: k for k in ("why_central_hand",)}
    blind_central.after(cen, s, cst, out, tx, 300.0, 100.0)  # still there: stays central
    assert cst["hand_c"] is True and out["pos"] == 100.0
    out = {"pos": None, "tilt": None, "why": "x"}
    blind_central.after(cen, s, cst, out, tx, 400.0, 40.0)  # somebody moved it
    assert cst["hand_c"] is False and out["pos"] is None


def test_wind_hold_and_ha_position_are_retained_and_commands_capped() -> None:
    p = plan(
        [("w", "IN_BOOL"), ("z", "CENTRAL_SHADE", {"protect_hold_min": 10.0})], ["w.OUT>z.WIND"]
    )
    rig = Rig(p)
    block: Any = rig.rt.blocks["z"]
    rig.set(w=True)
    rig.set(w=False)
    rig.clock.advance(120)
    block.ha_pos = 35.0
    saved = rig.rt.retained_states()
    rig2 = Rig(p, restore=saved)
    block2: Any = rig2.rt.blocks["z"]
    assert block2.bus_states()["wind"] is True  # the hold goes on after a restart
    assert block2.ha_pos == 35.0
    rig2.clock.advance(481)
    assert block2.bus_states()["wind"] is False
    q = plan([("pos", "IN_REAL"), ("z", "CENTRAL_SHADE")], ["pos.OUT>z.POS"])
    rig3 = Rig(q)
    for v in range(1, 200):
        rig3.set(pos=float(v % 100) + 1)
    assert len(rig3.rt.blocks["z"]._cmds) <= 20  # type: ignore[attr-defined]


def test_bus_forgets_commands_and_reports_of_deleted_plans() -> None:
    mgr, io, clock = start([target_plan(), central_plan()])
    shaded(mgr, clock)
    pulse(io, "up", clock)
    hub = mgr.central_hub
    assert ("t", "b") in hub.bus.cmds and ("c", "z") in hub._sent_items
    mgr.delete("c")
    clock.advance(1)
    assert ("t", "b") not in hub.bus.cmds and ("t", "b") not in hub.bus._sent
    assert ("c", "z") not in hub._sent_items


def test_room_falls_back_to_the_title_of_the_area() -> None:
    t = target_plan()
    t["blocks"][0]["params"].pop("room")
    t["blocks"][0].update(x=100.0, y=100.0)
    t["blocks"].append(
        {"id": "f", "type": "FRAME", "x": 0.0, "y": 0.0, "comment": "Kitchen",
         "params": {"width": 400, "height": 300}}
    )  # fmt: skip
    t["blocks"].append(
        {"id": "g", "type": "FRAME", "x": 500.0, "y": 0.0, "comment": "Hall",
         "params": {"width": 400, "height": 300}}
    )  # fmt: skip
    mgr, io, clock = start([t, central_plan()])
    (cand,) = mgr.central_hub.candidates("shading")
    assert cand["room"] == "Kitchen"
    t["blocks"][0]["params"]["title"] = "South window"
    mgr.save(t, rev=mgr.plans["t"].plan.rev)
    assert mgr.central_hub.candidates("shading")[0]["room"] == "South window"
    t["blocks"][0]["params"] = {"env": ENV}
    t["blocks"][0].update(x=900.0, y=900.0)
    mgr.save(t, rev=mgr.plans["t"].plan.rev)
    assert mgr.central_hub.candidates("shading")[0]["room"] == "Room t"  # the plan name
