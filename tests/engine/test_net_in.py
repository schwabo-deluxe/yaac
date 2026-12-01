"""Network receivers NET_MQTT_IN, NET_UDP_IN, NET_WEBHOOK: filters, decoding, receive queue,
listener lifetime (plan stop, sheet off), webhook ids, simulation feeding."""

from __future__ import annotations

from typing import Any

import pytest

from custom_components.yaac.blocks.base import get_block_class
from custom_components.yaac.blocks.net_in import NetIn
from custom_components.yaac.engine import net_in
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.graph import Plan, ValidationError, check
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.sim import SimSession

from .test_channels import log_block
from .test_manager import FakeIO
from .test_net import CODE


class FakeListener:
    def __init__(
        self,
        kind: str,
        params: dict[str, Any],
        deliver: net_in.Deliver,
        status: net_in.Status,
    ) -> None:
        self.kind, self.params, self.deliver, self.status = kind, params, deliver, status
        self.closed = False
        self.answers: list[str | None] = []

    def send(self, data: bytes | str, source: str = "192.168.1.5", **meta: Any) -> str | None:
        raw = data.encode() if isinstance(data, str) else data
        reason = self.deliver(net_in.Incoming(raw, meta, source=source))
        self.answers.append(reason)
        return reason

    def close(self) -> None:
        self.closed = True


class ListenIO(FakeIO):
    def __init__(self) -> None:
        super().__init__()
        self.listeners: list[FakeListener] = []

    def net_listen(
        self,
        kind: str,
        params: dict[str, Any],
        deliver: net_in.Deliver,
        status: net_in.Status,
    ) -> FakeListener:
        listener = FakeListener(kind, params, deliver, status)
        self.listeners.append(listener)
        return listener

    def open(self) -> list[FakeListener]:
        return [li for li in self.listeners if not li.closed]


def plan(btype: str = "NET_UDP_IN", sheet: str | None = None, **params: Any) -> dict[str, Any]:
    defaults: dict[str, Any] = {
        "NET_UDP_IN": {"port": 5005},
        "NET_MQTT_IN": {"topic": "home/+/temp"},
        "NET_WEBHOOK": {"webhook_id": "a" * 32},
    }[btype]
    block: dict[str, Any] = {"id": "ri", "type": btype, "params": {**defaults, **params}}
    data: dict[str, Any] = {
        "id": "p", "name": "p", "enabled": True, "rev": 1,
        "blocks": [block, log_block()],
        "wires": [{"from": ["ri", "OUT"], "to": ["log", "m"]}],
    }  # fmt: skip
    if sheet:
        block["sheet"] = sheet
        data["sheets"] = [{"id": "main", "name": "Main"}, {"id": sheet, "name": "Net"}]
    return data


def setup(data: dict[str, Any], **kw: Any) -> tuple[Manager, ListenIO, FakeClock]:
    clock, io = FakeClock(), ListenIO()
    mgr = Manager(clock, io, policy=CODE, **kw)
    mgr.load([data])
    mgr.start()
    return mgr, io, clock


def log(mgr: Manager) -> list[Any]:
    rt = mgr.get("p").runtime
    assert rt is not None
    return list(rt.blocks["log"].state.get("log", []))  # type: ignore[attr-defined]


def out(mgr: Manager, port: str = "OUT") -> Any:
    rt = mgr.get("p").runtime
    assert rt is not None
    return rt.get_output("ri", port)


def block(mgr: Manager) -> NetIn:
    rt = mgr.get("p").runtime
    assert rt is not None
    b = rt.blocks["ri"]
    assert isinstance(b, NetIn)
    return b


# -- helpers ----------------------------------------------------------------------------------
def test_decode_modes() -> None:
    assert net_in.decode(b'{"a": 1}', "auto") == {"a": 1}
    assert net_in.decode(b"hello", "auto") == "hello"
    assert net_in.decode(b'{"a": 1}', "text") == '{"a": 1}'
    assert net_in.decode(b"\x01\xff", "hex") == "01ff"
    assert net_in.decode(b"[1, 2]", "json") == [1, 2]
    with pytest.raises(ValueError):
        net_in.decode(b"nope", "json")


def test_allow_list_and_cidr() -> None:
    private = net_in.parse_allow("")
    for ip in ("10.1.2.3", "172.20.0.1", "192.168.178.9", "127.0.0.1", "::1", "fe80::1",
               "fd00::5", "::ffff:192.168.1.2"):  # fmt: skip
        assert net_in.allowed(ip, private), ip
    for ip in ("8.8.8.8", "172.32.0.1", "2001:db8::1", "::ffff:8.8.8.8", "garbage"):
        assert not net_in.allowed(ip, private), ip
    own = net_in.parse_allow("192.168.1.0/24, 8.8.8.8")
    assert net_in.allowed("192.168.1.77", own) and net_in.allowed("8.8.8.8", own)
    assert not net_in.allowed("192.168.2.1", own) and not net_in.allowed("10.0.0.1", own)
    with pytest.raises(ValueError):
        net_in.parse_allow("192.168.1.0/24, nonsense")


def test_rate_limit_is_a_sliding_second() -> None:
    clock = FakeClock()
    rate = net_in.RateLimit(clock, 3)
    assert [rate.take() for _ in range(4)] == [True, True, True, False]
    clock.advance(0.5)
    assert not rate.take()
    clock.advance(0.5)
    assert rate.take() and rate.take() and rate.take() and not rate.take()


def test_check_params() -> None:
    def errors(btype: str, **params: Any) -> list[str]:
        cls = get_block_class(btype)
        assert cls is not None
        return cls.check_params(params)

    assert errors("NET_UDP_IN", port=5005) == []
    assert errors("NET_UDP_IN", port=80)  # system port
    assert errors("NET_UDP_IN", port=70000)
    assert errors("NET_UDP_IN", port=5005, allow="10.0.0.0/8, x")
    assert errors("NET_UDP_IN", port=5005, bind="localhost")
    assert errors("NET_UDP_IN", port=5005, decode="base64")
    assert errors("NET_UDP_IN", port=5005, max_bytes=100000)
    assert errors("NET_UDP_IN", port=5005, rate_per_s=0)
    assert errors("NET_UDP_IN", port=5005, mode="fifo", max_queue=0)
    assert errors("NET_MQTT_IN", topic="a/+/b/#") == []
    assert errors("NET_MQTT_IN", topic="a/#/b")
    assert errors("NET_MQTT_IN", topic="a/b+")
    assert errors("NET_MQTT_IN", topic="a", qos=3)
    assert errors("NET_WEBHOOK", webhook_id="a" * 32, methods="POST,GET") == []
    assert errors("NET_WEBHOOK", webhook_id="short")
    assert errors("NET_WEBHOOK", webhook_id="a" * 32, methods="DELETE")
    assert errors("NET_WEBHOOK", webhook_id="a" * 32, methods=", ")


# -- receiving --------------------------------------------------------------------------------
def test_udp_message_is_decoded_and_delivered() -> None:
    mgr, io, _ = setup(plan())
    (li,) = io.open()
    assert li.kind == "udp" and li.params["port"] == 5005
    assert li.send('{"t": 21.5}', FROM="192.168.1.5:4000") is None
    assert out(mgr) == {"t": 21.5} and out(mgr, "FROM") == "192.168.1.5:4000"
    li.send("hello")
    assert log(mgr) == [{"t": 21.5}, "hello"]
    events = mgr.log.query(limit=50)
    assert not any(e.get("kind") == "block_error" for e in events)


def test_same_message_twice_is_two_events() -> None:
    mgr, io, _ = setup(plan())
    (li,) = io.open()
    li.send("x")
    li.send("x")
    assert log(mgr) == ["x", "x"]


def test_udp_allow_list_drops_and_counts() -> None:
    mgr, io, clock = setup(plan(allow="192.168.1.0/24"))
    (li,) = io.open()
    assert li.send("a", source="10.0.0.1") == "source"
    assert li.send("b", source="8.8.8.8") == "source"
    assert li.send("c", source="192.168.1.9") is None
    assert log(mgr) == ["c"]
    clock.advance(net_in.REFRESH_S)
    assert out(mgr, "DROPPED") == 2
    assert block(mgr).drops == {"source": 2}
    assert mgr.listeners()[0]["dropped"] == {"source": 2}


def test_default_allow_list_is_private_networks() -> None:
    mgr, io, _ = setup(plan())
    (li,) = io.open()
    assert li.send("a", source="203.0.113.7") == "source"
    assert li.send("b", source="::ffff:192.168.1.4") is None
    assert log(mgr) == ["b"]


def test_size_limit() -> None:
    mgr, io, clock = setup(plan(max_bytes=8))
    (li,) = io.open()
    assert li.send("123456789") == "size"
    assert li.send("12345678") is None
    assert log(mgr) == [12345678]
    clock.advance(1)
    assert out(mgr, "DROPPED") == 1


def test_size_of_an_unread_body_counts() -> None:
    mgr, io, _ = setup(plan("NET_WEBHOOK", max_bytes=100))
    (li,) = io.open()
    assert li.deliver(net_in.Incoming(b"", {"METHOD": "POST"}, size=5000)) == "size"
    assert log(mgr) == []


def test_rate_limit_drops_the_excess() -> None:
    mgr, io, clock = setup(plan(rate_per_s=3, mode="fifo"))
    (li,) = io.open()
    answers = [li.send(str(n)) for n in range(5)]
    assert answers == [None, None, None, "rate", "rate"]
    assert log(mgr) == [0, 1, 2]
    clock.advance(1.0)
    assert li.send("5") is None
    assert out(mgr, "DROPPED") == 2


def test_json_decode_failure_is_dropped() -> None:
    mgr, io, _ = setup(plan(decode="json"))
    (li,) = io.open()
    assert li.send("not json") == "decode"
    assert li.send("[1]") is None
    assert log(mgr) == [[1]]


def test_hex_and_text_decoding() -> None:
    mgr, io, _ = setup(plan(decode="hex"))
    io.open()[0].send(b"\x00\x10")
    assert log(mgr) == ["0010"]
    mgr2, io2, _ = setup(plan(decode="text"))
    io2.open()[0].send("42")
    assert log(mgr2) == ["42"]


def test_dropped_refresh_is_throttled() -> None:
    """A flood of refused messages updates DROPPED once per REFRESH_S, not per message."""
    mgr, io, clock = setup(plan())
    (li,) = io.open()
    rt = mgr.get("p").runtime
    assert rt is not None
    runs = []
    orig = rt.set_inputs
    rt.set_inputs = lambda bid, values: (runs.append(len(values)), orig(bid, values))  # type: ignore[method-assign]
    for _ in range(100):
        li.send("x", source="8.8.8.8")
    clock.advance(0.5)
    assert out(mgr, "DROPPED") is None or out(mgr, "DROPPED") == 0
    clock.advance(0.5)
    assert out(mgr, "DROPPED") == 100
    assert runs == [0]


@pytest.mark.parametrize(
    ("mode", "params", "expect"),
    [
        ("latest", {}, ["c"]),
        ("fifo", {}, ["a", "b", "c"]),
        ("first", {"gap_s": 5}, ["a"]),
        ("last_pending", {"gap_s": 5}, ["a", "c"]),
        ("pipeline", {"gap_s": 5}, ["a", "b", "c"]),
    ],
)
def test_receive_modes(mode: str, params: dict[str, Any], expect: list[str]) -> None:
    """Three messages within one moment (cycle mode would sample them; here: one wave each
    unless the receiver is busy), then the time to empty the queue."""
    mgr, io, clock = setup(plan(mode=mode, **params))
    (li,) = io.open()
    rt = mgr.get("p").runtime
    assert rt is not None
    # several messages in one delivery: as a channel gets several at once
    rt.set_inputs("ri", [net_in.Message(m, {"FROM": "x"}) for m in ("a", "b", "c")])
    clock.advance(20)
    assert log(mgr) == expect


def test_fifo_overflow_shows_error_and_counts() -> None:
    mgr, io, clock = setup(plan(mode="pipeline", gap_s=1, max_queue=2))
    (li,) = io.open()
    for m in "abcd":
        li.send(m)
    b = block(mgr)
    assert b.error() is not None and "queue full" in b.error()  # type: ignore[operator]
    clock.advance(5)
    assert log(mgr) == ["a", "c", "d"]
    assert b.error() is None


def test_meta_outputs_follow_the_message() -> None:
    mgr, io, _ = setup(plan("NET_MQTT_IN"))
    (li,) = io.open()
    assert li.kind == "mqtt" and li.params["topic"] == "home/+/temp"
    li.send("20", TOPIC="home/kitchen/temp", RETAIN=True)
    assert (out(mgr), out(mgr, "TOPIC"), out(mgr, "RETAIN")) == (20, "home/kitchen/temp", True)
    li.send("21", TOPIC="home/bath/temp", RETAIN=False)
    assert out(mgr, "TOPIC") == "home/bath/temp" and out(mgr, "RETAIN") is False


def test_webhook_query_is_the_message_without_body() -> None:
    mgr, io, _ = setup(plan("NET_WEBHOOK", methods="POST,GET"))
    (li,) = io.open()
    li.send(b"", METHOD="GET", QUERY={"on": "1"})
    assert out(mgr) == {"on": "1"} and out(mgr, "METHOD") == "GET"
    li.send('{"x": 1}', METHOD="POST", QUERY={})
    assert out(mgr) == {"x": 1} and out(mgr, "QUERY") == {} and out(mgr, "METHOD") == "POST"


def test_event_log_trigger_is_net_in() -> None:
    data = plan("NET_MQTT_IN")
    data["blocks"].append(
        {"id": "o", "type": "OUT_BOOL", "params": {"entity_id": "input_boolean.yaac_test_x"}}
    )
    data["wires"].append({"from": ["ri", "RETAIN"], "to": ["o", "IN"]})
    mgr, io, _ = setup(data)
    io.open()[0].send("x", TOPIC="home/a/temp", RETAIN=True)
    writes = [e for e in mgr.log.query(limit=50) if e.get("kind") == "write"]
    assert writes and writes[-1]["trigger"] == "net_in:ri"


# -- lifetime ---------------------------------------------------------------------------------
def test_plan_stop_closes_the_listener() -> None:
    mgr, io, _ = setup(plan())
    (li,) = io.open()
    mgr.set_enabled("p", False)
    assert li.closed and io.open() == []
    assert li.send("late") == "stopped"


def test_sheet_off_closes_and_on_reopens() -> None:
    data = plan(sheet="net", mode="fifo")
    mgr, io, _ = setup(data)
    (li,) = io.open()
    li.send("a")
    state = mgr.get("p")
    sheets = [{**s, "enabled": s["id"] != "net"} for s in state.data["sheets"]]
    mgr.set_sheets("p", sheets, int(state.data["rev"]))
    assert li.closed and io.open() == []
    assert li.send("b") == "stopped"
    state = mgr.get("p")
    sheets = [{"id": s["id"], "name": s["name"]} for s in state.data["sheets"]]
    mgr.set_sheets("p", sheets, int(state.data["rev"]))
    (li2,) = io.open()
    assert li2 is not li
    li2.send("c")
    assert log(mgr)[-1] == "c" and "b" not in log(mgr)


def test_listener_problem_is_a_soft_block_error() -> None:
    mgr, io, clock = setup(plan())
    (li,) = io.open()
    li.status("UDP 0.0.0.0:5005: address already in use")
    clock.advance(0)
    assert mgr.get("p").status == "running"
    assert block(mgr).error() == "UDP 0.0.0.0:5005: address already in use"
    assert mgr.listeners()[0]["error"] == "UDP 0.0.0.0:5005: address already in use"
    li.status(None)
    clock.advance(0)
    assert block(mgr).error() is None


def test_missing_port_warns_and_does_not_listen() -> None:
    mgr, io, _ = setup(plan(port=0))
    assert io.open() == []
    assert any("no port" in w for w in mgr.get("p").warnings)
    assert block(mgr).error() == "no port"


def test_listens_in_dev_mode() -> None:
    mgr, io, _ = setup(plan(), dev_only_test_entities=True)
    (li,) = io.open()
    li.send("x")
    assert log(mgr) == ["x"]


def test_diagnostics_listing_hides_the_webhook_id() -> None:
    mgr, _, _ = setup(plan("NET_WEBHOOK"))
    (entry,) = mgr.listeners()
    assert entry["where"] == "webhook" and "a" * 32 not in str(entry)
    assert net_in.redact({"webhook_id": "secret" * 4})["webhook_id"] != "secret" * 4
    assert net_in.where("udp", {"port": 5005}) == "udp://0.0.0.0:5005"
    assert net_in.where("mqtt", {"topic": "a/#"}) == "mqtt:a/#"


def test_params_change_restarts_the_listener() -> None:
    mgr, io, _ = setup(plan())
    (li,) = io.open()
    state = mgr.get("p")
    data = {**state.data, "blocks": [dict(b) for b in state.data["blocks"]]}
    data["blocks"][0] = {**data["blocks"][0], "params": {"port": 5006}}
    mgr.save(data, int(state.data["rev"]))
    assert li.closed
    assert [x.params["port"] for x in io.open()] == [5006]


# -- webhook ids --------------------------------------------------------------------------------
def test_webhook_id_is_generated_when_empty_and_kept() -> None:
    clock, io = FakeClock(), ListenIO()
    mgr = Manager(clock, io, policy=CODE)
    mgr.load([])
    mgr.start()
    data = plan("NET_WEBHOOK", webhook_id="")
    state = mgr.save(data)
    wid = state.data["blocks"][0]["params"]["webhook_id"]
    assert net_in.WEBHOOK_ID.match(wid) and len(wid) == 32
    state = mgr.save(state.data, int(state.data["rev"]))
    assert state.data["blocks"][0]["params"]["webhook_id"] == wid


def test_duplicate_webhook_id_is_refused() -> None:
    clock, io = FakeClock(), ListenIO()
    mgr = Manager(clock, io, policy=CODE)
    mgr.load([plan("NET_WEBHOOK")])
    mgr.start()
    other = plan("NET_WEBHOOK")
    other["id"] = "q"
    with pytest.raises(ValidationError, match="already used in plan"):
        mgr.save(other)
    twice = plan("NET_WEBHOOK")
    twice["id"] = "r"
    twice["blocks"].append({**twice["blocks"][0], "id": "ri2"})
    twice["blocks"][0]["params"] = {"webhook_id": "b" * 32}
    twice["blocks"][-1]["params"] = {"webhook_id": "b" * 32}
    with pytest.raises(ValidationError, match="already used by"):
        mgr.save(twice)


def test_bad_params_fail_validation() -> None:
    with pytest.raises(ValidationError):
        check(Plan.from_dict(plan(port=22)))
    with pytest.raises(ValidationError):
        check(Plan.from_dict(plan("NET_MQTT_IN", topic="a/#/b")))


# -- simulation -------------------------------------------------------------------------------
def test_simulation_feeds_messages_from_the_series() -> None:
    sim = SimSession(
        plan(mode="fifo"),
        {"ri": [(1, {"t": 1}), (2, "hello"), (3, {"t": 1})]},
        0,
        10,
        policy=CODE,
    )
    sim.run_until(10)
    res = sim.close()
    logs = [v["log"] for _, v in res.series["log.d"] if v]
    assert logs[-1] == [{"t": 1}, "hello", {"t": 1}]


def test_simulation_hand_value_is_a_message() -> None:
    sim = SimSession(plan("NET_MQTT_IN"), {}, 0, 10, policy=CODE)
    sim.set_input("ri", {"on": True})
    sim.set_input("ri", {"on": True})
    values = sim.values()
    assert values["ri.OUT"] == {"on": True}
    assert values["ri.TOPIC"] == "home/+/temp" and values["ri.RETAIN"] is False
    sim.run_until(10)
    res = sim.close()
    logs = [v["log"] for _, v in res.series["log.d"] if v]
    assert logs[-1] == [{"on": True}, {"on": True}]
