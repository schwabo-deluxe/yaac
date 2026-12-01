"""Pollers NET_HTTP_POLL / NET_MODBUS_READ, NET_MODBUS_WRITE and NET_SSE in the engine:
JSON path, schedule and TRIG, emit change/every, failures, lifetime (stop, sheet off, params),
dev mode, diagnostics, simulation feeding, block types."""

from __future__ import annotations

import struct
from typing import Any

import pytest

from custom_components.yaac.blocks.net_poll import NetPoll
from custom_components.yaac.engine import net_in, net_poll
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.composite import TypeDef, validate_type
from custom_components.yaac.engine.graph import Plan, ValidationError, check
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.net_poll import PollResult
from custom_components.yaac.engine.sim import SimSession, replay

from .test_channels import log_block
from .test_net import CODE, NetIO
from .test_net_in import FakeListener

TRIG = "input_boolean.yaac_test_t"
SRC = "input_number.yaac_test_in"


class FakePollLink:
    def __init__(self, kind: str, params: dict[str, Any]) -> None:
        self.kind, self.params = kind, params
        self.waiting: list[net_poll.PollDone] = []
        self.polls = 0
        self.closed = False

    def poll(self, done: net_poll.PollDone) -> None:
        assert not self.closed
        self.polls += 1
        self.waiting.append(done)

    def answer(self, result: PollResult) -> None:
        self.waiting.pop(0)(result)

    def ok(self, data: Any, status: int = 200) -> None:
        if isinstance(data, str):
            data = data.encode()
        self.answer(PollResult(True, status, data))

    def close(self) -> None:
        self.closed = True


class PollIO(NetIO):
    def __init__(self) -> None:
        super().__init__()
        self.polls: list[FakePollLink] = []
        self.listeners: list[FakeListener] = []

    def net_poll(self, kind: str, params: dict[str, Any]) -> FakePollLink:
        link = FakePollLink(kind, params)
        self.polls.append(link)
        return link

    def net_listen(
        self, kind: str, params: dict[str, Any], deliver: net_in.Deliver, status: net_in.Status
    ) -> FakeListener:
        listener = FakeListener(kind, params, deliver, status)
        self.listeners.append(listener)
        return listener

    def open(self) -> list[FakePollLink]:
        return [p for p in self.polls if not p.closed]


DEFAULTS: dict[str, dict[str, Any]] = {
    "NET_HTTP_POLL": {"url": "http://192.168.1.20/api/status"},
    "NET_MODBUS_READ": {"host": "192.168.1.30"},
}


def plan(btype: str = "NET_HTTP_POLL", sheet: str | None = None, **params: Any) -> dict[str, Any]:
    port = "DATA" if btype == "NET_HTTP_POLL" else "REAL"
    block: dict[str, Any] = {"id": "pl", "type": btype, "params": {**DEFAULTS[btype], **params}}
    data: dict[str, Any] = {
        "id": "p", "name": "p", "enabled": True, "rev": 1,
        "blocks": [
            block,
            log_block(port),
            {"id": "t", "type": "IN_BOOL", "params": {"entity_id": TRIG}},
        ],
        "wires": [
            {"from": ["pl", "OUT"], "to": ["log", "m"]},
            {"from": ["t", "OUT"], "to": ["pl", "TRIG"]},
        ],
    }  # fmt: skip
    if sheet:
        block["sheet"] = sheet
        data["sheets"] = [{"id": "main", "name": "Main"}, {"id": sheet, "name": "Net"}]
    return data


def setup(data: dict[str, Any], **kw: Any) -> tuple[Manager, PollIO, FakeClock]:
    clock, io = FakeClock(), PollIO()
    io.states[TRIG] = "off"
    kw.setdefault("dev_only_test_entities", False)
    mgr = Manager(clock, io, policy=CODE, **kw)
    mgr.load([data])
    mgr.start()
    clock.advance(0)
    return mgr, io, clock


def out(mgr: Manager, port: str = "OUT") -> Any:
    rt = mgr.get("p").runtime
    assert rt is not None
    return rt.get_output("pl", port)


def block(mgr: Manager) -> NetPoll:
    rt = mgr.get("p").runtime
    assert rt is not None
    b = rt.blocks["pl"]
    assert isinstance(b, NetPoll)
    return b


def log(mgr: Manager) -> list[Any]:
    rt = mgr.get("p").runtime
    assert rt is not None
    return list(rt.blocks["log"].state.get("log", []))  # type: ignore[attr-defined]


# -- helpers --------------------------------------------------------------------------------
def test_json_path() -> None:
    assert net_poll.parse_path("") == []
    assert net_poll.parse_path("data.items[0].power") == ["data", "items", 0, "power"]
    assert net_poll.parse_path('["sensor.temp"].value') == ["sensor.temp", "value"]
    assert net_poll.parse_path("list[-1]") == ["list", -1]
    assert net_poll.parse_path("[2]") == [2]
    for bad in ("a..b", "a[", "a]b", "a[x]", "a.[0]"):
        with pytest.raises(ValueError):
            net_poll.parse_path(bad)
    doc = {"data": {"items": [{"power": 1500}, {"power": 7}]}, "sensor.temp": {"value": 21}}
    assert net_poll.extract(doc, net_poll.parse_path("data.items[1].power")) == 7
    assert net_poll.extract(doc, net_poll.parse_path("data.items[-1]")) == {"power": 7}
    assert net_poll.extract(doc, net_poll.parse_path('["sensor.temp"].value')) == 21
    assert net_poll.extract({"a": [5, 6]}, ["a", "1"]) == 6  # a numeric key indexes a list
    with pytest.raises(KeyError, match=r"data.items\[5\] not found"):
        net_poll.extract(doc, net_poll.parse_path("data.items[5].power"))


def test_number_and_body() -> None:
    assert net_poll.number(1500) == 1500.0 and net_poll.number(" 21.5 ") == 21.5
    assert net_poll.number(True) == 1.0
    for bad in ("abc", {"a": 1}, [1], None, "nan", float("inf")):
        assert net_poll.number(bad) is None
    assert net_poll.decode_body(b'{"a": [1]}') == {"a": [1]}
    assert net_poll.decode_body(b"21.5") == 21.5
    assert net_poll.decode_body(b"<html>") == "<html>"


def test_check_params() -> None:
    assert net_poll.check_params("http", DEFAULTS["NET_HTTP_POLL"]) == []
    errs = net_poll.check_params(
        "http",
        {"url": "ftp://x", "method": "PUT", "interval_s": 1, "emit": "always",
         "headers": [], "path": "a..b", "timeout_s": 0},
    )  # fmt: skip
    for text in ("url", "method", "interval_s", "emit", "headers", "path", "timeout_s"):
        assert any(e.startswith(text) for e in errs), text
    assert net_poll.check_params("modbus", {"host": "x", "interval_s": 0.5})[0].startswith(
        "interval_s: 1..86400"
    )
    assert net_poll.interval("http", {"interval_s": 2}) == 5  # never below the minimum
    assert net_poll.interval("modbus", {}) == 10
    with pytest.raises(ValidationError):
        check(Plan.from_dict(plan(method="DELETE")))
    with pytest.raises(ValidationError):
        check(Plan.from_dict(plan("NET_MODBUS_READ", table="registers")))


def test_poller_schedule_busy_and_kick() -> None:
    clock = FakeClock()
    link = FakePollLink("http", {})
    got: list[PollResult] = []
    poller = net_poll.Poller(clock, 10, link, got.append)
    poller.start()
    assert link.polls == 0
    clock.advance(0)
    assert link.polls == 1
    clock.advance(10)  # still busy: the interval is skipped
    assert link.polls == 1
    link.ok("a")
    clock.advance(10)
    assert link.polls == 2
    poller.kick()  # busy: polls again right after the answer
    link.ok("b")
    assert link.polls == 3
    link.ok("c")
    poller.kick()
    poller.kick()  # one kick per moment
    clock.advance(0)
    assert link.polls == 4
    link.answer(PollResult(False, 0, None, "timeout"))
    assert poller.failed == 1 and poller.last_error == "timeout" and len(got) == 4
    poller.close()
    clock.advance(100)
    assert link.polls == 4


# -- HTTP poll in the manager ---------------------------------------------------------------
def test_http_poll_at_start_and_every_interval() -> None:
    mgr, io, clock = setup(plan(path="data.power", interval_s=30))
    (link,) = io.open()
    assert link.polls == 1 and link.kind == "http"
    link.ok('{"data": {"power": 1500}}')
    assert out(mgr) == 1500 and out(mgr, "VALUE") == 1500.0
    assert out(mgr, "OK") is True and out(mgr, "STATUS") == 200
    assert log(mgr) == [1500]
    clock.advance(30)
    assert link.polls == 2


def test_emit_change_and_every() -> None:
    mgr, io, clock = setup(plan(interval_s=5))
    (link,) = io.open()
    for _ in range(2):
        link.ok('{"a": 1}')
        clock.advance(5)
    link.ok('{"a": 2}')
    assert log(mgr) == [{"a": 1}, {"a": 2}]  # the same answer is no event
    mgr2, io2, clock2 = setup(plan(interval_s=5, emit="every"))
    (link2,) = io2.open()
    for _ in range(2):
        link2.ok('{"a": 1}')
        clock2.advance(5)
    assert log(mgr2) == [{"a": 1}, {"a": 1}]


def test_failed_poll_keeps_the_value_and_shows_an_error() -> None:
    mgr, io, clock = setup(plan(path="v"))
    (link,) = io.open()
    link.ok('{"v": 3}')
    clock.advance(60)
    link.answer(PollResult(False, 503, None, "HTTP 503 Service Unavailable"))
    assert out(mgr) == 3 and out(mgr, "OK") is False and out(mgr, "STATUS") == 503
    assert block(mgr).error() == "HTTP 503 Service Unavailable"
    rt = mgr.get("p").runtime
    assert rt is not None and rt.status["pl"] == "error" and mgr.get("p").status == "running"
    clock.advance(60)
    link.ok('{"w": 3}')  # the path is missing
    assert out(mgr, "OK") is False and block(mgr).error() == "path: v not found"
    clock.advance(60)
    link.ok('{"v": 4}')
    assert out(mgr) == 4 and out(mgr, "OK") is True and block(mgr).error() is None


def test_text_answer_value_and_too_large_part() -> None:
    mgr, io, clock = setup(plan())
    (link,) = io.open()
    link.ok("on")
    assert out(mgr) == "on" and out(mgr, "VALUE") is None
    clock.advance(60)
    link.ok(" 21.5")
    assert out(mgr, "VALUE") == 21.5
    clock.advance(60)
    link.ok(b'{"big": "' + b"x" * 20000 + b'"}')
    assert out(mgr, "OK") is False and "path" in str(block(mgr).error())


def test_trig_rising_edge_polls_now() -> None:
    mgr, io, clock = setup(plan())
    (link,) = io.open()
    link.ok("a")
    io.set(TRIG, "on")
    assert link.polls == 1  # not inside the computation
    clock.advance(0)
    assert link.polls == 2
    link.ok("b")
    io.set(TRIG, "off")
    clock.advance(0)
    assert link.polls == 2


def test_event_log_trigger_is_poll() -> None:
    data = plan("NET_MODBUS_READ")
    data["blocks"].append(
        {"id": "o", "type": "OUT_REAL", "params": {"entity_id": "input_number.yaac_test_x"}}
    )
    data["wires"].append({"from": ["pl", "OUT"], "to": ["o", "IN"]})
    mgr, io, _ = setup(data)
    io.open()[0].answer(PollResult(True, 0, [7]))
    writes = [e for e in mgr.log.query(limit=50) if e.get("kind") == "write"]
    assert writes and writes[-1]["trigger"] == "poll:pl"
    assert ("input_number.yaac_test_x", "", 7.0) in io.writes


# -- Modbus read ----------------------------------------------------------------------------
def test_modbus_read_scales_and_lists() -> None:
    mgr, io, clock = setup(plan("NET_MODBUS_READ", scale=0.1, count=3, data_type="int16"))
    (link,) = io.open()
    assert link.kind == "modbus" and link.params["count"] == 3
    link.answer(PollResult(True, 0, [215, 0xFFFF, 1000]))
    assert out(mgr) == 21.5 and out(mgr, "DATA") == [21.5, -0.1, 100.0]
    assert out(mgr, "OK") is True and out(mgr, "STATUS") == 0
    assert log(mgr) == [21.5]


def test_modbus_read_32_bit_float_and_coils() -> None:
    hi, lo = struct.unpack(">HH", struct.pack(">f", 230.4))
    mgr, io, _ = setup(plan("NET_MODBUS_READ", data_type="float32", word_order="little"))
    io.open()[0].answer(PollResult(True, 0, [lo, hi]))
    assert out(mgr) == 230.4  # float32 noise is cut at 7 digits
    mgr2, io2, _ = setup(plan("NET_MODBUS_READ", table="coil", count=2))
    io2.open()[0].answer(PollResult(True, 0, [True, False]))
    assert out(mgr2) == 1.0 and out(mgr2, "DATA") == [True, False]


def test_modbus_exception_sets_status() -> None:
    mgr, io, _ = setup(plan("NET_MODBUS_READ"))
    io.open()[0].answer(PollResult(False, 2, None, "Modbus exception 2: illegal data address"))
    assert out(mgr) is None and out(mgr, "OK") is False and out(mgr, "STATUS") == 2
    assert block(mgr).error() == "Modbus exception 2: illegal data address"


# -- lifetime -------------------------------------------------------------------------------
def test_plan_stop_closes_and_drops_late_answers() -> None:
    mgr, io, clock = setup(plan())
    (link,) = io.open()
    mgr.set_enabled("p", False)
    assert link.closed and io.open() == []
    link.ok("late")  # nothing happens
    clock.advance(600)
    assert link.polls == 1


def test_sheet_off_closes_and_on_reopens() -> None:
    mgr, io, clock = setup(plan(sheet="net"))
    (link,) = io.open()
    state = mgr.get("p")
    sheets = [{**s, "enabled": s["id"] != "net"} for s in state.data["sheets"]]
    mgr.set_sheets("p", sheets, int(state.data["rev"]))
    assert link.closed and io.open() == [] and mgr.pollers() == []
    state = mgr.get("p")
    sheets = [{"id": s["id"], "name": s["name"]} for s in state.data["sheets"]]
    mgr.set_sheets("p", sheets, int(state.data["rev"]))
    clock.advance(0)
    (link2,) = io.open()
    assert link2 is not link and link2.polls == 1


def test_params_change_restarts_the_poller() -> None:
    mgr, io, clock = setup(plan())
    (link,) = io.open()
    state = mgr.get("p")
    data = {**state.data, "blocks": [dict(b) for b in state.data["blocks"]]}
    data["blocks"][0] = {**data["blocks"][0], "params": {"url": "http://192.168.1.21/x"}}
    mgr.save(data, int(state.data["rev"]))
    clock.advance(0)
    assert link.closed
    assert [x.params["url"] for x in io.open()] == ["http://192.168.1.21/x"]


def test_missing_url_warns_and_does_not_poll() -> None:
    mgr, io, _ = setup(plan(url=""))
    assert io.polls == []
    assert any("no URL" in w for w in mgr.get("p").warnings)
    assert block(mgr).error() == "no URL"


def test_dev_mode_allows_get_and_modbus_reads_only() -> None:
    mgr, io, _ = setup(plan(), dev_only_test_entities=True)
    assert len(io.open()) == 1 and mgr.get("p").warnings == []
    mgr2, io2, _ = setup(plan(method="POST"), dev_only_test_entities=True)
    assert io2.polls == [] and block(mgr2).error() == net_poll.DEV_BLOCKED
    assert any("dev mode" in w for w in mgr2.get("p").warnings)
    _, io3, _ = setup(plan("NET_MODBUS_READ"), dev_only_test_entities=True)
    assert len(io3.open()) == 1


def test_diagnostics_hide_credentials_and_query() -> None:
    url = "https://user:pw@api.example.com/v1/data?apikey=SECRET"
    mgr, _, _ = setup(plan(url=url, headers={"Authorization": "Bearer XYZ"}))
    (entry,) = mgr.pollers()
    assert entry["where"] == "GET https://api.example.com/v1/data"
    assert "SECRET" not in str(entry) and "pw" not in str(entry) and "XYZ" not in str(entry)
    red = net_poll.redact({"url": url, "headers": {"Authorization": "Bearer XYZ"}})
    assert "XYZ" not in str(red) and "pw" not in str(red)
    mgr2, _, _ = setup(plan("NET_MODBUS_READ", table="input", address=30775))
    assert mgr2.pollers()[0]["where"] == "modbus://192.168.1.30:502/1/input/30775"


# -- simulation -----------------------------------------------------------------------------
def test_simulation_feeds_pollers_and_never_polls() -> None:
    res = replay(
        plan("NET_MODBUS_READ", scale=0.1),
        {"pl": [(0.0, 21.5), (60.0, 22.0)]},
        0,
        120,
        policy=CODE,
    )
    assert res.error is None
    assert [v for _, v in res.series["pl.OUT"] if v is not None][-1] == 22.0  # not scaled again
    assert res.series["pl.DATA"][-1][1] == [22.0]
    assert res.series["pl.OK"][-1][1] is True


def test_simulation_hand_value_is_out() -> None:
    sim = SimSession(plan(), {}, 0, 10, policy=CODE)
    sim.set_input("pl", {"power": 1500})
    values = sim.values()
    assert values["pl.OUT"] == {"power": 1500} and values["pl.VALUE"] is None
    sim.set_input("pl", "42")
    assert sim.values()["pl.VALUE"] == 42.0
    sim.close()


# -- Modbus write ---------------------------------------------------------------------------
def write_plan(**params: Any) -> dict[str, Any]:
    return {
        "id": "p", "name": "p", "enabled": True, "rev": 1,
        "blocks": [
            {"id": "i", "type": "IN_REAL", "params": {"entity_id": SRC}},
            {"id": "w", "type": "NET_MODBUS_WRITE",
             "params": {"host": "192.168.1.30", "address": 1, "scale": 0.1, **params}},
        ],
        "wires": [{"from": ["i", "OUT"], "to": ["w", "IN"]}],
    }  # fmt: skip


def test_modbus_write_sends_on_change() -> None:
    clock, io = FakeClock(), PollIO()
    io.auto = {"ok": True, "status": 0, "response": {}, "error": None}
    io.states[SRC] = "21.5"
    mgr = Manager(clock, io, policy=CODE, dev_only_test_entities=False)
    mgr.load([write_plan()])
    mgr.start()
    (link,) = io.links
    assert link.kind == "modbus" and link.sent == [21.5]
    rt = mgr.get("p").runtime
    assert rt is not None and rt.get_output("w", "OK") is True
    assert set(rt.blocks["w"].out_ports) == {"OK", "STATUS"}
    io.auto = {"ok": False, "status": 3, "response": {}, "error": "Modbus exception 3: x"}
    io.set(SRC, "22")
    assert link.sent == [21.5, 22.0]
    assert rt.get_output("w", "STATUS") == 3 and rt.status["w"] == "error"


def test_modbus_write_is_blocked_in_dev_mode_and_recorded_in_sims() -> None:
    clock, io = FakeClock(), PollIO()
    io.states[SRC] = "21.5"
    mgr = Manager(clock, io, policy=CODE, dev_only_test_entities=True)
    mgr.load([write_plan()])
    mgr.start()
    assert io.links == [] and mgr.log.query(kind="write_blocked")
    res = replay(write_plan(), {"i": [(0.0, 20.0), (60.0, 21.0)]}, 0, 120, policy=CODE)
    assert [v for _, v in res.writes["w"]] == [20.0, 21.0]
    with pytest.raises(ValidationError):
        check(Plan.from_dict(write_plan(table="input")))


# -- SSE ------------------------------------------------------------------------------------
def test_sse_receiver() -> None:
    data = {
        "id": "p", "name": "p", "enabled": True, "rev": 1,
        "blocks": [
            {"id": "ri", "type": "NET_SSE",
             "params": {"url": "https://u:pw@charger.local/events?token=T", "event": "power"}},
            log_block(),
        ],
        "wires": [{"from": ["ri", "OUT"], "to": ["log", "m"]}],
    }  # fmt: skip
    mgr, io, _ = setup(data, dev_only_test_entities=True)  # receives also in dev mode
    (li,) = io.listeners
    assert li.kind == "sse" and li.params["event"] == "power"
    li.send('{"w": 1500}', EVENT="power")
    rt = mgr.get("p").runtime
    assert rt is not None
    assert rt.get_output("ri", "OUT") == {"w": 1500} and rt.get_output("ri", "EVENT") == "power"
    (entry,) = mgr.listeners()
    assert entry["where"] == "https://charger.local/events"
    assert net_in.default_meta("sse", {}) == {"EVENT": "message"}
    assert net_in.missing("sse", {"url": ""}) == "no URL"
    assert net_in.check_params("sse", {"url": "ws://x", "decode": "hex", "headers": []}) == [
        "decode: one of auto, text, json",
        "url: must be http://host/… or https://host/…",
        "headers: must be a dict of name: value",
    ]
    red = net_in.redact({"url": "https://u:pw@h/x", "headers": {"X-Api-Key": "K"}})
    assert "pw" not in str(red) and "'K'" not in str(red)


def test_sse_simulation_hand_value_is_a_message() -> None:
    data = {
        "id": "p", "name": "p", "enabled": True, "rev": 1,
        "blocks": [{"id": "ri", "type": "NET_SSE", "params": {"url": "http://h/e"}}],
        "wires": [],
    }  # fmt: skip
    sim = SimSession(data, {}, 0, 10, policy=CODE)
    sim.set_input("ri", {"a": 1})
    assert sim.values()["ri.OUT"] == {"a": 1} and sim.values()["ri.EVENT"] == "message"
    sim.close()


# -- block types ----------------------------------------------------------------------------
@pytest.mark.parametrize(
    "btype", ["NET_HTTP_POLL", "NET_MODBUS_READ", "NET_MODBUS_WRITE", "NET_SSE"]
)
def test_not_allowed_in_block_types(btype: str) -> None:
    t = TypeDef.from_dict({"id": "t", "name": "T", "blocks": [{"id": "n", "type": btype}]})
    assert any("not allowed in a block type" in e for e in validate_type(t, {}))
