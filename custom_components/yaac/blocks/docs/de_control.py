# ruff: noqa: E501  (text data)
"""Dokumentation der Regler-Bausteine (Deutsch); Englisch in ``en_control``. Format: siehe ``docs``."""

from __future__ import annotations

from typing import Any

DOCS: dict[str, dict[str, Any]] = {
    "HAND_OVERRIDE": {
        "description": "Der Handeingriff pausiert einen Automatikwert, solange jemand das Gerät von Hand verstellt hat. **AUTO** ist der Wert, den der Plan will, **ACT** der vom Gerät zurückgelesene Wert (dieselbe Entität wie der Ausgang, bei Bedarf mit Attribut). Folgt ACT dem Wert AUTO, ist **OUT** = AUTO. Entfernt sich ACT vom zuletzt gesendeten Wert (dem letzten OUT) und bleibt dort, nimmt der Baustein einen Handeingriff an (ein Sprung von AUTO selbst ist kein Handeingriff und geht sofort auf OUT): für `t_pause_s` hält OUT den Handwert (das ACT bei der Erkennung), **HAND** ist wahr und **REMAIN** zählt die Restminuten. Typische Anwendung: ein Raumthermostat, das auch am Gerät bedient wird, zwischen Zeitplan und Ausgabebaustein der Climate-Entität.",
        "function": [
            {
                "title": "Handeingriff erkennen",
                "text": "- Eine Abweichung |ACT − letztes OUT| über `tol` (das Gerät hat den zuletzt gesendeten Wert verlassen), die `t_stable_s` lang bleibt, ist ein Handeingriff. Eine Änderung von AUTO (Zeitplan, gelernter Sollwert, Zentralheizung, gespeicherter Basis-Sollwert) ist keine Abweichung: OUT folgt sofort, und bis das Gerät gefolgt ist (höchstens `t_stable_s`) gilt sie nicht als Handeingriff. Ein ACT, das AUTO entspricht, ist nie eine Abweichung.\n- `t_stable_s` ist länger als der Mindestabstand des Schreibers (des Ausgabebausteins), eigenes Schreiben, das ACT erst nach einer Weile erreicht, zählt also nie. Es ist mindestens 1 s; ein mit 0 gespeicherter Plan läuft mit 1.\n- `tol` muss über der Totzone des Schreibers und der Schrittweite des Geräts (Rundung) liegen. Sonst zählen Werte, die YAAC wegen der Totzone nicht geschrieben hat oder die das Gerät gerundet hat, als Handeingriff.\n- Eine Abweichung, die vor `t_stable_s` endet (zum Beispiel das eigene Schreiben kommt zurück), wird ignoriert; die Zeit beginnt bei der nächsten Abweichung neu.",
            },
            {
                "title": "Die Pause",
                "text": "- `t_pause_s` lang hält OUT den Handwert (das ACT bei der Erkennung) und HAND ist wahr. REMAIN zählt die Restminuten (0 = keine Pause).\n- Die Pause endet vorzeitig bei steigender Flanke von RST, wenn EN falsch wird und, mit `end_on_auto_change`, wenn AUTO 5 Sekunden lang um mehr als `tol` von seinem Wert zu Beginn der Pause entfernt steht. Ein kurzzeitiger AUTO nach einem Neustart beendet die Pause also nicht.\n- Mit EN falsch gibt es keine Erkennung und OUT = AUTO.",
            },
            {
                "title": "Änderungen während der Pause",
                "text": "In der Pause wird ACT nur dann ein neuer Handwert, wenn es von dem abweicht, was der Baustein ausgegeben hat, und `t_stable_s` lang abweicht. Die Dauer der Pause beginnt dabei nicht neu.\n\nEin konstanter Versatz, der nach dem Baustein aufgeschaltet wird (zum Beispiel eine Anhebung des Sollwerts), wird am Echo des eigenen Schreibens erkannt: eine ACT-Änderung innerhalb von 120 s nach einer Änderung von OUT gilt als dieser Versatz und nicht als Handeingriff. Ein neuer Handwert ist dann ACT minus dieser Versatz.",
            },
            {
                "title": "Nach der Pause",
                "text": "Nach dem Ende einer Pause wird die Abweichung ignoriert, bis ACT einmal AUTO entsprach oder `t_stable_s` vergangen ist, damit das noch nicht beschriebene Gerät nicht als neuer Handeingriff gilt.",
            },
            {
                "title": "Zentrales Zurücksetzen",
                "text": "Ein [[CENTRAL_HEAT]]-Baustein kann diesen Baustein als Ziel verknüpfen (Funktion `reset`, Auswahldialog des Zentralbausteins). Sein Befehl RESET beendet dann die Handpause wie eine steigende Flanke an `RST`, einmal, in jedem laufenden verknüpften Baustein. Sonst ändert sich nichts; ohne Zentralbaustein arbeitet der Baustein wie bisher.",
            },
            {
                "title": "Absenkungen des Plans: FREEZE",
                "text": "FREEZE ist für jede Absenkung nötig, die der Plan selbst hinter diesem Baustein schreibt (Fenster offen, Abwesenheit); sonst gilt der geschriebene Wert als Handeingriff.\n\nSolange FREEZE wahr ist, vergleicht die Erkennung das bei der steigenden Flanke von FREEZE gemerkte ACT statt des aktuellen, es beginnt keine neue Pause und eine laufende Pause behält ihren Handwert. Nach dem Ende von FREEZE gilt dieselbe Schonzeit (`t_stable_s`) wie nach einer Pause.",
            },
        ],
        "timing": [
            {
                "title": "Handeingriff bei 1, erkannt nach t_stable_s, Pause von t_pause_s, dann zurück auf AUTO (Werte beliebig; 1 Schritt = 15 min, t_stable_s = 15 min, t_pause_s = 4 h)",
                "unit": "×15 min",
                "signals": [
                    {"name": "AUTO", "points": [[0, 20]], "max": 100},
                    {
                        "name": "ACT",
                        "points": [[0, 20], [1, 20], [1, 60], [18, 60], [18, 20]],
                        "max": 100,
                    },
                    {
                        "name": "OUT",
                        "points": [[0, 20], [2, 20], [2, 60], [18, 60], [18, 20]],
                        "max": 100,
                    },
                    {"name": "HAND", "wave": "00111111111111111100"},
                    {"name": "REMAIN", "points": [[0, 0], [2, 0], [2, 240], [18, 0]], "max": 240},
                ],
                "marks": [
                    {"t": 1, "text": "Hand"},
                    {"t": 2, "text": "t_stable_s"},
                    {"t": 18, "text": "t_pause_s"},
                ],
            },
            {
                "title": "AUTO ändert sich in der Pause (end_on_auto_change): die Pause endet nach 5 s",
                "unit": "×15 min",
                "signals": [
                    {"name": "AUTO", "points": [[0, 20], [6, 20], [6, 40]], "max": 100},
                    {
                        "name": "ACT",
                        "points": [[0, 20], [1, 20], [1, 60], [6, 60], [6, 40]],
                        "max": 100,
                    },
                    {
                        "name": "OUT",
                        "points": [[0, 20], [2, 20], [2, 60], [6, 60], [6, 40]],
                        "max": 100,
                    },
                    {"name": "HAND", "wave": "001111000000"},
                ],
                "marks": [
                    {"t": 1, "text": "Hand"},
                    {"t": 2, "text": "Pause"},
                    {"t": 6, "text": "AUTO"},
                ],
            },
        ],
        "example": [
            {
                "title": "Thermostat von Hand höher gestellt",
                "text": "tol = 0,3, t_stable_s = 900 s, t_pause_s = 14400 s; AUTO = 21. Jemand stellt das Gerät in Minute 10 auf 23:",
                "table": {
                    "head": ["t [min]", "Ereignis", "OUT", "HAND", "REMAIN [min]"],
                    "rows": [
                        ["0", "ACT = AUTO = 21", "21", "falsch", "0"],
                        ["10", "ACT wird 23", "21", "falsch", "0"],
                        ["24", "Abweichung seit 14 min", "21", "falsch", "0"],
                        ["25", "Abweichung seit t_stable_s: Pause beginnt", "23", "wahr", "240"],
                        ["145", "Pause läuft", "23", "wahr", "120"],
                        ["265", "t_pause_s abgelaufen", "21", "falsch", "0"],
                    ],
                },
            },
            {
                "title": "AUTO ändert sich in der Pause",
                "text": "Die Pause des ersten Beispiels läuft. In Minute 85 ändert der Plan AUTO auf 19 (mehr als `tol` von den 21 zu Beginn der Pause entfernt). OUT verlässt den Handwert 5 s später:",
                "table": {
                    "head": ["t", "Ereignis", "OUT", "HAND"],
                    "rows": [
                        ["25 min", "Pause läuft", "23", "wahr"],
                        ["85 min", "AUTO = 19", "23", "wahr"],
                        ["85 min 5 s", "AUTO steht 5 s entfernt", "19", "falsch"],
                    ],
                },
            },
            {
                "title": "Versatz hinter dem Baustein",
                "text": "Hinter dem Baustein wird eine Anhebung um +1 K aufgeschaltet, das Gerät meldet also 24, während OUT 23 ist. Die Pause hat gerade begonnen (OUT = 23):",
                "table": {
                    "head": ["t", "Ereignis", "ACT", "OUT"],
                    "rows": [
                        [
                            "+30 s",
                            "Echo des eigenen Schreibens: ACT = OUT + 1, Versatz 1 gelernt",
                            "24",
                            "23",
                        ],
                        ["+34 min", "kein neuer Handwert: ACT = OUT + Versatz", "24", "23"],
                        [
                            "später",
                            "jemand stellt das Gerät auf 25 und ACT bleibt t_stable_s lang dort",
                            "25",
                            "24",
                        ],
                    ],
                },
            },
        ],
        "port_notes": {
            "tol": "Muss über der Totzone des Schreibers und der Schrittweite des Geräts (Rundung) liegen, sonst zählen YAACs eigene, nicht geschriebene oder gerundete Werte als Handeingriff.",
            "t_stable_s": "Länger als der Mindestabstand des Schreibers, damit eigenes Schreiben nie zählt. Mindestens 1.",
            "FREEZE": "Für jede Absenkung nötig, die der Plan selbst hinter diesem Baustein schreibt (Fenster, Abwesenheit); sonst gilt sie als Handeingriff.",
            "hold_pending": "Solange eine Abweichung ansteht (`t_stable_s` noch nicht um), behält OUT den Wert vom Beginn der Abweichung, auch wenn AUTO sich ändert (Rampe). Beim Planstart wird das letzte OUT behalten: weicht ACT davon um mehr als `tol` ab, wurde während der Plan nicht lief von Hand verstellt, OUT = ACT wird gehalten und nach `t_stable_s` wird daraus eine normale Pause; entspricht ACT noch dem Wert, wird ein geändertes AUTO (neuer Basis-Sollwert nach dem Speichern) sofort geschrieben und es gibt keinen Handeingriff. Ohne behaltenen Wert (erster Start) ist unbekannt, ob ACT eine Handänderung oder ein alter Sollwert ist: AUTO wird geschrieben. Sonst würde der Schreiber den Handwert überschreiben, bevor er übernommen ist. Ist die Abweichung weg, folgt OUT wieder AUTO; bei einer Pause ist OUT = Handwert. Wird über einen Neustart nicht behalten. Aus = OUT = AUTO wie bisher.",
            "end_on_auto_change": "AUTO muss 5 s lang um mehr als `tol` von seinem Wert zu Beginn der Pause entfernt stehen; ein kurzzeitiger AUTO nach einem Neustart beendet die Pause nicht.",
        },
        "invalid": "AUTO ungültig macht OUT ungültig, außer es läuft eine Pause (OUT behält den Handwert). ACT ungültig pausiert die Erkennung und behält den Zustand. EN ungültig (zum Beispiel ein ausgefallenes Thermostat) behält den Zustand ebenfalls; nur ein ausdrückliches falsch beendet die Pause und schaltet die Erkennung ab. RST oder FREEZE, die nicht wahr sind, gelten als falsch.",
        "start": "Die Pause überlebt einen Neustart (Startzeit, Handwert und AUTO bei Beginn werden gespeichert). Nach einer wiederhergestellten Pause darf der Schreiber wieder schreiben, daher gilt eine ACT-Änderung in den ersten 120 s als Echo des eigenen Schreibens. Eine begonnene, noch nicht bestätigte Abweichung wird nicht gespeichert.",
        "see": ["SETPOINT_LEARN", "ASK"],
    },
    "ASK": {
        "description": 'Der Frage-Baustein stellt eine Frage mit zwei bis fünf Tasten und gibt die Antwort als Impuls aus. Er verbindet eine Automatik mit den Menschen im Haus: "Jalousien schließen?", "Sollwert dauerhaft anheben?". Die Frage geht aufs Handy (push), nach Einstellungen → Reparaturen (repair) oder an beides; die Antwort kommt an **YES**, **NO** oder einem der optionalen **ALT**, **ALT2**, **ALT3**, oder an **TIMEOUT**, wenn niemand rechtzeitig antwortet.',
        "function": [
            {
                "title": "Kanäle",
                "text": "Der Parameter `channel` wählt, wo die Frage erscheint:",
                "table": {
                    "head": ["Wert", "Bedeutung"],
                    "rows": [
                        [
                            "push",
                            "Eine Benachrichtigung mit Aktionstasten über die Home-Assistant-Companion-App. `service` nennt die Notify-Aktionen der Handys (zum Beispiel `notify.mobile_app_pixel`, mehrere durch Komma getrennt).",
                        ],
                        [
                            "repair",
                            "Ein behebbares Problem unter Einstellungen → Reparaturen; sein Dialog bietet die Tasten an.",
                        ],
                        [
                            "both",
                            "Auf beiden Kanälen. Die erste Antwort irgendwo zählt und entfernt die Frage vom anderen Kanal.",
                        ],
                    ],
                },
            },
            {
                "title": "Fragen stellen",
                "text": "- Eine steigende Flanke von TRIG fragt. TRIG, das beim Planstart schon wahr ist, fragt ebenfalls, wenn keine Frage offen ist (eine offene übersteht den Neustart und wird nicht zweimal gestellt).\n- Ein Auslöser, der kommt, während die Frage nicht erlaubt ist (EN falsch, CANCEL wahr), wird gestellt, sobald sie erlaubt ist, solange TRIG wahr bleibt.\n- Bei offener Frage fragt eine neue steigende Flanke erneut: die alten Antworten zählen nicht mehr und der Timeout beginnt neu.\n- Um die nächste Frage gleich nach einer Antwort zu stellen, muss TRIG für eine Auswertung auf falsch gehen.\n- Der optionale Texteingang MSG ersetzt `message` für eine Frage, wenn er verdrahtet und bei der steigenden Flanke von TRIG nicht leer ist. Eine Änderung von MSG bei offener Frage sendet nichts Neues.",
            },
            {
                "title": "Antworten und Ausgänge",
                "text": "YES, NO und, mit einer dritten, vierten und fünften Taste, ALT, ALT2 und ALT3 pulsen für eine Auswertung wahr mit der Antwort; TIMEOUT pulst, wenn niemand rechtzeitig geantwortet hat. OPEN ist wahr, solange die Frage wartet. Die ALT-Ausgänge gibt es nur, solange `alt_label`, `alt2_label` oder `alt3_label` gesetzt ist. Eine Taste einer älteren Frage (einer älteren Benachrichtigung) zählt nicht; nur die erste Antwort auf die offene Frage zählt.\n\nANSWER enthält das Ergebnis der letzten Frage:",
                "table": {
                    "head": ["ANSWER", "Bedeutung"],
                    "rows": [
                        ["yes", "erste Taste (`yes_label`)"],
                        ["no", "zweite Taste (`no_label`)"],
                        ["alt", "dritte Taste (`alt_label`)"],
                        ["alt2", "vierte Taste (`alt2_label`)"],
                        ["alt3", "fünfte Taste (`alt3_label`)"],
                        ["timeout", "niemand hat innerhalb von `timeout_s` geantwortet"],
                        ["cancel", "die Frage wurde zurückgezogen"],
                    ],
                },
            },
            {
                "title": "Zurückziehen",
                "text": "CANCEL wahr oder EN falsch zieht eine offene Frage zurück: kein Impuls, ANSWER = cancel. Ein Zurückziehen zählt als keine Antwort: solange TRIG wahr bleibt, wird die Frage wieder gestellt, sobald sie wieder erlaubt ist.",
            },
            {
                "title": "Timeout und Aufräumen",
                "text": "- `timeout_s` ist die Wartezeit auf eine Antwort: -1 = automatisch (1800 s bei push, keine bei nur repair), 0 = kein Timeout, höchstens 7 Tage.\n- Wenn die Frage endet (Antwort, Timeout oder Zurückziehen), wird sie vom Handy (clear_notification mit ihrem `tag`, wenn `clear` an ist) und aus den Reparaturen entfernt.\n- Alle Benachrichtigungen eines Bausteins teilen sich einen Tag (`tag`, leer = einer je Plan und Baustein): eine neue Frage ersetzt die vorige auf dem Handy.\n- Eine offene Frage übersteht einen Neustart. Ein Reparatur-Eintrag bleibt, bis er beantwortet oder zurückgezogen wird, und verschwindet, wenn der Plan deaktiviert oder gelöscht oder der Baustein entfernt wird.",
            },
            {
                "title": "Fehler und Testmodi",
                "text": "- Eine fehlgeschlagene Benachrichtigung erscheint als Baustein-Fehler.\n- Im Dev-Modus werden keine Benachrichtigungen gesendet (Reparaturen funktionieren).\n- In einer Simulation wird nichts gesendet: von Hand beantworten (YES, NO, ALT, ALT2 oder ALT3 am Baustein auf wahr zwingen) oder mit einem Szenario-Eintrag `answer`.",
            },
        ],
        "timing": [
            {
                "title": "Frage mit YES beantwortet, danach eine Frage mit Timeout (timeout_s = 4 min; Impulse einen Schritt breit gezeichnet)",
                "unit": "min",
                "signals": [
                    {"name": "TRIG", "wave": "0110000011100000"},
                    {"name": "OPEN", "wave": "0110000011110000"},
                    {"name": "YES", "wave": "0001000000000000"},
                    {"name": "TIMEOUT", "wave": "0000000000001000"},
                ],
                "marks": [
                    {"t": 1, "text": "Frage"},
                    {"t": 3, "text": "Ja getippt"},
                    {"t": 8, "text": "Frage"},
                    {"t": 12, "text": "timeout_s"},
                ],
            },
            {
                "title": "CANCEL zieht die Frage zurück, während TRIG wahr bleibt: sie wird erneut gestellt, dann mit NO beantwortet",
                "unit": "min",
                "signals": [
                    {"name": "TRIG", "wave": "011111111111"},
                    {"name": "CANCEL", "wave": "000011100000"},
                    {"name": "OPEN", "wave": "011100011000"},
                    {"name": "NO", "wave": "000000000100"},
                ],
                "marks": [
                    {"t": 1, "text": "Frage"},
                    {"t": 4, "text": "CANCEL"},
                    {"t": 7, "text": "erneut"},
                    {"t": 9, "text": "Nein getippt"},
                ],
            },
        ],
        "example": [
            {
                "title": "Antwort und Timeout",
                "text": "`channel` push, `timeout_s` 240 (Alt-Tasten unbenutzt). TRIG ist ein Schalter, der zweimal eingeschaltet wird:",
                "table": {
                    "head": ["t [min]", "Ereignis", "OPEN", "Impuls", "ANSWER"],
                    "rows": [
                        ["0", "TRIG falsch", "falsch", "—", "(leer)"],
                        ["1", "TRIG steigt: Benachrichtigung gesendet", "wahr", "—", "(leer)"],
                        ["3", "Tipp auf Ja", "falsch", "YES", "yes"],
                        ["8", "TRIG aus und wieder an: erneut gefragt", "wahr", "—", "yes"],
                        [
                            "12",
                            "timeout_s abgelaufen, niemand hat geantwortet",
                            "falsch",
                            "TIMEOUT",
                            "timeout",
                        ],
                    ],
                },
            },
            {
                "title": "Frage eines Lerners",
                "text": 'Der Lerner SETPOINT_LEARN fragt über ASK: sein ASK_UP geht an TRIG, sein QUESTION an MSG, die Impulse YES, NO (und ALT, ALT2, ALT3 mit `alt_label` "1 Woche", "2 Wochen", "4 Wochen") gehen zurück an YES, NO, SNZ1, SNZ2, SNZ3. Mit `channel` repair (oder both) und `timeout_s` 0 bleibt die Frage stehen, bis jemand antwortet.',
            },
        ],
        "port_notes": {
            "MSG": "Wenn verdrahtet und bei der steigenden Flanke von TRIG nicht leer, ersetzt der Text `message` für diese Frage (Benachrichtigung und Reparatur). Eine Änderung bei offener Frage sendet nichts Neues; der Text der offenen Frage wird gespeichert.",
            "timeout_s": "-1 = automatisch: 1800 s bei push, keine bei nur repair. 0 = kein Timeout. Höchstens 7 Tage.",
        },
        "invalid": "Der Baustein wird nicht ungültig: ein ungültiges TRIG oder CANCEL gilt als falsch, ein ungültiges EN als falsch (eine offene Frage wird zurückgezogen), ein ungültiges oder leeres MSG als nicht verdrahtet.",
        "start": "Eine offene Frage (Kennung, Frist, Text und die letzte Antwort) wird gespeichert, daher zählt ein Tipp nach dem Neustart noch und die Frage wird nicht zweimal gestellt. TRIG, das beim Planstart schon wahr ist, fragt nur, wenn keine Frage offen ist.",
        "see": ["SETPOINT_LEARN", "HAND_OVERRIDE"],
    },
    "SETPOINT_LEARN": {
        "description": 'Lernt aus wiederholten Handeingriffen, wie der Sollwert eines Raums verschoben werden soll. Der gelernte Versatz ist eine Kurve über der Außentemperatur **AT** (eine für Heizen, eine für Kühlen), damit "zu kalt bei 3 °C außen" nicht auch im Frühjahr den Sollwert anhebt. **OFS** ist die Kurve bei der aktuellen AT in K; er wird zum Grundsollwert des Raums addiert. Der Baustein ändert eine Kurve nie von selbst: nach genug Korrekturen in derselben Richtung in einem Außentemperaturbereich fragt er (**ASK_UP**, **QUESTION**, an einen ASK-Baustein zu verdrahten) und erst ein YES ändert die Kurve.',
        "function": [
            {
                "title": "Handeingriff erkennen",
                "text": "- Ein Handeingriff ist eine Änderung der Zieltemperatur ACT des Thermostats weg vom Sollwert SP, den YAAC vorgibt (der Wert am Eingang des Ausgabebausteins), um mindestens `min_dev`, die `hold_s` lang bleibt.\n- YAACs eigenes Schreiben bewegt ACT zu SP hin und zählt nie. Eine spätere Änderung von SP (zum Beispiel die Handpause, die ACT übernimmt) bestätigt oder verwirft eine begonnene Änderung nicht. Eine Änderung, die vor `hold_s` zurückgenommen wird, wird verworfen.\n- Die Größe der Änderung ist ACT minus SP bei ihrem Beginn; die Außentemperatur AT bei ihrem Beginn wird mit ihr gemerkt.\n- Eine Änderung, die ACT nicht bestätigen kann, weil ACT am Ende der Haltezeit ungültig ist, wird verworfen. Fehlt ACT oder SP oder ist EN falsch, gibt es keine Erkennung (zum Beispiel bei offenem Fenster oder wenn das Thermostat nicht in seinem manuellen Modus ist).",
            },
            {
                "title": "Korrekturen zählen",
                "text": "- Es gibt ein AT-Segment pro Kurvenpunkt, um ihn zentriert: Punkt ± `at_step`/2 (mit `at_step` 4 deckt der Punkt 0 die AT -2 bis 2, der Punkt 4 deckt 2 bis 6). Die Enden sind offen: unter dem ersten und über dem letzten Punkt zählt das Segment dieses Endpunkts. `band` legt keine Segmente fest. Ohne Leitung an AT gibt es ein Segment.\n- Pro Saison (Heizen, Kühlen solange COOL an ist) und Segment zählt jeder bestätigte Eingriff +1 (angehoben) oder -1 (abgesenkt) bei der AT seines Beginns. Ein Gegeneingriff hebt einen auf: hoch, hoch, runter = +1. Ohne `lower` hebt ein Absenken nur auf (der Zähler geht nie unter 0).\n- Mehrere Klicks, die einen gehaltenen Eingriff bilden, zählen einmal.\n- Sobald der Zähler eines Segments `n_corr` (5) erreicht, kommt die Frage (mit `lower` auch bei -`n_corr`). Andere Segmente zählen für sich.\n- Es gibt kein Zeitfenster: Zähler verfallen nicht. YES, NO und SNZ1 bis SNZ3 setzen den Zähler des gefragten Segments zurück.\n- COUNT zeigt den Zähler des Segments der aktuellen AT, REMAIN die noch nötigen Korrekturen (`n_corr` - |COUNT|).",
            },
            {
                "title": "Die Frage",
                "text": '- ASK_UP geht an und QUESTION enthält den Text mit dem Kurvenpunkt des Segments (zum Beispiel "Living room: setpoint permanently +0.5 K at around 5 °C outside and colder?"), bis YES oder NO kommt.\n- Es kommt keine Frage, wenn die Kurve bei dieser AT schon am Grenzwert ±`max_ofs` steht oder innerhalb der Ruhezeit bei dieser AT (`band` K um den Punkt, 0: `at_step`).\n- ASK_UP und ASK_DOWN bleiben an, solange die Frage offen ist, und gehen nach jeder Antwort für eine Ausführung auf falsch, damit ein zweites bereites Band seine eigene steigende Flanke bekommt.\n- ASK_UP an TRIG und QUESTION an MSG eines ASK-Bausteins verdrahten und dessen Antworten zurück (zum Beispiel mit dem Kanal repair und ohne Timeout). Eine Frage, die CANCEL des ASK-Bausteins zurückzieht, ist keine Antwort: sie bleibt offen und wird erneut gestellt.\n- Mit `lower` funktioniert dasselbe für das Absenken: ASK_DOWN, −`step`.',
                "sub": [
                    {
                        "title": "Antworten",
                        "text": "Alle Antworten sind steigende Flanken (nicht beim Planstart). Alle setzen den Zähler des Segments zurück.",
                        "table": {
                            "head": ["Eingang", "Wirkung"],
                            "rows": [
                                ["YES", "Ändert die Kurve um `step` (siehe unten)."],
                                [
                                    "NO",
                                    "Keine Frage bei dieser AT (±`band` K) für `snooze_d` Tage (14).",
                                ],
                                [
                                    "SNZ1",
                                    'Wie NO, für `snooze1_d` Tage (7: "eine Woche nicht fragen").',
                                ],
                                ["SNZ2", "Wie NO, für `snooze2_d` Tage (14)."],
                                [
                                    "SNZ3",
                                    "Wie NO, für `snooze3_d` Tage (28). SNZ1 bis SNZ3 können von den Tasten ALT, ALT2 und ALT3 von ASK kommen.",
                                ],
                            ],
                        },
                    }
                ],
            },
            {
                "title": "Was YES ändert",
                "text": "YES ändert die gelernte Kurve der Jahreszeit (Heizen oder, solange COOL an ist, Kühlen) um `step` bei der AT der Frage und auf einer Seite davon. Die Punkte auf der anderen Seite bleiben; die Kurve geht über das eine Segment dazwischen über.",
                "table": {
                    "head": ["Jahreszeit, Richtung", "Punkte, die die volle Änderung bekommen"],
                    "rows": [
                        [
                            "Heizen, anheben",
                            "der erste Punkt bei oder über der AT und jeder kältere Punkt (zu kalt bei 4 °C ist darunter mindestens so kalt)",
                        ],
                        [
                            "Heizen, absenken",
                            "der letzte Punkt bei oder unter der AT und jeder wärmere Punkt",
                        ],
                        [
                            "Kühlen, anheben",
                            "der letzte Punkt bei oder unter der AT und jeder wärmere Punkt (überkühlt bei 24 °C ist es bei mehr Wärme erst recht)",
                        ],
                        [
                            "Kühlen, absenken",
                            "der erste Punkt bei oder über der AT und jeder kältere Punkt",
                        ],
                    ],
                },
                "sub": [
                    {
                        "title": "Regeln für die geänderte Kurve",
                        "text": "- Die geänderte Seite wird geglättet, sodass sie nie unter (Anheben) oder über (Absenken) dem Niveau bei der AT landet: die Heizkurve fällt weiter mit der AT, die Kühlkurve steigt.\n- Jeder Punkt ist auf ±`max_ofs` begrenzt.\n- Eine AT außerhalb der Punkte zählt als der nächste Endpunkt.\n- Ohne AT (nicht verdrahtet) ändert sich jeder Punkt.",
                    },
                    {
                        "title": "apply: local",
                        "text": 'Mit `apply` `local` ändert YES nur den Punkt des Segments der Frage um `step` (keine Glättung). Zum Beispiel für eine Beschattungskorrektur in % über der Sonnenhöhe: `at_min` / `at_max` / `at_step` 0 … 60 … 5, `unit` "%", `at_unit` "°".',
                    },
                ],
            },
            {
                "title": "Die Versatzkurve",
                "text": "- OFS ist die Kurve der aktuellen Jahreszeit (COOL) bei der aktuellen AT: Punkte alle `at_step` K von `at_min` bis `at_max` (höchstens 20 Punkte), dazwischen linear, außerhalb gehalten. Solange AT ungültig ist, nutzt OFS die letzte AT; vor der ersten AT ist es der Mittelwert der Punkte.\n- OFS_HEAT und OFS_COOL geben beide Kurven bei der aktuellen AT aus; CURVE_HEAT und CURVE_COOL geben die Punkte als Text `x:y; x:y` aus (AT in °C : Versatz in K).\n- OFS zum Grundsollwert des Raums addieren. Eine Leitung zurück in die Sollwertkette braucht `delay`.\n- Ändert man `at_min`, `at_max` oder `at_step`, wird die gelernte Kurve auf die neuen Punkte übertragen.",
                "sub": [
                    {
                        "title": "Kurve von Hand setzen",
                        "text": "Die Eigenschaften zeigen beide Kurven in einem Kurveneditor (online: die gelernten Kurven CURVE_HEAT und CURVE_COOL). Eine bearbeitete Kurve (`curve_heat` / `curve_cool`, `x:y` wie bei INTERP) oder ein fester Wert (`ofs_heat` / `ofs_cool`) wird übernommen, wenn er geändert wird. Ein leeres `curve_heat` oder `curve_cool` heißt: nur gelernt.",
                    }
                ],
            },
            {
                "title": "Ohne Außentemperatur",
                "text": "Ohne Leitung an AT gibt es einen Zähler und jedes YES hebt die ganze Kurve an: ein fester Versatz. Die Frage nutzt den Text `question` (ohne AT).",
            },
            {
                "title": "Rückmeldung: COUNT, REMAIN, INFO",
                "text": '- COUNT ist der Zähler (mit Vorzeichen) des Segments der aktuellen AT (+ angehoben, - abgesenkt), REMAIN die dort noch nötigen Korrekturen.\n- INFO sagt es in Worten in der Sprache `lang`, zum Beispiel "Wärmer: noch 3 Korrekturen nötig (außen um 0 °C)" ("Kühler" beim Absenken) oder "Noch keine Korrekturen in diesem Bereich (außen um 0 °C)". Mit `apply` `local` steht kein "außen" im Text und es gilt `at_unit`.\n- Für Home Assistant in den Bausteineigenschaften `expose` für REMAIN einschalten (ein Sensor); INFO ist ein Text und lässt sich über einen TEXT-Ausgabebaustein auf einer Karte zeigen.',
            },
            {
                "title": "Fragetext",
                "text": 'QUESTION wird aus `question` (ohne AT) oder `question_at` (mit AT) gebildet; leer = der Standard von `lang`. Die Standards sind "{room}: Sollwert dauerhaft {step}{unit}?" und "{room}: Sollwert dauerhaft {step}{unit}, {range}?". Platzhalter:',
                "table": {
                    "head": ["Platzhalter", "Bedeutung"],
                    "rows": [
                        ["{room}", "`room` (leer = Baustein-ID)"],
                        [
                            "{step}",
                            "`step` mit Vorzeichen; `decimal` legt . oder , als Dezimalzeichen fest",
                        ],
                        ["{dir}", "anheben oder absenken"],
                        ["{unit}", "`unit` des Schritts (K, %, ...) in den Standardtexten"],
                        ["{at}", "Außentemperatur in ganzen °C"],
                        [
                            "{range}",
                            'wo die Änderung gilt, zum Beispiel "außen um 5 °C und kälter" (Heizen, anheben) oder "und wärmer"; mit `apply` `local`: "um 30 °" (`at_unit`)',
                        ],
                    ],
                },
            },
        ],
        "timing": [
            {
                "title": "Eine Änderung muss hold_s (10 min) bleiben: die erste wird nach 8 min zurückgenommen und ignoriert, die zweite zählt und COUNT wird 1",
                "unit": "min",
                "signals": [
                    {
                        "name": "ACT−SP",
                        "points": [
                            [0, 0],
                            [2, 0],
                            [2, 0.5],
                            [10, 0.5],
                            [10, 0],
                            [14, 0],
                            [14, 0.5],
                            [28, 0.5],
                            [28, 0],
                        ],
                        "max": 1,
                    },
                    {"name": "COUNT", "points": [[0, 0], [24, 0], [24, 1]], "max": 5},
                ],
                "marks": [
                    {"t": 2, "text": "verworfen"},
                    {"t": 14, "text": "Änderung"},
                    {"t": 24, "text": "hold_s"},
                ],
            }
        ],
        "example": [
            {
                "title": "Fünfmal anheben, dann YES",
                "text": "Heizen, AT verdrahtet und 3 °C, Standardwerte (`n_corr` 5, `band` 5, `step` 0,5, `min_dev` 0,3, `hold_s` 600 s). Ab und zu stellt jemand das Thermostat länger als 10 Minuten von 21 auf 21,5; YAAC schreibt danach 21 zurück. Ein Absenken bei gleicher AT würde eines aufheben:",
                "table": {
                    "head": ["Tag", "Handeingriff", "COUNT", "REMAIN", "ASK_UP"],
                    "rows": [
                        ["0", "+0,5 K", "1", "4", "falsch"],
                        ["1", "+0,5 K", "2", "3", "falsch"],
                        ["2", "keiner", "2", "3", "falsch"],
                        ["3", "+0,5 K", "3", "2", "falsch"],
                        ["4", "+0,5 K", "4", "1", "falsch"],
                        ["5", "keiner", "4", "1", "falsch"],
                        ["6", "+0,5 K", "5", "0", "wahr"],
                    ],
                },
            },
            {
                "title": "Die Kurve nach YES",
                "text": 'QUESTION war "Living room: setpoint permanently +0.5 K at around 5 °C outside and colder?". Nach YES (`at_min` −15, `at_max` 25, `at_step` 5) sind die Punkte bis 5 °C angehoben; OFS ist 0,5 bei AT 3 °C, 0,25 bei 7,5 °C und ab 10 °C 0. COUNT ist wieder 0 (REMAIN 5) und ASK_UP falsch.',
                "table": {
                    "head": ["AT [°C]", "vorher", "nach YES"],
                    "rows": [
                        ["−15", "0", "0,5"],
                        ["−10", "0", "0,5"],
                        ["−5", "0", "0,5"],
                        ["0", "0", "0,5"],
                        ["5", "0", "0,5"],
                        ["10", "0", "0"],
                        ["15", "0", "0"],
                        ["20", "0", "0"],
                        ["25", "0", "0"],
                    ],
                },
            },
            {
                "title": "Absenken und Kühlen",
                "text": 'Mit `lower` ergeben fünf Absenkungen um 0,5 K bei 3 °C die Frage "... −0.5 K at around 5 °C outside and warmer?" (ASK_DOWN). Nach YES sind die Punkte 5 °C und wärmer −0,5 und die Punkte 0 °C und kälter bleiben 0.\n\nBeim Kühlen (COOL an) geht ein Anheben bei 21 °C (Punkt 20 °C) auf die wärmere Seite: die Punkte 20 °C und 25 °C bekommen +0,5, die Punkte bis 15 °C bleiben 0 und OFS geht dazwischen über.',
            },
            {
                "title": "Beschattungskorrektur (apply local)",
                "text": "`apply` `local`, `step` 5, `max_ofs` 30, `at_min` 0, `at_max` 60, `at_step` 5, AT = Sonnenhöhe 33 ° (der Punkt 35 °). Nach YES ändert sich nur der Punkt 35 ° um 5 (Anker ist der Punkt des Segments); alle anderen bleiben 0. OFS bei 35 ° ist 5, bei 33 ° ist es 3 (linear zwischen den Punkten).",
            },
        ],
        "port_notes": {
            "question_at": 'Platzhalter {room}, {step}, {dir}, {at} (Kurvenpunkt des Segments in ganzen °C) und {range} (wo die Änderung gilt, zum Beispiel "außen um 5 °C und kälter"). Leer = Standard von `lang`.',
            "apply": "season: YES ändert eine Seite der Kurve (Regel für Heizen oder Kühlen). local: nur der Punkt des Segments der Frage (zum Beispiel eine Beschattungskorrektur über der Sonnenhöhe).",
        },
        "invalid": "Der Baustein wird nicht ungültig. ACT oder SP ungültig: keine Erkennung (eine unbestätigte Änderung wird verworfen, wenn ACT am Ende der Haltezeit ungültig ist). AT ungültig: OFS nutzt die letzte gültige AT; eine Änderung, die in der Zwischenzeit beginnt, zählt im Segment ohne AT. EN ungültig gilt als aus, COOL ungültig als Heizen, YES, NO und SNZ1 bis SNZ3 ungültig als falsch.",
        "start": "Kurven, Zähler, offene Frage und Ruhezeiten überstehen einen Neustart (ein alter fester Versatz wird zur flachen Kurve; Tagesdaten älterer Versionen und die Parameter `n_days`, `window_days`, `day_min` und `window_en_days` werden ignoriert). Eine Änderung, die auf ihre Haltezeit wartet, wird nicht gespeichert. Antworten sind steigende Flanken: ein Pegel, der beim Planstart schon wahr ist, ist keine Antwort.",
        "see": ["ASK", "HAND_OVERRIDE", "ROOM_RAISE", "INTERP"],
    },
    "HVAC_MODE": {
        "description": "Entscheidet einmal für das ganze Gebäude, ob geheizt, gekühlt oder nichts getan wird. Grundlage ist die Außentemperatur **T_OUT**, gemittelt über `avg_h` Stunden, damit eine kalte Nacht oder ein warmer Nachmittag die Betriebsart nicht ändert. **MODE** ist 0 (aus), 1 (Heizen) oder 2 (Kühlen); **HEAT** und **COOL** sind dasselbe als Bool, **WHY** nennt den Grund im Klartext, und das Bündel **HVAC** (`mode`, `heat`, `cool`, `manual`, `t_avg`) führt alles über eine Leitung zu den Raumreglern.",
        "function": [
            {
                "title": "Automatik",
                "text": "- Heizen beginnt, wenn der Mittelwert unter `t_heat_below` liegt, und endet über `t_heat_below` + `hyst_k`.\n- Kühlen beginnt, wenn der Mittelwert über `t_cool_above` liegt, und endet unter `t_cool_above` - `hyst_k`.\n- Dazwischen ist die Betriebsart Aus. Die beiden Bereiche dürfen sich nicht überlappen (`t_heat_below` + `hyst_k` < `t_cool_above` - `hyst_k`).\n- Der Mittelwert ist zeitgewichtet über die letzten `avg_h` Stunden (0 = aktueller Wert). Ohne Wert ist die Betriebsart Aus.",
            },
            {
                "title": "Mindesthaltezeit",
                "text": "Nach einem automatischen Wechsel wartet der nächste `min_hold_h` Stunden, damit ein Wetterwechsel das Gebäude nicht hin und her schaltet. WHY nennt dann, wie lange der Wechsel noch wartet. Die erste Betriebsart nach einem Start ohne gespeicherten Zustand gilt sofort.",
            },
            {
                "title": "Handbetrieb",
                "text": "MODE_SET = 0, 1 oder 2 erzwingt Aus, Heizen oder Kühlen sofort, ohne Haltezeit. -1 (Standard), ein Wert, der nicht 0, 1 oder 2 ist, oder ein ungültiger Wert bedeutet Automatik. Die Automatik läuft währenddessen weiter und ist nach dem Handbetrieb schon in der richtigen Betriebsart (für ihren nächsten Wechsel gilt weiter die Haltezeit). Der Bündelschlüssel `manual` ist wahr, solange ein Handbetrieb aktiv ist.",
            },
        ],
        "example": [
            {
                "title": "Herbst",
                "text": "Mit den Standardwerten (Heizen unter 15 °C, Kühlen über 24 °C, 1 K Hysterese, 6 h Haltezeit, 24 h Mittel) beginnt das Gebäude zu heizen, wenn das 24-h-Mittel unter 15 °C fällt, und hört auf, wenn es über 16 °C liegt, frühestens 6 h nach dem Start.",
            }
        ],
        "port_notes": {
            "MODE_SET": "-1 = Automatik, 0 = aus, 1 = Heizen, 2 = Kühlen. Im Dashboard eine Zahleneingabe oder Auswahl verwenden.",
            "HVAC": "Schlüssel: `mode` (0, 1, 2), `heat`, `cool`, `manual` (Handbetrieb aktiv), `t_avg` (Mittelwert, null ohne Daten). In den Raumplänen mit UNPACK auspacken.",
        },
        "invalid": "T_OUT ungültig: der letzte Wert zählt und der Mittelwert läuft weiter (gar keine Daten: Betriebsart Aus, WHY sagt es). MODE_SET ungültig: Automatik.",
        "start": "Die automatische Betriebsart, ihre Wechselzeit und die Stützwerte des Mittelwerts bleiben erhalten, ein Neustart ändert also weder die Betriebsart noch startet er Haltezeit oder Mittelung neu.",
        "see": ["HYST", "UNPACK", "SETPOINT_LEARN", "PREHEAT"],
    },
    "ETA": {
        "description": "Schätzt, in wie vielen Minuten ein Handy an der Heimzone ankommt. Eingang ist die Entfernung des Handys (die Integration `proximity` von Home Assistant liefert sie je Person: `sensor.<name>_distance`, in der Einheit des Home-Assistant-Einheitensystems) und optional seine Fahrtrichtung. Der Block misst die Annäherungsgeschwindigkeit aus der sinkenden Entfernung und macht daraus **ETA_MIN**. **TOWARDS** sagt, dass sich jemand wirklich nähert: erst wahr nach `towards_updates` (2) Meldungen mit sinkender Entfernung, nie wenn der Richtungssensor etwas anderes sagt. Ein Handy meldet unregelmäßig (Hintergrunddienst, Akkuoptimierung), daher sind Daten älter als `stale_min` ungültig.",
        "function": [
            {
                "title": "Schätzung",
                "text": "- Mit gemessener Annäherungsgeschwindigkeit: ETA_MIN = Entfernung / Geschwindigkeit. Die Geschwindigkeit ist der Rückgang der Entfernung über die letzten `measure_min` Minuten (mindestens 60 s auseinander), geglättet, begrenzt auf `speed_min` .. `speed_max`. Sie ist eine Luftliniengeschwindigkeit, der Straßenfaktor steckt also schon darin.\n- Ohne Messung (die ersten Meldungen): ETA_MIN = Entfernung x `road_factor` / `speed_kmh` (40 km/h).\n- Eine Wende (die Entfernung steigt) verwirft die Messung und TOWARDS.\n- Entfernung unter `arrived_km`: ETA_MIN = 0, TOWARDS false.\n- Der Block weckt sich selbst, wenn die Daten veralten: VALID false, ETA_MIN ungültig, TOWARDS false.",
            },
            {
                "title": "Verdrahtung",
                "text": "- DIST: ein `IN_REAL` auf dem Entfernungssensor der Proximity-Integration. `unit` auf die Einheit dieses Sensors stellen (km, m oder mi).\n- APPROACH (optional): ein `IN_BOOL` auf dem Richtungssensor (`sensor.<name>_direction_of_travel`) mit `match` = `towards`. Ohne ihn wird die Richtung nur aus der sinkenden Entfernung bestimmt.\n- Ein Fahrzeitsensor (Waze, Google Travel Time) liefert die Minuten samt Verkehr direkt: an `PREHEAT.ETA_MIN` legen und `TOWARDS` aus der eigenen Logik, ETA ist dann nicht nötig.\n- ETA_MIN und TOWARDS gehen an [[PREHEAT]].",
            },
        ],
        "example": [
            {
                "title": "Annäherung",
                "text": "Das Handy meldet 30 km, zwei Minuten später 28 km und nach weiteren zwei Minuten 26 km: TOWARDS wird wahr, die Annäherungsgeschwindigkeit ist 60 km/h und ETA_MIN ist 26 Minuten.",
            }
        ],
        "invalid": "DIST ungültig oder negativ: alle Ausgänge ungültig (TOWARDS false, VALID false). Der Zustand der Messung bleibt.",
        "start": "Nichts wird gespeichert. Nach einem Neustart beginnt die erste Meldung eine neue Messung; TOWARDS braucht zwei weitere Meldungen.",
        "see": ["PREHEAT", "THERMAL_ID"],
    },
    "PREHEAT": {
        "description": "Optimum Start: der Raum ist auf Komfort-Solltemperatur, wenn jemand ankommt, nicht erst danach. PREHEAT ist ein Drop-in-Ersatz für den Ausgang Q eines Schedules: **Q** ist das Komfortprogramm, dessen steigende Flanke um die Zeit vorgezogen wird, die der Raum zum Aufheizen braucht. Der Rest der Kette (Absenkungsauswahl, Rampe, [[HAND_OVERRIDE]], Regler oder Thermostat) bleibt unverändert. Die Vorlaufzeit kommt aus dem Raummodell von [[THERMAL_ID]] (`MODEL`), ohne gültiges Modell aus `min_per_k_min` Minuten je K. Ein gelernter **FACTOR** korrigiert sie aus den Läufen der letzten Tage.",
        "function": [
            {
                "title": "Prinzip",
                "text": "1. Die nächste steigende Flanke von `PROGRAM` ist die geplante Ankunft (Komfort beginnt). Eine Telefon-ETA ist eine zweite Quelle (unten). Die frühere zählt.\n2. Die Vorlaufzeit wird mit dem Raummodell simuliert: Heizen mit `u_max` (oder mit dem Regler `kp`) von T_ROOM bis COMFORT_SP minus `tol_k`, mit der Außentemperatur (T_OUT_FC, sonst T_OUT) und der Sonne (SUN_FC) und, wenn verdrahtet, den internen Wärmegewinnen (GAIN, unten). Wird das Ziel mit der Heizleistung nicht erreicht, ist der Vorlauf `max_lead_h` und WHY sagt es.\n3. Vorlauf = Modellzeit x FACTOR x (1 + `margin_pct` / 100) + `margin_min`, höchstens `max_lead_h`.\n4. PRE und Q werden wahr bei Ankunft minus Vorlauf. Der Lauf ist verriegelt: eine wechselnde Prognose lässt PRE nicht flattern. Er endet an der Programmflanke (Q bleibt durch das Programm wahr, kein Glitch), früher wenn T_ROOM `overshoot_k` über den Sollwert steigt, oder durch eine Pause.\n5. Kein Vorheizen, wenn der Raum weniger als `min_delta_k` unter dem Sollwert liegt.",
            },
            {
                "title": "Ankunftsquellen",
                "table": {
                    "head": ["Quelle", "Bedingung", "Ankunft"],
                    "rows": [
                        [
                            "Programm",
                            "nächste steigende Flanke von PROGRAM; nicht bei HOLIDAY; mit `sched_when_home` false nur wenn HOME false ist",
                            "Flanke des Programms",
                        ],
                        [
                            "Telefon",
                            "`eta_use`, HOME false, TOWARDS true, ETA_MIN gültig und höchstens `eta_max_h`",
                            "jetzt + ETA_MIN + `eta_buffer_min`",
                        ],
                    ],
                },
                "text": "Ist die ETA kürzer als der Vorlauf, startet das Vorheizen sofort (beste Anstrengung) und WHY sagt `Knapp`. Ein ETA-Lauf endet `eta_hold_min` nach der Ankunft und startet erst wieder, nachdem TOWARDS false war. Bei Fußbodenheizung nützt die Telefonquelle kaum (der Vorlauf dauert Stunden), das Programm trägt.",
            },
            {
                "title": "Interne Wärmegewinne",
                "text": "Ein PC oder ein anderes Gerät heizt den Raum mit. Hat [[THERMAL_ID]] das gelernt (sein Eingang GAIN ist verdrahtet, MODEL enthält `k_g` über 0), kommt derselbe Leistungswert (W) an PREHEAT.GAIN: das Modell heizt dann auf eine höhere Endtemperatur zu, `T_eq = T_out + k_s x SUN + k_0 + k_h x u + k_g x GAIN / 1000`, der Vorlauf wird kürzer und die Heizung startet später.\n\n- Der angerechnete Gewinn wird über den Vorlauf konstant gehalten. Er ist ein vorsichtiger Wert: ein höheres GAIN zählt erst, wenn es eine Weile anliegt (Zeitkonstante `gain_rise_min`, 30 Minuten: 63 % nach 30 Minuten, 95 % nach 90), ein niedrigeres GAIN zählt sofort. Ein gerade eingeschalteter PC oder eine kurze Leistungsspitze verschiebt den Start kaum; bei schwankender Leistung zählen die niedrigen Werte.\n- Wird der PC vor dem Start ausgeschaltet, wächst der Vorlauf sofort und die Heizung startet spätestens dann (ein um mehr als 2 Minuten verspäteter Start wird nicht gelernt). Der Start ist höchstens um die Minuten zu spät, die der Gewinn gespart hatte; der Zuschlag deckt einen Teil davon.\n- STATUS `gain_w` zeigt den angerechneten Gewinn in W (leer, wenn er nicht benutzt wird).\n- GAIN unverdrahtet oder ungültig, `k_g` 0 oder ein MODEL ohne `k_g` (ältere Version): der Vorlauf ist exakt der ohne Gewinn. Der Notwert `min_per_k_min` benutzt GAIN nie. PREHEAT benutzt nur das langsame `k_g` des MODEL und ignoriert `k_gf` bewusst: die gemessene Starttemperatur enthält den schnellen Anteil schon, die Vorhersage irrt also zu einem früheren Start hin.",
            },
            {
                "title": "Verdrahtung",
                "text": "1. Den Schedule ersetzen: PREHEAT.Q geht dorthin, wo das Q des Schedules hinging (Sollwertauswahl zwischen Komfort und Absenkung). Das Wochenprogramm kommt in `PROGRAM` (1 = Komfort, 0 = Absenkung).\n2. COMFORT_SP ist der Komfortsollwert inklusive gelerntem Offset von [[SETPOINT_LEARN]], aber ohne Entfernungsabsenkung.\n3. MODEL von THERMAL_ID.MODEL, T_OUT vom Außenfühler, T_ROOM vom externen Raumfühler.\n4. WINDOW aus der Fenstererkennung, HAND von [[HAND_OVERRIDE]], LOCK von THERMAL_ID.STEP_ACTIVE (kein Vorheizen während eines Sprungtests).\n5. Rampe umgehen: eine [[RAMP]] würde den Sollwert langsam anheben und den Regelfehler klein halten. PRE an den Eingang `RESET` der Rampe legen: solange PRE wahr ist, springt der Rampenausgang auf seinen Eingang (den vollen Komfortsollwert), danach läuft sie wieder normal.\n6. Telefon: [[ETA]] liefert ETA_MIN und TOWARDS; HOME aus der eigenen Anwesenheitslogik.\n7. Interne Wärmegewinne (optional): der Leistungssensor (W), der THERMAL_ID.GAIN speist, geht auch an PREHEAT.GAIN.",
            },
            {
                "title": "Lernen",
                "text": "Mit `learn` korrigiert jeder saubere Lauf den FACTOR: die Zeit, bis T_ROOM den Sollwert minus `tol_k` erreichte, geteilt durch die Modellzeit, mit dem Gewicht `learn_alpha` eingemischt (Grenzen `factor_min` .. `factor_max`). Ein Lauf, der das Ziel bis zur Ankunft nicht erreichte, erhöht den FACTOR sofort um 10 %. Sauber ist ein Lauf ohne Fenster, Handpause, Sperre durch den Sprungtest, geänderten Sollwert, Außentemperaturänderung über 5 K, Änderung der internen Gewinne im Wert von mehr als 0,5 K und knappen Start. Andere Läufe werden nicht gelernt. STATUS zeigt die Zahl der Läufe (`runs`) und den letzten (`last_run`); WHY meldet das letzte Ergebnis eine halbe Stunde lang.",
            },
            {
                "title": "Pause",
                "text": "WINDOW, HAND und LOCK pausieren: ein laufendes Vorheizen wird verworfen (kein Lernen), ein neues startet, wenn die Pause endet und der Start fällig ist. EN false: Q ist das reine Programm, PRE false.",
            },
            {
                "title": "Heizkörper und Fußbodenheizung",
                "table": {
                    "head": ["Parameter", "Heizkörper (TRV)", "Fußbodenheizung"],
                    "rows": [
                        ["`max_lead_h`", "2", "6"],
                        ["`margin_pct` / `margin_min`", "15 / 5", "20 / 15"],
                        ["`u_max` / `kp`", "1 / 0", "0,9 / 30 (wie beim PID: OUT_MAX / KP)"],
                        ["`min_per_k_min`", "20", "150"],
                        ["`eta_use`", "true", "false"],
                    ],
                },
                "text": "Die Standardwerte sind die eines Heizkörpers. Eine Fußbodenheizung ist träge (im Pilot etwa 3 h je K bei Volllast): Vorheizen lohnt nur für kleine Absenkungen von 1 bis 1,5 K, eine Telefon-ETA hilft dort nicht. Der PID bleibt im Regelkreis; `kp` und `u_max` bilden ihn im Modell ab, sein I-Anteil wird ignoriert (konservativ: früherer Start).",
            },
            {
                "title": "STATUS und WHY",
                "text": "STATUS ist ein Bündel: `state` (idle oder pre), `source` (prog oder eta), `arrival`, `model` (der Vorlauf kommt aus dem Modell), `gain_w` (die internen Gewinne in W, mit denen der Vorlauf rechnet, leer wenn nicht benutzt), `lead_min`, `start_in_min`, `factor`, `runs`, `last_run`, `why`. WHY ist der Grund in Worten in der Sprache `lang`, zum Beispiel `Vorheizen ab 05:12 für 06:30 (Prognose 78 min, Modell)`, `Vorheizen: Ankunft in 18 min (Telefon)`, `Knapp: Ankunft in 20 min, Vorlauf 45 min`, `Ziel nicht erreichbar (Außentemperatur zu niedrig)`, `Pausiert: Fenster offen`, `Niemand erwartet, kein Vorheizen`.",
            },
        ],
        "example": [
            {
                "title": "Bad, 06:30",
                "text": "Der Raum hat um 04:00 18,0 K, COMFORT_SP ist 21 K, das Modell ergibt 90 Minuten: mit 15 % und 5 Minuten Marge ist der Vorlauf 109 Minuten. Q steigt um 04:41 statt um 06:30, PRE ist bis 06:30 wahr. Um 06:30 übernimmt das Programm, Q bleibt lückenlos wahr.",
            }
        ],
        "port_notes": {
            "PROGRAM": "Format wie bei `SCHEDULE`: `Mo-Fr 06:30=1; Mo-Fr 22:00=0; Sa-So 08:00=1; Sa-So 23:00=0`. Jeder Wert außer 0 zählt als Komfort.",
            "lang": "Nur der Text von WHY; die anderen Ausgänge sind sprachneutral.",
        },
        "invalid": "T_ROOM oder COMFORT_SP ungültig: kein neuer Start, ein laufender Lauf bleibt und endet an der Programmflanke. MODEL, T_OUT, T_OUT_FC, SUN_FC und ETA_MIN ungültig oder unverdrahtet: das Modell wird nicht benutzt (Notwert, OK false) oder die Quelle ist aus. GAIN ungültig oder unverdrahtet: kein Gewinn wird angerechnet. HOME ungültig zählt als true, die Pauseneingänge als false.",
        "start": "FACTOR, die Zahl der Läufe, der letzte Lauf und ein laufendes Vorheizen überstehen einen Neustart (ein Lauf geht bis zur Ankunft weiter). Der angerechnete interne Gewinn beginnt bei 0 und steigt mit `gain_rise_min` wieder an. Q und PRE folgen sofort der Uhr, das Programm wird neu ausgewertet.",
        "see": ["ETA", "THERMAL_ID", "SCHEDULE", "RAMP", "HAND_OVERRIDE", "SETPOINT_LEARN"],
    },
    "THERMAL_ID": {
        "description": "Bestimmt die Zeitkonstanten eines beheizten Raums (Fußbodenheizung) selbst: die Raumzeitkonstante **TAU** (`tau`, in h) und die Estrich-/Bodenverzögerung **TAU_FLOOR** (`tau_floor`, in h, meist 1 bis 3,5 h). Der Baustein braucht keine Messkampagne: er zeichnet Raum, Außentemperatur, Sonne und Ventil auf und passt das Raummodell (das des Wärmepumpen-Planers: Raum erster Ordnung, Bodenverzögerung erster Ordnung, Verstärkungen für Wärme, Sonne und Versatz) an diesen Verlauf an. Ein optionaler Sprungversuch am Ventil misst die Bodenverzögerung direkt.",
        "function": [
            {
                "title": "Abtasten",
                "text": "- Alle 15 Minuten (die Viertelstunden der Wanduhr) zeichnet der Baustein die Raumtemperatur T_ROOM zu Beginn der Viertelstunde auf und die Mittelwerte über die Viertelstunde von Außentemperatur T_OUT, Einstrahlung SUN (optional), internen Wärmegewinnen GAIN (optional) und dem tatsächlich angewendeten Ventilwert (VALVE_OUT, 0 bis 100 %, der mittlere Wärmebedarf des Raums).\n- Die Abtastwerte liegen in einem Ringpuffer von `buffer_days` Tagen (28 Tage = 2688 Abtastwerte). Der Puffer wird gespeichert, ein Neustart verliert ihn also nicht.\n- Fehlende Daten sind eine Lücke: eine Viertelstunde mit weniger als halber Abdeckung. Kurze Lücken werden für die Anpassung aufgefüllt.\n- EN aus pausiert Abtasten und Anpassen und beendet einen laufenden Sprungversuch.",
            },
            {
                "title": "Anpassung und Annahme",
                "text": '- Sobald `min_days` Tage vollständiger Abtastwerte im Puffer sind, passt der Baustein das Raummodell an den ganzen Puffer an und wiederholt das alle `refit_days` Tage (täglich, bis die erste Anpassung angenommen ist).\n- Die Bodenverzögerung wird immer modelliert (0,5 bis 6 h); die Anpassung braucht also Zeiten mit wechselndem Ventilwert. Eine schwache Anregung zeigt sich in einem höheren RMSE und einer abgelehnten Anpassung.\n- Eine Anpassung wird nur angenommen, wenn eine zurückgehaltene Woche bei JEDEM Validierungshorizont von `eval_h` (Standard `6,12` Stunden, je 1 bis 48) gut genug vorhergesagt wird: der RMSE muss höchstens das 0,7-Fache des Fehlers von "die Temperatur bleibt" betragen und unter einer absoluten Grenze liegen, die mit dem Horizont wächst (0,25 K bei 6 h, 0,35 K bei 12 h, 0,5 K ab 24 h).\n- Nur eine angenommene Anpassung ändert TAU und TAU_FLOOR; davor sind sie `tau_default` und `tau_floor_default`. OK ist wahr, wenn die letzte Anpassung angenommen wurde, RMSE ist ihr Validierungsfehler beim längsten Horizont.\n- Teilweise gültig: die Estrichträgheit ist oft lange vor der Raumzeitkonstante bekannt. Solange die volle Anpassung nicht angenommen ist, setzt ein Sprungversuch, der die Estrichträgheit wirklich erkannt hat, trotzdem TAU_FLOOR und OK_FLOOR (und `floor_ok` in MODEL); TAU bleibt `tau_default`, OK / `ok` bleiben false, [[PREHEAT]] und [[HEAT_BOOST]] warten also weiter auf ein volles Modell. Ein Sprung gilt nur als erkannt, wenn der Raum um mindestens 0,5 K stieg, die angepasste Trägheit im Raster liegt (0,5 bis 6 h, nie am Rand) und ihr Fehlerintervall (SSE innerhalb 1 + 16/n des Minimums) an beiden Enden begrenzt ist mit oberer / unterer Grenze höchstens 2. Ein kleiner RMSE allein beweist nichts: eine flache Antwort passt zu jeder Trägheit. STATUS `step.fit` zeigt `ok`, das Intervall `lo` / `hi`, `rise_k` und den Grund `reason` (`rise_small`, `edge`, `unbounded`, `wide`) eines verworfenen Sprungs; ein verworfener Sprung setzt nichts an.\n- Die Anpassung läuft im Hintergrund und blockiert den Plan nicht. Ein fehlgeschlagener Auftrag (`failed`) wird nicht vor `retry_at`, 6 Stunden später, wiederholt.\n- SUN unverdrahtet: der Sonnenanteil wird nicht angepasst.\n- Interne Wärmegewinne: GAIN (W) mit der Leistung einer ungemessenen Wärmequelle verdrahten, z. B. ein PC an einer Steckdose (unverdrahtet = nicht gemessen). Ist GAIN seit dem ersten Wert bei mindestens 80 % der Abtastwerte gemessen, über mindestens `min_days` Tage, und schwankt (Standardabweichung mindestens 20 W), bekommt das Modell den Term `k_g`: der Raum steigt im Beharrungszustand um `k_g` K je kW GAIN (nie negativ), die Abwärme wird also nicht mehr für Ventilheizung gehalten. Sonst ist die Anpassung genau die ohne GAIN. MODEL enthält `k_g` und `gain_used`; [[PREHEAT]] nutzt `k_g`, wenn derselbe Wert an seinem Eingang GAIN verdrahtet ist. Vor dem Verdrahten von GAIN aufgezeichnete Abtastwerte nutzt eine Anpassung mit Gewinnterm nicht. Mit GAIN bekommt die Anpassung auch einen schnellen Term: der Gewinn wirkt als direkter Temperatur-Versatz `k_gf` (K je kW, nie negativ) über eine eigene Verzögerung `tau_gain` (0,5, 1, 1,5 oder 2 h, von der Anpassung gewählt; ein PC erreicht den Raumfühler innerhalb etwa einer Stunde) neben dem langsamen Modell; der langsame Term `k_g` bleibt nur, wenn er den Anpassungsfehler um mehr als 2 % senkt. MODEL enthält dann `k_gf` und `tau_gain` (sonst nicht vorhanden). Die Validierung sagt mit dem GAIN voraus, der auf seinem Wert am Start jeder Vorhersage gehalten wird (ein Planer kennt die künftige Leistung nicht); das entscheidet über die Annahme. STATUS `fit.horizons` nennt je Horizont den RMSE, den Fehler von "die Temperatur bleibt", die Anzahl und, nur zur Information, den RMSE mit dem aufgezeichneten künftigen GAIN. Mit GAIN lässt die Anpassung schnelle Temperaturstürze weg, die kein GAIN-Rückgang (ab 100 W) erklärt, etwa ein geöffnetes Fenster (Sturz von 0,5 K innerhalb einer Stunde, maskiert von 1 h davor bis 3 h danach; dieselben Stunden fehlen in den Validierungszielen und im Vergleichswert "bleibt"); STATUS `fit.masked_h` und `fit.falls` zeigen den Umfang. Ohne GAIN gilt nichts davon und die Anpassung ist die ohne. Eine angepasste Zeitkonstante am Rand ihres Rasters (10 bis 1000 h) setzt die Warnung `tau_edge` in `fit.warnings`, und die Anpassung wird nie angenommen. Eine Bodenverzögerung, die ein Sprungversuch erkannt hat (`floor_ok`), wird in der Anpassung unverändert benutzt (nicht neu gesucht). Die Sprunganpassung zieht den schnellen Gewinneffekt ab (`k_gf`, `tau_gain` der letzten Anpassung, angenommen oder nicht, wenn `k_gf` mindestens 0,1 K/kW und das Doppelte seiner Standardabweichung ist), damit ein PC, der während des Versuchs schaltet, nicht für Fußbodenheizung gehalten wird.',
            },
            {
                "title": "Sprungversuch",
                "text": "Ein Sprungversuch misst die Antwort des Raums auf einen bekannten Ventilsprung. Ein wahrer STEP fordert ihn an (EN muss an sein): eine steigende Flanke oder ein STEP, der beim Planstart schon wahr ist (ein angelassener Eingabeschalter). Die Anforderung wird mit ihrem Zeitpunkt gespeichert: ein Neustart von Plan oder Home Assistant behält sie, ein durch einen Neustart abgebrochener Test (STATUS `step` Grund `restart`) wird im nächsten Nachtfenster wiederholt, und sie verfällt nach `step_request_d` Tagen ab dem Moment, in dem STEP wahr wurde. Nur ein beendeter Test (fertig, aus anderem Grund abgebrochen oder Timeout) verbraucht die Anforderung: für einen neuen Test muss STEP falsch und wieder wahr werden. Ein gespeicherter Zustand einer älteren Version ohne Anforderungszeit fordert beim ersten Start erneut an, wenn STEP wahr ist. Zusätzlich fordert der Baustein einmal selbst an (`step_auto`, Standard an): wird EN wahr (erster Start oder aus nach an), stellt er dieselbe Anforderung ohne STEP-Flanke, sodass die erste ruhige Nacht nach der Aktivierung genutzt wird. Die Startzeit stellt man mit `step_start` (HH:MM, z. B. später für ein Schlafzimmer) und `step_window_h` ein. Die automatische Anforderung gilt nur für das kommende Nachtfenster: findet sich dort kein ruhiger Start, wird sie verworfen (STATUS `step` zeigt `auto: true`, Ergebnis `timeout`); eine manuelle Anforderung wartet dagegen bis zu `step_request_d` Tage. Das Merkzeichen wird gespeichert, ein Neustart von Plan oder Home Assistant fordert also nicht erneut an; EN aus und wieder an ist eine neue Aktivierung. Ein gespeicherter Zustand einer älteren Version ohne das Merkzeichen fordert beim ersten Start nicht erneut an.",
                "sub": [
                    {
                        "title": "Ablauf",
                        "text": "1. Zustand `wait`: der Baustein wartet auf einen ruhigen Start. Ab `step_start` (lokale Zeit HH:MM), innerhalb von `step_window_h` Stunden, muss der Raum `quiet_h` Stunden lang innerhalb von ±`quiet_k` K bleiben (Spreizung höchstens das Doppelte) und die Außentemperatur darf höchstens `out_jump_k` K schwanken. Zusätzlich darf die Raumtemperatur keinen Trend zeigen: die Steigung der Ausgleichsgeraden (kleinste Quadrate) über die letzten `trend_h` Stunden (alle Viertelstundenwerte plus der aktuelle Wert, Standard 3 h) darf höchstens `trend_k_h` K/h betragen (Standard 0,05; ein einzelner Sensorschritt von 0,1 K innerhalb von 3 h besteht noch, ein Raum, der stetig um 0,4 K in 3 h abkühlt, nicht). Fehlende Werte gelten als nicht ruhig. Die Prüfung läuft zu den Viertelstunden; bis dahin folgt VALVE_OUT dem Wert VALVE. Solange die Anforderung wartet, zeigt STATUS `step.blocked`, warum sie noch nicht startet (`window`, `no_data`, `unquiet`, `outdoor`, `trend`); eine Anforderung, die ohne Test endet, behält den letzten Grund.\n2. Zustand `heat`: VALVE_OUT wird `step_h` Stunden lang auf `step_valve` % gezwungen. STEP_ACTIVE ist wahr.\n3. Zustand `cool`: VALVE_OUT wird auf 0 % gezwungen, bis die Raumspitze vorbei ist: T_ROOM `peak_drop_k` unter dem Maximum, frühestens `step_min_wait_h` h und spätestens `step_wait_h` h nach dem Heizen.\n4. Zustand `idle`: VALVE_OUT folgt wieder VALVE. Aus der aufgezeichneten Antwort werden sofort die Bodenverzögerung (und tau, wenn die Daten es eingrenzen) angepasst; ist sie erkannt (siehe teilweise gültig), setzt sie die nächste Anpassung an, die gleich nach dem Versuch läuft.\n5. Längeres Heizen nach kleinem Anstieg: wird die Anpassung eines beendeten Versuchs mit dem Grund `rise_small` verworfen (Anstieg unter 0,5 K), heizt der nächste Versuch (STEP, WINDOW oder `step_auto`) 1 h länger als der vorige, bis höchstens `step_h_max` (Standard 5 h). Andere Gründe und Abbrüche lassen die Dauer; ein Abbruch durch Übertemperatur nimmt eine verlängerte Dauer um 1 h zurück (nie unter `step_h`); ein erkannter Versuch setzt auf `step_h` zurück, ebenso eine Änderung von `step_h` oder `step_valve`. Ein Versuch bei anderem Ventilwert zählt nicht. Die Verlängerung bleibt über Neustarts erhalten. Ist der Anstieg beim Maximum noch zu klein, gibt es keine weitere Verlängerung und ein automatischer Versuch behält seinen Abstand. STATUS `step` zeigt `plan_h` (geplante Heizstunden des laufenden oder nächsten Versuchs) und `at_max`.",
                    },
                    {
                        "title": "Zeitfenster (WINDOW)",
                        "text": "Mit einem BOOL, das wahr ist, solange ein Sprungtest laufen darf (Kalender, Wochenprogramm, Zeitfenster). `WINDOW` gibt nur die erlaubte Zeit vor: es ersetzt `step_start` und `step_window_h` (auch die Tageszeit) und fordert selbst nie einen Test an. Ein Test läuft nur, wenn er nötig ist.\n\n- Der Übergang von Warten zu Heizen braucht WINDOW wahr und die Ruhebedingungen (`quiet_h`, `quiet_k`, `out_jump_k`). Ein laufender Test geht nach dem Ende von WINDOW normal zu Ende.\n- Anforderungen: STEP wie bisher (ein Test je Einschaltphase; `step_request_d` gilt, ein kurzer Impuls außerhalb des Fensters bleibt bis zum nächsten Fenster erhalten) und mit `step_auto` eine automatische Anforderung, wenn WINDOW öffnet, die Bodenträgheit nicht durch einen Sprungtest identifiziert ist und der letzte Test mindestens `step_auto_days` Tage zurückliegt (Standard 7; nie getestet gilt als erlaubt). Ist die Bodenträgheit identifiziert, gibt es keine automatischen Tests mehr.\n- Eine wartende Anforderung wird abgebrochen (STATUS `step`: result `timeout`, reason `window`), wenn WINDOW auf falsch geht, nachdem es seit der Anforderung irgendwann wahr war. Ein Termin ohne Ruhebedingungen führt seinen Test nicht ungefragt in einem späteren Termin aus. Eine Anforderung, die bei falschem WINDOW entsteht, bleibt für das nächste Fenster erhalten.\n- WINDOW ungültig (z. B. Kalender beim Start nicht verfügbar) ist kein Fenster und keine Flanke: nichts startet, eine wartende Anforderung bleibt.\n- Neustart: Anforderungen und der letzte Teststart bleiben erhalten; ein durch den Neustart abgebrochener Test zählt nicht als letzter Test.\n- Unbeschaltet: unverändert (`step_start`, `step_window_h`, `step_auto`).\n\nRezepte:\n1. Nächtlich: [[TIME_WINDOW]] 00:00 bis 06:00 jede Nacht `Q` an `WINDOW`. Der Baustein testet einmal zu Beginn (und danach alle `step_auto_days` Tage, bis die Bodenträgheit identifiziert ist), in der ersten ruhigen Nacht.\n2. Wochenprogramm: [[SCHEDULE]] `Q` (z. B. Sonntag 02:00 bis 08:00) an `WINDOW`; gleiches Verhalten, nur sonntags.\n3. Kalender: [[CALENDAR]] `ACTIVE` (`match` `Sprungtest`) an `STEP` und `WINDOW`: ein Test je Kalendertermin, und nur darin.\n4. Eigener Kalender ohne Home Assistant: [[DATE_PLAN]] `Q` (Termin *Step test*, `match` `step`) an `STEP` und `WINDOW`; die Termine liegen im Plan.",
                    },
                    {
                        "title": "Abbruch und Verwerfen",
                        "text": "Ein Abbruch beendet das Erzwingen sofort (VALVE_OUT folgt VALVE). Er steht in STATUS unter `step`.",
                        "table": {
                            "head": ["Grund", "Bedingung"],
                            "rows": [
                                [
                                    "overshoot",
                                    "T_ROOM steigt mehr als `step_max_rise_k` K über seinen Start",
                                ],
                                ["too_cold", "T_ROOM fällt unter `step_min_c`"],
                                ["no_data", "T_ROOM fehlt 30 Minuten lang"],
                                ["disabled", "EN wird aus (eine wartende Anforderung wartet nur)"],
                                [
                                    "restart",
                                    "der Plan wurde neu gestartet, während das Ventil gezwungen war; die Antwort hat ein Loch und der Versuch läuft nicht weiter",
                                ],
                                [
                                    "timeout",
                                    "eine Anforderung, die innerhalb von `step_request_d` Tagen keinen ruhigen Start findet, wird verworfen (eine automatische Anforderung: nach dem ersten Nachtfenster)",
                                ],
                            ],
                        },
                    },
                    {
                        "title": "Verdrahtung",
                        "text": "Den Baustein zwischen den Regler und die Aktorkette setzen: der Ventilbefehl des Plans (zum Beispiel der Ausgang von PID oder PWM in %) geht an VALVE, und VALVE_OUT geht statt des Reglerausgangs selbst weiter an die Aktorkette. Sonst kann der Sprungversuch das Ventil nicht erzwingen. Ohne den Versuch kann der Baustein neben der Kette sitzen (VALVE wird nur gelesen).\n\nSTEP_ACTIVE ist wahr, solange das Ventil gezwungen wird. Dann den Integrator des Reglers halten (zum Beispiel PID TRACK) und diese Stunden nicht als Normalbetrieb zählen.",
                    },
                ],
            },
            {
                "title": "Modellausgang und Heizkörper (TRV)",
                "text": "**MODEL** ist ein Bündel mit dem angepassten Modell: `tau`, `tau_floor`, `k_h` (auch K_H), `k_s`, `k_0`, `ok` und `floor_ok` (die Estrichträgheit ist bekannt, siehe oben). Es bleibt nach dem Fit erhalten, wird gespeichert und speist [[PREHEAT]]; `ok` ist wahr nach einem akzeptierten Fit mit allen Verstärkungen (ein Zustand einer älteren Version hat bis zum nächsten Fit kein `k_0`). Bei einem Heizkörper mit Thermostat (TRV) steht der Ventilbefehl nicht unter eigener Kontrolle, deshalb:\n\n- `preset` = `radiator` nimmt Heizkörperwerte für `step_h` (0,5), `step_max_rise_k` (1,5), `step_wait_h` (2), `step_min_wait_h` (0,5) und `tau_floor_default` (0,3 h), wo der Parameter auf seinem FBH-Standard steht, stellt keine automatische Sprungtestanforderung und nimmt 0,25 h in das Raster der Bodenträgheit auf. Ein Wert gleich dem FBH-Standard wird ebenfalls ersetzt (ein Plan kann einen Wert nicht als ausdrücklich markieren), daher wird `step_auto` = true bei `radiator` ignoriert (STATUS-`note`); einen Test über STEP anfordern.\n- `actuator` = `setpoint`: der Sprungtest erzwingt den Sollwert statt des Ventils. SP_STEP ist `step_sp_hi` (30 °C) beim Heizen und `step_sp_lo` (5 °C) beim Abkühlen, sonst ungültig; verdrahten (bei STEP_ACTIVE) anstelle des normalen Sollwerts. VALVE_OUT bleibt VALVE: der Tastgrad des Thermostats wird nur gemessen.\n- VALVE braucht eine Zahl in %. Ein TRV, der nur heat / idle meldet (z. B. `running_state` eines Sonoff TRVZB), geht über `B2R` und eine `SCALE` (0..1 auf 0..100 %). Das 15-Minuten-Mittel über ein Viertel ist dann genau der Tastgrad. Ein Sprungtest ist beim TRV optional: seine Zweipunktregelung regt den Raum schon an.",
            },
            {
                "title": "STATUS",
                "text": "STATUS ist ein Bündel; mit Unbundle auseinandernehmen. Die Schlüssel:",
                "table": {
                    "head": ["Schlüssel", "Bedeutung"],
                    "rows": [
                        ["state", "idle, wait, heat oder cool (Sprungversuch)"],
                        ["samples", "Anzahl der Viertelstunden im Puffer"],
                        ["days", "Tage vollständiger Abtastwerte"],
                        ["source", "default (`tau_default`) oder fit (angenommene Anpassung)"],
                        ["ok", "die letzte Anpassung wurde angenommen"],
                        [
                            "floor_ok",
                            "die Estrichträgheit ist bekannt (angenommene Anpassung oder erkannter Sprungversuch)",
                        ],
                        ["fitting", "ein Anpassungsauftrag läuft"],
                        ["tau, tau_floor", "die Werte von TAU und TAU_FLOOR (h)"],
                        ["rmse", "Validierungsfehler (K)"],
                        [
                            "last_fit, next_fit",
                            "Zeit der letzten und der nächsten Anpassung (Epochensekunden)",
                        ],
                        ["failed", "der letzte Anpassungsauftrag ist fehlgeschlagen"],
                        [
                            "retry_at",
                            "kein neuer Anpassungsauftrag vor dieser Zeit (6 Stunden nach einem fehlgeschlagenen)",
                        ],
                        ["fit", "Einzelheiten der letzten Anpassung (unten)"],
                        ["step", "Ergebnis des letzten Sprungversuchs (unten)"],
                        [
                            "seed_floor, seed_tau",
                            "Bodenverzögerung und tau aus dem Sprungversuch, setzen die nächste Anpassung an",
                        ],
                    ],
                },
                "sub": [
                    {
                        "title": "Schlüssel von fit",
                        "table": {
                            "head": ["Schlüssel", "Bedeutung"],
                            "rows": [
                                ["accepted", "die Anpassung wurde angenommen"],
                                ["rmse", "Fehler der Anpassung (K)"],
                                [
                                    "horizons",
                                    'je Validierungshorizont (h): [RMSE (K), Fehler von "die Temperatur bleibt" (K), Zahl der Vorhersagen]',
                                ],
                                ["hours", "Stunden an Daten in der Anpassung"],
                                ["k_h", "Temperaturanstieg bei voll geöffnetem Ventil"],
                                ["warnings", "Warnungen der Anpassung"],
                                ["t", "Zeit der Anpassung"],
                            ],
                        },
                    },
                    {
                        "title": "Schlüssel von step",
                        "table": {
                            "head": ["Schlüssel", "Bedeutung"],
                            "rows": [
                                ["result", "waiting, running, aborted, timeout oder done"],
                                ["reason", "bei aborted: der Grund (Tabelle oben)"],
                                [
                                    "why",
                                    "bei done: peak (die Spitze ist vorbei) oder max_wait (`step_wait_h` abgelaufen)",
                                ],
                                [
                                    "t, t0, T0",
                                    "Zeit des Eintrags, Start des Sprungs (t0) und Raumtemperatur bei seinem Start (T0)",
                                ],
                                [
                                    "rise_k, heat_h",
                                    "bei done: Anstieg des Raums (K) und Stunden des Heizens",
                                ],
                                [
                                    "fit",
                                    "die Sprung-Anpassung: tau_floor_h, tau_h (nur wenn die Daten es eingrenzen), rmse, n, ok (Estrichträgheit erkannt), reason, lo / hi (Fehlerintervall), rise_k",
                                ],
                            ],
                        },
                    },
                ],
            },
        ],
        "timing": [
            {
                "title": "Sprungversuch (schematisch, step_valve 100 %, step_h 2 h, der Befehl VALVE des Plans ist 30 %)",
                "unit": "h",
                "signals": [
                    {"name": "STEP", "wave": "011000000000"},
                    {"name": "VALVE", "points": [[0, 30]], "max": 100},
                    {
                        "name": "VALVE_OUT",
                        "points": [
                            [0, 30],
                            [3, 30],
                            [3, 100],
                            [5, 100],
                            [5, 0],
                            [8, 0],
                            [8, 30],
                            [12, 30],
                        ],
                        "max": 100,
                    },
                    {"name": "STEP_ACTIVE", "wave": "000111110000"},
                ],
                "marks": [
                    {"t": 1, "text": "STEP"},
                    {"t": 3, "text": "ruhiger Start"},
                    {"t": 5, "text": "step_h"},
                    {"t": 8, "text": "Spitze vorbei"},
                ],
            }
        ],
        "example": [
            {
                "title": "Eine Nacht mit Sprungversuch",
                "text": "Standardwerte (`step_start` 00:00, `step_window_h` 3, `step_valve` 100, `step_h` 2, `step_min_wait_h` 1, `step_wait_h` 4). STEP steigt am Abend; Raum und Außentemperatur sind um 00:00 ruhig:",
                "table": {
                    "head": ["Uhrzeit", "Ereignis", "state", "VALVE_OUT", "STEP_ACTIVE"],
                    "rows": [
                        ["18:00", "STEP wahr", "wait", "= VALVE", "falsch"],
                        [
                            "00:00",
                            "erste Viertelstunde im Fenster mit ruhigem Raum",
                            "heat",
                            "100 %",
                            "wahr",
                        ],
                        ["02:00", "step_h abgelaufen", "cool", "0 %", "wahr"],
                        [
                            "03:00 bis 06:00",
                            "Spitze vorbei (T_ROOM 0,1 K unter dem Maximum), spätestens nach 4 h (why max_wait)",
                            "idle",
                            "= VALVE",
                            "falsch",
                        ],
                    ],
                },
            }
        ],
        "invalid": "Der Baustein wird nicht ungültig. Ein fehlendes oder unverdrahtetes T_ROOM, T_OUT oder VALVE macht die Viertelstunde zur Lücke; SUN unverdrahtet zählt als 0 und der Sonnenanteil wird nicht angepasst. EN ungültig gilt als aus (kein Abtasten).",
        "start": "Abtastwerte, die letzte angenommene Anpassung, die Anpassungsdetails, die Startwerte und das Sprungergebnis werden gespeichert, ein Neustart verliert also nichts. Eine wartende Sprung-Anforderung übersteht einen Neustart; ein laufender Sprungversuch wird abgebrochen (Grund restart).",
        "see": ["THERMAL_PLAN", "PID", "PWM"],
    },
    "PID": {
        "description": "Der PID-Regler regelt den Istwert **PV** auf den Sollwert **SP**. Er hat Anti-Windup, stoßfreies Umschalten zwischen Hand und Automatik und D-Anteil nur auf PV. Der Ausgang **OUT** ist auf OUT_MIN … OUT_MAX begrenzt (Standard 0 … 100). Für Fußbodenheizung werden OUT_MAX 90 und **TRACK** von einem PWM-Baustein empfohlen.",
        "function": [
            {
                "title": "Berechnung",
                "text": "- Der Fehler ist e = SP − PV; mit `reverse` (zum Beispiel Kühlen: der Ausgang steigt, wenn PV über SP liegt) e = PV − SP.\n- Die Form ist die ideale (ISA): u = KP · (e + 1/TI · ∫e dt + TD · de/dt), wobei der D-Anteil nur aus PV kommt: −KP · TD · dPV/dt (mit `reverse` gespiegelt), es gibt also keinen Sprung bei Sollwertänderung. TI und TD sind in Sekunden. TI = 0 schaltet den I-Anteil ab (er hält dann seinen Wert als Bias), TD = 0 schaltet den D-Anteil ab.\n- Der D-Anteil wird alle `cycle_s` Sekunden aktualisiert.\n- Der I-Anteil integriert bei jeder Berechnung über die verstrichene Zeit mit dem vorigen Fehler. Der Baustein wacht alle `cycle_s` Sekunden auf.\n- Eine Lücke von mehr als 2 × `cycle_s` (60 s bei `cycle_s` 0), zum Beispiel solange PV ungültig ist, wird nicht integriert: der I-Anteil nutzt höchstens so viel Zeit und der D-Anteil startet neu vom aktuellen PV, der Ausgang springt also nicht, wenn der Sensor zurückkehrt.\n- `deadband_k` (K, 0 = keine): Fehler innerhalb ± der Totzone zählen als 0. Nur der Teil jenseits zählt, der Ausgang bleibt also stetig.\n- `i_rate_pct_h` (0 = keine Grenze): die fehlergetriebene Änderung des I-Anteils beträgt höchstens so viele % pro Stunde.",
            },
            {
                "title": "Anti-Windup",
                "text": "- Begrenzung: der I-Anteil stoppt an den Ausgangsgrenzen. Er wird eingefroren, solange er den Ausgang weiter in eine Grenze schieben würde.\n- Rückrechnung: ist TRACK verdrahtet (das tatsächlich gelieferte Tastverhältnis, zum Beispiel PWM TRACK über eine verzögerte Leitung), wird der I-Anteil mit (TRACK − u) / Tt pro Sekunde zu diesem Wert gezogen. Tt = `track_ti`; 0 = TI / 2; ein kürzeres Tt zieht schneller. So zieht ein gesperrtes Ventil oder ein begrenzter Aktor den I-Anteil nicht auf. TRACK wird nur genutzt, wenn es ≥ 0 ist; unverdrahtet (−1) = aus, nur Begrenzung.",
            },
            {
                "title": "HOLD",
                "text": "Mit HOLD wahr behält der I-Anteil seinen Wert (keine Integration, keine Rückrechnung); P und D laufen weiter. [[HEAT_BOOST]] nutzt das, während er die Wärme eines Sollwertsprungs dosiert. Unverbunden = falsch.",
            },
            {
                "title": "Handbetrieb",
                "text": "Mit MAN wahr ist der Ausgang MAN_VAL (auf OUT_MIN … OUT_MAX begrenzt). Der I-Anteil folgt so, dass der Ausgang gleich bleibt, das Zurückschalten auf Automatik ist also stoßfrei.",
            },
        ],
        "example": [
            {
                "title": "I-Anteil und Grenze",
                "text": "KP = 10, TI = 600 s, SP = 21, PV konstant 20 (e = 1 K), OUT_MAX 100. P ergibt 10, der I-Anteil addiert alle 600 s 10:",
                "table": {
                    "head": ["t [s]", "OUT"],
                    "rows": [["1", "10,02"], ["300", "15"], ["600", "20"], ["1200", "30"]],
                },
            },
            {
                "title": "Anti-Windup mit TRACK",
                "text": "KP = 10, TI = 600 s, e = 5 K (PV 16). Ohne TRACK geht der Ausgang an OUT_MAX und der I-Anteil bleibt dort stehen. Mit TRACK = 0 (das Ventil ist gesperrt) wird der I-Anteil heruntergezogen: der Ausgang pendelt sich dort ein, wo der fehlergetriebene Anstieg dem Zug entspricht, bei TRACK + Tt · KP · e / TI = 0 + 300 · 50 / 600 = 25 (Tt = TI / 2):",
                "table": {
                    "head": ["t [s]", "OUT ohne TRACK (OUT_MAX 90)", "OUT mit TRACK = 0"],
                    "rows": [
                        ["1", "50,1", "49,9"],
                        ["60", "55", "45,5"],
                        ["300", "75", "34,2"],
                        ["1200", "89,9", "25,5"],
                    ],
                },
            },
        ],
        "invalid": "OUT_MIN über OUT_MAX macht OUT ungültig. KP, TI, TD, OUT_MIN, OUT_MAX, TRACK und HOLD haben Standardwerte, solange sie unverdrahtet sind (KP 1, TI 0, TD 0, 0, 100, TRACK −1, HOLD falsch).",
        "start": "I-Anteil, D-Anteil und der letzte Fehler werden gespeichert: nach einem Neustart macht der Regler dort weiter, wo er war.",
        "see": ["PWM", "HYST"],
    },
    "HEAT_BOOST": {
        "description": "Der Heiz-Boost öffnet das Ventil für eine Weile, wenn der Sollwert steigt und der Raum deutlich kälter ist. Er sitzt zwischen **PID** und Ventil (oder PWM): **IN** ist der Stellgrad des Reglers, **OUT** ist IN oder während des Boosts `level` (100 %). Die Dauer kommt aus dem Raummodell, so bekommt eine träge Fußbodenheizung die Wärme des Sprungs sofort, statt auf den I-Anteil zu warten. **HOLD** geht an den HOLD-Eingang des PID und hält dessen I-Anteil in der Zeit vom Aufziehen ab.",
        "function": [
            {
                "title": "Start",
                "text": "- Ein Anstieg von SP um mindestens `step_k` ist ein Sprung. Langsame Rampen summieren sich, bis sie `step_k` erreichen.\n- Der Boost startet, wenn der Raum mindestens `min_delta_k` unter dem neuen SP liegt, EN wahr ist, INHIBIT seit `inhibit_after_s` falsch ist und die berechnete Dauer mindestens `min_min` beträgt (skaliert mit dem freien Ventilbereich).\n- Ein zweiter Anstieg während eines Boosts addiert seine Wärme zum laufenden (weiter innerhalb `max_min`).",
            },
            {
                "title": "Dauer",
                "text": "- rate = 60 · tau / k_h in Ventilminuten je K, aus dem Ausgang MODEL von [[THERMAL_ID]] (`ok` wahr). Beispiel: tau 60 h, k_h 17 K ergibt 212 min/K.\n- Dosis = `share` · rate · Defizit (SP − T_ROOM). Nur was über den Stellgrad vor dem Sprung (u0, er deckt die Verluste) hinausgeht, zählt.\n- Y = `share` · rate · Defizit / (1 − u0) Minuten bei 100 %; bei kleinerem `level` verteilen sich die Ventilminuten auf (level − u0). Y ist auf `max_min` begrenzt und an **Y** zu sehen, **REMAIN** zählt herunter.\n- u0 ist IN beim Start, höchstens 50 %. Was ein früherer Boost gegeben hat, wird gutgeschrieben, bis der Raum es zeigt (`settle_h`).",
            },
            {
                "title": "Ende",
                "text": "Der Boost endet, wenn die Dosis geliefert ist, wenn der Raum innerhalb 0,1 K von SP ist, nach `max_min` oder bei INHIBIT / EN falsch (sofort, OUT = IN). Ein Sollwert, der von einer Fensterabsenkung zurückkommt, ist kein Sprung.",
            },
            {
                "title": "HOLD",
                "text": "HOLD ist während des Boosts und danach `settle_h` lang wahr (0 = doppelte Bodenverzögerung des Modells), weil der Boden die Wärme noch abgibt. Es endet früher, wenn der Raum innerhalb 0,1 K von SP ist. An HOLD des PID verbinden.",
            },
            {
                "title": "Ohne Modell",
                "text": "Ist MODEL nicht verbunden oder nicht `ok`, ist das sichere Verhalten: kein Boost. Mit `min_per_k` über 0 ersetzt diese Rate (Ventilminuten je K) das Modell.",
            },
        ],
        "example": [
            {
                "title": "Sollwert 20 auf 21 °C",
                "text": "Raum 20 °C, Reglerstellgrad 10 %, Modell tau 60 h, k_h 17 K (rate 212 min/K), share 0,5, max_min 120:",
                "table": {
                    "head": ["Ereignis", "OUT", "ACTIVE", "HOLD", "Y [min]"],
                    "rows": [
                        ["vorher", "10", "falsch", "falsch", "0"],
                        ["SP wird 21", "100", "wahr", "wahr", "118"],
                        ["nach 118 min", "10", "falsch", "wahr", "118"],
                        ["Abklingzeit vorbei", "10", "falsch", "falsch", "118"],
                    ],
                },
            }
        ],
        "invalid": "IN, SP oder T_ROOM ungültig: kein Boost, OUT folgt IN (ungültiges IN ergibt ungültiges OUT). Ein fehlendes oder nicht ok MODEL bedeutet keinen Boost (siehe oben).",
        "start": "Der Zustand (Bezugs-Sollwert, laufender Boost, Gutschrift, HOLD-Zeit) wird gespeichert: nach einem Neustart läuft ein laufender Boost weiter.",
        "see": ["PID", "THERMAL_ID", "PREHEAT", "PWM"],
    },
    "PWM": {
        "description": "Die zeitproportionale Ausgabe (Pulsweitenmodulation) macht aus einem Wert von 0 bis 100 %, zum Beispiel von einem PID, Ein/Aus-Impulse: **Q** ist **IN** % von jedem **CYCLE** an. 30 % von 20 min = 6 min an, 14 min aus. Für Fußbodenheizungs-Ventile mit Stellantrieben oder für ein Thermostat, das über Sollwertverschiebung gesteuert wird.",
        "function": [
            {
                "title": "Zyklus",
                "text": "- Das Tastverhältnis wird zu Beginn eines Zyklus übernommen (erst EIN-Phase, dann AUS-Phase).\n- Eine Änderung von IN während der EIN-Phase verkürzt oder verlängert sie sofort (ein laufender Impuls dauert mindestens MIN_ON; eine verbleibende Pause kürzer als MIN_OFF hält Q bis zum Zyklusende an). Eine Änderung während der AUS-Phase wartet auf den nächsten Zyklus.\n- 0 % bleibt aus und 100 % bleibt an, ohne zu schalten.\n- Ein verpasstes Zyklusende (Neustart, Zeitsprung) startet den nächsten Zyklus sofort. Übersprungene Zyklen werden nicht nachgeholt.\n- EN falsch: Q aus und alle Ausgänge 0; EN wieder wahr startet sofort einen neuen Zyklus.",
            },
            {
                "title": "Mindestzeiten und quantize",
                "text": "Ein Impuls kürzer als MIN_ON oder eine Pause kürzer als MIN_OFF wird nicht abgeschnitten. Mit `quantize` (Standard) wird die fehlende oder überschüssige Energie auf die nächsten Zyklen übertragen: 5 % ist alle paar Zyklen ein MIN_ON-Impuls, 95 % sind volle Zyklen und ab und zu eine längere Pause. So stimmt das mittlere Tastverhältnis und es gibt keine Totzone. DEFICIT zeigt, was noch geschuldet (+) oder zu viel geliefert (−) ist, in % eines Zyklus; 0 % und 100 % setzen es zurück.\n\nOhne `quantize` werden solche Impulse verworfen (0 %) und solche Pausen aufgefüllt (100 %).",
            },
            {
                "title": "TRACK",
                "text": "TRACK ist das tatsächlich gelieferte Tastverhältnis: IN auf 0 … 100 % begrenzt, 0, solange EN falsch ist. Über eine verzögerte Leitung an TRACK des PID verdrahten, damit der Regler nicht aufzieht, wenn der Aktor nicht folgen kann.",
            },
        ],
        "timing": [
            {
                "title": "IN = 30 %, CYCLE = 10 min, MIN_ON = 2 min: 3 min an in jedem Zyklus",
                "unit": "min",
                "signals": [
                    {"name": "Q", "wave": "111000000011100000001110000000"},
                ],
            },
            {
                "title": "IN = 5 %, quantize: 30 s gewollt je Zyklus (unter MIN_ON = 2 min), die Energie wird übertragen, bis ein 2-min-Impuls fällig ist",
                "unit": "min",
                "signals": [
                    {"name": "Q", "wave": "0000000000000000000000000000001100000000"},
                    {
                        "name": "DEFICIT",
                        "points": [
                            [0, 5],
                            [10, 5],
                            [10, 10],
                            [20, 10],
                            [20, 15],
                            [30, 15],
                            [30, 0],
                            [40, 0],
                        ],
                        "max": 20,
                    },
                ],
                "marks": [
                    {"t": 10, "text": "Zyklus"},
                    {"t": 20, "text": "Zyklus"},
                    {"t": 30, "text": "Impuls"},
                ],
            },
        ],
        "example": [
            {
                "title": "Kleines Tastverhältnis",
                "text": "CYCLE 1200 s, MIN_ON 180 s, IN = 5 % (60 s gewollt je Zyklus):",
                "table": {
                    "head": ["Zyklus", "Gewollt + übertragen", "Einschaltzeit", "DUTY", "DEFICIT"],
                    "rows": [
                        ["1", "60 s", "0 s", "0 %", "5 %"],
                        ["2", "120 s", "0 s", "0 %", "10 %"],
                        ["3", "180 s", "180 s", "15 %", "0 %"],
                    ],
                },
            },
            {
                "title": "Großes Tastverhältnis",
                "text": "CYCLE 1200 s, MIN_OFF 180 s, IN = 95 % (1140 s gewollt, die Pause von 60 s ist zu kurz):",
                "table": {
                    "head": ["Zyklus", "Gewollt + übertragen", "Einschaltzeit", "DUTY", "DEFICIT"],
                    "rows": [
                        ["1", "1140 s", "1200 s", "100 %", "−5 %"],
                        ["2", "1080 s", "1200 s", "100 %", "−10 %"],
                        ["3", "1020 s", "1020 s", "85 %", "0 %"],
                    ],
                },
            },
        ],
        "invalid": "CYCLE unter 1 s gilt als 1 s, negative MIN_ON und MIN_OFF als 0; IN wird auf 0 … 100 begrenzt.",
        "start": "Die Position im Zyklus und die übertragene Energie werden gespeichert: nach einem Neustart läuft der Zyklus weiter; ist sein Ende inzwischen vorbei, beginnt der nächste Zyklus sofort.",
        "see": ["PID", "TON"],
    },
    "SEQ": {
        "description": "Der Ablauf-Baustein spielt eine Liste von Schritten nacheinander ab. Eine steigende Flanke an **TRIG** startet ihn: **OUT** nimmt für die Dauer jedes Schritts dessen Wert an, danach kehrt OUT auf `idle` zurück und **DONE** ist für eine Auswertung wahr. Eine typische Anwendung ist ein kurzer Tipp-Befehl für eine Jalousie oder eine Impulsfolge für ein Gerät ohne Impulseingang.",
        "function": [
            {
                "title": "Schritte",
                "text": "- `steps` ist eine Liste von Paaren Wert:Sekunden, durch Komma getrennt, zum Beispiel `-1:1, 1:0.5, 0:0.2, 1:0.5, 0:0.5`. Schritte von 0 Sekunden werden übersprungen.\n- BUSY ist wahr, solange der Ablauf läuft.\n- INV spiegelt die Werte (beim Start übernommen): −1 wird 1 und umgekehrt.\n- EN falsch überspringt die Schritte: DONE folgt dem Auslöser sofort.\n- Ein Auslöser während des Ablaufs wird ignoriert.",
            },
            {
                "title": "Jalousie-Tipp",
                "text": "Mit einem Zahlen-Ausgang (cover = move) auf einer cover.*-Entität ist der Ablauf ein kurzer Tipp: ein Wert > 0 öffnet, < 0 schließt, 0 stoppt. Mit einem 0-Schritt enden, damit die Jalousie vor DONE gestoppt hat.",
            },
        ],
        "timing": [
            {
                "title": "steps = 1:2, 0:1, 1:1 mit idle = 0 (Impulse einen Schritt breit gezeichnet)",
                "unit": "s",
                "signals": [
                    {"name": "TRIG", "wave": "01100000"},
                    {
                        "name": "OUT",
                        "points": [
                            [0, 0],
                            [1, 0],
                            [1, 1],
                            [3, 1],
                            [3, 0],
                            [4, 0],
                            [4, 1],
                            [5, 1],
                            [5, 0],
                            [8, 0],
                        ],
                        "max": 1,
                    },
                    {"name": "BUSY", "wave": "01111000"},
                    {"name": "DONE", "wave": "00000100"},
                ],
                "marks": [{"t": 1, "text": "TRIG"}, {"t": 5, "text": "Ende"}],
            }
        ],
        "example": [
            {
                "title": "Standard-Tipp",
                "text": "`steps` -1:1, 1:0.5, 0:0.2, 1:0.5, 0:0.5 (Standard), `idle` 0, Auslöser bei t = 0. Mit INV wahr sind die Werte der Schritte gespiegelt:",
                "table": {
                    "head": ["t [s]", "OUT", "OUT mit INV", "BUSY", "DONE"],
                    "rows": [
                        ["0", "-1", "1", "wahr", "falsch"],
                        ["1", "1", "-1", "wahr", "falsch"],
                        ["1,5", "0", "0", "wahr", "falsch"],
                        ["1,7", "1", "-1", "wahr", "falsch"],
                        ["2,2", "0", "0", "wahr", "falsch"],
                        ["2,7", "idle (0)", "idle (0)", "falsch", "eine Auswertung wahr"],
                    ],
                },
            }
        ],
        "invalid": "Der Baustein wird nicht ungültig (DONE speist oft eine gemeinsame Freigabe): ein ungültiges TRIG ist keine Flanke, ein ungültiges EN gilt als wahr, ein ungültiges INV als falsch.",
        "start": "Ein laufender Ablauf wird nicht gespeichert; nach einem Neustart ist der Baustein im Ruhezustand.",
        "see": ["CONFIRM_JOG", "TAPS"],
    },
    "TAPS": {
        "description": "Der Mehrfach-Tipp erkennt ein schnelles Muster von Änderungen an **IN**: **Q** ist für eine Auswertung wahr, wenn sich IN innerhalb von **PT** Sekunden **N**-mal geändert hat, zum Beispiel ein Wandschalter, der schnell ein-aus-ein geschaltet wird, oder ein dreimal gedrückter Taster. **CNT** zeigt die im Fenster gezählten Änderungen.",
        "function": [
            {
                "title": "Ablauf",
                "text": "- `edges` wählt, was zählt: both (jede Änderung, für Schalter), rising oder falling (Tastendrücke).\n- Das erste gültige IN ist die Referenz, keine Änderung.\n- Jede gezählte Änderung bleibt PT Sekunden im Fenster. Q pulst, wenn N Änderungen zusammen im Fenster sind; nach Q beginnt das Zählen von vorn.\n- N wird auf eine ganze Zahl gerundet, mindestens 1.",
            }
        ],
        "timing": [
            {
                "title": "N = 3, PT = 3 s, edges = both: drei Änderungen in 3 s ergeben Q, drei langsamere nicht (Impulse einen Schritt breit gezeichnet)",
                "unit": "s",
                "signals": [
                    {"name": "IN", "wave": "01011100110000"},
                    {"name": "Q", "wave": "00010000000000"},
                    {
                        "name": "CNT",
                        "points": [
                            [0, 0],
                            [1, 0],
                            [1, 1],
                            [2, 1],
                            [2, 2],
                            [3, 2],
                            [3, 3],
                            [4, 3],
                            [4, 0],
                            [6, 0],
                            [6, 1],
                            [8, 1],
                            [8, 2],
                            [9, 2],
                            [9, 1],
                            [10, 1],
                            [10, 2],
                            [11, 2],
                            [11, 1],
                            [13, 1],
                            [13, 0],
                            [14, 0],
                        ],
                        "max": 3,
                    },
                ],
                "marks": [{"t": 3, "text": "N erreicht"}, {"t": 9, "text": "Fenster vorbei"}],
            }
        ],
        "example": [
            {
                "title": "Dreifach-Schalten",
                "text": "N = 3, PT = 3 s, `edges` both. IN ändert sich in den Sekunden 1, 2, 3 und später bei 6, 8, 10:",
                "table": {
                    "head": ["t [s]", "Änderung von IN", "CNT", "Q"],
                    "rows": [
                        ["1", "falsch → wahr", "1", "falsch"],
                        ["2", "wahr → falsch", "2", "falsch"],
                        ["3", "falsch → wahr", "3", "wahr (eine Auswertung)"],
                        ["6", "wahr → falsch", "1", "falsch"],
                        ["8", "falsch → wahr", "2", "falsch"],
                        ["9", "(die Änderung von Sekunde 6 verlässt das Fenster)", "1", "falsch"],
                        ["10", "wahr → falsch", "2", "falsch"],
                    ],
                },
            }
        ],
        "invalid": "Ein ungültiges IN, N oder PT macht alle Ausgänge ungültig. PT unter 0 gilt als 0.",
        "start": "Der Zählerstand wird nicht gespeichert: nach einem Neustart ist das erste gültige IN wieder die Referenz.",
        "see": ["CONFIRM_JOG", "SEQ", "R_TRIG"],
    },
    "ROOM_RAISE": {
        "description": "Die Raumanhebung hebt den Sollwert eines Raums an, solange die Wärmepumpe boostet. Sie sitzt NACH dem Sollwert-Lerner: **SP** ist der Sollwert des Raums (Grundwert + SETPOINT_LEARN.OFS, Zeitplan, Anwesenheit ...), **OUT** = SP + **RAISE** geht an den Thermostat. **OFS** ist SG_READY.ROOM_OFS: positiv = Boost oder Erzwingen beim Heizen, negativ = beim Kühlen (nur mit `cool`, standardmäßig aus). Die Größe von OFS spielt keine Rolle: der Raum hebt um sein eigenes `room_k` an (0 = dieser Raum nimmt an keinem Boost teil).",
        "function": [
            {
                "title": "Nimmt der Raum teil?",
                "text": "Zu Beginn jedes Boost-Blocks (OFS verlässt 0) entscheidet der Raum, ob er teilnimmt. Der Grund, warum nicht, steht in WHY und bleibt für den Rest des Blocks:",
                "table": {
                    "head": ["WHY", "Der Raum nimmt nicht teil, weil ..."],
                    "rows": [
                        ["cool_off", "OFS negativ ist (Kühl-Boost) und `cool` aus ist"],
                        ["no_raise", "`room_k` 0 ist"],
                        [
                            "short",
                            "der Block kürzer als `min_boost_h` ist (BOOST_H von THERMAL_PLAN; unverdrahtet = nicht geprüft)",
                        ],
                        [
                            "sun",
                            "die Einstrahlung SUN mindestens `sun_max` beträgt (0 = aus; unverdrahtet = nicht geprüft)",
                        ],
                        [
                            "warm",
                            "T_ROOM schon `margin_k` über SP liegt (Sonne, Ofen; bei einem Kühl-Boost unter SP)",
                        ],
                    ],
                },
            },
            {
                "title": "Während des Blocks",
                "text": "- Die Anhebung endet für den Rest des Blocks, wenn T_ROOM SP + `room_k` + `margin_k` erreicht (WHY warm) oder SUN `sun_max` erreicht (WHY sun). Die Anhebung flattert nicht an und aus.\n- SP + RAISE überschreitet nie `room_max_c` (WHY max); ein Sollwert, der schon darüber liegt, wird nie gesenkt.\n- WHY zeigt: off (kein Boost), raise (hebt an), max (Anhebung durch `room_max_c` begrenzt) oder einen der Gründe oben.",
            },
            {
                "title": "Lernpause",
                "text": "LEARN ist falsch, solange der Raum angehoben ist, und `learn_pause_h` Stunden danach. LEARN an SETPOINT_LEARN.EN und OUT an SETPOINT_LEARN.SP verdrahten: der Lerner lernt dann weder die Anhebung noch einen Bewohner, der sie zurückdreht.",
            },
        ],
        "timing": [
            {
                "title": "Boost-Block von 3 h (OFS > 0), room_k = 0,8, learn_pause_h = 3",
                "unit": "h",
                "signals": [
                    {"name": "OFS > 0", "wave": "001110000000"},
                    {
                        "name": "RAISE",
                        "points": [[0, 0], [2, 0], [2, 0.8], [5, 0.8], [5, 0], [12, 0]],
                        "max": 1,
                    },
                    {"name": "LEARN", "wave": "110000001111"},
                ],
                "marks": [
                    {"t": 2, "text": "Boost"},
                    {"t": 5, "text": "Ende"},
                    {"t": 8, "text": "learn_pause_h"},
                ],
            }
        ],
        "example": [
            {
                "title": "Anhebung und Deckel",
                "text": "`room_k` 0,8, SP = 21:",
                "table": {
                    "head": ["Ereignis", "OUT", "RAISE", "WHY", "LEARN"],
                    "rows": [
                        ["OFS = 0", "21", "0", "off", "wahr"],
                        ["OFS = 1 (Boost)", "21,8", "0,8", "raise", "falsch"],
                        ["SP geht auf 21,5", "22,3", "0,8", "raise", "falsch"],
                        ["OFS = 0", "21,5", "0", "off", "3 h falsch"],
                    ],
                },
            },
            {
                "title": "Deckel bei room_max_c",
                "text": "`room_k` 1,5, `room_max_c` 22, T_ROOM 20,8:",
                "table": {
                    "head": ["Ereignis", "OUT", "RAISE", "WHY"],
                    "rows": [
                        ["OFS = 1, SP = 21", "22", "1", "max"],
                        ["SP = 22,5 (schon über dem Deckel)", "22,5", "0", "max"],
                    ],
                },
            },
        ],
        "invalid": "T_ROOM, SUN und BOOST_H haben Standardwerte, solange sie unverdrahtet sind: −273 = nicht gemessen und −1 = nicht bekannt (keine Prüfung).",
        "start": "Der Zustand des Boost-Blocks (innerhalb eines Blocks, nimmt teil, der Grund fürs Überspringen, das Ende der letzten Anhebung) wird gespeichert: nach einem Neustart läuft eine laufende Anhebung weiter und die zu Beginn des Blocks getroffene Entscheidung wird nicht wiederholt.",
        "see": ["SETPOINT_LEARN", "SG_READY", "THERMAL_PLAN"],
    },
}
