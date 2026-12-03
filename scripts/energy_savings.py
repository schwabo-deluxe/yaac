"""How much does the heat-pump planner save? Closed-loop scenarios, honestly counted.

Runs ``THERMAL_PLAN -> SG_READY -> HP_SIM`` (house_10kw / hp_10kw, floor heating, FakeClock,
48 h in 5-minute steps) once planned and once in plain operation (SG state 2 all the time) for
every scenario and prints a markdown table:

* **Prices:** synthetic all-in day-ahead days (ct/kWh incl. grid fee, levies and VAT) with a
  typical German winter-weekday shape (night trough, morning and evening peak, small noon dip;
  shape after the mean EPEX DE-LU hourly profile of winter weekdays) scaled to an all-in
  spread (max − min) of 8 / 12 / 20 / 27 ct around a 30 ct mean. 8 ct is a calm windy day,
  12 ct a typical winter weekday, 20 ct a volatile one; 27 ct is the spread of the unit
  test's price curve (18–45 ct) and happens on few days (dark doldrums). The series are an
  assumption, not recorded prices: check them against the Nord Pool / EPEX history of the
  own tariff before quoting a number.
* **Weather:** a daily course (minimum 06:00, maximum 15:00): cold −3 °C ± 3 K, mild 6 °C ± 3 K;
  the planner gets it as a perfect hourly forecast.
* **Model:** the planner's building model equals the plant, or is off by ±20 % on ``tau_h``
  and ``k_h`` (slower and weaker / faster and stronger than the real house).
* **Lock:** ``use_lock`` on (SG 1 allowed) or off (boost only, SG 2 <-> 3).
* **PV** (extra rows): a clear winter day on 6 kWp, base load as a daily profile (passed in
  as TAKEN), cost = import · price − export · 8 ct.

Savings are reported three ways (positive = planned is cheaper):

* ``raw``: energy cost only (what the unit test counts);
* ``end``: plus the end state: the heat the plain run holds more at the end (room, screed,
  tank) is bought back at the mean price and mean COP (``engine/savings.py``);
* ``fair``: plus the comfort difference: a room kept cooler on average saved heat loss
  (``UA · ΔT · h``), which is lowering the setpoint, not shifting load; that is charged back.
  A warmer mean room is not credited (nobody asked for it).
* ``vs fixed``: ``fair`` against the plain run on a fixed tariff at the day's mean all-in
  price (the customer's usual comparison; same-day prices only, so the winter effect that
  heat pumps run most in cold, often dear weeks is not in it).

``fair`` is the number to quote. Limits: one zone, perfect weather forecast, the simulated heat
pump follows SG Ready exactly as the planner assumes and catches up with its normal COP; no
heating rod; real heat pumps may defrost or run the rod after a lock.

    python scripts/energy_savings.py                # full table (~2-4 min)
    python scripts/energy_savings.py --quick        # 12 ct cold, exact model only
"""

from __future__ import annotations

import argparse
import math
import sys
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.dont_write_bytecode = True

from custom_components.yaac.engine import savings as sv  # noqa: E402
from custom_components.yaac.engine.clock import FakeClock  # noqa: E402
from custom_components.yaac.engine.graph import Plan, validate  # noqa: E402
from custom_components.yaac.engine.runtime import Runtime  # noqa: E402

H = 3600.0
STEP = 300.0
HOURS = 48
FEED_IN = 8.0
#: winter weekday shape of the day-ahead price, €/MWh (mean hourly EPEX DE-LU profile, rounded)
SHAPE_EUR = [95, 90, 87, 85, 86, 92, 110, 130, 135, 125, 115, 108,
             105, 105, 110, 120, 135, 150, 148, 135, 120, 110, 105, 98]  # fmt: skip
SPREADS = (8.0, 12.0, 20.0, 27.0)
MEAN_CT = 30.0
WEATHER = {"cold": (-3.0, 3.0), "mild": (6.0, 3.0)}
#: planner building = plant, or off by ±20 % (tau_h, k_h factors)
MODELS = {"exact": (1.0, 1.0), "tau+20/k-20": (1.2, 0.8), "tau-20/k+20": (0.8, 1.2)}
PLANT = {"tau_h": 110.0, "k_h": 31.0, "q_nom_w": 9000.0, "tau_floor_h": 2.0}
#: base load profile (W) and clear winter day on 6 kWp (W), local hours
LOAD_DAY = [250] * 6 + [450, 650, 550] + [350] * 8 + [600, 750, 750, 650, 500] + [300] * 2
PV_DAY = [0.0] * 8 + [300, 1200, 2200, 2800, 2900, 2500, 1700, 700] + [0.0] * 8


def price_day(spread: float) -> list[float]:
    lo, hi = min(SHAPE_EUR), max(SHAPE_EUR)
    norm = [(v - lo) / (hi - lo) for v in SHAPE_EUR]
    mean = sum(norm) / len(norm)
    return [round(MEAN_CT + spread * (n - mean), 2) for n in norm]


def t_out_at(weather: str, h: float) -> float:
    mean, amp = WEATHER[weather]
    # maximum at 15:00, minimum at 03:00 shifted towards 06:00 by a second harmonic
    x = 2 * math.pi * (h - 15.0) / 24.0
    return mean + amp * (0.85 * math.cos(x) + 0.15 * math.cos(2 * x))


def series(values: list[float], step: float = H) -> dict[str, Any]:
    return {"t0": 0, "step": step, "v": values}


@dataclass(frozen=True)
class Scenario:
    spread: float
    weather: str
    model: str = "exact"
    lock: bool = True
    pv: bool = False

    @property
    def name(self) -> str:
        return (
            f"{self.spread:g} ct, {self.weather}, {self.model}, "
            f"{'lock' if self.lock else 'boost only'}{', PV' if self.pv else ''}"
        )


@dataclass
class Run:
    cost_ct: float
    #: the same run on a fixed tariff at the day's mean all-in price
    fixed_ct: float
    kwh: float
    mean_room: float
    min_room: float
    end: sv.EndState
    lock_h: float
    boost_h: float
    plant: Any = field(repr=False)


def run(sc: Scenario, planned: bool) -> Run:
    """One closed loop over HOURS; cost per 5-minute step at the hour's price."""
    day = price_day(sc.spread)
    prices = day * (HOURS // 24 + 2)
    f_tau, f_k = MODELS[sc.model]
    planner_b = {**PLANT, "tau_h": PLANT["tau_h"] * f_tau, "k_h": PLANT["k_h"] * f_k}
    t_fc = [round(t_out_at(sc.weather, h + 0.5), 2) for h in range(HOURS + 48)]
    tp: dict[str, Any] = {
        "PRICES": series(prices),
        "T_OUT_FC": series(t_fc),
        "FEED_IN": FEED_IN,
        "EN": planned,
        "use_lock": sc.lock,
    }
    if sc.pv:
        tp |= {
            "PV": series(PV_DAY * (HOURS // 24 + 2)),
            "TAKEN": series([float(x) for x in LOAD_DAY * (HOURS // 24 + 2)]),
            "LOAD": 0.0,
        }
    else:
        tp["LOAD"] = 400.0
    blocks = [
        ("b", "CFG", {"kind": "building", **PLANT}),
        ("bp", "CFG", {"kind": "building", **planner_b}),
        ("hpc", "CFG", {"kind": "heat_pump", "preset": "hp_10kw"}),
        ("sgc", "CFG", {"kind": "sg_ready"}),
        ("tout", "IN_REAL", {}),
        ("tp", "THERMAL_PLAN", tp),
        ("sg", "SG_READY", {}),
        ("hp", "HP_SIM", {"t_dhw0": 50.0}),
    ]
    wires = [
        "bp.OUT>tp.BUILDING", "hpc.OUT>tp.HP", "sgc.OUT>tp.SG", "b.OUT>hp.BUILDING",
        "hpc.OUT>hp.HP", "sgc.OUT>sg.CFG", "tout.OUT>tp.T_OUT", "tout.OUT>hp.T_OUT",
        "tp.LOCK>sg.LOCK", "tp.BOOST>sg.BOOST", "tp.FORCE>sg.FORCE", "sg.SG1>hp.SG1",
        "sg.SG2>hp.SG2", "sg.ROOM_OFS>hp.ROOM_OFS", "hp.T_ROOM>tp.T_ROOM~",
        "hp.T_DHW>tp.T_DHW~", "sg.STATE>tp.SG_STATE~", "sg.LOCK_LEFT>tp.LOCK_LEFT~",
    ]  # fmt: skip
    p = Plan.from_dict(
        {
            "id": "savings",
            "name": "savings",
            "blocks": [{"id": i, "type": t, "params": pr} for i, t, pr in blocks],
            "wires": [
                {
                    "from": w.rstrip("~").split(">")[0].split("."),
                    "to": w.rstrip("~").split(">")[1].split("."),
                    "delay": w.endswith("~"),
                }
                for w in wires
            ],
        }
    )
    errors = validate(p)
    if errors:
        raise RuntimeError(errors)
    clock = FakeClock()
    rt = Runtime(p, clock, lambda _bid, _v: None)
    rt.start()
    rt.set_input("tout", t_out_at(sc.weather, 0.0))
    mean_price = sum(day) / len(day)
    cost = fixed = kwh = 0.0
    temps: list[float] = []
    states = {1: 0, 3: 0}
    for i in range(int(HOURS * H / STEP)):
        h = i * STEP / H
        p_el = float(rt.get_output("hp", "P_EL") or 0.0)
        price = prices[int(h)]
        e = STEP / H / 1000.0
        if sc.pv:
            net = LOAD_DAY[int(h) % 24] + p_el - PV_DAY[int(h) % 24]
            cost += net * e * (price if net > 0 else FEED_IN)
            fixed += net * e * (mean_price if net > 0 else FEED_IN)
        else:
            cost += p_el * e * price
            fixed += p_el * e * mean_price
        kwh += p_el * e
        clock.advance(STEP)
        rt.set_input("tout", t_out_at(sc.weather, (i + 1) * STEP / H))
        temps.append(float(rt.get_output("hp", "T_ROOM") or 0.0))
        s = int(rt.get_output("sg", "STATE") or 2)
        if s in states:
            states[s] += 1
    plant = rt.blocks["hp"].plant  # type: ignore[attr-defined]
    rt.stop()
    return Run(
        cost,
        fixed,
        kwh,
        sum(temps) / len(temps),
        min(temps[12:]),
        sv.EndState(plant.t_room, plant.u_f, plant.t_dhw),
        states[1] * STEP / H,
        states[3] * STEP / H,
        plant,
    )


@dataclass(frozen=True)
class Row:
    sc: Scenario
    base_ct: float
    plan_ct: float
    raw: float
    end: float
    fair: float
    vs_fixed: float
    d_mean_k: float
    min_room: float
    lock_h: float
    boost_h: float


def compare(sc: Scenario, base: Run, plan: Run) -> Row:
    prices = price_day(sc.spread)
    mean_price = sum(prices) / len(prices)
    t_out = [t_out_at(sc.weather, h + 0.5) for h in range(HOURS)]
    b, hp = base.plant.b, base.plant.hp
    end_ct = sv.end_state_ct(b, hp, plan.end, base.end, mean_price, t_out)
    # one-sided: a cooler mean room is charged back, a warmer one (room raise, PV heat) is
    # not credited, its heat is already in the planned cost
    comfort = max(
        sv.comfort_ct(b, hp, plan.mean_room, base.mean_room, HOURS, mean_price, t_out), 0.0
    )
    return Row(
        sc,
        base.cost_ct,
        plan.cost_ct,
        sv.saving_pct(base.cost_ct, plan.cost_ct),
        sv.saving_pct(base.cost_ct, plan.cost_ct + end_ct),
        sv.saving_pct(base.cost_ct, plan.cost_ct + end_ct + comfort),
        sv.saving_pct(base.fixed_ct, plan.cost_ct + end_ct + comfort),
        plan.mean_room - base.mean_room,
        plan.min_room,
        plan.lock_h,
        plan.boost_h,
    )


def scenarios(quick: bool) -> list[Scenario]:
    if quick:
        return [Scenario(12.0, "cold"), Scenario(12.0, "cold", lock=False)]
    out = [
        Scenario(s, w, m, lock)
        for s in SPREADS
        for w in WEATHER
        for m in MODELS
        for lock in (True, False)
    ]
    out += [Scenario(12.0, w, "exact", lock, pv=True) for w in WEATHER for lock in (True, False)]
    return out


def evaluate(scs: list[Scenario]) -> list[Row]:
    bases: dict[tuple[float, str, bool], Run] = {}
    rows = []
    for sc in scs:
        key = (sc.spread, sc.weather, sc.pv)
        if key not in bases:
            bases[key] = run(sc, False)
        rows.append(compare(sc, bases[key], run(sc, True)))
    return rows


def table(rows: list[Row]) -> str:
    head = (
        "| Scenario | plain ct | planned ct | raw | end | fair | vs fixed | ΔT mean K "
        "| min room °C | lock h | boost h |\n|---|---|---|---|---|---|---|---|---|---|---|\n"
    )
    body = "".join(
        f"| {r.sc.name} | {r.base_ct:.0f} | {r.plan_ct:.0f} | {r.raw:+.1f} % | {r.end:+.1f} % "
        f"| {r.fair:+.1f} % | {r.vs_fixed:+.1f} % | {r.d_mean_k:+.2f} | {r.min_room:.2f} "
        f"| {r.lock_h:.1f} | {r.boost_h:.1f} |\n"
        for r in rows
    )
    return head + body


def summary(rows: list[Row]) -> str:
    groups: dict[str, list[Row]] = {}
    for r in rows:
        kind = "PV, " if r.sc.pv else ""
        kind += "lock" if r.sc.lock else "boost only"
        groups.setdefault(f"{kind}, spread {r.sc.spread:g} ct", []).append(r)
    out = "| Group | fair saving (min … max) | mean | raw mean |\n|---|---|---|---|\n"
    for k, rs in groups.items():
        f = [r.fair for r in rs]
        out += (
            f"| {k} | {min(f):+.1f} … {max(f):+.1f} % | {sum(f) / len(f):+.1f} % "
            f"| {sum(r.raw for r in rs) / len(rs):+.1f} % |\n"
        )
    return out


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--quick", action="store_true", help="two scenarios only")
    args = ap.parse_args(argv)
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    t = time.monotonic()
    rows = evaluate(scenarios(args.quick))
    print(table(rows))
    print(summary(rows))
    print(f"({len(rows)} scenarios, {time.monotonic() - t:.0f} s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
