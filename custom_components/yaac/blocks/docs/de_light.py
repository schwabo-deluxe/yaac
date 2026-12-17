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
                "text": "Mit `fade_mode` = `transition` (Standard) ist das Blenden der `transition`-Schlüssel von `light.turn_on`, mit `fade_up_s`, wenn Anwesenheit oder eine Szene das Licht einschaltet (eine Sitzung beginnt), egal wie sich die Helligkeit ändert, und `fade_down_s`, wenn das Licht ausgeht oder beim Gehen der Zustand von vorher wiederhergestellt wird; jede andere Änderung nimmt die Helligkeitsrichtung (`fade_up_s` bei höher oder gleich, `fade_down_s` bei niedriger) (-1 = `fade_s`). Manche Lampen verkürzen lange Übergänge. Mit `fade_mode` = `steps` fährt der Baustein die Helligkeit selbst: aufeinanderfolgende `light.turn_on`-Daten in 1-%-Schritten, mindestens `fade_step_s` auseinander (größere Schritte bei kurzer Blendzeit, damit die Gesamtzeit stimmt), ohne `transition`-Schlüssel. Sind die aktuelle Farbe der Lampe (**STATE**, sonst die zuletzt gesendeten Daten) und die Zielfarbe bekannt und verschieden, wird die Farbe mit der Helligkeit überblendet: jeder Schritt trägt Helligkeit und Farbe (Farbtemperatur und Farbton/Sättigung werden direkt überblendet, der Farbton auf dem kurzen Weg; jedes andere Paar als `rgb_color`), der letzte Schritt sendet die exakte Zielfarbe, und die Rampe endet innerhalb der Blendzeit: höchstens Blendzeit / `fade_step_s` Schritte, jeder so klein wie möglich (ein großer Farbabstand nimmt größere Farbschritte, ein kleiner 1er-Schritte, nie ein wiederholter Wert), Helligkeit und Farbe kommen gleichzeitig an; sonst geht die Farbe des Ziels mit dem ersten Schritt. Beim Abblenden auf Aus bleibt die Farbe und der letzte Schritt ist Helligkeit 0. Die Rampe startet bei der Helligkeit, die die Lampe jetzt hat (**STATE**, sonst **ACT**, sonst das zuletzt Gesendete); eine neue Szene oder ein neuer Befehl während der Rampe setzt beim aktuellen Zwischenwert an. Das Rampenende gilt als Schreibzeitpunkt für die Erkennung von Änderungen an der Lampe, die Schritte und ein nachhinkender Rücklesewert sind also keine Handänderung. **STATUS** zeigt `fading`, solange eine Rampe läuft. Eine Rampe überlebt keinen Neustart: das Licht springt auf sein Ziel.",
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
    "LAMP": {
        "description": "LAMP ist der einzige Schreiber einer physischen Lampe oder Lichtgruppe, in jedem Plan. Der Baustein schreibt nichts aus eigener Initiative: Szenenmanager ([[LIGHT_SCENE_MGR]]) senden Ansprüche über die zentrale Schiene (Domäne `lamp`), der Baustein entscheidet, welcher gewinnt, blendet darauf über und legt die `light.turn_on`-Daten an **OUT**. **OUT** geht an einen [[OUT_DATA]]-Baustein mit `service` = `light.turn_on` und der Lampe als `entity_id`, ein [[IN_LIGHT]] der Lampe an **STATE**. Die `lamp`-ID muss über alle Pläne eindeutig sein; ein zweites LAMP mit gleicher ID oder Entität wird beim Speichern des Plans abgelehnt.",
        "function": [
            {
                "title": "Vorrang",
                "text": "Von hoch nach niedrig:\n\n1. Zentrale Sperre (nichts wird geschrieben), zentral aus und zentral an.\n2. Handpause: eine Änderung an der Lampe (die Rückmeldung weicht einige Sekunden von dem ab, was der Baustein befohlen hat) unterdrückt die Ansprüche der Art `auto` und `time`, bis ein Anspruch mit `room_empty` eintrifft. Die Ansprüche, die bei der Änderung aktiv waren, bleiben unterdrückt, bis sich ihr Inhalt ändert. Solange ein Anspruch die Lampe hält, bleibt der Handwert erhalten, ist aber **nicht** der Basiszustand (der Szenenmanager lernt ihn in die Szene); eine Änderung, während kein Anspruch die Lampe hält, ist der neue Basiszustand.\n   Eine Handänderung, während ein Manager der Lampe im Zustand Raum leer war (keine Anwesenheit), wartet nicht auf den nächsten leeren Raum: der nächste automatische Anspruch dieses Managers (wieder Anwesenheit) beendet die Pause und gilt.\n   Ein Anspruch mit `room_empty` darf ohne Wert kommen: er beendet nur die Handpause und gibt den Anspruch seines Schlüssels frei, es wird kein Wert geschrieben; die Lampe geht auf ihren Basiszustand zurück.\n3. Die höchste `prio` gewinnt, bei Gleichstand der neueste Anspruch. Standard: manuell 50, auto 20, time 10.\n4. Kein Anspruch: der Basiszustand, also der Zustand der Lampe vor dem ersten Anspruch (mit Farbe).\n\nEin Anspruch, der verliert, bleibt eingetragen: endet der Gewinner, übernimmt der nächste mit seinen eigenen Überblendzeiten, sonst kommt der Basiszustand mit der `down_s` des beendeten Anspruchs zurück.",
            },
            {
                "title": "Lernen",
                "text": "Beginnt die Handpause, während ein Anspruch mit Szene aktiv war, trägt **LEARN** `{src, source, scene, lamp, level}` (`level` ist die neue Helligkeit mit Farbe). An **LEARN** des [[LIGHT_SCENE_MGR]] verdrahten, der den Anspruch gesendet hat: er speichert den Wert als Wert der Szene für diese Lampe.",
            },
            {
                "title": "Fortsetzen",
                "text": "Nach einer kurzen Änderung von Hand während einer Szene läuft die Szene im Hintergrund weiter. Eine steigende Flanke an **RESUME** (oder der Knopf *Fortsetzen* der Lampe in Home Assistant, angeboten solange `expose` nicht aus ist) beendet die Handpause sofort: die zurückgehaltenen Ansprüche zählen wieder und die Lampe blendet mit ihren normalen Überblendzeiten auf den Anspruch, der jetzt gewinnt: die manuelle Szene, die Automatikszene, den aktuellen Wert der Zeitkurve oder, wenn kein Anspruch mehr da ist, den Zustand von vorher. Die Ansprüche werden dabei nicht freigegeben (anders als bei einem leeren Raum). Ohne Handpause passiert nichts.\n\nFrage aufs Handy: ist die letzte Handänderung `hand_ask_s` alt (Standard 60 s, kurze Farbwechsel beim Suchen starten den Zeitgeber neu; 0 = nie) und hält noch ein Anspruch die Lampe, wird **ASK** wahr (eine Flanke je Handänderung, wieder falsch bei Fortsetzen, Speichern oder am Ende der Pause). **ASK** an **TRIG** eines [[ASK]]-Bausteins mit den Knöpfen *Fortsetzen* und *Speichern* verdrahten, den Knopf für Fortsetzen an **RESUME**, den anderen an **SAVE**. **SAVE** behält die Handänderung: sie bleibt gelernt, ein späteres **RESUME** nimmt sie nicht mehr zurück, **ASK** endet und die Handpause läuft wie bisher weiter. Ohne Antwort ändert sich nichts. Mit `expose` hat die Lampe in Home Assistant auch den Knopf *Speichern*.\n\nDie Handänderung bleibt nicht erhalten: hatte die Pause eine Meldung an **LEARN** gesendet, sendet **LEARN** dieselbe `{src, source, scene, lamp, level}` nochmals mit `revert` = true. Der [[LIGHT_SCENE_MGR]] stellt dann wieder her, was er vor dieser Änderung hatte: den Wert von Szene und Lampe, der vorher galt (oder keinen), bei einer Zeitszene den Faktor und die Farbe des aktuellen Fensters und den gespeicherten Faktor. Ohne Leitung an **LEARN** passiert nichts weiter. Wurde in einer Pause mehrmals von Hand geändert, wird nur die erste Änderung zurückgenommen.",
            },
            {
                "title": "Letzte Farben",
                "text": "Mit `recent_colors` (Standard an) und einer Licht-`entity` merkt sich die Lampe jede Farbe, die mindestens `recent_min_s` (Standard 900 s = 15 min) unverändert und an geblieben ist, egal wer sie gesetzt hat: Hand, Szene oder Programm. Die Helligkeit zählt nicht. Ein Farbwechsel startet den Zeitgeber neu, eine ausgeschaltete Lampe oder eine ohne Farbe (nur Helligkeit) setzt ihn zurück. Neueste zuerst, höchstens 8; Farben, die sich um weniger als 20 K (Farbtemperatur), 3 Grad Farbton und 3 % Sättigung (hs) oder 8 je Kanal (rgb) unterscheiden, gelten als gleich und werden zusammengefasst. Die Liste wird gespeichert. Bei jeder Änderung wird sie als Lieblingsfarben der Licht-Entität in Home Assistant geschrieben (alle 8 Kreise des Farbdialogs; die festen Vorgaben werden ersetzt, andere Optionen der Entität bleiben). Solange die Liste leer ist oder die Entität nicht in der Entitätsregistrierung steht, wird nichts geschrieben.",
            },
            {
                "title": "Überblenden",
                "text": "`fade_mode` `transition`: die Lampe blendet selbst mit dem `transition` des Anspruchs (`up_s` / `down_s`, sonst die Standardwerte des Bausteins). `steps`: der Baustein fährt Helligkeit und Farbe in kleinen Schritten von mindestens `fade_step_s`, für Lampen, die den Übergang verkürzen.",
            },
        ],
        "example": [
            {
                "title": "Frage nach einer Handänderung",
                "text": '`hand_ask_s` = 60. **ASK** an **TRIG** eines ASK-Bausteins (`message` z. B. "Licht so lassen?", `yes_label` Speichern, `no_label` Fortsetzen); **YES** an **SAVE**, **NO** an **RESUME**.',
            },
            {
                "title": "Eine Lampe im Wohnzimmerplan",
                "text": "`lamp` = `wz_stehleuchte`, **STATE** von einem IN_LIGHT, **OUT** an einen OUT_DATA mit `light.turn_on`. Ein Szenenmanager in einem anderen Plan führt diesen Baustein in seinen `targets` und hat die Lampe in seinen Szenen: die Lampe folgt seinen Ansprüchen.",
            },
        ],
        "port_notes": {
            "OWNER": "`Plan/Baustein:Szene` des gewinnenden Anspruchs, leer wenn die Lampe nicht gesteuert wird.",
            "LEARN": "Eine Nachricht: dieselbe Änderung zweimal kommt einmal an. Eine Meldung mit `revert` = true nimmt die zuletzt gelernte Änderung zurück (nach **RESUME**); `fresh` = true kennzeichnet die erste Änderung einer Pause.",
            "RESUME": "Steigende Flanke, wie der Knopf in Home Assistant. Der Wert beim Start ist keine Flanke.",
        },
        "invalid": "Ein ungültiger **STATE** oder **ACT** heißt: keine Handerkennung und kein Basiszustand aus der Rückmeldung. Fehlerhafte Ansprüche werden ignoriert.",
        "start": "Basiszustand, Handpause und die Anspruchstabelle werden gespeichert. Nach einem Neustart warten die Ansprüche bis zu 30 s auf die Szenenmanager; liefert niemand, werden sie verworfen. Eine laufende Überblendung übersteht keinen Neustart.",
        "see": ["LIGHT_SCENE_MGR", "IN_LIGHT", "OUT_DATA", "LIGHT_CTRL", "ASK"],
    },
    "LIGHT_SCENE_MGR": {
        "description": 'LIGHT_SCENE_MGR hält die Szenen eines Raums oder mehrerer Räume und entscheidet, welche Lampen welchen Wert bekommen. Er schreibt nie eine Lampe: er sendet je Lampe der aktiven Szenen einen Anspruch über die zentrale Schiene an die in `targets` gelisteten [[LAMP]]-Bausteine (in beliebigen Plänen). Präsenz, Hausmodus und Helligkeit wählen die Automatikszene; eine manuelle Szene (Auswahl in Home Assistant, **SCENE**, **TAP**) gewinnt dort, wo sie die Lampe hat. Eine Lampe, die nicht in der aktiven Szene steht, bekommt keinen Anspruch und bleibt, wie sie ist; "aus" ist ausdrücklich `bri: 0`.',
        "function": [
            {
                "title": "Szenen",
                "text": "`scenes` ist eine Liste von `{id, name, kind, prio, lamps}`. `lamps` ordnet einer Lampen-ID (dem `lamp` eines LAMP-Bausteins) einen Wert zu: `bri` 0..100 und optional eine Farbe (`ct` in K, `hs`, `rgb`), dazu `up_s` / `down_s` als Überblendzeiten. `kind`: `base` (kein Anspruch), `auto` (gewählt über `auto_scene`), `manual` (Auswahl, **SCENE**, **TAP**) oder `time` (eine Kurve über Uhrzeit oder Sonnenuntergang, siehe Zeitszenen). `prio` ist 50 für manuelle, 20 für Automatik- und 10 für Zeitszenen, wenn nichts angegeben ist.",
            },
            {
                "title": "Automatikszene",
                "text": "`auto_scene` ordnet dem Hausmodus (`present`, `sleep`, `guests`, `away`, `vacation`) die ID einer `auto`-Szene zu, 0 = keine. Ist **PRES** oder **MOT** wahr und die Helligkeit **LUX** unter `lux_on` (nur solange die Szene noch nicht beansprucht ist), wird die Szene beansprucht. Ist der Raum leer und der Nachlauf `t_run_on_s` vorbei, sendet der Manager einen letzten Anspruch mit `room_empty` und ohne Wert (das beendet eine Handpause an den Lampen und gibt den Anspruch frei) und nimmt ihn nach wenigen Sekunden zurück; die Lampen gehen sofort auf ihren Basiszustand zurück, den Zustand vor dem ersten Szenenanspruch (mit Farbe). Eine Handänderung während einer Szene wird nicht zum Basiszustand: sie wird in die Szene gelernt.",
            },
            {
                "title": "Szeneneditor-Fenster",
                "text": "Der Knopf *Szenen …* im Kopf des Bausteins (und in seinem Dialog) öffnet einen großen Editor. Links die Szenenliste (hinzufügen, duplizieren, löschen, verschieben, Art, Priorität, wie viele Lampen und wie viele übersteuerbar sind) und die Automatikszene je Hausmodus; rechts eine Karte je Lampe der Ziele: nicht in der Szene / aus / Wert, Helligkeit, Farbe (Weißtemperatur-Regler, Farbrad oder RGB), die zuletzt benutzten Farben der Lampe als Kreise, *Wie jetzt* (übernimmt Helligkeit und Farbe, die die Lampe jetzt hat), Überblendzeiten, *Automatik darf übersteuern* und der Farbwechsel. Eine Zeitszene zeigt stattdessen einen Kurveneditor: Punkte über der Uhrzeit ziehen oder, mit der Achse *relativ zum Sonnenuntergang*, Minuten vor und nach Sonnenuntergang; Doppelklick fügt einen Punkt hinzu, jeder Punkt hat seine eigene Farbe. Die Kurzform `from` / `to` / `duration` / `start` wird beim Öffnen in Punkte umgewandelt. Speichern schreibt `scenes` und `auto_scene` genau wie der Tabelleneditor im Dialog.\n\nLive-Vorschau (an, solange der Plan läuft): die Lampe, deren Karte du bearbeitest, zeigt den Wert sofort, mit höchster Priorität unterhalb der zentralen Sperre, je 60 s (das Fenster erneuert sie) und bis das Fenster schließt. Sie wird nicht gelernt, zählt nicht als Handänderung, wird nicht gespeichert, und die Lampe blendet danach auf den gewinnenden Anspruch zurück. Websocket-Befehl `yaac/lamp/preview` (`plan`, `block`, `level` oder null).",
            },
            {
                "title": "Manuelle Szenen",
                "text": "Eine manuelle Szene startet mit der Auswahl, **SCENE** (die ID) oder **TAP** (die letzte manuelle Szene). Sie endet mit der Auswahl Auto, **SCENE** = 0, nochmal **TAP**, **END** oder nach `manual_timeout_s` (Standard 4 h, 0 = nie). Solange sie läuft, behält die Automatikszene ihre Ansprüche: Lampen, die nicht in der manuellen Szene stehen, bleiben automatisch, und endet die manuelle Szene, übernimmt wieder die automatische.",
            },
            {
                "title": "Farbwechsel",
                "text": 'Ein Lampeneintrag einer manuellen oder Automatik-Szene kann `cycle` tragen, eine Liste von mindestens 2 Farbeinträgen (`rgb`, `hs` oder `ct`, je mit optionalem `bri`, sonst das des Eintrags), und `period_s` (Standard 30, mindestens 5): `{"bri": 60, "cycle": [{"rgb": [255, 0, 0]}, {"hs": [120, 100]}, {"ct": 3000, "bri": 20}], "period_s": 30}`. Solange die Szene aktiv ist, beansprucht der Manager Farbe 1, nach `period_s` Farbe 2 und so weiter, nach der letzten wieder von vorn. Jeder Anspruch blendet über `period_s` (`up_s` und `down_s` werden ersetzt), die Farbe wandert also sanft; wie die Lampe blendet, bestimmt ihr `fade_mode`. Der Baustein weckt sich in jeder Periode selbst. Eine Handänderung an einer wechselnden Lampe wird wie jede andere gelernt: der gelernte feste Wert ersetzt den Farbwechsel dieser Lampe (die anderen Lampen wechseln weiter), bis er gelöscht oder der Eintrag geändert wird. Da die Lampe ständig blendet, bemerkt sie eine Handänderung erst nach Ende ihrer Blendung und der Beruhigungszeit; während des Wechsels wird sie daher oft nicht erkannt, zum Übernehmen die Szene beenden. Der Farbwechsel endet mit der Szene.',
            },
            {
                "title": "Automatik darf übersteuern",
                "text": 'Ein Lampeneintrag einer manuellen Szene kann `"yield": true` tragen (im Szenen-Editor: *Automatik darf übersteuern*), zum Beispiel `{"kuche_retro": {"bri": 20, "ct": 2200, "yield": true}}`. Der Claim dieses Eintrags hat dann die Priorität 15 statt 50 (eine niedrigere `prio` der Szene bleibt): Er schlägt Zeitszenen (10), verliert aber gegen Automatikszenen mit höherer Priorität (Standard 20) irgendeines Managers, die dieselbe Lampe beanspruchen. Eine `prio` der Szene unter 15 macht das Flag wirkungslos (der Claim der Szene liegt dann ohnehin unter 15) und wird gemeldet. Beispiel: Die Szenen Kino und Gemütlich im Wohnzimmer dimmen die Küchenlampe, und der Küchen-Manager hat eine automatische Bewegungsszene (60 %, warmweiß, im Schlafmodus die Nachtszene). Bei Bewegung in der Küche geht die Lampe auf den Bewegungswert; ist die Küche wieder leer (die Automatikszene sendet dann nur einen Claim ohne Wert, der nicht mitzählt), kehrt die Lampe auf den Wert von Kino zurück. In Party und Romantisch ohne das Flag gewinnt die Raumszene weiter. Eine Handänderung, während der übersteuerbare Eintrag gewinnt, wird wie üblich in die Szene gelernt, und die nächste Bewegung (ein neuer oder geänderter Automatik-Claim) übersteuert ihn wieder; kommt die Handänderung, während der Automatik-Claim gewinnt, wird sie in die Automatikszene gelernt, und bei leerem Raum kehrt der übersteuerbare Eintrag mit seinem eigenen Wert zurück. Nur manuelle Szenen nutzen das Flag; es muss true oder false sein.',
            },
            {
                "title": "Zeitszenen",
                "text": 'Eine Szene der Art `time` folgt je Lampe einer Kurve: `lamps` = `{Lampen-ID: {curve: [{t, bri, ct | hs | rgb}, ...]}}`, 2 bis 20 Punkte mit aufsteigendem `t` (Minuten) und `bri` 0..100; der Wert wird linear interpoliert, die Farbe überblendet. Der Szenenschlüssel `anchor` sagt, was `t` bedeutet: `clock` (Minuten nach Mitternacht, bis 2880 für eine Kurve über Mitternacht) oder `sunset` (Minuten relativ zum Sonnenuntergang, negativ = davor). Die Kurzform für "von X auf Y über eine Dauer abdunkeln" ist `{from: {bri, ct}, to: {bri, ct}, duration: Minuten, start: Minuten}`. `days` (z. B. `Mo-Fr`) und `active` = false schränken ein. Die Szene ist vom ersten bis zum letzten Kurvenpunkt aktiv; danach gibt sie die Lampen frei (sie gehen auf ihren Basiszustand zurück).\n\nDer Parameter `time_gate` (Standard `house`) schaltet die Zeitszenen aus, solange der Hausmodus Abwesend oder Urlaub ist (Anwesend, Schlaf und Gäste zählen als anwesend; ohne Hausinformation bleiben sie aktiv); **WHY** sagt es dann. `always` ignoriert den Hausmodus.\n\nDer Sonnenuntergang ist der Stundenwert an **SUN** (den Ausgang **SET** eines [[SUN]]-Bausteins verdrahten); ohne Leitung oder bei ungültigem Wert gilt der Parameter `sunset_fallback` (Standard `19:00`), **STATUS** zeigt dann `sunset: fallback`.\n\nDer Manager sendet Ansprüche der Art `time` (Priorität 10) mit dem interpolierten Wert und sendet nur dann einen neuen, wenn sich die Helligkeit um 1 % oder die Farbe um einen Schritt ändert (20 K, 1 Grad, 2 je RGB-Kanal); er wacht zur nächsten Änderung auf, statt zu pollen. Solange eine Zeitszene eine Lampe hält, wird der Automatikanspruch (Bewegung, Präsenz) für diese Lampe auf die aktuelle Kurvenhelligkeit begrenzt: er kann nur dunkler sein. Manuelle Szenen werden nicht begrenzt. \n\n**Vom aktuellen Wert starten.** Der erste Punkt einer Kurve darf `{"t": 0, "bri": null}` sein (ohne Farbe; Szenen-Editor: *Vom aktuellen Wert starten*). Das erste Segment blendet dann von dem, was die Lampe beim Start des Fensters zeigt, zum nächsten Punkt, z. B. eine Morgenrampe `[{t: 0, bri: null}, {t: 30, bri: 0}]` dimmt in 30 Minuten vom tatsächlichen Wert auf aus. Der Manager sendet einen Anspruch mit dem Wert des nächsten Punkts und der Segmentlänge als Überblendzeit, die Lampe blendet selbst; die Farbe bleibt, wie sie ist, außer der nächste Punkt hat eine. Eine Handänderung in diesem ersten Segment wird nicht übernommen (normale Handpause).\n\n**Handänderung während eines Zeitanspruchs.** Die Farbe des Benutzers gilt für den Rest der Kurve, und die Kurve wird mit *Faktor = Handhelligkeit / Kurvenhelligkeit in diesem Moment* skaliert (auf 0..100 begrenzt): hält die Kurve 15 % und der Benutzer stellt 30 % ein, hält sie 30 %, spätere Punkte verdoppeln sich. Liegt die Kurve in diesem Moment unter 2 %, ist der nächste Kurvenpunkt mit mindestens 2 % die Referenz (er wird zum Handwert); gibt es keinen, wird nur die Farbe übernommen. Ein Handwert unter 1 % (ausgeschaltet) wird nicht übernommen: die Lampe pausiert wie bisher. Der Zeitanspruch trägt dann `follow`, damit die Lampe der Kurve trotz Handpause weiter folgt. Das gilt bis zum Ende des Fensters. Mit `learn` an werden Faktor und Farbe je Zeitszene und Lampe gespeichert (retain) und in jedem folgenden Fenster angewendet; **CLEAR_LEARN** / `scene_clear_learned` und das Bearbeiten der Kurve der Lampe löschen sie. **STATUS** zeigt sie als `time_adapt`. **LEARN** wie bei anderen Szenen verdrahten; mit `learn` aus wird nur das aktuelle Fenster angepasst.',
            },
            {
                "title": "Lernen",
                "text": "Eine Änderung an einer Lampe während einer Szene kommt an **LEARN** an (die **LEARN**-Ausgänge der LAMP-Bausteine verdrahten, über einen Verweis je Plan eine Leitung). Der Manager speichert den neuen Wert als Überschreibung des Szenenwerts dieser Lampe und sendet den Anspruch neu. Die Überschreibung wird gespeichert und gilt, solange der Wert dieser Szene und Lampe in `scenes` unverändert ist; wird er bearbeitet, entfällt sie. **STATUS** listet die gelernten Werte. `learn` = false schaltet das Lernen ab; **CLEAR_LEARN** löscht alle.",
            },
            {
                "title": "Home Assistant",
                "text": 'Mit `expose` bietet der Baustein eine Auswahl (Auto, Aus, jede manuelle Szene) und den Schalter "Lichtautomatik" (EN): aus heißt gar keine Ansprüche. Die Option Aus ist ein manueller Anspruch mit Helligkeit 0 auf jeder Lampe, die in einer Szene vorkommt. Mit `expose_scenes` (Standard an) erscheint jede manuelle Szene zusätzlich als Home-Assistant-Entität `scene.*` mit dem Namen "<Titel oder Planname> <Szenenname>"; Aktivieren startet die Szene wie die Auswahl. Eine umbenannte Szene benennt die Entität um, eine gelöschte entfernt sie.',
            },
        ],
        "example": [
            {
                "title": "Küche und Wohnzimmer",
                "text": "Zwei LAMP-Bausteine, `kuche_retro` im Küchenplan und `wz_stehleuchte` im Wohnzimmerplan. Der Manager führt beide in `targets`. Die Automatikszene Bewegung hat beide Lampen, die manuelle Szene Kino nur die Stehlampe: während Kino bleibt die Küchenlampe bei Bewegung, die Stehlampe zeigt Kino.",
            }
        ],
        "port_notes": {
            "SUN": "Der Ausgang **SET** eines SUN-Bausteins: Sonnenuntergang in Stunden des lokalen Tages (0..24).",
            "SCENE": "Als Eingang die ID einer manuellen Szene (0 = Automatik); als Ausgang die aktive Szene (die manuelle, sonst die automatische, 0 = keine).",
            "targets": "Nur LAMP-Bausteine lassen sich verknüpfen. Die Szenen sprechen die Lampen über ihre `lamp`-ID an.",
        },
        "invalid": "Ein ungültiger Präsenzeingang behält den letzten Wert, ein ungültiger **LUX** wird nicht geprüft. Ungültige Szenenparameter werden beim Speichern des Plans abgelehnt.",
        "start": "Die manuelle Szene (mit Startzeit), die Automatikszene, die Anspruchszeiten und die gelernten Werte werden gespeichert. Die Ansprüche werden beim Start neu gesendet; die Lampen behalten derweil ihren Zustand.",
        "see": ["LAMP", "LIGHT_CTRL", "HOUSE_MODE", "SUN"],
    },
}
