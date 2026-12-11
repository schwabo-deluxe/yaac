"""Remote status (maintenance): collect health data, send it to the collector.

Integration option, not a plan: it works while plans are broken. A heartbeat every interval,
an extra report at once on a new error (rate-limited, ``engine/status.py``). Sent with HA's
aiohttp session as a signed HTTPS POST; a failure is retried with backoff and then shown on
the diagnostic sensor "Remote status", never raised into Home Assistant and never blocking
the plans. What is sent: (no entity states or values, no presence).
"""

from __future__ import annotations

import asyncio
import logging
import time
from collections.abc import Callable, Mapping
from datetime import datetime
from typing import TYPE_CHECKING, Any

import aiohttp
from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.const import __version__ as HA_VERSION
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.dispatcher import async_dispatcher_connect, async_dispatcher_send
from homeassistant.util import dt as dt_util
from yarl import URL

from .const import (
    CONF_REMOTE,
    CONF_REMOTE_CUSTOMER,
    CONF_REMOTE_INTERVAL,
    CONF_REMOTE_SECRET,
    CONF_REMOTE_TOKEN,
    CONF_REMOTE_UPDATES,
    CONF_REMOTE_URL,
    DEFAULT_REMOTE_INTERVAL,
    REMOTE_INTERVAL_RANGE,
)
from .engine import status, update
from .engine.clock import Clock
from .plan_backup import update_entities

if TYPE_CHECKING:
    from .data import YaacData

_LOGGER = logging.getLogger(__name__)

#: dispatcher signal after each send attempt (the sensor updates)
SIGNAL_REMOTE = "yaac_remote_status"
#: seconds per request
TIMEOUT = 15.0
#: waits before the second and third attempt (seconds)
RETRY_DELAYS: tuple[float, ...] = (5.0, 30.0)
#: the backup list (it may ask cloud agents) is read at most this often (seconds)
BACKUP_CACHE = 3600.0
#: event log kinds that may mean a new error: re-check at once
_POKE_KINDS = ("block_error", "plan")


def https_url(url: str) -> bool:
    """Only https URLs with a host are accepted (no plain http, the token is in a header)."""
    try:
        parsed = URL(url.strip())
    except ValueError:
        return False
    return parsed.scheme == "https" and bool(parsed.host)


def remote_config(options: Mapping[str, Any]) -> dict[str, Any] | None:
    """The remote status settings when the option is on and complete, else None."""
    if not options.get(CONF_REMOTE, False):
        return None
    url = str(options.get(CONF_REMOTE_URL, "") or "").strip()
    customer = str(options.get(CONF_REMOTE_CUSTOMER, "") or "").strip()
    token = str(options.get(CONF_REMOTE_TOKEN, "") or "")
    secret = str(options.get(CONF_REMOTE_SECRET, "") or "")
    if not https_url(url) or not customer or not token or not secret:
        return None
    try:
        minutes = int(options.get(CONF_REMOTE_INTERVAL, DEFAULT_REMOTE_INTERVAL))
    except (TypeError, ValueError):
        minutes = DEFAULT_REMOTE_INTERVAL
    minutes = min(max(minutes, REMOTE_INTERVAL_RANGE[0]), REMOTE_INTERVAL_RANGE[1])
    return {
        "url": url,
        "customer": customer,
        "token": token,
        "secret": secret,
        "interval": minutes * 60.0,
        "update_check": bool(options.get(CONF_REMOTE_UPDATES, False)),
    }


def addons_list(hass: HomeAssistant) -> list[dict[str, Any]] | None:
    """Installed Supervisor add-ons (slug, name, state), None without the Supervisor."""
    if "hassio" not in hass.config.components:
        return None
    try:
        from homeassistant.components import hassio

        getter = getattr(hassio, "get_addons_list", None) or getattr(hassio, "get_apps_list", None)
        return None if getter is None else list(getter(hass))
    except Exception:  # noqa: BLE001 - not ready or another HA version: unknown
        _LOGGER.debug("remote status: add-on list not readable", exc_info=True)
        return None


class RemoteStatus:
    """Collects the report from the plan manager and HA and sends it on schedule."""

    def __init__(
        self,
        hass: HomeAssistant,
        data: YaacData,
        clock: Clock,
        options: Callable[[], Mapping[str, Any]],
        yaac_version: str,
    ) -> None:
        self.hass = hass
        self.data = data
        self.clock = clock
        self._options = options
        self.yaac_version = yaac_version
        self.started = time.monotonic()
        #: what the sensor shows
        self.result: dict[str, Any] = {
            "state": "disabled",
            "last_ok": None,
            "last_error": None,
            "last_attempt": None,
            "last_reason": None,
        }
        self.config: dict[str, Any] | None = None
        self.scheduler: status.ReportScheduler | None = None
        #: event log seq of the last report that reached the collector
        self.last_seq = data.events.log.seq
        self._unsubs: list[Callable[[], None]] = []
        self._task: asyncio.Task[None] | None = None
        self._backup: tuple[float, datetime | None] | None = None

    # -- life cycle -----------------------------------------------------------
    @callback
    def start(self) -> None:
        """Start sending when the option is on (called when HA runs and on option changes)."""
        self.stop()
        self.config = remote_config(self._options())
        if self.config is None:
            self._set(state="disabled")
            return
        self._set(state="pending")
        from .exposed import SIGNAL_PLANS_CHANGED

        self.scheduler = status.ReportScheduler(
            self.clock, self.config["interval"], self._keys, self._start_send
        )
        self._unsubs.append(async_dispatcher_connect(self.hass, SIGNAL_PLANS_CHANGED, self._poke))
        self._unsubs.append(self.data.events.log.add_listener(self._on_log))
        self.scheduler.start()

    @callback
    def stop(self) -> None:
        if self.scheduler is not None:
            self.scheduler.stop()
            self.scheduler = None
        while self._unsubs:
            self._unsubs.pop()()
        if self._task is not None and not self._task.done():
            self._task.cancel()
        self._task = None

    @callback
    def _poke(self) -> None:
        if self.scheduler is not None:
            self.scheduler.poke()

    @callback
    def _on_log(self, entry: dict[str, Any]) -> None:
        if entry.get("kind") in _POKE_KINDS:
            # after the manager finished its change (status, issues)
            self.hass.loop.call_soon(self._poke)

    # -- sending --------------------------------------------------------------
    @callback
    def _start_send(self, reason: str) -> None:
        self._task = self.hass.async_create_background_task(
            self._scheduled(reason), "yaac remote status"
        )

    async def _scheduled(self, reason: str) -> None:
        sched = self.scheduler
        keys: frozenset[str] = frozenset()
        ok = False
        try:
            ok, keys = await self.async_send(reason)
        finally:
            if sched is not None and sched is self.scheduler:
                sched.done(keys, ok)

    async def async_send(self, reason: str) -> tuple[bool, frozenset[str]]:
        """Build and send one report; (reached the collector, error keys of the report).
        Never raises (except cancellation)."""
        config = self.config or remote_config(self._options())
        if config is None:
            return False, frozenset()
        error: str | None
        keys: frozenset[str] = frozenset()
        last_seq = self.last_seq
        try:
            report, last_seq = await self.async_build(reason, config)
            keys = status.error_keys(report)
            error = await self._post(config, status.encode(report))
        except asyncio.CancelledError:
            raise
        except Exception as err:  # noqa: BLE001 - the report must never break HA
            _LOGGER.exception("remote status: report failed")
            error = f"{type(err).__name__}: {err}"
        now = dt_util.utcnow().isoformat()
        if error is None:
            self.last_seq = last_seq
            self._set(state="ok", last_ok=now, last_attempt=now, last_reason=reason)
            return True, keys
        _LOGGER.warning("remote status: report not delivered: %s", error)
        self._set(state="error", last_error=error, last_attempt=now, last_reason=reason)
        return False, keys

    async def _post(self, config: Mapping[str, Any], body: bytes) -> str | None:
        """POST with retries (network errors, 5xx, 429); None on success, else the error."""
        session = async_get_clientsession(self.hass)
        error = "not sent"
        for delay in (0.0, *RETRY_DELAYS):
            if delay:
                await asyncio.sleep(delay)
            hdrs = status.headers(
                config["token"], config["secret"], config["customer"], body, time.time()
            )
            try:
                async with session.post(
                    config["url"],
                    data=body,
                    headers=hdrs,
                    timeout=aiohttp.ClientTimeout(total=TIMEOUT),
                ) as resp:
                    if 200 <= resp.status < 300:
                        return None
                    error = f"HTTP {resp.status}"
                    if resp.status < 500 and resp.status != 429:
                        return error  # rejected (token, signature ...): a retry does not help
            except (aiohttp.ClientError, TimeoutError) as err:
                error = f"{type(err).__name__}: {err}".rstrip(": ")
        return error

    @callback
    def _set(self, **changes: Any) -> None:
        self.result.update(changes)
        async_dispatcher_send(self.hass, SIGNAL_REMOTE)

    # -- collecting -----------------------------------------------------------
    def _plans(self) -> list[status.PlanInfo]:
        out = []
        for state in self.data.manager.plans.values():
            rt = state.runtime
            out.append(
                status.PlanInfo(
                    id=state.id,
                    name=str(state.data.get("name") or ""),
                    enabled=bool(state.data.get("enabled", False)),
                    status=state.status,
                    rev=int(state.data.get("rev", 0) or 0),
                    error=state.error,
                    block_errors=dict(rt.errors) if rt is not None else {},
                    origin=state.data.get("origin") or None,
                )
            )
        return out

    def _keys(self) -> frozenset[str]:
        plans = [
            {
                "id": p.id,
                "status": p.status,
                "block_errors": [{"block": b} for b in p.block_errors],
            }
            for p in self._plans()
        ]
        return status.error_keys(
            {"plans": plans, "issues": [f"plan_{i}" for i in self.data.issues]}
        )

    def _unavailable(self) -> set[str]:
        """Entities of the enabled plans that are unavailable, unknown or missing."""
        out: set[str] = set()
        for state in self.data.manager.plans.values():
            if not state.data.get("enabled", False):
                continue
            plan = state.flat.flat if state.flat is not None else state.plan
            if plan is None:
                continue
            for entity in status.plan_entities((b.type, b.params) for b in plan.blocks):
                st = self.hass.states.get(entity)
                if st is None or st.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
                    out.add(entity)
        return out

    def _updates(self) -> list[str]:
        return [s.entity_id for s in self.hass.states.async_all("update") if s.state == "on"]

    async def _backup_age(self) -> float | None:
        """Age of the newest backup (s); None without the backup integration or backups."""
        manager: Any = self.hass.data.get("backup")
        if manager is None:
            return None
        newest: datetime | None = None
        try:
            last = manager.config.data.last_completed_automatic_backup
            if isinstance(last, datetime):
                newest = last
        except Exception:  # noqa: BLE001 - another HA version: no automatic backup info
            pass
        now_mono = time.monotonic()
        if self._backup is None or now_mono - self._backup[0] > BACKUP_CACHE:
            listed: datetime | None = None
            try:
                async with asyncio.timeout(30):
                    backups, _errors = await manager.async_get_backups()
                for backup in backups.values():
                    when = dt_util.parse_datetime(str(backup.date))
                    if when is not None and (listed is None or when > listed):
                        listed = when
            except Exception:  # noqa: BLE001 - backups unreadable: report what is known
                _LOGGER.debug("remote status: backup list not readable", exc_info=True)
            self._backup = (now_mono, listed)
        listed = self._backup[1]
        if listed is not None and (newest is None or listed > newest):
            newest = listed
        if newest is None:
            return None
        return max((dt_util.utcnow() - newest).total_seconds(), 0.0)

    async def async_build(
        self, reason: str, config: Mapping[str, Any] | None = None
    ) -> tuple[dict[str, Any], int]:
        """The report and the newest event log seq it counted."""
        config = config or self.config or remote_config(self._options()) or {}
        log = self.data.events.log
        events, last_seq = status.count_events(log.entries, self.last_seq)
        report = status.build_report(
            customer=str(config.get("customer", "")),
            now=time.time(),
            reason=reason,
            interval_s=float(config.get("interval", DEFAULT_REMOTE_INTERVAL * 60)),
            yaac_version=self.yaac_version,
            ha_version=HA_VERSION,
            updates=self._updates(),
            plans=self._plans(),
            issues=[f"plan_{i}" for i in self.data.issues],
            unavailable=self._unavailable(),
            events=events,
            backup_age_s=await self._backup_age(),
            uptime_s=time.monotonic() - self.started,
            tailscale_connected=update.tailscale_state(addons_list(self.hass)),
            update_details=(
                update.update_details(update_entities(self.hass))
                if config.get("update_check")
                else None
            ),
        )
        return report, last_seq
