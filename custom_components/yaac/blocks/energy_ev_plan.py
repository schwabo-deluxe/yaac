"""EV charging planner ``EV_PLAN``: the cheapest stages over the price and PV forecast that bring
the car to its target by the departure (the maths is in ``engine.ev_plan``). Must not import
homeassistant."""

from __future__ import annotations

import math
from datetime import timedelta
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine import ev
from ..engine import ev_plan as evp
from ..engine import grid_rules as gr
from ..engine import slots as sl
from ..engine.types import PortType
from .base import Inputs, Outputs, register
from .cfg_devices import EV_CHARGER
from .daytime import _Daytime
from .energy_base import CfgBlock, CfgCache, cfg_meta, cfg_params, num

B = PortType.BOOL
R = PortType.REAL
D = PortType.DATA
T = PortType.TEXT
EPS = 1e-6
#: re-plan when the need differs from the planned course by more than this (kWh, share)
NEED_DEV_KWH = 0.5
NEED_DEV_FRAC = 0.1


def _series(v: Any) -> dict[str, Any] | None:
    return v if isinstance(v, dict) and v else None


@register("EV_PLAN", "energy", "EV€")
class EvPlan(_Daytime, CfgBlock):
    """Charging plan of a car over the price and PV forecast: the cheapest stages (15 min for
    8 h, then hourly up to 36 h) that bring the car to its target by the departure, with the
    minimum power of the wallbox and a cost per start. ACTIVE (grid charging now) drives
    ``EV_CHARGER`` mode 4 (PLAN); USED = TAKEN + the planned power for lower planners."""

    cfg_kind = EV_CHARGER.kind
    cfg_inputs: ClassVar[dict[str, str]] = {"GRID": "grid"}

    inputs = {
        "PRICES": D,
        "SPOT_SERIES": D,
        "PV": D,
        "LOAD": R,
        "FEED_IN": R,
        "TAKEN": D,
        "DEPART": R,
        "TARGET": R,
        "SOC": R,
        "E": R,
        "CONNECTED": B,
        "LIMIT_W": R,
        "EN": B,
        "GRID": D,
        "CFG": D,
    }
    outputs = {
        "ACTIVE": B,
        "P_SET": R,
        "NEED": R,
        "FINISH": R,
        "OK": B,
        "COST": R,
        "USED": D,
        "PLAN": D,
        "WHY": T,
        "VALID": B,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("GRID", "CFG")}
    input_defaults = {
        "LOAD": 400.0,
        "FEED_IN": 8.0,
        #: -1 = no departure: surplus only
        "DEPART": -1.0,
        "TARGET": 80.0,
        #: -1 = not known
        "SOC": -1.0,
        "E": -1.0,
        "CONNECTED": True,
        #: -1 = no cap of the grid import for charging
        "LIMIT_W": -1.0,
        "EN": True,
    }
    params: ClassVar[dict[str, Any]] = cfg_params(EV_CHARGER.kind)
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **cfg_meta(EV_CHARGER.kind),
        **{p: {"unit": "W"} for p in ("LOAD", "LIMIT_W", "P_SET")},
        "SOC": {"unit": "%"},
        **{p: {"unit": "kWh"} for p in ("E", "NEED")},
        "FEED_IN": {"unit": "ct/kWh"},
        **{p: {"unit": "h"} for p in ("DEPART", "FINISH")},
        "COST": {"unit": "€"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self._st: sl.Stages | None = None
        self._plan: evp.Plan | None = None
        self._sig: Any = None
        self._taken: dict[str, Any] | None = None
        self._pv: dict[str, Any] | None = None
        self._t_plan = 0.0
        self._need0 = 0.0
        self._why = "plan"
        self._depart: float | None = None
        self._assumed: tuple[str, ...] = ()
        self._pending = False
        self._grid_cfg = CfgCache("grid")

    def _need_kwh(self, inp: Inputs, c: dict[str, Any]) -> float | None:
        """Energy still to charge (kWh from the grid connection); None = SoC not known."""
        target = num(inp, "TARGET", 80.0) or 0.0
        if c["target_kind"] == "kwh":
            e = num(inp, "E", -1.0)
            return max(target - max(e if e is not None else 0.0, 0.0), 0.0)
        soc = num(inp, "SOC", -1.0)
        if soc is None or soc < 0:
            return None
        eff = min(max(float(c["efficiency"]), 0.5), 1.0)
        return max(min(target, 100.0) - soc, 0.0) / 100.0 * float(c["capacity_kwh"]) / eff

    def _departure(self, inp: Inputs, now: float) -> float | None:
        """Next local occurrence of the DEPART hour after now (None = no departure)."""
        h = num(inp, "DEPART", -1.0)
        if h is None or h < 0:
            return None
        minutes = int(round((h % 24.0) * 60.0)) % 1440
        hm = (minutes // 60, minutes % 60)
        day = cal.local(now).date()
        t = cal.at(day, hm)
        if t <= now:
            t = cal.at(day + timedelta(days=1), hm)
        return t

    @staticmethod
    def _powers(c: dict[str, Any]) -> tuple[float, float]:
        """(planning power, minimum power) in W from the wallbox settings."""
        volt = float(c["volt"])
        p_max = c.get("p_plan_w")
        if p_max is None:
            p_max = ev.power_w(float(c["amps_max"]), 1 if c["phases"] == "1" else 3, volt)
        p_min = ev.power_w(float(c["amps_min"]), 3 if c["phases"] == "3" else 1, volt)
        return float(p_max), min(p_min, float(p_max))

    def _predicted(self, now: float) -> float:
        """Need (kWh) the last plan expects at ``now``."""
        if self._plan is None or self._st is None:
            return self._need0
        done = 0.0
        for k, (s, dt) in enumerate(zip(self._st.starts, self._st.dts, strict=True)):
            a, b = max(s, self._t_plan), min(s + dt, now)
            if b > a:
                done += self._plan.p_w[k] * (b - a) / 3600.0
        return max(self._need0 - done / 1000.0, 0.0)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        c = self.cfg(inp)
        now = self.now()
        taken = _series(inp.get("TAKEN"))
        on = inp.get("EN") is None or bool(inp.get("EN"))
        connected = inp.get("CONNECTED") is None or bool(inp.get("CONNECTED"))
        st = sl.stages(now)
        nxt = st.starts[1] if len(st) > 1 else now + 900.0
        need = self._need_kwh(inp, c) if on and connected else 0.0
        if not on or not connected or need is None:
            self._plan, self._st, self._sig = None, None, None
            why = "off" if not on else ("no_car" if not connected else "no_soc")
            self.wake_at(now, nxt)
            return self._idle(taken, why, need is not None)
        depart = self._departure(inp, now)
        rules = self._rules(inp, now)
        sig = (
            _series(inp.get("PRICES")),
            _series(inp.get("SPOT_SERIES")),
            rules,
            depart,
            num(inp, "TARGET"),
            num(inp, "LOAD"),
            num(inp, "FEED_IN"),
            num(inp, "LIMIT_W"),
            tuple(sorted((k, str(v)) for k, v in c.items())),
        )
        pv = _series(inp.get("PV"))
        pred = self._predicted(now)
        replan = (
            self._plan is None
            or self._st is None
            or self._st.index(now) != 0
            or sig != self._sig
            or sl.changed(self._taken, taken, now)
            or sl.changed(self._pv, pv, now)
            or abs(need - pred) > max(NEED_DEV_KWH, NEED_DEV_FRAC * max(need, pred))
        )
        if replan and not self._pending:
            self._replan(inp, c, now, st, need, depart, sig)
        self.wake_at(now, min(nxt, depart) if depart is not None else nxt)
        return self._outputs(now, need, taken)

    def _rules(self, inp: Inputs, now: float) -> gr.GridRules:
        return gr.from_cfg(self._grid_cfg.get(inp.get("GRID")), cal.local(now).date())

    def _replan(
        self,
        inp: Inputs,
        c: dict[str, Any],
        now: float,
        st: sl.Stages,
        need: float,
        depart: float | None,
        sig: Any,
    ) -> None:
        taken = _series(inp.get("TAKEN"))
        pv = _series(inp.get("PV"))
        rules = self._rules(inp, now)
        lim = num(inp, "LIMIT_W", -1.0)
        if lim is not None and lim >= 0:
            lim = rules.limit_w(lim)  # §14a: not below the minimum power
        led = sl.build(
            st,
            _series(inp.get("PRICES")),
            pv if c["pv_first"] else None,
            num(inp, "LOAD", 400.0),
            taken,
            num(inp, "FEED_IN", 8.0),
            None if lim is None or lim < 0 else lim,
            export_max_w=rules.export_max_w,
            spot=_series(inp.get("SPOT_SERIES")),
            zero_feed_in_on_negative=rules.zero_on_negative,
        )
        deadline = None
        if depart is not None:
            deadline = depart - float(c["reserve_min"]) * 60.0
            if deadline <= now:
                deadline = depart
        p_max, p_min = self._powers(c)
        pr = evp.Problem(
            led,
            need * 1000.0,
            p_max,
            p_min,
            evp.availability(st, now, deadline),
            float(c["start_ct"]),
            surplus_only=depart is None,
        )
        self._sig, self._taken, self._pv = sig, taken, pv
        self._pending = True

        def done(plan: evp.Plan | None) -> None:
            self._pending = False
            if plan is None:
                return
            self._plan, self._st, self._t_plan, self._need0 = plan, st, now, need
            self._depart, self._assumed = depart, led.assumed
            if depart is None:
                self._why = "surplus_only"
            elif need <= EPS:
                self._why = "done"
            else:
                self._why = "plan" if plan.ok else "too_late"

        self.offload(lambda: evp.solve(pr), done)

    @staticmethod
    def _idle(taken: dict[str, Any] | None, why: str, valid: bool) -> Outputs:
        return {
            "ACTIVE": False,
            "P_SET": 0.0,
            "NEED": 0.0,
            "FINISH": -1.0,
            "OK": valid,
            "COST": 0.0,
            "USED": taken,
            "PLAN": None,
            "WHY": why,
            "VALID": valid,
        }

    def _outputs(self, now: float, need: float, taken: dict[str, Any] | None) -> Outputs:
        plan, st = self._plan, self._st
        if plan is None or st is None:
            return {**self._idle(taken, "wait", True), "NEED": round(need, 2)}
        k = st.index(now)
        k = 0 if k is None else k
        last = max((i for i, x in enumerate(plan.p_w) if x > EPS), default=None)
        finish = -1.0
        if last is not None:
            end = st.starts[last] + st.dts[last]
            if self._depart is not None:
                end = min(end, self._depart)
            t = cal.local(end)
            finish = round(t.hour + t.minute / 60.0, 2)
        used = sl.emit(st, [t + p for t, p in zip(_taken_w(taken, st), plan.p_w, strict=True)])
        # 15-minute flags: the car charges from the grid (a battery below does not discharge)
        used["hold"] = [
            1 if g > EPS else 0
            for g, dt in zip(plan.grid_w, st.dts, strict=True)
            for _ in range(int(dt // sl.EMIT_STEP))
        ]
        fine = st.dts.count(sl.FINE_S)
        return {
            "ACTIVE": plan.grid_w[k] > EPS,
            "P_SET": round(plan.p_w[k], 1),
            "NEED": round(need, 2),
            "FINISH": finish,
            "OK": plan.ok,
            "COST": round(plan.cost / 100.0, 2),
            "USED": used,
            "PLAN": {
                "t0": st.t0,
                "n": [fine, len(st) - fine],
                "step": [sl.FINE_S, sl.COARSE_S],
                "now": now,
                "p": [round(x, 1) for x in plan.p_w],
                "g": [round(x, 1) for x in plan.grid_w],
                "need": round(self._need0, 2),
                "depart": self._depart,
                "cost": round(plan.cost, 1),
                "starts": plan.starts,
                "why": self._why,
                "assumed": list(self._assumed),
            },
            "WHY": self._why,
            "VALID": True,
        }


def _taken_w(taken: dict[str, Any] | None, st: sl.Stages) -> list[float]:
    if taken is None:
        return [0.0] * len(st)
    return [0.0 if v is None or not math.isfinite(v) else v for v in sl.resample(taken, st)]


# debug recording (engine/trace.py)
EvPlan.debug_data = {"*": "summary"}
