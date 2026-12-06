"""HVAC_MODE: building operating mode (off / heat / cool) from the outdoor temperature.

The outdoor temperature is averaged over ``avg_h`` hours (time weighted). Heating starts below
``t_heat_below`` and ends above ``t_heat_below + hyst_k``; cooling starts above ``t_cool_above``
and ends below ``t_cool_above - hyst_k``. The automatic mode changes at most every
``min_hold_h`` hours (the first mode after a start without state is taken at once). The input
``MODE_SET`` overrides it (0 off, 1 heat, 2 cool; -1 or invalid = automatic); the automatic
keeps running meanwhile. No homeassistant.
"""

from __future__ import annotations

import math
from typing import Any, ClassVar

from ..engine.calendar import wall
from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

B, R, T, D = PortType.BOOL, PortType.REAL, PortType.TEXT, PortType.DATA

OFF, HEAT, COOL = 0, 1, 2
MODES = (OFF, HEAT, COOL)
LANGS = ("en", "de")
#: the average drops old samples without an input change: re-evaluate at least this often (s)
_WAKE_S = 300.0

_WHY: dict[str, dict[str, str]] = {
    "en": {
        "nodata": "Off: no outdoor temperature yet",
        "off": "Off: average {t:.1f} °C between {lo:.1f} and {hi:.1f} °C",
        "heat": "Heating: average {t:.1f} °C below {lim:.1f} °C",
        "cool": "Cooling: average {t:.1f} °C above {lim:.1f} °C",
        "hold": " (change to {mode} waits {h:.1f} h)",
        "manual": "Manual: {mode} (automatic: {auto})",
        "m0": "off",
        "m1": "heat",
        "m2": "cool",
    },
    "de": {
        "nodata": "Aus: noch keine Außentemperatur",
        "off": "Aus: Mittel {t:.1f} °C zwischen {lo:.1f} und {hi:.1f} °C",
        "heat": "Heizen: Mittel {t:.1f} °C unter {lim:.1f} °C",
        "cool": "Kühlen: Mittel {t:.1f} °C über {lim:.1f} °C",
        "hold": " (Wechsel auf {mode} wartet noch {h:.1f} h)",
        "manual": "Handbetrieb: {mode} (Automatik: {auto})",
        "m0": "Aus",
        "m1": "Heizen",
        "m2": "Kühlen",
    },
}


def _num(v: Any) -> float | None:
    if isinstance(v, bool) or not isinstance(v, int | float) or not math.isfinite(v):
        return None
    return float(v)


@register("HVAC_MODE", "control", "HVC")
class HvacMode(Block):
    """Building mode heat / cool / off from the averaged outdoor temperature."""

    handles_invalid = True
    retain = True
    inputs = {"T_OUT": R, "MODE_SET": R}
    input_defaults = {"MODE_SET": -1.0}
    outputs = {"MODE": R, "HEAT": B, "COOL": B, "WHY": T, "HVAC": D}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"out": ("HVAC",)}
    params: ClassVar[dict[str, Any]] = {
        "t_heat_below": 15.0,
        "t_cool_above": 24.0,
        "hyst_k": 1.0,
        "min_hold_h": 6.0,
        "avg_h": 24.0,
        "lang": "en",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "t_heat_below": {"unit": "°C", "desc": "heating starts when the average is below this"},
        "t_cool_above": {"unit": "°C", "desc": "cooling starts when the average is above this"},
        "hyst_k": {"unit": "K", "min": 0, "desc": "hysteresis at both limits"},
        "min_hold_h": {"unit": "h", "min": 0, "desc": "shortest time between two mode changes"},
        "avg_h": {"unit": "h", "min": 0, "desc": "averaging time of the outdoor temperature"},
        "lang": {"options": list(LANGS), "desc": "language of WHY"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        # retained
        self.mode = OFF  # automatic mode
        self.t_change: float | None = None  # when the automatic mode last changed
        self.samples: list[list[float]] = []  # [t, value]: the value holds until the next one
        # not retained
        self._last: float | None = None  # last valid T_OUT

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        p = {**cls.params, **params}
        out = []
        for key in ("t_heat_below", "t_cool_above", "hyst_k", "min_hold_h", "avg_h"):
            if _num(p.get(key)) is None:
                out.append(f"{key} must be a number")
        for key in ("hyst_k", "min_hold_h", "avg_h"):
            v = _num(p.get(key))
            if v is not None and v < 0:
                out.append(f"{key} must be >= 0")
        h, c, k = (_num(p.get(x)) for x in ("t_heat_below", "t_cool_above", "hyst_k"))
        if h is not None and c is not None and h + (k or 0.0) >= c - (k or 0.0):
            out.append("t_heat_below + hyst_k must stay below t_cool_above - hyst_k")
        if p.get("lang") not in LANGS:
            out.append(f"lang: one of {', '.join(LANGS)}")
        return out

    def get_state(self) -> Any:
        return {"mode": self.mode, "t_change": self.t_change, "samples": self.samples}

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        mode = state.get("mode")
        if mode in MODES and not isinstance(mode, bool):
            self.mode = int(mode)
        self.t_change = _num(state.get("t_change"))
        raw = state.get("samples")
        self.samples = []
        if isinstance(raw, list):
            for s in raw:
                if isinstance(s, list) and len(s) == 2:
                    t, v = _num(s[0]), _num(s[1])
                    if t is not None and v is not None:
                        self.samples.append([t, v])
            self.samples.sort(key=lambda s: s[0])

    def _f(self, key: str) -> float:
        v = _num(self.p.get(key))
        return v if v is not None else float(type(self).params[key])

    def _average(self, now: float, avg_s: float) -> float | None:
        """Time weighted mean over the last ``avg_s`` seconds (the newest value up to now)."""
        s = self.samples
        if not s:
            return None
        if avg_s <= 0:
            return s[-1][1]
        lo = now - avg_s
        while len(s) > 1 and s[1][0] <= lo:  # the first sample holds into the window
            s.pop(0)
        total = acc = 0.0
        for i, (t, v) in enumerate(s):
            t0 = max(t, lo)
            t1 = s[i + 1][0] if i + 1 < len(s) else now
            if t1 > t0:
                acc += v * (t1 - t0)
                total += t1 - t0
        return acc / total if total > 0 else s[-1][1]

    def _target(self, avg: float) -> int:
        heat, cool, hyst = self._f("t_heat_below"), self._f("t_cool_above"), self._f("hyst_k")
        if self.mode == HEAT and avg <= heat + hyst:
            return HEAT
        if self.mode == COOL and avg >= cool - hyst:
            return COOL
        if avg < heat:
            return HEAT
        if avg > cool:
            return COOL
        return OFF

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = wall(self.clock)
        tx = _WHY.get(str(self.p.get("lang", "en")), _WHY["en"])
        avg_s = self._f("avg_h") * 3600.0
        hold_s = self._f("min_hold_h") * 3600.0
        t_out = _num(inp.get("T_OUT"))
        if t_out is not None and t_out != self._last:
            self.samples.append([now, t_out])
        if t_out is not None:
            self._last = t_out
        elif self._last is None and self.samples:
            self._last = self.samples[-1][1]  # restored
        if len(self.samples) > 2000:  # a very noisy sensor: thin out, keep the newest
            self.samples = self.samples[-1000:]
        avg = self._average(now, avg_s)
        if self._last is not None and avg_s > 0:
            self.schedule(_WAKE_S)
        wait = 0.0
        target = self.mode
        why = tx["nodata"]
        lo, hi, hyst = self._f("t_heat_below"), self._f("t_cool_above"), self._f("hyst_k")
        if avg is not None:
            target = self._target(avg)
            if target != self.mode:
                left = (self.t_change + hold_s - now) if self.t_change is not None else 0.0
                if left <= 0:
                    self.mode, self.t_change = target, now
                else:
                    wait = left
                    self.schedule(max(min(left, _WAKE_S), 0.01))
            if self.mode == HEAT:
                why = tx["heat"].format(t=avg, lim=lo + hyst)
            elif self.mode == COOL:
                why = tx["cool"].format(t=avg, lim=hi - hyst)
            else:
                why = tx["off"].format(t=avg, lo=lo, hi=hi)
            if wait > 0:
                why += tx["hold"].format(mode=tx[f"m{target}"], h=wait / 3600.0)
        mode = self.mode
        ms = _num(inp.get("MODE_SET"))
        manual = ms is not None and ms >= 0 and ms == int(ms) and int(ms) in MODES
        if manual:
            assert ms is not None
            mode = int(ms)
            why = tx["manual"].format(mode=tx[f"m{mode}"], auto=tx[f"m{self.mode}"])
        return {
            "MODE": float(mode),
            "HEAT": mode == HEAT,
            "COOL": mode == COOL,
            "WHY": why,
            "HVAC": {
                "mode": mode,
                "heat": mode == HEAT,
                "cool": mode == COOL,
                "manual": manual,
                "t_avg": None if avg is None else round(avg, 2),
            },
        }
