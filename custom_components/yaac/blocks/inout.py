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
    outputs = {"OUT": R}
    params = {"value": 0.0}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": coerce(R, self.p["value"])}


@register("CONST_BOOL", "io", "K")
class ConstBool(Block):
    outputs = {"OUT": B}
    params = {"value": False}

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": bool(self.p["value"])}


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
    """Mean/min/max of hourly values: ``hours_back`` from history plus ``hours_ahead``
    from the hourly weather forecast. The manager fetches the values every
    ``refresh_min`` minutes; ``None`` (fetch failed) -> VALID false, OUT holds."""

    outputs = {"OUT": R, "N": R, "VALID": B}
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
        "refresh_min": {"unit": "min", "min": 1, "desc": "fetch interval"},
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
        self.last: float | None = None

    def accept(self, value: Any) -> None:
        self.values = None if value is None else [float(v) for v in value]

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        angle = str(self.p["field"]) in ANGLE_FIELDS
        res = aggregate(self.values or [], str(self.p["function"]), angle)
        if res is None:
            return {"OUT": self.last, "N": 0.0, "VALID": False}
        self.last = res
        return {"OUT": res, "N": float(len(self.values or [])), "VALID": True}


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
    params = {**_Out.params, "deadband": 0.0, "min_interval_s": 0.0}


@register("OUT_BOOL", "io", "OUT")
class OutBool(_Out):
    inputs = {"IN": B}
