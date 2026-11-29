const mn = "yaac-undo:";
const go = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), cs = (o) => `${o.from[0]}.${o.from[1]}>${o.to[0]}.${o.to[1]}`;
function Fe(o) {
  return Array.isArray(o) ? `[${o.map(Fe).join(",")}]` : o && typeof o == "object" ? `{${Object.keys(o).filter((t) => o[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Fe(o[t])}`).join(",")}}` : JSON.stringify(o);
}
function vo(o) {
  let t = 3735928559, e = 1103547991;
  for (let s = 0; s < o.length; s++) {
    const n = o.charCodeAt(s);
    t = Math.imul(t ^ n, 2654435761), e = Math.imul(e ^ n, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function Us(o) {
  return Object.fromEntries(Object.entries(o).filter(([t]) => !go.has(t)));
}
function fi(o) {
  const t = Object.fromEntries(o.blocks.map((s) => [s.id, s])), e = Object.fromEntries(o.wires.map((s) => [cs(s), s]));
  return vo(Fe({ f: Us(o), b: t, w: e }));
}
function Ss(o, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(o), ...Object.keys(t)])) {
    const n = o[s] === void 0 ? null : o[s], i = t[s] === void 0 ? null : t[s];
    Fe(n) !== Fe(i) && (e[s] = [structuredClone(n), structuredClone(i)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function xo(o, t) {
  const e = {}, s = Ss(Object.fromEntries(o.blocks.map((a) => [a.id, a])), Object.fromEntries(t.blocks.map((a) => [a.id, a]))), n = Ss(Object.fromEntries(o.wires.map((a) => [cs(a), a])), Object.fromEntries(t.wires.map((a) => [cs(a), a]))), i = Ss(Us(o), Us(t));
  return s && (e.b = s), n && (e.w = n), i && (e.f = i), e;
}
function yn(o, t, e) {
  const s = (i, a, r) => {
    for (const [l, c] of Object.entries(r ?? {})) {
      const d = c[e], p = i.findIndex((m) => a(m) === l);
      if (!d)
        p >= 0 && i.splice(p, 1);
      else if (p >= 0) {
        const m = i[p];
        for (const f of Object.keys(m)) delete m[f];
        Object.assign(m, structuredClone(d));
      } else i.push(structuredClone(d));
    }
  };
  s(o.blocks, (i) => i.id, t.b), s(o.wires, cs, t.w);
  const n = o;
  for (const [i, a] of Object.entries(t.f ?? {})) {
    const r = a[e];
    r === null ? delete n[i] : n[i] = structuredClone(r);
  }
}
class bo {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    yn(t.plan, this.step.d, 1);
  }
  undo(t) {
    yn(t.plan, this.step.d, 0);
  }
}
class $o {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return mn + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let s = e.steps.map((n) => n.h).lastIndexOf(fi(t)) + 1;
    return !s && e.saved && e.saved.rev === t.rev && (s = e.saved.n), e.steps.slice(0, s);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const s = Date.now();
    let n = t.filter((r) => s - r.t < 2592e6).slice(-200), i = t.length - n.length;
    const a = () => {
      const r = e && e.n - i > 0 ? { ...e, n: e.n - i } : void 0;
      return JSON.stringify({ steps: n, saved: r });
    };
    for (; n.length && a().length > 6e5; ) {
      const r = Math.ceil(n.length / 4);
      n = n.slice(r), i += r;
    }
    for (let r = 0; r < 3; r++)
      try {
        n.length ? this.storage.setItem(this.key, a()) : this.storage.removeItem(this.key), this.prune();
        return;
      } catch {
        if (r === 0) this.prune(1);
        else {
          const l = Math.ceil(n.length / 2);
          n = n.slice(l), i += l;
        }
      }
  }
  /** Keep the histories of the most recently edited plans only. */
  prune(t = 20) {
    var s;
    const e = [];
    for (let n = 0; n < this.storage.length; n++) {
      const i = this.storage.key(n);
      if (!(!(i != null && i.startsWith(mn)) || i === this.key))
        try {
          const a = JSON.parse(this.storage.getItem(i)).steps;
          e.push({ key: i, t: ((s = a.at(-1)) == null ? void 0 : s.t) ?? 0 });
        } catch {
          e.push({ key: i, t: 0 });
        }
    }
    e.sort((n, i) => i.t - n.t);
    for (const { key: n } of e.slice(Math.max(0, t - 1))) this.storage.removeItem(n);
  }
}
const ko = {
  "0 (off)": "0 (aus)",
  "1 (on)": "1 (an)",
  "1 force active": "1 Force aktiv",
  Active: "Aktiv",
  "Add blocks": "Bausteine hinzufügen",
  "Add input": "Eingang hinzufügen",
  "Add input (max. {n})": "Eingang hinzufügen (max. {n})",
  "Add sheet": "Blatt hinzufügen",
  "Advanced math": "Mathe erweitert",
  "all entities": "alle Entitäten",
  "Already connected": "Bereits verbunden",
  Analog: "Analog",
  Apply: "Übernehmen",
  Arrange: "Anordnen",
  "Arrange (A): selection or whole sheet; click again = next variant": "Anordnen (A): Auswahl oder ganzes Blatt; erneut klicken = nächste Variante",
  "Arrange ({name})": "Anordnen ({name})",
  "Arrangement {i}/{n}: {name}": "Anordnung {i}/{n}: {name}",
  "At least {n}": "Mindestens {n}",
  "At most {n}": "Höchstens {n}",
  Automatic: "Automatik",
  Cancel: "Abbrechen",
  Change: "Ändern",
  "Change sheets": "Blätter ändern",
  "Change wires": "Drähte ändern",
  Characteristic: "Kennlinie",
  "Choose plan": "Plan wählen",
  "Click: change": "Klicken: ändern",
  "Click: release all": "Klicken: alle freigeben",
  "Click: select · drag: branch · Alt+drag: move junction": "Klicken: auswählen · Ziehen: abzweigen · Alt+Ziehen: Abzweigung verschieben",
  "Click: show · double-click: rename": "Klick: anzeigen · Doppelklick: umbenennen",
  "Click: toggle": "Klicken: umschalten",
  "Collapse navigator": "Navigator einklappen",
  Comment: "Kommentar",
  Compare: "Vergleich",
  "Conflict: the plan was changed elsewhere – please reload": "Konflikt: Plan wurde anderswo geändert – bitte neu laden",
  Constant: "Konstante",
  "Constant {name} = {value}": "Konstante {name} = {value}",
  "Constant {port}: empty = default, Enter applies, Esc cancels": "Konstante {port}: leer = Standardwert, Enter übernimmt, Esc bricht ab",
  "Constants at inputs": "Konstanten an Eingängen",
  Control: "Regler",
  "Controllable in HA": "In HA bedienbar",
  Conversion: "Umwandlung",
  "Copy created – save to create it": "Kopie erstellt – zum Anlegen speichern",
  current: "aktuell",
  Cycle: "Zyklus",
  "Cycle time": "Zykluszeit",
  daily: "täglich",
  default: "Standard",
  "Default {value}": "Standard {value}",
  Delete: "Löschen",
  "Delete blocks": "Bausteine löschen",
  "Delete empty sheet": "Leeres Blatt löschen",
  "Delete plan": "Plan löschen",
  "Delete plan “{name}” permanently?": "Plan „{name}“ endgültig löschen?",
  "Delete row": "Zeile löschen",
  "Delete selection (Del)": "Auswahl löschen (Entf)",
  "Delete sheet": "Blatt löschen",
  "Delete snippet": "Snippet löschen",
  "Delete snippet “{name}” permanently?": "Snippet „{name}“ endgültig löschen?",
  "Delete wire": "Draht löschen",
  "Delete wires": "Drähte löschen",
  "Demo ({n} blocks)": "Demo ({n} Bausteine)",
  "Random ({n} blocks, seed {seed})": "Zufall ({n} Bausteine, Seed {seed})",
  "Discard unsaved changes?": "Ungespeicherte Änderungen verwerfen?",
  "Discard unsaved plan?": "Ungespeicherten Plan verwerfen?",
  "Double-click: negate": "Doppelklick: negieren",
  "Double-click: rename · click target: jump": "Doppelklick: Name ändern · Klick auf Ziel: springen",
  "Drag blocks here from the library": "Bausteine aus der Bibliothek hierher ziehen",
  Duplicate: "Duplizieren",
  "e.g. sensor.temperature": "z. B. sensor.temperatur",
  "e.g. setpoint_living": "z. B. sollwert_wohnen",
  Edit: "Bearbeiten",
  "empty = state": "leer = Zustand",
  "Empty plan": "Leerer Plan",
  "empty: hold last value": "leer: letzten Wert halten",
  "End manual mode (automatic)": "Handbetrieb beenden (Automatik)",
  "Entity does not exist in Home Assistant": "Entität existiert in Home Assistant nicht",
  "entity ID follows the name": "Entität-ID folgt dem Namen",
  Error: "Fehler",
  "Error in block": "Fehler im Baustein",
  "Evaluates only when an input changes or a timer block wakes up.": "Rechnet nur, wenn sich ein Eingang ändert oder ein Zeitbaustein weckt.",
  "Evaluates the whole plan at a fixed interval.": "Rechnet den ganzen Plan in festem Takt.",
  Event: "Ereignis",
  "Export as JSON": "Als JSON exportieren",
  "Expose as HA sensor": "Als HA-Sensor freigeben",
  "feedback, delayed by 1 step": "Rückkopplung, 1 Takt verzögert",
  "File contains no YAAC plan": "Datei enthält keinen YAAC-Plan",
  "First 100 matches": "Erste 100 Treffer",
  "first input straight": "erster Eingang durchgehend",
  "Fit (F)": "Einpassen (F)",
  Force: "Forcen",
  "Force this value": "Wert festhalten",
  "Force to 0 (false)": "Auf 0 (false) festhalten",
  "Force to 1 (true)": "Auf 1 (true) festhalten",
  General: "Allgemein",
  "Green dot: current value.": "Grüner Punkt: aktueller Wert.",
  Group: "Gruppe",
  "Hover over the chart: IN → OUT.": "Maus über das Diagramm: IN → OUT.",
  "Import JSON": "JSON importieren",
  "IN_MIN and IN_MAX must differ.": "IN_MIN und IN_MAX müssen verschieden sein.",
  "Inputs/outputs": "Ein-/Ausgänge",
  "My blocks": "Eigene Bausteine",
  "Invalid choice": "Ungültige Auswahl",
  "Invalid: input or output without a valid value": "Ungültig: Eingang oder Ausgang ohne gültigen Wert",
  "Junction of {net} – drag to move, double-click: automatic": "Abzweigung von {net} – ziehen zum Verschieben, Doppelklick: automatisch",
  Logic: "Logik",
  MANUAL: "HAND",
  Manual: "Hand",
  "Manual 0": "Hand 0",
  "Manual 1": "Hand 1",
  "Manual mode": "Handbetrieb",
  "Manual mode with 0 (saved)": "Handbetrieb mit 0 (wird gespeichert)",
  "Manual mode with 1 (saved)": "Handbetrieb mit 1 (wird gespeichert)",
  "Manual mode with the entered value (saved)": "Handbetrieb mit dem eingegebenen Wert (wird gespeichert)",
  "Manual mode: {ports}": "Handbetrieb: {ports}",
  "Manual value": "Handwert",
  "Manual value 1": "Handwert 1",
  Math: "Mathe",
  Mode: "Modus",
  Move: "Verschieben",
  "Move junction": "Abzweigung verschieben",
  "Move left": "Nach links",
  "Move right": "Nach rechts",
  "Move selection to another sheet": "Auswahl auf anderes Blatt verschieben",
  "Move selection to …": "Auswahl verschieben nach …",
  "Move sheet": "Blatt verschieben",
  "Move to other sheet": "Auf anderes Blatt",
  "Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)": "Nach oben/unten ziehen verschiebt die waagrechte Strecke (Pfeiltasten ↑/↓, Umschalt = 5 Raster; Doppelklick = automatisch)",
  "Move wire": "Draht verschieben",
  "Drag sideways to move the vertical segment (arrow keys ←/→, Shift = 5 grid steps; double-click = automatic)": "Seitlich ziehen verschiebt die senkrechte Strecke (Pfeiltasten ←/→, Umschalt = 5 Raster; Doppelklick = automatisch)",
  Name: "Name",
  "Name (empty = plan, block, output)": "Name (leer = Plan, Baustein, Ausgang)",
  "Name missing": "Name fehlt",
  Negate: "Negieren",
  new: "neu",
  New: "Neu",
  "New plan": "Neuer Plan",
  "New plans start disabled. Can be enabled after the first save.": "Neue Pläne starten deaktiviert. Nach dem ersten Speichern aktivierbar.",
  "No counterpart for this reference": "Kein Gegenstück zu diesem Verweis",
  "No matching entity": "Keine passende Entität",
  "no name": "kein Name",
  "Not a number": "Keine Zahl",
  "Not a valid JSON file": "Keine gültige JSON-Datei",
  "Not saved": "Nicht gespeichert",
  "Note – double-click to edit": "Notiz – Doppelklick zum Bearbeiten",
  Notes: "Notizen",
  "Nothing found": "Nichts gefunden",
  "Nothing to arrange": "Nichts anzuordnen",
  "Online: live values, click an output to force it": "Online: Live-Werte, Ausgang anklicken zum Forcen",
  "Output forced": "Ausgang geforct",
  "Output is at the manual value": "Ausgang steht auf dem Handwert",
  "Overwrite snippet “{name}”?": "Snippet „{name}“ überschreiben?",
  Parameters: "Parameter",
  Paste: "Einfügen",
  "Plan deleted": "Plan gelöscht",
  "Plan is not running – no live values": "Plan läuft nicht – keine Live-Werte",
  "Plan runs in Home Assistant": "Plan läuft in Home Assistant",
  "Plan settings": "Planeinstellungen",
  "Plan was deleted": "Plan wurde gelöscht",
  Plans: "Pläne",
  Properties: "Eigenschaften",
  "Properties (double-click, Enter)": "Eigenschaften (Doppelklick, Enter)",
  "Properties {id}": "Eigenschaften {id}",
  "Redo (Ctrl+Y)": "Wiederholen (Strg+Y)",
  Release: "Freigeben",
  "Remove force": "Force aufheben",
  "Remove input": "Eingang entfernen",
  "Remove last input": "Letzten Eingang entfernen",
  "Rename sheet": "Blatt umbenennen",
  Running: "Läuft",
  "Last working version": "Letzte lauffähige Version",
  "This version does not run – live values of the last working version": "Diese Version läuft nicht – Live-Werte der letzten lauffähigen Version",
  "This version fails, version {rev} (the last working one) runs until an edit runs.": "Diese Version wirft einen Fehler, Version {rev} (die letzte lauffähige) läuft, bis eine Änderung läuft.",
  Save: "Speichern",
  "Save (Ctrl+S)": "Speichern (Strg+S)",
  "Save first: manual mode changes the saved plan": "Erst speichern: Handbetrieb ändert den gespeicherten Plan",
  "Save selection as snippet": "Auswahl als Snippet speichern",
  "Save the plan first": "Plan zuerst speichern",
  "Saved (revision {rev})": "Gespeichert (Revision {rev})",
  "Saved (revision {rev}), {n} linked references renamed in other plans": "Gespeichert (Revision {rev}), {n} verknüpfte Verweise in anderen Plänen umbenannt",
  "Rename reference": "Verweis umbenennen",
  "Rename block": "Baustein umbenennen",
  "Timer running: {left} of {pt} left": "Timer läuft: noch {left} von {pt}",
  "Drag sideways to move this vertical segment (double-click = automatic)": "Seitlich ziehen verschiebt diese senkrechte Strecke (Doppelklick = automatisch)",
  "Only letters, digits and _": "Nur Buchstaben, Ziffern und _",
  "Block id already used": "Baustein-ID schon vergeben",
  "Block id (click to rename)": "Baustein-ID (klicken zum Umbenennen)",
  "Exposed outputs of this block become new HA entities after renaming.": "Veröffentlichte Ausgänge dieses Bausteins werden nach dem Umbenennen zu neuen HA-Entitäten.",
  "These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):": "Diese Verweis-Eingänge verwenden den alten Namen. Die ausgewählten mit umbenennen (andere Pläne werden beim Speichern geändert):",
  "Only this block": "Nur diesen Baustein",
  "Rename selected": "Ausgewählte umbenennen",
  "Search blocks": "Baustein suchen",
  "Next block…": "Nächster Baustein…",
  "No block takes {type}": "Kein Baustein nimmt {type}",
  "No block for {type} matches “{text}”": "Kein Baustein für {type} passt zu „{text}“",
  "Add block": "Baustein einfügen",
  "Select blocks first": "Erst Bausteine auswählen",
  Selection: "Auswahl",
  "Sheet 1": "Blatt 1",
  "Sheet is not empty": "Blatt ist nicht leer",
  "Sheet name": "Blattname",
  "Sheet {n}": "Blatt {n}",
  "Show navigator": "Navigator einblenden",
  "Shown below the block": "Wird unter dem Baustein angezeigt",
  "Signal flow": "Signalfluss",
  "Signal flow, compact": "Signalfluss, eng",
  "Signal flow, rows": "Signalfluss, in Reihen",
  "Signal flow, wide": "Signalfluss, weit",
  "Snippet from {n} blocks – name:": "Snippet aus {n} Bausteinen – Name:",
  "Snippet “{name}”": "Snippet „{name}“",
  "Snippet “{name}” inserted – wire its inputs/outputs": "Snippet „{name}“ eingefügt – Eingänge/Ausgänge noch verdrahten",
  "Snippet “{name}” saved": "Snippet „{name}“ gespeichert",
  Start: "Starten",
  "Start plan": "Plan starten",
  Stop: "Stoppen",
  "Stop plan": "Plan stoppen",
  Stopped: "Gestoppt",
  "Switch point": "Schaltpunkt",
  "switch “… Manual” + {kind} “… Manual value”": "switch „… Hand“ + {kind} „… Handwert“",
  "Takes effect on the next save.": "Wirkt beim nächsten Speichern.",
  Text: "Text",
  "Text of the note": "Text der Notiz",
  Title: "Überschrift",
  "e.g. Outdoor temperature": "z. B. Außentemperatur",
  Area: "Bereich",
  "Area – double-click to name": "Bereich – Doppelklick zum Benennen",
  "Expand area": "Bereich ausklappen",
  "Collapse area": "Bereich einklappen",
  "collapsed area, double-click: edit": "eingeklappter Bereich, Doppelklick: bearbeiten",
  "drag at the title or border, double-click: edit": "an Überschrift oder Rand ziehen, Doppelklick: bearbeiten",
  "Drag: resize": "Ziehen: Größe ändern",
  "The last sheet cannot be deleted": "Das letzte Blatt kann nicht gelöscht werden",
  "Theme: automatic": "Design: automatisch",
  "Theme: dark": "Design: dunkel",
  "Theme: light": "Design: hell",
  "Time & edges": "Zeit & Flanken",
  "Transparency 50 % (plan visible behind)": "Transparenz 50 % (Plan dahinter sichtbar)",
  "Two inputs": "Zwei Eingänge",
  "Two outputs": "Zwei Ausgänge",
  "Undo (Ctrl+Z)": "Rückgängig (Strg+Z)",
  "Unit, e.g. °C": "Einheit, z. B. °C",
  "Unknown mode": "Unbekannter Modus",
  "Unknown port": "Unbekannter Anschluss",
  "Unknown type {type}": "Unbekannter Typ {type}",
  "no entity": "keine Entität",
  "No entity chosen yet – double-click to pick one": "Noch keine Entität gewählt – Doppelklick zum Auswählen",
  Templates: "Vorlagen",
  "Snippet “{name}” inserted – pick entities for {n} marked blocks": "Snippet „{name}“ eingefügt – Entitäten für {n} markierte Bausteine wählen",
  "Unsaved changes: live values show the saved version": "Ungespeicherte Änderungen: Live-Werte zeigen den gespeicherten Stand",
  "Unsaved changes: save first": "Ungespeicherte Änderungen: erst speichern",
  "Unsaved changes: switch to edit mode and save first": "Ungespeicherte Änderungen: erst in den Bearbeiten-Modus und speichern",
  wired: "verdrahtet",
  "Zoom in": "Vergrößern",
  "Zoom out": "Verkleinern",
  "{arrow} {n} targets": "{arrow} {n} Ziele",
  "{a} → {b} needs a conversion block": "{a} → {b} braucht einen Umwandlungsbaustein",
  "{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).": "{id} hat keine Stundenvorhersage (weder weather.* noch ein Vorhersage-Attribut wie data, detailedHourly oder wh_period).",
  "{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.": "{id} liefert „{field}“ nur als Vorhersage, nicht als Zustand: für hours_back eine history_entity wählen oder hours_back = 0.",
  "{id}: applied (live)": "{id}: übernommen (live)",
  "{id}: applied, plan restarted": "{id}: übernommen, Plan neu gestartet",
  "{n} blocks": "{n} Bausteine",
  "{n} blocks – drag or click to insert": "{n} Bausteine – ziehen oder klicken zum Einfügen",
  "{n} forces active": "{n} Forces aktiv",
  "{n} matches": "{n} Treffer",
  "{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too": "{n} Draht/Drähte würden Blätter verbinden: erst durch Seitenverweise ersetzen oder mitverschieben",
  "{port} back to automatic": "{port} wieder Automatik",
  "{port} in manual mode": "{port} im Handbetrieb",
  "“{name}” imported – save to create it": "„{name}“ importiert – zum Anlegen speichern",
  "← no source!": "← keine Quelle!",
  "→ (unused)": "→ (unbenutzt)",
  "Show suggestions": "Vorschläge anzeigen",
  "No match – the text is used as typed": "Kein Treffer – der Text wird so übernommen",
  "No suggestions": "Keine Vorschläge",
  "Drop here for a new group": "Hier ablegen für neue Gruppe",
  "Name of the new group": "Name der neuen Gruppe",
  "“{name}” moved to {group}": "„{name}“ nach {group} verschoben",
  "Plan enabled": "Plan aktiviert",
  "Plan disabled": "Plan deaktiviert",
  Open: "Öffnen",
  Rename: "Umbenennen",
  "Plan settings…": "Plan-Einstellungen…",
  "Create copy": "Kopie erstellen",
  Disable: "Deaktivieren",
  Enable: "Aktivieren",
  Discard: "Verwerfen",
  "New plan in this group": "Neuer Plan in dieser Gruppe",
  "Rename group": "Gruppe umbenennen",
  "Import JSON…": "JSON importieren…",
  "{name} (copy)": "{name} (Kopie)",
  "Home Assistant log entries about entities of this plan": "Einträge im Home-Assistant-Log zu Entitäten dieses Plans",
  "HA log for this plan": "HA-Log zu diesem Plan",
  "Load the log again": "Log neu laden",
  Refresh: "Aktualisieren",
  "Mark as read": "Als gelesen markieren",
  Close: "Schließen",
  "Click to select the block": "Klicken wählt den Baustein aus",
  "{n}×": "{n}×",
  "Warnings and errors since the last Home Assistant start that name an entity of this plan.": "Warnungen und Fehler seit dem letzten Home-Assistant-Start, die eine Entität dieses Plans nennen.",
  Restart: "Neustart",
  "Keep state across HA restarts (retain)": "Zustand über HA-Neustarts behalten (remanent)",
  "Continues where it stopped (time while HA is off does not count)": "Macht dort weiter, wo er stand (Zeit, in der HA aus ist, zählt nicht)",
  "Starts from scratch after a restart": "Startet nach einem Neustart von vorn",
  "Double-click: edit block type": "Doppelklick: Bausteintyp bearbeiten",
  "Save as block type…": "Als Bausteintyp speichern…",
  "Edit block type": "Bausteintyp bearbeiten",
  "A block type with this id exists": "Ein Bausteintyp mit dieser ID existiert schon",
  "Save area as block type": "Bereich als Bausteintyp speichern",
  "Block type settings": "Bausteintyp-Einstellungen",
  "Block type settings…": "Bausteintyp-Einstellungen…",
  "Shown in the library under “My blocks” and on every instance.": "Erscheint in der Bibliothek unter „Eigene Bausteine“ und auf jeder Instanz.",
  Id: "ID",
  "Cannot be changed later.": "Kann später nicht geändert werden.",
  Description: "Beschreibung",
  "Replace the area with the new block": "Bereich durch den neuen Baustein ersetzen",
  "The area's input and output connections become the block's ports.": "Die Ein- und Ausgangs-Anschlüsse des Bereichs werden zu den Anschlüssen des Bausteins.",
  "Used by": "Verwendet von",
  "{id}: blocks with entities or references cannot be inside a block type – wire them to its connections": "{id}: Bausteine mit Entitäten oder Verweisen dürfen nicht in einem Bausteintyp liegen – verdrahte sie mit seinen Anschlüssen",
  "{id}: outputs inside a block type cannot be sensors": "{id}: Ausgänge in einem Bausteintyp können keine Sensoren sein",
  "{id}: no hand values inside a block type": "{id}: keine Handwerte in einem Bausteintyp",
  "A block type needs at least one area input or output": "Ein Bausteintyp braucht mindestens einen Bereichs-Eingang oder -Ausgang",
  "Every area connection needs a name": "Jeder Bereichs-Anschluss braucht einen Namen",
  "Connection names used twice: {names}": "Doppelte Anschlussnamen: {names}",
  "Not an area": "Kein Bereich",
  "Wire {from} → {to} enters the area outside its connections": "Draht {from} → {to} führt nicht über einen Anschluss in den Bereich",
  "Wire {from} → {to} leaves the area outside its connections": "Draht {from} → {to} führt nicht über einen Anschluss aus dem Bereich",
  "Id: only letters, digits and _": "ID: nur Buchstaben, Ziffern und _",
  "Replace area with block": "Bereich durch Baustein ersetzen",
  "A block type cannot contain itself": "Ein Bausteintyp kann sich nicht selbst enthalten",
  Plan: "Plan",
  "Block type": "Bausteintyp",
  "Unknown block type {id}": "Unbekannter Bausteintyp {id}",
  "Editing block type “{name}” – saving changes {n} plans that use it": "Bausteintyp „{name}“ wird bearbeitet – Speichern ändert {n} Pläne, die ihn verwenden",
  "This change breaks:": "Diese Änderung macht ungültig:",
  "Save anyway? Plans that no longer run keep running their last working version.": "Trotzdem speichern? Pläne, die nicht mehr laufen, laufen mit ihrem letzten funktionierenden Stand weiter.",
  "Block type saved (revision {rev}), {n} plans use it": "Bausteintyp gespeichert (Revision {rev}), {n} Pläne verwenden ihn",
  "Block type saved (revision {rev})": "Bausteintyp gespeichert (Revision {rev})",
  "Block type “{name}” saved – the area is now one block, save the plan to keep it": "Bausteintyp „{name}“ gespeichert – der Bereich ist jetzt ein Baustein, Plan speichern, um das zu behalten",
  "Block type “{name}” saved – it is in the library under “My blocks”": "Bausteintyp „{name}“ gespeichert – er steht in der Bibliothek unter „Eigene Bausteine“",
  "Block type “{name}” saved": "Bausteintyp „{name}“ gespeichert",
  "“{name}” is used by {list} – remove its blocks there first": "„{name}“ wird von {list} verwendet – entferne dort zuerst seine Bausteine",
  "Delete block type “{name}” permanently?": "Bausteintyp „{name}“ endgültig löschen?",
  "Block type deleted": "Bausteintyp gelöscht",
  "Used by {n} plans": "Verwendet von {n} Plänen",
  "Delete block type": "Bausteintyp löschen",
  "A block type runs inside the plans that use it": "Ein Bausteintyp läuft in den Plänen, die ihn verwenden",
  "used by {n} plans": "in {n} Plänen verwendet",
  "used by 1 plan": "in 1 Plan verwendet",
  "Used by 1 plan": "Verwendet von 1 Plan",
  "Block type saved (revision {rev}), 1 plan uses it": "Bausteintyp gespeichert (Revision {rev}), 1 Plan verwendet ihn",
  "Editing block type “{name}” – saving changes the plan that uses it": "Bausteintyp „{name}“ wird bearbeitet – Speichern ändert den Plan, der ihn verwendet"
};
let Ve = "en";
function wo(o) {
  const t = o != null && o.toLowerCase().startsWith("de") ? "de" : "en", e = t !== Ve;
  return Ve = t, e;
}
function h(o, t) {
  const e = Ve === "de" ? ko[o] ?? o : o;
  return t ? e.replace(/\{(\w+)\}/g, (s, n) => n in t ? String(t[n]) : s) : e;
}
function Es(o, t = Ve) {
  return o.map((e) => {
    if (!e.i18n) return e;
    const s = e.i18n.en ?? {
      name: e.name,
      desc: e.desc,
      comments: Object.fromEntries(e.blocks.filter((l) => l.comment).map((l) => [l.id, l.comment])),
      expose: Object.fromEntries(
        e.blocks.filter((l) => l.expose && Object.keys(l.expose).length).map((l) => [l.id, Object.values(l.expose)[0].name ?? ""])
      )
    }, n = t === "en" ? void 0 : e.i18n[t], i = { ...s.comments, ...(n == null ? void 0 : n.comments) ?? {} }, a = { ...s.expose, ...(n == null ? void 0 : n.expose) ?? {} }, r = (l) => {
      if (!l.expose || !a[l.id]) return l;
      const c = Object.fromEntries(Object.entries(l.expose).map(([d, p]) => [d, { ...p, name: a[l.id] }]));
      return { ...l, expose: c };
    };
    return {
      ...e,
      name: (n == null ? void 0 : n.name) || s.name || e.name,
      desc: (n == null ? void 0 : n.desc) || s.desc,
      blocks: e.blocks.map((l) => r(i[l.id] ? { ...l, comment: i[l.id] } : l)),
      i18n: { ...e.i18n, en: s }
    };
  });
}
function gn(o, t = Ve) {
  return o.map((e) => {
    var i, a;
    const s = ((i = e.i18n) == null ? void 0 : i.en) ?? { title: e.title, desc: e.desc, port_desc: e.port_desc }, n = t === "en" || (a = e.i18n) == null ? void 0 : a[t];
    return {
      ...e,
      title: (n == null ? void 0 : n.title) || s.title,
      desc: (n == null ? void 0 : n.desc) || s.desc,
      port_desc: { ...s.port_desc, ...(n == null ? void 0 : n.port_desc) ?? {} },
      i18n: { ...e.i18n, en: s }
    };
  });
}
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const is = globalThis, Gs = is.ShadowRoot && (is.ShadyCSS === void 0 || is.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Js = Symbol(), vn = /* @__PURE__ */ new WeakMap();
let mi = class {
  constructor(t, e, s) {
    if (this._$cssResult$ = !0, s !== Js) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (Gs && t === void 0) {
      const s = e !== void 0 && e.length === 1;
      s && (t = vn.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && vn.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Mo = (o) => new mi(typeof o == "string" ? o : o + "", void 0, Js), Wt = (o, ...t) => {
  const e = o.length === 1 ? o[0] : t.reduce((s, n, i) => s + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(n) + o[i + 1], o[0]);
  return new mi(e, o, Js);
}, So = (o, t) => {
  if (Gs) o.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const s = document.createElement("style"), n = is.litNonce;
    n !== void 0 && s.setAttribute("nonce", n), s.textContent = e.cssText, o.appendChild(s);
  }
}, xn = Gs ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const s of t.cssRules) e += s.cssText;
  return Mo(e);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Eo, defineProperty: Ao, getOwnPropertyDescriptor: _o, getOwnPropertyNames: Oo, getOwnPropertySymbols: Co, getPrototypeOf: Po } = Object, jt = globalThis, bn = jt.trustedTypes, No = bn ? bn.emptyScript : "", As = jt.reactiveElementPolyfillSupport, De = (o, t) => o, ds = { toAttribute(o, t) {
  switch (t) {
    case Boolean:
      o = o ? No : null;
      break;
    case Object:
    case Array:
      o = o == null ? o : JSON.stringify(o);
  }
  return o;
}, fromAttribute(o, t) {
  let e = o;
  switch (t) {
    case Boolean:
      e = o !== null;
      break;
    case Number:
      e = o === null ? null : Number(o);
      break;
    case Object:
    case Array:
      try {
        e = JSON.parse(o);
      } catch {
        e = null;
      }
  }
  return e;
} }, Xs = (o, t) => !Eo(o, t), $n = { attribute: !0, type: String, converter: ds, reflect: !1, useDefault: !1, hasChanged: Xs };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), jt.litPropertyMetadata ?? (jt.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let ue = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = $n) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const s = Symbol(), n = this.getPropertyDescriptor(t, s, e);
      n !== void 0 && Ao(this.prototype, t, n);
    }
  }
  static getPropertyDescriptor(t, e, s) {
    const { get: n, set: i } = _o(this.prototype, t) ?? { get() {
      return this[e];
    }, set(a) {
      this[e] = a;
    } };
    return { get: n, set(a) {
      const r = n == null ? void 0 : n.call(this);
      i == null || i.call(this, a), this.requestUpdate(t, r, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? $n;
  }
  static _$Ei() {
    if (this.hasOwnProperty(De("elementProperties"))) return;
    const t = Po(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(De("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(De("properties"))) {
      const e = this.properties, s = [...Oo(e), ...Co(e)];
      for (const n of s) this.createProperty(n, e[n]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [s, n] of e) this.elementProperties.set(s, n);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, s] of this.elementProperties) {
      const n = this._$Eu(e, s);
      n !== void 0 && this._$Eh.set(n, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const s = new Set(t.flat(1 / 0).reverse());
      for (const n of s) e.unshift(xn(n));
    } else t !== void 0 && e.push(xn(t));
    return e;
  }
  static _$Eu(t, e) {
    const s = e.attribute;
    return s === !1 ? void 0 : typeof s == "string" ? s : typeof t == "string" ? t.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var t;
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (t = this.constructor.l) == null || t.forEach((e) => e(this));
  }
  addController(t) {
    var e;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t), this.renderRoot !== void 0 && this.isConnected && ((e = t.hostConnected) == null || e.call(t));
  }
  removeController(t) {
    var e;
    (e = this._$EO) == null || e.delete(t);
  }
  _$E_() {
    const t = /* @__PURE__ */ new Map(), e = this.constructor.elementProperties;
    for (const s of e.keys()) this.hasOwnProperty(s) && (t.set(s, this[s]), delete this[s]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return So(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    var t;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (t = this._$EO) == null || t.forEach((e) => {
      var s;
      return (s = e.hostConnected) == null ? void 0 : s.call(e);
    });
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    var t;
    (t = this._$EO) == null || t.forEach((e) => {
      var s;
      return (s = e.hostDisconnected) == null ? void 0 : s.call(e);
    });
  }
  attributeChangedCallback(t, e, s) {
    this._$AK(t, s);
  }
  _$ET(t, e) {
    var i;
    const s = this.constructor.elementProperties.get(t), n = this.constructor._$Eu(t, s);
    if (n !== void 0 && s.reflect === !0) {
      const a = (((i = s.converter) == null ? void 0 : i.toAttribute) !== void 0 ? s.converter : ds).toAttribute(e, s.type);
      this._$Em = t, a == null ? this.removeAttribute(n) : this.setAttribute(n, a), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var i, a;
    const s = this.constructor, n = s._$Eh.get(t);
    if (n !== void 0 && this._$Em !== n) {
      const r = s.getPropertyOptions(n), l = typeof r.converter == "function" ? { fromAttribute: r.converter } : ((i = r.converter) == null ? void 0 : i.fromAttribute) !== void 0 ? r.converter : ds;
      this._$Em = n;
      const c = l.fromAttribute(e, r.type);
      this[n] = c ?? ((a = this._$Ej) == null ? void 0 : a.get(n)) ?? c, this._$Em = null;
    }
  }
  requestUpdate(t, e, s, n = !1, i) {
    var a;
    if (t !== void 0) {
      const r = this.constructor;
      if (n === !1 && (i = this[t]), s ?? (s = r.getPropertyOptions(t)), !((s.hasChanged ?? Xs)(i, e) || s.useDefault && s.reflect && i === ((a = this._$Ej) == null ? void 0 : a.get(t)) && !this.hasAttribute(r._$Eu(t, s)))) return;
      this.C(t, e, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: s, reflect: n, wrapped: i }, a) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, a ?? e ?? this[t]), i !== !0 || a !== void 0) || (this._$AL.has(t) || (this.hasUpdated || s || (e = void 0), this._$AL.set(t, e)), n === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (e) {
      Promise.reject(e);
    }
    const t = this.scheduleUpdate();
    return t != null && await t, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var s;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [i, a] of this._$Ep) this[i] = a;
        this._$Ep = void 0;
      }
      const n = this.constructor.elementProperties;
      if (n.size > 0) for (const [i, a] of n) {
        const { wrapped: r } = a, l = this[i];
        r !== !0 || this._$AL.has(i) || l === void 0 || this.C(i, void 0, a, l);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (s = this._$EO) == null || s.forEach((n) => {
        var i;
        return (i = n.hostUpdate) == null ? void 0 : i.call(n);
      }), this.update(e)) : this._$EM();
    } catch (n) {
      throw t = !1, this._$EM(), n;
    }
    t && this._$AE(e);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    var e;
    (e = this._$EO) == null || e.forEach((s) => {
      var n;
      return (n = s.hostUpdated) == null ? void 0 : n.call(s);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t) {
    return !0;
  }
  update(t) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((e) => this._$ET(e, this[e]))), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
ue.elementStyles = [], ue.shadowRootOptions = { mode: "open" }, ue[De("elementProperties")] = /* @__PURE__ */ new Map(), ue[De("finalized")] = /* @__PURE__ */ new Map(), As == null || As({ ReactiveElement: ue }), (jt.reactiveElementVersions ?? (jt.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const He = globalThis, kn = (o) => o, hs = He.trustedTypes, wn = hs ? hs.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, yi = "$lit$", Dt = `lit$${Math.random().toFixed(9).slice(2)}$`, gi = "?" + Dt, To = `<${gi}>`, ae = document, Ke = () => ae.createComment(""), We = (o) => o === null || typeof o != "object" && typeof o != "function", Zs = Array.isArray, Ro = (o) => Zs(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", _s = `[ 	
\f\r]`, Pe = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Mn = /-->/g, Sn = />/g, Xt = RegExp(`>|${_s}(?:([^\\s"'>=/]+)(${_s}*=${_s}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), En = /'/g, An = /"/g, vi = /^(?:script|style|textarea|title)$/i, xi = (o) => (t, ...e) => ({ _$litType$: o, strings: t, values: e }), $ = xi(1), N = xi(2), Tt = Symbol.for("lit-noChange"), U = Symbol.for("lit-nothing"), _n = /* @__PURE__ */ new WeakMap(), te = ae.createTreeWalker(ae, 129);
function bi(o, t) {
  if (!Zs(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return wn !== void 0 ? wn.createHTML(t) : t;
}
const Bo = (o, t) => {
  const e = o.length - 1, s = [];
  let n, i = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", a = Pe;
  for (let r = 0; r < e; r++) {
    const l = o[r];
    let c, d, p = -1, m = 0;
    for (; m < l.length && (a.lastIndex = m, d = a.exec(l), d !== null); ) m = a.lastIndex, a === Pe ? d[1] === "!--" ? a = Mn : d[1] !== void 0 ? a = Sn : d[2] !== void 0 ? (vi.test(d[2]) && (n = RegExp("</" + d[2], "g")), a = Xt) : d[3] !== void 0 && (a = Xt) : a === Xt ? d[0] === ">" ? (a = n ?? Pe, p = -1) : d[1] === void 0 ? p = -2 : (p = a.lastIndex - d[2].length, c = d[1], a = d[3] === void 0 ? Xt : d[3] === '"' ? An : En) : a === An || a === En ? a = Xt : a === Mn || a === Sn ? a = Pe : (a = Xt, n = void 0);
    const f = a === Xt && o[r + 1].startsWith("/>") ? " " : "";
    i += a === Pe ? l + To : p >= 0 ? (s.push(c), l.slice(0, p) + yi + l.slice(p) + Dt + f) : l + Dt + (p === -2 ? r : f);
  }
  return [bi(o, i + (o[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class Ge {
  constructor({ strings: t, _$litType$: e }, s) {
    let n;
    this.parts = [];
    let i = 0, a = 0;
    const r = t.length - 1, l = this.parts, [c, d] = Bo(t, e);
    if (this.el = Ge.createElement(c, s), te.currentNode = this.el.content, e === 2 || e === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (n = te.nextNode()) !== null && l.length < r; ) {
      if (n.nodeType === 1) {
        if (n.hasAttributes()) for (const p of n.getAttributeNames()) if (p.endsWith(yi)) {
          const m = d[a++], f = n.getAttribute(p).split(Dt), y = /([.?@])?(.*)/.exec(m);
          l.push({ type: 1, index: i, name: y[2], strings: f, ctor: y[1] === "." ? zo : y[1] === "?" ? Lo : y[1] === "@" ? Do : gs }), n.removeAttribute(p);
        } else p.startsWith(Dt) && (l.push({ type: 6, index: i }), n.removeAttribute(p));
        if (vi.test(n.tagName)) {
          const p = n.textContent.split(Dt), m = p.length - 1;
          if (m > 0) {
            n.textContent = hs ? hs.emptyScript : "";
            for (let f = 0; f < m; f++) n.append(p[f], Ke()), te.nextNode(), l.push({ type: 2, index: ++i });
            n.append(p[m], Ke());
          }
        }
      } else if (n.nodeType === 8) if (n.data === gi) l.push({ type: 2, index: i });
      else {
        let p = -1;
        for (; (p = n.data.indexOf(Dt, p + 1)) !== -1; ) l.push({ type: 7, index: i }), p += Dt.length - 1;
      }
      i++;
    }
  }
  static createElement(t, e) {
    const s = ae.createElement("template");
    return s.innerHTML = t, s;
  }
}
function ke(o, t, e = o, s) {
  var a, r;
  if (t === Tt) return t;
  let n = s !== void 0 ? (a = e._$Co) == null ? void 0 : a[s] : e._$Cl;
  const i = We(t) ? void 0 : t._$litDirective$;
  return (n == null ? void 0 : n.constructor) !== i && ((r = n == null ? void 0 : n._$AO) == null || r.call(n, !1), i === void 0 ? n = void 0 : (n = new i(o), n._$AT(o, e, s)), s !== void 0 ? (e._$Co ?? (e._$Co = []))[s] = n : e._$Cl = n), n !== void 0 && (t = ke(o, n._$AS(o, t.values), n, s)), t;
}
let Io = class {
  constructor(t, e) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = e;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: e }, parts: s } = this._$AD, n = ((t == null ? void 0 : t.creationScope) ?? ae).importNode(e, !0);
    te.currentNode = n;
    let i = te.nextNode(), a = 0, r = 0, l = s[0];
    for (; l !== void 0; ) {
      if (a === l.index) {
        let c;
        l.type === 2 ? c = new Me(i, i.nextSibling, this, t) : l.type === 1 ? c = new l.ctor(i, l.name, l.strings, this, t) : l.type === 6 && (c = new Ho(i, this, t)), this._$AV.push(c), l = s[++r];
      }
      a !== (l == null ? void 0 : l.index) && (i = te.nextNode(), a++);
    }
    return te.currentNode = ae, n;
  }
  p(t) {
    let e = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, e), e += s.strings.length - 2) : s._$AI(t[e])), e++;
  }
};
class Me {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, s, n) {
    this.type = 2, this._$AH = U, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = s, this.options = n, this._$Cv = (n == null ? void 0 : n.isConnected) ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const e = this._$AM;
    return e !== void 0 && (t == null ? void 0 : t.nodeType) === 11 && (t = e.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, e = this) {
    t = ke(this, t, e), We(t) ? t === U || t == null || t === "" ? (this._$AH !== U && this._$AR(), this._$AH = U) : t !== this._$AH && t !== Tt && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Ro(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== U && We(this._$AH) ? this._$AA.nextSibling.data = t : this.T(ae.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var i;
    const { values: e, _$litType$: s } = t, n = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = Ge.createElement(bi(s.h, s.h[0]), this.options)), s);
    if (((i = this._$AH) == null ? void 0 : i._$AD) === n) this._$AH.p(e);
    else {
      const a = new Io(n, this), r = a.u(this.options);
      a.p(e), this.T(r), this._$AH = a;
    }
  }
  _$AC(t) {
    let e = _n.get(t.strings);
    return e === void 0 && _n.set(t.strings, e = new Ge(t)), e;
  }
  k(t) {
    Zs(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let s, n = 0;
    for (const i of t) n === e.length ? e.push(s = new Me(this.O(Ke()), this.O(Ke()), this, this.options)) : s = e[n], s._$AI(i), n++;
    n < e.length && (this._$AR(s && s._$AB.nextSibling, n), e.length = n);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, e); t !== this._$AB; ) {
      const n = kn(t).nextSibling;
      kn(t).remove(), t = n;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
let gs = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, s, n, i) {
    this.type = 1, this._$AH = U, this._$AN = void 0, this.element = t, this.name = e, this._$AM = n, this.options = i, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = U;
  }
  _$AI(t, e = this, s, n) {
    const i = this.strings;
    let a = !1;
    if (i === void 0) t = ke(this, t, e, 0), a = !We(t) || t !== this._$AH && t !== Tt, a && (this._$AH = t);
    else {
      const r = t;
      let l, c;
      for (t = i[0], l = 0; l < i.length - 1; l++) c = ke(this, r[s + l], e, l), c === Tt && (c = this._$AH[l]), a || (a = !We(c) || c !== this._$AH[l]), c === U ? t = U : t !== U && (t += (c ?? "") + i[l + 1]), this._$AH[l] = c;
    }
    a && !n && this.j(t);
  }
  j(t) {
    t === U ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
class zo extends gs {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === U ? void 0 : t;
  }
}
let Lo = class extends gs {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== U);
  }
};
class Do extends gs {
  constructor(t, e, s, n, i) {
    super(t, e, s, n, i), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = ke(this, t, e, 0) ?? U) === Tt) return;
    const s = this._$AH, n = t === U && s !== U || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, i = t !== U && (s === U || n);
    n && this.element.removeEventListener(this.name, this, s), i && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Ho {
  constructor(t, e, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    ke(this, t);
  }
}
const jo = { I: Me }, Os = He.litHtmlPolyfillSupport;
Os == null || Os(Ge, Me), (He.litHtmlVersions ?? (He.litHtmlVersions = [])).push("3.3.3");
const Uo = (o, t, e) => {
  const s = (e == null ? void 0 : e.renderBefore) ?? t;
  let n = s._$litPart$;
  if (n === void 0) {
    const i = (e == null ? void 0 : e.renderBefore) ?? null;
    s._$litPart$ = n = new Me(t.insertBefore(Ke(), i), i, void 0, e ?? {});
  }
  return n._$AI(o), n;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ne = globalThis;
let wt = class extends ue {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var e;
    const t = super.createRenderRoot();
    return (e = this.renderOptions).renderBefore ?? (e.renderBefore = t.firstChild), t;
  }
  update(t) {
    const e = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Uo(e, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var t;
    super.connectedCallback(), (t = this._$Do) == null || t.setConnected(!0);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this._$Do) == null || t.setConnected(!1);
  }
  render() {
    return Tt;
  }
};
var ui;
wt._$litElement$ = !0, wt.finalized = !0, (ui = ne.litElementHydrateSupport) == null || ui.call(ne, { LitElement: wt });
const Cs = ne.litElementPolyfillSupport;
Cs == null || Cs({ LitElement: wt });
(ne.litElementVersions ?? (ne.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const qo = { attribute: !0, type: String, converter: ds, reflect: !1, hasChanged: Xs }, Fo = (o = qo, t, e) => {
  const { kind: s, metadata: n } = e;
  let i = globalThis.litPropertyMetadata.get(n);
  if (i === void 0 && globalThis.litPropertyMetadata.set(n, i = /* @__PURE__ */ new Map()), s === "setter" && ((o = Object.create(o)).wrapped = !0), i.set(e.name, o), s === "accessor") {
    const { name: a } = e;
    return { set(r) {
      const l = t.get.call(this);
      t.set.call(this, r), this.requestUpdate(a, l, o, !0, r);
    }, init(r) {
      return r !== void 0 && this.C(a, void 0, o, r), r;
    } };
  }
  if (s === "setter") {
    const { name: a } = e;
    return function(r) {
      const l = this[a];
      t.call(this, r), this.requestUpdate(a, l, o, !0, r);
    };
  }
  throw Error("Unsupported decorator location: " + s);
};
function F(o) {
  return (t, e) => typeof e == "object" ? Fo(o, t, e) : ((s, n, i) => {
    const a = n.hasOwnProperty(i);
    return n.constructor.createProperty(i, s), a ? Object.getOwnPropertyDescriptor(n, i) : void 0;
  })(o, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function z(o) {
  return F({ ...o, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Vo = (o, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(o, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Ko(o, t) {
  return (e, s, n) => {
    const i = (a) => {
      var r;
      return ((r = a.renderRoot) == null ? void 0 : r.querySelector(o)) ?? null;
    };
    return Vo(e, s, { get() {
      return i(this);
    } });
  };
}
class je extends Error {
  constructor(t, e, s = [], n) {
    super(e), this.code = t, this.errors = s, this.impact = n;
  }
}
class Wo {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new je(s.code ?? "unknown", s.message ?? String(e), s.errors ?? [], s.impact);
    }
  }
  catalog() {
    return this.ws({ type: "yaac/blocks/catalog" });
  }
  listPlans() {
    return this.ws({ type: "yaac/plans/list" });
  }
  refs() {
    return this.ws({ type: "yaac/refs" });
  }
  systemLog() {
    return this.ws({ type: "system_log/list" });
  }
  snippets() {
    return this.ws({ type: "yaac/snippets/list" });
  }
  saveSnippet(t) {
    return this.ws({ type: "yaac/snippets/save", snippet: t });
  }
  types() {
    return this.ws({ type: "yaac/types/list" });
  }
  saveType(t, e, s = !1) {
    return this.ws({ type: "yaac/types/save", block_type: t, rev: e, force: s });
  }
  typeImpact(t) {
    return this.ws({ type: "yaac/types/impact", block_type: t });
  }
  async deleteType(t) {
    await this.ws({ type: "yaac/types/delete", type_id: t });
  }
  async deleteSnippet(t) {
    await this.ws({ type: "yaac/snippets/delete", snippet_id: t });
  }
  async getPlan(t) {
    return (await this.ws({ type: "yaac/plans/get", plan_id: t })).plan;
  }
  savePlan(t, e) {
    return this.ws({ type: "yaac/plans/save", plan: t, rev: e || null });
  }
  async deletePlan(t) {
    await this.ws({ type: "yaac/plans/delete", plan_id: t });
  }
  enablePlan(t, e) {
    return this.ws({ type: "yaac/plans/enable", plan_id: t, enabled: e });
  }
  setPlanMeta(t, e) {
    return this.ws({ type: "yaac/plans/meta", plan_id: t, ...e });
  }
  async subscribeLive(t, e) {
    if (!this.hass.connection) throw new je("unsupported", "Keine Websocket-Verbindung");
    try {
      const s = await this.hass.connection.subscribeMessage(e, { type: "yaac/live/subscribe", plan_id: t });
      return () => void Promise.resolve(s()).catch(() => {
      });
    } catch (s) {
      const n = s;
      throw new je(n.code ?? "unknown", n.message ?? String(s));
    }
  }
  force(t, e, s, n) {
    return this.ws({ type: "yaac/force", plan_id: t, block_id: e, port: s, value: n });
  }
  tune(t, e, s, n) {
    return this.ws({ type: "yaac/tune", plan_id: t, block_id: e, rev: n, ...s });
  }
  hand(t, e, s, n) {
    return this.ws({ type: "yaac/hand", plan_id: t, block_id: e, port: s, ...n });
  }
}
const Go = { id: "1", name: "Sheet 1" }, Nt = "General", Jo = ["REF_IN_REAL", "REF_IN_BOOL", "REF_OUT_REAL", "REF_OUT_BOOL"], Xo = (o) => Jo.includes(o), $i = (o) => o.startsWith("REF_OUT_");
function Ht(o) {
  var t;
  return (t = o.sheets) != null && t.length ? o.sheets : [Go];
}
function Pt(o, t) {
  const e = Ht(o);
  return t.sheet && e.some((s) => s.id === t.sheet) ? t.sheet : e[0].id;
}
function Zo(o) {
  const t = new Set(Ht(o).map((s) => s.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function Yo(o, t, e) {
  const s = new Map(o.blocks.map((n) => [n.id, t.has(n.id) ? e : Pt(o, n)]));
  return o.wires.filter((n) => s.get(n.from[0]) !== s.get(n.to[0]));
}
function Qo(o) {
  var s;
  const t = /* @__PURE__ */ new Map();
  for (const n of o) {
    const i = ((s = n.group) == null ? void 0 : s.trim()) || Nt;
    (t.get(i) ?? t.set(i, []).get(i)).push(n);
  }
  const e = (n) => (n.name || n.id).toLocaleLowerCase();
  return [...t.entries()].sort(([n], [i]) => n === Nt ? -1 : i === Nt ? 1 : n.localeCompare(i)).map(([n, i]) => ({ group: n, plans: i.sort((a, r) => e(a).localeCompare(e(r))) }));
}
class Ne {
  constructor(t, e = h("Change sheets")) {
    this.sheets = t, this.label = e;
  }
  do(t) {
    this.prev = t.plan.sheets && structuredClone(t.plan.sheets), t.plan.sheets = structuredClone(this.sheets);
  }
  undo(t) {
    this.prev ? t.plan.sheets = this.prev : delete t.plan.sheets;
  }
}
class On {
  constructor(t, e) {
    this.ids = t, this.sheet = e, this.label = h("Move to other sheet"), this.prev = /* @__PURE__ */ new Map();
  }
  do(t) {
    for (const e of this.ids) {
      const s = t.block(e);
      s && (this.prev.set(e, s.sheet), s.sheet = this.sheet);
    }
  }
  undo(t) {
    for (const [e, s] of this.prev) {
      const n = t.block(e);
      n && (s === void 0 ? delete n.sheet : n.sheet = s);
    }
  }
}
function ta(o) {
  const t = Ht(o);
  return o.blocks.filter((e) => Xo(e.type)).map((e) => {
    var n;
    const s = Pt(o, e);
    return {
      name: String(e.params.name ?? ""),
      dir: $i(e.type) ? "out" : "in",
      type: e.type.endsWith("_BOOL") ? "BOOL" : "REAL",
      plan_id: o.id,
      plan_name: o.name || o.id,
      group: o.group ?? "",
      sheet: s,
      sheet_name: ((n = t.find((i) => i.id === s)) == null ? void 0 : n.name) ?? "",
      block_id: e.id
    };
  });
}
function ki(o, t) {
  return [...o.filter((e) => e.plan_id !== t.id), ...ta(t)];
}
function wi(o, t) {
  const e = /* @__PURE__ */ new Map(), s = (n) => n.plan_id === t.id ? n.sheet_name || n.sheet : `${n.plan_name} / ${n.sheet_name || n.sheet}`;
  for (const n of o) {
    if (n.plan_id !== t.id) continue;
    const i = o.filter((l) => l.name === n.name && l.dir !== n.dir && n.name), a = n.dir === "out" ? "→" : "←";
    let r;
    n.name ? i.length ? i.length === 1 ? r = `${a} ${s(i[0])}` : r = h("{arrow} {n} targets", { arrow: a, n: i.length }) : r = n.dir === "out" ? h("→ (unused)") : h("← no source!") : r = h("no name"), e.set(n.block_id, { label: r, targets: i, ok: !!i.length || n.dir === "out" });
  }
  return e;
}
function ea(o, t, e, s) {
  const n = t.blocks.find((i) => i.id === e);
  return !n || !$i(n.type) || !s ? [] : ki(o, t).filter((i) => i.dir === "in" && i.name === s);
}
class sa {
  constructor(t) {
    this.renames = t, this.label = h("Rename reference"), this.before = /* @__PURE__ */ new Map();
  }
  do(t) {
    this.before.clear();
    for (const e of this.renames) {
      if (e.plan_id !== t.plan.id) {
        t.pendingRefRenames.push(e);
        continue;
      }
      const s = t.block(e.block_id);
      s && (this.before.set(s.id, s.params.name), s.params = { ...s.params, name: e.to });
    }
  }
  undo(t) {
    t.pendingRefRenames = t.pendingRefRenames.filter((e) => !this.renames.includes(e));
    for (const [e, s] of this.before) {
      const n = t.block(e);
      if (!n) continue;
      const i = { ...n.params };
      s === void 0 ? delete i.name : i.name = s, n.params = i;
    }
  }
}
function na(o, t) {
  let e = 0;
  for (const s of t) {
    const n = o.blocks.find((i) => i.id === s.block_id && i.params.name === s.from);
    n && (n.params = { ...n.params, name: s.to }, e++);
  }
  return e;
}
function ia(o) {
  const t = o.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...o.map((e) => e.name)])].filter(Boolean).sort((e, s) => e.localeCompare(s));
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const oa = { CHILD: 2 }, Mi = (o) => (...t) => ({ _$litDirective$: o, values: t });
let Si = class {
  constructor(t) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t, e, s) {
    this._$Ct = t, this._$AM = e, this._$Ci = s;
  }
  _$AS(t, e) {
    return this.update(t, e);
  }
  update(t, e) {
    return this.render(...e);
  }
};
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const aa = {}, de = Mi(class extends Si {
  constructor() {
    super(...arguments), this.ot = aa;
  }
  render(o, t) {
    return t();
  }
  update(o, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, n) => s === this.ot[n])) return Tt;
    } else if (this.ot === t) return Tt;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: ra } = jo, Cn = (o) => o, Pn = () => document.createComment(""), Te = (o, t, e) => {
  var i;
  const s = o._$AA.parentNode, n = t === void 0 ? o._$AB : t._$AA;
  if (e === void 0) {
    const a = s.insertBefore(Pn(), n), r = s.insertBefore(Pn(), n);
    e = new ra(a, r, o, o.options);
  } else {
    const a = e._$AB.nextSibling, r = e._$AM, l = r !== o;
    if (l) {
      let c;
      (i = e._$AQ) == null || i.call(e, o), e._$AM = o, e._$AP !== void 0 && (c = o._$AU) !== r._$AU && e._$AP(c);
    }
    if (a !== n || l) {
      let c = e._$AA;
      for (; c !== a; ) {
        const d = Cn(c).nextSibling;
        Cn(s).insertBefore(c, n), c = d;
      }
    }
  }
  return e;
}, Zt = (o, t, e = o) => (o._$AI(t, e), o), la = {}, ca = (o, t = la) => o._$AH = t, da = (o) => o._$AH, Ps = (o) => {
  o._$AR(), o._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Nn = (o, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let n = t; n <= e; n++) s.set(o[n], n);
  return s;
}, Ns = Mi(class extends Si {
  constructor(o) {
    if (super(o), o.type !== oa.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(o, t, e) {
    let s;
    e === void 0 ? e = t : t !== void 0 && (s = t);
    const n = [], i = [];
    let a = 0;
    for (const r of o) n[a] = s ? s(r, a) : a, i[a] = e(r, a), a++;
    return { values: i, keys: n };
  }
  render(o, t, e) {
    return this.dt(o, t, e).values;
  }
  update(o, [t, e, s]) {
    const n = da(o), { values: i, keys: a } = this.dt(t, e, s);
    if (!Array.isArray(n)) return this.ut = a, i;
    const r = this.ut ?? (this.ut = []), l = [];
    let c, d, p = 0, m = n.length - 1, f = 0, y = i.length - 1;
    for (; p <= m && f <= y; ) if (n[p] === null) p++;
    else if (n[m] === null) m--;
    else if (r[p] === a[f]) l[f] = Zt(n[p], i[f]), p++, f++;
    else if (r[m] === a[y]) l[y] = Zt(n[m], i[y]), m--, y--;
    else if (r[p] === a[y]) l[y] = Zt(n[p], i[y]), Te(o, l[y + 1], n[p]), p++, y--;
    else if (r[m] === a[f]) l[f] = Zt(n[m], i[f]), Te(o, n[p], n[m]), m--, f++;
    else if (c === void 0 && (c = Nn(a, f, y), d = Nn(r, p, m)), c.has(r[p])) if (c.has(r[m])) {
      const u = d.get(a[f]), b = u !== void 0 ? n[u] : null;
      if (b === null) {
        const v = Te(o, n[p]);
        Zt(v, i[f]), l[f] = v;
      } else l[f] = Zt(b, i[f]), Te(o, n[p], b), n[u] = null;
      f++;
    } else Ps(n[m]), m--;
    else Ps(n[p]), p++;
    for (; f <= y; ) {
      const u = Te(o, l[y + 1]);
      Zt(u, i[f]), l[f++] = u;
    }
    for (; p <= m; ) {
      const u = n[p++];
      u !== null && Ps(u);
    }
    return this.ut = a, ca(o, l), Tt;
  }
}), ie = 24, xe = 16, ha = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", pa = {
  // edges: level change with arrow on the edge
  R_TRIG: { main: "M1 13H11V3H23", thin: "M9 9.5 11 7l2 2.5" },
  F_TRIG: { main: "M1 3H11V13H23", thin: "M9 6.5 11 9l2-2.5" },
  // timers: input trace on top (thin), output trace below
  TON: { thin: "M1 6H5V1H17V6H23", main: "M1 15H10V10H17V15H23" },
  TOF: { thin: "M1 6H5V1H12V6H23", main: "M1 15H5V10H19V15H23" },
  TP: { thin: "M1 6H5V1H8V6H14V1H16V6H23", main: "M1 15H5V10H11V15H14V10H20V15H23" },
  // analog
  RAMP: { axes: !0, main: "M3 13H7L16 4H23" },
  FORECAST: { axes: !0, main: "M3 11C6 6 9 6 12 9S18 12 23 6", thin: "M12 1V15M3 8.5H23" },
  PT1: { axes: !0, main: "M3 14C6 6 10 4 23 3.5" },
  PID: { axes: !0, main: "M3 14C5 2 8 1.5 10.5 5.5S15 7 23 5.5", thin: "M3 5.5H23" },
  HYST: { axes: !0, main: "M3 12H15V4H22M22 4H10V12", thin: "M13.6 9.2 15 7.4l1.4 1.8M8.6 6.8 10 8.6l1.4-1.8" },
  SCALE: { axes: !0, main: "M4 12.5 21 3.5", thin: "M4 12.5V15M21 3.5V15M2 12.5H4M2 3.5H21" },
  LIMIT: { axes: !0, main: "M3 12H8L15 4H23", thin: "M3 4H23M3 12H23" },
  // sample and hold: input trace (thin), output steps to the value at the edge and holds it
  MOVE: { thin: "M1 13C5 3 10 3 14 9S20 13 23 4M9 1V3", main: "M1 13H9V5.2H23" },
  // selection switch: two inputs, lever to the output
  SEL: { main: "M1 4H7l9 4H23", thin: "M1 8H7M1 12H7" }
};
function vs(o) {
  return pa[o];
}
const oe = "n_inputs";
function Ei(o, t = "") {
  return { id: o, name: t, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const W = 10, A = 2 * W, Mt = 20, yt = 20, qs = 80;
function Z(o, t = W) {
  return Math.round(o / t) * t;
}
function ps(o, t = {}) {
  const e = o.variadic;
  if (!e) return Object.keys(o.inputs).length;
  const s = t[oe];
  return typeof s == "number" && Number.isInteger(s) ? Math.min(Math.max(s, e.min), e.max) : e.min;
}
function zt(o, t = {}) {
  return o ? o.variadic ? Object.fromEntries(Object.entries(o.inputs).slice(0, ps(o, t))) : o.inputs : {};
}
function kt(o, t) {
  var e;
  return ((e = o == null ? void 0 : o.labels) == null ? void 0 : e[t]) ?? t;
}
const Ai = 14, re = "NOTE", et = "FRAME", _i = 36;
function Je(o) {
  const t = (e, s) => typeof e == "number" ? e : s;
  return {
    w: Z(Math.min(4e3, Math.max(80, t(o.width, 400))), W),
    h: Z(Math.min(4e3, Math.max(60, t(o.height, 240))), W)
  };
}
const Oi = 10, ua = 14, fa = 6.4;
function ma(o) {
  const t = typeof o.width == "number" ? o.width : 200;
  return Z(Math.min(800, Math.max(80, t)), W);
}
function Ci(o, t) {
  return Pi(o, Math.max(4, Math.floor((t - 2 * Oi) / fa)));
}
function Pi(o, t) {
  const e = [];
  for (const s of (o ?? "").split(/\r?\n/)) {
    let n = "";
    for (const i of s.split(/\s+/).filter(Boolean)) {
      let a = i;
      for (; a.length > t; )
        n && e.push(n), e.push(a.slice(0, t)), a = a.slice(t), n = "";
      n ? n.length + 1 + a.length <= t ? n += ` ${a}` : (e.push(n), n = a) : n = a;
    }
    e.push(n);
  }
  return e;
}
function Ni(o, t) {
  const e = ma(o), s = t ? Ci(t, e).length : 1;
  return { w: e, h: Z(s * ua + 2 * Oi, W) };
}
function ht(o, t = {}, e) {
  if (!o) return { w: qs, h: Mt + yt };
  if (o.box) return { w: o.box.w, h: o.box.h };
  if (o.type === re) return Ni(t, e);
  if (o.type === et) return Je(t);
  if (o.category === "ref") return { w: 6 * W, h: 2 * yt };
  const s = zt(o, t), n = Math.max(Object.keys(s).length, Object.keys(o.outputs).length, 1), i = (d) => kt(o, d).length, a = Math.max(0, ...Object.keys(s).map(i)) + Math.max(0, ...Object.keys(o.outputs).map(i)), r = vs(o.type) ? ie + 8 : 0, l = o.labels ? o.symbol.length * 7 + 24 : 0;
  return { w: Math.max(qs, Z(Math.max(a * 7 + 30 + r, l), W * 2)), h: Mt + n * yt + (o.variadic ? Ai : 0) };
}
function Ti(o) {
  const { w: t, h: e } = ht(o), s = (r) => r.length ? Math.max(...r.map((l) => l.length)) * 6.2 + 8 : 0, n = s(Object.keys(o.inputs).map((r) => kt(o, r))), i = t - s(Object.keys(o.outputs).map((r) => kt(o, r))), a = Math.max(1, Math.min(1.6, (i - n - 8) / ie, (e - Mt - 8) / xe));
  return { x: (n + i) / 2, y: (Mt + e) / 2, scale: a };
}
const qt = /^AREA_IN_/, Ft = /^AREA_OUT_/;
function Ri(o) {
  if (qt.test(o.type) || Ft.test(o.type)) return String(o.params.name ?? "");
  const t = o.params.entity_id;
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = o.params.value;
  return e == null ? "" : String(e);
}
const Tn = 34, Ts = 6;
function Bi(o) {
  if (!o) return [];
  const t = Pi(o, Tn);
  if (t.length <= Ts) return t;
  const e = t[Ts - 1].slice(0, Tn - 2);
  return [...t.slice(0, Ts - 1), `${e} …`];
}
function Ii(o, t) {
  const e = Ri(o), s = Bi(o.comment), n = Math.max(e.length, ...s.map((i) => i.length), 0) * 5;
  return { ext: Math.max(0, (n - t) / 2), h: (e ? 13 : 0) + s.length * 11 + 8 };
}
function Rt(o, t) {
  const { w: e, h: s } = ht(t, o.params, o.comment);
  return { x: o.x, y: o.y, w: e, h: s };
}
function rt(o, t) {
  if (!t) return [];
  const { w: e } = ht(t, o.params);
  if (t.box) return t.box.ports.map((n) => ({ ...n, x: o.x + n.x, y: o.y + n.y }));
  const s = [];
  if (t.category === "ref") {
    const n = o.y + yt;
    for (const i of Object.keys(t.inputs)) s.push({ name: i, x: o.x, y: n, dir: "in" });
    for (const i of Object.keys(t.outputs)) s.push({ name: i, x: o.x + e, y: n, dir: "out" });
    return s;
  }
  return Object.keys(zt(t, o.params)).forEach(
    (n, i) => s.push({ name: n, x: o.x, y: o.y + Mt + i * yt + yt / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (n, i) => s.push({ name: n, x: o.x + e, y: o.y + Mt + i * yt + yt / 2, dir: "out" })
  ), s;
}
function zi(o, t, e = 15) {
  if (t.x >= o.x + 2 * e) {
    const n = Z((o.x + t.x) / 2);
    return [o, { x: n, y: o.y }, { x: n, y: t.y }, t];
  }
  const s = Math.round((o.y + t.y) / 2);
  return [o, { x: o.x + e, y: o.y }, { x: o.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
function he(o, t) {
  const e = Math.round(t.c);
  (o.get(e) ?? o.set(e, []).get(e)).push(t);
}
const us = Math.ceil(W / 2) - 1;
function Li(o, t, e, s, n) {
  const i = Math.round(t);
  for (let a = -us; a <= us; a++) {
    const r = o.get(i + a);
    if (r) {
      for (const l of r) if (l.net !== n && l.lo < s - 0.5 && e < l.hi - 0.5) return !0;
    }
  }
  return !1;
}
function pe(o, t, e, s, n) {
  const i = Math.round(t);
  let a = 0;
  for (let r = -us; r <= us; r++) {
    const l = o.get(i + r);
    if (l)
      for (const c of l) {
        const d = Math.min(s, c.hi) - Math.max(e, c.lo);
        c.net !== n && d > 0.5 && (a += ba + d);
      }
  }
  return a;
}
function Rs(o, t, e, s, n) {
  return Li(o, t, Math.min(e, s), Math.max(e, s), n) ? ji : 0;
}
const Di = 300, Rn = 120, ya = 60;
function Hi(o, t) {
  if (o.type === et) return [];
  const { w: e, h: s } = ht(t, o.params, o.comment), [n, i] = Xe(o, t), a = [{ x: o.x, y: o.y, w: e, h: s, hit: Di }];
  return n && a.push({ ...n, hit: Rn }), i && a.push({ ...i, hit: Rn / 2 }), a;
}
const ga = W;
function Xe(o, t) {
  if (o.type === et || o.type === re) return [void 0, void 0];
  const { w: e, h: s } = ht(t, o.params, o.comment), n = Ii(o, e), i = ga;
  return [n.h > 8 ? { x: o.x - n.ext - i, y: o.y + s, w: e + 2 * n.ext + 2 * i, h: n.h - 8 + i } : void 0, { x: o.x - i, y: o.y - 14 - i, w: Math.min(e, 60) + 2 * i, h: 12 + i }];
}
const gt = 100;
class va {
  constructor(t) {
    this.cells = /* @__PURE__ */ new Map();
    const e = t.filter((s) => s.hit === Di).map((s) => ({ x: s.x - A, y: s.y - A, w: s.w + 2 * A, h: s.h + 2 * A, hit: ya }));
    this.halos = new Set(e), this.list = [...t, ...e];
    for (const s of this.list)
      for (let n = Math.floor(s.x / gt); n <= Math.floor((s.x + s.w) / gt); n++)
        for (let i = Math.floor(s.y / gt); i <= Math.floor((s.y + s.h) / gt); i++) {
          const a = n * 100003 + i;
          (this.cells.get(a) ?? this.cells.set(a, []).get(a)).push(s);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, s) {
    if (!this.list.length) return 0;
    const [n, i] = e < s ? [e, s] : [s, e], a = Math.floor(t / gt), r = Math.floor(n / gt);
    let l = 0;
    for (let c = r; c <= Math.floor(i / gt); c++)
      for (const d of this.cells.get(c * 100003 + a) ?? [])
        Math.max(Math.floor(d.x / gt), r) === c && d.y + 0.5 < t && t < d.y + d.h - 0.5 && d.x + 0.5 < i && n < d.x + d.w - 0.5 && (!this.halos.has(d) || Math.min(i, d.x + d.w) - Math.max(n, d.x) > A + 0.5) && (l += d.hit);
    return l;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, s) {
    if (!this.list.length) return 0;
    const [n, i] = e < s ? [e, s] : [s, e], a = Math.floor(t / gt), r = Math.floor(n / gt);
    let l = 0;
    for (let c = r; c <= Math.floor(i / gt); c++)
      for (const d of this.cells.get(a * 100003 + c) ?? [])
        Math.max(Math.floor(d.y / gt), r) === c && d.x + 0.5 < t && t < d.x + d.w - 0.5 && d.y + 0.5 < i && n < d.y + d.h - 0.5 && (!this.halos.has(d) || Math.min(i, d.y + d.h) - Math.max(n, d.y) > A + 0.5) && (l += d.hit);
    return l;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, s, n) {
    const i = /* @__PURE__ */ new Set(), [a, r] = [Math.min(s, n) - 200, Math.max(s, n) + 200];
    for (const l of this.list)
      !this.halos.has(l) && l.x < e && t < l.x + l.w && l.y < r && a < l.y + l.h && (i.add(Math.floor(l.y / A) * A - A), i.add(Math.ceil((l.y + l.h) / A) * A + A));
    return [...i].sort((l, c) => Math.abs(l - (s + n) / 2) - Math.abs(c - (s + n) / 2)).slice(0, 12);
  }
}
const xa = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((o) => o * A), ji = 1e3, Bn = [...xa, ...[1, -1, 3, -3, 5, -5, 7, -7].map((o) => o * W)], ba = 100, $a = 30, ka = 50, wa = 25, In = 80, Ot = (o) => Math.abs(o % A) > 0.5 ? 1 : 0;
function Bs(o, t, e) {
  const s = [];
  for (let n = Math.ceil(o / W) * W; n <= t; n += W) s.push(n);
  return s.sort((n, i) => Ot(n) - Ot(i) || Math.abs(n - e) - Math.abs(i - e) || i - n);
}
function Ma(o, t, e = 15) {
  return t.x >= o.x + 2 * e;
}
function Ui(o, t = 15, e = []) {
  const s = new va(e), n = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = new Array(o.length), r = /* @__PURE__ */ new Map();
  o.forEach((w, _) => {
    Ma(w.a, w.b, t) && (r.get(w.net) ?? r.set(w.net, []).get(w.net)).push(_);
  });
  const l = /* @__PURE__ */ new Map(), c = Ee + Se - 1, d = (w, _, S) => w > _ + 1 && w < S - 1, p = (w, _) => {
    let S = 0;
    for (let O = 1; O < _.length - 1; O++) {
      const L = _[O];
      for (const q of [_[O - 1], _[O + 1]]) {
        if (q.y !== L.y || q.x === L.x) continue;
        const J = Math.sign(q.x - L.x);
        for (let K = 1; K <= c; K++)
          for (const it of n.get(Math.round(L.x) + J * K) ?? []) it.net !== w && d(L.y, it.lo, it.hi) && S++;
      }
    }
    for (let O = 0; O < _.length - 1; O++) {
      const [L, q] = [_[O], _[O + 1]];
      if (L.x !== q.x) continue;
      const [J, K] = [Math.min(L.y, q.y), Math.max(L.y, q.y)];
      for (let it = -c; it <= c; it++)
        for (const Q of l.get(Math.round(L.x) + it) ?? [])
          Q.net !== w && Q.s === Math.sign(L.x - Q.x) && d(Q.y, J, K) && S++;
    }
    return S * wa;
  }, m = (w, _) => {
    let S = 0;
    for (let O = 0; O < _.length - 1; O++) {
      const [L, q] = [_[O], _[O + 1]], J = L.y === q.y, [K, it, Q] = J ? [L.y, Math.min(L.x, q.x), Math.max(L.x, q.x)] : [L.x, Math.min(L.y, q.y), Math.max(L.y, q.y)];
      for (const [xt, ft] of J ? n : i)
        if (d(xt, it, Q))
          for (const k of ft) k.net !== w && d(K, k.lo, k.hi) && S++;
    }
    return S;
  }, f = (w, _) => {
    for (let S = 1; S < w.length - 1; S++) {
      const O = w[S];
      for (const L of [w[S - 1], w[S + 1]])
        if (L.y === O.y && L.x !== O.x) {
          const q = Math.round(O.x);
          (l.get(q) ?? l.set(q, []).get(q)).push({ x: O.x, y: O.y, s: Math.sign(L.x - O.x), net: _ });
        }
    }
    for (let S = 0; S < w.length - 1; S++) {
      const [O, L] = [w[S], w[S + 1]];
      O.x === L.x ? he(n, { c: O.x, lo: Math.min(O.y, L.y), hi: Math.max(O.y, L.y), net: _ }) : he(i, { c: O.y, lo: Math.min(O.x, L.x), hi: Math.max(O.x, L.x), net: _ });
    }
  };
  for (const w of o)
    he(i, { c: w.a.y, lo: w.a.x, hi: w.a.x + t / 2, net: w.net }), he(i, { c: w.b.y, lo: w.b.x - t / 2, hi: w.b.x, net: w.net });
  const y = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set();
  for (const [w, _] of r) {
    const S = o[_[0]].a;
    he(y, { c: S.y, lo: S.x, hi: Math.min(..._.map((O) => o[O].b.x)), net: w });
    for (const O of _) he(y, { c: o[O].b.y, lo: S.x, hi: o[O].b.x, net: w });
  }
  const b = (w, _, S, O) => {
    const [L, q] = S < O ? [S, O] : [O, S];
    let J = 0;
    for (const K of y.get(Math.round(_)) ?? []) K.net !== w && !u.has(K.net) && K.lo < q - 0.5 && L < K.hi - 0.5 && J++;
    return J * ka;
  }, v = (w) => Math.min(...w.map((_) => o[_].b.x)) - o[w[0]].a.x, g = [...r].sort(([, w], [, _]) => v(w) - v(_)), x = (w, _, S, O) => Rs(n, _, S, O, w) + s.v(_, S, O), M = (w, _, S, O) => pe(i, _, Math.min(S, O), Math.max(S, O), w) + s.h(_, S, O) + b(w, _, S, O), E = (w, _, S, O, L, q, J) => {
    const K = O.map((Q) => M(S, w.y, w.x, Q)), it = L.map((Q) => M(S, _.y, Q, _.x));
    for (const Q of q) {
      const xt = O.map((k, P) => $a + K[P] + x(S, k, w.y, Q)), ft = L.map((k, P) => it[P] + x(S, k, Q, _.y));
      O.forEach(
        (k, P) => L.forEach((R, C) => {
          if (R <= k || xt[P] + ft[C] >= J.cost) return;
          let D = xt[P] + ft[C] + M(S, Q, k, R) + In * (Ot(Q) + Ot(k) + Ot(R));
          if (D >= J.cost) return;
          const V = [w, { x: k, y: w.y }, { x: k, y: Q }, { x: R, y: Q }, { x: R, y: _.y }, _];
          D += p(S, V), D < J.cost && (J = { cost: D, pts: V });
        })
      );
    }
    return J;
  }, H = (w) => {
    const _ = (S) => w.slice().sort((O, L) => Ot(O) - Ot(L) || S * (O - L)).slice(0, 6);
    return [_(1), _(-1)];
  }, tt = (w, _) => {
    const S = Math.round((w.y + _.y) / 2 / A) * A;
    return [...Bn.map((O) => S + O), ...s.around(w.x, _.x, w.y, _.y)];
  };
  for (const [w, _] of g) {
    u.add(w);
    const S = o[_[0]].a, O = S.x + t / 2, L = _.filter((T) => o[T].y !== void 0 || o[T].xa !== void 0 || o[T].xb !== void 0);
    for (const T of L) {
      const { b: B, y: X, xa: I, xb: j } = o[T], [ot, at] = H(Bs(O + 0.5, B.x - t / 2 - 0.5, S.x)), mt = I !== void 0 ? [Math.max(I, O)] : ot, ws = j !== void 0 ? [Math.min(j, B.x - t / 2)] : at, Ye = Z((S.x + B.x) / 2), Ce = { cost: 1 / 0, pts: [S, { x: Ye, y: S.y }, { x: Ye, y: B.y }, B] };
      a[T] = ee(E(S, B, w, mt, ws, X !== void 0 ? [X] : tt(S, B), Ce).pts), f(a[T], w);
    }
    const q = _.filter((T) => !L.includes(T));
    if (!q.length) continue;
    const J = Math.min(...q.map((T) => o[T].b.x)), K = q.map((T) => o[T].b.y), it = Math.min(S.y, ...K), Q = Math.max(S.y, ...K), xt = J - t / 2, ft = q.map((T) => o[T].x).find((T) => T !== void 0), k = (T) => q.map((B) => {
      const X = (j) => Math.floor((o[B].b.x - t / 2) / j) * j, I = T <= o[B].b.x - t / 2 ? T : Math.max(O, X(A) >= O ? X(A) : X(W));
      return ee([S, { x: I, y: S.y }, { x: I, y: o[B].b.y }, o[B].b]);
    }), P = (T) => {
      k(T).forEach((B, X) => {
        a[q[X]] = B, f(B, w);
      });
    };
    if (ft !== void 0) {
      P(Math.max(ft, O));
      continue;
    }
    const R = Z((S.x + J) / 2), C = (T) => (Li(n, T, it, Q, w) ? ji : 0) + pe(i, S.y, S.x, T, w) + s.h(S.y, S.x, T) + s.v(T, it, Q) + q.reduce((B, X) => B + pe(i, o[X].b.y, T, o[X].b.x, w) + s.h(o[X].b.y, T, o[X].b.x), 0), D = Bs(O + 0.5, xt - 0.5, R).filter((T) => C(T) === 0), V = D.filter((T) => k(T).every((B) => p(w, B) === 0)).slice(0, 8), G = (T) => k(T).reduce((B, X) => B + 1e3 * m(w, X), 0) + q.reduce((B, X) => B + b(w, o[X].b.y, T, o[X].b.x), 0) + b(w, S.y, S.x, T), lt = V.length ? V.reduce((T, B) => G(B) < G(T) ? B : T) : D[0];
    if (lt !== void 0) {
      P(lt);
      continue;
    }
    for (const T of q) {
      const B = o[T].b, X = Z((S.x + B.x) / 2), I = Bs(O + 0.5, B.x - t / 2 - 0.5, X);
      let j = { cost: 1 / 0, pts: [S, { x: X, y: S.y }, { x: X, y: B.y }, B] };
      for (const ot of I) {
        let at = M(w, S.y, S.x, ot) + x(w, ot, S.y, B.y) + M(w, B.y, ot, B.x);
        const mt = [S, { x: ot, y: S.y }, { x: ot, y: B.y }, B];
        if (at < j.cost && (at += p(w, mt)), at < j.cost && (j = { cost: at, pts: mt }), at === 0) break;
      }
      if (j.cost > 0) {
        const [ot, at] = H(I);
        j = E(S, B, w, ot, at, tt(S, B), j);
      }
      a[T] = ee(j.pts), f(a[T], w);
    }
  }
  return o.forEach(({ a: w, b: _, net: S, y: O, xa: L, xb: q }, J) => {
    if (a[J]) return;
    const K = zi(w, _, t);
    if (K.length === 6) {
      const it = [0, 1, 2, 3], Q = Math.ceil(K[1].x / A) * A, xt = Math.floor(K[3].x / A) * A;
      K[2].y = Math.round(K[2].y / A) * A;
      const ft = L !== void 0 ? [Math.max(L, w.x + t / 2)] : it.map((C) => Q + C * A), k = q !== void 0 ? [Math.min(q, _.x - t / 2)] : it.map((C) => xt - C * A), P = O !== void 0 ? [O] : [...Bn.map((C) => K[2].y + C), ...s.around(Math.min(w.x, _.x) - t, Math.max(w.x, _.x) + t, w.y, _.y)];
      let R = { cost: 1 / 0, x1: ft[0], x2: k[0], y: P[0] };
      t: for (const C of P)
        for (const D of ft)
          for (const V of k) {
            const G = pe(i, w.y, w.x, D, S) + Rs(n, D, w.y, C, S) + pe(i, C, Math.min(D, V), Math.max(D, V), S) + Rs(n, V, C, _.y, S) + pe(i, _.y, V, _.x, S) + s.h(w.y, w.x, D) + s.v(D, w.y, C) + s.h(C, D, V) + s.v(V, C, _.y) + s.h(_.y, V, _.x) + p(S, [w, { x: D, y: w.y }, { x: D, y: C }, { x: V, y: C }, { x: V, y: _.y }, _]) + In * Ot(C);
            if (G < R.cost && (R = { cost: G, x1: D, x2: V, y: C }), G === 0) break t;
          }
      K[1] = { x: R.x1, y: w.y }, K[2] = { x: R.x1, y: R.y }, K[3] = { x: R.x2, y: R.y }, K[4] = { x: R.x2, y: _.y };
    }
    a[J] = ee(K), f(a[J], S);
  }), { routes: a, junctions: _a(o.map((w) => w.net), a) };
}
function zn(o, t, e = W / 2) {
  const s = o.flatMap((i, a) => i.slice(1).map((r, l) => ({ net: t[a], p: i[l], q: r }))), n = [];
  for (let i = 0; i < s.length; i++)
    for (let a = i + 1; a < s.length; a++) {
      const [r, l] = [s[i], s[a]];
      if (r.net === l.net) continue;
      const c = r.p.y === r.q.y && l.p.y === l.q.y && Math.abs(r.p.y - l.p.y) < e, d = !c && r.p.x === r.q.x && l.p.x === l.q.x && Math.abs(r.p.x - l.p.x) < e;
      if (!c && !d) continue;
      const p = c ? "x" : "y", m = Math.max(Math.min(r.p[p], r.q[p]), Math.min(l.p[p], l.q[p])), f = Math.min(Math.max(r.p[p], r.q[p]), Math.max(l.p[p], l.q[p]));
      f - m > 0.5 && n.push({ dir: c ? "h" : "v", c: c ? r.p.y : r.p.x, lo: m, hi: f });
    }
  return n;
}
function Sa(o, t, e, s, n = W) {
  const i = /* @__PURE__ */ new Map();
  t.forEach((l, c) => {
    const d = `${l}|${e[c][1]}`;
    (i.get(d) ?? i.set(d, []).get(d)).push(c);
  });
  const a = (l, c, d, p, m, f) => (i.get(`${l}|${c}`) ?? []).some((y) => {
    const u = o[y];
    for (let b = 0; b < u.length - 1; b++) {
      const [v, g] = [u[b], u[b + 1]];
      if (d ? v.y !== g.y || Math.abs(v.y - p) > 0.5 : v.x !== g.x || Math.abs(v.x - p) > 0.5) continue;
      const [x, M] = d ? [Math.min(v.x, g.x), Math.max(v.x, g.x)] : [Math.min(v.y, g.y), Math.max(v.y, g.y)];
      if (x <= m + 0.5 && f - 0.5 <= M) return !0;
    }
    return !1;
  }), r = [];
  for (let l = 0; l < o.length; l++) {
    const c = o[l];
    for (let d = 0; d < c.length - 1; d++) {
      const [p, m] = [c[d], c[d + 1]], f = p.y === m.y;
      for (const { id: y, r: u } of s) {
        if (y === e[l][0] || y === e[l][1]) continue;
        const [b, v, g, x] = [u.x - n, u.x + u.w + n, u.y - n, u.y + u.h + n], [M, E] = f ? [Math.max(Math.min(p.x, m.x), b), Math.min(Math.max(p.x, m.x), v)] : [Math.max(Math.min(p.y, m.y), g), Math.min(Math.max(p.y, m.y), x)];
        (f ? g + 0.5 < p.y && p.y < x - 0.5 : b + 0.5 < p.x && p.x < v - 0.5) && E - M > n + 0.5 && !a(t[l], y, f, f ? p.y : p.x, M, E) && r.push({ dir: f ? "h" : "v", c: f ? p.y : p.x, r: u, id: y, n: l });
      }
    }
  }
  return r;
}
function Ea(o, t) {
  const e = [];
  return o.forEach((s, n) => {
    for (let i = 0; i < s.length - 1; i++) {
      const [a, r] = [s[i], s[i + 1]], l = a.y === r.y;
      for (const { id: c, r: d } of t)
        (l ? d.y + 0.5 < a.y && a.y < d.y + d.h - 0.5 && Math.max(a.x, r.x) > d.x + 0.5 && Math.min(a.x, r.x) < d.x + d.w - 0.5 : d.x + 0.5 < a.x && a.x < d.x + d.w - 0.5 && Math.max(a.y, r.y) > d.y + 0.5 && Math.min(a.y, r.y) < d.y + d.h - 0.5) && e.push({ dir: l ? "h" : "v", c: l ? a.y : a.x, r: d, id: c, n });
    }
  }), e;
}
function Aa(o) {
  const t = [];
  for (const e of o)
    for (let s = 0; s < e.length - 1; s++) {
      const [n, i] = [e[s], e[s + 1]];
      n.y === i.y && n.x !== i.x && Ot(n.y) ? t.push({ dir: "h", c: n.y }) : n.x === i.x && n.y !== i.y && Ot(n.x) && t.push({ dir: "v", c: n.x });
    }
  return t;
}
function _a(o, t) {
  const e = /* @__PURE__ */ new Map();
  o.forEach((n, i) => (e.get(n) ?? e.set(n, []).get(n)).push(t[i]));
  const s = [];
  for (const [n, i] of e) {
    if (i.length < 2) continue;
    const a = [];
    for (const l of i) for (let c = 0; c < l.length - 1; c++) a.push([l[c], l[c + 1]]);
    const r = /* @__PURE__ */ new Set();
    for (const l of i)
      for (const c of l.slice(1, -1)) {
        const d = `${c.x},${c.y}`;
        if (r.has(d)) continue;
        r.add(d);
        const p = /* @__PURE__ */ new Set();
        for (const [m, f] of a)
          if (m.x === f.x && Math.abs(m.x - c.x) < 0.5) {
            const y = Math.min(m.y, f.y), u = Math.max(m.y, f.y);
            c.y >= y - 0.5 && c.y <= u + 0.5 && (y < c.y - 0.5 && p.add("u"), u > c.y + 0.5 && p.add("d"));
          } else if (m.y === f.y && Math.abs(m.y - c.y) < 0.5) {
            const y = Math.min(m.x, f.x), u = Math.max(m.x, f.x);
            c.x >= y - 0.5 && c.x <= u + 0.5 && (y < c.x - 0.5 && p.add("l"), u > c.x + 0.5 && p.add("r"));
          }
        p.size >= 3 && s.push({ x: c.x, y: c.y, net: n });
      }
  }
  return s;
}
function Ln(o, t) {
  let e = { d: 1 / 0, q: t[0] };
  for (let s = 0; s < t.length - 1; s++) {
    const [n, i] = [t[s], t[s + 1]], a = {
      x: Math.min(Math.max(o.x, Math.min(n.x, i.x)), Math.max(n.x, i.x)),
      y: Math.min(Math.max(o.y, Math.min(n.y, i.y)), Math.max(n.y, i.y))
    }, r = Math.hypot(o.x - a.x, o.y - a.y);
    r < e.d && (e = { d: r, q: a });
  }
  return e;
}
function ee(o) {
  return o.filter((t, e) => e === 0 || t.x !== o[e - 1].x || t.y !== o[e - 1].y);
}
const Se = 5, Ee = 6;
function qi(o, t = Se, e = Ee) {
  const s = [], n = (i) => {
    let a = 0, r = s.length;
    for (; a < r; ) {
      const l = a + r >> 1;
      s[l].x <= i ? a = l + 1 : r = l;
    }
    return a;
  };
  for (const { pts: i, net: a } of o)
    for (let r = 0; r < i.length - 1; r++) {
      const [l, c] = [i[r], i[r + 1]];
      l.x === c.x && s.push({ x: l.x, y1: Math.min(l.y, c.y), y2: Math.max(l.y, c.y), net: a });
    }
  return s.sort((i, a) => i.x - a.x), o.map(({ pts: i, net: a }) => {
    const r = i.slice(0, -1).map(() => []), l = (c) => i[c].y === i[c + 1].y ? Math.sign(i[c + 1].x - i[c].x) : 0;
    for (let c = 0; c < i.length - 1; ) {
      const d = l(c);
      let p = c;
      for (; d && p + 1 < i.length - 1 && l(p + 1) === d; ) p++;
      if (!d) {
        c++;
        continue;
      }
      const [m, f] = [i[c], i[p + 1]], y = (M) => M > 0 && M < i.length - 1 ? Ca : e + t, [u, b] = d > 0 ? [c, p + 1] : [p + 1, c], v = Math.min(m.x, f.x) + y(u), g = Math.max(m.x, f.x) - y(b), x = [];
      for (let M = n(v); M < s.length && s[M].x < g; M++) {
        const E = s[M];
        E.net !== a && m.y > E.y1 + 1 && m.y < E.y2 - 1 && x.push(E.x);
      }
      x.sort((M, E) => d * (M - E));
      for (const [M, E] of x.entries()) {
        if (M > 0 && Math.abs(E - x[M - 1]) <= 2 * t) continue;
        let H = c;
        for (; H < p && d * (E - i[H + 1].x) > 0; ) H++;
        r[H].push(E);
      }
      c = p + 1;
    }
    return r;
  });
}
function Oa(o, t, e = Se, s = Ee) {
  const n = o.map((r, l) => ({ pts: r, net: t[l] })), i = qi(n, e, s), a = [];
  return n.forEach(
    ({ pts: r }, l) => i[l].forEach((c, d) => {
      const [p, m] = [r[d], r[d + 1]];
      for (const f of c)
        d > 0 && r[d - 1].x === p.x && Math.abs(f - p.x) < s + e ? a.push({ corner: p.x, x: f }) : d + 1 < r.length - 1 && r[d + 2].x === m.x && Math.abs(m.x - f) < s + e && a.push({ corner: m.x, x: f });
    })
  ), a;
}
function Dn(o, t = Ee, e, s = Se, n) {
  const i = ee(o);
  if (i.length < 2) return "";
  const a = Ys(i, e, t, s);
  let r = `M${i[0].x} ${i[0].y}`;
  const l = (d) => {
    for (const p of a.segs[d] ?? []) r += p.lead + p.arc;
  };
  for (let d = 1; d < i.length - 1; d++) {
    l(d - 1);
    const [p, m, f] = [i[d - 1], i[d], i[d + 1]], y = Math.hypot(m.x - p.x, m.y - p.y), u = Math.hypot(f.x - m.x, f.y - m.y), b = Math.min(t, y / 2, u / 2);
    if (p.x === m.x && m.x === f.x || p.y === m.y && m.y === f.y) continue;
    if (b <= 0 || n != null && n.has(`${m.x},${m.y}`) || a.merged.has(d)) {
      r += `L${m.x} ${m.y}`;
      continue;
    }
    const v = m.x - Math.sign(m.x - p.x) * b, g = m.y - Math.sign(m.y - p.y) * b, x = m.x + Math.sign(f.x - m.x) * b, M = m.y + Math.sign(f.y - m.y) * b;
    r += `L${v} ${g}Q${m.x} ${m.y} ${x} ${M}`;
  }
  l(i.length - 2);
  const c = i[i.length - 1];
  return `${r}L${c.x} ${c.y}`;
}
const Ca = 3;
function Ys(o, t, e, s) {
  const n = /* @__PURE__ */ new Set();
  return { segs: o.slice(0, -1).map((a, r) => {
    const l = o[r + 1], c = t == null ? void 0 : t[r];
    if (!(c != null && c.length) || a.y !== l.y) return [];
    const d = Math.sign(l.x - a.x), p = (f) => d > 0 === f ? 1 : 0, m = [];
    return c.forEach((f, y) => {
      const u = y === 0 && r > 0 && o[r - 1].x === a.x && Math.abs(f - a.x) < e + s, b = !u && y === c.length - 1 && r + 1 < o.length - 1 && o[r + 2].x === l.x && Math.abs(l.x - f) < e + s;
      if (u) {
        const v = o[r - 1].y > a.y, g = f + d * s;
        n.add(r);
        const x = Math.abs(g - a.x) / 2;
        m.push({ x: f, lead: `L${a.x} ${a.y}`, from: a, rx: x, ry: x, sweep: p(v), arc: `A${x} ${x} 0 0 ${p(v)} ${g} ${a.y}` });
      } else if (b) {
        const v = o[r + 2].y < l.y, g = { x: f - d * s, y: a.y };
        n.add(r + 1);
        const x = Math.abs(l.x - g.x) / 2;
        m.push({ x: f, lead: `L${g.x} ${g.y}`, from: g, rx: x, ry: x, sweep: p(v), arc: `A${x} ${x} 0 0 ${p(v)} ${l.x} ${l.y}` });
      } else {
        const v = { x: f - d * s, y: a.y };
        m.push({ x: f, lead: `L${v.x} ${v.y}`, from: v, rx: s, ry: s, sweep: p(!0), arc: `A${s} ${s} 0 0 ${p(!0)} ${f + d * s} ${a.y}` });
      }
    }), m;
  }), merged: n };
}
function Pa(o, t, e = Se, s = Ee) {
  if (!(t != null && t.some((i) => i == null ? void 0 : i.length))) return "";
  const n = ee(o);
  return Ys(n, t, s, e).segs.flat().map((i) => `M${i.from.x} ${i.from.y}${i.arc}`).join("");
}
function Na(o, t, e = Se, s = 50, n = Ee) {
  if (!(t != null && t.some((c) => c == null ? void 0 : c.length))) return "";
  const i = ee(o), a = e * Math.cos(s * Math.PI / 180), r = (c) => +c.toFixed(2);
  let l = "";
  for (const c of Ys(i, t, n, e).segs.flat()) {
    const d = c.sweep === 1 ? 1 : -1, p = Math.sign(c.x - c.from.x) || 1, m = c.from.x + p * c.rx, f = p > 0 == d > 0, y = (v) => {
      const g = Math.max(-1, Math.min(1, (v - m) / c.rx));
      return { x: v, y: c.from.y + (f ? -1 : 1) * c.ry * Math.sqrt(1 - g * g) };
    }, u = y(c.x - p * a), b = y(c.x + p * a);
    l += `M${r(u.x)} ${r(u.y)}A${c.rx} ${c.ry} 0 0 ${c.sweep} ${r(b.x)} ${r(b.y)}`;
  }
  return l;
}
function Hn(o, t, e, s) {
  return { x: Math.min(o, e), y: Math.min(t, s), w: Math.abs(e - o), h: Math.abs(s - t) };
}
function Qs(o, t) {
  return t.x >= o.x && t.y >= o.y && t.x + t.w <= o.x + o.w && t.y + t.h <= o.y + o.h;
}
function Fi(o, t) {
  return o.x < t.x + t.w && t.x < o.x + o.w && o.y < t.y + t.h && t.y < o.y + o.h;
}
function Vi(o, t, e, s, n = 1) {
  const i = vs(o);
  if (!i) return "";
  const a = t - ie * n / 2, r = e - xe * n / 2;
  return N`<g class="glyph" transform="translate(${a} ${r}) scale(${n})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${s}">
    ${i.axes ? N`<path class="axes" d=${ha} stroke="currentColor" stroke-width=${0.9 / n} opacity="0.45"></path>` : ""}
    ${i.thin ? N`<path class="thin" d=${i.thin} stroke="currentColor" stroke-width=${1 / n} opacity="0.6"></path>` : ""}
    <path class="main" d=${i.main} stroke=${s} stroke-width=${1.6 / Math.sqrt(n)}></path>
  </g>`;
}
function Ta(o, t = 26) {
  if (!vs(o)) return "";
  const e = t * xe / ie;
  return N`<svg width=${t} height=${e} viewBox="-1 -1 ${ie + 2} ${xe + 2}" aria-hidden="true">
    ${Vi(o, ie / 2, xe / 2, "currentColor")}</svg>`;
}
const Ae = "USER:", Ra = "user", Ba = "#5c6bc0";
function Vt(o) {
  return o.startsWith(Ae);
}
function fs(o) {
  return Ae + o;
}
function Ia(o) {
  if (o.ports) return o.ports;
  const t = new Map(o.blocks.map((s) => [s.id, s])), e = (s) => {
    const n = t.get(s), i = n != null && n.type.endsWith("_BOOL") ? "BOOL" : "REAL";
    return { id: s, label: String((n == null ? void 0 : n.params.name) ?? s), type: i };
  };
  return { inputs: o.inputs.map(e), outputs: o.outputs.map(e) };
}
function za(o) {
  const { inputs: t, outputs: e } = Ia(o), s = new Map(o.blocks.map((a) => [a.id, a])), n = (a) => {
    var l;
    const r = (l = s.get(a.id)) == null ? void 0 : l.params.IN;
    return r ?? xs(a.type);
  }, i = Object.fromEntries([...t, ...e].map((a) => [a.id, a.label]));
  return {
    type: fs(o.id),
    category: Ra,
    symbol: o.name || o.id,
    color: Ba,
    doc: "",
    title: o.name || o.id,
    desc: o.desc ?? "",
    port_desc: {},
    labels: i,
    inputs: Object.fromEntries(t.map((a) => [a.id, a.type])),
    outputs: Object.fromEntries(e.map((a) => [a.id, a.type])),
    params: {},
    input_defaults: Object.fromEntries(t.map((a) => [a.id, n(a)])),
    meta: {}
  };
}
function La(o, t) {
  return [...o.filter((e) => !Vt(e.type)), ...t.map(za)];
}
function Ki(o) {
  if (!Vt(o.type)) return o.symbol;
  const t = o.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((s) => s[0]).join("") : t[0] ?? o.symbol).slice(0, 3).toUpperCase();
}
function Qe(o) {
  return new Map(o.map((t) => [t.type, t]));
}
class Da {
  constructor(t, e) {
    this.catalog = e, this.version = 0, this.pendingRefRenames = [], this.listeners = /* @__PURE__ */ new Set(), this.plan = structuredClone(t);
  }
  onChange(t) {
    return this.listeners.add(t), () => this.listeners.delete(t);
  }
  changed() {
    this.version++;
    for (const t of this.listeners) t();
  }
  block(t) {
    return this.plan.blocks.find((e) => e.id === t);
  }
  /** New unique id like ``ton3`` for the given block type. */
  newId(t, e = /* @__PURE__ */ new Set()) {
    const s = Vt(t) ? t.slice(Ae.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), n = /* @__PURE__ */ new Set([...this.plan.blocks.map((a) => a.id), ...e]);
    let i = 1;
    for (; n.has(`${s}${i}`); ) i++;
    return `${s}${i}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, s, n) {
    if (!this.catalog.get(t)) throw new Error(`unknown block type ${t}`);
    return { id: this.newId(t, n), type: t, x: e, y: s, params: {} };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => {
      const s = Rt(e, this.catalog.get(e.type));
      return e.type === et ? Qs(t, s) : Fi(t, s);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((r) => t.has(r.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, n = 1 / 0, i = -1 / 0, a = -1 / 0;
    for (const r of e) {
      const l = Rt(r, this.catalog.get(r.type));
      s = Math.min(s, l.x), n = Math.min(n, l.y), i = Math.max(i, l.x + l.w), a = Math.max(a, l.y + l.h);
    }
    return { x: s, y: n, w: i - s, h: a - n };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const Ha = /^[A-Za-z0-9_]+$/;
function Wi(o, t, e) {
  return Ha.test(e) ? e !== t && o.block(e) ? h("Block id already used") : null : h("Only letters, digits and _");
}
class ja {
  constructor(t, e) {
    this.from = t, this.to = e, this.label = h("Rename block");
  }
  swap(t, e, s) {
    const n = t.block(e);
    if (n) {
      n.id = s;
      for (const i of t.plan.wires)
        i.from[0] === e && (i.from = [s, i.from[1]]), i.to[0] === e && (i.to = [s, i.to[1]]);
    }
  }
  do(t) {
    this.swap(t, this.from, this.to);
  }
  undo(t) {
    this.swap(t, this.to, this.from);
  }
}
class ms {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = h("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((n) => Ut(n, s)));
  }
}
class Gi {
  constructor(t) {
    this.ids = t, this.label = h("Delete blocks"), this.removed = [], this.removedWires = [];
  }
  do(t) {
    const e = new Set(this.ids);
    this.removed = [], this.removedWires = [], t.plan.blocks.forEach((s, n) => e.has(s.id) && this.removed.push({ index: n, block: s })), t.plan.wires.forEach(
      (s, n) => (e.has(s.from[0]) || e.has(s.to[0])) && this.removedWires.push({ index: n, wire: s })
    ), t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !e.has(s.from[0]) && !e.has(s.to[0]));
  }
  undo(t) {
    for (const { index: e, block: s } of this.removed) t.plan.blocks.splice(e, 0, s);
    for (const { index: e, wire: s } of this.removedWires) t.plan.wires.splice(e, 0, s);
  }
}
class jn {
  constructor(t, e, s) {
    this.ids = t, this.dx = e, this.dy = s, this.label = h("Move");
  }
  shift(t, e, s) {
    const n = new Set(this.ids);
    for (const i of t.plan.blocks)
      n.has(i.id) && (i.x += e, i.y += s);
  }
  do(t) {
    this.shift(t, this.dx, this.dy);
  }
  undo(t) {
    this.shift(t, -this.dx, -this.dy);
  }
}
function Ut(o, t) {
  return o.from[0] === t.from[0] && o.from[1] === t.from[1] && o.to[0] === t.to[0] && o.to[1] === t.to[1];
}
class Ua {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const s = new bo(e);
      this.steps.set(s, e), this.done.push(s);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model), e && this.steps.set(t, { label: t.label, d: xo(e, this.model.plan), h: fi(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
  }
  undo() {
    const t = this.done.pop();
    return t ? (t.undo(this.model), this.undone.push(t), this.flush(), this.model.changed(), !0) : !1;
  }
  redo() {
    const t = this.undone.pop();
    return t ? (t.do(this.model), this.done.push(t), this.flush(), this.model.changed(), !0) : !1;
  }
  /** Write the steps that lead to the current plan to the store. */
  flush() {
    if (!this.store) return;
    let t = this.done.length;
    for (; t > 0 && this.steps.has(this.done[t - 1]); ) t--;
    const e = this.done.slice(t), s = this.savedAt ? e.indexOf(this.savedAt) + 1 : 0;
    this.store.save(
      e.map((n) => this.steps.get(n)),
      this.savedRev !== void 0 && s ? { rev: this.savedRev, n: s } : void 0
    );
  }
  get canUndo() {
    return this.done.length > 0;
  }
  get canRedo() {
    return this.undone.length > 0;
  }
  /** True when there are changes since the last ``markSaved``. */
  get dirty() {
    return this.done.at(-1) !== this.savedAt;
  }
  markSaved() {
    this.savedAt = this.done.at(-1), this.savedRev = this.model.plan.rev, this.flush();
  }
}
function Ji(o, t) {
  return o === t || o === "INT" && t === "REAL";
}
function me(o, t, e, s) {
  const n = o.block(t), i = n && o.catalog.get(n.type);
  return s === "in" ? n && zt(i, n.params)[e] : i == null ? void 0 : i.outputs[e];
}
function $t(o) {
  return `${o.from[0]}.${o.from[1]}>${o.to[0]}.${o.to[1]}`;
}
function be(o) {
  return `${o[0]}.${o[1]}`;
}
function Xi(o, t) {
  var e;
  return (e = o.plan.wires.find((s) => be(s.from) === t && s.x !== void 0)) == null ? void 0 : e.x;
}
function Zi(o, t, e) {
  return o.plan.wires.find((s) => s.to[0] === t && s.to[1] === e);
}
function qa(o, t, e, s) {
  const n = /* @__PURE__ */ new Map();
  for (const r of o.plan.wires)
    r.delay || s && Ut(r, s) || (n.get(r.from[0]) ?? n.set(r.from[0], []).get(r.from[0])).push(r.to[0]);
  const i = /* @__PURE__ */ new Set(), a = [e];
  for (; a.length; ) {
    const r = a.pop();
    if (r === t) return !0;
    i.has(r) || (i.add(r), a.push(...n.get(r) ?? []));
  }
  return !1;
}
function Is(o, t, e, s) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? h("Two inputs") : h("Two outputs") };
  const [n, i] = t.dir === "out" ? [t, e] : [e, t], a = me(o, n.id, n.name, "out"), r = me(o, i.id, i.name, "in");
  if (!a || !r) return { ok: !1, reason: h("Unknown port") };
  if (!Ji(a, r)) return { ok: !1, reason: h("{a} → {b} needs a conversion block", { a, b: r }) };
  const l = { from: [n.id, n.name], to: [i.id, i.name] }, c = Zi(o, i.id, i.name), d = c && !(s && Ut(c, s)) ? c : void 0;
  if (d && Ut(d, l)) return { ok: !1, reason: h("Already connected") };
  qa(o, n.id, i.id, d ?? s) && (l.delay = !0);
  const p = Xi(o, be(l.from));
  return p !== void 0 && (l.x = p), { ok: !0, wire: l, replaces: d };
}
class fe {
  constructor(t, e, s = h("Change wires")) {
    this.remove = t, this.add = e, this.label = s, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, s) => {
      this.remove.some((n) => Ut(n, e)) && this.removedAt.push({ index: s, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((s) => Ut(s, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((s) => Ut(s, e)));
    for (const { index: e, wire: s } of this.removedAt) t.plan.wires.splice(e, 0, s);
  }
}
class zs {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = h("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => be(e.from) === this.net);
  }
  do(t) {
    const e = this.wires(t);
    this.prev = e.map((s) => s.x);
    for (const s of e)
      this.x === void 0 ? delete s.x : s.x = this.x;
  }
  undo(t) {
    this.wires(t).forEach((e, s) => {
      this.prev[s] === void 0 ? delete e.x : e.x = this.prev[s];
    });
  }
}
class Re {
  constructor(t, e, s) {
    this.key = t, this.field = e, this.value = s, this.label = h("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => $t(e) === this.key);
  }
  set(t, e) {
    e === void 0 ? delete t[this.field] : t[this.field] = e;
  }
  do(t) {
    const e = this.wire(t);
    e && (this.prev = e[this.field], this.set(e, this.value));
  }
  undo(t) {
    const e = this.wire(t);
    e && this.set(e, this.prev);
  }
}
class Fa {
  constructor(t, e) {
    this.id = t, this.port = e, this.label = h("Negate");
  }
  flip(t) {
    const e = t.block(this.id);
    if (!e) return;
    const s = new Set(e.neg ?? []);
    s.has(this.port) ? s.delete(this.port) : s.add(this.port), s.size ? e.neg = [...s].sort() : delete e.neg;
  }
  do(t) {
    this.flip(t);
  }
  undo(t) {
    this.flip(t);
  }
}
class ye {
  constructor(t, e = h("Change")) {
    this.cmds = t, this.label = e;
  }
  do(t) {
    for (const e of this.cmds) e.do(t);
  }
  undo(t) {
    for (const e of [...this.cmds].reverse()) e.undo(t);
  }
}
function xs(o) {
  return o === "BOOL" ? !1 : 0;
}
function Va(o, t, e) {
  var s;
  return e.kind === "entity" || o === "entity_id" ? { kind: "entity" } : (s = e.options) != null && s.length ? { kind: "choice" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function Ka(o, t = {}) {
  const e = Object.values(o.inputs)[0] ?? "REAL", s = Object.entries(o.params).map(([n, i]) => {
    const a = o.meta[n] ?? {}, r = Va(n, i, a);
    return {
      key: n,
      ...r,
      type: r.kind === "optional" ? e : r.type,
      default: i,
      meta: a,
      desc: o.port_desc[n] ?? a.desc ?? "",
      input: !1
    };
  });
  for (const [n, i] of Object.entries(zt(o, t)))
    s.push({
      key: n,
      kind: i === "BOOL" ? "bool" : "number",
      type: i,
      default: o.input_defaults[n] ?? xs(i),
      meta: o.meta[n] ?? {},
      desc: o.port_desc[n] ?? "",
      input: !0
    });
  return s;
}
function tn(o) {
  const t = o.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Un(o, t) {
  let e;
  if (o.kind === "bool") e = !!t;
  else if (o.kind === "entity" || o.kind === "text") e = String(t).trim();
  else if (o.kind === "choice") {
    if (e = String(t), !o.meta.options.includes(e)) return { ok: !1, error: h("Invalid choice") };
  } else {
    const s = String(t).trim();
    if (o.kind === "optional" && !s) return { ok: !0, value: void 0 };
    if (o.kind === "optional" && o.type === "BOOL") e = s === "true" || s === "1";
    else {
      if (!s && o.kind === "number") return { ok: !0, value: void 0 };
      const n = tn(s);
      if (n === null) return { ok: !1, error: h("Not a number") };
      if (o.meta.min !== void 0 && n < o.meta.min) return { ok: !1, error: h("At least {n}", { n: o.meta.min }) };
      if (o.meta.max !== void 0 && n > o.meta.max) return { ok: !1, error: h("At most {n}", { n: o.meta.max }) };
      e = n;
    }
  }
  return { ok: !0, value: e === o.default ? void 0 : e };
}
function Ue(o) {
  return o == null ? "" : typeof o == "boolean" ? o ? "1" : "0" : typeof o == "number" ? String(Number(o.toPrecision(6))) : o;
}
function Wa(o, t, e) {
  const s = o.block(t), n = s && o.catalog.get(s.type), i = s && zt(n, s.params)[e];
  if (!s || !n || !i) return null;
  const a = Object.prototype.hasOwnProperty.call(s.params, e);
  return { value: a ? s.params[e] : n.input_defaults[e] ?? xs(i), explicit: a, type: i };
}
class qe {
  constructor(t, e) {
    this.id = t, this.patch = e, this.label = h("Properties"), this.before = {};
  }
  apply(t, e) {
    const s = t.block(this.id);
    s && (e.params && (s.params = structuredClone(e.params)), e.comment !== void 0 && (e.comment ? s.comment = e.comment : delete s.comment), e.neg && (e.neg.length ? s.neg = [...e.neg] : delete s.neg), e.expose && (Object.keys(e.expose).length ? s.expose = structuredClone(e.expose) : delete s.expose), e.hand && (Object.keys(e.hand).length ? s.hand = structuredClone(e.hand) : delete s.hand), e.retain !== void 0 && (e.retain ? delete s.retain : s.retain = !1));
  }
  do(t) {
    const e = t.block(this.id);
    e && (this.before = {}, this.patch.params && (this.before.params = structuredClone(e.params)), this.patch.comment !== void 0 && (this.before.comment = e.comment ?? ""), this.patch.neg && (this.before.neg = [...e.neg ?? []]), this.patch.expose && (this.before.expose = structuredClone(e.expose ?? {})), this.patch.hand && (this.before.hand = structuredClone(e.hand ?? {})), this.patch.retain !== void 0 && (this.before.retain = e.retain !== !1), this.apply(t, this.patch));
  }
  undo(t) {
    this.apply(t, this.before);
  }
}
function Ga(o, t, e, s) {
  const n = o.block(t);
  if (!n) return null;
  const i = { ...n.params };
  s === void 0 ? delete i[e] : i[e] = s;
  const a = new qe(t, { params: i });
  return a.label = h("Constant"), a;
}
function Ja(o, t, e) {
  const s = o.block(t), n = s && o.catalog.get(s.type), i = n == null ? void 0 : n.variadic;
  if (!s || !n || !i || e < i.min || e > i.max || e === ps(n, s.params)) return null;
  const a = new Set(Object.keys(zt(n, { [oe]: e }))), r = (p) => p in n.inputs && !a.has(p), l = Object.fromEntries(Object.entries(s.params).filter(([p]) => !r(p)));
  e === i.min ? delete l[oe] : l[oe] = e;
  const c = [], d = o.plan.wires.filter((p) => p.to[0] === t && r(p.to[1]));
  return d.length && c.push(new fe(d, [])), c.push(new qe(t, { params: l, neg: (s.neg ?? []).filter((p) => !r(p)) })), new ye(c, e > ps(n, s.params) ? h("Add input") : h("Remove input"));
}
class Xa {
  constructor(t) {
    this.patch = t, this.label = "Planeinstellungen", this.before = {};
  }
  do(t) {
    const e = t.plan;
    this.before = Object.fromEntries(Object.keys(this.patch).map((s) => [s, e[s]])), Object.assign(t.plan, this.patch);
  }
  undo(t) {
    Object.assign(t.plan, this.before);
  }
}
function qn(o) {
  const t = {};
  return o.name.trim() || (t.name = h("Name missing")), o.mode !== "event" && o.mode !== "cycle" && (t.mode = h("Unknown mode")), (!Number.isInteger(o.cycle_ms) || o.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function Yi(o, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  const e = o.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function Za(o, t) {
  return o.filter((e) => Yi(e, t.get(e.type))).length;
}
const dt = 8, ge = 3.5;
function Qi(o) {
  return `M0 ${Mt}V${dt}a${dt} ${dt} 0 0 1 ${dt} -${dt}H${o - dt}a${dt} ${dt} 0 0 1 ${dt} ${dt}V${Mt}Z`;
}
function Ya(o, t, e) {
  const s = e - Ai + 2, n = (i, a, r, l) => N`
    <g class="vbtn" data-inputs=${a} transform="translate(${i} ${s})">
      <title>${l}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${r ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return N`${t < o.max ? n(5, t + 1, !0, h("Add input (max. {n})", { n: o.max })) : ""}${t > o.min ? n(t < o.max ? 19 : 5, t - 1, !1, h("Remove last input")) : ""}`;
}
function Qa(o, t) {
  const { w: e, h: s } = Ni(o.params, o.comment), n = o.comment ? Ci(o.comment, e) : [h("Note – double-click to edit")];
  return N`
    <g class="block note ${t ? "selected" : ""} ${o.comment ? "" : "empty-note"}" data-id=${o.id} transform="translate(${o.x} ${o.y})">
      ${t ? N`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${s + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${s} rx="4"></rect>
      <text class="note-text">${n.map((i, a) => N`<tspan x="10" y=${20 + a * 14}>${i}</tspan>`)}</text>
    </g>`;
}
function to(o, t, e) {
  const { w: s, h: n } = e ?? Je(o.params), i = (o.comment ?? "").split(/\r?\n/)[0].trim();
  return N`
    <g class="block frame ${t ? "selected" : ""} ${i ? "" : "empty-frame"}" data-id=${o.id} data-type=${et}
       transform="translate(${o.x} ${o.y})">
      <title>${i || h("Area")} – ${h("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${s} height=${n} rx="10"></rect>
      <rect class="frame-hit" width=${s} height=${n} rx="10"></rect>
      <rect class="frame-title-hit" width=${s} height=${_i} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${i || h("Area – double-click to name")}</text>
      ${eo(o.id, 10, 10, !1)}
      ${t ? N`<g class="frame-grip" data-frameresize=${o.id}><title>${h("Drag: resize")}</title>
            <rect x=${s - 14} y=${n - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${s - 10} ${n - 2} L${s - 2} ${n - 10} M${s - 5} ${n - 2} L${s - 2} ${n - 5}"></path></g>` : ""}
    </g>`;
}
function eo(o, t, e, s) {
  return N`<g class="collapse-btn" data-collapse=${o} transform="translate(${t} ${e})">
    <title>${h(s ? "Expand area" : "Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${s ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function tr(o, t, e) {
  const s = t.box, { w: n, h: i } = s, a = t.symbol || h("Area"), r = (l) => {
    var m;
    const c = (l.dir === "in" ? t.inputs : t.outputs)[l.name], d = ((m = s.labels) == null ? void 0 : m[l.name]) ?? l.name, p = l.dir === "out";
    return N`
      <g class="port ${l.dir} ${c}" data-port=${l.name} data-dir=${l.dir}>
        <title>${d} (${c})</title>
        <circle class="hit" cx=${l.x} cy=${l.y} r="8"></circle>
        <circle class="dot" cx=${l.x} cy=${l.y} r=${ge}></circle>
        <text x=${p ? l.x - 8 : l.x + 8} y=${l.y + 3.5} text-anchor=${p ? "end" : "start"}>${d}</text>
      </g>`;
  };
  return N`
    <g class="block area ${e ? "selected" : ""}" data-id=${o.id} data-type=${et} transform="translate(${o.x} ${o.y})">
      <title>${a} – ${h("collapsed area, double-click: edit")}</title>
      ${s.area ? N`<rect class="area-rest" width=${s.area.w} height=${s.area.h} rx="10"></rect>` : ""}
      ${e ? N`<rect class="halo" x="-4" y="-4" width=${n + 8} height=${i + 8} rx=${dt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${n} height=${i} rx=${dt}></rect>
      <rect class="body area-body" width=${n} height=${i} rx=${dt}></rect>
      <path class="header" d=${Qi(n)} fill=${t.color}></path>
      <text class="symbol" x=${n / 2 + 8} y="14.5">${a}</text>
      ${eo(o.id, 2, 2, !0)}
      ${s.ports.map(r)}
    </g>`;
}
function er(o, t, e, s) {
  const { w: n, h: i } = ht(t, o.params), a = Object.keys(t.inputs).length > 0, r = i / 2, l = 16, c = a ? n - l - 4 : 4, d = `M${c} ${r - 9} L${c + l} ${r} L${c} ${r + 9} Z`, p = a ? `M0 ${r} H${c}` : `M${c + l} ${r} H${n}`, m = `M${c} ${r - 11} V${r + 11}`, [f, y] = Object.entries(a ? t.inputs : t.outputs)[0], u = a ? 0 : n, b = String(o.params.name ?? "") || "?";
  return N`
    <g class="block ref ${e ? "selected" : ""}" data-id=${o.id} transform="translate(${o.x} ${o.y})">
      <title>${t.title} (${o.type}) – ${o.id}
${t.desc}
${h("Double-click: rename · click target: jump")}</title>
      ${e ? N`<rect class="halo" x="-4" y="2" width=${n + 8} height=${i - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${n} height=${i - 8} fill="transparent"></rect>
      <path class="ref-line" d=${p} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${m} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${d} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${a ? 0 : n} y=${r - 12} style="text-anchor:${a ? "start" : "end"}">${b}</text>
      ${s ? N`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : n} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${s.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${y}" data-port=${f} data-dir=${a ? "in" : "out"}>
        <title>${f} (${y})</title>
        <circle class="hit" cx=${u} cy=${r} r="8"></circle>
        <circle class="dot" cx=${u} cy=${r} r=${ge}></circle>
      </g>
    </g>`;
}
function Fn(o, t, e, s = /* @__PURE__ */ new Set(), n) {
  var v;
  if (o.type === re) return Qa(o, e);
  if (o.type === et) return to(o, e);
  if ((t == null ? void 0 : t.category) === "ref") return er(o, t, e, n);
  if ((v = t == null ? void 0 : t.box) != null && v.collapsed) return tr(o, t, e);
  const { w: i, h: a } = ht(t, o.params), r = (t == null ? void 0 : t.color) ?? "#9e9e9e", l = Object.entries(zt(t, o.params)), c = Object.entries((t == null ? void 0 : t.outputs) ?? {}), d = new Set(o.neg ?? []), p = Yi(o, t), m = p ? h("no entity") : Ri(o), f = t ? `${t.title} (${o.type})
${t.desc}${p ? `
${h("No entity chosen yet – double-click to pick one")}` : ""}` : h("Unknown type {type}", { type: o.type }), y = (g) => Mt + g * yt + yt / 2, u = Bi(o.comment), b = a + (m ? 26 : 13);
  return N`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${p ? "noentity" : ""}" data-id=${o.id} data-type=${o.type}
       transform="translate(${o.x} ${o.y})">
      <title>${f}</title>
      ${e ? N`<rect class="halo" x="-4" y="-4" width=${i + 8} height=${a + 8} rx=${dt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${i} height=${a} rx=${dt}></rect>
      <rect class="body" width=${i} height=${a} rx=${dt}></rect>
      <path class="header" d=${Qi(i)} fill=${r}></path>
      <text class="symbol" x=${i / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? o.type}</text>
      ${t ? (() => {
    const g = Ti(t);
    return Vi(o.type, g.x, g.y, r, g.scale);
  })() : ""}
      <text class="id" x="2" y="-5">${o.id}</text>
      ${t != null && t.variadic ? Ya(t.variadic, ps(t, o.params), a) : ""}
      ${m ? N`<text class="sub" x=${i / 2} y=${a + 13}>${m}</text>` : ""}
      ${u.length ? N`<text class="comment" x=${i / 2} y=${b}>${u.map(
    (g, x) => N`<tspan x=${i / 2} dy=${x ? 12 : 0}>${g}</tspan>`
  )}</text>` : ""}
      ${l.map(([g, x], M) => {
    if (!s.has(g)) return "";
    const E = Object.prototype.hasOwnProperty.call(o.params, g), H = E ? o.params[g] : (t == null ? void 0 : t.input_defaults[g]) ?? xs(x), tt = Ue(H), w = d.has(g) ? -11 : -7;
    return N`<g class="const ${x} ${E ? "explicit" : ""}" data-const=${g}>
            <title>${h("Constant {name} = {value}", { name: kt(t, g), value: tt })}${E ? "" : ` (${h("default")})`}
${h(x === "BOOL" ? "Click: toggle" : "Click: change")}</title>
            <rect x=${w - tt.length * 6 - 6} y=${y(M) - 7} width=${tt.length * 6 + 6} height="14" rx="4"></rect>
            <text x=${w - 3} y=${y(M) + 3.5} text-anchor="end">${tt}</text>
          </g>`;
  })}
      ${l.map(
    ([g, x], M) => N`
          <g class="port in ${x}" data-port=${g} data-dir="in">
            <title>${kt(t, g)} (${x}): ${(t == null ? void 0 : t.port_desc[g]) ?? ""}${x === "BOOL" ? `
${h("Double-click: negate")}` : ""}</title>
            <circle class="hit" cx="0" cy=${y(M)} r="8"></circle>
            ${d.has(g) ? N`<circle class="neg" cx=${-ge - 1} cy=${y(M)} r=${ge + 0.5}></circle>` : N`<circle class="dot" cx="0" cy=${y(M)} r=${ge}></circle>`}
            <text x="8" y=${y(M) + 3.5}>${kt(t, g)}</text>
          </g>`
  )}
      ${c.map(
    ([g, x], M) => N`
          <g class="port out ${x}" data-port=${g} data-dir="out">
            <title>${kt(t, g)} (${x}): ${(t == null ? void 0 : t.port_desc[g]) ?? ""}</title>
            <circle class="hit" cx=${i} cy=${y(M)} r="8"></circle>
            <circle class="dot" cx=${i} cy=${y(M)} r=${ge}></circle>
            <text x=${i - 8} y=${y(M) + 3.5} text-anchor="end">${kt(t, g)}</text>
          </g>`
  )}
    </g>`;
}
const sr = 8;
function so(o, t, e) {
  var s;
  return (s = Object.entries(zt(o, t)).find(([, n]) => Ji(e, n))) == null ? void 0 : s[0];
}
function nr(o, t, e) {
  const s = e.trim().toLowerCase(), n = (i) => !s || i.type.toLowerCase().startsWith(s) || i.symbol.toLowerCase() === s ? 0 : i.title.toLowerCase().startsWith(s) ? 1 : `${i.type} ${i.symbol} ${i.title} ${i.desc}`.toLowerCase().includes(s) ? 2 : 3;
  return o.filter((i) => i.type !== re && i.type !== et && so(i, i.params, t) !== void 0).map((i, a) => ({ e: i, r: n(i), i: a })).filter((i) => i.r < 3).sort((i, a) => i.r - a.r || i.i - a.i).slice(0, sr).map((i) => i.e);
}
function ir(o, t, e, s, n, i) {
  const a = rt({ ...o, x: 0, y: 0 }, t).find((d) => d.dir === "in" && d.name === e), r = Math.ceil((s.x + 3 * A) / A) * A;
  let l = s.y - a.y;
  const c = (d) => !i.some((p) => r < p.x + p.w + W && p.x < r + n.w + W && d < p.y + p.h + 2 * W && p.y < d + n.h + 2 * W);
  for (let d = 0; d < 50 && !c(l); d++) l += A;
  return { x: r, y: l };
}
const or = 250, ar = 30;
class rr {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (a) => t.deltaMode === 1 ? a * ar : t.deltaMode === 2 ? a * 400 : a, s = e(t.deltaX), n = e(t.deltaY), i = t.timeStamp - this.last > or;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: n } : t.shiftKey ? { kind: "pan", dx: -(s || n), dy: 0 } : (i && (this.mouse = lr(t)), this.mouse ? { kind: "zoom", dy: n } : { kind: "pan", dx: -s, dy: -n });
  }
}
function lr(o) {
  if (o.deltaMode !== 0) return !0;
  if (o.deltaX !== 0) return !1;
  const t = o.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(o.deltaY) && Math.abs(o.deltaY) >= 50;
}
function cr(o) {
  const t = o.cpu_pct;
  return `${t >= 1 ? t.toFixed(1) : t >= 0.01 ? t.toFixed(3) : t > 0 ? "<0.01" : "0"} % CPU`;
}
function dr(o) {
  return [
    "Rechenzeit dieses Plans (letzte Minute, Anteil eines CPU-Kerns)",
    `${o.runs_per_min} Auswertungen/min, ${o.ms_per_min} ms/min`,
    `Ø ${o.avg_ms} ms, max ${o.max_ms} ms je Auswertung`
  ].join(`
`);
}
const Ls = (o, t) => `${o}.${t}`;
function Ds(o) {
  const t = Math.max(0, Math.ceil(o));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), s = Math.floor(t % 3600 / 60), n = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(s).padStart(2, "0")}:${n}` : `${s}:${n}`;
}
class hr {
  constructor() {
    this.values = /* @__PURE__ */ new Map(), this.blocks = /* @__PURE__ */ new Map(), this.forces = /* @__PURE__ */ new Map(), this.hands = /* @__PURE__ */ new Map(), this.timers = /* @__PURE__ */ new Map(), this.skew = 0, this.status = "", this.error = null, this.deleted = !1, this.load = null, this.version = 0;
  }
  apply(t) {
    var e, s, n, i, a;
    t.deleted && (this.deleted = !0), typeof t.status == "string" && (this.status = t.status), t.error !== void 0 && (this.error = t.error ?? null), t.load !== void 0 && (this.load = t.load ?? null);
    for (const [r, l] of Object.entries(t.values ?? {})) this.values.set(r, l);
    for (const [r, l] of Object.entries(t.blocks ?? {})) this.blocks.set(r, l);
    for (const [r, l] of Object.entries(t.forces ?? {})) this.forces.set(r, l);
    for (const r of ((e = t.removed) == null ? void 0 : e.values) ?? []) this.values.delete(r);
    for (const r of ((s = t.removed) == null ? void 0 : s.blocks) ?? []) this.blocks.delete(r);
    for (const r of ((n = t.removed) == null ? void 0 : n.forces) ?? []) this.forces.delete(r);
    for (const [r, l] of Object.entries(t.hands ?? {})) this.hands.set(r, l);
    for (const r of ((i = t.removed) == null ? void 0 : i.hands) ?? []) this.hands.delete(r);
    for (const [r, l] of Object.entries(t.timers ?? {})) this.timers.set(r, l);
    for (const r of ((a = t.removed) == null ? void 0 : a.timers) ?? []) this.timers.delete(r);
    typeof t.now == "number" && (this.skew = t.now * 1e3 - Date.now()), this.version++;
  }
  value(t, e) {
    return this.values.get(Ls(t, e));
  }
  forced(t, e) {
    return this.forces.has(Ls(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(Ls(t, e)) && !this.forced(t, e);
  }
  /** Running timer of a block: seconds left (>= 0) and PT, or undefined. */
  timer(t, e = Date.now()) {
    const s = this.timers.get(t);
    if (s)
      return { left: Math.max(0, s.due - (e + this.skew) / 1e3), pt: s.pt };
  }
  blockStatus(t) {
    const e = this.blocks.get(t);
    return e === "ok" || e === "invalid" || e === "error" ? e : void 0;
  }
}
function ze(o, t) {
  if (o == null) return "?";
  if (typeof o == "boolean") return o ? "1" : "0";
  if (typeof o == "number") {
    if (!Number.isFinite(o) || t === "INT" || Number.isInteger(o)) return String(o);
    const e = Math.abs(o), s = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(o.toFixed(s)));
  }
  return String(o);
}
function ts(o) {
  return o === !0 ? "on" : o === !1 ? "off" : "";
}
function Vn(o, t) {
  const e = o.trim().toLowerCase();
  if (t === "BOOL")
    return ["1", "true", "on", "an", "ein"].includes(e) ? !0 : ["0", "false", "aus", "off"].includes(e) ? !1 : null;
  if (!e) return null;
  const s = Number(e.replace(",", "."));
  return Number.isFinite(s) ? t === "INT" ? Math.round(s) : s : null;
}
function pr(o, t) {
  const e = typeof o == "boolean" ? Number(o) : typeof o == "number" ? o : Number(o);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
const ur = {
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  undo: "M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3",
  redo: "m15 14 5-5-5-5M20 9H9a5 5 0 0 0 0 10h3",
  trash: "M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5",
  save: "M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7",
  fit: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M12 11v6M9 14h6",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
  auto: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18",
  gear: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  snippet: "M4 4h7v7H4zM13 13h7v7h-7zM11 7.5h3.5v5.5M17 4v3M15.5 5.5h3",
  layout: "M3 4h6v5H3zM15 4h6v5h-6zM15 15h6v5h-6zM9 6.5h6M12 6.5v11h3",
  sliders: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  download: "M12 4v11M7 10l5 5 5-5M5 20h14",
  upload: "M12 16V5M7 10l5-5 5 5M5 20h14",
  play: "M7 4v16l13-8z",
  warning: "M12 3 2 20h20zM12 10v4.5M12 17.2v.3",
  edit: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  logo: "M4 6h6v5H4zM14 13h6v5h-6zM10 8.5h2.5v7H14"
};
function nt(o, t = 18) {
  return N`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${ur[o] ?? ""}></path></svg>`;
}
var fr = Object.defineProperty, Gt = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && fr(t, e, n), n;
};
const Fs = "application/x-yaac-block", Vs = "application/x-yaac-snippet", nn = class nn extends wt {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.constEdit = null, this.timerTick = 0, this.onPointerDown = (t) => {
      var i, a;
      if (!this.editor || this.pointerId !== null || (this.autoFit = !1, t.button !== 0 && t.button !== 1)) return;
      t.preventDefault(), this.focus(), this.pointerId = t.pointerId, t.currentTarget.setPointerCapture(t.pointerId);
      const e = this.targetOf(t);
      if (e.kind === "collapse" && t.button === 0 && !this.live) {
        this.pointerId = null, this.editor.toggleCollapse(e.id);
        return;
      }
      if (e.kind === "refjump" && t.button === 0) {
        this.pointerId = null, this.dispatchEvent(new CustomEvent("yaac-ref-jump", { detail: { id: e.id }, bubbles: !0, composed: !0 }));
        return;
      }
      if (this.live) {
        if (this.forceEdit = null, e.kind === "port" && e.dir === "out" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.openForce(e.id, e.port);
          return;
        }
        if (this.constEdit && this.commitConst(), e.kind === "const" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.startConstEdit(e.id, e.port);
          return;
        }
        if (e.kind === "block" && t.button === 0) {
          const r = `b:${e.id}`, l = performance.now();
          if (((i = this.lastPortClick) == null ? void 0 : i.key) === r && l - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, this.requestEdit(e.id);
            return;
          }
          this.lastPortClick = { key: r, t: l };
        }
        this.classList.add("panning"), this.editor.pointerDown({ kind: "canvas" }, this.local(t), { shift: !1, ctrl: !1, alt: !1, pan: !0 });
        return;
      }
      this.constEdit && this.commitConst();
      const s = e.kind === "port" && e.dir === "in" ? `p:${e.id}.${e.port}` : e.kind === "junction" || e.kind === "busgrip" ? `j:${e.net}` : e.kind === "lanegrip" ? `l:${e.key}` : e.kind === "sidegrip" ? `s:${e.side}:${e.key}` : e.kind === "block" ? `b:${e.id}` : e.kind === "wire" ? `w:${e.key}` : null;
      if (s && t.button === 0) {
        const r = s, l = performance.now();
        if (((a = this.lastPortClick) == null ? void 0 : a.key) === r && l - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, e.kind === "port" ? this.editor.toggleNegation(e.id, e.port) : e.kind === "junction" || e.kind === "busgrip" ? this.editor.resetBus(e.net) : e.kind === "lanegrip" ? this.editor.resetLane(e.key) : e.kind === "sidegrip" ? this.editor.resetSide(e.key, e.side) : e.kind === "block" ? this.requestEdit(e.id) : e.kind === "wire" && this.editor.deleteWire(e.key);
          return;
        }
        this.lastPortClick = { key: r, t: l };
      }
      if (e.kind === "inputs" && t.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.editor.pointerDown(e, this.local(t));
        return;
      }
      if (e.kind === "const" && t.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.editor.pointerDown(e, this.local(t)), this.startConstEdit(e.id, e.port);
        return;
      }
      const n = t.button === 1 || this.spaceDown;
      this.classList.toggle("panning", n), this.editor.pointerDown(e, this.local(t), { shift: t.shiftKey, ctrl: t.ctrlKey || t.metaKey, alt: t.altKey, pan: n });
    }, this.onPointerMove = (t) => {
      var e;
      t.pointerId === this.pointerId && ((e = this.editor) == null || e.pointerMove(this.local(t), { alt: t.altKey }));
    }, this.onPointerUp = (t) => {
      var e;
      t.pointerId === this.pointerId && (this.pointerId = null, this.classList.remove("panning"), (e = this.editor) == null || e.pointerUp());
    }, this.onWheel = (t) => {
      if (!this.editor) return;
      this.autoFit = !1, t.preventDefault();
      const e = this.wheelRouter.route(t);
      e.kind === "zoom" ? this.editor.wheel(this.local(t), e.dy) : this.editor.panBy(e.dx, e.dy);
    }, this.wheelRouter = new rr(), this.onDragOver = (t) => {
      var e, s;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(Fs) || (s = t.dataTransfer) != null && s.types.includes(Vs)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var n, i;
      const e = (n = t.dataTransfer) == null ? void 0 : n.getData(Vs);
      if (e && this.editor && !this.live) {
        t.preventDefault();
        try {
          const a = JSON.parse(e), r = this.editor.insertSnippet(a, this.local(t));
          this.dispatchEvent(new CustomEvent("yaac-snippet-inserted", { detail: { name: a.name, ids: r }, bubbles: !0, composed: !0 }));
        } catch {
        }
        this.focus();
        return;
      }
      const s = (i = t.dataTransfer) == null ? void 0 : i.getData(Fs);
      !s || !this.editor || this.live || (t.preventDefault(), this.editor.addBlock(s, this.local(t)), this.focus());
    }, this.onKeyDown = (t) => {
      var a, r;
      const e = this.editor;
      if (!e || t.composedPath()[0] instanceof HTMLInputElement) return;
      this.autoFit = !1;
      const s = t.ctrlKey || t.metaKey, n = t.key.toLowerCase();
      let i = !0;
      if (!(this.live && t.key !== " " && n !== "f" && t.key !== "Escape")) {
        if (this.live && t.key === "Escape" && (this.forceEdit = null), t.key === " ")
          this.spaceDown = !0, this.classList.add("space");
        else if (t.key === "Delete" || t.key === "Backspace") e.deleteSelection();
        else if (t.key === "Escape")
          e.cancelGesture(), e.selection.clear(), e.wireSelection.clear(), this.requestUpdate();
        else if (s && n === "z" && !t.shiftKey) e.undo();
        else if (s && (n === "y" || n === "z" && t.shiftKey)) e.redo();
        else if (s && n === "a") e.selectAll();
        else if (s && (n === "c" || n === "x")) {
          const l = n === "c" ? e.copySelection() : e.cutSelection();
          l && ((a = navigator.clipboard) == null || a.writeText(JSON.stringify(l)).catch(() => {
          })), this.memo = l ? JSON.stringify(l) : this.memo;
        } else if (s && n === "v") {
          const l = this.memo;
          (((r = navigator.clipboard) == null ? void 0 : r.readText()) ?? Promise.reject()).then((c) => e.paste(c) || (l ? e.paste(l) : !1)).catch(() => l && e.paste(l));
        } else if ((t.key === "ArrowLeft" || t.key === "ArrowRight") && !s && !e.selection.size && e.busHandle())
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * W * (t.shiftKey ? 5 : 1));
        else if ((t.key === "ArrowUp" || t.key === "ArrowDown") && !s && !e.selection.size && e.laneHandle())
          e.shiftLane((t.key === "ArrowUp" ? -1 : 1) * W * (t.shiftKey ? 5 : 1));
        else if (t.key.startsWith("Arrow") && !s) {
          const l = t.shiftKey ? 5 : 1, c = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
          e.nudge(c[0] * l, c[1] * l);
        } else n === "f" && !s ? this.fit() : n === "a" && !s && !this.live ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : t.key === "Enter" && t.shiftKey && e.singleBlock ? e.openQuickAdd(e.singleBlock) : t.key === "Enter" && e.singleBlock ? this.requestEdit(e.singleBlock) : i = !1;
        i && t.preventDefault();
      }
    }, this.memo = null, this.onKeyUp = (t) => {
      t.key === " " && (this.spaceDown = !1, this.classList.remove("space"));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.tabIndex = 0, this.addEventListener("keydown", this.onKeyDown), this.addEventListener("keyup", this.onKeyUp), this.resizer.observe(this);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this.unsub) == null || t.call(this), this.setTicking(!1), this.removeEventListener("keydown", this.onKeyDown), this.removeEventListener("keyup", this.onKeyUp), this.resizer.disconnect();
  }
  setTicking(t) {
    t && this.tickHandle === void 0 && (this.tickHandle = window.setInterval(() => this.timerTick++, 1e3)), !t && this.tickHandle !== void 0 && (window.clearInterval(this.tickHandle), this.tickHandle = void 0);
  }
  willUpdate(t) {
    var e, s, n;
    this.setTicking(!!this.live && this.live.timers.size > 0), t.has("live") && (this.classList.toggle("online", !!this.live), this.constEdit = null, this.live || (this.forceEdit = null), (e = this.editor) == null || e.cancelGesture()), t.has("editor") && ((s = this.unsub) == null || s.call(this), this.unsub = (n = this.editor) == null ? void 0 : n.onChange(() => this.schedule()));
  }
  /** Coalesce editor changes into one render per animation frame. */
  schedule() {
    this.frame || (this.frame = requestAnimationFrame(() => {
      this.frame = 0, this.requestUpdate();
    }));
  }
  local(t) {
    const e = this.getBoundingClientRect();
    return { x: t.clientX - e.left, y: t.clientY - e.top };
  }
  targetOf(t) {
    let e = null, s = null, n = null, i = !1;
    for (const a of t.composedPath()) {
      if (a instanceof SVGGElement && a.dataset.inputs && (n = Number(a.dataset.inputs)), a instanceof SVGGElement && a.dataset.const && (s = a.dataset.const), a instanceof SVGGElement && a.dataset.refjump && (i = !0), a instanceof SVGGElement && a.dataset.port && (e = { port: a.dataset.port, dir: a.dataset.dir }), a instanceof SVGGElement && a.dataset.wire) return { kind: "wire", key: a.dataset.wire };
      if (a instanceof SVGGElement && a.dataset.junction) return { kind: "junction", net: a.dataset.junction };
      if (a instanceof SVGGElement && a.dataset.busgrip) return { kind: "busgrip", net: a.dataset.busgrip };
      if (a instanceof SVGGElement && a.dataset.lanegrip) return { kind: "lanegrip", key: a.dataset.lanegrip };
      if (a instanceof SVGGElement && a.dataset.sidegrip)
        return { kind: "sidegrip", key: a.dataset.sidegrip, side: a.dataset.side === "a" ? "a" : "b" };
      if (a instanceof SVGGElement && a.dataset.frameresize) return { kind: "frameresize", id: a.dataset.frameresize };
      if (a instanceof SVGGElement && a.dataset.collapse) return { kind: "collapse", id: a.dataset.collapse };
      if (a instanceof SVGGElement && a.dataset.id)
        return s ? { kind: "const", id: a.dataset.id, port: s } : i ? { kind: "refjump", id: a.dataset.id } : n !== null ? { kind: "inputs", id: a.dataset.id, n } : e ? { kind: "port", id: a.dataset.id, ...e } : { kind: "block", id: a.dataset.id };
      if (a === this) break;
    }
    return { kind: "canvas" };
  }
  /** Online: ask the panel to send a changed block to the running plan. */
  requestTune(t) {
    this.live && this.dispatchEvent(new CustomEvent("yaac-tune", { detail: { id: t }, bubbles: !0, composed: !0 }));
  }
  /** Drag grip on the vertical segment of the selected wire (drag sideways moves it, double-click = automatic). */
  renderBusGrip() {
    const t = this.editor, e = t.laneHandle();
    if (e) {
      const i = Math.max(14, Math.min(36, e.len - 8)), a = t.sideHandles().map((r) => {
        const l = Math.max(10, Math.min(36, r.len - 8));
        return N`<g class="bus-grip" data-sidegrip=${r.key} data-side=${r.side} transform="translate(${r.x} ${r.y})">
        <title>${h("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-l / 2 - 4} width="18" height=${l + 8}></rect>
        <rect class="pill" x="-4.5" y=${-l / 2} width="9" height=${l} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return N`${a}<g class="bus-grip lane" data-lanegrip=${e.key} transform="translate(${e.x} ${e.y})">
      <title>${h("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-i / 2 - 4} y="-9" width=${i + 8} height="18"></rect>
      <rect class="pill" x=${-i / 2} y="-4.5" width=${i} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const s = t.busHandle();
    if (!s) return "";
    const n = Math.max(14, Math.min(36, s.len - 8));
    return N`<g class="bus-grip" data-busgrip=${s.net} transform="translate(${s.x} ${s.y})">
      <title>${h("Drag sideways to move the vertical segment (arrow keys ←/→, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x="-9" y=${-n / 2 - 4} width="18" height=${n + 8}></rect>
      <rect class="pill" x="-4.5" y=${-n / 2} width="9" height=${n} rx="4.5"></rect>
      <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
  }
  /** Ask the panel to open the parameter dialog of a block. */
  requestEdit(t) {
    this.dispatchEvent(new CustomEvent("yaac-edit-block", { detail: { id: t }, bubbles: !0, composed: !0 }));
  }
  /** BOOL constants toggle on click, numeric ones open an inline input over the label. */
  startConstEdit(t, e) {
    const s = this.editor, n = Wa(s.model, t, e);
    if (n) {
      if (n.type === "BOOL") {
        s.setConstant(t, e, !n.value) && this.requestTune(t);
        return;
      }
      this.constEdit = { id: t, port: e, text: Ue(n.value), error: !1 }, this.updateComplete.then(() => {
        const i = this.renderRoot.querySelector(".const-edit");
        i == null || i.focus(), i == null || i.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), s = tn(e);
    return e && s === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? s : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var d;
    const t = this.constEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), n = s && rt(s, e.model.catalog.get(s.type)).find((p) => p.dir === "in" && p.name === t.port);
    if (!t || !n) return "";
    const i = e.viewport.scale, a = e.viewport.toScreen({ x: n.x + ((d = s.neg) != null && d.includes(t.port) ? -11 : -7), y: n.y }), r = Math.max(18, Math.round(16 * i)), l = Math.max(56, Math.round(64 * i)), c = `left:${a.x - l}px;top:${a.y - r / 2}px;width:${l}px;height:${r}px;font-size:${Math.max(11, 10 * i)}px`;
    return $`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${c}
      title=${h("Constant {port}: empty = default, Enter applies, Esc cancels", { port: t.port })} .value=${t.text}
      @input=${(p) => this.constEdit = { ...t, text: p.target.value, error: !1 }}
      @keydown=${(p) => {
      p.stopPropagation(), p.key === "Enter" ? this.commitConst() : p.key === "Escape" && (this.constEdit = null, this.focus());
    }}
      @blur=${() => this.constEdit && this.commitConst()}
      @pointerdown=${(p) => p.stopPropagation()} />`;
  }
  /** Fit the plan into view; refits on resize until the user pans or zooms. */
  fit() {
    this.autoFit = !0, this.fitNow();
  }
  fitNow() {
    var e;
    const t = this.getBoundingClientRect();
    t.width < 50 || t.height < 50 || (e = this.editor) == null || e.fit(t.width, t.height);
  }
  openForce(t, e) {
    var r, l, c;
    const s = this.editor.model.block(t), n = s && ((r = this.editor.model.catalog.get(s.type)) == null ? void 0 : r.outputs[e]);
    if (!n) return;
    const i = ((l = this.live) == null ? void 0 : l.forces.get(`${t}.${e}`)) ?? ((c = this.live) == null ? void 0 : c.value(t, e)), a = n === "BOOL" || i === null || i === void 0 ? "" : ze(i, n);
    this.forceEdit = { id: t, port: e, type: n, text: a, error: !1 }, n !== "BOOL" && this.updateComplete.then(() => {
      var d;
      return (d = this.renderRoot.querySelector(".force-pop input")) == null ? void 0 : d.select();
    });
  }
  /** Ask the panel to force (value) or release (null) an output. */
  sendForce(t) {
    const e = this.forceEdit;
    e && (this.forceEdit = null, this.dispatchEvent(new CustomEvent("yaac-force", { detail: { id: e.id, port: e.port, value: t }, bubbles: !0, composed: !0 })), this.focus());
  }
  sendHand(t) {
    const e = this.forceEdit;
    e && (this.forceEdit = null, this.dispatchEvent(new CustomEvent("yaac-hand", { detail: { id: e.id, port: e.port, change: t }, bubbles: !0, composed: !0 })), this.focus());
  }
  /** "MANUAL" pill (German "HAND") above blocks with an output in manual mode (edit and online). */
  renderHandBadges() {
    const t = this.editor;
    return N`${t.shownBlocks.map((e) => {
      const s = Object.entries(e.hand ?? {}).filter(([, a]) => a.on).map(([a]) => a);
      if (!s.length) return "";
      const { w: n } = ht(t.model.catalog.get(e.type), e.params), i = h("MANUAL");
      return N`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + n - 46} ${e.y - 16})">
        <title>${h("Manual mode: {ports}", { ports: s.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${i}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = Vn(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const t = this.editor, e = t.quickAdd, s = e && t.model.block(e.id), n = s && t.model.catalog.get(s.type), i = n && rt(s, n).find((u) => u.dir === "out" && u.name === e.port), a = n == null ? void 0 : n.outputs[e.port];
    if (!e || !i || !a)
      return this.qaKey = "", "";
    const r = `${e.id}.${e.port}`;
    this.qaKey !== r && (this.qaKey = r, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var u;
      return (u = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : u.focus();
    }));
    const l = nr([...t.model.catalog.values()], a, this.qaText), c = Math.min(this.qaIndex, l.length - 1), d = (u) => {
      var b;
      u && (t.addAfter(u.type), t.quickAdd ? (b = this.renderRoot.querySelector(".quick-add input")) == null || b.focus() : this.focus());
    }, p = () => {
      t.closeQuickAdd(), this.focus();
    }, m = t.viewport.toScreen(i), f = Math.max(4, Math.min(m.x + 12, this.clientWidth - 256)), y = Math.max(4, Math.min(m.y + 10, this.clientHeight - 270));
    return $`<div class="quick-add" style="left:${f}px;top:${y}px" @pointerdown=${(u) => u.stopPropagation()}>
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        placeholder=${h("Next block…")} .value=${this.qaText}
        @input=${(u) => {
      this.qaText = u.target.value, this.qaIndex = 0;
    }}
        @blur=${() => t.quickAdd && p()}
        @keydown=${(u) => {
      if (u.stopPropagation(), u.key === "Escape") p();
      else if (u.key === "Enter") d(l[c]);
      else if (u.key === "ArrowDown") this.qaIndex = Math.min(c + 1, l.length - 1);
      else if (u.key === "ArrowUp") this.qaIndex = Math.max(c - 1, 0);
      else return;
      u.preventDefault();
    }} />
      ${l.length ? l.map((u, b) => $`<div class="qa-item ${b === c ? "sel" : ""}" @pointerdown=${(v) => v.preventDefault()}
              @click=${() => d(u)} @pointerenter=${() => this.qaIndex = b}>
              <b style="background:${u.color}">${Ki(u)}</b><span>${u.title}</span><small>${u.type}</small></div>`) : $`<div class="qa-none">${this.qaText.trim() ? h("No block for {type} matches “{text}”", { type: a, text: this.qaText.trim() }) : h("No block takes {type}", { type: a })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var d, p, m;
    const t = this.forceEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), n = s && rt(s, e.model.catalog.get(s.type)).find((f) => f.dir === "out" && f.name === t.port);
    if (!t || !n) return "";
    const i = e.viewport.toScreen(n), a = (d = this.live) == null ? void 0 : d.forced(t.id, t.port), r = (p = s.hand) == null ? void 0 : p[t.port], l = `${t.id}.${t.port} = ${ze((m = this.live) == null ? void 0 : m.value(t.id, t.port), t.type)}`, c = () => {
      const f = Vn(t.text, t.type);
      f === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: f });
    };
    return $`<div class="force-pop" style="left:${i.x + 12}px;top:${i.y + 10}px" @pointerdown=${(f) => f.stopPropagation()}
      @keydown=${(f) => {
      f.stopPropagation(), f.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${l}</span>
      ${t.type === "BOOL" ? $`<button class="f" title=${h("Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${h("Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : $`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(f) => this.forceEdit = { ...t, text: f.target.value, error: !1 }}
              @keydown=${(f) => f.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${h("Force this value")} @click=${() => this.applyForceText()}>${h("Force")}</button>`}
      ${a ? $`<button title=${h("Remove force")} @click=${() => this.sendForce(null)}>${h("Release")}</button>` : ""}
      <span class="sep"></span>
      ${t.type === "BOOL" ? $`<button class="h" title=${h("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${h("Manual 1")}</button>
            <button class="h" title=${h("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${h("Manual 0")}</button>` : $`<button class="h" title=${h("Manual mode with the entered value (saved)")} @click=${c}>${h("Manual")}</button>`}
      ${r != null && r.on ? $`<button title=${h("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${h("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, s = new Map(e.blocks.map((i) => [i.id, i])), n = new Map(e.wires.map((i) => [`${i.to[0]}.${i.to[1]}`, i.from]));
    return N`${e.shownBlocks.map((i) => {
      const a = e.model.catalog.get(i.type);
      if (!a) return "";
      const { w: r, h: l } = ht(a, i.params), c = t.blockStatus(i.id), p = Object.keys(a.outputs).some((f) => t.forced(i.id, f)) ? "forced" : c === "invalid" || c === "error" ? c : "", m = p === "forced" ? h("Output forced") : p === "invalid" ? h("Invalid: input or output without a valid value") : p === "error" ? h("Error in block") : "";
      return N`<g class="live">
        ${p ? N`<rect class="bstat ${p}" x=${i.x - 3} y=${i.y - 3} width=${r + 6} height=${l + 6} rx="10"><title>${m}</title></rect>` : ""}
        ${rt(i, a).filter((f) => f.dir === "out").map((f) => {
        const y = a.outputs[f.name], u = t.value(i.id, f.name), b = t.forced(i.id, f.name), v = t.hand(i.id, f.name), g = `${b ? "F " : v ? "H " : ""}${ze(u, y)}`, x = g.length * 5.8 + 8, M = `${y} ${y === "BOOL" ? ts(u) : ""} ${u == null ? "invalid" : ""} ${b ? "forced" : v ? "hand" : ""}`;
        return N`<g class="live-val ${M}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${x} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${g}</text></g>`;
      })}
        ${i.type === "SEL" ? this.renderSelLive(i, a, t, n) : ""}
        ${rt(i, a).filter((f) => f.dir === "in").map((f) => {
        var H;
        const y = n.get(`${i.id}.${f.name}`);
        if (!y) return "";
        const u = a.inputs[f.name] ?? "REAL";
        let b = t.value(y[0], y[1]);
        u === "BOOL" && ((H = i.neg) != null && H.includes(f.name)) && typeof b == "boolean" && (b = !b);
        const v = ze(b, u), g = v.length * 5.8 + 8, x = s.get(y[0]), M = x && rt(x, e.model.catalog.get(x.type)).find((tt) => tt.dir === "out" && tt.name === y[1]);
        if (M && Math.abs(M.y - f.y) < 1 && f.x - M.x < g + 70) return "";
        const E = `in ${u} ${u === "BOOL" ? ts(b) : ""} ${b == null ? "invalid" : ""}`;
        return N`<g class="live-val ${E}" pointer-events="none">
            <rect x=${f.x - 6 - g} y=${f.y - 17} width=${g} height="13" rx="4"></rect>
            <text x=${f.x - 2 - g} y=${f.y - 7.5}>${v}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, s = Date.now();
    return N`${e.shownBlocks.map((n) => {
      const i = t.timer(n.id, s), a = e.model.catalog.get(n.type);
      if (!i || !a) return "";
      const { w: r, h: l } = ht(a, n.params), c = i.pt > 0 ? Math.min(1, Math.max(0, 1 - i.left / i.pt)) : 1, d = Ds(i.left), p = d.length * 5.8 + 20;
      return N`<g class="timer-live" pointer-events="none">
        <title>${h("Timer running: {left} of {pt} left", { left: Ds(i.left), pt: Ds(i.pt) })}</title>
        <rect class="track" x=${n.x + 3} y=${n.y + l - 4} width=${r - 6} height="2.5" rx="1.25"></rect>
        <rect class="bar" x=${n.x + 3} y=${n.y + l - 4} width=${(r - 6) * c} height="2.5" rx="1.25"></rect>
        <g transform="translate(${n.x + r - p} ${n.y - 17})">
          <rect width=${p} height="13" rx="4"></rect>
          <circle cx="7" cy="6.5" r="3.6"></circle><path d="M7 4.6V6.5L8.3 7.6"></path>
          <text x="14" y="9.5">${d}</text>
        </g></g>`;
    })}`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, s, n) {
    const i = rt(t, e).filter((y) => y.dir === "in" && /^IN\d+$/.test(y.name));
    if (!i.length) return "";
    const a = n.get(`${t.id}.K`), r = a ? s.value(a[0], a[1]) : t.params.K ?? e.input_defaults.K ?? 0, l = pr(r, i.length), c = i[l], d = Ti(e), p = t.x + d.x - ie * d.scale / 2, m = t.y + d.y - xe * d.scale / 2, f = i.length > 1 ? 4 + 8 * l / (i.length - 1) : 4;
    return N`<g class="sel-live" pointer-events="none">
      <text x=${c.x + 8} y=${c.y + 3.5}>${c.name}</text>
      <circle cx=${c.x} cy=${c.y} r="4"></circle>
      <g transform="translate(${p} ${m}) scale(${d.scale})">
        <path class="stub" d="M1 4H7" stroke-width=${1 / d.scale}></path>
        <path class="lever" style="d: path('M1 ${f}H7L16 8H23')" stroke-width=${1.8 / Math.sqrt(d.scale)}></path>
      </g></g>`;
  }
  /** The hop arcs are drawn in their own layer on top: they follow the hover of their wire. */
  hoverBridge(t, e) {
    this.renderRoot.querySelectorAll(".bridges [data-bridge]").forEach((s) => {
      s.dataset.bridge === t && s.classList.toggle("hover", e);
    });
  }
  renderWires(t) {
    const e = this.editor, s = this.live, n = qi(t.lines), i = t.lines.map((r, l) => ({ l: r, d: Pa(r.pts, n[l]), gap: Na(r.pts, n[l]) })).filter((r) => r.d), a = new Set(t.junctions.map((r) => `${r.x},${r.y}`));
    return N`${Ns(
      t.lines,
      (r) => r.key,
      (r, l) => {
        const c = Dn(r.pts, void 0, n[l], void 0, a), d = e.wireSelection.has(r.key), p = !!r.wire.delay, m = s && r.type === "BOOL" ? ts(s.value(r.wire.from[0], r.wire.from[1])) : "";
        return N`<g class="wire-g ${r.type ?? ""} ${d ? "selected" : ""} ${p ? "delay" : ""} ${m}" data-wire=${r.key}
          @mouseenter=${() => this.hoverBridge(r.key, !0)} @mouseleave=${() => this.hoverBridge(r.key, !1)}>
          <title>${r.key.replace(">", " → ")}${p ? ` (${h("feedback, delayed by 1 step")})` : ""}
${h("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${c}></path><path class="wire" d=${c}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${i.map((r) => r.gap).join("")}></path>${i.map(({ l: r, d: l }) => {
      const c = s && r.type === "BOOL" ? ts(s.value(r.wire.from[0], r.wire.from[1])) : "", d = e.wireSelection.has(r.key);
      return N`<g class="wire-g ${r.type ?? ""} ${d ? "selected" : ""} ${r.wire.delay ? "delay" : ""} ${c}" data-bridge=${r.key}><path class="wire bridge" d=${l}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (r) => N`<g class="junction ${r.type ?? ""}" data-junction=${r.net}>
        <title>${h("Junction of {net} – drag to move, double-click: automatic", { net: r.net })}</title>
        <circle class="hit" cx=${r.x} cy=${r.y} r="7"></circle><circle class="dot" cx=${r.x} cy=${r.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const s = t.b.x >= t.a.x ? zi(t.a, t.b) : [t.a, t.b];
    return N`
      <g class="targets">
        ${t.targets.map(
      (n) => N`<circle class="target ${n.ok ? "ok" : "bad"}" cx=${n.x} cy=${n.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${Dn(s)}></path>`;
  }
  render() {
    var f, y;
    const t = this.editor;
    if (!t) return $``;
    const e = t.viewport, s = t.dragOffset, n = t.marquee, i = W * 2 * e.scale, a = t.selection.list().join(","), r = t.wireSelection.list().join(","), l = t.layout(), c = t.wirePreview, d = new Set(t.wires.map((u) => `${u.to[0]}.${u.to[1]}`)), p = wi(t.refs, t.model.plan), m = (u) => t.view.stand.has(u.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(zt(t.model.catalog.get(u.type), u.params)).filter((b) => !d.has(`${u.id}.${b}`)));
    return $`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(u) => u.preventDefault()}>
        <defs>
          <pattern id="grid" width=${i} height=${i} patternUnits="userSpaceOnUse"
                   x=${(e.x % i + i) % i} y=${(e.y % i + i) % i}>
            <circle class="grid-dot" cx="1" cy="1" r=${e.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="frames">
            ${de([t.model, t.model.version, a, t.sheet, (f = t.frameResize) == null ? void 0 : f.w, (y = t.frameResize) == null ? void 0 : y.h], () => {
      const u = t.frameResize;
      return Ns(
        t.shownBlocks.filter((b) => b.type === et),
        (b) => b.id,
        (b) => to(b, t.selection.has(b.id), u && u.id === b.id ? u : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${de([l, r, this.live, this.liveVersion], () => this.renderWires(l))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks">
            ${de(
      [t.model, t.model.version, a, t.sheet, t.serverRefs],
      () => Ns(
        t.shownBlocks.filter((u) => u.type !== et),
        (u) => u.id,
        (u) => Fn(u, t.entryOf(u), t.selection.has(u.id), m(u), p.get(u.id))
      )
    )}
          </g>
          ${de([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${de([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var u;
      return (u = this.live) != null && u.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${de([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${s ? N`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.shownBlocks.filter((u) => s.ids.has(u.id)).map((u) => Fn(u, t.entryOf(u), !0))}
              </g>` : ""}
          ${c ? this.renderPreview(c, e.scale) : ""}
          ${n ? N`<rect class="marquee" x=${n.x} y=${n.y} width=${n.w} height=${n.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.blocks.length ? "" : $`<div class="empty"><div><b>${h("Empty plan")}</b>${h("Drag blocks here from the library")}</div></div>`}
      ${t.hint ? $`<div class="hint">${t.hint}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : this.renderQuickAdd()}
      <div class="zoom">
        <button title=${h("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${nt("minus", 16)}</button>
        <span class="pct">${Math.round(e.scale * 100)} %</span>
        <button title=${h("Zoom in")} @click=${() => this.zoomStep(1.25)}>${nt("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${h("Fit (F)")} @click=${() => this.fit()}>${nt("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var s;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (s = this.editor) == null || s.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
nn.styles = Wt`
    /* Colors come from theme tokens (theme.ts) set on the panel host. */
    :host { display: block; position: relative; overflow: hidden; outline: none; touch-action: none;
      background: var(--yaac-bg); }
    svg.canvas { width: 100%; height: 100%; display: block; user-select: none; }
    :host(.panning) svg.canvas, :host(.space) svg.canvas { cursor: grab; }
    :host(.panning) svg.canvas { cursor: grabbing; }
    .grid-dot { fill: var(--yaac-grid); }
    .block { cursor: pointer; }
    .block .shadow { fill: var(--yaac-block-shadow); }
    .block .body { fill: var(--yaac-block-body, var(--yaac-surface)); stroke: var(--yaac-block-border, var(--yaac-border)); stroke-width: 1; }
    .block:hover .body { stroke: var(--yaac-muted); }
    .block .halo { fill: none; stroke: var(--yaac-accent); stroke-width: 2; opacity: 0.9; }
    .block.unknown .body { stroke: var(--yaac-error); stroke-dasharray: 4 3; }
    .block.noentity .body { stroke: var(--yaac-error); stroke-width: 1.5; }
    .block.noentity .sub { fill: var(--yaac-error); }
    .block text { font: 10.5px var(--yaac-font, system-ui, sans-serif); fill: var(--yaac-muted); }
    .block .symbol { fill: #fff; font-weight: 600; text-anchor: middle; font-size: 11.5px; letter-spacing: 0.3px; }
    .block .id { font-size: 9px; opacity: 0.8; }
    .block .sub { text-anchor: middle; font-size: 9.5px; }
    .block .glyph { color: var(--yaac-text); }
    .block .vbtn { cursor: pointer; }
    .block .vbtn rect { fill: var(--yaac-surface-2); stroke: var(--yaac-border); }
    .block .vbtn path { stroke: var(--yaac-muted); stroke-width: 1.4; stroke-linecap: round; }
    .block .vbtn:hover rect { fill: var(--yaac-accent); stroke: var(--yaac-accent); }
    .block .vbtn:hover path { stroke: #fff; }
    .block .glyph .main { stroke: color-mix(in srgb, var(--glyph-color), #fff var(--yaac-glyph-lift, 0%)); }
    .block.frame .frame-bg { fill: color-mix(in srgb, var(--yaac-accent) 4%, transparent); stroke: var(--yaac-muted);
      stroke-width: 1.5; stroke-dasharray: 8 5; opacity: 0.8; pointer-events: none; }
    .block.frame.selected .frame-bg { stroke: var(--yaac-accent); opacity: 1; }
    .block.frame .frame-hit { fill: none; stroke: transparent; stroke-width: 10; pointer-events: stroke; cursor: move; }
    .block.frame .frame-title-hit { fill: transparent; cursor: move; }
    .block.frame .frame-title { font-size: 20px; font-weight: 700; fill: var(--yaac-text); opacity: 0.55; pointer-events: none; }
    .block.frame.empty-frame .frame-title { font-style: italic; font-weight: 400; opacity: 0.4; }
    .block.frame .frame-grip { cursor: nwse-resize; }
    .collapse-btn { cursor: pointer; }
    .collapse-btn rect { fill: var(--yaac-surface-2); stroke: var(--yaac-border); }
    .collapse-btn path { fill: none; stroke: var(--yaac-muted); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
    .collapse-btn:hover rect { fill: var(--yaac-accent); stroke: var(--yaac-accent); }
    .collapse-btn:hover path { stroke: #fff; }
    .block.area .header + .symbol { font-weight: 700; }
    .block.area .area-rest { fill: none; stroke: var(--yaac-muted); stroke-width: 1; stroke-dasharray: 4 6; opacity: 0.45; pointer-events: none; }
    .block.frame .frame-grip path { stroke: var(--yaac-accent); stroke-width: 1.5; stroke-linecap: round; }
    .block.note .note-bg { fill: var(--yaac-note-bg); stroke: var(--yaac-note-border); stroke-width: 1; }
    .sel-live text { font-size: 10px; font-weight: 700; fill: var(--yaac-ok); stroke: var(--yaac-surface); stroke-width: 3px; paint-order: stroke; }
    .sel-live circle { fill: var(--yaac-ok); }
    .sel-live .lever { fill: none; stroke: var(--yaac-ok); stroke-linecap: round; stroke-linejoin: round; transition: d 0.35s ease; }
    :host(.online) .block[data-type="SEL"] .glyph .main { opacity: 0; }
    .block.ref .ref-body { stroke-width: 1.5; stroke-linejoin: round; }
    .block.ref .ref-line { fill: none; stroke-width: 2; }
    .block.ref .ref-name { font: 600 12px var(--yaac-font, system-ui, sans-serif); text-anchor: middle; fill: var(--yaac-text); }
    .sel-live .stub { stroke: currentColor; opacity: 0.6; }
    .ref-jump text { font-size: 10.5px; text-anchor: middle; fill: var(--yaac-accent); cursor: pointer; }
    .ref-jump:hover text { text-decoration: underline; }
    .ref-jump.bad text { fill: var(--yaac-error); }
    .block.note .note-text { font-size: 12px; fill: var(--yaac-note-text); }
    .block.note.empty-note .note-text { font-style: italic; opacity: 0.6; }
    .block .comment { text-anchor: middle; font-size: 9.5px; font-style: italic; fill: var(--yaac-text); opacity: 0.75; }
    .const { cursor: text; }
    .const.BOOL { cursor: pointer; }
    .const rect { fill: var(--yaac-surface-2); stroke: var(--yaac-border); }
    .const text { font-size: 9.5px; font-variant-numeric: tabular-nums; opacity: 0.7; }
    .const.explicit text { fill: var(--yaac-text); opacity: 1; font-weight: 600; }
    .const.explicit rect { stroke: var(--yaac-muted); }
    .const:hover rect { stroke: var(--yaac-accent); }
    .const-edit { position: absolute; box-sizing: border-box; margin: 0; padding: 0 5px; border-radius: 5px;
      border: 1.5px solid var(--yaac-accent); background: var(--yaac-block-body, var(--yaac-surface)); color: var(--yaac-text);
      outline: none; font-family: var(--yaac-font, system-ui, sans-serif); font-weight: 600; line-height: 1; text-align: right;
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--yaac-accent) 30%, transparent); z-index: 2; }
    .const-edit.error { border-color: var(--yaac-error); }
    .port .dot { stroke: var(--yaac-surface); stroke-width: 1.5; }
    .port.BOOL .dot { fill: var(--yaac-bool); }
    .port.REAL .dot, .port.INT .dot { fill: var(--yaac-real); }
    .port .neg { fill: var(--yaac-surface); stroke: var(--yaac-bool); stroke-width: 1.5; }
    .port { cursor: crosshair; }
    .port .hit { fill: transparent; }
    .port:hover .dot { r: 5px; }
    .wire-g { cursor: pointer; }
    .wire-hit { fill: none; stroke: transparent; stroke-width: 10; }
    /* opaque colours mixed with the background instead of opacity: where a wire is drawn twice
       (bridge arcs on top, shared trunks of a branched net) it keeps the same colour */
    .wire { fill: none; stroke-width: 1.75; stroke-linecap: round; pointer-events: none; --mix: 80%;
      stroke: color-mix(in srgb, var(--wc) var(--mix), var(--yaac-bg)); transition: stroke-width 0.1s; }
    .wire-g.BOOL .wire { --wc: var(--yaac-bool); }
    .wire-g.REAL .wire, .wire-g.INT .wire { --wc: var(--yaac-real); }
    .preview.BOOL { stroke: var(--yaac-bool); }
    .preview.REAL, .preview.INT { stroke: var(--yaac-real); }
    .wire-g.delay .wire { stroke-dasharray: 6 4; }
    .wire.bridge { stroke-dasharray: none; }
    /* background-coloured band under each bridge: the crossing wire gets a small gap (no shadow, no filter) */
    .bridge-gap { fill: none; stroke: var(--yaac-bg); stroke-width: 4.5; stroke-linecap: butt; }
    .junction { cursor: ew-resize; }
    .junction .hit { fill: transparent; }
    .junction.BOOL .dot { fill: var(--yaac-bool); }
    .junction.REAL .dot, .junction.INT .dot { fill: var(--yaac-real); }
    .junction:hover .dot { r: 5px; }
    .wire-g:hover .wire, .wire-g.hover .wire { stroke-width: 3; --mix: 100%; }
    .wire-g.selected .wire { --wc: var(--yaac-accent); stroke-width: 3; --mix: 100%; }
    .preview { fill: none; stroke-width: 2; stroke-dasharray: 5 4; opacity: 0.9; pointer-events: none; }
    .preview.ok { stroke-dasharray: none; }
    .target { pointer-events: none; fill: none; stroke-width: 2; }
    .target.ok { stroke: var(--yaac-ok); }
    .target.bad { stroke: var(--yaac-muted); opacity: 0.25; }
    .hint { position: absolute; left: 50%; top: 14px; transform: translateX(-50%); padding: 6px 12px; border-radius: 10px;
      font: 12px var(--yaac-font, system-ui, sans-serif); color: #fff; background: var(--yaac-error);
      box-shadow: 0 4px 12px var(--yaac-shadow); pointer-events: none; }
    .marquee { fill: var(--yaac-accent); fill-opacity: 0.08; stroke: var(--yaac-accent); stroke-dasharray: 5 4; }
    .zoom { position: absolute; right: 16px; bottom: 16px; display: flex; align-items: center; gap: 2px;
      padding: 4px; border-radius: 12px; background: var(--yaac-surface); color: var(--yaac-text);
      box-shadow: 0 4px 16px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
    .zoom button { all: unset; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px;
      cursor: pointer; color: var(--yaac-muted); }
    .zoom button:hover { background: var(--yaac-surface-hover); color: var(--yaac-text); }
    .zoom .pct { min-width: 46px; text-align: center; font: 12px var(--yaac-font, system-ui, sans-serif); font-variant-numeric: tabular-nums; }
    .zoom .sep { width: 1px; height: 18px; background: var(--yaac-border); margin: 0 2px; }
    .empty { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none;
      color: var(--yaac-muted); font: 14px var(--yaac-font, system-ui, sans-serif); text-align: center; }
    .wire-g.BOOL.on .wire { --wc: var(--yaac-ok); stroke-width: 2.5; --mix: 100%; }
    .wire-g.BOOL.off .wire { --mix: 45%; }
    .live-val rect { fill: var(--yaac-surface); stroke: var(--yaac-border); }
    .live-val text { font: 600 9.5px var(--yaac-font, system-ui, sans-serif); font-variant-numeric: tabular-nums; fill: var(--yaac-text); }
    .live-val.BOOL.on rect { fill: var(--yaac-ok); stroke: var(--yaac-ok); }
    .live-val.BOOL.on text { fill: #fff; }
    .live-val.in rect { opacity: 0.85; }
    .live-val.invalid text { fill: var(--yaac-muted); }
    .live-val.forced rect { fill: var(--yaac-force); stroke: var(--yaac-force); }
    .live-val.forced text { fill: #fff; }
    .bus-grip { cursor: ew-resize; }
    .bus-grip.lane { cursor: ns-resize; }
    .bus-grip .hit { fill: transparent; }
    .bus-grip .pill { fill: var(--yaac-accent); stroke: var(--yaac-surface); stroke-width: 1.5; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.5)); }
    .bus-grip:hover .pill { fill: color-mix(in srgb, var(--yaac-accent) 80%, #fff); }
    .bus-grip path { fill: none; stroke: #fff; stroke-width: 1.5; stroke-linecap: round; }
    .live-val.hand rect { fill: var(--yaac-hand); stroke: var(--yaac-hand); }
    .live-val.hand text { fill: #fff; }
    .timer-live .track { fill: var(--yaac-border); }
    .timer-live .bar { fill: var(--yaac-accent); transition: width 1s linear; }
    .timer-live g rect { fill: var(--yaac-accent); }
    .timer-live g text { font: 600 9.5px var(--yaac-font, system-ui, sans-serif); font-variant-numeric: tabular-nums; fill: #fff; }
    .timer-live g circle, .timer-live g path { fill: none; stroke: #fff; stroke-width: 1.2; stroke-linecap: round; }
    .hand-badge rect { fill: var(--yaac-hand); }
    .hand-badge text { font: 700 9px var(--yaac-font, system-ui, sans-serif); fill: #fff; letter-spacing: 0.06em; }
    .bstat { fill: none; stroke-width: 2; pointer-events: none; }
    .bstat.invalid { stroke: var(--yaac-warn); stroke-dasharray: 5 3; }
    .bstat.error { stroke: var(--yaac-error); }
    .bstat.forced { stroke: var(--yaac-force); }
    :host(.online) .block, :host(.online) .wire-g, :host(.online) .const, :host(.online) .junction { cursor: default; }
    :host(.online) .port.out { cursor: pointer; }
    :host(.online) .port.in, :host(.online) .vbtn { pointer-events: none; }
    :host(.online) .const { cursor: pointer; }
    .force-pop { position: absolute; z-index: 3; display: flex; align-items: center; gap: 4px; padding: 6px; border-radius: 10px;
      background: var(--yaac-surface); box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border);
      font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .force-pop .t { padding: 0 4px; color: var(--yaac-muted); white-space: nowrap; }
    .force-pop button { all: unset; padding: 4px 9px; border-radius: 7px; cursor: pointer; background: var(--yaac-surface-2); }
    .force-pop button:hover { background: var(--yaac-surface-hover); }
    .force-pop button.f { background: var(--yaac-force); color: #fff; }
    .force-pop input { width: 70px; padding: 3px 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface-2); color: var(--yaac-text); font: inherit; outline: none; }
    .force-pop input.error { border-color: var(--yaac-error); }
    .quick-add { position: absolute; z-index: 3; width: 240px; padding: 6px; border-radius: 10px;
      background: var(--yaac-surface); box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border);
      font: 12px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .quick-add input { box-sizing: border-box; width: 100%; padding: 5px 8px; margin-bottom: 4px; border-radius: 6px;
      border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); font: inherit; outline: none; }
    .quick-add input:focus { border-color: var(--yaac-accent); }
    .qa-item { display: flex; align-items: center; gap: 8px; padding: 4px 6px; border-radius: 6px; cursor: pointer; }
    .qa-item.sel { background: var(--yaac-surface-hover); }
    .qa-item b { min-width: 26px; padding: 2px 4px; border-radius: 4px; color: #fff; font-size: 10px; text-align: center; }
    .qa-item span { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .qa-item small { color: var(--yaac-muted); }
    .qa-none { padding: 4px 6px; color: var(--yaac-muted); }
    .empty b { display: block; color: var(--yaac-text); font-size: 16px; margin-bottom: 4px; }
  `;
let St = nn;
Gt([
  F({ attribute: !1 })
], St.prototype, "editor");
Gt([
  F({ attribute: !1 })
], St.prototype, "live");
Gt([
  F({ type: Number })
], St.prototype, "liveVersion");
Gt([
  z()
], St.prototype, "qaText");
Gt([
  z()
], St.prototype, "qaIndex");
Gt([
  z()
], St.prototype, "forceEdit");
Gt([
  z()
], St.prototype, "constEdit");
Gt([
  z()
], St.prototype, "timerTick");
customElements.define("yaac-canvas", St);
var mr = Object.defineProperty, bs = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && mr(t, e, n), n;
};
const Ks = {
  user: "My blocks",
  io: "Inputs/outputs",
  logic: "Logic",
  timer: "Time & edges",
  compare: "Compare",
  math: "Math",
  math_adv: "Advanced math",
  analog: "Analog",
  control: "Control",
  note: "Notes",
  select: "Selection",
  convert: "Conversion"
};
function yr(o, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const n of Object.keys(Ks)) s.set(n, []);
  for (const n of o) {
    const i = `${n.type} ${n.symbol} ${n.title} ${n.desc} ${h(Ks[n.category] ?? "")}`;
    e && !i.toLowerCase().includes(e) || (s.has(n.category) || s.set(n.category, []), s.get(n.category).push(n));
  }
  return [...s].filter(([, n]) => n.length);
}
const gr = ["math_adv", "templates"];
function vr(o, t) {
  const e = t.trim().toLowerCase(), s = o.filter((i) => !e || `${i.name} ${i.desc ?? ""}`.toLowerCase().includes(e)), n = (i, a) => i.name.localeCompare(a.name);
  return { templates: s.filter((i) => i.builtin).sort(n), own: s.filter((i) => !i.builtin) };
}
function Hs(o, t, e) {
  return !e.trim() && t.has(o);
}
const on = class on extends wt {
  constructor() {
    super(...arguments), this.collapsed = new Set(gr), this.catalog = [], this.snippets = [], this.filter = "";
  }
  emit(t, e) {
    this.dispatchEvent(new CustomEvent(t, { detail: e, bubbles: !0, composed: !0 }));
  }
  toggle(t) {
    const e = new Set(this.collapsed);
    e.delete(t) || e.add(t), this.collapsed = e;
  }
  /** Library row of a snippet; shipped templates cannot be deleted. */
  snippetItem(t) {
    return $`<div class="item snip" draggable="true"
        title=${`${t.name}
${t.desc ?? ""}
${h("{n} blocks – drag or click to insert", { n: t.blocks.length })}`}
        @click=${() => this.emit("yaac-snippet-insert", { id: t.id })}
        @dragstart=${(e) => {
      e.dataTransfer.setData(Vs, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
    }}>
        <span class="sym snipsym ${t.builtin ? "tpl" : ""}">${t.blocks.length}</span>
        <span class="text"><span class="name">${t.name}</span><span class="type">${t.desc || "Snippet"}</span></span>
        ${t.builtin ? "" : $`<span class="del" title=${h("Delete snippet")} @click=${(e) => {
      e.stopPropagation(), this.emit("yaac-snippet-delete", { id: t.id });
    }}>×</span>`}
      </div>`;
  }
  render() {
    const t = yr(this.catalog, this.filter), { templates: e, own: s } = vr(this.snippets, this.filter), n = Hs("templates", this.collapsed, this.filter);
    return $`
      <label class="search">
        ${nt("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${h("Search blocks")} .value=${this.filter}
               @input=${(i) => this.filter = i.target.value} />
      </label>
      <div class="list">
        ${e.length ? $`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${n ? "shut" : ""}">▾</span>${h("Templates")}<span>${e.length}</span>
            </h4>
            ${(n ? [] : e).map((i) => this.snippetItem(i))}` : ""}
        ${s.length ? $`<h4>Snippets<span>${s.length}</span></h4>
            ${s.map((i) => this.snippetItem(i))}` : ""}
        ${t.length || s.length || e.length ? "" : $`<div class="none">${h("Nothing found")}</div>`}
        ${t.map(
      ([i, a]) => $`
            <h4 class="fold" @click=${() => this.toggle(i)}>
              <span class="caret ${Hs(i, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${h(Ks[i] ?? i)}<span>${a.length}</span>
            </h4>
            ${(Hs(i, this.collapsed, this.filter) ? [] : a).map(
        (r) => $`
                <div class="item" draggable="true" title=${`${r.title} (${r.type})
${r.desc}${Vt(r.type) ? `
${h("Double-click: edit block type")}` : ""}`}
                     @dblclick=${() => Vt(r.type) && this.emit("yaac-type-open", { id: r.type.slice(Ae.length) })}
                     @dragstart=${(l) => {
          l.dataTransfer.setData(Fs, r.type), l.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${vs(r.type) ? Ta(r.type) : Ki(r)}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
on.styles = Wt`
    :host { display: flex; flex-direction: column; width: 236px; flex-shrink: 0;
      background: var(--yaac-surface); color: var(--yaac-text);
      border-right: 1px solid var(--yaac-border);
      font: 13px var(--yaac-font, system-ui, sans-serif); }
    .search { position: relative; margin: 12px 12px 4px; color: var(--yaac-muted); }
    .search .icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); }
    input { width: 100%; box-sizing: border-box; padding: 8px 10px 8px 34px; border-radius: 10px;
      border: 1px solid transparent; background: var(--yaac-surface-2);
      color: var(--yaac-text); font: inherit; outline: none; transition: border-color 0.15s; }
    input:focus { border-color: var(--yaac-accent); background: var(--yaac-surface); }
    .list { overflow-y: auto; flex: 1; padding: 4px 8px 16px; scrollbar-width: thin; }
    h4.fold { justify-content: flex-start; cursor: pointer; user-select: none; }
    h4.fold > span:last-child { margin-left: auto; }
    .caret { display: inline-block; width: 12px; transition: transform 0.15s; }
    .caret.shut { transform: rotate(-90deg); }
    h4 { display: flex; justify-content: space-between; margin: 14px 6px 6px; font-size: 11px; font-weight: 600;
      letter-spacing: 0.06em; text-transform: uppercase; color: var(--yaac-muted); }
    h4 span { font-weight: 400; opacity: 0.7; }
    .item { display: flex; align-items: center; gap: 10px; padding: 6px; border-radius: 10px; cursor: grab;
      transition: background 0.12s; }
    .item:hover { background: var(--yaac-surface-hover); }
    .item:active { cursor: grabbing; }
    .sym { flex: 0 0 auto; display: grid; place-items: center; min-width: 34px; height: 26px; padding: 0 4px;
      box-sizing: border-box; border-radius: 7px; color: #fff; font-size: 11px; font-weight: 600; }
    .text { min-width: 0; display: flex; flex-direction: column; line-height: 1.25; }
    .name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .type { font-size: 10.5px; color: var(--yaac-muted); }
    .snipsym { background: var(--yaac-surface-2); color: var(--yaac-text); border: 1px dashed var(--yaac-muted); }
    .snipsym.tpl { border-style: solid; border-color: var(--yaac-accent); }
    .snip .type { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .item .del { margin-left: auto; padding: 0 6px; border-radius: 6px; opacity: 0; color: var(--yaac-muted); cursor: pointer; }
    .item:hover .del { opacity: 1; }
    .item .del:hover { color: var(--yaac-error); background: var(--yaac-surface-2); }
    .none { padding: 24px 8px; text-align: center; color: var(--yaac-muted); }
  `;
let le = on;
bs([
  z()
], le.prototype, "collapsed");
bs([
  F({ attribute: !1 })
], le.prototype, "catalog");
bs([
  F({ attribute: !1 })
], le.prototype, "snippets");
bs([
  z()
], le.prototype, "filter");
customElements.define("yaac-library", le);
const xr = ["number", "input_number"], br = [...xr, "climate", "light"], $r = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], kr = /* @__PURE__ */ new Set([
  "on",
  "off",
  "true",
  "false",
  "home",
  "not_home",
  "open",
  "closed",
  "locked",
  "unlocked",
  "detected",
  "clear",
  "active",
  "inactive"
]), wr = [
  "binary_sensor",
  "input_boolean",
  "switch",
  "light",
  "fan",
  "lock",
  "cover",
  "person",
  "device_tracker",
  "automation",
  "siren"
], Mr = ["sensor", "number", "input_number", "counter"], Sr = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function Er(o) {
  if (Array.isArray(o)) {
    const t = o[0];
    return typeof t == "object" && t !== null && ("datetime" in t || "period_start" in t);
  }
  if (typeof o == "object" && o !== null) {
    const t = Object.keys(o);
    return t.length > 0 && !Number.isNaN(Date.parse(t[0]));
  }
  return !1;
}
function no(o, t, e = "") {
  if (o.startsWith("weather.")) return !0;
  const s = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : Sr).some((n) => Er(s[n]));
}
function Ar(o, t) {
  const e = String(t.entity_id ?? ""), s = o[e];
  if (!e) return null;
  if (s && !no(e, s, String(t.attribute ?? ""))) return h("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const n = t.hours_back, i = n === void 0 || n === "" ? 24 : Number(n), a = String(t.field || "temperature");
  return !e.startsWith("weather.") || !s || !(i > 0) || t.history_entity || a in (s.attributes ?? {}) ? null : h("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: a });
}
function _r(o, t = "entity_id") {
  var i, a;
  if (!(t in o.params)) return null;
  if (((i = o.meta[t]) == null ? void 0 : i.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (a = o.meta[t]) == null ? void 0 : a.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const s = Object.values(o.outputs), n = Object.values(o.inputs);
  return !n.length && s.length ? { dir: "in", type: s[0] } : n.length ? { dir: "out", type: n[0] } : null;
}
function Or(o, t, e) {
  const s = o.split(".")[0];
  if (e.forecast) return no(o, t);
  if (e.domains) return e.domains.includes(s);
  if (e.dir === "out") return (e.type === "BOOL" ? $r : br).includes(s);
  const n = t.state, i = n === "unavailable" || n === "unknown";
  return e.type === "BOOL" ? wr.includes(s) || kr.has(n) : Mr.includes(s) && i || n.trim() !== "" && Number.isFinite(Number(n));
}
function Cr(o, t, e = "", s = !1, n = 100) {
  var r, l;
  const i = e.toLowerCase().split(/\s+/).filter(Boolean), a = [];
  for (const c of Object.keys(o).sort()) {
    const d = o[c];
    if (t && !s && !Or(c, d, t)) continue;
    const p = String(((r = d.attributes) == null ? void 0 : r.friendly_name) ?? ""), m = `${c} ${p}`.toLowerCase();
    if (i.every((f) => m.includes(f)) && (a.push({ id: c, name: p, state: d.state, unit: String(((l = d.attributes) == null ? void 0 : l.unit_of_measurement) ?? "") }), a.length >= n))
      break;
  }
  return a;
}
function Pr(o, t) {
  var e;
  return Object.keys(((e = o[t]) == null ? void 0 : e.attributes) ?? {}).filter((s) => s !== "friendly_name").sort();
}
const $s = Wt`
  :host { position: absolute; inset: 0; z-index: 10; display: flex; align-items: center; justify-content: center;
    background: color-mix(in srgb, #000 35%, transparent); animation: fade 0.12s ease-out;
    font: 14px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
  :host(.ghost) { background: transparent; }
  :host(.ghost) .card { opacity: 0.5; }
  header { cursor: move; user-select: none; }
  header .grow { flex: 1; }
  header .ghost-btn { height: 28px; padding: 0 9px; font-size: 15px; }
  header .ghost-btn.on { background: var(--yaac-accent); color: #fff; }
  @keyframes fade { from { opacity: 0; } }
  .card { display: flex; flex-direction: column; width: min(520px, calc(100% - 32px)); max-height: calc(100% - 48px);
    border-radius: 16px; background: var(--yaac-surface); box-shadow: 0 24px 64px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
  header { display: flex; align-items: center; gap: 10px; padding: 16px 20px 12px; border-bottom: 1px solid var(--yaac-border); }
  header .badge { padding: 3px 8px; border-radius: 6px; color: #fff; font-size: 12px; font-weight: 600; }
  header h2 { margin: 0; font-size: 16px; font-weight: 650; }
  header .sub { color: var(--yaac-muted); font-size: 12px; }
  header .sub input.id { width: auto; field-sizing: content; min-width: 4ch; height: 20px; padding: 0 4px; margin-left: -5px; border-radius: 5px; font-size: 12px;
    border-color: transparent; background: transparent; color: inherit; cursor: text; user-select: text; }
  header .sub input.id:hover { border-color: var(--yaac-border); }
  header .sub input.id:focus { border-color: var(--yaac-accent); background: var(--yaac-surface-2); color: var(--yaac-text); }
  header .sub input.id.bad { border-color: var(--yaac-error); }
  .body { min-height: 0; padding: 14px 20px; overflow: auto; display: flex; flex-direction: column; gap: 12px; }
  .desc { margin: 0; color: var(--yaac-muted); font-size: 13px; line-height: 1.45; }
  h3 { margin: 6px 0 0; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase;
    color: var(--yaac-muted); }
  .row { display: grid; grid-template-columns: 130px 1fr; align-items: start; gap: 10px; }
  .row > label { padding-top: 8px; font-size: 13px; font-weight: 550; overflow-wrap: anywhere; }
  .row .unit { color: var(--yaac-muted); font-weight: 400; }
  .help { margin-top: 4px; font-size: 12px; color: var(--yaac-muted); line-height: 1.35; }
  .program .prow { display: flex; gap: 4px; align-items: center; margin-bottom: 4px; }
  .program .prow input { min-width: 0; }
  .err { margin-top: 4px; font-size: 12px; color: var(--yaac-error); }
  .warn { margin: 0 0 8px; padding: 6px 10px; border-radius: 8px; font-size: 12px; line-height: 1.35;
    background: color-mix(in srgb, var(--yaac-real) 16%, transparent); color: var(--yaac-text); }
  input[type="text"], select, textarea { box-sizing: border-box; width: 100%; height: 34px; padding: 0 10px;
    border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
    font: 13.5px var(--yaac-font, system-ui, sans-serif); outline: none; }
  textarea { height: auto; min-height: 56px; padding: 8px 10px; resize: vertical; }
  input:focus, select:focus, textarea:focus { border-color: var(--yaac-accent); }
  input.bad { border-color: var(--yaac-error); }
  input:disabled { opacity: 0.55; }
  .check { display: flex; align-items: center; gap: 8px; height: 34px; font-size: 13px; }
  .check input { width: 16px; height: 16px; accent-color: var(--yaac-accent); margin: 0; }
  footer { display: flex; justify-content: flex-end; gap: 8px; padding: 12px 20px 16px; border-top: 1px solid var(--yaac-border); }
  button { all: unset; box-sizing: border-box; height: 34px; padding: 0 14px; border-radius: 9px; cursor: pointer;
    font: 500 13px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); background: var(--yaac-surface-2); }
  button:hover:not(:disabled) { background: var(--yaac-surface-hover); }
  button:focus-visible { outline: 2px solid var(--yaac-accent); outline-offset: 1px; }
  button.primary { color: var(--yaac-accent-text); background: var(--yaac-accent); }
  button.primary:hover:not(:disabled) { background: var(--yaac-accent); filter: brightness(1.1); }
  button:disabled { opacity: 0.4; cursor: default; }
  .link { all: unset; cursor: pointer; font-size: 12px; color: var(--yaac-accent); }
`, Kn = "yaac-dialog-ghost";
var Nr = Object.defineProperty, en = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && Nr(t, e, n), n;
};
class ce extends wt {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(Kn) === "1", this.drag = null, this.onHostDown = (t) => {
      t.composedPath()[0] === this && this.requestClose();
    }, this.onHeaderDown = (t) => {
      if (t.target.closest("button") || t.button !== 0) return;
      const e = t.currentTarget;
      e.setPointerCapture(t.pointerId), this.drag = { x: t.clientX, y: t.clientY, dx: this.dx, dy: this.dy };
      const s = (i) => {
        this.drag && (this.dx = this.drag.dx + i.clientX - this.drag.x, this.dy = this.drag.dy + i.clientY - this.drag.y);
      }, n = () => {
        this.drag = null, e.removeEventListener("pointermove", s), e.removeEventListener("pointerup", n);
      };
      e.addEventListener("pointermove", s), e.addEventListener("pointerup", n);
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.addEventListener("pointerdown", this.onHostDown);
  }
  disconnectedCallback() {
    this.removeEventListener("pointerdown", this.onHostDown), super.disconnectedCallback();
  }
  requestClose() {
    this.dispatchEvent(new CustomEvent("close"));
  }
  cardStyle() {
    return `transform:translate(${this.dx}px,${this.dy}px)`;
  }
  updated() {
    this.classList.toggle("ghost", this.ghost);
  }
  ghostButton() {
    return $`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${h("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(Kn, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
en([
  z()
], ce.prototype, "dx");
en([
  z()
], ce.prototype, "dy");
en([
  z()
], ce.prototype, "ghost");
var Tr = Object.defineProperty, _e = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && Tr(t, e, n), n;
};
const an = class an extends wt {
  constructor() {
    super(...arguments), this.value = "", this.states = {}, this.entityRole = null, this.open = !1, this.all = !1, this.active = 0, this.typed = !1, this.place = () => {
      const t = this.renderRoot.querySelector(".list"), e = this.renderRoot.querySelector("input[type=text]");
      if (!t || !e) return;
      const s = e.getBoundingClientRect();
      t.style.left = t.style.top = "0px";
      const n = t.getBoundingClientRect();
      t.style.left = `${s.left - n.left}px`, t.style.top = `${s.bottom + 4 - n.top}px`, t.style.minWidth = `${s.width}px`, t.style.maxWidth = `${Math.max(s.width, window.innerWidth - s.left - 12)}px`;
    };
  }
  get options() {
    const t = this.value && this.states[this.value] && !this.typed ? "" : this.value;
    return Cr(this.states, this.entityRole, t, this.all, 100);
  }
  choose(t) {
    this.value = t, this.open = !1, this.typed = !1, this.dispatchEvent(new CustomEvent("change", { detail: { value: t } }));
  }
  onInput(t) {
    this.value = t.target.value, this.typed = !0, this.open = !0, this.active = 0, this.dispatchEvent(new CustomEvent("change", { detail: { value: this.value.trim() } }));
  }
  onKey(t) {
    const e = this.options;
    t.key === "ArrowDown" || t.key === "ArrowUp" ? (t.preventDefault(), this.open = !0, this.active = Math.max(0, Math.min(e.length - 1, this.active + (t.key === "ArrowDown" ? 1 : -1)))) : t.key === "Enter" && this.open && e[this.active] ? (t.preventDefault(), t.stopPropagation(), this.choose(e[this.active].id)) : t.key === "Escape" && this.open && (t.stopPropagation(), this.open = !1);
  }
  updated() {
    this.open && this.place();
  }
  connectedCallback() {
    super.connectedCallback(), window.addEventListener("scroll", this.place, !0);
  }
  disconnectedCallback() {
    window.removeEventListener("scroll", this.place, !0), super.disconnectedCallback();
  }
  render() {
    const t = this.open ? this.options : [], e = !this.value || !!this.states[this.value] || !Object.keys(this.states).length;
    return $`
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "" : "missing"} .value=${this.value} placeholder=${h("e.g. sensor.temperature")}
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${e ? "" : $`<div class="warn">${h("Entity does not exist in Home Assistant")}</div>`}
      ${this.open ? $`<div class="list" @pointerdown=${(s) => s.preventDefault()}>
            ${t.length ? t.map(
      (s, n) => $`<div class="opt ${n === this.active ? "active" : ""}" @click=${() => this.choose(s.id)}>
                    <span class="id">${s.id}</span><span class="state">${s.state}${s.unit ? ` ${s.unit}` : ""}</span>
                    <span class="name">${s.name}</span></div>`
    ) : $`<div class="empty">${h("No matching entity")}</div>`}
            ${this.entityRole ? $`<div class="foot"><span>${t.length >= 100 ? h("First 100 matches") : h("{n} matches", { n: t.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(s) => this.all = s.target.checked} />
                    ${h("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
an.styles = Wt`
    :host { display: block; position: relative; }
    input[type="text"] { box-sizing: border-box; width: 100%; height: 34px; padding: 0 10px; border-radius: 8px;
      border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
      font: 13.5px var(--yaac-font, system-ui, sans-serif); outline: none; }
    input:focus { border-color: var(--yaac-accent); }
    input.missing { border-color: var(--yaac-real); }
    .list { position: fixed; left: 0; top: 0; z-index: 20; width: max-content; max-height: 260px; overflow: auto;
      border-radius: 10px; background: var(--yaac-surface); box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
    .opt { display: grid; grid-template-columns: 1fr auto; gap: 2px 10px; padding: 6px 10px; cursor: pointer; }
    .opt.active, .opt:hover { background: var(--yaac-surface-hover); }
    .id { font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .name { grid-column: 1; font-size: 11.5px; color: var(--yaac-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .state { grid-row: 1 / span 2; grid-column: 2; align-self: center; font-size: 11.5px; color: var(--yaac-muted);
      font-variant-numeric: tabular-nums; }
    .foot { display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; font-size: 11.5px;
      color: var(--yaac-muted); border-top: 1px solid var(--yaac-border); }
    .foot label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
    .foot input { width: 14px; height: 14px; margin: 0; accent-color: var(--yaac-accent); }
    .empty { padding: 10px; font-size: 12.5px; color: var(--yaac-muted); }
    .warn { margin-top: 4px; font-size: 12px; color: var(--yaac-real); }
  `;
let Bt = an;
_e([
  F()
], Bt.prototype, "value");
_e([
  F({ attribute: !1 })
], Bt.prototype, "states");
_e([
  F({ attribute: !1 })
], Bt.prototype, "entityRole");
_e([
  z()
], Bt.prototype, "open");
_e([
  z()
], Bt.prototype, "all");
_e([
  z()
], Bt.prototype, "active");
customElements.define("yaac-entity-picker", Bt);
function Rr(o, t, e) {
  const s = [...new Set(o.map((r) => r.trim()).filter(Boolean))], n = t.trim().toLocaleLowerCase();
  if (!e || !n) return s;
  const i = [], a = [];
  for (const r of s) {
    const l = r.toLocaleLowerCase();
    l.startsWith(n) ? i.push(r) : l.includes(n) && a.push(r);
  }
  return [...i, ...a];
}
var Br = Object.defineProperty, Oe = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && Br(t, e, n), n;
};
const rn = class rn extends wt {
  constructor() {
    super(...arguments), this.value = "", this.options = [], this.placeholder = "", this.inputClass = "", this.open = !1, this.active = 0, this.typed = !1, this.place = () => {
      const t = this.renderRoot.querySelector(".list"), e = this.renderRoot.querySelector("input");
      if (!t || !e) return;
      const s = e.getBoundingClientRect();
      t.style.left = t.style.top = "0px";
      const n = t.getBoundingClientRect();
      t.style.left = `${s.left - n.left}px`, t.style.top = `${s.bottom + 4 - n.top}px`, t.style.minWidth = `${s.width}px`;
    };
  }
  get shown() {
    return Rr(this.options, this.value, this.typed);
  }
  emit() {
    this.dispatchEvent(new CustomEvent("change", { detail: { value: this.value } }));
  }
  choose(t) {
    this.value = t, this.open = !1, this.typed = !1, this.emit();
  }
  show() {
    this.typed = !1;
    const t = this.shown.indexOf(this.value.trim());
    this.active = Math.max(0, t), this.open = !0;
  }
  onInput(t) {
    this.value = t.target.value, this.typed = !0, this.open = !0, this.active = 0, this.emit();
  }
  onKey(t) {
    const e = this.shown;
    if (t.key === "ArrowDown" || t.key === "ArrowUp") {
      if (t.preventDefault(), !this.open) return this.show();
      this.active = Math.max(0, Math.min(e.length - 1, this.active + (t.key === "ArrowDown" ? 1 : -1)));
    } else t.key === "Enter" && this.open && e[this.active] !== void 0 ? (t.preventDefault(), t.stopPropagation(), this.choose(e[this.active])) : t.key === "Escape" && this.open && (t.stopPropagation(), this.open = !1);
  }
  updated() {
    this.open && this.place();
  }
  connectedCallback() {
    super.connectedCallback(), window.addEventListener("scroll", this.place, !0);
  }
  disconnectedCallback() {
    window.removeEventListener("scroll", this.place, !0), super.disconnectedCallback();
  }
  /** Option text with the query part in bold. */
  label(t) {
    const e = this.typed ? this.value.trim() : "", s = e ? t.toLocaleLowerCase().indexOf(e.toLocaleLowerCase()) : -1;
    return s < 0 ? t : $`${t.slice(0, s)}<b>${t.slice(s, s + e.length)}</b>${t.slice(s + e.length)}`;
  }
  render() {
    const t = this.open ? this.shown : [];
    return $`
      <div class="field">
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" spellcheck="false"
          class=${this.inputClass} .value=${this.value} placeholder=${this.placeholder}
          @focus=${() => this.show()} @click=${() => !this.open && this.show()}
          @blur=${() => setTimeout(() => this.open = !1, 150)}
          @input=${this.onInput} @keydown=${this.onKey} />
        <button class="caret" type="button" tabindex="-1" title=${h("Show suggestions")}
          @pointerdown=${(e) => e.preventDefault()}
          @click=${() => {
      var e;
      this.open ? this.open = !1 : ((e = this.renderRoot.querySelector("input")) == null || e.focus(), this.show());
    }}>▼</button>
      </div>
      ${this.open ? $`<div class="list" role="listbox" @pointerdown=${(e) => e.preventDefault()}>
            ${t.length ? t.map(
      (e, s) => $`<div class="opt ${s === this.active ? "active" : ""} ${e === this.value.trim() ? "cur" : ""}" role="option"
                    @click=${() => this.choose(e)}>${this.label(e)}</div>`
    ) : $`<div class="empty">${this.options.length ? h("No match – the text is used as typed") : h("No suggestions")}</div>`}
          </div>` : ""}`;
  }
};
rn.styles = Wt`
    :host { display: block; position: relative; }
    .field { position: relative; }
    input { box-sizing: border-box; width: 100%; height: 34px; padding: 0 30px 0 10px; border-radius: 8px;
      border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
      font: 13.5px var(--yaac-font, system-ui, sans-serif); outline: none; }
    input:focus { border-color: var(--yaac-accent); }
    input.bad { border-color: var(--yaac-error); }
    .caret { position: absolute; right: 4px; top: 4px; width: 26px; height: 26px; border: 0; border-radius: 6px;
      background: transparent; color: var(--yaac-muted); cursor: pointer; font-size: 11px; }
    .caret:hover { background: var(--yaac-surface-hover); color: var(--yaac-text); }
    .list { position: fixed; left: 0; top: 0; z-index: 20; width: max-content; max-height: 260px; overflow: auto; padding: 4px;
      border-radius: 10px; background: var(--yaac-surface); box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); }
    .opt { padding: 7px 10px; border-radius: 7px; cursor: pointer; font-size: 13px; white-space: nowrap; }
    .opt.active, .opt:hover { background: var(--yaac-surface-hover); }
    .opt.cur { color: var(--yaac-accent); font-weight: 600; }
    .opt b { font-weight: 700; }
    .empty { padding: 8px 10px; font-size: 12.5px; color: var(--yaac-muted); }
  `;
let It = rn;
Oe([
  F()
], It.prototype, "value");
Oe([
  F({ attribute: !1 })
], It.prototype, "options");
Oe([
  F()
], It.prototype, "placeholder");
Oe([
  F()
], It.prototype, "inputClass");
Oe([
  z()
], It.prototype, "open");
Oe([
  z()
], It.prototype, "active");
customElements.define("yaac-combo", It);
function os(o, t) {
  if (o.x0 === o.x1) return null;
  let e = o.y0 + (t - o.x0) * (o.y1 - o.y0) / (o.x1 - o.x0);
  return o.clamp && (e = Math.min(Math.max(e, Math.min(o.y0, o.y1)), Math.max(o.y0, o.y1))), e;
}
function Ir(o, t) {
  let e = Math.min(o.x0, o.x1), s = Math.max(o.x0, o.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), s = Math.max(s, t));
  const n = s - e || Math.abs(e) || 1, i = e - n * 0.25, a = s + n * 0.25, r = [i, a, o.x0, o.x1].map((p) => os(o, p)).filter((p) => p !== null);
  let l = Math.min(...r, o.y0, o.y1), c = Math.max(...r, o.y0, o.y1);
  const d = c - l || Math.abs(l) || 1;
  return l -= d * 0.1, c += d * 0.1, { xmin: i, xmax: a, ymin: l, ymax: c };
}
function Wn(o, t, e = 5) {
  const s = (t - o) / e;
  if (!(s > 0) || !Number.isFinite(s)) return [o];
  const n = 10 ** Math.floor(Math.log10(s)), i = [1, 2, 2.5, 5, 10].map((r) => r * n).find((r) => r >= s), a = [];
  for (let r = Math.ceil(o / i) * i; r <= t + i * 1e-9; r += i) a.push(Math.round(r / i) * i);
  return a;
}
var zr = Object.defineProperty, sn = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && zr(t, e, n), n;
};
const _t = 460, Ct = 230, vt = 44, Lt = 12, Yt = 10, Qt = 26, ln = class ln extends wt {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return $`<div class="none">${h("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = Ir(t, this.live), s = (m) => vt + (m - e.xmin) / (e.xmax - e.xmin) * (_t - vt - Lt), n = (m) => Yt + (1 - (m - e.ymin) / (e.ymax - e.ymin)) * (Ct - Yt - Qt), a = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((m) => `${s(m)},${n(os(t, m))}`).join(" "), r = (m) => ze(m, "REAL"), l = (m, f, y) => {
      const u = y.length * 6.2 + 10, b = Math.min(Math.max(m + 8, vt), _t - Lt - u), v = Math.max(f - 22, Yt);
      return N`<g class="lbl"><rect x=${b} y=${v} width=${u} height="17" rx="5"></rect><text x=${b + 5} y=${v + 12.5}>${y}</text></g>`;
    }, c = this.hoverX, d = c === null ? null : os(t, c), p = this.live === void 0 ? null : os(t, this.live);
    return $`<svg viewBox="0 0 ${_t} ${Ct}"
      @pointermove=${(m) => {
      const f = m.currentTarget.getBoundingClientRect(), y = (m.clientX - f.left) / f.width * _t;
      this.hoverX = y < vt || y > _t - Lt ? null : e.xmin + (y - vt) / (_t - vt - Lt) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${Wn(e.xmin, e.xmax, 6).map((m) => N`<line class="grid" x1=${s(m)} x2=${s(m)} y1=${Yt} y2=${Ct - Qt}></line>
        <text class="tick" x=${s(m)} y=${Ct - Qt + 14} text-anchor="middle">${r(m)}</text>`)}
      ${Wn(e.ymin, e.ymax, 5).map((m) => N`<line class="grid" x1=${vt} x2=${_t - Lt} y1=${n(m)} y2=${n(m)}></line>
        <text class="tick" x=${vt - 5} y=${n(m) + 3.5} text-anchor="end">${r(m)}</text>`)}
      <line class="axis" x1=${vt} x2=${_t - Lt} y1=${Ct - Qt} y2=${Ct - Qt}></line>
      <line class="axis" x1=${vt} x2=${vt} y1=${Yt} y2=${Ct - Qt}></line>
      <text class="tick" x=${_t - Lt} y=${Ct - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${Yt + 8}>OUT</text>
      <polyline class="curve" points=${a}></polyline>
      <circle class="pt" cx=${s(t.x0)} cy=${n(t.y0)} r="4"></circle>
      <circle class="pt" cx=${s(t.x1)} cy=${n(t.y1)} r="4"></circle>
      ${p !== null && this.live !== void 0 ? N`<circle class="live" cx=${s(this.live)} cy=${n(p)} r="5.5"><title>${h("current")}</title></circle>
            ${c === null ? l(s(this.live), n(p), `IN ${r(this.live)} → ${r(p)}`) : ""}` : ""}
      ${c !== null && d !== null ? N`<line class="cross" x1=${s(c)} x2=${s(c)} y1=${Yt} y2=${Ct - Qt}></line>
            <line class="cross" x1=${vt} x2=${_t - Lt} y1=${n(d)} y2=${n(d)}></line>
            <circle class="hit" cx=${s(c)} cy=${n(d)} r="3.5"></circle>
            ${l(s(c), n(d), `${r(c)} → ${r(d)}`)}` : ""}
    </svg>`;
  }
};
ln.styles = Wt`
    :host { display: block; }
    svg { width: 100%; height: auto; display: block; border-radius: 10px; background: var(--yaac-surface-2); cursor: crosshair; touch-action: none; }
    .grid { stroke: var(--yaac-border); stroke-width: 1; }
    .axis { stroke: var(--yaac-muted); stroke-width: 1.2; }
    .tick { fill: var(--yaac-muted); font: 10px var(--yaac-font, system-ui, sans-serif); }
    .curve { fill: none; stroke: var(--yaac-real); stroke-width: 2.4; stroke-linejoin: round; }
    .pt { fill: var(--yaac-surface); stroke: var(--yaac-real); stroke-width: 2; }
    .cross { stroke: var(--yaac-accent); stroke-width: 1; stroke-dasharray: 4 3; }
    .hit { fill: var(--yaac-accent); }
    .live { fill: var(--yaac-ok); stroke: #fff; stroke-width: 1.5; }
    .lbl rect { fill: var(--yaac-surface); stroke: var(--yaac-border); }
    .lbl text { fill: var(--yaac-text); font: 600 11px var(--yaac-font, system-ui, sans-serif); }
    .none { padding: 12px; color: var(--yaac-error); font-size: 12px; }
  `;
let we = ln;
sn([
  F({ attribute: !1 })
], we.prototype, "cfg");
sn([
  F({ attribute: !1 })
], we.prototype, "live");
sn([
  z()
], we.prototype, "hoverX");
customElements.define("yaac-scale-chart", we);
function Lr(o) {
  return o.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, s = ""] = t.split("=", 2), n = e.trim().split(/\s+/), i = n.pop() ?? "";
    return { days: n.join(" "), time: i, value: s.trim() };
  });
}
function js(o) {
  return o.filter((t) => t.time.trim()).map((t) => ({ ...t, key: Dr(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function Dr(o) {
  const [t, e = "0"] = o.split(":"), s = Number(t) * 60 + Number(e);
  return Number.isFinite(s) ? s : 9999;
}
var Hr = Object.defineProperty, ut = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && Hr(t, e, n), n;
};
const cn = class cn extends ce {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.liveInputs = {}, this.typeActions = !1, this.raw = {}, this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !(t.composedPath()[0] instanceof HTMLTextAreaElement)) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = Ka(this.entry, this.block.params);
    const t = this.block.params, e = {};
    for (const s of this.fields) {
      const n = Object.prototype.hasOwnProperty.call(t, s.key), i = n ? t[s.key] : s.default;
      s.kind === "bool" ? e[s.key] = !!i : s.kind === "optional" ? e[s.key] = i == null ? "" : s.type === "BOOL" ? String(!!i) : Ue(i) : s.kind === "number" ? e[s.key] = n ? Ue(i) : "" : e[s.key] = String(i ?? "");
    }
    this.raw = e, this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1, this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  parsed() {
    return this.fields.map((t) => ({ f: t, r: Un(t, this.raw[t.key]) }));
  }
  apply() {
    var a, r;
    const t = this.parsed();
    if (t.some(({ r: l }) => !l.ok) || this.idProblem()) return;
    const e = oe in this.block.params ? { [oe]: this.block.params[oe] } : {};
    for (const { f: l, r: c } of t)
      l.input && this.wired.has(l.key) ? l.key in this.block.params && (e[l.key] = this.block.params[l.key]) : c.ok && c.value !== void 0 && (e[l.key] = c.value);
    const s = {};
    for (const [l, c] of Object.entries(this.expose)) {
      const d = {};
      (a = c.name) != null && a.trim() && (d.name = c.name.trim()), (r = c.unit) != null && r.trim() && (d.unit = c.unit.trim()), s[l] = d;
    }
    const n = {};
    for (const [l, c] of Object.entries(this.hand)) (c.on || c.ha) && (n[l] = { on: c.on, value: c.value, ha: !!c.ha });
    const i = { id: this.blockId.trim(), params: e, comment: this.comment.trim(), expose: s, hand: n };
    this.entry.retain && (i.retain = this.retain), this.dispatchEvent(new CustomEvent("apply", { detail: i }));
  }
  idProblem() {
    const t = this.blockId.trim();
    return t === this.block.id || !this.idError ? null : this.idError(t);
  }
  renderId() {
    if (!this.idError) return $`${this.block.id}`;
    const t = this.idProblem();
    return $`<input type="text" class="id ${t ? "bad" : ""}" .value=${this.blockId} size=${Math.max(4, this.blockId.length)}
      spellcheck="false" title=${t ?? h("Block id (click to rename)")} aria-label=${h("Block id (click to rename)")}
      @pointerdown=${(e) => e.stopPropagation()} @input=${(e) => this.blockId = e.target.value} />`;
  }
  close() {
    this.dispatchEvent(new CustomEvent("close"));
  }
  set(t, e) {
    this.raw = { ...this.raw, [t]: e };
  }
  renderInput(t, e) {
    var l;
    const s = this.raw[t.key], n = t.input && this.wired.has(t.key), i = (c) => this.set(t.key, c.target.value), a = (c) => this.set(t.key, c.detail.value);
    if (t.kind === "entity")
      return $`<yaac-entity-picker .value=${String(s)} .states=${this.states} .entityRole=${_r(this.entry, t.key)}
        @change=${(c) => this.set(t.key, c.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return $`<label class="check"><input type="checkbox" .checked=${!!s} ?disabled=${n}
        @change=${(c) => this.set(t.key, c.target.checked)} />${h(s ? "1 (on)" : "0 (off)")}</label>`;
    if (t.kind === "choice")
      return $`<select .value=${String(s)} @change=${i}>
        ${t.meta.options.map((c) => $`<option value=${c} ?selected=${c === String(s)}>${c}</option>`)}</select>`;
    if (t.kind === "optional" && t.type === "BOOL")
      return $`<select .value=${String(s)} @change=${i}>
        <option value="" ?selected=${s === ""}>${h("empty: hold last value")}</option>
        <option value="false" ?selected=${s === "false"}>${h("0 (off)")}</option>
        <option value="true" ?selected=${s === "true"}>${h("1 (on)")}</option></select>`;
    if (this.entry.category === "ref" && t.key === "name")
      return $`<yaac-combo placeholder=${h("e.g. setpoint_living")} .value=${String(s)} .options=${this.refNames} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && ((l = t.meta.suggest) != null && l.length))
      return $`<yaac-combo .value=${String(s)} .options=${t.meta.suggest} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const c = Lr(String(s)), d = (m, f, y) => this.set(t.key, js(c.map((u, b) => b === m ? { ...u, [f]: y } : u))), p = (m, f, y, u) => $`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${u}" placeholder=${y} .value=${c[m][f]} @change=${(b) => d(m, f, b.target.value)} />`;
      return $`<div class="program">
        ${c.map(
        (m, f) => $`<div class="prow">
            ${p(f, "days", h("daily"), "7em")} ${p(f, "time", "06:00", "4.5em")} = ${p(f, "value", "0", "4em")}
            <button type="button" title=${h("Delete row")} @click=${() => this.set(t.key, js(c.filter((y, u) => u !== f)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, js([...c, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${h("Switch point")}</button>
        ${e ? $`<input type="text" class="bad" .value=${String(s)} @input=${i} />` : U}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const c = String(this.raw.entity_id ?? "");
      return $`<yaac-combo .value=${String(s)} placeholder=${h("empty = state")} .options=${Pr(this.states, c)} @change=${a}></yaac-combo>`;
    }
    const r = t.kind === "optional" ? h("empty: hold last value") : t.kind === "number" ? h("Default {value}", { value: Ue(t.default) }) : "";
    return $`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(s)} placeholder=${n ? h("wired") : r} ?disabled=${n} @input=${i} />`;
  }
  renderField(t, e) {
    const s = t.meta.unit ? $` <span class="unit">[${t.meta.unit}]</span>` : U;
    return $`<div class="row">
      <label title=${t.key}>${kt(this.entry, t.key)}${s}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? $`<div class="err">${e}</div>` : U}
        ${t.desc ? $`<div class="help">${t.desc}${t.input && this.wired.has(t.key) ? ` · ${h("wired")}` : ""}</div>` : U}
      </div>
    </div>`;
  }
  setExpose(t, e) {
    const s = { ...this.expose };
    e ? s[t] = e : delete s[t], this.expose = s;
  }
  /** Outputs published as HA sensors: checkbox, optional name and unit (unit only for numbers). */
  renderExpose() {
    const t = Object.entries(this.entry.outputs);
    if (!t.length || this.entry.type.startsWith("OUT_")) return U;
    const e = (s, n, i) => {
      var a;
      return $`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((a = this.expose[s]) == null ? void 0 : a[n]) ?? ""} placeholder=${i}
      @input=${(r) => this.setExpose(s, { ...this.expose[s], [n]: r.target.value })} />`;
    };
    return $`<h3>${h("Expose as HA sensor")}</h3>
      ${t.map(([s, n]) => {
      const i = s in this.expose;
      return $`<div class="row">
          <label class="check"><input type="checkbox" .checked=${i}
            @change=${(a) => this.setExpose(s, a.target.checked ? {} : null)} />${kt(this.entry, s)}</label>
          <div>
            ${i ? $`${e(s, "name", h("Name (empty = plan, block, output)"))}
                  ${n === "BOOL" ? U : e(s, "unit", h("Unit, e.g. °C"))}
                  <div class="help">${n === "BOOL" ? "binary_sensor" : "sensor"}, ${h("entity ID follows the name")}</div>` : $`<div class="help">${n}</div>`}
          </div>
        </div>`;
    })}`;
  }
  setHand(t, e) {
    const s = this.entry.outputs[t], n = this.hand[t] ?? { on: !1, value: s === "BOOL" ? !1 : 0, ha: !1 };
    this.hand = { ...this.hand, [t]: { ...n, ...e } };
  }
  /** Keep the state (timer, latch, ramp ...) across a Home Assistant restart; only blocks with a state. */
  renderRetain() {
    return this.entry.retain ? $`<h3>${h("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(t) => this.retain = t.target.checked} />${h("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? h("Continues where it stopped (time while HA is off does not count)") : h("Starts from scratch after a restart")}</div>` : U;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs);
    return t.length ? $`<h3>${h("Manual mode")}</h3>
      ${t.map(([e, s]) => {
      const n = this.hand[e], i = s === "BOOL" ? $`<label class="check"><input type="checkbox" .checked=${!!(n != null && n.value)}
                @change=${(a) => this.setHand(e, { value: a.target.checked })} />${h("Manual value 1")}</label>` : $`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(n == null ? void 0 : n.value) === null || (n == null ? void 0 : n.value) === void 0 ? "" : String(n.value)} placeholder=${h("Manual value")}
                @input=${(a) => {
        const r = parseFloat(a.target.value);
        this.setHand(e, { value: Number.isFinite(r) ? r : 0 });
      }} />`;
      return $`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(n != null && n.on)}
            @change=${(a) => this.setHand(e, { on: a.target.checked })} />${kt(this.entry, e)}</label>
          <div>
            ${i}
            <label class="check"><input type="checkbox" .checked=${!!(n != null && n.ha)}
              @change=${(a) => this.setHand(e, { ha: a.target.checked })} />${h("Controllable in HA")}</label>
            <div class="help">${n != null && n.on ? h("Output is at the manual value") : h("Automatic")}${n != null && n.ha ? ` · ${h("switch “… Manual” + {kind} “… Manual value”", { kind: s === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : U;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const s = this.liveInputs[e];
      if (this.wired.has(e) && typeof s == "number") return s;
      const n = this.fields.find((r) => r.key === e), i = n ? Un(n, this.raw[e]) : null, a = i != null && i.ok && typeof i.value == "number" ? i.value : Number((n == null ? void 0 : n.default) ?? 0);
      return Number.isFinite(a) ? a : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return $`<h3>${h("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">${h("Hover over the chart: IN → OUT.")} ${typeof t == "number" ? h("Green dot: current value.") : ""}</div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? Ar(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), s = new Map(e.map(({ f: l, r: c }) => [l.key, c.ok ? void 0 : c.error])), n = this.fields.filter((l) => !l.input), i = this.fields.filter((l) => l.input), a = this.idProblem(), r = !!a || e.some(({ f: l, r: c }) => !c.ok && !(l.input && this.wired.has(l.key)));
    return $`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${h("Properties {id}", { id: this.block.id })} @pointerdown=${(l) => l.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${t.desc ? $`<p class="desc">${t.desc}</p>` : U}
          ${a ? $`<p class="err">${a}</p>` : U}
          ${this.blockId.trim() !== this.block.id && !a && Object.keys(this.block.expose ?? {}).length ? $`<p class="warn">${h("Exposed outputs of this block become new HA entities after renaming.")}</p>` : U}
          ${this.warning() ? $`<p class="warn">${this.warning()}</p>` : U}
          ${n.length ? $`<h3>${h("Parameters")}</h3>${n.map((l) => this.renderField(l, s.get(l.key)))}` : U}
          ${i.length ? $`<h3>${h("Constants at inputs")}</h3>${i.map((l) => this.renderField(l, s.get(l.key)))}` : U}
          ${t.type === "SCALE" ? this.renderScale() : U}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${t.type === "NOTE" ? h("Text") : t.type === "FRAME" ? h("Title") : h("Comment")}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2}
            placeholder=${t.type === "NOTE" ? h("Text of the note") : t.type === "FRAME" ? h("e.g. Outdoor temperature") : h("Shown below the block")} .value=${this.comment}
            @input=${(l) => this.comment = l.target.value}></textarea>
        </div>
        <footer>
          ${this.typeActions && t.type === "FRAME" ? $`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${h("Save as block type…")}</button>` : U}
          ${this.typeActions && Vt(t.type) ? $`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${h("Edit block type")}</button>` : U}
          <button @click=${() => this.close()}>${h("Cancel")}</button>
          <button class="primary" ?disabled=${r} @click=${() => this.apply()}>${h("Apply")}</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector(".card")) == null || t.focus();
  }
};
cn.styles = $s;
let ct = cn;
ut([
  F({ attribute: !1 })
], ct.prototype, "block");
ut([
  F({ attribute: !1 })
], ct.prototype, "entry");
ut([
  F({ attribute: !1 })
], ct.prototype, "wired");
ut([
  F({ attribute: !1 })
], ct.prototype, "refNames");
ut([
  F({ attribute: !1 })
], ct.prototype, "states");
ut([
  F({ attribute: !1 })
], ct.prototype, "idError");
ut([
  F({ attribute: !1 })
], ct.prototype, "liveInputs");
ut([
  F({ type: Boolean })
], ct.prototype, "typeActions");
ut([
  z()
], ct.prototype, "raw");
ut([
  z()
], ct.prototype, "comment");
ut([
  z()
], ct.prototype, "blockId");
ut([
  z()
], ct.prototype, "expose");
ut([
  z()
], ct.prototype, "hand");
ut([
  z()
], ct.prototype, "retain");
customElements.define("yaac-block-dialog", ct);
var jr = Object.defineProperty, Jt = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && jr(t, e, n), n;
};
const dn = class dn extends ce {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.groups = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : t.key === "Enter" && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: tn(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(qn(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = qn(this.values), e = (s) => (n) => s(n.target.value);
    return $`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${h("Plan settings")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${h("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${h("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((s) => this.name = s)} />
            ${t.name ? $`<div class="err">${t.name}</div>` : U}</div></div>
          <div class="row"><label>${h("Group")}</label><div>
            <yaac-combo placeholder=${h(Nt)} .value=${this.group} .options=${this.groups}
              @change=${(s) => this.group = s.detail.value}></yaac-combo></div></div>
          <div class="row"><label>${h("Mode")}</label><div>
            <select .value=${this.mode} @change=${e((s) => this.mode = s)}>
              <option value="event" ?selected=${this.mode === "event"}>${h("Event")}</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>${h("Cycle")}</option>
            </select>
            <div class="help">${this.mode === "event" ? h("Evaluates only when an input changes or a timer block wakes up.") : h("Evaluates the whole plan at a fixed interval.")}</div></div></div>
          ${this.mode === "cycle" ? $`<div class="row"><label>${h("Cycle time")} <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((s) => this.cycle = s)} />
                ${t.cycle_ms ? $`<div class="err">${t.cycle_ms}</div>` : U}</div></div>` : U}
          <div class="row"><label>${h("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(s) => this.enabled = s.target.checked} />${h("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? h("Takes effect on the next save.") : h("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
        </div>
        <footer>
          <button @click=${() => this.dispatchEvent(new CustomEvent("close"))}>${h("Cancel")}</button>
          <button class="primary" ?disabled=${Object.keys(t).length > 0} @click=${() => this.apply()}>${h("Apply")}</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector("input")) == null || t.focus();
  }
};
dn.styles = $s;
let Et = dn;
Jt([
  F({ attribute: !1 })
], Et.prototype, "plan");
Jt([
  F({ type: Boolean })
], Et.prototype, "saved");
Jt([
  z()
], Et.prototype, "name");
Jt([
  z()
], Et.prototype, "mode");
Jt([
  z()
], Et.prototype, "cycle");
Jt([
  z()
], Et.prototype, "enabled");
Jt([
  z()
], Et.prototype, "group");
Jt([
  F({ attribute: !1 })
], Et.prototype, "groups");
customElements.define("yaac-plan-dialog", Et);
var Ur = Object.defineProperty, Ze = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && Ur(t, e, n), n;
};
const hn = class hn extends ce {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(Be)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((s) => this.picked.has(Be(s))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const s = new Set(this.picked);
    e ? s.add(Be(t)) : s.delete(Be(t)), this.picked = s;
  }
  where(t) {
    const e = t.sheet_name || t.sheet;
    return t.plan_id === this.planId ? `${e} · ${t.block_id}` : `${t.plan_name} / ${e} · ${t.block_id}`;
  }
  render() {
    return $`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${h("Rename reference")} @pointerdown=${(t) => t.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${h("Rename reference")}</h2>
          <div class="sub">${this.from} → ${this.to}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="help">${h("These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):")}</div>
          ${this.links.map(
      (t) => $`<label class="check"><input type="checkbox" .checked=${this.picked.has(Be(t))}
              @change=${(e) => this.toggle(t, e.target.checked)} />${this.where(t)}</label>`
    )}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${h("Cancel")}</button>
          <button @click=${() => this.apply(!1)}>${h("Only this block")}</button>
          <button class="primary" ?disabled=${!this.picked.size} @click=${() => this.apply(!0)}>${h("Rename selected")}</button>
        </footer>
      </div>`;
  }
};
hn.styles = $s;
let Kt = hn;
Ze([
  F()
], Kt.prototype, "from");
Ze([
  F()
], Kt.prototype, "to");
Ze([
  F()
], Kt.prototype, "planId");
Ze([
  F({ attribute: !1 })
], Kt.prototype, "links");
Ze([
  z()
], Kt.prototype, "picked");
const Be = (o) => `${o.plan_id}/${o.block_id}`;
customElements.define("yaac-ref-rename-dialog", Kt);
function ks(o, t) {
  const e = o.filter((n) => n.type === et).map((n) => ({ id: n.id, r: Rt(n, t.get(n.type)) })).sort((n, i) => n.r.w * n.r.h - i.r.w * i.r.h), s = /* @__PURE__ */ new Map();
  for (const n of o) {
    const i = Rt(n, t.get(n.type)), a = e.find((r) => r.id !== n.id && Qs(r.r, i));
    a && s.set(n.id, a.id);
  }
  return s;
}
function $e(o, t, e) {
  const s = [...e].map((i) => o.find((a) => a.id === i && a.type === et)).filter((i) => !!i).map((i) => ({ id: i.id, r: Rt(i, t.get(i.type)) })), n = /* @__PURE__ */ new Set();
  for (const i of o) {
    const a = Rt(i, t.get(i.type));
    s.some((r) => r.id !== i.id && Qs(r.r, a)) && n.add(i.id);
  }
  return n;
}
const Le = (o) => o.type === et && o.params.collapsed === !0;
function io(o, t, e, s) {
  return {
    type: `${et}:${o.id}`,
    category: "area",
    symbol: "",
    color: qr,
    doc: "",
    title: "",
    desc: "",
    port_desc: {},
    inputs: Object.fromEntries(t.map((n) => [n.name, n.type])),
    outputs: Object.fromEntries(e.map((n) => [n.name, n.type])),
    params: {},
    input_defaults: {},
    meta: {},
    box: s
  };
}
const qr = "#78909c", Gn = (o) => (o.comment ?? "").split(/\r?\n/)[0].trim();
function Jn(o, t, e, s) {
  return t.filter((n) => s.test(n.type) && e.get(n.id) === o.id).sort((n, i) => n.y - i.y || n.x - i.x);
}
const ve = (o, t, e) => `${o}|${t}|${e}`;
function Fr(o, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, s = o.filter(Le);
  if (!s.length) return e;
  e.hidden = $e(o, t, s.map((i) => i.id));
  const n = ks(o, t);
  for (const i of s) {
    if (e.hidden.has(i.id)) continue;
    const a = Jn(i, o, n, qt), r = Jn(i, o, n, Ft), l = (g) => String(g.params.name ?? "") || g.id, c = (g) => Math.max(0, ...g.map((x) => l(x).length)), d = Je(i.params), p = Math.max(d.w, qs + 40, Z((c(a) + c(r)) * 7 + 40, A), Z(Gn(i).length * 7 + 50, A)), m = Mt + Math.max(a.length, r.length, 1) * yt, f = (g) => Mt + g * yt + yt / 2, y = [
      ...a.map((g, x) => ({ name: g.id, dir: "in", x: 0, y: f(x) })),
      ...r.map((g, x) => ({ name: g.id, dir: "out", x: p, y: f(x) }))
    ], u = Object.fromEntries([...a, ...r].map((g) => [g.id, l(g)])), b = (g) => {
      var x;
      return ((x = t.get(g.type)) == null ? void 0 : x.inputs.IN) ?? "REAL";
    }, v = io(
      i,
      a.map((g) => ({ name: g.id, type: b(g) })),
      r.map((g) => ({ name: g.id, type: b(g) })),
      { w: p, h: m, ports: y, labels: u, collapsed: !0, area: d }
    );
    v.symbol = Gn(i), e.stand.set(i.id, { block: { id: i.id, type: v.type, x: i.x, y: i.y, params: {} }, entry: v });
    for (const g of a)
      e.shown.set(ve(g.id, "IN", "in"), { id: i.id, port: g.id }), e.real.set(ve(i.id, g.id, "in"), { id: g.id, port: "IN" });
    for (const g of r)
      e.shown.set(ve(g.id, "OUT", "out"), { id: i.id, port: g.id }), e.real.set(ve(i.id, g.id, "out"), { id: g.id, port: "OUT" });
  }
  return e;
}
function Vr(o, t, e, s) {
  const n = (l, c) => e.filter((d) => l.test(d.type)).flatMap((d) => {
    const p = rt(d, s.get(d.type)).find((m) => m.dir === c);
    return p ? [{ name: d.id, dir: c, x: c === "in" ? 0 : t.width, y: p.y - o.y, type: s.get(d.type).inputs.IN }] : [];
  }).sort((d, p) => d.y - p.y), i = n(qt, "in"), a = n(Ft, "out"), r = io(o, i, a, {
    w: t.width,
    h: t.height,
    ports: [...i, ...a].map(({ name: l, dir: c, x: d, y: p }) => ({ name: l, dir: c, x: d, y: p }))
  });
  return { block: { id: o.id, type: r.type, x: o.x, y: o.y, params: {} }, entry: r };
}
const Kr = /^(IN_|OUT_|REF_)|^FORECAST$/, oo = /^[A-Za-z0-9_]+$/, Xn = 2 * A, ao = (o) => qt.test(o.type) || Ft.test(o.type), Ws = (o, t) => o.y - t.y || o.x - t.x;
function Zn(o, t) {
  const e = o.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", s = new Set(t);
  if (!s.has(e)) return e;
  let n = 2;
  for (; s.has(`${e}_${n}`); ) n++;
  return `${e}_${n}`;
}
function ro(o, t, e, s) {
  const n = [];
  for (const i of o)
    Kr.test(i.type) ? n.push(h("{id}: blocks with entities or references cannot be inside a block type – wire them to its connections", { id: i.id })) : !s.has(i.id) && Object.keys(i.expose ?? {}).length ? n.push(h("{id}: outputs inside a block type cannot be sensors", { id: i.id })) : !s.has(i.id) && Object.keys(i.hand ?? {}).length && n.push(h("{id}: no hand values inside a block type", { id: i.id }));
  !t.length && !e.length && n.push(h("A block type needs at least one area input or output"));
  for (const i of [t, e]) {
    const a = i.map((l) => String(l.params.name ?? "").trim());
    a.some((l) => !l) && n.push(h("Every area connection needs a name"));
    const r = [...new Set(a.filter((l, c) => l && a.indexOf(l) !== c))];
    r.length && n.push(h("Connection names used twice: {names}", { names: r.join(", ") }));
  }
  return n;
}
function Yn(o, t, e) {
  const s = structuredClone(o);
  return delete s.sheet, delete s.expose, delete s.hand, s.x += t, s.y += e, s;
}
function Wr(o, t, e) {
  const s = structuredClone(o);
  return s.x != null && (s.x += t), s.xa != null && (s.xa += t), s.xb != null && (s.xb += t), s.y != null && (s.y += e), s;
}
function Qn(o, t, e) {
  var g;
  const s = o.block(t);
  if ((s == null ? void 0 : s.type) !== et) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [h("Not an area")] };
  const n = o.plan.blocks, i = $e(n, o.catalog, [t]), a = ks(n, o.catalog), r = n.filter((x) => a.get(x.id) === t && ao(x)), l = r.filter((x) => qt.test(x.type)).sort(Ws), c = r.filter((x) => Ft.test(x.type)).sort(Ws), d = new Set(r.map((x) => x.id)), p = n.filter((x) => i.has(x.id)), m = ro(p, l, c, d), f = new Set(l.map((x) => x.id)), y = new Set(c.map((x) => x.id));
  for (const x of o.plan.wires) {
    const M = i.has(x.from[0]), E = i.has(x.to[0]);
    M !== E && (E && !(f.has(x.to[0]) && x.to[1] === "IN") && m.push(h("Wire {from} → {to} enters the area outside its connections", { from: x.from.join("."), to: x.to.join(".") })), M && !(y.has(x.from[0]) && x.from[1] === "OUT") && m.push(h("Wire {from} → {to} leaves the area outside its connections", { from: x.from.join("."), to: x.to.join(".") })));
  }
  e.name.trim() || m.push(h("Name missing")), oo.test(e.id) || m.push(h("Id: only letters, digits and _"));
  const u = Xn - Math.round(s.x / A) * A, b = Xn - Math.round(s.y / A) * A;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((g = e.desc) == null ? void 0 : g.trim()) ?? "",
    rev: 0,
    inputs: l.map((x) => x.id),
    outputs: c.map((x) => x.id),
    blocks: [Yn(s, u, b), ...p.map((x) => Yn(x, u, b))],
    wires: o.plan.wires.filter((x) => i.has(x.from[0]) && i.has(x.to[0])).map((x) => Wr(x, u, b))
  }, problems: m };
}
function Gr(o, t, e) {
  var f, y, u, b;
  const s = o.block(t), n = $e(o.plan.blocks, o.catalog, [t]), i = /* @__PURE__ */ new Set([t, ...n]), a = o.newId(fs(e.id)), r = { id: a, type: fs(e.id), x: s.x, y: s.y, params: {} }, l = [];
  for (const v of e.inputs) (y = (f = o.block(v)) == null ? void 0 : f.neg) != null && y.includes("IN") && l.push(v);
  l.length && (r.neg = l);
  for (const v of e.outputs) {
    const g = o.block(v);
    (u = g == null ? void 0 : g.expose) != null && u.OUT && ((r.expose ?? (r.expose = {}))[v] = structuredClone(g.expose.OUT)), (b = g == null ? void 0 : g.hand) != null && b.OUT && ((r.hand ?? (r.hand = {}))[v] = structuredClone(g.hand.OUT));
  }
  s.sheet && (r.sheet = s.sheet);
  const c = new Set(e.inputs), d = new Set(e.outputs), p = [];
  for (const v of o.plan.wires) {
    const g = i.has(v.from[0]), x = i.has(v.to[0]);
    g !== x && (x && c.has(v.to[0]) && p.push({ from: v.from, to: [a, v.to[0]], ...v.delay ? { delay: !0 } : {} }), g && d.has(v.from[0]) && p.push({ from: [a, v.from[0]], to: v.to, ...v.delay ? { delay: !0 } : {} }));
  }
  const m = o.plan.blocks.filter((v) => i.has(v.id)).map((v) => v.id);
  return { cmd: new ye([new Gi(m), new ms([r], p)], h("Replace area with block")), id: a };
}
const Jr = (o) => `${Ae}${o}`;
function Xr(o) {
  const t = Ei(Jr(o.id), o.name);
  return t.rev = o.rev, t.blocks = structuredClone(o.blocks), t.wires = structuredClone(o.wires), t;
}
function Zr(o, t, e) {
  const s = o.blocks.map((y) => {
    const u = structuredClone(y);
    return delete u.sheet, u;
  }), n = ks(s, t), i = s.filter((y) => y.type === et && !n.has(y.id)), a = i.length === 1 ? i[0].id : void 0, r = s.filter((y) => ao(y) && (!n.has(y.id) || n.get(y.id) === a)), l = (y, u) => {
    const b = new Set(u.map((g) => g.id)), v = y.filter((g) => b.has(g));
    return [...v, ...u.filter((g) => !v.includes(g.id)).sort(Ws).map((g) => g.id)];
  }, c = r.filter((y) => qt.test(y.type)), d = r.filter((y) => Ft.test(y.type)), p = new Set(r.map((y) => y.id)), m = ro(s, c, d, p);
  s.some((y) => y.type === fs(e.id)) && m.push(h("A block type cannot contain itself"));
  for (const y of s)
    p.has(y.id) && (delete y.expose, delete y.hand);
  return { type: {
    id: e.id,
    name: o.name.trim() || e.name,
    desc: e.desc ?? "",
    rev: e.rev,
    inputs: l(e.inputs, c),
    outputs: l(e.outputs, d),
    blocks: s,
    wires: structuredClone(o.wires)
  }, problems: m };
}
function Yr(o, t) {
  return [
    ...Object.entries(o.plans).map(([s, n]) => `• ${h("Plan")} ${t(s)}: ${n[0] ?? ""}`),
    ...Object.entries(o.types).map(([s, n]) => `• ${h("Block type")} ${s}: ${n[0] ?? ""}`)
  ].join(`
`);
}
var Qr = Object.defineProperty, At = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && Qr(t, e, n), n;
};
const pn = class pn extends ce {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || Zn(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : oo.test(this.newId) ? this.taken.includes(this.newId) ? h("A block type with this id exists") : null : h("Only letters, digits and _");
  }
  errors() {
    const t = { id: this.newId, name: this.name.trim() };
    return this.mode === "area" ? this.problems(t) : t.name ? [] : [h("Name missing")];
  }
  apply() {
    if (this.idError() || this.errors().length) return;
    const t = { id: this.newId, name: this.name.trim(), desc: this.text.trim(), replace: this.replace };
    this.dispatchEvent(new CustomEvent("apply", { detail: t }));
  }
  render() {
    const t = this.idError(), e = this.errors(), s = this.mode === "area", n = h(s ? "Save area as block type" : "Block type settings");
    return $`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${n} @pointerdown=${(i) => i.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${n}</h2>${s ? U : $`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${h("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(i) => {
      this.name = i.target.value, this.idTouched || (this.newId = Zn(this.name, this.taken));
    }} />
            <div class="help">${h("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${s ? $`<div class="row"><label>${h("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(i) => {
      this.newId = i.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? $`<div class="err">${t}</div>` : $`<div class="help">${h("Cannot be changed later.")}</div>`}</div></div>` : U}
          <div class="row"><label>${h("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(i) => this.text = i.target.value}></textarea></div></div>
          ${s ? $`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(i) => this.replace = i.target.checked} />${h("Replace the area with the new block")}</label>
                <div class="help">${h("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? $`<div class="row"><label>${h("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : U}
          ${e.length ? $`<div class="err">${e.map((i) => $`<div>• ${i}</div>`)}</div>` : U}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${h("Cancel")}</button>
          <button class="primary" ?disabled=${!!t || e.length > 0} @click=${() => this.apply()}>${h(s ? "Save" : "Apply")}</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector("input")) == null || t.focus();
  }
};
pn.styles = $s;
let pt = pn;
At([
  F()
], pt.prototype, "mode");
At([
  F()
], pt.prototype, "typeId");
At([
  F()
], pt.prototype, "typeName");
At([
  F()
], pt.prototype, "desc");
At([
  F({ attribute: !1 })
], pt.prototype, "taken");
At([
  F({ attribute: !1 })
], pt.prototype, "problems");
At([
  F({ attribute: !1 })
], pt.prototype, "usedBy");
At([
  z()
], pt.prototype, "name");
At([
  z()
], pt.prototype, "newId");
At([
  z()
], pt.prototype, "text");
At([
  z()
], pt.prototype, "replace");
customElements.define("yaac-type-dialog", pt);
function lo(o, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(o.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(o.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function tl(o) {
  try {
    const t = JSON.parse(o);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? t : null;
  } catch {
    return null;
  }
}
function ti(o, t, e, s) {
  const n = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map(), a = t.blocks.filter((c) => o.catalog.has(c.type)).map((c) => {
    const d = o.newId(c.type, n);
    return n.add(d), i.set(c.id, d), { ...structuredClone(c), id: d, x: c.x + e, y: c.y + s };
  }), r = t.wires.filter((c) => i.has(c.from[0]) && i.has(c.to[0])).map((c) => ({ ...c, from: [i.get(c.from[0]), c.from[1]], to: [i.get(c.to[0]), c.to[1]] })), l = new ms(a, r);
  return l.label = h("Paste"), l;
}
function el(o, t, e, s) {
  const n = lo(o, t), i = Math.min(...n.blocks.map((r) => r.x)), a = Math.min(...n.blocks.map((r) => r.y));
  for (const r of n.blocks)
    r.x -= i, r.y -= a, delete r.sheet, delete r.hand;
  return { id: s, name: e.trim(), blocks: n.blocks, wires: n.wires };
}
function sl(o, t) {
  const e = `snip_${o.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, s = new Set(t);
  let n = e;
  for (let i = 2; s.has(n); i++) n = `${e}_${i}`;
  return n;
}
const ei = 1600, nl = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], il = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), si = /^(OUT_|REF_OUT_|AREA_OUT_)/;
function ol(o, t, e, s) {
  var xt, ft;
  const n = new Map(o.map((k) => [k.id, k])), i = (k) => {
    const P = n.get(k);
    return ht(e.catalog.get(P.type), P.params, P.comment);
  }, a = new Map(o.map((k) => [k.id, Ii(k, i(k.id).w)])), r = (k) => a.get(k).ext, l = (k) => {
    var P;
    return Object.keys(((P = e.catalog.get(n.get(k).type)) == null ? void 0 : P.inputs) ?? {});
  }, c = new Map(o.map((k) => [k.id, []])), d = new Map(o.map((k) => [k.id, []]));
  for (const k of t)
    k.from[0] !== k.to[0] && ((xt = c.get(k.to[0])) == null || xt.push(k), (ft = d.get(k.from[0])) == null || ft.push(k));
  for (const [k, P] of c) {
    const R = l(k);
    P.sort((C, D) => R.indexOf(C.to[1]) - R.indexOf(D.to[1]));
  }
  const p = (k) => !c.get(k).length, m = new Map(o.map((k) => [k.id, []])), f = /* @__PURE__ */ new Map(), y = (k) => {
    f.set(k, 1);
    for (const P of d.get(k)) {
      const R = P.to[0];
      f.get(R) !== 1 && (m.get(k).includes(R) || m.get(k).push(R), f.has(R) || y(R));
    }
    f.set(k, 2);
  }, u = [...o].sort((k, P) => k.y - P.y || k.x - P.x);
  u.forEach((k) => p(k.id) && !f.has(k.id) && y(k.id)), u.forEach((k) => !f.has(k.id) && y(k.id));
  const b = new Map(o.map((k) => [k.id, /* @__PURE__ */ new Set()]));
  for (const [k, P] of m) for (const R of P) b.get(R).add(k);
  const v = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map();
  let x = 0;
  const M = (k, P) => {
    v.set(k, P);
    const R = c.get(k).filter((G) => b.get(k).has(G.from[0])), C = R.filter((G) => !v.has(G.from[0])), D = (G) => !(s.skipControl && il.has(G.to[1])), V = C.find((G) => D(G) && !p(G.from[0])) ?? C.find(D) ?? C.find((G) => !p(G.from[0]));
    V && (g.set(k, V), M(V.from[0], P));
    for (const G of R) v.has(G.from[0]) || M(G.from[0], x++);
  }, E = u.filter((k) => si.test(k.type) || !d.get(k.id).length && !p(k.id));
  for (const k of E) v.has(k.id) || M(k.id, x++);
  for (const k of u) v.has(k.id) || M(k.id, x++);
  const H = [], tt = /* @__PURE__ */ new Set(), w = (k) => {
    tt.add(k), m.get(k).forEach((P) => !tt.has(P) && w(P)), H.push(k);
  };
  u.forEach((k) => !tt.has(k.id) && w(k.id)), H.reverse();
  const _ = (k, P) => Math.ceil((i(k).w + Math.max(s.gap, r(k) + r(P) + 30)) / A) * A, S = (k) => si.test(n.get(k).type) && !p(k), O = (k) => {
    const P = new Map(o.map((C) => [C.id, 0]));
    for (const C of H)
      for (const D of m.get(C)) k.has(`${C}>${D}`) || P.set(D, Math.max(P.get(D), P.get(C) + _(C, D)));
    const R = Math.ceil(Math.max(0, ...o.filter((C) => !S(C.id)).map((C) => P.get(C.id) + i(C.id).w + s.gap)) / A) * A;
    for (const C of o) S(C.id) && P.set(C.id, Math.max(P.get(C.id), R));
    return { x: P, width: Math.max(0, ...o.map((C) => P.get(C.id) + i(C.id).w)) };
  };
  let L = O(/* @__PURE__ */ new Set());
  if (s.wrap && L.width > ei) {
    const k = (C, D) => {
      for (const V of b.get(C)) D.has(V) || (D.add(V), k(V, D));
      return D;
    }, P = /* @__PURE__ */ new Map();
    for (let C = 0; C < x; C++) {
      const D = /* @__PURE__ */ new Set();
      for (const lt of o) v.get(lt.id) === C && k(lt.id, D);
      const V = /* @__PURE__ */ new Set([C, ...[...D].filter((lt) => !p(lt)).map((lt) => v.get(lt))]), G = [];
      for (const [lt, T] of m) for (const B of T) V.has(v.get(lt)) && !V.has(v.get(B)) && G.push(`${lt}>${B}`);
      G.length && P.set([...V].sort().join(","), G);
    }
    const R = /* @__PURE__ */ new Set();
    for (let C = 0; C < 6 && L.width > ei; C++) {
      let D = null;
      for (const V of P.values()) {
        if (V.every((T) => R.has(T))) continue;
        const G = /* @__PURE__ */ new Set([...R, ...V]);
        if (o.some((T) => b.get(T.id).size && [...b.get(T.id)].every((B) => G.has(`${B}>${T.id}`)))) continue;
        const lt = O(G);
        (!D || lt.width < D.c.width) && (D = { links: V, c: lt });
      }
      if (!D || D.c.width > L.width * 0.9) break;
      D.links.forEach((V) => R.add(V)), L = D.c;
    }
  }
  const q = L.x, J = (k, P, R) => {
    var C;
    return ((C = rt({ ...n.get(k), x: 0, y: 0 }, e.catalog.get(n.get(k).type)).find((D) => D.dir === P && D.name === R)) == null ? void 0 : C.y) ?? 0;
  }, K = /* @__PURE__ */ new Map(), it = [];
  let Q = 0;
  for (let k = 0; k < x; k++) {
    const P = H.filter((I) => v.get(I) === k);
    if (!P.length) continue;
    const R = /* @__PURE__ */ new Map();
    for (const I of P) {
      const j = g.get(I);
      R.set(I, j && R.has(j.from[0]) ? R.get(j.from[0]) + J(j.from[0], "out", j.from[1]) - J(I, "in", j.to[1]) : 0);
    }
    for (const I of P) {
      let j = 0;
      for (const at of c.get(I)) {
        const mt = at.from[0];
        if (at === g.get(I) || !R.has(mt) || mt === I) continue;
        const ws = q.get(mt) + i(mt).w, Ye = q.get(I), Ce = P.filter((bt) => bt !== mt && bt !== I && q.get(bt) < Ye && q.get(bt) + i(bt).w > ws);
        if (!Ce.length) continue;
        const Ms = R.get(I) + J(I, "in", at.to[1]), yo = Ce.map((bt) => R.get(bt) - 16), fn = Ce.map((bt) => R.get(bt) + i(bt).h + a.get(bt).h);
        Ms > Math.min(...yo) && Ms < Math.max(...fn) && (j = Math.max(j, Math.max(...fn) + W - Ms));
      }
      if (!j) continue;
      j = Math.ceil(j / A) * A;
      const ot = /* @__PURE__ */ new Set([I]);
      for (const at of P) {
        const mt = g.get(at);
        mt && ot.has(mt.from[0]) && ot.add(at);
      }
      for (const at of ot) R.set(at, R.get(at) + j);
    }
    const C = Math.min(...R.values()), D = P.map((I) => {
      const j = i(I);
      return { id: I, x: q.get(I) - r(I), dy: R.get(I) - C, w: j.w + 2 * r(I), h: j.h + a.get(I).h };
    }), V = (I) => D.some(
      (j) => it.some((ot) => j.x < ot.x + ot.w + 30 && ot.x < j.x + j.w + 30 && I + j.dy < ot.y + ot.h && ot.y < I + j.dy + j.h)
    );
    let G = Q;
    const lt = P.length === 1 && p(P[0]) ? P : [], T = (I, j) => K.get(j).x - (q.get(I) + i(I).w) <= _(I, j), B = lt.flatMap((I) => d.get(I).filter((j) => K.has(j.to[0]) && T(I, j.to[0])).map((j) => ({ id: I, w: j })))[0], X = B && K.get(B.w.to[0]).y + J(B.w.to[0], "in", B.w.to[1]) - J(B.id, "out", B.w.from[1]) - (R.get(B.id) - C);
    if (X !== void 0 && X >= Q && !V(X)) G = X;
    else for (; V(G); ) G += A;
    for (const I of D)
      K.set(I.id, { x: I.x + r(I.id), y: G + I.dy }), it.push({ x: I.x, y: G + I.dy - 16, w: I.w, h: I.h + 16 + s.vgap });
    Q = G;
  }
  return K;
}
function al(o, t, e, s) {
  const n = new Map(o.map((d) => [d.id, { ...d, ...s.get(d.id) ?? {} }])), i = [];
  let a = 0, r = 0, l = 0;
  for (const d of t) {
    const p = n.get(d.from[0]), m = n.get(d.to[0]);
    if (!p || !m) continue;
    const f = rt(p, e.catalog.get(p.type)).find((u) => u.dir === "out" && u.name === d.from[1]), y = rt(m, e.catalog.get(m.type)).find((u) => u.dir === "in" && u.name === d.to[1]);
    !f || !y || (i.push({ x1: f.x, y1: f.y, x2: y.x, y2: y.y }), a += Math.abs(y.x - f.x) + Math.abs(y.y - f.y), Math.abs(y.y - f.y) > 1 && r++, y.x < f.x && l++);
  }
  let c = 0;
  for (let d = 0; d < i.length; d++)
    for (let p = d + 1; p < i.length; p++) {
      const m = i[d], f = i[p];
      Math.min(m.x2, f.x2) - Math.max(m.x1, f.x1) > 0 && (m.y1 - f.y1) * (m.y2 - f.y2) < 0 && c++;
    }
  return c * 1e3 + l * 500 + r * 40 + a / 10;
}
function ni(o, t, e, s = [], n) {
  const i = o.filter((u) => u.type !== re);
  if (i.length < 2) return [];
  const a = new Set(i.map((u) => u.id)), r = new Map(i.map((u) => [u.id, u])), l = t.filter((u) => a.has(u.from[0]) && a.has(u.to[0])), c = (n == null ? void 0 : n.x) ?? Math.min(...o.map((u) => u.x)), d = o.filter((u) => u.type === re).sort((u, b) => u.y - b.y || u.x - b.x), p = /* @__PURE__ */ new Map();
  let m = (n == null ? void 0 : n.y) ?? Math.min(...o.map((u) => u.y));
  for (const u of d)
    p.set(u.id, { x: Z(c, A), y: Z(m, A) }), m += ht(e.catalog.get(u.type), u.params, u.comment).h + 2 * W;
  d.length && (m += 2 * W), m = Math.ceil((m - W) / A) * A + W;
  const f = /* @__PURE__ */ new Set(), y = [];
  for (const u of nl) {
    const b = ol(i, l, e, u), v = new Map([...b].map(([M, E]) => [M, as(r.get(M), E.x + c, E.y + m, e)])), g = co(v);
    if (f.has(g)) continue;
    f.add(g);
    let x;
    y.push({
      name: u.name,
      result: () => {
        if (!x) {
          const M = d.map((H) => ({ ...H, ...p.get(H.id) })), E = fl(v, i, l, e, M);
          for (const [H, tt] of p) v.set(H, tt);
          s.length && cl(v, o, s, e), x = { name: u.name, pos: v, score: al(i, l, e, v), left: E };
        }
        return x;
      }
    });
  }
  return y;
}
function ii(o, t) {
  if (!o.length || !o[0].result().left) return o;
  const e = o.filter((n) => t <= 60 || !n.name.endsWith("compact"));
  let s = e[0];
  for (const n of e)
    if (n.result().left < s.result().left && (s = n), !s.result().left) break;
  return [s, ...o.filter((n) => n !== s)];
}
const co = (o) => [...o].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), se = 2 * A;
function rl(o) {
  return { x: Math.ceil((o.x + se) / A) * A, y: o.y + _i + A };
}
function ll(o, t, e, s) {
  const n = t.flatMap((r) => {
    const l = e.get(r.id);
    if (!l) return [];
    const c = { ...r, ...l }, d = s.catalog.get(r.type);
    return [Rt(c, d), ...Xe(c, d)].filter((p) => !!p);
  });
  if (!n.length) return { width: o.params.width, height: o.params.height };
  const i = Math.max(...n.map((r) => r.x + r.w)) + se, a = Math.max(...n.map((r) => r.y + r.h)) + se;
  return {
    width: Math.max(80, Math.ceil((i - o.x) / A) * A),
    height: Math.max(60, Math.ceil((a - o.y) / A) * A)
  };
}
function cl(o, t, e, s) {
  const n = (l) => {
    const c = s.catalog.get(l.type);
    return [Rt(l, c), ...Xe(l, c)].filter((d) => !!d);
  }, i = t.flatMap((l) => o.has(l.id) ? n({ ...l, ...o.get(l.id) }) : []).map((l) => ({ x: l.x - se, y: l.y - se, w: l.w + 2 * se, h: l.h + 2 * se })), a = e.flatMap(n);
  if (!i.length || !a.length) return;
  const r = (l, c) => !i.some((d) => a.some((p) => Fi({ ...d, x: d.x + l, y: d.y + c }, p)));
  for (let l = 0; l < 400; l++) {
    let c = null;
    for (let d = -l; d <= l; d++)
      for (const [p, m] of [[d, -l], [d, l], [-l, d], [l, d]])
        c && Math.hypot(p, m) >= Math.hypot(...c) || r(p * A, m * A) && (c = [p, m]);
    if (c) {
      for (const d of o.values())
        d.x += c[0] * A, d.y += c[1] * A;
      return;
    }
  }
}
function as(o, t, e, s) {
  const n = rt({ ...o, x: 0, y: 0 }, s.catalog.get(o.type))[0], i = n ? (n.y % A + A) % A : 0;
  return { x: Z(t, A), y: Z(e + i, A) - i };
}
function dl(o, t, e, s, n = []) {
  const i = new Map([...n, ...t].map((p) => [p.id, { ...p, ...o.get(p.id) }])), a = [], r = [];
  for (const p of e) {
    const m = i.get(p.from[0]), f = i.get(p.to[0]), y = m && rt(m, s.catalog.get(m.type)).find((b) => b.dir === "out" && b.name === p.from[1]), u = f && rt(f, s.catalog.get(f.type)).find((b) => b.dir === "in" && b.name === p.to[1]);
    y && u && (a.push({ a: y, b: u, net: `${p.from[0]}.${p.from[1]}` }), r.push([p.from[0], p.to[0]]));
  }
  const l = [...i.values()].flatMap((p) => Hi(p, s.catalog.get(p.type))), c = [...i.values()].map((p) => ({ id: p.id, r: { x: p.x, y: p.y, ...ht(s.catalog.get(p.type), p.params, p.comment) } })), d = [...i.values()].flatMap(
    (p) => Xe(p, s.catalog.get(p.type)).flatMap((m) => m ? [{ id: p.id, r: m }] : [])
  );
  return { routes: Ui(a, void 0, l).routes, nets: a.map((p) => p.net), ends: r, bodies: c, texts: d };
}
function es(o, t, e, s, n = []) {
  const { routes: i, nets: a, ends: r, bodies: l, texts: c } = dl(o, t, e, s, n), d = new Map(l.map((u) => [u.id, u.r])), p = [], m = (u) => {
    const b = i[u.n], [v, g] = r[u.n], x = b[0].y === u.c ? v : b[b.length - 1].y === u.c ? g : void 0;
    return x === void 0 ? void 0 : d.get(x);
  }, f = (u, b, v, g) => {
    if (u.dir === "v") {
      const [H, tt] = [b.x + 0.5, Math.min(u.c, b.x) - 0.5];
      return { axis: "x", at: u.c, from: v ? H : tt, why: g, alt: { axis: "x", at: u.c, from: v ? tt : H, why: g } };
    }
    const x = m(u), M = Math.min(u.c, b.y), E = (H) => {
      const tt = x.x > b.x === H, w = b.x + (tt === H ? 0.5 : -0.5);
      return tt ? [w, 1 / 0] : [-1 / 0, w];
    };
    return v ? !x || x.y > b.y + 0.5 ? { axis: "y", at: u.c, from: b.y + 0.5, why: g } : x.y < b.y - 0.5 ? { axis: "y", at: u.c, from: b.y - 0.5, why: g } : { axis: "y", at: u.c, from: x.y - 0.5, xr: E(!0), why: g } : !x || x.y < M - 0.5 ? { axis: "y", at: u.c, from: M - 0.5, why: g } : x.y > b.y + 0.5 ? { axis: "y", at: u.c, from: b.y + 0.5, why: g } : { axis: "y", at: u.c, from: b.y - 0.5, xr: E(!1), why: g };
  }, y = (u, b) => u.dir === "h" ? u.c > b.y + b.h / 2 : u.c > b.x + b.w / 2;
  for (const u of Sa(i, a, r, l, A)) p.push(f(u, u.r, y(u, u.r), `near ${u.id}`));
  for (const u of Ea(i, c)) {
    const b = d.get(u.id);
    p.push(f(u, b, u.dir === "h" ? u.r.y >= b.y + b.h - 0.5 : y(u, b), `text ${u.id}`));
  }
  p.push(...hl(i, a));
  for (const u of Aa(i)) p.push({ axis: u.dir === "h" ? "y" : "x", at: u.c, from: u.c - 0.5, why: "off raster" });
  if (!p.length)
    for (const u of Oa(i, a)) {
      const b = Math.min(u.corner, u.x) - 0.5;
      p.push({ axis: "x", at: b, from: b, cosmetic: !0, why: "tight" });
    }
  return p;
}
function hl(o, t) {
  const e = (n) => `${n.dir}${n.c}|${n.lo}|${n.hi}`, s = new Set(zn(o, t).map(e));
  return zn(o, t, A).map((n) => {
    const i = n.dir === "v" ? n.c : n.lo;
    return { axis: "x", at: i, from: i, why: "overlap", hard: s.has(e(n)) || void 0 };
  });
}
const pl = 60, ul = 10;
function fl(o, t, e, s, n = []) {
  let i = 3;
  const a = (f) => `${f.axis}|${f.from}|${f.xr ?? ""}`, r = (f) => `${f.why}|${f.axis}`, l = /* @__PURE__ */ new Set(), c = (f) => new Map([...f].map(([y, u]) => [y, { ...u }])), d = /* @__PURE__ */ new Set();
  let p = { n: 1 / 0, pos: c(o), first: "", kind: "" }, m = 0;
  for (let f = 0; f < pl; f++) {
    const y = (E) => [...o.values()].some((H) => H[E.axis] > E.from && (!E.xr || H.x > E.xr[0] && H.x < E.xr[1])), u = es(o, t, e, s, n).filter((E) => !d.has(a(E)) && (y(E) || E.alt && y(E.alt))), b = u.filter((E) => E.axis === "y").sort((E, H) => E.at - H.at), v = u.filter((E) => E.axis === "x").sort((E, H) => E.at - H.at), g = u.filter((E) => E.hard).sort((E, H) => E.at - H.at)[0] ?? b[0] ?? v[0];
    if (!g) return d.size ? es(o, t, e, s, n).length : 0;
    const x = u.length + 1e3 * u.filter((E) => E.hard).length;
    if (g.cosmetic && i-- <= 0) {
      if (p.n >= x) return u.length;
      for (const [E, H] of p.pos) o.set(E, H);
      return es(o, t, e, s, n).length;
    }
    const M = g.alt && l.has(r(g)) ? g.alt : g;
    if (x < p.n)
      p = { n: x, pos: c(o), first: a(g), kind: g.alt && !l.has(r(g)) ? r(g) : "" }, m = 0;
    else if (++m >= ul) {
      for (const [E, H] of p.pos) o.set(E, { ...H });
      p.kind ? l.add(p.kind) : d.add(p.first), p = { n: 1 / 0, pos: c(o), first: "", kind: "" }, m = 0;
      continue;
    }
    for (const E of o.values()) E[M.axis] > M.from && (!M.xr || E.x > M.xr[0] && E.x < M.xr[1]) && (E[M.axis] += A);
  }
  if (p.n < 1 / 0) for (const [f, y] of p.pos) o.set(f, y);
  return es(o, t, e, s, n).length;
}
const ss = ["x", "y", "xa", "xb"];
class ml {
  constructor(t, e = h("Arrange")) {
    this.pos = t, this.label = e, this.prev = /* @__PURE__ */ new Map(), this.prevWires = /* @__PURE__ */ new Map();
  }
  do(t) {
    for (const [e, s] of this.pos) {
      const n = t.block(e);
      n && (this.prev.set(e, { x: n.x, y: n.y }), n.x = s.x, n.y = s.y);
    }
    this.prevWires.clear();
    for (const e of t.plan.wires)
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && ss.some((s) => e[s] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(ss.map((s) => [s, e[s]])));
        for (const s of ss) delete e[s];
      }
  }
  undo(t) {
    for (const [e, s] of this.prev) {
      const n = t.block(e);
      n && Object.assign(n, s);
    }
    for (const [e, s] of this.prevWires) for (const n of ss) s[n] !== void 0 && (e[n] = s[n]);
  }
}
class oi {
  constructor() {
    this.ids = /* @__PURE__ */ new Set();
  }
  has(t) {
    return this.ids.has(t);
  }
  /** Click semantics: plain click selects only ``id`` unless it is already selected; additive toggles. */
  click(t, e) {
    e ? this.ids.has(t) ? this.ids.delete(t) : this.ids.add(t) : this.ids.has(t) || (this.ids = /* @__PURE__ */ new Set([t]));
  }
  set(t, e = !1) {
    this.ids = e ? /* @__PURE__ */ new Set([...this.ids, ...t]) : new Set(t);
  }
  clear() {
    this.ids.clear();
  }
  /** Drop ids that no longer exist (after undo/delete). */
  prune(t) {
    const e = new Set(t);
    for (const s of [...this.ids]) e.has(s) || this.ids.delete(s);
  }
  get size() {
    return this.ids.size;
  }
  list() {
    return [...this.ids];
  }
}
const ai = 0.2, ri = 4;
class yl {
  constructor(t = 0, e = 0, s = 1) {
    this.x = t, this.y = e, this.scale = s;
  }
  toWorld(t) {
    return { x: (t.x - this.x) / this.scale, y: (t.y - this.y) / this.scale };
  }
  toScreen(t) {
    return { x: t.x * this.scale + this.x, y: t.y * this.scale + this.y };
  }
  pan(t, e) {
    this.x += t, this.y += e;
  }
  /** Zoom by ``factor`` keeping the world point under ``screen`` fixed. */
  zoomAt(t, e) {
    const s = this.toWorld(t);
    this.scale = Math.min(ri, Math.max(ai, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
  }
  /** Fit a world rectangle into a screen area with a margin. */
  fit(t, e, s, n = 40) {
    if (t.w <= 0 || t.h <= 0) {
      this.x = n - t.x, this.y = n - t.y, this.scale = 1;
      return;
    }
    const i = Math.min((e - 2 * n) / t.w, (s - 2 * n) / t.h);
    this.scale = Math.min(ri, Math.max(ai, Math.min(i, 1.5))), this.x = (e - t.w * this.scale) / 2 - t.x * this.scale, this.y = (s - t.h * this.scale) / 2 - t.y * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const gl = 14, vl = 2 * W;
class ns {
  constructor(t, e) {
    this.selection = new oi(), this.wireSelection = new oi(), this.hint = "", this.quickAdd = null, this.viewport = new yl(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.arrangeState = null, this.model = new Da(t, e), this.history = new Ua(this.model), this.sheet = Ht(this.model.plan)[0].id, this.model.onChange(() => {
      Ht(this.model.plan).some((s) => s.id === this.sheet) || (this.sheet = Ht(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.wireSelection.prune(this.model.plan.wires.map($t)), this.emit();
    });
  }
  onChange(t) {
    return this.listeners.add(t), () => this.listeners.delete(t);
  }
  emit() {
    for (const t of this.listeners) t();
  }
  // -- view state for rendering ------------------------------------------------
  /** Pending move offset (world units) while dragging blocks, applied only in rendering. */
  get dragOffset() {
    const t = this.gesture;
    return t.kind === "move" ? { ids: new Set(t.ids), dx: t.dx, dy: t.dy } : null;
  }
  /** Size of the area (FRAME) being resized. */
  get frameResize() {
    const t = this.gesture;
    return t.kind === "resize" ? { id: t.id, w: t.w, h: t.h } : null;
  }
  /** Marquee rectangle in world coordinates. */
  get marquee() {
    const t = this.gesture;
    if (t.kind !== "marquee") return null;
    const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end);
    return Hn(e.x, e.y, s.x, s.y);
  }
  /** Wire hidden while it is being re-routed. */
  get detachedWire() {
    const t = this.gesture;
    return t.kind === "wire" && t.moved && t.detached ? t.detached : null;
  }
  /**
   * Routed wires and junctions for rendering and hit testing, including a pending block drag,
   * a wire being re-routed (hidden) and a bus being moved. Cached until one of them changes.
   */
  /** Blocks on the current sheet. */
  get blocks() {
    const t = this.model.plan;
    return t.blocks.filter((e) => Pt(t, e) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const t = new Set(this.blocks.map((e) => e.id));
    return this.model.plan.wires.filter((e) => t.has(e.from[0]) && t.has(e.to[0]));
  }
  /** Collapsed areas on the current sheet: hidden blocks, stand-ins, port mapping (cached). */
  get view() {
    const t = `${this.model.version}|${this.sheet}`;
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = Fr(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
  }
  /** Blocks as shown: without the contents of collapsed areas, each collapsed area as its stand-in. */
  get shownBlocks() {
    const t = this.view;
    return !t.hidden.size && !t.stand.size ? this.blocks : this.blocks.filter((e) => !t.hidden.has(e.id)).map((e) => {
      var s;
      return ((s = t.stand.get(e.id)) == null ? void 0 : s.block) ?? e;
    });
  }
  /** Catalog entry of a shown block (for a collapsed area its stand-in's). */
  entryOf(t) {
    var e;
    return ((e = this.view.stand.get(t.id)) == null ? void 0 : e.entry) ?? this.model.catalog.get(t.type);
  }
  /** The block port behind a shown port (a port of a collapsed area: its area connection's). */
  realPort(t, e, s) {
    return this.view.real.get(ve(t, e, s)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, s, n) {
    var c;
    const i = this.view, a = i.shown.get(ve(t, e, s)) ?? (i.hidden.has(t) ? null : { id: t, port: e });
    if (!a) return null;
    let r = ((c = i.stand.get(a.id)) == null ? void 0 : c.block) ?? this.model.block(a.id);
    if (!r) return null;
    n != null && n.ids.has(a.id) && (r = { ...r, x: r.x + n.dx, y: r.y + n.dy });
    const l = rt(r, this.entryOf(r)).find((d) => d.dir === s && d.name === a.port);
    return l ? { ...l, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const s of this.shownBlocks)
      for (const n of rt(s, this.entryOf(s))) {
        if (t && n.dir !== t) continue;
        const i = this.realPort(s.id, n.name, n.dir);
        e.push({ ...n, id: i.id, name: i.port });
      }
    return e;
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== et) return;
    const s = { ...e.params, collapsed: !Le(e) }, n = new qe(t, { params: s });
    n.label = Le(e) ? h("Expand area") : h("Collapse area"), this.history.run(n), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return ki(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return Ht(this.model.plan);
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit());
  }
  posKey(t) {
    return t.map((e) => {
      const s = this.model.block(e);
      return `${e}:${s == null ? void 0 : s.x},${s == null ? void 0 : s.y}` + ((s == null ? void 0 : s.type) === et ? `,${s.params.width}x${s.params.height}${Le(s) ? "c" : ""}` : "");
    }).join(";");
  }
  /**
   * Arrange the selection (2+ blocks), the selected areas (FRAME) or the whole sheet. An area is
   * arranged inside itself and fits itself around its blocks; around it, it is placed like one block
   * with its area connections as its ports, and takes everything inside it along. Clicking again right
   * after tries the next variant (best first); returns its name and position, or null when nothing to
   * arrange.
   */
  arrange() {
    const t = this.blocks.filter((f) => f.type !== et && this.selection.has(f.id)), e = this.blocks.filter((f) => f.type === et && this.selection.has(f.id)), s = ks(this.blocks, this.model.catalog);
    let n, i;
    if (t.length >= 2) {
      const f = this.blocks.filter((y) => y.type !== et && !this.selection.has(y.id));
      n = t.map((y) => y.id), i = () => this.groupVariants(t, f);
    } else e.length ? (n = [...e.map((f) => f.id), ...$e(this.blocks, this.model.catalog, e.map((f) => f.id))], i = () => this.areasArranged(e, s)) : (n = this.blocks.map((f) => f.id), i = () => this.areasArranged([void 0], s));
    let a = this.arrangeState;
    if (!a || a.key !== this.posKey(n)) {
      const f = i();
      if (!f.length) return null;
      a = { key: "", variants: f, i: -1, shown: /* @__PURE__ */ new Map() };
    }
    const r = (f, y) => (a.shown.get(y) ?? f) !== f;
    let l = a.variants[(a.i + 1) % a.variants.length], c = l.result();
    for (; a.variants.length > 1 && a.i + 1 < a.variants.length && r(l, c.key); )
      a.variants.splice(a.i + 1, 1), l = a.variants[(a.i + 1) % a.variants.length], c = l.result();
    a.i = (a.i + 1) % a.variants.length, a.shown.set(c.key, l);
    const d = h("Arrange ({name})", { name: h(c.name) }), p = [];
    for (const [f, y] of c.sizes) {
      const u = this.model.block(f);
      u && (u.params.width !== y.width || u.params.height !== y.height) && p.push(new qe(f, { params: { ...u.params, ...y } }));
    }
    const m = new ml(c.pos, d);
    return this.history.run(p.length ? new ye([m, ...p], d) : m), a.key = this.posKey(n), this.arrangeState = a, { name: c.name, i: a.i, n: a.variants.length };
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return ii(ni(t, this.wires, this.model, e), t.length).map((s) => {
      let n;
      return {
        result: () => {
          if (!n) {
            const i = s.result().pos;
            n = { name: s.name, pos: i, sizes: /* @__PURE__ */ new Map(), key: li(i, /* @__PURE__ */ new Map()) };
          }
          return n;
        }
      };
    });
  }
  /** Variants of the areas ``roots`` (undefined: the whole sheet); variant i is variant i of each. */
  areasArranged(t, e) {
    const s = t.map((i) => this.areaVariants(i, e)).filter((i) => i.length);
    if (!s.length) return [];
    const n = Math.max(...s.map((i) => i.length));
    return Array.from({ length: n }, (i, a) => {
      let r;
      return {
        result: () => {
          if (!r) {
            const l = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
            for (const d of s) {
              const p = d[a % d.length].result();
              p.pos.forEach((m, f) => l.set(f, m)), p.sizes.forEach((m, f) => c.set(f, m));
            }
            r = { name: s[0][a % s[0].length].name, pos: l, sizes: c, key: li(l, c) };
          }
          return r;
        }
      };
    });
  }
  /**
   * Variants for the blocks directly inside ``frame`` (undefined: the sheet). Each area in it is first
   * arranged inside itself (its best variant) and fitted, then stands in as one block (``standIn``)
   * with its area connections as its ports, and takes everything inside it along. An area fits itself
   * around the result. Each variant gives the places of everything inside and the new area sizes.
   */
  areaVariants(t, e) {
    const s = this.model.catalog, n = (v) => e.get(v.id) === (t == null ? void 0 : t.id), i = this.blocks.filter((v) => v.type !== et && n(v)), a = this.blocks.filter((v) => v.type === et && n(v)), r = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
    for (const v of a) {
      if (Le(v)) {
        const { w: x, h: M } = Je(v.params);
        l.set(v.id, { width: x, height: M });
        continue;
      }
      const g = this.areaVariants(v, e)[0].result();
      g.pos.forEach((x, M) => r.set(M, x)), g.sizes.forEach((x, M) => l.set(M, x));
    }
    const c = /* @__PURE__ */ new Map();
    for (const v of a) for (const g of $e(this.blocks, s, [v.id])) c.set(g, v.id);
    const d = new Map(s), p = a.map((v) => {
      const g = this.blocks.filter((E) => e.get(E.id) === v.id && (qt.test(E.type) || Ft.test(E.type))).map((E) => ({ ...E, ...r.get(E.id) })), x = this.view.stand.get(v.id), M = x ? { ...x, entry: { ...x.entry, box: { ...x.entry.box, h: Math.max(x.entry.box.h, l.get(v.id).height) } } } : Vr(v, l.get(v.id), g, s);
      return d.set(M.entry.type, M.entry), M.block;
    }), m = (v, g) => {
      var x;
      return g.test(((x = this.model.block(v)) == null ? void 0 : x.type) ?? "") && e.get(v) === c.get(v) ? v : "";
    }, f = [];
    for (const v of this.wires) {
      const g = c.get(v.from[0]), x = c.get(v.to[0]);
      g && g === x || f.push({ ...v, from: g ? [g, m(v.from[0], Ft)] : v.from, to: x ? [x, m(v.to[0], qt)] : v.to });
    }
    const y = (v) => {
      const g = /* @__PURE__ */ new Map();
      for (const M of i) {
        const E = (v == null ? void 0 : v.get(M.id)) ?? M;
        g.set(M.id, { x: E.x, y: E.y });
      }
      for (const M of a) {
        const E = (v == null ? void 0 : v.get(M.id)) ?? M, H = E.x - M.x, tt = E.y - M.y;
        g.set(M.id, { x: M.x + H, y: M.y + tt });
        for (const [w, _] of c) {
          if (_ !== M.id) continue;
          const S = r.get(w) ?? this.model.block(w);
          g.set(w, { x: S.x + H, y: S.y + tt });
        }
      }
      const x = new Map(l);
      if (t) {
        const M = a.map((E) => ({ ...E, params: { ...E.params, ...l.get(E.id) } }));
        x.set(t.id, ll(t, [...i, ...M], g, this.model));
      }
      return { pos: g, sizes: x };
    }, u = [...i, ...p], b = ii(ni(u, f, { catalog: d }, [], t && rl(t)), u.length);
    return b.length ? b.map((v) => {
      let g;
      return { name: v.name, result: () => g ?? (g = y(v.result().pos)) };
    }) : [{ name: "Signal flow", result: () => y() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var s;
    const t = this.model.plan, e = t.blocks.filter((n) => n.sheet !== Pt(t, n));
    (s = t.sheets) != null && s.length || this.history.run(new Ne(this.sheets)), e.length && this.history.run(new On(e.map((n) => n.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = Zo(this.model.plan), s = [...this.sheets, { id: e, name: t || h("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new Ne(s, h("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var n;
    const s = e.trim();
    return !s || ((n = this.sheets.find((i) => i.id === t)) == null ? void 0 : n.name) === s ? !1 : (this.history.run(new Ne(this.sheets.map((i) => i.id === t ? { ...i, name: s } : i), h("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var n;
    const e = this.model.plan;
    if (this.sheets.length < 2) return h("The last sheet cannot be deleted");
    if (e.blocks.some((i) => Pt(e, i) === t)) return h("Sheet is not empty");
    const s = this.sheets[0].id;
    return this.history.run(new Ne(this.sheets.filter((i) => i.id !== t), h("Delete sheet"))), this.sheet === t && this.setSheet(((n = this.sheets[0]) == null ? void 0 : n.id) ?? s), null;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const s = [...this.sheets], n = s.findIndex((a) => a.id === t), i = n + e;
    n < 0 || i < 0 || i >= s.length || ([s[n], s[i]] = [s[i], s[n]], this.pinSheets(), this.history.run(new Ne(s, h("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  moveSelectionToSheet(t) {
    const e = new Set(this.selection.list());
    if (!e.size || t === this.sheet) return null;
    const s = Yo(this.model.plan, e, t);
    return s.length ? h("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: s.length }) : (this.pinSheets(), this.history.run(new On([...e], t)), this.setSheet(t), this.selection.set([...e]), this.emit(), null);
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const s of t) s.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, s = this.detachedWire, n = t.kind === "bus" ? t : null, i = t.kind === "lane" ? t : null, a = t.kind === "side" ? t : null, r = [
      this.model.version,
      e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : "",
      s ? $t(s) : "",
      n ? `${n.net}:${n.x}` : "",
      i ? `${i.key}:${i.y}` : "",
      a ? `${a.key}:${a.side}:${a.x}` : "",
      this.sheet
    ].join("|");
    if (r === this.layoutKey) return this.layoutCache;
    const l = (y) => e != null && e.ids.has(y.id) ? { ...y, x: y.x + e.dx, y: y.y + e.dy } : y, c = [];
    for (const y of this.wires) {
      if (s && Ut(y, s)) continue;
      const u = this.shownPort(y.from[0], y.from[1], "out", e), b = this.shownPort(y.to[0], y.to[1], "in", e);
      if (!u || !b) continue;
      const v = be(y.from);
      c.push({
        wire: y,
        key: $t(y),
        net: v,
        type: me(this.model, y.from[0], y.from[1], "out"),
        from: u,
        a: u,
        b,
        x: n && n.net === v ? n.x : y.x,
        y: i && i.key === $t(y) ? i.y : y.y,
        xa: a && a.side === "a" && a.key === $t(y) ? a.x : y.xa,
        xb: a && a.side === "b" && a.key === $t(y) ? a.x : y.xb
      });
    }
    const d = this.shownBlocks.flatMap((y) => Hi(l(y), this.entryOf(y))), { routes: p, junctions: m } = Ui(c, void 0, d), f = new Map(c.map((y) => [y.net, y.type]));
    return this.layoutKey = r, this.layoutCache = {
      lines: c.map(({ wire: y, key: u, net: b, type: v, from: g }, x) => ({ wire: y, key: u, net: b, type: v, from: g, pts: p[x] })),
      junctions: m.map((y) => ({ ...y, type: f.get(y.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture;
    if (t.kind !== "wire" || !t.moved) return null;
    const e = this.wireTarget(t), s = e ? Is(this.model, t.fixed, e.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (e == null ? void 0 : e.at) ?? this.viewport.toWorld(t.cursor),
      type: me(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(s != null && s.ok),
      reason: s && !s.ok ? s.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = this.viewport.toWorld(t.cursor), n = gl / this.viewport.scale;
    let i = null, a = n;
    for (const c of this.shownPorts(e)) {
      const d = Math.hypot(c.x - s.x, c.y - s.y);
      d <= a && (a = d, i = c);
    }
    if (i) return { port: i, at: i };
    if (e !== "out") return null;
    let r = null, l = n / 2;
    for (const c of this.layout().lines) {
      const { d, q: p } = Ln(s, c.pts);
      d <= l && (l = d, r = { port: c.from, at: p });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = [];
    for (const n of this.shownPorts(e)) s.push({ ...n, ok: Is(this.model, t.fixed, n, t.detached).ok });
    return s;
  }
  get busy() {
    return this.gesture.kind !== "none";
  }
  // -- pointer -------------------------------------------------------------------
  pointerDown(t, e, s = {}) {
    if (this.hint = "", this.quickAdd = null, s.pan) {
      this.gesture = { kind: "pan", last: e };
      return;
    }
    const n = !!(s.shift || s.ctrl);
    if (t.kind === "port") {
      this.startWire(t.id, t.port, t.dir, e);
      return;
    }
    if (t.kind === "wire") {
      n || this.selection.clear(), this.wireSelection.click(t.key, n), this.gesture = { kind: "wirePress", key: t.key, start: e, alt: !!s.alt }, this.emit();
      return;
    }
    if (t.kind === "const" || t.kind === "inputs") {
      this.selection.set([t.id]), this.wireSelection.clear(), t.kind === "inputs" && this.setInputCount(t.id, t.n), this.emit();
      return;
    }
    if (t.kind === "sidegrip") {
      const i = this.sideHandles().find((a) => a.key === t.key && a.side === t.side);
      i && (this.gesture = { kind: "side", key: i.key, side: i.side, start: e, x0: i.x, x: i.x }), this.emit();
      return;
    }
    if (t.kind === "lanegrip") {
      const i = this.laneHandle();
      i && i.key === t.key && (this.gesture = { kind: "lane", key: i.key, start: e, y0: i.y, y: i.y }), this.emit();
      return;
    }
    if (t.kind === "busgrip") {
      const i = this.busHandle();
      i && i.net === t.net && (this.gesture = { kind: "bus", net: i.net, start: e, x0: i.x, x: i.x }), this.emit();
      return;
    }
    if (t.kind === "frameresize") {
      const i = this.model.block(t.id);
      if (i) {
        const { w: a, h: r } = Je(i.params);
        this.gesture = { kind: "resize", id: i.id, start: e, w0: a, h0: r, w: a, h: r };
      }
      this.emit();
      return;
    }
    if (t.kind === "junction") {
      const i = this.layout().junctions.find((a) => a.net === t.net);
      i && (this.gesture = { kind: "bus", net: t.net, start: e, x0: i.x, x: i.x }), this.emit();
      return;
    }
    if (n || this.wireSelection.clear(), t.kind === "block") {
      if (this.selection.click(t.id, n), this.selection.has(t.id)) {
        const i = this.selection.list(), a = [...$e(this.blocks, this.model.catalog, i)].filter((r) => !this.selection.has(r));
        this.gesture = { kind: "move", start: e, dx: 0, dy: 0, ids: [...i, ...a], grab: t.id };
      }
    } else
      n || this.selection.clear(), this.gesture = { kind: "marquee", start: e, end: e, additive: n };
    this.emit();
  }
  /**
   * Pointer moved. Blocks snap their ports onto the raster, wire grips snap to raster lines; with
   * ``alt`` both use the fine grid.
   */
  pointerMove(t, e = {}) {
    const s = this.gesture, n = e.alt ? W : A;
    if (s.kind === "pan")
      this.viewport.pan(t.x - s.last.x, t.y - s.last.y), s.last = t;
    else if (s.kind === "move") {
      const i = (t.x - s.start.x) / this.viewport.scale, a = (t.y - s.start.y) / this.viewport.scale, r = this.model.block(s.grab), l = r && !e.alt ? as(r, r.x + i, r.y + a, this.model) : null;
      s.dx = l ? l.x - r.x : Z(i), s.dy = l ? l.y - r.y : Z(a);
    } else if (s.kind === "marquee")
      s.end = t;
    else if (s.kind === "resize")
      s.w = Math.max(80, Z(s.w0 + (t.x - s.start.x) / this.viewport.scale)), s.h = Math.max(60, Z(s.h0 + (t.y - s.start.y) / this.viewport.scale));
    else if (s.kind === "wire")
      s.cursor = t, s.moved || (s.moved = Math.hypot(t.x - s.start.x, t.y - s.start.y) > 3);
    else if (s.kind === "wirePress") {
      if (Math.hypot(t.x - s.start.x, t.y - s.start.y) <= 3) return;
      this.dragFromWire(s, t);
    } else if (s.kind === "bus")
      s.x = Z(s.x0 + (t.x - s.start.x) / this.viewport.scale, n);
    else if (s.kind === "lane")
      s.y = Z(s.y0 + (t.y - s.start.y) / this.viewport.scale, n);
    else if (s.kind === "side")
      s.x = Z(s.x0 + (t.x - s.start.x) / this.viewport.scale, n);
    else
      return;
    this.emit();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new zs(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new Re(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new Re(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new jn(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), n = Hn(e.x, e.y, s.x, s.y);
      if (n.w > 0 || n.h > 0) {
        const i = new Set(this.shownBlocks.map((a) => a.id));
        this.selection.set(this.model.blocksIn(n).filter((a) => i.has(a)), t.additive);
      }
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(t, e, s, n) {
    ({ id: t, port: e } = this.realPort(t, e, s));
    const i = this.shownPort(t, e, s);
    if (!i) return;
    const a = s === "in" ? Zi(this.model, t, e) : void 0;
    let r = i;
    a && (r = this.shownPort(a.from[0], a.from[1], "out") ?? r), this.gesture = { kind: "wire", fixed: r, detached: a, start: n, cursor: n, moved: !1 }, this.hint = "", this.emit();
  }
  /** Dragging a wire: branch a new wire from its source (Alt: move the net's bus instead). */
  dragFromWire(t, e) {
    const s = this.layout().lines.find((i) => i.key === t.key);
    if (!s) {
      this.gesture = { kind: "none" };
      return;
    }
    if (t.alt) {
      const i = s.pts.length === 4 ? s.pts[1].x : null;
      this.gesture = i === null ? { kind: "none" } : { kind: "bus", net: s.net, start: t.start, x0: i, x: i }, this.gesture.kind === "bus" && (this.gesture.x = Z(i + (e.x - t.start.x) / this.viewport.scale, A));
      return;
    }
    this.wireSelection.clear();
    const n = Ln(this.viewport.toWorld(t.start), s.pts).q;
    this.gesture = { kind: "wire", fixed: s.from, start: t.start, cursor: e, moved: !0, anchor: n };
  }
  /** Grip position: middle of the vertical segment of the single selected wire (``len`` = segment length). */
  busHandle() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return null;
    const e = this.layout().lines.find((i) => i.key === t[0]);
    if (!e || e.pts.length !== 4 || e.pts[1].x !== e.pts[2].x) return null;
    const [s, n] = [e.pts[1].y, e.pts[2].y];
    return { net: e.net, x: e.pts[1].x, y: (s + n) / 2, len: Math.abs(n - s) };
  }
  /** Move the vertical segment (bus) of the selected wire's net by ``dx`` (one undo step). */
  shiftBus(t) {
    const e = this.busHandle();
    return !e || !t ? !1 : (this.history.run(new zs(e.net, Z(e.x + t, Math.abs(t) < A ? W : A))), !0);
  }
  /** Grip position: middle of the horizontal middle segment of the single selected backward wire. */
  laneHandle() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return null;
    const e = this.layout().lines.find((i) => i.key === t[0]);
    if (!e || e.pts.length !== 6 || e.pts[2].y !== e.pts[3].y) return null;
    const [s, n] = [e.pts[2].x, e.pts[3].x];
    return { key: e.key, x: (s + n) / 2, y: e.pts[2].y, len: Math.abs(n - s) };
  }
  /** Move the middle segment of the selected backward wire by ``dy`` (one undo step). */
  shiftLane(t) {
    const e = this.laneHandle();
    return !e || !t ? !1 : (this.history.run(new Re(e.key, "y", Z(e.y + t, Math.abs(t) < A ? W : A))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => $t(e) === t && e.y !== void 0) && this.history.run(new Re(t, "y", void 0));
  }
  /** Grips on both vertical segments of the single selected backward wire (a = source side, b = target side). */
  sideHandles() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return [];
    const e = this.layout().lines.find((n) => n.key === t[0]);
    if (!e || e.pts.length !== 6 || e.pts[2].y !== e.pts[3].y) return [];
    const s = (n, i, a) => ({ key: e.key, side: n, x: i.x, y: (i.y + a.y) / 2, len: Math.abs(a.y - i.y) });
    return [s("a", e.pts[1], e.pts[2]), s("b", e.pts[3], e.pts[4])].filter((n) => n.len >= 12);
  }
  /** Reset one vertical segment of a backward wire to its automatic position. */
  resetSide(t, e) {
    const s = e === "a" ? "xa" : "xb";
    this.model.plan.wires.some((n) => $t(n) === t && n[s] !== void 0) && this.history.run(new Re(t, s, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => be(e.from) === t && e.x !== void 0) && this.history.run(new zs(t, void 0));
  }
  finishWire(t) {
    if (!t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new fe([t.detached], [], h("Delete wire")));
      return;
    }
    const s = Is(this.model, t.fixed, e.port, t.detached);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    const n = [t.detached, s.replaces].filter((i) => !!i);
    this.history.run(new fe(n, [s.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(t, e) {
    return me(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new Fa(t, e)), !0);
  }
  cancelGesture() {
    this.gesture = { kind: "none" }, this.emit();
  }
  /** Move the view by screen pixels (touchpad scrolling). */
  panBy(t, e) {
    this.viewport.pan(t, e), this.emit();
  }
  wheel(t, e) {
    this.viewport.zoomAt(t, Math.exp(-e * 15e-4)), this.emit();
  }
  /** Zoom around a screen point by a factor (toolbar buttons). */
  zoomBy(t, e) {
    this.viewport.zoomAt(e, t), this.emit();
  }
  // -- commands --------------------------------------------------------------------
  /**
   * Quick add: a new block of ``type`` right of the output in ``quickAdd``, its first fitting input
   * wired to it (one undo step), selected; the search moves on to its output. Returns its id.
   */
  addAfter(t) {
    const e = this.quickAdd;
    this.quickAdd = null;
    const s = e && this.model.block(e.id), n = this.model.catalog.get(t), i = s && rt(s, this.model.catalog.get(s.type)).find((m) => m.dir === "out" && m.name === e.port), a = s && me(this.model, s.id, e.port, "out"), r = n && a && so(n, {}, a);
    if (!i || !n || !r) {
      this.emit();
      return;
    }
    const l = this.model.createBlock(t, 0, 0), c = this.blocks.filter((m) => m.type !== et).flatMap((m) => [Rt(m, this.model.catalog.get(m.type)), ...Xe(m, this.model.catalog.get(m.type))]).filter((m) => !!m);
    Object.assign(l, ir(l, n, r, i, ht(n, l.params), c)), this.placeOnSheet([l]);
    const d = { from: [s.id, e.port], to: [l.id, r] }, p = Xi(this.model, be(d.from));
    return p !== void 0 && (d.x = p), this.history.run(new ye([new ms([l]), new fe([], [d])], h("Add block"))), this.selection.set([l.id]), this.wireSelection.clear(), this.offerNext(l.id), this.emit(), l.id;
  }
  /** Open the quick-add search at the first output of a block (Shift+Enter). */
  openQuickAdd(t) {
    this.offerNext(t), this.emit();
  }
  closeQuickAdd() {
    this.quickAdd && (this.quickAdd = null, this.emit());
  }
  /** Drop a new block from the library at a screen point (snapped). */
  addBlock(t, e) {
    const s = this.viewport.toWorld(e), n = this.model.createBlock(t, 0, 0);
    return Object.assign(n, as(n, s.x, s.y, this.model)), this.placeOnSheet([n]), this.history.run(new ms([n])), this.selection.set([n.id]), this.offerNext(n.id), this.emit(), n.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var n;
    const e = this.model.block(t), s = e && Object.keys(((n = this.model.catalog.get(e.type)) == null ? void 0 : n.outputs) ?? {})[0];
    this.quickAdd = s ? { id: t, port: s } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((n) => t.has($t(n)));
    if (!this.selection.size && !e.length) return;
    const s = [];
    e.length && s.push(new fe(e, [], h("Delete wires"))), this.selection.size && s.push(new Gi(this.selection.list())), this.history.run(s.length === 1 ? s[0] : new ye(s, h("Delete"))), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((s) => $t(s) === t);
    e.length && (this.history.run(new fe(e, [], h("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, s = []) {
    const n = this.model.block(t);
    if (!n) return !1;
    const i = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (i !== void 0 && Wi(this.model, t, i)) return !1;
    const a = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(n.params)) && (e.comment === void 0 || e.comment === (n.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(n.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(n.hand ?? {})) && (e.retain === void 0 || e.retain === (n.retain !== !1)), r = [];
    if (a || r.push(new qe(t, e)), i !== void 0 && r.push(new ja(t, i)), s.length && r.push(new sa(s)), !r.length) return !1;
    const l = i !== void 0 && this.selection.has(t);
    return this.history.run(r.length === 1 ? r[0] : new ye(r, s.length ? h("Rename reference") : h("Properties"))), l && this.selection.set([i], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, s) {
    const n = this.model.block(t);
    if (!n || (s === void 0 ? !(e in n.params) : n.params[e] === s)) return !1;
    const i = Ga(this.model, t, e, s);
    return i ? (this.history.run(i), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const s = Ja(this.model, t, e);
    return s ? (this.history.run(s), !0) : !1;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, s = Object.fromEntries(Object.entries(t).filter(([n, i]) => n === "group" ? (e[n] ?? "") !== i : e[n] !== i));
    return Object.keys(s).length ? (this.history.run(new Xa(s)), !0) : !1;
  }
  /** The only selected block, if exactly one is selected. */
  get singleBlock() {
    return this.selection.size === 1 ? this.selection.list()[0] : null;
  }
  selectAll() {
    this.selection.set(this.blocks.map((t) => t.id)), this.emit();
  }
  /** Move selection by grid steps (arrow keys). */
  nudge(t, e) {
    this.selection.size && this.history.run(new jn(this.selection.list(), t * W, e * W));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, lo(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const s = this.viewport.toWorld(e ?? { x: 200, y: 150 }), n = ti(this.model, { blocks: t.blocks, wires: t.wires }, Z(s.x), Z(s.y));
    if (!n.blocks.length) return [];
    const i = n.blocks.find((l) => l.type !== et && l.type !== re) ?? n.blocks[0], a = as(i, i.x, i.y, this.model);
    for (const l of n.blocks)
      l.x += a.x - i.x, l.y += a.y - i.y;
    n.label = h("Snippet “{name}”", { name: t.name }), this.placeOnSheet(n.blocks), this.history.run(n);
    const r = n.blocks.map((l) => l.id);
    return this.selection.set(r), this.emit(), r;
  }
  paste(t) {
    const e = typeof t == "string" ? tl(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = vl * this.pasteCount, n = ti(this.model, e, s, s);
    return n.blocks.length ? (this.placeOnSheet(n.blocks), this.history.run(n), this.selection.set(n.blocks.map((i) => i.id)), this.emit(), !0) : !1;
  }
  fit(t, e) {
    this.viewport.fit(this.model.bounds(), t, e), this.emit();
  }
}
const li = (o, t) => co(o) + [...t].map(([e, s]) => `;${e}=${s.width}x${s.height}`).join("");
function ho(o) {
  return o.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function po(o, t) {
  const e = new Set(t);
  if (!e.has(o)) return o;
  for (let s = 2; ; s++) if (!e.has(`${o}_${s}`)) return `${o}_${s}`;
}
function ci(o, t) {
  const e = structuredClone(o);
  return e.id = po(`${o.id}_copy`, t), e.name = h("{name} (copy)", { name: o.name || o.id }), e.rev = 0, e.enabled = !1, e;
}
const uo = "yaac-plan";
function xl(o) {
  const { rev: t, enabled: e, ...s } = structuredClone(o);
  return JSON.stringify({ kind: uo, plan: s }, null, 2);
}
function bl(o) {
  return `yaac_${ho(o.id)}.json`;
}
function $l(o, t) {
  let e;
  try {
    e = JSON.parse(o);
  } catch {
    throw new Error(h("Not a valid JSON file"));
  }
  const s = e, n = s && typeof s == "object" && s.kind === uo ? s.plan : s;
  if (!n || typeof n != "object" || !Array.isArray(n.blocks) || !Array.isArray(n.wires))
    throw new Error(h("File contains no YAAC plan"));
  const i = ho(typeof n.id == "string" && n.id ? n.id : String(n.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 3 },
    ...n,
    id: po(i, t),
    name: typeof n.name == "string" ? n.name : i,
    rev: 0,
    enabled: !1
  };
}
function kl(o) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const s of o) {
    const n = String(((e = s.params) == null ? void 0 : e.entity_id) ?? "").trim();
    n.includes(".") && (t.get(n) ?? t.set(n, []).get(n)).push(s.id);
  }
  return t;
}
const wl = (o) => o.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function fo(o) {
  return [...o.message ?? [], o.exception ?? ""].join(`
`);
}
function Ml(o, t) {
  const e = kl(t);
  if (!e.size) return [];
  const s = [...e.keys()].map((i) => [i, new RegExp(`(?<![\\w.])${wl(i)}(?![\\w])`)]), n = [];
  for (const i of o) {
    const a = fo(i), r = s.filter(([, l]) => l.test(a)).map(([l]) => l);
    r.length && n.push({ entry: i, entities: r, blocks: [...new Set(r.flatMap((l) => e.get(l)))] });
  }
  return n.sort((i, a) => a.entry.timestamp - i.entry.timestamp);
}
function Sl(o, t) {
  return o.filter((e) => e.entry.timestamp > t).length;
}
function El(o) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const s of o) {
    const n = s.entry.level.toUpperCase();
    (!e || t.indexOf(n) < t.indexOf(e)) && (e = n);
  }
  return e;
}
function rs(o) {
  const t = o.trim();
  return t === Nt ? "" : t;
}
function ys(o) {
  var t;
  return ((t = o.group) == null ? void 0 : t.trim()) || Nt;
}
function di(o, t) {
  return ys(o) === (t.trim() || Nt) ? null : rs(t);
}
function Al(o, t, e) {
  return !e.trim() || ys({ group: e }) === t ? [] : o.filter((s) => ys(s) === t).map((s) => s.id);
}
function _l(o) {
  var t, e;
  if (o.kind === "plan") {
    const { plan: s, current: n, saved: i, online: a } = o;
    return [
      { action: "open", label: "Open", disabled: n },
      { action: "rename", label: "Rename" },
      { action: "settings", label: "Plan settings…", disabled: a && n },
      null,
      { action: "duplicate", label: "Create copy" },
      { action: "export", label: "Export as JSON", disabled: !i && !n },
      i ? s.enabled ? { action: "disable", label: "Disable" } : { action: "enable", label: "Enable" } : null,
      null,
      { action: "delete", label: i ? "Delete" : "Discard", danger: !0, disabled: a && n }
    ].filter((r, l, c) => r !== null || l > 0 && c[l - 1] !== null);
  }
  if (o.kind === "type") {
    const s = !!((t = o.type.used_by) != null && t.plans.length || (e = o.type.used_by) != null && e.types.length);
    return [
      { action: "open", label: "Open", disabled: o.current },
      { action: "settings", label: "Block type settings…" },
      null,
      { action: "delete", label: "Delete", danger: !0, disabled: s }
    ];
  }
  return o.kind === "group" ? [
    { action: "new", label: "New plan in this group" },
    { action: "rename-group", label: "Rename group", disabled: o.group === Nt }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
const ls = ["auto", "light", "dark"], mo = "yaac-theme";
function Ol(o, t, e) {
  return o !== "auto" ? o : t ?? e ? "dark" : "light";
}
function Cl(o) {
  return ls[(ls.indexOf(o) + 1) % ls.length];
}
function Pl() {
  try {
    const o = localStorage.getItem(mo);
    return ls.includes(o) ? o : "auto";
  } catch {
    return "auto";
  }
}
function Nl(o) {
  try {
    localStorage.setItem(mo, o);
  } catch {
  }
}
const Tl = Wt`
  :host {
    --yaac-font: Inter, Roboto, system-ui, -apple-system, "Segoe UI", sans-serif;
    --yaac-bg: #f3f4f7;
    --yaac-surface: #ffffff;
    --yaac-surface-2: #f1f3f6;
    --yaac-surface-hover: #e8ebf0;
    --yaac-border: rgba(15, 23, 42, 0.1);
    --yaac-text: #111827;
    --yaac-muted: #6b7280;
    --yaac-glyph-lift: 0%;
    --yaac-accent: #3b82f6;
    --yaac-accent-2: #8b5cf6;
    --yaac-accent-text: #ffffff;
    --yaac-grid: rgba(15, 23, 42, 0.16);
    --yaac-shadow: rgba(15, 23, 42, 0.08);
    --yaac-block-shadow: rgba(15, 23, 42, 0.08);
    --yaac-toast: #111827;
    --yaac-bool: #3b82f6;
    --yaac-real: #f59e0b;
    --yaac-ok: #22c55e;
    --yaac-error: #ef4444;
    --yaac-warn: #f59e0b;
    --yaac-hand: #0d9488;
    --yaac-note-bg: #fef9c3;
    --yaac-note-border: #e6c34a;
    --yaac-note-text: #3f3a1d;
    --yaac-force: #ea580c;
    color-scheme: light;
  }
  :host([theme="dark"]) {
    --yaac-bg: #2b2f37;
    --yaac-surface: #171a21;
    --yaac-surface-2: #1f232c;
    --yaac-surface-hover: #2a2f3a;
    --yaac-border: rgba(255, 255, 255, 0.08);
    --yaac-text: #e6e8ee;
    --yaac-muted: #8b93a3;
    --yaac-glyph-lift: 45%;
    --yaac-accent: #6366f1;
    --yaac-accent-2: #a855f7;
    --yaac-grid: rgba(255, 255, 255, 0.14);
    --yaac-shadow: rgba(0, 0, 0, 0.45);
    --yaac-block-shadow: rgba(0, 0, 0, 0.6);
    --yaac-block-body: #1b1e25;
    --yaac-block-border: rgba(255, 255, 255, 0.17);
    --yaac-toast: #2a2f3a;
    --yaac-bool: #60a5fa;
    --yaac-real: #fbbf24;
    --yaac-ok: #4ade80;
    --yaac-error: #f87171;
    --yaac-warn: #fbbf24;
    --yaac-hand: #14b8a6;
    --yaac-note-bg: #3b3520;
    --yaac-note-border: #8a7530;
    --yaac-note-text: #f3e8b5;
    --yaac-force: #f97316;
    color-scheme: dark;
  }
`;
var Rl = Object.defineProperty, st = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && Rl(t, e, n), n;
};
const Ie = "\0new", hi = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function pi(o) {
  return o ? o.status === "fallback" && o.fallback_rev != null ? `${h("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: o.fallback_rev })}
${o.error ?? ""}` : o.error ?? "" : "";
}
const Bl = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, un = class un extends wt {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.themeMode = Pl(), this.liveVersion = 0, this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.dropSheet = "", this.navCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate();
  }
  connectedCallback() {
    var t;
    super.connectedCallback(), (t = this.media) == null || t.addEventListener("change", this.onMedia), this.logTimer = window.setInterval(() => void this.loadLog(), 3e4);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), clearInterval(this.logTimer), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia);
  }
  willUpdate(t) {
    var e, s, n, i;
    this.hass && wo(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new Wo(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", Ol(this.themeMode, (n = (s = this.hass) == null ? void 0 : s.themes) == null ? void 0 : n.darkMode, !!((i = this.media) != null && i.matches)));
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t;
    this.catalog = gn(this.catalog);
    for (const e of this.catalog) (t = this.editor) == null || t.model.catalog.set(e.type, e);
    this.snippets = Es(this.snippets);
  }
  toggleTheme() {
    this.themeMode = Cl(this.themeMode), Nl(this.themeMode);
  }
  async init() {
    try {
      this.catalog = gn(await this.api.catalog()), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
    } catch (t) {
      this.fail(t);
    }
  }
  /** Fetch the HA log (warnings/errors); silently empty without admin rights or system_log. */
  async loadLog() {
    if (this.api)
      try {
        this.haLog = await this.api.systemLog();
      } catch {
        this.haLog = [];
      }
  }
  async refresh() {
    this.loadLog(), this.plans = await this.api.listPlans();
    try {
      this.refs = await this.api.refs();
    } catch {
      this.refs = [];
    }
    this.editor && (this.editor.serverRefs = this.refs);
    try {
      this.snippets = Es(await this.api.snippets());
    } catch {
      this.snippets = [];
    }
    await this.loadTypes();
  }
  /** Fetch the block types and put their entries into the catalog (and the open editor's). */
  async loadTypes() {
    var e;
    try {
      this.blockTypes = await this.api.types();
    } catch {
      this.blockTypes = [];
    }
    this.catalog = La(this.catalog, this.blockTypes);
    const t = (e = this.editor) == null ? void 0 : e.model.catalog;
    if (t) {
      for (const s of [...t.keys()]) Vt(s) && t.delete(s);
      for (const s of this.catalog) Vt(s.type) && t.set(s.type, s);
    }
  }
  /** Save the selected blocks as a snippet (same name = overwrite after confirm). */
  async saveSnippet() {
    var a;
    const t = this.editor, e = (t == null ? void 0 : t.selection.list()) ?? [];
    if (!t || !e.length) return this.notify(h("Select blocks first"), "error");
    const s = (a = prompt(h("Snippet from {n} blocks – name:", { n: e.length }), "")) == null ? void 0 : a.trim();
    if (!s) return;
    const n = this.snippets.find((r) => !r.builtin && r.name.toLowerCase() === s.toLowerCase());
    if (n && !confirm(h("Overwrite snippet “{name}”?", { name: n.name }))) return;
    const i = el(t.model, e, s, (n == null ? void 0 : n.id) ?? sl(s, this.snippets.map((r) => r.id)));
    try {
      await this.api.saveSnippet(i), this.snippets = Es(await this.api.snippets()), this.notify(h("Snippet “{name}” saved", { name: s }));
    } catch (r) {
      this.fail(r);
    }
  }
  insertSnippet(t) {
    var a;
    const e = this.editor, s = this.snippets.find((r) => r.id === t);
    if (!e || !s || this.live) return;
    const n = (a = this.renderRoot.querySelector("yaac-canvas")) == null ? void 0 : a.getBoundingClientRect(), i = e.insertSnippet(s, n ? { x: n.width / 3, y: n.height / 3 } : void 0);
    this.snippetInserted(s.name, i);
  }
  /** Toast after inserting a snippet: how many blocks still need an entity. */
  snippetInserted(t, e) {
    const s = this.editor;
    if (!s || !e.length) return;
    const n = e.map((a) => s.model.block(a)).filter((a) => a !== void 0), i = Za(n, s.model.catalog);
    this.notify(
      i ? h("Snippet “{name}” inserted – pick entities for {n} marked blocks", { name: t, n: i }) : h("Snippet “{name}” inserted – wire its inputs/outputs", { name: t })
    );
  }
  async deleteSnippet(t) {
    const e = this.snippets.find((s) => s.id === t);
    if (!(!e || !confirm(h("Delete snippet “{name}” permanently?", { name: e.name }))))
      try {
        await this.api.deleteSnippet(t), this.snippets = await this.api.snippets();
      } catch (s) {
        this.fail(s);
      }
  }
  /** Click on a reference target label: open the counterpart (another sheet or plan). */
  async jumpRef(t) {
    const e = this.editor, s = e && wi(e.refs, e.model.plan).get(t), n = s == null ? void 0 : s.targets[0];
    if (!e || !n) return this.notify(h("No counterpart for this reference"), "error");
    if (n.plan_id !== e.model.plan.id && e.history.dirty && !this.live)
      return this.notify(h("Unsaved changes: save first"), "error");
    await this.gotoSheet(n.plan_id, n.sheet, n.block_id);
  }
  setEditor(t) {
    var e;
    this.typeEdit = null, this.stopLive(), (e = this.unsub) == null || e.call(this), this.dialog = null, t.serverRefs = this.refs;
    try {
      t.history.persist(new $o(t.model.plan.id, localStorage));
    } catch {
    }
    this.editor = t, this.unsub = t.onChange(() => this.requestUpdate()), this.updateComplete.then(() => {
      var s;
      return (s = this.canvas) == null ? void 0 : s.fit();
    });
  }
  async open(t) {
    var n;
    if ((n = this.editor) != null && n.history.dirty && !confirm(h("Discard unsaved changes?"))) return;
    const e = await this.api.getPlan(t), s = !!this.live;
    this.setEditor(new ns(e, Qe(this.catalog))), this.notify(""), s && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var s;
    (s = this.editor) != null && s.history.dirty && !confirm(h("Discard unsaved changes?")) || (this.setEditor(new ns(t, Qe(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(ci(t.model.toJSON(), this.plans.map((e) => e.id)), h("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([xl(t)], { type: "application/json" })), s = document.createElement("a");
    s.href = e, s.download = bl(t), s.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var s;
      const e = (s = t.files) == null ? void 0 : s[0];
      if (e)
        try {
          const n = $l(await e.text(), this.plans.map((i) => i.id));
          this.loadUnsaved(n, h("“{name}” imported – save to create it", { name: n.name }));
        } catch (n) {
          this.notify(n.message, "error");
        }
    }, t.click();
  }
  async deleteCurrent() {
    const t = this.editor;
    if (!t) return;
    const e = t.model.plan.id, s = this.plans.some((n) => n.id === e);
    if (confirm(s ? h("Delete plan “{name}” permanently?", { name: t.model.plan.name || e }) : h("Discard unsaved plan?")))
      try {
        s && await this.api.deletePlan(e), t.history.markSaved(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan(), this.notify(s ? h("Plan deleted") : "");
      } catch (n) {
        this.fail(n);
      }
  }
  newPlan(t = "") {
    var n;
    if ((n = this.editor) != null && n.history.dirty && !confirm(h("Discard unsaved changes?"))) return;
    const e = `plan_${Date.now().toString(36)}`, s = Ei(e, h("New plan"));
    t && (s.group = t), this.setEditor(new ns(s, Qe(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t) {
      if (this.typeEdit) return this.saveTypeSheet();
      try {
        const e = t.model.toJSON(), s = await this.api.savePlan(e, e.rev);
        t.model.plan.rev = s.rev, t.model.plan.enabled = s.enabled, t.history.markSaved();
        const n = await this.saveRefRenames(t.model.pendingRefRenames);
        t.model.pendingRefRenames = [], this.notify(
          n ? h("Saved (revision {rev}), {n} linked references renamed in other plans", { rev: s.rev, n }) : h("Saved (revision {rev})", { rev: s.rev })
        ), await this.refresh();
      } catch (e) {
        this.fail(e);
      }
    }
  }
  planName(t) {
    var e;
    return ((e = this.plans.find((s) => s.id === t)) == null ? void 0 : e.name) || t;
  }
  /** Open block type ``id`` in the editor as its own sheet. */
  async openType(t) {
    var n, i, a;
    if (((n = this.typeEdit) == null ? void 0 : n.id) === t || (i = this.editor) != null && i.history.dirty && !confirm(h("Discard unsaved changes?"))) return;
    const e = this.blockTypes.find((r) => r.id === t);
    if (!e) return this.notify(h("Unknown block type {id}", { id: t }), "error");
    this.setEditor(new ns(Xr(e), Qe(this.catalog))), this.typeEdit = e;
    const s = ((a = e.used_by) == null ? void 0 : a.plans.length) ?? 0;
    this.notify(
      s === 1 ? h("Editing block type “{name}” – saving changes the plan that uses it", { name: e.name }) : s ? h("Editing block type “{name}” – saving changes {n} plans that use it", { name: e.name, n: s }) : ""
    );
  }
  /** Save the open type sheet; a change that breaks plans or types is only saved after confirming. */
  async saveTypeSheet() {
    var i;
    const t = this.editor, e = this.typeEdit;
    if (!t || !e) return;
    const { type: s, problems: n } = Zr(t.model.plan, t.model.catalog, e);
    if (n.length) return this.notify(n.join(" · "), "error");
    try {
      let a;
      try {
        a = await this.api.saveType(s, e.rev);
      } catch (l) {
        if (!(l instanceof je) || l.code !== "type_impact" || !l.impact) throw l;
        const c = Yr(l.impact, (p) => this.planName(p)), d = `${h("This change breaks:")}
${c}

${h("Save anyway? Plans that no longer run keep running their last working version.")}`;
        if (!confirm(d)) return;
        a = await this.api.saveType(s, e.rev, !0);
      }
      t.model.plan.rev = a.rev, t.history.markSaved(), await this.refresh(), this.typeEdit = this.blockTypes.find((l) => l.id === a.id) ?? a;
      const r = ((i = this.typeEdit.used_by) == null ? void 0 : i.plans.length) ?? 0;
      this.notify(
        r === 1 ? h("Block type saved (revision {rev}), 1 plan uses it", { rev: a.rev }) : r ? h("Block type saved (revision {rev}), {n} plans use it", { rev: a.rev, n: r }) : h("Block type saved (revision {rev})", { rev: a.rev })
      );
    } catch (a) {
      this.fail(a);
    }
  }
  /** Save area ``frame`` as a new block type, optionally replacing the area with an instance. */
  async saveAreaAsType(t, e) {
    const s = this.editor;
    if (!s) return;
    const { type: n, problems: i } = Qn(s.model, t, e);
    if (i.length) return this.notify(i.join(" · "), "error");
    try {
      if (await this.api.saveType(n, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: a, id: r } = Gr(s.model, t, n);
        s.history.run(a), s.selection.set([r]);
      }
      this.notify(
        e.replace ? h("Block type “{name}” saved – the area is now one block, save the plan to keep it", { name: n.name }) : h("Block type “{name}” saved – it is in the library under “My blocks”", { name: n.name })
      );
    } catch (a) {
      this.fail(a);
    }
  }
  /** New name and description of a stored type (saved at once; the open sheet keeps its edits). */
  async setTypeMeta(t, e) {
    var n;
    const s = this.blockTypes.find((i) => i.id === t);
    if (s)
      try {
        const { ports: i, used_by: a, ...r } = s, l = await this.api.saveType({ ...r, name: e.name, desc: e.desc }, s.rev);
        this.closeDialog(), await this.refresh(), ((n = this.typeEdit) == null ? void 0 : n.id) === t && this.editor && (this.typeEdit = { ...this.typeEdit, name: l.name, desc: l.desc, rev: l.rev }, this.editor.model.plan.name = l.name, this.editor.model.plan.rev = l.rev), this.notify(h("Block type “{name}” saved", { name: l.name }));
      } catch (i) {
        this.fail(i);
      }
  }
  /** Delete a block type that nothing uses. */
  async deleteType(t) {
    var n, i, a, r;
    const e = this.blockTypes.find((l) => l.id === t);
    if (!e) return;
    const s = [...(((n = e.used_by) == null ? void 0 : n.plans) ?? []).map((l) => this.planName(l)), ...((i = e.used_by) == null ? void 0 : i.types) ?? []];
    if (s.length) return this.notify(h("“{name}” is used by {list} – remove its blocks there first", { name: e.name, list: s.join(", ") }), "error");
    if (confirm(h("Delete block type “{name}” permanently?", { name: e.name || t })))
      try {
        await this.api.deleteType(t);
        const l = ((a = this.typeEdit) == null ? void 0 : a.id) === t;
        l && ((r = this.editor) == null || r.history.markSaved()), await this.refresh(), l && (this.plans.length ? await this.open(this.plans[0].id) : this.newPlan()), this.notify(h("Block type deleted"));
      } catch (l) {
        this.fail(l);
      }
  }
  /** Write queued reference renames into the other plans (each plan saved once). */
  async saveRefRenames(t) {
    let e = 0;
    for (const s of new Set(t.map((n) => n.plan_id))) {
      const n = await this.api.getPlan(s), i = na(n, t.filter((a) => a.plan_id === s));
      i && await this.api.savePlan(n, n.rev ?? 0), e += i;
    }
    return e;
  }
  /** Switch to online mode: subscribe to live values of the saved plan. */
  async goOnline() {
    const t = this.editor;
    if (!t || this.live) return;
    const e = t.model.plan.id;
    if (!this.plans.some((n) => n.id === e)) return this.notify(h("Save the plan first"), "error");
    const s = new hr();
    this.dialog = null;
    try {
      const n = await this.api.subscribeLive(e, (i) => {
        s.apply(i), this.live === s && (this.liveVersion = s.version, s.deleted && (this.stopLive(), this.notify(h("Plan was deleted"), "error")));
      });
      if (this.editor !== t) return n();
      this.liveUnsub = n, this.live = s, this.liveVersion = s.version, t.history.dirty ? this.notify(h("Unsaved changes: live values show the saved version"), "error") : s.status === "fallback" ? this.notify(h("This version does not run – live values of the last working version"), "error") : s.status !== "running" && this.notify(h("Plan is not running – no live values"));
    } catch (n) {
      this.fail(n);
    }
  }
  stopLive() {
    var t;
    (t = this.liveUnsub) == null || t.call(this), this.liveUnsub = void 0, this.live = void 0;
  }
  async setForce(t, e, s) {
    const n = this.editor;
    if (!(!n || !this.live))
      try {
        const i = await this.api.force(n.model.plan.id, t, e, s), a = this.live;
        if (!a) return;
        a.apply({ forces: i, removed: { forces: [...a.forces.keys()].filter((r) => !(r in i)) } }), this.liveVersion = a.version;
      } catch (i) {
        this.fail(i);
      }
  }
  /** Persisted manual mode from the online popup; updates the local plan without dirtying it. */
  async setHand(t, e, s) {
    var i, a, r;
    const n = this.editor;
    if (n) {
      if (n.history.dirty) return this.notify(h("Save first: manual mode changes the saved plan"), "error");
      try {
        const l = await this.api.hand(n.model.plan.id, t, e, s), c = n.model.block(t);
        if (n.model.plan.rev = l.rev, c) {
          const d = { ...c.hand };
          l.hand ? d[e] = l.hand : delete d[e], Object.keys(d).length ? c.hand = d : delete c.hand;
        }
        this.requestUpdate(), (a = (i = this.shadowRoot) == null ? void 0 : i.querySelector("yaac-canvas")) == null || a.requestUpdate(), this.notify((r = l.hand) != null && r.on ? h("{port} in manual mode", { port: `${t}.${e}` }) : h("{port} back to automatic", { port: `${t}.${e}` })), await this.refresh();
      } catch (l) {
        this.fail(l);
      }
    }
  }
  async releaseAll() {
    const t = this.live;
    if (t)
      for (const e of [...t.forces.keys()]) {
        const s = e.lastIndexOf(".");
        await this.setForce(e.slice(0, s), e.slice(s + 1), null);
      }
  }
  async toggleEnabled() {
    const t = this.editor, e = this.plans.find((s) => s.id === (t == null ? void 0 : t.model.plan.id));
    if (!(!t || !e))
      try {
        const s = await this.api.enablePlan(e.id, !e.enabled);
        t.model.plan.enabled = s.enabled, await this.refresh();
      } catch (s) {
        this.fail(s);
      }
  }
  /** Online: send the edited block to the running plan (live when possible), undo on error. */
  async tuneBlock(t) {
    const e = this.editor, s = e == null ? void 0 : e.model.block(t);
    if (!(!e || !s || !this.live)) {
      try {
        const n = await this.api.tune(
          e.model.plan.id,
          t,
          { params: s.params, comment: s.comment ?? "", expose: s.expose ?? {}, hand: s.hand ?? {}, retain: s.retain !== !1 },
          e.model.plan.rev
        );
        e.model.plan.rev = n.rev, e.history.markSaved(), this.notify(n.live ? h("{id}: applied (live)", { id: t }) : h("{id}: applied, plan restarted", { id: t })), await this.refresh();
      } catch (n) {
        e.undo(), e.history.markSaved(), this.fail(n);
      }
      this.requestUpdate();
    }
  }
  editBlock(t) {
    var e, s;
    if (this.live && ((e = this.editor) != null && e.history.dirty)) return this.notify(h("Unsaved changes: switch to edit mode and save first"), "error");
    t && ((s = this.editor) != null && s.model.block(t)) && (this.dialog = { kind: "block", id: t });
  }
  closeDialog() {
    var t;
    this.dialog = null, (t = this.canvas) == null || t.focus();
  }
  renderDialog() {
    var r, l, c;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "refRename")
      return $`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(d) => {
        const p = d.detail.map((m) => ({ plan_id: m.plan_id, block_id: m.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, p), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "plan")
      return $`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((d) => d.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((d) => d.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(d) => {
        t.setPlanSettings(d.detail), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const d = t.model.block(e.frame), p = ((d == null ? void 0 : d.comment) ?? "").split(/\r?\n/)[0].trim();
      return $`<yaac-type-dialog mode="area" .typeName=${p} .taken=${this.blockTypes.map((m) => m.id)}
        .problems=${(m) => Qn(t.model, e.frame, m).problems}
        @close=${() => this.closeDialog()}
        @apply=${(m) => this.saveAreaAsType(e.frame, m.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const d = this.blockTypes.find((p) => p.id === e.id);
      return d ? $`<yaac-type-dialog mode="edit" .typeId=${d.id} .typeName=${d.name} .desc=${d.desc ?? ""}
        .usedBy=${[...(((r = d.used_by) == null ? void 0 : r.plans) ?? []).map((p) => this.planName(p)), ...((l = d.used_by) == null ? void 0 : l.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(p) => this.setTypeMeta(d.id, p.detail)}></yaac-type-dialog>` : "";
    }
    const s = t.model.block(e.id), n = s && t.model.catalog.get(s.type);
    if (!s || !n) return "";
    const i = new Set(t.model.plan.wires.filter((d) => d.to[0] === s.id).map((d) => d.to[1])), a = {};
    if (this.live)
      for (const d of t.model.plan.wires.filter((p) => p.to[0] === s.id)) {
        const p = this.live.value(d.from[0], d.from[1]);
        typeof p == "number" && (a[d.to[1]] = p);
      }
    return $`<yaac-block-dialog .block=${s} .refNames=${ia(t.refs)} .entry=${n} .wired=${i} .states=${((c = this.hass) == null ? void 0 : c.states) ?? {}} .liveInputs=${a}
      .idError=${this.live ? void 0 : (d) => Wi(t.model, s.id, d)}
      ?typeActions=${!this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: s.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(s.type.slice(Ae.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(d) => {
      var u;
      const p = String(s.params.name ?? ""), m = String(((u = d.detail.params) == null ? void 0 : u.name) ?? p), f = m !== p ? ea(t.refs, t.model.plan, s.id, p) : [];
      if (f.length) {
        this.dialog = { kind: "refRename", id: s.id, patch: d.detail, from: p, to: m, links: f };
        return;
      }
      const y = t.updateBlock(s.id, d.detail);
      this.closeDialog(), y && this.live && this.tuneBlock(s.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav() {
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = [...this.plans];
    if (t && !this.typeEdit && !s.some((r) => r.id === e) && s.push({ id: e, name: `${t.model.plan.name} (${h("new")})`, group: t.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen)
      return $`<nav class="nav closed"><button class="navbtn" title=${h("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${h("Plans")}</span></nav>`;
    const n = !!this.live, i = s.find((r) => r.id === this.dragPlan), a = (r) => ({
      kind: "plan",
      plan: r,
      current: r.id === e,
      saved: this.plans.some((l) => l.id === r.id),
      online: n
    });
    return $`<nav class="nav" @contextmenu=${(r) => this.openNavMenu(r, { kind: "empty" })}>
      <div class="navhead"><span>${h("Plans")}</span><button class="navbtn" title=${h("Collapse navigator")} @click=${() => this.toggleNav()}>«</button></div>
      <div class="navtree">
      ${Qo(s).map(
      (r) => {
        var l;
        return $`<details open class=${this.dropGroup === r.group ? "drop" : ""}
            @dragover=${(c) => {
          !i || di(i, r.group) === null || (c.preventDefault(), c.dataTransfer.dropEffect = "move", this.dropGroup = r.group);
        }}
            @dragleave=${(c) => {
          !c.currentTarget.contains(c.relatedTarget) && this.dropGroup === r.group && (this.dropGroup = "");
        }}
            @drop=${(c) => {
          c.preventDefault(), this.dropOnGroup(r.group);
        }}>
          <summary @contextmenu=${(c) => this.openNavMenu(c, { kind: "group", group: r.group })}>${((l = this.renaming) == null ? void 0 : l.kind) === "group" && this.renaming.key === r.group ? this.renameInput(r.group, (c) => this.renameGroup(r.group, c)) : h(r.group)}</summary>
          ${r.plans.map((c) => {
          var y;
          const d = c.id === e, p = d ? t.sheets : Ht(c), m = (d ? t.model.plan.name : c.name) || c.id, f = ((y = this.renaming) == null ? void 0 : y.kind) === "plan" && this.renaming.key === c.id;
          return $`<div class="plan ${d ? "on" : ""} ${this.dragPlan === c.id ? "dragging" : ""}" title=${pi(c) || h(hi[c.status] ?? c.status)}
                draggable=${f ? "false" : "true"}
                @dragstart=${(u) => {
            u.dataTransfer.setData("application/x-yaac-plan", c.id), u.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = c.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !d && !f && this.open(c.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: c.id }}
                @contextmenu=${(u) => this.openNavMenu(u, a(c))}>
                <span class="led ${c.status}"></span>${f ? this.renameInput(m, (u) => this.renamePlan(c.id, u)) : m}</div>
              ${p.length > 1 || d ? p.map(
            (u) => $`<div class="sheet ${d && t.sheet === u.id ? "on" : ""}"
                      @contextmenu=${(b) => this.openNavMenu(b, a(c))}
                      @click=${() => this.gotoSheet(c.id, u.id)}>${u.name}</div>`
          ) : ""}`;
        })}</details>`;
      }
    )}
      ${this.blockTypes.length ? $`<details open class="types">
            <summary>${h("My blocks")}</summary>
            ${this.blockTypes.map((r) => {
      var d, p;
      const l = ((d = this.typeEdit) == null ? void 0 : d.id) === r.id, c = ((p = r.used_by) == null ? void 0 : p.plans.length) ?? 0;
      return $`<div class="plan ${l ? "on" : ""}" title=${`${r.desc || r.id}
${c === 1 ? h("Used by 1 plan") : h("Used by {n} plans", { n: c })}`}
                @click=${() => !l && this.openType(r.id)}
                @contextmenu=${(m) => this.openNavMenu(m, { kind: "type", type: r, current: l })}>
                <span class="led type"></span>${r.name || r.id}</div>`;
    })}</details>` : ""}
      ${i ? $`<div class="newgroup ${this.dropGroup === Ie ? "drop" : ""}"
            @dragover=${(r) => {
      r.preventDefault(), this.dropGroup = Ie;
    }}
            @dragleave=${() => this.dropGroup === Ie && (this.dropGroup = "")}
            @drop=${(r) => {
      r.preventDefault(), this.dropOnGroup(Ie);
    }}>+ ${h("Drop here for a new group")}</div>` : ""}
      </div>
    </nav>`;
  }
  /** Inline name field in the navigator: Enter or leaving it commits, Escape cancels. */
  renameInput(t, e) {
    let s = !1;
    const n = (i) => {
      s || (s = !0, this.renaming = null, i !== null && i.trim() && i.trim() !== t && e(i.trim()));
    };
    return $`<input class="ren" .value=${t} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
      @click=${(i) => i.stopPropagation()} @dblclick=${(i) => i.stopPropagation()}
      @keydown=${(i) => {
      i.stopPropagation(), i.key === "Enter" ? n(i.target.value) : i.key === "Escape" && n(null);
    }}
      @blur=${(i) => n(i.target.value)} />`;
  }
  openNavMenu(t, e) {
    var s, n;
    (n = (s = t.target).closest) != null && n.call(s, "input") || (t.preventDefault(), t.stopPropagation(), this.navCtx = { x: t.clientX, y: t.clientY, target: e });
  }
  renderNavMenu() {
    const t = this.navCtx;
    if (!t) return "";
    const e = (s) => {
      s.preventDefault(), this.navCtx = null;
    };
    return $`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" style="left:${t.x}px;top:${t.y}px"
        @keydown=${(s) => s.key === "Escape" && e(s)}>
        ${_l(t.target).map(
      (s) => s ? $`<button role="menuitem" class=${s.danger ? "danger" : ""} ?disabled=${s.disabled}
                @click=${() => void this.navAction(s.action, t.target)}>${h(s.label)}</button>` : $`<hr />`
    )}
      </div>`;
  }
  /** Keep the context menu inside the window and focus its first entry; focus a new rename field. */
  updated(t) {
    var n;
    if (t.has("renaming") && this.renaming) {
      const i = this.renderRoot.querySelector(".nav input.ren");
      i == null || i.focus(), i == null || i.select();
    }
    if (!t.has("navCtx") || !this.navCtx) return;
    const e = this.renderRoot.querySelector(".ctxmenu");
    if (!e) return;
    const s = e.getBoundingClientRect();
    s.right > innerWidth - 4 && (e.style.left = `${Math.max(4, innerWidth - s.width - 4)}px`), s.bottom > innerHeight - 4 && (e.style.top = `${Math.max(4, innerHeight - s.height - 4)}px`), (n = e.querySelector("button:not([disabled])")) == null || n.focus();
  }
  async navAction(t, e) {
    var a;
    if (this.navCtx = null, e.kind === "type") {
      t === "open" ? await this.openType(e.type.id) : t === "settings" ? this.dialog = { kind: "typeSettings", id: e.type.id } : t === "delete" && await this.deleteType(e.type.id);
      return;
    }
    if (e.kind !== "plan") {
      t === "new" ? this.newPlan(e.kind === "group" ? rs(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
      return;
    }
    const { plan: s, current: n } = e, i = async () => n ? this.editor.model.toJSON() : await this.api.getPlan(s.id);
    try {
      switch (t) {
        case "open":
          return await this.open(s.id);
        case "rename":
          this.renaming = { kind: "plan", key: s.id };
          return;
        case "settings":
          n || await this.open(s.id), ((a = this.editor) == null ? void 0 : a.model.plan.id) === s.id && (this.dialog = { kind: "plan" });
          return;
        case "duplicate":
          return this.loadUnsaved(ci(await i(), this.plans.map((r) => r.id)), h("Copy created – save to create it"));
        case "export":
          return this.download(await i());
        case "enable":
        case "disable": {
          const r = await this.api.enablePlan(s.id, t === "enable");
          return n && (this.editor.model.plan.enabled = r.enabled), await this.refresh(), this.notify(r.enabled ? h("Plan enabled") : h("Plan disabled"));
        }
        case "delete":
          return n ? await this.deleteCurrent() : confirm(h("Delete plan “{name}” permanently?", { name: s.name || s.id })) ? (await this.api.deletePlan(s.id), await this.refresh(), this.notify(h("Plan deleted"))) : void 0;
      }
    } catch (r) {
      this.fail(r);
    }
  }
  /** Rename or move a plan: saved plans via the backend (no restart), the open unsaved one in the editor. */
  async setMeta(t, e) {
    const s = this.editor, n = (s == null ? void 0 : s.model.plan.id) === t ? s : void 0;
    if (!this.plans.some((a) => a.id === t)) {
      n == null || n.setPlanSettings(e);
      return;
    }
    const i = await this.api.setPlanMeta(t, e);
    if (n) {
      const a = n.model.plan;
      e.name !== void 0 && (a.name = i.name), e.group !== void 0 && (a.group = i.group || void 0), a.rev = i.rev;
    }
  }
  async renamePlan(t, e) {
    try {
      await this.setMeta(t, { name: e }), await this.refresh();
    } catch (s) {
      this.fail(s);
    }
  }
  async renameGroup(t, e) {
    const s = Al(this.plans, t, e), n = this.editor;
    try {
      for (const i of s) await this.setMeta(i, { group: rs(e) });
      n && !this.plans.some((i) => i.id === n.model.plan.id) && ys(n.model.plan) === t && n.setPlanSettings({ group: rs(e) }), await this.refresh();
    } catch (i) {
      this.fail(i), await this.refresh();
    }
  }
  async dropOnGroup(t) {
    var i, a;
    const e = this.dragPlan;
    this.dragPlan = this.dropGroup = "";
    const s = this.plans.find((r) => r.id === e) ?? (((i = this.editor) == null ? void 0 : i.model.plan.id) === e ? this.editor.model.plan : void 0);
    if (!s) return;
    if (t === Ie) {
      const r = (a = prompt(h("Name of the new group"))) == null ? void 0 : a.trim();
      if (!r) return;
      t = r;
    }
    const n = di(s, t);
    if (n !== null)
      try {
        await this.setMeta(e, { group: n }), await this.refresh(), this.notify(h("“{name}” moved to {group}", { name: s.name || e, group: h(n || Nt) }));
      } catch (r) {
        this.fail(r);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? Ml(this.haLog, t.model.plan.blocks) : [];
  }
  /** Warning sign at the top right of the canvas; click lists the log entries of this plan's entities. */
  renderLog() {
    const t = this.editor, e = this.logHits;
    if (!t || !e.length) return "";
    const s = t.model.plan.id, n = this.logSeen[s] ?? 0, i = Sl(e, n), a = El(i ? e.filter((d) => d.entry.timestamp > n) : e), r = i ? a === "ERROR" || a === "CRITICAL" ? "error" : "warning" : "seen", l = (d) => {
      const p = new Date(d * 1e3);
      return p.toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? p.toLocaleTimeString() : p.toLocaleString();
    }, c = (d) => {
      const p = [];
      let m = fo(d.entry).trim();
      for (; ; ) {
        let f = -1, y = "";
        for (const u of d.entities) {
          const b = m.indexOf(u);
          b >= 0 && (f < 0 || b < f) && ([f, y] = [b, u]);
        }
        if (f < 0) break;
        p.push(m.slice(0, f), $`<mark>${y}</mark>`), m = m.slice(f + y.length);
      }
      return p.push(m), p;
    };
    return $`<button class="logbtn ${r}" title=${h("Home Assistant log entries about entities of this plan")}
        @click=${() => this.logOpen = !this.logOpen}>${nt("warning")}
        ${i ? $`<span class="n"><span>${i}</span></span>` : $`<span>${e.length}</span>`}</button>
      ${this.logOpen ? $`<div class="logpop">
            <header>${h("HA log for this plan")}<span class="sp"></span>
              <button title=${h("Load the log again")} @click=${() => void this.loadLog()}>${h("Refresh")}</button>
              <button ?disabled=${!i} @click=${() => this.markLogSeen(s, e)}>${h("Mark as read")}</button>
              <button title=${h("Close")} @click=${() => this.logOpen = !1}>✕</button></header>
            ${e.map(
      (d) => $`<div class="logitem ${d.entry.timestamp > n ? "new" : ""}" title=${h("Click to select the block")}
                @click=${() => this.showLogBlocks(d)}>
                <div class="meta"><span class="lvl ${d.entry.level.toUpperCase()}">${d.entry.level}</span>
                  <span>${l(d.entry.timestamp)}</span>${(d.entry.count ?? 1) > 1 ? $`<span>${h("{n}×", { n: d.entry.count ?? 1 })}</span>` : ""}
                  <span>${d.entry.name}</span></div>
                <div class="msg">${c(d)}</div></div>`
    )}
            <div class="hint">${h("Warnings and errors since the last Home Assistant start that name an entity of this plan.")}</div>
          </div>` : ""}`;
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((s) => s.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var i;
    const e = this.editor, s = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !s) return;
    const n = Pt(e.model.plan, s);
    e.setSheet(n), e.selection.set(t.blocks.filter((a) => {
      const r = e.model.block(a);
      return !!r && Pt(e.model.plan, r) === n;
    })), (i = this.canvas) == null || i.focus();
  }
  toggleNav() {
    this.navOpen = !this.navOpen, localStorage.setItem("yaac-nav", this.navOpen ? "1" : "0");
  }
  async gotoSheet(t, e, s) {
    var i;
    ((i = this.editor) == null ? void 0 : i.model.plan.id) !== t && await this.open(t);
    const n = this.editor;
    !n || n.model.plan.id !== t || (n.setSheet(e), s && n.selection.set([s]), this.fitSoon());
  }
  fitSoon() {
    requestAnimationFrame(() => {
      var t;
      return (t = this.renderRoot.querySelector("yaac-canvas")) == null ? void 0 : t.fit();
    });
  }
  /** Sheet tabs under the canvas; drop selected blocks on a tab to move them. */
  renderTabs(t, e) {
    const s = /* @__PURE__ */ new Map();
    for (const n of t.model.plan.blocks) s.set(Pt(t.model.plan, n), (s.get(Pt(t.model.plan, n)) ?? 0) + 1);
    return $`<div class="tabs">
      ${t.sheets.map(
      (n, i) => $`<div class="tab ${t.sheet === n.id ? "on" : ""} ${this.dropSheet === n.id ? "drop" : ""}"
          title=${e ? n.name : h("Click: show · double-click: rename")}
          @click=${() => {
        t.setSheet(n.id), this.fitSoon();
      }}
          @dblclick=${() => !e && this.renameSheet(t, n.id)}>
          ${n.name}<span class="n">${s.get(n.id) ?? 0}</span>
          ${!e && t.sheet === n.id && t.sheets.length > 1 ? $`<span class="tb" title=${h("Move left")} @click=${(a) => this.sheetOp(a, () => i > 0 && t.moveSheet(n.id, -1))}>‹</span>
                <span class="tb" title=${h("Move right")} @click=${(a) => this.sheetOp(a, () => t.moveSheet(n.id, 1))}>›</span>
                <span class="tb" title=${h("Delete empty sheet")} @click=${(a) => this.sheetOp(a, () => {
        const r = t.removeSheet(n.id);
        r && this.notify(r, "error");
      })}>×</span>` : ""}</div>`
    )}
      ${e ? "" : $`<button title=${h("Add sheet")} @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>`}
      ${!e && t.selection.size && t.sheets.length > 1 ? $`<select title=${h("Move selection to another sheet")} @change=${(n) => {
      const i = n.target.value;
      n.target.value = "";
      const a = i && t.moveSelectionToSheet(i);
      a && this.notify(a, "error"), this.requestUpdate();
    }}>
            <option value="">${h("Move selection to …")}</option>
            ${t.sheets.filter((n) => n.id !== t.sheet).map((n) => $`<option value=${n.id}>${n.name}</option>`)}
          </select>` : ""}
    </div>`;
  }
  renameSheet(t, e) {
    const s = t.sheets.find((i) => i.id === e), n = prompt(h("Sheet name"), (s == null ? void 0 : s.name) ?? "");
    n !== null && t.renameSheet(e, n), this.requestUpdate();
  }
  arrange() {
    var e;
    const t = (e = this.editor) == null ? void 0 : e.arrange();
    if (!t) return this.notify(h("Nothing to arrange"), "error");
    this.notify(h("Arrangement {i}/{n}: {name}", { i: t.i + 1, n: t.n, name: h(t.name) })), this.fitSoon();
  }
  sheetOp(t, e) {
    t.stopPropagation(), e(), this.requestUpdate();
  }
  notify(t, e = "ok") {
    this.message = t, this.messageKind = e, clearTimeout(this.messageTimer), t && (this.messageTimer = window.setTimeout(() => this.message = "", e === "error" ? 8e3 : 3e3));
  }
  fail(t) {
    if (!(t instanceof je)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? h("Conflict: the plan was changed elsewhere – please reload") : t.errors.length && t.message !== t.errors.join("; ") ? `${t.message}: ${t.errors.join("; ")}` : t.message;
    this.notify(e, "error");
  }
  render() {
    var c, d, p, m, f;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((y) => y.id === e), n = (s == null ? void 0 : s.status) ?? "new", i = !!this.live, a = ((c = this.live) == null ? void 0 : c.forces.size) ?? 0, r = [...(((d = this.live) == null ? void 0 : d.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([y, u]) => `${y} = ${u}`).join(`
`), l = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    return $`
      <div class="toolbar">
        <div class="brand"><span class="logo">${nt("logo", 18)}</span><span>YAAC</span></div>
        <div class="select">
          <select title=${h("Choose plan")} @change=${(y) => this.open(y.target.value)}>
            ${this.plans.map(
      (y) => $`<option value=${y.id} ?selected=${y.id === e}>${(y.id === e ? t.model.plan.name : y.name) || y.id}</option>`
    )}
            ${t && !s ? $`<option selected value="">${this.typeEdit ? `${h("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${h("new")})`}</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title=${h("New plan")} ?disabled=${i} @click=${() => this.newPlan()}>${nt("file")}<span class="label">${h("New")}</span></button>
          <button title=${h("Duplicate")} ?disabled=${!t || i || !!this.typeEdit} @click=${() => this.duplicate()}>${nt("copy")}</button>
          <button title=${h("Export as JSON")} ?disabled=${!t || !!this.typeEdit} @click=${() => this.exportCurrent()}>${nt("download")}</button>
          <button title=${h("Import JSON")} ?disabled=${i} @click=${() => this.importFile()}>${nt("upload")}</button>
          <button title=${this.typeEdit ? h("Delete block type") : h("Delete plan")} ?disabled=${!t || i}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${nt("trash")}</button>
          <button title=${this.typeEdit ? h("Block type settings") : h("Plan settings")} ?disabled=${!t || i}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${nt("gear")}</button>
        </div>
        <div class="group">
          <button title=${h("Undo (Ctrl+Z)")} ?disabled=${i || !(t != null && t.history.canUndo)} @click=${() => t == null ? void 0 : t.undo()}>${nt("undo")}</button>
          <button title=${h("Redo (Ctrl+Y)")} ?disabled=${i || !(t != null && t.history.canRedo)} @click=${() => t == null ? void 0 : t.redo()}>${nt("redo")}</button>
          <button title=${h("Properties (double-click, Enter)")} ?disabled=${i || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${nt("sliders")}</button>
          <button title=${h("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${i || !t}
            @click=${() => this.arrange()}>${nt("layout")}<span class="label">${h("Arrange")}</span></button>
          <button title=${h("Save selection as snippet")} ?disabled=${i || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${nt("snippet")}</button>
          <button title=${h("Delete selection (Del)")} ?disabled=${i || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${nt("trash")}
          </button>
        </div>
        <div class="mode">
          <button class=${i ? "" : "on"} title=${h("Edit")} ?disabled=${!t} @click=${() => this.stopLive()}>
            ${nt("edit")}<span class="label">Edit</span></button>
          <button class="${i ? "on online" : ""}" ?disabled=${!t || !s}
            title=${s ? h("Online: live values, click an output to force it") : this.typeEdit ? h("A block type runs inside the plans that use it") : h("Save the plan first")}
            @click=${() => this.goOnline()}>${nt("play")}<span class="label">Online</span></button>
        </div>
        ${i && s ? $`<button title=${s.enabled ? h("Stop plan") : h("Start plan")} @click=${() => this.toggleEnabled()}>
              ${s.enabled ? h("Stop") : h("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${a ? $`<span class="chip forces" title="${r}\n${h("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${a === 1 ? h("1 force active") : h("{n} forces active", { n: a })}</span>` : ""}
        ${t ? $`${this.typeEdit ? $`<span class="chip" title=${this.typeEdit.desc ?? ""}>${h("Block type")} · ${(((p = this.typeEdit.used_by) == null ? void 0 : p.plans.length) ?? 0) === 1 ? h("used by 1 plan") : h("used by {n} plans", { n: ((m = this.typeEdit.used_by) == null ? void 0 : m.plans.length) ?? 0 })}</span>` : $`<span class="chip ${n}" title=${pi(s)}><span class="led"></span>${h(hi[n] ?? n)}</span>`}
              ${i && ((f = this.live) != null && f.load) ? $`<span class="chip count" title=${dr(this.live.load)}>${cr(this.live.load)}</span>` : ""}
              <span class="chip count">${h("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        <button title=${h(Bl[this.themeMode])} @click=${() => this.toggleTheme()}>${nt(l)}</button>
        <span class="divider"></span>
        <button class="primary" title=${h("Save (Ctrl+S)")} ?disabled=${!t} @click=${() => this.save()}>
          ${nt("save")}<span class="label">${h("Save")}</span>${t != null && t.history.dirty ? $`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main ${i ? "online" : ""}" @yaac-force=${(y) => this.setForce(y.detail.id, y.detail.port, y.detail.value)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-ref-jump=${(y) => this.jumpRef(y.detail.id)}
        @yaac-tune=${(y) => this.tuneBlock(y.detail.id)}
        @yaac-hand=${(y) => this.setHand(y.detail.id, y.detail.port, y.detail.change)} @yaac-edit-block=${(y) => this.editBlock(y.detail.id)}
        @keydown=${(y) => {
      (y.ctrlKey || y.metaKey) && y.key.toLowerCase() === "s" && !i && (y.preventDefault(), this.save());
    }}>
        ${this.renderNav()}
        ${i ? "" : $`<yaac-library .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-snippet-insert=${(y) => this.insertSnippet(y.detail.id)}
          @yaac-snippet-delete=${(y) => this.deleteSnippet(y.detail.id)}
          @yaac-type-open=${(y) => this.openType(y.detail.id)}></yaac-library>`}
        <div class="work">
          ${this.renderLog()}
          <yaac-canvas .editor=${t} .live=${this.live} .liveVersion=${this.liveVersion}
            @yaac-snippet-inserted=${(y) => this.snippetInserted(y.detail.name, y.detail.ids)}></yaac-canvas>
          ${t ? this.renderTabs(t, i) : ""}
        </div>
        ${this.renderDialog()}${this.renderNavMenu()}
        ${this.message ? $`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
un.styles = [
  Tl,
  Wt`
      :host { display: flex; flex-direction: column; height: 100vh; height: 100dvh; box-sizing: border-box; overflow: hidden; color: var(--yaac-text);
        font: 14px var(--yaac-font); background: var(--yaac-bg); -webkit-font-smoothing: antialiased; }
      .toolbar { display: flex; align-items: center; gap: 8px; height: 56px; padding: 0 12px; flex-shrink: 0;
        position: relative; z-index: 1; background: var(--yaac-surface); border-bottom: 1px solid var(--yaac-border);
        box-shadow: 0 1px 3px var(--yaac-shadow); }
      .brand { display: flex; align-items: center; gap: 10px; padding-right: 6px; font-weight: 650; letter-spacing: 0.02em; }
      .logo { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 9px; color: #fff;
        background: linear-gradient(135deg, var(--yaac-accent), var(--yaac-accent-2));
        box-shadow: 0 2px 8px color-mix(in srgb, var(--yaac-accent) 35%, transparent); }
      .group { display: flex; align-items: center; gap: 2px; padding: 3px; border-radius: 11px; background: var(--yaac-surface-2); }
      .divider { width: 1px; height: 24px; background: var(--yaac-border); margin: 0 4px; }
      button { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center;
        gap: 6px; height: 32px; min-width: 32px; padding: 0 8px; border-radius: 8px; cursor: pointer;
        color: var(--yaac-muted); font: 500 13px var(--yaac-font); transition: background 0.12s, color 0.12s; }
      button:hover:not(:disabled) { background: var(--yaac-surface-hover); color: var(--yaac-text); }
      button:focus-visible { outline: 2px solid var(--yaac-accent); outline-offset: 1px; }
      button:disabled { opacity: 0.35; cursor: default; }
      button.primary { height: 36px; padding: 0 14px; border-radius: 10px; color: var(--yaac-accent-text);
        background: var(--yaac-accent); box-shadow: 0 1px 2px var(--yaac-shadow); }
      button.primary:hover:not(:disabled) { background: var(--yaac-accent); color: var(--yaac-accent-text); filter: brightness(1.1); }
      .dirty { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
      .select { position: relative; display: flex; align-items: center; }
      select { appearance: none; height: 36px; max-width: 260px; padding: 0 32px 0 12px; border-radius: 10px;
        border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text);
        font: 500 14px var(--yaac-font); cursor: pointer; outline: none; }
      select:focus { border-color: var(--yaac-accent); }
      option { background: var(--yaac-surface); color: var(--yaac-text); }
      .select::after { content: ""; position: absolute; right: 13px; top: 13px; width: 6px; height: 6px; pointer-events: none;
        border-right: 2px solid var(--yaac-muted); border-bottom: 2px solid var(--yaac-muted); transform: rotate(45deg); }
      .spacer { flex: 1; }
      .chip { display: inline-flex; align-items: center; gap: 7px; height: 28px; padding: 0 11px; border-radius: 14px;
        font-size: 12px; font-weight: 500; white-space: nowrap; color: var(--yaac-muted); background: var(--yaac-surface-2); }
      .chip .led { width: 8px; height: 8px; border-radius: 50%; background: var(--yaac-muted); }
      .chip.running .led { background: var(--yaac-ok); box-shadow: 0 0 0 3px color-mix(in srgb, var(--yaac-ok) 25%, transparent); }
      .chip.error { color: var(--yaac-error); }
      .chip.error .led { background: var(--yaac-error); }
      .chip.fallback { color: var(--yaac-warn); }
      .chip.fallback .led { background: var(--yaac-warn); }
      .toast { position: absolute; left: 50%; bottom: 20px; transform: translateX(-50%); z-index: 2; max-width: 70%;
        padding: 10px 16px; border-radius: 12px; font-size: 13px; color: #fff; background: var(--yaac-toast);
        box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); animation: pop 0.18s ease-out; }
      .toast.error { background: #b91c1c; }
      @keyframes pop { from { opacity: 0; transform: translate(-50%, 8px); } }
      .mode { display: flex; padding: 3px; border-radius: 11px; background: var(--yaac-surface-2); }
      .mode button { height: 30px; padding: 0 12px; }
      .mode button.on { background: var(--yaac-surface); color: var(--yaac-text); box-shadow: 0 1px 2px var(--yaac-shadow); }
      .mode button.on.online { color: var(--yaac-ok); }
      .chip.forces { color: #fff; background: var(--yaac-force); cursor: pointer; }
      .chip.forces:hover { filter: brightness(1.1); }
      .main.online { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--yaac-ok) 55%, transparent); }
      .main { display: flex; flex: 1; min-height: 0; position: relative; overflow: hidden; }
      yaac-canvas { flex: 1; }
      .work { display: flex; flex-direction: column; flex: 1; min-width: 0; position: relative; }
      .logbtn { position: absolute; top: 10px; right: 12px; z-index: 5; display: flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px;
        border-radius: 15px; border: 1px solid var(--yaac-border); background: var(--yaac-surface); color: var(--yaac-muted); cursor: pointer;
        font: 600 12.5px var(--yaac-font, system-ui, sans-serif); box-shadow: 0 4px 14px var(--yaac-shadow); }
      .logbtn svg { width: 16px; height: 16px; }
      .logbtn.warning { color: var(--yaac-warn, #d97706); border-color: color-mix(in srgb, var(--yaac-warn, #d97706) 55%, transparent); }
      .logbtn.error { color: var(--yaac-error); border-color: color-mix(in srgb, var(--yaac-error) 55%, transparent); }
      .logbtn.seen { color: var(--yaac-muted); border-color: var(--yaac-border); }
      .logbtn .n { min-width: 18px; height: 18px; padding: 0 4px; box-sizing: border-box; border-radius: 9px; background: currentColor; display: grid; place-items: center; }
      .logbtn .n span { color: var(--yaac-surface); font-size: 11px; }
      .logpop { position: absolute; top: 46px; right: 12px; z-index: 6; width: min(560px, calc(100% - 24px)); max-height: 60%; overflow: auto;
        border-radius: 12px; background: var(--yaac-surface); box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); font-size: 12.5px; }
      .logpop header { position: sticky; top: 0; display: flex; align-items: center; gap: 8px; padding: 10px 12px; background: var(--yaac-surface);
        border-bottom: 1px solid var(--yaac-border); font-weight: 700; font-size: 13px; }
      .logpop header .sp { flex: 1; }
      .logpop header button { height: 26px; padding: 0 10px; font-size: 12px; }
      .logitem { padding: 8px 12px; border-bottom: 1px solid var(--yaac-border); cursor: pointer; }
      .logitem:hover { background: var(--yaac-surface-2); }
      .logitem.new { box-shadow: inset 3px 0 0 var(--yaac-accent); }
      .logitem .meta { display: flex; gap: 8px; align-items: baseline; color: var(--yaac-muted); font-size: 11.5px; margin-bottom: 3px; }
      .logitem .lvl { font-weight: 700; }
      .logitem .lvl.ERROR, .logitem .lvl.CRITICAL { color: var(--yaac-error); }
      .logitem .lvl.WARNING { color: var(--yaac-warn, #d97706); }
      .logitem .msg { white-space: pre-wrap; word-break: break-word; font-family: var(--yaac-mono, ui-monospace, monospace); font-size: 11.5px; }
      .logitem .msg mark { background: color-mix(in srgb, var(--yaac-accent) 25%, transparent); color: inherit; border-radius: 3px; }
      .logpop .hint { padding: 8px 12px; color: var(--yaac-muted); font-size: 11.5px; }
      .work yaac-canvas { flex: 1; min-height: 0; }
      .nav { width: 210px; flex-shrink: 0; overflow: auto; padding: 8px 6px; font-size: 13px;
        border-right: 1px solid var(--yaac-border); background: var(--yaac-surface); }
      .nav.closed { width: 28px; padding: 6px 0; display: flex; flex-direction: column; align-items: center; gap: 10px; overflow: hidden; }
      .navlabel { writing-mode: vertical-rl; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
        color: var(--yaac-muted); cursor: default; }
      .navhead { display: flex; align-items: center; justify-content: space-between; padding: 0 2px 6px 6px; font-weight: 700; }
      .navbtn { height: 24px; min-width: 24px; padding: 0 4px; font-size: 14px; }
      .nav details { margin-bottom: 4px; }
      .nav summary { cursor: pointer; padding: 4px 6px; font-weight: 600; color: var(--yaac-muted); font-size: 12px;
        text-transform: uppercase; letter-spacing: 0.04em; list-style: none; }
      .nav { interpolate-size: allow-keywords; }
      .nav summary { list-style: none; }
      .nav summary::-webkit-details-marker { display: none; }
      .nav summary::before { content: "▸"; display: inline-block; width: 1em; transition: transform 0.2s ease; }
      .nav details[open] > summary::before { transform: rotate(90deg); }
      .nav details::details-content { block-size: 0; opacity: 0; overflow: hidden;
        transition: block-size 0.25s ease, opacity 0.25s ease, content-visibility 0.25s allow-discrete; }
      .nav details[open]::details-content { block-size: auto; opacity: 1; }
      .nav .sheet { animation: yaac-slide 0.2s ease; }
      @keyframes yaac-slide { from { opacity: 0; transform: translateY(-4px); } }
      @media (prefers-reduced-motion: reduce) {
        .nav details::details-content, .nav summary::before, .nav .sheet { transition: none; animation: none; }
      }
      .nav .plan { display: flex; align-items: center; gap: 6px; padding: 5px 8px; border-radius: 8px; cursor: pointer; }
      .nav .plan:hover { background: var(--yaac-surface-2); }
      .nav .plan.on { background: color-mix(in srgb, var(--yaac-accent) 15%, transparent); font-weight: 600; }
      .nav .led { width: 7px; height: 7px; border-radius: 50%; background: var(--yaac-muted); flex-shrink: 0; }
      .nav .led.running { background: var(--yaac-ok); }
      .nav .led.error { background: var(--yaac-error); }
      .nav .led.fallback { background: var(--yaac-warn); }
      .nav .led.type { border-radius: 2px; background: #5c6bc0; }
      .nav { display: flex; flex-direction: column; }
      .nav .navtree { flex: 1; }
      .nav details.drop > summary, .nav .newgroup.drop { outline: 2px dashed var(--yaac-accent); outline-offset: -2px; border-radius: 6px;
        background: color-mix(in srgb, var(--yaac-accent) 10%, transparent); }
      .nav .plan.dragging { opacity: 0.45; }
      .nav .newgroup { margin: 6px 2px; padding: 8px; border: 1px dashed var(--yaac-border); border-radius: 8px; color: var(--yaac-muted);
        font-size: 12px; text-align: center; }
      .nav input.ren { flex: 1; min-width: 0; height: 22px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-accent);
        background: var(--yaac-surface-2); color: var(--yaac-text); font: inherit; text-transform: none; letter-spacing: 0; outline: none; }
      .ctxback { position: fixed; inset: 0; z-index: 40; }
      .ctxmenu { position: fixed; z-index: 41; min-width: 190px; padding: 4px; border-radius: 10px; background: var(--yaac-surface);
        box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); display: flex; flex-direction: column; font-size: 13px; }
      .ctxmenu button { all: unset; box-sizing: border-box; padding: 7px 12px; border-radius: 7px; cursor: pointer; white-space: nowrap; }
      .ctxmenu button:hover:not([disabled]), .ctxmenu button:focus-visible { background: var(--yaac-surface-hover); }
      .ctxmenu button[disabled] { opacity: 0.4; cursor: default; }
      .ctxmenu button.danger { color: var(--yaac-error); }
      .ctxmenu hr { border: 0; border-top: 1px solid var(--yaac-border); margin: 4px 6px; }
      .nav .sheet { padding: 3px 8px 3px 26px; border-radius: 6px; cursor: pointer; color: var(--yaac-muted); }
      .nav .sheet:hover { background: var(--yaac-surface-2); }
      .nav .sheet.on { color: var(--yaac-accent); font-weight: 600; }
      .tabs { display: flex; align-items: center; gap: 2px; height: 34px; padding: 0 8px; flex-shrink: 0; overflow-x: auto;
        border-top: 1px solid var(--yaac-border); background: var(--yaac-surface); font-size: 13px; }
      .tab { display: flex; align-items: center; gap: 4px; height: 26px; padding: 0 10px; border-radius: 7px; cursor: pointer;
        white-space: nowrap; color: var(--yaac-muted); user-select: none; }
      .tab:hover { background: var(--yaac-surface-2); }
      .tab.on { background: var(--yaac-surface-2); color: var(--yaac-text); font-weight: 600; }
      .tab.drop { outline: 2px dashed var(--yaac-accent); }
      .tab .n { font-size: 11px; opacity: 0.6; }
      .tab .tb { padding: 0 3px; border-radius: 4px; opacity: 0.6; }
      .tab .tb:hover { opacity: 1; background: var(--yaac-surface); }
      .tabs button { height: 26px; min-width: 26px; padding: 0 6px; }
      @media (max-width: 760px) {
        yaac-library, .nav { display: none; }
        .brand span:last-child, .label, .count { display: none; }
      }
    `
];
let Y = un;
st([
  F({ attribute: !1 })
], Y.prototype, "hass");
st([
  F({ type: Boolean })
], Y.prototype, "narrow");
st([
  F({ attribute: !1 })
], Y.prototype, "api");
st([
  z()
], Y.prototype, "catalog");
st([
  z()
], Y.prototype, "plans");
st([
  z()
], Y.prototype, "editor");
st([
  z()
], Y.prototype, "message");
st([
  z()
], Y.prototype, "messageKind");
st([
  z()
], Y.prototype, "dialog");
st([
  F({ attribute: !1 })
], Y.prototype, "themeMode");
st([
  z()
], Y.prototype, "live");
st([
  z()
], Y.prototype, "liveVersion");
st([
  z()
], Y.prototype, "navOpen");
st([
  z()
], Y.prototype, "dropSheet");
st([
  z()
], Y.prototype, "navCtx");
st([
  z()
], Y.prototype, "renaming");
st([
  z()
], Y.prototype, "dragPlan");
st([
  z()
], Y.prototype, "haLog");
st([
  z()
], Y.prototype, "logOpen");
st([
  z()
], Y.prototype, "logSeen");
st([
  z()
], Y.prototype, "dropGroup");
st([
  z()
], Y.prototype, "snippets");
st([
  z()
], Y.prototype, "typeEdit");
st([
  Ko("yaac-canvas")
], Y.prototype, "canvas");
customElements.define("yaac-panel", Y);
export {
  Y as YaacPanel
};
