"""Synthetic signals (engine/signals.py) and their use in SimSession, replay and LiveSim."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan, ValidationError, validate
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.signals import (
    MIN_STEP,
    STEPS_PER_SPAN,
    Signal,
    check_signals,
    plan_signals,
)
from custom_components.yaac.engine.sim import SIGNAL_CHUNK, SimSession, replay
from custom_components.yaac.engine.sim_live import LiveSim
from custom_components.yaac.engine.types import PortType

from .helpers import plan

R, INT, B = PortType.REAL, PortType.INT, PortType.BOOL
T0 = 1_000_000.0  # signals count from the start of the run, not from epoch 0


def sig(kind: str, port: PortType = R, **f: Any) -> Signal:
    return Signal({"kind": kind, **f}, port, T0)


# -- values per kind ------------------------------------------------------------------


def test_constant() -> None:
    s = sig("constant", value=21.5)
    assert s.value(T0) == 21.5 and s.value(T0 + 86400) == 21.5
    assert s.points(T0, T0 + 86400) == []
    assert s.samples(T0, T0 + 10) == [(T0, 21.5)]


def test_step_switches_at_its_time() -> None:
    s = sig("step", **{"from": 18, "to": 21, "at": 600})
    assert s.value(T0) == 18 and s.value(T0 + 599.9) == 18
    assert s.value(T0 + 600) == 21 and s.value(T0 + 7200) == 21
    assert s.points(T0, T0 + 3600) == [(T0 + 600, 21.0)]
    assert s.points(T0 + 600, T0 + 3600) == []  # the edge belongs to (a, b] once
    assert s.samples(T0, T0 + 3600) == [(T0, 18.0), (T0 + 600, 21.0)]


def test_ramp_is_linear_between_its_corners() -> None:
    s = sig("ramp", **{"from": 10, "to": 20, "start": 100, "duration": 1000})
    assert s.value(T0) == 10 and s.value(T0 + 100) == 10
    assert s.value(T0 + 600) == pytest.approx(15)
    assert s.value(T0 + 1100) == 20 and s.value(T0 + 5000) == 20
    pts = s.points(T0, T0 + 2000)
    assert pts[-1] == (T0 + 1100, 20.0)  # the end corner exactly
    assert len(pts) == STEPS_PER_SPAN  # duration / 100 apart, nothing after the end
    assert all(b[0] - a[0] == pytest.approx(10) for a, b in zip(pts, pts[1:], strict=False))
    assert all(b[1] > a[1] for a, b in zip(pts, pts[1:], strict=False))
    zero = sig("ramp", **{"from": 0, "to": 5, "start": 60, "duration": 0})
    assert zero.value(T0 + 59) == 0 and zero.value(T0 + 61) == 5
    assert zero.points(T0, T0 + 120) == [(T0 + 60, 5.0)]


def test_sine_values_and_phase() -> None:
    s = sig("sine", offset=20, amplitude=2, period=3600, phase=0)
    assert s.value(T0) == pytest.approx(20)
    assert s.value(T0 + 900) == pytest.approx(22)
    assert s.value(T0 + 2700) == pytest.approx(18)
    shifted = sig("sine", offset=20, amplitude=2, period=3600, phase=90)
    assert shifted.value(T0) == pytest.approx(22)
    pts = s.points(T0, T0 + 3600)
    assert len(pts) == STEPS_PER_SPAN  # period / 100 apart
    assert min(v for _, v in pts) == pytest.approx(18) and max(v for _, v in pts) == pytest.approx(
        22
    )
    fast = sig("sine", period=10)
    assert fast.step == MIN_STEP  # never finer than a second


def test_pulse_edges() -> None:
    s = sig("pulse", low=0, high=5, period=600, width=60)
    assert s.value(T0) == 5 and s.value(T0 + 59) == 5 and s.value(T0 + 60) == 0
    assert s.value(T0 + 600) == 5 and s.value(T0 + 1199.5) == 0
    assert s.points(T0, T0 + 1200) == [
        (T0 + 60, 0.0),
        (T0 + 600, 5.0),
        (T0 + 660, 0.0),
        (T0 + 1200, 5.0),
    ]
    assert sig("pulse", width=0).points(T0, T0 + 86400) == []  # always low
    assert sig("pulse", period=600, width=600).value(T0 + 300) == 1  # always high


def test_bool_signals() -> None:
    s = sig("pulse", B, low=False, high=True, period=60, width=20)
    assert s.value(T0) is True and s.value(T0 + 30) is False
    assert s.samples(T0, T0 + 120) == [
        (T0, True),
        (T0 + 20, False),
        (T0 + 60, True),
        (T0 + 80, False),
        (T0 + 120, True),
    ]
    step = sig("step", B, **{"from": 0, "to": 1, "at": 5})
    assert step.value(T0) is False and step.value(T0 + 5) is True
    assert sig("constant", B, value=True).value(T0) is True
    for kind in ("ramp", "sine"):
        with pytest.raises(ValueError, match="BOOL"):
            sig(kind, B)
    with pytest.raises(ValueError, match="true or false"):
        sig("constant", B, value=0.5)


def test_int_inputs_get_rounded_values() -> None:
    s = sig("ramp", INT, **{"from": 0, "to": 10, "start": 0, "duration": 100})
    assert s.value(T0 + 44) == 4 and isinstance(s.value(T0 + 44), int)
    assert [v for _, v in s.points(T0, T0 + 100)] == list(range(1, 11))  # only changes


@pytest.mark.parametrize(
    ("spec", "match"),
    [
        ({"kind": "square"}, "unknown signal kind"),
        ({"kind": "step", "at": "x"}, "a number"),
        ({"kind": "step", "to": float("nan")}, "a number"),
        ({"kind": "sine", "period": 1}, "period"),
        ({"kind": "pulse", "period": 60, "width": 61}, "width"),
        ({"kind": "ramp", "duration": -1}, "duration"),
        ({"kind": "step", "at": 40 * 86400}, "31 days"),
        ("step", "object"),
    ],
)
def test_bad_signals(spec: Any, match: str) -> None:
    with pytest.raises(ValueError, match=match):
        Signal(spec, R, T0)


def test_text_inputs_take_no_signal() -> None:
    with pytest.raises(ValueError, match="number or BOOL"):
        Signal({"kind": "constant"}, PortType.TEXT)


def test_missing_fields_take_defaults() -> None:
    s = Signal({"kind": "pulse"}, R, T0)
    assert s.f == {"low": 0, "high": 1, "period": 3600, "width": 600}


def test_sample_count_is_capped() -> None:
    month = 31 * 86400
    fast = sig("sine", period=60)
    pts = fast.samples(T0, T0 + month, max_samples=500)
    assert len(pts) <= 500 and pts[0][0] == T0
    pulse = sig("pulse", period=2, width=1).samples(T0, T0 + month, max_samples=1000)
    assert len(pulse) == 1000  # stops early, holds its last value
    assert sig("step", at=10).samples(T0, T0 + month, max_samples=2) == [(T0, 0.0), (T0 + 10, 1.0)]
    with pytest.raises(ValueError):
        fast.samples(T0, T0 - 1)


# -- plan storage and validation ------------------------------------------------------


def signal_plan(signals: dict[str, Any], **extra: Any) -> Plan:
    return plan(
        [("x", "IN_REAL"), ("b", "IN_BOOL"), ("g", "GT", {"IN2": 20}), ("o", "OUT_BOOL")],
        ["x.OUT>g.IN1", "g.OUT>o.IN"],
        sim={"signals": signals},
        **extra,
    )


def test_plan_keeps_sim_signals_and_validates_them() -> None:
    p = signal_plan({"x": {"kind": "step", "from": 18, "to": 22, "at": 60}})
    data = p.to_dict()
    assert data["sim"] == {"signals": {"x": {"kind": "step", "from": 18, "to": 22, "at": 60}}}
    assert Plan.from_dict(data).sim == p.sim
    assert validate(p) == []
    assert "sim" not in plan([("x", "IN_REAL")], []).to_dict()
    assert "sim" not in signal_plan({}).to_dict()  # empty signals are dropped
    bad = signal_plan({"b": {"kind": "sine"}, "gone": {"kind": "nope"}, "g": {"kind": "x"}})
    assert validate(bad) == ["signal 'b': a BOOL input takes constant, step, pulse, not sine"]
    assert check_signals({"signals": []}, {}) == ["sim.signals must be an object"]
    assert plan_signals({"signals": {"x": {"kind": "step"}, "y": 3}}) == {"x": {"kind": "step"}}
    assert plan_signals(None) == {}


def test_live_runtime_ignores_sim_signals() -> None:
    p = signal_plan({"x": {"kind": "constant", "value": 30}})
    rt = Runtime(p, FakeClock(), lambda *_: None)
    rt.start()
    rt.set_input("x", 10.0)
    assert rt.get_output("x") == 10.0 and rt.get_output("g") is False


# -- backtest and simulation ----------------------------------------------------------


def test_replay_uses_plan_signals_instead_of_the_history() -> None:
    p = signal_plan({"x": {"kind": "step", "from": 18, "to": 22, "at": 600}})
    res = replay(p, {"x": [(T0, 25.0)]}, T0, T0 + 3600)  # the history is ignored
    assert res.series["x.OUT"] == [(T0, 18.0), (T0 + 600, 22.0)]
    assert res.series["g.OUT"] == [(T0, False), (T0 + 600, True)]
    plain = replay(p, {"x": [(T0, 25.0)]}, T0, T0 + 3600, signals={})  # explicit: none
    assert plain.series["x.OUT"] == [(T0, 25.0)]


def test_replay_sine_over_days_in_chunks_equals_the_signal() -> None:
    p = signal_plan({"x": {"kind": "sine", "offset": 20, "amplitude": 2, "period": 7200}})
    span = 3 * 86400  # many chunks of SIGNAL_CHUNK
    res = replay(p, {}, T0, T0 + span)
    pts = res.series["x.OUT"]
    expect = Signal({"kind": "sine", "offset": 20, "amplitude": 2, "period": 7200}, R, T0)
    assert pts == expect.samples(T0, T0 + span, max_samples=10**6)
    assert len(pts) == 3 * 12 * STEPS_PER_SPAN + 1
    assert span > 10 * SIGNAL_CHUNK


def test_forecast_and_bool_inputs_follow_signals() -> None:
    p = plan(
        [("f", "FORECAST", {"hours_back": 0, "hours_ahead": 0}), ("b", "IN_BOOL")],
        [],
        sim={
            "signals": {
                "f": {"kind": "step", "from": 5, "to": 15, "at": 60},
                "b": {"kind": "pulse", "low": False, "high": True, "period": 100, "width": 50},
            }
        },
    )
    res = replay(p, {}, T0, T0 + 200)
    assert res.series["f.OUT"] == [(T0, 5.0), (T0 + 60, 15.0)]
    assert res.series["b.OUT"] == [
        (T0, True),
        (T0 + 50, False),
        (T0 + 100, True),
        (T0 + 150, False),
        (T0 + 200, True),
    ]


def test_bad_plan_signal_fails_the_run() -> None:
    p = signal_plan({"x": {"kind": "sine", "period": 0}})
    with pytest.raises(ValidationError, match="period"):
        SimSession(p, {}, T0, T0 + 60)


def test_step_finds_the_next_signal_change() -> None:
    p = signal_plan({"x": {"kind": "step", "from": 18, "to": 22, "at": 5 * 3600}})
    sim = SimSession(p, {}, T0, T0 + 86400)
    assert sim.next_due() == T0 + 5 * 3600  # beyond the first chunk
    sim.step()
    assert sim.now == T0 + 5 * 3600 and sim.rt.get_output("x") == 22


def test_set_signal_and_back_to_the_series() -> None:
    p = signal_plan({})
    sim = SimSession(p, {"x": [(T0, 10.0), (T0 + 7200, 11.0)]}, T0, T0 + 86400)
    sim.run_until(T0 + 600)
    sim.set_signal("x", {"kind": "ramp", "from": 0, "to": 100, "start": 0, "duration": 2000})
    assert sim.rt.get_output("x") == pytest.approx(30)  # the ramp at its own time from t0
    sim.run_until(T0 + 1500)
    assert sim.rt.get_output("x") == pytest.approx(75)
    sim.set_signal("x", None)  # back to the given series
    assert sim.rt.get_output("x") == 10.0
    sim.run_until(T0 + 7200)
    assert sim.rt.get_output("x") == 11.0
    assert [o["kind"] for o in sim.overrides] == ["signal", "signal"]
    assert sim.overrides[1]["value"] is None
    with pytest.raises(ValueError, match="not an input"):
        sim.set_signal("g", {"kind": "constant"})
    with pytest.raises(ValueError, match="unknown signal kind"):
        sim.set_signal("x", {"kind": "zigzag"})
    assert len(sim.overrides) == 2  # a bad request changes nothing


def test_live_sim_inputs_follow_the_signal_over_time() -> None:
    p = signal_plan({"x": {"kind": "pulse", "low": 10, "high": 30, "period": 60, "width": 30}})
    live = LiveSim(SimSession(p, {}, T0, T0 + 31 * 86400, keys=[]), speed=10, budget=10.0)
    snap = live.message()
    assert snap is not None and snap["values"]["x.OUT"] == 30 and snap["values"]["g.OUT"] is True
    for dt in (1.0, 1.0, 1.0, 0.5):  # 35 simulated seconds
        live.tick(dt)
    assert live.sim.rt.get_output("x") == 10 and live.sim.rt.get_output("g") is False
    live.control("pause")
    live.control("jump", seconds=2 * 86400)  # 48 chunks of signal changes, driven by ticks
    for _ in range(10):
        live.tick(0.1)
    assert live.sim.now == pytest.approx(T0 + 35 + 2 * 86400)
    live.apply("set_signal", "x", value={"kind": "constant", "value": 25})
    assert live.sim.rt.get_output("x") == 25
    with pytest.raises(ValueError, match="object"):
        live.apply("set_signal", "x", value=5)
    live.apply("set_signal", "x", value=None)  # no series: keeps its value
    assert live.sim.rt.get_output("x") == 25


def test_live_sim_from_a_history_point_plays_the_history_forward() -> None:
    hist = [(T0 - 100, 15.0), (T0 + 120, 25.0), (T0 + 600, 18.0)]
    p = signal_plan({})
    live = LiveSim(SimSession(p, {"x": hist}, T0, T0 + 31 * 86400, keys=[]), speed=60, budget=10.0)
    assert live.sim.rt.get_output("x") == 15.0  # the value at the start point
    live.tick(1.0)
    assert live.sim.now == pytest.approx(T0 + 60) and live.sim.rt.get_output("x") == 15.0
    live.tick(1.0)
    assert live.sim.rt.get_output("x") == 25.0 and live.sim.rt.get_output("g") is True
    live.apply("set_input", "x", value=30.0)  # a hand value holds until the next change
    assert live.sim.rt.get_output("x") == 30.0
    live.control("jump", seconds=600)
    live.tick(0.0)
    assert live.sim.rt.get_output("x") == 18.0 and live.sim.rt.get_output("g") is False
