# ruff: noqa: E501  (text data)
"""Deutsche Bausteintexte der Familie ``light`` (zusammengeführt von ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "LIGHT_CTRL": {
        "title": "Raumlicht",
        "text": "Das Licht eines Raums mit bis zu vier Kreisen: Szenen, Schalten nach Präsenz oder Bewegung mit Nachlauf, Helligkeitsprüfung nur bei ausgeschaltetem Licht, Handpause und Sperre nach manuell Aus, Nachtmodus, optional Konstantlicht und der Hausmodus (z. B. abwesend = aus). Die Ausgänge L1..L4 sind die Daten von light.turn_on für einen OUT_DATA-Baustein.",
        "ports": {
            "PRES": "Präsenz (Pegel, ohne Nachlauf); unverdrahtet = nicht benutzt",
            "MOT": "Bewegung; nach der letzten Bewegung bleibt das Licht für die Nachlaufzeit an",
            "LUX": "Helligkeit (lx); nur geprüft, solange das Licht aus ist",
            "TAP": "Taster: jede steigende Flanke wählt die nächste Szene, nach der letzten aus",
            "SCENE": "Eingang: eine neue Szenen-ID schaltet dorthin (0 = aus); Ausgang: aktive Szene (0 = aus, -1 = an der Lampe verstellt)",
            "OFF": "Steigende Flanke: aus, die Automatik ruht, bis der Raum leer ist",
            "ACT1": "Zurückgelesene Helligkeit von Kreis 1 in % (erkennt eine Änderung an der Lampe)",
            "ACT2": "Zurückgelesene Helligkeit von Kreis 2 in %",
            "ACT3": "Zurückgelesene Helligkeit von Kreis 3 in %",
            "ACT4": "Zurückgelesene Helligkeit von Kreis 4 in %",
            "STATE1": "Lichtzustand von Kreis 1 (IN_LIGHT-Bündel): der Zustand vor einem Override, der wiederhergestellt wird, wenn der Raum leer ist",
            "STATE2": "Lichtzustand von Kreis 2 (IN_LIGHT-Bündel)",
            "STATE3": "Lichtzustand von Kreis 3 (IN_LIGHT-Bündel)",
            "STATE4": "Lichtzustand von Kreis 4 (IN_LIGHT-Bündel)",
            "SCENES": "Szenenliste eines LIGHT_SCENES-Bausteins; wenn gültig, ersetzt sie den Parameter scenes",
            "EN": "Automatik an (Standard); false = nur Taster und Szenen schalten",
            "L1": "Daten für light.turn_on von Kreis 1 (brightness_pct 0 = aus, Farbtemperatur oder Farbe, Übergang)",
            "L2": "Daten für light.turn_on von Kreis 2",
            "L3": "Daten für light.turn_on von Kreis 3",
            "L4": "Daten für light.turn_on von Kreis 4",
            "BRI": "Helligkeit von Kreis 1 in % (für einen einfachen Dimmer)",
            "ON": "Das Licht ist an (eine Szene ist aktiv)",
            "HAND": "Manuell: eine Szene wurde von Hand gesetzt oder eine Lampe am Gerät verstellt",
            "NIGHT": "Nachtmodus ist aktiv",
            "WHY": "Grund für den Zustand in Worten",
            "STATUS": "Bündel: scene, source, on, hand, night, present, lock, rearm, run_on_s, house, override, idle, scenes",
            "title": "Name des Raumlichts in den Home-Assistant-Entitäten (Standard: Planname)",
            "circuits": "Anzahl der Kreise (1 bis 4)",
            "scenes": "Liste der Szenen {id, name, l: [{bri, ct | rgb}, ...]}, höchstens 16; id 99 = alles an (Standard alle Kreise 100 %), 98 frei verwendbar",
            "auto_scene": "Szene der Präsenzautomatik je Hausmodus oder Klasse ({present, sleep, guests, away, vacation}); 0 = keine Automatik",
            "pres_mode": "off_only = Präsenz schaltet ein ausgeschaltetes Licht ein; override = Präsenz setzt die Automatikszene auch über ein eingeschaltetes Licht, bei leerem Raum kommt der Zustand davor zurück",
            "idle_scene": "Nur mit override: Szene, die bei leerem Raum gezeigt wird, je Hausmodus (0 oder fehlend = Zustand davor wiederherstellen)",
            "t_run_on_s": "Nachlauf nach der letzten Bewegung in Sekunden",
            "t_run_on_night_s": "Nachlauf im Nachtmodus in Sekunden",
            "lux_on": "Die Automatik schaltet nur ein, wenn die Helligkeit höchstens so hoch ist (lx); bei eingeschaltetem Licht nicht geprüft",
            "t_hand_min": "Dauer der Handpause in Minuten; sie endet, wenn der Raum leer ist und seit der Änderung diese Zeit vergangen ist",
            "t_rearm_s": "Nach manuell Aus schaltet die Automatik erst wieder ein, wenn der Raum so lange leer war (s)",
            "hand_tol_pct": "Abweichung der zurückgelesenen von der befohlenen Helligkeit, die als Änderung an der Lampe zählt (%)",
            "hand_settle_s": "So lange nach einem Schreiben keine Erkennung einer Änderung an der Lampe (s, plus Übergangszeit)",
            "night": "Nachtmodus aus dem Hausmodus (schlafen), aus night_program oder aus",
            "night_program": "Nachtprogramm in SCHEDULE-Syntax (1 = Nacht), nur mit night = program",
            "night_scene": "Szene der Automatik im Nachtmodus (0 = wie der Hausmodus sagt)",
            "night_max_pct": "Helligkeitsgrenze der Automatik im Nachtmodus (%)",
            "on_leave": "Beim Verlassen des Hauses (Hausmodus abwesend oder Urlaub): off = Licht aus, keep = lassen",
            "const_lux": "Konstantlicht: Zielhelligkeit in lx für Kreis 1 (0 = aus); nur für die Automatik, nicht im Nachtmodus",
            "const_kp": "Konstantlicht: % je lx",
            "const_ti_s": "Konstantlicht: Integralzeit in Sekunden",
            "const_min_pct": "Konstantlicht: kleinste Helligkeit in %",
            "const_step_s": "Konstantlicht: Regelintervall in Sekunden",
            "fade_s": "Übergangszeit in Sekunden (0 = keine); auch Vorgabe für fade_up_s und fade_down_s",
            "fade_mode": "transition = die Lampe blendet selbst (transition-Schlüssel von light.turn_on); steps = der Baustein fährt die Helligkeit selbst in kleinen Schritten (für Lampen, die Übergänge verkürzen)",
            "fade_up_s": "Blendzeit beim Heller-Werden in Sekunden (-1 = fade_s)",
            "fade_down_s": "Blendzeit beim Dunkler-Werden und Ausschalten in Sekunden (-1 = fade_s)",
            "fade_step_s": "Modus steps: kürzester Abstand zwischen zwei Schritten in Sekunden (0,2 bis 5)",
            "expose": "Szenenauswahl und Schalter Lichtautomatik für Home Assistant anbieten",
            "lang": "Sprache von WHY und der Auswahl",
        },
    },
    "LIGHT_SCENES": {
        "title": "Lichtszenen",
        "text": "Die Szenenliste eines Raumlichts als eigener Baustein: der Parameter scenes, wobei die Szenen 1 bis 10 live von den Eingängen S1 bis S10 überschrieben werden (ein Lichtzustand oder light.turn_on-Daten). Der Ausgang SCENES geht an den Eingang SCENES eines oder mehrerer LIGHT_CTRL-Bausteine.",
        "ports": {
            **{
                f"S{i}": f"Lichtzustand oder light.turn_on-Daten für Kreis 1 der Szene {i} (eine Liste: ein Eintrag je Kreis); überschreibt diese Szene live"
                for i in range(1, 11)
            },
            "SCENES": "Die zusammengeführte Szenenliste für den Eingang SCENES von LIGHT_CTRL",
            "circuits": "Anzahl der Kreise, die die Szenen belegen dürfen (1 bis 4)",
            "scenes": "Liste der Szenen {id, name, l: [{bri, ct | rgb | hs | rgbww}, ...]}, höchstens 16",
        },
    },
}
