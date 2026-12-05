"""POWER_BALANCE: surplus, moving average, budget, battery, §14a cap, validity (FakeClock)."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks import catalog, cfg_schemas
from custom_components.yaac.blocks.energy import WINDOW_MAX, PowerBalance
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

INPUTS = ("GRID", "ALREADY", "BAT", "RESERVE", "IMPORT_MAX", "LIMIT", "LIMIT_W")


def rig(
    params: dict[str, Any] | None = None, cfg: dict[str, Any] | None = None, stale: bool = False
) -> Rig:
    """A balance with every input wired to an IN block (in_GRID ...), optionally a CFG block.
    The stale check (default 300 s) is off unless ``stale`` or the params set ``stale_s``: the
    tests of the moving average let long times pass with an unchanged meter."""
    own = dict(params or {})
    if not stale:
        own.setdefault("stale_s", 0.0)
    blocks: list[Any] = [("b", "POWER_BALANCE", own)]
    wires = []
    for port in INPUTS:
        kind = "IN_BOOL" if port == "LIMIT" else "IN_REAL"
        blocks.append((f"in_{port}", kind))
        wires.append(f"in_{port}.OUT>b.{port}")
    if cfg is not None:
        blocks.append(("cfg", "CFG", {"kind": "power_balance", **cfg}))
        wires.append("cfg.OUT>b.CFG")
    p = plan(blocks, wires)
    assert validate(p) == []
    r = Rig(p)
    r.set(in_ALREADY=0.0, in_BAT=0.0, in_RESERVE=0.0, in_IMPORT_MAX=0.0, in_LIMIT=False)
    r.set(in_LIMIT_W=4200.0)
    return r


def put(r: Rig, **values: Any) -> None:
    r.set(**{f"in_{k}": v for k, v in values.items()})


def out(r: Rig, port: str) -> Any:
    return r.out("b", port)


def test_constant_export_is_surplus() -> None:
    r = rig()
    put(r, GRID=-1500.0)
    assert out(r, "RAW") == 1500
    assert out(r, "SURPLUS") == 1500  # first value: no start-up ramp
    assert out(r, "BUDGET") == 1500
    assert out(r, "VALID") is True
    assert out(r, "EXPORT") is True and out(r, "IMPORT") is False
    put(r, GRID=800.0)  # import: negative surplus, budget 0
    r.clock.advance(60)
    assert out(r, "SURPLUS") == -800
    assert out(r, "BUDGET") == 0
    assert out(r, "IMPORT") is True and out(r, "EXPORT") is False


def test_invert_counts_export_positive() -> None:
    r = rig({"invert": True})
    put(r, GRID=1500.0)
    assert out(r, "SURPLUS") == 1500


def test_step_ramps_linearly_over_the_window() -> None:
    r = rig({"round_w": 0})
    put(r, GRID=0.0)
    r.clock.advance(100)
    put(r, GRID=-1200.0)
    assert out(r, "RAW") == 1200
    assert out(r, "SURPLUS") == pytest.approx(0, abs=1e-6)
    r.clock.advance(30)  # woken by the block itself
    assert out(r, "SURPLUS") == pytest.approx(600, abs=1e-6)
    r.clock.advance(15)
    assert out(r, "SURPLUS") == pytest.approx(900, abs=1e-6)
    r.clock.advance(15)
    assert out(r, "SURPLUS") == pytest.approx(1200, abs=1e-6)
    r.clock.advance(5)
    assert "b" not in r.rt._timers  # settled: no wake-up pending


def test_opposite_steps_of_already_and_grid_keep_the_mean() -> None:
    r = rig({"round_w": 0})
    put(r, GRID=-2000.0)
    r.clock.advance(120)
    # a 1500 W load switches on: ALREADY at once, the meter at the same instant
    put(r, ALREADY=1500.0, GRID=-500.0)
    assert out(r, "SURPLUS") == pytest.approx(2000)
    r.clock.advance(60)
    assert out(r, "SURPLUS") == pytest.approx(2000)


def test_meter_latency_moves_the_mean_by_p_latency_over_avg() -> None:
    r = rig({"round_w": 0, "avg_s": 60})
    put(r, GRID=-2000.0)
    r.clock.advance(120)
    put(r, ALREADY=1500.0)  # the meter follows 2 s later
    r.clock.advance(2)
    put(r, GRID=-500.0)
    assert out(r, "RAW") == pytest.approx(2000)
    assert out(r, "SURPLUS") == pytest.approx(2000 + 1500 * 2 / 60)
    r.clock.advance(60)
    assert out(r, "SURPLUS") == pytest.approx(2000)


def test_reserve_and_rounding() -> None:
    r = rig()
    put(r, GRID=-1234.0, RESERVE=100.0)
    assert out(r, "RAW") == 1130
    r2 = rig({"round_w": 50})
    put(r2, GRID=-1234.0)
    assert out(r2, "SURPLUS") == 1250
    r3 = rig({"round_w": 0})
    put(r3, GRID=-1234.5)
    assert out(r3, "SURPLUS") == 1234.5


@pytest.mark.parametrize(
    ("share", "allow", "bat", "expect"),
    [
        (0, False, 1000.0, 500),  # charging: battery first, nothing extra
        (50, False, 1000.0, 1000),
        (100, False, 1000.0, 1500),
        (0, False, -800.0, -300),  # discharging is subtracted
        (0, True, -800.0, 500),  # ... unless allowed
    ],
)
def test_battery(share: float, allow: bool, bat: float, expect: float) -> None:
    r = rig({"bat_share": share, "allow_discharge": allow})
    put(r, GRID=-500.0, BAT=bat)
    assert out(r, "SURPLUS") == expect


def test_battery_sensor_inverted() -> None:
    r = rig({"bat_share": 100, "bat_invert": True})
    put(r, GRID=-500.0, BAT=-1000.0)  # this sensor counts charging negative
    assert out(r, "SURPLUS") == 1500


def test_import_max_adds_to_the_budget_limit_caps_only_the_import_part() -> None:
    r = rig()
    put(r, GRID=-1000.0, IMPORT_MAX=6000.0)
    assert out(r, "BUDGET") == 7000
    put(r, LIMIT=True)
    assert out(r, "BUDGET") == 1000 + 4200
    put(r, LIMIT_W=0.0)
    assert out(r, "BUDGET") == 1000  # PV surplus is never limited
    put(r, IMPORT_MAX=-500.0, LIMIT=False)
    assert out(r, "BUDGET") == 1000  # a negative import does not cut the surplus
    put(r, GRID=2000.0)
    r.clock.advance(61)
    assert out(r, "BUDGET") == 0  # never negative


def test_export_import_hysteresis() -> None:
    r = rig({"avg_s": 0, "thresh_w": 100})
    put(r, GRID=-50.0)
    assert out(r, "EXPORT") is False
    put(r, GRID=-100.0)
    assert out(r, "EXPORT") is True
    put(r, GRID=-10.0)
    assert out(r, "EXPORT") is True  # released only at 0
    put(r, GRID=0.0)
    assert out(r, "EXPORT") is False
    put(r, GRID=60.0)
    assert out(r, "IMPORT") is False
    put(r, GRID=150.0)
    assert out(r, "IMPORT") is True
    put(r, GRID=5.0)
    assert out(r, "IMPORT") is True
    put(r, GRID=-5.0)
    assert out(r, "IMPORT") is False and out(r, "EXPORT") is False


def test_invalid_grid_and_recovery_with_an_empty_window() -> None:
    r = rig({"round_w": 0})
    put(r, GRID=-3000.0)
    r.clock.advance(100)
    put(r, GRID=None)
    assert out(r, "VALID") is False
    assert out(r, "SURPLUS") is None and out(r, "BUDGET") is None and out(r, "RAW") is None
    assert out(r, "EXPORT") is False
    r.clock.advance(10)
    put(r, GRID=-1000.0)
    assert out(r, "VALID") is True
    assert out(r, "SURPLUS") == 1000  # the old values are gone


def test_stale_grid_turns_invalid_without_an_input_change() -> None:
    r = rig({"stale_s": 30})
    put(r, GRID=-1000.0)
    r.clock.advance(29)
    assert out(r, "VALID") is True
    r.clock.advance(2)  # the block wakes at the deadline
    assert out(r, "VALID") is False
    assert out(r, "BUDGET") is None
    put(r, ALREADY=100.0)  # another input changing does not make GRID fresh
    assert out(r, "VALID") is False
    put(r, GRID=-1010.0)
    assert out(r, "VALID") is True
    assert out(r, "SURPLUS") == 1110


def test_stale_check_is_on_by_default() -> None:
    """A meter that stops reporting must not keep a phantom surplus for the loads (failsafe
    review M13): without ``stale_s`` the value unchanged for 300 s is invalid."""
    r = rig(stale=True)
    put(r, GRID=-1000.0)
    r.clock.advance(299)
    assert out(r, "VALID") is True
    r.clock.advance(2)
    assert out(r, "VALID") is False
    assert out(r, "BUDGET") is None
    put(r, GRID=-1000.0)  # a report with the same value after the stop is not a change either
    assert out(r, "VALID") is False
    put(r, GRID=-900.0)
    assert out(r, "VALID") is True


def test_stale_check_can_be_switched_off() -> None:
    r = rig({"stale_s": 0}, stale=True)
    put(r, GRID=-1000.0)
    r.clock.advance(86400)
    assert out(r, "VALID") is True
    assert out(r, "SURPLUS") == 1000


def test_default_stale_s_is_300() -> None:
    assert cfg_schemas.defaults("power_balance")["stale_s"] == 300.0


def test_own_param_beats_cfg_beats_default() -> None:
    r = rig(cfg={"avg_s": 0, "round_w": 100})
    put(r, GRID=-1234.0)
    assert out(r, "SURPLUS") == 1200  # round_w from CFG
    r2 = rig({"round_w": 1}, cfg={"round_w": 100})
    put(r2, GRID=-1234.0)
    assert out(r2, "SURPLUS") == 1234  # own value wins
    # a Settings block of another kind: a validation error, and it changes nothing
    p = plan(
        [("b", "POWER_BALANCE"), ("cfg", "CFG", {"kind": "load", "on_delay_s": 5})],
        ["cfg.OUT>b.CFG"],
    )
    assert validate(p) == [
        "wire cfg.OUT -> b.CFG: Settings of kind 'load', CFG needs 'power_balance'"
    ]
    from custom_components.yaac.blocks import cfg_schemas as cs

    load = cs.effective("load", {})
    assert PowerBalance("b", {}).cfg({"CFG": load})["round_w"] == 10.0


def test_cfg_of_another_kind_does_not_set_shared_keys() -> None:
    """Kinds share keys (hyst_w, measured, on_delay_s, capacity_kwh ...): a CFG value of another
    kind must not set them."""
    from custom_components.yaac.blocks import cfg_schemas as cs

    load = cs.effective("load", {"hyst_w": 777, "on_delay_s": 1})
    assert cs.resolve("ev_charger", load, {}) == cs.defaults("ev_charger")
    bat = cs.effective("battery", {"capacity_kwh": 33})
    assert cs.resolve("ev_charger", bat, {}) == cs.defaults("ev_charger")
    own = cs.effective("ev_charger", {"hyst_w": 777})
    assert cs.resolve("ev_charger", own, {})["hyst_w"] == 777


def test_cfg_kind_mismatch_is_ignored_in_resolve() -> None:
    b = PowerBalance("b", {})
    assert b.cfg({"CFG": {"avg_s": "x", "nope": 1}})["avg_s"] == 60.0
    assert b.cfg({"CFG": None})["round_w"] == 10.0


def test_window_is_capped() -> None:
    r = rig({"avg_s": 3600, "round_w": 0})
    for i in range(WINDOW_MAX + 50):
        put(r, GRID=-float(i % 7) - 1)
        r.clock.advance(1.0)
    b = r.rt.blocks["b"]
    assert isinstance(b, PowerBalance)
    assert len(b.win) <= WINDOW_MAX


def test_close_points_are_merged() -> None:
    r = rig({"avg_s": 1000, "round_w": 0})
    put(r, GRID=-100.0)
    r.clock.advance(0.5)
    put(r, GRID=-200.0)  # < avg_s / 1000 after the last point: replaces it
    b = r.rt.blocks["b"]
    assert len(b.win) == 1


def test_bad_own_setting_is_a_validation_error_and_catalog_names_the_kind() -> None:
    p = plan([("b", "POWER_BALANCE", {"avg_s": -1, "invert": "yes"})], [])
    errors = validate(p)
    assert any("avg_s" in e for e in errors) and any("invert" in e for e in errors)
    entry = next(e for e in catalog() if e["type"] == "POWER_BALANCE")
    assert entry["cfg"] == "power_balance"
    assert entry["params"]["avg_s"] is None
    assert entry["meta"]["invert"]["kind"] == "bool"
    assert entry["port_desc"]["avg_s"]
    assert entry["i18n"]["de"]["port_desc"]["avg_s"] != entry["port_desc"]["avg_s"]
    assert entry["bundles"] == {"in": ["CFG"]}
