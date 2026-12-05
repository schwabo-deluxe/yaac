"""Python code block options (allow code, imports with confirmation) and yaac/code/*."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from test_init import OUT, _mgr, _setup

from custom_components.yaac import code_policy
from custom_components.yaac.const import (
    CONF_ALLOW_CODE,
    CONF_ALLOW_IMPORTS,
    CONF_CONFIRM,
    CONF_DEV_ONLY,
)
from custom_components.yaac.engine.graph import CODE_DISABLED
from custom_components.yaac.engine.types import CodePolicy

ON = {CONF_ALLOW_CODE: True}


def code_plan(code: str = "y = 42") -> dict[str, Any]:
    return {
        "id": "py",
        "name": "Py",
        "blocks": [
            {
                "id": "c",
                "type": "PY",
                "params": {
                    "code": code,
                    "ports": {"in": [], "out": [{"name": "y", "type": "REAL"}]},
                },
            },
            {"id": "o", "type": "OUT_REAL", "params": {"entity_id": OUT}},
        ],
        "wires": [{"from": ["c", "y"], "to": ["o", "IN"]}],
    }


async def _call(ws: Any, iden: int, **msg: Any) -> dict[str, Any]:
    await ws.send_json({"id": iden, **msg})
    reply: dict[str, Any] = await ws.receive_json()
    return reply


def test_code_policy_from_options() -> None:
    assert code_policy({}) == CodePolicy()
    assert code_policy({CONF_ALLOW_IMPORTS: True}) == CodePolicy()  # imports need code
    assert code_policy(ON) == CodePolicy(code=True)
    assert code_policy({**ON, CONF_ALLOW_IMPORTS: True}) == CodePolicy(True, True)


async def test_code_off_plan_saved_but_not_enabled(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    await _setup(hass)
    ws = await hass_ws_client(hass)
    saved = await _call(ws, 1, type="yaac/plans/save", plan=code_plan())
    assert saved["success"], saved
    res = await _call(ws, 2, type="yaac/plans/enable", plan_id="py", enabled=True)
    assert res["error"]["code"] == "invalid_plan"
    assert res["error"]["errors"] == [CODE_DISABLED]
    policy = (await _call(ws, 3, type="yaac/code/policy"))["result"]
    assert policy["code"] is False and policy["imports"] is False
    assert policy["limits"]["time_ms"] == 20 and policy["max"]["time_ms"] == 1000
    # soft limits: default 4 ports per side, no maximum for ports and code length
    assert policy["limits"]["ports"] == 4 and policy["limits"]["chars"] == 4000
    assert "ports" not in policy["max"] and "chars" not in policy["max"]
    replay = await _call(ws, 4, type="yaac/replay", plan=code_plan(), t0=0, t1=60)
    assert replay["error"]["errors"] == [CODE_DISABLED]


async def test_code_on_runs_and_check_reports_lines(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    await _setup(hass, ON)
    mgr = _mgr(hass)
    mgr.save(code_plan())
    mgr.set_enabled("py", True)
    await hass.async_block_till_done()
    assert hass.states.get(OUT).state == "42.0"
    ws = await hass_ws_client(hass)
    params = {"code": "y = 1\nimport os", "ports": {"in": [], "out": [{"name": "y"}]}}
    res = (await _call(ws, 1, type="yaac/code/check", params=params))["result"]
    assert res["errors"] == ["line 2: import is not allowed (needs the import option)"]
    res = (await _call(ws, 2, type="yaac/code/check", params={"code": "y = ("}))["result"]
    assert res["errors"][0].startswith("line 1:")
    res = (await _call(ws, 3, type="yaac/code/check", params={"code": "y = x"}))["result"]
    assert res["errors"] == []
    replay = await _call(ws, 4, type="yaac/replay", plan=code_plan("y = now % 100"), t0=0, t1=60)
    assert replay["success"], replay
    assert replay["result"]["series"]["c.y"][0] == [0.0, 0.0]
    # no engine limit on port count or code length: 60 ports and 100 000 characters pass the
    # check and a save over the websocket, without a limits override
    many = {
        "in": [{"name": f"i{n}"} for n in range(60)],
        "out": [{"name": "y"}, *({"name": f"o{n}"} for n in range(59))],
    }
    big = "y = 7\n" + "#" * (100_000 - 6)
    res = await _call(ws, 5, type="yaac/code/check", params={"code": big, "ports": many})
    assert res["result"]["errors"] == []
    plan = code_plan(big)
    plan["id"] = "big"
    plan["blocks"][0]["params"]["ports"] = many
    saved = await _call(ws, 6, type="yaac/plans/save", plan=plan)
    assert saved["success"], saved
    assert len(mgr.get("big").data["blocks"][0]["params"]["code"]) == 100_000


async def test_imports_need_confirmation(hass: HomeAssistant, hass_ws_client: Any) -> None:
    entry = await _setup(hass)
    flow = hass.config_entries.options
    result = await flow.async_init(entry.entry_id)
    base = {CONF_DEV_ONLY: True, CONF_ALLOW_CODE: True}
    result = await flow.async_configure(result["flow_id"], {**base, CONF_ALLOW_IMPORTS: True})
    assert result["type"] is FlowResultType.FORM and result["step_id"] == "imports"
    result = await flow.async_configure(result["flow_id"], {CONF_CONFIRM: False})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    assert entry.options[CONF_ALLOW_CODE] is True and entry.options[CONF_ALLOW_IMPORTS] is False
    assert _mgr(hass).policy == CodePolicy(code=True)  # reloaded with code on

    result = await flow.async_init(entry.entry_id)
    result = await flow.async_configure(result["flow_id"], {**base, CONF_ALLOW_IMPORTS: True})
    result = await flow.async_configure(result["flow_id"], {CONF_CONFIRM: True})
    await hass.async_block_till_done()
    assert entry.options[CONF_ALLOW_IMPORTS] is True
    assert _mgr(hass).policy == CodePolicy(code=True, imports=True)
    ws = await hass_ws_client(hass)
    params = {"code": "import math\ny = math.pi", "ports": {"out": [{"name": "y"}]}}
    res = (await _call(ws, 1, type="yaac/code/check", params=params))["result"]
    assert res["errors"] == []

    # already on: no second confirmation
    result = await flow.async_init(entry.entry_id)
    result = await flow.async_configure(result["flow_id"], {**base, CONF_ALLOW_IMPORTS: True})
    assert result["type"] is FlowResultType.CREATE_ENTRY


async def test_empty_save_over_plan_with_blocks_refused(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    await _setup(hass, ON)
    ws = await hass_ws_client(hass)
    new = await _call(ws, 1, type="yaac/plans/save", plan={"id": "e", "name": "E", "blocks": []})
    assert new["success"], new  # a new empty plan is fine
    saved = await _call(ws, 2, type="yaac/plans/save", plan=code_plan())
    assert saved["success"], saved
    rev = saved["result"]["rev"]
    empty = {"id": "py", "name": "Py", "blocks": [], "wires": []}
    res = await _call(ws, 3, type="yaac/plans/save", plan=empty, rev=rev)
    assert not res["success"] and res["error"]["code"] == "empty_plan"
    assert _mgr(hass).get("py").data["blocks"]
    ok = await _call(ws, 4, type="yaac/plans/save", plan=empty, rev=rev, allow_empty=True)
    assert ok["success"], ok
    assert _mgr(hass).get("py").data["blocks"] == []
