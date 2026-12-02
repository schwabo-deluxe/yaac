"""Blind settings block ``BLIND_CFG``: the settings of the blind template as one DATA value,
grouped for the editor, with presets for the blind type. Must not import homeassistant.

Every setting is a param of its own with the documented default, so a plan stores only what
deviates. The output is flat (``{"elev_min": 15, ...}``, all settings): the blind's ``cfg``
input; a blind's ``override`` input wins over it, its built-in defaults fill what is missing
(effective value = override > cfg > default)."""

from __future__ import annotations

import math
from typing import Any, ClassVar

from ..engine.types import PortType, coerce
from .base import Block, Inputs, Outputs, register

#: groups in the order of the editor
GROUPS = ("sun", "slats", "heat", "wind", "presence")

#: key -> (group, default, unit, min, max); default None = empty (az_from/az_to: derived from
#: the facade azimuth ± 90°), a bool default = on/off
SETTINGS: dict[str, tuple[str, Any, str, float | None, float | None]] = {
    # Sun: when to shade
    "facade_az": ("sun", 180.0, "°", 0, 360),
    "az_from": ("sun", None, "°", 0, 360),
    "az_to": ("sun", None, "°", 0, 360),
    "elev_min": ("sun", 15.0, "°", -10, 90),
    "sun_min": ("sun", 250.0, "W/m²", 0, 2000),
    "sun_light_min": ("sun", 0.0, "W/m²", 0, 2000),
    "t_max_min": ("sun", 25.0, "°C", -50, 60),
    "t_room_min": ("sun", 24.0, "°C", -50, 60),
    "sunlit_min": ("sun", 0.1, "", 0, 1),
    "t_on_min": ("sun", 10.0, "min", 0, 1440),
    "t_off_min": ("sun", 30.0, "min", 0, 1440),
    # Position and slats: how to shade
    "pos_shade": ("slats", 0.0, "%", 0, 100),
    "tilt_track": ("slats", True, "", None, None),
    "tilt_shade": ("slats", 25.0, "%", 0, 100),
    "tilt_light": ("slats", 25.0, "%", 0, 100),
    "slat_ratio": ("slats", 0.9, "", 0.1, 3),
    "slat_deg_closed": ("slats", 80.0, "°", -90, 90),
    "slat_deg_open": ("slats", -80.0, "°", -90, 90),
    "tilt_margin": ("slats", 5.0, "°", 0, 45),
    "tilt_min": ("slats", 0.0, "%", 0, 100),
    "tilt_max": ("slats", 50.0, "%", 0, 100),
    "tilt_step": ("slats", 10.0, "%", 0, 100),
    "t_tilt_min": ("slats", 10.0, "min", 0, 1440),
    # Heat and winter
    "t_heat_min": ("heat", 0.0, "°C", 0, 60),
    "tilt_heat": ("heat", 30.0, "%", 0, 100),
    "heat_gain": ("heat", 0.5, "", 0, 1),
    "t_heating_min": ("heat", 30.0, "min", 0, 1440),
    # Wind
    "wind_max_present": ("wind", 55.0, "km/h", 0, 300),
    "wind_max_absent": ("wind", 40.0, "km/h", 0, 300),
    "t_wind_presence_min": ("wind", 30.0, "min", 0, 1440),
    "t_wind_min": ("wind", 20.0, "min", 0, 1440),
    "t_wind_fail_min": ("wind", 30.0, "min", 0, 1440),
    # Presence, door and manual
    "t_door_min": ("presence", 5.0, "min", 0, 1440),
    "t_release_min": ("presence", 60.0, "min", 0, 1440),
    "t_away_min": ("presence", 5.0, "min", 0, 1440),
}

#: the built-in defaults (also in the blind template's code: a test keeps them equal)
DEFAULTS: dict[str, Any] = {k: v[1] for k, v in SETTINGS.items()}

#: blind types: the slat geometry and the tilt scale; any value can still be set on its own
PRESETS: dict[str, dict[str, Any]] = {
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
}
PRESET = "preset"


def _num(v: Any) -> bool:
    return isinstance(v, int | float) and not isinstance(v, bool) and math.isfinite(v)


def effective(params: dict[str, Any]) -> dict[str, Any]:
    """The settings of a block with these (explicit) params: default < preset < param."""
    out = dict(DEFAULTS)
    out.update(PRESETS.get(str(params.get(PRESET) or ""), {}))
    for k, v in params.items():
        if k not in SETTINGS:
            continue
        if isinstance(SETTINGS[k][1], bool):
            out[k] = bool(v)
        elif v is None or _num(v):
            out[k] = None if v is None else float(v)
    return out


@register("BLIND_CFG", "io", "CFG")
class BlindCfg(Block):
    """Settings of the blind template as one DATA value (all settings, flat); presets for
    the blind type, every setting with its default."""

    pure = True

    outputs = {"OUT": PortType.DATA}
    bundles: ClassVar[dict[str, tuple[str, ...]]] = {"out": ("OUT",)}
    params: ClassVar[dict[str, Any]] = {PRESET: "", **DEFAULTS}
    meta: ClassVar[dict[str, dict[str, Any]]] = {
        PRESET: {"options": ["", *PRESETS], "presets": PRESETS},
        **{
            k: {
                "group": g,
                **({"unit": u} if u else {}),
                **({"min": lo} if lo is not None else {}),
                **({"max": hi} if hi is not None else {}),
            }
            for k, (g, _, u, lo, hi) in SETTINGS.items()
        },
    }

    def __init__(self, block_id: str, params: dict[str, Any] | None = None, scheduler: Any = None):
        super().__init__(block_id, params, scheduler)
        # only the params of the plan override the preset (self.p also has the defaults)
        self._value = effective(dict(params or {}))

    @classmethod
    def check_params(cls, params: dict[str, Any]) -> list[str]:
        out: list[str] = []
        preset = params.get(PRESET, "")
        if preset not in ("", None, *PRESETS):
            out.append(f"preset: one of {', '.join(PRESETS)} or empty")
        for k, (_, default, unit, lo, hi) in SETTINGS.items():
            if k not in params:
                continue
            v = params[k]
            if isinstance(default, bool):
                if not isinstance(v, bool):
                    out.append(f"{k}: true or false")
                continue
            if v is None and default is None:
                continue
            if not _num(v) or (lo is not None and v < lo) or (hi is not None and v > hi):
                out.append(f"{k}: a number from {lo:g} to {hi:g}{f' ({unit})' if unit else ''}")
        return out

    def execute(self, inp: Inputs, dt: float) -> Outputs:
        return {"OUT": coerce(PortType.DATA, self._value)}
