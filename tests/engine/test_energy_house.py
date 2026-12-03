"""examples/energy_house.json closed loop over 24 h: the cascade EV_PLAN -> EV_CHARGER -> EV_SIM,
THERMAL_PLAN (TAKEN from the car) -> SG_READY -> HP_SIM and BATTERY_STRATEGY (DP, TAKEN = car +
heat pump) -> BAT_SIM, with the forecasts as series constants. FakeClock; t = 0 is local
midnight of a Thursday (UTC in the tests)."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from custom_components.yaac.engine import savings as sv
from custom_components.yaac.engine import slots as sl
from custom_components.yaac.engine.graph import Plan, migrate, validate

from .helpers import Rig

EXAMPLE = Path(__file__).parents[2] / "examples" / "energy_house.json"
H = 3600
#: cheap night, morning and evening peaks, cheap noon (ct/kWh, hourly, 48 h)
AM = [22, 20, 18, 17, 17, 19, 28, 36, 34, 27, 22, 18]
DAY = AM + [15, 14, 16, 20, 27, 38, 40, 36, 30, 27, 25, 23]
PRICES = {"t0": 0, "step": H, "v": DAY * 2}
#: clear day, 6 kWp (W)
PV_DAY = [0.0] * 7 + [400, 1500, 3000, 4300, 5000, 5200, 5000, 4300, 3000, 1500, 400] + [0.0] * 6
PV = {"t0": 0, "step": H, "v": PV_DAY * 2}
LOAD = 400.0
#: cold winter day: 0 °C at 15:00, -4 °C at night (hourly, 48 h)
T_DAY = [-4.0 + 4.0 * max(0.0, 1.0 - abs(h - 15) / 9.0) for h in range(24)]
T_FC = {"t0": 0, "step": H, "v": T_DAY * 2}
FEED_IN = 8.0


def house(hp_planned: bool = True) -> Rig:
    raw = json.loads(EXAMPLE.read_text(encoding="utf-8"))["plan"]
    data = {"prices": PRICES, "pvfc": PV, "tfc": T_FC}
    blocks = [b for b in raw["blocks"] if b["id"] not in data]
    if not hp_planned:
        next(b for b in blocks if b["id"] == "tp")["params"]["EN"] = False
    wires = []
    for w in raw["wires"]:
        src = w["from"][0]
        if src in data:
            dst = next(b for b in blocks if b["id"] == w["to"][0])
            dst["params"][w["to"][1]] = data[src]
        else:
            wires.append(w)
    p = Plan.from_dict(migrate({**raw, "blocks": blocks, "wires": wires}))
    assert validate(p) == []
    r = Rig(p)
    r.set(load=LOAD, pv_now=0.0, t_out=T_DAY[0])
    return r


def run(r: Rig, hours: float) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    t = 0
    while t < hours * H:
        r.set(pv_now=PV_DAY[(t // H) % 24], t_out=T_DAY[(t // H) % 24])
        r.clock.advance(60)
        t += 60
        rows.append(
            {
                "t": t,
                "ev_p": r.out("evsim", "P"),
                "ev_soc": r.out("evsim", "SOC"),
                "home": r.out("evsim", "CONNECTED"),
                "active": r.out("evp", "ACTIVE"),
                "bat_p": r.out("bsim", "P_BAT"),
                "bat_soc": r.out("bsim", "SOC"),
                "grid": r.out("bsim", "GRID"),
                "mode": r.out("bs", "MODE"),
                "why": r.out("bs", "WHY"),
                "hp_p": r.out("hp", "P_EL"),
                "t_room": r.out("hp", "T_ROOM"),
                "sg": r.out("sg", "STATE"),
            }
        )
    return rows


def test_energy_house_cascade_over_24_hours() -> None:
    r = house()
    assert r.out("evp", "WHY") == "plan"
    assert r.out("evp", "OK") is True
    assert str(r.out("bs", "WHY")).startswith("plan:")
    rows = run(r, 24)
    by_h = {h: [x for x in rows if h * H <= x["t"] - 60 < (h + 1) * H] for h in range(24)}

    # the car reaches its target before it leaves at 07:30, charged in the cheap night hours
    at7 = by_h[7][0]
    assert at7["ev_soc"] >= 79.0
    charged = [h for h in range(7) if any(x["ev_p"] > 1000 for x in by_h[h])]
    assert charged and set(charged) <= {1, 2, 3, 4, 5}
    # away 07:30-17:30, back with less charge
    assert not by_h[12][0]["home"] and by_h[18][-1]["home"]
    # the battery never feeds the car: no discharge while the car charges from the grid
    for x in rows:
        if x["active"] and x["ev_p"] > 1000:
            assert x["bat_p"] >= -50.0, x
    # the battery stays within its limits, fills from the noon PV and covers the evening peak
    socs = [x["bat_soc"] for x in rows]
    assert min(socs) >= 10.0 - 0.5 and max(socs) <= 100.0 + 0.5
    assert max(x["bat_soc"] for x in by_h[15]) > 80.0
    peak = [x for h in (17, 18, 19) for x in by_h[h]]
    assert sum(1 for x in peak if x["bat_p"] < -100) > len(peak) / 2
    assert all(str(x["why"]).startswith(("plan:", "mode_hold")) for x in rows)
    # little export at noon: the battery and the car soak up the PV
    noon = [x for h in (11, 12, 13) for x in by_h[h]]
    assert sum(x["grid"] for x in noon) / len(noon) > -3000


def _grid_cost_ct(rows: list[dict[str, Any]]) -> float:
    """Import at the hour's price, export at the feed-in, per minute row."""
    out = 0.0
    for x in rows:
        g = x["grid"] or 0.0
        out += g / 1000.0 / 60.0 * (DAY[((x["t"] - 60) // H) % 24] if g > 0 else FEED_IN)
    return out


def test_heat_pump_is_planned_in_the_cascade() -> None:
    r = house()
    assert r.out("tp", "VALID") is True
    rows = run(r, 24)
    assert r.out("tp", "WHY") in ("plan", "no_gain")
    plan = r.out("tp", "PLAN")
    assert plan is not None and set(plan["a"]) - {2}  # locks or boosts somewhere
    states = {x["sg"] for x in rows}
    assert {1.0, 3.0} <= states  # SG_READY really locked and boosted the simulated heat pump
    # comfort band of the planner (21 - 0.5 .. 21 + 1.5) with a little slack, after 1 h
    temps = [x["t_room"] for x in rows[60:]]
    assert min(temps) > 20.3 and max(temps) < 22.6
    # the heat pump is locked in the evening peak (17-20 h) more often than in the cheap night
    by_h = {h: [x for x in rows if h * H <= x["t"] - 60 < (h + 1) * H] for h in range(24)}
    peak = sum(1 for h in (17, 18, 19) for x in by_h[h] if x["sg"] == 1.0)
    night = sum(1 for h in (2, 3, 4) for x in by_h[h] if x["sg"] == 1.0)
    assert peak > night


def test_battery_plans_with_the_heat_pump_use() -> None:
    r = house()
    bs = r.rt.blocks["bs"]
    st, led = bs._st, bs._pr.led
    tp_used = sl.resample(r.out("tp", "USED"), st)
    ev_used = sl.resample(r.out("evp", "USED"), st)
    plan = r.out("tp", "PLAN")
    # TAKEN of the battery = car + planned heat-pump power, stage by stage
    for k in range(len(st)):
        assert led.taken_w[k] == (tp_used[k] or 0.0)
        assert abs((tp_used[k] or 0.0) - (ev_used[k] or 0.0) - plan["p"][k]) < 1.0
    assert sum(plan["p"]) > 1000.0 * len(st) / 2  # a cold day: the heat pump is a big load
    # the car's hold flags reach the battery through THERMAL_PLAN
    assert "hold" in r.out("tp", "USED")
    # heat-pump planner off: it passes TAKEN on, the battery sees the car only
    off = house(hp_planned=False)
    assert sum(off.rt.blocks["bs"]._pr.led.taken_w) < sum(led.taken_w) - 10_000.0


def test_planned_house_is_not_dearer_than_plain_operation() -> None:
    """Savings sign over 24 h, counted fairly: grid cost (import at the price, export at the
    feed-in) plus the end state (room / screed / tank heat and battery charge the plain run
    holds more, bought back at the mean price)."""
    res = {}
    for planned in (True, False):
        r = house(planned)
        rows = run(r, 24)
        plant = r.rt.blocks["hp"].plant
        res[planned] = (
            _grid_cost_ct(rows),
            sv.EndState(plant.t_room, plant.u_f, plant.t_dhw),
            rows[-1]["bat_soc"],
            plant,
        )
    cost, end, soc, plant = res[True]
    cost0, end0, soc0, _ = res[False]
    mean = sum(DAY) / len(DAY)
    heat = sv.end_state_ct(plant.b, plant.hp, end, end0, mean, T_DAY)
    battery = (soc0 - soc) / 100.0 * 10.0 * mean  # 10 kWh (cfg_bat)
    fair = cost + heat + battery
    print(f"house 24 h: planned {cost:.0f} ct (fair {fair:.0f}), plain {cost0:.0f} ct")
    assert fair < cost0
    assert fair > cost0 * 0.5  # no miracle: the saving is a share, not most of the bill
