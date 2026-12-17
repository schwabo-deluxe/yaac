"""Home Assistant adapter for the plan manager (state reads, listeners, service calls)."""

from __future__ import annotations

import json
import logging
from collections.abc import Callable
from typing import Any

from homeassistant.core import Context, Event, HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import event as event_helpers
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .engine import ask, net, net_in, net_poll
from .engine import prices as pr
from .engine.io import (
    COVER_MOVE,
    COVER_POSITION,
    COVER_SERVICES,
    ON_OFF_DOMAINS,
    SET_VALUE_DOMAINS,
    cover_move_action,
    entity_value,
    parse_state,
    written_check,
)
from .engine.series import (
    HOUR,
    SUM_ATTRIBUTES,
    SeriesRequest,
    ahead_hours,
    compass_degrees,
    forecast_values,
    hourly_buckets,
    hourly_means,
    is_weather,
    sensor_series,
    series_attribute,
    series_points,
)
from .engine.types import PortType, Value
from .origin import classify

_LOGGER = logging.getLogger(__name__)

#: fired before each write; the service call runs in its context (logbook: "caused by")
EVENT_WRITE = "yaac_write"
#: translation keys of a question issue without and with its own title
ASK_ISSUE_KEYS = ("ask", "ask_titled")
#: how many contexts of its own writes YAAC remembers
OWN_CONTEXTS = 512


class HassIO:
    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        #: repair issue id of an open question -> where its answer goes (ASK blocks)
        self._answers: dict[str, Callable[[str, str], None]] = {}
        #: blocks whose offloaded computation failed (logged once each)
        self._compute_failed: set[str] = set()
        #: ids of the contexts of the latest writes (to tell YAAC's own echo from other changes)
        self._own: dict[str, None] = {}

    def read(self, entity_id: str, attribute: str, port_type: PortType, match: str = "") -> Value:
        state = self.hass.states.get(entity_id)
        if state is None:
            return None
        return entity_value(
            entity_id, state.state, dict(state.attributes), attribute, port_type, match
        )

    def subscribe(
        self, entity_id: str, cb: Callable[[], None], reports: bool = False
    ) -> Callable[[], None]:
        @callback
        def changed(event: Event[Any]) -> None:
            cb()

        unsub = async_track_state_change_event(self.hass, [entity_id], changed)
        track_reports = getattr(event_helpers, "async_track_state_report_event", None)
        if not reports or track_reports is None:
            return unsub
        # an unchanged value written again (``last_reported``) is a sign of life too
        unsub_reports = track_reports(self.hass, [entity_id], changed)

        def cancel() -> None:
            unsub()
            unsub_reports()

        return cancel

    def origin(self, entity_id: str) -> str | None:
        """Who caused the latest state of the entity: ``yaac`` (an echo of a write of YAAC),
        ``user``, ``automation`` or ``other`` (see ``origin.classify``); None: no state."""
        state = self.hass.states.get(entity_id)
        if state is None:
            return None
        ctx = state.context
        return classify(ctx.id, ctx.parent_id, ctx.user_id, self._own)

    def age(self, entity_id: str) -> float | None:
        """Seconds since the entity last reported (``last_reported``, else ``last_updated``)."""
        state = self.hass.states.get(entity_id)
        if state is None:
            return None
        when = getattr(state, "last_reported", None) or state.last_updated
        return max(0.0, (dt_util.utcnow() - when).total_seconds())

    def available(self, entity_id: str) -> bool:
        """False while the entity does not exist or is unavailable: Home Assistant skips such an
        entity in a service call without an error, so a write would be lost."""
        state = self.hass.states.get(entity_id)
        return state is not None and state.state != "unavailable"

    def raw_state(self, entity_id: str) -> tuple[str, dict[str, Any]] | None:
        """State text and attributes of an entity (None when missing)."""
        state = self.hass.states.get(entity_id)
        return None if state is None else (state.state, dict(state.attributes))

    def verify(
        self, entity_id: str, service: str, port_type: PortType, value: Value
    ) -> tuple[str, str]:
        """Does the entity show ``value`` (as written with ``service``)? ``(result, what it
        shows)``, see ``engine.io.written_check``."""
        state = self.hass.states.get(entity_id)
        attributes = dict(state.attributes) if state else {}
        return written_check(
            entity_id,
            service,
            port_type,
            value,
            state.state if state else None,
            attributes,
            value_limits(entity_id, attributes),
        )

    def write(
        self,
        entity_id: str,
        service: str,
        port_type: PortType,
        value: Value,
        on_error: Callable[[str], None] | None = None,
        origin: dict[str, Any] | None = None,
    ) -> None:
        """Call the service for ``value``; a refused call goes to ``on_error``.

        With ``origin`` a ``yaac_write`` event is fired first and the service is called in
        its context, so the HA logbook shows the state change as caused by the YAAC plan.
        """
        state = self.hass.states.get(entity_id)
        limits = value_limits(entity_id, dict(state.attributes) if state else {})
        call = service_for(entity_id, service, port_type, value, limits)
        if call is None:
            _LOGGER.warning("yaac: no service to write %s to %s", value, entity_id)
            if on_error is not None:
                on_error(f"no service to write {value} to {entity_id}")
            return
        domain, name, data = call
        context = Context()
        self._own[context.id] = None
        while len(self._own) > OWN_CONTEXTS:
            del self._own[next(iter(self._own))]
        if origin is not None:
            self.hass.bus.async_fire(
                EVENT_WRITE,
                {**origin, "target": entity_id or service, "value": value},
                context=context,
            )
        self.hass.async_create_task(
            self._call(domain, name, data, context, on_error), eager_start=True
        )

    def net_link(self, kind: str, params: dict[str, Any], report: net.Done) -> net.NetLink:
        """Link of a network block (HTTP, UDP, MQTT, WebSocket, TCP), see ``net_io``."""
        from .net_io import make_link

        return make_link(self.hass, kind, params, report)

    def net_listen(
        self,
        kind: str,
        params: dict[str, Any],
        deliver: net_in.Deliver,
        status: net_in.Status,
    ) -> net_in.NetListener:
        """Listener of a receiver block (MQTT, UDP, webhook, SSE), see ``net_listen``."""
        from .net_listen import make_listener

        return make_listener(self.hass, kind, params, deliver, status)

    def net_poll(self, kind: str, params: dict[str, Any]) -> net_poll.PollLink:
        """Link of a poller block (HTTP, Modbus read), see ``poll_io``."""
        from .poll_io import make_poll_link

        return make_poll_link(self.hass, kind, params)

    # -- questions (ASK) ------------------------------------------------------
    def notify(
        self, service: str, data: dict[str, Any], on_error: Callable[[str], None] | None = None
    ) -> None:
        """Call a notify action (``notify.mobile_app_<phone>``) without blocking."""
        domain, _, name = service.partition(".")
        self.hass.async_create_task(
            self._call(domain, name, data, None, on_error), eager_start=True
        )

    def ask_listen(self, prefix: str, deliver: Callable[[str], None]) -> Callable[[], None]:
        """Tapped notification buttons (Companion app event) of one ASK block."""

        @callback
        def heard(event: Event[Any]) -> None:
            action = event.data.get("action")
            if isinstance(action, str) and action.startswith(prefix):
                deliver(action)

        return self.hass.bus.async_listen(ask.EVENT, heard)

    def ask_issue(self, issue_id: str, issue: dict[str, Any]) -> None:
        """Create or update the repair issue of a question (kept over a restart)."""
        create_ask_issue(self.hass, issue_id, issue)

    def ask_issue_delete(self, issue_id: str) -> None:
        ir.async_delete_issue(self.hass, DOMAIN, issue_id)

    def ask_answers(self, issue_id: str, answer: Callable[[str, str], None]) -> Callable[[], None]:
        self._answers[issue_id] = answer

        def unsub() -> None:
            if self._answers.get(issue_id) is answer:
                del self._answers[issue_id]

        return unsub

    def answer_issue(self, issue_id: str, nonce: str, key: str) -> bool:
        """The answer chosen in the fix flow of ``issue_id`` (repairs.py); False when no
        running block waits for it."""
        answer = self._answers.get(issue_id)
        if answer is None:
            return False
        answer(nonce, key)
        return True

    def fetch_hourly(
        self,
        request: SeriesRequest,
        done: Callable[[list[float] | None, list[float] | None, int], None],
    ) -> None:
        """Fetch ``request``; ``done(values, offsets, past)`` (``past``: the number of leading
        history values), ``done(None, None, 0)`` when it fails."""

        async def run() -> None:
            result: tuple[list[float], list[float], int] | None
            try:
                result = await self._hourly(request)
            except Exception as err:  # noqa: BLE001 - a failed fetch only invalidates the block
                _LOGGER.warning("yaac: forecast %s failed: %s", request.entity_id, err)
                result = None
            done(*(result or (None, None, 0)))

        self.hass.async_create_task(run(), eager_start=True)

    def compute(self, block_id: str, fn: Callable[[], Any], done: Callable[[Any], None]) -> None:
        """Run a block's long computation in an executor thread; ``done(result)`` on the event
        loop, ``done(None)`` when it raised (logged once per ``block_id``, ``plan/block``,
        until it succeeds again)."""

        async def run() -> None:
            try:
                result = await self.hass.async_add_executor_job(fn)
            except Exception:  # noqa: BLE001 - a failed job counts as no result
                if block_id not in self._compute_failed:
                    self._compute_failed.add(block_id)
                    _LOGGER.exception("yaac: computation of %s failed", block_id)
                result = None
            else:
                self._compute_failed.discard(block_id)
            done(result)

        self.hass.async_create_task(run(), eager_start=True)

    def fetch_prices(self, request: pr.PriceRequest, done: Callable[[Any], None]) -> None:
        """Fetch a price series; ``done((points, unit))`` or ``done(None)`` when it fails."""

        async def run() -> None:
            result: tuple[list[tuple[float, float]], str] | None
            try:
                result = await self._prices(request)
            except Exception as err:  # noqa: BLE001 - a failed fetch keeps the old series
                _LOGGER.warning("yaac: prices %s failed: %s", request.entity_id, err)
                result = None
            done(result)

        self.hass.async_create_task(run(), eager_start=True)

    def favorite_colors(self, entity_id: str, colours: list[dict[str, Any]]) -> None:
        """Write the favourite colours of a light entity (entity registry option ``light`` /
        ``favorite_colors``, the other light options stay); nothing for an unregistered entity."""
        reg = er.async_get(self.hass)
        entry = reg.async_get(entity_id)
        if entry is None or not colours:
            return
        opts = dict(entry.options.get("light") or {})
        if opts.get("favorite_colors") == colours:
            return
        reg.async_update_entity_options(entity_id, "light", {**opts, "favorite_colors": colours})

    async def _prices(self, req: pr.PriceRequest) -> tuple[list[tuple[float, float]], str] | None:
        """Raw ``(points, unit)``: ``auto`` picks the source from the platform of the entity
        (``tibber`` / ``nordpool`` = their actions, anything else = attributes)."""
        now = dt_util.utcnow().timestamp()
        entry = er.async_get(self.hass).async_get(req.entity_id)
        source = req.source
        if source == "auto":
            platform = entry.platform if entry is not None else ""
            source = platform if platform in ("tibber", "nordpool") else "attribute"
        if source == "tibber":
            return await self._tibber_prices(req, now)
        if source == "nordpool":
            config_entry = entry.config_entry_id if entry is not None else None
            return await self._nordpool_prices(req, now, config_entry)
        state = self.hass.states.get(req.entity_id)
        if state is None:
            return None
        pts = pr.attribute_points(state.attributes, req.attribute, now, _timestamp)
        unit = str(state.attributes.get("unit_of_measurement") or "")
        return (pts, unit) if pts else None

    async def _tibber_prices(
        self, req: pr.PriceRequest, now: float
    ) -> tuple[list[tuple[float, float]], str] | None:
        """``tibber.get_prices`` from local midnight for ``days`` days; home = ``select``,
        else the first one. Prices in currency/kWh, all-in."""

        def iso(ts: float) -> str:
            return dt_util.as_local(dt_util.utc_from_timestamp(ts)).isoformat()

        resp = await self.hass.services.async_call(
            "tibber",
            "get_prices",
            {"start": iso(pr.midnight(now)), "end": iso(pr.midnight(now, req.days))},
            blocking=True,
            return_response=True,
        )
        homes = (resp or {}).get("prices") or {}
        if not isinstance(homes, dict) or not homes:
            return None
        key = req.select if req.select in homes else next(iter(homes))
        pts = pr.points(homes.get(key) or [], _timestamp)
        return (pts, "currency/kWh") if pts else None

    async def _nordpool_prices(
        self, req: pr.PriceRequest, now: float, config_entry: str | None
    ) -> tuple[list[tuple[float, float]], str] | None:
        """Nord Pool (core): one action call per day (``get_price_indices_for_date`` with
        15-minute resolution, older cores ``get_prices_for_date``); area = ``select``, else the
        first; tomorrow may fail before publication. Prices in currency/MWh."""
        if not config_entry:
            return None
        indices = self.hass.services.has_service("nordpool", "get_price_indices_for_date")
        service = "get_price_indices_for_date" if indices else "get_prices_for_date"
        pts: list[tuple[float, float]] = []
        for day in range(req.days):
            date = dt_util.as_local(dt_util.utc_from_timestamp(pr.midnight(now, day))).date()
            data: dict[str, Any] = {"config_entry": config_entry, "date": date.isoformat()}
            if req.select:
                data["areas"] = [req.select.upper()]
            if indices:
                data["resolution"] = 15
            try:
                resp = await self.hass.services.async_call(
                    "nordpool", service, data, blocking=True, return_response=True
                )
            except Exception:
                if day == 0:
                    raise
                continue  # tomorrow not published yet
            areas = resp or {}
            if not isinstance(areas, dict) or not areas:
                continue
            key = req.select.upper() if req.select.upper() in areas else next(iter(areas))
            pts += pr.points(areas.get(key) or [], _timestamp)
        return (pts, "currency/MWh") if pts else None

    async def _hourly(self, req: SeriesRequest) -> tuple[list[float], list[float], int] | None:
        """``(values, solar offsets, number of history values)``; history hours have offset 0."""
        now = dt_util.utcnow().timestamp()
        values: list[float] = []
        offsets: list[float] = []
        if req.hours_back <= 0 and req.hours_ahead <= 0:
            cur = self._current(req)
            return None if cur is None else (cur, [0.0], 0)
        if req.hours_back > 0:
            past = await self._history(req, now - req.hours_back * HOUR, now)
            if all(v is None for v in past):
                return None
            values += past
            offsets += [0.0] * len(past)
        past = len(values)
        if req.hours_ahead > 0 and ahead_hours(req, now) > 0:
            ahead, ahead_off = await self._forecast(req, now)
            if all(v is None for v in ahead):
                return None
            values += ahead
            offsets += ahead_off
        return (values, offsets, past) if values else None

    async def samples(
        self,
        entity_id: str,
        attribute: str,
        port_type: PortType,
        match: str,
        start: float,
        end: float,
    ) -> list[tuple[float, Value]]:
        """Recorded state/attribute values from ``start`` to ``end``, incl. the value at start."""
        from homeassistant.components.recorder import get_instance, history

        states = await get_instance(self.hass).async_add_executor_job(
            lambda: history.get_significant_states(
                self.hass,
                dt_util.utc_from_timestamp(start),
                dt_util.utc_from_timestamp(end),
                [entity_id],
                include_start_time_state=True,
                significant_changes_only=False,
                minimal_response=False,
                no_attributes=False,
            )
        )
        out: list[tuple[float, Value]] = []
        for st in states.get(entity_id, []):
            if not hasattr(st, "attributes"):
                continue
            v = entity_value(entity_id, st.state, dict(st.attributes), attribute, port_type, match)
            t = max(st.last_updated.timestamp(), start)
            if out and out[-1][1] == v:
                continue
            out.append((t, v))
        return out

    def _current(self, req: SeriesRequest) -> list[float] | None:
        """0 h back and 0 h ahead: the current value of the history source."""
        entity = req.history_entity or req.entity_id
        attr = req.field if not req.history_entity and is_weather(req.entity_id) else ""
        st = self.hass.states.get(entity)
        if st is None:
            return None
        raw = st.attributes.get(attr) if attr else st.state
        v = parse_state(raw, PortType.REAL)
        if v is None:
            v = compass_degrees(raw)
        return None if v is None else [float(v)]

    async def _history(self, req: SeriesRequest, start: float, end: float) -> list[float | None]:
        from homeassistant.components.recorder import get_instance, history

        entity = req.history_entity or req.entity_id
        attr = req.field if not req.history_entity and is_weather(req.entity_id) else ""
        states = await get_instance(self.hass).async_add_executor_job(
            history.state_changes_during_period,
            self.hass,
            dt_util.utc_from_timestamp(start),
            dt_util.utc_from_timestamp(end),
            entity,
        )
        samples: list[tuple[float, float | None]] = []
        for st in states.get(entity, []):
            raw = st.attributes.get(attr) if attr else st.state
            v = parse_state(raw, PortType.REAL)
            if v is None:
                v = compass_degrees(raw)
            samples.append((st.last_updated.timestamp(), None if v is None else float(v)))
        return hourly_means(samples, start, end)

    async def _forecast(
        self, req: SeriesRequest, now: float
    ) -> tuple[list[float | None], list[float]]:
        key = req.field
        if is_weather(req.entity_id):
            wstate = self.hass.states.get(req.entity_id)
            if wstate is None or wstate.state in ("unavailable", "unknown"):
                # integration not loaded yet: a service call would log an HA error
                _LOGGER.debug("yaac: %s not available, no forecast fetched", req.entity_id)
                return forecast_values([], req, now, key, _timestamp, solar=True)
            resp = await self.hass.services.async_call(
                "weather",
                "get_forecasts",
                {"entity_id": req.entity_id, "type": "hourly"},
                blocking=True,
                return_response=True,
            )
            entries = ((resp or {}).get(req.entity_id) or {}).get("forecast") or []
            return forecast_values(entries, req, now, key, _timestamp, solar=True)
        points: list[tuple[float, float]] = []
        total = False
        for entity in (req.entity_id, *req.more_entities):
            state = self.hass.states.get(entity)
            if state is not None:
                raw = sensor_series(state.attributes, req.attribute)
                total = total or series_attribute(state.attributes, req.attribute) in SUM_ATTRIBUTES
                points += series_points(raw, _timestamp)
        values = hourly_buckets(sorted(points), now, ahead_hours(req, now), total)
        return values, [0.0] * len(values)

    async def _call(
        self,
        domain: str,
        name: str,
        data: dict[str, Any],
        context: Context | None = None,
        on_error: Callable[[str], None] | None = None,
    ) -> None:
        try:
            await self.hass.services.async_call(domain, name, data, blocking=True, context=context)
        except Exception as err:  # noqa: BLE001 - a failed write must not stop the plan
            _LOGGER.warning("yaac: %s.%s %s failed: %s", domain, name, data, err)
            if on_error is not None:
                on_error(f"{domain}.{name}: {err}")


Limits = tuple[float | None, float | None]

#: attributes holding the accepted value range per domain
LIMIT_ATTRS = {
    "climate": ("min_temp", "max_temp"),
    "number": ("min", "max"),
    "input_number": ("min", "max"),
}


def _timestamp(raw: str) -> float | None:
    when = dt_util.parse_datetime(raw)
    return None if when is None else when.timestamp()


def value_limits(entity_id: str, attributes: dict[str, Any]) -> Limits:
    """Accepted range of a number/climate entity from its attributes (None = open)."""
    keys = LIMIT_ATTRS.get(entity_id.partition(".")[0])
    if keys is None:
        return None, None

    def num(key: str) -> float | None:
        try:
            return float(attributes[key])
        except (KeyError, TypeError, ValueError):
            return None

    return num(keys[0]), num(keys[1])


def clamp(value: float, limits: Limits) -> float:
    lo, hi = limits
    if lo is not None and value < lo:
        return lo
    if hi is not None and value > hi:
        return hi
    return value


def service_for(
    entity_id: str,
    service: str,
    port_type: PortType,
    value: Value,
    limits: Limits = (None, None),
) -> tuple[str, str, dict[str, Any]] | None:
    """Pick the service call for writing ``value`` to ``entity_id``.

    Numbers written to climate/number/input_number are clamped to ``limits`` (the entity's
    accepted range), so e.g. a frost setpoint of 7 °C becomes the thermostat's minimum.
    Numbers written to a light set its brightness in % (rounded, 0 = off).
    Numbers written to a cover set its position in % (0–100, rounded; with the action
    ``cover.set_cover_tilt_position`` the slat tilt; with ``cover.move`` the sign picks
    open/close/stop), a bool opens or closes it.
    A DATA value (OUT_DATA) is the data of ``service``; ``entity_id`` (if set) is the target.
    """
    data: dict[str, Any] = {"entity_id": entity_id}
    if port_type is PortType.DATA:  # OUT_DATA: the value is the data of the action
        domain, _, name = service.partition(".")
        if not domain or not name or not isinstance(value, dict):
            return None
        return domain, name, {**value, **data} if entity_id else dict(value)
    if service == COVER_MOVE and port_type is PortType.REAL:
        return "cover", cover_move_action(value), data
    if service in COVER_SERVICES and port_type is PortType.REAL:
        key = COVER_SERVICES[service][0]
        pct = round(clamp(float(value or 0), (0.0, 100.0)))
        return "cover", service.partition(".")[2], {**data, key: pct}
    if service:
        domain, _, name = service.partition(".")
        if not name:
            return None
        return domain, name, {**data, "value": value}
    domain = entity_id.partition(".")[0]
    if domain == "climate" and port_type is PortType.REAL:
        return domain, "set_temperature", {**data, "temperature": clamp(float(value or 0), limits)}
    if domain == "light" and port_type is PortType.REAL:
        pct = round(clamp(float(value or 0), (0.0, 100.0)))
        if pct <= 0:
            return domain, "turn_off", data
        return domain, "turn_on", {**data, "brightness_pct": pct}
    if domain == "cover" and port_type is PortType.REAL:
        return service_for(entity_id, COVER_POSITION, port_type, value)
    if domain == "cover" and port_type is PortType.BOOL:
        return domain, "open_cover" if value else "close_cover", data
    if domain in SET_VALUE_DOMAINS:
        return domain, "set_value", {**data, "value": clamp(float(value or 0), limits)}
    if port_type is PortType.BOOL and domain in ON_OFF_DOMAINS:
        return domain, "turn_on" if value else "turn_off", data
    return None


@callback
def create_ask_issue(hass: HomeAssistant, issue_id: str, issue: dict[str, Any]) -> None:
    """The repair issue of a question: fixable, the fix flow offers its buttons."""
    title = str(issue.get("title") or "")
    message = str(issue.get("message") or "")
    ir.async_create_issue(
        hass,
        DOMAIN,
        issue_id,
        is_fixable=True,
        is_persistent=True,
        severity=ir.IssueSeverity.WARNING,
        translation_key=ASK_ISSUE_KEYS[bool(title)],
        translation_placeholders={"title": title, "message": message},
        data={
            "nonce": str(issue.get("nonce") or ""),
            "buttons": json.dumps(issue.get("buttons") or []),
            "title": title,
            "message": message,
        },
    )
