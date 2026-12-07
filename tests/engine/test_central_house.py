"""The house domain of the central bus (WP-0): one retained state dict goes to a target list; the
last state stays (stale) when its source stops; it is preloaded from retain before any plan
starts; a target without any house state sees "present"; two sources are an error. Uses a test-only
source (``T_HOUSE_SRC``) and consumer (``T_HOUSE_USE``), hidden from the catalog; the real
HOUSE_MODE block comes later."""

from __future__ import annotations

from collections.abc import Iterator
from typing import Any, ClassVar

import pytest

from custom_components.yaac.blocks.base import (
    Block,
    HouseCaps,
    Inputs,
    Outputs,
    register,
    unregister,
)
from custom_components.yaac.engine.central import RULES, HouseRules, house_view
from custom_components.yaac.engine.central_hub import (
    HOUSE_MODE_STOPPED,
    HOUSE_MODE_TWICE,
    MISSING_TARGET,
)
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.types import PortType

from .test_manager import FakeIO, setup

B, R, D, TX = PortType.BOOL, PortType.REAL, PortType.DATA, PortType.TEXT
SRC = "input_number.yaac_test_house_mode"
MODES = {0.0: "present", 1.0: "away", 2.0: "vacation"}


def _state(mode: str, seq: int, since: float) -> dict[str, Any]:
    return {
        "mode": mode,
        "class": "present" if mode == "present" else "away",
        "flags": {"present": mode == "present", "away": mode != "present"},
        "source": "manual",
        "since": since,
        "until": 0.0,
        "hvac": {},
        "seq": seq,
    }


class _Src(Block):
    """Test source: the mode from the input M (0 present, 1 away, 2 vacation), retained."""

    bus_domain: ClassVar[str | None] = "house"
    retain = True
    handles_invalid = True
    internal = True
    inputs: ClassVar[dict[str, PortType]] = {"M": R}
    outputs: ClassVar[dict[str, PortType]] = {"OK": B}
    params: ClassVar[dict[str, Any]] = {"title": "", "targets": []}

    def __init__(self, *a: Any, **kw: Any) -> None:
        super().__init__(*a, **kw)
        self.mode, self.seq, self.since = "present", 0, 0.0

    def get_state(self) -> Any:
        return {"mode": self.mode, "seq": self.seq, "since": self.since}

    def set_state(self, state: Any) -> None:
        if isinstance(state, dict) and isinstance(state.get("mode"), str):
            self.mode, self.seq = state["mode"], int(state.get("seq", 0))
            self.since = float(state.get("since", 0.0))

    @classmethod
    def bus_preload(cls, retained: Any, params: dict[str, Any]) -> dict[str, Any] | None:
        if not isinstance(retained, dict) or not isinstance(retained.get("mode"), str):
            return None
        return _state(
            retained["mode"], int(retained.get("seq", 0)), float(retained.get("since", 0))
        )

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        m = inp.get("M")
        mode = MODES.get(float(m)) if isinstance(m, int | float) else None
        if mode is not None and mode != self.mode:
            self.mode, self.seq = mode, self.seq + 1
            self.since = self.clock.now() if self.clock is not None else 0.0
        return {"OK": True}

    def bus_states(self) -> dict[str, Any]:
        return _state(self.mode, self.seq, self.since)

    def target_list(self) -> list[tuple[str, str]]:
        return [(str(t["plan"]), str(t["block"])) for t in self.p.get("targets", [])]

    def take_cmds(self) -> list[Any]:
        return []


class _Use(Block):
    """Test consumer: shows what the bus delivered to ``_house``."""

    house: ClassVar[HouseCaps | None] = HouseCaps(frozenset({"mode", "hvac"}))
    handles_invalid = True
    internal = True
    inputs: ClassVar[dict[str, PortType]] = {"_house": D}
    hidden_ports: ClassVar[tuple[str, ...]] = ("_house",)
    outputs: ClassVar[dict[str, PortType]] = {"MODE": TX, "STALE": B, "KNOWN": B, "SEQ": R}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        v = house_view(inp.get("_house"))
        return {"MODE": v["mode"], "STALE": v["stale"], "KNOWN": v["known"], "SEQ": float(v["seq"])}


@pytest.fixture(autouse=True)
def _blocks() -> Iterator[None]:
    register("T_HOUSE_SRC")(_Src)
    register("T_HOUSE_USE")(_Use)
    yield
    unregister("T_HOUSE_SRC")
    unregister("T_HOUSE_USE")


def use_plan(pid: str = "r") -> dict[str, Any]:
    return {
        "id": pid,
        "name": f"Room {pid}",
        "enabled": True,
        "blocks": [{"id": "u", "type": "T_HOUSE_USE", "params": {}}],
        "wires": [],
    }


def src_plan(
    pid: str = "h", targets: list[tuple[str, str]] | None = None, **extra: Any
) -> dict[str, Any]:
    tl = [{"plan": a, "block": b} for a, b in (targets if targets is not None else [("r", "u")])]
    return {
        "id": pid,
        "name": f"House {pid}",
        "enabled": True,
        "blocks": [
            {"id": "m", "type": "IN_REAL", "params": {"entity_id": SRC}},
            {"id": "s", "type": "T_HOUSE_SRC", "params": {"targets": tl}},
        ],
        "wires": [{"from": ["m", "OUT"], "to": ["s", "M"]}],
        **extra,
    }


def out(mgr: Manager, port: str, pid: str = "r") -> Any:
    rt = mgr.plans[pid].runtime
    assert rt is not None
    return rt.get_output("u", port)


def boot(
    plans: list[dict[str, Any]], retained: dict[str, Any] | None = None, **states: Any
) -> tuple[Manager, FakeIO, FakeClock]:
    mgr, io, clock, _ = setup()
    for k, v in states.items():
        io.set(k, v)
    mgr.retained = retained or {}
    mgr.load(plans)
    mgr.start()
    return mgr, io, clock


def test_rules_registered_for_all_domains() -> None:
    assert set(RULES) == {"shading", "heating", "light", "house", "lamp"}
    assert RULES["house"] is HouseRules and not HouseRules.commands


def test_house_view_defaults_to_present() -> None:
    v = house_view(None)
    assert (v["mode"], v["class"], v["known"], v["stale"]) == ("present", "present", False, False)
    assert v["flags"]["present"] is True
    assert house_view({"mode": ""})["known"] is False
    assert house_view("x")["mode"] == "present"


def test_without_a_source_the_target_sees_present() -> None:
    mgr, _, _ = boot([use_plan()])
    assert out(mgr, "MODE") == "present" and out(mgr, "KNOWN") is False


def test_levels_reach_the_targets_and_follow_changes() -> None:
    mgr, io, clock = boot([use_plan(), src_plan()], **{SRC: "1"})
    assert (out(mgr, "MODE"), out(mgr, "KNOWN"), out(mgr, "STALE")) == ("away", True, False)
    seq = out(mgr, "SEQ")
    io.set(SRC, "2")
    clock.advance(1)
    assert out(mgr, "MODE") == "vacation" and out(mgr, "SEQ") == seq + 1


def test_start_order_swapped_source_first_or_target_first() -> None:
    plans = [use_plan(), src_plan()]  # the target is listed first
    mgr, _, _ = boot(plans, **{SRC: "1"})
    assert out(mgr, "MODE") == "away"
    # a target that starts later gets the current state at once
    mgr2, _, clock = boot([src_plan(), {**use_plan(), "enabled": False}], **{SRC: "1"})
    mgr2.set_enabled("r", True)
    clock.advance(1)
    assert out(mgr2, "MODE") == "away" and out(mgr2, "STALE") is False
    # a source that starts after its running target: present until the source runs
    mgr3, _, clock3 = boot([{**src_plan(), "enabled": False}, use_plan()], **{SRC: "1"})
    assert out(mgr3, "MODE") == "present" and out(mgr3, "KNOWN") is False
    mgr3.set_enabled("h", True)
    clock3.advance(1)
    assert (out(mgr3, "MODE"), out(mgr3, "STALE")) == ("away", False)


def test_transitions_are_not_replayed_to_a_restarted_target() -> None:
    mgr, io, clock = boot([use_plan(), src_plan()], **{SRC: "1"})
    io.set(SRC, "0")
    clock.advance(1)
    seq = out(mgr, "SEQ")
    mgr.save(use_plan(), rev=mgr.plans["r"].plan.rev)  # the target restarts
    clock.advance(1)
    assert out(mgr, "MODE") == "present" and out(mgr, "SEQ") == seq  # the level, same seq


def test_source_plan_stops_target_keeps_the_last_state_stale() -> None:
    mgr, _, clock = boot([use_plan(), src_plan()], **{SRC: "2"})
    assert out(mgr, "STALE") is False
    assert not [p for p in mgr.central_problems() if p.reason == HOUSE_MODE_STOPPED]
    mgr.set_enabled("h", False)
    clock.advance(1)
    assert (out(mgr, "MODE"), out(mgr, "STALE")) == ("vacation", True)
    clock.advance(3600)  # no hold timer: it stays
    assert (out(mgr, "MODE"), out(mgr, "STALE")) == ("vacation", True)
    probs = [p for p in mgr.central_problems() if p.reason == HOUSE_MODE_STOPPED]
    assert [(p.plan_id, p.block_id) for p in probs] == [("h", "s")]
    mgr.set_enabled("h", True)
    clock.advance(1)
    assert out(mgr, "STALE") is False
    assert not [p for p in mgr.central_problems() if p.reason == HOUSE_MODE_STOPPED]


def test_deleted_source_plan_is_stale_with_an_issue() -> None:
    mgr, _, clock = boot([use_plan(), src_plan()], **{SRC: "1"})
    mgr.delete("h")
    clock.advance(1)
    assert (out(mgr, "MODE"), out(mgr, "STALE")) == ("away", True)
    assert [p.reason for p in mgr.central_problems()] == [HOUSE_MODE_STOPPED]


def test_state_is_retained_and_preloaded_before_any_plan_starts() -> None:
    mgr, io, clock = boot([use_plan(), src_plan()], **{SRC: "2"})
    retained = {k: dict(v) for k, v in mgr.retained.items()}
    assert retained["h"]["s"]["mode"] == "vacation"
    # a restart: the source plan runs later than its target, its input is not known yet
    mgr2, _, _, _ = setup()
    mgr2.retained = retained
    mgr2.load([use_plan(), src_plan()])
    mgr2.started = True
    mgr2.central_hub.preload()  # (what start() does first)
    mgr2._start_plan(mgr2.plans["r"])
    assert (out(mgr2, "MODE"), out(mgr2, "KNOWN"), out(mgr2, "STALE")) == ("vacation", True, True)
    mgr2.started = True
    mgr2._start_plan(mgr2.plans["h"])  # the source runs (its input is unknown: keeps the mode)
    assert (out(mgr2, "MODE"), out(mgr2, "STALE")) == ("vacation", False)


def test_start_with_retained_state_publishes_it_from_the_first_plan() -> None:
    plans = [use_plan(), src_plan()]
    mgr, _, _ = boot(plans, retained={"h": {"s": {"mode": "away", "seq": 3, "since": 5.0}}})
    assert out(mgr, "MODE") == "away" and out(mgr, "SEQ") == 3.0
    # the retained mode is kept by the source (its input is unknown) and published
    assert out(mgr, "STALE") is False


def test_sheet_off_source_goes_stale_and_returns() -> None:
    h = src_plan()
    for b in h["blocks"]:
        b["sheet"] = "s2"
    h["sheets"] = [{"id": "s1", "name": "A"}, {"id": "s2", "name": "B"}]
    mgr, _, clock = boot([use_plan(), h], **{SRC: "1"})
    off = [{"id": "s1", "name": "A"}, {"id": "s2", "name": "B", "enabled": False}]
    mgr.set_sheets("h", off, mgr.plans["h"].plan.rev)
    clock.advance(1)
    assert (out(mgr, "MODE"), out(mgr, "STALE")) == ("away", True)
    mgr.set_sheets("h", h["sheets"], mgr.plans["h"].plan.rev)
    clock.advance(1)
    assert out(mgr, "STALE") is False


def test_sheet_off_target_gets_the_state_back_on() -> None:
    r = use_plan()
    r["blocks"][0]["sheet"] = "s2"
    r["sheets"] = [{"id": "s1", "name": "A"}, {"id": "s2", "name": "B", "enabled": False}]
    mgr, io, clock = boot([r, src_plan()], **{SRC: "1"})
    io.set(SRC, "2")
    clock.advance(1)
    mgr.set_sheets(
        "r", [{"id": "s1", "name": "A"}, {"id": "s2", "name": "B"}], mgr.plans["r"].plan.rev
    )
    clock.advance(1)
    assert out(mgr, "MODE") == "vacation"


def test_two_sources_are_an_issue_and_deterministic() -> None:
    plans = [use_plan(), src_plan("h1"), src_plan("h2")]
    mgr, _, _ = boot(plans, **{SRC: "1"})
    twice = [p for p in mgr.central_problems() if p.reason == HOUSE_MODE_TWICE]
    assert sorted((p.plan_id, p.detail) for p in twice) == [("h1", "h2/s"), ("h2", "h1/s")]
    assert out(mgr, "MODE") == "away"  # the live source with the smallest key
    mgr.set_enabled("h2", False)
    assert not [p for p in mgr.central_problems() if p.reason == HOUSE_MODE_TWICE]


def test_only_listed_targets_get_the_state() -> None:
    mgr, _, _ = boot([use_plan(), use_plan("r2"), src_plan()], **{SRC: "1"})
    assert out(mgr, "MODE") == "away"
    assert out(mgr, "MODE", "r2") == "present" and out(mgr, "KNOWN", "r2") is False


def test_missing_target_is_an_issue() -> None:
    mgr, _, _ = boot([src_plan(targets=[("gone", "u")])], **{SRC: "1"})
    assert [p.reason for p in mgr.central_problems()] == [MISSING_TARGET]


def test_candidates_and_links_filter_by_domain() -> None:
    mgr, _, clock = boot([use_plan(), src_plan()], **{SRC: "1"})
    hub = mgr.central_hub
    cands = hub.candidates("house")
    assert [(c["plan"], c["block"], c["features"]) for c in cands] == [("r", "u", ["hvac", "mode"])]
    assert hub.candidates("shading") == [] and hub.candidates("heating") == []
    links = hub.links("house")
    assert links["r/u"][0]["domain"] == "house" and links["r/u"][0]["mode"] == "away"
    assert links["r/u"][0]["running"] is True
    assert hub.links() == {}  # the default is shading
    assert hub.links(None).keys() == {"r/u"}
    mgr.set_enabled("h", False)
    clock.advance(1)
    assert hub.links("house")["r/u"][0]["stale"] is True
    assert hub.links("house")["r/u"][0]["running"] is False
