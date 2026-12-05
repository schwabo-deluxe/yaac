# ruff: noqa: E501  (text data)
"""Dokumentation der Energie-Ketten-Bausteine (Wallbox-Laden, Verbraucherkette, Preise, Zähler,
Vorhersage) auf Deutsch; Englisch in ``en_energy2``. Format: siehe ``docs``."""

from __future__ import annotations

from typing import Any

#: stündliche Beispielpreise von PRICE_WINDOW (ct/kWh): günstig um 03-04 und 13-14 Uhr, abends teuer
_DAY_PRICES = [
    30,
    25,
    20,
    10,
    12,
    20,
    30,
    35,
    32,
    28,
    26,
    24,
    22,
    15,
    16,
    22,
    28,
    38,
    40,
    36,
    32,
    30,
    28,
    27,
]

DOCS: dict[str, dict[str, Any]] = {
    "POWER_BALANCE": {
        "description": "Die Leistungsbilanz macht aus der Anzeige des Netzzählers das **Budget** für eine Kette von Überschuss-Verbrauchern (Heizstab, Wallbox, Wärmepumpe, ...). Sie rechnet zurück, was die gesteuerten Verbraucher selbst ziehen, damit ihr Schalten die Bilanz nicht ändert, glättet das Ergebnis über ein Zeitfenster und addiert den Netzbezug, den die Verbraucher zusätzlich zum Überschuss nutzen dürfen. Das Budget geht an den ersten [[LOAD_SWITCH]] oder [[EV_CHARGER]] der Kette.",
        "function": [
            {
                "title": "Vorzeichen",
                "text": "- Netzleistung: positiv = Bezug, negativ = Einspeisung (Gesamtleistung des Zählers, z. B. eines Shelly Pro 3EM).\n- Batterieleistung: positiv = Laden, negativ = Entladen.\n- Budgets und Verbraucherleistungen sind immer 0 oder größer, alle Werte in W.\n- Ein Zähler mit umgekehrtem Vorzeichen wird mit der Einstellung `invert` (Netz) oder `bat_invert` (Batterie) umgedreht, nie mit einer negativen Konstante.",
            },
            {
                "title": "Überschuss",
                "text": "RAW ist der Überschuss ohne Glättung:",
                "sub": [
                    {
                        "text": "RAW = Einspeisung + ALREADY + angerechnete Batterie-Ladeleistung - Batterie-Entladeleistung - RESERVE\n\n- Einspeisung ist die negierte Netzleistung (`invert` angewendet).\n- ALREADY ist, was die gesteuerten Verbraucher gerade ziehen (die Summe ihrer P_ON). Es wird zurückgerechnet, damit ein Verbraucher, der einschaltet, nicht den Überschuss verkleinert, aus dem er versorgt wird.\n- Die Batterie-Ladeleistung zählt mit `bat_share` Prozent (0 = die Batterie wird beim Laden ignoriert, 100 = voll als Überschuss gerechnet). Die Entladeleistung wird abgezogen, außer `allow_discharge` ist gesetzt.\n- RESERVE ist freigehaltene Leistung: Sie bleibt Einspeisung oder geht an die Batterie.",
                    }
                ],
            },
            {
                "title": "Glättung",
                "text": "SURPLUS ist der zeitgewichtete gleitende Mittelwert von RAW über die letzten `avg_s` Sekunden. Gemittelt wird die Summe, nicht die Teile: Schaltet ein Verbraucher ein, steigt ALREADY sofort und GRID kurz danach, und der Mittelwert zeigt keinen Einbruch. Das Ergebnis wird auf ein Vielfaches von `round_w` gerundet. Mit `avg_s` 0 wird der Rohwert weitergegeben.\n\nNach einem Start oder nach ungültigem GRID ist das Fenster leer: Der erste Wert gilt sofort, und der Mittelwert wächst bis auf `avg_s`.",
            },
            {
                "title": "Budget und Netzbezug",
                "text": "BUDGET = max(SURPLUS, 0) + erlaubter Bezug. Der erlaubte Bezug ist IMPORT_MAX (0 oder größer), z. B. bei günstigem Strompreis; 0 = nur Überschuss.\n\nSolange das Signal LIMIT (§14a, Kontakt der Steuerbox) aktiv ist, wird der Bezugsanteil auf LIMIT_W begrenzt. Begrenzt wird nur die Netzleistung der gesteuerten Verbraucher, nicht der Haushaltsbedarf.",
            },
            {
                "title": "Merker EXPORT und IMPORT",
                "text": "Beide werden aus der geglätteten Netzleistung abgeleitet. EXPORT geht an, wenn die Einspeisung die Schwelle `thresh_w` erreicht, und aus, wenn sie wieder 0 ist; IMPORT verhält sich ebenso für den Bezug. Beide sind nie gleichzeitig an.",
            },
            {
                "title": "Verdrahtung der Kette",
                "text": "- BUDGET an den Eingang BUDGET des ersten Verbrauchers (Überschuss-Schalter) der Kette; jeder Verbraucher gibt sein REST an den nächsten weiter.\n- Die Summe aller P_ON mit einem verzögerten Draht zurück an ALREADY, oder je Verbraucher ein Zähler.\n- Die Einstellungen kommen von einem Einstellungs-Baustein der Art Leistungsbilanz an CFG; ein an diesem Baustein gesetzter Wert gewinnt.",
            },
        ],
        "timing": [
            {
                "title": "avg_s = 60 s: Die Einspeisung springt auf 1200 W, SURPLUS und BUDGET folgen linear",
                "unit": "s",
                "steps": 75,
                "signals": [
                    {"name": "RAW", "points": [[0, 0], [0, 1200], [75, 1200]], "max": 1200},
                    {"name": "SURPLUS", "points": [[0, 0], [60, 1200], [75, 1200]], "max": 1200},
                ],
                "marks": [{"t": 60, "text": "avg_s"}],
            }
        ],
        "example": [
            {
                "text": "Eingeschwungene Werte mit den Standard-Einstellungen (`avg_s` 60, ALREADY, BAT, RESERVE und IMPORT_MAX 0, sofern nicht anders angegeben):",
                "table": {
                    "head": ["Situation", "GRID [W]", "RAW [W]", "BUDGET [W]"],
                    "rows": [
                        ["Einspeisung von 1500 W", "-1500", "1500", "1500"],
                        [
                            "Ein 1000-W-Verbraucher ist eingeschaltet (ALREADY = 1000)",
                            "-500",
                            "1500",
                            "1500",
                        ],
                        ["Wie zuvor, IMPORT_MAX = 800", "-500", "1500", "2300"],
                        ["Wie zuvor, LIMIT an, LIMIT_W = 300", "-500", "1500", "1800"],
                        ["RESERVE = 200", "-1000", "800", "800"],
                        ["Batterie lädt mit 800 W, `bat_share` 50", "-1000", "1400", "1400"],
                        ["Batterie entlädt mit 800 W", "-1000", "200", "200"],
                        ["Wie zuvor, `allow_discharge` an", "-1000", "1000", "1000"],
                        ["Bezug von 300 W", "300", "-300", "0"],
                    ],
                },
            }
        ],
        "port_notes": {
            "LIMIT_W": "Standard 4200 W = 4,2 kW je Gerät. Mit Energiemanagementsystem (EMS) ist die garantierte Leistung die Summenformel 4,2 kW + (n - 1) x Gleichzeitigkeitsfaktor x 4,2 kW (n = Anzahl der Geräte), nicht 4,2 kW je Gerät.",
        },
        "invalid": "GRID ungültig oder `stale_s` Sekunden unverändert (Standard 300, 0 = nicht geprüft; so wird ein eingefrorener Zählerwert erkannt, und ein Plan, der GRID konstant hält, z. B. ein Testwert, braucht `stale_s` 0): VALID ist falsch, SURPLUS, RAW und BUDGET sind ungültig, EXPORT und IMPORT falsch, und das Mittelungsfenster wird geleert. Die Verbraucher der Kette schalten dann nach ihren Ausschaltverzögerungen ab. BAT, ALREADY, RESERVE und IMPORT_MAX zählen bei ungültigem Wert als 0 und LIMIT_W als 4200 W. Ein verbundenes, aber ungültiges LIMIT zählt mit der Einstellung `invalid_inputs` safe (Vorgabe) als aktiv: Der Bezugsanteil von BUDGET wird auf LIMIT_W begrenzt; mit `ignore` zählt es als nicht aktiv. Ein unverbundenes LIMIT behält seine Konstante (nicht begrenzt); ein verbundener Eingang, der beim Start noch keinen Wert hat, zählt als ungültig.",
        "start": "Nach einem Start ist das Mittelungsfenster leer (siehe Glättung). Der Baustein ist nicht remanent: Es muss nichts wiederhergestellt werden, der erste Zählerwert genügt.",
        "see": ["LOAD_SWITCH", "EV_CHARGER"],
    },
    "LOAD_SWITCH": {
        "description": "Der Verbraucher-Schalter ist ein Glied einer **Prioritätskette**: Er schaltet einen Verbraucher (Heizstab, Pumpe, ...) ein, wenn das Budget seine Leistung deckt, und gibt den Rest des Budgets an den nächsten, niedriger priorisierten Verbraucher weiter. Die Reihenfolge der Kette ist die Priorität: Ein höherer Verbraucher, der die Leistung braucht, nimmt sie, die niedrigeren schalten nach ihren Verzögerungen ab.",
        "function": [
            {
                "title": "Budget und Prioritätskette",
                "text": "- BUDGET ist die verfügbare Leistung für diesen und alle niedrigeren Verbraucher, von der [[POWER_BALANCE]] oder vom REST des Verbrauchers davor.\n- REST = BUDGET - P_ON geht an BUDGET des nächsten Verbrauchers. REST kann negativ sein.\n- BUDGET enthält, was die Kette gerade zieht (die [[POWER_BALANCE]] rechnet es über ALREADY zurück), ein laufender Verbraucher schaltet sich also nicht selbst ab.\n- Die P_ON aller Verbraucher summieren und an ALREADY der Leistungsbilanz führen.",
            },
            {
                "title": "Einschalten",
                "text": "Der Verbraucher schaltet ein, wenn alles Folgende gilt:\n\n- BUDGET deckt P (BUDGET >= P) `on_delay_s` lang ohne Unterbrechung; ein Einbruch des Budgets startet die Verzögerung neu.\n- Seit dem letzten Ausschalten ist die Mindestauszeit `min_off_s` vergangen.\n- EN ist wahr.\n\nSolange der Verbraucher auf die Verzögerung oder die Mindestauszeit wartet, ist REST = BUDGET - P: Der Verbraucher reserviert seine Leistung, die niedrigeren nehmen sie nicht.",
            },
            {
                "title": "Ausschalten",
                "text": "Der Verbraucher ist zu knapp, wenn BUDGET um mehr als `hyst_w` unter P liegt. Er schaltet aus, wenn er `off_delay_s` lang ohne Unterbrechung zu knapp war und mindestens `min_on_s` gelaufen ist. Innerhalb des Bandes `hyst_w` bleibt er an. Dann ist P_ON 0 und REST = BUDGET.",
            },
            {
                "title": "Eingänge EN, FORCE und LIMIT",
                "table": {
                    "head": ["Eingang", "Wirkung"],
                    "rows": [
                        [
                            "EN falsch",
                            "Der Verbraucher schaltet sofort aus (Thermostat, Speicher voll, Zeitfenster). Die Verzögerungen werden zurückgesetzt.",
                        ],
                        [
                            "FORCE wahr",
                            "Der Verbraucher schaltet unabhängig vom Budget ein (günstiger Preis, Hand, Komfort), ohne Einschaltverzögerung, aber erst nach der Mindestauszeit `min_off_s`. Solange FORCE wahr ist, ist er nie zu knapp; REST und P_ON zeigen weiter die Nennleistung P.",
                        ],
                        [
                            "LIMIT wahr (§14a)",
                            "Der Verbraucher darf höchstens max(BUDGET, LIMIT_W) ziehen, auch mit FORCE: Ein Verbraucher über dieser Grenze schaltet sofort aus, ohne Verzögerungen und Mindestzeiten, und FORCE schaltet ihn nicht ein.",
                        ],
                    ],
                },
            },
            {
                "title": "Gemessene Leistung",
                "text": 'Mit der Einstellung `measured` zählt im Ein-Zustand die gemessene Leistung P_ACT statt P für REST, P_ON und die Prüfung auf Knappheit. P_ACT unverbunden (-1) oder negativ heißt "nicht gemessen": P zählt. Die Entscheidung zum Einschalten nutzt immer die Nennleistung P.',
            },
            {
                "title": "Einstellungen",
                "text": "Die Einstellungen kommen von einem Einstellungs-Baustein der Art Verbraucher an CFG (einer für die ganze Kette); ein an diesem Baustein gesetzter Wert gewinnt.",
                "table": {
                    "head": ["Einstellung", "Standard", "Bedeutung"],
                    "rows": [
                        [
                            "`on_delay_s`",
                            "60 s",
                            "Zeit, die das Budget P decken muss, bevor der Verbraucher einschaltet",
                        ],
                        [
                            "`off_delay_s`",
                            "60 s",
                            "Zeit, die das Budget zu knapp sein muss, bevor der Verbraucher ausschaltet",
                        ],
                        ["`min_on_s`", "300 s", "Mindesteinzeit"],
                        ["`min_off_s`", "300 s", "Mindestauszeit"],
                        [
                            "`hyst_w`",
                            "100 W",
                            "Knappheit, die toleriert wird, bevor der Verbraucher als zu knapp gilt",
                        ],
                        [
                            "`measured`",
                            "aus",
                            "P_ACT für REST und P_ON nutzen, solange der Verbraucher an ist",
                        ],
                    ],
                },
            },
        ],
        "timing": [
            {
                "title": "P = 1000 W, on_delay_s = off_delay_s = 10 s, min_on_s = min_off_s = 60 s, hyst_w = 100 W",
                "unit": "s",
                "signals": [
                    {
                        "name": "BUDGET",
                        "points": [
                            [0, 1500],
                            [30, 1500],
                            [30, 800],
                            [80, 800],
                            [80, 1500],
                            [150, 1500],
                        ],
                        "max": 1500,
                    },
                    {"name": "Q", "wave": "0" * 10 + "1" * 60 + "0" * 60 + "1" * 20},
                ],
                "marks": [
                    {"t": 10, "text": "on_delay_s"},
                    {"t": 70, "text": "min_on_s"},
                    {"t": 130, "text": "min_off_s"},
                ],
            }
        ],
        "example": [
            {
                "text": "Verbraucher mit P = 1000 W, Standard-Einstellungen. BUDGET ist ab t = 0 gleich 1500 W; unmittelbar nach dem Einschalten bei t = 61 s fällt es auf 850 W (150 W zu knapp, mehr als `hyst_w`). Die Tabelle zeigt das BUDGET zum Zeitpunkt der Ablesung:",
                "table": {
                    "head": ["t [s]", "BUDGET [W]", "Q", "REST [W]", "P_ON [W]"],
                    "rows": [
                        ["0", "1500", "falsch", "500", "0"],
                        ["30", "1500", "falsch", "500", "0"],
                        ["61", "1500", "wahr", "500", "1000"],
                        ["121", "850", "wahr", "-150", "1000"],
                        ["321", "850", "wahr", "-150", "1000"],
                        ["362", "850", "falsch", "850", "0"],
                    ],
                },
            },
            {
                "text": "Bei t = 121 s ist die Ausschaltverzögerung abgelaufen, aber der Verbraucher schaltet erst nach der Mindesteinzeit `min_on_s` aus (300 s nach dem Einschalten). Während des Wartens auf das Einschalten (t = 0 bis 60) ist REST schon 500 W: Der Verbraucher behält seine 1000 W vor den niedrigeren.",
            },
        ],
        "port_notes": {
            "REST": "BUDGET - P_ON. Während der Verbraucher auf das Einschalten wartet (Einschaltverzögerung, Mindestauszeit) BUDGET - P: Er reserviert seine Leistung, niedrigere nehmen sie nicht. Kann negativ sein; ungültig, wenn BUDGET ungültig ist.",
        },
        "invalid": 'Ein ungültiges BUDGET zählt als 0 W: Ein eingeschalteter Verbraucher schaltet nach seinen Verzögerungen ab, und REST ist ungültig; ein fehlender Wert schaltet nie einen Verbraucher ein. Mit `invalid_inputs` safe (Vorgabe) schaltet ein verbundenes, ungültiges P den Verbraucher nie ein (es zählt nicht als 0 W), und ein laufender Verbraucher behält sein letztes gültiges P, damit er wegen eines verlorenen Messwerts weder flattert noch abschaltet; mit `ignore` zählt ein ungültiges P als 0 W. Ein ungültiges P_ACT heißt "nicht gemessen", FORCE zählt als falsch und LIMIT_W als 4200 W. Mit `invalid_inputs` safe (Vorgabe) zählt ein ungültiges LIMIT als aktiv (der Verbraucher wird auf max(BUDGET, LIMIT_W) begrenzt) und ein ungültiges EN als aus (der Verbraucher schaltet sofort ab); mit `ignore` zählt LIMIT als nicht aktiv und EN als ein. Ein unverbundenes LIMIT oder EN behält seine Konstante (nicht begrenzt, freigegeben); ein verbundener Eingang, der beim Start noch keinen Wert hat, zählt als ungültig.',
        "start": "Der Zustand (ein/aus, laufende Verzögerungen, Zeit im Zustand) bleibt erhalten. Nach einem ersten Start gelten die Mindestzeiten als erfüllt, der Verbraucher darf also schalten, sobald die Einschaltverzögerung abgelaufen ist.",
        "see": ["POWER_BALANCE", "EV_CHARGER"],
    },
    "EV_CHARGER": {
        "description": "Der Wallbox-Baustein steuert eine Wallbox als Glied der Verbraucherkette: Er setzt den Ladestrom (AMPS, je Phase) und schaltet je nach dem BUDGET aus der Kette zwischen 1 und 3 Phasen. Fünf Modi decken Laden nur mit PV, eine garantierte Mindestleistung, Schnellladen und Laden nach Plan ab. Wie der [[LOAD_SWITCH]] gibt er den Rest des Budgets weiter (REST = BUDGET - P_ON).",
        "function": [
            {
                "title": "Modi",
                "text": "MODE wird auf eine ganze Zahl gerundet; ein ungültiges MODE oder eine Zahl außerhalb von 0 bis 4 stoppt das Laden wie Modus 0.",
                "table": {
                    "head": ["MODE", "Name", "Gewünschte Ladeleistung"],
                    "rows": [
                        ["0", "aus", "Keine: Das Laden stoppt (STATE off)."],
                        ["1", "nur PV", "BUDGET."],
                        [
                            "2",
                            "Min + PV",
                            "BUDGET, mindestens aber die Mindestleistung (`amps_min` einphasig oder auf der festen Phasenzahl).",
                        ],
                        ["3", "schnell", "Höchstleistung (`amps_max` auf allen erlaubten Phasen)."],
                        [
                            "4",
                            "geplant",
                            "Höchstleistung, solange PLAN wahr ist (Planer oder Preisfenster), sonst wie Modus 1.",
                        ],
                    ],
                },
            },
            {
                "title": "Start und Stopp",
                "text": "Die Mindestleistung ist `amps_min` auf einer Phase (bei fester Phasenzahl auf dieser Phasenzahl), multipliziert mit der Spannung `volt`.",
                "sub": [
                    {
                        "title": "Start",
                        "text": "- Die gewünschte Leistung erreicht die Mindestleistung `on_delay_s` lang ohne Unterbrechung. Modus 2, 3 und ein aktiver Plan (Modus 4 mit PLAN) starten sofort, ohne Verzögerung.\n- Seit dem letzten Stopp sind mindestens `min_off_min` Minuten vergangen.\n- Beim Warten ist STATE wait_surplus und REST = BUDGET - Mindestleistung: Die Wallbox reserviert ihre Mindestleistung vor den niedrigeren Verbrauchern.\n- Mit Phasen `auto` startet die Wallbox dreiphasig, wenn die gewünschte Leistung die Mindestleistung von 3 Phasen erreicht, sonst einphasig.",
                    },
                    {
                        "title": "Stopp",
                        "text": "- Die gewünschte Leistung liegt `off_delay_s` lang ohne Unterbrechung um mehr als `hyst_w` unter der Mindestleistung, und die Wallbox ist mindestens `min_on_min` Minuten gelaufen. STATE wird wait_surplus.\n- Sofort, ohne Verzögerungen und Mindestzeiten: CONNECTED falsch (STATE no_car), EN falsch oder MODE 0 (STATE off), SOC >= SOC_MAX (STATE full).",
                    },
                ],
            },
            {
                "title": "Ladestrom",
                "text": "Aus der gewünschten Leistung ergibt sich der Strom: gewünschte Leistung / (Phasen x `volt`), abgerundet auf ein Vielfaches von `amps_step` und begrenzt auf `amps_min` bis `amps_max`. P_SET = AMPS x `volt` x PHASES.\n\nDer Strom ändert sich höchstens alle `amps_hold_s` Sekunden. Eine Absenkung bei LIMIT (§14a) oder nachdem das Auto mehr als die gelernten Phasen genommen hat, gilt sofort, ebenso der Strom der neuen Phasen nach einem Phasenwechsel.",
            },
            {
                "title": "Phasenumschaltung (`phases` auto)",
                "text": "Bei `phases` 1 oder 3 ist die Phasenzahl fest und es wird nichts umgeschaltet. Mit `auto` schaltet die Wallbox höchstens alle `phase_hold_min` Minuten zwischen 1 und 3 Phasen um:",
                "table": {
                    "head": ["Wechsel", "Bedingung", "Dauer"],
                    "rows": [
                        [
                            "1 auf 3 Phasen",
                            "Gewünschte Leistung >= Mindestleistung von 3 Phasen + `hyst_w`",
                            "`phase_up_s`",
                        ],
                        [
                            "3 auf 1 Phase",
                            "Gewünschte Leistung < Mindestleistung von 3 Phasen",
                            "`phase_down_s`",
                        ],
                    ],
                },
                "sub": [
                    {
                        "title": "Phasenpause",
                        "text": "Ein Wechsel unterbricht das Laden: ENABLE ist falsch und STATE phase_switch, `phase_pause_s` vor und `phase_pause_s` nach dem Erscheinen der neuen PHASES (insgesamt 2 x `phase_pause_s`; 0 = sofort umschalten). Während der Pause ist REST = BUDGET - Mindestleistung der neuen Phasen, die niedrigeren Verbraucher nehmen sie also nicht. Der Strom der neuen Phasen gilt sofort, wenn das Laden weitergeht.",
                    }
                ],
            },
            {
                "title": "§14a-Begrenzung (LIMIT)",
                "text": "LIMIT begrenzt jeden Modus auf max(BUDGET, LIMIT_W). Solange LIMIT an ist, gilt jede Absenkung sofort. Liegt die Mindestleistung der genutzten Phasen über der Grenze, handelt die Wallbox sofort, ohne Verzögerungen und Mindestzeiten:\n\n- Phasen `auto` dreiphasig und die Mindestleistung von 1 Phase passt: Sie schaltet auf 1 Phase zurück (mit der Phasenpause);\n- sonst pausiert sie (STATE limit).\n\nSolange das Laden durch LIMIT begrenzt ist, ist STATE limit.",
            },
            {
                "title": "Gemessene Leistung (`measured`)",
                "text": 'P_ACT ist die gemessene Ladeleistung; negativ oder unverbunden heißt "nicht gemessen". Mit der Einstellung `measured` zählt P_ACT für P_ON und REST, und der Baustein lernt, wie viele Phasen das Auto wirklich nutzt:',
                "table": {
                    "head": ["Regel", "Bedeutung"],
                    "rows": [
                        [
                            "Lernen",
                            "Das Verhältnis P_ACT / (AMPS x `volt`) muss nahe an einer ganzen Phasenzahl liegen (Toleranz 0,2); nur P_ACT über 100 W zählt. So wird ein einphasiges Auto an einer dreiphasigen Wallbox erkannt.",
                        ],
                        [
                            "Eingeschwungene Messung",
                            "Die Phasen werden nur aus einer eingeschwungenen Messung gelernt: frühestens `amps_hold_s` (und 20 s) nach der letzten Änderung von Freigabe, Strom oder Phasen, und wenn sich P_ACT seit dem letzten Wert um weniger als 5 % (mindestens 50 W) bewegt hat. Ein noch hochlaufendes Auto gilt nicht als weniger Phasen.",
                        ],
                        [
                            "Zurücksetzen",
                            "Nimmt das Auto mehr als die gelernten Phasen, werden sie sofort zurückgesetzt, und der Strom wird sofort gesenkt.",
                        ],
                        [
                            "Wirkung",
                            "Der Strom wird für die gelernten Phasen berechnet. In der Auswertung, die weniger Phasen gelernt hat, wird der Strom nie erhöht, erst in der nächsten. Die §14a-Prüfung nutzt die gelernten Phasen.",
                        ],
                        [
                            "Auto voll",
                            "P_ACT liegt 10 Minuten unter 100 W, während die Wallbox freigegeben ist: Das Auto gilt als voll (STATE full), P_ON ist 0 und das Budget wird frei. Es endet, sobald P_ACT wieder 100 W oder mehr beträgt.",
                        ],
                    ],
                },
            },
            {
                "title": "Ausgänge",
                "text": "- ENABLE: Laden erlaubt (Schalter der Wallbox). AMPS: Strom-Sollwert je Phase. PHASES: 1 oder 3. P_SET: Leistung des Sollwerts.\n- P_ON: Leistung laut Steuerung: P_ACT mit `measured`, sonst P_SET; 0, solange nicht geladen wird oder das Auto voll ist.\n- REST = BUDGET - P_ON. Schnellladen macht es negativ, die niedrigeren Verbraucher werfen ab. Beim Warten auf den Start ist es BUDGET - Mindestleistung, bei einem Phasenwechsel BUDGET - Mindestleistung der neuen Phasen.\n- CHARGING: Es fließt Leistung (P_ACT > 100 W; ohne P_ACT: ENABLE).\n- E: Energie des Ladevorgangs in kWh (P_ACT, oder P_SET, wenn P_ACT nicht gemessen wird, integriert), Rücksetzen beim Einstecken (CONNECTED steigt).",
                "sub": [
                    {
                        "title": "STATE",
                        "table": {
                            "head": ["STATE", "Bedeutung"],
                            "rows": [
                                ["off", "EN falsch oder MODE 0 (oder ungültig): Laden gestoppt."],
                                ["no_car", "CONNECTED falsch: kein Auto eingesteckt."],
                                [
                                    "wait_surplus",
                                    "Die Wallbox wartet auf genug Leistung (Start) oder hat gestoppt, weil die Leistung zu knapp war.",
                                ],
                                ["charging", "Laden mit dem Sollwert AMPS und PHASES."],
                                [
                                    "phase_switch",
                                    "Phasenpause: Laden unterbrochen, während die Phasen umgeschaltet werden.",
                                ],
                                [
                                    "full",
                                    "SOC >= SOC_MAX, oder das Auto nimmt 10 Minuten weniger als 100 W.",
                                ],
                                [
                                    "limit",
                                    "§14a: Das Laden ist durch LIMIT begrenzt oder pausiert, weil die Mindestleistung über der Grenze liegt.",
                                ],
                                [
                                    "limit_invalid",
                                    "Wie limit, aber das verbundene LIMIT ist ungültig (`invalid_inputs` safe).",
                                ],
                                [
                                    "en_invalid",
                                    "Das verbundene EN ist ungültig (`invalid_inputs` safe): Laden gestoppt.",
                                ],
                            ],
                        },
                    }
                ],
            },
            {
                "title": "Einstellungen",
                "text": "Die Einstellungen kommen von einem Einstellungs-Baustein der Art Wallbox (EV charger) an CFG; ein an diesem Baustein gesetzter Wert gewinnt.",
                "table": {
                    "head": ["Einstellung", "Standard", "Bedeutung"],
                    "rows": [
                        [
                            "`amps_min`, `amps_max`",
                            "6 A, 16 A",
                            "Kleinster und größter Strom je Phase",
                        ],
                        ["`amps_step`", "1 A", "Schrittweite des Stroms"],
                        [
                            "`amps_hold_s`",
                            "30 s",
                            "Kürzeste Zeit zwischen zwei Änderungen des Stroms",
                        ],
                        ["`volt`", "230 V", "Spannung je Phase"],
                        ["`phases`", "auto", "1, 3 oder auto (Umschalten zwischen 1 und 3 Phasen)"],
                        [
                            "`phase_up_s`, `phase_down_s`",
                            "300 s, 180 s",
                            "Dauer der Bedingung für 1 auf 3 und 3 auf 1 Phasen",
                        ],
                        [
                            "`phase_hold_min`",
                            "15 min",
                            "Kürzeste Zeit zwischen zwei Phasenwechseln",
                        ],
                        ["`phase_pause_s`", "30 s", "Ladepause vor und nach den neuen PHASES"],
                        [
                            "`on_delay_s`, `off_delay_s`",
                            "120 s, 300 s",
                            "Verzögerung für Start und Stopp",
                        ],
                        [
                            "`min_on_min`, `min_off_min`",
                            "10 min, 5 min",
                            "Mindestein- und Mindestauszeit",
                        ],
                        ["`hyst_w`", "200 W", "Tolerierte Leistungsknappheit"],
                        ["`measured`", "an", "P_ACT nutzen (und die Phasen des Autos lernen)"],
                    ],
                },
            },
        ],
        "timing": [
            {
                "title": "Laden einphasig, bei t = 0 steigt das Budget auf 5000 W: Strom hoch, dann Phasenwechsel",
                "unit": "s",
                "signals": [
                    {"name": "ENABLE", "wave": "1" * 301 + "0" * 60 + "1" * 39},
                    {"name": "PHASES", "points": [[0, 1], [331, 1], [331, 3], [400, 3]], "max": 3},
                    {"name": "AMPS", "points": [[0, 16], [361, 16], [361, 7], [400, 7]], "max": 16},
                ],
                "marks": [
                    {"t": 301, "text": "phase_up_s"},
                    {"t": 331, "text": "PHASES"},
                    {"t": 361, "text": "phase_pause_s"},
                ],
            }
        ],
        "example": [
            {
                "text": "Standard-Einstellungen (6 A bis 16 A, 230 V, Phasen auto), MODE und BUDGET konstant ab Start des Bausteins:",
                "table": {
                    "head": [
                        "MODE",
                        "BUDGET [W]",
                        "Nach",
                        "PHASES",
                        "AMPS [A]",
                        "P_SET [W]",
                        "REST [W]",
                    ],
                    "rows": [
                        ["1", "2000", "0 s: wait_surplus", "1", "8", "0", "620"],
                        ["1", "2000", "120 s: charging", "1", "8", "1840", "160"],
                        ["1", "6000", "120 s: charging", "3", "8", "5520", "480"],
                        ["2", "0", "sofort", "1", "6", "1380", "-1380"],
                        ["3", "0", "sofort", "3", "16", "11040", "-11040"],
                    ],
                },
            }
        ],
        "port_notes": {
            "STATE": "off, no_car, wait_surplus, charging, phase_switch, full, limit (siehe Tabelle STATE).",
        },
        "invalid": 'Ein ungültiges BUDGET zählt als 0 W, und REST ist ungültig. Ein ungültiges MODE zählt als 0 (aus), CONNECTED als wahr, PLAN als falsch, LIMIT_W als 4200 W, SOC_MAX als 100 %. Ein ungültiges oder negatives P_ACT heißt "nicht gemessen"; ein ungültiges SOC wird ignoriert. Mit `invalid_inputs` safe (Vorgabe) zählt ein ungültiges LIMIT als aktiv (Laden auf max(BUDGET, LIMIT_W) begrenzt, STATE limit_invalid) und ein ungültiges EN als aus (Laden stoppt, STATE en_invalid; bei MODE 0 oder ungültigem MODE bleibt STATE off); mit `ignore` zählt LIMIT als nicht aktiv und EN als ein. Ein unverbundenes LIMIT oder EN behält seine Konstante (nicht begrenzt, freigegeben); ein verbundener Eingang, der beim Start noch keinen Wert hat, zählt als ungültig.',
        "start": "Der Zustand bleibt erhalten: ein/aus, Phasen, Strom, gelernte Phasen, laufende Verzögerungen und die Energie E des Ladevorgangs. Nach einem ersten Start gelten die Mindestzeiten als erfüllt.",
        "see": ["LOAD_SWITCH", "POWER_BALANCE", "EV_PLAN"],
    },
    "EV_PLAN": {
        "description": "Der Planer plant das Laden eines Autos über die Preis- und PV-Prognose: Er wählt die günstigsten Stufen, die das Auto bis zur Abfahrt auf TARGET bringen. Sein Ausgang ACTIVE (jetzt ist Netzladen geplant) treibt Modus 4 des [[EV_CHARGER]] (Eingang PLAN), und USED gibt die geplante Leistung an nachrangige Planer weiter.",
        "function": [
            {
                "title": "Energiebedarf",
                "text": "NEED ist die noch zu ladende Energie ab Netzanschluss, berechnet nach `target_kind`:",
                "table": {
                    "head": ["`target_kind`", "TARGET", "Bedarf"],
                    "rows": [
                        [
                            "soc",
                            "Ladestand in % (höchstens 100)",
                            "(TARGET - SOC) % x `capacity_kwh` / `efficiency`; SOC -1 = unbekannt: kein Plan, VALID falsch",
                        ],
                        [
                            "kwh",
                            "Energie in kWh",
                            "TARGET - E (Energie dieses Ladevorgangs, aus EV_CHARGER.E)",
                        ],
                    ],
                },
            },
            {
                "title": "Stufen und Kosten",
                "text": "Der Plan wählt die günstigsten Stufen: 15 Minuten für die nächsten 8 Stunden, danach stündlich bis 36 Stunden. Jede Stufe kostet, was ihre Mehrleistung auf dem Kontobuch des Hauses kostet, in dieser Reihenfolge:\n\n1. Überschuss über der Einspeisegrenze (gratis);\n2. Überschuss (die entgangene Einspeisevergütung FEED_IN);\n3. Netzstrom (der Preis aus PRICES).\n\nGrenzen und Regeln:\n\n- Höchstens `p_plan_w` je Stufe (leer = `amps_max` dreiphasig, mit `phases` 1 einphasig) und höchstens LIMIT_W Netzbezug (die §14a-Mindestleistung aus GRID ist eine Untergrenze von LIMIT_W).\n- Stufen unter der Mindestleistung (`amps_min`) werden angehoben oder gestrichen.\n- Jeder Start kostet `start_ct`, zusammenhängende Stufen werden also bevorzugt.\n- Mit `pv_first` aus wird die PV-Prognose ignoriert.\n- Bei Nulleinspeisung bei negativen Börsenpreisen (GRID) bringt die Einspeisung in Stufen, in denen SPOT_SERIES unter 0 liegt, nichts.",
            },
            {
                "title": "Abfahrt",
                "text": "DEPART ist eine Uhrzeit in Stunden (7.5 = 07:30), gemeint ist die nächste nach jetzt. Der Plan muss bis zur Abfahrt minus `reserve_min` fertig sein; liegt dieser Zeitpunkt schon in der Vergangenheit, gilt die Abfahrt selbst. DEPART -1 heißt keine Abfahrt: nur Überschuss. Reicht die Zeit nicht, lädt der Planer alles Mögliche, OK ist falsch und WHY too_late.",
            },
            {
                "title": "Neu planen",
                "text": "Der Plan wird neu berechnet:\n\n- bei jedem Stufenwechsel;\n- wenn sich ein Eingang, eine Einstellung, TAKEN oder die PV-Prognose ändert;\n- wenn der Bedarf mehr als 0,5 kWh oder 10 % vom geplanten Verlauf abweicht.\n\nWährend ein neuer Plan berechnet wird, ist WHY wait.",
            },
            {
                "title": "Ausgänge",
                "text": '- ACTIVE: In der aktuellen Stufe ist Netzladen geplant (an EV_CHARGER.PLAN, Modus 4). P_SET: geplante Leistung der aktuellen Stufe.\n- FINISH: Ende des letzten geplanten Ladens als Uhrzeit in Stunden (nicht nach der Abfahrt); -1 = keins.\n- COST: Kosten des Plans in Euro, Starts eingerechnet.\n- USED: TAKEN + die geplante Leistung als Reihe in W für nachrangige Planer; sie hat außerdem die Liste `hold` mit 15-Minuten-Merkern 1/0 für "das Auto lädt aus dem Netz" (eine Batterie darunter entlädt dann nicht).\n- OK: Der Bedarf passt bis zur Abfahrt.',
                "sub": [
                    {
                        "title": "PLAN",
                        "table": {
                            "head": ["Schlüssel", "Bedeutung"],
                            "rows": [
                                ["t0", "Beginn der ersten Stufe (Sekunden)"],
                                [
                                    "n, step",
                                    "Anzahl und Länge der Stufen: n = [15-Minuten-Stufen, Stunden-Stufen], step = [900, 3600]",
                                ],
                                ["now", "Zeitpunkt der Berechnung"],
                                ["p, g", "Geplante Leistung und ihr Netzanteil je Stufe (W)"],
                                ["need, depart", "Energiebedarf (kWh) und Abfahrt (Zeit)"],
                                [
                                    "cost, starts",
                                    "Kosten in ct (Starts eingerechnet) und Anzahl der Ladestarts",
                                ],
                                ["why", "Wie WHY"],
                                [
                                    "assumed",
                                    "Annahmen bei fehlenden Daten: flat_price (keine Preise: 30 ct/kWh), prices_repeated (Preise des Vortags wiederholt), no_pv (keine PV-Prognose), no_data (weder Preise noch PV: der Plan bleibt neutral)",
                                ],
                            ],
                        },
                    },
                    {
                        "title": "WHY",
                        "table": {
                            "head": ["WHY", "Bedeutung"],
                            "rows": [
                                ["plan", "Ein Plan liegt vor und passt bis zur Abfahrt."],
                                [
                                    "too_late",
                                    "Die Zeit reicht nicht: Alles Mögliche ist geplant, OK ist falsch.",
                                ],
                                ["done", "Es ist nichts mehr zu laden (Bedarf 0)."],
                                [
                                    "surplus_only",
                                    "Keine Abfahrt (DEPART -1): Es wird nur PV-Überschuss genutzt.",
                                ],
                                ["no_car", "CONNECTED falsch: kein Plan."],
                                [
                                    "no_soc",
                                    "Ladestand unbekannt bei einem soc-Ziel: kein Plan, VALID falsch.",
                                ],
                                ["off", "EN falsch: kein Plan."],
                                ["wait", "Ein neuer Plan wird berechnet."],
                            ],
                        },
                    },
                ],
            },
            {
                "title": "Einstellungen",
                "text": "Die Einstellungen kommen von einem Einstellungs-Baustein der Art Wallbox (EV charger) an CFG; ein an diesem Baustein gesetzter Wert gewinnt. Der Planer nutzt die Ladeeinstellungen der Wallbox zusammen mit:",
                "table": {
                    "head": ["Einstellung", "Standard", "Bedeutung"],
                    "rows": [
                        [
                            "`target_kind`",
                            "soc",
                            "TARGET ist ein Ladestand (soc) oder eine Energie (kwh)",
                        ],
                        [
                            "`capacity_kwh`, `efficiency`",
                            "60 kWh, 0,9",
                            "Batteriekapazität und Ladewirkungsgrad des Autos",
                        ],
                        [
                            "`p_plan_w`",
                            "leer",
                            "Höchste geplante Leistung (leer = `amps_max` dreiphasig)",
                        ],
                        ["`start_ct`", "3 ct", "Kosten eines Starts"],
                        ["`reserve_min`", "30 min", "Der Plan ist so lange vor der Abfahrt fertig"],
                        ["`pv_first`", "an", "PV-Prognose nutzen"],
                    ],
                },
            },
        ],
        "example": [
            {
                "text": "Preis 30 ct/kWh den ganzen Tag, 10 ct/kWh von 02:00 bis 04:00. SOC 50 %, TARGET 80 %, `capacity_kwh` 60, `efficiency` 0,9, DEPART 7.0, Wallbox 3 x 16 A (11040 W), keine PV-Prognose:",
                "table": {
                    "head": ["Ausgang", "Wert", "Erklärung"],
                    "rows": [
                        ["NEED", "20.0 kWh", "30 % x 60 kWh / 0,9"],
                        ["WHY, OK", "plan, wahr", "Der Bedarf passt bis zur Abfahrt"],
                        [
                            "PLAN p",
                            "11040 W von 02:00 bis 03:45, dann 2720 W",
                            "Sieben Stufen mit voller Leistung, die letzte nur für den Rest",
                        ],
                        ["FINISH", "4.0", "Die letzte Stufe endet um 04:00"],
                        ["COST", "2.03", "20 kWh x 10 ct + 3 ct für den Start = 203 ct"],
                        ["ACTIVE", "wahr ab 02:00", "Netzladen in diesen Stufen"],
                    ],
                },
            }
        ],
        "port_notes": {
            "SPOT_SERIES": "Börsenpreisreihe (PRICES.SPOT_SERIES, ct/kWh). Bei Nulleinspeisung bei negativen Preisen (siehe GRID) bringt die Einspeisung in Stufen unter 0 nichts. Fehlt sie, ohne Wirkung.",
            "GRID": "Netzregeln (Einstellungsblock der Art Netzanschluss): §14a-Mindestleistung als Untergrenze von LIMIT_W, Einspeisegrenze und Nulleinspeisung bei negativem Börsenpreis. Unverbunden = keine.",
        },
        "invalid": "Ein ungültiges EN oder CONNECTED zählt als wahr. Ohne brauchbare Preise wird ein flacher Preis von 30 ct/kWh angenommen (flat_price). Ein ungültiges oder negatives DEPART heißt keine Abfahrt, ein ungültiges SOC (oder -1) unbekannt, ein ungültiges E zählt als 0, TARGET als 80, LOAD als 400 W, FEED_IN als 8 ct/kWh. LIMIT_W ungültig oder negativ = keine Grenze.",
        "start": "Der Plan bleibt nicht erhalten; er wird gleich nach einem Start neu berechnet (WHY ist wait, bis er fertig ist).",
        "see": ["EV_CHARGER", "PRICES", "FORECAST"],
    },
    "PRICES": {
        "description": "Der Baustein liest die dynamischen Strompreise von heute und morgen von einem Preissensor (Tibber, Nord Pool, EPEX Spot, ENTSO-E, aWATTar, Octopus ...) und liefert sie als eine kompakte Reihe in ct/kWh zusammen mit dem aktuellen Preis und den Tagesstatistiken. Die Preisreihen gehen weiter an [[PRICE_WINDOW]], [[EV_PLAN]] und andere Planer.",
        "function": [
            {
                "title": "Die Reihe",
                "text": "SERIES ist ein DATA-Wert `{t0, step, v}`: `t0` ist die lokale Mitternacht von heute, `step` die Länge eines Abschnitts in Sekunden (900, 1800 oder 3600 für viertelstündliche, halbstündliche oder stündliche Preise) und `v` die Liste aller Gesamtpreise in ct/kWh (null = unbekannt). Die Reihe umfasst höchstens vier Tage. SPOT_SERIES hat dieselbe Form mit dem Börsenpreis allein (ohne Aufschläge und MwSt.) und geht an den Eingang SPOT_SERIES der Planer.",
            },
            {
                "title": "Preisberechnung",
                "text": "Gesamtpreis (NOW, SERIES) = (Spot + `adder` + `adder_program`) x (1 + `vat_pct` / 100). SPOT, SPOT_SERIES und NEGATIVE nutzen nur den Börsenpreis.\n\n- `factor` rechnet den Rohwert des Sensors in ct/kWh um. Leer = aus der Einheit: /MWh x 0,1, EUR/kWh x 100, ct/kWh x 1.\n- `adder` wird vor der MwSt. addiert (Netzentgelt, Umlagen) in ct/kWh.\n- `adder_program` ist ein zeitabhängiger Aufschlag in SCHEDULE-Syntax, z. B. `Mo-So 17:00=5; Mo-So 21:00=0` (ct/kWh).\n- `vat_pct` ist die MwSt. auf Preis und Aufschläge.\n\nBeispiel: Spot 10 ct/kWh, `adder` 15, `vat_pct` 19: (10 + 15) x 1,19 = 29,75 ct/kWh.",
            },
            {
                "title": "Quellen (`source`)",
                "table": {
                    "head": ["`source`", "Liest aus"],
                    "rows": [
                        [
                            "auto",
                            "Ein Tibber- oder Nord-Pool-Sensor (Core) über die Aktion seiner Integration (Nord Pool in 15-Minuten-Auflösung), jeder andere Sensor aus seinen Attributen.",
                        ],
                        [
                            "attribute",
                            "Dem oder den Attributen aus `attribute`, durch Kommas getrennt (heute, morgen); leer = die bekannten Namen data, prices_today / prices_tomorrow, raw_today / raw_tomorrow, today / tomorrow, forecast, rates.",
                        ],
                        ["tibber", "Der Tibber-Aktion."],
                        ["nordpool", "Der Nord-Pool-Aktion."],
                    ],
                },
                "sub": [
                    {
                        "text": "`select` wählt das Tibber-Zuhause oder das Nord-Pool-Gebiet (z. B. DE-LU); leer = das erste. Nur die Formate von Tibber und Nord Pool (Core) sind am Home-Assistant-Code geprüft; andere Attributformate werden generisch gelesen.",
                    }
                ],
            },
            {
                "title": "Abruf",
                "text": "Die Preise werden alle `refresh_min` Minuten zur vollen Uhrzeit abgerufen (15 = :00, :15, :30, :45). Ein fehlgeschlagener Abruf behält die Reihe. Der Baustein liest den aktuellen Abschnitt nach der Uhrzeit und rückt an jeder Abschnittsgrenze weiter.\n\nIm Backtest ist der aufgezeichnete Sensorzustand die Reihe, morgen ab 13:00 bekannt (Nord-Pool- und Tibber-Daten werden nicht aufgezeichnet). In einer Simulation ist eine von Hand gesetzte Zahl ein flacher Preis.",
            },
            {
                "title": "Ausgänge",
                "text": "- NOW: Gesamtpreis des aktuellen Abschnitts; SPOT: Börsenpreis des aktuellen Abschnitts.\n- MIN, MAX, AVG: niedrigster, höchster und mittlerer Gesamtpreis von heute.\n- TOMORROW: Die Preise für morgen sind bekannt (bis mindestens zur letzten Stunde von morgen).\n- NEGATIVE: Der Börsenpreis ist gerade negativ.\n- VALID: Der aktuelle Abschnitt hat einen Preis.",
            },
        ],
        "example": [
            {
                "text": "Stundenpreise von 100, 110, 120 EUR/MWh, `adder` 15, `vat_pct` 19, `factor` leer (EUR/MWh ergibt 0,1):",
                "table": {
                    "head": ["Stunde", "Spot [ct/kWh]", "Gesamt [ct/kWh]"],
                    "rows": [["0", "10", "29,75"], ["1", "11", "30,94"], ["2", "12", "32,13"]],
                },
            }
        ],
        "invalid": "Es gibt keine Eingänge. Ohne Reihe (noch kein Abruf oder er hat nie funktioniert) sind NOW, SPOT, MIN, MAX und AVG ungültig und VALID ist falsch, ebenso nach dem Ende der Reihe. Ein fehlgeschlagener Abruf behält die letzte Reihe.",
        "start": "Der Baustein ist nicht remanent: Nach einem Start ist die Reihe leer, bis der erste Abruf die Preise geliefert hat.",
        "see": ["PRICE_WINDOW", "EV_PLAN", "ENERGY_COUNTER"],
    },
    "PRICE_WINDOW": {
        "description": "Der Baustein schaltet eine Last für DURATION Stunden in den günstigsten Abschnitten eines täglichen Fensters ein, z. B. Spülmaschine, Poolpumpe oder Heizstab. Er nimmt die Preisreihe von [[PRICES]] und liefert ACTIVE als Schaltbefehl.",
        "function": [
            {
                "title": "Periode und Fenster",
                "text": "Die **Periode** ist das Fenster, in dem jetzt liegt: `from` bis `until` in Ortszeit. Beide leer = Kalendertag, `until` vor `from` = über Mitternacht, `until` gleich `from` = 24 h. Außerhalb des Fensters ist ACTIVE falsch, und PLAN und START beschreiben die nächste Periode. Eine neue Periode beginnt von vorn.",
            },
            {
                "title": "Auswahl der Abschnitte",
                "text": "Die in der Periode bereits gelaufene Zeit zählt; der Rest geht in die günstigsten verbleibenden Abschnitte.\n\n- `slot_min` (15, 30 oder 60 min) ist die Abschnittslänge, mindestens aber die Schrittweite der Preisreihe.\n- `contiguous`: ein Lauf aufeinanderfolgender Abschnitte mit dem niedrigsten mittleren Preis; einmal gestartet wird er beibehalten.\n- `max_price`: Abschnitte darüber werden nicht genutzt.\n- Abschnitte ohne Preis (morgen noch unbekannt) werden nur mit `ensure` genutzt: Sie stehen nach den bekannten und so spät wie möglich, damit die Last trotzdem läuft.\n- `free_below`: ACTIVE ist zusätzlich wahr, solange der Preis höchstens so hoch ist.\n- Eine DURATION, die so lang wie das Fenster oder länger ist: Die Last läuft das ganze Fenster.\n- Der gerade laufende Abschnitt bleibt bis zu seinem Ende gewählt.",
            },
            {
                "title": "Ausgänge",
                "text": "- ACTIVE: Last jetzt laufen lassen. VALID: Der aktuelle Abschnitt hat einen Preis.\n- RANK: Rang des aktuellen Abschnitts nach Preis im Rest der Periode (1 = günstigster). PRICE: mittlerer Preis des aktuellen Abschnitts.\n- START: Beginn des nächsten oder aktuellen gewählten Abschnitts als Dezimalstunde in Ortszeit (13,5 = 13:30).\n- REMAIN: In dieser Periode noch nötige Laufzeit (h).\n- PLAN: die Abschnitte des Rests der Periode als `{t0, step, p (Preise), sel (gewählt), now}`.",
            },
            {
                "title": "Einstellungen",
                "text": "Die Einstellungen kommen von einem Einstellungs-Baustein der Art price_window an CFG; ein am Baustein gesetzter Wert gewinnt.",
                "table": {
                    "head": ["Einstellung", "Standard", "Bedeutung"],
                    "rows": [
                        ["`from`, `until`", "leer", "Fensterbeginn und -ende (HH:MM)"],
                        ["`slot_min`", "60 min", "Abschnittslänge: 15, 30 oder 60"],
                        ["`contiguous`", "aus", "Ein Block aufeinanderfolgender Abschnitte"],
                        ["`max_price`", "leer", "Nie über diesem Preis laufen (ct/kWh)"],
                        [
                            "`free_below`",
                            "leer",
                            "Zusätzlich laufen bei oder unter diesem Preis (ct/kWh)",
                        ],
                        [
                            "`ensure`",
                            "an",
                            "Abschnitte ohne bekannten Preis nutzen, damit die Laufzeit erreicht wird",
                        ],
                    ],
                },
            },
        ],
        "timing": [
            {
                "title": "DURATION = 3 h über einen Tag: die drei günstigsten Stunden (3, 4 und 13 Uhr)",
                "unit": "h",
                "signals": [
                    {
                        "name": "SERIES",
                        "points": [
                            pt for h, v in enumerate(_DAY_PRICES) for pt in ([h, v], [h + 1, v])
                        ],
                        "max": 40,
                    },
                    {"name": "ACTIVE", "wave": "0" * 3 + "11" + "0" * 8 + "1" + "0" * 10},
                ],
            }
        ],
        "example": [
            {
                "text": "Preise wie im Diagramm, DURATION = 3, keine Einstellungen. Die Werte werden zehn nach der vollen Stunde abgelesen:",
                "table": {
                    "head": ["Zeit", "ACTIVE", "PRICE [ct/kWh]", "RANK", "START", "REMAIN [h]"],
                    "rows": [
                        ["00:10", "falsch", "30", "16", "3.0", "3.0"],
                        ["03:10", "wahr", "10", "1", "3.0", "3.0"],
                        ["04:10", "wahr", "12", "1", "4.0", "2.0"],
                        ["05:10", "falsch", "20", "3", "13.0", "1.0"],
                        ["13:10", "wahr", "15", "1", "13.0", "1.0"],
                    ],
                },
            },
            {
                "text": "Mit `contiguous` ergeben dieselben Preise einen Lauf von drei Stunden: START = 2.0 (02:00 bis 05:00, Mittel 14 ct/kWh; das ebenso günstige 03:00 bis 06:00 kommt später).",
            },
        ],
        "invalid": "Ohne brauchbare Reihe ist die Last nicht aktiv. Abschnitte ohne Preis werden nur mit `ensure` genutzt. Eine ungültige DURATION zählt als 0, ein ungültiges EN als wahr.",
        "start": "Die in der Periode gelaufene Zeit (und der gestartete Lauf) bleibt erhalten; nach einem Neustart läuft die Last dort weiter, wo sie stehen geblieben ist, die Zeit, in der Home Assistant aus war, zählt nicht.",
        "see": ["PRICES", "EV_PLAN"],
    },
    "ENERGY_COUNTER": {
        "description": "Der Energiezähler integriert eine Leistung P (W) zur Energie (kWh) und mit einem Preis zu Kosten. Er führt getrennte Werte seit dem letzten Zurücksetzen, seit lokaler Mitternacht und für den Vortag. Anders als die Helfer von Home Assistant funktioniert er auch im Backtest.",
        "function": [
            {
                "title": "Integration",
                "text": "Leistung und Preis der letzten Aktualisierung gelten bis zur nächsten: Energie = P x Zeit, Kosten = Energie x PRICE / 100 (Währungseinheiten = ct / 100). Die Ausgänge werden alle `step_s` Sekunden zur vollen Uhrzeit und um Mitternacht aktualisiert.\n\nBei ungültigem P oder EN falsch (Pause) wird nichts gezählt. Ein ungültiger PRICE zählt die Energie ohne Kosten.",
                "table": {
                    "head": ["Ausgänge", "Zeitraum"],
                    "rows": [
                        ["E, COST", "Seit dem letzten Zurücksetzen (RESET)"],
                        ["E_DAY, COST_DAY", "Seit lokaler Mitternacht"],
                        [
                            "E_PREV, COST_PREV",
                            "Der Vortag; ungültig, bis ein Tageswechsel vorbei ist",
                        ],
                    ],
                },
            },
            {
                "title": "Was zählt (`count`)",
                "table": {
                    "head": ["`count`", "Gezählt"],
                    "rows": [
                        ["both", "Summe mit Vorzeichen: Bezug positiv, Einspeisung negativ."],
                        ["positive", "Nur Bezug (positive Leistung)."],
                        [
                            "negative",
                            "Nur Einspeisung, als positiver Betrag der negativen Leistung.",
                        ],
                    ],
                },
            },
            {
                "title": "Zurücksetzen und Tageswechsel",
                "text": "Eine steigende Flanke an RESET löscht alle Werte (auch E_PREV und COST_PREV). Der erste RESET-Wert nach einem Start ist nur die Referenz. Um lokale Mitternacht (auch nach einem Neustart erkannt) werden die Werte von heute zu den Werten des Vortags.",
            },
        ],
        "example": [
            {
                "text": "Konstant 1000 W eine Stunde lang bei 30 ct/kWh:",
                "table": {
                    "head": ["Ausgang", "Wert"],
                    "rows": [
                        ["E", "1.0 kWh"],
                        ["COST", "0.30"],
                        ["E_DAY", "1.0 kWh"],
                        ["E_PREV", "ungültig"],
                    ],
                },
            }
        ],
        "invalid": "Der Baustein behandelt ungültige Eingänge selbst: Ein ungültiges P pausiert das Zählen, ein ungültiger PRICE zählt die Energie ohne Kosten, ein ungültiges EN zählt als wahr, ein ungültiges RESET ergibt keine Flanke.",
        "start": "Die Werte bleiben über einen Neustart erhalten; die Zeit, in der Home Assistant aus war, wird nicht gezählt.",
        "see": ["PRICES", "POWER_BALANCE"],
    },
    "FORECAST": {
        "description": "Der Baustein bildet Mittelwert, Median, Minimum, Maximum oder Summe aus Stundenwerten: `hours_back` Stunden Vergangenheit (Recorder) und `hours_ahead` Stunden stündliche Vorhersage. Er liefert die Vorhersagestunden auch als Reihe, z. B. für einen Planer-Baustein wie [[EV_PLAN]].",
        "function": [
            {
                "title": "Quellen",
                "text": "Quelle ist eine Wetter-Entität (die Größe wählt `field`) oder ein Vorhersage-Sensor:",
                "table": {
                    "head": ["Quelle", "Attribut", "Hinweis"],
                    "rows": [
                        [
                            "Wetter-Entität (weather.*)",
                            "-",
                            "`field`, z. B. temperature. wind_bearing akzeptiert Grad oder Himmelsrichtungen (N, SSW, O/E ...) und wird als Richtung gemittelt.",
                        ],
                        ["DWD", "data", "Vorhersage-Sensor"],
                        ["Solcast", "detailedHourly oder detailedForecast", "In kW"],
                        [
                            "Open-Meteo Solar Forecast",
                            "wh_period oder watts",
                            "wh_period: Energie je Zeitraum, wird summiert",
                        ],
                    ],
                },
                "sub": [
                    {
                        "text": "Feinere Werte werden je Stunde gemittelt (Energien je Zeitraum, wh_period, werden summiert). `attribute` leer = das erste vorhandene. `more_entities` nennt weitere Sensoren mit demselben Attribut (durch Komma getrennt, nach Zeit zusammengeführt), z. B. den Morgen-Sensor von Solcast oder Open-Meteo für ein Fenster über Mitternacht. `history_entity` ist ein Sensor für die Vergangenheit; leer = Attribut der Wetter-Entität.",
                    }
                ],
            },
            {
                "title": "Zeitbereich und Funktion",
                "text": "- `hours_back` und `hours_ahead` legen die Stunden Vergangenheit und Vorhersage fest; 0 = keine. Sind beide 0, liefert der Baustein den aktuellen Wert.\n- `function`: mean, median, min, max oder sum (z. B. PV-Energie in Wh über die Stunden).\n- `until`: midnight = die Vorhersage endet um lokale Mitternacht (Rest des Tages, z. B. die heute noch erwartete PV-Energie mit `function` sum); leer = nur `hours_ahead`.\n- Stunden ohne Daten zählen nicht; N ist die Anzahl der verwendeten Werte.",
            },
            {
                "title": "Einstrahlungskorrektur",
                "text": "Mit `solar_factor` wird auf jede Vorhersagestunde ein Zuschlag addiert: Einstrahlung (`solar_field` in W/m2, z. B. sun_irradiance des DWD) x `solar_factor` in K pro W/m2. Beispiel: Mit 0,0125 zählen 20 degC bei 800 W/m2 wie 30 degC. 0 = aus. Vergangene Stunden bleiben unkorrigiert. OUT enthält die Korrektur, BASE ist nur die Vorhersage und SUN = OUT - BASE (der Sonnenzuschlag in K).",
            },
            {
                "title": "Abruf und Gültigkeit",
                "text": "Die Werte werden beim Start und dann alle `refresh_min` Minuten zur vollen Uhrzeit abgerufen (15 = :00, :15, :30, :45; 60 = volle Stunden). Ein Abruf gilt als fehlgeschlagen (VALID falsch, die Ausgänge halten ihren letzten Wert), wenn die Quelle nichts liefert oder, mit `max_age_min` über 0, wenn sich die Quell-Entität so viele Minuten nicht gemeldet hat (eine Integration, die nicht mehr aktualisiert). Das Alter wird bei jedem Abruf geprüft.",
            },
            {
                "title": "SERIES",
                "text": "SERIES gibt die Vorhersagestunden als DATA-Wert `{t0, step: 3600, v}` weiter: `t0` ist der Beginn der Stunde des Abrufs, die Werte sind einstrahlungskorrigiert, die Vergangenheit fehlt. Eine Stunde ohne Daten ist null, spätere Stunden behalten ihre Zeit. Mit `hours_ahead` 0 gibt es keine Reihe.",
            },
        ],
        "example": [
            {
                "text": "Vorhersage über drei Stunden mit den Temperaturen 20, 22 und 24 degC; in der ersten Stunde beträgt die Einstrahlungskorrektur +10 K (800 W/m2 x 0,0125), `function` mean:",
                "table": {
                    "head": ["Ausgang", "Wert"],
                    "rows": [
                        ["BASE", "22.0"],
                        ["OUT", "25.33 (30, 22, 24)"],
                        ["SUN", "3.33"],
                        ["N", "3"],
                        ["SERIES v", "[30, 22, 24]"],
                    ],
                },
            }
        ],
        "port_notes": {
            "SERIES": "Die Vorhersagestunden als Reihe für Planer-Bausteine: DATA `{t0, step: 3600, v}`, t0 = Beginn der Stunde des Abrufs, einstrahlungskorrigiert, ohne Vergangenheit.",
            "max_age_min": "Datenprüfung: Ein Abruf gilt als fehlgeschlagen (VALID falsch), wenn sich die Quell-Entität so viele Minuten nicht gemeldet hat, z. B. eine Integration, die nicht mehr aktualisiert; 0 = aus. Geprüft bei jedem Abruf.",
            "field": "Größe aus der Wetter-Vorhersage, z. B. temperature; bei Sensoren ohne Bedeutung. wind_bearing akzeptiert Grad oder Himmelsrichtungen (N, SSW, O/E ...) und wird als Richtung gemittelt.",
            "attribute": "Vorhersage-Attribut eines Sensors: data (DWD), detailedHourly oder detailedForecast (Solcast), wh_period oder watts (Open-Meteo Solar Forecast); leer = das erste vorhandene.",
        },
        "invalid": "Der Baustein hat keine Eingänge; die Werte werden abgerufen. Ohne Werte (Abruf fehlgeschlagen oder die Quelle hat sich `max_age_min` lang nicht gemeldet) ist VALID falsch, N ist 0, und OUT, BASE und SUN behalten ihren letzten Wert. Eine Windrichtung, die sich aufhebt (Windstille), ergibt keinen Wert.",
        "start": "Der Baustein ist nicht remanent: Er ruft die Werte beim Start ab, bis dahin ist VALID falsch.",
        "see": ["EV_PLAN", "PRICES"],
    },
}
