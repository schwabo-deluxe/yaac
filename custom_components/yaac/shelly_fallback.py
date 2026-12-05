"""Repair issue when a floor heating Shelly runs in fallback mode.

The script (``shelly/fbh_pwm.js``) shows its mode in a virtual boolean ``boolean:<mode>`` ("FBH
fallback", see ``engine/shelly_fbh.py``), which the Shelly integration adds as a
``binary_sensor`` to the device. For every stored role (``shelly_provision.py``) this watches
that entity: ``on`` (the heartbeat from YAAC is missing, the thermostat input controls the room)
or ``unavailable`` / ``unknown`` (the Shelly cannot be reached) for longer than the grace period
raises the repair issue ``shelly_fallback_<role>`` / ``shelly_unreachable_<role>`` and one event
log entry (kind ``shelly``); ``off`` clears it. The grace covers a restart of Home Assistant or
YAAC (the Shelly may stay in fallback until the first heartbeat) and short blips. Roles whose
device is not in the Shelly integration are not watched.
"""

from __future__ import annotations

import logging
from collections.abc import Callable
from datetime import datetime
from typing import TYPE_CHECKING, Any

from homeassistant.const import STATE_OFF, STATE_ON
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import (
    EventStateChangedData,
    async_call_later,
    async_track_state_change_event,
)
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .data import loaded_data

if TYPE_CHECKING:
    from .shelly_provision import ShellyDevices

_LOGGER = logging.getLogger(__name__)

GRACE_S = 300.0
ISSUE_FALLBACK = "shelly_fallback"
ISSUE_UNREACHABLE = "shelly_unreachable"
ISSUES = (ISSUE_FALLBACK, ISSUE_UNREACHABLE)


def _kind(state: str | None) -> str | None:
    """Problem shown by the state of the fallback entity (None = normal)."""
    if state == STATE_ON:
        return ISSUE_FALLBACK
    if state == STATE_OFF:
        return None
    return ISSUE_UNREACHABLE  # unavailable, unknown, missing


class _Watch:
    """The state of one role."""

    def __init__(self, entity_id: str) -> None:
        self.entity_id = entity_id
        self.kind: str | None = None  # problem the timer / issue is about
        self.since: datetime | None = None
        self.cancel: Callable[[], None] | None = None
        self.raised = False


class FallbackWatch:
    def __init__(self, hass: HomeAssistant, devices: ShellyDevices) -> None:
        self.hass = hass
        self.devices = devices
        self.grace_s = GRACE_S
        self.watches: dict[str, _Watch] = {}
        self._unsub_states: Callable[[], None] | None = None
        self._unsub_registry: Callable[[], None] | None = None
        self._running = False

    # ------------------------------------------------------------------ lookup --
    def find_entity(self, stored: dict[str, Any]) -> str | None:
        """Entity id of the fallback boolean of a stored device (Shelly integration only)."""
        mac = str((stored.get("device") or {}).get("mac") or "")
        mode = stored.get("mode")
        if not mac or mode is None:
            return None
        wanted = (dr.CONNECTION_NETWORK_MAC, dr.format_mac(mac))
        dreg, ereg = dr.async_get(self.hass), er.async_get(self.hass)
        for entry in self.hass.config_entries.async_entries("shelly"):
            for device in dr.async_entries_for_config_entry(dreg, entry.entry_id):
                if wanted not in device.connections:
                    continue
                for ent in er.async_entries_for_device(ereg, device.id):
                    if (
                        ent.domain == "binary_sensor"
                        and f"-boolean:{mode}-" in f"-{ent.unique_id}-"
                    ):
                        return ent.entity_id
        return None

    # ----------------------------------------------------------------- control --
    @callback
    def start(self) -> None:
        self._running = True
        if self._unsub_registry is None:
            self._unsub_registry = self.hass.bus.async_listen(
                er.EVENT_ENTITY_REGISTRY_UPDATED, self._registry_changed
            )
        self.rescan()

    @callback
    def stop(self) -> None:
        self._running = False
        if self._unsub_registry is not None:
            self._unsub_registry()
            self._unsub_registry = None
        self._drop_states()
        for watch in self.watches.values():
            self._cancel(watch)
        self.watches.clear()

    @callback
    def _registry_changed(self, event: Event[Any]) -> None:
        ids = {w.entity_id for w in self.watches.values()}
        entity_id = str(event.data.get("entity_id") or "")
        if (
            entity_id in ids
            or event.data.get("old_entity_id") in ids
            or (event.data.get("action") == "create" and entity_id.startswith("binary_sensor."))
        ):
            self.rescan()

    @callback
    def _drop_states(self) -> None:
        if self._unsub_states is not None:
            self._unsub_states()
            self._unsub_states = None

    @callback
    def rescan(self) -> None:
        """Find the entities of all stored roles again (start, provision / replace, renamed or
        added entities); watches of unchanged entities keep their running grace period."""
        if not self._running:
            return
        found: dict[str, str] = {}
        for role, stored in self.devices.devices.items():
            entity_id = self.find_entity(stored)
            if entity_id:
                found[role] = entity_id
        for role in list(self.watches):
            if found.get(role) != self.watches[role].entity_id:
                self._forget(role)
        for role, entity_id in found.items():
            if role not in self.watches:
                self.watches[role] = _Watch(entity_id)
        self._drop_states()
        if self.watches:
            self._unsub_states = async_track_state_change_event(
                self.hass, [w.entity_id for w in self.watches.values()], self._changed
            )
        for role, watch in self.watches.items():
            self._update(role, watch, self.hass.states.get(watch.entity_id))

    @callback
    def _changed(self, event: Event[EventStateChangedData]) -> None:
        for role, watch in self.watches.items():
            if watch.entity_id == event.data["entity_id"]:
                self._update(role, watch, event.data["new_state"])

    # ------------------------------------------------------------------- state --
    @callback
    def _update(self, role: str, watch: _Watch, state: Any) -> None:
        kind = _kind(state.state if state is not None else None)
        if kind == watch.kind:
            return
        self._cancel(watch)
        if watch.raised:
            self._clear(role, watch, log=kind is None)
        watch.kind = kind
        if kind is None:
            watch.since = None
            return
        watch.since = getattr(state, "last_changed", None) or dt_util.utcnow()

        @callback
        def raise_it(_now: Any) -> None:
            watch.cancel = None
            # The state machine is already updated while its event may still be queued: only
            # raise if the entity really still shows this problem.
            current = self.hass.states.get(watch.entity_id)
            if _kind(current.state if current is not None else None) != kind:
                return
            self._raise(role, watch)

        watch.cancel = async_call_later(self.hass, self.grace_s, raise_it)

    @staticmethod
    @callback
    def _cancel(watch: _Watch) -> None:
        if watch.cancel is not None:
            watch.cancel()
            watch.cancel = None

    @callback
    def _forget(self, role: str) -> None:
        watch = self.watches.pop(role)
        self._cancel(watch)
        if watch.raised:
            self._clear(role, watch, log=False)

    @callback
    def _raise(self, role: str, watch: _Watch) -> None:
        if watch.kind is None:
            return
        from .shelly_provision import _slug

        since = dt_util.as_local(watch.since or dt_util.utcnow()).strftime("%Y-%m-%d %H:%M")
        ir.async_create_issue(
            self.hass,
            DOMAIN,
            f"{watch.kind}_{_slug(role)}",
            is_fixable=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key=watch.kind,
            translation_placeholders={"role": role, "since": since},
        )
        watch.raised = True
        what = "fallback" if watch.kind == ISSUE_FALLBACK else "unreachable"
        self._log(watch, f"{role}: {what} since {since}")

    @callback
    def _clear(self, role: str, watch: _Watch, *, log: bool = True) -> None:
        from .shelly_provision import _slug

        for key in ISSUES:
            ir.async_delete_issue(self.hass, DOMAIN, f"{key}_{_slug(role)}")
        watch.raised = False
        if log:
            self._log(watch, f"{role}: back to normal")

    @callback
    def _log(self, watch: _Watch, text: str) -> None:
        data = loaded_data(self.hass)
        if data is not None:
            data.events.log.add("shelly", entity=watch.entity_id, text=text)
        _LOGGER.info("shelly %s", text)
