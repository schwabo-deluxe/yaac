"""Energy blocks: PV surplus and budget, switchable loads in a priority chain, energy and cost
counter. Must not import homeassistant.

Sign convention: grid power + = import, - = export; battery power + = charging, - = discharging;
budgets and load powers >= 0, all in W. Inversion is a setting, never a negative constant.
A missing measurement never switches a load on.
"""

from __future__ import annotations

from collections import deque
from datetime import timedelta
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine.types import PortType
from .analog import auto_step
from .base import Inputs, Outputs, register
from .cfg_schemas import LOAD, POWER_BALANCE
from .daytime import _Daytime
from .energy_base import (
    CfgBlock,
    cfg_meta,
    cfg_params,
    enabled_state,
    is_safe,
    limit_state,
    num,
    round_to,
)

B = PortType.BOOL
R = PortType.REAL
D = PortType.DATA
EPS = 1e-6
#: most change points kept in the moving-average window
WINDOW_MAX = 2000
#: start value of the time in state: minimum times are met at the first start
LONG_AGO = 1e9


def _flag(v: Any, default: bool) -> bool:
    return default if v is None else bool(v)


@register("POWER_BALANCE", "energy", "±W")
class PowerBalance(CfgBlock):
    """PV surplus from the grid meter, plus what the controlled loads draw now, as the budget
    of a load chain; moving average, allowed grid import and the §14a cap."""

    cfg_kind = POWER_BALANCE.kind

    inputs = {
        "GRID": R,
        "ALREADY": R,
        "BAT": R,
        "RESERVE": R,
        "IMPORT_MAX": R,
        "LIMIT": B,
        "LIMIT_W": R,
        "CFG": D,
    }
    outputs = {"SURPLUS": R, "RAW": R, "BUDGET": R, "EXPORT": B, "IMPORT": B, "VALID": B}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("CFG",)}
    input_defaults = {"LIMIT_W": 4200.0}
    params: ClassVar[dict[str, Any]] = cfg_params(POWER_BALANCE.kind)
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **cfg_meta(POWER_BALANCE.kind),
        **{p: {"unit": "W"} for p in ("GRID", "ALREADY", "BAT", "RESERVE", "IMPORT_MAX")},
        "LIMIT_W": {"unit": "W"},
        **{p: {"unit": "W"} for p in ("SURPLUS", "RAW", "BUDGET")},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: time since the start (sum of dt)
        self.t = 0.0
        #: change points (t, raw, grid) of the moving-average window
        self.win: deque[tuple[float, float, float]] = deque()
        self.export = False
        self.import_ = False
        self.g_last: float | None = None
        self.g_since = 0.0

    def _means(self, avg: float) -> tuple[float, float]:
        """Time-weighted means of raw and grid over ``[t - avg, t]`` (the value before the window
        start counts from the window start; a shorter history: over what there is)."""
        win, now = self.win, self.t
        start = now - avg
        while len(win) > 1 and win[1][0] <= start:
            win.popleft()
        if avg <= 0 or len(win) == 1:
            return win[-1][1], win[-1][2]
        first = max(win[0][0], start)
        span = now - first
        if span <= EPS:
            return win[-1][1], win[-1][2]
        sr = sg = 0.0
        pts = list(win)
        for i, (t0, r, g) in enumerate(pts):
            t1 = pts[i + 1][0] if i + 1 < len(pts) else now
            w = t1 - max(t0, first)
            if w > 0:
                sr += r * w
                sg += g * w
        return sr / span, sg / span

    def _invalid(self) -> Outputs:
        self.win.clear()
        self.export = self.import_ = False
        return {
            "SURPLUS": None,
            "RAW": None,
            "BUDGET": None,
            "EXPORT": False,
            "IMPORT": False,
            "VALID": False,
        }

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        c = self.cfg(inp)
        self.t += max(dt, 0.0)
        now = self.t
        grid = num(inp, "GRID")
        if grid is None:
            self.g_last = None
            return self._invalid()
        if grid != self.g_last:
            if self.g_last is None:
                self.win.clear()
            self.g_last, self.g_since = grid, now
        wake: float | None = None
        stale = c["stale_s"]
        if stale > 0:
            left = self.g_since + stale - now
            if left <= EPS:
                return self._invalid()
            wake = left
        g = -grid if c["invert"] else grid
        b = num(inp, "BAT", 0.0) or 0.0
        if c["bat_invert"]:
            b = -b
        raw = (
            -g
            + (num(inp, "ALREADY", 0.0) or 0.0)
            + c["bat_share"] / 100.0 * max(b, 0.0)
            - (0.0 if c["allow_discharge"] else max(-b, 0.0))
            - (num(inp, "RESERVE", 0.0) or 0.0)
        )
        avg = c["avg_s"]
        win = self.win
        if not win or (win[-1][1], win[-1][2]) != (raw, g):
            if win and now - win[-1][0] < avg / 1000:
                # merge points closer than 1/1000 of the window (the short value hardly counts)
                win[-1] = (win[-1][0], raw, g)
            else:
                win.append((now, raw, g))
            while len(win) > WINDOW_MAX:
                win.popleft()
        mean, gmean = self._means(avg)
        step = c["round_w"]
        tol = max(step / 2, EPS)
        if len(win) > 1 and (abs(mean - raw) > tol or abs(gmean - g) > tol):
            # until the window holds only the last value: at most at that moment
            step_wake = min(auto_step(None, avg, 20), max(win[-1][0] + avg - now, 0.0) + 0.001)
            wake = step_wake if wake is None else min(wake, step_wake)
        if wake is not None:
            self.schedule(wake)
        thresh = c["thresh_w"]
        if -gmean >= thresh and -gmean > 0:
            self.export = True
        elif -gmean <= 0:
            self.export = False
        if gmean >= thresh and gmean > 0:
            self.import_ = True
        elif gmean <= 0:
            self.import_ = False
        surplus = round_to(mean, step)
        allowed = max(num(inp, "IMPORT_MAX", 0.0) or 0.0, 0.0)
        if limit_state(inp, c)[0]:  # an invalid LIMIT counts as limited (invalid_inputs)
            allowed = min(allowed, max(num(inp, "LIMIT_W", 4200.0) or 0.0, 0.0))
        return {
            "SURPLUS": surplus,
            "RAW": round_to(raw, step),
            "BUDGET": round_to(max(surplus, 0.0) + allowed, step),
            "EXPORT": self.export,
            "IMPORT": self.import_,
            "VALID": True,
        }


@register("LOAD_SWITCH", "energy", "LOAD")
class LoadSwitch(CfgBlock):
    """One switchable load of a priority chain: on when the budget covers it (on delay,
    minimum on/off time, hysteresis), passes the rest of the budget to the next load."""

    cfg_kind = LOAD.kind
    retain = True

    inputs = {
        "BUDGET": R,
        "P": R,
        "P_ACT": R,
        "EN": B,
        "FORCE": B,
        "LIMIT": B,
        "LIMIT_W": R,
        "CFG": D,
    }
    outputs = {"Q": B, "REST": R, "P_ON": R}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("CFG",)}
    #: P_ACT -1 (unwired) = not measured: the nominal P counts
    input_defaults = {
        "P": 1000.0,
        "P_ACT": -1.0,
        "EN": True,
        "FORCE": False,
        "LIMIT": False,
        "LIMIT_W": 4200.0,
    }
    params: ClassVar[dict[str, Any]] = cfg_params(LOAD.kind)
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **cfg_meta(LOAD.kind),
        **{p: {"unit": "W"} for p in ("BUDGET", "P", "P_ACT", "REST", "P_ON", "LIMIT_W")},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.q = False
        #: time in the current state (s); long ago at the start: minimum times are met
        self.t_state = LONG_AGO
        #: budget covers the load since (off) / is short since (on), in s
        self.t_on = 0.0
        self.t_off = 0.0
        #: the budget covered the load (off) / was short (on) at the last execution
        self.covered = False
        self.short = False
        self._pt: float | None = None
        #: last valid P (W), held while a wired P is invalid and the load runs
        self._p_last: float | None = None

    def timer(self) -> float | None:
        return self._pt

    def _switch(self, q: bool) -> None:
        self.q, self.t_state, self.t_on, self.t_off = q, 0.0, 0.0, 0.0
        self.covered = self.short = False

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        c = self.cfg(inp)
        dt = max(dt, 0.0)
        budget_in = num(inp, "BUDGET")
        budget = 0.0 if budget_in is None else budget_in
        p_in = num(inp, "P")
        #: invalid P (unavailable / unknown, wired): with invalid_inputs safe it never switches
        #: the load on (0 W would look free) and a running load keeps its last valid P, so the
        #: load neither flaps nor sheds because of a lost reading; ignore = counts as 0 W
        p_invalid = p_in is None and is_safe(c)
        if p_in is not None:
            self._p_last = max(p_in, 0.0)
        p = max(p_in or 0.0, 0.0)
        if p_invalid and self.q:
            p = self._p_last or 0.0
        p_act = num(inp, "P_ACT")
        if p_act is not None and p_act < 0:
            p_act = None  # unwired (-1): not measured
        force = bool(inp.get("FORCE"))
        #: §14a: power allowed while LIMIT; FORCE only up to it, above it the load sheds at once
        cap = float("inf")
        if limit_state(inp, c)[0]:  # an invalid LIMIT counts as limited (invalid_inputs)
            cap = max(budget, max(num(inp, "LIMIT_W", 4200.0) or 0.0, 0.0))
        self.t_state = min(self.t_state + dt, LONG_AGO)
        self._pt = None
        wait: float | None = None
        if not enabled_state(inp, c)[0]:  # an invalid EN counts as off (invalid_inputs)
            if self.q:
                self._switch(False)
            self.t_on = self.t_off = 0.0
            self.covered = self.short = False
        elif not self.q:
            want = not p_invalid and ((force and p <= cap + EPS) or budget >= p)
            # the time counts only while the condition held since the last execution
            self.t_on = self.t_on + dt if want and self.covered else 0.0
            self.covered = want
            if want:
                left_min = c["min_off_s"] - self.t_state
                left_delay = 0.0 if force else c["on_delay_s"] - self.t_on
                if left_min <= EPS and left_delay <= EPS:
                    self._switch(True)
                else:
                    wait = max(left_min, left_delay)
                    self._pt = c["on_delay_s"] if left_delay > EPS else c["min_off_s"]
        if self.q:
            p_eff = max(p_act, 0.0) if c["measured"] and p_act is not None else p
            over = p_eff > cap + EPS
            short = over or (not force and budget < p_eff - c["hyst_w"])
            self.t_off = self.t_off + dt if short and self.short else 0.0
            self.short = short
            if over:
                self._switch(False)
                wait = None
            elif short:
                left_min = c["min_on_s"] - self.t_state
                left_delay = c["off_delay_s"] - self.t_off
                if left_min <= EPS and left_delay <= EPS:
                    self._switch(False)
                else:
                    wait = max(left_min, left_delay)
                    self._pt = c["off_delay_s"] if left_delay > EPS else c["min_on_s"]
        if wait is not None:
            self.schedule(wait)
        p_on = 0.0
        if self.q:
            p_on = max(p_act, 0.0) if c["measured"] and p_act is not None else p
        pending = not self.q and self.covered
        return {
            "Q": self.q,
            # a load waiting to switch on (on delay, minimum off time) keeps its power from the
            # lower loads, so they do not take what a higher one is about to use
            "REST": None if budget_in is None else budget_in - (p if pending else p_on),
            "P_ON": p_on,
        }


COUNT = ("both", "positive", "negative")


@register("ENERGY_COUNTER", "energy", "kWh")
class EnergyCounter(_Daytime):
    """Integrates a power to kWh and, with a price, to costs; values of today and of the
    previous day (local midnight)."""

    retain = True
    handles_invalid = True

    inputs = {"P": R, "PRICE": R, "EN": B, "RESET": B}
    outputs = {
        "E": R,
        "COST": R,
        "E_DAY": R,
        "COST_DAY": R,
        "E_PREV": R,
        "COST_PREV": R,
    }
    input_defaults = {"PRICE": 0.0, "EN": True, "RESET": False}
    params: ClassVar[dict[str, Any]] = {"count": "both", "step_s": 60.0}
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "count": {"options": list(COUNT)},
        "step_s": {"unit": "s", "min": 1},
        "P": {"unit": "W"},
        "PRICE": {"unit": "ct/kWh"},
        **{p: {"unit": "kWh"} for p in ("E", "E_DAY", "E_PREV")},
    }

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        step = params.get("step_s")
        if isinstance(step, bool) or not isinstance(step, int | float) or not step >= 1:
            return ["step_s must be a number of at least 1 s"]
        return []

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.e = 0.0
        self.cost = 0.0
        self.e_day = 0.0
        self.cost_day = 0.0
        self.e_prev: float | None = None
        self.cost_prev: float | None = None
        #: local date (ordinal) the day values belong to
        self.day: int | None = None
        #: power (after ``count``) and price of the last execution, applied over the next dt
        self.p_prev: float | None = None
        self.price_prev: float | None = None
        self.reset_prev: bool | None = None

    def _counted(self, p: float | None) -> float | None:
        mode = self.p.get("count", "both")
        if p is None or mode == "both":
            return p
        return max(p, 0.0) if mode == "positive" else max(-p, 0.0)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        if self.p_prev is not None and dt > 0:
            de = self.p_prev * dt / 3.6e6
            self.e += de
            self.e_day += de
            if self.price_prev is not None:
                dc = de * self.price_prev / 100.0
                self.cost += dc
                self.cost_day += dc
        now = self.now()
        today = cal.local(now).date()
        if self.day is None:
            self.day = today.toordinal()
        elif today.toordinal() != self.day:
            # a new day (also found after a restart): today's values become the previous day's
            self.e_prev, self.cost_prev = self.e_day, self.cost_day
            self.e_day = self.cost_day = 0.0
            self.day = today.toordinal()
        reset = inp.get("RESET")
        if reset is not None:
            if reset and self.reset_prev is False:
                self.e = self.cost = self.e_day = self.cost_day = 0.0
                self.e_prev = self.cost_prev = None
            self.reset_prev = bool(reset)
        en = _flag(inp.get("EN"), True)
        self.p_prev = self._counted(num(inp, "P")) if en else None
        self.price_prev = num(inp, "PRICE")
        step = max(float(self.p.get("step_s") or 60.0), 1.0)
        midnight = cal.at(today + timedelta(days=1), (0, 0))
        # on the step grid of the wall clock (10:00, 10:01 ...) and at midnight
        self.wake_at(now, min(now + step - (now % step), midnight))

        def r3(v: float | None) -> float | None:
            return None if v is None else round(v, 3) + 0.0

        def r4(v: float | None) -> float | None:
            return None if v is None else round(v, 4) + 0.0

        return {
            "E": r3(self.e),
            "COST": r4(self.cost),
            "E_DAY": r3(self.e_day),
            "COST_DAY": r4(self.cost_day),
            "E_PREV": r3(self.e_prev),
            "COST_PREV": r4(self.cost_prev),
        }


# debug recording (engine/trace.py)
EnergyCounter.debug_record = "coarse"
