"""Plan backup and restore (update flow, maintenance).

Actions ``yaac.backup_plans`` and ``yaac.restore_plans`` (always available) and, with the
remote status option "update check and plan backup" on, an automatic backup as soon as a new
update is pending (an ``update`` entity turns on or names a newer version). A bundle
(``engine/backup.py``) holds the stores ``yaac.plans`` and ``yaac.plans.history`` in Home
Assistant's store file format and goes to ``<config>/yaac_backups/``; the newest
``backup.KEEP`` bundles are kept. A restore backs up the current state first, unloads YAAC
(its stores are written), writes the bundle's stores and sets YAAC up again. For a rollback
to an older YAAC version, ``scripts/plan_backup.py restore`` writes them with HA stopped.
"""

from __future__ import annotations

import json
import logging
import os
import time
from collections.abc import Callable, Iterable, Mapping
from pathlib import Path
from typing import TYPE_CHECKING, Any

from homeassistant.const import EVENT_STATE_CHANGED
from homeassistant.const import __version__ as HA_VERSION
from homeassistant.core import Event, HomeAssistant, ServiceCall, SupportsResponse, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.storage import Store

from .const import CONF_REMOTE, CONF_REMOTE_UPDATES, DOMAIN, STORE_KEY, STORE_VERSION
from .engine import backup, update

if TYPE_CHECKING:
    from .data import YaacData

_LOGGER = logging.getLogger(__name__)

#: an update entity change is looked at after this delay (several change at once)
SETTLE_S = 30.0


def update_check_on(options: Mapping[str, Any]) -> bool:
    """The maintenance option: remote status on and "update check and plan backup" on."""
    return bool(options.get(CONF_REMOTE, False) and options.get(CONF_REMOTE_UPDATES, False))


def backup_dir(hass: HomeAssistant) -> Path:
    return Path(hass.config.path(backup.BACKUP_DIR))


def current_stores(data: YaacData) -> dict[str, dict[str, Any]]:
    """The YAAC stores as they are in memory now (newer than the delayed writes on disk)."""
    plans = {
        "plans": data.manager.dump(),
        "types": data.manager.dump_types(),
        "snippets": data.snippets,
        "last_good": data.manager.last_good,
    }
    return {
        backup.STORE_PLANS: backup.store_file(STORE_KEY, plans, STORE_VERSION),
        backup.STORE_HISTORY: backup.store_file(
            f"{STORE_KEY}.history", data.history.history.snapshot(), STORE_VERSION
        ),
    }


def update_entities(hass: HomeAssistant) -> list[dict[str, Any]]:
    """The ``update`` entities as plain dicts (``update.update_details`` input)."""
    return [
        {"entity_id": s.entity_id, "state": s.state, "attributes": dict(s.attributes)}
        for s in hass.states.async_all("update")
    ]


def _write(folder: Path, name: str, bundle: dict[str, Any]) -> str:
    folder.mkdir(parents=True, exist_ok=True)
    name = backup.unique_name(name, (p.name for p in folder.iterdir()))
    tmp = folder / f".{name}.tmp"
    tmp.write_text(json.dumps(bundle, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tmp, folder / name)
    for old in backup.prune(p.name for p in folder.iterdir()):
        (folder / old).unlink(missing_ok=True)
    return name


async def async_backup(
    hass: HomeAssistant,
    data: YaacData,
    reason: str,
    yaac_version: str,
    pending: Iterable[tuple[str, str]] = (),
) -> tuple[str, dict[str, Any]]:
    """Write a bundle; (file name, bundle without the stores)."""
    now = time.time()
    bundle = backup.make_bundle(
        stores=current_stores(data),
        created=now,
        reason=reason,
        versions={"yaac": yaac_version, "ha": HA_VERSION},
        pending=pending,
    )
    name = backup.bundle_name(now, bundle["reason"], yaac_version)
    name = await hass.async_add_executor_job(_write, backup_dir(hass), name, bundle)
    _LOGGER.info("plan backup written: %s (%s)", name, bundle["counts"])
    return name, {k: v for k, v in bundle.items() if k != "stores"}


def _read(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def _newest_pending(folder: Path) -> set[tuple[str, str]]:
    """Pending updates recorded in the newest automatic bundle (known after a restart)."""
    if not folder.is_dir():
        return set()
    names = sorted(
        (
            p.name
            for p in folder.iterdir()
            if backup.is_bundle_name(p.name) and "-update-" in p.name
        ),
        key=backup.bundle_key,
        reverse=True,
    )
    for name in names[:1]:
        try:
            raw = _read(folder / name)
            return {(str(e), str(v)) for e, v in raw.get("pending") or []}
        except (OSError, ValueError, TypeError):
            return set()
    return set()


async def async_restore(hass: HomeAssistant, name: str, yaac_version: str) -> dict[str, Any]:
    """Restore a bundle of ``yaac_backups`` (see the module doc); the bundle summary."""
    from .data import loaded_data

    path = backup_dir(hass) / name
    if not backup.is_bundle_name(name) or not await hass.async_add_executor_job(path.is_file):
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="backup_not_found",
            translation_placeholders={"file": name},
        )
    try:
        bundle = await hass.async_add_executor_job(_read, path)
    except (OSError, ValueError) as err:
        problems = [str(err)]
    else:
        problems = backup.check_bundle(bundle)
    if problems:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="backup_invalid",
            translation_placeholders={"file": name, "error": "; ".join(problems)},
        )
    entry = next(iter(hass.config_entries.async_entries(DOMAIN)), None)
    data = loaded_data(hass)
    if data is not None:
        await async_backup(hass, data, "pre_restore", yaac_version)
    if entry is not None and data is not None:
        # unload writes the current stores; the restored ones are written after it
        await hass.config_entries.async_unload(entry.entry_id)
    for key, store in bundle["stores"].items():
        await Store[dict[str, Any]](
            hass, int(store["version"]), key, minor_version=int(store.get("minor_version", 1))
        ).async_save(dict(store["data"]))
    if entry is not None and data is not None:
        await hass.config_entries.async_setup(entry.entry_id)
    _LOGGER.warning("plans restored from %s", name)
    return {k: v for k, v in bundle.items() if k != "stores"}


def async_register_services(hass: HomeAssistant, yaac_version: Callable[[], str]) -> None:
    """``yaac.backup_plans`` and ``yaac.restore_plans``."""
    import voluptuous as vol

    from .data import loaded_data

    async def backup_service(_call: ServiceCall) -> dict[str, Any]:
        data = loaded_data(hass)
        if data is None:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_loaded")
        try:
            name, info = await async_backup(hass, data, "manual", yaac_version())
        except OSError as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="backup_failed",
                translation_placeholders={"error": str(err)},
            ) from err
        return {"file": name, **info}

    async def restore_service(call: ServiceCall) -> dict[str, Any]:
        info = await async_restore(hass, str(call.data["file"]).strip(), yaac_version())
        return {"file": call.data["file"], **info}

    hass.services.async_register(
        DOMAIN, "backup_plans", backup_service, supports_response=SupportsResponse.OPTIONAL
    )
    hass.services.async_register(
        DOMAIN,
        "restore_plans",
        restore_service,
        schema=vol.Schema({vol.Required("file"): str}),
        supports_response=SupportsResponse.OPTIONAL,
    )


class UpdateBackup:
    """Automatic plan backup when a new update is pending (maintenance option)."""

    def __init__(
        self,
        hass: HomeAssistant,
        data: YaacData,
        options: Callable[[], Mapping[str, Any]],
        yaac_version: str,
    ) -> None:
        self.hass = hass
        self.data = data
        self._options = options
        self.yaac_version = yaac_version
        #: (entity, latest version) already covered by a backup
        self.known: set[tuple[str, str]] | None = None
        self.last_file: str | None = None
        self._unsubs: list[Callable[[], None]] = []
        self._timer: Callable[[], None] | None = None

    @callback
    def start(self) -> None:
        """Watch the update entities while the option is on (start and option changes)."""
        self.stop()
        if not update_check_on(self._options()):
            return

        @callback
        def changed(event: Event) -> None:
            if str(event.data.get("entity_id", "")).startswith("update."):
                self._schedule()

        self._unsubs.append(self.hass.bus.async_listen(EVENT_STATE_CHANGED, changed))
        self._schedule(0)

    @callback
    def stop(self) -> None:
        while self._unsubs:
            self._unsubs.pop()()
        if self._timer is not None:
            self._timer()
            self._timer = None

    @callback
    def _schedule(self, delay: float = SETTLE_S) -> None:
        if self._timer is not None:
            return

        @callback
        def fire(_now: Any) -> None:
            self._timer = None
            self.hass.async_create_background_task(self.async_check(), "yaac update backup")

        self._timer = async_call_later(self.hass, delay, fire)

    async def async_check(self) -> str | None:
        """Back up when a pending update is not covered yet; the file name or None."""
        if self.known is None:
            self.known = await self.hass.async_add_executor_job(
                _newest_pending, backup_dir(self.hass)
            )
        keys = backup.pending_keys(update.update_details(update_entities(self.hass)))
        if not keys - self.known:
            return None
        try:
            name, _info = await async_backup(
                self.hass, self.data, "update", self.yaac_version, pending=keys
            )
        except OSError:
            _LOGGER.exception("automatic plan backup failed")
            return None
        self.known = keys
        self.last_file = name
        return name
