"""The room setpoint core (``compute``): which setpoint holds in a room from the base setpoint, the
operating mode of the house, central commands, a local mode and the program. Pure functions, no
engine, no clock of its own (``now`` is an argument), no Home Assistant; the block ``SETPOINT_MODE``
is a thin shell around it and the later ``ROOM_CTRL`` calls the same code.

Layers, highest first (the first that decides wins; the offsets come after)::

    1. local mode ``off``       -> frost limit
    2. local mode               -> comfort / eco / protect
    3. central ``force``        -> comfort / eco / protect (CENTRAL_HEAT)
    4. house mode               -> ``mode_map`` (exact mode id, then class) over the preset's
                                   ``defaults_map``; ``schedule`` follows the program input
    5. preheat                  -> comfort again before the return from a vacation
    6. program (``comfort`` input) -> comfort / eco, only when the mapping says ``schedule``

After that: comfort / eco get ``OFS`` (local) and the central offset (``ofs_gain`` times the sum,
limited to ``max_ofs_k``), protect and off none. Everything is clamped to ``[frost_c, heat_c]``.
The floor preset follows the decisions for floor heating: away changes nothing, sleep / eco lower
at most 0.5 K, only a vacation goes to building protection (preheated to the return time).
Must not import homeassistant.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Any

LAYERS = ("off", "local", "force", "house", "preheat", "program", "default")
BEHAVIOURS = ("comfort", "eco", "protect", "off", "schedule")
#: the behaviours a local mode / a central force can ask for
FORCEABLE = ("comfort", "eco", "protect")
CLASSES = ("present", "away", "sleep", "vacation")
PRESETS = ("radiator", "floor")

_COMMON: dict[str, Any] = {
    "frost_c": 5.0,
    "mode_map": {},
    "ofs_gain": 1.0,
    "preheat": True,
}

#: defaults of the presets (every key can be overridden in the block parameters)
PRESET_DEFAULTS: dict[str, dict[str, Any]] = {
    "radiator": {
        **_COMMON,
        "eco_k": 2.0,
        "eco_cool_k": 2.0,
        "away_k": 3.0,
        "sleep_k": 2.0,
        "protect_c": 16.0,
        "protect_cool_c": 29.0,
        "heat_c": 30.0,
        "max_ofs_k": 2.0,
        "cool_delta_k": 2.5,
        "pre_max_lead_h": 2.0,
        "pre_min_per_k_min": 20.0,
        "defaults_map": {
            "away": "eco",
            "sleep": "eco",
            "vacation": "protect",
            "present": "schedule",
        },
    },
    "floor": {
        **_COMMON,
        "eco_k": 0.5,
        "eco_cool_k": 1.0,
        "away_k": 0.5,
        "sleep_k": 0.5,
        "protect_c": 17.0,
        "protect_cool_c": 27.0,
        "heat_c": 28.0,
        "max_ofs_k": 1.0,
        "cool_delta_k": 3.0,
        "pre_max_lead_h": 6.0,
        "pre_min_per_k_min": 150.0,
        "defaults_map": {
            "away": "comfort",
            "sleep": "eco",
            "vacation": "protect",
            "present": "comfort",
        },
    },
}

#: the parameter names of the preset layer (the block's parameters are None = take the preset)
PRESET_KEYS = tuple(PRESET_DEFAULTS["radiator"])
_NUMERIC = tuple(
    k for k, v in PRESET_DEFAULTS["radiator"].items() if isinstance(v, float) and k != "ofs_gain"
)


def num(v: Any) -> float | None:
    """A finite number (bools and everything else: None)."""
    if isinstance(v, bool) or not isinstance(v, int | float) or not math.isfinite(v):
        return None
    return float(v)


def resolve(params: dict[str, Any]) -> dict[str, Any]:
    """The effective parameters: the preset's defaults, overridden by every parameter that is set
    (not None). ``mode_map`` and ``defaults_map`` are merged key by key. An unknown preset falls
    back to ``radiator``."""
    preset = params.get("preset")
    base = PRESET_DEFAULTS.get(str(preset), PRESET_DEFAULTS["radiator"])
    out: dict[str, Any] = {k: (dict(v) if isinstance(v, dict) else v) for k, v in base.items()}
    out["preset"] = preset if preset in PRESETS else "radiator"
    for k in PRESET_KEYS:
        v = params.get(k)
        if v is None:
            continue
        if k in ("mode_map", "defaults_map"):
            if isinstance(v, dict):
                out[k] = {**out[k], **v} if k == "defaults_map" else dict(v)
        elif k == "preheat":
            out[k] = bool(v)
        elif num(v) is not None:
            out[k] = float(v)
    return out


def check_params(params: dict[str, Any]) -> list[str]:
    """Problems of a parameter set (messages without block id)."""
    errors: list[str] = []
    if params.get("preset") not in PRESETS:
        errors.append(f"preset: one of {', '.join(PRESETS)}")
    for k in _NUMERIC:
        v = params.get(k)
        if v is not None and num(v) is None:
            errors.append(f"{k} must be a number")
    p = resolve(params)
    for k in ("eco_k", "eco_cool_k", "away_k", "sleep_k", "max_ofs_k", "pre_max_lead_h"):
        if p[k] < 0:
            errors.append(f"{k} must be >= 0")
    if p["pre_min_per_k_min"] < 0:
        errors.append("pre_min_per_k_min must be >= 0")
    if p["heat_c"] - p["frost_c"] < 3.0:
        errors.append("heat_c must be at least 3 K above frost_c")
    if p["protect_c"] < p["frost_c"]:
        errors.append("protect_c must not be below frost_c")
    for name in ("mode_map", "defaults_map"):
        v = params.get(name)
        if v is None:
            continue
        if not isinstance(v, dict):
            errors.append(f"{name} must be an object {{mode or class: behaviour}}")
            continue
        for key, beh in v.items():
            if beh not in BEHAVIOURS:
                errors.append(f"{name}[{key}]: one of {', '.join(BEHAVIOURS)}")
    return errors


def behaviour_for(p: dict[str, Any], mode: str, cls: str) -> tuple[str, str]:
    """The behaviour of a house mode: ``(behaviour, where)``. Exact mode id first, then the class
    (both in ``mode_map``), then the preset default of the class, then the one of ``present``;
    ``where`` is ``map_mode``, ``map_class`` or ``default``. A value that is no behaviour is
    skipped."""
    mm, dm = p["mode_map"], p["defaults_map"]
    for key, where in ((mode, "map_mode"), (cls, "map_class")):
        beh = mm.get(key) if isinstance(mm, dict) else None
        if beh in BEHAVIOURS:
            return str(beh), where
    for key in (cls, "present"):
        if dm.get(key) in BEHAVIOURS:
            return str(dm[key]), "default"
    return "comfort", "default"


@dataclass(frozen=True)
class Result:
    """What ``compute`` decided."""

    out: float
    #: ``comfort`` / ``eco`` / ``protect`` / ``off``
    os: str
    heat: bool
    cool: bool
    #: the layer that decided (``LAYERS``)
    layer: str
    #: where a house mapping came from (``map_mode`` / ``map_class`` / ``default`` / ``""``)
    where: str = ""
    #: the effective central offset (K, 0 when it does not apply)
    ofs_c: float = 0.0
    #: the lowering of eco in K (0 otherwise)
    reduction: float = 0.0
    #: the setpoint before the clamp to the hard limits
    raw: float = 0.0
    clamped: bool = False
    #: the epoch second the preheat starts (0: none planned)
    preheat_at: float = 0.0
    #: the cooling setpoint is the one in use
    cooling: bool = False


def _lead_s(p: dict[str, Any], delta_k: float) -> float:
    return float(
        min(p["pre_max_lead_h"] * 3600.0, max(delta_k, 0.0) * p["pre_min_per_k_min"] * 60.0)
    )


def compute(
    p: dict[str, Any],
    *,
    sp: float,
    sp_cool: float | None = None,
    ofs: float = 0.0,
    local_mode: str = "",
    comfort: bool = True,
    pre: bool = False,
    house: dict[str, Any] | None = None,
    central: dict[str, Any] | None = None,
    hvac_mode: int | None = None,
    now: float = 0.0,
) -> Result:
    """The setpoint of the room. ``p`` = ``resolve(params)``; ``sp`` the comfort heating setpoint
    (base), ``sp_cool`` the comfort cooling one (None: ``sp + cool_delta_k``), ``ofs`` the local
    offset, ``local_mode`` ``comfort`` / ``eco`` / ``protect`` / ``off`` ("" or anything else:
    follow), ``comfort`` the program (True: comfort), ``pre`` an external preheat request (ETA /
    PREHEAT), ``house`` a ``house_view()`` dict (None: present), ``central`` ``{"ofs": K,
    "force": "" | comfort | eco | protect}`` (None: no central), ``hvac_mode`` 0 off / 1 heating /
    2 cooling (None: heating), ``now`` the wall clock (epoch s) for the preheat."""
    view = house or {}
    mode = str(view.get("mode") or "present")
    cls = str(view.get("class") or mode)
    cooling = hvac_mode == 2
    frost, hot = p["frost_c"], p["heat_c"]
    cen = central or {}
    force = cen.get("force") if cen.get("force") in FORCEABLE else ""
    ofs_central = num(cen.get("ofs")) or 0.0
    ofs_central = max(-p["max_ofs_k"], min(p["max_ofs_k"], ofs_central)) * p["ofs_gain"]

    beh, layer, where = "comfort", "default", ""
    preheat_at = 0.0
    if local_mode == "off":
        beh, layer = "off", "off"
    elif local_mode in FORCEABLE:
        beh, layer = local_mode, "local"
    elif force:
        beh, layer = str(force), "force"
    else:
        beh, where = behaviour_for(p, mode, cls)
        layer = "house"
        if beh == "schedule":
            beh, layer = ("comfort" if comfort else "eco"), "program"
        until = num(view.get("until")) or 0.0
        if beh in ("protect", "eco") and cls == "vacation" and p["preheat"]:
            delta = (sp - min(p["protect_c"], sp)) if not cooling else 0.0
            if until > 0:
                preheat_at = until - _lead_s(p, delta)
            if pre or (until > 0 and now >= preheat_at):
                beh, layer = "comfort", "preheat"

    # reduction of eco: the house class decides how deep (away / sleep), else the plain eco step
    reduction = 0.0
    if beh == "eco":
        if cooling:
            reduction = p["eco_cool_k"]
        elif layer == "house" and cls == "away":
            reduction = p["away_k"]
        elif layer == "house" and cls == "sleep":
            reduction = p["sleep_k"]
        else:
            reduction = p["eco_k"]

    base = (sp_cool if sp_cool is not None else sp + p["cool_delta_k"]) if cooling else sp
    applies = beh in ("comfort", "eco")
    if beh == "off":
        raw = hot if cooling else frost
    elif beh == "protect":
        raw = p["protect_cool_c"] if cooling else max(frost, min(p["protect_c"], sp))
    else:
        raw = base + (reduction if cooling else -reduction) + ofs + ofs_central
    out = max(frost, min(hot, raw))
    return Result(
        out=out,
        os=beh,
        heat=hvac_mode in (None, 1),
        cool=cooling,
        layer=layer,
        where=where if layer in ("house", "program", "preheat") else "",
        ofs_c=ofs_central if applies else 0.0,
        reduction=reduction,
        raw=raw,
        clamped=out != raw,
        preheat_at=preheat_at,
        cooling=cooling,
    )
