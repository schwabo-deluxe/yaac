"""SETPOINT_LEARN: learns a room's setpoint offset from repeated manual changes. No homeassistant.

Manual change: the thermostat's target temperature (ACT) moves *away* from the setpoint YAAC
commands (SP, the value at the output block's input) by at least ``min_dev`` and stays there for
``hold_s``. YAAC's own writes move ACT towards SP and never count; a later change of SP (the
room plan's hand pause takes over ACT, a ramp, the window setback) neither confirms nor cancels
a change that has started. Its size is ACT minus SP at its start.

Day direction: the confirmed changes of a local day are summed (up 0.5, down 0.5, up 0.5 = up
0.5); a net below ``day_min`` is no change. A day counts for up or for down, never both; days
of the other direction do not cancel, but with ``n_days`` of ``window_days`` (5 of 7) both
directions cannot reach the count at the same time anyway. Days without a change in between
are allowed.

Question: as soon as ``n_days`` of the last ``window_days`` days (today included) went up, ASK_UP
turns on and QUESTION holds the text until YES or NO arrives. YES adds ``step`` to the learned
offset of the season (heating, or cooling with COOL true), limited to ±``max_ofs`` (no question
at the limit); NO keeps that question away for ``snooze_d`` days. Both forget the counted days.
Offsets, counted days, open question and snoozes survive a restart.
"""

from __future__ import annotations

import math
from datetime import date, datetime, time
from typing import Any, ClassVar

from ..engine.calendar import SITE, local, wall
from ..engine.types import PortType
from .base import Block, Inputs, Outputs, register

B, R, T = PortType.BOOL, PortType.REAL, PortType.TEXT

SEASONS = ("heat", "cool")
#: wake-up after local midnight, so days leaving the window are seen without an input change
_MIDNIGHT_PAD = 5.0
_EPS = 1e-6
#: most days kept (longest window)
MAX_WINDOW = 60


def _num(v: Any) -> float | None:
    if isinstance(v, bool) or not isinstance(v, int | float) or not math.isfinite(v):
        return None
    return float(v)


def _int(v: Any, default: int = 0) -> int:
    return v if isinstance(v, int) and not isinstance(v, bool) else default


@register("SETPOINT_LEARN", "control", "SP±")
class SetpointLearn(Block):
    """Learns a room's setpoint offset from manual changes on n of the last days."""

    handles_invalid = True
    retain = True
    inputs = {"ACT": R, "SP": R, "COOL": B, "EN": B, "YES": B, "NO": B}
    input_defaults = {"COOL": False, "EN": True, "YES": False, "NO": False}
    outputs = {
        "OFS": R,
        "OFS_HEAT": R,
        "OFS_COOL": R,
        "UP_DAYS": R,
        "DOWN_DAYS": R,
        "TODAY": R,
        "ASK_UP": B,
        "ASK_DOWN": B,
        "QUESTION": T,
    }
    optional_outputs = {"ASK_DOWN": "lower"}
    params: ClassVar[dict[str, Any]] = {
        "room": "",
        "n_days": 5,
        "window_days": 7,
        "step": 0.5,
        "min_dev": 0.3,
        "hold_s": 600.0,
        "day_min": 0.2,
        "max_ofs": 2.0,
        "snooze_d": 14,
        "lower": False,
        "ofs_heat": 0.0,
        "ofs_cool": 0.0,
        "question": "{room}: setpoint permanently {step} K?",
        "decimal": ".",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "n_days": {"min": 1, "max": MAX_WINDOW, "desc": "days with a change"},
        "window_days": {"unit": "d", "min": 1, "max": MAX_WINDOW, "desc": "of the last days"},
        "step": {"unit": "K", "min": 0.1, "max": 2, "desc": "added on YES"},
        "min_dev": {"unit": "K", "min": 0.1, "desc": "smallest manual change"},
        "hold_s": {"unit": "s", "min": 0, "desc": "change must stay this long"},
        "day_min": {"unit": "K", "min": 0, "desc": "smallest net change of a day"},
        "max_ofs": {"unit": "K", "min": 0, "max": 10, "desc": "limit of the learned offset"},
        "snooze_d": {"unit": "d", "min": 0, "max": 365, "desc": "no question after NO"},
        "lower": {"desc": "also learn lowering"},
        "ofs_heat": {"unit": "K", "desc": "set the heating offset (applied when changed)"},
        "ofs_cool": {"unit": "K", "desc": "set the cooling offset (applied when changed)"},
        "question": {"desc": "text of QUESTION: {room}, {step}"},
        "decimal": {"options": [".", ","], "desc": "decimal sign in QUESTION"},
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.ofs_heat = 0.0
        self.ofs_cool = 0.0
        #: param values last applied to the offsets (None: never)
        self.seen_heat: float | None = None
        self.seen_cool: float | None = None
        #: net manual change (K) per local day ordinal, of ``days_season``
        self.days: dict[int, float] = {}
        self.days_season = "heat"
        #: open question: +1 raise / −1 lower / 0 none, for ``pending_season``
        self.pending = 0
        self.pending_season = "heat"
        #: ``<season>_<up|down>`` → first day ordinal a question may come again
        self.snooze: dict[str, int] = {}
        # not retained: a change in progress
        self._last_act: float | None = None
        self._cand = 0
        self._cand_sp = 0.0
        self._cand_t = 0.0
        self._yes: bool | None = None
        self._no: bool | None = None

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        p = {**cls.params, **params}
        errors: list[str] = []
        for key in ("n_days", "window_days"):
            n = p.get(key)
            if not isinstance(n, int) or isinstance(n, bool) or not 1 <= n <= MAX_WINDOW:
                errors.append(f"{key} must be a whole number from 1 to {MAX_WINDOW}")
        if _int(p.get("n_days"), 1) > _int(p.get("window_days"), MAX_WINDOW):
            errors.append("n_days must not exceed window_days")
        for key in ("step", "min_dev", "hold_s", "day_min", "max_ofs", "ofs_heat", "ofs_cool"):
            if _num(p.get(key)) is None:
                errors.append(f"{key} must be a number")
        if (_num(p.get("step")) or 0.0) <= 0:
            errors.append("step must be > 0")
        if p.get("decimal") not in (".", ","):
            errors.append("decimal must be . or ,")
        return errors

    # -- helpers -------------------------------------------------------------
    def _f(self, key: str) -> float:
        v = _num(self.p.get(key))
        return v if v is not None else float(self.params[key])

    def _i(self, key: str) -> int:
        return min(max(_int(self.p.get(key), self.params[key]), 1), MAX_WINDOW)

    def _limit(self, v: float) -> float:
        m = abs(self._f("max_ofs"))
        return round(min(max(v, -m), m), 3)

    def _ofs(self, season: str) -> float:
        return self.ofs_cool if season == "cool" else self.ofs_heat

    def _set_ofs(self, season: str, v: float) -> None:
        if season == "cool":
            self.ofs_cool = self._limit(v)
        else:
            self.ofs_heat = self._limit(v)

    def _apply_params(self) -> None:
        """An offset param changed (or the first start): it becomes the learned offset."""
        for season in SEASONS:
            v = _num(self.p.get(f"ofs_{season}"))
            if v is None:
                continue
            if getattr(self, f"seen_{season}") != v:
                setattr(self, f"seen_{season}", v)
                self._set_ofs(season, v)

    @staticmethod
    def _day(ts: float) -> int:
        return local(ts).date().toordinal()

    def _next_midnight(self, ts: float) -> float:
        d = date.fromordinal(self._day(ts) + 1)
        return datetime.combine(d, time(0), tzinfo=SITE.tz).timestamp() + _MIDNIGHT_PAD

    def _question(self) -> str:
        if not self.pending:
            return ""
        step = self._f("step") * self.pending
        text = f"{step:+.1f}" if abs(step * 10 - round(step * 10)) < _EPS else f"{step:+.2f}"
        text = text.replace("-", "−")
        if self.p.get("decimal") == ",":
            text = text.replace(".", ",")
        tpl = str(self.p.get("question") or self.params["question"])
        room = str(self.p.get("room") or "").strip() or self.id
        return tpl.replace("{room}", room).replace("{step}", text)

    def _counts(self, today: int) -> tuple[int, int]:
        """Up and down days within the window."""
        first = today - self._i("window_days") + 1
        dmin = max(abs(self._f("day_min")), _EPS)
        up = sum(1 for d, v in self.days.items() if d >= first and v >= dmin - _EPS)
        down = sum(1 for d, v in self.days.items() if d >= first and v <= -dmin + _EPS)
        return up, down

    def _maybe_ask(self, season: str, today: int) -> None:
        if self.pending:
            return
        up, down = self._counts(today)
        n = self._i("n_days")
        for sign, count in ((1, up), (-1, down)):
            if count < n or (sign < 0 and not self.p.get("lower")):
                continue
            if today < self.snooze.get(f"{season}_{'up' if sign > 0 else 'down'}", 0):
                continue
            if abs(self._ofs(season) + sign * self._f("step")) > abs(self._f("max_ofs")) + _EPS:
                continue  # at the limit: nothing to ask
            self.pending, self.pending_season = sign, season
            return

    # -- run -----------------------------------------------------------------
    def execute(self, inp: Inputs, dt: float) -> Outputs:
        now = wall(self.clock)
        today = self._day(now)
        self._apply_params()
        season = "cool" if inp.get("COOL") else "heat"
        enabled = inp.get("EN") is not False and inp.get("EN") is not None

        # answers (rising edges; not at the plan start)
        yes, no = bool(inp.get("YES")), bool(inp.get("NO"))
        if self.pending and yes and self._yes is False:
            ps = self.pending_season
            self._set_ofs(ps, self._ofs(ps) + self.pending * self._f("step"))
            self.pending, self.days = 0, {}
        elif self.pending and no and self._no is False:
            key = f"{self.pending_season}_{'up' if self.pending > 0 else 'down'}"
            self.snooze[key] = today + max(_int(self.p.get("snooze_d"), 14), 0)
            self.pending, self.days = 0, {}
        self._yes, self._no = yes, no

        # another season starts counting from the beginning; old days leave the window
        if self.days_season != season:
            self.days, self.days_season, self._cand = {}, season, 0
        first = today - MAX_WINDOW + 1
        self.days = {d: v for d, v in self.days.items() if d >= first}

        # manual change detection
        act, sp = _num(inp.get("ACT")), _num(inp.get("SP"))
        min_dev = abs(self._f("min_dev"))
        if not enabled:
            self._cand = 0
        elif act is not None and sp is not None:
            last = self._last_act
            if self._cand and (act - self._cand_sp) * self._cand < min_dev - _EPS:
                self._cand = 0  # changed back
            if last is not None and abs(act - last) > _EPS and not self._cand:
                dev = act - sp
                if abs(dev) >= min_dev - _EPS and (act - last) * dev > 0:  # away from SP
                    self._cand = 1 if dev > 0 else -1
                    self._cand_sp, self._cand_t = sp, now
        if act is not None:
            self._last_act = act
        hold = max(self._f("hold_s"), 0.0)
        if self._cand and act is not None and now >= self._cand_t + hold - 1e-3:
            self.days[today] = round(self.days.get(today, 0.0) + act - self._cand_sp, 3)
            self._cand = 0
        self._maybe_ask(season, today)

        # wake-ups: confirmation of a change, local midnight
        wake = self._next_midnight(now) - now
        if self._cand:
            wake = min(wake, self._cand_t + hold - now)
        self.schedule(max(wake, 0.0))

        up, down = self._counts(today)
        out: Outputs = {
            "OFS": self._ofs(season),
            "OFS_HEAT": self.ofs_heat,
            "OFS_COOL": self.ofs_cool,
            "UP_DAYS": float(up),
            "DOWN_DAYS": float(down),
            "TODAY": self.days.get(today, 0.0),
            "ASK_UP": self.pending > 0,
            "QUESTION": self._question(),
        }
        if "ASK_DOWN" in self.out_ports:
            out["ASK_DOWN"] = self.pending < 0
        return out

    def get_state(self) -> Any:
        return {
            "ofs_heat": self.ofs_heat,
            "ofs_cool": self.ofs_cool,
            "seen_heat": self.seen_heat,
            "seen_cool": self.seen_cool,
            "days": {str(d): v for d, v in sorted(self.days.items())},
            "days_season": self.days_season,
            "pending": self.pending,
            "pending_season": self.pending_season,
            "snooze": dict(self.snooze),
        }

    def set_state(self, state: Any) -> None:
        if not isinstance(state, dict):
            return
        for key in ("ofs_heat", "ofs_cool"):
            v = _num(state.get(key))
            if v is not None:
                setattr(self, key, v)
        for key in ("seen_heat", "seen_cool"):
            setattr(self, key, _num(state.get(key)))
        days = state.get("days")
        self.days = {}
        if isinstance(days, dict):
            for k, v in days.items():
                n = _num(v)
                if str(k).isdigit() and n is not None:
                    self.days[int(k)] = n
        pending = _int(state.get("pending"))
        self.pending = 1 if pending > 0 else -1 if pending < 0 else 0
        for key in ("days_season", "pending_season"):
            v = state.get(key)
            setattr(self, key, v if v in SEASONS else "heat")
        snooze = state.get("snooze")
        self.snooze = (
            {str(k): v for k, v in snooze.items() if isinstance(v, int) and not isinstance(v, bool)}
            if isinstance(snooze, dict)
            else {}
        )
