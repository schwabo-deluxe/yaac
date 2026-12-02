"""Energy blocks for drives and heat: a multi-stage drive (``STAGES``: heating rod elements,
pump or fan speeds, compressor or ventilation stages, or one 0-100 % controller) and the SG
Ready contacts of a heat pump (``SG_READY``). Must not import homeassistant.

Both are members of the load chain conventions: budgets in W, an invalid budget counts as 0
(``REST`` then invalid), a missing temperature never runs the drive.
"""

from __future__ import annotations

import math
from datetime import timedelta
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine import sg_rules
from ..engine.types import PortType
from .base import Inputs, Outputs, register
from .cfg_devices import SG_READY, STAGES
from .daytime import _Daytime
from .energy_base import CfgBlock, cfg_meta, cfg_params, num

B = PortType.BOOL
R = PortType.REAL
D = PortType.DATA
EPS = 1e-6
LONG_AGO = 1e9
INF = math.inf
#: stage outputs
QS = ("Q1", "Q2", "Q3", "Q4")
#: window of the switch-on count (s)
HOUR = 3600.0


def _flag(v: Any, default: bool) -> bool:
    return default if v is None else bool(v)


def levels(powers: list[float], switching: str) -> list[tuple[int, float]]:
    """The stages of the drive as (bit mask of the outputs, power); the index is the stage
    number. ``cumulative``: Q1, Q1+Q2, ...; ``selector``: Q1, Q2, ... alone (a speed switch);
    ``binary``: every combination, stage number = bit mask (Q1 = 1, Q2 = 2, Q3 = 4, Q4 = 8)."""
    n = len(powers)
    if switching == "binary":
        return [(m, sum(p for i, p in enumerate(powers) if m >> i & 1)) for m in range(1 << n)]
    if switching == "selector":
        return [(0, 0.0)] + [(1 << i, float(powers[i])) for i in range(n)]
    return [((1 << k) - 1, float(sum(powers[:k]))) for k in range(n + 1)]


def _changes(a: int, b: int) -> int:
    return bin(a ^ b).count("1")


def _bits(m: int) -> list[int]:
    return [i for i in range(len(QS)) if m >> i & 1]


@register("STAGES", "energy", "▤")
class Stages(CfgBlock):
    """Multi-stage drive: up to four stage outputs (cumulative, selector or binary) or one
    0-100 % controller, from the budget (load chain) or a demand, with delays, minimum times,
    a switch-on limit and a temperature limit; passes the rest of the budget on."""

    cfg_kind = STAGES.kind
    retain = True

    inputs = {
        "BUDGET": R,
        "DEMAND": R,
        "T": R,
        "T_MAX": R,
        "EN": B,
        "FORCE": B,
        "LIMIT": B,
        "LIMIT_W": R,
        "P_ACT": R,
        "CFG": D,
    }
    outputs = {
        "Q1": B,
        "Q2": B,
        "Q3": B,
        "Q4": B,
        "STAGE": R,
        "PCT": R,
        "P_ON": R,
        "REST": R,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("CFG",)}
    #: DEMAND -1 (unwired) = budget mode; P_ACT -1 (unwired) = not measured
    input_defaults = {
        "DEMAND": -1.0,
        "T": 0.0,
        "T_MAX": 60.0,
        "EN": True,
        "FORCE": False,
        "LIMIT": False,
        "LIMIT_W": 4200.0,
        "P_ACT": -1.0,
    }
    params: ClassVar[dict[str, Any]] = cfg_params(STAGES.kind)
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **cfg_meta(STAGES.kind),
        **{p: {"unit": "W"} for p in ("BUDGET", "P_ON", "REST", "LIMIT_W", "P_ACT")},
        "T": {"unit": "°C"},
        "T_MAX": {"unit": "°C"},
        "PCT": {"unit": "%"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: active outputs (bit mask; analog: Q1) / analog percentage
        self.mask = 0
        self.pct = 0.0
        #: temperature limit reached (latched until T_MAX - t_hyst)
        self.hot = False
        #: seconds since the last change; the wanted stage and how long it has been wanted
        self.t_change = LONG_AGO
        self.cand = -1
        self.t_cand = 0.0
        #: seconds since each output last changed; ages of the switch-ons within the hour
        self._t_out = [LONG_AGO] * len(QS)
        self._starts: list[float] = []
        self._pt: float | None = None

    def get_state(self) -> Any:
        return {
            **super().get_state(),
            "t_out": ",".join(f"{t:g}" for t in self._t_out),
            "starts": ",".join(f"{t:g}" for t in self._starts),
        }

    def set_state(self, state: Any) -> None:
        super().set_state(state)
        if not isinstance(state, dict):
            return
        try:
            t_out = [float(x) for x in str(state.get("t_out", "")).split(",") if x]
            starts = [float(x) for x in str(state.get("starts", "")).split(",") if x]
        except ValueError:
            return
        if len(t_out) == len(QS):
            self._t_out = t_out
        self._starts = [a for a in starts if 0 <= a < HOUR]

    def timer(self) -> float | None:
        return self._pt

    # --- state changes ------------------------------------------------------------------

    def _age(self, dt: float) -> None:
        self.t_change = min(self.t_change + dt, LONG_AGO)
        self._t_out = [min(t + dt, LONG_AGO) for t in self._t_out]
        self._starts = [a + dt for a in self._starts if a + dt < HOUR]

    def _set(self, mask: int, pct: float) -> None:
        changed = mask ^ self.mask
        if changed or abs(pct - self.pct) > EPS:
            self.t_change = 0.0
        for i in _bits(changed):
            self._t_out[i] = 0.0
        if mask & ~self.mask:
            self._starts.append(0.0)
        self.mask, self.pct = mask, pct
        self.cand, self.t_cand = -1, 0.0

    def _blocked(self, c: dict[str, Any], old: int, new: int) -> tuple[float, float]:
        """Wait (s) the minimum times and the switch-on limit impose on going from ``old`` to
        ``new``, and the period of the dominating one (for the timer display)."""
        waits = [(c["min_on_s"] - self._t_out[i], c["min_on_s"]) for i in _bits(old & ~new)]
        on = new & ~old
        waits += [(c["min_off_s"] - self._t_out[i], c["min_off_s"]) for i in _bits(on)]
        n_max = int(c["max_starts_h"])
        if on and n_max > 0 and len(self._starts) >= n_max:
            waits.append((HOUR - max(self._starts), HOUR))
        return max(waits, default=(0.0, 0.0))

    # --- execute ------------------------------------------------------------------------

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        c = self.cfg(inp)
        dt = max(dt, 0.0)
        self._age(dt)
        self._pt = None
        n = min(max(int(c["stages"]), 1), len(QS))
        table = levels([c[f"p{i + 1}"] for i in range(n)], c["switching"])
        p_max = max(p for _, p in table)
        analog = c["mode"] == "analog"
        budget_in = num(inp, "BUDGET")
        budget = budget_in or 0.0
        raw_demand = inp.get("DEMAND")
        demand = num(inp, "DEMAND")
        #: DEMAND wired (also invalid) = demand mode; invalid demand = off
        use_demand = raw_demand is None or demand is None or demand >= 0
        force = bool(inp.get("FORCE"))
        #: §14a: power allowed while LIMIT (also for FORCE); above it the drive sheds at once
        cap = INF
        if inp.get("LIMIT"):
            cap = max(budget, max(num(inp, "LIMIT_W", 4200.0) or 0.0, 0.0))
        if force:
            budget = cap
        t, t_max = num(inp, "T"), num(inp, "T_MAX")
        if t is None or t_max is None:
            self.hot = True
        elif t >= t_max:
            self.hot = True
        elif t <= t_max - c["t_hyst"]:
            self.hot = False
        # a mask that is no stage any more (settings changed) is off at once
        if analog:
            self.mask &= 1
        elif self.mask not in {m for m, _ in table}:
            self._set(0, 0.0)
        if not _flag(inp.get("EN"), True) or self.hot or (not use_demand and p_max <= 0):
            if self.mask or self.pct:
                self._set(0, 0.0)
            self.cand, self.t_cand = -1, 0.0
        elif analog:
            self._analog(c, budget, p_max, n, force, cap, use_demand, demand)
        else:
            self._steps(c, budget, table, dt, force, cap, use_demand, demand)
        if analog:
            p_cmd = self.pct / 100.0 * p_max
            stage = 1.0 if self.pct > 0 else 0.0
            pct = self.pct
        else:
            idx = next((i for i, (m, _) in enumerate(table) if m == self.mask), 0)
            p_cmd = table[idx][1]
            stage = float(idx)
            top = len(table) - 1
            pct = round(p_cmd / p_max * 100.0 if p_max > 0 else idx / top * 100.0, 1)
        p_act = num(inp, "P_ACT")
        p_on = p_cmd
        if p_act is not None and p_act >= 0:
            p_on = p_act if self.mask else 0.0
        return {
            **{q: bool(self.mask >> i & 1) for i, q in enumerate(QS)},
            "STAGE": stage,
            "PCT": pct,
            "P_ON": p_on,
            "REST": None if budget_in is None else budget_in - p_on,
        }

    def _wanted_index(
        self,
        c: dict[str, Any],
        top: int,
        cur: int,
        force: bool,
        demand: float | None,
    ) -> int:
        """Stage index the demand asks for (0..top), with the percentage hysteresis."""
        if force:
            return top
        if demand is None:
            return 0
        if c["demand_unit"] == "stage":
            return min(max(round(demand), 0), top)
        want = min(max(int(demand / 100.0 * top + 1e-9), 0), top)
        if want < cur and demand >= cur / top * 100.0 - c["hyst_pct"]:
            want = cur  # hysteresis: a small drop below the threshold keeps the stage
        return want

    def _steps(
        self,
        c: dict[str, Any],
        budget: float,
        table: list[tuple[int, float]],
        dt: float,
        force: bool,
        cap: float,
        use_demand: bool,
        demand: float | None,
    ) -> None:
        self.pct = 0.0
        cur = next(i for i, (m, _) in enumerate(table) if m == self.mask)
        p_cur = table[cur][1]
        if use_demand:
            want = self._wanted_index(c, len(table) - 1, cur, force, demand)
            while want > 0 and table[want][1] > cap + EPS:
                want -= 1  # §14a: the highest stage up to the cap
            target = table[want][0]
        else:
            # a negative budget (a load above sheds, a fast-charging car) fits stage 0 (off)
            fitting = [(m, p) for m, p in table if p <= max(min(budget, cap), 0.0) + EPS]
            best = max(p for _, p in fitting)
            target = min(
                (m for m, p in fitting if abs(p - best) < EPS),
                key=lambda m: (_changes(m, self.mask), m),
            )
            if (
                p_cur > 0
                and best <= p_cur + EPS
                and budget >= p_cur - c["hyst_w"]
                and p_cur <= cap + EPS
            ):
                target = self.mask  # hysteresis: no larger stage fits, small shortfall tolerated
        if target == self.mask:
            self.cand, self.t_cand = -1, 0.0
            return
        self.t_cand = self.t_cand + dt if target == self.cand else 0.0
        self.cand = target
        if p_cur > cap + EPS:
            self._set(target, 0.0)  # §14a: a reduction under LIMIT does not wait
            return
        new = next(i for i, (m, _) in enumerate(table) if m == target)
        up = table[new][1] > p_cur + EPS or (abs(table[new][1] - p_cur) <= EPS and new > cur)
        delay = c["up_delay_s"] if up else c["down_delay_s"]
        waits = [
            (0.0 if force else delay - self.t_cand, delay),
            (c["hold_s"] - self.t_change, c["hold_s"]),
            self._blocked(c, self.mask, target),
        ]
        left, period = max(waits)
        if left <= EPS:
            self._set(target, 0.0)
        else:
            self._pt = period
            self.schedule(left)

    def _analog(
        self,
        c: dict[str, Any],
        budget: float,
        p_max: float,
        n: int,
        force: bool,
        cap: float,
        use_demand: bool,
        demand: float | None,
    ) -> None:
        if force:
            raw = 100.0
        elif use_demand:
            if demand is None:
                raw = 0.0
            elif c["demand_unit"] == "stage":
                raw = demand / n * 100.0
            else:
                raw = demand
        else:
            raw = budget / p_max * 100.0 if p_max > 0 else 0.0
        if p_max > 0 and cap < INF:
            raw = min(raw, cap / p_max * 100.0)
        raw = min(max(raw, 0.0), 100.0)
        step = c["pct_step"]
        want = (int(raw / step + 1e-9) * step) if step > 0 else raw
        want = round(want, 3)
        if want < c["pct_min"]:
            want = 0.0
        if abs(want - self.pct) < EPS:
            return
        mask = 1 if want > 0 else 0
        if self.pct / 100.0 * p_max > cap + EPS:
            self._set(mask, want)  # §14a: at once
            return
        waits = [(c["hold_s"] - self.t_change, c["hold_s"]), self._blocked(c, self.mask, mask)]
        left, period = max(waits)
        if left <= EPS:
            self._set(mask, want)
        else:
            self._pt = period
            self.schedule(left)


@register("SG_READY", "energy", "SG")
class SgReady(_Daytime, CfgBlock):
    """SG Ready contacts of a heat pump from lock / boost / force requests, with hold times
    and lock limits (single lock, pause, daily budget)."""

    cfg_kind = SG_READY.kind
    retain = True

    inputs = {"LOCK": B, "BOOST": B, "FORCE": B, "EN": B, "COOL": B, "CFG": D}
    outputs = {"SG1": B, "SG2": B, "STATE": R, "LOCK_LEFT": R, "ROOM_OFS": R}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("CFG",)}
    input_defaults = {"LOCK": False, "BOOST": False, "FORCE": False, "EN": True, "COOL": False}
    params: ClassVar[dict[str, Any]] = cfg_params(SG_READY.kind)
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **cfg_meta(SG_READY.kind),
        "LOCK_LEFT": {"unit": "min"},
        "ROOM_OFS": {"unit": "K"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.m = sg_rules.SgMachine()
        #: local date (ordinal) of the daily lock counter
        self.day: int | None = None

    def get_state(self) -> Any:
        return {**super().get_state(), **{f"m_{k}": v for k, v in vars(self.m).items()}}

    def set_state(self, state: Any) -> None:
        super().set_state(state)
        if isinstance(state, dict):
            for k, cur in vars(self.m).items():
                v = state.get(f"m_{k}")
                if isinstance(v, int | float) and not isinstance(v, bool):
                    setattr(self.m, k, type(cur)(v))

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        c = self.cfg(inp)
        r = sg_rules.SgRules.from_cfg(c)
        args = (
            bool(inp.get("LOCK")),
            bool(inp.get("BOOST")),
            bool(inp.get("FORCE")),
            _flag(inp.get("EN"), True),
        )
        wait = self.m.step(r, dt, *args)
        now = self.now()
        today = cal.local(now).date()
        if self.day is not None and today.toordinal() != self.day:
            self.m.new_day()
            wait = self.m.step(r, 0.0, *args)
        self.day = today.toordinal()
        midnight = cal.at(today + timedelta(days=1), (0, 0))
        self.wake_at(now, midnight if wait is None else min(now + wait, midnight))
        sg1, sg2 = sg_rules.contacts(self.m.state, bool(c["swap"]))
        # boost / force store heat (or cold) in the rooms: setpoint +K heating, −K cooling
        ofs = 0.0
        if self.m.state in (3, 4):  # boost, force
            ofs = float(c["boost_room_k"]) * (-1.0 if _flag(inp.get("COOL"), False) else 1.0)
        return {
            "SG1": sg1,
            "SG2": sg2,
            "STATE": float(self.m.state),
            "LOCK_LEFT": round(self.m.lock_left_min(r), 1),
            "ROOM_OFS": ofs + 0.0,
        }
