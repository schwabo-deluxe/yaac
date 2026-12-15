# ruff: noqa: E501  (text data)
"""Optimum start: ``ETA`` (arrival estimate from the distance of a phone) and ``PREHEAT`` (brings
the comfort start of a weekly program forward by the time the room needs to heat up). Must not
import homeassistant.

``PREHEAT`` is a drop-in replacement of the Q output of a schedule: ``Q`` is the program with its
rising edge moved to the start of the preheating. The lead time comes from the room model of
``THERMAL_ID`` (``engine.preheat``), else from ``min_per_k_min``, scaled by a learned factor.

Internal heat gain: with ``GAIN`` wired (W, the same source as ``THERMAL_ID.GAIN``) and a model
that carries ``k_g``, the prediction holds a cautious credit of the gain over the lead time
(``engine.preheat.credit_gain``: slow up over ``gain_rise_min``, at once down), which shortens the
lead. Unwired, ``k_g`` 0 or a model without ``k_g``: the prediction is exactly the one without.
"""

from __future__ import annotations

import math
from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine import preheat as ph
from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

B, R, T, D = PortType.BOOL, PortType.REAL, PortType.TEXT, PortType.DATA

LANGS = ("en", "de")
UNITS: dict[str, float] = {"km": 1.0, "m": 0.001, "mi": 1.609344}


def _num(v: Any) -> float | None:
    if isinstance(v, bool) or not isinstance(v, int | float) or not math.isfinite(v):
        return None
    return float(v)


def _round(v: float | None, nd: int) -> float | None:
    return None if v is None else round(v, nd)


# ------------------------------------------------------------------------------------------ ETA


@register("ETA", "control", "ETA")
class Eta(Block):
    """Minutes until a phone arrives, from its distance to the home zone (the ``proximity``
    integration) and optionally its direction of travel."""

    handles_invalid = True
    inputs: ClassVar[dict[str, PortType]] = {"DIST": R, "APPROACH": B, "EN": B}
    input_defaults: ClassVar[dict[str, Any]] = {"EN": True}
    outputs: ClassVar[dict[str, PortType]] = {"ETA_MIN": R, "TOWARDS": B, "VALID": B, "SPEED": R}
    params: ClassVar[dict[str, Any]] = {
        "unit": "km",
        "speed_kmh": 40.0,
        "speed_min": 10.0,
        "speed_max": 100.0,
        "road_factor": 1.3,
        "stale_min": 10.0,
        "measure_min": 8.0,
        "towards_updates": 2,
        "arrived_km": 0.15,
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "DIST": {"min": 0},
        "ETA_MIN": {"unit": "min"},
        "SPEED": {"unit": "km/h"},
        "unit": {"options": list(UNITS)},
        "speed_kmh": {"unit": "km/h", "min": 5, "max": 200},
        "speed_min": {"unit": "km/h", "min": 1, "max": 100},
        "speed_max": {"unit": "km/h", "min": 10, "max": 300},
        "road_factor": {"min": 1, "max": 3},
        "stale_min": {"unit": "min", "min": 1, "max": 240},
        "measure_min": {"unit": "min", "min": 1, "max": 60},
        "towards_updates": {"min": 1, "max": 10},
        "arrived_km": {"unit": "km", "min": 0, "max": 5},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self._d: float | None = None  # last distance in km
        self._t: float | None = (
            None  # time of the last update (distance changed / direction changed)
        )
        self._app: bool | None = None  # last APPROACH value
        self._count = 0  # consecutive updates with a falling distance
        self._samples: list[tuple[float, float]] = []
        self._v: float | None = None  # smoothed approach speed (km/h, air line)

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        p = {**cls.params, **params}
        errors: list[str] = []
        if p.get("unit") not in UNITS:
            errors.append(f"unit: one of {', '.join(UNITS)}")
        for key, m in cls.meta.items():
            if key not in cls.params or "min" not in m:
                continue
            v = _num(p.get(key))
            lo, hi = m.get("min"), m.get("max")
            if v is None or (lo is not None and v < lo) or (hi is not None and v > hi):
                errors.append(f"{key}: a number from {lo} to {hi}")
        lo_v, hi_v = _num(p.get("speed_min")), _num(p.get("speed_max"))
        if lo_v is not None and hi_v is not None and lo_v > hi_v:
            errors.append("speed_min must not be above speed_max")
        return errors

    def _f(self, key: str) -> float:
        v = _num(self.p.get(key))
        return v if v is not None else float(type(self).params[key])

    def _reset(self) -> None:
        self._d = self._t = self._v = self._app = None
        self._count = 0
        self._samples = []

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = cal.wall(self.clock)
        dist = _num(inp.get("DIST")) if "DIST" in self.wired_inputs else None
        if inp.get("EN") is False:
            self._reset()
            return {"ETA_MIN": None, "TOWARDS": False, "VALID": False, "SPEED": None}
        if dist is None or dist < 0:
            return {"ETA_MIN": None, "TOWARDS": False, "VALID": False, "SPEED": self._v}
        d = dist * UNITS.get(str(self.p.get("unit")), 1.0)
        app = inp.get("APPROACH") is True if "APPROACH" in self.wired_inputs else None
        if app != self._app:
            self._app = app
            self._t = now  # a report of the phone, even without a new distance
        if self._d is None or abs(d - self._d) > 1e-6:
            self._update(now, d)
        t_last = self._t if self._t is not None else now
        stale_s = self._f("stale_min") * 60.0
        valid = now - t_last <= stale_s + 1e-6
        if valid:
            self.schedule(max(t_last + stale_s - now, 0.0) + 0.5)
        arrived = d <= self._f("arrived_km")
        if app is False:
            self._count = 0
            self._v = None
        towards = (
            valid
            and not arrived
            and app is not False
            and self._count >= int(self._f("towards_updates"))
        )
        eta: float | None = None
        speed = self._v
        if valid:
            if arrived:
                eta = 0.0
            elif self._v is not None:
                v = min(max(self._v, self._f("speed_min")), self._f("speed_max"))
                speed = v
                eta = d / v * 60.0
            else:
                speed = self._f("speed_kmh")
                eta = d * self._f("road_factor") / speed * 60.0
        return {
            "ETA_MIN": _round(eta, 1),
            "TOWARDS": towards,
            "VALID": valid,
            "SPEED": _round(speed, 1),
        }

    def _update(self, now: float, d: float) -> None:
        """A new distance: count falling updates and measure the approach speed."""
        if self._d is not None:
            self._count = self._count + 1 if d < self._d else 0
        self._d, self._t = d, now
        if self._count == 0:
            self._v = None
            self._samples = []
        self._samples.append((now, d))
        horizon = now - self._f("measure_min") * 60.0
        self._samples = [s for s in self._samples if s[0] >= horizon]
        if len(self._samples) >= 2:
            (t0, d0), (t1, d1) = self._samples[0], self._samples[-1]
            if t1 - t0 >= 60.0 and d0 > d1:
                v = (d0 - d1) / ((t1 - t0) / 3600.0)
                self._v = v if self._v is None else 0.5 * self._v + 0.5 * v


# ------------------------------------------------------------------------------------- PREHEAT

TEXTS: dict[str, dict[str, str]] = {
    "en": {
        "off": "Preheat off (EN)",
        "window": "Paused: window open",
        "hand": "Paused: manual change",
        "lock": "Paused: step test",
        "wait_in": "Waiting for room temperature and setpoint",
        "nobody": "Nobody expected, no preheat",
        "holiday": "Holiday mode: no preheat for the program",
        "warm": "Room already warm enough",
        "prog_on": "Comfort program active",
        "plan_model": "Preheat from {start} for {arr} (forecast {lead} min, model)",
        "plan_fb": "Preheat from {start} for {arr} (fallback {rate} min/K)",
        "run_prog": "Preheating for {arr} (program, {how})",
        "run_eta": "Preheating: arrival in {min} min (phone ETA)",
        "tight": "Tight: ETA {eta} min, lead {lead} min",
        "unreach": "Target not reachable (outdoor temperature too low)",
        "model": "model",
        "fallback": "fallback",
        "early": "Reached {n} min early",
        "late": "Not reached in time, lead increased",
        "on_time": "Reached on time",
    },
    "de": {
        "off": "Vorheizen aus (EN)",
        "window": "Pausiert: Fenster offen",
        "hand": "Pausiert: Handeingriff",
        "lock": "Pausiert: Sprungtest",
        "wait_in": "Warte auf Raumtemperatur und Sollwert",
        "nobody": "Niemand erwartet, kein Vorheizen",
        "holiday": "Urlaubsmodus: kein Vorheizen für das Programm",
        "warm": "Raum schon warm genug",
        "prog_on": "Komfortprogramm aktiv",
        "plan_model": "Vorheizen ab {start} für {arr} (Prognose {lead} min, Modell)",
        "plan_fb": "Vorheizen ab {start} für {arr} (Notwert {rate} min/K)",
        "run_prog": "Vorheizen für {arr} (Programm, {how})",
        "run_eta": "Vorheizen: Ankunft in {min} min (Telefon)",
        "tight": "Knapp: Ankunft in {eta} min, Vorlauf {lead} min",
        "unreach": "Ziel nicht erreichbar (Außentemperatur zu niedrig)",
        "model": "Modell",
        "fallback": "Notwert",
        "early": "{n} min zu früh erreicht",
        "late": "Nicht rechtzeitig erreicht, Vorlauf verlängert",
        "on_time": "Pünktlich erreicht",
    },
}

#: how long the note about the last run stays in WHY after the run (s)
NOTE_S = 1800.0
#: a run that starts this much later than planned counts as tight (not learned from) (s)
TIGHT_S = 120.0
#: a program run that is still on this long after its arrival without the program being on is
#: stale (the program was edited or emptied) and is dropped (s)
PROG_HOLD_S = 300.0
#: outdoor temperature change that makes a run unusable for learning (K)
LEARN_OUT_K = 5.0
#: change of the room rise credited to the internal gain that makes a run unusable for learning (K)
LEARN_GAIN_K = 0.5


def _hm(ts: float) -> str:
    t = cal.local(ts)
    return f"{t.hour:02d}:{t.minute:02d}"


@register("PREHEAT", "control", "PRE")
class Preheat(Block):
    """Optimum start: Q is the comfort program with its rising edge brought forward by the lead
    time the room needs (model of THERMAL_ID, else min/K), or by a phone ETA."""

    retain = True
    handles_invalid = True
    inputs: ClassVar[dict[str, PortType]] = {
        "T_ROOM": R,
        "COMFORT_SP": R,
        "MODEL": D,
        "T_OUT": R,
        "T_OUT_FC": R,
        "SUN_FC": R,
        "GAIN": R,
        "ETA_MIN": R,
        "TOWARDS": B,
        "HOME": B,
        "HOLIDAY": B,
        "WINDOW": B,
        "HAND": B,
        "LOCK": B,
        "EN": B,
    }
    input_defaults: ClassVar[dict[str, Any]] = {
        "TOWARDS": False,
        "HOME": True,
        "HOLIDAY": False,
        "WINDOW": False,
        "HAND": False,
        "LOCK": False,
        "EN": True,
    }
    outputs: ClassVar[dict[str, PortType]] = {
        "Q": B,
        "PRE": B,
        "LEAD_MIN": R,
        "START_IN_MIN": R,
        "FACTOR": R,
        "OK": B,
        "WHY": T,
        "STATUS": D,
    }
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"in": ("MODEL",), "out": ("STATUS",)}
    params: ClassVar[dict[str, Any]] = {
        "PROGRAM": "Mo-Fr 06:30=1; Mo-Fr 22:00=0; Sa-So 08:00=1; Sa-So 23:00=0",
        "max_lead_h": 2.0,
        "margin_pct": 15.0,
        "margin_min": 5.0,
        "u_max": 1.0,
        "kp": 0.0,
        "min_per_k_min": 20.0,
        "min_delta_k": 0.3,
        "tol_k": 0.2,
        "overshoot_k": 0.3,
        "sched_when_home": True,
        "eta_use": True,
        "eta_max_h": 1.5,
        "eta_buffer_min": 5.0,
        "eta_hold_min": 30.0,
        "learn": True,
        "learn_alpha": 0.3,
        "factor_min": 0.6,
        "factor_max": 2.0,
        "sim_step_min": 5.0,
        "gain_rise_min": 30.0,
        "lang": "en",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **{p: {"unit": "°C"} for p in ("T_ROOM", "COMFORT_SP", "T_OUT", "T_OUT_FC")},
        "SUN_FC": {"unit": "W/m²"},
        "GAIN": {"unit": "W", "min": 0},
        "ETA_MIN": {"unit": "min", "min": 0},
        "LEAD_MIN": {"unit": "min"},
        "START_IN_MIN": {"unit": "min"},
        "max_lead_h": {"unit": "h", "min": 0.1, "max": 12},
        "margin_pct": {"unit": "%", "min": 0, "max": 200},
        "margin_min": {"unit": "min", "min": 0, "max": 180},
        "u_max": {"min": 0.05, "max": 1},
        "kp": {"unit": "%/K", "min": 0, "max": 100},
        "min_per_k_min": {"unit": "min/K", "min": 1, "max": 600},
        "min_delta_k": {"unit": "K", "min": 0, "max": 5},
        "tol_k": {"unit": "K", "min": 0, "max": 2},
        "overshoot_k": {"unit": "K", "min": 0, "max": 3},
        "eta_max_h": {"unit": "h", "min": 0.1, "max": 12},
        "eta_buffer_min": {"unit": "min", "min": 0, "max": 120},
        "eta_hold_min": {"unit": "min", "min": 0, "max": 240},
        "learn_alpha": {"min": 0.01, "max": 1},
        "factor_min": {"min": 0.1, "max": 1},
        "factor_max": {"min": 1, "max": 10},
        "sim_step_min": {"unit": "min", "min": 1, "max": 30},
        "gain_rise_min": {"unit": "min", "min": 0, "max": 240},
        "lang": {"options": list(LANGS)},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        # --- retained --------------------------------------------------------------------
        self.factor = 1.0
        self.runs = 0
        self.last_run: dict[str, Any] = {}
        self.pre = False
        self.arrival = 0.0
        self.src = ""
        self.t_start = 0.0
        self.pred_min = 0.0  # predicted heating time without margin and factor (min)
        self.sp0 = 0.0
        self.tout0: float | None = None
        self.dirty = False
        #: room rise credited to the internal gain when the run started (K)
        self.gain0_k = 0.0
        self.reached: float | None = None
        #: rising edge of the program that was preheated (or skipped by overshoot): not again
        self.done_prog = 0.0
        #: an ETA run may start; false after one until TOWARDS was false (or somebody is home)
        self.eta_armed = True
        # --- not retained ----------------------------------------------------------------
        self._ok = False
        self._lead_eff: float | None = None
        self._note: tuple[str, float, dict[str, Any]] | None = None
        #: credited internal heat gain (W) and when it was updated; starts at 0 (cautious)
        self._gain_w = 0.0
        self._gain_ts: float | None = None
        self._gain_k = 0.0  # room rise the last lead time counted on (K)

    # ---------------------------------------------------------------------------- params

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        p = {**cls.params, **params}
        errors: list[str] = []
        for key, m in cls.meta.items():
            if key not in cls.params or "min" not in m and "max" not in m:
                continue
            v = _num(p.get(key))
            lo, hi = m.get("min"), m.get("max")
            if v is None or (lo is not None and v < lo) or (hi is not None and v > hi):
                errors.append(f"{key}: a number from {lo} to {hi}")
        try:
            cal.parse_program(str(p.get("PROGRAM") or ""))
        except ValueError as err:
            errors.append(f"PROGRAM: {err}")
        if p.get("lang") not in LANGS:
            errors.append(f"lang: one of {', '.join(LANGS)}")
        fmin, fmax = _num(p.get("factor_min")), _num(p.get("factor_max"))
        if fmin is not None and fmax is not None and fmin > fmax:
            errors.append("factor_min must not be above factor_max")
        return errors

    def _f(self, key: str) -> float:
        v = _num(self.p.get(key))
        return v if v is not None else float(type(self).params[key])

    def _flag(self, key: str) -> bool:
        return self.p.get(key) is not False

    def _tx(self, key: str, **kw: Any) -> str:
        lang = self.p.get("lang") if self.p.get("lang") in TEXTS else "en"
        return TEXTS[str(lang)][key].format(**kw)

    # ---------------------------------------------------------------------------- lead time

    def _lead(self, inp: Inputs, t_room: float, sp: float) -> tuple[float, float, bool, bool]:
        """``(raw min without factor, effective min, model used, reachable)``."""
        wired = self.wired_inputs
        delta = sp - t_room
        max_min = self._f("max_lead_h") * 60.0
        b = ph.model_building(inp.get("MODEL")) if "MODEL" in wired else None
        gain_kw = self._gain_w / 1000.0 if b is not None and b.k_g > 0 else 0.0
        self._gain_k = b.k_g * gain_kw if b is not None else 0.0
        if delta < self._f("min_delta_k"):
            return 0.0, 0.0, False, True
        t_out = None
        for port in ("T_OUT_FC", "T_OUT"):
            if port in wired and t_out is None:
                t_out = _num(inp.get(port))
        model = b is not None and t_out is not None
        reachable = True
        if b is not None and t_out is not None:
            sun = (_num(inp.get("SUN_FC")) if "SUN_FC" in wired else None) or 0.0
            lead = ph.lead_hours(
                b,
                t_room,
                sp,
                t_out,
                sun,
                u_max=self._f("u_max"),
                kp_pct_k=self._f("kp"),
                tol_k=self._f("tol_k"),
                max_h=self._f("max_lead_h"),
                step_min=self._f("sim_step_min"),
                gain_kw=gain_kw,
            )
            raw = lead.hours * 60.0
            reachable = lead.reachable
        else:
            raw = ph.lead_from_rate(self._f("min_per_k_min"), delta) * 60.0
        if not reachable:
            return raw, max_min, model, False
        eff = raw * self.factor * (1.0 + self._f("margin_pct") / 100.0) + self._f("margin_min")
        return raw, min(eff, max_min), model, True

    # ---------------------------------------------------------------------------- run

    def _finish(self, now: float, reason: str) -> None:
        """End of a run: learn from it (clean runs only), block a restart for this arrival.
        ``reason`` is ``arrival`` (the run's own source arrived), ``warm`` (overshoot) or
        ``other`` (the run was ended by something else, e.g. a program edge during an ETA run or a
        stale program run): only ``arrival`` counts a missed target."""
        key = None
        if self._flag("learn") and not self.dirty and self.pred_min >= 1.0:
            lo, hi = self._f("factor_min"), self._f("factor_max")
            if self.reached is not None:
                took = (self.reached - self.t_start) / 60.0
                r = took / self.pred_min
                a = self._f("learn_alpha")
                new = min(max((1.0 - a) * self.factor + a * r, lo), hi)
                early = (self.arrival - self.reached) / 60.0
                if early >= 1.0:
                    key = "early"
                elif early <= -1.0:
                    key = "late"
                else:
                    key = "on_time"
                self.factor = new
                self.runs += 1
                self.last_run = {"t": now, "took_min": round(took, 1), "r": round(r, 2)}
                self._note = (key, now + NOTE_S, {"n": max(round(early), 1)})
            elif reason == "arrival":
                self.factor = min(self.factor * 1.1, hi)
                self.last_run = {"t": now, "missed": True}
                self._note = ("late", now + NOTE_S, {})
        if self.src == "prog":
            self.done_prog = self.arrival
        else:
            self.eta_armed = False
        self.pre = False
        self.reached = None

    def _abort(self) -> None:
        """Paused / disabled: the run is dropped without learning, it may start again."""
        self.pre = False
        self.reached = None

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = cal.wall(self.clock)
        wired = self.wired_inputs
        try:
            points = cal.parse_program(str(self.p.get("PROGRAM") or ""))
        except ValueError:
            points = []
        pv, rise = ph.program_state(points, now)
        prog_on = bool(pv)
        wake: list[float] = [3600.0]
        nxt = ph.next_change(points, now)
        if nxt is not None:
            wake.append(nxt - now)

        def out(why: str, lead: float | None = None, start_in: float | None = None) -> Outputs:
            self._lead_eff = lead
            self.schedule(max(min(wake), 1.0) + 0.001)
            return {
                "Q": prog_on or self.pre,
                "PRE": self.pre,
                "LEAD_MIN": _round(lead, 1),
                "START_IN_MIN": _round(start_in, 1),
                "FACTOR": round(self.factor, 3),
                "OK": self._ok,
                "WHY": why,
                "STATUS": self._status(now, why, lead, start_in),
            }

        if "GAIN" in wired:
            since = 0.0 if self._gain_ts is None else max(now - self._gain_ts, 0.0)
            self._gain_w = ph.credit_gain(
                self._gain_w, _num(inp.get("GAIN")), since, self._f("gain_rise_min")
            )
            self._gain_ts = now

        if inp.get("EN") is False:
            self._abort()
            return out(self._tx("off"))
        paused = next(
            (
                k
                for k, port in (("window", "WINDOW"), ("hand", "HAND"), ("lock", "LOCK"))
                if inp.get(port) is True
            ),
            None,
        )
        if paused is not None:
            if self.pre:
                self._abort()
            return out(self._tx(paused))

        t_room = _num(inp.get("T_ROOM")) if "T_ROOM" in wired else None
        sp = _num(inp.get("COMFORT_SP")) if "COMFORT_SP" in wired else None
        if t_room is None or sp is None:
            ended = self._run_over(prog_on, now) if self.pre else None
            if ended is not None:
                self._finish(now, ended)
            return out(self._tx("wait_in"), self._lead_eff)

        raw, eff, model, reachable = self._lead(inp, t_room, sp)
        self._ok = model
        home = inp.get("HOME") is not False
        holiday = inp.get("HOLIDAY") is True

        if self.pre:
            if self.reached is None and t_room >= sp - self._f("tol_k"):
                self.reached = now
            if abs(sp - self.sp0) > 0.05:
                self.dirty = True
            t_out = _num(inp.get("T_OUT")) if "T_OUT" in wired else None
            if (
                t_out is not None
                and self.tout0 is not None
                and abs(t_out - self.tout0) > LEARN_OUT_K
            ):
                self.dirty = True
            if abs(self._gain_k - self.gain0_k) > LEARN_GAIN_K:
                self.dirty = True
            ended = self._run_over(prog_on, now)
            if ended is not None:
                self._finish(now, ended)
            elif t_room >= sp + self._f("overshoot_k"):
                self._finish(now, "warm")
            elif self.src == "prog" and (rise is None or abs(rise - self.arrival) > 1.0):
                self._abort()  # the program was edited: drop the latch, the start is re-planned
        if self.pre:
            if self.src == "eta":
                wake.append(self.arrival + self._f("eta_hold_min") * 60.0 - now)
            else:
                wake.append(self.arrival - now)
            eta_left = max(round((self.arrival - now) / 60.0), 0)
            if self.src == "eta":
                why = self._tx("run_eta", min=eta_left)
            else:
                why = self._tx(
                    "run_prog",
                    arr=_hm(self.arrival),
                    how=self._tx("model" if model else "fallback"),
                )
            return out(why, eff, 0.0)

        # not preheating: find the arrival
        if not self.eta_armed and (inp.get("TOWARDS") is not True or home):
            self.eta_armed = True
        arrival: float | None = None
        src = ""
        if not prog_on:
            if rise is not None and not holiday and (self._flag("sched_when_home") or not home):
                if abs(rise - self.done_prog) > 1.0:
                    arrival, src = rise, "prog"
            eta_min = _num(inp.get("ETA_MIN")) if "ETA_MIN" in wired else None
            if (
                self._flag("eta_use")
                and not home
                and inp.get("TOWARDS") is True
                and eta_min is not None
                and eta_min <= self._f("eta_max_h") * 60.0
                and self.eta_armed
            ):
                t_eta = now + (eta_min + self._f("eta_buffer_min")) * 60.0
                if arrival is None or t_eta < arrival:
                    arrival, src = t_eta, "eta"
        note = self._note_text(now)
        if arrival is None:
            if note:
                return out(note, eff)
            if prog_on:
                return out(self._tx("prog_on"), eff)
            if sp - t_room < self._f("min_delta_k"):
                return out(self._tx("warm"), eff)
            return out(self._tx("holiday" if holiday and rise is not None else "nobody"), eff)
        if eff <= 0.0:
            return out(note or self._tx("warm"), 0.0, None)
        start_ts = arrival - eff * 60.0
        if now + 0.5 >= start_ts:
            tight = now - start_ts > TIGHT_S
            self.pre, self.arrival, self.src = True, arrival, src
            self.t_start, self.pred_min = now, raw
            self.sp0 = sp
            self.tout0 = _num(inp.get("T_OUT")) if "T_OUT" in wired else None
            self.dirty, self.reached = tight, None
            self.gain0_k = self._gain_k
            wake.append(arrival - now if src == "prog" else 60.0)
            if src == "eta":
                why = (
                    self._tx(
                        "tight",
                        eta=round((arrival - now) / 60.0 - self._f("eta_buffer_min")),
                        lead=round(eff),
                    )
                    if tight
                    else self._tx("run_eta", min=max(round((arrival - now) / 60.0), 0))
                )
            else:
                why = self._tx(
                    "run_prog", arr=_hm(arrival), how=self._tx("model" if model else "fallback")
                )
            return out(why, eff, 0.0)
        wake.append(start_ts - now)
        wake.append(300.0)
        if not reachable:
            why = self._tx("unreach")
        elif model:
            why = self._tx("plan_model", start=_hm(start_ts), arr=_hm(arrival), lead=round(eff))
        else:
            why = self._tx(
                "plan_fb",
                start=_hm(start_ts),
                arr=_hm(arrival),
                rate=round(self._f("min_per_k_min")),
            )
        return out(why, eff, (start_ts - now) / 60.0)

    def _run_over(self, prog_on: bool, now: float) -> str | None:
        """Why the run is over: ``arrival`` (own source arrived), ``other`` or ``None``."""
        if self.src == "prog":
            if prog_on:
                return "arrival"
            return "other" if now >= self.arrival + PROG_HOLD_S else None
        if now >= self.arrival + self._f("eta_hold_min") * 60.0:
            return "arrival"
        return "other" if prog_on else None

    def _note_text(self, now: float) -> str | None:
        if self._note is None or now >= self._note[1]:
            return None
        key, _until, kw = self._note
        return self._tx(key, **kw)

    def _status(
        self, now: float, why: str, lead: float | None, start_in: float | None
    ) -> dict[str, Any]:
        return {
            "state": "pre" if self.pre else "idle",
            "source": self.src if self.pre else None,
            "arrival": self.arrival if self.pre else None,
            "model": self._ok,
            "gain_w": round(self._gain_w) if self._gain_k > 0 else None,
            "lead_min": _round(lead, 1),
            "start_in_min": _round(start_in, 1),
            "factor": round(self.factor, 3),
            "runs": self.runs,
            "last_run": dict(self.last_run),
            "why": why,
        }

    # ---------------------------------------------------------------------------- retain

    def get_state(self) -> Any:
        return {
            "factor": self.factor,
            "runs": self.runs,
            "last_run": dict(self.last_run),
            "pre": self.pre,
            "arrival": self.arrival,
            "src": self.src,
            "t_start": self.t_start,
            "pred_min": self.pred_min,
            "sp0": self.sp0,
            "tout0": self.tout0,
            "dirty": self.dirty,
            "gain0_k": self.gain0_k,
            "reached": self.reached,
            "done_prog": self.done_prog,
            "eta_armed": self.eta_armed,
        }

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        f = _num(state.get("factor"))
        if f is not None:
            self.factor = min(max(f, self._f("factor_min")), self._f("factor_max"))
        runs = state.get("runs")
        self.runs = runs if isinstance(runs, int) and not isinstance(runs, bool) else 0
        lr = state.get("last_run")
        self.last_run = lr if isinstance(lr, dict) else {}
        for key in ("arrival", "t_start", "pred_min", "sp0", "done_prog", "gain0_k"):
            v = _num(state.get(key))
            if v is not None:
                setattr(self, key, v)
        self.tout0 = _num(state.get("tout0"))
        self.reached = _num(state.get("reached"))
        src = state.get("src")
        self.src = src if src in ("prog", "eta") else ""
        self.eta_armed = state.get("eta_armed") is not False
        self.dirty = state.get("dirty") is True
        self.pre = state.get("pre") is True and self.src != "" and self.arrival > 0
