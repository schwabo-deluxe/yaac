# ruff: noqa: E501  (text data)
"""Dokumentation der Zeit-, Tageszeit-, Analog-, Zufalls- und Auswahl-Bausteine (Deutsch); Englisch in ``en_timer``. Format: siehe ``docs``."""

from __future__ import annotations

from typing import Any

# Wochentagstabelle des SCHEDULE (die Tagesnamen, die das Programm versteht)
_DAYS_HEAD = ["Tag", "Zulässige Namen (Groß-/Kleinschreibung egal)"]

DOCS: dict[str, dict[str, Any]] = {
    # ------------------------------------------------------------------ Zeitglieder
    "TON": {
        "description": 'Die Einschaltverzögerung verzögert eine steigende Flanke: **Q** wird erst wahr, wenn **IN** die eingestellte Zeit **PT** ohne Unterbrechung wahr war. Sie ist der Grundbaustein für "erst einschalten, wenn die Bedingung eine Weile besteht", z. B. um kurze Spitzen eines Sensors zu ignorieren oder eine Pumpe einige Sekunden nach einem Ventil zu starten.',
        "function": [
            {
                "title": "Ablauf",
                "text": "- Solange IN falsch ist, ist Q falsch und ET gleich 0.\n- Eine steigende Flanke an IN startet die abgelaufene Zeit ET. ET zählt in Sekunden aufwärts, Q bleibt falsch.\n- Erreicht ET den Wert PT, wird Q wahr und ET bleibt auf PT, solange IN wahr ist.\n- Wird IN falsch, wird Q sofort falsch und ET auf 0 zurückgesetzt, auch schon vor Ablauf von PT. Eine neue steigende Flanke beginnt wieder bei 0.",
            },
            {
                "title": "PT ändern",
                "text": "PT wird bei jeder Berechnung neu gelesen. Wird PT unter die schon abgelaufene Zeit gesenkt, wird Q sofort wahr; wird PT erhöht, wartet der Baustein auf die neue Zeit (ein bereits wahres Q wird dann wieder falsch, bis die neue Zeit abgelaufen ist). PT kleiner oder gleich 0 schaltet Q zusammen mit IN ein.",
            },
            {
                "title": "Ausgang ET",
                "text": "ET wird aktualisiert, wenn der Baustein berechnet wird (ein Eingang ändert sich, PT ist abgelaufen), nicht fortlaufend: Solange IN wahr ist und sich nichts ändert, behält ET den Wert der letzten Berechnung und zeigt PT, wenn Q wahr wird. Das Diagramm zeichnet ET als ideale Rampe. Die Online-Ansicht zeigt einen laufenden Timer gesondert an.",
            },
        ],
        "timing": [
            {
                "title": "PT = 3 s: kurze Impulse werden unterdrückt, ein langer verzögert weitergegeben",
                "unit": "s",
                "signals": [
                    {"name": "IN", "wave": "0110011111100"},
                    {"name": "Q", "wave": "0000000011100"},
                    {
                        "name": "ET",
                        "points": [
                            [0, 0],
                            [1, 0],
                            [3, 2],
                            [3, 0],
                            [5, 0],
                            [8, 3],
                            [11, 3],
                            [11, 0],
                        ],
                        "max": 3,
                    },
                ],
                "marks": [{"t": 8, "text": "PT"}],
            }
        ],
        "example": [
            {
                "text": "Ein Anwesenheitssensor muss 10 s lang an sein, bevor das Licht eingeschaltet wird (PT = 10). Die Zeilen sind die Zeitpunkte, an denen der Baustein berechnet wird; Q und ET sind die Werte nach dieser Berechnung. Bei t = 24 fällt IN schon nach 4 s ab: Die Verzögerung wird abgebrochen, Q wird nie wahr.",
                "table": {
                    "head": ["t [s]", "IN", "Q", "ET [s]"],
                    "rows": [
                        ["0", "falsch", "falsch", "0"],
                        ["2", "wahr", "falsch", "0"],
                        ["12", "wahr", "wahr", "10"],
                        ["15", "falsch", "falsch", "0"],
                        ["20", "wahr", "falsch", "0"],
                        ["24", "falsch", "falsch", "0"],
                    ],
                },
            }
        ],
        "start": "Die laufende Zeit gehört zum remanenten Zustand: Nach einem Neustart läuft ein laufender TON mit der bisherigen abgelaufenen Zeit ET weiter.",
        "see": ["TOF", "TP"],
    },
    "TOF": {
        "description": "Die Ausschaltverzögerung verlängert eine fallende Flanke: **Q** folgt **IN** sofort, wenn IN wahr wird, und bleibt nach dem Falschwerden von IN noch die eingestellte Zeit **PT** wahr. Typisch sind Nachlaufzeiten (Lüfter, Treppenhauslicht, Pumpe) und das Überbrücken kurzer Aussetzer eines Sensors.",
        "function": [
            {
                "title": "Ablauf",
                "text": "- Solange IN wahr ist, ist Q wahr und ET gleich 0. Eine laufende Verzögerung wird abgebrochen.\n- Wird IN falsch, während Q wahr ist, beginnt ET in Sekunden aufwärts zu zählen; Q bleibt wahr.\n- Erreicht ET den Wert PT, wird Q falsch und ET bleibt auf PT, bis IN wieder wahr wird.\n- Wird IN vor Ablauf von PT wieder wahr, wird die Verzögerung abgebrochen: Q bleibt wahr und ET ist 0. Nach dem nächsten Abfallen von IN läuft wieder die volle Zeit PT.\n- Solange IN falsch und Q schon falsch ist, tut der Baustein nichts.",
            },
            {
                "title": "PT ändern",
                "text": "PT wird bei jeder Berechnung neu gelesen. Wird PT unter die schon abgelaufene Zeit gesenkt, wird Q bei der nächsten Berechnung falsch; wird PT erhöht, verlängert sich die Verzögerung. PT kleiner oder gleich 0 schaltet Q zusammen mit IN aus, Q entspricht dann IN.",
            },
            {
                "title": "Ausgang ET",
                "text": "ET wird aktualisiert, wenn der Baustein berechnet wird (ein Eingang ändert sich, PT ist abgelaufen), nicht fortlaufend. Nach Ablauf der Verzögerung bleibt ET auf PT, bis die nächste steigende Flanke an IN es auf 0 zurücksetzt. Das Diagramm zeichnet ET als ideale Rampe.",
            },
        ],
        "timing": [
            {
                "title": "PT = 3 s: Q fällt 3 s nach IN ab; eine neue steigende Flanke innerhalb der Verzögerung hält Q wahr",
                "unit": "s",
                "signals": [
                    {"name": "IN", "wave": "01100001101100000"},
                    {"name": "Q", "wave": "01111101111111100"},
                    {
                        "name": "ET",
                        "points": [
                            [0, 0],
                            [3, 0],
                            [6, 3],
                            [7, 3],
                            [7, 0],
                            [9, 0],
                            [10, 1],
                            [10, 0],
                            [12, 0],
                            [15, 3],
                        ],
                        "max": 3,
                    },
                ],
                "marks": [{"t": 6, "text": "PT"}, {"t": 15, "text": "PT"}],
            }
        ],
        "example": [
            {
                "text": "Ein Badlüfter läuft 60 s nach, nachdem das Licht aus ist (PT = 60). Die Zeilen sind die Zeitpunkte, an denen der Baustein berechnet wird. Bei t = 50 wird das Licht innerhalb der Verzögerung wieder eingeschaltet: Die Verzögerung wird abgebrochen und beginnt bei t = 70 neu.",
                "table": {
                    "head": ["t [s]", "IN", "Q", "ET [s]"],
                    "rows": [
                        ["0", "falsch", "falsch", "0"],
                        ["5", "wahr", "wahr", "0"],
                        ["20", "falsch", "wahr", "0"],
                        ["50", "wahr", "wahr", "0"],
                        ["70", "falsch", "wahr", "0"],
                        ["130", "falsch", "falsch", "60"],
                    ],
                },
            }
        ],
        "start": "Eine laufende Verzögerung gehört zum remanenten Zustand: Nach einem Neustart bleibt Q wahr und die Verzögerung läuft mit der bisherigen abgelaufenen Zeit ET weiter.",
        "see": ["TON", "TP"],
    },
    "TP": {
        "description": "Der Impulsgeber macht aus einer steigenden Flanke an **IN** einen Impuls fester Länge: **Q** ist die eingestellte Zeit **PT** lang wahr, egal wie lange IN wahr bleibt. Er ist nicht nachtriggerbar: Änderungen von IN während des Impulses werden ignoriert.",
        "function": [
            {
                "title": "Ablauf",
                "text": "- Eine steigende Flanke an IN, während kein Impuls läuft, setzt Q wahr und startet ET.\n- ET zählt in Sekunden aufwärts. Erreicht es PT, wird Q falsch.\n- Änderungen von IN während des Impulses haben keine Wirkung: Eine fallende Flanke verkürzt den Impuls nicht, eine weitere steigende Flanke verlängert oder startet ihn nicht neu (die Flanke ist verbraucht).\n- Ein neuer Impuls braucht eine neue steigende Flanke nach dem Ende des Impulses. Ist IN am Ende des Impulses noch wahr, startet kein neuer Impuls.\n- Nach dem Impuls bleibt ET auf PT, solange IN wahr ist; es wird auf 0 zurückgesetzt, wenn IN falsch ist (sofort am Ende des Impulses, wenn IN schon falsch ist).",
            },
            {
                "title": "Start und PT",
                "text": "- Der erste gültige Wert von IN nach dem Start ist nur die Referenz: Ist IN dann schon wahr, startet kein Impuls.\n- PT kleiner oder gleich 0: Es gibt gar keinen Impuls, Q bleibt falsch.\n- PT wird bei jeder Berechnung neu gelesen: Wird es unter die schon abgelaufene Zeit gesenkt, endet ein laufender Impuls bei der nächsten Berechnung; wird es erhöht, verlängert sich der Impuls.",
            },
        ],
        "timing": [
            {
                "title": "PT = 3 s: feste Impulslänge, kein Nachtriggern",
                "unit": "s",
                "signals": [
                    {"name": "IN", "wave": "010111100100011110"},
                    {"name": "Q", "wave": "011100000111011100"},
                    {
                        "name": "ET",
                        "points": [
                            [0, 0],
                            [1, 0],
                            [4, 3],
                            [7, 3],
                            [7, 0],
                            [9, 0],
                            [12, 3],
                            [12, 0],
                            [13, 0],
                            [16, 3],
                            [17, 3],
                            [17, 0],
                        ],
                        "max": 3,
                    },
                ],
                "marks": [{"t": 4, "text": "PT"}, {"t": 12, "text": "PT"}, {"t": 16, "text": "PT"}],
            }
        ],
        "example": [
            {
                "text": "Ein Impuls von 5 s (PT = 5). Die steigende Flanke bei t = 2 startet den Impuls; die fallende Flanke bei t = 3 und die zweite steigende Flanke bei t = 4 ändern nichts. Bei t = 7 endet der Impuls, obwohl IN noch wahr ist; ET bleibt auf 5, bis IN bei t = 9 abfällt. Die Zeilen sind die Zeitpunkte, an denen der Baustein berechnet wird.",
                "table": {
                    "head": ["t [s]", "IN", "Q", "ET [s]"],
                    "rows": [
                        ["0", "falsch", "falsch", "0"],
                        ["2", "wahr", "wahr", "0"],
                        ["3", "falsch", "wahr", "1"],
                        ["4", "wahr", "wahr", "2"],
                        ["7", "wahr", "falsch", "5"],
                        ["9", "falsch", "falsch", "0"],
                    ],
                },
            }
        ],
        "start": "Ein laufender Impuls gehört zum remanenten Zustand: Nach einem Neustart läuft er mit der bisherigen abgelaufenen Zeit ET weiter. Auch der vorherige Wert von IN bleibt erhalten, sodass eine Flanke, die bei ausgeschaltetem Home Assistant auftrat, bei der ersten Berechnung erkannt wird.",
        "see": ["TON", "TOF", "R_TRIG"],
    },
    "R_TRIG": {
        "description": "Erkennt eine steigende Flanke: **Q** ist für eine Berechnung wahr, wenn **IN** von falsch auf wahr wechselt. Der Baustein macht aus einem Pegel (Taster, Anwesenheit, Fensterkontakt) ein einzelnes Ereignis, z. B. um einen Speicher zu setzen, einen Impuls zu starten oder einen Zähler auszulösen.",
        "function": [
            {
                "title": "Ablauf",
                "text": "- Q ist in der Berechnung wahr, in der IN wahr ist und in der vorherigen falsch war.\n- In allen anderen Berechnungen ist Q falsch, auch solange IN wahr bleibt.\n- Nach einer Flanke weckt sich der Baustein einmal ohne Verzögerung selbst, sodass Q in der nächsten Berechnung wieder falsch ist. Die an Q angeschlossenen Bausteine sehen den Wert wahr einmal.\n- Der erste gültige Wert von IN nach dem Start ist nur die Referenz und ergibt keine Flanke.",
            }
        ],
        "timing": [
            {
                "title": "Steigende Flanken bei t = 2 und t = 7 (der Impuls von Q ist einen Schritt breit gezeichnet; er dauert eine Berechnung)",
                "unit": "s",
                "signals": [
                    {"name": "IN", "wave": "00111001100"},
                    {"name": "Q", "wave": "00100001000"},
                ],
            }
        ],
        "example": [
            {
                "text": "Aufeinanderfolgende Berechnungen des Bausteins. Q ist nur in der Berechnung der Flanke wahr (2 und 5); die Berechnungen 3 und 6 sind die Weckungen ohne Verzögerung, die Q zurücksetzen.",
                "table": {
                    "head": ["Berechnung", "IN", "Q"],
                    "rows": [
                        ["1", "falsch", "falsch"],
                        ["2", "wahr", "wahr"],
                        ["3", "wahr", "falsch"],
                        ["4", "falsch", "falsch"],
                        ["5", "wahr", "wahr"],
                        ["6", "wahr", "falsch"],
                    ],
                },
            }
        ],
        "start": "Der vorherige Wert von IN bleibt erhalten: Nach einem Neustart wird eine Flanke, die bei ausgeschaltetem Home Assistant auftrat, bei der ersten Berechnung erkannt; ist IN unverändert, gibt es keinen Impuls.",
        "see": ["F_TRIG", "TP", "RS", "SR"],
    },
    "F_TRIG": {
        "description": "Erkennt eine fallende Flanke: **Q** ist für eine Berechnung wahr, wenn **IN** von wahr auf falsch wechselt. Der Baustein macht aus dem Ende eines Zustands (Taster losgelassen, Anwesenheit beendet, Fenster geschlossen) ein einzelnes Ereignis.",
        "function": [
            {
                "title": "Ablauf",
                "text": "- Q ist in der Berechnung wahr, in der IN falsch ist und in der vorherigen wahr war.\n- In allen anderen Berechnungen ist Q falsch, auch solange IN falsch bleibt.\n- Nach einer Flanke weckt sich der Baustein einmal ohne Verzögerung selbst, sodass Q in der nächsten Berechnung wieder falsch ist. Die an Q angeschlossenen Bausteine sehen den Wert wahr einmal.\n- Der erste gültige Wert von IN nach dem Start ist nur die Referenz und ergibt keine Flanke.",
            }
        ],
        "timing": [
            {
                "title": "Fallende Flanken bei t = 5 und t = 9 (der Impuls von Q ist einen Schritt breit gezeichnet; er dauert eine Berechnung)",
                "unit": "s",
                "signals": [
                    {"name": "IN", "wave": "00111001100"},
                    {"name": "Q", "wave": "00000100010"},
                ],
            }
        ],
        "example": [
            {
                "text": "Aufeinanderfolgende Berechnungen des Bausteins. Q ist nur in der Berechnung der Flanke wahr (3 und 6); die Berechnungen 4 und 7 sind die Weckungen ohne Verzögerung, die Q zurücksetzen.",
                "table": {
                    "head": ["Berechnung", "IN", "Q"],
                    "rows": [
                        ["1", "falsch", "falsch"],
                        ["2", "wahr", "falsch"],
                        ["3", "falsch", "wahr"],
                        ["4", "falsch", "falsch"],
                        ["5", "wahr", "falsch"],
                        ["6", "falsch", "wahr"],
                        ["7", "falsch", "falsch"],
                    ],
                },
            }
        ],
        "start": "Der vorherige Wert von IN bleibt erhalten: Nach einem Neustart wird eine Flanke, die bei ausgeschaltetem Home Assistant auftrat, bei der ersten Berechnung erkannt; ist IN unverändert, gibt es keinen Impuls.",
        "see": ["R_TRIG", "TOF", "RS", "SR"],
    },
    "RS": {
        "description": "Flipflop mit dominantem Rücksetzen (Speicher): Ein wahrer Wert an **S** setzt **Q1**, ein wahrer Wert an **R1** setzt es zurück. Q1 behält seinen Zustand, solange beide Eingänge falsch sind. Sind S und R1 gleichzeitig wahr, gewinnt das Rücksetzen und Q1 ist falsch.",
        "function": [
            {
                "title": "Wahrheitstabelle",
                "text": "Q1 = NICHT R1 UND (S ODER Q1 vorher).",
                "table": {
                    "head": ["S", "R1", "Q1 (neu)"],
                    "rows": [
                        ["falsch", "falsch", "unverändert"],
                        ["wahr", "falsch", "wahr"],
                        ["falsch", "wahr", "falsch"],
                        ["wahr", "wahr", "falsch (Rücksetzen dominiert)"],
                    ],
                },
            },
            {
                "title": "Pegel, keine Flanken",
                "text": "- Der Baustein reagiert auf die Pegel von S und R1, nicht auf Flanken.\n- Ist S noch wahr, wenn R1 abfällt, wird Q1 sofort wieder wahr. Um nur mit einer Flanke zu setzen, wird ein [[R_TRIG]] vor S geschaltet.",
            },
        ],
        "timing": [
            {
                "title": "Rücksetzen dominant: Bei t = 8 sind beide Eingänge wahr, Q1 ist falsch; bei t = 9 ist S noch wahr und setzt Q1 erneut",
                "unit": "s",
                "signals": [
                    {"name": "S", "wave": "01000011110000"},
                    {"name": "R1", "wave": "00001000100100"},
                    {"name": "Q1", "wave": "01110011011000"},
                ],
            }
        ],
        "example": [
            {
                "text": "Eine Heizanforderung wird gespeichert: S = Startanforderung, R1 = Stopanforderung; Stop gewinnt. Die Zeilen sind die Zeitpunkte, an denen sich S oder R1 ändert (siehe Diagramm).",
                "table": {
                    "head": ["t [s]", "S", "R1", "Q1"],
                    "rows": [
                        ["0", "falsch", "falsch", "falsch"],
                        ["1", "wahr", "falsch", "wahr"],
                        ["2", "falsch", "falsch", "wahr"],
                        ["4", "falsch", "wahr", "falsch"],
                        ["5", "falsch", "falsch", "falsch"],
                        ["6", "wahr", "falsch", "wahr"],
                        ["8", "wahr", "wahr", "falsch"],
                        ["9", "wahr", "falsch", "wahr"],
                        ["10", "falsch", "falsch", "wahr"],
                        ["11", "falsch", "wahr", "falsch"],
                    ],
                },
            }
        ],
        "start": "Q1 gehört zum remanenten Zustand: Nach einem Neustart behält der Speicher seinen Zustand. Beim allerersten Start ist Q1 falsch.",
        "see": ["SR", "R_TRIG"],
    },
    "SR": {
        "description": "Flipflop mit dominantem Setzen (Speicher): Ein wahrer Wert an **S1** setzt **Q1**, ein wahrer Wert an **R** setzt es zurück. Q1 behält seinen Zustand, solange beide Eingänge falsch sind. Sind S1 und R gleichzeitig wahr, gewinnt das Setzen und Q1 ist wahr.",
        "function": [
            {
                "title": "Wahrheitstabelle",
                "text": "Q1 = S1 ODER (Q1 vorher UND NICHT R).",
                "table": {
                    "head": ["S1", "R", "Q1 (neu)"],
                    "rows": [
                        ["falsch", "falsch", "unverändert"],
                        ["wahr", "falsch", "wahr"],
                        ["falsch", "wahr", "falsch"],
                        ["wahr", "wahr", "wahr (Setzen dominiert)"],
                    ],
                },
            },
            {
                "title": "Pegel, keine Flanken",
                "text": "- Der Baustein reagiert auf die Pegel von S1 und R, nicht auf Flanken.\n- Ist R noch wahr, wenn S1 abfällt, wird Q1 sofort falsch. Um nur mit einer Flanke zurückzusetzen, wird ein [[R_TRIG]] vor R geschaltet.",
            },
        ],
        "timing": [
            {
                "title": "Setzen dominant: Bei t = 8 sind beide Eingänge wahr, Q1 ist wahr; bei t = 9 ist S1 abgefallen, R ist noch wahr und setzt Q1 zurück",
                "unit": "s",
                "signals": [
                    {"name": "S1", "wave": "01000011100000"},
                    {"name": "R", "wave": "00001000111000"},
                    {"name": "Q1", "wave": "01110011100000"},
                ],
            }
        ],
        "example": [
            {
                "text": "Eine Heizanforderung wird gespeichert: S1 = Startanforderung, R = Stopanforderung; Start gewinnt. Die Zeilen sind die Zeitpunkte, an denen sich S1 oder R ändert (siehe Diagramm).",
                "table": {
                    "head": ["t [s]", "S1", "R", "Q1"],
                    "rows": [
                        ["0", "falsch", "falsch", "falsch"],
                        ["1", "wahr", "falsch", "wahr"],
                        ["2", "falsch", "falsch", "wahr"],
                        ["4", "falsch", "wahr", "falsch"],
                        ["5", "falsch", "falsch", "falsch"],
                        ["6", "wahr", "falsch", "wahr"],
                        ["8", "wahr", "wahr", "wahr"],
                        ["9", "falsch", "wahr", "falsch"],
                        ["11", "falsch", "falsch", "falsch"],
                    ],
                },
            }
        ],
        "start": "Q1 gehört zum remanenten Zustand: Nach einem Neustart behält der Speicher seinen Zustand. Beim allerersten Start ist Q1 falsch.",
        "see": ["RS", "R_TRIG"],
    },
    # ------------------------------------------------------------------ Tageszeit
    "CLOCK": {
        "description": "Liefert die aktuelle Ortszeit als Zahlen: **HOUR** (Dezimalstunden), **WDAY** (Wochentag) und **WEEKEND**. Die Zeitzone ist die in Home Assistant eingestellte. Mit Vergleichen von HOUR lassen sich eigene Zeitbedingungen bauen; für feste Zeitfenster und Wochenprogramme gibt es [[TIME_WINDOW]] und [[SCHEDULE]].",
        "function": [
            {
                "title": "Ausgänge",
                "text": "- HOUR = Stunde + Minute / 60 + Sekunde / 3600 der Ortszeit, auf 4 Nachkommastellen gerundet (6,5 = 06:30, 23,25 = 23:15).\n- WDAY: 1 = Montag ... 7 = Sonntag.\n- WEEKEND: wahr am Samstag und Sonntag.\n- Die Ausgänge werden zum nächsten Vielfachen von `step_s` Sekunden neu berechnet (Standard 60, mindestens 1), ändern sich also höchstens so oft.",
            }
        ],
        "example": [
            {
                "text": "Ausgänge zu einigen Ortszeiten (Zeitzone Europe/Berlin):",
                "table": {
                    "head": ["Ortszeit", "HOUR", "WDAY", "WEEKEND"],
                    "rows": [
                        ["Sa 05.12.2026 06:30:00", "6,5", "6", "wahr"],
                        ["Mo 07.12.2026 23:15:36", "23,26", "1", "falsch"],
                        ["So 06.12.2026 00:00:00", "0", "7", "wahr"],
                    ],
                },
            }
        ],
        "see": ["TIME_WINDOW", "SCHEDULE", "SUN"],
    },
    "SCHEDULE": {
        "description": "Ein Wochenprogramm: eine Liste von Schaltpunkten „Tage Uhrzeit=Wert“. **OUT** hat den Wert des zuletzt erreichten Schaltpunkts, **Q** ist wahr, solange dieser Wert nicht 0 ist. Geeignet für Sollwertprofile eines Raums (tagsüber wärmer, nachts kühler, am Wochenende anders) oder für Ein-/Ausschaltzeiten mit den Werten 1 und 0.",
        "function": [
            {
                "title": "Syntax von PROGRAM",
                "text": "- Ein Schaltpunkt wird als `Tage Uhrzeit=Wert` geschrieben; Schaltpunkte werden durch `;` oder einen Zeilenumbruch getrennt. Beispiel: `Mo-Fr 06:30=21; Mo-Fr 22:00=18; Sa,So 08:00=21`.\n- `Uhrzeit` ist `H` oder `HH:MM` (0:00 bis 23:59), `Wert` eine Zahl (Dezimalpunkt oder -komma).\n- `Tage` sind optional: eine Liste durch Kommas (`Sa,So`), ein Bereich (`Mo-Fr`; Bereiche über das Wochenende hinweg wie `Fr-Mo` funktionieren) oder eine Mischung. Ohne Tage gilt der Schaltpunkt täglich (auch geschrieben `daily`, `*` oder `Mo-So`).",
                "sub": [
                    {
                        "title": "Tagesnamen",
                        "table": {
                            "head": _DAYS_HEAD,
                            "rows": [
                                ["Montag", "Mo, Mon, Montag, Monday"],
                                ["Dienstag", "Di, Tu, Tue, Dienstag, Tuesday"],
                                ["Mittwoch", "Mi, We, Wed, Mittwoch, Wednesday"],
                                ["Donnerstag", "Do, Th, Thu, Donnerstag, Thursday"],
                                ["Freitag", "Fr, Fri, Freitag, Friday"],
                                ["Samstag", "Sa, Sat, Samstag, Saturday"],
                                ["Sonntag", "So, Su, Sun, Sonntag, Sunday"],
                            ],
                        },
                    }
                ],
            },
            {
                "title": "Auswertung",
                "text": "- OUT ist der Wert des letzten Schaltpunkts, der zur aktuellen Zeit oder davor liegt. Das Programm wiederholt sich jede Woche: Am Montag vor dem ersten Schaltpunkt des Tages gilt der letzte Punkt der Tage davor (z. B. Sonntagnacht).\n- Haben zwei Schaltpunkte dieselbe Uhrzeit, gewinnt der spätere im Text.\n- Der Baustein weckt sich selbst zum nächsten Schaltpunkt (mindestens stündlich, damit Sommer-/Winterzeitumstellungen bemerkt werden).\n- Ortszeit und Zeitzone sind die von Home Assistant.",
            },
        ],
        "timing": [
            {
                "title": "PROGRAM = 06:30=21; 22:00=0 (täglich), OUT über einen Tag",
                "unit": "h",
                "signals": [
                    {
                        "name": "OUT",
                        "points": [[0, 0], [6.5, 0], [6.5, 21], [22, 21], [22, 0], [24, 0]],
                        "max": 21,
                    },
                ],
                "marks": [{"t": 6.5, "text": "06:30"}, {"t": 22, "text": "22:00"}],
            }
        ],
        "example": [
            {
                "text": "PROGRAM = `Mo-Fr 06:30=21; Mo-Fr 22:00=0; Sa,So 08:00=21; Sa,So 23:00=0`. Am Montag um 05:00 ist der letzte Schaltpunkt noch Sonntag 23:00.",
                "table": {
                    "head": ["Zeit", "OUT", "Q"],
                    "rows": [
                        ["Mo 05:00", "0", "falsch"],
                        ["Mo 06:30", "21", "wahr"],
                        ["Mo 22:00", "0", "falsch"],
                        ["Sa 07:59", "0", "falsch"],
                        ["Sa 08:00", "21", "wahr"],
                        ["Sa 23:30", "0", "falsch"],
                    ],
                },
            }
        ],
        "invalid": "Ein PROGRAM ohne jeden Schaltpunkt macht OUT und Q ungültig. Ein PROGRAM, das sich nicht lesen lässt (unbekannter Tag, fehlendes `=`, ungültige Uhrzeit oder ungültiger Wert), wird bei der Planprüfung gemeldet.",
        "start": "Der Baustein hat keinen eigenen Zustand: Beim Start ergibt sich der Wert aus dem Programm und der Uhr (der letzte Schaltpunkt der vergangenen 8 Tage).",
        "see": ["TIME_WINDOW", "CLOCK"],
    },
    "TIME_WINDOW": {
        "description": "**Q** ist innerhalb eines Zeitfensters des Tages wahr: von der Einschaltzeit **ON** bis zur Ausschaltzeit **OFF**, nur an den gewählten **DAYS**. Liegt OFF vor ON, läuft das Fenster über Mitternacht.",
        "function": [
            {
                "title": "Regeln",
                "text": "ON und OFF werden als `H` oder `HH:MM` geschrieben (0:00 bis 23:59). DAYS verwendet die Syntax des [[SCHEDULE]] (`Mo-Fr`, `Sa,So`, `Fr-Mo`); leer = jeden Tag.",
                "table": {
                    "head": ["Einstellung", "Q ist wahr"],
                    "rows": [
                        [
                            "ON vor OFF (z. B. 06:00 bis 22:00)",
                            "von ON bis OFF an jedem gewählten Tag",
                        ],
                        [
                            "OFF vor ON (z. B. 22:00 bis 06:00)",
                            "von ON an einem gewählten Tag bis OFF des Folgetags; der Tag zählt ab ON",
                        ],
                        [
                            "ON = OFF",
                            "24 Stunden lang ab ON an jedem gewählten Tag; aufeinanderfolgende gewählte Tage schließen sich an (ganzer Tag), ohne DAYS ist Q immer wahr",
                        ],
                    ],
                },
            },
            {
                "title": "Auswertung",
                "text": "Der Baustein weckt sich selbst zur nächsten Schaltzeit (mindestens stündlich, damit Sommer-/Winterzeitumstellungen bemerkt werden). Ortszeit und Zeitzone sind die von Home Assistant.",
            },
        ],
        "timing": [
            {
                "title": "ON = 22:00, OFF = 06:00 (Uhrzeit in Stunden): Das Fenster läuft über Mitternacht",
                "unit": "h",
                "signals": [
                    {"name": "Q", "wave": "111111000000000000000011111111111111"},
                ],
                "marks": [{"t": 6, "text": "OFF"}, {"t": 22, "text": "ON"}],
            }
        ],
        "example": [
            {
                "text": "ON = 22:00, OFF = 06:00, DAYS = Mo-Fr. Die Nacht von Freitag auf Samstag gehört noch zu Freitag; die Nacht von Samstag auf Sonntag zählt nicht.",
                "table": {
                    "head": ["Zeit", "Q"],
                    "rows": [
                        ["Mo 05:00", "falsch"],
                        ["Mo 22:00", "wahr"],
                        ["Di 05:59", "wahr"],
                        ["Di 06:00", "falsch"],
                        ["Fr 23:00", "wahr"],
                        ["Sa 05:00", "wahr"],
                        ["Sa 06:00", "falsch"],
                        ["Sa 23:00", "falsch"],
                    ],
                },
            }
        ],
        "invalid": "Ein ON, OFF oder DAYS, das sich nicht lesen lässt, wird bei der Planprüfung gemeldet.",
        "start": "Der Baustein hat keinen eigenen Zustand: Beim Start ergibt sich Q aus den Zeiten und der Uhr.",
        "see": ["SCHEDULE", "CLOCK", "SUN"],
    },
    "SUN": {
        "description": "Sonnenstand und -zeiten am Home-Assistant-Standort (Breitengrad, Längengrad und Zeitzone aus der HA-Konfiguration). **DAY** ist zwischen Sonnenaufgang und -untergang wahr, jeweils um einen Versatz verschoben; **ELEV** und **AZ** geben den aktuellen Sonnenstand an, **RISE** und **SET** die heutigen Zeiten.",
        "function": [
            {
                "title": "Ausgänge",
                "text": "- DAY ist wahr von Sonnenaufgang + `RISE_OFFSET_MIN` bis Sonnenuntergang + `SET_OFFSET_MIN`. Ein negativer Versatz bedeutet früher, ein positiver später: 30 und -30 schalten DAY 30 min nach Sonnenaufgang ein und 30 min vor Sonnenuntergang aus.\n- ELEV: Sonnenhöhe in Grad (negativ = unter dem Horizont), auf 0,01 gerundet. AZ: Azimut in Grad, 0 = Nord, 90 = Ost, 180 = Süd, 270 = West, auf 0,1 gerundet.\n- RISE und SET: heutiger Sonnenaufgang und -untergang als Ortszeit in Stunden (6,5 = 06:30), ohne die Versätze. Aufgang und Untergang sind die Zeitpunkte, an denen die Sonnenhöhe -0,833 Grad durchläuft (Refraktion und Größe der Sonnenscheibe).\n- Überschreitet die Sonne an diesem Tag den Horizont nicht (Polartag oder -nacht), sind RISE und SET ungültig und DAY ist wahr, solange ELEV über -0,833 liegt. Gibt es nur eines der beiden Ereignisse, ist DAY auf der anderen Seite offen.",
            },
            {
                "title": "Genauigkeit und Aktualisierung",
                "text": "Der Sonnenstand wird mit einem einfachen Almanach berechnet (etwa 0,1 Grad). ELEV und AZ werden alle `step_s` Sekunden aktualisiert (Standard 300, mindestens 10); DAY schaltet genau bei Sonnenaufgang und -untergang einschließlich der Versätze.",
            },
        ],
        "example": [
            {
                "title": "Sonnenstand und -zeiten",
                "text": "Bei 48,14 N, 11,58 O (München), Zeitzone Europe/Berlin, um 12:00 Ortszeit:",
                "table": {
                    "head": ["Datum", "ELEV", "AZ", "RISE", "SET"],
                    "rows": [
                        ["21.06.2026", "61,11", "142,1", "5,2236", "21,2925"],
                        ["21.12.2026", "18,38", "177,2", "8,0197", "16,3706"],
                    ],
                },
            },
            {
                "title": "Versätze",
                "text": "`RISE_OFFSET_MIN` = 30, `SET_OFFSET_MIN` = -30 am 21.12.2026 (Aufgang 08:01, Untergang 16:22):",
                "table": {
                    "head": ["Zeit", "DAY"],
                    "rows": [
                        ["08:30", "falsch"],
                        ["08:32", "wahr"],
                        ["15:50", "wahr"],
                        ["15:53", "falsch"],
                    ],
                },
            },
        ],
        "invalid": "An Tagen ohne Sonnenaufgang oder -untergang sind RISE und SET ungültig.",
        "see": ["TIME_WINDOW", "CLOCK"],
    },
    # ------------------------------------------------------------------ Analog
    "PT1": {
        "description": "Ein Verzögerungsglied 1. Ordnung (PT1-Glied): **OUT** nähert sich **K · IN** auf einer Exponentialkurve mit der Zeitkonstante **T**. Es glättet einen verrauschten Wert oder bildet einfach eine Regelstrecke nach, z. B. die Raumtemperatur, die der Heizung folgt.",
        "function": [
            {
                "title": "Verhalten",
                "text": "T · dOUT/dt + OUT = K · IN. Nach einem Sprung von IN legt OUT in der Zeit T 63 % des Weges zum neuen Endwert K · IN zurück und in 5 T 99 %.",
                "table": {
                    "head": ["Zeit nach dem Sprung", "Erreichter Anteil des Sprungs"],
                    "rows": [
                        ["T", "63,2 %"],
                        ["2 T", "86,5 %"],
                        ["3 T", "95,0 %"],
                        ["4 T", "98,2 %"],
                        ["5 T", "99,3 %"],
                    ],
                },
            },
            {
                "title": "Berechnung",
                "text": "- Die Berechnung ist exakt: OUT := OUT + (K · IN - OUT) · (1 - e^(-dt/T)) mit dt = Zeit seit der letzten Berechnung. Ein längerer Schritt aktualisiert OUT nur seltener, er verändert die Kurve nicht.\n- Das zuvor gültige IN gilt über die verstrichene Zeit; ein neues IN wirkt ab dem Moment seiner Änderung.\n- Solange OUT nicht eingeschwungen ist, weckt sich der Baustein alle `step_s` Sekunden; ohne `step_s` alle T/50, begrenzt auf 1 bis 60 s. Ist OUT näher als 1e-6 (relativ, mindestens absolut) an K · IN, wird es auf K · IN gesetzt und der Baustein ruht.",
            },
            {
                "title": "Sonderfälle",
                "text": "- T kleiner oder gleich 0: keine Verzögerung, OUT = K · IN sofort.\n- Start: Ohne `init` beginnt OUT bei K · IN der ersten Berechnung (kein Anlaufsprung). Mit `init` beginnt OUT bei diesem Wert und nähert sich K · IN.\n- Eine Änderung von K wirkt wie eine Änderung von IN (der Zielwert ist K · IN).",
            },
        ],
        "timing": [
            {
                "title": "T = 4 s, K = 1: Sprungantwort; nach T hat der Ausgang 63 % des Weges zurückgelegt",
                "unit": "s",
                "signals": [
                    {
                        "name": "IN",
                        "points": [[0, 0], [2, 0], [2, 20], [14, 20], [14, 5], [20, 5]],
                        "max": 20,
                    },
                    {
                        "name": "OUT",
                        "points": [
                            [0, 0],
                            [2, 0],
                            [3, 4.42],
                            [4, 7.87],
                            [5, 10.55],
                            [6, 12.64],
                            [7, 14.27],
                            [8, 15.54],
                            [9, 16.52],
                            [10, 17.29],
                            [11, 17.89],
                            [12, 18.36],
                            [13, 18.72],
                            [14, 19],
                            [15, 15.91],
                            [16, 13.49],
                            [17, 11.62],
                            [18, 10.15],
                            [19, 9.01],
                            [20, 8.12],
                        ],
                        "max": 20,
                    },
                ],
                "marks": [{"t": 6, "text": "T"}, {"t": 18, "text": "T"}],
            }
        ],
        "example": [
            {
                "text": "K = 1, T = 10 s, IN springt von 0 auf 20. Mit `init` = 5 und einem ersten IN von 20 startet der Ausgang bei 5 und erreicht nach 10 s 14,48 und nach 20 s 17,97.",
                "table": {
                    "head": ["t nach dem Sprung [s]", "OUT"],
                    "rows": [
                        ["0", "0,00"],
                        ["10 (T)", "12,64"],
                        ["20 (2 T)", "17,29"],
                        ["30 (3 T)", "19,00"],
                        ["40 (4 T)", "19,63"],
                        ["50 (5 T)", "19,87"],
                    ],
                },
            }
        ],
        "start": "OUT und der Zielwert gehören zum remanenten Zustand: Nach einem Neustart läuft das Glied vom gespeicherten OUT aus weiter.",
        "see": ["RAMP"],
    },
    "RAMP": {
        "description": "Begrenzt die Änderungsgeschwindigkeit eines Wertes: **OUT** folgt **IN**, steigt aber höchstens um **UP** innerhalb von **T_UP** Sekunden und fällt höchstens um **DOWN** innerhalb von **T_DOWN** Sekunden. Geeignet für sanftes Dimmen, weiche Sollwertänderungen oder um abrupte Sprünge zu vermeiden.",
        "function": [
            {
                "title": "Geschwindigkeiten",
                "text": '- Steiggeschwindigkeit: UP / T_UP pro Sekunde, Fallgeschwindigkeit: DOWN / T_DOWN pro Sekunde (in Einheiten von IN). UP = 1 innerhalb von T_UP = 2 s sind 0,5 pro Sekunde.\n- UP, DOWN oder die Zeit kleiner oder gleich 0: keine Begrenzung in dieser Richtung, OUT springt sofort auf IN. Der Wert 0 bedeutet also "sofort springen".\n- OUT erreicht IN genau und bleibt dort. BUSY ist wahr, solange OUT von IN abweicht.\n- Ändert sich IN während einer Rampe, läuft OUT von seinem aktuellen Wert mit der Geschwindigkeit der neuen Richtung zum neuen IN weiter.\n- Die Ruhezeit zählt nicht: Eine Rampe beginnt in dem Moment, in dem sich IN ändert.',
            },
            {
                "title": "Start und RESET",
                "text": "- Start: OUT beginnt beim ersten Wert von IN, beim Start gibt es keine Rampe.\n- RESET wahr: OUT springt sofort auf IN.",
            },
            {
                "title": "Rechenschritte",
                "text": "Solange sich der Ausgang bewegt, weckt sich der Baustein alle `step_s` Sekunden (oder früher, wenn er IN erreicht); ohne `step_s` alle 1/100 der verbleibenden Rampenzeit, begrenzt auf 1 bis 60 s.",
            },
        ],
        "timing": [
            {
                "title": "UP = 1 innerhalb von T_UP = 2 s (0,5 pro s), DOWN = 1 innerhalb von T_DOWN = 1 s (1 pro s)",
                "unit": "s",
                "signals": [
                    {
                        "name": "IN",
                        "points": [[0, 0], [1, 0], [1, 4], [11, 4], [11, 1], [16, 1]],
                        "max": 4,
                    },
                    {
                        "name": "OUT",
                        "points": [[0, 0], [1, 0], [9, 4], [11, 4], [14, 1], [16, 1]],
                        "max": 4,
                    },
                    {"name": "BUSY", "wave": "0111111110011100"},
                ],
            }
        ],
        "example": [
            {
                "text": "Die Rampe aus dem Diagramm. Die Zeilen sind Berechnungen (bei der Änderung von IN und in den Rechenschritten von 1 s):",
                "table": {
                    "head": ["t [s]", "IN", "OUT", "BUSY"],
                    "rows": [
                        ["0", "0", "0", "falsch"],
                        ["1", "4", "0", "wahr"],
                        ["5", "4", "2", "wahr"],
                        ["9", "4", "4", "falsch"],
                        ["11", "1", "4", "wahr"],
                        ["14", "1", "1", "falsch"],
                    ],
                },
            }
        ],
        "start": "OUT und der Zustand BUSY gehören zum remanenten Zustand: Nach einem Neustart läuft eine begonnene Rampe weiter.",
        "see": ["PT1"],
    },
    "HYST": {
        "description": "Zweipunktschalter mit Hysterese: **Q** schaltet ein, wenn **IN** den Wert **HIGH** erreicht oder überschreitet, und aus, wenn IN auf **LOW** oder darunter fällt; dazwischen behält Q seinen Zustand. Der Abstand verhindert Flattern, z. B. bei Heizung, Lüfter oder Entfeuchter.",
        "function": [
            {
                "title": "Regeln",
                "text": "- IN gleich HIGH oder darüber: Q ist wahr.\n- IN gleich LOW oder darunter: Q ist falsch.\n- IN zwischen LOW und HIGH: Q bleibt unverändert.\n- Beim ersten Start ist Q falsch: Liegt IN zwischen den Schwellen, bleibt Q falsch, bis HIGH erreicht wird.\n- LOW größer als HIGH ist keine gültige Einstellung: Q ist ungültig. Bei LOW = HIGH ist der Baustein ein Vergleicher (Q wahr für IN gleich HIGH oder darüber).",
            }
        ],
        "timing": [
            {
                "title": "HIGH = 6, LOW = 3: Q schaltet bei 6 ein und bei 3 aus, dazwischen nicht",
                "unit": "s",
                "signals": [
                    {
                        "name": "IN",
                        "points": [[0, 3], [3, 6], [5, 8], [10, 3], [14, 5], [17, 6], [19, 4]],
                        "max": 8,
                    },
                    {"name": "Q", "wave": "00011111110000000111"},
                ],
            }
        ],
        "example": [
            {
                "text": "Ein Lüfter startet bei 22 °C und stoppt bei 20 °C (HIGH = 22, LOW = 20). Die Zeilen sind aufeinanderfolgende Werte von IN:",
                "table": {
                    "head": ["IN [°C]", "Q"],
                    "rows": [
                        ["19,5", "falsch"],
                        ["20,5", "falsch"],
                        ["21,9", "falsch"],
                        ["22,0", "wahr"],
                        ["21,0", "wahr"],
                        ["20,1", "wahr"],
                        ["20,0", "falsch"],
                        ["20,5", "falsch"],
                        ["23,0", "wahr"],
                    ],
                },
            }
        ],
        "start": "Q gehört zum remanenten Zustand: Nach einem Neustart behält der Schalter seinen Zustand.",
        "see": ["LIMIT"],
    },
    # ------------------------------------------------------------------ Logik / Mathe
    "XOR": {
        "description": "Exklusiv-ODER: **OUT** ist wahr, wenn eine ungerade Anzahl von Eingängen wahr ist (bei zwei Eingängen: genau einer). Jede Änderung eines einzelnen Eingangs kippt den Ausgang, sodass mehrere Schalter auf ein [[TAPS]] gehen können.",
        "function": [
            {
                "title": "Wahrheitstabelle (zwei Eingänge)",
                "table": {
                    "head": ["IN1", "IN2", "OUT"],
                    "rows": [
                        ["falsch", "falsch", "falsch"],
                        ["wahr", "falsch", "wahr"],
                        ["falsch", "wahr", "wahr"],
                        ["wahr", "wahr", "falsch"],
                    ],
                },
            },
            {
                "title": "Mehr Eingänge",
                "text": "- OUT ist die Parität der Eingänge: wahr bei 1, 3, 5 ... wahren Eingängen (drei Eingänge: wahr, wahr, wahr ergibt wahr; wahr, wahr, falsch ergibt falsch).\n- Offene Eingänge zählen als falsch.\n- Die Reihenfolge der Eingänge spielt keine Rolle.",
            },
        ],
        "see": ["TAPS"],
    },
    "LIMIT": {
        "description": "Begrenzt **IN** auf den Bereich **MIN** ... **MAX**: Werte unter MIN ergeben MIN, Werte über MAX ergeben MAX, Werte dazwischen werden unverändert durchgereicht.",
        "function": [
            {
                "text": "OUT = min(max(IN, MIN), MAX). MIN größer als MAX ist keine gültige Einstellung: OUT ist ungültig. Bei MIN = MAX ist der Ausgang konstant.",
            }
        ],
        "example": [
            {
                "text": "MIN = 0, MAX = 100:",
                "table": {
                    "head": ["IN", "OUT"],
                    "rows": [["-5", "0"], ["50", "50"], ["120", "100"]],
                },
            }
        ],
        "see": ["SCALE", "HYST"],
    },
    "ROUND": {
        "description": "Rundet **IN** auf ein Vielfaches von **STEP**: 1 = ganze Zahlen, 0,5 = halbe Schritte, 0,1 = eine Nachkommastelle. MODE wählt die Richtung; eine optionale Hysterese hält den Ausgang stabil, solange IN um eine Rundungsgrenze schwankt.",
        "function": [
            {
                "title": "MODE",
                "text": "Die Ergebnisse für STEP = 1:",
                "table": {
                    "head": ["MODE", "Rundung", "IN = 2,5", "IN = -2,5"],
                    "rows": [
                        [
                            "nearest",
                            "auf das nächste Vielfache; Hälften weg von null (kaufmännisch)",
                            "3",
                            "-3",
                        ],
                        ["up", "auf das nächste Vielfache gleich IN oder darüber", "3", "-2"],
                        ["down", "auf das nächste Vielfache gleich IN oder darunter", "2", "-3"],
                    ],
                },
            },
            {
                "title": "Hysterese und Sonderfälle",
                "text": "- HYST größer als 0: Der letzte Ausgangswert wird gehalten, solange IN nicht weiter als STEP/2 + HYST davon entfernt ist; erst darüber hinaus wird neu gerundet. Ein Wert um eine Rundungsgrenze springt so nicht hin und her (z. B. STEP 0,5, HYST 0,1 für Thermostate mit halben Graden). HYST kleiner oder gleich 0: keine Hysterese.\n- STEP kleiner oder gleich 0: keine Rundung, OUT = IN.\n- Das Ergebnis wird auf eine zu STEP passende Zahl von Nachkommastellen gerundet, sodass keine Gleitkomma-Artefakte wie 20,1000000001 auftreten.",
            },
        ],
        "example": [
            {
                "title": "Halbe Schritte",
                "text": "STEP = 0,5, MODE = nearest:",
                "table": {
                    "head": ["IN", "OUT"],
                    "rows": [
                        ["21,24", "21,0"],
                        ["21,26", "21,5"],
                        ["21,75", "22,0"],
                        ["22,25", "22,5"],
                    ],
                },
            },
            {
                "title": "Mit Hysterese",
                "text": "STEP = 0,5. IN schwankt um die Rundungsgrenze 20,75; mit HYST = 0,1 bleibt der Ausgang bei 20,5, bis IN mehr als 0,35 davon entfernt ist.",
                "table": {
                    "head": ["IN", "OUT ohne HYST", "OUT mit HYST = 0,1"],
                    "rows": [
                        ["20,74", "20,5", "20,5"],
                        ["20,76", "21,0", "20,5"],
                        ["20,9", "21,0", "21,0"],
                        ["20,76", "21,0", "21,0"],
                        ["20,6", "20,5", "20,5"],
                    ],
                },
            },
        ],
        "start": "Der letzte Ausgangswert (für die Hysterese) bleibt erhalten.",
        "see": ["LIMIT"],
    },
    "INTERP": {
        "description": "Kennlinie: **OUT** wird durch lineare Interpolation aus einer Kurve durch 2 bis 20 Stützpunkte x:y gelesen, z. B. eine Heizkurve (Vorlauftemperatur in Abhängigkeit von der Außentemperatur). Außerhalb des ersten und letzten Punkts hält OUT den Endwert oder setzt das Endsegment fort (OUTSIDE).",
        "function": [
            {
                "title": "Stützpunkte",
                "text": "- POINTS: 2 bis 20 Stützpunkte `x:y`, durch `;` oder einen Zeilenumbruch getrennt, z. B. die Heizkurve `-10:55; 0:45; 10:35; 20:25`. Dezimalpunkt oder -komma.\n- Die x-Werte müssen streng aufsteigend sein. Eine Liste, die sich nicht lesen lässt (weniger als 2 oder mehr als 20 Punkte, `:` fehlt, keine Zahl, x nicht aufsteigend), wird bei der Planprüfung gemeldet.\n- Zwischen zwei Punkten wird OUT linear interpoliert: y = y0 + (y1 - y0) · (x - x0) / (x1 - x0).\n- Der Dialog hat einen Kennlinien-Editor.",
            },
            {
                "title": "OUTSIDE",
                "table": {
                    "head": ["OUTSIDE", "IN unter dem ersten oder über dem letzten Punkt"],
                    "rows": [
                        ["hold", "OUT ist der y-Wert des ersten bzw. letzten Punkts"],
                        [
                            "extrapolate",
                            "das erste bzw. letzte Segment wird als Gerade fortgesetzt",
                        ],
                    ],
                },
            },
        ],
        "example": [
            {
                "text": "POINTS = `-10:55; 0:45; 10:35; 20:25`:",
                "table": {
                    "head": ["IN", "OUT (hold)", "OUT (extrapolate)"],
                    "rows": [
                        ["-15", "55", "60"],
                        ["-10", "55", "55"],
                        ["-5", "50", "50"],
                        ["5", "40", "40"],
                        ["20", "25", "25"],
                        ["25", "25", "20"],
                    ],
                },
            }
        ],
        "see": ["SCALE", "LIMIT"],
    },
    "DEWPOINT": {
        "description": "Berechnet den Taupunkt in °C aus der Lufttemperatur **T** und der relativen Feuchte **RH** mit der Magnus-Formel. Geeignet z. B. zum Steuern einer Lüftung oder als Warnung, wenn eine Oberfläche kälter als der Taupunkt ist (Kondensat, Schimmel).",
        "function": [
            {
                "title": "Formel",
                "text": "g = ln(RH / 100) + a · T / (b + T); OUT = b · g / (a - g). Die Konstanten hängen von der Temperatur ab:",
                "table": {
                    "head": ["Temperatur T", "a", "b"],
                    "rows": [
                        ["0 °C und darüber", "17,62", "243,12"],
                        ["unter 0 °C", "22,46", "272,62"],
                    ],
                },
            },
            {
                "title": "Ungültige Werte",
                "text": "RH muss größer als 0 und höchstens 100 sein. Bei RH außerhalb dieses Bereichs und bei einem Ergebnis, das keine endliche Zahl ist, ist OUT ungültig.",
            },
        ],
        "example": [
            {
                "table": {
                    "head": ["T [°C]", "RH [%]", "OUT [°C]"],
                    "rows": [
                        ["20", "50", "9,26"],
                        ["20", "100", "20,00"],
                        ["25", "60", "16,69"],
                        ["5", "80", "1,83"],
                        ["-5", "70", "-9,11"],
                        ["20", "0", "ungültig"],
                        ["20", "101", "ungültig"],
                    ],
                },
            }
        ],
    },
    # ------------------------------------------------------------------ Zufall
    "RANDOM": {
        "description": "Liefert eine Zufallszahl zwischen **MIN** und **MAX** (gleichverteilt) und ändert sie von Zeit zu Zeit: alle **PT** Sekunden und bei jeder steigenden Flanke an **TRIG**, solange **EN** wahr ist. Typisch sind Anwesenheitssimulation (wechselnde Helligkeit oder Sollwerte) und Tests.",
        "function": [
            {
                "title": "Ablauf",
                "text": "- Bei der ersten Berechnung nach dem Start wird sofort ein Wert gezogen, auch wenn EN falsch ist.\n- Solange EN wahr ist, wird alle PT Sekunden (ab der letzten Ziehung gezählt) und bei jeder steigenden Flanke an TRIG ein neuer Wert gezogen. Eine Ziehung durch TRIG startet die Zeit PT neu.\n- Solange EN falsch ist, hält OUT den letzten Wert; die laufende Zeit wird zurückgesetzt und TRIG hat keine Wirkung.\n- PT kleiner oder gleich 0: keine periodische Ziehung, nur TRIG zieht.\n- MIN größer als MAX: Die Grenzen werden vertauscht.",
            },
            {
                "title": "Seed",
                "text": "Ist `seed` gesetzt, startet der Zufallsgenerator des Bausteins von diesem Text aus, sodass nach jedem Start dieselbe Folge gezogen wird (Tests, Backtest). Leer: nach jedem Start eine neue Zufallsfolge.",
            },
        ],
        "start": "Der Wert, die abgelaufene Zeit, der Laufzustand und der letzte Zustand von TRIG bleiben erhalten: Nach einem Neustart setzt der Baustein seine Periode dort fort, wo er stehen geblieben ist.",
        "see": ["RANDOM_DELAY", "RANDOM_SWITCH"],
    },
    "RANDOM_DELAY": {
        "description": "Verzögert jede Änderung von **IN** um eine zufällige Zeit zwischen **DMIN** und **DMAX** Sekunden: **Q** folgt IN nach der Verzögerung, die für jede Änderung neu gezogen wird. So passieren Aktionen nicht jeden Tag in derselben Sekunde, z. B. Licht aus um 22:30 plus 0 bis 40 min (DMIN = 0, DMAX = 2400).",
        "function": [
            {
                "title": "Ablauf",
                "text": "- Weicht IN von Q ab, wird eine Verzögerung gezogen (gleichverteilt zwischen DMIN und DMAX, vertauscht falls DMIN größer als DMAX ist, nie unter 0). REMAIN zeigt die Sekunden, bis Q IN folgt. Ist die Verzögerung abgelaufen, übernimmt Q den Wert von IN.\n- Geht IN auf den Wert von Q zurück, bevor die Verzögerung abgelaufen ist, wird die Verzögerung abgebrochen und Q bleibt, wie es ist. Die nächste Änderung zieht eine neue Verzögerung.\n- `edges` = both: Jede Änderung wird verzögert. `edges` = rising: Nur das Einschalten wird verzögert; ein fallendes IN schaltet Q sofort aus und bricht eine laufende Verzögerung ab.\n- REMAIN = 0 bedeutet, dass nichts aussteht; der Wert wird bei der Berechnung des Bausteins aktualisiert.\n- Beim allerersten Start wird der erste Wert von IN sofort ohne Verzögerung übernommen.",
            },
            {
                "title": "Seed",
                "text": "Ist `seed` gesetzt, startet der Zufallsgenerator des Bausteins von diesem Text aus, sodass nach jedem Start dieselbe Folge gezogen wird. Leer: nach jedem Start eine neue Zufallsfolge.",
            },
        ],
        "timing": [
            {
                "title": "DMIN = 2 s, DMAX = 4 s, ein möglicher Ablauf: gezogene Verzögerungen d1 = 3 s, d2 = 2 s, d4 = 4 s; der Impuls bei t = 10 ist kürzer als seine Verzögerung und wird verschluckt",
                "unit": "s",
                "signals": [
                    {"name": "IN", "wave": "01111110001000111111"},
                    {"name": "Q", "wave": "00001111100000000011"},
                ],
                "marks": [{"t": 4, "text": "d1"}, {"t": 9, "text": "d2"}, {"t": 18, "text": "d4"}],
            }
        ],
        "example": [
            {
                "text": "DMIN = DMAX = 3 s (die Verzögerung ist immer 3 s). Die Zeilen sind die Zeitpunkte, an denen der Baustein berechnet wird. Bei t = 6 geht IN zurück, bevor die Verzögerung abgelaufen ist: Q bleibt wahr.",
                "table": {
                    "head": ["t [s]", "IN", "Q", "REMAIN [s]"],
                    "rows": [
                        ["0", "falsch", "falsch", "0"],
                        ["1", "wahr", "falsch", "3"],
                        ["4", "wahr", "wahr", "0"],
                        ["5", "falsch", "wahr", "3"],
                        ["6", "wahr", "wahr", "0"],
                        ["7", "falsch", "wahr", "3"],
                        ["10", "falsch", "falsch", "0"],
                    ],
                },
            }
        ],
        "start": "Q, die ausstehende Verzögerung und die gezogene Verzögerung bleiben erhalten: Eine laufende Verzögerung läuft nach einem Neustart dort weiter, wo sie stehen geblieben ist.",
        "see": ["RANDOM", "RANDOM_SWITCH", "TON"],
    },
    "RANDOM_SWITCH": {
        "description": "Anwesenheitssimulation: Solange **EN** wahr ist, schaltet **Q** von selbst ein und aus. Jede Einphase dauert zufällig zwischen **ON_MIN** und **ON_MAX** Sekunden, jede Ausphase zwischen **OFF_MIN** und **OFF_MAX** Sekunden.",
        "function": [
            {
                "title": "Ablauf",
                "text": "- Wird EN wahr, beginnt der Baustein mit einer Ausphase zufälliger Länge; danach wechseln Ein- und Ausphasen ab.\n- Jede Phase dauert mindestens 1 s, damit Bereiche mit 0 Q nicht endlos umschalten lassen. Ist ein Minimum größer als sein Maximum, werden beide vertauscht.\n- Wird EN falsch, wird Q sofort ausgeschaltet und REMAIN ist 0.\n- REMAIN ist die Zeit bis zum nächsten Umschalten bei der letzten Berechnung.",
            },
            {
                "title": "Seed",
                "text": "Ist `seed` gesetzt, startet der Zufallsgenerator des Bausteins von diesem Text aus, sodass nach jedem Start dieselbe Folge gezogen wird. Leer: nach jedem Start eine neue Zufallsfolge.",
            },
        ],
        "example": [
            {
                "text": "ON_MIN = ON_MAX = 10 s und OFF_MIN = OFF_MAX = 5 s (feste Längen statt zufälliger). EN wird bei t = 1 wahr und bei t = 30 falsch.",
                "table": {
                    "head": ["t [s]", "EN", "Q", "REMAIN [s]"],
                    "rows": [
                        ["0", "falsch", "falsch", "0"],
                        ["1", "wahr", "falsch", "5"],
                        ["6", "wahr", "wahr", "10"],
                        ["16", "wahr", "falsch", "5"],
                        ["21", "wahr", "wahr", "10"],
                        ["30", "falsch", "falsch", "0"],
                    ],
                },
            }
        ],
        "start": "Solange EN wahr ist, bleibt die laufende Phase (Q, die Restzeit und die Phasenlänge) erhalten: Nach einem Neustart läuft sie dort weiter, wo sie stehen geblieben ist. Bei EN falsch bleibt nichts erhalten.",
        "see": ["RANDOM", "RANDOM_DELAY"],
    },
    # ------------------------------------------------------------------ Auswahl
    "MOVE": {
        "description": "Übernehmen und Halten (Sample and Hold): kopiert **IN** nach **OUT** und hält den Wert. Im Modus `edge` wird in dem Moment kopiert, in dem **EN** einschaltet, im Modus `level` folgt OUT IN, solange EN wahr ist. Geeignet, um einen Wert bei einem Ereignis zu speichern, z. B. die Raumtemperatur im Moment des Fensteröffnens.",
        "function": [
            {
                "title": "Modi",
                "table": {
                    "head": ["mode", "OUT"],
                    "rows": [
                        [
                            "edge",
                            "übernimmt IN bei jeder steigenden Flanke von EN und hält es bis zur nächsten",
                        ],
                        [
                            "level",
                            "folgt IN, solange EN wahr ist, und hält den letzten Wert, solange EN falsch ist",
                        ],
                    ],
                },
            },
            {
                "title": "Regeln",
                "text": "- Bis zur ersten Übernahme folgt OUT dem Eingang IN, damit ein nachgeschalteter Baustein (z. B. [[SEL]]) gültig bleibt.\n- Modus edge: Der erste gültige Wert von EN nach dem Start ist nur die Referenz, ein Neustart mit bereits wahrem EN kopiert also nichts.\n- Ein ungültiges EN bewirkt nichts (keine Übernahme, Zustand unverändert). Ein ungültiges IN wird nicht übernommen; OUT bleibt auf dem gehaltenen Wert (vor der ersten Übernahme ist es wie IN ungültig).\n- Der gehaltene Wert bleibt über einen Neustart erhalten.",
            },
        ],
        "example": [
            {
                "text": "Dieselben Eingänge in beiden Modi. Im Modus edge wird OUT bei t = 2 und t = 6 gespeichert (steigende Flanken von EN); im Modus level folgt OUT IN, solange EN wahr ist.",
                "table": {
                    "head": ["t", "IN", "EN", "OUT (edge)", "OUT (level)"],
                    "rows": [
                        ["0", "1", "falsch", "1", "1"],
                        ["1", "5", "falsch", "5", "5"],
                        ["2", "5", "wahr", "5", "5"],
                        ["3", "8", "wahr", "5", "8"],
                        ["4", "8", "falsch", "5", "8"],
                        ["5", "9", "falsch", "5", "8"],
                        ["6", "9", "wahr", "9", "9"],
                        ["7", "3", "wahr", "9", "3"],
                        ["8", "3", "falsch", "9", "3"],
                    ],
                },
            }
        ],
        "start": "Der gehaltene Wert bleibt erhalten.",
        "see": ["SEL"],
    },
    "SEL": {
        "description": "Auswahl (Multiplexer): **OUT** ist der Eingang mit der Nummer **K**: K = 0 wählt IN0, K = 1 wählt IN1 und so weiter. Geeignet, um zwischen mehreren Werten umzuschalten, z. B. den Sollwerten verschiedener Betriebsarten.",
        "function": [
            {
                "title": "Auswahl",
                "text": "- K wird auf eine ganze Zahl gerundet (genau .5 geht auf die gerade Zahl: 0,5 ergibt 0, 1,5 ergibt 2, 2,5 ergibt 2) und auf die vorhandenen Eingänge begrenzt: Unter 0 wird IN0 gewählt, über dem letzten Eingang der letzte. Ein K, das keine Zahl ist, wählt IN0.\n- Weitere Eingänge werden im Editor mit `+` hinzugefügt (bis IN7).\n- Um mit einem Binärwert zu wählen, wird er mit [[B2R]] umgewandelt (falsch = 0, wahr = 1).",
            },
            {
                "title": "Ungültige Eingänge",
                "text": "Nur K und der gewählte Eingang müssen gültig sein: Ein ungültiger, nicht gewählter Eingang macht OUT nicht ungültig, ein Rückfallwert bleibt also nutzbar, während ein anderer Zweig noch keinen Wert hat. Ist K oder der gewählte Eingang ungültig, ist OUT ungültig.",
            },
        ],
        "example": [
            {
                "text": "Vier Eingänge, IN0 = 10, IN1 = 20, IN2 = 30, IN3 = 40:",
                "table": {
                    "head": ["K", "gewählter Eingang", "OUT"],
                    "rows": [
                        ["-1", "IN0", "10"],
                        ["0,5", "IN0", "10"],
                        ["1", "IN1", "20"],
                        ["1,5", "IN2", "30"],
                        ["2,5", "IN2", "30"],
                        ["7", "IN3", "40"],
                    ],
                },
            }
        ],
        "see": ["SEL_DATA", "MOVE"],
    },
    "SEL_DATA": {
        "description": "Auswahl für Datenwerte: **OUT** ist der DATA-Eingang mit der Nummer **K** (IN0, IN1, ...). Geeignet z. B. für eine Szene pro Eingang; die Szenen lassen sich als JSON oder YAML direkt in die unverdrahteten Eingänge schreiben.",
        "function": [
            {
                "text": "- K wird wie beim [[SEL]] auf eine ganze Zahl gerundet (genau .5 geht auf die gerade Zahl) und auf die vorhandenen Eingänge begrenzt; ein K, das keine Zahl ist, wählt IN0.\n- Weitere Eingänge werden im Editor mit `+` hinzugefügt (bis IN7).\n- Nur K und der gewählte Eingang müssen gültig sein: Ein ungültiger, nicht gewählter Eingang macht OUT nicht ungültig.",
            }
        ],
        "see": ["SEL"],
    },
}
