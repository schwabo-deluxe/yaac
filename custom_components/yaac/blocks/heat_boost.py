"""Setpoint-step boost ``HEAT_BOOST``: opens the valve for a block of minutes when the
setpoint rises while the room is below it, sized from the room model. Must not import
homeassistant.

Sits between the regulator and the valve: ``OUT = max(IN, level)`` while a boost runs, else
``OUT = IN``. Heat for a rise of ``dT`` K = ``rate * dT`` minutes of a fully open valve, ``rate``
= ``60 * tau / k_h`` of ``THERMAL_ID.MODEL`` (ok), else ``min_per_k``. The boost delivers the
``share`` of it; only what goes beyond the duty before the step (``u0``, it covers the losses)
counts, so the regulator's own output is inside the dose and not on top: ``Y = share * rate * dT /
(1 - u0)`` minutes at ``level`` 100 %. HOLD freezes the I part of the PID (``PID.HOLD``) while the
boost runs and while the floor still gives the heat off. Without a valid model and with
``min_per_k`` = 0 (default) there is no boost.
"""

from __future__ import annotations

import math
from typing import Any, ClassVar

from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

B, R, D = PortType.BOOL, PortType.REAL, PortType.DATA
#: the boost ends this far below the setpoint
END_K = 0.1
#: the duty before the step counts as loss cover up to this (%), so the boost stays bounded
U0_MAX = 50.0


def _num(v: Any) -> float | None:
    if isinstance(v, bool) or not isinstance(v, int | float) or not math.isfinite(v):
        return None
    return float(v)


@register("HEAT_BOOST", "control", "BST")
class HeatBoost(Block):
    """Boost after a setpoint step: a block of valve-open minutes from the room model."""

    handles_invalid = True
    retain = True
    inputs: ClassVar[dict[str, PortType]] = {
        "IN": R,
        "SP": R,
        "T_ROOM": R,
        "MODEL": D,
        "INHIBIT": B,
        "EN": B,
    }
    input_defaults: ClassVar[dict[str, Any]] = {"INHIBIT": False, "EN": True}
    outputs: ClassVar[dict[str, PortType]] = {"OUT": R, "ACTIVE": B, "HOLD": B, "REMAIN": R, "Y": R}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("MODEL",)}
    params: ClassVar[dict[str, Any]] = {
        "share": 0.5,
        "max_min": 90.0,
        "min_min": 10.0,
        "min_delta_k": 0.3,
        "step_k": 0.2,
        "level": 100.0,
        "min_per_k": 0.0,
        "settle_h": 0.0,
        "inhibit_after_s": 900.0,
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "share": {"min": 0, "max": 1, "desc": "part of the heat for the rise given at once"},
        "max_min": {"unit": "min", "min": 0, "desc": "longest boost"},
        "min_min": {"unit": "min", "min": 0, "desc": "no boost shorter than this"},
        "min_delta_k": {"unit": "K", "min": 0, "desc": "room at least this far below SP"},
        "step_k": {"unit": "K", "min": 0.01, "desc": "setpoint rise that counts as a step"},
        "level": {"unit": "%", "min": 0, "max": 100, "desc": "valve level of the boost"},
        "min_per_k": {
            "unit": "min",
            "min": 0,
            "desc": "valve minutes per K without a valid model (0 = no boost then)",
        },
        "settle_h": {
            "unit": "h",
            "min": 0,
            "desc": "HOLD / credit after a boost; 0 = 2 x floor lag",
        },
        "inhibit_after_s": {"unit": "s", "min": 0, "desc": "no boost this long after INHIBIT"},
        "REMAIN": {"unit": "min"},
        "Y": {"unit": "min"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.sp_ref: float | None = None  # setpoint the next rise is measured from
        self.active = False
        self.budget = 0.0  # valve minutes (above u0) still to deliver
        self.given = 0.0  # valve minutes delivered by this boost
        self.elapsed = 0.0  # s
        self.u0 = 0.0  # duty before the step (%)
        self.credit = 0.0  # valve minutes given that the room does not show yet
        self.credit_rate = 0.0  # its decay (valve minutes per s)
        self.hold_left = 0.0  # s
        self.inhibit_left = 0.0  # s
        self.y = 0.0  # planned length of the last boost (min)

    def _f(self, key: str) -> float:
        return float(self.p[key])

    def _rate(self, model: Any) -> tuple[float, float]:
        """``(valve minutes per K, floor lag h)`` from the model, else from the params."""
        if isinstance(model, dict) and model.get("ok") is True:
            tau, k_h = _num(model.get("tau")), _num(model.get("k_h"))
            if tau is not None and k_h is not None and tau > 0 and k_h > 0:
                return 60.0 * tau / k_h, max(_num(model.get("tau_floor")) or 0.0, 0.0)
        return self._f("min_per_k"), 1.5  # 0 = no boost without a model

    def _settle_s(self, floor_h: float) -> float:
        return (self._f("settle_h") or 2.0 * floor_h) * 3600.0

    def _end(self, floor_h: float) -> None:
        if not self.active:
            return
        self.active = False
        settle = self._settle_s(floor_h)
        self.credit += self.given
        self.credit_rate = self.credit / settle if settle > 0 else 0.0
        if settle <= 0:
            self.credit = 0.0
        self.hold_left = settle
        self.budget = 0.0

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        u, sp, t = _num(inp.get("IN")), _num(inp.get("SP")), _num(inp.get("T_ROOM"))
        rate, floor_h = self._rate(inp.get("MODEL"))
        # what an earlier boost gave fades as the room shows it
        self.credit = max(self.credit - self.credit_rate * dt, 0.0)
        self.hold_left = max(self.hold_left - dt, 0.0)
        level = self._f("level")
        if self.active and u is not None:  # account for the interval that just passed
            self.elapsed += dt
            add = max(max(u, level) - self.u0, 0.0) / 100.0 * dt / 60.0
            self.given += add
            self.budget -= add
        blocked = inp.get("INHIBIT") is True or inp.get("EN") is False  # None = no information
        if blocked:
            self.inhibit_left = self._f("inhibit_after_s")
        elif self.inhibit_left > 0:
            self.inhibit_left = max(self.inhibit_left - dt, 0.0)
        if blocked or self.inhibit_left > 0 or u is None or sp is None or t is None:
            self._end(floor_h)
            self.sp_ref = sp  # a setpoint coming back from the window value is no step
            return self._out(u, False)
        if rate <= 0:  # no valid model and no fallback rate: nothing to size a boost from
            self._end(floor_h)
            self.sp_ref = sp
            return self._out(u, False)
        if self.sp_ref is None or sp < self.sp_ref:
            self.sp_ref = sp
        delta = sp - t
        if sp - self.sp_ref >= self._f("step_k") - 1e-9:
            rise, self.sp_ref = sp - self.sp_ref, sp
            if self.active:
                self.budget += self._f("share") * rate * rise
            elif delta >= self._f("min_delta_k"):
                need = self._f("share") * rate * delta - self.credit
                if need >= self._f("min_min") * (1.0 - min(u, U0_MAX) / 100.0):
                    self.active, self.given, self.elapsed = True, 0.0, 0.0
                    self.u0 = min(max(u, 0.0), U0_MAX)
                    self.budget = need
            if self.active:
                per_min = max(level - self.u0, 1.0) / 100.0
                left = self._f("max_min") - self.elapsed / 60.0
                self.budget = min(self.budget, max(left, 0.0) * per_min)
                self.y = self.elapsed / 60.0 + self.budget / per_min
        if self.active and (
            self.budget <= 1e-9 or delta <= END_K or self.elapsed >= self._f("max_min") * 60.0
        ):
            self._end(floor_h)
        if delta <= END_K:
            self.hold_left = 0.0  # the room is there: the I part works again
        return self._out(u, self.active)

    def _out(self, u: float | None, active: bool) -> Outputs:
        level = self._f("level")
        remain = 0.0
        if active:
            remain = self.budget / (max(level - self.u0, 1.0) / 100.0)
            self.schedule(min(max(remain * 60.0, 1.0), 60.0))
        elif self.hold_left > 0:
            self.schedule(min(self.hold_left, 60.0))
        return {
            "OUT": None if u is None else max(u, level) if active else u,
            "ACTIVE": active,
            "HOLD": active or self.hold_left > 0,
            "REMAIN": round(remain, 1),
            "Y": round(self.y, 1),
        }

    def get_state(self) -> Any:
        keys = (
            "sp_ref",
            "active",
            "budget",
            "given",
            "elapsed",
            "u0",
            "credit",
            "credit_rate",
            "hold_left",
            "y",
        )
        return {k: getattr(self, k) for k in keys}

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        for k in ("budget", "given", "elapsed", "u0", "credit", "credit_rate", "hold_left", "y"):
            v = _num(state.get(k))
            if v is not None:
                setattr(self, k, v)
        self.sp_ref = _num(state.get("sp_ref"))
        self.active = state.get("active") is True
