"""Simulation write-back: what a write of an OUT block does to its entity. HA-free.

In the interactive simulation nothing is written to HA, so input blocks reading an entity the
plan itself writes would keep their start value (e.g. a Python block that stops a ramp when the
lamp brightness "changed by hand" would always see a change). ``write_effect`` derives the entity
state a write leads to, where that is safe without HA (the same calls ``ha_io.service_for``
makes); ``EntityModel`` keeps what is known per entity and answers what an input block reading
it (state or attribute, ``engine.io.entity_value``) then gets. Anything not derivable is left
alone: the input keeps its value.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Any

from .io import COVER_POSITION, COVER_SERVICES, ON_OFF_DOMAINS, SET_VALUE_DOMAINS, entity_value
from .types import PortType, Value

_ENTITY = re.compile(r"[a-z0-9_]+\.[a-z0-9_]+")


@dataclass
class Effect:
    """State (``None``: unchanged) and attributes a write sets on an entity."""

    state: str | None = None
    attributes: dict[str, Any] = field(default_factory=dict)


def _number(value: Any) -> float | None:
    if isinstance(value, bool) or not isinstance(value, int | float):
        try:
            return float(str(value))
        except ValueError:
            return None
    return float(value)


def _state_number(value: float) -> str:
    """A number as HA shows it in a state (``21.5``, ``3.0``)."""
    return str(float(value))


def _light_on(data: dict[str, Any]) -> Effect | None:
    """``light.turn_on``: on, with the brightness when the data sets it (absolute only)."""
    if "brightness_pct" in data:
        pct = _number(data["brightness_pct"])
        if pct is None:
            return None
        bri = round(max(0.0, min(100.0, pct)) * 255 / 100)
    elif "brightness" in data:
        raw = _number(data["brightness"])
        if raw is None:
            return None
        bri = round(max(0.0, min(255.0, raw)))
    elif {"brightness_step", "brightness_step_pct"} & set(data):
        return None  # relative to a brightness the simulation may not know
    else:
        return Effect("on")
    if bri <= 0:  # HA turns a light off for brightness 0
        return Effect("off", {"brightness": None})
    return Effect("on", {"brightness": bri})


def _cover(name: str, data: dict[str, Any]) -> Effect | None:
    """A cover action as it ends once the cover stopped (the moving states are not simulated):
    position 0 is ``closed``, every other ``open``; the tilt leaves the state alone."""
    if name == "open_cover":
        return Effect("open", {"current_position": 100})
    if name == "close_cover":
        return Effect("closed", {"current_position": 0})
    keys = COVER_SERVICES.get(f"cover.{name}")
    if keys is None or keys[0] not in data:
        return None
    raw = _number(data[keys[0]])
    if raw is None:
        return None
    pct = round(max(0.0, min(100.0, raw)))
    if keys[1] == "current_position":
        return Effect("closed" if pct <= 0 else "open", {"current_position": pct})
    return Effect(None, {keys[1]: pct})


def action_effect(domain: str, name: str, data: dict[str, Any]) -> Effect | None:
    """Effect of the action ``domain.name`` with ``data`` on an entity of ``domain``."""
    if domain == "light" and name == "turn_on":
        return _light_on(data)
    if domain == "light" and name == "turn_off":
        return Effect("off", {"brightness": None})
    if name in ("turn_on", "turn_off") and domain in ON_OFF_DOMAINS:
        return Effect("on" if name == "turn_on" else "off")
    if domain == "cover":
        return _cover(name, data)
    if name == "set_value" and domain in SET_VALUE_DOMAINS and "value" in data:
        value = _number(data["value"])
        return None if value is None else Effect(_state_number(value))
    if domain == "climate" and name == "set_temperature":
        effect = Effect(str(data["hvac_mode"]) if "hvac_mode" in data else None)
        if "temperature" in data:
            temp = _number(data["temperature"])
            if temp is None:
                return None
            effect.attributes["temperature"] = temp
        return effect if effect.state is not None or effect.attributes else None
    if domain == "climate" and name == "set_hvac_mode" and "hvac_mode" in data:
        return Effect(str(data["hvac_mode"]))
    return None


def write_effect(entity_id: str, service: str, port_type: PortType, value: Value) -> Effect | None:
    """Effect of an OUT block writing ``value`` to ``entity_id`` (``None``: not derivable, e.g.
    no single entity, an action of another domain, a relative change). Mirrors the calls of
    ``ha_io.service_for``; the entity's own limits (e.g. a thermostat's minimum) are unknown
    here, so numbers are not clamped to them."""
    entity_id = entity_id.strip()
    if not _ENTITY.fullmatch(entity_id) or value is None:
        return None
    domain = entity_id.partition(".")[0]
    if port_type is PortType.DATA:  # OUT_DATA: the value is the data of the action
        s_domain, _, name = service.partition(".")
        if s_domain != domain or not isinstance(value, dict):
            return None
        return action_effect(domain, name, value)
    if service:
        s_domain, _, name = service.partition(".")
        if s_domain != domain:
            return None
        if service in COVER_SERVICES and port_type is PortType.REAL:
            return action_effect(domain, name, {COVER_SERVICES[service][0]: value})
        return action_effect(domain, name, {"value": value})
    if domain == "climate" and port_type is PortType.REAL:
        return action_effect(domain, "set_temperature", {"temperature": value})
    if domain == "light" and port_type is PortType.REAL:
        pct = _number(value)
        if pct is None:
            return None
        return _light_on({"brightness_pct": round(max(0.0, min(100.0, pct)))})
    if domain == "cover" and port_type is PortType.REAL:
        return write_effect(entity_id, COVER_POSITION, port_type, value)
    if domain == "cover" and port_type is PortType.BOOL:
        return action_effect(domain, "open_cover" if value else "close_cover", {})
    if domain in SET_VALUE_DOMAINS:
        return action_effect(domain, "set_value", {"value": value})
    if port_type is PortType.BOOL and domain in ON_OFF_DOMAINS:
        return action_effect(domain, "turn_on" if value else "turn_off", {})
    return None


@dataclass
class _Known:
    state: str | None = None
    attributes: dict[str, Any] = field(default_factory=dict)


class EntityModel:
    """What the simulation knows about the entities its outputs wrote (nothing at the start)."""

    def __init__(self) -> None:
        self._known: dict[str, _Known] = {}

    def apply(self, entity_id: str, effect: Effect) -> None:
        known = self._known.setdefault(entity_id.strip(), _Known())
        if effect.state is not None:
            known.state = effect.state
        known.attributes.update(effect.attributes)

    def read(
        self, entity_id: str, attribute: str, port_type: PortType, match: str = ""
    ) -> tuple[bool, Value]:
        """``(True, value)`` an input block reading ``entity_id`` gets now, ``(False, None)``
        when the writes so far do not determine it (e.g. an attribute they never set)."""
        known = self._known.get(entity_id)
        if known is None:
            return False, None
        if attribute:
            if attribute not in known.attributes:
                return False, None
        elif known.state is None:
            return False, None
        elif (
            port_type is PortType.REAL
            and entity_id.startswith("light.")
            and known.state == "on"
            and known.attributes.get("brightness") is None
        ):
            return False, None  # on with a brightness the simulation does not know
        state = known.state or ""
        return True, entity_value(entity_id, state, known.attributes, attribute, port_type, match)
