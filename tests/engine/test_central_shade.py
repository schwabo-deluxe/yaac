"""CENTRAL_SHADE and the central bus: two plans (central + target BLINDS) in the manager with a
FakeClock. States are re-delivered on a target start, commands run once and are never replayed,
a stopped central releases its states (protection held 5 min), several centrals merge."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.engine.central import PROTECT_HOLD_S
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.manager import Manager

from .helpers import Rig, plan
from .test_manager import FakeIO, setup

ENV = {
    "elev": 40.0, "az": 180.0, "sun": 1000.0, "t_max": 30.0, "t_room": 20.0,
    "presence": False, "home": 1, "gust": 0.0,
}  # fmt: skip
IN = "input_boolean.yaac_test_"


def target_plan(pid: str = "t", **params: Any) -> dict[str, Any]:
    return {
        "id": pid,
        "name": f"Room {pid}",
        "enabled": True,
        "blocks": [
            {"id": "b", "type": "BLINDS", "params": {"env": ENV, "room": "Living", **params}}
        ],
        "wires": [],
    }


def central_plan(
    pid: str = "c",
    targets: list[tuple[str, str]] | None = None,
    prefix: str = "",
    **params: Any,
) -> dict[str, Any]:
    tl = [{"plan": a, "block": b} for a, b in (targets if targets is not None else [("t", "b")])]
    blocks: list[dict[str, Any]] = [
        {"id": "z", "type": "CENTRAL_SHADE", "params": {"targets": tl, **params}}
    ]
    wires = []
    for port in ("UP", "DOWN", "AUTO", "SHADE_NOW", "SHADE_OFF", "LOCK", "WIND", "FROST", "RAIN"):
        bid = "i_" + port.lower()
        ent = IN + prefix + port.lower()
        blocks.append({"id": bid, "type": "IN_BOOL", "params": {"entity_id": ent}})
        wires.append({"from": [bid, "OUT"], "to": ["z", port]})
    return {"id": pid, "name": f"Central {pid}", "enabled": True, "blocks": blocks, "wires": wires}


def status(mgr: Manager, pid: str = "t") -> dict[str, Any]:
    rt = mgr.plans[pid].runtime
    assert rt is not None
    out = rt.get_output("b", "status")
    assert isinstance(out, dict)
    return out


def start(plans: list[dict[str, Any]], **states: Any) -> tuple[Manager, FakeIO, FakeClock]:
    mgr, io, clock, _ = setup()
    for k, v in states.items():
        io.set(IN + k, v)
    mgr.load(plans)
    mgr.start()
    return mgr, io, clock


def shaded(mgr: Manager, clock: FakeClock) -> None:
    clock.advance(11 * 60)  # t_on_min
    assert status(mgr)["pos_blind"] == 0.0


def pulse(io: FakeIO, key: str, clock: FakeClock) -> None:
    io.set(IN + key, True)
    clock.advance(1)
    io.set(IN + key, False)
    clock.advance(1)


def test_no_central_no_change_in_status_keys() -> None:
    mgr, _, clock = start([target_plan()])
    shaded(mgr, clock)
    assert "central" not in status(mgr)


def test_lock_stops_the_output_and_ends_with_a_resend() -> None:
    mgr, io, clock = start([target_plan(), central_plan()], up=False, lock=False)
    shaded(mgr, clock)
    io.set(IN + "lock", True)
    st = status(mgr)
    assert st["pos_blind"] is None and st["central"] is True
    assert "lock" in str(status(mgr)["why_blind"]).lower()
    io.set(IN + "lock", False)
    clock.advance(1)
    assert status(mgr)["pos_blind"] == 0.4  # drives to the target again (sent again)


def test_central_up_is_a_hand_position_that_ends_like_a_local_one() -> None:
    mgr, io, clock = start([target_plan(), central_plan()])
    shaded(mgr, clock)
    pulse(io, "up", clock)
    st = status(mgr)
    assert st["pos_blind"] in (100.0, 99.6) and st["hand_blind"] is True
    assert "central" in str(st["why_blind"]).lower()
    clock.advance(61 * 60)  # t_release_min without presence
    assert status(mgr)["hand_blind"] is False


def test_central_auto_ends_the_central_position() -> None:
    mgr, io, clock = start([target_plan(), central_plan()])
    shaded(mgr, clock)
    pulse(io, "up", clock)
    assert status(mgr)["hand_blind"] is True
    pulse(io, "auto", clock)
    assert status(mgr)["hand_blind"] is False
    assert status(mgr)["pos_blind"] in (0.0, 0.4)


def test_command_is_not_replayed_when_the_target_restarts() -> None:
    mgr, io, clock = start([target_plan(), central_plan()])
    shaded(mgr, clock)
    pulse(io, "up", clock)
    pulse(io, "auto", clock)
    assert status(mgr)["hand_blind"] is False
    mgr.save(target_plan(), rev=mgr.plans["t"].plan.rev)  # restart of the target plan
    clock.advance(0.5)
    assert status(mgr)["hand_blind"] is False  # the command did not run again
    pulse(io, "lock", clock)  # a state change delivers the merged value again
    assert status(mgr)["hand_blind"] is False


def test_command_for_a_stopped_target_is_lost() -> None:
    off = {**target_plan(), "enabled": False}
    mgr, io, clock = start([off, central_plan()])
    pulse(io, "down", clock)
    mgr.set_enabled("t", True)
    clock.advance(1)
    assert status(mgr)["hand_blind"] is False


def test_state_reaches_a_target_that_starts_later() -> None:
    off = {**target_plan(), "enabled": False}
    mgr, io, clock = start([off, central_plan()], lock=True)
    mgr.set_enabled("t", True)
    assert status(mgr)["central"] is True


def test_stopped_central_releases_states_and_holds_wind_protection() -> None:
    mgr, io, clock = start([target_plan(), central_plan(protect_hold_min=0)])
    shaded(mgr, clock)
    io.set(IN + "lock", True)
    io.set(IN + "wind", True)
    assert status(mgr)["pos_blind"] is None  # lock wins over the protection
    io.set(IN + "lock", False)
    clock.advance(1)
    assert status(mgr)["wind_blind"] is True and status(mgr)["pos_blind"] in (100.0, 99.6)
    mgr.set_enabled("c", False)
    clock.advance(1)
    assert status(mgr)["wind_blind"] is True  # held
    clock.advance(PROTECT_HOLD_S + 30)
    assert status(mgr)["wind_blind"] is False


def test_stopped_central_releases_the_lock_at_once() -> None:
    mgr, io, clock = start([target_plan(), central_plan()], lock=True)
    assert status(mgr)["pos_blind"] is None
    mgr.set_enabled("c", False)
    clock.advance(0.5)
    assert status(mgr).get("central") is False


def test_save_of_the_central_plan_keeps_the_lock() -> None:
    mgr, io, clock = start([target_plan(), central_plan()], lock=True)
    mgr.save(central_plan(), rev=mgr.plans["c"].plan.rev)
    clock.advance(0.5)
    assert status(mgr)["central"] is True and status(mgr)["pos_blind"] is None


def test_wind_overrides_a_manual_position_per_blind() -> None:
    mgr, io, clock = start([target_plan(), central_plan()])
    shaded(mgr, clock)
    pulse(io, "down", clock)
    assert status(mgr)["hand_blind"] is True
    io.set(IN + "wind", True)
    clock.advance(1)
    st = status(mgr)
    assert st["wind_blind"] is True and st["pos_blind"] == 100.0 and st["hand_blind"] is False


def test_hand_can_stay_over_the_central_wind() -> None:
    keep = target_plan(blinds=[{"name": "blind", "window": 0, "central_protect_hand": False}])
    mgr, io, clock = start([keep, central_plan()])
    shaded(mgr, clock)
    pulse(io, "down", clock)
    io.set(IN + "wind", True)
    clock.advance(1)
    st = status(mgr)
    assert st["wind_blind"] is True and st["hand_blind"] is True
    assert st["pos_blind"] in (0.0, 0.4)


def test_shade_off_ends_the_shading_at_once() -> None:
    mgr, io, clock = start([target_plan(), central_plan()])
    shaded(mgr, clock)
    io.set(IN + "shade_off", True)
    clock.advance(1)
    assert status(mgr)["shade_blind"] is False
    io.set(IN + "shade_off", False)
    clock.advance(11 * 60)
    assert status(mgr)["shade_blind"] is True


def test_two_centrals_or_the_lock_and_the_last_command_wins() -> None:
    c2 = central_plan("c2", prefix="two_")
    mgr, io, clock = start([target_plan(), central_plan(), c2])
    io.set(IN + "two_lock", True)
    assert status(mgr)["central"] is True
    io.set(IN + "two_lock", False)
    clock.advance(1)
    assert status(mgr)["central"] is False
    pulse(io, "up", clock)
    assert status(mgr)["pos_blind"] in (100.0, 99.6)
    pulse(io, "two_down", clock)
    assert status(mgr)["pos_blind"] in (0.0, 0.4)  # the last command wins


def test_day_end_keeps_the_position_beyond_the_release_time() -> None:
    mgr, io, clock = start([target_plan(), central_plan(central_hand_until="day_end")])
    shaded(mgr, clock)
    pulse(io, "up", clock)
    clock.advance(2 * 3600)
    assert status(mgr)["hand_blind"] is True


def test_feedback_counts_the_targets() -> None:
    mgr, io, clock = start([target_plan(), central_plan(targets=[("t", "b"), ("x", "y")])])
    shaded(mgr, clock)
    rt = mgr.plans["c"].runtime
    assert rt is not None
    assert rt.get_output("z", "N") == 2.0
    assert rt.get_output("z", "N_ON") == 1.0
    assert rt.get_output("z", "N_DOWN") == 1.0
    assert rt.get_output("z", "FAULT") is True  # x/y is missing
    pulse(io, "up", clock)
    assert rt.get_output("z", "N_HAND") == 1.0


def test_feedback_offline_target() -> None:
    off = {**target_plan(), "enabled": False}
    mgr, io, clock = start([off, central_plan()])
    rt = mgr.plans["c"].runtime
    assert rt is not None
    assert rt.get_output("z", "N_ON") == 0.0
    assert "offline" in str(rt.get_output("z", "WHY"))


def test_problems_missing_target_and_stopped_central() -> None:
    mgr, io, clock = start([target_plan(), central_plan(targets=[("t", "b"), ("t", "gone")])])
    probs = mgr.central_problems()
    assert [(p.reason, p.detail) for p in probs] == [("missing_target", "t/gone")]
    mgr.set_enabled("c", False)
    assert [p.reason for p in mgr.central_problems()] == ["missing_target"]  # disabled on purpose


def test_candidates_and_links() -> None:
    mgr, io, clock = start([target_plan(), central_plan()])
    cands = mgr.central_hub.candidates("shading")
    assert [c["block"] for c in cands] == ["b"]
    c = cands[0]
    assert c["room"] == "Living" and c["state"] == "ok" and "lock" in c["features"]
    assert c["also_in"] == [{"plan": "c", "block": "z", "name": "Central c / z"}]
    links = mgr.central_hub.links()
    assert list(links) == ["t/b"] and links["t/b"][0]["running"] is True
    assert links["t/b"][0]["sheet"] == ""  # (a plan without sheets)


# -- the block alone ----------------------------------------------------------------------


def test_lock_runs_out_after_lock_max_h_and_ignores_downtime() -> None:
    p = plan(
        [("z", "CENTRAL_SHADE", {"lock_max_h": 1.0, "LOCK": True})],
        [],
    )
    rig = Rig(p)
    assert rig.out("z", "LOCKED") is True
    rig.clock.advance(1800)
    saved = rig.rt.retained_states()
    rig.clock.advance(1800)
    assert rig.out("z", "LOCKED") is False  # ran out although LOCK is still on
    # a restart: the half hour already counted stays, the downtime does not count
    rig2 = Rig(p, start=10_000.0, restore=saved)
    assert rig2.out("z", "LOCKED") is True
    rig2.clock.advance(1700)
    assert rig2.out("z", "LOCKED") is True
    rig2.clock.advance(200)
    assert rig2.out("z", "LOCKED") is False


def test_edges_do_not_fire_at_the_start_and_pos_fires_on_change() -> None:
    p = plan(
        [("u", "IN_BOOL", {}), ("pos", "IN_REAL", {}), ("z", "CENTRAL_SHADE")],
        ["u.OUT>z.UP", "pos.OUT>z.POS"],
    )
    rig = Rig(p)
    block: Any = rig.rt.blocks["z"]
    assert block.take_cmds() == []
    rig.set(u=True)
    rig.set(pos=10.0)  # the first valid value is no command
    rig.set(pos=40.0)
    rig.set(pos=120.0)
    assert block.take_cmds() == [("up", None), ("pos", 40.0), ("pos", 100.0)]


def test_wind_is_held_for_protect_hold_min() -> None:
    p = plan(
        [("w", "IN_BOOL"), ("z", "CENTRAL_SHADE", {"protect_hold_min": 10.0})], ["w.OUT>z.WIND"]
    )
    rig = Rig(p)
    block: Any = rig.rt.blocks["z"]
    rig.set(w=True)
    assert block.bus_states()["wind"] is True
    rig.set(w=False)
    rig.clock.advance(300)
    assert block.bus_states()["wind"] is True
    rig.clock.advance(400)
    assert block.bus_states()["wind"] is False


def test_rain_is_held_for_protect_hold_min_and_frost_is_not() -> None:
    p = plan(
        [("r", "IN_BOOL"), ("f", "IN_BOOL"), ("z", "CENTRAL_SHADE", {"protect_hold_min": 10.0})],
        ["r.OUT>z.RAIN", "f.OUT>z.FROST"],
    )
    rig = Rig(p)
    block: Any = rig.rt.blocks["z"]
    rig.set(r=True, f=True)
    assert block.bus_states()["rain"] is True and block.bus_states()["frost"] is True
    rig.set(r=False, f=False)
    assert block.bus_states()["frost"] is False  # a state, no hold
    rig.clock.advance(300)
    assert block.bus_states()["rain"] is True
    rig.clock.advance(400)
    assert block.bus_states()["rain"] is False


def test_central_frost_and_rain_reach_the_blinds_and_survive_a_stop() -> None:
    mgr, io, clock = start([target_plan(), central_plan(protect_hold_min=0)])
    shaded(mgr, clock)
    io.set(IN + "frost", True)
    clock.advance(1)
    st = status(mgr)
    assert st["frost"] is True and st["pos_blind"] in (100.0, 99.6)
    io.set(IN + "frost", False)
    clock.advance(1)
    assert status(mgr)["frost"] is False
    io.set(IN + "rain", True)  # this blind does not retract for rain: nothing happens
    clock.advance(1)
    assert status(mgr)["rain"] is False and status(mgr)["pos_blind"] in (0.0, 0.4)
    io.set(IN + "frost", True)
    clock.advance(1)
    mgr.set_enabled("c", False)  # a stopped central holds the protection for a while
    clock.advance(1)
    assert status(mgr)["central"] is True
    clock.advance(PROTECT_HOLD_S + 30)
    assert status(mgr)["frost"] is False and not status(mgr).get("central")
