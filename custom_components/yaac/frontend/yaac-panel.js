const Ws = "yaac-undo:";
const Tr = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), _n = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
function an(i) {
  return Array.isArray(i) ? `[${i.map(an).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((t) => i[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${an(i[t])}`).join(",")}}` : JSON.stringify(i);
}
function Pr(i) {
  let t = 3735928559, e = 1103547991;
  for (let n = 0; n < i.length; n++) {
    const s = i.charCodeAt(n);
    t = Math.imul(t ^ s, 2654435761), e = Math.imul(e ^ s, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function cs(i) {
  return Object.fromEntries(Object.entries(i).filter(([t]) => !Tr.has(t)));
}
function mo(i) {
  const t = Object.fromEntries(i.blocks.map((n) => [n.id, n])), e = Object.fromEntries(i.wires.map((n) => [_n(n), n]));
  return Pr(an({ f: cs(i), b: t, w: e }));
}
function qn(i, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(t)])) {
    const s = i[n] === void 0 ? null : i[n], o = t[n] === void 0 ? null : t[n];
    an(s) !== an(o) && (e[n] = [structuredClone(s), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function Nr(i, t) {
  const e = {}, n = qn(Object.fromEntries(i.blocks.map((r) => [r.id, r])), Object.fromEntries(t.blocks.map((r) => [r.id, r]))), s = qn(Object.fromEntries(i.wires.map((r) => [_n(r), r])), Object.fromEntries(t.wires.map((r) => [_n(r), r]))), o = qn(cs(i), cs(t));
  return n && (e.b = n), s && (e.w = s), o && (e.f = o), e;
}
function Ks(i, t, e) {
  const n = (o, r, a) => {
    for (const [l, c] of Object.entries(a ?? {})) {
      const h = c[e], p = o.findIndex((u) => r(u) === l);
      if (!h)
        p >= 0 && o.splice(p, 1);
      else if (p >= 0) {
        const u = o[p];
        for (const m of Object.keys(u)) delete u[m];
        Object.assign(u, structuredClone(h));
      } else o.push(structuredClone(h));
    }
  };
  n(i.blocks, (o) => o.id, t.b), n(i.wires, _n, t.w);
  const s = i;
  for (const [o, r] of Object.entries(t.f ?? {})) {
    const a = r[e];
    a === null ? delete s[o] : s[o] = structuredClone(a);
  }
}
class zr {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    Ks(t.plan, this.step.d, 1);
  }
  undo(t) {
    Ks(t.plan, this.step.d, 0);
  }
}
class Br {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return Ws + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let n = e.steps.map((s) => s.h).lastIndexOf(mo(t)) + 1;
    return !n && e.saved && e.saved.rev === t.rev && (n = e.saved.n), e.steps.slice(0, n);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const n = Date.now();
    let s = t.filter((a) => n - a.t < 2592e6).slice(-200), o = t.length - s.length;
    const r = () => {
      const a = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: s, saved: a });
    };
    for (; s.length && r().length > 6e5; ) {
      const a = Math.ceil(s.length / 4);
      s = s.slice(a), o += a;
    }
    for (let a = 0; a < 3; a++)
      try {
        s.length ? this.storage.setItem(this.key, r()) : this.storage.removeItem(this.key), this.prune();
        return;
      } catch {
        if (a === 0) this.prune(1);
        else {
          const l = Math.ceil(s.length / 2);
          s = s.slice(l), o += l;
        }
      }
  }
  /** Keep the histories of the most recently edited plans only. */
  prune(t = 20) {
    var n;
    const e = [];
    for (let s = 0; s < this.storage.length; s++) {
      const o = this.storage.key(s);
      if (!(!(o != null && o.startsWith(Ws)) || o === this.key))
        try {
          const r = JSON.parse(this.storage.getItem(o)).steps;
          e.push({ key: o, t: ((n = r.at(-1)) == null ? void 0 : n.t) ?? 0 });
        } catch {
          e.push({ key: o, t: 0 });
        }
    }
    e.sort((s, o) => o.t - s.t);
    for (const { key: s } of e.slice(Math.max(0, t - 1))) this.storage.removeItem(s);
  }
}
const Lr = {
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
  "Collapse blocks": "Bausteine einklappen",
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
  Blocks: "Bausteine",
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
  "Show blocks": "Bausteine einblenden",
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
  "no action": "keine Aktion",
  "No action set yet – double-click to set one": "Noch keine Aktion gesetzt – Doppelklick zum Setzen",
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
  "← {n} senders": "← {n} Sender",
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
  "{target}: {error}": "{target}: {error}",
  // Python code blocks
  "A Python name, not starting with _ and not reserved": "Ein Python-Name, der nicht mit _ beginnt und nicht reserviert ist",
  "Apply with these limits": "Mit diesen Grenzen übernehmen",
  Back: "Zurück",
  "Change the limits?": "Grenzen ändern?",
  Check: "Prüfen",
  "Checking…": "Prüfe …",
  Code: "Code",
  "Code length [characters]": "Codelänge [Zeichen]",
  "Contains Python code blocks ({ids}) – read their code before you enable the plan.": "Enthält Python-Code-Bausteine ({ids}) – lies ihren Code, bevor du den Plan aktivierst.",
  "Default does not fit the type": "Standardwert passt nicht zum Typ",
  "Default value": "Standardwert",
  "Higher limits let a faulty or slow block hold up Home Assistant for longer; lower ones switch it off sooner. The checks are no sandbox.": "Höhere Grenzen lassen einen fehlerhaften oder langsamen Baustein Home Assistant länger aufhalten; niedrigere schalten ihn früher ab. Die Prüfungen sind keine Sandbox.",
  "Imports are allowed: the code runs with the full rights of Home Assistant.": "Importe sind erlaubt: der Code läuft mit allen Rechten von Home Assistant.",
  Input: "Eingang",
  Inputs: "Eingänge",
  "Inputs and outputs (each)": "Ein- und Ausgänge (je)",
  "Inputs and outputs are variables of the same name. Also available: state, dt, now, wake(seconds), log(...), math.": "Ein- und Ausgänge sind gleichnamige Variablen. Außerdem verfügbar: state, dt, now, wake(sekunden), log(...), math.",
  "Invalid value": "Ungültiger Wert",
  "JSON or YAML value, e.g. brightness_pct: 40": "JSON- oder YAML-Wert, z. B. brightness_pct: 40",
  Limits: "Grenzen",
  "Loading editor…": "Editor wird geladen …",
  "Loop iterations and calls per run": "Schleifendurchläufe und Aufrufe pro Lauf",
  "Move down": "Nach unten",
  "Move up": "Nach oben",
  "Must not be below the time per run": "Darf nicht unter der Zeit pro Lauf liegen",
  "Name used twice": "Name doppelt vergeben",
  "No problems found": "Keine Probleme gefunden",
  "Not valid JSON or YAML": "Kein gültiges JSON oder YAML",
  Output: "Ausgang",
  Outputs: "Ausgänge",
  "Python code blocks are off in the integration options: plans with this block can be saved but not started.": "Python-Code-Bausteine sind in den Integrationsoptionen aus: Pläne mit diesem Baustein lassen sich speichern, aber nicht starten.",
  "Python off": "Python aus",
  Remove: "Entfernen",
  "Reset to defaults": "Auf Standard zurücksetzen",
  "Slow runs in a row before switching off": "Langsame Läufe in Folge bis zum Abschalten",
  "Switch off at once above [ms]": "Sofort abschalten über [ms]",
  "Time per run [ms]": "Zeit pro Lauf [ms]",
  Type: "Typ",
  "What an invalid input value does": "Was ein ungültiger Eingangswert bewirkt",
  "default value": "Standardwert",
  "last valid value": "letzter gültiger Wert",
  "line {n}": "Zeile {n}",
  "max. {n}": "max. {n}",
  "run with None": "mit None ausführen",
  "skip the run (outputs invalid)": "Lauf auslassen (Ausgänge ungültig)",
  "{min} to {max}": "{min} bis {max}",
  "{n} changed": "{n} geändert",
  "{n} of {max} characters": "{n} von {max} Zeichen",
  'Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC integration options to run this plan': "Python-Code-Bausteine sind deaktiviert: schalte „Python-Code-Bausteine erlauben“ in den YAAC-Integrationsoptionen ein, um diesen Plan auszuführen",
  "Python code blocks are disabled": "Python-Code-Bausteine sind deaktiviert",
  "line {n}: import is not allowed (needs the import option)": "Zeile {n}: import ist nicht erlaubt (braucht die Import-Option)",
  "line {n}: loop limit: more than {loops} loop iterations and calls": "Zeile {n}: Schleifengrenze: mehr als {loops} Schleifendurchläufe und Aufrufe",
  "switched off: {count} executions in a row took more than {ms} ms (restart the plan to run it again)": "abgeschaltet: {count} Läufe in Folge dauerten länger als {ms} ms (Plan neu starten, um ihn wieder auszuführen)",
  "switched off: one execution took {took} ms, more than {ms} ms (restart the plan to run it again)": "abgeschaltet: ein Lauf dauerte {took} ms, mehr als {ms} ms (Plan neu starten, um ihn wieder auszuführen)",
  "switched off: line {n}: time limit: ran longer than {ms} ms (restart the plan to run it again)": "abgeschaltet: Zeile {n}: Zeitgrenze: lief länger als {ms} ms (Plan neu starten, um ihn wieder auszuführen)",
  // random blocks
  Random: "Zufall",
  // backtest (phase 9a)
  Backtest: "Backtest",
  "Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them": "Backtest: den Plan auf dem Verlauf seiner Eingänge laufen lassen (es wird nichts geschrieben); Anschlüsse anklicken, um sie im Trend zu zeigen",
  "Backtest stopped with an error": "Backtest mit Fehler abgebrochen",
  "Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range": "Backtest bei {time} beendet: Rechenzeit von {s} s erreicht, bitte mehr Zeit oder einen kürzeren Zeitraum wählen",
  "Longest computing time of a backtest; it stops there and shows how far it got": "Längste Rechenzeit eines Backtests; er hört dort auf und zeigt, wie weit er gekommen ist",
  "max. {s} s": "max. {s} s",
  "No values recorded for {key}": "Keine Werte für {key} aufgezeichnet",
  "{key} is text or data: shown on the canvas at the cursor, not in the chart": "{key} ist Text oder Daten: wird am Cursor im Plan angezeigt, nicht im Diagramm",
  "No history: {ids}": "Kein Verlauf: {ids}",
  "Run again (current plan state)": "Erneut rechnen (aktueller Planstand)",
  "Running…": "Rechnet…",
  "Values the outputs would have written (nothing is written)": "Werte, die die Ausgänge geschrieben hätten (es wird nichts geschrieben)",
  Writes: "Schreibvorgänge",
  "The chart could not be loaded.": "Das Diagramm konnte nicht geladen werden.",
  "Click outputs or inputs on the canvas to chart them.": "Ausgänge oder Eingänge im Plan anklicken, um sie im Trend zu zeigen.",
  Time: "Zeit",
  // simulation (phase 9c)
  Simulation: "Simulation",
  "Simulation: run the plan in a sandbox from the current states, set inputs by hand, play fast (nothing is written)": "Simulation: den Plan in einer Sandbox ab den aktuellen Zuständen laufen lassen, Eingänge von Hand setzen, im Zeitraffer abspielen (es wird nichts geschrieben)",
  "Simulation ended": "Simulation beendet",
  "Simulation ended after 10 minutes without use": "Simulation nach 10 Minuten ohne Bedienung beendet",
  "Simulation stopped with an error": "Simulation mit Fehler angehalten",
  "No start value for {ids}: click the input to set one": "Kein Startwert für {ids}: Eingang anklicken, um einen zu setzen",
  Play: "Abspielen",
  "Step: to the next timer or input change": "Schritt: bis zum nächsten Timer oder zur nächsten Eingangsänderung",
  "Speed: {n} simulated seconds per second": "Tempo: {n} simulierte Sekunden pro Sekunde",
  "Jump ahead": "Vorspringen",
  "+10 min": "+10 min",
  "+1 h": "+1 Std.",
  "+1 d": "+1 Tag",
  "Simulated time": "Simulierte Zeit",
  "The plan cannot keep up with this speed: the simulated time runs slower": "Der Plan kommt bei diesem Tempo nicht mit: die simulierte Zeit läuft langsamer",
  slow: "langsam",
  "End of the simulated span": "Ende des simulierten Zeitraums",
  "End the simulation": "Simulation beenden",
  "{id}: applied in the simulation (save to keep it)": "{id}: in der Simulation übernommen (speichern, um es zu behalten)",
  Set: "Setzen",
  "Set the input to 1 (true)": "Eingang auf 1 (wahr) setzen",
  "Set the input to 0 (false)": "Eingang auf 0 (falsch) setzen",
  "Set the input to this value": "Eingang auf diesen Wert setzen"
};
let be = "en";
function Rr(i) {
  const t = i != null && i.toLowerCase().startsWith("de") ? "de" : "en", e = t !== be;
  return be = t, e;
}
function Gs() {
  return be;
}
function d(i, t) {
  const e = be === "de" ? Lr[i] ?? i : i;
  return t ? e.replace(/\{(\w+)\}/g, (n, s) => s in t ? String(t[s]) : n) : e;
}
function Wn(i, t = be) {
  return i.map((e) => {
    if (!e.i18n) return e;
    const n = e.i18n.en ?? {
      name: e.name,
      desc: e.desc,
      comments: Object.fromEntries(e.blocks.filter((l) => l.comment).map((l) => [l.id, l.comment])),
      expose: Object.fromEntries(
        e.blocks.filter((l) => l.expose && Object.keys(l.expose).length).map((l) => [l.id, Object.values(l.expose)[0].name ?? ""])
      )
    }, s = t === "en" ? void 0 : e.i18n[t], o = { ...n.comments, ...(s == null ? void 0 : s.comments) ?? {} }, r = { ...n.expose, ...(s == null ? void 0 : s.expose) ?? {} }, a = (l) => {
      if (!l.expose || !r[l.id]) return l;
      const c = Object.fromEntries(Object.entries(l.expose).map(([h, p]) => [h, { ...p, name: r[l.id] }]));
      return { ...l, expose: c };
    };
    return {
      ...e,
      name: (s == null ? void 0 : s.name) || n.name || e.name,
      desc: (s == null ? void 0 : s.desc) || n.desc,
      blocks: e.blocks.map((l) => a(o[l.id] ? { ...l, comment: o[l.id] } : l)),
      i18n: { ...e.i18n, en: n }
    };
  });
}
function Xs(i, t = be) {
  return i.map((e) => {
    var o, r;
    const n = ((o = e.i18n) == null ? void 0 : o.en) ?? { title: e.title, desc: e.desc, port_desc: e.port_desc }, s = t === "en" || (r = e.i18n) == null ? void 0 : r[t];
    return {
      ...e,
      title: (s == null ? void 0 : s.title) || n.title,
      desc: (s == null ? void 0 : s.desc) || n.desc,
      port_desc: { ...n.port_desc, ...(s == null ? void 0 : s.port_desc) ?? {} },
      i18n: { ...e.i18n, en: n }
    };
  });
}
const Ir = [
  [
    /^Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC integration options to run this plan$/,
    () => d('Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC integration options to run this plan')
  ],
  [/^Python code blocks are disabled$/, () => d("Python code blocks are disabled")],
  [/^line (?<n>\d+): import is not allowed \(needs the import option\)$/, (i) => d("line {n}: import is not allowed (needs the import option)", i)],
  [/^line (?<n>\d+): loop limit: more than (?<loops>\d+) loop iterations and calls$/, (i) => d("line {n}: loop limit: more than {loops} loop iterations and calls", i)],
  [
    /^switched off: (?<count>\d+) executions in a row took more than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (i) => d("switched off: {count} executions in a row took more than {ms} ms (restart the plan to run it again)", i)
  ],
  [
    /^switched off: one execution took (?<took>\d+) ms, more than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (i) => d("switched off: one execution took {took} ms, more than {ms} ms (restart the plan to run it again)", i)
  ],
  [
    /^switched off: line (?<n>\d+): time limit: ran longer than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (i) => d("switched off: line {n}: time limit: ran longer than {ms} ms (restart the plan to run it again)", i)
  ]
];
function mt(i) {
  if (be === "en") return i;
  for (const [t, e] of Ir) {
    const n = t.exec(i);
    if (n) return e(n.groups ?? {});
  }
  return i;
}
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const kn = globalThis, vs = kn.ShadowRoot && (kn.ShadyCSS === void 0 || kn.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, bs = Symbol(), Js = /* @__PURE__ */ new WeakMap();
let yo = class {
  constructor(t, e, n) {
    if (this._$cssResult$ = !0, n !== bs) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (vs && t === void 0) {
      const n = e !== void 0 && e.length === 1;
      n && (t = Js.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), n && Js.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Dr = (i) => new yo(typeof i == "string" ? i : i + "", void 0, bs), jt = (i, ...t) => {
  const e = i.length === 1 ? i[0] : t.reduce((n, s, o) => n + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + i[o + 1], i[0]);
  return new yo(e, i, bs);
}, jr = (i, t) => {
  if (vs) i.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const n = document.createElement("style"), s = kn.litNonce;
    s !== void 0 && n.setAttribute("nonce", s), n.textContent = e.cssText, i.appendChild(n);
  }
}, Zs = vs ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const n of t.cssRules) e += n.cssText;
  return Dr(e);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Hr, defineProperty: Ur, getOwnPropertyDescriptor: Fr, getOwnPropertyNames: Vr, getOwnPropertySymbols: qr, getPrototypeOf: Wr } = Object, Qt = globalThis, Ys = Qt.trustedTypes, Kr = Ys ? Ys.emptyScript : "", Kn = Qt.reactiveElementPolyfillSupport, nn = (i, t) => i, On = { toAttribute(i, t) {
  switch (t) {
    case Boolean:
      i = i ? Kr : null;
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
} }, xs = (i, t) => !Hr(i, t), Qs = { attribute: !0, type: String, converter: On, reflect: !1, useDefault: !1, hasChanged: xs };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), Qt.litPropertyMetadata ?? (Qt.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let _e = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = Qs) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const n = Symbol(), s = this.getPropertyDescriptor(t, n, e);
      s !== void 0 && Ur(this.prototype, t, s);
    }
  }
  static getPropertyDescriptor(t, e, n) {
    const { get: s, set: o } = Fr(this.prototype, t) ?? { get() {
      return this[e];
    }, set(r) {
      this[e] = r;
    } };
    return { get: s, set(r) {
      const a = s == null ? void 0 : s.call(this);
      o == null || o.call(this, r), this.requestUpdate(t, a, n);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? Qs;
  }
  static _$Ei() {
    if (this.hasOwnProperty(nn("elementProperties"))) return;
    const t = Wr(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(nn("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(nn("properties"))) {
      const e = this.properties, n = [...Vr(e), ...qr(e)];
      for (const s of n) this.createProperty(s, e[s]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [n, s] of e) this.elementProperties.set(n, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, n] of this.elementProperties) {
      const s = this._$Eu(e, n);
      s !== void 0 && this._$Eh.set(s, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const n = new Set(t.flat(1 / 0).reverse());
      for (const s of n) e.unshift(Zs(s));
    } else t !== void 0 && e.push(Zs(t));
    return e;
  }
  static _$Eu(t, e) {
    const n = e.attribute;
    return n === !1 ? void 0 : typeof n == "string" ? n : typeof t == "string" ? t.toLowerCase() : void 0;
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
    for (const n of e.keys()) this.hasOwnProperty(n) && (t.set(n, this[n]), delete this[n]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return jr(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    var t;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (t = this._$EO) == null || t.forEach((e) => {
      var n;
      return (n = e.hostConnected) == null ? void 0 : n.call(e);
    });
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    var t;
    (t = this._$EO) == null || t.forEach((e) => {
      var n;
      return (n = e.hostDisconnected) == null ? void 0 : n.call(e);
    });
  }
  attributeChangedCallback(t, e, n) {
    this._$AK(t, n);
  }
  _$ET(t, e) {
    var o;
    const n = this.constructor.elementProperties.get(t), s = this.constructor._$Eu(t, n);
    if (s !== void 0 && n.reflect === !0) {
      const r = (((o = n.converter) == null ? void 0 : o.toAttribute) !== void 0 ? n.converter : On).toAttribute(e, n.type);
      this._$Em = t, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, r;
    const n = this.constructor, s = n._$Eh.get(t);
    if (s !== void 0 && this._$Em !== s) {
      const a = n.getPropertyOptions(s), l = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((o = a.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? a.converter : On;
      this._$Em = s;
      const c = l.fromAttribute(e, a.type);
      this[s] = c ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? c, this._$Em = null;
    }
  }
  requestUpdate(t, e, n, s = !1, o) {
    var r;
    if (t !== void 0) {
      const a = this.constructor;
      if (s === !1 && (o = this[t]), n ?? (n = a.getPropertyOptions(t)), !((n.hasChanged ?? xs)(o, e) || n.useDefault && n.reflect && o === ((r = this._$Ej) == null ? void 0 : r.get(t)) && !this.hasAttribute(a._$Eu(t, n)))) return;
      this.C(t, e, n);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: n, reflect: s, wrapped: o }, r) {
    n && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, r ?? e ?? this[t]), o !== !0 || r !== void 0) || (this._$AL.has(t) || (this.hasUpdated || n || (e = void 0), this._$AL.set(t, e)), s === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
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
    var n;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [o, r] of this._$Ep) this[o] = r;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [o, r] of s) {
        const { wrapped: a } = r, l = this[o];
        a !== !0 || this._$AL.has(o) || l === void 0 || this.C(o, void 0, r, l);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (n = this._$EO) == null || n.forEach((s) => {
        var o;
        return (o = s.hostUpdate) == null ? void 0 : o.call(s);
      }), this.update(e)) : this._$EM();
    } catch (s) {
      throw t = !1, this._$EM(), s;
    }
    t && this._$AE(e);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    var e;
    (e = this._$EO) == null || e.forEach((n) => {
      var s;
      return (s = n.hostUpdated) == null ? void 0 : s.call(n);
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
_e.elementStyles = [], _e.shadowRootOptions = { mode: "open" }, _e[nn("elementProperties")] = /* @__PURE__ */ new Map(), _e[nn("finalized")] = /* @__PURE__ */ new Map(), Kn == null || Kn({ ReactiveElement: _e }), (Qt.reactiveElementVersions ?? (Qt.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const sn = globalThis, ti = (i) => i, Cn = sn.trustedTypes, ei = Cn ? Cn.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, go = "$lit$", Jt = `lit$${Math.random().toFixed(9).slice(2)}$`, vo = "?" + Jt, Gr = `<${vo}>`, xe = document, ln = () => xe.createComment(""), cn = (i) => i === null || typeof i != "object" && typeof i != "function", $s = Array.isArray, Xr = (i) => $s(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", Gn = `[ 	
\f\r]`, Ke = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ni = /-->/g, si = />/g, le = RegExp(`>|${Gn}(?:([^\\s"'>=/]+)(${Gn}*=${Gn}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ii = /'/g, oi = /"/g, bo = /^(?:script|style|textarea|title)$/i, xo = (i) => (t, ...e) => ({ _$litType$: i, strings: t, values: e }), b = xo(1), B = xo(2), Ft = Symbol.for("lit-noChange"), R = Symbol.for("lit-nothing"), ri = /* @__PURE__ */ new WeakMap(), ue = xe.createTreeWalker(xe, 129);
function $o(i, t) {
  if (!$s(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ei !== void 0 ? ei.createHTML(t) : t;
}
const Jr = (i, t) => {
  const e = i.length - 1, n = [];
  let s, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", r = Ke;
  for (let a = 0; a < e; a++) {
    const l = i[a];
    let c, h, p = -1, u = 0;
    for (; u < l.length && (r.lastIndex = u, h = r.exec(l), h !== null); ) u = r.lastIndex, r === Ke ? h[1] === "!--" ? r = ni : h[1] !== void 0 ? r = si : h[2] !== void 0 ? (bo.test(h[2]) && (s = RegExp("</" + h[2], "g")), r = le) : h[3] !== void 0 && (r = le) : r === le ? h[0] === ">" ? (r = s ?? Ke, p = -1) : h[1] === void 0 ? p = -2 : (p = r.lastIndex - h[2].length, c = h[1], r = h[3] === void 0 ? le : h[3] === '"' ? oi : ii) : r === oi || r === ii ? r = le : r === ni || r === si ? r = Ke : (r = le, s = void 0);
    const m = r === le && i[a + 1].startsWith("/>") ? " " : "";
    o += r === Ke ? l + Gr : p >= 0 ? (n.push(c), l.slice(0, p) + go + l.slice(p) + Jt + m) : l + Jt + (p === -2 ? a : m);
  }
  return [$o(i, o + (i[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), n];
};
class dn {
  constructor({ strings: t, _$litType$: e }, n) {
    let s;
    this.parts = [];
    let o = 0, r = 0;
    const a = t.length - 1, l = this.parts, [c, h] = Jr(t, e);
    if (this.el = dn.createElement(c, n), ue.currentNode = this.el.content, e === 2 || e === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (s = ue.nextNode()) !== null && l.length < a; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const p of s.getAttributeNames()) if (p.endsWith(go)) {
          const u = h[r++], m = s.getAttribute(p).split(Jt), v = /([.?@])?(.*)/.exec(u);
          l.push({ type: 1, index: o, name: v[2], strings: m, ctor: v[1] === "." ? Yr : v[1] === "?" ? Qr : v[1] === "@" ? ta : Ln }), s.removeAttribute(p);
        } else p.startsWith(Jt) && (l.push({ type: 6, index: o }), s.removeAttribute(p));
        if (bo.test(s.tagName)) {
          const p = s.textContent.split(Jt), u = p.length - 1;
          if (u > 0) {
            s.textContent = Cn ? Cn.emptyScript : "";
            for (let m = 0; m < u; m++) s.append(p[m], ln()), ue.nextNode(), l.push({ type: 2, index: ++o });
            s.append(p[u], ln());
          }
        }
      } else if (s.nodeType === 8) if (s.data === vo) l.push({ type: 2, index: o });
      else {
        let p = -1;
        for (; (p = s.data.indexOf(Jt, p + 1)) !== -1; ) l.push({ type: 7, index: o }), p += Jt.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const n = xe.createElement("template");
    return n.innerHTML = t, n;
  }
}
function De(i, t, e = i, n) {
  var r, a;
  if (t === Ft) return t;
  let s = n !== void 0 ? (r = e._$Co) == null ? void 0 : r[n] : e._$Cl;
  const o = cn(t) ? void 0 : t._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== o && ((a = s == null ? void 0 : s._$AO) == null || a.call(s, !1), o === void 0 ? s = void 0 : (s = new o(i), s._$AT(i, e, n)), n !== void 0 ? (e._$Co ?? (e._$Co = []))[n] = s : e._$Cl = s), s !== void 0 && (t = De(i, s._$AS(i, t.values), s, n)), t;
}
let Zr = class {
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
    const { el: { content: e }, parts: n } = this._$AD, s = ((t == null ? void 0 : t.creationScope) ?? xe).importNode(e, !0);
    ue.currentNode = s;
    let o = ue.nextNode(), r = 0, a = 0, l = n[0];
    for (; l !== void 0; ) {
      if (r === l.index) {
        let c;
        l.type === 2 ? c = new He(o, o.nextSibling, this, t) : l.type === 1 ? c = new l.ctor(o, l.name, l.strings, this, t) : l.type === 6 && (c = new ea(o, this, t)), this._$AV.push(c), l = n[++a];
      }
      r !== (l == null ? void 0 : l.index) && (o = ue.nextNode(), r++);
    }
    return ue.currentNode = xe, s;
  }
  p(t) {
    let e = 0;
    for (const n of this._$AV) n !== void 0 && (n.strings !== void 0 ? (n._$AI(t, n, e), e += n.strings.length - 2) : n._$AI(t[e])), e++;
  }
};
class He {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, n, s) {
    this.type = 2, this._$AH = R, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = n, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    t = De(this, t, e), cn(t) ? t === R || t == null || t === "" ? (this._$AH !== R && this._$AR(), this._$AH = R) : t !== this._$AH && t !== Ft && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Xr(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== R && cn(this._$AH) ? this._$AA.nextSibling.data = t : this.T(xe.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: n } = t, s = typeof n == "number" ? this._$AC(t) : (n.el === void 0 && (n.el = dn.createElement($o(n.h, n.h[0]), this.options)), n);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === s) this._$AH.p(e);
    else {
      const r = new Zr(s, this), a = r.u(this.options);
      r.p(e), this.T(a), this._$AH = r;
    }
  }
  _$AC(t) {
    let e = ri.get(t.strings);
    return e === void 0 && ri.set(t.strings, e = new dn(t)), e;
  }
  k(t) {
    $s(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let n, s = 0;
    for (const o of t) s === e.length ? e.push(n = new He(this.O(ln()), this.O(ln()), this, this.options)) : n = e[s], n._$AI(o), s++;
    s < e.length && (this._$AR(n && n._$AB.nextSibling, s), e.length = s);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var n;
    for ((n = this._$AP) == null ? void 0 : n.call(this, !1, !0, e); t !== this._$AB; ) {
      const s = ti(t).nextSibling;
      ti(t).remove(), t = s;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
let Ln = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, n, s, o) {
    this.type = 1, this._$AH = R, this._$AN = void 0, this.element = t, this.name = e, this._$AM = s, this.options = o, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(new String()), this.strings = n) : this._$AH = R;
  }
  _$AI(t, e = this, n, s) {
    const o = this.strings;
    let r = !1;
    if (o === void 0) t = De(this, t, e, 0), r = !cn(t) || t !== this._$AH && t !== Ft, r && (this._$AH = t);
    else {
      const a = t;
      let l, c;
      for (t = o[0], l = 0; l < o.length - 1; l++) c = De(this, a[n + l], e, l), c === Ft && (c = this._$AH[l]), r || (r = !cn(c) || c !== this._$AH[l]), c === R ? t = R : t !== R && (t += (c ?? "") + o[l + 1]), this._$AH[l] = c;
    }
    r && !s && this.j(t);
  }
  j(t) {
    t === R ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
class Yr extends Ln {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === R ? void 0 : t;
  }
}
let Qr = class extends Ln {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== R);
  }
};
class ta extends Ln {
  constructor(t, e, n, s, o) {
    super(t, e, n, s, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = De(this, t, e, 0) ?? R) === Ft) return;
    const n = this._$AH, s = t === R && n !== R || t.capture !== n.capture || t.once !== n.once || t.passive !== n.passive, o = t !== R && (n === R || s);
    s && this.element.removeEventListener(this.name, this, n), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class ea {
  constructor(t, e, n) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = n;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    De(this, t);
  }
}
const na = { I: He }, Xn = sn.litHtmlPolyfillSupport;
Xn == null || Xn(dn, He), (sn.litHtmlVersions ?? (sn.litHtmlVersions = [])).push("3.3.3");
const sa = (i, t, e) => {
  const n = (e == null ? void 0 : e.renderBefore) ?? t;
  let s = n._$litPart$;
  if (s === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    n._$litPart$ = s = new He(t.insertBefore(ln(), o), o, void 0, e ?? {});
  }
  return s._$AI(i), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ye = globalThis;
let St = class extends _e {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = sa(e, this.renderRoot, this.renderOptions);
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
    return Ft;
  }
};
var fo;
St._$litElement$ = !0, St.finalized = !0, (fo = ye.litElementHydrateSupport) == null || fo.call(ye, { LitElement: St });
const Jn = ye.litElementPolyfillSupport;
Jn == null || Jn({ LitElement: St });
(ye.litElementVersions ?? (ye.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ia = { attribute: !0, type: String, converter: On, reflect: !1, hasChanged: xs }, oa = (i = ia, t, e) => {
  const { kind: n, metadata: s } = e;
  let o = globalThis.litPropertyMetadata.get(s);
  if (o === void 0 && globalThis.litPropertyMetadata.set(s, o = /* @__PURE__ */ new Map()), n === "setter" && ((i = Object.create(i)).wrapped = !0), o.set(e.name, i), n === "accessor") {
    const { name: r } = e;
    return { set(a) {
      const l = t.get.call(this);
      t.set.call(this, a), this.requestUpdate(r, l, i, !0, a);
    }, init(a) {
      return a !== void 0 && this.C(r, void 0, i, a), a;
    } };
  }
  if (n === "setter") {
    const { name: r } = e;
    return function(a) {
      const l = this[r];
      t.call(this, a), this.requestUpdate(r, l, i, !0, a);
    };
  }
  throw Error("Unsupported decorator location: " + n);
};
function L(i) {
  return (t, e) => typeof e == "object" ? oa(i, t, e) : ((n, s, o) => {
    const r = s.hasOwnProperty(o);
    return s.constructor.createProperty(o, n), r ? Object.getOwnPropertyDescriptor(s, o) : void 0;
  })(i, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function T(i) {
  return L({ ...i, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ra = (i, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(i, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function aa(i, t) {
  return (e, n, s) => {
    const o = (r) => {
      var a;
      return ((a = r.renderRoot) == null ? void 0 : a.querySelector(i)) ?? null;
    };
    return ra(e, n, { get() {
      return o(this);
    } });
  };
}
class on extends Error {
  constructor(t, e, n = [], s) {
    super(e), this.code = t, this.errors = n, this.impact = s;
  }
}
class la {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const n = e;
      throw new on(n.code ?? "unknown", n.message ?? String(e), n.errors ?? [], n.impact);
    }
  }
  catalog() {
    return this.ws({ type: "yaac/blocks/catalog" });
  }
  codePolicy() {
    return this.ws({ type: "yaac/code/policy" });
  }
  codeCheck(t) {
    return this.ws({ type: "yaac/code/check", params: t });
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
  saveType(t, e, n = !1) {
    return this.ws({ type: "yaac/types/save", block_type: t, rev: e, force: n });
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
    if (!this.hass.connection) throw new on("unsupported", "no websocket connection");
    try {
      const n = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(n()).catch(() => {
      });
    } catch (n) {
      const s = n;
      throw new on(s.code ?? "unknown", s.message ?? String(n));
    }
  }
  force(t, e, n, s) {
    return this.ws({ type: "yaac/force", plan_id: t, block_id: e, port: n, value: s });
  }
  tune(t, e, n, s) {
    return this.ws({ type: "yaac/tune", plan_id: t, block_id: e, rev: s, ...n });
  }
  hand(t, e, n, s) {
    return this.ws({ type: "yaac/hand", plan_id: t, block_id: e, port: n, ...s });
  }
  replay(t) {
    return this.ws({ type: "yaac/replay", ...t });
  }
  subscribeSim(t, e) {
    return this.subscribe(e, { type: "yaac/sim/subscribe", ...t });
  }
  simControl(t, e) {
    return this.ws({ type: "yaac/sim/control", session: t, ...e });
  }
  simSet(t, e) {
    return this.ws({ type: "yaac/sim/set", session: t, ...e });
  }
}
const ca = { id: "1", name: "Sheet 1" }, Ut = "General", da = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], ko = (i) => da.includes(i), wo = (i) => i.startsWith("REF_OUT_"), ha = (i) => ko(i) && /_(TEXT|DATA)$/.test(i);
function Zt(i) {
  var t;
  return (t = i.sheets) != null && t.length ? i.sheets : [ca];
}
function Dt(i, t) {
  const e = Zt(i);
  return t.sheet && e.some((n) => n.id === t.sheet) ? t.sheet : e[0].id;
}
function pa(i) {
  const t = new Set(Zt(i).map((n) => n.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function ua(i, t, e) {
  const n = new Map(i.blocks.map((s) => [s.id, t.has(s.id) ? e : Dt(i, s)]));
  return i.wires.filter((s) => n.get(s.from[0]) !== n.get(s.to[0]));
}
function fa(i) {
  var n;
  const t = /* @__PURE__ */ new Map();
  for (const s of i) {
    const o = ((n = s.group) == null ? void 0 : n.trim()) || Ut;
    (t.get(o) ?? t.set(o, []).get(o)).push(s);
  }
  const e = (s) => (s.name || s.id).toLocaleLowerCase();
  return [...t.entries()].sort(([s], [o]) => s === Ut ? -1 : o === Ut ? 1 : s.localeCompare(o)).map(([s, o]) => ({ group: s, plans: o.sort((r, a) => e(r).localeCompare(e(a))) }));
}
class Ge {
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
class ai {
  constructor(t, e) {
    this.ids = t, this.sheet = e, this.label = d("Move to other sheet"), this.prev = /* @__PURE__ */ new Map();
  }
  do(t) {
    for (const e of this.ids) {
      const n = t.block(e);
      n && (this.prev.set(e, n.sheet), n.sheet = this.sheet);
    }
  }
  undo(t) {
    for (const [e, n] of this.prev) {
      const s = t.block(e);
      s && (n === void 0 ? delete s.sheet : s.sheet = n);
    }
  }
}
function ma(i) {
  const t = Zt(i);
  return i.blocks.filter((e) => ko(e.type)).map((e) => {
    var s;
    const n = Dt(i, e);
    return {
      name: String(e.params.name ?? ""),
      dir: wo(e.type) ? "out" : "in",
      type: e.type.slice(e.type.lastIndexOf("_") + 1),
      plan_id: i.id,
      plan_name: i.name || i.id,
      group: i.group ?? "",
      sheet: n,
      sheet_name: ((s = t.find((o) => o.id === n)) == null ? void 0 : s.name) ?? "",
      block_id: e.id
    };
  });
}
function So(i, t) {
  return [...i.filter((e) => e.plan_id !== t.id), ...ma(t)];
}
function Mo(i, t) {
  const e = /* @__PURE__ */ new Map(), n = (s) => s.plan_id === t.id ? s.sheet_name || s.sheet : `${s.plan_name} / ${s.sheet_name || s.sheet}`;
  for (const s of i) {
    if (s.plan_id !== t.id) continue;
    const o = i.filter((l) => l.name === s.name && l.dir !== s.dir && s.name), r = s.dir === "out" ? "→" : "←";
    let a;
    s.name ? o.length ? o.length === 1 ? a = `${r} ${n(o[0])}` : s.dir === "in" ? a = d("← {n} senders", { n: o.length }) : a = d("{arrow} {n} targets", { arrow: r, n: o.length }) : a = s.dir === "out" ? d("→ (unused)") : d("← no source!") : a = d("no name"), e.set(s.block_id, { label: a, targets: o, ok: !!o.length || s.dir === "out" });
  }
  return e;
}
function ya(i, t, e, n) {
  const s = t.blocks.find((o) => o.id === e);
  return !s || !wo(s.type) || ha(s.type) || !n ? [] : So(i, t).filter((o) => o.dir === "in" && o.name === n);
}
class ga {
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
      const n = t.block(e.block_id);
      n && (this.before.set(n.id, n.params.name), n.params = { ...n.params, name: e.to });
    }
  }
  undo(t) {
    t.pendingRefRenames = t.pendingRefRenames.filter((e) => !this.renames.includes(e));
    for (const [e, n] of this.before) {
      const s = t.block(e);
      if (!s) continue;
      const o = { ...s.params };
      n === void 0 ? delete o.name : o.name = n, s.params = o;
    }
  }
}
function va(i, t) {
  let e = 0;
  for (const n of t) {
    const s = i.blocks.find((o) => o.id === n.block_id && o.params.name === n.from);
    s && (s.params = { ...s.params, name: n.to }, e++);
  }
  return e;
}
function ba(i) {
  const t = i.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...i.map((e) => e.name)])].filter(Boolean).sort((e, n) => e.localeCompare(n));
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const xa = { CHILD: 2 }, Eo = (i) => (...t) => ({ _$litDirective$: i, values: t });
let Ao = class {
  constructor(t) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t, e, n) {
    this._$Ct = t, this._$AM = e, this._$Ci = n;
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
const $a = {}, Se = Eo(class extends Ao {
  constructor() {
    super(...arguments), this.ot = $a;
  }
  render(i, t) {
    return t();
  }
  update(i, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((n, s) => n === this.ot[s])) return Ft;
    } else if (this.ot === t) return Ft;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: ka } = na, li = (i) => i, ci = () => document.createComment(""), Xe = (i, t, e) => {
  var o;
  const n = i._$AA.parentNode, s = t === void 0 ? i._$AB : t._$AA;
  if (e === void 0) {
    const r = n.insertBefore(ci(), s), a = n.insertBefore(ci(), s);
    e = new ka(r, a, i, i.options);
  } else {
    const r = e._$AB.nextSibling, a = e._$AM, l = a !== i;
    if (l) {
      let c;
      (o = e._$AQ) == null || o.call(e, i), e._$AM = i, e._$AP !== void 0 && (c = i._$AU) !== a._$AU && e._$AP(c);
    }
    if (r !== s || l) {
      let c = e._$AA;
      for (; c !== r; ) {
        const h = li(c).nextSibling;
        li(n).insertBefore(c, s), c = h;
      }
    }
  }
  return e;
}, ce = (i, t, e = i) => (i._$AI(t, e), i), wa = {}, Sa = (i, t = wa) => i._$AH = t, Ma = (i) => i._$AH, Zn = (i) => {
  i._$AR(), i._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const di = (i, t, e) => {
  const n = /* @__PURE__ */ new Map();
  for (let s = t; s <= e; s++) n.set(i[s], s);
  return n;
}, Yn = Eo(class extends Ao {
  constructor(i) {
    if (super(i), i.type !== xa.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(i, t, e) {
    let n;
    e === void 0 ? e = t : t !== void 0 && (n = t);
    const s = [], o = [];
    let r = 0;
    for (const a of i) s[r] = n ? n(a, r) : r, o[r] = e(a, r), r++;
    return { values: o, keys: s };
  }
  render(i, t, e) {
    return this.dt(i, t, e).values;
  }
  update(i, [t, e, n]) {
    const s = Ma(i), { values: o, keys: r } = this.dt(t, e, n);
    if (!Array.isArray(s)) return this.ut = r, o;
    const a = this.ut ?? (this.ut = []), l = [];
    let c, h, p = 0, u = s.length - 1, m = 0, v = o.length - 1;
    for (; p <= u && m <= v; ) if (s[p] === null) p++;
    else if (s[u] === null) u--;
    else if (a[p] === r[m]) l[m] = ce(s[p], o[m]), p++, m++;
    else if (a[u] === r[v]) l[v] = ce(s[u], o[v]), u--, v--;
    else if (a[p] === r[v]) l[v] = ce(s[p], o[v]), Xe(i, l[v + 1], s[p]), p++, v--;
    else if (a[u] === r[m]) l[m] = ce(s[u], o[m]), Xe(i, s[p], s[u]), u--, m++;
    else if (c === void 0 && (c = di(r, m, v), h = di(a, p, u)), c.has(a[p])) if (c.has(a[u])) {
      const f = h.get(r[m]), g = f !== void 0 ? s[f] : null;
      if (g === null) {
        const y = Xe(i, s[p]);
        ce(y, o[m]), l[m] = y;
      } else l[m] = ce(g, o[m]), Xe(i, s[p], g), s[f] = null;
      m++;
    } else Zn(s[u]), u--;
    else Zn(s[p]), p++;
    for (; m <= v; ) {
      const f = Xe(i, l[v + 1]);
      ce(f, o[m]), l[m++] = f;
    }
    for (; p <= u; ) {
      const f = s[p++];
      f !== null && Zn(f);
    }
    return this.ut = r, Sa(i, l), Ft;
  }
}), ge = 24, Be = 16, Ea = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", Aa = {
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
function Rn(i) {
  return Aa[i];
}
const ve = "n_inputs";
function _o(i, t = "") {
  return { id: i, name: t, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const W = 10, O = 2 * W, At = 20, yt = 20, ds = 80;
function tt(i, t = W) {
  return Math.round(i / t) * t;
}
function Tn(i, t = {}) {
  const e = i.variadic;
  if (!e) return Object.keys(i.inputs).length;
  const n = t[ve];
  return typeof n == "number" && Number.isInteger(n) ? Math.min(Math.max(n, e.min), e.max) : e.min;
}
function zt(i, t = {}) {
  return i ? i.variadic ? Object.fromEntries(Object.entries(i.inputs).slice(0, Tn(i, t))) : i.inputs : {};
}
function Pt(i, t) {
  var e;
  return ((e = i == null ? void 0 : i.labels) == null ? void 0 : e[t]) ?? t;
}
const Oo = 14, ee = "NOTE", et = "FRAME", Co = 36;
function hn(i) {
  const t = (e, n) => typeof e == "number" ? e : n;
  return {
    w: tt(Math.min(4e3, Math.max(80, t(i.width, 400))), W),
    h: tt(Math.min(4e3, Math.max(60, t(i.height, 240))), W)
  };
}
const To = 10, _a = 14, Oa = 6.4;
function Ca(i) {
  const t = typeof i.width == "number" ? i.width : 200;
  return tt(Math.min(800, Math.max(80, t)), W);
}
function Po(i, t) {
  return No(i, Math.max(4, Math.floor((t - 2 * To) / Oa)));
}
function No(i, t) {
  const e = [];
  for (const n of (i ?? "").split(/\r?\n/)) {
    let s = "";
    for (const o of n.split(/\s+/).filter(Boolean)) {
      let r = o;
      for (; r.length > t; )
        s && e.push(s), e.push(r.slice(0, t)), r = r.slice(t), s = "";
      s ? s.length + 1 + r.length <= t ? s += ` ${r}` : (e.push(s), s = r) : s = r;
    }
    e.push(s);
  }
  return e;
}
function zo(i, t) {
  const e = Ca(i), n = t ? Po(t, e).length : 1;
  return { w: e, h: tt(n * _a + 2 * To, W) };
}
function kt(i, t = {}, e) {
  if (!i) return { w: ds, h: At + yt };
  if (i.box) return { w: i.box.w, h: i.box.h };
  if (i.type === ee) return zo(t, e);
  if (i.type === et) return hn(t);
  if (i.category === "ref") return { w: 6 * W, h: 2 * yt };
  const n = zt(i, t), s = Math.max(Object.keys(n).length, Object.keys(i.outputs).length, 1), o = (h) => Pt(i, h).length, r = Math.max(0, ...Object.keys(n).map(o)) + Math.max(0, ...Object.keys(i.outputs).map(o)), a = Rn(i.type) ? ge + 8 : 0, l = i.labels ? i.symbol.length * 7 + 24 : 0;
  return { w: Math.max(ds, tt(Math.max(r * 7 + 30 + a, l), W * 2)), h: At + s * yt + (i.variadic ? Oo : 0) };
}
function Bo(i) {
  const { w: t, h: e } = kt(i), n = (a) => a.length ? Math.max(...a.map((l) => l.length)) * 6.2 + 8 : 0, s = n(Object.keys(i.inputs).map((a) => Pt(i, a))), o = t - n(Object.keys(i.outputs).map((a) => Pt(i, a))), r = Math.max(1, Math.min(1.6, (o - s - 8) / ge, (e - At - 8) / Be));
  return { x: (s + o) / 2, y: (At + e) / 2, scale: r };
}
const ne = /^AREA_IN_/, se = /^AREA_OUT_/;
function Lo(i) {
  if (ne.test(i.type) || se.test(i.type)) return String(i.params.name ?? "");
  const t = i.params.entity_id || (i.type === "OUT_DATA" ? i.params.service : "");
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = i.params.value;
  if (e !== null && typeof e == "object") {
    const n = JSON.stringify(e);
    return n.length > 26 ? `${n.slice(0, 25)}…` : n;
  }
  return e == null ? "" : String(e);
}
const hi = 34, Qn = 6;
function Ro(i) {
  if (!i) return [];
  const t = No(i, hi);
  if (t.length <= Qn) return t;
  const e = t[Qn - 1].slice(0, hi - 2);
  return [...t.slice(0, Qn - 1), `${e} …`];
}
function Io(i, t) {
  const e = Lo(i), n = Ro(i.comment), s = Math.max(e.length, ...n.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (s - t) / 2), h: (e ? 13 : 0) + n.length * 11 + 8 };
}
function Vt(i, t) {
  const { w: e, h: n } = kt(t, i.params, i.comment);
  return { x: i.x, y: i.y, w: e, h: n };
}
function ht(i, t) {
  if (!t) return [];
  const { w: e } = kt(t, i.params);
  if (t.box) return t.box.ports.map((s) => ({ ...s, x: i.x + s.x, y: i.y + s.y }));
  const n = [];
  if (t.category === "ref") {
    const s = i.y + yt;
    for (const o of Object.keys(t.inputs)) n.push({ name: o, x: i.x, y: s, dir: "in" });
    for (const o of Object.keys(t.outputs)) n.push({ name: o, x: i.x + e, y: s, dir: "out" });
    return n;
  }
  return Object.keys(zt(t, i.params)).forEach(
    (s, o) => n.push({ name: s, x: i.x, y: i.y + At + o * yt + yt / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (s, o) => n.push({ name: s, x: i.x + e, y: i.y + At + o * yt + yt / 2, dir: "out" })
  ), n;
}
function Do(i, t, e = 15) {
  if (t.x >= i.x + 2 * e) {
    const s = tt((i.x + t.x) / 2);
    return [i, { x: s, y: i.y }, { x: s, y: t.y }, t];
  }
  const n = Math.round((i.y + t.y) / 2);
  return [i, { x: i.x + e, y: i.y }, { x: i.x + e, y: n }, { x: t.x - e, y: n }, { x: t.x - e, y: t.y }, t];
}
function Me(i, t) {
  const e = Math.round(t.c);
  (i.get(e) ?? i.set(e, []).get(e)).push(t);
}
const Pn = Math.ceil(W / 2) - 1;
function jo(i, t, e, n, s) {
  const o = Math.round(t);
  for (let r = -Pn; r <= Pn; r++) {
    const a = i.get(o + r);
    if (a) {
      for (const l of a) if (l.net !== s && l.lo < n - 0.5 && e < l.hi - 0.5) return !0;
    }
  }
  return !1;
}
function Ee(i, t, e, n, s) {
  const o = Math.round(t);
  let r = 0;
  for (let a = -Pn; a <= Pn; a++) {
    const l = i.get(o + a);
    if (l)
      for (const c of l) {
        const h = Math.min(n, c.hi) - Math.max(e, c.lo);
        c.net !== s && h > 0.5 && (r += Ba + h);
      }
  }
  return r;
}
function ts(i, t, e, n, s) {
  return jo(i, t, Math.min(e, n), Math.max(e, n), s) ? Fo : 0;
}
const Ho = 300, pi = 120, Ta = 60;
function Uo(i, t) {
  if (i.type === et) return [];
  const { w: e, h: n } = kt(t, i.params, i.comment), [s, o] = fn(i, t), r = [{ x: i.x, y: i.y, w: e, h: n, hit: Ho }];
  return s && r.push({ ...s, hit: pi }), o && r.push({ ...o, hit: pi / 2 }), r;
}
const Pa = W;
function fn(i, t) {
  if (i.type === et || i.type === ee) return [void 0, void 0];
  const { w: e, h: n } = kt(t, i.params, i.comment), s = Io(i, e), o = Pa;
  return [s.h > 8 ? { x: i.x - s.ext - o, y: i.y + n, w: e + 2 * s.ext + 2 * o, h: s.h - 8 + o } : void 0, { x: i.x - o, y: i.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const Mt = 100;
class Na {
  constructor(t) {
    this.cells = /* @__PURE__ */ new Map();
    const e = t.filter((n) => n.hit === Ho).map((n) => ({ x: n.x - O, y: n.y - O, w: n.w + 2 * O, h: n.h + 2 * O, hit: Ta }));
    this.halos = new Set(e), this.list = [...t, ...e];
    for (const n of this.list)
      for (let s = Math.floor(n.x / Mt); s <= Math.floor((n.x + n.w) / Mt); s++)
        for (let o = Math.floor(n.y / Mt); o <= Math.floor((n.y + n.h) / Mt); o++) {
          const r = s * 100003 + o;
          (this.cells.get(r) ?? this.cells.set(r, []).get(r)).push(n);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, n) {
    if (!this.list.length) return 0;
    const [s, o] = e < n ? [e, n] : [n, e], r = Math.floor(t / Mt), a = Math.floor(s / Mt);
    let l = 0;
    for (let c = a; c <= Math.floor(o / Mt); c++)
      for (const h of this.cells.get(c * 100003 + r) ?? [])
        Math.max(Math.floor(h.x / Mt), a) === c && h.y + 0.5 < t && t < h.y + h.h - 0.5 && h.x + 0.5 < o && s < h.x + h.w - 0.5 && (!this.halos.has(h) || Math.min(o, h.x + h.w) - Math.max(s, h.x) > O + 0.5) && (l += h.hit);
    return l;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, n) {
    if (!this.list.length) return 0;
    const [s, o] = e < n ? [e, n] : [n, e], r = Math.floor(t / Mt), a = Math.floor(s / Mt);
    let l = 0;
    for (let c = a; c <= Math.floor(o / Mt); c++)
      for (const h of this.cells.get(r * 100003 + c) ?? [])
        Math.max(Math.floor(h.y / Mt), a) === c && h.x + 0.5 < t && t < h.x + h.w - 0.5 && h.y + 0.5 < o && s < h.y + h.h - 0.5 && (!this.halos.has(h) || Math.min(o, h.y + h.h) - Math.max(s, h.y) > O + 0.5) && (l += h.hit);
    return l;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, n, s) {
    const o = /* @__PURE__ */ new Set(), [r, a] = [Math.min(n, s) - 200, Math.max(n, s) + 200];
    for (const l of this.list)
      !this.halos.has(l) && l.x < e && t < l.x + l.w && l.y < a && r < l.y + l.h && (o.add(Math.floor(l.y / O) * O - O), o.add(Math.ceil((l.y + l.h) / O) * O + O));
    return [...o].sort((l, c) => Math.abs(l - (n + s) / 2) - Math.abs(c - (n + s) / 2)).slice(0, 12);
  }
}
const za = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((i) => i * O), Fo = 1e3, ui = [...za, ...[1, -1, 3, -3, 5, -5, 7, -7].map((i) => i * W)], Ba = 100, La = 30, Ra = 50, Ia = 25, fi = 80, It = (i) => Math.abs(i % O) > 0.5 ? 1 : 0;
function es(i, t, e) {
  const n = [];
  for (let s = Math.ceil(i / W) * W; s <= t; s += W) n.push(s);
  return n.sort((s, o) => It(s) - It(o) || Math.abs(s - e) - Math.abs(o - e) || o - s);
}
function Da(i, t, e = 15) {
  return t.x >= i.x + 2 * e;
}
function Vo(i, t = 15, e = []) {
  const n = new Na(e), s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), r = new Array(i.length), a = /* @__PURE__ */ new Map();
  i.forEach((w, _) => {
    Da(w.a, w.b, t) && (a.get(w.net) ?? a.set(w.net, []).get(w.net)).push(_);
  });
  const l = /* @__PURE__ */ new Map(), c = Fe + Ue - 1, h = (w, _, E) => w > _ + 1 && w < E - 1, p = (w, _) => {
    let E = 0;
    for (let C = 1; C < _.length - 1; C++) {
      const j = _[C];
      for (const V of [_[C - 1], _[C + 1]]) {
        if (V.y !== j.y || V.x === j.x) continue;
        const nt = Math.sign(V.x - j.x);
        for (let X = 1; X <= c; X++)
          for (const ot of s.get(Math.round(j.x) + nt * X) ?? []) ot.net !== w && h(j.y, ot.lo, ot.hi) && E++;
      }
    }
    for (let C = 0; C < _.length - 1; C++) {
      const [j, V] = [_[C], _[C + 1]];
      if (j.x !== V.x) continue;
      const [nt, X] = [Math.min(j.y, V.y), Math.max(j.y, V.y)];
      for (let ot = -c; ot <= c; ot++)
        for (const Y of l.get(Math.round(j.x) + ot) ?? [])
          Y.net !== w && Y.s === Math.sign(j.x - Y.x) && h(Y.y, nt, X) && E++;
    }
    return E * Ia;
  }, u = (w, _) => {
    let E = 0;
    for (let C = 0; C < _.length - 1; C++) {
      const [j, V] = [_[C], _[C + 1]], nt = j.y === V.y, [X, ot, Y] = nt ? [j.y, Math.min(j.x, V.x), Math.max(j.x, V.x)] : [j.x, Math.min(j.y, V.y), Math.max(j.y, V.y)];
      for (const [vt, pt] of nt ? s : o)
        if (h(vt, ot, Y))
          for (const rt of pt) rt.net !== w && h(X, rt.lo, rt.hi) && E++;
    }
    return E;
  }, m = (w, _) => {
    for (let E = 1; E < w.length - 1; E++) {
      const C = w[E];
      for (const j of [w[E - 1], w[E + 1]])
        if (j.y === C.y && j.x !== C.x) {
          const V = Math.round(C.x);
          (l.get(V) ?? l.set(V, []).get(V)).push({ x: C.x, y: C.y, s: Math.sign(j.x - C.x), net: _ });
        }
    }
    for (let E = 0; E < w.length - 1; E++) {
      const [C, j] = [w[E], w[E + 1]];
      C.x === j.x ? Me(s, { c: C.x, lo: Math.min(C.y, j.y), hi: Math.max(C.y, j.y), net: _ }) : Me(o, { c: C.y, lo: Math.min(C.x, j.x), hi: Math.max(C.x, j.x), net: _ });
    }
  };
  for (const w of i)
    Me(o, { c: w.a.y, lo: w.a.x, hi: w.a.x + t / 2, net: w.net }), Me(o, { c: w.b.y, lo: w.b.x - t / 2, hi: w.b.x, net: w.net });
  const v = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Set();
  for (const [w, _] of a) {
    const E = i[_[0]].a;
    Me(v, { c: E.y, lo: E.x, hi: Math.min(..._.map((C) => i[C].b.x)), net: w });
    for (const C of _) Me(v, { c: i[C].b.y, lo: E.x, hi: i[C].b.x, net: w });
  }
  const g = (w, _, E, C) => {
    const [j, V] = E < C ? [E, C] : [C, E];
    let nt = 0;
    for (const X of v.get(Math.round(_)) ?? []) X.net !== w && !f.has(X.net) && X.lo < V - 0.5 && j < X.hi - 0.5 && nt++;
    return nt * Ra;
  }, y = (w) => Math.min(...w.map((_) => i[_].b.x)) - i[w[0]].a.x, x = [...a].sort(([, w], [, _]) => y(w) - y(_)), $ = (w, _, E, C) => ts(s, _, E, C, w) + n.v(_, E, C), k = (w, _, E, C) => Ee(o, _, Math.min(E, C), Math.max(E, C), w) + n.h(_, E, C) + g(w, _, E, C), M = (w, _, E, C, j, V, nt) => {
    const X = C.map((Y) => k(E, w.y, w.x, Y)), ot = j.map((Y) => k(E, _.y, Y, _.x));
    for (const Y of V) {
      const vt = C.map((rt, ut) => La + X[ut] + $(E, rt, w.y, Y)), pt = j.map((rt, ut) => ot[ut] + $(E, rt, Y, _.y));
      C.forEach(
        (rt, ut) => j.forEach((dt, it) => {
          if (dt <= rt || vt[ut] + pt[it] >= nt.cost) return;
          let S = vt[ut] + pt[it] + k(E, Y, rt, dt) + fi * (It(Y) + It(rt) + It(dt));
          if (S >= nt.cost) return;
          const N = [w, { x: rt, y: w.y }, { x: rt, y: Y }, { x: dt, y: Y }, { x: dt, y: _.y }, _];
          S += p(E, N), S < nt.cost && (nt = { cost: S, pts: N });
        })
      );
    }
    return nt;
  }, P = (w) => {
    const _ = (E) => w.slice().sort((C, j) => It(C) - It(j) || E * (C - j)).slice(0, 6);
    return [_(1), _(-1)];
  }, q = (w, _) => {
    const E = Math.round((w.y + _.y) / 2 / O) * O;
    return [...ui.map((C) => E + C), ...n.around(w.x, _.x, w.y, _.y)];
  };
  for (const [w, _] of x) {
    f.add(w);
    const E = i[_[0]].a, C = E.x + t / 2, j = _.filter((A) => i[A].y !== void 0 || i[A].xa !== void 0 || i[A].xb !== void 0);
    for (const A of j) {
      const { b: z, y: D, xa: Q, xb: at } = i[A], [lt, bt] = P(es(C + 0.5, z.x - t / 2 - 0.5, E.x)), I = Q !== void 0 ? [Math.max(Q, C)] : lt, G = at !== void 0 ? [Math.min(at, z.x - t / 2)] : bt, xt = tt((E.x + z.x) / 2), Ot = { cost: 1 / 0, pts: [E, { x: xt, y: E.y }, { x: xt, y: z.y }, z] };
      r[A] = fe(M(E, z, w, I, G, D !== void 0 ? [D] : q(E, z), Ot).pts), m(r[A], w);
    }
    const V = _.filter((A) => !j.includes(A));
    if (!V.length) continue;
    const nt = Math.min(...V.map((A) => i[A].b.x)), X = V.map((A) => i[A].b.y), ot = Math.min(E.y, ...X), Y = Math.max(E.y, ...X), vt = nt - t / 2, pt = V.map((A) => i[A].x).find((A) => A !== void 0), rt = (A) => V.map((z) => {
      const D = (at) => Math.floor((i[z].b.x - t / 2) / at) * at, Q = A <= i[z].b.x - t / 2 ? A : Math.max(C, D(O) >= C ? D(O) : D(W));
      return fe([E, { x: Q, y: E.y }, { x: Q, y: i[z].b.y }, i[z].b]);
    }), ut = (A) => {
      rt(A).forEach((z, D) => {
        r[V[D]] = z, m(z, w);
      });
    };
    if (pt !== void 0) {
      ut(Math.max(pt, C));
      continue;
    }
    const dt = tt((E.x + nt) / 2), it = (A) => (jo(s, A, ot, Y, w) ? Fo : 0) + Ee(o, E.y, E.x, A, w) + n.h(E.y, E.x, A) + n.v(A, ot, Y) + V.reduce((z, D) => z + Ee(o, i[D].b.y, A, i[D].b.x, w) + n.h(i[D].b.y, A, i[D].b.x), 0), S = es(C + 0.5, vt - 0.5, dt).filter((A) => it(A) === 0), N = S.filter((A) => rt(A).every((z) => p(w, z) === 0)).slice(0, 8), F = (A) => rt(A).reduce((z, D) => z + 1e3 * u(w, D), 0) + V.reduce((z, D) => z + g(w, i[D].b.y, A, i[D].b.x), 0) + g(w, E.y, E.x, A), H = N.length ? N.reduce((A, z) => F(z) < F(A) ? z : A) : S[0];
    if (H !== void 0) {
      ut(H);
      continue;
    }
    for (const A of V) {
      const z = i[A].b, D = tt((E.x + z.x) / 2), Q = es(C + 0.5, z.x - t / 2 - 0.5, D);
      let at = { cost: 1 / 0, pts: [E, { x: D, y: E.y }, { x: D, y: z.y }, z] };
      for (const lt of Q) {
        let bt = k(w, E.y, E.x, lt) + $(w, lt, E.y, z.y) + k(w, z.y, lt, z.x);
        const I = [E, { x: lt, y: E.y }, { x: lt, y: z.y }, z];
        if (bt < at.cost && (bt += p(w, I)), bt < at.cost && (at = { cost: bt, pts: I }), bt === 0) break;
      }
      if (at.cost > 0) {
        const [lt, bt] = P(Q);
        at = M(E, z, w, lt, bt, q(E, z), at);
      }
      r[A] = fe(at.pts), m(r[A], w);
    }
  }
  return i.forEach(({ a: w, b: _, net: E, y: C, xa: j, xb: V }, nt) => {
    if (r[nt]) return;
    const X = Do(w, _, t);
    if (X.length === 6) {
      const ot = [0, 1, 2, 3], Y = Math.ceil(X[1].x / O) * O, vt = Math.floor(X[3].x / O) * O;
      X[2].y = Math.round(X[2].y / O) * O;
      const pt = j !== void 0 ? [Math.max(j, w.x + t / 2)] : ot.map((it) => Y + it * O), rt = V !== void 0 ? [Math.min(V, _.x - t / 2)] : ot.map((it) => vt - it * O), ut = C !== void 0 ? [C] : [...ui.map((it) => X[2].y + it), ...n.around(Math.min(w.x, _.x) - t, Math.max(w.x, _.x) + t, w.y, _.y)];
      let dt = { cost: 1 / 0, x1: pt[0], x2: rt[0], y: ut[0] };
      t: for (const it of ut)
        for (const S of pt)
          for (const N of rt) {
            const F = Ee(o, w.y, w.x, S, E) + ts(s, S, w.y, it, E) + Ee(o, it, Math.min(S, N), Math.max(S, N), E) + ts(s, N, it, _.y, E) + Ee(o, _.y, N, _.x, E) + n.h(w.y, w.x, S) + n.v(S, w.y, it) + n.h(it, S, N) + n.v(N, it, _.y) + n.h(_.y, N, _.x) + p(E, [w, { x: S, y: w.y }, { x: S, y: it }, { x: N, y: it }, { x: N, y: _.y }, _]) + fi * It(it);
            if (F < dt.cost && (dt = { cost: F, x1: S, x2: N, y: it }), F === 0) break t;
          }
      X[1] = { x: dt.x1, y: w.y }, X[2] = { x: dt.x1, y: dt.y }, X[3] = { x: dt.x2, y: dt.y }, X[4] = { x: dt.x2, y: _.y };
    }
    r[nt] = fe(X), m(r[nt], E);
  }), { routes: r, junctions: Fa(i.map((w) => w.net), r) };
}
function mi(i, t, e = W / 2) {
  const n = i.flatMap((o, r) => o.slice(1).map((a, l) => ({ net: t[r], p: o[l], q: a }))), s = [];
  for (let o = 0; o < n.length; o++)
    for (let r = o + 1; r < n.length; r++) {
      const [a, l] = [n[o], n[r]];
      if (a.net === l.net) continue;
      const c = a.p.y === a.q.y && l.p.y === l.q.y && Math.abs(a.p.y - l.p.y) < e, h = !c && a.p.x === a.q.x && l.p.x === l.q.x && Math.abs(a.p.x - l.p.x) < e;
      if (!c && !h) continue;
      const p = c ? "x" : "y", u = Math.max(Math.min(a.p[p], a.q[p]), Math.min(l.p[p], l.q[p])), m = Math.min(Math.max(a.p[p], a.q[p]), Math.max(l.p[p], l.q[p]));
      m - u > 0.5 && s.push({ dir: c ? "h" : "v", c: c ? a.p.y : a.p.x, lo: u, hi: m });
    }
  return s;
}
function ja(i, t, e, n, s = W) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((l, c) => {
    const h = `${l}|${e[c][1]}`;
    (o.get(h) ?? o.set(h, []).get(h)).push(c);
  });
  const r = (l, c, h, p, u, m) => (o.get(`${l}|${c}`) ?? []).some((v) => {
    const f = i[v];
    for (let g = 0; g < f.length - 1; g++) {
      const [y, x] = [f[g], f[g + 1]];
      if (h ? y.y !== x.y || Math.abs(y.y - p) > 0.5 : y.x !== x.x || Math.abs(y.x - p) > 0.5) continue;
      const [$, k] = h ? [Math.min(y.x, x.x), Math.max(y.x, x.x)] : [Math.min(y.y, x.y), Math.max(y.y, x.y)];
      if ($ <= u + 0.5 && m - 0.5 <= k) return !0;
    }
    return !1;
  }), a = [];
  for (let l = 0; l < i.length; l++) {
    const c = i[l];
    for (let h = 0; h < c.length - 1; h++) {
      const [p, u] = [c[h], c[h + 1]], m = p.y === u.y;
      for (const { id: v, r: f } of n) {
        if (v === e[l][0] || v === e[l][1]) continue;
        const [g, y, x, $] = [f.x - s, f.x + f.w + s, f.y - s, f.y + f.h + s], [k, M] = m ? [Math.max(Math.min(p.x, u.x), g), Math.min(Math.max(p.x, u.x), y)] : [Math.max(Math.min(p.y, u.y), x), Math.min(Math.max(p.y, u.y), $)];
        (m ? x + 0.5 < p.y && p.y < $ - 0.5 : g + 0.5 < p.x && p.x < y - 0.5) && M - k > s + 0.5 && !r(t[l], v, m, m ? p.y : p.x, k, M) && a.push({ dir: m ? "h" : "v", c: m ? p.y : p.x, r: f, id: v, n: l });
      }
    }
  }
  return a;
}
function Ha(i, t) {
  const e = [];
  return i.forEach((n, s) => {
    for (let o = 0; o < n.length - 1; o++) {
      const [r, a] = [n[o], n[o + 1]], l = r.y === a.y;
      for (const { id: c, r: h } of t)
        (l ? h.y + 0.5 < r.y && r.y < h.y + h.h - 0.5 && Math.max(r.x, a.x) > h.x + 0.5 && Math.min(r.x, a.x) < h.x + h.w - 0.5 : h.x + 0.5 < r.x && r.x < h.x + h.w - 0.5 && Math.max(r.y, a.y) > h.y + 0.5 && Math.min(r.y, a.y) < h.y + h.h - 0.5) && e.push({ dir: l ? "h" : "v", c: l ? r.y : r.x, r: h, id: c, n: s });
    }
  }), e;
}
function Ua(i) {
  const t = [];
  for (const e of i)
    for (let n = 0; n < e.length - 1; n++) {
      const [s, o] = [e[n], e[n + 1]];
      s.y === o.y && s.x !== o.x && It(s.y) ? t.push({ dir: "h", c: s.y }) : s.x === o.x && s.y !== o.y && It(s.x) && t.push({ dir: "v", c: s.x });
    }
  return t;
}
function Fa(i, t) {
  const e = /* @__PURE__ */ new Map();
  i.forEach((s, o) => (e.get(s) ?? e.set(s, []).get(s)).push(t[o]));
  const n = [];
  for (const [s, o] of e) {
    if (o.length < 2) continue;
    const r = [];
    for (const l of o) for (let c = 0; c < l.length - 1; c++) r.push([l[c], l[c + 1]]);
    const a = /* @__PURE__ */ new Set();
    for (const l of o)
      for (const c of l.slice(1, -1)) {
        const h = `${c.x},${c.y}`;
        if (a.has(h)) continue;
        a.add(h);
        const p = /* @__PURE__ */ new Set();
        for (const [u, m] of r)
          if (u.x === m.x && Math.abs(u.x - c.x) < 0.5) {
            const v = Math.min(u.y, m.y), f = Math.max(u.y, m.y);
            c.y >= v - 0.5 && c.y <= f + 0.5 && (v < c.y - 0.5 && p.add("u"), f > c.y + 0.5 && p.add("d"));
          } else if (u.y === m.y && Math.abs(u.y - c.y) < 0.5) {
            const v = Math.min(u.x, m.x), f = Math.max(u.x, m.x);
            c.x >= v - 0.5 && c.x <= f + 0.5 && (v < c.x - 0.5 && p.add("l"), f > c.x + 0.5 && p.add("r"));
          }
        p.size >= 3 && n.push({ x: c.x, y: c.y, net: s });
      }
  }
  return n;
}
function yi(i, t) {
  let e = { d: 1 / 0, q: t[0] };
  for (let n = 0; n < t.length - 1; n++) {
    const [s, o] = [t[n], t[n + 1]], r = {
      x: Math.min(Math.max(i.x, Math.min(s.x, o.x)), Math.max(s.x, o.x)),
      y: Math.min(Math.max(i.y, Math.min(s.y, o.y)), Math.max(s.y, o.y))
    }, a = Math.hypot(i.x - r.x, i.y - r.y);
    a < e.d && (e = { d: a, q: r });
  }
  return e;
}
function fe(i) {
  return i.filter((t, e) => e === 0 || t.x !== i[e - 1].x || t.y !== i[e - 1].y);
}
const Ue = 5, Fe = 6;
function qo(i, t = Ue, e = Fe) {
  const n = [], s = (o) => {
    let r = 0, a = n.length;
    for (; r < a; ) {
      const l = r + a >> 1;
      n[l].x <= o ? r = l + 1 : a = l;
    }
    return r;
  };
  for (const { pts: o, net: r } of i)
    for (let a = 0; a < o.length - 1; a++) {
      const [l, c] = [o[a], o[a + 1]];
      l.x === c.x && n.push({ x: l.x, y1: Math.min(l.y, c.y), y2: Math.max(l.y, c.y), net: r });
    }
  return n.sort((o, r) => o.x - r.x), i.map(({ pts: o, net: r }) => {
    const a = o.slice(0, -1).map(() => []), l = (c) => o[c].y === o[c + 1].y ? Math.sign(o[c + 1].x - o[c].x) : 0;
    for (let c = 0; c < o.length - 1; ) {
      const h = l(c);
      let p = c;
      for (; h && p + 1 < o.length - 1 && l(p + 1) === h; ) p++;
      if (!h) {
        c++;
        continue;
      }
      const [u, m] = [o[c], o[p + 1]], v = (k) => k > 0 && k < o.length - 1 ? qa : e + t, [f, g] = h > 0 ? [c, p + 1] : [p + 1, c], y = Math.min(u.x, m.x) + v(f), x = Math.max(u.x, m.x) - v(g), $ = [];
      for (let k = s(y); k < n.length && n[k].x < x; k++) {
        const M = n[k];
        M.net !== r && u.y > M.y1 + 1 && u.y < M.y2 - 1 && $.push(M.x);
      }
      $.sort((k, M) => h * (k - M));
      for (const [k, M] of $.entries()) {
        if (k > 0 && Math.abs(M - $[k - 1]) <= 2 * t) continue;
        let P = c;
        for (; P < p && h * (M - o[P + 1].x) > 0; ) P++;
        a[P].push(M);
      }
      c = p + 1;
    }
    return a;
  });
}
function Va(i, t, e = Ue, n = Fe) {
  const s = i.map((a, l) => ({ pts: a, net: t[l] })), o = qo(s, e, n), r = [];
  return s.forEach(
    ({ pts: a }, l) => o[l].forEach((c, h) => {
      const [p, u] = [a[h], a[h + 1]];
      for (const m of c)
        h > 0 && a[h - 1].x === p.x && Math.abs(m - p.x) < n + e ? r.push({ corner: p.x, x: m }) : h + 1 < a.length - 1 && a[h + 2].x === u.x && Math.abs(u.x - m) < n + e && r.push({ corner: u.x, x: m });
    })
  ), r;
}
function gi(i, t = Fe, e, n = Ue, s) {
  const o = fe(i);
  if (o.length < 2) return "";
  const r = ks(o, e, t, n);
  let a = `M${o[0].x} ${o[0].y}`;
  const l = (h) => {
    for (const p of r.segs[h] ?? []) a += p.lead + p.arc;
  };
  for (let h = 1; h < o.length - 1; h++) {
    l(h - 1);
    const [p, u, m] = [o[h - 1], o[h], o[h + 1]], v = Math.hypot(u.x - p.x, u.y - p.y), f = Math.hypot(m.x - u.x, m.y - u.y), g = Math.min(t, v / 2, f / 2);
    if (p.x === u.x && u.x === m.x || p.y === u.y && u.y === m.y) continue;
    if (g <= 0 || s != null && s.has(`${u.x},${u.y}`) || r.merged.has(h)) {
      a += `L${u.x} ${u.y}`;
      continue;
    }
    const y = u.x - Math.sign(u.x - p.x) * g, x = u.y - Math.sign(u.y - p.y) * g, $ = u.x + Math.sign(m.x - u.x) * g, k = u.y + Math.sign(m.y - u.y) * g;
    a += `L${y} ${x}Q${u.x} ${u.y} ${$} ${k}`;
  }
  l(o.length - 2);
  const c = o[o.length - 1];
  return `${a}L${c.x} ${c.y}`;
}
const qa = 3;
function ks(i, t, e, n) {
  const s = /* @__PURE__ */ new Set();
  return { segs: i.slice(0, -1).map((r, a) => {
    const l = i[a + 1], c = t == null ? void 0 : t[a];
    if (!(c != null && c.length) || r.y !== l.y) return [];
    const h = Math.sign(l.x - r.x), p = (m) => h > 0 === m ? 1 : 0, u = [];
    return c.forEach((m, v) => {
      const f = v === 0 && a > 0 && i[a - 1].x === r.x && Math.abs(m - r.x) < e + n, g = !f && v === c.length - 1 && a + 1 < i.length - 1 && i[a + 2].x === l.x && Math.abs(l.x - m) < e + n;
      if (f) {
        const y = i[a - 1].y > r.y, x = m + h * n;
        s.add(a);
        const $ = Math.abs(x - r.x) / 2;
        u.push({ x: m, lead: `L${r.x} ${r.y}`, from: r, rx: $, ry: $, sweep: p(y), arc: `A${$} ${$} 0 0 ${p(y)} ${x} ${r.y}` });
      } else if (g) {
        const y = i[a + 2].y < l.y, x = { x: m - h * n, y: r.y };
        s.add(a + 1);
        const $ = Math.abs(l.x - x.x) / 2;
        u.push({ x: m, lead: `L${x.x} ${x.y}`, from: x, rx: $, ry: $, sweep: p(y), arc: `A${$} ${$} 0 0 ${p(y)} ${l.x} ${l.y}` });
      } else {
        const y = { x: m - h * n, y: r.y };
        u.push({ x: m, lead: `L${y.x} ${y.y}`, from: y, rx: n, ry: n, sweep: p(!0), arc: `A${n} ${n} 0 0 ${p(!0)} ${m + h * n} ${r.y}` });
      }
    }), u;
  }), merged: s };
}
function Wa(i, t, e = Ue, n = Fe) {
  if (!(t != null && t.some((o) => o == null ? void 0 : o.length))) return "";
  const s = fe(i);
  return ks(s, t, n, e).segs.flat().map((o) => `M${o.from.x} ${o.from.y}${o.arc}`).join("");
}
function Ka(i, t, e = Ue, n = 50, s = Fe) {
  if (!(t != null && t.some((c) => c == null ? void 0 : c.length))) return "";
  const o = fe(i), r = e * Math.cos(n * Math.PI / 180), a = (c) => +c.toFixed(2);
  let l = "";
  for (const c of ks(o, t, s, e).segs.flat()) {
    const h = c.sweep === 1 ? 1 : -1, p = Math.sign(c.x - c.from.x) || 1, u = c.from.x + p * c.rx, m = p > 0 == h > 0, v = (y) => {
      const x = Math.max(-1, Math.min(1, (y - u) / c.rx));
      return { x: y, y: c.from.y + (m ? -1 : 1) * c.ry * Math.sqrt(1 - x * x) };
    }, f = v(c.x - p * r), g = v(c.x + p * r);
    l += `M${a(f.x)} ${a(f.y)}A${c.rx} ${c.ry} 0 0 ${c.sweep} ${a(g.x)} ${a(g.y)}`;
  }
  return l;
}
function vi(i, t, e, n) {
  return { x: Math.min(i, e), y: Math.min(t, n), w: Math.abs(e - i), h: Math.abs(n - t) };
}
function ws(i, t) {
  return t.x >= i.x && t.y >= i.y && t.x + t.w <= i.x + i.w && t.y + t.h <= i.y + i.h;
}
function Wo(i, t) {
  return i.x < t.x + t.w && t.x < i.x + i.w && i.y < t.y + t.h && t.y < i.y + i.h;
}
function Ko(i, t, e, n, s = 1) {
  const o = Rn(i);
  if (!o) return "";
  const r = t - ge * s / 2, a = e - Be * s / 2;
  return B`<g class="glyph" transform="translate(${r} ${a}) scale(${s})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${n}">
    ${o.axes ? B`<path class="axes" d=${Ea} stroke="currentColor" stroke-width=${0.9 / s} opacity="0.45"></path>` : ""}
    ${o.thin ? B`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / s} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${n} stroke-width=${1.6 / Math.sqrt(s)}></path>
  </g>`;
}
function Ga(i, t = 26) {
  if (!Rn(i)) return "";
  const e = t * Be / ge;
  return B`<svg width=${t} height=${e} viewBox="-1 -1 ${ge + 2} ${Be + 2}" aria-hidden="true">
    ${Ko(i, ge / 2, Be / 2, "currentColor")}</svg>`;
}
let pn = null, un = null, bi = null;
const Xa = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, Ja = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function Za(i) {
  const t = new i.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (e) => e !== null && Xa.test(e),
    construct: (e) => Ja.test(e),
    predicate: (e) => typeof e == "boolean",
    represent: { lowercase: (e) => e ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return i.CORE_SCHEMA.extend({ implicit: [t] });
}
function Ya() {
  return bi ?? (bi = import("./yaac-js-yaml-D_GngZ8w.js").then((i) => Qa(i.default ?? i))), bi;
}
function Qa(i) {
  pn = i, un = i && Za(i);
}
function hs(i) {
  return typeof i == "number" ? Number.isFinite(i) : Array.isArray(i) ? i.every(hs) : i && typeof i == "object" ? Object.values(i).every(hs) : !0;
}
function tl(i) {
  const t = i.trim();
  try {
    return { ok: !0, value: JSON.parse(t) };
  } catch {
    if (!pn || !un) return { ok: !1 };
  }
  try {
    const e = pn.load(t, { schema: un });
    return e !== null && typeof e == "object" && hs(e) ? { ok: !0, value: e } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function xi(i) {
  return pn && un && i && typeof i == "object" && !Array.isArray(i) && Object.keys(i).length ? pn.dump(i, { flowLevel: 1, lineWidth: -1, schema: un }).trimEnd() : JSON.stringify(i);
}
const el = ["BOOL", "REAL", "INT", "TEXT", "DATA"], nl = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function Go(i, t) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(i) && !nl.has(i) && !t.includes(i);
}
function Xo(i, t, e = []) {
  const n = i == null ? void 0 : i.ports, s = n && typeof n == "object" && !Array.isArray(n) ? n[t] : void 0, o = /* @__PURE__ */ new Set(), r = [];
  for (const a of Array.isArray(s) ? s : []) {
    if (!a || typeof a != "object" || Array.isArray(a)) continue;
    const l = a.name, c = a.type ?? "REAL";
    typeof l != "string" || !Go(l, e) || o.has(l) || !el.includes(c) || (o.add(l), r.push({ ...a, type: c }));
  }
  return r;
}
const $i = /* @__PURE__ */ new WeakMap();
function Ss(i, t) {
  var l;
  const e = t && "ports" in t ? t : i.params, n = e == null ? void 0 : e.ports, s = n && typeof n == "object" ? $i.get(n) : void 0;
  if (s && s.base === i) return s.entry;
  const o = ((l = i.code) == null ? void 0 : l.reserved) ?? [], r = (c) => Object.fromEntries(Xo(e, c, o).map((h) => [h.name, h.type])), a = { ...i, inputs: r("in"), outputs: r("out") };
  return n && typeof n == "object" && $i.set(n, { base: i, entry: a }), a;
}
function U(i, t) {
  if (!t) return;
  const e = i.get(t.type);
  return e != null && e.code ? Ss(e, t.params) : e;
}
function sl(i, t) {
  const e = (n) => Xo(i, n, t).map((s) => ({ ...s, from: s.name }));
  return { in: e("in"), out: e("out") };
}
function il(i, t) {
  const e = new Set([...i.in, ...i.out].map((s) => s.name)), n = t === "in" ? "x" : "y";
  if (!e.has(n)) return n;
  for (let s = 2; ; s++) if (!e.has(`${n}${s}`)) return `${n}${s}`;
}
function ol(i, t, e) {
  return i[t].length >= e ? i : { ...i, [t]: [...i[t], { name: il(i, t), type: "REAL" }] };
}
function rl(i, t, e) {
  return { ...i, [t]: i[t].filter((n, s) => s !== e) };
}
function ki(i, t, e, n) {
  const s = [...i[t]], o = e + n;
  return o < 0 || o >= s.length ? i : ([s[e], s[o]] = [s[o], s[e]], { ...i, [t]: s });
}
function al(i, t, e, n) {
  return { ...i, [t]: i[t].map((s, o) => o === e ? { ...s, ...n } : s) };
}
function ns(i, t) {
  const e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const s of [...i.in, ...i.out]) n.set(s.name, (n.get(s.name) ?? 0) + 1);
  for (const s of ["in", "out"])
    i[s].forEach((o, r) => {
      const a = `${s}:${r}`;
      Go(o.name, t) ? (n.get(o.name) ?? 0) > 1 ? e.set(a, "twice") : s === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !ll(o.type, o.default) && e.set(a, "default") : e.set(a, "name");
    });
  return e;
}
function ll(i, t) {
  return i === "BOOL" ? typeof t == "boolean" || typeof t == "number" : i === "REAL" || i === "INT" ? typeof t == "number" || typeof t == "boolean" : i === "TEXT" ? typeof t == "string" : !0;
}
function Je(i) {
  const t = (e, n) => {
    const s = { name: e.name, type: e.type };
    return n && e.invalid && e.invalid !== "skip" && (s.invalid = e.invalid), n && e.invalid === "default" && e.default !== void 0 && e.default !== null && (s.default = e.default), s;
  };
  return { in: i.in.map((e) => t(e, !0)), out: i.out.map((e) => t(e, !1)) };
}
function cl(i, t) {
  const e = (n) => {
    const s = {};
    for (const o of t[n]) s[o.name] = null;
    for (const o of i[n]) o.from !== void 0 && o.from in s && (s[o.from] = o.name);
    return s;
  };
  return { in: e("in"), out: e("out") };
}
function dl(i, t) {
  const e = t.trim();
  if (i === "TEXT") return { ok: !0, value: t === "" ? null : t };
  if (!e) return { ok: !0, value: null };
  if (i === "BOOL")
    return /^(1|true|on)$/i.test(e) ? { ok: !0, value: !0 } : /^(0|false|off)$/i.test(e) ? { ok: !0, value: !1 } : { ok: !1 };
  if (i === "DATA")
    try {
      return { ok: !0, value: JSON.parse(e) };
    } catch {
      return { ok: !1 };
    }
  const n = Number(e.replace(",", "."));
  return !Number.isFinite(n) || i === "INT" && !Number.isInteger(n) ? { ok: !1 } : { ok: !0, value: n };
}
function hl(i, t) {
  return t == null ? "" : i === "TEXT" && typeof t == "string" ? t : i === "BOOL" ? t ? "1" : "0" : JSON.stringify(t);
}
function Jo(i, t) {
  const e = { ...i.limits };
  if (t && typeof t == "object" && !Array.isArray(t))
    for (const [n, s] of Object.entries(t))
      n in e && typeof s == "number" && (e[n] = Math.round(Math.min(Math.max(s, i.min[n]), i.max[n])));
  return e;
}
function Oe(i, t) {
  return Object.fromEntries(Object.entries(t).filter(([e, n]) => e in i.limits && n !== i.limits[e]));
}
function wi(i, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [n, s] of Object.entries(t))
    (!Number.isInteger(s) || s < i.min[n] || s > i.max[n]) && e.set(n, "range");
  return !e.has("off_ms") && t.off_ms < t.time_ms && e.set("off_ms", "below"), e;
}
function pl(i, t, e) {
  const n = Oe(i, Jo(i, t)), s = Oe(i, e);
  return Object.entries(s).some(([o, r]) => n[o] !== r);
}
function ul(i) {
  return i.map((t) => {
    const e = /^line (\d+): (.*)$/s.exec(t);
    return e ? { line: Number(e[1]), text: e[2] } : { line: 0, text: t };
  });
}
function Si(i) {
  return [...i].length;
}
function Mi(i, t = []) {
  return [
    ...i.filter((e) => e.type === Ei).map((e) => e.id),
    ...t.flatMap((e) => e.blocks.filter((n) => n.type === Ei).map((n) => `${e.id}/${n.id}`))
  ];
}
const Ei = "PY";
function Ai(i) {
  return i.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return typeof e == "string" && e.includes(`
`) ? { ...t, params: { ...t.params, code: e.split(`
`) } } : t;
  });
}
function Ms(i) {
  return i.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return Array.isArray(e) && e.every((s) => typeof s == "string") ? { ...t, params: { ...t.params, code: e.join(`
`) } } : t;
  });
}
const fl = /^(r|u|f|b|br|rb|fr|rf)$/i;
function Zo(i, t) {
  let e = "", n = 0, s = "";
  const o = (r) => r.replace(/(^|[^\w.])([A-Za-z_]\w*)/g, (a, l, c) => l + t(c));
  for (; n < i.length; ) {
    const r = i[n];
    if (r === "#") {
      const c = i.indexOf(`
`, n), h = c < 0 ? i.length : c;
      e += i.slice(n, h), n = h;
      continue;
    }
    let a = "";
    if (/[A-Za-z_]/.test(r)) {
      let c = n + 1;
      for (; c < i.length && /\w/.test(i[c]); ) c++;
      const h = i.slice(n, c);
      if ((i[c] === '"' || i[c] === "'") && fl.test(h))
        a = h, e += h, n = c;
      else {
        e += s === "." ? h : t(h), s = "a", n = c;
        continue;
      }
    }
    const l = i[n];
    if (l === '"' || l === "'") {
      const c = i.startsWith(l.repeat(3), n), h = c ? l.repeat(3) : l;
      let p = n + h.length;
      for (; p < i.length && !i.startsWith(h, p); ) {
        if (i[p] === "\\") p++;
        else if (!c && i[p] === `
`) break;
        p++;
      }
      p = Math.min(p + h.length, i.length);
      let u = i.slice(n, p);
      /f/i.test(a) && (u = u.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (m, v) => v === void 0 ? m : `{${o(v)}}`)), e += u, s = "a", n = p;
      continue;
    }
    e += r, /\s/.test(r) || (s = r), n++;
  }
  return e;
}
function Yo(i) {
  const t = /* @__PURE__ */ new Set();
  return Zo(i, (e) => (t.add(e), e)), t;
}
function ml(i, t, e) {
  return !t || t === e || Yo(i).has(e) ? i : Zo(i, (n) => n === t ? e : n);
}
const ps = "# inputs:", Es = "# outputs:";
function yl(i) {
  const t = (n) => n.map((s) => `${s.name} (${s.type})`).join(", ") || "–", e = `${ps} ${t(i.in)}   outputs: ${t(i.out)}`;
  return e.length <= 88 ? [e] : [`${ps} ${t(i.in)}`, `${Es} ${t(i.out)}`];
}
function Qo(i, t, e = !1) {
  var o, r;
  const n = i.split(`
`);
  let s = 0;
  if ((o = n[0]) != null && o.startsWith(ps)) s = (r = n[1]) != null && r.startsWith(Es) ? 2 : 1;
  else if (!e) return i;
  return [...yl(t), ...n.slice(s)].join(`
`);
}
const gl = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function vl(i, t, e, n) {
  var l;
  const s = Qo(i, t, !0);
  if (e === "in") return s;
  const o = t.out.find((c) => c.name === n);
  if (!o || Yo(i).has(n)) return s;
  const r = s.split(`
`), a = (l = r[1]) != null && l.startsWith(Es) ? 2 : 1;
  return r.splice(a, 0, `${n} = ${gl[o.type]}`), r.join(`
`);
}
const re = "USER:", bl = "user", xl = "#5c6bc0";
function $t(i) {
  return i.startsWith(re);
}
function $e(i) {
  return re + i;
}
function $l(i) {
  if (i.ports) return i.ports;
  const t = new Map(i.blocks.map((n) => [n.id, n])), e = (n) => {
    const s = t.get(n), o = s != null && s.type.endsWith("_BOOL") ? "BOOL" : "REAL";
    return { id: n, label: String((s == null ? void 0 : s.params.name) ?? n), type: o };
  };
  return { inputs: i.inputs.map(e), outputs: i.outputs.map(e) };
}
function kl(i) {
  const { inputs: t, outputs: e } = $l(i), n = new Map(i.blocks.map((r) => [r.id, r])), s = (r) => {
    var l;
    const a = (l = n.get(r.id)) == null ? void 0 : l.params.IN;
    return a ?? In(r.type);
  }, o = Object.fromEntries([...t, ...e].map((r) => [r.id, r.label]));
  return {
    type: $e(i.id),
    category: bl,
    symbol: i.name || i.id,
    color: xl,
    doc: "",
    title: i.name || i.id,
    desc: i.desc ?? "",
    port_desc: {},
    labels: o,
    inputs: Object.fromEntries(t.map((r) => [r.id, r.type])),
    outputs: Object.fromEntries(e.map((r) => [r.id, r.type])),
    params: {},
    input_defaults: Object.fromEntries(t.map((r) => [r.id, s(r)])),
    meta: {}
  };
}
function wl(i, t) {
  return [...i.filter((e) => !$t(e.type)), ...t.map(kl)];
}
function tr(i) {
  if (!$t(i.type)) return i.symbol;
  const t = i.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((n) => n[0]).join("") : t[0] ?? i.symbol).slice(0, 3).toUpperCase();
}
function Sl(i, t, e) {
  var l, c;
  const n = new Set(t.blocks.filter((h) => h.type === i.type).map((h) => h.id));
  if (!n.size) return i;
  const s = (h, p, u) => {
    const m = U(e, t.blocks.find((v) => v.id === h));
    return (u === "in" ? m == null ? void 0 : m.inputs[p] : m == null ? void 0 : m.outputs[p]) ?? "REAL";
  }, o = {}, r = {};
  for (const h of t.wires)
    n.has(h.to[0]) && !(h.to[1] in i.inputs) && (o[l = h.to[1]] ?? (o[l] = s(h.from[0], h.from[1], "out"))), n.has(h.from[0]) && !(h.from[1] in i.outputs) && (r[c = h.from[1]] ?? (r[c] = s(h.to[0], h.to[1], "in")));
  const a = [...Object.keys(o), ...Object.keys(r)];
  return a.length ? { ...i, inputs: { ...i.inputs, ...o }, outputs: { ...i.outputs, ...r }, stale: a } : i;
}
function gn(i) {
  return new Map(i.map((t) => [t.type, t]));
}
class Ml {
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
    const n = $t(t) ? t.slice(re.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), s = /* @__PURE__ */ new Set([...this.plan.blocks.map((r) => r.id), ...e]);
    let o = 1;
    for (; s.has(`${n}${o}`); ) o++;
    return `${n}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, n, s) {
    const o = this.catalog.get(t);
    if (!o) throw new Error(`unknown block type ${t}`);
    const r = o.code ? structuredClone(o.params) : {};
    return { id: this.newId(t, s), type: t, x: e, y: n, params: r };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => {
      const n = Vt(e, U(this.catalog, e));
      return e.type === et ? ws(t, n) : Wo(t, n);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((a) => t.has(a.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let n = 1 / 0, s = 1 / 0, o = -1 / 0, r = -1 / 0;
    for (const a of e) {
      const l = Vt(a, U(this.catalog, a));
      n = Math.min(n, l.x), s = Math.min(s, l.y), o = Math.max(o, l.x + l.w), r = Math.max(r, l.y + l.h);
    }
    return { x: n, y: s, w: o - n, h: r - s };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const El = /^[A-Za-z0-9_]+$/;
function er(i, t, e) {
  return El.test(e) ? e !== t && i.block(e) ? d("Block id already used") : null : d("Only letters, digits and _");
}
class Al {
  constructor(t, e) {
    this.from = t, this.to = e, this.label = d("Rename block");
  }
  swap(t, e, n) {
    const s = t.block(e);
    if (s) {
      s.id = n;
      for (const o of t.plan.wires)
        o.from[0] === e && (o.from = [n, o.from[1]]), o.to[0] === e && (o.to = [n, o.to[1]]);
    }
  }
  do(t) {
    this.swap(t, this.from, this.to);
  }
  undo(t) {
    this.swap(t, this.to, this.from);
  }
}
class Nn {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = d("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((n) => n.id));
    t.plan.blocks = t.plan.blocks.filter((n) => !e.has(n.id)), t.plan.wires = t.plan.wires.filter((n) => !this.wires.some((s) => te(s, n)));
  }
}
class nr {
  constructor(t) {
    this.ids = t, this.label = d("Delete blocks"), this.removed = [], this.removedWires = [];
  }
  do(t) {
    const e = new Set(this.ids);
    this.removed = [], this.removedWires = [], t.plan.blocks.forEach((n, s) => e.has(n.id) && this.removed.push({ index: s, block: n })), t.plan.wires.forEach(
      (n, s) => (e.has(n.from[0]) || e.has(n.to[0])) && this.removedWires.push({ index: s, wire: n })
    ), t.plan.blocks = t.plan.blocks.filter((n) => !e.has(n.id)), t.plan.wires = t.plan.wires.filter((n) => !e.has(n.from[0]) && !e.has(n.to[0]));
  }
  undo(t) {
    for (const { index: e, block: n } of this.removed) t.plan.blocks.splice(e, 0, n);
    for (const { index: e, wire: n } of this.removedWires) t.plan.wires.splice(e, 0, n);
  }
}
class _i {
  constructor(t, e, n) {
    this.ids = t, this.dx = e, this.dy = n, this.label = d("Move");
  }
  shift(t, e, n) {
    const s = new Set(this.ids);
    for (const o of t.plan.blocks)
      s.has(o.id) && (o.x += e, o.y += n);
  }
  do(t) {
    this.shift(t, this.dx, this.dy);
  }
  undo(t) {
    this.shift(t, -this.dx, -this.dy);
  }
}
function te(i, t) {
  return i.from[0] === t.from[0] && i.from[1] === t.from[1] && i.to[0] === t.to[0] && i.to[1] === t.to[1];
}
class _l {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const n = new zr(e);
      this.steps.set(n, e), this.done.push(n);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model), e && this.steps.set(t, { label: t.label, d: Nr(e, this.model.plan), h: mo(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
    const e = this.done.slice(t), n = this.savedAt ? e.indexOf(this.savedAt) + 1 : 0;
    this.store.save(
      e.map((s) => this.steps.get(s)),
      this.savedRev !== void 0 && n ? { rev: this.savedRev, n } : void 0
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
function As(i, t) {
  return i === t || (i === "INT" || i === "BOOL") && t === "REAL";
}
function Yt(i, t, e, n) {
  const s = i.block(t), o = s && U(i.catalog, s);
  return n === "in" ? s && zt(o, s.params)[e] : o == null ? void 0 : o.outputs[e];
}
function Tt(i) {
  return `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
}
function Le(i) {
  return `${i[0]}.${i[1]}`;
}
function sr(i, t) {
  var e;
  return (e = i.plan.wires.find((n) => Le(n.from) === t && n.x !== void 0)) == null ? void 0 : e.x;
}
function ir(i, t, e) {
  return i.plan.wires.find((n) => n.to[0] === t && n.to[1] === e);
}
function Ol(i, t, e, n) {
  const s = /* @__PURE__ */ new Map();
  for (const a of i.plan.wires)
    a.delay || n && te(a, n) || (s.get(a.from[0]) ?? s.set(a.from[0], []).get(a.from[0])).push(a.to[0]);
  const o = /* @__PURE__ */ new Set(), r = [e];
  for (; r.length; ) {
    const a = r.pop();
    if (a === t) return !0;
    o.has(a) || (o.add(a), r.push(...s.get(a) ?? []));
  }
  return !1;
}
function ss(i, t, e, n) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? d("Two inputs") : d("Two outputs") };
  const [s, o] = t.dir === "out" ? [t, e] : [e, t], r = Yt(i, s.id, s.name, "out"), a = Yt(i, o.id, o.name, "in");
  if (!r || !a) return { ok: !1, reason: d("Unknown port") };
  const l = (m) => {
    var v, f, g;
    return !!((g = (f = i.catalog.get(((v = i.block(m.id)) == null ? void 0 : v.type) ?? "")) == null ? void 0 : f.stale) != null && g.includes(m.name));
  };
  if (l(s) || l(o)) return { ok: !1, reason: d("no longer in the block type – remove the wire") };
  if (!As(r, a)) return { ok: !1, reason: d("{a} → {b} needs a conversion block", { a: r, b: a }) };
  const c = { from: [s.id, s.name], to: [o.id, o.name] }, h = ir(i, o.id, o.name), p = h && !(n && te(h, n)) ? h : void 0;
  if (p && te(p, c)) return { ok: !1, reason: d("Already connected") };
  Ol(i, s.id, o.id, p ?? n) && (c.delay = !0);
  const u = sr(i, Le(c.from));
  return u !== void 0 && (c.x = u), { ok: !0, wire: c, replaces: p };
}
class pe {
  constructor(t, e, n = d("Change wires")) {
    this.remove = t, this.add = e, this.label = n, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, n) => {
      this.remove.some((s) => te(s, e)) && this.removedAt.push({ index: n, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((n) => te(n, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((n) => te(n, e)));
    for (const { index: e, wire: n } of this.removedAt) t.plan.wires.splice(e, 0, n);
  }
}
class is {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = d("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => Le(e.from) === this.net);
  }
  do(t) {
    const e = this.wires(t);
    this.prev = e.map((n) => n.x);
    for (const n of e)
      this.x === void 0 ? delete n.x : n.x = this.x;
  }
  undo(t) {
    this.wires(t).forEach((e, n) => {
      this.prev[n] === void 0 ? delete e.x : e.x = this.prev[n];
    });
  }
}
class Ze {
  constructor(t, e, n) {
    this.key = t, this.field = e, this.value = n, this.label = d("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => Tt(e) === this.key);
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
class Cl {
  constructor(t, e) {
    this.id = t, this.port = e, this.label = d("Negate");
  }
  flip(t) {
    const e = t.block(this.id);
    if (!e) return;
    const n = new Set(e.neg ?? []);
    n.has(this.port) ? n.delete(this.port) : n.add(this.port), n.size ? e.neg = [...n].sort() : delete e.neg;
  }
  do(t) {
    this.flip(t);
  }
  undo(t) {
    this.flip(t);
  }
}
class Ce {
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
const Tl = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function In(i) {
  return i === "TEXT" ? "" : i === "DATA" ? {} : i === "BOOL" ? !1 : 0;
}
function Pl(i) {
  return i === "BOOL" ? "bool" : i === "TEXT" ? "text" : i === "DATA" ? "json" : "number";
}
function Nl(i, t, e) {
  var n;
  return e.kind === "entity" || i === "entity_id" ? { kind: "entity" } : (n = e.options) != null && n.length ? { kind: "choice" } : e.kind === "json" || t !== null && typeof t == "object" ? { kind: "json", type: "DATA" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function Oi(i, t = {}) {
  const e = Object.values(i.inputs)[0] ?? "REAL", n = Object.entries(i.params).filter(([s]) => {
    var o;
    return !Tl.has(((o = i.meta[s]) == null ? void 0 : o.kind) ?? "");
  }).map(([s, o]) => {
    const r = i.meta[s] ?? {}, a = Nl(s, o, r);
    return {
      key: s,
      ...a,
      type: a.kind === "optional" ? e : a.type,
      default: o,
      meta: r,
      desc: i.port_desc[s] ?? r.desc ?? "",
      input: !1
    };
  });
  for (const [s, o] of Object.entries(zt(i, t)))
    n.push({
      key: s,
      kind: Pl(o),
      type: o,
      default: i.input_defaults[s] ?? In(o),
      meta: i.meta[s] ?? {},
      desc: i.port_desc[s] ?? "",
      input: !0
    });
  return n;
}
function _s(i) {
  const t = i.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Ci(i, t) {
  let e;
  if (i.kind === "bool") e = !!t;
  else if (i.kind === "entity" || i.kind === "text" && i.type !== "TEXT") e = String(t).trim();
  else if (i.kind === "text") e = String(t);
  else if (i.kind === "json") {
    const n = String(t).trim();
    if (!n) return { ok: !0, value: void 0 };
    const s = tl(n);
    if (!s.ok) return { ok: !1, error: d("Not valid JSON or YAML") };
    if (e = s.value, JSON.stringify(e) === JSON.stringify(i.default)) return { ok: !0, value: void 0 };
  } else if (i.kind === "choice") {
    if (e = String(t), !i.meta.options.includes(e)) return { ok: !1, error: d("Invalid choice") };
  } else {
    const n = String(t).trim();
    if (i.kind === "optional" && !n) return { ok: !0, value: void 0 };
    if (i.kind === "optional" && i.type === "BOOL") e = n === "true" || n === "1";
    else {
      if (!n && i.kind === "number") return { ok: !0, value: void 0 };
      const s = _s(n);
      if (s === null) return { ok: !1, error: d("Not a number") };
      if (i.meta.min !== void 0 && s < i.meta.min) return { ok: !1, error: d("At least {n}", { n: i.meta.min }) };
      if (i.meta.max !== void 0 && s > i.meta.max) return { ok: !1, error: d("At most {n}", { n: i.meta.max }) };
      e = s;
    }
  }
  return { ok: !0, value: e === i.default ? void 0 : e };
}
function Te(i) {
  return i == null ? "" : typeof i == "boolean" ? i ? "1" : "0" : typeof i == "number" ? String(Number(i.toPrecision(6))) : typeof i == "string" ? i : JSON.stringify(i);
}
function zl(i, t, e) {
  const n = i.block(t), s = n && U(i.catalog, n), o = n && zt(s, n.params)[e];
  if (!n || !s || !o) return null;
  const r = Object.prototype.hasOwnProperty.call(n.params, e);
  return { value: r ? n.params[e] : s.input_defaults[e] ?? In(o), explicit: r, type: o };
}
const Ti = 16;
function or(i, t, e) {
  if (!t || t.box || t.category === "ref" || i.type === ee || i.type === et) return [];
  const n = [];
  return Object.entries(zt(t, i.params)).forEach(([s, o], r) => {
    var m;
    if (!e.has(s)) return;
    const a = Object.prototype.hasOwnProperty.call(i.params, s), l = a ? i.params[s] : t.input_defaults[s] ?? In(o), c = o === "TEXT" ? JSON.stringify(l) : Te(l), h = c.length > Ti ? `${c.slice(0, Ti - 1)}…` : c, p = (m = i.neg) != null && m.includes(s) ? -11 : -7, u = h.length * 6 + 6;
    n.push({ name: s, type: o, explicit: a, full: c, text: h, x: p - u, y: At + r * yt + yt / 2 - 7, w: u, h: 14 });
  }), n;
}
function Bl(i, t, e) {
  return Math.max(0, ...or(i, t, e).map((n) => -n.x));
}
class rn {
  constructor(t, e) {
    this.id = t, this.patch = e, this.label = d("Properties"), this.before = {};
  }
  apply(t, e) {
    const n = t.block(this.id);
    n && (e.params && (n.params = structuredClone(e.params)), e.comment !== void 0 && (e.comment ? n.comment = e.comment : delete n.comment), e.neg && (e.neg.length ? n.neg = [...e.neg] : delete n.neg), e.expose && (Object.keys(e.expose).length ? n.expose = structuredClone(e.expose) : delete n.expose), e.hand && (Object.keys(e.hand).length ? n.hand = structuredClone(e.hand) : delete n.hand), e.retain !== void 0 && (e.retain ? delete n.retain : n.retain = !1));
  }
  do(t) {
    const e = t.block(this.id);
    e && (this.before = {}, this.patch.params && (this.before.params = structuredClone(e.params)), this.patch.comment !== void 0 && (this.before.comment = e.comment ?? ""), this.patch.neg && (this.before.neg = [...e.neg ?? []]), this.patch.expose && (this.before.expose = structuredClone(e.expose ?? {})), this.patch.hand && (this.before.hand = structuredClone(e.hand ?? {})), this.patch.retain !== void 0 && (this.before.retain = e.retain !== !1), this.apply(t, this.patch));
  }
  undo(t) {
    this.apply(t, this.before);
  }
}
function Ll(i, t, e, n) {
  const s = i.block(t);
  if (!s) return null;
  const o = { ...s.params };
  n === void 0 ? delete o[e] : o[e] = n;
  const r = new rn(t, { params: o });
  return r.label = d("Constant"), r;
}
function Rl(i, t, e) {
  const n = i.block(t), s = n && U(i.catalog, n), o = s == null ? void 0 : s.variadic;
  if (!n || !s || !o || e < o.min || e > o.max || e === Tn(s, n.params)) return null;
  const r = new Set(Object.keys(zt(s, { [ve]: e }))), a = (p) => p in s.inputs && !r.has(p), l = Object.fromEntries(Object.entries(n.params).filter(([p]) => !a(p)));
  e === o.min ? delete l[ve] : l[ve] = e;
  const c = [], h = i.plan.wires.filter((p) => p.to[0] === t && a(p.to[1]));
  return h.length && c.push(new pe(h, [])), c.push(new rn(t, { params: l, neg: (n.neg ?? []).filter((p) => !a(p)) })), new Ce(c, e > Tn(s, n.params) ? d("Add input") : d("Remove input"));
}
class Il {
  constructor(t) {
    this.patch = t, this.label = "Planeinstellungen", this.before = {};
  }
  do(t) {
    const e = t.plan;
    this.before = Object.fromEntries(Object.keys(this.patch).map((n) => [n, e[n]])), Object.assign(t.plan, this.patch);
  }
  undo(t) {
    Object.assign(t.plan, this.before);
  }
}
function Pi(i) {
  const t = {};
  return i.name.trim() || (t.name = d("Name missing")), i.mode !== "event" && i.mode !== "cycle" && (t.mode = d("Unknown mode")), (!Number.isInteger(i.cycle_ms) || i.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function rr(i, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  if (ar(t)) return !String(i.params.service ?? "").includes(".");
  const e = i.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function ar(i) {
  return !!i && i.inputs.IN === "DATA" && "service" in i.params && "entity_id" in i.params;
}
function Dl(i, t) {
  return i.filter((e) => rr(e, U(t, e))).length;
}
const ft = 8, Pe = 3.5;
function lr(i) {
  return `M0 ${At}V${ft}a${ft} ${ft} 0 0 1 ${ft} -${ft}H${i - ft}a${ft} ${ft} 0 0 1 ${ft} ${ft}V${At}Z`;
}
function jl(i, t, e) {
  const n = e - Oo + 2, s = (o, r, a, l) => B`
    <g class="vbtn" data-inputs=${r} transform="translate(${o} ${n})">
      <title>${l}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${a ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return B`${t < i.max ? s(5, t + 1, !0, d("Add input (max. {n})", { n: i.max })) : ""}${t > i.min ? s(t < i.max ? 19 : 5, t - 1, !1, d("Remove last input")) : ""}`;
}
function Hl(i, t) {
  const { w: e, h: n } = zo(i.params, i.comment), s = i.comment ? Po(i.comment, e) : [d("Note – double-click to edit")];
  return B`
    <g class="block note ${t ? "selected" : ""} ${i.comment ? "" : "empty-note"}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      ${t ? B`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${n + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${n} rx="4"></rect>
      <text class="note-text">${s.map((o, r) => B`<tspan x="10" y=${20 + r * 14}>${o}</tspan>`)}</text>
    </g>`;
}
function cr(i, t, e) {
  const { w: n, h: s } = e ?? hn(i.params), o = (i.comment ?? "").split(/\r?\n/)[0].trim();
  return B`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${i.id} data-type=${et}
       transform="translate(${i.x} ${i.y})">
      <title>${o || d("Area")} – ${d("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${n} height=${s} rx="10"></rect>
      <rect class="frame-hit" width=${n} height=${s} rx="10"></rect>
      <rect class="frame-title-hit" width=${n} height=${Co} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || d("Area – double-click to name")}</text>
      ${dr(i.id, 10, 10, !1)}
      ${t ? B`<g class="frame-grip" data-frameresize=${i.id}><title>${d("Drag: resize")}</title>
            <rect x=${n - 14} y=${s - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${n - 10} ${s - 2} L${n - 2} ${s - 10} M${n - 5} ${s - 2} L${n - 2} ${s - 5}"></path></g>` : ""}
    </g>`;
}
function dr(i, t, e, n) {
  return B`<g class="collapse-btn" data-collapse=${i} transform="translate(${t} ${e})">
    <title>${d(n ? "Expand area" : "Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${n ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function Ul(i, t, e) {
  const n = t.box, { w: s, h: o } = n, r = t.symbol || d("Area"), a = (l) => {
    var u;
    const c = (l.dir === "in" ? t.inputs : t.outputs)[l.name], h = ((u = n.labels) == null ? void 0 : u[l.name]) ?? l.name, p = l.dir === "out";
    return B`
      <g class="port ${l.dir} ${c}" data-port=${l.name} data-dir=${l.dir}>
        <title>${h} (${c})</title>
        <circle class="hit" cx=${l.x} cy=${l.y} r="8"></circle>
        <circle class="dot" cx=${l.x} cy=${l.y} r=${Pe}></circle>
        <text x=${p ? l.x - 8 : l.x + 8} y=${l.y + 3.5} text-anchor=${p ? "end" : "start"}>${h}</text>
      </g>`;
  };
  return B`
    <g class="block area ${e ? "selected" : ""}" data-id=${i.id} data-type=${et} transform="translate(${i.x} ${i.y})">
      <title>${r} – ${d("collapsed area, double-click: edit")}</title>
      ${n.area ? B`<rect class="area-rest" width=${n.area.w} height=${n.area.h} rx="10"></rect>` : ""}
      ${e ? B`<rect class="halo" x="-4" y="-4" width=${s + 8} height=${o + 8} rx=${ft + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${s} height=${o} rx=${ft}></rect>
      <rect class="body area-body" width=${s} height=${o} rx=${ft}></rect>
      <path class="header" d=${lr(s)} fill=${t.color}></path>
      <text class="symbol" x=${s / 2 + 8} y="14.5">${r}</text>
      ${dr(i.id, 2, 2, !0)}
      ${n.ports.map(a)}
    </g>`;
}
function Fl(i, t, e, n) {
  const { w: s, h: o } = kt(t, i.params), r = Object.keys(t.inputs).length > 0, a = o / 2, l = 16, c = r ? s - l - 4 : 4, h = `M${c} ${a - 9} L${c + l} ${a} L${c} ${a + 9} Z`, p = r ? `M0 ${a} H${c}` : `M${c + l} ${a} H${s}`, u = `M${c} ${a - 11} V${a + 11}`, [m, v] = Object.entries(r ? t.inputs : t.outputs)[0], f = r ? 0 : s, g = String(i.params.name ?? "") || "?";
  return B`
    <g class="block ref ${e ? "selected" : ""}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      <title>${t.title} (${i.type}) – ${i.id}
${t.desc}
${d("Double-click: rename · click target: jump")}</title>
      ${e ? B`<rect class="halo" x="-4" y="2" width=${s + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${s} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${p} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${u} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${h} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${r ? 0 : s} y=${a - 12} style="text-anchor:${r ? "start" : "end"}">${g}</text>
      ${n ? B`<g class="ref-jump ${n.ok ? "" : "bad"}" data-refjump="1"><text x=${r ? 0 : s} y=${a + 22} style="text-anchor:${r ? "start" : "end"}">${n.label}</text></g>` : ""}
      <g class="port ${r ? "in" : "out"} ${v}" data-port=${m} data-dir=${r ? "in" : "out"}>
        <title>${m} (${v})</title>
        <circle class="hit" cx=${f} cy=${a} r="8"></circle>
        <circle class="dot" cx=${f} cy=${a} r=${Pe}></circle>
      </g>
    </g>`;
}
function Ni(i, t, e, n = /* @__PURE__ */ new Set(), s) {
  var $;
  if (i.type === ee) return Hl(i, e);
  if (i.type === et) return cr(i, e);
  if ((t == null ? void 0 : t.category) === "ref") return Fl(i, t, e, s);
  if (($ = t == null ? void 0 : t.box) != null && $.collapsed) return Ul(i, t, e);
  const { w: o, h: r } = kt(t, i.params), a = (t == null ? void 0 : t.color) ?? "#9e9e9e", l = Object.entries(zt(t, i.params)), c = Object.entries((t == null ? void 0 : t.outputs) ?? {}), h = new Set(i.neg ?? []), p = rr(i, t), u = ar(t), m = p ? d(u ? "no action" : "no entity") : Lo(i), v = d(u ? "No action set yet – double-click to set one" : "No entity chosen yet – double-click to pick one"), f = t ? `${t.title} (${i.type})
${t.desc}${p ? `
${v}` : ""}` : d("Unknown type {type}", { type: i.type }), g = (k) => At + k * yt + yt / 2, y = Ro(i.comment), x = r + (m ? 26 : 13);
  return B`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${p ? "noentity" : ""}" data-id=${i.id} data-type=${i.type}
       transform="translate(${i.x} ${i.y})">
      <title>${f}</title>
      ${e ? B`<rect class="halo" x="-4" y="-4" width=${o + 8} height=${r + 8} rx=${ft + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${o} height=${r} rx=${ft}></rect>
      <rect class="body" width=${o} height=${r} rx=${ft}></rect>
      <path class="header" d=${lr(o)} fill=${a}></path>
      <text class="symbol" x=${o / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? i.type}</text>
      ${t ? (() => {
    const k = Bo(t);
    return Ko(i.type, k.x, k.y, a, k.scale);
  })() : ""}
      <text class="id" x="2" y="-5">${i.id}</text>
      ${t != null && t.variadic ? jl(t.variadic, Tn(t, i.params), r) : ""}
      ${m ? B`<text class="sub" x=${o / 2} y=${r + 13}>${m}</text>` : ""}
      ${y.length ? B`<text class="comment" x=${o / 2} y=${x}>${y.map(
    (k, M) => B`<tspan x=${o / 2} dy=${M ? 12 : 0}>${k}</tspan>`
  )}</text>` : ""}
      ${or(i, t, n).map(
    (k) => B`<g class="const ${k.type} ${k.explicit ? "explicit" : ""}" data-const=${k.name}>
            <title>${d("Constant {name} = {value}", { name: Pt(t, k.name), value: k.full })}${k.explicit ? "" : ` (${d("default")})`}
${k.type === "BOOL" ? d("Click: toggle") : d("Click: change")}</title>
            <rect x=${k.x} y=${k.y} width=${k.w} height=${k.h} rx="4"></rect>
            <text x=${k.x + k.w - 3} y=${k.y + 10.5} text-anchor="end">${k.text}</text>
          </g>`
  )}
      ${l.map(
    ([k, M], P) => {
      var q, w;
      return B`
          <g class="port in ${M} ${(q = t == null ? void 0 : t.stale) != null && q.includes(k) ? "stale" : ""}" data-port=${k} data-dir="in">
            <title>${(w = t == null ? void 0 : t.stale) != null && w.includes(k) ? `${k}: ${d("no longer in the block type – remove the wire")}` : `${Pt(t, k)} (${M}): ${(t == null ? void 0 : t.port_desc[k]) ?? ""}${M === "BOOL" ? `
${d("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${g(P)} r="8"></circle>
            ${h.has(k) ? B`<circle class="neg" cx=${-Pe - 1} cy=${g(P)} r=${Pe + 0.5}></circle>` : B`<circle class="dot" cx="0" cy=${g(P)} r=${Pe}></circle>`}
            <text x="8" y=${g(P) + 3.5}>${Pt(t, k)}</text>
          </g>`;
    }
  )}
      ${c.map(
    ([k, M], P) => {
      var q, w;
      return B`
          <g class="port out ${M} ${(q = t == null ? void 0 : t.stale) != null && q.includes(k) ? "stale" : ""}" data-port=${k} data-dir="out">
            <title>${(w = t == null ? void 0 : t.stale) != null && w.includes(k) ? `${k}: ${d("no longer in the block type – remove the wire")}` : `${Pt(t, k)} (${M}): ${(t == null ? void 0 : t.port_desc[k]) ?? ""}`}</title>
            <circle class="hit" cx=${o} cy=${g(P)} r="8"></circle>
            <circle class="dot" cx=${o} cy=${g(P)} r=${Pe}></circle>
            <text x=${o - 8} y=${g(P) + 3.5} text-anchor="end">${Pt(t, k)}</text>
          </g>`;
    }
  )}
    </g>`;
}
const Vl = 8;
function hr(i, t, e) {
  var n;
  return (n = Object.entries(zt(i, t)).find(([, s]) => As(e, s))) == null ? void 0 : n[0];
}
function ql(i, t, e) {
  const n = e.trim().toLowerCase(), s = (o) => !n || o.type.toLowerCase().startsWith(n) || o.symbol.toLowerCase() === n ? 0 : o.title.toLowerCase().startsWith(n) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(n) ? 2 : 3;
  return i.filter((o) => o.type !== ee && o.type !== et && hr(o, o.params, t) !== void 0).map((o, r) => ({ e: o, r: s(o), i: r })).filter((o) => o.r < 3).sort((o, r) => o.r - r.r || o.i - r.i).slice(0, Vl).map((o) => o.e);
}
function Wl(i, t, e, n, s, o) {
  const r = ht({ ...i, x: 0, y: 0 }, t).find((h) => h.dir === "in" && h.name === e), a = Math.ceil((n.x + 3 * O) / O) * O;
  let l = n.y - r.y;
  const c = (h) => !o.some((p) => a < p.x + p.w + W && p.x < a + s.w + W && h < p.y + p.h + 2 * W && p.y < h + s.h + 2 * W);
  for (let h = 0; h < 50 && !c(l); h++) l += O;
  return { x: a, y: l };
}
const Kl = 250, Gl = 30;
class Xl {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (r) => t.deltaMode === 1 ? r * Gl : t.deltaMode === 2 ? r * 400 : r, n = e(t.deltaX), s = e(t.deltaY), o = t.timeStamp - this.last > Kl;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: s } : t.shiftKey ? { kind: "pan", dx: -(n || s), dy: 0 } : (o && (this.mouse = Jl(t)), this.mouse ? { kind: "zoom", dy: s } : { kind: "pan", dx: -n, dy: -s });
  }
}
function Jl(i) {
  if (i.deltaMode !== 0) return !0;
  if (i.deltaX !== 0) return !1;
  const t = i.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(i.deltaY) && Math.abs(i.deltaY) >= 50;
}
function Zl(i) {
  const t = i.cpu_pct;
  return `${t >= 1 ? t.toFixed(1) : t >= 0.01 ? t.toFixed(3) : t > 0 ? "<0.01" : "0"} % CPU`;
}
function Yl(i) {
  return [
    "Rechenzeit dieses Plans (letzte Minute, Anteil eines CPU-Kerns)",
    `${i.runs_per_min} Auswertungen/min, ${i.ms_per_min} ms/min`,
    `Ø ${i.avg_ms} ms, max ${i.max_ms} ms je Auswertung`
  ].join(`
`);
}
const Re = (i, t) => `${i}.${t}`;
function wn(i) {
  const t = Math.max(0, Math.ceil(i));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), n = Math.floor(t % 3600 / 60), s = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(n).padStart(2, "0")}:${s}` : `${n}:${s}`;
}
class Dn {
  constructor() {
    this.values = /* @__PURE__ */ new Map(), this.blocks = /* @__PURE__ */ new Map(), this.forces = /* @__PURE__ */ new Map(), this.hands = /* @__PURE__ */ new Map(), this.timers = /* @__PURE__ */ new Map(), this.errors = /* @__PURE__ */ new Map(), this.skew = 0, this.frozenNow = null, this.status = "", this.error = null, this.deleted = !1, this.load = null, this.version = 0;
  }
  apply(t) {
    var e, n, s, o, r, a;
    t.deleted && (this.deleted = !0), typeof t.status == "string" && (this.status = t.status), t.error !== void 0 && (this.error = t.error ?? null), t.load !== void 0 && (this.load = t.load ?? null);
    for (const [l, c] of Object.entries(t.values ?? {})) this.values.set(l, c);
    for (const [l, c] of Object.entries(t.blocks ?? {})) this.blocks.set(l, c);
    for (const [l, c] of Object.entries(t.forces ?? {})) this.forces.set(l, c);
    for (const l of ((e = t.removed) == null ? void 0 : e.values) ?? []) this.values.delete(l);
    for (const l of ((n = t.removed) == null ? void 0 : n.blocks) ?? []) this.blocks.delete(l);
    for (const l of ((s = t.removed) == null ? void 0 : s.forces) ?? []) this.forces.delete(l);
    for (const [l, c] of Object.entries(t.hands ?? {})) this.hands.set(l, c);
    for (const l of ((o = t.removed) == null ? void 0 : o.hands) ?? []) this.hands.delete(l);
    for (const [l, c] of Object.entries(t.timers ?? {})) this.timers.set(l, c);
    for (const l of ((r = t.removed) == null ? void 0 : r.timers) ?? []) this.timers.delete(l);
    for (const [l, c] of Object.entries(t.errors ?? {})) this.errors.set(l, c);
    for (const l of ((a = t.removed) == null ? void 0 : a.errors) ?? []) this.errors.delete(l);
    typeof t.now == "number" && (this.skew = t.now * 1e3 - Date.now()), this.version++;
  }
  value(t, e) {
    return this.values.get(Re(t, e));
  }
  forced(t, e) {
    return this.forces.has(Re(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(Re(t, e)) && !this.forced(t, e);
  }
  /** Running timer of a block: seconds left (>= 0) and PT, or undefined. */
  timer(t, e = Date.now()) {
    const n = this.timers.get(t);
    if (!n) return;
    const s = this.frozenNow ?? (e + this.skew) / 1e3;
    return { left: Math.max(0, n.due - s), pt: n.pt };
  }
  blockStatus(t) {
    const e = this.blocks.get(t);
    return e === "ok" || e === "invalid" || e === "error" ? e : void 0;
  }
}
function Ne(i, t) {
  if (i == null) return "?";
  if (typeof i == "boolean") return i ? "1" : "0";
  if (typeof i == "number") {
    if (!Number.isFinite(i) || t === "INT" || Number.isInteger(i)) return String(i);
    const e = Math.abs(i), n = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(i.toFixed(n)));
  }
  return pr(typeof i == "string" ? `"${i}"` : JSON.stringify(i), Ql);
}
const Ql = 24;
function pr(i, t) {
  return i.length > t ? `${i.slice(0, t - 1)}…` : i;
}
function vn(i) {
  return i === !0 ? "on" : i === !1 ? "off" : "";
}
function zi(i, t) {
  const e = i.trim().toLowerCase();
  if (t === "BOOL")
    return ["1", "true", "on", "an", "ein"].includes(e) ? !0 : ["0", "false", "aus", "off"].includes(e) ? !1 : null;
  if (t === "TEXT") return i;
  if (t === "DATA")
    try {
      return JSON.parse(i);
    } catch {
      return null;
    }
  if (!e) return null;
  const n = Number(e.replace(",", "."));
  return Number.isFinite(n) ? t === "INT" ? Math.round(n) : n : null;
}
function tc(i, t) {
  const e = typeof i == "boolean" ? Number(i) : typeof i == "number" ? i : Number(i);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function ec(i, t, e = []) {
  const n = `${t}/`, s = new Dn(), o = (a, l) => {
    for (const [c, h] of a) c.startsWith(n) && l.set(c.slice(n.length), h);
  };
  o(i.values, s.values), o(i.blocks, s.blocks), o(i.forces, s.forces), o(i.hands, s.hands), o(i.timers, s.timers), o(i.errors, s.errors);
  const r = ["error", "invalid", "ok"];
  for (const a of e) {
    for (const h of a.outputs)
      for (const p of [s.values, s.forces, s.hands]) {
        const u = p.get(Re(`${a.id}/${h}`, "OUT"));
        u !== void 0 && !p.has(Re(a.id, h)) && p.set(Re(a.id, h), u);
      }
    let l;
    for (const [h, p] of s.blocks)
      !h.startsWith(`${a.id}/`) || !r.includes(p) || (!l || r.indexOf(p) < r.indexOf(l)) && (l = p);
    l && !s.blocks.has(a.id) && s.blocks.set(a.id, l);
    const c = [...s.errors].find(([h]) => h.startsWith(`${a.id}/`));
    c && !s.errors.has(a.id) && s.errors.set(a.id, c[1]);
  }
  return s.skew = i.skew, s.frozenNow = i.frozenNow, s.status = i.status, s.error = i.error, s.load = i.load, s.version = i.version, s;
}
const nc = {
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
  logo: "M4 6h6v5H4zM14 13h6v5h-6zM10 8.5h2.5v7H14",
  chart: "M4 4v16h16M7 15l4-5 3 3 5-6",
  pause: "M8 5v14M16 5v14",
  step: "M6 5v14l9-7zM18 5v14",
  stop: "M6 6h12v12H6z",
  flask: "M9 3h6M10 3v6L4.5 19a1.3 1.3 0 0 0 1.1 2h12.8a1.3 1.3 0 0 0 1.1-2L14 9V3M7 15h10"
};
function Z(i, t = 18) {
  return B`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${nc[i] ?? ""}></path></svg>`;
}
const Bi = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], ur = [5, 20, 60, 180], sc = 20;
function ic(i) {
  const t = Number(i);
  return ur.includes(t) ? t : sc;
}
function oc(i, t) {
  let e = 0, n = i.length - 1, s = -1;
  for (; e <= n; ) {
    const o = e + n >> 1;
    i[o][0] <= t ? (s = o, e = o + 1) : n = o - 1;
  }
  return s;
}
function rc(i, t) {
  if (!i) return;
  const e = oc(i, t);
  return e < 0 ? void 0 : i[e][1];
}
function Li(i, t) {
  const e = new Dn();
  for (const [n, s] of Object.entries(i.series)) {
    const o = rc(s, t);
    o !== void 0 && e.values.set(n, o);
  }
  for (const [n, s] of Object.entries(i.status)) e.blocks.set(n, s);
  return e.status = i.error && i.error_t !== null && t >= i.error_t ? "error" : "running", e.error = e.status === "error" ? i.error : null, e.version = Math.round(t), e;
}
function fr(i) {
  return !!(i != null && i.length) && i.every(([, t]) => t === null || typeof t == "number" || typeof t == "boolean");
}
function ac(i) {
  return !!(i != null && i.some(([, t]) => typeof t == "boolean")) && i.every(([, t]) => t === null || typeof t == "boolean");
}
const mr = /^(IN_|REF_IN|FORECAST)/, lc = /^OUT_/, cc = 6;
function dc(i, t) {
  const e = [];
  for (const n of i.blocks)
    if (mr.test(n.type))
      for (const s of Object.keys(t.series)) s.startsWith(`${n.id}.`) && e.push(s);
  for (const n of i.blocks) lc.test(n.type) && e.push(`${n.id}.IN`);
  return e.filter((n) => fr(t.series[n])).slice(0, cc);
}
function hc(i, t, e, n) {
  if (n === "in") {
    const s = i.wires.find((o) => o.to[0] === t && o.to[1] === e);
    if (s) return `${s.from[0]}.${s.from[1]}`;
  }
  return `${t}.${e}`;
}
function pc(i, t) {
  return i.includes(t) ? i.filter((e) => e !== t) : [...i, t];
}
function uc(i, t) {
  const e = /* @__PURE__ */ new Set([i.t0, i.t1]);
  for (const o of t) for (const [r] of i.series[o] ?? []) r >= i.t0 && r <= i.t1 && e.add(r);
  const n = [...e].sort((o, r) => o - r), s = t.map((o) => {
    const r = i.series[o] ?? [], a = [];
    let l = -1;
    for (const c of n) {
      for (; l + 1 < r.length && r[l + 1][0] <= c; ) l++;
      const h = l < 0 ? null : r[l][1];
      a.push(typeof h == "boolean" ? Number(h) : typeof h == "number" && Number.isFinite(h) ? h : null);
    }
    return a;
  });
  return { x: n, ys: s, bool: t.map((o) => ac(i.series[o])) };
}
function fc(i, t, e) {
  const n = (r) => new Date(r * 1e3), s = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return t > 2 * 86400 ? i.map((r) => o.format(n(r))) : i.map((r, a) => {
    const l = n(r), c = l.getHours() === 0 && l.getMinutes() === 0;
    return a === 0 || c ? `${s.format(l)}
${o.format(l)}` : s.format(l);
  });
}
function mc(i, t) {
  var e, n;
  return ((e = i.write_counts) == null ? void 0 : e[t]) ?? ((n = i.writes[t]) == null ? void 0 : n.length) ?? 0;
}
const yc = [1, 10, 60, 600], gc = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function us(i) {
  return !!i && mr.test(i);
}
function vc(i, t, e, n) {
  return us(i) && e === "OUT" && n !== null ? { action: "set_input", block_id: t, value: n } : n === null ? { action: "release", block_id: t, port: e } : { action: "force", block_id: t, port: e, value: n };
}
class bc {
  constructor() {
    this.live = new Dn(), this.info = null, this.session = "", this.missing = [], this.ended = null;
  }
  apply(t) {
    t.session && (this.session = t.session), t.missing && (this.missing = t.missing), t.ended && (this.ended = t.ended), t.sim && this.setInfo(t.sim), this.live.apply(t);
  }
  /** Result of a control or set request (the next event confirms it). */
  setInfo(t) {
    this.info = { ...t }, this.live.frozenNow = t.now;
  }
  get version() {
    return this.live.version;
  }
  /** Can still run (not ended, failed or at the end of its span). */
  get active() {
    return !!this.info && !this.info.done && !this.ended;
  }
  /** Simulated time since the start, e.g. "+2 d 3:04:05". */
  elapsed() {
    return this.info ? `+${xc(this.info.now - this.info.t0)}` : "";
  }
  /** Total values the outputs would have written. */
  writes() {
    var t;
    return Object.values(((t = this.info) == null ? void 0 : t.writes) ?? {}).reduce((e, n) => e + n, 0);
  }
}
function xc(i) {
  const t = Math.max(0, Math.floor(i)), e = Math.floor(t / 86400), n = t % 86400;
  if (!e) return wn(n);
  const s = Math.floor(n / 3600), o = String(Math.floor(n % 3600 / 60)).padStart(2, "0"), r = String(n % 60).padStart(2, "0");
  return `${e} d ${s}:${o}:${r}`;
}
function $c(i) {
  const t = new Date(i * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())} ${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}`;
}
var kc = Object.defineProperty, _t = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && kc(t, e, s), s;
};
const fs = "application/x-yaac-block", ms = "application/x-yaac-snippet", Ns = class Ns extends St {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.constEdit = null, this.timerTick = 0, this.onPointerDown = (t) => {
      var o, r, a, l;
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
        if (this.forceEdit = null, this.pick && e.kind === "port" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null;
          const c = { id: e.id, port: e.port, dir: e.dir };
          this.dispatchEvent(new CustomEvent("yaac-port-pick", { detail: c, bubbles: !0, composed: !0 }));
          return;
        }
        if (this.readonly && (e.kind === "port" || e.kind === "const") && (e = { kind: "canvas" }), e.kind === "port" && e.dir === "out" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.openForce(e.id, e.port);
          return;
        }
        if (this.constEdit && this.commitConst(), e.kind === "const" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.startConstEdit(e.id, e.port);
          return;
        }
        if (e.kind === "block" && t.button === 0) {
          const c = `b:${e.id}`, h = performance.now();
          if (((o = this.lastPortClick) == null ? void 0 : o.key) === c && h - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, $t(((r = this.editor.model.block(e.id)) == null ? void 0 : r.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: e.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(e.id);
            return;
          }
          if (this.lastPortClick = { key: c, t: h }, this.editor.viewSelect(e.id, t.shiftKey || t.ctrlKey || t.metaKey), this.sim && !this.readonly && us((a = this.editor.model.block(e.id)) == null ? void 0 : a.type)) {
            this.pointerId = null, this.openForce(e.id, "OUT");
            return;
          }
        } else e.kind === "canvas" && t.button === 0 && this.editor.viewSelect(null);
        this.classList.add("panning"), this.editor.pointerDown({ kind: "canvas" }, this.local(t), { shift: !1, ctrl: !1, alt: !1, pan: !0 });
        return;
      }
      this.constEdit && this.commitConst();
      const n = e.kind === "port" && e.dir === "in" ? `p:${e.id}.${e.port}` : e.kind === "junction" || e.kind === "busgrip" ? `j:${e.net}` : e.kind === "lanegrip" ? `l:${e.key}` : e.kind === "sidegrip" ? `s:${e.side}:${e.key}` : e.kind === "block" ? `b:${e.id}` : e.kind === "wire" ? `w:${e.key}` : null;
      if (n && t.button === 0) {
        const c = n, h = performance.now();
        if (((l = this.lastPortClick) == null ? void 0 : l.key) === c && h - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, e.kind === "port" ? this.editor.toggleNegation(e.id, e.port) : e.kind === "junction" || e.kind === "busgrip" ? this.editor.resetBus(e.net) : e.kind === "lanegrip" ? this.editor.resetLane(e.key) : e.kind === "sidegrip" ? this.editor.resetSide(e.key, e.side) : e.kind === "block" ? this.requestEdit(e.id) : e.kind === "wire" && this.editor.deleteWire(e.key);
          return;
        }
        this.lastPortClick = { key: c, t: h };
      }
      if (e.kind === "inputs" && t.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.editor.pointerDown(e, this.local(t));
        return;
      }
      if (e.kind === "const" && t.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.editor.pointerDown(e, this.local(t)), this.startConstEdit(e.id, e.port);
        return;
      }
      const s = t.button === 1 || this.spaceDown;
      this.classList.toggle("panning", s), this.editor.pointerDown(e, this.local(t), { shift: t.shiftKey, ctrl: t.ctrlKey || t.metaKey, alt: t.altKey, pan: s });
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
    }, this.wheelRouter = new Xl(), this.onDragOver = (t) => {
      var e, n;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(fs) || (n = t.dataTransfer) != null && n.types.includes(ms)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var s, o;
      const e = (s = t.dataTransfer) == null ? void 0 : s.getData(ms);
      if (e && this.editor && !this.live) {
        t.preventDefault();
        try {
          const r = JSON.parse(e), a = this.editor.insertSnippet(r, this.local(t));
          this.dispatchEvent(new CustomEvent("yaac-snippet-inserted", { detail: { name: r.name, ids: a }, bubbles: !0, composed: !0 }));
        } catch {
        }
        this.focus();
        return;
      }
      const n = (o = t.dataTransfer) == null ? void 0 : o.getData(fs);
      !n || !this.editor || this.live || (t.preventDefault(), this.editor.addBlock(n, this.local(t)), this.focus());
    }, this.onKeyDown = (t) => {
      var r, a;
      const e = this.editor;
      if (!e || t.composedPath()[0] instanceof HTMLInputElement) return;
      this.autoFit = !1;
      const n = t.ctrlKey || t.metaKey, s = t.key.toLowerCase();
      let o = !0;
      if (!(this.live && t.key !== " " && s !== "f" && t.key !== "Escape")) {
        if (this.live && t.key === "Escape" && (this.forceEdit = null), t.key === " ")
          this.spaceDown = !0, this.classList.add("space");
        else if (t.key === "Delete" || t.key === "Backspace") e.deleteSelection();
        else if (t.key === "Escape")
          e.cancelGesture(), e.selection.clear(), e.wireSelection.clear(), this.requestUpdate();
        else if (n && s === "z" && !t.shiftKey) e.undo();
        else if (n && (s === "y" || s === "z" && t.shiftKey)) e.redo();
        else if (n && s === "a") e.selectAll();
        else if (n && (s === "c" || s === "x")) {
          const l = s === "c" ? e.copySelection() : e.cutSelection();
          l && ((r = navigator.clipboard) == null || r.writeText(JSON.stringify(l)).catch(() => {
          })), this.memo = l ? JSON.stringify(l) : this.memo;
        } else if (n && s === "v") {
          const l = this.memo;
          (((a = navigator.clipboard) == null ? void 0 : a.readText()) ?? Promise.reject()).then((c) => e.paste(c) || (l ? e.paste(l) : !1)).catch(() => l && e.paste(l));
        } else if ((t.key === "ArrowLeft" || t.key === "ArrowRight") && !n && !e.selection.size && e.busHandle())
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * W * (t.shiftKey ? 5 : 1));
        else if ((t.key === "ArrowUp" || t.key === "ArrowDown") && !n && !e.selection.size && e.laneHandle())
          e.shiftLane((t.key === "ArrowUp" ? -1 : 1) * W * (t.shiftKey ? 5 : 1));
        else if (t.key.startsWith("Arrow") && !n) {
          const l = t.shiftKey ? 5 : 1, c = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
          e.nudge(c[0] * l, c[1] * l);
        } else s === "f" && !n ? this.fit() : s === "a" && !n && !this.live ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : t.key === "Enter" && t.shiftKey && e.singleBlock ? e.openQuickAdd(e.singleBlock) : t.key === "Enter" && e.singleBlock ? this.requestEdit(e.singleBlock) : o = !1;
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
    var e, n, s;
    this.setTicking(!!this.live && this.live.timers.size > 0), t.has("live") && (this.classList.toggle("online", !!this.live), this.constEdit = null, this.live || (this.forceEdit = null), (e = this.editor) == null || e.cancelGesture()), t.has("editor") && ((n = this.unsub) == null || n.call(this), this.unsub = (s = this.editor) == null ? void 0 : s.onChange(() => this.schedule()));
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
    let e = null, n = null, s = null, o = !1;
    for (const r of t.composedPath()) {
      if (r instanceof SVGGElement && r.dataset.inputs && (s = Number(r.dataset.inputs)), r instanceof SVGGElement && r.dataset.const && (n = r.dataset.const), r instanceof SVGGElement && r.dataset.refjump && (o = !0), r instanceof SVGGElement && r.dataset.port && (e = { port: r.dataset.port, dir: r.dataset.dir }), r instanceof SVGGElement && r.dataset.wire) return { kind: "wire", key: r.dataset.wire };
      if (r instanceof SVGGElement && r.dataset.junction) return { kind: "junction", net: r.dataset.junction };
      if (r instanceof SVGGElement && r.dataset.busgrip) return { kind: "busgrip", net: r.dataset.busgrip };
      if (r instanceof SVGGElement && r.dataset.lanegrip) return { kind: "lanegrip", key: r.dataset.lanegrip };
      if (r instanceof SVGGElement && r.dataset.sidegrip)
        return { kind: "sidegrip", key: r.dataset.sidegrip, side: r.dataset.side === "a" ? "a" : "b" };
      if (r instanceof SVGGElement && r.dataset.frameresize) return { kind: "frameresize", id: r.dataset.frameresize };
      if (r instanceof SVGGElement && r.dataset.collapse) return { kind: "collapse", id: r.dataset.collapse };
      if (r instanceof SVGGElement && r.dataset.id)
        return n ? { kind: "const", id: r.dataset.id, port: n } : o ? { kind: "refjump", id: r.dataset.id } : s !== null ? { kind: "inputs", id: r.dataset.id, n: s } : e ? { kind: "port", id: r.dataset.id, ...e } : { kind: "block", id: r.dataset.id };
      if (r === this) break;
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
      const o = Math.max(14, Math.min(36, e.len - 8)), r = t.sideHandles().map((a) => {
        const l = Math.max(10, Math.min(36, a.len - 8));
        return B`<g class="bus-grip" data-sidegrip=${a.key} data-side=${a.side} transform="translate(${a.x} ${a.y})">
        <title>${d("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-l / 2 - 4} width="18" height=${l + 8}></rect>
        <rect class="pill" x="-4.5" y=${-l / 2} width="9" height=${l} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return B`${r}<g class="bus-grip lane" data-lanegrip=${e.key} transform="translate(${e.x} ${e.y})">
      <title>${d("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-o / 2 - 4} y="-9" width=${o + 8} height="18"></rect>
      <rect class="pill" x=${-o / 2} y="-4.5" width=${o} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const n = t.busHandle();
    if (!n) return "";
    const s = Math.max(14, Math.min(36, n.len - 8));
    return B`<g class="bus-grip" data-busgrip=${n.net} transform="translate(${n.x} ${n.y})">
      <title>${d("Drag sideways to move the vertical segment (arrow keys ←/→, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x="-9" y=${-s / 2 - 4} width="18" height=${s + 8}></rect>
      <rect class="pill" x="-4.5" y=${-s / 2} width="9" height=${s} rx="4.5"></rect>
      <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
  }
  /** Ask the panel to open the parameter dialog of a block. */
  requestEdit(t) {
    this.dispatchEvent(new CustomEvent("yaac-edit-block", { detail: { id: t }, bubbles: !0, composed: !0 }));
  }
  /** BOOL constants toggle on click, numeric ones open an inline input over the label. */
  startConstEdit(t, e) {
    const n = this.editor, s = zl(n.model, t, e);
    if (s) {
      if (s.type === "BOOL") {
        n.setConstant(t, e, !s.value) && this.requestTune(t);
        return;
      }
      if (s.type === "TEXT" || s.type === "DATA") return this.requestEdit(t);
      this.constEdit = { id: t, port: e, text: Te(s.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), n = _s(e);
    return e && n === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? n : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var h;
    const t = this.constEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), s = n && ht(n, U(e.model.catalog, n)).find((p) => p.dir === "in" && p.name === t.port);
    if (!t || !s) return "";
    const o = e.viewport.scale, r = e.viewport.toScreen({ x: s.x + ((h = n.neg) != null && h.includes(t.port) ? -11 : -7), y: s.y }), a = Math.max(18, Math.round(16 * o)), l = Math.max(56, Math.round(64 * o)), c = `left:${r.x - l}px;top:${r.y - a / 2}px;width:${l}px;height:${a}px;font-size:${Math.max(11, 10 * o)}px`;
    return b`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${c}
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
    var a, l, c;
    const n = this.editor.model.block(t), s = n && ((a = U(this.editor.model.catalog, n)) == null ? void 0 : a.outputs[e]);
    if (!s) return;
    const o = ((l = this.live) == null ? void 0 : l.forces.get(`${t}.${e}`)) ?? ((c = this.live) == null ? void 0 : c.value(t, e)), r = s === "BOOL" || o === null || o === void 0 ? "" : s === "TEXT" ? String(o) : s === "DATA" ? JSON.stringify(o) : Ne(o, s);
    this.forceEdit = { id: t, port: e, type: s, text: r, error: !1 }, s !== "BOOL" && this.updateComplete.then(() => {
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
    return B`${t.shownBlocks.map((e) => {
      const n = Object.entries(e.hand ?? {}).filter(([, r]) => r.on).map(([r]) => r);
      if (!n.length) return "";
      const { w: s } = kt(U(t.model.catalog, e), e.params), o = d("MANUAL");
      return B`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + s - 46} ${e.y - 16})">
        <title>${d("Manual mode: {ports}", { ports: n.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = zi(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const t = this.editor, e = t.quickAdd, n = e && t.model.block(e.id), s = n && U(t.model.catalog, n), o = s && ht(n, s).find((f) => f.dir === "out" && f.name === e.port), r = s == null ? void 0 : s.outputs[e.port];
    if (!e || !o || !r)
      return this.qaKey = "", "";
    const a = `${e.id}.${e.port}`;
    this.qaKey !== a && (this.qaKey = a, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var f;
      return (f = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : f.focus();
    }));
    const l = ql([...t.model.catalog.values()], r, this.qaText), c = Math.min(this.qaIndex, l.length - 1), h = (f) => {
      var g;
      f && (t.addAfter(f.type), t.quickAdd ? (g = this.renderRoot.querySelector(".quick-add input")) == null || g.focus() : this.focus());
    }, p = () => {
      t.closeQuickAdd(), this.focus();
    }, u = t.viewport.toScreen(o), m = Math.max(4, Math.min(u.x + 12, this.clientWidth - 256)), v = Math.max(4, Math.min(u.y + 10, this.clientHeight - 270));
    return b`<div class="quick-add" style="left:${m}px;top:${v}px" @pointerdown=${(f) => f.stopPropagation()}>
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        placeholder=${d("Next block…")} .value=${this.qaText}
        @input=${(f) => {
      this.qaText = f.target.value, this.qaIndex = 0;
    }}
        @blur=${() => t.quickAdd && p()}
        @keydown=${(f) => {
      if (f.stopPropagation(), f.key === "Escape") p();
      else if (f.key === "Enter") h(l[c]);
      else if (f.key === "ArrowDown") this.qaIndex = Math.min(c + 1, l.length - 1);
      else if (f.key === "ArrowUp") this.qaIndex = Math.max(c - 1, 0);
      else return;
      f.preventDefault();
    }} />
      ${l.length ? l.map((f, g) => b`<div class="qa-item ${g === c ? "sel" : ""}" @pointerdown=${(y) => y.preventDefault()}
              @click=${() => h(f)} @pointerenter=${() => this.qaIndex = g}>
              <b style="background:${f.color}">${tr(f)}</b><span>${f.title}</span><small>${f.type}</small></div>`) : b`<div class="qa-none">${this.qaText.trim() ? d("No block for {type} matches “{text}”", { type: r, text: this.qaText.trim() }) : d("No block takes {type}", { type: r })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var u, m, v;
    const t = this.forceEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), s = n && ht(n, U(e.model.catalog, n)).find((f) => f.dir === "out" && f.name === t.port);
    if (!t || !s) return "";
    const o = e.viewport.toScreen(s), r = (u = this.live) == null ? void 0 : u.forced(t.id, t.port), a = (m = n.hand) == null ? void 0 : m[t.port], l = this.sim && t.port === "OUT" && us(n.type), c = d(l ? "Set" : "Force"), h = `${t.id}.${t.port} = ${Ne((v = this.live) == null ? void 0 : v.value(t.id, t.port), t.type)}`, p = () => {
      const f = zi(t.text, t.type);
      f === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: f });
    };
    return b`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(f) => f.stopPropagation()}
      @keydown=${(f) => {
      f.stopPropagation(), f.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${h}</span>
      ${t.type === "BOOL" ? b`<button class="f" title=${d(l ? "Set the input to 1 (true)" : "Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${d(l ? "Set the input to 0 (false)" : "Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : b`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(f) => this.forceEdit = { ...t, text: f.target.value, error: !1 }}
              @keydown=${(f) => f.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${d(l ? "Set the input to this value" : "Force this value")} @click=${() => this.applyForceText()}>${c}</button>`}
      ${r ? b`<button title=${d("Remove force")} @click=${() => this.sendForce(null)}>${d("Release")}</button>` : ""}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : b`<span class="sep"></span>`}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : t.type === "BOOL" ? b`<button class="h" title=${d("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${d("Manual 1")}</button>
            <button class="h" title=${d("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${d("Manual 0")}</button>` : b`<button class="h" title=${d("Manual mode with the entered value (saved)")} @click=${p}>${d("Manual")}</button>`}
      ${a != null && a.on && !this.sim ? b`<button title=${d("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${d("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, n = new Map(e.blocks.map((o) => [o.id, o])), s = new Map(e.wires.map((o) => [`${o.to[0]}.${o.to[1]}`, o.from]));
    return B`${e.shownBlocks.map((o) => {
      const r = U(e.model.catalog, o);
      if (!r) return "";
      const { w: a, h: l } = kt(r, o.params), c = t.blockStatus(o.id), p = Object.keys(r.outputs).some((f) => t.forced(o.id, f)) ? "forced" : c === "invalid" || c === "error" ? c : "", u = t.errors.get(o.id), m = u ? pr(mt(u), 60) : "", v = p === "forced" ? d("Output forced") : p === "invalid" ? d("Invalid: input or output without a valid value") : p === "error" ? u ? mt(u) : d("Error in block") : "";
      return B`<g class="live">
        ${p ? B`<rect class="bstat ${p}" x=${o.x - 3} y=${o.y - 3} width=${a + 6} height=${l + 6} rx="10"><title>${v}</title></rect>` : ""}
        ${u ? B`<g class="block-err" transform="translate(${o.x} ${o.y - 34})"><title>${mt(u)}</title>
            <rect width=${m.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${m}</text></g>` : ""}
        ${ht(o, r).filter((f) => f.dir === "out").map((f) => {
        const g = r.outputs[f.name], y = t.value(o.id, f.name), x = t.forced(o.id, f.name), $ = t.hand(o.id, f.name), k = `${x ? "F " : $ ? "H " : ""}${Ne(y, g)}`, M = k.length * 5.8 + 8, P = `${g} ${g === "BOOL" ? vn(y) : ""} ${y == null ? "invalid" : ""} ${x ? "forced" : $ ? "hand" : ""}`;
        return B`<g class="live-val ${P}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${M} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${k}</text></g>`;
      })}
        ${o.type === "SEL" || o.type === "SEL_DATA" ? this.renderSelLive(o, r, t, s) : ""}
        ${ht(o, r).filter((f) => f.dir === "in").map((f) => {
        var w;
        const g = s.get(`${o.id}.${f.name}`);
        if (!g) return "";
        const y = r.inputs[f.name] ?? "REAL";
        let x = t.value(g[0], g[1]);
        y === "BOOL" && ((w = o.neg) != null && w.includes(f.name)) && typeof x == "boolean" && (x = !x);
        const $ = Ne(x, y), k = $.length * 5.8 + 8, M = n.get(g[0]), P = M && ht(M, U(e.model.catalog, M)).find((_) => _.dir === "out" && _.name === g[1]);
        if (P && Math.abs(P.y - f.y) < 1 && f.x - P.x < k + 70) return "";
        const q = `in ${y} ${y === "BOOL" ? vn(x) : ""} ${x == null ? "invalid" : ""}`;
        return B`<g class="live-val ${q}" pointer-events="none">
            <rect x=${f.x - 6 - k} y=${f.y - 17} width=${k} height="13" rx="4"></rect>
            <text x=${f.x - 2 - k} y=${f.y - 7.5}>${$}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, n = Date.now();
    return B`${e.shownBlocks.map((s) => {
      const o = t.timer(s.id, n), r = U(e.model.catalog, s);
      if (!o || !r) return "";
      const { w: a, h: l } = kt(r, s.params), c = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, h = wn(o.left), p = h.length * 5.8 + 20;
      return B`<g class="timer-live" pointer-events="none">
        <title>${d("Timer running: {left} of {pt} left", { left: wn(o.left), pt: wn(o.pt) })}</title>
        <rect class="track" x=${s.x + 3} y=${s.y + l - 4} width=${a - 6} height="2.5" rx="1.25"></rect>
        <rect class="bar" x=${s.x + 3} y=${s.y + l - 4} width=${(a - 6) * c} height="2.5" rx="1.25"></rect>
        <g transform="translate(${s.x + a - p} ${s.y - 17})">
          <rect width=${p} height="13" rx="4"></rect>
          <circle cx="7" cy="6.5" r="3.6"></circle><path d="M7 4.6V6.5L8.3 7.6"></path>
          <text x="14" y="9.5">${h}</text>
        </g></g>`;
    })}`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, n, s) {
    const o = ht(t, e).filter((v) => v.dir === "in" && /^IN\d+$/.test(v.name));
    if (!o.length) return "";
    const r = s.get(`${t.id}.K`), a = r ? n.value(r[0], r[1]) : t.params.K ?? e.input_defaults.K ?? 0, l = tc(a, o.length), c = o[l], h = Bo(e), p = t.x + h.x - ge * h.scale / 2, u = t.y + h.y - Be * h.scale / 2, m = o.length > 1 ? 4 + 8 * l / (o.length - 1) : 4;
    return B`<g class="sel-live" pointer-events="none">
      <text x=${c.x + 8} y=${c.y + 3.5}>${c.name}</text>
      <circle cx=${c.x} cy=${c.y} r="4"></circle>
      <g transform="translate(${p} ${u}) scale(${h.scale})">
        <path class="stub" d="M1 4H7" stroke-width=${1 / h.scale}></path>
        <path class="lever" style="d: path('M1 ${m}H7L16 8H23')" stroke-width=${1.8 / Math.sqrt(h.scale)}></path>
      </g></g>`;
  }
  /** The hop arcs are drawn in their own layer on top: they follow the hover of their wire. */
  hoverBridge(t, e) {
    this.renderRoot.querySelectorAll(".bridges [data-bridge]").forEach((n) => {
      n.dataset.bridge === t && n.classList.toggle("hover", e);
    });
  }
  /** A wire at a port its block type no longer has. */
  staleWire(t) {
    const e = this.editor.model, n = (s, o) => {
      var r, a, l;
      return !!((l = (a = e.catalog.get(((r = e.block(s)) == null ? void 0 : r.type) ?? "")) == null ? void 0 : a.stale) != null && l.includes(o));
    };
    return n(t.from[0], t.from[1]) || n(t.to[0], t.to[1]);
  }
  renderWires(t) {
    const e = this.editor, n = this.live, s = qo(t.lines), o = t.lines.map((c, h) => ({ l: c, d: Wa(c.pts, s[h]), gap: Ka(c.pts, s[h]) })).filter((c) => c.d), r = new Set(t.junctions.map((c) => `${c.x},${c.y}`)), a = (c) => e.selection.has(c.from[0]) || e.selection.has(c.to[0]), l = t.lines.map((c, h) => ({ l: c, i: h, flow: a(c.wire) }));
    return l.sort((c, h) => Number(c.flow) - Number(h.flow)), B`${Yn(
      l,
      ({ l: c }) => c.key,
      ({ l: c, i: h, flow: p }) => {
        const u = gi(c.pts, void 0, s[h], void 0, r), m = e.wireSelection.has(c.key), v = !!c.wire.delay, f = n && c.type === "BOOL" ? vn(n.value(c.wire.from[0], c.wire.from[1])) : "", g = this.staleWire(c.wire) ? "stale" : "";
        return B`<g class="wire-g ${c.type ?? ""} ${m ? "selected" : ""} ${p ? "flow" : ""} ${v ? "delay" : ""} ${f} ${g}" data-wire=${c.key}
          @mouseenter=${() => this.hoverBridge(c.key, !0)} @mouseleave=${() => this.hoverBridge(c.key, !1)}>
          <title>${c.key.replace(">", " → ")}${v ? ` (${d("feedback, delayed by 1 step")})` : ""}
${d("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${u}></path><path class="wire" d=${u}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${o.map((c) => c.gap).join("")}></path>${o.map(({ l: c, d: h }) => {
      const p = n && c.type === "BOOL" ? vn(n.value(c.wire.from[0], c.wire.from[1])) : "", u = e.wireSelection.has(c.key);
      return B`<g class="wire-g ${c.type ?? ""} ${u ? "selected" : ""} ${a(c.wire) ? "flow" : ""} ${c.wire.delay ? "delay" : ""} ${p}" data-bridge=${c.key}><path class="wire bridge" d=${h}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (c) => B`<g class="junction ${c.type ?? ""}" data-junction=${c.net}>
        <title>${d("Junction of {net} – drag to move, double-click: automatic", { net: c.net })}</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="7"></circle><circle class="dot" cx=${c.x} cy=${c.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const n = t.b.x >= t.a.x ? Do(t.a, t.b) : [t.a, t.b];
    return B`
      <g class="targets">
        ${t.targets.map(
      (s) => B`<circle class="target ${s.ok ? "ok" : "bad"}" cx=${s.x} cy=${s.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${gi(n)}></path>`;
  }
  render() {
    var m, v;
    const t = this.editor;
    if (!t) return b``;
    const e = t.viewport, n = t.dragOffset, s = t.marquee, o = W * 2 * e.scale, r = t.selection.list().join(","), a = t.wireSelection.list().join(","), l = t.layout(), c = t.wirePreview, h = new Set(t.wires.map((f) => `${f.to[0]}.${f.to[1]}`)), p = Mo(t.refs, t.model.plan), u = (f) => t.view.stand.has(f.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(zt(U(t.model.catalog, f), f.params)).filter((g) => !h.has(`${f.id}.${g}`) && !this.fed.has(`${f.id}.${g}`)));
    return b`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(f) => f.preventDefault()}>
        <defs>
          <pattern id="grid" width=${o} height=${o} patternUnits="userSpaceOnUse"
                   x=${(e.x % o + o) % o} y=${(e.y % o + o) % o}>
            <circle class="grid-dot" cx="1" cy="1" r=${e.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="frames">
            ${Se([t.model, t.model.version, r, t.sheet, (m = t.frameResize) == null ? void 0 : m.w, (v = t.frameResize) == null ? void 0 : v.h], () => {
      const f = t.frameResize;
      return Yn(
        t.shownBlocks.filter((g) => g.type === et),
        (g) => g.id,
        (g) => cr(g, t.selection.has(g.id), f && f.id === g.id ? f : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${Se([l, a, r, this.live, this.liveVersion], () => this.renderWires(l))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks">
            ${Se(
      [t.model, t.model.version, r, t.sheet, t.serverRefs],
      () => Yn(
        t.shownBlocks.filter((f) => f.type !== et),
        (f) => f.id,
        (f) => Ni(f, t.entryOf(f), t.selection.has(f.id), u(f), p.get(f.id))
      )
    )}
          </g>
          ${Se([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${Se([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var f;
      return (f = this.live) != null && f.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${Se([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${n ? B`<g class="drag" transform="translate(${n.dx} ${n.dy})" opacity="0.6">
                ${t.shownBlocks.filter((f) => n.ids.has(f.id)).map((f) => Ni(f, t.entryOf(f), !0))}
              </g>` : ""}
          ${c ? this.renderPreview(c, e.scale) : ""}
          ${s ? B`<rect class="marquee" x=${s.x} y=${s.y} width=${s.w} height=${s.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.blocks.length ? "" : b`<div class="empty"><div><b>${d("Empty plan")}</b>${d("Drag blocks here from the library")}</div></div>`}
      ${t.hint ? b`<div class="hint">${t.hint}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : this.renderQuickAdd()}
      <div class="zoom">
        <button title=${d("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${Z("minus", 16)}</button>
        <span class="pct">${Math.round(e.scale * 100)} %</span>
        <button title=${d("Zoom in")} @click=${() => this.zoomStep(1.25)}>${Z("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${d("Fit (F)")} @click=${() => this.fit()}>${Z("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var n;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (n = this.editor) == null || n.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
Ns.styles = jt`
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
    :host(.online) .block[data-type="SEL"] .glyph .main,
    :host(.online) .block[data-type="SEL_DATA"] .glyph .main { opacity: 0; }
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
    .port.TEXT .dot { fill: var(--yaac-textport); }
    .port.DATA .dot { fill: var(--yaac-data); }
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
    .wire-g.TEXT .wire { --wc: var(--yaac-textport); }
    .wire-g.DATA .wire { --wc: var(--yaac-data); }
    .preview.BOOL { stroke: var(--yaac-bool); }
    .preview.REAL, .preview.INT { stroke: var(--yaac-real); }
    .preview.TEXT { stroke: var(--yaac-textport); }
    .preview.DATA { stroke: var(--yaac-data); }
    .wire-g.delay .wire { stroke-dasharray: 6 4; }
    .wire.bridge { stroke-dasharray: none; }
    /* background-coloured band under each bridge: the crossing wire gets a small gap (no shadow, no filter) */
    .bridge-gap { fill: none; stroke: var(--yaac-bg); stroke-width: 4.5; stroke-linecap: butt; }
    .junction { cursor: ew-resize; }
    .junction .hit { fill: transparent; }
    .junction.BOOL .dot { fill: var(--yaac-bool); }
    .junction.REAL .dot, .junction.INT .dot { fill: var(--yaac-real); }
    .junction.TEXT .dot { fill: var(--yaac-textport); }
    .junction.DATA .dot { fill: var(--yaac-data); }
    .junction:hover .dot { r: 5px; }
    .wire-g:hover .wire, .wire-g.hover .wire { stroke-width: 3; --mix: 100%; }
    .wire-g.selected .wire { --wc: var(--yaac-accent); stroke-width: 3; --mix: 100%; }
    /* wires of the selected blocks: dashes running in signal direction */
    .wire-g.flow .wire { stroke-width: 2.5; --mix: 100%; stroke-dasharray: 6 4; animation: yaac-flow 0.5s linear infinite; }
    @keyframes yaac-flow { to { stroke-dashoffset: -10; } }
    @media (prefers-reduced-motion: reduce) { .wire-g.flow .wire { animation: none; } }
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
    .block-err rect { fill: var(--yaac-error); }
    .block-err text { font: 600 9.5px var(--yaac-font, system-ui, sans-serif); fill: #fff; }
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
let gt = Ns;
_t([
  L({ attribute: !1 })
], gt.prototype, "editor");
_t([
  L({ attribute: !1 })
], gt.prototype, "live");
_t([
  L({ type: Number })
], gt.prototype, "liveVersion");
_t([
  L({ type: Boolean })
], gt.prototype, "readonly");
_t([
  L({ type: Boolean })
], gt.prototype, "pick");
_t([
  L({ type: Boolean })
], gt.prototype, "sim");
_t([
  L({ attribute: !1 })
], gt.prototype, "fed");
_t([
  T()
], gt.prototype, "qaText");
_t([
  T()
], gt.prototype, "qaIndex");
_t([
  T()
], gt.prototype, "forceEdit");
_t([
  T()
], gt.prototype, "constEdit");
_t([
  T()
], gt.prototype, "timerTick");
customElements.define("yaac-canvas", gt);
var wc = Object.defineProperty, mn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && wc(t, e, s), s;
};
const ys = {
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
  convert: "Conversion",
  random: "Random",
  code: "Code"
};
function Sc(i, t = "") {
  const e = t.trim().toLowerCase(), n = /* @__PURE__ */ new Map();
  for (const s of Object.keys(ys)) n.set(s, []);
  for (const s of i) {
    const o = `${s.type} ${s.symbol} ${s.title} ${s.desc} ${d(ys[s.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (n.has(s.category) || n.set(s.category, []), n.get(s.category).push(s));
  }
  return [...n].filter(([, s]) => s.length);
}
const Mc = ["math_adv", "templates"];
function Ec(i, t) {
  const e = t.trim().toLowerCase(), n = i.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), s = (o, r) => o.name.localeCompare(r.name);
  return { templates: n.filter((o) => o.builtin).sort(s), own: n.filter((o) => !o.builtin) };
}
function os(i, t, e) {
  return !e.trim() && t.has(i);
}
const zs = class zs extends St {
  constructor() {
    super(...arguments), this.collapsed = new Set(Mc), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0";
  }
  toggleOpen() {
    this.closed = !this.closed, localStorage.setItem("yaac-lib", this.closed ? "0" : "1");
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
    return b`<div class="item snip" draggable="true"
        title=${`${t.name}
${t.desc ?? ""}
${d("{n} blocks – drag or click to insert", { n: t.blocks.length })}`}
        @click=${() => this.emit("yaac-snippet-insert", { id: t.id })}
        @dragstart=${(e) => {
      e.dataTransfer.setData(ms, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
    }}>
        <span class="sym snipsym ${t.builtin ? "tpl" : ""}">${t.blocks.length}</span>
        <span class="text"><span class="name">${t.name}</span><span class="type">${t.desc || "Snippet"}</span></span>
        ${t.builtin ? "" : b`<span class="del" title=${d("Delete snippet")} @click=${(e) => {
      e.stopPropagation(), this.emit("yaac-snippet-delete", { id: t.id });
    }}>×</span>`}
      </div>`;
  }
  render() {
    if (this.closed)
      return b`<button class="fold-btn" title=${d("Show blocks")} @click=${() => this.toggleOpen()}>»</button>
        <span class="vlabel" @click=${() => this.toggleOpen()}>${d("Blocks")}</span>`;
    const t = Sc(this.catalog, this.filter), { templates: e, own: n } = Ec(this.snippets, this.filter), s = os("templates", this.collapsed, this.filter);
    return b`
      <div class="top"><label class="search">
        ${Z("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${d("Search blocks")} .value=${this.filter}
               @input=${(o) => this.filter = o.target.value} />
      </label><button class="fold-btn" title=${d("Collapse blocks")} @click=${() => this.toggleOpen()}>«</button></div>
      <div class="list">
        ${e.length ? b`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${s ? "shut" : ""}">▾</span>${d("Templates")}<span>${e.length}</span>
            </h4>
            ${(s ? [] : e).map((o) => this.snippetItem(o))}` : ""}
        ${n.length ? b`<h4>Snippets<span>${n.length}</span></h4>
            ${n.map((o) => this.snippetItem(o))}` : ""}
        ${t.length || n.length || e.length ? "" : b`<div class="none">${d("Nothing found")}</div>`}
        ${t.map(
      ([o, r]) => b`
            <h4 class="fold" @click=${() => this.toggle(o)}>
              <span class="caret ${os(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${d(ys[o] ?? o)}<span>${r.length}</span>
            </h4>
            ${(os(o, this.collapsed, this.filter) ? [] : r).map(
        (a) => b`
                <div class="item" draggable="true" title=${`${a.title} (${a.type})
${a.desc}${$t(a.type) ? `
${d("Double-click: edit block type")}` : ""}`}
                     @dblclick=${() => $t(a.type) && this.emit("yaac-type-open", { id: a.type.slice(re.length) })}
                     @dragstart=${(l) => {
          l.dataTransfer.setData(fs, a.type), l.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${a.color}">${Rn(a.type) ? Ga(a.type) : tr(a)}</span>
                  <span class="text"><span class="name">${a.title || a.type}</span><span class="type">${a.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
zs.styles = jt`
    :host { display: flex; flex-direction: column; width: 236px; flex-shrink: 0;
      background: var(--yaac-surface); color: var(--yaac-text);
      border-right: 1px solid var(--yaac-border);
      font: 13px var(--yaac-font, system-ui, sans-serif); }
    :host([closed]) { width: 28px; align-items: center; padding: 6px 0; gap: 10px; overflow: hidden; }
    .top { display: flex; align-items: center; gap: 4px; margin: 12px 6px 4px 12px; }
    .search { position: relative; flex: 1; min-width: 0; color: var(--yaac-muted); }
    .fold-btn { height: 24px; min-width: 24px; padding: 0 4px; font-size: 14px; border: none; border-radius: 6px;
      background: transparent; color: var(--yaac-muted); cursor: pointer; }
    .fold-btn:hover { background: var(--yaac-surface-hover); color: var(--yaac-text); }
    .vlabel { writing-mode: vertical-rl; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
      color: var(--yaac-muted); cursor: pointer; }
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
let ie = zs;
mn([
  T()
], ie.prototype, "collapsed");
mn([
  L({ attribute: !1 })
], ie.prototype, "catalog");
mn([
  L({ attribute: !1 })
], ie.prototype, "snippets");
mn([
  T()
], ie.prototype, "filter");
mn([
  L({ type: Boolean, reflect: !0 })
], ie.prototype, "closed");
customElements.define("yaac-library", ie);
const Ac = ["number", "input_number"], _c = [...Ac, "climate", "light"], Oc = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], Cc = /* @__PURE__ */ new Set([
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
]), Tc = [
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
], Pc = ["sensor", "number", "input_number", "counter"], Nc = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function zc(i) {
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
function yr(i, t, e = "") {
  if (i.startsWith("weather.")) return !0;
  const n = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : Nc).some((s) => zc(n[s]));
}
function Bc(i, t) {
  const e = String(t.entity_id ?? ""), n = i[e];
  if (!e) return null;
  if (n && !yr(e, n, String(t.attribute ?? ""))) return d("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const s = t.hours_back, o = s === void 0 || s === "" ? 24 : Number(s), r = String(t.field || "temperature");
  return !e.startsWith("weather.") || !n || !(o > 0) || t.history_entity || r in (n.attributes ?? {}) ? null : d("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: r });
}
function Lc(i, t = "entity_id") {
  var o, r;
  if (!(t in i.params)) return null;
  if (((o = i.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (r = i.meta[t]) == null ? void 0 : r.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const n = Object.values(i.outputs), s = Object.values(i.inputs);
  return !s.length && n.length ? { dir: "in", type: n[0] } : s.length ? { dir: "out", type: s[0] } : null;
}
function Rc(i, t, e) {
  const n = i.split(".")[0];
  if (e.forecast) return yr(i, t);
  if (e.domains) return e.domains.includes(n);
  if (e.dir === "out" && e.type === "DATA") return !0;
  if (e.dir === "out") return (e.type === "BOOL" ? Oc : _c).includes(n);
  const s = t.state, o = s === "unavailable" || s === "unknown";
  return e.type === "BOOL" ? Tc.includes(n) || Cc.has(s) : Pc.includes(n) && o || s.trim() !== "" && Number.isFinite(Number(s));
}
function Ic(i, t, e = "", n = !1, s = 100) {
  var a, l;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), r = [];
  for (const c of Object.keys(i).sort()) {
    const h = i[c];
    if (t && !n && !Rc(c, h, t)) continue;
    const p = String(((a = h.attributes) == null ? void 0 : a.friendly_name) ?? ""), u = `${c} ${p}`.toLowerCase();
    if (o.every((m) => u.includes(m)) && (r.push({ id: c, name: p, state: h.state, unit: String(((l = h.attributes) == null ? void 0 : l.unit_of_measurement) ?? "") }), r.length >= s))
      break;
  }
  return r;
}
function Dc(i, t) {
  var e;
  return Object.keys(((e = i[t]) == null ? void 0 : e.attributes) ?? {}).filter((n) => n !== "friendly_name").sort();
}
const jn = jt`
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
  /* Python code block */
  .card.wide { width: min(760px, calc(100% - 32px)); position: relative; }
  .card.wide .body > * { flex-shrink: 0; }
  .port-add { align-self: flex-start; }
  .port-row { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
  .port-row .pname { flex: 1 1 8em; min-width: 6em; }
  .port-row select { width: auto; flex: 0 0 auto; }
  .port-row .pdef { flex: 1 1 8em; min-width: 5em; }
  .port-row button { padding: 0 10px; }
  .port-row .err { flex-basis: 100%; margin-top: 0; }
  .code-bar { display: flex; align-items: center; gap: 8px; }
  .code-bar .grow { flex: 1; }
  .code-bar .ok { font-size: 12px; color: var(--yaac-ok); }
  .code-errors { margin: 0; padding-left: 18px; }
  .code-errors a { color: inherit; font-weight: 600; }
  details.limits summary { cursor: pointer; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--yaac-muted); }
  details.limits[open] { display: flex; flex-direction: column; gap: 8px; }
  details.limits > button { align-self: flex-start; }
  .confirm { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; border-radius: 16px;
    background: color-mix(in srgb, #000 45%, transparent); }
  .confirm-card { width: min(440px, calc(100% - 32px)); padding: 16px 20px 0; border-radius: 14px; background: var(--yaac-surface);
    box-shadow: 0 12px 40px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); font-size: 13px; line-height: 1.45; }
  .confirm-card footer { padding: 12px 0 16px; border: none; }
`, Ri = "yaac-dialog-ghost";
var jc = Object.defineProperty, Os = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && jc(t, e, s), s;
};
class we extends St {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(Ri) === "1", this.drag = null, this.onHostDown = (t) => {
      t.composedPath()[0] === this && this.requestClose();
    }, this.onHeaderDown = (t) => {
      if (t.target.closest("button") || t.button !== 0) return;
      const e = t.currentTarget;
      e.setPointerCapture(t.pointerId), this.drag = { x: t.clientX, y: t.clientY, dx: this.dx, dy: this.dy };
      const n = (o) => {
        this.drag && (this.dx = this.drag.dx + o.clientX - this.drag.x, this.dy = this.drag.dy + o.clientY - this.drag.y);
      }, s = () => {
        this.drag = null, e.removeEventListener("pointermove", n), e.removeEventListener("pointerup", s);
      };
      e.addEventListener("pointermove", n), e.addEventListener("pointerup", s);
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
    return b`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${d("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(Ri, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
Os([
  T()
], we.prototype, "dx");
Os([
  T()
], we.prototype, "dy");
Os([
  T()
], we.prototype, "ghost");
var Hc = Object.defineProperty, Ve = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Hc(t, e, s), s;
};
const Bs = class Bs extends St {
  constructor() {
    super(...arguments), this.value = "", this.states = {}, this.entityRole = null, this.open = !1, this.all = !1, this.active = 0, this.typed = !1, this.place = () => {
      const t = this.renderRoot.querySelector(".list"), e = this.renderRoot.querySelector("input[type=text]");
      if (!t || !e) return;
      const n = e.getBoundingClientRect();
      t.style.left = t.style.top = "0px";
      const s = t.getBoundingClientRect();
      t.style.left = `${n.left - s.left}px`, t.style.top = `${n.bottom + 4 - s.top}px`, t.style.minWidth = `${n.width}px`, t.style.maxWidth = `${Math.max(n.width, window.innerWidth - n.left - 12)}px`;
    };
  }
  get options() {
    const t = this.value && this.states[this.value] && !this.typed ? "" : this.value;
    return Ic(this.states, this.entityRole, t, this.all, 100);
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
    return b`
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "" : "missing"} .value=${this.value} placeholder=${d("e.g. sensor.temperature")}
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${e ? "" : b`<div class="warn">${d("Entity does not exist in Home Assistant")}</div>`}
      ${this.open ? b`<div class="list" @pointerdown=${(n) => n.preventDefault()}>
            ${t.length ? t.map(
      (n, s) => b`<div class="opt ${s === this.active ? "active" : ""}" @click=${() => this.choose(n.id)}>
                    <span class="id">${n.id}</span><span class="state">${n.state}${n.unit ? ` ${n.unit}` : ""}</span>
                    <span class="name">${n.name}</span></div>`
    ) : b`<div class="empty">${d("No matching entity")}</div>`}
            ${this.entityRole ? b`<div class="foot"><span>${t.length >= 100 ? d("First 100 matches") : d("{n} matches", { n: t.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(n) => this.all = n.target.checked} />
                    ${d("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
Bs.styles = jt`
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
let qt = Bs;
Ve([
  L()
], qt.prototype, "value");
Ve([
  L({ attribute: !1 })
], qt.prototype, "states");
Ve([
  L({ attribute: !1 })
], qt.prototype, "entityRole");
Ve([
  T()
], qt.prototype, "open");
Ve([
  T()
], qt.prototype, "all");
Ve([
  T()
], qt.prototype, "active");
customElements.define("yaac-entity-picker", qt);
function Uc(i, t, e) {
  const n = [...new Set(i.map((a) => a.trim()).filter(Boolean))], s = t.trim().toLocaleLowerCase();
  if (!e || !s) return n;
  const o = [], r = [];
  for (const a of n) {
    const l = a.toLocaleLowerCase();
    l.startsWith(s) ? o.push(a) : l.includes(s) && r.push(a);
  }
  return [...o, ...r];
}
var Fc = Object.defineProperty, qe = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Fc(t, e, s), s;
};
const Ls = class Ls extends St {
  constructor() {
    super(...arguments), this.value = "", this.options = [], this.placeholder = "", this.inputClass = "", this.open = !1, this.active = 0, this.typed = !1, this.place = () => {
      const t = this.renderRoot.querySelector(".list"), e = this.renderRoot.querySelector("input");
      if (!t || !e) return;
      const n = e.getBoundingClientRect();
      t.style.left = t.style.top = "0px";
      const s = t.getBoundingClientRect();
      t.style.left = `${n.left - s.left}px`, t.style.top = `${n.bottom + 4 - s.top}px`, t.style.minWidth = `${n.width}px`;
    };
  }
  get shown() {
    return Uc(this.options, this.value, this.typed);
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
    const e = this.typed ? this.value.trim() : "", n = e ? t.toLocaleLowerCase().indexOf(e.toLocaleLowerCase()) : -1;
    return n < 0 ? t : b`${t.slice(0, n)}<b>${t.slice(n, n + e.length)}</b>${t.slice(n + e.length)}`;
  }
  render() {
    const t = this.open ? this.shown : [];
    return b`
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
      ${this.open ? b`<div class="list" role="listbox" @pointerdown=${(e) => e.preventDefault()}>
            ${t.length ? t.map(
      (e, n) => b`<div class="opt ${n === this.active ? "active" : ""} ${e === this.value.trim() ? "cur" : ""}" role="option"
                    @click=${() => this.choose(e)}>${this.label(e)}</div>`
    ) : b`<div class="empty">${this.options.length ? d("No match – the text is used as typed") : d("No suggestions")}</div>`}
          </div>` : ""}`;
  }
};
Ls.styles = jt`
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
let Wt = Ls;
qe([
  L()
], Wt.prototype, "value");
qe([
  L({ attribute: !1 })
], Wt.prototype, "options");
qe([
  L()
], Wt.prototype, "placeholder");
qe([
  L()
], Wt.prototype, "inputClass");
qe([
  T()
], Wt.prototype, "open");
qe([
  T()
], Wt.prototype, "active");
customElements.define("yaac-combo", Wt);
function Sn(i, t) {
  if (i.x0 === i.x1) return null;
  let e = i.y0 + (t - i.x0) * (i.y1 - i.y0) / (i.x1 - i.x0);
  return i.clamp && (e = Math.min(Math.max(e, Math.min(i.y0, i.y1)), Math.max(i.y0, i.y1))), e;
}
function Vc(i, t) {
  let e = Math.min(i.x0, i.x1), n = Math.max(i.x0, i.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), n = Math.max(n, t));
  const s = n - e || Math.abs(e) || 1, o = e - s * 0.25, r = n + s * 0.25, a = [o, r, i.x0, i.x1].map((p) => Sn(i, p)).filter((p) => p !== null);
  let l = Math.min(...a, i.y0, i.y1), c = Math.max(...a, i.y0, i.y1);
  const h = c - l || Math.abs(l) || 1;
  return l -= h * 0.1, c += h * 0.1, { xmin: o, xmax: r, ymin: l, ymax: c };
}
function Ii(i, t, e = 5) {
  const n = (t - i) / e;
  if (!(n > 0) || !Number.isFinite(n)) return [i];
  const s = 10 ** Math.floor(Math.log10(n)), o = [1, 2, 2.5, 5, 10].map((a) => a * s).find((a) => a >= n), r = [];
  for (let a = Math.ceil(i / o) * o; a <= t + o * 1e-9; a += o) r.push(Math.round(a / o) * o);
  return r;
}
var qc = Object.defineProperty, Cs = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && qc(t, e, s), s;
};
const Lt = 460, Ht = 230, Et = 44, Xt = 12, de = 10, he = 26, Rs = class Rs extends St {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return b`<div class="none">${d("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = Vc(t, this.live), n = (u) => Et + (u - e.xmin) / (e.xmax - e.xmin) * (Lt - Et - Xt), s = (u) => de + (1 - (u - e.ymin) / (e.ymax - e.ymin)) * (Ht - de - he), r = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((u) => `${n(u)},${s(Sn(t, u))}`).join(" "), a = (u) => Ne(u, "REAL"), l = (u, m, v) => {
      const f = v.length * 6.2 + 10, g = Math.min(Math.max(u + 8, Et), Lt - Xt - f), y = Math.max(m - 22, de);
      return B`<g class="lbl"><rect x=${g} y=${y} width=${f} height="17" rx="5"></rect><text x=${g + 5} y=${y + 12.5}>${v}</text></g>`;
    }, c = this.hoverX, h = c === null ? null : Sn(t, c), p = this.live === void 0 ? null : Sn(t, this.live);
    return b`<svg viewBox="0 0 ${Lt} ${Ht}"
      @pointermove=${(u) => {
      const m = u.currentTarget.getBoundingClientRect(), v = (u.clientX - m.left) / m.width * Lt;
      this.hoverX = v < Et || v > Lt - Xt ? null : e.xmin + (v - Et) / (Lt - Et - Xt) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${Ii(e.xmin, e.xmax, 6).map((u) => B`<line class="grid" x1=${n(u)} x2=${n(u)} y1=${de} y2=${Ht - he}></line>
        <text class="tick" x=${n(u)} y=${Ht - he + 14} text-anchor="middle">${a(u)}</text>`)}
      ${Ii(e.ymin, e.ymax, 5).map((u) => B`<line class="grid" x1=${Et} x2=${Lt - Xt} y1=${s(u)} y2=${s(u)}></line>
        <text class="tick" x=${Et - 5} y=${s(u) + 3.5} text-anchor="end">${a(u)}</text>`)}
      <line class="axis" x1=${Et} x2=${Lt - Xt} y1=${Ht - he} y2=${Ht - he}></line>
      <line class="axis" x1=${Et} x2=${Et} y1=${de} y2=${Ht - he}></line>
      <text class="tick" x=${Lt - Xt} y=${Ht - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${de + 8}>OUT</text>
      <polyline class="curve" points=${r}></polyline>
      <circle class="pt" cx=${n(t.x0)} cy=${s(t.y0)} r="4"></circle>
      <circle class="pt" cx=${n(t.x1)} cy=${s(t.y1)} r="4"></circle>
      ${p !== null && this.live !== void 0 ? B`<circle class="live" cx=${n(this.live)} cy=${s(p)} r="5.5"><title>${d("current")}</title></circle>
            ${c === null ? l(n(this.live), s(p), `IN ${a(this.live)} → ${a(p)}`) : ""}` : ""}
      ${c !== null && h !== null ? B`<line class="cross" x1=${n(c)} x2=${n(c)} y1=${de} y2=${Ht - he}></line>
            <line class="cross" x1=${Et} x2=${Lt - Xt} y1=${s(h)} y2=${s(h)}></line>
            <circle class="hit" cx=${n(c)} cy=${s(h)} r="3.5"></circle>
            ${l(n(c), s(h), `${a(c)} → ${a(h)}`)}` : ""}
    </svg>`;
  }
};
Rs.styles = jt`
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
let je = Rs;
Cs([
  L({ attribute: !1 })
], je.prototype, "cfg");
Cs([
  L({ attribute: !1 })
], je.prototype, "live");
Cs([
  T()
], je.prototype, "hoverX");
customElements.define("yaac-scale-chart", je);
function Wc(i) {
  return i.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, n = ""] = t.split("=", 2), s = e.trim().split(/\s+/), o = s.pop() ?? "";
    return { days: s.join(" "), time: o, value: n.trim() };
  });
}
function rs(i) {
  return i.filter((t) => t.time.trim()).map((t) => ({ ...t, key: Kc(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function Kc(i) {
  const [t, e = "0"] = i.split(":"), n = Number(t) * 60 + Number(e);
  return Number.isFinite(n) ? n : 9999;
}
function zn(i) {
  return i === "BOOL" || i === "REAL" || i === "INT";
}
function Gc(i, t, e, n) {
  var f;
  const s = i.block(t), o = s && i.catalog.get(s.type);
  if (!s || !(o != null && o.code) || !e.params) return { patch: e, remove: [], add: [] };
  const r = Ss(o, e.params), a = (g, y) => y in n[g] ? n[g][y] : y, l = [], c = [];
  for (const g of i.plan.wires) {
    if (g.to[0] !== t && g.from[0] !== t) continue;
    const y = g.to[0] === t ? a("in", g.to[1]) : g.to[1], x = g.from[0] === t ? a("out", g.from[1]) : g.from[1], $ = g.from[0] === t ? x === null ? void 0 : r.outputs[x] : Yt(i, g.from[0], g.from[1], "out"), k = g.to[0] === t ? y === null ? void 0 : r.inputs[y] : Yt(i, g.to[0], g.to[1], "in");
    y === null || x === null || !$ || !k || !As($, k) ? l.push(g) : (y !== g.to[1] || x !== g.from[1]) && (l.push(g), c.push({ ...structuredClone(g), from: [g.from[0], x], to: [g.to[0], y] }));
  }
  const h = { ...e }, p = (e.neg ?? s.neg ?? []).flatMap((g) => {
    const y = a("in", g);
    return y !== null && r.inputs[y] === "BOOL" ? [y] : [];
  });
  (p.length || (f = s.neg) != null && f.length) && (h.neg = p);
  const u = (g, y) => {
    if (!g) return;
    const x = {};
    for (const [$, k] of Object.entries(g)) {
      const M = a("out", $), P = M === null ? void 0 : r.outputs[M], q = P && y(P, k);
      M !== null && q && (x[M] = q);
    }
    return x;
  }, m = u(e.expose ?? s.expose, (g, y) => zn(g) ? y : null);
  m && (h.expose = m);
  const v = u(e.hand ?? s.hand, (g, y) => zn(g) ? y : y.on ? { ...y, ha: !1 } : null);
  return v && (h.hand = v), { patch: h, remove: l, add: c };
}
var Xc = Object.defineProperty, Hn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Xc(t, e, s), s;
};
const Is = class Is extends St {
  constructor() {
    super(...arguments), this.value = "", this.errors = [], this.loaded = !1, this.failed = !1, this.editor = null;
  }
  firstUpdated() {
    import("./yaac-code-mirror-BMfQqm_a.js").then(({ createCodeEditor: t }) => {
      if (!this.isConnected) return;
      const e = this.renderRoot.querySelector(".host");
      this.editor = t(e, this.value, (n) => this.emit(n)), this.editor.setErrors(this.errors), this.loaded = !0;
    }).catch(() => this.failed = !0);
  }
  updated(t) {
    var e, n;
    t.has("errors") && ((e = this.editor) == null || e.setErrors(this.errors)), t.has("value") && ((n = this.editor) == null || n.setValue(this.value));
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this.editor) == null || t.destroy(), this.editor = null;
  }
  /** Put the cursor on ``line`` (from the error list). */
  goto(t) {
    var e;
    (e = this.editor) == null || e.goto(t);
  }
  emit(t) {
    this.value = t, this.dispatchEvent(new CustomEvent("change", { detail: { value: t } }));
  }
  render() {
    return this.failed ? b`<textarea spellcheck="false" .value=${this.value} @input=${(t) => this.emit(t.target.value)}
        @keydown=${(t) => {
      if (t.key !== "Tab") return;
      t.preventDefault();
      const e = t.target;
      e.setRangeText("    ", e.selectionStart, e.selectionEnd, "end"), this.emit(e.value);
    }}></textarea>` : b`<div class="host"></div>${this.loaded ? "" : b`<div class="loading">${d("Loading editor…")}</div>`}`;
  }
};
Is.styles = jt`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let ke = Is;
Hn([
  L()
], ke.prototype, "value");
Hn([
  L({ attribute: !1 })
], ke.prototype, "errors");
Hn([
  T()
], ke.prototype, "loaded");
Hn([
  T()
], ke.prototype, "failed");
customElements.define("yaac-code-editor", ke);
var Jc = Object.defineProperty, ct = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Jc(t, e, s), s;
};
const Ae = {
  time_ms: () => d("Time per run [ms]"),
  strikes: () => d("Slow runs in a row before switching off"),
  off_ms: () => d("Switch off at once above [ms]"),
  loops: () => d("Loop iterations and calls per run"),
  chars: () => d("Code length [characters]"),
  ports: () => d("Inputs and outputs (each)")
}, as = {
  skip: () => d("skip the run (outputs invalid)"),
  none: () => d("run with None"),
  last: () => d("last valid value"),
  default: () => d("default value")
}, ls = {
  name: () => d("A Python name, not starting with _ and not reserved"),
  twice: () => d("Name used twice"),
  default: () => d("Default does not fit the type")
}, Ds = class Ds extends we {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.liveInputs = {}, this.typeActions = !1, this.codePolicy = null, this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !this.multiline(t.composedPath()[0])) && (t.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = Oi(this.entry, this.block.params);
    const t = this.block.params, e = {};
    for (const o of this.fields) {
      const r = Object.prototype.hasOwnProperty.call(t, o.key), a = r ? t[o.key] : o.default;
      o.kind === "bool" ? e[o.key] = !!a : o.kind === "json" ? e[o.key] = r ? xi(a) : "" : o.kind === "optional" ? e[o.key] = a == null ? "" : o.type === "BOOL" ? String(!!a) : Te(a) : o.kind === "number" ? e[o.key] = r ? Te(a) : "" : e[o.key] = String(a ?? "");
    }
    this.raw = e;
    const n = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(t, o.key));
    this.fields.some((o) => o.kind === "json") && Ya().then(() => {
      const o = { ...this.raw };
      for (const r of n) o[r.key] === JSON.stringify(t[r.key]) && (o[r.key] = xi(t[r.key]));
      this.raw = o;
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1;
    const s = this.entry.code;
    if (s) {
      this.code = String(t.code ?? this.entry.params.code ?? ""), this.portsBefore = sl("ports" in t ? t : this.entry.params, s.reserved), this.ports = this.portsBefore;
      const o = Jo(s, t.limits);
      this.limits = Object.fromEntries(Object.entries(o).map(([r, a]) => [r, String(a)]));
      for (const r of this.portsBefore.in) r.name in t && (e[r.name] = this.rawConst(r, t[r.name]));
      this.raw = e;
    }
    this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  /** Enter inserts a line break here instead of applying (text areas, the code editor). */
  multiline(t) {
    return t instanceof HTMLTextAreaElement || t instanceof HTMLElement && t.isContentEditable;
  }
  /** Fields shown now: for code blocks the constants of the edited inputs. */
  currentFields() {
    if (!this.entry.code) return this.fields;
    const t = Ss(this.entry, { ports: Je(this.ports) });
    return Oi(t, {}).filter((e) => e.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((t) => t.from !== void 0 && this.wired.has(t.from)).map((t) => t.name)) : this.wired;
  }
  rawConst(t, e) {
    return t.type === "BOOL" ? !!e : e == null ? "" : t.type === "DATA" ? JSON.stringify(e) : t.type === "TEXT" ? String(e) : Te(e);
  }
  parsed() {
    return this.currentFields().map((t) => ({ f: t, r: Ci(t, this.rawOf(t)) }));
  }
  apply(t = !1) {
    var h, p;
    const e = this.parsed();
    if (e.some(({ r: u }) => !u.ok) || this.idProblem() || this.codeProblems()) return;
    const n = this.entry.code, s = n ? this.limitValues() : {};
    if (n && !t && pl(n, this.block.params.limits, s)) {
      this.confirmLimits = !0;
      return;
    }
    const o = ve in this.block.params ? { [ve]: this.block.params[ve] } : {};
    n && (o.code = this.code, o.ports = Je(this.ports), o.limits = Oe(n, s));
    const r = this.wiredNow();
    for (const { f: u, r: m } of e)
      u.input && r.has(u.key) ? u.key in this.block.params && (o[u.key] = this.block.params[u.key]) : m.ok && m.value !== void 0 && (o[u.key] = m.value);
    const a = {};
    for (const [u, m] of Object.entries(this.expose)) {
      const v = {};
      (h = m.name) != null && h.trim() && (v.name = m.name.trim()), (p = m.unit) != null && p.trim() && (v.unit = m.unit.trim()), a[u] = v;
    }
    const l = {};
    for (const [u, m] of Object.entries(this.hand)) (m.on || m.ha) && (l[u] = { on: m.on, value: m.value, ha: !!m.ha });
    const c = { id: this.blockId.trim(), params: o, comment: this.comment.trim(), expose: a, hand: l };
    this.entry.retain && (c.retain = this.retain), n && (c.portMap = cl(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: c }));
  }
  idProblem() {
    const t = this.blockId.trim();
    return t === this.block.id || !this.idError ? null : this.idError(t);
  }
  renderId() {
    if (!this.idError) return b`${this.block.id}`;
    const t = this.idProblem();
    return b`<input type="text" class="id ${t ? "bad" : ""}" .value=${this.blockId} size=${Math.max(4, this.blockId.length)}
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
    const n = this.rawOf(t), s = t.input && this.wiredNow().has(t.key), o = (c) => this.set(t.key, c.target.value), r = (c) => this.set(t.key, c.detail.value);
    if (t.kind === "entity")
      return b`<yaac-entity-picker .value=${String(n)} .states=${this.states} .entityRole=${Lc(this.entry, t.key)}
        @change=${(c) => this.set(t.key, c.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return b`<label class="check"><input type="checkbox" .checked=${!!n} ?disabled=${s}
        @change=${(c) => this.set(t.key, c.target.checked)} />${d(n ? "1 (on)" : "0 (off)")}</label>`;
    if (t.kind === "choice")
      return b`<select .value=${String(n)} @change=${o}>
        ${t.meta.options.map((c) => b`<option value=${c} ?selected=${c === String(n)}>${c}</option>`)}</select>`;
    if (t.kind === "optional" && t.type === "BOOL")
      return b`<select .value=${String(n)} @change=${o}>
        <option value="" ?selected=${n === ""}>${d("empty: hold last value")}</option>
        <option value="false" ?selected=${n === "false"}>${d("0 (off)")}</option>
        <option value="true" ?selected=${n === "true"}>${d("1 (on)")}</option></select>`;
    if (this.entry.category === "ref" && t.key === "name")
      return b`<yaac-combo placeholder=${d("e.g. setpoint_living")} .value=${String(n)} .options=${this.refNames} @change=${r}></yaac-combo>`;
    if (t.kind === "text" && ((l = t.meta.suggest) != null && l.length))
      return b`<yaac-combo .value=${String(n)} .options=${t.meta.suggest} @change=${r}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const c = Wc(String(n)), h = (u, m, v) => this.set(t.key, rs(c.map((f, g) => g === u ? { ...f, [m]: v } : f))), p = (u, m, v, f) => b`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${f}" placeholder=${v} .value=${c[u][m]} @change=${(g) => h(u, m, g.target.value)} />`;
      return b`<div class="program">
        ${c.map(
        (u, m) => b`<div class="prow">
            ${p(m, "days", d("daily"), "7em")} ${p(m, "time", "06:00", "4.5em")} = ${p(m, "value", "0", "4em")}
            <button type="button" title=${d("Delete row")} @click=${() => this.set(t.key, rs(c.filter((v, f) => f !== m)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, rs([...c, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${d("Switch point")}</button>
        ${e ? b`<input type="text" class="bad" .value=${String(n)} @input=${o} />` : R}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const c = String(this.raw.entity_id ?? "");
      return b`<yaac-combo .value=${String(n)} placeholder=${d("empty = state")} .options=${Dc(this.states, c)} @change=${r}></yaac-combo>`;
    }
    const a = t.kind === "optional" ? d("empty: hold last value") : t.kind === "number" || t.kind === "json" ? d("Default {value}", { value: Te(t.default) }) : "";
    return t.kind === "json" ? b`<textarea rows=${Math.min(10, Math.max(2, String(n).split(`
`).length + 1))} spellcheck="false" class=${e ? "bad" : ""} .value=${String(n)} placeholder=${s ? d("wired") : a}
        ?disabled=${s} @input=${o}></textarea>` : b`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(n)} placeholder=${s ? d("wired") : a} ?disabled=${s} @input=${o} />`;
  }
  renderField(t, e) {
    const n = t.meta.unit ? b` <span class="unit">[${t.meta.unit}]</span>` : R;
    return b`<div class="row">
      <label title=${t.key}>${Pt(this.entry, t.key)}${n}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? b`<div class="err">${e}</div>` : R}
        ${t.desc || t.type === "DATA" || t.type === "TEXT" ? b`<div class="help">${t.desc || (t.type === "DATA" ? d("JSON or YAML value, e.g. brightness_pct: 40") : d("Text"))}${t.input && this.wiredNow().has(t.key) ? ` · ${d("wired")}` : ""}</div>` : R}
      </div>
    </div>`;
  }
  setExpose(t, e) {
    const n = { ...this.expose };
    e ? n[t] = e : delete n[t], this.expose = n;
  }
  /** Outputs published as HA sensors: checkbox, optional name and unit (unit only for numbers). */
  renderExpose() {
    const t = Object.entries(this.entry.outputs).filter(([, n]) => zn(n));
    if (!t.length || this.entry.type.startsWith("OUT_")) return R;
    const e = (n, s, o) => {
      var r;
      return b`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((r = this.expose[n]) == null ? void 0 : r[s]) ?? ""} placeholder=${o}
      @input=${(a) => this.setExpose(n, { ...this.expose[n], [s]: a.target.value })} />`;
    };
    return b`<h3>${d("Expose as HA sensor")}</h3>
      ${t.map(([n, s]) => {
      const o = n in this.expose;
      return b`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(r) => this.setExpose(n, r.target.checked ? {} : null)} />${Pt(this.entry, n)}</label>
          <div>
            ${o ? b`${e(n, "name", d("Name (empty = plan, block, output)"))}
                  ${s === "BOOL" ? R : e(n, "unit", d("Unit, e.g. °C"))}
                  <div class="help">${s === "BOOL" ? "binary_sensor" : "sensor"}, ${d("entity ID follows the name")}</div>` : b`<div class="help">${s}</div>`}
          </div>
        </div>`;
    })}`;
  }
  setHand(t, e) {
    const n = this.entry.outputs[t], s = this.hand[t] ?? { on: !1, value: n === "BOOL" ? !1 : 0, ha: !1 };
    this.hand = { ...this.hand, [t]: { ...s, ...e } };
  }
  /** Keep the state (timer, latch, ramp ...) across a Home Assistant restart; only blocks with a state. */
  renderRetain() {
    return this.entry.retain ? b`<h3>${d("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(t) => this.retain = t.target.checked} />${d("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? d("Continues where it stopped (time while HA is off does not count)") : d("Starts from scratch after a restart")}</div>` : R;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs).filter(([, e]) => zn(e));
    return t.length ? b`<h3>${d("Manual mode")}</h3>
      ${t.map(([e, n]) => {
      const s = this.hand[e], o = n === "BOOL" ? b`<label class="check"><input type="checkbox" .checked=${!!(s != null && s.value)}
                @change=${(r) => this.setHand(e, { value: r.target.checked })} />${d("Manual value 1")}</label>` : b`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(s == null ? void 0 : s.value) === null || (s == null ? void 0 : s.value) === void 0 ? "" : String(s.value)} placeholder=${d("Manual value")}
                @input=${(r) => {
        const a = parseFloat(r.target.value);
        this.setHand(e, { value: Number.isFinite(a) ? a : 0 });
      }} />`;
      return b`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(s != null && s.on)}
            @change=${(r) => this.setHand(e, { on: r.target.checked })} />${Pt(this.entry, e)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(s != null && s.ha)}
              @change=${(r) => this.setHand(e, { ha: r.target.checked })} />${d("Controllable in HA")}</label>
            <div class="help">${s != null && s.on ? d("Output is at the manual value") : d("Automatic")}${s != null && s.ha ? ` · ${d("switch “… Manual” + {kind} “… Manual value”", { kind: n === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : R;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const n = this.liveInputs[e];
      if (this.wired.has(e) && typeof n == "number") return n;
      const s = this.fields.find((a) => a.key === e), o = s ? Ci(s, this.raw[e]) : null, r = o != null && o.ok && typeof o.value == "number" ? o.value : Number((s == null ? void 0 : s.default) ?? 0);
      return Number.isFinite(r) ? r : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return b`<h3>${d("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">${d("Hover over the chart: IN → OUT.")} ${typeof t == "number" ? d("Green dot: current value.") : ""}</div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? Bc(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), n = new Map(e.map(({ f: c, r: h }) => [c.key, h.ok ? void 0 : h.error])), s = this.fields.filter((c) => !c.input), o = this.fields.filter((c) => c.input), r = this.idProblem(), a = this.wiredNow(), l = !!r || this.codeProblems() || e.some(({ f: c, r: h }) => !h.ok && !(c.input && a.has(c.key)));
    return b`
      <div class="card ${t.code ? "wide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${d("Properties {id}", { id: this.block.id })} @pointerdown=${(c) => c.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${t.desc ? b`<p class="desc">${t.desc}</p>` : R}
          ${r ? b`<p class="err">${r}</p>` : R}
          ${this.blockId.trim() !== this.block.id && !r && Object.keys(this.block.expose ?? {}).length ? b`<p class="warn">${d("Exposed outputs of this block become new HA entities after renaming.")}</p>` : R}
          ${this.warning() ? b`<p class="warn">${this.warning()}</p>` : R}
          ${t.code ? this.renderCode() : R}
          ${s.length ? b`<h3>${d("Parameters")}</h3>${s.map((c) => this.renderField(c, n.get(c.key)))}` : R}
          ${o.length ? b`<h3>${d("Constants at inputs")}</h3>${o.map((c) => this.renderField(c, n.get(c.key)))}` : R}
          ${t.type === "SCALE" ? this.renderScale() : R}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${t.type === "NOTE" ? d("Text") : t.type === "FRAME" ? d("Title") : d("Comment")}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2}
            placeholder=${t.type === "NOTE" ? d("Text of the note") : t.type === "FRAME" ? d("e.g. Outdoor temperature") : d("Shown below the block")} .value=${this.comment}
            @input=${(c) => this.comment = c.target.value}></textarea>
        </div>
        <footer>
          ${this.typeActions && t.type === "FRAME" ? b`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${d("Save as block type…")}</button>` : R}
          ${this.typeActions && $t(t.type) ? b`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${d("Edit block type")}</button>` : R}
          <button @click=${() => this.close()}>${d("Cancel")}</button>
          <button class="primary" ?disabled=${l} @click=${() => this.apply()}>${d("Apply")}</button>
        </footer>
        ${this.confirmLimits ? this.renderLimitConfirm() : R}
      </div>`;
  }
  // -- Python code block ---------------------------------------------------------
  limitValues() {
    return Object.fromEntries(Object.entries(this.limits).map(([t, e]) => [t, Number(e.trim().replace(",", "."))]));
  }
  /** Ports, limits or code length are not acceptable (Apply is disabled). */
  codeProblems() {
    const t = this.entry.code;
    if (!t) return !1;
    const e = this.limitValues();
    return wi(t, e).size || ns(this.ports, t.reserved).size || this.ports.in.length > e.ports || this.ports.out.length > e.ports ? !0 : Si(this.code) > e.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(t) {
    this.ports = t, this.code = Qo(this.code, Je(t));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(t, e) {
    const n = ol(this.ports, t, e);
    n !== this.ports && (this.ports = n, this.code = vl(this.code, Je(n), t, n[t][n[t].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(t, e) {
    var o;
    const n = this.nameBefore;
    this.nameBefore = null;
    const s = (o = this.ports[t][e]) == null ? void 0 : o.name;
    !n || !s || n === s || ns(this.ports, this.entry.code.reserved).has(`${t}:${e}`) || (this.code = ml(this.code, n, s));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(t, e, n) {
    const s = this.ports[t][e];
    if (t === "in" && s.name in this.raw && (n.name !== void 0 && n.name !== s.name || n.type && n.type !== s.type)) {
      const o = { ...this.raw };
      (!n.type || n.type === s.type) && (o[n.name] = o[s.name]), delete o[s.name], this.raw = o;
    }
    this.setPorts(al(this.ports, t, e, n));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(t) {
    return this.raw[t.key] ?? (t.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const t = { code: this.code, ports: Je(this.ports), limits: Oe(this.entry.code, this.limitValues()) };
        this.checkErrors = (await this.codeCheck(t)).errors;
      } catch (t) {
        this.checkErrors = [String(t.message ?? t)];
      } finally {
        this.checking = !1;
      }
    }
  }
  renderPortRow(t, e, n, s) {
    var h;
    const o = this.entry.code, r = this.ports[t], a = (p) => this.changePort(t, n, p), l = t === "in" && e.invalid === "default", c = (p) => {
      const u = dl(e.type, p);
      a({ default: u.ok ? u.value : p });
    };
    return b`<div class="prow port-row">
      <input type="text" class="pname ${s === "name" || s === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${d("Name")} .value=${e.name} @input=${(p) => a({ name: p.target.value.trim() })}
        @focus=${() => this.nameBefore = e.name} @change=${() => this.finishRename(t, n)} />
      <select aria-label=${d("Type")} .value=${e.type} @change=${(p) => a({ type: p.target.value })}>
        ${o.types.map((p) => b`<option value=${p} ?selected=${p === e.type}>${p}</option>`)}
      </select>
      ${t === "in" ? b`<select aria-label=${d("Invalid value")} title=${d("What an invalid input value does")} .value=${e.invalid ?? "skip"}
            @change=${(p) => a({ invalid: p.target.value })}>
            ${o.invalid.map((p) => {
      var u;
      return b`<option value=${p} ?selected=${p === (e.invalid ?? "skip")}>${((u = as[p]) == null ? void 0 : u.call(as)) ?? p}</option>`;
    })}
          </select>` : R}
      ${l ? b`<input type="text" class="pdef ${s === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${d("Default value")} placeholder=${d("Default value")} .value=${hl(e.type, e.default)}
            @change=${(p) => c(p.target.value)} />` : R}
      <button type="button" title=${d("Move up")} ?disabled=${n === 0} @click=${() => this.setPorts(ki(this.ports, t, n, -1))}>↑</button>
      <button type="button" title=${d("Move down")} ?disabled=${n === r.length - 1} @click=${() => this.setPorts(ki(this.ports, t, n, 1))}>↓</button>
      <button type="button" title=${d("Remove")} @click=${() => this.setPorts(rl(this.ports, t, n))}>✕</button>
      ${s ? b`<div class="err">${((h = ls[s]) == null ? void 0 : h.call(ls)) ?? s}</div>` : R}
    </div>`;
  }
  renderPorts(t) {
    const e = this.entry.code, n = this.limitValues().ports || e.limits.ports, s = ns(this.ports, e.reserved), o = this.ports[t];
    return b`<h3>${d(t === "in" ? "Inputs" : "Outputs")}</h3>
      ${o.map((r, a) => this.renderPortRow(t, r, a, s.get(`${t}:${a}`)))}
      ${o.length > n ? b`<div class="err">${d("At most {n}", { n })}</div>` : R}
      <button type="button" class="port-add" ?disabled=${o.length >= n} @click=${() => this.addPortTo(t, n)}>
        + ${d(t === "in" ? "Input" : "Output")}</button>`;
  }
  renderLimits() {
    const t = this.entry.code, e = this.limitValues(), n = wi(t, e), s = Object.keys(Oe(t, e)).length;
    return b`<details class="limits" ?open=${s > 0 || n.size > 0}>
      <summary>${d("Limits")}${s ? ` (${d("{n} changed", { n: s })})` : ""}</summary>
      ${Object.keys(t.limits).map((o) => {
      var a;
      const r = n.get(o);
      return b`<div class="row">
          <label>${((a = Ae[o]) == null ? void 0 : a.call(Ae)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${r ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(l) => this.limits = { ...this.limits, [o]: l.target.value }} />
            ${r ? b`<div class="err">${r === "below" ? d("Must not be below the time per run") : d("{min} to {max}", { min: t.min[o], max: t.max[o] })}</div>` : R}
            <div class="help">${d("Default {value}", { value: t.limits[o] })} · ${d("max. {n}", { n: t.max[o] })}</div>
          </div>
        </div>`;
    })}
      <button type="button" @click=${() => this.limits = Object.fromEntries(Object.entries(t.limits).map(([o, r]) => [o, String(r)]))}>${d("Reset to defaults")}</button>
    </details>`;
  }
  renderCode() {
    const t = this.entry.code, e = this.codePolicy, n = this.limitValues(), s = Si(this.code), o = ul(this.checkErrors ?? []), r = () => this.renderRoot.querySelector("yaac-code-editor");
    return b`
      ${e && !e.code ? b`<p class="warn">${d("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : R}
      ${e != null && e.imports ? b`<p class="warn">${d("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : R}
      <h3>${d("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((a) => a.line > 0)}
        @change=${(a) => {
      this.code = a.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${s > (n.chars || t.limits.chars) ? "err" : "help"}>${d("{n} of {max} characters", { n: s, max: n.chars || t.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? b`<span class="ok">${d("No problems found")}</span>` : R}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? d("Checking…") : d("Check")}</button>
      </div>
      ${o.length ? b`<ul class="code-errors">${o.map(
      (a) => b`<li class="err">${a.line ? b`<a href="#" @click=${(l) => {
        var c;
        l.preventDefault(), (c = r()) == null || c.goto(a.line);
      }}>${d("line {n}", { n: a.line })}</a>: ${mt(a.text)}` : mt(a.text)}</li>`
    )}</ul>` : R}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const t = this.entry.code, e = Oe(t, this.limitValues()), n = Object.entries(e).map(([s, o]) => {
      var r;
      return `${((r = Ae[s]) == null ? void 0 : r.call(Ae)) ?? s}: ${o} (${d("default")} ${t.limits[s]})`;
    });
    return b`<div class="confirm" role="alertdialog" aria-label=${d("Change the limits?")}>
      <div class="confirm-card">
        <h3>${d("Change the limits?")}</h3>
        <ul>${n.map((s) => b`<li>${s}</li>`)}</ul>
        <p>${d("Higher limits let a faulty or slow block hold up Home Assistant for longer; lower ones switch it off sooner. The checks are no sandbox.")}</p>
        <footer>
          <button @click=${() => this.confirmLimits = !1}>${d("Back")}</button>
          <button class="primary" @click=${() => {
      this.confirmLimits = !1, this.apply(!0);
    }}>${d("Apply with these limits")}</button>
        </footer>
      </div>
    </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector(".card")) == null || t.focus();
  }
};
Ds.styles = jn;
let st = Ds;
ct([
  L({ attribute: !1 })
], st.prototype, "block");
ct([
  L({ attribute: !1 })
], st.prototype, "entry");
ct([
  L({ attribute: !1 })
], st.prototype, "wired");
ct([
  L({ attribute: !1 })
], st.prototype, "refNames");
ct([
  L({ attribute: !1 })
], st.prototype, "states");
ct([
  L({ attribute: !1 })
], st.prototype, "idError");
ct([
  L({ attribute: !1 })
], st.prototype, "liveInputs");
ct([
  L({ type: Boolean })
], st.prototype, "typeActions");
ct([
  L({ attribute: !1 })
], st.prototype, "codePolicy");
ct([
  L({ attribute: !1 })
], st.prototype, "codeCheck");
ct([
  T()
], st.prototype, "code");
ct([
  T()
], st.prototype, "ports");
ct([
  T()
], st.prototype, "limits");
ct([
  T()
], st.prototype, "checkErrors");
ct([
  T()
], st.prototype, "checking");
ct([
  T()
], st.prototype, "confirmLimits");
ct([
  T()
], st.prototype, "raw");
ct([
  T()
], st.prototype, "comment");
ct([
  T()
], st.prototype, "blockId");
ct([
  T()
], st.prototype, "expose");
ct([
  T()
], st.prototype, "hand");
ct([
  T()
], st.prototype, "retain");
customElements.define("yaac-block-dialog", st);
var Zc = Object.defineProperty, ae = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Zc(t, e, s), s;
};
const js = class js extends we {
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
    return { name: this.name.trim(), mode: this.mode, cycle_ms: _s(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(Pi(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = Pi(this.values), e = (n) => (s) => n(s.target.value);
    return b`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${d("Plan settings")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${d("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${d("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((n) => this.name = n)} />
            ${t.name ? b`<div class="err">${t.name}</div>` : R}</div></div>
          <div class="row"><label>${d("Group")}</label><div>
            <yaac-combo placeholder=${d(Ut)} .value=${this.group} .options=${this.groups}
              @change=${(n) => this.group = n.detail.value}></yaac-combo></div></div>
          <div class="row"><label>${d("Mode")}</label><div>
            <select .value=${this.mode} @change=${e((n) => this.mode = n)}>
              <option value="event" ?selected=${this.mode === "event"}>${d("Event")}</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>${d("Cycle")}</option>
            </select>
            <div class="help">${this.mode === "event" ? d("Evaluates only when an input changes or a timer block wakes up.") : d("Evaluates the whole plan at a fixed interval.")}</div></div></div>
          ${this.mode === "cycle" ? b`<div class="row"><label>${d("Cycle time")} <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((n) => this.cycle = n)} />
                ${t.cycle_ms ? b`<div class="err">${t.cycle_ms}</div>` : R}</div></div>` : R}
          <div class="row"><label>${d("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(n) => this.enabled = n.target.checked} />${d("Plan runs in Home Assistant")}</label>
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
js.styles = jn;
let Nt = js;
ae([
  L({ attribute: !1 })
], Nt.prototype, "plan");
ae([
  L({ type: Boolean })
], Nt.prototype, "saved");
ae([
  T()
], Nt.prototype, "name");
ae([
  T()
], Nt.prototype, "mode");
ae([
  T()
], Nt.prototype, "cycle");
ae([
  T()
], Nt.prototype, "enabled");
ae([
  T()
], Nt.prototype, "group");
ae([
  L({ attribute: !1 })
], Nt.prototype, "groups");
customElements.define("yaac-plan-dialog", Nt);
var Yc = Object.defineProperty, yn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Yc(t, e, s), s;
};
const Hs = class Hs extends we {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(Ye)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((n) => this.picked.has(Ye(n))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const n = new Set(this.picked);
    e ? n.add(Ye(t)) : n.delete(Ye(t)), this.picked = n;
  }
  where(t) {
    const e = t.sheet_name || t.sheet;
    return t.plan_id === this.planId ? `${e} · ${t.block_id}` : `${t.plan_name} / ${e} · ${t.block_id}`;
  }
  render() {
    return b`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${d("Rename reference")} @pointerdown=${(t) => t.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${d("Rename reference")}</h2>
          <div class="sub">${this.from} → ${this.to}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="help">${d("These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):")}</div>
          ${this.links.map(
      (t) => b`<label class="check"><input type="checkbox" .checked=${this.picked.has(Ye(t))}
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
Hs.styles = jn;
let oe = Hs;
yn([
  L()
], oe.prototype, "from");
yn([
  L()
], oe.prototype, "to");
yn([
  L()
], oe.prototype, "planId");
yn([
  L({ attribute: !1 })
], oe.prototype, "links");
yn([
  T()
], oe.prototype, "picked");
const Ye = (i) => `${i.plan_id}/${i.block_id}`;
customElements.define("yaac-ref-rename-dialog", oe);
function Un(i, t) {
  const e = i.filter((s) => s.type === et).map((s) => ({ id: s.id, r: Vt(s, U(t, s)) })).sort((s, o) => s.r.w * s.r.h - o.r.w * o.r.h), n = /* @__PURE__ */ new Map();
  for (const s of i) {
    const o = Vt(s, U(t, s)), r = e.find((a) => a.id !== s.id && ws(a.r, o));
    r && n.set(s.id, r.id);
  }
  return n;
}
function Ie(i, t, e) {
  const n = [...e].map((o) => i.find((r) => r.id === o && r.type === et)).filter((o) => !!o).map((o) => ({ id: o.id, r: Vt(o, U(t, o)) })), s = /* @__PURE__ */ new Set();
  for (const o of i) {
    const r = Vt(o, U(t, o));
    n.some((a) => a.id !== o.id && ws(a.r, r)) && s.add(o.id);
  }
  return s;
}
const en = (i) => i.type === et && i.params.collapsed === !0;
function gr(i, t, e, n) {
  return {
    type: `${et}:${i.id}`,
    category: "area",
    symbol: "",
    color: Qc,
    doc: "",
    title: "",
    desc: "",
    port_desc: {},
    inputs: Object.fromEntries(t.map((s) => [s.name, s.type])),
    outputs: Object.fromEntries(e.map((s) => [s.name, s.type])),
    params: {},
    input_defaults: {},
    meta: {},
    box: n
  };
}
const Qc = "#78909c", Di = (i) => (i.comment ?? "").split(/\r?\n/)[0].trim();
function ji(i, t, e, n) {
  return t.filter((s) => n.test(s.type) && e.get(s.id) === i.id).sort((s, o) => s.y - o.y || s.x - o.x);
}
const ze = (i, t, e) => `${i}|${t}|${e}`;
function td(i, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, n = i.filter(en);
  if (!n.length) return e;
  e.hidden = Ie(i, t, n.map((o) => o.id));
  const s = Un(i, t);
  for (const o of n) {
    if (e.hidden.has(o.id)) continue;
    const r = ji(o, i, s, ne), a = ji(o, i, s, se), l = (x) => String(x.params.name ?? "") || x.id, c = (x) => Math.max(0, ...x.map(($) => l($).length)), h = hn(o.params), p = Math.max(h.w, ds + 40, tt((c(r) + c(a)) * 7 + 40, O), tt(Di(o).length * 7 + 50, O)), u = At + Math.max(r.length, a.length, 1) * yt, m = (x) => At + x * yt + yt / 2, v = [
      ...r.map((x, $) => ({ name: x.id, dir: "in", x: 0, y: m($) })),
      ...a.map((x, $) => ({ name: x.id, dir: "out", x: p, y: m($) }))
    ], f = Object.fromEntries([...r, ...a].map((x) => [x.id, l(x)])), g = (x) => {
      var $;
      return (($ = U(t, x)) == null ? void 0 : $.inputs.IN) ?? "REAL";
    }, y = gr(
      o,
      r.map((x) => ({ name: x.id, type: g(x) })),
      a.map((x) => ({ name: x.id, type: g(x) })),
      { w: p, h: u, ports: v, labels: f, collapsed: !0, area: h }
    );
    y.symbol = Di(o), e.stand.set(o.id, { block: { id: o.id, type: y.type, x: o.x, y: o.y, params: {} }, entry: y });
    for (const x of r)
      e.shown.set(ze(x.id, "IN", "in"), { id: o.id, port: x.id }), e.real.set(ze(o.id, x.id, "in"), { id: x.id, port: "IN" });
    for (const x of a)
      e.shown.set(ze(x.id, "OUT", "out"), { id: o.id, port: x.id }), e.real.set(ze(o.id, x.id, "out"), { id: x.id, port: "OUT" });
  }
  return e;
}
function ed(i, t, e, n) {
  const s = (l, c) => e.filter((h) => l.test(h.type)).flatMap((h) => {
    const p = ht(h, U(n, h)).find((u) => u.dir === c);
    return p ? [{ name: h.id, dir: c, x: c === "in" ? 0 : t.width, y: p.y - i.y, type: U(n, h).inputs.IN }] : [];
  }).sort((h, p) => h.y - p.y), o = s(ne, "in"), r = s(se, "out"), a = gr(i, o, r, {
    w: t.width,
    h: t.height,
    ports: [...o, ...r].map(({ name: l, dir: c, x: h, y: p }) => ({ name: l, dir: c, x: h, y: p }))
  });
  return { block: { id: i.id, type: a.type, x: i.x, y: i.y, params: {} }, entry: a };
}
const nd = /^(IN_|OUT_|REF_)|^FORECAST$/, vr = /^[A-Za-z0-9_]+$/, Hi = 2 * O, br = (i) => ne.test(i.type) || se.test(i.type), gs = (i, t) => i.y - t.y || i.x - t.x;
function Ui(i, t) {
  const e = i.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", n = new Set(t);
  if (!n.has(e)) return e;
  let s = 2;
  for (; n.has(`${e}_${s}`); ) s++;
  return `${e}_${s}`;
}
function xr(i, t, e, n) {
  const s = [];
  for (const o of i)
    nd.test(o.type) ? s.push(d("{id}: blocks with entities or references cannot be inside a block type – wire them to its connections", { id: o.id })) : !n.has(o.id) && Object.keys(o.expose ?? {}).length ? s.push(d("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !n.has(o.id) && Object.keys(o.hand ?? {}).length && s.push(d("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && s.push(d("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const r = o.map((l) => String(l.params.name ?? "").trim());
    r.some((l) => !l) && s.push(d("Every area connection needs a name"));
    const a = [...new Set(r.filter((l, c) => l && r.indexOf(l) !== c))];
    a.length && s.push(d("Connection names used twice: {names}", { names: a.join(", ") }));
  }
  return s;
}
function Fi(i, t, e) {
  const n = structuredClone(i);
  return delete n.sheet, delete n.expose, delete n.hand, n.x += t, n.y += e, n;
}
function sd(i, t, e) {
  const n = structuredClone(i);
  return n.x != null && (n.x += t), n.xa != null && (n.xa += t), n.xb != null && (n.xb += t), n.y != null && (n.y += e), n;
}
function Vi(i, t, e) {
  var x;
  const n = i.block(t);
  if ((n == null ? void 0 : n.type) !== et) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [d("Not an area")] };
  const s = i.plan.blocks, o = Ie(s, i.catalog, [t]), r = Un(s, i.catalog), a = s.filter(($) => r.get($.id) === t && br($)), l = a.filter(($) => ne.test($.type)).sort(gs), c = a.filter(($) => se.test($.type)).sort(gs), h = new Set(a.map(($) => $.id)), p = s.filter(($) => o.has($.id)), u = xr(p, l, c, h), m = new Set(l.map(($) => $.id)), v = new Set(c.map(($) => $.id));
  for (const $ of i.plan.wires) {
    const k = o.has($.from[0]), M = o.has($.to[0]);
    k !== M && (M && !(m.has($.to[0]) && $.to[1] === "IN") && u.push(d("Wire {from} → {to} enters the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })), k && !(v.has($.from[0]) && $.from[1] === "OUT") && u.push(d("Wire {from} → {to} leaves the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })));
  }
  e.name.trim() || u.push(d("Name missing")), vr.test(e.id) || u.push(d("Id: only letters, digits and _"));
  const f = Hi - Math.round(n.x / O) * O, g = Hi - Math.round(n.y / O) * O;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((x = e.desc) == null ? void 0 : x.trim()) ?? "",
    rev: 0,
    inputs: l.map(($) => $.id),
    outputs: c.map(($) => $.id),
    blocks: [Fi(n, f, g), ...p.map(($) => Fi($, f, g))],
    wires: i.plan.wires.filter(($) => o.has($.from[0]) && o.has($.to[0])).map(($) => sd($, f, g))
  }, problems: u };
}
function id(i, t, e) {
  var m, v, f, g;
  const n = i.block(t), s = Ie(i.plan.blocks, i.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...s]), r = i.newId($e(e.id)), a = { id: r, type: $e(e.id), x: n.x, y: n.y, params: {} }, l = [];
  for (const y of e.inputs) (v = (m = i.block(y)) == null ? void 0 : m.neg) != null && v.includes("IN") && l.push(y);
  l.length && (a.neg = l);
  for (const y of e.outputs) {
    const x = i.block(y);
    (f = x == null ? void 0 : x.expose) != null && f.OUT && ((a.expose ?? (a.expose = {}))[y] = structuredClone(x.expose.OUT)), (g = x == null ? void 0 : x.hand) != null && g.OUT && ((a.hand ?? (a.hand = {}))[y] = structuredClone(x.hand.OUT));
  }
  n.sheet && (a.sheet = n.sheet);
  const c = new Set(e.inputs), h = new Set(e.outputs), p = [];
  for (const y of i.plan.wires) {
    const x = o.has(y.from[0]), $ = o.has(y.to[0]);
    x !== $ && ($ && c.has(y.to[0]) && p.push({ from: y.from, to: [r, y.to[0]], ...y.delay ? { delay: !0 } : {} }), x && h.has(y.from[0]) && p.push({ from: [r, y.from[0]], to: y.to, ...y.delay ? { delay: !0 } : {} }));
  }
  const u = i.plan.blocks.filter((y) => o.has(y.id)).map((y) => y.id);
  return { cmd: new Ce([new nr(u), new Nn([a], p)], d("Replace area with block")), id: r };
}
const od = (i) => `${re}${i}`;
function $r(i) {
  const t = _o(od(i.id), i.name);
  return t.rev = i.rev, t.blocks = structuredClone(i.blocks), t.wires = structuredClone(i.wires), t;
}
function rd(i, t, e) {
  const n = $r(i), s = /* @__PURE__ */ new Set();
  for (const o of n.blocks)
    i.inputs.includes(o.id) && (e.has(o.id) ? s.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: n, fed: s };
}
function ad(i, t, e) {
  const n = i.blocks.map((v) => {
    const f = structuredClone(v);
    return delete f.sheet, f;
  }), s = Un(n, t), o = n.filter((v) => v.type === et && !s.has(v.id)), r = o.length === 1 ? o[0].id : void 0, a = n.filter((v) => br(v) && (!s.has(v.id) || s.get(v.id) === r)), l = (v, f) => {
    const g = new Set(f.map((x) => x.id)), y = v.filter((x) => g.has(x));
    return [...y, ...f.filter((x) => !y.includes(x.id)).sort(gs).map((x) => x.id)];
  }, c = a.filter((v) => ne.test(v.type)), h = a.filter((v) => se.test(v.type)), p = new Set(a.map((v) => v.id)), u = xr(n, c, h, p);
  n.some((v) => v.type === $e(e.id)) && u.push(d("A block type cannot contain itself"));
  for (const v of n)
    p.has(v.id) && (delete v.expose, delete v.hand);
  return { type: {
    id: e.id,
    name: i.name.trim() || e.name,
    desc: e.desc ?? "",
    rev: e.rev,
    inputs: l(e.inputs, c),
    outputs: l(e.outputs, h),
    blocks: n,
    wires: structuredClone(i.wires)
  }, problems: u };
}
function ld(i, t) {
  return [
    ...Object.entries(i.plans).map(([n, s]) => `• ${d("Plan")} ${t(n)}: ${s[0] ?? ""}`),
    ...Object.entries(i.types).map(([n, s]) => `• ${d("Block type")} ${n}: ${s[0] ?? ""}`)
  ].join(`
`);
}
var cd = Object.defineProperty, Bt = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && cd(t, e, s), s;
};
const Us = class Us extends we {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || Ui(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : vr.test(this.newId) ? this.taken.includes(this.newId) ? d("A block type with this id exists") : null : d("Only letters, digits and _");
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
    const t = this.idError(), e = this.errors(), n = this.mode === "area", s = d(n ? "Save area as block type" : "Block type settings");
    return b`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${s} @pointerdown=${(o) => o.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${s}</h2>${n ? R : b`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${d("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = Ui(this.name, this.taken));
    }} />
            <div class="help">${d("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${n ? b`<div class="row"><label>${d("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? b`<div class="err">${t}</div>` : b`<div class="help">${d("Cannot be changed later.")}</div>`}</div></div>` : R}
          <div class="row"><label>${d("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${n ? b`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${d("Replace the area with the new block")}</label>
                <div class="help">${d("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? b`<div class="row"><label>${d("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : R}
          ${e.length ? b`<div class="err">${e.map((o) => b`<div>• ${o}</div>`)}</div>` : R}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${d("Cancel")}</button>
          <button class="primary" ?disabled=${!!t || e.length > 0} @click=${() => this.apply()}>${d(n ? "Save" : "Apply")}</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector("input")) == null || t.focus();
  }
};
Us.styles = jn;
let wt = Us;
Bt([
  L()
], wt.prototype, "mode");
Bt([
  L()
], wt.prototype, "typeId");
Bt([
  L()
], wt.prototype, "typeName");
Bt([
  L()
], wt.prototype, "desc");
Bt([
  L({ attribute: !1 })
], wt.prototype, "taken");
Bt([
  L({ attribute: !1 })
], wt.prototype, "problems");
Bt([
  L({ attribute: !1 })
], wt.prototype, "usedBy");
Bt([
  T()
], wt.prototype, "name");
Bt([
  T()
], wt.prototype, "newId");
Bt([
  T()
], wt.prototype, "text");
Bt([
  T()
], wt.prototype, "replace");
customElements.define("yaac-type-dialog", wt);
function kr(i, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(i.plan.blocks.filter((n) => e.has(n.id))),
    wires: structuredClone(i.plan.wires.filter((n) => e.has(n.from[0]) && e.has(n.to[0])))
  };
}
function dd(i) {
  try {
    const t = JSON.parse(i);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? { ...t, blocks: Ms(t.blocks) } : null;
  } catch {
    return null;
  }
}
function qi(i, t, e, n) {
  const s = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), r = t.blocks.filter((c) => i.catalog.has(c.type)).map((c) => {
    const h = i.newId(c.type, s);
    return s.add(h), o.set(c.id, h), { ...structuredClone(c), id: h, x: c.x + e, y: c.y + n };
  }), a = t.wires.filter((c) => o.has(c.from[0]) && o.has(c.to[0])).map((c) => ({ ...c, from: [o.get(c.from[0]), c.from[1]], to: [o.get(c.to[0]), c.to[1]] })), l = new Nn(r, a);
  return l.label = d("Paste"), l;
}
function hd(i, t, e, n) {
  const s = kr(i, t), o = Math.min(...s.blocks.map((a) => a.x)), r = Math.min(...s.blocks.map((a) => a.y));
  for (const a of s.blocks)
    a.x -= o, a.y -= r, delete a.sheet, delete a.hand;
  return { id: n, name: e.trim(), blocks: s.blocks, wires: s.wires };
}
function pd(i, t) {
  const e = `snip_${i.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, n = new Set(t);
  let s = e;
  for (let o = 2; n.has(s); o++) s = `${e}_${o}`;
  return s;
}
const Wi = 1600, ud = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], fd = 2, md = O, yd = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), Ki = /^(OUT_|REF_OUT_|AREA_OUT_)/;
function Gi(i, t, e, n, s = /* @__PURE__ */ new Set(), o = md) {
  var dt, it;
  const r = new Map(i.map((S) => [S.id, S])), a = (S) => {
    const N = r.get(S);
    return kt(U(e.catalog, N), N.params, N.comment);
  }, l = new Map(i.map((S) => [S.id, Io(S, a(S.id).w)])), c = (S) => l.get(S).ext, h = (S) => Object.keys(zt(U(e.catalog, r.get(S)), r.get(S).params)), p = new Map(
    i.map((S) => {
      const N = new Set(h(S.id).filter((F) => !s.has(`${S.id}.${F}`)));
      return [S.id, Bl(S, U(e.catalog, S), N)];
    })
  ), u = (S) => Math.max(c(S), p.get(S)), m = new Map(i.map((S) => [S.id, []])), v = new Map(i.map((S) => [S.id, []]));
  for (const S of t)
    S.from[0] !== S.to[0] && ((dt = m.get(S.to[0])) == null || dt.push(S), (it = v.get(S.from[0])) == null || it.push(S));
  for (const [S, N] of m) {
    const F = h(S);
    N.sort((H, A) => F.indexOf(H.to[1]) - F.indexOf(A.to[1]));
  }
  const f = (S) => !m.get(S).length, g = new Map(i.map((S) => [S.id, []])), y = /* @__PURE__ */ new Map(), x = (S) => {
    y.set(S, 1);
    for (const N of v.get(S)) {
      const F = N.to[0];
      y.get(F) !== 1 && (g.get(S).includes(F) || g.get(S).push(F), y.has(F) || x(F));
    }
    y.set(S, 2);
  }, $ = [...i].sort((S, N) => S.y - N.y || S.x - N.x);
  $.forEach((S) => f(S.id) && !y.has(S.id) && x(S.id)), $.forEach((S) => !y.has(S.id) && x(S.id));
  const k = new Map(i.map((S) => [S.id, /* @__PURE__ */ new Set()]));
  for (const [S, N] of g) for (const F of N) k.get(F).add(S);
  const M = /* @__PURE__ */ new Map(), P = /* @__PURE__ */ new Map();
  let q = 0;
  const w = (S, N) => {
    M.set(S, N);
    const F = m.get(S).filter((D) => k.get(S).has(D.from[0])), H = F.filter((D) => !M.has(D.from[0])), A = (D) => !(n.skipControl && yd.has(D.to[1]));
    let z = H.find((D) => A(D) && !f(D.from[0])) ?? H.find(A) ?? H.find((D) => !f(D.from[0]));
    z && new Set(H.slice(0, H.indexOf(z)).map((D) => D.from[0])).size >= fd && (z = H.find(A) ?? z), z && (P.set(S, z), w(z.from[0], N));
    for (const D of F) M.has(D.from[0]) || w(D.from[0], q++);
  }, _ = $.filter((S) => Ki.test(S.type) || !v.get(S.id).length && !f(S.id));
  for (const S of _) M.has(S.id) || w(S.id, q++);
  for (const S of $) M.has(S.id) || w(S.id, q++);
  const E = [], C = /* @__PURE__ */ new Set(), j = (S) => {
    C.add(S), g.get(S).forEach((N) => !C.has(N) && j(N)), E.push(S);
  };
  $.forEach((S) => !C.has(S.id) && j(S.id)), E.reverse();
  const V = (S, N) => Math.ceil((a(S).w + Math.max(n.gap, c(S) + u(N) + 30)) / O) * O, nt = (S) => Ki.test(r.get(S).type) && !f(S), X = (S) => {
    const N = new Map(i.map((H) => [H.id, 0]));
    for (const H of E)
      for (const A of g.get(H)) S.has(`${H}>${A}`) || N.set(A, Math.max(N.get(A), N.get(H) + V(H, A)));
    const F = Math.ceil(Math.max(0, ...i.filter((H) => !nt(H.id)).map((H) => N.get(H.id) + a(H.id).w + n.gap)) / O) * O;
    for (const H of i) nt(H.id) && N.set(H.id, Math.max(N.get(H.id), F));
    return { x: N, width: Math.max(0, ...i.map((H) => N.get(H.id) + a(H.id).w)) };
  };
  let ot = X(/* @__PURE__ */ new Set());
  if (n.wrap && ot.width > Wi) {
    const S = (H, A) => {
      for (const z of k.get(H)) A.has(z) || (A.add(z), S(z, A));
      return A;
    }, N = /* @__PURE__ */ new Map();
    for (let H = 0; H < q; H++) {
      const A = /* @__PURE__ */ new Set();
      for (const Q of i) M.get(Q.id) === H && S(Q.id, A);
      const z = /* @__PURE__ */ new Set([H, ...[...A].filter((Q) => !f(Q)).map((Q) => M.get(Q))]), D = [];
      for (const [Q, at] of g) for (const lt of at) z.has(M.get(Q)) && !z.has(M.get(lt)) && D.push(`${Q}>${lt}`);
      D.length && N.set([...z].sort().join(","), D);
    }
    const F = /* @__PURE__ */ new Set();
    for (let H = 0; H < 6 && ot.width > Wi; H++) {
      let A = null;
      for (const z of N.values()) {
        if (z.every((at) => F.has(at))) continue;
        const D = /* @__PURE__ */ new Set([...F, ...z]);
        if (i.some((at) => k.get(at.id).size && [...k.get(at.id)].every((lt) => D.has(`${lt}>${at.id}`)))) continue;
        const Q = X(D);
        (!A || Q.width < A.c.width) && (A = { links: z, c: Q });
      }
      if (!A || A.c.width > ot.width * 0.9) break;
      A.links.forEach((z) => F.add(z)), ot = A.c;
    }
  }
  const Y = ot.x, vt = (S, N, F) => {
    var H;
    return ((H = ht({ ...r.get(S), x: 0, y: 0 }, U(e.catalog, r.get(S))).find((A) => A.dir === N && A.name === F)) == null ? void 0 : H.y) ?? 0;
  }, pt = /* @__PURE__ */ new Map(), rt = [];
  let ut = 0;
  for (let S = 0; S < q; S++) {
    const N = E.filter((I) => M.get(I) === S);
    if (!N.length) continue;
    const F = /* @__PURE__ */ new Map();
    for (const I of N) {
      const G = P.get(I);
      F.set(I, G && F.has(G.from[0]) ? F.get(G.from[0]) + vt(G.from[0], "out", G.from[1]) - vt(I, "in", G.to[1]) : 0);
    }
    for (const I of N) {
      let G = 0;
      for (const Ot of m.get(I)) {
        const Gt = Ot.from[0];
        if (Ot === P.get(I) || !F.has(Gt) || Gt === I) continue;
        const _r = Y.get(Gt) + a(Gt).w, Or = Y.get(I), Fn = N.filter((Ct) => Ct !== Gt && Ct !== I && Y.get(Ct) < Or && Y.get(Ct) + a(Ct).w > _r);
        if (!Fn.length) continue;
        const Vn = F.get(I) + vt(I, "in", Ot.to[1]), Cr = Fn.map((Ct) => F.get(Ct) - 16), qs = Fn.map((Ct) => F.get(Ct) + a(Ct).h + l.get(Ct).h);
        Vn > Math.min(...Cr) && Vn < Math.max(...qs) && (G = Math.max(G, Math.max(...qs) + W - Vn));
      }
      if (!G) continue;
      G = Math.ceil(G / O) * O;
      const xt = /* @__PURE__ */ new Set([I]);
      for (const Ot of N) {
        const Gt = P.get(Ot);
        Gt && xt.has(Gt.from[0]) && xt.add(Ot);
      }
      for (const Ot of xt) F.set(Ot, F.get(Ot) + G);
    }
    const H = Math.min(...F.values()), A = N.map((I) => {
      const G = a(I);
      return { id: I, x: Y.get(I) - u(I), dy: F.get(I) - H, w: G.w + u(I) + c(I), h: G.h + l.get(I).h };
    }), z = N.length === 1 && f(N[0]) ? N : [], D = (I) => A.some(
      (G) => rt.some((xt) => G.x < xt.x + xt.w + 30 && xt.x < G.x + G.w + 30 && I + G.dy < xt.y + xt.h + (xt.src && z.length ? Math.min(o, n.vgap) : n.vgap) && xt.y < I + G.dy + G.h)
    );
    let Q = ut;
    const at = (I, G) => pt.get(G).x - (Y.get(I) + a(I).w) <= V(I, G), lt = z.flatMap((I) => v.get(I).filter((G) => pt.has(G.to[0]) && at(I, G.to[0])).map((G) => ({ id: I, w: G })))[0], bt = lt && pt.get(lt.w.to[0]).y + vt(lt.w.to[0], "in", lt.w.to[1]) - vt(lt.id, "out", lt.w.from[1]) - (F.get(lt.id) - H);
    if (bt !== void 0 && bt >= ut && !D(bt)) Q = bt;
    else for (; D(Q); ) Q += O;
    for (const I of A)
      pt.set(I.id, { x: I.x + u(I.id), y: Q + I.dy }), rt.push({ x: I.x, y: Q + I.dy - 16, w: I.w, h: I.h + 16, src: f(I.id) });
    ut = Q;
  }
  return pt;
}
function gd(i, t, e, n) {
  const s = new Map(i.map((h) => [h.id, { ...h, ...n.get(h.id) ?? {} }])), o = [];
  let r = 0, a = 0, l = 0;
  for (const h of t) {
    const p = s.get(h.from[0]), u = s.get(h.to[0]);
    if (!p || !u) continue;
    const m = ht(p, U(e.catalog, p)).find((f) => f.dir === "out" && f.name === h.from[1]), v = ht(u, U(e.catalog, u)).find((f) => f.dir === "in" && f.name === h.to[1]);
    !m || !v || (o.push({ x1: m.x, y1: m.y, x2: v.x, y2: v.y }), r += Math.abs(v.x - m.x) + Math.abs(v.y - m.y), Math.abs(v.y - m.y) > 1 && a++, v.x < m.x && l++);
  }
  let c = 0;
  for (let h = 0; h < o.length; h++)
    for (let p = h + 1; p < o.length; p++) {
      const u = o[h], m = o[p];
      Math.min(u.x2, m.x2) - Math.max(u.x1, m.x1) > 0 && (u.y1 - m.y1) * (u.y2 - m.y2) < 0 && c++;
    }
  return c * 1e3 + l * 500 + a * 40 + r / 10;
}
function Xi(i, t, e, n = [], s) {
  const o = i.filter((y) => y.type !== ee);
  if (o.length < 2) return [];
  const r = new Set(o.map((y) => y.id)), a = new Map(o.map((y) => [y.id, y])), l = t.filter((y) => r.has(y.from[0]) && r.has(y.to[0])), c = (s == null ? void 0 : s.x) ?? Math.min(...i.map((y) => y.x)), h = i.filter((y) => y.type === ee).sort((y, x) => y.y - x.y || y.x - x.x), p = /* @__PURE__ */ new Map();
  let u = (s == null ? void 0 : s.y) ?? Math.min(...i.map((y) => y.y));
  for (const y of h)
    p.set(y.id, { x: tt(c, O), y: tt(u, O) }), u += kt(U(e.catalog, y), y.params, y.comment).h + 2 * W;
  h.length && (u += 2 * W), u = Math.ceil((u - W) / O) * O + W;
  const m = new Set(t.map((y) => `${y.to[0]}.${y.to[1]}`)), v = /* @__PURE__ */ new Set(), f = [], g = (y) => new Map([...y].map(([x, $]) => [x, Mn(a.get(x), $.x + c, $.y + u, e)]));
  for (const y of ud) {
    let x = g(Gi(o, l, e, y, m));
    const $ = wr(x);
    if (v.has($)) continue;
    v.add($);
    let k;
    f.push({
      name: y.name,
      result: () => {
        if (!k) {
          const M = h.map((q) => ({ ...q, ...p.get(q.id) }));
          let P = Zi(x, o, l, e, M);
          if (P) {
            const q = g(Gi(o, l, e, y, m, y.vgap)), w = Zi(q, o, l, e, M);
            w < P && ([x, P] = [q, w]);
          }
          for (const [q, w] of p) x.set(q, w);
          n.length && xd(x, i, n, e), k = { name: y.name, pos: x, score: gd(o, l, e, x), left: P };
        }
        return k;
      }
    });
  }
  return f;
}
function Ji(i, t) {
  if (!i.length || !i[0].result().left) return i;
  const e = i.filter((s) => t <= 60 || !s.name.endsWith("compact"));
  let n = e[0];
  for (const s of e)
    if (s.result().left < n.result().left && (n = s), !n.result().left) break;
  return [n, ...i.filter((s) => s !== n)];
}
const wr = (i) => [...i].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), me = 2 * O;
function vd(i) {
  return { x: Math.ceil((i.x + me) / O) * O, y: i.y + Co + O };
}
function bd(i, t, e, n) {
  const s = t.flatMap((a) => {
    const l = e.get(a.id);
    if (!l) return [];
    const c = { ...a, ...l }, h = U(n.catalog, a);
    return [Vt(c, h), ...fn(c, h)].filter((p) => !!p);
  });
  if (!s.length) return { width: i.params.width, height: i.params.height };
  const o = Math.max(...s.map((a) => a.x + a.w)) + me, r = Math.max(...s.map((a) => a.y + a.h)) + me;
  return {
    width: Math.max(80, Math.ceil((o - i.x) / O) * O),
    height: Math.max(60, Math.ceil((r - i.y) / O) * O)
  };
}
function xd(i, t, e, n) {
  const s = (l) => {
    const c = U(n.catalog, l);
    return [Vt(l, c), ...fn(l, c)].filter((h) => !!h);
  }, o = t.flatMap((l) => i.has(l.id) ? s({ ...l, ...i.get(l.id) }) : []).map((l) => ({ x: l.x - me, y: l.y - me, w: l.w + 2 * me, h: l.h + 2 * me })), r = e.flatMap(s);
  if (!o.length || !r.length) return;
  const a = (l, c) => !o.some((h) => r.some((p) => Wo({ ...h, x: h.x + l, y: h.y + c }, p)));
  for (let l = 0; l < 400; l++) {
    let c = null;
    for (let h = -l; h <= l; h++)
      for (const [p, u] of [[h, -l], [h, l], [-l, h], [l, h]])
        c && Math.hypot(p, u) >= Math.hypot(...c) || a(p * O, u * O) && (c = [p, u]);
    if (c) {
      for (const h of i.values())
        h.x += c[0] * O, h.y += c[1] * O;
      return;
    }
  }
}
function Mn(i, t, e, n) {
  const s = ht({ ...i, x: 0, y: 0 }, U(n.catalog, i))[0], o = s ? (s.y % O + O) % O : 0;
  return { x: tt(t, O), y: tt(e + o, O) - o };
}
function $d(i, t, e, n, s = []) {
  const o = new Map([...s, ...t].map((p) => [p.id, { ...p, ...i.get(p.id) }])), r = [], a = [];
  for (const p of e) {
    const u = o.get(p.from[0]), m = o.get(p.to[0]), v = u && ht(u, U(n.catalog, u)).find((g) => g.dir === "out" && g.name === p.from[1]), f = m && ht(m, U(n.catalog, m)).find((g) => g.dir === "in" && g.name === p.to[1]);
    v && f && (r.push({ a: v, b: f, net: `${p.from[0]}.${p.from[1]}` }), a.push([p.from[0], p.to[0]]));
  }
  const l = [...o.values()].flatMap((p) => Uo(p, U(n.catalog, p))), c = [...o.values()].map((p) => ({ id: p.id, r: { x: p.x, y: p.y, ...kt(U(n.catalog, p), p.params, p.comment) } })), h = [...o.values()].flatMap(
    (p) => fn(p, U(n.catalog, p)).flatMap((u) => u ? [{ id: p.id, r: u }] : [])
  );
  return { routes: Vo(r, void 0, l).routes, nets: r.map((p) => p.net), ends: a, bodies: c, texts: h };
}
function bn(i, t, e, n, s = []) {
  const { routes: o, nets: r, ends: a, bodies: l, texts: c } = $d(i, t, e, n, s), h = new Map(l.map((f) => [f.id, f.r])), p = [], u = (f) => {
    const g = o[f.n], [y, x] = a[f.n], $ = g[0].y === f.c ? y : g[g.length - 1].y === f.c ? x : void 0;
    return $ === void 0 ? void 0 : h.get($);
  }, m = (f, g, y, x) => {
    if (f.dir === "v") {
      const [P, q] = [g.x + 0.5, Math.min(f.c, g.x) - 0.5];
      return { axis: "x", at: f.c, from: y ? P : q, why: x, alt: { axis: "x", at: f.c, from: y ? q : P, why: x } };
    }
    const $ = u(f), k = Math.min(f.c, g.y), M = (P) => {
      const q = $.x > g.x === P, w = g.x + (q === P ? 0.5 : -0.5);
      return q ? [w, 1 / 0] : [-1 / 0, w];
    };
    return y ? !$ || $.y > g.y + 0.5 ? { axis: "y", at: f.c, from: g.y + 0.5, why: x } : $.y < g.y - 0.5 ? { axis: "y", at: f.c, from: g.y - 0.5, why: x } : { axis: "y", at: f.c, from: $.y - 0.5, xr: M(!0), why: x } : !$ || $.y < k - 0.5 ? { axis: "y", at: f.c, from: k - 0.5, why: x } : $.y > g.y + 0.5 ? { axis: "y", at: f.c, from: g.y + 0.5, why: x } : { axis: "y", at: f.c, from: g.y - 0.5, xr: M(!1), why: x };
  }, v = (f, g) => f.dir === "h" ? f.c > g.y + g.h / 2 : f.c > g.x + g.w / 2;
  for (const f of ja(o, r, a, l, O)) p.push(m(f, f.r, v(f, f.r), `near ${f.id}`));
  for (const f of Ha(o, c)) {
    const g = h.get(f.id);
    p.push(m(f, g, f.dir === "h" ? f.r.y >= g.y + g.h - 0.5 : v(f, g), `text ${f.id}`));
  }
  p.push(...kd(o, r));
  for (const f of Ua(o)) p.push({ axis: f.dir === "h" ? "y" : "x", at: f.c, from: f.c - 0.5, why: "off raster" });
  if (!p.length)
    for (const f of Va(o, r)) {
      const g = Math.min(f.corner, f.x) - 0.5;
      p.push({ axis: "x", at: g, from: g, cosmetic: !0, why: "tight" });
    }
  return p;
}
function kd(i, t) {
  const e = (s) => `${s.dir}${s.c}|${s.lo}|${s.hi}`, n = new Set(mi(i, t).map(e));
  return mi(i, t, O).map((s) => {
    const o = s.dir === "v" ? s.c : s.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: n.has(e(s)) || void 0 };
  });
}
const wd = 60, Sd = 10;
function Zi(i, t, e, n, s = []) {
  let o = 3;
  const r = (m) => `${m.axis}|${m.from}|${m.xr ?? ""}`, a = (m) => `${m.why}|${m.axis}`, l = /* @__PURE__ */ new Set(), c = (m) => new Map([...m].map(([v, f]) => [v, { ...f }])), h = /* @__PURE__ */ new Set();
  let p = { n: 1 / 0, pos: c(i), first: "", kind: "" }, u = 0;
  for (let m = 0; m < wd; m++) {
    const v = (M) => [...i.values()].some((P) => P[M.axis] > M.from && (!M.xr || P.x > M.xr[0] && P.x < M.xr[1])), f = bn(i, t, e, n, s).filter((M) => !h.has(r(M)) && (v(M) || M.alt && v(M.alt))), g = f.filter((M) => M.axis === "y").sort((M, P) => M.at - P.at), y = f.filter((M) => M.axis === "x").sort((M, P) => M.at - P.at), x = f.filter((M) => M.hard).sort((M, P) => M.at - P.at)[0] ?? g[0] ?? y[0];
    if (!x) return h.size ? bn(i, t, e, n, s).length : 0;
    const $ = f.length + 1e3 * f.filter((M) => M.hard).length;
    if (x.cosmetic && o-- <= 0) {
      if (p.n >= $) return f.length;
      for (const [M, P] of p.pos) i.set(M, P);
      return bn(i, t, e, n, s).length;
    }
    const k = x.alt && l.has(a(x)) ? x.alt : x;
    if ($ < p.n)
      p = { n: $, pos: c(i), first: r(x), kind: x.alt && !l.has(a(x)) ? a(x) : "" }, u = 0;
    else if (++u >= Sd) {
      for (const [M, P] of p.pos) i.set(M, { ...P });
      p.kind ? l.add(p.kind) : h.add(p.first), p = { n: 1 / 0, pos: c(i), first: "", kind: "" }, u = 0;
      continue;
    }
    for (const M of i.values()) M[k.axis] > k.from && (!k.xr || M.x > k.xr[0] && M.x < k.xr[1]) && (M[k.axis] += O);
  }
  if (p.n < 1 / 0) for (const [m, v] of p.pos) i.set(m, v);
  return bn(i, t, e, n, s).length;
}
const xn = ["x", "y", "xa", "xb"];
class Md {
  constructor(t, e = d("Arrange")) {
    this.pos = t, this.label = e, this.prev = /* @__PURE__ */ new Map(), this.prevWires = /* @__PURE__ */ new Map();
  }
  do(t) {
    for (const [e, n] of this.pos) {
      const s = t.block(e);
      s && (this.prev.set(e, { x: s.x, y: s.y }), s.x = n.x, s.y = n.y);
    }
    this.prevWires.clear();
    for (const e of t.plan.wires)
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && xn.some((n) => e[n] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(xn.map((n) => [n, e[n]])));
        for (const n of xn) delete e[n];
      }
  }
  undo(t) {
    for (const [e, n] of this.prev) {
      const s = t.block(e);
      s && Object.assign(s, n);
    }
    for (const [e, n] of this.prevWires) for (const s of xn) n[s] !== void 0 && (e[s] = n[s]);
  }
}
class Yi {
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
    for (const n of [...this.ids]) e.has(n) || this.ids.delete(n);
  }
  get size() {
    return this.ids.size;
  }
  list() {
    return [...this.ids];
  }
}
const Qi = 0.2, to = 4;
class Ed {
  constructor(t = 0, e = 0, n = 1) {
    this.x = t, this.y = e, this.scale = n;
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
    const n = this.toWorld(t);
    this.scale = Math.min(to, Math.max(Qi, this.scale * e)), this.x = t.x - n.x * this.scale, this.y = t.y - n.y * this.scale;
  }
  /** Fit a world rectangle into a screen area with a margin. */
  fit(t, e, n, s = 40) {
    if (t.w <= 0 || t.h <= 0) {
      this.x = s - t.x, this.y = s - t.y, this.scale = 1;
      return;
    }
    const o = Math.min((e - 2 * s) / t.w, (n - 2 * s) / t.h);
    this.scale = Math.min(to, Math.max(Qi, Math.min(o, 1.5))), this.x = (e - t.w * this.scale) / 2 - t.x * this.scale, this.y = (n - t.h * this.scale) / 2 - t.y * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const Ad = 14, _d = 2 * W;
class Qe {
  constructor(t, e) {
    this.selection = new Yi(), this.wireSelection = new Yi(), this.hint = "", this.quickAdd = null, this.viewport = new Ed(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new Ml(t, e), this.history = new _l(this.model), this.sheet = Zt(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), Zt(this.model.plan).some((n) => n.id === this.sheet) || (this.sheet = Zt(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((n) => n.id)), this.wireSelection.prune(this.model.plan.wires.map(Tt)), this.emit();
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
    const e = this.viewport.toWorld(t.start), n = this.viewport.toWorld(t.end);
    return vi(e.x, e.y, n.x, n.y);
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
    return t.blocks.filter((e) => Dt(t, e) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const t = new Set(this.blocks.map((e) => e.id));
    return this.model.plan.wires.filter((e) => t.has(e.from[0]) && t.has(e.to[0]));
  }
  /** Collapsed areas on the current sheet: hidden blocks, stand-ins, port mapping (cached). */
  get view() {
    const t = `${this.model.version}|${this.sheet}`;
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = td(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
  }
  /** Blocks as shown: without the contents of collapsed areas, each collapsed area as its stand-in. */
  get shownBlocks() {
    const t = this.view;
    return !t.hidden.size && !t.stand.size ? this.blocks : this.blocks.filter((e) => !t.hidden.has(e.id)).map((e) => {
      var n;
      return ((n = t.stand.get(e.id)) == null ? void 0 : n.block) ?? e;
    });
  }
  /** Catalog entry of a shown block (for a collapsed area its stand-in's). */
  entryOf(t) {
    var e;
    return ((e = this.view.stand.get(t.id)) == null ? void 0 : e.entry) ?? U(this.model.catalog, t);
  }
  /** The block port behind a shown port (a port of a collapsed area: its area connection's). */
  realPort(t, e, n) {
    return this.view.real.get(ze(t, e, n)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, n, s) {
    var c;
    const o = this.view, r = o.shown.get(ze(t, e, n)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
    if (!r) return null;
    let a = ((c = o.stand.get(r.id)) == null ? void 0 : c.block) ?? this.model.block(r.id);
    if (!a) return null;
    s != null && s.ids.has(r.id) && (a = { ...a, x: a.x + s.dx, y: a.y + s.dy });
    const l = ht(a, this.entryOf(a)).find((h) => h.dir === n && h.name === r.port);
    return l ? { ...l, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const n of this.shownBlocks)
      for (const s of ht(n, this.entryOf(n))) {
        if (t && s.dir !== t) continue;
        const o = this.realPort(n.id, s.name, s.dir);
        e.push({ ...s, id: o.id, name: o.port });
      }
    return e;
  }
  /**
   * Show the stale ports of block type instances (ports the type lost that wires still use). Call
   * after the type entries in the catalog changed.
   */
  syncStale() {
    const t = this.model.catalog;
    for (const [e, n] of t) {
      if (!$t(e)) continue;
      const s = n.stale ? this.typeBase.get(e) ?? n : n;
      this.typeBase.set(e, s);
      const o = Sl(s, this.model.plan, t);
      (o.stale ?? []).join() !== (n.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== et) return;
    const n = { ...e.params, collapsed: !en(e) }, s = new rn(t, { params: n });
    s.label = en(e) ? d("Expand area") : d("Collapse area"), this.history.run(s), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return So(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return Zt(this.model.plan);
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit());
  }
  posKey(t) {
    return t.map((e) => {
      const n = this.model.block(e);
      return `${e}:${n == null ? void 0 : n.x},${n == null ? void 0 : n.y}` + ((n == null ? void 0 : n.type) === et ? `,${n.params.width}x${n.params.height}${en(n) ? "c" : ""}` : "");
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
    const t = this.blocks.filter((m) => m.type !== et && this.selection.has(m.id)), e = this.blocks.filter((m) => m.type === et && this.selection.has(m.id)), n = Un(this.blocks, this.model.catalog);
    let s, o;
    if (t.length >= 2) {
      const m = this.blocks.filter((v) => v.type !== et && !this.selection.has(v.id));
      s = t.map((v) => v.id), o = () => this.groupVariants(t, m);
    } else e.length ? (s = [...e.map((m) => m.id), ...Ie(this.blocks, this.model.catalog, e.map((m) => m.id))], o = () => this.areasArranged(e, n)) : (s = this.blocks.map((m) => m.id), o = () => this.areasArranged([void 0], n));
    let r = this.arrangeState;
    if (!r || r.key !== this.posKey(s)) {
      const m = o();
      if (!m.length) return null;
      r = { key: "", variants: m, i: -1, shown: /* @__PURE__ */ new Map() };
    }
    const a = (m, v) => (r.shown.get(v) ?? m) !== m;
    let l = r.variants[(r.i + 1) % r.variants.length], c = l.result();
    for (; r.variants.length > 1 && r.i + 1 < r.variants.length && a(l, c.key); )
      r.variants.splice(r.i + 1, 1), l = r.variants[(r.i + 1) % r.variants.length], c = l.result();
    r.i = (r.i + 1) % r.variants.length, r.shown.set(c.key, l);
    const h = d("Arrange ({name})", { name: d(c.name) }), p = [];
    for (const [m, v] of c.sizes) {
      const f = this.model.block(m);
      f && (f.params.width !== v.width || f.params.height !== v.height) && p.push(new rn(m, { params: { ...f.params, ...v } }));
    }
    const u = new Md(c.pos, h);
    return this.history.run(p.length ? new Ce([u, ...p], h) : u), r.key = this.posKey(s), this.arrangeState = r, { name: c.name, i: r.i, n: r.variants.length };
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return Ji(Xi(t, this.wires, this.model, e), t.length).map((n) => {
      let s;
      return {
        result: () => {
          if (!s) {
            const o = n.result().pos;
            s = { name: n.name, pos: o, sizes: /* @__PURE__ */ new Map(), key: eo(o, /* @__PURE__ */ new Map()) };
          }
          return s;
        }
      };
    });
  }
  /** Variants of the areas ``roots`` (undefined: the whole sheet); variant i is variant i of each. */
  areasArranged(t, e) {
    const n = t.map((o) => this.areaVariants(o, e)).filter((o) => o.length);
    if (!n.length) return [];
    const s = Math.max(...n.map((o) => o.length));
    return Array.from({ length: s }, (o, r) => {
      let a;
      return {
        result: () => {
          if (!a) {
            const l = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
            for (const h of n) {
              const p = h[r % h.length].result();
              p.pos.forEach((u, m) => l.set(m, u)), p.sizes.forEach((u, m) => c.set(m, u));
            }
            a = { name: n[0][r % n[0].length].name, pos: l, sizes: c, key: eo(l, c) };
          }
          return a;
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
    const n = this.model.catalog, s = (y) => e.get(y.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((y) => y.type !== et && s(y)), r = this.blocks.filter((y) => y.type === et && s(y)), a = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
    for (const y of r) {
      if (en(y)) {
        const { w: $, h: k } = hn(y.params);
        l.set(y.id, { width: $, height: k });
        continue;
      }
      const x = this.areaVariants(y, e)[0].result();
      x.pos.forEach(($, k) => a.set(k, $)), x.sizes.forEach(($, k) => l.set(k, $));
    }
    const c = /* @__PURE__ */ new Map();
    for (const y of r) for (const x of Ie(this.blocks, n, [y.id])) c.set(x, y.id);
    const h = new Map(n), p = r.map((y) => {
      const x = this.blocks.filter((M) => e.get(M.id) === y.id && (ne.test(M.type) || se.test(M.type))).map((M) => ({ ...M, ...a.get(M.id) })), $ = this.view.stand.get(y.id), k = $ ? { ...$, entry: { ...$.entry, box: { ...$.entry.box, h: Math.max($.entry.box.h, l.get(y.id).height) } } } : ed(y, l.get(y.id), x, n);
      return h.set(k.entry.type, k.entry), k.block;
    }), u = (y, x) => {
      var $;
      return x.test((($ = this.model.block(y)) == null ? void 0 : $.type) ?? "") && e.get(y) === c.get(y) ? y : "";
    }, m = [];
    for (const y of this.wires) {
      const x = c.get(y.from[0]), $ = c.get(y.to[0]);
      x && x === $ || m.push({ ...y, from: x ? [x, u(y.from[0], se)] : y.from, to: $ ? [$, u(y.to[0], ne)] : y.to });
    }
    const v = (y) => {
      const x = /* @__PURE__ */ new Map();
      for (const k of o) {
        const M = (y == null ? void 0 : y.get(k.id)) ?? k;
        x.set(k.id, { x: M.x, y: M.y });
      }
      for (const k of r) {
        const M = (y == null ? void 0 : y.get(k.id)) ?? k, P = M.x - k.x, q = M.y - k.y;
        x.set(k.id, { x: k.x + P, y: k.y + q });
        for (const [w, _] of c) {
          if (_ !== k.id) continue;
          const E = a.get(w) ?? this.model.block(w);
          x.set(w, { x: E.x + P, y: E.y + q });
        }
      }
      const $ = new Map(l);
      if (t) {
        const k = r.map((M) => ({ ...M, params: { ...M.params, ...l.get(M.id) } }));
        $.set(t.id, bd(t, [...o, ...k], x, this.model));
      }
      return { pos: x, sizes: $ };
    }, f = [...o, ...p], g = Ji(Xi(f, m, { catalog: h }, [], t && vd(t)), f.length);
    return g.length ? g.map((y) => {
      let x;
      return { name: y.name, result: () => x ?? (x = v(y.result().pos)) };
    }) : [{ name: "Signal flow", result: () => v() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var n;
    const t = this.model.plan, e = t.blocks.filter((s) => s.sheet !== Dt(t, s));
    (n = t.sheets) != null && n.length || this.history.run(new Ge(this.sheets)), e.length && this.history.run(new ai(e.map((s) => s.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = pa(this.model.plan), n = [...this.sheets, { id: e, name: t || d("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new Ge(n, d("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var s;
    const n = e.trim();
    return !n || ((s = this.sheets.find((o) => o.id === t)) == null ? void 0 : s.name) === n ? !1 : (this.history.run(new Ge(this.sheets.map((o) => o.id === t ? { ...o, name: n } : o), d("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var s;
    const e = this.model.plan;
    if (this.sheets.length < 2) return d("The last sheet cannot be deleted");
    if (e.blocks.some((o) => Dt(e, o) === t)) return d("Sheet is not empty");
    const n = this.sheets[0].id;
    return this.history.run(new Ge(this.sheets.filter((o) => o.id !== t), d("Delete sheet"))), this.sheet === t && this.setSheet(((s = this.sheets[0]) == null ? void 0 : s.id) ?? n), null;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const n = [...this.sheets], s = n.findIndex((r) => r.id === t), o = s + e;
    s < 0 || o < 0 || o >= n.length || ([n[s], n[o]] = [n[o], n[s]], this.pinSheets(), this.history.run(new Ge(n, d("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  moveSelectionToSheet(t) {
    const e = new Set(this.selection.list());
    if (!e.size || t === this.sheet) return null;
    const n = ua(this.model.plan, e, t);
    return n.length ? d("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: n.length }) : (this.pinSheets(), this.history.run(new ai([...e], t)), this.setSheet(t), this.selection.set([...e]), this.emit(), null);
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const n of t) n.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, n = this.detachedWire, s = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, r = t.kind === "side" ? t : null, a = [
      this.model.version,
      e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : "",
      n ? Tt(n) : "",
      s ? `${s.net}:${s.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      r ? `${r.key}:${r.side}:${r.x}` : "",
      this.sheet
    ].join("|");
    if (a === this.layoutKey) return this.layoutCache;
    const l = (v) => e != null && e.ids.has(v.id) ? { ...v, x: v.x + e.dx, y: v.y + e.dy } : v, c = [];
    for (const v of this.wires) {
      if (n && te(v, n)) continue;
      const f = this.shownPort(v.from[0], v.from[1], "out", e), g = this.shownPort(v.to[0], v.to[1], "in", e);
      if (!f || !g) continue;
      const y = Le(v.from);
      c.push({
        wire: v,
        key: Tt(v),
        net: y,
        type: Yt(this.model, v.from[0], v.from[1], "out"),
        from: f,
        a: f,
        b: g,
        x: s && s.net === y ? s.x : v.x,
        y: o && o.key === Tt(v) ? o.y : v.y,
        xa: r && r.side === "a" && r.key === Tt(v) ? r.x : v.xa,
        xb: r && r.side === "b" && r.key === Tt(v) ? r.x : v.xb
      });
    }
    const h = this.shownBlocks.flatMap((v) => Uo(l(v), this.entryOf(v))), { routes: p, junctions: u } = Vo(c, void 0, h), m = new Map(c.map((v) => [v.net, v.type]));
    return this.layoutKey = a, this.layoutCache = {
      lines: c.map(({ wire: v, key: f, net: g, type: y, from: x }, $) => ({ wire: v, key: f, net: g, type: y, from: x, pts: p[$] })),
      junctions: u.map((v) => ({ ...v, type: m.get(v.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture;
    if (t.kind !== "wire" || !t.moved) return null;
    const e = this.wireTarget(t), n = e ? ss(this.model, t.fixed, e.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (e == null ? void 0 : e.at) ?? this.viewport.toWorld(t.cursor),
      type: Yt(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(n != null && n.ok),
      reason: n && !n.ok ? n.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", n = this.viewport.toWorld(t.cursor), s = Ad / this.viewport.scale;
    let o = null, r = s;
    for (const c of this.shownPorts(e)) {
      const h = Math.hypot(c.x - n.x, c.y - n.y);
      h <= r && (r = h, o = c);
    }
    if (o) return { port: o, at: o };
    if (e !== "out") return null;
    let a = null, l = s / 2;
    for (const c of this.layout().lines) {
      const { d: h, q: p } = yi(n, c.pts);
      h <= l && (l = h, a = { port: c.from, at: p });
    }
    return a;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", n = [];
    for (const s of this.shownPorts(e)) n.push({ ...s, ok: ss(this.model, t.fixed, s, t.detached).ok });
    return n;
  }
  get busy() {
    return this.gesture.kind !== "none";
  }
  // -- pointer -------------------------------------------------------------------
  /** Online: a click on a block selects it (shift/ctrl toggles), on the canvas clears the
   *  selection; it only highlights the block's wires, nothing can be edited. */
  viewSelect(t, e = !1) {
    if (t === null) {
      if (!this.selection.size) return;
      this.selection.clear();
    } else e ? this.selection.click(t, !0) : this.selection.set([t]);
    this.emit();
  }
  pointerDown(t, e, n = {}) {
    if (this.hint = "", this.quickAdd = null, n.pan) {
      this.gesture = { kind: "pan", last: e };
      return;
    }
    const s = !!(n.shift || n.ctrl);
    if (t.kind === "port") {
      this.startWire(t.id, t.port, t.dir, e);
      return;
    }
    if (t.kind === "wire") {
      s || this.selection.clear(), this.wireSelection.click(t.key, s), this.gesture = { kind: "wirePress", key: t.key, start: e, alt: !!n.alt }, this.emit();
      return;
    }
    if (t.kind === "const" || t.kind === "inputs") {
      this.selection.set([t.id]), this.wireSelection.clear(), t.kind === "inputs" && this.setInputCount(t.id, t.n), this.emit();
      return;
    }
    if (t.kind === "sidegrip") {
      const o = this.sideHandles().find((r) => r.key === t.key && r.side === t.side);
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
        const { w: r, h: a } = hn(o.params);
        this.gesture = { kind: "resize", id: o.id, start: e, w0: r, h0: a, w: r, h: a };
      }
      this.emit();
      return;
    }
    if (t.kind === "junction") {
      const o = this.layout().junctions.find((r) => r.net === t.net);
      o && (this.gesture = { kind: "bus", net: t.net, start: e, x0: o.x, x: o.x }), this.emit();
      return;
    }
    if (s || this.wireSelection.clear(), t.kind === "block") {
      if (this.selection.click(t.id, s), this.selection.has(t.id)) {
        const o = this.selection.list(), r = [...Ie(this.blocks, this.model.catalog, o)].filter((a) => !this.selection.has(a));
        this.gesture = { kind: "move", start: e, dx: 0, dy: 0, ids: [...o, ...r], grab: t.id };
      }
    } else
      s || this.selection.clear(), this.gesture = { kind: "marquee", start: e, end: e, additive: s };
    this.emit();
  }
  /**
   * Pointer moved. Blocks snap their ports onto the raster, wire grips snap to raster lines; with
   * ``alt`` both use the fine grid.
   */
  pointerMove(t, e = {}) {
    const n = this.gesture, s = e.alt ? W : O;
    if (n.kind === "pan")
      this.viewport.pan(t.x - n.last.x, t.y - n.last.y), n.last = t;
    else if (n.kind === "move") {
      const o = (t.x - n.start.x) / this.viewport.scale, r = (t.y - n.start.y) / this.viewport.scale, a = this.model.block(n.grab), l = a && !e.alt ? Mn(a, a.x + o, a.y + r, this.model) : null;
      n.dx = l ? l.x - a.x : tt(o), n.dy = l ? l.y - a.y : tt(r);
    } else if (n.kind === "marquee")
      n.end = t;
    else if (n.kind === "resize")
      n.w = Math.max(80, tt(n.w0 + (t.x - n.start.x) / this.viewport.scale)), n.h = Math.max(60, tt(n.h0 + (t.y - n.start.y) / this.viewport.scale));
    else if (n.kind === "wire")
      n.cursor = t, n.moved || (n.moved = Math.hypot(t.x - n.start.x, t.y - n.start.y) > 3);
    else if (n.kind === "wirePress") {
      if (Math.hypot(t.x - n.start.x, t.y - n.start.y) <= 3) return;
      this.dragFromWire(n, t);
    } else if (n.kind === "bus")
      n.x = tt(n.x0 + (t.x - n.start.x) / this.viewport.scale, s);
    else if (n.kind === "lane")
      n.y = tt(n.y0 + (t.y - n.start.y) / this.viewport.scale, s);
    else if (n.kind === "side")
      n.x = tt(n.x0 + (t.x - n.start.x) / this.viewport.scale, s);
    else
      return;
    this.emit();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new is(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new Ze(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new Ze(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new _i(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), n = this.viewport.toWorld(t.end), s = vi(e.x, e.y, n.x, n.y);
      if (s.w > 0 || s.h > 0) {
        const o = new Set(this.shownBlocks.map((r) => r.id));
        this.selection.set(this.model.blocksIn(s).filter((r) => o.has(r)), t.additive);
      }
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(t, e, n, s) {
    ({ id: t, port: e } = this.realPort(t, e, n));
    const o = this.shownPort(t, e, n);
    if (!o) return;
    const r = n === "in" ? ir(this.model, t, e) : void 0;
    let a = o;
    r && (a = this.shownPort(r.from[0], r.from[1], "out") ?? a), this.gesture = { kind: "wire", fixed: a, detached: r, start: s, cursor: s, moved: !1 }, this.hint = "", this.emit();
  }
  /** Dragging a wire: branch a new wire from its source (Alt: move the net's bus instead). */
  dragFromWire(t, e) {
    const n = this.layout().lines.find((o) => o.key === t.key);
    if (!n) {
      this.gesture = { kind: "none" };
      return;
    }
    if (t.alt) {
      const o = n.pts.length === 4 ? n.pts[1].x : null;
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: n.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = tt(o + (e.x - t.start.x) / this.viewport.scale, O));
      return;
    }
    this.wireSelection.clear();
    const s = yi(this.viewport.toWorld(t.start), n.pts).q;
    this.gesture = { kind: "wire", fixed: n.from, start: t.start, cursor: e, moved: !0, anchor: s };
  }
  /** Grip position: middle of the vertical segment of the single selected wire (``len`` = segment length). */
  busHandle() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return null;
    const e = this.layout().lines.find((o) => o.key === t[0]);
    if (!e || e.pts.length !== 4 || e.pts[1].x !== e.pts[2].x) return null;
    const [n, s] = [e.pts[1].y, e.pts[2].y];
    return { net: e.net, x: e.pts[1].x, y: (n + s) / 2, len: Math.abs(s - n) };
  }
  /** Move the vertical segment (bus) of the selected wire's net by ``dx`` (one undo step). */
  shiftBus(t) {
    const e = this.busHandle();
    return !e || !t ? !1 : (this.history.run(new is(e.net, tt(e.x + t, Math.abs(t) < O ? W : O))), !0);
  }
  /** Grip position: middle of the horizontal middle segment of the single selected backward wire. */
  laneHandle() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return null;
    const e = this.layout().lines.find((o) => o.key === t[0]);
    if (!e || e.pts.length !== 6 || e.pts[2].y !== e.pts[3].y) return null;
    const [n, s] = [e.pts[2].x, e.pts[3].x];
    return { key: e.key, x: (n + s) / 2, y: e.pts[2].y, len: Math.abs(s - n) };
  }
  /** Move the middle segment of the selected backward wire by ``dy`` (one undo step). */
  shiftLane(t) {
    const e = this.laneHandle();
    return !e || !t ? !1 : (this.history.run(new Ze(e.key, "y", tt(e.y + t, Math.abs(t) < O ? W : O))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => Tt(e) === t && e.y !== void 0) && this.history.run(new Ze(t, "y", void 0));
  }
  /** Grips on both vertical segments of the single selected backward wire (a = source side, b = target side). */
  sideHandles() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return [];
    const e = this.layout().lines.find((s) => s.key === t[0]);
    if (!e || e.pts.length !== 6 || e.pts[2].y !== e.pts[3].y) return [];
    const n = (s, o, r) => ({ key: e.key, side: s, x: o.x, y: (o.y + r.y) / 2, len: Math.abs(r.y - o.y) });
    return [n("a", e.pts[1], e.pts[2]), n("b", e.pts[3], e.pts[4])].filter((s) => s.len >= 12);
  }
  /** Reset one vertical segment of a backward wire to its automatic position. */
  resetSide(t, e) {
    const n = e === "a" ? "xa" : "xb";
    this.model.plan.wires.some((s) => Tt(s) === t && s[n] !== void 0) && this.history.run(new Ze(t, n, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => Le(e.from) === t && e.x !== void 0) && this.history.run(new is(t, void 0));
  }
  finishWire(t) {
    if (!t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new pe([t.detached], [], d("Delete wire")));
      return;
    }
    const n = ss(this.model, t.fixed, e.port, t.detached);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    const s = [t.detached, n.replaces].filter((o) => !!o);
    this.history.run(new pe(s, [n.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(t, e) {
    return Yt(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new Cl(t, e)), !0);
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
    const n = e && this.model.block(e.id), s = this.model.catalog.get(t), o = n && ht(n, U(this.model.catalog, n)).find((u) => u.dir === "out" && u.name === e.port), r = n && Yt(this.model, n.id, e.port, "out"), a = s && r && hr(s, {}, r);
    if (!o || !s || !a) {
      this.emit();
      return;
    }
    const l = this.model.createBlock(t, 0, 0), c = this.blocks.filter((u) => u.type !== et).flatMap((u) => [Vt(u, U(this.model.catalog, u)), ...fn(u, U(this.model.catalog, u))]).filter((u) => !!u);
    Object.assign(l, Wl(l, s, a, o, kt(s, l.params), c)), this.placeOnSheet([l]);
    const h = { from: [n.id, e.port], to: [l.id, a] }, p = sr(this.model, Le(h.from));
    return p !== void 0 && (h.x = p), this.history.run(new Ce([new Nn([l]), new pe([], [h])], d("Add block"))), this.selection.set([l.id]), this.wireSelection.clear(), this.offerNext(l.id), this.emit(), l.id;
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
    const n = this.viewport.toWorld(e), s = this.model.createBlock(t, 0, 0);
    return Object.assign(s, Mn(s, n.x, n.y, this.model)), this.placeOnSheet([s]), this.history.run(new Nn([s])), this.selection.set([s.id]), this.offerNext(s.id), this.emit(), s.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var s;
    const e = this.model.block(t), n = e && Object.keys(((s = U(this.model.catalog, e)) == null ? void 0 : s.outputs) ?? {})[0];
    this.quickAdd = n ? { id: t, port: n } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((s) => t.has(Tt(s)));
    if (!this.selection.size && !e.length) return;
    const n = [];
    e.length && n.push(new pe(e, [], d("Delete wires"))), this.selection.size && n.push(new nr(this.selection.list())), this.history.run(n.length === 1 ? n[0] : new Ce(n, d("Delete"))), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((n) => Tt(n) === t);
    e.length && (this.history.run(new pe(e, [], d("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, n = [], s) {
    const o = this.model.block(t);
    if (!o) return !1;
    const r = s ? Gc(this.model, t, e, s) : null;
    r && (e = r.patch);
    const a = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (a !== void 0 && er(this.model, t, a)) return !1;
    const l = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(o.params)) && (e.comment === void 0 || e.comment === (o.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(o.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(o.hand ?? {})) && (e.retain === void 0 || e.retain === (o.retain !== !1)) && (e.neg === void 0 || JSON.stringify(e.neg) === JSON.stringify(o.neg ?? [])), c = [];
    if (l || c.push(new rn(t, e)), r && (r.remove.length || r.add.length) && c.push(new pe(r.remove, r.add)), a !== void 0 && c.push(new Al(t, a)), n.length && c.push(new ga(n)), !c.length) return !1;
    const h = a !== void 0 && this.selection.has(t);
    return this.history.run(c.length === 1 ? c[0] : new Ce(c, n.length ? d("Rename reference") : d("Properties"))), h && this.selection.set([a], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, n) {
    const s = this.model.block(t);
    if (!s || (n === void 0 ? !(e in s.params) : s.params[e] === n)) return !1;
    const o = Ll(this.model, t, e, n);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const n = Rl(this.model, t, e);
    return n ? (this.history.run(n), !0) : !1;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, n = Object.fromEntries(Object.entries(t).filter(([s, o]) => s === "group" ? (e[s] ?? "") !== o : e[s] !== o));
    return Object.keys(n).length ? (this.history.run(new Il(n)), !0) : !1;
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
    this.selection.size && this.history.run(new _i(this.selection.list(), t * W, e * W));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, kr(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const n = this.viewport.toWorld(e ?? { x: 200, y: 150 }), s = qi(this.model, { blocks: t.blocks, wires: t.wires }, tt(n.x), tt(n.y));
    if (!s.blocks.length) return [];
    const o = s.blocks.find((l) => l.type !== et && l.type !== ee) ?? s.blocks[0], r = Mn(o, o.x, o.y, this.model);
    for (const l of s.blocks)
      l.x += r.x - o.x, l.y += r.y - o.y;
    s.label = d("Snippet “{name}”", { name: t.name }), this.placeOnSheet(s.blocks), this.history.run(s);
    const a = s.blocks.map((l) => l.id);
    return this.selection.set(a), this.emit(), a;
  }
  paste(t) {
    const e = typeof t == "string" ? dd(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const n = _d * this.pasteCount, s = qi(this.model, e, n, n);
    return s.blocks.length ? (this.placeOnSheet(s.blocks), this.history.run(s), this.selection.set(s.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  fit(t, e) {
    this.viewport.fit(this.model.bounds(), t, e), this.emit();
  }
}
const eo = (i, t) => wr(i) + [...t].map(([e, n]) => `;${e}=${n.width}x${n.height}`).join("");
var Od = Object.defineProperty, We = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Od(t, e, s), s;
};
let no = null;
function so() {
  return no ?? (no = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([i, t]) => ({
    uPlot: i.default ?? i,
    css: t.default
  }))), no;
}
const io = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"], Cd = 0.8, Fs = class Fs extends St {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), so().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), (t = this.resize) == null || t.disconnect(), (e = this.plot) == null || e.destroy(), this.plot = void 0, cancelAnimationFrame(this.frame);
  }
  updated(t) {
    var n;
    const e = JSON.stringify([this.keys, this.keys.map((s) => this.labels[s] ?? s), this.loaded]);
    this.result !== this.built.result || e !== this.built.sig || this.keys.length && !this.plot ? (this.built = { result: this.result, sig: e }, this.build()) : t.has("cursor") && !this.hovering && ((n = this.plot) == null || n.redraw(!1, !1));
  }
  fit() {
    const t = this.renderRoot.querySelector(".box");
    this.plot && t && this.plot.setSize(this.size(t));
  }
  size(t) {
    var n, s;
    const e = ((s = (n = this.plot) == null ? void 0 : n.root.querySelector(".u-legend")) == null ? void 0 : s.offsetHeight) ?? 24;
    return { width: Math.max(200, t.clientWidth), height: Math.max(80, this.clientHeight - e - 8) };
  }
  async build() {
    var g;
    const t = ++this.token;
    (g = this.plot) == null || g.destroy(), this.plot = void 0;
    const e = this.result, n = this.renderRoot.querySelector(".box");
    if (!e || !this.keys.length || !n || !this.loaded) return;
    const { uPlot: s, css: o } = await so();
    if (t !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const y = document.createElement("style");
      y.textContent = o, this.renderRoot.prepend(y);
    }
    const r = uc(e, this.keys), a = r.bool.filter(Boolean).length;
    let l = 0;
    const c = r.bool.map((y) => y ? l++ : -1), h = [r.x, ...r.ys.map((y, x) => r.bool[x] ? y.map(($) => $ === null ? null : $ * Cd + c[x]) : y)], p = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", u = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", m = { stroke: p, grid: { stroke: u, width: 1 }, ticks: { stroke: u, width: 1 } }, v = r.bool.some((y) => !y), f = {
      ...this.size(n),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, a)] } },
      axes: [
        { ...m, values: (y, x) => fc(x, (y.scales.x.max ?? 0) - (y.scales.x.min ?? 0), Gs()) },
        { ...m, scale: "y", show: v, size: 50 },
        { ...m, scale: "b", show: !1 }
      ],
      series: [
        { label: d("Time"), value: (y, x) => x === null ? "" : new Date(x * 1e3).toLocaleString(Gs()) },
        ...this.keys.map((y, x) => ({
          label: this.labels[y] ?? y,
          scale: r.bool[x] ? "b" : "y",
          stroke: io[x % io.length],
          width: 1.6,
          paths: s.paths.stepped({ align: 1 }),
          value: ($, k, M, P) => P === null ? "–" : Ne(r.bool[x] ? r.ys[x][P] === null ? null : r.ys[x][P] === 1 : r.ys[x][P])
        }))
      ],
      cursor: { drag: { x: !0, y: !1 }, points: { size: 6 } },
      legend: { live: !0 },
      hooks: {
        setCursor: [
          (y) => {
            const x = y.cursor.left ?? -1;
            if (this.hovering = x >= 0, x < 0) return;
            const $ = y.posToVal(x, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(
              () => this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: $ }, bubbles: !0, composed: !0 }))
            );
          }
        ],
        draw: [
          (y) => {
            if (this.hovering || !this.cursor) return;
            const x = y.valToPos(this.cursor, "x", !0);
            if (x < y.bbox.left || x > y.bbox.left + y.bbox.width) return;
            const $ = y.ctx;
            $.save(), $.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63", $.setLineDash([4, 3]), $.lineWidth = 1.2 * devicePixelRatio, $.beginPath(), $.moveTo(x, y.bbox.top), $.lineTo(x, y.bbox.top + y.bbox.height), $.stroke(), $.restore();
          }
        ]
      }
    };
    this.plot = new s(f, h, n), this.plot.over.addEventListener("dblclick", () => {
      var y;
      return (y = this.plot) == null ? void 0 : y.setScale("x", { min: e.t0, max: e.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? b`<div class="empty">${d("The chart could not be loaded.")}</div>` : this.keys.length ? b`<div class="box"></div>` : b`<div class="empty">${d("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
Fs.styles = jt`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let Kt = Fs;
We([
  L({ attribute: !1 })
], Kt.prototype, "result");
We([
  L({ attribute: !1 })
], Kt.prototype, "keys");
We([
  L({ attribute: !1 })
], Kt.prototype, "labels");
We([
  L({ type: Number })
], Kt.prototype, "cursor");
We([
  T()
], Kt.prototype, "loaded");
We([
  T()
], Kt.prototype, "failed");
customElements.define("yaac-trend", Kt);
function Sr(i) {
  return i.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function Ts(i, t) {
  const e = new Set(t);
  if (!e.has(i)) return i;
  for (let n = 2; ; n++) if (!e.has(`${i}_${n}`)) return `${i}_${n}`;
}
function oo(i, t) {
  const e = structuredClone(i);
  return e.id = Ts(`${i.id}_copy`, t), e.name = d("{name} (copy)", { name: i.name || i.id }), e.rev = 0, e.enabled = !1, e;
}
const Ps = "yaac-plan";
function Td(i, t) {
  const e = new Map(t.map((r) => [r.id, r])), n = [], s = /* @__PURE__ */ new Set(), o = (r) => {
    for (const a of r) {
      if (!$t(a.type)) continue;
      const l = a.type.slice(re.length), c = e.get(l);
      !c || s.has(l) || (s.add(l), o(c.blocks), n.push(c));
    }
  };
  return o(i), n;
}
function Pd(i, t = []) {
  const { rev: e, enabled: n, ...s } = structuredClone(i);
  s.blocks = Ai(s.blocks);
  const o = Td(i.blocks, t).map(({ id: r, name: a, desc: l, inputs: c, outputs: h, blocks: p, wires: u }) => ({ id: r, name: a, desc: l, inputs: c, outputs: h, blocks: Ai(p), wires: u }));
  return JSON.stringify({ kind: Ps, plan: s, ...o.length ? { types: o } : {} }, null, 2);
}
function Nd(i) {
  try {
    const t = JSON.parse(i);
    return (t == null ? void 0 : t.kind) !== Ps || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, blocks: Ms(e.blocks), desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function ro(i, t) {
  const e = (n) => JSON.stringify([n.inputs, n.outputs, n.blocks, n.wires]);
  return e(i) === e(t);
}
function zd(i, t, e) {
  const n = (s) => {
    for (const o of s) {
      if (!$t(o.type)) continue;
      const r = e.get(o.type.slice(re.length));
      r && (o.type = $e(r));
    }
  };
  n(i.blocks);
  for (const s of t)
    n(s.blocks), s.id = e.get(s.id) ?? s.id;
}
function Bd(i) {
  return `yaac_${Sr(i.id)}.json`;
}
function Ld(i, t) {
  let e;
  try {
    e = JSON.parse(i);
  } catch {
    throw new Error(d("Not a valid JSON file"));
  }
  const n = e, s = n && typeof n == "object" && n.kind === Ps ? n.plan : n;
  if (!s || typeof s != "object" || !Array.isArray(s.blocks) || !Array.isArray(s.wires))
    throw new Error(d("File contains no YAAC plan"));
  const o = Sr(typeof s.id == "string" && s.id ? s.id : String(s.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 3 },
    ...s,
    blocks: Ms(s.blocks),
    id: Ts(o, t),
    name: typeof s.name == "string" ? s.name : o,
    rev: 0,
    enabled: !1
  };
}
function Rd(i) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const n of i) {
    const s = String(((e = n.params) == null ? void 0 : e.entity_id) ?? "").trim();
    s.includes(".") && (t.get(s) ?? t.set(s, []).get(s)).push(n.id);
  }
  return t;
}
const Id = (i) => i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function Mr(i) {
  return [...i.message ?? [], i.exception ?? ""].join(`
`);
}
function Dd(i, t) {
  const e = Rd(t);
  if (!e.size) return [];
  const n = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${Id(o)}(?![\\w])`)]), s = [];
  for (const o of i) {
    const r = Mr(o), a = n.filter(([, l]) => l.test(r)).map(([l]) => l);
    a.length && s.push({ entry: o, entities: a, blocks: [...new Set(a.flatMap((l) => e.get(l)))] });
  }
  return s.sort((o, r) => r.entry.timestamp - o.entry.timestamp);
}
function jd(i, t) {
  return i.filter((e) => e.entry.timestamp > t).length;
}
function Hd(i) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const n of i) {
    const s = n.entry.level.toUpperCase();
    (!e || t.indexOf(s) < t.indexOf(e)) && (e = s);
  }
  return e;
}
const Ud = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error"], Er = 2e3;
function $n(i, t, e = Er) {
  if (!t.length) return i;
  const n = /* @__PURE__ */ new Map();
  for (const o of i) n.set(o.seq, o);
  for (const o of t) n.set(o.seq, o);
  const s = [...n.values()].sort((o, r) => o.seq - r.seq);
  return s.length > e ? s.slice(s.length - e) : s;
}
const Fd = { plan: "", entity: "", kinds: [] };
function Vd(i, t) {
  const e = new Set(t.kinds), n = [];
  for (let s = i.length - 1; s >= 0; s--) {
    const o = i[s];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || n.push(o);
  }
  return n;
}
function qd(i) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const n of i)
    n.plan && t.add(n.plan), n.entity && e.add(n.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class Wd {
  constructor(t = Er) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = $n([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = $n(this.held, t.entries, this.max) : this.entries = $n(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = $n(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function Kd(i) {
  return i.kind === "write_failed" || i.kind === "block_error" || i.kind === "plan" && i.text.startsWith("error") ? "error" : i.kind === "write_blocked" || i.kind === "plan" && i.text.startsWith("fallback") ? "warning" : "";
}
function Rt(i) {
  return i == null ? "–" : typeof i == "boolean" ? d(i ? "on" : "off") : String(typeof i == "number" ? Math.round(i * 1e3) / 1e3 : i);
}
function Gd(i) {
  const t = i.indexOf(":"), e = t < 0 ? i : i.slice(0, t), n = t < 0 ? "" : i.slice(t + 1);
  switch (e) {
    case "entity":
      return d("{id} changed", { id: n });
    case "timer":
      return d("timer of {id}", { id: n });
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
      return d("page reference {id}", { id: n });
    case "forecast":
      return d("forecast of {id}", { id: n });
    case "":
      return "";
    default:
      return i;
  }
}
function ao(i) {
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
function lo(i) {
  const t = i.indexOf(":"), e = t < 0 ? i : i.slice(0, t), n = t < 0 ? "" : i.slice(t + 1).trim(), o = {
    started: d("started"),
    stopped: d("stopped"),
    deleted: d("deleted"),
    promoted: d("now the last working version"),
    error: d("stopped with an error"),
    fallback: d("runs its last working version")
  }[e] ?? e;
  return n ? `${o}: ${n}` : o;
}
function Xd(i) {
  const t = `${Rt(i.old)} → ${Rt(i.new)}`, e = i.block ? i.port ? `${i.block}.${i.port}` : i.block : "";
  switch (i.kind) {
    case "write":
      return d("{entity}: {change}", { entity: i.entity, change: t });
    case "write_blocked":
      return d("{entity}: {value} not written (write protection)", { entity: i.entity, value: Rt(i.new) });
    case "write_failed":
      return d("{entity}: {value} refused: {error}", { entity: i.entity, value: Rt(i.new), error: i.text });
    case "hand":
      return i.new === null || i.new === void 0 ? d("{target}: manual mode off", { target: e }) : d("{target}: manual {value}", { target: e, value: Rt(i.new) });
    case "force":
      return i.new === null || i.new === void 0 ? d("{target}: released", { target: e }) : d("{target}: forced to {value}", { target: e, value: Rt(i.new) });
    case "tune":
      return d("{target}: {what} changed (rev {rev})", { target: e, what: i.text, rev: Rt(i.new) });
    case "plan":
      return i.new !== null && i.new !== void 0 ? `${lo(i.text)} (rev ${Rt(i.new)})` : lo(i.text);
    case "save":
      return i.text === "type" ? d("block type {id} saved (rev {rev})", { id: i.block, rev: Rt(i.new) }) : d("saved (rev {rev})", { rev: Rt(i.new) });
    case "block_error":
      return d("{target}: {error}", { target: e, error: i.text });
    default:
      return i.text;
  }
}
function co(i) {
  return i.plan ? { plan: i.plan, block: i.block ? i.block.split("/")[0] : "" } : null;
}
function En(i) {
  const t = i.trim();
  return t === Ut ? "" : t;
}
function Bn(i) {
  var t;
  return ((t = i.group) == null ? void 0 : t.trim()) || Ut;
}
function ho(i, t) {
  return Bn(i) === (t.trim() || Ut) ? null : En(t);
}
function Jd(i, t, e) {
  return !e.trim() || Bn({ group: e }) === t ? [] : i.filter((n) => Bn(n) === t).map((n) => n.id);
}
function Zd(i) {
  var t, e;
  if (i.kind === "plan") {
    const { plan: n, current: s, saved: o, online: r } = i;
    return [
      { action: "open", label: "Open", disabled: s },
      { action: "rename", label: "Rename" },
      { action: "settings", label: "Plan settings…", disabled: r && s },
      null,
      { action: "duplicate", label: "Create copy" },
      { action: "export", label: "Export as JSON", disabled: !o && !s },
      o ? n.enabled ? { action: "disable", label: "Disable" } : { action: "enable", label: "Enable" } : null,
      null,
      { action: "delete", label: o ? "Delete" : "Discard", danger: !0, disabled: r && s }
    ].filter((a, l, c) => a !== null || l > 0 && c[l - 1] !== null);
  }
  if (i.kind === "type") {
    const n = !!((t = i.type.used_by) != null && t.plans.length || (e = i.type.used_by) != null && e.types.length);
    return [
      { action: "open", label: "Open", disabled: i.current },
      { action: "settings", label: "Block type settings…" },
      null,
      { action: "delete", label: "Delete", danger: !0, disabled: n }
    ];
  }
  return i.kind === "group" ? [
    { action: "new", label: "New plan in this group" },
    { action: "rename-group", label: "Rename group", disabled: i.group === Ut }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
const An = ["auto", "light", "dark"], Ar = "yaac-theme";
function Yd(i, t, e) {
  return i !== "auto" ? i : t ?? e ? "dark" : "light";
}
function Qd(i) {
  return An[(An.indexOf(i) + 1) % An.length];
}
function th() {
  try {
    const i = localStorage.getItem(Ar);
    return An.includes(i) ? i : "auto";
  } catch {
    return "auto";
  }
}
function eh(i) {
  try {
    localStorage.setItem(Ar, i);
  } catch {
  }
}
const nh = jt`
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
    --yaac-textport: #db2777;
    --yaac-data: #7c3aed;
    --yaac-code-kw: #7c3aed;
    --yaac-code-str: #15803d;
    --yaac-code-num: #b45309;
    --yaac-code-com: #6b7280;
    --yaac-code-fn: #1d4ed8;
    --yaac-code-err: rgba(239, 68, 68, 0.16);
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
    --yaac-textport: #f472b6;
    --yaac-data: #a78bfa;
    --yaac-code-kw: #c4b5fd;
    --yaac-code-str: #86efac;
    --yaac-code-num: #fcd34d;
    --yaac-code-com: #8b93a3;
    --yaac-code-fn: #93c5fd;
    --yaac-code-err: rgba(248, 113, 113, 0.2);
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
var sh = Object.defineProperty, J = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && sh(t, e, s), s;
};
const tn = "\0new", ih = /* @__PURE__ */ new Set(), po = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function uo(i) {
  return i ? i.status === "fallback" && i.fallback_rev != null ? `${d("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: i.fallback_rev })}
${mt(i.error ?? "")}` : mt(i.error ?? "") : "";
}
const oh = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, Vs = class Vs extends St {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.themeMode = th(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.btLimit = ic(localStorage.getItem("yaac-btlimit")), this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.dropSheet = "", this.navCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = Fd, this.evVersion = 0, this.tail = new Wd(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate();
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
    var e, n, s, o;
    this.hass && Rr(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new la(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", Yd(this.themeMode, (s = (n = this.hass) == null ? void 0 : n.themes) == null ? void 0 : s.darkMode, !!((o = this.media) != null && o.matches)));
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = Xs(this.catalog);
    for (const n of this.catalog) (t = this.editor) == null || t.model.catalog.set(n.type, n);
    (e = this.editor) == null || e.syncStale(), this.snippets = Wn(this.snippets);
  }
  toggleTheme() {
    this.themeMode = Qd(this.themeMode), eh(this.themeMode);
  }
  async init() {
    try {
      this.catalog = Xs(await this.api.catalog()), this.loadCodePolicy(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
    } catch (t) {
      this.fail(t);
    }
  }
  /** Options for Python code blocks; an older backend without ``yaac/code/policy`` leaves it null. */
  async loadCodePolicy() {
    try {
      this.codePolicy = await this.api.codePolicy();
    } catch {
      this.codePolicy = null;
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
      this.snippets = Wn(await this.api.snippets());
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
    this.catalog = wl(this.catalog, this.blockTypes);
    const t = (e = this.editor) == null ? void 0 : e.model.catalog;
    if (t) {
      for (const n of [...t.keys()]) $t(n) && t.delete(n);
      for (const n of this.catalog) $t(n.type) && t.set(n.type, n);
      this.editor.syncStale(), this.requestUpdate();
    }
  }
  /** Save the selected blocks as a snippet (same name = overwrite after confirm). */
  async saveSnippet() {
    var r;
    const t = this.editor, e = (t == null ? void 0 : t.selection.list()) ?? [];
    if (!t || !e.length) return this.notify(d("Select blocks first"), "error");
    const n = (r = prompt(d("Snippet from {n} blocks – name:", { n: e.length }), "")) == null ? void 0 : r.trim();
    if (!n) return;
    const s = this.snippets.find((a) => !a.builtin && a.name.toLowerCase() === n.toLowerCase());
    if (s && !confirm(d("Overwrite snippet “{name}”?", { name: s.name }))) return;
    const o = hd(t.model, e, n, (s == null ? void 0 : s.id) ?? pd(n, this.snippets.map((a) => a.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = Wn(await this.api.snippets()), this.notify(d("Snippet “{name}” saved", { name: n }));
    } catch (a) {
      this.fail(a);
    }
  }
  insertSnippet(t) {
    var r;
    const e = this.editor, n = this.snippets.find((a) => a.id === t);
    if (!e || !n || this.live) return;
    const s = (r = this.renderRoot.querySelector("yaac-canvas")) == null ? void 0 : r.getBoundingClientRect(), o = e.insertSnippet(n, s ? { x: s.width / 3, y: s.height / 3 } : void 0);
    this.snippetInserted(n.name, o);
  }
  /** Toast after inserting a snippet: how many blocks still need an entity. */
  snippetInserted(t, e) {
    const n = this.editor;
    if (!n || !e.length) return;
    const s = e.map((r) => n.model.block(r)).filter((r) => r !== void 0), o = Dl(s, n.model.catalog);
    this.notify(
      o ? d("Snippet “{name}” inserted – pick entities for {n} marked blocks", { name: t, n: o }) : d("Snippet “{name}” inserted – wire its inputs/outputs", { name: t })
    );
  }
  async deleteSnippet(t) {
    const e = this.snippets.find((n) => n.id === t);
    if (!(!e || !confirm(d("Delete snippet “{name}” permanently?", { name: e.name }))))
      try {
        await this.api.deleteSnippet(t), this.snippets = await this.api.snippets();
      } catch (n) {
        this.fail(n);
      }
  }
  /** Click on a reference target label: open the counterpart (another sheet or plan). */
  async jumpRef(t) {
    const e = this.editor, n = e && Mo(e.refs, e.model.plan).get(t), s = n == null ? void 0 : n.targets[0];
    if (!e || !s) return this.notify(d("No counterpart for this reference"), "error");
    if (s.plan_id !== e.model.plan.id && e.history.dirty && !this.live)
      return this.notify(d("Unsaved changes: save first"), "error");
    await this.gotoSheet(s.plan_id, s.sheet, s.block_id);
  }
  setEditor(t) {
    var e;
    this.typeEdit = null, this.stopLive(), (e = this.unsub) == null || e.call(this), this.dialog = null, t.serverRefs = this.refs;
    try {
      t.history.persist(new Br(t.model.plan.id, localStorage));
    } catch {
    }
    this.editor = t, this.unsub = t.onChange(() => this.requestUpdate()), this.updateComplete.then(() => {
      var n;
      return (n = this.canvas) == null ? void 0 : n.fit();
    });
  }
  async open(t) {
    var s;
    if ((s = this.editor) != null && s.history.dirty && !confirm(d("Discard unsaved changes?"))) return;
    const e = await this.api.getPlan(t), n = !!this.live && !this.sim;
    this.setEditor(new Qe(e, gn(this.catalog))), this.notify(""), n && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var n;
    (n = this.editor) != null && n.history.dirty && !confirm(d("Discard unsaved changes?")) || (this.setEditor(new Qe(t, gn(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(oo(t.model.toJSON(), this.plans.map((e) => e.id)), d("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([Pd(t, this.blockTypes)], { type: "application/json" })), n = document.createElement("a");
    n.href = e, n.download = Bd(t), n.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var n;
      const e = (n = t.files) == null ? void 0 : n[0];
      if (e)
        try {
          const s = await e.text(), o = Ld(s, this.plans.map((h) => h.id)), r = Nd(s), a = await this.importTypes(o, r), l = Mi(o.blocks, r), c = a ? d("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: a }) : d("“{name}” imported – save to create it", { name: o.name });
          this.loadUnsaved(o, l.length ? `${c}. ${d("Contains Python code blocks ({ids}) – read their code before you enable the plan.", { ids: l.join(", ") })}` : c);
        } catch (s) {
          this.notify(s.message, "error");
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
    const n = new Map(this.blockTypes.map((a) => [a.id, a])), s = /* @__PURE__ */ new Set([...n.keys(), ...e.map((a) => a.id)]), o = /* @__PURE__ */ new Map(), r = [];
    for (const a of e) {
      const l = n.get(a.id), c = this.blockTypes.find((h) => h.id.startsWith(`${a.id}_`) && /^\d+$/.test(h.id.slice(a.id.length + 1)) && ro(h, a));
      if (!l) r.push(a);
      else {
        if (ro(l, a)) continue;
        if (c) o.set(a.id, c.id);
        else {
          const h = Ts(a.id, s);
          confirm(
            d("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: a.name, id: a.id, copy: h })
          ) && (s.add(h), o.set(a.id, h), r.push(a));
        }
      }
    }
    zd(t, e, o);
    for (const a of r) await this.api.saveType(a, null);
    return r.length && await this.loadTypes(), r.length;
  }
  async deleteCurrent() {
    const t = this.editor;
    if (!t) return;
    const e = t.model.plan.id, n = this.plans.some((s) => s.id === e);
    if (confirm(n ? d("Delete plan “{name}” permanently?", { name: t.model.plan.name || e }) : d("Discard unsaved plan?")))
      try {
        n && await this.api.deletePlan(e), t.history.markSaved(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan(), this.notify(n ? d("Plan deleted") : "");
      } catch (s) {
        this.fail(s);
      }
  }
  newPlan(t = "") {
    var s;
    if ((s = this.editor) != null && s.history.dirty && !confirm(d("Discard unsaved changes?"))) return;
    const e = `plan_${Date.now().toString(36)}`, n = _o(e, d("New plan"));
    t && (n.group = t), this.setEditor(new Qe(n, gn(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t) {
      if (this.typeEdit) return this.saveTypeSheet();
      try {
        const e = t.model.toJSON(), n = await this.api.savePlan(e, e.rev);
        t.model.plan.rev = n.rev, t.model.plan.enabled = n.enabled, t.history.markSaved();
        const s = await this.saveRefRenames(t.model.pendingRefRenames);
        t.model.pendingRefRenames = [], this.notify(
          s ? d("Saved (revision {rev}), {n} linked references renamed in other plans", { rev: n.rev, n: s }) : d("Saved (revision {rev})", { rev: n.rev })
        ), await this.refresh();
      } catch (e) {
        this.fail(e);
      }
    }
  }
  planName(t) {
    var e;
    return ((e = this.plans.find((n) => n.id === t)) == null ? void 0 : e.name) || t;
  }
  /** Open block type ``id`` in the editor as its own sheet. */
  async openType(t) {
    var s, o, r;
    if (((s = this.typeEdit) == null ? void 0 : s.id) === t || (o = this.editor) != null && o.history.dirty && !confirm(d("Discard unsaved changes?"))) return;
    const e = this.blockTypes.find((a) => a.id === t);
    if (!e) return this.notify(d("Unknown block type {id}", { id: t }), "error");
    this.setEditor(new Qe($r(e), gn(this.catalog))), this.typeEdit = e;
    const n = ((r = e.used_by) == null ? void 0 : r.plans.length) ?? 0;
    this.notify(
      n === 1 ? d("Editing block type “{name}” – saving changes the plan that uses it", { name: e.name }) : n ? d("Editing block type “{name}” – saving changes {n} plans that use it", { name: e.name, n }) : ""
    );
  }
  /** Save the open type sheet; a change that breaks plans or types is only saved after confirming. */
  async saveTypeSheet() {
    var o;
    const t = this.editor, e = this.typeEdit;
    if (!t || !e) return;
    const { type: n, problems: s } = ad(t.model.plan, t.model.catalog, e);
    if (s.length) return this.notify(s.join(" · "), "error");
    try {
      let r;
      try {
        r = await this.api.saveType(n, e.rev);
      } catch (l) {
        if (!(l instanceof on) || l.code !== "type_impact" || !l.impact) throw l;
        const c = ld(l.impact, (p) => this.planName(p)), h = `${d("This change breaks:")}
${c}

${d("Save anyway? Plans that no longer run keep running their last working version.")}`;
        if (!confirm(h)) return;
        r = await this.api.saveType(n, e.rev, !0);
      }
      t.model.plan.rev = r.rev, t.history.markSaved(), await this.refresh(), this.typeEdit = this.blockTypes.find((l) => l.id === r.id) ?? r;
      const a = ((o = this.typeEdit.used_by) == null ? void 0 : o.plans.length) ?? 0;
      this.notify(
        a === 1 ? d("Block type saved (revision {rev}), 1 plan uses it", { rev: r.rev }) : a ? d("Block type saved (revision {rev}), {n} plans use it", { rev: r.rev, n: a }) : d("Block type saved (revision {rev})", { rev: r.rev })
      );
    } catch (r) {
      this.fail(r);
    }
  }
  /** Save area ``frame`` as a new block type, optionally replacing the area with an instance. */
  async saveAreaAsType(t, e) {
    const n = this.editor;
    if (!n) return;
    const { type: s, problems: o } = Vi(n.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(s, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: r, id: a } = id(n.model, t, s);
        n.history.run(r), n.selection.set([a]);
      }
      this.notify(
        e.replace ? d("Block type “{name}” saved – the area is now one block, save the plan to keep it", { name: s.name }) : d("Block type “{name}” saved – it is in the library under “My blocks”", { name: s.name })
      );
    } catch (r) {
      this.fail(r);
    }
  }
  /** New name and description of a stored type (saved at once; the open sheet keeps its edits). */
  async setTypeMeta(t, e) {
    var s;
    const n = this.blockTypes.find((o) => o.id === t);
    if (n)
      try {
        const { ports: o, used_by: r, ...a } = n, l = await this.api.saveType({ ...a, name: e.name, desc: e.desc }, n.rev);
        this.closeDialog(), await this.refresh(), ((s = this.typeEdit) == null ? void 0 : s.id) === t && this.editor && (this.typeEdit = { ...this.typeEdit, name: l.name, desc: l.desc, rev: l.rev }, this.editor.model.plan.name = l.name, this.editor.model.plan.rev = l.rev), this.notify(d("Block type “{name}” saved", { name: l.name }));
      } catch (o) {
        this.fail(o);
      }
  }
  /** Delete a block type that nothing uses. */
  async deleteType(t) {
    var s, o, r, a;
    const e = this.blockTypes.find((l) => l.id === t);
    if (!e) return;
    const n = [...(((s = e.used_by) == null ? void 0 : s.plans) ?? []).map((l) => this.planName(l)), ...((o = e.used_by) == null ? void 0 : o.types) ?? []];
    if (n.length) return this.notify(d("“{name}” is used by {list} – remove its blocks there first", { name: e.name, list: n.join(", ") }), "error");
    if (confirm(d("Delete block type “{name}” permanently?", { name: e.name || t })))
      try {
        await this.api.deleteType(t);
        const l = ((r = this.typeEdit) == null ? void 0 : r.id) === t;
        l && ((a = this.editor) == null || a.history.markSaved()), await this.refresh(), l && (this.plans.length ? await this.open(this.plans[0].id) : this.newPlan()), this.notify(d("Block type deleted"));
      } catch (l) {
        this.fail(l);
      }
  }
  /** Write queued reference renames into the other plans (each plan saved once). */
  async saveRefRenames(t) {
    let e = 0;
    for (const n of new Set(t.map((s) => s.plan_id))) {
      const s = await this.api.getPlan(n), o = va(s, t.filter((r) => r.plan_id === n));
      o && await this.api.savePlan(s, s.rev ?? 0), e += o;
    }
    return e;
  }
  /** Switch to online mode: subscribe to live values of the saved plan. */
  async goOnline() {
    const t = this.editor;
    if (!t || this.live && !this.sim) return;
    const e = t.model.plan.id;
    if (!this.plans.some((s) => s.id === e)) return this.notify(d("Save the plan first"), "error");
    this.sim && this.stopLive();
    const n = new Dn();
    this.dialog = null;
    try {
      const s = await this.api.subscribeLive(e, (o) => {
        n.apply(o), this.live === n && (this.liveVersion = n.version, n.deleted && (this.stopLive(), this.notify(d("Plan was deleted"), "error")));
      });
      if (this.editor !== t) return s();
      this.liveUnsub = s, this.live = n, this.liveVersion = n.version, t.history.dirty ? this.notify(d("Unsaved changes: live values show the saved version"), "error") : n.status === "fallback" ? this.notify(d("This version does not run – live values of the last working version"), "error") : n.status !== "running" && this.notify(d("Plan is not running – no live values"));
    } catch (s) {
      this.fail(s);
    }
  }
  stopLive() {
    var t, e;
    (t = this.liveUnsub) == null || t.call(this), this.liveUnsub = void 0, (e = this.simUnsub) == null || e.call(this), this.simUnsub = void 0, this.sim = null, this.live = void 0, this.drill = [], this.backtest = null;
  }
  /** Simulation: run the shown plan (also unsaved) in a sandbox from the current HA states. Writes nothing. */
  async goSim() {
    const t = this.editor;
    if (!t || this.sim) return;
    (this.live || this.backtest) && this.stopLive();
    const e = new bc();
    this.dialog = null;
    try {
      const n = await this.api.subscribeSim({ plan: t.model.plan, start: "now", speed: 1, playing: !0 }, (s) => {
        var r, a;
        const o = (r = e.info) == null ? void 0 : r.error;
        e.apply(s), this.sim === e && (this.liveVersion = e.version, this.requestUpdate(), s.ended ? (this.stopLive(), this.notify(s.ended === "idle" ? d("Simulation ended after 10 minutes without use") : d("Simulation ended"), "error")) : (a = e.info) != null && a.error && !o && this.notify(`${d("Simulation stopped with an error")}: ${mt(e.info.error)}`, "error"));
      });
      if (this.editor !== t) return n();
      this.simUnsub = n, this.sim = e, this.live = e.live, this.liveVersion = e.version, e.missing.length && this.notify(d("No start value for {ids}: click the input to set one", { ids: e.missing.join(", ") }), "error");
    } catch (n) {
      this.fail(n);
    }
  }
  async simControl(t) {
    const e = this.sim;
    if (e)
      try {
        const n = await this.api.simControl(e.session, t);
        if (this.sim !== e) return;
        e.setInfo(n), this.liveVersion = e.version, this.requestUpdate();
      } catch (n) {
        this.fail(n);
      }
  }
  renderSimBar() {
    const t = this.sim, e = t == null ? void 0 : t.info;
    if (!t || !e) return "";
    const n = !t.active, s = Object.entries(e.writes).map(([o, r]) => `${o}: ${r}`).join(`
`);
    return b`<div class="sim-bar">
      ${e.playing ? b`<button title=${d("Pause")} ?disabled=${n} @click=${() => this.simControl({ action: "pause" })}>${Z("pause", 14)}</button>` : b`<button title=${d("Play")} ?disabled=${n} @click=${() => this.simControl({ action: "play" })}>${Z("play", 14)}</button>`}
      <button title=${d("Step: to the next timer or input change")} ?disabled=${n} @click=${() => this.simControl({ action: "step" })}>${Z("step", 14)}</button>
      <span class="sep"></span>
      ${yc.map(
      (o) => b`<button class=${e.speed === o ? "on" : ""} title=${d("Speed: {n} simulated seconds per second", { n: o })}
          @click=${() => this.simControl({ action: "speed", speed: o })}>${o}×</button>`
    )}
      <span class="sep"></span>
      ${gc.map(
      (o) => b`<button title=${d("Jump ahead")} ?disabled=${n || e.target !== null} @click=${() => this.simControl({ action: "jump", seconds: o.s })}>${d(o.label)}</button>`
    )}
      <span class="clock" title=${d("Simulated time")}>${$c(e.now)}</span>
      <span class="muted">${t.elapsed()}</span>
      ${e.target !== null ? b`<span class="muted">${d("Running…")}</span>` : ""}
      ${e.slow ? b`<span class="chip warn" title=${d("The plan cannot keep up with this speed: the simulated time runs slower")}>${d("slow")}</span>` : ""}
      ${e.done && !e.error ? b`<span class="chip warn">${d("End of the simulated span")}</span>` : ""}
      ${e.error ? b`<span class="chip warn" title=${mt(e.error)}>${Z("warning", 12)} ${d("Error")}</span>` : ""}
      <span class="spacer"></span>
      <span class="muted" title=${s || d("Values the outputs would have written (nothing is written)")}>${d("Writes")}: ${t.writes()}</span>
      <button title=${d("End the simulation")} @click=${() => this.stopLive()}>${Z("stop", 14)} ${d("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(t = ((e) => (e = this.backtest) == null ? void 0 : e.range)() ?? "24 h") {
    var l;
    const n = this.editor;
    if (!n) return;
    this.live && this.stopLive();
    const s = ((l = Bi.find((c) => c.id === t)) == null ? void 0 : l.s) ?? 86400, o = Math.floor(Date.now() / 1e3), r = this.backtest, a = { range: t, loading: !0, keys: (r == null ? void 0 : r.keys) ?? [], cursor: o, result: r == null ? void 0 : r.result };
    this.backtest = a, this.dialog = null;
    try {
      const c = n.model.plan, h = await this.api.replay({ plan: c, t0: o - s, t1: o, points: 1500, max_seconds: this.btLimit });
      if (this.backtest !== a || this.editor !== n) return;
      const p = a.keys.length ? a.keys.filter((u) => u in h.series) : dc(c, h);
      this.backtest = { ...a, loading: !1, result: h, keys: p, live: Li(h, o) }, this.liveVersion++, h.error ? this.notify(`${d("Backtest stopped with an error")}: ${mt(h.error)}`, "error") : h.truncated && h.t_end && this.notify(d("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(h.t_end), s: this.btLimit }), "error");
    } catch (c) {
      this.backtest === a && (this.backtest = { ...a, loading: !1 }), this.fail(c);
    }
  }
  setLimit(t) {
    this.btLimit = t, localStorage.setItem("yaac-btlimit", String(t));
  }
  setCursor(t) {
    const e = this.backtest;
    e != null && e.result && (this.backtest = { ...e, cursor: t, live: Li(e.result, t) }, this.liveVersion++);
  }
  pickPort(t, e, n) {
    const s = this.backtest, o = this.editor;
    if (!(s != null && s.result) || !o) return;
    const r = hc(o.model.plan, t, e, n);
    if (!(r in s.result.series)) return this.notify(d("No values recorded for {key}", { key: r }), "error");
    if (!fr(s.result.series[r]) && !s.keys.includes(r))
      return this.notify(d("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: r }));
    this.backtest = { ...s, keys: pc(s.keys, r) };
  }
  /** Legend names: block id and port, with the entity of input/output blocks. */
  trendLabels(t) {
    var s;
    const e = this.editor, n = {};
    for (const o of t) {
      const [r] = o.split("."), a = (s = e == null ? void 0 : e.model.block(r)) == null ? void 0 : s.params.entity_id;
      n[o] = typeof a == "string" && a ? `${o} (${a})` : o;
    }
    return n;
  }
  renderTrend() {
    const t = this.backtest;
    if (!t) return "";
    const e = t.result, n = [];
    e != null && e.missing.length && n.push(d("No history: {ids}", { ids: e.missing.join(", ") }));
    for (const [r, a] of Object.entries((e == null ? void 0 : e.assumed) ?? {})) n.push(`${r}: ${mt(a)}`);
    const o = Object.keys((e == null ? void 0 : e.writes) ?? {}).map((r) => `${r}: ${mc(e, r)}`).join(" · ");
    return b`<div class="trend">
      <div class="trend-bar">
        ${Bi.map(
      (r) => b`<button class=${t.range === r.id ? "on" : ""} ?disabled=${t.loading} @click=${() => this.goBacktest(r.id)}>${r.id}</button>`
    )}
        <button title=${d("Run again (current plan state)")} ?disabled=${t.loading} @click=${() => this.goBacktest()}>${Z("play", 14)}</button>
        <select title=${d("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${t.loading}
          @change=${(r) => this.setLimit(Number(r.target.value))}>
          ${ur.map((r) => b`<option value=${r} ?selected=${r === this.btLimit}>${d("max. {s} s", { s: r })}</option>`)}
        </select>
        ${t.loading ? b`<span class="muted">${d("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${e ? b`<span class="muted" title=${d("Values the outputs would have written (nothing is written)")}>${d("Writes")}: ${o || "–"}</span>` : ""}
        ${n.length ? b`<span class="chip warn" title=${n.join(`
`)}>${Z("warning", 12)} ${n.length}</span>` : ""}
      </div>
      <yaac-trend .result=${e} .keys=${t.keys} .labels=${this.trendLabels(t.keys)} .cursor=${t.cursor}
        @yaac-cursor=${(r) => this.setCursor(r.detail.t)}></yaac-trend>
    </div>`;
  }
  /** Online: open the inside of instance ``id`` of the shown sheet (read-only, live values). */
  drillInto(t) {
    var h;
    const e = ((h = this.drill.at(-1)) == null ? void 0 : h.editor) ?? this.editor, n = e == null ? void 0 : e.model.block(t);
    if (!this.live || !e || !n || !$t(n.type)) return;
    const s = this.blockTypes.find((p) => $e(p.id) === n.type);
    if (!s) return this.notify(d("Block type {id} not found", { id: n.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, r = new Set(e.model.plan.wires.filter((p) => p.to[0] === t).map((p) => p.to[1])), { plan: a, fed: l } = rd(s, n, r), c = new Qe(a, new Map(this.editor.model.catalog));
    this.drill = [...this.drill, { id: o, name: s.name, editor: c, fed: l }], this.updateComplete.then(() => {
      var p;
      return (p = this.canvas) == null ? void 0 : p.fit();
    });
  }
  /** Live state of the shown drill level (recomputed when the live state changes). */
  drillLive() {
    const t = this.drill.at(-1), e = this.live;
    if (!t || !e) return e;
    const n = this.scoped;
    if (n && n.live === e && n.prefix === t.id && n.version === e.version) return n.view;
    const s = t.editor.model.plan.blocks.filter((r) => $t(r.type)).map((r) => {
      var a;
      return { id: r.id, outputs: ((a = this.blockTypes.find((l) => $e(l.id) === r.type)) == null ? void 0 : a.outputs) ?? [] };
    }), o = ec(e, t.id, s);
    return this.scoped = { live: e, prefix: t.id, version: e.version, view: o }, o;
  }
  renderCrumbs() {
    if (!this.drill.length) return "";
    const t = this.editor;
    return b`<div class="crumbs">
      <a @click=${() => this.drill = []}>${t.model.plan.name || t.model.plan.id}</a>
      ${this.drill.map((e, n) => b`<span>›</span>${n === this.drill.length - 1 ? b`<b title=${e.id}>${e.id.split("/").at(-1)} (${e.name})</b>` : b`<a title=${e.id} @click=${() => this.drill = this.drill.slice(0, n + 1)}>${e.id.split("/").at(-1)} (${e.name})</a>`}`)}
      <span class="ro">${d("read-only")}</span>
      <button title=${d("Back (Esc)")} @click=${() => this.drill = this.drill.slice(0, -1)}>×</button>
    </div>`;
  }
  async setForce(t, e, n) {
    var o;
    const s = this.editor;
    if (!(!s || !this.live))
      try {
        const r = this.sim;
        let a;
        if (r) {
          const c = await this.api.simSet(r.session, vc((o = s.model.block(t)) == null ? void 0 : o.type, t, e, n));
          r.setInfo(c.sim), a = c.forces;
        } else a = await this.api.force(s.model.plan.id, t, e, n);
        const l = this.live;
        if (!l) return;
        l.apply({ forces: a, removed: { forces: [...l.forces.keys()].filter((c) => !(c in a)) } }), this.liveVersion = l.version;
      } catch (r) {
        this.fail(r);
      }
  }
  /** Persisted manual mode from the online popup; updates the local plan without dirtying it. */
  async setHand(t, e, n) {
    var o, r, a;
    const s = this.editor;
    if (!(!s || this.sim)) {
      if (s.history.dirty) return this.notify(d("Save first: manual mode changes the saved plan"), "error");
      try {
        const l = await this.api.hand(s.model.plan.id, t, e, n), c = s.model.block(t);
        if (s.model.plan.rev = l.rev, c) {
          const h = { ...c.hand };
          l.hand ? h[e] = l.hand : delete h[e], Object.keys(h).length ? c.hand = h : delete c.hand;
        }
        this.requestUpdate(), (r = (o = this.shadowRoot) == null ? void 0 : o.querySelector("yaac-canvas")) == null || r.requestUpdate(), this.notify((a = l.hand) != null && a.on ? d("{port} in manual mode", { port: `${t}.${e}` }) : d("{port} back to automatic", { port: `${t}.${e}` })), await this.refresh();
      } catch (l) {
        this.fail(l);
      }
    }
  }
  async releaseAll() {
    const t = this.live;
    if (t)
      for (const e of [...t.forces.keys()]) {
        const n = e.lastIndexOf(".");
        await this.setForce(e.slice(0, n), e.slice(n + 1), null);
      }
  }
  async toggleEnabled() {
    const t = this.editor, e = this.plans.find((n) => n.id === (t == null ? void 0 : t.model.plan.id));
    if (!(!t || !e))
      try {
        const n = await this.api.enablePlan(e.id, !e.enabled);
        t.model.plan.enabled = n.enabled, await this.refresh();
      } catch (n) {
        this.fail(n);
      }
  }
  /** Online: send the edited block to the running plan (live when possible), undo on error. */
  async tuneBlock(t) {
    const e = this.editor, n = e == null ? void 0 : e.model.block(t);
    if (!(!e || !n || !this.live)) {
      if (this.sim) {
        try {
          await this.api.simSet(this.sim.session, { action: "set_params", block_id: t, params: n.params }), this.notify(d("{id}: applied in the simulation (save to keep it)", { id: t }));
        } catch (s) {
          e.undo(), this.fail(s);
        }
        this.requestUpdate();
        return;
      }
      try {
        const s = await this.api.tune(
          e.model.plan.id,
          t,
          { params: n.params, comment: n.comment ?? "", expose: n.expose ?? {}, hand: n.hand ?? {}, retain: n.retain !== !1 },
          e.model.plan.rev
        );
        e.model.plan.rev = s.rev, e.history.markSaved(), this.notify(s.live ? d("{id}: applied (live)", { id: t }) : d("{id}: applied, plan restarted", { id: t })), await this.refresh();
      } catch (s) {
        e.undo(), e.history.markSaved(), this.fail(s);
      }
      this.requestUpdate();
    }
  }
  editBlock(t) {
    var e, n;
    if (this.live && !this.sim && ((e = this.editor) != null && e.history.dirty))
      return this.notify(d("Unsaved changes: switch to edit mode and save first"), "error");
    t && ((n = this.editor) != null && n.model.block(t)) && (this.dialog = { kind: "block", id: t });
  }
  closeDialog() {
    var t;
    this.dialog = null, (t = this.canvas) == null || t.focus();
  }
  renderDialog() {
    var a, l, c;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "refRename")
      return b`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(h) => {
        const p = h.detail.map((u) => ({ plan_id: u.plan_id, block_id: u.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, p), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "plan")
      return b`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((h) => h.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((h) => h.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(h) => {
        t.setPlanSettings(h.detail), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const h = t.model.block(e.frame), p = ((h == null ? void 0 : h.comment) ?? "").split(/\r?\n/)[0].trim();
      return b`<yaac-type-dialog mode="area" .typeName=${p} .taken=${this.blockTypes.map((u) => u.id)}
        .problems=${(u) => Vi(t.model, e.frame, u).problems}
        @close=${() => this.closeDialog()}
        @apply=${(u) => this.saveAreaAsType(e.frame, u.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const h = this.blockTypes.find((p) => p.id === e.id);
      return h ? b`<yaac-type-dialog mode="edit" .typeId=${h.id} .typeName=${h.name} .desc=${h.desc ?? ""}
        .usedBy=${[...(((a = h.used_by) == null ? void 0 : a.plans) ?? []).map((p) => this.planName(p)), ...((l = h.used_by) == null ? void 0 : l.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(p) => this.setTypeMeta(h.id, p.detail)}></yaac-type-dialog>` : "";
    }
    const n = t.model.block(e.id), s = n && U(t.model.catalog, n);
    if (!n || !s) return "";
    const o = new Set(t.model.plan.wires.filter((h) => h.to[0] === n.id).map((h) => h.to[1])), r = {};
    if (this.live)
      for (const h of t.model.plan.wires.filter((p) => p.to[0] === n.id)) {
        const p = this.live.value(h.from[0], h.from[1]);
        typeof p == "number" && (r[h.to[1]] = p);
      }
    return b`<yaac-block-dialog .block=${n} .refNames=${ba(t.refs)} .entry=${s} .wired=${o} .states=${((c = this.hass) == null ? void 0 : c.states) ?? {}} .liveInputs=${r}
      .codePolicy=${this.codePolicy} .codeCheck=${(h) => this.api.codeCheck(h)}
      .idError=${this.live ? void 0 : (h) => er(t.model, n.id, h)}
      ?typeActions=${!this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: n.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(n.type.slice(re.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(h) => {
      var f;
      const p = String(n.params.name ?? ""), u = String(((f = h.detail.params) == null ? void 0 : f.name) ?? p), m = u !== p ? ya(t.refs, t.model.plan, n.id, p) : [];
      if (m.length) {
        this.dialog = { kind: "refRename", id: n.id, patch: h.detail, from: p, to: u, links: m };
        return;
      }
      const v = t.updateBlock(n.id, h.detail, [], h.detail.portMap);
      this.closeDialog(), v && this.live && this.tuneBlock(n.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav() {
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, n = [...this.plans];
    if (t && !this.typeEdit && !n.some((a) => a.id === e) && n.push({ id: e, name: `${t.model.plan.name} (${d("new")})`, group: t.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen)
      return b`<nav class="nav closed"><button class="navbtn" title=${d("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${d("Plans")}</span></nav>`;
    const s = !!this.live, o = n.find((a) => a.id === this.dragPlan), r = (a) => ({
      kind: "plan",
      plan: a,
      current: a.id === e,
      saved: this.plans.some((l) => l.id === a.id),
      online: s
    });
    return b`<nav class="nav" @contextmenu=${(a) => this.openNavMenu(a, { kind: "empty" })}>
      <div class="navhead"><span>${d("Plans")}</span><button class="navbtn" title=${d("Collapse navigator")} @click=${() => this.toggleNav()}>«</button></div>
      <div class="navtree">
      ${fa(n).map(
      (a) => {
        var l;
        return b`<details open class=${this.dropGroup === a.group ? "drop" : ""}
            @dragover=${(c) => {
          !o || ho(o, a.group) === null || (c.preventDefault(), c.dataTransfer.dropEffect = "move", this.dropGroup = a.group);
        }}
            @dragleave=${(c) => {
          !c.currentTarget.contains(c.relatedTarget) && this.dropGroup === a.group && (this.dropGroup = "");
        }}
            @drop=${(c) => {
          c.preventDefault(), this.dropOnGroup(a.group);
        }}>
          <summary @contextmenu=${(c) => this.openNavMenu(c, { kind: "group", group: a.group })}>${((l = this.renaming) == null ? void 0 : l.kind) === "group" && this.renaming.key === a.group ? this.renameInput(a.group, (c) => this.renameGroup(a.group, c)) : d(a.group)}</summary>
          ${a.plans.map((c) => {
          var v;
          const h = c.id === e, p = h ? t.sheets : Zt(c), u = (h ? t.model.plan.name : c.name) || c.id, m = ((v = this.renaming) == null ? void 0 : v.kind) === "plan" && this.renaming.key === c.id;
          return b`<div class="plan ${h ? "on" : ""} ${this.dragPlan === c.id ? "dragging" : ""}" title=${uo(c) || d(po[c.status] ?? c.status)}
                draggable=${m ? "false" : "true"}
                @dragstart=${(f) => {
            f.dataTransfer.setData("application/x-yaac-plan", c.id), f.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = c.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !h && !m && this.open(c.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: c.id }}
                @contextmenu=${(f) => this.openNavMenu(f, r(c))}>
                <span class="led ${c.status}"></span>${m ? this.renameInput(u, (f) => this.renamePlan(c.id, f)) : u}</div>
              ${p.length > 1 || h ? p.map(
            (f) => b`<div class="sheet ${h && t.sheet === f.id ? "on" : ""}"
                      @contextmenu=${(g) => this.openNavMenu(g, r(c))}
                      @click=${() => this.gotoSheet(c.id, f.id)}>${f.name}</div>`
          ) : ""}`;
        })}</details>`;
      }
    )}
      ${this.blockTypes.length ? b`<details open class="types">
            <summary>${d("My blocks")}</summary>
            ${this.blockTypes.map((a) => {
      var h, p;
      const l = ((h = this.typeEdit) == null ? void 0 : h.id) === a.id, c = ((p = a.used_by) == null ? void 0 : p.plans.length) ?? 0;
      return b`<div class="plan ${l ? "on" : ""}" title=${`${a.desc || a.id}
${c === 1 ? d("Used by 1 plan") : d("Used by {n} plans", { n: c })}`}
                @click=${() => !l && this.openType(a.id)}
                @contextmenu=${(u) => this.openNavMenu(u, { kind: "type", type: a, current: l })}>
                <span class="led type"></span>${a.name || a.id}</div>`;
    })}</details>` : ""}
      ${o ? b`<div class="newgroup ${this.dropGroup === tn ? "drop" : ""}"
            @dragover=${(a) => {
      a.preventDefault(), this.dropGroup = tn;
    }}
            @dragleave=${() => this.dropGroup === tn && (this.dropGroup = "")}
            @drop=${(a) => {
      a.preventDefault(), this.dropOnGroup(tn);
    }}>+ ${d("Drop here for a new group")}</div>` : ""}
      </div>
    </nav>`;
  }
  /** Inline name field in the navigator: Enter or leaving it commits, Escape cancels. */
  renameInput(t, e) {
    let n = !1;
    const s = (o) => {
      n || (n = !0, this.renaming = null, o !== null && o.trim() && o.trim() !== t && e(o.trim()));
    };
    return b`<input class="ren" .value=${t} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
      @click=${(o) => o.stopPropagation()} @dblclick=${(o) => o.stopPropagation()}
      @keydown=${(o) => {
      o.stopPropagation(), o.key === "Enter" ? s(o.target.value) : o.key === "Escape" && s(null);
    }}
      @blur=${(o) => s(o.target.value)} />`;
  }
  openNavMenu(t, e) {
    var n, s;
    (s = (n = t.target).closest) != null && s.call(n, "input") || (t.preventDefault(), t.stopPropagation(), this.navCtx = { x: t.clientX, y: t.clientY, target: e });
  }
  renderNavMenu() {
    const t = this.navCtx;
    if (!t) return "";
    const e = (n) => {
      n.preventDefault(), this.navCtx = null;
    };
    return b`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" style="left:${t.x}px;top:${t.y}px"
        @keydown=${(n) => n.key === "Escape" && e(n)}>
        ${Zd(t.target).map(
      (n) => n ? b`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => void this.navAction(n.action, t.target)}>${d(n.label)}</button>` : b`<hr />`
    )}
      </div>`;
  }
  /** Keep the context menu inside the window and focus its first entry; focus a new rename field. */
  updated(t) {
    var s;
    if (t.has("renaming") && this.renaming) {
      const o = this.renderRoot.querySelector(".nav input.ren");
      o == null || o.focus(), o == null || o.select();
    }
    if (!t.has("navCtx") || !this.navCtx) return;
    const e = this.renderRoot.querySelector(".ctxmenu");
    if (!e) return;
    const n = e.getBoundingClientRect();
    n.right > innerWidth - 4 && (e.style.left = `${Math.max(4, innerWidth - n.width - 4)}px`), n.bottom > innerHeight - 4 && (e.style.top = `${Math.max(4, innerHeight - n.height - 4)}px`), (s = e.querySelector("button:not([disabled])")) == null || s.focus();
  }
  async navAction(t, e) {
    var r;
    if (this.navCtx = null, e.kind === "type") {
      t === "open" ? await this.openType(e.type.id) : t === "settings" ? this.dialog = { kind: "typeSettings", id: e.type.id } : t === "delete" && await this.deleteType(e.type.id);
      return;
    }
    if (e.kind !== "plan") {
      t === "new" ? this.newPlan(e.kind === "group" ? En(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
      return;
    }
    const { plan: n, current: s } = e, o = async () => s ? this.editor.model.toJSON() : await this.api.getPlan(n.id);
    try {
      switch (t) {
        case "open":
          return await this.open(n.id);
        case "rename":
          this.renaming = { kind: "plan", key: n.id };
          return;
        case "settings":
          s || await this.open(n.id), ((r = this.editor) == null ? void 0 : r.model.plan.id) === n.id && (this.dialog = { kind: "plan" });
          return;
        case "duplicate":
          return this.loadUnsaved(oo(await o(), this.plans.map((a) => a.id)), d("Copy created – save to create it"));
        case "export":
          return this.download(await o());
        case "enable":
        case "disable": {
          const a = await this.api.enablePlan(n.id, t === "enable");
          return s && (this.editor.model.plan.enabled = a.enabled), await this.refresh(), this.notify(a.enabled ? d("Plan enabled") : d("Plan disabled"));
        }
        case "delete":
          return s ? await this.deleteCurrent() : confirm(d("Delete plan “{name}” permanently?", { name: n.name || n.id })) ? (await this.api.deletePlan(n.id), await this.refresh(), this.notify(d("Plan deleted"))) : void 0;
      }
    } catch (a) {
      this.fail(a);
    }
  }
  /** Rename or move a plan: saved plans via the backend (no restart), the open unsaved one in the editor. */
  async setMeta(t, e) {
    const n = this.editor, s = (n == null ? void 0 : n.model.plan.id) === t ? n : void 0;
    if (!this.plans.some((r) => r.id === t)) {
      s == null || s.setPlanSettings(e);
      return;
    }
    const o = await this.api.setPlanMeta(t, e);
    if (s) {
      const r = s.model.plan;
      e.name !== void 0 && (r.name = o.name), e.group !== void 0 && (r.group = o.group || void 0), r.rev = o.rev;
    }
  }
  async renamePlan(t, e) {
    try {
      await this.setMeta(t, { name: e }), await this.refresh();
    } catch (n) {
      this.fail(n);
    }
  }
  async renameGroup(t, e) {
    const n = Jd(this.plans, t, e), s = this.editor;
    try {
      for (const o of n) await this.setMeta(o, { group: En(e) });
      s && !this.plans.some((o) => o.id === s.model.plan.id) && Bn(s.model.plan) === t && s.setPlanSettings({ group: En(e) }), await this.refresh();
    } catch (o) {
      this.fail(o), await this.refresh();
    }
  }
  async dropOnGroup(t) {
    var o, r;
    const e = this.dragPlan;
    this.dragPlan = this.dropGroup = "";
    const n = this.plans.find((a) => a.id === e) ?? (((o = this.editor) == null ? void 0 : o.model.plan.id) === e ? this.editor.model.plan : void 0);
    if (!n) return;
    if (t === tn) {
      const a = (r = prompt(d("Name of the new group"))) == null ? void 0 : r.trim();
      if (!a) return;
      t = a;
    }
    const s = ho(n, t);
    if (s !== null)
      try {
        await this.setMeta(e, { group: s }), await this.refresh(), this.notify(d("“{name}” moved to {group}", { name: n.name || e, group: d(s || Ut) }));
      } catch (a) {
        this.fail(a);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? Dd(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, n = t.model.plan.id, s = this.logSeen[n] ?? 0, o = jd(e, s), r = Hd(o ? e.filter((c) => c.entry.timestamp > s) : e), a = o ? r === "ERROR" || r === "CRITICAL" ? "error" : "warning" : "seen", l = this.logTab;
    return b`<button class="logbtn ${a}" title=${d("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${Z(o ? "warning" : "list")}
        ${o ? b`<span class="n"><span>${o}</span></span>` : e.length ? b`<span>${e.length}</span>` : ""}</button>
      ${this.logOpen ? b`<div class="logpop">
            <header>
              <div class="tabs">
                <button class=${l === "events" ? "on" : ""} @click=${() => this.setLogTab("events")}>${d("Events")}</button>
                <button class=${l === "ha" ? "on" : ""} @click=${() => this.setLogTab("ha")}>${d("Home Assistant log")}${e.length ? ` (${e.length})` : ""}</button>
              </div>
              <span class="sp"></span>
              ${l === "events" ? b`<button title=${this.tail.paused ? d("Show the new entries and follow again") : d("Stop adding new entries to the list")}
                      @click=${() => this.toggleEventPause()}>${this.tail.paused ? d("Resume ({n} new)", { n: this.tail.pending }) : d("Pause")}</button>
                    <button title=${d("Delete all entries of the event log")} @click=${() => void this.clearEventLog()}>${d("Clear")}</button>` : b`<button title=${d("Load the log again")} @click=${() => void this.loadLog()}>${d("Refresh")}</button>
                    <button ?disabled=${!o} @click=${() => this.markLogSeen(n, e)}>${d("Mark as read")}</button>`}
              <button title=${d("Close")} @click=${() => this.toggleConsole(!1)}>✕</button></header>
            ${l === "events" ? this.renderEvents() : this.renderHaLog(e, s)}
          </div>` : ""}`;
  }
  when(t) {
    const e = new Date(t * 1e3);
    return e.toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? e.toLocaleTimeString() : e.toLocaleString();
  }
  /** YAAC event log: filters and the entries, newest first (click opens the plan at the block). */
  renderEvents() {
    this.evVersion;
    const t = this.evFilter, e = this.tail.entries, { plans: n, entities: s } = qd(e), o = new Map(this.plans.map((p) => [p.id, p.name || p.id])), r = (p) => o.get(p) ?? p, a = Vd(e, t), l = 300, c = (p) => this.evFilter = { ...t, ...p }, h = (p) => p.target.value;
    return b`<div class="evfilter">
        <select title=${d("Plan")} @change=${(p) => c({ plan: h(p) })}>
          <option value="" ?selected=${!t.plan}>${d("All plans")}</option>
          ${n.map((p) => b`<option value=${p} ?selected=${t.plan === p}>${r(p)}</option>`)}
        </select>
        <select title=${d("Entity")} @change=${(p) => c({ entity: h(p) })}>
          <option value="" ?selected=${!t.entity}>${d("All entities")}</option>
          ${s.map((p) => b`<option value=${p} ?selected=${t.entity === p}>${p}</option>`)}
        </select>
        <select title=${d("Kind")} @change=${(p) => c({ kinds: h(p) ? [h(p)] : [] })}>
          <option value="" ?selected=${!t.kinds.length}>${d("All kinds")}</option>
          ${Ud.map((p) => b`<option value=${p} ?selected=${t.kinds[0] === p}>${ao(p)}</option>`)}
        </select>
      </div>
      ${a.slice(0, l).map((p) => this.renderEvent(p, r))}
      ${a.length > l ? b`<div class="hint">${d("{n} older entries – narrow the filter to see them.", { n: a.length - l })}</div>` : ""}
      <div class="hint">${e.length ? d("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : d("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const n = Kd(t), s = co(t);
    return b`<div class="logitem ${n}" title=${s != null && s.block ? d("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${n}">${ao(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? b`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${Xd(t)}${t.trigger ? b`<span class="trg"> ← ${Gd(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const n = (s) => {
      const o = [];
      let r = Mr(s.entry).trim();
      for (; ; ) {
        let a = -1, l = "";
        for (const c of s.entities) {
          const h = r.indexOf(c);
          h >= 0 && (a < 0 || h < a) && ([a, l] = [h, c]);
        }
        if (a < 0) break;
        o.push(r.slice(0, a), b`<mark>${l}</mark>`), r = r.slice(a + l.length);
      }
      return o.push(r), o;
    };
    return b`${t.map(
      (s) => b`<div class="logitem ${s.entry.timestamp > e ? "new" : ""}" title=${d("Click to select the block")}
          @click=${() => this.showLogBlocks(s)}>
          <div class="meta"><span class="lvl ${s.entry.level.toUpperCase()}">${s.entry.level}</span>
            <span>${this.when(s.entry.timestamp)}</span>${(s.entry.count ?? 1) > 1 ? b`<span>${d("{n}×", { n: s.entry.count ?? 1 })}</span>` : ""}
            <span>${s.entry.name}</span></div>
          <div class="msg">${n(s)}</div></div>`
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
    var o, r;
    const e = co(t);
    if (!e || !this.plans.some((a) => a.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const n = this.editor, s = e.block && (n == null ? void 0 : n.model.plan.id) === e.plan ? n.model.block(e.block) : void 0;
    !n || !s || (n.setSheet(Dt(n.model.plan, s)), n.selection.set([s.id]), (r = this.canvas) == null || r.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((n) => n.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, n = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !n) return;
    const s = Dt(e.model.plan, n);
    e.setSheet(s), e.selection.set(t.blocks.filter((r) => {
      const a = e.model.block(r);
      return !!a && Dt(e.model.plan, a) === s;
    })), (o = this.canvas) == null || o.focus();
  }
  toggleNav() {
    this.navOpen = !this.navOpen, localStorage.setItem("yaac-nav", this.navOpen ? "1" : "0");
  }
  async gotoSheet(t, e, n) {
    var o;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== t && await this.open(t);
    const s = this.editor;
    !s || s.model.plan.id !== t || (s.setSheet(e), n && s.selection.set([n]), this.fitSoon());
  }
  fitSoon() {
    requestAnimationFrame(() => {
      var t;
      return (t = this.renderRoot.querySelector("yaac-canvas")) == null ? void 0 : t.fit();
    });
  }
  /** Sheet tabs under the canvas; drop selected blocks on a tab to move them. */
  renderTabs(t, e) {
    const n = /* @__PURE__ */ new Map();
    for (const s of t.model.plan.blocks) n.set(Dt(t.model.plan, s), (n.get(Dt(t.model.plan, s)) ?? 0) + 1);
    return b`<div class="tabs">
      ${t.sheets.map(
      (s, o) => b`<div class="tab ${t.sheet === s.id ? "on" : ""} ${this.dropSheet === s.id ? "drop" : ""}"
          title=${e ? s.name : d("Click: show · double-click: rename")}
          @click=${() => {
        t.setSheet(s.id), this.fitSoon();
      }}
          @dblclick=${() => !e && this.renameSheet(t, s.id)}>
          ${s.name}<span class="n">${n.get(s.id) ?? 0}</span>
          ${!e && t.sheet === s.id && t.sheets.length > 1 ? b`<span class="tb" title=${d("Move left")} @click=${(r) => this.sheetOp(r, () => o > 0 && t.moveSheet(s.id, -1))}>‹</span>
                <span class="tb" title=${d("Move right")} @click=${(r) => this.sheetOp(r, () => t.moveSheet(s.id, 1))}>›</span>
                <span class="tb" title=${d("Delete empty sheet")} @click=${(r) => this.sheetOp(r, () => {
        const a = t.removeSheet(s.id);
        a && this.notify(a, "error");
      })}>×</span>` : ""}</div>`
    )}
      ${e ? "" : b`<button title=${d("Add sheet")} @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>`}
      ${!e && t.selection.size && t.sheets.length > 1 ? b`<select title=${d("Move selection to another sheet")} @change=${(s) => {
      const o = s.target.value;
      s.target.value = "";
      const r = o && t.moveSelectionToSheet(o);
      r && this.notify(r, "error"), this.requestUpdate();
    }}>
            <option value="">${d("Move selection to …")}</option>
            ${t.sheets.filter((s) => s.id !== t.sheet).map((s) => b`<option value=${s.id}>${s.name}</option>`)}
          </select>` : ""}
    </div>`;
  }
  renameSheet(t, e) {
    const n = t.sheets.find((o) => o.id === e), s = prompt(d("Sheet name"), (n == null ? void 0 : n.name) ?? "");
    s !== null && t.renameSheet(e, s), this.requestUpdate();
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
    if (!(t instanceof on)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? d("Conflict: the plan was changed elsewhere – please reload") : t.errors.length && t.message !== t.errors.join("; ") ? `${mt(t.message)}: ${t.errors.map(mt).join("; ")}` : t.errors.length === 1 ? mt(t.errors[0]) : mt(t.message);
    this.notify(e, "error");
  }
  render() {
    var c, h, p, u, m, v, f;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, n = this.plans.find((g) => g.id === e), s = (n == null ? void 0 : n.status) ?? "new", o = !!this.live || !!this.backtest, r = ((c = this.live) == null ? void 0 : c.forces.size) ?? 0, a = [...(((h = this.live) == null ? void 0 : h.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([g, y]) => `${g} = ${y}`).join(`
`), l = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    return b`
      <div class="toolbar">
        <div class="brand"><span class="logo">${Z("logo", 18)}</span><span>YAAC</span></div>
        <div class="select">
          <select title=${d("Choose plan")} @change=${(g) => this.open(g.target.value)}>
            ${this.plans.map(
      (g) => b`<option value=${g.id} ?selected=${g.id === e}>${(g.id === e ? t.model.plan.name : g.name) || g.id}</option>`
    )}
            ${t && !n ? b`<option selected value="">${this.typeEdit ? `${d("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${d("new")})`}</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title=${d("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${Z("file")}<span class="label">${d("New")}</span></button>
          <button title=${d("Duplicate")} ?disabled=${!t || o || !!this.typeEdit} @click=${() => this.duplicate()}>${Z("copy")}</button>
          <button title=${d("Export as JSON")} ?disabled=${!t || !!this.typeEdit} @click=${() => this.exportCurrent()}>${Z("download")}</button>
          <button title=${d("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${Z("upload")}</button>
          <button title=${this.typeEdit ? d("Delete block type") : d("Delete plan")} ?disabled=${!t || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${Z("trash")}</button>
          <button title=${this.typeEdit ? d("Block type settings") : d("Plan settings")} ?disabled=${!t || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${Z("gear")}</button>
        </div>
        <div class="group">
          <button title=${d("Undo (Ctrl+Z)")} ?disabled=${o || !(t != null && t.history.canUndo)} @click=${() => t == null ? void 0 : t.undo()}>${Z("undo")}</button>
          <button title=${d("Redo (Ctrl+Y)")} ?disabled=${o || !(t != null && t.history.canRedo)} @click=${() => t == null ? void 0 : t.redo()}>${Z("redo")}</button>
          <button title=${d("Properties (double-click, Enter)")} ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${Z("sliders")}</button>
          <button title=${d("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !t}
            @click=${() => this.arrange()}>${Z("layout")}<span class="label">${d("Arrange")}</span></button>
          <button title=${d("Save selection as snippet")} ?disabled=${o || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${Z("snippet")}</button>
          <button title=${d("Delete selection (Del)")} ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${Z("trash")}
          </button>
        </div>
        <div class="mode">
          <button class=${o ? "" : "on"} title=${d("Edit")} ?disabled=${!t} @click=${() => this.stopLive()}>
            ${Z("edit")}<span class="label">Edit</span></button>
          <button class="${this.backtest ? "on backtest" : ""}" ?disabled=${!t || !!this.typeEdit}
            title=${d("Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them")}
            @click=${() => this.backtest ? void 0 : this.goBacktest()}>${Z("chart")}<span class="label">${d("Backtest")}</span></button>
          <button class="${this.sim ? "on sim" : ""}" ?disabled=${!t || !!this.typeEdit}
            title=${d("Simulation: run the plan in a sandbox from the current states, set inputs by hand, play fast (nothing is written)")}
            @click=${() => this.goSim()}>${Z("flask")}<span class="label">${d("Simulation")}</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" ?disabled=${!t || !n}
            title=${n ? d("Online: live values, click an output to force it") : this.typeEdit ? d("A block type runs inside the plans that use it") : d("Save the plan first")}
            @click=${() => this.goOnline()}>${Z("play")}<span class="label">Online</span></button>
        </div>
        ${n && !this.typeEdit ? b`<button title=${n.enabled ? d("Stop plan") : d("Start plan")} @click=${() => this.toggleEnabled()}>
              ${n.enabled ? d("Stop") : d("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${r ? b`<span class="chip forces" title="${a}\n${d("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${r === 1 ? d("1 force active") : d("{n} forces active", { n: r })}</span>` : ""}
        ${t ? b`${this.typeEdit ? b`<span class="chip" title=${this.typeEdit.desc ?? ""}>${d("Block type")} · ${(((p = this.typeEdit.used_by) == null ? void 0 : p.plans.length) ?? 0) === 1 ? d("used by 1 plan") : d("used by {n} plans", { n: ((u = this.typeEdit.used_by) == null ? void 0 : u.plans.length) ?? 0 })}</span>` : b`<span class="chip ${s}" title=${uo(n)}><span class="led"></span>${d(po[s] ?? s)}</span>`}
              ${o && ((m = this.live) != null && m.load) ? b`<span class="chip count" title=${Yl(this.live.load)}>${Zl(this.live.load)}</span>` : ""}
              ${this.codePolicy && !this.codePolicy.code && Mi(t.model.plan.blocks).length ? b`<span class="chip warn" title=${d("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${d("Python off")}</span>` : ""}
              <span class="chip count">${d("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        <button title=${d(oh[this.themeMode])} @click=${() => this.toggleTheme()}>${Z(l)}</button>
        <span class="divider"></span>
        <button class="primary" title=${d("Save (Ctrl+S)")} ?disabled=${!t} @click=${() => this.save()}>
          ${Z("save")}<span class="label">${d("Save")}</span>${t != null && t.history.dirty ? b`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main ${this.sim ? "sim" : this.live ? "online" : this.backtest ? "backtest" : ""}" @yaac-port-pick=${(g) => this.pickPort(g.detail.id, g.detail.port, g.detail.dir)} @yaac-force=${(g) => this.setForce(g.detail.id, g.detail.port, g.detail.value)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-ref-jump=${(g) => this.jumpRef(g.detail.id)}
        @yaac-tune=${(g) => this.tuneBlock(g.detail.id)}
        @yaac-hand=${(g) => this.setHand(g.detail.id, g.detail.port, g.detail.change)} @yaac-edit-block=${(g) => this.editBlock(g.detail.id)}
        @keydown=${(g) => {
      (g.ctrlKey || g.metaKey) && g.key.toLowerCase() === "s" && !o && (g.preventDefault(), this.save()), g.key === "Escape" && this.drill.length && (this.drill = this.drill.slice(0, -1));
    }}
        @yaac-drill=${(g) => this.drillInto(g.detail.id)}>
        ${this.renderNav()}
        ${o ? "" : b`<yaac-library .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-snippet-insert=${(g) => this.insertSnippet(g.detail.id)}
          @yaac-snippet-delete=${(g) => this.deleteSnippet(g.detail.id)}
          @yaac-type-open=${(g) => this.openType(g.detail.id)}></yaac-library>`}
        <div class="work">
          ${this.renderLog()}
          ${this.renderCrumbs()}
          <yaac-canvas .editor=${((v = this.drill.at(-1)) == null ? void 0 : v.editor) ?? t} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest} .pick=${!!this.backtest} .sim=${!!this.sim} .fed=${((f = this.drill.at(-1)) == null ? void 0 : f.fed) ?? ih}
            @yaac-snippet-inserted=${(g) => this.snippetInserted(g.detail.name, g.detail.ids)}></yaac-canvas>
          ${this.renderTrend()}
          ${this.renderSimBar()}
          ${t && !this.drill.length ? this.renderTabs(t, o) : ""}
        </div>
        ${this.renderDialog()}${this.renderNavMenu()}
        ${this.message ? b`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
Vs.styles = [
  nh,
  jt`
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
      .chip.warn { color: var(--yaac-warn); }
      .toast { position: absolute; left: 50%; bottom: 20px; transform: translateX(-50%); z-index: 2; max-width: 70%;
        padding: 10px 16px; border-radius: 12px; font-size: 13px; color: #fff; background: var(--yaac-toast);
        box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); animation: pop 0.18s ease-out; }
      .toast.error { background: #b91c1c; }
      @keyframes pop { from { opacity: 0; transform: translate(-50%, 8px); } }
      .mode { display: flex; padding: 3px; border-radius: 11px; background: var(--yaac-surface-2); }
      .mode button { height: 30px; padding: 0 12px; }
      .mode button.on { background: var(--yaac-surface); color: var(--yaac-text); box-shadow: 0 1px 2px var(--yaac-shadow); }
      .mode button.on.online { color: var(--yaac-ok); }
      .mode button.on.backtest { color: var(--yaac-accent); }
      .main.backtest { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--yaac-accent) 55%, transparent); }
      .mode button.on.sim { color: var(--yaac-warn); }
      .main.sim { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--yaac-warn) 55%, transparent); }
      .sim-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 4px 8px; font-size: 12px;
        border-top: 1px solid var(--yaac-border); background: var(--yaac-surface); }
      .sim-bar button { padding: 2px 8px; font-size: 12px; }
      .sim-bar button.on { background: var(--yaac-surface-2); color: var(--yaac-accent); font-weight: 600; }
      .sim-bar .clock { font-variant-numeric: tabular-nums; font-weight: 600; padding: 0 6px; }
      .sim-bar .spacer { flex: 1; }
      .sim-bar .sep { width: 1px; height: 16px; background: var(--yaac-border); margin: 0 4px; }
      .trend { display: flex; flex-direction: column; height: 34%; min-height: 170px; border-top: 1px solid var(--yaac-border); background: var(--yaac-surface); }
      .trend-bar { display: flex; align-items: center; gap: 4px; padding: 4px 8px; font-size: 12px; }
      .trend-bar button { padding: 2px 8px; font-size: 12px; }
      .trend-bar button.on { background: var(--yaac-surface-2); color: var(--yaac-accent); font-weight: 600; }
      .trend-bar .spacer { flex: 1; }
      .trend-bar select { font-size: 12px; padding: 1px 2px; }
      .trend-bar .muted { color: var(--yaac-muted); }
      .trend yaac-trend { flex: 1; min-height: 0; padding: 0 8px 4px; }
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
      .logbtn.warning { color: var(--yaac-warn); border-color: color-mix(in srgb, var(--yaac-warn) 55%, transparent); }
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
      .logitem .lvl.WARNING { color: var(--yaac-warn); }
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
      .logitem .lvl.warning { color: var(--yaac-warn); }
      .logitem.error { box-shadow: inset 3px 0 0 var(--yaac-error); }
      .logitem.warning { box-shadow: inset 3px 0 0 var(--yaac-warn); }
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
let K = Vs;
J([
  L({ attribute: !1 })
], K.prototype, "hass");
J([
  L({ type: Boolean })
], K.prototype, "narrow");
J([
  L({ attribute: !1 })
], K.prototype, "api");
J([
  T()
], K.prototype, "catalog");
J([
  T()
], K.prototype, "codePolicy");
J([
  T()
], K.prototype, "plans");
J([
  T()
], K.prototype, "editor");
J([
  T()
], K.prototype, "message");
J([
  T()
], K.prototype, "messageKind");
J([
  T()
], K.prototype, "dialog");
J([
  L({ attribute: !1 })
], K.prototype, "themeMode");
J([
  T()
], K.prototype, "live");
J([
  T()
], K.prototype, "liveVersion");
J([
  T()
], K.prototype, "backtest");
J([
  T()
], K.prototype, "sim");
J([
  T()
], K.prototype, "btLimit");
J([
  T()
], K.prototype, "navOpen");
J([
  T()
], K.prototype, "dropSheet");
J([
  T()
], K.prototype, "navCtx");
J([
  T()
], K.prototype, "renaming");
J([
  T()
], K.prototype, "dragPlan");
J([
  T()
], K.prototype, "haLog");
J([
  T()
], K.prototype, "logOpen");
J([
  T()
], K.prototype, "logTab");
J([
  T()
], K.prototype, "evFilter");
J([
  T()
], K.prototype, "evVersion");
J([
  T()
], K.prototype, "logSeen");
J([
  T()
], K.prototype, "dropGroup");
J([
  T()
], K.prototype, "snippets");
J([
  T()
], K.prototype, "typeEdit");
J([
  T()
], K.prototype, "drill");
J([
  aa("yaac-canvas")
], K.prototype, "canvas");
customElements.define("yaac-panel", K);
export {
  K as YaacPanel
};
