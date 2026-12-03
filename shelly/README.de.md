# Shelly-Skript: Fußbodenheizung PWM mit Rückfallebene

[English](README.md)

`fbh_pwm.js` läuft auf einem Shelly-Relais im Heizkreisverteiler der Fußbodenheizung (FBH)
und steuert die Stellantriebe von so vielen Heizkreisen, wie das Gerät Schaltausgänge hat.
Home Assistant / YAAC berechnet pro Raum einen Tastgrad (0–100 %), z. B. mit einem
PID-Regler, und schreibt ihn auf den Shelly. Das Skript macht die PWM auf dem Gerät. Fällt
Home Assistant aus, heizt das Gerät selbstständig weiter.

Stand: gegen ein simuliertes Gerät getestet (`shelly/test/`), **noch nicht auf echter
Hardware**. Vor dem Einsatz [Prüfen auf echter Hardware](#prüfen-auf-echter-hardware)
durchgehen.

## Funktionsweise

- **Normalbetrieb:** ein Heartbeat (eine virtuelle Zahl, die Home Assistant jede Minute
  ändert) ist frisch. Jeder Kanal folgt seinem Tastgrad: Zyklus `cycle_s` (1200 s), EIN für
  Tastgrad × Zyklus am Anfang seiner Phase. Tastgrad < 5 % = AUS, > 95 % = EIN (kein
  Takten). EIN und AUS dauern mindestens `min_on_s` / `min_off_s` (120 s), 6 % ergibt also
  120-s-Pulse. Ein Puls wird für einen kurzen Rest des Fensters nicht mehr begonnen (z. B.
  direkt nach einem Start mitten im Zyklus).
- **Versetzte Phasen:** Kanal *i* beginnt seinen Zyklus bei *i* × Zyklus / Kanäle
  (+ *i* Ticks), damit die Relais nicht gleichzeitig klicken und Einschaltstrom ziehen.
- **Sicheres EIN:** jedes EIN geht als `Switch.Set` mit `toggle_after` = geplante EIN-Zeit
  + `margin_s` (30 s) raus. Dauer-EIN (volle Leistung, Thermostat) nutzt `hold_s` (600 s)
  und wird vor Ablauf erneuert. Stoppt, stürzt oder fehlt das Skript, schaltet der Ausgang
  von selbst ab; bei stromlos geschlossenen Antrieben schließt das Ventil (Risiko: zu kalt,
  nie zu warm).
- **Rückfallebene:** der Heartbeat ist älter als `hb_timeout_s` (600 s), oder seit dem
  Skriptstart kam keiner und `boot_grace_s` (300 s) ist vorbei. Pro Kanal:
  - mit `input`: der Kanal folgt diesem Eingang. Ein verdrahteter Raumthermostat schaltet
    den Shelly-Eingang (`SW1`…`SW4`); die Hysterese des Thermostats regelt. EIN trägt
    weiterhin `toggle_after` (erneuert); Mindestzeiten gelten weiter.
  - ohne `input`: feste PWM mit `fallback_duty_pct` (35 %).
  - ein frischer Heartbeat schaltet beim nächsten Tick (10 s) zurück in den Normalbetrieb.
- **Start:** Ausgänge gelten als aus (`initial_state` off setzen). Bis zum ersten
  Heartbeat (höchstens `boot_grace_s`) laufen die gespeicherten Tastgrade (die
  Tastgrad-Zahlen sind persistent), danach Rückfallebene. Der beim Start vorgefundene
  Heartbeat-Wert zählt nicht als Lebenszeichen. Ein beim Skriptstart eingeschalteter
  Ausgang bekommt neu `toggle_after` oder wird sofort ausgeschaltet.
- **Modus für Home Assistant:** virtueller Boolean `mode_bool` (true = Rückfallebene) und
  Event `fbh_mode` (`mode`: `boot` / `normal` / `fallback`, `reason`).
- **Defekter Antrieb:** auf Geräten mit Leistungsmessung (Pro 4PM, 2PM) löst ein Ausgang,
  der seit `power_delay_s` (120 s) EIN ist und `apower` < `power_min_w` (0,5 W) misst,
  einmal das Event `fbh_actuator_fault` aus (Leitung offen, Antrieb defekt, Sicherung);
  `fbh_actuator_ok`, wenn wieder Leistung fließt. Geräte ohne Messung (Pro 3) prüfen nicht.
- **Änderungen von außen:** schaltet jemand einen Ausgang in der App, übernimmt das Skript
  das beim nächsten Tick (EIN bekommt `toggle_after`, dann normaler Plan; AUS wartet
  `min_off_s`).
- **Grenzen:** ein 10-s-Timer, keine Subscriptions, ein RPC-Aufruf gleichzeitig (Warteschlange;
  ein noch nicht gesendetes `Switch.Set` für denselben Ausgang wird ersetzt). Alles in einem
  Skript, ca. 13 KB Quelltext.

## Geräte

Jeder Shelly Gen2 Pro, Gen3 oder Gen4 mit Schaltausgängen, Skripten und virtuellen
Komponenten:

| Gerät | Kanäle | Hinweise |
| --- | --- | --- |
| Pro 4PM | 4 | 230-V-Antriebe, gemeinsames L, Leistungsmessung je Kanal, Eingänge SW1–SW4 |
| Pro 3 | 3 | potentialfreie Kontakte (24-V-Antriebe oder eigene Versorgung), keine Messung |
| Pro 2 / Pro 2PM | 2 | Pro 2PM im Profil **Switch**, nicht Cover |
| 2PM Gen3 / Gen4 | 2 | Unterputz; Profil **Switch**; Eingänge SW1/SW2 |
| 1PM Gen3 / Gen4 | 1 | ein Heizkreis |

Virtuelle Komponenten sind für Gen2 Pro und Gen3 dokumentiert (Gen4 hat sie in aktueller
Firmware ebenfalls). Ohne sie KVS-Schlüssel als Quelle nutzen (siehe [Konfiguration](#2-konfiguration)).

## Verdrahtung

- Stellantriebe (NC, stromlos geschlossen) an die Ausgänge `O1`… (Pro 4PM: gemeinsames L am
  Gerät, N der Antriebe an die N-Schiene). Zwei Antriebe eines Raums an einem Kanal sind kein
  Problem.
- Rückfall-Thermostate: der Schaltausgang eines Raumthermostats (beim Pro 4PM 230 V wie
  jeder Schalter an `SW`-Eingängen; Eingangsspannung des Geräts prüfen) an den Eingang, der
  dem Kanal zugeordnet ist, meist dieselbe Nummer (`SW1` → Kanal 1). Das Skript setzt den
  Eingangsmodus des passenden Schaltausgangs auf **detached** (`in_mode: detached`): der
  Eingang schaltet den Ausgang nicht mehr direkt, er speist nur die Rückfallebene. Der
  Eingang muss vom Typ **Schalter** sein (nicht Taster).
- Die Thermostate auf einen vernünftigen Sollwert stellen (z. B. 21 °C); im Normalbetrieb
  werden sie ignoriert.

## Einrichtung

### 1. Virtuelle Komponenten

Standardbelegung für 4 Kanäle (IDs 200–205):

| Komponente | Name | Konfiguration | Geschrieben von |
| --- | --- | --- | --- |
| `number:200`…`203` | FBH duty 1…4 | 0–100, `persisted: true`, Ansicht Feld, Einheit % | Home Assistant (Tastgrad) |
| `number:204` | FBH heartbeat | `persisted: false`, Ansicht Feld | Home Assistant, alle 60 s |
| `boolean:205` | FBH fallback | Ansicht Label | Skript (true = Rückfallebene) |

`upload_fbh.py --components 4` legt sie an. Die curl-Befehle für Hand stehen in der
[englischen Anleitung](README.md#1-virtual-components). Ein Gerät hat höchstens 10
virtuelle Komponenten (Firmware 2.2 zählt ein geräteweites Budget).

### 2. Konfiguration

Den `CFG`-Block oben in `fbh_pwm.js` anpassen:

```js
channels: [
  { sw: 0, duty: 200, input: 0, name: "Bad" },        // folgt SW1 in der Rückfallebene
  { sw: 1, duty: 201, input: 1, name: "Küche" },
  { sw: 2, duty: 202, input: null, name: "Schlafen" }, // fest 35 % in der Rückfallebene
  { sw: 3, duty: "kvs:fbh_duty_3", input: null, name: "Flur" } // Tastgrad aus dem KVS
],
heartbeat: 204,   // oder "kvs:fbh_hb"
mode_bool: 205,   // oder null
```

Das Skript muss reines ASCII bleiben (Umlaute in Namen als `ue` usw. schreiben; der
Upload teilt nach Bytes). Die Tabelle aller Schlüssel steht in der
[englischen Anleitung](README.md#2-configuration): Zyklus, Mindestzeiten, 5/95-%-Grenzen,
Heartbeat-Timeout, Startfrist, Rückfall-Tastgrad, Tick, `toggle_after`-Reserve und
Haltezeit, KVS-Muster, Antriebsprüfung, `auto_config` und Watchdog.

Eine fehlende oder ungültige Tastgrad-Quelle zählt als `fallback_duty_pct`. KVS-Quellen
(`kvs:<key>`, ohne Punkt im Schlüssel) werden mit einem `KVS.GetMany` pro Tick gelesen;
Zahlen oder Zahl-Strings. Home Assistant kann sie mit einem `rest_command` auf
`/rpc/KVS.Set?key=fbh_duty_3&value=40` schreiben.

### 3. Hochladen

```sh
python shelly/upload_fbh.py 192.168.1.50 --components 4   # erstes Mal
python shelly/upload_fbh.py 192.168.1.50                  # nach Änderung von CFG
```

Das Werkzeug legt das Skript `yaac_fbh_pwm` an (oder ersetzt seinen Code), aktiviert es
(Start beim Booten) und startet es. Es braucht HTTP-Zugriff ohne Passwort; während der
Einrichtung die Authentifizierung ausschalten oder per curl (`--digest -u admin:PASSWORT`)
hochladen: `Script.Create`, `Script.PutCode` (Stücke ≤ 1 KB, ab dem zweiten mit
`"append":true`), `Script.SetConfig` (`enable: true`), `Script.Start`. Die Weboberfläche
(Scripts → Create script → einfügen → Save → Start, „Run on startup“) geht auch.

### 4. Watchdog

Mit `watchdog_min` > 0 legt das Skript einmalig einen Zeitplan an, der alle 5 Minuten
`Script.Start` für sich selbst aufruft (`timespec` `0 */5 * * * *`). Ein laufendes Skript
merkt davon nichts, ein gestopptes (Absturz, Speicher voll) startet wieder. Prüfen mit
`Schedule.List`. Ein Skript, das das ganze Gerät abstürzen lässt, deaktiviert die Firmware
beim nächsten Boot; dann hilft auch der Zeitplan nicht, die Ausgänge bleiben aus (Ventile zu).

Außerdem: `initial_state: off` an jedem genutzten Ausgang (setzt `auto_config`),
automatische Firmware-Updates aus, eine getestete Firmware festhalten.

## Home Assistant und YAAC

Die Shelly-Integration von Home Assistant (lokal, ohne Cloud) zeigt die virtuellen
Komponenten:

| Auf dem Shelly | In Home Assistant (Beispielnamen) |
| --- | --- |
| `number:200`…`203` | `number.fbh_verteiler_fbh_duty_1` … |
| `number:204` | `number.fbh_verteiler_fbh_heartbeat` |
| `boolean:205` (Label) | `binary_sensor.fbh_verteiler_fbh_fallback` |
| `Shelly.emitEvent` | Event-Entität des Skripts mit den Typen `fbh_mode`, `fbh_actuator_fault`, `fbh_actuator_ok` |
| Skript | `switch.fbh_verteiler_script_yaac_fbh_pwm` (standardmäßig deaktiviert) |

Vorschlag für einen YAAC-Plan pro Raum:

```
IN_REAL Raumtemperatur ─┐
IN_REAL Sollwert ───────┴─ PID (OUT_MIN 0, OUT_MAX 100, cycle_s 60, TI ~ 3600) ─ OUT_REAL number.…_fbh_duty_1
                                                                                   (deadband 1)
CLOCK (step_s 60) HOUR ─ OUT_REAL number.…_fbh_heartbeat
```

- Ein `CLOCK` → `OUT_REAL` als Heartbeat pro Shelly. `HOUR` ändert sich jede Minute, also
  schreibt der Ausgang jede Minute; jede Änderung zählt als Lebenszeichen. Stoppt YAAC, der
  Plan oder Home Assistant, bleiben die Lebenszeichen aus und der Shelly fällt nach 10
  Minuten in die Rückfallebene.
- Der Tastgrad ist eine einfache Zahl; PWM, Mindestzeiten und Versatz laufen auf dem Gerät,
  daher darf `cycle_s` des PID lang sein (60 s) und `OUT_REAL` mit `deadband` 1 % hält die
  Schreibvorgänge selten.
- Entwicklungspläne schreiben nur auf `*.yaac_test_*`-Entitäten: erst mit Testhelfern
  ausprobieren.

Alarm beim Wechsel in die Rückfallebene (Home-Assistant-Automation):

```yaml
triggers:
  - trigger: state
    entity_id: binary_sensor.fbh_verteiler_fbh_fallback
    to: "on"
    for: "00:01:00"
actions:
  - action: notify.notify
    data:
      message: "Fußbodenheizung: Shelly regelt selbst (kein Heartbeat von Home Assistant)."
```

Auch `unavailable` (Shelly offline) verdient einen Alarm. Für die Antriebsprüfung auf die
Event-Entität mit `event_type` `fbh_actuator_fault` triggern. In YAAC: `IN_BOOL` auf den
Binärsensor → `OUT_DATA` `notify.…` oder der `ASK`-Block.

## Tests

```sh
node --test shelly/test/fbh_pwm.test.mjs
```

`test/harness.mjs` lädt das Skript in eine Node-VM mit simuliertem Shelly (Timer, RPC mit
Latenz, Ausgänge mit `toggle_after`, Eingänge, virtuelle Zahlen und Booleans, KVS,
Zeitpläne, simulierte Laufzeit). Die Tests decken Tastgrad 0/50/100 %, Mindestzeiten, die
5/95-%-Grenzen, Versatz, `toggle_after` bei jedem EIN und das Schließen nach Skriptstopp,
Heartbeat-Verlust mit Eingang folgen und festem Tastgrad, Rückkehr, Start ohne Heartbeat,
KVS-Quellen, Antriebsprüfung, Änderungen von außen, `auto_config` und Watchdog-Zeitplan,
einen RPC gleichzeitig und einen Timer sowie die mJS-Sprachuntermenge ab. Die CI führt sie
im Frontend-Job aus.

## Prüfen auf echter Hardware

Noch nicht geprüft; vor einer Kundenanlage auf einem Testgerät kontrollieren:

1. Das Skript läuft auf der Ziel-Firmware (`Script.GetStatus`: `running`, keine `errors`,
   `mem_free`). Firmware festhalten.
2. `Switch.Set` mit `toggle_after` auf einen schon eingeschalteten Ausgang startet den Timer
   mit der neuen Dauer neu (Status `timer_duration`), `on:false` löscht ihn.
3. `Shelly.getComponentStatus("number", 204)` liefert `last_update_ts`, und es ändert sich,
   wenn Home Assistant denselben Wert noch einmal schreibt (ein geänderter Wert zählt auch).
4. Der Zeitplan mit `Script.Start` stört ein laufendes Skript nicht; nach `Script.Stop`
   startet er es innerhalb von 5 Minuten.
5. `apower` eines 1–2-W-Antriebs liegt klar über 0,5 W (Messung des Pro 4PM bei kleiner
   Last); sonst `power_min_w` / `power_delay_s` anpassen.
6. Rückfall-Eingänge: im Modus detached folgt der Eingangszustand dem Thermostatkontakt;
   Thermostat mit 230-V-Ausgang an den `SW`-Eingängen des Pro 4PM.
7. Antwortform von `KVS.GetMany` (`items` als Liste oder Objekt; beides wird verarbeitet).
8. Home Assistant legt die Event-Entität für `fbh_mode` an und zeigt `boolean:205` als
   Binärsensor; die Zahl-Entität nimmt die Heartbeat-Werte an (Schritt 0,001).
9. Was ein laufendes `toggle_after` bei einem Neustart macht (mit `initial_state: off`
   startet der Ausgang ohnehin aus).
10. Relaisgeräusch und Schaltspiele: ca. 3 Schaltungen pro Stunde und Kanal bei 1200 s.
