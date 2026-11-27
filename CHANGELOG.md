# Changelog

## [Unreleased]

### Neu
- Online parametrieren: Bausteineigenschaften und Eingangskonstanten im Online-Modus ändern, Logikbausteine ohne Neustart (`yaac/tune`).
- Handbetrieb je Ausgang: im Plan gespeichert, Markierung „HAND“, optional als HA-`switch`/`number` bedienbar (`yaac/hand`).
- Klima: `OUT_REAL` → `climate.set_temperature`, `IN_BOOL` mit `match`; Beispiel Sollwert nach Außentemperatur.
- Canvas: Schatten an Drahtbrücken, Live-Werte an verdrahteten Eingängen.

## [0.8.0]

### Neu
- Ausgänge als `sensor`/`binary_sensor` freigeben.
- Notiz-Baustein (NOTE).
- HACS-Metadaten, README mit Screenshots, GitHub Actions (CI, hassfest, HACS, Release).

## Phasen 0–7

Engine, Bausteinbibliothek, Editor, Planverwaltung, Wetter-Vorhersage und Online-Modus mit Forces – siehe [PROJECT_PLAN.md](PROJECT_PLAN.md).
