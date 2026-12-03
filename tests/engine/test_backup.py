"""Plan backup bundle: format, check, names, pruning."""

from __future__ import annotations

import json
from typing import Any

from custom_components.yaac.engine import backup

NOW = 1_800_000_000.0  # 2027-01-15T08:00:00Z


def _stores() -> dict[str, dict[str, Any]]:
    plans = {
        "plans": [{"id": "a"}, {"id": "b"}],
        "types": [{"id": "t"}],
        "snippets": [],
        "last_good": {},
    }
    history = {"plans": {"a": [{"rev": 1}, {"rev": 2}], "b": [{"rev": 1}]}, "heads": {}}
    return {
        backup.STORE_PLANS: backup.store_file(backup.STORE_PLANS, plans),
        backup.STORE_HISTORY: backup.store_file(backup.STORE_HISTORY, history),
    }


def _bundle(reason: str = "manual") -> dict[str, Any]:
    return backup.make_bundle(stores=_stores(), created=NOW, reason=reason, versions={})


def test_bundle_round_trip() -> None:
    bundle = backup.make_bundle(
        stores=_stores(),
        created=NOW,
        reason="update",
        versions={"yaac": "0.20.0", "ha": "2026.12.0"},
        pending=[("update.yaac_update", "0.21.0")],
    )
    assert bundle["created"] == "2027-01-15T08:00:00Z"
    assert bundle["counts"] == {"plans": 2, "types": 1, "revisions": 3}
    assert bundle["pending"] == [["update.yaac_update", "0.21.0"]]
    assert backup.check_bundle(json.loads(json.dumps(bundle))) == []
    store = bundle["stores"][backup.STORE_PLANS]
    assert {k: store[k] for k in ("version", "minor_version", "key")} == {
        "version": 1,
        "minor_version": 1,
        "key": "yaac.plans",
    }
    assert _bundle("odd")["reason"] == "manual"


def test_check_bundle_problems() -> None:
    good = _bundle()
    assert backup.check_bundle([]) == ["not a JSON object"]
    assert "not a YAAC plan backup" in backup.check_bundle({**good, "format": "x"})
    assert backup.check_bundle({**good, "format_version": 2}) == ["unknown format version 2"]
    hist = good["stores"][backup.STORE_HISTORY]
    assert backup.check_bundle({**good, "stores": {backup.STORE_HISTORY: hist}}) == [
        "store yaac.plans missing"
    ]
    extra = {**good, "stores": {**good["stores"], "core.config": {}}}
    assert backup.check_bundle(extra) == ["unexpected store core.config"]
    wrong = {**good["stores"][backup.STORE_PLANS], "key": "x"}
    assert backup.check_bundle({**good, "stores": {backup.STORE_PLANS: wrong}}) == [
        "store yaac.plans is not a store file"
    ]


def test_names_and_prune() -> None:
    name = backup.bundle_name(NOW, "update", "0.21.0")
    assert name == "yaac-plans-20270115-080000-update-0.21.0.json"
    assert backup.is_bundle_name(name)
    assert not backup.is_bundle_name("../" + name)
    assert not backup.is_bundle_name("notes.txt")
    assert backup.bundle_name(NOW, "manual", "") == "yaac-plans-20270115-080000-manual-unknown.json"
    names = [backup.bundle_name(NOW + i, "manual", "1") for i in range(5)] + ["notes.txt"]
    assert backup.prune(names, keep=3) == names[:2]
    assert backup.prune(names[:2], keep=3) == []
    assert backup.unique_name("a.json", ["b.json"]) == "a.json"
    assert backup.unique_name("a.json", ["a.json", "a-2.json"]) == "a-3.json"
    second = backup.unique_name(name, [name])
    assert backup.is_bundle_name(second)
    assert sorted([second, name], key=backup.bundle_key) == [name, second]


def test_pending_keys() -> None:
    details = [{"entity": "update.a", "latest": "2"}, {"entity": "update.b", "latest": None}, {}]
    assert backup.pending_keys(details) == {("update.a", "2"), ("update.b", "")}
