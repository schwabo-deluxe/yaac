"""Home battery: simulated storage (``BAT_SIM``) and the mode decision (``BATTERY_STRATEGY``).
Must not import homeassistant.

``BATTERY_STRATEGY`` plans with dynamic programming (``engine.battery_plan``) when the PV
forecast is wired (``WHY`` = ``plan:<mode>``); without it, it decides with the rule heuristic
(no PV or load forecast, ``WHY`` = ``rule:...``): charge from the grid in the cheapest chunks
before an expensive peak, hold the charge through mid-price hours, charge at negative prices.
"""

from __future__ import annotations

import math
from typing import Any, ClassVar

from ..engine import battery as bm
from ..engine import battery_plan as bp
from ..engine import calendar as cal
from ..engine import grid_rules as gr
from ..engine import slots as sl
from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register
from .cfg_devices import BATTERY
from .daytime import _Daytime
from .energy_base import (
    CfgBlock,
    CfgCache,
    cfg_meta,
    cfg_params,
    enabled_state,
    limit_state,
    num,
)

#: an idle battery (no power, none due) wakes only every this many steps
IDLE_STEPS = 15

B = PortType.BOOL
R = PortType.REAL
D = PortType.DATA
T = PortType.TEXT
EPS = 1e-6
#: below this grid charge power (W, e.g. LIMIT_W under §14a) the strategy holds instead
P_MIN_W = 100.0
#: planned strategy: re-plan when the SoC is this far (%) off the planned course
SOC_DEV = 3.0
MODE_NAMES = ("auto", "grid_charge", "hold", "no_charge", "export")


def _dict(v: Any) -> dict[str, Any] | None:
    """A series dict; None for anything else (an unwired DATA input is ``{}``)."""
    return v if isinstance(v, dict) and v else None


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
    cfg_inputs: ClassVar[dict[str, str]] = {"GRID": "grid"}
    retain = True

    inputs = {
        "SOC": R,
        "PRICES": D,
        "SPOT_SERIES": D,
        "PV_REST": R,
        "LOAD": R,
        "HOLD_IN": B,
        "LIMIT": B,
        "LIMIT_W": R,
        "PV": D,
        "TAKEN": D,
        "FEED_IN": R,
        "EN": B,
        "GRID": D,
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
        "NO_CHARGE": B,
        "SAVING": R,
        "USED": D,
        "PLAN": D,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("GRID", "CFG")}
    input_defaults = {
        "PV_REST": 0.0,
        "LOAD": 400.0,
        "HOLD_IN": False,
        "LIMIT": False,
        "LIMIT_W": 4200.0,
        "FEED_IN": 8.0,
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
        "FEED_IN": {"unit": "ct/kWh"},
        "SAVING": {"unit": "€"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.mode = 0
        #: seconds in the current mode (long ago: a first change is free)
        self.t_mode = 1e9
        #: target SoC of the running grid charge
        self.target = 100.0
        # planned strategy (PV wired): the solved policy and its inputs (not retained)
        self._pol: Any = None
        self._pr: bp.Problem | None = None
        self._st: sl.Stages | None = None
        self._course: bp.Course | None = None
        self._sig: Any = None
        self._taken: dict[str, Any] | None = None
        self._pv: dict[str, Any] | None = None
        self._pending = False
        self._grid_cfg = CfgCache("grid")

    def _planned(
        self,
        inp: Inputs,
        c: dict[str, Any],
        now: float,
        soc: float | None,
        limit_w: float,
        rules: gr.GridRules,
    ) -> tuple[int, float, str, float] | None:
        """(mode, target SoC, reason, seconds to the next stage) of the DP; None = no plan."""
        pv = _dict(inp.get("PV"))
        if soc is None or pv is None:
            self._course = None
            return None
        taken = _dict(inp.get("TAKEN"))
        prices = _dict(inp.get("PRICES"))
        st = sl.stages(now, horizon_h=float(c["horizon_h"]))
        spot = _dict(inp.get("SPOT_SERIES"))
        sig = (
            prices,
            spot,
            rules,
            num(inp, "LOAD"),
            num(inp, "FEED_IN"),
            limit_w,
            tuple(sorted((k, str(v)) for k, v in c.items())),
        )
        expect = (
            bp.planned_soc(self._course, self._st, now)
            if self._course is not None and self._st is not None
            else soc
        )
        if (
            self._pol is None
            or self._st is None
            or self._st.index(now) != 0
            or sig != self._sig
            or sl.changed(self._taken, taken, now)
            or sl.changed(self._pv, pv, now)
            or abs(expect - soc) > SOC_DEV
        ) and not self._pending:
            led = sl.build(
                st,
                prices,
                pv,
                max(num(inp, "LOAD", 400.0) or 0.0, 0.0),
                taken,
                num(inp, "FEED_IN", 8.0),
                None,
                export_max_w=rules.export_cap(c.get("export_max_w")),
                spot=spot,
                zero_feed_in_on_negative=rules.zero_on_negative,
            )
            pr = bp.Problem(
                led,
                bm.battery_from(c),
                bool(c["grid_charge"]) and mispel_grid_ok(c),
                bool(c["allow_export"]),
                bool(c["ev_from_battery"]),
                float(c["cycle_ct"]),
                float(c["switch_ct"]),
                bp.hold_flags(taken, st),
                min(float(c["p_charge_w"]), limit_w),
            )
            self._sig, self._taken, self._pv = sig, taken, pv
            self._pending = True
            mode0, soc0 = self.mode, soc

            def done(pol: Any) -> None:
                self._pending = False
                if pol is None:
                    return
                self._pol, self._pr, self._st = pol, pr, st
                self._course = bp.course(pol, pr, soc0, mode0)

            self.offload(lambda: bp.solve(pr), done)
        if self._pol is None or self._pr is None or self._st is None:
            return None
        k = self._st.index(now)
        if k is None:
            return None
        nxt = self._st.starts[k] + self._st.dts[k] - now
        if "no_data" in self._pr.led.assumed:
            return 0, soc, "no_data", max(nxt, 60.0)
        if k == 0:
            mode = bp.first(self._pol, self._pr, soc, self.mode)
        else:  # a new plan is being computed: follow the old course meanwhile
            mode = self._course.modes[k] if self._course is not None else bm.AUTO
        target = soc
        if mode == bm.GRID_CHARGE and self._course is not None:
            target = max(bp.run_target(self._course, k), soc)
            if self._course.modes[k] != bm.GRID_CHARGE:
                target = float(self._pr.bat.soc_max)
        return mode, target, f"plan:{MODE_NAMES[mode]}", max(nxt, 1.0)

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
        rules = gr.from_cfg(self._grid_cfg.get(inp.get("GRID")), cal.local(now).date())
        limited, limit_bad = limit_state(inp, c)  # an invalid LIMIT counts as limited
        limit_w = (
            rules.limit_w(max(num(inp, "LIMIT_W", 4200.0) or 0.0, 0.0)) if limited else math.inf
        )
        en, en_bad = enabled_state(inp, c)  # an invalid EN counts as off
        if not en:
            mode, target, why, wait = 0, soc or 0.0, "en_invalid" if en_bad else "off", 3600.0
            valid, immediate = False, True
        else:
            planned = self._planned(inp, c, now, soc, limit_w, rules)
            mode, target, why, wait = planned or self._decide(inp, c, now, soc)
            if mode == 1 and min(c["p_charge_w"], limit_w) < P_MIN_W:
                # §14a leaves (almost) nothing for grid charging: hold instead
                mode, target, why = 2, soc or 0.0, "limit_invalid" if limit_bad else "limit"
                immediate = True
            if why == "no_data":
                valid, immediate = False, True
            elif why == "rule:negative_price" or (
                why.startswith("plan:") and self._pr is not None and self._pr.led.price[0] <= 0
            ):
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
            "NO_CHARGE": self.mode == 3,
            **self._plan_outputs(inp, now),
        }

    def _plan_outputs(self, inp: Inputs, now: float) -> dict[str, Any]:
        """SAVING, USED (TAKEN + planned battery power) and PLAN of the planned strategy."""
        taken = _dict(inp.get("TAKEN"))
        cs, st = self._course, self._st
        if cs is None or st is None or self._pr is None:
            return {"SAVING": 0.0, "USED": taken, "PLAN": None}
        led = self._pr.led
        used = sl.commit(led, cs.p_w)
        if taken is not None and "hold" in taken:
            used["hold"] = taken["hold"]
        fine = st.dts.count(sl.FINE_S)
        return {
            "SAVING": round(cs.saving / 100.0, 2),
            "USED": used,
            "PLAN": {
                "t0": st.t0,
                "n": [fine, len(st) - fine],
                "step": [sl.FINE_S, sl.COARSE_S],
                "now": now,
                "a": cs.modes,
                "p": [round(x, 1) for x in cs.p_w],
                "s": [round(x, 1) for x in cs.soc],
                "cost": round(cs.cost, 1),
                "saving": round(cs.saving, 1),
                "assumed": list(led.assumed),
            },
        }


# debug recording (engine/trace.py)
BatteryStrategy.debug_data = {"*": "summary"}
