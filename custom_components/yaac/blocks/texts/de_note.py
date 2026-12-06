# ruff: noqa: E501  (text data)
"""German block texts of the family ``note`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

DESCRIPTIONS: dict[str, dict[str, Any]] = {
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
        "text": 'Durchsichtiger Rahmen mit großer Überschrift, um einen Teil eines Blatts zu beschriften (zum Beispiel "Außentemperatur"); die Überschrift steht im Feld Kommentar. Eingeklappt erscheint der Bereich als ein Baustein mit seinen Bereichs-Anschlüssen als Ports. Die Engine ignoriert ihn.',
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
}
