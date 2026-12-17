"""Websocket API: yaac/plans/* (revision history included), yaac/types/*, yaac/blocks/catalog,
yaac/live, yaac/force, yaac/log/*, yaac/code/*, yaac/replay, yaac/sim/*, yaac/demo/*."""

from __future__ import annotations

import asyncio
import copy
import logging
import math
import secrets
import time
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, replace
from datetime import timedelta
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.event import async_call_later, async_track_time_interval
from homeassistant.util import dt as dt_util

from .blocks import catalog
from .blocks.base import get_block_class
from .blocks.code import DEFAULT_LIMITS, MAX_LIMITS, MIN_LIMITS, PY
from .blocks.inout import Forecast, _Fetched, _In
from .blocks.prices import Prices
from .blocks.refs import RefIn
from .builtin_snippets import is_builtin_id
from .calendar_ws import COMMANDS as CALENDAR_COMMANDS
from .data import YaacData, loaded_data
from .debug_ws import COMMANDS as DEBUG_COMMANDS
from .engine import prices as pr
from .engine.composite import TypeDef, interface
from .engine.demo import DemoError
from .engine.eventlog import ENTRIES_RANGE, KINDS
from .engine.graph import Plan, ValidationError, migrate
from .engine.jumps import local_refs
from .engine.manager import (
    ConflictError,
    EmptyPlanError,
    Manager,
    TypeImpactError,
    UnknownPlanError,
    forecast_request,
    stack_warnings,
)
from .engine.replay import Budget, forecast_inputs, replay, thin
from .engine.runtime import EngineError
from .engine.runtime import live_diff as _diff
from .engine.scenarios import scenario_overrides
from .engine.series import HOUR, is_weather
from .engine.signals import input_type, plan_signals
from .engine.sim import MAX_SECONDS, MAX_SPAN, SimSession
from .engine.sim_live import CONTROLS, MAX_JUMP, SETS, SPEEDS, TICK_SECONDS, LiveSim
from .engine.types import PortType
from .events import SIGNAL_LOG_ENTRY
from .extensions import extension_snippets
from .ha_io import HassIO

_LOGGER = logging.getLogger(__name__)
LIVE_INTERVAL = timedelta(seconds=0.25)  # max. 4 Hz


def _finite(value: float) -> float:
    if not math.isfinite(value):
        raise vol.Invalid("must be a finite number")
    return value


#: a number of seconds or an epoch time: ``vol.Coerce(float)`` alone lets nan and inf through
FINITE = vol.All(vol.Coerce(float), _finite)


def _manager(hass: HomeAssistant) -> Manager | None:
    data = loaded_data(hass)
    return data.manager if data else None


def _data(hass: HomeAssistant) -> YaacData:
    """Runtime data inside a ``_guard``ed handler (the manager was found, so it is loaded)."""
    data = loaded_data(hass)
    assert data is not None
    return data


def _error(iden: int, code: str, message: str, **extra: Any) -> dict[str, Any]:
    """Error message with extra fields in ``error`` (e.g. ``errors``, ``impact``)."""
    out = websocket_api.error_message(iden, code, message)
    out["error"].update(extra)
    return out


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
            conn.send_error(msg["id"], "conflict", "changed elsewhere, reload it")
        except EmptyPlanError:
            conn.send_error(
                msg["id"],
                "empty_plan",
                "refused: the plan has no blocks but the stored one has (allow_empty to confirm)",
            )
        except TypeImpactError as err:
            conn.send_message(_error(msg["id"], "type_impact", str(err), impact=err.impact))
        except ValidationError as err:
            conn.send_message(_error(msg["id"], "invalid_plan", str(err), errors=err.errors))
        except EngineError as err:
            conn.send_error(msg["id"], "engine_error", str(err))

    return wrapper


@websocket_api.websocket_command({vol.Required("type"): "yaac/plans/list"})
@websocket_api.require_admin
@_guard
def ws_list(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    conn.send_result(
        msg["id"],
        [{**s.summary(), "writes": mgr.log.counts_for_plan(s.id)} for s in mgr.plans.values()],
    )


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/plans/get", vol.Required("plan_id"): str}
)
@websocket_api.require_admin
@_guard
def ws_get(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    state = mgr.get(msg["plan_id"])
    conn.send_result(msg["id"], {**state.summary(), "plan": state.data})


def _ride_renames(mgr: Manager, msg: dict) -> dict[str, str] | None:
    """The renames that came with a save: only those that make sense (the old id was a block of
    the stored plan, the new one is a block of the saved plan and the old one is gone or renamed
    too); anything else is ignored, the save itself is not affected."""
    raw = msg.get("renames")
    state = mgr.plans.get(str(msg["plan"].get("id", "")))
    if not raw or state is None:
        return None
    before = {str(b.get("id")) for b in state.data.get("blocks", []) if isinstance(b, dict)}
    after = {str(b.get("id")) for b in msg["plan"].get("blocks", []) if isinstance(b, dict)}
    ok = {
        a: b
        for a, b in raw.items()
        if a != b and a in before and b in after and (a not in after or a in raw.values())
    }
    return ok or None


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/plans/save",
        vol.Required("plan"): dict,
        vol.Optional("rev"): vol.Any(int, None),
        #: optional text stored with this version in the revision history
        vol.Optional("note"): vol.All(str, vol.Length(max=200)),
        #: confirm replacing a plan that has blocks by an empty one (refused otherwise)
        vol.Optional("allow_empty"): bool,
        #: blocks renamed in this version (old id -> new id; ``plan`` already uses the new
        #: ids): their retained states and Home Assistant entities move along
        vol.Optional("renames"): {str: str},
    }
)
@websocket_api.require_admin
@_guard
def ws_save(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    history = _data(hass).history
    pid = str(msg["plan"].get("id", ""))
    # a new plan with the id of a deleted one goes on with its rev numbering
    base = history.history.last_rev(pid) if pid not in mgr.plans else 0
    with history.acting(conn.user, note=msg.get("note")):
        state = mgr.save(
            msg["plan"],
            msg.get("rev"),
            base_rev=base,
            allow_empty=msg.get("allow_empty", False),
            renames=_ride_renames(mgr, msg),
        )
    conn.send_result(msg["id"], {**state.summary(), "plan": state.data})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/plans/rename_blocks",
        vol.Required("plan_id"): str,
        #: rev of the plan the client knows (conflict error when it changed)
        vol.Required("rev"): vol.Any(int, None),
        #: old block id -> new block id
        vol.Required("renames"): {str: str},
    }
)
@websocket_api.require_admin
@_guard
def ws_rename_blocks(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Rename blocks without losing what is keyed by the id: wires, links, retained states and
    the Home Assistant entities (same entity id, history and dashboards) follow. The plan
    restarts once; other plans with central-block links to the renamed blocks are updated."""
    pairs = ", ".join(f"{a}→{b}" for a, b in msg["renames"].items() if a != b)
    note = f"renamed: {pairs}"[:200]
    with _data(hass).history.acting(conn.user, note=note):
        state = mgr.rename_blocks(msg["plan_id"], msg["rev"], msg["renames"])
    conn.send_result(msg["id"], {**state.summary(), "plan": state.data})


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/plans/delete", vol.Required("plan_id"): str}
)
@websocket_api.require_admin
@_guard
def ws_delete(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Delete a plan; its last version stays in the history (``yaac/plans/deleted``)."""
    with _data(hass).history.acting(conn.user):
        mgr.delete(msg["plan_id"])
    conn.send_result(msg["id"])


# -- revision history: earlier versions and deleted plans -------------------------


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/plans/history", vol.Required("plan_id"): str}
)
@websocket_api.require_admin
@_guard
def ws_history(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Archived revisions of a plan (newest first, without plan data) and who made the
    current version (``current``, None when unknown)."""
    history = _data(hass).history.history
    pid = msg["plan_id"]
    current = history.head(pid) if pid in mgr.plans else None
    conn.send_result(msg["id"], {"revisions": history.revisions(pid), "current": current})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/plans/revision",
        vol.Required("plan_id"): str,
        vol.Required("rev"): int,
    }
)
@websocket_api.require_admin
@_guard
def ws_revision(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """One archived revision with its plan data."""
    rev = _data(hass).history.history.revision(msg["plan_id"], msg["rev"])
    if rev is None:
        conn.send_error(
            msg["id"], websocket_api.ERR_NOT_FOUND, f"no revision {msg['rev']} of {msg['plan_id']}"
        )
        return
    conn.send_result(msg["id"], rev)


@websocket_api.websocket_command({vol.Required("type"): "yaac/plans/deleted"})
@websocket_api.require_admin
@_guard
def ws_deleted(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Deleted plans that can be restored, with their last revision (no plan data)."""
    conn.send_result(msg["id"], _data(hass).history.deleted())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/plans/restore",
        vol.Required("plan_id"): str,
        #: revision to restore (deleted plans: default the last one)
        vol.Optional("rev"): int,
        #: rev of the current plan the client knows (required unless the plan is deleted)
        vol.Optional("current_rev"): vol.Any(int, None),
        #: run the restored version? Default: as the current plan does (deleted plans: off)
        vol.Optional("enabled"): bool,
    }
)
@websocket_api.require_admin
@_guard
def ws_restore(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Save an archived revision as a new rev of the plan; the current version goes into the
    history first, so a restore can be undone. A deleted plan comes back disabled."""
    history = _data(hass).history
    pid = msg["plan_id"]
    current = mgr.plans.get(pid)
    rev = msg.get("rev")
    if rev is None:
        entries = history.history.revisions(pid)
        if current is not None or not entries:
            conn.send_error(msg["id"], "invalid_format", "rev required")
            return
        rev = int(entries[0]["rev"])
    found = history.history.revision(pid, rev)
    if found is None:
        conn.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, f"no revision {rev} of {pid}")
        return
    data = copy.deepcopy(found["plan"])
    with history.acting(conn.user, kind="restore", restored_from=rev):
        if current is None:
            state = mgr.save(data, None, base_rev=history.history.last_rev(pid))
        else:
            data["enabled"] = msg.get("enabled", bool(current.data.get("enabled", False)))
            state = mgr.save(data, msg.get("current_rev"), allow_empty=True)
    conn.send_result(msg["id"], {**state.summary(), "plan": state.data})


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


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/plans/meta",
        vol.Required("plan_id"): str,
        vol.Optional("name"): str,
        vol.Optional("group"): str,
    }
)
@websocket_api.require_admin
@_guard
def ws_meta(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    with _data(hass).history.acting(conn.user):
        state = mgr.set_meta(msg["plan_id"], msg.get("name"), msg.get("group"))
    conn.send_result(msg["id"], state.summary())


_SHEET = vol.Schema(
    {vol.Required("id"): str, vol.Optional("name"): str, vol.Optional("enabled"): bool}
)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/plans/sheets",
        vol.Required("plan_id"): str,
        vol.Required("rev"): int,
        vol.Required("sheets"): [_SHEET],
    }
)
@websocket_api.require_admin
@_guard
def ws_sheets(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Sheet list of a saved plan (names, order, on/off), applied without a restart."""
    with _data(hass).history.acting(conn.user):
        state = mgr.set_sheets(msg["plan_id"], msg["sheets"], msg["rev"])
    conn.send_result(msg["id"], {**state.summary(), "plan": state.data})


@websocket_api.websocket_command({vol.Required("type"): "yaac/refs"})
@websocket_api.require_admin
@_guard
def ws_refs(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    conn.send_result(msg["id"], mgr.refs())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/scene_mgr/clear_learned",
        vol.Required("plan"): str,
        vol.Required("block"): str,
        vol.Optional("scene"): vol.All(int, vol.Range(min=0)),
        vol.Optional("lamp"): str,
    }
)
@websocket_api.require_admin
@_guard
def ws_scene_mgr_clear_learned(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Drop the learned levels of a running LIGHT_SCENE_MGR: all, one scene (``scene``), one
    lamp (``lamp``) or one lamp of a scene."""
    mgr.scene_clear_learned(msg["plan"], msg["block"], msg.get("scene"), msg.get("lamp"))
    conn.send_result(msg["id"], None)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/lamp/preview",
        vol.Required("plan"): str,
        vol.Required("block"): str,
        vol.Required("level"): vol.Any(None, dict),
        vol.Optional("ttl_s"): vol.All(vol.Coerce(float), vol.Range(min=1, max=300)),
    }
)
@websocket_api.require_admin
@_guard
def ws_lamp_preview(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Scene editor preview: show ``level`` ({bri, ct | hs | rgb}) at a running LAMP block for
    ``ttl_s`` seconds (default 60, the editor refreshes it); ``null`` ends it. The preview
    beats every claim but not the central lock, is not learned and not retained."""
    mgr.lamp_preview(msg["plan"], msg["block"], msg["level"], msg.get("ttl_s", 60.0))
    conn.send_result(msg["id"], None)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/central/candidates",
        vol.Required("domain"): str,
        vol.Optional("plan_id"): str,
        vol.Optional("block_id"): str,
    }
)
@websocket_api.require_admin
@_guard
def ws_central_candidates(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """All blocks of all plans a central block of ``domain`` can address (name, room, plan,
    sheet, type, features, run state, the other centrals that link them). ``plan_id`` /
    ``block_id``: the central block being edited (left out of "also in")."""
    current = (msg["plan_id"], msg["block_id"]) if "plan_id" in msg and "block_id" in msg else None
    conn.send_result(msg["id"], mgr.central_hub.candidates(msg["domain"], current))


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/central/links", vol.Optional("domain"): str}
)
@websocket_api.require_admin
@_guard
def ws_central_links(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Target ``plan/block`` -> the central blocks that link it, with their running state
    (the central symbol and its tooltip in the editor). ``domain`` (default ``shading``; ``all``
    for every domain) limits it to the central blocks of one domain."""
    domain = msg.get("domain", "shading")
    conn.send_result(msg["id"], mgr.central_hub.links(None if domain == "all" else domain))


# -- block types: areas saved as reusable blocks (USER:<id>) --------------------


def _type_info(mgr: Manager, t: TypeDef) -> dict[str, Any]:
    """A stored block type with its ports (in order, with label and type) and its users."""
    iface, _ = interface(t)
    plans, types = mgr.type_users(t.id)

    def ports(side: dict[str, PortType]) -> list[dict[str, str]]:
        return [{"id": p, "label": iface.labels[p], "type": pt.value} for p, pt in side.items()]

    return {
        **t.to_dict(),
        "ports": {"inputs": ports(iface.inputs), "outputs": ports(iface.outputs)},
        "params": [
            {"id": key, "block": tp.block, "param": tp.param, "label": tp.label}
            for key, tp in iface.params.items()
        ],
        "used_by": {"plans": plans, "types": types},
    }


@websocket_api.websocket_command({vol.Required("type"): "yaac/types/list"})
@websocket_api.require_admin
@_guard
def ws_types_list(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    items = sorted(mgr.types.values(), key=lambda t: t.name.lower())
    conn.send_result(msg["id"], [_type_info(mgr, t) for t in items])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/types/save",
        vol.Required("block_type"): dict,
        vol.Optional("rev"): vol.Any(int, None),
        vol.Optional("force", default=False): bool,
    }
)
@websocket_api.require_admin
@_guard
def ws_types_save(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Save a block type; a breaking change fails with ``type_impact`` unless forced."""
    t = mgr.save_type(msg["block_type"], msg.get("rev"), msg["force"])
    conn.send_result(msg["id"], {**_type_info(mgr, t), "warnings": stack_warnings(t.blocks)})


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/types/impact", vol.Required("block_type"): dict}
)
@websocket_api.require_admin
@_guard
def ws_types_impact(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Dry run of a save: the plans and types the change would break."""
    conn.send_result(msg["id"], mgr.type_impact(msg["block_type"]))


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/types/delete", vol.Required("type_id"): str}
)
@websocket_api.require_admin
@_guard
def ws_types_delete(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    mgr.delete_type(msg["type_id"])
    conn.send_result(msg["id"])


# -- snippets: reusable block groups (editor data only, stored next to the plans) --


def _snippets(hass: HomeAssistant) -> list[dict[str, Any]]:
    return _data(hass).snippets


@websocket_api.websocket_command({vol.Required("type"): "yaac/snippets/list"})
@websocket_api.require_admin
@_guard
def ws_snippets_list(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Built-in templates first, then those of extensions, then the user snippets."""
    builtin = [*_data(hass).builtin_snippets, *extension_snippets(hass)]
    conn.send_result(msg["id"], [*builtin, *_snippets(hass)])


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
    if is_builtin_id(snip["id"]):
        conn.send_error(msg["id"], "builtin_snippet", "built-in snippets cannot be overwritten")
        return
    if not snip["blocks"]:
        conn.send_error(msg["id"], "invalid_snippet", "snippet has no blocks")
        return
    items = [s for s in _snippets(hass) if s["id"] != snip["id"]]
    items.append(snip)
    items.sort(key=lambda s: str(s["name"]).lower())
    _data(hass).snippets = items
    _data(hass).persist()
    conn.send_result(msg["id"], snip)


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/snippets/delete", vol.Required("snippet_id"): str}
)
@websocket_api.require_admin
@_guard
def ws_snippets_delete(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    if is_builtin_id(msg["snippet_id"]):
        conn.send_error(msg["id"], "builtin_snippet", "built-in snippets cannot be deleted")
        return
    _data(hass).snippets = [s for s in _snippets(hass) if s["id"] != msg["snippet_id"]]
    _data(hass).persist()
    conn.send_result(msg["id"], None)


# -- backtest ----------------------------------------------------------------

REPLAY_POINTS = 1500
#: upper bound of the computing time a user can choose for one backtest
MAX_REPLAY_SECONDS = 600.0


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/replay",
        vol.Exclusive("plan_id", "plan"): str,
        vol.Exclusive("plan", "plan"): dict,
        vol.Required("t0"): FINITE,
        vol.Required("t1"): FINITE,
        vol.Optional("inputs", default={}): {str: [[vol.Any(int, float, bool, str, None, list)]]},
        vol.Optional("points", default=REPLAY_POINTS): vol.All(int, vol.Range(min=10, max=20000)),
        vol.Optional("keys"): [str],
        #: name of a scenario in ``plan.sim.scenarios``: its hand changes are applied
        vol.Optional("scenario"): str,
        #: longest computing time of the whole request (history sources included), seconds
        vol.Optional("max_seconds", default=MAX_SECONDS): vol.All(
            FINITE, vol.Range(min=1, max=MAX_REPLAY_SECONDS)
        ),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_replay(hass: HomeAssistant, conn: Any, msg: dict) -> None:
    """Run a saved or unsaved plan on recorder history (or given series). Writes nothing."""
    mgr = _manager(hass)
    if mgr is None:
        conn.send_error(msg["id"], "not_loaded", "YAAC is not loaded")
        return
    try:
        if "plan" in msg:
            authored = Plan.from_dict(migrate(dict(msg["plan"])))
        elif "plan_id" in msg:
            authored = Plan.from_dict(mgr.get(msg["plan_id"]).data)
        else:
            conn.send_error(msg["id"], "invalid_format", "plan or plan_id required")
            return
        flat = mgr.expand(authored)  # block type instances run as their blocks
        # page references inside the plan run as wires (no reference routing in a replay)
        plan = local_refs(flat.flat)
    except UnknownPlanError as err:
        conn.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, f"unknown plan {err}")
        return
    except ValidationError as err:
        conn.send_message(_error(msg["id"], "invalid_plan", str(err), errors=err.errors))
        return
    script = _scenario(plan, msg)
    if script is None:
        conn.send_error(msg["id"], "replay_failed", f"unknown scenario {msg['scenario']}")
        return
    t0, t1 = msg["t0"], msg["t1"]
    io: HassIO = _data(hass).io
    given = {
        bid: [(float(p[0]), p[1]) for p in pts if len(p) == 2] for bid, pts in msg["inputs"].items()
    }
    started = time.monotonic()
    deadline = started + msg["max_seconds"]
    signals = _signal_blocks(plan)
    inputs, missing, assumed = await _replay_inputs(
        hass, mgr, io, plan, t0, t1, given, {plan.id}, deadline, skip=set(signals)
    )
    assumed.update(signals)
    loaded = time.monotonic()
    try:
        res = await hass.async_add_executor_job(
            replay,
            plan,
            inputs,
            t0,
            t1,
            mgr.policy,
            msg.get("keys"),
            _budget(deadline),
            None,
            script,
        )
    except ValidationError as err:  # an unsaved plan is checked only here
        conn.send_message(_error(msg["id"], "invalid_plan", str(err), errors=err.errors))
        return
    except (ValueError, EngineError) as err:
        conn.send_error(msg["id"], "replay_failed", str(err))
        return
    n = msg["points"]
    flat.add_aliases(res.series)
    res.series = {k: thin(v, t0, t1, n) for k, v in res.series.items()}
    res.writes = {k: thin(v, t0, t1, n) for k, v in res.writes.items()}  # counts stay exact
    _LOGGER.debug(
        "replay %s over %.1f h: history %.2f s (%d points), run %.2f s (%d executions%s)",
        plan.id,
        (t1 - t0) / HOUR,
        loaded - started,
        sum(len(v) for v in inputs.values()),
        time.monotonic() - loaded,
        res.executions,
        ", truncated" if res.truncated else "",
    )
    conn.send_result(msg["id"], {**res.as_dict(), "missing": missing, "assumed": assumed})


def _scenario(plan: Plan, msg: dict) -> list[dict[str, Any]] | None:
    """Hand changes of the scenario named in ``msg`` (none named: empty; unknown: None)."""
    if "scenario" not in msg:
        return []
    return scenario_overrides(plan.sim, msg["scenario"])


def _signal_blocks(plan: Plan) -> dict[str, str]:
    """Input blocks of ``plan`` that follow a synthetic signal -> ``"signal:<kind>"``."""
    types = {b.id: b.type for b in plan.blocks}
    return {
        bid: f"signal:{spec.get('kind')}"
        for bid, spec in plan_signals(plan.sim).items()
        if bid in types and input_type(types[bid]) is not None
    }


def _budget(deadline: float) -> Budget:
    """Budget of one replay: the time left until ``deadline`` (no execution limit)."""
    return Budget(executions=None, seconds=max(0.0, deadline - time.monotonic()))


async def _until[T](deadline: float, fn: Callable[..., Awaitable[T]], *args: Any) -> T | None:
    """Await ``fn(*args)`` until ``deadline`` (monotonic); ``None`` when the time is up (a
    recorder query is not started at all once the time is up)."""
    left = deadline - time.monotonic()
    if left <= 0:
        return None
    try:
        return await asyncio.wait_for(fn(*args), left)
    except TimeoutError:
        return None


def _starts_at(samples: list[tuple[float, Any]], t0: float) -> bool:
    """Whether a recorded series has a value at ``t0`` (its first point at or before)."""
    return bool(samples) and samples[0][0] <= t0 and samples[0][1] is not None


def _ref_source(mgr: Manager, name: str, skip: set[str]) -> tuple[Plan, str] | None:
    """Saved plan and block id of the REF_OUT that publishes ``name``."""
    for pid, state in mgr.plans.items():
        if pid in skip or state.plan is None:
            continue
        for spec in state.plan.blocks:
            if spec.type.startswith("REF_OUT_") and str(spec.params.get("name", "")) == name:
                return state.plan, spec.id
    return None


async def _replay_inputs(
    hass: HomeAssistant,
    mgr: Manager,
    io: HassIO,
    plan: Plan,
    t0: float,
    t1: float,
    given: dict[str, list[tuple[float, Any]]],
    seen: set[str],
    deadline: float,
    skip: set[str] | None = None,
) -> tuple[dict[str, list[tuple[float, Any]]], list[str], dict[str, str]]:
    """Input series per input block: given > recorder history; page references by replaying
    their source plan; forecasts from the measured values ("perfect foresight"). ``skip``:
    blocks fed otherwise (synthetic signals), nothing is fetched for them. ``missing``: input
    blocks without a value at ``t0`` (no entity, no recorded value then, or the recorder did
    not answer before ``deadline``)."""
    inputs = dict(given)
    missing: list[str] = []
    assumed: dict[str, str] = {}
    for spec in plan.blocks:
        cls = get_block_class(spec.type)
        if spec.id in inputs or cls is None or not issubclass(cls, _In):
            continue
        if skip and spec.id in skip:
            continue
        p = spec.params
        if issubclass(cls, RefIn):
            src = _ref_source(mgr, str(p.get("name", "")), seen)
            if src is None or len(seen) > 4:
                missing.append(spec.id)
                continue
            try:
                # the source plan runs on its real inputs, not on its own test signals
                src_plan, out_id = replace(mgr.expand(src[0]).flat, sim={}), src[1]
            except ValidationError:
                missing.append(spec.id)
                continue
            sub, _, _ = await _replay_inputs(
                hass, mgr, io, src_plan, t0, t1, {}, seen | {src_plan.id}, deadline
            )
            try:
                res = await hass.async_add_executor_job(
                    replay,
                    src_plan,
                    sub,
                    t0,
                    t1,
                    mgr.policy,
                    [f"{out_id}.IN"],
                    _budget(deadline),
                )
            except (ValueError, EngineError):
                missing.append(spec.id)
                continue
            inputs[spec.id] = list(res.series.get(f"{out_id}.IN", []))
            assumed[spec.id] = f"ref:{src_plan.id}"
            continue
        entity = str(p.get("entity_id", "") or "")
        if not entity:
            missing.append(spec.id)
            continue
        if issubclass(cls, Prices):
            # the recorded current price of the sensor, known as it would have been published
            now = dt_util.utcnow().timestamp()
            end = min(t1 + 2 * 86400, now)
            raw = await _until(deadline, io.samples, entity, "", PortType.REAL, "", t0 - 86400, end)
            st = hass.states.get(entity)
            unit = str(st.attributes.get("unit_of_measurement") or "") if st else ""
            nums = [(t, None if v is None else float(v)) for t, v in raw or []]
            feed = pr.replay_inputs(nums, t0, t1, unit, end)
            inputs[spec.id] = [(t, None if v is None else (*v, True)) for t, v in feed]
            if feed[0][1] is None:
                missing.append(spec.id)
            assumed[spec.id] = "recorded_prices"
            continue
        if issubclass(cls, Forecast):
            hist = str(p.get("history_entity", "") or "")
            src_entity = hist or entity
            attr = str(p.get("field") or "temperature") if not hist and is_weather(entity) else ""
            back = max(float(p.get("hours_back") or 0), 0.0)
            ahead = max(float(p.get("hours_ahead") or 0), 0.0)
            now = dt_util.utcnow().timestamp()
            end = min(t1 + ahead * HOUR, now)
            raw = await _until(
                deadline, io.samples, src_entity, attr, PortType.REAL, "", t0 - back * HOUR, end
            )
            if not raw:
                missing.append(spec.id)
                continue
            nums = [(t, None if v is None else float(v)) for t, v in raw]
            inputs[spec.id] = forecast_inputs(
                nums,
                t0,
                t1,
                back,
                ahead,
                float(p.get("refresh_min") or 60) * 60,
                end,
                str(p.get("until") or ""),
            )
            if inputs[spec.id][0][1] is None:
                missing.append(spec.id)
            assumed[spec.id] = "perfect_forecast"
            continue
        samples = await _until(
            deadline,
            io.samples,
            entity,
            str(p.get("attribute", "") or ""),
            cls.outputs["OUT"],
            str(p.get("match", "") or ""),
            t0,
            t1,
        )
        inputs[spec.id] = samples or []
        if not _starts_at(inputs[spec.id], t0):
            missing.append(spec.id)
    return inputs, missing, assumed


@websocket_api.websocket_command({vol.Required("type"): "yaac/code/policy"})
@websocket_api.require_admin
@_guard
def ws_code_policy(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Whether Python code blocks may run / import (integration options) and their limits."""
    conn.send_result(
        msg["id"],
        {
            "code": mgr.policy.code,
            "imports": mgr.policy.imports,
            "limits": DEFAULT_LIMITS,
            "min": MIN_LIMITS,
            "max": MAX_LIMITS,
        },
    )


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/code/check", vol.Required("params"): dict}
)
@websocket_api.require_admin
@_guard
def ws_code_check(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Check a Python block's params (code, ports, limits) without saving: errors start with
    "line N:" when they belong to a line of the code."""
    params = {**PY.params, **msg["params"]}
    errors = PY.check_params(params)
    if not errors:
        errors = PY.check_code(params, mgr.save_policy)
    conn.send_result(msg["id"], {"errors": errors})


@websocket_api.websocket_command({vol.Required("type"): "yaac/load"})
@websocket_api.require_admin
@_guard
def ws_load(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Compute time per running plan and in total (last 10 s, per minute)."""
    conn.send_result(msg["id"], mgr.compute_load())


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
    with _data(hass).history.acting(conn.user):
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
        vol.Optional("retain"): bool,
    }
)
@websocket_api.require_admin
@_guard
def ws_tune(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    patch = {k: msg[k] for k in ("params", "comment", "expose", "hand", "retain") if k in msg}
    with _data(hass).history.acting(conn.user):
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
    # server time once, so the panel can count running timers down against its own clock
    conn.send_message(websocket_api.event_message(msg["id"], {**last, "now": time.time()}))


# -- interactive simulation ------------------------------------------------------

#: hass.data key of the running simulation sessions (session id -> ``_SimEntry``)
SIM_SESSIONS = "yaac_sim_sessions"
MAX_SIM_SESSIONS = 2
#: a session without any request for this long ends (seconds)
SIM_IDLE = 600.0
SIM_TICK = timedelta(seconds=TICK_SECONDS)
#: longest wait for a forecast fetched for a simulation from now (seconds)
FORECAST_WAIT = 10.0
#: most points of one given series and most blocks with one
MAX_SERIES = 3000
MAX_SERIES_BLOCKS = 12


async def _fetch_forecast(io: HassIO, params: dict[str, Any], block_type: str = "") -> Any:
    """Values and offsets a FORECAST block with ``params`` would fetch now (a PRICES block: its
    raw points and unit); ``None`` when the fetch fails or takes longer than ``FORECAST_WAIT``."""
    fut: asyncio.Future[Any] = asyncio.get_running_loop().create_future()
    if block_type == "PRICES":

        def got(result: Any) -> None:
            if not fut.done():
                fut.set_result(result)

        io.fetch_prices(pr.request({**Prices.params, **params}), got)
        try:
            return await asyncio.wait_for(fut, FORECAST_WAIT)
        except TimeoutError:
            return None

    def done(
        values: list[float] | None, offsets: list[float] | None = None, past: int | None = None
    ) -> None:
        if not fut.done():
            fut.set_result(None if values is None else (values, offsets, past))

    io.fetch_hourly(forecast_request(params), done)
    try:
        return await asyncio.wait_for(fut, FORECAST_WAIT)
    except TimeoutError:
        return None


async def _now_inputs(
    mgr: Manager, io: HassIO, plan: Plan, given: dict[str, Any], skip: set[str]
) -> tuple[dict[str, Any], list[str], dict[str, str]]:
    """Start values of a simulation from now: the current states (``Manager.sim_inputs``) and
    ``given``; FORECAST blocks without a running twin fetch their series once. Also the input
    blocks still without a value (``missing``, without ``skip``) and the forecasts, which stay
    as fetched (``assumed``: ``forecast_frozen``)."""
    values, missing = mgr.sim_inputs(plan)
    specs = {s.id: s for s in plan.blocks}
    forecasts = {s.id for s in plan.blocks if _is_forecast(s.type) and s.id not in skip}
    fetch = [bid for bid in missing if bid in forecasts and bid not in given]
    if fetch:
        got = await asyncio.gather(
            *(
                _fetch_forecast(io, {**Forecast.params, **specs[bid].params}, specs[bid].type)
                for bid in fetch
            )
        )
        # the states as they are now, after the wait (the running plan went on meanwhile)
        values, missing = mgr.sim_inputs(plan)
        values.update(
            {bid: v for bid, v in zip(fetch, got, strict=True) if v is not None and bid in missing}
        )
    values.update(given)
    missing = [bid for bid in missing if bid not in values and bid not in skip]
    assumed = {bid: "forecast_frozen" for bid in forecasts if bid in values}
    return values, missing, assumed


def _is_forecast(block_type: str) -> bool:
    """FORECAST or PRICES: fetched once for a simulation from now, then frozen."""
    cls = get_block_class(block_type)
    return cls is not None and issubclass(cls, _Fetched)


@dataclass
class _SimEntry:
    live: LiveSim
    conn: Any
    msg_id: int
    used: float
    ticked: float
    unsub: Any = None
    ended: bool = False
    sid: str = ""
    #: the task driving a jump in the executor (one chunk at a time), else None
    running: asyncio.Task | None = None
    #: requests waiting for the running chunk (no new chunk starts meanwhile)
    waiting: int = 0


def _sims(hass: HomeAssistant) -> dict[str, _SimEntry]:
    sims: dict[str, _SimEntry] = hass.data.setdefault(SIM_SESSIONS, {})
    return sims


def _end_sim(hass: HomeAssistant, sid: str, reason: str | None = None) -> None:
    """Stop the ticker, close the session and drop it; ``reason``: tell the subscriber."""
    entry = _sims(hass).pop(sid, None)
    if entry is None or entry.ended:
        return
    entry.ended = True
    if entry.unsub is not None:
        entry.unsub()
    if entry.running is None:  # else the jump task closes it after its chunk
        entry.live.close()
    if reason is not None:
        entry.conn.subscriptions.pop(entry.msg_id, None)
        entry.conn.send_message(websocket_api.event_message(entry.msg_id, {"ended": reason}))


def _sim_entry(hass: HomeAssistant, conn: Any, msg: dict) -> _SimEntry | None:
    """The caller's session (another connection's session counts as unknown)."""
    entry = _sims(hass).get(msg["session"])
    if entry is None or entry.conn is not conn:
        conn.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "unknown simulation session")
        return None
    entry.used = time.monotonic()
    return entry


def _sim_push(entry: _SimEntry) -> None:
    """Send what changed right away (after a request, without waiting for the next tick)."""
    diff = entry.live.message()
    if diff:
        entry.conn.send_message(websocket_api.event_message(entry.msg_id, diff))


async def _sim_ready(hass: HomeAssistant, conn: Any, msg: dict) -> _SimEntry | None:
    """The caller's session once no jump chunk runs in the executor (requests never touch a
    session while a chunk does; no new chunk starts while one waits)."""
    entry = _sim_entry(hass, conn, msg)
    if entry is None or entry.running is None:
        return entry
    entry.waiting += 1
    try:
        while entry.running is not None:
            await asyncio.shield(entry.running)
    finally:
        entry.waiting -= 1
    if entry.ended:
        conn.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "unknown simulation session")
        return None
    return entry


@callback
def _sim_kick(hass: HomeAssistant, entry: _SimEntry) -> None:
    """Drive a pending jump (or a long step) in the executor, one chunk at a time."""
    if entry.ended or entry.running is not None or entry.waiting or not entry.live.jumping:
        return
    task = hass.async_create_background_task(
        _sim_jump(hass, entry), f"yaac simulation {entry.sid} jump"
    )
    if not task.done():  # an eagerly started task that already ended cleared nothing
        entry.running = task


async def _sim_jump(hass: HomeAssistant, entry: _SimEntry) -> None:
    """Chunks of ``JUMP_CHUNK`` s computing time until the target, a request waits or the
    session ends; the clock (``sim``) goes out after each chunk, everything else at the end."""
    live = entry.live
    try:
        while live.jumping and not entry.ended and not entry.waiting:
            await hass.async_add_executor_job(live.run_chunk)
            if not entry.ended:
                entry.conn.send_message(
                    websocket_api.event_message(entry.msg_id, {"sim": live.info()})
                )
    except Exception:
        _LOGGER.exception("simulation jump failed")
        _end_sim(hass, entry.sid, "error")
    finally:
        entry.running = None
        entry.ticked = time.monotonic()  # the play ticks do not catch up the jump time
        if entry.ended:
            live.close()
    if not entry.ended:
        _sim_push(entry)


def _given_series(plan: Plan, inputs: dict[str, Any], series: dict[str, list[Any]]) -> None:
    """Replace the series of input blocks by the given ones (``ValueError`` for a block that is
    no input block or a fetched one other than FORECAST, which takes numbers as hourly values)."""
    specs = {s.id: s for s in plan.blocks}
    for bid, points in series.items():
        spec = specs.get(bid)
        cls = get_block_class(spec.type) if spec else None
        if cls is None or not issubclass(cls, _In):
            raise ValueError(f"{bid} is not an input block")
        fetched = issubclass(cls, _Fetched)
        if fetched and not issubclass(cls, Forecast):
            raise ValueError(f"{bid}: a series cannot be given for this block")
        inputs[bid] = [(t, [float(v)] if fetched else v) for t, v in sorted(points)]


def _is_input(block_type: str) -> bool:
    cls = get_block_class(block_type)
    return cls is not None and issubclass(cls, _In)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/sim/subscribe",
        vol.Exclusive("plan_id", "plan"): str,
        vol.Exclusive("plan", "plan"): dict,
        #: start values of the inputs: the current HA states ("now"), only ``inputs`` ("hand")
        #: or the recorder history from a past time on, played forward (``{"at": epoch s}``)
        vol.Optional("start", default="now"): vol.Any(
            vol.In(["now", "hand"]), {vol.Required("at"): FINITE}
        ),
        #: simulated start time of "now"/"hand" (epoch seconds, default: now)
        vol.Optional("t0"): FINITE,
        #: start values per input block (override the HA states; from a history point: a
        #: fixed value instead of the history)
        vol.Optional("inputs", default={}): {str: vol.Any(bool, int, float, str, None, list, dict)},
        #: value series per input block, ``[[epoch s, value], ...]``, fed at their times (the
        #: blinds demo plays the weather of a day); replaces ``inputs`` and the states of
        #: that block; a FORECAST block takes numbers (its only hourly value)
        vol.Optional("series", default={}): vol.All(
            {str: vol.All([[FINITE, vol.Any(bool, int, float)]], vol.Length(max=MAX_SERIES))},
            vol.Length(max=MAX_SERIES_BLOCKS),
        ),
        #: retained block states (timers, counters, ...): "fresh" or "live" = those of the
        #: running plan with the same id (start "now" only)
        vol.Optional("states", default="fresh"): vol.In(["fresh", "live"]),
        #: name of a scenario in ``plan.sim.scenarios``: its hand changes are applied on time
        vol.Optional("scenario"): str,
        vol.Optional("speed", default=1): vol.In(SPEEDS),
        vol.Optional("playing", default=True): bool,
        #: inputs follow what the plan's own outputs write to the entity they read
        vol.Optional("write_back", default=True): bool,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_sim_subscribe(hass: HomeAssistant, conn: Any, msg: dict) -> None:
    """Interactive simulation of a saved or unsaved plan in a sandbox; never writes to HA.

    First event: the full live snapshot (like ``yaac/live/subscribe``) plus ``session``,
    ``missing`` (input blocks without a start value), ``assumed`` (inputs fed by a synthetic
    signal or an assumption), ``history_end`` (start from a history point: the end of the
    recorded history, after it the inputs hold their last value; else null) and ``sim`` (clock
    and play state); then only what changed, about ten times a second. Input blocks with a
    signal in ``plan.sim.signals`` follow it over the simulated time. ``states: "live"`` starts
    the blocks with a state (timers, counters, ...) where the running plan with the same id is.
    ``scenario``: the hand changes of that scenario are applied at their time after the start.
    With ``write_back`` (default) inputs follow what the plan's outputs write to the entity
    they read; a value set by hand (also by the scenario) holds until the next write.
    Ends on unsubscribe or after 10 min without a request (event ``{"ended": "idle"}``)."""
    mgr = _manager(hass)
    if mgr is None:
        conn.send_error(msg["id"], "not_loaded", "YAAC is not loaded")
        return
    sims = _sims(hass)
    if len(sims) >= MAX_SIM_SESSIONS:
        conn.send_error(
            msg["id"], "too_many_sessions", f"at most {MAX_SIM_SESSIONS} simulations at a time"
        )
        return
    try:
        if "plan" in msg:
            authored = Plan.from_dict(migrate(dict(msg["plan"])))
        elif "plan_id" in msg:
            authored = Plan.from_dict(mgr.get(msg["plan_id"]).data)
        else:
            conn.send_error(msg["id"], "invalid_format", "plan or plan_id required")
            return
        flat = mgr.expand(authored)  # block type instances run as their blocks
    except UnknownPlanError as err:
        conn.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, f"unknown plan {err}")
        return
    except ValidationError as err:
        conn.send_message(_error(msg["id"], "invalid_plan", str(err), errors=err.errors))
        return
    # page references inside the plan run as wires (no reference routing in a simulation)
    plan = local_refs(flat.flat)
    script = _scenario(plan, msg)
    if script is None:
        conn.send_error(msg["id"], "sim_failed", f"unknown scenario {msg['scenario']}")
        return
    start = msg["start"]
    states: dict[str, Any] | None = None
    if msg["states"] == "live":
        if start != "now":
            conn.send_error(
                msg["id"], "sim_failed", "the states of the running plan need a start from now"
            )
            return
        if mgr.live_states(plan.id) is None:  # taken after the inputs loaded, see below
            conn.send_error(msg["id"], "sim_failed", f"plan {plan.id} is not running")
            return
    now = dt_util.utcnow().timestamp()
    if isinstance(start, dict) and start["at"] >= now:
        conn.send_error(msg["id"], "sim_failed", "the start must be in the past")
        return
    if isinstance(start, dict) and start["at"] < now - MAX_SPAN:
        conn.send_error(msg["id"], "sim_failed", "the start can be at most 31 days back")
        return
    signals = _signal_blocks(plan)
    #: end of the recorded history the inputs play (start from a history point): from then on
    #: they hold their last value
    history_end: float | None = None
    # the socket may close (or the client unsubscribe) while the inputs load: then the
    # session must not start, nothing would ever end it
    gone = False

    def cancel() -> None:
        nonlocal gone
        gone = True

    conn.subscriptions[msg["id"]] = cancel
    try:
        if isinstance(start, dict):  # from a history point: the recorder history played forward
            t0 = start["at"]
            history_end = now
            given = {bid: [(t0, v)] for bid, v in msg["inputs"].items()}
            inputs, missing, assumed = await _replay_inputs(
                hass,
                mgr,
                _data(hass).io,
                plan,
                t0,
                history_end,
                given,
                {plan.id},
                time.monotonic() + MAX_SECONDS,
                skip=set(signals),
            )
        elif start == "now":
            t0 = msg["t0"] if "t0" in msg else now
            values, missing, assumed = await _now_inputs(
                mgr, _data(hass).io, plan, msg["inputs"], set(signals)
            )
            inputs = {bid: [(t0, v)] for bid, v in values.items()}
        else:  # by hand: every input starts without a value
            t0 = msg["t0"] if "t0" in msg else now
            inputs = {bid: [(t0, v)] for bid, v in msg["inputs"].items()}
            missing = [
                s.id
                for s in plan.blocks
                if s.id not in inputs and s.id not in signals and _is_input(s.type)
            ]
            assumed = {}
    finally:
        if conn.subscriptions.get(msg["id"]) is cancel:
            del conn.subscriptions[msg["id"]]
    if gone:
        return
    if msg["states"] == "live":
        # the block states of the running plan at the time the input states were read
        states = mgr.live_states(plan.id)
        if states is None:
            conn.send_error(msg["id"], "sim_failed", f"plan {plan.id} is not running")
            return
    if len(sims) >= MAX_SIM_SESSIONS:  # another one started while the inputs loaded
        conn.send_error(
            msg["id"], "too_many_sessions", f"at most {MAX_SIM_SESSIONS} simulations at a time"
        )
        return
    assumed.update(signals)
    try:
        if msg["series"]:
            _given_series(plan, inputs, msg["series"])
        sim = SimSession(
            plan,
            inputs,
            t0,
            t0 + MAX_SPAN,
            mgr.policy,
            keys=[],  # no series: the session sends live snapshots
            states=states,
            scenario=script,
            write_back=msg["write_back"],
            # from a history point the history holds what the writes did until its end
            write_back_from=history_end,
            outputs=mgr.sim_outputs(plan) if start == "now" else None,
        )
        live = LiveSim(sim, flat, msg["speed"], msg["playing"])
    except ValidationError as err:
        conn.send_message(_error(msg["id"], "invalid_plan", str(err), errors=err.errors))
        return
    except (ValueError, TypeError, EngineError) as err:
        conn.send_error(msg["id"], "sim_failed", str(err))
        return
    sid = secrets.token_hex(6)
    now = time.monotonic()
    entry = _SimEntry(live, conn, msg["id"], used=now, ticked=now, sid=sid)
    sims[sid] = entry

    @callback
    def tick(_now: Any) -> None:
        if entry.ended:
            return
        if _manager(hass) is None:
            _end_sim(hass, sid, "unloaded")
            return
        t = time.monotonic()
        if t - entry.used > SIM_IDLE:
            _end_sim(hass, sid, "idle")
            return
        if entry.running is not None:  # a jump chunk runs in the executor
            return
        wall_dt, entry.ticked = t - entry.ticked, t
        try:
            if live.jumping:
                _sim_kick(hass, entry)
                return
            live.tick(wall_dt)
            _sim_push(entry)
        except Exception:
            _LOGGER.exception("simulation of %s failed", plan.id)
            _end_sim(hass, sid, "error")

    entry.unsub = async_track_time_interval(hass, tick, SIM_TICK)
    conn.subscriptions[msg["id"]] = lambda: _end_sim(hass, sid)
    conn.send_result(msg["id"])
    first = live.message() or {}
    conn.send_message(
        websocket_api.event_message(
            msg["id"],
            {
                **first,
                "session": sid,
                "missing": missing,
                "assumed": assumed,
                "history_end": history_end,
            },
        )
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/sim/control",
        vol.Required("session"): str,
        vol.Required("action"): vol.In(CONTROLS),
        vol.Optional("speed"): vol.In(SPEEDS),
        vol.Optional("seconds"): vol.All(FINITE, vol.Range(min=0, max=MAX_JUMP)),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_sim_control(hass: HomeAssistant, conn: Any, msg: dict) -> None:
    """Play, pause, step, change the speed or jump ahead; result: the ``sim`` state. A jump
    runs in the executor; the ``sim`` events show its progress."""
    entry = await _sim_ready(hass, conn, msg)
    if entry is None:
        return
    try:
        entry.live.control(msg["action"], msg.get("speed"), msg.get("seconds"))
    except ValueError as err:
        conn.send_error(msg["id"], "sim_failed", str(err))
    else:
        conn.send_result(msg["id"], entry.live.info())
        _sim_push(entry)
    _sim_kick(hass, entry)  # last: the chunk may start right away


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/sim/set",
        vol.Required("session"): str,
        vol.Required("action"): vol.In(SETS),
        vol.Required("block_id"): str,
        vol.Optional("port"): str,
        vol.Optional("value"): vol.Any(bool, int, float, str, None, list, dict),
        vol.Optional("params"): dict,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_sim_set(hass: HomeAssistant, conn: Any, msg: dict) -> None:
    """Hand-set an input, force/release an output or change parameters in the simulation;
    result: the ``sim`` state and the active forces."""
    entry = await _sim_ready(hass, conn, msg)
    if entry is None:
        return
    try:
        entry.live.apply(
            msg["action"], msg["block_id"], msg.get("port"), msg.get("value"), msg.get("params")
        )
    except (ValueError, TypeError, EngineError) as err:
        conn.send_error(msg["id"], "sim_failed", str(err))
    else:
        snap = entry.live.snapshot()
        conn.send_result(msg["id"], {"sim": snap["sim"], "forces": snap["forces"]})
        _sim_push(entry)
    _sim_kick(hass, entry)  # last: the chunk may start right away


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/sim/scenario", vol.Required("session"): str}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_sim_scenario(hass: HomeAssistant, conn: Any, msg: dict) -> None:
    """The hand changes of the session as scenario entries (``dt`` from the start), to save
    in ``plan.sim.scenarios``; ``full``: more changes than recorded (the later ones miss)."""
    entry = await _sim_ready(hass, conn, msg)
    if entry is None:
        return
    sim = entry.live.sim
    conn.send_result(msg["id"], {"overrides": sim.scenario(), "full": sim.overrides_full})
    _sim_kick(hass, entry)  # a jump a waiting request held up goes on


# -- blinds demo -------------------------------------------------------------------

#: hass.data key of the demo sessions of the page connections (demo id -> connection)
DEMO_CONNS = "yaac_demo_conns"


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/demo/start",
        vol.Required("plan_id"): str,
        #: the OUT_REAL blocks of the saved plan that write the covers (position or slats)
        vol.Required("blocks"): vol.All([str], vol.Length(min=1, max=16)),
    }
)
@websocket_api.require_admin
@_guard
def ws_demo_start(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Blinds demo: drive real covers from a simulation. The live plans stop writing to
    exactly these covers, their position and tilt are recorded now and written back when the
    demo ends: ``yaac/demo/stop``, the page closing (this subscription ends), the shutdown of
    Home Assistant or the safety timeout (30 min). First event: ``demo`` (id), the recorded
    values, ``timeout`` and ``min_interval``; the last one is ``{"ended": reason}``. Demo
    values go through ``yaac/demo/write``."""
    box: list[Any] = []

    def ended(reason: str) -> None:
        conn.subscriptions.pop(msg["id"], None)
        conn.send_message(websocket_api.event_message(msg["id"], {"ended": reason}))
        hass.data.get(DEMO_CONNS, {}).pop(box[0].id if box else "", None)

    try:
        session = mgr.demo_start(msg["plan_id"], msg["blocks"], ended)
    except DemoError as err:
        conn.send_error(msg["id"], "demo_failed", str(err))
        return
    box.append(session)
    hass.data.setdefault(DEMO_CONNS, {})[session.id] = conn
    conn.subscriptions[msg["id"]] = lambda: session.stop("disconnect")
    conn.send_result(msg["id"])
    conn.send_message(websocket_api.event_message(msg["id"], session.info()))


def _demo_session(mgr: Manager, hass: HomeAssistant, conn: Any, msg: dict) -> Any:
    """The caller's demo session (another connection's session counts as unknown)."""
    session = mgr.demo.get(msg["demo"])
    if session is None or hass.data.get(DEMO_CONNS, {}).get(msg["demo"]) is not conn:
        conn.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "unknown demo")
        return None
    return session


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/demo/write",
        vol.Required("demo"): str,
        vol.Required("entity_id"): str,
        vol.Required("kind"): vol.In(["position", "tilt"]),
        vol.Required("value"): FINITE,
    }
)
@websocket_api.require_admin
@_guard
def ws_demo_write(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Write a demo position or tilt (%) to a held cover. At most one change per cover and
    kind every 5 s: a faster one waits and the latest value is written when the time is up.
    Result: ``status`` (written, deferred, unchanged) and ``remaining`` seconds of the demo."""
    session = _demo_session(mgr, hass, conn, msg)
    if session is None:
        return
    try:
        status = session.write(msg["entity_id"], msg["kind"], msg["value"])
    except DemoError as err:
        conn.send_error(msg["id"], "demo_failed", str(err))
        return
    conn.send_result(
        msg["id"],
        {"status": status, "remaining": round(session.remaining, 1), "writes": session.writes},
    )


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/demo/stop", vol.Required("demo"): str}
)
@websocket_api.require_admin
@_guard
def ws_demo_stop(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """End a demo: the covers are set back to their recorded position and tilt and the live
    plans write to them again. Result: the recorded values."""
    session = _demo_session(mgr, hass, conn, msg)
    if session is None:
        return
    saved = {e: dict(v) for e, v in session.saved.items()}
    session.stop("stopped")
    conn.send_result(msg["id"], {"saved": saved})


LOG_FILTERS = {
    vol.Optional("plan"): str,
    vol.Optional("entity"): str,
    vol.Optional("kind"): [vol.In(KINDS)],
    vol.Optional("after_seq", default=0): vol.Coerce(int),
    vol.Optional("limit", default=500): vol.All(vol.Coerce(int), vol.Range(0, ENTRIES_RANGE[1])),
}


def _log_query(mgr: Manager, msg: dict) -> list[dict[str, Any]]:
    return mgr.log.query(
        plan=msg.get("plan"),
        kind=msg.get("kind"),
        entity=msg.get("entity"),
        after_seq=msg["after_seq"],
        limit=msg["limit"],
    )


@websocket_api.websocket_command({vol.Required("type"): "yaac/log/get", **LOG_FILTERS})
@websocket_api.require_admin
@_guard
def ws_log_get(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """Event log entries (oldest first, the newest ``limit``) and the write counters."""
    conn.send_result(
        msg["id"],
        {"entries": _log_query(mgr, msg), "seq": mgr.log.seq, "counts": mgr.log.write_counts()},
    )


@websocket_api.websocket_command({vol.Required("type"): "yaac/log/subscribe", **LOG_FILTERS})
@websocket_api.require_admin
@_guard
def ws_log_subscribe(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    """First event: the matching backlog; then new entries, batched every 250 ms."""
    plan, entity, kinds = msg.get("plan"), msg.get("entity"), msg.get("kind")
    pending: list[dict[str, Any]] = []
    timer: Any = None

    @callback
    def flush(_now: Any) -> None:
        nonlocal timer
        timer = None
        batch = pending[:]
        pending.clear()
        conn.send_message(websocket_api.event_message(msg["id"], {"entries": batch}))

    @callback
    def added(entry: dict[str, Any]) -> None:
        nonlocal timer
        if plan and entry["plan"] != plan:
            return
        if entity and entry["entity"] != entity:
            return
        if kinds and entry["kind"] not in kinds:
            return
        pending.append(entry)
        if timer is None:
            timer = async_call_later(hass, LIVE_INTERVAL, flush)

    unsub = async_dispatcher_connect(hass, SIGNAL_LOG_ENTRY, added)

    @callback
    def unsubscribe() -> None:
        unsub()
        if timer is not None:
            timer()

    conn.subscriptions[msg["id"]] = unsubscribe
    conn.send_result(msg["id"])
    backlog = {"entries": _log_query(mgr, msg), "seq": mgr.log.seq, "backlog": True}
    conn.send_message(websocket_api.event_message(msg["id"], backlog))


@websocket_api.websocket_command({vol.Required("type"): "yaac/log/clear"})
@websocket_api.require_admin
@_guard
def ws_log_clear(hass: HomeAssistant, conn: Any, msg: dict, mgr: Manager) -> None:
    _data(hass).events.clear()
    conn.send_result(msg["id"])


@callback
def async_register(hass: HomeAssistant) -> None:
    for cmd in (
        ws_list,
        ws_get,
        ws_save,
        ws_rename_blocks,
        ws_delete,
        ws_history,
        ws_revision,
        ws_deleted,
        ws_restore,
        ws_enable,
        ws_meta,
        ws_sheets,
        ws_catalog,
        ws_force,
        ws_hand,
        ws_tune,
        ws_refs,
        ws_central_candidates,
        ws_scene_mgr_clear_learned,
        ws_lamp_preview,
        ws_central_links,
        ws_types_list,
        ws_types_save,
        ws_types_impact,
        ws_types_delete,
        ws_snippets_list,
        ws_snippets_save,
        ws_snippets_delete,
        ws_replay,
        ws_sim_subscribe,
        ws_sim_control,
        ws_sim_set,
        ws_sim_scenario,
        ws_demo_start,
        ws_demo_write,
        ws_demo_stop,
        ws_load,
        ws_code_policy,
        ws_code_check,
        ws_live,
        ws_log_get,
        ws_log_subscribe,
        ws_log_clear,
        *CALENDAR_COMMANDS,
        *DEBUG_COMMANDS,
    ):
        websocket_api.async_register_command(hass, cmd)
