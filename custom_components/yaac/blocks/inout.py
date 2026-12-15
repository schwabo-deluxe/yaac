"""Constants and abstract IN/OUT blocks (HA binding lives in ha_io)."""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine import calendar as cal
from ..engine.io import is_event_entity
from ..engine.series import (
    ANGLE_FIELDS,
    FORECAST_FIELDS,
    FUNCTIONS,
    HOUR,
    SERIES_ATTRIBUTES,
    SOLAR_FIELDS,
    UNTIL,
    aggregate,
    ahead_hours,
    forecast_request,
)
from ..engine.types import PortType, Value, coerce
from .base import Block, Inputs, Outputs, register

R = PortType.REAL
B = PortType.BOOL


def _hour(v: Any) -> float | None:
    """One hourly value of a forecast list: a number, or ``None`` for an hour without data."""
    return None if v is None else float(v)


@register("CONST", "io", "K")
class Const(Block):
    pure = True

    outputs = {"OUT": R}
    params = {"value": 0.0}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": coerce(R, self.p["value"])}


@register("CONST_BOOL", "io", "K")
class ConstBool(Block):
    pure = True

    outputs = {"OUT": B}
    params = {"value": False}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": bool(self.p["value"])}


@register("CONST_DATA", "io", "K")
class ConstData(Block):
    """DATA constant: a dict or list (entered as JSON or YAML in the editor)."""

    pure = True

    outputs = {"OUT": PortType.DATA}
    params: ClassVar[dict[str, Any]] = {"value": {}}
    meta = {"value": {"kind": "json", "desc": "JSON or YAML value"}}

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        value = params.get("value")
        if not isinstance(value, dict | list):
            return ["value: must be a dict or a list"]
        try:
            coerce(PortType.DATA, value)
        except (TypeError, ValueError) as err:
            return [f"value: {err}"]
        return []

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": coerce(PortType.DATA, self.p["value"])}


class _In(Block):
    """External input; the runtime sets ``value`` (None = invalid/unavailable).

    Pulse catching (``latch``, set by the runtime for BOOL inputs of a cycle-mode plan): a cycle
    plan samples its inputs only at the next cycle, so a value that changes and changes back in
    between would be lost. With ``latch`` the first change since the last sample is held and
    shown at the next execution, the current value (``value``) at the one after; every change
    is seen for at least one execution, delayed by at most one more cycle."""

    handles_invalid = True
    params = {"entity_id": "", "attribute": ""}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: the current (newest) value
        self.value: Value = None
        #: pulse catching on (runtime: BOOL input in a cycle-mode plan)
        self.latch = False
        #: the value the last execution showed
        self._shown: Value = None
        #: a change since the last execution waits to be shown (``_held``)
        self._holding = False
        self._held: Value = None

    def accept(self, value: Any) -> None:
        """Take an external value (from HA) before the next execution."""
        self.value = coerce(type(self).outputs["OUT"], value)
        if self.latch and not self._holding and self.value != self._shown:
            self._holding, self._held = True, self.value

    def _sample(self) -> Value:
        """The value this execution shows: the held first change, else the current value. A
        current value that differs from it is held for the next execution."""
        out = self._held if self._holding else self.value
        self._shown = out
        self._holding = self.latch and self.value != out
        self._held = self.value
        return out

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": self._sample()}


#: ``unavail`` of an entity input: ``invalid`` = an unreadable state gives an invalid value
#: (default), ``hold`` = the last valid value is kept
UNAVAIL_MODES = ("invalid", "hold")


class _EntityIn(_In):
    """Entity input with an optional data check: with ``stale_min`` > 0 the output ``VALID``
    tells whether the entity delivers: false while it is unavailable or has not reported for
    ``stale_min`` minutes (an unchanged report counts too). OUT keeps the last value.
    In backtest/simulation only unavailable counts (the history has no reports)."""

    params: ClassVar[dict[str, Any]] = {**_In.params, "stale_min": 0.0, "unavail": "invalid"}
    optional_outputs: ClassVar[dict[str, str]] = {"VALID": "stale_min"}
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "unavail": {
            "options": list(UNAVAIL_MODES),
            "desc": "unreadable state (unavailable, unknown, other text): invalid = OUT invalid, "
            "hold = keep the last valid value",
        },
        "stale_min": {
            "unit": "min",
            "min": 0,
            "desc": "VALID false after this long without a report, 0 = no VALID output",
        },
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: clock time of the last report (``None``: not yet known, counts as now)
        self.seen: float | None = None

    def _now(self) -> float:
        return float(self.clock.now()) if self.clock is not None else 0.0

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        mode = params.get("unavail", "invalid")
        if mode not in UNAVAIL_MODES:
            return [f"unavail: must be one of {', '.join(UNAVAIL_MODES)}"]
        return []

    def holds(self, value: Any) -> bool:
        """True when ``unavail`` is hold, ``value`` is unreadable and a valid value is known:
        the unreadable value is ignored (the last valid one stays, no report is counted, so
        ``stale_min`` still runs; after a restart the first valid value is awaited)."""
        return (
            self.p.get("unavail") == "hold"
            and self.value is not None
            and coerce(type(self).outputs["OUT"], value) is None
        )

    def accept(self, value: Any) -> None:
        if self.holds(value):
            return
        super().accept(value)
        self.seen = self._now()

    def reported(self, age: float | None) -> None:
        """The entity last reported ``age`` seconds ago (plan start; None = unknown = now)."""
        self.seen = self._now() - max(float(age or 0.0), 0.0)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        if "VALID" not in self.out_ports:
            return {"OUT": self._sample()}
        return {"OUT": self._sample(), "VALID": self._valid()}

    def _valid(self) -> bool:
        if self.value is None:
            return False
        limit = float(self.p.get("stale_min") or 0) * 60
        if limit <= 0 or self.policy.sandbox:
            return True
        if self.seen is None:
            self.seen = self._now()
        left = self.seen + limit - self._now()
        if left <= 0:
            return False
        self.schedule(left)
        return True


@register("IN_REAL", "io", "IN")
class InReal(_EntityIn):
    outputs = {"OUT": R, "VALID": B}


@register("IN_LIGHT", "io", "IN")
class InLight(_EntityIn):
    """The state of a ``light.*`` as one bundle at OUT: ``on``, ``bri`` (%), ``mode`` and the
    colour of the active mode (``ct`` K, ``hs``, ``rgb``); see ``engine.io.light_data``. The
    ``STATE`` input of ``LIGHT_CTRL`` takes it to restore the lamp after a presence override."""

    outputs = {"OUT": PortType.DATA, "VALID": B}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"out": ("OUT",)}
    params: ClassVar[dict[str, Any]] = {"entity_id": "", "stale_min": 0.0, "unavail": "invalid"}
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        **_EntityIn.meta,
        "entity_id": {"kind": "entity", "domains": ["light"], "desc": "light entity"},
    }


#: how long an IN_BOOL on a button or event entity stays true per press (s)
PULSE_S = 1.0


@register("IN_BOOL", "io", "IN")
class InBool(_EntityIn):
    """On a button or event entity (``input_button.*``, ``button.*``, ``event.*``) each new
    press/event is a pulse: true for ``PULSE_S``, then false (also a hand value true in a
    simulation)."""

    outputs = {"OUT": B, "VALID": B}
    params = {**_EntityIn.params, "match": ""}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: clock time the running pulse ends (None: no pulse)
        self.pulse_until: float | None = None

    def accept(self, value: Any) -> None:
        if self.holds(value):
            return
        super().accept(value)
        if self.value is True and is_event_entity(str(self.p.get("entity_id") or "")):
            self.pulse_until = self._now() + PULSE_S

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        out = super().execute(inp, dt)
        if self.pulse_until is not None:
            left = self.pulse_until - self._now()
            if left > 0:
                self.schedule(left)
            else:
                self.value, self.pulse_until = False, None
                out["OUT"] = False
        return out


class _Fetched(_In):
    """Input whose value the manager fetches periodically (FORECAST, PRICES) instead of
    reading an entity state; ``accept`` takes the fetch result (``None`` = the fetch failed)."""

    def sim_value(self, value: Any) -> Any:
        """A simulation value (hand-set number, signal point or fetched data) as ``accept``
        takes it; ValueError when it does not fit."""
        return value


@register("FORECAST", "io", "FC")
class Forecast(_Fetched):
    """Mean/median/min/max of hourly values: ``hours_back`` from history plus
    ``hours_ahead`` from the hourly weather forecast. The manager fetches the values every
    ``refresh_min`` minutes; ``None`` (fetch failed, or the source has not reported for
    ``max_age_min`` minutes) -> VALID false, outputs hold.

    OUT includes the solar correction, BASE is the same aggregate without it and
    SUN = OUT - BASE (the solar offset in K, 0 without ``solar_factor``).
    SERIES is the forecast part as a compact hourly series ``{"t0", "step": 3600, "v"}``
    (t0 = start of the hour of the fetch, solar-corrected, history left out).
    The input is a list of values or ``(values, offsets[, past])`` (``past``: number of
    leading history values; missing: all but the last ``hours_ahead``)."""

    outputs = {"OUT": R, "BASE": R, "SUN": R, "N": R, "VALID": B, "SERIES": PortType.DATA}
    params = {
        "entity_id": "",
        "field": "temperature",
        "history_entity": "",
        "hours_back": 24.0,
        "hours_ahead": 24.0,
        "function": "mean",
        "refresh_min": 60.0,
        "solar_field": "sun_irradiance",
        "solar_factor": 0.0,
        "attribute": "",
        "more_entities": "",
        "max_age_min": 0.0,
        "until": "",
    }
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        "entity_id": {
            "kind": "entity",
            "filter": "forecast",
            "desc": "weather entity or forecast sensor",
        },
        "field": {
            "suggest": list(FORECAST_FIELDS),
            "desc": "forecast field (weather entities only)",
        },
        "history_entity": {
            "kind": "entity",
            "desc": "sensor for the past, empty = weather attribute",
        },
        "hours_back": {
            "unit": "h",
            "min": 0,
            "max": 168,
            "desc": "hours of history, 0 = none (both 0 = current value)",
        },
        "hours_ahead": {"unit": "h", "min": 0, "max": 168, "desc": "hours of forecast, 0 = none"},
        "function": {"options": list(FUNCTIONS), "desc": "aggregation"},
        "until": {"options": list(UNTIL), "desc": "midnight = forecast only up to local midnight"},
        "refresh_min": {"unit": "min", "min": 1, "desc": "fetch interval, on the clock"},
        "solar_field": {
            "suggest": list(SOLAR_FIELDS),
            "desc": "irradiance field (W/m²) of the forecast",
        },
        "solar_factor": {"unit": "K/(W/m²)", "desc": "irradiance correction, 0 = off"},
        "attribute": {
            "suggest": list(SERIES_ATTRIBUTES),
            "desc": "forecast attribute of a sensor, empty = auto",
        },
        "more_entities": {"desc": "further forecast sensors, comma-separated"},
        "max_age_min": {
            "unit": "min",
            "min": 0,
            "desc": "VALID false when the source has not reported for this long, 0 = off",
        },
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: hourly values; ``None`` = an hour without data (keeps the hour grid)
        self.values: list[float | None] | None = None
        self.offsets: list[float] = []
        #: number of leading history values in ``values``
        self.past: int = 0
        self.series: dict[str, Any] | None = None
        self.last: dict[str, float | None] = {"OUT": None, "BASE": None, "SUN": None}

    def accept(self, value: Any) -> None:
        offsets: Any = None
        past: Any = None
        if isinstance(value, tuple):
            value, offsets, *rest = value
            past = rest[0] if rest else None
        self.values = None if value is None else [_hour(v) for v in value]
        n = len(self.values or [])
        self.offsets = [float(o) for o in (offsets or [])][:n]
        self.offsets += [0.0] * (n - len(self.offsets))
        if self.values is not None:
            self.series = self._series(self.values, self.offsets, past)

    def sim_value(self, value: Any) -> Any:
        """One number is the only hourly value; a list of hourly numbers or
        ``(values, offsets[, past])``."""
        if value is None:
            return None
        if isinstance(value, int | float) and not isinstance(value, bool):
            return [float(value)]  # one hourly value: the aggregate is that value
        raw, offsets, *rest = value if isinstance(value, tuple) else (value, None)
        try:
            if not isinstance(raw, list) or not isinstance(offsets, list | None):
                raise TypeError("a list of hourly numbers needed")
            values = [_hour(v) for v in raw]
            past = int(rest[0]) if rest and rest[0] is not None else None
            if offsets is None and past is None:
                return values
            return (values, None if offsets is None else [float(o) for o in offsets], past)
        except (TypeError, ValueError) as err:
            raise ValueError(f"bad value {value!r} for FORECAST: {err}") from err

    def _series(
        self, values: list[float | None], offsets: list[float], past: int | None
    ) -> dict[str, Any] | None:
        """The forecast hours as a compact series from the current hour (``None`` for an hour
        without data); a single value without history information (a hand-set number) is held
        for all forecast hours."""
        ahead = max(int(float(self.p.get("hours_ahead") or 0)), 0)
        if ahead <= 0:
            return None
        now = cal.wall(self.clock)
        flat = past is None and len(values) == 1
        if past is None:
            past = max(len(values) - ahead, 0)
        part = [
            None if v is None else v + o for v, o in zip(values[past:], offsets[past:], strict=True)
        ]
        if flat:
            part = part * max(ahead_hours(forecast_request(self.p), now), 1)
        if all(v is None for v in part):
            return None
        return {
            "t0": now - now % HOUR,
            "step": int(HOUR),
            "v": [None if v is None else round(v, 3) for v in part],
        }

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        values = self.values or []
        function = str(self.p["function"])
        angle = str(self.p["field"]) in ANGLE_FIELDS
        base = aggregate(values, function, angle)
        if base is None:
            return {**self.last, "N": 0.0, "VALID": False, "SERIES": self.series}
        out = base
        if not angle and any(self.offsets):
            corrected = aggregate(
                [None if v is None else v + o for v, o in zip(values, self.offsets, strict=True)],
                function,
            )
            out = base if corrected is None else corrected
        self.last = {"OUT": out, "BASE": base, "SUN": out - base}
        n = sum(v is not None for v in values)
        return {**self.last, "N": float(n), "VALID": True, "SERIES": self.series}


class _Out(Block):
    """External output; the runtime reports changes of IN via ``on_output``."""

    handles_invalid = True
    is_output = True
    params: ClassVar[dict[str, Any]] = {
        "entity_id": "",
        "service": "",
        "fallback": None,
        "on_stop": None,
        "fallback_after_s": 0.0,
        "verify_s": 0.0,
        "repeat_s": 0.0,
    }
    #: SAFE (OUT_REAL / OUT_BOOL) is true: the value is a safety value (see ``OutputGate``)
    safe = False
    #: SAFE changed in the last run: the gate hears of it although IN did not change
    kick = False

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        safe = inp.get("SAFE") is True
        self.kick = safe != self.safe
        self.safe = safe
        return {}


@register("OUT_REAL", "io", "OUT")
class OutReal(_Out):
    inputs = {"IN": R, "SAFE": B}
    params = {**_Out.params, "deadband": 0.0, "min_interval_s": 0.0, "cover": "position"}
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        # only for cover.* (the editor hides it for other entities)
        "cover": {
            "options": ["position", "tilt", "move"],
            "entity_domains": ["cover"],
            "desc": "cover.*: position or slat tilt in %, or move: > 0 open, < 0 close, 0 stop",
        },
    }


@register("OUT_BOOL", "io", "OUT")
class OutBool(_Out):
    inputs = {"IN": B, "SAFE": B}


@register("OUT_DATA", "io", "OUT")
class OutData(_Out):
    """Calls a Home Assistant action with the DATA value (a dict) as its data, only on
    change; ``entity_id`` is the target (empty = none)."""

    inputs = {"IN": PortType.DATA}
    params = {"entity_id": "", "service": "", "min_interval_s": 0.0}
    meta = {
        "service": {"desc": "action to call, e.g. light.turn_on"},
        "entity_id": {"kind": "entity", "desc": "target entity, empty = none"},
    }
    #: the last sent data survives restarts: a plan start sends only data that differs
    retain = True

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        #: ``{"to": "<entity>|<action>", "data": value}`` of the last call (set by the manager)
        self.sent: dict[str, Any] | None = None

    def target(self) -> str:
        return f"{self.p.get('entity_id', '')}|{self.p.get('service', '')}"

    def get_state(self) -> Any:
        return self.sent

    def set_state(self, state: Any) -> None:
        if isinstance(state, dict) and isinstance(state.get("to"), str) and "data" in state:
            try:
                self.sent = {"to": state["to"], "data": coerce(PortType.DATA, state["data"])}
            except (TypeError, ValueError):
                self.sent = None


# debug recording (engine/trace.py)
Forecast.debug_data = {"*": "summary"}
