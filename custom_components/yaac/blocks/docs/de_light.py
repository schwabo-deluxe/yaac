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
                "title": "Präsenz-Override",
                "text": "Mit `pres_mode` = `off_only` (Standard) schaltet Präsenz nur ein ausgeschaltetes Licht ein; eine manuelle Szene, eine Änderung an der Lampe oder eine anderweitig eingeschaltete Lampe bleibt unangetastet. Mit `override` wird die Automatikszene auch über ein eingeschaltetes Licht gelegt, mit der Übergangszeit `fade_s`:\n\n- Es beginnt, wenn Präsenz beginnt (steigende Flanke von **PRES**, **MOT** oder des Nachlaufs) und im selben Moment nichts anderes befohlen wurde. Über einem ausgeschalteten Licht gilt die Helligkeitsprüfung wie gewohnt; über einem eingeschalteten Licht (manuelle Szene, Änderung an der Lampe oder eine Lampe, die an **STATE1** bis **STATE4** oder **ACT1** bis **ACT4** `an` meldet) gibt es keine Helligkeitsprüfung. Ein Zentralbefehl (Quelle `central`), die Sperre, **EN** false und die Wiedereinschaltsperre nach manuell Aus gehen weiter vor.\n- In diesem Moment wird der Zustand der Lampen als Schnappschuss gesichert: der ganze Zustand (an, Helligkeit, Farbtemperatur, `hs` oder `rgb`) von den **STATE**-Eingängen (an jeden Kreis einen [[IN_LIGHT]] der Lampe legen), sonst nur die zurückgelesene Helligkeit von **ACT** (die Helligkeit kommt zurück, die Farbe nicht), sonst das, was der Baustein selbst weiß (Handhelligkeit, Szene). Ohne all das wird ein Licht, das aus war, als aus wiederhergestellt.\n- Ist die Präsenz vorbei (und der Nachlauf abgelaufen): hat `idle_scene` für den aktuellen Hausmodus eine Szene (Modus, sonst Klasse; 0 oder fehlend = keine), wird diese Szene gezeigt und bleibt, bis wieder jemand da ist. Sonst wird der Schnappschuss wiederhergestellt: ein Licht, das aus war, geht aus, ein eingeschaltetes Licht bekommt Helligkeit und Farbe zurück. Der wiederhergestellte Zustand bleibt, wie er ist (er beendet keine Pause und ist keine Änderung an der Lampe, es gelten die Einschwingzeit `hand_settle_s` plus Übergang), bis zur nächsten Präsenz, die ihn wieder überschreibt.\n- Eine manuelle Änderung während der Präsenz (Taster, **SCENE**, **OFF**, Änderung an der Lampe, Zentralbefehl) ist der neue Zustand: die Override-Sitzung endet, nichts wird wiederhergestellt und keine Ruheszene gezeigt. Beim Verlassen gelten die üblichen Regeln der Handpause.\n- Schnappschuss und Sitzung bleiben über einen Neustart erhalten: ein Neustart mitten in der Präsenz stellt trotzdem wieder her. **STATUS** zeigt `override` und `idle`.",
            },
            {
                "title": "Szenen aus einem LIGHT_SCENES-Baustein",
                "text": "Eine gültige Szenenliste an **SCENES** (Ausgang eines [[LIGHT_SCENES]]-Bausteins, eine Liste von `{id, name, l}`) ersetzt den Parameter `scenes` und wird bei jeder Änderung neu übernommen. Eine ungültige Liste behält die letzte gültige (der Grund in **WHY** sagt es, **STATUS** `scenes` = `input_invalid`); solange nichts Gültiges ankam, gilt der Parameter. Die Szenen-IDs in `auto_scene`, `idle_scene` und `night_scene` sollten in der Liste vorkommen; der Auswahlknopf in Home Assistant listet die Szenen des Parameters.",
            },
            {
                "title": "Handbedienung",
                "text": "- Ein Taster, **SCENE** oder **OFF** ist manuell. Eine manuelle Szene ist eine Handpause: die Automatik ändert sie nicht. Die Pause endet, wenn der Raum leer ist und seit der Änderung `t_hand_min` Minuten vergangen sind; dann geht das Licht aus.\n- Ein manuelles Aus (Taster, **OFF**, Szene 0 oder alle Lampen am Gerät ausgeschaltet) sperrt die Automatik: sie schaltet erst wieder ein, wenn der Raum `t_rearm_s` Sekunden leer war (nach **OFF**: sobald der Raum leer ist). **OFF** und ein zentrales Aus beenden auch eine laufende Pause.\n- Mit der zurückgelesenen Helligkeit an **ACT1** bis **ACT4** bemerkt der Baustein eine Änderung an der Lampe: eine Abweichung von mehr als `hand_tol_pct`, die 5 s bestehen bleibt, nicht innerhalb von `hand_settle_s` Sekunden nach einem Schreiben des Bausteins. Die Lampen bleiben dann wie sie sind (SCENE = -1), die Ausgangsdaten folgen den Rückmeldewerten und es wird bis zum nächsten Befehl nichts geschrieben.",
            },
            {
                "title": "Blenden",
                "text": "Mit `fade_mode` = `transition` (Standard) ist das Blenden der `transition`-Schlüssel von `light.turn_on`, mit `fade_up_s`, wenn die Zielhelligkeit höher ist als vorher, und `fade_down_s`, wenn sie niedriger ist oder das Licht ausgeht (-1 = `fade_s`). Manche Lampen verkürzen lange Übergänge. Mit `fade_mode` = `steps` fährt der Baustein die Helligkeit selbst: aufeinanderfolgende `light.turn_on`-Daten in 1-%-Schritten, mindestens `fade_step_s` auseinander (größere Schritte bei kurzer Blendzeit, damit die Gesamtzeit stimmt), ohne `transition`-Schlüssel. Sind die aktuelle Farbe der Lampe (**STATE**, sonst die zuletzt gesendeten Daten) und die Zielfarbe bekannt und verschieden, wird die Farbe mit der Helligkeit überblendet: jeder Schritt trägt Helligkeit und Farbe (Farbtemperatur und Farbton/Sättigung werden direkt überblendet, der Farbton auf dem kurzen Weg; jedes andere Paar als `rgb_color`), der letzte Schritt sendet die exakte Zielfarbe, und die Rampe nutzt dann die volle Blendzeit in Schritten von `fade_step_s`; sonst geht die Farbe des Ziels mit dem ersten Schritt. Beim Abblenden auf Aus bleibt die Farbe und der letzte Schritt ist Helligkeit 0. Die Rampe startet bei der Helligkeit, die die Lampe jetzt hat (**STATE**, sonst **ACT**, sonst das zuletzt Gesendete); eine neue Szene oder ein neuer Befehl während der Rampe setzt beim aktuellen Zwischenwert an. Das Rampenende gilt als Schreibzeitpunkt für die Erkennung von Änderungen an der Lampe, die Schritte und ein nachhinkender Rücklesewert sind also keine Handänderung. **STATUS** zeigt `fading`, solange eine Rampe läuft. Eine Rampe überlebt keinen Neustart: das Licht springt auf sein Ziel.",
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
                "text": "**L1..L4** Daten je Kreis (ein Kreis über `circuits` bleibt leer), **BRI** Helligkeit von Kreis 1, **SCENE**, **ON**, **HAND** (manuelle Szene oder Änderung an der Lampe), **NIGHT**, **WHY** und das Bündel **STATUS** (`scene`, `source` auto / manual / central, `on`, `hand`, `night`, `present`, `lock`, `rearm`, `run_on_s`, `house`, `override`, `idle`, `scenes` = `param` / `input` / `input_invalid`). Der Zustand (Szene, Pause, Sperre, Nachlauf) bleibt über einen Neustart erhalten.",
            },
        ],
        "example": [
            {
                "title": "Wohnzimmer mit zwei Szenen",
                "text": "Ein Kreis, Präsenzmelder an **PRES**, Helligkeitssensor an **LUX**, ein Taster an **TAP**. **L1** an einen OUT_DATA-Baustein mit `service` = `light.turn_on` und der Lampe als `entity_id`. `scenes` und `auto_scene` bleiben wie sie sind: bei Präsenz und weniger als 30 lx schaltet die Szene Hell (80 %, 3000 K) ein, im Hausmodus schlafen die Szene Nacht (5 %, 2200 K); der Taster schaltet Hell, Nacht, aus durch.",
            },
            {
                "title": "Küchenlampe: Bewegungsszene über dem Nachtlicht, danach zurück",
                "text": "Die Küchenlampe `light.kuche_retro_leuchte` brennt meist als gedimmtes orangenes Nachtlicht. Bewegungsmelder `binary_sensor.kuche_ms605_kuche_belegung_2` an **MOT**, Helligkeitssensor `sensor.kuche_ms605_kuche_beleuchtungsstarke` an **LUX**, ein [[IN_LIGHT]] auf der Lampe an **STATE1**, **L1** an einen [[OUT_DATA]]-Baustein mit `light.turn_on` auf der Lampe. Parameter: `circuits` 1, `lux_on` 30, `t_run_on_s` 60, `fade_s` 15, `pres_mode` `override`, `scenes` mit der Szene 1 `{bri: 60, ct: 2700}` und `auto_scene` 1 in jedem Modus. Bei Bewegung blendet die Lampe in 15 s von Orange 10 % auf 60 % bei 2700 K auf (auch bei hellem Tageslicht, die Lampe ist ja an). Eine Minute nach der letzten Bewegung blendet sie auf genau das Orange zurück, das sie hatte: Helligkeit und `hs`-Farbe aus dem Schnappschuss. War die Lampe vorher aus, geht sie wieder aus. Eine Szene 2 (zum Beispiel 3 % bei 2200 K) in `idle_scene` für `present` und `sleep` würde stattdessen diese Szene statt des alten Zustands zeigen.",
            },
        ],
        "see": ["OUT_DATA", "HAND_OVERRIDE", "SCHEDULE", "LIGHT_SCENES", "IN_LIGHT"],
    },
    "LIGHT_SCENES": {
        "description": "LIGHT_SCENES hält die Szenen eines Raumlichts in einem eigenen Baustein und lässt Lichter sie live setzen. Der Parameter `scenes` ist dieselbe Liste wie in [[LIGHT_CTRL]] (`{id, name, l}`, ein Eintrag je Kreis mit `bri` 0..100 % und einer Farbe: `ct` in K, `rgb`, `hs` [Farbton, Sättigung] oder `rgbww`). Der Ausgang **SCENES** trägt die zusammengeführte Liste; er geht an den Eingang **SCENES** eines oder mehrerer LIGHT_CTRL-Bausteine (mehrere Räume können einen Szenensatz teilen).",
        "function": [
            {
                "title": "Live-Überschreiben mit S1 bis S10",
                "text": 'Ein verdrahteter Eingang **S1** bis **S10** überschreibt die Szene mit dieser ID (**S3** = Szene 3):\n\n- Der Wert ist der Zustand eines Lichts: das Bündel eines [[IN_LIGHT]] (`on`, `bri`, `ct`, `hs`, `rgb`), der Ausgang `LIGHT` eines RGBWW-Bausteins oder `light.turn_on`-Daten (`brightness_pct` oder `brightness`, `color_temp_kelvin`, `hs_color`, `rgb_color`, `rgbww_color`).\n- Ein einzelner Wert ersetzt **Kreis 1** der Szene; eine Liste ersetzt je Eintrag einen Kreis (`null` lässt einen Kreis, wie er ist). Weitere Kreise der Szene bleiben, wie der Parameter sie festlegt.\n- Eine neue Farbe ersetzt die alte Farbe dieses Kreises; ein Wert ohne Helligkeit behält die alte Helligkeit. Ein ausgeschaltetes Licht setzt die Helligkeit 0.\n- Eine Szenen-ID, die nicht in der Liste steht, wird als "Scene N" ergänzt, solange es weniger als 16 Szenen gibt.\n- Ein unverdrahteter oder ungültiger Eingang ändert nichts. Der Parameter wird nie verändert: ohne den Eingang ist die Szene wieder wie konfiguriert.',
            },
        ],
        "example": [
            {
                "title": "Ein Szenensatz für zwei Räume",
                "text": "`scenes` enthält Hell (60 %, 2700 K) und Gedimmt (10 %, orange). Der Ausgang **SCENES** des Bausteins geht an zwei [[LIGHT_CTRL]]-Bausteine. Ein IN_LIGHT der Wohnzimmerlampe an **S1** lässt die Szene Hell in beiden Räumen dieser Lampe folgen.",
            }
        ],
        "port_notes": {
            "circuits": "Nur zur Prüfung von `scenes`: eine Szene darf nicht mehr Kreise festlegen.",
            "SCENES": "Ungültig (es wird nichts gesendet), solange der Parameter `scenes` ungültig ist.",
        },
        "invalid": "Ein ungültiger oder fehlender S-Eingang wird ignoriert. Ein ungültiger Parameter `scenes` wird beim Speichern des Plans abgelehnt; der Ausgang ist dann ungültig.",
        "start": "Der Baustein hat keinen Zustand: der Ausgang wird aus dem Parameter und den Eingängen berechnet.",
        "see": ["LIGHT_CTRL", "IN_LIGHT", "OUT_DATA"],
    },
}
