# ruff: noqa: E501  (text data)
"""German (secondary language) block descriptions; same keys as ``descriptions.py``.

A test checks that both languages describe every registered type and every port/param.
"""

from __future__ import annotations

from typing import Any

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
    "attribute": "Attribut statt Zustand lesen (leer = Zustand)",
    "match": "Nur IN_BOOL: 1, wenn der Text gleich ist (z. B. heat), sonst 0; leer = normal",
    "service": "Dienst zum Schreiben, z. B. `light.turn_on` (leer = passend zur Domäne)",
    "fallback": "Wert, der geschrieben wird, wenn der Eingang ungültig wird (leer = letzten Wert halten)",
    "step_s": "Rechenschritt in Sekunden (mindestens 0,01), solange sich der Ausgang bewegt "
    "(leer = automatisch: PT1 T/50, Rampe 1/100 der Restzeit, 1–60 s)",
}

_NET_COMMON_NO_DEV = (
    "Sendet nur, wenn sich IN ändert (mode change), und bei einer steigenden Flanke von TRIG, "
    "auch mit gleichem Wert (mode trigger: nur dann). Wartet nie: die Antwort kommt später und "
    "wird zu OK, STATUS und RESPONSE; ein fehlgeschlagenes Senden zeigt sich als "
    "Bausteinfehler mit dem Text in RESPONSE. Der zuletzt gesendete Wert bleibt gespeichert: "
    "nach einem Neustart wird nur ein anderer Wert gesendet. Ein unverbundenes IN sendet nichts. "
    "Im Backtest und in der Simulation "
    'wird nichts gesendet: die Sendungen werden aufgezeichnet und RESPONSE ist `{"simulated": '
    "true}`."
)
_NET_COMMON = (
    _NET_COMMON_NO_DEV + " Im Entwicklungsmodus ist der Baustein gesperrt (kein Netzwerk)."
)
_NET_PORTS: dict[str, str] = {
    "IN": "Zu sendender Wert (Daten oder Text)",
    "TRIG": "Steigende Flanke sendet IN erneut, auch unverändert",
    "OK": "Das letzte Senden hat geklappt",
    "mode": "change = jede Änderung von IN senden, trigger = nur bei steigender Flanke von TRIG "
    "senden",
    "min_interval_s": "Mindestabstand zwischen zwei Sendungen in Sekunden (ein neuerer Wert "
    "wartet)",
}

_NET_IN_COMMON = (
    "Jede Nachricht ist ein Ereignis an OUT (die angeschlossenen Bausteine rechnen erneut, "
    "auch wenn sie der vorigen gleicht); der Modus legt fest, was mit Nachrichten passiert, "
    "die gleichzeitig oder während der Belegtzeit (gap_s) ankommen, wie bei einem "
    "Nachrichtenkanal-Eingang. Nutzlastgröße und Nachrichten pro Sekunde sind begrenzt; "
    "verworfene Nachrichten zählt DROPPED. Bis zur ersten Nachricht ungültig; solange der "
    "Plan gestoppt oder das Blatt aus ist, wird nichts empfangen. Lauscht auch im "
    "Entwicklungsmodus. In einer Simulation oder einem Backtest wird nichts empfangen: "
    "Handwerte, Signale und Szenarien sind die Nachrichten."
)
_NET_IN_PORTS: dict[str, str] = {
    "OUT": "Zuletzt gelieferte Nachricht: JSON als Daten, sonst Text (siehe decode)",
    "DROPPED": "Seit dem Start verworfene Nachrichten (Absender nicht erlaubt, zu groß, "
    "Ratengrenze, nicht dekodierbar)",
    "decode": "Wie die Nutzlast zu OUT wird: auto = JSON, wenn es sich parsen lässt, sonst "
    "Text; text = immer Text (UTF-8); json = nur JSON, alles andere wird verworfen; hex = "
    "die Bytes als Hex-Ziffern",
    "rate_per_s": "Höchstzahl Nachrichten pro Sekunde (weitere werden verworfen und gezählt)",
    "mode": "Was mit mehreren Nachrichten gleichzeitig oder während der Belegtzeit passiert: latest = nur die neueste Nachricht zählt, von mehreren gleichzeitig kommt nur die letzte an (Standard); fifo = jede Nachricht in Ankunftsreihenfolge, jede in einer eigenen Berechnung, keine geht verloren (bis max_queue); pipeline = wie fifo, aber die nächste Nachricht erst gap_s Sekunden nach der vorigen, die übrigen warten; first = die erste Nachricht behalten, alle weiteren innerhalb von gap_s verwerfen; last_pending = während der Belegtzeit (gap_s) nur die neueste wartende Nachricht behalten und liefern, sobald frei",
    "gap_s": "Belegtzeit in Sekunden nach jeder gelieferten Nachricht (pipeline, first, last_pending; bei latest und fifo ohne Wirkung). 0 = belegt nur für Nachrichten, die im selben Moment ankommen",
    "max_queue": "Höchstzahl wartender Nachrichten (fifo, pipeline, 1–1000). Ist die Warteschlange voll, fällt die älteste weg und der Baustein zeigt einen Fehler, bis sie wieder leer ist",
}

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    # -- io -------------------------------------------------------------------
    "NOTE": {
        "title": "Notiz",
        "text": "Kommentar auf der Zeichenfläche. Der Text steht im Feld Kommentar, die Engine ignoriert den Baustein.",
        "ports": {"width": "Breite der Notiz in Pixel"},
    },
    "FRAME": {
        "title": "Bereich",
        "text": 'Durchsichtiger Rahmen mit großer Überschrift, um einen Teil eines Blatts zu beschriften (z. B. "Außentemperatur"). Die Überschrift steht im Feld Kommentar; verschieben an Überschrift oder Rand, Größe an der Ecke unten rechts ändern. Eingeklappt (Knopf links der Überschrift) erscheint der Bereich als ein Baustein mit seinen Bereichs-Anschlüssen als Anschlüssen und behält seinen Platz. Die Engine ignoriert den Baustein.',
        "ports": {
            "width": "Breite des Bereichs in Pixel",
            "height": "Höhe des Bereichs in Pixel",
            "collapsed": "Eingeklappt als ein Baustein dargestellt (Inhalt verborgen)",
        },
    },
    "AREA_IN_REAL": {
        "title": "Bereichs-Eingang (Zahl)",
        "text": "Benannter Eingang eines Bereichs: in einen Bereich legen und das Äußere an IN anschließen. Anordnen hält ihn am linken Rand des Bereichs, so liest sich der Bereich wie ein Baustein. Der Wert geht unverändert durch.",
        "ports": {
            "IN": "Wert von außerhalb des Bereichs",
            "OUT": "Derselbe Wert für die Bausteine im Bereich",
            "name": "Name des Anschlusses",
        },
    },
    "AREA_IN_BOOL": {
        "title": "Bereichs-Eingang (Binär)",
        "text": "Benannter Eingang eines Bereichs: in einen Bereich legen und das Äußere an IN anschließen. Anordnen hält ihn am linken Rand des Bereichs, so liest sich der Bereich wie ein Baustein. Der Wert geht unverändert durch.",
        "ports": {
            "IN": "Wert von außerhalb des Bereichs",
            "OUT": "Derselbe Wert für die Bausteine im Bereich",
            "name": "Name des Anschlusses",
        },
    },
    "AREA_OUT_REAL": {
        "title": "Bereichs-Ausgang (Zahl)",
        "text": "Benannter Ausgang eines Bereichs: in einen Bereich legen und das Äußere an OUT anschließen. Anordnen hält ihn am rechten Rand des Bereichs, so liest sich der Bereich wie ein Baustein. Der Wert geht unverändert durch.",
        "ports": {
            "IN": "Wert aus dem Bereich",
            "OUT": "Derselbe Wert für außerhalb",
            "name": "Name des Anschlusses",
        },
    },
    "AREA_OUT_BOOL": {
        "title": "Bereichs-Ausgang (Binär)",
        "text": "Benannter Ausgang eines Bereichs: in einen Bereich legen und das Äußere an OUT anschließen. Anordnen hält ihn am rechten Rand des Bereichs, so liest sich der Bereich wie ein Baustein. Der Wert geht unverändert durch.",
        "ports": {
            "IN": "Wert aus dem Bereich",
            "OUT": "Derselbe Wert für außerhalb",
            "name": "Name des Anschlusses",
        },
    },
    "REF_OUT_REAL": {
        "title": "Seitenverweis Ausgang (Zahl)",
        "text": "Stellt IN unter einem Namen bereit. Jeder Seitenverweis-Eingang mit gleichem Namen erhält den Wert, auf jedem Blatt und in jedem Plan. Ein unverbundenes IN stellt nichts bereit.",
        "ports": {
            "IN": "Bereitgestellter Wert",
            "name": "Name des Verweises, planübergreifend eindeutig",
        },
    },
    "REF_OUT_BOOL": {
        "title": "Seitenverweis Ausgang (Binär)",
        "text": "Stellt IN unter einem Namen bereit. Jeder Seitenverweis-Eingang mit gleichem Namen erhält den Wert, auf jedem Blatt und in jedem Plan. Ein unverbundenes IN stellt nichts bereit.",
        "ports": {
            "IN": "Bereitgestellter Wert",
            "name": "Name des Verweises, planübergreifend eindeutig",
        },
    },
    "REF_IN_REAL": {
        "title": "Seitenverweis Eingang (Zahl)",
        "text": "Liefert den Wert des Seitenverweis-Ausgangs mit gleichem Namen. Ohne laufende Quelle ist OUT ungültig.",
        "ports": {"OUT": "Wert des Verweises", "name": "Name des Verweises"},
    },
    "REF_IN_BOOL": {
        "title": "Seitenverweis Eingang (Binär)",
        "text": "Liefert den Wert des Seitenverweis-Ausgangs mit gleichem Namen. Ohne laufende Quelle ist OUT ungültig.",
        "ports": {"OUT": "Wert des Verweises", "name": "Name des Verweises"},
    },
    "REF_OUT_TEXT": {
        "title": "Nachrichtenkanal Ausgang (Text)",
        "text": "Schickt IN als Nachricht an jeden Nachrichtenkanal-Eingang mit gleichem Namen, auf jedem Blatt und in jedem Plan. Mehrere Ausgänge dürfen denselben Namen haben (z. B. ein Benachrichtigungskanal für alle Pläne). Gesendet werden nur Änderungen: nicht der Wert beim Planstart und kein ungültiger Wert. Dieselbe Nachricht zweimal hintereinander wird einmal gesendet; ein Ausgang, der direkt an einem Nachrichtenkanal-Eingang hängt, leitet jede Nachricht weiter, die dieser liefert.",
        "ports": {"IN": "Nachricht", "name": "Name des Kanals"},
    },
    "REF_OUT_DATA": {
        "title": "Nachrichtenkanal Ausgang (Daten)",
        "text": "Schickt IN als Nachricht an jeden Nachrichtenkanal-Eingang mit gleichem Namen, auf jedem Blatt und in jedem Plan. Mehrere Ausgänge dürfen denselben Namen haben (z. B. ein Benachrichtigungskanal für alle Pläne). Gesendet werden nur Änderungen: nicht der Wert beim Planstart und kein ungültiger Wert. Dieselbe Nachricht zweimal hintereinander wird einmal gesendet; ein Ausgang, der direkt an einem Nachrichtenkanal-Eingang hängt, leitet jede Nachricht weiter, die dieser liefert.",
        "ports": {"IN": "Nachricht", "name": "Name des Kanals"},
    },
    "REF_IN_TEXT": {
        "title": "Nachrichtenkanal Eingang (Text)",
        "text": "Liefert die Nachrichten, die ein Nachrichtenkanal-Ausgang mit gleichem Namen an diesen Kanal schickt, auf jedem Blatt und in jedem Plan. Bis zur ersten Nachricht nach dem Planstart ungültig. Der Modus legt fest, was mit Nachrichten passiert, die gleichzeitig ankommen oder während der Eingang noch mit der vorigen beschäftigt ist (Belegtzeit gap_s): latest behält nur die neueste, fifo und pipeline liefern jede Nachricht nacheinander, first und last_pending verwerfen Nachrichten, solange er belegt ist. Jede gelieferte Nachricht ist ein Ereignis: die an OUT angeschlossenen Bausteine rechnen erneut, auch wenn sie der vorigen gleicht. Wartende Nachrichten werden nicht gespeichert: sie verfallen, wenn der Plan stoppt oder das Blatt ausgeschaltet wird, und solange er gestoppt oder aus ist, kommt nichts an.",
        "ports": {
            "OUT": "Zuletzt gelieferte Nachricht",
            "name": "Name des Kanals",
            "mode": "Was mit mehreren Nachrichten gleichzeitig oder während der Belegtzeit passiert: latest = nur die neueste Nachricht zählt, von mehreren gleichzeitig kommt nur die letzte an (Standard); fifo = jede Nachricht in Ankunftsreihenfolge, jede in einer eigenen Berechnung, keine geht verloren (bis max_queue); pipeline = wie fifo, aber die nächste Nachricht erst gap_s Sekunden nach der vorigen, die übrigen warten; first = die erste Nachricht behalten, alle weiteren innerhalb von gap_s verwerfen; last_pending = während der Belegtzeit (gap_s) nur die neueste wartende Nachricht behalten und liefern, sobald frei",
            "gap_s": "Belegtzeit in Sekunden nach jeder gelieferten Nachricht (pipeline, first, last_pending; bei latest und fifo ohne Wirkung). 0 = belegt nur für Nachrichten, die im selben Moment ankommen",
            "max_queue": "Höchstzahl wartender Nachrichten (fifo, pipeline, 1–1000). Ist die Warteschlange voll, fällt die älteste weg und der Baustein zeigt einen Fehler, bis sie wieder leer ist",
        },
    },
    "REF_IN_DATA": {
        "title": "Nachrichtenkanal Eingang (Daten)",
        "text": "Liefert die Nachrichten, die ein Nachrichtenkanal-Ausgang mit gleichem Namen an diesen Kanal schickt, auf jedem Blatt und in jedem Plan. Bis zur ersten Nachricht nach dem Planstart ungültig. Der Modus legt fest, was mit Nachrichten passiert, die gleichzeitig ankommen oder während der Eingang noch mit der vorigen beschäftigt ist (Belegtzeit gap_s): latest behält nur die neueste, fifo und pipeline liefern jede Nachricht nacheinander, first und last_pending verwerfen Nachrichten, solange er belegt ist. Jede gelieferte Nachricht ist ein Ereignis: die an OUT angeschlossenen Bausteine rechnen erneut, auch wenn sie der vorigen gleicht. Wartende Nachrichten werden nicht gespeichert: sie verfallen, wenn der Plan stoppt oder das Blatt ausgeschaltet wird, und solange er gestoppt oder aus ist, kommt nichts an.",
        "ports": {
            "OUT": "Zuletzt gelieferte Nachricht",
            "name": "Name des Kanals",
            "mode": "Was mit mehreren Nachrichten gleichzeitig oder während der Belegtzeit passiert: latest = nur die neueste Nachricht zählt, von mehreren gleichzeitig kommt nur die letzte an (Standard); fifo = jede Nachricht in Ankunftsreihenfolge, jede in einer eigenen Berechnung, keine geht verloren (bis max_queue); pipeline = wie fifo, aber die nächste Nachricht erst gap_s Sekunden nach der vorigen, die übrigen warten; first = die erste Nachricht behalten, alle weiteren innerhalb von gap_s verwerfen; last_pending = während der Belegtzeit (gap_s) nur die neueste wartende Nachricht behalten und liefern, sobald frei",
            "gap_s": "Belegtzeit in Sekunden nach jeder gelieferten Nachricht (pipeline, first, last_pending; bei latest und fifo ohne Wirkung). 0 = belegt nur für Nachrichten, die im selben Moment ankommen",
            "max_queue": "Höchstzahl wartender Nachrichten (fifo, pipeline, 1–1000). Ist die Warteschlange voll, fällt die älteste weg und der Baustein zeigt einen Fehler, bis sie wieder leer ist",
        },
    },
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
    "COLOR": {
        "title": "Farbe",
        "text": "Mischt eine Farbe aus Rot, Grün und Blau (je 0–255). Unverdrahtete Kanäle sind Konstanten, eingestellt mit dem Farbmischer in den Eigenschaften (Farbwähler, Schieberegler, Hex-Code); der Baustein zeigt die Farbe als Farbfeld, online die aktuelle. Die Kanäle werden auf 0–255 begrenzt und gerundet. RGB passt direkt zu `light.turn_on` (über `OUT_DATA` oder einen Python-Baustein), HEX ist die Farbe als Text (`#ff8000`). Ein ungültiger Kanal macht alle Ausgänge ungültig.",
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
        "text": "Mischt eine Lichtfarbe aus Rot, Grün, Blau, Kaltweiß und Warmweiß (je 0–255) und einer Helligkeit in % (0–100), für Lampen mit RGBWW-Farbmodus. Unverdrahtete Kanäle sind Konstanten, eingestellt mit dem Farbmischer in den Eigenschaften (Farbwähler und Hex-Code für RGB, Schieberegler für jeden Kanal); der Baustein zeigt eine Annäherung des Lichts als Farbfeld, online das aktuelle. Die Kanäle werden begrenzt und gerundet. LIGHT passt direkt zu `light.turn_on` (über `OUT_DATA` oder einen Python-Baustein), HEX ist der RGB-Anteil als Text (`#ff8000`). Ein ungültiger Kanal macht alle Ausgänge ungültig.",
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
        "text": "Liest eine Zahl aus einer Entität (z. B. Temperatur). "
        "Nicht lesbare Zustände wie `unavailable` ergeben einen ungültigen Wert. "
        "light.*: Helligkeit in % (0 = aus), wie `OUT_REAL` sie schreibt.",
        "ports": {},
    },
    "FORECAST": {
        "title": "Wetter-Vorhersage",
        "text": "Bildet Mittelwert, Minimum oder Maximum aus Stundenwerten: hours_back Stunden "
        "Vergangenheit (Recorder) und hours_ahead Stunden stündliche Vorhersage. Quelle ist "
        "eine Wetter-Entität (Größe über field) oder ein Vorhersage-Sensor, z. B. DWD "
        "(Attribut data), Solcast (detailedHourly, kW) oder Open-Meteo Solar Forecast "
        "(wh_period, watts); feinere Werte werden je Stunde gemittelt. Sind hours_back und hours_ahead 0, liefert er den aktuellen Wert. Wird alle refresh_min Minuten neu abgerufen.",
        "ports": {
            "OUT": "Ergebnis inklusive Einstrahlungskorrektur (hält den letzten Wert, wenn "
            "der Abruf fehlschlägt)",
            "BASE": "Ergebnis ohne Einstrahlungskorrektur (nur Vorhersage)",
            "SUN": "Sonnenzuschlag in K: OUT − BASE, 0 bei solar_factor 0",
            "N": "Anzahl der verwendeten Stundenwerte",
            "VALID": "Wahr, wenn der letzte Abruf Werte geliefert hat",
            "entity_id": "Wetter-Entität (weather.*) oder Sensor mit Vorhersage-Attribut "
            "(data, detailedHourly, wh_period …)",
            "field": "Größe aus der Wetter-Vorhersage, z. B. temperature; bei Sensoren ohne "
            "Bedeutung. wind_bearing akzeptiert Grad oder Himmelsrichtungen (N, SSW, O/E …) und "
            "wird als Richtung gemittelt",
            "history_entity": "Sensor für die Vergangenheit; leer = Attribut der Wetter-Entität",
            "hours_back": "Stunden zurück, 0 = keine (beide 0 = aktueller Wert)",
            "hours_ahead": "Stunden voraus, 0 = keine",
            "function": "mean = Mittelwert, median = Median, min, max",
            "refresh_min": "Abrufintervall in Minuten",
            "solar_field": "Einstrahlungsfeld der Vorhersage in W/m², z. B. sun_irradiance (DWD)",
            "solar_factor": "Einstrahlungskorrektur in K pro W/m², wird auf jede Vorhersagestunde "
            "addiert (0,0125: 20 °C bei 800 W/m² zählen wie 30 °C); 0 = aus. Vergangene Stunden "
            "bleiben unkorrigiert",
            "attribute": "Vorhersage-Attribut eines Sensors: data (DWD), detailedHourly oder "
            "detailedForecast (Solcast), wh_period oder watts (Open-Meteo Solar Forecast); "
            "leer = das erste vorhandene",
            "more_entities": "Weitere Sensoren mit demselben Attribut, durch Komma getrennt, "
            "nach Zeit zusammengeführt, z. B. der Morgen-Sensor von Solcast oder Open-Meteo für "
            "ein Fenster über Mitternacht",
        },
    },
    "IN_BOOL": {
        "title": "Eingang Binär",
        "text": "Liest einen Ein/Aus-Zustand aus einer Entität "
        "(on/off, true/false, home/not_home usw.).",
        "ports": {},
    },
    "OUT_REAL": {
        "title": "Ausgang Zahl",
        "text": "Schreibt eine Zahl in eine Entität, nur bei Änderung. "
        "Schreibt erst, nachdem der Wert einmal gültig war; ein unverbundenes IN schreibt "
        "nichts. climate.*: Solltemperatur; light.*: Helligkeit in % (0 = aus).",
        "ports": {
            "deadband": "Änderungen kleiner als dieser Wert werden nicht geschrieben",
            "min_interval_s": "Mindestabstand zwischen zwei Schreibvorgängen in Sekunden",
        },
    },
    "OUT_BOOL": {
        "title": "Ausgang Binär",
        "text": "Schaltet eine Entität ein oder aus, nur bei Änderung. "
        "Schreibt erst, nachdem der Wert einmal gültig war; ein unverbundenes IN schreibt nichts.",
        "ports": {},
    },
    "OUT_DATA": {
        "title": "Ausgang Aktion",
        "text": "Ruft eine Home-Assistant-Aktion mit dem DATA-Wert (ein Dict) als Daten auf, "
        "nur bei Änderung, z. B. `light.turn_on` mit "
        '`{"rgb_color": [255, 0, 0], "brightness_pct": 40}`. '
        "Die Entität ist das Ziel (leer = keins, z. B. für `notify.*`); Zielangaben wie "
        "entity_id in den Daten werden abgelehnt. Schreibt erst, nachdem der Wert einmal gültig war; "
        "ein unverbundenes IN sendet nichts. "
        "Die zuletzt gesendeten Daten bleiben gespeichert: nach einem Neustart wird nur gesendet, "
        "was sich unterscheidet (Speichern ausschalten, um bei jedem Start zu senden). Im "
        "Entwicklungsmodus muss die Aktion zur Domäne der Test-Entität gehören.",
        "ports": {
            "IN": "Daten der Aktion (Dict)",
            "service": "Aufzurufende Aktion, z. B. `light.turn_on`",
            "entity_id": "Ziel-Entität (leer = kein Ziel)",
            "min_interval_s": "Mindestabstand zwischen zwei Aufrufen in Sekunden",
        },
    },
    # -- network --------------------------------------------------------------
    "NET_HTTP": {
        "title": "HTTP-Anfrage",
        "text": "Sendet eine HTTP-Anfrage an eine URL mit IN als Inhalt: ein Dict oder eine "
        "Liste als JSON, Text als reiner Text, ein leeres Dict ohne Inhalt; GET setzt ein Dict "
        "in die Query. STATUS ist der HTTP-Statuscode, RESPONSE die Antwort (JSON, wenn es "
        "sich lesen lässt, sonst Text), OK wahr bei 2xx. " + _NET_COMMON,
        "ports": {
            **_NET_PORTS,
            "STATUS": "HTTP-Statuscode (0 = keine Antwort)",
            "RESPONSE": "Antwort des Servers (JSON als Daten, sonst Text)",
            "url": "URL, `http://` oder `https://`",
            "method": "HTTP-Methode",
            "headers": "HTTP-Header als Dict Name: Wert, z. B. "
            '`{"Authorization": "Bearer …"}` (in der Diagnose verborgen)',
            "timeout_s": "Nach so vielen Sekunden aufgeben",
        },
    },
    "NET_UDP": {
        "title": "UDP senden",
        "text": "Sendet IN als UDP-Datagramm an Host:Port: Text als UTF-8 (oder aus base64 bzw. "
        "hex dekodiert, siehe encoding), ein Dict als kompaktes JSON, eine Liste als ein "
        "Datagramm je Eintrag. STATUS ist die Zahl gesendeter Datagramme; mit Wartezeit ist "
        "RESPONSE die erste Antwort. " + _NET_COMMON,
        "ports": {
            **_NET_PORTS,
            "STATUS": "Gesendete Datagramme (0 = fehlgeschlagen)",
            "RESPONSE": "Antwort innerhalb der Wartezeit (JSON als Daten, sonst Text)",
            "host": "Hostname oder IP-Adresse",
            "port": "UDP-Port",
            "encoding": "Wie Texteinträge zu Bytes werden: text (UTF-8), base64 oder hex",
            "split_list": "Eine Liste ist ein Datagramm je Eintrag (aus: die Liste als ein "
            "JSON-Datagramm)",
            "wait_reply_s": "So lange auf eine Antwort warten (0 = nicht warten)",
        },
    },
    "NET_MQTT": {
        "title": "MQTT veröffentlichen",
        "text": "Veröffentlicht IN auf einem MQTT-Topic über die MQTT-Integration von Home "
        "Assistant (sie muss eingerichtet sein, sonst zeigt der Baustein einen Fehler): Text "
        "unverändert, alles andere als JSON. STATUS ist 1 nach dem Veröffentlichen. Im "
        "Entwicklungsmodus sind nur Topics erlaubt, die mit `yaac_test/` beginnen. "
        + _NET_COMMON_NO_DEV,
        "ports": {
            **_NET_PORTS,
            "STATUS": "1 = veröffentlicht, 0 = fehlgeschlagen",
            "RESPONSE": "Leer oder der Fehler",
            "topic": "MQTT-Topic (keine Platzhalter)",
            "qos": "Dienstgüte 0, 1 oder 2",
            "retain": "Der Broker behält die Nachricht für neue Abonnenten",
        },
    },
    "NET_WS": {
        "title": "WebSocket",
        "text": "Hält eine WebSocket-Verbindung zur URL, solange der Plan läuft (verbindet sich "
        "nach einem Abbruch mit wachsender Pause neu), und sendet IN darüber: Text als "
        "Textnachricht, ein Dict als JSON, eine Liste als eine Nachricht je Eintrag. RESPONSE "
        "ist die zuletzt empfangene Nachricht. " + _NET_COMMON,
        "ports": {
            **_NET_PORTS,
            "STATUS": "Gesendete Nachrichten (0 = fehlgeschlagen)",
            "RESPONSE": "Zuletzt empfangene Nachricht (JSON als Daten, sonst Text)",
            "url": "URL, `ws://` oder `wss://`",
            "headers": "HTTP-Header der Verbindung als Dict Name: Wert (in der Diagnose verborgen)",
            "encoding": "Wie Texteinträge gesendet werden: text als Textnachricht, base64 oder "
            "hex als Binärnachricht",
            "split_list": "Eine Liste ist eine Nachricht je Eintrag (aus: die Liste als eine "
            "JSON-Nachricht)",
            "timeout_s": "Verbinden oder Senden nach so vielen Sekunden aufgeben",
        },
    },
    "NET_TCP": {
        "title": "TCP senden",
        "text": "Hält eine TCP-Verbindung zu Host:Port, solange der Plan läuft (verbindet sich "
        "nach einem Abbruch mit wachsender Pause neu), und sendet IN darüber: Text als UTF-8 "
        "(oder aus base64 bzw. hex dekodiert), ein Dict als JSON, eine Liste als eine "
        "Nachricht je Eintrag. RESPONSE ist die zuletzt empfangene Zeile (bzw. das letzte "
        "Stück). " + _NET_COMMON,
        "ports": {
            **_NET_PORTS,
            "STATUS": "Gesendete Nachrichten (0 = fehlgeschlagen)",
            "RESPONSE": "Zuletzt empfangene Zeile (JSON als Daten, sonst Text)",
            "host": "Hostname oder IP-Adresse",
            "port": "TCP-Port",
            "encoding": "Wie Texteinträge zu Bytes werden: text (UTF-8), base64 oder hex",
            "split_list": "Eine Liste ist eine Nachricht je Eintrag (aus: die Liste als eine "
            "JSON-Nachricht)",
            "newline": "Jede Nachricht endet mit einem Zeilenumbruch, Antworten werden als "
            "Zeilen gelesen",
            "timeout_s": "Verbinden oder Senden nach so vielen Sekunden aufgeben",
        },
    },
    "NET_MQTT_IN": {
        "title": "MQTT empfangen",
        "text": "Empfängt die Nachrichten eines MQTT-Topics (Platzhalter `+` und `#` erlaubt) "
        "über die MQTT-Integration von Home Assistant (sie muss eingerichtet sein, sonst zeigt "
        "der Baustein einen Fehler). " + _NET_IN_COMMON,
        "ports": {
            **_NET_IN_PORTS,
            "TOPIC": "Topic der Nachricht (bei Platzhaltern: das tatsächliche Topic)",
            "RETAIN": "Die Nachricht war beim Broker gespeichert (retained, beim Abonnieren "
            "geschickt)",
            "topic": "MQTT-Topic, Platzhalter `+` (eine Ebene) und `#` (alle Ebenen darunter, "
            "zuletzt) erlaubt",
            "qos": "Dienstgüte des Abonnements 0, 1 oder 2",
            "retained": "Gespeicherte Nachrichten liefern, die der Broker beim Abonnieren "
            "schickt (aus: ignorieren)",
            "max_bytes": "Größte Nutzlast in Bytes (größere Nachrichten werden verworfen und "
            "gezählt)",
        },
    },
    "NET_UDP_IN": {
        "title": "UDP empfangen",
        "text": "Lauscht auf UDP-Datagramme an einem Port (1024–65535) des Home-Assistant-"
        "Hosts, z. B. von einem Sensor oder Skript. Nur Absender aus der Erlaubt-Liste werden "
        "angenommen (Standard: private Netze), andere verworfen und gezählt. Mehrere Bausteine "
        "dürfen auf derselben Adresse und demselben Port lauschen: sie teilen sich den Socket, "
        "jeder bekommt jedes Datagramm (mit eigener Erlaubt-Liste und eigenen Grenzen). Ein "
        "von einem anderen Programm belegter Port erscheint als Bausteinfehler. " + _NET_IN_COMMON,
        "ports": {
            **_NET_IN_PORTS,
            "FROM": "Absender der Nachricht als ip:port",
            "port": "UDP-Port, auf dem gelauscht wird (1024–65535)",
            "bind": "Lokale Adresse: 0.0.0.0 = alle IPv4-Schnittstellen, :: = alle IPv6, oder "
            "eine Adresse des Hosts",
            "allow": "Erlaubte Absender: IP-Adressen oder Netze (CIDR, z. B. "
            "`192.168.1.0/24`), durch Komma getrennt. Leer = nur private Netze (10/8, "
            "172.16/12, 192.168/16, 127/8, IPv6 link-local und ULA)",
            "max_bytes": "Größtes Datagramm in Bytes (größere werden verworfen und gezählt)",
        },
    },
    "NET_WEBHOOK": {
        "title": "Webhook empfangen",
        "text": "Empfängt HTTP-Anfragen an einen Home-Assistant-Webhook, URL "
        "`<HA-Adresse>/api/webhook/<webhook_id>` (im Bausteindialog mit Kopierknopf). Die Id "
        "ist ein zufälliges Geheimnis, erzeugt beim Anlegen des Bausteins: wer sie kennt, kann "
        "senden, also wie ein Passwort weitergeben; sie muss über alle Pläne eindeutig sein. "
        "OUT ist der Body (JSON als Daten, sonst Text); eine Anfrage ohne Body (GET) liefert "
        'die Query-Parameter. Die Antwort ist 200 `{"ok": true}`; 405 für eine nicht '
        "erlaubte Methode, 413 für einen zu großen Body, 429 über der Ratengrenze, 400 für "
        "einen nicht dekodierbaren Body. Mit local_only werden Anfragen von außerhalb des "
        "lokalen Netzes ignoriert. " + _NET_IN_COMMON,
        "ports": {
            **_NET_IN_PORTS,
            "QUERY": "Query-Parameter der URL als Dict",
            "METHOD": "HTTP-Methode der Anfrage",
            "webhook_id": "Geheimer Teil der URL (16–128 Buchstaben, Ziffern, _ oder -), "
            "zufällig erzeugt; über alle Pläne eindeutig",
            "local_only": "Nur Anfragen aus dem lokalen Netz annehmen (aus: auch aus dem "
            "Internet, z. B. über Nabu Casa)",
            "methods": "Erlaubte HTTP-Methoden, durch Komma getrennt: POST, PUT, GET",
            "max_bytes": "Größter Body in Bytes (größere Anfragen bekommen 413 und werden gezählt)",
        },
    },
    # -- logic ----------------------------------------------------------------
    "AND": {
        "title": "UND",
        "text": "Wahr, wenn alle Eingänge wahr sind. Offene Eingänge zählen als wahr.",
        "ports": {},
    },
    "OR": {
        "title": "ODER",
        "text": "Wahr, wenn mindestens ein Eingang wahr ist. Offene Eingänge zählen als falsch.",
        "ports": {},
    },
    "NOT": {"title": "NICHT", "text": "Kehrt den Eingang um.", "ports": {}},
    "XOR": {
        "title": "Exklusiv-ODER",
        "text": "Wahr, wenn genau ein Eingang wahr ist.",
        "ports": {},
    },
    "SR": {
        "title": "Speicher, Setzen dominant",
        "text": "S1 setzt Q1, R setzt zurück. Sind beide wahr, gewinnt Setzen.",
        "ports": {"S1": "Setzen (dominant)", "R": "Rücksetzen", "Q1": "Gespeicherter Zustand"},
    },
    "RS": {
        "title": "Speicher, Rücksetzen dominant",
        "text": "S setzt Q1, R1 setzt zurück. Sind beide wahr, gewinnt Rücksetzen.",
        "ports": {"S": "Setzen", "R1": "Rücksetzen (dominant)", "Q1": "Gespeicherter Zustand"},
    },
    # -- timer ----------------------------------------------------------------
    "CLOCK": {
        "title": "Uhrzeit",
        "text": "Aktuelle Ortszeit (Zeitzone aus Home Assistant) als Zahlen für eigene Vergleiche.",
        "ports": {
            "HOUR": "Uhrzeit in Stunden mit Nachkommastellen, 6,5 = 06:30",
            "WDAY": "Wochentag, 1 = Montag … 7 = Sonntag",
            "WEEKEND": "Wahr am Samstag und Sonntag",
            "step_s": "Aktualisierung in Sekunden",
        },
    },
    "TIME_WINDOW": {
        "title": "Zeitfenster",
        "text": "Q ist von EIN bis AUS wahr, nur an den gewählten Tagen. Liegt AUS vor EIN "
        "(z. B. 22:00–06:00), läuft das Fenster über Mitternacht; der Tag zählt ab EIN. "
        "EIN = AUS: ganzer Tag.",
        "ports": {
            "ON": "Einschaltzeit, z. B. 06:00",
            "OFF": "Ausschaltzeit, z. B. 22:00",
            "DAYS": "Tage, z. B. Mo-Fr oder Sa,So; leer = täglich",
        },
    },
    "SCHEDULE": {
        "title": "Wochenprogramm",
        "text": "Schaltpunkte „Tage Uhrzeit=Wert“, durch ; getrennt, z. B. "
        "Mo-Fr 06:30=21; Mo-Fr 22:00=18; Sa,So 08:00=21. OUT hat den Wert des "
        "zuletzt erreichten Schaltpunkts, Q ist wahr bei Wert ≠ 0.",
        "ports": {
            "PROGRAM": "Schaltpunkte, z. B. Mo-Fr 06:30=21; 22:00=18 (ohne Tage = täglich)",
            "OUT": "Wert des zuletzt erreichten Schaltpunkts",
            "Q": "Wahr, wenn OUT ≠ 0",
        },
    },
    "SUN": {
        "title": "Sonne",
        "text": "Sonnenstand am Home-Assistant-Standort. DAY ist zwischen Sonnenaufgang "
        "und -untergang wahr, jeweils um den Versatz verschoben (negativ = früher).",
        "ports": {
            "DAY": "Wahr zwischen Sonnenaufgang und -untergang (mit Versatz)",
            "ELEV": "Sonnenhöhe in Grad (negativ = unter dem Horizont)",
            "AZ": "Sonnenazimut in Grad: 0 = Nord, 90 = Ost, 180 = Süd, 270 = West",
            "RISE": "Sonnenaufgang heute in Stunden (6,5 = 06:30)",
            "SET": "Sonnenuntergang heute in Stunden",
            "RISE_OFFSET_MIN": "Versatz des Aufgangs in Minuten",
            "SET_OFFSET_MIN": "Versatz des Untergangs in Minuten",
            "step_s": "Aktualisierung von ELEV/AZ in Sekunden",
        },
    },
    "TON": {
        "title": "Einschaltverzögerung",
        "text": "Q wird wahr, wenn IN ununterbrochen PT Sekunden "
        "wahr war. Fällt IN ab, wird Q sofort falsch.",
        "ports": {},
    },
    "TOF": {
        "title": "Ausschaltverzögerung",
        "text": "Q folgt einem steigenden IN sofort und bleibt nach "
        "dem Abfallen von IN noch PT Sekunden wahr.",
        "ports": {},
    },
    "TP": {
        "title": "Impuls",
        "text": "Eine steigende Flanke an IN erzeugt einen Impuls von PT Sekunden. "
        "Während des Impulses wird nicht neu gestartet.",
        "ports": {},
    },
    "R_TRIG": {
        "title": "Steigende Flanke",
        "text": "Q ist für einen Rechenschritt wahr, wenn IN von falsch auf wahr wechselt.",
        "ports": {},
    },
    "F_TRIG": {
        "title": "Fallende Flanke",
        "text": "Q ist für einen Rechenschritt wahr, wenn IN von wahr auf falsch wechselt.",
        "ports": {},
    },
    # -- compare --------------------------------------------------------------
    "GT": {"title": "Größer", "text": "Wahr, wenn IN1 > IN2.", "ports": {}},
    "LT": {"title": "Kleiner", "text": "Wahr, wenn IN1 < IN2.", "ports": {}},
    "EQ": {
        "title": "Gleich",
        "text": "Wahr, wenn IN1 und IN2 höchstens um eps voneinander abweichen.",
        "ports": {"eps": "Erlaubte Abweichung (0 = exakt gleich)"},
    },
    # -- math -----------------------------------------------------------------
    "ADD": {"title": "Addition", "text": "Summe aller Eingänge.", "ports": {}},
    "AVG": {"title": "Mittelwert", "text": "Arithmetisches Mittel aller Eingänge.", "ports": {}},
    "SUB": {"title": "Subtraktion", "text": "OUT = IN1 − IN2.", "ports": {}},
    "MUL": {
        "title": "Multiplikation",
        "text": "Produkt aller Eingänge. Offene Eingänge zählen als 1.",
        "ports": {},
    },
    "DIV": {
        "title": "Division",
        "text": "OUT = IN1 ÷ IN2. Bei Division durch 0 ist der Ausgang ungültig.",
        "ports": {"IN1": "Dividend", "IN2": "Divisor"},
    },
    "MIN": {"title": "Minimum", "text": "Der kleinste aller Eingänge.", "ports": {}},
    "MAX": {"title": "Maximum", "text": "Der größte aller Eingänge.", "ports": {}},
    "LIMIT": {
        "title": "Begrenzer",
        "text": "Begrenzt IN auf den Bereich MIN … MAX. Ist MIN > MAX, ist der Ausgang ungültig.",
        "ports": {"MIN": "Untere Grenze", "MAX": "Obere Grenze"},
    },
    "ROUND": {
        "title": "Runden",
        "text": "Rundet IN auf ein Vielfaches von STEP: 1 = ganze Zahl, 0,5 = halbe Schritte, "
        "0,1 = eine Nachkommastelle. MODE: nearest = kaufmännisch (2,5 → 3), up = auf, down = ab.",
        "ports": {
            "STEP": "Raster, z. B. 1, 0,5 oder 0,1 (≤ 0 = nicht runden)",
            "MODE": "nearest, up oder down",
        },
    },
    "ABS": {"title": "Betrag", "text": "Betrag von IN (Vorzeichen entfernt).", "ports": {}},
    "SIGN": {"title": "Vorzeichen", "text": "−1, 0 oder 1 je nach Vorzeichen von IN.", "ports": {}},
    "SQRT": {"title": "Wurzel", "text": "Quadratwurzel von IN. IN < 0 → ungültig.", "ports": {}},
    "EXP": {"title": "Exponentialfunktion", "text": "e hoch IN.", "ports": {}},
    "LN": {"title": "Natürlicher Logarithmus", "text": "ln(IN). IN ≤ 0 → ungültig.", "ports": {}},
    "LOG10": {"title": "Zehnerlogarithmus", "text": "log₁₀(IN). IN ≤ 0 → ungültig.", "ports": {}},
    "SIN": {"title": "Sinus", "text": "Sinus von IN in Grad.", "ports": {}},
    "COS": {"title": "Kosinus", "text": "Kosinus von IN in Grad.", "ports": {}},
    "POW": {
        "title": "Potenz",
        "text": "IN1 hoch IN2. Ungültig, wenn nicht definiert (z. B. negative Basis mit gebrochenem Exponenten).",
        "ports": {"IN1": "Basis", "IN2": "Exponent"},
    },
    "MOD": {
        "title": "Modulo (Rest)",
        "text": "Rest von IN1 / IN2 mit dem Vorzeichen von IN2 (−1 mod 24 = 23). IN2 = 0 → ungültig.",
        "ports": {"IN1": "Dividend", "IN2": "Divisor"},
    },
    "HYPOT": {
        "title": "Vektorlänge",
        "text": "√(IN1² + IN2²), z. B. Windgeschwindigkeit aus zwei Komponenten.",
        "ports": {},
    },
    "ATAN2": {
        "title": "Winkel",
        "text": "Winkel des Vektors (X, Y) in Grad 0…360 (0 = +X, 90 = +Y). X = Y = 0 → ungültig.",
        "ports": {"Y": "Y-Komponente", "X": "X-Komponente"},
    },
    "INTERP": {
        "title": "Kennlinie",
        "text": "Lineare Interpolation zwischen Stützpunkten x:y, außerhalb konstant. Beispiel Heizkurve: -10:55; 0:45; 10:35; 20:25.",
        "ports": {"POINTS": "Stützpunkte x:y, durch ; getrennt, x aufsteigend"},
    },
    "DEWPOINT": {
        "title": "Taupunkt",
        "text": "Taupunkt in °C aus Temperatur und relativer Feuchte (Magnus-Formel). RH außerhalb 0…100 % → ungültig.",
        "ports": {"T": "Temperatur in °C", "RH": "Relative Feuchte in %", "OUT": "Taupunkt in °C"},
    },
    # -- analog ---------------------------------------------------------------
    "HYST": {
        "title": "Hysterese (Zweipunkt)",
        "text": "Q schaltet ein bei IN ≥ HIGH und aus bei IN ≤ LOW, "
        "dazwischen bleibt der Zustand. Typisch für Heizung/Lüfter.",
        "ports": {"HIGH": "Einschaltschwelle", "LOW": "Ausschaltschwelle"},
    },
    "SCALE": {
        "title": "Skalierung",
        "text": "Rechnet IN linear vom Bereich IN_MIN … IN_MAX auf "
        "OUT_MIN … OUT_MAX um (z. B. 0–255 → 0–100 %).",
        "ports": {
            "IN_MIN": "Eingangsbereich unten",
            "IN_MAX": "Eingangsbereich oben",
            "OUT_MIN": "Ausgangsbereich unten",
            "OUT_MAX": "Ausgangsbereich oben",
            "clamp": "Ausgang auf den Ausgangsbereich begrenzen",
        },
    },
    "SOLAR_TEMP": {
        "title": "Temperatur mit Sonnenzuschlag",
        "text": "Addiert einen Sonnenzuschlag zu einer Temperatur: OUT = IN + K × RAD, RAD = "
        "Globalstrahlung in W/m² (z. B. von einem Strahlungssensor oder einem FORECAST-Block). "
        "Mit K = 0,0125 zählen 20 °C bei 800 W/m² wie 30 °C. MAX begrenzt den Zuschlag. Ist RAD "
        "nicht verfügbar, gilt OUT = IN.",
        "ports": {
            "IN": "Temperatur in °C",
            "RAD": "Globalstrahlung in W/m²",
            "K": "Kelvin pro W/m²",
            "MAX": "Maximaler Zuschlag in K (0 = unbegrenzt)",
            "OUT": "Temperatur inklusive Sonnenzuschlag",
        },
    },
    "RAMP": {
        "title": "Zeitrampe",
        "text": "OUT läuft IN mit begrenzter Geschwindigkeit hinterher: aufwärts höchstens "
        "UP in T_UP Sekunden, abwärts höchstens DOWN in T_DOWN Sekunden, z. B. für sanftes "
        "Dimmen oder Sollwertrampen. 0 = springt sofort.",
        "ports": {
            "IN": "Zielwert",
            "UP": "Max. Anstieg innerhalb von T_UP",
            "T_UP": "Zeit für den Anstieg UP in Sekunden",
            "DOWN": "Max. Abfall innerhalb von T_DOWN",
            "T_DOWN": "Zeit für den Abfall DOWN in Sekunden",
            "RESET": "Springt sofort auf den Zielwert",
            "OUT": "Aktueller Rampenwert",
            "BUSY": "Wahr, solange die Rampe läuft",
        },
    },
    "PT1": {
        "title": "Verzögerung 1. Ordnung (PT1)",
        "text": "Glättet IN mit der Zeitkonstante T und dem "
        "Faktor K. Eignet sich auch als einfaches Streckenmodell, z. B. Raumtemperatur.",
        "ports": {
            "K": "Verstärkung",
            "T": "Zeitkonstante in Sekunden (nach T sind 63 % erreicht)",
            "init": "Startwert des Ausgangs (leer = erster Eingangswert)",
        },
    },
    "B2R": {"title": "Binär → Zahl", "text": "Wahr wird 1, falsch wird 0.", "ports": {}},
    "R2B": {"title": "Zahl → Binär", "text": "Wahr, wenn IN ungleich 0 ist.", "ports": {}},
    # -- control --------------------------------------------------------------
    "PID": {
        "title": "PID-Regler",
        "text": "Regelt den Istwert PV auf den Sollwert SP. Mit Anti-Windup, "
        "stoßfreier Hand/Automatik-Umschaltung und D-Anteil nur auf den Istwert.",
        "ports": {
            "SP": "Sollwert",
            "PV": "Istwert",
            "KP": "Verstärkung",
            "TI": "Nachstellzeit in Sekunden (0 = kein I-Anteil)",
            "TD": "Vorhaltezeit in Sekunden (0 = kein D-Anteil)",
            "OUT_MIN": "Untere Stellgrenze",
            "OUT_MAX": "Obere Stellgrenze",
            "MAN": "Handbetrieb: Ausgang = MAN_VAL",
            "MAN_VAL": "Stellwert im Handbetrieb",
            "OUT": "Stellgröße",
            "reverse": "Wirkrichtung umkehren (z. B. Kühlen: Ausgang steigt, wenn PV über SP)",
            "cycle_s": "Rechentakt in Sekunden",
        },
    },
    # -- code -----------------------------------------------------------------
    "PY": {
        "title": "Python-Code",
        "text": "Einige Zeilen Python mit eigenen Ein- und Ausgängen (BOOL, REAL, INT, TEXT, DATA). "
        "Ein- und Ausgänge sind gleichnamige Variablen; ein Ausgang, den der Code nicht setzt, behält seinen letzten Wert. "
        "Außerdem verfügbar: state (Dict, das Neustarts übersteht), dt (Sekunden seit dem letzten Lauf), now (Epochensekunden), "
        "wake(sekunden) (später erneut rechnen), log(...) und math. Läuft nur, wenn die Integrationsoption "
        '"Python-Code-Bausteine erlauben" an ist; import braucht "Importe in Python-Bausteinen erlauben". '
        "Module für Netzwerk und andere Prozesse (socket, http, urllib, requests, aiohttp, "
        "asyncio, subprocess und weitere) sind auch dann gesperrt: die Nachricht als DATA "
        "ausgeben und mit einem Netzwerk-Baustein senden (NET_HTTP, NET_UDP, NET_MQTT, NET_WS, "
        "NET_TCP). "
        "Grenzen: 20 ms pro Lauf (3-mal hintereinander oder ein Lauf über 200 ms schalten den Baustein bis zum Neustart des Plans ab), "
        "100 000 Schleifendurchläufe und Aufrufe pro Lauf, 4000 Zeichen, 8 Eingänge und 8 Ausgänge. "
        "Die Prüfungen verhindern Versehen, sie sind keine Sandbox: der Code läuft in Home Assistant. "
        "Im Backtest und in der Simulation ist socket eine Attrappe, die nichts sendet, nur Module "
        "ohne Nebenwirkungen lassen sich importieren und keine Datei lässt sich öffnen.",
        "ports": {
            "code": "Das Python-Programm",
            "ports": "Ein- und Ausgänge: Name, Typ und (Eingänge) was ein ungültiger Wert bewirkt",
            "limits": "Abweichungen von den Standardgrenzen (Zeit, Schleifendurchläufe, Länge, Anschlüsse)",
        },
    },
    # -- random -------------------------------------------------------------
    "RANDOM": {
        "title": "Zufallswert",
        "text": "OUT ist eine Zufallszahl zwischen MIN und MAX (gleichverteilt). Solange EN an ist, "
        "wird alle PT Sekunden und bei jeder steigenden Flanke an TRIG eine neue gezogen; ist EN aus, "
        "bleibt die letzte stehen. Zu Beginn wird ein Zufallswert gezogen. Wert und Laufzeit "
        "überstehen einen Neustart von Home Assistant. Mit seed kommt nach jedem Start dieselbe "
        "Folge (Tests, Backtest).",
        "ports": {
            "EN": "Freigabe: neue Werte ziehen (aus = halten)",
            "MIN": "Kleinster Wert",
            "MAX": "Größter Wert",
            "PT": "Neuer Wert alle PT Sekunden (0 = nur bei TRIG)",
            "TRIG": "Steigende Flanke: sofort neuen Wert ziehen",
            "OUT": "Zufallswert",
            "seed": "Startwert des Zufallsgenerators; leer = bei jedem Start eine neue Zufallsfolge",
        },
    },
    "RANDOM_SWITCH": {
        "title": "Zufallsschalter",
        "text": "Anwesenheitssimulation: solange EN an ist, schaltet Q von selbst ein und aus. Jede "
        "Einphase dauert zufällig zwischen ON_MIN und ON_MAX Sekunden, jede Ausphase zwischen "
        "OFF_MIN und OFF_MAX (mindestens 1 s). Beim Einschalten von EN beginnt eine Ausphase; EN aus "
        "schaltet Q sofort aus. REMAIN ist die Zeit bis zum nächsten Umschalten bei der letzten "
        "Berechnung. Die laufende Phase übersteht einen Neustart von Home Assistant. Mit seed kommt "
        "nach jedem Start dieselbe Folge.",
        "ports": {
            "EN": "Freigabe (z. B. abwesend und abends)",
            "ON_MIN": "Kürzeste Einzeit in Sekunden",
            "ON_MAX": "Längste Einzeit in Sekunden",
            "OFF_MIN": "Kürzeste Auszeit in Sekunden",
            "OFF_MAX": "Längste Auszeit in Sekunden",
            "Q": "Schaltausgang",
            "REMAIN": "Sekunden bis zum nächsten Umschalten",
            "seed": "Startwert des Zufallsgenerators; leer = bei jedem Start eine neue Zufallsfolge",
        },
    },
    "RANDOM_DELAY": {
        "title": "Zufallsverzögerung",
        "text": "Q folgt IN nach einer zufälligen Verzögerung zwischen DMIN und DMAX Sekunden, für jede "
        "Änderung neu gezogen (z. B. Licht aus um 22:30 plus 0–40 min). Geht IN zurück, bevor die "
        "Verzögerung abgelaufen ist, bleibt Q wie es ist. Mit edges = rising wird nur das "
        "Einschalten verzögert und Q folgt einem fallenden IN sofort. Der erste Wert nach dem Start "
        "wird sofort übernommen. Eine laufende Verzögerung übersteht einen Neustart von Home "
        "Assistant. Mit seed kommt nach jedem Start dieselbe Folge.",
        "ports": {
            "IN": "Eingang",
            "DMIN": "Kürzeste Verzögerung in Sekunden",
            "DMAX": "Längste Verzögerung in Sekunden",
            "Q": "Verzögerter Eingang",
            "REMAIN": "Sekunden, bis Q IN folgt (0 = nichts ausstehend)",
            "edges": "both = jede Änderung verzögern, rising = nur das Einschalten verzögern",
            "seed": "Startwert des Zufallsgenerators; leer = bei jedem Start eine neue Zufallsfolge",
        },
    },
    # -- select ---------------------------------------------------------------
    "MOVE": {
        "title": "Übernehmen (Speicher)",
        "text": "Kopiert IN nach OUT und hält den Wert dort. Modus edge: bei steigender Flanke "
        "von EN kopieren (Moment, in dem EN einschaltet). Modus level: IN folgen, solange EN an "
        "ist, halten, solange es aus ist. Bis zur ersten Übernahme folgt OUT dem Eingang IN. "
        "Der gespeicherte Wert bleibt über einen Home-Assistant-Neustart erhalten.",
        "ports": {
            "IN": "Zu speichernder Wert",
            "EN": "Auslöser (edge) bzw. Freigabe (level)",
            "OUT": "Gespeicherter Wert",
            "mode": "edge = kopieren, wenn EN einschaltet; level = IN folgen, solange EN an ist",
        },
    },
    "SEL": {
        "title": "Auswahl",
        "text": "OUT = Eingang Nummer K (IN0, IN1, …). K wird gerundet und auf die vorhandenen "
        "Eingänge begrenzt. Mit + weitere Eingänge hinzufügen.",
        "ports": {
            "K": "Index des gewählten Eingangs (0 = IN0); Binärwert über B→R anschließen",
            **{f"IN{i}": f"Wert bei K = {i}" for i in range(8)},
        },
    },
    "SEL_DATA": {
        "title": "Auswahl (Daten)",
        "text": "OUT = DATA-Eingang Nummer K (IN0, IN1, …), z. B. eine Szene pro Eingang; die Szenen "
        "lassen sich als JSON oder YAML direkt in die unverdrahteten Eingänge schreiben. K wird "
        "gerundet und auf die vorhandenen Eingänge begrenzt. Mit + weitere Eingänge hinzufügen.",
        "ports": {
            "K": "Index des gewählten Eingangs (0 = IN0)",
            **{f"IN{i}": f"Daten bei K = {i}" for i in range(8)},
        },
    },
}
