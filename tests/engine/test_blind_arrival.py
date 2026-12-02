"""Arrival privacy (standard blocks) on the blind template's close input, with FakeClock.

The chain (fixtures/blind_arrival_chain.json, the one of the live Wohnzimmer plan mapped onto the
template): a person is home after at least 10 min away and stays 3 min, while the sun has been
below -3 deg for 5 min and nobody is at the balcony door -> close. The dark signal also goes to
env dark, so the presence privacy hold only happens in the dark.
"""

from __future__ import annotations

import copy
import json
from pathlib import Path
from typing import Any

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.runtime import Runtime

from .test_builtin_snippets import (  # noqa: F401
    BLIND_INPUTS,
    SNIPPETS,
    as_plan,
    at,
    berlin,
    run_blind,
)

CHAIN = json.loads(
    (Path(__file__).parent / "fixtures" / "blind_arrival_chain.json").read_text("utf-8")
)


def arrival_runtime(clock: FakeClock, writes: dict[str, list[Any]]) -> Runtime:
    from custom_components.yaac.engine.types import CodePolicy

    snip = copy.deepcopy(SNIPPETS["builtin_blind_auto"])
    snip["blocks"] += copy.deepcopy(CHAIN["blocks"])
    snip["wires"] += copy.deepcopy(CHAIN["wires"])
    # the constant dark 1 of the template is replaced by the wire
    env = next(b for b in snip["blocks"] if b["id"] == "env")
    env["params"].pop("IN11", None)
    rt = Runtime(
        as_plan(snip),
        clock,
        lambda bid, v: writes.setdefault(bid, []).append(v) if v is not None else None,
        policy=CodePolicy(code=True),
    )
    rt.start()
    for bid, v in BLIND_INPUTS:
        rt.set_input(bid, v)
    rt.set_input("prv_max", True)
    rt.set_input("prv_olena", True)
    return rt


def away_and_back(rt: Runtime, clock: FakeClock, writes: dict[str, list[Any]], away: int,
                  home: int, who: str = "prv_max") -> None:  # fmt: skip
    rt.set_input(who, False)
    run_blind(rt, clock, writes, away)
    rt.set_input(who, True)
    run_blind(rt, clock, writes, home)


def test_arrival_after_dusk_closes_after_3_min(berlin: None) -> None:  # noqa: F811
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 12, 2, 18, 0))
    rt = arrival_runtime(clock, writes)
    run_blind(rt, clock, writes, 10)
    assert rt.get_output("prv_dunkel") is True and not writes.get("out_pos")
    away_and_back(rt, clock, writes, 30, 2)
    assert not writes.get("out_pos")  # 2 of 3 min
    run_blind(rt, clock, writes, 2)
    assert writes["out_pos"] == [0.0] and round(writes["out_tilt"][-1]) == 0
    assert rt.get_output("blind", "hand") is False and rt.get_output("blind", "privacy") is True
    # held (no manual position)
    run_blind(rt, clock, writes, 30)
    assert writes["out_pos"] == [0.0] and rt.get_output("blind", "hand") is False
    # both leave (zone.home 0 for t_away_min): open again
    rt.set_input("prv_max", False)
    rt.set_input("prv_olena", False)
    rt.set_input("home", 0.0)
    run_blind(rt, clock, writes, 6)
    assert writes["out_pos"][-1] == 100 and rt.get_output("blind", "privacy") is False
    # every arrival counts: B comes back in the dark (away > 10 min) -> closed again
    run_blind(rt, clock, writes, 6)
    rt.set_input("home", 1.0)
    rt.set_input("prv_olena", True)
    run_blind(rt, clock, writes, 4)
    assert writes["out_pos"][-1] == 0.0


def test_arrival_short_absence_or_leaving_again_does_nothing(berlin: None) -> None:  # noqa: F811
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 12, 2, 18, 0))
    rt = arrival_runtime(clock, writes)
    run_blind(rt, clock, writes, 10)
    away_and_back(rt, clock, writes, 9, 10)  # away less than 10 min
    assert not writes.get("out_pos")
    away_and_back(rt, clock, writes, 20, 2)  # back for 2 min only, then away again
    rt.set_input("prv_max", False)
    run_blind(rt, clock, writes, 5)
    assert not writes.get("out_pos")
    # the balcony door is in use when the arrival counts: nothing either
    rt.set_input("door", True)
    rt.set_input("prv_max", True)
    run_blind(rt, clock, writes, 5)
    rt.set_input("door", False)
    run_blind(rt, clock, writes, 10)
    assert not writes.get("out_pos")


def test_arrival_in_daylight_does_nothing(berlin: None) -> None:  # noqa: F811
    """No shading (cool day): an arrival in daylight moves nothing, and it getting dark later
    while people are home does not close either (only the arrival counts)."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 12, 2, 12, 0))
    rt = arrival_runtime(clock, writes)
    rt.set_input("tmax", [10.0])
    run_blind(rt, clock, writes, 10)
    assert rt.get_output("prv_dunkel") is False
    away_and_back(rt, clock, writes, 30, 10)
    assert not writes.get("out_pos")
    # arrival at dusk, the sun not yet 5 min below -3 deg: nothing, not even when it gets dark
    run_blind(rt, clock, writes, round((at(2026, 12, 2, 15, 45) - clock.now()) / 60))
    away_and_back(rt, clock, writes, 15, 4)
    assert rt.get_output("prv_dunkel") is False
    run_blind(rt, clock, writes, 60)
    assert rt.get_output("prv_dunkel") is True and not writes.get("out_pos")


def test_presence_privacy_only_in_the_dark(berlin: None) -> None:  # noqa: F811
    """Daylight: the chain's dark signal is off, so the shading ends without a privacy hold."""
    writes: dict[str, list[Any]] = {}
    clock = FakeClock(at(2026, 7, 15, 12, 0))
    rt = arrival_runtime(clock, writes)
    run_blind(rt, clock, writes, 12)
    assert rt.get_output("blind", "shade") is True and writes["out_pos"][-1] == 0
    rt.set_input("pres", True)
    rt.set_input("pres", False)
    rt.set_input("tmax", [18.0])
    run_blind(rt, clock, writes, 32)
    assert rt.get_output("blind", "privacy") is False and writes["out_pos"][-1] == 100
