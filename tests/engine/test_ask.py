"""Question block ASK: params, block behaviour with FakeClock, manager routing, simulation."""

from __future__ import annotations

import copy
from collections.abc import Callable
from typing import Any

import pytest

from custom_components.yaac.engine import ask
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.manager import Manager
from custom_components.yaac.engine.sim import SimSession, replay
from custom_components.yaac.engine.sim_live import SETS

from .test_manager import FakeIO

TRIG = "input_boolean.yaac_test_trig"
CANCEL = "input_boolean.yaac_test_cancel"
PUSH = {"service": "notify.mobile_app_a, notify.mobile_app_b", "message": "Privacy off?"}


class AskIO(FakeIO):
    def __init__(self) -> None:
        super().__init__()
        self.notes: list[tuple[str, dict[str, Any]]] = []
        self.listeners: dict[str, Callable[[str], None]] = {}
        self.issues: dict[str, dict[str, Any]] = {}
        self.answers: dict[str, Callable[[str, str], None]] = {}
        #: notify action -> error text reported back
        self.fail: dict[str, str] = {}

    def notify(
        self, service: str, data: dict[str, Any], on_error: Callable[[str], None] | None = None
    ) -> None:
        self.notes.append((service, data))
        if service in self.fail and on_error is not None:
            on_error(self.fail[service])

    def ask_listen(self, prefix: str, deliver: Callable[[str], None]) -> Callable[[], None]:
        self.listeners[prefix] = deliver
        return lambda: self.listeners.pop(prefix, None)

    def tap(self, action: str) -> None:
        """The Companion app event: every listener gets it, the prefix decides."""
        for prefix, deliver in list(self.listeners.items()):
            if action.startswith(prefix):
                deliver(action)

    def ask_issue(self, issue_id: str, issue: dict[str, Any]) -> None:
        self.issues[issue_id] = issue

    def ask_issue_delete(self, issue_id: str) -> None:
        self.issues.pop(issue_id, None)

    def ask_answers(self, issue_id: str, answer: Callable[[str, str], None]) -> Callable[[], None]:
        self.answers[issue_id] = answer
        return lambda: self.answers.pop(issue_id, None)

    def asks(self) -> list[tuple[str, dict[str, Any]]]:
        return [(s, d) for s, d in self.notes if d["message"] != ask.CLEAR]

    def clears(self) -> list[str]:
        return [s for s, d in self.notes if d["message"] == ask.CLEAR]


def ask_plan(mode: str = "event", **params: Any) -> dict[str, Any]:
    return {
        "id": "p",
        "name": "Ask",
        "enabled": True,
        "mode": mode,
        "blocks": [
            {"id": "t", "type": "IN_BOOL", "params": {"entity_id": TRIG}},
            {"id": "c", "type": "IN_BOOL", "params": {"entity_id": CANCEL}},
            {"id": "q", "type": "ASK", "params": {**PUSH, **params}},
            {"id": "y", "type": "SR"},
            {"id": "n", "type": "SR"},
            {"id": "to", "type": "SR"},
        ],
        "wires": [
            {"from": ["t", "OUT"], "to": ["q", "TRIG"]},
            {"from": ["c", "OUT"], "to": ["q", "CANCEL"]},
            {"from": ["q", "YES"], "to": ["y", "S1"]},
            {"from": ["q", "NO"], "to": ["n", "S1"]},
            {"from": ["q", "TIMEOUT"], "to": ["to", "S1"]},
        ],
    }


def setup(
    data: dict[str, Any], dev: bool = False, retained: dict[str, Any] | None = None
) -> tuple[Manager, AskIO, FakeClock]:
    clock, io = FakeClock(), AskIO()
    io.states[TRIG] = "off"
    io.states[CANCEL] = "off"
    mgr = Manager(clock, io, dev_only_test_entities=dev)
    if retained is not None:
        mgr.retained = copy.deepcopy(retained)
    mgr.load([data])
    mgr.start()
    return mgr, io, clock


def out(mgr: Manager, bid: str, port: str) -> Any:
    rt = mgr.get("p").runtime
    assert rt is not None
    return rt.get_output(bid, port)


def tick(clock: FakeClock, mgr: Manager, data: dict[str, Any], seconds: float = 0.0) -> None:
    """Let time pass; in cycle mode at least one cycle runs."""
    step = data.get("cycle_ms", 1000) / 1000 if data.get("mode") == "cycle" else 0.0
    clock.advance(max(seconds, step))


def actions(io: AskIO) -> dict[str, str]:
    """Button label -> action id of the last question sent."""
    _, data = io.asks()[-1]
    return {a["title"]: a["action"] for a in data["data"]["actions"]}


# -- helpers ------------------------------------------------------------------
def test_params_and_payloads() -> None:
    p = {**PUSH, "alt_label": "Later", "title": "Morning"}
    assert ask.services(p) == ["notify.mobile_app_a", "notify.mobile_app_b"]
    assert ask.buttons(p) == [("yes", "Yes"), ("no", "No"), ("alt", "Later")]
    data = ask.ask_data(p, "plan", "q", "n1")
    assert data["title"] == "Morning" and data["message"] == "Privacy off?"
    assert data["data"]["tag"] == "yaac_plan_q"
    assert data["data"]["actions"][2] == {"action": "YAAC:plan:q:n1:ALT", "title": "Later"}
    assert ask.parse_action("YAAC:plan:q:n1:NO", ask.action_prefix("plan", "q")) == ("n1", "no")
    assert ask.parse_action("YAAC:plan:q2:n1:NO", ask.action_prefix("plan", "q")) is None
    assert ask.parse_action("YAAC:plan:q:n1:MAYBE", ask.action_prefix("plan", "q")) is None
    assert ask.clear_data(p, "plan", "q") == {
        "message": "clear_notification",
        "data": {"tag": "yaac_plan_q"},
    }
    assert ask.button_of("Later", p) == "alt" and ask.button_of("YES", p) == "yes"
    with pytest.raises(ValueError):
        ask.button_of("maybe", p)
    # automatic timeout: 30 min with push, none with repairs only
    assert ask.timeout({"timeout_s": -1}) == ask.AUTO_TIMEOUT
    assert ask.timeout({"timeout_s": -1, "channel": "both"}) == ask.AUTO_TIMEOUT
    assert ask.timeout({"timeout_s": -1, "channel": "repair"}) == 0
    assert ask.timeout({"timeout_s": 60, "channel": "repair"}) == 60
    assert ask.missing({"channel": "repair", "message": "x"}) is None
    assert ask.missing({"message": "x"}) == "no notify service set"
    assert ask.issue_id("my plan", "q.1") == "ask_my_plan__q.1"


def test_check_params() -> None:
    assert ask.check_params(PUSH) == []
    errors = ask.check_params(
        {
            "service": "light.kitchen",
            "channel": "mail",
            "timeout_s": -5,
            "tag": "a b",
            "yes_label": "Ok",
            "no_label": "Ok",
        }
    )
    assert len(errors) == 5


# -- block in the manager -------------------------------------------------------
@pytest.mark.parametrize("mode", ["event", "cycle"])
def test_yes_pulses_once_and_clears(mode: str) -> None:
    data = ask_plan(mode)
    mgr, io, clock = setup(data)
    tick(clock, mgr, data)
    assert io.notes == []  # no question at the start
    io.set(TRIG, "on")
    tick(clock, mgr, data)
    assert [s for s, _ in io.asks()] == ["notify.mobile_app_a", "notify.mobile_app_b"]
    assert out(mgr, "q", "OPEN") is True
    io.tap(actions(io)["Yes"])
    tick(clock, mgr, data)
    assert out(mgr, "y", "Q1") is True and out(mgr, "n", "Q1") is False  # pulse caught
    tick(clock, mgr, data)
    assert out(mgr, "q", "YES") is False  # one evaluation only
    assert out(mgr, "q", "OPEN") is False and out(mgr, "q", "ANSWER") == "yes"
    assert io.clears() == ["notify.mobile_app_a", "notify.mobile_app_b"]
    log = mgr.log.query(plan="p", kind=["write"])
    assert [e["entity"] for e in log] == ["notify.mobile_app_a", "notify.mobile_app_b"]


def test_first_answer_counts_and_late_or_stale_taps_are_ignored() -> None:
    mgr, io, clock = setup(ask_plan(timeout_s=60))
    io.set(TRIG, "on")
    first = actions(io)
    io.tap(first["No"])
    io.tap(first["Yes"])  # second phone, too late
    assert out(mgr, "q", "ANSWER") == "no" and out(mgr, "y", "Q1") is False
    # a new question; a tap on the old notification does not count
    io.set(TRIG, "off")
    io.set(TRIG, "on")
    second = actions(io)
    assert second["Yes"] != first["Yes"]
    io.tap(first["Yes"])
    assert out(mgr, "q", "OPEN") is True and out(mgr, "y", "Q1") is False
    clock.advance(61)
    assert out(mgr, "q", "ANSWER") == "timeout" and out(mgr, "to", "Q1") is True
    io.tap(second["Yes"])  # after the timeout
    assert out(mgr, "y", "Q1") is False and out(mgr, "q", "ANSWER") == "timeout"


def test_new_edge_while_open_asks_again_and_restarts_the_timeout() -> None:
    mgr, io, clock = setup(ask_plan(timeout_s=100))
    io.set(TRIG, "on")
    clock.advance(80)
    io.set(TRIG, "off")
    io.set(TRIG, "on")
    assert len(io.asks()) == 4  # two phones, twice
    clock.advance(80)
    assert out(mgr, "q", "OPEN") is True  # 160 s after the first, 80 s after the second
    clock.advance(21)
    assert out(mgr, "q", "OPEN") is False and out(mgr, "to", "Q1") is True


def test_cancel_withdraws_without_pulse() -> None:
    mgr, io, _ = setup(ask_plan())
    io.set(TRIG, "on")
    io.set(CANCEL, "on")
    assert out(mgr, "q", "OPEN") is False and out(mgr, "q", "ANSWER") == "cancel"
    assert out(mgr, "to", "Q1") is False and len(io.clears()) == 2
    io.set(TRIG, "off")
    io.set(TRIG, "on")  # blocked while CANCEL is true
    assert len(io.asks()) == 2


def test_clear_off_keeps_the_notification() -> None:
    mgr, io, _ = setup(ask_plan(clear=False))
    io.set(TRIG, "on")
    io.tap(actions(io)["Yes"])
    assert out(mgr, "q", "ANSWER") == "yes" and io.clears() == []


def test_failed_notification_is_a_block_error_and_missing_settings_send_nothing() -> None:
    mgr, io, _ = setup(ask_plan())
    io.fail["notify.mobile_app_b"] = "notify.mobile_app_b: not found"
    io.set(TRIG, "on")
    rt = mgr.get("p").runtime
    assert rt is not None and rt.status["q"] == "error"
    assert mgr.log.query(plan="p", kind=["write_failed"])[0]["entity"] == "notify.mobile_app_b"
    mgr2, io2, _ = setup(ask_plan(service=""))
    io2.set(TRIG, "on")
    assert io2.notes == [] and mgr2.get("p").runtime.status["q"] == "error"  # type: ignore[union-attr]


def test_dev_mode_sends_no_notifications() -> None:
    mgr, io, _ = setup(ask_plan(), dev=True)
    io.set(TRIG, "on")
    assert io.notes == [] and out(mgr, "q", "OPEN") is True
    assert len(mgr.log.query(plan="p", kind=["write_blocked"])) == 2
    mgr2, io2, _ = setup(ask_plan(channel="both"), dev=True)
    io2.set(TRIG, "on")
    assert io2.notes == [] and list(io2.issues) == ["ask_p__q"]  # repairs work in dev mode
    assert mgr2.get("p").runtime.status["q"] == "ok"  # type: ignore[union-attr]


def test_repair_channel_creates_answers_and_deletes_the_issue() -> None:
    mgr, io, clock = setup(ask_plan(channel="repair", service="", title="Living room"))
    io.set(TRIG, "on")
    issue = io.issues["ask_p__q"]
    assert issue["title"] == "Living room" and issue["message"] == "Privacy off?"
    assert issue["buttons"] == [["yes", "Yes"], ["no", "No"]]
    assert mgr.open_questions() == {"ask_p__q": issue}
    clock.advance(10 * 86400)
    assert out(mgr, "q", "OPEN") is True  # no timeout with repairs only
    io.answers["ask_p__q"]("stale", "yes")
    assert out(mgr, "q", "OPEN") is True
    io.answers["ask_p__q"](issue["nonce"], "yes")
    assert out(mgr, "y", "Q1") is True and io.issues == {} and io.notes == []
    assert mgr.open_questions() == {}


def test_both_channels_first_answer_clears_the_other() -> None:
    mgr, io, _ = setup(ask_plan(channel="both"))
    io.set(TRIG, "on")
    assert len(io.asks()) == 2 and "ask_p__q" in io.issues
    io.tap(actions(io)["No"])
    assert out(mgr, "n", "Q1") is True
    assert io.issues == {} and len(io.clears()) == 2
    io.set(TRIG, "off")
    io.set(TRIG, "on")
    nonce = io.issues["ask_p__q"]["nonce"]
    io.answers["ask_p__q"](nonce, "yes")
    assert out(mgr, "y", "Q1") is True and len(io.clears()) == 4


def test_open_question_survives_a_restart() -> None:
    mgr, io, clock = setup(ask_plan(channel="both", timeout_s=600))
    io.set(TRIG, "on")
    nonce = io.issues["ask_p__q"]["nonce"]
    yes = actions(io)["Yes"]
    mgr.stop()
    assert io.listeners == {} and io.answers == {}  # the issue stays
    assert "ask_p__q" in io.issues
    clock.advance(100)
    mgr2 = Manager(clock, io, dev_only_test_entities=False)
    mgr2.retained = copy.deepcopy(mgr.retained)
    mgr2.load([ask_plan(channel="both", timeout_s=600)])
    mgr2.start()
    assert mgr2.open_questions()["ask_p__q"]["nonce"] == nonce
    rt = mgr2.get("p").runtime
    assert rt is not None and rt.get_output("q", "OPEN") is True
    io.tap(yes)  # the notification from before the restart
    assert rt.get_output("y", "Q1") is True
    # a question whose time ran out while stopped ends at the start
    io.set(TRIG, "off")
    io.set(TRIG, "on")
    mgr2.stop()
    clock.advance(700)
    mgr3 = Manager(clock, io, dev_only_test_entities=False)
    mgr3.retained = copy.deepcopy(mgr2.retained)
    mgr3.load([ask_plan(channel="both", timeout_s=600)])
    mgr3.start()
    assert mgr3.open_questions() == {} and io.issues == {}
    rt3 = mgr3.get("p").runtime
    assert rt3 is not None and rt3.get_output("q", "ANSWER") == "timeout"


def test_disabled_plan_wants_no_issue() -> None:
    mgr, io, _ = setup(ask_plan(channel="repair"))
    io.set(TRIG, "on")
    assert list(mgr.open_questions()) == ["ask_p__q"]
    mgr.set_enabled("p", False)
    assert mgr.open_questions() == {}  # the HA layer removes the issue


def test_third_button() -> None:
    data = ask_plan(alt_label="Later")
    data["blocks"].append({"id": "a", "type": "SR"})
    data["wires"].append({"from": ["q", "ALT"], "to": ["a", "S1"]})
    mgr, io, _ = setup(data)
    io.set(TRIG, "on")
    io.tap(actions(io)["Later"])
    assert out(mgr, "a", "Q1") is True and out(mgr, "q", "ANSWER") == "alt"


def test_five_buttons() -> None:
    data = ask_plan(alt_label="1 week", alt2_label="2 weeks", alt3_label="4 weeks")
    for n, port in enumerate(("ALT", "ALT2", "ALT3")):
        data["blocks"].append({"id": f"a{n}", "type": "SR"})
        data["wires"].append({"from": ["q", port], "to": [f"a{n}", "S1"]})
    mgr, io, _ = setup(data)
    io.set(TRIG, "on")
    tapped = actions(io)
    assert list(tapped) == ["Yes", "No", "1 week", "2 weeks", "4 weeks"]
    assert tapped["4 weeks"].endswith(":ALT3")
    io.tap(tapped["2 weeks"])
    assert out(mgr, "a1", "Q1") is True and out(mgr, "a0", "Q1") is False
    assert out(mgr, "a2", "Q1") is False and out(mgr, "q", "ANSWER") == "alt2"
    assert ask.button_of("4 weeks", {"alt3_label": "4 weeks"}) == "alt3"
    assert ask.parse_action("YAAC:p:q:n:ALT3", ask.action_prefix("p", "q")) == ("n", "alt3")


def test_extra_buttons_off_by_default() -> None:
    mgr, io, _ = setup(ask_plan())
    ports = mgr.get("p").runtime.blocks["q"].out_ports  # type: ignore[union-attr]
    assert "ALT" not in ports and "ALT2" not in ports and "ALT3" not in ports
    io.set(TRIG, "on")
    assert list(actions(io)) == ["Yes", "No"]


def test_extra_button_survives_restart_and_repair_answers() -> None:
    data = ask_plan(channel="both", alt2_label="2 weeks", alt3_label="4 weeks")
    mgr, io, clock = setup(data)
    io.set(TRIG, "on")
    assert ["alt3"] == [b[0] for b in io.issues["ask_p__q"]["buttons"] if b[0] == "alt3"]
    tapped = actions(io)["4 weeks"]
    mgr.stop()
    mgr2 = Manager(clock, io, dev_only_test_entities=False)
    mgr2.retained = copy.deepcopy(mgr.retained)
    mgr2.load([data])
    mgr2.start()
    io.tap(tapped)
    assert out(mgr2, "q", "ANSWER") == "alt3" and io.issues == {}
    io.set(TRIG, "off")
    io.set(TRIG, "on")
    io.answers["ask_p__q"](io.issues["ask_p__q"]["nonce"], "alt2")
    assert out(mgr2, "q", "ANSWER") == "alt2"


# -- simulation -------------------------------------------------------------------
def test_simulation_records_questions_and_takes_answers() -> None:
    sim = SimSession(ask_plan(), {"t": [(0.0, False), (10.0, True)]}, 0, 3600)
    assert sim.run_until(20)
    assert sim.result.writes["q"] == [(10.0, "Privacy off?")]
    assert sim.rt.get_output("q", "OPEN") is True
    sim.answer("q", "Yes")
    assert sim.rt.get_output("y", "Q1") is True
    assert sim.scenario()[-1] == {"dt": 20.0, "kind": "answer", "key": "q", "value": "yes"}
    with pytest.raises(ValueError):
        sim.answer("q", "yes")  # no open question any more
    with pytest.raises(ValueError):
        sim.answer("t", "yes")
    assert "answer" in SETS


def test_scenario_answer_and_timeout_in_a_backtest() -> None:
    scenario = [{"dt": 30, "kind": "answer", "key": "q", "value": "no"}]
    res = replay(ask_plan(), {"t": [(0.0, False), (10.0, True)]}, 0, 3600, scenario=scenario)
    assert res.error is None
    assert res.series["n.Q1"][-1][1] is True
    res2 = replay(ask_plan(), {"t": [(0.0, False), (10.0, True)]}, 0, 3600)
    assert res2.series["to.Q1"][-1] == (10.0 + ask.AUTO_TIMEOUT, True)


def msg_plan(**params: Any) -> dict[str, Any]:
    data = ask_plan(channel="both", timeout_s=600, **params)
    data["blocks"].append({"id": "m", "type": "REF_IN_TEXT", "params": {"name": "q_text"}})
    data["wires"].append({"from": ["m", "OUT"], "to": ["q", "MSG"]})
    return data


def test_msg_input_replaces_the_message_at_trigger_time() -> None:
    mgr, io, clock = setup(msg_plan())
    mgr._publish("q_text", "  Raise by 0.5 K at 0-5 C outside?  ")
    io.set(TRIG, "on")
    assert io.asks()[-1][1]["message"] == "Raise by 0.5 K at 0-5 C outside?"
    assert io.issues["ask_p__q"]["message"] == "Raise by 0.5 K at 0-5 C outside?"
    nonce = io.issues["ask_p__q"]["nonce"]
    # the text changing while the question is open sends nothing new
    mgr._publish("q_text", "other text")
    assert len(io.asks()) == 2 and io.issues["ask_p__q"]["message"].startswith("Raise")
    assert io.issues["ask_p__q"]["nonce"] == nonce
    assert mgr.open_questions()["ask_p__q"]["message"].startswith("Raise")
    # the next question takes the new text
    io.set(TRIG, "off")
    io.set(TRIG, "on")
    assert io.asks()[-1][1]["message"] == "other text"


def test_empty_or_unwired_msg_uses_the_static_message() -> None:
    mgr, io, clock = setup(msg_plan())
    mgr._publish("q_text", "   ")
    io.set(TRIG, "on")
    assert io.asks()[-1][1]["message"] == "Privacy off?"
    mgr2, io2, _ = setup(ask_plan(channel="both"))  # MSG not wired
    io2.set(TRIG, "on")
    assert io2.asks()[-1][1]["message"] == "Privacy off?"


def test_msg_text_survives_a_restart() -> None:
    data = msg_plan()
    mgr, io, clock = setup(data)
    mgr._publish("q_text", "dynamic")
    io.set(TRIG, "on")
    mgr.stop()
    mgr2 = Manager(clock, io, dev_only_test_entities=False)
    mgr2.retained = copy.deepcopy(mgr.retained)
    mgr2.load([data])
    mgr2.start()
    assert mgr2.open_questions()["ask_p__q"]["message"] == "dynamic"
