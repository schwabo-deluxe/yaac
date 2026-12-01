"""Network blocks NET_HTTP/UDP/MQTT/WS/TCP: encoding, send gate, results, manager, simulation."""

from __future__ import annotations

import copy
from typing import Any

import pytest

from custom_components.yaac.blocks.base import get_block_class
from custom_components.yaac.blocks.code import NETWORK_MODULES, compile_code
from custom_components.yaac.engine import net
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.composite import validate_type
from custom_components.yaac.engine.graph import Plan, validate
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.runtime import Runtime
from custom_components.yaac.engine.sim import SimSession, replay
from custom_components.yaac.engine.types import CodePolicy, Value

from .test_manager import SRC, FakeIO

CODE = CodePolicy(code=True)
TYPES = ["NET_HTTP", "NET_UDP", "NET_MQTT", "NET_WS", "NET_TCP"]
SETTINGS: dict[str, dict[str, Any]] = {
    "NET_HTTP": {"url": "http://127.0.0.1:8123/hook"},
    "NET_UDP": {"host": "127.0.0.1", "port": 4003},
    "NET_MQTT": {"topic": "yaac_test/out"},
    "NET_WS": {"url": "ws://127.0.0.1:9000/ws"},
    "NET_TCP": {"host": "127.0.0.1", "port": 9001},
}


class FakeLink:
    def __init__(self, io: NetIO, kind: str, params: dict[str, Any], report: net.Done) -> None:
        self.io, self.kind, self.params, self.report = io, kind, params, report
        self.sent: list[Value] = []
        self.pending: list[net.Done] = []
        self.closed = False

    def send(self, value: Value, done: net.Done) -> None:
        assert not self.closed
        self.sent.append(value)
        if self.io.auto is None:
            self.pending.append(done)
        else:
            done(self.io.auto)

    def close(self) -> None:
        self.closed = True


class NetIO(FakeIO):
    def __init__(self) -> None:
        super().__init__()
        self.links: list[FakeLink] = []
        #: answer every send at once with this (None: keep it pending)
        self.auto: net.Result | None = {"ok": True, "status": 200, "response": {"r": 1}}

    def net_link(self, kind: str, params: dict[str, Any], report: net.Done) -> FakeLink:
        link = FakeLink(self, kind, params, report)
        self.links.append(link)
        return link


def net_plan(btype: str = "NET_HTTP", trig: bool = False, **params: Any) -> dict[str, Any]:
    blocks: list[dict[str, Any]] = [
        {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}},
        {
            "id": "c",
            "type": "PY",
            "params": {
                "code": "d = x",
                "ports": {
                    "in": [{"name": "x", "type": "REAL"}],
                    "out": [{"name": "d", "type": "DATA"}],
                },
            },
        },
        {"id": "n", "type": btype, "params": {**SETTINGS[btype], **params}},
    ]
    wires = [
        {"from": ["i", "OUT"], "to": ["c", "x"]},
        {"from": ["c", "d"], "to": ["n", "IN"]},
    ]
    if trig:
        blocks.append(
            {"id": "t", "type": "IN_BOOL", "params": {"entity_id": "input_boolean.yaac_test_t"}}
        )
        wires.append({"from": ["t", "OUT"], "to": ["n", "TRIG"]})
    return {"id": "p", "name": "Net", "enabled": True, "blocks": blocks, "wires": wires}


def setup(data: dict[str, Any], dev: bool = False, **kw: Any) -> tuple[Manager, NetIO, FakeClock]:
    clock, io = FakeClock(), NetIO()
    mgr = Manager(clock, io, dev_only_test_entities=dev, policy=CODE, **kw)
    mgr.load([data])
    return mgr, io, clock


def outputs(mgr: Manager, bid: str = "n") -> tuple[Any, Any, Any]:
    rt = mgr.get("p").runtime
    assert rt is not None
    return tuple(rt.get_output(bid, p) for p in ("OK", "STATUS", "RESPONSE"))  # type: ignore[return-value]


# -- helpers ------------------------------------------------------------------
def test_encode_and_decode() -> None:
    assert net.encode("hi") == [b"hi"]
    assert net.encode({"a": 1}) == [b'{"a":1}']
    assert net.encode(["a", {"b": 2}]) == [b"a", b'{"b":2}']  # one part per item
    assert net.encode(["a", 1], split=False) == [b'["a",1]']
    assert net.encode("AAEC", "base64") == [bytes([0, 1, 2])]
    assert net.encode("0102ff", "hex") == [bytes([1, 2, 255])]
    assert net.encode({"x": "y"}, "hex") == [b'{"x":"y"}']  # dicts are JSON in any encoding
    for bad, enc in (("zz", "hex"), ("!!", "base64"), (None, "text"), ([], "text")):
        with pytest.raises(ValueError):
            net.encode(bad, enc)
    with pytest.raises(ValueError):
        net.encode(list(range(net.MAX_PARTS + 1)))
    assert net.decode(b'{"a": 1}') == {"a": 1}
    assert net.decode(b"plain") == "plain"
    assert net.decode(b"\xff") == "�"
    assert str(net.decode("x" * 100_000)).endswith("…")


def test_http_body_query_and_target() -> None:
    assert net.body({}) == (None, "")
    assert net.body("t") == (b"t", "text/plain; charset=utf-8")
    assert net.body([1]) == (b"[1]", "application/json")
    assert net.query({"a": 1, "b": "x", "c": None, "d": [1]}) == {"a": "1", "b": "x", "d": "[1]"}
    p = {"url": "https://user:pw@h.example:8443/p?token=abc", "method": "put"}
    assert net.target("http", p) == "PUT https://h.example:8443/p"  # no credentials, no query
    assert net.target("mqtt", {"topic": "a/b"}) == "mqtt:a/b"
    assert net.target("udp", {"host": "h", "port": 1}) == "udp://h:1"


def test_redact_hides_secrets() -> None:
    p = {
        "url": "https://user:pw@h.example/p",
        "headers": {"Authorization": "Bearer x", "X-Api-Key": "k", "Accept": "json"},
    }
    r = net.redact(p)
    assert r["headers"] == {
        "Authorization": net.REDACTED,
        "X-Api-Key": net.REDACTED,
        "Accept": "json",
    }
    assert "pw" not in r["url"] and "user" not in r["url"] and r["url"].endswith("h.example/p")
    assert p["headers"]["Authorization"] == "Bearer x"  # input untouched
    q = net.redact({"url": "https://h.example/w?q=Berlin&appid=SECRET&apiKey=K2&flag"})
    assert (
        q["url"] == f"https://h.example/w?q=Berlin&appid={net.REDACTED}&apiKey={net.REDACTED}&flag"
    )


def test_check_params() -> None:
    assert net.check_params("http", {"url": "ftp://x"}) != []
    assert net.check_params("http", {"url": "http://x", "method": "TRACE"}) != []
    assert net.check_params("http", {"url": "http://x", "method": "GET", "headers": []}) != []
    assert net.check_params("ws", {"url": "http://x"}) != []
    assert net.check_params("udp", {"port": 70000}) != []
    assert net.check_params("udp", {"port": 1.5}) != []
    assert net.check_params("udp", {"port": 1, "encoding": "rot13"}) != []
    assert net.check_params("mqtt", {"topic": "a/#"}) != []
    assert net.check_params("mqtt", {"topic": "a", "qos": 3}) != []
    assert net.check_params("tcp", {"port": 1, "timeout_s": -1}) != []
    assert net.check_params("tcp", {"port": 1, "mode": "always"}) != []
    for t in TYPES:  # defaults with settings are fine; empty settings are only warnings
        cls = get_block_class(t)
        assert cls is not None
        assert net.check_params(net.KINDS[t], {**cls.params, **SETTINGS[t]}) == []
    p = Plan.from_dict(net_plan("NET_UDP", port=99999))
    assert any("port" in e for e in validate(p))
    assert validate(Plan.from_dict(net_plan("NET_HTTP", url=""))) == []  # only a warning


def test_dev_mode_rules() -> None:
    assert net.dev_allowed("mqtt", {"topic": "yaac_test/x"})
    assert not net.dev_allowed("mqtt", {"topic": "home/x"})
    for kind in ("http", "udp", "ws", "tcp"):
        assert not net.dev_allowed(kind, {"host": "127.0.0.1", "url": "http://127.0.0.1"})


def test_gate_force_sends_unchanged_and_respects_min_interval() -> None:
    clock = FakeClock()
    out: list[Value] = []
    g = net.NetGate(clock, out.append, "change", 10)
    g.update({"a": 1}, False)
    g.update({"a": 1}, False)  # unchanged: nothing
    assert out == [{"a": 1}]
    g.update({"a": 1}, True)  # kick: again, but only after the min interval
    assert out == [{"a": 1}]
    clock.advance(10)
    assert out == [{"a": 1}, {"a": 1}]
    g.update({"a": 2}, False)
    g.update({"a": 3}, False)  # deferred: only the newest goes out
    clock.advance(10)
    assert out[-1] == {"a": 3} and len(out) == 3
    t = net.NetGate(clock, out.append, "trigger", 0)
    t.update("x", False)
    assert len(out) == 3  # trigger mode: changes alone send nothing
    t.update("x", True)
    assert out[-1] == "x"


# -- runtime ----------------------------------------------------------------------
def test_block_outputs_follow_delivered_results() -> None:
    clock, sent = FakeClock(), []
    p = Plan.from_dict(net_plan("NET_UDP"))
    rt = Runtime(p, clock, lambda bid, v: sent.append((bid, v)), policy=CODE)
    rt.start()
    assert rt.get_output("n", "OK") is False and rt.get_output("n", "STATUS") == 0
    assert rt.get_output("n", "RESPONSE") == {}
    rt.set_input("i", 3.0)
    assert [x for x in sent if x[1] is not None] == [("n", 3.0)]
    rt.deliver("n", {"ok": True, "status": 1, "response": "pong", "error": None})
    assert [rt.get_output("n", x) for x in ("OK", "STATUS", "RESPONSE")] == [True, 1, "pong"]
    assert rt.status["n"] == "ok"
    rt.deliver("n", net.failed("timeout"))
    assert rt.status["n"] == "error" and rt.errors["n"] == "timeout"
    assert rt.get_output("n", "RESPONSE") == {"error": "timeout"}
    assert rt.get_output("n", "OK") is False  # outputs stay valid
    rt.deliver("n", {"response": {"late": 1}})  # an incoming message: only RESPONSE
    assert rt.get_output("n", "RESPONSE") == {"late": 1} and rt.status["n"] == "error"
    rt.deliver("n", {"ok": True, "status": 1, "error": None})
    assert rt.status["n"] == "ok" and "n" not in rt.errors
    with pytest.raises(Exception, match="does not take results"):
        rt.deliver("i", {})


def test_trig_rising_edge_kicks_the_runtime_output() -> None:
    clock, sent = FakeClock(), []
    p = Plan.from_dict(net_plan("NET_UDP", trig=True))
    rt = Runtime(p, clock, lambda bid, v: sent.append(v), policy=CODE)
    rt.start()
    rt.set_input("t", True)  # first value of TRIG: no edge yet (not on every plan start)
    rt.set_input("i", 1.0)
    rt.set_input("t", False)
    rt.set_input("t", True)  # rising edge: the unchanged value again
    assert [v for v in sent if v is not None] == [1.0, 1.0]
    assert rt.blocks["n"].kick is True  # type: ignore[attr-defined]


# -- manager ----------------------------------------------------------------------
@pytest.mark.parametrize("btype", TYPES)
def test_manager_sends_on_change_and_shows_the_answer(btype: str) -> None:
    mgr, io, _ = setup(net_plan(btype))
    io.states[SRC] = "5"
    mgr.start()
    (link,) = io.links
    assert link.kind == net.KINDS[btype] and link.params["mode"] == "change"
    assert link.sent == [5.0]
    io.set(SRC, "5.0")  # same value: nothing
    io.set(SRC, "6")
    assert link.sent == [5.0, 6.0]
    assert outputs(mgr) == (True, 200, {"r": 1})
    writes = mgr.log.query(kind="write")
    assert [w["new"] for w in writes][-2:] in ([5.0, 6.0], [6.0, 5.0])
    assert writes[0]["entity"] == net.target(net.KINDS[btype], {**SETTINGS[btype]})
    assert writes[0]["block"] == "n" and mgr.get("p").warnings == []
    mgr.stop()
    assert link.closed


def test_manager_answer_comes_later_and_errors_show() -> None:
    mgr, io, _ = setup(net_plan("NET_HTTP"))
    io.auto = None
    io.states[SRC] = "1"
    mgr.start()
    (link,) = io.links
    assert outputs(mgr) == (False, 0, {})  # nothing back yet
    link.pending.pop()({"ok": False, "status": 500, "response": "boom", "error": "HTTP 500"})
    assert outputs(mgr) == (False, 500, "boom")
    rt = mgr.get("p").runtime
    assert rt is not None and rt.status["n"] == "error" and rt.errors["n"] == "HTTP 500"
    failed = mgr.log.query(kind="write_failed")
    assert failed and failed[0]["text"] == "HTTP 500"
    assert any(e["kind"] == "block_error" for e in mgr.log.query())
    io.set(SRC, "2")
    link.pending.pop()({"ok": True, "status": 204, "response": "", "error": None})
    assert outputs(mgr) == (True, 204, "") and rt.status["n"] == "ok"


def test_answer_after_the_plan_stopped_is_dropped() -> None:
    mgr, io, _ = setup(net_plan("NET_HTTP"))
    io.auto = None
    io.states[SRC] = "1"
    mgr.start()
    done = io.links[0].pending.pop()
    mgr.stop()
    done({"ok": True, "status": 200, "response": {}, "error": None})  # no crash, ignored


def test_persistent_link_reports_incoming_messages() -> None:
    mgr, io, _ = setup(net_plan("NET_WS"))
    io.states[SRC] = "1"
    mgr.start()
    io.links[0].report({"response": {"event": "hello"}})
    assert outputs(mgr)[2] == {"event": "hello"}
    io.links[0].report(net.failed("connection lost"))
    rt = mgr.get("p").runtime
    assert rt is not None and rt.errors["n"] == "connection lost"


def test_trigger_mode_and_min_interval_in_the_manager() -> None:
    mgr, io, clock = setup(net_plan("NET_UDP", trig=True, mode="trigger", min_interval_s=5))
    io.states[SRC] = "1"
    io.states["input_boolean.yaac_test_t"] = "off"
    mgr.start()
    link = io.links[0]
    assert link.sent == []  # trigger mode: no send on change
    io.set("input_boolean.yaac_test_t", "on")
    assert link.sent == [1.0]
    io.set("input_boolean.yaac_test_t", "off")
    io.set("input_boolean.yaac_test_t", "on")  # within the min interval: waits
    assert link.sent == [1.0]
    clock.advance(5)
    assert link.sent == [1.0, 1.0]


def test_missing_settings_warn_and_do_not_send() -> None:
    mgr, io, clock = setup(net_plan("NET_UDP", host=""))
    io.states[SRC] = "1"
    mgr.start()
    assert io.links == [] and "n: no host" in mgr.get("p").warnings
    clock.advance(0)
    assert mgr.log.query(kind="write_failed")[0]["text"] == "not sent: no host"
    assert outputs(mgr)[0] is False


def test_dev_mode_blocks_the_network_except_test_mqtt() -> None:
    mgr, io, clock = setup(net_plan("NET_HTTP"), dev=True)
    io.states[SRC] = "1"
    mgr.start()
    clock.advance(0)
    assert io.links == []  # no link at all: nothing can go out
    assert any("blocked (dev mode" in w for w in mgr.get("p").warnings)
    assert mgr.log.query(kind="write_blocked")
    rt = mgr.get("p").runtime
    assert rt is not None and rt.status["n"] == "error"
    mgr2, io2, _ = setup(net_plan("NET_MQTT"), dev=True)
    io2.states[SRC] = "1"
    mgr2.start()
    assert io2.links[0].sent == [1.0] and mgr2.get("p").warnings == []
    mgr3, io3, _ = setup(net_plan("NET_MQTT", topic="home/lamp"), dev=True)
    io3.states[SRC] = "1"
    mgr3.start()
    assert io3.links == [] and mgr3.log.query(kind="write_blocked")


def test_last_sent_value_survives_a_restart() -> None:
    clock, io = FakeClock(), NetIO()
    mgr = Manager(clock, io, dev_only_test_entities=False, policy=CODE)
    mgr.load([net_plan("NET_UDP")])
    io.states[SRC] = "4"
    mgr.start()
    assert io.links[0].sent == [4.0]
    retained = copy.deepcopy(mgr.retained)
    assert retained["p"]["n"] == {"to": "udp://127.0.0.1:4003", "data": 4.0}
    mgr.stop()
    mgr2 = Manager(clock, io, dev_only_test_entities=False, policy=CODE)
    mgr2.retained = copy.deepcopy(retained)
    mgr2.load([net_plan("NET_UDP")])
    mgr2.start()
    assert io.links[1].sent == []  # same value to the same target: not again
    io.set(SRC, "5")
    assert io.links[1].sent == [5.0]
    mgr3 = Manager(clock, io, dev_only_test_entities=False, policy=CODE)  # another target: sends
    mgr3.retained = copy.deepcopy(retained)
    mgr3.load([net_plan("NET_UDP", port=4004)])
    io.states[SRC] = "4"
    mgr3.start()
    assert io.links[2].sent == [4.0]


def test_param_change_restarts_with_a_new_link() -> None:
    mgr, io, _ = setup(net_plan("NET_UDP"))
    io.states[SRC] = "1"
    mgr.start()
    data = net_plan("NET_UDP", port=5000)
    rev = int(mgr.get("p").data.get("rev", 0))
    _, live = mgr.tune("p", "n", {"params": data["blocks"][2]["params"]}, rev)
    assert not live and io.links[0].closed and io.links[-1].params["port"] == 5000


# -- simulation ----------------------------------------------------------------------
@pytest.mark.parametrize("btype", TYPES)
def test_simulation_records_and_never_sends(btype: str) -> None:
    res = replay(
        net_plan(btype),
        {"i": [(0.0, 1.0), (60.0, 2.0), (90.0, 2.0)]},
        0,
        120,
        policy=CODE,
    )
    assert res.error is None
    assert [v for _, v in res.writes["n"]] == [1.0, 2.0]
    assert res.series["n.RESPONSE"][-1][1] == {"simulated": True}


def test_simulation_session_gives_the_simulated_answer() -> None:
    sim = SimSession(net_plan("NET_HTTP"), {"i": [(0.0, 1.0)]}, 0, 60, policy=CODE)
    assert sim.run_until(1)
    assert sim.rt.get_output("n", "RESPONSE") == {"simulated": True}
    assert sim.rt.get_output("n", "OK") is False and sim.rt.status["n"] == "ok"
    assert sim.result.writes["n"] == [(0.0, 1.0)]


# -- block types and Python ----------------------------------------------------------
def test_network_blocks_are_not_allowed_in_block_types() -> None:
    from custom_components.yaac.engine.composite import TypeDef

    t = TypeDef.from_dict(
        {
            "id": "t",
            "name": "T",
            "blocks": [{"id": "n", "type": "NET_UDP", "params": SETTINGS["NET_UDP"]}],
        }
    )
    assert any("not allowed in a block type" in e for e in validate_type(t, {}))


@pytest.mark.parametrize(
    "line",
    [
        "import socket",
        "import urllib.request",
        "from http import client",
        "import os, subprocess",
        "from asyncio import sleep",
        "import importlib",
        "import requests",
        "from paho.mqtt import client",
    ],
)
def test_python_network_imports_are_refused_live(line: str) -> None:
    obj, errors = compile_code(line, imports=True)
    assert obj is None and "network blocks (NET_HTTP" in errors[0], errors
    obj, errors = compile_code(line, imports=True, sandbox=True)  # backtest: own rules
    assert errors == []
    obj, errors = compile_code(line, imports=False)
    assert errors and "needs the import option" in errors[0]


def test_python_harmless_imports_stay_allowed() -> None:
    assert compile_code("import json, math, base64\nfrom colorsys import hsv_to_rgb", True)[1] == []
    assert {"socket", "ssl", "http", "urllib", "aiohttp", "subprocess", "select"} <= NETWORK_MODULES


def test_python_dunder_import_of_network_modules_fails_at_run_time() -> None:
    data = {
        "id": "p",
        "blocks": [
            {
                "id": "c",
                "type": "PY",
                "params": {
                    "code": 'y = 1\n__builtins__["__import__"]("socket")\n',
                    "ports": {"in": [], "out": [{"name": "y", "type": "INT"}]},
                },
            }
        ],
        "wires": [],
    }
    # dunder names need the import option; the live __import__ still refuses socket
    from custom_components.yaac.blocks.code import _live_import

    with pytest.raises(ImportError, match="network blocks"):
        _live_import("socket")
    with pytest.raises(ImportError, match="network blocks"):
        _live_import("urllib.request", fromlist=("urlopen",))
    assert _live_import("json").dumps(1) == "1"
    p = Plan.from_dict(data)
    rt = Runtime(p, FakeClock(), lambda bid, v: None, policy=CodePolicy(code=True, imports=True))
    rt.start()
    assert rt.status["c"] == "error" and "network blocks" in rt.errors["c"], rt.errors
