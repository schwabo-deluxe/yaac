"""Random blocks (RANDOM, RANDOM_SWITCH, RANDOM_DELAY) with FakeClock and fixed seeds."""

from __future__ import annotations

import json
import random
from pathlib import Path
from typing import Any

import pytest

from custom_components.yaac.blocks.rand import MIN_PHASE_S
from custom_components.yaac.engine.graph import Plan, validate
from custom_components.yaac.engine.runtime import Runtime

from .helpers import Rig, plan


def rig(block: str, params: dict[str, Any] | None = None, **inputs: str) -> Rig:
    """One random block ``r``; ``inputs`` maps its ports to IN_BOOL/IN_REAL blocks."""
    blocks: list[Any] = [("r", block, params or {})]
    wires = []
    for port, kind in inputs.items():
        blocks.append((port.lower(), kind, {"entity_id": f"x.{port.lower()}"}))
        wires.append(f"{port.lower()}.OUT>r.{port}")
    return Rig(plan(blocks, wires))


def restarted(old: Rig, **inputs: Any) -> Rig:
    """A new runtime of the same plan with the retained states of ``old`` (after ``flush``)."""
    states: dict[str, Any] = {}
    old.rt._on_state = lambda bid, st: states.__setitem__(bid, st)
    old.rt.flush()
    old.rt.stop()
    new = Rig.__new__(Rig)
    new.clock = old.clock
    new.writes = []
    new.rt = Runtime(old.rt.plan, new.clock, lambda bid, v: new.writes.append((bid, v)))
    new.rt.restore(states)
    for bid, value in inputs.items():
        new.rt.set_input(bid, value)
    new.rt.start()
    return new


# -- RANDOM ----------------------------------------------------------------------
def test_random_value_is_seeded_and_in_range() -> None:
    a = rig("RANDOM", {"seed": "x", "MIN": 10, "MAX": 20, "PT": 5})
    b = rig("RANDOM", {"seed": "x", "MIN": 10, "MAX": 20, "PT": 5})
    seen = []
    for _ in range(20):
        assert a.out("r") == b.out("r")
        seen.append(a.out("r"))
        a.clock.advance(5)
        b.clock.advance(5)
    assert all(10 <= v <= 20 for v in seen)
    assert len(set(seen)) == 20
    ref = random.Random("x")
    assert seen[0] == ref.uniform(10, 20)


def test_random_value_without_seed_differs_per_start() -> None:
    values = {rig("RANDOM").out("r") for _ in range(5)}
    assert len(values) == 5


def test_random_value_new_every_pt_and_holds_between() -> None:
    r = rig("RANDOM", {"seed": 1, "PT": 10})
    first = r.out("r")
    r.clock.advance(9.9)
    assert r.out("r") == first
    r.clock.advance(0.1)
    assert r.out("r") != first
    assert r.rt.blocks["r"].timer() == 10


def test_random_value_min_max_swapped_and_equal() -> None:
    assert rig("RANDOM", {"MIN": 5, "MAX": 5}).out("r") == 5
    v = rig("RANDOM", {"MIN": 30, "MAX": 20}).out("r")
    assert 20 <= v <= 30


def test_random_value_trigger_and_enable() -> None:
    r = rig("RANDOM", {"seed": 2, "PT": 0}, TRIG="IN_BOOL", EN="IN_BOOL")
    r.set(trig=False, en=True)
    first = r.out("r")
    assert first is not None
    r.clock.advance(1000)
    assert r.out("r") == first  # PT 0: only on TRIG
    assert r.rt.blocks["r"].timer() is None
    r.set(trig=True)
    second = r.out("r")
    assert second != first
    r.set(trig=False)
    assert r.out("r") == second  # falling edge: nothing
    r.set(en=False)
    r.set(trig=True)
    assert r.out("r") == second  # EN off: hold, TRIG ignored
    r.set(trig=False, en=True)
    r.set(trig=True)
    assert r.out("r") != second


def test_random_value_first_trigger_is_only_the_reference() -> None:
    r = rig("RANDOM", {"seed": 3, "PT": 0}, TRIG="IN_BOOL")
    r.set(trig=True)  # first valid value, no edge
    first = r.out("r")
    r.set(trig=False)
    assert r.out("r") == first


def test_random_value_enable_off_stops_the_timer() -> None:
    r = rig("RANDOM", {"seed": 4, "PT": 10}, EN="IN_BOOL")
    r.set(en=False)
    held = r.out("r")
    r.clock.advance(100)
    assert r.out("r") == held
    r.set(en=True)
    r.clock.advance(9)
    assert r.out("r") == held
    r.clock.advance(1)
    assert r.out("r") != held


def test_random_value_survives_restart() -> None:
    r = rig("RANDOM", {"PT": 10})  # a seed would start the same sequence again
    r.clock.advance(4)
    held = r.out("r")
    new = restarted(r)
    assert new.out("r") == held
    new.clock.advance(5.9)  # 4 s ran before the restart
    assert new.out("r") == held
    new.clock.advance(0.1)
    assert new.out("r") != held


def test_random_value_invalid_input_makes_output_invalid() -> None:
    r = rig("RANDOM", {"seed": 6}, MIN="IN_REAL")
    assert r.out("r") is None
    r.set(min=1.0)
    assert r.out("r") is not None


# -- RANDOM_SWITCH ----------------------------------------------------------------
SW = {"seed": "s", "ON_MIN": 10, "ON_MAX": 20, "OFF_MIN": 30, "OFF_MAX": 40}


def phases(r: Rig, until: float) -> list[tuple[float, bool]]:
    """Switch times of Q (fake time, new value) until ``until``."""
    out = []
    last = r.out("r", "Q")
    while r.clock.now() < until:
        r.clock.advance(0.5)
        q = r.out("r", "Q")
        if q != last:
            out.append((r.clock.now(), bool(q)))
            last = q
    return out


def test_random_switch_toggles_with_durations_in_range() -> None:
    r = rig("RANDOM_SWITCH", SW, EN="IN_BOOL")
    assert r.out("r", "Q") is None  # EN invalid
    r.set(en=True)
    assert r.out("r", "Q") is False
    remain = r.out("r", "REMAIN")
    assert isinstance(remain, float) and 30 <= remain <= 40
    sw = phases(r, 1000)
    assert len(sw) > 10
    assert sw[0][1] is True and abs(sw[0][0] - remain) <= 0.5
    for (t0, q), (t1, _) in zip(sw, sw[1:], strict=False):
        lo, hi = (10, 20) if q else (30, 40)
        assert lo - 0.5 <= t1 - t0 <= hi + 0.5


def test_random_switch_is_deterministic_with_seed() -> None:
    a = rig("RANDOM_SWITCH", SW, EN="IN_BOOL")
    b = rig("RANDOM_SWITCH", SW, EN="IN_BOOL")
    a.set(en=True)
    b.set(en=True)
    assert phases(a, 500) == phases(b, 500)


def test_random_switch_enable_off_switches_off_at_once() -> None:
    r = rig("RANDOM_SWITCH", SW, EN="IN_BOOL")
    r.set(en=True)
    r.clock.advance(r.out("r", "REMAIN") + 0.01)  # type: ignore[operator]
    assert r.out("r", "Q") is True
    r.set(en=False)
    assert r.out("r", "Q") is False
    assert r.out("r", "REMAIN") == 0.0
    assert r.rt.blocks["r"].timer() is None
    r.clock.advance(1000)
    assert r.out("r", "Q") is False


def test_random_switch_uses_wake_ups_not_polling() -> None:
    r = rig("RANDOM_SWITCH", SW, EN="IN_BOOL")
    r.set(en=True)
    runs = []
    block = r.rt.blocks["r"]
    orig = block.execute
    block.execute = lambda inp, dt: runs.append(dt) or orig(inp, dt)  # type: ignore[method-assign]
    sw = phases(r, 1000)
    assert len(runs) == len(sw)  # one run per switch


def test_random_switch_minimum_phase() -> None:
    r = rig("RANDOM_SWITCH", {"ON_MIN": 0, "ON_MAX": 0, "OFF_MIN": 0, "OFF_MAX": 0}, EN="IN_BOOL")
    r.set(en=True)
    assert r.out("r", "REMAIN") == MIN_PHASE_S
    r.clock.advance(10)
    assert r.rt.status["r"] == "ok"


def test_random_switch_survives_restart() -> None:
    r = rig("RANDOM_SWITCH", SW, EN="IN_BOOL")
    r.set(en=True)
    first = r.out("r", "REMAIN")
    r.clock.advance(5)
    new = restarted(r, en=True)
    assert new.out("r", "Q") is False
    assert new.out("r", "REMAIN") == pytest.approx(first - 5)  # type: ignore[operator]
    new.clock.advance(first - 5 - 0.01)  # type: ignore[operator]
    assert new.out("r", "Q") is False
    new.clock.advance(0.02)
    assert new.out("r", "Q") is True


def test_random_switch_restart_with_enable_off() -> None:
    r = rig("RANDOM_SWITCH", SW, EN="IN_BOOL")
    r.set(en=True)
    new = restarted(r, en=False)
    assert new.out("r", "Q") is False
    assert new.out("r", "REMAIN") == 0.0


# -- RANDOM_DELAY -----------------------------------------------------------------
DL = {"seed": "d", "DMIN": 60, "DMAX": 120}


def test_random_delay_follows_after_a_random_delay() -> None:
    r = rig("RANDOM_DELAY", DL, IN="IN_BOOL")
    r.set(**{"in": False})
    assert r.out("r", "Q") is False  # first value at once
    r.set(**{"in": True})
    d = r.out("r", "REMAIN")
    assert isinstance(d, float) and 60 <= d <= 120
    assert d == random.Random("d").uniform(60, 120)
    assert r.rt.blocks["r"].timer() == d
    r.clock.advance(d - 0.01)
    assert r.out("r", "Q") is False
    r.clock.advance(0.02)
    assert r.out("r", "Q") is True
    assert r.out("r", "REMAIN") == 0.0
    r.set(**{"in": False})  # both edges: falling is delayed too
    assert r.out("r", "Q") is True
    d2 = r.out("r", "REMAIN")
    assert d2 != d and 60 <= d2 <= 120  # type: ignore[operator]
    r.clock.advance(d2)  # type: ignore[arg-type]
    assert r.out("r", "Q") is False


def test_random_delay_first_value_is_taken_at_once() -> None:
    r = rig("RANDOM_DELAY", DL, IN="IN_BOOL")
    r.set(**{"in": True})
    assert r.out("r", "Q") is True


def test_random_delay_short_pulse_is_dropped() -> None:
    r = rig("RANDOM_DELAY", DL, IN="IN_BOOL")
    r.set(**{"in": False})
    r.set(**{"in": True})
    r.clock.advance(30)
    r.set(**{"in": False})
    assert r.out("r", "REMAIN") == 0.0
    r.clock.advance(500)
    assert r.out("r", "Q") is False


def test_random_delay_rising_only() -> None:
    r = rig("RANDOM_DELAY", {**DL, "edges": "rising"}, IN="IN_BOOL")
    r.set(**{"in": False})
    r.set(**{"in": True})
    r.clock.advance(120)
    assert r.out("r", "Q") is True
    r.set(**{"in": False})
    assert r.out("r", "Q") is False  # falling at once
    r.set(**{"in": True})
    r.clock.advance(30)
    r.set(**{"in": False})  # pending rise cancelled
    r.clock.advance(200)
    assert r.out("r", "Q") is False


def test_random_delay_zero_range_is_immediate() -> None:
    r = rig("RANDOM_DELAY", {"DMIN": 0, "DMAX": 0}, IN="IN_BOOL")
    r.set(**{"in": False})
    r.set(**{"in": True})
    assert r.out("r", "Q") is True


def test_random_delay_survives_restart() -> None:
    r = rig("RANDOM_DELAY", DL, IN="IN_BOOL")
    r.set(**{"in": False})
    r.set(**{"in": True})
    d = r.out("r", "REMAIN")
    r.clock.advance(20)
    new = restarted(r, **{"in": True})
    assert new.out("r", "Q") is False
    assert new.out("r", "REMAIN") == pytest.approx(d - 20)  # type: ignore[operator]
    new.clock.advance(d - 20)  # type: ignore[operator]
    assert new.out("r", "Q") is True


def test_random_delay_restart_with_changed_input_starts_a_delay() -> None:
    r = rig("RANDOM_DELAY", DL, IN="IN_BOOL")
    r.set(**{"in": False})
    new = restarted(r, **{"in": True})
    assert new.out("r", "Q") is False
    assert 60 <= new.out("r", "REMAIN") <= 120  # type: ignore[operator]


def test_bad_retained_states_are_ignored() -> None:
    for block in ("RANDOM", "RANDOM_SWITCH", "RANDOM_DELAY"):
        r = rig(block, {"seed": 1})
        b = r.rt.blocks["r"]
        before = b.get_state()
        for st in (None, 3, {"value": "x", "et": -1, "remain": "y", "q": 1, "active": True}):
            b.set_state(st)
        assert b.get_state() == before, block


def test_edges_option_is_validated() -> None:
    p = plan([("r", "RANDOM_DELAY", {"edges": "falling"})], [])
    assert any("edges" in e for e in validate(p))


def test_presence_example_runs() -> None:
    raw = json.loads(
        (Path(__file__).parents[2] / "examples" / "presence_simulation.json").read_text(
            encoding="utf-8"
        )
    )
    p = Plan.from_dict(raw["plan"])
    assert validate(p) == []
    for b in raw["plan"]["blocks"]:
        if b["type"].startswith("OUT_"):
            assert b["params"]["entity_id"].startswith("input_boolean.yaac_test_")
