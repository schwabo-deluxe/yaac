"""Constants and abstract IN/OUT blocks (HA binding lives in ha_io)."""

from __future__ import annotations

from typing import Any, ClassVar

from ..engine.series import (
    ANGLE_FIELDS,
    FORECAST_FIELDS,
    FUNCTIONS,
    SERIES_ATTRIBUTES,
    SOLAR_FIELDS,
    aggregate,
)
from ..engine.types import PortType, Value, coerce
from .base import Block, Inputs, Outputs, register

R = PortType.REAL
B = PortType.BOOL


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
    """External input; the runtime sets ``value`` (None = invalid/unavailable)."""

    handles_invalid = True
    params = {"entity_id": "", "attribute": ""}

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.value: Value = None

    def accept(self, value: Any) -> None:
        """Take an external value (from HA) before the next execution."""
        self.value = coerce(type(self).outputs["OUT"], value)

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": self.value}


@register("IN_REAL", "io", "IN")
class InReal(_In):
    outputs = {"OUT": R}


@register("IN_BOOL", "io", "IN")
class InBool(_In):
    outputs = {"OUT": B}
    params = {**_In.params, "match": ""}


@register("FORECAST", "io", "FC")
class Forecast(_In):
    """Mean/median/min/max of hourly values: ``hours_back`` from history plus
    ``hours_ahead`` from the hourly weather forecast. The manager fetches the values every
    ``refresh_min`` minutes; ``None`` (fetch failed) -> VALID false, outputs hold.

    OUT includes the solar correction, BASE is the same aggregate without it and
    SUN = OUT - BASE (the solar offset in K, 0 without ``solar_factor``).
    The input is a list of values or ``(values, offsets)``."""

    outputs = {"OUT": R, "BASE": R, "SUN": R, "N": R, "VALID": B}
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
    }

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, **kwargs)
        self.values: list[float] | None = None
        self.offsets: list[float] = []
        self.last: dict[str, float | None] = {"OUT": None, "BASE": None, "SUN": None}

    def accept(self, value: Any) -> None:
        offsets: Any = None
        if isinstance(value, tuple):
            value, offsets = value
        self.values = None if value is None else [float(v) for v in value]
        n = len(self.values or [])
        self.offsets = [float(o) for o in (offsets or [])][:n]
        self.offsets += [0.0] * (n - len(self.offsets))

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        values = self.values or []
        function = str(self.p["function"])
        angle = str(self.p["field"]) in ANGLE_FIELDS
        base = aggregate(values, function, angle)
        if base is None:
            return {**self.last, "N": 0.0, "VALID": False}
        out = base
        if not angle and any(self.offsets):
            corrected = aggregate(
                [v + o for v, o in zip(values, self.offsets, strict=True)], function
            )
            out = base if corrected is None else corrected
        self.last = {"OUT": out, "BASE": base, "SUN": out - base}
        return {**self.last, "N": float(len(values)), "VALID": True}


class _Out(Block):
    """External output; the runtime reports changes of IN via ``on_output``."""

    handles_invalid = True
    is_output = True
    params: ClassVar[dict[str, Any]] = {"entity_id": "", "service": "", "fallback": None}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {}


@register("OUT_REAL", "io", "OUT")
class OutReal(_Out):
    inputs = {"IN": R}
    params = {**_Out.params, "deadband": 0.0, "min_interval_s": 0.0, "cover": "position"}
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        # only for cover.* (the editor hides it for other entities)
        "cover": {
            "options": ["position", "tilt"],
            "entity_domains": ["cover"],
            "desc": "cover.*: position or slat tilt in %",
        },
    }


@register("OUT_BOOL", "io", "OUT")
class OutBool(_Out):
    inputs = {"IN": B}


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
