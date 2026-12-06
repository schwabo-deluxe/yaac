"""Websocket API to maintain a Home Assistant calendar from the CALENDAR block dialog:
``yaac/calendar/events`` (list a range) and ``yaac/calendar/create`` / ``update`` / ``delete``.
Admin only. They take the same path as the core commands ``calendar/event/*``: the calendar
entity's own ``async_get_events`` / ``async_create_event`` / ``async_update_event`` /
``async_delete_event``, guarded by ``CalendarEntityFeature``; an entity that lacks the feature
(a read-only Google or CalDAV calendar) gives the error ``not_supported``, the editor disables
the action (``events`` reports the features)."""

from __future__ import annotations

import logging
import re
from datetime import date, datetime, timedelta
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util

_LOGGER = logging.getLogger(__name__)

DOMAIN = "calendar"
#: longest range one ``events`` call lists
MAX_RANGE = timedelta(days=400)
_DATE = re.compile(r"\d{4}-\d{2}-\d{2}")
#: feature flags of ``CalendarEntityFeature`` (values are fixed by Home Assistant)
CREATE_EVENT, DELETE_EVENT, UPDATE_EVENT = 1, 2, 4

_ENTITY = vol.All(str, vol.Match(r"^calendar\.[a-z0-9_]+$"))
_EVENT = vol.Schema(
    {
        vol.Required("summary"): vol.All(str, vol.Length(min=1, max=255)),
        vol.Required("start"): str,
        vol.Required("end"): str,
        vol.Optional("description"): str,
        vol.Optional("location"): str,
    }
)
_RECURRENCE = {vol.Optional("recurrence_id"): vol.Any(None, str)}


class CalendarError(Exception):
    """A request that cannot be served: ``code`` is the websocket error code."""

    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code


def parse_when(raw: str) -> date | datetime:
    """``2026-12-24`` is a date (all-day), anything else a date-time (naive = local time)."""
    if _DATE.fullmatch(raw.strip()):
        return date.fromisoformat(raw.strip())
    when = dt_util.parse_datetime(raw.strip())
    if when is None:
        raise CalendarError("invalid_format", f"not a date or date-time: {raw!r}")
    if when.tzinfo is None:
        return when.replace(tzinfo=dt_util.get_default_time_zone())
    return dt_util.as_local(when)


def show_when(when: date | datetime) -> str:
    if isinstance(when, datetime):
        return dt_util.as_local(when).isoformat()
    return when.isoformat()


def event_kwargs(event: dict[str, Any]) -> dict[str, Any]:
    """The arguments of ``async_create_event`` / ``async_update_event`` for a request event
    (all-day: ``end`` is the first day after the event, as Home Assistant has it)."""
    try:
        start, end = parse_when(event["start"]), parse_when(event["end"])
    except ValueError as err:
        raise CalendarError("invalid_format", str(err)) from err
    if isinstance(start, datetime) != isinstance(end, datetime):
        raise CalendarError("invalid_format", "start and end must both be dates or date-times")
    if end <= start:
        raise CalendarError("invalid_format", "the end must be after the start")
    out: dict[str, Any] = {"dtstart": start, "dtend": end, "summary": event["summary"]}
    for key in ("description", "location"):
        if key in event:
            out[key] = event[key]
    return out


def event_json(ev: Any) -> dict[str, Any]:
    """A ``CalendarEvent`` for the editor."""
    return {
        "uid": ev.uid,
        "recurrence_id": ev.recurrence_id,
        "rrule": ev.rrule,
        "recurring": bool(ev.rrule or ev.recurrence_id),
        "summary": ev.summary,
        "description": ev.description or "",
        "location": ev.location or "",
        "start": show_when(ev.start),
        "end": show_when(ev.end),
        "all_day": not isinstance(ev.start, datetime),
    }


def _entity(hass: Any, entity_id: str) -> Any:
    component = hass.data.get(DOMAIN)
    entity = component.get_entity(entity_id) if component is not None else None
    if entity is None:
        raise CalendarError(websocket_api.ERR_NOT_FOUND, f"unknown calendar {entity_id}")
    return entity


def features(entity: Any) -> dict[str, bool]:
    flags = int(entity.supported_features or 0)
    return {
        "create": bool(flags & CREATE_EVENT),
        "update": bool(flags & UPDATE_EVENT),
        "delete": bool(flags & DELETE_EVENT),
    }


def _need(entity: Any, feature: str) -> None:
    if not features(entity)[feature]:
        raise CalendarError(
            websocket_api.ERR_NOT_SUPPORTED, f"this calendar does not support to {feature} events"
        )


def _handler(feature: str | None, work: Any) -> Any:
    """``async_response`` handler: finds the entity, checks the feature, maps errors."""

    @websocket_api.async_response
    async def handle(hass: Any, conn: Any, msg: dict[str, Any]) -> None:
        try:
            entity = _entity(hass, msg["entity_id"])
            if feature is not None:
                _need(entity, feature)
            conn.send_result(msg["id"], await work(hass, entity, msg))
        except CalendarError as err:
            conn.send_error(msg["id"], err.code, str(err))
        except (HomeAssistantError, ValueError) as err:
            _LOGGER.warning("calendar %s: %s", msg["type"], err)
            conn.send_error(msg["id"], "failed", str(err))

    return handle


async def _events(hass: Any, entity: Any, msg: dict[str, Any]) -> dict[str, Any]:
    try:
        start, end = parse_when(msg["start"]), parse_when(msg["end"])
    except ValueError as err:
        raise CalendarError("invalid_format", str(err)) from err
    if not isinstance(start, datetime):
        start = dt_util.start_of_local_day(start)
    if not isinstance(end, datetime):
        end = dt_util.start_of_local_day(end)
    if end <= start or end - start > MAX_RANGE:
        raise CalendarError("invalid_format", "range: the end must follow the start, 400 days max")
    found = await entity.async_get_events(hass, start, end)
    found = sorted(found, key=lambda e: (e.start_datetime_local, e.summary))
    return {"features": features(entity), "events": [event_json(e) for e in found]}


async def _create(hass: Any, entity: Any, msg: dict[str, Any]) -> None:
    await entity.async_create_event(**event_kwargs(msg["event"]))


async def _update(hass: Any, entity: Any, msg: dict[str, Any]) -> None:
    await entity.async_update_event(
        msg["uid"],
        event_kwargs(msg["event"]),
        recurrence_id=msg.get("recurrence_id") or None,
        recurrence_range=msg.get("recurrence_range") or None,
    )


async def _delete(hass: Any, entity: Any, msg: dict[str, Any]) -> None:
    await entity.async_delete_event(
        msg["uid"],
        recurrence_id=msg.get("recurrence_id") or None,
        recurrence_range=msg.get("recurrence_range") or None,
    )


def _command(name: str, schema: dict[Any, Any], handler: Any) -> Any:
    handler = websocket_api.require_admin(handler)
    return websocket_api.websocket_command({vol.Required("type"): name, **schema})(handler)


ws_events = _command(
    "yaac/calendar/events",
    {
        vol.Required("entity_id"): _ENTITY,
        vol.Required("start"): str,
        vol.Required("end"): str,
    },
    _handler(None, _events),
)
ws_create = _command(
    "yaac/calendar/create",
    {vol.Required("entity_id"): _ENTITY, vol.Required("event"): _EVENT},
    _handler("create", _create),
)
ws_update = _command(
    "yaac/calendar/update",
    {
        vol.Required("entity_id"): _ENTITY,
        vol.Required("uid"): str,
        vol.Required("event"): _EVENT,
        vol.Optional("recurrence_range"): vol.Any(None, str),
        **_RECURRENCE,
    },
    _handler("update", _update),
)
ws_delete = _command(
    "yaac/calendar/delete",
    {
        vol.Required("entity_id"): _ENTITY,
        vol.Required("uid"): str,
        vol.Optional("recurrence_range"): vol.Any(None, str),
        **_RECURRENCE,
    },
    _handler("delete", _delete),
)

COMMANDS = (ws_events, ws_create, ws_update, ws_delete)
