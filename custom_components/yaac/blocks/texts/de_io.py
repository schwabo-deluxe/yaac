# ruff: noqa: E501  (text data)
"""German block texts of the family ``io`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "CONST": {
        "title": "Konstante (Zahl)",
        "text": "Liefert einen festen Zahlenwert.",
        "ports": {"value": "Ausgegebener Wert"},
    },
    "CONST_BOOL": {
        "title": "Konstante (Binär)",
        "text": "Liefert einen festen Wahrheitswert.",
        "ports": {"value": "Ausgegebener Wert (an/aus)"},
    },
    "CONST_DATA": {
        "title": "Konstante (Daten)",
        "text": "Liefert einen festen DATA-Wert: ein Dict oder eine Liste, eingegeben als JSON oder YAML, "
        "z. B. die Daten einer Lichtszene (`rgb_color: [255, 120, 0]`, `brightness_pct: 40`).",
        "ports": {"value": "Ausgegebener Wert (JSON oder YAML)"},
    },
    "FACADE": {
        "title": "Balkon / Fassade",
        "text": "Die Geometrie einer Fassade und ihres Balkons (Decke, Seitenwände, Fenster) als DATA für BLINDS. FACADE trägt nur die Fassade, BALCONY (Port OUT) fügt den Balkon hinzu. Die Eigenschaften zeichnen sie und zeigen die Sonne auf der Scheibe.",
        "ports": {
            "OUT": "BALCONY: die Fassade mit der Balkongeometrie (Decke, Wände), facade_az (falls gesetzt) und windows",
            "FACADE": "Nur die Fassade: facade_az (falls gesetzt) und windows, ohne Balkongeometrie",
            "facade_az": "Die Fassade zeigt nach Azimut (°), z. B. 180 = Süden; leer = die Jalousien nehmen facade_az aus ihren Einstellungen",
            "tilt_deg": "Neigung der Scheibe (°): 90 = senkrechte Wand; weniger = Dachfenster (0 = waagerecht); leer = die Jalousien nehmen tilt_deg aus ihren Einstellungen. Ein geneigtes Fenster ignoriert die Balkongeometrie",
            "ovh_depth": "Balkondecke: Glasebene bis zur Vorderkante (m); 0 = keine Decke",
            "ovh_height": "Balkondecke: Unterseite an der Vorderkante über dem Boden (m); 0 = an der Oberkante der Scheibe",
            "wall_l_depth": "Linke Wand: wie weit sie aus der Glasebene nach draußen reicht (m); 0 = keine Wand",
            "wall_l_height": "Linke Wand: Höhe über dem Boden (m); 0 = höher als die Fenster",
            "wall_r_x": "Rechte Wand: ihre Innenseite ab der Bezugsecke (m)",
            "wall_r_depth": "Rechte Wand: wie weit sie aus der Glasebene nach draußen reicht (m); 0 = keine Wand",
            "wall_r_height": "Rechte Wand: Höhe über dem Boden (m), z. B. 1,0 für ein Geländer; 0 = höher als die Fenster",
            "windows": "Fenster, in dieser Reihenfolge mit 1, 2, … nummeriert (Eingang `window` der Jalousien): name, win_x (linke Glaskante), win_w (Glasbreite), win_bottom, win_top (m)",
        },
    },
    "CFG": {
        "title": "Einstellungen",
        "text": "Einstellungen einer Art (Jalousie, Energie ...) als ein DATA-Wert: jede Einstellung hat ihren Standardwert, ein Preset setzt mehrere Werte auf einmal, und die Eigenschaften speichern nur Abweichungen. OUT an den Eingang `cfg` / `CFG` der Bausteine legen, die die Einstellungen nutzen.",
        "ports": {
            "kind": "Art der Einstellungen (Schema): welche Einstellungen der Baustein hat und welche Bausteine sie lesen",
            "preset": "Preset der Art (z. B. der Jalousietyp): setzt mehrere Werte; jeder Wert lässt sich trotzdem einzeln setzen; leer = die Standardwerte",
            "OUT": "Alle Einstellungen der Art als ein flacher DATA-Wert {Schlüssel: Wert} (wirksame Werte)",
        },
    },
    "COLOR": {
        "title": "Farbe",
        "text": "Mischt eine Farbe aus Rot, Grün und Blau (je 0–255) und liefert sie als Licht-Daten (RGB, für `light.turn_on`) und als Hex-Text (HEX). Unverdrahtete Kanäle sind Konstanten, eingestellt mit dem Farbmischer in den Eigenschaften; der Baustein zeigt die Farbe als Farbfeld.",
        "ports": {
            "R": "Rot 0–255",
            "G": "Grün 0–255",
            "B": "Blau 0–255",
            "RO": "Rot, auf 0–255 begrenzt und gerundet",
            "GO": "Grün, auf 0–255 begrenzt und gerundet",
            "BO": "Blau, auf 0–255 begrenzt und gerundet",
            "RGB": 'Licht-Daten `{"rgb_color": [r, g, b]}`',
            "HEX": "Farbe als Text `#rrggbb`",
        },
    },
    "RGBWW": {
        "title": "RGBWW-Lichtfarbe",
        "text": "Mischt eine Lichtfarbe aus Rot, Grün, Blau, Kaltweiß und Warmweiß (je 0–255) und einer Helligkeit in % (0–100), für Lampen mit RGBWW-Farbmodus. Unverdrahtete Kanäle sind Konstanten, eingestellt mit dem Farbmischer in den Eigenschaften. LIGHT passt direkt zu `light.turn_on`.",
        "ports": {
            "R": "Rot 0–255",
            "G": "Grün 0–255",
            "B": "Blau 0–255",
            "CW": "Kaltweiß 0–255",
            "WW": "Warmweiß 0–255",
            "BRI": "Helligkeit 0–100 %",
            "RO": "Rot, auf 0–255 begrenzt und gerundet",
            "GO": "Grün, auf 0–255 begrenzt und gerundet",
            "BO": "Blau, auf 0–255 begrenzt und gerundet",
            "CWO": "Kaltweiß, auf 0–255 begrenzt und gerundet",
            "WWO": "Warmweiß, auf 0–255 begrenzt und gerundet",
            "BRIO": "Helligkeit, auf 0–100 % begrenzt und gerundet",
            "LIGHT": 'Licht-Daten `{"rgbww_color": [r, g, b, cw, ww], "brightness_pct": bri}`',
            "HEX": "RGB-Anteil als Text `#rrggbb`",
        },
    },
    "IN_REAL": {
        "title": "Eingang Zahl",
        "text": "Liest eine Zahl aus einer Entität (zum Beispiel eine Temperatur); ein nicht lesbarer Zustand wie `unavailable` ergibt einen ungültigen Wert. Lichter lesen als Helligkeit in %, Rollläden als Position in %. Mit stale_min zeigt der Ausgang VALID, ob die Entität noch Daten liefert.",
        "ports": {
            "VALID": "Datenprüfung (nur mit stale_min > 0): falsch, solange die Entität nicht verfügbar ist oder sich stale_min Minuten nicht gemeldet hat",
            "stale_min": "Minuten ohne Meldung, nach denen VALID falsch wird; 0 = keine Datenprüfung und kein Ausgang VALID",
            "unavail": "Nicht lesbarer Zustand: invalid = OUT ungültig (Standard); hold = letzten gültigen Wert behalten",
        },
    },
    "IN_LIGHT": {
        "title": "Eingang Lichtzustand",
        "text": "Liest den Zustand eines Lichts als ein Bündel: an, Helligkeit in %, Farbmodus und Farbe (ct in K, hs oder rgb). Es speist den Eingang STATE von LIGHT_CTRL oder die Eingänge S von LIGHT_SCENES.",
        "ports": {
            "OUT": "Bündel {on, bri 0..100, mode ct | hs | rgb | bri | onoff, ct, hs [Farbton, Sättigung], rgb}; nur die Farbe des aktiven Modus ist gesetzt; ungültig, solange nicht verfügbar",
            "VALID": "Datenprüfung (nur mit stale_min > 0): falsch, solange das Licht nicht verfügbar ist oder sich stale_min Minuten nicht gemeldet hat",
            "stale_min": "Minuten ohne Meldung, nach denen VALID falsch wird; 0 = keine Datenprüfung und kein Ausgang VALID",
            "unavail": "Nicht lesbarer Zustand: invalid = OUT ungültig (Standard); hold = letzten gültigen Wert behalten",
        },
    },
    "FORECAST": {
        "title": "Wetter-Vorhersage",
        "text": "Mittelwert, Median, Minimum, Maximum oder Summe aus Stundenwerten: hours_back Stunden Vergangenheit und hours_ahead Stunden stündliche Vorhersage aus einer Wetter-Entität oder einem Vorhersage-Sensor (DWD, Solcast, Open-Meteo). SERIES gibt die Vorhersagestunden an Planer-Bausteine weiter.",
        "ports": {
            "OUT": "Ergebnis inklusive Einstrahlungskorrektur (hält den letzten Wert, wenn "
            "der Abruf fehlschlägt)",
            "BASE": "Ergebnis ohne Einstrahlungskorrektur (nur Vorhersage)",
            "SUN": "Sonnenzuschlag in K: OUT − BASE, 0 bei solar_factor 0",
            "N": "Anzahl der verwendeten Stundenwerte (Stunden ohne Daten zählen nicht)",
            "VALID": "Wahr, wenn der letzte Abruf Werte geliefert hat (und die Quelle sich "
            "innerhalb von max_age_min gemeldet hat)",
            "SERIES": "Vorhersagestunden als Reihe für Planer-Bausteine: DATA {t0, step: 3600, v}, einstrahlungskorrigiert, ohne Vergangenheit",
            "until": "midnight = die Vorhersage endet um Mitternacht (Rest des Tages, z. B. "
            "heute noch erwartete PV-Energie mit function sum); leer = nur hours_ahead",
            "max_age_min": "VALID falsch, wenn sich die Quelle so viele Minuten nicht gemeldet hat (bei jedem Abruf geprüft); 0 = aus",
            "entity_id": "Wetter-Entität (weather.*) oder Sensor mit Vorhersage-Attribut "
            "(data, detailedHourly, wh_period …)",
            "field": "Größe der Wetter-Vorhersage, z. B. temperature; bei Sensoren ohne Bedeutung. wind_bearing: Grad oder Himmelsrichtungen",
            "history_entity": "Sensor für die Vergangenheit; leer = Attribut der Wetter-Entität",
            "hours_back": "Stunden zurück, 0 = keine (beide 0 = aktueller Wert)",
            "hours_ahead": "Stunden voraus, 0 = keine",
            "function": "mean = Mittelwert, median = Median, min, max, sum = Summe (z. B. "
            "PV-Energie in Wh über die Stunden)",
            "refresh_min": "Abrufintervall in Minuten, zur vollen Uhrzeit (15 = :00, :15, …)",
            "solar_field": "Einstrahlungsfeld der Vorhersage in W/m², z. B. sun_irradiance (DWD)",
            "solar_factor": "Einstrahlungskorrektur in K pro W/m², auf jede Vorhersagestunde addiert; 0 = aus",
            "attribute": "Vorhersage-Attribut eines Sensors (data, detailedHourly, detailedForecast, wh_period, watts); leer = das erste vorhandene",
            "more_entities": "Weitere Sensoren mit demselben Attribut, durch Komma getrennt, nach Zeit zusammengeführt",
        },
    },
    "IN_BOOL": {
        "title": "Eingang Binär",
        "text": "Liest einen Ein/Aus-Zustand aus einer Entität (on/off, true/false, home/not_home usw.). Tasten- und Ereignis-Entitäten liefern einen Impuls von 1 s je Druck. Mit stale_min zeigt der Ausgang VALID, ob die Entität noch Daten liefert.",
        "ports": {
            "VALID": "Datenprüfung (nur mit stale_min > 0): falsch, solange die Entität nicht verfügbar ist oder sich stale_min Minuten nicht gemeldet hat",
            "stale_min": "Minuten ohne Meldung, nach denen VALID falsch wird; 0 = keine Datenprüfung und kein Ausgang VALID",
            "unavail": "Nicht lesbarer Zustand: invalid = OUT ungültig (Standard); hold = letzten gültigen Wert behalten",
        },
    },
    "COVER": {
        "title": "Rollladen",
        "text": "Ein Baustein für einen Rollladen (Jalousie, Raffstore): liest Zustand, Position und Lamellenneigung und schreibt Position und Neigung wie ein Zahlenausgang (nur bei Änderung, mit deadband und min_interval_s, nie beim Plan-Start).",
        "ports": {
            "POS": "Anzufahrende Position in % (0 = geschlossen, 100 = offen); Ausgang: die "
            "gemeldete Position (`current_position`)",
            "TILT": "Zu setzende Lamellenneigung in %; Ausgang: die gemeldete Neigung "
            "(`current_tilt_position`)",
            "SAFE": "Sicherheitswert: solange wahr, werden POS und TILT sofort geschrieben, auch beim "
            "Planstart, und mit repeat_s wiederholt (z. B. Windschutz)",
            "STATE": "Zustand als Text: open, closed, opening oder closing (ungültig, solange "
            "nicht verfügbar)",
            "AVAILABLE": "Falsch, solange der Rollladen nicht verfügbar oder unbekannt ist",
            "entity_id": "Rollladen-Entität (cover.*)",
            "deadband": "Änderungen kleiner als dieser Wert werden nicht geschrieben",
            "min_interval_s": "Mindestabstand zwischen zwei Schreibvorgängen von Position oder "
            "Neigung in Sekunden",
        },
    },
    "OUT_REAL": {
        "title": "Ausgang Zahl",
        "text": "Schreibt eine Zahl in eine Entität, nur bei Änderung: einen Sollwert in einen Thermostat, eine Helligkeit in ein Licht, eine Position oder Lamellenneigung in einen Rollladen. Ein Totband und ein Mindestabstand begrenzen, wie oft geschrieben wird. Vor dem ersten gültigen Wert wird nichts geschrieben.",
        "ports": {
            "SAFE": "Sicherheitswert: solange wahr, wird IN sofort geschrieben (auch beim Planstart, ohne Totband und Mindestabstand) und bei jeder steigenden Flanke erneut; repeat_s wiederholt ihn. Unverdrahtet = falsch",
            "deadband": "Änderungen kleiner als dieser Wert werden nicht geschrieben",
            "min_interval_s": "Mindestabstand zwischen zwei Schreibvorgängen in Sekunden",
            "cover": "Nur cover.*: position = `cover.set_cover_position`, tilt = "
            "Lamellenneigung mit `cover.set_cover_tilt_position`, move = > 0 auf, < 0 zu, 0 stopp",
        },
    },
    "OUT_BOOL": {
        "title": "Ausgang Binär",
        "text": "Schaltet eine Entität ein oder aus, nur bei Änderung. Schreibt erst, nachdem der Wert einmal gültig war; ein unverbundenes IN schreibt nichts. Bei einem Rollladen öffnet 1 und schließt 0.",
        "ports": {
            "SAFE": "Sicherheitswert: solange wahr, wird IN sofort geschrieben (auch beim Planstart, ohne Totband und Mindestabstand) und bei jeder steigenden Flanke erneut; repeat_s wiederholt ihn. Unverdrahtet = falsch"
        },
    },
    "OUT_DATA": {
        "title": "Ausgang Aktion",
        "text": 'Ruft eine Home-Assistant-Aktion mit dem DATA-Wert (ein Dict) als Daten auf, nur bei Änderung, zum Beispiel `light.turn_on` mit `{"rgb_color": [255, 0, 0], "brightness_pct": 40}`. Die Entität ist das Ziel (leer = keins). Schreibt erst, nachdem der Wert einmal gültig war.',
        "ports": {
            "IN": "Daten der Aktion (Dict)",
            "service": "Aufzurufende Aktion, z. B. `light.turn_on`",
            "entity_id": "Ziel-Entität (leer = kein Ziel)",
            "min_interval_s": "Mindestabstand zwischen zwei Aufrufen in Sekunden",
        },
    },
    "ASK": {
        "title": "Frage",
        "text": "Stellt eine Frage mit zwei bis fünf Tasten auf dem Handy, unter Einstellungen → Reparaturen oder auf beiden und gibt die Antwort als Impuls an YES, NO, ALT, ALT2 oder ALT3 aus, oder TIMEOUT, wenn niemand rechtzeitig antwortet.",
        "ports": {
            "TRIG": "Steigende Flanke stellt die Frage (erneut)",
            "EN": "False zieht eine offene Frage zurück und sperrt neue (unverbunden = true)",
            "CANCEL": "True zieht eine offene Frage zurück und sperrt neue",
            "MSG": "Text der Frage (optional); ersetzt `message`, wenn verdrahtet und bei der steigenden Flanke von TRIG nicht leer",
            "YES": "Puls: mit dem ersten Knopf beantwortet",
            "NO": "Puls: mit dem zweiten Knopf beantwortet",
            "ALT": "Puls: mit dem dritten Knopf beantwortet (nur mit alt_label)",
            "ALT2": "Puls: mit dem vierten Knopf beantwortet (nur mit alt2_label)",
            "ALT3": "Puls: mit dem fünften Knopf beantwortet (nur mit alt3_label)",
            "TIMEOUT": "Puls: keine Antwort innerhalb von timeout_s",
            "OPEN": "True, solange die Frage auf eine Antwort wartet",
            "ANSWER": "Ergebnis der letzten Frage: yes, no, alt, alt2, alt3, timeout oder cancel",
            "channel": "push (Handy-Benachrichtigung), repair (Einstellungen → Reparaturen) oder both",
            "service": "Notify-Aktion(en) der Handys, z. B. `notify.mobile_app_pixel`, mehrere durch Kommas getrennt (push)",
            "title": "Titel der Benachrichtigung bzw. des Reparatur-Eintrags (optional)",
            "message": "Die Frage",
            "yes_label": "Beschriftung des ersten Knopfs",
            "no_label": "Beschriftung des zweiten Knopfs",
            "alt_label": "Beschriftung eines optionalen dritten Knopfs (leer = zwei Knöpfe)",
            "alt2_label": "Beschriftung eines optionalen vierten Knopfs (leer = keiner)",
            "alt3_label": "Beschriftung eines optionalen fünften Knopfs (leer = keiner)",
            "timeout_s": "Sekunden Wartezeit auf eine Antwort; -1 = automatisch (1800 mit push, keine bei nur repair), 0 = kein Zeitlimit",
            "tag": "Tag der Benachrichtigung (leer = einer pro Plan und Baustein); eine neue Frage ersetzt die alte",
            "clear": "Benachrichtigung auf dem Handy entfernen, wenn die Frage endet (Zeitlimit, anderswo beantwortet, zurückgezogen)",
        },
    },
    "BLINDS": {
        "title": "Jalousien",
        "text": "Die Automatik aller Jalousien eines Raums in einem Baustein: Sonnenschutz mit Lamellen, die der Sonne folgen, Fenstergeometrie, Hitze- und Wintermodus, Handfahrt, Tür, Privatsphäre, Windwächter, Nacht-Halt und Profile. Er schreibt keine Entitäten: Positionen und Lamellen verlassen ihn in `status` (auf COVER-Bausteine entbündeln).",
        "ports": {
            "env": "Raumsensoren und Positionen (Bündel, z. B. aus Bündeln)",
            "facade": "Fassade und Fenster (Baustein Balkon / Fassade)",
            "cfg": "Einstellungen der Art blind; unverdrahtet = die Standardwerte",
            "auto": "Eine steigende Flanke beendet Handposition, manuellen Privatsphäre-Halt und manuelles Profil und fährt auf das Ziel der Automatik; eine laufende Beschattung bleibt",
            "now": "Eine steigende Flanke: jetzt beschatten (beendet auch Handposition, close und manuellen Privatsphäre-Halt); die Beschattung wird gehalten bis Nacht, niemand zu Hause, Handfahrt oder auto",
            "close": "Eine steigende Flanke schließt die Jalousien samt Lamellen (z. B. Heimkehr im Dunkeln, Ja auf die Abendfrage); eine gekippte schließt nur die Lamellen",
            "privacy": "Eingang: eine steigende Flanke startet den manuellen Privatsphäre-Halt (nur auto beendet ihn). Ausgang: eine Jalousie bleibt aus Privatsphäre unten",
            "tilt_ofs": "Beschattungskorrektur der Lamellen in Prozentpunkten (+ = weiter geschlossen, - = offener), solange die Automatik beschattet; unbeschaltet = 0",
            "slats": "Eine steigende Flanke schließt die Lamellen einer gekippten Jalousie (Privatsphäre, keine Fahrt)",
            "blinds": "Die Jalousien: name, window, door, override (JSON-Liste, bis 8)",
            "profiles": "Beschattungsprofile (JSON-Liste, bis 8): {name, max_h, set}; set = Überschreibungen von Jalousie-Einstellungen, max_h = Stunden eines manuellen Profils (0 = unbegrenzt)",
            "profile": "Eingang: automatische Profilwahl (Index, 0 = Grundeinstellungen, z. B. 1 = abwesend); ungültig = 0. Ausgang: das aktive Profil (Index)",
            "profile_set": "Manuelles Profil (z. B. Kino): ein geänderter Wert >= 0 startet es; endet mit auto, profile_off oder max_h; negativ oder unverdrahtet = keins",
            "profile_off": "Eine steigende Flanke beendet das manuelle Profil (z. B. Fernseher aus): nur der Profil-Halt geht, Beschattung, manueller Privatsphäre-Halt und close bleiben",
            "lang": "Sprache der Push- und Begründungstexte",
            "title": "Titel der Push-Nachrichten (leer = Blinds / Jalousien)",
            "texts": "Eigene Texte: Schlüssel privacy, wind, wind_fail, wind_hand, why_windy ... (JSON)",
            "elev_dark": "Es ist dunkel, wenn die Sonne unter dieser Höhe steht (°)",
            "t_dark_min": "... so lange (min)",
            "privacy_wind_delay_min": "Wind beim Privatsphäre-Halt: hoch nach so vielen Minuten (Zucken am Anfang, 5 und 1 min vorher); endet der Windwächter früher, wird abgebrochen",
            "privacy_wind_now": "Böen ab diesem Wert (km/h) fahren auch beim Privatsphäre-Halt nach einmal Zucken hoch; 0 = Windgrenze + 20",
            "room": "Raumname im Auswahldialog der Zentralbausteine (leer = der Titel)",
            "status": "Befehle und Zustände je Jalousie und der Gruppe (Bündel, siehe Text)",
            "push": "Push-Nachricht {title, message} (Privatsphäre, Wind); {} zwischen den Nachrichten",
            "shade": "Eine Jalousie beschattet",
            "wind": "Windwächter bei einer Jalousie aktiv",
            "hand": "Eine Jalousie ist von Hand verstellt (die Automatik wartet; die Handposition steht über dem Windwächter)",
            "why": "Warum die Jalousien tun, was sie tun (Diagnose)",
            "profile_end": "Puls für eine Auswertung, wenn das manuelle Profil durch eine Flanke oder max_h endete (die Auswahl an profile_set zurücksetzen)",
        },
    },
}
