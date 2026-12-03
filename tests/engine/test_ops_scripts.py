"""Operations script: offline plan backup/restore."""

from __future__ import annotations

import importlib.util
import json
import sys
from pathlib import Path
from types import ModuleType
from typing import Any

import pytest

from custom_components.yaac.engine import backup

SCRIPTS = Path(__file__).resolve().parents[2] / "scripts"


def _load(name: str) -> ModuleType:
    spec = importlib.util.spec_from_file_location(f"ops_{name}", SCRIPTS / f"{name}.py")
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = mod  # dataclasses look the module up
    spec.loader.exec_module(mod)
    return mod


def _write(path: Path, obj: Any) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj), encoding="utf-8")
    return path


# -- plan_backup (offline) ------------------------------------------------------------
def _config(tmp_path: Path, plans: list[dict[str, Any]]) -> Path:
    config = tmp_path / "config"
    _write(
        config / ".storage" / "yaac.plans",
        backup.store_file(
            "yaac.plans", {"plans": plans, "types": [], "snippets": [], "last_good": {}}
        ),
    )
    _write(
        config / ".storage" / "yaac.plans.history",
        backup.store_file("yaac.plans.history", {"plans": {"a": [{"rev": 1}]}, "heads": {}}),
    )
    _write(config / "custom_components" / "yaac" / "manifest.json", {"version": "0.20.0"})
    (config / ".HA_VERSION").write_text("2026.12.0", encoding="utf-8")
    return config


def test_plan_backup_round_trip(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    pb = _load("plan_backup")
    config = _config(tmp_path, [{"id": "a", "rev": 2}])
    path = pb.write_bundle(config, "manual", now=1_800_000_000)
    assert path.name == "yaac-plans-20270115-080000-manual-0.20.0.json"
    bundle = json.loads(path.read_text(encoding="utf-8"))
    assert bundle["versions"] == {"yaac": "0.20.0", "ha": "2026.12.0"}
    assert bundle["counts"] == {"plans": 1, "types": 0, "revisions": 1}

    _write(config / ".storage" / "yaac.plans", backup.store_file("yaac.plans", {"plans": []}))
    restored, safety = pb.restore(config, path.name, now=1_800_000_100)
    assert restored == path and safety is not None and "pre_restore" in safety.name
    plans = json.loads((config / ".storage" / "yaac.plans").read_text(encoding="utf-8"))
    assert plans["data"]["plans"] == [{"id": "a", "rev": 2}] and plans["key"] == "yaac.plans"
    assert [b["reason"] for b in pb.list_bundles(config)] == ["pre_restore", "manual"]

    with pytest.raises(SystemExit):
        pb.main(["restore", path.name, "--config", str(config)])  # without --yes
    with pytest.raises(SystemExit, match="not found"):
        pb.restore(config, "yaac-plans-20000101-000000-manual-1.json")
    bad = _write(config / "yaac_backups" / "broken.json", {"format": "x"})
    with pytest.raises(SystemExit, match="not a YAAC plan backup"):
        pb.restore(config, str(bad))
    assert pb.main(["list", "--config", str(config)]) == 0
    assert "pre_restore" in capsys.readouterr().out
