# Updates and plan backup

How to update YAAC and Home Assistant without breaking the plans: how plans are backed up and
restored, and how to roll back to an older YAAC version. The remote status
([Remote status](remote-status.md)) can report the installed versions and pending updates.

## Building blocks

| Part | Where | What it does |
|---|---|---|
| Option **Update check and plan backup** | remote status options page (off by default) | reports pending updates with versions (`updates.pending`) and backs up the plans as soon as a new update is pending |
| Actions `yaac.backup_plans` / `yaac.restore_plans` | Home Assistant (always available, admin) | manual backup; restore of a backup file |
| `scripts/plan_backup.py` | Home Assistant host, HA stopped | backup/restore on the files, for a rollback to an older YAAC version |
| `scripts/deploy.ps1 -HaHost` | development PC | deploys a development build to another host, e.g. one reached over Tailscale |

## Plan backup

A backup is one JSON file in `<config>/yaac_backups/`
(`yaac-plans-<UTC time>-<reason>-<YAAC version>.json`, reason `manual`, `update` or
`pre_restore`). It holds the YAAC stores `yaac.plans` (plans, block types, snippets, last
working versions) and `yaac.plans.history` (revision history, deleted plans) in Home
Assistant's store file format, plus the versions and the pending updates at that time. Retained
block states and the event log are not included. The newest 20 files are kept.

- **Automatic** (option on): when an `update` entity turns on or names a newer version, YAAC
  waits 30 s (several updates often show up together) and writes one backup per new pending
  version. After a restart the newest automatic backup tells which updates are covered already.
- **Manual**: action `yaac.backup_plans` (Developer tools → Actions); the response names the
  file and the counts.
- Home Assistant's own backups include `yaac_backups/` (it lies in the config folder).

### Restore with YAAC running (same or newer YAAC)

Action `yaac.restore_plans` with `file: yaac-plans-….json`. YAAC backs up the current state
first (`pre_restore`), unloads, writes the stores of the file and starts again. Plans come back
in the state of the file (enabled plans run again).

### Rollback to an older YAAC version

Plan formats are migrated one way: an older YAAC may not read plans a newer one saved. Restore
the backup made before the update together with the old version:

1. HACS → YAAC → Redownload → pick the previous version (do not restart yet).
2. In the SSH add-on: `ha core stop`.
3. The script is not part of the integration: copy it and the bundle format module to the
   host (`scp scripts/plan_backup.py custom_components/yaac/engine/backup.py <host>:/tmp/`;
   the older YAAC may not have `engine/backup.py`), then
   `python3 /tmp/plan_backup.py list --config /config`.
4. `python3 /tmp/plan_backup.py restore --config /config <file> --yes`
   (writes a `pre_restore` backup of the current state first).
5. `ha core start`, check the plans in the YAAC panel.

## Update procedure

1. **Read the release notes** (YAAC CHANGELOG, HA release blog: breaking changes and
   deprecations of the integrations your plans use).
2. **Backup**: with the option on, the backup exists already (`yaac_backups/…-update-…`);
   otherwise run `yaac.backup_plans` before updating. Make sure a Home Assistant backup is
   recent.
3. **Update** through HACS / the HA update entity, restart, then check the plans, the event log
   and the repair issues.
4. **Problem**: roll back (see above).

## Pin the YAAC version

Installations looked after for someone else should run a version that was tested, not whatever
HACS offers as latest. YAAC never updates itself; an update only happens when somebody installs
it. To keep it that way:

1. **No automatic install:** no automation, blueprint or add-on may call `update.install` on the
   YAAC update entity (`update.yaac_update` or similar, created by HACS) or install all pending
   updates. Check Settings → Automations for `update.install`.
2. **Install a specific release:** HACS → YAAC → ⋮ → **Redownload** → choose the release
   (e.g. `0.21.0`, no beta) instead of the newest → restart Home Assistant. The same dialog rolls back
   to an older release (restore the plans of that version as described above if needed).
3. **Skip** an offered version on the update entity (Settings → Updates → YAAC → **Skip**) so
   the update badge does not invite anybody to install it; the next newer release shows up again.
4. **Check what runs:** the remote status reports the installed version as `versions.yaac` in
   every report and, with **Update check and plan backup**, the pending YAAC update as
   `updates.pending[]` (`installed`, `latest`). A collector can compare `versions.yaac` with the
   version approved for that installation and raise an alarm on any difference (newer =
   installed without approval, older = update due).

The same applies to Home Assistant itself: on Home Assistant OS, Core and Supervisor updates are
installed by hand unless an automation does it; pin a tested Shelly firmware too (see
[shelly/README.md](../shelly/README.md)).

## Tailscale state

The remote status report carries `tailscale_connected`: true when the Tailscale add-on is
started, false when it is installed but not started, null without the Supervisor or without
the add-on. `.\scripts\deploy.ps1 -HaHost <machine>.<tailnet>.ts.net` (or the 100.x address)
deploys a development build to such a host; SSH user, port, key and config folder still come
from `.env`, the Python-change marker is kept per host (`.deploy-pyhash-<host>`).
