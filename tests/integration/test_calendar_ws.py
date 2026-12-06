"""yaac/calendar/*: list, create, update and delete events of a calendar entity through the
websocket (fake writable and read-only calendar entities)."""

from __future__ import annotations

import datetime as dt
from typing import Any

from homeassistant.components.calendar import CalendarEntity, CalendarEntityFeature, CalendarEvent
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from test_init import _setup as setup_yaac

from custom_components.yaac.calendar_ws import event_kwargs, parse_when

ALL = (
    CalendarEntityFeature.CREATE_EVENT
    | CalendarEntityFeature.UPDATE_EVENT
    | CalendarEntityFeature.DELETE_EVENT
)


class FakeCalendar(CalendarEntity):
    def __init__(self, name: str, features: CalendarEntityFeature) -> None:
        self._attr_name = name
        self._attr_supported_features = features
        self.events: dict[str, CalendarEvent] = {}
        self.n = 0

    @property
    def event(self) -> CalendarEvent | None:
        return None

    async def async_get_events(
        self, hass: HomeAssistant, start_date: dt.datetime, end_date: dt.datetime
    ) -> list[CalendarEvent]:
        return [
            e
            for e in self.events.values()
            if e.start_datetime_local < end_date and e.end_datetime_local > start_date
        ]

    async def async_create_event(self, **kwargs: Any) -> None:
        self.n += 1
        uid = f"u{self.n}"
        self.events[uid] = CalendarEvent(
            start=kwargs["dtstart"],
            end=kwargs["dtend"],
            summary=kwargs["summary"],
            description=kwargs.get("description"),
            location=kwargs.get("location"),
            uid=uid,
        )

    async def async_update_event(
        self,
        uid: str,
        event: dict[str, Any],
        recurrence_id: str | None = None,
        recurrence_range: str | None = None,
    ) -> None:
        if uid not in self.events:
            raise ValueError("no such event")
        self.events[uid] = CalendarEvent(
            start=event["dtstart"],
            end=event["dtend"],
            summary=event["summary"],
            description=event.get("description"),
            location=event.get("location"),
            uid=uid,
        )

    async def async_delete_event(
        self,
        uid: str,
        recurrence_id: str | None = None,
        recurrence_range: str | None = None,
    ) -> None:
        del self.events[uid]


async def _setup(hass: HomeAssistant) -> tuple[FakeCalendar, FakeCalendar]:
    await setup_yaac(hass)
    assert await async_setup_component(hass, "calendar", {})
    writable = FakeCalendar("yaac_test_w", ALL)
    readonly = FakeCalendar("yaac_test_r", CalendarEntityFeature(0))
    await hass.data["calendar"].async_add_entities([writable, readonly])
    readonly.events["x"] = CalendarEvent(
        start=dt_util.now() + dt.timedelta(days=1),
        end=dt_util.now() + dt.timedelta(days=2),
        summary="Read only",
        uid="x",
    )
    await hass.async_block_till_done()
    return writable, readonly


async def _call(ws: Any, n: int, type_: str, **kw: Any) -> dict[str, Any]:
    await ws.send_json({"id": n, "type": f"yaac/calendar/{type_}", **kw})
    return await ws.receive_json()  # type: ignore[no-any-return]


def test_parse_and_kwargs() -> None:
    assert parse_when("2026-12-24") == dt.date(2026, 12, 24)
    naive = parse_when("2026-12-24T10:00:00")
    assert isinstance(naive, dt.datetime) and naive.tzinfo is not None
    ok = event_kwargs({"summary": "a", "start": "2026-12-24", "end": "2026-12-25"})
    assert ok["dtstart"] == dt.date(2026, 12, 24) and "description" not in ok


async def test_create_list_update_delete(hass: HomeAssistant, hass_ws_client: Any) -> None:
    writable, _ = await _setup(hass)
    ws = await hass_ws_client(hass)
    ent = "calendar.yaac_test_w"
    start = (dt_util.now() + dt.timedelta(days=2)).replace(microsecond=0)
    event = {
        "summary": "Vacation",
        "start": start.isoformat(),
        "end": (start + dt.timedelta(hours=3)).isoformat(),
        "description": "beach",
    }
    assert (await _call(ws, 1, "create", entity_id=ent, event=event))["success"]
    day = (start + dt.timedelta(days=2)).date()
    allday = {"summary": "Guests", "start": day.isoformat(), "end": str(day + dt.timedelta(1))}
    assert (await _call(ws, 2, "create", entity_id=ent, event=allday))["success"]

    rng = {"start": dt_util.now().isoformat(), "end": (start + dt.timedelta(days=30)).isoformat()}
    res = await _call(ws, 3, "events", entity_id=ent, **rng)
    assert res["success"]
    assert res["result"]["features"] == {"create": True, "update": True, "delete": True}
    first, second = res["result"]["events"]
    assert (first["summary"], first["all_day"], first["description"]) == (
        "Vacation",
        False,
        "beach",
    )
    assert (second["summary"], second["all_day"], second["start"]) == (
        "Guests",
        True,
        day.isoformat(),
    )

    changed = {**event, "summary": "Trip"}
    assert (await _call(ws, 4, "update", entity_id=ent, uid=first["uid"], event=changed))["success"]
    assert writable.events[first["uid"]].summary == "Trip"
    assert (await _call(ws, 5, "delete", entity_id=ent, uid=second["uid"]))["success"]
    res = await _call(ws, 6, "events", entity_id=ent, **rng)
    assert [e["summary"] for e in res["result"]["events"]] == ["Trip"]


async def test_read_only_and_unknown_calendar(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    ws = await hass_ws_client(hass)
    ent = "calendar.yaac_test_r"
    now = dt_util.now()
    event = {"summary": "x", "start": now.isoformat(), "end": (now + dt.timedelta(1)).isoformat()}
    res = await _call(
        ws, 1, "events", entity_id=ent, start=now.isoformat(), end=str(now + dt.timedelta(30))
    )
    assert res["result"]["features"] == {"create": False, "update": False, "delete": False}
    assert len(res["result"]["events"]) == 1
    for n, (kind, extra) in enumerate(
        [
            ("create", {"event": event}),
            ("update", {"uid": "x", "event": event}),
            ("delete", {"uid": "x"}),
        ],
        start=2,
    ):
        res = await _call(ws, n, kind, entity_id=ent, **extra)
        assert not res["success"] and res["error"]["code"] == "not_supported"
    res = await _call(ws, 9, "delete", entity_id="calendar.nope", uid="x")
    assert res["error"]["code"] == "not_found"


async def test_invalid_requests(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    ws = await hass_ws_client(hass)
    ent = "calendar.yaac_test_w"
    now = dt_util.now()
    bad = {"summary": "x", "start": now.isoformat(), "end": (now - dt.timedelta(1)).isoformat()}
    res = await _call(ws, 1, "create", entity_id=ent, event=bad)
    assert res["error"]["code"] == "invalid_format"
    mixed = {"summary": "x", "start": "2026-12-24", "end": now.isoformat()}
    assert (await _call(ws, 2, "create", entity_id=ent, event=mixed))["error"][
        "code"
    ] == "invalid_format"
    res = await _call(
        ws, 3, "events", entity_id=ent, start=now.isoformat(), end=str(now + dt.timedelta(1000))
    )
    assert res["error"]["code"] == "invalid_format"
    res = await _call(
        ws, 4, "update", entity_id=ent, uid="nope", event={**bad, "end": str(now + dt.timedelta(1))}
    )
    assert not res["success"] and res["error"]["code"] == "failed"


async def test_admin_only(hass: HomeAssistant, hass_ws_client: Any, hass_admin_user: Any) -> None:
    await _setup(hass)
    hass_admin_user.groups = []  # a plain user
    ws = await hass_ws_client(hass)
    now = dt_util.now()
    res = await _call(
        ws,
        1,
        "events",
        entity_id="calendar.yaac_test_w",
        start=now.isoformat(),
        end=str(now + dt.timedelta(1)),
    )
    assert not res["success"] and res["error"]["code"] == "unauthorized"
