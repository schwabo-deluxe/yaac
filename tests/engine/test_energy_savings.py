"""engine/savings.py (end-state and comfort correction) and scripts/energy_savings.py (closed
loop THERMAL_PLAN -> SG_READY -> HP_SIM on FakeClock, one scenario)."""

from __future__ import annotations

import importlib.util
import sys
from pathlib import Path
from types import ModuleType

import pytest

from custom_components.yaac.engine import savings as sv
from custom_components.yaac.engine import thermal as th

SCRIPT = Path(__file__).resolve().parents[2] / "scripts" / "energy_savings.py"
B = th.Building(tau_h=110.0, k_h=31.0, q_nom_w=9000.0, tau_floor_h=2.0)
HP = th.heat_pump_from({})


@pytest.fixture(scope="module")
def es() -> ModuleType:
    spec = importlib.util.spec_from_file_location("energy_savings", SCRIPT)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = mod  # dataclasses look the module up
    spec.loader.exec_module(mod)
    return mod


def test_end_state_values_missing_heat_at_mean_price_and_cop() -> None:
    same = sv.EndState(21.0, 0.5, 48.0)
    assert sv.end_state_ct(B, HP, same, same, 30.0, [0.0]) == 0.0
    colder = sv.EndState(20.8, 0.5, 48.0)
    ct = sv.end_state_ct(B, HP, colder, same, 30.0, [0.0])
    # 0.2 K of the house's capacity (tau · UA), bought back at COP(0 °C) and 30 ct
    heat_wh = 0.2 * B.c_wh_k
    assert ct == pytest.approx(heat_wh / sv.mean_cop(HP, [0.0]) / 1000.0 * 30.0)
    assert ct > 0
    # warmer and a fuller tank: credit (negative)
    assert sv.end_state_ct(B, HP, sv.EndState(21.2, 0.5, 52.0), same, 30.0, [0.0]) < 0
    # heat still in the screed counts: u_f 0.6 vs 0.5 = 0.1 · q_nom · tau_floor
    screed = sv.end_state_ct(B, HP, sv.EndState(21.0, 0.6, 48.0), same, 30.0, [0.0])
    assert screed == pytest.approx(-0.1 * 9000.0 * 2.0 / sv.mean_cop(HP, [0.0]) / 1000.0 * 30.0)
    # hot water at the (worse) tank COP
    tank = sv.end_state_ct(B, HP, sv.EndState(21.0, 0.5, 47.0), same, 30.0, [0.0])
    assert tank == pytest.approx(HP.c_dhw_wh_k / sv.mean_cop(HP, [0.0], True) / 1000.0 * 30.0)
    assert sv.mean_cop(HP, [0.0], True) < sv.mean_cop(HP, [0.0])


def test_comfort_charges_a_cooler_mean_room() -> None:
    ct = sv.comfort_ct(B, HP, 20.9, 21.0, 48.0, 30.0, [0.0])
    assert ct == pytest.approx(B.ua_w_k * 0.1 * 48.0 / sv.mean_cop(HP, [0.0]) / 1000.0 * 30.0)
    assert sv.comfort_ct(B, HP, 21.1, 21.0, 48.0, 30.0, [0.0]) == pytest.approx(-ct)
    assert sv.saving_pct(100.0, 90.0) == pytest.approx(10.0)
    assert sv.saving_pct(0.0, 5.0) == 0.0


def test_price_days_have_the_spread_and_mean(es: ModuleType) -> None:
    for spread in es.SPREADS:
        day = es.price_day(spread)
        assert len(day) == 24
        assert max(day) - min(day) == pytest.approx(spread, abs=0.05)
        assert sum(day) / 24 == pytest.approx(es.MEAN_CT, abs=0.05)
        assert day.index(max(day)) in (17, 18) and day.index(min(day)) in (2, 3, 4)
    assert min(es.t_out_at("cold", h / 4) for h in range(96)) < -5.0


def test_closed_loop_scenario_saves_a_little_and_fair_counting_is_smaller(
    es: ModuleType,
) -> None:
    sc = es.Scenario(12.0, "cold")
    base, plan = es.run(sc, False), es.run(sc, True)
    assert base.lock_h == 0 and base.boost_h == 0
    assert plan.lock_h > 0
    row = es.compare(sc, base, plan)
    # cheaper, but the honest number is a few %, below the raw one (colder end / mean room)
    assert 0.0 < row.fair < row.raw < 10.0
    assert plan.min_room > 20.3
    text = es.table([row]) + es.summary([row])
    assert "| 12 ct, cold, exact, lock |" in text and "fair saving" in text
