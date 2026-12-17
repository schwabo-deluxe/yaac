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
VERSION = "1.5.0"


def run(coro: Any) -> Any:
    return asyncio.run(coro)


def test_script_version_cfg_and_render_round_trip() -> None:
    assert fbh.script_version(TEMPLATE) == VERSION
    cfg = fbh.parse_cfg(TEMPLATE)
    assert cfg["cycle_s"] == 1200 and cfg["heartbeat"] == 204 and len(cfg["channels"]) == 4
    role = fbh.make_role("Bad", ["Bad Süd"], settings={"cycle_s": 900, "fallback_duty_pct": 30})
    code = fbh.role_code(TEMPLATE, role)
    assert code.isascii()
    back = fbh.parse_cfg(code)
    assert back["channels"] == [
        {"sw": 0, "duty": 200, "input": 0, "name": "Bad Sued", "sp": 203, "blu": None}
    ]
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


def test_blu_role_cfg_and_setpoint_components() -> None:
    role = fbh.make_role(
        "Manifold",
        ["Bath", "Kitchen"],
        blu=["AA-BB-CC-DD-EE-01", "-"],
        settings={"blu_kp": 40, "blu_ti_s": 3600, "blu_timeout_s": 900},
    )
    assert [c["blu"] for c in role["channels"]] == ["aa:bb:cc:dd:ee:01", None]
    assert [c["sp"] for c in role["channels"]] == [204, 205]
    assert fbh.component_ids(2)["setpoint"] == [204, 205]
    cfg = fbh.parse_cfg(fbh.role_code(TEMPLATE, role))
    assert cfg["channels"][0]["blu"] == "aa:bb:cc:dd:ee:01" and cfg["channels"][1]["blu"] is None
    assert cfg["channels"][1]["sp"] == 205
    assert (cfg["blu_kp"], cfg["blu_ti_s"], cfg["blu_timeout_s"]) == (40, 3600, 900)
    comps = {f"{t}:{i}": c for t, i, c in fbh.components(role)}
    assert comps["number:204"]["persisted"] is True and comps["number:204"]["max"] == 40
    assert fbh.normalize_mac("aabbccddee01") == "aa:bb:cc:dd:ee:01"
    for bad in (
        lambda: fbh.make_role("x", ["a"], blu=["nope"]),
        lambda: fbh.make_role("x", ["a", "b"], blu=["aa:bb:cc:dd:ee:01"]),
        lambda: fbh.make_role("x", ["a", "b"], blu=["aa:bb:cc:dd:ee:01"] * 2),
        lambda: fbh.make_role("x", settings={"blu_kp": 0}),
    ):
        with pytest.raises(fbh.RoleError):
            bad()


def test_provision_from_scratch() -> None:
    dev = FakeShelly(switches=1)
    role = fbh.make_role("Bath")
    res = run(fbh.provision(dev.call, TEMPLATE, role))
    assert res["uploaded"] and res["version"] == VERSION
    assert res["device"]["mac"] == "AABBCCDDEE01"
    assert set(dev.virtual) == {"number:200", "number:201", "boolean:202", "number:203"}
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
    assert meta == {"v": VERSION, "h": res["hash"], "r": "Bath"}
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
    newer = TEMPLATE.replace(f'let FBH_VERSION = "{VERSION}";', 'let FBH_VERSION = "9.0.0";')
    before = run(fbh.check(dev.call, newer, role))
    assert before["version"] == VERSION and not before["up_to_date"]
    assert fbh.problems(before) == ["outdated"]
    dev.calls.clear()
    res = run(fbh.provision(dev.call, newer, role))
    assert res["uploaded"] and res["version"] == "9.0.0"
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
    assert set(dev.virtual) == {f"number:{i}" for i in range(200, 205)} | {"boolean:205"} | {
        f"number:{i}" for i in range(206, 210)
    }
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
        "version": VERSION,
        "hash": "abc",
        "provisioned": "2026-12-03T10:00:00+00:00",
        "history": [{"at": "2026-12-03T10:00:00+00:00", "action": "provision", "mac": "AABB"}],
    }
    md = fbh.export_markdown({"Manifold": entry}, VERSION)
    assert "## Manifold" in md and "| O1 | Bath | number:200 | SW1 | ? |" in md
    assert "| O2 | Kitchen | number:201 | - | ? |" in md and "History:" in md
    cfg = fbh.build_cfg(fbh.parse_cfg(TEMPLATE), role)
    entry["fallback"] = fbh.learned(cfg, role["channels"], {"0": [20, 30], "1": [27.4, 40]})
    entry["fallback_at"] = "2026-12-03T11:00:00+00:00"
    md = fbh.export_markdown({"Manifold": entry}, VERSION)
    assert "| O1 | Bath | number:200 | SW1 | thermostat |" in md
    assert "| O2 | Kitchen | number:201 | - | 27.4 % learned (27.4 % avg, 40 h) |" in md
    assert "as of the check 2026-12-03T11:00:00+00:00" in md


def test_learned_fallback_duty_warm_up_and_clamp() -> None:
    role = fbh.make_role(
        "M", ["A", "B", "C", "D"], [None] * 4, {"fallback_duty_pct": 30, "learn_min_h": 10}
    )
    cfg = fbh.build_cfg(fbh.parse_cfg(TEMPLATE), role)
    got = fbh.learned(cfg, role["channels"], {"0": [42.5, 9], "1": [42.5, 10], "2": [80, 72]})
    assert [(g["learned"], g["fallback_duty"]) for g in got] == [
        (False, 30),  # warming up: configured duty
        (True, 42.5),
        (True, 60),  # clamped to fallback_max_pct
        (False, 30),  # nothing stored
    ]
    assert got[0]["hours"] == 9 and got[0]["average"] == 42.5 and got[3]["average"] is None
    low = fbh.learned(cfg, role["channels"][:1], {"0": [3, 50]})
    assert low[0]["fallback_duty"] == 15  # fallback_min_pct
    zero = fbh.learned(cfg, role["channels"][:1], {"0": [1.9, 50]})
    assert zero[0]["fallback_duty"] == 0  # mean < 2 %: heating off
    off = fbh.learned({**cfg, "learn": False}, role["channels"][:1], {"0": [40, 50]})
    assert off[0]["fallback_duty"] == 30 and not off[0]["learned"]
    with pytest.raises(fbh.RoleError):
        fbh.make_role("x", settings={"fallback_min_pct": 70})
    assert fbh.make_role("x", settings={"fallback_min_pct": 20, "fallback_max_pct": 20})


def test_check_reports_learned_fallback_duty() -> None:
    dev = FakeShelly(switches=1)
    role = fbh.make_role("Bath", inputs=[None], settings={"fallback_max_pct": 40})
    run(fbh.provision(dev.call, TEMPLATE, role))
    res = run(fbh.check(dev.call, TEMPLATE, role))
    assert res["fallback"] == [
        {
            "sw": 0,
            "name": "Bath",
            "thermostat": False,
            "average": None,
            "hours": 0,
            "learned": False,
            "fallback_duty": 35,
        }
    ]
    dev.kvs[fbh.LEARN_KEY] = json.dumps({"0": [47.3, 20]})  # as the script writes it
    res = run(fbh.check(dev.call, TEMPLATE, role))
    assert res["fallback"][0]["learned"] and res["fallback"][0]["fallback_duty"] == 40
    assert res["fallback"][0]["average"] == 47.3 and res["fallback"][0]["hours"] == 20
    # the script's own KVS key is not one the duty sources match
    assert not fbh.LEARN_KEY.startswith(fbh.parse_cfg(TEMPLATE)["kvs_match"].rstrip("*"))
    assert f'let LEARN_KEY = "{fbh.LEARN_KEY}";' in TEMPLATE


def test_defaults_180_s_quantize_and_power_settings() -> None:
    cfg = fbh.parse_cfg(TEMPLATE)
    assert cfg["min_on_s"] == 180 and cfg["min_off_s"] == 180 and cfg["quantize"] is True
    assert cfg["power_learn_s"] == 300 and cfg["power_tol_pct"] == 30 and cfg["power_over_x"] == 3
    role = fbh.make_role("x", settings={"quantize": 0, "min_on_s": 120, "min_off_s": 120})
    assert fbh.parse_cfg(fbh.role_code(TEMPLATE, role))["quantize"] == 0
    with pytest.raises(fbh.RoleError):  # 600 + 600 is not shorter than the 1200 s cycle
        fbh.make_role("x", settings={"min_on_s": 600, "min_off_s": 600})


def test_check_reports_learned_power_and_problems() -> None:
    dev = FakeShelly(switches=2)
    role = fbh.make_role("Bath", ["A", "B"], inputs=[None, None])
    run(fbh.provision(dev.call, TEMPLATE, role))
    res = run(fbh.check(dev.call, TEMPLATE, role))
    assert [p["learned_w"] for p in res["power"]] == [None, None]
    assert "actuator" not in fbh.problems(res)
    # as the script writes it: [watts, samples, state, previous watts]
    dev.kvs[fbh.POWER_KEY] = json.dumps(
        {"0": [4.02, 120, "changed", 6.0], "1": [1.4, 30, "fault", 0]}
    )
    res = run(fbh.check(dev.call, TEMPLATE, role))
    assert res["power"] == [
        {
            "sw": 0,
            "name": "A",
            "learned_w": 4.02,
            "samples": 120,
            "state": "changed",
            "previous_w": 6.0,
        },
        {
            "sw": 1,
            "name": "B",
            "learned_w": 1.4,
            "samples": 30,
            "state": "fault",
            "previous_w": None,
        },
    ]
    assert "actuator" in fbh.problems(res)
    only_changed = {
        "power": [{"state": "changed"}],
        "script": "running",
        "up_to_date": True,
        "config_match": True,
    }
    assert "actuator" not in fbh.problems(only_changed)  # a changed number is info, not an alarm
    assert not fbh.POWER_KEY.startswith(fbh.parse_cfg(TEMPLATE)["kvs_match"].rstrip("*"))
    assert f'let POWER_KEY = "{fbh.POWER_KEY}";' in TEMPLATE


def test_ble_enabled_by_provision_and_reported_by_check() -> None:
    dev = FakeShelly(switches=1)
    dev.ble["enable"] = False
    plain = fbh.make_role("Bath")
    run(fbh.provision(dev.call, TEMPLATE, plain))
    assert dev.ble["enable"] is False  # no BLU: Bluetooth left alone
    assert "ble_off" not in fbh.problems(run(fbh.check(dev.call, TEMPLATE, plain)))
    role = fbh.make_role("Bath", blu=["aa:bb:cc:dd:ee:01"])
    res = run(fbh.check(dev.call, TEMPLATE, role))
    assert res["ble"] is False and "ble_off" in fbh.problems(res)
    res = run(fbh.provision(dev.call, TEMPLATE, role))
    assert "ble enabled" in res["actions"] and dev.ble["enable"] is True
    assert "ble_off" not in fbh.problems(run(fbh.check(dev.call, TEMPLATE, role)))
    dev.calls.clear()
    assert "ble enabled" not in run(fbh.provision(dev.call, TEMPLATE, role))["actions"]


def test_blu_timeout_default_is_an_hour() -> None:
    assert fbh.parse_cfg(TEMPLATE)["blu_timeout_s"] == 3600


def test_start_settings_are_rendered_and_carried_by_reprovision() -> None:
    cfg = fbh.parse_cfg(TEMPLATE)
    assert cfg["start_pct"] == 2 and cfg["start_on_s"] == 300
    assert fbh.SETTINGS["start_pct"] == (0, 50)
    assert fbh.SETTINGS["start_on_s"] == (30, 900)
    for key, bad in (("start_pct", -1), ("start_pct", 51), ("start_on_s", 29), ("start_on_s", 901)):
        with pytest.raises(fbh.RoleError):
            fbh.make_role("x", settings={key: bad})
    role = fbh.make_role("Bath", settings={"start_pct": 4, "start_on_s": 240})
    parsed = fbh.parse_cfg(fbh.role_code(TEMPLATE, role))
    assert parsed["start_pct"] == 4 and parsed["start_on_s"] == 240
    dev = FakeShelly(switches=1)
    run(fbh.provision(dev.call, TEMPLATE, role))
    again = fbh.make_role("Bath", settings=role["settings"])
    run(fbh.provision(dev.call, TEMPLATE, again))
    assert fbh.parse_cfg(dev.script()["code"])["start_on_s"] == 240  # type: ignore[index]
    off = fbh.make_role("Bath", settings={**role["settings"], "start_pct": 0})
    assert fbh.parse_cfg(fbh.role_code(TEMPLATE, off))["start_pct"] == 0


def test_rise_pct_setting_is_rendered_and_carried_by_reprovision() -> None:
    assert fbh.parse_cfg(TEMPLATE)["rise_pct"] == 10
    assert fbh.SETTINGS["rise_pct"] == (0, 50)
    for bad in (-1, 51):
        with pytest.raises(fbh.RoleError):
            fbh.make_role("x", settings={"rise_pct": bad})
    role = fbh.make_role("Bath", settings={"rise_pct": 25})
    assert role["settings"]["rise_pct"] == 25
    assert fbh.parse_cfg(fbh.role_code(TEMPLATE, role))["rise_pct"] == 25
    dev = FakeShelly(switches=1)
    run(fbh.provision(dev.call, TEMPLATE, role))
    code = dev.script()["code"]  # type: ignore[index]
    assert fbh.parse_cfg(code)["rise_pct"] == 25
    # a re-provision with the stored role (YAAC stores role["settings"]) keeps it; 0 = off
    again = fbh.make_role("Bath", settings=role["settings"])
    run(fbh.provision(dev.call, TEMPLATE, again))
    assert fbh.parse_cfg(dev.script()["code"])["rise_pct"] == 25  # type: ignore[index]
    off = fbh.make_role("Bath", settings={**role["settings"], "rise_pct": 0})
    assert fbh.parse_cfg(fbh.role_code(TEMPLATE, off))["rise_pct"] == 0
