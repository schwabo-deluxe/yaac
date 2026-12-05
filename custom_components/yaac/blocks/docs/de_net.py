# ruff: noqa: E501  (text data)
"""Dokumentation der Netzwerk-Bausteine (Deutsch); Englisch in ``en_net``. Format: siehe ``docs``."""

from __future__ import annotations

from typing import Any

# ---- gemeinsam für die Sender (NET_HTTP, NET_UDP, NET_MQTT, NET_WS, NET_TCP, NET_MODBUS_WRITE) ------

_SEND_WHEN: dict[str, Any] = {
    "title": "Wann der Baustein sendet",
    "text": "- **Änderung von IN** (`mode` = `change`): jede Änderung von IN wird gesendet. Ein unverbundenes oder ungültiges IN sendet nichts und lässt die Ausgänge, wie sie sind.\n- **Steigende Flanke von TRIG**: IN wird erneut gesendet, auch wenn es sich nicht geändert hat. Ein TRIG, das beim Planstart schon wahr ist, sendet nicht. Mit `mode` = `trigger` sendet der Baustein nur bei einer steigenden Flanke von TRIG und nie bei einer Änderung von IN.\n- **`min_interval_s`**: Mindestabstand zwischen zwei Sendungen. Ein Wert, der früher eintrifft, wartet; nach Ablauf der Zeit wird der neueste Wert gesendet, die dazwischen werden übersprungen.\n- **Remanent**: der zuletzt gesendete Wert bleibt zusammen mit seinem Ziel (URL, Host und Port, Topic, Register) gespeichert. Nach einem Neustart wird nur ein anderer Wert gesendet; bei einem anderen Ziel wird der Wert erneut gesendet.",
}
_SEND_RESULT: dict[str, Any] = {
    "title": "Ergebnis",
    "text": 'Der Baustein wartet nie auf die Antwort: das Senden läuft im Hintergrund und sein Ergebnis kommt später. Dann setzt es OK, STATUS und RESPONSE, und die daran angeschlossenen Bausteine rechnen erneut. Vor dem ersten Ergebnis ist OK falsch, STATUS 0 und RESPONSE leer.\n\nEin fehlgeschlagenes Senden (keine Verbindung, Zeitüberschreitung, abgelehnt, ein Wert, der so nicht gesendet werden kann) setzt OK auf falsch und zeigt sich als Bausteinfehler. Der Fehlertext steht auch in RESPONSE als `{"error": "…"}` und im Ereignisprotokoll. Das nächste erfolgreiche Senden löscht den Fehler.',
}
_SEND_SIM: dict[str, Any] = {
    "title": "Simulation, Backtest und Entwicklungsmodus",
    "text": '- Im Backtest und in der Simulation wird nichts gesendet: die Sendungen werden aufgezeichnet, OK bleibt falsch, STATUS ist 0 und RESPONSE ist `{"simulated": true}`.\n- Im Entwicklungsmodus ist der Baustein gesperrt (kein Netzwerk): es wird nichts gesendet und der Baustein zeigt einen Fehler.\n- Bei unvollständigen Einstellungen (keine URL, kein Host, kein Port oder Topic) zeigt der Plan eine Warnung und es wird nichts gesendet.',
}
_SEND_SIM_MQTT: dict[str, Any] = {
    "title": "Simulation, Backtest und Entwicklungsmodus",
    "text": '- Im Backtest und in der Simulation wird nichts gesendet: die Sendungen werden aufgezeichnet, OK bleibt falsch, STATUS ist 0 und RESPONSE ist `{"simulated": true}`.\n- Im Entwicklungsmodus werden nur Topics veröffentlicht, die mit `yaac_test/` beginnen; jedes andere Topic ist gesperrt und der Baustein zeigt einen Fehler.\n- Ohne Topic zeigt der Plan eine Warnung und es wird nichts gesendet.',
}
_SEND_INVALID = "Ein ungültiges IN (noch kein Wert, Quelle nicht verfügbar) oder ein unverbundenes IN sendet nichts; das letzte Ergebnis bleibt an den Ausgängen. Ein Wert, der so nicht gesendet werden kann, ist ein fehlgeschlagenes Senden mit Bausteinfehler, z. B. eine leere Liste, eine Liste mit mehr als 64 Einträgen oder Text, der für die gewählte `encoding` kein gültiges Base64 oder Hex ist. Ein ungültiges TRIG gilt als falsch."
_SEND_START = "Der zuletzt gesendete Wert bleibt mit seinem Ziel gespeichert. Nach einem Neustart (und bei `mode` = `change`) wird der Wert von IN nur gesendet, wenn er sich vom gespeicherten unterscheidet; die Ausgänge OK, STATUS und RESPONSE beginnen leer (falsch, 0, leer) bis zum nächsten Ergebnis."


def _sequence(v1: str, v2: str, sent1: str, sent2: str, intro: str) -> list[dict[str, Any]]:
    """Beispieltabelle eines Senders: was jedes Ereignis sendet."""
    return [
        {
            "text": intro,
            "table": {
                "head": ["Ereignis", "Gesendet"],
                "rows": [
                    ["Planstart, IN ungültig oder nicht verbunden", "nichts"],
                    [f"IN wird {v1}", sent1],
                    ["IN wird mit demselben Wert erneut berechnet", "nichts"],
                    ["Steigende Flanke von TRIG", f"{sent1} erneut (auch unverändert)"],
                    [f"IN wird {v2}", sent2],
                    [
                        "IN ändert sich bei `mode` = `trigger`",
                        "nichts (nur eine steigende Flanke von TRIG sendet)",
                    ],
                ],
            },
        }
    ]


_PAYLOAD_HEAD = ["IN", "`encoding`, `split_list`", "Gesendet"]


def _payload_table(unit: str, plural: str) -> dict[str, Any]:
    return {
        "head": _PAYLOAD_HEAD,
        "rows": [
            ["Text `hello`", "`text`", f"1 {unit} mit den UTF-8-Bytes von `hello`"],
            ["Text `68656c6c6f`", "`hex`", f"1 {unit} mit den 5 Bytes von `hello`"],
            ["Text `aGVsbG8=`", "`base64`", f"1 {unit} mit den 5 Bytes von `hello`"],
            ['Dict `{"a": 1}`', "beliebig", f'1 {unit} `{{"a":1}}` (kompaktes JSON)'],
            ["Zahl `5`", "beliebig", f"1 {unit} `5`"],
            ['Liste `["a", "b"]`', "`split_list` ein", f"2 {plural}: `a` und `b`"],
            ['Liste `["a", "b"]`', "`split_list` aus", f'1 {unit} `["a","b"]`'],
            ["Text `xyz`", "`hex`", "fehlgeschlagenes Senden, Fehler `not hex: 'xyz'`"],
        ],
    }


# ---- gemeinsam für die Empfänger (NET_MQTT_IN, NET_UDP_IN, NET_SSE, NET_WEBHOOK) ---------------------

_IN_RECEIVE: dict[str, Any] = {
    "title": "Nachrichten und Ereignisse",
    "text": "- Jede Nachricht, die die Filter passiert, ist ein Ereignis an OUT: die daran angeschlossenen Bausteine rechnen erneut, auch wenn die Nachricht der vorigen gleicht.\n- OUT ist bis zur ersten Nachricht ungültig. Solange der Plan gestoppt oder das Blatt ausgeschaltet ist, wird nichts empfangen.\n- Der Baustein lauscht auch im Entwicklungsmodus, er empfängt nur.\n- Ein Problem des Listeners (Port belegt, MQTT-Integration nicht eingerichtet, …) zeigt sich als Bausteinfehler.\n- Nachrichten, die auf den Empfangsmodus warten, liegen nur im Baustein: ein Planstopp oder ein ausgeschaltetes Blatt verwirft sie.",
}
_IN_FILTERS: dict[str, Any] = {
    "title": "Filter und DROPPED",
    "text": "Jede Nachricht wird vor dem Einreihen geprüft, in dieser Reihenfolge. Eine Nachricht, die eine Prüfung nicht besteht, wird verworfen und an DROPPED gezählt (seit dem Start). DROPPED wird höchstens einmal pro Sekunde aktualisiert, damit eine Flut abgewiesener Nachrichten den Plan nicht dauernd rechnen lässt. Die Nachrichten, die der Empfangsmodus verwirft (`first`, `last_pending`, eine volle Warteschlange), zählt DROPPED nicht.",
    "table": {
        "head": ["Prüfung", "Verworfen, wenn", "Einstellung"],
        "rows": [
            [
                "Absender (nur NET_UDP_IN)",
                "der Absender nicht in der Erlaubnisliste steht",
                "`allow`",
            ],
            ["Größe", "die Nutzlast größer als die Grenze ist", "`max_bytes`"],
            [
                "Rate",
                "mehr Nachrichten als erlaubt innerhalb einer Sekunde (gleitendes Fenster)",
                "`rate_per_s`",
            ],
            [
                "Dekodierung",
                "die Nutzlast sich nicht dekodieren lässt (`json`: kein gültiges JSON)",
                "`decode`",
            ],
        ],
    },
}
_IN_MODES: dict[str, Any] = {
    "title": "Empfangsmodi",
    "text": "`mode` legt fest, was mit Nachrichten passiert, die gleichzeitig (in einer Lieferung) oder während der Belegtzeit des Bausteins ankommen, wie bei einem Nachrichtenkanal-Eingang. Der Baustein ist nach jeder gelieferten Nachricht `gap_s` Sekunden belegt (nur in den Modi `pipeline`, `first` und `last_pending`). Bei `gap_s` = 0 ist er nur für Nachrichten belegt, die im selben Moment ankommen.\n\nIn den Modi `fifo` und `pipeline` warten höchstens `max_queue` Nachrichten. Ist die Warteschlange voll, fällt die älteste Nachricht weg und der Baustein zeigt den Fehler `queue full (max_queue N): oldest messages dropped`, bis die Warteschlange wieder leer ist. Die nächste wartende Nachricht wird in einer eigenen Berechnung geliefert, sobald der Baustein wieder frei ist.",
}
_IN_TIMING: list[dict[str, Any]] = [
    {
        "title": "`gap_s` = 5: Nachrichten a, b, c kommen bei 0, 1 und 2 s, d bei 7 s; eine Lieferung ist ein Ereignis an OUT",
        "unit": "s",
        "signals": [
            {"name": "message", "wave": "11100001000000000"},
            {"name": "latest, fifo", "wave": "11100001000000000"},
            {"name": "first", "wave": "10000001000000000"},
            {"name": "last_pending", "wave": "10000100001000000"},
            {"name": "pipeline", "wave": "10000100001000010"},
        ],
    }
]
_IN_EXAMPLE: list[dict[str, Any]] = [
    {
        "title": "Drei Nachrichten gleichzeitig",
        "text": "Die Nachrichten a, b und c kommen in einer Lieferung, `gap_s` = 5 (wo verwendet). Die Tabelle zeigt, was OUT liefert:",
        "table": {
            "head": ["`mode`", "OUT liefert"],
            "rows": [
                ["`latest`", "c (von mehreren gleichzeitig kommt nur die letzte an)"],
                ["`fifo`", "a, b, c, jede in einer eigenen Berechnung, sofort"],
                ["`pipeline`", "a bei 0 s, b bei 5 s, c bei 10 s"],
                ["`first`", "a (b und c werden verworfen)"],
                ["`last_pending`", "a bei 0 s, c bei 5 s (b wird verworfen)"],
            ],
        },
    },
    {
        "title": "Nachrichten nacheinander",
        "text": "Nachricht a kommt bei 0 s, b bei 1 s, c bei 2 s, d bei 7 s, `gap_s` = 5 (wo verwendet):",
        "table": {
            "head": ["`mode`", "OUT liefert"],
            "rows": [
                ["`latest`", "a bei 0 s, b bei 1 s, c bei 2 s, d bei 7 s"],
                ["`fifo`", "a bei 0 s, b bei 1 s, c bei 2 s, d bei 7 s"],
                [
                    "`pipeline`",
                    "a bei 0 s, b bei 5 s, c bei 10 s, d bei 15 s (jede Nachricht wartet, bis sie an der Reihe ist)",
                ],
                [
                    "`first`",
                    "a bei 0 s, d bei 7 s (b und c kommen während der Belegtzeit und werden verworfen)",
                ],
                [
                    "`last_pending`",
                    "a bei 0 s, c bei 5 s, d bei 10 s (c ersetzt b während des Wartens)",
                ],
            ],
        },
    },
]

_NOTE_MODE = "- `latest`: nur die neueste Nachricht zählt; von mehreren gleichzeitig kommt nur die letzte an (Standard).\n- `fifo`: jede Nachricht in Ankunftsreihenfolge, jede in einer eigenen Berechnung, keine geht verloren (bis `max_queue`).\n- `pipeline`: wie `fifo`, aber die nächste Nachricht wird erst `gap_s` Sekunden nach der vorigen geliefert; die übrigen warten.\n- `first`: die erste Nachricht wird behalten, alle weiteren innerhalb von `gap_s` werden verworfen.\n- `last_pending`: während der Belegtzeit (`gap_s`) wird nur die neueste wartende Nachricht behalten und geliefert, sobald der Baustein frei ist."
_NOTE_GAP = "Belegtzeit in Sekunden nach jeder gelieferten Nachricht (`pipeline`, `first`, `last_pending`; bei `latest` und `fifo` ohne Wirkung). 0 = belegt nur für Nachrichten, die im selben Moment ankommen."
_NOTE_QUEUE = "Höchstzahl wartender Nachrichten (`fifo`, `pipeline`, 1–1000). Ist die Warteschlange voll, fällt die älteste Nachricht weg und der Baustein zeigt einen Fehler, bis sie wieder leer ist."
_NOTE_DECODE = "- `auto`: JSON, wenn die Nutzlast sich lesen lässt, sonst Text.\n- `text`: immer Text (UTF-8).\n- `json`: nur JSON, alles andere wird verworfen.\n- `hex`: die Bytes als Hex-Ziffern."
_NOTE_DECODE_SSE = "- `auto`: JSON, wenn die Daten sich lesen lassen, sonst Text.\n- `text`: immer Text.\n- `json`: nur JSON, alles andere wird verworfen."


def _decode_example(three: bool) -> dict[str, Any]:
    rows = [
        ['`{"p":1}`', 'Dict `{"p": 1}`', 'Text `{"p":1}`', 'Dict `{"p": 1}`', "`7b2270223a317d`"],
        ["`21.5`", "Zahl 21,5", "Text `21.5`", "Zahl 21,5", "`32312e35`"],
        [
            "`hello`",
            "Text `hello`",
            "Text `hello`",
            "verworfen (nicht dekodierbar)",
            "`68656c6c6f`",
        ],
    ]
    if three:
        return {
            "title": "Dekodierung",
            "text": "Was OUT für eine Nutzlast zeigt, abhängig von `decode`:",
            "table": {
                "head": ["Nutzlast", "`auto`", "`text`", "`json`"],
                "rows": [r[:4] for r in rows],
            },
        }
    return {
        "title": "Dekodierung",
        "text": "Was OUT für eine Nutzlast zeigt, abhängig von `decode`:",
        "table": {"head": ["Nutzlast", "`auto`", "`text`", "`json`", "`hex`"], "rows": rows},
    }


_IN_SIM = "In einer Simulation oder einem Backtest wird nichts empfangen: Handwerte, Signale und Szenarien sind die Nachrichten. Ein so eingespeister Wert ist die Nachricht selbst (OUT); die übrigen Ausgänge haben dann ihre Standardwerte."

# ---- gemeinsam für die Abfrager (NET_HTTP_POLL, NET_MODBUS_READ) --------------------------------------


def _poll_when(low: int, default: int, what: str) -> dict[str, Any]:
    return {
        "title": "Wann der Baustein abfragt",
        "text": f"- {what} beginnt beim Planstart, alle `interval_s` Sekunden (mindestens {low}, Standard {default}) und bei einer steigenden Flanke von TRIG. Ein TRIG, das beim Planstart schon wahr ist, fragt nicht noch einmal ab.\n- Immer nur ein Vorgang: ein Intervall, das in einen laufenden Vorgang fällt, wird übersprungen; eine steigende Flanke von TRIG während eines Vorgangs startet gleich danach einen weiteren.\n- TRIG startet das Intervall nicht neu: die regelmäßigen Abfragen laufen nach ihrem Zeitplan weiter.\n- Solange der Plan gestoppt oder das Blatt ausgeschaltet ist, wird nichts abgefragt. Eine Änderung der Einstellungen des Bausteins startet den Abfrager neu.\n- `emit` legt fest, wann eine Abfrage ein Ereignis ist: `change` = nur wenn sich ein Wert ändert (Standard), `every` = jede erfolgreiche Abfrage, die angeschlossenen Bausteine rechnen also auch dann erneut, wenn sich nichts geändert hat.",
    }


_MB_EXCEPTIONS: dict[str, Any] = {
    "title": "Statuscodes",
    "text": "STATUS ist der Modbus-Exception-Code des Geräts, 0 bedeutet keiner. Ein Fehler ohne Antwort des Geräts (keine Verbindung, Zeitüberschreitung) lässt STATUS auf 0 und zeigt sich als Bausteinfehler.",
    "table": {
        "head": ["Code", "Bedeutung"],
        "rows": [
            ["1", "unzulässige Funktion (das Gerät kennt den Funktionscode nicht)"],
            [
                "2",
                "unzulässige Datenadresse (Register existiert nicht, `address`, `table` und `count` prüfen)",
            ],
            ["3", "unzulässiger Datenwert"],
            ["4", "Gerätefehler"],
            ["5", "Bestätigung (acknowledge)"],
            ["6", "Gerät beschäftigt"],
            ["8", "Speicher-Paritätsfehler"],
            ["10", "Gateway-Pfad nicht verfügbar"],
            ["11", "Zielgerät hinter dem Gateway antwortet nicht (RS485-Gerät antwortet nicht)"],
        ],
    },
}
_MB_ADDRESS: dict[str, Any] = {
    "title": "Adressierung",
    "text": "`address` zählt ab 0. Viele Anleitungen zählen ab 1 und stellen die Tabellennummer voran (4xxxx = holding, 3xxxx = input, 1xxxx = discrete, 0xxxx = coil): dann ist Holding 40001 die Adresse 0, 40002 die Adresse 1. Andere Anleitungen nennen die reine Registernummer, dann ist sie selbst die Adresse. Sieht der Wert falsch aus, die Adresse um eins kleiner oder größer versuchen.",
    "table": {
        "head": ["Anleitung sagt", "`table`", "`address`"],
        "rows": [
            ["Holding-Register 40001", "`holding`", "0"],
            ["Holding-Register 40002", "`holding`", "1"],
            ["Input-Register 30775 (reine Registernummer)", "`input`", "30775"],
            ["Input-Register 30775 (ab 1 gezählt mit Tabellennummer 3xxxx)", "`input`", "774"],
        ],
    },
}
_MB_SHARED = "Bausteine, die denselben Host und Port lesen oder schreiben, teilen sich eine Verbindung. Die Anfragen werden nacheinander gesendet, weil viele Geräte und Gateways nur eine oder zwei Verbindungen erlauben. Eine verlorene Verbindung wird mit der nächsten Anfrage neu aufgebaut; nach einer abgelehnten Verbindung wartet der nächste Versuch 1 s, verdoppelt bis 60 s (Anfragen dazwischen schlagen sofort fehl)."
_MB_NOTE_WORD = "- `big`: das obere Wort ist das erste Register (AB CD), die übliche Reihenfolge.\n- `little`: das untere Wort ist das erste Register (CD AB, „Word Swap“).\n\nLiest sich eine Leistung von 1500 W als 98 304 000, die Reihenfolge umstellen."

DOCS: dict[str, dict[str, Any]] = {
    # ------------------------------------------------------------------------------ Sender --
    "NET_HTTP": {
        "description": "Sendet eine HTTP-Anfrage an eine URL, sobald sich IN ändert oder TRIG steigt, z. B. um ein Gerät mit REST-Schnittstelle zu schalten, den Webhook eines anderen Systems aufzurufen oder einen Wert an einen Dienst zu senden. Die Antwort kommt asynchron als OK, STATUS und RESPONSE zurück.",
        "function": [
            {
                "title": "Anfrage",
                "text": "Die Methode wird mit `method` gewählt (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`). Bei `GET` wird IN zur Query: ein Dict ergibt einen Parameter je Schlüssel, die Werte werden als Text gesendet (Listen und Dicts als kompaktes JSON), Schlüssel mit ungültigem Wert entfallen; jedes andere IN ergibt keine Query. Bei jeder anderen Methode ist IN der Inhalt (Body):\n\n- ein Dict oder eine Liste als JSON (`Content-Type: application/json`),\n- Text als reiner Text (`text/plain; charset=utf-8`),\n- eine Zahl oder ein Bool als JSON,\n- ein leeres Dict `{}` sendet keinen Body.\n\nEin in `headers` gesetzter `Content-Type` bleibt erhalten.",
                "table": {
                    "head": ["IN", "`GET`", "`POST`, `PUT`, `PATCH`, `DELETE`"],
                    "rows": [
                        [
                            'Dict `{"a": 1, "b": [1, 2]}`',
                            "Query `a=1&b=[1,2]`",
                            'Body `{"a":1,"b":[1,2]}` als JSON',
                        ],
                        ["Text `on`", "keine Query", "Body `on` als reiner Text"],
                        ["Zahl `5`", "keine Query", "Body `5`"],
                        ["leeres Dict `{}`", "keine Query", "kein Body"],
                    ],
                },
            },
            {
                "title": "Antwort",
                "text": "- STATUS ist der HTTP-Statuscode, 0 wenn es keine Antwort gab.\n- OK ist wahr bei einem Status 2xx.\n- RESPONSE ist der Body der Antwort: JSON als Daten, wenn er sich lesen lässt, sonst Text; eine leere Antwort ergibt ein leeres Dict.\n- Jeder andere Status (und eine Zeitüberschreitung nach `timeout_s`) setzt OK auf falsch und zeigt sich als Bausteinfehler, z. B. `HTTP 404 Not Found`; RESPONSE enthält dann den Body der Antwort, bei einer Zeitüberschreitung den Fehlertext.",
            },
            {
                "title": "Zugangsdaten",
                "text": "Werte von `headers`, deren Name auth, token, key, secret, password, cookie oder session enthält, Benutzer und Passwort in der URL sowie Query-Werte mit Namen wie key, token, appid oder code sind in der Diagnose verborgen. Das Ereignisprotokoll zeigt die URL ohne Query.",
            },
            _SEND_WHEN,
            _SEND_RESULT,
            _SEND_SIM,
        ],
        "example": _sequence(
            '`{"on": true}`',
            '`{"on": false}`',
            '`POST` mit Body `{"on":true}`',
            '`POST` mit Body `{"on":false}`',
            "`method` = `POST`, `mode` = `change`. Antwortet der Server mit 200, ist OK wahr und STATUS 200; bei 500 ist OK falsch, STATUS 500 und der Fehler `HTTP 500 Internal Server Error`.",
        ),
        "invalid": _SEND_INVALID,
        "start": _SEND_START,
        "see": ["NET_HTTP_POLL", "NET_WEBHOOK", "NET_MQTT", "NET_WS"],
    },
    "NET_UDP": {
        "description": "Sendet IN als UDP-Datagramm an einen Host und Port, z. B. an ein Gerät, das mit kurzen Textbefehlen gesteuert wird, oder an ein Log- oder Sensor-Gateway. UDP hat keine Verbindung: der Baustein sieht nicht, ob das Datagramm ankommt, es sei denn, das Gerät antwortet und eine Wartezeit auf die Antwort ist eingestellt.",
        "function": [
            {
                "title": "Nutzlast",
                "text": "Text wird als UTF-8 gesendet; bei `encoding` = `base64` oder `hex` wird er zuerst zu Bytes dekodiert, so lassen sich Binärdaten senden. Ein Dict, eine Zahl, ein Bool oder eine Liste wird immer als kompaktes JSON gesendet (`encoding` gilt dafür nicht). Eine Liste wird bei eingeschaltetem `split_list` zu einem Datagramm je Eintrag, höchstens 64 Einträge; bei ausgeschaltetem `split_list` ist die Liste ein JSON-Datagramm.",
                "table": _payload_table("Datagramm", "Datagramme"),
            },
            {
                "title": "Antwort",
                "text": "STATUS ist die Zahl der gesendeten Datagramme, 0 wenn das Senden fehlschlug. Ohne Wartezeit auf eine Antwort (`wait_reply_s` = 0) wartet der Baustein nicht und RESPONSE bleibt leer. Bei `wait_reply_s` größer 0 wartet der Baustein so lange auf eine Antwort: RESPONSE ist die erste Antwort (JSON als Daten, sonst Text). Kommt keine Antwort rechtzeitig, gilt das Senden als fehlgeschlagen (OK falsch, Fehler `no reply within … s`, STATUS weiterhin die Zahl der gesendeten Datagramme).",
            },
            _SEND_WHEN,
            _SEND_RESULT,
            _SEND_SIM,
        ],
        "example": _sequence(
            "`on`",
            "`off`",
            "1 Datagramm `on`",
            "1 Datagramm `off`",
            "`encoding` = `text`, `mode` = `change`; jedes Senden ergibt STATUS 1:",
        ),
        "invalid": _SEND_INVALID,
        "start": _SEND_START,
        "see": ["NET_UDP_IN", "NET_TCP", "NET_MQTT"],
    },
    "NET_MQTT": {
        "description": "Veröffentlicht IN an einem MQTT-Topic über die MQTT-Integration von Home Assistant, die eingerichtet sein muss (sonst zeigt der Baustein einen Fehler). Damit lassen sich Geräte und Dienste ansprechen, die auf einem Topic lauschen, ohne eine zusätzliche Entität dazwischen.",
        "function": [
            {
                "title": "Nutzlast",
                "text": "Text wird unverändert veröffentlicht, alles andere als kompaktes JSON. `qos` ist die Dienstgüte (0, 1 oder 2) und `retain` lässt den Broker die Nachricht für neue Abonnenten behalten. Das Topic darf keine Platzhalter enthalten (`+`, `#`), das wird in den Einstellungen als Fehler gemeldet.",
                "table": {
                    "head": ["IN", "Nutzlast"],
                    "rows": [
                        ["Text `on`", "`on` (ohne Anführungszeichen)"],
                        ["Zahl `21.5`", "`21.5`"],
                        ["Bool wahr", "`true`"],
                        ['Dict `{"t": 1}`', '`{"t":1}`'],
                    ],
                },
            },
            {
                "title": "Ergebnis",
                "text": "STATUS ist 1 nach einer Veröffentlichung und 0, wenn sie fehlschlug. RESPONSE ist leer oder der Fehlertext eines fehlgeschlagenen Sendens.",
            },
            _SEND_WHEN,
            _SEND_RESULT,
            _SEND_SIM_MQTT,
        ],
        "example": _sequence(
            "`on`",
            "`off`",
            "`on` am Topic veröffentlichen",
            "`off` am Topic veröffentlichen",
            "`topic` = `home/lamp/set`, `mode` = `change`:",
        ),
        "invalid": _SEND_INVALID,
        "start": _SEND_START,
        "see": ["NET_MQTT_IN", "NET_HTTP", "NET_UDP"],
    },
    "NET_WS": {
        "description": "Hält, solange der Plan läuft, eine WebSocket-Verbindung zu einer URL und sendet IN darüber. Nachrichten, die der Server schickt, kommen als RESPONSE an, auch ohne ein Senden des Bausteins.",
        "function": [
            {
                "title": "Verbindung",
                "text": "- Der Baustein verbindet sich beim Planstart und baut die Verbindung nach einem Verlust mit wachsender Pause neu auf (1 s, verdoppelt bis 60 s). Eine verlorene Verbindung setzt OK auf falsch und zeigt sich als Bausteinfehler.\n- Ein Wert, der gesendet wird, während die Verbindung unterbrochen ist, wartet auf sie; ein neuerer Wert ersetzt einen noch wartenden. Schlägt der Verbindungsversuch fehl, schlägt das wartende Senden mit fehl.\n- `timeout_s` begrenzt Verbinden und Senden. `headers` werden mit der Verbindung gesendet und sind in der Diagnose verborgen.\n- RESPONSE ist die zuletzt empfangene Nachricht (JSON als Daten, sonst Text). Textnachrichten und Binärnachrichten (als UTF-8-Text gelesen) zählen beide.",
            },
            {
                "title": "Nutzlast",
                "text": "Text wird als Textnachricht gesendet; bei `encoding` = `base64` oder `hex` wird er dekodiert und als Binärnachricht gesendet. Ein Dict, eine Zahl, ein Bool oder eine Liste wird immer als kompakte JSON-Textnachricht gesendet. Eine Liste wird bei eingeschaltetem `split_list` zu einer Nachricht je Eintrag, höchstens 64 Einträge. STATUS ist die Zahl der gesendeten Nachrichten, 0 wenn das Senden fehlschlug.",
                "table": _payload_table("Nachricht", "Nachrichten"),
            },
            _SEND_WHEN,
            _SEND_RESULT,
            _SEND_SIM,
        ],
        "example": _sequence(
            '`{"cmd": "on"}`',
            '`{"cmd": "off"}`',
            '1 Textnachricht `{"cmd":"on"}`',
            '1 Textnachricht `{"cmd":"off"}`',
            "`url` = `ws://host/socket`, `mode` = `change`; STATUS ist nach jedem Senden 1:",
        ),
        "invalid": _SEND_INVALID,
        "start": _SEND_START,
        "see": ["NET_TCP", "NET_HTTP", "NET_SSE"],
    },
    "NET_TCP": {
        "description": "Hält, solange der Plan läuft, eine TCP-Verbindung zu Host und Port und sendet IN darüber, z. B. an ein Gerät mit Textprotokoll. Was das Gerät zurücksendet, kommt als RESPONSE an.",
        "function": [
            {
                "title": "Verbindung",
                "text": "- Der Baustein verbindet sich beim Planstart und baut die Verbindung nach einem Verlust mit wachsender Pause neu auf (1 s, verdoppelt bis 60 s). Eine verlorene Verbindung setzt OK auf falsch und zeigt sich als Bausteinfehler.\n- Ein Wert, der gesendet wird, während die Verbindung unterbrochen ist, wartet auf sie; ein neuerer Wert ersetzt einen noch wartenden. Schlägt der Verbindungsversuch fehl, schlägt das wartende Senden mit fehl.\n- `timeout_s` begrenzt Verbinden und Senden.\n- Bei eingeschaltetem `newline` folgt jeder Nachricht ein Zeilenumbruch und Antworten werden als Zeilen gelesen (der Zeilenumbruch wird entfernt). Bei ausgeschaltetem `newline` wird nichts angehängt und RESPONSE ist der zuletzt empfangene Byteblock: er kann einen Teil einer Antwort oder mehrere enthalten.\n- RESPONSE ist die zuletzt empfangene Zeile (oder der Block; JSON als Daten, sonst Text), auch wenn sie ohne ein Senden eintrifft.",
            },
            {
                "title": "Nutzlast",
                "text": "Text wird als UTF-8 gesendet; bei `encoding` = `base64` oder `hex` wird er zuerst zu Bytes dekodiert. Ein Dict, eine Zahl, ein Bool oder eine Liste wird immer als kompaktes JSON gesendet. Eine Liste wird bei eingeschaltetem `split_list` zu einer Nachricht je Eintrag, höchstens 64 Einträge. STATUS ist die Zahl der gesendeten Nachrichten, 0 wenn das Senden fehlschlug.",
                "table": _payload_table("Nachricht", "Nachrichten"),
            },
            _SEND_WHEN,
            _SEND_RESULT,
            _SEND_SIM,
        ],
        "example": _sequence(
            "`PWR ON`",
            "`PWR OFF`",
            "1 Nachricht `PWR ON` plus Zeilenumbruch",
            "1 Nachricht `PWR OFF` plus Zeilenumbruch",
            "`newline` ein, `mode` = `change`; STATUS ist nach jedem Senden 1, RESPONSE die letzte Antwortzeile:",
        ),
        "invalid": _SEND_INVALID,
        "start": _SEND_START,
        "see": ["NET_WS", "NET_UDP", "NET_MODBUS_WRITE"],
    },
    "NET_MODBUS_WRITE": {
        "description": "Schreibt IN in ein Holding-Register oder eine Coil eines Modbus-TCP-Geräts, z. B. die Solltemperatur einer Wärmepumpe oder die Leistungsgrenze eines Wechselrichters. IN ist eine Zahl (oder ein Bool für eine Coil); der Baustein wandelt sie entsprechend Datentyp, Skalierung und Wortreihenfolge in Register um.",
        "function": [
            {
                "title": "Von IN zu Registern",
                "text": "Eine Zahl wird zuerst durch `scale` geteilt und auf eine ganze Zahl gerundet (`scale` 0,1 schreibt 21,5 °C als 215). Dann wird sie als `data_type` geschrieben: `uint16`, `int16` ein Register, `uint32`, `int32` zwei Register; `float32` zwei Register ohne Rundung; `bool` schreibt 1 oder 0. Eine Coil bekommt 1 für wahr oder eine Zahl ungleich 0. Die Wortreihenfolge spielt nur bei 32-Bit-Typen eine Rolle. Ein Wert, der nicht in den Bereich des Typs passt, wird nicht geschrieben und zeigt sich als Bausteinfehler, z. B. `70000 is out of range for uint16 (0..65535)`.",
                "table": {
                    "head": ["Einstellungen", "IN", "Geschriebene Register", "Funktion"],
                    "rows": [
                        ["`holding`, `uint16`, `scale` 0,1", "21,5", "215", "6"],
                        ["`holding`, `uint16`", "70000", "nichts, Bausteinfehler", "–"],
                        ["`holding`, `int16`", "−5", "65531", "6"],
                        ["`holding`, `int32`, `big`", "−2", "65535, 65534", "16"],
                        ["`holding`, `uint32`, `big`", "1500", "0, 1500", "16"],
                        ["`holding`, `float32`, `big`", "21,5", "16812, 0", "16"],
                        ["`holding`, `float32`, `little`", "21,5", "0, 16812", "16"],
                        ["`holding`, `uint16`, `write_multiple`, `scale` 0,1", "21,5", "215", "16"],
                        ["`coil`", "wahr oder 3", "1 (ein)", "5"],
                        ["`coil`", "falsch oder 0", "0 (aus)", "5"],
                    ],
                },
            },
            {
                "title": "Funktionscodes",
                "text": "Ein Register wird mit Funktion 6 geschrieben (Coil: 5). Ein 32-Bit-Typ oder `write_multiple` verwendet Funktion 16 (Coil: 15). Manche Geräte kennen nur die Funktionen 15 und 16: dann `write_multiple` einschalten. In der Anleitung des Geräts prüfen, wie oft ein Register geschrieben werden darf: manche Geräte speichern jeden Schreibvorgang im Flash, dann `min_interval_s` verwenden.",
            },
            _MB_ADDRESS,
            {"title": "Verbindung", "text": _MB_SHARED},
            _MB_EXCEPTIONS,
            _SEND_WHEN,
            {
                "title": "Ergebnis",
                "text": "Der Baustein wartet nie auf die Antwort des Geräts: das Schreiben läuft im Hintergrund und sein Ergebnis kommt später. Dann setzt es OK und STATUS (dieser Baustein hat keinen Ausgang RESPONSE). Ein abgelehntes Schreiben (Modbus-Exception), keine Verbindung, eine Zeitüberschreitung nach `timeout_s` oder ein Wert, der sich nicht schreiben lässt, setzt OK auf falsch und zeigt sich als Bausteinfehler. Das nächste erfolgreiche Schreiben löscht den Fehler. Vor dem ersten Ergebnis ist OK falsch und STATUS 0.",
            },
            {
                "title": "Simulation, Backtest und Entwicklungsmodus",
                "text": "- Im Backtest und in der Simulation wird nichts geschrieben: die Schreibvorgänge werden nur aufgezeichnet und OK bleibt falsch.\n- Im Entwicklungsmodus ist der Baustein gesperrt (kein Netzwerk): es wird nichts geschrieben und der Baustein zeigt einen Fehler.\n- Ohne Host zeigt der Plan eine Warnung und es wird nichts geschrieben.",
            },
        ],
        "example": [
            {
                "text": "Die Solltemperatur einer Wärmepumpe ist Holding-Register 40101 (Adresse 100), `int16`, in 0,1 °C: `scale` 0,1. IN kommt von einem Sollwert-Baustein:",
                "table": {
                    "head": ["Ereignis", "Geschrieben"],
                    "rows": [
                        ["Planstart, IN ungültig oder nicht verbunden", "nichts"],
                        ["IN wird 21,5", "Register 100 = 215"],
                        ["IN wird mit 21,5 erneut berechnet", "nichts"],
                        ["Steigende Flanke von TRIG", "Register 100 = 215 erneut"],
                        ["IN wird 22", "Register 100 = 220"],
                        ["IN wird 40000", "nichts (400000 passt nicht in `int16`), Bausteinfehler"],
                    ],
                },
            }
        ],
        "port_notes": {
            "table": "- `holding`: Holding-Register (Funktion 6/16, 4xxxx)\n- `coil`: einzelnes Bit (Funktion 5/15, 0xxxx)",
            "data_type": "- `uint16`: 0…65535, ein Register\n- `int16`: −32768…32767, ein Register\n- `uint32`, `int32`: 32 Bit, zwei Register\n- `float32`: IEEE 754, zwei Register\n- `bool`: 1 oder 0\n\nEin Wert außerhalb des Bereichs wird nicht geschrieben (Bausteinfehler). Bei Coils ohne Wirkung.",
        },
        "invalid": "Ein ungültiges IN (noch kein Wert, Quelle nicht verfügbar) oder ein unverbundenes IN schreibt nichts; das letzte Ergebnis bleibt an den Ausgängen. Ein Text, Dict oder eine Liste ist keine Zahl: das Schreiben schlägt mit einem Bausteinfehler fehl. Ein Wert außerhalb des Bereichs von `data_type` wird nicht geschrieben (Bausteinfehler).",
        "start": "Der zuletzt geschriebene Wert bleibt mit seinem Ziel (Host, Port, Unit, Tabelle, Adresse) gespeichert. Nach einem Neustart wird nur ein anderer Wert geschrieben; bei einem anderen Ziel wird der Wert erneut geschrieben. OK und STATUS beginnen mit falsch und 0 bis zum nächsten Ergebnis.",
        "see": ["NET_MODBUS_READ", "NET_HTTP", "NET_MQTT"],
    },
    # ------------------------------------------------------------------------------ Abfrager --
    "NET_HTTP_POLL": {
        "description": "Fragt eine HTTP(S)-API beim Planstart, in einem festen Intervall und auf Anforderung nach einem Wert, z. B. dem Wetter, dem Strompreis oder dem Status eines Geräts mit Weboberfläche. OUT ist die Antwort oder ein Teil davon, VALUE dasselbe als Zahl.",
        "function": [
            _poll_when(5, 60, "Eine Anfrage"),
            {
                "title": "Anfrage",
                "text": "`method` ist `GET` (Standard) oder `POST`. Ein POST sendet `body`: ein Dict oder eine Liste als JSON, Text als reiner Text, leer = kein Body; bei GET wird der Body nicht verwendet. Die Antwort wird bis 1 MiB (1048576 Bytes) gelesen. `timeout_s` begrenzt eine Abfrage. `headers` werden mit jeder Anfrage gesendet und sind in der Diagnose verborgen, ebenso Zugangsdaten in der URL. Eine Query der `url` darf einen API-Schlüssel enthalten: sie wird in der Diagnose und im Ereignisprotokoll weggelassen.",
            },
            {
                "title": "Antwort, OUT und VALUE",
                "text": "OUT ist die Antwort: JSON als Daten, wenn sie sich lesen lässt, sonst Text. Mit `path` ist OUT nur der Teil des JSON an diesem Pfad. VALUE ist OUT als Zahl: Zahlen, numerischer Text und wahr/falsch (als 1/0); alles andere macht VALUE ungültig. OUT und VALUE sind bis zur ersten Antwort ungültig.\n\nSTATUS ist der HTTP-Statuscode der letzten Abfrage (0 = keine Antwort), OK ist wahr, wenn die letzte Abfrage geklappt hat.",
            },
            {
                "title": "Pfad",
                "text": '`path` benennt den Teil der Antwort: Schlüssel durch Punkte getrennt, Listeneinträge als `[n]` ab 0 gezählt (`[-1]` ist der letzte Eintrag; eine Zahl als Schlüssel funktioniert ebenfalls). Ein Schlüssel mit Punkten oder Leerzeichen steht in Anführungszeichen in Klammern. Leer = die ganze Antwort. Beispielantwort: `{"data": {"items": [{"power": 1500}, {"power": 20}]}, "sensor.temp": {"value": "21.5"}, "on": true}`.',
                "table": {
                    "head": ["`path`", "OUT", "VALUE"],
                    "rows": [
                        ["`data.items[0].power`", "1500", "1500"],
                        ["`data.items[-1].power`", "20", "20"],
                        ["`data.items.0.power`", "1500", "1500"],
                        ['`["sensor.temp"].value`', "Text `21.5`", "21,5"],
                        ["`on`", "wahr", "1"],
                        ["`data.items`", "die Liste aus zwei Dicts", "ungültig"],
                        [
                            "`data.items[5].power`",
                            "Abfrage schlägt fehl: `path: data.items[5] not found`",
                            "behält den letzten Wert",
                        ],
                        ["leer", "die ganze Antwort", "ungültig"],
                    ],
                },
            },
            {
                "title": "Fehlgeschlagene Abfragen",
                "text": "Eine fehlgeschlagene Abfrage setzt OK auf falsch und STATUS, und zeigt sich als Bausteinfehler; OUT und VALUE behalten den letzten guten Wert, oder werden ungültig, wenn `invalid_after_s` (Sekunden, 0 = nie, Standard) ohne gute Abfrage verstrichen ist: der Baustein weckt sich dann selbst, OK bleibt falsch, und die nächste gute Abfrage bringt die Werte zurück. Für einen Wert, der eine Last steuert (z. B. ein Zählerwert), auf einige Intervalle setzen (mindestens `interval_s` + `timeout_s`, sonst warnt der Plan), damit ein ausgefallenes Gerät keinen Phantomwert hinterlässt. In einer Simulation ohne Wirkung. Die nächste gute Abfrage setzt OK auf wahr und löscht den Fehler. Eine Abfrage schlägt fehl bei:\n\n- keiner Antwort, einer Zeitüberschreitung (`timeout`) oder einem Verbindungsfehler,\n- einem HTTP-Status außer 2xx (`HTTP 404 Not Found`),\n- einer Antwort über 1048576 Bytes,\n- einem `path`, der nicht in der Antwort liegt (`path: … not found`),\n- einem Teil, der für einen Datenwert zu groß ist (`… pick a smaller part with path`).",
            },
            {
                "title": "Simulation, Backtest und Entwicklungsmodus",
                "text": "- In einer Simulation oder einem Backtest wird nichts abgefragt: Handwerte, Signale und Szenarien sind OUT (VALUE folgt daraus, OK ist wahr, solange OUT gültig ist, STATUS 0).\n- Im Entwicklungsmodus wird nur per `GET` abgefragt; ein `POST` ist gesperrt (`blocked (dev mode: pollers only GET)`).\n- Ohne URL zeigt der Plan eine Warnung und es wird nichts abgefragt.",
            },
        ],
        "example": [
            {
                "text": "`interval_s` = 60, `emit` = `change`, `path` = `data.items[0].power`; die API antwortet 1500, 1500, dann 1520:",
                "table": {
                    "head": ["Zeit", "Ereignis", "OUT", "OK", "Ereignis an OUT"],
                    "rows": [
                        ["0 s", "Planstart, erste Abfrage", "1500", "wahr", "ja"],
                        ["60 s", "Abfrage, gleiche Antwort", "1500", "wahr", "nein"],
                        ["120 s", "Abfrage, Antwort 1520", "1520", "wahr", "ja"],
                        [
                            "130 s",
                            "steigende Flanke von TRIG: sofort abfragen, gleiche Antwort",
                            "1520",
                            "wahr",
                            "nein (bei `emit` = `every`: ja)",
                        ],
                        [
                            "180 s",
                            "API nicht erreichbar",
                            "1520 (letzter guter Wert)",
                            "falsch",
                            "nein, Bausteinfehler",
                        ],
                    ],
                },
            }
        ],
        "port_notes": {
            "path": 'Schlüssel mit Punkten, Listeneinträge mit `[n]` (ab 0 gezählt, `[-1]` = der letzte), Schlüssel mit Punkten oder Leerzeichen in Anführungszeichen, z. B. `data.items[0].power` oder `["sensor.temp"].value`. Leer = die ganze Antwort. Siehe Pfad.',
        },
        "invalid": "Der Baustein hat keine Werteingänge; ein ungültiges TRIG gilt als falsch. Eine Abfrage mit fehlerhafter Antwort behält die letzten guten Werte (oder macht sie nach `invalid_after_s` ungültig), siehe Fehlgeschlagene Abfragen.",
        "start": "Der Baustein fragt beim Planstart ab (er hat keinen gespeicherten Zustand). OUT und VALUE sind bis zur ersten Antwort ungültig; nach einem Neustart sind sie bis zur ersten Abfrage wieder ungültig.",
        "see": ["NET_HTTP", "NET_WEBHOOK", "NET_SSE", "NET_MODBUS_READ"],
    },
    "NET_MODBUS_READ": {
        "description": "Liest Werte eines Modbus-TCP-Geräts: einer Wärmepumpe, eines Wechselrichters, eines Energiezählers, einer Batterie, einer Wallbox oder eines RS485-Gateways. Die Register stehen in der Anleitung des Geräts, z. B. ein Wechselrichter mit der AC-Leistung als `int32` in einem Input-Register oder eine Wärmepumpe mit der Vorlauftemperatur als `int16` in einem Holding-Register in 0,1 °C.",
        "function": [
            _poll_when(1, 10, "Ein Lesevorgang"),
            _MB_ADDRESS,
            {
                "title": "Von Registern zu Werten",
                "text": "Register haben 16 Bit. Ein 32-Bit-Typ (`uint32`, `int32`, `float32`) belegt zwei Register pro Wert, `count` Werte lesen also 2 × `count` Register (höchstens 125 Register pro Lesevorgang, Adresse und Anzahl müssen unter Register 65536 bleiben). Der Wert wird dann als Rohwert × `scale` + `offset` berechnet; angezeigt wird ein Ergebnis ohne Gleitkomma-Rauschen (0,1 × 215 ist 21,5). Ein `float32` wird zuerst auf seine 7 signifikanten Stellen gerundet; NaN oder unendlich macht den Wert ungültig.\n\nOUT ist der erste Wert als Zahl, DATA alle `count` Werte als Liste. Bits einer Coil oder eines Discrete Inputs und die Register von `data_type` `bool` sind in DATA falsch/wahr und in OUT 0/1; `scale` und `offset` gelten dafür nicht. `data_type` und `word_order` gelten nicht für Coils und Discrete Inputs.",
                "table": {
                    "head": ["Einstellungen", "Gelesene Register", "OUT", "DATA"],
                    "rows": [
                        ["`int16`, `scale` 0,1", "215", "21,5", "[21,5]"],
                        ["`uint16`", "65535", "65535", "[65535]"],
                        ["`int16`", "65535", "−1", "[−1]"],
                        ["`int32`, `big`", "0, 1500", "1500", "[1500]"],
                        ["`int32`, `big`", "1500, 0", "98304000", "[98304000]"],
                        ["`int32`, `little`", "1500, 0", "1500", "[1500]"],
                        [
                            "`int32`, `big`, `count` 2",
                            "0, 1500, 65535, 65534",
                            "1500",
                            "[1500, −2]",
                        ],
                        ["`float32`, `big`", "16812, 0 (0x41AC, 0x0000)", "21,5", "[21,5]"],
                        [
                            "`uint16`, `scale` 0,1, `offset` −273,15 (Kelvin)",
                            "2931",
                            "19,95",
                            "[19,95]",
                        ],
                        ["`int16`, `scale` 0,1, `count` 2", "215, 224", "21,5", "[21,5, 22,4]"],
                        ["`bool`, `count` 2", "0, 7", "0", "[falsch, wahr]"],
                        ["`coil`, `count` 2", "Bits 1, 0", "1", "[wahr, falsch]"],
                    ],
                },
            },
            {
                "title": "Fehlgeschlagene Lesevorgänge",
                "text": "Ein fehlgeschlagener Lesevorgang (keine Verbindung, Zeitüberschreitung nach `timeout_s`, eine Modbus-Exception wie `Modbus exception 2: illegal data address`, eine Antwort mit falscher Anzahl Werte) setzt OK auf falsch und STATUS auf den Exception-Code und zeigt sich als Bausteinfehler; OUT und DATA behalten den letzten guten Wert, oder werden ungültig, wenn `invalid_after_s` (Sekunden, 0 = nie, Standard) ohne gutes Lesen verstrichen ist; das nächste gute Lesen bringt sie zurück (mindestens `interval_s` + `timeout_s` einstellen, sonst warnt der Plan; in einer Simulation ohne Wirkung). Die Verbindung wird beim nächsten Lesen neu aufgebaut. OUT und DATA sind bis zum ersten erfolgreichen Lesen ungültig.",
            },
            _MB_EXCEPTIONS,
            {"title": "Verbindung", "text": _MB_SHARED},
            {
                "title": "Simulation, Backtest und Entwicklungsmodus",
                "text": "- In einer Simulation oder einem Backtest wird nichts gelesen: Handwerte, Signale und Szenarien sind OUT (eine Liste ergibt OUT = erster Eintrag und DATA = die Liste; OK ist wahr, solange OUT gültig ist, STATUS 0).\n- Der Baustein liest auch im Entwicklungsmodus.\n- Ohne Host zeigt der Plan eine Warnung und es wird nichts gelesen.",
            },
        ],
        "example": [
            {
                "text": "Ein Wechselrichter zeigt die AC-Leistung als `int32` im Input-Register 30775, `interval_s` = 10, `emit` = `change`. Das Gerät sendet das obere Wort zuerst (`word_order` = `big`):",
                "table": {
                    "head": ["Zeit", "Ereignis", "Register", "OUT", "OK", "Ereignis"],
                    "rows": [
                        ["0 s", "Planstart, erstes Lesen", "0, 1500", "1500", "wahr", "ja"],
                        ["10 s", "Lesen, gleicher Wert", "0, 1500", "1500", "wahr", "nein"],
                        ["20 s", "Lesen", "0, 1620", "1620", "wahr", "ja"],
                        [
                            "30 s",
                            "Gerät nicht erreichbar",
                            "–",
                            "1620 (letzter guter Wert)",
                            "falsch",
                            "nein, Bausteinfehler",
                        ],
                    ],
                },
            }
        ],
        "port_notes": {
            "table": "- `holding`: Holding-Register (lesen/schreiben, Funktion 3, 4xxxx)\n- `input`: Input-Register (nur lesen, Funktion 4, 3xxxx)\n- `coil`: Coils (einzelne Bits, lesen/schreiben, Funktion 1, 0xxxx)\n- `discrete`: Discrete Inputs (einzelne Bits, nur lesen, Funktion 2, 1xxxx)",
            "data_type": "- `uint16`: 0…65535, ein Register\n- `int16`: −32768…32767, ein Register\n- `uint32`, `int32`: 32 Bit, zwei Register\n- `float32`: IEEE 754, zwei Register\n- `bool`: Register ungleich 0\n\nBei Coils und Discrete Inputs ohne Wirkung.",
            "word_order": _MB_NOTE_WORD,
        },
        "invalid": "Der Baustein hat keine Werteingänge; ein ungültiges TRIG gilt als falsch. Ein fehlgeschlagenes Lesen behält die letzten guten Werte (oder macht sie nach `invalid_after_s` ungültig), siehe Fehlgeschlagene Lesevorgänge.",
        "start": "Der Baustein liest beim Planstart (er hat keinen gespeicherten Zustand). OUT und DATA sind bis zum ersten erfolgreichen Lesen ungültig; nach einem Neustart sind sie bis zum ersten Lesen wieder ungültig.",
        "see": ["NET_MODBUS_WRITE", "NET_HTTP_POLL", "NET_UDP_IN"],
    },
    # ---------------------------------------------------------------------------- Empfänger --
    "NET_MQTT_IN": {
        "description": "Empfängt die Nachrichten eines MQTT-Topics über die MQTT-Integration von Home Assistant, die eingerichtet sein muss (sonst zeigt der Baustein einen Fehler). Das Topic darf die Platzhalter `+` und `#` enthalten; TOPIC sagt dann, auf welchem Topic die Nachricht kam.",
        "function": [
            {
                "title": "Topic",
                "text": "- `+` ersetzt genau eine Ebene, `#` alle Ebenen darunter und nur als letzte Ebene, z. B. `home/+/temp` oder `home/#`. Andere Verwendungen der Platzhalter werden in den Einstellungen als Fehler gemeldet.\n- `qos` ist die Dienstgüte des Abonnements (0, 1 oder 2).\n- Bei eingeschaltetem `retained` werden die gespeicherten Nachrichten geliefert, die der Broker beim Abonnieren schickt, bei ausgeschaltetem `retained` werden sie ignoriert. RETAIN ist für eine solche Nachricht wahr.\n- TOPIC ist das tatsächliche Topic der Nachricht (bei Platzhaltern das konkrete).",
            },
            _IN_RECEIVE,
            _IN_FILTERS,
            _IN_MODES,
            {
                "title": "Simulation und Backtest",
                "text": _IN_SIM + " TOPIC ist dann die Einstellung `topic` und RETAIN falsch.",
            },
        ],
        "timing": _IN_TIMING,
        "example": [
            {
                "title": "Nachrichten und Ausgänge",
                "text": "`topic` = `home/+/temp`, `decode` = `auto`, `mode` = `latest`:",
                "table": {
                    "head": ["Nachricht auf Topic", "OUT", "TOPIC", "RETAIN"],
                    "rows": [
                        ["`home/kitchen/temp`: `20`", "20", "`home/kitchen/temp`", "falsch"],
                        [
                            '`home/bath/temp`: `{"t": 21}`',
                            'Dict `{"t": 21}`',
                            "`home/bath/temp`",
                            "falsch",
                        ],
                        [
                            "`home/bath/temp`: `warm` (der Broker schickt sie gespeichert)",
                            "Text `warm`",
                            "`home/bath/temp`",
                            "wahr",
                        ],
                    ],
                },
            },
            _decode_example(False),
            *_IN_EXAMPLE,
        ],
        "port_notes": {
            "mode": _NOTE_MODE,
            "gap_s": _NOTE_GAP,
            "max_queue": _NOTE_QUEUE,
            "decode": _NOTE_DECODE,
        },
        "invalid": "Der Baustein hat keine Eingänge. Eine Nutzlast, die sich nicht dekodieren lässt, wird verworfen und an DROPPED gezählt.",
        "start": "Der Baustein abonniert beim Planstart. OUT ist bis zur ersten Nachricht ungültig; nach einem Neustart ist es wieder ungültig (eine gespeicherte Nachricht des Brokers kommt bei eingeschaltetem `retained` erneut an).",
        "see": ["NET_MQTT", "NET_UDP_IN", "NET_WEBHOOK"],
    },
    "NET_UDP_IN": {
        "description": "Lauscht auf einem Port des Home-Assistant-Hosts auf UDP-Datagramme, z. B. von einem Sensor, einem Skript oder einem anderen Rechner. Jedes Datagramm ist eine Nachricht an OUT, FROM sagt, wer sie gesendet hat.",
        "function": [
            {
                "title": "Port und Absender",
                "text": "- `port` ist ein Port von 1024 bis 65535 des Home-Assistant-Hosts. `bind` ist die lokale Adresse, auf der gelauscht wird: `0.0.0.0` = alle IPv4-Schnittstellen, `::` = alle IPv6, oder eine Adresse des Hosts.\n- `allow` nennt die Absender, die angenommen werden: IP-Adressen oder Netze (CIDR, z. B. `192.168.1.0/24`), durch Komma getrennt. Leer = nur private Netze (10/8, 172.16/12, 192.168/16, 127/8, IPv6 `::1`, Link-local und ULA). Andere Absender werden verworfen und an DROPPED gezählt.\n- FROM ist der Absender als `ip:port` (`[ip]:port` bei IPv6).\n- Mehrere Bausteine dürfen auf derselben Adresse und demselben Port lauschen: sie teilen sich den Socket und jeder bekommt jedes Datagramm, mit eigener Erlaubnisliste und eigenen Grenzen.\n- Ein Port, den ein anderes Programm belegt, zeigt sich als Bausteinfehler.",
            },
            _IN_RECEIVE,
            _IN_FILTERS,
            _IN_MODES,
            {"title": "Simulation und Backtest", "text": _IN_SIM + " FROM ist dann leer."},
        ],
        "timing": _IN_TIMING,
        "example": [_decode_example(False), *_IN_EXAMPLE],
        "port_notes": {
            "mode": _NOTE_MODE,
            "gap_s": _NOTE_GAP,
            "max_queue": _NOTE_QUEUE,
            "decode": _NOTE_DECODE,
            "allow": "IP-Adressen oder Netze (CIDR, z. B. `192.168.1.0/24`), durch Komma getrennt. Leer = nur private Netze (10/8, 172.16/12, 192.168/16, 127/8, IPv6 Link-local und ULA).",
        },
        "invalid": "Der Baustein hat keine Eingänge. Ein Datagramm, das sich nicht dekodieren lässt, zu groß ist, von einem nicht erlaubten Absender kommt oder die Rate überschreitet, wird verworfen und an DROPPED gezählt.",
        "start": "Der Baustein lauscht ab dem Planstart (ein Planneustart behält den Socket). OUT ist bis zum ersten Datagramm ungültig; nach einem Neustart ist es wieder ungültig.",
        "see": ["NET_UDP", "NET_MQTT_IN", "NET_WEBHOOK"],
    },
    "NET_SSE": {
        "description": "Hält, solange der Plan läuft, eine HTTP(S)-Verbindung zu einem Server-Sent-Events-Stream (`text/event-stream`), z. B. den Live-Daten einer Ladestation, eines Wechselrichter-Gateways oder einer Cloud-API. Jedes Ereignis, oder nur die Ereignisse eines Namens, ist eine Nachricht: OUT ist seine Daten, EVENT sein Name.",
        "function": [
            {
                "title": "Event-Stream",
                "text": "- Der Server muss mit HTTP 200 und dem Inhaltstyp `text/event-stream` antworten, sonst zeigt der Baustein einen Fehler und versucht es erneut. HTTP 204 beendet den Stream endgültig (Bausteinfehler).\n- Ein verlorener oder abgelehnter Stream verbindet sich mit wachsender Pause neu (1 s, verdoppelt bis 60 s). Ein `retry:` des Servers legt die erste Pause fest. Der Baustein zeigt währenddessen den Fehler und die Zeit bis zum nächsten Versuch.\n- Nach einer neuen Verbindung wird die Id des letzten Ereignisses als `Last-Event-ID` gesendet, damit der Server Verpasstes nachsenden kann.\n- `data:`-Zeilen eines Ereignisses werden mit Zeilenumbrüchen verbunden, Zeilen, die mit einem Doppelpunkt beginnen (Keep-Alives), werden ignoriert, ein Ereignis ohne Daten wird nicht geliefert.\n- `event` beschränkt den Baustein auf Ereignisse dieses Namens (z. B. `power`), leer = alle Ereignisse. EVENT ist der Name des Ereignisses, `message`, wenn der Server keinen angibt.\n- `headers` werden mit der Anfrage gesendet und sind in der Diagnose verborgen.",
            },
            _IN_RECEIVE,
            _IN_FILTERS,
            _IN_MODES,
            {"title": "Simulation und Backtest", "text": _IN_SIM + " EVENT ist dann `message`."},
        ],
        "timing": _IN_TIMING,
        "example": [_decode_example(True), *_IN_EXAMPLE],
        "port_notes": {
            "mode": _NOTE_MODE,
            "gap_s": _NOTE_GAP,
            "max_queue": _NOTE_QUEUE,
            "decode": _NOTE_DECODE_SSE,
        },
        "invalid": "Der Baustein hat keine Eingänge. Ereignisdaten, die sich nicht dekodieren lassen oder zu groß sind, werden verworfen und an DROPPED gezählt.",
        "start": "Der Baustein verbindet sich beim Planstart. OUT ist bis zum ersten Ereignis ungültig; nach einem Neustart ist es wieder ungültig.",
        "see": ["NET_WS", "NET_HTTP_POLL", "NET_WEBHOOK"],
    },
    "NET_WEBHOOK": {
        "description": "Empfängt HTTP-Anfragen an einen Webhook von Home Assistant, URL `<HA-Adresse>/api/webhook/<webhook_id>` (im Bausteindialog mit Kopierknopf). Damit können andere Systeme und Skripte eine Nachricht an einen Plan senden. OUT ist der Body der Anfrage, QUERY die Query-Parameter, METHOD die HTTP-Methode.",
        "function": [
            {
                "title": "Webhook",
                "text": "- Die Id ist ein zufälliges Geheimnis, das beim Anlegen des Bausteins erzeugt wird: wer sie kennt, kann senden, also wie ein Passwort weitergeben. Sie muss über alle Pläne eindeutig sein und besteht aus 16–128 Buchstaben, Ziffern, `_` oder `-`. Eine Id, die schon verwendet wird, zeigt sich als Bausteinfehler.\n- OUT ist der Body (JSON als Daten, sonst Text). Eine Anfrage ohne Body (typischerweise GET) liefert die Query-Parameter als Dict.\n- `methods` nennt die erlaubten HTTP-Methoden, durch Komma getrennt (`POST`, `PUT`, `GET`); Home Assistant weist jede andere mit 405 ab.\n- Bei eingeschaltetem `local_only` werden Anfragen von außerhalb des lokalen Netzes ignoriert; aus, werden auch Anfragen aus dem Internet angenommen (z. B. über Nabu Casa).",
            },
            {
                "title": "Antwort an den Sender",
                "text": "Der Sender bekommt sofort eine Antwort als JSON, unabhängig vom Empfangsmodus:",
                "table": {
                    "head": ["Status", "Antwort", "Wann"],
                    "rows": [
                        ["200", '`{"ok": true}`', "die Nachricht wird angenommen"],
                        [
                            "400",
                            '`{"ok": false, "error": "cannot be decoded"}`',
                            "der Body lässt sich nicht dekodieren",
                        ],
                        ["405", "(Home Assistant)", "Methode nicht erlaubt"],
                        [
                            "413",
                            '`{"ok": false, "error": "too large"}`',
                            "der Body ist größer als `max_bytes`",
                        ],
                        [
                            "429",
                            '`{"ok": false, "error": "rate limit"}`',
                            "mehr Anfragen als `rate_per_s` pro Sekunde",
                        ],
                        [
                            "503",
                            '`{"ok": false, "error": "stopped"}`',
                            "der Plan oder das Blatt ist gestoppt",
                        ],
                    ],
                },
            },
            _IN_RECEIVE,
            _IN_FILTERS,
            _IN_MODES,
            {
                "title": "Simulation und Backtest",
                "text": _IN_SIM
                + " QUERY ist dann ein leeres Dict und METHOD die erste erlaubte Methode.",
            },
        ],
        "timing": _IN_TIMING,
        "example": [
            {
                "title": "Anfragen und Ausgänge",
                "text": "`methods` = `POST,GET`, `decode` = `auto`:",
                "table": {
                    "head": ["Anfrage", "OUT", "QUERY", "METHOD", "Antwort"],
                    "rows": [
                        [
                            '`POST`, Body `{"temp": 21.5}`',
                            'Dict `{"temp": 21.5}`',
                            "`{}`",
                            "`POST`",
                            "200",
                        ],
                        ["`POST`, Body `on`", "Text `on`", "`{}`", "`POST`", "200"],
                        ["`POST`, Body `true`", "wahr", "`{}`", "`POST`", "200"],
                        [
                            "`GET ?room=bath&on=1`, ohne Body",
                            'Dict `{"room": "bath", "on": "1"}`',
                            '`{"room": "bath", "on": "1"}`',
                            "`GET`",
                            "200",
                        ],
                        [
                            '`POST ?src=x`, Body `{"a": 1}`',
                            'Dict `{"a": 1}`',
                            '`{"src": "x"}`',
                            "`POST`",
                            "200",
                        ],
                        [
                            "`POST`, Body größer als `max_bytes`",
                            "unverändert",
                            "unverändert",
                            "unverändert",
                            "413, DROPPED + 1",
                        ],
                    ],
                },
            },
            _decode_example(False),
            *_IN_EXAMPLE,
        ],
        "port_notes": {
            "mode": _NOTE_MODE,
            "gap_s": _NOTE_GAP,
            "max_queue": _NOTE_QUEUE,
            "decode": _NOTE_DECODE,
            "webhook_id": "16–128 Buchstaben, Ziffern, `_` oder `-`; beim Anlegen des Bausteins zufällig erzeugt; über alle Pläne eindeutig. Nicht veröffentlichen: wer sie kennt, kann senden.",
        },
        "invalid": "Der Baustein hat keine Eingänge. Ein Body, der sich nicht dekodieren lässt, zu groß ist oder die Rate überschreitet, wird verworfen, an DROPPED gezählt und mit 400, 413 oder 429 beantwortet.",
        "start": "Der Webhook wird beim Planstart registriert und beim Stopp entfernt. OUT ist bis zur ersten Anfrage ungültig; nach einem Neustart ist es wieder ungültig.",
        "see": ["NET_HTTP", "NET_HTTP_POLL", "NET_MQTT_IN", "NET_UDP_IN"],
    },
}
