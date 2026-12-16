"""Runtime data of the loaded config entry (``entry.runtime_data``)."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass, field
from typing import TYPE_CHECKING, Any

from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN

if TYPE_CHECKING:
    from homeassistant.helpers.storage import Store

    from .engine.manager import Manager
    from .events import EventStore
    from .ha_io import HassIO
    from .history import HistoryStore
    from .plan_backup import UpdateBackup
    from .remote_status import RemoteStatus
    from .trace_store import TraceStore


@dataclass
class YaacData:
    """Everything the websocket API, the platforms and the actions need."""

    manager: Manager
    store: Store[dict[str, Any]]
    io: HassIO
    persist: Callable[[], None]
    events: EventStore
    #: plan revision history
    history: HistoryStore
    snippets: list[dict[str, Any]] = field(default_factory=list)
    builtin_snippets: list[dict[str, Any]] = field(default_factory=list)
    unsub_start: Callable[[], None] | None = None
    #: plan ids with an open repair issue
    issues: set[str] = field(default_factory=set)
    #: reference names with an open "no running publisher" repair issue
    ref_issues: set[str] = field(default_factory=set)
    #: ids of the open repair issues of central blocks (plan stopped, missing target)
    central_issues: set[str] = field(default_factory=set)
    #: last seen plan status per plan (push notification on a change to error/fallback)
    notified: dict[str, str] = field(default_factory=dict)
    #: ids of the open "entity does not follow" repair issues (OUT blocks with ``verify_s``)
    verify_issues: set[str] = field(default_factory=set)
    #: remote status reporter (maintenance option)
    remote: RemoteStatus | None = None
    #: automatic plan backup on a new pending update (maintenance option)
    update_backup: UpdateBackup | None = None
    #: debug recording (``engine/trace.py``) and its file
    trace: TraceStore | None = None
    #: entity key prefixes of renamed blocks, ``("plan.old.", "plan.new.")``; ``rename_gen``
    #: counts the renames, so each platform re-keys its live entities once (``exposed.py``)
    key_renames: list[tuple[str, str]] = field(default_factory=list)
    rename_gen: int = 0


type YaacConfigEntry = ConfigEntry[YaacData]


@callback
def loaded_data(hass: HomeAssistant) -> YaacData | None:
    """Runtime data of the loaded YAAC entry (None while none is loaded)."""
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.state is ConfigEntryState.LOADED:
            data: YaacData = entry.runtime_data
            return data
    return None
