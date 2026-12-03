"""Plan backup bundle (before updates, for a rollback). No homeassistant imports.

A bundle is one JSON file with the YAAC stores in Home Assistant's store file format, so a
restore can write them back unchanged (also by an older YAAC version, with HA stopped:
``scripts/plan_backup.py``)::

    {
      "format": "yaac-plan-backup", "format_version": 1,
      "created": "2026-12-03T10:00:00Z", "reason": "manual" | "update" | "pre_restore",
      "versions": {"yaac": "0.21.0", "ha": "2026.11.3"},
      "pending": [["update.yaac_update", "0.22.0"], ...],
      "counts": {"plans": 4, "types": 1, "revisions": 37},
      "stores": {
        "yaac.plans": {"version": 1, "minor_version": 1, "key": "yaac.plans", "data": {...}},
        "yaac.plans.history": {...}
      }
    }

``yaac.plans`` holds plans, block types, snippets and the last working versions,
``yaac.plans.history`` the revision history (earlier versions, deleted plans). Retained
block states and the event log are not part of it (runtime data, not configuration).
"""

from __future__ import annotations

import re
from collections.abc import Iterable, Mapping
from datetime import UTC, datetime
from typing import Any

FORMAT = "yaac-plan-backup"
FORMAT_VERSION = 1
#: the stores a bundle holds; ``yaac.plans`` is required
STORE_PLANS = "yaac.plans"
STORE_HISTORY = "yaac.plans.history"
STORE_KEYS = (STORE_PLANS, STORE_HISTORY)
#: bundle reasons
REASONS = ("manual", "update", "pre_restore")
#: folder below the HA config dir
BACKUP_DIR = "yaac_backups"
#: automatic and manual bundles kept (the oldest are removed)
KEEP = 20

_NAME = re.compile(r"^yaac-plans-(\d{8}-\d{6})-[A-Za-z0-9_.-]+\.json$")


def store_file(
    key: str, data: Mapping[str, Any], version: int = 1, minor: int = 1
) -> dict[str, Any]:
    """A store in Home Assistant's file format (``.storage/<key>``)."""
    return {"version": version, "minor_version": minor, "key": key, "data": dict(data)}


def make_bundle(
    *,
    stores: Mapping[str, Mapping[str, Any]],
    created: float,
    reason: str,
    versions: Mapping[str, str],
    pending: Iterable[tuple[str, str]] = (),
) -> dict[str, Any]:
    """The bundle dict; ``stores`` maps store keys to store files (``store_file``)."""
    plans = (stores.get(STORE_PLANS) or {}).get("data") or {}
    history = (stores.get(STORE_HISTORY) or {}).get("data") or {}
    revisions = history.get("plans") if isinstance(history, Mapping) else None
    n_revisions = 0
    if isinstance(revisions, Mapping):  # plan id -> list of archived revisions
        for entries in revisions.values():
            if isinstance(entries, list):
                n_revisions += len(entries)
    return {
        "format": FORMAT,
        "format_version": FORMAT_VERSION,
        "created": datetime.fromtimestamp(created, UTC)
        .isoformat(timespec="seconds")
        .replace("+00:00", "Z"),
        "reason": reason if reason in REASONS else "manual",
        "versions": {str(k): str(v) for k, v in versions.items()},
        "pending": sorted([str(e), str(v)] for e, v in pending),
        "counts": {
            "plans": len(plans.get("plans") or []),
            "types": len(plans.get("types") or []),
            "revisions": n_revisions,
        },
        "stores": {k: dict(stores[k]) for k in STORE_KEYS if k in stores},
    }


def check_bundle(bundle: Any) -> list[str]:
    """Problems of a bundle (empty = it can be restored)."""
    if not isinstance(bundle, Mapping):
        return ["not a JSON object"]
    problems = []
    if bundle.get("format") != FORMAT:
        problems.append("not a YAAC plan backup")
    version = bundle.get("format_version")
    if not isinstance(version, int) or version > FORMAT_VERSION:
        problems.append(f"unknown format version {version!r}")
    stores = bundle.get("stores")
    if not isinstance(stores, Mapping) or STORE_PLANS not in stores:
        problems.append(f"store {STORE_PLANS} missing")
        return problems
    for key, store in stores.items():
        if key not in STORE_KEYS:
            problems.append(f"unexpected store {key}")
            continue
        if (
            not isinstance(store, Mapping)
            or store.get("key") != key
            or not isinstance(store.get("version"), int)
            or not isinstance(store.get("data"), Mapping)
        ):
            problems.append(f"store {key} is not a store file")
    data = stores[STORE_PLANS].get("data") if isinstance(stores[STORE_PLANS], Mapping) else None
    if isinstance(data, Mapping) and not isinstance(data.get("plans", []), list):
        problems.append("plans is not a list")
    return problems


def bundle_name(created: float, reason: str, yaac_version: str) -> str:
    """File name ``yaac-plans-<UTC yyyymmdd-HHMMSS>-<reason>-<version>.json``."""
    stamp = datetime.fromtimestamp(created, UTC).strftime("%Y%m%d-%H%M%S")
    version = re.sub(r"[^A-Za-z0-9.]", "_", yaac_version or "unknown")
    return f"yaac-plans-{stamp}-{reason}-{version}.json"


def unique_name(name: str, existing: Iterable[str]) -> str:
    """``name``, or with ``-2``, ``-3`` ... before ``.json`` when taken (same second)."""
    taken = set(existing)
    if name not in taken:
        return name
    stem = name.removesuffix(".json")
    n = 2
    while f"{stem}-{n}.json" in taken:
        n += 1
    return f"{stem}-{n}.json"


def is_bundle_name(name: str) -> bool:
    """A file name ``bundle_name`` made (no path parts)."""
    return bool(_NAME.match(name))


def bundle_key(name: str) -> tuple[str, int]:
    """Sort key of a bundle name: time stamp, then the ``unique_name`` counter."""
    match = _NAME.match(name)
    counter = re.search(r"-(\d+)\.json$", name) if match else None
    return (match.group(1) if match else "", int(counter.group(1)) if counter else 1)


def prune(names: Iterable[str], keep: int = KEEP) -> list[str]:
    """The bundle names to remove so that the newest ``keep`` stay (other files untouched)."""
    bundles = sorted((n for n in names if is_bundle_name(n)), key=bundle_key)
    return bundles[: max(len(bundles) - keep, 0)]


def pending_keys(details: Iterable[Mapping[str, Any]]) -> set[tuple[str, str]]:
    """(entity, latest version) of pending update entities (``update.update_details``)."""
    return {
        (str(d.get("entity", "")), str(d.get("latest") or "")) for d in details if d.get("entity")
    }
