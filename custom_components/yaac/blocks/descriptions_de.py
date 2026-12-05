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
    "attribute": "Attribut statt Zustand lesen (leer = Zustand); Name.N = Element N eines Listen-Attributs, z. B. hs_color.0 = Farbton",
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
        "ports": {
            "width": "Breite der Notiz in Pixel",
            "font_size": "Schriftgröße in Pixel (12 = normal); größer für Warnungen, die "
            "niemand übersehen soll",
        },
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
    "AREA_IN_TEXT": {
        "title": "Bereichs-Eingang (Text)",
        "text": "Benannter Eingang eines Bereichs: in einen Bereich legen und das Äußere an IN anschließen. Anordnen hält ihn am linken Rand des Bereichs, so liest sich der Bereich wie ein Baustein. Der Wert geht unverändert durch.",
        "ports": {
            "IN": "Wert von außerhalb des Bereichs",
            "OUT": "Derselbe Wert für die Bausteine im Bereich",
            "name": "Name des Anschlusses",
        },
    },
    "AREA_IN_DATA": {
        "title": "Bereichs-Eingang (Daten)",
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
    "AREA_OUT_TEXT": {
        "title": "Bereichs-Ausgang (Text)",
        "text": "Benannter Ausgang eines Bereichs: in einen Bereich legen und das Äußere an OUT anschließen. Anordnen hält ihn am rechten Rand des Bereichs, so liest sich der Bereich wie ein Baustein. Der Wert geht unverändert durch.",
        "ports": {
            "IN": "Wert aus dem Bereich",
            "OUT": "Derselbe Wert für außerhalb",
            "name": "Name des Anschlusses",
        },
    },
    "AREA_OUT_DATA": {
        "title": "Bereichs-Ausgang (Daten)",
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
    "JUMP_OUT_REAL": {
        "title": "Sprungmarke Ausgang (Zahl)",
        "text": "Nimmt IN unter einem Namen innerhalb dieses Plans auf. Jeder Sprungmarken-Eingang dieses Plans mit gleichem Namen liefert den Wert, auf jedem Blatt. Verhält sich genau wie ein Draht: der Wert kommt in derselben Rechnung an, Text und Daten behalten ihren Wert, und eine Schleife über Sprungmarken braucht wie jede Schleife eine Verzögerungsmarke. Der Name ist im Plan eindeutig (andere Pläne dürfen ihn auch verwenden); eine zweite Quelle mit gleichem Namen ist ein Fehler.",
        "ports": {"IN": "Weitergegebener Wert", "name": "Name der Sprungmarke, im Plan eindeutig"},
    },
    "JUMP_IN_REAL": {
        "title": "Sprungmarke Eingang (Zahl)",
        "text": "Liefert den Wert des Sprungmarken-Ausgangs mit gleichem Namen in diesem Plan, als wäre er direkt verdrahtet (dieselbe Rechnung, Text und Daten behalten ihren Wert). Ein Sprungmarken-Eingang ohne Quelle im Plan ist ein Fehler. Für Werte zwischen Plänen Seitenverweise verwenden.",
        "ports": {"OUT": "Wert der Sprungmarke", "name": "Name der Sprungmarke"},
    },
    "JUMP_OUT_BOOL": {
        "title": "Sprungmarke Ausgang (Binär)",
        "text": "Nimmt IN unter einem Namen innerhalb dieses Plans auf. Jeder Sprungmarken-Eingang dieses Plans mit gleichem Namen liefert den Wert, auf jedem Blatt. Verhält sich genau wie ein Draht: der Wert kommt in derselben Rechnung an, Text und Daten behalten ihren Wert, und eine Schleife über Sprungmarken braucht wie jede Schleife eine Verzögerungsmarke. Der Name ist im Plan eindeutig (andere Pläne dürfen ihn auch verwenden); eine zweite Quelle mit gleichem Namen ist ein Fehler.",
        "ports": {"IN": "Weitergegebener Wert", "name": "Name der Sprungmarke, im Plan eindeutig"},
    },
    "JUMP_IN_BOOL": {
        "title": "Sprungmarke Eingang (Binär)",
        "text": "Liefert den Wert des Sprungmarken-Ausgangs mit gleichem Namen in diesem Plan, als wäre er direkt verdrahtet (dieselbe Rechnung, Text und Daten behalten ihren Wert). Ein Sprungmarken-Eingang ohne Quelle im Plan ist ein Fehler. Für Werte zwischen Plänen Seitenverweise verwenden.",
        "ports": {"OUT": "Wert der Sprungmarke", "name": "Name der Sprungmarke"},
    },
    "JUMP_OUT_TEXT": {
        "title": "Sprungmarke Ausgang (Text)",
        "text": "Nimmt IN unter einem Namen innerhalb dieses Plans auf. Jeder Sprungmarken-Eingang dieses Plans mit gleichem Namen liefert den Wert, auf jedem Blatt. Verhält sich genau wie ein Draht: der Wert kommt in derselben Rechnung an, Text und Daten behalten ihren Wert, und eine Schleife über Sprungmarken braucht wie jede Schleife eine Verzögerungsmarke. Der Name ist im Plan eindeutig (andere Pläne dürfen ihn auch verwenden); eine zweite Quelle mit gleichem Namen ist ein Fehler.",
        "ports": {"IN": "Weitergegebener Wert", "name": "Name der Sprungmarke, im Plan eindeutig"},
    },
    "JUMP_IN_TEXT": {
        "title": "Sprungmarke Eingang (Text)",
        "text": "Liefert den Wert des Sprungmarken-Ausgangs mit gleichem Namen in diesem Plan, als wäre er direkt verdrahtet (dieselbe Rechnung, Text und Daten behalten ihren Wert). Ein Sprungmarken-Eingang ohne Quelle im Plan ist ein Fehler. Für Werte zwischen Plänen Seitenverweise verwenden.",
        "ports": {"OUT": "Wert der Sprungmarke", "name": "Name der Sprungmarke"},
    },
    "JUMP_OUT_DATA": {
        "title": "Sprungmarke Ausgang (Daten)",
        "text": "Nimmt IN unter einem Namen innerhalb dieses Plans auf. Jeder Sprungmarken-Eingang dieses Plans mit gleichem Namen liefert den Wert, auf jedem Blatt. Verhält sich genau wie ein Draht: der Wert kommt in derselben Rechnung an, Text und Daten behalten ihren Wert, und eine Schleife über Sprungmarken braucht wie jede Schleife eine Verzögerungsmarke. Der Name ist im Plan eindeutig (andere Pläne dürfen ihn auch verwenden); eine zweite Quelle mit gleichem Namen ist ein Fehler.",
        "ports": {"IN": "Weitergegebener Wert", "name": "Name der Sprungmarke, im Plan eindeutig"},
    },
    "JUMP_IN_DATA": {
        "title": "Sprungmarke Eingang (Daten)",
        "text": "Liefert den Wert des Sprungmarken-Ausgangs mit gleichem Namen in diesem Plan, als wäre er direkt verdrahtet (dieselbe Rechnung, Text und Daten behalten ihren Wert). Ein Sprungmarken-Eingang ohne Quelle im Plan ist ein Fehler. Für Werte zwischen Plänen Seitenverweise verwenden.",
        "ports": {"OUT": "Wert der Sprungmarke", "name": "Name der Sprungmarke"},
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
        "text": "Liefert den Wert des Seitenverweis-Ausgangs mit gleichem Namen. Ohne laufende Quelle ist OUT ungültig, außer `default` ist gesetzt: dann ist OUT dieser Wert, solange die Quelle fehlt oder ungültig ist (z. B. 0 für einen optionalen Versatz, der auf einen Sollwert addiert wird).",
        "ports": {
            "OUT": "Wert des Verweises",
            "name": "Name des Verweises",
            "default": "Wert, solange keine gültige Quelle da ist (leer = OUT ungültig)",
        },
    },
    "REF_IN_BOOL": {
        "title": "Seitenverweis Eingang (Binär)",
        "text": "Liefert den Wert des Seitenverweis-Ausgangs mit gleichem Namen. Ohne laufende Quelle ist OUT ungültig. "
        "In einem Plan im Zyklusmodus wird ein Impuls, der vor dem nächsten Zyklus zurückgeht, trotzdem einen Zyklus lang gesehen.",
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
    "FACADE": {
        "title": "Balkon / Fassade",
        "text": "Die Geometrie einer Fassade und ihres Balkons als DATA für die Jalousie-Vorlage. FACADE trägt nur die Fassade (`facade_az`, falls gesetzt, und die Fenster): an den Eingang `facade` von Jalousien ohne Balkon davor verdrahten. BALCONY (Port-ID OUT, wie in der ersten Version) fügt Decke und Seitenwände des Balkons hinzu: an die Jalousien hinter dem Balkon verdrahten. Eine Fassade ohne Balkon lässt den Balkonteil auf 0. Alle Längen in Metern; Bezugspunkt: die Innenseite der LINKEN Balkonwand (von innen nach draußen gesehen) in der Glasebene, auf dem Boden; x läuft nach rechts entlang der Fassade. Die Eigenschaften zeichnen sie (Draufsicht, Ansicht von innen oder Seitenschnitt) und zeigen die Sonne auf den Scheiben für ein Datum und eine Uhrzeit: den besonnten Teil jedes Fensters und seinen Anteil, berechnet wie der Ausgang `lit` der Vorlage. Die Fenster sind in der Reihenfolge der Liste nummeriert (1 = erstes, angezeigt in der Tabelle und den Zeichnungen): den Eingang `window` eines Jalousie-Bausteins auf diese Nummer setzen, dann nimmt er seine Scheibe von hier. Entfernen oder Umsortieren nummeriert die folgenden Fenster neu.",
        "ports": {
            "OUT": "BALCONY: die Fassade mit der Balkongeometrie: ovh_depth, ovh_height, wall_l_depth, wall_l_height, wall_r_x, wall_r_depth, wall_r_height, facade_az (falls gesetzt) und windows",
            "FACADE": "Nur die Fassade: facade_az (falls gesetzt) und windows, ohne Balkongeometrie",
            "facade_az": "Die Fassade zeigt nach Azimut (°), z. B. 180 = Süden; leer = die Jalousien nehmen facade_az aus ihren Einstellungen",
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
        "text": "Einstellungen einer Art als ein DATA-Wert: `kind` wählt das Schema (Jalousie, Leistungsbilanz, Verbraucher …), jede Einstellung hat ihren Standardwert, die Eigenschaften zeigen sie in Gruppen, markieren Abweichungen und speichern nur diese. Ein Preset (wo die Art welche hat) setzt mehrere Werte auf einmal; hier gesetzte Werte gewinnen gegen ihn. OUT ist flach und enthält den wirksamen Wert jeder Einstellung der Art. An den Eingang `cfg` der Jalousien (Jalousie-Vorlage) oder an den Eingang `CFG` von Energie-Bausteinen verdrahten; dort gewinnt ein am Baustein selbst gesetzter Wert gegen den Einstellungs-Baustein, die Standardwerte füllen den Rest. Ein Einstellungs-Baustein kann viele Bausteine versorgen (eine Fassade, alle Verbraucher).",
        "ports": {
            "kind": "Art der Einstellungen (Schema): welche Einstellungen der Baustein hat und welche Bausteine sie lesen",
            "preset": "Preset der Art (z. B. der Jalousietyp): setzt mehrere Werte; jeder Wert lässt sich trotzdem einzeln setzen; leer = die Standardwerte",
            "OUT": "Alle Einstellungen der Art als ein flacher DATA-Wert {Schlüssel: Wert} (wirksame Werte)",
        },
    },
    "POWER_BALANCE": {
        "title": "Leistungsbilanz",
        "text": "PV-Überschuss und Budget für eine Kette von Überschuss-Verbrauchern, aus dem Netzzähler (z. B. Gesamtleistung eines Shelly Pro 3EM). Vorzeichen: Netzleistung + = Bezug, − = Einspeisung; Batterie + = Laden, − = Entladen (umdrehen per Einstellung `invert` / `bat_invert`). RAW = Einspeisung + ALREADY (was die gesteuerten Verbraucher gerade ziehen, damit ihr Schalten die Bilanz nicht ändert) + der angerechnete Teil der Ladeleistung − Entladeleistung (sofern nicht erlaubt) − RESERVE. SURPLUS ist der gleitende Mittelwert über `avg_s` (gemittelt wird die Summe: schaltet ein Verbraucher ein, steigt ALREADY sofort und GRID kurz danach, ohne Einbruch). BUDGET = max(SURPLUS, 0) + IMPORT_MAX; IMPORT_MAX ist bei aktivem §14a-Signal LIMIT auf LIMIT_W begrenzt (nur die Netzleistung der gesteuerten Verbraucher zählt, der Haushalt wird nicht begrenzt). BUDGET an den ersten Verbraucher (Überschuss-Schalter) der Kette, die Summe aller P_ON mit verzögertem Draht zurück an ALREADY, oder je Verbraucher ein Zähler. GRID ungültig oder `stale_s` lang unverändert: VALID falsch, SURPLUS, RAW und BUDGET ungültig (Verbraucher schalten nach ihren Verzögerungen ab). Einstellungen kommen von einem Einstellungs-Baustein der Art Leistungsbilanz an CFG; ein hier gesetzter Wert gewinnt.",
        "ports": {
            "GRID": "Netzleistung (W): + Bezug, − Einspeisung (Gesamtleistung des Zählers)",
            "ALREADY": "Leistung, die die gesteuerten Verbraucher gerade ziehen (W): Summe ihrer P_ON (verzögerter Draht) oder ihrer Zähler",
            "BAT": "Batterieleistung (W): + Laden, − Entladen; unverdrahtet = keine Batterie",
            "RESERVE": "Freigehaltene Leistung (W): bleibt Einspeisung oder für die Batterie",
            "IMPORT_MAX": "Netzbezug, den die Verbraucher zusätzlich zum Überschuss nutzen dürfen (W), z. B. bei günstigem Preis; 0 = nur Überschuss",
            "LIMIT": "§14a-Signal aktiv (Kontakt der Steuerbox): der Bezugsanteil ist auf LIMIT_W begrenzt",
            "LIMIT_W": "Erlaubte Netzleistung der gesteuerten Verbraucher bei aktivem LIMIT (W). Standard 4200 W = 4,2 kW je Gerät; mit EMS ist die garantierte Leistung die Summenformel (4,2 kW + (n−1) × Gleichzeitigkeitsfaktor × 4,2 kW), nicht 4,2 kW je Gerät",
            "CFG": "Einstellungen (Einstellungs-Baustein der Art Leistungsbilanz); ein an diesem Baustein gesetzter Wert gewinnt",
            "SURPLUS": "Geglätteter Überschuss (W), kann negativ sein",
            "RAW": "Überschuss ohne Glättung (W)",
            "BUDGET": "Verfügbare Leistung für die Verbraucherkette (W, ≥ 0): Überschuss plus erlaubter Bezug",
            "EXPORT": "Einspeisung: ein ab der Schwelle thresh_w, aus bei 0",
            "IMPORT": "Netzbezug: ein ab der Schwelle thresh_w, aus bei 0",
            "VALID": "GRID ist gültig (nicht fehlend, nicht eingefroren)",
        },
    },
    "LOAD_SWITCH": {
        "title": "Verbraucher (Überschuss-Schalter)",
        "text": "Schaltet einen Verbraucher einer Prioritätskette nach dem Budget: ein, wenn BUDGET die Leistung P `on_delay_s` lang deckt, aus, wenn mehr als `hyst_w` fehlen, `off_delay_s` lang, mit Mindestein- und Mindestauszeit. REST = BUDGET − P_ON geht an BUDGET des nächsten (niedriger priorisierten) Verbrauchers, die Reihenfolge der Kette ist also die Priorität: ein höherer Verbraucher, der die Leistung braucht, nimmt sie, die niedrigeren schalten nach ihren Verzögerungen ab. BUDGET enthält, was die Kette gerade zieht (die Leistungsbilanz rechnet es über ALREADY zurück), ein laufender Verbraucher schaltet sich also nicht selbst ab. EN falsch schaltet sofort aus (Thermostat, Speicher voll, Zeitfenster); FORCE schaltet unabhängig vom Budget ein (günstiger Preis, Hand), wartet aber die Mindestauszeit ab. LIMIT (§14a) begrenzt den Verbraucher auf max(BUDGET, LIMIT_W), auch mit FORCE: ein Verbraucher darüber schaltet sofort aus, ohne Verzögerungen und Mindestzeiten. Mit `measured` zählt im Ein-Zustand die gemessene Leistung P_ACT für REST und P_ON (P_ACT unverbunden = nicht gemessen, P zählt). Ein ungültiges BUDGET zählt als 0 W: der Verbraucher schaltet nach seinen Verzögerungen ab, REST ist ungültig; ein fehlender Wert schaltet nie einen Verbraucher ein. Einstellungen kommen von einem Einstellungs-Baustein der Art Verbraucher an CFG (einer für die ganze Kette); ein hier gesetzter Wert gewinnt.",
        "ports": {
            "BUDGET": "Verfügbare Leistung für diesen und alle niedrigeren Verbraucher (W), von der Leistungsbilanz oder REST des Verbrauchers davor",
            "P": "Nennleistung des Verbrauchers (W)",
            "P_ACT": "Gemessene Leistung des Verbrauchers (W), nur mit der Einstellung measured; unverbunden (−1) = nicht gemessen, P zählt",
            "EN": "Verbraucher darf laufen (Thermostat, Zeitfenster, Speicher nicht voll); falsch = sofort aus",
            "FORCE": "Ein unabhängig vom Budget (günstiger Preis, Hand, Komfort); Mindestauszeit und LIMIT gelten weiter",
            "LIMIT": "§14a-Begrenzung aktiv: der Verbraucher darf höchstens max(BUDGET, LIMIT_W) ziehen, darüber sofort aus (auch mit FORCE)",
            "LIMIT_W": "Erlaubte Netzleistung für den Verbraucher während LIMIT (W)",
            "CFG": "Einstellungen (Einstellungs-Baustein der Art Verbraucher); ein an diesem Baustein gesetzter Wert gewinnt",
            "Q": "Verbraucher einschalten",
            "REST": "Budget für den nächsten Verbraucher (W): BUDGET − P_ON, während er auf das Einschalten wartet BUDGET − P (der Verbraucher reserviert seine Leistung, niedrigere nehmen sie nicht); kann negativ sein",
            "P_ON": "Leistung dieses Verbrauchers laut Plan (W): P (oder P_ACT mit measured) wenn ein, sonst 0; summiert an ALREADY der Leistungsbilanz",
        },
    },
    "ENERGY_COUNTER": {
        "title": "Energie- und Kostenzähler",
        "text": "Integriert die Leistung P (W) zur Energie (kWh) und mit PRICE (ct/kWh) zu Kosten (Währungseinheiten = ct / 100): seit dem letzten Zurücksetzen (E, COST), seit Mitternacht (E_DAY, COST_DAY) und für den Vortag (E_PREV, COST_PREV; ungültig, bis ein Tageswechsel vorbei ist). Leistung und Preis der letzten Aktualisierung gelten bis zur nächsten; bei ungültigem P oder EN falsch wird nichts gezählt, ein ungültiger Preis zählt Energie ohne Kosten. `count`: both = mit Vorzeichen, positive = nur Bezug (positive Leistung), negative = nur Einspeisung (Betrag der negativen Leistung). Ein steigendes RESET löscht alles (der erste Wert nach einem Start ist nur die Referenz). Bleibt über einen Neustart erhalten; die Zeit, in der HA aus war, zählt nicht. Aktualisiert alle `step_s` und um Mitternacht; anders als die HA-Helfer funktioniert er auch im Backtest.",
        "ports": {
            "P": "Leistung (W); Netzleistung: + Bezug, − Einspeisung",
            "PRICE": "Preis (ct/kWh); ungültig = Energie ohne Kosten",
            "EN": "Zählen (falsch = Pause)",
            "RESET": "Steigende Flanke löscht alle Werte",
            "E": "Energie seit dem letzten Zurücksetzen (kWh)",
            "COST": "Kosten seit dem letzten Zurücksetzen (Währungseinheiten)",
            "E_DAY": "Energie seit Mitternacht (kWh)",
            "COST_DAY": "Kosten seit Mitternacht (Währungseinheiten)",
            "E_PREV": "Energie des Vortags (kWh)",
            "COST_PREV": "Kosten des Vortags (Währungseinheiten)",
            "count": "Was zählt: both (mit Vorzeichen), positive (nur Bezug) oder negative (nur Einspeisung, als positiver Betrag)",
            "step_s": "Aktualisierungsintervall der Ausgänge (s)",
        },
    },
    "PRICES": {
        "title": "Strompreise",
        "text": "Dynamische Strompreise von heute und morgen (Tibber, Nord Pool, EPEX Spot, ENTSO-E, aWATTar, Octopus … als Sensor) als eine kompakte Reihe in ct/kWh (SERIES: {t0, step, v}, viertelstündlich, halbstündlich oder stündlich, ab lokaler Mitternacht). `source` auto: Ein Tibber- oder Nord-Pool-Sensor (Core) wird über seine Aktion gelesen (Nord Pool in 15-Minuten-Auflösung), jeder andere Sensor aus seinen Attributen (`attribute` leer = die bekannten Namen wie data, prices_today/prices_tomorrow, raw_today/raw_tomorrow, today/tomorrow, forecast, rates). `factor` rechnet den Rohwert in ct/kWh um (leer = aus der Einheit: /MWh × 0,1, €/kWh × 100). Gesamtpreis NOW = (Spot + adder + adder_program) × (1 + vat_pct/100); SPOT und NEGATIVE nutzen nur den Börsenpreis. Abruf alle `refresh_min` Minuten zur vollen Uhrzeit; ein fehlgeschlagener Abruf behält die Reihe. Im Backtest ist der aufgezeichnete Sensorzustand die Reihe, morgen ab 13:00 bekannt (Nord-Pool- und Tibber-Daten werden nicht aufgezeichnet). Nur die Formate von Tibber und Nord Pool (Core) sind am HA-Code geprüft; andere Attributformate werden generisch gelesen.",
        "ports": {
            "NOW": "Gesamtpreis des aktuellen Abschnitts (ct/kWh)",
            "SPOT": "Börsenpreis des aktuellen Abschnitts (ct/kWh, ohne Aufschläge und MwSt.)",
            "SPOT_SERIES": "Börsenpreisreihe ab lokaler Mitternacht als {t0, step, v} (ct/kWh, ohne Aufschläge und MwSt.; an SPOT_SERIES der Planer)",
            "SERIES": "Gesamtpreise ab lokaler Mitternacht als {t0, step, v} (ct/kWh; null = unbekannt)",
            "MIN": "Niedrigster Gesamtpreis von heute (ct/kWh)",
            "MAX": "Höchster Gesamtpreis von heute (ct/kWh)",
            "AVG": "Mittlerer Gesamtpreis von heute (ct/kWh)",
            "TOMORROW": "Preise für morgen sind bekannt",
            "NEGATIVE": "Der Börsenpreis ist gerade negativ",
            "VALID": "Der aktuelle Abschnitt hat einen Preis",
            "entity_id": "Preissensor (Tibber, Nord Pool, EPEX Spot, ENTSO-E …)",
            "source": "auto (Tibber-/Nord-Pool-Aktion nach Integration, sonst Attribute), attribute, tibber oder nordpool",
            "attribute": "Attribut(e) mit der Preisliste, durch Kommas getrennt (heute, morgen); leer = die bekannten Namen",
            "select": "Tibber-Zuhause oder Nord-Pool-Gebiet (z. B. DE-LU); leer = das erste",
            "factor": "Rohwert × Faktor = ct/kWh; leer = aus der Einheit",
            "adder": "Aufschlag vor MwSt., z. B. Netzentgelt und Umlagen (ct/kWh)",
            "adder_program": "Zeitabhängiger Aufschlag in SCHEDULE-Syntax, z. B. Mo-So 17:00=5; Mo-So 21:00=0 (ct/kWh)",
            "vat_pct": "MwSt. auf Preis und Aufschläge (%)",
            "refresh_min": "Abrufintervall (min), zur vollen Uhrzeit",
        },
    },
    "PRICE_WINDOW": {
        "title": "Günstigste Stunden",
        "text": "Schaltet eine Last für DURATION Stunden in den günstigsten Abschnitten eines täglichen Fensters ein (z. B. Spülmaschine, Poolpumpe, Heizstab). SERIES: Preisreihe von PRICES. Die Periode ist das Fenster (`from`-`until`, Ortszeit; beide leer = Kalendertag, `until` vor `from` = über Mitternacht), in dem jetzt liegt; außerhalb ist ACTIVE false und PLAN/START beschreiben die nächste Periode. Bereits gelaufene Zeit der Periode zählt, der Rest geht in die günstigsten verbleibenden Abschnitte (`slot_min` 15/30/60 min, mindestens die Schrittweite der Reihe). `contiguous`: ein Lauf aufeinanderfolgender Abschnitte mit dem niedrigsten Mittel, einmal gestartet wird er beibehalten. `max_price`: Abschnitte darüber werden nicht genutzt; Abschnitte ohne Preis (morgen noch unbekannt) nur mit `ensure`, nach den bekannten und so spät wie möglich, damit die Last trotzdem läuft. `free_below`: zusätzlich aktiv, solange der Preis höchstens so hoch ist. Einstellungen von einem Einstellungsbaustein (Art price_window) an CFG, ein am Baustein gesetzter Wert gewinnt. Behält die gelaufene Zeit der Periode.",
        "ports": {
            "SERIES": "Preisreihe {t0, step, v} (ct/kWh), z. B. PRICES.SERIES",
            "DURATION": "Gewünschte Laufzeit pro Periode (h)",
            "EN": "Freigabe (false = nie aktiv)",
            "CFG": "Einstellungen (Einstellungsbaustein, Art price_window)",
            "ACTIVE": "Last jetzt laufen lassen",
            "RANK": "Rang des aktuellen Abschnitts nach Preis im Rest der Periode (1 = günstigster)",
            "PRICE": "Mittlerer Preis des aktuellen Abschnitts (ct/kWh)",
            "START": "Beginn des nächsten oder aktuellen gewählten Abschnitts (Ortszeit als Dezimalstunde, 13,5 = 13:30)",
            "REMAIN": "In dieser Periode noch nötige Laufzeit (h)",
            "PLAN": "Abschnitte des Rests der Periode als {t0, step, p (Preise), sel (gewählt), now}",
            "VALID": "Der aktuelle Abschnitt hat einen Preis",
            "from": "Fensterbeginn (HH:MM); leer = Mitternacht",
            "until": "Fensterende (HH:MM); leer oder gleich from = 24 h",
            "slot_min": "Abschnittslänge (min): 15, 30 oder 60",
            "contiguous": "In einem Block aufeinanderfolgender Abschnitte laufen",
            "max_price": "Nie in Abschnitten über diesem Preis laufen (ct/kWh); leer = keine Grenze",
            "free_below": "Zusätzlich laufen, solange der Preis höchstens so hoch ist (ct/kWh); leer = aus",
            "ensure": "Abschnitte ohne bekannten Preis nutzen, damit die Laufzeit erreicht wird",
        },
    },
    "UNPACK": {
        "title": "Entbündeln",
        "text": "Nimmt ein Bündel auseinander (das Gegenstück zu Bündeln): ein Ausgang je "
        "Schlüssel. `keys` listet die herauszunehmenden Schlüssel durch Kommas getrennt, "
        "wahlweise mit Typ (`pos_links, shade:BOOL, why:TEXT`; REAL, BOOL, INT oder TEXT, "
        "Standard REAL); jeder Ausgang heißt wie sein Schlüssel und lässt sich wie jeder "
        "Ausgang verdrahten und bereitstellen. Ein fehlender Schlüssel oder null ist ein "
        "ungültiger Ausgang. Bis zu 16 Schlüssel.",
        "ports": {
            "IN": "Das Bündel {Schlüssel: Wert}",
            "keys": "Herauszunehmende Schlüssel: Name oder Name:TYP, durch Kommas getrennt",
        },
    },
    "PACK": {
        "title": "Bündeln",
        "text": "Bündelt mehrere Werte zu einem DATA-Dict, sodass ein Draht sie alle trägt (z. B. die Raumsensoren der Jalousie-Vorlage als deren Eingang `env`). `keys` benennt die Eingänge der Reihe nach, durch Kommas getrennt (`elev, az, sun`); ein Eingang ohne Namen behält seinen Portnamen (IN4). Ein ungültiger Eingang wird zum Schlüssel mit null (der Empfänger entscheidet, was das heißt); ein unverdrahteter Eingang ist seine Konstante. Mit + / − Eingänge hinzufügen oder entfernen (bis 16).",
        "ports": {
            "IN1": "Wert 1 (sein Schlüssel: der 1. Name in keys)",
            "IN2": "Wert 2 (sein Schlüssel: der 2. Name in keys)",
            "IN3": "Wert 3 (sein Schlüssel: der 3. Name in keys)",
            "IN4": "Wert 4 (sein Schlüssel: der 4. Name in keys)",
            "IN5": "Wert 5 (sein Schlüssel: der 5. Name in keys)",
            "IN6": "Wert 6 (sein Schlüssel: der 6. Name in keys)",
            "IN7": "Wert 7 (sein Schlüssel: der 7. Name in keys)",
            "IN8": "Wert 8 (sein Schlüssel: der 8. Name in keys)",
            "IN9": "Wert 9 (sein Schlüssel: der 9. Name in keys)",
            "IN10": "Wert 10 (sein Schlüssel: der 10. Name in keys)",
            "IN11": "Wert 11 (sein Schlüssel: der 11. Name in keys)",
            "IN12": "Wert 12 (sein Schlüssel: der 12. Name in keys)",
            "IN13": "Wert 13 (sein Schlüssel: der 13. Name in keys)",
            "IN14": "Wert 14 (sein Schlüssel: der 14. Name in keys)",
            "IN15": "Wert 15 (sein Schlüssel: der 15. Name in keys)",
            "IN16": "Wert 16 (sein Schlüssel: der 16. Name in keys)",
            "OUT": "Die Werte als {Schlüssel: Wert}",
            "keys": "Namen der Eingänge der Reihe nach, durch Kommas getrennt, z. B. elev, az, sun",
        },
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
        "light.*: Helligkeit in % (0 = aus), wie `OUT_REAL` sie schreibt. "
        "cover.*: Position in % (`current_position`, 0 = geschlossen; während der Fahrt die "
        "Zwischenstände), die Lamellenneigung mit dem Attribut `current_tilt_position`. "
        "Mit stale_min zeigt der Ausgang VALID, ob die Entität noch Daten liefert.",
        "ports": {
            "VALID": "Datenprüfung (nur mit stale_min > 0): falsch, solange die Entität nicht "
            "verfügbar ist oder sich stale_min Minuten nicht gemeldet hat; OUT behält den "
            "letzten Wert",
            "stale_min": "Minuten ohne Meldung (ein unverändert neu geschriebener Wert zählt "
            "auch), nach denen VALID falsch wird; 0 = keine Datenprüfung und kein Ausgang "
            "VALID. Backtest und Simulation prüfen nur auf nicht verfügbar",
            "unavail": "Nicht lesbarer Zustand (unavailable, unknown, anderer Text): invalid = "
            "der Ausgang ist ungültig (Standard); hold = der letzte gültige Wert bleibt "
            "(z. B. darf eine ausfallende TV-Integration nicht als aus zählen). Nach einem "
            "Neustart wird der erste gültige Wert abgewartet",
        },
    },
    "FORECAST": {
        "title": "Wetter-Vorhersage",
        "text": "Bildet Mittelwert, Minimum oder Maximum aus Stundenwerten: hours_back Stunden "
        "Vergangenheit (Recorder) und hours_ahead Stunden stündliche Vorhersage. Quelle ist "
        "eine Wetter-Entität (Größe über field) oder ein Vorhersage-Sensor, z. B. DWD "
        "(Attribut data), Solcast (detailedHourly, kW) oder Open-Meteo Solar Forecast "
        "(wh_period, watts); feinere Werte werden je Stunde gemittelt (Energien je Zeitraum, wh_period, werden summiert). Sind hours_back und hours_ahead 0, liefert er den aktuellen Wert. SERIES gibt die Vorhersagestunden als Reihe weiter, z. B. an einen Planer-Baustein. Abruf beim Start, dann alle refresh_min Minuten zur vollen Uhrzeit (15 → :00, :15, :30, :45; 60 → volle Stunden).",
        "ports": {
            "OUT": "Ergebnis inklusive Einstrahlungskorrektur (hält den letzten Wert, wenn "
            "der Abruf fehlschlägt)",
            "BASE": "Ergebnis ohne Einstrahlungskorrektur (nur Vorhersage)",
            "SUN": "Sonnenzuschlag in K: OUT − BASE, 0 bei solar_factor 0",
            "N": "Anzahl der verwendeten Stundenwerte (Stunden ohne Daten zählen nicht)",
            "VALID": "Wahr, wenn der letzte Abruf Werte geliefert hat (und die Quelle sich "
            "innerhalb von max_age_min gemeldet hat)",
            "SERIES": "Die Vorhersagestunden als Reihe (DATA `{t0, step: 3600, v}`, t0 = Beginn "
            "der Stunde des Abrufs, mit Einstrahlungskorrektur, ohne Vergangenheit; eine "
            "Stunde ohne Daten ist null, spätere Stunden behalten ihre Zeit); für "
            "Planer-Bausteine",
            "until": "midnight = die Vorhersage endet um Mitternacht (Rest des Tages, z. B. "
            "heute noch erwartete PV-Energie mit function sum); leer = nur hours_ahead",
            "max_age_min": "Datenprüfung: ein Abruf gilt als fehlgeschlagen (VALID falsch), "
            "wenn sich die Quell-Entität so viele Minuten nicht gemeldet hat, z. B. eine "
            "Integration, die nicht mehr aktualisiert; 0 = aus. Geprüft bei jedem Abruf",
            "entity_id": "Wetter-Entität (weather.*) oder Sensor mit Vorhersage-Attribut "
            "(data, detailedHourly, wh_period …)",
            "field": "Größe aus der Wetter-Vorhersage, z. B. temperature; bei Sensoren ohne "
            "Bedeutung. wind_bearing akzeptiert Grad oder Himmelsrichtungen (N, SSW, O/E …) und "
            "wird als Richtung gemittelt",
            "history_entity": "Sensor für die Vergangenheit; leer = Attribut der Wetter-Entität",
            "hours_back": "Stunden zurück, 0 = keine (beide 0 = aktueller Wert)",
            "hours_ahead": "Stunden voraus, 0 = keine",
            "function": "mean = Mittelwert, median = Median, min, max, sum = Summe (z. B. "
            "PV-Energie in Wh über die Stunden)",
            "refresh_min": "Abrufintervall in Minuten, zur vollen Uhrzeit (15 = :00, :15, …)",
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
        "(on/off, true/false, home/not_home usw.). "
        "cover.*: 1 = offen (jeder Zustand außer `closed`, auch opening/closing). "
        "input_button.*, button.*, event.*: ein Impuls von 1 s je Druck (event.* mit match: "
        "nur dieser Ereignistyp, z. B. double_push). "
        "Mit stale_min zeigt der Ausgang VALID, ob die Entität noch Daten liefert. "
        "In einem Plan im Zyklusmodus wird ein Impuls, der vor dem nächsten Zyklus "
        "zurückgeht, trotzdem einen Zyklus lang gesehen.",
        "ports": {
            "VALID": "Datenprüfung (nur mit stale_min > 0): falsch, solange die Entität nicht "
            "verfügbar ist oder sich stale_min Minuten nicht gemeldet hat; OUT behält den "
            "letzten Wert",
            "stale_min": "Minuten ohne Meldung (ein unverändert neu geschriebener Wert zählt "
            "auch), nach denen VALID falsch wird; 0 = keine Datenprüfung und kein Ausgang "
            "VALID. Backtest und Simulation prüfen nur auf nicht verfügbar",
            "unavail": "Nicht lesbarer Zustand (unavailable, unknown, anderer Text): invalid = "
            "der Ausgang ist ungültig (Standard); hold = der letzte gültige Wert bleibt "
            "(z. B. darf eine ausfallende TV-Integration nicht als aus zählen). Nach einem "
            "Neustart wird der erste gültige Wert abgewartet",
        },
    },
    "COVER": {
        "title": "Rollladen",
        "text": "Ein Block für einen Rollladen (Jalousie, Raffstore) statt mehrerer Ein- und "
        "Ausgangsblöcke: liest Zustand, Position und Lamellenneigung und schreibt Position und "
        "Neigung. Schreibt wie ein Zahlenausgang: nur bei Änderung, mit deadband und "
        "min_interval_s, erst nachdem der Wert einmal gültig war, nie beim Plan-Start (auch "
        "Speichern oder ein eingeschaltetes Blatt: der beim Start berechnete Wert gilt als "
        "geschrieben); einem Rollladen, der noch fährt, wird der Wert nicht erneut gesendet. "
        "Ein unverbundener Eingang schreibt nichts. Im Dev-Modus wird nur "
        "`cover.yaac_test_*` geschrieben. Simulation und Backtest lesen den Verlauf des "
        "Rollladens und fahren ihn mit den Schreibvorgängen.",
        "ports": {
            "POS": "Anzufahrende Position in % (0 = geschlossen, 100 = offen); Ausgang: die "
            "gemeldete Position (`current_position`)",
            "TILT": "Zu setzende Lamellenneigung in %; Ausgang: die gemeldete Neigung "
            "(`current_tilt_position`)",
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
        "text": "Schreibt eine Zahl in eine Entität, nur bei Änderung. "
        "Schreibt erst, nachdem der Wert einmal gültig war; ein unverbundenes IN schreibt "
        "nichts. climate.*: Solltemperatur; light.*: Helligkeit in % (0 = aus); "
        "cover.*: Position in % (0 = geschlossen, 100 = offen) oder mit cover = tilt die "
        "Lamellenneigung in %; mit cover = move fährt ihn das Vorzeichen: > 0 "
        "`cover.open_cover`, < 0 `cover.close_cover`, 0 `cover.stop_cover` (z. B. aus einem "
        "Sequenz-Block für ein kurzes Antippen). Einem Rollladen, der noch fährt, wird der Wert "
        "nicht erneut "
        "gesendet: der Ausgang vergleicht mit dem, was er geschrieben hat, nicht mit der "
        "gemeldeten Position. Ein Plan-Start (auch Speichern oder ein eingeschaltetes Blatt) "
        "fährt nie einen Rollladen: der beim Start berechnete Wert gilt als geschrieben.",
        "ports": {
            "deadband": "Änderungen kleiner als dieser Wert werden nicht geschrieben",
            "min_interval_s": "Mindestabstand zwischen zwei Schreibvorgängen in Sekunden",
            "cover": "Nur cover.*: position = `cover.set_cover_position`, tilt = "
            "Lamellenneigung mit `cover.set_cover_tilt_position`, move = > 0 auf, < 0 zu, 0 stopp",
        },
    },
    "OUT_BOOL": {
        "title": "Ausgang Binär",
        "text": "Schaltet eine Entität ein oder aus, nur bei Änderung. "
        "Schreibt erst, nachdem der Wert einmal gültig war; ein unverbundenes IN schreibt nichts. "
        "cover.*: 1 öffnet (`cover.open_cover`), 0 schließt (`cover.close_cover`); ein "
        "Plan-Start fährt nie einen Rollladen (der beim Start berechnete Wert gilt als "
        "geschrieben).",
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
    "ASK": {
        "title": "Frage",
        "text": "Stellt eine Frage mit Knöpfen und gibt die Antwort als Puls aus. channel push: "
        "eine Benachrichtigung mit Aktionsknöpfen über die Home-Assistant-Companion-App "
        "(Notify-Aktionen in service, z. B. `notify.mobile_app_pixel`, mehrere durch Kommas "
        "getrennt); repair: ein behebbares Problem unter Einstellungen → Reparaturen, dessen "
        "Dialog die Knöpfe anbietet; both: auf beiden Wegen, die erste Antwort zählt und "
        "entfernt die Frage vom anderen Weg. Der optionale Texteingang MSG ersetzt `message` für eine Frage, wenn er verbunden und bei der steigenden Flanke von TRIG nicht leer ist. Eine steigende Flanke an TRIG fragt, ebenso TRIG, das beim Planstart schon true ist, wenn keine Frage offen ist (eine offene übersteht den Neustart und wird nicht doppelt gestellt); ein Auslöser, der kommt, während die Frage nicht erlaubt ist (EN false, CANCEL true), wird gestellt, sobald sie erlaubt ist, solange TRIG true bleibt. Ist eine "
        "Frage offen, fragt eine neue Flanke erneut (alte Antworten zählen nicht mehr, das "
        "Zeitlimit beginnt neu). YES, NO (und ALT, ALT2, ALT3 bei drittem, viertem, fünftem Knopf) sind für eine Auswertung "
        "true mit der Antwort, TIMEOUT, wenn niemand rechtzeitig geantwortet hat; OPEN ist "
        "true, solange die Frage wartet; ANSWER ist das letzte Ergebnis (yes, no, alt, alt2, alt3, timeout "
        "oder cancel). CANCEL true oder EN false zieht eine offene Frage zurück (kein Puls, ANSWER cancel; zählt als keine Antwort: bleibt TRIG true, wird sie bei Erlaubnis erneut gestellt). Für die nächste Frage direkt nach einer Antwort muss TRIG für eine Auswertung false werden. "
        "Endet die Frage, wird sie vom Handy (clear, über ihren Tag) und aus den Reparaturen "
        "entfernt. Eine offene Frage übersteht einen Neustart; ein Reparatur-Eintrag bleibt, "
        "bis er beantwortet oder zurückgezogen ist, und verschwindet, wenn der Plan deaktiviert "
        "oder gelöscht oder der Baustein entfernt wird. Eine fehlgeschlagene Benachrichtigung "
        "zeigt sich als Bausteinfehler. Im Entwicklungsmodus werden keine Benachrichtigungen "
        "gesendet (Reparaturen gehen). In einer Simulation wird nichts gesendet: Antwort von "
        "Hand (YES/NO/ALT/ALT2/ALT3 am Baustein auf true forcen) oder per Szenario-Eintrag `answer`.",
        "ports": {
            "TRIG": "Steigende Flanke stellt die Frage (erneut)",
            "EN": "False zieht eine offene Frage zurück und sperrt neue (unverbunden = true)",
            "CANCEL": "True zieht eine offene Frage zurück und sperrt neue",
            "MSG": "Text der Frage (optional): ist er verbunden und bei der steigenden TRIG-Flanke nicht leer, ersetzt er `message` für diese Frage (Benachrichtigung und Reparatur); eine Änderung bei offener Frage sendet nichts neu",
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
    "NET_SSE": {
        "title": "Ereignisstrom empfangen (SSE)",
        "text": "Hält eine HTTP(S)-Verbindung zu einem Server-Sent-Events-Strom "
        "(`text/event-stream`), solange der Plan läuft, z. B. die Live-Daten einer Wallbox, "
        "eines Wechselrichter-Gateways oder einer Cloud-API. Jedes Ereignis (oder nur "
        "Ereignisse eines Namens) ist eine Nachricht: OUT sind seine Daten, EVENT sein Name. "
        "Ein abgerissener oder abgewiesener Strom verbindet sich mit wachsender Pause neu "
        "(1 s, verdoppelt bis 60 s; ein `retry:` des Servers legt die erste Pause fest) und "
        "schickt die Id des letzten Ereignisses als `Last-Event-ID` mit, damit der Server "
        "Verpasstes nachliefern kann. HTTP 204 beendet den Strom endgültig (Bausteinfehler). "
        + _NET_IN_COMMON,
        "ports": {
            **_NET_IN_PORTS,
            "OUT": "Daten des zuletzt gelieferten Ereignisses: JSON als Daten, sonst Text "
            "(siehe decode)",
            "EVENT": "Name des Ereignisses (`message`, wenn der Server keinen angibt)",
            "url": "URL des Ereignisstroms, `http://` oder `https://`",
            "headers": "HTTP-Header als Dict Name: Wert, z. B. "
            '`{"Authorization": "Bearer …"}` (in der Diagnose verborgen)',
            "event": "Nur Ereignisse dieses Namens annehmen (z. B. `power`), leer = alle",
            "decode": "Wie die Daten zu OUT werden: auto = JSON, wenn es sich parsen lässt, "
            "sonst Text; text = immer Text; json = nur JSON, alles andere wird verworfen",
            "max_bytes": "Größte Ereignisdaten in Bytes (größere Ereignisse werden verworfen "
            "und gezählt)",
        },
    },
    "NET_HTTP_POLL": {
        "title": "HTTP-Abfrage",
        "text": "Fragt eine HTTP(S)-API nach einem Wert: beim Planstart, alle interval_s "
        "Sekunden und bei einer steigenden Flanke von TRIG (immer nur eine Anfrage "
        "gleichzeitig). OUT ist die Antwort (JSON als Daten, sonst Text) oder, mit path, ein "
        "Teil davon, z. B. `data.items[0].power`; VALUE ist OUT als Zahl (Zahlen, Text mit "
        "einer Zahl, true/false als 1/0), sonst ungültig. Mit emit change ist nur ein neuer "
        "Wert ein Ereignis, mit every jede Antwort. Eine fehlgeschlagene Anfrage (keine "
        "Antwort, Zeitüberschreitung, HTTP-Status nicht 2xx, path nicht gefunden) setzt OK "
        "auf falsch und zeigt sich als Bausteinfehler; OUT und VALUE behalten den letzten "
        "guten Wert. Bis zur ersten Antwort ungültig; solange der Plan gestoppt oder das "
        "Blatt aus ist, wird nichts abgefragt. Im Entwicklungsmodus ist nur GET erlaubt (POST "
        "ist gesperrt). In einer Simulation oder einem Backtest wird nichts abgefragt: "
        "Handwerte, Signale und Szenarien sind OUT.",
        "ports": {
            "TRIG": "Steigende Flanke fragt sofort ab (zusätzlich zum Intervall)",
            "OUT": "Die Antwort oder ihr Teil an path (JSON als Daten, sonst Text)",
            "VALUE": "OUT als Zahl (ungültig, wenn es keine Zahl ist)",
            "OK": "Die letzte Abfrage hat geklappt",
            "STATUS": "HTTP-Statuscode der letzten Abfrage (0 = keine Antwort)",
            "url": "URL, `http://` oder `https://`; ein Query-String darf einen API-Schlüssel "
            "enthalten (er fehlt in Diagnose und Ereignisprotokoll)",
            "method": "GET (Standard) oder POST mit Body",
            "headers": "HTTP-Header als Dict Name: Wert, z. B. "
            '`{"Authorization": "Bearer …"}` (in der Diagnose verborgen)',
            "body": "Body eines POST: ein Dict oder eine Liste wird als JSON gesendet, Text als "
            "reiner Text; leer = kein Body. Bei GET ohne Wirkung",
            "path": "Welcher Teil der Antwort: Schlüssel mit Punkten, Listeneinträge mit [n] "
            "(ab 0 gezählt, [-1] = der letzte), Schlüssel mit Punkten oder Leerzeichen in "
            'Anführungszeichen, z. B. `data.items[0].power` oder `["sensor.temp"].value`; '
            "leer = die ganze Antwort",
            "interval_s": "Sekunden zwischen zwei Abfragen (mindestens 5, Standard 60)",
            "timeout_s": "Eine Abfrage nach so vielen Sekunden aufgeben",
            "emit": "change = nur ein Ereignis, wenn sich OUT ändert (Standard); every = jede "
            "Antwort ist ein Ereignis, auch wenn sie gleich ist",
        },
    },
    "NET_MODBUS_READ": {
        "title": "Modbus lesen",
        "text": "Liest Werte eines Modbus-TCP-Geräts (Wärmepumpe, Wechselrichter, Energiezähler, "
        "Batterie, Wallbox oder ein RS485-Gateway): beim Planstart, alle interval_s Sekunden "
        "und bei einer steigenden Flanke von TRIG. Die Register stehen in der Anleitung des "
        "Geräts: z. B. ein Wechselrichter mit der AC-Leistung im Input-Register 30775 als "
        "int32, oder eine Wärmepumpe mit der Vorlauftemperatur im Holding-Register 40001 als "
        "int16 in 0,1 °C. Viele Anleitungen zählen ab 1 und stellen die Tabellennummer voran "
        "(4xxxx = holding, 3xxxx = input, 1xxxx = discrete, 0xxxx = coil): dann ist Holding "
        "40001 die Adresse 0, 40002 die Adresse 1. Sieht der Wert falsch aus, die Adresse um "
        "eins kleiner oder größer versuchen. OUT ist der erste Wert als Zahl (Rohwert × scale "
        "+ offset; eine Coil oder ein Discrete Input als 1/0), DATA alle count Werte als "
        "Liste. Ein fehlgeschlagenes Lesen (keine Verbindung, Zeitüberschreitung, "
        "Modbus-Exception) setzt OK auf falsch, STATUS auf den Exception-Code und zeigt sich "
        "als Bausteinfehler; OUT und DATA behalten den letzten guten Wert. Bausteine, die "
        "denselben Host und Port lesen oder schreiben, teilen sich eine Verbindung (immer nur "
        "eine Anfrage; viele Geräte und Gateways erlauben nur eine oder zwei). Liest auch im "
        "Entwicklungsmodus. In einer Simulation oder einem Backtest wird nichts gelesen: "
        "Handwerte, Signale und Szenarien sind OUT.",
        "ports": {
            "TRIG": "Steigende Flanke liest sofort (zusätzlich zum Intervall)",
            "OUT": "Erster gelesener Wert, skaliert (Rohwert × scale + offset)",
            "DATA": "Alle gelesenen Werte als Liste, skaliert",
            "OK": "Das letzte Lesen hat geklappt",
            "STATUS": "Modbus-Exception-Code des letzten Lesens (0 = keiner; 1 unzulässige "
            "Funktion, 2 unzulässige Datenadresse, 3 unzulässiger Datenwert, 4 Gerätefehler, "
            "6 beschäftigt, 10/11 Gateway-Problem)",
            "host": "Hostname oder IP-Adresse des Geräts oder Gateways",
            "port": "TCP-Port (Modbus TCP: 502)",
            "unit": "Unit-Id (Slave-Id) des Geräts, oft 1; hinter einem Gateway die "
            "RS485-Adresse des Geräts; manche Geräte brauchen 0 oder 255",
            "table": "Welche Tabelle: holding = Holding-Register (lesen/schreiben, Funktion 3, "
            "4xxxx); input = Input-Register (nur lesen, Funktion 4, 3xxxx); coil = Coils "
            "(einzelne Bits lesen/schreiben, Funktion 1, 0xxxx); discrete = Discrete Inputs "
            "(einzelne Bits nur lesen, Funktion 2, 1xxxx)",
            "address": "Adresse des ersten Registers oder Bits, ab 0 gezählt (Holding 40001 in "
            "der Anleitung = 0)",
            "count": "Anzahl der zu lesenden Werte (1–125; ein 32-Bit-Typ belegt zwei "
            "Register pro Wert)",
            "data_type": "Wie Register zu Zahlen werden: uint16 (0…65535), int16 "
            "(−32768…32767), uint32/int32 (zwei Register), float32 (zwei Register, IEEE 754), "
            "bool (Register nicht 0). Bei Coils und Discrete Inputs ohne Wirkung",
            "word_order": "Reihenfolge der beiden Register eines 32-Bit-Werts: big = oberes "
            "Wort zuerst (AB CD, die meisten Geräte), little = unteres Wort zuerst (CD AB, "
            "„Word Swap“). Liest sich eine Leistung von 1500 W als 98 304 000, umstellen",
            "scale": "Faktor für den Rohwert: 0,1 macht aus 215 21,5 °C, 0,001 aus Wh kWh",
            "offset": "Wird nach dem Skalieren addiert (z. B. −273,15 für Kelvin)",
            "interval_s": "Sekunden zwischen zwei Lesevorgängen (mindestens 1, Standard 10)",
            "timeout_s": "Ein Lesen nach so vielen Sekunden aufgeben (die Verbindung wird beim "
            "nächsten Lesen neu aufgebaut)",
            "emit": "change = nur ein Ereignis, wenn sich ein Wert ändert (Standard); every = "
            "jedes Lesen ist ein Ereignis, auch ohne Änderung",
        },
    },
    "NET_MODBUS_WRITE": {
        "title": "Modbus schreiben",
        "text": "Schreibt IN in ein Holding-Register oder eine Coil eines Modbus-TCP-Geräts, "
        "z. B. die Solltemperatur einer Wärmepumpe oder die Leistungsgrenze eines "
        "Wechselrichters. Eine Zahl wird zuerst durch scale geteilt und gerundet (scale 0,1: "
        "21,5 °C wird als 215 geschrieben); eine Coil bekommt 1 für wahr oder eine Zahl "
        "ungleich 0. Ein Register nutzt Funktion 6 (Coil: 5), ein 32-Bit-Typ oder "
        "write_multiple Funktion 16 (Coil: 15). Die Adresse in der Anleitung des Geräts "
        "prüfen (Holding 40001 = Adresse 0) und wie oft das Gerät beschrieben werden darf: "
        "manche speichern jeden Schreibvorgang im Flash, dafür min_interval_s nutzen. STATUS "
        "ist der Modbus-Exception-Code eines abgewiesenen Schreibens. Teilt die Verbindung mit "
        "den anderen Modbus-Bausteinen desselben Hosts und Ports. Schreibt nur, wenn sich IN "
        "ändert (mode change), und bei einer steigenden Flanke von TRIG, auch mit gleichem "
        "Wert (mode trigger: nur dann). Wartet nie: das Ergebnis kommt später und wird zu OK "
        "und STATUS; ein fehlgeschlagenes Schreiben zeigt sich als Bausteinfehler. Der zuletzt "
        "geschriebene Wert bleibt gespeichert: nach einem Neustart wird nur ein anderer Wert "
        "geschrieben. Ein unverbundenes IN schreibt nichts. Im Backtest und in der Simulation "
        "wird nichts geschrieben: die Schreibvorgänge werden nur aufgezeichnet. Im "
        "Entwicklungsmodus ist der Baustein gesperrt (kein Netzwerk).",
        "ports": {
            **_NET_PORTS,
            "IN": "Zu schreibender Wert (Zahl, oder bool für eine Coil)",
            "OK": "Das letzte Schreiben hat geklappt",
            "STATUS": "Modbus-Exception-Code des letzten Schreibens (0 = keiner; 2 unzulässige "
            "Datenadresse, 3 unzulässiger Datenwert, 4 Gerätefehler)",
            "host": "Hostname oder IP-Adresse des Geräts oder Gateways",
            "port": "TCP-Port (Modbus TCP: 502)",
            "unit": "Unit-Id (Slave-Id) des Geräts, oft 1; hinter einem Gateway die "
            "RS485-Adresse des Geräts",
            "table": "holding = Holding-Register (Funktion 6/16, 4xxxx), coil = einzelnes Bit "
            "(Funktion 5/15, 0xxxx)",
            "address": "Adresse des Registers oder der Coil, ab 0 gezählt (Holding 40001 in der "
            "Anleitung = 0)",
            "data_type": "Wie IN zu Registern wird: uint16, int16, uint32/int32 (zwei "
            "Register), float32 (zwei Register), bool (1/0). Ein Wert außerhalb des Bereichs "
            "wird nicht geschrieben (Bausteinfehler)",
            "word_order": "Reihenfolge der beiden Register eines 32-Bit-Werts: big = oberes "
            "Wort zuerst (AB CD), little = unteres Wort zuerst (CD AB, „Word Swap“)",
            "scale": "IN wird vor dem Schreiben dadurch geteilt: 0,1 schreibt 21,5 als 215",
            "write_multiple": "Immer Funktion 16 (Coil: 15) nutzen, auch für ein Register; "
            "manche Geräte nehmen nur das an",
            "timeout_s": "Ein Schreiben nach so vielen Sekunden aufgeben",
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
        "text": "Wahr, wenn eine ungerade Anzahl Eingänge wahr ist (bei zwei Eingängen: genau einer). Jede Änderung eines einzelnen Eingangs kippt den Ausgang, so können mehrere Schalter auf ein TAPS gehen. Offene Eingänge zählen als falsch.",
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
    "TAPS": {
        "title": "Mehrfach-Tippen",
        "text": "Q ist für einen Rechenschritt wahr, wenn IN innerhalb von PT Sekunden N-mal "
        "gewechselt hat, z. B. ein Wandschalter schnell an-aus-an geschaltet oder ein Taster "
        "dreimal gedrückt. `edges` legt fest, was zählt: both (jeder Wechsel, für Schalter), "
        "rising oder falling (Tastendrücke). Das erste gültige IN ist die Referenz, kein "
        "Wechsel; nach Q beginnt die Zählung neu. CNT zeigt die gezählten Wechsel im Fenster.",
        "ports": {
            "IN": "Zustand des Schalters oder Tasters",
            "N": "Anzahl Wechsel, die Q auslösen",
            "PT": "Fenster in Sekunden: die N Wechsel müssen hineinfallen",
            "edges": "Gezählte Wechsel: both, rising (aus→an) oder falling (an→aus)",
            "Q": "Impuls, wenn das Muster vollständig ist",
            "CNT": "Gezählte Wechsel im Fenster",
        },
    },
    "SEQ": {
        "title": "Sequenz",
        "text": "Eine steigende Flanke an TRIG spielt die `steps` an OUT ab: Paare Wert:Sekunden, "
        "durch Kommas getrennt, z. B. `-1:1, 1:0.5, 0:0.2, 1:0.5, 0:0.5`. Danach geht OUT auf "
        "`idle` zurück und DONE ist für einen Rechenschritt wahr. INV spiegelt die Werte "
        "(beim Start übernommen), EN falsch überspringt die Schritte (DONE sofort nach dem "
        "Auslöser). Ein Auslöser während des Ablaufs wird ignoriert. Mit einem Ausgang Zahl "
        "(cover = move) auf einem cover.* ist das ein kurzes Antippen: > 0 öffnet, < 0 "
        "schließt, 0 stoppt; mit einem 0-Schritt enden, damit der Rollladen vor DONE steht. "
        "Ungültige Eingänge machen ihn nicht ungültig: TRIG ist dann keine Flanke, EN gilt als "
        "wahr, INV als falsch.",
        "ports": {
            "TRIG": "Eine steigende Flanke startet die Sequenz",
            "EN": "Falsch: Schritte überspringen, DONE sofort",
            "INV": "Werte spiegeln (z. B. andere Richtung an einer Endlage)",
            "steps": "Wert:Sekunden, ... nacheinander abgespielt",
            "idle": "OUT außerhalb der Sequenz",
            "OUT": "Wert des aktuellen Schritts, sonst idle",
            "BUSY": "Die Sequenz läuft",
            "DONE": "Impuls am Ende der Sequenz (oder sofort, wenn übersprungen)",
        },
    },
    "CONFIRM_JOG": {
        "title": "Bestätigungsfahrt",
        "text": "Bestätigt eine Wandschalter-Geste mit dem Motor: eine steigende Flanke an TRIG "
        "(z. B. von Mehrfachtipp) spielt `steps` an MOVE ab (Wert:Sekunden, -1 ab, 1 auf, 0 "
        "Stopp; MOVE an einen Ausgang Zahl mit cover = move). Standard: 2 s ab, dreimal "
        "Lamellen wackeln, 2 s zurück, Stopp. Steht der Rollladen unten (POS unter `below` % "
        "jetzt oder in den letzten `hold_s` Sekunden), läuft die Fahrt gespiegelt. Ist die "
        "Fahrt zu Ende, ist AUTO für einen Rechenschritt wahr (zurück auf Automatik); AUTO "
        "folgt auch dem Taster BTN. Ein Auslöser während der Fahrt wird ignoriert.",
        "ports": {
            "TRIG": "Eine steigende Flanke startet die Fahrt (die Geste)",
            "POS": "Position des Rollladens (%)",
            "BTN": "Taster: sofort zurück auf Automatik",
            "steps": "Wert:Sekunden, ... nacheinander abgespielt",
            "idle": "MOVE außerhalb der Fahrt",
            "below": "Unter dieser Position (%) gilt der Rollladen als unten",
            "hold_s": "So viele Sekunden nach dem Unten-Stehen gilt er noch als unten",
            "MOVE": "-1 ab, 1 auf, 0 Stopp (an einen Ausgang Zahl mit cover = move)",
            "BUSY": "Die Fahrt läuft",
            "AUTO": "Impuls am Ende der Fahrt und solange der Taster gedrückt ist",
        },
    },
    "BLINDS": {
        "title": "Jalousien",
        "text": "Die Automatik aller Jalousien eines Raums in einem Baustein: Sonnenschutz mit "
        "Lamellen, die der Sonne folgen (Cut-off), Fenstergeometrie (Überstand, Seitenwände), "
        "Hitze- und Wintermodus, Handfahrt (die Automatik wartet), Tür, Privatsphäre, Schließen "
        "auf Abruf, Windwächter, Nacht-Halt. Der Baustein schreibt keine Entitäten: Positionen "
        "und Lamellen verlassen ihn in `status` (mit Entbündeln auf COVER-Bausteine, die die "
        "Position über `pos_<name>` in `env` zurückmelden). `env` enthält die Raumsensoren "
        "(Bündel): elev, az (nötig), t_max, sun, t_room, presence, home, gust, heating, wind_ok "
        "(0 = keine Winddaten), door, pos_<name> (Position jeder Jalousie), anyone, day und "
        "optional dark; ein Schlüssel mit `_<name>` am Ende gilt nur für diese Jalousie "
        "(gust_links = der Wind dieser Fassade). `blinds` listet die Jalousien: name, window "
        "(Nummer im Fassaden-Baustein, 0 = keins), door (true = der Türeingang sperrt diese "
        "Jalousie), override (eigene Einstellungen). Einstellungen: Standard < `cfg` < eigene. "
        "Zusätzlich zur Logik der Vorlage erkennt der Baustein Dunkelheit (Sonne unter "
        "`elev_dark` für `t_dark_min`; der env-Schlüssel dark gewinnt) und führt den Speicher "
        "„Beschatten jetzt“: `now` schaltet die Schwellen für Einstrahlung, Temperatur und "
        "Scheibe aus, bis auto, das Ende der Beschattung, niemand zuhause (anyone), Nacht (day) "
        "oder eine Handfahrt kommt. `status` hat pos_/tilt_/shade_/privacy_/wind_/hand_/tilted_/"
        "lit_/why_<name> je Jalousie und shade, privacy, wind, hand, tilted, down (Privatsphäre "
        "oder gekippt), open (eine Position über 5 %), dark, now für die Gruppe. Positionen wie "
        "in Home Assistant: 0 = zu, 100 = offen. Privatsphäre-Halt von Hand: eine steigende "
        "Flanke an `privacy` (z. B. unterer Taster 4x getippt) fährt alle Jalousien nach unten "
        "mit geschlossenen Lamellen und hält sie dort. Nur `auto` (steigende Flanke) beendet "
        "ihn, nicht die Schaltpunkte der Beschattung, Abwesenheit, der Anwesenheits-Timeout "
        "oder eine Handfahrt (eine Handfahrt ändert die Position, die Automatik bleibt "
        "draußen). `close` wird solange ignoriert. Würde die Beschattung beginnen, fahren die "
        "Jalousien nicht: `status` `ask_auto` ist für eine Auswertung wahr und `push` trägt den "
        "Text `ask_auto` (an einen Frage-Baustein, Ja an `auto`). Der Windwächter gewinnt "
        "weiterhin, aber nicht sofort: Zucken (0,05 s Lamellen auf, 0,3 s zu, sie enden also "
        "geschlossen; `move_<name>` = 1 auf, -1 zu, 0 Stopp, sonst ungültig, an einen "
        "Zahlenausgang mit cover = move) warnt den Raum: 1x am Anfang, 2x fünf Minuten vorher, "
        "3x eine Minute vorher, dann fahren die Jalousien nach `privacy_wind_delay_min` hoch. "
        "Endet der Windwächter vorher, bewegt sich nichts. Böen ab `privacy_wind_now` zucken "
        "einmal und fahren sofort hoch. Nach dem Windwächter gilt der Halt wieder (unten, "
        "zu). `status` hat zusätzlich privacy_hand_<name> / privacy_hand (Halt aktiv, auch in privacy und "
        "down), move_<name>, ask_auto_<name> / ask_auto. "
        "Profile: `profiles` listet benannte Sätze von Überschreibungen der Jalousie-Einstellungen "
        "(`set`, jeder Schlüssel der Art blind, gegen seine Grenzen geprüft; unbekannte Schlüssel "
        "sind Fehler) mit `max_h`. Aktives Profil = das manuelle (`profile_set` >= 0, eine "
        "Änderung des Werts startet es) sonst die automatische Wahl (`profile`; 0 = "
        "Grundeinstellungen, 1..n = Listenreihenfolge). Schichten: Standard < `cfg` < eigene "
        "Einstellungen der Jalousie < Profil < jetzt beschatten. Ein Wechsel des aktiven Profils "
        "wirkt sofort (Schaltpunkte ohne Verzögerung, Ziele werden neu gesendet). Das manuelle "
        "Profil endet mit einer steigenden Flanke an `auto` oder `profile_off` (z. B. Fernseher "
        "aus) oder nach `max_h` Stunden; dann pulst `profile_end` und `status` `profile_end` "
        "ist wahr, damit der Plan die Auswahl zurücksetzen kann. `status` hat außerdem profile "
        "(aktiver Index), profile_name, profile_manual; `why` bekommt den Profilnamen "
        "vorangestellt. Die Einstellung `hold_closed` (+ hold_pos, hold_tilt) hält die "
        "Jalousien unten mit geschlossenen Lamellen, egal ob Sonne, Tag oder Nacht (Kino, "
        "`status` cinema). Schichten, die oberste gewinnt: 1 Handposition (am Behang oder in "
        "Home Assistant; NICHT vor Wind geschützt: der Windwächter fährt diese Jalousie nicht "
        "hoch, solange sie gilt, `status` wind bleibt wahr, und er greift sofort, wenn die "
        "Handposition endet), 2 Windwächter (Tür: hoch wie bisher), 3 manueller "
        "Privatsphäre-Halt, `close` und die Zustände gekippt / Abend-Privatsphäre, 4 "
        "Profil-Halt `hold_closed`, 5 automatische Beschattung, 6 Nacht, Privatsphäre durch "
        "Anwesenheit und der Standard. Die Modi setzen sich nicht gegenseitig zurück: das Ende "
        "des Profil-Halts (`profile_off`, `max_h`, `profile_set` gelöscht) nimmt nur seine "
        "Schicht weg, Beschattungs-Latch, Beschattungszustand und manueller Privatsphäre-Halt "
        "bleiben, die nächste Schicht gilt sofort (Beschattungsposition, nicht hoch); die "
        "Beschattungslogik (Latch, `t_on_min` / `t_off_min`, Schaltpunkte) läuft hinter jedem "
        "Halt weiter. `auto` beendet Handposition, manuellen Privatsphäre-Halt, manuelles Profil "
        "und close, setzt aber eine laufende Beschattung oder den Jetzt-beschatten-Latch nicht "
        "zurück: gelten die Sonnenbedingungen, wird sofort beschattet.",
        "ports": {
            "env": "Raumsensoren und Positionen (Bündel, z. B. aus Bündeln)",
            "facade": "Fassade und Fenster (Baustein Balkon / Fassade)",
            "cfg": "Einstellungen der Art blind; unverdrahtet = die Standardwerte",
            "auto": "Eine steigende Flanke beendet Handfahrt, manuellen Privatsphäre-Halt und manuelles Profil sofort und fährt auf das Ziel der Automatik; eine laufende Beschattung (und der Jetzt-beschatten-Latch) bleibt",
            "now": "Eine steigende Flanke: jetzt beschatten: die Beschattung bleibt, solange jemand zu Hause ist, auch bei schwacher Sonne oder Kälte; sie endet nur durch elev_min / Nacht, niemand zu Hause, eine Handfahrt, eine steigende Flanke an auto oder wenn die Sonne die Fassade verlässt; beendet auch eine Handbedienung, close und den manuellen Privatsphäre-Halt und fährt die Jalousien auf die Beschattungswerte",
            "close": "Eine steigende Flanke schließt die Jalousien samt Lamellen (z. B. Heimkehr im Dunkeln, Ja auf die Abendfrage); eine gekippte schließt nur die Lamellen",
            "privacy": "Eingang: eine steigende Flanke startet den Privatsphäre-Halt von Hand (unten, Lamellen zu, nur auto beendet ihn). Ausgang: Eine Jalousie bleibt unten wegen Privatsphäre (Anwesenheits-Privatsphäre, Privatsphäre-Halt von Hand, geschlossen, Nacht-Halt); `privacy_hand` im status unterscheidet den Halt von Hand",
            "tilt_ofs": "Beschattungskorrektur der Lamellen in Prozentpunkten (+ = mehr Beschattung = Lamellen weiter geschlossen, − = offener); gilt, solange die Automatik beschattet, eine Änderung wird sofort gesendet; unbeschaltet = 0",
            "slats": "Eine steigende Flanke schließt die Lamellen einer gekippten Jalousie (Privatsphäre, keine Fahrt)",
            "blinds": "Die Jalousien: name, window, door, override (JSON-Liste, bis 8)",
            "profiles": "Beschattungsprofile (JSON-Liste, bis 8): {name, max_h, set}; set = Überschreibungen von Jalousie-Einstellungen, max_h = Stunden, bis ein manuelles Profil zurückfällt (0 = unbegrenzt); Index 1..n = Listenreihenfolge, 0 = die Grundeinstellungen",
            "profile": "Eingang: automatische Profilwahl (Index, 0 = Grundeinstellungen, z. B. 1 = abwesend); ungültig = 0. Ausgang: das aktive Profil (Index)",
            "profile_set": "Manuelles Profil (z. B. Kino): ein geänderter Wert >= 0 startet es, es hält bis zu einer steigenden Flanke an auto oder profile_off oder bis max_h; negativ oder unverdrahtet = keins. Diese Auswahl zurücksetzen, wenn profile_end pulst",
            "profile_off": "Eine steigende Flanke beendet das manuelle Profil (z. B. Fernseher aus): nur der Profil-Halt geht, Beschattung, manueller Privatsphäre-Halt und close bleiben",
            "lang": "Sprache der Push- und Begründungstexte",
            "title": "Titel der Push-Nachrichten (leer = Blinds / Jalousien)",
            "texts": "Eigene Texte: Schlüssel privacy, wind, wind_fail, wind_hand, why_windy ... (JSON)",
            "elev_dark": "Es ist dunkel, wenn die Sonne unter dieser Höhe steht (°)",
            "t_dark_min": "... so lange (min)",
            "privacy_wind_delay_min": "Wind beim Privatsphäre-Halt: hoch nach so vielen Minuten (Zucken am Anfang, 5 und 1 min vorher); endet der Windwächter früher, wird abgebrochen",
            "privacy_wind_now": "Böen ab diesem Wert (km/h) fahren auch beim Privatsphäre-Halt nach einmal Zucken hoch; 0 = Windgrenze + 20",
            "status": "Befehle und Zustände je Jalousie und der Gruppe (Bündel, siehe Text)",
            "push": "Push-Nachricht {title, message} (Privatsphäre, Wind); {} zwischen den Nachrichten",
            "shade": "Eine Jalousie beschattet",
            "wind": "Windwächter bei einer Jalousie aktiv",
            "hand": "Eine Jalousie ist von Hand verstellt (die Automatik wartet; die Handposition steht über dem Windwächter)",
            "why": "Warum die Jalousien tun, was sie tun (Diagnose)",
            "profile_end": "Puls für eine Auswertung, wenn das manuelle Profil durch eine Flanke oder max_h endete (die Auswahl an profile_set zurücksetzen)",
        },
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
        "0,1 = eine Nachkommastelle. MODE: nearest = kaufmännisch (2,5 → 3), up = auf, down = ab. "
        "HYST > 0 hält den letzten Wert, bis IN mehr als STEP/2 + HYST davon entfernt ist – so springt "
        "ein Wert um eine Rundungsgrenze nicht hin und her (z. B. STEP 0,5, HYST 0,1 für Thermostate "
        "mit halben Graden).",
        "ports": {
            "STEP": "Raster, z. B. 1, 0,5 oder 0,1 (≤ 0 = nicht runden)",
            "HYST": "Hysterese über den halben Schritt hinaus (0 = aus)",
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
        "text": "Lineare Interpolation zwischen 2 bis 20 Stützpunkten x:y; außerhalb hält OUT "
        "den Endwert oder setzt das Endsegment fort (OUTSIDE). Der Dialog hat einen Kennlinien-Editor. "
        "Beispiel Heizkurve: -10:55; 0:45; 10:35; 20:25.",
        "ports": {
            "POINTS": "2 bis 20 Stützpunkte x:y, durch ; getrennt, x aufsteigend",
            "OUTSIDE": "Außerhalb der Stützpunkte: hold = erster/letzter Wert, extrapolate = Endsegment fortsetzen",
        },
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
        "stoßfreier Hand/Automatik-Umschaltung und D-Anteil nur auf den Istwert. Anti-Windup: "
        "der I-Anteil hält an den Stellgrenzen an; ist TRACK verbunden (der wirklich gelieferte "
        "Tastgrad, z. B. PWM TRACK über eine verzögerte Leitung), zieht eine Rückrechnung ihn "
        "auf diesen Wert, sodass ein gesperrtes Ventil oder ein begrenzter Antrieb ihn nicht "
        "aufwickelt. Fußbodenheizung: OUT_MAX 90 und TRACK vom PWM empfohlen. Optional: "
        "Änderungsgrenze für den I-Anteil und Totband.",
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
            "TRACK": "Wirklich gelieferter Tastgrad (≥ 0, z. B. PWM TRACK): Anti-Windup durch Rückrechnung; unverbunden (−1) = aus",
            "OUT": "Stellgröße",
            "reverse": "Wirkrichtung umkehren (z. B. Kühlen: Ausgang steigt, wenn PV über SP)",
            "cycle_s": "Rechentakt in Sekunden",
            "track_ti": "Rückrechnungszeit Tt in Sekunden (0 = TI / 2); kürzer zieht den I-Anteil schneller nach",
            "i_rate_pct_h": "Größte Änderung des I-Anteils in % pro Stunde (0 = keine Grenze), gegen „alles auf einmal“",
            "deadband_k": "Totband um SP in K (0 = keins): nur der Fehler darüber zählt, der Ausgang bleibt stetig",
        },
    },
    "HAND_OVERRIDE": {
        "title": "Handeingriff",
        "text": "Pausiert die Automatik, solange ein Wert von Hand am Gerät verstellt wurde. AUTO ist der Automatikwert, ACT der vom Gerät zurückgelesene Wert. Eine Abweichung |ACT - AUTO| über `tol`, die `t_stable_s` lang bleibt (länger als der Mindestabstand des Schreibers, eigenes Schreiben zählt also nie), ist ein Handeingriff: für `t_pause_s` hält OUT den Handwert (ACT bei der Erkennung) und HAND ist true, REMAIN zählt die Restminuten. Die Pause endet vorzeitig bei steigender Flanke von RST, wenn EN false wird, und (mit `end_on_auto_change`) wenn AUTO einige Sekunden lang um mehr als `tol` von seinem Wert zu Beginn der Pause entfernt steht (ein kurzzeitiger AUTO nach einem Neustart beendet sie nicht). In der Pause wird ACT nur dann ein neuer Handwert, wenn es von dem abweicht, was der Baustein ausgegeben hat, und `t_stable_s` lang abweicht; ein konstanter Versatz, der nach dem Baustein aufgeschaltet wird (z. B. eine Anhebung), wird am Echo des eigenen Schreibens erkannt und nicht für einen Handeingriff gehalten. `tol` muss über der Totzone des Schreibers und der Geräteschrittweite (Rundung) liegen, sonst zählen YAACs eigene, nicht geschriebene oder gerundete Werte als Handeingriff. FREEZE ist für jede Absenkung nötig, die der Plan selbst hinter diesem Baustein schreibt (Fenster, Abwesenheit), sonst gilt sie als Handeingriff. Nach dem Ende wird die Abweichung ignoriert, bis ACT einmal AUTO entsprach oder `t_stable_s` vergangen ist, damit das noch nicht beschriebene Gerät nicht als neuer Handeingriff gilt. Solange FREEZE true ist (z. B. Fenster offen), vergleicht die Erkennung das bei der steigenden Flanke gemerkte ACT statt des aktuellen, es beginnt keine neue Pause und eine laufende Pause behält ihren Handwert; eine vom Plan geschriebene Fensterabsenkung gilt so nicht als Handeingriff; danach gilt dieselbe Schonzeit. Mit EN false gibt es keine Erkennung und OUT = AUTO. AUTO ungültig gibt OUT ungültig, außer in der Pause; ACT ungültig setzt die Erkennung aus und behält den Zustand; EN ungültig (z. B. Thermostat ausgefallen) behält den Zustand ebenfalls, nur ein ausdrückliches false beendet die Pause. `t_stable_s` ist mindestens 1. Die Pause übersteht einen Neustart.",
        "ports": {
            "AUTO": "Automatikwert",
            "ACT": "Vom Gerät zurückgelesener Wert (dieselbe Entität wie der Ausgang, ggf. Attribut)",
            "EN": "false = keine Erkennung, laufende Pause endet, OUT = AUTO",
            "FREEZE": "true = das bei der steigenden Flanke gemerkte ACT vergleichen, keine neue Pause (z. B. Fenster offen)",
            "RST": "Steigende Flanke beendet die Pause",
            "OUT": "AUTO, in der Pause der Handwert",
            "HAND": "Pause aktiv (Handeingriff erkannt)",
            "REMAIN": "Restminuten der Pause (0 = keine)",
            "tol": "Abweichung |ACT - AUTO| darüber gilt als Handeingriff; über Totzone des Schreibers und Geräteschrittweite",
            "t_stable_s": "So lange (s) muss die Abweichung bleiben, mindestens 1; mehr als der Mindestabstand des Schreibers",
            "t_pause_s": "Länge der Pause (s)",
            "end_on_auto_change": "Die Pause endet vorzeitig, wenn AUTO sich seit Beginn der Pause um mehr als tol ändert",
        },
    },
    "SETPOINT_LEARN": {
        "title": "Sollwert lernen",
        "text": "Lernt die Sollwert-Verschiebung eines Raums aus Handeingriffen, als Kennlinie über der "
        "Außentemperatur AT. Ein Handeingriff ist eine Änderung des Thermostat-Sollwerts ACT weg vom Sollwert SP, "
        "den YAAC vorgibt, um mindestens `min_dev`, die `hold_s` lang bleibt (eigene Schreibvorgänge von YAAC "
        "bewegen ACT zu SP hin und zählen nie; eine spätere Änderung von SP, z. B. die Handpause, die ACT "
        "übernimmt, bricht ihn nicht ab); seine Größe ist ACT minus SP bei seinem Beginn, die AT bei seinem "
        "Beginn wird gemerkt. Die Eingriffe eines Kalendertags werden zu einer Netto-Richtung summiert (hoch, "
        "runter, hoch = hoch; netto unter `day_min` = keine) und behalten ihre mittlere AT; ein Tag zählt für hoch "
        "oder für runter, Tage der Gegenrichtung heben sich nicht auf. Sobald `n_days` der letzten `window_days` "
        "Tage (5 von 7, heute mitgezählt, einzelne Tage ohne Eingriff erlaubt) in einem AT-Band (AT innerhalb "
        "±`band` K um einen von ihnen) angehoben wurden, wird ASK_UP an und QUESTION enthält den Text mit der "
        'mittleren AT dieser Tage (z. B. "Wohnzimmer: Sollwert bei ca. 3 °C außen dauerhaft +0,5 K?"), bis YES '
        "oder NO kommt (steigende Flanken, z. B. von einem ASK-Baustein mit Kanal Reparaturen und ohne "
        "Zeitlimit; ASK_UP / ASK_DOWN bleiben an, solange die Frage offen ist, und gehen nach jeder Antwort für eine Auswertung auf false, "
        "damit ein zweites fertiges Band eine eigene steigende Flanke bekommt; eine durch CANCEL des ASK-Bausteins zurückgezogene Frage ist keine Antwort, "
        "sie bleibt offen und wird erneut gestellt). Eine Änderung, die ACT nicht bestätigen kann, weil ACT am Ende der Haltezeit ungültig ist, wird verworfen. YES ändert die gelernte Kennlinie der Saison (Heizen, oder Kühlen solange COOL an ist) um "
        "`step` bei dieser AT und auf einer Seite davon. Heizen: eine Anhebung gilt für den ersten Punkt bei oder "
        "über der AT und alle kälteren Punkte (bei 4 °C zu kalt ist darunter mindestens so kalt), eine Absenkung "
        "für den letzten Punkt bei oder unter der AT und alle wärmeren. Kühlen umgekehrt (bei 24 °C zu stark "
        "gekühlt ist es bei mehr Hitze erst recht: Anhebung zu den wärmeren Punkten, Absenkung zu den kälteren). "
        "Die Punkte der anderen Seite bleiben; die Kennlinie geht über das eine Segment dazwischen linear über, "
        "und die geänderte Seite wird ausgeglichen, damit sie nie unter (Anhebung) bzw. über (Absenkung) dem "
        "Wert an der AT liegt: die Heizkennlinie fällt mit AT, die Kühlkennlinie steigt. Jeder Punkt ist auf "
        '±`max_ofs` begrenzt (an der Grenze keine Frage). NO fragt in diesem Band `snooze_d` Tage nicht mehr, SNZ1/SNZ2/SNZ3 `snooze1_d`/`snooze2_d`/`snooze3_d` Tage (7/14/28: Antworten wie "1/2/4 Wochen nicht fragen", z. B. von den Knöpfen ALT/ALT2/ALT3 von ASK); alle '
        "beide vergessen die Tage des Bands. Mit `lower` gilt dasselbe fürs Absenken (ASK_DOWN, −`step`). OFS ist "
        "die Kennlinie bei der aktuellen AT (Punkte alle `at_step` K von `at_min` bis `at_max`, linear dazwischen, "
        "außerhalb gehalten; bei ungültiger AT die letzte AT). Ohne Draht an AT haben die Tage keine AT und jedes "
        "YES verschiebt die ganze Kennlinie: eine feste Verschiebung (Text `question`). OFS zum Grundsollwert des "
        "Raums addieren (ein Draht zurück in die Sollwertkette braucht `delay`). Kennlinien, gezählte Tage, offene "
        "Frage und Sperrzeiten überstehen einen Neustart (eine alte feste Verschiebung wird eine flache "
        "Kennlinie). Die Eigenschaften zeigen beide Kennlinien in einem Kennlinien-Editor (online: die gelernten "
        "CURVE_HEAT/CURVE_COOL); eine bearbeitete Kennlinie (`curve_heat`/`curve_cool`, x:y wie bei INTERP) oder "
        "ein fester Wert (`ofs_heat`/`ofs_cool`) wird übernommen, wenn er geändert wird. Mit `apply` `local` ändert JA nur die zwei "
        "Punkte um die AT der Frage (lineare Gewichte, genau `step` bei der AT, keine Monotonie), z. B. für eine Beschattungskorrektur "
        'in % über der Sonnenhöhe (`at_min`/`at_max`/`at_step` 0 … 60 … 5, `unit` "%", `at_unit` "°"). Mit `window_en_days` ist das '
        "Fenster die letzten `window_days` Tage, an denen EN irgendwann an war (bewölkte oder leere Tage zählen nicht und schieben ältere nicht hinaus).",
        "ports": {
            "ACT": "Sollwert des Thermostats (IN_REAL, Attribut temperature der climate-Entität)",
            "SP": "Sollwert, den YAAC vorgibt (der Wert am Eingang des Ausgabebausteins)",
            "AT": "Außentemperatur (z. B. Prognose-Mittel der nächsten Stunden); unverdrahtet = eine feste Verschiebung",
            "COOL": "Kühlsaison: Kühl-Kennlinie lernen und ausgeben (aus = Heizen)",
            "EN": "Lernen an (aus z. B. bei offenem Fenster oder wenn das Thermostat nicht im Handmodus ist)",
            "YES": "Antwort Ja (steigende Flanke): Schritt übernehmen",
            "NO": "Antwort Nein (steigende Flanke): von vorn, snooze_d Tage keine Frage in diesem AT-Band",
            "SNZ1": 'Antwort "länger nicht fragen" 1 (steigende Flanke): wie NO, aber snooze1_d Tage',
            "SNZ2": 'Antwort "länger nicht fragen" 2 (steigende Flanke): wie NO, aber snooze2_d Tage',
            "SNZ3": 'Antwort "länger nicht fragen" 3 (steigende Flanke): wie NO, aber snooze3_d Tage',
            "OFS": "Gelernte Verschiebung der aktuellen Saison bei der aktuellen AT in K (zum Grundsollwert addieren)",
            "OFS_HEAT": "Gelernte Verschiebung Heizen bei der aktuellen AT in K",
            "OFS_COOL": "Gelernte Verschiebung Kühlen bei der aktuellen AT in K",
            "UP_DAYS": "Tage mit Anhebung von Hand im Fenster (die meisten in einem AT-Band)",
            "DOWN_DAYS": "Tage mit Absenkung von Hand im Fenster (die meisten in einem AT-Band)",
            "TODAY": "Netto-Handeingriff von heute in K",
            "ASK_UP": "Frage offen: dauerhaft um step anheben (→ ASK.TRIG)",
            "ASK_DOWN": "Frage offen: dauerhaft um step absenken (nur mit lower)",
            "QUESTION": "Text der offenen Frage, leer wenn keine",
            "CURVE_HEAT": "Gelernte Heiz-Kennlinie als x:y-Punkte (AT in °C : Verschiebung in K)",
            "CURVE_COOL": "Gelernte Kühl-Kennlinie als x:y-Punkte (AT in °C : Verschiebung in K)",
            "room": "Raumname in der Frage (leer = Baustein-ID)",
            "n_days": "Tage mit Eingriff (gleiche Richtung, ein AT-Band) bis zur Frage",
            "window_days": "Fenster der letzten Tage (heute mitgezählt), in dem die Tage gezählt werden",
            "day_min": "Kleinster Netto-Eingriff eines Tags in K; darunter zählt der Tag als keiner",
            "step": "Schritt in K, der bei YES addiert wird (bei der AT der Frage und auf einer Seite davon)",
            "min_dev": "Kleinster Handeingriff gegenüber SP, der zählt, in K",
            "hold_s": "So lange (s) muss ein Handeingriff bleiben, damit er zählt",
            "max_ofs": "Grenze jedes Kennlinienpunkts (±K); an der Grenze keine Fragen mehr",
            "snooze_d": "Tage ohne Frage in diesem AT-Band nach NO",
            "snooze1_d": "Tage ohne Frage in diesem AT-Band nach SNZ1 (Standard 7)",
            "snooze2_d": "Tage ohne Frage in diesem AT-Band nach SNZ2 (Standard 14)",
            "snooze3_d": "Tage ohne Frage in diesem AT-Band nach SNZ3 (Standard 28)",
            "lower": "Auch Absenken lernen (Frage −step, Ausgang ASK_DOWN)",
            "at_min": "Außentemperatur des ersten Kennlinienpunkts (°C)",
            "at_max": "Außentemperatur des letzten Kennlinienpunkts (°C)",
            "at_step": "Abstand der Kennlinienpunkte in K (höchstens 20 Punkte)",
            "band": "Tage zählen zusammen, wenn ihre AT innerhalb ±band K liegen",
            "ofs_heat": "Setzt die Heiz-Kennlinie flach auf diese Verschiebung; übernommen, wenn geändert",
            "ofs_cool": "Setzt die Kühl-Kennlinie flach auf diese Verschiebung; übernommen, wenn geändert",
            "curve_heat": "Heiz-Kennlinie von Hand (x:y; …, leer = nur gelernt); übernommen, wenn geändert",
            "curve_cool": "Kühl-Kennlinie von Hand (x:y; …, leer = nur gelernt); übernommen, wenn geändert",
            "question": "Text von QUESTION ohne AT; {room} = Raum, {step} = Schritt mit Vorzeichen, {dir} = anheben / absenken; leer = Standard von `lang`",
            "question_at": 'Text von QUESTION mit AT; {room}, {step}, {dir}, {at} = Außentemperatur (°C, ganzzahlig), {range} = wo die Änderung gilt (z. B. "ca. 3 °C außen und kälter"); leer = Standard von `lang`',
            "lang": "Sprache der Standard-Fragetexte (en oder de)",
            "decimal": "Dezimalzeichen des Schritts in QUESTION (. oder ,)",
            "apply": "Was JA ändert: season = eine Seite der Kurve (Heiz-/Kühlregel), local = nur die zwei Punkte um die AT der Frage (Beschattung über die Sonnenhöhe)",
            "window_en_days": "Das Fenster zählt nur Tage, an denen EN irgendwann an war (die letzten window_days solcher Tage); Tage ohne Lernen zählen nicht und schieben ältere nicht hinaus",
            "unit": "Einheit von step in den Standard-Fragetexten (K, % ...)",
            "at_unit": "Einheit von AT in den Standard-Fragetexten mit apply local (°C, ° ...)",
        },
    },
    "SHADE_LEARN": {
        "title": "Beschattung lernen (Sonnenstand)",
        "text": "Lernt eine Beschattungskorrektur (Lamellenwinkel) je Sonnenstand aus Handkorrekturen, "
        "nicht je Tag. Der Sonnenstand wird einem Feld zugeordnet: Höhenzeilen von `elev_step` (10°) ab 0° "
        "(die letzte Zeile beginnt bei `elev_max`, 70°, und ist nach oben offen) × Azimutsektoren von "
        "`az_step` (20°) rund um den Kreis, absolut (0° = Nord, im Uhrzeigersinn; `az_offset` verschiebt "
        "die erste Kante, z. B. auf die Kante einer Fassade). Eine Korrektur ist eine Änderung von ACT "
        "(die heutige Korrektur, z. B. der +/- Helfer in %, ohne den gelernten Versatz) um mindestens "
        "`min_dev`, die `hold_s` lang bleibt; mehrere Klicks hintereinander sind eine Änderung. Sie ist "
        "eine Beobachtung, ihr Vorzeichen die Richtung, im Feld des Sonnenstands (ELEV, AZ) zum Zeitpunkt "
        "der Änderung. Eine Änderung, die innerhalb von `undo_s` auf den Wert vor der vorigen Änderung "
        "zurückgeht, ist ein zurückgenommener Versuch: sie nimmt jene Beobachtung zurück, statt eine "
        "gegenläufige hinzuzufügen. Nur mit EN an, ELEV und AZ gültig und ELEV ≥ 0 (ein nächtliches "
        "Zurücksetzen des Helfers ist keine Korrektur). Jedes Feld behält seine letzten `n_obs` (5) "
        "Beobachtungen; sobald `n_same` (3) davon in dieselbe Richtung zeigen, bewegt sich der Versatz "
        "des Felds um einen Schritt `step`, begrenzt auf ±`max_ofs`, und seine Beobachtungen beginnen "
        "neu. Mit `confirm` wird der Schritt zuerst erfragt: ASK_UP / ASK_DOWN gehen an und QUESTION "
        'enthält den Text (z. B. "Wohnzimmer: Beschattung bei Sonnenhöhe 30–40°, Azimut 160–180° '
        'dauerhaft +5 %?"), bis JA oder NEIN kommt (steigende Flanken, z. B. von einem ASK-Baustein; '
        "beide gehen nach jeder Antwort für eine Ausführung auf low, damit das nächste bereite Feld "
        "eine eigene steigende Flanke bekommt). JA wendet den Schritt an; NEIN und SNZ1/SNZ2/SNZ3 "
        "ändern nichts, löschen die Beobachtungen des Felds und fragen für dieses Feld und diese "
        "Richtung `snooze_d` / `snooze1_d` / `snooze2_d` / `snooze3_d` Tage nicht mehr. Ohne `confirm` "
        "wirkt der Schritt sofort. OFS ist der gelernte Versatz beim aktuellen Sonnenstand, bilinear "
        "zwischen den vier benachbarten Feldmitten interpoliert (der Azimut läuft um, die Höhe wird "
        "oberhalb der ersten und unterhalb der letzten Mitte gehalten). Ein Feld ohne Daten zählt als 0 "
        "und bleibt in den Gewichten: neben ungelernten Feldern fällt OFS zu 0 ab, ein gelernter Wert "
        "breitet sich nie auf Sonnenstände aus, die niemand korrigiert hat. Bei ungültiger Sonne hält "
        "OFS. OFS zur heutigen Korrektur addieren und die Summe an `tilt_ofs` von BLINDS legen (ein "
        "Draht zurück in eine Schleife braucht `delay`). TABLE (DATA) listet jedes Feld mit Daten "
        "(Versatz und Beobachtungen) für die Fehlersuche und einen späteren Editor. Felder, "
        "Beobachtungen, offene Frage und Schlummern überstehen einen Neustart. Ein gespeicherter "
        "Zustand von `SETPOINT_LEARN` (Kurve über der Sonnenhöhe) wird mit seiner Heizkurve als "
        "Startversatz aller Azimute einer Zeile übernommen; der Parameter `start_curve` (der alte "
        "CURVE_HEAT-Text, x = Höhe) tut dasselbe von Hand und füllt nur Felder ohne Daten. Ändert man "
        "die Raster-Parameter, wandern die gelernten Versätze auf die neuen Felder und die "
        "Beobachtungen beginnen neu.",
        "ports": {
            "ACT": "Heutige Handkorrektur in % (z. B. der +/- Helfer als IN_REAL), ohne den gelernten Versatz",
            "ELEV": "Sonnenhöhe in ° (unverdrahtet oder ungültig: kein Lernen, OFS hält)",
            "AZ": "Sonnen-Azimut in ° (0 = Nord, im Uhrzeigersinn)",
            "EN": "Lernen frei (z. B. nur beim Beschatten und wenn jemand zu Hause ist)",
            "YES": "Antwort Ja (steigende Flanke): Schritt anwenden",
            "NO": "Antwort Nein (steigende Flanke): kein Schritt, `snooze_d` Tage keine Frage für dieses Feld und diese Richtung",
            "SNZ1": 'Antwort "eine Weile nicht fragen" 1 (steigende Flanke): wie NEIN, aber snooze1_d Tage',
            "SNZ2": 'Antwort "eine Weile nicht fragen" 2 (steigende Flanke): wie NEIN, aber snooze2_d Tage',
            "SNZ3": 'Antwort "eine Weile nicht fragen" 3 (steigende Flanke): wie NEIN, aber snooze3_d Tage',
            "OFS": "Gelernter Versatz beim aktuellen Sonnenstand in % (zur heutigen Korrektur addieren)",
            "FIELD": "Aktuelles Feld als Text (z. B. Sonnenhöhe 30–40°, Azimut 160–180°), leer ohne gültige Sonne",
            "STATUS": "off, no_sun, night, wait (eine Korrektur wartet auf ihre Haltezeit), ask (eine Frage ist offen), ok",
            "ASK_UP": "Frage offen: das Feld dauerhaft um step anheben (→ ASK.TRIG)",
            "ASK_DOWN": "Frage offen: das Feld dauerhaft um step absenken (→ ASK.TRIG)",
            "QUESTION": "Text der offenen Frage, leer wenn keine",
            "TABLE": "Alle Felder mit Daten: Versatz und letzte Beobachtungen (+ hoch, − runter), Raster, aktuelles Feld und offene Frage",
            "room": "Raumname in der Frage (leer = Baustein-ID)",
            "elev_step": "Höhe einer Höhenzeile in °",
            "elev_max": "Höhe, ab der die letzte, offene Zeile beginnt, in °",
            "az_step": "Breite eines Azimutsektors in ° (teilt 360)",
            "az_offset": "Azimut der ersten Sektorkante in ° (0 = Nord)",
            "n_obs": "Beobachtungen je Feld, die behalten werden",
            "n_same": "Davon in einer Richtung für einen Schritt (mehr als die Hälfte von n_obs)",
            "step": "Änderung des Versatzes je Entscheidung in %",
            "max_ofs": "Grenze des Versatzes jedes Felds (±%); an der Grenze keine Fragen mehr",
            "min_dev": "Kleinste Handkorrektur, die zählt, in %",
            "hold_s": "Eine Korrektur muss so lange (s) bleiben, um zu zählen",
            "undo_s": "Eine Korrektur zurück auf den Wert vor der vorigen innerhalb dieser Zeit (s) nimmt jene Beobachtung zurück (0 = aus)",
            "confirm": "Vor dem Anwenden eines Schritts fragen (ASK_UP / ASK_DOWN, YES); aus = sofort anwenden",
            "snooze_d": "Tage ohne Frage für dieses Feld und diese Richtung nach NEIN",
            "snooze1_d": "Tage ohne Frage nach SNZ1 (Standard 7)",
            "snooze2_d": "Tage ohne Frage nach SNZ2 (Standard 14)",
            "snooze3_d": "Tage ohne Frage nach SNZ3 (Standard 28)",
            "start_curve": "Startversatz je Höhe als x:y; … (x = ° Sonnenhöhe), füllt Felder ohne Daten; übernommen, wenn geändert",
            "question": "Text von QUESTION; {room}, {step} = Schritt mit Vorzeichen, {unit}, {dir} = anheben / absenken, {elev}, {az}, {range} = beides; leer = Standard von `lang`",
            "lang": "Sprache des Standard-Fragetexts (en oder de)",
            "decimal": "Dezimalzeichen des Schritts in QUESTION (. oder ,)",
            "unit": "Einheit von step im Standard-Fragetext (% ...)",
        },
    },
    "PWM": {
        "title": "PWM (Pulsweitenausgang)",
        "text": "Macht aus einem Wert 0–100 % (z. B. von einem PID) Ein/Aus-Pulse: Q ist IN % "
        "jeder Zykluszeit CYCLE an, z. B. 30 % von 20 min = 6 min an, 14 min aus. Für "
        "Fußbodenheizung, Stellantriebe oder ein Thermostat mit Sollwertverschiebung. Der "
        "Tastgrad wird zu Beginn eines Zyklus übernommen; eine Änderung während der Ein-Phase "
        "verkürzt oder verlängert sie sofort, eine Änderung während der Aus-Phase wirkt ab dem "
        "nächsten Zyklus. Ein Puls kürzer als MIN_ON oder eine Pause kürzer als MIN_OFF wird "
        "nicht abgeschnitten: mit `quantize` (Standard) wird die fehlende oder überschüssige "
        "Energie in die nächsten Zyklen übertragen (z. B. 5 % = alle drei Zyklen ein 180-s-Puls, "
        "95 % = volle Zyklen und ab und zu eine längere Pause), der mittlere Tastgrad stimmt und "
        "es gibt keine Totzone; DEFICIT zeigt, was noch aussteht. Ohne `quantize` entfallen "
        "solche Pulse und solche Pausen werden aufgefüllt. 0 % bleibt aus und 100 % an. EN "
        "falsch = aus. Ein verpasstes Zyklusende (Neustart, Zeitsprung) startet sofort den "
        "nächsten Zyklus. TRACK (IN auf 0–100 % begrenzt, 0 bei EN falsch) geht über eine "
        "verzögerte Leitung an PID TRACK.",
        "ports": {
            "IN": "Tastgrad in % (0–100)",
            "EN": "Freigabe (falsch = Q aus)",
            "CYCLE": "Zykluszeit in Sekunden (1200 = 20 min)",
            "MIN_ON": "Mindest-Einschaltzeit in Sekunden (180 = 3 min bei thermischen Antrieben)",
            "MIN_OFF": "Mindest-Ausschaltzeit in Sekunden",
            "Q": "Pulsausgang",
            "DUTY": "Wirksamer Tastgrad des laufenden Zyklus in %",
            "ET": "Sekunden seit Beginn des laufenden Zyklus",
            "DEFICIT": "Noch ausstehende (+) oder zu viel gelieferte (−) Energie in % eines Zyklus, in die nächsten Zyklen übertragen",
            "TRACK": "Tastgrad für die Rückführung an PID TRACK in % (IN auf 0–100 begrenzt, 0 bei EN falsch)",
            "quantize": "Energie, die ein Zyklus nicht liefern kann, in die nächsten Zyklen übertragen (falsch = kurze Pulse entfallen, kurze Pausen werden aufgefüllt)",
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
        "100 000 Schleifendurchläufe und Aufrufe pro Lauf. Der Editor erlaubt 4000 Zeichen sowie 4 Eingänge und 4 Ausgänge; "
        "bei Bedarf unter Grenzen erhöhen, ein Maximum gibt es nicht. "
        "Die Prüfungen verhindern Versehen, sie sind keine Sandbox: der Code läuft in Home Assistant. "
        "Im Backtest und in der Simulation ist socket eine Attrappe, die nichts sendet, nur Module "
        "ohne Nebenwirkungen lassen sich importieren und keine Datei lässt sich öffnen.",
        "ports": {
            "code": "Das Python-Programm",
            "ports": "Ein- und Ausgänge: Name, Typ und (Eingänge) was ein ungültiger Wert bewirkt",
            "limits": "Abweichungen von den Standardgrenzen (Zeit, Schleifendurchläufe; Länge und Anschlüsse ohne Maximum)",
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
        "Eingänge begrenzt. Nur K und der gewählte Eingang müssen gültig sein: ein ungültiger, "
        "nicht gewählter Eingang macht OUT nicht ungültig. Mit + weitere Eingänge hinzufügen.",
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

#: texts of the Settings block kinds (``cfg_schemas``): title, text, group titles, preset
#: titles (``preset`` = label of the preset choice) and one text per field
CFG_TEXTS: dict[str, dict[str, Any]] = {
    "blind": {
        "title": "Jalousie",
        "text": "Die Einstellungen der Jalousie-Vorlage: OUT an den Eingang `cfg` jeder Jalousie verdrahten, die sie teilt (eine Fassade oder ein Raum). Der Eingang `override` einer Jalousie (DATA mit denselben Schlüsseln, z. B. `pos_shade: 20`) gewinnt: override > diese Einstellungen > die Standardwerte der Vorlage.",
        "groups": {
            "sun": "Sonne: wann beschatten",
            "slats": "Position und Lamellen: wie beschatten",
            "heat": "Hitze und Winter",
            "wind": "Wind",
            "presence": "Anwesenheit, Tür und Hand",
        },
        "presets": {
            "": "Keine (Standardwerte)",
            "two_way_80": "Wendelamellen 80 mm (zu bei 0 % und 100 %)",
            "one_way_80": "Lamellen 80 mm in eine Richtung (zu bei 0 %)",
        },
        "preset": "Jalousie-Typ (Vorlage)",
        "fields": {
            "facade_az": "Die Fassade zeigt nach Azimut (°), z. B. 180 = Süden; nur wenn der Fassaden-Eingang kein facade_az hat",
            "az_from": "Sonne auf der Fassade ab Azimut (°); leer = Fassadenazimut − 90°",
            "az_to": "Sonne auf der Fassade bis Azimut (°); leer = Fassadenazimut + 90°",
            "elev_min": "Mindest-Sonnenhöhe (°)",
            "sun_min": "Beschatten ab Einstrahlung (W/m²)",
            "sun_light_min": "Leichte Beschattung ab Einstrahlung (W/m²): unter sun_min sind die Lamellen tilt_light weiter offen; 0 = aus",
            "t_max_min": "Beschatten ab Höchsttemperatur der nächsten Stunden (°C)",
            "t_room_min": "… oder ab Raumtemperatur (°C)",
            "sunlit_min": "Mit Fassadenfenster: nur beschatten, wenn direkte Sonne diesen Anteil der Scheibe erreicht (0–1); 0 = ignorieren",
            "t_on_min": "Bedingungen so lange erfüllt → runter (min)",
            "t_off_min": "Bedingungen so lange weg → hoch (min)",
            "pos_shade": "Position beim Beschatten (%)",
            "tilt_track": "Lamellen folgen der Sonne: so offen wie möglich, direkte Sonne bleibt draußen",
            "tilt_shade": "Lamellen beim Beschatten, wenn tilt_track aus ist (%)",
            "tilt_light": "Leichte Beschattung: Lamellen so viel weiter offen (%)",
            "slat_ratio": "Lamellenabstand / Lamellenbreite, z. B. 72 / 80 mm = 0,9",
            "slat_deg_closed": "Lamellenwinkel bei 0 % (°; 0 = waagerecht, 90 = senkrecht)",
            "slat_deg_open": "Lamellenwinkel bei 100 % (°): −80 = andersherum zu (0 % und 100 % zu, 50 % waagerecht); für Lamellen, die nur von zu (0 %) bis offen (100 %) gehen: 0",
            "tilt_margin": "Lamellen um so viel weiter zu als der Grenzwinkel (°)",
            "tilt_min": "Lamellen nach der Sonne: mindestens (%)",
            "tilt_max": "Lamellen höchstens so offen (%): 50 = waagerecht, wenn 0 % und 100 % zu sind; 100 für Lamellen, die nur bei 0 % zu sind",
            "tilt_step": "Lamellen fahren erst ab einer Änderung von (%)",
            "t_tilt_min": "… und höchstens alle (min)",
            "t_heat_min": "Hitzemodus ab Höchst- oder Raumtemperatur (°C): Sonne auf der Fassade → runter auch ohne direkte Sonne auf der Scheibe, Lamellen auf tilt_heat; 0 = aus",
            "tilt_heat": "Hitzemodus ohne direkte Sonne auf der Scheibe: Lamellen (%)",
            "heat_gain": "Wintermodus: beim Heizen öffnen die Lamellen beim Beschatten um diesen Anteil des Wegs bis tilt_max (Sonnenwärme); 0 = aus",
            "t_heating_min": "Wintermodus: Heizung gilt so lange nach dem letzten Heizen als aktiv (min)",
            "wind_max_present": "Windwächter ab Böen von (km/h), wenn jemand im Raum ist",
            "wind_max_absent": "Windwächter ab Böen von (km/h), wenn niemand im Raum ist",
            "t_wind_presence_min": "So lange gilt Präsenz für die Windgrenze (min)",
            "t_wind_min": "Böen so lange unter Grenze − 10 → Windwächter aus (min)",
            "t_wind_fail_min": "So lange keine Winddaten (gust ungültig, z. B. Wetterstation nicht erreichbar, oder wind_ok 0, z. B. Vorhersage nicht abrufbar) → hoch wie beim Windwächter (min); 0 = aus",
            "hand_wind_max_h": "Eine Handposition, die die Jalousie gegen den Windwächter hält, endet nach so vielen Stunden Wind (h, 0 = keine Grenze); der Zähler läuft, solange Wind und Handposition beide aktiv sind, und beginnt neu, wenn der Windwächter endet; danach fährt der Windwächter die Jalousie hoch",
            "t_door_min": "Tür: bleibt danach so lange oben (min)",
            "t_release_min": "Ohne Präsenz so lange → Freigabe für die Automatik (Handbedienung und Privatsphäre enden) (min)",
            "t_away_min": "So lange niemand in der Home-Zone → Freigabe (min); überbrückt den kurzen Abfall beim Neustart von Home Assistant",
            "auto_on_end": "Eine Handfahrt ganz nach oben (100 %) beendet die Handbedienung sofort, wie ein Druck auf auto (die Jalousie fährt wieder auf das Ziel der Automatik, lässt sich beim Beschatten also nicht von Hand ganz offen halten)",
            "keep_hand_on_shade_end": "Das Ende der Beschattung beendet eine Handbedienung nicht (sie bleibt bis zur Freigabe, Präsenz-Timeout oder auto); aus = das Ende der Beschattung beendet sie und die Jalousie fährt auf das Ziel der Automatik. Der Beginn der Beschattung beendet sie immer",
            "hand_end_on_leave": "Das Verlassen der Home-Zone (nach t_away_min) beendet eine Handposition, sodass die Automatik übernimmt; die manuelle Privatsphäre-Haltung bleibt (nur auto beendet sie). Aus = eine Handposition bleibt bis zu ihrem eigenen Freigabe-Timer",
            "hold_closed": "Geschlossen halten (für Profile wie Kino): die Jalousie fährt auf hold_pos, die Lamellen auf hold_tilt, und bleibt dort, egal ob Sonne, Tag oder Nacht; die Beschattungslogik ist umgangen. Eine Schicht unter Handposition, Windwächter (Zucken, Verzögerung), manuellem Privatsphäre-Halt und close, über der Beschattung; das Ende des Profils oder eine steigende Flanke an auto gibt frei",
            "hold_pos": "Position bei hold_closed (%, 0 = zu)",
            "hold_tilt": "Lamellen bei hold_closed (%, 0 = zu)",
            "elev_night": "Nacht unterhalb einer Sonnenhöhe von (°): nachts fährt das Ende einer Handbedienung, von close oder der Privatsphäre die Jalousie nie hoch, sie bleibt unten bis auto bei Tag oder bis alle weg sind; 0 = Sonnenuntergang, −6 = bürgerliche Dämmerung",
        },
    },
    "power_balance": {
        "title": "Leistungsbilanz",
        "text": "Feineinstellung des Bausteins Leistungsbilanz (POWER_BALANCE): Mittelung, Zählerrichtung, Rundung, Schwellen für Einspeisung/Bezug und wie ein Akku zählt.",
        "groups": {"measure": "Messung", "battery": "Akku"},
        "presets": {},
        "fields": {
            "avg_s": "Fenster des gleitenden Mittels (s) über den Überschuss; 0 = keins",
            "invert": "Der Zähler zählt Einspeisung positiv (Stromwandler andersherum)",
            "round_w": "Ausgänge auf diese Stufe gerundet (W): weniger Neuberechnungen dahinter",
            "thresh_w": "EXPORT/IMPORT ein ab ± dieser Leistung (W), aus wieder bei 0 (Hysterese)",
            "stale_s": "GRID so lange unverändert = ungültig (s); 0 = aus",
            "bat_invert": "Der Akku-Sensor zählt Entladen positiv",
            "bat_share": "Anteil der Akku-Ladeleistung, der als verfügbar zählt (%): 0 = Akku zuerst, 100 = Verbraucher zuerst",
            "allow_discharge": "Verbraucher dürfen aus dem Akku laufen (aus: Entladeleistung wird abgezogen)",
        },
    },
    "load": {
        "title": "Verbraucher",
        "text": "Zeitverhalten der Überschuss-Verbraucher (LOAD_SWITCH): Verzögerungen, Mindestzeiten und Hysterese; ein Einstellungs-Baustein kann alle Verbraucher einer Kette versorgen.",
        "groups": {"timing": "Zeitverhalten"},
        "presets": {},
        "fields": {
            "on_delay_s": "Das Budget muss den Verbraucher so lange decken, bevor er einschaltet (s)",
            "off_delay_s": "Das Budget muss so lange zu knapp sein, bevor der Verbraucher ausschaltet (s)",
            "min_on_s": "Mindest-Einschaltdauer (s); EN false schaltet trotzdem sofort aus",
            "min_off_s": "Mindest-Ausschaltdauer (s), auch für FORCE",
            "hyst_w": "Geduldeter Fehlbetrag im eingeschalteten Zustand (W)",
            "measured": "Im eingeschalteten Zustand die gemessene Leistung P_ACT für REST und P_ON nehmen",
        },
    },
    "price_window": {
        "title": "Günstigste Stunden",
        "text": "Fenster und Auswahl des Bausteins Günstigste Stunden (PRICE_WINDOW).",
        "groups": {"window": "Fenster", "selection": "Auswahl"},
        "presets": {},
        "fields": {
            "from": "Fensterbeginn (HH:MM); leer = Mitternacht",
            "until": "Fensterende (HH:MM); leer oder gleich from = 24 h; vor from = über Mitternacht",
            "slot_min": "Abschnittslänge (min): 15, 30 oder 60",
            "contiguous": "In einem Block aufeinanderfolgender Abschnitte laufen",
            "max_price": "Nie in Abschnitten über diesem Preis laufen (ct/kWh); leer = keine Grenze",
            "free_below": "Zusätzlich laufen, solange der Preis höchstens so hoch ist (ct/kWh); leer = aus",
            "ensure": "Abschnitte ohne bekannten Preis nutzen, damit die Laufzeit erreicht wird",
        },
    },
}

# --- device models and device blocks (own module) ---
from . import descriptions_devices_de as _devices  # noqa: E402

DESCRIPTIONS.update(_devices.DESCRIPTIONS)
CFG_TEXTS.update(_devices.CFG_TEXTS)
