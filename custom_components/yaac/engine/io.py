"""HA-independent I/O helpers: state parsing, write gate, dev write guard."""

from __future__ import annotations

import json
import re
from collections.abc import Callable
from typing import Any

from .clock import Clock, Timer
from .types import PortType, Value, coerce

TRUE_STATES = {"on", "true", "home", "open", "unlocked", "detected", "active", "1"}
FALSE_STATES = {"off", "false", "not_home", "closed", "locked", "clear", "idle", "0"}
TEST_PREFIX = "yaac_test_"
#: HA states without a value
UNAVAILABLE_STATES = {"unavailable", "unknown"}
#: domains a number is written to with ``set_value``, a bool with ``turn_on``/``turn_off``
SET_VALUE_DOMAINS = {"number", "input_number"}
ON_OFF_DOMAINS = {"input_boolean", "switch", "light", "fan", "automation", "script", "siren"}
#: cover actions a number is written with: the data key of the value and the attribute that
#: shows the result (position by default, ``cover: tilt`` of OUT_REAL: the slats)
COVER_POSITION = "cover.set_cover_position"
COVER_TILT = "cover.set_cover_tilt_position"
#: OUT_REAL ``cover: move``: the sign of the number picks the action (> 0 ``cover.open_cover``,
#: < 0 ``cover.close_cover``, 0 ``cover.stop_cover``); not an action of Home Assistant itself
COVER_MOVE = "cover.move"
#: an attribute no entity has: an output gate that reads it starts without a value
NO_ATTRIBUTE = "yaac:none"
COVER_SERVICES = {
    COVER_POSITION: ("position", "current_position"),
    COVER_TILT: ("tilt_position", "current_tilt_position"),
}
#: states of a cover; every one but ``closed`` counts as open (also while moving)
COVER_STATES = {"open", "opening", "closing", "closed"}
#: domains whose state is the time stamp of the last press or event (``event.*`` with the
#: attribute ``event_type``): an IN_BOOL on them gives a short pulse per new press/event
EVENT_DOMAINS = {"input_button", "button", "event"}


def is_event_entity(entity_id: str) -> bool:
    """True for a button or event entity (its state is the time of the last press/event)."""
    return entity_id.strip().partition(".")[0] in EVENT_DOMAINS


def event_value(
    state: str, attributes: dict[str, Any], port_type: PortType, match: str = ""
) -> Value:
    """A button or event entity as read: BOOL = False (no press now; a new press is a pulse made
    by the plan manager), TEXT = the stamp that tells presses apart: its state (the time of the
    last press/event), ``""`` for none yet or, with ``match``, an event of another
    ``event_type``; ``unavailable`` = None."""
    if state == "unavailable":
        return None
    if port_type is not PortType.TEXT:
        return False
    if state == "unknown":
        return ""
    if match and str(attributes.get("event_type", "")).strip().lower() != match.strip().lower():
        return ""
    return state


def parse_state(raw: Any, port_type: PortType, match: str = "") -> Value:
    """Convert a HA state or attribute value; unknown/unavailable/garbage -> None.

    With ``match`` (BOOL only) the result is True when the text equals it (case-insensitive),
    e.g. ``match="heat"`` for a climate's hvac mode; unknown/unavailable stay None.
    """
    if raw is None:
        return None
    if port_type is PortType.TEXT:  # the state text itself (e.g. a cover's open/closing)
        text = str(raw).strip()
        return None if text.lower() in UNAVAILABLE_STATES else text
    if match and port_type is PortType.BOOL:
        text = str(raw).strip().lower()
        if text in UNAVAILABLE_STATES:  # not "no match": the entity says nothing
            return None
        return text == match.strip().lower()
    if isinstance(raw, bool | int | float):
        return coerce(port_type, raw)
    text = str(raw).strip().lower()
    if port_type is PortType.BOOL:
        if text in TRUE_STATES:
            return True
        if text in FALSE_STATES:
            return False
    try:
        return coerce(port_type, float(text))
    except ValueError:
        return None


def light_percent(state: str, attributes: dict[str, Any]) -> float | None:
    """Brightness of a ``light.*`` in % as it is written (0 = off; on without brightness = 100)."""
    text = state.strip().lower()
    if text == "off":
        return 0.0
    if text != "on":
        return None
    raw = attributes.get("brightness")
    if raw is None:
        return 100.0
    try:
        return round(float(raw) * 100 / 255, 1)
    except (TypeError, ValueError):
        return None


def cover_value(
    state: str, attributes: dict[str, Any], port_type: PortType, match: str = ""
) -> Value:
    """A ``cover.*`` as read without attribute: REAL = ``current_position`` (0–100), BOOL = open
    (every state but ``closed``: also opening/closing); ``match`` compares the state text."""
    if port_type is PortType.REAL:
        return parse_state(attributes.get("current_position"), port_type)
    text = state.strip().lower()
    if match:
        return parse_state(text, port_type, match)
    return text != "closed" if text in COVER_STATES else None


def write_service(entity_id: str, params: dict[str, Any], port_type: PortType) -> str:
    """The action an OUT block writes with (empty = by domain): its ``service`` or, for a number
    written to a cover's slats (OUT_REAL ``cover: tilt``), ``cover.set_cover_tilt_position``."""
    service = str(params.get("service") or "").strip()
    if service or port_type is not PortType.REAL or not entity_id.startswith("cover."):
        return service
    mode = params.get("cover")
    return COVER_TILT if mode == "tilt" else COVER_MOVE if mode == "move" else ""


def cover_move_action(value: Value) -> str:
    """The cover action of OUT_REAL ``cover: move`` for ``value``: > 0 opens, < 0 closes,
    0 stops."""
    number = float(value) if isinstance(value, int | float) else 0.0
    return "open_cover" if number > 0 else "close_cover" if number < 0 else "stop_cover"


def written_attribute(entity_id: str, service: str, port_type: PortType) -> str:
    """The attribute that shows what an OUT block writing with ``service`` set (empty = what an
    input reads from the state): the start value of its output gate. Only cover tilt has one;
    a cover moved by direction (``cover: move``) has none (``NO_ATTRIBUTE``: its gate starts
    without a value, a plan start takes over the idle value)."""
    if port_type is PortType.REAL and entity_id.startswith("cover.") and service == COVER_MOVE:
        return NO_ATTRIBUTE
    if port_type is PortType.REAL and entity_id.startswith("cover.") and service == COVER_TILT:
        return COVER_SERVICES[COVER_TILT][1]
    return ""


def attribute_value(attributes: dict[str, Any], attribute: str) -> Any:
    """The attribute ``attribute`` of an entity; ``name.N`` picks element N of a list attribute
    (``hs_color.0`` = hue, ``rgb_color.1`` = green), None when missing or out of range."""
    if attribute in attributes:
        return attributes[attribute]
    name, dot, index = attribute.rpartition(".")
    if dot and index.isdigit():
        value = attributes.get(name)
        if isinstance(value, (list, tuple)) and int(index) < len(value):
            return value[int(index)]
    return None


def entity_value(
    entity_id: str,
    state: str,
    attributes: dict[str, Any],
    attribute: str,
    port_type: PortType,
    match: str = "",
) -> Value:
    """What an input block reading ``entity_id`` (``attribute``: one of its attributes, empty =
    the state) gets from this entity state: lights read as REAL give their brightness in %,
    covers their position (REAL) or whether they are open (BOOL), buttons and event entities
    see ``event_value``."""
    if attribute:
        return parse_state(attribute_value(attributes, attribute), port_type, match)
    if is_event_entity(entity_id):
        return event_value(state, attributes, port_type, match)
    if state in UNAVAILABLE_STATES:
        return None
    if port_type is PortType.TEXT:
        return parse_state(state, port_type)
    if port_type is PortType.REAL and entity_id.startswith("light."):
        return light_percent(state, attributes)
    if entity_id.startswith("cover."):
        return cover_value(state, attributes, port_type, match)
    return parse_state(state, port_type, match)


_TEST_ENTITY = re.compile(rf"[a-z0-9_]+\.{TEST_PREFIX}[a-z0-9_]*")


def is_test_entity(entity_id: str) -> bool:
    """True for exactly one ``<domain>.yaac_test_*`` (the only targets allowed in dev mode);
    lists such as ``a.yaac_test_x,light.kitchen`` are refused."""
    return _TEST_ENTITY.fullmatch(entity_id) is not None


def same_action_domain(entity_id: str, service: str) -> bool:
    """Dev mode: an action may only act on the domain of its test entity (``script.*``,
    ``shell_command.*`` … would ignore the target)."""
    return bool(entity_id) and entity_id.partition(".")[0] == service.partition(".")[0]


def _canonical(value: Value) -> str:
    return json.dumps(value, sort_keys=True, separators=(",", ":"))


#: keys of an action call that select targets: OUT_DATA takes the target from its entity
TARGET_KEYS = frozenset({"entity_id", "device_id", "area_id", "floor_id", "label_id", "target"})


def data_call_error(service: str, value: Value) -> str | None:
    """Why the DATA ``value`` cannot be sent as data of ``service`` (None = it can)."""
    domain, _, name = service.partition(".")
    if not domain or not name:
        return f"no action set (domain.action, e.g. light.turn_on): {service!r}"
    if not isinstance(value, dict):
        return "the value must be a dict (the data of the action)"
    keys = sorted(TARGET_KEYS & set(value))
    if keys:
        return f"target keys are not allowed in the data ({', '.join(keys)}): set the entity"
    return None


class OutputGate:
    """Decides when an OUT block writes.

    - Writes only on change; REAL changes smaller than ``deadband`` are skipped.
    - ``min_interval`` defers writes; the latest value is written when it expires.
    - Invalid (None): hold, or write ``fallback`` - but never before the first
      valid value, so a HA restart does not toggle actuators.
    - ``force`` (network blocks: rising edge of TRIG) writes also an unchanged value.
    - ``adopt`` (the manager sets it for covers while their plan or sheet starts): a valid
      value is taken over as written instead of being written, so a start never moves a
      cover; later values compare with it.
    """

    def __init__(
        self,
        clock: Clock,
        write: Callable[[Value], None],
        port_type: PortType,
        *,
        deadband: float = 0.0,
        min_interval: float = 0.0,
        fallback: Any = None,
        current: Value = None,
    ) -> None:
        self._clock = clock
        self._write = write
        self._type = port_type
        self._deadband = max(float(deadband or 0), 0.0)
        self._min_interval = max(float(min_interval or 0), 0.0)
        self._fallback = None if fallback in (None, "") else coerce(port_type, fallback)
        self.last: Value = current  # last written (or current entity state)
        self.previous: Value = current  # value before the last write (event log: old value)
        self._last_time: float | None = None
        self._ever_valid = False
        self._pending: Value = None
        self._pending_force = False
        self._timer: Timer | None = None
        self.adopt = False

    def retune(self, *, deadband: float, min_interval: float, fallback: Any) -> None:
        """New ``deadband``/``min_interval``/``fallback`` (changed params); what was written
        and a deferred write are kept."""
        self._deadband = max(float(deadband or 0), 0.0)
        self._min_interval = max(float(min_interval or 0), 0.0)
        self._fallback = None if fallback in (None, "") else coerce(self._type, fallback)

    def update(self, value: Value, force: bool = False) -> None:
        exact = False
        if value is None:
            if self._fallback is None or not self._ever_valid:
                return  # hold: a write min_interval put off still goes out
            value, exact = self._fallback, True
        else:
            self._ever_valid = True
            if self.adopt:
                self._cancel()
                self.last = value
                return
        if not force and (
            value == self.last
            if self._type is not PortType.DATA
            else self.last is not None and _canonical(value) == _canonical(self.last)
        ):  # DATA: True and 1, 1 and 1.0 differ
            if self._pending_force:  # a deferred TRIG send still goes out, with this value
                self._pending = value
                return
            self._cancel()
            return
        if (
            not exact
            and not force
            and self._type is not PortType.BOOL
            and isinstance(self.last, int | float)
            and isinstance(value, int | float)
            and abs(float(value) - float(self.last)) < self._deadband
        ):
            return
        now = self._clock.now()
        if self._last_time is not None and now - self._last_time < self._min_interval:
            self._pending = value
            self._pending_force = self._pending_force or force
            if self._timer is None:
                due = self._last_time + self._min_interval - now
                self._timer = self._clock.call_later(due, self._flush)
            return
        self._emit(value)

    def _flush(self) -> None:
        self._timer = None
        if self._pending is not None and (self._pending_force or self._pending != self.last):
            self._emit(self._pending)
        self._pending = None
        self._pending_force = False

    def _emit(self, value: Value) -> None:
        self._cancel()
        self.previous = self.last
        self.last = value
        self._last_time = self._clock.now()
        self._write(value)

    def _cancel(self) -> None:
        self._pending = None
        self._pending_force = False
        if self._timer is not None:
            self._timer.cancel()
            self._timer = None

    def close(self) -> None:
        self._cancel()
