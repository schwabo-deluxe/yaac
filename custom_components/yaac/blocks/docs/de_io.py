# ruff: noqa: E501  (text data)
"""Dokumentation der Ein-/Ausgabe-, Code-, Farb-, Bündel-, Verweis-, Sprungmarken- und Bereichs-Bausteine (Deutsch); Englisch in ``en_io``. Format: siehe ``docs``."""

from __future__ import annotations

from typing import Any

# -- Entitäts-Eingänge (IN_REAL, IN_BOOL) ----------------------------------------------------------

_STALE_TIMING: list[dict[str, Any]] = [
    {
        "title": "stale_min = 10: Meldungen in Minute 0, 6 und 22; VALID ist ab 10 Minuten nach der letzten Meldung bis zur nächsten falsch",
        "unit": "min",
        "signals": [
            {"name": "HA", "wave": "1" + "0" * 5 + "1" + "0" * 15 + "1" + "0" * 7},
            {"name": "VALID", "wave": "1" * 16 + "0" * 6 + "1" * 8},
        ],
        "marks": [{"t": 16, "text": "6 + stale_min"}],
    }
]

_UNAVAIL_TABLE: dict[str, Any] = {
    "head": ["unavail", "Nicht lesbarer Zustand (unavailable, unknown, anderer Text)"],
    "rows": [
        ["`invalid`", "OUT wird ungültig (Standard)."],
        [
            "`hold`",
            "Der nicht lesbare Zustand wird ignoriert: der letzte gültige Wert bleibt an OUT und der Zustand zählt nicht als Meldung. Solange noch kein gültiger Wert bekannt ist (nach einem Start oder Neustart), ist OUT ungültig.",
        ],
    ],
}

_IN_DATA_CHECK: dict[str, Any] = {
    "title": "Datenprüfung (stale_min und VALID)",
    "text": "- Mit `stale_min` > 0 erhält der Baustein den Ausgang **VALID**. Er ist wahr, solange die Entität Daten liefert, und falsch, solange die Entität nicht verfügbar ist (OUT ungültig) oder sich `stale_min` Minuten nicht gemeldet hat.\n- Ein unverändert neu geschriebener Wert zählt als Meldung. OUT wird von der Prüfung nicht verändert: bleiben die Meldungen aus, behält OUT den letzten Wert.\n- Beim Planstart zählt das Alter der letzten Meldung, die Home Assistant kennt; eine Entität, die schon lange schweigt, gilt daher sofort als nicht gültig.\n- Im Modus `hold` ist ein nicht lesbarer Zustand keine Meldung, VALID wird also spätestens nach `stale_min` Minuten falsch.\n- Backtest und Simulation prüfen nur auf `unavailable` (die Historie kennt keine Meldungen): VALID ist wahr, solange OUT gültig ist.\n- Mit `stale_min` 0 gibt es keine Prüfung und keinen Ausgang VALID.",
}

_IN_PORT_NOTES: dict[str, str] = {
    "VALID": "Nur mit `stale_min` > 0. Solange VALID falsch ist, behält OUT den letzten Wert.",
    "stale_min": "Ein unverändert neu geschriebener Wert zählt als Meldung. Backtest und Simulation prüfen nur auf `unavailable`.",
    "unavail": "Nicht lesbar heißt `unavailable`, `unknown` oder anderer Text. `hold` ist für Integrationen, die zeitweise ausfallen: eine ausfallende TV-Integration darf zum Beispiel nicht als aus zählen. Nach einem Neustart wird der erste gültige Wert abgewartet.",
}

_IN_INVALID = "Der Baustein behandelt ungültige Zustände selbst: ein nicht lesbarer Zustand der Entität macht OUT ungültig, oder behält mit `unavail` = `hold` den letzten Wert; mit `stale_min` zeigt der Ausgang VALID, ob die Entität noch Daten liefert."

_IN_START = "Beim Planstart liest der Baustein den aktuellen Zustand der Entität (und für die Datenprüfung den Zeitpunkt ihrer letzten Meldung); er hat keinen eigenen Zustand, der wiederhergestellt würde."

# -- Ausgänge an Entitäten (OUT_REAL, OUT_BOOL, OUT_DATA) -------------------------------------------

_OUT_START = "Beim Planstart beginnt der Baustein mit dem Wert, den er an der Entität lesen kann: ein gleicher Wert wird nicht erneut geschrieben. Ein Planstart (auch Speichern des Plans oder ein eingeschaltetes Blatt) fährt nie einen Rollladen: der beim Start berechnete Wert gilt als geschrieben, erst spätere Werte werden damit verglichen. Ausnahme: ist **SAFE** wahr, wird der Wert beim Start geschrieben (siehe Sicherheitswert). Ein durch `min_interval_s` aufgeschobenes Schreiben entfällt, wenn der Plan stoppt."

_OUT_DEV = "Im Entwicklungsmodus werden nur Entitäten der Form `<Domäne>.yaac_test_*` geschrieben; andere Schreibvorgänge werden abgewiesen und erscheinen im Ereignisprotokoll als write_blocked."

_OUT_SAFETY = (
    "- **Verlorene Schreibvorgänge.** Ein Schreiben gilt erst als erledigt, wenn es hinausging. Eine nicht verfügbare Entität behält den neuesten Wert vor und bekommt ihn, sobald sie zurück ist; ein abgelehntes Schreiben wird nach 5 s, 10 s, 20 s ... bis alle 5 min wiederholt. Ein neuerer Wert ersetzt den vorgehaltenen. Das Ereignisprotokoll zeigt write_failed und die Wiederholungen.\n"
    "- **`on_stop`.** Wird geschrieben, wenn der Plan endgültig stoppt: deaktiviert, gelöscht, durch einen Fehler ohne letzte funktionierende Version gestoppt, sein Blatt ausgeschaltet, Home Assistant fährt herunter oder entlädt. Speichern oder Neustart eines laufenden Plans schreibt ihn nicht. Für Relais und Heizungen setzen, für Rollläden leer lassen.\n"
    "- **`fallback_after_s`.** Mit einer Zeit wird `fallback` geschrieben, sobald IN so lange ungültig ist, auch wenn IN schon ab dem Planstart ungültig ist. Kürzere Aussetzer schalten nicht.\n"
    "- **`verify_s`.** Die Entität wird so viele Sekunden nach einem Schreiben zurückgelesen. Zeigt sie den Wert nicht (Zahlen innerhalb der Schrittweite der Entität, mindestens 1 %; Rollladenposition, Lamellen und Helligkeit innerhalb 5 %), wird der Wert noch einmal geschrieben; eine zweite Abweichung erzeugt die Reparaturmeldung verify_<plan>_<block>, die verschwindet, sobald die Entität wieder folgt.\n"
    "- **Plan-Warnung.** Ein OUT_BOOL auf `switch.*`, `valve.*` oder `siren.*` ohne `fallback` und `on_stop` erzeugt eine Warnung."
)


_OUT_SAFE = (
    "**SAFE** (BOOL, optional) macht den Wert an IN zum Sicherheitswert, zum Beispiel den Windschutz einer Jalousie, die hoch soll. Solange SAFE wahr ist:\n"
    "- Der Wert wird sofort geschrieben, ohne `deadband` und `min_interval_s`, und **auch beim Planstart**: ein Start, Speichern oder Neustart, der sonst nie einen Rollladen fährt, fährt ihn jetzt. Der Wert wird nicht als bereits geschrieben übernommen.\n"
    "- Eine steigende Flanke von SAFE schreibt den Wert erneut, auch wenn er unverändert ist (ein Rollladen, der im Sturm von Hand verfahren wurde, fährt wieder hoch).\n"
    "- Mit `repeat_s` (mindestens 10 s, 0 = aus) wird der Wert alle so viele Sekunden erneut gesendet, solange SAFE wahr bleibt, außer die Entität wird zurückgelesen und zeigt den Wert schon oder ist noch dorthin unterwegs (bei einem Rollladen mit Richtungsbefehl, `cover: move`, wird ohne Prüfung erneut gesendet). Ein neuerer Wert oder das Ende von SAFE beendet die Wiederholung.\n"
    "- Eine Jalousie-Demo, die den Rollladen hält, endet (Grund wind), und der Sicherheitswert geht hinaus, nachdem die Rollläden zurückgesetzt wurden.\n"
    "Ein unverdrahtetes oder ungültiges SAFE gilt als falsch. Wenn SAFE endet, wird nichts geschrieben: der Plan läuft mit seinen normalen Werten weiter."
)

_OUT_RULES_COMMON = "- **Nur bei Änderung.** Der Wert wird mit dem zuletzt geschriebenen verglichen, nicht mit dem Zustand, den die Entität meldet. Ein Rollladen, der noch fährt, bekommt denselben Wert daher nicht noch einmal.\n- **Nicht vor dem ersten gültigen Wert.** Es wird nichts geschrieben, bevor IN einmal gültig war; ein Neustart von Home Assistant schaltet also keine Aktoren.\n- **Ungültiger Wert.** Die Entität behält ihren Wert (halten); ist `fallback` gesetzt, wird dieser Wert einmal geschrieben, sobald IN ungültig wird (nicht vor dem ersten gültigen Wert).\n- **Unverbundenes IN.** Ein unverbundenes IN schreibt nichts.\n- **Ereignisprotokoll.** Jeder Schreibvorgang, jeder abgewiesene (blockierte) und jeder fehlgeschlagene wird im Ereignisprotokoll festgehalten; das Logbuch von Home Assistant zeigt die Zustandsänderung als vom Plan verursacht."

_REAL_TYPE_INPUT: dict[str, Any] = {
    "head": ["Entität", "Geschriebener Wert"],
    "rows": [
        [
            "`climate.*`",
            "Solltemperatur (`climate.set_temperature`), begrenzt auf `min_temp` und `max_temp` des Thermostats.",
        ],
        [
            "`light.*`",
            "Helligkeit in % (gerundet, 0 bis 100): `light.turn_on` mit `brightness_pct`; 0 schaltet das Licht aus (`light.turn_off`).",
        ],
        ["`cover.*`", "Position, Lamellenneigung oder Fahrbefehl, siehe die Rollladen-Modi unten."],
        ["`number.*`, `input_number.*`", "`set_value`, begrenzt auf `min` und `max` der Entität."],
        [
            "beliebige Entität mit `service`",
            "Die in `service` genannte Aktion (`domain.service`) wird mit der Entität und der Zahl als `value` aufgerufen.",
        ],
    ],
}

# -- Seitenverweise und Sprungmarken -----------------------------------------------------------------

_REF_CONCEPT = "Ein Seitenverweis trägt einen Wert von einem **REF_OUT**-Baustein zu jedem **REF_IN**-Baustein mit demselben Namen: auf ein anderes Blatt oder in einen anderen Plan. Der Name ist global."

_REF_VALUE_RULES = "- Der Name eines Wert-Verweises ist über alle Pläne eindeutig: ein zweites REF_OUT mit demselben Namen wird beim Speichern abgelehnt.\n- Ein REF_OUT veröffentlicht bei jeder Änderung seines Werts, auch einen ungültigen (die Empfänger werden dann ungültig). Ein unverbundenes IN veröffentlicht nichts.\n- Ein REF_IN ohne laufende Quelle ist ungültig. Eine Quelle läuft nicht, solange ihr Plan deaktiviert, gestoppt oder fehlgeschlagen oder ihr Blatt ausgeschaltet ist. Ein Speichern (Neustart) des sendenden Plans veröffentlicht sofort wieder, nur ein echtes Stoppen macht die Empfänger ungültig.\n- Home Assistant zeigt eine Reparatur an, wenn ein aktivierter Plan einen Namen liest, den kein laufender Plan veröffentlicht (Gründe: kein Sender, Plan deaktiviert, gestoppt oder im Fehler).\n- In der Simulation oder im Backtest eines einzelnen Plans arbeitet ein Verweis, dessen einziger Sender in diesem Plan liegt, wie eine Sprungmarke; andere Pläne gehören nicht dazu, der Empfänger bleibt dort also ungültig."

_JUMP_RULES = "- Sprungmarken werden beim Aufbau des Plans aufgelöst: der Draht (oder die Konstante oder Negation), der das JUMP_OUT speist, wird zu jedem JUMP_IN gleichen Namens kopiert. Sie verhalten sich genau wie ein Draht: der Wert kommt in derselben Berechnung an, TEXT und DATA behalten ihren Wert, und Simulation, Backtest und Schleifenprüfung sehen einen gewöhnlichen Draht.\n- Eine Schleife über Sprungmarken braucht wie jede Schleife eine Verzögerungsmarke an einem Draht.\n- Der Name ist je Plan eindeutig (andere Pläne dürfen ihn auch verwenden). Eine zweite Quelle mit demselben Namen ist ein Fehler, ebenso eine Sprungmarke ohne Namen, ein JUMP_IN ohne Quelle im Plan und ein Typkonflikt zwischen Quelle und Ziel.\n- Sprungmarken arbeiten innerhalb eines Plans, auf jedem Blatt. Für Werte zwischen Plänen gibt es Seitenverweise."

_AREA_TEXT = "- Der Baustein gibt seinen Wert unverändert weiter (OUT = IN). Er gehört in einen Bereich ([[FRAME]]); der Editor hält ihn am Rand seines Bereichs.\n- `name` ist der Name des Anschlusses. Ist der Bereich zu einem Baustein eingeklappt, erscheint der Anschluss als Port mit diesem Namen und behält seinen Typ."

_CHANNEL_CONCEPT = "Ein Nachrichtenkanal trägt Nachrichten von **REF_OUT_TEXT**- oder **REF_OUT_DATA**-Bausteinen zu jedem **REF_IN_TEXT**- oder **REF_IN_DATA**-Baustein mit demselben Namen, auf jedem Blatt und in jedem Plan. Anders als ein Wert-Verweis hält er keinen Wert: es kommt nur an, was jetzt gesendet wird."

_CHANNEL_OUT_RULES = "- Mehrere Ausgänge dürfen sich einen Namen teilen (zum Beispiel ein Benachrichtigungskanal für alle Pläne), wenn sie denselben Typ haben (TEXT oder DATA).\n- Gesendet werden nur Änderungen: nicht der Wert beim Planstart und nicht ein ungültiger Wert. Dieselbe Nachricht zweimal hintereinander wird einmal gesendet; ein Ausgang, der direkt an einen Nachrichten-Eingang verdrahtet ist, leitet jede Nachricht weiter, die dieser Eingang liefert.\n- Jede Nachricht erreicht jeden laufenden Empfänger des Namens; Empfänger auf einem ausgeschalteten Blatt oder in einem gestoppten Plan bekommen nichts."

_CHANNEL_IN_RULES = "- Ein Kanal-Empfänger ist bis zur ersten Nachricht nach dem Planstart ungültig; Nachrichten von früher werden nicht noch einmal geliefert.\n- Jede gelieferte Nachricht ist ein Ereignis: die an OUT verdrahteten Bausteine rechnen erneut, auch wenn die Nachricht der vorigen gleicht.\n- Wartende Nachrichten werden nicht aufbewahrt: sie entfallen, wenn der Plan stoppt oder das Blatt ausgeschaltet wird, und solange er gestoppt oder aus ist, kommt nichts an."

_CHANNEL_MODES: dict[str, Any] = {
    "head": [
        "mode",
        "Was mit Nachrichten geschieht, die gleichzeitig oder während der Beschäftigtzeit eintreffen",
    ],
    "rows": [
        [
            "`latest` (Standard)",
            "Nur die neueste Nachricht zählt: von mehreren gleichzeitigen kommt nur die letzte an.",
        ],
        [
            "`fifo`",
            "Jede Nachricht in der Reihenfolge des Eintreffens, jede in einer eigenen Berechnung; keine geht verloren (bis `max_queue`). `gap_s` wird nicht verwendet.",
        ],
        [
            "`pipeline`",
            "Wie `fifo`, aber die nächste Nachricht erst `gap_s` Sekunden nach der vorigen; die übrigen warten.",
        ],
        [
            "`first`",
            "Behält die erste Nachricht und verwirft alle weiteren, die innerhalb von `gap_s` eintreffen.",
        ],
        [
            "`last_pending`",
            "Während der Beschäftigtzeit (`gap_s`) wird nur die neueste wartende Nachricht behalten und geliefert, sobald der Eingang frei ist.",
        ],
    ],
}

_CHANNEL_EXAMPLE: dict[str, Any] = {
    "text": "Drei Nachrichten a, b und c treffen im selben Moment ein (`gap_s` = 5):",
    "table": {
        "head": ["mode", "An OUT geliefert"],
        "rows": [
            ["`latest`", "c"],
            ["`fifo`", "a, b, c sofort, nacheinander"],
            ["`pipeline`", "a bei 0 s, b bei 5 s, c bei 10 s"],
            ["`first`", "a (b und c werden verworfen)"],
            ["`last_pending`", "a bei 0 s, c bei 5 s (b wird verworfen)"],
        ],
    },
}

_CHANNEL_IN_NOTES: dict[str, str] = {
    "name": "Name des Nachrichtenkanals.",
    "mode": "Siehe die Tabelle der Empfangsmodi unten.",
    "gap_s": "Verwendet von `pipeline`, `first` und `last_pending`, nicht von `latest` und `fifo`. 0 = beschäftigt nur für Nachrichten, die im selben Moment eintreffen.",
    "max_queue": "Nur `fifo` und `pipeline` stellen Nachrichten in eine Warteschlange. Ist sie voll, wird die älteste Nachricht verworfen und der Baustein zeigt einen Fehler, bis die Warteschlange wieder leer ist.",
}

_KINDS = {"REAL": "Zahlen", "BOOL": "Binär", "TEXT": "Text", "DATA": "Daten"}


def _channel_in(kind: str) -> dict[str, Any]:
    return {
        "description": f"Der Nachrichten-Eingang ({_KINDS[kind]}) liefert die Nachrichten, die ein Nachrichten-Ausgang gleichen Namens sendet, auf jedem Blatt und in jedem Plan. Der Empfangsmodus bestimmt, was mit Nachrichten geschieht, die gleichzeitig eintreffen oder während der Eingang noch mit der vorigen beschäftigt ist.",
        "function": [
            {"title": "Nachrichtenkanäle", "text": _CHANNEL_CONCEPT + "\n\n" + _CHANNEL_IN_RULES},
            {
                "title": "Empfangsmodi",
                "text": "Die Beschäftigtzeit `gap_s` beginnt nach jeder gelieferten Nachricht. Höchstens `max_queue` Nachrichten warten (1 bis 1000).",
                "table": _CHANNEL_MODES,
            },
        ],
        "example": [_CHANNEL_EXAMPLE],
        "port_notes": _CHANNEL_IN_NOTES,
        "invalid": "Der Baustein behandelt ungültige Werte selbst: er ist bis zur ersten Nachricht nach dem Planstart ungültig; eine Nachricht ist immer ein gültiger Wert.",
        "start": "Ein Kanal behält über einen Neustart nichts und liefert keine Nachricht von vor dem Start. War die Warteschlange voll, zeigt der Baustein den Fehler `queue full`, bis sie wieder leer ist.",
        "see": [f"REF_OUT_{kind}", "PY", f"JUMP_IN_{kind}"],
    }


def _channel_out(kind: str) -> dict[str, Any]:
    return {
        "description": f"Der Nachrichten-Ausgang ({_KINDS[kind]}) sendet **IN** als Nachricht an jeden Nachrichten-Eingang mit demselben Namen, auf jedem Blatt und in jedem Plan. Mehrere Ausgänge dürfen sich einen Namen teilen, zum Beispiel ein Benachrichtigungskanal für alle Pläne.",
        "function": [
            {"title": "Nachrichtenkanäle", "text": _CHANNEL_CONCEPT + "\n\n" + _CHANNEL_OUT_RULES}
        ],
        "port_notes": {
            "name": "Name des Nachrichtenkanals; mehrere Ausgänge desselben Typs dürfen ihn teilen."
        },
        "invalid": "Der Baustein behandelt ungültige Werte selbst: ein ungültiges IN sendet nichts; ein unverbundenes IN ebenso wenig.",
        "see": [f"REF_IN_{kind}", "PY", f"JUMP_OUT_{kind}"],
    }


def _jump_in(kind: str) -> dict[str, Any]:
    return {
        "description": f"Der Sprungmarken-Eingang ({_KINDS[kind]}) liefert den Wert des Sprungmarken-Ausgangs **JUMP_OUT_{kind}** mit demselben Namen in diesem Plan, als wären beide durch einen Draht verbunden. Sprungmarken ersetzen lange Drähte über ein Blatt oder zwischen den Blättern eines Plans.",
        "function": [{"title": "Regeln", "text": _JUMP_RULES}],
        "invalid": "Der Baustein gibt den Wert unverändert weiter; ein ungültiger Wert bleibt ungültig.",
        "see": [f"JUMP_OUT_{kind}", f"REF_IN_{kind}"],
    }


def _jump_out(kind: str) -> dict[str, Any]:
    return {
        "description": f"Der Sprungmarken-Ausgang ({_KINDS[kind]}) nimmt **IN** unter einem Namen innerhalb dieses Plans auf. Jedes **JUMP_IN_{kind}** dieses Plans mit demselben Namen liefert den Wert, auf jedem Blatt.",
        "function": [{"title": "Regeln", "text": _JUMP_RULES}],
        "invalid": "Der Baustein gibt den Wert unverändert weiter; ein ungültiger Wert bleibt ungültig.",
        "see": [f"JUMP_IN_{kind}", f"REF_OUT_{kind}"],
    }


def _area(direction: str, kind: str) -> dict[str, Any]:
    inbound = direction == "IN"
    return {
        "description": (
            f"Der Bereichs-Eingang ({_KINDS[kind]}) ist ein benannter Eingang eines Bereichs. Er gehört in den Bereich; die Außenseite wird an sein IN verdrahtet. Anordnen hält ihn am linken Rand des Bereichs, sodass der Bereich wie ein Baustein wirkt."
            if inbound
            else f"Der Bereichs-Ausgang ({_KINDS[kind]}) ist ein benannter Ausgang eines Bereichs. Er gehört in den Bereich; die Außenseite wird an sein OUT verdrahtet. Anordnen hält ihn am rechten Rand des Bereichs, sodass der Bereich wie ein Baustein wirkt."
        ),
        "function": [{"title": "Regeln", "text": _AREA_TEXT}],
        "invalid": "Der Wert wird unverändert durchgereicht; ein ungültiger Wert bleibt ungültig.",
        "see": ["FRAME", f"AREA_{'OUT' if inbound else 'IN'}_{kind}"],
    }


DOCS: dict[str, dict[str, Any]] = {
    "PY": {
        "description": "Der Python-Baustein führt einige Zeilen Python-Code mit selbst definierten Ein- und Ausgängen aus. Ein- und Ausgänge haben einen Typ (BOOL, REAL, INT, TEXT oder DATA) und stehen im Code als gleichnamige Variablen zur Verfügung. Er ist für Logik gedacht, die kein fertiger Baustein bietet: kleine Berechnungen, das Aufbauen von Texten und Nachrichten, einfache Zustandsautomaten. Der Code läuft innerhalb von Home Assistant: die unten beschriebenen Prüfungen verhindern Versehen, sie sind **keine Sandbox**.",
        "function": [
            {
                "title": "Ein- und Ausgänge und Variablen",
                "text": "- Jeder Eingang ist eine Variable mit dem Wert des Eingangs; jeder Ausgang ist eine Variable, die der Code setzt. Ein Ausgang, den der Code in einem Lauf nicht setzt, behält seinen letzten Wert.\n- Das Ergebnis wird in den Typ des Ausgangs umgewandelt; ein Wert, der nicht passt (zum Beispiel Text an einem REAL-Ausgang), ist ein Fehler des Bausteins.\n- TEXT und DATA sind für Nachrichten und strukturierte Werte: DATA ist ein Dict oder eine Liste mit JSON-Werten (nicht zu groß). Ein DATA-Port kann als Bündel markiert werden; er wird dann wie die Ausgänge von [[PACK]] als cyanfarbener quadratischer Pin gezeichnet.\n- Portnamen sind Python-Namen. Sie dürfen nicht mit `_` beginnen, kein Python-Schlüsselwort und keiner der reservierten Namen `state`, `dt`, `now`, `wake`, `log`, `print`, `math`, `code`, `ports`, `limits` sein.\n- Name, Typ, Beschreibung und (bei Eingängen) das Verhalten bei ungültigen Werten der Ports werden im Port-Editor des Bausteins eingestellt.",
            },
            {
                "title": "Verfügbare Namen",
                "table": {
                    "head": ["Name", "Bedeutung"],
                    "rows": [
                        [
                            "`state`",
                            "Ein Dict, das Neustarts übersteht (JSON-Werte, nicht zu groß). Es muss ein Dict bleiben.",
                        ],
                        ["`dt`", "Sekunden seit dem letzten Lauf des Bausteins."],
                        ["`now`", "Epochensekunden der Engine-Uhr (auch in einer Simulation)."],
                        [
                            "`wake(sekunden)`",
                            "Den Baustein nach dieser Zeit erneut rechnen lassen (mindestens 0,1 s).",
                        ],
                        [
                            "`log(...)`, `print(...)`",
                            "Schreiben eine Zeile in das Protokoll von Home Assistant (`PY <Baustein-ID>: ...`); höchstens 10 Zeilen zu je 500 Zeichen pro Lauf.",
                        ],
                        ["`math`", "Das Modul math."],
                    ],
                },
                "text": "Ohne die Import-Option stehen nur harmlose eingebaute Funktionen zur Verfügung (kein `open`, `eval`, `exec`, `getattr`, `setattr`, `globals`, ...); `print` schreibt in das Protokoll.",
            },
            {
                "title": "Ungültige Eingänge",
                "text": "Jeder Eingang hat einen Modus, der bestimmt, was der Code sieht, wenn der Eingang ungültig ist:",
                "table": {
                    "head": ["invalid", "Der Code sieht"],
                    "rows": [
                        [
                            "`skip`",
                            "Standard: der Lauf wird übersprungen und alle Ausgänge werden ungültig.",
                        ],
                        ["`none`", "`None`."],
                        [
                            "`last`",
                            "Den letzten gültigen Wert dieses Eingangs (`None` vor dem ersten).",
                        ],
                        [
                            "`default`",
                            "Den Standardwert des Ports (ohne Standardwert: 0, falsch, leerer Text oder leeres Dict).",
                        ],
                    ],
                },
            },
            {
                "title": "Richtlinie und Grenzen",
                "sub": [
                    {
                        "title": "Integrationsoptionen",
                        "table": {
                            "head": ["Option", "Wirkung"],
                            "rows": [
                                [
                                    "Python-Code-Bausteine erlauben",
                                    "Ohne sie wird ein Plan mit einem Python-Baustein abgelehnt und läuft nicht.",
                                ],
                                [
                                    "Importe in Python-Bausteinen erlauben",
                                    "Nötig für `import`, für Namen und Attribute mit doppelten Unterstrichen und für die Frame-Attribute (`gi_frame`, `f_globals`, ...); auch `str.format` und `format_map` sind nur damit erlaubt (sonst f-Strings verwenden). Mit der Option erhält der Code die vollständigen Python-Built-ins.",
                                ],
                            ],
                        },
                        "text": "Module für Netzwerk und andere Prozesse sind auch mit der Import-Option gesperrt: `socket`, `_socket`, `ssl`, `http`, `urllib`, `urllib3`, `requests`, `aiohttp`, `httpx`, `websocket`, `websockets`, `paho`, `asyncio`, `subprocess`, `multiprocessing`, `concurrent`, `smtplib`, `ftplib`, `telnetlib`, `poplib`, `imaplib`, `nntplib`, `socketserver`, `xmlrpc`, `select`, `selectors`, `importlib` und weitere. Die Nachricht als DATA ausgeben und mit einem Netzwerk-Baustein senden ([[NET_HTTP]], [[NET_UDP]], [[NET_MQTT]], [[NET_WS]], [[NET_TCP]]).",
                    },
                    {
                        "title": "Grenzen",
                        "text": "Ein Lauf wird gegen diese Grenzen geprüft; sie lassen sich je Baustein unter Grenzen ändern (Parameter `limits`).",
                        "table": {
                            "head": ["Grenze", "Standard", "Bedeutung"],
                            "rows": [
                                [
                                    "`time_ms`",
                                    "20",
                                    "Ein Lauf, der länger dauert (ms), ist ein Verstoß.",
                                ],
                                [
                                    "`strikes`",
                                    "3",
                                    "So viele Verstöße hintereinander schalten den Baustein ab.",
                                ],
                                [
                                    "`off_ms`",
                                    "200",
                                    "Ein einzelner Lauf über dieser Dauer (ms) schaltet den Baustein sofort ab; ein Lauf, der sie überschreitet, wird abgebrochen.",
                                ],
                                [
                                    "`loops`",
                                    "100 000",
                                    "Schleifendurchläufe und Funktionsaufrufe pro Lauf.",
                                ],
                                ["`chars`", "4000", "Länge des Programms (nur Editor)."],
                                ["`ports`", "4", "Eingänge und Ausgänge je (nur Editor)."],
                            ],
                        },
                    },
                    {
                        "text": "- Abgeschaltet heißt: der Baustein zeigt einen Fehler und rechnet nichts mehr, bis der Plan neu gestartet wird.\n- Die Laufzeitgrenzen haben ein Minimum von 1 und feste Höchstwerte: `time_ms` 1000, `strikes` 100, `off_ms` 5000, `loops` 10 000 000. `off_ms` darf nicht unter `time_ms` liegen.\n- Die Editor-Grenzen `chars` und `ports` halten nur einen Baustein lesbar; ein Maximum gibt es nicht, bei Bedarf erhöhen. Die Engine lehnt einen Plan nie wegen der Portanzahl oder der Codelänge ab.\n- Eine erreichte Grenze lässt sich im Code nicht mit `except` abfangen.",
                    },
                    {
                        "title": "Backtest und Simulation",
                        "text": "- `socket` ist eine Attrappe, die nichts sendet und empfängt.\n- Es lassen sich nur Module ohne Nebenwirkungen importieren: `array`, `base64`, `binascii`, `bisect`, `calendar`, `cmath`, `collections`, `colorsys`, `copy`, `dataclasses`, `datetime`, `decimal`, `enum`, `fractions`, `functools`, `hashlib`, `heapq`, `hmac`, `itertools`, `json`, `math`, `operator`, `random`, `re`, `statistics`, `string`, `struct`, `textwrap`, `time`, `typing`, `uuid`, `zlib`, `zoneinfo`.\n- Es lässt sich keine Datei öffnen.",
                    },
                ],
            },
            {
                "title": "Fehler",
                "text": "Ein Syntaxfehler, ein abgewiesenes Konstrukt, eine Ausnahme im Code oder eine erreichte Grenze wird als Fehler des Bausteins mit der Programmzeile angezeigt (`line 3: ...`); die Ausgänge sind ungültig. Ein Syntaxfehler wird schon beim Speichern des Plans gemeldet.",
            },
        ],
        "example": [
            {
                "title": "Steigende Flanken zählen",
                "text": 'Eingang `sw` (BOOL), Ausgang `n` (REAL). `state` hält den Zähler über Neustarts. Der Code hat drei Zeilen:\n\n- `state["count"] = state.get("count", 0) + (1 if sw and not state.get("was") else 0)`\n- `state["was"] = bool(sw)`\n- `n = state["count"]`',
                "table": {
                    "head": ["sw", "n"],
                    "rows": [
                        ["falsch", "0"],
                        ["wahr", "1"],
                        ["wahr", "1"],
                        ["falsch", "1"],
                        ["wahr", "2"],
                    ],
                },
            },
            {
                "title": "Eine Nachricht aufbauen",
                "text": 'Eingang `temp` (REAL), Ausgänge `msg` (DATA) und `text` (TEXT); `msg` lässt sich mit einem Netzwerk-Baustein oder [[REF_OUT_DATA]] senden. Der Code hat zwei Zeilen:\n\n- `msg = {"temp": round(temp, 1), "alarm": temp > 30}`\n- `text = f"{temp:.1f} C"`',
                "table": {
                    "head": ["temp", "msg", "text"],
                    "rows": [
                        ["21.46", '{"temp": 21.5, "alarm": false}', "21.5 C"],
                        ["31.0", '{"temp": 31.0, "alarm": true}', "31.0 C"],
                    ],
                },
            },
        ],
        "port_notes": {
            "code": "Das Programm wird beim Speichern des Plans geprüft (Syntax, abgewiesene Konstrukte); beim Ausführen gelten die oben genannten Richtlinien-Optionen.",
            "ports": "Je Eingang das Verhalten bei ungültigen Werten (`skip`, `none`, `last`, `default`) und ein Standardwert; je Port eine Beschreibung. DATA-Ports lassen sich als Bündel markieren.",
            "limits": "Gespeichert werden nur die Grenzen, die von den Standardwerten abweichen; siehe die Tabelle der Grenzen.",
        },
        "invalid": "Jeder Eingang entscheidet selbst (siehe Ungültige Eingänge): mit `skip` überspringt ein ungültiger Eingang den Lauf und die Ausgänge werden ungültig, mit den anderen Modi läuft der Code und sieht `None`, den letzten gültigen Wert oder den Standardwert. Ein fehlgeschlagener Lauf (Fehler, Grenze) macht die Ausgänge ungültig.",
        "start": "Der gespeicherte Zustand besteht aus `state`, dem letzten gültigen Wert jedes Eingangs (für den Modus `last`) und dem letzten Wert jedes Ausgangs (ein Ausgang, den der Code nicht setzt, behält ihn). Ein Baustein, der wegen zu langer Laufzeit abgeschaltet wurde, läuft nach einem Neustart des Plans wieder.",
        "see": ["PACK", "UNPACK", "OUT_DATA", "REF_OUT_DATA"],
    },
    "IN_REAL": {
        "description": "Der Eingang Zahl liest eine Zahl aus einer Home-Assistant-Entität und liefert sie an **OUT**. Er bringt Messwerte und Positionen (Temperaturen, Helligkeiten, Rollladen-Positionen, Zählerstände) in den Plan. Der Plan rechnet erneut, sobald die Entität einen neuen Wert meldet; in einem Plan im Zyklusmodus wird der Wert im nächsten Zyklus übernommen.",
        "function": [
            {
                "title": "Was gelesen wird",
                "text": "Ohne `attribute` wird der Zustand der Entität gelesen, sonst dieses Attribut. Eine Zahl wird unverändert übernommen; jeder andere Text (`unavailable`, `unknown`, anderer Text) ergibt einen ungültigen Wert.",
                "table": {
                    "head": ["Entität", "OUT"],
                    "rows": [
                        ["beliebige Entität", "Der Zustand als Zahl."],
                        [
                            "`light.*`",
                            "Helligkeit in % (0 = aus), wie `OUT_REAL` sie schreibt; ein eingeschaltetes Licht ohne Helligkeit liest 100.",
                        ],
                        [
                            "`cover.*`",
                            "Position in % (`current_position`, 0 = geschlossen), während der Fahrt auch die Zwischenstände. Die Lamellenneigung wird mit `attribute` = `current_tilt_position` gelesen.",
                        ],
                        [
                            "mit `attribute`",
                            "Der Wert dieses Attributs statt des Zustands; `name.N` nimmt das Element N eines Listen-Attributs (`hs_color.0` = Farbton, `rgb_color.1` = Grün).",
                        ],
                    ],
                },
            },
            {
                "title": "Nicht lesbare Zustände",
                "text": "Der Parameter `unavail` bestimmt, was ein nicht lesbarer Zustand bewirkt:",
                "table": _UNAVAIL_TABLE,
            },
            _IN_DATA_CHECK,
        ],
        "timing": _STALE_TIMING,
        "example": [
            {
                "text": "Was die Entität liefert und was an OUT ankommt:",
                "table": {
                    "head": ["Entität", "Zustand und Attribute", "OUT"],
                    "rows": [
                        ["sensor.temperature", "21.5", "21.5"],
                        [
                            "sensor.temperature",
                            "unavailable",
                            "ungültig (mit `hold`: der letzte gültige Wert)",
                        ],
                        ["light.living", "on, brightness 128", "50.2"],
                        ["light.living", "off", "0"],
                        ["cover.blind", "open, current_position 40", "40"],
                        [
                            "cover.blind, Attribut current_tilt_position",
                            "current_tilt_position 25",
                            "25",
                        ],
                    ],
                },
            }
        ],
        "port_notes": _IN_PORT_NOTES,
        "invalid": _IN_INVALID,
        "start": _IN_START,
        "see": ["IN_BOOL", "OUT_REAL", "REF_IN_REAL"],
    },
    "IN_LIGHT": {
        "description": "Der Eingang Lichtzustand liest eine `light.*`-Entität als ein Bündel an **OUT**: ob sie an ist, ihre Helligkeit in %, ihren Farbmodus und die Farbe. Er speist die **STATE**-Eingänge von [[LIGHT_CTRL]] (der Zustand, der nach einem Präsenz-Override wiederhergestellt wird) und die **S**-Eingänge von [[LIGHT_SCENES]]. Der Plan rechnet neu, sobald das Licht einen neuen Zustand meldet.",
        "function": [
            {
                "title": "Das Bündel",
                "text": "OUT ist ein DATA-Bündel mit den Feldern `on`, `bri`, `mode`, `ct`, `hs` und `rgb`. Nur die Farbe des aktiven Modus ist gesetzt, die anderen sind `null`; es enthält genau das, was eine Wiederherstellung braucht.",
                "table": {
                    "head": ["Feld", "Bedeutung"],
                    "rows": [
                        ["`on`", "true, solange das Licht an ist."],
                        [
                            "`bri`",
                            "Helligkeit in % (0 = aus; ein eingeschaltetes Licht ohne Helligkeit liest 100).",
                        ],
                        [
                            "`mode`",
                            "`ct` (Farbtemperatur), `hs`, `rgb` (auch RGBW- und RGBWW-Lichter), `bri` (nur Helligkeit), `onoff`; `null`, solange es aus ist. Der Farbmodus `xy` wird als `hs` geliefert.",
                        ],
                        [
                            "`ct`",
                            "Farbtemperatur in K im Modus `ct` (aus `color_temp_kelvin`, sonst aus den Mired `color_temp`), sonst `null`.",
                        ],
                        ["`hs`", "[Farbton 0..360, Sättigung 0..100] im Modus `hs`, sonst `null`."],
                        ["`rgb`", "[r, g, b] im Modus `rgb`, sonst `null`."],
                    ],
                },
            },
            {
                "title": "Nicht lesbare Zustände",
                "text": "`unavailable`, `unknown` und eine Entität, die kein Licht ist, ergeben ein ungültiges OUT (mit `unavail` = `hold` bleibt das letzte gültige Bündel). Der Parameter wirkt wie bei [[IN_REAL]].",
                "table": _UNAVAIL_TABLE,
            },
            _IN_DATA_CHECK,
        ],
        "timing": _STALE_TIMING,
        "example": [
            {
                "text": "Was das Licht liefert und was an OUT ankommt:",
                "table": {
                    "head": ["Licht", "OUT"],
                    "rows": [
                        [
                            "an, Helligkeit 26, hs_color [30, 100]",
                            '`{on: true, bri: 10.2, mode: "hs", ct: null, hs: [30, 100], rgb: null}`',
                        ],
                        [
                            "an, Helligkeit 255, color_temp_kelvin 2700",
                            '`{on: true, bri: 100, mode: "ct", ct: 2700, hs: null, rgb: null}`',
                        ],
                        ["aus", "`{on: false, bri: 0, mode: null, ct: null, hs: null, rgb: null}`"],
                        ["unavailable", "ungültig (mit `hold`: das letzte gültige Bündel)"],
                    ],
                },
            }
        ],
        "port_notes": _IN_PORT_NOTES,
        "invalid": _IN_INVALID,
        "start": _IN_START,
        "see": ["LIGHT_CTRL", "LIGHT_SCENES", "IN_REAL"],
    },
    "IN_BOOL": {
        "description": "Der Eingang Binär liest einen Ein/Aus-Zustand aus einer Home-Assistant-Entität und liefert ihn an **OUT**. Er bringt Schalter, Sensoren, Anwesenheit und Tastendrücke in den Plan. Der Plan rechnet erneut, sobald die Entität einen neuen Wert meldet; in einem Plan im Zyklusmodus wird der Wert im nächsten Zyklus übernommen.",
        "function": [
            {
                "title": "Was gelesen wird",
                "text": "Ohne `attribute` wird der Zustand der Entität gelesen, sonst dieses Attribut. Text wird ohne Beachtung der Groß-/Kleinschreibung verglichen; ein Text, der weder wahr noch falsch ist (`unavailable`, `unknown`, anderer Text), ergibt einen ungültigen Wert.",
                "table": {
                    "head": ["Entität", "OUT"],
                    "rows": [
                        [
                            "beliebige Entität",
                            "Wahr bei `on`, `true`, `home`, `open`, `unlocked`, `detected`, `active`, `1`; falsch bei `off`, `false`, `not_home`, `closed`, `locked`, `clear`, `idle`, `0`. Eine Zahl ist bei 0 falsch, sonst wahr.",
                        ],
                        [
                            "`cover.*`",
                            "1 = offen: jeder Zustand außer `closed` (auch `opening` und `closing`).",
                        ],
                        [
                            "`input_button.*`, `button.*`, `event.*`",
                            "Ein Impuls von 1 s je Druck, siehe unten.",
                        ],
                        [
                            "mit `match`",
                            "1, wenn der Text gleich `match` ist (zum Beispiel `heat` für den Modus eines Climate), sonst 0; `unavailable` und `unknown` bleiben ungültig. Leer = normales Lesen.",
                        ],
                        [
                            "mit `attribute`",
                            "Der Wert dieses Attributs statt des Zustands; `name.N` nimmt das Element N eines Listen-Attributs.",
                        ],
                    ],
                },
            },
            {
                "title": "Tasten und Ereignisse",
                "text": "Der Zustand einer Tasten- oder Ereignis-Entität (`input_button`, `button`, `event`) ist der Zeitpunkt ihres letzten Drucks, einen Ein/Aus-Zustand gibt es also nicht. OUT ist falsch; jeder neue Druck (ein neues Ereignis) macht OUT für 1 s wahr, danach wieder falsch. Bei `event.*`-Entitäten beschränkt `match` das auf einen Ereignistyp, zum Beispiel `double_push`: andere Ereignisse werden ignoriert. Eine Entität, die nach einem Neustart mit dem alten Zeitstempel wieder verfügbar wird, ist kein Druck.",
            },
            {
                "title": "Impulse im Zyklusmodus",
                "text": "Ein Plan im Zyklusmodus tastet seine Eingänge erst im nächsten Zyklus ab, ein Impuls, der vorher zurückgeht, ginge also verloren. Die erste Änderung seit der letzten Abtastung wird deshalb gehalten und bei der nächsten Berechnung gezeigt, der aktuelle Wert bei der darauffolgenden: jede Änderung wird mindestens eine Berechnung lang gesehen, höchstens einen Zyklus später.",
            },
            {
                "title": "Nicht lesbare Zustände",
                "text": "Der Parameter `unavail` bestimmt, was ein nicht lesbarer Zustand bewirkt:",
                "table": _UNAVAIL_TABLE,
            },
            _IN_DATA_CHECK,
        ],
        "timing": _STALE_TIMING,
        "example": [
            {
                "text": "Was die Entität liefert und was an OUT ankommt:",
                "table": {
                    "head": ["Entität", "Zustand", "OUT"],
                    "rows": [
                        ["switch.pump", "on", "wahr"],
                        ["device_tracker.phone", "not_home", "falsch"],
                        ["cover.blind", "closing", "wahr"],
                        ["cover.blind", "closed", "falsch"],
                        ["climate.living mit match `heat`", "heat", "wahr"],
                        ["climate.living mit match `heat`", "cool", "falsch"],
                        [
                            "switch.pump",
                            "unavailable",
                            "ungültig (mit `hold`: der letzte gültige Wert)",
                        ],
                    ],
                },
            }
        ],
        "port_notes": {
            **_IN_PORT_NOTES,
            "match": "Wird ohne Beachtung der Groß-/Kleinschreibung mit dem Zustand (oder dem Attribut) verglichen. Bei `event.*`-Entitäten ist es der Ereignistyp.",
        },
        "invalid": _IN_INVALID,
        "start": _IN_START,
        "see": ["IN_REAL", "OUT_BOOL", "REF_IN_BOOL"],
    },
    "OUT_REAL": {
        "description": "Der Ausgang Zahl schreibt den Wert an **IN** in eine Home-Assistant-Entität, zum Beispiel einen Sollwert in einen Thermostat, eine Helligkeit in ein Licht oder eine Position in eine Jalousie. Er schreibt nur bei Änderung; ein Totband und ein Mindestabstand begrenzen, wie oft.",
        "function": [
            {"title": "Was geschrieben wird", "table": _REAL_TYPE_INPUT},
            {
                "title": "Rollladen-Modi",
                "text": "Der Parameter `cover` gilt nur für `cover.*`-Entitäten (der Editor blendet ihn bei anderen aus):",
                "table": {
                    "head": ["cover", "Aktion", "Wert"],
                    "rows": [
                        [
                            "`position`",
                            "`cover.set_cover_position`",
                            "Position in %, gerundet: 0 = geschlossen, 100 = offen.",
                        ],
                        ["`tilt`", "`cover.set_cover_tilt_position`", "Lamellenneigung in %."],
                        [
                            "`move`",
                            "`cover.open_cover`, `cover.close_cover`, `cover.stop_cover`",
                            "Das Vorzeichen fährt den Rollladen: > 0 öffnet, < 0 schließt, 0 stoppt (zum Beispiel aus einem [[SEQ]]-Baustein für ein kurzes Antippen).",
                        ],
                    ],
                },
            },
            {
                "title": "Wann geschrieben wird",
                "text": _OUT_RULES_COMMON
                + "\n- **`deadband`.** Eine Änderung, die kleiner ist als dieser Wert, wird (verglichen mit dem zuletzt geschriebenen Wert) nicht geschrieben. Der `fallback`-Wert ist ausgenommen. 0 und die Bereichsgrenzen werden immer geschrieben.\n- **`min_interval_s`.** Zwischen zwei Schreibvorgängen liegt mindestens diese Zeit. Werte, die dazwischen eintreffen, ersetzen sich gegenseitig; der neueste wird geschrieben, wenn die Zeit um ist (sofern er sich vom zuletzt geschriebenen unterscheidet).\n- **Rollladen.** Ein Planstart fährt nie einen Rollladen, siehe Anlauf und Remanenz.\n- "
                + _OUT_DEV,
            },
            {"title": "Sicherheitswert: SAFE und repeat_s", "text": _OUT_SAFE},
            {"title": "Sicherheit: Wiederholen, Stoppwert, Rücklesen", "text": _OUT_SAFETY},
        ],
        "example": [
            {
                "text": "`deadband` 0.5, `min_interval_s` 60, die Entität zeigt beim Start schon 20.0:",
                "table": {
                    "head": ["t [s]", "IN", "Geschrieben"],
                    "rows": [
                        ["0", "20.0", "- (die Entität hat diesen Wert)"],
                        ["10", "20.3", "- (Änderung 0.3 liegt unter dem Totband)"],
                        ["20", "21.0", "21.0"],
                        ["30", "22.0", "- (aufgeschoben: das letzte Schreiben war vor 10 s)"],
                        ["40", "23.0", "- (ersetzt den wartenden Wert)"],
                        ["80", "23.0", "23.0 (der Mindestabstand ist um)"],
                    ],
                },
            }
        ],
        "port_notes": {
            "SAFE": "Ein wahrer Wert macht IN zum Sicherheitswert: sofort geschrieben, auch beim Planstart, mit `repeat_s` wiederholt.",
            "repeat_s": "Solange SAFE wahr ist: den Wert alle so viele Sekunden erneut senden (mindestens 10, 0 = aus), außer die Entität zeigt ihn schon.",
            "deadband": "Wird mit dem zuletzt geschriebenen Wert verglichen; gilt nicht für `fallback`. 0 und die Bereichsgrenzen werden immer geschrieben.",
            "min_interval_s": "Neuere Werte ersetzen den wartenden; der neueste wird geschrieben, wenn der Abstand um ist.",
            "cover": "Nur für `cover.*`-Entitäten; siehe die Rollladen-Modi.",
            "fallback": "Eine Zahl, die einmal geschrieben wird, wenn IN ungültig wird (leer = letzten Wert halten). Nicht vor dem ersten gültigen Wert.",
            "service": "Überstimmt die Wahl nach Domäne: die Aktion wird mit der Entität und der Zahl als `value` aufgerufen.",
        },
        "invalid": "Der Baustein behandelt ungültige Werte selbst: ein ungültiges IN schreibt nichts und die Entität behält ihren Wert; ist `fallback` gesetzt, wird der Ersatzwert einmal geschrieben. Das geschieht nie vor dem ersten gültigen Wert.",
        "start": _OUT_START,
        "see": ["OUT_BOOL", "OUT_DATA", "IN_REAL"],
    },
    "OUT_BOOL": {
        "description": "Der Ausgang Binär schaltet eine Home-Assistant-Entität nach **IN** ein oder aus, zum Beispiel ein Licht, einen Schalter oder eine Pumpe. Er schreibt nur bei Änderung.",
        "function": [
            {
                "title": "Was geschrieben wird",
                "table": {
                    "head": ["Entität", "IN wahr", "IN falsch"],
                    "rows": [
                        [
                            "`input_boolean`, `switch`, `light`, `fan`, `automation`, `script`, `siren`",
                            "`turn_on`",
                            "`turn_off`",
                        ],
                        [
                            "`cover.*`",
                            "`cover.open_cover` (1 öffnet)",
                            "`cover.close_cover` (0 schließt)",
                        ],
                        [
                            "beliebige Entität mit `service`",
                            "Die Aktion wird mit der Entität und `value` wahr aufgerufen",
                            "Die Aktion wird mit der Entität und `value` falsch aufgerufen",
                        ],
                    ],
                },
            },
            {
                "title": "Wann geschrieben wird",
                "text": _OUT_RULES_COMMON
                + "\n- **Rollladen.** Ein Planstart fährt nie einen Rollladen, siehe Anlauf und Remanenz.\n- "
                + _OUT_DEV,
            },
            {"title": "Sicherheitswert: SAFE und repeat_s", "text": _OUT_SAFE},
            {"title": "Sicherheit: Wiederholen, Stoppwert, Rücklesen", "text": _OUT_SAFETY},
        ],
        "port_notes": {
            "SAFE": "Ein wahrer Wert macht IN zum Sicherheitswert: sofort geschrieben, auch beim Planstart, mit `repeat_s` wiederholt.",
            "repeat_s": "Solange SAFE wahr ist: den Wert alle so viele Sekunden erneut senden (mindestens 10, 0 = aus), außer die Entität zeigt ihn schon.",
            "fallback": "Ein Wert, der einmal geschrieben wird, wenn IN ungültig wird (leer = halten). Nicht vor dem ersten gültigen Wert.",
            "service": "Überstimmt die Wahl nach Domäne: die Aktion wird mit der Entität und dem Wert als `value` aufgerufen.",
        },
        "invalid": "Der Baustein behandelt ungültige Werte selbst: ein ungültiges IN schreibt nichts und die Entität behält ihren Zustand; ist `fallback` gesetzt, wird der Ersatzwert einmal geschrieben. Das geschieht nie vor dem ersten gültigen Wert.",
        "start": _OUT_START,
        "see": ["OUT_REAL", "OUT_DATA", "IN_BOOL"],
    },
    "OUT_DATA": {
        "description": "Der Ausgang Daten ruft eine Home-Assistant-Aktion mit dem DATA-Wert an **IN** als Daten auf, nur bei Änderung. Damit lassen sich mehrere Eigenschaften auf einmal setzen, zum Beispiel Farbe und Helligkeit eines Lichts (`light.turn_on`), oder eine Benachrichtigung senden (`notify.*`).",
        "function": [
            {
                "title": "Der Aufruf",
                "text": '- `service` ist die Aktion (`domain.action`, zum Beispiel `light.turn_on`); die Daten sind das Dict an IN, zum Beispiel `{"rgb_color": [255, 0, 0], "brightness_pct": 40}`.\n- `entity_id` ist das Ziel. Leer heißt kein Ziel, zum Beispiel bei `notify.*`.\n- Zielangaben in den Daten (`entity_id`, `device_id`, `area_id`, `floor_id`, `label_id`, `target`) werden abgelehnt: die Entität am Baustein einstellen.\n- Ein Aufruf erfolgt erst, nachdem IN einmal gültig war. Ein Aufruf ohne Aktion oder mit einem Wert, der kein Dict ist, wird im Ereignisprotokoll als fehlgeschlagen festgehalten. Ein unverbundenes IN sendet nichts.\n- Änderungen der Daten zählen genau: `true` und 1 oder 1 und 1.0 sind verschiedene Daten.\n- `min_interval_s`: zwischen zwei Aufrufen liegt mindestens diese Zeit; die neuesten Daten werden gesendet, wenn die Zeit um ist.\n- Im Entwicklungsmodus werden nur Test-Entitäten (`<Domäne>.yaac_test_*`) angesprochen, und die Aktion muss zur Domäne der Test-Entität gehören; andere Aufrufe werden abgewiesen (write_blocked im Ereignisprotokoll).',
            },
        ],
        "example": [
            {
                "text": "[[COLOR]] und `OUT_DATA` schalten ein Licht auf Orange mit 40 %:",
                "table": {
                    "head": ["Parameter", "Wert"],
                    "rows": [
                        ["`service`", "light.turn_on"],
                        ["`entity_id`", "light.desk"],
                        ["IN (Daten)", '{"rgb_color": [255, 120, 0], "brightness_pct": 40}'],
                        [
                            "Aufruf",
                            "light.turn_on mit entity_id light.desk, rgb_color [255, 120, 0] und brightness_pct 40",
                        ],
                    ],
                },
            }
        ],
        "port_notes": {
            "IN": "Ein Dict. Zielangaben wie `entity_id` darin werden abgelehnt.",
            "service": "Zum Beispiel `light.turn_on`.",
            "entity_id": "Leer = kein Ziel (zum Beispiel `notify.*`).",
        },
        "invalid": "Der Baustein behandelt ungültige Werte selbst: ein ungültiges IN sendet nichts, die zuletzt gesendeten Daten bleiben in Kraft.",
        "start": "Die zuletzt gesendeten Daten bleiben zusammen mit ihrem Ziel gespeichert: nach einem Neustart werden nur Daten gesendet, die sich unterscheiden. Um bei jedem Start zu senden, das Speichern in den Eigenschaften ausschalten.",
        "see": ["OUT_REAL", "OUT_BOOL", "COLOR", "RGBWW", "PY"],
    },
    "COLOR": {
        "description": "Der Farb-Baustein mischt eine Farbe aus Rot, Grün und Blau (je 0 bis 255) und liefert sie als Licht-Daten für `light.turn_on` und als Hex-Text. Die Kanäle verdrahten oder als Konstanten mit dem Farbmischer in den Eigenschaften einstellen (Farbwähler, Schieberegler, Hex-Code); der Baustein zeigt die Farbe als Farbfeld, online die aktuelle.",
        "function": [
            {
                "title": "Ausgänge",
                "text": "Die Kanäle werden auf 0 bis 255 begrenzt und kaufmännisch gerundet (127.5 ergibt 128).",
                "table": {
                    "head": ["Ausgang", "Wert"],
                    "rows": [
                        ["`RO`, `GO`, `BO`", "Die Kanäle, auf 0 bis 255 begrenzt und gerundet."],
                        [
                            "`RGB`",
                            'Licht-Daten `{"rgb_color": [r, g, b]}`, passend zu `light.turn_on` (über [[OUT_DATA]] oder einen Python-Baustein).',
                        ],
                        ["`HEX`", "Die Farbe als Text `#rrggbb`, zum Beispiel `#ff8000`."],
                    ],
                },
            }
        ],
        "example": [
            {
                "text": "R = 300, G = 127.5, B = -4 (Standard eines unverdrahteten Kanals: 255):",
                "table": {
                    "head": ["Ausgang", "Wert"],
                    "rows": [
                        ["RO", "255"],
                        ["GO", "128"],
                        ["BO", "0"],
                        ["RGB", '{"rgb_color": [255, 128, 0]}'],
                        ["HEX", "#ff8000"],
                    ],
                },
            }
        ],
        "invalid": "Ein ungültiger Kanal macht alle Ausgänge ungültig (der Baustein hat keinen Zustand).",
        "see": ["RGBWW", "OUT_DATA"],
    },
    "RGBWW": {
        "description": "Der RGBWW-Baustein mischt eine Lichtfarbe aus Rot, Grün, Blau, Kaltweiß und Warmweiß (je 0 bis 255) und einer Helligkeit in % (0 bis 100), für Lampen mit RGBWW-Farbmodus. Die Kanäle verdrahten oder als Konstanten mit dem Farbmischer in den Eigenschaften einstellen (Farbwähler und Hex-Code für RGB, Schieberegler für jeden Kanal); der Baustein zeigt eine Annäherung des Lichts als Farbfeld, online das aktuelle.",
        "function": [
            {
                "title": "Ausgänge",
                "text": "Die Kanäle werden begrenzt (0 bis 255, Helligkeit 0 bis 100) und kaufmännisch gerundet.",
                "table": {
                    "head": ["Ausgang", "Wert"],
                    "rows": [
                        [
                            "`RO`, `GO`, `BO`, `CWO`, `WWO`",
                            "Die Kanäle, auf 0 bis 255 begrenzt und gerundet.",
                        ],
                        ["`BRIO`", "Die Helligkeit, auf 0 bis 100 % begrenzt und gerundet."],
                        [
                            "`LIGHT`",
                            'Licht-Daten `{"rgbww_color": [r, g, b, cw, ww], "brightness_pct": bri}`, passend zu `light.turn_on` (über [[OUT_DATA]] oder einen Python-Baustein).',
                        ],
                        ["`HEX`", "Der RGB-Anteil als Text `#rrggbb`, zum Beispiel `#ff8000`."],
                    ],
                },
            }
        ],
        "example": [
            {
                "text": "R = 255, G = 120, B = 0, CW = 0, WW = 200, BRI = 40:",
                "table": {
                    "head": ["Ausgang", "Wert"],
                    "rows": [
                        ["LIGHT", '{"rgbww_color": [255, 120, 0, 0, 200], "brightness_pct": 40}'],
                        ["HEX", "#ff7800"],
                    ],
                },
            }
        ],
        "invalid": "Ein ungültiger Kanal macht alle Ausgänge ungültig (der Baustein hat keinen Zustand).",
        "see": ["COLOR", "OUT_DATA"],
    },
    "PACK": {
        "description": "Der Bündel-Baustein fasst mehrere Werte zu einem DATA-Dict {Schlüssel: Wert} zusammen, sodass ein einziger Draht sie alle trägt, zum Beispiel die Raumsensoren der Jalousie-Vorlage als deren Eingang `env`. [[UNPACK]] nimmt ein Bündel wieder auseinander. Der Ausgang wird als Bündel gezeichnet (cyanfarbener quadratischer Pin).",
        "function": [
            {
                "title": "Schlüssel und Eingänge",
                "text": "- `keys` benennt die Eingänge der Reihe nach, durch Kommas getrennt (`elev, az, sun`). Ein Eingang ohne Namen behält seinen Portnamen (`IN4`).\n- Ein Name beginnt mit einem Buchstaben oder `_` und besteht aus Buchstaben, Ziffern und `_` (höchstens 40 Zeichen); die Namen müssen verschieden sein. Namen, die nicht passen, werden beim Speichern des Plans abgelehnt.\n- Die Eingänge sind REAL. Mit + und - am Baustein lassen sich Eingänge hinzufügen oder entfernen (1 bis 16, Parameter `n_inputs`).\n- Ein ungültiger Eingang wird zum Schlüssel mit dem Wert null (der Empfänger entscheidet, was das heißt). Ein unverdrahteter Eingang ist seine Konstante.",
            }
        ],
        "example": [
            {
                "text": "Vier Eingänge, `keys` = `elev, az, sun`, IN1 = 35, IN2 = 180, IN3 = 1, IN4 unverdrahtet (Konstante 0):",
                "table": {
                    "head": ["OUT"],
                    "rows": [['{"elev": 35.0, "az": 180.0, "sun": 1.0, "IN4": 0.0}']],
                },
            }
        ],
        "invalid": "Der Baustein behandelt ungültige Eingänge selbst: ein ungültiger Eingang wird zum Schlüssel mit dem Wert null, das Bündel selbst ist immer gültig.",
        "see": ["UNPACK", "PY"],
    },
    "UNPACK": {
        "description": "Der Entbündeln-Baustein nimmt ein Bündel (ein DATA-Dict, zum Beispiel von [[PACK]]) auseinander: ein Ausgang je Schlüssel. Jeder Ausgang heißt wie sein Schlüssel und lässt sich wie jeder Ausgang verdrahten und bereitstellen. Der Eingang wird als Bündel gezeichnet (cyanfarbener quadratischer Pin).",
        "function": [
            {
                "title": "Schlüssel und Ausgänge",
                "text": "- `keys` listet die herauszunehmenden Schlüssel durch Kommas getrennt auf, jeweils wahlweise mit Typ: `name` oder `name:TYP`, zum Beispiel `pos_left, shade:BOOL, why:TEXT`. Typen sind REAL, BOOL, INT und TEXT; Standard REAL. Bis zu 16 Schlüssel.\n- Ein Name beginnt mit einem Buchstaben oder `_` und besteht aus Buchstaben, Ziffern und `_` (höchstens 40 Zeichen); jeder Schlüssel nur einmal. Fehlerhafte Einträge werden beim Speichern des Plans abgelehnt.\n- Ein Schlüssel, der im Bündel fehlt, ein Wert null und ein Wert, der nicht zum Typ passt, ergeben einen ungültigen Ausgang.",
            }
        ],
        "example": [
            {
                "text": '`keys` = `elev, az:REAL, on:BOOL, why:TEXT, miss`; IN = {"elev": 35, "az": null, "on": 1, "why": "sun"}:',
                "table": {
                    "head": ["Ausgang", "Wert"],
                    "rows": [
                        ["elev", "35"],
                        ["az", "ungültig (null)"],
                        ["on", "wahr"],
                        ["why", "sun"],
                        ["miss", "ungültig (fehlt)"],
                    ],
                },
            }
        ],
        "invalid": "Der Baustein behandelt ungültige Werte selbst: ein ungültiges IN, oder ein IN, das kein Dict ist, macht alle Ausgänge ungültig.",
        "see": ["PACK", "PY"],
    },
    "FRAME": {
        "description": 'Der Bereich ist ein durchsichtiger Rahmen mit großer Überschrift, der einen Teil eines Blatts beschriftet, zum Beispiel "Außentemperatur". Er hat keine Funktion im Plan; die Engine ignoriert ihn.',
        "function": [
            {
                "title": "Bedienung",
                "text": "- Die Überschrift steht im Feld Kommentar des Bausteins.\n- Den Bereich an Überschrift oder Rand verschieben und an der Ecke unten rechts in der Größe ändern.\n- Bausteine, die vollständig im Bereich liegen, gehören zu ihm.\n- Bereichs-Anschlüsse ([[AREA_IN_REAL]], [[AREA_OUT_REAL]] und die übrigen Typen) im Bereich sind seine Ein- und Ausgänge.\n- Eingeklappt (Knopf links der Überschrift) erscheint der Bereich als ein Baustein mit seinen Bereichs-Anschlüssen als Ports und behält seinen Platz.",
            }
        ],
        "see": ["AREA_IN_REAL", "AREA_OUT_REAL", "NOTE"],
    },
    "CONST_DATA": {
        "description": "Die Daten-Konstante liefert einen festen DATA-Wert: ein Dict oder eine Liste, eingegeben als JSON oder YAML, zum Beispiel die Daten einer Lichtszene.",
        "function": [
            {
                "text": "Der Wert wird in den Eigenschaften als JSON oder YAML eingegeben; er muss ein Dict oder eine Liste mit JSON-Werten sein (nicht zu groß). Dieselbe Szene als YAML:\n\n- `rgb_color: [255, 120, 0]`\n- `brightness_pct: 40`",
            }
        ],
        "see": ["OUT_DATA", "COLOR"],
    },
    "REF_IN_REAL": {
        "description": "Der Verweis-Eingang Zahl liefert den Wert des Seitenverweis-Ausgangs **REF_OUT_REAL** mit demselben Namen, von einem anderen Blatt oder aus einem anderen Plan. Ohne laufende Quelle ist OUT ungültig, sofern kein `default` gesetzt ist.",
        "function": [
            {"title": "Seitenverweise", "text": _REF_CONCEPT + "\n\n" + _REF_VALUE_RULES},
            {
                "title": "Standardwert",
                "text": "Ohne laufende Quelle ist OUT ungültig, außer `default` ist gesetzt: dann ist OUT dieser Wert, solange die Quelle fehlt oder ungültig ist. Typisch ist 0 für einen optionalen Offset, der zu einem Sollwert addiert wird und die Summe nie ungültig machen darf. Ein `default`, das keine Zahl ist, ergibt ein ungültiges OUT.",
            },
        ],
        "example": [
            {
                "text": "`default` = 0 an einem REF_IN_REAL, der einen optionalen Offset empfängt:",
                "table": {
                    "head": ["Quelle", "OUT"],
                    "rows": [
                        ["veröffentlicht 2.5", "2.5"],
                        ["veröffentlicht einen ungültigen Wert", "0"],
                        ["ihr Plan ist gestoppt oder deaktiviert", "0"],
                        ["ohne `default`: jeder der letzten beiden", "ungültig"],
                    ],
                },
            }
        ],
        "port_notes": {
            "name": "Globaler Name des Verweises. Ein Wert-Verweis hat genau eine Quelle."
        },
        "invalid": "Der Baustein behandelt ungültige Werte selbst: ohne laufende Quelle oder mit einem ungültigen Quellwert ist OUT ungültig, oder `default`, falls gesetzt.",
        "start": "Ein startender Plan übernimmt den Wert, den die Quelle zuletzt veröffentlicht hat; eine Quelle, die nicht läuft, lässt den Empfänger ungültig.",
        "see": ["REF_OUT_REAL", "JUMP_IN_REAL"],
    },
    "REF_IN_BOOL": {
        "description": "Der Verweis-Eingang Binär liefert den Wert des Seitenverweis-Ausgangs **REF_OUT_BOOL** mit demselben Namen, von einem anderen Blatt oder aus einem anderen Plan. Ohne laufende Quelle ist OUT ungültig, sofern kein `default` gesetzt ist.",
        "function": [
            {"title": "Seitenverweise", "text": _REF_CONCEPT + "\n\n" + _REF_VALUE_RULES},
            {
                "title": "Standardwert",
                "text": "Ohne laufende Quelle ist OUT ungültig, außer `default` ist gesetzt (true oder false): dann ist OUT dieser Wert, solange die Quelle fehlt oder ungültig ist. Typisch ist false für ein Anwesenheitssignal: ist sein Plan gestoppt, lesen die Empfänger 'niemand zu Hause' statt eines ungültigen Werts, der ihren Sollwert hält. Leer lassen, wo ein ungültiger Wert die sicherere Antwort ist.",
            },
            {
                "title": "Impulse im Zyklusmodus",
                "text": "In einem Plan im Zyklusmodus wird ein Impuls, der vor dem nächsten Zyklus zurückgeht, trotzdem einen Zyklus lang gesehen: die erste Änderung seit der letzten Abtastung wird gehalten und bei der nächsten Berechnung gezeigt, der aktuelle Wert bei der darauffolgenden.",
            },
        ],
        "port_notes": {
            "name": "Globaler Name des Verweises. Ein Wert-Verweis hat genau eine Quelle."
        },
        "invalid": "Der Baustein behandelt ungültige Werte selbst: ohne laufende Quelle oder mit einem ungültigen Quellwert ist OUT ungültig, oder `default`, falls gesetzt.",
        "start": "Ein startender Plan übernimmt den Wert, den die Quelle zuletzt veröffentlicht hat; eine Quelle, die nicht läuft, lässt den Empfänger ungültig (oder auf seinem `default`).",
        "see": ["REF_OUT_BOOL", "JUMP_IN_BOOL"],
    },
    "REF_OUT_REAL": {
        "description": "Der Verweis-Ausgang Zahl veröffentlicht **IN** unter einem Namen. Jeder Seitenverweis-Eingang mit demselben Namen erhält den Wert, auf jedem Blatt und in jedem Plan.",
        "function": [{"title": "Seitenverweise", "text": _REF_CONCEPT + "\n\n" + _REF_VALUE_RULES}],
        "port_notes": {"name": "Globaler Name, über alle Pläne eindeutig."},
        "invalid": "Der Baustein behandelt ungültige Werte selbst: ein ungültiges IN wird als ungültig veröffentlicht (die Empfänger werden ungültig oder nutzen ihr `default`), ein unverbundenes IN veröffentlicht nichts.",
        "see": ["REF_IN_REAL", "JUMP_OUT_REAL"],
    },
    "REF_OUT_BOOL": {
        "description": "Der Verweis-Ausgang Binär veröffentlicht **IN** unter einem Namen. Jeder Seitenverweis-Eingang mit demselben Namen erhält den Wert, auf jedem Blatt und in jedem Plan. Ein unverbundenes IN veröffentlicht nichts.",
        "function": [{"title": "Seitenverweise", "text": _REF_CONCEPT + "\n\n" + _REF_VALUE_RULES}],
        "port_notes": {"name": "Globaler Name, über alle Pläne eindeutig."},
        "invalid": "Der Baustein behandelt ungültige Werte selbst: ein ungültiges IN wird als ungültig veröffentlicht (die Empfänger werden ungültig), ein unverbundenes IN veröffentlicht nichts.",
        "see": ["REF_IN_BOOL", "JUMP_OUT_BOOL"],
    },
}

for _kind in ("TEXT", "DATA"):
    DOCS[f"REF_IN_{_kind}"] = _channel_in(_kind)
    DOCS[f"REF_OUT_{_kind}"] = _channel_out(_kind)
for _kind in _KINDS:
    DOCS[f"JUMP_IN_{_kind}"] = _jump_in(_kind)
    DOCS[f"JUMP_OUT_{_kind}"] = _jump_out(_kind)
    DOCS[f"AREA_IN_{_kind}"] = _area("IN", _kind)
    DOCS[f"AREA_OUT_{_kind}"] = _area("OUT", _kind)
