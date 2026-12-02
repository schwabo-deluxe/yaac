"""Home battery: simulated storage (``BAT_SIM``) and the mode decision (``BATTERY_STRATEGY``).
Must not import homeassistant.

``BATTERY_STRATEGY`` decides with the rule heuristic (no PV or load forecast): charge from the
grid in the cheapest chunks before an expensive peak, hold the charge through mid-price hours,
charge at negative prices. A planned variant (dynamic programming) comes later; it keeps the
ports and uses the heuristic as its fallback (``WHY`` = ``rule:...``).
"""

from __future__ import annotations

import math
from typing import Any, ClassVar

from ..engine import battery as bm
from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register
from .cfg_devices import BATTERY
from .daytime import _Daytime
from .energy_base import CfgBlock, CfgCache, cfg_meta, cfg_params, num

#: an idle battery (no power, none due) wakes only every this many steps
IDLE_STEPS = 15

B = PortType.BOOL
R = PortType.REAL
D = PortType.DATA
T = PortType.TEXT
EPS = 1e-6
#: below this grid charge power (W, e.g. LIMIT_W under §14a) the strategy holds instead
P_MIN_W = 100.0
#: most sub-steps of one evaluation; a longer gap holds the state
MAX_STEPS = 20000


@register("BAT_SIM", "energy", "BAT~")
class BatSim(Block):
    """Simulated home battery (a model, not a driver): regulates self-consumption itself,
    follows the strategy mode; closes the household balance (GRID = LOAD - PV + P_BAT)."""

    cfg_inputs: ClassVar[dict[str, str]] = {"CFG": "battery"}

    retain = True
    handles_invalid = True

    inputs = {"PV": R, "LOAD": R, "MODE": R, "P_SET": R, "TARGET_SOC": R, "CFG": D}
    outputs = {"SOC": R, "P_BAT": R, "GRID": R, "E_IN": R, "E_OUT": R, "VALID": B}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("CFG",)}
    #: P_SET -1 (unwired) = the maximum power of the mode, 0 = 0 W
    input_defaults = {"PV": 0.0, "LOAD": 0.0, "MODE": 0.0, "P_SET": -1.0, "TARGET_SOC": 100.0}
    params: ClassVar[dict[str, Any]] = {
        "soc0": 50.0,
        "tau_s": 5.0,
        "time_scale": 1.0,
        "step_s": 60.0,
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "soc0": {"unit": "%", "min": 0, "max": 100},
        "tau_s": {"unit": "s", "min": 0},
        "time_scale": {"min": 0.01},
        "step_s": {"unit": "s", "min": 1},
        **{p: {"unit": "W"} for p in ("PV", "LOAD", "P_SET", "P_BAT", "GRID")},
        **{p: {"unit": "%"} for p in ("SOC", "TARGET_SOC")},
        **{p: {"unit": "kWh"} for p in ("E_IN", "E_OUT")},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.soc = min(max(float(self.p.get("soc0") or 0.0), 0.0), 100.0)
        self.p_bat = 0.0
        self.e_in = 0.0
        self.e_out = 0.0
        #: residual, mode, P_SET, TARGET_SOC of the last execution (held until the next)
        self._inp: tuple[float, int, float | None, float | None] | None = None
        self._cfg = CfgCache("battery")
        self._bat: bm.Battery | None = None

    def _target(self, bat: bm.Battery, soc: float) -> float:
        assert self._inp is not None
        r, mode, p_set, target = self._inp
        return bm.target_power(bat, mode, r, soc, p_set, target)

    def _advance(self, bat: bm.Battery, sim_dt: float, step: float) -> None:
        tau = max(float(self.p.get("tau_s") or 0.0), 0.0)
        done = 0.0
        while sim_dt - done > 1e-9:
            h_s = min(step, sim_dt - done)
            h = h_s / 3600.0
            pt = bm.limit(bat, self._target(bat, self.soc), self.soc, h)
            p0 = self.p_bat
            if tau > 0:
                a = math.exp(-h_s / tau)
                p1 = pt + (p0 - pt) * a
                avg = pt + (p0 - pt) * tau / h_s * (1.0 - a)
            else:
                p1 = avg = pt
            avg = bm.limit(bat, avg, self.soc, h)
            self.soc = bm.soc_step(bat, self.soc, avg, h)
            self.e_in += max(avg, 0.0) * h / 1000.0
            self.e_out += max(-avg, 0.0) * h / 1000.0
            self.p_bat = bm.limit(bat, p1, self.soc, 0.0)
            done += h_s

    def _idle(self, bat: bm.Battery, sim_s: float) -> bool:
        """True when the battery stays at 0 W for ``sim_s`` with the inputs held: also after the
        standby loss of that time (a full battery with surplus starts charging again)."""
        soc = bm.soc_step(bat, self.soc, 0.0, sim_s / 3600.0)
        return bm.limit(bat, self._target(bat, soc), soc, 0.0) == 0.0

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        src = inp.get("CFG")
        if self._bat is None or self._cfg.changed(src):
            self._bat = bm.battery_from(self._cfg.get(src))
        bat = self._bat
        scale = max(float(self.p.get("time_scale") or 1.0), 0.01)
        step = max(float(self.p.get("step_s") or 60.0), 1.0)
        sim_dt = max(dt, 0.0) * scale
        if self._inp is not None and sim_dt > 0 and math.ceil(sim_dt / step) <= MAX_STEPS:
            self._advance(bat, sim_dt, step)
        pv, load = num(inp, "PV"), num(inp, "LOAD")
        valid = pv is not None and load is not None
        pv, load = pv or 0.0, load or 0.0
        mode_in = num(inp, "MODE", 0.0)
        mode = int(round(mode_in)) if mode_in is not None else 0
        mode = mode if mode in bm.MODES else bm.AUTO
        p_set = num(inp, "P_SET")
        self._inp = (load - pv, mode, p_set, num(inp, "TARGET_SOC"))
        pt = bm.limit(bat, self._target(bat, self.soc), self.soc, 0.0)
        tau = float(self.p.get("tau_s") or 0.0)
        if tau <= 0:
            self.p_bat = pt
        wait = step / scale
        if abs(pt - self.p_bat) > 1.0 and tau > 0:
            wait = min(wait, max(tau / scale, 0.5))
        elif pt == 0.0 and self.p_bat == 0.0 and self._idle(bat, IDLE_STEPS * step):
            wait = IDLE_STEPS * step / scale  # an input change wakes it earlier
        self.schedule(wait)
        return {
            "SOC": round(self.soc, 2),
            "P_BAT": round(self.p_bat, 1),
            "GRID": round(load - pv + self.p_bat, 1),
            "E_IN": round(self.e_in, 3),
            "E_OUT": round(self.e_out, 3),
            "VALID": valid,
        }


def chunks(series: Any, slot_s: float) -> tuple[float, float, list[float | None]] | None:
    """Compact series ``{"t0", "step", "v"}`` -> (t0, chunk length s, mean per chunk); the
    chunk is ``slot_s`` when it is a multiple of the series step, else the step. None = bad."""
    if not isinstance(series, dict):
        return None
    t0_raw, step_raw, vals = series.get("t0"), series.get("step"), series.get("v")
    if not isinstance(t0_raw, int | float) or not isinstance(step_raw, int | float):
        return None
    if isinstance(t0_raw, bool) or isinstance(step_raw, bool):
        return None
    t0, step = float(t0_raw), float(step_raw)
    if not isinstance(vals, list) or not step > 0:
        return None
    n = max(int(round(slot_s / step)), 1) if slot_s >= step else 1
    if abs(n * step - max(slot_s, step)) > 1e-6:
        n = 1
    out: list[float | None] = []
    for i in range(0, len(vals), n):
        part = [
            float(v)
            for v in vals[i : i + n]
            if isinstance(v, int | float) and not isinstance(v, bool) and math.isfinite(v)
        ]
        out.append(sum(part) / len(part) if part else None)
    return t0, step * n, out


def mispel_grid_ok(c: dict[str, Any]) -> bool:
    """Whether the MiSpeL option allows grid charging.

    ``exclusive``: never. ``delimitation``: yes; the metering separates grid and PV energy, and
    the heuristic never discharges into the grid, so no grid energy is exported as PV energy.
    ``flat``: only with ``pv_kwp`` (the yearly budget of 500 kWh per kWp needs it); without it
    the option acts like ``exclusive``.

    TODO(battery DP): the accounting of plan 6.5 (``flat``: yearly feed-in against
    ``pv_kwp`` x 500 kWh, ``MISPEL_LEFT``; ``delimitation``: green/grey share of the charge, grey
    export valued at the market price) belongs to the planned strategy that can export.
    """
    mode = c.get("mispel")
    if mode == "delimitation":
        return True
    if mode == "flat":
        kwp = c.get("pv_kwp")
        return isinstance(kwp, int | float) and not isinstance(kwp, bool) and kwp > 0
    return False


@register("BATTERY_STRATEGY", "energy", "BAT")
class BatteryStrategy(_Daytime, CfgBlock):
    """Battery mode from state of charge, prices and the expected demand: self-consumption,
    charge from the grid in cheap hours, or hold the charge for an expensive peak."""

    cfg_kind = BATTERY.kind
    retain = True

    inputs = {
        "SOC": R,
        "PRICES": D,
        "PV_REST": R,
        "LOAD": R,
        "HOLD_IN": B,
        "LIMIT": B,
        "LIMIT_W": R,
        "EN": B,
        "CFG": D,
    }
    outputs = {
        "MODE": R,
        "CHARGE": B,
        "HOLD": B,
        "TARGET_SOC": R,
        "P_SET": R,
        "WHY": T,
        "VALID": B,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("CFG",)}
    input_defaults = {
        "PV_REST": 0.0,
        "LOAD": 400.0,
        "HOLD_IN": False,
        "LIMIT": False,
        "LIMIT_W": 4200.0,
        "EN": True,
        #: -1 (unwired) = no state of charge: no decision (VALID false)
        "SOC": -1.0,
    }
    params: ClassVar[dict[str, Any]] = cfg_params(BATTERY.kind)
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **cfg_meta(BATTERY.kind),
        **{p: {"unit": "%"} for p in ("SOC", "TARGET_SOC")},
        **{p: {"unit": "W"} for p in ("LOAD", "LIMIT_W", "P_SET")},
        "PV_REST": {"unit": "kWh"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.mode = 0
        #: seconds in the current mode (long ago: a first change is free)
        self.t_mode = 1e9
        #: target SoC of the running grid charge
        self.target = 100.0

    def _decide(
        self, inp: Inputs, c: dict[str, Any], now: float, soc: float | None
    ) -> tuple[int, float, str, float]:
        """(mode, target SoC, reason, seconds to the next chunk) of the heuristic."""
        ch = chunks(inp.get("PRICES"), c["slot_min"] * 60.0)
        if soc is None or ch is None:
            return 0, soc or 0.0, "no_data", 3600.0
        t0, length, prices = ch
        k_now = math.floor((now - t0) / length)
        horizon = max(int(math.ceil(c["horizon_h"] * 3600.0 / length)), 1)
        window = [(k, prices[k]) for k in range(max(k_now, 0), min(len(prices), k_now + horizon))]
        priced = [(k, p) for k, p in window if p is not None]
        next_chunk = t0 + (k_now + 1) * length - now
        if k_now < 0 or k_now >= len(prices) or prices[k_now] is None or len(priced) < 2:
            return 0, soc, "no_data", max(next_chunk, 60.0)
        p_now = prices[k_now]
        assert p_now is not None
        h = length / 3600.0
        cap = c["capacity_kwh"]
        floor = max(c["soc_min"], c["soc_reserve"])
        e_now = max(cap * (soc - floor) / 100.0, 0.0)
        e_free = max(cap * (c["soc_max"] - soc) / 100.0, 0.0)
        load = max(num(inp, "LOAD", 400.0) or 0.0, 0.0)
        pv_rest = max(num(inp, "PV_REST", 0.0) or 0.0, 0.0)
        e_chunk = load * h / 1000.0
        grid_ok = c["grid_charge"] and mispel_grid_ok(c)
        if c["neg_charge"] and p_now <= 0 and e_free > EPS:
            if grid_ok:
                return 1, c["soc_max"], "rule:negative_price", next_chunk
            return 2, soc, "rule:negative_price", next_chunk
        if e_chunk <= EPS:
            return 0, soc, "rule:self_consumption", next_chunk
        future = [(k, p) for k, p in priced if k > k_now]
        usable = cap * max(c["soc_max"] - floor, 0.0) / 100.0
        k_all = max(int(math.ceil(usable / e_chunk - 1e-9)), 1)
        peak = sorted(future, key=lambda kp: (-kp[1], kp[0]))[:k_all]
        if not peak:
            return 0, soc, "rule:self_consumption", next_chunk
        p_peak = sum(p for _, p in peak) / len(peak)
        k_peak = min(k for k, _ in peak)
        hours = len(window) * h
        deficit = max(load * hours / 1000.0 - pv_rest - e_now, 0.0)
        eff = min(max(c["efficiency"], 0.01), 1.0)
        if (
            grid_ok
            and deficit > EPS
            and e_free > EPS
            and p_now / eff + c["spread_min"] <= p_peak + EPS
        ):
            need = min(e_free, deficit)
            m = max(int(math.ceil(need / (c["p_charge_w"] * h / 1000.0) - 1e-9)), 1)
            before = sorted(
                ((k, p) for k, p in priced if k < k_peak), key=lambda kp: (kp[1], kp[0])
            )
            if k_now in {k for k, _ in before[:m]}:
                target = min(c["soc_max"], soc + need / cap * 100.0)
                return 1, target, "rule:cheap_slot", next_chunk
        if pv_rest < e_free:
            k_cov = int(math.floor(e_now / e_chunk + 1e-9))
            if 1 <= k_cov < k_all:
                top = sorted(priced, key=lambda kp: (-kp[1], kp[0]))[:k_cov]
                p_thr = min(p for _, p in top)
                if k_now not in {k for k, _ in top} and p_thr - p_now >= c["spread_min"] - EPS:
                    return 2, soc, "rule:hold_for_peak", next_chunk
        return 0, soc, "rule:self_consumption", next_chunk

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        c = self.cfg(inp)
        self.t_mode = min(self.t_mode + max(dt, 0.0), 1e9)
        now = self.now()
        soc = num(inp, "SOC")
        if soc is not None and soc < 0:
            soc = None  # unwired (-1): missing
        valid = True
        immediate = False
        limit_w = max(num(inp, "LIMIT_W", 4200.0) or 0.0, 0.0) if inp.get("LIMIT") else math.inf
        if not (inp.get("EN") is None or bool(inp.get("EN"))):
            mode, target, why, wait = 0, soc or 0.0, "off", 3600.0
            valid, immediate = False, True
        else:
            mode, target, why, wait = self._decide(inp, c, now, soc)
            if mode == 1 and min(c["p_charge_w"], limit_w) < P_MIN_W:
                # §14a leaves (almost) nothing for grid charging: hold instead
                mode, target, why = 2, soc or 0.0, "limit"
                immediate = True
            if why == "no_data":
                valid, immediate = False, True
            elif why == "rule:negative_price":
                immediate = True
            if inp.get("HOLD_IN") and valid:
                mode, target, why, immediate = 2, soc or 0.0, "hold_in", True
        waits = [wait]
        if mode != self.mode:
            left = c["mode_hold_min"] * 60.0 - self.t_mode
            if immediate or left <= EPS:
                self.mode, self.t_mode = mode, 0.0
            else:
                waits.append(left)
        if self.mode != mode:
            # the old mode stays for its minimum time
            target = self.target if self.mode == 1 else (soc or 0.0)
            why = "mode_hold"
        elif self.mode == 1:
            self.target = target
        self.wake_at(now, now + max(min(waits), 1.0))
        p_set = 0.0
        if self.mode == 1:
            p_set = min(c["p_charge_w"], limit_w)
        return {
            "MODE": float(self.mode),
            "CHARGE": self.mode == 1,
            "HOLD": self.mode == 2,
            "TARGET_SOC": round(target, 1),
            "P_SET": p_set,
            "WHY": why,
            "VALID": valid,
        }
