"""Update flow (maintenance): versions, pending updates, Tailscale state. No homeassistant imports.

Used by the remote status (installation side, option "update check and plan backup") and by
``scripts/update_check.py`` (offline with a status report or against an HA
instance). Versions are compared numerically part by part (``0.9.0`` < ``0.10.0``,
``2026.11.1`` < ``2026.12.0``); a pre-release (``2026.12.0b1``) sorts before its release.
"""

from __future__ import annotations

import re
from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from typing import Any

#: components the update check compares (report ``versions`` keys)
COMPONENTS = ("yaac", "ha")
#: longer update titles are cut in the report
MAX_TITLE = 100

_PART = re.compile(r"(\d+)|([A-Za-z]+)")


def parse_version(text: str | None) -> tuple[Any, ...] | None:
    """A sortable key of a version text, None when it does not start with a number.

    ``(release numbers without trailing zeros, pre-release marker)``: the numbers before the
    first letter compare as numbers (``1.0`` == ``1.0.0``); a letter part (``b``, ``rc``,
    ``dev``) marks a pre-release, which sorts before the release with the same numbers."""
    if not text:
        return None
    text = str(text).strip().lstrip("vV")
    parts = _PART.findall(text)
    if not parts or not parts[0][0]:
        return None
    release: list[int] = []
    pre: list[tuple[int, int | str]] = []
    for num, word in parts:
        if word or pre:
            pre.append((1, int(num)) if num else (0, word.lower()))
        else:
            release.append(int(num))
    while len(release) > 1 and release[-1] == 0:
        release.pop()
    return (tuple(release), (0, tuple(pre)) if pre else (1, ()))


def newer(latest: str | None, installed: str | None) -> bool:
    """``latest`` is a newer version than ``installed`` (unknown versions: False)."""
    a, b = parse_version(latest), parse_version(installed)
    if a is None or b is None:
        return False
    return a > b


@dataclass(frozen=True)
class Pending:
    """One pending update: component (``yaac``, ``ha`` or an update entity), versions."""

    component: str
    installed: str | None
    latest: str | None
    source: str = "release"

    def to_dict(self) -> dict[str, Any]:
        return {
            "component": self.component,
            "installed": self.installed,
            "latest": self.latest,
            "source": self.source,
        }


def pending(installed: Mapping[str, Any], latest: Mapping[str, Any]) -> list[Pending]:
    """Components whose latest release is newer than the installed version."""
    out = []
    for comp in COMPONENTS:
        have, new = installed.get(comp), latest.get(comp)
        if isinstance(have, str) and isinstance(new, str) and newer(new, have):
            out.append(Pending(comp, have, new))
    return out


def update_details(entities: Iterable[Mapping[str, Any]]) -> list[dict[str, Any]]:
    """Pending update entities for the report: entity id, title, installed and latest version.

    ``entities`` are dicts with ``entity_id``, ``state`` and ``attributes`` (HA state dicts);
    only those in state ``on`` count. No other attribute leaves the installation."""
    out = []
    for ent in entities:
        if ent.get("state") != "on":
            continue
        attrs = ent.get("attributes") or {}
        title = attrs.get("title") or attrs.get("friendly_name")
        out.append(
            {
                "entity": str(ent.get("entity_id", "")),
                "title": None if title is None else str(title)[:MAX_TITLE],
                "installed": _str(attrs.get("installed_version")),
                "latest": _str(attrs.get("latest_version")),
            }
        )
    return sorted(out, key=lambda d: d["entity"])


def _str(value: Any) -> str | None:
    return None if value is None else str(value)[:40]


def pending_from_report(report: Mapping[str, Any]) -> list[Pending]:
    """The pending update entities of a status report (``updates.pending``, option on)."""
    part = report.get("updates") or {}
    rows = part.get("pending") if isinstance(part, Mapping) else None
    out = []
    for row in rows or []:
        if isinstance(row, Mapping):
            out.append(
                Pending(
                    str(row.get("entity", "")),
                    _str(row.get("installed")),
                    _str(row.get("latest")),
                    source="update_entity",
                )
            )
    return out


def versions_from_report(report: Mapping[str, Any]) -> dict[str, str]:
    """``{"yaac": ..., "ha": ...}`` of a status report (missing ones left out)."""
    versions = report.get("versions") or {}
    if not isinstance(versions, Mapping):
        return {}
    return {k: str(versions[k]) for k in COMPONENTS if isinstance(versions.get(k), str)}


def tailscale_state(addons: Iterable[Mapping[str, Any]] | None) -> bool | None:
    """Tailscale add-on state from the Supervisor add-on list: True = started, False =
    installed but not started, None = no Supervisor information or no Tailscale add-on."""
    if addons is None:
        return None
    for addon in addons:
        slug = str(addon.get("slug", "")).lower()
        name = str(addon.get("name", "")).lower()
        if slug == "tailscale" or slug.endswith("_tailscale") or name == "tailscale":
            return str(addon.get("state", "")).lower() == "started"
    return None
