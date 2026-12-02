"""EV_PLAN: charging planner over prices and PV (engine.ev_plan and the block). FakeClock,
t = 0 is local midnight (UTC in the tests)."""

from __future__ import annotations

import math
from typing import Any

import pytest

from custom_components.yaac.engine import ev_plan as evp
from custom_components.yaac.engine import slots as sl
from custom_components.yaac.engine.graph import validate

from .helpers import Rig, plan

H = 3600.0
#: 30 ct all day, 10 ct from 02:00 to 04:00
PRICES = {"t0": 0, "step": 3600, "v": [30, 30, 10, 10] + [30] * 44}
CAR = {"kind": "ev_charger", "capacity_kwh": 60, "efficiency": 0.9}
P11 = 16 * 230 * 3  # 11040 W


def problem(
    prices: list[float],
    need_kwh: float,
    p_max: float = 10000.0,
    p_min: float = 0.0,
    start_ct: float = 0.0,
    pv: list[float] | None = None,
    hours: float = 8.0,
    feed_in: float = 8.0,
    cap_w: float | None = None,
) -> evp.Problem:
    st = sl.Stages(0.0, (3600,) * len(prices))
    led = sl.build(
        st,
        {"t0": 0, "step": 3600, "v": prices},
        None if pv is None else {"t0": 0, "step": 3600, "v": pv},
        0.0,
        None,
        feed_in,
        cap_w,
    )
    return evp.Problem(
        led, need_kwh * 1000, p_max, p_min, evp.availability(st, 0.0, hours * H), start_ct
    )


def test_greedy_takes_the_cheapest_hours() -> None:
    pl = evp.solve(problem([30, 10, 20, 5, 30, 30, 30, 30], 15.0))
    assert pl.p_w == [0, 5000, 0, 10000, 0, 0, 0, 0]
    assert pl.ok
    assert pl.cost == pytest.approx(10 * 5 + 5 * 10)
    assert pl.starts == 2


def test_deadline_cuts_the_horizon_and_too_late_takes_all() -> None:
    pl = evp.solve(problem([30, 30, 30, 30, 1, 1, 1, 1], 20.0, hours=3.0))
    assert pl.p_w[3:] == [0] * 5
    assert pl.ok  # 30 kWh fit before the deadline, the cheap hours after it are cut
    pl2 = evp.solve(problem([30] * 8, 40.0, hours=3.0))
    assert not pl2.ok
    assert pl2.p_w[:3] == [10000] * 3


def test_pv_surplus_first_then_grid() -> None:
    pv = [0, 0, 4000, 4000, 0, 0, 0, 0]
    pl = evp.solve(problem([30] * 8, 10.0, pv=pv))
    # surplus (8 ct lost feed-in) is used fully before grid energy
    assert pl.p_w[2] >= 4000 and pl.p_w[3] >= 4000
    assert sum(pl.grid_w) == pytest.approx(2000)


def test_surplus_only_without_departure() -> None:
    pv = [0, 0, 3000, 3000, 0, 0, 0, 0]
    pr = problem([30] * 8, 20.0, pv=pv)
    pr = evp.Problem(pr.led, pr.need_wh, pr.p_max_w, 0.0, pr.avail, surplus_only=True)
    pl = evp.solve(pr)
    assert pl.p_w == [0, 0, 3000, 3000, 0, 0, 0, 0]
    assert sum(pl.grid_w) == 0


def test_minimum_power_raises_or_drops_a_stage() -> None:
    # 10.5 kWh with 10 kW: the 0.5 kWh rest would be 500 W < 1400 W minimum
    pl = evp.solve(problem([5, 10, 30, 30, 30, 30, 30, 30], 10.5, p_min=1400.0))
    assert all(x == 0 or x >= 1400 - 1e-6 for x in pl.p_w)
    assert pl.ok
    assert pl.wh >= 10500 - 1


def test_start_cost_merges_runs() -> None:
    prices = [10, 11, 10, 30, 30, 30, 30, 30]
    split = evp.solve(problem(prices, 15.0))
    assert split.starts == 2  # hours 0 and 2 full, 1 half
    merged = evp.solve(problem([10, 30, 10, 30, 30, 30, 30, 30], 10.0, p_max=5000, start_ct=200))
    assert merged.starts == 1
    assert merged.p_w[:2] == [5000, 5000] or merged.p_w[1:3] == [5000, 5000]


def test_cap_w_limits_grid_import() -> None:
    pl = evp.solve(problem([10] * 8, 20.0, cap_w=4000.0))
    assert max(pl.p_w) <= 4000 + 1e-6
    assert pl.ok


def test_availability_of_partial_stages() -> None:
    st = sl.Stages(0.0, (900, 900, 3600))
    assert evp.availability(st, 450.0, 2700.0) == (0.5, 1.0, 0.25)
    assert evp.availability(st, 0.0, None) == (1.0, 1.0, 1.0)


# --- the block -------------------------------------------------------------------------------


def rig(
    params: dict[str, Any] | None = None, cfg: dict[str, Any] | None = None, **start: Any
) -> Rig:
    p = plan(
        [
            ("soc", "IN_REAL"),
            ("con", "IN_BOOL"),
            ("cfg", "CFG", {**CAR, **(cfg or {})}),
            (
                "ev",
                "EV_PLAN",
                {"PRICES": PRICES, "DEPART": 7.0, "TARGET": 80.0, "LOAD": 0, **(params or {})},
            ),
        ],
        ["soc.OUT>ev.SOC", "con.OUT>ev.CONNECTED", "cfg.OUT>ev.CFG"],
    )
    assert validate(p) == []
    r = Rig(p)
    r.set(**{"soc": 50.0, "con": True, **start})
    return r


def e(r: Rig, port: str) -> Any:
    return r.out("ev", port)


def test_block_plans_the_cheap_night_hours() -> None:
    r = rig()
    assert e(r, "VALID") is True
    assert e(r, "NEED") == pytest.approx(20.0, abs=0.01)  # 30 % of 60 kWh / 0.9
    assert e(r, "OK") is True
    assert e(r, "WHY") == "plan"
    assert e(r, "ACTIVE") is False
    plan_ = e(r, "PLAN")
    assert plan_["n"] == [32, 28]
    p = plan_["p"]
    on = [k for k, x in enumerate(p) if x > 0]
    assert min(on) == 8 and max(on) <= 15  # 02:00..04:00 in 15-minute stages
    assert e(r, "FINISH") <= 4.0
    assert e(r, "COST") == pytest.approx((20.0 * 10 + 3) / 100, abs=0.01)  # + one start
    r.clock.advance(2 * H + 1)
    assert e(r, "ACTIVE") is True
    assert e(r, "P_SET") == pytest.approx(P11)


def test_block_without_soc_is_invalid_and_kwh_target_uses_e() -> None:
    r = rig(soc=-1.0)
    assert e(r, "VALID") is False
    assert e(r, "WHY") == "no_soc"
    r2 = rig({"TARGET": 10.0, "E": 4.0}, {"target_kind": "kwh"}, soc=-1.0)
    assert e(r2, "VALID") is True
    assert e(r2, "NEED") == pytest.approx(6.0)


def test_unplugged_and_disabled() -> None:
    r = rig(con=False)
    assert e(r, "WHY") == "no_car"
    assert e(r, "ACTIVE") is False
    assert e(r, "PLAN") is None
    r.set(con=True)
    assert e(r, "WHY") == "plan"


def test_departure_over_midnight_and_too_late() -> None:
    # 22:00 now, departure 01:00, 20 kWh at 11 kW: fits (deadline 00:30)
    r = rig({"DEPART": 1.0})
    r.clock.advance(22 * H)
    assert e(r, "OK") is True
    assert e(r, "PLAN")["depart"] == pytest.approx(25 * H)
    # departure in 45 min: not enough time
    r.clock.advance(2 * H + 15 * 60)
    assert e(r, "OK") is False
    assert e(r, "WHY") == "too_late"
    assert e(r, "ACTIVE") is True


def test_used_adds_taken_and_limit_caps() -> None:
    taken = {"t0": 0, "step": 900, "v": [1000.0] * 144}
    r = rig({"TAKEN": taken, "LIMIT_W": 3000.0})
    used = e(r, "USED")
    assert len(used["hold"]) == len(used["v"]) and 1 in used["hold"]
    p = e(r, "PLAN")["p"]
    assert max(p) <= 3000 + 1e-6
    assert used["v"][0] == pytest.approx(1000.0 + p[0])
    k = next(k for k, x in enumerate(p) if x > 0)
    assert used["v"][k] == pytest.approx(1000.0 + p[k], abs=0.1)


def test_no_prices_falls_back_to_flat() -> None:
    r = rig({"PRICES": None})
    assert e(r, "OK") is True
    assert "flat_price" in e(r, "PLAN")["assumed"]


def test_replan_when_need_moves() -> None:
    r = rig()
    first = e(r, "PLAN")["need"]
    r.set(soc=70.0)
    assert e(r, "PLAN")["need"] == pytest.approx(first / 3, abs=0.01)
    assert not math.isnan(e(r, "COST"))
