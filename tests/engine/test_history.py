"""Plan revision history: what is archived, coalescing, limits and the manager hook."""

from __future__ import annotations

import copy
from typing import Any

from custom_components.yaac.engine.history import DAY, Limits, PlanHistory, plan_size

from .test_manager import ramp_plan, setup


def _plan(rev: int, pid: str = "p", **extra: Any) -> dict[str, Any]:
    return {**ramp_plan(**extra), "id": pid, "rev": rev}


def _record(h: PlanHistory, old: Any, new: Any, now: float, **kw: Any) -> bool:
    kw.setdefault("kind", "save")
    kw.setdefault("live", {"p", "q"})
    return h.record(old, new, now=now, **kw)


def test_archives_the_replaced_version_with_who_made_it() -> None:
    h = PlanHistory()
    _record(h, None, _plan(1), 100, user="Ann", user_id="a1", note="first")
    assert h.plans == {}  # a new plan has no earlier version
    assert _record(h, _plan(1), _plan(2, name="Two"), 200, user="Bob", user_id="b1")
    (entry,) = h.revisions("p")
    assert entry["rev"] == 1 and "plan" not in entry
    assert (entry["ts"], entry["user"], entry["kind"], entry["note"]) == (
        100,
        "Ann",
        "save",
        "first",
    )
    assert (entry["archived"], entry["by"], entry["change"]) == (200, "Bob", "save")
    assert entry["summary"] == {"blocks": 3, "wires": 2, "sheets": 1}
    assert entry["size"] == plan_size(_plan(1))
    assert h.revision("p", 1)["plan"]["name"] == "Ramp"  # type: ignore[index]
    assert h.revision("p", 9) is None
    assert h.head("p") == {"rev": 2, "ts": 200, "user": "Bob", "user_id": "b1", "kind": "save"}
    # unknown creator (plan saved before the history existed)
    assert _record(h, _plan(5, "q"), _plan(6, "q", name="Q"), 300)
    assert h.revisions("q")[0]["ts"] is None


def test_archived_copy_is_independent() -> None:
    h = PlanHistory()
    old = _plan(1)
    _record(h, old, _plan(2, name="x"), 1)
    old["blocks"].clear()
    assert h.revision("p", 1)["plan"]["blocks"]  # type: ignore[index]
    got = h.revision("p", 1)
    got["plan"]["blocks"].clear()  # type: ignore[index]
    assert h.revision("p", 1)["plan"]["blocks"]  # type: ignore[index]


def test_same_content_and_hand_series_are_not_archived() -> None:
    h = PlanHistory()
    assert not _record(h, _plan(1), _plan(2, enabled=True), 1)  # only rev/enabled differ
    _record(h, _plan(2), _plan(3, name="a"), 2)
    assert [e["rev"] for e in h.revisions("p")] == [2]
    # manual mode changes: only the version before the series is kept
    assert _record(h, _plan(3, name="a"), _plan(4, name="h1"), 3, kind="hand")
    assert not _record(h, _plan(4, name="h1"), _plan(5, name="h2"), 10_000, kind="hand")
    assert [e["rev"] for e in h.revisions("p")] == [3, 2]
    # live tunes: same user within the coalesce time
    lim = h.limits.coalesce
    assert _record(h, _plan(5, name="h2"), _plan(6, name="t1"), 20_000, kind="tune", user_id="u")
    assert not _record(
        h, _plan(6, name="t1"), _plan(7, name="t2"), 20_001, kind="tune", user_id="u"
    )
    assert _record(h, _plan(7, name="t2"), _plan(8, name="t3"), 20_002, kind="tune", user_id="v")
    assert _record(
        h, _plan(8, name="t3"), _plan(9, name="t4"), 20_002 + lim + 1, kind="tune", user_id="v"
    )
    assert [e["rev"] for e in h.revisions("p")] == [8, 7, 5, 3, 2]


def test_count_age_and_size_limits() -> None:
    h = PlanHistory(Limits(per_plan=5, keep_min=2, max_age=10 * DAY, max_bytes=10**9))
    for rev in range(1, 9):
        _record(h, _plan(rev, name=f"n{rev}"), _plan(rev + 1, name=f"n{rev + 1}"), rev * DAY)
    assert [e["rev"] for e in h.revisions("p")] == [8, 7, 6, 5, 4]
    # 30 days later: all are older than max_age, the newest keep_min stay
    _record(h, _plan(9, name="n9"), _plan(10, name="n10"), 40 * DAY)
    assert [e["rev"] for e in h.revisions("p")] == [9, 8]


def test_size_limit_drops_deleted_plans_first() -> None:
    one = plan_size(_plan(1))
    h = PlanHistory(Limits(max_bytes=one * 4 + one // 2))
    _record(h, _plan(1, "q"), _plan(2, "q", name="x"), 1, live={"p", "q"})
    _record(h, _plan(2, "q", name="x"), None, 2, kind="delete", live={"p"})
    assert [d["id"] for d in h.deleted({"p"})] == ["q"]
    for rev in range(1, 4):
        _record(h, _plan(rev, name=f"{rev}"), _plan(rev + 1, name=f"{rev + 1}"), 10 + rev)
    # 5 revisions > limit: the oldest one of the deleted plan goes first, although newer
    assert [e["rev"] for e in h.revisions("q")] == [2]
    assert [e["rev"] for e in h.revisions("p")] == [3, 2, 1]
    _record(h, _plan(4, name="4"), _plan(5, name="5"), 20)
    _record(h, _plan(5, name="5"), _plan(6, name="6"), 21)
    assert h.revisions("q") == [] and h.deleted({"p"}) == []
    assert [e["rev"] for e in h.revisions("p")] == [5, 4, 3, 2]
    assert h.total_bytes() <= h.limits.max_bytes


def test_deleted_plan_listing_last_rev_and_reuse() -> None:
    h = PlanHistory()
    _record(h, None, _plan(1, group="Living"), 1, user="Ann")
    _record(h, _plan(1, group="Living"), _plan(2, group="Living", name="Lamp"), 2, user="Ann")
    _record(
        h, _plan(2, group="Living", name="Lamp"), None, 3, kind="delete", user="Bob", live=set()
    )
    assert h.head("p") is None
    (d,) = h.deleted(set())
    assert (d["id"], d["name"], d["group"], d["rev"], d["revisions"]) == (
        "p",
        "Lamp",
        "Living",
        2,
        2,
    )
    assert (d["by"], d["change"], d["archived"]) == ("Bob", "delete", 3)
    assert h.last_rev("p") == 2 and h.last_rev("nope") == 0
    assert h.deleted({"p"}) == []  # restored / id used again


def test_snapshot_restore_roundtrip_and_bad_data() -> None:
    h = PlanHistory()
    _record(h, None, _plan(1), 1, user="Ann")
    _record(h, _plan(1), _plan(2, name="b"), 2)
    snap = copy.deepcopy(h.snapshot())
    h2 = PlanHistory()
    h2.restore(snap)
    assert h2.revisions("p") == h.revisions("p") and h2.head("p") == h.head("p")
    h2.restore({"plans": {"p": [{"rev": 1}, "x", {"rev": 2, "plan": {"id": "p"}}], "q": 3}})
    assert [e["rev"] for e in h2.revisions("p")] == [2]
    h2.restore(None)
    assert h2.plans == {} and h2.heads == {}


def test_stats_without_plan_data() -> None:
    h = PlanHistory()
    _record(h, _plan(1), _plan(2, name="b"), 1)
    _record(h, _plan(1, "q"), None, 2, kind="delete", live={"p"})
    st = h.stats({"p"})
    assert st["revisions"] == 2 and st["deleted_plans"] == 1
    assert st["plans"]["q"]["deleted"] and not st["plans"]["p"]["deleted"]
    assert "plan" not in str(st["plans"]["p"].keys())


# -- manager hook ---------------------------------------------------------------
def test_manager_reports_every_rev_change() -> None:
    calls: list[tuple[Any, Any, str]] = []
    mgr, _io, _clock, _ = setup(on_version=lambda o, n, k: calls.append((o, n, k)))
    mgr.save(ramp_plan())
    assert calls[-1][0] is None and calls[-1][1]["rev"] == 1
    mgr.save(ramp_plan(name="Two"), 1)
    assert (calls[-1][0]["name"], calls[-1][1]["name"], calls[-1][2]) == ("Ramp", "Two", "save")
    mgr.set_meta("p", name="Three")
    assert (calls[-1][0]["name"], calls[-1][1]["rev"], calls[-1][2]) == ("Two", 3, "meta")
    mgr.set_enabled("p", True)
    mgr.set_hand("p", "r", "OUT", on=True, value=5)
    old, new, kind = calls[-1]
    assert kind == "hand" and "hand" not in old["blocks"][1] and new["blocks"][1]["hand"]
    mgr.tune("p", "r", {"params": {"UP": 3, "DOWN": 2}}, 4)
    old, new, kind = calls[-1]
    assert kind == "tune" and old["blocks"][1]["params"]["UP"] == 2 and new["rev"] == 5
    mgr.tune("p", "i", {"params": {"entity_id": "input_number.yaac_test_x"}}, 5)  # restart
    assert calls[-1][2] == "tune" and calls[-1][1]["rev"] == 6
    n = len(calls)
    mgr.set_enabled("p", False)  # no new rev
    assert len(calls) == n
    mgr.delete("p")
    assert calls[-1][1] is None and calls[-1][0]["rev"] == 6 and calls[-1][2] == "delete"
    mgr.save(ramp_plan(), base_rev=6)
    assert mgr.get("p").data["rev"] == 7 and not mgr.get("p").data["enabled"]


def test_failing_hook_does_not_break_a_save() -> None:
    def boom(*_a: Any) -> None:
        raise RuntimeError("x")

    mgr, *_ = setup(on_version=boom)
    mgr.save(ramp_plan())
    assert mgr.save(ramp_plan(name="b"), 1).data["rev"] == 2
