"""Plan revision history in HA: websocket API, restore, deleted plans, store and diagnostics."""

from __future__ import annotations

import json
from datetime import timedelta
from typing import Any

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_init import _mgr, _setup, ramp_plan

from custom_components.yaac.const import CONF_DIAG_PLANS, HISTORY_SAVE_DELAY
from custom_components.yaac.data import loaded_data
from custom_components.yaac.diagnostics import async_get_config_entry_diagnostics
from custom_components.yaac.engine.history import Limits

KEY = "yaac.plans.history"


async def _call(ws: Any, iden: int, **msg: Any) -> dict[str, Any]:
    await ws.send_json({"id": iden, **msg})
    res: dict[str, Any] = await ws.receive_json()
    return res


async def _save(ws: Any, iden: int, rev: int | None, **extra: Any) -> dict[str, Any]:
    res = await _call(ws, iden, type="yaac/plans/save", plan=ramp_plan(**extra), rev=rev)
    assert res["success"], res
    return res["result"]


async def test_saves_create_revisions_with_user(
    hass: HomeAssistant, hass_ws_client: Any, hass_admin_user: Any
) -> None:
    await _setup(hass)
    ws = await hass_ws_client(hass)
    await _save(ws, 1, None)
    hist = (await _call(ws, 2, type="yaac/plans/history", plan_id="ramp"))["result"]
    assert hist["revisions"] == []
    assert hist["current"]["rev"] == 1 and hist["current"]["user_id"] == hass_admin_user.id
    res = await _call(
        ws, 3, type="yaac/plans/save", plan=ramp_plan(rate=2), rev=1, note="faster ramp"
    )
    assert res["result"]["rev"] == 2
    await _save(ws, 4, 2, rate=3)
    # rename and a live tune bump the rev too
    await _call(ws, 5, type="yaac/plans/meta", plan_id="ramp", name="Ramp 2")
    tune = await _call(ws, 6, type="yaac/tune", plan_id="ramp", block_id="r", rev=4, comment="note")
    assert tune["success"], tune
    hist = (await _call(ws, 7, type="yaac/plans/history", plan_id="ramp"))["result"]
    revs = hist["revisions"]
    assert [r["rev"] for r in revs] == [4, 3, 2, 1]
    assert [r["change"] for r in revs] == ["tune", "meta", "save", "save"]
    assert revs[2]["note"] == "faster ramp" and revs[2]["kind"] == "save"
    assert revs[0]["user"] == hass_admin_user.name and revs[0]["by_id"] == hass_admin_user.id
    assert revs[0]["summary"] == {"blocks": 3, "wires": 2, "sheets": 1}
    assert revs[0]["size"] > 100 and all("plan" not in r for r in revs)
    assert hist["current"]["kind"] == "tune" and hist["current"]["rev"] == 5
    one = (await _call(ws, 8, type="yaac/plans/revision", plan_id="ramp", rev=2))["result"]
    assert one["plan"]["blocks"][1]["params"]["UP"] == 2 and one["rev"] == 2
    missing = await _call(ws, 9, type="yaac/plans/revision", plan_id="ramp", rev=99)
    assert missing["error"]["code"] == "not_found"


async def test_restore_checks_rev_and_is_undoable(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    ws = await hass_ws_client(hass)
    await _save(ws, 1, None)
    await _save(ws, 2, 1, rate=5)
    assert (await _call(ws, 3, type="yaac/plans/enable", plan_id="ramp", enabled=True))["success"]
    stale = await _call(ws, 4, type="yaac/plans/restore", plan_id="ramp", rev=1, current_rev=1)
    assert stale["error"]["code"] == "conflict"
    no_rev = await _call(ws, 5, type="yaac/plans/restore", plan_id="ramp", rev=1)
    assert no_rev["error"]["code"] == "conflict"
    res = await _call(ws, 6, type="yaac/plans/restore", plan_id="ramp", rev=1, current_rev=2)
    assert res["success"], res
    out = res["result"]
    assert out["rev"] == 3 and out["enabled"] is True and out["status"] == "running"
    assert out["plan"]["blocks"][1]["params"]["UP"] == 0
    hist = (await _call(ws, 7, type="yaac/plans/history", plan_id="ramp"))["result"]
    assert [r["rev"] for r in hist["revisions"]] == [2, 1]
    assert hist["current"]["kind"] == "restore" and hist["current"]["restored_from"] == 1
    # undo the restore: rev 2 comes back, explicitly disabled
    res = await _call(
        ws, 8, type="yaac/plans/restore", plan_id="ramp", rev=2, current_rev=3, enabled=False
    )
    assert res["result"]["rev"] == 4 and res["result"]["enabled"] is False
    assert res["result"]["plan"]["blocks"][1]["params"]["UP"] == 5
    hist = (await _call(ws, 9, type="yaac/plans/history", plan_id="ramp"))["result"]
    assert hist["revisions"][0]["rev"] == 3 and hist["revisions"][0]["restored_from"] == 1
    gone = await _call(ws, 10, type="yaac/plans/restore", plan_id="ramp", rev=42, current_rev=4)
    assert gone["error"]["code"] == "not_found"


async def test_deleted_plan_listed_and_restored(hass: HomeAssistant, hass_ws_client: Any) -> None:
    await _setup(hass)
    ws = await hass_ws_client(hass)
    await _save(ws, 1, None)
    await _save(ws, 2, 1, rate=4)
    assert (await _call(ws, 3, type="yaac/plans/enable", plan_id="ramp", enabled=True))["success"]
    assert (await _call(ws, 4, type="yaac/plans/delete", plan_id="ramp"))["success"]
    deleted = (await _call(ws, 5, type="yaac/plans/deleted"))["result"]
    assert [(d["id"], d["name"], d["rev"], d["revisions"]) for d in deleted] == [
        ("ramp", "Ramp", 2, 2)
    ]
    assert deleted[0]["change"] == "delete" and "plan" not in deleted[0]
    assert (await _call(ws, 6, type="yaac/plans/history", plan_id="ramp"))["result"][
        "current"
    ] is None
    res = await _call(ws, 7, type="yaac/plans/restore", plan_id="ramp")
    assert res["success"], res
    out = res["result"]
    assert out["rev"] == 3 and out["enabled"] is False  # comes back disabled, numbering goes on
    assert out["plan"]["blocks"][1]["params"]["UP"] == 4
    assert (await _call(ws, 8, type="yaac/plans/deleted"))["result"] == []
    # an older revision of a deleted plan
    assert (await _call(ws, 9, type="yaac/plans/delete", plan_id="ramp"))["success"]
    res = await _call(ws, 10, type="yaac/plans/restore", plan_id="ramp", rev=1)
    assert res["result"]["rev"] == 4 and res["result"]["plan"]["blocks"][1]["params"]["UP"] == 0
    # a new plan with the id of a deleted one goes on with its numbering
    assert (await _call(ws, 11, type="yaac/plans/delete", plan_id="ramp"))["success"]
    assert (await _save(ws, 12, None, rate=9))["rev"] == 5
    none = await _call(ws, 13, type="yaac/plans/restore", plan_id="nope")
    assert none["error"]["code"] == "invalid_format"


async def test_history_commands_need_admin(
    hass: HomeAssistant, hass_ws_client: Any, hass_admin_user: Any
) -> None:
    await _setup(hass)
    _mgr(hass).save(ramp_plan())
    hass_admin_user.groups = []
    ws = await hass_ws_client(hass)
    msgs: list[dict[str, Any]] = [
        {"type": "yaac/plans/history", "plan_id": "ramp"},
        {"type": "yaac/plans/revision", "plan_id": "ramp", "rev": 1},
        {"type": "yaac/plans/deleted"},
        {"type": "yaac/plans/restore", "plan_id": "ramp", "rev": 1, "current_rev": 1},
    ]
    for i, msg in enumerate(msgs, start=1):
        res = await _call(ws, i, **msg)
        assert res["error"]["code"] == "unauthorized", msg


async def test_limits_and_store_survive_reload(
    hass: HomeAssistant, hass_ws_client: Any, hass_storage: dict, freezer: Any
) -> None:
    entry = await _setup(hass)
    data = loaded_data(hass)
    assert data is not None
    data.history.history.limits = Limits(per_plan=3)
    ws = await hass_ws_client(hass)
    await _save(ws, 1, None)
    for rev in range(1, 6):
        await _save(ws, 1 + rev, rev, rate=rev)
    assert KEY not in hass_storage  # delayed write
    freezer.tick(timedelta(seconds=HISTORY_SAVE_DELAY + 1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    stored = hass_storage[KEY]["data"]
    assert [e["rev"] for e in stored["plans"]["ramp"]] == [3, 4, 5]
    assert stored["heads"]["ramp"]["rev"] == 6
    # unload writes pending changes at once
    assert (await _call(ws, 10, type="yaac/plans/delete", plan_id="ramp"))["success"]
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert [e["rev"] for e in hass_storage[KEY]["data"]["plans"]["ramp"]] == [4, 5, 6]
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    deleted = (await _call(ws, 11, type="yaac/plans/deleted"))["result"]
    assert [(d["id"], d["rev"]) for d in deleted] == [("ramp", 6)]
    hist = (await _call(ws, 12, type="yaac/plans/history", plan_id="ramp"))["result"]
    assert [r["rev"] for r in hist["revisions"]] == [6, 5, 4]


async def test_hand_from_home_assistant_is_coalesced(hass: HomeAssistant) -> None:
    await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(ramp_plan())
    mgr.set_enabled("ramp", True)
    for value in (1, 2, 3):
        mgr.set_hand("ramp", "r", "OUT", on=True, value=value)
    data = loaded_data(hass)
    assert data is not None
    revs = data.history.history.revisions("ramp")
    assert [(r["rev"], r["change"], r["by"]) for r in revs] == [(1, "hand", "system")]


async def test_diagnostics_history_sizes_only(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    mgr = _mgr(hass)
    mgr.save(ramp_plan())
    mgr.save(ramp_plan(rate=1), 1)
    diag = await async_get_config_entry_diagnostics(hass, entry)
    assert diag["history"]["revisions"] == 1 and diag["history"]["plans"]["ramp"]["bytes"] > 0
    assert "history_data" not in diag and '"wires"' not in json.dumps(diag)
    hass.config_entries.async_update_entry(entry, options={**entry.options, CONF_DIAG_PLANS: True})
    await hass.async_block_till_done()
    diag = await async_get_config_entry_diagnostics(hass, entry)
    assert diag["history_data"]["plans"]["ramp"][0]["plan"]["wires"]


async def test_sheet_switch_is_a_revision_without_restart(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    await _setup(hass)
    ws = await hass_ws_client(hass)
    await _save(ws, 1, None)
    assert (await _call(ws, 2, type="yaac/plans/enable", plan_id="ramp", enabled=True))["success"]
    rt = _mgr(hass).get("ramp").runtime
    off = [{"id": "1", "name": "Main", "enabled": False}]
    stale = await _call(ws, 3, type="yaac/plans/sheets", plan_id="ramp", rev=9, sheets=off)
    assert stale["error"]["code"] == "conflict"
    res = await _call(ws, 4, type="yaac/plans/sheets", plan_id="ramp", rev=1, sheets=off)
    assert res["success"], res
    assert res["result"]["rev"] == 2 and res["result"]["plan"]["sheets"] == off
    assert _mgr(hass).get("ramp").runtime is rt  # applied live, no restart
    hist = (await _call(ws, 5, type="yaac/plans/history", plan_id="ramp"))["result"]
    assert hist["current"]["kind"] == "sheet" and hist["revisions"][0]["rev"] == 1
    log = await _call(ws, 6, type="yaac/log/get", plan="ramp", kind=["plan"])
    assert any(e["text"] == "sheet off: Main" for e in log["result"]["entries"]), log
