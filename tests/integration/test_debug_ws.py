"""Debug view: ``yaac/debug/*`` websocket API, the recording file (flush, unload, reload)."""

from __future__ import annotations

import threading
from datetime import timedelta
from pathlib import Path
from typing import Any

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_init import IN, OUT, _mgr, _set, _setup, ramp_plan

from custom_components.yaac.data import loaded_data
from custom_components.yaac.engine.trace import RecBatch

BLOCK = {"kind": "block", "plan": "ramp", "block": "r"}


async def _call(ws: Any, iden: int, **msg: Any) -> dict[str, Any]:
    await ws.send_json({"id": iden, **msg})
    reply: dict[str, Any] = await ws.receive_json()
    return reply


async def _running(hass: HomeAssistant) -> Any:
    mgr = _mgr(hass)
    mgr.save(ramp_plan())
    mgr.set_enabled("ramp", True)
    await hass.async_block_till_done()
    return mgr


async def _tick(hass: HomeAssistant, freezer: Any, seconds: float = 1.0) -> None:
    freezer.tick(timedelta(seconds=seconds))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def test_index_lists_plans_blocks_and_entities(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    await _setup(hass)
    await _running(hass)
    ws = await hass_ws_client(hass)
    res = (await _call(ws, 1, type="yaac/debug/index"))["result"]
    (plan,) = res["plans"]
    assert plan["plan"] == "ramp" and plan["running"] is True
    assert {b["block"] for b in plan["blocks"]} == {"i", "r", "o"}
    blk = next(b for b in plan["blocks"] if b["block"] == "i")
    assert blk["type"] == "IN_REAL" and blk["entity"] == IN and blk["adapter"] is None
    assert res["entities"][IN] == [{"plan": "ramp", "block": "i", "type": "IN_REAL", "dir": "in"}]
    assert res["entities"][OUT][0]["dir"] == "out"
    assert res["recorded_only"] == []


async def test_get_block_entity_and_language(
    hass: HomeAssistant, hass_ws_client: Any, freezer: Any
) -> None:
    await _setup(hass)
    await _running(hass)
    await _set(hass, IN, 40)
    await _tick(hass, freezer, 10)
    await _set(hass, IN, 55)
    ws = await hass_ws_client(hass)
    p = (await _call(ws, 1, type="yaac/debug/get", subject=BLOCK, lang="de"))["result"]
    assert p["format"] == "yaac-debug/1" and p["subject"] == BLOCK and p["end"] >= p["start"]
    (b,) = p["blocks"]
    assert (b["plan"], b["block"], b["type"], b["running"]) == ("ramp", "r", "RAMP", True)
    ports = {x["key"]: x for x in b["ports"]}
    assert ports["ramp/r#OUT"]["dir"] == "out" and ports["ramp/r#OUT"]["v"][-1] == 55.0
    inp = ports["ramp/r#IN"]
    assert inp["dir"] == "in" and inp["source"] == {"plan": "ramp", "block": "i", "port": "OUT"}
    assert inp["v"][-1] == 55.0 and inp["t"] == sorted(inp["t"])
    assert ports["ramp/r#UP"]["const"] == 0 and ports["ramp/r#UP"]["t"] == []
    assert b["neighbours"]["in"][0]["from"]["block"] == "i"
    assert b["neighbours"]["out"][0]["to"][0]["block"] == "o"
    assert (
        b["adapter"] is None and isinstance(p["sun"], list) and p["sun"][0][0] is None or p["sun"]
    )
    assert "start" in [e[1] for e in p["events"]]
    only = (await _call(ws, 2, type="yaac/debug/get", subject=BLOCK, ports=["IN"]))["result"]
    assert [x["port"] for x in only["blocks"][0]["ports"]] == ["IN"]
    ent = (await _call(ws, 3, type="yaac/debug/get", subject={"kind": "entity", "entity": IN}))[
        "result"
    ]
    assert [x["block"] for x in ent["blocks"]] == ["i"]
    bad = await _call(ws, 4, type="yaac/debug/get", subject={"kind": "block", "plan": "x"})
    assert not bad["success"]
    multi = {"kind": "blocks", "items": [{"plan": BLOCK["plan"], "block": BLOCK["block"]}]}
    ok = await _call(ws, 6, type="yaac/debug/get", subject=multi)
    assert ok["success"] and [b["block"] for b in ok["result"]["blocks"]] == [BLOCK["block"]]
    none = await _call(ws, 7, type="yaac/debug/get", subject={"kind": "blocks", "items": []})
    assert not none["success"]
    nan = await _call(ws, 5, type="yaac/debug/get", subject=BLOCK, start="nan")
    assert not nan["success"]


async def test_subscribe_full_delta_and_meta(
    hass: HomeAssistant, hass_ws_client: Any, freezer: Any
) -> None:
    await _setup(hass)
    mgr = await _running(hass)
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "yaac/debug/subscribe", "subject": BLOCK})
    res = await ws.receive_json()
    assert res["success"] and res["id"] == 1
    first = await ws.receive_json()
    assert first["type"] == "event" and first["event"]["format"] == "yaac-debug/1"
    seq = first["event"]["seq"]
    await _tick(hass, freezer, 2)  # nothing changed: no message
    await _set(hass, IN, 30)
    await _tick(hass, freezer, 2)
    msg = (await ws.receive_json())["event"]
    assert msg["delta"] is True and msg["seq"] > seq
    (blk,) = msg["blocks"]
    keys = {p["key"]: p for p in blk["ports"]}
    assert keys["ramp/r#IN"]["v"][-1] == 30.0 and "ramp/r#OUT" in keys
    assert blk["adapter"] is None
    # a save restarts the plan: a meta message follows (block traces without rows)
    data = mgr.plans["ramp"].data
    mgr.save({**data, "name": "Ramp 2"}, int(data["rev"]))
    await hass.async_block_till_done()
    await _tick(hass, freezer, 2)
    seen = []
    for _ in range(3):
        m = (await ws.receive_json())["event"]
        seen.append(m)
        if m.get("meta"):
            break
    meta = next(m for m in seen if m.get("meta"))
    assert meta["blocks"][0]["ports"] and all(p["t"] == [] for p in meta["blocks"][0]["ports"])
    # unsubscribe stops the ticks
    await ws.send_json({"id": 2, "type": "unsubscribe_events", "subscription": 1})
    reply = await ws.receive_json()
    while reply.get("id") != 2:  # events that were already on their way
        reply = await ws.receive_json()
    assert reply["success"]
    await _tick(hass, freezer, 2)


async def test_subscribe_sends_nothing_when_only_other_blocks_recorded(
    hass: HomeAssistant, hass_ws_client: Any, freezer: Any
) -> None:
    await _setup(hass)
    await _running(hass)
    data = loaded_data(hass)
    assert data is not None and data.trace is not None
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "yaac/debug/subscribe", "subject": BLOCK})
    await ws.receive_json()
    first = (await ws.receive_json())["event"]
    # the recorder moves on (an event of another block) but nothing of this block: silence
    data.trace.recorder.record("ramp", RecBatch(marks=[("fired", {"block": "i", "port": "OUT"})]))
    assert data.trace.recorder.seq > first["seq"]
    await _tick(hass, freezer, 2)
    await _set(hass, IN, 30)
    await _tick(hass, freezer, 2)
    msg = (await ws.receive_json())["event"]
    # the first message is the one with the new rows (no empty delta before it)
    assert msg["delta"] is True and msg["blocks"][0]["ports"]
    assert [e for e in msg["events"] if e[1] == "fired"] == []


async def test_subscribe_reports_a_deleted_subject(
    hass: HomeAssistant, hass_ws_client: Any, freezer: Any
) -> None:
    await _setup(hass)
    mgr = await _running(hass)
    ws = await hass_ws_client(hass)
    sub = {"kind": "block", "plan": "ramp", "block": "i"}
    await ws.send_json({"id": 1, "type": "yaac/debug/subscribe", "subject": sub})
    await ws.receive_json()
    await ws.receive_json()
    mgr.delete("ramp")
    _data = loaded_data(hass)
    assert _data is not None
    _data.trace.recorder.clear()
    _data.trace.recorder.metas.clear()
    await hass.async_block_till_done()
    await _tick(hass, freezer, 2)
    got = None
    for _ in range(3):
        m = (await ws.receive_json())["event"]
        if m.get("deleted"):
            got = m
            break
    assert got == {"deleted": True}


async def test_export_stats_clear_and_admin_only(
    hass: HomeAssistant, hass_ws_client: Any, hass_admin_user: Any, freezer: Any
) -> None:
    await _setup(hass)
    await _running(hass)
    await _set(hass, IN, 12)
    ws = await hass_ws_client(hass)
    ex = (await _call(ws, 1, type="yaac/debug/export", subject=BLOCK))["result"]
    assert ex["format"] == "yaac-debug/1" and ex["exported"] > 0 and ex["version"]
    assert [m[1] for m in ex["metas"]["ramp"]] != [] and "ramp" in ex["metas"]
    assert isinstance(ex["log"], list)
    st = (await _call(ws, 2, type="yaac/debug/stats"))["result"]
    assert st["tracks"] > 0 and st["rows"] > 0 and st["top"][0]["bytes"] > 0
    assert st["warnings"] == [] and st["saved"] is None
    assert (await _call(ws, 3, type="yaac/debug/clear", subject=BLOCK))["success"]
    p = (await _call(ws, 4, type="yaac/debug/get", subject=BLOCK))["result"]
    assert all(
        x["t"] == [] or x["dir"] == "in" for x in p["blocks"][0]["ports"] if x["dir"] != "in"
    )
    assert (await _call(ws, 5, type="yaac/debug/clear"))["success"]
    hass_admin_user.groups = []  # a plain user
    ws2 = await hass_ws_client(hass)
    for i, cmd in enumerate(("index", "stats", "clear"), 10):
        res = await _call(ws2, i, type=f"yaac/debug/{cmd}")
        assert not res["success"] and res["error"]["code"] == "unauthorized"


async def test_file_is_written_on_flush_unload_and_restored(
    hass: HomeAssistant, hass_ws_client: Any, freezer: Any, trace_file: Path
) -> None:
    entry = await _setup(hass)
    await _running(hass)
    await _set(hass, IN, 21)
    await _tick(hass, freezer, 5)
    path = trace_file
    data = loaded_data(hass)
    assert data is not None and data.trace is not None and not path.exists()
    threads: list[str] = []
    rec = data.trace.recorder
    real = rec.encode

    def spy(snap: Any) -> bytes:
        threads.append(threading.current_thread().name)
        return real(snap)

    rec.encode = spy  # type: ignore[method-assign]
    await data.trace.async_flush()
    assert path.exists() and threads and threads[0] != threading.main_thread().name
    assert rec.saved is not None and not rec.dirty
    stat1 = path.stat().st_size
    assert not Path(str(path) + ".tmp").exists() and stat1 > 0
    # the flush timer: dirty recording is written after 15 minutes
    await _set(hass, IN, 22)
    path.unlink()
    await _tick(hass, freezer, 901)
    assert path.exists()
    path.unlink()
    await _set(hass, IN, 23)
    assert await hass.config_entries.async_unload(entry.entry_id)  # unload writes it
    assert path.exists()
    await _setup(hass, entry=entry)
    ws = await hass_ws_client(hass)
    p = (await _call(ws, 1, type="yaac/debug/get", subject=BLOCK))["result"]
    kinds = [e[1] for e in p["events"]]
    assert "restart" in kinds and kinds.count("start") >= 2
    out = next(x for x in p["blocks"][0]["ports"] if x["key"] == "ramp/r#OUT")
    assert 21.0 in out["v"] or 23.0 in out["v"]
