from __future__ import annotations

import pytest

from custom_components.yaac.blocks import REGISTRY
from custom_components.yaac.blocks.analog import auto_step
from custom_components.yaac.engine.graph import ValidationError
from custom_components.yaac.engine.runtime import EngineError

from .helpers import Rig, calc, plan

PHASE2 = {
    "RAMP", "TON", "TOF", "TP", "R_TRIG", "F_TRIG", "SR", "RS", "HYST", "SCALE",
    "PID", "PT1", "B2R", "R2B",
}  # fmt: skip


def test_registry_phase2() -> None:
    assert PHASE2 <= set(REGISTRY)


def timer_rig(kind: str, pt: float = 5.0) -> Rig:
    return Rig(plan([("i", "IN_BOOL"), ("t", kind, {"PT": pt})], ["i.OUT>t.IN"]))


# -- TON / TOF / TP ---------------------------------------------------------
def test_ton() -> None:
    rig = timer_rig("TON")
    rig.set(i=True)
    assert rig.out("t", "Q") is False
    rig.clock.advance(4.9)
    assert rig.out("t", "Q") is False
    rig.clock.advance(0.1)
    assert rig.out("t", "Q") is True
    assert rig.out("t", "ET") == 5.0
    rig.set(i=False)
    assert rig.out("t", "Q") is False
    assert rig.out("t", "ET") == 0.0


def test_ton_interrupted_restarts() -> None:
    rig = timer_rig("TON")
    rig.set(i=True)
    rig.clock.advance(3)
    rig.set(i=False)
    rig.clock.advance(1)
    rig.set(i=True)
    rig.clock.advance(4.9)
    assert rig.out("t", "Q") is False
    rig.clock.advance(0.1)
    assert rig.out("t", "Q") is True
    assert rig.clock.pending <= 1


def test_ton_zero_time() -> None:
    rig = timer_rig("TON", 0)
    rig.set(i=True)
    assert rig.out("t", "Q") is True


def test_tof() -> None:
    rig = timer_rig("TOF")
    rig.set(i=False)
    assert rig.out("t", "Q") is False
    rig.set(i=True)
    assert rig.out("t", "Q") is True
    rig.set(i=False)
    rig.clock.advance(4.9)
    assert rig.out("t", "Q") is True
    rig.set(i=True)  # retrigger
    rig.set(i=False)
    rig.clock.advance(4.9)
    assert rig.out("t", "Q") is True
    rig.clock.advance(0.1)
    assert rig.out("t", "Q") is False
    assert rig.out("t", "ET") == 5.0


def test_tp() -> None:
    rig = timer_rig("TP")
    rig.set(i=False)
    rig.set(i=True)
    assert rig.out("t", "Q") is True
    rig.set(i=False)
    rig.set(i=True)  # not retriggerable
    rig.clock.advance(5)
    assert rig.out("t", "Q") is False
    assert rig.out("t", "ET") == 5.0  # held while IN true
    rig.set(i=False)
    assert rig.out("t", "ET") == 0.0


def test_tp_no_pulse_on_first_value() -> None:
    rig = timer_rig("TP")
    rig.set(i=True)  # first valid value (e.g. after HA restart) is no edge
    assert rig.out("t", "Q") is False


def test_tp_zero_time() -> None:
    rig = timer_rig("TP", 0)
    rig.set(i=False)
    rig.set(i=True)
    assert rig.out("t", "Q") is False


# -- edges / flip-flops -----------------------------------------------------
@pytest.mark.parametrize(("kind", "edge"), [("R_TRIG", (False, True)), ("F_TRIG", (True, False))])
def test_edge_pulse(kind: str, edge: tuple[bool, bool]) -> None:
    rig = Rig(plan([("i", "IN_BOOL"), ("e", kind), ("o", "OUT_BOOL")], ["i.OUT>e.IN", "e.Q>o.IN"]))
    rig.set(i=edge[1])  # first value: reference only
    assert rig.out("e", "Q") is False
    rig.set(i=edge[0])
    rig.set(i=edge[1])
    assert rig.out("e", "Q") is True
    rig.clock.advance(0)
    assert rig.out("e", "Q") is False
    assert [v for _, v in rig.writes[-2:]] == [True, False]


def test_sr_set_dominant() -> None:
    rig = Rig(plan([("s", "IN_BOOL"), ("r", "IN_BOOL"), ("f", "SR")], ["s.OUT>f.S1", "r.OUT>f.R"]))
    rig.set(s=False, r=False)
    assert rig.out("f", "Q1") is False
    rig.set(s=True)
    rig.set(s=False)
    assert rig.out("f", "Q1") is True
    rig.set(s=True, r=True)
    assert rig.out("f", "Q1") is True
    rig.set(s=False)
    assert rig.out("f", "Q1") is False


def test_rs_reset_dominant() -> None:
    rig = Rig(plan([("s", "IN_BOOL"), ("r", "IN_BOOL"), ("f", "RS")], ["s.OUT>f.S", "r.OUT>f.R1"]))
    rig.set(s=True, r=False)
    assert rig.out("f", "Q1") is True
    rig.set(r=True)
    assert rig.out("f", "Q1") is False
    rig.set(r=False)
    assert rig.out("f", "Q1") is True  # S still set


# -- analog -----------------------------------------------------------------
def test_hyst() -> None:
    rig = Rig(plan([("i", "IN_REAL"), ("h", "HYST", {"HIGH": 22, "LOW": 20})], ["i.OUT>h.IN"]))
    seq = [(21, False), (22, True), (21, True), (20, False), (21, False)]
    for value, expected in seq:
        rig.set(i=value)
        assert rig.out("h", "Q") is expected, value
    assert calc("HYST", {"HIGH": 1, "LOW": 2}, "Q") is None


def test_scale() -> None:
    assert calc("SCALE", {"IN": 2, "IN_MIN": 0, "IN_MAX": 10, "OUT_MIN": 4, "OUT_MAX": 20}) == 7.2
    assert calc("SCALE", {"IN": 150}) == 150.0
    assert calc("SCALE", {"IN": 150, "clamp": True}) == 100.0
    assert calc("SCALE", {"IN": 150, "OUT_MIN": 100, "OUT_MAX": 0, "clamp": True}) == 0.0
    assert calc("SCALE", {"IN_MAX": 0}) is None


def test_conversions() -> None:
    assert calc("B2R", {"IN": True}) == 1.0
    assert calc("B2R", {}) == 0.0
    assert calc("R2B", {"IN": 0.2}) is True
    assert calc("R2B", {}) is False


def ramp_rig(**params: float) -> Rig:
    p = plan([("i", "IN_REAL"), ("r", "RAMP", params)], ["i.OUT>r.IN"])
    return Rig(p)


def test_ramp_step_response() -> None:
    rig = ramp_rig(UP=2, DOWN=5)
    rig.set(i=10)
    assert rig.out("r") == 10.0  # starts at first value
    rig.clock.advance(100)  # idle time must not count
    assert rig.clock.pending == 0
    rig.set(i=20)
    assert rig.out("r") == 10.0
    assert rig.out("r", "BUSY") is True
    rig.clock.advance(1)
    assert rig.out("r") == pytest.approx(12.0)
    rig.clock.advance(4)
    assert rig.out("r") == pytest.approx(20.0)
    assert rig.out("r", "BUSY") is False
    assert rig.clock.pending == 0  # no load at rest
    rig.set(i=0)
    rig.clock.advance(2)
    assert rig.out("r") == pytest.approx(10.0)
    rig.clock.advance(10)
    assert rig.out("r") == 0.0


def test_ramp_reaches_target_between_steps() -> None:
    rig = ramp_rig(UP=4, step_s=1)
    rig.set(i=0)
    rig.set(i=10)
    rig.clock.advance(2.5)
    assert rig.out("r") == 10.0
    assert rig.clock.now() == 2.5


def test_ramp_reset_and_zero_rate() -> None:
    p = plan(
        [("i", "IN_REAL"), ("x", "IN_BOOL"), ("r", "RAMP")],
        ["i.OUT>r.IN", "x.OUT>r.RESET"],
    )
    rig = Rig(p)
    rig.set(x=False, i=0)
    rig.set(i=50)
    rig.set(x=True)
    assert rig.out("r") == 50.0
    assert calc("RAMP", {"IN": 5, "UP": 0}) == 5.0


def test_pt1_step() -> None:
    rig = Rig(plan([("i", "IN_REAL"), ("s", "PT1", {"T": 10, "K": 2})], ["i.OUT>s.IN"]))
    rig.set(i=0)
    assert rig.clock.pending == 0
    rig.set(i=1)
    rig.clock.advance(10)
    assert rig.out("s") == pytest.approx(2 * (1 - 2.718281828**-1), rel=1e-6)
    rig.clock.advance(500)
    assert rig.out("s") == 2.0
    assert rig.clock.pending == 0


def test_pt1_starts_at_first_value_without_init() -> None:
    rig = Rig(plan([("i", "IN_REAL"), ("s", "PT1", {"T": 600})], ["i.OUT>s.IN"]))
    rig.set(i=21.5)
    assert rig.out("s") == 21.5
    assert rig.clock.pending == 0
    rig.set(i=20.5)
    rig.clock.advance(600)
    assert rig.out("s") == pytest.approx(20.5 + 2.718281828**-1, rel=1e-6)


def test_pt1_explicit_init() -> None:
    rig = Rig(plan([("i", "IN_REAL"), ("s", "PT1", {"T": 10, "init": 0})], ["i.OUT>s.IN"]))
    rig.set(i=1)
    assert rig.out("s") == 0.0
    rig.clock.advance(10)
    assert rig.out("s") == pytest.approx(1 - 2.718281828**-1, rel=1e-6)


def test_pt1_automatic_step_is_t_over_50() -> None:
    import math

    rig = Rig(plan([("i", "IN_REAL"), ("s", "PT1", {"T": 900})], ["i.OUT>s.IN"]))
    rig.set(i=20)
    rig.set(i=10)
    rig.clock.advance(17)
    assert rig.out("s") == 20.0  # no wake-up before T/50 = 18 s
    rig.clock.advance(1)
    assert rig.out("s") == pytest.approx(10 + 10 * math.exp(-18 / 900), rel=1e-9)
    rig.clock.advance(900 - 18)
    assert rig.out("s") == pytest.approx(10 + 10 * math.exp(-1), rel=1e-9)  # exact at any step
    # short and very long time constants: 1 s and 60 s
    fast = Rig(plan([("i", "IN_REAL"), ("s", "PT1", {"T": 10})], ["i.OUT>s.IN"]))
    fast.set(i=0)
    fast.set(i=1)
    fast.clock.advance(1)
    assert fast.out("s") > 0
    slow = Rig(plan([("i", "IN_REAL"), ("s", "PT1", {"T": 36000})], ["i.OUT>s.IN"]))
    slow.set(i=0)
    slow.set(i=1)
    slow.clock.advance(59)
    assert slow.out("s") == 0.0
    slow.clock.advance(1)
    assert slow.out("s") > 0


def test_pt1_explicit_step() -> None:
    rig = Rig(plan([("i", "IN_REAL"), ("s", "PT1", {"T": 900, "step_s": 1})], ["i.OUT>s.IN"]))
    rig.set(i=20)
    rig.set(i=10)
    rig.clock.advance(1)
    assert rig.out("s") < 20.0


def test_ramp_automatic_step() -> None:
    rig = ramp_rig(UP=0.1, T_UP=180)  # 2 K take one hour: steps of 36 s, then shorter
    rig.set(i=20)
    rig.set(i=22)
    rig.clock.advance(35)
    assert rig.out("r") == 20.0
    rig.clock.advance(1)
    assert rig.out("r") == pytest.approx(20.02)
    rig.clock.advance(3600)
    assert rig.out("r") == 22.0
    assert rig.out("r", "BUSY") is False
    short = ramp_rig(UP=10, T_UP=10)  # 10 s ramp: every second as before
    short.set(i=0)
    short.set(i=10)
    short.clock.advance(1)
    assert short.out("r") == pytest.approx(1.0)


def test_pt1_zero_time_constant() -> None:
    assert calc("PT1", {"IN": 3, "T": 0}) == 3.0


@pytest.mark.parametrize("step", [0, -1, "abc", float("nan"), float("inf")])
def test_bad_step_is_refused_and_counts_as_automatic(step: object) -> None:
    """A step <= 0 woke RAMP/PT1 at the same instant again and again (simulation hang)."""
    for block in ("RAMP", "PT1"):
        assert REGISTRY[block].check_params({"step_s": step}) == [
            "step_s must be at least 0.01 s (empty = automatic)"
        ]
    with pytest.raises(ValidationError, match="step_s must be at least"):
        Rig(plan([("i", "IN_REAL"), ("r", "RAMP", {"step_s": step})], ["i.OUT>r.IN"]))
    assert auto_step(step, 3600, 100) == 36.0  # defensive: automatic, never 0


def test_good_steps_pass_and_a_tiny_step_is_raised_to_the_minimum() -> None:
    for step in (None, "", 0.01, 0.5, "2"):
        assert REGISTRY["PT1"].check_params({"step_s": step}) == []
    assert auto_step(1e-9, 3600, 100) == 0.01
    assert auto_step("2", 3600, 100) == 2.0


def test_set_params_refuses_a_bad_step() -> None:
    rig = ramp_rig(UP=1)
    with pytest.raises(EngineError, match="r: step_s must be at least"):
        rig.rt.set_params("r", {"UP": 1, "step_s": 0})


# -- MOVE (sample and hold) -------------------------------------------------
def move_rig(mode: str = "edge") -> Rig:
    return Rig(
        plan(
            [("x", "IN_REAL"), ("e", "IN_BOOL"), ("m", "MOVE", {"mode": mode}), ("o", "OUT_REAL")],
            ["x.OUT>m.IN", "e.OUT>m.EN", "m.OUT>o.IN"],
        )
    )


def test_move_edge_copies_on_rising_edge() -> None:
    rig = move_rig()
    rig.set(x=21.0, e=False)
    assert rig.out("m") == 21.0  # nothing copied yet: follows IN
    rig.set(e=True)
    rig.set(x=7.0)
    assert rig.out("m") == 21.0  # held from the edge
    rig.clock.advance(3600)
    rig.set(e=False)
    assert rig.out("m") == 21.0
    rig.set(x=22.0)
    assert rig.out("m") == 21.0
    rig.set(e=True)
    assert rig.out("m") == 22.0
    assert [v for _, v in rig.writes] == [None, 21.0, 22.0]  # None: start before inputs arrive


def test_move_edge_no_copy_when_en_true_at_start() -> None:
    rig = move_rig()
    rig.set(x=7.0, e=True)  # restart while EN is on: reference only
    rig.set(x=8.0)
    assert rig.out("m") == 8.0  # still follows IN, nothing copied
    rig.set(e=False)
    rig.set(e=True)
    rig.set(x=9.0)
    assert rig.out("m") == 8.0


def test_move_level_follows_while_enabled() -> None:
    rig = move_rig("level")
    rig.set(x=1.0, e=True)
    rig.set(x=2.0)
    assert rig.out("m") == 2.0
    rig.set(e=False)
    rig.set(x=3.0)
    assert rig.out("m") == 2.0
    rig.set(e=True)
    assert rig.out("m") == 3.0


def test_move_invalid_inputs() -> None:
    rig = move_rig()
    rig.set(e=False)
    assert rig.out("m") is None  # IN invalid, nothing held
    rig.set(e=True)  # edge with invalid IN: no copy
    rig.set(x=5.0)
    assert rig.out("m") == 5.0
    rig.set(e=False)
    rig.set(e=True)
    rig.set(x=None)
    assert rig.out("m") == 5.0  # held value survives an invalid IN
    rig.rt.set_input("e", None)
    assert rig.out("m") == 5.0


# -- SOLAR_TEMP -----------------------------------------------------------------
def test_solar_temp_constants() -> None:
    assert calc("SOLAR_TEMP", {"IN": 20, "RAD": 800}) == 30.0
    assert calc("SOLAR_TEMP", {"IN": 20, "RAD": 800, "MAX": 4}) == 24.0
    assert calc("SOLAR_TEMP", {"IN": 20, "RAD": -5}) == 20.0
    assert calc("SOLAR_TEMP", {"IN": 20, "RAD": 400, "K": 0.01}) == 24.0


def test_solar_temp_invalid_inputs() -> None:
    rig = Rig(
        plan(
            [("t", "IN_REAL"), ("g", "IN_REAL"), ("s", "SOLAR_TEMP"), ("o", "OUT_REAL")],
            ["t.OUT>s.IN", "g.OUT>s.RAD", "s.OUT>o.IN"],
        )
    )
    rig.set(t=18.0, g=400.0)
    assert rig.out("s") == 23.0
    rig.set(g=None)  # radiation sensor unavailable: no correction
    assert rig.out("s") == 18.0
    rig.clock.advance(60)
    rig.set(t=None)
    assert rig.out("s") is None


def test_set_params_with_a_bad_constant_changes_nothing() -> None:
    rig = Rig(plan([("a", "ADD", {"IN1": 1, "IN2": 2}), ("o", "OUT_REAL")], ["a.OUT>o.IN"]))
    block = rig.rt.blocks["a"]
    before = dict(block.p)
    with pytest.raises(EngineError, match="bad constant for IN2"):
        rig.rt.set_params("a", {"IN1": 5, "IN2": "abc"})
    with pytest.raises(EngineError, match="bad constant"):
        rig.rt.check_params("a", {"IN2": "abc"})
    assert block.p == before and rig.rt.values[("a", "OUT")] == 3.0
