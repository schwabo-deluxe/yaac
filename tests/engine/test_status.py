"""Remote status: report building, error diff, schedule (FakeClock) and signature."""

from __future__ import annotations

import json
from typing import Any

from custom_components.yaac.engine import status as st
from custom_components.yaac.engine.clock import FakeClock
from custom_components.yaac.engine.eventlog import EventLog

T0 = 1_764_000_000.0  # 2025-11-24T16:00:00Z


def _report(**kw: Any) -> dict[str, Any]:
    args: dict[str, Any] = {
        "customer": "c42",
        "now": T0,
        "reason": "heartbeat",
        "interval_s": 900,
        "yaac_version": "0.21.0",
        "ha_version": "2026.10.4",
        "updates": ["update.b", "update.a"],
        "plans": [
            st.PlanInfo("z", "Zeta", True, "running", 3),
            st.PlanInfo("a", "Alpha", True, "error", 7, "boom", {"b2": "x", "b1": "y"}),
            st.PlanInfo("m", "Mu", False, "stopped"),
        ],
        "issues": ["plan_a"],
        "unavailable": ["sensor.b", "sensor.a", "sensor.a"],
        "events": {"write": 4, "write_failed": 1, "complete": True},
        "backup_age_s": 3600.7,
        "uptime_s": 120.2,
    }
    args.update(kw)
    return st.build_report(**args)


def test_report_fields_and_stable_order() -> None:
    r = _report()
    assert r["schema"] == st.SCHEMA == 1
    assert r["sent_at"] == "2025-11-24T16:00:00Z"
    assert r["versions"] == {"yaac": "0.21.0", "ha": "2026.10.4"}
    assert r["updates"] == {"count": 2, "entities": ["update.a", "update.b"]}
    assert [p["id"] for p in r["plans"]] == ["a", "m", "z"]
    assert r["plans"][0]["block_errors"] == [
        {"block": "b1", "error": "y"},
        {"block": "b2", "error": "x"},
    ]
    assert r["plans_summary"] == {"running": 1, "fallback": 0, "error": 1, "stopped": 1}
    assert r["unavailable"] == {"count": 2, "entities": ["sensor.a", "sensor.b"]}
    assert r["events"] == {
        "write": 4,
        "write_failed": 1,
        "write_blocked": 0,
        "block_error": 0,
        "plan_error": 0,
        "complete": True,
    }
    assert r["backup"] == {"newest_age_s": 3600}
    assert r["uptime_s"] == 120 and r["tailscale_connected"] is None
    assert _report(backup_age_s=None)["backup"] == {"newest_age_s": None}
    # same inputs in another order: same body
    shuffled = _report(
        updates=["update.a", "update.b"],
        unavailable=["sensor.a", "sensor.b"],
        plans=[
            st.PlanInfo("m", "Mu", False, "stopped"),
            st.PlanInfo("a", "Alpha", True, "error", 7, "boom", {"b1": "y", "b2": "x"}),
            st.PlanInfo("z", "Zeta", True, "running", 3),
        ],
    )
    assert st.encode(shuffled) == st.encode(r)
    assert json.loads(st.encode(r)) == r


def test_report_names_the_plan_origin() -> None:
    r = _report(
        plans=[
            st.PlanInfo("a", "A", True, "running", 2, origin={"template": "base_fbh_t2", "rev": 3}),
            st.PlanInfo("b", "B", True, "running", 1),
            st.PlanInfo("c", "C", True, "running", 1, origin={"template": "", "rev": 3}),
        ]
    )
    by_id = {p["id"]: p for p in r["plans"]}
    assert by_id["a"]["origin"] == {"template": "base_fbh_t2", "rev": 3}
    assert "origin" not in by_id["b"] and "origin" not in by_id["c"]


def test_report_limits_ids_and_texts() -> None:
    r = _report(
        unavailable=[f"sensor.s{i:03}" for i in range(80)],
        plans=[st.PlanInfo("a", "A", True, "error", 1, "e" * 1000)],
    )
    assert r["unavailable"]["count"] == 80 and len(r["unavailable"]["entities"]) == st.MAX_IDS
    assert len(r["plans"][0]["error"]) == st.MAX_TEXT


def test_no_entity_values_in_the_report() -> None:
    body = st.encode(_report()).decode()
    for word in ("state", "value", "attributes", "person.", "device_tracker"):
        assert word not in body


def test_plan_entities() -> None:
    blocks = [
        ("IN_REAL", {"entity_id": "sensor.t"}),
        ("OUT_BOOL", {"entity_id": " switch.x "}),
        ("OUT_DATA", {"entity_id": "", "service": "notify.x"}),
        ("CONST", {"value": 3}),
    ]
    assert st.plan_entities(blocks) == {"sensor.t", "switch.x"}


def test_count_events_since_last_report() -> None:
    clock = FakeClock()
    log = EventLog(clock.wall, maxlen=5)
    log.add("write")
    log.add("write_failed")
    log.add("plan", text="error")
    log.add("plan", text="started")
    counts, last = st.count_events(log.entries, 0)
    assert last == 4
    assert counts["write"] == 1 and counts["write_failed"] == 1 and counts["plan_error"] == 1
    assert counts["complete"] is True
    counts, last2 = st.count_events(log.entries, last)
    assert last2 == 4 and counts["write"] == 0 and counts["complete"] is True
    for _ in range(7):
        log.add("block_error")  # the buffer drops seq 5 and 6
    counts, last3 = st.count_events(log.entries, last)
    assert last3 == 11 and counts["block_error"] == 5 and counts["complete"] is False


def test_error_keys_and_diff() -> None:
    r = _report(
        plans=[
            st.PlanInfo("a", "A", True, "error", error="x"),
            st.PlanInfo("f", "F", True, "fallback"),
            st.PlanInfo("r", "R", True, "running", block_errors={"n1": "timeout"}),
        ]
    )
    keys = st.error_keys(r)
    assert keys == {"plan:a:error", "plan:f:fallback", "block:r:n1", "issue:plan_a"}
    assert st.new_errors(keys, keys) == frozenset()
    assert st.new_errors(keys | {"block:r:n2"}, keys) == {"block:r:n2"}
    assert st.new_errors(set(), keys) == frozenset()  # errors gone: no extra report


# -- schedule -----------------------------------------------------------------
class _Sender:
    def __init__(self, sched_keys: set[str]) -> None:
        self.keys = sched_keys
        self.sent: list[tuple[float, str]] = []
        self.ok = True
        self.sched: st.ReportScheduler | None = None
        self.clock = FakeClock()

    def send(self, reason: str) -> None:
        assert self.sched is not None
        self.sent.append((self.clock.now(), reason))
        self.sched.done(set(self.keys), self.ok)


def _sched(interval: float = 900.0) -> _Sender:
    s = _Sender(set())
    s.sched = st.ReportScheduler(s.clock, interval, lambda: set(s.keys), s.send)
    s.sched.start()
    return s


def test_heartbeat_every_interval() -> None:
    s = _sched()
    assert s.sched is not None
    s.keys.add("plan:a:error")
    s.sched.poke()  # nothing before the first delay, plans settle first
    s.clock.advance(st.FIRST_DELAY - 1)
    assert s.sent == []
    s.keys.clear()
    s.clock.advance(1)
    assert s.sent == [(60.0, "heartbeat")]
    s.clock.advance(3 * 900)
    assert s.sent == [
        (60.0, "heartbeat"),
        (960.0, "heartbeat"),
        (1860.0, "heartbeat"),
        (2760.0, "heartbeat"),
    ]


def test_new_error_at_once_rate_limited() -> None:
    s = _sched()
    assert s.sched is not None
    s.clock.advance(60)
    s.clock.advance(10)
    s.keys.add("plan:a:error")
    s.sched.poke()
    assert s.sent[-1] == (70.0, "error")
    s.sched.poke()  # same error: nothing new
    assert len(s.sent) == 2
    s.clock.advance(20)
    s.keys.add("block:b:x")
    s.sched.poke()  # within MIN_GAP: waits until 70 + 300
    assert len(s.sent) == 2
    s.clock.advance(279)
    assert len(s.sent) == 2
    s.clock.advance(1)
    assert s.sent[-1] == (370.0, "error")
    # an error that went away and the heartbeat resumes its interval from the last report
    s.keys.clear()
    s.sched.poke()
    assert len(s.sent) == 3
    s.clock.advance(900)
    assert s.sent[-1] == (1270.0, "heartbeat")


def test_failed_error_report_is_retried_after_the_gap() -> None:
    s = _sched()
    assert s.sched is not None
    s.clock.advance(60)
    s.ok = False
    s.keys.add("plan:a:error")
    s.sched.poke()
    assert s.sent[-1] == (60.0, "error")
    n = len(s.sent)
    s.clock.advance(299)
    assert len(s.sent) == n
    s.ok = True
    s.clock.advance(1)
    assert s.sent[-1][1] == "error" and len(s.sent) == n + 1
    assert s.sched.known == {"plan:a:error"}


def test_no_send_while_busy_and_after_stop() -> None:
    clock = FakeClock()
    sent: list[str] = []
    sched = st.ReportScheduler(clock, 900, lambda: {"plan:a:error"}, sent.append)
    sched.start(0)
    clock.advance(0)
    assert sent == ["heartbeat"] and sched.busy
    sched.poke()
    clock.advance(2000)
    assert sent == ["heartbeat"]  # still busy
    sched.done({"plan:a:error"}, True)
    assert sent == ["heartbeat", "heartbeat"]  # the interval passed meanwhile
    sched.stop()
    sched.done(set(), True)
    clock.advance(5000)
    assert sent == ["heartbeat", "heartbeat"]


# -- signature ----------------------------------------------------------------
def test_sign_and_verify() -> None:
    body = st.encode(_report())
    h = st.headers("tok", "s3cret", "c42", body, T0)
    assert h["Authorization"] == "Bearer tok"
    assert h["Content-Type"] == "application/json"
    assert h[st.HEADER_CUSTOMER] == "c42"
    assert h[st.HEADER_TIMESTAMP] == str(int(T0))
    assert h[st.HEADER_SIGNATURE].startswith("sha256=") and len(h[st.HEADER_SIGNATURE]) == 71
    assert st.verify("s3cret", body, h, T0 + 10) is None
    lower = {k.lower(): v for k, v in h.items()}
    assert st.verify("s3cret", body, lower, T0) is None  # header names are case-insensitive
    assert st.verify("wrong", body, h, T0) == "signature"
    assert st.verify("s3cret", body + b" ", h, T0) == "signature"
    assert st.verify("s3cret", body, {**h, st.HEADER_CUSTOMER: "c43"}, T0) == "signature"
    assert st.verify("s3cret", body, h, T0 + st.MAX_SKEW + 1) == "skew"
    assert st.verify("s3cret", body, h, T0 - 1000, max_skew=2000) is None
    assert st.verify("s3cret", body, {**h, st.HEADER_TIMESTAMP: "x"}, T0) == "timestamp"
    assert st.verify("s3cret", body, {"Authorization": "Bearer tok"}, T0) == "missing"
