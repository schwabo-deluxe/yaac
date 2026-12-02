"""Energy blocks for heat: heating rod in steps or 0-100 % (``HEATER_STEPS``) and the SG Ready
contacts of a heat pump (``SG_READY``). Must not import homeassistant.

Both are members of the load chain conventions: budgets in W, an invalid budget counts as 0
(``REST`` then invalid), a missing temperature never heats.
"""

from __future__ import annotations

from datetime import timedelta
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine import sg_rules
from ..engine.types import PortType
from .base import Inputs, Outputs, register
from .cfg_devices import HEATING_ROD, SG_READY
from .daytime import _Daytime
from .energy_base import CfgBlock, cfg_meta, cfg_params, num

B = PortType.BOOL
R = PortType.REAL
D = PortType.DATA
EPS = 1e-6
LONG_AGO = 1e9
ELEMENTS = ("P1", "P2", "P3")


def _flag(v: Any, default: bool) -> bool:
    return default if v is None else bool(v)


def levels(powers: list[float], combine: bool) -> list[tuple[int, float]]:
    """Switchable levels (bit mask of the elements, power): every subset of the present
    elements (``combine``) or the prefixes in the order Q1, Q2, Q3; 0 W elements are absent."""
    present = [i for i, p in enumerate(powers) if p > 0]
    masks: list[int] = []
    if combine:
        for sub in range(1 << len(present)):
            masks.append(sum(1 << present[j] for j in range(len(present)) if sub >> j & 1))
    else:
        m = 0
        masks.append(0)
        for i in present:
            m |= 1 << i
            masks.append(m)
    return [(m, sum(p for i, p in enumerate(powers) if m >> i & 1)) for m in masks]


def _changes(a: int, b: int) -> int:
    return bin(a ^ b).count("1")


@register("HEATER_STEPS", "energy", "♨")
class HeaterSteps(CfgBlock):
    """Heating rod: up to three elements switched in levels (or one 0-100 % controller) from
    the budget, with a tank temperature limit; passes the rest of the budget on."""

    cfg_kind = HEATING_ROD.kind
    retain = True

    inputs = {
        "BUDGET": R,
        "P1": R,
        "P2": R,
        "P3": R,
        "T": R,
        "T_MAX": R,
        "EN": B,
        "FORCE": B,
        "CFG": D,
    }
    outputs = {"Q1": B, "Q2": B, "Q3": B, "PCT": R, "P_ON": R, "REST": R}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("CFG",)}
    input_defaults = {
        "P1": 2000.0,
        "P2": 2000.0,
        "P3": 2000.0,
        "T": 0.0,
        "T_MAX": 60.0,
        "EN": True,
        "FORCE": False,
    }
    params: ClassVar[dict[str, Any]] = cfg_params(HEATING_ROD.kind)
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **cfg_meta(HEATING_ROD.kind),
        **{p: {"unit": "W"} for p in ("BUDGET", "P1", "P2", "P3", "P_ON", "REST")},
        "T": {"unit": "°C"},
        "T_MAX": {"unit": "°C"},
        "PCT": {"unit": "%"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: active elements (bit mask) / analog percentage
        self.mask = 0
        self.pct = 0.0
        #: temperature limit reached (latched until T_MAX - t_hyst)
        self.hot = False
        #: seconds since the last change; the wanted level and how long it has been wanted
        self.t_change = LONG_AGO
        self.cand = -1
        self.t_cand = 0.0
        self._pt: float | None = None

    def timer(self) -> float | None:
        return self._pt

    def _off(self) -> None:
        if self.mask or self.pct:
            self.t_change = 0.0
        self.mask, self.pct, self.cand, self.t_cand = 0, 0.0, -1, 0.0

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        c = self.cfg(inp)
        dt = max(dt, 0.0)
        self.t_change = min(self.t_change + dt, LONG_AGO)
        self._pt = None
        powers = [max(num(inp, p, 0.0) or 0.0, 0.0) for p in ELEMENTS]
        p_max = sum(powers)
        budget_in = num(inp, "BUDGET")
        force = bool(inp.get("FORCE"))
        budget = float("inf") if force else (budget_in or 0.0)
        t, t_max = num(inp, "T"), num(inp, "T_MAX")
        if t is None or t_max is None:
            self.hot = True
        elif t >= t_max:
            self.hot = True
        elif t <= t_max - c["t_hyst"]:
            self.hot = False
        # an element that is gone (0 W) is off at once
        self.mask &= sum(1 << i for i, p in enumerate(powers) if p > 0)
        if not _flag(inp.get("EN"), True) or self.hot or p_max <= 0:
            self._off()
        elif c["mode"] == "analog":
            self._analog(c, budget, p_max, force)
        else:
            self._steps(c, budget, powers, dt, force)
        if c["mode"] == "analog":
            p_on = self.pct / 100.0 * p_max
            q = (self.pct > 0, False, False)
            pct = self.pct
        else:
            p_on = sum(p for i, p in enumerate(powers) if self.mask >> i & 1)
            q = tuple(bool(self.mask >> i & 1) for i in range(3))  # type: ignore[assignment]
            pct = round(p_on / p_max * 100.0, 1) if p_max > 0 else 0.0
        return {
            "Q1": q[0],
            "Q2": q[1],
            "Q3": q[2],
            "PCT": pct,
            "P_ON": p_on,
            "REST": None if budget_in is None else budget_in - p_on,
        }

    def _analog(self, c: dict[str, Any], budget: float, p_max: float, force: bool) -> None:
        self.mask = 0
        raw = 100.0 if force else min(max(budget / p_max * 100.0, 0.0), 100.0)
        step = c["pct_step"]
        want = (int(raw / step + 1e-9) * step) if step > 0 else raw
        want = round(want, 3)
        if want < c["pct_min"]:
            want = 0.0
        if abs(want - self.pct) < EPS:
            return
        left = c["hold_s"] - self.t_change
        if left <= EPS:
            self.pct, self.t_change = want, 0.0
        else:
            self._pt = c["hold_s"]
            self.schedule(left)

    def _steps(
        self, c: dict[str, Any], budget: float, powers: list[float], dt: float, force: bool
    ) -> None:
        self.pct = 0.0
        table = levels(powers, c["combine"])
        p_cur = sum(p for i, p in enumerate(powers) if self.mask >> i & 1)
        fitting = [(m, p) for m, p in table if p <= budget + EPS]
        best = max(p for _, p in fitting)
        target = min(
            (m for m, p in fitting if abs(p - best) < EPS),
            key=lambda m: (_changes(m, self.mask), m),
        )
        if p_cur > 0 and best <= p_cur + EPS and budget >= p_cur - c["hyst_w"]:
            target = self.mask  # hysteresis: no larger level fits, small shortfall tolerated
        if target == self.mask:
            self.cand, self.t_cand = -1, 0.0
            return
        self.t_cand = self.t_cand + dt if target == self.cand else 0.0
        self.cand = target
        left_delay = 0.0 if force else c["delay_s"] - self.t_cand
        left_hold = c["hold_s"] - self.t_change
        if left_delay <= EPS and left_hold <= EPS:
            self.mask, self.t_change = target, 0.0
            self.cand, self.t_cand = -1, 0.0
        else:
            self._pt = c["delay_s"] if left_delay > EPS else c["hold_s"]
            self.schedule(max(left_delay, left_hold))


@register("SG_READY", "energy", "SG")
class SgReady(_Daytime, CfgBlock):
    """SG Ready contacts of a heat pump from lock / boost / force requests, with hold times
    and lock limits (single lock, pause, daily budget)."""

    cfg_kind = SG_READY.kind
    retain = True

    inputs = {"LOCK": B, "BOOST": B, "FORCE": B, "EN": B, "CFG": D}
    outputs = {"SG1": B, "SG2": B, "STATE": R, "LOCK_LEFT": R}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("CFG",)}
    input_defaults = {"LOCK": False, "BOOST": False, "FORCE": False, "EN": True}
    params: ClassVar[dict[str, Any]] = cfg_params(SG_READY.kind)
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **cfg_meta(SG_READY.kind),
        "LOCK_LEFT": {"unit": "min"},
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
        return {
            "SG1": sg1,
            "SG2": sg2,
            "STATE": float(self.m.state),
            "LOCK_LEFT": round(self.m.lock_left_min(r), 1),
        }
