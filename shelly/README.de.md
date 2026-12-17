# Shelly-Skript: Fußbodenheizung PWM mit Rückfallebene

[English](README.md)

`fbh_pwm.js` läuft auf einem Shelly-Relais im Heizkreisverteiler der Fußbodenheizung (FBH)
und steuert die Stellantriebe von so vielen Heizkreisen, wie das Gerät Schaltausgänge hat.
Home Assistant / YAAC berechnet pro Raum einen Tastgrad (0–100 %), z. B. mit einem
PID-Regler, und schreibt ihn auf den Shelly. Das Skript macht die PWM auf dem Gerät. Fällt
Home Assistant aus, heizt das Gerät selbstständig weiter.

Das Skript gehört zu YAAC: `custom_components/yaac/shelly/fbh_pwm.js` (Versionskonstante
`FBH_VERSION`). YAAC installiert es mit der Aktion `yaac.shelly_provision` und stellt es mit
`yaac.shelly_replace` auf einem neuen Gerät wieder her (siehe
[Einrichtung mit YAAC](#einrichtung-mit-yaac-empfohlen) und [Gerät tauschen](#gerät-tauschen)).
Standard-Hardware: ein Shelly 1PM Gen4 je Raum neben dem Verteiler (ein Kanal, Eingang SW1 =
verdrahteter Raumthermostat für die Rückfallebene); ein Pro 4PM bedient bis zu vier Räume.

Stand: gegen ein simuliertes Gerät getestet (`shelly/test/`, `tests/engine/test_shelly_fbh.py`,
`tests/integration/test_shelly_provision.py`), **noch nicht auf echter Hardware**. Vor dem Einsatz [Prüfen auf echter Hardware](#prüfen-auf-echter-hardware)
durchgehen.

## Funktionsweise

- **Normalbetrieb:** ein Heartbeat (eine virtuelle Zahl, die Home Assistant jede Minute
  ändert) ist frisch. Jeder Kanal folgt seinem Tastgrad: Zyklus `cycle_s` (1200 s), EIN für
  Tastgrad × Zyklus am Anfang seiner Phase. EIN und AUS dauern mindestens `min_on_s` /
  `min_off_s` (180 s). Mit `quantize` (Standard, derselbe Algorithmus wie der YAAC-Block
  `PWM`) wird nichts abgeschnitten: die Energie, die ein Zyklus nicht liefern kann (Puls
  unter `min_on_s`, Pause unter `min_off_s`), wird in die nächsten Zyklen übertragen, 5 %
  ergeben also alle drei Zyklen einen 180-s-Puls und 95 % volle Zyklen mit ab und zu einer
  längeren Pause; der mittlere Tastgrad stimmt, es gibt keine Totzone. Tastgrad 0 = AUS,
  100 = EIN (kein Takten) und beide verwerfen die übertragene Energie. Sie liegt nur im RAM
  des Skripts (ein Skriptneustart verliert höchstens ein `min_on_s` Energie). Mit
  `quantize: false` (altes Verhalten) gilt Tastgrad < 5 % = AUS, > 95 % = EIN und kürzere
  Pulse werden auf `min_on_s` angehoben. Ein Puls wird für einen kurzen Rest des Fensters
  nicht mehr begonnen (z. B. direkt nach einem Start mitten im Zyklus).
- **Spätstart:** steigt der Tastgrad bei ausgeschaltetem Relais, müsste er bis zum nächsten
  Zyklus warten (bis zu `cycle_s`). Mit `rise_pct` (10) startet ein Anstieg um so viele
  Prozentpunkte gegenüber dem Tastgrad der Zyklusplanung den Zyklus des Kanals sofort neu,
  wenn der Puls des Zyklus vorbei ist (oder 0 war), das Relais `min_off_s` geruht hat und der
  letzte Spätstart mindestens `cycle_s` / 2 her ist. Die bisher geschuldete Energie (Übertrag
  + abgelaufener Zyklusanteil - geliefert) wird übertragen, der Mittelwert bleibt also; ein
  Plan ab `min_on_s` / 2 aber unter `min_on_s` zahlt einen `min_on_s`-Puls im Voraus. Nicht im
  Notlauf oder nach einem Boot; `toggle_after` bleibt bei jedem EIN. 0 = aus.
- **Erststart:** ein langsamer Anstieg von 0 (z. B. 0 auf 5 % in 30 min) würde stundenlang
  keinen Puls planen. Mit `start_pct` (2) startet der erste Tastgrad >= `start_pct` nach 0
  sofort einen Zyklus mit einem Puls von `start_on_s` (300), im Voraus bezahlt (spätere Zyklen
  zahlen ihn zurück; dieselben Sperren wie beim Spätstart). Die Schuld überlebt einen Tastgrad
  von 0 und verfällt nach 3 Zyklen Tastgrad 0 bei ausgeschaltetem Relais. Nicht im Notlauf oder
  nach einem Boot. 0 = aus.
- **Versetzte Phasen:** Kanal *i* beginnt seinen Zyklus bei *i* × Zyklus / Kanäle
  (+ *i* Ticks), damit die Relais nicht gleichzeitig klicken und Einschaltstrom ziehen.
- **Sicheres EIN:** jedes EIN geht als `Switch.Set` mit `toggle_after` = geplante EIN-Zeit
  + `margin_s` (30 s) raus. Dauer-EIN (volle Leistung, Thermostat) nutzt `hold_s` (600 s)
  und wird vor Ablauf erneuert. Stoppt, stürzt oder fehlt das Skript, schaltet der Ausgang
  von selbst ab; bei stromlos geschlossenen Antrieben schließt das Ventil (Risiko: zu kalt,
  nie zu warm).
- **Rückfallebene:** der Heartbeat ist älter als `hb_timeout_s` (600 s), oder seit dem
  Skriptstart kam keiner und `boot_grace_s` (300 s) ist vorbei. Pro Kanal:
  - mit **BLU H&T** (`blu` = MAC, BTHome v2 über BLE, unverschlüsselt), dessen Temperatur
    jünger als `blu_timeout_s` (3600 s; ein BLU H&T sendet bei stabilen Werten evtl. nur alle
    ~30 min) ist, und bekanntem Sollwert: ein lokaler PI-Regler (`blu_kp` 30 %/K, `blu_ti_s`
    7200 s) setzt den Tastgrad (Modus `fallback_blu`). Der Sollwert ist die virtuelle Zahl
    `FBH setpoint n`, die YAAC im Normalbetrieb schreibt (0 nach einem gültigen Wert löscht ihn,
    auch den gespeicherten). Bluetooth muss am Shelly an sein: die Provisionierung schaltet es
    ein; ist es aus, loggt das Skript einmal und sendet `fbh_ble_off`, und `yaac.shelly_check`
    meldet `ble_off` als Reparaturhinweis. Wiederholte Paket-IDs werden übersprungen. Sonst je Kanal:
  - mit `input`: der Kanal folgt diesem Eingang. Ein verdrahteter Raumthermostat schaltet
    den Shelly-Eingang (`SW1`…`SW4`); die Hysterese des Thermostats regelt. EIN trägt
    weiterhin `toggle_after` (erneuert); Mindestzeiten gelten weiter.
  - ohne `input`: PWM mit dem **gelernten Rückfall-Tastgrad** (siehe unten); solange noch
    nicht genug gelernt ist, mit dem festen `fallback_duty_pct` (35 %).
  - ein frischer Heartbeat schaltet beim nächsten Tick (10 s) zurück in den Normalbetrieb.
- **Start:** Ausgänge gelten als aus (`initial_state` off setzen). Bis zum ersten
  Heartbeat (höchstens `boot_grace_s`) laufen die gespeicherten Tastgrade (die
  Tastgrad-Zahlen sind persistent), danach Rückfallebene. Der beim Start vorgefundene
  Heartbeat-Wert zählt nicht als Lebenszeichen. Ein beim Skriptstart eingeschalteter
  Ausgang bekommt neu `toggle_after` oder wird sofort ausgeschaltet.
- **Gelernter Rückfall-Tastgrad:** im Normalbetrieb mittelt das Skript je Kanal den
  Tastgrad, den es bekommt: ein Mittelwert pro Stunde (eine Stunde zählt mit mindestens
  30 min Normalbetrieb), eingerechnet in einen gleitenden Mittelwert über `learn_span_h`
  (72 h, etwa drei Tage: `avg += (Mittel - avg) / min(Stunden, 72)`). Nach `learn_min_h` (12)
  solchen Stunden läuft die Rückfallebene mit diesem Mittelwert, begrenzt auf
  `fallback_min_pct` … `fallback_max_pct` (15 … 60 %); ein Mittel unter 2 % (Heizung aus)
  ergibt Rückfall-Tastgrad 0; ein Raum, der in den letzten Tagen 25 %
  brauchte, bekommt etwa 25 % statt fester 35 %. Start- und Rückfallstunden werden nicht
  gelernt. Die Mittelwerte stehen nach jeder gelernten Stunde im KVS-Schlüssel
  `yaac_fbh_learn` (`{"<Switch-ID>": [Mittel %, Stunden]}`, ~24 kleine Flash-Schreibvorgänge
  am Tag) und überstehen Skript- und Geräteneustart (verloren geht höchstens die laufende
  Stunde). Kein Tagesprofil: es passt nicht in KVS-Wert und Speicherbudget.
  `learn: false` behält den festen Wert; `fallback_min_pct` = `fallback_max_pct` legt ihn fest.
- **Modus für Home Assistant:** virtueller Boolean `mode_bool` (true = Rückfallebene) und
  Event `fbh_mode` (`mode`: `boot` / `normal` / `fallback` / `fallback_blu`, `reason`); das Boolean ist
  in beiden Rückfallmodi true.
- **Antriebsprüfung:** auf Geräten mit Leistungsmessung (Pro 4PM, 2PM, 1PM) lernt das Skript
  die Beharrungsleistung jedes Kanals (gleitender Mittelwert von `apower`, sobald der Ausgang
  `power_learn_s`, 300 s, EIN ist; im KVS-Schlüssel `yaac_fbh_power`). Ein Ausgang, der seit
  `power_delay_s` (120 s) EIN ist, löst einmal `fbh_actuator_fault` aus, wenn `apower`
  unter `power_min_w` (0,5 W) liegt, solange nichts gelernt ist, danach unter 10 % des
  gelernten Wertes (Leitung offen, Antrieb defekt, Sicherung); `fbh_actuator_overload` über
  `power_over_x` (3) mal dem Wert (Kurzschluss, falscher Antrieb); `fbh_actuator_ok`, wenn
  wieder alles normal ist. Liegt die Beharrungsleistung eine Minute lang mehr als
  `power_tol_pct` (30 %) neben dem gelernten Wert, hat sich die Anzahl der Antriebe geändert:
  einmal `fbh_actuator_count_changed` (`learned` = alt, `apower` = neu in Watt), der neue
  Wert wird zur Referenz. Die Events tragen `channel`, `switch`, `apower`.
  `yaac.shelly_check` liefert die gelernte Leistung und den Zustand je Kanal (`power`); ein
  Fehler oder eine Überlast erzeugt die Reparatur-Meldung „Stellantrieb-Problem“ (DE/EN),
  eine geänderte Anzahl ist nur eine Information. Geräte ohne Messung (Pro 3) prüfen nicht.
- **Änderungen von außen:** schaltet jemand einen Ausgang in der App, übernimmt das Skript
  das beim nächsten Tick (EIN bekommt `toggle_after`, dann normaler Plan; AUS wartet
  `min_off_s`).
- **Grenzen:** ein 10-s-Timer, keine Subscriptions, ein RPC-Aufruf gleichzeitig (Warteschlange;
  ein noch nicht gesendetes `Switch.Set` für denselben Ausgang wird ersetzt). Alles in einem
  Skript, ca. 17 KB Quelltext.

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

## Einrichtung mit YAAC (empfohlen)

1. Shelly verdrahten, ins WLAN bringen (Shelly-App oder Access Point) und eine getestete
   Firmware festhalten. Die Authentifizierung darf an bleiben.
2. In Home Assistant zur **Shelly**-Integration hinzufügen (mit Passwort, falls gesetzt).
3. Entwicklerwerkzeuge → Aktionen → **YAAC: Shelly: Fußbodenheizungs-Skript installieren**
   (`yaac.shelly_provision`):

   ```yaml
   action: yaac.shelly_provision
   data:
     role: Bad               # Name der Rolle, meist der Raum
     device_id: 0123abcd...  # der Shelly (Geräteauswahl)
     # Pro 4PM: ein Raum je Ausgang, Thermostat-Eingang je Raum (null = keiner)
     # rooms: [Bad, Kueche, Schlafen, Flur]
     # inputs: [0, 1, null, null]
     # cycle_s: 1200, min_on_s: 180, min_off_s: 180, fallback_duty_pct: 35,
     # fallback_min_pct: 15, fallback_max_pct: 60, learn_min_h: 12,
     # hb_timeout_s: 600, boot_grace_s: 300, watchdog_min: 5
   ```

   Die Antwort listet, was geändert wurde. YAAC legt die virtuellen Komponenten an (Tastgrad
   je Raum ab `number:200`, dann Heartbeat und Rückfall-Boolean), setzt `initial_state: off`
   und entkoppelte Thermostat-Eingänge, lädt das Skript mit dem `CFG` der Rolle hoch,
   aktiviert und startet es und legt den Watchdog-Zeitplan an. Ein zweiter Aufruf ändert
   nichts; nach einem YAAC-Update mit neuer Skript-Version (`FBH_VERSION`) lädt er das neue
   Skript hoch.
4. Falls die neuen Zahl-Entitäten nicht erscheinen, den Shelly-Eintrag neu laden, dann den
   Plan verdrahten (siehe [Home Assistant und YAAC](#home-assistant-und-yaac)).

YAAC speichert die Rolle (Ausgänge, Raumnamen, Eingänge, Zeiten, Gerät, Skript-Version; kein
Passwort) in `.storage/yaac.shelly_devices` und in der Diagnose. Es prüft jeden Shelly
2 Minuten nach dem Start und dann alle 12 Stunden; ein gestopptes oder veraltetes Skript
meldet eine Reparatur. `yaac.shelly_check` prüft auf Anfrage, `yaac.shelly_export` schreibt
eine Geräteliste für die Dokumentation (`config/yaac_shelly/devices.md` und `devices.json`).

YAAC überwacht außerdem das Boolean „FBH fallback“ jedes Geräts, das in der Shelly-Integration
ist (Entität des virtuellen Booleans, `binary_sensor`). Bleibt es länger als 5 Minuten `on`
(Herzschlag fehlt, der Raum folgt seinem Thermostat-Eingang) oder `unavailable`, erzeugt YAAC
die Reparatur-Meldung „Rückfallbetrieb“ bzw. „nicht erreichbar“ und schreibt einen Eintrag
(Art `shelly`) ins Ereignisprotokoll; die Meldung verschwindet, wenn der Shelly wieder im
Normalbetrieb ist. Die 5 Minuten decken einen Neustart von Home Assistant oder YAAC ab. Geräte,
die nicht in der Shelly-Integration sind, werden nicht überwacht.

Die Prüfung liest auch die gelernten Rückfall-Tastgrade (`fallback` in der Antwort, je Kanal:
`average`, `hours`, `learned`, `fallback_duty` = was das Skript jetzt fahren würde,
`thermostat`) und behält das letzte Ergebnis im Speicher; der Export zeigt es in der Spalte
*Fallback duty* (z. B. `27.4 % learned (27.4 % avg, 40 h)` oder `35 % fixed (learning 4 h)`).
Ein neues Gerät nach einem Tausch lernt von vorn.

## Gerät tauschen

Bei einem defekten Shelly (oder Tausch gegen einen neueren); nichts muss notiert werden:

1. Den neuen Shelly wie den alten verdrahten und ins WLAN bringen.
2. In Home Assistant zur Shelly-Integration hinzufügen (mit Passwort, falls gesetzt).
3. Entwicklerwerkzeuge → Aktionen → **YAAC: Shelly: Gerät tauschen** (`yaac.shelly_replace`):
   `role` = die Rolle des alten Geräts (z. B. `Bad`), `device_id` = der neue Shelly.
4. Antwort prüfen: `uploaded: true`, `entities` listet die übernommenen Entitäts-IDs. Oder
   `yaac.shelly_check` aufrufen – `problems` muss leer sein.
5. Das alte Gerät unter Einstellungen → Geräte → Shelly löschen.

YAAC lädt das Skript mit der gespeicherten Rolle hoch, legt virtuelle Komponenten und
Einstellungen neu an und gibt den Tastgrad-, Heartbeat- und Rückfall-Entitäten des neuen
Geräts die Entitäts-IDs der alten, damit die Pläne ohne Änderung weiterlaufen. Noch
vorhandene alte Entitäten werden entfernt. Die Historie der Rolle hält alte und neue MAC fest.

## Einrichtung von Hand

Ohne YAAC (oder um zu sehen, was die Aktion tut):

```sh
python shelly/upload_fbh.py 192.168.1.50 --role Bad                        # 1PM, Eingang SW1
python shelly/upload_fbh.py 192.168.1.50 --role Verteiler \
    --rooms Bad Kueche Schlafen Flur --inputs 0 1 - -                       # Pro 4PM
python shelly/upload_fbh.py 192.168.1.50 --role Bad --check
```

Das Werkzeug (nur Standardbibliothek, `--password` für Digest-Authentifizierung, Zeiten als
`--cycle-s 900` usw.) führt denselben Code aus wie die YAAC-Aktion
(`custom_components/yaac/engine/shelly_fbh.py`), speichert aber keine Rolle.

## Einrichtung im Detail

### 1. Virtuelle Komponenten

Standardbelegung für 4 Kanäle (IDs 200–209):

| Komponente | Name | Konfiguration | Geschrieben von |
| --- | --- | --- | --- |
| `number:200`…`203` | FBH duty 1…4 | 0–100, `persisted: true`, Ansicht Feld, Einheit % | Home Assistant (Tastgrad) |
| `number:204` | FBH heartbeat | `persisted: false`, Ansicht Feld | Home Assistant, alle 60 s |
| `boolean:205` | FBH fallback | Ansicht Label | Skript (true = Rückfallebene) |
| `number:206`…`209` | FBH setpoint 1…4 | 0–40 °C, `persisted: true`, Schritt 0,1 | Home Assistant (wirksamer Sollwert) |

`yaac.shelly_provision` und `upload_fbh.py` legen sie an. Die curl-Befehle für Hand stehen in der
[englischen Anleitung](README.md#1-virtual-components). Ein Gerät hat höchstens 10
virtuelle Komponenten (Firmware 2.2 zählt ein geräteweites Budget).

### 2. Konfiguration

YAAC und `upload_fbh.py` schreiben den `CFG`-Block oben in `fbh_pwm.js` aus der Rolle; von Hand anpassen:

```js
channels: [
  { sw: 0, duty: 200, input: 0, name: "Bad" },        // folgt SW1 in der Rückfallebene
  { sw: 1, duty: 201, input: 1, name: "Küche" },
  { sw: 2, duty: 202, input: null, name: "Schlafen" }, // gelernter Tastgrad in der Rückfallebene
  { sw: 3, duty: "kvs:fbh_duty_3", input: null, name: "Flur" } // Tastgrad aus dem KVS
],
heartbeat: 204,   // oder "kvs:fbh_hb"
mode_bool: 205,   // oder null
```

Das Skript muss reines ASCII bleiben (Umlaute in Namen als `ue` usw. schreiben; der
Upload teilt nach Bytes). Die Tabelle aller Schlüssel steht in der
[englischen Anleitung](README.md#2-configuration): Zyklus, Mindestzeiten, 5/95-%-Grenzen,
Heartbeat-Timeout, Startfrist, Rückfall-Tastgrad und Lernen (`learn`, `learn_min_h` 12,
`learn_span_h` 72, `fallback_min_pct` / `fallback_max_pct` 15 / 60), Tick, `toggle_after`-Reserve und
Haltezeit, KVS-Muster, Antriebsprüfung, `auto_config` und Watchdog.

Eine fehlende oder ungültige Tastgrad-Quelle zählt als Rückfall-Tastgrad (gelernt oder
`fallback_duty_pct`). KVS-Quellen
(`kvs:<key>`, ohne Punkt im Schlüssel) werden mit einem `KVS.GetMany` pro Tick gelesen;
Zahlen oder Zahl-Strings. Home Assistant kann sie mit einem `rest_command` auf
`/rpc/KVS.Set?key=fbh_duty_3&value=40` schreiben.

### 3. Hochladen von Hand

`python shelly/upload_fbh.py HOST --role NAME …` (siehe oben) oder mit curl
(`--digest -u admin:PASSWORT`): `Script.Create` (`{"name":"yaac_fbh_pwm"}`),
`Script.PutCode` (`{"id":1,"code":"…","append":false}`, dann Stücke ≤ 1 KB mit
`"append":true`), `Script.SetConfig` (`{"id":1,"config":{"enable":true}}`), `Script.Start`
(`{"id":1}`). Die Weboberfläche (Scripts → Create script → einfügen → Save → Start, „Run on
startup“) geht auch.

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
| `Shelly.emitEvent` | Event-Entität des Skripts mit den Typen `fbh_mode`, `fbh_actuator_fault`, `fbh_actuator_ok`, `fbh_actuator_count_changed`, `fbh_actuator_overload`, `fbh_ble_off` |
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
Heartbeat-Verlust mit Eingang folgen und festem Tastgrad, den gelernten Rückfall-Tastgrad
(Stundenmittel, Anlernzeit, Begrenzung, gleitender Mittelwert, KVS-Schreibvorgänge, Neustart), Rückkehr, Start ohne Heartbeat,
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
11. Einrichtung auf einem 1PM Gen4 (`yaac.shelly_provision` mit Authentifizierung an):
    Digest-Anmeldung, Seiten von `Shelly.GetComponents`, `Virtual.Add` IDs 200–202,
    `Input.SetConfig` Typ switch, `Switch.SetConfig` `in_mode: detached`, der KVS-Text
    `yaac_fbh_meta`, ein zweiter Aufruf ändert nichts, ein gestopptes Skript wird gestartet.
12. `yaac.shelly_replace` auf einem zweiten 1PM: die Entitäten des neuen Geräts bekommen die
    alten Entitäts-IDs (Unique-IDs `<mac>-number:200-…`), der Plan schreibt ohne Änderung weiter.
13. `KVS.Set` / `KVS.Get` des Texts `yaac_fbh_learn` aus dem Skript und sein Wert nach einem
    Stromausfall (Flash); `try`/`catch` um `JSON.parse` auf der Firmware.
