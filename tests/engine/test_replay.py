"""Backtest runner (engine/replay.py)."""

from __future__ import annotations

import math
import os
import time

import pytest

from custom_components.yaac.engine.replay import forecast_inputs, replay, thin

from .helpers import plan


def test_records_change_points_and_timers() -> None:
    p = plan(
        [("i", "IN_BOOL"), ("t", "TON", {"PT": 10}), ("o", "OUT_BOOL")], ["i.OUT>t.IN", "t.Q>o.IN"]
    )
    r = replay(p, {"i": [(-5, False), (100, True), (200, False)]}, 0, 300)
    assert r.error is None
    assert r.series["i.OUT"] == [(0, False), (100, True), (200, False)]
    assert r.series["t.Q"] == [(0, False), (110, True), (200, False)]
    assert r.series["o.IN"] == [(0, False), (110, True), (200, False)]
    assert r.writes["o"] == [(0, False), (110, True), (200, False)]


def test_initial_value_is_last_sample_before_t0_and_missing_input_invalid() -> None:
    p = plan([("a", "IN_REAL"), ("b", "IN_REAL"), ("s", "ADD")], ["a.OUT>s.IN1", "b.OUT>s.IN2"])
    r = replay(p, {"a": [(-100, 1.0), (-10, 2.0), (50, 3.0)]}, 0, 100)
    assert r.series["a.OUT"] == [(0, 2.0), (50, 3.0)]
    assert r.series["s.OUT"] == [(0, None)]
    assert r.status["s"] == "invalid"


def test_output_gate_deadband_and_interval() -> None:
    p = plan(
        [("i", "IN_REAL"), ("o", "OUT_REAL", {"deadband": 0.5, "min_interval_s": 60})],
        ["i.OUT>o.IN"],
    )
    r = replay(p, {"i": [(0, 20.0), (10, 20.2), (20, 21.0), (30, 22.0)]}, 0, 200)
    assert r.writes["o"] == [(0, 20.0), (60, 22.0)]


def test_hand_values_apply_and_plan_dict_accepted() -> None:
    p = plan([("i", "IN_REAL"), ("g", "GT", {"IN2": 5})], ["i.OUT>g.IN1"]).to_dict()
    p["blocks"][1]["hand"] = {"OUT": {"on": True, "value": True}}
    r = replay(p, {"i": [(0, 1.0)]}, 0, 10)
    assert r.series["g.OUT"] == [(0, True)]


def test_rejects_bad_arguments() -> None:
    p = plan([("i", "IN_REAL"), ("s", "ADD")], ["i.OUT>s.IN1"])
    with pytest.raises(ValueError):
        replay(p, {}, 10, 10)
    with pytest.raises(ValueError):
        replay(p, {"s": [(0, 1)]}, 0, 10)
    with pytest.raises(ValueError):
        replay(p, {}, 0, 40 * 86400)


def test_pid_24h_real_profile_is_fast() -> None:
    """Acceptance: PID over 24 h of a temperature profile (1-min samples), cycle mode 1 s.

    Target < 2 s (usually 0.7-1 s); the test allows 3 s so a busy machine does not fail it.
    """
    p = plan(
        [
            ("pv", "IN_REAL"),
            ("c", "PID", {"SP": 21, "KP": 2, "TI": 600}),
            ("o", "OUT_REAL", {"deadband": 0.1}),
        ],
        ["pv.OUT>c.PV", "c.OUT>o.IN"],
        mode="cycle",
        cycle_ms=1000,
    )
    temps = [(m * 60.0, 20 + 1.5 * math.sin(m / 180)) for m in range(-1, 24 * 60)]
    start = time.perf_counter()
    r = replay(p, {"pv": temps}, 0, 86400)
    took = time.perf_counter() - start
    assert r.error is None
    assert len(r.series["pv.OUT"]) == 24 * 60
    assert r.writes["o"]
    # wall-clock budget only locally: CI runs with coverage tracing on shared runners (5-10 s)
    if not os.environ.get("CI"):
        assert took < 3.0, took


def test_thin_keeps_shape_and_ends() -> None:
    pts = [(float(t), float(t % 10)) for t in range(10000)]
    out = thin(pts, 0, 10000, 100)
    assert len(out) <= 400
    assert out[0] == pts[0] and out[-1] == pts[-1]
    assert max(v for _, v in out) == 9.0 and min(v for _, v in out) == 0.0
    assert thin(pts[:50], 0, 50, 100) == pts[:50]


def test_records_data_series_for_the_canvas() -> None:
    p = plan(
        [
            ("i", "IN_REAL"),
            ("c", "SEL_DATA", {"n_inputs": 3, "IN0": {"a": 1}, "IN1": {"a": 2}}),
            ("o", "OUT_DATA"),
        ],
        ["i.OUT>c.K", "c.OUT>o.IN"],
    )
    r = replay(p, {"i": [(0, 0.0), (50, 1.0)]}, 0, 100)
    assert r.series["c.OUT"] == [(0, {"a": 1}), (50, {"a": 2})]
    assert r.writes["o"] == [(0, {"a": 1}), (50, {"a": 2})]


def test_thin_text_and_data_keeps_bucket_ends() -> None:
    pts = [(float(t), {"n": t}) for t in range(1000)] + [(1000.0, "x")]
    out = thin(pts, 0, 1001, 10)
    assert out[0] == pts[0] and out[-1] == pts[-1]
    assert len(out) <= 22


def test_forecast_inputs_perfect_foresight() -> None:
    hour = 3600.0
    samples = [(-48 * hour, 10.0), (0.0, 20.0)]  # 10 °C until t=0, then 20 °C
    pts = forecast_inputs(samples, 0, 2 * hour, 2, 2, 3600, known_until=3 * hour)
    assert [t for t, _ in pts] == [0, hour, 2 * hour]
    assert pts[0][1] == ([10.0, 10.0, 20.0, 20.0], None, 2)
    assert pts[2][1] == ([20.0, 20.0, 20.0], None, 2)  # only 1 h known ahead
    p = plan([("f", "FORECAST", {"hours_back": 2, "hours_ahead": 2})], [])
    r = replay(p, {"f": pts}, 0, 2 * hour)
    assert r.series["f.OUT"] == [(0, 15.0), (hour, 17.5), (2 * hour, 20.0)]


def test_forecast_inputs_current_value() -> None:
    pts = forecast_inputs([(0.0, 10.0), (100.0, 12.0)], 0, 200, 0, 0, 60, known_until=200)
    assert pts[0] == (0, [10.0]) and pts[-1] == (180, [12.0])


def test_forecast_inputs_on_the_clock_grid() -> None:
    pts = forecast_inputs([(0.0, 10.0)], 420, 2000, 0, 0, 900, known_until=2000)
    assert [t for t, _ in pts] == [420, 900, 1800]


def test_forecast_inputs_off_the_full_hour_and_with_a_gap() -> None:
    """B2: a refresh at :20 gives the forecast hours from the full hour (as live), and an hour
    without recorded data is a gap, not a shift."""
    hour = 3600.0
    samples = [(0.0, 10.0), (hour, None), (2 * hour, 30.0)]
    pts = forecast_inputs(samples, 1200, 1200, 0, 3, 3600, known_until=3 * hour)
    assert pts[0][1] == ([10.0, None, 30.0], None, 0)
