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
    resolver = _BlockResolver(mgr, subject)
    blocks0 = resolver.blocks()
    seen: dict[str, Any] = {"seq": rec.seq, "metas": _metas(rec, blocks0), "cur": None}
    seen["cur"] = _currents(mgr, blocks0, lang)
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
        blocks = resolver.blocks()
        if not blocks or not any(
            rec.by_block.get(b) or rec.plan_meta(b[0]) is not None for b in blocks
        ):
            conn.send_message(websocket_api.event_message(iden, {"deleted": True}))
            stop()
            return
        metas = _metas(rec, blocks)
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
        cur = _currents(mgr, blocks, lang)
        if rec.seq == seen["seq"] and cur == seen["cur"]:
            return
        delta = dbg.build_delta(mgr, rec, subject, seen["seq"], lang, blocks, cur)
        seen["seq"] = delta["seq"]  # the rows of other blocks moved the sequence number only
        if cur == seen["cur"] and dbg.delta_empty(delta):
            return
        seen["cur"] = cur
        conn.send_message(websocket_api.event_message(iden, delta))

    unsub.append(async_track_time_interval(hass, tick, DELTA_INTERVAL))
    conn.subscriptions[iden] = stop
    conn.send_result(iden)
    conn.send_message(websocket_api.event_message(iden, first))


class _BlockResolver:
    """The blocks of a subscription's subject. An entity subject needs a scan of all plans; it
    is repeated only when a plan changed (its revision) or started / stopped."""

    def __init__(self, mgr: Any, subject: dict[str, Any]) -> None:
        self._mgr = mgr
        self._subject = subject
        self._sig: tuple[Any, ...] | None = None
        self._blocks: list[tuple[str, str]] = []

    def blocks(self) -> list[tuple[str, str]]:
        if self._subject.get("kind") != "entity":
            return dbg.subject_blocks(self._mgr, self._subject)
        sig = tuple(
            (
                s.id,
                id(s.runtime),
                (s.runtime.plan if s.runtime is not None else s.plan).rev
                if (s.runtime is not None or s.plan is not None)
                else None,
            )
            for s in self._mgr.plans.values()
        )
        if sig != self._sig:
            self._sig = sig
            self._blocks = dbg.subject_blocks(self._mgr, self._subject)
        return self._blocks


def _metas(rec: Any, blocks: list[tuple[str, str]]) -> tuple[int, ...]:
    """Identity of the plan metas of the subject's plans (they change on a restart or rewire)."""
    return tuple(id(rec.plan_meta(p)) for p in sorted({p for p, _ in blocks}))


def _currents(mgr: Any, blocks: list[tuple[str, str]], lang: str) -> dict[str, Any]:
    return {f"{p}/{b}": dbg.current_adapter(mgr, p, b, lang) for p, b in blocks}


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
