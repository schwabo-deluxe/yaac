"""Settings schemas of the Settings block ``CFG`` and of the blocks that read a ``CFG`` input.
Must not import homeassistant.

A schema (``kind``) lists fields in groups with their defaults, units, ranges or choices, and
optional presets. The Settings block outputs the effective values of one kind (default < preset <
explicit param); a consumer block resolves its settings as own param > ``CFG`` input > default.
The field type follows the default: bool = on/off, ``options`` = choice, str = text, else a number
(a ``None`` default = an optional number, empty allowed).
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from typing import Any

PRESET = "preset"
KIND = "kind"


@dataclass(frozen=True)
class Field:
    group: str
    default: Any
    unit: str = ""
    min: float | None = None
    max: float | None = None
    #: choice field: the allowed values (the default is one of them)
    options: tuple[str, ...] = ()


@dataclass(frozen=True)
class Schema:
    kind: str
    #: groups in the order of the dialog
    groups: tuple[str, ...]
    #: key -> field, dict order = dialog order
    fields: dict[str, Field]
    presets: dict[str, dict[str, Any]] = field(default_factory=dict)
    #: retired keys still accepted in stored plans: not in the dialog, no default; a value set
    #: on a Settings block stays in its output (only then), so a consumer can honour it
    legacy: dict[str, Field] = field(default_factory=dict)


SCHEMAS: dict[str, Schema] = {}


def _num(v: Any) -> bool:
    return isinstance(v, int | float) and not isinstance(v, bool) and math.isfinite(v)


def register_schema(schema: Schema) -> Schema:
    """Add a kind; ValueError on a duplicate kind, an unknown group or a bad preset."""
    if schema.kind in SCHEMAS:
        raise ValueError(f"settings kind {schema.kind!r} already registered")
    for key, f in (schema.fields | schema.legacy).items():
        if f.group not in schema.groups:
            raise ValueError(f"{schema.kind}.{key}: unknown group {f.group!r}")
        if key in (PRESET, KIND):
            raise ValueError(f"{schema.kind}: {key!r} is reserved")
    for key, f in schema.legacy.items():
        if key in schema.fields or f.default is not None:
            raise ValueError(f"{schema.kind}: legacy key {key!r} must be new and default None")
    for name, values in schema.presets.items():
        bad = [k for k, v in values.items() if k not in schema.fields or check(schema, k, v)]
        if bad:
            raise ValueError(f"{schema.kind}: preset {name!r} has bad keys {bad}")
    SCHEMAS[schema.kind] = schema
    return schema


def get(kind: Any) -> Schema | None:
    return SCHEMAS.get(kind) if isinstance(kind, str) else None


def defaults(kind: str) -> dict[str, Any]:
    """The default of every field of ``kind`` (KeyError for an unknown kind)."""
    return {k: f.default for k, f in SCHEMAS[kind].fields.items()}


def check(schema: Schema, key: str, v: Any) -> str | None:
    """Problem of value ``v`` for field (or legacy key) ``key`` (None = fine)."""
    f = schema.fields[key] if key in schema.fields else schema.legacy[key]
    if isinstance(f.default, bool):
        return None if isinstance(v, bool) else f"{key}: true or false"
    if f.options:
        return None if v in f.options else f"{key}: one of {', '.join(f.options)}"
    if isinstance(f.default, str):
        return None if isinstance(v, str) else f"{key}: a text"
    if v is None and f.default is None:
        return None
    if _num(v) and (f.min is None or v >= f.min) and (f.max is None or v <= f.max):
        return None
    lo = "" if f.min is None else f" from {f.min:g}"
    hi = "" if f.max is None else f" to {f.max:g}"
    return f"{key}: a number{lo}{hi}{f' ({f.unit})' if f.unit else ''}"


def _value(f: Field, v: Any) -> Any:
    """A checked value in its stored form (numbers as float)."""
    if isinstance(f.default, bool) or f.options or isinstance(f.default, str):
        return v
    return None if v is None else float(v)


def effective(kind: str, params: dict[str, Any]) -> dict[str, Any]:
    """The settings of a Settings block with these (explicit) params: default < preset < param.
    Values that fail the field check are left out (the plan validation reports them)."""
    schema = SCHEMAS[kind]
    out = defaults(kind)
    out.update(schema.presets.get(str(params.get(PRESET) or ""), {}))
    for k, v in params.items():
        if k in schema.fields and check(schema, k, v) is None:
            out[k] = _value(schema.fields[k], v)
        elif k in schema.legacy and v is not None and check(schema, k, v) is None:
            out[k] = _value(schema.legacy[k], v)
    return out


def legacy_value(kind: str, cfg: Any, key: str) -> Any:
    """The value of the retired ``key`` in a settings value ``cfg`` of ``kind`` (None = not
    set: the key is only present when a stored plan still sets it)."""
    schema = SCHEMAS[kind]
    if not isinstance(cfg, dict) or key not in schema.legacy:
        return None
    v = cfg.get(key)
    return None if v is None or check(schema, key, v) else _value(schema.legacy[key], v)


def problems(kind: str, params: dict[str, Any]) -> list[str]:
    """Problems of the params of a Settings block of ``kind`` (unknown preset, bad values)."""
    schema = SCHEMAS[kind]
    out: list[str] = []
    preset = params.get(PRESET, "")
    if preset not in ("", None, *schema.presets):
        out.append(
            f"preset: one of {', '.join(schema.presets)} or empty"
            if schema.presets
            else "preset: this kind has no presets"
        )
    for k in schema.fields:
        if k in params and (msg := check(schema, k, params[k])):
            out.append(msg)
    for k in schema.legacy:
        if params.get(k) is not None and (msg := check(schema, k, params[k])):
            out.append(msg)
    return out


def resolve(kind: str, cfg: Any, own: dict[str, Any]) -> dict[str, Any]:
    """Settings of a consumer block: own param (not None) > ``cfg`` (the CFG input) > default.
    Bad values of ``cfg`` are ignored; a ``cfg`` with a key this kind does not know comes from a
    Settings block of another kind and changes nothing (also where both kinds share a key, such
    as ``hyst_w``); anything that is not a dict counts as empty. A legacy key set in ``cfg``
    is passed on (``legacy_value``)."""
    schema = SCHEMAS[kind]
    out = defaults(kind)
    if isinstance(cfg, dict) and all(k in schema.fields or k in schema.legacy for k in cfg):
        for k, v in cfg.items():
            if k in schema.fields and check(schema, k, v) is None:
                out[k] = _value(schema.fields[k], v)
            elif (lv := legacy_value(kind, cfg, k)) is not None:
                out[k] = lv
    for k, v in own.items():
        if k in schema.fields and v is not None and check(schema, k, v) is None:
            out[k] = _value(schema.fields[k], v)
    return out


def field_meta(f: Field) -> dict[str, Any]:
    """Catalog metadata of a field (group, unit, min, max, options)."""
    return {
        "group": f.group,
        **({"unit": f.unit} if f.unit else {}),
        **({"min": f.min} if f.min is not None else {}),
        **({"max": f.max} if f.max is not None else {}),
        **({"options": list(f.options)} if f.options else {}),
    }


# --- blind template (PY block, input cfg) ---------------------------------------------------

BLIND = register_schema(
    Schema(
        "blind",
        ("sun", "slats", "heat", "wind", "presence"),
        {
            # Sun: when to shade
            "facade_az": Field("sun", 180.0, "°", 0, 360),
            "az_from": Field("sun", None, "°", 0, 360),
            "az_to": Field("sun", None, "°", 0, 360),
            "elev_min": Field("sun", 15.0, "°", -10, 90),
            "sun_min": Field("sun", 250.0, "W/m²", 0, 2000),
            "sun_light_min": Field("sun", 0.0, "W/m²", 0, 2000),
            "t_max_min": Field("sun", 25.0, "°C", -50, 60),
            "t_room_min": Field("sun", 24.0, "°C", -50, 60),
            "sunlit_min": Field("sun", 0.1, "", 0, 1),
            "t_on_min": Field("sun", 10.0, "min", 0, 1440),
            "t_off_min": Field("sun", 30.0, "min", 0, 1440),
            # Position and slats: how to shade
            "pos_shade": Field("slats", 0.0, "%", 0, 100),
            "tilt_track": Field("slats", True),
            "tilt_shade": Field("slats", 25.0, "%", 0, 100),
            "tilt_light": Field("slats", 25.0, "%", 0, 100),
            "slat_ratio": Field("slats", 0.9, "", 0.1, 3),
            "slat_deg_closed": Field("slats", 80.0, "°", -90, 90),
            "slat_deg_open": Field("slats", -80.0, "°", -90, 90),
            "tilt_margin": Field("slats", 5.0, "°", 0, 45),
            "tilt_min": Field("slats", 0.0, "%", 0, 100),
            "tilt_max": Field("slats", 50.0, "%", 0, 100),
            "tilt_step": Field("slats", 10.0, "%", 0, 100),
            "t_tilt_min": Field("slats", 10.0, "min", 0, 1440),
            # Heat and winter
            "t_heat_min": Field("heat", 0.0, "°C", 0, 60),
            "tilt_heat": Field("heat", 30.0, "%", 0, 100),
            "heat_gain": Field("heat", 0.5, "", 0, 1),
            "t_heating_min": Field("heat", 30.0, "min", 0, 1440),
            # Wind
            "wind_max_present": Field("wind", 55.0, "km/h", 0, 300),
            "wind_max_absent": Field("wind", 40.0, "km/h", 0, 300),
            "t_wind_presence_min": Field("wind", 30.0, "min", 0, 1440),
            "t_wind_min": Field("wind", 20.0, "min", 0, 1440),
            "t_wind_fail_min": Field("wind", 30.0, "min", 0, 1440),
            # Presence, door and manual
            "t_door_min": Field("presence", 5.0, "min", 0, 1440),
            "t_release_min": Field("presence", 60.0, "min", 0, 1440),
            "t_away_min": Field("presence", 5.0, "min", 0, 1440),
            "auto_on_end": Field("presence", False),
            "keep_hand_on_shade_end": Field("presence", True),
            "elev_night": Field("presence", 0.0, "°", -18, 10),
            # Hold closed (profiles such as cinema): the shading logic is bypassed
            "hold_closed": Field("presence", False),
            "hold_pos": Field("presence", 0.0, "%", 0, 100),
            "hold_tilt": Field("presence", 0.0, "%", 0, 100),
            "hand_wind_max_h": Field("wind", 4.0, "h", 0, 168),
            "hand_end_on_leave": Field("presence", True),
        },
        {
            # 80 mm slats, 0 % and 100 % closed (the other way round), 50 % horizontal = most open
            "two_way_80": {
                "slat_ratio": 0.9,
                "slat_deg_closed": 80.0,
                "slat_deg_open": -80.0,
                "tilt_min": 0.0,
                "tilt_max": 50.0,
                "tilt_step": 10.0,
            },
            # 80 mm slats, closed at 0 %, horizontal at 100 % (the same angles in twice the percent)
            "one_way_80": {
                "slat_ratio": 0.9,
                "slat_deg_closed": 80.0,
                "slat_deg_open": 0.0,
                "tilt_min": 0.0,
                "tilt_max": 100.0,
                "tilt_step": 20.0,
                "tilt_shade": 50.0,
                "tilt_light": 50.0,
                "tilt_heat": 60.0,
            },
        },
    )
)

# --- energy (phase 1) -----------------------------------------------------------------------

POWER_BALANCE = register_schema(
    Schema(
        "power_balance",
        ("measure", "battery", "safety"),
        {
            "avg_s": Field("measure", 60.0, "s", 0, 3600),
            "invert": Field("measure", False),
            "round_w": Field("measure", 10.0, "W", 0, 1000),
            "thresh_w": Field("measure", 50.0, "W", 0, 5000),
            "stale_s": Field("measure", 300.0, "s", 0, 3600),
            "bat_invert": Field("battery", False),
            "bat_share": Field("battery", 0.0, "%", 0, 100),
            "allow_discharge": Field("battery", False),
            #: an invalid wired LIMIT counts as active (safe) or as not active (ignore)
            "invalid_inputs": Field("safety", "safe", options=("safe", "ignore")),
        },
    )
)

LOAD = register_schema(
    Schema(
        "load",
        ("timing", "safety"),
        {
            "on_delay_s": Field("timing", 60.0, "s", 0, 3600),
            "off_delay_s": Field("timing", 60.0, "s", 0, 3600),
            "min_on_s": Field("timing", 300.0, "s", 0, 86400),
            "min_off_s": Field("timing", 300.0, "s", 0, 86400),
            "hyst_w": Field("timing", 100.0, "W", 0, 10000),
            "measured": Field("timing", False),
            #: an invalid wired LIMIT counts as active, an invalid EN as off (safe) or not (ignore)
            "invalid_inputs": Field("safety", "safe", options=("safe", "ignore")),
        },
    )
)

# --- PRICE_WINDOW (cheapest hours) ------------------------------------------------------------

PRICE_WINDOW = register_schema(
    Schema(
        "price_window",
        ("window", "selection"),
        {
            "from": Field("window", ""),
            "until": Field("window", ""),
            "slot_min": Field("selection", 60.0, "min", 15, 60),
            "contiguous": Field("selection", False),
            "max_price": Field("selection", None, "ct/kWh"),
            "free_below": Field("selection", None, "ct/kWh"),
            "ensure": Field("selection", True),
        },
    )
)


# --- device models and device blocks (own module) --------------------------------------------

from . import cfg_devices  # noqa: E402, F401
