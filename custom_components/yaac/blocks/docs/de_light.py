# ruff: noqa: E501
"""Dokumentation der Licht-Bausteine (Deutsch); Englisch in ``en_light``. Format: siehe ``docs``."""

from __future__ import annotations

from typing import Any

DOCS: dict[str, dict[str, Any]] = {
    "LIGHT_CTRL": {
        "description": "LIGHT_CTRL ist das ganze Licht eines Raums in einem Baustein: bis zu vier Kreise, Szenen, Schalten nach Präsenz oder Bewegung, Helligkeitsprüfung, Handbedienung, Nachtmodus und optional Konstantlicht. Er schreibt selbst nichts: die Ausgänge **L1** bis **L4** tragen die Daten von `light.turn_on` (Helligkeit in %, Farbtemperatur oder Farbe, Übergangszeit; Helligkeit 0 schaltet das Licht aus) und gehen an je einen [[OUT_DATA]]-Baustein pro Kreis mit der Aktion `light.turn_on`. **WHY** sagt in Worten, warum das Licht so ist.",
        "function": [
            {
                "title": "Szenen",
                "text": "`scenes` ist eine Liste aus `{id, name, l}`; `l` hat je Kreis einen Eintrag mit `bri` (0..100 %) und optional `ct` (Farbtemperatur in K) oder `rgb`. Die IDs 1..97 sind die Szenen des Tasters: jede steigende Flanke an **TAP** wählt die nächste, nach der letzten geht das Licht aus. Ein neuer Wert an **SCENE** schaltet auf diese Szene (0 = aus). Die Szene 99 heißt alles an (alle Kreise 100 %, solange du sie nicht selbst definierst), 98 ist frei verwendbar (z. B. Wecken). **SCENE** (Ausgang) zeigt die aktive Szene: 0 = aus, -1 = an der Lampe verstellt.",
            },
            {
                "title": "Präsenzautomatik",
                "text": "- Das Licht schaltet ein, wenn jemand da ist (**PRES** wahr, **MOT** wahr oder der Bewegungsnachlauf läuft noch), keine Handpause und keine Sperre nach manuell Aus aktiv ist und es dunkel genug ist: **LUX** höchstens `lux_on`. Die Helligkeit wird nur bei ausgeschaltetem Licht geprüft, das Licht selbst kann sich also nicht wieder ausschalten. Ohne **LUX**-Verdrahtung entfällt die Prüfung.\n- Die Szene kommt aus `auto_scene`, einer Tabelle von Hausmodus oder Klasse auf eine Szenen-ID (0 = keine Automatik in diesem Modus). Ohne Hausmodus sind alle anwesend.\n- **MOT** hat einen Nachlauf: er beginnt am Ende der Bewegung und dauert `t_run_on_s` (nachts `t_run_on_night_s`). **PRES** ist ein Pegel ohne Nachlauf.\n- Ist niemand mehr da, geht das Licht aus, aber nur ein Licht, das die Automatik selbst eingeschaltet hat. Ohne jede Präsenzverdrahtung schaltet die Automatik weder ein noch aus.\n- **EN** false stoppt die Automatik; Taster und Szenen funktionieren weiter.",
            },
            {
                "title": "Handbedienung",
                "text": "- Ein Taster, **SCENE** oder **OFF** ist manuell. Eine manuelle Szene ist eine Handpause: die Automatik ändert sie nicht. Die Pause endet, wenn der Raum leer ist und seit der Änderung `t_hand_min` Minuten vergangen sind; dann geht das Licht aus.\n- Ein manuelles Aus (Taster, **OFF**, Szene 0 oder alle Lampen am Gerät ausgeschaltet) sperrt die Automatik: sie schaltet erst wieder ein, wenn der Raum `t_rearm_s` Sekunden leer war (nach **OFF**: sobald der Raum leer ist). **OFF** und ein zentrales Aus beenden auch eine laufende Pause.\n- Mit der zurückgelesenen Helligkeit an **ACT1** bis **ACT4** bemerkt der Baustein eine Änderung an der Lampe: eine Abweichung von mehr als `hand_tol_pct`, die 5 s bestehen bleibt, nicht innerhalb von `hand_settle_s` Sekunden nach einem Schreiben des Bausteins. Die Lampen bleiben dann wie sie sind (SCENE = -1), die Ausgangsdaten folgen den Rückmeldewerten und es wird bis zum nächsten Befehl nichts geschrieben.",
            },
            {
                "title": "Nachtmodus",
                "text": "Mit `night` = `house` ist Nacht im Hausmodus schlafen, mit `program` nach dem Programm `night_program` (SCHEDULE-Syntax, 1 = Nacht, z. B. `22:00=1; 06:00=0`), mit `off` nie. Ein zentraler Nachtzustand erzwingt ihn. Nachts nimmt die Automatik die Szene `night_scene` (0 = die Szene des Hausmodus), begrenzt die Helligkeit auf `night_max_pct`, nutzt den kurzen Nachlauf `t_run_on_night_s`, ignoriert die Helligkeitsprüfung und schaltet das Konstantlicht ab.",
            },
            {
                "title": "Konstantlicht",
                "text": "Mit `const_lux` über 0 wird die Helligkeit von Kreis 1 auf diesen Wert an **LUX** geregelt: ein PI-Regler (`const_kp` % je lx, `const_ti_s`) startet bei der Helligkeit der Szene, arbeitet alle `const_step_s` Sekunden und bleibt zwischen `const_min_pct` und 100 %. Er wirkt nur, solange die Automatikszene an ist (nicht nach einer manuellen Szene, nicht nachts). Er ersetzt das Snippet Konstantlicht.",
            },
            {
                "title": "Hausmodus und Zentralbausteine",
                "text": "Der Hausmodus kommt über den Zentralbus von [[HOUSE_MODE]]. Beim Verlassen des Hauses (Modus abwesend oder Urlaub) geht das Licht aus, wenn `on_leave` auf `off` steht; mit `keep` bleibt es. Ein Zentralbaustein der Lichtdomäne kann den Baustein sperren (nichts ändert sich), den Nachtzustand erzwingen und je einen Befehl senden: aus, an (Szene 99), eine Szene, zurück auf Automatik. Ein zentrales Aus, An und eine zentrale Szene verdrängen eine Handpause; der letzte Befehl gewinnt.",
            },
            {
                "title": "Home-Assistant-Entitäten",
                "text": "Mit `expose` (Standard an) bietet der Baustein eine **Auswahl** der Szene (Aus und die Szenen mit Namen; die Auswahl setzt eine Szene wie ein manuelles Kommando) und einen **Schalter** *Lichtautomatik*: aus stoppt die Automatik wie **EN** false (beide müssen sie erlauben); der Schalter bleibt erhalten. Die Entitäten tragen den Planname, wenn kein `title` gesetzt ist. Die Auswahl zeigt nichts an, solange eine Lampe von Hand verstellt wurde.",
            },
            {
                "title": "Ausgänge",
                "text": "**L1..L4** Daten je Kreis (ein Kreis über `circuits` bleibt leer), **BRI** Helligkeit von Kreis 1, **SCENE**, **ON**, **HAND** (manuelle Szene oder Änderung an der Lampe), **NIGHT**, **WHY** und das Bündel **STATUS** (`scene`, `source` auto / manual / central, `on`, `hand`, `night`, `present`, `lock`, `rearm`, `run_on_s`, `house`). Der Zustand (Szene, Pause, Sperre, Nachlauf) bleibt über einen Neustart erhalten.",
            },
        ],
        "example": [
            {
                "title": "Wohnzimmer mit zwei Szenen",
                "text": "Ein Kreis, Präsenzmelder an **PRES**, Helligkeitssensor an **LUX**, ein Taster an **TAP**. **L1** an einen OUT_DATA-Baustein mit `service` = `light.turn_on` und der Lampe als `entity_id`. `scenes` und `auto_scene` bleiben wie sie sind: bei Präsenz und weniger als 30 lx schaltet die Szene Hell (80 %, 3000 K) ein, im Hausmodus schlafen die Szene Nacht (5 %, 2200 K); der Taster schaltet Hell, Nacht, aus durch.",
            }
        ],
        "see": ["OUT_DATA", "HAND_OVERRIDE", "SCHEDULE"],
    }
}
