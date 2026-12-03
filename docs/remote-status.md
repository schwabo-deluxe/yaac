# Remote status

The integration option **Remote status** (off by default) sends a small health report of the
installation to a collector, for example one run by whoever maintains the installation, so
problems show up there before anybody notices them at home. The receiving side is not part
of YAAC; any HTTPS endpoint that checks the signature described below can receive the reports.

It is part of the integration, not a plan, so it keeps working when plans are broken. Sending
never blocks the plans and never raises an error into Home Assistant; the result of the last
attempt is shown on the diagnostic sensor **Remote status** (`disabled`, `pending`, `ok`,
`error`; attributes `last_ok`, `last_error`, `last_attempt`, `last_reason`).

This page is also the complete field list of what leaves the installation (e.g. for a data processing agreement).

## What is never sent

- No entity states, attribute values or measured values (temperatures, power, switch states …).
- No presence data (persons, device trackers, zones), no location, no home coordinates.
- No plan contents (blocks, parameters, wires, comments), no logbook or event log entries.
- No IP addresses or network details of the installation beyond what the HTTPS connection
  itself reveals to the collector.
- The token and the signing secret are not part of the report body; the secret is never sent.

## Settings

| Option | Meaning |
|---|---|
| Remote status | on / off (default off) |
| Collector URL | HTTPS address the report is posted to; `http://` is rejected |
| Customer ID | identifies the installation at the collector |
| Token | sent as `Authorization: Bearer <token>` |
| Signing secret | at least 16 characters, signs every report (HMAC-SHA256) |
| Heartbeat interval | minutes between two heartbeats, default 15 (5 to 1440) |
| Update check and plan backup | default off: pending updates are reported with installed and latest version (`updates.pending`) and YAAC backs up the plans when a new update is pending (see [Updates and plan backup](update-flow.md)) |

Token and signing secret are redacted in the diagnostics download.

`versions.yaac` is in every report, so a collector can check each installation against the
YAAC version approved for it (see [Pin the YAAC version](update-flow.md#pin-the-yaac-version)).

## When a report is sent

- **Heartbeat**: once per interval; the first one about 60 s after Home Assistant has started
  (the plans settle first).
- **New error**: at once when a plan stops with an error or falls back to its last working
  version, a block turns to error, or a YAAC repair issue opens — at most one extra report per
  5 minutes. Errors that go away are reported with the next heartbeat.
- A failed send is retried twice (after 5 s and 30 s) on network errors, timeouts (15 s), HTTP
  5xx and 429. Other HTTP errors (e.g. 401, 403) are not retried. A failed attempt counts: the
  next heartbeat follows one interval later.

## Request

`POST <collector URL>` with the JSON body below (UTF-8, compact, keys sorted) and the headers

| Header | Content |
|---|---|
| `Authorization` | `Bearer <token>` |
| `Content-Type` | `application/json` |
| `X-YAAC-Customer` | customer ID |
| `X-YAAC-Timestamp` | send time, Unix epoch seconds (new for every attempt) |
| `X-YAAC-Signature` | `sha256=` + hex HMAC-SHA256 with the signing secret over `<timestamp>.<customer>.` followed by the raw body bytes |

The collector checks the signature with `engine/status.py` `verify` (constant-time compare,
maximum clock skew 300 s by default) and should reject repeated timestamps per customer.
Any 2xx answer counts as delivered.

## Report fields (schema 1)

| Field | Type | Content |
|---|---|---|
| `schema` | int | report format version, `1` |
| `customer` | string | customer ID from the options |
| `sent_at` | string | time the report was built, ISO 8601 UTC |
| `reason` | string | `heartbeat` or `error` (an extra report for a new error) |
| `interval_s` | int | heartbeat interval in seconds (the collector expects the next report within it) |
| `versions.yaac` | string | installed YAAC version |
| `versions.ha` | string | Home Assistant core version |
| `updates.count` | int | number of `update` entities in state `on` (pending updates) |
| `updates.entities` | list of strings | their entity IDs (at most 50, sorted) — names only, no versions |
| `updates.pending[]` | list | only with the option "Update check and plan backup": per pending update `entity`, `title` (at most 100 characters), `installed` and `latest` version (at most 40 characters each) |
| `plans_summary` | object | number of plans per status: `running`, `fallback`, `error`, `stopped` |
| `plans[].id` | string | plan ID |
| `plans[].name` | string | plan name as set by the user |
| `plans[].enabled` | bool | plan is enabled |
| `plans[].status` | string | `running`, `fallback`, `error` or `stopped` |
| `plans[].rev` | int | plan revision (save counter) |
| `plans[].error` | string or null | error text of a plan in `error` / `fallback` (at most 300 characters) |
| `plans[].block_errors[]` | list | blocks in error now: `block` (block ID) and `error` (text, at most 300 characters) |
| `issues` | list of strings | open YAAC repair issue IDs (`plan_<plan id>`) |
| `unavailable.count` | int | entities used by enabled plans (`entity_id` of their blocks) that are `unavailable`, `unknown` or do not exist |
| `unavailable.entities` | list of strings | their entity IDs (at most 50, sorted) — IDs only, no states |
| `events.write` | int | writes of YAAC to entities since the last delivered report (count only) |
| `events.write_failed` | int | failed writes since the last delivered report |
| `events.write_blocked` | int | writes blocked by the development guard |
| `events.block_error` | int | blocks that turned to error |
| `events.plan_error` | int | plans that stopped with an error or fell back |
| `events.complete` | bool | false when the event log dropped entries since the last report (counts are then a lower bound) |
| `backup.newest_age_s` | int or null | age in seconds of the newest Home Assistant backup (backup integration; null without it or without backups) |
| `uptime_s` | int | seconds since YAAC was set up (Home Assistant start or YAAC reload) |
| `tailscale_connected` | bool or null | Tailscale add-on state from the Supervisor: true = started, false = installed but not started, null = no Supervisor (Container/Core install) or no Tailscale add-on |

Error texts can contain entity IDs or block IDs of the plan (for example "entity
sensor.x not found"), never entity values.
