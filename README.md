# YAAC – Yet Another Automation Canvas

Grafischer Funktionsplan-Editor (FUP/FBD) für Home Assistant. Bausteine wie UND, Vergleicher, Zeitglieder, Rampe oder PID-Regler werden auf einer Zeichenfläche verdrahtet und laufen als eigene Engine direkt in Home Assistant – ohne YAML-Automationen.

![Editor](docs/editor.png)

## Funktionen

- **Editor im HA-Seitenmenü:** Bausteine aus der Bibliothek ziehen, verdrahten (mit Typprüfung BOOL/REAL), Abzweigungen, Negation an BOOL-Eingängen, Rückkopplung mit einem Takt Verzögerung, Undo/Redo, Kopieren/Einfügen, Konstanten direkt am Eingang.
- **Bausteine:** Logik, Vergleich, Mathematik, Auswahl, Zeitglieder (TON/TOF/TP), Flanken, Speicher (RS/SR), Rampe, PT1, PID, Mittelwert, Wetter-Vorhersage (stündliche Historie + Forecast), Ein-/Ausgänge für Entitäten, Notizen.
- **Online-Modus:** Live-Werte an allen Ausgängen, BOOL-Drähte grün bei 1, Status pro Baustein. Ausgänge lassen sich forcen (festhalten) und wieder freigeben; Forces werden nicht gespeichert. Live-Werte auch an verdrahteten Eingängen.
- **Handbetrieb:** Jeder Bausteinausgang kann auf Hand gestellt werden (Wert fest vorgeben, im Plan gespeichert, übersteht Neustarts; Markierung „HAND“). Optional in HA bedienbar: `switch` „… Hand“ und `number`/`switch` „… Handwert“. Ein Force hat Vorrang vor Hand.
- **Ausgänge als Sensoren:** Jeder Bausteinausgang kann als `sensor` bzw. `binary_sensor` in HA freigegeben werden (Name und Einheit frei wählbar).
- **Planverwaltung:** Anlegen, Duplizieren, Löschen, Export/Import als JSON. Neue Pläne starten immer deaktiviert.
- **Ereignis- oder Zyklusbetrieb** pro Plan, Totband und Mindestabstand beim Schreiben, Ersatzwert bei ungültigem Eingang.
- **Klima:** `OUT_REAL` auf `climate.*` setzt die Solltemperatur; `IN_BOOL` mit `match` vergleicht Zustände (z. B. `heat`). Beispiel: `examples/sollwert_aussentemperatur.json` (Sollwert nach Außentemperatur mit Rampe und Erkennung manueller Änderungen).

![Online-Modus](docs/online.png)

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

Details zu Architektur und Phasen: [PROJECT_PLAN.md](PROJECT_PLAN.md).
