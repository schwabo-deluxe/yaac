"""Websocket API of the debug view (admin only): ``yaac/debug/index``, ``get``, ``subscribe``,
``export``, ``stats`` and ``clear``. A *subject* is ``{"kind": "block", "plan", "block"}`` or
``{"kind": "entity", "entity"}`` (all blocks that use the entity). The payloads are built by
``engine/debug.py`` from the recording (``engine/trace.py``).

``yaac/debug/subscribe`` answers with a result, then sends a full ``DebugPayload`` as the first
event and, every second while something changed, ``{"delta": true, ...}`` (rows after the
sequence number last sent, the fresh ``current`` of adapter blocks, new events); ``{"meta":
true, ...}`` when the plan was rewired or restarted (block traces without rows),
``{"deleted": true}`` when the subject is gone.
"""

from __future__ import annotations

import json
import math
from collections.abc import Callable
from datetime import timedelta
from pathlib import Path
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.event import async_track_time_interval

from .data import YaacData, loaded_data
from .engine import debug as dbg
from .engine.manager import UnknownPlanError

DELTA_INTERVAL = timedelta(seconds=1)
LANGS = ("en", "de")


def _finite(value: float) -> float:
    if not math.isfinite(value):
        raise vol.Invalid("must be a finite number")
    return value


FINITE = vol.All(vol.Coerce(float), _finite)
SUBJECT = vol.Any(
    {vol.Required("kind"): "block", vol.Required("plan"): str, vol.Required("block"): str},
    {vol.Required("kind"): "entity", vol.Required("entity"): str},
    {
        vol.Required("kind"): "blocks",
        vol.Required("items"): vol.All(
            [{vol.Required("plan"): str, vol.Required("block"): str}], vol.Length(min=1, max=6)
        ),
    },
)
LANG = vol.All(str, vol.In(LANGS))

_VERSION: str | None = None


def _version() -> str:
    global _VERSION
    if _VERSION is None:
        try:
            raw = (Path(__file__).parent / "manifest.json").read_text(encoding="utf-8")
            _VERSION = str(json.loads(raw).get("version", ""))
        except (OSError, ValueError):
            _VERSION = ""
    return _VERSION


def _guard(handler: Callable[..., None]) -> Callable[..., None]:
    """Look up the loaded YAAC data (with its recording) and map errors."""

    @callback
    def wrapper(hass: HomeAssistant, conn: websocket_api.ActiveConnection, msg: dict) -> None:
        data = loaded_data(hass)
        if data is None or data.trace is None:
            conn.send_error(msg["id"], "not_loaded", "YAAC is not loaded")
            return
        try:
            handler(hass, conn, msg, data)
        except UnknownPlanError as err:
            conn.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, f"unknown plan {err}")

    return wrapper


def _subject(msg: dict) -> dict[str, Any]:
    return dict(msg["subject"])


@websocket_api.websocket_command({vol.Required("type"): "yaac/debug/index"})
@websocket_api.require_admin
@_guard
def ws_index(hass: HomeAssistant, conn: Any, msg: dict, data: YaacData) -> None:
    assert data.trace is not None
    conn.send_result(msg["id"], dbg.subject_index(data.manager, data.trace.recorder))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/debug/get",
        vol.Required("subject"): SUBJECT,
        vol.Optional("start"): FINITE,
        vol.Optional("end"): FINITE,
        vol.Optional("lang"): LANG,
        vol.Optional("ports"): [str],
    }
)
@websocket_api.require_admin
@_guard
def ws_get(hass: HomeAssistant, conn: Any, msg: dict, data: YaacData) -> None:
    assert data.trace is not None
    payload = dbg.build_payload(
        data.manager,
        data.trace.recorder,
        _subject(msg),
        msg.get("start"),
        msg.get("end"),
        msg.get("lang", "en"),
        msg.get("ports"),
    )
    conn.send_result(msg["id"], payload)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/debug/subscribe",
        vol.Required("subject"): SUBJECT,
        vol.Optional("lang"): LANG,
    }
)
@websocket_api.require_admin
@_guard
def ws_subscribe(hass: HomeAssistant, conn: Any, msg: dict, data: YaacData) -> None:
    assert data.trace is not None
    rec, mgr = data.trace.recorder, data.manager
    iden = msg["id"]
    subject = _subject(msg)
    lang = msg.get("lang", "en")
    first = dbg.build_payload(mgr, rec, subject, lang=lang)
    seen: dict[str, Any] = {"seq": rec.seq, "metas": _metas(rec, subject, mgr), "cur": None}
    seen["log"] = dbg.log_events_since(mgr, subject, 1 << 62)[1]
    seen["cur"] = _currents(mgr, subject, lang)
    unsub: list[Callable[[], None]] = []

    def stop() -> None:
        while unsub:
            unsub.pop()()

    @callback
    def tick(_now: Any) -> None:
        live = loaded_data(hass)
        if live is None or live.trace is None or live.trace.recorder is not rec:
            conn.send_message(websocket_api.event_message(iden, {"deleted": True}))
            stop()
            return
        blocks = dbg.subject_blocks(mgr, subject)
        if not blocks or not any(
            rec.by_block.get(b) or rec.plan_meta(b[0]) is not None for b in blocks
        ):
            conn.send_message(websocket_api.event_message(iden, {"deleted": True}))
            stop()
            return
        metas = _metas(rec, subject, mgr)
        if metas != seen["metas"]:
            seen["metas"] = metas
            now = rec.now()
            p = dbg.build_payload(mgr, rec, subject, now, now, lang)
            conn.send_message(
                websocket_api.event_message(
                    iden,
                    {
                        "meta": True,
                        "seq": rec.seq,
                        "now": now,
                        "blocks": [dbg.meta_view(b) for b in p["blocks"]],
                    },
                )
            )
        cur = _currents(mgr, subject, lang)
        writes, seen["log"] = dbg.log_events_since(mgr, subject, seen["log"])
        if rec.seq == seen["seq"] and cur == seen["cur"] and not writes:
            return
        delta = dbg.build_delta(mgr, rec, subject, seen["seq"], lang)
        delta["events"] = sorted([*delta["events"], *writes], key=lambda e: e[0])
        seen["seq"], seen["cur"] = delta["seq"], cur
        conn.send_message(websocket_api.event_message(iden, delta))

    unsub.append(async_track_time_interval(hass, tick, DELTA_INTERVAL))
    conn.subscriptions[iden] = stop
    conn.send_result(iden)
    conn.send_message(websocket_api.event_message(iden, first))


def _metas(rec: Any, subject: dict[str, Any], mgr: Any) -> tuple[int, ...]:
    """Identity of the plan metas of the subject's plans (they change on a restart or rewire)."""
    return tuple(
        id(rec.plan_meta(p)) for p in sorted({p for p, _ in dbg.subject_blocks(mgr, subject)})
    )


def _currents(mgr: Any, subject: dict[str, Any], lang: str) -> dict[str, Any]:
    return {
        f"{p}/{b}": dbg.current_adapter(mgr, p, b, lang)
        for p, b in dbg.subject_blocks(mgr, subject)
    }


@websocket_api.websocket_command(
    {
        vol.Required("type"): "yaac/debug/export",
        vol.Required("subject"): SUBJECT,
        vol.Optional("lang"): LANG,
    }
)
@websocket_api.require_admin
@_guard
def ws_export(hass: HomeAssistant, conn: Any, msg: dict, data: YaacData) -> None:
    assert data.trace is not None
    conn.send_result(
        msg["id"],
        dbg.export_payload(
            data.manager, data.trace.recorder, _subject(msg), msg.get("lang", "en"), _version()
        ),
    )


@websocket_api.websocket_command({vol.Required("type"): "yaac/debug/stats"})
@websocket_api.require_admin
@_guard
def ws_stats(hass: HomeAssistant, conn: Any, msg: dict, data: YaacData) -> None:
    assert data.trace is not None
    conn.send_result(msg["id"], data.trace.recorder.stats())


@websocket_api.websocket_command(
    {vol.Required("type"): "yaac/debug/clear", vol.Optional("subject"): SUBJECT}
)
@websocket_api.require_admin
@_guard
def ws_clear(hass: HomeAssistant, conn: Any, msg: dict, data: YaacData) -> None:
    assert data.trace is not None
    rec = data.trace.recorder
    subject = msg.get("subject")
    if subject is None:
        rec.clear()
    else:
        for plan, bid in dbg.subject_blocks(data.manager, dict(subject)):
            rec.clear({"plan": plan, "block": bid})
    conn.send_result(msg["id"])


COMMANDS = (ws_index, ws_get, ws_subscribe, ws_export, ws_stats, ws_clear)
