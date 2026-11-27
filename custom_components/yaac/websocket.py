"""Websocket API: yaac/plans/*, yaac/blocks/catalog, yaac/live/subscribe, yaac/force."""

from __future__ import annotations

from datetime import timedelta
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.event import async_track_time_interval

from .blocks import catalog
from .const import DOMAIN
from .engine.graph import ValidationError
from .engine.manager import ConflictError, Manager, UnknownPlanError
from .engine.runtime import EngineError

LIVE_INTERVAL = timedelta(seconds=0.25)  # max. 4 Hz


def _manager(hass: HomeAssistant) -> Manager | None:
    data = hass.data.get(DOMAIN)
    return data.get("manager") if data else None


def _guard(handler: Any) -> Any:
    """Look up the manager and map engine errors to websocket errors."""

    @callback
    def wrapper(hass: HomeAssistant, conn: websocket_api.ActiveConnection, msg: dict) -> None:
        mgr = _manager(hass)
        if mgr is None:
            conn.send_error(msg["id"], "not_loaded", "YAAC is not loaded")
            return
        try:
            handler(hass, conn, msg, mgr)
        except UnknownPlanError as err:
            conn.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, f"unknown plan {err}")
        except ConflictError:
            conn.send_error(msg["id"], "conflict", "plan was changed elsewhere, reload it")
        except ValidationError as err:
            conn.send_message(
                websocket_api.error_message(
                    msg["id"], "invalid_plan", str(err), {"errors": err.errors}
                )
            )
        except EngineError as err:
            conn.send_error(msg["id"], "engine_error", str(err))

    return wrapper


@websocket_api.websocket_command({vol.Required("type"): "yaac/plans/list"})
@websocket_api.require_admin
@_guard
def ws_list(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    conn.send_result(msg["id"], [s.summary() for s in mgr.plans.values()])


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/plans/get", vol.Required("plan_id"): str}
)
@websocket_api.require_admin
@_guard
def ws_get(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    state = mgr.get(msg["plan_id"])
    conn.send_result(msg["id"], {**state.summary(), "plan": state.data})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/plans/save",
        vol.Required("plan"): dict,
        vol.Optional("rev"): vol.Any(int, None),
    }
)
@websocket_api.require_admin
@_guard
def ws_save(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    state = mgr.save(msg["plan"], msg.get("rev"))
    conn.send_result(msg["id"], {**state.summary(), "plan": state.data})


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/plans/delete", vol.Required("plan_id"): str}
)
@websocket_api.require_admin
@_guard
def ws_delete(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    mgr.delete(msg["plan_id"])
    conn.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/plans/enable",
        vol.Required("plan_id"): str,
        vol.Required("enabled"): bool,
    }
)
@websocket_api.require_admin
@_guard
def ws_enable(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    conn.send_result(msg["id"], mgr.set_enabled(msg["plan_id"], msg["enabled"]).summary())


@websocket_api.websocket_command({vol.Required("type"): "yaac/refs"})
@websocket_api.require_admin
@_guard
def ws_refs(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    conn.send_result(msg["id"], mgr.refs())


# -- snippets: reusable block groups (editor data only, stored next to the plans) --


def _snippets(hass: HomeAssistant) -> list[dict[str, Any]]:
    return hass.data[DOMAIN].setdefault("snippets", [])


@websocket_api.websocket_command({vol.Required("type"): "yaac/snippets/list"})
@websocket_api.require_admin
@_guard
def ws_snippets_list(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    conn.send_result(msg["id"], _snippets(hass))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/snippets/save",
        vol.Required("snippet"): {
            vol.Required("id"): vol.All(str, vol.Length(min=1, max=64)),
            vol.Required("name"): vol.All(str, vol.Length(min=1, max=100)),
            vol.Optional("desc", default=""): str,
            vol.Required("blocks"): [dict],
            vol.Optional("wires", default=[]): [dict],
        },
    }
)
@websocket_api.require_admin
@_guard
def ws_snippets_save(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    snip = dict(msg["snippet"])
    if not snip["blocks"]:
        conn.send_error(msg["id"], "invalid_snippet", "snippet has no blocks")
        return
    items = [s for s in _snippets(hass) if s["id"] != snip["id"]]
    items.append(snip)
    items.sort(key=lambda s: str(s["name"]).lower())
    hass.data[DOMAIN]["snippets"] = items
    hass.data[DOMAIN]["persist"]()
    conn.send_result(msg["id"], snip)


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/snippets/delete", vol.Required("snippet_id"): str}
)
@websocket_api.require_admin
@_guard
def ws_snippets_delete(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    hass.data[DOMAIN]["snippets"] = [s for s in _snippets(hass) if s["id"] != msg["snippet_id"]]
    hass.data[DOMAIN]["persist"]()
    conn.send_result(msg["id"], None)


@websocket_api.websocket_command({vol.Required("type"): "yaac/blocks/catalog"})
@websocket_api.require_admin
@callback
def ws_catalog(hass: HomeAssistant, conn: Any, msg: dict) -> None:
    conn.send_result(msg["id"], catalog())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/force",
        vol.Required("plan_id"): str,
        vol.Required("block_id"): str,
        vol.Required("port"): str,
        vol.Required("value"): vol.Any(bool, int, float, None),
    }
)
@websocket_api.require_admin
@_guard
def ws_force(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    mgr.force(msg["plan_id"], msg["block_id"], msg["port"], msg["value"])
    conn.send_result(msg["id"], mgr.snapshot(msg["plan_id"])["forces"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/hand",
        vol.Required("plan_id"): str,
        vol.Required("block_id"): str,
        vol.Required("port"): str,
        vol.Optional("on"): bool,
        vol.Optional("value"): vol.Any(bool, int, float),
        vol.Optional("ha"): bool,
    }
)
@websocket_api.require_admin
@_guard
def ws_hand(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    kw = {k: msg[k] for k in ("on", "value", "ha") if k in msg}
    state = mgr.set_hand(msg["plan_id"], msg["block_id"], msg["port"], **kw)
    conn.send_result(
        msg["id"],
        {
            "rev": state.data["rev"],
            "hand": mgr.hand_state(msg["plan_id"], msg["block_id"], msg["port"]),
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/tune",
        vol.Required("plan_id"): str,
        vol.Required("block_id"): str,
        vol.Required("rev"): int,
        vol.Optional("params"): dict,
        vol.Optional("comment"): str,
        vol.Optional("expose"): dict,
        vol.Optional("hand"): dict,
    }
)
@websocket_api.require_admin
@_guard
def ws_tune(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    patch = {k: msg[k] for k in ("params", "comment", "expose", "hand") if k in msg}
    state, live = mgr.tune(msg["plan_id"], msg["block_id"], patch, msg["rev"])
    conn.send_result(msg["id"], {"rev": state.data["rev"], "live": live})


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/live/subscribe", vol.Required("plan_id"): str}
)
@websocket_api.require_admin
@_guard
def ws_live(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """First event: full snapshot; then only changed keys, at most every 250 ms."""
    plan_id = msg["plan_id"]
    last = mgr.snapshot(plan_id)

    @callback
    def tick(_now: Any) -> None:
        nonlocal last
        current = _manager(hass)
        if current is None or plan_id not in current.plans:
            conn.send_message(websocket_api.event_message(msg["id"], {"deleted": True}))
            return
        snap = current.snapshot(plan_id)
        diff = _diff(last, snap)
        if diff:
            conn.send_message(websocket_api.event_message(msg["id"], diff))
        last = snap

    conn.subscriptions[msg["id"]] = async_track_time_interval(hass, tick, LIVE_INTERVAL)
    conn.send_result(msg["id"])
    conn.send_message(websocket_api.event_message(msg["id"], last))


def _diff(old: dict[str, Any], new: dict[str, Any]) -> dict[str, Any]:
    out: dict[str, Any] = {}
    for key, value in new.items():
        if isinstance(value, dict) and key in ("values", "blocks", "forces", "hands"):
            prev = old.get(key, {})
            changed = {k: v for k, v in value.items() if prev.get(k, ...) != v}
            removed = [k for k in prev if k not in value]
            if changed:
                out[key] = changed
            if removed:
                out.setdefault("removed", {})[key] = removed
        elif old.get(key) != value:
            out[key] = value
    return out


@callback
def async_register(hass: HomeAssistant) -> None:
    for cmd in (
        ws_list,
        ws_get,
        ws_save,
        ws_delete,
        ws_enable,
        ws_catalog,
        ws_force,
        ws_hand,
        ws_tune,
        ws_refs,
        ws_snippets_list,
        ws_snippets_save,
        ws_snippets_delete,
        ws_live,
    ):
        websocket_api.async_register_command(hass, cmd)
