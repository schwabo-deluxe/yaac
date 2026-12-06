# ruff: noqa: E501  (text data)
"""Dokumentation der Hausmodus-Bausteine (Deutsch); Englisch in ``en_house``. Format: siehe ``docs``."""

from __future__ import annotations

from typing import Any

DOCS: dict[str, dict[str, Any]] = {
    "HOUSE_MODE": {
        "description": "HOUSE_MODE ist die eine Stelle, die weiß, was im Haus los ist: zu Hause, abwesend, schlafen, Urlaub, Gäste oder ein eigener Modus. Es ist ein Zustand des Hauses, kein Befehl. Die Räume entscheiden selbst, was ein Modus für sie bedeutet. Es gibt genau einen HOUSE_MODE je Installation (ein zweiter ist ein Reparatur-Hinweis).",
        "function": [
            {
                "title": "Modi und Klassen",
                "text": "Der Parameter `modes` ist eine Liste aus `{id, class}`. Die Klasse ist `present`, `away`, `sleep` oder `vacation`; ein Modus kann `label_en`, `label_de`, `icon`, `guests` (Gäste sind da, niemand zu Hause zählt nicht als abwesend) und `manual_only` (wird nie von der Automatik gewählt) haben. Die Standardliste ist present, away, sleep, vacation und guests (Klasse present, Flag guests). Bis zu 12 eigene Modi sind möglich, z. B. `homeoffice` oder `party` mit der Klasse `present`. Ein Raum oder Baustein, der einen eigenen Modus nicht kennt, folgt seiner **Klasse**, so muss nicht jeder Raum angefasst werden. Jede Klasse braucht mindestens einen Modus.",
            },
            {
                "title": "Vorrang der Quellen",
                "text": "Höchste zuerst:\n\n1. `EN` aus: eingefroren, der Modus bleibt wie er ist.\n2. **Manuell**: die Auswahl in Home Assistant, `SET`, `GO_AWAY`, `GOOD_NIGHT`.\n3. **Kalender** (`CAL`) und feste **Zeiträume** (`periods`); der Kalender gewinnt gegen einen Zeitraum.\n4. **Automatik**: Urlaub (abwesend seit `vacation_after_h`), abwesend (`HOME` false seit `t_away_min`), Schlafen (`ASLEEP` oder `sleep_program`, nur solange jemand zu Hause ist), anwesend.",
            },
            {
                "title": "Manueller Modus",
                "text": "`SET` nimmt eine Modus-id oder Bezeichnung; ein geänderter Text ist eine Wahl, ein leerer keine (ein `input_select` funktioniert). `GO_AWAY` und `GOOD_NIGHT` sind steigende Flanken, `AUTO` beendet den manuellen Modus. In Home Assistant wählt die Auswahl den Modus, der Taster *zurück zur Automatik* beendet ihn. Wie lange er gilt, bestimmt `manual_until`: `next_auto` beendet ihn, wenn die Automatik ihren Modus wechselt (bei Gästen zählt niemand zu Hause nicht), `until` nur seine Dauer (`manual_h`, 0 = offen) und `forever` nur `AUTO`. Ein manuelles *Abwesend* endet sofort, wenn jemand ankommt. Ein manueller **Urlaub** wird nie von der Automatik beendet, nur durch seine Dauer oder die Rückkehr der Bewohner.",
            },
            {
                "title": "Kalender und Zeiträume",
                "text": '`CAL` ist der Titel des laufenden Kalendereintrags (das `message` einer Kalender-Entität, solange sie an ist), `CAL_END` sein Ende. Der Titel wählt den darin genannten Modus (id oder Bezeichnung, Groß- und Kleinschreibung egal; der längste Name gewinnt) oder den Modus, den `cal_map` einem Textteil zuordnet. `periods` ist eine Liste `[{"from": "2026-12-24", "to": "2026-12-27", "mode": "guests"}]`, der letzte Tag zählt mit.',
            },
            {
                "title": "Anwesenheit und Schlafen",
                "text": "`HOME` true = jemand ist zu Hause. Es muss `t_away_min` (Standard 10 min) false bleiben, damit der Modus abwesend wird, und `t_home_s` true, damit er wieder anwesend wird. Mit `vacation_after_h` über 0 wird eine lange Abwesenheit von selbst zum Urlaub. `sleep_program` nutzt die SCHEDULE-Syntax (`22:30=1; 06:30=0`, auch über Mitternacht); `ASLEEP` ist ein Pegel von einem Sensor. Schlafen zählt nur, solange jemand zu Hause ist.",
            },
            {
                "title": "Urlaub endet nur durch die Rückkehr",
                "text": "Solange der Modus ein Urlaub ist, ändern `HOME` und Bewegung zu Hause **nichts**: Blumen gießen oder nach dem Rechten sehen darf ihn nicht beenden, und es gibt keine Rückfrage. Er endet, wenn die Bewohner zurückkehren: `DIST` ist die Entfernung des nächsten Bewohners zur Home-Zone in km. Waren sie während des Urlaubs weiter weg als `return_km`, beendet es ihn, wenn sie `return_min` Minuten näher als `return_km` sind (manueller Urlaub, automatischer und Urlaub aus Kalender oder Zeitraum). Ein Urlaub, der zu Hause gesetzt wird, wartet erst auf das Weggehen der Bewohner. Ohne `DIST` endet ein Urlaub nur durch sein eigenes Ende oder eine neue Wahl.",
            },
            {
                "title": "Weg zu den Räumen",
                "text": "Der Zustand geht über den Zentralbus (Domäne house) an die Bausteine der Zielliste `targets` (im Auswahldialog bearbeiten), in beliebigen Plänen, und ein Baustein, der später startet, bekommt ihn sofort. Der Zustand enthält `mode`, `class`, `flags` (eines je Klasse plus `guests`), `source`, `since`, `until`, `hvac` (das Bundle von HVAC_MODE an `HVAC`: mode, heat, cool) und `seq`. Ein Raum sieht den Pegel, nicht die Übergänge: er vergleicht `seq` und `since`. Bausteine ohne eingebaute Funktion lesen ihn mit [[HOUSE_IN]].",
            },
            {
                "title": "Neustart und gestoppter Plan",
                "text": "Der Modus, die manuelle Wahl und ihr Ende, die Anwesenheits-Timer und der Urlaubszustand bleiben erhalten (Wanduhr). Nach einem Neustart von Home Assistant liegt der gemerkte Modus auf dem Bus, bevor der erste Plan startet, die Räume sehen den Urlaub also sofort. Stoppt der Plan von HOUSE_MODE, fällt aus oder wird gelöscht, bleibt der letzte Modus bestehen, als veraltet markiert (`STALE` bei [[HOUSE_IN]]), und ein Reparatur-Hinweis meldet es. Nichts fällt von selbst zurück: ein Fehler im Hausplan darf ein Haus im Urlaub nicht aufheizen oder auskühlen.",
            },
            {
                "title": "Home-Assistant-Entitäten",
                "text": "Mit `expose` (Standard an) bietet der Baustein eine **Auswahl** (die Modi in der Sprache `lang`, der aktuelle wird angezeigt) und einen **Taster** *zurück zur Automatik* an. Die Auswahl setzt den manuellen Modus. Die Ausgänge `SOURCE` und `MODE` können im Plan als Sensoren veröffentlicht werden, wenn sie im Dashboard stehen sollen; der Recorder-Verlauf der Auswahl ist eine gute Quelle für Wiederholungen.",
            },
        ],
        "example": [
            {
                "title": "Wochenendreise, Blumen gegossen",
                "text": "Die Familie fährt am Freitag weg. `HOME` wird false, nach 10 min ist der Modus `away` (Quelle presence). Am Samstag wird in Home Assistant `vacation` gewählt, `DIST` ist 180 km: die Rückkehr-Erkennung ist scharf. Am Sonntag gießt ein Nachbar die Blumen, `HOME` ist zehn Minuten true: der Modus bleibt `vacation`. Am Montag fällt `DIST` für 2 min unter 10 km: der Urlaub endet, `HOME` ist noch false, also `away`, und an der Haustür `present`.",
            }
        ],
        "invalid": "Ein ungültiges `HOME` oder `DIST` ändert den Modus nicht (Anwesenheit wird gehalten, eine Rückkehr nicht erkannt). Ungültige Text- oder Flankeneingänge sind keine Wahl. Nur ein ausdrückliches false an `EN` friert den Baustein ein.",
        "start": "Flanken, die beim Planstart schon anliegen, sind keine Wahl. Der gemerkte Modus wird sofort veröffentlicht (veraltet, bis der Baustein einmal gelaufen ist).",
        "see": ["HOUSE_IN", "HVAC_MODE"],
    },
    "HOUSE_IN": {
        "description": "HOUSE_IN liest den Hausmodus von [[HOUSE_MODE]] in jedem Plan, für PY-Bausteine, Vorlagen und Blätter ohne eingebauten Hausmodus. Der Baustein gehört in die Zielliste von HOUSE_MODE (Auswahldialog von HOUSE_MODE).",
        "function": [
            {
                "title": "Was er zeigt",
                "text": "`MODE` ist die id des Modus, `CLASS` seine Klasse (present, away, sleep, vacation), `PRESENT` / `AWAY` / `SLEEP` / `VACATION` die Klasse als Flag, `GUESTS` das Gäste-Flag. `HEAT` und `COOL` kommen von HVAC_MODE über den Hausmodus und sind ungültig, solange das unbekannt ist. `UNTIL` ist das Ende der aktuellen Wahl (0 = offen). `CHANGED` ist ein Puls von einer Sekunde nach einem Wechsel, `HOUSE` der ganze Zustand als Bundle.",
            },
            {
                "title": "Ohne Hausmodus",
                "text": "Solange kein Hauszustand geliefert wurde (kein HOUSE_MODE, der Baustein steht nicht in dessen Zielliste), zeigt der Baustein `fallback_mode` (Standard present): alle sind zu Hause und die Räume verhalten sich wie bisher. `STALE` ist true, solange der Plan von HOUSE_MODE nicht läuft; der letzte Modus bleibt.",
            },
        ],
        "invalid": "Ein fehlerhafter Hauszustand zählt als kein Hauszustand.",
        "start": "Der Baustein bekommt den aktuellen Zustand beim Start seines Plans; ein Wechsel davor ist kein Puls an `CHANGED`.",
        "see": ["HOUSE_MODE"],
    },
}
