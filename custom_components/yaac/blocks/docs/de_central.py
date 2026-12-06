# ruff: noqa: E501  (text data)
"""Dokumentation der Zentralbausteine (Deutsch); Englisch in ``en_central``. Format: siehe ``docs``."""

from __future__ import annotations

from typing import Any

DOCS: dict[str, dict[str, Any]] = {
    "CENTRAL_SHADE": {
        "description": "CENTRAL_SHADE ist eine zentrale Steuerung für die Jalousien vieler Räume und Pläne, wie der zentrale Beschattungsbaustein einer Gebäudesteuerung. Er schickt Befehle und Zustände an die verknüpften [[BLINDS]]-Bausteine, ohne Drähte und ohne deren Pläne zu ändern, und zählt, was sie melden.",
        "function": [
            {
                "title": "Verknüpfen",
                "text": "Der Parameter `targets` ist eine Liste aus `{plan, block}`. Öffne den Auswahldialog des Bausteins (Knopf Ziele): er listet jeden Baustein jedes Plans, der einem Zentralbaustein folgen kann, mit Name, Raum, Plan, Blatt, Typ, den unterstützten Funktionen, dem Laufzustand und den anderen Zentralbausteinen, die ihn schon ansprechen. Filtern, anhaken, speichern; nur der Plan des Zentralbausteins ändert sich (eine Revision). Ein Baustein, der aus seinem Plan entfernt wird, bleibt als fehlend in der Liste (ein Reparaturhinweis meldet es), bis du die Verknüpfung entfernst. Eine Kopie eines Ziels ist nicht verknüpft.",
            },
            {
                "title": "Befehle und Zustände",
                "text": "- **Befehle** sind Flanken: `UP`, `DOWN`, `AUTO`, `SHADE_NOW` und ein neuer Wert an `POS` (0 = geschlossen, 100 = offen). Jeder laufende verknüpfte Baustein führt den Befehl einmal aus. Ein Ziel, das aus ist (Plan oder Blatt aus), verpasst ihn, der Befehl wird nie nachgeholt (eine Jalousie soll nicht Stunden später fahren). Eine Flanke, die beim Start des Plans schon da ist, ist kein Befehl. Bei mehreren Zentralbausteinen an einem Ziel gewinnt der letzte Befehl.\n- **Zustände** sind Pegel: `LOCK`, `WIND`, `FROST`, `RAIN`, `SHADE_OFF`. Der Bus hält sie: ein Ziel, das später startet (nach einem Neustart, einem Speichern oder einem eingeschalteten Blatt), bekommt sie sofort. Bei mehreren Zentralbausteinen werden sie ODER-verknüpft.\n- `LOCK` endet nach `lock_max_h` (Standard 4 h), auch wenn der Eingang an bleibt; die Zeit zählt nur, solange der Plan läuft. `WIND` und `RAIN` bleiben `protect_hold_min` (Standard 10 min) nach dem Ende des Eingangs an. `FROST` hält die verknüpften Jalousien auf ihrer Frostposition (`pos_frost`) oder höher; `RAIN` fährt nur die Jalousien, die bei Regen einfahren (`rain_retract`, z. B. Markisen).",
            },
            {
                "title": "Was die Ziele tun",
                "text": "Priorität, höchste zuerst: Sperre, Schutz (Wind, Frost, Regen), Befehl, Handposition, Sonnenschutz aus, Automatik. Siehe [[BLINDS]], Abschnitt Zentralsteuerung. Die Position eines Befehls bleibt wie eine Handposition und endet nach denselben Regeln, oder am Tagesende mit `central_hand_until` = `day_end`.",
            },
            {
                "title": "Wenn der Zentralplan nicht läuft",
                "text": "Stoppt der Plan des Zentralbausteins, wird er deaktiviert oder fällt er aus, enden seine Zustände sofort (die Jalousien folgen ihrer eigenen Automatik), der Wind-, Frost- und Regenschutz wird 5 Minuten länger gehalten, und ein Reparaturhinweis zeigt, wenn ein aktivierter Plan nicht läuft. Ein Speichern des Plans ist kein Stopp: für die Ziele ändert sich nichts.",
            },
            {
                "title": "Rückmeldung",
                "text": "Die Ausgänge zählen die Ziele nach ihrer Meldung: `N` verknüpft, `N_ON` laufend, `N_UP` / `N_DOWN` ganz oben / unten, `N_HAND` Hand, `N_PROTECT` im Schutz, `N_LOCK` gesperrt, `FAULT`, wenn ein Ziel fehlt oder gestört ist. `STATUS` enthält die Zähler und einen Eintrag je Ziel (Name, Raum, Plan, Zustand, Position, Hand, Schutz, Grund); `WHY` fasst zusammen, z. B. 3 von 5 unten, 1 Hand (Küche), 1 offline (Bad).",
            },
            {
                "title": "Home-Assistant-Entitäten",
                "text": "Mit `expose` (Standard an) bietet der Baustein seine Funktionen als Entitäten an: Schalter für Sperre, Wind-, Frost- und Regenschutz und Sonnenschutz aus, Knöpfe für alle hoch, alle runter, zurück zur Automatik und jetzt beschatten und eine Zahl für die Position. Sie wirken wie die Eingänge (Schalter werden mit den Eingängen ODER-verknüpft, auch die Sperre zählt für `lock_max_h`), und die Schalterzustände überleben einen Neustart.",
            },
        ],
        "example": [
            {
                "title": "Sperre zum Fensterputzen",
                "text": "`lock_max_h` 4, drei Jalousien in zwei Plänen sind verknüpft. LOCK geht um 9:00 an: nichts fährt, `N_LOCK` = 3, WHY endet mit Sperre an. Der Fensterputzer ist um 11:00 fertig und LOCK geht aus: die Jalousien fahren zu ihrem Automatik-Ziel. Wäre LOCK an geblieben, wäre die Sperre um 13:00 beendet gewesen.",
            }
        ],
        "invalid": "Ungültige Eingänge zählen als aus; ein ungültiger `POS` ist kein Befehl. Ein Ziel, das fehlt oder gestört ist, wird in `FAULT` gezählt und hält die anderen nicht auf.",
        "start": "Die Sperrzeit und die Schalter von Home Assistant werden gespeichert. Flanken, die beim Start schon da sind, sind keine Befehle; die Zustände werden sofort veröffentlicht.",
        "see": ["BLINDS", "UNPACK"],
    },
    "CENTRAL_HEAT": {
        "description": "CENTRAL_HEAT ist eine zentrale Steuerung für die Heizung vieler Räume und Pläne. Er schickt einen stufenlosen Offset, einen erzwungenen Betriebsmodus und einen Reset-Befehl an die verknüpften [[SETPOINT_MODE]]- und [[HAND_OVERRIDE]]-Bausteine, ohne Drähte und ohne deren Pläne zu ändern, und zählt, was sie melden. Er arbeitet wie [[CENTRAL_SHADE]] bei den Jalousien.",
        "function": [
            {
                "title": "Verknüpfen",
                "text": "Der Parameter `targets` ist eine Liste aus `{plan, block}`, bearbeitet im Auswahldialog des Bausteins (Knopf Ziele). Er listet jeden SETPOINT_MODE und HAND_OVERRIDE jedes Plans mit den unterstützten Funktionen: `offset` und `force` (SETPOINT_MODE), `reset` (HAND_OVERRIDE). Nur der Plan des Zentralbausteins ändert sich. Ein verknüpfter Baustein zeigt das Zentralsymbol; ein entfernter Baustein bleibt als fehlend in der Liste (ein Reparaturhinweis meldet es), bis du die Verknüpfung entfernst.",
            },
            {
                "title": "Offset, Modus und Reset",
                "text": "- `OFS` (K) ist ein Zustand: jeder verknüpfte Raum addiert ihn zu seinem Komfort- und Eco-Sollwert (nicht zum Schutz), gewichtet mit seinem `ofs_gain` und begrenzt auf sein `max_ofs_k`.\n- `FORCE` (`comfort`, `eco`, `protect`, leer = keiner) ist ein Zustand: die verknüpften Räume nehmen diesen Modus statt Hausmodus und Programm. Ein lokaler Modus eines Raums geht ihm noch vor. Mit `FORCE_H` > 0 endet der Modus nach so vielen Stunden (die Zeit zählt, solange der Plan läuft); danach bleibt er aus, bis `FORCE` sich ändert. 0 = bis zur Rücknahme.\n- `RESET` ist ein Befehl (steigende Flanke): jeder laufende verknüpfte HAND_OVERRIDE beendet seine Handpause einmal. Ein Ziel, das aus ist, verpasst ihn, er wird nie nachgeholt. Eine Flanke, die beim Start des Plans schon da ist, ist kein Befehl.\nZustände erreichen ein Ziel erneut, sobald sein Plan startet.",
            },
            {
                "title": "Mehrere Zentralbausteine an einem Raum",
                "text": "Die Offsets addieren sich (der Raum begrenzt die Summe auf sein `max_ofs_k`). Der stärkste Modus gewinnt: `protect` vor `eco` vor `comfort`. Bei `RESET` gewinnt der letzte Befehl. Die Eingänge und die Home-Assistant-Entitäten eines Bausteins verbinden sich genauso: die Offsets addieren sich, der stärkste Modus zählt.",
            },
            {
                "title": "Wenn der Zentralplan nicht läuft",
                "text": "Stoppt der Plan des Bausteins, wird er abgeschaltet oder fällt aus, wird sein Offset sofort 0 und sein Modus endet sofort (die Frostgrenze liegt im Raum, eine Haltezeit ist nicht nötig). Ein Reparaturhinweis zeigt, wenn ein aktivierter Plan nicht läuft. Ein Speichern des Plans ist kein Stopp.",
            },
            {
                "title": "Rückmeldung",
                "text": "`N` verknüpft, `N_ON` laufen, `N_HAND` in einer Handpause, `N_ECO` / `N_PROTECT` in Eco / Schutz (der Betriebsmodus von SETPOINT_MODE), `SP_MIN` / `SP_MAX` niedrigster und höchster Sollwert, `FAULT` wenn ein Ziel fehlt oder gestört ist. `STATUS` enthält die Zähler und einen Eintrag je Ziel; `WHY` fasst zusammen, z. B. Modus Eco (noch 2,0 h), 3 von 4 laufen, 3 Eco.",
            },
            {
                "title": "Home-Assistant-Entitäten",
                "text": "Mit `expose` (Standard an) bietet der Baustein eine Zahl für den Offset (-3 bis +3 K, Schritt 0,5; sie addiert sich zum Eingang `OFS`), eine Auswahl für den Modus (keine, Komfort, Eco, Schutz; sie zeigt den geltenden Modus und endet mit `FORCE_H`) und einen Knopf, der die Handpausen beendet. Zahl und Auswahl überstehen einen Neustart. Die Entitäts-IDs folgen dem Titel des Bausteins, z. B. `number.<name>_heating_offset`, `select.<name>_heating_mode`, `button.<name>_end_manual_pauses`.",
            },
        ],
        "example": [
            {
                "title": "Alle zur Party, aber 3 Stunden Eco",
                "text": "FORCE `eco` mit FORCE_H 3 um 20:00: alle verknüpften Räume gehen auf Eco, `N_ECO` = 6. Um 23:00 endet der Modus, die Räume folgen wieder Hausmodus und Programm. Ein zweiter CENTRAL_HEAT mit `OFS` 0,5 daneben addiert ein halbes Kelvin zu jedem Raum im Komfortbetrieb.",
            }
        ],
        "invalid": "Ein ungültiger `OFS` zählt als 0, ein ungültiger `FORCE` als keiner. Ein Ziel, das fehlt oder gestört ist, wird in `FAULT` gezählt und hält die anderen nicht auf.",
        "start": "Offset und Modus der Home-Assistant-Entitäten und die Restzeit des Modus werden gespeichert. Flanken, die beim Start schon da sind, sind keine Befehle; die Zustände werden sofort veröffentlicht.",
        "see": ["SETPOINT_MODE", "HAND_OVERRIDE", "CENTRAL_SHADE"],
    },
}
