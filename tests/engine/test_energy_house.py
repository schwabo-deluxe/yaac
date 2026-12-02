"""examples/energy_house.json closed loop over 24 h: EV_PLAN -> EV_CHARGER -> EV_SIM and
BATTERY_STRATEGY (DP, TAKEN from the car) -> BAT_SIM, with the forecasts as series constants.
FakeClock; t = 0 is local midnight of a Thursday (UTC in the tests)."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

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


def house() -> Rig:
    raw = json.loads(EXAMPLE.read_text(encoding="utf-8"))["plan"]
    data = {"prices": PRICES, "pvfc": PV}
    blocks = [b for b in raw["blocks"] if b["id"] not in data]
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
    r.set(load=LOAD, pv_now=0.0, t_out=5.0)
    return r


def run(r: Rig, hours: float) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    t = 0
    while t < hours * H:
        r.set(pv_now=PV_DAY[(t // H) % 24])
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
