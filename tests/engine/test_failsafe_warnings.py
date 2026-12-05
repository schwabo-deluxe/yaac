"""Failsafe review step 10 (M10, M11, M12): plan warnings for an entity written by more than one
OUT block, for a message channel nobody receives, and for manual values; manual values end after
``hand_max_h`` hours."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.manager import Manager

from .test_manager import SRC, FakeIO, setup

HOUR = 3600.0
LAMP = "light.yaac_test_lamp"
OTHER = "input_number.yaac_test_other"


def writer(
    pid: str, *outs: tuple[str, str, dict[str, Any]], enabled: bool = True
) -> dict[str, Any]:
    """A plan whose OUT blocks (id, type, params) all follow one IN_REAL (BOOL for OUT_BOOL)."""
    blocks: list[dict[str, Any]] = [
        {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}},
        {"id": "ib", "type": "IN_BOOL", "params": {"entity_id": "input_boolean.yaac_test_b"}},
    ]
    wires = []
    for bid, btype, params in outs:
        blocks.append({"id": bid, "type": btype, "params": params})
        wires.append({"from": ["ib" if btype == "OUT_BOOL" else "i", "OUT"], "to": [bid, "IN"]})
    return {"id": pid, "name": pid.upper(), "enabled": enabled, "rev": 1, "blocks": blocks,
            "wires": wires}  # fmt: skip


def dup(mgr: Manager, pid: str) -> list[str]:
    return [w for w in mgr.get(pid).warnings if "also written" in w]


# -- M10: the same entity written twice ----------------------------------------------------
def test_two_blocks_one_entity_in_one_plan() -> None:
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "1"
    mgr.load([writer("p", ("a", "OUT_REAL", {"entity_id": OTHER}),
                     ("b", "OUT_REAL", {"entity_id": OTHER}))])  # fmt: skip
    mgr.start()
    assert sorted(dup(mgr, "p")) == [
        f"a: {OTHER} is also written by b",
        f"b: {OTHER} is also written by a",
    ]


def test_different_actions_are_no_conflict() -> None:
    """On/off and brightness of one light, position / slats / direction of one cover."""
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "1"
    cover = "cover.yaac_test_blind"
    mgr.load([writer("p",
        ("on", "OUT_BOOL", {"entity_id": LAMP}),
        ("dim", "OUT_REAL", {"entity_id": LAMP}),
        ("pos", "OUT_REAL", {"entity_id": cover}),
        ("tilt", "OUT_REAL", {"entity_id": cover, "cover": "tilt"}),
        ("up", "OUT_REAL", {"entity_id": cover, "cover": "move"}),
        ("down", "OUT_REAL", {"entity_id": cover, "cover": "move"}),
    )])  # fmt: skip
    mgr.start()
    assert dup(mgr, "p") == []


def test_same_cover_position_twice_is_a_conflict() -> None:
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "1"
    cover = "cover.yaac_test_blind"
    mgr.load([writer("p", ("a", "OUT_REAL", {"entity_id": cover}),
                     ("b", "OUT_REAL", {"entity_id": cover}))])  # fmt: skip
    mgr.start()
    assert len(dup(mgr, "p")) == 2


def test_other_enabled_plan_counts_and_the_warning_follows_it() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "1"
    mgr.load([writer("p", ("a", "OUT_REAL", {"entity_id": OTHER})),
              writer("q", ("z", "OUT_REAL", {"entity_id": OTHER})),
              writer("off", ("z", "OUT_REAL", {"entity_id": OTHER}), enabled=False)])  # fmt: skip
    mgr.start()
    # both plans know of each other, the disabled one counts for nobody
    assert dup(mgr, "p") == [f"a: {OTHER} is also written by z of plan 'Q'"]
    assert dup(mgr, "q") == [f"z: {OTHER} is also written by a of plan 'P'"]
    mgr.set_enabled("q", False)
    clock.advance(0)
    assert dup(mgr, "p") == []
    mgr.set_enabled("off", True)  # a plan that starts shows up in the running ones
    assert dup(mgr, "p") == [f"a: {OTHER} is also written by z of plan 'OFF'"]
    assert any("also written" in w for w in mgr.get("off").warnings)


def test_different_entities_and_missing_entity_are_no_conflict() -> None:
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "1"
    mgr.load([writer("p", ("a", "OUT_REAL", {"entity_id": OTHER}),
                     ("b", "OUT_REAL", {"entity_id": "input_number.yaac_test_x"}),
                     ("c", "OUT_REAL", {}), ("d", "OUT_REAL", {}))])  # fmt: skip
    mgr.start()
    assert dup(mgr, "p") == []


def test_a_warning_lists_at_most_three_other_writers() -> None:
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "1"
    outs = [(f"o{n}", "OUT_REAL", {"entity_id": OTHER}) for n in range(6)]
    mgr.load([writer("p", *outs)])
    mgr.start()
    (first,) = [w for w in dup(mgr, "p") if w.startswith("o0:")]
    assert first.endswith("o1, o2, o3, ...")


# -- M12: a channel nobody receives ----------------------------------------------------------
def sender(pid: str = "s", name: str = "push") -> dict[str, Any]:
    return {
        "id": pid, "name": pid, "enabled": True, "rev": 1,
        "blocks": [
            {"id": "i", "type": "IN_BOOL", "params": {"entity_id": "input_boolean.yaac_test_b"}},
            {"id": "t", "type": "B2R"},
            {"id": "m", "type": "SEL_DATA", "params": {"n_inputs": 3, "IN1": {"m": "on"}}},
            {"id": "ro", "type": "REF_OUT_DATA", "params": {"name": name}},
        ],
        "wires": [
            {"from": ["i", "OUT"], "to": ["t", "IN"]},
            {"from": ["t", "OUT"], "to": ["m", "K"]},
            {"from": ["m", "OUT"], "to": ["ro", "IN"]},
        ],
    }  # fmt: skip


def receiver(rtype: str = "REF_IN_DATA", name: str = "push") -> dict[str, Any]:
    return {"id": "n", "name": "Notify", "enabled": True, "rev": 1,
            "blocks": [{"id": "ri", "type": rtype, "params": {"name": name}}],
            "wires": []}  # fmt: skip


def lost(mgr: Manager, pid: str) -> list[str]:
    return [w for w in mgr.get(pid).warnings if "nobody receives" in w]


def test_channel_without_receiver_warns_and_follows_the_receiver() -> None:
    mgr, io, clock, _ = setup()
    io.states["input_boolean.yaac_test_b"] = "off"
    mgr.load([sender(), receiver()])
    mgr.start()
    assert lost(mgr, "s") == []  # the receiver started after the sender: refreshed
    mgr.set_enabled("n", False)
    clock.advance(0)
    (w,) = lost(mgr, "s")
    assert w.startswith("ro: nobody receives message channel 'push'")
    mgr.set_enabled("n", True)
    assert lost(mgr, "s") == []


def test_channel_with_another_name_or_no_receiver_at_all() -> None:
    mgr, io, _clock, _ = setup()
    io.states["input_boolean.yaac_test_b"] = "off"
    mgr.load([sender(), receiver(name="elsewhere")])
    mgr.start()
    assert len(lost(mgr, "s")) == 1
    mgr.load([sender()])
    mgr.start()
    assert len(lost(mgr, "s")) == 1


def test_receiver_in_the_same_plan_counts() -> None:
    mgr, io, _clock, _ = setup()
    io.states["input_boolean.yaac_test_b"] = "off"
    own = sender()
    own["blocks"].append({"id": "ri", "type": "REF_IN_DATA", "params": {"name": "push"}})
    mgr.load([own])
    mgr.start()
    assert lost(mgr, "s") == []


def test_value_references_are_not_channels() -> None:
    """A REF_OUT_REAL nobody reads is not a lost message (and not this warning)."""
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "1"
    p = {"id": "g", "name": "G", "enabled": True, "rev": 1,
         "blocks": [{"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}},
                    {"id": "ro", "type": "REF_OUT_REAL", "params": {"name": "x"}}],
         "wires": [{"from": ["i", "OUT"], "to": ["ro", "IN"]}]}  # fmt: skip
    mgr.load([p])
    mgr.start()
    assert lost(mgr, "g") == []


# -- M11: manual values end ------------------------------------------------------------------
def hand_plan() -> dict[str, Any]:
    return writer("p", ("o", "OUT_REAL", {"entity_id": OTHER}))


def hands(mgr: Manager) -> dict[str, Any]:
    return mgr.snapshot("p")["hands"]


def test_hand_ends_after_the_default_24_hours() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "5"
    mgr.load([hand_plan()])
    mgr.start()
    mgr.set_hand("p", "i", "OUT", on=True, value=20)
    assert io.writes[-1][0] == OTHER and io.writes[-1][2] == 20.0
    clock.advance(24 * HOUR - 1)
    assert hands(mgr) == {"i.OUT": 20.0}
    clock.advance(2)
    assert hands(mgr) == {}
    assert io.writes[-1] == (OTHER, "", 5.0)  # the logic is back
    assert "hand" not in mgr.get("p").data["blocks"][0]
    (entry,) = [e for e in mgr.log.query(kind="hand") if e["text"] == "expired"]
    assert entry["old"] == 20.0 and entry["new"] is None


def test_hand_max_h_zero_never_ends() -> None:
    mgr, io, clock, _ = setup(hand_max_h=0)
    io.states[SRC] = "5"
    mgr.load([hand_plan()])
    mgr.start()
    mgr.set_hand("p", "i", "OUT", on=True, value=20)
    clock.advance(30 * 24 * HOUR)
    assert hands(mgr) == {"i.OUT": 20.0}
    assert any("never ends" in w for w in mgr.get("p").warnings)


def test_a_new_value_starts_the_time_again() -> None:
    mgr, io, clock, _ = setup(hand_max_h=10)
    io.states[SRC] = "5"
    mgr.load([hand_plan()])
    mgr.start()
    mgr.set_hand("p", "i", "OUT", on=True, value=20)
    clock.advance(8 * HOUR)
    mgr.set_hand("p", "i", "OUT", value=21)
    clock.advance(8 * HOUR)
    assert hands(mgr) == {"i.OUT": 21.0}
    mgr.set_hand("p", "i", "OUT", ha=True)  # another field: the time goes on
    clock.advance(2 * HOUR + 1)
    assert hands(mgr) == {}


def test_warning_while_a_manual_value_is_on() -> None:
    mgr, io, _clock, _ = setup()
    io.states[SRC] = "5"
    mgr.load([hand_plan()])
    mgr.start()
    assert not any("manual value" in w for w in mgr.get("p").warnings)
    mgr.set_hand("p", "i", "OUT", on=True, value=20)
    (w,) = [w for w in mgr.get("p").warnings if "manual value" in w]
    assert w == "i.OUT: manual value on since 1970-01-01 00:00 UTC, ends after 24 h"
    mgr.set_hand("p", "i", "OUT", on=False)
    assert not any("manual value" in w for w in mgr.get("p").warnings)


def test_since_is_stored_and_a_restart_goes_on_counting() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "5"
    mgr.load([hand_plan()])
    mgr.start()
    clock.advance(100)
    mgr.set_hand("p", "i", "OUT", on=True, value=20)
    stored = mgr.dump()
    assert stored[0]["blocks"][0]["hand"]["OUT"]["since"] == 100.0
    mgr.stop()

    def restart(at: float) -> tuple[Manager, FakeClock]:
        clock2, io2 = FakeClock(at), FakeIO()
        io2.states[SRC] = "5"
        mgr2 = Manager(clock2, io2)
        mgr2.load(stored)
        mgr2.start()
        return mgr2, clock2

    mgr2, clock2 = restart(23 * HOUR)  # set at 100 s, ends at 24 h + 100 s
    assert hands(mgr2) == {"i.OUT": 20.0}
    clock2.advance(HOUR)
    assert hands(mgr2) == {"i.OUT": 20.0}
    clock2.advance(101)
    assert hands(mgr2) == {}
    mgr3, _ = restart(30 * HOUR)  # ended while YAAC was off: gone before the plan runs
    assert hands(mgr3) == {}
    assert mgr3.get("p").data["blocks"][0].get("hand") is None


def test_a_value_stored_without_a_time_counts_from_the_first_look() -> None:
    mgr, io, clock, _ = setup(hand_max_h=1)
    io.states[SRC] = "5"
    data = hand_plan()
    data["blocks"][0]["hand"] = {"OUT": {"on": True, "value": 20.0, "ha": False}}
    clock.advance(500)
    mgr.load([data])
    mgr.start()
    assert hands(mgr) == {"i.OUT": 20.0}
    clock.advance(HOUR - 1)
    assert hands(mgr) == {"i.OUT": 20.0}
    clock.advance(2)
    assert hands(mgr) == {}


def test_tune_stamps_the_time_and_the_limit_applies_at_once() -> None:
    mgr, io, clock, _ = setup()
    io.states[SRC] = "5"
    mgr.load([hand_plan()])
    mgr.start()
    clock.advance(1000)
    hand = {"OUT": {"on": True, "value": 20.0, "ha": False}}
    state, live = mgr.tune("p", "i", {"hand": hand}, 1)
    assert live and state.data["blocks"][0]["hand"]["OUT"]["since"] == 1000.0
    assert any("manual value" in w for w in state.warnings)
    clock.advance(5 * HOUR)
    mgr.set_hand_max_h(2)  # the options changed: the value is older than that
    assert hands(mgr) == {}
    mgr.set_hand("p", "i", "OUT", on=True, value=3)
    clock.advance(2 * HOUR + 1)
    assert hands(mgr) == {}


def test_disabled_plan_keeps_its_value_until_it_runs_again() -> None:
    mgr, io, clock, _ = setup(hand_max_h=1)
    io.states[SRC] = "5"
    mgr.load([hand_plan()])
    mgr.start()
    mgr.set_hand("p", "i", "OUT", on=True, value=20)
    mgr.set_enabled("p", False)
    clock.advance(3 * HOUR)
    assert mgr.get("p").data["blocks"][0]["hand"]["OUT"]["on"] is True
    mgr.set_enabled("p", True)
    assert hands(mgr) == {}


# -- M13: a poller whose limit is shorter than its interval -----------------------------------
def test_poller_limit_shorter_than_the_interval_is_a_warning() -> None:
    from .test_net_poll import plan as poll_plan
    from .test_net_poll import setup as poll_setup

    mgr, _io, _clock = poll_setup(poll_plan(path="v", interval_s=10, invalid_after_s=8))
    assert any("invalid_after_s" in w for w in mgr.get("p").warnings)
    mgr, _io, _clock = poll_setup(poll_plan(path="v", interval_s=10, invalid_after_s=60))
    assert not any("invalid_after_s" in w for w in mgr.get("p").warnings)
