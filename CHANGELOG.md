# Changelog

## [Unreleased]

## [0.10.0] – 2026-11-27

### Neu
- Blätter (Seiten) je Plan mit Reiterleiste; Gruppen für Pläne; Navigator links (Gruppe ▸ Plan ▸ Blätter).
- Seitenverweise `REF_OUT_*` / `REF_IN_*` über Blätter und Pläne, Zielanzeige mit Sprung, ws `yaac/refs`.
- SEL online: Schalterhebel zeigt auf den gewählten Eingang, dessen Beschriftung grün.
- Snippets: Auswahl als Snippet speichern (in HA), in der Bibliothek ziehen oder klicken zum Einfügen; ws `yaac/snippets/*`.
- „Anordnen“ (Taste A): Signalfluss-Layout (Hauptpfad gerade, Nebenlogik darunter), erneut klicken probiert die nächste Variante (Strg+Z zurück).
- Zeit-Bausteine: `CLOCK`, `TIME_WINDOW` (auch über Mitternacht), `SCHEDULE` (Wochenprogramm mit Tabelle), `SUN` (Tag/Nacht mit Versatz, Sonnenhöhe, Auf-/Untergang). Zeitzone und Standort aus HA.
- Mathe: `ROUND`, `ABS`; neue Sektion „Mathe erweitert“ (eingeklappt): `SIGN`, `SQRT`, `POW`, `EXP`, `LN`, `LOG10`, `MOD`, `SIN`, `COS`, `ATAN2`, `HYPOT`, `INTERP` (Kennlinie), `DEWPOINT`.
- Backtest-Backend: ws `yaac/replay` rechnet gespeicherte oder ungespeicherte Pläne auf Recorder-Historie (Seitenverweise über den Quellplan, Vorhersage aus Messwerten), schreibt nichts.
- FORECAST mit 0 h zurück und 0 h voraus liefert den aktuellen Wert.

### Geändert
- Seitenverweise als kompakte Dreiecke `|>---` / `---|>`.
- Navigator klappt sanft auf und zu; Bibliotheks-Sektionen auf- und zuklappbar.
- Entitäten-Auswahl so breit wie der längste Eintrag.
- Canvas schneller bei vielen Bausteinen (Brückenschatten ohne Filter, Live-Ebene nur bei Änderungen).
- README auf Englisch.

## [0.9.0] – 2026-11-27

Erste veröffentlichte Version (0.8.0 wurde nie getaggt). Lizenz: MIT.

### Neu
- Online parametrieren: Bausteineigenschaften und Eingangskonstanten im Online-Modus ändern, Logikbausteine ohne Neustart (`yaac/tune`).
- Handbetrieb je Ausgang: im Plan gespeichert, Markierung „HAND“, optional als HA-`switch`/`number` bedienbar (`yaac/hand`).
- Klima: `OUT_REAL` → `climate.set_temperature`, `IN_BOOL` mit `match`; Beispiel Sollwert nach Außentemperatur.
- Canvas: Schatten an Drahtbrücken, Live-Werte an verdrahteten Eingängen, Pfeile und Pfeiltasten verschieben die Senkrechte des gewählten Drahts.
- Dialoge: verschiebbar, halbtransparent, schließen bei Klick daneben; SCALE-Kennlinie mit Fadenkreuz und Live-Punkt.

## [0.8.0]

### Neu
- Ausgänge als `sensor`/`binary_sensor` freigeben.
- Notiz-Baustein (NOTE).
- HACS-Metadaten, README mit Screenshots, GitHub Actions (CI, hassfest, HACS, Release).

## Phasen 0–7

Engine, Bausteinbibliothek, Editor, Planverwaltung, Wetter-Vorhersage und Online-Modus mit Forces – siehe [PROJECT_PLAN.md](PROJECT_PLAN.md).
