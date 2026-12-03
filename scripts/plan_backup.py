"""Plan backup / restore on the files, with Home Assistant stopped (rollback of an update).

The running integration has the actions ``yaac.backup_plans`` / ``yaac.restore_plans``; this
script is for the cases where YAAC cannot run them: a rollback to an older YAAC version (the
older version may not know the actions) or a YAAC that does not start. It works on the
configuration directory directly (on the HA host: ``/config``, e.g. in the SSH add-on after
``ha core stop``):

  python3 plan_backup.py list    --config /config
  python3 plan_backup.py backup  --config /config
  python3 plan_backup.py restore --config /config <bundle file> --yes

``restore`` first backs up the current stores (reason ``pre_restore``), then writes the stores
of the bundle into ``.storage/`` (atomic replace). Start HA afterwards (``ha core start``).
Bundle format: ``custom_components/yaac/engine/backup.py``.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
from pathlib import Path
from typing import Any

_HERE = Path(__file__).resolve().parent
if (_HERE / "backup.py").is_file():
    # copied next to the script (rollback to a YAAC version without engine/backup.py)
    sys.path.insert(0, str(_HERE))
    import backup  # type: ignore[import-not-found,no-redef]  # noqa: E402
else:
    for _p in (_HERE.parent, Path("/config")):
        if (_p / "custom_components" / "yaac" / "engine" / "backup.py").is_file():
            sys.path.insert(0, str(_p))
            break
    from custom_components.yaac.engine import backup  # type: ignore[no-redef]  # noqa: E402


def _versions(config: Path) -> dict[str, str]:
    out: dict[str, str] = {}
    manifest = config / "custom_components" / "yaac" / "manifest.json"
    if manifest.is_file():
        out["yaac"] = str(json.loads(manifest.read_text(encoding="utf-8")).get("version", ""))
    ha = config / ".HA_VERSION"
    if ha.is_file():
        out["ha"] = ha.read_text(encoding="utf-8").strip()
    return {k: v for k, v in out.items() if v}


def read_stores(config: Path) -> dict[str, dict[str, Any]]:
    stores = {}
    for key in backup.STORE_KEYS:
        path = config / ".storage" / key
        if path.is_file():
            stores[key] = json.loads(path.read_text(encoding="utf-8"))
    if backup.STORE_PLANS not in stores:
        raise SystemExit(f"{config / '.storage' / backup.STORE_PLANS} not found")
    return stores


def write_bundle(config: Path, reason: str, now: float | None = None) -> Path:
    now = time.time() if now is None else now
    versions = _versions(config)
    bundle = backup.make_bundle(
        stores=read_stores(config), created=now, reason=reason, versions=versions
    )
    folder = config / backup.BACKUP_DIR
    folder.mkdir(parents=True, exist_ok=True)
    name = backup.bundle_name(now, bundle["reason"], versions.get("yaac", "unknown"))
    path = folder / backup.unique_name(name, (p.name for p in folder.iterdir()))
    _atomic(path, json.dumps(bundle, ensure_ascii=False, indent=1))
    for old in backup.prune(p.name for p in folder.iterdir()):
        (folder / old).unlink(missing_ok=True)
    return path


def _atomic(path: Path, text: str) -> None:
    tmp = path.with_name(f".{path.name}.tmp")
    tmp.write_text(text, encoding="utf-8")
    os.replace(tmp, path)


def resolve(config: Path, name: str) -> Path:
    path = Path(name)
    if not path.is_file():
        path = config / backup.BACKUP_DIR / name
    if not path.is_file():
        raise SystemExit(f"backup {name} not found")
    return path


def restore(config: Path, name: str, now: float | None = None) -> tuple[Path, Path | None]:
    """Write the stores of a bundle into ``.storage``; (bundle, safety backup or None)."""
    path = resolve(config, name)
    bundle = json.loads(path.read_text(encoding="utf-8"))
    problems = backup.check_bundle(bundle)
    if problems:
        raise SystemExit(f"{path.name}: " + "; ".join(problems))
    safety = None
    if (config / ".storage" / backup.STORE_PLANS).is_file():
        safety = write_bundle(config, "pre_restore", now)
    for key, store in bundle["stores"].items():
        _atomic(config / ".storage" / key, json.dumps(store, ensure_ascii=False, indent=2))
    return path, safety


def list_bundles(config: Path) -> list[dict[str, Any]]:
    folder = config / backup.BACKUP_DIR
    out = []
    if folder.is_dir():
        for p in sorted(folder.iterdir(), key=lambda p: backup.bundle_key(p.name), reverse=True):
            if backup.is_bundle_name(p.name):
                raw = json.loads(p.read_text(encoding="utf-8"))
                out.append(
                    {
                        "file": p.name,
                        "created": raw.get("created"),
                        "reason": raw.get("reason"),
                        "versions": raw.get("versions"),
                        "counts": raw.get("counts"),
                    }
                )
    return out


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    ap.add_argument("command", choices=("list", "backup", "restore"))
    ap.add_argument("file", nargs="?", help="bundle to restore (name in yaac_backups or a path)")
    ap.add_argument("--config", type=Path, default=Path("/config"))
    ap.add_argument("--yes", action="store_true", help="restore: HA is stopped, go ahead")
    args = ap.parse_args(argv)
    if args.command == "list":
        for b in list_bundles(args.config):
            print(f"{b['file']}  {b['reason']}  {b['versions']}  {b['counts']}")
        return 0
    if args.command == "backup":
        print(write_bundle(args.config, "manual"))
        return 0
    if not args.file:
        ap.error("restore needs the bundle file")
    if not args.yes:
        ap.error("stop Home Assistant first (ha core stop), then repeat with --yes")
    path, safety = restore(args.config, args.file)
    print(f"restored {path.name}; previous state saved as {safety.name if safety else '-'}")
    print("start Home Assistant again (ha core start)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
