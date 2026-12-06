# ruff: noqa: E501  (text data)
"""German (secondary language) block descriptions; same keys as ``descriptions.py``.

The texts per block type live in ``blocks/texts/de_<family>.py``.
A test checks that both languages describe every registered type and every port/param.
"""

from __future__ import annotations

from . import texts

COMMON_PORTS: dict[str, str] = {
    "IN": "Eingang",
    "IN1": "Eingang 1",
    "IN2": "Eingang 2",
    "IN3": "Eingang 3",
    "IN4": "Eingang 4",
    "IN5": "Eingang 5",
    "IN6": "Eingang 6",
    "IN7": "Eingang 7",
    "IN8": "Eingang 8",
    "OUT": "Ergebnis",
    "Q": "Ausgang",
    "ET": "Abgelaufene Zeit in Sekunden",
    "PT": "Zeitvorgabe in Sekunden",
    "entity_id": "Home-Assistant-Entität",
    "attribute": "Attribut statt Zustand lesen (leer = Zustand); Name.N = Element N eines Listen-Attributs, z. B. hs_color.0 = Farbton",
    "match": "Nur IN_BOOL: 1, wenn der Text gleich ist (z. B. heat), sonst 0; leer = normal",
    "service": "Dienst zum Schreiben, z. B. `light.turn_on` (leer = passend zur Domäne)",
    "fallback": "Wert, der geschrieben wird, wenn der Eingang ungültig wird (leer = letzten Wert halten)",
    "on_stop": "Wert, der geschrieben wird, wenn der Plan stoppt: deaktiviert, durch einen Fehler ohne letzte funktionierende Version gestoppt, gelöscht, Blatt ausgeschaltet, Home-Assistant-Herunterfahren oder Entladen (leer = der Ausgang behält seinen Zustand). Speichern oder Neustart eines laufenden Plans schreibt ihn nicht. Für Relais und Heizungen setzen, bei Jalousien leer lassen",
    "fallback_after_s": "Sekunden, die der Eingang ungültig sein muss, bevor `fallback` geschrieben wird (0 = sofort, aber nie vor dem ersten gültigen Wert). Mit einer Zeit wird der Fallback auch geschrieben, wenn der Eingang ab dem Planstart ungültig ist, und kurze Aussetzer schalten nicht",
    "verify_s": "Sekunden nach einem Schreiben, nach denen die Entität zurückgelesen wird (0 = aus). Zeigt sie den Wert nicht (Zahlen innerhalb der Schrittweite der Entität, Jalousieposition und Lichthelligkeit innerhalb 5 %), wird der Wert noch einmal geschrieben; weicht sie weiter ab, gibt es einen Ereignislog-Eintrag und ein Reparatur-Issue, die verschwinden, wenn die Entität wieder folgt",
    "repeat_s": "Solange SAFE wahr ist: den Wert alle so viele Sekunden erneut senden (mindestens 10; 0 = aus), außer die Entität zeigt ihn schon",
    "step_s": "Rechenschritt in Sekunden (mindestens 0,01), solange sich der Ausgang bewegt "
    "(leer = automatisch: PT1 T/50, Rampe 1/100 der Restzeit, 1–60 s)",
}

DESCRIPTIONS, CFG_TEXTS = texts.load("de")
