# ruff: noqa: E501  (text data)
"""English block texts of the family ``ref`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "REF_OUT_REAL": {
        "title": "Page reference out (number)",
        "text": "Publishes IN under a name. Every page reference input with the same name receives the value, on any sheet and in any plan. An unwired IN publishes nothing.",
        "ports": {
            "IN": "Published value",
            "name": "Name of the reference, unique across plans",
        },
    },
    "REF_OUT_BOOL": {
        "title": "Page reference out (binary)",
        "text": "Publishes IN under a name. Every page reference input with the same name receives the value, on any sheet and in any plan. An unwired IN publishes nothing.",
        "ports": {
            "IN": "Published value",
            "name": "Name of the reference, unique across plans",
        },
    },
    "REF_IN_REAL": {
        "title": "Page reference in (number)",
        "text": "Delivers the value of the page reference output with the same name. Without a running source OUT is invalid, unless `default` is set: then OUT is that value while the source is missing or invalid (e.g. 0 for an optional offset that is added to a setpoint).",
        "ports": {
            "OUT": "Value of the reference",
            "name": "Name of the reference",
            "default": "Value while there is no valid source (empty = OUT invalid)",
        },
    },
    "REF_IN_BOOL": {
        "title": "Page reference in (binary)",
        "text": "Delivers the value of the page reference output with the same name. Without a running source OUT is invalid, unless `default` is set: then OUT is that value while the source is missing or invalid (e.g. false for a presence flag). "
        "In a plan in cycle mode a pulse that goes back before the next cycle is still seen for one cycle.",
        "ports": {
            "OUT": "Value of the reference",
            "name": "Name of the reference",
            "default": "Value while there is no valid source (empty = OUT invalid)",
        },
    },
    "REF_OUT_TEXT": {
        "title": "Message channel out (text)",
        "text": "Sends IN as a message to every message channel input with the same name, on any sheet and in any plan. Several outputs may share a name. Only changes are sent: not the value at the plan start and not an invalid value.",
        "ports": {"IN": "Message", "name": "Name of the channel"},
    },
    "REF_OUT_DATA": {
        "title": "Message channel out (data)",
        "text": "Sends IN as a message to every message channel input with the same name, on any sheet and in any plan. Several outputs may share a name. Only changes are sent: not the value at the plan start and not an invalid value.",
        "ports": {"IN": "Message", "name": "Name of the channel"},
    },
    "REF_IN_TEXT": {
        "title": "Message channel in (text)",
        "text": "Delivers the messages sent to this channel by any message channel output of the same name, on any sheet and in any plan. The mode decides what happens with messages that arrive at once or while the input is busy. Every delivered message is an event.",
        "ports": {
            "OUT": "Message delivered last",
            "name": "Name of the channel",
            "mode": "What happens with messages at once or while busy: latest, fifo, pipeline, first or last_pending",
            "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending)",
            "max_queue": "Most waiting messages (fifo, pipeline), 1–1000",
        },
    },
    "REF_IN_DATA": {
        "title": "Message channel in (data)",
        "text": "Delivers the messages sent to this channel by any message channel output of the same name, on any sheet and in any plan. The mode decides what happens with messages that arrive at once or while the input is busy. Every delivered message is an event.",
        "ports": {
            "OUT": "Message delivered last",
            "name": "Name of the channel",
            "mode": "What happens with messages at once or while busy: latest, fifo, pipeline, first or last_pending",
            "gap_s": "Busy time in seconds after each delivered message (pipeline, first, last_pending)",
            "max_queue": "Most waiting messages (fifo, pipeline), 1–1000",
        },
    },
}
