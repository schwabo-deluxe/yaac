"""Shelly FBH provisioning steps against a fake device (no Home Assistant)."""

from __future__ import annotations

import asyncio
import hashlib
import json
from typing import Any

import pytest

from custom_components.yaac.engine import shelly_fbh as fbh

from .fake_shelly import FakeShelly

TEMPLATE = fbh.load_script()


def run(coro: Any) -> Any:
    return asyncio.run(coro)


def test_script_version_cfg_and_render_round_trip() -> None:
    assert fbh.script_version(TEMPLATE) == "1.0.0"
    cfg = fbh.parse_cfg(TEMPLATE)
    assert cfg["cycle_s"] == 1200 and cfg["heartbeat"] == 204 and len(cfg["channels"]) == 4
    role = fbh.make_role("Bad", ["Bad Süd"], settings={"cycle_s": 900, "fallback_duty_pct": 30})
    code = fbh.role_code(TEMPLATE, role)
    assert code.isascii()
    back = fbh.parse_cfg(code)
    assert back["channels"] == [{"sw": 0, "duty": 200, "input": 0, "name": "Bad Sued"}]
    assert back["heartbeat"] == 201 and back["mode_bool"] == 202
    assert back["cycle_s"] == 900 and back["fallback_duty_pct"] == 30
    assert back["tick_s"] == cfg["tick_s"]  # defaults kept
    # only the CFG block changed
    assert code.split("let CFG = ")[0] == TEMPLATE.split("let CFG = ")[0]
    assert code.rstrip().endswith("init();")
    assert fbh.code_hash(code) == fbh.code_hash(fbh.role_code(TEMPLATE, role))


def test_make_role_validation() -> None:
    four = fbh.make_role("Manifold", ["Bath", "Kitchen", "Bed", "Hall"], [0, 1, None, None])
    assert [c["input"] for c in four["channels"]] == [0, 1, None, None]
    assert (four["heartbeat"], four["mode"]) == (204, 205)
    assert fbh.make_role("Bath")["channels"][0]["name"] == "Bath"
    for bad in (
        lambda: fbh.make_role(""),
        lambda: fbh.make_role("x", ["a"] * 5),
        lambda: fbh.make_role("x", ["a", "b"], [0]),
        lambda: fbh.make_role("x", inputs=[9]),
        lambda: fbh.make_role("x", settings={"nope": 1}),
        lambda: fbh.make_role("x", settings={"cycle_s": 10}),
        lambda: fbh.make_role("x", settings={"cycle_s": 300, "min_on_s": 200, "min_off_s": 200}),
    ):
        with pytest.raises(fbh.RoleError):
            bad()


def test_provision_from_scratch() -> None:
    dev = FakeShelly(switches=1)
    role = fbh.make_role("Bath")
    res = run(fbh.provision(dev.call, TEMPLATE, role))
    assert res["uploaded"] and res["version"] == "1.0.0"
    assert res["device"]["mac"] == "AABBCCDDEE01"
    assert set(dev.virtual) == {"number:200", "number:201", "boolean:202"}
    assert dev.virtual["number:200"]["config"]["persisted"] is True
    assert dev.switch_cfg[0] == {"id": 0, "initial_state": "off", "in_mode": "detached"}
    assert dev.input_cfg[0]["type"] == "switch"
    s = dev.script()
    assert s is not None and s["enable"] and s["running"]
    assert s["code"] == fbh.role_code(TEMPLATE, role)
    puts = [p for m, p in dev.calls if m == "Script.PutCode"]
    assert len(puts) == len(fbh.chunks(s["code"])) > 10
    assert [p["append"] for p in puts] == [False] + [True] * (len(puts) - 1)
    meta = json.loads(dev.kvs[fbh.META_KEY])
    assert meta == {"v": "1.0.0", "h": res["hash"], "r": "Bath"}
    assert dev.schedules[0]["calls"] == [{"method": "Script.Start", "params": {"id": s["id"]}}]
    assert dev.schedules[0]["timespec"] == "0 */5 * * * *"


def test_provision_again_changes_nothing() -> None:
    dev = FakeShelly(switches=1)
    role = fbh.make_role("Bath")
    run(fbh.provision(dev.call, TEMPLATE, role))
    dev.calls.clear()
    res = run(fbh.provision(dev.call, TEMPLATE, role))
    assert not res["uploaded"] and res["actions"] == []
    assert dev.writes() == []
    # a stopped script is started, nothing uploaded
    dev.script()["running"] = False  # type: ignore[index]
    res = run(fbh.provision(dev.call, TEMPLATE, role))
    assert res["actions"] == ["script 1 started"] and not res["uploaded"]
    # force uploads anyway
    res = run(fbh.provision(dev.call, TEMPLATE, role, force=True))
    assert res["uploaded"]


def test_provision_updates_on_new_version_and_changed_role() -> None:
    dev = FakeShelly(switches=1)
    role = fbh.make_role("Bath")
    run(fbh.provision(dev.call, TEMPLATE, role))
    newer = TEMPLATE.replace('let FBH_VERSION = "1.0.0";', 'let FBH_VERSION = "1.1.0";')
    before = run(fbh.check(dev.call, newer, role))
    assert before["version"] == "1.0.0" and not before["up_to_date"]
    assert fbh.problems(before) == ["outdated"]
    dev.calls.clear()
    res = run(fbh.provision(dev.call, newer, role))
    assert res["uploaded"] and res["version"] == "1.1.0"
    assert ("Script.Stop", {"id": 1}) in dev.calls  # stopped before the upload
    assert dev.script()["code"] == fbh.role_code(newer, role)  # type: ignore[index]
    assert len(dev.scripts) == 1 and len(dev.schedules) == 1
    after = run(fbh.check(dev.call, newer, role))
    assert after["up_to_date"] and after["config_match"] and fbh.problems(after) == []
    # changed timing: same version, other hash -> "changed", provision uploads
    slow = fbh.make_role("Bath", settings={"cycle_s": 1800})
    assert fbh.problems(run(fbh.check(dev.call, newer, slow))) == ["changed"]
    assert run(fbh.provision(dev.call, newer, slow))["uploaded"]


def test_provision_four_channels_mixed_inputs_and_layout_change() -> None:
    dev = FakeShelly(switches=4, model="SPSW-104PE16EU", gen=2)
    role = fbh.make_role("Manifold", ["Bath", "Kitchen", "Bed", "Hall"], [0, 1, None, None])
    run(fbh.provision(dev.call, TEMPLATE, role))
    assert set(dev.virtual) == {f"number:{i}" for i in range(200, 205)} | {"boolean:205"}
    assert [dev.switch_cfg[i]["in_mode"] for i in range(4)] == [
        "detached",
        "detached",
        "follow",
        "follow",
    ]
    # from 4 to 2 channels: heartbeat moves to 202 (was a duty), boolean 203 replaces number
    two = fbh.make_role("Manifold", ["Bath", "Kitchen"])
    res = run(fbh.provision(dev.call, TEMPLATE, two))
    assert dev.virtual["number:202"]["config"]["name"] == "FBH heartbeat"
    assert dev.virtual["number:202"]["config"]["persisted"] is False
    assert "boolean:203" in dev.virtual
    assert "deleted number:203" in res["actions"]


def test_provision_rejects_a_device_with_too_few_channels() -> None:
    dev = FakeShelly(switches=1)
    with pytest.raises(fbh.RoleError):
        run(fbh.provision(dev.call, TEMPLATE, fbh.make_role("x", ["a", "b"])))
    assert dev.writes() == []


def test_check_states() -> None:
    dev = FakeShelly(switches=1)
    role = fbh.make_role("Bath")
    res = run(fbh.check(dev.call, TEMPLATE, role))
    assert res["script"] == "missing" and fbh.problems(res) == ["missing"]
    run(fbh.provision(dev.call, TEMPLATE, role))
    res = run(fbh.check(dev.call, TEMPLATE, role))
    assert res["script"] == "running" and res["mode"] == "normal" and res["mem_free"] == 21000
    dev.virtual["boolean:202"]["value"] = True
    dev.script()["running"] = False  # type: ignore[index]
    res = run(fbh.check(dev.call, TEMPLATE, role))
    assert res["mode"] == "fallback"
    assert fbh.problems(res) == ["stopped", "fallback"]


def test_digest_authorization_matches_rfc7616_example() -> None:
    # RFC 7616 section 3.9.1, SHA-256
    challenge = fbh.parse_challenge(
        'Digest realm="http-auth@example.org", qop="auth, auth-int", algorithm=SHA-256, '
        'nonce="7ypf/xlj9XXwfDPEoM4URrv/xwf94BcCAzFZH4GiTo0v", '
        'opaque="FQhe/qaU925kfnzjCev0ciny7QMkPqMAFRtzCUYo5tdS"'
    )
    header = fbh.digest_authorization(
        challenge,
        "Mufasa",
        "Circle of Life",
        "GET",
        "/dir/index.html",
        1,
        "f2/wE4q74E6zIJEtWaHKaf5wv/H5QzzpXusqGemxURZJ",
    )
    got = fbh.parse_challenge(header)
    assert got["response"] == "753927fa0e85d155564e2e272a28d1802ca10daf4496794697cf8db5856cb6c1"
    assert got["opaque"].startswith("FQhe")
    md5 = fbh.digest_authorization({"realm": "r", "nonce": "n"}, "u", "p", "POST", "/rpc", 1, "c")
    ha1 = hashlib.md5(b"u:r:p").hexdigest()  # noqa: S324
    assert "algorithm=MD5" in md5 and ha1 not in md5


def test_export_markdown() -> None:
    role = fbh.make_role("Manifold", ["Bath", "Kitchen"], [0, None])
    entry = {
        **role,
        "host": "192.168.1.50",
        "device": {"model": "SPSW-104PE16EU", "gen": 2, "mac": "AABB", "fw": "1.5.0"},
        "script_id": 1,
        "version": "1.0.0",
        "hash": "abc",
        "provisioned": "2026-12-03T10:00:00+00:00",
        "history": [{"at": "2026-12-03T10:00:00+00:00", "action": "provision", "mac": "AABB"}],
    }
    md = fbh.export_markdown({"Manifold": entry}, "1.0.0")
    assert "## Manifold" in md and "| O1 | Bath | number:200 | SW1 |" in md
    assert "| O2 | Kitchen | number:201 | - |" in md and "History:" in md
