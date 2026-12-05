# ruff: noqa: E501  (text data)
"""Dokumentation der Energie-Bausteine SG_READY, THERMAL_PLAN, BATTERY_STRATEGY, STAGES, HP_SIM,
BAT_SIM und EV_SIM (Deutsch); Englisch in ``en_energy1``. Format: siehe ``docs``."""

from __future__ import annotations

from typing import Any

DOCS: dict[str, dict[str, Any]] = {
    "SG_READY": {
        "description": "Setzt die Anforderungen **LOCK**, **BOOST** und **FORCE** in die beiden SG-Ready-Kontakte **SG1** / **SG2** einer Wärmepumpe um und schützt den Verdichter mit Haltezeiten, Sperrgrenzen und harten Sicherheits-Vetos. Typische Eingänge: BOOST von einem Verbraucher-Baustein der Überschusskette (sein P ist die Mehrleistung bei Anhebung), LOCK von einem teuren Preisfenster oder alle drei von [[THERMAL_PLAN]].\n\nDer Baustein ist nur für wirtschaftliches Sperren gedacht. Die rechtlich relevante Sperre des Netzbetreibers (§14a) bleibt fest verdrahtet; sie wird nur an **EXT_LOCK** gemeldet.",
        "function": [
            {
                "title": "Zustände und Kontakte",
                "text": "Die vier SG-Ready-Zustände und ihre Kontakte SG1:SG2. `swap` (oder `contacts` = swapped) tauscht die beiden Kontakte.",
                "table": {
                    "head": ["Zustand", "Name", "SG1:SG2", "Bedeutung"],
                    "rows": [
                        ["1", "Sperre", "1:0", "Wärmepumpe gesperrt (Verdichter aus)"],
                        ["2", "Normal", "0:0", "Normalbetrieb"],
                        [
                            "3",
                            "Anhebung",
                            "0:1",
                            "Angehobener Betrieb: Wärme wird gespeichert (Raum-Sollwert + `boost_room_k`, Speicher auf seine Anhebetemperatur)",
                        ],
                        ["4", "Zwang", "1:1", "Zwangsbetrieb, die stärkste Anhebung"],
                    ],
                },
            },
            {
                "title": "Vorrang",
                "text": "Der gewünschte Zustand ist die erste zutreffende Regel:\n\n1. EN false → 2.\n2. LOCK (falls erlaubt, siehe Sperre) → 1.\n3. LIMIT true → 2 (keine Anhebung / kein Zwang).\n4. FORCE → 4 (3 ohne `use_force`).\n5. BOOST → 3.\n6. Sonst → 2.",
            },
            {
                "title": "Haltezeiten",
                "text": "- Ein Zustand bleibt mindestens `hold_min` (Zustände 1 und 2) bzw. `boost_hold_min` (Zustände 3 und 4) zum Schutz des Verdichters; ein Wechsel wartet, bis diese Zeit vergangen ist.\n- 3 ↔ 4 wechselt sofort; die Haltezeit läuft weiter.\n- Ein kurzer BOOST-Impuls ergibt trotzdem `boost_hold_min` Anhebung.\n- EN false, LIMIT und die Vetos gegen Anhebung / Zwang beenden Anhebung / Zwang sofort, ohne `boost_hold_min`.",
            },
            {
                "title": "Sperre",
                "text": "- Eine Sperre beginnt aus Normal (Zustand 2) sofort; aus Anhebung / Zwang wartet sie `boost_hold_min` ab.\n- Sie endet sofort, wenn EN false wird (Anhebung / Zwang ebenso), wenn ein Veto gilt, wenn sie `lock_max_min` gedauert hat (Einzelsperre) oder das Tagesbudget `lock_day_max_min` verbraucht ist. Der Tageszähler wird um Mitternacht (Ortszeit) zurückgesetzt.\n- Nach einer Sperre müssen `lock_pause_min` vergehen, bis die nächste beginnen darf.\n- LOCK_LEFT zeigt die heute noch erlaubten Sperrminuten.",
            },
            {
                "title": "Sicherheits-Vetos",
                "text": "Harte Vetos beenden eine Sperre sofort und gehen jedem Plan vor; solange eines gilt, kann keine eigene Sperre beginnen. Anhebung und Zwang bleiben vom Raum- und Speicher-Minimum unberührt; veraltete oder ungültige Daten beenden sie ebenfalls (siehe Vetos gegen Anhebung / Zwang). Das Raum- und das Speicher-Veto enden 0,3 K / 2 K über ihrem Minimum.",
                "table": {
                    "head": ["WHY-Code", "Bedingung"],
                    "rows": [
                        [
                            "veto_room",
                            "T_ROOM liegt unter `room_min_c`. Eine nicht verdrahtete Temperatur wird nicht geprüft.",
                        ],
                        [
                            "veto_dhw",
                            "T_DHW liegt unter `dhw_min_c`. Eine nicht verdrahtete Temperatur wird nicht geprüft.",
                        ],
                        [
                            "veto_stale",
                            "Eine verdrahtete Temperatur hat sich `max_age_min` lang nicht geändert (eingefrorener Sensor; 0 = aus).",
                        ],
                        [
                            "veto_data",
                            "DATA_OK ist false (IN_REAL.VALID mit `stale_min` oder THERMAL_PLAN.VALID verdrahten).",
                        ],
                        [
                            "min_run",
                            "Mit verdrahtetem RUN (Verdichter läuft): keine Sperre beginnt innerhalb von `min_run_min` nach dem Verdichterstart.",
                        ],
                        [
                            "min_off",
                            "Mit verdrahtetem RUN: FORCE wartet `min_off_min` nach dem Verdichterstopp (solange Anhebung).",
                        ],
                    ],
                },
            },
            {
                "title": "Netzbetreiber-Sperre (EXT_LOCK)",
                "text": "- EXT_LOCK ist die Sperre des Netzbetreibers / der Steuerbox: sofort Zustand 1, egal was angefordert ist (auch innerhalb von `boost_hold_min`).\n- Die Kontakte zeigen die Sperre ebenfalls (ODER, nie aufgehoben). Bei mehreren Marken teilt sich die Sperrklemme mit dem EVU-Signal: dieses Signal direkt an die Wärmepumpe, parallel zum YAAC-Relais, verdrahten und nur an EXT_LOCK melden.\n- Ihre Zeit zählt in die Einzelsperre, das Tagesbudget und die Pause; eine eigene Sperre darf sie nur innerhalb von `lock_max_min` fortsetzen. Ohne eigene LOCK-Anforderung endet die Sperre zusammen mit der externen.",
            },
            {
                "title": "§14a-Dimmen (LIMIT)",
                "text": "LIMIT beendet Anhebung / Zwang sofort (ohne `boost_hold_min`) und sperrt nie: den Normalbetrieb dimmt die Steuerbox selbst. Ein ungültiges verbundenes LIMIT zählt mit `invalid_inputs` safe als aktiv (WHY `limit_invalid`).",
            },
            {
                "title": "Vetos gegen Anhebung / Zwang",
                "text": "Einige Vetos beenden auch Anhebung / Zwang sofort (wie LIMIT, ohne `boost_hold_min`) und verweigern sie, solange sie gelten; eine Sperr-Anforderung folgt weiter den Sperrregeln.\n\n- `veto_stale` und `veto_data`: veraltete oder ungültige Daten (siehe Sicherheits-Vetos).\n- `veto_room_max`: T_ROOM liegt bei oder über `room_max_c` (Vorgabe 26 °C); es endet 0,3 K darunter. Nicht geprüft, solange COOL true ist, weil ein heißer Raum kein Grund gegen eine Kühl-Anhebung ist.\n- `veto_dhw_max`: T_DHW liegt bei oder über `dhw_max_c` (Vorgabe 65 °C); es endet 2 K darunter.\n- `room_max_c` / `dhw_max_c` 0 = aus; eine nicht verdrahtete oder unbekannte Temperatur wird nicht geprüft.\n\nDie Gründe stehen in WHY, solange BOOST oder FORCE angefordert ist.",
            },
            {
                "title": "Budgets für Anhebung / Zwang",
                "text": "- `boost_max_min` (Vorgabe 240 min): Anhebung und Zwang zusammen dauern höchstens so lange am Stück (Zustand 3 / 4).\n- `force_max_min` (Vorgabe 60 min): Zwang allein dauert höchstens so lange am Stück.\n- 0 = keine Grenze.\n- Ist ein Budget aufgebraucht, endet der Zustand sofort: Zwang fällt auf Anhebung zurück (WHY `force_max`), Anhebung auf Normal (WHY `boost_max`).\n- Der Zustand bleibt verweigert, bis die Anforderung einmal beendet war: BOOST und FORCE beide false bei `boost_max_min`, FORCE false bei `force_max_min`.",
            },
            {
                "title": "Stillstand und Neustart",
                "text": 'Die Wanduhrzeit des letzten Laufs wird gespeichert. Nach einem Stopp des Plans oder von Home Assistant (eine Lücke von mehr als 5 s über den normalen Schritt hinaus) werden Sperr-, Anhebungs- und Pausenzeiten mit der echten vergangenen Zeit gerechnet: Ein Neustart 5 h nach Beginn einer 30-min-Sperre findet die Sperre beendet und die Pause laufend.\n\nEin gestoppter Plan fasst die Relais nicht an. Maßnahmen im Gerät decken diesen Fall ab, siehe die Energieplaner-Dokumentation (`docs/energy-planner.md`, "Device-side measures for the SG Ready relays"): an beiden Relaiskanälen des Shelly den Zustand beim Einschalten `initial_state` auf aus und `auto_off` mit einer Zeit von höchstens `lock_max_min` (Sperre) bzw. `boost_max_min` (Anhebung / Zwang) setzen; Kontakte als Schließer (normally open). Die Vorlage `sg_ready_relays` ("SG-Ready-Relais (ausfallsicher)") verdrahtet den Baustein mit zwei OUT_BOOL-Relais mit `fallback` false und listet diese Einstellungen in ihrer Notiz.',
            },
            {
                "title": "Fähigkeiten der Wärmepumpe",
                "text": "Die Marken-Vorlagen der Einstellungs-Art SG Ready setzen diese Werte und die Hinweise für den Installateur. Gesperrt wird von [[THERMAL_PLAN]] nur mit dessen `use_lock` geplant (Vorgabe aus: nur normal ↔ Anhebung).",
                "table": {
                    "head": ["Einstellung", "Wirkung"],
                    "rows": [
                        [
                            "`contacts`",
                            "bwp (1:0 = Sperre) oder swapped (Mitsubishi, Panasonic, Stiebel: der andere Kontakt sperrt).",
                        ],
                        [
                            "`sg_states`",
                            "Die Zustände, die die Wärmepumpe kann; ein anderer wird nie gesetzt: ohne 1 keine Sperre, ohne 4 ergibt FORCE Anhebung, ohne 3 ergeben BOOST / FORCE normal (WHY unsupported). Ein EXT_LOCK, den die Kontakte nicht zeigen können, beendet Anhebung / Zwang wie LIMIT.",
                        ],
                        [
                            "`lock_is_evu`",
                            "Zustand 1 teilt die EVU-Klemme (Viessmann, Vaillant, Bosch/Buderus): 1 gilt immer als unterstützt, und EXT_LOCK muss verdrahtet sein (sonst zeigt WHY evu_unwired).",
                        ],
                        [
                            "`floor_heating`",
                            "Setzt nie Zustand 4, weil manche Wärmepumpen dort den Vorlauf auf ihr Maximum fahren (z. B. 74 °C): FORCE ergibt Anhebung (WHY floor).",
                        ],
                        ["`use_force`", "Vorgabe aus: FORCE ergibt Anhebung."],
                    ],
                },
            },
            {
                "title": "Raum-Sollwertanhebung (ROOM_OFS)",
                "text": "- ROOM_OFS speichert bei Anhebung / Zwang Wärme in den Räumen: +`boost_room_k` (Vorgabe 1 K) für den Sollwert der Raumthermostate beim Heizen, −`boost_room_k` mit COOL true (Kühlperiode; nur mit `boost_cool`), sonst 0.\n- `boost_room_k` ist die einzige Einstellung der Raumanhebung: auf das setzen, was bei Anhebung / Zwang wirklich passiert (von YAAC über ROOM_OFS angehoben oder von der Wärmepumpe selbst). [[THERMAL_PLAN]] plant damit.\n- ROOM_OFS an HP_SIM.ROOM_OFS verdrahten, oder veröffentlichen (REF_OUT_REAL) und mit einem REF_IN_REAL mit `default` 0 und einem ADD auf die Raum-Sollwerte addieren, damit ein fehlender Versatz als 0 zählt.",
            },
            {
                "title": "WHY",
                "text": "WHY beginnt mit dem Zustandsnamen (lock, normal, boost, force), danach folgen die Gründe in Klammern, z. B. `normal (off)`. Die Vetos werden aufgeführt, solange eine Sperre angefordert ist oder eine externe Sperre läuft.",
                "table": {
                    "head": ["Code", "Bedeutung"],
                    "rows": [
                        [
                            "ext_lock",
                            "Eine Sperre des Netzbetreibers wird an EXT_LOCK gemeldet (Zustand 1).",
                        ],
                        ["off", "EN ist false."],
                        [
                            "en_invalid",
                            "EN ist verdrahtet und ungültig (`invalid_inputs` safe): Zustand 2.",
                        ],
                        ["limit", "LIMIT ist aktiv."],
                        [
                            "limit_invalid",
                            "LIMIT ist verdrahtet und ungültig: zählt als aktiv (`invalid_inputs` safe).",
                        ],
                        [
                            "ext_lock_invalid",
                            "EXT_LOCK ist verdrahtet und ungültig: Anhebung / Zwang enden (`invalid_inputs` safe); keine eigene Sperre folgt.",
                        ],
                        ["veto_room", "Raum-Veto (siehe Sicherheits-Vetos)."],
                        ["veto_dhw", "Speicher-Veto."],
                        ["veto_stale", "Eingefrorener Sensor."],
                        [
                            "veto_data",
                            "DATA_OK ist false oder verdrahtet und ungültig (`invalid_inputs` safe). Beendet auch Anhebung / Zwang.",
                        ],
                        [
                            "veto_room_max",
                            "T_ROOM bei oder über `room_max_c`: Anhebung / Zwang enden.",
                        ],
                        [
                            "veto_dhw_max",
                            "T_DHW bei oder über `dhw_max_c`: Anhebung / Zwang enden.",
                        ],
                        [
                            "boost_max",
                            "`boost_max_min` aufgebraucht: verweigert, bis die Anforderung beendet war.",
                        ],
                        [
                            "force_max",
                            "`force_max_min` aufgebraucht: Zwang ergibt Anhebung, bis FORCE beendet war.",
                        ],
                        [
                            "min_run",
                            "Eine Sperre darf noch nicht beginnen (Mindestlaufzeit des Verdichters).",
                        ],
                        ["min_off", "FORCE wartet auf die Mindeststillstandszeit des Verdichters."],
                        ["floor", "FORCE mit `floor_heating`: Anhebung statt 4."],
                        ["unsupported", "Eine Anforderung, die `sg_states` nicht darstellen kann."],
                        [
                            "evu_unwired",
                            "`lock_is_evu` ist gesetzt, aber EXT_LOCK ist nicht verdrahtet.",
                        ],
                    ],
                },
            },
        ],
        "timing": [
            {
                "title": "BOOST-Impuls von 5 min: die Anhebung bleibt boost_hold_min = 20 min",
                "unit": "min",
                "steps": 30,
                "signals": [
                    {"name": "BOOST", "wave": "11111" + "0" * 25},
                    {
                        "name": "STATE",
                        "points": [[0, 2], [0, 3], [20, 3], [20, 2], [30, 2]],
                        "max": 4,
                    },
                ],
                "marks": [{"t": 20, "text": "boost_hold_min"}],
            },
            {
                "title": "LOCK dauerhaft true: Einzelsperre, Pause und Tagesbudget",
                "unit": "10 min",
                "steps": 40,
                "signals": [
                    {"name": "LOCK", "wave": "000" + "1" * 37},
                    {
                        "name": "STATE",
                        "points": [
                            [0, 2],
                            [3, 2],
                            [3, 1],
                            [15, 1],
                            [15, 2],
                            [27, 2],
                            [27, 1],
                            [39, 1],
                            [39, 2],
                            [40, 2],
                        ],
                        "max": 4,
                    },
                ],
                "marks": [{"t": 15, "text": "lock_max_min"}, {"t": 27, "text": "lock_pause_min"}],
            },
        ],
        "example": [
            {
                "text": "Standardeinstellungen (`hold_min` 10, `boost_hold_min` 20, `lock_max_min` 120, `lock_pause_min` 120, `lock_day_max_min` 360 min), `use_force` aus, EN true:",
                "table": {
                    "head": ["t [min]", "Anforderung", "STATE", "SG1:SG2", "Bemerkung"],
                    "rows": [
                        ["0", "BOOST true", "3", "0:1", "Normal lag lange zurück: sofort Anhebung"],
                        ["5", "BOOST false", "3", "0:1", "Gehalten für `boost_hold_min` = 20 min"],
                        ["20", "-", "2", "0:0", "Haltezeit vorbei"],
                        ["30", "LOCK true", "1", "1:0", "Eine Sperre beginnt aus Normal sofort"],
                        [
                            "150",
                            "LOCK weiter true",
                            "2",
                            "0:0",
                            "`lock_max_min` = 120 min verbraucht; LOCK_LEFT = 240",
                        ],
                        [
                            "270",
                            "LOCK weiter true",
                            "1",
                            "1:0",
                            "`lock_pause_min` = 120 min vorbei: zweite Sperre",
                        ],
                        [
                            "390",
                            "LOCK weiter true",
                            "2",
                            "0:0",
                            "Zweite Sperre verbraucht; LOCK_LEFT = 120",
                        ],
                    ],
                },
            }
        ],
        "port_notes": {
            "EXT_LOCK": "Das EVU-Signal hier nur melden; das Signal selbst direkt an die Wärmepumpe verdrahten, parallel zum YAAC-Relais.",
            "DATA_OK": "IN_REAL.VALID (mit `stale_min`) oder THERMAL_PLAN.VALID verdrahten.",
            "RUN": "Rückmeldung des Verdichters; sie schaltet die Prüfung der Mindestlauf- und Mindeststillstandszeit ein.",
            "ROOM_OFS": "An HP_SIM.ROOM_OFS verdrahten, oder veröffentlichen (REF_OUT_REAL) und auf die Raum-Sollwerte addieren.",
            "boost_max_min": "Anhebung + Zwang am Stück; aufgebraucht = zurück auf Normal (WHY boost_max), verweigert, bis BOOST und FORCE einmal beide beendet waren. 0 = keine Grenze.",
            "force_max_min": "Zwang allein am Stück; aufgebraucht = Anhebung (WHY force_max), verweigert, bis FORCE einmal beendet war. 0 = keine Grenze.",
            "room_max_c": "Oberes Veto mit 0,3 K Hysterese (veto_room_max); nicht geprüft, solange COOL true ist oder T_ROOM nicht verdrahtet ist. 0 = aus.",
            "dhw_max_c": "Oberes Veto mit 2 K Hysterese (veto_dhw_max); nicht geprüft, solange T_DHW nicht verdrahtet ist. 0 = aus.",
            "invalid_inputs": "safe: ungültiges LIMIT = Dimmen, ungültiges EXT_LOCK beendet Anhebung / Zwang, ungültiges EN = aus, ungültiges DATA_OK = veto_data. ignore: wie nicht begrenzt, nicht gesperrt, freigegeben, Daten in Ordnung.",
        },
        "invalid": "Ein ungültiges oder nicht verdrahtetes T_ROOM / T_DHW (−273) wird nicht geprüft. Ein ungültiges LOCK, BOOST, FORCE oder COOL zählt als false (nicht angefordert); ein ungültiges RUN wird nicht geprüft. Ein verbundenes, aber ungültiges LIMIT, EXT_LOCK, EN oder DATA_OK behandelt die Einstellung `invalid_inputs`:\n\n- `safe` (Vorgabe): LIMIT zählt als §14a-Dimmen (WHY `limit_invalid`), EXT_LOCK als mögliche EVU-Sperre (Anhebung / Zwang enden, WHY `ext_lock_invalid`), EN als aus (Zustand 2, WHY `en_invalid`) und DATA_OK als nicht in Ordnung (WHY `veto_data`). Eine eigene Sperre folgt nie aus LIMIT oder EXT_LOCK: die echte Sperre ist fest verdrahtet.\n- `ignore`: nicht begrenzt, nicht gesperrt, freigegeben, Daten in Ordnung (das frühere Verhalten).\n\nEin unverbundenes LIMIT, EXT_LOCK, EN oder DATA_OK behält seine Konstante (nicht begrenzt, nicht gesperrt, freigegeben, Daten in Ordnung); ein verbundener Eingang, der beim Start noch keinen Wert hat, zählt als ungültig.",
        "start": "Der Zustandsautomat (Zustand, Zeit im Zustand, laufende Sperre, Sperrzeit von heute, Pause, Merker der externen Sperre) wird gespeichert: nach einem Neustart laufen Haltezeiten, Sperrbudget und Pause weiter. Die Verdichterzeiten (RUN) und das Alter der Temperaturen werden nicht gespeichert; eine unbekannte RUN-Vorgeschichte zählt als lange her.",
        "see": ["THERMAL_PLAN", "HP_SIM", "ROOM_RAISE"],
    },
    "THERMAL_PLAN": {
        "description": "Plant den SG-Ready-Zustand einer Wärmepumpe für jede Stufe über die Preis-, PV- und Wetterprognose. Wärme wird in günstigen Stunden gespeichert (Anhebung) und die Wärmepumpe in teuren gesperrt, solange der Raum in seinem Komfortband und der Speicher über seinem Minimum bleibt. LOCK, BOOST und FORCE steuern [[SG_READY]]; USED reicht die geplante Leistung an nachrangige Planer weiter.",
        "function": [
            {
                "title": "Stufen und Ziel",
                "text": "- Ein Zustand je Stufe: 8 h in 15 min, dann stündlich bis 36 h.\n- Die Anhebung speichert Wärme: Raum-Sollwert + `boost_room_k` der SG-Ready-Einstellungen, Speicher auf seine Anhebetemperatur.\n- Der Raum muss in seinem Komfortband T_SET − `comfort_low_k` … T_SET + `comfort_high_k` bleiben und der Speicher über seinem Minimum.",
            },
            {
                "title": "Modell und Regeln",
                "text": "- Das Modell sind die Gebäude- und Wärmepumpen-Einstellungen (BUILDING, HP, dieselben wie bei HP_SIM).\n- Die SG-Ready-Regeln (SG: Haltezeiten, Einzelsperre, Pause, Tages-Sperrbudget) werden im Plan eingehalten.\n- Geplant werden nur die Zustände aus SG `sg_states`.\n- Kein Zustand 4 mit SG `floor_heating` oder wenn SG `force_flow_max_c` über 45 °C liegt und die Heizkurve von HP eine Fußbodenheizkurve ist (`flow_at_m12` bis 35 °C).\n- FORCE wird nur mit `use_force` geplant, bei einem Preis bis `force_below_ct`. Eine Sperre wird nur mit `use_lock` geplant (Vorgabe aus: nur normal ↔ Anhebung).",
            },
            {
                "title": "Kosten",
                "text": "- Jede Stufe kostet, was die Wärmepumpenleistung auf dem Kontobuch kostet: erst PV-Überschuss, dann Netz.\n- Dazu `penalty_ct_kh` je K·h außerhalb des Komfortbands (`penalty_dhw_ct_kh` für den Speicher unter seinem Minimum) und `switch_ct` je Wechsel.\n- Spart ein Plan weniger als `min_saving_ct` gegenüber Normalbetrieb, bleibt alles normal (WHY no_gain).",
            },
            {
                "title": "Saison",
                "text": "Die Einstellung `season` ist auto, heating, off oder cooling. Mit `auto` nimmt der Baustein das Mittel der Außentemperatur-Prognose (T_OUT_FC, sonst T_OUT) über die nächsten `season_h` Stunden: Heizen unter `heat_limit_c` (Heizgrenze), Ende über heat_limit_c + `season_hyst_k`; mit `cool_limit_c` Kühlen darüber, Ende unter cool_limit_c − season_hyst_k. COOL erzwingt Kühlen.",
                "table": {
                    "head": ["Saison", "SEASON", "Geplant"],
                    "rows": [
                        ["Heizen", "1", "Warmwasser und Räume (Komfortband)."],
                        [
                            "Nur Warmwasser",
                            "0",
                            "Zwischen den Grenzen: die Räume bekommen keine geplante Wärme.",
                        ],
                        [
                            "Kühlen",
                            "−1",
                            "Kühlen selbst ist nicht modelliert: der Plan deckt nur das Warmwasser.",
                        ],
                    ],
                },
            },
            {
                "title": "Neu planen",
                "text": "- Bei einer neuen Stufe nach `replan_min`.\n- Wenn der Raum mehr als `replan_dev_k` vom Plan abweicht oder der SG-Zustand nicht der geplante ist.\n- Sofort bei geänderten Preisen, Einstellungen, Saison, TAKEN oder PV-Prognose.\n- Ein Plan älter als `plan_max_age_min` (Planer scheitert) ergibt Normalbetrieb (WHY stale_plan, VALID false).",
            },
            {
                "title": "Sicherheit",
                "text": "- EXT_LOCK (Netzbetreiber-Sperre läuft) legt die Stufen bis `lock_max_min` nach ihrem Beginn auf Sperre und zählt sie ins SG-Budget. Mit `use_lock` darf eine eigene Sperre sie nur innerhalb der SG-Grenzen fortsetzen.\n- LIMIT (§14a-Dimmen) plant für `limit_h` keine Anhebung / keinen Zwang und begrenzt den Mehrbezug der Wärmepumpe dort auf LIMIT_W. Normalbetrieb wird von der Grenze nie abgelehnt und wird nie zur Sperre.",
            },
            {
                "title": "Ausgänge",
                "text": "- LOCK / BOOST / FORCE gehen an SG_READY; dessen STATE und LOCK_LEFT kommen zurück (SG_STATE, LOCK_LEFT).\n- USED = TAKEN + geplante Wärmepumpenleistung (Halte-Flags von TAKEN weitergereicht) für nachrangige Planer.\n- BOOST_H sagt, wie lange der laufende Anhebungsblock noch dauert (für ROOM_RAISE).",
            },
            {
                "title": "WHY",
                "table": {
                    "head": ["Code", "Bedeutung"],
                    "rows": [
                        ["plan", "Ein Plan mit Ersparnis liegt vor (Heizsaison)."],
                        ["no_gain", "Die Ersparnis liegt unter `min_saving_ct`: alles normal."],
                        ["hot_water", "Plan (oder kein Gewinn) in der Saison nur Warmwasser."],
                        ["cooling", "Plan (oder kein Gewinn) in der Kühlsaison."],
                        ["no_data", "Das Kontobuch hat weder Preise noch PV: alles normal."],
                        ["infeasible", "Es wurde kein zulässiger Plan gefunden: alles normal."],
                        ["off", "EN ist false: kein Plan, alle Anforderungen aus."],
                        ["no_model", "Gebäude- oder Wärmepumpenmodell fehlt."],
                        ["no_room", "Raumtemperatur unbekannt (VALID false)."],
                        ["no_weather", "Weder T_OUT noch eine Prognose."],
                        ["wait", "Der erste Plan wird noch berechnet."],
                        ["stale_plan", "Der Plan ist älter als `plan_max_age_min` (VALID false)."],
                    ],
                },
            },
            {
                "title": "Felder von PLAN",
                "table": {
                    "head": ["Feld", "Inhalt"],
                    "rows": [
                        ["t0", "Beginn der ersten Stufe (s)."],
                        [
                            "n, step",
                            "Anzahl der feinen und groben Stufen und ihre Längen (900 s, 3600 s).",
                        ],
                        ["a", "SG-Zustand je Stufe."],
                        ["t_room, t_dhw", "Vorhergesagte Raum- und Speichertemperatur je Stufe."],
                        ["p", "Elektrische Leistung der Wärmepumpe je Stufe (W)."],
                        ["season", "Saison (1, 0, −1)."],
                        ["money", "Energiekosten (ct)."],
                        ["cost", "Kosten einschließlich Strafen, Schalten und Endwert (ct)."],
                        ["saving", "Ersparnis gegenüber Normalbetrieb (ct)."],
                        ["why", "Grund wie in WHY."],
                        ["assumed", "Annahmen für fehlende Eingänge."],
                    ],
                },
            },
        ],
        "example": [
            {
                "title": "Saison-Erkennung mit den Vorgaben",
                "text": "`season` auto, `heat_limit_c` 15 °C, `season_hyst_k` 1 K, kein `cool_limit_c`:",
                "table": {
                    "head": [
                        "Mittel der Außentemperatur-Prognose [°C]",
                        "Saison davor",
                        "Saison jetzt",
                    ],
                    "rows": [
                        ["14", "beliebig", "Heizen"],
                        ["15.5", "Heizen", "Heizen (Hysterese bis 16 °C)"],
                        ["16.5", "Heizen", "Nur Warmwasser"],
                        ["15.5", "Nur Warmwasser", "Nur Warmwasser"],
                        ["14.5", "Nur Warmwasser", "Heizen"],
                    ],
                },
            },
            {
                "title": "Geschlossener Kreis über 36 h (aus einem Lauf der Bausteine)",
                "text": "THERMAL_PLAN → [[SG_READY]] → [[HP_SIM]] mit den Vorlagen house_10kw und hp_10kw, 0 °C außen, 300 W Hauslast und `use_lock` an. Der Preis je kWh beträgt 18 ct von 01:00 bis 05:00, 22 ct von 11:00 bis 15:00, 45 ct von 17:00 bis 21:00, sonst 30 ct. Die Energiekosten der Wärmepumpe über die 36 h:",
                "table": {
                    "head": ["Betrieb", "Energiekosten [ct]", "Raumtemperatur [°C]"],
                    "rows": [
                        ["Einfach (EN false, immer normal)", "2287", "20.86 … 21.01"],
                        ["Geplant (EN true)", "2018", "20.77 … 21.02"],
                    ],
                },
            },
        ],
        "timing": [
            {
                "title": "Die ersten 14 h des geplanten Laufs: die Sperre um 05:05 und die Warmwasser-Anhebung um 13:05 (die Sperre in der ersten Stunde ist der Start: der erste Plan wird noch berechnet)",
                "unit": "h",
                "steps": 14,
                "signals": [
                    {
                        "name": "PRICE [ct]",
                        "points": [
                            [0, 30],
                            [1, 30],
                            [1, 18],
                            [5, 18],
                            [5, 30],
                            [11, 30],
                            [11, 22],
                            [14, 22],
                        ],
                        "max": 50,
                    },
                    {
                        "name": "SG STATE",
                        "points": [
                            [0, 2],
                            [0.25, 2],
                            [0.25, 1],
                            [1, 1],
                            [1, 2],
                            [5.083, 2],
                            [5.083, 1],
                            [7, 1],
                            [7, 2],
                            [10, 2],
                            [10, 1],
                            [11, 1],
                            [11, 2],
                            [13.083, 2],
                            [13.083, 3],
                            [13.583, 3],
                            [13.583, 2],
                            [14, 2],
                        ],
                        "max": 3,
                    },
                    {
                        "name": "P_EL [kW]",
                        "points": [
                            [0, 2.11],
                            [0.5, 0.01],
                            [1, 3.12],
                            [2, 3.66],
                            [3, 3.52],
                            [4, 3.07],
                            [5, 2.58],
                            [5.5, 0.01],
                            [6.5, 0.01],
                            [7, 3.1],
                            [8, 3.49],
                            [9, 3.43],
                            [9.5, 3.26],
                            [10, 0.01],
                            [10.5, 0.01],
                            [11, 3.03],
                            [13, 2.88],
                            [13.5, 4.61],
                            [14, 2.78],
                        ],
                        "max": 6,
                    },
                    {
                        "name": "T_DHW [°C]",
                        "points": [
                            [0, 50],
                            [6, 49],
                            [6.5, 47.2],
                            [7, 45.4],
                            [7.5, 43.6],
                            [8, 47.7],
                            [12, 47.1],
                            [13, 43.5],
                            [13.5, 56.3],
                            [14, 56.2],
                        ],
                        "max": 60,
                    },
                ],
                "marks": [{"t": 5.083, "text": "Sperre"}, {"t": 13.083, "text": "Anhebung"}],
            }
        ],
        "port_notes": {
            "SPOT_SERIES": "Bei Nulleinspeisung bei negativen Preisen bringt die Einspeisung in Stufen mit Börsenpreis unter 0 nichts; fehlt sie, ohne Wirkung.",
            "GRID": "§14a-Mindestleistung als Untergrenze von LIMIT_W, Einspeisegrenze und Nulleinspeisung bei negativem Börsenpreis; unverbunden = keine.",
            "SG_STATE": "−1 = unbekannt: der Planer folgt seinen eigenen Anforderungen.",
        },
        "invalid": "T_ROOM oder T_DHW von −273 heißt unbekannt: ohne Raumtemperatur gibt es keinen Plan (WHY no_room, VALID false); eine fehlende Speichertemperatur wird an ihrem unteren Schaltpunkt angenommen. Ohne T_OUT und T_OUT_FC gibt es keinen Plan (no_weather). Eine fehlende SUN_FC zählt als 0.",
        "start": "Nur die Saison (mit ihrer Hysterese) wird gespeichert. Der Plan selbst wird nach dem Start neu berechnet (bis er fertig ist: WHY wait).",
        "see": ["SG_READY", "HP_SIM", "ROOM_RAISE", "BATTERY_STRATEGY"],
    },
    "BATTERY_STRATEGY": {
        "description": "Wählt den Betriebsmodus eines Hausakkus aus Ladestand, Preisreihe und erwartetem Verbrauch: Eigenverbrauch, aus dem Netz laden in günstigen Stunden, die Ladung für eine teure Spitze halten und in der geplanten Strategie kein Laden oder Einspeisen. Mit verbundener PV-Prognose plant er per dynamischer Programmierung; ohne sie entscheidet eine Regel-Heuristik.\n\nDer Baustein gibt nur einen Modus aus: die Umsetzung auf einen Wechselrichter (Select-Entität, Modbus-Register) ist Verdrahtung im Plan. Er regelt nie die Nulleinspeisung (das macht der Speicher).",
        "function": [
            {
                "title": "Modi",
                "table": {
                    "head": ["MODE", "Name", "Bedeutung"],
                    "rows": [
                        ["0", "auto", "Eigenverbrauch."],
                        [
                            "1",
                            "grid_charge",
                            "Aus dem Netz laden (CHARGE), bis TARGET_SOC mit P_SET.",
                        ],
                        ["2", "hold", "Ladung halten, kein Entladen (HOLD)."],
                        ["3", "no_charge", "Nur Entladen (NO_CHARGE); nur geplante Strategie."],
                        [
                            "4",
                            "export",
                            "Ins Netz einspeisen; nur geplante Strategie und nur mit `allow_export`.",
                        ],
                    ],
                },
            },
            {
                "title": "Geplante Strategie (PV-Prognose verbunden)",
                "text": "Dynamische Programmierung über die Planerstufen: 8 h in 15 min, dann stündlich bis `horizon_h`. Die Modi 0 bis 4 werden auf 41 Ladestandspunkten von der Untergrenze (soc_min oder soc_reserve) bis soc_max geplant.",
                "sub": [
                    {
                        "title": "Kosten",
                        "text": "- Jede Stufe kostet ihren Netzaustausch auf dem Kontobuch: LOAD + TAKEN − PV; Überschuss zur entgangenen FEED_IN, Bezug zum Preis, Einspeisung zu FEED_IN bis `export_max_w`.\n- Dazu `cycle_ct` je entladene kWh und `switch_ct` je Moduswechsel.\n- Am Ende verbleibende Energie zählt mit dem Medianpreis abzüglich `cycle_ct`.",
                    },
                    {
                        "title": "Randbedingungen",
                        "text": "- Netzladen nur, wo `grid_charge` und MiSpeL es erlauben.\n- In Stufen, in denen ein höherer Planer (EV_PLAN) ein Auto aus dem Netz lädt (`hold`-Merker von TAKEN), wird nicht entladen, außer mit `ev_from_battery`.\n- Bei LIMIT ist das Netzladen auf LIMIT_W begrenzt.",
                    },
                    {
                        "title": "Neu planen",
                        "text": "Jede Stufe, bei geänderten Eingängen / Einstellungen, TAKEN oder PV (`slots.changed`) und wenn der Ladestand mehr als 3 % vom Verlauf abweicht. Der Modus der aktuellen Stufe kommt aus einem Vorausblick auf die gelösten Werte vom echten Ladestand (WHY plan:auto, plan:grid_charge, plan:hold, plan:no_charge, plan:export).",
                    },
                ],
            },
            {
                "title": "Regel-Heuristik (ohne PV-Prognose)",
                "text": "Abschnitte von `slot_min` über `horizon_h`. Die erste zutreffende Regel entscheidet:\n\n1. Negativer Preis (`neg_charge`): laden, oder halten, wenn Netzladen nicht erlaubt ist (rule:negative_price).\n2. In den günstigsten Abschnitten vor der teuren Spitze aus dem Netz laden, wenn der Preisunterschied die Verluste (`efficiency`) plus `spread_min` übersteigt und der Bedarf bis dahin nicht von Akku und PV_REST gedeckt ist: MODE 1 (rule:cheap_slot).\n3. Die Ladung durch günstigere Stunden halten, wenn sie nicht alle Spitzenstunden decken kann: MODE 2 (rule:hold_for_peak).\n4. Sonst Eigenverbrauch: MODE 0.\n\nDie Heuristik entlädt nie ins Netz.",
            },
            {
                "title": "MiSpeL und Netzladen",
                "text": "Netzladen braucht `grid_charge` und die folgende MiSpeL-Option. Die MiSpeL-Abrechnung (flat: jährliches Einspeisebudget; delimitation: Grün-/Grauanteil) ist noch nicht umgesetzt.",
                "table": {
                    "head": ["MiSpeL-Option", "Netzladen"],
                    "rows": [
                        ["exclusive", "Nie (Vorgabe)."],
                        ["delimitation", "Ja."],
                        ["flat", "Nur mit `pv_kwp`; ohne wirkt flat wie exclusive."],
                    ],
                },
            },
            {
                "title": "Grenzen und Haltezeit",
                "text": "- Bei LIMIT (§14a) ist P_SET höchstens LIMIT_W; unter 100 W hält der Baustein stattdessen (MODE 2, WHY limit).\n- Ein Modus bleibt mindestens `mode_hold_min`. Negativer Preis, HOLD_IN und fehlende Daten wirken sofort.\n- HOLD_IN hält die Ladung (Modus 2) sofort, z. B. während ein E-Auto schnell lädt.",
            },
            {
                "title": "WHY",
                "table": {
                    "head": ["Code", "Bedeutung"],
                    "rows": [
                        [
                            "plan:auto",
                            "Geplant: auto. Ebenso plan:grid_charge, plan:hold, plan:no_charge und plan:export.",
                        ],
                        [
                            "rule:cheap_slot",
                            "Heuristik: Netzladen in einem günstigen Abschnitt vor der Spitze.",
                        ],
                        ["rule:hold_for_peak", "Heuristik: Ladung für die Spitze halten."],
                        [
                            "rule:negative_price",
                            "Heuristik: negativer Preis (laden, oder halten, wenn Netzladen nicht erlaubt ist).",
                        ],
                        ["rule:self_consumption", "Heuristik: Eigenverbrauch."],
                        ["mode_hold", "Der alte Modus bleibt für `mode_hold_min`."],
                        ["hold_in", "HOLD_IN ist true."],
                        ["limit", "LIMIT lässt weniger als 100 W zum Laden: halten."],
                        [
                            "limit_invalid",
                            "Wie limit, aber das verbundene LIMIT ist ungültig (`invalid_inputs` safe).",
                        ],
                        ["no_data", "SOC fehlt oder weniger als zwei Preise: MODE 0, VALID false."],
                        ["off", "EN ist false: MODE 0."],
                        [
                            "en_invalid",
                            "Das verbundene EN ist ungültig (`invalid_inputs` safe): MODE 0.",
                        ],
                    ],
                },
            },
            {
                "title": "Felder von PLAN",
                "table": {
                    "head": ["Feld", "Inhalt"],
                    "rows": [
                        ["t0", "Beginn der ersten Stufe (s)."],
                        [
                            "n, step",
                            "Anzahl der feinen und groben Stufen und ihre Längen (900 s, 3600 s).",
                        ],
                        ["a", "Modus je Stufe."],
                        ["p", "Akkuleistung je Stufe (W)."],
                        ["s", "Ladestand je Stufenbeginn (%)."],
                        ["cost, saving", "Kosten und Ersparnis gegenüber keinem Akku (ct)."],
                        ["assumed", "Annahmen für fehlende Eingänge."],
                    ],
                },
            },
        ],
        "example": [
            {
                "text": "Stundenpreise ab jetzt: 10, 10, 40, 40, 40, 40 ct/kWh, danach 20 ct/kWh; LOAD 1000 W, Akku 10 kWh mit den Standardeinstellungen (MiSpeL exclusive, wenn nicht anders angegeben):",
                "table": {
                    "head": ["Fall", "MODE", "TARGET_SOC [%]", "P_SET [W]", "WHY"],
                    "rows": [
                        ["SOC 10 %, MiSpeL delimitation", "1", "100", "3000", "rule:cheap_slot"],
                        ["SOC 10 %", "0", "10", "0", "rule:self_consumption"],
                        ["SOC 50 %", "2", "50", "0", "rule:hold_for_peak"],
                        [
                            "SOC 50 %, jetzt ist die erste Spitzenstunde",
                            "0",
                            "50",
                            "0",
                            "rule:self_consumption",
                        ],
                        [
                            "SOC 50 %, Preis jetzt −5 ct, delimitation",
                            "1",
                            "100",
                            "3000",
                            "rule:negative_price",
                        ],
                        ["SOC 50 %, Preis jetzt −5 ct", "2", "50", "0", "rule:negative_price"],
                    ],
                },
            }
        ],
        "port_notes": {
            "LIMIT_W": "Standard 4200 W = 4,2 kW je Gerät. Mit EMS ist die garantierte Leistung die Summenformel (§14a), nicht 4,2 kW je Gerät.",
            "SPOT_SERIES": "Bei Nulleinspeisung bei negativen Preisen bringt die Einspeisung in Stufen mit Börsenpreis unter 0 nichts; fehlt sie, ohne Wirkung.",
            "GRID": "§14a-Mindestleistung als Untergrenze von LIMIT_W, Einspeisegrenze und Nulleinspeisung bei negativem Börsenpreis; unverbunden = keine.",
        },
        "invalid": "Ein fehlender SOC (auch unverbunden, −1) oder weniger als zwei Preise ergibt MODE 0 und VALID false (no_data). Ein unverbundenes PV wählt die Regel-Heuristik. Ein LIMIT_W unter 100 W hält statt Netzladen. Mit `invalid_inputs` safe (Vorgabe) zählt ein ungültiges LIMIT als aktiv (P_SET auf LIMIT_W begrenzt; WHY limit_invalid, wenn es hält) und ein ungültiges EN als aus (MODE 0, WHY en_invalid); mit `ignore` zählt LIMIT als nicht aktiv und EN als ein. Ein unverbundenes LIMIT oder EN behält seine Konstante (nicht begrenzt, freigegeben); ein verbundener Eingang, der beim Start noch keinen Wert hat, zählt als ungültig.",
        "start": "Der Modus, die Zeit im Modus und der Ziel-Ladestand werden gespeichert, sodass `mode_hold_min` nach einem Neustart weiterläuft. Der Plan wird neu berechnet.",
        "see": ["BAT_SIM", "THERMAL_PLAN"],
    },
    "STAGES": {
        "description": "Steuert einen Antrieb mit bis zu vier Stufen: Heizstab-Elemente über Schütze, Pumpen- oder Lüfterdrehzahlen, Verdichter- oder Lüftungsstufen oder einen stufenlosen Steller (**PCT**, Modus analog). Die Leistung kommt aus einem Überschussbudget (BUDGET, Verbraucherkette) oder aus einer Anforderung (DEMAND). Verzögerungen, Mindestzeiten, eine Einschaltgrenze und eine Temperaturgrenze schützen den Antrieb.",
        "function": [
            {
                "title": "Stufen und Schaltart",
                "text": "Einstellungen `stages` (1–4), Leistungen `p1`–`p4` und `switching`:",
                "table": {
                    "head": ["`switching`", "Stufe k", "Beispiel"],
                    "rows": [
                        ["cumulative", "Q1 … Qk sind ein.", "Heizstab 3×1 kW: 1, 2, 3 kW."],
                        [
                            "selector",
                            "Nur Qk ist ein (ein Stufenschalter); p_k ist die Leistung in Stufe k.",
                            "Pumpe mit 3 Drehzahlen.",
                        ],
                        [
                            "binary",
                            "Jede Kombination; die Stufe ist die Bitmaske Q1 = 1, Q2 = 2, Q3 = 4, Q4 = 8.",
                            "500 / 1000 / 2000 W → 0–3500 W in 500-W-Schritten.",
                        ],
                    ],
                },
            },
            {
                "title": "Budgetbetrieb (DEMAND unverbunden)",
                "text": "- Gewählt wird die größte Stufe, die ins BUDGET passt.\n- Ein kleiner Fehlbetrag (`hyst_w`) hält die Stufe.\n- REST = BUDGET − P_ON gibt den Rest weiter (Verbraucherkette).\n- Ein negatives BUDGET zählt als 0 W.\n- Mit P_ACT (≥ 0) zählt die gemessene Leistung für P_ON und REST.",
            },
            {
                "title": "Anforderungsbetrieb (DEMAND verbunden)",
                "text": "Für Pumpen und Lüfter ohne Überschusssteuerung.\n\n- DEMAND in % der höchsten Stufe: Stufe k ab k/n × 100 %, zurück erst `hyst_pct` darunter.\n- Oder als Stufennummer (`demand_unit`).\n- Ein ungültiges DEMAND schaltet aus.",
            },
            {
                "title": "Verzögerungen und Mindestzeiten",
                "text": "- Höherschalten wartet `up_delay_s`, Herunterschalten `down_delay_s`.\n- Seit dem letzten Wechsel müssen `hold_s` vergangen sein.\n- Ein Ausgang bleibt mindestens `min_on_s` ein und `min_off_s` aus.\n- `max_starts_h` begrenzt die Einschaltungen je Stunde (Verschleiß; 0 = keine Grenze).",
            },
            {
                "title": "Sicherheit und Übersteuerung",
                "text": "- T ≥ T_MAX schaltet sofort aus, bis T ≤ T_MAX − `t_hyst`.\n- Ein ungültiges T und EN false schalten ebenfalls sofort aus (Mindest-Einschaltzeiten gelten dann nicht).\n- T unverbunden = 0 °C: keine Temperaturgrenze durch YAAC. Beim Heizstab muss der eigene Thermostat den Speicher begrenzen.\n- FORCE = höchste Stufe / 100 % sofort (ohne Verzögerung beim Höherschalten); Mindestzeiten, T_MAX und LIMIT gelten weiter.\n- LIMIT (§14a): höchstens max(BUDGET, LIMIT_W); eine Stufe darüber wird sofort reduziert, ohne Verzögerungen und Mindestzeiten.",
            },
            {
                "title": "Analogbetrieb",
                "text": "PCT wird aus BUDGET / höchster Leistung oder aus DEMAND berechnet, abgerundet auf `pct_step`, 0 unter `pct_min`, und höchstens alle `hold_s` geändert. Q1 ist der Freigabekontakt.",
            },
            {
                "title": "Installation von Heizstäben",
                "text": "- Schütze (AC-1) verwenden, nie das Relais einer Zwischensteckdose.\n- Der Sicherheitstemperaturbegrenzer bleibt fest verdrahtet.\n- Einphasige Elemente über 4,6 kVA je Phase sind nicht zulässig.\n- Schwingungspaketsteller verwenden, keine Phasenanschnittsteller.",
            },
        ],
        "timing": [
            {
                "title": "Kumulativ 3 × 1 kW, up_delay_s = down_delay_s = 30 s, hyst_w = 100 W",
                "unit": "s",
                "steps": 180,
                "signals": [
                    {
                        "name": "BUDGET",
                        "points": [
                            [0, 0],
                            [0, 2500],
                            [40, 2500],
                            [40, 1950],
                            [100, 1950],
                            [100, 1800],
                            [180, 1800],
                        ],
                        "max": 3000,
                    },
                    {
                        "name": "STAGE",
                        "points": [[0, 0], [30, 0], [30, 2], [130, 2], [130, 1], [180, 1]],
                        "max": 3,
                    },
                ],
                "marks": [{"t": 30, "text": "up_delay_s"}, {"t": 130, "text": "down_delay_s"}],
            }
        ],
        "example": [
            {
                "text": "Heizstab 3 × 1 kW, `switching` cumulative, Standardverzögerungen (`up_delay_s` 30, `down_delay_s` 30, `hold_s` 60, `hyst_w` 100), T unter T_MAX:",
                "table": {
                    "head": ["t [s]", "BUDGET [W]", "STAGE", "P_ON [W]", "REST [W]", "Bemerkung"],
                    "rows": [
                        ["0", "2500", "0", "0", "2500", "`up_delay_s` läuft"],
                        ["30", "2500", "2", "2000", "500", "Größte Stufe, die passt"],
                        [
                            "40",
                            "1950",
                            "2",
                            "2000",
                            "−50",
                            "Fehlbetrag 50 W innerhalb `hyst_w`: Stufe bleibt",
                        ],
                        [
                            "100",
                            "1800",
                            "2",
                            "2000",
                            "−200",
                            "Fehlbetrag über `hyst_w`: `down_delay_s` läuft",
                        ],
                        ["130", "1800", "1", "1000", "800", "Stufe 1 (Q1)"],
                    ],
                },
            }
        ],
        "port_notes": {
            "T": "Unverbunden = 0 °C (keine Grenze durch YAAC); ein ungültiges T schaltet den Antrieb aus.",
            "LIMIT": "Höchstens max(BUDGET, LIMIT_W); eine Stufe darüber wird sofort reduziert, auch mit FORCE.",
        },
        "invalid": "Ein ungültiges BUDGET zählt als 0 W und REST ist ungültig. Ein verbundenes, aber ungültiges DEMAND schaltet den Antrieb aus. Ein ungültiges T oder T_MAX schaltet aus (Temperaturgrenze aktiv). Ein ungültiges FORCE zählt als false und ein ungültiges P_ACT als nicht gemessen. Mit `invalid_inputs` safe (Vorgabe) zählt ein ungültiges LIMIT als aktiv (eine Stufe über max(BUDGET, LIMIT_W) wird sofort reduziert) und ein ungültiges EN als aus (schaltet sofort ab); mit `ignore` zählt LIMIT als nicht aktiv und EN als ein. Ein unverbundenes LIMIT oder EN behält seine Konstante (nicht begrenzt, freigegeben); ein verbundener Eingang, der beim Start noch keinen Wert hat, zählt als ungültig.",
        "start": "Die Ausgänge, die Laufzeiten der Ausgänge (Mindest-Ein-/Ausschaltzeiten) und die Einschaltungen der letzten Stunde werden gespeichert: nach einem Neustart behält der Antrieb seine Stufe und die Mindestzeiten laufen weiter.",
        "see": ["SG_READY"],
    },
    "HP_SIM": {
        "description": "Simulierte Wärmepumpe mit Warmwasserspeicher und Haus. Sie ist ein Simulationsmodell, kein Treiber für ein echtes Gerät: die SG-Ready-Kontakte SG1 / SG2 (von [[SG_READY]]) wählen den Zustand, Leistung, Wärme und Temperaturen kommen heraus. Anlagen, Backtests und Prüfstände nutzen sie anstelle der echten Wärmepumpe.",
        "function": [
            {
                "title": "SG-Ready-Zustände",
                "text": "Die Kontakte werden zu einem Zustand (STATE) dekodiert; `swap` tauscht SG1 und SG2 wie bei SG_READY.",
                "table": {
                    "head": ["Zustand", "Verhalten"],
                    "rows": [
                        ["1 Sperre", "Verdichter sofort aus; ein Start ist blockiert."],
                        ["2 Normal", "Normale Sollwerte."],
                        [
                            "3 Anhebung",
                            "Höhere Sollwerte: Speicher auf dhw_set + boost_dhw_k, Vorlauf + boost_flow_k bei schlechterer Arbeitszahl.",
                        ],
                        [
                            "4 Zwang",
                            "Wie Anhebung, mit force_dhw_k und dem Heizstab force_heater_w.",
                        ],
                    ],
                },
            },
            {
                "title": "Warmwasser und Räume",
                "text": "- Warmwasser hat Vorrang: Zweipunktregelung zwischen dhw_set − dhw_hyst und dhw_set. Bei Anhebung / Zwang beginnt das Laden 1 K unter dem angehobenen Sollwert.\n- Die Räume werden auf T_SET + ROOM_OFS geheizt. Für die Raumanhebung bei Anhebung / Zwang SG_READY.ROOM_OFS hier verdrahten; ein `room_ofs_k` des Parameters `heat_pump` aus einem älteren Plan hebt sie weiter selbst an.\n- Die Wärmeleistung moduliert bis mod_min_pct der Leistung herunter und taktet darunter mit min_run_min / min_off_min.\n- T_FLOW ist die Speichertemperatur + 5 K beim Laden, sonst die Heizkurve.",
            },
            {
                "title": "Modell und Zeit",
                "text": "- Gebäude (Einstellungs-Baustein der Art Gebäude, tau_h und k_h nötig) und Wärmepumpe (Art Wärmepumpe) nutzen dasselbe Modell wie der Planer.\n- Der Baustein rechnet in Schritten von `step_s` (simulierte Sekunden); `time_scale` > 1 läuft schneller als die Uhr, für Prüfstände.\n- Nach einer Lücke von mehr als 2000 Schritten bleibt der Zustand stehen.\n- `noise_k` legt Rauschen auf T_ROOM.",
            },
            {
                "title": "Betriebsart (MODE)",
                "table": {
                    "head": ["MODE", "Bedeutung"],
                    "rows": [["0", "Aus"], ["1", "Heizen"], ["2", "Warmwasser"], ["3", "Heizstab"]],
                },
            },
        ],
        "timing": [
            {
                "title": "Sprungantwort (aus einem Lauf): normal, Anhebung bei 1 h, Sperre bei 3 h, wieder normal bei 4 h; house_10kw, hp_10kw, 0 °C außen, Speicher 50 °C",
                "unit": "h",
                "steps": 6,
                "signals": [
                    {
                        "name": "STATE",
                        "points": [[0, 2], [1, 2], [1, 3], [3, 3], [3, 1], [4, 1], [4, 2], [6, 2]],
                        "max": 3,
                    },
                    {
                        "name": "P_EL [kW]",
                        "points": [
                            [0, 2.11],
                            [0.5, 2.59],
                            [1, 2.8],
                            [1, 5.44],
                            [1.25, 3.28],
                            [2, 3.5],
                            [2.75, 3.43],
                            [3, 3.43],
                            [3, 0.02],
                            [4, 0.02],
                            [4, 3.22],
                            [5, 3.33],
                            [6, 3.15],
                        ],
                        "max": 6,
                    },
                    {
                        "name": "T_FLOW [°C]",
                        "points": [
                            [0, 38.3],
                            [1, 38.3],
                            [1, 54.8],
                            [1.25, 43.3],
                            [3, 43.3],
                            [3, 38.3],
                            [6, 38.3],
                        ],
                        "max": 60,
                    },
                    {
                        "name": "T_DHW [°C]",
                        "points": [[0, 50], [1, 49.8], [1.25, 56.2], [3, 55.9], [6, 55.3]],
                        "max": 60,
                    },
                ],
                "marks": [
                    {"t": 1, "text": "Anhebung"},
                    {"t": 3, "text": "Sperre"},
                    {"t": 4, "text": "normal"},
                ],
            }
        ],
        "example": [
            {
                "title": "Anhebung, Sperre und normal (derselbe Lauf)",
                "text": "Der Heizbetrieb (MODE 1) hält den Raum bei etwa 21 °C. Die Anhebung startet die Warmwasserladung (MODE 2): der Vorlauf ist die Speichertemperatur + 5 K bei schlechterem COP, der Speicher wird auf dhw_set + boost_dhw_k geladen, danach heizt die Wärmepumpe die Räume wieder, mit angehobener Vorlauftemperatur (COP 2,47 statt 2,70). Die Sperre stoppt den Verdichter sofort (MODE 0, nur 15 W bleiben).",
                "table": {
                    "head": [
                        "t [h]",
                        "STATE",
                        "MODE",
                        "P_EL [W]",
                        "Q [W]",
                        "COP",
                        "T_FLOW [°C]",
                        "T_ROOM [°C]",
                        "T_DHW [°C]",
                    ],
                    "rows": [
                        ["0.00", "2 normal", "1", "2106", "5516", "2.70", "38.3", "21.00", "50.0"],
                        [
                            "1.00",
                            "3 Anhebung",
                            "2",
                            "5437",
                            "11250",
                            "2.09",
                            "54.8",
                            "20.88",
                            "49.8",
                        ],
                        [
                            "1.25",
                            "3 Anhebung",
                            "1",
                            "3281",
                            "7963",
                            "2.47",
                            "43.3",
                            "20.86",
                            "56.2",
                        ],
                        [
                            "2.00",
                            "3 Anhebung",
                            "1",
                            "3500",
                            "8504",
                            "2.47",
                            "43.3",
                            "20.83",
                            "56.1",
                        ],
                        ["3.00", "1 Sperre", "0", "15", "0", "0", "38.3", "20.85", "55.9"],
                        ["4.00", "2 normal", "1", "3216", "8511", "2.70", "38.3", "20.83", "55.7"],
                    ],
                },
            }
        ],
        "invalid": "Bei ungültigem T_OUT halten die Ausgänge ihre letzten Werte und VALID ist false. Dasselbe gilt, solange das Gebäudemodell (tau_h, k_h) oder die Wärmepumpen-Einstellungen fehlen oder ungültig sind.",
        "start": "Raum- und Speichertemperatur, Verdichterzustand und der Lade-Zustand des Speichers werden gespeichert: die Simulation läuft nach einem Neustart weiter.",
        "see": ["SG_READY", "THERMAL_PLAN", "BAT_SIM", "EV_SIM"],
    },
    "BAT_SIM": {
        "description": "Simulierter Hausakku. Er ist ein Simulationsmodell, kein Treiber für ein echtes Gerät: er regelt den Eigenverbrauch selbst und folgt dem MODE von [[BATTERY_STRATEGY]]. GRID schließt die Hausbilanz einer Simulation.",
        "function": [
            {
                "title": "Modi",
                "text": "r = LOAD − PV ist der Rest (positiv: das Haus braucht Leistung).",
                "table": {
                    "head": ["MODE", "Verhalten"],
                    "rows": [
                        ["0 auto", "Laden aus Überschuss, Entladen in den Bedarf."],
                        [
                            "1 Netzladen",
                            "Laden mit P_SET (oder p_charge_w) bis TARGET_SOC, unabhängig von r. Am Ziel: halten, Überschuss lädt weiter.",
                        ],
                        ["2 halten", "Kein Entladen; Überschuss lädt weiter."],
                        ["3 nicht laden", "Kein Laden; Bedarf entlädt weiter."],
                        [
                            "4 einspeisen",
                            "Entladen mit P_SET (oder p_discharge_w) unabhängig vom Bedarf.",
                        ],
                    ],
                },
            },
            {
                "title": "Regelung und Grenzen",
                "text": "- Die Eigenverbrauchsregelung folgt dem Rest LOAD − PV mit einer Verzögerung erster Ordnung `tau_s`.\n- Grenzen soc_min / soc_reserve / soc_max, Leistungen, Wirkungsgrad (√ für Laden und Entladen) und Standby-Verlust kommen von einem Einstellungs-Baustein der Art Akku. Kein Modus lädt schneller als p_charge_w.\n- P_SET ist ein Betrag in W: unverbunden (−1) = höchste Leistung des Modus, 0 = 0 W.\n- GRID = LOAD − PV + P_BAT (+ = Bezug).\n- `time_scale` > 1 läuft schneller als die Uhr; der Rechenschritt ist `step_s`.",
            },
        ],
        "example": [
            {
                "text": "10-kWh-Akku mit den Standardeinstellungen (p_charge_w = p_discharge_w = 3000 W), `tau_s` 0, SOC 50 %:",
                "table": {
                    "head": ["PV [W]", "LOAD [W]", "MODE", "P_SET [W]", "P_BAT [W]", "GRID [W]"],
                    "rows": [
                        ["0", "1000", "0", "-", "−1000", "0"],
                        ["4000", "1000", "0", "-", "3000", "0"],
                        ["4000", "1000", "3", "-", "0", "−3000"],
                        ["0", "1000", "2", "-", "0", "1000"],
                        ["0", "1000", "1", "1500", "1500", "2500"],
                        ["4000", "1000", "4", "2000", "−2000", "−5000"],
                    ],
                },
            }
        ],
        "invalid": "Bei ungültigem PV oder LOAD rechnet der Akku mit 0 W für den fehlenden Wert weiter und VALID ist false. Ein ungültiges MODE zählt als 0.",
        "start": "Ladestand, Akkuleistung und die Energiezähler E_IN / E_OUT werden gespeichert. Nach einer Lücke von zu vielen Schritten (Neustart) bleibt der Zustand stehen.",
        "see": ["BATTERY_STRATEGY", "HP_SIM", "EV_SIM"],
    },
    "EV_SIM": {
        "description": "Simuliertes Auto mit Wallbox. Es ist ein Simulationsmodell, kein Treiber für ein echtes Gerät: es lädt mit dem angebotenen Strom und den angebotenen Phasen, fährt laut Wochenprogramm weg und kommt mit weniger Ladung zurück.",
        "function": [
            {
                "title": "Ladeleistung",
                "text": "- Das Auto nimmt min(AMPS, car_amps_max) × volt × min(PHASES, car_phases) nach einer Rampe (`ramp_s`).\n- Nichts unter 6 A oder wenn voll.\n- Über `taper_soc` sinkt die Leistung linear auf 10 % bei 100 %.\n- Kapazität, Wirkungsgrad und volt kommen von einem Einstellungs-Baustein der Art Wallbox an CFG.",
            },
            {
                "title": "Fahrten und Stecker",
                "text": "- Das Auto ist laut `home_program` weg (Wochenprogramm, 1 = zu Hause, 0 = weg; leer = immer zu Hause) und kommt mit `trip_kwh` weniger zurück.\n- PLUG false steckt es aus (CONNECTED false).\n- E zählt die Energie des Ladevorgangs seit dem Einstecken.",
            },
            {
                "title": "Phasenwechsel",
                "text": "Ein PHASES-Wechsel unter Last setzt die Box 60 s auf FAULT, wie es echte Boxen tun. Er prüft die Einstellung phase_pause_s der Ladestation.",
            },
            {
                "title": "Zeit",
                "text": "`time_scale` > 1 läuft schneller als die Uhr; der Rechenschritt ist `step_s`.",
            },
        ],
        "example": [
            {
                "text": "Beharrungsleistung nach der Rampe, `taper_soc` 90 %, 230 V:",
                "table": {
                    "head": ["AMPS", "PHASES", "car_phases", "SOC [%]", "P [W]"],
                    "rows": [
                        ["16", "3", "3", "50", "11040"],
                        ["10", "1", "3", "50", "2300"],
                        ["16", "3", "1", "50", "3680"],
                        ["5", "3", "3", "50", "0"],
                        ["16", "3", "3", "95", "6072"],
                    ],
                },
            }
        ],
        "invalid": "Ein ungültiges AMPS zählt als 0 A, ein ungültiges PHASES als 3, ein ungültiges ENABLE als false und ein ungültiges PLUG als true.",
        "start": "Ladestand, Leistung, Energie des Ladevorgangs, Zustand zu Hause / eingesteckt und eine laufende FAULT-Zeit werden gespeichert.",
        "see": ["BAT_SIM", "HP_SIM"],
    },
}
