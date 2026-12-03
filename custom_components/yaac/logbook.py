"""HA logbook: YAAC writes are shown as caused by their plan.

``HassIO.write`` fires ``yaac_write`` and calls the service in the same context, so the
logbook lists the write and marks the state change of the target as triggered by it.
"""

from __future__ import annotations

import json
from collections.abc import Callable
from typing import Any

from homeassistant.core import Event, HomeAssistant, callback

from .const import DOMAIN
from .ha_io import EVENT_WRITE

#: logbook texts (HA has no translation category for them): message and trigger names
TEXTS: dict[str, dict[str, str]] = {
    "en": {
        "message": 'plan "{plan}" wrote {value} to {target} ({trigger})',
        "entity": "{id} changed",
        "timer": "timer {id}",
        "cycle": "cycle",
        "start": "plan start",
        "hand": "manual mode",
        "force": "force",
        "tune": "online change",
        "ref": "reference {id}",
        "sheet": "sheet {id} switched on",
        "sheet_off": "sheet {id} switched off",
        "forecast": "forecast {id}",
        "net": "answer to {id}",
        "net_in": "message to {id}",
        "poll": "poll of {id}",
        "ask": "answer to question {id}",
        "": "unknown trigger",
        "on": "on",
        "off": "off",
    },
    "de": {
        "message": "Plan „{plan}“ schrieb {value} nach {target} ({trigger})",
        "entity": "{id} geändert",
        "timer": "Timer {id}",
        "cycle": "Zyklus",
        "start": "Planstart",
        "hand": "Handbetrieb",
        "force": "Forcen",
        "tune": "Online-Änderung",
        "ref": "Referenz {id}",
        "sheet": "Blatt {id} eingeschaltet",
        "sheet_off": "Blatt {id} ausgeschaltet",
        "forecast": "Prognose {id}",
        "net": "Antwort an {id}",
        "net_in": "Nachricht an {id}",
        "poll": "Abfrage von {id}",
        "ask": "Antwort auf Frage {id}",
        "": "unbekannter Auslöser",
        "on": "an",
        "off": "aus",
    },
}


def _texts(hass: HomeAssistant) -> dict[str, str]:
    lang = (hass.config.language or "en").split("-")[0].lower()
    return TEXTS.get(lang, TEXTS["en"])


def trigger_text(texts: dict[str, str], trigger: str) -> str:
    kind, _, ident = str(trigger or "").partition(":")
    template = texts.get(kind)
    return trigger if template is None else template.format(id=ident)


def _value(texts: dict[str, str], value: Any) -> str:
    if isinstance(value, bool):
        return texts["on" if value else "off"]
    if isinstance(value, dict | list):  # OUT_DATA: compact JSON, shortened
        text = json.dumps(value, ensure_ascii=False, separators=(", ", ": "))
        return text if len(text) <= 120 else text[:119] + "…"
    return str(value)


@callback
def async_describe_events(
    hass: HomeAssistant,
    async_describe_event: Callable[[str, str, Callable[[Event], dict[str, str]]], None],
) -> None:
    @callback
    def describe(event: Event) -> dict[str, str]:
        texts = _texts(hass)
        data = event.data
        return {
            "name": "YAAC",
            "message": texts["message"].format(
                plan=data.get("plan") or data.get("plan_id", "?"),
                value=_value(texts, data.get("value")),
                target=data.get("target", "?"),
                trigger=trigger_text(texts, str(data.get("trigger", ""))),
            ),
        }

    async_describe_event(DOMAIN, EVENT_WRITE, describe)
