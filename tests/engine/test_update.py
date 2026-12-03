"""Update flow helpers: version order, pending updates, report fields, Tailscale state."""

from __future__ import annotations

from typing import Any

from custom_components.yaac.engine import status, update


def test_version_order() -> None:
    assert update.newer("0.10.0", "0.9.0")
    assert update.newer("2026.12.0", "2026.11.3")
    assert update.newer("2026.12.0", "2026.12.0b1")  # release after its beta
    assert update.newer("2026.12.0b2", "2026.12.0b1")
    assert update.newer("v1.2.1", "1.2")
    assert not update.newer("1.0", "1.0.0")
    assert not update.newer("0.9.0", "0.10.0")
    assert not update.newer("unknown", "1.0")
    assert not update.newer(None, "1.0")


def test_pending_releases() -> None:
    got = update.pending(
        {"yaac": "0.20.0", "ha": "2026.12.0"}, {"yaac": "0.21.0", "ha": "2026.12.0"}
    )
    assert got == [update.Pending("yaac", "0.20.0", "0.21.0")]
    assert update.pending({"yaac": "0.21.0"}, {"yaac": "0.21.0", "ha": "2026.12.0"}) == []


def test_update_details_only_on_and_no_other_attributes() -> None:
    entities = [
        {
            "entity_id": "update.yaac_update",
            "state": "on",
            "attributes": {
                "title": "YAAC",
                "installed_version": "0.20.0",
                "latest_version": "0.21.0",
                "release_url": "https://example/x",
                "entity_picture": "/x.png",
            },
        },
        {"entity_id": "update.core", "state": "off", "attributes": {"latest_version": "1"}},
        {"entity_id": "update.addon", "state": "on", "attributes": {"friendly_name": "A" * 300}},
    ]
    got = update.update_details(entities)
    assert got == [
        {
            "entity": "update.addon",
            "title": "A" * update.MAX_TITLE,
            "installed": None,
            "latest": None,
        },
        {
            "entity": "update.yaac_update",
            "title": "YAAC",
            "installed": "0.20.0",
            "latest": "0.21.0",
        },
    ]


def _build(details: list[dict[str, Any]] | None) -> dict[str, Any]:
    return status.build_report(
        customer="c1",
        now=1_800_000_000,
        reason="heartbeat",
        interval_s=900,
        yaac_version="0.20.0",
        ha_version="2026.12.0",
        updates=["update.yaac_update"],
        plans=[],
        issues=[],
        unavailable=[],
        events={},
        backup_age_s=None,
        uptime_s=5,
        tailscale_connected=True,
        update_details=details,
    )


def test_report_pending_only_with_details() -> None:
    plain = _build(None)
    assert plain["updates"] == {"count": 1, "entities": ["update.yaac_update"]}
    assert plain["tailscale_connected"] is True
    row = {
        "entity": "update.yaac_update",
        "title": "YAAC",
        "installed": "0.20.0",
        "latest": "0.21.0",
    }
    report = _build([row])
    assert report["updates"]["pending"] == [row]
    assert update.pending_from_report(report) == [
        update.Pending("update.yaac_update", "0.20.0", "0.21.0", "update_entity")
    ]
    assert update.versions_from_report(report) == {"yaac": "0.20.0", "ha": "2026.12.0"}
    assert update.pending_from_report(plain) == []


def test_tailscale_state() -> None:
    assert update.tailscale_state(None) is None
    assert update.tailscale_state([{"slug": "core_ssh", "state": "started"}]) is None
    assert update.tailscale_state([{"slug": "a0d7b954_tailscale", "state": "started"}]) is True
    assert update.tailscale_state([{"slug": "a0d7b954_tailscale", "state": "stopped"}]) is False
    assert update.tailscale_state([{"slug": "x", "name": "Tailscale", "state": "error"}]) is False
