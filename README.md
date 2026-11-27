# YAAC – Yet Another Automation Canvas

Grafischer Funktionsplan-Editor (FUP/FBD) für Home Assistant. Bausteine wie UND, Vergleicher, Zeitglieder, Rampe oder PID-Regler werden auf einer Zeichenfläche verdrahtet und laufen als eigene Engine direkt in Home Assistant – ohne YAML-Automationen.

![Editor](docs/editor.png)

## Funktionen

- **Editor im HA-Seitenmenü:** Bausteine aus der Bibliothek ziehen, verdrahten (mit Typprüfung BOOL/REAL), Abzweigungen, Negation an BOOL-Eingängen, Rückkopplung mit einem Takt Verzögerung, Undo/Redo, Kopieren/Einfügen, Konstanten direkt am Eingang.
- **Bausteine:** Logik, Vergleich, Mathematik, Auswahl, Zeitglieder (TON/TOF/TP), Flanken, Speicher (RS/SR), Rampe, PT1, PID, Mittelwert, Wetter-Vorhersage (stündliche Historie + Forecast), Ein-/Ausgänge für Entitäten, Notizen.
- **Online-Modus:** Live-Werte an allen Ausgängen, BOOL-Drähte grün bei 1, Status pro Baustein. Ausgänge lassen sich forcen (festhalten) und wieder freigeben; Forces werden nicht gespeichert. Live-Werte auch an verdrahteten Eingängen.
- **Online parametrieren:** Im Online-Modus öffnet ein Doppelklick auf einen Baustein seine Eigenschaften, Konstanten an Eingängen lassen sich direkt anklicken. Änderungen an Logikbausteinen werden ohne Neustart übernommen (Zeitglieder, Rampen und Speicher behalten ihren Zustand) und sofort gespeichert; bei Ein-/Ausgängen startet der Plan neu.
- **Handbetrieb:** Jeder Bausteinausgang kann auf Hand gestellt werden (Wert fest vorgeben, im Plan gespeichert, übersteht Neustarts; Markierung „HAND“). Optional in HA bedienbar: `switch` „… Hand“ und `number`/`switch` „… Handwert“. Ein Force hat Vorrang vor Hand.
- **Ausgänge als Sensoren:** Jeder Bausteinausgang kann als `sensor` bzw. `binary_sensor` in HA freigegeben werden (Name und Einheit frei wählbar).
- **Planverwaltung:** Anlegen, Duplizieren, Löschen, Export/Import als JSON. Neue Pläne starten immer deaktiviert.
- **Ereignis- oder Zyklusbetrieb** pro Plan, Totband und Mindestabstand beim Schreiben, Ersatzwert bei ungültigem Eingang.
- **Klima:** `OUT_REAL` auf `climate.*` setzt die Solltemperatur; `IN_BOOL` mit `match` vergleicht Zustände (z. B. `heat`). Beispiel: `examples/sollwert_aussentemperatur.json` (Sollwert nach Außentemperatur mit Rampe und Erkennung manueller Änderungen).

![Online-Modus](docs/online.png)

### Vorrang der Werte

| Priorität | Quelle | gespeichert |
| --- | --- | --- |
| 1 | Force (Online-Modus) | nein |
| 2 | Hand (Editor, Online-Popup oder HA-Entität) | ja |
| 3 | Automatik (berechneter Wert) | – |

## Beispiele

Unter `examples/` liegen importierbare Pläne (Plan-Liste → JSON importieren):

- `ramp.json` – einfache Rampe auf eine Test-Entität.
- `sollwert_aussentemperatur.json` – Raumsollwert 23 °C bei ≤ 6 °C bis 19 °C bei ≥ 26 °C Außentemperatur (Mittel aus 12 h Historie + 12 h Vorhersage), mit Rampe; manuelle Änderungen am Thermostat pausieren die Automatik für 4 h, geschrieben wird nur im Modus `heat`.

## Installation

### HACS (Custom Repository)

1. HACS → Integrationen → Menü → *Benutzerdefinierte Repositories* → `https://github.com/schwabo-deluxe/yaac`, Kategorie *Integration*.
2. *YAAC* installieren und Home Assistant neu starten.
3. Einstellungen → Geräte & Dienste → *Integration hinzufügen* → **YAAC**.

### Manuell

Den Ordner `custom_components/yaac` nach `<config>/custom_components/yaac` kopieren, HA neu starten, Integration hinzufügen.

Danach erscheint **YAAC** im Seitenmenü (nur für Administratoren).

## Schreibschutz für Tests

Die Integrationsoption **„Only write to *.yaac_test_* entities“** (`dev_only_test_entities`, Standard: an) lässt Pläne nur auf Entitäten schreiben, deren ID `yaac_test_` enthält, z. B. `input_number.yaac_test_out`. Andere Ziele werden blockiert und als Warnung am Plan angezeigt. Für den produktiven Betrieb die Option in den Integrationsoptionen abschalten.

## Bedienung (Kurzfassung)

| Aktion | Bedienung |
| --- | --- |
| Baustein einfügen | aus der Bibliothek ziehen |
| Verdrahten | von Ausgang zu Eingang ziehen (oder umgekehrt) |
| Eigenschaften | Doppelklick oder Enter |
| BOOL-Eingang negieren | Doppelklick auf den Eingang |
| Verschieben der Ansicht | mittlere Maustaste oder Leertaste + Ziehen |
| Einpassen | `F` |
| Speichern | `Strg+S` |
| Forcen / Hand (Online) | Ausgang anklicken |
| Hand (Editor) | Eigenschaften → Handbetrieb |
| Blatt anlegen / umbenennen | `+` in der Reiterleiste / Doppelklick auf den Reiter |
| Auswahl auf anderes Blatt | Reiterleiste → „Auswahl verschieben nach …“ |
| Zum Verweisziel springen | Beschriftung unter dem Seitenverweis anklicken |

### Gruppen, Pläne, Blätter, Seitenverweise

Links steht der Navigator: **Gruppe ▸ Plan ▸ Blätter**. Die Gruppe wird in den Planeinstellungen gesetzt (z. B. „Globale Regelungen“, „Raumregelung“). Ein Plan läuft eigenständig, seine Blätter sind nur Seiten zur Gliederung.

Seitenverweise verbinden Signale über Blätter und Pläne hinweg: `REF_OUT` (`---|>`) veröffentlicht einen Wert unter einem Namen, jeder `REF_IN` (`|>---`) mit gleichem Namen erhält ihn. Ein Name darf nur einen `REF_OUT` haben. Läuft keine Quelle, ist der Eingang ungültig.

## Geplant

- **Seitenverweise:** Signale zwischen Blättern verbinden (Ausgang `---|>`, Eingang `|>---`), z. B. Sollwertverschiebung einmal global berechnen und in mehreren Raum-Blättern nutzen.
- **Blätter, Seiten und Gruppen** in der Planliste, z. B. *Globale Regelungen* (Sollwert von Außentemperatur, Jalousie nach Einstrahlung) und *Raumregelung* (je Raum Blätter für Temperatur, Jalousie, Beleuchtung).

## Entwicklung

```
frontend/              Lit + TypeScript, Vite (Build nach custom_components/yaac/frontend/)
custom_components/yaac/
  engine/, blocks/     HA-freie Engine und Bausteine (pytest, FakeClock)
  websocket.py, ...    dünne HA-Schicht
tests/engine           Engine-Tests        → pytest
tests/integration      HA-Integrationstests → scripts/test-ha.ps1
```

- Frontend: `cd frontend && npm ci && npm test && npm run build`, Dev-Seite mit Mock-Backend: `npm run dev`.
- Python: `pytest`, `ruff check .`, `mypy`.
- Katalog für Frontend-Tests neu erzeugen: `python scripts/export_catalog.py`.

Details zu Architektur und Phasen: [PROJECT_PLAN.md](PROJECT_PLAN.md), Änderungen: [CHANGELOG.md](CHANGELOG.md).

## Status

Entwurf / Vorabversion (0.x). Formate und Bausteine können sich noch ändern; Pläne vor Updates exportieren.

## Lizenz

[MIT](LICENSE)
