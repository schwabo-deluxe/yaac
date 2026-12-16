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
#: plausible colour temperature range (K) of a light; outside = garbage of the device = unknown.
#: Must match ``blocks.light_core.CT_MIN`` / ``CT_MAX`` (the engine cannot import blocks; tested).
LIGHT_CT_MIN, LIGHT_CT_MAX = 1000.0, 20000.0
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


def light_data(state: str, attributes: dict[str, Any]) -> dict[str, Any] | None:
    """The state of a ``light.*`` as a bundle (``IN_LIGHT``): ``on``, ``bri`` in % (0 = off),
    ``mode`` (``ct``, ``hs``, ``rgb``, ``bri``, ``onoff`` or None while off) and of the active
    colour mode its value: ``ct`` in K, ``hs`` [hue, saturation], ``rgb`` [r, g, b] (the others
    None). None for an unreadable state."""
    text = state.strip().lower()
    if text not in ("on", "off"):
        return None
    out: dict[str, Any] = {"on": text == "on", "bri": 0.0, "mode": None}
    out.update(ct=None, hs=None, rgb=None)
    if text == "off":
        return out
    out["bri"] = light_percent(state, attributes) or 0.0
    kelvin = attributes.get("color_temp_kelvin")
    mireds = attributes.get("color_temp")
    if kelvin is None and isinstance(mireds, int | float) and mireds > 0:
        kelvin = 1_000_000 / mireds
    hs = attributes.get("hs_color")
    rgb = attributes.get("rgb_color")
    mode = str(attributes.get("color_mode") or "").lower()
    if not mode:
        mode = "color_temp" if kelvin else "hs" if hs else "rgb" if rgb else "brightness"
    if isinstance(kelvin, int | float) and not LIGHT_CT_MIN <= kelvin <= LIGHT_CT_MAX:
        kelvin = None  # garbage of the device (e.g. the minimum 15 K): unknown
    if mode == "color_temp" and isinstance(kelvin, int | float):
        out["mode"], out["ct"] = "ct", int(round(kelvin))
    elif mode in ("hs", "xy") and isinstance(hs, list | tuple) and len(hs) == 2:
        out["mode"], out["hs"] = "hs", [round(float(hs[0]), 1), round(float(hs[1]), 1)]
    elif mode in ("rgb", "rgbw", "rgbww", "xy") and isinstance(rgb, list | tuple) and len(rgb) == 3:
        out["mode"], out["rgb"] = "rgb", [int(c) for c in rgb]
    else:
        out["mode"] = "onoff" if mode == "onoff" else "bri"
    return out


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


def cover_at_target(
    service: str, value: Value, state: str | None, attributes: dict[str, Any]
) -> bool:
    """A cover position/tilt write that would change nothing: ``value`` rounded to the
    integer percent Home Assistant takes equals what the cover reports (``current_position`` /
    ``current_tilt_position``) and the cover is not moving. Such a write only clicks the relay
    of a blind that already stands there (0.4 on a cover at 0)."""
    if service not in ("", *COVER_SERVICES) or not isinstance(value, int | float):
        return False
    if isinstance(value, bool) or state in (None, "opening", "closing", "unavailable", "unknown"):
        return False
    key = COVER_SERVICES.get(service, COVER_SERVICES[COVER_POSITION])[1]
    actual = _num(attributes.get(key))
    if actual is None:
        return False
    return round(_clamp(float(value), (0.0, 100.0))) == round(actual)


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
    if port_type is PortType.DATA:
        return light_data(state, attributes) if entity_id.startswith("light.") else None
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


#: first retry delay of a write that failed or found its target unavailable (s); it doubles up to
#: ``RETRY_MAX`` (the newest value is sent, never a burst)
RETRY_FIRST = 5.0
RETRY_MAX = 300.0
#: how often a check waits for a cover that is still moving
VERIFY_WAITS = 6
#: results of a write check (``Verifier``): the entity shows the value, it does not, the entity
#: is still on its way, or nothing can be checked
VERIFY_OK = "ok"
VERIFY_MISMATCH = "mismatch"
VERIFY_WAIT = "wait"
VERIFY_SKIP = "skip"
#: ``(result, what the entity shows)``
Verifier = Callable[[Value], tuple[str, str]]
Limits = tuple[float | None, float | None]


#: shortest ``repeat_s`` (s)
REPEAT_MIN = 10.0


def _repeat(raw: Any) -> float:
    """``repeat_s`` as seconds: 0 = off, else at least ``REPEAT_MIN``."""
    seconds = max(float(raw or 0), 0.0)
    return max(seconds, REPEAT_MIN) if seconds > 0 else 0.0


def _clamp(value: float, limits: Limits) -> float:
    lo, hi = limits
    if lo is not None and value < lo:
        return lo
    if hi is not None and value > hi:
        return hi
    return value


def _num(raw: Any) -> float | None:
    try:
        return None if raw is None else float(raw)
    except (TypeError, ValueError):
        return None


def _within(actual: float, want: float, tol: float) -> str:
    return VERIFY_OK if abs(actual - want) <= tol + 1e-9 else VERIFY_MISMATCH


def written_check(
    entity_id: str,
    service: str,
    port_type: PortType,
    value: Value,
    state: str | None,
    attributes: dict[str, Any],
    limits: Limits = (None, None),
) -> tuple[str, str]:
    """Does the entity show what an OUT block wrote? ``(result, what it shows)``.

    Numbers match within a tolerance (the step of the entity, at least 1 % of the value: a
    thermostat rounds to 0.5 K), cover position, slats and light brightness within 5 %.
    A cover that is still moving is ``wait``; writes that cannot be read back (move, data,
    free actions) are ``skip``. ``unavailable`` or a missing entity is a ``mismatch``."""
    if port_type not in (PortType.REAL, PortType.BOOL) or value is None:
        return VERIFY_SKIP, ""
    if state is None or state == "unavailable":
        return VERIFY_MISMATCH, "unavailable"
    domain = entity_id.partition(".")[0]
    if domain == "cover":
        return _cover_check(service, port_type, value, state, attributes)
    if service:
        return VERIFY_SKIP, state
    if port_type is PortType.REAL:
        num = float(value)  # type: ignore[arg-type]  # REAL value, a bad one must still raise
        if domain == "light":
            actual = light_percent(state, attributes)
            if actual is None:
                return VERIFY_MISMATCH, state
            return _within(actual, _clamp(num, (0.0, 100.0)), 5.0), f"{actual:g} %"
        if domain == "climate" or domain in SET_VALUE_DOMAINS:
            climate = domain == "climate"
            actual = _num(attributes.get("temperature")) if climate else _num(state)
            if actual is None:
                return VERIFY_MISMATCH, state
            step = _num(attributes.get("target_temp_step" if climate else "step"))
            want = _clamp(num, limits)
            tol = max(step or (0.5 if climate else 0.0), abs(want) * 0.01, 0.01)
            return _within(actual, want, tol), f"{actual:g}"
        return VERIFY_SKIP, state
    if domain in ON_OFF_DOMAINS:
        shown = parse_state(state, PortType.BOOL)
        if shown is None:
            return VERIFY_MISMATCH, state
        return (VERIFY_OK if shown == bool(value) else VERIFY_MISMATCH), state
    return VERIFY_SKIP, state


def _cover_check(
    service: str, port_type: PortType, value: Value, state: str, attributes: dict[str, Any]
) -> tuple[str, str]:
    if service == COVER_MOVE or (service and service not in COVER_SERVICES):
        return VERIFY_SKIP, state
    moving = state in ("opening", "closing")
    if port_type is PortType.BOOL:
        if state not in COVER_STATES:
            return VERIFY_MISMATCH, state
        want_open = bool(value)
        if moving and (state == "opening") != want_open:
            return VERIFY_WAIT, state  # still on its way the other direction
        ok = (state != "closed") == want_open
        return (VERIFY_OK if ok else VERIFY_MISMATCH), state
    attribute = COVER_SERVICES.get(service, COVER_SERVICES[COVER_POSITION])[1]
    actual = _num(attributes.get(attribute))
    if actual is None:
        return VERIFY_SKIP, state
    result = _within(actual, _clamp(float(value), (0.0, 100.0)), 5.0)  # type: ignore[arg-type]  # as above
    if result != VERIFY_OK and moving:
        return VERIFY_WAIT, f"{actual:g} %"
    return result, f"{actual:g} %"


class OutputGate:
    """Decides when an OUT block writes.

    - Writes only on change; REAL changes smaller than ``deadband`` are skipped, except 0 and
      the target's min/max (``bounds``), which are always written.
    - ``min_interval`` defers writes; the latest value is written when it expires.
    - Invalid (None): hold, or write ``fallback`` - but never before the first
      valid value, so a HA restart does not toggle actuators. With ``fallback_after`` (s) the
      fallback is written once the input has been invalid that long (counted from the start of
      the gate, so also before a first valid value) and not before.
    - ``force`` (network blocks: rising edge of TRIG) writes also an unchanged value.
    - ``adopt`` (the manager sets it for covers while their plan or sheet starts): a valid
      value is taken over as written instead of being written, so a start never moves a
      cover; later values compare with it.
    - A write counts as sent only when it went out: the ``write`` function returns False when
      the target is unavailable (the value stays pending until ``retry_now`` or the timer), a
      refusal reported later (``write_failed``) takes the value back. Both retry with a
      back-off (``RETRY_FIRST`` doubling up to ``RETRY_MAX``); a newer value replaces the
      pending one, so there is never a burst.
    - With ``verify_s`` the written value is checked after that time (``verify``): a mismatch is
      written once more, a second one is reported (``on_verified(False, shown)``); a match
      reports ``on_verified(True, shown)``.
    - ``safe`` (the SAFE input of the OUT block, a safety value such as "wind guard: up"): a
      valid value is written at once, also at the plan start (never adopted), ignoring
      ``deadband`` and ``min_interval``, and again on every rising edge of SAFE even when it is
      unchanged (the target may have been moved by hand meanwhile). With ``repeat_s`` the value
      is sent again every that many seconds while SAFE stays true, unless the read-back
      (``verify``) shows the target at the value or still on its way.
    - ``at_target`` (covers): a non-SAFE value the target already shows (same integer
      position, not moving) is counted as written without being sent, so the relay of a blind
      is not clicked; ``safe`` values are always sent.
    - A demo that holds the target blocks a write (``held`` keeps the value, ``release`` sends
      it after the demo).
    """

    def __init__(
        self,
        clock: Clock,
        write: Callable[[Value], bool | None],
        port_type: PortType,
        *,
        deadband: float = 0.0,
        min_interval: float = 0.0,
        fallback: Any = None,
        current: Value = None,
        fallback_after: float = 0.0,
        verify_s: float = 0.0,
        verify: Verifier | None = None,
        on_verified: Callable[[bool, str], None] | None = None,
        repeat_s: float = 0.0,
        at_target: Callable[[Value], bool] | None = None,
        bounds: Callable[[], tuple[float | None, float | None]] | None = None,
    ) -> None:
        self._at_target = at_target
        self._bounds = bounds
        self._clock = clock
        self._write = write
        self._type = port_type
        self._deadband = max(float(deadband or 0), 0.0)
        self._min_interval = max(float(min_interval or 0), 0.0)
        self._fallback = None if fallback in (None, "") else coerce(port_type, fallback)
        self._fallback_after = max(float(fallback_after or 0), 0.0)
        self._verify_s = max(float(verify_s or 0), 0.0)
        self._verify = verify
        self._on_verified = on_verified
        self._repeat_s = _repeat(repeat_s)
        self.last: Value = current  # last written (or current entity state)
        self.previous: Value = current  # value before the last write (event log: old value)
        self._last_time: float | None = None
        self._ever_valid = False
        self._pending: Value = None
        self._pending_force = False
        self._timer: Timer | None = None
        self.adopt = False
        #: the start computation is over: ``adopt`` ends with the first valid value
        self.adopt_until_valid = False
        #: counts the writes; a refusal reported later names the write it belongs to
        self.seq = 0
        #: the last value handed to the write function
        self.sent: Value = None
        #: why the running write is a repeat ("retry", "verify"), empty for a first attempt
        self.retrying = ""
        #: a value waits for the target (``retry_now`` or the back-off timer sends it);
        #: ``unavailable``: because the target is not available, not because it refused
        self.waiting = False
        self.unavailable = False
        self._retry_value: Value = None
        self._retry_timer: Timer | None = None
        self._backoff = RETRY_FIRST
        self._fallback_timer: Timer | None = None
        self._verify_timer: Timer | None = None
        self._attempt = 0
        self._waits = 0
        #: SAFE is true now; ``wanted`` is the newest valid value it applies to
        self.safe = False
        self.wanted: Value = None
        self._repeat_timer: Timer | None = None
        #: the value a demo blocked (the writer sets it), sent by ``release``
        self.held: Value = None
        if self._fallback is not None and self._fallback_after > 0:
            self._arm_fallback()

    def retune(
        self,
        *,
        deadband: float,
        min_interval: float,
        fallback: Any,
        fallback_after: float = 0.0,
        repeat_s: float | None = None,
    ) -> None:
        """New ``deadband``/``min_interval``/``fallback`` (changed params); what was written
        and a deferred write are kept."""
        if repeat_s is not None:
            self._repeat_s = _repeat(repeat_s)
            self._disarm_repeat()
            if self.safe and self.wanted is not None:
                self._arm_repeat()
        self._deadband = max(float(deadband or 0), 0.0)
        self._min_interval = max(float(min_interval or 0), 0.0)
        self._fallback = None if fallback in (None, "") else coerce(self._type, fallback)
        self._fallback_after = max(float(fallback_after or 0), 0.0)
        self._disarm_fallback()
        if self._fallback is not None and self._fallback_after > 0 and not self._ever_valid:
            self._arm_fallback()

    def update(self, value: Value, force: bool = False, safe: bool = False) -> None:
        exact = False
        was_safe, self.safe = self.safe, safe
        self.wanted = value
        if not safe or value is None:
            self._disarm_repeat()  # (an invalid value while SAFE holds: nothing to repeat)
        if safe and value is not None:
            first = not self._ever_valid  # (the start computation: compare with the entity)
            self._ever_valid = True
            self._end_adopt()
            self._disarm_fallback()
            rising = not was_safe
            if self._differs(value) or (rising and not first):
                self._emit(value)
            if rising or self._repeat_timer is None:
                self._arm_repeat()
            return
        if value is None:
            if self._fallback is None:
                return  # hold: a write min_interval put off still goes out
            if self._fallback_after > 0:
                self._arm_fallback()  # written when the input stayed invalid that long
                return
            if not self._ever_valid:
                return
            value, exact = self._fallback, True
        else:
            self._ever_valid = True
            self._disarm_fallback()
            if self.adopt:
                self._cancel()
                self._cancel_verify()
                self.last = value
                self._end_adopt()
                return
        self._apply(value, force, exact)

    def _end_adopt(self) -> None:
        if self.adopt_until_valid:
            self.adopt = self.adopt_until_valid = False

    def _same(self, value: Value) -> bool:
        if self._type is not PortType.DATA:
            return bool(value == self.last)
        return self.last is not None and _canonical(value) == _canonical(self.last)

    def _is_limit(self, value: Value) -> bool:
        """0 or the target's min/max: written even below the dead band."""
        if isinstance(value, bool) or not isinstance(value, int | float):
            return False
        if float(value) == 0.0:
            return True
        if self._bounds is None:
            return False
        try:
            return float(value) in [b for b in self._bounds() if b is not None]
        except (TypeError, ValueError):
            return False

    def _differs(self, value: Value) -> bool:
        return not self._same(value)

    def _apply(self, value: Value, force: bool, exact: bool) -> None:
        if not force and self._same(value):  # DATA: True and 1, 1 and 1.0 differ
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
            and not self._is_limit(value)
        ):
            return
        now = self._clock.now()
        if self._last_time is not None and now - self._last_time < self._min_interval:
            self._cancel_retry()  # the newest value is the one that goes out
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

    def _emit(self, value: Value, retry: str = "") -> None:
        self._cancel()
        self._cancel_verify()
        if self._at_target is not None and not self.safe and self._at_target(value):
            self.previous, self.last = self.last, value
            self._last_time = self._clock.now()
            self.waiting = False
            self._cancel_retry()
            return
        if not retry:
            self._backoff = RETRY_FIRST
            self._attempt = 0
            self._waits = 0
        saved = (self.previous, self.last, self._last_time)
        self.previous = self.last
        self.last = value
        self._last_time = self._clock.now()
        self.seq += 1
        self.sent = value
        self.retrying = retry
        try:
            result = self._write(value)
        finally:
            self.retrying = ""
        if result is False:  # the target is not available: nothing went out
            self.previous, self.last, self._last_time = saved
            self._wait(value, unavailable=True)
        elif not self.waiting:  # (a refusal inside the write already took the value back)
            self._schedule_verify(value)

    # -- lost writes ------------------------------------------------------------
    def _wait(self, value: Value, *, unavailable: bool) -> float:
        self._cancel_retry()
        self.waiting = True
        self.unavailable = unavailable
        self._retry_value = value
        delay, self._backoff = self._backoff, min(self._backoff * 2, RETRY_MAX)
        self._retry_timer = self._clock.call_later(delay, self._retry)
        return delay

    def write_failed(self, seq: int) -> float | None:
        """The target refused write number ``seq`` (reported later by the I/O adapter): the
        value counts as not written and is tried again after the back-off; returns that delay
        (None: a newer write replaced it, nothing to do)."""
        if seq != self.seq:
            return None
        self._cancel_verify()
        if self.last == self.sent:
            self.last = self.previous
        return self._wait(self.sent, unavailable=False)

    def retry_now(self) -> None:
        """The target may be available again: send the pending value at once."""
        if self.waiting:
            self._retry()

    def _retry(self) -> None:
        if self.waiting:  # (``_emit`` cancels the timer: this may be ``retry_now``)
            self._emit(self._retry_value, retry="retry")

    def _cancel_retry(self) -> None:
        self.waiting = self.unavailable = False
        self._retry_value = None
        if self._retry_timer is not None:
            self._retry_timer.cancel()
            self._retry_timer = None

    # -- safety value ---------------------------------------------------------------
    def _arm_repeat(self) -> None:
        if self._repeat_s > 0 and self._repeat_timer is None:
            self._repeat_timer = self._clock.call_later(self._repeat_s, self._repeat_due)

    def _disarm_repeat(self) -> None:
        if self._repeat_timer is not None:
            self._repeat_timer.cancel()
            self._repeat_timer = None

    def _repeat_due(self) -> None:
        """While SAFE: send the value again unless the target shows it (or is on its way)."""
        self._repeat_timer = None
        if not self.safe or self.wanted is None:
            return
        value = self.wanted
        if not self.waiting:  # (a write that waits for its target goes out by itself)
            result = self._verify(value)[0] if self._verify is not None else VERIFY_SKIP
            if result not in (VERIFY_OK, VERIFY_WAIT):
                self._attempt = 0
                self._emit(value, retry="repeat")
        self._arm_repeat()

    def release(self, restored: Value) -> None:
        """A demo that held the target is over and set it back to ``restored`` (None: unknown):
        from there on the gate compares with it, and what a demo blocked is written now (the
        ``min_interval`` counts from the restore; a safety value at once)."""
        held, self.held = self.held, None
        if restored is not None or held is not None:
            self._cancel()
            self.last = self.previous = restored
            self._last_time = self._clock.now()
        if held is None:
            return
        if self.safe:
            self._emit(held)
        else:
            self._apply(held, False, False)

    # -- fallback after a time ------------------------------------------------------
    def _arm_fallback(self) -> None:
        if self._fallback_timer is None:
            self._fallback_timer = self._clock.call_later(self._fallback_after, self._fallback_due)

    def _disarm_fallback(self) -> None:
        if self._fallback_timer is not None:
            self._fallback_timer.cancel()
            self._fallback_timer = None

    def _fallback_due(self) -> None:
        self._fallback_timer = None
        if self._fallback is not None:
            self._apply(self._fallback, False, True)

    # -- check after the write -----------------------------------------------------------
    def _schedule_verify(self, value: Value) -> None:
        if self._verify is not None and self._verify_s > 0:
            self._verify_timer = self._clock.call_later(self._verify_s, lambda: self._check(value))

    def _cancel_verify(self) -> None:
        if self._verify_timer is not None:
            self._verify_timer.cancel()
            self._verify_timer = None

    def _check(self, value: Value) -> None:
        self._verify_timer = None
        if self._verify is None or self.last != value:
            return
        result, shown = self._verify(value)
        if result == VERIFY_WAIT and self._waits < VERIFY_WAITS:
            self._waits += 1
            self._schedule_verify(value)
        elif result == VERIFY_OK:
            self._notify(True, shown)
        elif result in (VERIFY_MISMATCH, VERIFY_WAIT):
            if self._attempt == 0:
                self._attempt = 1
                self._emit(value, retry="verify")
            else:
                self._notify(False, shown)

    def _notify(self, ok: bool, shown: str) -> None:
        if self._on_verified is not None:
            self._on_verified(ok, shown)

    def _cancel(self) -> None:
        self._pending = None
        self._pending_force = False
        if self._timer is not None:
            self._timer.cancel()
            self._timer = None
        self._cancel_retry()

    def close(self) -> None:
        self._cancel()
        self._cancel_verify()
        self._disarm_fallback()
        self._disarm_repeat()
