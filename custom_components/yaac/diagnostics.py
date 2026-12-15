"""Diagnostics download: plan status, block types, load, repair issues, the event log and the
size of the revision history.

The full plans (blocks, wires, entity ids, comments) and the stored revisions are only
included when the integration option "Include full plans in diagnostics" is on; secret
headers, URL credentials and webhook ids of network blocks are redacted there. The open
listeners of the receiver blocks (topic, UDP port, event stream URL without query; never the
webhook id), the pollers (URL without query, Modbus host:port) and the open Modbus connections
are listed, and the provisioned Shelly devices (roles, MAC, host, script version). The remote
status token and signing secret are redacted; the home coordinates are
not included.
"""

from __future__ import annotations

from collections import Counter
from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration

from .const import CONF_DIAG_PLANS, DOMAIN, REMOTE_SECRETS
from .data import YaacConfigEntry
from .engine import net, net_in, net_poll
from .poll_io import modbus_summary

#: newest event log entries in the download
EVENTS = 200


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: YaacConfigEntry
) -> dict[str, Any]:
    data = entry.runtime_data
    mgr = data.manager
    integration = await async_get_integration(hass, DOMAIN)
    plans = []
    for state in mgr.plans.values():
        blocks = Counter(str(b.get("type", "?")) for b in state.data.get("blocks") or [])
        plans.append(
            {
                **state.summary(),
                "blocks": dict(sorted(blocks.items())),
                "writes": mgr.log.counts_for_plan(state.id),
                "last_good_rev": (mgr.last_good.get(state.id) or {}).get("rev"),
            }
        )
    types = []
    for tid, t in mgr.types.items():
        plan_users, type_users = mgr.type_users(tid)
        types.append(
            {"id": tid, "name": t.name, "rev": t.rev, "plans": plan_users, "types": type_users}
        )
    out: dict[str, Any] = {
        "version": str(integration.version),
        "options": async_redact_data(dict(entry.options), set(REMOTE_SECRETS)),
        "remote_status": dict(data.remote.result) if data.remote is not None else None,
        "plans": plans,
        "types": types,
        "broken_types": len(mgr.dump_types()) - len(mgr.types),
        "load": mgr.compute_load(),
        "issues": sorted(data.issues),
        "write_counts": mgr.log.write_counts(),
        "events": mgr.log.query(limit=EVENTS),
        "history": data.history.stats(),
        "debug_recording": (
            {k: v for k, v in data.trace.recorder.stats().items() if k != "top"}
            if data.trace is not None
            else None
        ),
        "listeners": mgr.listeners(),
        "pollers": mgr.pollers(),
        "modbus": modbus_summary(hass),
        "shelly_devices": await _shelly_devices(hass),
    }
    if entry.options.get(CONF_DIAG_PLANS, False):
        out["plan_data"] = [_redact_plan(p) for p in mgr.dump()]
        out["type_data"] = mgr.dump_types()
        snap = data.history.history.snapshot()
        snap["plans"] = {
            pid: [
                {**e, "plan": _redact_plan(e["plan"])} if isinstance(e.get("plan"), dict) else e
                for e in entries
            ]
            for pid, entries in snap["plans"].items()
        }
        out["history_data"] = snap
    return out


async def _shelly_devices(hass: HomeAssistant) -> dict[str, Any]:
    """Provisioned Shelly roles (per-installation documentation; no passwords are stored)."""
    from .shelly_provision import get_devices

    devices = get_devices(hass)
    await devices.async_load()
    return devices.devices


def _redact_plan(plan: dict[str, Any]) -> dict[str, Any]:
    """Network blocks without secret header values, URL credentials and webhook ids."""
    blocks = plan.get("blocks")
    if not isinstance(blocks, list):
        return plan
    return {
        **plan,
        "blocks": [
            {**b, "params": net.redact(dict(b.get("params") or {}))}
            if isinstance(b, dict) and b.get("type") in net.KINDS
            else {**b, "params": net_in.redact(dict(b.get("params") or {}))}
            if isinstance(b, dict) and b.get("type") in net_in.KINDS
            else {**b, "params": net_poll.redact(dict(b.get("params") or {}))}
            if isinstance(b, dict) and b.get("type") in net_poll.KINDS
            else b
            for b in blocks
        ],
    }
