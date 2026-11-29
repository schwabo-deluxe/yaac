const bn = "yaac-undo:";
const Eo = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), us = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
function Ge(i) {
  return Array.isArray(i) ? `[${i.map(Ge).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((t) => i[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Ge(i[t])}`).join(",")}}` : JSON.stringify(i);
}
function Ao(i) {
  let t = 3735928559, e = 1103547991;
  for (let s = 0; s < i.length; s++) {
    const n = i.charCodeAt(s);
    t = Math.imul(t ^ n, 2654435761), e = Math.imul(e ^ n, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function qs(i) {
  return Object.fromEntries(Object.entries(i).filter(([t]) => !Eo.has(t)));
}
function ki(i) {
  const t = Object.fromEntries(i.blocks.map((s) => [s.id, s])), e = Object.fromEntries(i.wires.map((s) => [us(s), s]));
  return Ao(Ge({ f: qs(i), b: t, w: e }));
}
function _s(i, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(t)])) {
    const n = i[s] === void 0 ? null : i[s], o = t[s] === void 0 ? null : t[s];
    Ge(n) !== Ge(o) && (e[s] = [structuredClone(n), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function _o(i, t) {
  const e = {}, s = _s(Object.fromEntries(i.blocks.map((a) => [a.id, a])), Object.fromEntries(t.blocks.map((a) => [a.id, a]))), n = _s(Object.fromEntries(i.wires.map((a) => [us(a), a])), Object.fromEntries(t.wires.map((a) => [us(a), a]))), o = _s(qs(i), qs(t));
  return s && (e.b = s), n && (e.w = n), o && (e.f = o), e;
}
function xn(i, t, e) {
  const s = (o, a, r) => {
    for (const [l, c] of Object.entries(r ?? {})) {
      const h = c[e], p = o.findIndex((m) => a(m) === l);
      if (!h)
        p >= 0 && o.splice(p, 1);
      else if (p >= 0) {
        const m = o[p];
        for (const f of Object.keys(m)) delete m[f];
        Object.assign(m, structuredClone(h));
      } else o.push(structuredClone(h));
    }
  };
  s(i.blocks, (o) => o.id, t.b), s(i.wires, us, t.w);
  const n = i;
  for (const [o, a] of Object.entries(t.f ?? {})) {
    const r = a[e];
    r === null ? delete n[o] : n[o] = structuredClone(r);
  }
}
class Oo {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    xn(t.plan, this.step.d, 1);
  }
  undo(t) {
    xn(t.plan, this.step.d, 0);
  }
}
class Co {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return bn + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let s = e.steps.map((n) => n.h).lastIndexOf(ki(t)) + 1;
    return !s && e.saved && e.saved.rev === t.rev && (s = e.saved.n), e.steps.slice(0, s);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const s = Date.now();
    let n = t.filter((r) => s - r.t < 2592e6).slice(-200), o = t.length - n.length;
    const a = () => {
      const r = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: n, saved: r });
    };
    for (; n.length && a().length > 6e5; ) {
      const r = Math.ceil(n.length / 4);
      n = n.slice(r), o += r;
    }
    for (let r = 0; r < 3; r++)
      try {
        n.length ? this.storage.setItem(this.key, a()) : this.storage.removeItem(this.key), this.prune();
        return;
      } catch {
        if (r === 0) this.prune(1);
        else {
          const l = Math.ceil(n.length / 2);
          n = n.slice(l), o += l;
        }
      }
  }
  /** Keep the histories of the most recently edited plans only. */
  prune(t = 20) {
    var s;
    const e = [];
    for (let n = 0; n < this.storage.length; n++) {
      const o = this.storage.key(n);
      if (!(!(o != null && o.startsWith(bn)) || o === this.key))
        try {
          const a = JSON.parse(this.storage.getItem(o)).steps;
          e.push({ key: o, t: ((s = a.at(-1)) == null ? void 0 : s.t) ?? 0 });
        } catch {
          e.push({ key: o, t: 0 });
        }
    }
    e.sort((n, o) => o.t - n.t);
    for (const { key: n } of e.slice(Math.max(0, t - 1))) this.storage.removeItem(n);
  }
}
const To = {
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
  "Block type {id} not found": "Bausteintyp {id} nicht gefunden",
  "read-only": "nur lesen",
  "Back (Esc)": "Zurück (Esc)",
  "“{name}” imported with {n} new block types – save to create the plan": "„{name}“ importiert, mit {n} neuen Bausteintypen – speichern, um den Plan anzulegen",
  "Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.": "Bausteintyp „{name}“ ({id}) gibt es schon mit anderem Inhalt. OK: als neuen Bausteintyp „{copy}“ importieren. Abbrechen: den vorhandenen verwenden.",
  "no longer in the block type – remove the wire": "gibt es im Bausteintyp nicht mehr – Draht entfernen",
  "Used by 1 plan": "Verwendet von 1 Plan",
  "Block type saved (revision {rev}), 1 plan uses it": "Bausteintyp gespeichert (Revision {rev}), 1 Plan verwendet ihn",
  "Editing block type “{name}” – saving changes the plan that uses it": "Bausteintyp „{name}“ wird bearbeitet – Speichern ändert den Plan, der ihn verwendet",
  // console / event log
  "Event log and Home Assistant log": "Ereignisprotokoll und Home-Assistant-Log",
  Events: "Ereignisse",
  "Home Assistant log": "Home-Assistant-Log",
  "Show the new entries and follow again": "Neue Einträge zeigen und wieder mitlaufen",
  "Stop adding new entries to the list": "Keine neuen Einträge mehr zur Liste hinzufügen",
  "Resume ({n} new)": "Fortsetzen ({n} neu)",
  Pause: "Pause",
  "Delete all entries of the event log": "Alle Einträge des Ereignisprotokolls löschen",
  Clear: "Leeren",
  "All plans": "Alle Pläne",
  Entity: "Entität",
  "All entities": "Alle Entitäten",
  Kind: "Art",
  "All kinds": "Alle Arten",
  "{n} older entries – narrow the filter to see them.": "{n} ältere Einträge – Filter eingrenzen, um sie zu sehen.",
  "What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.": "Was YAAC geschrieben und geändert hat und warum (neueste zuerst). Klick auf einen Eintrag öffnet den Plan beim Baustein.",
  "No entries yet. YAAC records its writes, manual mode, force and plan changes here.": "Noch keine Einträge. YAAC protokolliert hier seine Schreibvorgänge, Handbetrieb, Forcen und Planänderungen.",
  "Click to open the plan and select the block": "Klicken, um den Plan zu öffnen und den Baustein auszuwählen",
  "Delete all entries of the event log? This cannot be undone.": "Alle Einträge des Ereignisprotokolls löschen? Das lässt sich nicht rückgängig machen.",
  on: "an",
  off: "aus",
  "{id} changed": "{id} geändert",
  "timer of {id}": "Timer von {id}",
  cycle: "Zyklus",
  "plan start": "Planstart",
  "manual mode": "Handbetrieb",
  force: "Forcen",
  "online change": "Online-Änderung",
  "page reference {id}": "Seitenverweis {id}",
  "forecast of {id}": "Prognose von {id}",
  Write: "Schreiben",
  "Blocked write": "Gesperrtes Schreiben",
  "Failed write": "Fehlgeschlagenes Schreiben",
  "Online change": "Online-Änderung",
  Saved: "Gespeichert",
  "Block error": "Bausteinfehler",
  started: "gestartet",
  stopped: "gestoppt",
  deleted: "gelöscht",
  "now the last working version": "jetzt die letzte funktionierende Version",
  "stopped with an error": "mit Fehler gestoppt",
  "runs its last working version": "läuft mit der letzten funktionierenden Version",
  "{entity}: {change}": "{entity}: {change}",
  "{entity}: {value} not written (write protection)": "{entity}: {value} nicht geschrieben (Schreibschutz)",
  "{entity}: {value} refused: {error}": "{entity}: {value} abgelehnt: {error}",
  "{target}: manual mode off": "{target}: Handbetrieb aus",
  "{target}: manual {value}": "{target}: Hand {value}",
  "{target}: released": "{target}: freigegeben",
  "{target}: forced to {value}": "{target}: auf {value} geforct",
  "{target}: {what} changed (rev {rev})": "{target}: {what} geändert (Rev. {rev})",
  "block type {id} saved (rev {rev})": "Bausteintyp {id} gespeichert (Rev. {rev})",
  "saved (rev {rev})": "gespeichert (Rev. {rev})",
  "{target}: {error}": "{target}: {error}"
};
let Xe = "en";
function Po(i) {
  const t = i != null && i.toLowerCase().startsWith("de") ? "de" : "en", e = t !== Xe;
  return Xe = t, e;
}
function d(i, t) {
  const e = Xe === "de" ? To[i] ?? i : i;
  return t ? e.replace(/\{(\w+)\}/g, (s, n) => n in t ? String(t[n]) : s) : e;
}
function Os(i, t = Xe) {
  return i.map((e) => {
    if (!e.i18n) return e;
    const s = e.i18n.en ?? {
      name: e.name,
      desc: e.desc,
      comments: Object.fromEntries(e.blocks.filter((l) => l.comment).map((l) => [l.id, l.comment])),
      expose: Object.fromEntries(
        e.blocks.filter((l) => l.expose && Object.keys(l.expose).length).map((l) => [l.id, Object.values(l.expose)[0].name ?? ""])
      )
    }, n = t === "en" ? void 0 : e.i18n[t], o = { ...s.comments, ...(n == null ? void 0 : n.comments) ?? {} }, a = { ...s.expose, ...(n == null ? void 0 : n.expose) ?? {} }, r = (l) => {
      if (!l.expose || !a[l.id]) return l;
      const c = Object.fromEntries(Object.entries(l.expose).map(([h, p]) => [h, { ...p, name: a[l.id] }]));
      return { ...l, expose: c };
    };
    return {
      ...e,
      name: (n == null ? void 0 : n.name) || s.name || e.name,
      desc: (n == null ? void 0 : n.desc) || s.desc,
      blocks: e.blocks.map((l) => r(o[l.id] ? { ...l, comment: o[l.id] } : l)),
      i18n: { ...e.i18n, en: s }
    };
  });
}
function $n(i, t = Xe) {
  return i.map((e) => {
    var o, a;
    const s = ((o = e.i18n) == null ? void 0 : o.en) ?? { title: e.title, desc: e.desc, port_desc: e.port_desc }, n = t === "en" || (a = e.i18n) == null ? void 0 : a[t];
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
const ls = globalThis, Js = ls.ShadowRoot && (ls.ShadyCSS === void 0 || ls.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Zs = Symbol(), kn = /* @__PURE__ */ new WeakMap();
let wi = class {
  constructor(t, e, s) {
    if (this._$cssResult$ = !0, s !== Zs) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (Js && t === void 0) {
      const s = e !== void 0 && e.length === 1;
      s && (t = kn.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && kn.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const No = (i) => new wi(typeof i == "string" ? i : i + "", void 0, Zs), Xt = (i, ...t) => {
  const e = i.length === 1 ? i[0] : t.reduce((s, n, o) => s + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(n) + i[o + 1], i[0]);
  return new wi(e, i, Zs);
}, Bo = (i, t) => {
  if (Js) i.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const s = document.createElement("style"), n = ls.litNonce;
    n !== void 0 && s.setAttribute("nonce", n), s.textContent = e.cssText, i.appendChild(s);
  }
}, wn = Js ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const s of t.cssRules) e += s.cssText;
  return No(e);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ro, defineProperty: zo, getOwnPropertyDescriptor: Io, getOwnPropertyNames: Lo, getOwnPropertySymbols: Do, getPrototypeOf: Ho } = Object, qt = globalThis, Mn = qt.trustedTypes, jo = Mn ? Mn.emptyScript : "", Cs = qt.reactiveElementPolyfillSupport, Fe = (i, t) => i, fs = { toAttribute(i, t) {
  switch (t) {
    case Boolean:
      i = i ? jo : null;
      break;
    case Object:
    case Array:
      i = i == null ? i : JSON.stringify(i);
  }
  return i;
}, fromAttribute(i, t) {
  let e = i;
  switch (t) {
    case Boolean:
      e = i !== null;
      break;
    case Number:
      e = i === null ? null : Number(i);
      break;
    case Object:
    case Array:
      try {
        e = JSON.parse(i);
      } catch {
        e = null;
      }
  }
  return e;
} }, Ys = (i, t) => !Ro(i, t), Sn = { attribute: !0, type: String, converter: fs, reflect: !1, useDefault: !1, hasChanged: Ys };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), qt.litPropertyMetadata ?? (qt.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let ye = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = Sn) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const s = Symbol(), n = this.getPropertyDescriptor(t, s, e);
      n !== void 0 && zo(this.prototype, t, n);
    }
  }
  static getPropertyDescriptor(t, e, s) {
    const { get: n, set: o } = Io(this.prototype, t) ?? { get() {
      return this[e];
    }, set(a) {
      this[e] = a;
    } };
    return { get: n, set(a) {
      const r = n == null ? void 0 : n.call(this);
      o == null || o.call(this, a), this.requestUpdate(t, r, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? Sn;
  }
  static _$Ei() {
    if (this.hasOwnProperty(Fe("elementProperties"))) return;
    const t = Ho(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(Fe("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Fe("properties"))) {
      const e = this.properties, s = [...Lo(e), ...Do(e)];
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
      for (const n of s) e.unshift(wn(n));
    } else t !== void 0 && e.push(wn(t));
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
    return Bo(t, this.constructor.elementStyles), t;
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
    var o;
    const s = this.constructor.elementProperties.get(t), n = this.constructor._$Eu(t, s);
    if (n !== void 0 && s.reflect === !0) {
      const a = (((o = s.converter) == null ? void 0 : o.toAttribute) !== void 0 ? s.converter : fs).toAttribute(e, s.type);
      this._$Em = t, a == null ? this.removeAttribute(n) : this.setAttribute(n, a), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, a;
    const s = this.constructor, n = s._$Eh.get(t);
    if (n !== void 0 && this._$Em !== n) {
      const r = s.getPropertyOptions(n), l = typeof r.converter == "function" ? { fromAttribute: r.converter } : ((o = r.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? r.converter : fs;
      this._$Em = n;
      const c = l.fromAttribute(e, r.type);
      this[n] = c ?? ((a = this._$Ej) == null ? void 0 : a.get(n)) ?? c, this._$Em = null;
    }
  }
  requestUpdate(t, e, s, n = !1, o) {
    var a;
    if (t !== void 0) {
      const r = this.constructor;
      if (n === !1 && (o = this[t]), s ?? (s = r.getPropertyOptions(t)), !((s.hasChanged ?? Ys)(o, e) || s.useDefault && s.reflect && o === ((a = this._$Ej) == null ? void 0 : a.get(t)) && !this.hasAttribute(r._$Eu(t, s)))) return;
      this.C(t, e, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: s, reflect: n, wrapped: o }, a) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, a ?? e ?? this[t]), o !== !0 || a !== void 0) || (this._$AL.has(t) || (this.hasUpdated || s || (e = void 0), this._$AL.set(t, e)), n === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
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
        for (const [o, a] of this._$Ep) this[o] = a;
        this._$Ep = void 0;
      }
      const n = this.constructor.elementProperties;
      if (n.size > 0) for (const [o, a] of n) {
        const { wrapped: r } = a, l = this[o];
        r !== !0 || this._$AL.has(o) || l === void 0 || this.C(o, void 0, a, l);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (s = this._$EO) == null || s.forEach((n) => {
        var o;
        return (o = n.hostUpdate) == null ? void 0 : o.call(n);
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
ye.elementStyles = [], ye.shadowRootOptions = { mode: "open" }, ye[Fe("elementProperties")] = /* @__PURE__ */ new Map(), ye[Fe("finalized")] = /* @__PURE__ */ new Map(), Cs == null || Cs({ ReactiveElement: ye }), (qt.reactiveElementVersions ?? (qt.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const qe = globalThis, En = (i) => i, ms = qe.trustedTypes, An = ms ? ms.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, Mi = "$lit$", Ut = `lit$${Math.random().toFixed(9).slice(2)}$`, Si = "?" + Ut, Uo = `<${Si}>`, le = document, Je = () => le.createComment(""), Ze = (i) => i === null || typeof i != "object" && typeof i != "function", Qs = Array.isArray, Fo = (i) => Qs(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", Ts = `[ 	
\f\r]`, Be = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, _n = /-->/g, On = />/g, Yt = RegExp(`>|${Ts}(?:([^\\s"'>=/]+)(${Ts}*=${Ts}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Cn = /'/g, Tn = /"/g, Ei = /^(?:script|style|textarea|title)$/i, Ai = (i) => (t, ...e) => ({ _$litType$: i, strings: t, values: e }), x = Ai(1), P = Ai(2), zt = Symbol.for("lit-noChange"), F = Symbol.for("lit-nothing"), Pn = /* @__PURE__ */ new WeakMap(), se = le.createTreeWalker(le, 129);
function _i(i, t) {
  if (!Qs(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return An !== void 0 ? An.createHTML(t) : t;
}
const qo = (i, t) => {
  const e = i.length - 1, s = [];
  let n, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", a = Be;
  for (let r = 0; r < e; r++) {
    const l = i[r];
    let c, h, p = -1, m = 0;
    for (; m < l.length && (a.lastIndex = m, h = a.exec(l), h !== null); ) m = a.lastIndex, a === Be ? h[1] === "!--" ? a = _n : h[1] !== void 0 ? a = On : h[2] !== void 0 ? (Ei.test(h[2]) && (n = RegExp("</" + h[2], "g")), a = Yt) : h[3] !== void 0 && (a = Yt) : a === Yt ? h[0] === ">" ? (a = n ?? Be, p = -1) : h[1] === void 0 ? p = -2 : (p = a.lastIndex - h[2].length, c = h[1], a = h[3] === void 0 ? Yt : h[3] === '"' ? Tn : Cn) : a === Tn || a === Cn ? a = Yt : a === _n || a === On ? a = Be : (a = Yt, n = void 0);
    const f = a === Yt && i[r + 1].startsWith("/>") ? " " : "";
    o += a === Be ? l + Uo : p >= 0 ? (s.push(c), l.slice(0, p) + Mi + l.slice(p) + Ut + f) : l + Ut + (p === -2 ? r : f);
  }
  return [_i(i, o + (i[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class Ye {
  constructor({ strings: t, _$litType$: e }, s) {
    let n;
    this.parts = [];
    let o = 0, a = 0;
    const r = t.length - 1, l = this.parts, [c, h] = qo(t, e);
    if (this.el = Ye.createElement(c, s), se.currentNode = this.el.content, e === 2 || e === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (n = se.nextNode()) !== null && l.length < r; ) {
      if (n.nodeType === 1) {
        if (n.hasAttributes()) for (const p of n.getAttributeNames()) if (p.endsWith(Mi)) {
          const m = h[a++], f = n.getAttribute(p).split(Ut), y = /([.?@])?(.*)/.exec(m);
          l.push({ type: 1, index: o, name: y[2], strings: f, ctor: y[1] === "." ? Ko : y[1] === "?" ? Wo : y[1] === "@" ? Go : xs }), n.removeAttribute(p);
        } else p.startsWith(Ut) && (l.push({ type: 6, index: o }), n.removeAttribute(p));
        if (Ei.test(n.tagName)) {
          const p = n.textContent.split(Ut), m = p.length - 1;
          if (m > 0) {
            n.textContent = ms ? ms.emptyScript : "";
            for (let f = 0; f < m; f++) n.append(p[f], Je()), se.nextNode(), l.push({ type: 2, index: ++o });
            n.append(p[m], Je());
          }
        }
      } else if (n.nodeType === 8) if (n.data === Si) l.push({ type: 2, index: o });
      else {
        let p = -1;
        for (; (p = n.data.indexOf(Ut, p + 1)) !== -1; ) l.push({ type: 7, index: o }), p += Ut.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const s = le.createElement("template");
    return s.innerHTML = t, s;
  }
}
function Ee(i, t, e = i, s) {
  var a, r;
  if (t === zt) return t;
  let n = s !== void 0 ? (a = e._$Co) == null ? void 0 : a[s] : e._$Cl;
  const o = Ze(t) ? void 0 : t._$litDirective$;
  return (n == null ? void 0 : n.constructor) !== o && ((r = n == null ? void 0 : n._$AO) == null || r.call(n, !1), o === void 0 ? n = void 0 : (n = new o(i), n._$AT(i, e, s)), s !== void 0 ? (e._$Co ?? (e._$Co = []))[s] = n : e._$Cl = n), n !== void 0 && (t = Ee(i, n._$AS(i, t.values), n, s)), t;
}
let Vo = class {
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
    const { el: { content: e }, parts: s } = this._$AD, n = ((t == null ? void 0 : t.creationScope) ?? le).importNode(e, !0);
    se.currentNode = n;
    let o = se.nextNode(), a = 0, r = 0, l = s[0];
    for (; l !== void 0; ) {
      if (a === l.index) {
        let c;
        l.type === 2 ? c = new _e(o, o.nextSibling, this, t) : l.type === 1 ? c = new l.ctor(o, l.name, l.strings, this, t) : l.type === 6 && (c = new Xo(o, this, t)), this._$AV.push(c), l = s[++r];
      }
      a !== (l == null ? void 0 : l.index) && (o = se.nextNode(), a++);
    }
    return se.currentNode = le, n;
  }
  p(t) {
    let e = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, e), e += s.strings.length - 2) : s._$AI(t[e])), e++;
  }
};
class _e {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, s, n) {
    this.type = 2, this._$AH = F, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = s, this.options = n, this._$Cv = (n == null ? void 0 : n.isConnected) ?? !0;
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
    t = Ee(this, t, e), Ze(t) ? t === F || t == null || t === "" ? (this._$AH !== F && this._$AR(), this._$AH = F) : t !== this._$AH && t !== zt && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Fo(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== F && Ze(this._$AH) ? this._$AA.nextSibling.data = t : this.T(le.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: s } = t, n = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = Ye.createElement(_i(s.h, s.h[0]), this.options)), s);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === n) this._$AH.p(e);
    else {
      const a = new Vo(n, this), r = a.u(this.options);
      a.p(e), this.T(r), this._$AH = a;
    }
  }
  _$AC(t) {
    let e = Pn.get(t.strings);
    return e === void 0 && Pn.set(t.strings, e = new Ye(t)), e;
  }
  k(t) {
    Qs(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let s, n = 0;
    for (const o of t) n === e.length ? e.push(s = new _e(this.O(Je()), this.O(Je()), this, this.options)) : s = e[n], s._$AI(o), n++;
    n < e.length && (this._$AR(s && s._$AB.nextSibling, n), e.length = n);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, e); t !== this._$AB; ) {
      const n = En(t).nextSibling;
      En(t).remove(), t = n;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
let xs = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, s, n, o) {
    this.type = 1, this._$AH = F, this._$AN = void 0, this.element = t, this.name = e, this._$AM = n, this.options = o, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = F;
  }
  _$AI(t, e = this, s, n) {
    const o = this.strings;
    let a = !1;
    if (o === void 0) t = Ee(this, t, e, 0), a = !Ze(t) || t !== this._$AH && t !== zt, a && (this._$AH = t);
    else {
      const r = t;
      let l, c;
      for (t = o[0], l = 0; l < o.length - 1; l++) c = Ee(this, r[s + l], e, l), c === zt && (c = this._$AH[l]), a || (a = !Ze(c) || c !== this._$AH[l]), c === F ? t = F : t !== F && (t += (c ?? "") + o[l + 1]), this._$AH[l] = c;
    }
    a && !n && this.j(t);
  }
  j(t) {
    t === F ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
class Ko extends xs {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === F ? void 0 : t;
  }
}
let Wo = class extends xs {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== F);
  }
};
class Go extends xs {
  constructor(t, e, s, n, o) {
    super(t, e, s, n, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = Ee(this, t, e, 0) ?? F) === zt) return;
    const s = this._$AH, n = t === F && s !== F || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, o = t !== F && (s === F || n);
    n && this.element.removeEventListener(this.name, this, s), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Xo {
  constructor(t, e, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    Ee(this, t);
  }
}
const Jo = { I: _e }, Ps = qe.litHtmlPolyfillSupport;
Ps == null || Ps(Ye, _e), (qe.litHtmlVersions ?? (qe.litHtmlVersions = [])).push("3.3.3");
const Zo = (i, t, e) => {
  const s = (e == null ? void 0 : e.renderBefore) ?? t;
  let n = s._$litPart$;
  if (n === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    s._$litPart$ = n = new _e(t.insertBefore(Je(), o), o, void 0, e ?? {});
  }
  return n._$AI(i), n;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const oe = globalThis;
let St = class extends ye {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Zo(e, this.renderRoot, this.renderOptions);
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
    return zt;
  }
};
var $i;
St._$litElement$ = !0, St.finalized = !0, ($i = oe.litElementHydrateSupport) == null || $i.call(oe, { LitElement: St });
const Ns = oe.litElementPolyfillSupport;
Ns == null || Ns({ LitElement: St });
(oe.litElementVersions ?? (oe.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Yo = { attribute: !0, type: String, converter: fs, reflect: !1, hasChanged: Ys }, Qo = (i = Yo, t, e) => {
  const { kind: s, metadata: n } = e;
  let o = globalThis.litPropertyMetadata.get(n);
  if (o === void 0 && globalThis.litPropertyMetadata.set(n, o = /* @__PURE__ */ new Map()), s === "setter" && ((i = Object.create(i)).wrapped = !0), o.set(e.name, i), s === "accessor") {
    const { name: a } = e;
    return { set(r) {
      const l = t.get.call(this);
      t.set.call(this, r), this.requestUpdate(a, l, i, !0, r);
    }, init(r) {
      return r !== void 0 && this.C(a, void 0, i, r), r;
    } };
  }
  if (s === "setter") {
    const { name: a } = e;
    return function(r) {
      const l = this[a];
      t.call(this, r), this.requestUpdate(a, l, i, !0, r);
    };
  }
  throw Error("Unsupported decorator location: " + s);
};
function U(i) {
  return (t, e) => typeof e == "object" ? Qo(i, t, e) : ((s, n, o) => {
    const a = n.hasOwnProperty(o);
    return n.constructor.createProperty(o, s), a ? Object.getOwnPropertyDescriptor(n, o) : void 0;
  })(i, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function N(i) {
  return U({ ...i, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ta = (i, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(i, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function ea(i, t) {
  return (e, s, n) => {
    const o = (a) => {
      var r;
      return ((r = a.renderRoot) == null ? void 0 : r.querySelector(i)) ?? null;
    };
    return ta(e, s, { get() {
      return o(this);
    } });
  };
}
class Ve extends Error {
  constructor(t, e, s = [], n) {
    super(e), this.code = t, this.errors = s, this.impact = n;
  }
}
class sa {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new Ve(s.code ?? "unknown", s.message ?? String(e), s.errors ?? [], s.impact);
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
  eventLog(t = 500) {
    return this.ws({ type: "yaac/log/get", limit: t });
  }
  subscribeEvents(t, e = 500) {
    return this.subscribe(t, { type: "yaac/log/subscribe", limit: e });
  }
  async clearEvents() {
    await this.ws({ type: "yaac/log/clear" });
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
  subscribeLive(t, e) {
    return this.subscribe(e, { type: "yaac/live/subscribe", plan_id: t });
  }
  async subscribe(t, e) {
    if (!this.hass.connection) throw new Ve("unsupported", "no websocket connection");
    try {
      const s = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(s()).catch(() => {
      });
    } catch (s) {
      const n = s;
      throw new Ve(n.code ?? "unknown", n.message ?? String(s));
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
const na = { id: "1", name: "Sheet 1" }, Rt = "General", ia = ["REF_IN_REAL", "REF_IN_BOOL", "REF_OUT_REAL", "REF_OUT_BOOL"], oa = (i) => ia.includes(i), Oi = (i) => i.startsWith("REF_OUT_");
function Ft(i) {
  var t;
  return (t = i.sheets) != null && t.length ? i.sheets : [na];
}
function Pt(i, t) {
  const e = Ft(i);
  return t.sheet && e.some((s) => s.id === t.sheet) ? t.sheet : e[0].id;
}
function aa(i) {
  const t = new Set(Ft(i).map((s) => s.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function ra(i, t, e) {
  const s = new Map(i.blocks.map((n) => [n.id, t.has(n.id) ? e : Pt(i, n)]));
  return i.wires.filter((n) => s.get(n.from[0]) !== s.get(n.to[0]));
}
function la(i) {
  var s;
  const t = /* @__PURE__ */ new Map();
  for (const n of i) {
    const o = ((s = n.group) == null ? void 0 : s.trim()) || Rt;
    (t.get(o) ?? t.set(o, []).get(o)).push(n);
  }
  const e = (n) => (n.name || n.id).toLocaleLowerCase();
  return [...t.entries()].sort(([n], [o]) => n === Rt ? -1 : o === Rt ? 1 : n.localeCompare(o)).map(([n, o]) => ({ group: n, plans: o.sort((a, r) => e(a).localeCompare(e(r))) }));
}
class Re {
  constructor(t, e = d("Change sheets")) {
    this.sheets = t, this.label = e;
  }
  do(t) {
    this.prev = t.plan.sheets && structuredClone(t.plan.sheets), t.plan.sheets = structuredClone(this.sheets);
  }
  undo(t) {
    this.prev ? t.plan.sheets = this.prev : delete t.plan.sheets;
  }
}
class Nn {
  constructor(t, e) {
    this.ids = t, this.sheet = e, this.label = d("Move to other sheet"), this.prev = /* @__PURE__ */ new Map();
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
function ca(i) {
  const t = Ft(i);
  return i.blocks.filter((e) => oa(e.type)).map((e) => {
    var n;
    const s = Pt(i, e);
    return {
      name: String(e.params.name ?? ""),
      dir: Oi(e.type) ? "out" : "in",
      type: e.type.endsWith("_BOOL") ? "BOOL" : "REAL",
      plan_id: i.id,
      plan_name: i.name || i.id,
      group: i.group ?? "",
      sheet: s,
      sheet_name: ((n = t.find((o) => o.id === s)) == null ? void 0 : n.name) ?? "",
      block_id: e.id
    };
  });
}
function Ci(i, t) {
  return [...i.filter((e) => e.plan_id !== t.id), ...ca(t)];
}
function Ti(i, t) {
  const e = /* @__PURE__ */ new Map(), s = (n) => n.plan_id === t.id ? n.sheet_name || n.sheet : `${n.plan_name} / ${n.sheet_name || n.sheet}`;
  for (const n of i) {
    if (n.plan_id !== t.id) continue;
    const o = i.filter((l) => l.name === n.name && l.dir !== n.dir && n.name), a = n.dir === "out" ? "→" : "←";
    let r;
    n.name ? o.length ? o.length === 1 ? r = `${a} ${s(o[0])}` : r = d("{arrow} {n} targets", { arrow: a, n: o.length }) : r = n.dir === "out" ? d("→ (unused)") : d("← no source!") : r = d("no name"), e.set(n.block_id, { label: r, targets: o, ok: !!o.length || n.dir === "out" });
  }
  return e;
}
function da(i, t, e, s) {
  const n = t.blocks.find((o) => o.id === e);
  return !n || !Oi(n.type) || !s ? [] : Ci(i, t).filter((o) => o.dir === "in" && o.name === s);
}
class ha {
  constructor(t) {
    this.renames = t, this.label = d("Rename reference"), this.before = /* @__PURE__ */ new Map();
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
      const o = { ...n.params };
      s === void 0 ? delete o.name : o.name = s, n.params = o;
    }
  }
}
function pa(i, t) {
  let e = 0;
  for (const s of t) {
    const n = i.blocks.find((o) => o.id === s.block_id && o.params.name === s.from);
    n && (n.params = { ...n.params, name: s.to }, e++);
  }
  return e;
}
function ua(i) {
  const t = i.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...i.map((e) => e.name)])].filter(Boolean).sort((e, s) => e.localeCompare(s));
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const fa = { CHILD: 2 }, Pi = (i) => (...t) => ({ _$litDirective$: i, values: t });
let Ni = class {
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
const ma = {}, ue = Pi(class extends Ni {
  constructor() {
    super(...arguments), this.ot = ma;
  }
  render(i, t) {
    return t();
  }
  update(i, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, n) => s === this.ot[n])) return zt;
    } else if (this.ot === t) return zt;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: ya } = Jo, Bn = (i) => i, Rn = () => document.createComment(""), ze = (i, t, e) => {
  var o;
  const s = i._$AA.parentNode, n = t === void 0 ? i._$AB : t._$AA;
  if (e === void 0) {
    const a = s.insertBefore(Rn(), n), r = s.insertBefore(Rn(), n);
    e = new ya(a, r, i, i.options);
  } else {
    const a = e._$AB.nextSibling, r = e._$AM, l = r !== i;
    if (l) {
      let c;
      (o = e._$AQ) == null || o.call(e, i), e._$AM = i, e._$AP !== void 0 && (c = i._$AU) !== r._$AU && e._$AP(c);
    }
    if (a !== n || l) {
      let c = e._$AA;
      for (; c !== a; ) {
        const h = Bn(c).nextSibling;
        Bn(s).insertBefore(c, n), c = h;
      }
    }
  }
  return e;
}, Qt = (i, t, e = i) => (i._$AI(t, e), i), ga = {}, va = (i, t = ga) => i._$AH = t, ba = (i) => i._$AH, Bs = (i) => {
  i._$AR(), i._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const zn = (i, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let n = t; n <= e; n++) s.set(i[n], n);
  return s;
}, Rs = Pi(class extends Ni {
  constructor(i) {
    if (super(i), i.type !== fa.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(i, t, e) {
    let s;
    e === void 0 ? e = t : t !== void 0 && (s = t);
    const n = [], o = [];
    let a = 0;
    for (const r of i) n[a] = s ? s(r, a) : a, o[a] = e(r, a), a++;
    return { values: o, keys: n };
  }
  render(i, t, e) {
    return this.dt(i, t, e).values;
  }
  update(i, [t, e, s]) {
    const n = ba(i), { values: o, keys: a } = this.dt(t, e, s);
    if (!Array.isArray(n)) return this.ut = a, o;
    const r = this.ut ?? (this.ut = []), l = [];
    let c, h, p = 0, m = n.length - 1, f = 0, y = o.length - 1;
    for (; p <= m && f <= y; ) if (n[p] === null) p++;
    else if (n[m] === null) m--;
    else if (r[p] === a[f]) l[f] = Qt(n[p], o[f]), p++, f++;
    else if (r[m] === a[y]) l[y] = Qt(n[m], o[y]), m--, y--;
    else if (r[p] === a[y]) l[y] = Qt(n[p], o[y]), ze(i, l[y + 1], n[p]), p++, y--;
    else if (r[m] === a[f]) l[f] = Qt(n[m], o[f]), ze(i, n[p], n[m]), m--, f++;
    else if (c === void 0 && (c = zn(a, f, y), h = zn(r, p, m)), c.has(r[p])) if (c.has(r[m])) {
      const u = h.get(a[f]), g = u !== void 0 ? n[u] : null;
      if (g === null) {
        const b = ze(i, n[p]);
        Qt(b, o[f]), l[f] = b;
      } else l[f] = Qt(g, o[f]), ze(i, n[p], g), n[u] = null;
      f++;
    } else Bs(n[m]), m--;
    else Bs(n[p]), p++;
    for (; f <= y; ) {
      const u = ze(i, l[y + 1]);
      Qt(u, o[f]), l[f++] = u;
    }
    for (; p <= m; ) {
      const u = n[p++];
      u !== null && Bs(u);
    }
    return this.ut = a, va(i, l), zt;
  }
}), ae = 24, ke = 16, xa = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", $a = {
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
function $s(i) {
  return $a[i];
}
const re = "n_inputs";
function Bi(i, t = "") {
  return { id: i, name: t, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const W = 10, A = 2 * W, Et = 20, gt = 20, Vs = 80;
function Q(i, t = W) {
  return Math.round(i / t) * t;
}
function ys(i, t = {}) {
  const e = i.variadic;
  if (!e) return Object.keys(i.inputs).length;
  const s = t[re];
  return typeof s == "number" && Number.isInteger(s) ? Math.min(Math.max(s, e.min), e.max) : e.min;
}
function Ht(i, t = {}) {
  return i ? i.variadic ? Object.fromEntries(Object.entries(i.inputs).slice(0, ys(i, t))) : i.inputs : {};
}
function Mt(i, t) {
  var e;
  return ((e = i == null ? void 0 : i.labels) == null ? void 0 : e[t]) ?? t;
}
const Ri = 14, ce = "NOTE", st = "FRAME", zi = 36;
function Qe(i) {
  const t = (e, s) => typeof e == "number" ? e : s;
  return {
    w: Q(Math.min(4e3, Math.max(80, t(i.width, 400))), W),
    h: Q(Math.min(4e3, Math.max(60, t(i.height, 240))), W)
  };
}
const Ii = 10, ka = 14, wa = 6.4;
function Ma(i) {
  const t = typeof i.width == "number" ? i.width : 200;
  return Q(Math.min(800, Math.max(80, t)), W);
}
function Li(i, t) {
  return Di(i, Math.max(4, Math.floor((t - 2 * Ii) / wa)));
}
function Di(i, t) {
  const e = [];
  for (const s of (i ?? "").split(/\r?\n/)) {
    let n = "";
    for (const o of s.split(/\s+/).filter(Boolean)) {
      let a = o;
      for (; a.length > t; )
        n && e.push(n), e.push(a.slice(0, t)), a = a.slice(t), n = "";
      n ? n.length + 1 + a.length <= t ? n += ` ${a}` : (e.push(n), n = a) : n = a;
    }
    e.push(n);
  }
  return e;
}
function Hi(i, t) {
  const e = Ma(i), s = t ? Li(t, e).length : 1;
  return { w: e, h: Q(s * ka + 2 * Ii, W) };
}
function pt(i, t = {}, e) {
  if (!i) return { w: Vs, h: Et + gt };
  if (i.box) return { w: i.box.w, h: i.box.h };
  if (i.type === ce) return Hi(t, e);
  if (i.type === st) return Qe(t);
  if (i.category === "ref") return { w: 6 * W, h: 2 * gt };
  const s = Ht(i, t), n = Math.max(Object.keys(s).length, Object.keys(i.outputs).length, 1), o = (h) => Mt(i, h).length, a = Math.max(0, ...Object.keys(s).map(o)) + Math.max(0, ...Object.keys(i.outputs).map(o)), r = $s(i.type) ? ae + 8 : 0, l = i.labels ? i.symbol.length * 7 + 24 : 0;
  return { w: Math.max(Vs, Q(Math.max(a * 7 + 30 + r, l), W * 2)), h: Et + n * gt + (i.variadic ? Ri : 0) };
}
function ji(i) {
  const { w: t, h: e } = pt(i), s = (r) => r.length ? Math.max(...r.map((l) => l.length)) * 6.2 + 8 : 0, n = s(Object.keys(i.inputs).map((r) => Mt(i, r))), o = t - s(Object.keys(i.outputs).map((r) => Mt(i, r))), a = Math.max(1, Math.min(1.6, (o - n - 8) / ae, (e - Et - 8) / ke));
  return { x: (n + o) / 2, y: (Et + e) / 2, scale: a };
}
const Kt = /^AREA_IN_/, Wt = /^AREA_OUT_/;
function Ui(i) {
  if (Kt.test(i.type) || Wt.test(i.type)) return String(i.params.name ?? "");
  const t = i.params.entity_id;
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = i.params.value;
  return e == null ? "" : String(e);
}
const In = 34, zs = 6;
function Fi(i) {
  if (!i) return [];
  const t = Di(i, In);
  if (t.length <= zs) return t;
  const e = t[zs - 1].slice(0, In - 2);
  return [...t.slice(0, zs - 1), `${e} …`];
}
function qi(i, t) {
  const e = Ui(i), s = Fi(i.comment), n = Math.max(e.length, ...s.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (n - t) / 2), h: (e ? 13 : 0) + s.length * 11 + 8 };
}
function It(i, t) {
  const { w: e, h: s } = pt(t, i.params, i.comment);
  return { x: i.x, y: i.y, w: e, h: s };
}
function rt(i, t) {
  if (!t) return [];
  const { w: e } = pt(t, i.params);
  if (t.box) return t.box.ports.map((n) => ({ ...n, x: i.x + n.x, y: i.y + n.y }));
  const s = [];
  if (t.category === "ref") {
    const n = i.y + gt;
    for (const o of Object.keys(t.inputs)) s.push({ name: o, x: i.x, y: n, dir: "in" });
    for (const o of Object.keys(t.outputs)) s.push({ name: o, x: i.x + e, y: n, dir: "out" });
    return s;
  }
  return Object.keys(Ht(t, i.params)).forEach(
    (n, o) => s.push({ name: n, x: i.x, y: i.y + Et + o * gt + gt / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (n, o) => s.push({ name: n, x: i.x + e, y: i.y + Et + o * gt + gt / 2, dir: "out" })
  ), s;
}
function Vi(i, t, e = 15) {
  if (t.x >= i.x + 2 * e) {
    const n = Q((i.x + t.x) / 2);
    return [i, { x: n, y: i.y }, { x: n, y: t.y }, t];
  }
  const s = Math.round((i.y + t.y) / 2);
  return [i, { x: i.x + e, y: i.y }, { x: i.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
function fe(i, t) {
  const e = Math.round(t.c);
  (i.get(e) ?? i.set(e, []).get(e)).push(t);
}
const gs = Math.ceil(W / 2) - 1;
function Ki(i, t, e, s, n) {
  const o = Math.round(t);
  for (let a = -gs; a <= gs; a++) {
    const r = i.get(o + a);
    if (r) {
      for (const l of r) if (l.net !== n && l.lo < s - 0.5 && e < l.hi - 0.5) return !0;
    }
  }
  return !1;
}
function me(i, t, e, s, n) {
  const o = Math.round(t);
  let a = 0;
  for (let r = -gs; r <= gs; r++) {
    const l = i.get(o + r);
    if (l)
      for (const c of l) {
        const h = Math.min(s, c.hi) - Math.max(e, c.lo);
        c.net !== n && h > 0.5 && (a += Oa + h);
      }
  }
  return a;
}
function Is(i, t, e, s, n) {
  return Ki(i, t, Math.min(e, s), Math.max(e, s), n) ? Xi : 0;
}
const Wi = 300, Ln = 120, Sa = 60;
function Gi(i, t) {
  if (i.type === st) return [];
  const { w: e, h: s } = pt(t, i.params, i.comment), [n, o] = ts(i, t), a = [{ x: i.x, y: i.y, w: e, h: s, hit: Wi }];
  return n && a.push({ ...n, hit: Ln }), o && a.push({ ...o, hit: Ln / 2 }), a;
}
const Ea = W;
function ts(i, t) {
  if (i.type === st || i.type === ce) return [void 0, void 0];
  const { w: e, h: s } = pt(t, i.params, i.comment), n = qi(i, e), o = Ea;
  return [n.h > 8 ? { x: i.x - n.ext - o, y: i.y + s, w: e + 2 * n.ext + 2 * o, h: n.h - 8 + o } : void 0, { x: i.x - o, y: i.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const bt = 100;
class Aa {
  constructor(t) {
    this.cells = /* @__PURE__ */ new Map();
    const e = t.filter((s) => s.hit === Wi).map((s) => ({ x: s.x - A, y: s.y - A, w: s.w + 2 * A, h: s.h + 2 * A, hit: Sa }));
    this.halos = new Set(e), this.list = [...t, ...e];
    for (const s of this.list)
      for (let n = Math.floor(s.x / bt); n <= Math.floor((s.x + s.w) / bt); n++)
        for (let o = Math.floor(s.y / bt); o <= Math.floor((s.y + s.h) / bt); o++) {
          const a = n * 100003 + o;
          (this.cells.get(a) ?? this.cells.set(a, []).get(a)).push(s);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, s) {
    if (!this.list.length) return 0;
    const [n, o] = e < s ? [e, s] : [s, e], a = Math.floor(t / bt), r = Math.floor(n / bt);
    let l = 0;
    for (let c = r; c <= Math.floor(o / bt); c++)
      for (const h of this.cells.get(c * 100003 + a) ?? [])
        Math.max(Math.floor(h.x / bt), r) === c && h.y + 0.5 < t && t < h.y + h.h - 0.5 && h.x + 0.5 < o && n < h.x + h.w - 0.5 && (!this.halos.has(h) || Math.min(o, h.x + h.w) - Math.max(n, h.x) > A + 0.5) && (l += h.hit);
    return l;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, s) {
    if (!this.list.length) return 0;
    const [n, o] = e < s ? [e, s] : [s, e], a = Math.floor(t / bt), r = Math.floor(n / bt);
    let l = 0;
    for (let c = r; c <= Math.floor(o / bt); c++)
      for (const h of this.cells.get(a * 100003 + c) ?? [])
        Math.max(Math.floor(h.y / bt), r) === c && h.x + 0.5 < t && t < h.x + h.w - 0.5 && h.y + 0.5 < o && n < h.y + h.h - 0.5 && (!this.halos.has(h) || Math.min(o, h.y + h.h) - Math.max(n, h.y) > A + 0.5) && (l += h.hit);
    return l;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, s, n) {
    const o = /* @__PURE__ */ new Set(), [a, r] = [Math.min(s, n) - 200, Math.max(s, n) + 200];
    for (const l of this.list)
      !this.halos.has(l) && l.x < e && t < l.x + l.w && l.y < r && a < l.y + l.h && (o.add(Math.floor(l.y / A) * A - A), o.add(Math.ceil((l.y + l.h) / A) * A + A));
    return [...o].sort((l, c) => Math.abs(l - (s + n) / 2) - Math.abs(c - (s + n) / 2)).slice(0, 12);
  }
}
const _a = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((i) => i * A), Xi = 1e3, Dn = [..._a, ...[1, -1, 3, -3, 5, -5, 7, -7].map((i) => i * W)], Oa = 100, Ca = 30, Ta = 50, Pa = 25, Hn = 80, Tt = (i) => Math.abs(i % A) > 0.5 ? 1 : 0;
function Ls(i, t, e) {
  const s = [];
  for (let n = Math.ceil(i / W) * W; n <= t; n += W) s.push(n);
  return s.sort((n, o) => Tt(n) - Tt(o) || Math.abs(n - e) - Math.abs(o - e) || o - n);
}
function Na(i, t, e = 15) {
  return t.x >= i.x + 2 * e;
}
function Ji(i, t = 15, e = []) {
  const s = new Aa(e), n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), a = new Array(i.length), r = /* @__PURE__ */ new Map();
  i.forEach((w, _) => {
    Na(w.a, w.b, t) && (r.get(w.net) ?? r.set(w.net, []).get(w.net)).push(_);
  });
  const l = /* @__PURE__ */ new Map(), c = Ce + Oe - 1, h = (w, _, E) => w > _ + 1 && w < E - 1, p = (w, _) => {
    let E = 0;
    for (let O = 1; O < _.length - 1; O++) {
      const D = _[O];
      for (const q of [_[O - 1], _[O + 1]]) {
        if (q.y !== D.y || q.x === D.x) continue;
        const J = Math.sign(q.x - D.x);
        for (let K = 1; K <= c; K++)
          for (const it of n.get(Math.round(D.x) + J * K) ?? []) it.net !== w && h(D.y, it.lo, it.hi) && E++;
      }
    }
    for (let O = 0; O < _.length - 1; O++) {
      const [D, q] = [_[O], _[O + 1]];
      if (D.x !== q.x) continue;
      const [J, K] = [Math.min(D.y, q.y), Math.max(D.y, q.y)];
      for (let it = -c; it <= c; it++)
        for (const tt of l.get(Math.round(D.x) + it) ?? [])
          tt.net !== w && tt.s === Math.sign(D.x - tt.x) && h(tt.y, J, K) && E++;
    }
    return E * Pa;
  }, m = (w, _) => {
    let E = 0;
    for (let O = 0; O < _.length - 1; O++) {
      const [D, q] = [_[O], _[O + 1]], J = D.y === q.y, [K, it, tt] = J ? [D.y, Math.min(D.x, q.x), Math.max(D.x, q.x)] : [D.x, Math.min(D.y, q.y), Math.max(D.y, q.y)];
      for (const [$t, mt] of J ? n : o)
        if (h($t, it, tt))
          for (const k of mt) k.net !== w && h(K, k.lo, k.hi) && E++;
    }
    return E;
  }, f = (w, _) => {
    for (let E = 1; E < w.length - 1; E++) {
      const O = w[E];
      for (const D of [w[E - 1], w[E + 1]])
        if (D.y === O.y && D.x !== O.x) {
          const q = Math.round(O.x);
          (l.get(q) ?? l.set(q, []).get(q)).push({ x: O.x, y: O.y, s: Math.sign(D.x - O.x), net: _ });
        }
    }
    for (let E = 0; E < w.length - 1; E++) {
      const [O, D] = [w[E], w[E + 1]];
      O.x === D.x ? fe(n, { c: O.x, lo: Math.min(O.y, D.y), hi: Math.max(O.y, D.y), net: _ }) : fe(o, { c: O.y, lo: Math.min(O.x, D.x), hi: Math.max(O.x, D.x), net: _ });
    }
  };
  for (const w of i)
    fe(o, { c: w.a.y, lo: w.a.x, hi: w.a.x + t / 2, net: w.net }), fe(o, { c: w.b.y, lo: w.b.x - t / 2, hi: w.b.x, net: w.net });
  const y = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Set();
  for (const [w, _] of r) {
    const E = i[_[0]].a;
    fe(y, { c: E.y, lo: E.x, hi: Math.min(..._.map((O) => i[O].b.x)), net: w });
    for (const O of _) fe(y, { c: i[O].b.y, lo: E.x, hi: i[O].b.x, net: w });
  }
  const g = (w, _, E, O) => {
    const [D, q] = E < O ? [E, O] : [O, E];
    let J = 0;
    for (const K of y.get(Math.round(_)) ?? []) K.net !== w && !u.has(K.net) && K.lo < q - 0.5 && D < K.hi - 0.5 && J++;
    return J * Ta;
  }, b = (w) => Math.min(...w.map((_) => i[_].b.x)) - i[w[0]].a.x, v = [...r].sort(([, w], [, _]) => b(w) - b(_)), $ = (w, _, E, O) => Is(n, _, E, O, w) + s.v(_, E, O), S = (w, _, E, O) => me(o, _, Math.min(E, O), Math.max(E, O), w) + s.h(_, E, O) + g(w, _, E, O), M = (w, _, E, O, D, q, J) => {
    const K = O.map((tt) => S(E, w.y, w.x, tt)), it = D.map((tt) => S(E, _.y, tt, _.x));
    for (const tt of q) {
      const $t = O.map((k, T) => Ca + K[T] + $(E, k, w.y, tt)), mt = D.map((k, T) => it[T] + $(E, k, tt, _.y));
      O.forEach(
        (k, T) => D.forEach((z, C) => {
          if (z <= k || $t[T] + mt[C] >= J.cost) return;
          let H = $t[T] + mt[C] + S(E, tt, k, z) + Hn * (Tt(tt) + Tt(k) + Tt(z));
          if (H >= J.cost) return;
          const V = [w, { x: k, y: w.y }, { x: k, y: tt }, { x: z, y: tt }, { x: z, y: _.y }, _];
          H += p(E, V), H < J.cost && (J = { cost: H, pts: V });
        })
      );
    }
    return J;
  }, R = (w) => {
    const _ = (E) => w.slice().sort((O, D) => Tt(O) - Tt(D) || E * (O - D)).slice(0, 6);
    return [_(1), _(-1)];
  }, et = (w, _) => {
    const E = Math.round((w.y + _.y) / 2 / A) * A;
    return [...Dn.map((O) => E + O), ...s.around(w.x, _.x, w.y, _.y)];
  };
  for (const [w, _] of v) {
    u.add(w);
    const E = i[_[0]].a, O = E.x + t / 2, D = _.filter((B) => i[B].y !== void 0 || i[B].xa !== void 0 || i[B].xb !== void 0);
    for (const B of D) {
      const { b: I, y: Y, xa: L, xb: j } = i[B], [ot, at] = R(Ls(O + 0.5, I.x - t / 2 - 0.5, E.x)), yt = L !== void 0 ? [Math.max(L, O)] : ot, Es = j !== void 0 ? [Math.min(j, I.x - t / 2)] : at, ss = Q((E.x + I.x) / 2), Ne = { cost: 1 / 0, pts: [E, { x: ss, y: E.y }, { x: ss, y: I.y }, I] };
      a[B] = ne(M(E, I, w, yt, Es, Y !== void 0 ? [Y] : et(E, I), Ne).pts), f(a[B], w);
    }
    const q = _.filter((B) => !D.includes(B));
    if (!q.length) continue;
    const J = Math.min(...q.map((B) => i[B].b.x)), K = q.map((B) => i[B].b.y), it = Math.min(E.y, ...K), tt = Math.max(E.y, ...K), $t = J - t / 2, mt = q.map((B) => i[B].x).find((B) => B !== void 0), k = (B) => q.map((I) => {
      const Y = (j) => Math.floor((i[I].b.x - t / 2) / j) * j, L = B <= i[I].b.x - t / 2 ? B : Math.max(O, Y(A) >= O ? Y(A) : Y(W));
      return ne([E, { x: L, y: E.y }, { x: L, y: i[I].b.y }, i[I].b]);
    }), T = (B) => {
      k(B).forEach((I, Y) => {
        a[q[Y]] = I, f(I, w);
      });
    };
    if (mt !== void 0) {
      T(Math.max(mt, O));
      continue;
    }
    const z = Q((E.x + J) / 2), C = (B) => (Ki(n, B, it, tt, w) ? Xi : 0) + me(o, E.y, E.x, B, w) + s.h(E.y, E.x, B) + s.v(B, it, tt) + q.reduce((I, Y) => I + me(o, i[Y].b.y, B, i[Y].b.x, w) + s.h(i[Y].b.y, B, i[Y].b.x), 0), H = Ls(O + 0.5, $t - 0.5, z).filter((B) => C(B) === 0), V = H.filter((B) => k(B).every((I) => p(w, I) === 0)).slice(0, 8), G = (B) => k(B).reduce((I, Y) => I + 1e3 * m(w, Y), 0) + q.reduce((I, Y) => I + g(w, i[Y].b.y, B, i[Y].b.x), 0) + g(w, E.y, E.x, B), lt = V.length ? V.reduce((B, I) => G(I) < G(B) ? I : B) : H[0];
    if (lt !== void 0) {
      T(lt);
      continue;
    }
    for (const B of q) {
      const I = i[B].b, Y = Q((E.x + I.x) / 2), L = Ls(O + 0.5, I.x - t / 2 - 0.5, Y);
      let j = { cost: 1 / 0, pts: [E, { x: Y, y: E.y }, { x: Y, y: I.y }, I] };
      for (const ot of L) {
        let at = S(w, E.y, E.x, ot) + $(w, ot, E.y, I.y) + S(w, I.y, ot, I.x);
        const yt = [E, { x: ot, y: E.y }, { x: ot, y: I.y }, I];
        if (at < j.cost && (at += p(w, yt)), at < j.cost && (j = { cost: at, pts: yt }), at === 0) break;
      }
      if (j.cost > 0) {
        const [ot, at] = R(L);
        j = M(E, I, w, ot, at, et(E, I), j);
      }
      a[B] = ne(j.pts), f(a[B], w);
    }
  }
  return i.forEach(({ a: w, b: _, net: E, y: O, xa: D, xb: q }, J) => {
    if (a[J]) return;
    const K = Vi(w, _, t);
    if (K.length === 6) {
      const it = [0, 1, 2, 3], tt = Math.ceil(K[1].x / A) * A, $t = Math.floor(K[3].x / A) * A;
      K[2].y = Math.round(K[2].y / A) * A;
      const mt = D !== void 0 ? [Math.max(D, w.x + t / 2)] : it.map((C) => tt + C * A), k = q !== void 0 ? [Math.min(q, _.x - t / 2)] : it.map((C) => $t - C * A), T = O !== void 0 ? [O] : [...Dn.map((C) => K[2].y + C), ...s.around(Math.min(w.x, _.x) - t, Math.max(w.x, _.x) + t, w.y, _.y)];
      let z = { cost: 1 / 0, x1: mt[0], x2: k[0], y: T[0] };
      t: for (const C of T)
        for (const H of mt)
          for (const V of k) {
            const G = me(o, w.y, w.x, H, E) + Is(n, H, w.y, C, E) + me(o, C, Math.min(H, V), Math.max(H, V), E) + Is(n, V, C, _.y, E) + me(o, _.y, V, _.x, E) + s.h(w.y, w.x, H) + s.v(H, w.y, C) + s.h(C, H, V) + s.v(V, C, _.y) + s.h(_.y, V, _.x) + p(E, [w, { x: H, y: w.y }, { x: H, y: C }, { x: V, y: C }, { x: V, y: _.y }, _]) + Hn * Tt(C);
            if (G < z.cost && (z = { cost: G, x1: H, x2: V, y: C }), G === 0) break t;
          }
      K[1] = { x: z.x1, y: w.y }, K[2] = { x: z.x1, y: z.y }, K[3] = { x: z.x2, y: z.y }, K[4] = { x: z.x2, y: _.y };
    }
    a[J] = ne(K), f(a[J], E);
  }), { routes: a, junctions: Ia(i.map((w) => w.net), a) };
}
function jn(i, t, e = W / 2) {
  const s = i.flatMap((o, a) => o.slice(1).map((r, l) => ({ net: t[a], p: o[l], q: r }))), n = [];
  for (let o = 0; o < s.length; o++)
    for (let a = o + 1; a < s.length; a++) {
      const [r, l] = [s[o], s[a]];
      if (r.net === l.net) continue;
      const c = r.p.y === r.q.y && l.p.y === l.q.y && Math.abs(r.p.y - l.p.y) < e, h = !c && r.p.x === r.q.x && l.p.x === l.q.x && Math.abs(r.p.x - l.p.x) < e;
      if (!c && !h) continue;
      const p = c ? "x" : "y", m = Math.max(Math.min(r.p[p], r.q[p]), Math.min(l.p[p], l.q[p])), f = Math.min(Math.max(r.p[p], r.q[p]), Math.max(l.p[p], l.q[p]));
      f - m > 0.5 && n.push({ dir: c ? "h" : "v", c: c ? r.p.y : r.p.x, lo: m, hi: f });
    }
  return n;
}
function Ba(i, t, e, s, n = W) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((l, c) => {
    const h = `${l}|${e[c][1]}`;
    (o.get(h) ?? o.set(h, []).get(h)).push(c);
  });
  const a = (l, c, h, p, m, f) => (o.get(`${l}|${c}`) ?? []).some((y) => {
    const u = i[y];
    for (let g = 0; g < u.length - 1; g++) {
      const [b, v] = [u[g], u[g + 1]];
      if (h ? b.y !== v.y || Math.abs(b.y - p) > 0.5 : b.x !== v.x || Math.abs(b.x - p) > 0.5) continue;
      const [$, S] = h ? [Math.min(b.x, v.x), Math.max(b.x, v.x)] : [Math.min(b.y, v.y), Math.max(b.y, v.y)];
      if ($ <= m + 0.5 && f - 0.5 <= S) return !0;
    }
    return !1;
  }), r = [];
  for (let l = 0; l < i.length; l++) {
    const c = i[l];
    for (let h = 0; h < c.length - 1; h++) {
      const [p, m] = [c[h], c[h + 1]], f = p.y === m.y;
      for (const { id: y, r: u } of s) {
        if (y === e[l][0] || y === e[l][1]) continue;
        const [g, b, v, $] = [u.x - n, u.x + u.w + n, u.y - n, u.y + u.h + n], [S, M] = f ? [Math.max(Math.min(p.x, m.x), g), Math.min(Math.max(p.x, m.x), b)] : [Math.max(Math.min(p.y, m.y), v), Math.min(Math.max(p.y, m.y), $)];
        (f ? v + 0.5 < p.y && p.y < $ - 0.5 : g + 0.5 < p.x && p.x < b - 0.5) && M - S > n + 0.5 && !a(t[l], y, f, f ? p.y : p.x, S, M) && r.push({ dir: f ? "h" : "v", c: f ? p.y : p.x, r: u, id: y, n: l });
      }
    }
  }
  return r;
}
function Ra(i, t) {
  const e = [];
  return i.forEach((s, n) => {
    for (let o = 0; o < s.length - 1; o++) {
      const [a, r] = [s[o], s[o + 1]], l = a.y === r.y;
      for (const { id: c, r: h } of t)
        (l ? h.y + 0.5 < a.y && a.y < h.y + h.h - 0.5 && Math.max(a.x, r.x) > h.x + 0.5 && Math.min(a.x, r.x) < h.x + h.w - 0.5 : h.x + 0.5 < a.x && a.x < h.x + h.w - 0.5 && Math.max(a.y, r.y) > h.y + 0.5 && Math.min(a.y, r.y) < h.y + h.h - 0.5) && e.push({ dir: l ? "h" : "v", c: l ? a.y : a.x, r: h, id: c, n });
    }
  }), e;
}
function za(i) {
  const t = [];
  for (const e of i)
    for (let s = 0; s < e.length - 1; s++) {
      const [n, o] = [e[s], e[s + 1]];
      n.y === o.y && n.x !== o.x && Tt(n.y) ? t.push({ dir: "h", c: n.y }) : n.x === o.x && n.y !== o.y && Tt(n.x) && t.push({ dir: "v", c: n.x });
    }
  return t;
}
function Ia(i, t) {
  const e = /* @__PURE__ */ new Map();
  i.forEach((n, o) => (e.get(n) ?? e.set(n, []).get(n)).push(t[o]));
  const s = [];
  for (const [n, o] of e) {
    if (o.length < 2) continue;
    const a = [];
    for (const l of o) for (let c = 0; c < l.length - 1; c++) a.push([l[c], l[c + 1]]);
    const r = /* @__PURE__ */ new Set();
    for (const l of o)
      for (const c of l.slice(1, -1)) {
        const h = `${c.x},${c.y}`;
        if (r.has(h)) continue;
        r.add(h);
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
function Un(i, t) {
  let e = { d: 1 / 0, q: t[0] };
  for (let s = 0; s < t.length - 1; s++) {
    const [n, o] = [t[s], t[s + 1]], a = {
      x: Math.min(Math.max(i.x, Math.min(n.x, o.x)), Math.max(n.x, o.x)),
      y: Math.min(Math.max(i.y, Math.min(n.y, o.y)), Math.max(n.y, o.y))
    }, r = Math.hypot(i.x - a.x, i.y - a.y);
    r < e.d && (e = { d: r, q: a });
  }
  return e;
}
function ne(i) {
  return i.filter((t, e) => e === 0 || t.x !== i[e - 1].x || t.y !== i[e - 1].y);
}
const Oe = 5, Ce = 6;
function Zi(i, t = Oe, e = Ce) {
  const s = [], n = (o) => {
    let a = 0, r = s.length;
    for (; a < r; ) {
      const l = a + r >> 1;
      s[l].x <= o ? a = l + 1 : r = l;
    }
    return a;
  };
  for (const { pts: o, net: a } of i)
    for (let r = 0; r < o.length - 1; r++) {
      const [l, c] = [o[r], o[r + 1]];
      l.x === c.x && s.push({ x: l.x, y1: Math.min(l.y, c.y), y2: Math.max(l.y, c.y), net: a });
    }
  return s.sort((o, a) => o.x - a.x), i.map(({ pts: o, net: a }) => {
    const r = o.slice(0, -1).map(() => []), l = (c) => o[c].y === o[c + 1].y ? Math.sign(o[c + 1].x - o[c].x) : 0;
    for (let c = 0; c < o.length - 1; ) {
      const h = l(c);
      let p = c;
      for (; h && p + 1 < o.length - 1 && l(p + 1) === h; ) p++;
      if (!h) {
        c++;
        continue;
      }
      const [m, f] = [o[c], o[p + 1]], y = (S) => S > 0 && S < o.length - 1 ? Da : e + t, [u, g] = h > 0 ? [c, p + 1] : [p + 1, c], b = Math.min(m.x, f.x) + y(u), v = Math.max(m.x, f.x) - y(g), $ = [];
      for (let S = n(b); S < s.length && s[S].x < v; S++) {
        const M = s[S];
        M.net !== a && m.y > M.y1 + 1 && m.y < M.y2 - 1 && $.push(M.x);
      }
      $.sort((S, M) => h * (S - M));
      for (const [S, M] of $.entries()) {
        if (S > 0 && Math.abs(M - $[S - 1]) <= 2 * t) continue;
        let R = c;
        for (; R < p && h * (M - o[R + 1].x) > 0; ) R++;
        r[R].push(M);
      }
      c = p + 1;
    }
    return r;
  });
}
function La(i, t, e = Oe, s = Ce) {
  const n = i.map((r, l) => ({ pts: r, net: t[l] })), o = Zi(n, e, s), a = [];
  return n.forEach(
    ({ pts: r }, l) => o[l].forEach((c, h) => {
      const [p, m] = [r[h], r[h + 1]];
      for (const f of c)
        h > 0 && r[h - 1].x === p.x && Math.abs(f - p.x) < s + e ? a.push({ corner: p.x, x: f }) : h + 1 < r.length - 1 && r[h + 2].x === m.x && Math.abs(m.x - f) < s + e && a.push({ corner: m.x, x: f });
    })
  ), a;
}
function Fn(i, t = Ce, e, s = Oe, n) {
  const o = ne(i);
  if (o.length < 2) return "";
  const a = tn(o, e, t, s);
  let r = `M${o[0].x} ${o[0].y}`;
  const l = (h) => {
    for (const p of a.segs[h] ?? []) r += p.lead + p.arc;
  };
  for (let h = 1; h < o.length - 1; h++) {
    l(h - 1);
    const [p, m, f] = [o[h - 1], o[h], o[h + 1]], y = Math.hypot(m.x - p.x, m.y - p.y), u = Math.hypot(f.x - m.x, f.y - m.y), g = Math.min(t, y / 2, u / 2);
    if (p.x === m.x && m.x === f.x || p.y === m.y && m.y === f.y) continue;
    if (g <= 0 || n != null && n.has(`${m.x},${m.y}`) || a.merged.has(h)) {
      r += `L${m.x} ${m.y}`;
      continue;
    }
    const b = m.x - Math.sign(m.x - p.x) * g, v = m.y - Math.sign(m.y - p.y) * g, $ = m.x + Math.sign(f.x - m.x) * g, S = m.y + Math.sign(f.y - m.y) * g;
    r += `L${b} ${v}Q${m.x} ${m.y} ${$} ${S}`;
  }
  l(o.length - 2);
  const c = o[o.length - 1];
  return `${r}L${c.x} ${c.y}`;
}
const Da = 3;
function tn(i, t, e, s) {
  const n = /* @__PURE__ */ new Set();
  return { segs: i.slice(0, -1).map((a, r) => {
    const l = i[r + 1], c = t == null ? void 0 : t[r];
    if (!(c != null && c.length) || a.y !== l.y) return [];
    const h = Math.sign(l.x - a.x), p = (f) => h > 0 === f ? 1 : 0, m = [];
    return c.forEach((f, y) => {
      const u = y === 0 && r > 0 && i[r - 1].x === a.x && Math.abs(f - a.x) < e + s, g = !u && y === c.length - 1 && r + 1 < i.length - 1 && i[r + 2].x === l.x && Math.abs(l.x - f) < e + s;
      if (u) {
        const b = i[r - 1].y > a.y, v = f + h * s;
        n.add(r);
        const $ = Math.abs(v - a.x) / 2;
        m.push({ x: f, lead: `L${a.x} ${a.y}`, from: a, rx: $, ry: $, sweep: p(b), arc: `A${$} ${$} 0 0 ${p(b)} ${v} ${a.y}` });
      } else if (g) {
        const b = i[r + 2].y < l.y, v = { x: f - h * s, y: a.y };
        n.add(r + 1);
        const $ = Math.abs(l.x - v.x) / 2;
        m.push({ x: f, lead: `L${v.x} ${v.y}`, from: v, rx: $, ry: $, sweep: p(b), arc: `A${$} ${$} 0 0 ${p(b)} ${l.x} ${l.y}` });
      } else {
        const b = { x: f - h * s, y: a.y };
        m.push({ x: f, lead: `L${b.x} ${b.y}`, from: b, rx: s, ry: s, sweep: p(!0), arc: `A${s} ${s} 0 0 ${p(!0)} ${f + h * s} ${a.y}` });
      }
    }), m;
  }), merged: n };
}
function Ha(i, t, e = Oe, s = Ce) {
  if (!(t != null && t.some((o) => o == null ? void 0 : o.length))) return "";
  const n = ne(i);
  return tn(n, t, s, e).segs.flat().map((o) => `M${o.from.x} ${o.from.y}${o.arc}`).join("");
}
function ja(i, t, e = Oe, s = 50, n = Ce) {
  if (!(t != null && t.some((c) => c == null ? void 0 : c.length))) return "";
  const o = ne(i), a = e * Math.cos(s * Math.PI / 180), r = (c) => +c.toFixed(2);
  let l = "";
  for (const c of tn(o, t, n, e).segs.flat()) {
    const h = c.sweep === 1 ? 1 : -1, p = Math.sign(c.x - c.from.x) || 1, m = c.from.x + p * c.rx, f = p > 0 == h > 0, y = (b) => {
      const v = Math.max(-1, Math.min(1, (b - m) / c.rx));
      return { x: b, y: c.from.y + (f ? -1 : 1) * c.ry * Math.sqrt(1 - v * v) };
    }, u = y(c.x - p * a), g = y(c.x + p * a);
    l += `M${r(u.x)} ${r(u.y)}A${c.rx} ${c.ry} 0 0 ${c.sweep} ${r(g.x)} ${r(g.y)}`;
  }
  return l;
}
function qn(i, t, e, s) {
  return { x: Math.min(i, e), y: Math.min(t, s), w: Math.abs(e - i), h: Math.abs(s - t) };
}
function en(i, t) {
  return t.x >= i.x && t.y >= i.y && t.x + t.w <= i.x + i.w && t.y + t.h <= i.y + i.h;
}
function Yi(i, t) {
  return i.x < t.x + t.w && t.x < i.x + i.w && i.y < t.y + t.h && t.y < i.y + i.h;
}
function Qi(i, t, e, s, n = 1) {
  const o = $s(i);
  if (!o) return "";
  const a = t - ae * n / 2, r = e - ke * n / 2;
  return P`<g class="glyph" transform="translate(${a} ${r}) scale(${n})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${s}">
    ${o.axes ? P`<path class="axes" d=${xa} stroke="currentColor" stroke-width=${0.9 / n} opacity="0.45"></path>` : ""}
    ${o.thin ? P`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / n} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${s} stroke-width=${1.6 / Math.sqrt(n)}></path>
  </g>`;
}
function Ua(i, t = 26) {
  if (!$s(i)) return "";
  const e = t * ke / ae;
  return P`<svg width=${t} height=${e} viewBox="-1 -1 ${ae + 2} ${ke + 2}" aria-hidden="true">
    ${Qi(i, ae / 2, ke / 2, "currentColor")}</svg>`;
}
const Jt = "USER:", Fa = "user", qa = "#5c6bc0";
function ht(i) {
  return i.startsWith(Jt);
}
function de(i) {
  return Jt + i;
}
function Va(i) {
  if (i.ports) return i.ports;
  const t = new Map(i.blocks.map((s) => [s.id, s])), e = (s) => {
    const n = t.get(s), o = n != null && n.type.endsWith("_BOOL") ? "BOOL" : "REAL";
    return { id: s, label: String((n == null ? void 0 : n.params.name) ?? s), type: o };
  };
  return { inputs: i.inputs.map(e), outputs: i.outputs.map(e) };
}
function Ka(i) {
  const { inputs: t, outputs: e } = Va(i), s = new Map(i.blocks.map((a) => [a.id, a])), n = (a) => {
    var l;
    const r = (l = s.get(a.id)) == null ? void 0 : l.params.IN;
    return r ?? ks(a.type);
  }, o = Object.fromEntries([...t, ...e].map((a) => [a.id, a.label]));
  return {
    type: de(i.id),
    category: Fa,
    symbol: i.name || i.id,
    color: qa,
    doc: "",
    title: i.name || i.id,
    desc: i.desc ?? "",
    port_desc: {},
    labels: o,
    inputs: Object.fromEntries(t.map((a) => [a.id, a.type])),
    outputs: Object.fromEntries(e.map((a) => [a.id, a.type])),
    params: {},
    input_defaults: Object.fromEntries(t.map((a) => [a.id, n(a)])),
    meta: {}
  };
}
function Wa(i, t) {
  return [...i.filter((e) => !ht(e.type)), ...t.map(Ka)];
}
function to(i) {
  if (!ht(i.type)) return i.symbol;
  const t = i.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((s) => s[0]).join("") : t[0] ?? i.symbol).slice(0, 3).toUpperCase();
}
function Ga(i, t, e) {
  var l, c;
  const s = new Set(t.blocks.filter((h) => h.type === i.type).map((h) => h.id));
  if (!s.size) return i;
  const n = (h, p, m) => {
    var y;
    const f = e.get(((y = t.blocks.find((u) => u.id === h)) == null ? void 0 : y.type) ?? "");
    return (m === "in" ? f == null ? void 0 : f.inputs[p] : f == null ? void 0 : f.outputs[p]) ?? "REAL";
  }, o = {}, a = {};
  for (const h of t.wires)
    s.has(h.to[0]) && !(h.to[1] in i.inputs) && (o[l = h.to[1]] ?? (o[l] = n(h.from[0], h.from[1], "out"))), s.has(h.from[0]) && !(h.from[1] in i.outputs) && (a[c = h.from[1]] ?? (a[c] = n(h.to[0], h.to[1], "in")));
  const r = [...Object.keys(o), ...Object.keys(a)];
  return r.length ? { ...i, inputs: { ...i.inputs, ...o }, outputs: { ...i.outputs, ...a }, stale: r } : i;
}
function ns(i) {
  return new Map(i.map((t) => [t.type, t]));
}
class Xa {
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
    const s = ht(t) ? t.slice(Jt.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), n = /* @__PURE__ */ new Set([...this.plan.blocks.map((a) => a.id), ...e]);
    let o = 1;
    for (; n.has(`${s}${o}`); ) o++;
    return `${s}${o}`;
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
      const s = It(e, this.catalog.get(e.type));
      return e.type === st ? en(t, s) : Yi(t, s);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((r) => t.has(r.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, n = 1 / 0, o = -1 / 0, a = -1 / 0;
    for (const r of e) {
      const l = It(r, this.catalog.get(r.type));
      s = Math.min(s, l.x), n = Math.min(n, l.y), o = Math.max(o, l.x + l.w), a = Math.max(a, l.y + l.h);
    }
    return { x: s, y: n, w: o - s, h: a - n };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const Ja = /^[A-Za-z0-9_]+$/;
function eo(i, t, e) {
  return Ja.test(e) ? e !== t && i.block(e) ? d("Block id already used") : null : d("Only letters, digits and _");
}
class Za {
  constructor(t, e) {
    this.from = t, this.to = e, this.label = d("Rename block");
  }
  swap(t, e, s) {
    const n = t.block(e);
    if (n) {
      n.id = s;
      for (const o of t.plan.wires)
        o.from[0] === e && (o.from = [s, o.from[1]]), o.to[0] === e && (o.to = [s, o.to[1]]);
    }
  }
  do(t) {
    this.swap(t, this.from, this.to);
  }
  undo(t) {
    this.swap(t, this.to, this.from);
  }
}
class vs {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = d("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((n) => Vt(n, s)));
  }
}
class so {
  constructor(t) {
    this.ids = t, this.label = d("Delete blocks"), this.removed = [], this.removedWires = [];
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
class Vn {
  constructor(t, e, s) {
    this.ids = t, this.dx = e, this.dy = s, this.label = d("Move");
  }
  shift(t, e, s) {
    const n = new Set(this.ids);
    for (const o of t.plan.blocks)
      n.has(o.id) && (o.x += e, o.y += s);
  }
  do(t) {
    this.shift(t, this.dx, this.dy);
  }
  undo(t) {
    this.shift(t, -this.dx, -this.dy);
  }
}
function Vt(i, t) {
  return i.from[0] === t.from[0] && i.from[1] === t.from[1] && i.to[0] === t.to[0] && i.to[1] === t.to[1];
}
class Ya {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const s = new Oo(e);
      this.steps.set(s, e), this.done.push(s);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model), e && this.steps.set(t, { label: t.label, d: _o(e, this.model.plan), h: ki(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
function no(i, t) {
  return i === t || i === "INT" && t === "REAL";
}
function ve(i, t, e, s) {
  const n = i.block(t), o = n && i.catalog.get(n.type);
  return s === "in" ? n && Ht(o, n.params)[e] : o == null ? void 0 : o.outputs[e];
}
function wt(i) {
  return `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
}
function we(i) {
  return `${i[0]}.${i[1]}`;
}
function io(i, t) {
  var e;
  return (e = i.plan.wires.find((s) => we(s.from) === t && s.x !== void 0)) == null ? void 0 : e.x;
}
function oo(i, t, e) {
  return i.plan.wires.find((s) => s.to[0] === t && s.to[1] === e);
}
function Qa(i, t, e, s) {
  const n = /* @__PURE__ */ new Map();
  for (const r of i.plan.wires)
    r.delay || s && Vt(r, s) || (n.get(r.from[0]) ?? n.set(r.from[0], []).get(r.from[0])).push(r.to[0]);
  const o = /* @__PURE__ */ new Set(), a = [e];
  for (; a.length; ) {
    const r = a.pop();
    if (r === t) return !0;
    o.has(r) || (o.add(r), a.push(...n.get(r) ?? []));
  }
  return !1;
}
function Ds(i, t, e, s) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? d("Two inputs") : d("Two outputs") };
  const [n, o] = t.dir === "out" ? [t, e] : [e, t], a = ve(i, n.id, n.name, "out"), r = ve(i, o.id, o.name, "in");
  if (!a || !r) return { ok: !1, reason: d("Unknown port") };
  const l = (f) => {
    var y, u, g;
    return !!((g = (u = i.catalog.get(((y = i.block(f.id)) == null ? void 0 : y.type) ?? "")) == null ? void 0 : u.stale) != null && g.includes(f.name));
  };
  if (l(n) || l(o)) return { ok: !1, reason: d("no longer in the block type – remove the wire") };
  if (!no(a, r)) return { ok: !1, reason: d("{a} → {b} needs a conversion block", { a, b: r }) };
  const c = { from: [n.id, n.name], to: [o.id, o.name] }, h = oo(i, o.id, o.name), p = h && !(s && Vt(h, s)) ? h : void 0;
  if (p && Vt(p, c)) return { ok: !1, reason: d("Already connected") };
  Qa(i, n.id, o.id, p ?? s) && (c.delay = !0);
  const m = io(i, we(c.from));
  return m !== void 0 && (c.x = m), { ok: !0, wire: c, replaces: p };
}
class ge {
  constructor(t, e, s = d("Change wires")) {
    this.remove = t, this.add = e, this.label = s, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, s) => {
      this.remove.some((n) => Vt(n, e)) && this.removedAt.push({ index: s, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((s) => Vt(s, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((s) => Vt(s, e)));
    for (const { index: e, wire: s } of this.removedAt) t.plan.wires.splice(e, 0, s);
  }
}
class Hs {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = d("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => we(e.from) === this.net);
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
class Ie {
  constructor(t, e, s) {
    this.key = t, this.field = e, this.value = s, this.label = d("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => wt(e) === this.key);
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
class tr {
  constructor(t, e) {
    this.id = t, this.port = e, this.label = d("Negate");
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
class be {
  constructor(t, e = d("Change")) {
    this.cmds = t, this.label = e;
  }
  do(t) {
    for (const e of this.cmds) e.do(t);
  }
  undo(t) {
    for (const e of [...this.cmds].reverse()) e.undo(t);
  }
}
function ks(i) {
  return i === "BOOL" ? !1 : 0;
}
function er(i, t, e) {
  var s;
  return e.kind === "entity" || i === "entity_id" ? { kind: "entity" } : (s = e.options) != null && s.length ? { kind: "choice" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function sr(i, t = {}) {
  const e = Object.values(i.inputs)[0] ?? "REAL", s = Object.entries(i.params).map(([n, o]) => {
    const a = i.meta[n] ?? {}, r = er(n, o, a);
    return {
      key: n,
      ...r,
      type: r.kind === "optional" ? e : r.type,
      default: o,
      meta: a,
      desc: i.port_desc[n] ?? a.desc ?? "",
      input: !1
    };
  });
  for (const [n, o] of Object.entries(Ht(i, t)))
    s.push({
      key: n,
      kind: o === "BOOL" ? "bool" : "number",
      type: o,
      default: i.input_defaults[n] ?? ks(o),
      meta: i.meta[n] ?? {},
      desc: i.port_desc[n] ?? "",
      input: !0
    });
  return s;
}
function sn(i) {
  const t = i.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Kn(i, t) {
  let e;
  if (i.kind === "bool") e = !!t;
  else if (i.kind === "entity" || i.kind === "text") e = String(t).trim();
  else if (i.kind === "choice") {
    if (e = String(t), !i.meta.options.includes(e)) return { ok: !1, error: d("Invalid choice") };
  } else {
    const s = String(t).trim();
    if (i.kind === "optional" && !s) return { ok: !0, value: void 0 };
    if (i.kind === "optional" && i.type === "BOOL") e = s === "true" || s === "1";
    else {
      if (!s && i.kind === "number") return { ok: !0, value: void 0 };
      const n = sn(s);
      if (n === null) return { ok: !1, error: d("Not a number") };
      if (i.meta.min !== void 0 && n < i.meta.min) return { ok: !1, error: d("At least {n}", { n: i.meta.min }) };
      if (i.meta.max !== void 0 && n > i.meta.max) return { ok: !1, error: d("At most {n}", { n: i.meta.max }) };
      e = n;
    }
  }
  return { ok: !0, value: e === i.default ? void 0 : e };
}
function Ke(i) {
  return i == null ? "" : typeof i == "boolean" ? i ? "1" : "0" : typeof i == "number" ? String(Number(i.toPrecision(6))) : i;
}
function nr(i, t, e) {
  const s = i.block(t), n = s && i.catalog.get(s.type), o = s && Ht(n, s.params)[e];
  if (!s || !n || !o) return null;
  const a = Object.prototype.hasOwnProperty.call(s.params, e);
  return { value: a ? s.params[e] : n.input_defaults[e] ?? ks(o), explicit: a, type: o };
}
class We {
  constructor(t, e) {
    this.id = t, this.patch = e, this.label = d("Properties"), this.before = {};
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
function ir(i, t, e, s) {
  const n = i.block(t);
  if (!n) return null;
  const o = { ...n.params };
  s === void 0 ? delete o[e] : o[e] = s;
  const a = new We(t, { params: o });
  return a.label = d("Constant"), a;
}
function or(i, t, e) {
  const s = i.block(t), n = s && i.catalog.get(s.type), o = n == null ? void 0 : n.variadic;
  if (!s || !n || !o || e < o.min || e > o.max || e === ys(n, s.params)) return null;
  const a = new Set(Object.keys(Ht(n, { [re]: e }))), r = (p) => p in n.inputs && !a.has(p), l = Object.fromEntries(Object.entries(s.params).filter(([p]) => !r(p)));
  e === o.min ? delete l[re] : l[re] = e;
  const c = [], h = i.plan.wires.filter((p) => p.to[0] === t && r(p.to[1]));
  return h.length && c.push(new ge(h, [])), c.push(new We(t, { params: l, neg: (s.neg ?? []).filter((p) => !r(p)) })), new be(c, e > ys(n, s.params) ? d("Add input") : d("Remove input"));
}
class ar {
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
function Wn(i) {
  const t = {};
  return i.name.trim() || (t.name = d("Name missing")), i.mode !== "event" && i.mode !== "cycle" && (t.mode = d("Unknown mode")), (!Number.isInteger(i.cycle_ms) || i.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function ao(i, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  const e = i.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function rr(i, t) {
  return i.filter((e) => ao(e, t.get(e.type))).length;
}
const dt = 8, xe = 3.5;
function ro(i) {
  return `M0 ${Et}V${dt}a${dt} ${dt} 0 0 1 ${dt} -${dt}H${i - dt}a${dt} ${dt} 0 0 1 ${dt} ${dt}V${Et}Z`;
}
function lr(i, t, e) {
  const s = e - Ri + 2, n = (o, a, r, l) => P`
    <g class="vbtn" data-inputs=${a} transform="translate(${o} ${s})">
      <title>${l}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${r ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return P`${t < i.max ? n(5, t + 1, !0, d("Add input (max. {n})", { n: i.max })) : ""}${t > i.min ? n(t < i.max ? 19 : 5, t - 1, !1, d("Remove last input")) : ""}`;
}
function cr(i, t) {
  const { w: e, h: s } = Hi(i.params, i.comment), n = i.comment ? Li(i.comment, e) : [d("Note – double-click to edit")];
  return P`
    <g class="block note ${t ? "selected" : ""} ${i.comment ? "" : "empty-note"}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      ${t ? P`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${s + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${s} rx="4"></rect>
      <text class="note-text">${n.map((o, a) => P`<tspan x="10" y=${20 + a * 14}>${o}</tspan>`)}</text>
    </g>`;
}
function lo(i, t, e) {
  const { w: s, h: n } = e ?? Qe(i.params), o = (i.comment ?? "").split(/\r?\n/)[0].trim();
  return P`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${i.id} data-type=${st}
       transform="translate(${i.x} ${i.y})">
      <title>${o || d("Area")} – ${d("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${s} height=${n} rx="10"></rect>
      <rect class="frame-hit" width=${s} height=${n} rx="10"></rect>
      <rect class="frame-title-hit" width=${s} height=${zi} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || d("Area – double-click to name")}</text>
      ${co(i.id, 10, 10, !1)}
      ${t ? P`<g class="frame-grip" data-frameresize=${i.id}><title>${d("Drag: resize")}</title>
            <rect x=${s - 14} y=${n - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${s - 10} ${n - 2} L${s - 2} ${n - 10} M${s - 5} ${n - 2} L${s - 2} ${n - 5}"></path></g>` : ""}
    </g>`;
}
function co(i, t, e, s) {
  return P`<g class="collapse-btn" data-collapse=${i} transform="translate(${t} ${e})">
    <title>${d(s ? "Expand area" : "Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${s ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function dr(i, t, e) {
  const s = t.box, { w: n, h: o } = s, a = t.symbol || d("Area"), r = (l) => {
    var m;
    const c = (l.dir === "in" ? t.inputs : t.outputs)[l.name], h = ((m = s.labels) == null ? void 0 : m[l.name]) ?? l.name, p = l.dir === "out";
    return P`
      <g class="port ${l.dir} ${c}" data-port=${l.name} data-dir=${l.dir}>
        <title>${h} (${c})</title>
        <circle class="hit" cx=${l.x} cy=${l.y} r="8"></circle>
        <circle class="dot" cx=${l.x} cy=${l.y} r=${xe}></circle>
        <text x=${p ? l.x - 8 : l.x + 8} y=${l.y + 3.5} text-anchor=${p ? "end" : "start"}>${h}</text>
      </g>`;
  };
  return P`
    <g class="block area ${e ? "selected" : ""}" data-id=${i.id} data-type=${st} transform="translate(${i.x} ${i.y})">
      <title>${a} – ${d("collapsed area, double-click: edit")}</title>
      ${s.area ? P`<rect class="area-rest" width=${s.area.w} height=${s.area.h} rx="10"></rect>` : ""}
      ${e ? P`<rect class="halo" x="-4" y="-4" width=${n + 8} height=${o + 8} rx=${dt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${n} height=${o} rx=${dt}></rect>
      <rect class="body area-body" width=${n} height=${o} rx=${dt}></rect>
      <path class="header" d=${ro(n)} fill=${t.color}></path>
      <text class="symbol" x=${n / 2 + 8} y="14.5">${a}</text>
      ${co(i.id, 2, 2, !0)}
      ${s.ports.map(r)}
    </g>`;
}
function hr(i, t, e, s) {
  const { w: n, h: o } = pt(t, i.params), a = Object.keys(t.inputs).length > 0, r = o / 2, l = 16, c = a ? n - l - 4 : 4, h = `M${c} ${r - 9} L${c + l} ${r} L${c} ${r + 9} Z`, p = a ? `M0 ${r} H${c}` : `M${c + l} ${r} H${n}`, m = `M${c} ${r - 11} V${r + 11}`, [f, y] = Object.entries(a ? t.inputs : t.outputs)[0], u = a ? 0 : n, g = String(i.params.name ?? "") || "?";
  return P`
    <g class="block ref ${e ? "selected" : ""}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      <title>${t.title} (${i.type}) – ${i.id}
${t.desc}
${d("Double-click: rename · click target: jump")}</title>
      ${e ? P`<rect class="halo" x="-4" y="2" width=${n + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${n} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${p} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${m} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${h} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${a ? 0 : n} y=${r - 12} style="text-anchor:${a ? "start" : "end"}">${g}</text>
      ${s ? P`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : n} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${s.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${y}" data-port=${f} data-dir=${a ? "in" : "out"}>
        <title>${f} (${y})</title>
        <circle class="hit" cx=${u} cy=${r} r="8"></circle>
        <circle class="dot" cx=${u} cy=${r} r=${xe}></circle>
      </g>
    </g>`;
}
function Gn(i, t, e, s = /* @__PURE__ */ new Set(), n) {
  var b;
  if (i.type === ce) return cr(i, e);
  if (i.type === st) return lo(i, e);
  if ((t == null ? void 0 : t.category) === "ref") return hr(i, t, e, n);
  if ((b = t == null ? void 0 : t.box) != null && b.collapsed) return dr(i, t, e);
  const { w: o, h: a } = pt(t, i.params), r = (t == null ? void 0 : t.color) ?? "#9e9e9e", l = Object.entries(Ht(t, i.params)), c = Object.entries((t == null ? void 0 : t.outputs) ?? {}), h = new Set(i.neg ?? []), p = ao(i, t), m = p ? d("no entity") : Ui(i), f = t ? `${t.title} (${i.type})
${t.desc}${p ? `
${d("No entity chosen yet – double-click to pick one")}` : ""}` : d("Unknown type {type}", { type: i.type }), y = (v) => Et + v * gt + gt / 2, u = Fi(i.comment), g = a + (m ? 26 : 13);
  return P`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${p ? "noentity" : ""}" data-id=${i.id} data-type=${i.type}
       transform="translate(${i.x} ${i.y})">
      <title>${f}</title>
      ${e ? P`<rect class="halo" x="-4" y="-4" width=${o + 8} height=${a + 8} rx=${dt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${o} height=${a} rx=${dt}></rect>
      <rect class="body" width=${o} height=${a} rx=${dt}></rect>
      <path class="header" d=${ro(o)} fill=${r}></path>
      <text class="symbol" x=${o / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? i.type}</text>
      ${t ? (() => {
    const v = ji(t);
    return Qi(i.type, v.x, v.y, r, v.scale);
  })() : ""}
      <text class="id" x="2" y="-5">${i.id}</text>
      ${t != null && t.variadic ? lr(t.variadic, ys(t, i.params), a) : ""}
      ${m ? P`<text class="sub" x=${o / 2} y=${a + 13}>${m}</text>` : ""}
      ${u.length ? P`<text class="comment" x=${o / 2} y=${g}>${u.map(
    (v, $) => P`<tspan x=${o / 2} dy=${$ ? 12 : 0}>${v}</tspan>`
  )}</text>` : ""}
      ${l.map(([v, $], S) => {
    if (!s.has(v)) return "";
    const M = Object.prototype.hasOwnProperty.call(i.params, v), R = M ? i.params[v] : (t == null ? void 0 : t.input_defaults[v]) ?? ks($), et = Ke(R), w = h.has(v) ? -11 : -7;
    return P`<g class="const ${$} ${M ? "explicit" : ""}" data-const=${v}>
            <title>${d("Constant {name} = {value}", { name: Mt(t, v), value: et })}${M ? "" : ` (${d("default")})`}
${d($ === "BOOL" ? "Click: toggle" : "Click: change")}</title>
            <rect x=${w - et.length * 6 - 6} y=${y(S) - 7} width=${et.length * 6 + 6} height="14" rx="4"></rect>
            <text x=${w - 3} y=${y(S) + 3.5} text-anchor="end">${et}</text>
          </g>`;
  })}
      ${l.map(
    ([v, $], S) => {
      var M, R;
      return P`
          <g class="port in ${$} ${(M = t == null ? void 0 : t.stale) != null && M.includes(v) ? "stale" : ""}" data-port=${v} data-dir="in">
            <title>${(R = t == null ? void 0 : t.stale) != null && R.includes(v) ? `${v}: ${d("no longer in the block type – remove the wire")}` : `${Mt(t, v)} (${$}): ${(t == null ? void 0 : t.port_desc[v]) ?? ""}${$ === "BOOL" ? `
${d("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${y(S)} r="8"></circle>
            ${h.has(v) ? P`<circle class="neg" cx=${-xe - 1} cy=${y(S)} r=${xe + 0.5}></circle>` : P`<circle class="dot" cx="0" cy=${y(S)} r=${xe}></circle>`}
            <text x="8" y=${y(S) + 3.5}>${Mt(t, v)}</text>
          </g>`;
    }
  )}
      ${c.map(
    ([v, $], S) => {
      var M, R;
      return P`
          <g class="port out ${$} ${(M = t == null ? void 0 : t.stale) != null && M.includes(v) ? "stale" : ""}" data-port=${v} data-dir="out">
            <title>${(R = t == null ? void 0 : t.stale) != null && R.includes(v) ? `${v}: ${d("no longer in the block type – remove the wire")}` : `${Mt(t, v)} (${$}): ${(t == null ? void 0 : t.port_desc[v]) ?? ""}`}</title>
            <circle class="hit" cx=${o} cy=${y(S)} r="8"></circle>
            <circle class="dot" cx=${o} cy=${y(S)} r=${xe}></circle>
            <text x=${o - 8} y=${y(S) + 3.5} text-anchor="end">${Mt(t, v)}</text>
          </g>`;
    }
  )}
    </g>`;
}
const pr = 8;
function ho(i, t, e) {
  var s;
  return (s = Object.entries(Ht(i, t)).find(([, n]) => no(e, n))) == null ? void 0 : s[0];
}
function ur(i, t, e) {
  const s = e.trim().toLowerCase(), n = (o) => !s || o.type.toLowerCase().startsWith(s) || o.symbol.toLowerCase() === s ? 0 : o.title.toLowerCase().startsWith(s) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(s) ? 2 : 3;
  return i.filter((o) => o.type !== ce && o.type !== st && ho(o, o.params, t) !== void 0).map((o, a) => ({ e: o, r: n(o), i: a })).filter((o) => o.r < 3).sort((o, a) => o.r - a.r || o.i - a.i).slice(0, pr).map((o) => o.e);
}
function fr(i, t, e, s, n, o) {
  const a = rt({ ...i, x: 0, y: 0 }, t).find((h) => h.dir === "in" && h.name === e), r = Math.ceil((s.x + 3 * A) / A) * A;
  let l = s.y - a.y;
  const c = (h) => !o.some((p) => r < p.x + p.w + W && p.x < r + n.w + W && h < p.y + p.h + 2 * W && p.y < h + n.h + 2 * W);
  for (let h = 0; h < 50 && !c(l); h++) l += A;
  return { x: r, y: l };
}
const mr = 250, yr = 30;
class gr {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (a) => t.deltaMode === 1 ? a * yr : t.deltaMode === 2 ? a * 400 : a, s = e(t.deltaX), n = e(t.deltaY), o = t.timeStamp - this.last > mr;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: n } : t.shiftKey ? { kind: "pan", dx: -(s || n), dy: 0 } : (o && (this.mouse = vr(t)), this.mouse ? { kind: "zoom", dy: n } : { kind: "pan", dx: -s, dy: -n });
  }
}
function vr(i) {
  if (i.deltaMode !== 0) return !0;
  if (i.deltaX !== 0) return !1;
  const t = i.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(i.deltaY) && Math.abs(i.deltaY) >= 50;
}
function br(i) {
  const t = i.cpu_pct;
  return `${t >= 1 ? t.toFixed(1) : t >= 0.01 ? t.toFixed(3) : t > 0 ? "<0.01" : "0"} % CPU`;
}
function xr(i) {
  return [
    "Rechenzeit dieses Plans (letzte Minute, Anteil eines CPU-Kerns)",
    `${i.runs_per_min} Auswertungen/min, ${i.ms_per_min} ms/min`,
    `Ø ${i.avg_ms} ms, max ${i.max_ms} ms je Auswertung`
  ].join(`
`);
}
const Me = (i, t) => `${i}.${t}`;
function js(i) {
  const t = Math.max(0, Math.ceil(i));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), s = Math.floor(t % 3600 / 60), n = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(s).padStart(2, "0")}:${n}` : `${s}:${n}`;
}
class po {
  constructor() {
    this.values = /* @__PURE__ */ new Map(), this.blocks = /* @__PURE__ */ new Map(), this.forces = /* @__PURE__ */ new Map(), this.hands = /* @__PURE__ */ new Map(), this.timers = /* @__PURE__ */ new Map(), this.skew = 0, this.status = "", this.error = null, this.deleted = !1, this.load = null, this.version = 0;
  }
  apply(t) {
    var e, s, n, o, a;
    t.deleted && (this.deleted = !0), typeof t.status == "string" && (this.status = t.status), t.error !== void 0 && (this.error = t.error ?? null), t.load !== void 0 && (this.load = t.load ?? null);
    for (const [r, l] of Object.entries(t.values ?? {})) this.values.set(r, l);
    for (const [r, l] of Object.entries(t.blocks ?? {})) this.blocks.set(r, l);
    for (const [r, l] of Object.entries(t.forces ?? {})) this.forces.set(r, l);
    for (const r of ((e = t.removed) == null ? void 0 : e.values) ?? []) this.values.delete(r);
    for (const r of ((s = t.removed) == null ? void 0 : s.blocks) ?? []) this.blocks.delete(r);
    for (const r of ((n = t.removed) == null ? void 0 : n.forces) ?? []) this.forces.delete(r);
    for (const [r, l] of Object.entries(t.hands ?? {})) this.hands.set(r, l);
    for (const r of ((o = t.removed) == null ? void 0 : o.hands) ?? []) this.hands.delete(r);
    for (const [r, l] of Object.entries(t.timers ?? {})) this.timers.set(r, l);
    for (const r of ((a = t.removed) == null ? void 0 : a.timers) ?? []) this.timers.delete(r);
    typeof t.now == "number" && (this.skew = t.now * 1e3 - Date.now()), this.version++;
  }
  value(t, e) {
    return this.values.get(Me(t, e));
  }
  forced(t, e) {
    return this.forces.has(Me(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(Me(t, e)) && !this.forced(t, e);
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
function je(i, t) {
  if (i == null) return "?";
  if (typeof i == "boolean") return i ? "1" : "0";
  if (typeof i == "number") {
    if (!Number.isFinite(i) || t === "INT" || Number.isInteger(i)) return String(i);
    const e = Math.abs(i), s = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(i.toFixed(s)));
  }
  return String(i);
}
function is(i) {
  return i === !0 ? "on" : i === !1 ? "off" : "";
}
function Xn(i, t) {
  const e = i.trim().toLowerCase();
  if (t === "BOOL")
    return ["1", "true", "on", "an", "ein"].includes(e) ? !0 : ["0", "false", "aus", "off"].includes(e) ? !1 : null;
  if (!e) return null;
  const s = Number(e.replace(",", "."));
  return Number.isFinite(s) ? t === "INT" ? Math.round(s) : s : null;
}
function $r(i, t) {
  const e = typeof i == "boolean" ? Number(i) : typeof i == "number" ? i : Number(i);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function kr(i, t, e = []) {
  const s = `${t}/`, n = new po(), o = (r, l) => {
    for (const [c, h] of r) c.startsWith(s) && l.set(c.slice(s.length), h);
  };
  o(i.values, n.values), o(i.blocks, n.blocks), o(i.forces, n.forces), o(i.hands, n.hands), o(i.timers, n.timers);
  const a = ["error", "invalid", "ok"];
  for (const r of e) {
    for (const c of r.outputs)
      for (const h of [n.values, n.forces, n.hands]) {
        const p = h.get(Me(`${r.id}/${c}`, "OUT"));
        p !== void 0 && !h.has(Me(r.id, c)) && h.set(Me(r.id, c), p);
      }
    let l;
    for (const [c, h] of n.blocks)
      !c.startsWith(`${r.id}/`) || !a.includes(h) || (!l || a.indexOf(h) < a.indexOf(l)) && (l = h);
    l && !n.blocks.has(r.id) && n.blocks.set(r.id, l);
  }
  return n.skew = i.skew, n.status = i.status, n.error = i.error, n.load = i.load, n.version = i.version, n;
}
const wr = {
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
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  logo: "M4 6h6v5H4zM14 13h6v5h-6zM10 8.5h2.5v7H14"
};
function nt(i, t = 18) {
  return P`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${wr[i] ?? ""}></path></svg>`;
}
var Mr = Object.defineProperty, Nt = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (n = a(t, e, n) || n);
  return n && Mr(t, e, n), n;
};
const Ks = "application/x-yaac-block", Ws = "application/x-yaac-snippet", ln = class ln extends St {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.fed = /* @__PURE__ */ new Set(), this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.constEdit = null, this.timerTick = 0, this.onPointerDown = (t) => {
      var o, a, r;
      if (!this.editor || this.pointerId !== null || (this.autoFit = !1, t.button !== 0 && t.button !== 1)) return;
      t.preventDefault(), this.focus(), this.pointerId = t.pointerId, t.currentTarget.setPointerCapture(t.pointerId);
      let e = this.targetOf(t);
      if (e.kind === "collapse" && t.button === 0 && !this.live) {
        this.pointerId = null, this.editor.toggleCollapse(e.id);
        return;
      }
      if (e.kind === "refjump" && t.button === 0) {
        this.pointerId = null, this.dispatchEvent(new CustomEvent("yaac-ref-jump", { detail: { id: e.id }, bubbles: !0, composed: !0 }));
        return;
      }
      if (this.live) {
        if (this.forceEdit = null, this.readonly && (e.kind === "port" || e.kind === "const") && (e = { kind: "canvas" }), e.kind === "port" && e.dir === "out" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.openForce(e.id, e.port);
          return;
        }
        if (this.constEdit && this.commitConst(), e.kind === "const" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.startConstEdit(e.id, e.port);
          return;
        }
        if (e.kind === "block" && t.button === 0) {
          const l = `b:${e.id}`, c = performance.now();
          if (((o = this.lastPortClick) == null ? void 0 : o.key) === l && c - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, ht(((a = this.editor.model.block(e.id)) == null ? void 0 : a.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: e.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(e.id);
            return;
          }
          this.lastPortClick = { key: l, t: c };
        }
        this.classList.add("panning"), this.editor.pointerDown({ kind: "canvas" }, this.local(t), { shift: !1, ctrl: !1, alt: !1, pan: !0 });
        return;
      }
      this.constEdit && this.commitConst();
      const s = e.kind === "port" && e.dir === "in" ? `p:${e.id}.${e.port}` : e.kind === "junction" || e.kind === "busgrip" ? `j:${e.net}` : e.kind === "lanegrip" ? `l:${e.key}` : e.kind === "sidegrip" ? `s:${e.side}:${e.key}` : e.kind === "block" ? `b:${e.id}` : e.kind === "wire" ? `w:${e.key}` : null;
      if (s && t.button === 0) {
        const l = s, c = performance.now();
        if (((r = this.lastPortClick) == null ? void 0 : r.key) === l && c - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, e.kind === "port" ? this.editor.toggleNegation(e.id, e.port) : e.kind === "junction" || e.kind === "busgrip" ? this.editor.resetBus(e.net) : e.kind === "lanegrip" ? this.editor.resetLane(e.key) : e.kind === "sidegrip" ? this.editor.resetSide(e.key, e.side) : e.kind === "block" ? this.requestEdit(e.id) : e.kind === "wire" && this.editor.deleteWire(e.key);
          return;
        }
        this.lastPortClick = { key: l, t: c };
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
    }, this.wheelRouter = new gr(), this.onDragOver = (t) => {
      var e, s;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(Ks) || (s = t.dataTransfer) != null && s.types.includes(Ws)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var n, o;
      const e = (n = t.dataTransfer) == null ? void 0 : n.getData(Ws);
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
      const s = (o = t.dataTransfer) == null ? void 0 : o.getData(Ks);
      !s || !this.editor || this.live || (t.preventDefault(), this.editor.addBlock(s, this.local(t)), this.focus());
    }, this.onKeyDown = (t) => {
      var a, r;
      const e = this.editor;
      if (!e || t.composedPath()[0] instanceof HTMLInputElement) return;
      this.autoFit = !1;
      const s = t.ctrlKey || t.metaKey, n = t.key.toLowerCase();
      let o = !0;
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
        } else n === "f" && !s ? this.fit() : n === "a" && !s && !this.live ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : t.key === "Enter" && t.shiftKey && e.singleBlock ? e.openQuickAdd(e.singleBlock) : t.key === "Enter" && e.singleBlock ? this.requestEdit(e.singleBlock) : o = !1;
        o && t.preventDefault();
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
    let e = null, s = null, n = null, o = !1;
    for (const a of t.composedPath()) {
      if (a instanceof SVGGElement && a.dataset.inputs && (n = Number(a.dataset.inputs)), a instanceof SVGGElement && a.dataset.const && (s = a.dataset.const), a instanceof SVGGElement && a.dataset.refjump && (o = !0), a instanceof SVGGElement && a.dataset.port && (e = { port: a.dataset.port, dir: a.dataset.dir }), a instanceof SVGGElement && a.dataset.wire) return { kind: "wire", key: a.dataset.wire };
      if (a instanceof SVGGElement && a.dataset.junction) return { kind: "junction", net: a.dataset.junction };
      if (a instanceof SVGGElement && a.dataset.busgrip) return { kind: "busgrip", net: a.dataset.busgrip };
      if (a instanceof SVGGElement && a.dataset.lanegrip) return { kind: "lanegrip", key: a.dataset.lanegrip };
      if (a instanceof SVGGElement && a.dataset.sidegrip)
        return { kind: "sidegrip", key: a.dataset.sidegrip, side: a.dataset.side === "a" ? "a" : "b" };
      if (a instanceof SVGGElement && a.dataset.frameresize) return { kind: "frameresize", id: a.dataset.frameresize };
      if (a instanceof SVGGElement && a.dataset.collapse) return { kind: "collapse", id: a.dataset.collapse };
      if (a instanceof SVGGElement && a.dataset.id)
        return s ? { kind: "const", id: a.dataset.id, port: s } : o ? { kind: "refjump", id: a.dataset.id } : n !== null ? { kind: "inputs", id: a.dataset.id, n } : e ? { kind: "port", id: a.dataset.id, ...e } : { kind: "block", id: a.dataset.id };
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
      const o = Math.max(14, Math.min(36, e.len - 8)), a = t.sideHandles().map((r) => {
        const l = Math.max(10, Math.min(36, r.len - 8));
        return P`<g class="bus-grip" data-sidegrip=${r.key} data-side=${r.side} transform="translate(${r.x} ${r.y})">
        <title>${d("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-l / 2 - 4} width="18" height=${l + 8}></rect>
        <rect class="pill" x="-4.5" y=${-l / 2} width="9" height=${l} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return P`${a}<g class="bus-grip lane" data-lanegrip=${e.key} transform="translate(${e.x} ${e.y})">
      <title>${d("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-o / 2 - 4} y="-9" width=${o + 8} height="18"></rect>
      <rect class="pill" x=${-o / 2} y="-4.5" width=${o} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const s = t.busHandle();
    if (!s) return "";
    const n = Math.max(14, Math.min(36, s.len - 8));
    return P`<g class="bus-grip" data-busgrip=${s.net} transform="translate(${s.x} ${s.y})">
      <title>${d("Drag sideways to move the vertical segment (arrow keys ←/→, Shift = 5 grid steps; double-click = automatic)")}</title>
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
    const s = this.editor, n = nr(s.model, t, e);
    if (n) {
      if (n.type === "BOOL") {
        s.setConstant(t, e, !n.value) && this.requestTune(t);
        return;
      }
      this.constEdit = { id: t, port: e, text: Ke(n.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), s = sn(e);
    return e && s === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? s : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var h;
    const t = this.constEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), n = s && rt(s, e.model.catalog.get(s.type)).find((p) => p.dir === "in" && p.name === t.port);
    if (!t || !n) return "";
    const o = e.viewport.scale, a = e.viewport.toScreen({ x: n.x + ((h = s.neg) != null && h.includes(t.port) ? -11 : -7), y: n.y }), r = Math.max(18, Math.round(16 * o)), l = Math.max(56, Math.round(64 * o)), c = `left:${a.x - l}px;top:${a.y - r / 2}px;width:${l}px;height:${r}px;font-size:${Math.max(11, 10 * o)}px`;
    return x`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${c}
      title=${d("Constant {port}: empty = default, Enter applies, Esc cancels", { port: t.port })} .value=${t.text}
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
    const o = ((l = this.live) == null ? void 0 : l.forces.get(`${t}.${e}`)) ?? ((c = this.live) == null ? void 0 : c.value(t, e)), a = n === "BOOL" || o === null || o === void 0 ? "" : je(o, n);
    this.forceEdit = { id: t, port: e, type: n, text: a, error: !1 }, n !== "BOOL" && this.updateComplete.then(() => {
      var h;
      return (h = this.renderRoot.querySelector(".force-pop input")) == null ? void 0 : h.select();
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
    return P`${t.shownBlocks.map((e) => {
      const s = Object.entries(e.hand ?? {}).filter(([, a]) => a.on).map(([a]) => a);
      if (!s.length) return "";
      const { w: n } = pt(t.model.catalog.get(e.type), e.params), o = d("MANUAL");
      return P`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + n - 46} ${e.y - 16})">
        <title>${d("Manual mode: {ports}", { ports: s.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = Xn(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const t = this.editor, e = t.quickAdd, s = e && t.model.block(e.id), n = s && t.model.catalog.get(s.type), o = n && rt(s, n).find((u) => u.dir === "out" && u.name === e.port), a = n == null ? void 0 : n.outputs[e.port];
    if (!e || !o || !a)
      return this.qaKey = "", "";
    const r = `${e.id}.${e.port}`;
    this.qaKey !== r && (this.qaKey = r, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var u;
      return (u = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : u.focus();
    }));
    const l = ur([...t.model.catalog.values()], a, this.qaText), c = Math.min(this.qaIndex, l.length - 1), h = (u) => {
      var g;
      u && (t.addAfter(u.type), t.quickAdd ? (g = this.renderRoot.querySelector(".quick-add input")) == null || g.focus() : this.focus());
    }, p = () => {
      t.closeQuickAdd(), this.focus();
    }, m = t.viewport.toScreen(o), f = Math.max(4, Math.min(m.x + 12, this.clientWidth - 256)), y = Math.max(4, Math.min(m.y + 10, this.clientHeight - 270));
    return x`<div class="quick-add" style="left:${f}px;top:${y}px" @pointerdown=${(u) => u.stopPropagation()}>
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        placeholder=${d("Next block…")} .value=${this.qaText}
        @input=${(u) => {
      this.qaText = u.target.value, this.qaIndex = 0;
    }}
        @blur=${() => t.quickAdd && p()}
        @keydown=${(u) => {
      if (u.stopPropagation(), u.key === "Escape") p();
      else if (u.key === "Enter") h(l[c]);
      else if (u.key === "ArrowDown") this.qaIndex = Math.min(c + 1, l.length - 1);
      else if (u.key === "ArrowUp") this.qaIndex = Math.max(c - 1, 0);
      else return;
      u.preventDefault();
    }} />
      ${l.length ? l.map((u, g) => x`<div class="qa-item ${g === c ? "sel" : ""}" @pointerdown=${(b) => b.preventDefault()}
              @click=${() => h(u)} @pointerenter=${() => this.qaIndex = g}>
              <b style="background:${u.color}">${to(u)}</b><span>${u.title}</span><small>${u.type}</small></div>`) : x`<div class="qa-none">${this.qaText.trim() ? d("No block for {type} matches “{text}”", { type: a, text: this.qaText.trim() }) : d("No block takes {type}", { type: a })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var h, p, m;
    const t = this.forceEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), n = s && rt(s, e.model.catalog.get(s.type)).find((f) => f.dir === "out" && f.name === t.port);
    if (!t || !n) return "";
    const o = e.viewport.toScreen(n), a = (h = this.live) == null ? void 0 : h.forced(t.id, t.port), r = (p = s.hand) == null ? void 0 : p[t.port], l = `${t.id}.${t.port} = ${je((m = this.live) == null ? void 0 : m.value(t.id, t.port), t.type)}`, c = () => {
      const f = Xn(t.text, t.type);
      f === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: f });
    };
    return x`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(f) => f.stopPropagation()}
      @keydown=${(f) => {
      f.stopPropagation(), f.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${l}</span>
      ${t.type === "BOOL" ? x`<button class="f" title=${d("Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${d("Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : x`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(f) => this.forceEdit = { ...t, text: f.target.value, error: !1 }}
              @keydown=${(f) => f.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${d("Force this value")} @click=${() => this.applyForceText()}>${d("Force")}</button>`}
      ${a ? x`<button title=${d("Remove force")} @click=${() => this.sendForce(null)}>${d("Release")}</button>` : ""}
      <span class="sep"></span>
      ${t.type === "BOOL" ? x`<button class="h" title=${d("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${d("Manual 1")}</button>
            <button class="h" title=${d("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${d("Manual 0")}</button>` : x`<button class="h" title=${d("Manual mode with the entered value (saved)")} @click=${c}>${d("Manual")}</button>`}
      ${r != null && r.on ? x`<button title=${d("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${d("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, s = new Map(e.blocks.map((o) => [o.id, o])), n = new Map(e.wires.map((o) => [`${o.to[0]}.${o.to[1]}`, o.from]));
    return P`${e.shownBlocks.map((o) => {
      const a = e.model.catalog.get(o.type);
      if (!a) return "";
      const { w: r, h: l } = pt(a, o.params), c = t.blockStatus(o.id), p = Object.keys(a.outputs).some((f) => t.forced(o.id, f)) ? "forced" : c === "invalid" || c === "error" ? c : "", m = p === "forced" ? d("Output forced") : p === "invalid" ? d("Invalid: input or output without a valid value") : p === "error" ? d("Error in block") : "";
      return P`<g class="live">
        ${p ? P`<rect class="bstat ${p}" x=${o.x - 3} y=${o.y - 3} width=${r + 6} height=${l + 6} rx="10"><title>${m}</title></rect>` : ""}
        ${rt(o, a).filter((f) => f.dir === "out").map((f) => {
        const y = a.outputs[f.name], u = t.value(o.id, f.name), g = t.forced(o.id, f.name), b = t.hand(o.id, f.name), v = `${g ? "F " : b ? "H " : ""}${je(u, y)}`, $ = v.length * 5.8 + 8, S = `${y} ${y === "BOOL" ? is(u) : ""} ${u == null ? "invalid" : ""} ${g ? "forced" : b ? "hand" : ""}`;
        return P`<g class="live-val ${S}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${$} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${v}</text></g>`;
      })}
        ${o.type === "SEL" ? this.renderSelLive(o, a, t, n) : ""}
        ${rt(o, a).filter((f) => f.dir === "in").map((f) => {
        var R;
        const y = n.get(`${o.id}.${f.name}`);
        if (!y) return "";
        const u = a.inputs[f.name] ?? "REAL";
        let g = t.value(y[0], y[1]);
        u === "BOOL" && ((R = o.neg) != null && R.includes(f.name)) && typeof g == "boolean" && (g = !g);
        const b = je(g, u), v = b.length * 5.8 + 8, $ = s.get(y[0]), S = $ && rt($, e.model.catalog.get($.type)).find((et) => et.dir === "out" && et.name === y[1]);
        if (S && Math.abs(S.y - f.y) < 1 && f.x - S.x < v + 70) return "";
        const M = `in ${u} ${u === "BOOL" ? is(g) : ""} ${g == null ? "invalid" : ""}`;
        return P`<g class="live-val ${M}" pointer-events="none">
            <rect x=${f.x - 6 - v} y=${f.y - 17} width=${v} height="13" rx="4"></rect>
            <text x=${f.x - 2 - v} y=${f.y - 7.5}>${b}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, s = Date.now();
    return P`${e.shownBlocks.map((n) => {
      const o = t.timer(n.id, s), a = e.model.catalog.get(n.type);
      if (!o || !a) return "";
      const { w: r, h: l } = pt(a, n.params), c = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, h = js(o.left), p = h.length * 5.8 + 20;
      return P`<g class="timer-live" pointer-events="none">
        <title>${d("Timer running: {left} of {pt} left", { left: js(o.left), pt: js(o.pt) })}</title>
        <rect class="track" x=${n.x + 3} y=${n.y + l - 4} width=${r - 6} height="2.5" rx="1.25"></rect>
        <rect class="bar" x=${n.x + 3} y=${n.y + l - 4} width=${(r - 6) * c} height="2.5" rx="1.25"></rect>
        <g transform="translate(${n.x + r - p} ${n.y - 17})">
          <rect width=${p} height="13" rx="4"></rect>
          <circle cx="7" cy="6.5" r="3.6"></circle><path d="M7 4.6V6.5L8.3 7.6"></path>
          <text x="14" y="9.5">${h}</text>
        </g></g>`;
    })}`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, s, n) {
    const o = rt(t, e).filter((y) => y.dir === "in" && /^IN\d+$/.test(y.name));
    if (!o.length) return "";
    const a = n.get(`${t.id}.K`), r = a ? s.value(a[0], a[1]) : t.params.K ?? e.input_defaults.K ?? 0, l = $r(r, o.length), c = o[l], h = ji(e), p = t.x + h.x - ae * h.scale / 2, m = t.y + h.y - ke * h.scale / 2, f = o.length > 1 ? 4 + 8 * l / (o.length - 1) : 4;
    return P`<g class="sel-live" pointer-events="none">
      <text x=${c.x + 8} y=${c.y + 3.5}>${c.name}</text>
      <circle cx=${c.x} cy=${c.y} r="4"></circle>
      <g transform="translate(${p} ${m}) scale(${h.scale})">
        <path class="stub" d="M1 4H7" stroke-width=${1 / h.scale}></path>
        <path class="lever" style="d: path('M1 ${f}H7L16 8H23')" stroke-width=${1.8 / Math.sqrt(h.scale)}></path>
      </g></g>`;
  }
  /** The hop arcs are drawn in their own layer on top: they follow the hover of their wire. */
  hoverBridge(t, e) {
    this.renderRoot.querySelectorAll(".bridges [data-bridge]").forEach((s) => {
      s.dataset.bridge === t && s.classList.toggle("hover", e);
    });
  }
  /** A wire at a port its block type no longer has. */
  staleWire(t) {
    const e = this.editor.model, s = (n, o) => {
      var a, r, l;
      return !!((l = (r = e.catalog.get(((a = e.block(n)) == null ? void 0 : a.type) ?? "")) == null ? void 0 : r.stale) != null && l.includes(o));
    };
    return s(t.from[0], t.from[1]) || s(t.to[0], t.to[1]);
  }
  renderWires(t) {
    const e = this.editor, s = this.live, n = Zi(t.lines), o = t.lines.map((r, l) => ({ l: r, d: Ha(r.pts, n[l]), gap: ja(r.pts, n[l]) })).filter((r) => r.d), a = new Set(t.junctions.map((r) => `${r.x},${r.y}`));
    return P`${Rs(
      t.lines,
      (r) => r.key,
      (r, l) => {
        const c = Fn(r.pts, void 0, n[l], void 0, a), h = e.wireSelection.has(r.key), p = !!r.wire.delay, m = s && r.type === "BOOL" ? is(s.value(r.wire.from[0], r.wire.from[1])) : "", f = this.staleWire(r.wire) ? "stale" : "";
        return P`<g class="wire-g ${r.type ?? ""} ${h ? "selected" : ""} ${p ? "delay" : ""} ${m} ${f}" data-wire=${r.key}
          @mouseenter=${() => this.hoverBridge(r.key, !0)} @mouseleave=${() => this.hoverBridge(r.key, !1)}>
          <title>${r.key.replace(">", " → ")}${p ? ` (${d("feedback, delayed by 1 step")})` : ""}
${d("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${c}></path><path class="wire" d=${c}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${o.map((r) => r.gap).join("")}></path>${o.map(({ l: r, d: l }) => {
      const c = s && r.type === "BOOL" ? is(s.value(r.wire.from[0], r.wire.from[1])) : "", h = e.wireSelection.has(r.key);
      return P`<g class="wire-g ${r.type ?? ""} ${h ? "selected" : ""} ${r.wire.delay ? "delay" : ""} ${c}" data-bridge=${r.key}><path class="wire bridge" d=${l}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (r) => P`<g class="junction ${r.type ?? ""}" data-junction=${r.net}>
        <title>${d("Junction of {net} – drag to move, double-click: automatic", { net: r.net })}</title>
        <circle class="hit" cx=${r.x} cy=${r.y} r="7"></circle><circle class="dot" cx=${r.x} cy=${r.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const s = t.b.x >= t.a.x ? Vi(t.a, t.b) : [t.a, t.b];
    return P`
      <g class="targets">
        ${t.targets.map(
      (n) => P`<circle class="target ${n.ok ? "ok" : "bad"}" cx=${n.x} cy=${n.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${Fn(s)}></path>`;
  }
  render() {
    var f, y;
    const t = this.editor;
    if (!t) return x``;
    const e = t.viewport, s = t.dragOffset, n = t.marquee, o = W * 2 * e.scale, a = t.selection.list().join(","), r = t.wireSelection.list().join(","), l = t.layout(), c = t.wirePreview, h = new Set(t.wires.map((u) => `${u.to[0]}.${u.to[1]}`)), p = Ti(t.refs, t.model.plan), m = (u) => t.view.stand.has(u.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(Ht(t.model.catalog.get(u.type), u.params)).filter((g) => !h.has(`${u.id}.${g}`) && !this.fed.has(`${u.id}.${g}`)));
    return x`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(u) => u.preventDefault()}>
        <defs>
          <pattern id="grid" width=${o} height=${o} patternUnits="userSpaceOnUse"
                   x=${(e.x % o + o) % o} y=${(e.y % o + o) % o}>
            <circle class="grid-dot" cx="1" cy="1" r=${e.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="frames">
            ${ue([t.model, t.model.version, a, t.sheet, (f = t.frameResize) == null ? void 0 : f.w, (y = t.frameResize) == null ? void 0 : y.h], () => {
      const u = t.frameResize;
      return Rs(
        t.shownBlocks.filter((g) => g.type === st),
        (g) => g.id,
        (g) => lo(g, t.selection.has(g.id), u && u.id === g.id ? u : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${ue([l, r, this.live, this.liveVersion], () => this.renderWires(l))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks">
            ${ue(
      [t.model, t.model.version, a, t.sheet, t.serverRefs],
      () => Rs(
        t.shownBlocks.filter((u) => u.type !== st),
        (u) => u.id,
        (u) => Gn(u, t.entryOf(u), t.selection.has(u.id), m(u), p.get(u.id))
      )
    )}
          </g>
          ${ue([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${ue([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var u;
      return (u = this.live) != null && u.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${ue([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${s ? P`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.shownBlocks.filter((u) => s.ids.has(u.id)).map((u) => Gn(u, t.entryOf(u), !0))}
              </g>` : ""}
          ${c ? this.renderPreview(c, e.scale) : ""}
          ${n ? P`<rect class="marquee" x=${n.x} y=${n.y} width=${n.w} height=${n.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.blocks.length ? "" : x`<div class="empty"><div><b>${d("Empty plan")}</b>${d("Drag blocks here from the library")}</div></div>`}
      ${t.hint ? x`<div class="hint">${t.hint}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : this.renderQuickAdd()}
      <div class="zoom">
        <button title=${d("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${nt("minus", 16)}</button>
        <span class="pct">${Math.round(e.scale * 100)} %</span>
        <button title=${d("Zoom in")} @click=${() => this.zoomStep(1.25)}>${nt("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${d("Fit (F)")} @click=${() => this.fit()}>${nt("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var s;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (s = this.editor) == null || s.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
ln.styles = Xt`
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
    .port.stale .dot { fill: var(--yaac-error); }
    .port.stale text { fill: var(--yaac-error); text-decoration: line-through; }
    .wire-g.stale.stale .wire { --wc: var(--yaac-error); stroke-dasharray: 3 3; --mix: 100%; }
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
let vt = ln;
Nt([
  U({ attribute: !1 })
], vt.prototype, "editor");
Nt([
  U({ attribute: !1 })
], vt.prototype, "live");
Nt([
  U({ type: Number })
], vt.prototype, "liveVersion");
Nt([
  U({ type: Boolean })
], vt.prototype, "readonly");
Nt([
  U({ attribute: !1 })
], vt.prototype, "fed");
Nt([
  N()
], vt.prototype, "qaText");
Nt([
  N()
], vt.prototype, "qaIndex");
Nt([
  N()
], vt.prototype, "forceEdit");
Nt([
  N()
], vt.prototype, "constEdit");
Nt([
  N()
], vt.prototype, "timerTick");
customElements.define("yaac-canvas", vt);
var Sr = Object.defineProperty, ws = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (n = a(t, e, n) || n);
  return n && Sr(t, e, n), n;
};
const Gs = {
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
function Er(i, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const n of Object.keys(Gs)) s.set(n, []);
  for (const n of i) {
    const o = `${n.type} ${n.symbol} ${n.title} ${n.desc} ${d(Gs[n.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (s.has(n.category) || s.set(n.category, []), s.get(n.category).push(n));
  }
  return [...s].filter(([, n]) => n.length);
}
const Ar = ["math_adv", "templates"];
function _r(i, t) {
  const e = t.trim().toLowerCase(), s = i.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), n = (o, a) => o.name.localeCompare(a.name);
  return { templates: s.filter((o) => o.builtin).sort(n), own: s.filter((o) => !o.builtin) };
}
function Us(i, t, e) {
  return !e.trim() && t.has(i);
}
const cn = class cn extends St {
  constructor() {
    super(...arguments), this.collapsed = new Set(Ar), this.catalog = [], this.snippets = [], this.filter = "";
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
    return x`<div class="item snip" draggable="true"
        title=${`${t.name}
${t.desc ?? ""}
${d("{n} blocks – drag or click to insert", { n: t.blocks.length })}`}
        @click=${() => this.emit("yaac-snippet-insert", { id: t.id })}
        @dragstart=${(e) => {
      e.dataTransfer.setData(Ws, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
    }}>
        <span class="sym snipsym ${t.builtin ? "tpl" : ""}">${t.blocks.length}</span>
        <span class="text"><span class="name">${t.name}</span><span class="type">${t.desc || "Snippet"}</span></span>
        ${t.builtin ? "" : x`<span class="del" title=${d("Delete snippet")} @click=${(e) => {
      e.stopPropagation(), this.emit("yaac-snippet-delete", { id: t.id });
    }}>×</span>`}
      </div>`;
  }
  render() {
    const t = Er(this.catalog, this.filter), { templates: e, own: s } = _r(this.snippets, this.filter), n = Us("templates", this.collapsed, this.filter);
    return x`
      <label class="search">
        ${nt("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${d("Search blocks")} .value=${this.filter}
               @input=${(o) => this.filter = o.target.value} />
      </label>
      <div class="list">
        ${e.length ? x`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${n ? "shut" : ""}">▾</span>${d("Templates")}<span>${e.length}</span>
            </h4>
            ${(n ? [] : e).map((o) => this.snippetItem(o))}` : ""}
        ${s.length ? x`<h4>Snippets<span>${s.length}</span></h4>
            ${s.map((o) => this.snippetItem(o))}` : ""}
        ${t.length || s.length || e.length ? "" : x`<div class="none">${d("Nothing found")}</div>`}
        ${t.map(
      ([o, a]) => x`
            <h4 class="fold" @click=${() => this.toggle(o)}>
              <span class="caret ${Us(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${d(Gs[o] ?? o)}<span>${a.length}</span>
            </h4>
            ${(Us(o, this.collapsed, this.filter) ? [] : a).map(
        (r) => x`
                <div class="item" draggable="true" title=${`${r.title} (${r.type})
${r.desc}${ht(r.type) ? `
${d("Double-click: edit block type")}` : ""}`}
                     @dblclick=${() => ht(r.type) && this.emit("yaac-type-open", { id: r.type.slice(Jt.length) })}
                     @dragstart=${(l) => {
          l.dataTransfer.setData(Ks, r.type), l.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${$s(r.type) ? Ua(r.type) : to(r)}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
cn.styles = Xt`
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
    .name { overflow-wrap: anywhere; }
    .type { font-size: 10.5px; color: var(--yaac-muted); overflow-wrap: anywhere; }
    .snipsym { background: var(--yaac-surface-2); color: var(--yaac-text); border: 1px dashed var(--yaac-muted); }
    .snipsym.tpl { border-style: solid; border-color: var(--yaac-accent); }
    .item .del { margin-left: auto; padding: 0 6px; border-radius: 6px; opacity: 0; color: var(--yaac-muted); cursor: pointer; }
    .item:hover .del { opacity: 1; }
    .item .del:hover { color: var(--yaac-error); background: var(--yaac-surface-2); }
    .none { padding: 24px 8px; text-align: center; color: var(--yaac-muted); }
  `;
let he = cn;
ws([
  N()
], he.prototype, "collapsed");
ws([
  U({ attribute: !1 })
], he.prototype, "catalog");
ws([
  U({ attribute: !1 })
], he.prototype, "snippets");
ws([
  N()
], he.prototype, "filter");
customElements.define("yaac-library", he);
const Or = ["number", "input_number"], Cr = [...Or, "climate", "light"], Tr = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], Pr = /* @__PURE__ */ new Set([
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
]), Nr = [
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
], Br = ["sensor", "number", "input_number", "counter"], Rr = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function zr(i) {
  if (Array.isArray(i)) {
    const t = i[0];
    return typeof t == "object" && t !== null && ("datetime" in t || "period_start" in t);
  }
  if (typeof i == "object" && i !== null) {
    const t = Object.keys(i);
    return t.length > 0 && !Number.isNaN(Date.parse(t[0]));
  }
  return !1;
}
function uo(i, t, e = "") {
  if (i.startsWith("weather.")) return !0;
  const s = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : Rr).some((n) => zr(s[n]));
}
function Ir(i, t) {
  const e = String(t.entity_id ?? ""), s = i[e];
  if (!e) return null;
  if (s && !uo(e, s, String(t.attribute ?? ""))) return d("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const n = t.hours_back, o = n === void 0 || n === "" ? 24 : Number(n), a = String(t.field || "temperature");
  return !e.startsWith("weather.") || !s || !(o > 0) || t.history_entity || a in (s.attributes ?? {}) ? null : d("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: a });
}
function Lr(i, t = "entity_id") {
  var o, a;
  if (!(t in i.params)) return null;
  if (((o = i.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (a = i.meta[t]) == null ? void 0 : a.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const s = Object.values(i.outputs), n = Object.values(i.inputs);
  return !n.length && s.length ? { dir: "in", type: s[0] } : n.length ? { dir: "out", type: n[0] } : null;
}
function Dr(i, t, e) {
  const s = i.split(".")[0];
  if (e.forecast) return uo(i, t);
  if (e.domains) return e.domains.includes(s);
  if (e.dir === "out") return (e.type === "BOOL" ? Tr : Cr).includes(s);
  const n = t.state, o = n === "unavailable" || n === "unknown";
  return e.type === "BOOL" ? Nr.includes(s) || Pr.has(n) : Br.includes(s) && o || n.trim() !== "" && Number.isFinite(Number(n));
}
function Hr(i, t, e = "", s = !1, n = 100) {
  var r, l;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), a = [];
  for (const c of Object.keys(i).sort()) {
    const h = i[c];
    if (t && !s && !Dr(c, h, t)) continue;
    const p = String(((r = h.attributes) == null ? void 0 : r.friendly_name) ?? ""), m = `${c} ${p}`.toLowerCase();
    if (o.every((f) => m.includes(f)) && (a.push({ id: c, name: p, state: h.state, unit: String(((l = h.attributes) == null ? void 0 : l.unit_of_measurement) ?? "") }), a.length >= n))
      break;
  }
  return a;
}
function jr(i, t) {
  var e;
  return Object.keys(((e = i[t]) == null ? void 0 : e.attributes) ?? {}).filter((s) => s !== "friendly_name").sort();
}
const Ms = Xt`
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
`, Jn = "yaac-dialog-ghost";
var Ur = Object.defineProperty, nn = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (n = a(t, e, n) || n);
  return n && Ur(t, e, n), n;
};
class pe extends St {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(Jn) === "1", this.drag = null, this.onHostDown = (t) => {
      t.composedPath()[0] === this && this.requestClose();
    }, this.onHeaderDown = (t) => {
      if (t.target.closest("button") || t.button !== 0) return;
      const e = t.currentTarget;
      e.setPointerCapture(t.pointerId), this.drag = { x: t.clientX, y: t.clientY, dx: this.dx, dy: this.dy };
      const s = (o) => {
        this.drag && (this.dx = this.drag.dx + o.clientX - this.drag.x, this.dy = this.drag.dy + o.clientY - this.drag.y);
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
    return x`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${d("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(Jn, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
nn([
  N()
], pe.prototype, "dx");
nn([
  N()
], pe.prototype, "dy");
nn([
  N()
], pe.prototype, "ghost");
var Fr = Object.defineProperty, Te = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (n = a(t, e, n) || n);
  return n && Fr(t, e, n), n;
};
const dn = class dn extends St {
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
    return Hr(this.states, this.entityRole, t, this.all, 100);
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
    return x`
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "" : "missing"} .value=${this.value} placeholder=${d("e.g. sensor.temperature")}
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${e ? "" : x`<div class="warn">${d("Entity does not exist in Home Assistant")}</div>`}
      ${this.open ? x`<div class="list" @pointerdown=${(s) => s.preventDefault()}>
            ${t.length ? t.map(
      (s, n) => x`<div class="opt ${n === this.active ? "active" : ""}" @click=${() => this.choose(s.id)}>
                    <span class="id">${s.id}</span><span class="state">${s.state}${s.unit ? ` ${s.unit}` : ""}</span>
                    <span class="name">${s.name}</span></div>`
    ) : x`<div class="empty">${d("No matching entity")}</div>`}
            ${this.entityRole ? x`<div class="foot"><span>${t.length >= 100 ? d("First 100 matches") : d("{n} matches", { n: t.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(s) => this.all = s.target.checked} />
                    ${d("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
dn.styles = Xt`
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
let Lt = dn;
Te([
  U()
], Lt.prototype, "value");
Te([
  U({ attribute: !1 })
], Lt.prototype, "states");
Te([
  U({ attribute: !1 })
], Lt.prototype, "entityRole");
Te([
  N()
], Lt.prototype, "open");
Te([
  N()
], Lt.prototype, "all");
Te([
  N()
], Lt.prototype, "active");
customElements.define("yaac-entity-picker", Lt);
function qr(i, t, e) {
  const s = [...new Set(i.map((r) => r.trim()).filter(Boolean))], n = t.trim().toLocaleLowerCase();
  if (!e || !n) return s;
  const o = [], a = [];
  for (const r of s) {
    const l = r.toLocaleLowerCase();
    l.startsWith(n) ? o.push(r) : l.includes(n) && a.push(r);
  }
  return [...o, ...a];
}
var Vr = Object.defineProperty, Pe = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (n = a(t, e, n) || n);
  return n && Vr(t, e, n), n;
};
const hn = class hn extends St {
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
    return qr(this.options, this.value, this.typed);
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
    return s < 0 ? t : x`${t.slice(0, s)}<b>${t.slice(s, s + e.length)}</b>${t.slice(s + e.length)}`;
  }
  render() {
    const t = this.open ? this.shown : [];
    return x`
      <div class="field">
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" spellcheck="false"
          class=${this.inputClass} .value=${this.value} placeholder=${this.placeholder}
          @focus=${() => this.show()} @click=${() => !this.open && this.show()}
          @blur=${() => setTimeout(() => this.open = !1, 150)}
          @input=${this.onInput} @keydown=${this.onKey} />
        <button class="caret" type="button" tabindex="-1" title=${d("Show suggestions")}
          @pointerdown=${(e) => e.preventDefault()}
          @click=${() => {
      var e;
      this.open ? this.open = !1 : ((e = this.renderRoot.querySelector("input")) == null || e.focus(), this.show());
    }}>▼</button>
      </div>
      ${this.open ? x`<div class="list" role="listbox" @pointerdown=${(e) => e.preventDefault()}>
            ${t.length ? t.map(
      (e, s) => x`<div class="opt ${s === this.active ? "active" : ""} ${e === this.value.trim() ? "cur" : ""}" role="option"
                    @click=${() => this.choose(e)}>${this.label(e)}</div>`
    ) : x`<div class="empty">${this.options.length ? d("No match – the text is used as typed") : d("No suggestions")}</div>`}
          </div>` : ""}`;
  }
};
hn.styles = Xt`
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
let Dt = hn;
Pe([
  U()
], Dt.prototype, "value");
Pe([
  U({ attribute: !1 })
], Dt.prototype, "options");
Pe([
  U()
], Dt.prototype, "placeholder");
Pe([
  U()
], Dt.prototype, "inputClass");
Pe([
  N()
], Dt.prototype, "open");
Pe([
  N()
], Dt.prototype, "active");
customElements.define("yaac-combo", Dt);
function cs(i, t) {
  if (i.x0 === i.x1) return null;
  let e = i.y0 + (t - i.x0) * (i.y1 - i.y0) / (i.x1 - i.x0);
  return i.clamp && (e = Math.min(Math.max(e, Math.min(i.y0, i.y1)), Math.max(i.y0, i.y1))), e;
}
function Kr(i, t) {
  let e = Math.min(i.x0, i.x1), s = Math.max(i.x0, i.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), s = Math.max(s, t));
  const n = s - e || Math.abs(e) || 1, o = e - n * 0.25, a = s + n * 0.25, r = [o, a, i.x0, i.x1].map((p) => cs(i, p)).filter((p) => p !== null);
  let l = Math.min(...r, i.y0, i.y1), c = Math.max(...r, i.y0, i.y1);
  const h = c - l || Math.abs(l) || 1;
  return l -= h * 0.1, c += h * 0.1, { xmin: o, xmax: a, ymin: l, ymax: c };
}
function Zn(i, t, e = 5) {
  const s = (t - i) / e;
  if (!(s > 0) || !Number.isFinite(s)) return [i];
  const n = 10 ** Math.floor(Math.log10(s)), o = [1, 2, 2.5, 5, 10].map((r) => r * n).find((r) => r >= s), a = [];
  for (let r = Math.ceil(i / o) * o; r <= t + o * 1e-9; r += o) a.push(Math.round(r / o) * o);
  return a;
}
var Wr = Object.defineProperty, on = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (n = a(t, e, n) || n);
  return n && Wr(t, e, n), n;
};
const Ot = 460, Bt = 230, xt = 44, jt = 12, te = 10, ee = 26, pn = class pn extends St {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return x`<div class="none">${d("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = Kr(t, this.live), s = (m) => xt + (m - e.xmin) / (e.xmax - e.xmin) * (Ot - xt - jt), n = (m) => te + (1 - (m - e.ymin) / (e.ymax - e.ymin)) * (Bt - te - ee), a = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((m) => `${s(m)},${n(cs(t, m))}`).join(" "), r = (m) => je(m, "REAL"), l = (m, f, y) => {
      const u = y.length * 6.2 + 10, g = Math.min(Math.max(m + 8, xt), Ot - jt - u), b = Math.max(f - 22, te);
      return P`<g class="lbl"><rect x=${g} y=${b} width=${u} height="17" rx="5"></rect><text x=${g + 5} y=${b + 12.5}>${y}</text></g>`;
    }, c = this.hoverX, h = c === null ? null : cs(t, c), p = this.live === void 0 ? null : cs(t, this.live);
    return x`<svg viewBox="0 0 ${Ot} ${Bt}"
      @pointermove=${(m) => {
      const f = m.currentTarget.getBoundingClientRect(), y = (m.clientX - f.left) / f.width * Ot;
      this.hoverX = y < xt || y > Ot - jt ? null : e.xmin + (y - xt) / (Ot - xt - jt) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${Zn(e.xmin, e.xmax, 6).map((m) => P`<line class="grid" x1=${s(m)} x2=${s(m)} y1=${te} y2=${Bt - ee}></line>
        <text class="tick" x=${s(m)} y=${Bt - ee + 14} text-anchor="middle">${r(m)}</text>`)}
      ${Zn(e.ymin, e.ymax, 5).map((m) => P`<line class="grid" x1=${xt} x2=${Ot - jt} y1=${n(m)} y2=${n(m)}></line>
        <text class="tick" x=${xt - 5} y=${n(m) + 3.5} text-anchor="end">${r(m)}</text>`)}
      <line class="axis" x1=${xt} x2=${Ot - jt} y1=${Bt - ee} y2=${Bt - ee}></line>
      <line class="axis" x1=${xt} x2=${xt} y1=${te} y2=${Bt - ee}></line>
      <text class="tick" x=${Ot - jt} y=${Bt - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${te + 8}>OUT</text>
      <polyline class="curve" points=${a}></polyline>
      <circle class="pt" cx=${s(t.x0)} cy=${n(t.y0)} r="4"></circle>
      <circle class="pt" cx=${s(t.x1)} cy=${n(t.y1)} r="4"></circle>
      ${p !== null && this.live !== void 0 ? P`<circle class="live" cx=${s(this.live)} cy=${n(p)} r="5.5"><title>${d("current")}</title></circle>
            ${c === null ? l(s(this.live), n(p), `IN ${r(this.live)} → ${r(p)}`) : ""}` : ""}
      ${c !== null && h !== null ? P`<line class="cross" x1=${s(c)} x2=${s(c)} y1=${te} y2=${Bt - ee}></line>
            <line class="cross" x1=${xt} x2=${Ot - jt} y1=${n(h)} y2=${n(h)}></line>
            <circle class="hit" cx=${s(c)} cy=${n(h)} r="3.5"></circle>
            ${l(s(c), n(h), `${r(c)} → ${r(h)}`)}` : ""}
    </svg>`;
  }
};
pn.styles = Xt`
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
let Ae = pn;
on([
  U({ attribute: !1 })
], Ae.prototype, "cfg");
on([
  U({ attribute: !1 })
], Ae.prototype, "live");
on([
  N()
], Ae.prototype, "hoverX");
customElements.define("yaac-scale-chart", Ae);
function Gr(i) {
  return i.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, s = ""] = t.split("=", 2), n = e.trim().split(/\s+/), o = n.pop() ?? "";
    return { days: n.join(" "), time: o, value: s.trim() };
  });
}
function Fs(i) {
  return i.filter((t) => t.time.trim()).map((t) => ({ ...t, key: Xr(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function Xr(i) {
  const [t, e = "0"] = i.split(":"), s = Number(t) * 60 + Number(e);
  return Number.isFinite(s) ? s : 9999;
}
var Jr = Object.defineProperty, ft = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (n = a(t, e, n) || n);
  return n && Jr(t, e, n), n;
};
const un = class un extends pe {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.liveInputs = {}, this.typeActions = !1, this.raw = {}, this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !(t.composedPath()[0] instanceof HTMLTextAreaElement)) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = sr(this.entry, this.block.params);
    const t = this.block.params, e = {};
    for (const s of this.fields) {
      const n = Object.prototype.hasOwnProperty.call(t, s.key), o = n ? t[s.key] : s.default;
      s.kind === "bool" ? e[s.key] = !!o : s.kind === "optional" ? e[s.key] = o == null ? "" : s.type === "BOOL" ? String(!!o) : Ke(o) : s.kind === "number" ? e[s.key] = n ? Ke(o) : "" : e[s.key] = String(o ?? "");
    }
    this.raw = e, this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1, this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  parsed() {
    return this.fields.map((t) => ({ f: t, r: Kn(t, this.raw[t.key]) }));
  }
  apply() {
    var a, r;
    const t = this.parsed();
    if (t.some(({ r: l }) => !l.ok) || this.idProblem()) return;
    const e = re in this.block.params ? { [re]: this.block.params[re] } : {};
    for (const { f: l, r: c } of t)
      l.input && this.wired.has(l.key) ? l.key in this.block.params && (e[l.key] = this.block.params[l.key]) : c.ok && c.value !== void 0 && (e[l.key] = c.value);
    const s = {};
    for (const [l, c] of Object.entries(this.expose)) {
      const h = {};
      (a = c.name) != null && a.trim() && (h.name = c.name.trim()), (r = c.unit) != null && r.trim() && (h.unit = c.unit.trim()), s[l] = h;
    }
    const n = {};
    for (const [l, c] of Object.entries(this.hand)) (c.on || c.ha) && (n[l] = { on: c.on, value: c.value, ha: !!c.ha });
    const o = { id: this.blockId.trim(), params: e, comment: this.comment.trim(), expose: s, hand: n };
    this.entry.retain && (o.retain = this.retain), this.dispatchEvent(new CustomEvent("apply", { detail: o }));
  }
  idProblem() {
    const t = this.blockId.trim();
    return t === this.block.id || !this.idError ? null : this.idError(t);
  }
  renderId() {
    if (!this.idError) return x`${this.block.id}`;
    const t = this.idProblem();
    return x`<input type="text" class="id ${t ? "bad" : ""}" .value=${this.blockId} size=${Math.max(4, this.blockId.length)}
      spellcheck="false" title=${t ?? d("Block id (click to rename)")} aria-label=${d("Block id (click to rename)")}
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
    const s = this.raw[t.key], n = t.input && this.wired.has(t.key), o = (c) => this.set(t.key, c.target.value), a = (c) => this.set(t.key, c.detail.value);
    if (t.kind === "entity")
      return x`<yaac-entity-picker .value=${String(s)} .states=${this.states} .entityRole=${Lr(this.entry, t.key)}
        @change=${(c) => this.set(t.key, c.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return x`<label class="check"><input type="checkbox" .checked=${!!s} ?disabled=${n}
        @change=${(c) => this.set(t.key, c.target.checked)} />${d(s ? "1 (on)" : "0 (off)")}</label>`;
    if (t.kind === "choice")
      return x`<select .value=${String(s)} @change=${o}>
        ${t.meta.options.map((c) => x`<option value=${c} ?selected=${c === String(s)}>${c}</option>`)}</select>`;
    if (t.kind === "optional" && t.type === "BOOL")
      return x`<select .value=${String(s)} @change=${o}>
        <option value="" ?selected=${s === ""}>${d("empty: hold last value")}</option>
        <option value="false" ?selected=${s === "false"}>${d("0 (off)")}</option>
        <option value="true" ?selected=${s === "true"}>${d("1 (on)")}</option></select>`;
    if (this.entry.category === "ref" && t.key === "name")
      return x`<yaac-combo placeholder=${d("e.g. setpoint_living")} .value=${String(s)} .options=${this.refNames} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && ((l = t.meta.suggest) != null && l.length))
      return x`<yaac-combo .value=${String(s)} .options=${t.meta.suggest} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const c = Gr(String(s)), h = (m, f, y) => this.set(t.key, Fs(c.map((u, g) => g === m ? { ...u, [f]: y } : u))), p = (m, f, y, u) => x`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${u}" placeholder=${y} .value=${c[m][f]} @change=${(g) => h(m, f, g.target.value)} />`;
      return x`<div class="program">
        ${c.map(
        (m, f) => x`<div class="prow">
            ${p(f, "days", d("daily"), "7em")} ${p(f, "time", "06:00", "4.5em")} = ${p(f, "value", "0", "4em")}
            <button type="button" title=${d("Delete row")} @click=${() => this.set(t.key, Fs(c.filter((y, u) => u !== f)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, Fs([...c, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${d("Switch point")}</button>
        ${e ? x`<input type="text" class="bad" .value=${String(s)} @input=${o} />` : F}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const c = String(this.raw.entity_id ?? "");
      return x`<yaac-combo .value=${String(s)} placeholder=${d("empty = state")} .options=${jr(this.states, c)} @change=${a}></yaac-combo>`;
    }
    const r = t.kind === "optional" ? d("empty: hold last value") : t.kind === "number" ? d("Default {value}", { value: Ke(t.default) }) : "";
    return x`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(s)} placeholder=${n ? d("wired") : r} ?disabled=${n} @input=${o} />`;
  }
  renderField(t, e) {
    const s = t.meta.unit ? x` <span class="unit">[${t.meta.unit}]</span>` : F;
    return x`<div class="row">
      <label title=${t.key}>${Mt(this.entry, t.key)}${s}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? x`<div class="err">${e}</div>` : F}
        ${t.desc ? x`<div class="help">${t.desc}${t.input && this.wired.has(t.key) ? ` · ${d("wired")}` : ""}</div>` : F}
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
    if (!t.length || this.entry.type.startsWith("OUT_")) return F;
    const e = (s, n, o) => {
      var a;
      return x`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((a = this.expose[s]) == null ? void 0 : a[n]) ?? ""} placeholder=${o}
      @input=${(r) => this.setExpose(s, { ...this.expose[s], [n]: r.target.value })} />`;
    };
    return x`<h3>${d("Expose as HA sensor")}</h3>
      ${t.map(([s, n]) => {
      const o = s in this.expose;
      return x`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(a) => this.setExpose(s, a.target.checked ? {} : null)} />${Mt(this.entry, s)}</label>
          <div>
            ${o ? x`${e(s, "name", d("Name (empty = plan, block, output)"))}
                  ${n === "BOOL" ? F : e(s, "unit", d("Unit, e.g. °C"))}
                  <div class="help">${n === "BOOL" ? "binary_sensor" : "sensor"}, ${d("entity ID follows the name")}</div>` : x`<div class="help">${n}</div>`}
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
    return this.entry.retain ? x`<h3>${d("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(t) => this.retain = t.target.checked} />${d("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? d("Continues where it stopped (time while HA is off does not count)") : d("Starts from scratch after a restart")}</div>` : F;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs);
    return t.length ? x`<h3>${d("Manual mode")}</h3>
      ${t.map(([e, s]) => {
      const n = this.hand[e], o = s === "BOOL" ? x`<label class="check"><input type="checkbox" .checked=${!!(n != null && n.value)}
                @change=${(a) => this.setHand(e, { value: a.target.checked })} />${d("Manual value 1")}</label>` : x`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(n == null ? void 0 : n.value) === null || (n == null ? void 0 : n.value) === void 0 ? "" : String(n.value)} placeholder=${d("Manual value")}
                @input=${(a) => {
        const r = parseFloat(a.target.value);
        this.setHand(e, { value: Number.isFinite(r) ? r : 0 });
      }} />`;
      return x`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(n != null && n.on)}
            @change=${(a) => this.setHand(e, { on: a.target.checked })} />${Mt(this.entry, e)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(n != null && n.ha)}
              @change=${(a) => this.setHand(e, { ha: a.target.checked })} />${d("Controllable in HA")}</label>
            <div class="help">${n != null && n.on ? d("Output is at the manual value") : d("Automatic")}${n != null && n.ha ? ` · ${d("switch “… Manual” + {kind} “… Manual value”", { kind: s === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : F;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const s = this.liveInputs[e];
      if (this.wired.has(e) && typeof s == "number") return s;
      const n = this.fields.find((r) => r.key === e), o = n ? Kn(n, this.raw[e]) : null, a = o != null && o.ok && typeof o.value == "number" ? o.value : Number((n == null ? void 0 : n.default) ?? 0);
      return Number.isFinite(a) ? a : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return x`<h3>${d("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">${d("Hover over the chart: IN → OUT.")} ${typeof t == "number" ? d("Green dot: current value.") : ""}</div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? Ir(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), s = new Map(e.map(({ f: l, r: c }) => [l.key, c.ok ? void 0 : c.error])), n = this.fields.filter((l) => !l.input), o = this.fields.filter((l) => l.input), a = this.idProblem(), r = !!a || e.some(({ f: l, r: c }) => !c.ok && !(l.input && this.wired.has(l.key)));
    return x`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${d("Properties {id}", { id: this.block.id })} @pointerdown=${(l) => l.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${t.desc ? x`<p class="desc">${t.desc}</p>` : F}
          ${a ? x`<p class="err">${a}</p>` : F}
          ${this.blockId.trim() !== this.block.id && !a && Object.keys(this.block.expose ?? {}).length ? x`<p class="warn">${d("Exposed outputs of this block become new HA entities after renaming.")}</p>` : F}
          ${this.warning() ? x`<p class="warn">${this.warning()}</p>` : F}
          ${n.length ? x`<h3>${d("Parameters")}</h3>${n.map((l) => this.renderField(l, s.get(l.key)))}` : F}
          ${o.length ? x`<h3>${d("Constants at inputs")}</h3>${o.map((l) => this.renderField(l, s.get(l.key)))}` : F}
          ${t.type === "SCALE" ? this.renderScale() : F}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${t.type === "NOTE" ? d("Text") : t.type === "FRAME" ? d("Title") : d("Comment")}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2}
            placeholder=${t.type === "NOTE" ? d("Text of the note") : t.type === "FRAME" ? d("e.g. Outdoor temperature") : d("Shown below the block")} .value=${this.comment}
            @input=${(l) => this.comment = l.target.value}></textarea>
        </div>
        <footer>
          ${this.typeActions && t.type === "FRAME" ? x`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${d("Save as block type…")}</button>` : F}
          ${this.typeActions && ht(t.type) ? x`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${d("Edit block type")}</button>` : F}
          <button @click=${() => this.close()}>${d("Cancel")}</button>
          <button class="primary" ?disabled=${r} @click=${() => this.apply()}>${d("Apply")}</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector(".card")) == null || t.focus();
  }
};
un.styles = Ms;
let ct = un;
ft([
  U({ attribute: !1 })
], ct.prototype, "block");
ft([
  U({ attribute: !1 })
], ct.prototype, "entry");
ft([
  U({ attribute: !1 })
], ct.prototype, "wired");
ft([
  U({ attribute: !1 })
], ct.prototype, "refNames");
ft([
  U({ attribute: !1 })
], ct.prototype, "states");
ft([
  U({ attribute: !1 })
], ct.prototype, "idError");
ft([
  U({ attribute: !1 })
], ct.prototype, "liveInputs");
ft([
  U({ type: Boolean })
], ct.prototype, "typeActions");
ft([
  N()
], ct.prototype, "raw");
ft([
  N()
], ct.prototype, "comment");
ft([
  N()
], ct.prototype, "blockId");
ft([
  N()
], ct.prototype, "expose");
ft([
  N()
], ct.prototype, "hand");
ft([
  N()
], ct.prototype, "retain");
customElements.define("yaac-block-dialog", ct);
var Zr = Object.defineProperty, Zt = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (n = a(t, e, n) || n);
  return n && Zr(t, e, n), n;
};
const fn = class fn extends pe {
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
    return { name: this.name.trim(), mode: this.mode, cycle_ms: sn(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(Wn(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = Wn(this.values), e = (s) => (n) => s(n.target.value);
    return x`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${d("Plan settings")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${d("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${d("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((s) => this.name = s)} />
            ${t.name ? x`<div class="err">${t.name}</div>` : F}</div></div>
          <div class="row"><label>${d("Group")}</label><div>
            <yaac-combo placeholder=${d(Rt)} .value=${this.group} .options=${this.groups}
              @change=${(s) => this.group = s.detail.value}></yaac-combo></div></div>
          <div class="row"><label>${d("Mode")}</label><div>
            <select .value=${this.mode} @change=${e((s) => this.mode = s)}>
              <option value="event" ?selected=${this.mode === "event"}>${d("Event")}</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>${d("Cycle")}</option>
            </select>
            <div class="help">${this.mode === "event" ? d("Evaluates only when an input changes or a timer block wakes up.") : d("Evaluates the whole plan at a fixed interval.")}</div></div></div>
          ${this.mode === "cycle" ? x`<div class="row"><label>${d("Cycle time")} <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((s) => this.cycle = s)} />
                ${t.cycle_ms ? x`<div class="err">${t.cycle_ms}</div>` : F}</div></div>` : F}
          <div class="row"><label>${d("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(s) => this.enabled = s.target.checked} />${d("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? d("Takes effect on the next save.") : d("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
        </div>
        <footer>
          <button @click=${() => this.dispatchEvent(new CustomEvent("close"))}>${d("Cancel")}</button>
          <button class="primary" ?disabled=${Object.keys(t).length > 0} @click=${() => this.apply()}>${d("Apply")}</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector("input")) == null || t.focus();
  }
};
fn.styles = Ms;
let At = fn;
Zt([
  U({ attribute: !1 })
], At.prototype, "plan");
Zt([
  U({ type: Boolean })
], At.prototype, "saved");
Zt([
  N()
], At.prototype, "name");
Zt([
  N()
], At.prototype, "mode");
Zt([
  N()
], At.prototype, "cycle");
Zt([
  N()
], At.prototype, "enabled");
Zt([
  N()
], At.prototype, "group");
Zt([
  U({ attribute: !1 })
], At.prototype, "groups");
customElements.define("yaac-plan-dialog", At);
var Yr = Object.defineProperty, es = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (n = a(t, e, n) || n);
  return n && Yr(t, e, n), n;
};
const mn = class mn extends pe {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(Le)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((s) => this.picked.has(Le(s))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const s = new Set(this.picked);
    e ? s.add(Le(t)) : s.delete(Le(t)), this.picked = s;
  }
  where(t) {
    const e = t.sheet_name || t.sheet;
    return t.plan_id === this.planId ? `${e} · ${t.block_id}` : `${t.plan_name} / ${e} · ${t.block_id}`;
  }
  render() {
    return x`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${d("Rename reference")} @pointerdown=${(t) => t.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${d("Rename reference")}</h2>
          <div class="sub">${this.from} → ${this.to}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="help">${d("These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):")}</div>
          ${this.links.map(
      (t) => x`<label class="check"><input type="checkbox" .checked=${this.picked.has(Le(t))}
              @change=${(e) => this.toggle(t, e.target.checked)} />${this.where(t)}</label>`
    )}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${d("Cancel")}</button>
          <button @click=${() => this.apply(!1)}>${d("Only this block")}</button>
          <button class="primary" ?disabled=${!this.picked.size} @click=${() => this.apply(!0)}>${d("Rename selected")}</button>
        </footer>
      </div>`;
  }
};
mn.styles = Ms;
let Gt = mn;
es([
  U()
], Gt.prototype, "from");
es([
  U()
], Gt.prototype, "to");
es([
  U()
], Gt.prototype, "planId");
es([
  U({ attribute: !1 })
], Gt.prototype, "links");
es([
  N()
], Gt.prototype, "picked");
const Le = (i) => `${i.plan_id}/${i.block_id}`;
customElements.define("yaac-ref-rename-dialog", Gt);
function Ss(i, t) {
  const e = i.filter((n) => n.type === st).map((n) => ({ id: n.id, r: It(n, t.get(n.type)) })).sort((n, o) => n.r.w * n.r.h - o.r.w * o.r.h), s = /* @__PURE__ */ new Map();
  for (const n of i) {
    const o = It(n, t.get(n.type)), a = e.find((r) => r.id !== n.id && en(r.r, o));
    a && s.set(n.id, a.id);
  }
  return s;
}
function Se(i, t, e) {
  const s = [...e].map((o) => i.find((a) => a.id === o && a.type === st)).filter((o) => !!o).map((o) => ({ id: o.id, r: It(o, t.get(o.type)) })), n = /* @__PURE__ */ new Set();
  for (const o of i) {
    const a = It(o, t.get(o.type));
    s.some((r) => r.id !== o.id && en(r.r, a)) && n.add(o.id);
  }
  return n;
}
const Ue = (i) => i.type === st && i.params.collapsed === !0;
function fo(i, t, e, s) {
  return {
    type: `${st}:${i.id}`,
    category: "area",
    symbol: "",
    color: Qr,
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
const Qr = "#78909c", Yn = (i) => (i.comment ?? "").split(/\r?\n/)[0].trim();
function Qn(i, t, e, s) {
  return t.filter((n) => s.test(n.type) && e.get(n.id) === i.id).sort((n, o) => n.y - o.y || n.x - o.x);
}
const $e = (i, t, e) => `${i}|${t}|${e}`;
function tl(i, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, s = i.filter(Ue);
  if (!s.length) return e;
  e.hidden = Se(i, t, s.map((o) => o.id));
  const n = Ss(i, t);
  for (const o of s) {
    if (e.hidden.has(o.id)) continue;
    const a = Qn(o, i, n, Kt), r = Qn(o, i, n, Wt), l = (v) => String(v.params.name ?? "") || v.id, c = (v) => Math.max(0, ...v.map(($) => l($).length)), h = Qe(o.params), p = Math.max(h.w, Vs + 40, Q((c(a) + c(r)) * 7 + 40, A), Q(Yn(o).length * 7 + 50, A)), m = Et + Math.max(a.length, r.length, 1) * gt, f = (v) => Et + v * gt + gt / 2, y = [
      ...a.map((v, $) => ({ name: v.id, dir: "in", x: 0, y: f($) })),
      ...r.map((v, $) => ({ name: v.id, dir: "out", x: p, y: f($) }))
    ], u = Object.fromEntries([...a, ...r].map((v) => [v.id, l(v)])), g = (v) => {
      var $;
      return (($ = t.get(v.type)) == null ? void 0 : $.inputs.IN) ?? "REAL";
    }, b = fo(
      o,
      a.map((v) => ({ name: v.id, type: g(v) })),
      r.map((v) => ({ name: v.id, type: g(v) })),
      { w: p, h: m, ports: y, labels: u, collapsed: !0, area: h }
    );
    b.symbol = Yn(o), e.stand.set(o.id, { block: { id: o.id, type: b.type, x: o.x, y: o.y, params: {} }, entry: b });
    for (const v of a)
      e.shown.set($e(v.id, "IN", "in"), { id: o.id, port: v.id }), e.real.set($e(o.id, v.id, "in"), { id: v.id, port: "IN" });
    for (const v of r)
      e.shown.set($e(v.id, "OUT", "out"), { id: o.id, port: v.id }), e.real.set($e(o.id, v.id, "out"), { id: v.id, port: "OUT" });
  }
  return e;
}
function el(i, t, e, s) {
  const n = (l, c) => e.filter((h) => l.test(h.type)).flatMap((h) => {
    const p = rt(h, s.get(h.type)).find((m) => m.dir === c);
    return p ? [{ name: h.id, dir: c, x: c === "in" ? 0 : t.width, y: p.y - i.y, type: s.get(h.type).inputs.IN }] : [];
  }).sort((h, p) => h.y - p.y), o = n(Kt, "in"), a = n(Wt, "out"), r = fo(i, o, a, {
    w: t.width,
    h: t.height,
    ports: [...o, ...a].map(({ name: l, dir: c, x: h, y: p }) => ({ name: l, dir: c, x: h, y: p }))
  });
  return { block: { id: i.id, type: r.type, x: i.x, y: i.y, params: {} }, entry: r };
}
const sl = /^(IN_|OUT_|REF_)|^FORECAST$/, mo = /^[A-Za-z0-9_]+$/, ti = 2 * A, yo = (i) => Kt.test(i.type) || Wt.test(i.type), Xs = (i, t) => i.y - t.y || i.x - t.x;
function ei(i, t) {
  const e = i.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", s = new Set(t);
  if (!s.has(e)) return e;
  let n = 2;
  for (; s.has(`${e}_${n}`); ) n++;
  return `${e}_${n}`;
}
function go(i, t, e, s) {
  const n = [];
  for (const o of i)
    sl.test(o.type) ? n.push(d("{id}: blocks with entities or references cannot be inside a block type – wire them to its connections", { id: o.id })) : !s.has(o.id) && Object.keys(o.expose ?? {}).length ? n.push(d("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !s.has(o.id) && Object.keys(o.hand ?? {}).length && n.push(d("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && n.push(d("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const a = o.map((l) => String(l.params.name ?? "").trim());
    a.some((l) => !l) && n.push(d("Every area connection needs a name"));
    const r = [...new Set(a.filter((l, c) => l && a.indexOf(l) !== c))];
    r.length && n.push(d("Connection names used twice: {names}", { names: r.join(", ") }));
  }
  return n;
}
function si(i, t, e) {
  const s = structuredClone(i);
  return delete s.sheet, delete s.expose, delete s.hand, s.x += t, s.y += e, s;
}
function nl(i, t, e) {
  const s = structuredClone(i);
  return s.x != null && (s.x += t), s.xa != null && (s.xa += t), s.xb != null && (s.xb += t), s.y != null && (s.y += e), s;
}
function ni(i, t, e) {
  var v;
  const s = i.block(t);
  if ((s == null ? void 0 : s.type) !== st) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [d("Not an area")] };
  const n = i.plan.blocks, o = Se(n, i.catalog, [t]), a = Ss(n, i.catalog), r = n.filter(($) => a.get($.id) === t && yo($)), l = r.filter(($) => Kt.test($.type)).sort(Xs), c = r.filter(($) => Wt.test($.type)).sort(Xs), h = new Set(r.map(($) => $.id)), p = n.filter(($) => o.has($.id)), m = go(p, l, c, h), f = new Set(l.map(($) => $.id)), y = new Set(c.map(($) => $.id));
  for (const $ of i.plan.wires) {
    const S = o.has($.from[0]), M = o.has($.to[0]);
    S !== M && (M && !(f.has($.to[0]) && $.to[1] === "IN") && m.push(d("Wire {from} → {to} enters the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })), S && !(y.has($.from[0]) && $.from[1] === "OUT") && m.push(d("Wire {from} → {to} leaves the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })));
  }
  e.name.trim() || m.push(d("Name missing")), mo.test(e.id) || m.push(d("Id: only letters, digits and _"));
  const u = ti - Math.round(s.x / A) * A, g = ti - Math.round(s.y / A) * A;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((v = e.desc) == null ? void 0 : v.trim()) ?? "",
    rev: 0,
    inputs: l.map(($) => $.id),
    outputs: c.map(($) => $.id),
    blocks: [si(s, u, g), ...p.map(($) => si($, u, g))],
    wires: i.plan.wires.filter(($) => o.has($.from[0]) && o.has($.to[0])).map(($) => nl($, u, g))
  }, problems: m };
}
function il(i, t, e) {
  var f, y, u, g;
  const s = i.block(t), n = Se(i.plan.blocks, i.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...n]), a = i.newId(de(e.id)), r = { id: a, type: de(e.id), x: s.x, y: s.y, params: {} }, l = [];
  for (const b of e.inputs) (y = (f = i.block(b)) == null ? void 0 : f.neg) != null && y.includes("IN") && l.push(b);
  l.length && (r.neg = l);
  for (const b of e.outputs) {
    const v = i.block(b);
    (u = v == null ? void 0 : v.expose) != null && u.OUT && ((r.expose ?? (r.expose = {}))[b] = structuredClone(v.expose.OUT)), (g = v == null ? void 0 : v.hand) != null && g.OUT && ((r.hand ?? (r.hand = {}))[b] = structuredClone(v.hand.OUT));
  }
  s.sheet && (r.sheet = s.sheet);
  const c = new Set(e.inputs), h = new Set(e.outputs), p = [];
  for (const b of i.plan.wires) {
    const v = o.has(b.from[0]), $ = o.has(b.to[0]);
    v !== $ && ($ && c.has(b.to[0]) && p.push({ from: b.from, to: [a, b.to[0]], ...b.delay ? { delay: !0 } : {} }), v && h.has(b.from[0]) && p.push({ from: [a, b.from[0]], to: b.to, ...b.delay ? { delay: !0 } : {} }));
  }
  const m = i.plan.blocks.filter((b) => o.has(b.id)).map((b) => b.id);
  return { cmd: new be([new so(m), new vs([r], p)], d("Replace area with block")), id: a };
}
const ol = (i) => `${Jt}${i}`;
function vo(i) {
  const t = Bi(ol(i.id), i.name);
  return t.rev = i.rev, t.blocks = structuredClone(i.blocks), t.wires = structuredClone(i.wires), t;
}
function al(i, t, e) {
  const s = vo(i), n = /* @__PURE__ */ new Set();
  for (const o of s.blocks)
    i.inputs.includes(o.id) && (e.has(o.id) ? n.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: s, fed: n };
}
function rl(i, t, e) {
  const s = i.blocks.map((y) => {
    const u = structuredClone(y);
    return delete u.sheet, u;
  }), n = Ss(s, t), o = s.filter((y) => y.type === st && !n.has(y.id)), a = o.length === 1 ? o[0].id : void 0, r = s.filter((y) => yo(y) && (!n.has(y.id) || n.get(y.id) === a)), l = (y, u) => {
    const g = new Set(u.map((v) => v.id)), b = y.filter((v) => g.has(v));
    return [...b, ...u.filter((v) => !b.includes(v.id)).sort(Xs).map((v) => v.id)];
  }, c = r.filter((y) => Kt.test(y.type)), h = r.filter((y) => Wt.test(y.type)), p = new Set(r.map((y) => y.id)), m = go(s, c, h, p);
  s.some((y) => y.type === de(e.id)) && m.push(d("A block type cannot contain itself"));
  for (const y of s)
    p.has(y.id) && (delete y.expose, delete y.hand);
  return { type: {
    id: e.id,
    name: i.name.trim() || e.name,
    desc: e.desc ?? "",
    rev: e.rev,
    inputs: l(e.inputs, c),
    outputs: l(e.outputs, h),
    blocks: s,
    wires: structuredClone(i.wires)
  }, problems: m };
}
function ll(i, t) {
  return [
    ...Object.entries(i.plans).map(([s, n]) => `• ${d("Plan")} ${t(s)}: ${n[0] ?? ""}`),
    ...Object.entries(i.types).map(([s, n]) => `• ${d("Block type")} ${s}: ${n[0] ?? ""}`)
  ].join(`
`);
}
var cl = Object.defineProperty, _t = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (n = a(t, e, n) || n);
  return n && cl(t, e, n), n;
};
const yn = class yn extends pe {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || ei(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : mo.test(this.newId) ? this.taken.includes(this.newId) ? d("A block type with this id exists") : null : d("Only letters, digits and _");
  }
  errors() {
    const t = { id: this.newId, name: this.name.trim() };
    return this.mode === "area" ? this.problems(t) : t.name ? [] : [d("Name missing")];
  }
  apply() {
    if (this.idError() || this.errors().length) return;
    const t = { id: this.newId, name: this.name.trim(), desc: this.text.trim(), replace: this.replace };
    this.dispatchEvent(new CustomEvent("apply", { detail: t }));
  }
  render() {
    const t = this.idError(), e = this.errors(), s = this.mode === "area", n = d(s ? "Save area as block type" : "Block type settings");
    return x`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${n} @pointerdown=${(o) => o.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${n}</h2>${s ? F : x`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${d("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = ei(this.name, this.taken));
    }} />
            <div class="help">${d("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${s ? x`<div class="row"><label>${d("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? x`<div class="err">${t}</div>` : x`<div class="help">${d("Cannot be changed later.")}</div>`}</div></div>` : F}
          <div class="row"><label>${d("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${s ? x`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${d("Replace the area with the new block")}</label>
                <div class="help">${d("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? x`<div class="row"><label>${d("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : F}
          ${e.length ? x`<div class="err">${e.map((o) => x`<div>• ${o}</div>`)}</div>` : F}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${d("Cancel")}</button>
          <button class="primary" ?disabled=${!!t || e.length > 0} @click=${() => this.apply()}>${d(s ? "Save" : "Apply")}</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector("input")) == null || t.focus();
  }
};
yn.styles = Ms;
let ut = yn;
_t([
  U()
], ut.prototype, "mode");
_t([
  U()
], ut.prototype, "typeId");
_t([
  U()
], ut.prototype, "typeName");
_t([
  U()
], ut.prototype, "desc");
_t([
  U({ attribute: !1 })
], ut.prototype, "taken");
_t([
  U({ attribute: !1 })
], ut.prototype, "problems");
_t([
  U({ attribute: !1 })
], ut.prototype, "usedBy");
_t([
  N()
], ut.prototype, "name");
_t([
  N()
], ut.prototype, "newId");
_t([
  N()
], ut.prototype, "text");
_t([
  N()
], ut.prototype, "replace");
customElements.define("yaac-type-dialog", ut);
function bo(i, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(i.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(i.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function dl(i) {
  try {
    const t = JSON.parse(i);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? t : null;
  } catch {
    return null;
  }
}
function ii(i, t, e, s) {
  const n = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), a = t.blocks.filter((c) => i.catalog.has(c.type)).map((c) => {
    const h = i.newId(c.type, n);
    return n.add(h), o.set(c.id, h), { ...structuredClone(c), id: h, x: c.x + e, y: c.y + s };
  }), r = t.wires.filter((c) => o.has(c.from[0]) && o.has(c.to[0])).map((c) => ({ ...c, from: [o.get(c.from[0]), c.from[1]], to: [o.get(c.to[0]), c.to[1]] })), l = new vs(a, r);
  return l.label = d("Paste"), l;
}
function hl(i, t, e, s) {
  const n = bo(i, t), o = Math.min(...n.blocks.map((r) => r.x)), a = Math.min(...n.blocks.map((r) => r.y));
  for (const r of n.blocks)
    r.x -= o, r.y -= a, delete r.sheet, delete r.hand;
  return { id: s, name: e.trim(), blocks: n.blocks, wires: n.wires };
}
function pl(i, t) {
  const e = `snip_${i.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, s = new Set(t);
  let n = e;
  for (let o = 2; s.has(n); o++) n = `${e}_${o}`;
  return n;
}
const oi = 1600, ul = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], fl = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), ai = /^(OUT_|REF_OUT_|AREA_OUT_)/;
function ml(i, t, e, s) {
  var $t, mt;
  const n = new Map(i.map((k) => [k.id, k])), o = (k) => {
    const T = n.get(k);
    return pt(e.catalog.get(T.type), T.params, T.comment);
  }, a = new Map(i.map((k) => [k.id, qi(k, o(k.id).w)])), r = (k) => a.get(k).ext, l = (k) => {
    var T;
    return Object.keys(((T = e.catalog.get(n.get(k).type)) == null ? void 0 : T.inputs) ?? {});
  }, c = new Map(i.map((k) => [k.id, []])), h = new Map(i.map((k) => [k.id, []]));
  for (const k of t)
    k.from[0] !== k.to[0] && (($t = c.get(k.to[0])) == null || $t.push(k), (mt = h.get(k.from[0])) == null || mt.push(k));
  for (const [k, T] of c) {
    const z = l(k);
    T.sort((C, H) => z.indexOf(C.to[1]) - z.indexOf(H.to[1]));
  }
  const p = (k) => !c.get(k).length, m = new Map(i.map((k) => [k.id, []])), f = /* @__PURE__ */ new Map(), y = (k) => {
    f.set(k, 1);
    for (const T of h.get(k)) {
      const z = T.to[0];
      f.get(z) !== 1 && (m.get(k).includes(z) || m.get(k).push(z), f.has(z) || y(z));
    }
    f.set(k, 2);
  }, u = [...i].sort((k, T) => k.y - T.y || k.x - T.x);
  u.forEach((k) => p(k.id) && !f.has(k.id) && y(k.id)), u.forEach((k) => !f.has(k.id) && y(k.id));
  const g = new Map(i.map((k) => [k.id, /* @__PURE__ */ new Set()]));
  for (const [k, T] of m) for (const z of T) g.get(z).add(k);
  const b = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Map();
  let $ = 0;
  const S = (k, T) => {
    b.set(k, T);
    const z = c.get(k).filter((G) => g.get(k).has(G.from[0])), C = z.filter((G) => !b.has(G.from[0])), H = (G) => !(s.skipControl && fl.has(G.to[1])), V = C.find((G) => H(G) && !p(G.from[0])) ?? C.find(H) ?? C.find((G) => !p(G.from[0]));
    V && (v.set(k, V), S(V.from[0], T));
    for (const G of z) b.has(G.from[0]) || S(G.from[0], $++);
  }, M = u.filter((k) => ai.test(k.type) || !h.get(k.id).length && !p(k.id));
  for (const k of M) b.has(k.id) || S(k.id, $++);
  for (const k of u) b.has(k.id) || S(k.id, $++);
  const R = [], et = /* @__PURE__ */ new Set(), w = (k) => {
    et.add(k), m.get(k).forEach((T) => !et.has(T) && w(T)), R.push(k);
  };
  u.forEach((k) => !et.has(k.id) && w(k.id)), R.reverse();
  const _ = (k, T) => Math.ceil((o(k).w + Math.max(s.gap, r(k) + r(T) + 30)) / A) * A, E = (k) => ai.test(n.get(k).type) && !p(k), O = (k) => {
    const T = new Map(i.map((C) => [C.id, 0]));
    for (const C of R)
      for (const H of m.get(C)) k.has(`${C}>${H}`) || T.set(H, Math.max(T.get(H), T.get(C) + _(C, H)));
    const z = Math.ceil(Math.max(0, ...i.filter((C) => !E(C.id)).map((C) => T.get(C.id) + o(C.id).w + s.gap)) / A) * A;
    for (const C of i) E(C.id) && T.set(C.id, Math.max(T.get(C.id), z));
    return { x: T, width: Math.max(0, ...i.map((C) => T.get(C.id) + o(C.id).w)) };
  };
  let D = O(/* @__PURE__ */ new Set());
  if (s.wrap && D.width > oi) {
    const k = (C, H) => {
      for (const V of g.get(C)) H.has(V) || (H.add(V), k(V, H));
      return H;
    }, T = /* @__PURE__ */ new Map();
    for (let C = 0; C < $; C++) {
      const H = /* @__PURE__ */ new Set();
      for (const lt of i) b.get(lt.id) === C && k(lt.id, H);
      const V = /* @__PURE__ */ new Set([C, ...[...H].filter((lt) => !p(lt)).map((lt) => b.get(lt))]), G = [];
      for (const [lt, B] of m) for (const I of B) V.has(b.get(lt)) && !V.has(b.get(I)) && G.push(`${lt}>${I}`);
      G.length && T.set([...V].sort().join(","), G);
    }
    const z = /* @__PURE__ */ new Set();
    for (let C = 0; C < 6 && D.width > oi; C++) {
      let H = null;
      for (const V of T.values()) {
        if (V.every((B) => z.has(B))) continue;
        const G = /* @__PURE__ */ new Set([...z, ...V]);
        if (i.some((B) => g.get(B.id).size && [...g.get(B.id)].every((I) => G.has(`${I}>${B.id}`)))) continue;
        const lt = O(G);
        (!H || lt.width < H.c.width) && (H = { links: V, c: lt });
      }
      if (!H || H.c.width > D.width * 0.9) break;
      H.links.forEach((V) => z.add(V)), D = H.c;
    }
  }
  const q = D.x, J = (k, T, z) => {
    var C;
    return ((C = rt({ ...n.get(k), x: 0, y: 0 }, e.catalog.get(n.get(k).type)).find((H) => H.dir === T && H.name === z)) == null ? void 0 : C.y) ?? 0;
  }, K = /* @__PURE__ */ new Map(), it = [];
  let tt = 0;
  for (let k = 0; k < $; k++) {
    const T = R.filter((L) => b.get(L) === k);
    if (!T.length) continue;
    const z = /* @__PURE__ */ new Map();
    for (const L of T) {
      const j = v.get(L);
      z.set(L, j && z.has(j.from[0]) ? z.get(j.from[0]) + J(j.from[0], "out", j.from[1]) - J(L, "in", j.to[1]) : 0);
    }
    for (const L of T) {
      let j = 0;
      for (const at of c.get(L)) {
        const yt = at.from[0];
        if (at === v.get(L) || !z.has(yt) || yt === L) continue;
        const Es = q.get(yt) + o(yt).w, ss = q.get(L), Ne = T.filter((kt) => kt !== yt && kt !== L && q.get(kt) < ss && q.get(kt) + o(kt).w > Es);
        if (!Ne.length) continue;
        const As = z.get(L) + J(L, "in", at.to[1]), So = Ne.map((kt) => z.get(kt) - 16), vn = Ne.map((kt) => z.get(kt) + o(kt).h + a.get(kt).h);
        As > Math.min(...So) && As < Math.max(...vn) && (j = Math.max(j, Math.max(...vn) + W - As));
      }
      if (!j) continue;
      j = Math.ceil(j / A) * A;
      const ot = /* @__PURE__ */ new Set([L]);
      for (const at of T) {
        const yt = v.get(at);
        yt && ot.has(yt.from[0]) && ot.add(at);
      }
      for (const at of ot) z.set(at, z.get(at) + j);
    }
    const C = Math.min(...z.values()), H = T.map((L) => {
      const j = o(L);
      return { id: L, x: q.get(L) - r(L), dy: z.get(L) - C, w: j.w + 2 * r(L), h: j.h + a.get(L).h };
    }), V = (L) => H.some(
      (j) => it.some((ot) => j.x < ot.x + ot.w + 30 && ot.x < j.x + j.w + 30 && L + j.dy < ot.y + ot.h && ot.y < L + j.dy + j.h)
    );
    let G = tt;
    const lt = T.length === 1 && p(T[0]) ? T : [], B = (L, j) => K.get(j).x - (q.get(L) + o(L).w) <= _(L, j), I = lt.flatMap((L) => h.get(L).filter((j) => K.has(j.to[0]) && B(L, j.to[0])).map((j) => ({ id: L, w: j })))[0], Y = I && K.get(I.w.to[0]).y + J(I.w.to[0], "in", I.w.to[1]) - J(I.id, "out", I.w.from[1]) - (z.get(I.id) - C);
    if (Y !== void 0 && Y >= tt && !V(Y)) G = Y;
    else for (; V(G); ) G += A;
    for (const L of H)
      K.set(L.id, { x: L.x + r(L.id), y: G + L.dy }), it.push({ x: L.x, y: G + L.dy - 16, w: L.w, h: L.h + 16 + s.vgap });
    tt = G;
  }
  return K;
}
function yl(i, t, e, s) {
  const n = new Map(i.map((h) => [h.id, { ...h, ...s.get(h.id) ?? {} }])), o = [];
  let a = 0, r = 0, l = 0;
  for (const h of t) {
    const p = n.get(h.from[0]), m = n.get(h.to[0]);
    if (!p || !m) continue;
    const f = rt(p, e.catalog.get(p.type)).find((u) => u.dir === "out" && u.name === h.from[1]), y = rt(m, e.catalog.get(m.type)).find((u) => u.dir === "in" && u.name === h.to[1]);
    !f || !y || (o.push({ x1: f.x, y1: f.y, x2: y.x, y2: y.y }), a += Math.abs(y.x - f.x) + Math.abs(y.y - f.y), Math.abs(y.y - f.y) > 1 && r++, y.x < f.x && l++);
  }
  let c = 0;
  for (let h = 0; h < o.length; h++)
    for (let p = h + 1; p < o.length; p++) {
      const m = o[h], f = o[p];
      Math.min(m.x2, f.x2) - Math.max(m.x1, f.x1) > 0 && (m.y1 - f.y1) * (m.y2 - f.y2) < 0 && c++;
    }
  return c * 1e3 + l * 500 + r * 40 + a / 10;
}
function ri(i, t, e, s = [], n) {
  const o = i.filter((u) => u.type !== ce);
  if (o.length < 2) return [];
  const a = new Set(o.map((u) => u.id)), r = new Map(o.map((u) => [u.id, u])), l = t.filter((u) => a.has(u.from[0]) && a.has(u.to[0])), c = (n == null ? void 0 : n.x) ?? Math.min(...i.map((u) => u.x)), h = i.filter((u) => u.type === ce).sort((u, g) => u.y - g.y || u.x - g.x), p = /* @__PURE__ */ new Map();
  let m = (n == null ? void 0 : n.y) ?? Math.min(...i.map((u) => u.y));
  for (const u of h)
    p.set(u.id, { x: Q(c, A), y: Q(m, A) }), m += pt(e.catalog.get(u.type), u.params, u.comment).h + 2 * W;
  h.length && (m += 2 * W), m = Math.ceil((m - W) / A) * A + W;
  const f = /* @__PURE__ */ new Set(), y = [];
  for (const u of ul) {
    const g = ml(o, l, e, u), b = new Map([...g].map(([S, M]) => [S, ds(r.get(S), M.x + c, M.y + m, e)])), v = xo(b);
    if (f.has(v)) continue;
    f.add(v);
    let $;
    y.push({
      name: u.name,
      result: () => {
        if (!$) {
          const S = h.map((R) => ({ ...R, ...p.get(R.id) })), M = Ml(b, o, l, e, S);
          for (const [R, et] of p) b.set(R, et);
          s.length && bl(b, i, s, e), $ = { name: u.name, pos: b, score: yl(o, l, e, b), left: M };
        }
        return $;
      }
    });
  }
  return y;
}
function li(i, t) {
  if (!i.length || !i[0].result().left) return i;
  const e = i.filter((n) => t <= 60 || !n.name.endsWith("compact"));
  let s = e[0];
  for (const n of e)
    if (n.result().left < s.result().left && (s = n), !s.result().left) break;
  return [s, ...i.filter((n) => n !== s)];
}
const xo = (i) => [...i].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), ie = 2 * A;
function gl(i) {
  return { x: Math.ceil((i.x + ie) / A) * A, y: i.y + zi + A };
}
function vl(i, t, e, s) {
  const n = t.flatMap((r) => {
    const l = e.get(r.id);
    if (!l) return [];
    const c = { ...r, ...l }, h = s.catalog.get(r.type);
    return [It(c, h), ...ts(c, h)].filter((p) => !!p);
  });
  if (!n.length) return { width: i.params.width, height: i.params.height };
  const o = Math.max(...n.map((r) => r.x + r.w)) + ie, a = Math.max(...n.map((r) => r.y + r.h)) + ie;
  return {
    width: Math.max(80, Math.ceil((o - i.x) / A) * A),
    height: Math.max(60, Math.ceil((a - i.y) / A) * A)
  };
}
function bl(i, t, e, s) {
  const n = (l) => {
    const c = s.catalog.get(l.type);
    return [It(l, c), ...ts(l, c)].filter((h) => !!h);
  }, o = t.flatMap((l) => i.has(l.id) ? n({ ...l, ...i.get(l.id) }) : []).map((l) => ({ x: l.x - ie, y: l.y - ie, w: l.w + 2 * ie, h: l.h + 2 * ie })), a = e.flatMap(n);
  if (!o.length || !a.length) return;
  const r = (l, c) => !o.some((h) => a.some((p) => Yi({ ...h, x: h.x + l, y: h.y + c }, p)));
  for (let l = 0; l < 400; l++) {
    let c = null;
    for (let h = -l; h <= l; h++)
      for (const [p, m] of [[h, -l], [h, l], [-l, h], [l, h]])
        c && Math.hypot(p, m) >= Math.hypot(...c) || r(p * A, m * A) && (c = [p, m]);
    if (c) {
      for (const h of i.values())
        h.x += c[0] * A, h.y += c[1] * A;
      return;
    }
  }
}
function ds(i, t, e, s) {
  const n = rt({ ...i, x: 0, y: 0 }, s.catalog.get(i.type))[0], o = n ? (n.y % A + A) % A : 0;
  return { x: Q(t, A), y: Q(e + o, A) - o };
}
function xl(i, t, e, s, n = []) {
  const o = new Map([...n, ...t].map((p) => [p.id, { ...p, ...i.get(p.id) }])), a = [], r = [];
  for (const p of e) {
    const m = o.get(p.from[0]), f = o.get(p.to[0]), y = m && rt(m, s.catalog.get(m.type)).find((g) => g.dir === "out" && g.name === p.from[1]), u = f && rt(f, s.catalog.get(f.type)).find((g) => g.dir === "in" && g.name === p.to[1]);
    y && u && (a.push({ a: y, b: u, net: `${p.from[0]}.${p.from[1]}` }), r.push([p.from[0], p.to[0]]));
  }
  const l = [...o.values()].flatMap((p) => Gi(p, s.catalog.get(p.type))), c = [...o.values()].map((p) => ({ id: p.id, r: { x: p.x, y: p.y, ...pt(s.catalog.get(p.type), p.params, p.comment) } })), h = [...o.values()].flatMap(
    (p) => ts(p, s.catalog.get(p.type)).flatMap((m) => m ? [{ id: p.id, r: m }] : [])
  );
  return { routes: Ji(a, void 0, l).routes, nets: a.map((p) => p.net), ends: r, bodies: c, texts: h };
}
function os(i, t, e, s, n = []) {
  const { routes: o, nets: a, ends: r, bodies: l, texts: c } = xl(i, t, e, s, n), h = new Map(l.map((u) => [u.id, u.r])), p = [], m = (u) => {
    const g = o[u.n], [b, v] = r[u.n], $ = g[0].y === u.c ? b : g[g.length - 1].y === u.c ? v : void 0;
    return $ === void 0 ? void 0 : h.get($);
  }, f = (u, g, b, v) => {
    if (u.dir === "v") {
      const [R, et] = [g.x + 0.5, Math.min(u.c, g.x) - 0.5];
      return { axis: "x", at: u.c, from: b ? R : et, why: v, alt: { axis: "x", at: u.c, from: b ? et : R, why: v } };
    }
    const $ = m(u), S = Math.min(u.c, g.y), M = (R) => {
      const et = $.x > g.x === R, w = g.x + (et === R ? 0.5 : -0.5);
      return et ? [w, 1 / 0] : [-1 / 0, w];
    };
    return b ? !$ || $.y > g.y + 0.5 ? { axis: "y", at: u.c, from: g.y + 0.5, why: v } : $.y < g.y - 0.5 ? { axis: "y", at: u.c, from: g.y - 0.5, why: v } : { axis: "y", at: u.c, from: $.y - 0.5, xr: M(!0), why: v } : !$ || $.y < S - 0.5 ? { axis: "y", at: u.c, from: S - 0.5, why: v } : $.y > g.y + 0.5 ? { axis: "y", at: u.c, from: g.y + 0.5, why: v } : { axis: "y", at: u.c, from: g.y - 0.5, xr: M(!1), why: v };
  }, y = (u, g) => u.dir === "h" ? u.c > g.y + g.h / 2 : u.c > g.x + g.w / 2;
  for (const u of Ba(o, a, r, l, A)) p.push(f(u, u.r, y(u, u.r), `near ${u.id}`));
  for (const u of Ra(o, c)) {
    const g = h.get(u.id);
    p.push(f(u, g, u.dir === "h" ? u.r.y >= g.y + g.h - 0.5 : y(u, g), `text ${u.id}`));
  }
  p.push(...$l(o, a));
  for (const u of za(o)) p.push({ axis: u.dir === "h" ? "y" : "x", at: u.c, from: u.c - 0.5, why: "off raster" });
  if (!p.length)
    for (const u of La(o, a)) {
      const g = Math.min(u.corner, u.x) - 0.5;
      p.push({ axis: "x", at: g, from: g, cosmetic: !0, why: "tight" });
    }
  return p;
}
function $l(i, t) {
  const e = (n) => `${n.dir}${n.c}|${n.lo}|${n.hi}`, s = new Set(jn(i, t).map(e));
  return jn(i, t, A).map((n) => {
    const o = n.dir === "v" ? n.c : n.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: s.has(e(n)) || void 0 };
  });
}
const kl = 60, wl = 10;
function Ml(i, t, e, s, n = []) {
  let o = 3;
  const a = (f) => `${f.axis}|${f.from}|${f.xr ?? ""}`, r = (f) => `${f.why}|${f.axis}`, l = /* @__PURE__ */ new Set(), c = (f) => new Map([...f].map(([y, u]) => [y, { ...u }])), h = /* @__PURE__ */ new Set();
  let p = { n: 1 / 0, pos: c(i), first: "", kind: "" }, m = 0;
  for (let f = 0; f < kl; f++) {
    const y = (M) => [...i.values()].some((R) => R[M.axis] > M.from && (!M.xr || R.x > M.xr[0] && R.x < M.xr[1])), u = os(i, t, e, s, n).filter((M) => !h.has(a(M)) && (y(M) || M.alt && y(M.alt))), g = u.filter((M) => M.axis === "y").sort((M, R) => M.at - R.at), b = u.filter((M) => M.axis === "x").sort((M, R) => M.at - R.at), v = u.filter((M) => M.hard).sort((M, R) => M.at - R.at)[0] ?? g[0] ?? b[0];
    if (!v) return h.size ? os(i, t, e, s, n).length : 0;
    const $ = u.length + 1e3 * u.filter((M) => M.hard).length;
    if (v.cosmetic && o-- <= 0) {
      if (p.n >= $) return u.length;
      for (const [M, R] of p.pos) i.set(M, R);
      return os(i, t, e, s, n).length;
    }
    const S = v.alt && l.has(r(v)) ? v.alt : v;
    if ($ < p.n)
      p = { n: $, pos: c(i), first: a(v), kind: v.alt && !l.has(r(v)) ? r(v) : "" }, m = 0;
    else if (++m >= wl) {
      for (const [M, R] of p.pos) i.set(M, { ...R });
      p.kind ? l.add(p.kind) : h.add(p.first), p = { n: 1 / 0, pos: c(i), first: "", kind: "" }, m = 0;
      continue;
    }
    for (const M of i.values()) M[S.axis] > S.from && (!S.xr || M.x > S.xr[0] && M.x < S.xr[1]) && (M[S.axis] += A);
  }
  if (p.n < 1 / 0) for (const [f, y] of p.pos) i.set(f, y);
  return os(i, t, e, s, n).length;
}
const as = ["x", "y", "xa", "xb"];
class Sl {
  constructor(t, e = d("Arrange")) {
    this.pos = t, this.label = e, this.prev = /* @__PURE__ */ new Map(), this.prevWires = /* @__PURE__ */ new Map();
  }
  do(t) {
    for (const [e, s] of this.pos) {
      const n = t.block(e);
      n && (this.prev.set(e, { x: n.x, y: n.y }), n.x = s.x, n.y = s.y);
    }
    this.prevWires.clear();
    for (const e of t.plan.wires)
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && as.some((s) => e[s] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(as.map((s) => [s, e[s]])));
        for (const s of as) delete e[s];
      }
  }
  undo(t) {
    for (const [e, s] of this.prev) {
      const n = t.block(e);
      n && Object.assign(n, s);
    }
    for (const [e, s] of this.prevWires) for (const n of as) s[n] !== void 0 && (e[n] = s[n]);
  }
}
class ci {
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
const di = 0.2, hi = 4;
class El {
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
    this.scale = Math.min(hi, Math.max(di, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
  }
  /** Fit a world rectangle into a screen area with a margin. */
  fit(t, e, s, n = 40) {
    if (t.w <= 0 || t.h <= 0) {
      this.x = n - t.x, this.y = n - t.y, this.scale = 1;
      return;
    }
    const o = Math.min((e - 2 * n) / t.w, (s - 2 * n) / t.h);
    this.scale = Math.min(hi, Math.max(di, Math.min(o, 1.5))), this.x = (e - t.w * this.scale) / 2 - t.x * this.scale, this.y = (s - t.h * this.scale) / 2 - t.y * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const Al = 14, _l = 2 * W;
class De {
  constructor(t, e) {
    this.selection = new ci(), this.wireSelection = new ci(), this.hint = "", this.quickAdd = null, this.viewport = new El(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new Xa(t, e), this.history = new Ya(this.model), this.sheet = Ft(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), Ft(this.model.plan).some((s) => s.id === this.sheet) || (this.sheet = Ft(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.wireSelection.prune(this.model.plan.wires.map(wt)), this.emit();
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
    return qn(e.x, e.y, s.x, s.y);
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
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = tl(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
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
    return this.view.real.get($e(t, e, s)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, s, n) {
    var c;
    const o = this.view, a = o.shown.get($e(t, e, s)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
    if (!a) return null;
    let r = ((c = o.stand.get(a.id)) == null ? void 0 : c.block) ?? this.model.block(a.id);
    if (!r) return null;
    n != null && n.ids.has(a.id) && (r = { ...r, x: r.x + n.dx, y: r.y + n.dy });
    const l = rt(r, this.entryOf(r)).find((h) => h.dir === s && h.name === a.port);
    return l ? { ...l, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const s of this.shownBlocks)
      for (const n of rt(s, this.entryOf(s))) {
        if (t && n.dir !== t) continue;
        const o = this.realPort(s.id, n.name, n.dir);
        e.push({ ...n, id: o.id, name: o.port });
      }
    return e;
  }
  /**
   * Show the stale ports of block type instances (ports the type lost that wires still use). Call
   * after the type entries in the catalog changed.
   */
  syncStale() {
    const t = this.model.catalog;
    for (const [e, s] of t) {
      if (!ht(e)) continue;
      const n = s.stale ? this.typeBase.get(e) ?? s : s;
      this.typeBase.set(e, n);
      const o = Ga(n, this.model.plan, t);
      (o.stale ?? []).join() !== (s.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== st) return;
    const s = { ...e.params, collapsed: !Ue(e) }, n = new We(t, { params: s });
    n.label = Ue(e) ? d("Expand area") : d("Collapse area"), this.history.run(n), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return Ci(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return Ft(this.model.plan);
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit());
  }
  posKey(t) {
    return t.map((e) => {
      const s = this.model.block(e);
      return `${e}:${s == null ? void 0 : s.x},${s == null ? void 0 : s.y}` + ((s == null ? void 0 : s.type) === st ? `,${s.params.width}x${s.params.height}${Ue(s) ? "c" : ""}` : "");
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
    const t = this.blocks.filter((f) => f.type !== st && this.selection.has(f.id)), e = this.blocks.filter((f) => f.type === st && this.selection.has(f.id)), s = Ss(this.blocks, this.model.catalog);
    let n, o;
    if (t.length >= 2) {
      const f = this.blocks.filter((y) => y.type !== st && !this.selection.has(y.id));
      n = t.map((y) => y.id), o = () => this.groupVariants(t, f);
    } else e.length ? (n = [...e.map((f) => f.id), ...Se(this.blocks, this.model.catalog, e.map((f) => f.id))], o = () => this.areasArranged(e, s)) : (n = this.blocks.map((f) => f.id), o = () => this.areasArranged([void 0], s));
    let a = this.arrangeState;
    if (!a || a.key !== this.posKey(n)) {
      const f = o();
      if (!f.length) return null;
      a = { key: "", variants: f, i: -1, shown: /* @__PURE__ */ new Map() };
    }
    const r = (f, y) => (a.shown.get(y) ?? f) !== f;
    let l = a.variants[(a.i + 1) % a.variants.length], c = l.result();
    for (; a.variants.length > 1 && a.i + 1 < a.variants.length && r(l, c.key); )
      a.variants.splice(a.i + 1, 1), l = a.variants[(a.i + 1) % a.variants.length], c = l.result();
    a.i = (a.i + 1) % a.variants.length, a.shown.set(c.key, l);
    const h = d("Arrange ({name})", { name: d(c.name) }), p = [];
    for (const [f, y] of c.sizes) {
      const u = this.model.block(f);
      u && (u.params.width !== y.width || u.params.height !== y.height) && p.push(new We(f, { params: { ...u.params, ...y } }));
    }
    const m = new Sl(c.pos, h);
    return this.history.run(p.length ? new be([m, ...p], h) : m), a.key = this.posKey(n), this.arrangeState = a, { name: c.name, i: a.i, n: a.variants.length };
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return li(ri(t, this.wires, this.model, e), t.length).map((s) => {
      let n;
      return {
        result: () => {
          if (!n) {
            const o = s.result().pos;
            n = { name: s.name, pos: o, sizes: /* @__PURE__ */ new Map(), key: pi(o, /* @__PURE__ */ new Map()) };
          }
          return n;
        }
      };
    });
  }
  /** Variants of the areas ``roots`` (undefined: the whole sheet); variant i is variant i of each. */
  areasArranged(t, e) {
    const s = t.map((o) => this.areaVariants(o, e)).filter((o) => o.length);
    if (!s.length) return [];
    const n = Math.max(...s.map((o) => o.length));
    return Array.from({ length: n }, (o, a) => {
      let r;
      return {
        result: () => {
          if (!r) {
            const l = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
            for (const h of s) {
              const p = h[a % h.length].result();
              p.pos.forEach((m, f) => l.set(f, m)), p.sizes.forEach((m, f) => c.set(f, m));
            }
            r = { name: s[0][a % s[0].length].name, pos: l, sizes: c, key: pi(l, c) };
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
    const s = this.model.catalog, n = (b) => e.get(b.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((b) => b.type !== st && n(b)), a = this.blocks.filter((b) => b.type === st && n(b)), r = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
    for (const b of a) {
      if (Ue(b)) {
        const { w: $, h: S } = Qe(b.params);
        l.set(b.id, { width: $, height: S });
        continue;
      }
      const v = this.areaVariants(b, e)[0].result();
      v.pos.forEach(($, S) => r.set(S, $)), v.sizes.forEach(($, S) => l.set(S, $));
    }
    const c = /* @__PURE__ */ new Map();
    for (const b of a) for (const v of Se(this.blocks, s, [b.id])) c.set(v, b.id);
    const h = new Map(s), p = a.map((b) => {
      const v = this.blocks.filter((M) => e.get(M.id) === b.id && (Kt.test(M.type) || Wt.test(M.type))).map((M) => ({ ...M, ...r.get(M.id) })), $ = this.view.stand.get(b.id), S = $ ? { ...$, entry: { ...$.entry, box: { ...$.entry.box, h: Math.max($.entry.box.h, l.get(b.id).height) } } } : el(b, l.get(b.id), v, s);
      return h.set(S.entry.type, S.entry), S.block;
    }), m = (b, v) => {
      var $;
      return v.test((($ = this.model.block(b)) == null ? void 0 : $.type) ?? "") && e.get(b) === c.get(b) ? b : "";
    }, f = [];
    for (const b of this.wires) {
      const v = c.get(b.from[0]), $ = c.get(b.to[0]);
      v && v === $ || f.push({ ...b, from: v ? [v, m(b.from[0], Wt)] : b.from, to: $ ? [$, m(b.to[0], Kt)] : b.to });
    }
    const y = (b) => {
      const v = /* @__PURE__ */ new Map();
      for (const S of o) {
        const M = (b == null ? void 0 : b.get(S.id)) ?? S;
        v.set(S.id, { x: M.x, y: M.y });
      }
      for (const S of a) {
        const M = (b == null ? void 0 : b.get(S.id)) ?? S, R = M.x - S.x, et = M.y - S.y;
        v.set(S.id, { x: S.x + R, y: S.y + et });
        for (const [w, _] of c) {
          if (_ !== S.id) continue;
          const E = r.get(w) ?? this.model.block(w);
          v.set(w, { x: E.x + R, y: E.y + et });
        }
      }
      const $ = new Map(l);
      if (t) {
        const S = a.map((M) => ({ ...M, params: { ...M.params, ...l.get(M.id) } }));
        $.set(t.id, vl(t, [...o, ...S], v, this.model));
      }
      return { pos: v, sizes: $ };
    }, u = [...o, ...p], g = li(ri(u, f, { catalog: h }, [], t && gl(t)), u.length);
    return g.length ? g.map((b) => {
      let v;
      return { name: b.name, result: () => v ?? (v = y(b.result().pos)) };
    }) : [{ name: "Signal flow", result: () => y() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var s;
    const t = this.model.plan, e = t.blocks.filter((n) => n.sheet !== Pt(t, n));
    (s = t.sheets) != null && s.length || this.history.run(new Re(this.sheets)), e.length && this.history.run(new Nn(e.map((n) => n.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = aa(this.model.plan), s = [...this.sheets, { id: e, name: t || d("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new Re(s, d("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var n;
    const s = e.trim();
    return !s || ((n = this.sheets.find((o) => o.id === t)) == null ? void 0 : n.name) === s ? !1 : (this.history.run(new Re(this.sheets.map((o) => o.id === t ? { ...o, name: s } : o), d("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var n;
    const e = this.model.plan;
    if (this.sheets.length < 2) return d("The last sheet cannot be deleted");
    if (e.blocks.some((o) => Pt(e, o) === t)) return d("Sheet is not empty");
    const s = this.sheets[0].id;
    return this.history.run(new Re(this.sheets.filter((o) => o.id !== t), d("Delete sheet"))), this.sheet === t && this.setSheet(((n = this.sheets[0]) == null ? void 0 : n.id) ?? s), null;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const s = [...this.sheets], n = s.findIndex((a) => a.id === t), o = n + e;
    n < 0 || o < 0 || o >= s.length || ([s[n], s[o]] = [s[o], s[n]], this.pinSheets(), this.history.run(new Re(s, d("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  moveSelectionToSheet(t) {
    const e = new Set(this.selection.list());
    if (!e.size || t === this.sheet) return null;
    const s = ra(this.model.plan, e, t);
    return s.length ? d("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: s.length }) : (this.pinSheets(), this.history.run(new Nn([...e], t)), this.setSheet(t), this.selection.set([...e]), this.emit(), null);
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const s of t) s.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, s = this.detachedWire, n = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, a = t.kind === "side" ? t : null, r = [
      this.model.version,
      e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : "",
      s ? wt(s) : "",
      n ? `${n.net}:${n.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      a ? `${a.key}:${a.side}:${a.x}` : "",
      this.sheet
    ].join("|");
    if (r === this.layoutKey) return this.layoutCache;
    const l = (y) => e != null && e.ids.has(y.id) ? { ...y, x: y.x + e.dx, y: y.y + e.dy } : y, c = [];
    for (const y of this.wires) {
      if (s && Vt(y, s)) continue;
      const u = this.shownPort(y.from[0], y.from[1], "out", e), g = this.shownPort(y.to[0], y.to[1], "in", e);
      if (!u || !g) continue;
      const b = we(y.from);
      c.push({
        wire: y,
        key: wt(y),
        net: b,
        type: ve(this.model, y.from[0], y.from[1], "out"),
        from: u,
        a: u,
        b: g,
        x: n && n.net === b ? n.x : y.x,
        y: o && o.key === wt(y) ? o.y : y.y,
        xa: a && a.side === "a" && a.key === wt(y) ? a.x : y.xa,
        xb: a && a.side === "b" && a.key === wt(y) ? a.x : y.xb
      });
    }
    const h = this.shownBlocks.flatMap((y) => Gi(l(y), this.entryOf(y))), { routes: p, junctions: m } = Ji(c, void 0, h), f = new Map(c.map((y) => [y.net, y.type]));
    return this.layoutKey = r, this.layoutCache = {
      lines: c.map(({ wire: y, key: u, net: g, type: b, from: v }, $) => ({ wire: y, key: u, net: g, type: b, from: v, pts: p[$] })),
      junctions: m.map((y) => ({ ...y, type: f.get(y.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture;
    if (t.kind !== "wire" || !t.moved) return null;
    const e = this.wireTarget(t), s = e ? Ds(this.model, t.fixed, e.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (e == null ? void 0 : e.at) ?? this.viewport.toWorld(t.cursor),
      type: ve(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(s != null && s.ok),
      reason: s && !s.ok ? s.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = this.viewport.toWorld(t.cursor), n = Al / this.viewport.scale;
    let o = null, a = n;
    for (const c of this.shownPorts(e)) {
      const h = Math.hypot(c.x - s.x, c.y - s.y);
      h <= a && (a = h, o = c);
    }
    if (o) return { port: o, at: o };
    if (e !== "out") return null;
    let r = null, l = n / 2;
    for (const c of this.layout().lines) {
      const { d: h, q: p } = Un(s, c.pts);
      h <= l && (l = h, r = { port: c.from, at: p });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = [];
    for (const n of this.shownPorts(e)) s.push({ ...n, ok: Ds(this.model, t.fixed, n, t.detached).ok });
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
      const o = this.sideHandles().find((a) => a.key === t.key && a.side === t.side);
      o && (this.gesture = { kind: "side", key: o.key, side: o.side, start: e, x0: o.x, x: o.x }), this.emit();
      return;
    }
    if (t.kind === "lanegrip") {
      const o = this.laneHandle();
      o && o.key === t.key && (this.gesture = { kind: "lane", key: o.key, start: e, y0: o.y, y: o.y }), this.emit();
      return;
    }
    if (t.kind === "busgrip") {
      const o = this.busHandle();
      o && o.net === t.net && (this.gesture = { kind: "bus", net: o.net, start: e, x0: o.x, x: o.x }), this.emit();
      return;
    }
    if (t.kind === "frameresize") {
      const o = this.model.block(t.id);
      if (o) {
        const { w: a, h: r } = Qe(o.params);
        this.gesture = { kind: "resize", id: o.id, start: e, w0: a, h0: r, w: a, h: r };
      }
      this.emit();
      return;
    }
    if (t.kind === "junction") {
      const o = this.layout().junctions.find((a) => a.net === t.net);
      o && (this.gesture = { kind: "bus", net: t.net, start: e, x0: o.x, x: o.x }), this.emit();
      return;
    }
    if (n || this.wireSelection.clear(), t.kind === "block") {
      if (this.selection.click(t.id, n), this.selection.has(t.id)) {
        const o = this.selection.list(), a = [...Se(this.blocks, this.model.catalog, o)].filter((r) => !this.selection.has(r));
        this.gesture = { kind: "move", start: e, dx: 0, dy: 0, ids: [...o, ...a], grab: t.id };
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
      const o = (t.x - s.start.x) / this.viewport.scale, a = (t.y - s.start.y) / this.viewport.scale, r = this.model.block(s.grab), l = r && !e.alt ? ds(r, r.x + o, r.y + a, this.model) : null;
      s.dx = l ? l.x - r.x : Q(o), s.dy = l ? l.y - r.y : Q(a);
    } else if (s.kind === "marquee")
      s.end = t;
    else if (s.kind === "resize")
      s.w = Math.max(80, Q(s.w0 + (t.x - s.start.x) / this.viewport.scale)), s.h = Math.max(60, Q(s.h0 + (t.y - s.start.y) / this.viewport.scale));
    else if (s.kind === "wire")
      s.cursor = t, s.moved || (s.moved = Math.hypot(t.x - s.start.x, t.y - s.start.y) > 3);
    else if (s.kind === "wirePress") {
      if (Math.hypot(t.x - s.start.x, t.y - s.start.y) <= 3) return;
      this.dragFromWire(s, t);
    } else if (s.kind === "bus")
      s.x = Q(s.x0 + (t.x - s.start.x) / this.viewport.scale, n);
    else if (s.kind === "lane")
      s.y = Q(s.y0 + (t.y - s.start.y) / this.viewport.scale, n);
    else if (s.kind === "side")
      s.x = Q(s.x0 + (t.x - s.start.x) / this.viewport.scale, n);
    else
      return;
    this.emit();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new Hs(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new Ie(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new Ie(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new Vn(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), n = qn(e.x, e.y, s.x, s.y);
      if (n.w > 0 || n.h > 0) {
        const o = new Set(this.shownBlocks.map((a) => a.id));
        this.selection.set(this.model.blocksIn(n).filter((a) => o.has(a)), t.additive);
      }
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(t, e, s, n) {
    ({ id: t, port: e } = this.realPort(t, e, s));
    const o = this.shownPort(t, e, s);
    if (!o) return;
    const a = s === "in" ? oo(this.model, t, e) : void 0;
    let r = o;
    a && (r = this.shownPort(a.from[0], a.from[1], "out") ?? r), this.gesture = { kind: "wire", fixed: r, detached: a, start: n, cursor: n, moved: !1 }, this.hint = "", this.emit();
  }
  /** Dragging a wire: branch a new wire from its source (Alt: move the net's bus instead). */
  dragFromWire(t, e) {
    const s = this.layout().lines.find((o) => o.key === t.key);
    if (!s) {
      this.gesture = { kind: "none" };
      return;
    }
    if (t.alt) {
      const o = s.pts.length === 4 ? s.pts[1].x : null;
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: s.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = Q(o + (e.x - t.start.x) / this.viewport.scale, A));
      return;
    }
    this.wireSelection.clear();
    const n = Un(this.viewport.toWorld(t.start), s.pts).q;
    this.gesture = { kind: "wire", fixed: s.from, start: t.start, cursor: e, moved: !0, anchor: n };
  }
  /** Grip position: middle of the vertical segment of the single selected wire (``len`` = segment length). */
  busHandle() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return null;
    const e = this.layout().lines.find((o) => o.key === t[0]);
    if (!e || e.pts.length !== 4 || e.pts[1].x !== e.pts[2].x) return null;
    const [s, n] = [e.pts[1].y, e.pts[2].y];
    return { net: e.net, x: e.pts[1].x, y: (s + n) / 2, len: Math.abs(n - s) };
  }
  /** Move the vertical segment (bus) of the selected wire's net by ``dx`` (one undo step). */
  shiftBus(t) {
    const e = this.busHandle();
    return !e || !t ? !1 : (this.history.run(new Hs(e.net, Q(e.x + t, Math.abs(t) < A ? W : A))), !0);
  }
  /** Grip position: middle of the horizontal middle segment of the single selected backward wire. */
  laneHandle() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return null;
    const e = this.layout().lines.find((o) => o.key === t[0]);
    if (!e || e.pts.length !== 6 || e.pts[2].y !== e.pts[3].y) return null;
    const [s, n] = [e.pts[2].x, e.pts[3].x];
    return { key: e.key, x: (s + n) / 2, y: e.pts[2].y, len: Math.abs(n - s) };
  }
  /** Move the middle segment of the selected backward wire by ``dy`` (one undo step). */
  shiftLane(t) {
    const e = this.laneHandle();
    return !e || !t ? !1 : (this.history.run(new Ie(e.key, "y", Q(e.y + t, Math.abs(t) < A ? W : A))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => wt(e) === t && e.y !== void 0) && this.history.run(new Ie(t, "y", void 0));
  }
  /** Grips on both vertical segments of the single selected backward wire (a = source side, b = target side). */
  sideHandles() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return [];
    const e = this.layout().lines.find((n) => n.key === t[0]);
    if (!e || e.pts.length !== 6 || e.pts[2].y !== e.pts[3].y) return [];
    const s = (n, o, a) => ({ key: e.key, side: n, x: o.x, y: (o.y + a.y) / 2, len: Math.abs(a.y - o.y) });
    return [s("a", e.pts[1], e.pts[2]), s("b", e.pts[3], e.pts[4])].filter((n) => n.len >= 12);
  }
  /** Reset one vertical segment of a backward wire to its automatic position. */
  resetSide(t, e) {
    const s = e === "a" ? "xa" : "xb";
    this.model.plan.wires.some((n) => wt(n) === t && n[s] !== void 0) && this.history.run(new Ie(t, s, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => we(e.from) === t && e.x !== void 0) && this.history.run(new Hs(t, void 0));
  }
  finishWire(t) {
    if (!t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new ge([t.detached], [], d("Delete wire")));
      return;
    }
    const s = Ds(this.model, t.fixed, e.port, t.detached);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    const n = [t.detached, s.replaces].filter((o) => !!o);
    this.history.run(new ge(n, [s.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(t, e) {
    return ve(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new tr(t, e)), !0);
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
    const s = e && this.model.block(e.id), n = this.model.catalog.get(t), o = s && rt(s, this.model.catalog.get(s.type)).find((m) => m.dir === "out" && m.name === e.port), a = s && ve(this.model, s.id, e.port, "out"), r = n && a && ho(n, {}, a);
    if (!o || !n || !r) {
      this.emit();
      return;
    }
    const l = this.model.createBlock(t, 0, 0), c = this.blocks.filter((m) => m.type !== st).flatMap((m) => [It(m, this.model.catalog.get(m.type)), ...ts(m, this.model.catalog.get(m.type))]).filter((m) => !!m);
    Object.assign(l, fr(l, n, r, o, pt(n, l.params), c)), this.placeOnSheet([l]);
    const h = { from: [s.id, e.port], to: [l.id, r] }, p = io(this.model, we(h.from));
    return p !== void 0 && (h.x = p), this.history.run(new be([new vs([l]), new ge([], [h])], d("Add block"))), this.selection.set([l.id]), this.wireSelection.clear(), this.offerNext(l.id), this.emit(), l.id;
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
    return Object.assign(n, ds(n, s.x, s.y, this.model)), this.placeOnSheet([n]), this.history.run(new vs([n])), this.selection.set([n.id]), this.offerNext(n.id), this.emit(), n.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var n;
    const e = this.model.block(t), s = e && Object.keys(((n = this.model.catalog.get(e.type)) == null ? void 0 : n.outputs) ?? {})[0];
    this.quickAdd = s ? { id: t, port: s } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((n) => t.has(wt(n)));
    if (!this.selection.size && !e.length) return;
    const s = [];
    e.length && s.push(new ge(e, [], d("Delete wires"))), this.selection.size && s.push(new so(this.selection.list())), this.history.run(s.length === 1 ? s[0] : new be(s, d("Delete"))), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((s) => wt(s) === t);
    e.length && (this.history.run(new ge(e, [], d("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, s = []) {
    const n = this.model.block(t);
    if (!n) return !1;
    const o = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (o !== void 0 && eo(this.model, t, o)) return !1;
    const a = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(n.params)) && (e.comment === void 0 || e.comment === (n.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(n.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(n.hand ?? {})) && (e.retain === void 0 || e.retain === (n.retain !== !1)), r = [];
    if (a || r.push(new We(t, e)), o !== void 0 && r.push(new Za(t, o)), s.length && r.push(new ha(s)), !r.length) return !1;
    const l = o !== void 0 && this.selection.has(t);
    return this.history.run(r.length === 1 ? r[0] : new be(r, s.length ? d("Rename reference") : d("Properties"))), l && this.selection.set([o], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, s) {
    const n = this.model.block(t);
    if (!n || (s === void 0 ? !(e in n.params) : n.params[e] === s)) return !1;
    const o = ir(this.model, t, e, s);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const s = or(this.model, t, e);
    return s ? (this.history.run(s), !0) : !1;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, s = Object.fromEntries(Object.entries(t).filter(([n, o]) => n === "group" ? (e[n] ?? "") !== o : e[n] !== o));
    return Object.keys(s).length ? (this.history.run(new ar(s)), !0) : !1;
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
    this.selection.size && this.history.run(new Vn(this.selection.list(), t * W, e * W));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, bo(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const s = this.viewport.toWorld(e ?? { x: 200, y: 150 }), n = ii(this.model, { blocks: t.blocks, wires: t.wires }, Q(s.x), Q(s.y));
    if (!n.blocks.length) return [];
    const o = n.blocks.find((l) => l.type !== st && l.type !== ce) ?? n.blocks[0], a = ds(o, o.x, o.y, this.model);
    for (const l of n.blocks)
      l.x += a.x - o.x, l.y += a.y - o.y;
    n.label = d("Snippet “{name}”", { name: t.name }), this.placeOnSheet(n.blocks), this.history.run(n);
    const r = n.blocks.map((l) => l.id);
    return this.selection.set(r), this.emit(), r;
  }
  paste(t) {
    const e = typeof t == "string" ? dl(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = _l * this.pasteCount, n = ii(this.model, e, s, s);
    return n.blocks.length ? (this.placeOnSheet(n.blocks), this.history.run(n), this.selection.set(n.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  fit(t, e) {
    this.viewport.fit(this.model.bounds(), t, e), this.emit();
  }
}
const pi = (i, t) => xo(i) + [...t].map(([e, s]) => `;${e}=${s.width}x${s.height}`).join("");
function $o(i) {
  return i.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function an(i, t) {
  const e = new Set(t);
  if (!e.has(i)) return i;
  for (let s = 2; ; s++) if (!e.has(`${i}_${s}`)) return `${i}_${s}`;
}
function ui(i, t) {
  const e = structuredClone(i);
  return e.id = an(`${i.id}_copy`, t), e.name = d("{name} (copy)", { name: i.name || i.id }), e.rev = 0, e.enabled = !1, e;
}
const rn = "yaac-plan";
function Ol(i, t) {
  const e = new Map(t.map((a) => [a.id, a])), s = [], n = /* @__PURE__ */ new Set(), o = (a) => {
    for (const r of a) {
      if (!ht(r.type)) continue;
      const l = r.type.slice(Jt.length), c = e.get(l);
      !c || n.has(l) || (n.add(l), o(c.blocks), s.push(c));
    }
  };
  return o(i), s;
}
function Cl(i, t = []) {
  const { rev: e, enabled: s, ...n } = structuredClone(i), o = Ol(i.blocks, t).map(({ id: a, name: r, desc: l, inputs: c, outputs: h, blocks: p, wires: m }) => ({ id: a, name: r, desc: l, inputs: c, outputs: h, blocks: p, wires: m }));
  return JSON.stringify({ kind: rn, plan: n, ...o.length ? { types: o } : {} }, null, 2);
}
function Tl(i) {
  try {
    const t = JSON.parse(i);
    return (t == null ? void 0 : t.kind) !== rn || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function fi(i, t) {
  const e = (s) => JSON.stringify([s.inputs, s.outputs, s.blocks, s.wires]);
  return e(i) === e(t);
}
function Pl(i, t, e) {
  const s = (n) => {
    for (const o of n) {
      if (!ht(o.type)) continue;
      const a = e.get(o.type.slice(Jt.length));
      a && (o.type = de(a));
    }
  };
  s(i.blocks);
  for (const n of t)
    s(n.blocks), n.id = e.get(n.id) ?? n.id;
}
function Nl(i) {
  return `yaac_${$o(i.id)}.json`;
}
function Bl(i, t) {
  let e;
  try {
    e = JSON.parse(i);
  } catch {
    throw new Error(d("Not a valid JSON file"));
  }
  const s = e, n = s && typeof s == "object" && s.kind === rn ? s.plan : s;
  if (!n || typeof n != "object" || !Array.isArray(n.blocks) || !Array.isArray(n.wires))
    throw new Error(d("File contains no YAAC plan"));
  const o = $o(typeof n.id == "string" && n.id ? n.id : String(n.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 3 },
    ...n,
    id: an(o, t),
    name: typeof n.name == "string" ? n.name : o,
    rev: 0,
    enabled: !1
  };
}
function Rl(i) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const s of i) {
    const n = String(((e = s.params) == null ? void 0 : e.entity_id) ?? "").trim();
    n.includes(".") && (t.get(n) ?? t.set(n, []).get(n)).push(s.id);
  }
  return t;
}
const zl = (i) => i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function ko(i) {
  return [...i.message ?? [], i.exception ?? ""].join(`
`);
}
function Il(i, t) {
  const e = Rl(t);
  if (!e.size) return [];
  const s = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${zl(o)}(?![\\w])`)]), n = [];
  for (const o of i) {
    const a = ko(o), r = s.filter(([, l]) => l.test(a)).map(([l]) => l);
    r.length && n.push({ entry: o, entities: r, blocks: [...new Set(r.flatMap((l) => e.get(l)))] });
  }
  return n.sort((o, a) => a.entry.timestamp - o.entry.timestamp);
}
function Ll(i, t) {
  return i.filter((e) => e.entry.timestamp > t).length;
}
function Dl(i) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const s of i) {
    const n = s.entry.level.toUpperCase();
    (!e || t.indexOf(n) < t.indexOf(e)) && (e = n);
  }
  return e;
}
const Hl = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error"], wo = 2e3;
function rs(i, t, e = wo) {
  if (!t.length) return i;
  const s = /* @__PURE__ */ new Map();
  for (const o of i) s.set(o.seq, o);
  for (const o of t) s.set(o.seq, o);
  const n = [...s.values()].sort((o, a) => o.seq - a.seq);
  return n.length > e ? n.slice(n.length - e) : n;
}
const jl = { plan: "", entity: "", kinds: [] };
function Ul(i, t) {
  const e = new Set(t.kinds), s = [];
  for (let n = i.length - 1; n >= 0; n--) {
    const o = i[n];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || s.push(o);
  }
  return s;
}
function Fl(i) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const s of i)
    s.plan && t.add(s.plan), s.entity && e.add(s.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class ql {
  constructor(t = wo) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = rs([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = rs(this.held, t.entries, this.max) : this.entries = rs(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = rs(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function Vl(i) {
  return i.kind === "write_failed" || i.kind === "block_error" || i.kind === "plan" && i.text.startsWith("error") ? "error" : i.kind === "write_blocked" || i.kind === "plan" && i.text.startsWith("fallback") ? "warning" : "";
}
function Ct(i) {
  return i == null ? "–" : typeof i == "boolean" ? d(i ? "on" : "off") : String(typeof i == "number" ? Math.round(i * 1e3) / 1e3 : i);
}
function Kl(i) {
  const t = i.indexOf(":"), e = t < 0 ? i : i.slice(0, t), s = t < 0 ? "" : i.slice(t + 1);
  switch (e) {
    case "entity":
      return d("{id} changed", { id: s });
    case "timer":
      return d("timer of {id}", { id: s });
    case "cycle":
      return d("cycle");
    case "start":
      return d("plan start");
    case "hand":
      return d("manual mode");
    case "force":
      return d("force");
    case "tune":
      return d("online change");
    case "ref":
      return d("page reference {id}", { id: s });
    case "forecast":
      return d("forecast of {id}", { id: s });
    case "":
      return "";
    default:
      return i;
  }
}
function mi(i) {
  switch (i) {
    case "write":
      return d("Write");
    case "write_blocked":
      return d("Blocked write");
    case "write_failed":
      return d("Failed write");
    case "hand":
      return d("Manual mode");
    case "force":
      return d("Force");
    case "tune":
      return d("Online change");
    case "plan":
      return d("Plan");
    case "save":
      return d("Saved");
    case "block_error":
      return d("Block error");
    default:
      return i;
  }
}
function yi(i) {
  const t = i.indexOf(":"), e = t < 0 ? i : i.slice(0, t), s = t < 0 ? "" : i.slice(t + 1).trim(), o = {
    started: d("started"),
    stopped: d("stopped"),
    deleted: d("deleted"),
    promoted: d("now the last working version"),
    error: d("stopped with an error"),
    fallback: d("runs its last working version")
  }[e] ?? e;
  return s ? `${o}: ${s}` : o;
}
function Wl(i) {
  const t = `${Ct(i.old)} → ${Ct(i.new)}`, e = i.block ? i.port ? `${i.block}.${i.port}` : i.block : "";
  switch (i.kind) {
    case "write":
      return d("{entity}: {change}", { entity: i.entity, change: t });
    case "write_blocked":
      return d("{entity}: {value} not written (write protection)", { entity: i.entity, value: Ct(i.new) });
    case "write_failed":
      return d("{entity}: {value} refused: {error}", { entity: i.entity, value: Ct(i.new), error: i.text });
    case "hand":
      return i.new === null || i.new === void 0 ? d("{target}: manual mode off", { target: e }) : d("{target}: manual {value}", { target: e, value: Ct(i.new) });
    case "force":
      return i.new === null || i.new === void 0 ? d("{target}: released", { target: e }) : d("{target}: forced to {value}", { target: e, value: Ct(i.new) });
    case "tune":
      return d("{target}: {what} changed (rev {rev})", { target: e, what: i.text, rev: Ct(i.new) });
    case "plan":
      return i.new !== null && i.new !== void 0 ? `${yi(i.text)} (rev ${Ct(i.new)})` : yi(i.text);
    case "save":
      return i.text === "type" ? d("block type {id} saved (rev {rev})", { id: i.block, rev: Ct(i.new) }) : d("saved (rev {rev})", { rev: Ct(i.new) });
    case "block_error":
      return d("{target}: {error}", { target: e, error: i.text });
    default:
      return i.text;
  }
}
function gi(i) {
  return i.plan ? { plan: i.plan, block: i.block ? i.block.split("/")[0] : "" } : null;
}
function hs(i) {
  const t = i.trim();
  return t === Rt ? "" : t;
}
function bs(i) {
  var t;
  return ((t = i.group) == null ? void 0 : t.trim()) || Rt;
}
function vi(i, t) {
  return bs(i) === (t.trim() || Rt) ? null : hs(t);
}
function Gl(i, t, e) {
  return !e.trim() || bs({ group: e }) === t ? [] : i.filter((s) => bs(s) === t).map((s) => s.id);
}
function Xl(i) {
  var t, e;
  if (i.kind === "plan") {
    const { plan: s, current: n, saved: o, online: a } = i;
    return [
      { action: "open", label: "Open", disabled: n },
      { action: "rename", label: "Rename" },
      { action: "settings", label: "Plan settings…", disabled: a && n },
      null,
      { action: "duplicate", label: "Create copy" },
      { action: "export", label: "Export as JSON", disabled: !o && !n },
      o ? s.enabled ? { action: "disable", label: "Disable" } : { action: "enable", label: "Enable" } : null,
      null,
      { action: "delete", label: o ? "Delete" : "Discard", danger: !0, disabled: a && n }
    ].filter((r, l, c) => r !== null || l > 0 && c[l - 1] !== null);
  }
  if (i.kind === "type") {
    const s = !!((t = i.type.used_by) != null && t.plans.length || (e = i.type.used_by) != null && e.types.length);
    return [
      { action: "open", label: "Open", disabled: i.current },
      { action: "settings", label: "Block type settings…" },
      null,
      { action: "delete", label: "Delete", danger: !0, disabled: s }
    ];
  }
  return i.kind === "group" ? [
    { action: "new", label: "New plan in this group" },
    { action: "rename-group", label: "Rename group", disabled: i.group === Rt }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
const ps = ["auto", "light", "dark"], Mo = "yaac-theme";
function Jl(i, t, e) {
  return i !== "auto" ? i : t ?? e ? "dark" : "light";
}
function Zl(i) {
  return ps[(ps.indexOf(i) + 1) % ps.length];
}
function Yl() {
  try {
    const i = localStorage.getItem(Mo);
    return ps.includes(i) ? i : "auto";
  } catch {
    return "auto";
  }
}
function Ql(i) {
  try {
    localStorage.setItem(Mo, i);
  } catch {
  }
}
const tc = Xt`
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
var ec = Object.defineProperty, Z = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (n = a(t, e, n) || n);
  return n && ec(t, e, n), n;
};
const He = "\0new", sc = /* @__PURE__ */ new Set(), bi = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function xi(i) {
  return i ? i.status === "fallback" && i.fallback_rev != null ? `${d("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: i.fallback_rev })}
${i.error ?? ""}` : i.error ?? "" : "";
}
const nc = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, gn = class gn extends St {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.themeMode = Yl(), this.liveVersion = 0, this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.dropSheet = "", this.navCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = jl, this.evVersion = 0, this.tail = new ql(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate();
  }
  connectedCallback() {
    var t;
    super.connectedCallback(), (t = this.media) == null || t.addEventListener("change", this.onMedia), this.logTimer = window.setInterval(() => void this.loadLog(), 3e4);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), clearInterval(this.logTimer), this.stopEvents(), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia);
  }
  willUpdate(t) {
    var e, s, n, o;
    this.hass && Po(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new sa(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", Jl(this.themeMode, (n = (s = this.hass) == null ? void 0 : s.themes) == null ? void 0 : n.darkMode, !!((o = this.media) != null && o.matches)));
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = $n(this.catalog);
    for (const s of this.catalog) (t = this.editor) == null || t.model.catalog.set(s.type, s);
    (e = this.editor) == null || e.syncStale(), this.snippets = Os(this.snippets);
  }
  toggleTheme() {
    this.themeMode = Zl(this.themeMode), Ql(this.themeMode);
  }
  async init() {
    try {
      this.catalog = $n(await this.api.catalog()), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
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
      this.snippets = Os(await this.api.snippets());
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
    this.catalog = Wa(this.catalog, this.blockTypes);
    const t = (e = this.editor) == null ? void 0 : e.model.catalog;
    if (t) {
      for (const s of [...t.keys()]) ht(s) && t.delete(s);
      for (const s of this.catalog) ht(s.type) && t.set(s.type, s);
      this.editor.syncStale(), this.requestUpdate();
    }
  }
  /** Save the selected blocks as a snippet (same name = overwrite after confirm). */
  async saveSnippet() {
    var a;
    const t = this.editor, e = (t == null ? void 0 : t.selection.list()) ?? [];
    if (!t || !e.length) return this.notify(d("Select blocks first"), "error");
    const s = (a = prompt(d("Snippet from {n} blocks – name:", { n: e.length }), "")) == null ? void 0 : a.trim();
    if (!s) return;
    const n = this.snippets.find((r) => !r.builtin && r.name.toLowerCase() === s.toLowerCase());
    if (n && !confirm(d("Overwrite snippet “{name}”?", { name: n.name }))) return;
    const o = hl(t.model, e, s, (n == null ? void 0 : n.id) ?? pl(s, this.snippets.map((r) => r.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = Os(await this.api.snippets()), this.notify(d("Snippet “{name}” saved", { name: s }));
    } catch (r) {
      this.fail(r);
    }
  }
  insertSnippet(t) {
    var a;
    const e = this.editor, s = this.snippets.find((r) => r.id === t);
    if (!e || !s || this.live) return;
    const n = (a = this.renderRoot.querySelector("yaac-canvas")) == null ? void 0 : a.getBoundingClientRect(), o = e.insertSnippet(s, n ? { x: n.width / 3, y: n.height / 3 } : void 0);
    this.snippetInserted(s.name, o);
  }
  /** Toast after inserting a snippet: how many blocks still need an entity. */
  snippetInserted(t, e) {
    const s = this.editor;
    if (!s || !e.length) return;
    const n = e.map((a) => s.model.block(a)).filter((a) => a !== void 0), o = rr(n, s.model.catalog);
    this.notify(
      o ? d("Snippet “{name}” inserted – pick entities for {n} marked blocks", { name: t, n: o }) : d("Snippet “{name}” inserted – wire its inputs/outputs", { name: t })
    );
  }
  async deleteSnippet(t) {
    const e = this.snippets.find((s) => s.id === t);
    if (!(!e || !confirm(d("Delete snippet “{name}” permanently?", { name: e.name }))))
      try {
        await this.api.deleteSnippet(t), this.snippets = await this.api.snippets();
      } catch (s) {
        this.fail(s);
      }
  }
  /** Click on a reference target label: open the counterpart (another sheet or plan). */
  async jumpRef(t) {
    const e = this.editor, s = e && Ti(e.refs, e.model.plan).get(t), n = s == null ? void 0 : s.targets[0];
    if (!e || !n) return this.notify(d("No counterpart for this reference"), "error");
    if (n.plan_id !== e.model.plan.id && e.history.dirty && !this.live)
      return this.notify(d("Unsaved changes: save first"), "error");
    await this.gotoSheet(n.plan_id, n.sheet, n.block_id);
  }
  setEditor(t) {
    var e;
    this.typeEdit = null, this.stopLive(), (e = this.unsub) == null || e.call(this), this.dialog = null, t.serverRefs = this.refs;
    try {
      t.history.persist(new Co(t.model.plan.id, localStorage));
    } catch {
    }
    this.editor = t, this.unsub = t.onChange(() => this.requestUpdate()), this.updateComplete.then(() => {
      var s;
      return (s = this.canvas) == null ? void 0 : s.fit();
    });
  }
  async open(t) {
    var n;
    if ((n = this.editor) != null && n.history.dirty && !confirm(d("Discard unsaved changes?"))) return;
    const e = await this.api.getPlan(t), s = !!this.live;
    this.setEditor(new De(e, ns(this.catalog))), this.notify(""), s && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var s;
    (s = this.editor) != null && s.history.dirty && !confirm(d("Discard unsaved changes?")) || (this.setEditor(new De(t, ns(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(ui(t.model.toJSON(), this.plans.map((e) => e.id)), d("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([Cl(t, this.blockTypes)], { type: "application/json" })), s = document.createElement("a");
    s.href = e, s.download = Nl(t), s.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var s;
      const e = (s = t.files) == null ? void 0 : s[0];
      if (e)
        try {
          const n = await e.text(), o = Bl(n, this.plans.map((r) => r.id)), a = await this.importTypes(o, Tl(n));
          this.loadUnsaved(
            o,
            a ? d("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: a }) : d("“{name}” imported – save to create it", { name: o.name })
          );
        } catch (n) {
          this.notify(n.message, "error");
        }
    }, t.click();
  }
  /**
   * Save the block types of an imported plan. A type whose id exists with the same content is
   * reused; with other content the user chooses: import it under a new id or use the existing one.
   * Returns the number of types created.
   */
  async importTypes(t, e) {
    if (!e.length) return 0;
    const s = new Map(this.blockTypes.map((r) => [r.id, r])), n = /* @__PURE__ */ new Set([...s.keys(), ...e.map((r) => r.id)]), o = /* @__PURE__ */ new Map(), a = [];
    for (const r of e) {
      const l = s.get(r.id), c = this.blockTypes.find((h) => h.id.startsWith(`${r.id}_`) && /^\d+$/.test(h.id.slice(r.id.length + 1)) && fi(h, r));
      if (!l) a.push(r);
      else {
        if (fi(l, r)) continue;
        if (c) o.set(r.id, c.id);
        else {
          const h = an(r.id, n);
          confirm(
            d("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: r.name, id: r.id, copy: h })
          ) && (n.add(h), o.set(r.id, h), a.push(r));
        }
      }
    }
    Pl(t, e, o);
    for (const r of a) await this.api.saveType(r, null);
    return a.length && await this.loadTypes(), a.length;
  }
  async deleteCurrent() {
    const t = this.editor;
    if (!t) return;
    const e = t.model.plan.id, s = this.plans.some((n) => n.id === e);
    if (confirm(s ? d("Delete plan “{name}” permanently?", { name: t.model.plan.name || e }) : d("Discard unsaved plan?")))
      try {
        s && await this.api.deletePlan(e), t.history.markSaved(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan(), this.notify(s ? d("Plan deleted") : "");
      } catch (n) {
        this.fail(n);
      }
  }
  newPlan(t = "") {
    var n;
    if ((n = this.editor) != null && n.history.dirty && !confirm(d("Discard unsaved changes?"))) return;
    const e = `plan_${Date.now().toString(36)}`, s = Bi(e, d("New plan"));
    t && (s.group = t), this.setEditor(new De(s, ns(this.catalog)));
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
          n ? d("Saved (revision {rev}), {n} linked references renamed in other plans", { rev: s.rev, n }) : d("Saved (revision {rev})", { rev: s.rev })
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
    var n, o, a;
    if (((n = this.typeEdit) == null ? void 0 : n.id) === t || (o = this.editor) != null && o.history.dirty && !confirm(d("Discard unsaved changes?"))) return;
    const e = this.blockTypes.find((r) => r.id === t);
    if (!e) return this.notify(d("Unknown block type {id}", { id: t }), "error");
    this.setEditor(new De(vo(e), ns(this.catalog))), this.typeEdit = e;
    const s = ((a = e.used_by) == null ? void 0 : a.plans.length) ?? 0;
    this.notify(
      s === 1 ? d("Editing block type “{name}” – saving changes the plan that uses it", { name: e.name }) : s ? d("Editing block type “{name}” – saving changes {n} plans that use it", { name: e.name, n: s }) : ""
    );
  }
  /** Save the open type sheet; a change that breaks plans or types is only saved after confirming. */
  async saveTypeSheet() {
    var o;
    const t = this.editor, e = this.typeEdit;
    if (!t || !e) return;
    const { type: s, problems: n } = rl(t.model.plan, t.model.catalog, e);
    if (n.length) return this.notify(n.join(" · "), "error");
    try {
      let a;
      try {
        a = await this.api.saveType(s, e.rev);
      } catch (l) {
        if (!(l instanceof Ve) || l.code !== "type_impact" || !l.impact) throw l;
        const c = ll(l.impact, (p) => this.planName(p)), h = `${d("This change breaks:")}
${c}

${d("Save anyway? Plans that no longer run keep running their last working version.")}`;
        if (!confirm(h)) return;
        a = await this.api.saveType(s, e.rev, !0);
      }
      t.model.plan.rev = a.rev, t.history.markSaved(), await this.refresh(), this.typeEdit = this.blockTypes.find((l) => l.id === a.id) ?? a;
      const r = ((o = this.typeEdit.used_by) == null ? void 0 : o.plans.length) ?? 0;
      this.notify(
        r === 1 ? d("Block type saved (revision {rev}), 1 plan uses it", { rev: a.rev }) : r ? d("Block type saved (revision {rev}), {n} plans use it", { rev: a.rev, n: r }) : d("Block type saved (revision {rev})", { rev: a.rev })
      );
    } catch (a) {
      this.fail(a);
    }
  }
  /** Save area ``frame`` as a new block type, optionally replacing the area with an instance. */
  async saveAreaAsType(t, e) {
    const s = this.editor;
    if (!s) return;
    const { type: n, problems: o } = ni(s.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(n, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: a, id: r } = il(s.model, t, n);
        s.history.run(a), s.selection.set([r]);
      }
      this.notify(
        e.replace ? d("Block type “{name}” saved – the area is now one block, save the plan to keep it", { name: n.name }) : d("Block type “{name}” saved – it is in the library under “My blocks”", { name: n.name })
      );
    } catch (a) {
      this.fail(a);
    }
  }
  /** New name and description of a stored type (saved at once; the open sheet keeps its edits). */
  async setTypeMeta(t, e) {
    var n;
    const s = this.blockTypes.find((o) => o.id === t);
    if (s)
      try {
        const { ports: o, used_by: a, ...r } = s, l = await this.api.saveType({ ...r, name: e.name, desc: e.desc }, s.rev);
        this.closeDialog(), await this.refresh(), ((n = this.typeEdit) == null ? void 0 : n.id) === t && this.editor && (this.typeEdit = { ...this.typeEdit, name: l.name, desc: l.desc, rev: l.rev }, this.editor.model.plan.name = l.name, this.editor.model.plan.rev = l.rev), this.notify(d("Block type “{name}” saved", { name: l.name }));
      } catch (o) {
        this.fail(o);
      }
  }
  /** Delete a block type that nothing uses. */
  async deleteType(t) {
    var n, o, a, r;
    const e = this.blockTypes.find((l) => l.id === t);
    if (!e) return;
    const s = [...(((n = e.used_by) == null ? void 0 : n.plans) ?? []).map((l) => this.planName(l)), ...((o = e.used_by) == null ? void 0 : o.types) ?? []];
    if (s.length) return this.notify(d("“{name}” is used by {list} – remove its blocks there first", { name: e.name, list: s.join(", ") }), "error");
    if (confirm(d("Delete block type “{name}” permanently?", { name: e.name || t })))
      try {
        await this.api.deleteType(t);
        const l = ((a = this.typeEdit) == null ? void 0 : a.id) === t;
        l && ((r = this.editor) == null || r.history.markSaved()), await this.refresh(), l && (this.plans.length ? await this.open(this.plans[0].id) : this.newPlan()), this.notify(d("Block type deleted"));
      } catch (l) {
        this.fail(l);
      }
  }
  /** Write queued reference renames into the other plans (each plan saved once). */
  async saveRefRenames(t) {
    let e = 0;
    for (const s of new Set(t.map((n) => n.plan_id))) {
      const n = await this.api.getPlan(s), o = pa(n, t.filter((a) => a.plan_id === s));
      o && await this.api.savePlan(n, n.rev ?? 0), e += o;
    }
    return e;
  }
  /** Switch to online mode: subscribe to live values of the saved plan. */
  async goOnline() {
    const t = this.editor;
    if (!t || this.live) return;
    const e = t.model.plan.id;
    if (!this.plans.some((n) => n.id === e)) return this.notify(d("Save the plan first"), "error");
    const s = new po();
    this.dialog = null;
    try {
      const n = await this.api.subscribeLive(e, (o) => {
        s.apply(o), this.live === s && (this.liveVersion = s.version, s.deleted && (this.stopLive(), this.notify(d("Plan was deleted"), "error")));
      });
      if (this.editor !== t) return n();
      this.liveUnsub = n, this.live = s, this.liveVersion = s.version, t.history.dirty ? this.notify(d("Unsaved changes: live values show the saved version"), "error") : s.status === "fallback" ? this.notify(d("This version does not run – live values of the last working version"), "error") : s.status !== "running" && this.notify(d("Plan is not running – no live values"));
    } catch (n) {
      this.fail(n);
    }
  }
  stopLive() {
    var t;
    (t = this.liveUnsub) == null || t.call(this), this.liveUnsub = void 0, this.live = void 0, this.drill = [];
  }
  /** Online: open the inside of instance ``id`` of the shown sheet (read-only, live values). */
  drillInto(t) {
    var h;
    const e = ((h = this.drill.at(-1)) == null ? void 0 : h.editor) ?? this.editor, s = e == null ? void 0 : e.model.block(t);
    if (!this.live || !e || !s || !ht(s.type)) return;
    const n = this.blockTypes.find((p) => de(p.id) === s.type);
    if (!n) return this.notify(d("Block type {id} not found", { id: s.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, a = new Set(e.model.plan.wires.filter((p) => p.to[0] === t).map((p) => p.to[1])), { plan: r, fed: l } = al(n, s, a), c = new De(r, new Map(this.editor.model.catalog));
    this.drill = [...this.drill, { id: o, name: n.name, editor: c, fed: l }], this.updateComplete.then(() => {
      var p;
      return (p = this.canvas) == null ? void 0 : p.fit();
    });
  }
  /** Live state of the shown drill level (recomputed when the live state changes). */
  drillLive() {
    const t = this.drill.at(-1), e = this.live;
    if (!t || !e) return e;
    const s = this.scoped;
    if (s && s.live === e && s.prefix === t.id && s.version === e.version) return s.view;
    const n = t.editor.model.plan.blocks.filter((a) => ht(a.type)).map((a) => {
      var r;
      return { id: a.id, outputs: ((r = this.blockTypes.find((l) => de(l.id) === a.type)) == null ? void 0 : r.outputs) ?? [] };
    }), o = kr(e, t.id, n);
    return this.scoped = { live: e, prefix: t.id, version: e.version, view: o }, o;
  }
  renderCrumbs() {
    if (!this.drill.length) return "";
    const t = this.editor;
    return x`<div class="crumbs">
      <a @click=${() => this.drill = []}>${t.model.plan.name || t.model.plan.id}</a>
      ${this.drill.map((e, s) => x`<span>›</span>${s === this.drill.length - 1 ? x`<b title=${e.id}>${e.id.split("/").at(-1)} (${e.name})</b>` : x`<a title=${e.id} @click=${() => this.drill = this.drill.slice(0, s + 1)}>${e.id.split("/").at(-1)} (${e.name})</a>`}`)}
      <span class="ro">${d("read-only")}</span>
      <button title=${d("Back (Esc)")} @click=${() => this.drill = this.drill.slice(0, -1)}>×</button>
    </div>`;
  }
  async setForce(t, e, s) {
    const n = this.editor;
    if (!(!n || !this.live))
      try {
        const o = await this.api.force(n.model.plan.id, t, e, s), a = this.live;
        if (!a) return;
        a.apply({ forces: o, removed: { forces: [...a.forces.keys()].filter((r) => !(r in o)) } }), this.liveVersion = a.version;
      } catch (o) {
        this.fail(o);
      }
  }
  /** Persisted manual mode from the online popup; updates the local plan without dirtying it. */
  async setHand(t, e, s) {
    var o, a, r;
    const n = this.editor;
    if (n) {
      if (n.history.dirty) return this.notify(d("Save first: manual mode changes the saved plan"), "error");
      try {
        const l = await this.api.hand(n.model.plan.id, t, e, s), c = n.model.block(t);
        if (n.model.plan.rev = l.rev, c) {
          const h = { ...c.hand };
          l.hand ? h[e] = l.hand : delete h[e], Object.keys(h).length ? c.hand = h : delete c.hand;
        }
        this.requestUpdate(), (a = (o = this.shadowRoot) == null ? void 0 : o.querySelector("yaac-canvas")) == null || a.requestUpdate(), this.notify((r = l.hand) != null && r.on ? d("{port} in manual mode", { port: `${t}.${e}` }) : d("{port} back to automatic", { port: `${t}.${e}` })), await this.refresh();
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
        e.model.plan.rev = n.rev, e.history.markSaved(), this.notify(n.live ? d("{id}: applied (live)", { id: t }) : d("{id}: applied, plan restarted", { id: t })), await this.refresh();
      } catch (n) {
        e.undo(), e.history.markSaved(), this.fail(n);
      }
      this.requestUpdate();
    }
  }
  editBlock(t) {
    var e, s;
    if (this.live && ((e = this.editor) != null && e.history.dirty)) return this.notify(d("Unsaved changes: switch to edit mode and save first"), "error");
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
      return x`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(h) => {
        const p = h.detail.map((m) => ({ plan_id: m.plan_id, block_id: m.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, p), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "plan")
      return x`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((h) => h.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((h) => h.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(h) => {
        t.setPlanSettings(h.detail), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const h = t.model.block(e.frame), p = ((h == null ? void 0 : h.comment) ?? "").split(/\r?\n/)[0].trim();
      return x`<yaac-type-dialog mode="area" .typeName=${p} .taken=${this.blockTypes.map((m) => m.id)}
        .problems=${(m) => ni(t.model, e.frame, m).problems}
        @close=${() => this.closeDialog()}
        @apply=${(m) => this.saveAreaAsType(e.frame, m.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const h = this.blockTypes.find((p) => p.id === e.id);
      return h ? x`<yaac-type-dialog mode="edit" .typeId=${h.id} .typeName=${h.name} .desc=${h.desc ?? ""}
        .usedBy=${[...(((r = h.used_by) == null ? void 0 : r.plans) ?? []).map((p) => this.planName(p)), ...((l = h.used_by) == null ? void 0 : l.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(p) => this.setTypeMeta(h.id, p.detail)}></yaac-type-dialog>` : "";
    }
    const s = t.model.block(e.id), n = s && t.model.catalog.get(s.type);
    if (!s || !n) return "";
    const o = new Set(t.model.plan.wires.filter((h) => h.to[0] === s.id).map((h) => h.to[1])), a = {};
    if (this.live)
      for (const h of t.model.plan.wires.filter((p) => p.to[0] === s.id)) {
        const p = this.live.value(h.from[0], h.from[1]);
        typeof p == "number" && (a[h.to[1]] = p);
      }
    return x`<yaac-block-dialog .block=${s} .refNames=${ua(t.refs)} .entry=${n} .wired=${o} .states=${((c = this.hass) == null ? void 0 : c.states) ?? {}} .liveInputs=${a}
      .idError=${this.live ? void 0 : (h) => eo(t.model, s.id, h)}
      ?typeActions=${!this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: s.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(s.type.slice(Jt.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(h) => {
      var u;
      const p = String(s.params.name ?? ""), m = String(((u = h.detail.params) == null ? void 0 : u.name) ?? p), f = m !== p ? da(t.refs, t.model.plan, s.id, p) : [];
      if (f.length) {
        this.dialog = { kind: "refRename", id: s.id, patch: h.detail, from: p, to: m, links: f };
        return;
      }
      const y = t.updateBlock(s.id, h.detail);
      this.closeDialog(), y && this.live && this.tuneBlock(s.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav() {
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = [...this.plans];
    if (t && !this.typeEdit && !s.some((r) => r.id === e) && s.push({ id: e, name: `${t.model.plan.name} (${d("new")})`, group: t.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen)
      return x`<nav class="nav closed"><button class="navbtn" title=${d("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${d("Plans")}</span></nav>`;
    const n = !!this.live, o = s.find((r) => r.id === this.dragPlan), a = (r) => ({
      kind: "plan",
      plan: r,
      current: r.id === e,
      saved: this.plans.some((l) => l.id === r.id),
      online: n
    });
    return x`<nav class="nav" @contextmenu=${(r) => this.openNavMenu(r, { kind: "empty" })}>
      <div class="navhead"><span>${d("Plans")}</span><button class="navbtn" title=${d("Collapse navigator")} @click=${() => this.toggleNav()}>«</button></div>
      <div class="navtree">
      ${la(s).map(
      (r) => {
        var l;
        return x`<details open class=${this.dropGroup === r.group ? "drop" : ""}
            @dragover=${(c) => {
          !o || vi(o, r.group) === null || (c.preventDefault(), c.dataTransfer.dropEffect = "move", this.dropGroup = r.group);
        }}
            @dragleave=${(c) => {
          !c.currentTarget.contains(c.relatedTarget) && this.dropGroup === r.group && (this.dropGroup = "");
        }}
            @drop=${(c) => {
          c.preventDefault(), this.dropOnGroup(r.group);
        }}>
          <summary @contextmenu=${(c) => this.openNavMenu(c, { kind: "group", group: r.group })}>${((l = this.renaming) == null ? void 0 : l.kind) === "group" && this.renaming.key === r.group ? this.renameInput(r.group, (c) => this.renameGroup(r.group, c)) : d(r.group)}</summary>
          ${r.plans.map((c) => {
          var y;
          const h = c.id === e, p = h ? t.sheets : Ft(c), m = (h ? t.model.plan.name : c.name) || c.id, f = ((y = this.renaming) == null ? void 0 : y.kind) === "plan" && this.renaming.key === c.id;
          return x`<div class="plan ${h ? "on" : ""} ${this.dragPlan === c.id ? "dragging" : ""}" title=${xi(c) || d(bi[c.status] ?? c.status)}
                draggable=${f ? "false" : "true"}
                @dragstart=${(u) => {
            u.dataTransfer.setData("application/x-yaac-plan", c.id), u.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = c.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !h && !f && this.open(c.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: c.id }}
                @contextmenu=${(u) => this.openNavMenu(u, a(c))}>
                <span class="led ${c.status}"></span>${f ? this.renameInput(m, (u) => this.renamePlan(c.id, u)) : m}</div>
              ${p.length > 1 || h ? p.map(
            (u) => x`<div class="sheet ${h && t.sheet === u.id ? "on" : ""}"
                      @contextmenu=${(g) => this.openNavMenu(g, a(c))}
                      @click=${() => this.gotoSheet(c.id, u.id)}>${u.name}</div>`
          ) : ""}`;
        })}</details>`;
      }
    )}
      ${this.blockTypes.length ? x`<details open class="types">
            <summary>${d("My blocks")}</summary>
            ${this.blockTypes.map((r) => {
      var h, p;
      const l = ((h = this.typeEdit) == null ? void 0 : h.id) === r.id, c = ((p = r.used_by) == null ? void 0 : p.plans.length) ?? 0;
      return x`<div class="plan ${l ? "on" : ""}" title=${`${r.desc || r.id}
${c === 1 ? d("Used by 1 plan") : d("Used by {n} plans", { n: c })}`}
                @click=${() => !l && this.openType(r.id)}
                @contextmenu=${(m) => this.openNavMenu(m, { kind: "type", type: r, current: l })}>
                <span class="led type"></span>${r.name || r.id}</div>`;
    })}</details>` : ""}
      ${o ? x`<div class="newgroup ${this.dropGroup === He ? "drop" : ""}"
            @dragover=${(r) => {
      r.preventDefault(), this.dropGroup = He;
    }}
            @dragleave=${() => this.dropGroup === He && (this.dropGroup = "")}
            @drop=${(r) => {
      r.preventDefault(), this.dropOnGroup(He);
    }}>+ ${d("Drop here for a new group")}</div>` : ""}
      </div>
    </nav>`;
  }
  /** Inline name field in the navigator: Enter or leaving it commits, Escape cancels. */
  renameInput(t, e) {
    let s = !1;
    const n = (o) => {
      s || (s = !0, this.renaming = null, o !== null && o.trim() && o.trim() !== t && e(o.trim()));
    };
    return x`<input class="ren" .value=${t} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
      @click=${(o) => o.stopPropagation()} @dblclick=${(o) => o.stopPropagation()}
      @keydown=${(o) => {
      o.stopPropagation(), o.key === "Enter" ? n(o.target.value) : o.key === "Escape" && n(null);
    }}
      @blur=${(o) => n(o.target.value)} />`;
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
    return x`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" style="left:${t.x}px;top:${t.y}px"
        @keydown=${(s) => s.key === "Escape" && e(s)}>
        ${Xl(t.target).map(
      (s) => s ? x`<button role="menuitem" class=${s.danger ? "danger" : ""} ?disabled=${s.disabled}
                @click=${() => void this.navAction(s.action, t.target)}>${d(s.label)}</button>` : x`<hr />`
    )}
      </div>`;
  }
  /** Keep the context menu inside the window and focus its first entry; focus a new rename field. */
  updated(t) {
    var n;
    if (t.has("renaming") && this.renaming) {
      const o = this.renderRoot.querySelector(".nav input.ren");
      o == null || o.focus(), o == null || o.select();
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
      t === "new" ? this.newPlan(e.kind === "group" ? hs(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
      return;
    }
    const { plan: s, current: n } = e, o = async () => n ? this.editor.model.toJSON() : await this.api.getPlan(s.id);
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
          return this.loadUnsaved(ui(await o(), this.plans.map((r) => r.id)), d("Copy created – save to create it"));
        case "export":
          return this.download(await o());
        case "enable":
        case "disable": {
          const r = await this.api.enablePlan(s.id, t === "enable");
          return n && (this.editor.model.plan.enabled = r.enabled), await this.refresh(), this.notify(r.enabled ? d("Plan enabled") : d("Plan disabled"));
        }
        case "delete":
          return n ? await this.deleteCurrent() : confirm(d("Delete plan “{name}” permanently?", { name: s.name || s.id })) ? (await this.api.deletePlan(s.id), await this.refresh(), this.notify(d("Plan deleted"))) : void 0;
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
    const o = await this.api.setPlanMeta(t, e);
    if (n) {
      const a = n.model.plan;
      e.name !== void 0 && (a.name = o.name), e.group !== void 0 && (a.group = o.group || void 0), a.rev = o.rev;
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
    const s = Gl(this.plans, t, e), n = this.editor;
    try {
      for (const o of s) await this.setMeta(o, { group: hs(e) });
      n && !this.plans.some((o) => o.id === n.model.plan.id) && bs(n.model.plan) === t && n.setPlanSettings({ group: hs(e) }), await this.refresh();
    } catch (o) {
      this.fail(o), await this.refresh();
    }
  }
  async dropOnGroup(t) {
    var o, a;
    const e = this.dragPlan;
    this.dragPlan = this.dropGroup = "";
    const s = this.plans.find((r) => r.id === e) ?? (((o = this.editor) == null ? void 0 : o.model.plan.id) === e ? this.editor.model.plan : void 0);
    if (!s) return;
    if (t === He) {
      const r = (a = prompt(d("Name of the new group"))) == null ? void 0 : a.trim();
      if (!r) return;
      t = r;
    }
    const n = vi(s, t);
    if (n !== null)
      try {
        await this.setMeta(e, { group: n }), await this.refresh(), this.notify(d("“{name}” moved to {group}", { name: s.name || e, group: d(n || Rt) }));
      } catch (r) {
        this.fail(r);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? Il(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, s = t.model.plan.id, n = this.logSeen[s] ?? 0, o = Ll(e, n), a = Dl(o ? e.filter((c) => c.entry.timestamp > n) : e), r = o ? a === "ERROR" || a === "CRITICAL" ? "error" : "warning" : "seen", l = this.logTab;
    return x`<button class="logbtn ${r}" title=${d("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${nt(o ? "warning" : "list")}
        ${o ? x`<span class="n"><span>${o}</span></span>` : e.length ? x`<span>${e.length}</span>` : ""}</button>
      ${this.logOpen ? x`<div class="logpop">
            <header>
              <div class="tabs">
                <button class=${l === "events" ? "on" : ""} @click=${() => this.setLogTab("events")}>${d("Events")}</button>
                <button class=${l === "ha" ? "on" : ""} @click=${() => this.setLogTab("ha")}>${d("Home Assistant log")}${e.length ? ` (${e.length})` : ""}</button>
              </div>
              <span class="sp"></span>
              ${l === "events" ? x`<button title=${this.tail.paused ? d("Show the new entries and follow again") : d("Stop adding new entries to the list")}
                      @click=${() => this.toggleEventPause()}>${this.tail.paused ? d("Resume ({n} new)", { n: this.tail.pending }) : d("Pause")}</button>
                    <button title=${d("Delete all entries of the event log")} @click=${() => void this.clearEventLog()}>${d("Clear")}</button>` : x`<button title=${d("Load the log again")} @click=${() => void this.loadLog()}>${d("Refresh")}</button>
                    <button ?disabled=${!o} @click=${() => this.markLogSeen(s, e)}>${d("Mark as read")}</button>`}
              <button title=${d("Close")} @click=${() => this.toggleConsole(!1)}>✕</button></header>
            ${l === "events" ? this.renderEvents() : this.renderHaLog(e, n)}
          </div>` : ""}`;
  }
  when(t) {
    const e = new Date(t * 1e3);
    return e.toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? e.toLocaleTimeString() : e.toLocaleString();
  }
  /** YAAC event log: filters and the entries, newest first (click opens the plan at the block). */
  renderEvents() {
    this.evVersion;
    const t = this.evFilter, e = this.tail.entries, { plans: s, entities: n } = Fl(e), o = new Map(this.plans.map((p) => [p.id, p.name || p.id])), a = (p) => o.get(p) ?? p, r = Ul(e, t), l = 300, c = (p) => this.evFilter = { ...t, ...p }, h = (p) => p.target.value;
    return x`<div class="evfilter">
        <select title=${d("Plan")} @change=${(p) => c({ plan: h(p) })}>
          <option value="" ?selected=${!t.plan}>${d("All plans")}</option>
          ${s.map((p) => x`<option value=${p} ?selected=${t.plan === p}>${a(p)}</option>`)}
        </select>
        <select title=${d("Entity")} @change=${(p) => c({ entity: h(p) })}>
          <option value="" ?selected=${!t.entity}>${d("All entities")}</option>
          ${n.map((p) => x`<option value=${p} ?selected=${t.entity === p}>${p}</option>`)}
        </select>
        <select title=${d("Kind")} @change=${(p) => c({ kinds: h(p) ? [h(p)] : [] })}>
          <option value="" ?selected=${!t.kinds.length}>${d("All kinds")}</option>
          ${Hl.map((p) => x`<option value=${p} ?selected=${t.kinds[0] === p}>${mi(p)}</option>`)}
        </select>
      </div>
      ${r.slice(0, l).map((p) => this.renderEvent(p, a))}
      ${r.length > l ? x`<div class="hint">${d("{n} older entries – narrow the filter to see them.", { n: r.length - l })}</div>` : ""}
      <div class="hint">${e.length ? d("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : d("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const s = Vl(t), n = gi(t);
    return x`<div class="logitem ${s}" title=${n != null && n.block ? d("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${s}">${mi(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? x`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${Wl(t)}${t.trigger ? x`<span class="trg"> ← ${Kl(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const s = (n) => {
      const o = [];
      let a = ko(n.entry).trim();
      for (; ; ) {
        let r = -1, l = "";
        for (const c of n.entities) {
          const h = a.indexOf(c);
          h >= 0 && (r < 0 || h < r) && ([r, l] = [h, c]);
        }
        if (r < 0) break;
        o.push(a.slice(0, r), x`<mark>${l}</mark>`), a = a.slice(r + l.length);
      }
      return o.push(a), o;
    };
    return x`${t.map(
      (n) => x`<div class="logitem ${n.entry.timestamp > e ? "new" : ""}" title=${d("Click to select the block")}
          @click=${() => this.showLogBlocks(n)}>
          <div class="meta"><span class="lvl ${n.entry.level.toUpperCase()}">${n.entry.level}</span>
            <span>${this.when(n.entry.timestamp)}</span>${(n.entry.count ?? 1) > 1 ? x`<span>${d("{n}×", { n: n.entry.count ?? 1 })}</span>` : ""}
            <span>${n.entry.name}</span></div>
          <div class="msg">${s(n)}</div></div>`
    )}
      <div class="hint">${d("Warnings and errors since the last Home Assistant start that name an entity of this plan.")}</div>`;
  }
  toggleConsole(t = !this.logOpen) {
    this.logOpen = t, t ? this.startEvents() : this.stopEvents();
  }
  setLogTab(t) {
    this.logTab = t, localStorage.setItem("yaac-logtab", t);
  }
  /** Live tail of the event log while the console is open. */
  async startEvents() {
    if (!(this.evUnsub || !this.api))
      try {
        this.evUnsub = await this.api.subscribeEvents((t) => {
          this.tail.push(t), this.evVersion++;
        }), this.logOpen || this.stopEvents();
      } catch (t) {
        this.fail(t);
      }
  }
  stopEvents() {
    var t;
    (t = this.evUnsub) == null || t.call(this), this.evUnsub = void 0;
  }
  toggleEventPause() {
    this.tail.paused ? this.tail.resume() : this.tail.pause(), this.evVersion++;
  }
  async clearEventLog() {
    if (confirm(d("Delete all entries of the event log? This cannot be undone.")))
      try {
        await this.api.clearEvents(), this.tail.clear(), this.evVersion++;
      } catch (t) {
        this.fail(t);
      }
  }
  /** Open the plan of an event (if another one is open) and select its block. */
  async showEvent(t) {
    var o, a;
    const e = gi(t);
    if (!e || !this.plans.some((r) => r.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const s = this.editor, n = e.block && (s == null ? void 0 : s.model.plan.id) === e.plan ? s.model.block(e.block) : void 0;
    !s || !n || (s.setSheet(Pt(s.model.plan, n)), s.selection.set([n.id]), (a = this.canvas) == null || a.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((s) => s.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, s = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !s) return;
    const n = Pt(e.model.plan, s);
    e.setSheet(n), e.selection.set(t.blocks.filter((a) => {
      const r = e.model.block(a);
      return !!r && Pt(e.model.plan, r) === n;
    })), (o = this.canvas) == null || o.focus();
  }
  toggleNav() {
    this.navOpen = !this.navOpen, localStorage.setItem("yaac-nav", this.navOpen ? "1" : "0");
  }
  async gotoSheet(t, e, s) {
    var o;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== t && await this.open(t);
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
    return x`<div class="tabs">
      ${t.sheets.map(
      (n, o) => x`<div class="tab ${t.sheet === n.id ? "on" : ""} ${this.dropSheet === n.id ? "drop" : ""}"
          title=${e ? n.name : d("Click: show · double-click: rename")}
          @click=${() => {
        t.setSheet(n.id), this.fitSoon();
      }}
          @dblclick=${() => !e && this.renameSheet(t, n.id)}>
          ${n.name}<span class="n">${s.get(n.id) ?? 0}</span>
          ${!e && t.sheet === n.id && t.sheets.length > 1 ? x`<span class="tb" title=${d("Move left")} @click=${(a) => this.sheetOp(a, () => o > 0 && t.moveSheet(n.id, -1))}>‹</span>
                <span class="tb" title=${d("Move right")} @click=${(a) => this.sheetOp(a, () => t.moveSheet(n.id, 1))}>›</span>
                <span class="tb" title=${d("Delete empty sheet")} @click=${(a) => this.sheetOp(a, () => {
        const r = t.removeSheet(n.id);
        r && this.notify(r, "error");
      })}>×</span>` : ""}</div>`
    )}
      ${e ? "" : x`<button title=${d("Add sheet")} @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>`}
      ${!e && t.selection.size && t.sheets.length > 1 ? x`<select title=${d("Move selection to another sheet")} @change=${(n) => {
      const o = n.target.value;
      n.target.value = "";
      const a = o && t.moveSelectionToSheet(o);
      a && this.notify(a, "error"), this.requestUpdate();
    }}>
            <option value="">${d("Move selection to …")}</option>
            ${t.sheets.filter((n) => n.id !== t.sheet).map((n) => x`<option value=${n.id}>${n.name}</option>`)}
          </select>` : ""}
    </div>`;
  }
  renameSheet(t, e) {
    const s = t.sheets.find((o) => o.id === e), n = prompt(d("Sheet name"), (s == null ? void 0 : s.name) ?? "");
    n !== null && t.renameSheet(e, n), this.requestUpdate();
  }
  arrange() {
    var e;
    const t = (e = this.editor) == null ? void 0 : e.arrange();
    if (!t) return this.notify(d("Nothing to arrange"), "error");
    this.notify(d("Arrangement {i}/{n}: {name}", { i: t.i + 1, n: t.n, name: d(t.name) })), this.fitSoon();
  }
  sheetOp(t, e) {
    t.stopPropagation(), e(), this.requestUpdate();
  }
  notify(t, e = "ok") {
    this.message = t, this.messageKind = e, clearTimeout(this.messageTimer), t && (this.messageTimer = window.setTimeout(() => this.message = "", e === "error" ? 8e3 : 3e3));
  }
  fail(t) {
    if (!(t instanceof Ve)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? d("Conflict: the plan was changed elsewhere – please reload") : t.errors.length && t.message !== t.errors.join("; ") ? `${t.message}: ${t.errors.join("; ")}` : t.message;
    this.notify(e, "error");
  }
  render() {
    var c, h, p, m, f, y, u;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((g) => g.id === e), n = (s == null ? void 0 : s.status) ?? "new", o = !!this.live, a = ((c = this.live) == null ? void 0 : c.forces.size) ?? 0, r = [...(((h = this.live) == null ? void 0 : h.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([g, b]) => `${g} = ${b}`).join(`
`), l = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    return x`
      <div class="toolbar">
        <div class="brand"><span class="logo">${nt("logo", 18)}</span><span>YAAC</span></div>
        <div class="select">
          <select title=${d("Choose plan")} @change=${(g) => this.open(g.target.value)}>
            ${this.plans.map(
      (g) => x`<option value=${g.id} ?selected=${g.id === e}>${(g.id === e ? t.model.plan.name : g.name) || g.id}</option>`
    )}
            ${t && !s ? x`<option selected value="">${this.typeEdit ? `${d("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${d("new")})`}</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title=${d("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${nt("file")}<span class="label">${d("New")}</span></button>
          <button title=${d("Duplicate")} ?disabled=${!t || o || !!this.typeEdit} @click=${() => this.duplicate()}>${nt("copy")}</button>
          <button title=${d("Export as JSON")} ?disabled=${!t || !!this.typeEdit} @click=${() => this.exportCurrent()}>${nt("download")}</button>
          <button title=${d("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${nt("upload")}</button>
          <button title=${this.typeEdit ? d("Delete block type") : d("Delete plan")} ?disabled=${!t || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${nt("trash")}</button>
          <button title=${this.typeEdit ? d("Block type settings") : d("Plan settings")} ?disabled=${!t || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${nt("gear")}</button>
        </div>
        <div class="group">
          <button title=${d("Undo (Ctrl+Z)")} ?disabled=${o || !(t != null && t.history.canUndo)} @click=${() => t == null ? void 0 : t.undo()}>${nt("undo")}</button>
          <button title=${d("Redo (Ctrl+Y)")} ?disabled=${o || !(t != null && t.history.canRedo)} @click=${() => t == null ? void 0 : t.redo()}>${nt("redo")}</button>
          <button title=${d("Properties (double-click, Enter)")} ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${nt("sliders")}</button>
          <button title=${d("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !t}
            @click=${() => this.arrange()}>${nt("layout")}<span class="label">${d("Arrange")}</span></button>
          <button title=${d("Save selection as snippet")} ?disabled=${o || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${nt("snippet")}</button>
          <button title=${d("Delete selection (Del)")} ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${nt("trash")}
          </button>
        </div>
        <div class="mode">
          <button class=${o ? "" : "on"} title=${d("Edit")} ?disabled=${!t} @click=${() => this.stopLive()}>
            ${nt("edit")}<span class="label">Edit</span></button>
          <button class="${o ? "on online" : ""}" ?disabled=${!t || !s}
            title=${s ? d("Online: live values, click an output to force it") : this.typeEdit ? d("A block type runs inside the plans that use it") : d("Save the plan first")}
            @click=${() => this.goOnline()}>${nt("play")}<span class="label">Online</span></button>
        </div>
        ${o && s ? x`<button title=${s.enabled ? d("Stop plan") : d("Start plan")} @click=${() => this.toggleEnabled()}>
              ${s.enabled ? d("Stop") : d("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${a ? x`<span class="chip forces" title="${r}\n${d("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${a === 1 ? d("1 force active") : d("{n} forces active", { n: a })}</span>` : ""}
        ${t ? x`${this.typeEdit ? x`<span class="chip" title=${this.typeEdit.desc ?? ""}>${d("Block type")} · ${(((p = this.typeEdit.used_by) == null ? void 0 : p.plans.length) ?? 0) === 1 ? d("used by 1 plan") : d("used by {n} plans", { n: ((m = this.typeEdit.used_by) == null ? void 0 : m.plans.length) ?? 0 })}</span>` : x`<span class="chip ${n}" title=${xi(s)}><span class="led"></span>${d(bi[n] ?? n)}</span>`}
              ${o && ((f = this.live) != null && f.load) ? x`<span class="chip count" title=${xr(this.live.load)}>${br(this.live.load)}</span>` : ""}
              <span class="chip count">${d("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        <button title=${d(nc[this.themeMode])} @click=${() => this.toggleTheme()}>${nt(l)}</button>
        <span class="divider"></span>
        <button class="primary" title=${d("Save (Ctrl+S)")} ?disabled=${!t} @click=${() => this.save()}>
          ${nt("save")}<span class="label">${d("Save")}</span>${t != null && t.history.dirty ? x`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main ${o ? "online" : ""}" @yaac-force=${(g) => this.setForce(g.detail.id, g.detail.port, g.detail.value)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-ref-jump=${(g) => this.jumpRef(g.detail.id)}
        @yaac-tune=${(g) => this.tuneBlock(g.detail.id)}
        @yaac-hand=${(g) => this.setHand(g.detail.id, g.detail.port, g.detail.change)} @yaac-edit-block=${(g) => this.editBlock(g.detail.id)}
        @keydown=${(g) => {
      (g.ctrlKey || g.metaKey) && g.key.toLowerCase() === "s" && !o && (g.preventDefault(), this.save()), g.key === "Escape" && this.drill.length && (this.drill = this.drill.slice(0, -1));
    }}
        @yaac-drill=${(g) => this.drillInto(g.detail.id)}>
        ${this.renderNav()}
        ${o ? "" : x`<yaac-library .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-snippet-insert=${(g) => this.insertSnippet(g.detail.id)}
          @yaac-snippet-delete=${(g) => this.deleteSnippet(g.detail.id)}
          @yaac-type-open=${(g) => this.openType(g.detail.id)}></yaac-library>`}
        <div class="work">
          ${this.renderLog()}
          ${this.renderCrumbs()}
          <yaac-canvas .editor=${((y = this.drill.at(-1)) == null ? void 0 : y.editor) ?? t} .live=${this.drillLive()} .liveVersion=${this.liveVersion} .readonly=${this.drill.length > 0} .fed=${((u = this.drill.at(-1)) == null ? void 0 : u.fed) ?? sc}
            @yaac-snippet-inserted=${(g) => this.snippetInserted(g.detail.name, g.detail.ids)}></yaac-canvas>
          ${t && !this.drill.length ? this.renderTabs(t, o) : ""}
        </div>
        ${this.renderDialog()}${this.renderNavMenu()}
        ${this.message ? x`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
gn.styles = [
  tc,
  Xt`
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
      .logpop .tabs { display: flex; gap: 2px; }
      .logpop .tabs button { border: 0; background: none; color: var(--yaac-muted); font-weight: 700; }
      .logpop .tabs button.on { color: inherit; box-shadow: inset 0 -2px 0 var(--yaac-accent); border-radius: 0; }
      .logpop .evfilter { position: sticky; top: 47px; display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 12px; background: var(--yaac-surface);
        border-bottom: 1px solid var(--yaac-border); }
      .logpop .evfilter select { flex: 1 1 120px; min-width: 0; height: 26px; font-size: 12px; }
      .logitem .lvl.error { color: var(--yaac-error); }
      .logitem .lvl.warning { color: var(--yaac-warn, #d97706); }
      .logitem.error { box-shadow: inset 3px 0 0 var(--yaac-error); }
      .logitem.warning { box-shadow: inset 3px 0 0 var(--yaac-warn, #d97706); }
      .logitem .trg { color: var(--yaac-muted); }
      .work yaac-canvas { flex: 1; min-height: 0; }
      .crumbs { position: absolute; top: 10px; left: 50%; transform: translateX(-50%); z-index: 3; display: flex; align-items: center;
        gap: 6px; padding: 4px 6px 4px 12px; border-radius: 10px; background: var(--yaac-surface); border: 1px solid var(--yaac-border);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15); font-size: 12.5px; white-space: nowrap; }
      .crumbs a { color: var(--yaac-accent); cursor: pointer; }
      .crumbs .ro { color: var(--yaac-muted); margin-left: 6px; }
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
let X = gn;
Z([
  U({ attribute: !1 })
], X.prototype, "hass");
Z([
  U({ type: Boolean })
], X.prototype, "narrow");
Z([
  U({ attribute: !1 })
], X.prototype, "api");
Z([
  N()
], X.prototype, "catalog");
Z([
  N()
], X.prototype, "plans");
Z([
  N()
], X.prototype, "editor");
Z([
  N()
], X.prototype, "message");
Z([
  N()
], X.prototype, "messageKind");
Z([
  N()
], X.prototype, "dialog");
Z([
  U({ attribute: !1 })
], X.prototype, "themeMode");
Z([
  N()
], X.prototype, "live");
Z([
  N()
], X.prototype, "liveVersion");
Z([
  N()
], X.prototype, "navOpen");
Z([
  N()
], X.prototype, "dropSheet");
Z([
  N()
], X.prototype, "navCtx");
Z([
  N()
], X.prototype, "renaming");
Z([
  N()
], X.prototype, "dragPlan");
Z([
  N()
], X.prototype, "haLog");
Z([
  N()
], X.prototype, "logOpen");
Z([
  N()
], X.prototype, "logTab");
Z([
  N()
], X.prototype, "evFilter");
Z([
  N()
], X.prototype, "evVersion");
Z([
  N()
], X.prototype, "logSeen");
Z([
  N()
], X.prototype, "dropGroup");
Z([
  N()
], X.prototype, "snippets");
Z([
  N()
], X.prototype, "typeEdit");
Z([
  N()
], X.prototype, "drill");
Z([
  ea("yaac-canvas")
], X.prototype, "canvas");
customElements.define("yaac-panel", X);
export {
  X as YaacPanel
};
