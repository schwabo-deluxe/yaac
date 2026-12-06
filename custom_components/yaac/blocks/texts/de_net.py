# ruff: noqa: E501  (text data)
"""German block texts of the family ``net`` (merged by ``texts.load``)."""

from __future__ import annotations

from typing import Any

_NET_PORTS: dict[str, str] = {
    "IN": "Zu sendender Wert (Daten oder Text)",
    "TRIG": "Steigende Flanke sendet IN erneut, auch unverändert",
    "OK": "Das letzte Senden hat geklappt",
    "mode": "change = jede Änderung von IN senden, trigger = nur bei steigender Flanke von TRIG "
    "senden",
    "min_interval_s": "Mindestabstand zwischen zwei Sendungen in Sekunden (ein neuerer Wert "
    "wartet)",
}

_NET_IN_PORTS: dict[str, str] = {
    "OUT": "Zuletzt gelieferte Nachricht: JSON als Daten, sonst Text (siehe decode)",
    "DROPPED": "Seit dem Start verworfene Nachrichten (Absender nicht erlaubt, zu groß, "
    "Ratengrenze, nicht dekodierbar)",
    "decode": "Wie die Nutzlast zu OUT wird: auto, text, json oder hex",
    "rate_per_s": "Höchstzahl Nachrichten pro Sekunde (weitere werden verworfen und gezählt)",
    "mode": "Behandlung von Nachrichten, die gleichzeitig oder während der Belegtzeit ankommen: latest, fifo, pipeline, first, last_pending",
    "gap_s": "Belegtzeit in Sekunden nach jeder gelieferten Nachricht (pipeline, first, last_pending)",
    "max_queue": "Höchstzahl wartender Nachrichten (fifo, pipeline, 1–1000); ist sie voll, fällt die älteste weg",
}

DESCRIPTIONS: dict[str, dict[str, Any]] = {
    "NET_HTTP": {
        "title": "HTTP-Anfrage",
        "text": "Sendet eine HTTP-Anfrage mit IN als Inhalt (GET: als Query) und zeigt die Antwort: OK wahr bei 2xx, STATUS-Code, RESPONSE als JSON oder Text. Sendet, wenn sich IN ändert oder TRIG steigt, und wartet nie auf die Antwort.",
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
        "text": "Sendet IN als UDP-Datagramm an host:port: Text als UTF-8, ein Dict als kompaktes JSON, eine Liste als ein Datagramm je Eintrag. STATUS ist die Zahl der gesendeten Datagramme; mit Wartezeit auf eine Antwort ist RESPONSE die erste Antwort. Sendet, wenn sich IN ändert oder TRIG steigt.",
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
        "text": "Veröffentlicht IN an einem MQTT-Topic über die MQTT-Integration von Home Assistant: Text unverändert, alles andere als JSON. Sendet, wenn sich IN ändert oder TRIG steigt. STATUS ist 1 nach einer Veröffentlichung.",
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
        "text": "Hält, solange der Plan läuft, eine WebSocket-Verbindung zur URL und sendet IN darüber: Text als Textnachricht, ein Dict als JSON, eine Liste als eine Nachricht je Eintrag. RESPONSE ist die zuletzt empfangene Nachricht. Sendet, wenn sich IN ändert oder TRIG steigt.",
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
        "text": "Hält, solange der Plan läuft, eine TCP-Verbindung zu host:port und sendet IN darüber: Text als UTF-8, ein Dict als JSON, eine Liste als eine Nachricht je Eintrag. RESPONSE ist die zuletzt empfangene Zeile. Sendet, wenn sich IN ändert oder TRIG steigt.",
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
        "text": "Empfängt die Nachrichten eines MQTT-Topics (Platzhalter + und # erlaubt) über die MQTT-Integration von Home Assistant. Jede Nachricht ist ein Ereignis an OUT; der Modus legt fest, was mit Nachrichten passiert, die gleichzeitig oder während der Belegtzeit ankommen.",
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
            "mode": "Behandlung von Nachrichten, die gleichzeitig oder während der Belegtzeit ankommen: latest, fifo, pipeline, first, last_pending",
            "gap_s": "Belegtzeit in Sekunden nach jeder gelieferten Nachricht (pipeline, first, last_pending)",
            "max_queue": "Höchstzahl wartender Nachrichten (fifo, pipeline, 1–1000); ist sie voll, fällt die älteste weg",
            "decode": "Wie die Nutzlast zu OUT wird: auto, text, json oder hex",
        },
    },
    "NET_UDP_IN": {
        "title": "UDP empfangen",
        "text": "Lauscht auf einem Port (1024–65535) des Home-Assistant-Hosts auf UDP-Datagramme. Nur Absender aus der Erlaubnisliste werden angenommen (Standard: private Netze). Jedes Datagramm ist ein Ereignis an OUT; FROM ist der Absender als ip:port.",
        "ports": {
            **_NET_IN_PORTS,
            "FROM": "Absender der Nachricht als ip:port",
            "port": "UDP-Port, auf dem gelauscht wird (1024–65535)",
            "bind": "Lokale Adresse: 0.0.0.0 = alle IPv4-Schnittstellen, :: = alle IPv6, oder "
            "eine Adresse des Hosts",
            "allow": "Erlaubte Absender: IP-Adressen oder Netze (CIDR), durch Komma getrennt; leer = private Netze",
            "max_bytes": "Größtes Datagramm in Bytes (größere werden verworfen und gezählt)",
            "mode": "Behandlung von Nachrichten, die gleichzeitig oder während der Belegtzeit ankommen: latest, fifo, pipeline, first, last_pending",
            "gap_s": "Belegtzeit in Sekunden nach jeder gelieferten Nachricht (pipeline, first, last_pending)",
            "max_queue": "Höchstzahl wartender Nachrichten (fifo, pipeline, 1–1000); ist sie voll, fällt die älteste weg",
            "decode": "Wie die Nutzlast zu OUT wird: auto, text, json oder hex",
        },
    },
    "NET_WEBHOOK": {
        "title": "Webhook empfangen",
        "text": "Empfängt HTTP-Anfragen an einen Home-Assistant-Webhook, URL `<HA-Adresse>/api/webhook/<webhook_id>`. OUT ist der Body (JSON als Daten, sonst Text); eine Anfrage ohne Body liefert die Query-Parameter. Die Id ist ein Geheimnis: wie ein Passwort weitergeben.",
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
            "mode": "Behandlung von Nachrichten, die gleichzeitig oder während der Belegtzeit ankommen: latest, fifo, pipeline, first, last_pending",
            "gap_s": "Belegtzeit in Sekunden nach jeder gelieferten Nachricht (pipeline, first, last_pending)",
            "max_queue": "Höchstzahl wartender Nachrichten (fifo, pipeline, 1–1000); ist sie voll, fällt die älteste weg",
            "decode": "Wie die Nutzlast zu OUT wird: auto, text, json oder hex",
        },
    },
    "NET_SSE": {
        "title": "Ereignisstrom empfangen (SSE)",
        "text": "Hält, solange der Plan läuft, eine HTTP(S)-Verbindung zu einem Server-Sent-Events-Stream und verbindet sich nach einem Verlust neu. Jedes Ereignis (oder nur die eines Namens) ist eine Nachricht: OUT ist seine Daten, EVENT sein Name.",
        "ports": {
            **_NET_IN_PORTS,
            "OUT": "Daten des zuletzt gelieferten Ereignisses: JSON als Daten, sonst Text "
            "(siehe decode)",
            "EVENT": "Name des Ereignisses (`message`, wenn der Server keinen angibt)",
            "url": "URL des Ereignisstroms, `http://` oder `https://`",
            "headers": "HTTP-Header als Dict Name: Wert, z. B. "
            '`{"Authorization": "Bearer …"}` (in der Diagnose verborgen)',
            "event": "Nur Ereignisse dieses Namens annehmen (z. B. `power`), leer = alle",
            "decode": "Wie die Daten zu OUT werden: auto, text oder json",
            "max_bytes": "Größte Ereignisdaten in Bytes (größere Ereignisse werden verworfen "
            "und gezählt)",
            "mode": "Behandlung von Nachrichten, die gleichzeitig oder während der Belegtzeit ankommen: latest, fifo, pipeline, first, last_pending",
            "gap_s": "Belegtzeit in Sekunden nach jeder gelieferten Nachricht (pipeline, first, last_pending)",
            "max_queue": "Höchstzahl wartender Nachrichten (fifo, pipeline, 1–1000); ist sie voll, fällt die älteste weg",
        },
    },
    "NET_HTTP_POLL": {
        "title": "HTTP-Abfrage",
        "text": "Fragt eine HTTP(S)-API beim Planstart, alle interval_s Sekunden und bei einer steigenden Flanke von TRIG nach einem Wert. OUT ist die Antwort oder der Teil bei path, VALUE dasselbe als Zahl. Eine fehlgeschlagene Anfrage setzt OK auf falsch und behält den letzten guten Wert (invalid_after_s: so lange).",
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
            "path": "Teil der Antwort, z. B. `data.items[0].power`; leer = die ganze Antwort (siehe Pfad)",
            "interval_s": "Sekunden zwischen zwei Abfragen (mindestens 5, Standard 60)",
            "timeout_s": "Eine Abfrage nach so vielen Sekunden aufgeben",
            "emit": "change = nur ein Ereignis, wenn sich OUT ändert (Standard); every = jede "
            "Antwort ist ein Ereignis, auch wenn sie gleich ist",
            "invalid_after_s": "Ausgänge ungültig, wenn so lange keine Abfrage geklappt hat (0 = "
            "letzte Werte behalten, Standard)",
        },
    },
    "NET_MODBUS_READ": {
        "title": "Modbus lesen",
        "text": "Liest Register oder Bits eines Modbus-TCP-Geräts (Wärmepumpe, Wechselrichter, Zähler, Wallbox) beim Planstart, alle interval_s Sekunden und bei einer steigenden Flanke von TRIG. OUT ist der erste Wert (Rohwert × scale + offset), DATA alle Werte. Ein fehlgeschlagenes Lesen setzt OK auf falsch und behält die letzten Werte (invalid_after_s: so lange).",
        "ports": {
            "TRIG": "Steigende Flanke liest sofort (zusätzlich zum Intervall)",
            "OUT": "Erster gelesener Wert, skaliert (Rohwert × scale + offset)",
            "DATA": "Alle gelesenen Werte als Liste, skaliert",
            "OK": "Das letzte Lesen hat geklappt",
            "STATUS": "Modbus-Exception-Code des letzten Lesens (0 = keiner, siehe Statuscodes)",
            "host": "Hostname oder IP-Adresse des Geräts oder Gateways",
            "port": "TCP-Port (Modbus TCP: 502)",
            "unit": "Unit-Id (Slave-Id) des Geräts, oft 1; hinter einem Gateway die "
            "RS485-Adresse des Geräts; manche Geräte brauchen 0 oder 255",
            "table": "Welche Tabelle gelesen wird: holding, input, coil oder discrete",
            "address": "Adresse des ersten Registers oder Bits, ab 0 gezählt (Holding 40001 in "
            "der Anleitung = 0)",
            "count": "Anzahl der zu lesenden Werte (1–125; ein 32-Bit-Typ belegt zwei "
            "Register pro Wert)",
            "data_type": "Wie Register zu Zahlen werden: uint16, int16, uint32, int32, float32 oder bool",
            "word_order": "Reihenfolge der beiden Register eines 32-Bit-Werts: big = oberes Wort zuerst, little = unteres Wort zuerst",
            "scale": "Faktor für den Rohwert: 0,1 macht aus 215 21,5 °C, 0,001 aus Wh kWh",
            "offset": "Wird nach dem Skalieren addiert (z. B. −273,15 für Kelvin)",
            "interval_s": "Sekunden zwischen zwei Lesevorgängen (mindestens 1, Standard 10)",
            "timeout_s": "Ein Lesen nach so vielen Sekunden aufgeben (die Verbindung wird beim "
            "nächsten Lesen neu aufgebaut)",
            "emit": "change = nur ein Ereignis, wenn sich ein Wert ändert (Standard); every = "
            "jedes Lesen ist ein Ereignis, auch ohne Änderung",
            "invalid_after_s": "Ausgänge ungültig, wenn so lange kein Lesen geklappt hat (0 = "
            "letzte Werte behalten, Standard)",
        },
    },
    "NET_MODBUS_WRITE": {
        "title": "Modbus schreiben",
        "text": "Schreibt IN in ein Holding-Register oder eine Coil eines Modbus-TCP-Geräts (eine Zahl wird zuerst durch scale geteilt). Schreibt, wenn sich IN ändert oder TRIG steigt; OK und STATUS (Modbus-Exception-Code) zeigen das Ergebnis.",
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
            "data_type": "Wie IN zu Registern wird: uint16, int16, uint32, int32, float32 oder bool",
            "word_order": "Reihenfolge der beiden Register eines 32-Bit-Werts: big = oberes "
            "Wort zuerst (AB CD), little = unteres Wort zuerst (CD AB, „Word Swap“)",
            "scale": "IN wird vor dem Schreiben dadurch geteilt: 0,1 schreibt 21,5 als 215",
            "write_multiple": "Immer Funktion 16 (Coil: 15) nutzen, auch für ein Register; "
            "manche Geräte nehmen nur das an",
            "timeout_s": "Ein Schreiben nach so vielen Sekunden aufgeben",
        },
    },
}
