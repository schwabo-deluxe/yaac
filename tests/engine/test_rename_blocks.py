"""Lossless block rename: wires, retained state, links and sim data follow the new id."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import ValidationError
from custom_components.yaac.engine.manager import ConflictError, Manager
from custom_components.yaac.engine.rename import apply_renames, check_renames, remap_key

from .test_manager import FakeIO, latch_plan


def running() -> tuple[Manager, FakeClock, FakeIO]:
    clock, io = FakeClock(), FakeIO()
    io.states.update({"input_boolean.yaac_test_a": "off", "input_boolean.yaac_test_r": "off"})
    mgr = Manager(clock, io)
    mgr.load([latch_plan()])
    mgr.start()
    io.set("input_boolean.yaac_test_a", "on")
    io.set("input_boolean.yaac_test_a", "off")  # latch set, off delay running
    clock.advance(200)
    return mgr, clock, io


def rev(mgr: Manager, pid: str = "l") -> int:
    return int(mgr.get(pid).data.get("rev", 0))


def test_rename_keeps_retained_state_and_wires() -> None:
    mgr, clock, io = running()
    state = mgr.rename_blocks("l", rev(mgr), {"tof": "off_delay", "rs": "latch"})
    ids = {b["id"] for b in state.data["blocks"]}
    assert {"off_delay", "latch"} <= ids and not ({"tof", "rs"} & ids)
    wires = {(tuple(w["from"]), tuple(w["to"])) for w in state.data["wires"]}
    assert (("a", "OUT"), ("latch", "S")) in wires
    assert (("off_delay", "Q"), ("o", "IN")) in wires
    assert "tof" not in mgr.retained["l"] and "rs" not in mgr.retained["l"]
    assert "off_delay" in mgr.retained["l"] and "latch" in mgr.retained["l"]
    # the restarted plan restored the states: latch set, off delay goes on (600 - 200 s)
    assert mgr.value("l", "latch", "Q1") is True
    assert mgr.value("l", "off_delay", "Q") is True
    clock.advance(390)
    assert mgr.value("l", "off_delay", "Q") is True
    clock.advance(20)
    assert mgr.value("l", "off_delay", "Q") is False
    assert rev(mgr) == 1


def test_stale_rev_is_a_conflict_and_changes_nothing() -> None:
    mgr, _, _ = running()
    with pytest.raises(ConflictError):
        mgr.rename_blocks("l", rev(mgr) + 5, {"tof": "x"})
    with pytest.raises(ConflictError):
        mgr.rename_blocks("l", None, {"tof": "x"})
    assert "tof" in mgr.retained["l"]
    assert rev(mgr) == 0


@pytest.mark.parametrize(
    "renames, text",
    [
        ({"nope": "x"}, "no such block"),
        ({"tof": ""}, "empty"),
        ({"tof": "a b"}, "only letters"),
        ({"tof": "a"}, "already used"),
        ({"tof": "z", "rs": "z"}, "already used"),
    ],
)
def test_invalid_renames_are_rejected(renames: dict[str, str], text: str) -> None:
    mgr, _, _ = running()
    with pytest.raises(ValidationError) as err:
        mgr.rename_blocks("l", rev(mgr), renames)
    assert text in str(err.value)
    assert rev(mgr) == 0 and "tof" in mgr.retained["l"]


def test_swap_and_noop() -> None:
    mgr, _, _ = running()
    assert check_renames(mgr.get("l").data, {"a": "a"}) == {}
    state = mgr.rename_blocks("l", rev(mgr), {"a": "r", "r": "a"})
    wires = {(tuple(w["from"]), tuple(w["to"])) for w in state.data["wires"]}
    assert (("r", "OUT"), ("rs", "S")) in wires and (("a", "OUT"), ("rs", "R1")) in wires
    assert mgr.rename_blocks("l", rev(mgr), {"tof": "tof"}).data["rev"] == rev(mgr)


def test_saved_plan_with_renames_moves_retained() -> None:
    mgr, _, _ = running()
    new = apply_renames(mgr.get("l").data, {"tof": "slow"})
    mgr.save(new, rev(mgr), renames={"tof": "slow"})
    assert "slow" in mgr.retained["l"] and "tof" not in mgr.retained["l"]
    assert mgr.value("l", "slow", "Q") is True


def test_on_rename_hook_runs_before_restart_with_clean_map() -> None:
    mgr, _, _ = running()
    calls: list[tuple[str, dict[str, str], bool]] = []
    mgr.on_rename = lambda pid, m: calls.append((pid, dict(m), mgr.get(pid).runtime is not None))
    mgr.rename_blocks("l", rev(mgr), {"tof": "slow", "rs": "rs"})
    assert calls == [("l", {"tof": "slow"}, True)]


def test_links_signals_and_scenarios_follow() -> None:
    clock, io = FakeClock(), FakeIO()
    mgr = Manager(clock, io)
    target = {"plan": "p", "block": "old"}
    mgr.load(
        [
            {
                "id": "p",
                "name": "P",
                "blocks": [
                    {"id": "old", "type": "AND"},
                    {"id": "c", "type": "CENTRAL_SHADE", "params": {"targets": [target]}},
                ],
                "wires": [],
                "sim": {
                    "signals": {"old": {"kind": "const", "value": 1}},
                    "scenarios": [
                        {
                            "name": "s",
                            "overrides": [
                                {"dt": 1, "kind": "force", "key": "old.OUT", "value": 1},
                                {"dt": 2, "kind": "release", "key": "old"},
                                {"dt": 3, "kind": "force", "key": "other.OUT", "value": 1},
                            ],
                        }
                    ],
                },
            },
            {
                "id": "q",
                "name": "Q",
                "blocks": [
                    {
                        "id": "c2",
                        "type": "CENTRAL_SHADE",
                        "params": {
                            "targets": [
                                {"plan": "p", "block": "old"},
                                {"plan": "q", "block": "old"},
                            ]
                        },
                    }
                ],
                "wires": [],
            },
        ]
    )
    state = mgr.rename_blocks("p", 0, {"old": "new"})
    d = state.data
    c: dict[str, Any] = next(b for b in d["blocks"] if b["id"] == "c")
    assert c["params"]["targets"] == [{"plan": "p", "block": "new"}]
    assert list(d["sim"]["signals"]) == ["new"]
    keys = [o["key"] for o in d["sim"]["scenarios"][0]["overrides"]]
    assert keys == ["new.OUT", "new", "other.OUT"]
    other = mgr.get("q").data
    assert other["blocks"][0]["params"]["targets"] == [
        {"plan": "p", "block": "new"},
        {"plan": "q", "block": "old"},
    ]
    assert other["rev"] == 1


def test_remap_key_covers_block_type_inner_blocks() -> None:
    assert remap_key("ti", {"ti": "thermal_id"}) == "thermal_id"
    assert remap_key("ti/inner", {"ti": "thermal_id"}) == "thermal_id/inner"
    assert remap_key("tix", {"ti": "thermal_id"}) == "tix"
