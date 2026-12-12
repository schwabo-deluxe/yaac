# ruff: noqa: E501  (text data)
"""Dokumentation der Jalousie-Bausteine (Deutsch); Englisch in ``en_blinds``. Format: siehe ``docs``."""

from __future__ import annotations

from typing import Any

# Schaltpunkte der Beschattung (ein Schritt = 5 min): Bedingungen 5 min wahr (ignoriert), dann 35 min
_SHADE_WAVE = "00000" + "1" * 11 + "0" * 8
_COND_WAVE = "010" + "1" * 7 + "0" * 14

# ein Zucken (ein Schritt = 0,05 s)
_UP = "1" + "0" * 19
_DOWN = "0" * 5 + "1" * 6 + "0" * 9

# Fahrt von CONFIRM_JOG (ein Schritt = 0,1 s)
_JOG_DOWN = "".join(
    "1" if i in {*range(0, 20), 25, 26, 29, 30, 36, 37, 40, 41, 47, 48, 51, 52} else "0"
    for i in range(80)
)
_JOG_UP = "".join(
    "1"
    if i in {*range(20, 25), 27, 28, *range(31, 36), 38, 39, *range(42, 47), 49, 50, *range(53, 73)}
    else "0"
    for i in range(80)
)
_JOG_BUSY = "1" * 78 + "0" * 2
_JOG_AUTO = "0" * 78 + "1" + "0"

DOCS: dict[str, dict[str, Any]] = {
    "BLINDS": {
        "description": "Die Automatik aller Jalousien eines Raums in einem Baustein (bis zu 8 Jalousien): Sonnenschutz mit Lamellen, die der Sonne folgen (Cut-off), Fenstergeometrie (Überstand, Seitenwände), Hitze- und Wintermodus, Handfahrt, Tür, Privatsphäre, Schließen auf Abruf, Windwächter, Nacht-Halt und Profile. Er ist die Zustandsmaschine der Jalousie-Vorlage mit der Dunkelheitserkennung, dem Speicher „Beschatten jetzt“, den Profilen und dem Gruppenstatus darum herum.\n\nDer Baustein liest die Raumsensoren aus dem Bündel **env**, die Geometrie aus **facade** ([[FACADE]]) und die Einstellungen aus **cfg** ([[CFG]], Art blind) und schreibt selbst keine Entitäten: Positionen und Lamellen verlassen ihn im Bündel **status**, das auf [[COVER]]-Bausteine entbündelt wird ([[UNPACK]]). Die COVER-Bausteine melden die Position jeder Jalousie über `pos_<name>` in `env` zurück; daran erkennt der Baustein eine Handfahrt.\n\nPositionen wie in Home Assistant: 0 = zu, 100 = offen.",
        "function": [
            {
                "title": "Überblick",
                "text": "- Der Baustein braucht den Sonnenstand (`elev` und `az` in `env`). Ohne ihn läuft nichts und alle Ausgänge behalten ihre letzten Werte.\n- `pos_<name>` und `tilt_<name>` in `status` sind ungültig, solange die Automatik die Jalousie nicht fährt (vor dem ersten Befehl, bei einer Handposition); der COVER-Baustein schreibt dann nichts.\n- Ein COVER-Baustein schreibt nur geänderte Werte. Damit dieselbe Position oder derselbe Lamellenwinkel nach einem neuen Herunterfahren erneut gesendet wird, wechselt der Baustein den Wert um 0,4 % (`pos` und `tilt` können um diesen Betrag vom gewollten Wert abweichen).\n- Einstellungen, Sensoren und Zustände gelten je Jalousie; die Zustände je Jalousie bleiben erhalten (Remanenz).",
                "sub": [
                    {
                        "title": "Raumsensoren (env)",
                        "text": "`env` ist ein Bündel ([[PACK]]) der Raumsensoren. Ein fehlender (nicht verdrahteter) Schlüssel nimmt den Wert der letzten Spalte; ein vorhandener, aber ungültiger Schlüssel (null) bedeutet einen ungültigen Sensor, das ist etwas anderes. Ein Schlüssel mit `_<name>` am Ende gilt nur für diese Jalousie (z. B. `gust_left` = der Wind dieser Fassade); Schlüssel, die mit `pos_` und `door_` beginnen, werden so nicht abgebildet.",
                        "table": {
                            "head": ["Schlüssel", "Bedeutung", "Wenn fehlend"],
                            "rows": [
                                ["elev", "Sonnenhöhe in Grad (nötig)", "-"],
                                ["az", "Sonnen-Azimut in Grad (nötig)", "-"],
                                [
                                    "t_max",
                                    "Höchsttemperatur der nächsten Stunden (Vorhersage) in °C",
                                    "30",
                                ],
                                [
                                    "sun",
                                    "Globale Einstrahlung in W/m²; ungültig gilt als sonnig",
                                    "1000",
                                ],
                                ["t_room", "Raumtemperatur in °C", "0"],
                                ["presence", "Bewegung oder Anwesenheit im Raum", "falsch"],
                                [
                                    "home",
                                    "Personen zu Hause (1 oder mehr = jemand ist zu Hause; ungültig gilt als zu Hause)",
                                    "1",
                                ],
                                [
                                    "gust",
                                    "Windböen in km/h; verdrahtet, aber ungültig = keine Winddaten",
                                    "0",
                                ],
                                ["heating", "Über 0 = Heizung aktiv (Wintermodus)", "0"],
                                [
                                    "t_out",
                                    "Außentemperatur in °C (Frostschutz mit `t_frost`); ungültig behält den Frostzustand",
                                    "kein Frost",
                                ],
                                [
                                    "rain",
                                    "Es regnet (Einfahren mit `rain_retract`, Vereisung mit `ice_hold`)",
                                    "false",
                                ],
                                [
                                    "wet",
                                    "Draußen nass oder feucht (nur für den Vereisungs-Halt `ice_hold`)",
                                    "false",
                                ],
                                [
                                    "wind_ok",
                                    "0 = keine Winddaten (z. B. die Vorhersage konnte nicht geholt werden), 1 = in Ordnung",
                                    "1",
                                ],
                                [
                                    "door",
                                    "Türkontakt oder Bewegung; gilt für die Jalousien mit door = true",
                                    "falsch",
                                ],
                                [
                                    "door_<name>",
                                    "Tür nur dieser Jalousie, unabhängig von ihrem Türschalter",
                                    "door",
                                ],
                                [
                                    "pos_<name>",
                                    "Position jeder Jalousie, vom zugehörigen COVER-Baustein zurückgemeldet",
                                    "unbekannt",
                                ],
                                [
                                    "anyone",
                                    "Jemand ist zu Hause; falsch beendet „Beschatten jetzt“",
                                    "unbekannt (kein Zurücksetzen)",
                                ],
                                [
                                    "day",
                                    "Wahr = Tag; falsch (Nacht) beendet „Beschatten jetzt“",
                                    "elev >= elev_night",
                                ],
                                [
                                    "dark",
                                    "Wahr = draußen dunkel (man sieht hinein); gewinnt gegen die Erkennung des Bausteins",
                                    "erkannt, siehe Nacht-Halt und Dunkelheit",
                                ],
                            ],
                        },
                    },
                    {
                        "title": "Die Jalousien (blinds)",
                        "text": "`blinds` ist eine JSON-Liste mit einem Eintrag je Jalousie, höchstens 8. Eine ungültige Liste wird durch eine Jalousie namens blind mit window 1 ersetzt.",
                        "table": {
                            "head": ["Feld", "Bedeutung"],
                            "rows": [
                                [
                                    "name",
                                    "Buchstaben und Ziffern, beginnt mit einem Buchstaben, bis zu 20 Zeichen, eindeutig. Er ist das Suffix der Status-Schlüssel (`pos_<name>`, ...) und von `pos_<name>` in `env`",
                                ],
                                [
                                    "window",
                                    "Ganze Zahl >= 0: Nummer des Fensters im Fassaden-Baustein, dessen Scheibe diese Jalousie deckt; 0 = keine Scheibengeometrie",
                                ],
                                [
                                    "door",
                                    "true = die `door` aus `env` sperrt diese Jalousie (sie fährt hoch, solange die Tür aktiv ist); Standard false",
                                ],
                                [
                                    "override",
                                    "Eigene Einstellungen dieser Jalousie: Schlüssel der Art blind mit Zahlen oder true/false (siehe Einstellungen)",
                                ],
                            ],
                        },
                    },
                    {
                        "title": "Einstellungen",
                        "text": "Die Einstellungen der Jalousie (Schlüssel der [[CFG]]-Art blind) kommen in Schichten; eine spätere Schicht überschreibt eine frühere:\n\n1. die Standardwerte der Art\n2. der Eingang `cfg`\n3. die eigenen Einstellungen der Jalousie (`override` in `blinds`)\n4. das aktive Profil (`set` in `profiles`)\n5. „Beschatten jetzt“ (solange sein Speicher an ist)\n\nNur Zahlen und wahr/falsch bekannter Schlüssel werden übernommen, alles andere wird ignoriert.",
                    },
                ],
            },
            {
                "title": "Sonnenschutz",
                "text": "Die Jalousie beschattet, wenn die Sonnenbedingungen eine Weile bestanden haben, und fährt wieder hoch, wenn sie eine Weile weg waren. Beschatten heißt: auf `pos_shade` fahren (Standard 0 = unten) und die Lamellen so stellen, dass direkte Sonne draußen bleibt.",
                "sub": [
                    {
                        "title": "Bedingungen",
                        "text": "Alle diese müssen wahr sein:\n\n- die Sonne steht auf der Fassade: ihr Azimut liegt zwischen `az_from` und `az_to` (leer = `facade_az` - 90 bis + 90 Grad, auch durch Nord; das `facade_az` des Fassaden-Bausteins gewinnt gegen die Einstellung)\n- `elev` ist mindestens `elev_min`\n- es ist sonnig: `sun` ist mindestens `sun_min` (mit `sun_light_min` über 0 zählt der kleinere von beiden, und eine Einstrahlung dazwischen ist leichte Beschattung mit um `tilt_light` offeneren Lamellen); ein ungültiges `sun` gilt als sonnig\n- es ist heiß und die Sonne erreicht die Scheibe: `t_max` ist mindestens `t_max_min` oder `t_room` mindestens `t_room_min`, und direkte Sonne erreicht mindestens `sunlit_min` der Scheibe (nur mit einem Fassadenfenster; 0 = ignorieren). Mit Hitzemodus (`t_heat_min` über 0) genügt stattdessen ein `t_max` oder `t_room` von mindestens `t_heat_min`, auch ohne direkte Sonne auf der Scheibe",
                    },
                    {
                        "title": "Schaltpunkte",
                        "text": "Die Bedingungen müssen `t_on_min` (Standard 10) bestehen, bevor die Jalousie beschattet, und `t_off_min` (Standard 30) weg sein, bevor die Beschattung endet. Kürzere Wechsel werden ignoriert. Ein Wechsel des aktiven Profils überspringt diese Verzögerungen. An einem Schaltpunkt:\n\n- ein Schaltpunkt beendet immer ein close; der Beginn der Beschattung beendet immer eine Handposition, das Ende der Beschattung nur, wenn `keep_hand_on_shade_end` aus ist\n- am Ende der Beschattung bleibt die Jalousie unten mit den Lamellen auf `tilt_after` (Zustand tilted; `hold_after_shade`), außer sie wurde von Hand verstellt\n- ist am Ende der Beschattung noch jemand im Raum (Anwesenheit innerhalb `t_release_min`), es dunkel und kein Windwächter aktiv: die Jalousie bleibt aus Privatsphäre unten und `push` trägt den Text `privacy`\n- ein Nacht-Halt endet bei Tag\n- die Halte (manueller Privatsphäre-Halt, Profil-Halt `hold_closed`) ignorieren Schaltpunkte",
                    },
                    {
                        "title": "Lamellen (Cut-off)",
                        "text": "Mit `tilt_track` an folgen die Lamellen der Sonne: der offenste Winkel, der direkte Sonne noch abhält. Aus dem Profilwinkel p der Sonne auf der Fassade (tan p = tan(elev) / cos(az - facade_az)) halten Lamellen mit dem Verhältnis `slat_ratio` sie ab ab asin(`slat_ratio` x cos p) - p, plus die Sicherheit `tilt_margin`. Der Winkel wird linear von `slat_deg_closed` (0 %) bis `slat_deg_open` (100 %) in Prozent umgerechnet und auf `tilt_min` .. `tilt_max` begrenzt (50 % bei Lamellen, die in beide Richtungen schließen: -80 Grad bei 100 %). Ohne direkte Sonne auf Fassade oder Scheibe gehen die Lamellen auf den offensten Wert. Mit `tilt_track` aus gilt `tilt_shade`. Der Hitzemodus ohne direkte Sonne auf der Scheibe nimmt `tilt_heat`.\n\nDie Lamellen werden gestellt, sobald die Position erreicht ist (innerhalb 2 %, spätestens 90 s nach dem Befehl). Danach wird ein neuer Winkel höchstens alle `t_tilt_min` (Standard 10 min) gesendet und nur, wenn er sich um `tilt_step` unterscheidet, eine Grenze erreicht oder die Sonne durchlässt (die Sicherheit ist aufgebraucht). Eine Änderung von `tilt_ofs` wird sofort gesendet.\n\n`tilt_ofs` ist eine Korrektur in Prozentpunkten (+ = mehr Beschattung = Lamellen weiter geschlossen, - = offener, begrenzt auf +-100); sie gilt, solange die Automatik beschattet, z. B. der gelernte Versatz von [[SHADE_LEARN]] plus die heutige Korrektur.",
                    },
                    {
                        "title": "Position und Lamellen in den anderen Zuständen",
                        "text": "- close, Anwesenheits-Privatsphäre und manueller Privatsphäre-Halt: Lamellen 0 % (zu); die Position ist 0 bei close und Privatsphäre-Halt, `pos_shade` bei Anwesenheits-Privatsphäre\n- tilted (nach der Beschattung): `pos_shade`, Lamellen `tilt_after` (Standard 50 %)\n- Profil-Halt `hold_closed`: `hold_pos` und `hold_tilt`\n- sonst, ohne Grund unten zu bleiben: hoch (100 %)",
                    },
                ],
            },
            {
                "title": "Fenstergeometrie",
                "text": "Mit einem Fassaden-Baustein ([[FACADE]]) an `facade` und `window` je Jalousie berechnet der Baustein den Anteil der Scheibe in direkter Sonne (`lit` in `status`, 0 bis 1): die Balkondecke beschattet die Scheibe oberhalb von `ovh_height` - `ovh_depth` x tan(Profilwinkel), die Seitenwand auf der Sonnenseite beschattet die Scheibe unterhalb ihrer Höhe minus der Reichweite des Sonnenstrahls; der Anteil wird über 16 Streifen quer über die Scheibe berechnet. Die Sonne muss mindestens `sunlit_min` (Standard 0,1) der Scheibe erreichen, sonst beschattet die Jalousie nicht, außer im Hitzemodus (dort gehen die Lamellen auf `tilt_heat`). Ohne Balkon oder Fensterhöhe gilt die Scheibe als voll besonnt, solange die Sonne auf der Fassade steht. Das `facade_az` des Fassaden-Bausteins gewinnt gegen das `facade_az` der Einstellungen.\n\nDachfenster: `tilt_deg` (Fassaden-Baustein oder Einstellungen; Standard 90 = senkrechte Wand) ist die Neigung der Scheibe aus der Waagerechten. Die Sonne zählt auf der Scheibe, wenn sie vor der geneigten Scheibe steht (die Normale zeigt nach `facade_az` und 90 - `tilt_deg` Grad über den Horizont), gleich welcher Azimut, außer `az_from` / `az_to` sind gesetzt. Ein geneigtes Fenster ignoriert die Balkongeometrie (die Scheibe gilt als ganz oder gar nicht besonnt) und hat keinen Lamellen-Cut-off: `tilt_track` ausschalten. Bei 90 sind die Ergebnisse genau die einer Wand.",
            },
            {
                "title": "Hitze- und Wintermodus",
                "text": "- **Hitzemodus** (`t_heat_min` über 0): ab einem `t_max` oder `t_room` von `t_heat_min` beschattet die Jalousie, wenn die Sonne auf der Fassade steht, auch ohne direkte Sonne auf der Scheibe, mit den Lamellen auf `tilt_heat`.\n- **Wintermodus**: solange die Heizung als aktiv gilt (`heating` über 0, und `t_heating_min` Minuten länger, nachdem sie zuletzt an war), öffnen sich die Beschattungslamellen um `heat_gain` (Standard 0,5) des Wegs zu `tilt_max` (solarer Wärmegewinn); 0 = aus.",
            },
            {
                "title": "Handfahrt",
                "text": "Eine Jalousie gilt als von Hand verstellt, wenn 2 Minuten nach dem letzten Befehl ihre gemeldete Position (`pos_<name>`) um mehr als 5 % vom Befehl abweicht. Die Automatik wartet dann: `pos` und `tilt` sind ungültig und `hand` ist wahr. Eine Handfahrt beendet auch close und den Zustand tilted. Fahrten bis 15 s nach einer Wandschalter-Geste (Privatsphäre-Halt, `auto`, `now`) sind die Geste selbst, keine Handposition.\n\nEine Handposition endet:\n\n- mit einer steigenden Flanke an `auto` oder `now`, oder wenn ein Profil-Halt (`hold_closed`) beginnt\n- an einem Schaltpunkt (siehe oben, `keep_hand_on_shade_end`)\n- wenn nach der letzten Bewegung und der Fahrt `t_release_min` (Standard 60) lang niemand anwesend war\n- wenn alle gegangen sind (`home` unter 1 für `t_away_min`), falls `hand_end_on_leave` an ist\n- wenn sie ganz nach oben gefahren wird und `auto_on_end` an ist\n- nach `hand_wind_max_h` Stunden Wind (siehe Windwächter)\n\nDie Jalousie fährt dann wieder auf das Ziel der Automatik. Nachts bleibt sie stehen (siehe Nacht-Halt).",
            },
            {
                "title": "Tür",
                "text": "Solange `door` aktiv ist (bei einer Jalousie mit door = true, oder `door_<name>`) und `t_door_min` (Standard 5) Minuten danach, fährt die Jalousie hoch und wird nicht wieder abgesenkt; danach kehrt sie auf ihr Ziel zurück. Eine in dieser Zeit gemachte Handposition bleibt nach der Tür bestehen.",
            },
            {
                "title": "Privatsphäre",
                "text": "Mehrere Mechanismen halten eine Jalousie aus Privatsphäre unten; `privacy_<name>` und `privacy` sind für alle wahr (Anwesenheits-Privatsphäre, close, Nacht-Halt, manueller Privatsphäre-Halt).",
                "sub": [
                    {
                        "title": "Anwesenheits-Privatsphäre",
                        "text": "Endet die Beschattung, während jemand im Raum ist und es dunkel ist (siehe unten), bleibt die Jalousie auf der Beschattungsposition und `push` trägt den Text `privacy`. Sie endet, wenn die Beschattung wieder beginnt, alle gegangen sind (`t_away_min`) oder der Anwesenheits-Timeout `t_release_min` abgelaufen ist.",
                    },
                    {
                        "title": "Schließen und Lamellen",
                        "text": "Eine steigende Flanke an `close` (z. B. Heimkehr im Dunkeln, Ja auf die Abendfrage) fährt die Jalousie nach unten mit geschlossenen Lamellen (`pos` 0, `tilt` 0). Es ist keine Handposition, und es wird ignoriert, solange niemand zu Hause ist und beim manuellen Privatsphäre-Halt. Bei Windwächter oder Tür wird es gemerkt und läuft danach. Es gilt, bis alle gegangen sind, bis zu einer Handfahrt, `auto` oder dem nächsten Schaltpunkt.\n\nEine gekippte Jalousie (unten nach der Beschattung) schließt nur die Lamellen (keine Fahrt), ebenso eine steigende Flanke an `slats`; das gilt bis `auto`, zur nächsten Beschattung oder bis alle gegangen sind (dann zurück zu tilted).",
                    },
                    {
                        "title": "Manueller Privatsphäre-Halt",
                        "text": "Eine steigende Flanke an `privacy` (z. B. unterer Taster 4x getippt) fährt alle Jalousien nach unten mit geschlossenen Lamellen und hält sie dort (`privacy_hand`). Nur `auto` (steigende Flanke; auch „Beschatten jetzt“) beendet ihn, nicht die Schaltpunkte der Beschattung, Abwesenheit, der Anwesenheits-Timeout oder eine Handfahrt (eine Handfahrt ändert die Position, die Automatik bleibt draußen). `close` wird solange ignoriert (ein Profil-Halt `hold_closed` tut das nicht: dort gewinnt `close`, siehe Profil-Halt). Die Flanke wird ignoriert, solange niemand zu Hause ist.\n\nWürde die Beschattung während des Halts beginnen, fahren die Jalousien nicht: `ask_auto` in `status` ist für eine Auswertung wahr und `push` trägt den Text `ask_auto` (an einen [[ASK]]-Baustein, Ja an `auto`).",
                    },
                ],
            },
            {
                "title": "Windwächter",
                "text": "Böen ab `wind_max_present` (Standard 55 km/h, solange jemand im Raum ist: Anwesenheit gehalten für `t_wind_presence_min`) oder `wind_max_absent` (Standard 40) fahren die Jalousien hoch und `push` trägt den Text `wind`. Mit `t_wind_on_min` (Standard 0 = sofort, 0-60 min) müssen die Böen vorher so lange auf oder über der Grenze bleiben; der Timer startet bei der ersten Böe auf oder über der Grenze und beginnt neu, sobald sie darunter fallen. Mit `wind_present_by` = `home` (Standard `room`) gilt die höhere Grenze, solange jemand zu Hause ist (`home` >= 1 oder nicht verdrahtet, nicht länger als `t_away_min` weg), statt solange jemand im Raum ist. Der Windwächter endet, wenn die Böen `t_wind_min` (Standard 20 min) lang unter der Grenze - 10 geblieben sind. Danach kommen Privatsphäre, close und der Nacht-Halt wieder. `t_wind_on_min` passt zu einem Böenwert, der ein Maximum über ein Intervall ist (Vorhersage, Böe der Wetterstation); bei einer momentanen Windgeschwindigkeit bleiben die Böen nie über der Grenze und der Wächter greift nie. Böen und Grenzen sind in km/h: Grenzen unter 20 sehen nach m/s aus (mit 3,6 multiplizieren) und werden im Protokoll vermerkt. Die harte Grenze `wind_hard_max` (Standard 0 = aus) gewinnt immer: darüber fährt die Jalousie auch bei einer Handposition hoch, ohne Einschaltverzögerung; sind die Böen `t_wind_min` lang unter Grenze - 10 geblieben, fährt sie zurück auf die Handposition, falls diese noch gilt. Über die beiden Windgrenzen setzen.",
                "sub": [
                    {
                        "title": "Keine Winddaten",
                        "text": "Ist `gust` verdrahtet, aber ungültig, oder `wind_ok` gleich 0 für `t_wind_fail_min` (Standard 30; 0 = aus), fahren die Jalousien wie bei einem Windwächter hoch (Text `wind_fail`). Er endet `t_wind_min` nach gültigen Daten.",
                    },
                    {
                        "title": "Handposition",
                        "text": "Eine Handposition ist NICHT vor Wind geschützt: sie steht über dem Windwächter, der Windwächter fährt diese Jalousie also nicht hoch, solange sie gilt. `wind` in `status` bleibt wahr, `push` trägt den Text `wind_hand`, und der Windwächter greift sofort, wenn die Handposition endet. Nur die harte Grenze `wind_hard_max` (Standard 0 = aus) setzt sich darüber hinweg. Nach `hand_wind_max_h` (Standard 4 h, 0 = keine Grenze) Wind endet die Handposition und der Windwächter fährt die Jalousie hoch.",
                    },
                    {
                        "title": "Wind beim Privatsphäre-Halt",
                        "text": "Beim manuellen Privatsphäre-Halt (und beim Profil-Halt `hold_closed`) fahren die Jalousien nicht sofort hoch. Zucken warnt den Raum: ein Zucken sind 0,05 s Lamellen auf, 0,2 s Stopp, 0,3 s zu, die Lamellen enden also geschlossen. Es verlässt den Baustein als `move_<name>` (1 = auf, -1 = zu, 0 = Stopp, sonst ungültig), an einen Zahlenausgang mit cover = move. Endet der Windwächter vor der Verzögerung, wird alles abgebrochen: nichts bewegt sich. Nach dem Windwächter gilt der Halt wieder (unten, zu). Mit `privacy_wind_delay_min` = 10:\n\n- zu Beginn des Windwächters: 1 Zucken\n- 5 Minuten bevor die Jalousien hochfahren: 2 Zucken\n- 1 Minute vorher: 3 Zucken\n- nach der Verzögerung: hoch\n\nBöen ab `privacy_wind_now` (0 = Windgrenze + 20) zucken einmal und fahren dann sofort hoch.",
                    },
                ],
            },
            {
                "title": "Frost, Regen und Vereisung",
                "text": "Drei weitere Schutzfunktionen stehen mit dem Windwächter in Schicht 2 (siehe Schichten). Alle sind aus oder neutral, bis du sie einstellst; ein Baustein ohne sie verhält sich genau wie bisher.",
                "sub": [
                    {
                        "title": "Frost (t_frost, pos_frost)",
                        "text": "Ist `t_frost` gesetzt (leer = aus) und die Außentemperatur `t_out` in `env` darunter, fährt die Jalousie nie tiefer als `pos_frost` (Standard 100 = bleibt oben): eine Beschattungsposition wird angehoben, Privatsphäre und close ebenso. Der Frost endet, wenn `t_out` mindestens `t_frost` + 2 Grad erreicht; ein ungültiges `t_out` behält den Zustand; ohne `t_out` in `env` gibt es keinen Frost. Frost steht über einer Handposition unter `pos_frost`: sie endet und die Jalousie wird angehoben (wie der zentrale Frostschutz mit `central_protect_hand`); eine Handposition auf oder über `pos_frost` bleibt. `frost` in `status` ist wahr und der Grund ist `frost`.",
                    },
                    {
                        "title": "Vereisung (ice_hold, t_ice_min)",
                        "text": "Ist `ice_hold` an, gibt es keine automatische Fahrt (Sonne, Beschattung, Zeitplan), solange Frost herrscht und innerhalb `t_ice_min` (Standard 120 min) Regen oder Nässe gesehen wurde: `pos` und `tilt` sind ungültig (der COVER-Baustein schreibt nichts). Windwächter, Regen-Einfahren, Tür und die Frostposition fahren weiter, denn bei Frost wird die Jalousie auf `pos_frost` oder höher gehalten und ist nicht an der Bank festgefroren. Regen ist `rain` in `env`, Nässe das optionale `wet` (z. B. ein Feuchte-Merker). Ist die Vereisungsgefahr vorbei, fährt die Jalousie auf ihr Ziel. `ice` in `status` ist wahr und der Grund ist `ice`.",
                    },
                    {
                        "title": "Regen (rain_retract, pos_rain, t_rain_min)",
                        "text": "Ist `rain_retract` an (für Markisen), fährt die Jalousie auf `pos_rain` (Standard 100 = eingefahren), solange `rain` in `env` wahr ist, und bleibt dort `t_rain_min` (Standard 10 min) nach dem letzten Regen; eine Handposition bleibt. Ohne `rain_retract` wird Regen ignoriert. `rain` in `status` ist wahr und der Grund ist `rain`.",
                    },
                    {
                        "title": "Position bei Wind (wind_pos)",
                        "text": "Der Windwächter fährt auf `wind_pos` (Standard 100 = ganz hoch). Ein niedrigerer Wert lässt einen Raffstore oder eine Markise teilweise draußen. Bei Wind und Regen zugleich gilt die höhere Position; eine Tür bedeutet immer ganz hoch.",
                    },
                ],
            },
            {
                "title": "Einfach-Modus und Fenstertypen",
                "text": "**Einfach-Modus**: das Preset `simple` des Einstellungs-Bausteins ([[CFG]], Art blind) setzt `hand_day_end`: eine Handposition gilt bis zum Tagesende (sie übersteht Schaltpunkte und Anwesenheits-Zeiten), und das Verlassen der Home-Zone beendet sie nicht (`hand_end_on_leave` aus). Die Eigenschaften des Einstellungs-Bausteins zeigen dann nur vier Einstellungen (`facade_az`, `t_max_min`, `pos_shade`, `hand_day_end`), bis Erweitert eingeschaltet wird.\n\n**Fenstertypen**: die Presets `south_window`, `roof_window` (schräge Scheibe: `tilt_deg`, frühere und niedrigere Schwellen, keine Lamellennachführung), `patio_door` (nur teilweise unten, damit sie begehbar bleibt, längere Türzeit) und `awning` (keine Lamellen, fährt bei Wind und Regen ein) setzen die passenden Werte; jeder Wert, den du setzt, gewinnt gegen das Preset. Ein Preset ist eine Wahl: den Lamellentyp (`two_way_80`, `one_way_80`) und den Fenstertyp setzt du über einzelne Werte. Eine Markise wird wie eine Jalousie gefahren: 0 = ausgefahren (Beschattung), 100 = eingefahren; invertiere die Position im COVER-Baustein, wenn die Markise andersherum zählt.",
            },
            {
                "title": "Nacht-Halt und Dunkelheit",
                "text": "Nacht ist die Sonne unter `elev_night` (Standard 0). Endet nachts eine Handposition, close oder Privatsphäre (Freigabe, `auto`, der nächste Schaltpunkt, der Raum `t_release_min` lang leer), wird die Jalousie nicht hochgefahren: sie bleibt stehen (Nacht-Halt; Ziel und Befehl ungültig) bis `auto` bei Tag, dem nächsten Schaltpunkt bei Tag oder bis alle gegangen sind, auch am nächsten Morgen und über eine Beschattung hinweg. Eine nachts gemachte Handposition zählt als Nacht, wenn sie bei Tag freigegeben wird. Abwärtsfahrten (Privatsphäre, close, Beschattung) laufen weiter; Windwächter und Tür fahren sie hoch und danach zurück dorthin, wo sie war.\n\nDunkelheit erkennt der Baustein selbst: die Sonne unter `elev_dark` (Standard -3 Grad) für `t_dark_min` (Standard 5 min). Der Schlüssel `dark` in `env` gewinnt gegen die Erkennung (die Zahl oder wahr/falsch; ungültig = unbekannt). `dark` in `status` ist wahr, solange nicht sicher ist, dass es hell ist. Die Anwesenheits-Privatsphäre braucht dunkel oder unbekannt; bei dark = 0 (z. B. Licht draußen) beginnt am Ende der Beschattung kein Privatsphäre-Halt.",
            },
            {
                "title": "Beschatten jetzt",
                "text": "Eine steigende Flanke an `now` beendet eine Handposition, close und den manuellen Privatsphäre-Halt und fährt die Jalousien auf die Beschattungswerte. Der Speicher „Beschatten jetzt“ (`now` in `status`) wird von einer steigenden Flanke an `now` gesetzt und bleibt an, bis eine Endbedingung vorliegt. Der Eingang ist flankengesteuert: ein dauerhaft wahres `now` hält den Speicher nicht am Leben, er endet wie üblich mit der Beschattung, und nur eine neue steigende Flanke setzt ihn wieder. Einen Taster oder Impuls verdrahten, keinen Dauerzustand. Solange der Speicher an ist, werden diese Einstellungen für alle Jalousien überschrieben (sie stehen in den Schichten über dem Profil):",
                "table": {
                    "head": ["Einstellung", "Wert", "Wirkung"],
                    "rows": [
                        ["sun_min", "0", "keine Einstrahlung nötig"],
                        ["t_max_min", "-50", "keine Vorhersagetemperatur nötig"],
                        ["t_room_min", "-50", "keine Raumtemperatur nötig"],
                        ["t_on_min", "0", "beschattet sofort"],
                        ["sunlit_min", "0", "keine Scheibenbedingung"],
                        ["sun_light_min", "0", "keine leichte Beschattung"],
                        ["t_tilt_min", "20", "Lamellen bewegen sich höchstens alle 20 min"],
                    ],
                },
                "sub": [
                    {
                        "title": "Ende des Speichers",
                        "text": "Die Beschattung wird gehalten: eine schwache Sonne oder Kälte beendet sie nicht; nur `elev_min` und die Sonne, die die Fassade verlässt, tun das. Der Speicher endet mit dem Ende der Beschattung, niemand zu Hause (`anyone` falsch), Nacht (`day` falsch), einer Handfahrt oder einer steigenden Flanke an `auto`; das Ende gewinnt in derselben Auswertung gegen ein gesetztes `now` (ein `now`, das wahr bleibt, setzt den Speicher bei der nächsten wieder, also einen Impuls oder Taster verdrahten).",
                    },
                ],
            },
            {
                "title": "Profile",
                "text": "`profiles` ist eine JSON-Liste mit bis zu 8 benannten Sätzen von Überschreibungen der Jalousie-Einstellungen, z. B. abwesend oder Kino. Index 0 = die Grundeinstellungen, 1..n = Listenreihenfolge. Unbekannte Schlüssel und Werte außerhalb ihrer Grenzen sind Fehler der Plan-Prüfung.",
                "table": {
                    "head": ["Feld", "Bedeutung"],
                    "rows": [
                        [
                            "name",
                            "Name, 1 bis 30 Zeichen, eindeutig; steht in `profile_name` und vor `why`",
                        ],
                        [
                            "max_h",
                            "Stunden, bis ein manuelles Profil zurückfällt, 0 bis 720 (0 = unbegrenzt)",
                        ],
                        [
                            "set",
                            "Überschreibungen: jeder Schlüssel der Art blind, gegen seine Grenzen geprüft",
                        ],
                    ],
                },
                "sub": [
                    {
                        "title": "Wahl des Profils",
                        "text": "Aktives Profil ist das manuelle (`profile_set` >= 0; eine Änderung des Werts startet es) sonst die automatische Wahl (`profile`; ungültiger oder unbekannter Index = 0). `profile_set` = 0 ist eine manuelle Wahl der Grundeinstellungen, die die automatische Wahl überschreibt. Ein Wechsel des aktiven Profils wirkt sofort: die Schaltpunkte überspringen ihre Verzögerung und die Ziele werden neu gesendet.\n\nDas manuelle Profil endet mit einer steigenden Flanke an `auto` oder `profile_off` (z. B. Fernseher aus) oder nach `max_h` Stunden. Dann pulst `profile_end` (und `profile_end` in `status` ist für eine Auswertung wahr), damit der Plan die an `profile_set` verdrahtete Auswahl zurücksetzen kann. Ein negatives oder unverdrahtetes `profile_set` bedeutet keins. `status` hat außerdem `profile` (aktiver Index), `profile_name` und `profile_manual`; `why` bekommt den Profilnamen vorangestellt.",
                    },
                    {
                        "title": "Profil-Halt",
                        "text": "Die Einstellung `hold_closed` (mit `hold_pos` und `hold_tilt`) hält die Jalousien unten mit geschlossenen Lamellen, egal ob Sonne, Tag oder Nacht (Kino; `cinema` in `status`). `profile_off` beendet nur diesen Halt; die Beschattung, der manuelle Privatsphäre-Halt und close bleiben. Eine steigende Flanke an `close` gewinnt gegen den Profil-Halt: die Jalousie fährt mit geschlossenen Lamellen nach unten (`pos` 0, `tilt` 0), damit das Privatsphäre- oder Nacht-Schließen nie von einem Profil blockiert wird; der Halt gilt wieder, wenn close endet. (Beim manuellen Privatsphäre-Halt wird `close` ignoriert.)",
                    },
                ],
            },
            {
                "title": "Schichten",
                "text": "Was eine Jalousie tut, folgt diesen Schichten; die oberste gewinnt:\n\n1. Handposition (am Behang oder in Home Assistant); NICHT vor Wind geschützt (siehe Windwächter)\n2. Schutz: Windwächter, Regen, Frost (Tür: hoch wie bisher)\n3. manueller Privatsphäre-Halt, `close` und die Abend-Privatsphäre\n4. Profil-Halt `hold_closed`\n5. gekippt (automatischer Rest der Beschattung: unten, Lamellen `tilt_after`; gilt wieder, wenn der Profil-Halt endet)\n6. automatische Beschattung\n7. Nacht, Privatsphäre durch Anwesenheit und der Standard (hoch)",
                "sub": [
                    {
                        "title": "Die Modi setzen sich nicht gegenseitig zurück",
                        "text": "Das Ende einer Schicht nimmt nur diese Schicht weg: endet der Profil-Halt (`profile_off`, `max_h`, `profile_set` gelöscht), bleiben Beschattungs-Latch, Beschattungszustand und manueller Privatsphäre-Halt und die nächste Schicht gilt sofort (Beschattungsposition, nicht hoch). Die Beschattungslogik (Latch, `t_on_min` / `t_off_min`, Schaltpunkte) läuft hinter jedem Halt weiter.",
                    },
                    {
                        "title": "Zurück auf Automatik",
                        "text": "Eine steigende Flanke an `auto` beendet Handposition, manuellen Privatsphäre-Halt, manuelles Profil und close sofort und fährt auf das Ziel der Automatik, setzt aber eine laufende Beschattung oder den „Beschatten jetzt“-Latch nicht zurück: gelten die Sonnenbedingungen, wird sofort beschattet.",
                    },
                ],
            },
            {
                "title": "Status, Push und Begründungen",
                "text": "`status` ist ein Bündel (mit [[UNPACK]] entbündeln): die Befehle und Zustände je Jalousie und der Gruppe. `lang` (en oder de) wählt die Sprache der Push- und Begründungstexte, `title` den Titel der Push-Nachrichten (leer = Blinds / Jalousien), und `texts` (JSON) ersetzt einzelne Texte: Schlüssel `privacy`, `wind`, `wind_fail`, `wind_hand`, `ask_auto`, `title` und `why_<Grund>` (siehe Tabelle), mit den Platzhaltern `{gust}`, `{limit}`, `{min}`, `{tilt}`, `{elev}`, `{elev_min}`, `{az}`, `{az_from}`, `{az_to}`, `{sun}`, `{sun_min}`, `{t_max}`, `{t_max_min}`, `{t_room}`, `{t_room_min}`, `{lit}`, `{sunlit_min}`, `{profile}` und `{why}`. `push` ist {title, message} (eine Nachricht für Privatsphäre, Wind und ask_auto) und {} zwischen den Nachrichten. Das Gruppen-`why` ist der Grund der Jalousien, wenn sie übereinstimmen, sonst `name: Grund` getrennt durch `|`.",
                "sub": [
                    {
                        "title": "Schlüssel je Jalousie",
                        "text": "Jeden Schlüssel gibt es einmal je Jalousie mit angehängtem _<name>, z. B. pos_<name>, privacy_hand_<name> und ask_auto_<name>.",
                        "table": {
                            "head": ["Schlüssel", "Bedeutung"],
                            "rows": [
                                [
                                    "pos",
                                    "Anzufahrende Position in % (0 = zu, 100 = offen); ungültig, solange die Automatik die Jalousie nicht fährt",
                                ],
                                [
                                    "tilt",
                                    "Zu setzender Lamellenwinkel in %; ungültig, solange kein Lamellenbefehl gilt",
                                ],
                                [
                                    "shade",
                                    "Die Jalousie beschattet (falsch bei Privatsphäre-Halt oder Profil-Halt)",
                                ],
                                [
                                    "privacy",
                                    "Bleibt aus Privatsphäre unten (Anwesenheits-Privatsphäre, close, Nacht-Halt, manueller Privatsphäre-Halt)",
                                ],
                                ["privacy_hand", "Manueller Privatsphäre-Halt aktiv"],
                                ["cinema", "Profil-Halt `hold_closed` aktiv"],
                                ["wind", "Windwächter aktiv"],
                                ["hand", "Von Hand verstellt, die Automatik wartet"],
                                [
                                    "tilted",
                                    "Unten nach der Beschattung mit den Lamellen auf `tilt_after`",
                                ],
                                ["lit", "Anteil der Scheibe in direkter Sonne (0 bis 1)"],
                                ["why", "Grund für das, was die Jalousie tut"],
                                ["move", "Zuckbefehl: 1 auf, -1 zu, 0 Stopp, sonst ungültig"],
                                [
                                    "ask_auto",
                                    "Für eine Auswertung wahr, wenn die Beschattung beim Privatsphäre-Halt beginnen würde",
                                ],
                            ],
                        },
                    },
                    {
                        "title": "Schlüssel der Gruppe",
                        "table": {
                            "head": ["Schlüssel", "Bedeutung"],
                            "rows": [
                                ["shade", "Eine Jalousie beschattet"],
                                ["privacy", "Eine Jalousie bleibt aus Privatsphäre unten"],
                                ["privacy_hand", "Ein manueller Privatsphäre-Halt ist aktiv"],
                                ["wind", "Windwächter bei einer Jalousie aktiv"],
                                ["frost", "Frostschutz bei einer Jalousie aktiv"],
                                ["rain", "Regen-Einfahren bei einer Jalousie aktiv"],
                                [
                                    "ice",
                                    "Vereisungs-Halt bei einer Jalousie aktiv (nur Schutzfahrten)",
                                ],
                                ["hand", "Eine Jalousie ist von Hand verstellt"],
                                ["tilted", "Eine Jalousie ist gekippt"],
                                ["cinema", "Eine Jalousie ist im Profil-Halt"],
                                [
                                    "ask_auto",
                                    "Die Beschattung würde beim Privatsphäre-Halt beginnen (eine Auswertung)",
                                ],
                                [
                                    "down",
                                    "Privatsphäre, gekippt, manueller Privatsphäre-Halt oder Profil-Halt",
                                ],
                                ["open", "Eine Position über 5 % (gemeldet)"],
                                ["dark", "Es ist dunkel (oder unbekannt)"],
                                ["now", "Der „Beschatten jetzt“-Latch ist an"],
                                ["profile", "Index des aktiven Profils"],
                                [
                                    "profile_name",
                                    "Name des aktiven Profils (leer = Grundeinstellungen)",
                                ],
                                ["profile_manual", "Das Profil wurde manuell gesetzt"],
                                [
                                    "profile_end",
                                    "Das manuelle Profil ist gerade zu Ende gegangen (eine Auswertung)",
                                ],
                            ],
                        },
                    },
                    {
                        "title": "Begründungen (why)",
                        "text": "Es wird der erste Treffer dieser Liste gezeigt (Textschlüssel `why_<Grund>`):",
                        "table": {
                            "head": ["Grund", "Wann"],
                            "rows": [
                                ["wind_hand", "Windwächter, aber eine Handposition bleibt"],
                                [
                                    "ice",
                                    "Vereisungs-Halt: nur Schutzfahrten (Wind, Regen, Tür, Frost)",
                                ],
                                ["nodata", "Windwächter wegen fehlender Winddaten"],
                                [
                                    "windy_hold",
                                    "Windwächter beim Privatsphäre-Halt: Warn-Zucken, hoch nach der Verzögerung",
                                ],
                                ["windy", "Windwächter: hoch"],
                                ["rain", "Regen: eingefahren"],
                                ["door", "Tür: hoch"],
                                ["hand", "Von Hand verstellt, die Automatik wartet"],
                                ["frost", "Frostschutz: nicht tiefer als `pos_frost`"],
                                ["privacy_hand", "Manueller Privatsphäre-Halt"],
                                ["closed", "Mit `close` geschlossen"],
                                ["privacy_eve", "Lamellen zu im gekippten Zustand"],
                                ["hold_closed", "Profil-Halt"],
                                ["privacy", "Anwesenheits-Privatsphäre"],
                                [
                                    "tilted",
                                    "Beschattung vorbei, bleibt unten mit gekippten Lamellen",
                                ],
                                ["night", "Nachts freigegeben: bleibt stehen"],
                                ["wait_off", "Beschattung, endet in N min"],
                                ["shade", "Beschattung mit Lamellen N %"],
                                ["heat", "Hitzemodus mit Lamellen N %"],
                                ["wait_on", "Beschattung beginnt in N min"],
                                ["low", "Sonne zu niedrig"],
                                ["away", "Sonne nicht auf der Fassade"],
                                ["dull", "Zu wenig Sonne"],
                                ["cool", "Nicht warm genug"],
                                ["glass", "Scheibe kaum in der Sonne"],
                            ],
                        },
                    },
                ],
            },
            {
                "title": "Zentralsteuerung",
                "text": "Ein Zentralbaustein ([[CENTRAL_SHADE]]) kann diesen Baustein ansprechen: Du wählst ihn im Auswahldialog des Zentralbausteins, dieser Plan wird nicht verändert und zeigt am Baustein ein Zentralsymbol. Der Zentralbaustein sendet **Zustände** (Sperre, Wind-, Frost- und Regenschutz, Sonnenschutz aus), die den Baustein bei jedem Start seines Plans wieder erreichen, und **Befehle** (alle hoch, alle runter, eine Position, zurück zur Automatik, jetzt beschatten), die jedes laufende Ziel einmal ausführt und die nach einem Neustart nie wiederholt werden.\n\nPriorität, höchste zuerst: zentrale Sperre, Schutz (Wind, Frost, Regen), zentraler Befehl, Handposition, zentraler Zustand (Sonnenschutz aus), Automatik.\n\n- **Sperre**: die Jalousie fährt gar nicht, auch nicht für den Schutz; nach dem Ende fährt sie wieder zu ihrem Ziel.\n- **Windschutz**: wie der Windwächter fährt die Jalousie hoch. Je Jalousie entscheidet `central_protect_hand` (Standard true), ob er eine Handposition beendet oder die Handposition bleibt (wie beim lokalen Windwächter).\n- **Frost- und Regenschutz**: genauso. Zentraler Frost hält die Jalousie auf `pos_frost` oder höher (Standard ganz oben), zentraler Regen fährt Jalousien mit `rain_retract` auf `pos_rain`; andere Jalousien ignorieren zentralen Regen. `central_protect_hand` gilt für beide.\n- **Befehl**: alle hoch / alle runter / Position halten die Position wie eine Handposition: sie endet nach den Regeln einer Handposition (Freigabezeit, niemand zu Hause, Schaltpunkt, `auto`) oder am Tagesende, wenn der Zentralbaustein `central_hand_until` = `day_end` hat. Ein Befehl während einer Sperre oder (mit `central_protect_hand`) während des Schutzes wird ignoriert. Zurück zur Automatik beendet Hand- und Zentralpositionen; jetzt beschatten wirkt wie der Eingang `now`.\n- **Sonnenschutz aus**: solange er an ist, wird nicht beschattet, eine laufende Beschattung endet sofort.\n\nDas Statusbündel bekommt den Schlüssel `central`, solange ein Zentralbaustein den Baustein anspricht. Der Parameter `room` ist der Raumname im Auswahldialog (leer = der Titel, sonst der Titel des Bereichs, in dem der Baustein liegt, sonst der Plan-Name). Ohne Zentralbaustein ändert sich nichts.",
            },
        ],
        "timing": [
            {
                "title": "Schaltpunkte mit t_on_min = 10 und t_off_min = 30 (1 Schritt = 5 min): eine Sonne von 5 min wird ignoriert, die Beschattung beginnt 10 min nach den Bedingungen und endet 30 min nach ihrem Wegfall",
                "unit": "5 min",
                "signals": [
                    {"name": "cond", "wave": _COND_WAVE},
                    {"name": "shade", "wave": _SHADE_WAVE},
                ],
                "marks": [{"t": 5, "text": "t_on_min"}, {"t": 16, "text": "t_off_min"}],
            },
            {
                "title": "Ein Zucken von move (1 Schritt = 0,05 s): 0,05 s auf, 0,2 s Stopp, 0,3 s zu, Rest der Sekunde Stopp",
                "unit": "50 ms",
                "signals": [
                    {"name": "up", "wave": _UP},
                    {"name": "down", "wave": _DOWN},
                ],
            },
        ],
        "example": [
            {
                "title": "Sonnenschutz mit den Standardeinstellungen",
                "text": "Fassade nach Süden (az 180), Sonne in 40 Grad Höhe mit 600 W/m², Höchsttemperatur der Vorhersage 28 °C, eine Jalousie namens blind ohne Fassadengeometrie. Ab Minute 14 ist die Sonne weg (0 W/m², 20 °C). Der Lamellenwinkel ist hier gerundet (der Ausgang kann die Markierung 0,4 tragen); die Texte in `why` mit `lang` = de:",
                "table": {
                    "head": ["t [min]", "Zustand", "pos_blind", "tilt_blind", "why"],
                    "rows": [
                        [
                            "0",
                            "Bedingungen erfüllt",
                            "ungültig",
                            "ungültig",
                            "Beschattung beginnt in 10 min",
                        ],
                        ["10", "t_on_min abgelaufen", "0", "ungültig", "Beschattung, Lamellen - %"],
                        [
                            "12",
                            "Position 0 zurückgemeldet",
                            "0",
                            "45",
                            "Beschattung, Lamellen 45 %",
                        ],
                        ["14", "Sonne weg", "0", "45", "Beschattung, endet in 30 min"],
                        [
                            "44",
                            "t_off_min abgelaufen",
                            "0",
                            "50",
                            "Beschattung vorbei: bleibt unten, Lamellen 50 % (bis zur Morgenfrage, Taster Automatik oder Handfahrt)",
                        ],
                    ],
                },
            },
            {
                "title": "Wind beim manuellen Privatsphäre-Halt",
                "text": "`privacy_wind_delay_min` = 10, `wind_max_present` 55 km/h, Böen von 60 km/h bei Anwesenheit im Raum (unter `privacy_wind_now` = Windgrenze + 20 = 75):",
                "table": {
                    "head": ["t [min]", "Ereignis", "move_<name>", "Jalousien"],
                    "rows": [
                        [
                            "0",
                            "Böen über der Grenze: Windwächter an",
                            "1 Zucken",
                            "bleiben unten, zu",
                        ],
                        ["5", "5 min vor Ende der Verzögerung", "2 Zucken", "bleiben unten, zu"],
                        ["9", "1 min vorher", "3 Zucken", "bleiben unten, zu"],
                        ["10", "Verzögerung vorbei", "ungültig", "hoch"],
                        [
                            "später",
                            "Böen bleiben `t_wind_min` lang unter der Grenze - 10",
                            "ungültig",
                            "wieder unten, zu (der Halt gilt wieder)",
                        ],
                    ],
                },
            },
        ],
        "port_notes": {
            "auto": "Eine steigende Flanke beendet Handposition, manuellen Privatsphäre-Halt und manuelles Profil sofort und fährt auf das Ziel der Automatik; eine laufende Beschattung (und der „Beschatten jetzt“-Latch) bleibt.",
            "now": "Eine steigende Flanke (flankengesteuert; Taster oder Impuls, ein dauerhaft wahrer Eingang setzt den Speicher nur einmal): jetzt beschatten. Die Beschattung bleibt, solange jemand zu Hause ist, auch bei schwacher Sonne oder Kälte; sie endet nur durch `elev_min` / Nacht, niemand zu Hause, eine Handfahrt, eine steigende Flanke an `auto` oder wenn die Sonne die Fassade verlässt; beendet auch eine Handposition, `close` und den manuellen Privatsphäre-Halt und fährt die Jalousien auf die Beschattungswerte.",
            "privacy": "Eingang: eine steigende Flanke startet den Privatsphäre-Halt von Hand (unten, Lamellen zu, nur `auto` beendet ihn). Ausgang: eine Jalousie bleibt aus Privatsphäre unten (Anwesenheits-Privatsphäre, manueller Privatsphäre-Halt, close, Nacht-Halt); `privacy_hand` in `status` unterscheidet den Halt von Hand.",
            "tilt_ofs": "Beschattungskorrektur der Lamellen in Prozentpunkten (+ = mehr Beschattung = Lamellen weiter geschlossen, - = offener); gilt, solange die Automatik beschattet, eine Änderung wird sofort gesendet; unbeschaltet = 0.",
            "profiles": "Beschattungsprofile (JSON-Liste, bis 8): {name, max_h, set}; `set` = Überschreibungen von Jalousie-Einstellungen, `max_h` = Stunden, bis ein manuelles Profil zurückfällt (0 = unbegrenzt); Index 1..n = Listenreihenfolge, 0 = die Grundeinstellungen.",
            "profile_set": "Manuelles Profil (z. B. Kino): ein geänderter Wert >= 0 startet es, es hält bis zu einer steigenden Flanke an `auto` oder `profile_off` oder bis `max_h`; negativ oder unverdrahtet = keins. Diese Auswahl zurücksetzen, wenn `profile_end` pulst.",
        },
        "invalid": "Ohne gültiges `elev` und `az` in `env` läuft nichts und die Ausgänge behalten ihre letzten Werte. Ein fehlender Schlüssel in `env` nimmt seinen Standardwert (siehe Tabelle), ein vorhandener, aber ungültiger Schlüssel gilt als ungültiger Sensor (bei `gust`: keine Winddaten). Ungültige Listen `blinds` oder `profiles` werden durch die Standard-Jalousie und kein Profil ersetzt; Pläne mit solchen Listen meldet die Plan-Prüfung.",
        "start": "Der Zustand jeder Jalousie (Beschattung, Handposition, Halte, Zeiten), der „Beschatten jetzt“-Latch, der Dunkel-Timer und der Profilzustand bleiben erhalten und werden nach einem Neustart wiederhergestellt, ein Neustart setzt also mit dem Zustand fort, den er hatte. Ohne gespeicherten Befehl gilt die beim ersten Lauf gesehene Position als letzter Befehl für die Erkennung der Handfahrt.",
        "see": ["FACADE", "CFG", "COVER", "SHADE_LEARN", "CONFIRM_JOG", "ASK", "UNPACK"],
    },
    "SHADE_LEARN": {
        "description": "SHADE_LEARN lernt eine Beschattungskorrektur (Lamellenwinkel) je Sonnenstand aus den Handkorrekturen der Bewohner, nicht je Tag. Sein Ausgang OFS wird zur heutigen Korrektur addiert und an `tilt_ofs` von [[BLINDS]] gelegt, damit die Jalousien so beschatten, wie die Bewohner bei diesem Sonnenstand früher korrigiert haben.",
        "function": [
            {
                "title": "Das Feldraster",
                "text": "Der Sonnenstand (ELEV, AZ) wird einem Feld zugeordnet: Höhenzeilen von `elev_step` (Standard 10 Grad) ab 0 Grad, die letzte Zeile beginnt bei `elev_max` (70 Grad) und ist nach oben offen, mal Azimutsektoren von `az_step` (20 Grad) rund um den Kreis. Der Azimut ist absolut (0 = Nord, im Uhrzeigersinn); `az_offset` verschiebt die erste Sektorkante, z. B. auf die Kante einer Fassade. Mit den Standardwerten sind das 8 Zeilen x 18 Sektoren = 144 Felder (höchstens 800). Ändert man die Raster-Parameter, wandern die gelernten Versätze auf die neuen Felder und die Zähler beginnen neu.",
            },
            {
                "title": "Korrekturen und Zähler",
                "text": "Eine Korrektur ist eine Änderung von ACT (die heutige Korrektur, z. B. der +/- Helfer in %, ohne den gelernten Versatz) um mindestens `min_dev` (Standard 5 %), die `hold_s` (600 s) lang bleibt; mehrere Klicks hintereinander sind eine Änderung. Sie zählt im Feld des Sonnenstands zum Zeitpunkt der Änderung: eine Korrektur zu mehr Beschattung (+) addiert 1 zum Zähler dieses Felds, eine zu mehr offen (-) zieht 1 ab, so hebt eine Gegenkorrektur eine auf.\n\n- Eine Änderung, die innerhalb von `undo_s` (3600 s; 0 = aus) auf den Wert vor der vorigen Änderung zurückgeht, ist ein zurückgenommener Versuch: sie macht jene Zähleränderung rückgängig, statt eine gegenläufige hinzuzufügen.\n- Korrekturen zählen nur mit EN an, ELEV und AZ gültig und ELEV >= 0 (ein nächtliches Zurücksetzen des Helfers ist keine Korrektur).\n- Der Zähler ist auf +-`n_corr` begrenzt.",
            },
            {
                "title": "Entscheidung",
                "text": "Sobald der Zähler eines Felds +`n_corr` oder -`n_corr` erreicht (Standard 5, 1..20), bewegt sich der Versatz des Felds um einen Schritt `step` (5 %) in diese Richtung, begrenzt auf +-`max_ofs` (40 %), und der Zähler des Felds beginnt wieder bei 0. An bewölkten Tagen korrigiert niemand, der Zähler bleibt dann einfach stehen. An der Grenze werden keine Fragen mehr gestellt.\n\nMit `confirm` (Standard an) wird der Schritt zuerst erfragt: ASK_UP / ASK_DOWN gehen an und QUESTION enthält den Text (z. B. „Wohnzimmer: Beschattung bei Sonnenhöhe 30–40°, Azimut 160–180° dauerhaft +5 %?“), bis JA oder NEIN kommt (steigende Flanken, z. B. von einem [[ASK]]-Baustein). Es ist immer nur eine Frage offen; beide Ausgänge gehen nach jeder Antwort für eine Ausführung auf low, damit das nächste bereite Feld eine eigene steigende Flanke bekommt. Ohne `confirm` wirkt der Schritt sofort.",
                "sub": [
                    {
                        "title": "Antworten",
                        "text": "- YES wendet den Schritt an.\n- NO und SNZ1 / SNZ2 / SNZ3 ändern nichts, setzen den Zähler des Felds auf 0 und fragen für dieses Feld und diese Richtung `snooze_d` (14) / `snooze1_d` (7) / `snooze2_d` (14) / `snooze3_d` (28) Tage nicht mehr.",
                    },
                    {
                        "title": "Text der Frage",
                        "text": "`question` ist der Text von QUESTION; leer = der Standard von `lang` (en oder de). Platzhalter: `{room}`, `{step}` (mit Vorzeichen), `{unit}`, `{dir}` (anheben / absenken), `{elev}`, `{az}` und `{range}` (beides). `decimal` legt das Dezimalzeichen des Schritts fest, `unit` seine Einheit.",
                    },
                ],
            },
            {
                "title": "Ausgang OFS",
                "text": "OFS ist der gelernte Versatz beim aktuellen Sonnenstand, bilinear zwischen den vier benachbarten Feldmitten interpoliert (der Azimut läuft um, die Höhe wird oberhalb der letzten und unterhalb der ersten Mitte gehalten). Ein Feld ohne Daten zählt als 0 und bleibt in den Gewichten: neben ungelernten Feldern fällt OFS zu 0 ab, ein gelernter Wert breitet sich nie auf Sonnenstände aus, die niemand korrigiert hat. Bei ungültiger Sonne hält OFS.\n\nOFS zur heutigen Korrektur addieren und die Summe an `tilt_ofs` von [[BLINDS]] legen (ein Draht zurück in eine Schleife braucht `delay`). TABLE (DATA) listet jedes Feld mit Daten (Versatz und Zähler) für die Fehlersuche und einen späteren Editor.",
                "table": {
                    "head": ["STATUS", "Bedeutung"],
                    "rows": [
                        ["off", "EN ist falsch"],
                        ["no_sun", "ELEV oder AZ ungültig"],
                        ["night", "Die Sonne steht unter dem Horizont"],
                        ["ask", "Eine Frage ist offen"],
                        ["wait", "Eine Korrektur wartet auf ihre Haltezeit"],
                        ["ok", "Lernt"],
                    ],
                },
            },
            {
                "title": "Noch nötige Korrekturen",
                "text": "REMAIN und INFO melden das Feld des aktuellen Sonnenstands: REMAIN ist die Zahl der noch nötigen Korrekturen in die Richtung, in die der Zähler zeigt (`n_corr` - |Zähler|; `n_corr` bei Zähler 0, 0 wenn der Schritt fällig ist), COUNT ist der Zähler selbst. INFO ist ein Text in der Sprache `lang`, z. B. „Mehr öffnen: noch 3 Korrekturen nötig (Sonne 10-20°, 200-220°)“ oder, bei Zähler 0, „Noch keine Korrekturen in diesem Feld (...)“. Ohne gültige Sonne ist INFO leer.\n\nFür Home Assistant in den Eigenschaften des Bausteins die Veröffentlichung des Ausgangs REMAIN einschalten: der Sensor zeigt REMAIN und trägt die Attribute `info`, `field`, `counter` und `n_corr`. Die Parameter `n_obs` und `n_same` der früheren 3-von-5-Regel werden in alten Plänen weiter akzeptiert und ignoriert.",
            },
            {
                "title": "Startkurve",
                "text": "Ein gespeicherter Zustand von [[SETPOINT_LEARN]] (eine Kurve über der Sonnenhöhe) wird als Startversatz aller Azimute einer Zeile übernommen. Der Parameter `start_curve` (der alte CURVE_HEAT-Text, x = Höhe als x:y; ...) tut dasselbe von Hand und füllt nur Felder ohne Daten; er wird übernommen, wenn er sich ändert.",
            },
        ],
        "example": [
            {
                "title": "Fünf Korrekturen in einem Feld",
                "text": "Standardeinstellungen, `confirm` an. Die Sonne steht im Feld Höhe 30-40 Grad, Azimut 160-180 Grad. Der Bewohner schließt an fünf Tagen die Lamellen etwas (ACT ändert sich um +5 % und bleibt länger als 10 min):",
                "table": {
                    "head": ["Ereignis", "Zähler des Felds (REMAIN)", "STATUS / QUESTION", "OFS"],
                    "rows": [
                        ["1. Korrektur +5 %", "1 (4)", "ok", "0"],
                        ["2. Korrektur -5 % (2 h später)", "0 (5)", "ok", "0"],
                        ["3. bis 6. Korrektur +5 %", "4 (1)", "ok", "0"],
                        [
                            "7. Korrektur +5 %",
                            "5 = n_corr (0)",
                            "ask, ASK_UP wahr, QUESTION fragt nach +5 %",
                            "0",
                        ],
                        ["YES", "0 (5)", "ok", "5 in der Feldmitte"],
                    ],
                },
            }
        ],
        "invalid": "ELEV oder AZ unverdrahtet oder ungültig: kein Lernen, OFS hält seinen letzten Wert (STATUS no_sun). Ein ungültiges EN schaltet das Lernen aus (STATUS off). ACT ungültig: keine Änderung wird erkannt, eine Korrektur, die noch auf ihre Haltezeit wartet, wird verworfen. Ungültige Eingänge YES, NO und SNZ zählen als falsch.",
        "start": "Felder, Zähler, die offene Frage und das Schlummern bleiben erhalten (Remanenz) und überstehen einen Neustart.",
        "see": ["BLINDS", "SETPOINT_LEARN", "ASK"],
    },
    "FACADE": {
        "description": "Die Geometrie einer Fassade (Neigung der Scheibe `tilt_deg` für Dachfenster, Standard senkrechte Wand) und ihres Balkons als DATA für die Jalousie-Automatik. FACADE trägt nur die Fassade (`facade_az`, falls gesetzt, und die Fenster): an den Eingang `facade` von [[BLINDS]] ohne Balkon davor verdrahten. BALCONY (Port-ID OUT, wie in der ersten Version) fügt Decke und Seitenwände des Balkons hinzu: an die Jalousien hinter dem Balkon verdrahten. Eine Fassade ohne Balkon lässt den Balkonteil auf 0.",
        "function": [
            {
                "title": "Maße",
                "text": "Alle Längen sind in Metern. Bezugspunkt: die Innenseite der LINKEN Balkonwand (von innen nach draußen gesehen) in der Glasebene, auf dem Boden; x läuft nach rechts entlang der Fassade.\n\nDie Eigenschaften zeichnen die Fassade (Draufsicht, Ansicht von innen oder Seitenschnitt) und zeigen die Sonne auf den Scheiben für ein Datum und eine Uhrzeit: den besonnten Teil jedes Fensters und seinen Anteil, berechnet wie der Ausgang `lit` von BLINDS.",
            },
            {
                "title": "Fenster",
                "text": "Die Fenster sind in der Reihenfolge der Liste nummeriert (1 = erstes, angezeigt in der Tabelle und den Zeichnungen): `window` einer Jalousie in [[BLINDS]] auf diese Nummer setzen, dann nimmt sie ihre Scheibe von hier. Entfernen oder Umsortieren nummeriert die folgenden Fenster neu. Jedes Fenster hat einen Namen und die vier Maße `win_x` (linke Glaskante), `win_w` (Glasbreite), `win_bottom` und `win_top` (bis zu 20 Fenster; `win_top` muss über `win_bottom` liegen).",
            },
        ],
        "port_notes": {
            "OUT": "BALCONY: die Fassade mit der Balkongeometrie: ovh_depth, ovh_height, wall_l_depth, wall_l_height, wall_r_x, wall_r_depth, wall_r_height, facade_az (falls gesetzt) und windows.",
        },
        "start": "Der Baustein ist rein funktional: kein Zustand, die Werte folgen den Eigenschaften.",
        "see": ["BLINDS", "CFG"],
    },
    "COVER": {
        "description": "Ein Baustein für einen Rollladen (Jalousie, Raffstore) statt mehrerer Ein- und Ausgangsbausteine: er liest Zustand, Position und Lamellenneigung und schreibt Position und Neigung. Er ist das übliche Ende des [[BLINDS]]-Bausteins: das `status` von BLINDS entbündeln ([[UNPACK]]) und `pos_<name>` an POS und `tilt_<name>` an TILT legen; die gemeldete POS zurück an `pos_<name>` im Bündel `env` von BLINDS legen.",
        "function": [
            {
                "title": "Lesen",
                "text": "Die Ausgänge folgen der Rollladen-Entität: STATE ist der Zustand als Text (open, closed, opening oder closing; ungültig, solange nicht verfügbar), AVAILABLE ist falsch, solange der Rollladen nicht verfügbar oder unbekannt ist, POS ist die gemeldete Position (`current_position`) und TILT die gemeldete Lamellenneigung (`current_tilt_position`). Vor dem Lauf des Plans wird der Baustein in einen Eingangsbaustein für den Zustand, je einen für Position und Neigung und einen Ausgangsbaustein für jeden verdrahteten Eingang zerlegt.",
            },
            {
                "title": "Schreiben",
                "text": "POS und TILT werden wie ein Zahlenausgang geschrieben ([[OUT_REAL]] mit cover Position oder Neigung):\n\n- nur bei Änderung, mit `deadband` (Änderungen kleiner als dieser Wert werden nicht geschrieben) und `min_interval_s` (Mindestabstand zwischen zwei Schreibvorgängen von Position oder Neigung in Sekunden)\n- erst nachdem der Wert einmal gültig war\n- nie beim Plan-Start: auch beim Speichern oder einem eingeschalteten Blatt gilt der beim Start berechnete Wert als geschrieben, außer bei wahrem **SAFE**\n- einem Rollladen, der noch fährt, wird der Wert nicht erneut gesendet\n- ein unverbundener Eingang schreibt nichts\n\n**SAFE** (BOOL, optional) macht POS und TILT zu Sicherheitswerten, zum Beispiel mit dem Ausgang `wind` von [[BLINDS]] (der Windschutz will die Jalousie oben): solange er wahr ist, werden beide sofort geschrieben, ohne `deadband` und `min_interval_s`, **auch beim Plan-Start** (ein Neustart oder Speichern im Sturm fährt die Jalousie hoch), und bei jeder steigenden Flanke von SAFE erneut, auch wenn unverändert. Mit `repeat_s` (mindestens 10 s, 0 = aus) werden sie alle so viele Sekunden erneut gesendet, solange SAFE wahr bleibt, außer der Rollladen zeigt den Wert schon (eine im Sturm von Hand heruntergefahrene Jalousie fährt wieder hoch). Einzelheiten bei [[OUT_REAL]].\n\nIm Dev-Modus wird nur `cover.yaac_test_*` geschrieben. Simulation und Backtest lesen den Verlauf des Rollladens und fahren ihn mit den Schreibvorgängen.",
            },
        ],
        "example": [
            {
                "title": "Verdrahtung mit BLINDS",
                "text": "Eine Jalousie namens blind (UNPACK mit den Schlüsseln pos_blind und tilt_blind):",
                "table": {
                    "head": ["Von", "Nach", "Bedeutung"],
                    "rows": [
                        ["UNPACK `pos_blind`", "COVER POS", "anzufahrende Position"],
                        ["UNPACK `tilt_blind`", "COVER TILT", "zu setzende Lamellenneigung"],
                        [
                            "COVER POS",
                            "env `pos_blind`",
                            "gemeldete Position: daran erkennt der Baustein eine Handfahrt",
                        ],
                    ],
                },
            }
        ],
        "invalid": "Ein ungültiger Wert an POS oder TILT schreibt nichts (der Baustein BLINDS nutzt das, solange die Automatik die Jalousie nicht fährt).",
        "see": ["BLINDS", "UNPACK", "OUT_REAL", "CONFIRM_JOG"],
    },
    "CFG": {
        "description": "Ein Einstellungs-Baustein enthält die Einstellungen einer Art als einen DATA-Wert. `kind` wählt das Schema (blind, power_balance, load, price_window, building, heat_pump, ev_charger, battery, sg_ready, stages, thermal_plan, grid), jede Einstellung hat ihren Standardwert und einen dokumentierten Bereich, und die Eigenschaften zeigen die Einstellungen in Gruppen, markieren Abweichungen und speichern nur diese. Ein Einstellungs-Baustein kann viele Bausteine versorgen (eine Fassade, alle Verbraucher).",
        "function": [
            {
                "title": "Presets und wirksame Werte",
                "text": "Ein Preset (wo die Art welche hat, z. B. der Jalousietyp) setzt mehrere Werte auf einmal; jeder hier gesetzte Wert gewinnt gegen ihn, und die Standardwerte füllen den Rest: Standard < Preset < am Baustein gesetzter Wert. OUT ist flach und enthält den wirksamen Wert jeder Einstellung der Art, {Schlüssel: Wert}. Werte außerhalb ihres Bereichs fehlen in OUT (die Plan-Prüfung meldet sie).\n\nEinstellungen eines stillgelegten Schlüssels, der noch in einem alten Plan gespeichert ist, bleiben gültig.",
            },
            {
                "title": "Verwendung",
                "text": "OUT an den Eingang `cfg` von [[BLINDS]] (Art blind) oder an den Eingang `CFG` von Energie-Bausteinen verdrahten. Dort gewinnt ein am verbrauchenden Baustein selbst gesetzter Wert gegen den Einstellungs-Baustein, und die Standardwerte füllen den Rest: eigener Wert > Einstellungs-Baustein > Standard. Bei der Jalousie gilt die Reihenfolge: Standard < `cfg` < eigene Einstellungen einer Jalousie (`override`) < Profil < Beschatten jetzt.",
            },
            {
                "title": "Art blind",
                "text": "Die Einstellungen der Jalousie liegen in den Gruppen Sonne (wann beschatten), Lamellen (wie beschatten), Hitze und Winter, Wind, Frost und Regen sowie Anwesenheit, Tür und Handfahrt. Der Dialog zeigt die wesentlichen Einstellungen; die übrigen (als erweitert markiert) erscheinen mit dem Schalter Erweitert, und eine Einstellung mit einem Wert wird immer gezeigt. Die Presets `two_way_80` und `one_way_80` setzen die Lamellengeometrie (die übrigen Presets sind der Einfach-Modus und die Fenstertypen, siehe BLINDS):",
                "table": {
                    "head": ["Einstellung", "Standard", "two_way_80", "one_way_80"],
                    "rows": [
                        ["slat_ratio", "0,9", "0,9", "0,9"],
                        ["slat_deg_closed", "80", "80", "80"],
                        ["slat_deg_open", "-80", "-80", "0"],
                        ["tilt_min", "0", "0", "0"],
                        ["tilt_max", "50", "50", "100"],
                        ["tilt_step", "10", "10", "20"],
                        ["tilt_shade", "25", "25", "50"],
                        ["tilt_light", "25", "25", "50"],
                        ["tilt_heat", "30", "30", "60"],
                    ],
                },
            },
        ],
        "invalid": "Ein Wert außerhalb seines Bereichs oder vom falschen Typ fehlt in OUT (der Standard oder der Preset-Wert bleibt); die Plan-Prüfung meldet ihn. Eine unbekannte `kind` ist ein Fehler.",
        "see": ["BLINDS", "FACADE"],
    },
    "CONFIRM_JOG": {
        "description": "Bestätigt eine Wandschalter-Geste mit dem Motor: eine steigende Flanke an TRIG (z. B. von [[TAPS]], Mehrfachtipp) spielt `steps` an MOVE ab, eine kurze Fahrt, die die Menschen im Raum spüren und sehen. Ist die Fahrt zu Ende, ist AUTO für einen Rechenschritt wahr; damit lassen sich die Jalousien zurück auf Automatik schicken ([[BLINDS]] `auto`).",
        "function": [
            {
                "title": "Ablauf",
                "text": "- `steps` ist eine Liste von `Wert:Sekunden`, nacheinander an MOVE abgespielt: -1 = ab, 1 = auf, 0 = Stopp. MOVE an einen Zahlenausgang mit cover = move legen ([[OUT_REAL]]).\n- Standard: 2 s ab, dreimal Lamellen wackeln (0,5 s auf, 0,2 s ab, 0,2 s auf, 0,2 s ab), 2 s auf, 0,5 s Stopp; zusammen 7,8 s.\n- BUSY ist wahr, solange die Fahrt läuft; `idle` ist der Wert an MOVE außerhalb der Fahrt.\n- Ist die Fahrt zu Ende, ist AUTO für einen Rechenschritt wahr. AUTO folgt auch dem Taster BTN (sofort zurück auf Automatik).\n- Ein Auslöser während der Fahrt wird ignoriert.",
            },
            {
                "title": "Rollladen steht unten",
                "text": "Steht der Rollladen unten (POS unter `below` % jetzt oder in den letzten `hold_s` Sekunden), läuft die Fahrt gespiegelt: zuerst auf, dann das Wackeln mit vertauschtem auf und ab. Die Richtung wird zu Beginn der Fahrt festgelegt.",
            },
        ],
        "timing": [
            {
                "title": "Standardfahrt eines Rollladens, der oben steht (POS über `below`): 1 Schritt = 0,1 s",
                "unit": "100 ms",
                "signals": [
                    {"name": "MOVE -1", "wave": _JOG_DOWN},
                    {"name": "MOVE 1", "wave": _JOG_UP},
                    {"name": "BUSY", "wave": _JOG_BUSY},
                    {"name": "AUTO", "wave": _JOG_AUTO},
                ],
            }
        ],
        "example": [
            {
                "title": "Standard-Schritte",
                "table": {
                    "head": ["t [s]", "MOVE", "BUSY", "AUTO"],
                    "rows": [
                        ["0", "-1 (ab)", "wahr", "falsch"],
                        ["2", "1 (auf), dann dreimal Wackeln zu 1,1 s", "wahr", "falsch"],
                        ["5,3", "1 (auf)", "wahr", "falsch"],
                        ["7,3", "0 (Stopp)", "wahr", "falsch"],
                        ["7,8", "0 (idle)", "falsch", "wahr für einen Rechenschritt"],
                    ],
                },
            }
        ],
        "invalid": "Ein ungültiges TRIG ist keine Flanke, ein ungültiges BTN zählt als falsch, ein ungültiges POS zählt als „nicht unten“. Die Fahrt wird nicht ungültig.",
        "start": "Ein TRIG, das beim Start schon wahr ist, ist keine Flanke: die Fahrt beginnt erst mit einer steigenden Flanke danach. Ein ungültiger Text in `steps` wird von der Plan-Prüfung gemeldet (Format `Wert:Sekunden, ...`).",
        "see": ["SEQ", "TAPS", "BLINDS", "OUT_REAL"],
    },
    "SOLAR_TEMP": {
        "description": "Addiert einen solaren Gewinn zu einer Temperatur: OUT = IN + K x RAD, mit RAD der Globalstrahlung in W/m² (z. B. von einem Strahlungssensor oder einem [[FORECAST]]-Baustein).",
        "function": [
            {
                "title": "Berechnung",
                "text": "- Der Zuschlag ist K x RAD in Kelvin; ein negatives RAD zählt als 0. Mit K = 0,0125 (Standard) zählen 20 °C bei 800 W/m² als 30 °C.\n- MAX begrenzt den addierten Zuschlag in Kelvin (0 oder kleiner = keine Grenze).",
            }
        ],
        "example": [
            {
                "text": "IN = 20 °C:",
                "table": {
                    "head": ["RAD [W/m²]", "K", "MAX [K]", "OUT [°C]"],
                    "rows": [
                        ["800", "0,0125", "0", "30"],
                        ["800", "0,0125", "5", "25"],
                        ["400", "0,0125", "0", "25"],
                        ["0", "0,0125", "0", "20"],
                        ["-50", "0,0125", "0", "20"],
                        ["ungültig", "0,0125", "0", "20"],
                    ],
                },
            }
        ],
        "invalid": "Ungültiges IN: OUT ist ungültig. Ungültiges RAD: keine Korrektur (OUT = IN). Ein ungültiges K zählt als 0,0125, ein ungültiges MAX als keine Grenze.",
        "see": ["FORECAST", "BLINDS"],
    },
}
