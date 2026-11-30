const Vi = "yaac-undo:";
const Va = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), ns = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
function Cn(i) {
  return Array.isArray(i) ? `[${i.map(Cn).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((e) => i[e] !== void 0).sort().map((e) => `${JSON.stringify(e)}:${Cn(i[e])}`).join(",")}}` : JSON.stringify(i);
}
function Ka(i) {
  let e = 3735928559, t = 1103547991;
  for (let n = 0; n < i.length; n++) {
    const s = i.charCodeAt(n);
    e = Math.imul(e ^ s, 2654435761), t = Math.imul(t ^ s, 1597334677);
  }
  return e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), (t >>> 0).toString(36) + (e >>> 0).toString(36);
}
function qs(i) {
  return Object.fromEntries(Object.entries(i).filter(([e]) => !Va.has(e)));
}
function wr(i) {
  const e = Object.fromEntries(i.blocks.map((n) => [n.id, n])), t = Object.fromEntries(i.wires.map((n) => [ns(n), n]));
  return Ka(Cn({ f: qs(i), b: e, w: t }));
}
function ks(i, e) {
  const t = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(e)])) {
    const s = i[n] === void 0 ? null : i[n], o = e[n] === void 0 ? null : e[n];
    Cn(s) !== Cn(o) && (t[n] = [structuredClone(s), structuredClone(o)]);
  }
  return Object.keys(t).length ? t : void 0;
}
function qa(i, e) {
  const t = {}, n = ks(Object.fromEntries(i.blocks.map((r) => [r.id, r])), Object.fromEntries(e.blocks.map((r) => [r.id, r]))), s = ks(Object.fromEntries(i.wires.map((r) => [ns(r), r])), Object.fromEntries(e.wires.map((r) => [ns(r), r]))), o = ks(qs(i), qs(e));
  return n && (t.b = n), s && (t.w = s), o && (t.f = o), t;
}
function Ki(i, e, t) {
  const n = (o, r, a) => {
    for (const [c, d] of Object.entries(a ?? {})) {
      const u = d[t], h = o.findIndex((p) => r(p) === c);
      if (!u)
        h >= 0 && o.splice(h, 1);
      else if (h >= 0) {
        const p = o[h];
        for (const y of Object.keys(p)) delete p[y];
        Object.assign(p, structuredClone(u));
      } else o.push(structuredClone(u));
    }
  };
  n(i.blocks, (o) => o.id, e.b), n(i.wires, ns, e.w);
  const s = i;
  for (const [o, r] of Object.entries(e.f ?? {})) {
    const a = r[t];
    a === null ? delete s[o] : s[o] = structuredClone(a);
  }
}
class Ga {
  constructor(e) {
    this.step = e, this.label = e.label;
  }
  do(e) {
    Ki(e.plan, this.step.d, 1);
  }
  undo(e) {
    Ki(e.plan, this.step.d, 0);
  }
}
class Xa {
  constructor(e, t) {
    this.planId = e, this.storage = t;
  }
  get key() {
    return Vi + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(e) {
    let t;
    try {
      t = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let n = t.steps.map((s) => s.h).lastIndexOf(wr(e)) + 1;
    return !n && t.saved && t.saved.rev === e.rev && (n = t.saved.n), t.steps.slice(0, n);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(e, t) {
    const n = Date.now();
    let s = e.filter((a) => n - a.t < 2592e6).slice(-200), o = e.length - s.length;
    const r = () => {
      const a = t && t.n - o > 0 ? { ...t, n: t.n - o } : void 0;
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
          const c = Math.ceil(s.length / 2);
          s = s.slice(c), o += c;
        }
      }
  }
  /** Keep the histories of the most recently edited plans only. */
  prune(e = 20) {
    var n;
    const t = [];
    for (let s = 0; s < this.storage.length; s++) {
      const o = this.storage.key(s);
      if (!(!(o != null && o.startsWith(Vi)) || o === this.key))
        try {
          const r = JSON.parse(this.storage.getItem(o)).steps;
          t.push({ key: o, t: ((n = r.at(-1)) == null ? void 0 : n.t) ?? 0 });
        } catch {
          t.push({ key: o, t: 0 });
        }
    }
    t.sort((s, o) => o.t - s.t);
    for (const { key: s } of t.slice(Math.max(0, e - 1))) this.storage.removeItem(s);
  }
}
const Ja = {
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
  "Delete plan “{name}”? It can be restored from “Deleted plans”.": "Plan „{name}“ löschen? Er lässt sich unter „Gelöschte Pläne“ wiederherstellen.",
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
  "{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections": "{id}: Bausteine mit Entitäten, Verweisen oder Netzwerkzugriff dürfen nicht in einem Bausteintyp liegen – verdrahte sie mit seinen Anschlüssen",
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
  "answer to {id}": "Antwort an {id}",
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
  // network blocks (phase 13)
  Network: "Netzwerk",
  "import of '{module}' is not allowed: network and processes only through the network blocks ({blocks})": "Import von '{module}' ist nicht erlaubt: Netzwerk und Prozesse nur über die Netzwerk-Bausteine ({blocks})",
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
  BETA: "BETA",
  "Beta: still being tested, may change": "Beta: wird noch getestet, kann sich ändern",
  "Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)": "Simulation: den Plan in einer Sandbox ab den aktuellen Zuständen oder ab einem Zeitpunkt im Verlauf (in der Simulationsleiste gewählt) laufen lassen, Eingänge von Hand setzen, im Zeitraffer abspielen (es wird nichts geschrieben)",
  "Starting…": "Startet…",
  "Simulation ended": "Simulation beendet",
  "Simulation ended after 10 minutes without use": "Simulation nach 10 Minuten ohne Bedienung beendet",
  "Simulation stopped with an error": "Simulation mit Fehler angehalten",
  "No start value for {ids}: click the input to set one": "Kein Startwert für {ids}: Eingang anklicken, um einen zu setzen",
  Play: "Abspielen",
  "Step: to the next timer or input change": "Schritt: bis zum nächsten Timer oder zur nächsten Eingangsänderung",
  "Speed: {n} simulated seconds per second": "Tempo: {n} simulierte Sekunden pro Sekunde",
  "Jump ahead (clicks while a jump runs add up)": "Vorspringen (Klicks während eines Sprungs addieren sich)",
  "Simulated time still to run": "Simulierte Zeit, die noch zu rechnen ist",
  "Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)": "Eingänge folgen diesen Schreibvorgängen auf die Entität, die sie lesen; ein von Hand gesetzter Wert gilt bis zum nächsten Schreibvorgang ({n} Aktualisierungen)",
  "Until the end of the recorded history the inputs play the history": "Bis zum Ende der aufgezeichneten Historie spielen die Eingänge die Historie ab",
  "Block {block} failed at {time}: {text}": "Baustein {block} fehlgeschlagen um {time}: {text}",
  "Block errors: {n}": "Bausteinfehler: {n}",
  "Block errors in the backtest: {n}": "Bausteinfehler im Backtest: {n}",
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
  "Set the input to this value": "Eingang auf diesen Wert setzen",
  // test signals and simulation start (phase 9d)
  "Preview over {span}": "Vorschau über {span}",
  "Signal of {id}": "Signal von {id}",
  "No signal (start value)": "Kein Signal (Startwert)",
  "No signal (history)": "Kein Signal (Verlauf)",
  "Test signals": "Testsignale",
  "Inputs follow a synthetic signal instead of their history": "Eingänge folgen einem synthetischen Signal statt ihrem Verlauf",
  "In the simulation an input with a signal follows it over the simulated time, counted from the start of the simulation. Saved with the plan; the running plan ignores it.": "In der Simulation folgt ein Eingang mit Signal diesem über die simulierte Zeit, gezählt ab dem Start der Simulation. Wird mit dem Plan gespeichert; der laufende Plan ignoriert es.",
  "In the backtest an input with a signal uses it instead of its history, counted from the start of the range. Saved with the plan; the running plan ignores it.": "Im Backtest nutzt ein Eingang mit Signal dieses statt seines Verlaufs, gezählt ab dem Beginn des Zeitraums. Wird mit dem Plan gespeichert; der laufende Plan ignoriert es.",
  "The plan has no number or on/off inputs.": "Der Plan hat keine Zahlen- oder Ein/Aus-Eingänge.",
  Step: "Sprung",
  Ramp: "Rampe",
  Sine: "Sinus",
  Pulse: "Puls",
  Value: "Wert",
  From: "Von",
  To: "Auf",
  At: "Zeitpunkt",
  "Starts at": "Beginn",
  Duration: "Dauer",
  Offset: "Mittelwert",
  Amplitude: "Amplitude",
  Period: "Periode",
  Phase: "Phase",
  Low: "Tief",
  High: "Hoch",
  Width: "Breite",
  "A number is needed": "Zahl erforderlich",
  "Not available for this input": "Für diesen Eingang nicht verfügbar",
  "Between 2 s and 31 days": "Zwischen 2 s und 31 Tagen",
  "Between 0 and the period": "Zwischen 0 und der Periode",
  "Between 0 and 31 days": "Zwischen 0 und 31 Tagen",
  "At most 31 days": "Höchstens 31 Tage",
  "Step {from} → {to} at {at} s": "Sprung {from} → {to} bei {at} s",
  "Ramp {from} → {to} in {duration} s": "Rampe {from} → {to} in {duration} s",
  "Sine {offset} ± {amplitude}, period {period} s": "Sinus {offset} ± {amplitude}, Periode {period} s",
  "Pulse {low}/{high}, period {period} s": "Puls {low}/{high}, Periode {period} s",
  "Constant {value}": "Konstante {value}",
  "test signal ({kind})": "Testsignal ({kind})",
  "replayed from plan {id}": "nachgespielt aus Plan {id}",
  "forecast = the measured values (perfect forecast)": "Prognose = die gemessenen Werte (perfekte Prognose)",
  "forecast fetched at the start, not refreshed during the simulation": "Prognose beim Start abgerufen, während der Simulation nicht aktualisiert",
  "Choose a date and time": "Datum und Uhrzeit wählen",
  "The start must be in the past": "Der Start muss in der Vergangenheit liegen",
  "The start can be at most 31 days back": "Der Start darf höchstens 31 Tage zurückliegen",
  "the simulation has ended": "die Simulation ist beendet",
  "at most {n} simulations at a time": "höchstens {n} Simulationen gleichzeitig",
  "unknown simulation session": "unbekannte Simulationssitzung",
  "speed must be one of {list}": "Tempo muss eines von {list} sein",
  "jump must be between 0 and {s} s": "Sprung muss zwischen 0 und {s} s liegen",
  "{id} is not an input block": "{id} ist kein Eingangsbaustein",
  "not input blocks: {ids}": "keine Eingangsbausteine: {ids}",
  "unknown block {id}": "unbekannter Baustein {id}",
  "{key} is not an output": "{key} ist kein Ausgang",
  "{id}: ports change, restart needed": "{id}: Anschlüsse ändern sich, Neustart nötig",
  "a signal must be an object or null": "ein Signal muss ein Objekt oder null sein",
  "bad value {value} for {type}: {why}": "ungültiger Wert {value} für {type}: {why}",
  "the span is limited to 31 days": "der Zeitraum ist auf 31 Tage begrenzt",
  "the end must be after the start": "das Ende muss nach dem Start liegen",
  "the states of the running plan need a start from now": "die Zustände des laufenden Plans brauchen einen Start ab jetzt",
  "plan {id} is not running": "Plan {id} läuft nicht",
  "unknown scenario {name}": "unbekanntes Szenario {name}",
  "scenario {name}: name used twice": "Szenario {name}: Name doppelt vergeben",
  "{id}: step_s must be at least {min} s (empty = automatic)": "{id}: step_s muss mindestens {min} s sein (leer = automatisch)",
  "write-back loop on {entity}: the plan's writes feed its own inputs again and again at one instant": "Rückschreib-Schleife auf {entity}: die Schreibvorgänge des Plans speisen seine eigenen Eingänge immer wieder im selben Moment",
  "States: fresh": "Zustände: neu",
  "States: from the running plan": "Zustände: vom laufenden Plan",
  "Block states (timers, counters, latches, ...) at the start: fresh, or where the running plan is now": "Bausteinzustände (Timer, Zähler, Speicher, ...) beim Start: neu oder wie im laufenden Plan gerade",
  "Only for a start from now while the plan is running": "Nur bei Start ab jetzt und laufendem Plan",
  "No start value: {ids}": "Kein Startwert: {ids}",
  "Click an input to set its value": "Eingang anklicken, um seinen Wert zu setzen",
  "Assumed inputs: {n}": "Angenommene Eingänge: {n}",
  "Inputs not fed from Home Assistant:": "Eingänge, die nicht aus Home Assistant kommen:",
  "History over": "Verlauf zu Ende",
  "The recorded history ends at {time}: the inputs hold their last value since": "Der aufgezeichnete Verlauf endet um {time}: Die Eingänge halten seitdem ihren letzten Wert",
  "Test signals applied in the simulation (save to keep them)": "Testsignale in der Simulation übernommen (speichern, um sie zu behalten)",
  "Test signals: inputs follow a step, ramp, sine or pulse instead of their history": "Testsignale: Eingänge folgen einem Sprung, einer Rampe, einem Sinus oder Puls statt ihrem Verlauf",
  Signals: "Signale",
  "Start of the simulation": "Start der Simulation",
  "Start: now": "Start: jetzt",
  "Start: history point": "Start: Zeitpunkt im Verlauf",
  "The inputs play their recorded history forward from this time": "Die Eingänge spielen ihren aufgezeichneten Verlauf ab diesem Zeitpunkt ab",
  "Start the simulation again from the chosen start": "Simulation ab dem gewählten Start neu beginnen",
  "Color {hex}": "Farbe {hex}",
  "Color from wired inputs (shown online)": "Farbe aus verdrahteten Eingängen (online sichtbar)",
  "Color mixer": "Farbmischer",
  "Pick a color": "Farbe wählen",
  "Hex code": "Hex-Code",
  live: "live",
  "All channels are wired: the color comes from the inputs.": "Alle Kanäle sind verdrahtet: Die Farbe kommt von den Eingängen.",
  "Only the unwired channels are set here; wired channels follow their wire.": "Hier werden nur die unverdrahteten Kanäle eingestellt; verdrahtete folgen ihrem Draht.",
  "Sets the constants R, G and B (0–255).": "Setzt die Konstanten R, G und B (0–255).",
  "Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).": "Setzt die Konstanten R, G, B, Kaltweiß CW, Warmweiß WW (0–255) und die Helligkeit BRI (0–100 %).",
  "Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %": "Licht: RGB {hex}, Kaltweiß {cw}, Warmweiß {ww}, Helligkeit {bri} %",
  "Approximation of the light (RGB, white channels and brightness)": "Annäherung des Lichts (RGB, Weißkanäle und Helligkeit)",
  // plan versions
  "No differences": "Keine Unterschiede",
  "Only the layout differs": "Nur das Layout ist anders",
  Wires: "Drähte",
  layout: "Layout",
  "Changed online": "Online geändert",
  "Renamed or moved": "Umbenannt oder verschoben",
  Restored: "Wiederhergestellt",
  Deleted: "Gelöscht",
  "from revision {rev}": "aus Revision {rev}",
  "{b} blocks, {w} wires, {s} sheets": "{b} Bausteine, {w} Drähte, {s} Blätter",
  Show: "Anzeigen",
  Restore: "Wiederherstellen",
  Versions: "Versionen",
  "Versions…": "Versionen…",
  "Loading…": "Wird geladen…",
  "Rev.": "Rev.",
  User: "Benutzer",
  "Type of change": "Art der Änderung",
  "Blocks / wires": "Bausteine / Drähte",
  Size: "Größe",
  "No earlier versions yet. Every save keeps the version it replaces.": "Noch keine früheren Versionen. Jedes Speichern bewahrt die Version, die es ersetzt.",
  "Restoring saves the old version as a new revision, so it can be undone.": "Wiederherstellen speichert die alte Version als neue Revision – das lässt sich rückgängig machen.",
  "Restore revision {rev} of “{name}”? It is saved as a new revision; the current version stays in the history.": "Revision {rev} von „{name}“ wiederherstellen? Sie wird als neue Revision gespeichert; die aktuelle Version bleibt im Verlauf.",
  "Revision {rev} restored as revision {next}": "Revision {rev} als Revision {next} wiederhergestellt",
  "Restore deleted plan “{name}” (revision {rev})? It comes back disabled.": "Gelöschten Plan „{name}“ (Revision {rev}) wiederherstellen? Er kommt deaktiviert zurück.",
  "Plan “{name}” restored (revision {rev})": "Plan „{name}“ wiederhergestellt (Revision {rev})",
  "Revision {rev} — read only": "Revision {rev} — schreibgeschützt",
  "Changes from this revision to the current plan": "Änderungen von dieser Revision bis zum aktuellen Plan",
  "Since then": "Seitdem",
  "Close (Esc)": "Schließen (Esc)",
  "Deleted plans": "Gelöschte Pläne",
  "Revision {rev}, deleted {time}": "Revision {rev}, gelöscht {time}",
  "Click to restore": "Klicken zum Wiederherstellen",
  Scenarios: "Szenarien",
  "Hand changes a simulation or backtest applies at their time after the start": "Handeingriffe, die eine Simulation oder ein Backtest zu ihrer Zeit nach dem Start anwendet",
  "Save the simulation as a scenario": "Simulation als Szenario speichern",
  Replace: "Ersetzen",
  "Takes the hand changes of the running simulation (inputs, forces, parameters, signals) with their time since the start. Save the plan to keep the scenario.": "Übernimmt die Handeingriffe der laufenden Simulation (Eingänge, Forces, Parameter, Signale) mit ihrer Zeit seit dem Start. Den Plan speichern, um das Szenario zu behalten.",
  "Start a simulation and change inputs, forces or parameters by hand to record a scenario.": "Eine Simulation starten und Eingänge, Forces oder Parameter von Hand ändern, um ein Szenario aufzuzeichnen.",
  "Scenarios of the plan": "Szenarien des Plans",
  "Delete scenario": "Szenario löschen",
  "No scenarios yet.": "Noch keine Szenarien.",
  "Scenario {n}": "Szenario {n}",
  "Enter a name": "Namen eingeben",
  "At most {n} scenarios per plan": "Höchstens {n} Szenarien pro Plan",
  "No changes": "Keine Eingriffe",
  "{n} changes within +{time}": "{n} Eingriffe innerhalb von +{time}",
  input: "Eingang",
  release: "Freigeben",
  parameters: "Parameter",
  signal: "Signal",
  "Scenario: hand changes applied at their time after the start": "Szenario: Handeingriffe, die zu ihrer Zeit nach dem Start angewendet werden",
  "Scenario: none": "Szenario: keins",
  "Scenario: {name}": "Szenario: {name}",
  "Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)": "Szenario „{name}“ nur mit den ersten {n} Handeingriffen gespeichert (Plan speichern, um es zu behalten)",
  "Scenario “{name}” saved with {n} changes (save the plan to keep it)": "Szenario „{name}“ mit {n} Eingriffen gespeichert (Plan speichern, um es zu behalten)",
  "A scenario saved from this simulation misses the later hand changes": "Einem aus dieser Simulation gespeicherten Szenario fehlen die späteren Handeingriffe",
  "Only the first 1000 hand changes recorded": "Nur die ersten 1000 Handeingriffe aufgezeichnet",
  "Save the hand changes of this simulation as a scenario, delete scenarios": "Handeingriffe dieser Simulation als Szenario speichern, Szenarien löschen"
};
let yt = "en";
function Za(i) {
  const e = i != null && i.toLowerCase().startsWith("de") ? "de" : "en", t = e !== yt;
  return yt = e, t;
}
function qi() {
  return yt;
}
function l(i, e) {
  const t = yt === "de" ? Ja[i] ?? i : i;
  return e ? t.replace(/\{(\w+)\}/g, (n, s) => s in e ? String(e[s]) : n) : t;
}
function Ya() {
  return yt === "de" ? "de-DE" : "en-US";
}
function Ss(i, e = yt) {
  return i.map((t) => {
    if (!t.i18n) return t;
    const n = t.i18n.en ?? {
      name: t.name,
      desc: t.desc,
      comments: Object.fromEntries(t.blocks.filter((c) => c.comment).map((c) => [c.id, c.comment])),
      expose: Object.fromEntries(
        t.blocks.filter((c) => c.expose && Object.keys(c.expose).length).map((c) => [c.id, Object.values(c.expose)[0].name ?? ""])
      )
    }, s = e === "en" ? void 0 : t.i18n[e], o = { ...n.comments, ...(s == null ? void 0 : s.comments) ?? {} }, r = { ...n.expose, ...(s == null ? void 0 : s.expose) ?? {} }, a = (c) => {
      if (!c.expose || !r[c.id]) return c;
      const d = Object.fromEntries(Object.entries(c.expose).map(([u, h]) => [u, { ...h, name: r[c.id] }]));
      return { ...c, expose: d };
    };
    return {
      ...t,
      name: (s == null ? void 0 : s.name) || n.name || t.name,
      desc: (s == null ? void 0 : s.desc) || n.desc,
      blocks: t.blocks.map((c) => a(o[c.id] ? { ...c, comment: o[c.id] } : c)),
      i18n: { ...t.i18n, en: n }
    };
  });
}
function Gi(i, e = yt) {
  return i.map((t) => {
    var o, r;
    const n = ((o = t.i18n) == null ? void 0 : o.en) ?? { title: t.title, desc: t.desc, port_desc: t.port_desc }, s = e === "en" || (r = t.i18n) == null ? void 0 : r[e];
    return {
      ...t,
      title: (s == null ? void 0 : s.title) || n.title,
      desc: (s == null ? void 0 : s.desc) || n.desc,
      port_desc: { ...n.port_desc, ...(s == null ? void 0 : s.port_desc) ?? {} },
      i18n: { ...t.i18n, en: n }
    };
  });
}
const Qa = [
  // simulation and backtest (yaac/sim/*, yaac/replay)
  [/^the simulation has ended$/, () => l("the simulation has ended")],
  [/^at most (?<n>\d+) simulations at a time$/, (i) => l("at most {n} simulations at a time", i)],
  [/^the start must be in the past$/, () => l("The start must be in the past")],
  [/^the start can be at most 31 days back$/, () => l("The start can be at most 31 days back")],
  [/^unknown simulation session$/, () => l("unknown simulation session")],
  [/^simulation is closed$/, () => l("the simulation has ended")],
  [/^speed must be one of (?<list>[\d, ]+)$/, (i) => l("speed must be one of {list}", i)],
  [/^jump must be between 0 and (?<s>\d+) s$/, (i) => l("jump must be between 0 and {s} s", i)],
  [/^(?<id>\S+) is not an input block$/, (i) => l("{id} is not an input block", i)],
  [/^not input blocks: (?<ids>.+)$/, (i) => l("not input blocks: {ids}", i)],
  [/^unknown block (?<id>\S+)$/, (i) => l("unknown block {id}", i)],
  [/^(?<key>\S+) is not an output$/, (i) => l("{key} is not an output", i)],
  [/^(?<id>\S+): ports change, restart needed$/, (i) => l("{id}: ports change, restart needed", i)],
  [/^a signal must be an object or null$/, () => l("a signal must be an object or null")],
  [/^bad value (?<value>.+) for (?<type>\w+): (?<why>.*)$/, (i) => l("bad value {value} for {type}: {why}", i)],
  [/^replay span is limited to 31 days$/, () => l("the span is limited to 31 days")],
  [/^t1 must be after t0$/, () => l("the end must be after the start")],
  [/^the states of the running plan need a start from now$/, () => l("the states of the running plan need a start from now")],
  [/^plan (?<id>\S+) is not running$/, (i) => l("plan {id} is not running", i)],
  [/^unknown scenario (?<name>.+)$/, (i) => l("unknown scenario {name}", i)],
  [/^scenario (?<name>.+): name used twice$/, (i) => l("scenario {name}: name used twice", i)],
  [/^block '(?<id>[^']+)': step_s must be at least (?<min>[\d.]+) s \(empty = automatic\)$/, (i) => l("{id}: step_s must be at least {min} s (empty = automatic)", i)],
  [/^(?<id>\S+): step_s must be at least (?<min>[\d.]+) s \(empty = automatic\)$/, (i) => l("{id}: step_s must be at least {min} s (empty = automatic)", i)],
  [
    /^write-back loop on (?<entity>\S+)$/,
    (i) => l("write-back loop on {entity}: the plan's writes feed its own inputs again and again at one instant", i)
  ],
  [
    /^Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC integration options to run this plan$/,
    () => l('Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC integration options to run this plan')
  ],
  [/^Python code blocks are disabled$/, () => l("Python code blocks are disabled")],
  [/^line (?<n>\d+): import is not allowed \(needs the import option\)$/, (i) => l("line {n}: import is not allowed (needs the import option)", i)],
  [
    /^line (?<n>\d+): import of '(?<module>[\w.]+)' is not allowed: network and processes only through the network blocks \((?<blocks>[^)]*)\)$/,
    (i) => `${l("line {n}", i)}: ${l("import of '{module}' is not allowed: network and processes only through the network blocks ({blocks})", i)}`
  ],
  [
    /^import of '(?<module>[\w.]+)' is not allowed: network and processes only through the network blocks \((?<blocks>[^)]*)\)$/,
    (i) => l("import of '{module}' is not allowed: network and processes only through the network blocks ({blocks})", i)
  ],
  [/^line (?<n>\d+): loop limit: more than (?<loops>\d+) loop iterations and calls$/, (i) => l("line {n}: loop limit: more than {loops} loop iterations and calls", i)],
  [
    /^switched off: (?<count>\d+) executions in a row took more than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (i) => l("switched off: {count} executions in a row took more than {ms} ms (restart the plan to run it again)", i)
  ],
  [
    /^switched off: one execution took (?<took>\d+) ms, more than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (i) => l("switched off: one execution took {took} ms, more than {ms} ms (restart the plan to run it again)", i)
  ],
  [
    /^switched off: line (?<n>\d+): time limit: ran longer than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (i) => l("switched off: line {n}: time limit: ran longer than {ms} ms (restart the plan to run it again)", i)
  ]
];
function Se(i) {
  if (yt === "en") return i;
  for (const [e, t] of Qa) {
    const n = e.exec(i);
    if (n) return t(n.groups ?? {});
  }
  return i;
}
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Jn = globalThis, oi = Jn.ShadowRoot && (Jn.ShadyCSS === void 0 || Jn.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ri = Symbol(), Xi = /* @__PURE__ */ new WeakMap();
let xr = class {
  constructor(e, t, n) {
    if (this._$cssResult$ = !0, n !== ri) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (oi && e === void 0) {
      const n = t !== void 0 && t.length === 1;
      n && (e = Xi.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && Xi.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const el = (i) => new xr(typeof i == "string" ? i : i + "", void 0, ri), Ce = (i, ...e) => {
  const t = i.length === 1 ? i[0] : e.reduce((n, s, o) => n + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + i[o + 1], i[0]);
  return new xr(t, i, ri);
}, tl = (i, e) => {
  if (oi) i.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const n = document.createElement("style"), s = Jn.litNonce;
    s !== void 0 && n.setAttribute("nonce", s), n.textContent = t.cssText, i.appendChild(n);
  }
}, Ji = oi ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const n of e.cssRules) t += n.cssText;
  return el(t);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: nl, defineProperty: sl, getOwnPropertyDescriptor: il, getOwnPropertyNames: ol, getOwnPropertySymbols: rl, getPrototypeOf: al } = Object, ut = globalThis, Zi = ut.trustedTypes, ll = Zi ? Zi.emptyScript : "", Ms = ut.reactiveElementPolyfillSupport, An = (i, e) => i, ss = { toAttribute(i, e) {
  switch (e) {
    case Boolean:
      i = i ? ll : null;
      break;
    case Object:
    case Array:
      i = i == null ? i : JSON.stringify(i);
  }
  return i;
}, fromAttribute(i, e) {
  let t = i;
  switch (e) {
    case Boolean:
      t = i !== null;
      break;
    case Number:
      t = i === null ? null : Number(i);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(i);
      } catch {
        t = null;
      }
  }
  return t;
} }, ai = (i, e) => !nl(i, e), Yi = { attribute: !0, type: String, converter: ss, reflect: !1, useDefault: !1, hasChanged: ai };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), ut.litPropertyMetadata ?? (ut.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let Xt = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Yi) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const n = Symbol(), s = this.getPropertyDescriptor(e, n, t);
      s !== void 0 && sl(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, n) {
    const { get: s, set: o } = il(this.prototype, e) ?? { get() {
      return this[t];
    }, set(r) {
      this[t] = r;
    } };
    return { get: s, set(r) {
      const a = s == null ? void 0 : s.call(this);
      o == null || o.call(this, r), this.requestUpdate(e, a, n);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Yi;
  }
  static _$Ei() {
    if (this.hasOwnProperty(An("elementProperties"))) return;
    const e = al(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(An("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(An("properties"))) {
      const t = this.properties, n = [...ol(t), ...rl(t)];
      for (const s of n) this.createProperty(s, t[s]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [n, s] of t) this.elementProperties.set(n, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, n] of this.elementProperties) {
      const s = this._$Eu(t, n);
      s !== void 0 && this._$Eh.set(s, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const n = new Set(e.flat(1 / 0).reverse());
      for (const s of n) t.unshift(Ji(s));
    } else e !== void 0 && t.push(Ji(e));
    return t;
  }
  static _$Eu(e, t) {
    const n = t.attribute;
    return n === !1 ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var e;
    this._$ES = new Promise((t) => this.enableUpdating = t), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((t) => t(this));
  }
  addController(e) {
    var t;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((t = e.hostConnected) == null || t.call(e));
  }
  removeController(e) {
    var t;
    (t = this._$EO) == null || t.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
    for (const n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return tl(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((t) => {
      var n;
      return (n = t.hostConnected) == null ? void 0 : n.call(t);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((t) => {
      var n;
      return (n = t.hostDisconnected) == null ? void 0 : n.call(t);
    });
  }
  attributeChangedCallback(e, t, n) {
    this._$AK(e, n);
  }
  _$ET(e, t) {
    var o;
    const n = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, n);
    if (s !== void 0 && n.reflect === !0) {
      const r = (((o = n.converter) == null ? void 0 : o.toAttribute) !== void 0 ? n.converter : ss).toAttribute(t, n.type);
      this._$Em = e, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var o, r;
    const n = this.constructor, s = n._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const a = n.getPropertyOptions(s), c = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((o = a.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? a.converter : ss;
      this._$Em = s;
      const d = c.fromAttribute(t, a.type);
      this[s] = d ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, t, n, s = !1, o) {
    var r;
    if (e !== void 0) {
      const a = this.constructor;
      if (s === !1 && (o = this[e]), n ?? (n = a.getPropertyOptions(e)), !((n.hasChanged ?? ai)(o, t) || n.useDefault && n.reflect && o === ((r = this._$Ej) == null ? void 0 : r.get(e)) && !this.hasAttribute(a._$Eu(e, n)))) return;
      this.C(e, t, n);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: n, reflect: s, wrapped: o }, r) {
    n && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, r ?? t ?? this[e]), o !== !0 || r !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (t) {
      Promise.reject(t);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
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
        const { wrapped: a } = r, c = this[o];
        a !== !0 || this._$AL.has(o) || c === void 0 || this.C(o, void 0, r, c);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), (n = this._$EO) == null || n.forEach((s) => {
        var o;
        return (o = s.hostUpdate) == null ? void 0 : o.call(s);
      }), this.update(t)) : this._$EM();
    } catch (s) {
      throw e = !1, this._$EM(), s;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var t;
    (t = this._$EO) == null || t.forEach((n) => {
      var s;
      return (s = n.hostUpdated) == null ? void 0 : s.call(n);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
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
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t) => this._$ET(t, this[t]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
Xt.elementStyles = [], Xt.shadowRootOptions = { mode: "open" }, Xt[An("elementProperties")] = /* @__PURE__ */ new Map(), Xt[An("finalized")] = /* @__PURE__ */ new Map(), Ms == null || Ms({ ReactiveElement: Xt }), (ut.reactiveElementVersions ?? (ut.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const _n = globalThis, Qi = (i) => i, is = _n.trustedTypes, eo = is ? is.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, $r = "$lit$", dt = `lit$${Math.random().toFixed(9).slice(2)}$`, kr = "?" + dt, cl = `<${kr}>`, zt = document, Tn = () => zt.createComment(""), Pn = (i) => i === null || typeof i != "object" && typeof i != "function", li = Array.isArray, dl = (i) => li(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", Es = `[ 	
\f\r]`, bn = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, to = /-->/g, no = />/g, St = RegExp(`>|${Es}(?:([^\\s"'>=/]+)(${Es}*=${Es}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), so = /'/g, io = /"/g, Sr = /^(?:script|style|textarea|title)$/i, Mr = (i) => (e, ...t) => ({ _$litType$: i, strings: e, values: t }), v = Mr(1), L = Mr(2), Qe = Symbol.for("lit-noChange"), z = Symbol.for("lit-nothing"), oo = /* @__PURE__ */ new WeakMap(), Ct = zt.createTreeWalker(zt, 129);
function Er(i, e) {
  if (!li(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return eo !== void 0 ? eo.createHTML(e) : e;
}
const hl = (i, e) => {
  const t = i.length - 1, n = [];
  let s, o = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", r = bn;
  for (let a = 0; a < t; a++) {
    const c = i[a];
    let d, u, h = -1, p = 0;
    for (; p < c.length && (r.lastIndex = p, u = r.exec(c), u !== null); ) p = r.lastIndex, r === bn ? u[1] === "!--" ? r = to : u[1] !== void 0 ? r = no : u[2] !== void 0 ? (Sr.test(u[2]) && (s = RegExp("</" + u[2], "g")), r = St) : u[3] !== void 0 && (r = St) : r === St ? u[0] === ">" ? (r = s ?? bn, h = -1) : u[1] === void 0 ? h = -2 : (h = r.lastIndex - u[2].length, d = u[1], r = u[3] === void 0 ? St : u[3] === '"' ? io : so) : r === io || r === so ? r = St : r === to || r === no ? r = bn : (r = St, s = void 0);
    const y = r === St && i[a + 1].startsWith("/>") ? " " : "";
    o += r === bn ? c + cl : h >= 0 ? (n.push(d), c.slice(0, h) + $r + c.slice(h) + dt + y) : c + dt + (h === -2 ? a : y);
  }
  return [Er(i, o + (i[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), n];
};
class Nn {
  constructor({ strings: e, _$litType$: t }, n) {
    let s;
    this.parts = [];
    let o = 0, r = 0;
    const a = e.length - 1, c = this.parts, [d, u] = hl(e, t);
    if (this.el = Nn.createElement(d, n), Ct.currentNode = this.el.content, t === 2 || t === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (s = Ct.nextNode()) !== null && c.length < a; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const h of s.getAttributeNames()) if (h.endsWith($r)) {
          const p = u[r++], y = s.getAttribute(h).split(dt), g = /([.?@])?(.*)/.exec(p);
          c.push({ type: 1, index: o, name: g[2], strings: y, ctor: g[1] === "." ? pl : g[1] === "?" ? fl : g[1] === "@" ? ml : hs }), s.removeAttribute(h);
        } else h.startsWith(dt) && (c.push({ type: 6, index: o }), s.removeAttribute(h));
        if (Sr.test(s.tagName)) {
          const h = s.textContent.split(dt), p = h.length - 1;
          if (p > 0) {
            s.textContent = is ? is.emptyScript : "";
            for (let y = 0; y < p; y++) s.append(h[y], Tn()), Ct.nextNode(), c.push({ type: 2, index: ++o });
            s.append(h[p], Tn());
          }
        }
      } else if (s.nodeType === 8) if (s.data === kr) c.push({ type: 2, index: o });
      else {
        let h = -1;
        for (; (h = s.data.indexOf(dt, h + 1)) !== -1; ) c.push({ type: 7, index: o }), h += dt.length - 1;
      }
      o++;
    }
  }
  static createElement(e, t) {
    const n = zt.createElement("template");
    return n.innerHTML = e, n;
  }
}
function cn(i, e, t = i, n) {
  var r, a;
  if (e === Qe) return e;
  let s = n !== void 0 ? (r = t._$Co) == null ? void 0 : r[n] : t._$Cl;
  const o = Pn(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== o && ((a = s == null ? void 0 : s._$AO) == null || a.call(s, !1), o === void 0 ? s = void 0 : (s = new o(i), s._$AT(i, t, n)), n !== void 0 ? (t._$Co ?? (t._$Co = []))[n] = s : t._$Cl = s), s !== void 0 && (e = cn(i, s._$AS(i, e.values), s, n)), e;
}
let ul = class {
  constructor(e, t) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: t }, parts: n } = this._$AD, s = ((e == null ? void 0 : e.creationScope) ?? zt).importNode(t, !0);
    Ct.currentNode = s;
    let o = Ct.nextNode(), r = 0, a = 0, c = n[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let d;
        c.type === 2 ? d = new un(o, o.nextSibling, this, e) : c.type === 1 ? d = new c.ctor(o, c.name, c.strings, this, e) : c.type === 6 && (d = new yl(o, this, e)), this._$AV.push(d), c = n[++a];
      }
      r !== (c == null ? void 0 : c.index) && (o = Ct.nextNode(), r++);
    }
    return Ct.currentNode = zt, s;
  }
  p(e) {
    let t = 0;
    for (const n of this._$AV) n !== void 0 && (n.strings !== void 0 ? (n._$AI(e, n, t), t += n.strings.length - 2) : n._$AI(e[t])), t++;
  }
};
class un {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, n, s) {
    this.type = 2, this._$AH = z, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const t = this._$AM;
    return t !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = t.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, t = this) {
    e = cn(this, e, t), Pn(e) ? e === z || e == null || e === "" ? (this._$AH !== z && this._$AR(), this._$AH = z) : e !== this._$AH && e !== Qe && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : dl(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== z && Pn(this._$AH) ? this._$AA.nextSibling.data = e : this.T(zt.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var o;
    const { values: t, _$litType$: n } = e, s = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = Nn.createElement(Er(n.h, n.h[0]), this.options)), n);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === s) this._$AH.p(t);
    else {
      const r = new ul(s, this), a = r.u(this.options);
      r.p(t), this.T(a), this._$AH = r;
    }
  }
  _$AC(e) {
    let t = oo.get(e.strings);
    return t === void 0 && oo.set(e.strings, t = new Nn(e)), t;
  }
  k(e) {
    li(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let n, s = 0;
    for (const o of e) s === t.length ? t.push(n = new un(this.O(Tn()), this.O(Tn()), this, this.options)) : n = t[s], n._$AI(o), s++;
    s < t.length && (this._$AR(n && n._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var n;
    for ((n = this._$AP) == null ? void 0 : n.call(this, !1, !0, t); e !== this._$AB; ) {
      const s = Qi(e).nextSibling;
      Qi(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
let hs = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, n, s, o) {
    this.type = 1, this._$AH = z, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = o, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(new String()), this.strings = n) : this._$AH = z;
  }
  _$AI(e, t = this, n, s) {
    const o = this.strings;
    let r = !1;
    if (o === void 0) e = cn(this, e, t, 0), r = !Pn(e) || e !== this._$AH && e !== Qe, r && (this._$AH = e);
    else {
      const a = e;
      let c, d;
      for (e = o[0], c = 0; c < o.length - 1; c++) d = cn(this, a[n + c], t, c), d === Qe && (d = this._$AH[c]), r || (r = !Pn(d) || d !== this._$AH[c]), d === z ? e = z : e !== z && (e += (d ?? "") + o[c + 1]), this._$AH[c] = d;
    }
    r && !s && this.j(e);
  }
  j(e) {
    e === z ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
};
class pl extends hs {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === z ? void 0 : e;
  }
}
let fl = class extends hs {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== z);
  }
};
class ml extends hs {
  constructor(e, t, n, s, o) {
    super(e, t, n, s, o), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = cn(this, e, t, 0) ?? z) === Qe) return;
    const n = this._$AH, s = e === z && n !== z || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, o = e !== z && (n === z || s);
    s && this.element.removeEventListener(this.name, this, n), o && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class yl {
  constructor(e, t, n) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    cn(this, e);
  }
}
const gl = { I: un }, As = _n.litHtmlPolyfillSupport;
As == null || As(Nn, un), (_n.litHtmlVersions ?? (_n.litHtmlVersions = [])).push("3.3.3");
const vl = (i, e, t) => {
  const n = (t == null ? void 0 : t.renderBefore) ?? e;
  let s = n._$litPart$;
  if (s === void 0) {
    const o = (t == null ? void 0 : t.renderBefore) ?? null;
    n._$litPart$ = s = new un(e.insertBefore(Tn(), o), o, void 0, t ?? {});
  }
  return s._$AI(i), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Nt = globalThis;
let _e = class extends Xt {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var t;
    const e = super.createRenderRoot();
    return (t = this.renderOptions).renderBefore ?? (t.renderBefore = e.firstChild), e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = vl(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = this._$Do) == null || e.setConnected(!0);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this._$Do) == null || e.setConnected(!1);
  }
  render() {
    return Qe;
  }
};
var br;
_e._$litElement$ = !0, _e.finalized = !0, (br = Nt.litElementHydrateSupport) == null || br.call(Nt, { LitElement: _e });
const _s = Nt.litElementPolyfillSupport;
_s == null || _s({ LitElement: _e });
(Nt.litElementVersions ?? (Nt.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const bl = { attribute: !0, type: String, converter: ss, reflect: !1, hasChanged: ai }, wl = (i = bl, e, t) => {
  const { kind: n, metadata: s } = t;
  let o = globalThis.litPropertyMetadata.get(s);
  if (o === void 0 && globalThis.litPropertyMetadata.set(s, o = /* @__PURE__ */ new Map()), n === "setter" && ((i = Object.create(i)).wrapped = !0), o.set(t.name, i), n === "accessor") {
    const { name: r } = t;
    return { set(a) {
      const c = e.get.call(this);
      e.set.call(this, a), this.requestUpdate(r, c, i, !0, a);
    }, init(a) {
      return a !== void 0 && this.C(r, void 0, i, a), a;
    } };
  }
  if (n === "setter") {
    const { name: r } = t;
    return function(a) {
      const c = this[r];
      e.call(this, a), this.requestUpdate(r, c, i, !0, a);
    };
  }
  throw Error("Unsupported decorator location: " + n);
};
function I(i) {
  return (e, t) => typeof t == "object" ? wl(i, e, t) : ((n, s, o) => {
    const r = s.hasOwnProperty(o);
    return s.constructor.createProperty(o, n), r ? Object.getOwnPropertyDescriptor(s, o) : void 0;
  })(i, e, t);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function N(i) {
  return I({ ...i, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const xl = (i, e, t) => (t.configurable = !0, t.enumerable = !0, Reflect.decorate && typeof e != "object" && Object.defineProperty(i, e, t), t);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function $l(i, e) {
  return (t, n, s) => {
    const o = (r) => {
      var a;
      return ((a = r.renderRoot) == null ? void 0 : a.querySelector(i)) ?? null;
    };
    return xl(t, n, { get() {
      return o(this);
    } });
  };
}
class nn extends Error {
  constructor(e, t, n = [], s) {
    super(t), this.code = e, this.errors = n, this.impact = s;
  }
}
class kl {
  constructor(e) {
    this.hass = e;
  }
  async ws(e) {
    try {
      return await this.hass.callWS(e);
    } catch (t) {
      const n = t;
      throw new nn(n.code ?? "unknown", n.message ?? String(t), n.errors ?? [], n.impact);
    }
  }
  catalog() {
    return this.ws({ type: "yaac/blocks/catalog" });
  }
  codePolicy() {
    return this.ws({ type: "yaac/code/policy" });
  }
  codeCheck(e) {
    return this.ws({ type: "yaac/code/check", params: e });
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
  eventLog(e = 500) {
    return this.ws({ type: "yaac/log/get", limit: e });
  }
  subscribeEvents(e, t = 500) {
    return this.subscribe(e, { type: "yaac/log/subscribe", limit: t });
  }
  async clearEvents() {
    await this.ws({ type: "yaac/log/clear" });
  }
  snippets() {
    return this.ws({ type: "yaac/snippets/list" });
  }
  saveSnippet(e) {
    return this.ws({ type: "yaac/snippets/save", snippet: e });
  }
  types() {
    return this.ws({ type: "yaac/types/list" });
  }
  saveType(e, t, n = !1) {
    return this.ws({ type: "yaac/types/save", block_type: e, rev: t, force: n });
  }
  typeImpact(e) {
    return this.ws({ type: "yaac/types/impact", block_type: e });
  }
  async deleteType(e) {
    await this.ws({ type: "yaac/types/delete", type_id: e });
  }
  async deleteSnippet(e) {
    await this.ws({ type: "yaac/snippets/delete", snippet_id: e });
  }
  async getPlan(e) {
    return (await this.ws({ type: "yaac/plans/get", plan_id: e })).plan;
  }
  savePlan(e, t) {
    return this.ws({ type: "yaac/plans/save", plan: e, rev: t || null });
  }
  async deletePlan(e) {
    await this.ws({ type: "yaac/plans/delete", plan_id: e });
  }
  planHistory(e) {
    return this.ws({ type: "yaac/plans/history", plan_id: e });
  }
  planRevision(e, t) {
    return this.ws({ type: "yaac/plans/revision", plan_id: e, rev: t });
  }
  restorePlan(e, t, n, s) {
    const o = { type: "yaac/plans/restore", plan_id: e };
    return t !== void 0 && (o.rev = t), n !== void 0 && (o.current_rev = n), s !== void 0 && (o.enabled = s), this.ws(o);
  }
  deletedPlans() {
    return this.ws({ type: "yaac/plans/deleted" });
  }
  enablePlan(e, t) {
    return this.ws({ type: "yaac/plans/enable", plan_id: e, enabled: t });
  }
  setPlanMeta(e, t) {
    return this.ws({ type: "yaac/plans/meta", plan_id: e, ...t });
  }
  subscribeLive(e, t) {
    return this.subscribe(t, { type: "yaac/live/subscribe", plan_id: e });
  }
  async subscribe(e, t) {
    if (!this.hass.connection) throw new nn("unsupported", "no websocket connection");
    try {
      const n = await this.hass.connection.subscribeMessage(e, t);
      return () => void Promise.resolve(n()).catch(() => {
      });
    } catch (n) {
      const s = n;
      throw new nn(s.code ?? "unknown", s.message ?? String(n));
    }
  }
  force(e, t, n, s) {
    return this.ws({ type: "yaac/force", plan_id: e, block_id: t, port: n, value: s });
  }
  tune(e, t, n, s) {
    return this.ws({ type: "yaac/tune", plan_id: e, block_id: t, rev: s, ...n });
  }
  hand(e, t, n, s) {
    return this.ws({ type: "yaac/hand", plan_id: e, block_id: t, port: n, ...s });
  }
  replay(e) {
    return this.ws({ type: "yaac/replay", ...e });
  }
  subscribeSim(e, t) {
    return this.subscribe(t, { type: "yaac/sim/subscribe", ...e });
  }
  simControl(e, t) {
    return this.ws({ type: "yaac/sim/control", session: e, ...t });
  }
  simSet(e, t) {
    return this.ws({ type: "yaac/sim/set", session: e, ...t });
  }
  simScenario(e) {
    return this.ws({ type: "yaac/sim/scenario", session: e });
  }
}
const Sl = { id: "1", name: "Sheet 1" }, Ye = "General", Ml = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], Ar = (i) => Ml.includes(i), _r = (i) => i.startsWith("REF_OUT_"), El = (i) => Ar(i) && /_(TEXT|DATA)$/.test(i);
function Ze(i) {
  var e;
  return (e = i.sheets) != null && e.length ? i.sheets : [Sl];
}
function De(i, e) {
  const t = Ze(i);
  return e.sheet && t.some((n) => n.id === e.sheet) ? e.sheet : t[0].id;
}
function Al(i, e, t, n) {
  const s = n && t && Ze(i).length > 1;
  return { move: s, remove: s && !i.blocks.some((o) => De(i, o) === e) };
}
function _l(i) {
  const e = new Set(Ze(i).map((n) => n.id));
  let t = e.size + 1;
  for (; e.has(String(t)); ) t++;
  return String(t);
}
function Ol(i, e, t) {
  const n = new Map(i.blocks.map((s) => [s.id, e.has(s.id) ? t : De(i, s)]));
  return i.wires.filter((s) => n.get(s.from[0]) !== n.get(s.to[0]));
}
function Cl(i) {
  var n;
  const e = /* @__PURE__ */ new Map();
  for (const s of i) {
    const o = ((n = s.group) == null ? void 0 : n.trim()) || Ye;
    (e.get(o) ?? e.set(o, []).get(o)).push(s);
  }
  const t = (s) => (s.name || s.id).toLocaleLowerCase();
  return [...e.entries()].sort(([s], [o]) => s === Ye ? -1 : o === Ye ? 1 : s.localeCompare(o)).map(([s, o]) => ({ group: s, plans: o.sort((r, a) => t(r).localeCompare(t(a))) }));
}
class wn {
  constructor(e, t = l("Change sheets")) {
    this.sheets = e, this.label = t;
  }
  do(e) {
    this.prev = e.plan.sheets && structuredClone(e.plan.sheets), e.plan.sheets = structuredClone(this.sheets);
  }
  undo(e) {
    this.prev ? e.plan.sheets = this.prev : delete e.plan.sheets;
  }
}
class ro {
  constructor(e, t) {
    this.ids = e, this.sheet = t, this.label = l("Move to other sheet"), this.prev = /* @__PURE__ */ new Map();
  }
  do(e) {
    for (const t of this.ids) {
      const n = e.block(t);
      n && (this.prev.set(t, n.sheet), n.sheet = this.sheet);
    }
  }
  undo(e) {
    for (const [t, n] of this.prev) {
      const s = e.block(t);
      s && (n === void 0 ? delete s.sheet : s.sheet = n);
    }
  }
}
function Tl(i) {
  const e = Ze(i);
  return i.blocks.filter((t) => Ar(t.type)).map((t) => {
    var s;
    const n = De(i, t);
    return {
      name: String(t.params.name ?? ""),
      dir: _r(t.type) ? "out" : "in",
      type: t.type.slice(t.type.lastIndexOf("_") + 1),
      plan_id: i.id,
      plan_name: i.name || i.id,
      group: i.group ?? "",
      sheet: n,
      sheet_name: ((s = e.find((o) => o.id === n)) == null ? void 0 : s.name) ?? "",
      block_id: t.id
    };
  });
}
function Or(i, e) {
  return [...i.filter((t) => t.plan_id !== e.id), ...Tl(e)];
}
function Cr(i, e) {
  const t = /* @__PURE__ */ new Map(), n = (s) => s.plan_id === e.id ? s.sheet_name || s.sheet : `${s.plan_name} / ${s.sheet_name || s.sheet}`;
  for (const s of i) {
    if (s.plan_id !== e.id) continue;
    const o = i.filter((c) => c.name === s.name && c.dir !== s.dir && s.name), r = s.dir === "out" ? "→" : "←";
    let a;
    s.name ? o.length ? o.length === 1 ? a = `${r} ${n(o[0])}` : s.dir === "in" ? a = l("← {n} senders", { n: o.length }) : a = l("{arrow} {n} targets", { arrow: r, n: o.length }) : a = s.dir === "out" ? l("→ (unused)") : l("← no source!") : a = l("no name"), t.set(s.block_id, { label: a, targets: o, ok: !!o.length || s.dir === "out" });
  }
  return t;
}
function Pl(i, e, t, n) {
  const s = e.blocks.find((o) => o.id === t);
  return !s || !_r(s.type) || El(s.type) || !n ? [] : Or(i, e).filter((o) => o.dir === "in" && o.name === n);
}
class Nl {
  constructor(e) {
    this.renames = e, this.label = l("Rename reference"), this.before = /* @__PURE__ */ new Map();
  }
  do(e) {
    this.before.clear();
    for (const t of this.renames) {
      if (t.plan_id !== e.plan.id) {
        e.pendingRefRenames.push(t);
        continue;
      }
      const n = e.block(t.block_id);
      n && (this.before.set(n.id, n.params.name), n.params = { ...n.params, name: t.to });
    }
  }
  undo(e) {
    e.pendingRefRenames = e.pendingRefRenames.filter((t) => !this.renames.includes(t));
    for (const [t, n] of this.before) {
      const s = e.block(t);
      if (!s) continue;
      const o = { ...s.params };
      n === void 0 ? delete o.name : o.name = n, s.params = o;
    }
  }
}
function Rl(i, e) {
  let t = 0;
  for (const n of e) {
    const s = i.blocks.find((o) => o.id === n.block_id && o.params.name === n.from);
    s && (s.params = { ...s.params, name: n.to }, t++);
  }
  return t;
}
function Bl(i) {
  const e = i.filter((t) => t.dir === "out").map((t) => t.name);
  return [.../* @__PURE__ */ new Set([...e, ...i.map((t) => t.name)])].filter(Boolean).sort((t, n) => t.localeCompare(n));
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const zl = { CHILD: 2 }, Tr = (i) => (...e) => ({ _$litDirective$: i, values: e });
let Pr = class {
  constructor(e) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(e, t, n) {
    this._$Ct = e, this._$AM = t, this._$Ci = n;
  }
  _$AS(e, t) {
    return this.update(e, t);
  }
  update(e, t) {
    return this.render(...t);
  }
};
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ll = {}, Vt = Tr(class extends Pr {
  constructor() {
    super(...arguments), this.ot = Ll;
  }
  render(i, e) {
    return e();
  }
  update(i, [e, t]) {
    if (Array.isArray(e)) {
      if (Array.isArray(this.ot) && this.ot.length === e.length && e.every((n, s) => n === this.ot[s])) return Qe;
    } else if (this.ot === e) return Qe;
    return this.ot = Array.isArray(e) ? Array.from(e) : e, this.render(e, t);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: Il } = gl, ao = (i) => i, lo = () => document.createComment(""), xn = (i, e, t) => {
  var o;
  const n = i._$AA.parentNode, s = e === void 0 ? i._$AB : e._$AA;
  if (t === void 0) {
    const r = n.insertBefore(lo(), s), a = n.insertBefore(lo(), s);
    t = new Il(r, a, i, i.options);
  } else {
    const r = t._$AB.nextSibling, a = t._$AM, c = a !== i;
    if (c) {
      let d;
      (o = t._$AQ) == null || o.call(t, i), t._$AM = i, t._$AP !== void 0 && (d = i._$AU) !== a._$AU && t._$AP(d);
    }
    if (r !== s || c) {
      let d = t._$AA;
      for (; d !== r; ) {
        const u = ao(d).nextSibling;
        ao(n).insertBefore(d, s), d = u;
      }
    }
  }
  return t;
}, Mt = (i, e, t = i) => (i._$AI(e, t), i), Dl = {}, jl = (i, e = Dl) => i._$AH = e, Hl = (i) => i._$AH, Os = (i) => {
  i._$AR(), i._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const co = (i, e, t) => {
  const n = /* @__PURE__ */ new Map();
  for (let s = e; s <= t; s++) n.set(i[s], s);
  return n;
}, Cs = Tr(class extends Pr {
  constructor(i) {
    if (super(i), i.type !== zl.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(i, e, t) {
    let n;
    t === void 0 ? t = e : e !== void 0 && (n = e);
    const s = [], o = [];
    let r = 0;
    for (const a of i) s[r] = n ? n(a, r) : r, o[r] = t(a, r), r++;
    return { values: o, keys: s };
  }
  render(i, e, t) {
    return this.dt(i, e, t).values;
  }
  update(i, [e, t, n]) {
    const s = Hl(i), { values: o, keys: r } = this.dt(e, t, n);
    if (!Array.isArray(s)) return this.ut = r, o;
    const a = this.ut ?? (this.ut = []), c = [];
    let d, u, h = 0, p = s.length - 1, y = 0, g = o.length - 1;
    for (; h <= p && y <= g; ) if (s[h] === null) h++;
    else if (s[p] === null) p--;
    else if (a[h] === r[y]) c[y] = Mt(s[h], o[y]), h++, y++;
    else if (a[p] === r[g]) c[g] = Mt(s[p], o[g]), p--, g--;
    else if (a[h] === r[g]) c[g] = Mt(s[h], o[g]), xn(i, c[g + 1], s[h]), h++, g--;
    else if (a[p] === r[y]) c[y] = Mt(s[p], o[y]), xn(i, s[h], s[p]), p--, y++;
    else if (d === void 0 && (d = co(r, y, g), u = co(a, h, p)), d.has(a[h])) if (d.has(a[p])) {
      const f = u.get(r[y]), b = f !== void 0 ? s[f] : null;
      if (b === null) {
        const m = xn(i, s[h]);
        Mt(m, o[y]), c[y] = m;
      } else c[y] = Mt(b, o[y]), xn(i, s[h], b), s[f] = null;
      y++;
    } else Os(s[p]), p--;
    else Os(s[h]), h++;
    for (; y <= g; ) {
      const f = xn(i, c[g + 1]);
      Mt(f, o[y]), c[y++] = f;
    }
    for (; h <= p; ) {
      const f = s[h++];
      f !== null && Os(f);
    }
    return this.ut = r, jl(i, c), Qe;
  }
}), pt = 24, sn = 16, Ul = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", Fl = {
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
  SEL: { main: "M1 4H7l9 4H23", thin: "M1 8H7M1 12H7" },
  // colour (the block face shows a swatch instead): three overlapping circles, mixed light
  COLOR: { main: "M4 6a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M11 6a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M7.5 10.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0" },
  // RGBWW light colour (swatch on the block face too): the COLOR circles shifted left, white light rays at the right
  RGBWW: {
    main: "M2 6a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M9 6a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M5.5 10.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0",
    thin: "M20 3.5L22.5 1.5M20.5 8H23.5M20 12.5L22.5 14.5"
  }
};
function us(i) {
  return Fl[i];
}
const Rt = "n_inputs";
function Nr(i, e = "") {
  return { id: i, name: e, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const Z = 10, O = 2 * Z, Oe = 20, we = 20, Gs = 80;
function se(i, e = Z) {
  return Math.round(i / e) * e;
}
function os(i, e = {}) {
  const t = i.variadic;
  if (!t) return Object.keys(i.inputs).length;
  const n = e[Rt];
  return typeof n == "number" && Number.isInteger(n) ? Math.min(Math.max(n, t.min), t.max) : t.min;
}
function He(i, e = {}) {
  return i ? i.variadic ? Object.fromEntries(Object.entries(i.inputs).slice(0, os(i, e))) : i.inputs : {};
}
function Me(i, e) {
  var t;
  return ((t = i == null ? void 0 : i.labels) == null ? void 0 : t[e]) ?? e;
}
const Rr = 14, gt = "NOTE", ie = "FRAME", Br = 36;
function Rn(i) {
  const e = (t, n) => typeof t == "number" ? t : n;
  return {
    w: se(Math.min(4e3, Math.max(80, e(i.width, 400))), Z),
    h: se(Math.min(4e3, Math.max(60, e(i.height, 240))), Z)
  };
}
const zr = 10, Wl = 14, Vl = 6.4;
function Kl(i) {
  const e = typeof i.width == "number" ? i.width : 200;
  return se(Math.min(800, Math.max(80, e)), Z);
}
function Lr(i, e) {
  return Ir(i, Math.max(4, Math.floor((e - 2 * zr) / Vl)));
}
function Ir(i, e) {
  const t = [];
  for (const n of (i ?? "").split(/\r?\n/)) {
    let s = "";
    for (const o of n.split(/\s+/).filter(Boolean)) {
      let r = o;
      for (; r.length > e; )
        s && t.push(s), t.push(r.slice(0, e)), r = r.slice(e), s = "";
      s ? s.length + 1 + r.length <= e ? s += ` ${r}` : (t.push(s), s = r) : s = r;
    }
    t.push(s);
  }
  return t;
}
function Dr(i, e) {
  const t = Kl(i), n = e ? Lr(e, t).length : 1;
  return { w: t, h: se(n * Wl + 2 * zr, Z) };
}
function xe(i, e = {}, t) {
  if (!i) return { w: Gs, h: Oe + we };
  if (i.box) return { w: i.box.w, h: i.box.h };
  if (i.type === gt) return Dr(e, t);
  if (i.type === ie) return Rn(e);
  if (i.category === "ref") return { w: 6 * Z, h: 2 * we };
  const n = He(i, e), s = Math.max(Object.keys(n).length, Object.keys(i.outputs).length, 1), o = (u) => Me(i, u).length, r = Math.max(0, ...Object.keys(n).map(o)) + Math.max(0, ...Object.keys(i.outputs).map(o)), a = us(i.type) ? pt + 8 : 0, c = i.labels ? i.symbol.length * 7 + 24 : 0;
  return { w: Math.max(Gs, se(Math.max(r * 7 + 30 + a, c), Z * 2)), h: Oe + s * we + (i.variadic ? Rr : 0) };
}
function ci(i) {
  const { w: e, h: t } = xe(i), n = (a) => a.length ? Math.max(...a.map((c) => c.length)) * 6.2 + 8 : 0, s = n(Object.keys(i.inputs).map((a) => Me(i, a))), o = e - n(Object.keys(i.outputs).map((a) => Me(i, a))), r = Math.max(1, Math.min(1.6, (o - s - 8) / pt, (t - Oe - 8) / sn));
  return { x: (s + o) / 2, y: (Oe + t) / 2, scale: r };
}
const vt = /^AREA_IN_/, bt = /^AREA_OUT_/;
function jr(i) {
  if (vt.test(i.type) || bt.test(i.type)) return String(i.params.name ?? "");
  const e = i.params.entity_id || (i.type === "OUT_DATA" ? i.params.service : "");
  if (typeof e == "string" && e) return e.length > 26 ? `…${e.slice(-25)}` : e;
  const t = i.params.value;
  if (t !== null && typeof t == "object") {
    const n = JSON.stringify(t);
    return n.length > 26 ? `${n.slice(0, 25)}…` : n;
  }
  return t == null ? "" : String(t);
}
const ho = 34, Ts = 6;
function Hr(i) {
  if (!i) return [];
  const e = Ir(i, ho);
  if (e.length <= Ts) return e;
  const t = e[Ts - 1].slice(0, ho - 2);
  return [...e.slice(0, Ts - 1), `${t} …`];
}
function Ur(i, e) {
  const t = jr(i), n = Hr(i.comment), s = Math.max(t.length, ...n.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (s - e) / 2), h: (t ? 13 : 0) + n.length * 11 + 8 };
}
function et(i, e) {
  const { w: t, h: n } = xe(e, i.params, i.comment);
  return { x: i.x, y: i.y, w: t, h: n };
}
function ue(i, e) {
  if (!e) return [];
  const { w: t } = xe(e, i.params);
  if (e.box) return e.box.ports.map((s) => ({ ...s, x: i.x + s.x, y: i.y + s.y }));
  const n = [];
  if (e.category === "ref") {
    const s = i.y + we;
    for (const o of Object.keys(e.inputs)) n.push({ name: o, x: i.x, y: s, dir: "in" });
    for (const o of Object.keys(e.outputs)) n.push({ name: o, x: i.x + t, y: s, dir: "out" });
    return n;
  }
  return Object.keys(He(e, i.params)).forEach(
    (s, o) => n.push({ name: s, x: i.x, y: i.y + Oe + o * we + we / 2, dir: "in" })
  ), Object.keys(e.outputs).forEach(
    (s, o) => n.push({ name: s, x: i.x + t, y: i.y + Oe + o * we + we / 2, dir: "out" })
  ), n;
}
function Fr(i, e, t = 15) {
  if (e.x >= i.x + 2 * t) {
    const s = se((i.x + e.x) / 2);
    return [i, { x: s, y: i.y }, { x: s, y: e.y }, e];
  }
  const n = Math.round((i.y + e.y) / 2);
  return [i, { x: i.x + t, y: i.y }, { x: i.x + t, y: n }, { x: e.x - t, y: n }, { x: e.x - t, y: e.y }, e];
}
function Kt(i, e) {
  const t = Math.round(e.c);
  (i.get(t) ?? i.set(t, []).get(t)).push(e);
}
const rs = Math.ceil(Z / 2) - 1;
function Wr(i, e, t, n, s) {
  const o = Math.round(e);
  for (let r = -rs; r <= rs; r++) {
    const a = i.get(o + r);
    if (a) {
      for (const c of a) if (c.net !== s && c.lo < n - 0.5 && t < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function qt(i, e, t, n, s) {
  const o = Math.round(e);
  let r = 0;
  for (let a = -rs; a <= rs; a++) {
    const c = i.get(o + a);
    if (c)
      for (const d of c) {
        const u = Math.min(n, d.hi) - Math.max(t, d.lo);
        d.net !== s && u > 0.5 && (r += Zl + u);
      }
  }
  return r;
}
function Ps(i, e, t, n, s) {
  return Wr(i, e, Math.min(t, n), Math.max(t, n), s) ? qr : 0;
}
const Vr = 300, Xs = 120, ql = 60;
function Kr(i, e) {
  if (i.type === ie) return [];
  const { w: t, h: n } = xe(e, i.params, i.comment), [s, o] = Dn(i, e), r = [{ x: i.x, y: i.y, w: t, h: n, hit: Vr }];
  return s && r.push({ ...s, hit: Xs }), o && r.push({ ...o, hit: Xs / 2 }), r;
}
const Gl = Z;
function Dn(i, e) {
  if (i.type === ie || i.type === gt) return [void 0, void 0];
  const { w: t, h: n } = xe(e, i.params, i.comment), s = Ur(i, t), o = Gl;
  return [s.h > 8 ? { x: i.x - s.ext - o, y: i.y + n, w: t + 2 * s.ext + 2 * o, h: s.h - 8 + o } : void 0, { x: i.x - o, y: i.y - 14 - o, w: Math.min(t, 60) + 2 * o, h: 12 + o }];
}
const Pe = 100;
class Xl {
  constructor(e) {
    this.cells = /* @__PURE__ */ new Map();
    const t = e.filter((n) => n.hit === Vr).map((n) => ({ x: n.x - O, y: n.y - O, w: n.w + 2 * O, h: n.h + 2 * O, hit: ql }));
    this.halos = new Set(t), this.list = [...e, ...t];
    for (const n of this.list)
      for (let s = Math.floor(n.x / Pe); s <= Math.floor((n.x + n.w) / Pe); s++)
        for (let o = Math.floor(n.y / Pe); o <= Math.floor((n.y + n.h) / Pe); o++) {
          const r = s * 100003 + o;
          (this.cells.get(r) ?? this.cells.set(r, []).get(r)).push(n);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(e, t, n) {
    if (!this.list.length) return 0;
    const [s, o] = t < n ? [t, n] : [n, t], r = Math.floor(e / Pe), a = Math.floor(s / Pe);
    let c = 0;
    for (let d = a; d <= Math.floor(o / Pe); d++)
      for (const u of this.cells.get(d * 100003 + r) ?? [])
        Math.max(Math.floor(u.x / Pe), a) === d && u.y + 0.5 < e && e < u.y + u.h - 0.5 && u.x + 0.5 < o && s < u.x + u.w - 0.5 && (!this.halos.has(u) || Math.min(o, u.x + u.w) - Math.max(s, u.x) > O + 0.5) && (c += u.hit);
    return c;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(e, t, n) {
    if (!this.list.length) return 0;
    const [s, o] = t < n ? [t, n] : [n, t], r = Math.floor(e / Pe), a = Math.floor(s / Pe);
    let c = 0;
    for (let d = a; d <= Math.floor(o / Pe); d++)
      for (const u of this.cells.get(r * 100003 + d) ?? [])
        Math.max(Math.floor(u.y / Pe), a) === d && u.x + 0.5 < e && e < u.x + u.w - 0.5 && u.y + 0.5 < o && s < u.y + u.h - 0.5 && (!this.halos.has(u) || Math.min(o, u.y + u.h) - Math.max(s, u.y) > O + 0.5) && (c += u.hit);
    return c;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(e, t, n, s) {
    const o = /* @__PURE__ */ new Set(), [r, a] = [Math.min(n, s) - 200, Math.max(n, s) + 200];
    for (const c of this.list)
      !this.halos.has(c) && c.x < t && e < c.x + c.w && c.y < a && r < c.y + c.h && (o.add(Math.floor(c.y / O) * O - O), o.add(Math.ceil((c.y + c.h) / O) * O + O));
    return [...o].sort((c, d) => Math.abs(c - (n + s) / 2) - Math.abs(d - (n + s) / 2)).slice(0, 12);
  }
}
const Jl = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((i) => i * O), qr = 1e3, uo = [...Jl, ...[1, -1, 3, -3, 5, -5, 7, -7].map((i) => i * Z)], Zl = 100, Yl = 30, Ql = 50, ec = 25, po = 80, qe = (i) => Math.abs(i % O) > 0.5 ? 1 : 0;
function Ns(i, e, t) {
  const n = [];
  for (let s = Math.ceil(i / Z) * Z; s <= e; s += Z) n.push(s);
  return n.sort((s, o) => qe(s) - qe(o) || Math.abs(s - t) - Math.abs(o - t) || o - s);
}
function tc(i, e, t = 15) {
  return e.x >= i.x + 2 * t;
}
function nc(i, e, t, n = []) {
  const s = [];
  for (const [h, p] of e) {
    const y = p.filter((k) => i[k].y === void 0 && i[k].xa === void 0 && i[k].xb === void 0);
    if (!y.length) continue;
    const g = i[y[0]].a, f = y.map((k) => i[k].b.y), [b, m] = [Math.min(g.y, ...f), Math.max(g.y, ...f)];
    if (m - b < 0.5) continue;
    const w = y.map((k) => i[k].x).find((k) => k !== void 0), x = Math.max(...y.map((k) => i[k].b.x)) - t / 2, $ = Math.min(...y.map((k) => i[k].b.x)) - t / 2;
    s.push({ net: h, lo: b, hi: m, minX: g.x + t / 2, maxX: $, src: g.y, dst: f, manual: w !== void 0 && w <= x ? w : void 0 });
  }
  const o = s.map((h, p) => p), r = (h) => o[h] === h ? h : o[h] = r(o[h]);
  for (let h = 0; h < s.length; h++)
    for (let p = h + 1; p < s.length; p++) {
      const [y, g] = [s[h], s[p]];
      y.minX < g.maxX && g.minX < y.maxX && y.lo < g.hi && g.lo < y.hi && (o[r(h)] = r(p));
    }
  const a = /* @__PURE__ */ new Map();
  s.forEach((h, p) => (a.get(r(p)) ?? a.set(r(p), []).get(r(p))).push(h));
  const c = (h, p) => h > p.lo + 0.5 && h < p.hi - 0.5, d = (h, p) => h.dst.filter((y) => c(y, p)).length + (c(p.src, h) ? 1 : 0), u = /* @__PURE__ */ new Map();
  for (const h of a.values()) {
    if (h.length < 2) continue;
    h.sort((R, V) => Math.min(...R.dst) - Math.min(...V.dst));
    const p = [];
    for (const R of h) {
      let V = 0, he = 1 / 0;
      for (let pe = 0; pe <= p.length; pe++) {
        const ke = p.slice(0, pe).reduce((Te, me) => Te + d(me, R), 0) + p.slice(pe).reduce((Te, me) => Te + d(R, me), 0);
        ke < he && ([V, he] = [pe, ke]);
      }
      p.splice(V, 0, R);
    }
    const y = Math.min(...p.map((R) => R.maxX));
    let g = Math.min(...p.map((R) => R.minX));
    const [f, b] = [Math.min(...p.map((R) => R.lo)), Math.max(...p.map((R) => R.hi))], m = n.filter((R) => R.hit >= Xs && R.y < b && f < R.y + R.h && R.x + R.w > g && R.x + R.w < y).map((R) => R.x + R.w), w = Math.max(g, ...m);
    y - w >= (p.length + 1) * O && (g = w);
    const [x, $] = [Math.ceil(g / O) * O, Math.floor(y / O) * O], k = Math.max(x, Math.floor(((g + y) / 2 - (p.length - 1) * O / 2) / O) * O), B = [{ k: -1, x: x - O }];
    p.forEach((R, V) => R.manual !== void 0 && B.push({ k: V, x: R.manual })), B.push({ k: p.length, x: $ + O });
    for (let R = 0; R < B.length - 1; R++) {
      const [V, he] = [B[R], B[R + 1]], [pe, ke] = [Math.floor(V.x / O + 1 + 1e-6) * O, Math.ceil(he.x / O - 1 - 1e-6) * O], Te = pe + (he.k - V.k - 2) * O <= ke;
      for (let me = V.k + 1; me < he.k; me++) {
        const M = k + me * O;
        u.set(p[me].net, Te ? Math.min(Math.max(M, pe + (me - V.k - 1) * O), ke - (he.k - me - 1) * O) : M);
      }
    }
  }
  return u;
}
function Gr(i, e = 15, t = []) {
  const n = new Xl(t), s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), r = new Array(i.length), a = /* @__PURE__ */ new Map();
  i.forEach((M, E) => {
    tc(M.a, M.b, e) && (a.get(M.net) ?? a.set(M.net, []).get(M.net)).push(E);
  });
  const c = /* @__PURE__ */ new Map(), d = fn + pn - 1, u = (M, E, A) => M > E + 1 && M < A - 1, h = (M, E) => {
    let A = 0;
    for (let T = 1; T < E.length - 1; T++) {
      const U = E[T];
      for (const q of [E[T - 1], E[T + 1]]) {
        if (q.y !== U.y || q.x === U.x) continue;
        const te = Math.sign(q.x - U.x);
        for (let J = 1; J <= d; J++)
          for (const re of s.get(Math.round(U.x) + te * J) ?? []) re.net !== M && u(U.y, re.lo, re.hi) && A++;
      }
    }
    for (let T = 0; T < E.length - 1; T++) {
      const [U, q] = [E[T], E[T + 1]];
      if (U.x !== q.x) continue;
      const [te, J] = [Math.min(U.y, q.y), Math.max(U.y, q.y)];
      for (let re = -d; re <= d; re++)
        for (const ae of c.get(Math.round(U.x) + re) ?? [])
          ae.net !== M && ae.s === Math.sign(U.x - ae.x) && u(ae.y, te, J) && A++;
    }
    return A * ec;
  }, p = (M, E) => {
    let A = 0;
    for (let T = 0; T < E.length - 1; T++) {
      const [U, q] = [E[T], E[T + 1]], te = U.y === q.y, [J, re, ae] = te ? [U.y, Math.min(U.x, q.x), Math.max(U.x, q.x)] : [U.x, Math.min(U.y, q.y), Math.max(U.y, q.y)];
      for (const [ye, ge] of te ? s : o)
        if (u(ye, re, ae))
          for (const le of ge) le.net !== M && u(J, le.lo, le.hi) && A++;
    }
    return A;
  }, y = (M, E) => {
    for (let A = 1; A < M.length - 1; A++) {
      const T = M[A];
      for (const U of [M[A - 1], M[A + 1]])
        if (U.y === T.y && U.x !== T.x) {
          const q = Math.round(T.x);
          (c.get(q) ?? c.set(q, []).get(q)).push({ x: T.x, y: T.y, s: Math.sign(U.x - T.x), net: E });
        }
    }
    for (let A = 0; A < M.length - 1; A++) {
      const [T, U] = [M[A], M[A + 1]];
      T.x === U.x ? Kt(s, { c: T.x, lo: Math.min(T.y, U.y), hi: Math.max(T.y, U.y), net: E }) : Kt(o, { c: T.y, lo: Math.min(T.x, U.x), hi: Math.max(T.x, U.x), net: E });
    }
  }, g = (M) => {
    for (const E of i)
      M !== void 0 && E.net !== M || (Kt(o, { c: E.a.y, lo: E.a.x, hi: E.a.x + e / 2, net: E.net }), Kt(o, { c: E.b.y, lo: E.b.x - e / 2, hi: E.b.x, net: E.net }));
  };
  g();
  const f = (M) => {
    for (const E of [s, o]) for (const [A, T] of E) E.set(A, T.filter((U) => U.net !== M));
    for (const [E, A] of c) c.set(E, A.filter((T) => T.net !== M));
    g(M);
  }, b = [], m = (M, E) => {
    const [A, T] = [M.x, E.x];
    if (T < M.lo || T > M.hi || A < E.lo || A > E.hi) return !1;
    const U = M.crossings() + E.crossings();
    f(E.net);
    let q = !1;
    return M.fits(T) && (M.place(T), E.fits(A) && (E.place(A), q = M.crossings() + E.crossings() < U)), q || (M.place(A), E.place(T)), q;
  }, w = /* @__PURE__ */ new Map(), x = /* @__PURE__ */ new Set();
  for (const [M, E] of a) {
    const A = i[E[0]].a;
    Kt(w, { c: A.y, lo: A.x, hi: Math.min(...E.map((T) => i[T].b.x)), net: M });
    for (const T of E) Kt(w, { c: i[T].b.y, lo: A.x, hi: i[T].b.x, net: M });
  }
  const $ = (M, E, A, T) => {
    const [U, q] = A < T ? [A, T] : [T, A];
    let te = 0;
    for (const J of w.get(Math.round(E)) ?? []) J.net !== M && !x.has(J.net) && J.lo < q - 0.5 && U < J.hi - 0.5 && te++;
    return te * Ql;
  }, k = (M) => Math.min(...M.map((E) => i[E].b.x)) - i[M[0]].a.x, B = [...a].sort(([, M], [, E]) => k(M) - k(E)), R = nc(i, a, e, t), V = (M, E, A, T) => Ps(s, E, A, T, M) + n.v(E, A, T), he = (M, E, A, T) => qt(o, E, Math.min(A, T), Math.max(A, T), M) + n.h(E, A, T) + $(M, E, A, T), pe = (M, E, A, T, U, q, te) => {
    const J = T.map((ae) => he(A, M.y, M.x, ae)), re = U.map((ae) => he(A, E.y, ae, E.x));
    for (const ae of q) {
      const ye = T.map((le, ve) => Yl + J[ve] + V(A, le, M.y, ae)), ge = U.map((le, ve) => re[ve] + V(A, le, ae, E.y));
      T.forEach(
        (le, ve) => U.forEach((S, P) => {
          if (S <= le || ye[ve] + ge[P] >= te.cost) return;
          let H = ye[ve] + ge[P] + he(A, ae, le, S) + po * (qe(ae) + qe(le) + qe(S));
          if (H >= te.cost) return;
          const W = [M, { x: le, y: M.y }, { x: le, y: ae }, { x: S, y: ae }, { x: S, y: E.y }, E];
          H += h(A, W), H < te.cost && (te = { cost: H, pts: W });
        })
      );
    }
    return te;
  }, ke = (M) => {
    const E = (A) => M.slice().sort((T, U) => qe(T) - qe(U) || A * (T - U)).slice(0, 6);
    return [E(1), E(-1)];
  }, Te = (M, E) => {
    const A = Math.round((M.y + E.y) / 2 / O) * O;
    return [...uo.map((T) => A + T), ...n.around(M.x, E.x, M.y, E.y)];
  };
  for (const [M, E] of B) {
    x.add(M);
    const A = i[E[0]].a, T = A.x + e / 2, U = E.filter((_) => i[_].y !== void 0 || i[_].xa !== void 0 || i[_].xb !== void 0);
    for (const _ of U) {
      const { b: C, y: j, xa: ne, xb: Y } = i[_], [de, fe] = ke(Ns(T + 0.5, C.x - e / 2 - 0.5, A.x)), Be = ne !== void 0 ? [Math.max(ne, T)] : de, ws = Y !== void 0 ? [Math.min(Y, C.x - e / 2)] : fe, Fe = se((A.x + C.x) / 2), Wt = { cost: 1 / 0, pts: [A, { x: Fe, y: A.y }, { x: Fe, y: C.y }, C] };
      r[_] = Tt(pe(A, C, M, Be, ws, j !== void 0 ? [j] : Te(A, C), Wt).pts), y(r[_], M);
    }
    const q = E.filter((_) => !U.includes(_));
    if (!q.length) continue;
    const te = Math.min(...q.map((_) => i[_].b.x)), J = q.map((_) => i[_].b.y), re = Math.min(A.y, ...J), ae = Math.max(A.y, ...J), ye = te - e / 2, ge = q.map((_) => i[_].x).find((_) => _ !== void 0), le = (_) => q.map((C) => {
      const j = (Y) => Math.floor((i[C].b.x - e / 2) / Y) * Y, ne = _ <= i[C].b.x - e / 2 ? _ : Math.max(T, j(O) >= T ? j(O) : j(Z));
      return Tt([A, { x: ne, y: A.y }, { x: ne, y: i[C].b.y }, i[C].b]);
    }), ve = (_) => {
      le(_).forEach((C, j) => {
        r[q[j]] = C, y(C, M);
      });
    }, S = Math.max(...q.map((_) => i[_].b.x)) - e / 2;
    if (ge !== void 0 && ge <= S) {
      ve(Math.max(ge, T));
      continue;
    }
    const P = se((A.x + te) / 2), H = (_) => (Wr(s, _, re, ae, M) ? qr : 0) + qt(o, A.y, A.x, _, M) + n.h(A.y, A.x, _) + n.v(_, re, ae) + q.reduce((C, j) => C + qt(o, i[j].b.y, _, i[j].b.x, M) + n.h(i[j].b.y, _, i[j].b.x), 0), W = () => {
      const _ = ge !== void 0 ? ye : R.get(M) ?? P, C = Ns(T + 0.5, ye - 0.5, _).filter((Y) => H(Y) === 0), j = C.filter((Y) => le(Y).every((de) => h(M, de) === 0)), ne = (Y) => le(Y).reduce((de, fe) => de + 1e3 * p(M, fe), 0) + q.reduce((de, fe) => de + $(M, i[fe].b.y, Y, i[fe].b.x), 0) + $(M, A.y, A.x, Y);
      return j.length ? j.reduce((Y, de) => ne(de) < ne(Y) ? de : Y) : C[0];
    }, D = W();
    if (D !== void 0) {
      ve(D);
      const _ = {
        net: M,
        x: D,
        lo: T,
        hi: ye,
        crossings: () => q.reduce((C, j) => C + p(M, r[j]), 0),
        fits: (C) => H(C) === 0 && le(C).every((j) => h(M, j) === 0),
        place: (C) => {
          f(M), ve(C), _.x = C;
        },
        again: () => {
          const C = _.crossings();
          if (!C) return !1;
          const j = W();
          return j === void 0 || le(j).reduce((ne, Y) => ne + p(M, Y), 0) >= C ? !1 : (_.place(j), !0);
        }
      };
      b.push(_);
      continue;
    }
    for (const _ of q) {
      const C = i[_].b, j = se((A.x + C.x) / 2), ne = Ns(T + 0.5, C.x - e / 2 - 0.5, j);
      let Y = { cost: 1 / 0, pts: [A, { x: j, y: A.y }, { x: j, y: C.y }, C] };
      for (const de of ne) {
        let fe = he(M, A.y, A.x, de) + V(M, de, A.y, C.y) + he(M, C.y, de, C.x);
        const Be = [A, { x: de, y: A.y }, { x: de, y: C.y }, C];
        if (fe < Y.cost && (fe += h(M, Be)), fe < Y.cost && (Y = { cost: fe, pts: Be }), fe === 0) break;
      }
      if (Y.cost > 0) {
        const [de, fe] = ke(ne);
        Y = pe(A, C, M, de, fe, Te(A, C), Y);
      }
      r[_] = Tt(Y.pts), y(r[_], M);
    }
  }
  let me = 300;
  for (let M = 0; M < 3; M++) {
    let E = !1;
    for (const A of b) E = A.again() || E;
    for (const A of b)
      for (const T of b)
        A !== T && me > 0 && A.crossings() > 0 && T.crossings() > 0 && (me--, m(A, T) && (E = !0));
    if (!E) break;
  }
  return i.forEach(({ a: M, b: E, net: A, y: T, xa: U, xb: q }, te) => {
    if (r[te]) return;
    const J = Fr(M, E, e);
    if (J.length === 6) {
      const re = [0, 1, 2, 3], ae = Math.ceil(J[1].x / O) * O, ye = Math.floor(J[3].x / O) * O;
      J[2].y = Math.round(J[2].y / O) * O;
      const ge = U !== void 0 ? [Math.max(U, M.x + e / 2)] : re.map((P) => ae + P * O), le = q !== void 0 ? [Math.min(q, E.x - e / 2)] : re.map((P) => ye - P * O), ve = T !== void 0 ? [T] : [...uo.map((P) => J[2].y + P), ...n.around(Math.min(M.x, E.x) - e, Math.max(M.x, E.x) + e, M.y, E.y)];
      let S = { cost: 1 / 0, x1: ge[0], x2: le[0], y: ve[0] };
      e: for (const P of ve)
        for (const H of ge)
          for (const W of le) {
            const D = qt(o, M.y, M.x, H, A) + Ps(s, H, M.y, P, A) + qt(o, P, Math.min(H, W), Math.max(H, W), A) + Ps(s, W, P, E.y, A) + qt(o, E.y, W, E.x, A) + n.h(M.y, M.x, H) + n.v(H, M.y, P) + n.h(P, H, W) + n.v(W, P, E.y) + n.h(E.y, W, E.x) + h(A, [M, { x: H, y: M.y }, { x: H, y: P }, { x: W, y: P }, { x: W, y: E.y }, E]) + po * qe(P);
            if (D < S.cost && (S = { cost: D, x1: H, x2: W, y: P }), D === 0) break e;
          }
      J[1] = { x: S.x1, y: M.y }, J[2] = { x: S.x1, y: S.y }, J[3] = { x: S.x2, y: S.y }, J[4] = { x: S.x2, y: E.y };
    }
    r[te] = Tt(J), y(r[te], A);
  }), { routes: r, junctions: rc(i.map((M) => M.net), r) };
}
function fo(i, e, t = Z / 2) {
  const n = i.flatMap((o, r) => o.slice(1).map((a, c) => ({ net: e[r], p: o[c], q: a }))), s = [];
  for (let o = 0; o < n.length; o++)
    for (let r = o + 1; r < n.length; r++) {
      const [a, c] = [n[o], n[r]];
      if (a.net === c.net) continue;
      const d = a.p.y === a.q.y && c.p.y === c.q.y && Math.abs(a.p.y - c.p.y) < t, u = !d && a.p.x === a.q.x && c.p.x === c.q.x && Math.abs(a.p.x - c.p.x) < t;
      if (!d && !u) continue;
      const h = d ? "x" : "y", p = Math.max(Math.min(a.p[h], a.q[h]), Math.min(c.p[h], c.q[h])), y = Math.min(Math.max(a.p[h], a.q[h]), Math.max(c.p[h], c.q[h]));
      y - p > 0.5 && s.push({ dir: d ? "h" : "v", c: d ? a.p.y : a.p.x, lo: p, hi: y });
    }
  return s;
}
function sc(i, e, t, n, s = Z) {
  const o = /* @__PURE__ */ new Map();
  e.forEach((c, d) => {
    const u = `${c}|${t[d][1]}`;
    (o.get(u) ?? o.set(u, []).get(u)).push(d);
  });
  const r = (c, d, u, h, p, y) => (o.get(`${c}|${d}`) ?? []).some((g) => {
    const f = i[g];
    for (let b = 0; b < f.length - 1; b++) {
      const [m, w] = [f[b], f[b + 1]];
      if (u ? m.y !== w.y || Math.abs(m.y - h) > 0.5 : m.x !== w.x || Math.abs(m.x - h) > 0.5) continue;
      const [x, $] = u ? [Math.min(m.x, w.x), Math.max(m.x, w.x)] : [Math.min(m.y, w.y), Math.max(m.y, w.y)];
      if (x <= p + 0.5 && y - 0.5 <= $) return !0;
    }
    return !1;
  }), a = [];
  for (let c = 0; c < i.length; c++) {
    const d = i[c];
    for (let u = 0; u < d.length - 1; u++) {
      const [h, p] = [d[u], d[u + 1]], y = h.y === p.y;
      for (const { id: g, r: f } of n) {
        if (g === t[c][0] || g === t[c][1]) continue;
        const [b, m, w, x] = [f.x - s, f.x + f.w + s, f.y - s, f.y + f.h + s], [$, k] = y ? [Math.max(Math.min(h.x, p.x), b), Math.min(Math.max(h.x, p.x), m)] : [Math.max(Math.min(h.y, p.y), w), Math.min(Math.max(h.y, p.y), x)];
        (y ? w + 0.5 < h.y && h.y < x - 0.5 : b + 0.5 < h.x && h.x < m - 0.5) && k - $ > s + 0.5 && !r(e[c], g, y, y ? h.y : h.x, $, k) && a.push({ dir: y ? "h" : "v", c: y ? h.y : h.x, r: f, id: g, n: c });
      }
    }
  }
  return a;
}
function ic(i, e) {
  const t = [];
  return i.forEach((n, s) => {
    for (let o = 0; o < n.length - 1; o++) {
      const [r, a] = [n[o], n[o + 1]], c = r.y === a.y;
      for (const { id: d, r: u } of e)
        (c ? u.y + 0.5 < r.y && r.y < u.y + u.h - 0.5 && Math.max(r.x, a.x) > u.x + 0.5 && Math.min(r.x, a.x) < u.x + u.w - 0.5 : u.x + 0.5 < r.x && r.x < u.x + u.w - 0.5 && Math.max(r.y, a.y) > u.y + 0.5 && Math.min(r.y, a.y) < u.y + u.h - 0.5) && t.push({ dir: c ? "h" : "v", c: c ? r.y : r.x, r: u, id: d, n: s });
    }
  }), t;
}
function oc(i) {
  const e = [];
  for (const t of i)
    for (let n = 0; n < t.length - 1; n++) {
      const [s, o] = [t[n], t[n + 1]];
      s.y === o.y && s.x !== o.x && qe(s.y) ? e.push({ dir: "h", c: s.y }) : s.x === o.x && s.y !== o.y && qe(s.x) && e.push({ dir: "v", c: s.x });
    }
  return e;
}
function rc(i, e) {
  const t = /* @__PURE__ */ new Map();
  i.forEach((s, o) => (t.get(s) ?? t.set(s, []).get(s)).push(e[o]));
  const n = [];
  for (const [s, o] of t) {
    if (o.length < 2) continue;
    const r = [];
    for (const c of o) for (let d = 0; d < c.length - 1; d++) r.push([c[d], c[d + 1]]);
    const a = /* @__PURE__ */ new Set();
    for (const c of o)
      for (const d of c.slice(1, -1)) {
        const u = `${d.x},${d.y}`;
        if (a.has(u)) continue;
        a.add(u);
        const h = /* @__PURE__ */ new Set();
        for (const [p, y] of r)
          if (p.x === y.x && Math.abs(p.x - d.x) < 0.5) {
            const g = Math.min(p.y, y.y), f = Math.max(p.y, y.y);
            d.y >= g - 0.5 && d.y <= f + 0.5 && (g < d.y - 0.5 && h.add("u"), f > d.y + 0.5 && h.add("d"));
          } else if (p.y === y.y && Math.abs(p.y - d.y) < 0.5) {
            const g = Math.min(p.x, y.x), f = Math.max(p.x, y.x);
            d.x >= g - 0.5 && d.x <= f + 0.5 && (g < d.x - 0.5 && h.add("l"), f > d.x + 0.5 && h.add("r"));
          }
        h.size >= 3 && n.push({ x: d.x, y: d.y, net: s });
      }
  }
  return n;
}
function mo(i, e) {
  let t = { d: 1 / 0, q: e[0] };
  for (let n = 0; n < e.length - 1; n++) {
    const [s, o] = [e[n], e[n + 1]], r = {
      x: Math.min(Math.max(i.x, Math.min(s.x, o.x)), Math.max(s.x, o.x)),
      y: Math.min(Math.max(i.y, Math.min(s.y, o.y)), Math.max(s.y, o.y))
    }, a = Math.hypot(i.x - r.x, i.y - r.y);
    a < t.d && (t = { d: a, q: r });
  }
  return t;
}
function Tt(i) {
  return i.filter((e, t) => t === 0 || e.x !== i[t - 1].x || e.y !== i[t - 1].y);
}
const pn = 5, fn = 6;
function Xr(i, e = pn, t = fn) {
  const n = [], s = (o) => {
    let r = 0, a = n.length;
    for (; r < a; ) {
      const c = r + a >> 1;
      n[c].x <= o ? r = c + 1 : a = c;
    }
    return r;
  };
  for (const { pts: o, net: r } of i)
    for (let a = 0; a < o.length - 1; a++) {
      const [c, d] = [o[a], o[a + 1]];
      c.x === d.x && n.push({ x: c.x, y1: Math.min(c.y, d.y), y2: Math.max(c.y, d.y), net: r });
    }
  return n.sort((o, r) => o.x - r.x), i.map(({ pts: o, net: r }) => {
    const a = o.slice(0, -1).map(() => []), c = (d) => o[d].y === o[d + 1].y ? Math.sign(o[d + 1].x - o[d].x) : 0;
    for (let d = 0; d < o.length - 1; ) {
      const u = c(d);
      let h = d;
      for (; u && h + 1 < o.length - 1 && c(h + 1) === u; ) h++;
      if (!u) {
        d++;
        continue;
      }
      const [p, y] = [o[d], o[h + 1]], g = ($) => $ > 0 && $ < o.length - 1 ? lc : t + e, [f, b] = u > 0 ? [d, h + 1] : [h + 1, d], m = Math.min(p.x, y.x) + g(f), w = Math.max(p.x, y.x) - g(b), x = [];
      for (let $ = s(m); $ < n.length && n[$].x < w; $++) {
        const k = n[$];
        k.net !== r && p.y > k.y1 + 1 && p.y < k.y2 - 1 && x.push(k.x);
      }
      x.sort(($, k) => u * ($ - k));
      for (const [$, k] of x.entries()) {
        if ($ > 0 && Math.abs(k - x[$ - 1]) <= 2 * e) continue;
        let B = d;
        for (; B < h && u * (k - o[B + 1].x) > 0; ) B++;
        a[B].push(k);
      }
      d = h + 1;
    }
    return a;
  });
}
function ac(i, e, t = pn, n = fn) {
  const s = i.map((a, c) => ({ pts: a, net: e[c] })), o = Xr(s, t, n), r = [];
  return s.forEach(
    ({ pts: a }, c) => o[c].forEach((d, u) => {
      const [h, p] = [a[u], a[u + 1]];
      for (const y of d)
        u > 0 && a[u - 1].x === h.x && Math.abs(y - h.x) < n + t ? r.push({ corner: h.x, x: y }) : u + 1 < a.length - 1 && a[u + 2].x === p.x && Math.abs(p.x - y) < n + t && r.push({ corner: p.x, x: y });
    })
  ), r;
}
function yo(i, e = fn, t, n = pn, s) {
  const o = Tt(i);
  if (o.length < 2) return "";
  const r = di(o, t, e, n);
  let a = `M${o[0].x} ${o[0].y}`;
  const c = (u) => {
    for (const h of r.segs[u] ?? []) a += h.lead + h.arc;
  };
  for (let u = 1; u < o.length - 1; u++) {
    c(u - 1);
    const [h, p, y] = [o[u - 1], o[u], o[u + 1]], g = Math.hypot(p.x - h.x, p.y - h.y), f = Math.hypot(y.x - p.x, y.y - p.y), b = Math.min(e, g / 2, f / 2);
    if (h.x === p.x && p.x === y.x || h.y === p.y && p.y === y.y) continue;
    if (b <= 0 || s != null && s.has(`${p.x},${p.y}`) || r.merged.has(u)) {
      a += `L${p.x} ${p.y}`;
      continue;
    }
    const m = p.x - Math.sign(p.x - h.x) * b, w = p.y - Math.sign(p.y - h.y) * b, x = p.x + Math.sign(y.x - p.x) * b, $ = p.y + Math.sign(y.y - p.y) * b;
    a += `L${m} ${w}Q${p.x} ${p.y} ${x} ${$}`;
  }
  c(o.length - 2);
  const d = o[o.length - 1];
  return `${a}L${d.x} ${d.y}`;
}
const lc = 3;
function di(i, e, t, n) {
  const s = /* @__PURE__ */ new Set();
  return { segs: i.slice(0, -1).map((r, a) => {
    const c = i[a + 1], d = e == null ? void 0 : e[a];
    if (!(d != null && d.length) || r.y !== c.y) return [];
    const u = Math.sign(c.x - r.x), h = (y) => u > 0 === y ? 1 : 0, p = [];
    return d.forEach((y, g) => {
      const f = g === 0 && a > 0 && i[a - 1].x === r.x && Math.abs(y - r.x) < t + n, b = !f && g === d.length - 1 && a + 1 < i.length - 1 && i[a + 2].x === c.x && Math.abs(c.x - y) < t + n;
      if (f) {
        const m = i[a - 1].y > r.y, w = y + u * n;
        s.add(a);
        const x = Math.abs(w - r.x) / 2;
        p.push({ x: y, lead: `L${r.x} ${r.y}`, from: r, rx: x, ry: x, sweep: h(m), arc: `A${x} ${x} 0 0 ${h(m)} ${w} ${r.y}` });
      } else if (b) {
        const m = i[a + 2].y < c.y, w = { x: y - u * n, y: r.y };
        s.add(a + 1);
        const x = Math.abs(c.x - w.x) / 2;
        p.push({ x: y, lead: `L${w.x} ${w.y}`, from: w, rx: x, ry: x, sweep: h(m), arc: `A${x} ${x} 0 0 ${h(m)} ${c.x} ${c.y}` });
      } else {
        const m = { x: y - u * n, y: r.y };
        p.push({ x: y, lead: `L${m.x} ${m.y}`, from: m, rx: n, ry: n, sweep: h(!0), arc: `A${n} ${n} 0 0 ${h(!0)} ${y + u * n} ${r.y}` });
      }
    }), p;
  }), merged: s };
}
function cc(i, e, t = pn, n = fn) {
  if (!(e != null && e.some((o) => o == null ? void 0 : o.length))) return "";
  const s = Tt(i);
  return di(s, e, n, t).segs.flat().map((o) => `M${o.from.x} ${o.from.y}${o.arc}`).join("");
}
function dc(i, e, t = pn, n = 50, s = fn) {
  if (!(e != null && e.some((d) => d == null ? void 0 : d.length))) return "";
  const o = Tt(i), r = t * Math.cos(n * Math.PI / 180), a = (d) => +d.toFixed(2);
  let c = "";
  for (const d of di(o, e, s, t).segs.flat()) {
    const u = d.sweep === 1 ? 1 : -1, h = Math.sign(d.x - d.from.x) || 1, p = d.from.x + h * d.rx, y = h > 0 == u > 0, g = (m) => {
      const w = Math.max(-1, Math.min(1, (m - p) / d.rx));
      return { x: m, y: d.from.y + (y ? -1 : 1) * d.ry * Math.sqrt(1 - w * w) };
    }, f = g(d.x - h * r), b = g(d.x + h * r);
    c += `M${a(f.x)} ${a(f.y)}A${d.rx} ${d.ry} 0 0 ${d.sweep} ${a(b.x)} ${a(b.y)}`;
  }
  return c;
}
function go(i, e, t, n) {
  return { x: Math.min(i, t), y: Math.min(e, n), w: Math.abs(t - i), h: Math.abs(n - e) };
}
function hi(i, e) {
  return e.x >= i.x && e.y >= i.y && e.x + e.w <= i.x + i.w && e.y + e.h <= i.y + i.h;
}
function Jr(i, e) {
  return i.x < e.x + e.w && e.x < i.x + i.w && i.y < e.y + e.h && e.y < i.y + i.h;
}
function Zr(i, e, t, n, s = 1) {
  const o = us(i);
  if (!o) return "";
  const r = e - pt * s / 2, a = t - sn * s / 2;
  return L`<g class="glyph" transform="translate(${r} ${a}) scale(${s})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${n}">
    ${o.axes ? L`<path class="axes" d=${Ul} stroke="currentColor" stroke-width=${0.9 / s} opacity="0.45"></path>` : ""}
    ${o.thin ? L`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / s} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${n} stroke-width=${1.6 / Math.sqrt(s)}></path>
  </g>`;
}
function hc(i, e = 26) {
  if (!us(i)) return "";
  const t = e * sn / pt;
  return L`<svg width=${e} height=${t} viewBox="-1 -1 ${pt + 2} ${sn + 2}" aria-hidden="true">
    ${Zr(i, pt / 2, sn / 2, "currentColor")}</svg>`;
}
let Bn = null, zn = null, vo = null;
const uc = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, pc = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function fc(i) {
  const e = new i.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (t) => t !== null && uc.test(t),
    construct: (t) => pc.test(t),
    predicate: (t) => typeof t == "boolean",
    represent: { lowercase: (t) => t ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return i.CORE_SCHEMA.extend({ implicit: [e] });
}
function mc() {
  return vo ?? (vo = import("./yaac-js-yaml-D_GngZ8w.js").then((i) => yc(i.default ?? i))), vo;
}
function yc(i) {
  Bn = i, zn = i && fc(i);
}
function Js(i) {
  return typeof i == "number" ? Number.isFinite(i) : Array.isArray(i) ? i.every(Js) : i && typeof i == "object" ? Object.values(i).every(Js) : !0;
}
function gc(i) {
  const e = i.trim();
  try {
    return { ok: !0, value: JSON.parse(e) };
  } catch {
    if (!Bn || !zn) return { ok: !1 };
  }
  try {
    const t = Bn.load(e, { schema: zn });
    return t !== null && typeof t == "object" && Js(t) ? { ok: !0, value: t } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function bo(i) {
  return Bn && zn && i && typeof i == "object" && !Array.isArray(i) && Object.keys(i).length ? Bn.dump(i, { flowLevel: 1, lineWidth: -1, schema: zn }).trimEnd() : JSON.stringify(i);
}
const vc = ["BOOL", "REAL", "INT", "TEXT", "DATA"], bc = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function Yr(i, e) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(i) && !bc.has(i) && !e.includes(i);
}
function Qr(i, e, t = []) {
  const n = i == null ? void 0 : i.ports, s = n && typeof n == "object" && !Array.isArray(n) ? n[e] : void 0, o = /* @__PURE__ */ new Set(), r = [];
  for (const a of Array.isArray(s) ? s : []) {
    if (!a || typeof a != "object" || Array.isArray(a)) continue;
    const c = a.name, d = a.type ?? "REAL";
    typeof c != "string" || !Yr(c, t) || o.has(c) || !vc.includes(d) || (o.add(c), r.push({ ...a, type: d }));
  }
  return r;
}
const wo = /* @__PURE__ */ new WeakMap();
function ui(i, e) {
  var c;
  const t = e && "ports" in e ? e : i.params, n = t == null ? void 0 : t.ports, s = n && typeof n == "object" ? wo.get(n) : void 0;
  if (s && s.base === i) return s.entry;
  const o = ((c = i.code) == null ? void 0 : c.reserved) ?? [], r = (d) => Object.fromEntries(Qr(t, d, o).map((u) => [u.name, u.type])), a = { ...i, inputs: r("in"), outputs: r("out") };
  return n && typeof n == "object" && wo.set(n, { base: i, entry: a }), a;
}
function K(i, e) {
  if (!e) return;
  const t = i.get(e.type);
  return t != null && t.code ? ui(t, e.params) : t;
}
function wc(i, e) {
  const t = (n) => Qr(i, n, e).map((s) => ({ ...s, from: s.name }));
  return { in: t("in"), out: t("out") };
}
function xc(i, e) {
  const t = new Set([...i.in, ...i.out].map((s) => s.name)), n = e === "in" ? "x" : "y";
  if (!t.has(n)) return n;
  for (let s = 2; ; s++) if (!t.has(`${n}${s}`)) return `${n}${s}`;
}
function $c(i, e, t) {
  return i[e].length >= t ? i : { ...i, [e]: [...i[e], { name: xc(i, e), type: "REAL" }] };
}
function kc(i, e, t) {
  return { ...i, [e]: i[e].filter((n, s) => s !== t) };
}
function xo(i, e, t, n) {
  const s = [...i[e]], o = t + n;
  return o < 0 || o >= s.length ? i : ([s[t], s[o]] = [s[o], s[t]], { ...i, [e]: s });
}
function Sc(i, e, t, n) {
  return { ...i, [e]: i[e].map((s, o) => o === t ? { ...s, ...n } : s) };
}
function Rs(i, e) {
  const t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const s of [...i.in, ...i.out]) n.set(s.name, (n.get(s.name) ?? 0) + 1);
  for (const s of ["in", "out"])
    i[s].forEach((o, r) => {
      const a = `${s}:${r}`;
      Yr(o.name, e) ? (n.get(o.name) ?? 0) > 1 ? t.set(a, "twice") : s === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !Mc(o.type, o.default) && t.set(a, "default") : t.set(a, "name");
    });
  return t;
}
function Mc(i, e) {
  return i === "BOOL" ? typeof e == "boolean" || typeof e == "number" : i === "REAL" || i === "INT" ? typeof e == "number" || typeof e == "boolean" : i === "TEXT" ? typeof e == "string" : !0;
}
function $n(i) {
  const e = (t, n) => {
    const s = { name: t.name, type: t.type };
    return n && t.invalid && t.invalid !== "skip" && (s.invalid = t.invalid), n && t.invalid === "default" && t.default !== void 0 && t.default !== null && (s.default = t.default), s;
  };
  return { in: i.in.map((t) => e(t, !0)), out: i.out.map((t) => e(t, !1)) };
}
function Ec(i, e) {
  const t = (n) => {
    const s = {};
    for (const o of e[n]) s[o.name] = null;
    for (const o of i[n]) o.from !== void 0 && o.from in s && (s[o.from] = o.name);
    return s;
  };
  return { in: t("in"), out: t("out") };
}
function Ac(i, e) {
  const t = e.trim();
  if (i === "TEXT") return { ok: !0, value: e === "" ? null : e };
  if (!t) return { ok: !0, value: null };
  if (i === "BOOL")
    return /^(1|true|on)$/i.test(t) ? { ok: !0, value: !0 } : /^(0|false|off)$/i.test(t) ? { ok: !0, value: !1 } : { ok: !1 };
  if (i === "DATA")
    try {
      return { ok: !0, value: JSON.parse(t) };
    } catch {
      return { ok: !1 };
    }
  const n = Number(t.replace(",", "."));
  return !Number.isFinite(n) || i === "INT" && !Number.isInteger(n) ? { ok: !1 } : { ok: !0, value: n };
}
function _c(i, e) {
  return e == null ? "" : i === "TEXT" && typeof e == "string" ? e : i === "BOOL" ? e ? "1" : "0" : JSON.stringify(e);
}
function ea(i, e) {
  const t = { ...i.limits };
  if (e && typeof e == "object" && !Array.isArray(e))
    for (const [n, s] of Object.entries(e))
      n in t && typeof s == "number" && (t[n] = Math.round(Math.min(Math.max(s, i.min[n]), i.max[n])));
  return t;
}
function Jt(i, e) {
  return Object.fromEntries(Object.entries(e).filter(([t, n]) => t in i.limits && n !== i.limits[t]));
}
function $o(i, e) {
  const t = /* @__PURE__ */ new Map();
  for (const [n, s] of Object.entries(e))
    (!Number.isInteger(s) || s < i.min[n] || s > i.max[n]) && t.set(n, "range");
  return !t.has("off_ms") && e.off_ms < e.time_ms && t.set("off_ms", "below"), t;
}
function Oc(i, e, t) {
  const n = Jt(i, ea(i, e)), s = Jt(i, t);
  return Object.entries(s).some(([o, r]) => n[o] !== r);
}
function Cc(i) {
  return i.map((e) => {
    const t = /^line (\d+): (.*)$/s.exec(e);
    return t ? { line: Number(t[1]), text: t[2] } : { line: 0, text: e };
  });
}
function ko(i) {
  return [...i].length;
}
function So(i, e = []) {
  return [
    ...i.filter((t) => t.type === Mo).map((t) => t.id),
    ...e.flatMap((t) => t.blocks.filter((n) => n.type === Mo).map((n) => `${t.id}/${n.id}`))
  ];
}
const Mo = "PY";
function Eo(i) {
  return i.map((e) => {
    var n;
    const t = (n = e.params) == null ? void 0 : n.code;
    return typeof t == "string" && t.includes(`
`) ? { ...e, params: { ...e.params, code: t.split(`
`) } } : e;
  });
}
function pi(i) {
  return i.map((e) => {
    var n;
    const t = (n = e.params) == null ? void 0 : n.code;
    return Array.isArray(t) && t.every((s) => typeof s == "string") ? { ...e, params: { ...e.params, code: t.join(`
`) } } : e;
  });
}
const Tc = /^(r|u|f|b|br|rb|fr|rf)$/i;
function ta(i, e) {
  let t = "", n = 0, s = "";
  const o = (r) => r.replace(/(^|[^\w.])([A-Za-z_]\w*)/g, (a, c, d) => c + e(d));
  for (; n < i.length; ) {
    const r = i[n];
    if (r === "#") {
      const d = i.indexOf(`
`, n), u = d < 0 ? i.length : d;
      t += i.slice(n, u), n = u;
      continue;
    }
    let a = "";
    if (/[A-Za-z_]/.test(r)) {
      let d = n + 1;
      for (; d < i.length && /\w/.test(i[d]); ) d++;
      const u = i.slice(n, d);
      if ((i[d] === '"' || i[d] === "'") && Tc.test(u))
        a = u, t += u, n = d;
      else {
        t += s === "." ? u : e(u), s = "a", n = d;
        continue;
      }
    }
    const c = i[n];
    if (c === '"' || c === "'") {
      const d = i.startsWith(c.repeat(3), n), u = d ? c.repeat(3) : c;
      let h = n + u.length;
      for (; h < i.length && !i.startsWith(u, h); ) {
        if (i[h] === "\\") h++;
        else if (!d && i[h] === `
`) break;
        h++;
      }
      h = Math.min(h + u.length, i.length);
      let p = i.slice(n, h);
      /f/i.test(a) && (p = p.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (y, g) => g === void 0 ? y : `{${o(g)}}`)), t += p, s = "a", n = h;
      continue;
    }
    t += r, /\s/.test(r) || (s = r), n++;
  }
  return t;
}
function na(i) {
  const e = /* @__PURE__ */ new Set();
  return ta(i, (t) => (e.add(t), t)), e;
}
function Pc(i, e, t) {
  return !e || e === t || na(i).has(t) ? i : ta(i, (n) => n === e ? t : n);
}
const Zs = "# inputs:", fi = "# outputs:";
function Nc(i) {
  const e = (n) => n.map((s) => `${s.name} (${s.type})`).join(", ") || "–", t = `${Zs} ${e(i.in)}   outputs: ${e(i.out)}`;
  return t.length <= 88 ? [t] : [`${Zs} ${e(i.in)}`, `${fi} ${e(i.out)}`];
}
function sa(i, e, t = !1) {
  var o, r;
  const n = i.split(`
`);
  let s = 0;
  if ((o = n[0]) != null && o.startsWith(Zs)) s = (r = n[1]) != null && r.startsWith(fi) ? 2 : 1;
  else if (!t) return i;
  return [...Nc(e), ...n.slice(s)].join(`
`);
}
const Rc = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function Bc(i, e, t, n) {
  var c;
  const s = sa(i, e, !0);
  if (t === "in") return s;
  const o = e.out.find((d) => d.name === n);
  if (!o || na(i).has(n)) return s;
  const r = s.split(`
`), a = (c = r[1]) != null && c.startsWith(fi) ? 2 : 1;
  return r.splice(a, 0, `${n} = ${Rc[o.type]}`), r.join(`
`);
}
const $t = "USER:", zc = "user", Lc = "#5c6bc0";
function Ee(i) {
  return i.startsWith($t);
}
function Lt(i) {
  return $t + i;
}
function Ic(i) {
  if (i.ports) return i.ports;
  const e = new Map(i.blocks.map((n) => [n.id, n])), t = (n) => {
    const s = e.get(n), o = s != null && s.type.endsWith("_BOOL") ? "BOOL" : "REAL";
    return { id: n, label: String((s == null ? void 0 : s.params.name) ?? n), type: o };
  };
  return { inputs: i.inputs.map(t), outputs: i.outputs.map(t) };
}
function Dc(i) {
  const { inputs: e, outputs: t } = Ic(i), n = new Map(i.blocks.map((r) => [r.id, r])), s = (r) => {
    var c;
    const a = (c = n.get(r.id)) == null ? void 0 : c.params.IN;
    return a ?? ps(r.type);
  }, o = Object.fromEntries([...e, ...t].map((r) => [r.id, r.label]));
  return {
    type: Lt(i.id),
    category: zc,
    symbol: i.name || i.id,
    color: Lc,
    doc: "",
    title: i.name || i.id,
    desc: i.desc ?? "",
    port_desc: {},
    labels: o,
    inputs: Object.fromEntries(e.map((r) => [r.id, r.type])),
    outputs: Object.fromEntries(t.map((r) => [r.id, r.type])),
    params: {},
    input_defaults: Object.fromEntries(e.map((r) => [r.id, s(r)])),
    meta: {}
  };
}
function jc(i, e) {
  return [...i.filter((t) => !Ee(t.type)), ...e.map(Dc)];
}
function ia(i) {
  if (!Ee(i.type)) return i.symbol;
  const e = i.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (e.length > 1 ? e.map((n) => n[0]).join("") : e[0] ?? i.symbol).slice(0, 3).toUpperCase();
}
function Hc(i, e, t) {
  var c, d;
  const n = new Set(e.blocks.filter((u) => u.type === i.type).map((u) => u.id));
  if (!n.size) return i;
  const s = (u, h, p) => {
    const y = K(t, e.blocks.find((g) => g.id === u));
    return (p === "in" ? y == null ? void 0 : y.inputs[h] : y == null ? void 0 : y.outputs[h]) ?? "REAL";
  }, o = {}, r = {};
  for (const u of e.wires)
    n.has(u.to[0]) && !(u.to[1] in i.inputs) && (o[c = u.to[1]] ?? (o[c] = s(u.from[0], u.from[1], "out"))), n.has(u.from[0]) && !(u.from[1] in i.outputs) && (r[d = u.from[1]] ?? (r[d] = s(u.to[0], u.to[1], "in")));
  const a = [...Object.keys(o), ...Object.keys(r)];
  return a.length ? { ...i, inputs: { ...i.inputs, ...o }, outputs: { ...i.outputs, ...r }, stale: a } : i;
}
function Et(i) {
  return new Map(i.map((e) => [e.type, e]));
}
class Uc {
  constructor(e, t) {
    this.catalog = t, this.version = 0, this.pendingRefRenames = [], this.listeners = /* @__PURE__ */ new Set(), this.plan = structuredClone(e);
  }
  onChange(e) {
    return this.listeners.add(e), () => this.listeners.delete(e);
  }
  changed() {
    this.version++;
    for (const e of this.listeners) e();
  }
  block(e) {
    return this.plan.blocks.find((t) => t.id === e);
  }
  /** New unique id like ``ton3`` for the given block type. */
  newId(e, t = /* @__PURE__ */ new Set()) {
    const n = Ee(e) ? e.slice($t.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : e.toLowerCase().replace(/[^a-z0-9]/g, ""), s = /* @__PURE__ */ new Set([...this.plan.blocks.map((r) => r.id), ...t]);
    let o = 1;
    for (; s.has(`${n}${o}`); ) o++;
    return `${n}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(e, t, n, s) {
    const o = this.catalog.get(e);
    if (!o) throw new Error(`unknown block type ${e}`);
    const r = o.code ? structuredClone(o.params) : {};
    return { id: this.newId(e, s), type: e, x: t, y: n, params: r };
  }
  wiresOf(e) {
    return this.plan.wires.filter((t) => e.has(t.from[0]) || e.has(t.to[0]));
  }
  blocksIn(e) {
    return this.plan.blocks.filter((t) => {
      const n = et(t, K(this.catalog, t));
      return t.type === ie ? hi(e, n) : Jr(e, n);
    }).map((t) => t.id);
  }
  bounds(e) {
    const t = e ? this.plan.blocks.filter((a) => e.has(a.id)) : this.plan.blocks;
    if (!t.length) return { x: 0, y: 0, w: 0, h: 0 };
    let n = 1 / 0, s = 1 / 0, o = -1 / 0, r = -1 / 0;
    for (const a of t) {
      const c = et(a, K(this.catalog, a));
      n = Math.min(n, c.x), s = Math.min(s, c.y), o = Math.max(o, c.x + c.w), r = Math.max(r, c.y + c.h);
    }
    return { x: n, y: s, w: o - n, h: r - s };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const Fc = /^[A-Za-z0-9_]+$/;
function oa(i, e, t) {
  return Fc.test(t) ? t !== e && i.block(t) ? l("Block id already used") : null : l("Only letters, digits and _");
}
class Wc {
  constructor(e, t) {
    this.from = e, this.to = t, this.label = l("Rename block");
  }
  swap(e, t, n) {
    var r;
    const s = e.block(t);
    if (!s) return;
    s.id = n;
    for (const a of e.plan.wires)
      a.from[0] === t && (a.from = [n, a.from[1]]), a.to[0] === t && (a.to = [n, a.to[1]]);
    const o = (r = e.plan.sim) == null ? void 0 : r.signals;
    o && t in o && (o[n] = o[t], delete o[t]);
  }
  do(e) {
    this.swap(e, this.from, this.to);
  }
  undo(e) {
    this.swap(e, this.to, this.from);
  }
}
class as {
  constructor(e, t = []) {
    this.blocks = e, this.wires = t, this.label = l("Add blocks");
  }
  do(e) {
    e.plan.blocks.push(...structuredClone(this.blocks)), e.plan.wires.push(...structuredClone(this.wires));
  }
  undo(e) {
    const t = new Set(this.blocks.map((n) => n.id));
    e.plan.blocks = e.plan.blocks.filter((n) => !t.has(n.id)), e.plan.wires = e.plan.wires.filter((n) => !this.wires.some((s) => ft(s, n)));
  }
}
class ra {
  constructor(e) {
    this.ids = e, this.label = l("Delete blocks"), this.removed = [], this.removedWires = [];
  }
  do(e) {
    const t = new Set(this.ids);
    this.removed = [], this.removedWires = [], e.plan.blocks.forEach((n, s) => t.has(n.id) && this.removed.push({ index: s, block: n })), e.plan.wires.forEach(
      (n, s) => (t.has(n.from[0]) || t.has(n.to[0])) && this.removedWires.push({ index: s, wire: n })
    ), e.plan.blocks = e.plan.blocks.filter((n) => !t.has(n.id)), e.plan.wires = e.plan.wires.filter((n) => !t.has(n.from[0]) && !t.has(n.to[0]));
  }
  undo(e) {
    for (const { index: t, block: n } of this.removed) e.plan.blocks.splice(t, 0, n);
    for (const { index: t, wire: n } of this.removedWires) e.plan.wires.splice(t, 0, n);
  }
}
class Ao {
  constructor(e, t, n) {
    this.ids = e, this.dx = t, this.dy = n, this.label = l("Move");
  }
  shift(e, t, n) {
    const s = new Set(this.ids);
    for (const o of e.plan.blocks)
      s.has(o.id) && (o.x += t, o.y += n);
  }
  do(e) {
    this.shift(e, this.dx, this.dy);
  }
  undo(e) {
    this.shift(e, -this.dx, -this.dy);
  }
}
function ft(i, e) {
  return i.from[0] === e.from[0] && i.from[1] === e.from[1] && i.to[0] === e.to[0] && i.to[1] === e.to[1];
}
class Vc {
  constructor(e, t = 200) {
    this.model = e, this.limit = t, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(e) {
    for (const t of e.load(this.model.plan)) {
      const n = new Ga(t);
      this.steps.set(n, t), this.done.push(n);
    }
    this.store = e, this.markSaved();
  }
  run(e) {
    const t = this.store ? structuredClone(this.model.plan) : null;
    e.do(this.model), t && this.steps.set(e, { label: e.label, d: qa(t, this.model.plan), h: wr(this.model.plan), t: Date.now() }), this.done.push(e), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
  }
  undo() {
    const e = this.done.pop();
    return e ? (e.undo(this.model), this.undone.push(e), this.flush(), this.model.changed(), !0) : !1;
  }
  redo() {
    const e = this.undone.pop();
    return e ? (e.do(this.model), this.done.push(e), this.flush(), this.model.changed(), !0) : !1;
  }
  /** Write the steps that lead to the current plan to the store. */
  flush() {
    if (!this.store) return;
    let e = this.done.length;
    for (; e > 0 && this.steps.has(this.done[e - 1]); ) e--;
    const t = this.done.slice(e), n = this.savedAt ? t.indexOf(this.savedAt) + 1 : 0;
    this.store.save(
      t.map((s) => this.steps.get(s)),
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
function mi(i, e) {
  return i === e || (i === "INT" || i === "BOOL") && e === "REAL";
}
function ht(i, e, t, n) {
  const s = i.block(e), o = s && K(i.catalog, s);
  return n === "in" ? s && He(o, s.params)[t] : o == null ? void 0 : o.outputs[t];
}
function Ie(i) {
  return `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
}
function on(i) {
  return `${i[0]}.${i[1]}`;
}
function aa(i, e) {
  var t;
  return (t = i.plan.wires.find((n) => on(n.from) === e && n.x !== void 0)) == null ? void 0 : t.x;
}
function la(i, e, t) {
  return i.plan.wires.find((n) => n.to[0] === e && n.to[1] === t);
}
function Kc(i, e, t, n) {
  const s = /* @__PURE__ */ new Map();
  for (const a of i.plan.wires)
    a.delay || n && ft(a, n) || (s.get(a.from[0]) ?? s.set(a.from[0], []).get(a.from[0])).push(a.to[0]);
  const o = /* @__PURE__ */ new Set(), r = [t];
  for (; r.length; ) {
    const a = r.pop();
    if (a === e) return !0;
    o.has(a) || (o.add(a), r.push(...s.get(a) ?? []));
  }
  return !1;
}
function Bs(i, e, t, n) {
  if (e.dir === t.dir) return { ok: !1, reason: e.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [s, o] = e.dir === "out" ? [e, t] : [t, e], r = ht(i, s.id, s.name, "out"), a = ht(i, o.id, o.name, "in");
  if (!r || !a) return { ok: !1, reason: l("Unknown port") };
  const c = (y) => {
    var g, f, b;
    return !!((b = (f = i.catalog.get(((g = i.block(y.id)) == null ? void 0 : g.type) ?? "")) == null ? void 0 : f.stale) != null && b.includes(y.name));
  };
  if (c(s) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!mi(r, a)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a: r, b: a }) };
  const d = { from: [s.id, s.name], to: [o.id, o.name] }, u = la(i, o.id, o.name), h = u && !(n && ft(u, n)) ? u : void 0;
  if (h && ft(h, d)) return { ok: !1, reason: l("Already connected") };
  Kc(i, s.id, o.id, h ?? n) && (d.delay = !0);
  const p = aa(i, on(d.from));
  return p !== void 0 && (d.x = p), { ok: !0, wire: d, replaces: h };
}
class Ot {
  constructor(e, t, n = l("Change wires")) {
    this.remove = e, this.add = t, this.label = n, this.removedAt = [];
  }
  do(e) {
    this.removedAt = [], e.plan.wires.forEach((t, n) => {
      this.remove.some((s) => ft(s, t)) && this.removedAt.push({ index: n, wire: t });
    }), e.plan.wires = e.plan.wires.filter((t) => !this.remove.some((n) => ft(n, t))), e.plan.wires.push(...structuredClone(this.add));
  }
  undo(e) {
    e.plan.wires = e.plan.wires.filter((t) => !this.add.some((n) => ft(n, t)));
    for (const { index: t, wire: n } of this.removedAt) e.plan.wires.splice(t, 0, n);
  }
}
class zs {
  constructor(e, t) {
    this.net = e, this.x = t, this.label = l("Move junction"), this.prev = [];
  }
  wires(e) {
    return e.plan.wires.filter((t) => on(t.from) === this.net);
  }
  do(e) {
    const t = this.wires(e);
    this.prev = t.map((n) => n.x);
    for (const n of t)
      this.x === void 0 ? delete n.x : n.x = this.x;
  }
  undo(e) {
    this.wires(e).forEach((t, n) => {
      this.prev[n] === void 0 ? delete t.x : t.x = this.prev[n];
    });
  }
}
class kn {
  constructor(e, t, n) {
    this.key = e, this.field = t, this.value = n, this.label = l("Move wire");
  }
  wire(e) {
    return e.plan.wires.find((t) => Ie(t) === this.key);
  }
  set(e, t) {
    t === void 0 ? delete e[this.field] : e[this.field] = t;
  }
  do(e) {
    const t = this.wire(e);
    t && (this.prev = t[this.field], this.set(t, this.value));
  }
  undo(e) {
    const t = this.wire(e);
    t && this.set(t, this.prev);
  }
}
class qc {
  constructor(e, t) {
    this.id = e, this.port = t, this.label = l("Negate");
  }
  flip(e) {
    const t = e.block(this.id);
    if (!t) return;
    const n = new Set(t.neg ?? []);
    n.has(this.port) ? n.delete(this.port) : n.add(this.port), n.size ? t.neg = [...n].sort() : delete t.neg;
  }
  do(e) {
    this.flip(e);
  }
  undo(e) {
    this.flip(e);
  }
}
class Zt {
  constructor(e, t = l("Change")) {
    this.cmds = e, this.label = t;
  }
  do(e) {
    for (const t of this.cmds) t.do(e);
  }
  undo(e) {
    for (const t of [...this.cmds].reverse()) t.undo(e);
  }
}
const Gc = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function ps(i) {
  return i === "TEXT" ? "" : i === "DATA" ? {} : i === "BOOL" ? !1 : 0;
}
function Xc(i) {
  return i === "BOOL" ? "bool" : i === "TEXT" ? "text" : i === "DATA" ? "json" : "number";
}
function Jc(i, e, t) {
  var n;
  return t.kind === "entity" || i === "entity_id" ? { kind: "entity" } : (n = t.options) != null && n.length ? { kind: "choice" } : t.kind === "json" || e !== null && typeof e == "object" ? { kind: "json", type: "DATA" } : typeof e == "boolean" ? { kind: "bool", type: "BOOL" } : typeof e == "number" ? { kind: "number", type: "REAL" } : e === null ? { kind: "optional" } : { kind: "text" };
}
function _o(i, e = {}) {
  const t = Object.values(i.inputs)[0] ?? "REAL", n = Object.entries(i.params).filter(([s]) => {
    var o;
    return !Gc.has(((o = i.meta[s]) == null ? void 0 : o.kind) ?? "");
  }).map(([s, o]) => {
    const r = i.meta[s] ?? {}, a = Jc(s, o, r);
    return {
      key: s,
      ...a,
      type: a.kind === "optional" ? t : a.type,
      default: o,
      meta: r,
      desc: i.port_desc[s] ?? r.desc ?? "",
      input: !1
    };
  });
  for (const [s, o] of Object.entries(He(i, e)))
    n.push({
      key: s,
      kind: Xc(o),
      type: o,
      default: i.input_defaults[s] ?? ps(o),
      meta: i.meta[s] ?? {},
      desc: i.port_desc[s] ?? "",
      input: !0
    });
  return n;
}
function Ut(i) {
  const e = i.trim().replace(",", ".");
  if (!e || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(e)) return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
function Oo(i, e) {
  let t;
  if (i.kind === "bool") t = !!e;
  else if (i.kind === "entity" || i.kind === "text" && i.type !== "TEXT") t = String(e).trim();
  else if (i.kind === "text") t = String(e);
  else if (i.kind === "json") {
    const n = String(e).trim();
    if (!n) return { ok: !0, value: void 0 };
    const s = gc(n);
    if (!s.ok) return { ok: !1, error: l("Not valid JSON or YAML") };
    if (t = s.value, JSON.stringify(t) === JSON.stringify(i.default)) return { ok: !0, value: void 0 };
  } else if (i.kind === "choice") {
    if (t = String(e), !i.meta.options.includes(t)) return { ok: !1, error: l("Invalid choice") };
  } else {
    const n = String(e).trim();
    if (i.kind === "optional" && !n) return { ok: !0, value: void 0 };
    if (i.kind === "optional" && i.type === "BOOL") t = n === "true" || n === "1";
    else {
      if (!n && i.kind === "number") return { ok: !0, value: void 0 };
      const s = Ut(n);
      if (s === null) return { ok: !1, error: l("Not a number") };
      if (i.meta.min !== void 0 && s < i.meta.min) return { ok: !1, error: l("At least {n}", { n: i.meta.min }) };
      if (i.meta.max !== void 0 && s > i.meta.max) return { ok: !1, error: l("At most {n}", { n: i.meta.max }) };
      t = s;
    }
  }
  return { ok: !0, value: t === i.default ? void 0 : t };
}
function ct(i) {
  return i == null ? "" : typeof i == "boolean" ? i ? "1" : "0" : typeof i == "number" ? String(Number(i.toPrecision(6))) : typeof i == "string" ? i : JSON.stringify(i);
}
function Zc(i, e, t) {
  const n = i.block(e), s = n && K(i.catalog, n), o = n && He(s, n.params)[t];
  if (!n || !s || !o) return null;
  const r = Object.prototype.hasOwnProperty.call(n.params, t);
  return { value: r ? n.params[t] : s.input_defaults[t] ?? ps(o), explicit: r, type: o };
}
const Co = 16;
function ca(i, e, t) {
  if (!e || e.box || e.category === "ref" || i.type === gt || i.type === ie) return [];
  const n = [];
  return Object.entries(He(e, i.params)).forEach(([s, o], r) => {
    var y;
    if (!t.has(s)) return;
    const a = Object.prototype.hasOwnProperty.call(i.params, s), c = a ? i.params[s] : e.input_defaults[s] ?? ps(o), d = o === "TEXT" ? JSON.stringify(c) : ct(c), u = d.length > Co ? `${d.slice(0, Co - 1)}…` : d, h = (y = i.neg) != null && y.includes(s) ? -11 : -7, p = u.length * 6 + 6;
    n.push({ name: s, type: o, explicit: a, full: d, text: u, x: h - p, y: Oe + r * we + we / 2 - 7, w: p, h: 14 });
  }), n;
}
function Yc(i, e, t) {
  return Math.max(0, ...ca(i, e, t).map((n) => -n.x));
}
class On {
  constructor(e, t) {
    this.id = e, this.patch = t, this.label = l("Properties"), this.before = {};
  }
  apply(e, t) {
    const n = e.block(this.id);
    n && (t.params && (n.params = structuredClone(t.params)), t.comment !== void 0 && (t.comment ? n.comment = t.comment : delete n.comment), t.neg && (t.neg.length ? n.neg = [...t.neg] : delete n.neg), t.expose && (Object.keys(t.expose).length ? n.expose = structuredClone(t.expose) : delete n.expose), t.hand && (Object.keys(t.hand).length ? n.hand = structuredClone(t.hand) : delete n.hand), t.retain !== void 0 && (t.retain ? delete n.retain : n.retain = !1));
  }
  do(e) {
    const t = e.block(this.id);
    t && (this.before = {}, this.patch.params && (this.before.params = structuredClone(t.params)), this.patch.comment !== void 0 && (this.before.comment = t.comment ?? ""), this.patch.neg && (this.before.neg = [...t.neg ?? []]), this.patch.expose && (this.before.expose = structuredClone(t.expose ?? {})), this.patch.hand && (this.before.hand = structuredClone(t.hand ?? {})), this.patch.retain !== void 0 && (this.before.retain = t.retain !== !1), this.apply(e, this.patch));
  }
  undo(e) {
    this.apply(e, this.before);
  }
}
function Qc(i, e, t, n) {
  const s = i.block(e);
  if (!s) return null;
  const o = { ...s.params };
  n === void 0 ? delete o[t] : o[t] = n;
  const r = new On(e, { params: o });
  return r.label = l("Constant"), r;
}
function ed(i, e, t) {
  const n = i.block(e), s = n && K(i.catalog, n), o = s == null ? void 0 : s.variadic;
  if (!n || !s || !o || t < o.min || t > o.max || t === os(s, n.params)) return null;
  const r = new Set(Object.keys(He(s, { [Rt]: t }))), a = (h) => h in s.inputs && !r.has(h), c = Object.fromEntries(Object.entries(n.params).filter(([h]) => !a(h)));
  t === o.min ? delete c[Rt] : c[Rt] = t;
  const d = [], u = i.plan.wires.filter((h) => h.to[0] === e && a(h.to[1]));
  return u.length && d.push(new Ot(u, [])), d.push(new On(e, { params: c, neg: (n.neg ?? []).filter((h) => !a(h)) })), new Zt(d, t > os(s, n.params) ? l("Add input") : l("Remove input"));
}
class td {
  constructor(e) {
    this.patch = e, this.label = "Planeinstellungen", this.before = {};
  }
  do(e) {
    const t = e.plan;
    this.before = Object.fromEntries(Object.keys(this.patch).map((n) => [n, t[n]])), Object.assign(e.plan, this.patch);
  }
  undo(e) {
    Object.assign(e.plan, this.before);
  }
}
function To(i) {
  const e = {};
  return i.name.trim() || (e.name = l("Name missing")), i.mode !== "event" && i.mode !== "cycle" && (e.mode = l("Unknown mode")), (!Number.isInteger(i.cycle_ms) || i.cycle_ms < 10) && (e.cycle_ms = "Ganze Zahl ab 10 ms"), e;
}
function da(i, e) {
  if (!e || !("entity_id" in e.params)) return !1;
  if (ha(e)) return !String(i.params.service ?? "").includes(".");
  const t = i.params.entity_id;
  return typeof t != "string" || !t.trim();
}
function ha(i) {
  return !!i && i.inputs.IN === "DATA" && "service" in i.params && "entity_id" in i.params;
}
function nd(i, e) {
  return i.filter((t) => da(t, K(e, t))).length;
}
const ua = "COLOR", Ln = "RGBWW", yi = ["R", "G", "B"], sd = { R: "RO", G: "GO", B: "BO" }, id = 255, od = [207, 227, 255], rd = [255, 217, 160];
function ad(i) {
  const [e, t, n, s, o, r] = i, a = [e, t, n].map((c, d) => Math.min(255, c + s * od[d] / 255 + o * rd[d] / 255) * (r / 100));
  return In(a);
}
const ot = {
  type: ua,
  channels: yi,
  outputs: sd,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (i) => In(i),
  label: (i) => In(i)
}, ld = {
  type: Ln,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: ad,
  label: (i) => `${i[5]} %`
}, cd = { [ua]: ot, [Ln]: ld };
function mt(i) {
  return cd[i];
}
function dd(i) {
  return It(i, 255);
}
function It(i, e) {
  return typeof i != "number" || Number.isNaN(i) ? null : Math.round(Math.min(e, Math.max(0, i)));
}
function jn(i, e = ot) {
  return e.max[i] ?? 255;
}
function In(i) {
  return `#${i.map((e) => (dd(e) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function gi(i) {
  let e = i.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(e) && (e = e.replace(/./g, (t) => t + t)), /^[0-9a-f]{6}$/i.test(e) ? [0, 2, 4].map((t) => parseInt(e.slice(t, t + 2), 16)) : null;
}
function hd(i, e, t = /* @__PURE__ */ new Set(), n = ot) {
  return n.channels.map((s) => {
    if (t.has(s)) return null;
    const o = s in i.params ? i.params[s] : (e == null ? void 0 : e.input_defaults[s]) ?? n.defaults[s];
    return It(o, jn(s, n));
  });
}
function ud(i, e = ot) {
  return e.channels.map((t) => It(i(e.outputs[t]), jn(t, e)));
}
function pa(i, e) {
  return i.length === e.channels.length && i.every((t) => t !== null);
}
function fs(i, e = ot) {
  return pa(i, e) ? e.swatch(i) : null;
}
function vi(i, e = ot) {
  return pa(i, e) ? e.label(i) : null;
}
function fa(i) {
  const e = i.slice(0, 3);
  return e.length === 3 && e.every((t) => t !== null) ? In(e) : null;
}
function ma(i) {
  const e = gi(i);
  if (!e) return "#000";
  const [t, n, s] = e;
  return 0.299 * t + 0.587 * n + 0.114 * s > 150 ? "#000" : "#fff";
}
function ya(i) {
  const { h: e } = xe(i), t = ci(i), n = Math.round(pt * t.scale), s = Math.min(n, e - Oe - 12);
  return { x: Math.round(t.x - n / 2), y: Math.round(t.y - s / 2), w: n, h: s };
}
function pd(i, e = id, t = 255) {
  const n = typeof i == "string" ? i.trim() : "";
  if (!n) return It(e, t);
  const s = Ut(n);
  return s === null ? null : It(s, t);
}
function fd(i, e, t = {}, n = {}, s = ot) {
  return s.channels.map((o) => {
    const r = jn(o, s);
    if (e.has(o)) return It(t[o], r);
    const a = n[o];
    return pd(i[o], typeof a == "number" ? a : s.defaults[o], r);
  });
}
function bi(i, e, t, n, s = ot) {
  if (e.has(t)) return i;
  const o = It(n, jn(t, s));
  return o === null ? i : { ...i, [t]: String(o) };
}
function md(i, e, t, n, s = ot) {
  if (e.has(t)) return i;
  const o = Ut(n);
  return o === null ? { ...i, [t]: n } : bi(i, e, t, o, s);
}
function Po(i, e, t) {
  const n = gi(t);
  if (!n) return null;
  let s = i;
  return yi.forEach((o, r) => s = bi(s, e, o, n[r])), s;
}
const be = 8, Yt = 3.5;
function ga(i) {
  return `M0 ${Oe}V${be}a${be} ${be} 0 0 1 ${be} -${be}H${i - be}a${be} ${be} 0 0 1 ${be} ${be}V${Oe}Z`;
}
function yd(i, e, t) {
  const n = t - Rr + 2, s = (o, r, a, c) => L`
    <g class="vbtn" data-inputs=${r} transform="translate(${o} ${n})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${a ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return L`${e < i.max ? s(5, e + 1, !0, l("Add input (max. {n})", { n: i.max })) : ""}${e > i.min ? s(e < i.max ? 19 : 5, e - 1, !1, l("Remove last input")) : ""}`;
}
function va(i, e, t, n = !1, s = 0, o = 0, r = e) {
  const a = s + i.x, c = o + i.y;
  return L`<g class="swatch ${e ? "" : n ? "invalid" : "unknown"}">
    <title>${t}</title>
    <rect x=${a} y=${c} width=${i.w} height=${i.h} rx="4" style=${e ? `fill:${e}` : ""}></rect>
    ${e ? L`<text x=${a + i.w / 2} y=${c + i.h - 4} style="fill:${ma(e)}">${r ?? e}</text>` : n ? L`<path d="M${a + 4} ${c + 4}L${a + i.w - 4} ${c + i.h - 4}M${a + i.w - 4} ${c + 4}L${a + 4} ${c + i.h - 4}"></path>` : L`<text class="q" x=${a + i.w / 2} y=${c + i.h / 2 + 4}>?</text>`}
  </g>`;
}
function gd(i, e) {
  return e.type !== Ln ? l("Color {hex}", { hex: fs(i, e) ?? "" }) : l("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: fa(i) ?? "",
    cw: i[3] ?? "",
    ww: i[4] ?? "",
    bri: i[5] ?? ""
  });
}
function vd(i, e, t, n) {
  const s = new Set(n.channels.filter((c) => !t.has(c))), o = hd(i, e, s, n), r = fs(o, n), a = r ? gd(o, n) : l("Color from wired inputs (shown online)");
  return va(ya(e), r, a, !1, 0, 0, vi(o, n));
}
function bd(i, e) {
  const { w: t, h: n } = Dr(i.params, i.comment), s = i.comment ? Lr(i.comment, t) : [l("Note – double-click to edit")];
  return L`
    <g class="block note ${e ? "selected" : ""} ${i.comment ? "" : "empty-note"}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      ${e ? L`<rect class="halo" x="-4" y="-4" width=${t + 8} height=${n + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${t} height=${n} rx="4"></rect>
      <text class="note-text">${s.map((o, r) => L`<tspan x="10" y=${20 + r * 14}>${o}</tspan>`)}</text>
    </g>`;
}
function ba(i, e, t) {
  const { w: n, h: s } = t ?? Rn(i.params), o = (i.comment ?? "").split(/\r?\n/)[0].trim();
  return L`
    <g class="block frame ${e ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${i.id} data-type=${ie}
       transform="translate(${i.x} ${i.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${n} height=${s} rx="10"></rect>
      <rect class="frame-hit" width=${n} height=${s} rx="10"></rect>
      <rect class="frame-title-hit" width=${n} height=${Br} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${wa(i.id, 10, 10, !1)}
      ${e ? L`<g class="frame-grip" data-frameresize=${i.id}><title>${l("Drag: resize")}</title>
            <rect x=${n - 14} y=${s - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${n - 10} ${s - 2} L${n - 2} ${s - 10} M${n - 5} ${s - 2} L${n - 2} ${s - 5}"></path></g>` : ""}
    </g>`;
}
function wa(i, e, t, n) {
  return L`<g class="collapse-btn" data-collapse=${i} transform="translate(${e} ${t})">
    <title>${l(n ? "Expand area" : "Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${n ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function wd(i, e, t) {
  const n = e.box, { w: s, h: o } = n, r = e.symbol || l("Area"), a = (c) => {
    var p;
    const d = (c.dir === "in" ? e.inputs : e.outputs)[c.name], u = ((p = n.labels) == null ? void 0 : p[c.name]) ?? c.name, h = c.dir === "out";
    return L`
      <g class="port ${c.dir} ${d}" data-port=${c.name} data-dir=${c.dir}>
        <title>${u} (${d})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${Yt}></circle>
        <text x=${h ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${h ? "end" : "start"}>${u}</text>
      </g>`;
  };
  return L`
    <g class="block area ${t ? "selected" : ""}" data-id=${i.id} data-type=${ie} transform="translate(${i.x} ${i.y})">
      <title>${r} – ${l("collapsed area, double-click: edit")}</title>
      ${n.area ? L`<rect class="area-rest" width=${n.area.w} height=${n.area.h} rx="10"></rect>` : ""}
      ${t ? L`<rect class="halo" x="-4" y="-4" width=${s + 8} height=${o + 8} rx=${be + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${s} height=${o} rx=${be}></rect>
      <rect class="body area-body" width=${s} height=${o} rx=${be}></rect>
      <path class="header" d=${ga(s)} fill=${e.color}></path>
      <text class="symbol" x=${s / 2 + 8} y="14.5">${r}</text>
      ${wa(i.id, 2, 2, !0)}
      ${n.ports.map(a)}
    </g>`;
}
function xd(i, e, t, n) {
  const { w: s, h: o } = xe(e, i.params), r = Object.keys(e.inputs).length > 0, a = o / 2, c = 16, d = r ? s - c - 4 : 4, u = `M${d} ${a - 9} L${d + c} ${a} L${d} ${a + 9} Z`, h = r ? `M0 ${a} H${d}` : `M${d + c} ${a} H${s}`, p = `M${d} ${a - 11} V${a + 11}`, [y, g] = Object.entries(r ? e.inputs : e.outputs)[0], f = r ? 0 : s, b = String(i.params.name ?? "") || "?";
  return L`
    <g class="block ref ${t ? "selected" : ""}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      <title>${e.title} (${i.type}) – ${i.id}
${e.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${t ? L`<rect class="halo" x="-4" y="2" width=${s + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${s} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${h} style="stroke:${e.color}"></path>
      <path class="ref-line" d=${p} style="stroke:${e.color}"></path>
      <path class="body ref-body" d=${u} style="stroke:${e.color};fill:${e.color}"></path>
      <text class="ref-name" x=${r ? 0 : s} y=${a - 12} style="text-anchor:${r ? "start" : "end"}">${b}</text>
      ${n ? L`<g class="ref-jump ${n.ok ? "" : "bad"}" data-refjump="1"><text x=${r ? 0 : s} y=${a + 22} style="text-anchor:${r ? "start" : "end"}">${n.label}</text></g>` : ""}
      <g class="port ${r ? "in" : "out"} ${g}" data-port=${y} data-dir=${r ? "in" : "out"}>
        <title>${y} (${g})</title>
        <circle class="hit" cx=${f} cy=${a} r="8"></circle>
        <circle class="dot" cx=${f} cy=${a} r=${Yt}></circle>
      </g>
    </g>`;
}
function No(i, e, t, n = /* @__PURE__ */ new Set(), s) {
  var x;
  if (i.type === gt) return bd(i, t);
  if (i.type === ie) return ba(i, t);
  if ((e == null ? void 0 : e.category) === "ref") return xd(i, e, t, s);
  if ((x = e == null ? void 0 : e.box) != null && x.collapsed) return wd(i, e, t);
  const { w: o, h: r } = xe(e, i.params), a = (e == null ? void 0 : e.color) ?? "#9e9e9e", c = Object.entries(He(e, i.params)), d = Object.entries((e == null ? void 0 : e.outputs) ?? {}), u = new Set(i.neg ?? []), h = da(i, e), p = ha(e), y = h ? l(p ? "no action" : "no entity") : jr(i), g = l(p ? "No action set yet – double-click to set one" : "No entity chosen yet – double-click to pick one"), f = e ? `${e.title} (${i.type})
${e.desc}${h ? `
${g}` : ""}` : l("Unknown type {type}", { type: i.type }), b = ($) => Oe + $ * we + we / 2, m = Hr(i.comment), w = r + (y ? 26 : 13);
  return L`
    <g class="block ${t ? "selected" : ""} ${e ? "" : "unknown"} ${h ? "noentity" : ""}" data-id=${i.id} data-type=${i.type}
       transform="translate(${i.x} ${i.y})">
      <title>${f}</title>
      ${t ? L`<rect class="halo" x="-4" y="-4" width=${o + 8} height=${r + 8} rx=${be + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${o} height=${r} rx=${be}></rect>
      <rect class="body" width=${o} height=${r} rx=${be}></rect>
      <path class="header" d=${ga(o)} fill=${a}></path>
      <text class="symbol" x=${o / 2} y="14.5">${(e == null ? void 0 : e.symbol) ?? i.type}</text>
      ${e && mt(i.type) ? vd(i, e, n, mt(i.type)) : ""}
      ${e && !mt(i.type) ? (() => {
    const $ = ci(e);
    return Zr(i.type, $.x, $.y, a, $.scale);
  })() : ""}
      <text class="id" x="2" y="-5">${i.id}</text>
      ${e != null && e.variadic ? yd(e.variadic, os(e, i.params), r) : ""}
      ${y ? L`<text class="sub" x=${o / 2} y=${r + 13}>${y}</text>` : ""}
      ${m.length ? L`<text class="comment" x=${o / 2} y=${w}>${m.map(
    ($, k) => L`<tspan x=${o / 2} dy=${k ? 12 : 0}>${$}</tspan>`
  )}</text>` : ""}
      ${ca(i, e, n).map(
    ($) => L`<g class="const ${$.type} ${$.explicit ? "explicit" : ""}" data-const=${$.name}>
            <title>${l("Constant {name} = {value}", { name: Me(e, $.name), value: $.full })}${$.explicit ? "" : ` (${l("default")})`}
${$.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${$.x} y=${$.y} width=${$.w} height=${$.h} rx="4"></rect>
            <text x=${$.x + $.w - 3} y=${$.y + 10.5} text-anchor="end">${$.text}</text>
          </g>`
  )}
      ${c.map(
    ([$, k], B) => {
      var R, V;
      return L`
          <g class="port in ${k} ${(R = e == null ? void 0 : e.stale) != null && R.includes($) ? "stale" : ""}" data-port=${$} data-dir="in">
            <title>${(V = e == null ? void 0 : e.stale) != null && V.includes($) ? `${$}: ${l("no longer in the block type – remove the wire")}` : `${Me(e, $)} (${k}): ${(e == null ? void 0 : e.port_desc[$]) ?? ""}${k === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${b(B)} r="8"></circle>
            ${u.has($) ? L`<circle class="neg" cx=${-Yt - 1} cy=${b(B)} r=${Yt + 0.5}></circle>` : L`<circle class="dot" cx="0" cy=${b(B)} r=${Yt}></circle>`}
            <text x="8" y=${b(B) + 3.5}>${Me(e, $)}</text>
          </g>`;
    }
  )}
      ${d.map(
    ([$, k], B) => {
      var R, V;
      return L`
          <g class="port out ${k} ${(R = e == null ? void 0 : e.stale) != null && R.includes($) ? "stale" : ""}" data-port=${$} data-dir="out">
            <title>${(V = e == null ? void 0 : e.stale) != null && V.includes($) ? `${$}: ${l("no longer in the block type – remove the wire")}` : `${Me(e, $)} (${k}): ${(e == null ? void 0 : e.port_desc[$]) ?? ""}`}</title>
            <circle class="hit" cx=${o} cy=${b(B)} r="8"></circle>
            <circle class="dot" cx=${o} cy=${b(B)} r=${Yt}></circle>
            <text x=${o - 8} y=${b(B) + 3.5} text-anchor="end">${Me(e, $)}</text>
          </g>`;
    }
  )}
    </g>`;
}
const $d = 8;
function xa(i, e, t) {
  var n;
  return (n = Object.entries(He(i, e)).find(([, s]) => mi(t, s))) == null ? void 0 : n[0];
}
function kd(i, e, t) {
  const n = t.trim().toLowerCase(), s = (o) => !n || o.type.toLowerCase().startsWith(n) || o.symbol.toLowerCase() === n ? 0 : o.title.toLowerCase().startsWith(n) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(n) ? 2 : 3;
  return i.filter((o) => o.type !== gt && o.type !== ie && xa(o, o.params, e) !== void 0).map((o, r) => ({ e: o, r: s(o), i: r })).filter((o) => o.r < 3).sort((o, r) => o.r - r.r || o.i - r.i).slice(0, $d).map((o) => o.e);
}
function Sd(i, e, t, n, s, o) {
  const r = ue({ ...i, x: 0, y: 0 }, e).find((u) => u.dir === "in" && u.name === t), a = Math.ceil((n.x + 3 * O) / O) * O;
  let c = n.y - r.y;
  const d = (u) => !o.some((h) => a < h.x + h.w + Z && h.x < a + s.w + Z && u < h.y + h.h + 2 * Z && h.y < u + s.h + 2 * Z);
  for (let u = 0; u < 50 && !d(c); u++) c += O;
  return { x: a, y: c };
}
const Md = 250, Ed = 30;
class Ad {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(e) {
    const t = (r) => e.deltaMode === 1 ? r * Ed : e.deltaMode === 2 ? r * 400 : r, n = t(e.deltaX), s = t(e.deltaY), o = e.timeStamp - this.last > Md;
    return this.last = e.timeStamp, e.ctrlKey || e.metaKey ? { kind: "zoom", dy: s } : e.shiftKey ? { kind: "pan", dx: -(n || s), dy: 0 } : (o && (this.mouse = _d(e)), this.mouse ? { kind: "zoom", dy: s } : { kind: "pan", dx: -n, dy: -s });
  }
}
function _d(i) {
  if (i.deltaMode !== 0) return !0;
  if (i.deltaX !== 0) return !1;
  const e = i.wheelDeltaY;
  return e ? Math.abs(e) % 120 === 0 : Number.isInteger(i.deltaY) && Math.abs(i.deltaY) >= 50;
}
function Od(i) {
  const e = i.cpu_pct;
  return `${e >= 1 ? e.toFixed(1) : e >= 0.01 ? e.toFixed(3) : e > 0 ? "<0.01" : "0"} % CPU`;
}
function Cd(i) {
  return [
    "Rechenzeit dieses Plans (letzte Minute, Anteil eines CPU-Kerns)",
    `${i.runs_per_min} Auswertungen/min, ${i.ms_per_min} ms/min`,
    `Ø ${i.avg_ms} ms, max ${i.max_ms} ms je Auswertung`
  ].join(`
`);
}
const rn = (i, e) => `${i}.${e}`;
function Zn(i) {
  const e = Math.max(0, Math.ceil(i));
  if (e < 60) return `${e} s`;
  const t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60), s = String(e % 60).padStart(2, "0");
  return t ? `${t}:${String(n).padStart(2, "0")}:${s}` : `${n}:${s}`;
}
class ms {
  constructor() {
    this.values = /* @__PURE__ */ new Map(), this.blocks = /* @__PURE__ */ new Map(), this.forces = /* @__PURE__ */ new Map(), this.hands = /* @__PURE__ */ new Map(), this.timers = /* @__PURE__ */ new Map(), this.errors = /* @__PURE__ */ new Map(), this.skew = 0, this.frozenNow = null, this.status = "", this.error = null, this.deleted = !1, this.load = null, this.version = 0;
  }
  apply(e) {
    var t, n, s, o, r, a;
    e.deleted && (this.deleted = !0), typeof e.status == "string" && (this.status = e.status), e.error !== void 0 && (this.error = e.error ?? null), e.load !== void 0 && (this.load = e.load ?? null);
    for (const [c, d] of Object.entries(e.values ?? {})) this.values.set(c, d);
    for (const [c, d] of Object.entries(e.blocks ?? {})) this.blocks.set(c, d);
    for (const [c, d] of Object.entries(e.forces ?? {})) this.forces.set(c, d);
    for (const c of ((t = e.removed) == null ? void 0 : t.values) ?? []) this.values.delete(c);
    for (const c of ((n = e.removed) == null ? void 0 : n.blocks) ?? []) this.blocks.delete(c);
    for (const c of ((s = e.removed) == null ? void 0 : s.forces) ?? []) this.forces.delete(c);
    for (const [c, d] of Object.entries(e.hands ?? {})) this.hands.set(c, d);
    for (const c of ((o = e.removed) == null ? void 0 : o.hands) ?? []) this.hands.delete(c);
    for (const [c, d] of Object.entries(e.timers ?? {})) this.timers.set(c, d);
    for (const c of ((r = e.removed) == null ? void 0 : r.timers) ?? []) this.timers.delete(c);
    for (const [c, d] of Object.entries(e.errors ?? {})) this.errors.set(c, d);
    for (const c of ((a = e.removed) == null ? void 0 : a.errors) ?? []) this.errors.delete(c);
    typeof e.now == "number" && (this.skew = e.now * 1e3 - Date.now()), this.version++;
  }
  value(e, t) {
    return this.values.get(rn(e, t));
  }
  forced(e, t) {
    return this.forces.has(rn(e, t));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(e, t) {
    return this.hands.has(rn(e, t)) && !this.forced(e, t);
  }
  /** Running timer of a block: seconds left (>= 0) and PT, or undefined. */
  timer(e, t = Date.now()) {
    const n = this.timers.get(e);
    if (!n) return;
    const s = this.frozenNow ?? (t + this.skew) / 1e3;
    return { left: Math.max(0, n.due - s), pt: n.pt };
  }
  blockStatus(e) {
    const t = this.blocks.get(e);
    return t === "ok" || t === "invalid" || t === "error" ? t : void 0;
  }
}
function Qt(i, e) {
  if (i == null) return "?";
  if (typeof i == "boolean") return i ? "1" : "0";
  if (typeof i == "number") {
    if (!Number.isFinite(i) || e === "INT" || Number.isInteger(i)) return String(i);
    const t = Math.abs(i), n = t >= 100 ? 1 : t >= 1 ? 2 : 3;
    return String(Number(i.toFixed(n)));
  }
  return $a(typeof i == "string" ? `"${i}"` : JSON.stringify(i), Td);
}
const Td = 24;
function $a(i, e) {
  return i.length > e ? `${i.slice(0, e - 1)}…` : i;
}
function Fn(i) {
  return i === !0 ? "on" : i === !1 ? "off" : "";
}
function Ro(i, e) {
  const t = i.trim().toLowerCase();
  if (e === "BOOL")
    return ["1", "true", "on", "an", "ein"].includes(t) ? !0 : ["0", "false", "aus", "off"].includes(t) ? !1 : null;
  if (e === "TEXT") return i;
  if (e === "DATA")
    try {
      return JSON.parse(i);
    } catch {
      return null;
    }
  if (!t) return null;
  const n = Number(t.replace(",", "."));
  return Number.isFinite(n) ? e === "INT" ? Math.round(n) : n : null;
}
function Pd(i, e) {
  const t = typeof i == "boolean" ? Number(i) : typeof i == "number" ? i : Number(i);
  return Number.isFinite(t) ? Math.min(e - 1, Math.max(0, Math.round(t))) : 0;
}
function Nd(i, e, t = []) {
  const n = `${e}/`, s = new ms(), o = (a, c) => {
    for (const [d, u] of a) d.startsWith(n) && c.set(d.slice(n.length), u);
  };
  o(i.values, s.values), o(i.blocks, s.blocks), o(i.forces, s.forces), o(i.hands, s.hands), o(i.timers, s.timers), o(i.errors, s.errors);
  const r = ["error", "invalid", "ok"];
  for (const a of t) {
    for (const u of a.outputs)
      for (const h of [s.values, s.forces, s.hands]) {
        const p = h.get(rn(`${a.id}/${u}`, "OUT"));
        p !== void 0 && !h.has(rn(a.id, u)) && h.set(rn(a.id, u), p);
      }
    let c;
    for (const [u, h] of s.blocks)
      !u.startsWith(`${a.id}/`) || !r.includes(h) || (!c || r.indexOf(h) < r.indexOf(c)) && (c = h);
    c && !s.blocks.has(a.id) && s.blocks.set(a.id, c);
    const d = [...s.errors].find(([u]) => u.startsWith(`${a.id}/`));
    d && !s.errors.has(a.id) && s.errors.set(a.id, d[1]);
  }
  return s.skew = i.skew, s.frozenNow = i.frozenNow, s.status = i.status, s.error = i.error, s.load = i.load, s.version = i.version, s;
}
const Rd = {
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
  flask: "M9 3h6M10 3v6L4.5 19a1.3 1.3 0 0 0 1.1 2h12.8a1.3 1.3 0 0 0 1.1-2L14 9V3M7 15h10",
  history: "M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5M12 7v5l3 2"
};
function Q(i, e = 18) {
  return L`<svg class="icon" width=${e} height=${e} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${Rd[i] ?? ""}></path></svg>`;
}
const Bo = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], ka = [5, 20, 60, 180], Bd = 20;
function zd(i) {
  const e = Number(i);
  return ka.includes(e) ? e : Bd;
}
function Ld(i, e) {
  let t = 0, n = i.length - 1, s = -1;
  for (; t <= n; ) {
    const o = t + n >> 1;
    i[o][0] <= e ? (s = o, t = o + 1) : n = o - 1;
  }
  return s;
}
function Id(i, e) {
  if (!i) return;
  const t = Ld(i, e);
  return t < 0 ? void 0 : i[t][1];
}
function zo(i, e) {
  const t = new ms();
  for (const [n, s] of Object.entries(i.series)) {
    const o = Id(s, e);
    o !== void 0 && t.values.set(n, o);
  }
  for (const [n, s] of Object.entries(i.status)) t.blocks.set(n, s);
  return t.status = i.error && i.error_t !== null && e >= i.error_t ? "error" : "running", t.error = t.status === "error" ? i.error : null, t.version = Math.round(e), t;
}
function Sa(i) {
  return !!(i != null && i.length) && i.every(([, e]) => e === null || typeof e == "number" || typeof e == "boolean");
}
function Dd(i) {
  return !!(i != null && i.some(([, e]) => typeof e == "boolean")) && i.every(([, e]) => e === null || typeof e == "boolean");
}
const wi = /^(IN_|REF_IN|FORECAST)/, jd = /^(OUT_|NET_)/, Hd = 6;
function Ud(i, e) {
  const t = [];
  for (const n of i.blocks)
    if (wi.test(n.type))
      for (const s of Object.keys(e.series)) s.startsWith(`${n.id}.`) && t.push(s);
  for (const n of i.blocks) jd.test(n.type) && t.push(`${n.id}.IN`);
  return t.filter((n) => Sa(e.series[n])).slice(0, Hd);
}
function Fd(i, e, t, n) {
  if (n === "in") {
    const s = i.wires.find((o) => o.to[0] === e && o.to[1] === t);
    if (s) return `${s.from[0]}.${s.from[1]}`;
  }
  return `${e}.${t}`;
}
function Wd(i, e) {
  return i.includes(e) ? i.filter((t) => t !== e) : [...i, e];
}
function Vd(i, e) {
  const t = /* @__PURE__ */ new Set([i.t0, i.t1]);
  for (const o of e) for (const [r] of i.series[o] ?? []) r >= i.t0 && r <= i.t1 && t.add(r);
  const n = [...t].sort((o, r) => o - r), s = e.map((o) => {
    const r = i.series[o] ?? [], a = [];
    let c = -1;
    for (const d of n) {
      for (; c + 1 < r.length && r[c + 1][0] <= d; ) c++;
      const u = c < 0 ? null : r[c][1];
      a.push(typeof u == "boolean" ? Number(u) : typeof u == "number" && Number.isFinite(u) ? u : null);
    }
    return a;
  });
  return { x: n, ys: s, bool: e.map((o) => Dd(i.series[o])) };
}
function Kd(i, e, t) {
  const n = (r) => new Date(r * 1e3), s = new Intl.DateTimeFormat(t, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(t, { day: "numeric", month: "numeric" });
  return e > 2 * 86400 ? i.map((r) => o.format(n(r))) : i.map((r, a) => {
    const c = n(r), d = c.getHours() === 0 && c.getMinutes() === 0;
    return a === 0 || d ? `${s.format(c)}
${o.format(c)}` : s.format(c);
  });
}
function qd(i, e) {
  var t, n;
  return ((t = i.write_counts) == null ? void 0 : t[e]) ?? ((n = i.writes[e]) == null ? void 0 : n.length) ?? 0;
}
const Gd = ["constant", "step", "ramp", "sine", "pulse"], Xd = ["constant", "step", "pulse"], Ma = 86400, an = 31 * Ma, Ls = 1e-6, Dt = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: Ma, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, xi = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function Jd(i) {
  return xi.has(i) ? "" : i === "phase" ? "°" : "s";
}
function Ea(i) {
  return {
    constant: l("Constant"),
    step: l("Step"),
    ramp: l("Ramp"),
    sine: l("Sine"),
    pulse: l("Pulse")
  }[i] ?? i;
}
function Zd(i) {
  return {
    value: l("Value"),
    from: l("From"),
    to: l("To"),
    at: l("At"),
    start: l("Starts at"),
    duration: l("Duration"),
    offset: l("Offset"),
    amplitude: l("Amplitude"),
    period: l("Period"),
    phase: l("Phase"),
    low: l("Low"),
    high: l("High"),
    width: l("Width")
  }[i] ?? i;
}
function ys(i) {
  return i === "BOOL" ? Xd : i === "REAL" || i === "INT" ? Gd : [];
}
function Yd(i, e, t) {
  const n = { kind: i };
  for (const [s, o] of Object.entries(Dt[i])) {
    const r = t == null ? void 0 : t[s];
    r !== void 0 && typeof r != "string" ? n[s] = r : n[s] = e === "BOOL" && xi.has(s) ? o !== 0 : o;
  }
  return n;
}
function Qd(i, e) {
  var n;
  const t = [];
  for (const s of i.blocks) {
    if (!wi.test(s.type)) continue;
    const o = (n = e.get(s.type)) == null ? void 0 : n.outputs.OUT;
    if (!o || !ys(o).length) continue;
    const r = s.params.entity_id ?? s.params.name ?? "";
    t.push({ id: s.id, type: o, source: typeof r == "string" ? r : "" });
  }
  return t;
}
function Ys(i) {
  var e;
  return ((e = i.sim) == null ? void 0 : e.signals) ?? {};
}
const $i = (i, e) => {
  var n;
  const t = i[e] ?? ((n = Dt[i.kind]) == null ? void 0 : n[e]) ?? 0;
  return typeof t == "boolean" ? t ? 1 : 0 : Number(t);
};
function eh(i, e, t = "REAL") {
  const n = (o) => $i(i, o);
  let s;
  switch (i.kind) {
    case "step":
      s = e >= n("at") - Ls ? n("to") : n("from");
      break;
    case "ramp": {
      const o = n("start"), r = n("duration");
      r <= 0 ? s = e >= o - Ls ? n("to") : n("from") : e <= o ? s = n("from") : e >= o + r ? s = n("to") : s = n("from") + (n("to") - n("from")) * (e - o) / r;
      break;
    }
    case "sine":
      s = n("offset") + n("amplitude") * Math.sin(2 * Math.PI * e / n("period") + n("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = n("period");
      s = ((e + Ls) % o + o) % o < n("width") ? n("high") : n("low");
      break;
    }
    default:
      s = n("value");
  }
  return t === "BOOL" ? s >= 0.5 : t === "INT" ? Math.round(s) : Math.round(s * 1e6) / 1e6;
}
function th(i, e, t, n = 120) {
  const s = [];
  for (let o = 0; o <= n; o++) {
    const r = t * o / n, a = eh(i, r, e);
    s.push([r, typeof a == "boolean" ? Number(a) : a]);
  }
  return s;
}
function Is(i) {
  const e = (n) => $i(i, n);
  let t = 3600;
  return i.kind === "sine" || i.kind === "pulse" ? t = 2 * e("period") : i.kind === "step" ? t = 2 * Math.max(e("at"), 1) : i.kind === "ramp" && (t = e("start") + e("duration") * 1.5 + 1), Math.min(an, Math.max(60, t || 3600));
}
function nh(i, e, t) {
  if (!i.length) return "";
  const n = i.map((h) => h[0]), s = i.map((h) => h[1]), o = Math.min(...n), r = Math.max(...n) - o || 1, a = Math.min(...s), c = Math.max(...s), d = 2, u = (h) => c === a ? t / 2 : d + (c - h) / (c - a) * (t - 2 * d);
  return i.map((h, p) => `${p ? "L" : "M"}${((h[0] - o) / r * e).toFixed(1)},${u(h[1]).toFixed(1)}`).join("");
}
function Aa(i, e, t) {
  const n = { kind: i }, s = {};
  for (const o of Object.keys(Dt[i])) {
    const r = t[o];
    if (typeof r == "boolean") {
      n[o] = e === "BOOL" ? r : Number(r);
      continue;
    }
    const a = Ut(r ?? "");
    a === null ? s[o] = l("A number is needed") : n[o] = a;
  }
  return { spec: n, errors: { ...sh(n, e), ...s } };
}
function sh(i, e) {
  const t = {};
  ys(e).includes(i.kind) || (t.kind = l("Not available for this input"));
  const n = (s) => $i(i, s);
  (i.kind === "sine" || i.kind === "pulse") && (n("period") >= 2 && n("period") <= an || (t.period = l("Between 2 s and 31 days"))), i.kind === "pulse" && !(n("width") >= 0 && n("width") <= n("period")) && (t.width = l("Between 0 and the period")), i.kind === "ramp" && !(n("duration") >= 0 && n("duration") <= an) && (t.duration = l("Between 0 and 31 days"));
  for (const s of ["at", "start"])
    s in Dt[i.kind] && !(Math.abs(n(s)) <= an) && (t[s] = l("At most 31 days"));
  return t;
}
function _a(i) {
  const e = {};
  for (const t of Object.keys(Dt[i.kind])) {
    const n = i[t] ?? Dt[i.kind][t];
    e[t] = typeof n == "boolean" ? n : String(n);
  }
  return e;
}
function ih(i) {
  const e = (t) => {
    var n;
    return String(i[t] ?? ((n = Dt[i.kind]) == null ? void 0 : n[t]) ?? "");
  };
  switch (i.kind) {
    case "step":
      return l("Step {from} → {to} at {at} s", { from: e("from"), to: e("to"), at: e("at") });
    case "ramp":
      return l("Ramp {from} → {to} in {duration} s", { from: e("from"), to: e("to"), duration: e("duration") });
    case "sine":
      return l("Sine {offset} ± {amplitude}, period {period} s", { offset: e("offset"), amplitude: e("amplitude"), period: e("period") });
    case "pulse":
      return l("Pulse {low}/{high}, period {period} s", { low: e("low"), high: e("high"), period: e("period") });
    default:
      return l("Constant {value}", { value: e("value") });
  }
}
function oh(i, e) {
  const t = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(e)]))
    JSON.stringify(i[n] ?? null) !== JSON.stringify(e[n] ?? null) && (t[n] = e[n] ?? null);
  return t;
}
class rh {
  constructor(e) {
    this.signals = e, this.label = l("Test signals");
  }
  do(e) {
    this.before = e.plan.sim === void 0 ? void 0 : structuredClone(e.plan.sim);
    const t = { ...e.plan.sim ?? {} };
    delete t.signals;
    const n = Object.keys(this.signals).length ? { ...t, signals: structuredClone(this.signals) } : t;
    Object.keys(n).length ? e.plan.sim = n : delete e.plan.sim;
  }
  undo(e) {
    this.before === void 0 ? delete e.plan.sim : e.plan.sim = structuredClone(this.before);
  }
}
function Lo(i) {
  return i.startsWith("signal:") ? l("test signal ({kind})", { kind: Ea(i.slice(7)) }) : i.startsWith("ref:") ? l("replayed from plan {id}", { id: i.slice(4) }) : i === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : i === "forecast_frozen" ? l("forecast fetched at the start, not refreshed during the simulation") : i;
}
function Ds(i) {
  const e = new Date(i * 1e3), t = (n) => String(n).padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}T${t(e.getHours())}:${t(e.getMinutes())}`;
}
function ah(i) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(i)) return null;
  const e = new Date(i).getTime();
  return Number.isFinite(e) ? Math.floor(e / 1e3) : null;
}
function lh(i, e) {
  return i === null ? l("Choose a date and time") : i >= e ? l("The start must be in the past") : i < e - an ? l("The start can be at most 31 days back") : "";
}
function ch(i, e) {
  const t = {};
  for (const n of i) {
    const s = e[n.id];
    t[n.id] = s && ys(n.type).includes(s.kind) ? { kind: s.kind, raw: _a(s) } : { kind: "", raw: {} };
  }
  return t;
}
function dh(i, e, t) {
  if (!e) return { kind: "", raw: {} };
  const n = { kind: e };
  for (const [s, o] of Object.entries(i.raw)) {
    if (!xi.has(s)) continue;
    const r = typeof o == "boolean" ? o : Ut(o);
    r !== null && (n[s] = r);
  }
  return { kind: e, raw: _a(Yd(e, t, n)) };
}
function Io(i, e) {
  const t = {}, n = {};
  for (const s of i) {
    const o = e[s.id];
    if (!(o != null && o.kind)) continue;
    const r = Aa(o.kind, s.type, o.raw);
    t[s.id] = r.spec, Object.keys(r.errors).length && (n[s.id] = r.errors);
  }
  return { signals: t, errors: n };
}
const hh = [1, 10, 60, 600], uh = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function ph(i) {
  return i.target === null || i.target <= i.now ? "" : `+${Bt(i.target - i.now)}`;
}
function fh(i) {
  return !i.done && (i.target ?? i.now) < i.t1;
}
function ki(i) {
  return l("Block {block} failed at {time}: {text}", { block: i.block, time: ei(i.t), text: i.text });
}
function mh(i) {
  var n;
  const e = (n = i.block_errors) == null ? void 0 : n[0];
  if (!e) return null;
  const t = i.block_error_count ?? i.block_errors.length;
  return `${l("Block errors in the backtest: {n}", { n: t })}. ${ki(e)}`;
}
function yh(i) {
  const e = i.block_errors ?? 0;
  return !e || !i.last_block_error ? null : { label: l("Block errors: {n}", { n: e }), title: ki(i.last_block_error) };
}
const gh = 6e4;
function vh(i, e) {
  return !!i && i.session !== "" && i.ended === null && e;
}
function bh(i) {
  const e = Object.entries(i.writes).map(([t, n]) => `${t}: ${n}`);
  return e.length || e.push(l("Values the outputs would have written (nothing is written)")), i.write_back && e.push(l("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: i.fed_back ?? 0 })), i.write_back && i.write_back_from != null && i.now < i.write_back_from && e.push(l("Until the end of the recorded history the inputs play the history")), e.join(`
`);
}
function Qs(i) {
  return !!i && wi.test(i);
}
function wh(i, e, t, n) {
  return Qs(i) && t === "OUT" && n !== null ? { action: "set_input", block_id: e, value: n } : n === null ? { action: "release", block_id: e, port: t } : { action: "force", block_id: e, port: t, value: n };
}
class xh {
  constructor() {
    this.live = new ms(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null, this.historyEnd = null;
  }
  apply(e) {
    e.session && (this.session = e.session), e.history_end !== void 0 && (this.historyEnd = e.history_end), e.missing && (this.missing = e.missing), e.assumed && (this.assumed = e.assumed), e.ended && (this.ended = e.ended), e.sim && this.setInfo(e.sim), this.live.apply(e);
  }
  /** Result of a control or set request (the next event confirms it). */
  setInfo(e) {
    this.info = { ...e }, this.live.frozenNow = e.now;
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
    return this.info ? `+${Bt(this.info.now - this.info.t0)}` : "";
  }
  /** Inputs without a start value that still have none (an input set by hand drops out). */
  stillMissing() {
    return this.missing.filter((e) => this.live.value(e, "OUT") == null);
  }
  /** The simulated time is past the recorded history: the inputs hold their last value. */
  get pastHistory() {
    return this.historyEnd !== null && !!this.info && this.info.now >= this.historyEnd;
  }
  /** Total values the outputs would have written. */
  writes() {
    var e;
    return Object.values(((e = this.info) == null ? void 0 : e.writes) ?? {}).reduce((t, n) => t + n, 0);
  }
}
function Bt(i) {
  const e = Math.max(0, Math.floor(i)), t = Math.floor(e / 86400), n = e % 86400;
  if (!t) return Zn(n);
  const s = Math.floor(n / 3600), o = String(Math.floor(n % 3600 / 60)).padStart(2, "0"), r = String(n % 60).padStart(2, "0");
  return `${t} d ${s}:${o}:${r}`;
}
function ei(i) {
  const e = new Date(i * 1e3), t = (n) => String(n).padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())} ${t(e.getHours())}:${t(e.getMinutes())}:${t(e.getSeconds())}`;
}
function $h(i) {
  try {
    const e = JSON.parse(i ?? "");
    if (e && (e.from === "now" || e.from === "history"))
      return {
        from: e.from,
        at: typeof e.at == "string" ? e.at : "",
        states: e.states === "live" ? "live" : "fresh",
        scenario: typeof e.scenario == "string" ? e.scenario : ""
      };
  } catch {
  }
  return { from: "now", at: "", states: "fresh", scenario: "" };
}
function kh(i, e) {
  return i.from === "now" && i.states === "live" && e ? "live" : "fresh";
}
function Sh(i, e) {
  if (i.from === "now") return { start: "now" };
  const t = ah(i.at), n = lh(t, e);
  return n ? { error: n } : { start: { at: t } };
}
var Mh = Object.defineProperty, Re = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && Mh(e, t, s), s;
};
const ti = "application/x-yaac-block", ni = "application/x-yaac-snippet", Oi = class Oi extends _e {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.constEdit = null, this.timerTick = 0, this.onPointerDown = (e) => {
      var o, r, a, c;
      if (!this.editor || this.pointerId !== null || (this.autoFit = !1, e.button !== 0 && e.button !== 1)) return;
      e.preventDefault(), this.focus(), this.pointerId = e.pointerId, e.currentTarget.setPointerCapture(e.pointerId);
      let t = this.targetOf(e);
      if (t.kind === "collapse" && e.button === 0 && !this.live) {
        this.pointerId = null, this.editor.toggleCollapse(t.id);
        return;
      }
      if (t.kind === "refjump" && e.button === 0) {
        this.pointerId = null, this.dispatchEvent(new CustomEvent("yaac-ref-jump", { detail: { id: t.id }, bubbles: !0, composed: !0 }));
        return;
      }
      if (this.live) {
        if (this.forceEdit = null, this.pick && t.kind === "port" && e.button === 0 && !this.spaceDown) {
          this.pointerId = null;
          const d = { id: t.id, port: t.port, dir: t.dir };
          this.dispatchEvent(new CustomEvent("yaac-port-pick", { detail: d, bubbles: !0, composed: !0 }));
          return;
        }
        if (this.readonly && (t.kind === "port" || t.kind === "const") && (t = { kind: "canvas" }), t.kind === "port" && t.dir === "out" && e.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.openForce(t.id, t.port);
          return;
        }
        if (this.constEdit && this.commitConst(), t.kind === "const" && e.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.startConstEdit(t.id, t.port);
          return;
        }
        if (t.kind === "block" && e.button === 0) {
          const d = `b:${t.id}`, u = performance.now();
          if (((o = this.lastPortClick) == null ? void 0 : o.key) === d && u - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, Ee(((r = this.editor.model.block(t.id)) == null ? void 0 : r.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: t.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(t.id);
            return;
          }
          if (this.lastPortClick = { key: d, t: u }, this.editor.viewSelect(t.id, e.shiftKey || e.ctrlKey || e.metaKey), this.sim && !this.readonly && Qs((a = this.editor.model.block(t.id)) == null ? void 0 : a.type)) {
            this.pointerId = null, this.openForce(t.id, "OUT");
            return;
          }
        } else t.kind === "canvas" && e.button === 0 && this.editor.viewSelect(null);
        this.classList.add("panning"), this.editor.pointerDown({ kind: "canvas" }, this.local(e), { shift: !1, ctrl: !1, alt: !1, pan: !0 });
        return;
      }
      this.constEdit && this.commitConst();
      const n = t.kind === "port" && t.dir === "in" ? `p:${t.id}.${t.port}` : t.kind === "junction" || t.kind === "busgrip" ? `j:${t.net}` : t.kind === "lanegrip" ? `l:${t.key}` : t.kind === "sidegrip" ? `s:${t.side}:${t.key}` : t.kind === "block" ? `b:${t.id}` : t.kind === "wire" ? `w:${t.key}` : null;
      if (n && e.button === 0) {
        const d = n, u = performance.now();
        if (((c = this.lastPortClick) == null ? void 0 : c.key) === d && u - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, t.kind === "port" ? this.editor.toggleNegation(t.id, t.port) : t.kind === "junction" || t.kind === "busgrip" ? this.editor.resetBus(t.net) : t.kind === "lanegrip" ? this.editor.resetLane(t.key) : t.kind === "sidegrip" ? this.editor.resetSide(t.key, t.side) : t.kind === "block" ? this.requestEdit(t.id) : t.kind === "wire" && this.editor.deleteWire(t.key);
          return;
        }
        this.lastPortClick = { key: d, t: u };
      }
      if (t.kind === "inputs" && e.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.editor.pointerDown(t, this.local(e));
        return;
      }
      if (t.kind === "const" && e.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.editor.pointerDown(t, this.local(e)), this.startConstEdit(t.id, t.port);
        return;
      }
      const s = e.button === 1 || this.spaceDown;
      this.classList.toggle("panning", s), this.editor.pointerDown(t, this.local(e), { shift: e.shiftKey, ctrl: e.ctrlKey || e.metaKey, alt: e.altKey, pan: s });
    }, this.onPointerMove = (e) => {
      var t;
      e.pointerId === this.pointerId && ((t = this.editor) == null || t.pointerMove(this.local(e), { alt: e.altKey }));
    }, this.onPointerUp = (e) => {
      var t;
      e.pointerId === this.pointerId && (this.pointerId = null, this.classList.remove("panning"), (t = this.editor) == null || t.pointerUp());
    }, this.onWheel = (e) => {
      if (!this.editor) return;
      this.autoFit = !1, e.preventDefault();
      const t = this.wheelRouter.route(e);
      t.kind === "zoom" ? this.editor.wheel(this.local(e), t.dy) : this.editor.panBy(t.dx, t.dy);
    }, this.wheelRouter = new Ad(), this.onDragOver = (e) => {
      var t, n;
      this.live || ((t = e.dataTransfer) != null && t.types.includes(ti) || (n = e.dataTransfer) != null && n.types.includes(ni)) && (e.preventDefault(), e.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (e) => {
      var s, o;
      const t = (s = e.dataTransfer) == null ? void 0 : s.getData(ni);
      if (t && this.editor && !this.live) {
        e.preventDefault();
        try {
          const r = JSON.parse(t), a = this.editor.insertSnippet(r, this.local(e));
          this.dispatchEvent(new CustomEvent("yaac-snippet-inserted", { detail: { name: r.name, ids: a }, bubbles: !0, composed: !0 }));
        } catch {
        }
        this.focus();
        return;
      }
      const n = (o = e.dataTransfer) == null ? void 0 : o.getData(ti);
      !n || !this.editor || this.live || (e.preventDefault(), this.editor.addBlock(n, this.local(e)), this.focus());
    }, this.onKeyDown = (e) => {
      var r, a;
      const t = this.editor;
      if (!t || e.composedPath()[0] instanceof HTMLInputElement) return;
      this.autoFit = !1;
      const n = e.ctrlKey || e.metaKey, s = e.key.toLowerCase();
      let o = !0;
      if (!(this.live && e.key !== " " && s !== "f" && e.key !== "Escape")) {
        if (this.live && e.key === "Escape" && (this.forceEdit = null), e.key === " ")
          this.spaceDown = !0, this.classList.add("space");
        else if (e.key === "Delete" || e.key === "Backspace") t.deleteSelection();
        else if (e.key === "Escape")
          t.cancelGesture(), t.selection.clear(), t.wireSelection.clear(), this.requestUpdate();
        else if (n && s === "z" && !e.shiftKey) t.undo();
        else if (n && (s === "y" || s === "z" && e.shiftKey)) t.redo();
        else if (n && s === "a") t.selectAll();
        else if (n && (s === "c" || s === "x")) {
          const c = s === "c" ? t.copySelection() : t.cutSelection();
          c && ((r = navigator.clipboard) == null || r.writeText(JSON.stringify(c)).catch(() => {
          })), this.memo = c ? JSON.stringify(c) : this.memo;
        } else if (n && s === "v") {
          const c = this.memo;
          (((a = navigator.clipboard) == null ? void 0 : a.readText()) ?? Promise.reject()).then((d) => t.paste(d) || (c ? t.paste(c) : !1)).catch(() => c && t.paste(c));
        } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !n && !t.selection.size && t.busHandle())
          t.shiftBus((e.key === "ArrowLeft" ? -1 : 1) * Z * (e.shiftKey ? 5 : 1));
        else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && !n && !t.selection.size && t.laneHandle())
          t.shiftLane((e.key === "ArrowUp" ? -1 : 1) * Z * (e.shiftKey ? 5 : 1));
        else if (e.key.startsWith("Arrow") && !n) {
          const c = e.shiftKey ? 5 : 1, d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
          t.nudge(d[0] * c, d[1] * c);
        } else s === "f" && !n ? this.fit() : s === "a" && !n && !this.live ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : e.key === "Enter" && e.shiftKey && t.singleBlock ? t.openQuickAdd(t.singleBlock) : e.key === "Enter" && t.singleBlock ? this.requestEdit(t.singleBlock) : o = !1;
        o && e.preventDefault();
      }
    }, this.memo = null, this.onKeyUp = (e) => {
      e.key === " " && (this.spaceDown = !1, this.classList.remove("space"));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.tabIndex = 0, this.addEventListener("keydown", this.onKeyDown), this.addEventListener("keyup", this.onKeyUp), this.resizer.observe(this);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this.unsub) == null || e.call(this), this.setTicking(!1), this.removeEventListener("keydown", this.onKeyDown), this.removeEventListener("keyup", this.onKeyUp), this.resizer.disconnect();
  }
  setTicking(e) {
    e && this.tickHandle === void 0 && (this.tickHandle = window.setInterval(() => this.timerTick++, 1e3)), !e && this.tickHandle !== void 0 && (window.clearInterval(this.tickHandle), this.tickHandle = void 0);
  }
  willUpdate(e) {
    var t, n, s;
    this.setTicking(!!this.live && this.live.timers.size > 0), e.has("live") && (this.classList.toggle("online", !!this.live), this.constEdit = null, this.live || (this.forceEdit = null), (t = this.editor) == null || t.cancelGesture()), e.has("editor") && ((n = this.unsub) == null || n.call(this), this.unsub = (s = this.editor) == null ? void 0 : s.onChange(() => this.schedule()));
  }
  /** Coalesce editor changes into one render per animation frame. */
  schedule() {
    this.frame || (this.frame = requestAnimationFrame(() => {
      this.frame = 0, this.requestUpdate();
    }));
  }
  local(e) {
    const t = this.getBoundingClientRect();
    return { x: e.clientX - t.left, y: e.clientY - t.top };
  }
  targetOf(e) {
    let t = null, n = null, s = null, o = !1;
    for (const r of e.composedPath()) {
      if (r instanceof SVGGElement && r.dataset.inputs && (s = Number(r.dataset.inputs)), r instanceof SVGGElement && r.dataset.const && (n = r.dataset.const), r instanceof SVGGElement && r.dataset.refjump && (o = !0), r instanceof SVGGElement && r.dataset.port && (t = { port: r.dataset.port, dir: r.dataset.dir }), r instanceof SVGGElement && r.dataset.wire) return { kind: "wire", key: r.dataset.wire };
      if (r instanceof SVGGElement && r.dataset.junction) return { kind: "junction", net: r.dataset.junction };
      if (r instanceof SVGGElement && r.dataset.busgrip) return { kind: "busgrip", net: r.dataset.busgrip };
      if (r instanceof SVGGElement && r.dataset.lanegrip) return { kind: "lanegrip", key: r.dataset.lanegrip };
      if (r instanceof SVGGElement && r.dataset.sidegrip)
        return { kind: "sidegrip", key: r.dataset.sidegrip, side: r.dataset.side === "a" ? "a" : "b" };
      if (r instanceof SVGGElement && r.dataset.frameresize) return { kind: "frameresize", id: r.dataset.frameresize };
      if (r instanceof SVGGElement && r.dataset.collapse) return { kind: "collapse", id: r.dataset.collapse };
      if (r instanceof SVGGElement && r.dataset.id)
        return n ? { kind: "const", id: r.dataset.id, port: n } : o ? { kind: "refjump", id: r.dataset.id } : s !== null ? { kind: "inputs", id: r.dataset.id, n: s } : t ? { kind: "port", id: r.dataset.id, ...t } : { kind: "block", id: r.dataset.id };
      if (r === this) break;
    }
    return { kind: "canvas" };
  }
  /** Online: ask the panel to send a changed block to the running plan. */
  requestTune(e) {
    this.live && this.dispatchEvent(new CustomEvent("yaac-tune", { detail: { id: e }, bubbles: !0, composed: !0 }));
  }
  /** Drag grip on the vertical segment of the selected wire (drag sideways moves it, double-click = automatic). */
  renderBusGrip() {
    const e = this.editor, t = e.laneHandle();
    if (t) {
      const o = Math.max(14, Math.min(36, t.len - 8)), r = e.sideHandles().map((a) => {
        const c = Math.max(10, Math.min(36, a.len - 8));
        return L`<g class="bus-grip" data-sidegrip=${a.key} data-side=${a.side} transform="translate(${a.x} ${a.y})">
        <title>${l("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-c / 2 - 4} width="18" height=${c + 8}></rect>
        <rect class="pill" x="-4.5" y=${-c / 2} width="9" height=${c} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return L`${r}<g class="bus-grip lane" data-lanegrip=${t.key} transform="translate(${t.x} ${t.y})">
      <title>${l("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-o / 2 - 4} y="-9" width=${o + 8} height="18"></rect>
      <rect class="pill" x=${-o / 2} y="-4.5" width=${o} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const n = e.busHandle();
    if (!n) return "";
    const s = Math.max(14, Math.min(36, n.len - 8));
    return L`<g class="bus-grip" data-busgrip=${n.net} transform="translate(${n.x} ${n.y})">
      <title>${l("Drag sideways to move the vertical segment (arrow keys ←/→, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x="-9" y=${-s / 2 - 4} width="18" height=${s + 8}></rect>
      <rect class="pill" x="-4.5" y=${-s / 2} width="9" height=${s} rx="4.5"></rect>
      <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
  }
  /** Ask the panel to open the parameter dialog of a block. */
  requestEdit(e) {
    this.dispatchEvent(new CustomEvent("yaac-edit-block", { detail: { id: e }, bubbles: !0, composed: !0 }));
  }
  /** BOOL constants toggle on click, numeric ones open an inline input over the label. */
  startConstEdit(e, t) {
    const n = this.editor, s = Zc(n.model, e, t);
    if (s) {
      if (s.type === "BOOL") {
        n.setConstant(e, t, !s.value) && this.requestTune(e);
        return;
      }
      if (s.type === "TEXT" || s.type === "DATA") return this.requestEdit(e);
      this.constEdit = { id: e, port: t, text: ct(s.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const e = this.constEdit;
    if (!e || !this.editor) return !0;
    const t = e.text.trim(), n = Ut(t);
    return t && n === null ? (this.constEdit = { ...e, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(e.id, e.port, t ? n : void 0) && this.requestTune(e.id), this.focus(), !0);
  }
  renderConstEdit() {
    var u;
    const e = this.constEdit, t = this.editor, n = e && (t == null ? void 0 : t.model.block(e.id)), s = n && ue(n, K(t.model.catalog, n)).find((h) => h.dir === "in" && h.name === e.port);
    if (!e || !s) return "";
    const o = t.viewport.scale, r = t.viewport.toScreen({ x: s.x + ((u = n.neg) != null && u.includes(e.port) ? -11 : -7), y: s.y }), a = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), d = `left:${r.x - c}px;top:${r.y - a / 2}px;width:${c}px;height:${a}px;font-size:${Math.max(11, 10 * o)}px`;
    return v`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${e.error ? "error" : ""}" style=${d}
      title=${l("Constant {port}: empty = default, Enter applies, Esc cancels", { port: e.port })} .value=${e.text}
      @input=${(h) => this.constEdit = { ...e, text: h.target.value, error: !1 }}
      @keydown=${(h) => {
      h.stopPropagation(), h.key === "Enter" ? this.commitConst() : h.key === "Escape" && (this.constEdit = null, this.focus());
    }}
      @blur=${() => this.constEdit && this.commitConst()}
      @pointerdown=${(h) => h.stopPropagation()} />`;
  }
  /** Fit the plan into view; refits on resize until the user pans or zooms. */
  fit() {
    this.autoFit = !0, this.fitNow();
  }
  fitNow() {
    var t;
    const e = this.getBoundingClientRect();
    e.width < 50 || e.height < 50 || (t = this.editor) == null || t.fit(e.width, e.height);
  }
  openForce(e, t) {
    var a, c, d;
    const n = this.editor.model.block(e), s = n && ((a = K(this.editor.model.catalog, n)) == null ? void 0 : a.outputs[t]);
    if (!s) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${e}.${t}`)) ?? ((d = this.live) == null ? void 0 : d.value(e, t)), r = s === "BOOL" || o === null || o === void 0 ? "" : s === "TEXT" ? String(o) : s === "DATA" ? JSON.stringify(o) : Qt(o, s);
    this.forceEdit = { id: e, port: t, type: s, text: r, error: !1 }, s !== "BOOL" && this.updateComplete.then(() => {
      var u;
      return (u = this.renderRoot.querySelector(".force-pop input")) == null ? void 0 : u.select();
    });
  }
  /** Ask the panel to force (value) or release (null) an output. */
  sendForce(e) {
    const t = this.forceEdit;
    t && (this.forceEdit = null, this.dispatchEvent(new CustomEvent("yaac-force", { detail: { id: t.id, port: t.port, value: e }, bubbles: !0, composed: !0 })), this.focus());
  }
  sendHand(e) {
    const t = this.forceEdit;
    t && (this.forceEdit = null, this.dispatchEvent(new CustomEvent("yaac-hand", { detail: { id: t.id, port: t.port, change: e }, bubbles: !0, composed: !0 })), this.focus());
  }
  /** "MANUAL" pill (German "HAND") above blocks with an output in manual mode (edit and online). */
  renderHandBadges() {
    const e = this.editor;
    return L`${e.shownBlocks.map((t) => {
      const n = Object.entries(t.hand ?? {}).filter(([, r]) => r.on).map(([r]) => r);
      if (!n.length) return "";
      const { w: s } = xe(K(e.model.catalog, t), t.params), o = l("MANUAL");
      return L`<g class="hand-badge" pointer-events="none" transform="translate(${t.x + s - 46} ${t.y - 16})">
        <title>${l("Manual mode: {ports}", { ports: n.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const e = this.forceEdit, t = Ro(e.text, e.type);
    t === null ? this.forceEdit = { ...e, error: !0 } : this.sendForce(t);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const e = this.editor, t = e.quickAdd, n = t && e.model.block(t.id), s = n && K(e.model.catalog, n), o = s && ue(n, s).find((f) => f.dir === "out" && f.name === t.port), r = s == null ? void 0 : s.outputs[t.port];
    if (!t || !o || !r)
      return this.qaKey = "", "";
    const a = `${t.id}.${t.port}`;
    this.qaKey !== a && (this.qaKey = a, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var f;
      return (f = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : f.focus();
    }));
    const c = kd([...e.model.catalog.values()], r, this.qaText), d = Math.min(this.qaIndex, c.length - 1), u = (f) => {
      var b;
      f && (e.addAfter(f.type), e.quickAdd ? (b = this.renderRoot.querySelector(".quick-add input")) == null || b.focus() : this.focus());
    }, h = () => {
      e.closeQuickAdd(), this.focus();
    }, p = e.viewport.toScreen(o), y = Math.max(4, Math.min(p.x + 12, this.clientWidth - 256)), g = Math.max(4, Math.min(p.y + 10, this.clientHeight - 270));
    return v`<div class="quick-add" style="left:${y}px;top:${g}px" @pointerdown=${(f) => f.stopPropagation()}>
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        placeholder=${l("Next block…")} .value=${this.qaText}
        @input=${(f) => {
      this.qaText = f.target.value, this.qaIndex = 0;
    }}
        @blur=${() => e.quickAdd && h()}
        @keydown=${(f) => {
      if (f.stopPropagation(), f.key === "Escape") h();
      else if (f.key === "Enter") u(c[d]);
      else if (f.key === "ArrowDown") this.qaIndex = Math.min(d + 1, c.length - 1);
      else if (f.key === "ArrowUp") this.qaIndex = Math.max(d - 1, 0);
      else return;
      f.preventDefault();
    }} />
      ${c.length ? c.map((f, b) => v`<div class="qa-item ${b === d ? "sel" : ""}" @pointerdown=${(m) => m.preventDefault()}
              @click=${() => u(f)} @pointerenter=${() => this.qaIndex = b}>
              <b style="background:${f.color}">${ia(f)}</b><span>${f.title}</span><small>${f.type}</small></div>`) : v`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: r, text: this.qaText.trim() }) : l("No block takes {type}", { type: r })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var p, y, g;
    const e = this.forceEdit, t = this.editor, n = e && (t == null ? void 0 : t.model.block(e.id)), s = n && ue(n, K(t.model.catalog, n)).find((f) => f.dir === "out" && f.name === e.port);
    if (!e || !s) return "";
    const o = t.viewport.toScreen(s), r = (p = this.live) == null ? void 0 : p.forced(e.id, e.port), a = (y = n.hand) == null ? void 0 : y[e.port], c = this.sim && e.port === "OUT" && Qs(n.type), d = l(c ? "Set" : "Force"), u = `${e.id}.${e.port} = ${Qt((g = this.live) == null ? void 0 : g.value(e.id, e.port), e.type)}`, h = () => {
      const f = Ro(e.text, e.type);
      f === null ? this.forceEdit = { ...e, error: !0 } : this.sendHand({ on: !0, value: f });
    };
    return v`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(f) => f.stopPropagation()}
      @keydown=${(f) => {
      f.stopPropagation(), f.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${u}</span>
      ${e.type === "BOOL" ? v`<button class="f" title=${l(c ? "Set the input to 1 (true)" : "Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${l(c ? "Set the input to 0 (false)" : "Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : v`<input class=${e.error ? "error" : ""} .value=${e.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(f) => this.forceEdit = { ...e, text: f.target.value, error: !1 }}
              @keydown=${(f) => f.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${l(c ? "Set the input to this value" : "Force this value")} @click=${() => this.applyForceText()}>${d}</button>`}
      ${r ? v`<button title=${l("Remove force")} @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}
      ${e.type === "TEXT" || e.type === "DATA" || this.sim ? "" : v`<span class="sep"></span>`}
      ${e.type === "TEXT" || e.type === "DATA" || this.sim ? "" : e.type === "BOOL" ? v`<button class="h" title=${l("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${l("Manual 1")}</button>
            <button class="h" title=${l("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${l("Manual 0")}</button>` : v`<button class="h" title=${l("Manual mode with the entered value (saved)")} @click=${h}>${l("Manual")}</button>`}
      ${a != null && a.on && !this.sim ? v`<button title=${l("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${l("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(e) {
    const t = this.editor, n = new Map(t.blocks.map((o) => [o.id, o])), s = new Map(t.wires.map((o) => [`${o.to[0]}.${o.to[1]}`, o.from]));
    return L`${t.shownBlocks.map((o) => {
      const r = K(t.model.catalog, o);
      if (!r) return "";
      const { w: a, h: c } = xe(r, o.params), d = e.blockStatus(o.id), h = Object.keys(r.outputs).some((f) => e.forced(o.id, f)) ? "forced" : d === "invalid" || d === "error" ? d : "", p = e.errors.get(o.id), y = p ? $a(Se(p), 60) : "", g = h === "forced" ? l("Output forced") : h === "invalid" ? l("Invalid: input or output without a valid value") : h === "error" ? p ? Se(p) : l("Error in block") : "";
      return L`<g class="live">
        ${h ? L`<rect class="bstat ${h}" x=${o.x - 3} y=${o.y - 3} width=${a + 6} height=${c + 6} rx="10"><title>${g}</title></rect>` : ""}
        ${p ? L`<g class="block-err" transform="translate(${o.x} ${o.y - 34})"><title>${Se(p)}</title>
            <rect width=${y.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${y}</text></g>` : ""}
        ${ue(o, r).filter((f) => f.dir === "out").map((f) => {
        const b = r.outputs[f.name], m = e.value(o.id, f.name), w = e.forced(o.id, f.name), x = e.hand(o.id, f.name), $ = `${w ? "F " : x ? "H " : ""}${Qt(m, b)}`, k = $.length * 5.8 + 8, B = `${b} ${b === "BOOL" ? Fn(m) : ""} ${m == null ? "invalid" : ""} ${w ? "forced" : x ? "hand" : ""}`;
        return L`<g class="live-val ${B}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${k} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${$}</text></g>`;
      })}
        ${o.type === "SEL" || o.type === "SEL_DATA" ? this.renderSelLive(o, r, e, s) : ""}
        ${mt(o.type) ? this.renderColorLive(o, r, e, mt(o.type)) : ""}
        ${ue(o, r).filter((f) => f.dir === "in").map((f) => {
        var V;
        const b = s.get(`${o.id}.${f.name}`);
        if (!b) return "";
        const m = r.inputs[f.name] ?? "REAL";
        let w = e.value(b[0], b[1]);
        m === "BOOL" && ((V = o.neg) != null && V.includes(f.name)) && typeof w == "boolean" && (w = !w);
        const x = Qt(w, m), $ = x.length * 5.8 + 8, k = n.get(b[0]), B = k && ue(k, K(t.model.catalog, k)).find((he) => he.dir === "out" && he.name === b[1]);
        if (B && Math.abs(B.y - f.y) < 1 && f.x - B.x < $ + 70) return "";
        const R = `in ${m} ${m === "BOOL" ? Fn(w) : ""} ${w == null ? "invalid" : ""}`;
        return L`<g class="live-val ${R}" pointer-events="none">
            <rect x=${f.x - 6 - $} y=${f.y - 17} width=${$} height="13" rx="4"></rect>
            <text x=${f.x - 2 - $} y=${f.y - 7.5}>${x}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(e) {
    const t = this.editor, n = Date.now();
    return L`${t.shownBlocks.map((s) => {
      const o = e.timer(s.id, n), r = K(t.model.catalog, s);
      if (!o || !r) return "";
      const { w: a, h: c } = xe(r, s.params), d = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, u = Zn(o.left), h = u.length * 5.8 + 20;
      return L`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: Zn(o.left), pt: Zn(o.pt) })}</title>
        <rect class="track" x=${s.x + 3} y=${s.y + c - 4} width=${a - 6} height="2.5" rx="1.25"></rect>
        <rect class="bar" x=${s.x + 3} y=${s.y + c - 4} width=${(a - 6) * d} height="2.5" rx="1.25"></rect>
        <g transform="translate(${s.x + a - h} ${s.y - 17})">
          <rect width=${h} height="13" rx="4"></rect>
          <circle cx="7" cy="6.5" r="3.6"></circle><path d="M7 4.6V6.5L8.3 7.6"></path>
          <text x="14" y="9.5">${u}</text>
        </g></g>`;
    })}`;
  }
  /**
   * COLOR/RGBWW online (also backtest and simulation): swatch of the output channels (RO/GO/BO, RGBWW also
   * CWO/WWO/BRIO) over the edit-mode one.
   */
  renderColorLive(e, t, n, s) {
    const o = ud((a) => n.value(e.id, a), s), r = fs(o, s);
    return L`<g class="color-live" pointer-events="none">
      ${va(ya(t), r, "", !r, e.x, e.y, vi(o, s))}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(e, t, n, s) {
    const o = ue(e, t).filter((g) => g.dir === "in" && /^IN\d+$/.test(g.name));
    if (!o.length) return "";
    const r = s.get(`${e.id}.K`), a = r ? n.value(r[0], r[1]) : e.params.K ?? t.input_defaults.K ?? 0, c = Pd(a, o.length), d = o[c], u = ci(t), h = e.x + u.x - pt * u.scale / 2, p = e.y + u.y - sn * u.scale / 2, y = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
    return L`<g class="sel-live" pointer-events="none">
      <text x=${d.x + 8} y=${d.y + 3.5}>${d.name}</text>
      <circle cx=${d.x} cy=${d.y} r="4"></circle>
      <g transform="translate(${h} ${p}) scale(${u.scale})">
        <path class="stub" d="M1 4H7" stroke-width=${1 / u.scale}></path>
        <path class="lever" style="d: path('M1 ${y}H7L16 8H23')" stroke-width=${1.8 / Math.sqrt(u.scale)}></path>
      </g></g>`;
  }
  /** The hop arcs are drawn in their own layer on top: they follow the hover of their wire. */
  hoverBridge(e, t) {
    this.renderRoot.querySelectorAll(".bridges [data-bridge]").forEach((n) => {
      n.dataset.bridge === e && n.classList.toggle("hover", t);
    });
  }
  /** A wire at a port its block type no longer has. */
  staleWire(e) {
    const t = this.editor.model, n = (s, o) => {
      var r, a, c;
      return !!((c = (a = t.catalog.get(((r = t.block(s)) == null ? void 0 : r.type) ?? "")) == null ? void 0 : a.stale) != null && c.includes(o));
    };
    return n(e.from[0], e.from[1]) || n(e.to[0], e.to[1]);
  }
  renderWires(e) {
    const t = this.editor, n = this.live, s = Xr(e.lines), o = e.lines.map((d, u) => ({ l: d, d: cc(d.pts, s[u]), gap: dc(d.pts, s[u]) })).filter((d) => d.d), r = new Set(e.junctions.map((d) => `${d.x},${d.y}`)), a = (d) => t.selection.has(d.from[0]) || t.selection.has(d.to[0]), c = e.lines.map((d, u) => ({ l: d, i: u, flow: a(d.wire) }));
    return c.sort((d, u) => Number(d.flow) - Number(u.flow)), L`${Cs(
      c,
      ({ l: d }) => d.key,
      ({ l: d, i: u, flow: h }) => {
        const p = yo(d.pts, void 0, s[u], void 0, r), y = t.wireSelection.has(d.key), g = !!d.wire.delay, f = n && d.type === "BOOL" ? Fn(n.value(d.wire.from[0], d.wire.from[1])) : "", b = this.staleWire(d.wire) ? "stale" : "";
        return L`<g class="wire-g ${d.type ?? ""} ${y ? "selected" : ""} ${h ? "flow" : ""} ${g ? "delay" : ""} ${f} ${b}" data-wire=${d.key}
          @mouseenter=${() => this.hoverBridge(d.key, !0)} @mouseleave=${() => this.hoverBridge(d.key, !1)}>
          <title>${d.key.replace(">", " → ")}${g ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${p}></path><path class="wire" d=${p}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${o.map((d) => d.gap).join("")}></path>${o.map(({ l: d, d: u }) => {
      const h = n && d.type === "BOOL" ? Fn(n.value(d.wire.from[0], d.wire.from[1])) : "", p = t.wireSelection.has(d.key);
      return L`<g class="wire-g ${d.type ?? ""} ${p ? "selected" : ""} ${a(d.wire) ? "flow" : ""} ${d.wire.delay ? "delay" : ""} ${h}" data-bridge=${d.key}><path class="wire bridge" d=${u}></path></g>`;
    })}</g>
    ${e.junctions.map(
      (d) => L`<g class="junction ${d.type ?? ""}" data-junction=${d.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: d.net })}</title>
        <circle class="hit" cx=${d.x} cy=${d.y} r="7"></circle><circle class="dot" cx=${d.x} cy=${d.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(e, t) {
    const n = e.b.x >= e.a.x ? Fr(e.a, e.b) : [e.a, e.b];
    return L`
      <g class="targets">
        ${e.targets.map(
      (s) => L`<circle class="target ${s.ok ? "ok" : "bad"}" cx=${s.x} cy=${s.y} r=${7 / Math.min(t, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${e.type ?? ""} ${e.ok ? "ok" : ""}" d=${yo(n)}></path>`;
  }
  render() {
    var y, g;
    const e = this.editor;
    if (!e) return v``;
    const t = e.viewport, n = e.dragOffset, s = e.marquee, o = Z * 2 * t.scale, r = e.selection.list().join(","), a = e.wireSelection.list().join(","), c = e.layout(), d = e.wirePreview, u = new Set(e.wires.map((f) => `${f.to[0]}.${f.to[1]}`)), h = Cr(e.refs, e.model.plan), p = (f) => e.view.stand.has(f.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(He(K(e.model.catalog, f), f.params)).filter((b) => !u.has(`${f.id}.${b}`) && !this.fed.has(`${f.id}.${b}`)));
    return v`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(f) => f.preventDefault()}>
        <defs>
          <pattern id="grid" width=${o} height=${o} patternUnits="userSpaceOnUse"
                   x=${(t.x % o + o) % o} y=${(t.y % o + o) % o}>
            <circle class="grid-dot" cx="1" cy="1" r=${t.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${t.transform}>
          <g class="frames">
            ${Vt([e.model, e.model.version, r, e.sheet, (y = e.frameResize) == null ? void 0 : y.w, (g = e.frameResize) == null ? void 0 : g.h], () => {
      const f = e.frameResize;
      return Cs(
        e.shownBlocks.filter((b) => b.type === ie),
        (b) => b.id,
        (b) => ba(b, e.selection.has(b.id), f && f.id === b.id ? f : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${Vt([c, a, r, this.live, this.liveVersion], () => this.renderWires(c))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks">
            ${Vt(
      [e.model, e.model.version, r, e.sheet, e.serverRefs],
      () => Cs(
        e.shownBlocks.filter((f) => f.type !== ie),
        (f) => f.id,
        (f) => No(f, e.entryOf(f), e.selection.has(f.id), p(f), h.get(f.id))
      )
    )}
          </g>
          ${Vt([this.live, this.liveVersion, e.model, e.model.version, e.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${Vt([this.live, this.liveVersion, this.timerTick, e.model, e.model.version, e.sheet], () => {
      var f;
      return (f = this.live) != null && f.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${Vt([e.model, e.model.version, e.sheet], () => this.renderHandBadges())}
          ${n ? L`<g class="drag" transform="translate(${n.dx} ${n.dy})" opacity="0.6">
                ${e.shownBlocks.filter((f) => n.ids.has(f.id)).map((f) => No(f, e.entryOf(f), !0, p(f)))}
              </g>` : ""}
          ${d ? this.renderPreview(d, t.scale) : ""}
          ${s ? L`<rect class="marquee" x=${s.x} y=${s.y} width=${s.w} height=${s.h}
                   stroke-width=${1 / t.scale}></rect>` : ""}
        </g>
      </svg>
      ${e.blocks.length ? "" : v`<div class="empty"><div><b>${l("Empty plan")}</b>${l("Drag blocks here from the library")}</div></div>`}
      ${e.hint ? v`<div class="hint">${e.hint}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : this.renderQuickAdd()}
      <div class="zoom">
        <button title=${l("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${Q("minus", 16)}</button>
        <span class="pct">${Math.round(t.scale * 100)} %</span>
        <button title=${l("Zoom in")} @click=${() => this.zoomStep(1.25)}>${Q("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${l("Fit (F)")} @click=${() => this.fit()}>${Q("fit", 16)}</button>
      </div>`;
  }
  zoomStep(e) {
    var n;
    this.autoFit = !1;
    const t = this.getBoundingClientRect();
    (n = this.editor) == null || n.zoomBy(e, { x: t.width / 2, y: t.height / 2 });
  }
};
Oi.styles = Ce`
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
    .swatch rect { fill: none; stroke: var(--yaac-border); stroke-width: 1; }
    .swatch.unknown rect, .swatch.invalid rect { fill: var(--yaac-surface-2); stroke: var(--yaac-muted); stroke-dasharray: 3 2; }
    .swatch text { font: 600 8px var(--yaac-font, system-ui, sans-serif); text-anchor: middle; pointer-events: none; }
    .swatch .q { font-size: 14px; fill: var(--yaac-muted); }
    .swatch path { stroke: var(--yaac-muted); stroke-width: 1.2; stroke-linecap: round; }
    .color-live .swatch:not(.invalid) rect { stroke: var(--yaac-ok); stroke-width: 1.5; }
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
let $e = Oi;
Re([
  I({ attribute: !1 })
], $e.prototype, "editor");
Re([
  I({ attribute: !1 })
], $e.prototype, "live");
Re([
  I({ type: Number })
], $e.prototype, "liveVersion");
Re([
  I({ type: Boolean })
], $e.prototype, "readonly");
Re([
  I({ type: Boolean })
], $e.prototype, "pick");
Re([
  I({ type: Boolean })
], $e.prototype, "sim");
Re([
  I({ attribute: !1 })
], $e.prototype, "fed");
Re([
  N()
], $e.prototype, "qaText");
Re([
  N()
], $e.prototype, "qaIndex");
Re([
  N()
], $e.prototype, "forceEdit");
Re([
  N()
], $e.prototype, "constEdit");
Re([
  N()
], $e.prototype, "timerTick");
customElements.define("yaac-canvas", $e);
var Eh = Object.defineProperty, Hn = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && Eh(e, t, s), s;
};
const si = {
  user: "My blocks",
  io: "Inputs/outputs",
  net: "Network",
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
function Ah(i, e = "") {
  const t = e.trim().toLowerCase(), n = /* @__PURE__ */ new Map();
  for (const s of Object.keys(si)) n.set(s, []);
  for (const s of i) {
    const o = `${s.type} ${s.symbol} ${s.title} ${s.desc} ${l(si[s.category] ?? "")}`;
    t && !o.toLowerCase().includes(t) || (n.has(s.category) || n.set(s.category, []), n.get(s.category).push(s));
  }
  return [...n].filter(([, s]) => s.length);
}
const _h = ["math_adv", "templates"];
function Oh(i, e) {
  const t = e.trim().toLowerCase(), n = i.filter((o) => !t || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(t)), s = (o, r) => o.name.localeCompare(r.name);
  return { templates: n.filter((o) => o.builtin).sort(s), own: n.filter((o) => !o.builtin) };
}
function js(i, e, t) {
  return !t.trim() && e.has(i);
}
const Ci = class Ci extends _e {
  constructor() {
    super(...arguments), this.collapsed = new Set(_h), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0";
  }
  toggleOpen() {
    this.closed = !this.closed, localStorage.setItem("yaac-lib", this.closed ? "0" : "1");
  }
  emit(e, t) {
    this.dispatchEvent(new CustomEvent(e, { detail: t, bubbles: !0, composed: !0 }));
  }
  toggle(e) {
    const t = new Set(this.collapsed);
    t.delete(e) || t.add(e), this.collapsed = t;
  }
  /** Library row of a snippet; shipped templates cannot be deleted. */
  snippetItem(e) {
    return v`<div class="item snip" draggable="true"
        title=${`${e.name}
${e.desc ?? ""}
${l("{n} blocks – drag or click to insert", { n: e.blocks.length })}`}
        @click=${() => this.emit("yaac-snippet-insert", { id: e.id })}
        @dragstart=${(t) => {
      t.dataTransfer.setData(ni, JSON.stringify(e)), t.dataTransfer.effectAllowed = "copy";
    }}>
        <span class="sym snipsym ${e.builtin ? "tpl" : ""}">${e.blocks.length}</span>
        <span class="text"><span class="name">${e.name}</span><span class="type">${e.desc || "Snippet"}</span></span>
        ${e.builtin ? "" : v`<span class="del" title=${l("Delete snippet")} @click=${(t) => {
      t.stopPropagation(), this.emit("yaac-snippet-delete", { id: e.id });
    }}>×</span>`}
      </div>`;
  }
  render() {
    if (this.closed)
      return v`<button class="fold-btn" title=${l("Show blocks")} @click=${() => this.toggleOpen()}>»</button>
        <span class="vlabel" @click=${() => this.toggleOpen()}>${l("Blocks")}</span>`;
    const e = Ah(this.catalog, this.filter), { templates: t, own: n } = Oh(this.snippets, this.filter), s = js("templates", this.collapsed, this.filter);
    return v`
      <div class="top"><label class="search">
        ${Q("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${l("Search blocks")} .value=${this.filter}
               @input=${(o) => this.filter = o.target.value} />
      </label><button class="fold-btn" title=${l("Collapse blocks")} @click=${() => this.toggleOpen()}>«</button></div>
      <div class="list">
        ${t.length ? v`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${s ? "shut" : ""}">▾</span>${l("Templates")}<span>${t.length}</span>
            </h4>
            ${(s ? [] : t).map((o) => this.snippetItem(o))}` : ""}
        ${n.length ? v`<h4>Snippets<span>${n.length}</span></h4>
            ${n.map((o) => this.snippetItem(o))}` : ""}
        ${e.length || n.length || t.length ? "" : v`<div class="none">${l("Nothing found")}</div>`}
        ${e.map(
      ([o, r]) => v`
            <h4 class="fold" @click=${() => this.toggle(o)}>
              <span class="caret ${js(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(si[o] ?? o)}<span>${r.length}</span>
            </h4>
            ${(js(o, this.collapsed, this.filter) ? [] : r).map(
        (a) => v`
                <div class="item" draggable="true" title=${`${a.title} (${a.type})
${a.desc}${Ee(a.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @dblclick=${() => Ee(a.type) && this.emit("yaac-type-open", { id: a.type.slice($t.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(ti, a.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${a.color}">${us(a.type) ? hc(a.type) : ia(a)}</span>
                  <span class="text"><span class="name">${a.title || a.type}</span><span class="type">${a.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
Ci.styles = Ce`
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
let wt = Ci;
Hn([
  N()
], wt.prototype, "collapsed");
Hn([
  I({ attribute: !1 })
], wt.prototype, "catalog");
Hn([
  I({ attribute: !1 })
], wt.prototype, "snippets");
Hn([
  N()
], wt.prototype, "filter");
Hn([
  I({ type: Boolean, reflect: !0 })
], wt.prototype, "closed");
customElements.define("yaac-library", wt);
const Ch = ["number", "input_number"], Th = [...Ch, "climate", "light"], Ph = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], Nh = /* @__PURE__ */ new Set([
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
]), Rh = [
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
], Bh = ["sensor", "number", "input_number", "counter"], zh = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function Lh(i) {
  if (Array.isArray(i)) {
    const e = i[0];
    return typeof e == "object" && e !== null && ("datetime" in e || "period_start" in e);
  }
  if (typeof i == "object" && i !== null) {
    const e = Object.keys(i);
    return e.length > 0 && !Number.isNaN(Date.parse(e[0]));
  }
  return !1;
}
function Oa(i, e, t = "") {
  if (i.startsWith("weather.")) return !0;
  const n = (e == null ? void 0 : e.attributes) ?? {};
  return (t ? [t] : zh).some((s) => Lh(n[s]));
}
function Ih(i, e) {
  const t = String(e.entity_id ?? ""), n = i[t];
  if (!t) return null;
  if (n && !Oa(t, n, String(e.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: t });
  const s = e.hours_back, o = s === void 0 || s === "" ? 24 : Number(s), r = String(e.field || "temperature");
  return !t.startsWith("weather.") || !n || !(o > 0) || e.history_entity || r in (n.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: t, field: r });
}
function Dh(i, e = "entity_id") {
  var o, r;
  if (!(e in i.params)) return null;
  if (((o = i.meta[e]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const t = (r = i.meta[e]) == null ? void 0 : r.domains;
  if (t != null && t.length) return { dir: "in", type: "REAL", domains: t };
  if (e !== "entity_id") return { dir: "in", type: "REAL" };
  const n = Object.values(i.outputs), s = Object.values(i.inputs);
  return !s.length && n.length ? { dir: "in", type: n[0] } : s.length ? { dir: "out", type: s[0] } : null;
}
function jh(i, e, t) {
  const n = i.split(".")[0];
  if (t.forecast) return Oa(i, e);
  if (t.domains) return t.domains.includes(n);
  if (t.dir === "out" && t.type === "DATA") return !0;
  if (t.dir === "out") return (t.type === "BOOL" ? Ph : Th).includes(n);
  const s = e.state, o = s === "unavailable" || s === "unknown";
  return t.type === "BOOL" ? Rh.includes(n) || Nh.has(s) : Bh.includes(n) && o || s.trim() !== "" && Number.isFinite(Number(s));
}
function Hh(i, e, t = "", n = !1, s = 100) {
  var a, c;
  const o = t.toLowerCase().split(/\s+/).filter(Boolean), r = [];
  for (const d of Object.keys(i).sort()) {
    const u = i[d];
    if (e && !n && !jh(d, u, e)) continue;
    const h = String(((a = u.attributes) == null ? void 0 : a.friendly_name) ?? ""), p = `${d} ${h}`.toLowerCase();
    if (o.every((y) => p.includes(y)) && (r.push({ id: d, name: h, state: u.state, unit: String(((c = u.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), r.length >= s))
      break;
  }
  return r;
}
function Uh(i, e) {
  var t;
  return Object.keys(((t = i[e]) == null ? void 0 : t.attributes) ?? {}).filter((n) => n !== "friendly_name").sort();
}
const Ft = Ce`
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
  /* colour mixer (COLOR, RGBWW) */
  .mixer { display: flex; flex-direction: column; gap: 8px; }
  .mix-top { display: flex; align-items: center; gap: 8px; }
  .swatch-big { flex: 0 0 72px; height: 34px; border-radius: 8px; border: 1px solid var(--yaac-border); display: flex;
    align-items: center; justify-content: center; font: 600 11px var(--yaac-font, system-ui, sans-serif); }
  .swatch-big.unknown { border-style: dashed; color: var(--yaac-muted); background: var(--yaac-surface-2); }
  .mix-top input[type="color"] { flex: 0 0 44px; height: 34px; padding: 2px; border-radius: 8px; border: 1px solid var(--yaac-border);
    background: var(--yaac-surface-2); cursor: pointer; }
  .mix-top input[type="color"]:disabled { opacity: 0.45; cursor: default; }
  .mix-top .hex { flex: 1; font-family: ui-monospace, monospace; }
  .mix-rows { display: grid; grid-template-columns: minmax(28px, max-content) 1fr 64px auto; align-items: center; gap: 8px; }
  .mix-row { display: contents; }
  .mix-row > label { font-size: 13px; font-weight: 600; }
  .mix-row input[type="range"] { width: 100%; margin: 0; accent-color: var(--yaac-accent); }
  .mix-row input.ch-R { accent-color: #e53935; }
  .mix-row input.ch-G { accent-color: #43a047; }
  .mix-row input.ch-B { accent-color: #1e88e5; }
  .mix-row input.ch-CW { accent-color: #90b4e8; }
  .mix-row input.ch-WW { accent-color: #f0a830; }
  .mix-row input.ch-BRI { accent-color: #9e9e9e; }
  .mix-row .num { text-align: right; font-variant-numeric: tabular-nums; }
  .mix-row .help { margin: 0; white-space: nowrap; }
  .mix-row .err { grid-column: 2 / -1; margin-top: 0; }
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
`, Do = "yaac-dialog-ghost";
var Fh = Object.defineProperty, Si = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && Fh(e, t, s), s;
};
class Ge extends _e {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(Do) === "1", this.drag = null, this.onHostDown = (e) => {
      e.composedPath()[0] === this && this.requestClose();
    }, this.onHeaderDown = (e) => {
      if (e.target.closest("button") || e.button !== 0) return;
      const t = e.currentTarget;
      t.setPointerCapture(e.pointerId), this.drag = { x: e.clientX, y: e.clientY, dx: this.dx, dy: this.dy };
      const n = (o) => {
        this.drag && (this.dx = this.drag.dx + o.clientX - this.drag.x, this.dy = this.drag.dy + o.clientY - this.drag.y);
      }, s = () => {
        this.drag = null, t.removeEventListener("pointermove", n), t.removeEventListener("pointerup", s);
      };
      t.addEventListener("pointermove", n), t.addEventListener("pointerup", s);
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
    return v`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${l("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(Do, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
Si([
  N()
], Ge.prototype, "dx");
Si([
  N()
], Ge.prototype, "dy");
Si([
  N()
], Ge.prototype, "ghost");
var Wh = Object.defineProperty, mn = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && Wh(e, t, s), s;
};
const Ti = class Ti extends _e {
  constructor() {
    super(...arguments), this.value = "", this.states = {}, this.entityRole = null, this.open = !1, this.all = !1, this.active = 0, this.typed = !1, this.place = () => {
      const e = this.renderRoot.querySelector(".list"), t = this.renderRoot.querySelector("input[type=text]");
      if (!e || !t) return;
      const n = t.getBoundingClientRect();
      e.style.left = e.style.top = "0px";
      const s = e.getBoundingClientRect();
      e.style.left = `${n.left - s.left}px`, e.style.top = `${n.bottom + 4 - s.top}px`, e.style.minWidth = `${n.width}px`, e.style.maxWidth = `${Math.max(n.width, window.innerWidth - n.left - 12)}px`;
    };
  }
  get options() {
    const e = this.value && this.states[this.value] && !this.typed ? "" : this.value;
    return Hh(this.states, this.entityRole, e, this.all, 100);
  }
  choose(e) {
    this.value = e, this.open = !1, this.typed = !1, this.dispatchEvent(new CustomEvent("change", { detail: { value: e } }));
  }
  onInput(e) {
    this.value = e.target.value, this.typed = !0, this.open = !0, this.active = 0, this.dispatchEvent(new CustomEvent("change", { detail: { value: this.value.trim() } }));
  }
  onKey(e) {
    const t = this.options;
    e.key === "ArrowDown" || e.key === "ArrowUp" ? (e.preventDefault(), this.open = !0, this.active = Math.max(0, Math.min(t.length - 1, this.active + (e.key === "ArrowDown" ? 1 : -1)))) : e.key === "Enter" && this.open && t[this.active] ? (e.preventDefault(), e.stopPropagation(), this.choose(t[this.active].id)) : e.key === "Escape" && this.open && (e.stopPropagation(), this.open = !1);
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
    const e = this.open ? this.options : [], t = !this.value || !!this.states[this.value] || !Object.keys(this.states).length;
    return v`
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "" : "missing"} .value=${this.value} placeholder=${l("e.g. sensor.temperature")}
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${t ? "" : v`<div class="warn">${l("Entity does not exist in Home Assistant")}</div>`}
      ${this.open ? v`<div class="list" @pointerdown=${(n) => n.preventDefault()}>
            ${e.length ? e.map(
      (n, s) => v`<div class="opt ${s === this.active ? "active" : ""}" @click=${() => this.choose(n.id)}>
                    <span class="id">${n.id}</span><span class="state">${n.state}${n.unit ? ` ${n.unit}` : ""}</span>
                    <span class="name">${n.name}</span></div>`
    ) : v`<div class="empty">${l("No matching entity")}</div>`}
            ${this.entityRole ? v`<div class="foot"><span>${e.length >= 100 ? l("First 100 matches") : l("{n} matches", { n: e.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(n) => this.all = n.target.checked} />
                    ${l("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
Ti.styles = Ce`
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
let tt = Ti;
mn([
  I()
], tt.prototype, "value");
mn([
  I({ attribute: !1 })
], tt.prototype, "states");
mn([
  I({ attribute: !1 })
], tt.prototype, "entityRole");
mn([
  N()
], tt.prototype, "open");
mn([
  N()
], tt.prototype, "all");
mn([
  N()
], tt.prototype, "active");
customElements.define("yaac-entity-picker", tt);
function Vh(i, e, t) {
  const n = [...new Set(i.map((a) => a.trim()).filter(Boolean))], s = e.trim().toLocaleLowerCase();
  if (!t || !s) return n;
  const o = [], r = [];
  for (const a of n) {
    const c = a.toLocaleLowerCase();
    c.startsWith(s) ? o.push(a) : c.includes(s) && r.push(a);
  }
  return [...o, ...r];
}
var Kh = Object.defineProperty, yn = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && Kh(e, t, s), s;
};
const Pi = class Pi extends _e {
  constructor() {
    super(...arguments), this.value = "", this.options = [], this.placeholder = "", this.inputClass = "", this.open = !1, this.active = 0, this.typed = !1, this.place = () => {
      const e = this.renderRoot.querySelector(".list"), t = this.renderRoot.querySelector("input");
      if (!e || !t) return;
      const n = t.getBoundingClientRect();
      e.style.left = e.style.top = "0px";
      const s = e.getBoundingClientRect();
      e.style.left = `${n.left - s.left}px`, e.style.top = `${n.bottom + 4 - s.top}px`, e.style.minWidth = `${n.width}px`;
    };
  }
  get shown() {
    return Vh(this.options, this.value, this.typed);
  }
  emit() {
    this.dispatchEvent(new CustomEvent("change", { detail: { value: this.value } }));
  }
  choose(e) {
    this.value = e, this.open = !1, this.typed = !1, this.emit();
  }
  show() {
    this.typed = !1;
    const e = this.shown.indexOf(this.value.trim());
    this.active = Math.max(0, e), this.open = !0;
  }
  onInput(e) {
    this.value = e.target.value, this.typed = !0, this.open = !0, this.active = 0, this.emit();
  }
  onKey(e) {
    const t = this.shown;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (e.preventDefault(), !this.open) return this.show();
      this.active = Math.max(0, Math.min(t.length - 1, this.active + (e.key === "ArrowDown" ? 1 : -1)));
    } else e.key === "Enter" && this.open && t[this.active] !== void 0 ? (e.preventDefault(), e.stopPropagation(), this.choose(t[this.active])) : e.key === "Escape" && this.open && (e.stopPropagation(), this.open = !1);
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
  label(e) {
    const t = this.typed ? this.value.trim() : "", n = t ? e.toLocaleLowerCase().indexOf(t.toLocaleLowerCase()) : -1;
    return n < 0 ? e : v`${e.slice(0, n)}<b>${e.slice(n, n + t.length)}</b>${e.slice(n + t.length)}`;
  }
  render() {
    const e = this.open ? this.shown : [];
    return v`
      <div class="field">
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" spellcheck="false"
          class=${this.inputClass} .value=${this.value} placeholder=${this.placeholder}
          @focus=${() => this.show()} @click=${() => !this.open && this.show()}
          @blur=${() => setTimeout(() => this.open = !1, 150)}
          @input=${this.onInput} @keydown=${this.onKey} />
        <button class="caret" type="button" tabindex="-1" title=${l("Show suggestions")}
          @pointerdown=${(t) => t.preventDefault()}
          @click=${() => {
      var t;
      this.open ? this.open = !1 : ((t = this.renderRoot.querySelector("input")) == null || t.focus(), this.show());
    }}>▼</button>
      </div>
      ${this.open ? v`<div class="list" role="listbox" @pointerdown=${(t) => t.preventDefault()}>
            ${e.length ? e.map(
      (t, n) => v`<div class="opt ${n === this.active ? "active" : ""} ${t === this.value.trim() ? "cur" : ""}" role="option"
                    @click=${() => this.choose(t)}>${this.label(t)}</div>`
    ) : v`<div class="empty">${this.options.length ? l("No match – the text is used as typed") : l("No suggestions")}</div>`}
          </div>` : ""}`;
  }
};
Pi.styles = Ce`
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
let nt = Pi;
yn([
  I()
], nt.prototype, "value");
yn([
  I({ attribute: !1 })
], nt.prototype, "options");
yn([
  I()
], nt.prototype, "placeholder");
yn([
  I()
], nt.prototype, "inputClass");
yn([
  N()
], nt.prototype, "open");
yn([
  N()
], nt.prototype, "active");
customElements.define("yaac-combo", nt);
function Yn(i, e) {
  if (i.x0 === i.x1) return null;
  let t = i.y0 + (e - i.x0) * (i.y1 - i.y0) / (i.x1 - i.x0);
  return i.clamp && (t = Math.min(Math.max(t, Math.min(i.y0, i.y1)), Math.max(i.y0, i.y1))), t;
}
function qh(i, e) {
  let t = Math.min(i.x0, i.x1), n = Math.max(i.x0, i.x1);
  e !== void 0 && Number.isFinite(e) && (t = Math.min(t, e), n = Math.max(n, e));
  const s = n - t || Math.abs(t) || 1, o = t - s * 0.25, r = n + s * 0.25, a = [o, r, i.x0, i.x1].map((h) => Yn(i, h)).filter((h) => h !== null);
  let c = Math.min(...a, i.y0, i.y1), d = Math.max(...a, i.y0, i.y1);
  const u = d - c || Math.abs(c) || 1;
  return c -= u * 0.1, d += u * 0.1, { xmin: o, xmax: r, ymin: c, ymax: d };
}
function jo(i, e, t = 5) {
  const n = (e - i) / t;
  if (!(n > 0) || !Number.isFinite(n)) return [i];
  const s = 10 ** Math.floor(Math.log10(n)), o = [1, 2, 2.5, 5, 10].map((a) => a * s).find((a) => a >= n), r = [];
  for (let a = Math.ceil(i / o) * o; a <= e + o * 1e-9; a += o) r.push(Math.round(a / o) * o);
  return r;
}
var Gh = Object.defineProperty, Mi = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && Gh(e, t, s), s;
};
const We = 460, Je = 230, Ne = 44, at = 12, At = 10, _t = 26, Ni = class Ni extends _e {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const e = this.cfg;
    if (!e || e.x0 === e.x1) return v`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const t = qh(e, this.live), n = (p) => Ne + (p - t.xmin) / (t.xmax - t.xmin) * (We - Ne - at), s = (p) => At + (1 - (p - t.ymin) / (t.ymax - t.ymin)) * (Je - At - _t), r = [t.xmin, Math.min(e.x0, e.x1), Math.max(e.x0, e.x1), t.xmax].map((p) => `${n(p)},${s(Yn(e, p))}`).join(" "), a = (p) => Qt(p, "REAL"), c = (p, y, g) => {
      const f = g.length * 6.2 + 10, b = Math.min(Math.max(p + 8, Ne), We - at - f), m = Math.max(y - 22, At);
      return L`<g class="lbl"><rect x=${b} y=${m} width=${f} height="17" rx="5"></rect><text x=${b + 5} y=${m + 12.5}>${g}</text></g>`;
    }, d = this.hoverX, u = d === null ? null : Yn(e, d), h = this.live === void 0 ? null : Yn(e, this.live);
    return v`<svg viewBox="0 0 ${We} ${Je}"
      @pointermove=${(p) => {
      const y = p.currentTarget.getBoundingClientRect(), g = (p.clientX - y.left) / y.width * We;
      this.hoverX = g < Ne || g > We - at ? null : t.xmin + (g - Ne) / (We - Ne - at) * (t.xmax - t.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${jo(t.xmin, t.xmax, 6).map((p) => L`<line class="grid" x1=${n(p)} x2=${n(p)} y1=${At} y2=${Je - _t}></line>
        <text class="tick" x=${n(p)} y=${Je - _t + 14} text-anchor="middle">${a(p)}</text>`)}
      ${jo(t.ymin, t.ymax, 5).map((p) => L`<line class="grid" x1=${Ne} x2=${We - at} y1=${s(p)} y2=${s(p)}></line>
        <text class="tick" x=${Ne - 5} y=${s(p) + 3.5} text-anchor="end">${a(p)}</text>`)}
      <line class="axis" x1=${Ne} x2=${We - at} y1=${Je - _t} y2=${Je - _t}></line>
      <line class="axis" x1=${Ne} x2=${Ne} y1=${At} y2=${Je - _t}></line>
      <text class="tick" x=${We - at} y=${Je - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${At + 8}>OUT</text>
      <polyline class="curve" points=${r}></polyline>
      <circle class="pt" cx=${n(e.x0)} cy=${s(e.y0)} r="4"></circle>
      <circle class="pt" cx=${n(e.x1)} cy=${s(e.y1)} r="4"></circle>
      ${h !== null && this.live !== void 0 ? L`<circle class="live" cx=${n(this.live)} cy=${s(h)} r="5.5"><title>${l("current")}</title></circle>
            ${d === null ? c(n(this.live), s(h), `IN ${a(this.live)} → ${a(h)}`) : ""}` : ""}
      ${d !== null && u !== null ? L`<line class="cross" x1=${n(d)} x2=${n(d)} y1=${At} y2=${Je - _t}></line>
            <line class="cross" x1=${Ne} x2=${We - at} y1=${s(u)} y2=${s(u)}></line>
            <circle class="hit" cx=${n(d)} cy=${s(u)} r="3.5"></circle>
            ${c(n(d), s(u), `${a(d)} → ${a(u)}`)}` : ""}
    </svg>`;
  }
};
Ni.styles = Ce`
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
let dn = Ni;
Mi([
  I({ attribute: !1 })
], dn.prototype, "cfg");
Mi([
  I({ attribute: !1 })
], dn.prototype, "live");
Mi([
  N()
], dn.prototype, "hoverX");
customElements.define("yaac-scale-chart", dn);
function Xh(i) {
  return i.split(/[;\n]/).map((e) => e.trim()).filter(Boolean).map((e) => {
    const [t, n = ""] = e.split("=", 2), s = t.trim().split(/\s+/), o = s.pop() ?? "";
    return { days: s.join(" "), time: o, value: n.trim() };
  });
}
function Hs(i) {
  return i.filter((e) => e.time.trim()).map((e) => ({ ...e, key: Jh(e.time) })).sort((e, t) => e.key - t.key).map((e) => `${e.days.trim() ? `${e.days.trim()} ` : ""}${e.time.trim()}=${e.value.trim() || "0"}`).join("; ");
}
function Jh(i) {
  const [e, t = "0"] = i.split(":"), n = Number(e) * 60 + Number(t);
  return Number.isFinite(n) ? n : 9999;
}
function ls(i) {
  return i === "BOOL" || i === "REAL" || i === "INT";
}
function Zh(i, e, t, n) {
  var f;
  const s = i.block(e), o = s && i.catalog.get(s.type);
  if (!s || !(o != null && o.code) || !t.params) return { patch: t, remove: [], add: [] };
  const r = ui(o, t.params), a = (b, m) => m in n[b] ? n[b][m] : m, c = [], d = [];
  for (const b of i.plan.wires) {
    if (b.to[0] !== e && b.from[0] !== e) continue;
    const m = b.to[0] === e ? a("in", b.to[1]) : b.to[1], w = b.from[0] === e ? a("out", b.from[1]) : b.from[1], x = b.from[0] === e ? w === null ? void 0 : r.outputs[w] : ht(i, b.from[0], b.from[1], "out"), $ = b.to[0] === e ? m === null ? void 0 : r.inputs[m] : ht(i, b.to[0], b.to[1], "in");
    m === null || w === null || !x || !$ || !mi(x, $) ? c.push(b) : (m !== b.to[1] || w !== b.from[1]) && (c.push(b), d.push({ ...structuredClone(b), from: [b.from[0], w], to: [b.to[0], m] }));
  }
  const u = { ...t }, h = (t.neg ?? s.neg ?? []).flatMap((b) => {
    const m = a("in", b);
    return m !== null && r.inputs[m] === "BOOL" ? [m] : [];
  });
  (h.length || (f = s.neg) != null && f.length) && (u.neg = h);
  const p = (b, m) => {
    if (!b) return;
    const w = {};
    for (const [x, $] of Object.entries(b)) {
      const k = a("out", x), B = k === null ? void 0 : r.outputs[k], R = B && m(B, $);
      k !== null && R && (w[k] = R);
    }
    return w;
  }, y = p(t.expose ?? s.expose, (b, m) => ls(b) ? m : null);
  y && (u.expose = y);
  const g = p(t.hand ?? s.hand, (b, m) => ls(b) ? m : m.on ? { ...m, ha: !1 } : null);
  return g && (u.hand = g), { patch: u, remove: c, add: d };
}
var Yh = Object.defineProperty, gs = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && Yh(e, t, s), s;
};
const Ri = class Ri extends _e {
  constructor() {
    super(...arguments), this.value = "", this.errors = [], this.loaded = !1, this.failed = !1, this.editor = null;
  }
  firstUpdated() {
    import("./yaac-code-mirror-BMfQqm_a.js").then(({ createCodeEditor: e }) => {
      if (!this.isConnected) return;
      const t = this.renderRoot.querySelector(".host");
      this.editor = e(t, this.value, (n) => this.emit(n)), this.editor.setErrors(this.errors), this.loaded = !0;
    }).catch(() => this.failed = !0);
  }
  updated(e) {
    var t, n;
    e.has("errors") && ((t = this.editor) == null || t.setErrors(this.errors)), e.has("value") && ((n = this.editor) == null || n.setValue(this.value));
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this.editor) == null || e.destroy(), this.editor = null;
  }
  /** Put the cursor on ``line`` (from the error list). */
  goto(e) {
    var t;
    (t = this.editor) == null || t.goto(e);
  }
  emit(e) {
    this.value = e, this.dispatchEvent(new CustomEvent("change", { detail: { value: e } }));
  }
  render() {
    return this.failed ? v`<textarea spellcheck="false" .value=${this.value} @input=${(e) => this.emit(e.target.value)}
        @keydown=${(e) => {
      if (e.key !== "Tab") return;
      e.preventDefault();
      const t = e.target;
      t.setRangeText("    ", t.selectionStart, t.selectionEnd, "end"), this.emit(t.value);
    }}></textarea>` : v`<div class="host"></div>${this.loaded ? "" : v`<div class="loading">${l("Loading editor…")}</div>`}`;
  }
};
Ri.styles = Ce`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let jt = Ri;
gs([
  I()
], jt.prototype, "value");
gs([
  I({ attribute: !1 })
], jt.prototype, "errors");
gs([
  N()
], jt.prototype, "loaded");
gs([
  N()
], jt.prototype, "failed");
customElements.define("yaac-code-editor", jt);
var Qh = Object.defineProperty, ce = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && Qh(e, t, s), s;
};
const Gt = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, Us = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, Fs = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, Bi = class Bi extends Ge {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.liveInputs = {}, this.typeActions = !1, this.codePolicy = null, this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.hexDraft = null, this.fields = [], this.onKey = (e) => {
      e.stopPropagation(), e.key === "Escape" ? this.close() : e.key === "Enter" && (e.ctrlKey || e.metaKey || !this.multiline(e.composedPath()[0])) && (e.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = _o(this.entry, this.block.params);
    const e = this.block.params, t = {};
    for (const o of this.fields) {
      const r = Object.prototype.hasOwnProperty.call(e, o.key), a = r ? e[o.key] : o.default;
      o.kind === "bool" ? t[o.key] = !!a : o.kind === "json" ? t[o.key] = r ? bo(a) : "" : o.kind === "optional" ? t[o.key] = a == null ? "" : o.type === "BOOL" ? String(!!a) : ct(a) : o.kind === "number" ? t[o.key] = r ? ct(a) : "" : t[o.key] = String(a ?? "");
    }
    this.raw = t;
    const n = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(e, o.key));
    this.fields.some((o) => o.kind === "json") && mc().then(() => {
      const o = { ...this.raw };
      for (const r of n) o[r.key] === JSON.stringify(e[r.key]) && (o[r.key] = bo(e[r.key]));
      this.raw = o;
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1;
    const s = this.entry.code;
    if (s) {
      this.code = String(e.code ?? this.entry.params.code ?? ""), this.portsBefore = wc("ports" in e ? e : this.entry.params, s.reserved), this.ports = this.portsBefore;
      const o = ea(s, e.limits);
      this.limits = Object.fromEntries(Object.entries(o).map(([r, a]) => [r, String(a)]));
      for (const r of this.portsBefore.in) r.name in e && (t[r.name] = this.rawConst(r, e[r.name]));
      this.raw = t;
    }
    this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  /** Enter inserts a line break here instead of applying (text areas, the code editor). */
  multiline(e) {
    return e instanceof HTMLTextAreaElement || e instanceof HTMLElement && e.isContentEditable;
  }
  /** Fields shown now: for code blocks the constants of the edited inputs. */
  currentFields() {
    if (!this.entry.code) return this.fields;
    const e = ui(this.entry, { ports: $n(this.ports) });
    return _o(e, {}).filter((t) => t.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((e) => e.from !== void 0 && this.wired.has(e.from)).map((e) => e.name)) : this.wired;
  }
  rawConst(e, t) {
    return e.type === "BOOL" ? !!t : t == null ? "" : e.type === "DATA" ? JSON.stringify(t) : e.type === "TEXT" ? String(t) : ct(t);
  }
  parsed() {
    return this.currentFields().map((e) => ({ f: e, r: Oo(e, this.rawOf(e)) }));
  }
  apply(e = !1) {
    var u, h;
    const t = this.parsed();
    if (t.some(({ r: p }) => !p.ok) || this.idProblem() || this.codeProblems()) return;
    const n = this.entry.code, s = n ? this.limitValues() : {};
    if (n && !e && Oc(n, this.block.params.limits, s)) {
      this.confirmLimits = !0;
      return;
    }
    const o = Rt in this.block.params ? { [Rt]: this.block.params[Rt] } : {};
    n && (o.code = this.code, o.ports = $n(this.ports), o.limits = Jt(n, s));
    const r = this.wiredNow();
    for (const { f: p, r: y } of t)
      p.input && r.has(p.key) ? p.key in this.block.params && (o[p.key] = this.block.params[p.key]) : y.ok && y.value !== void 0 && (o[p.key] = y.value);
    const a = {};
    for (const [p, y] of Object.entries(this.expose)) {
      const g = {};
      (u = y.name) != null && u.trim() && (g.name = y.name.trim()), (h = y.unit) != null && h.trim() && (g.unit = y.unit.trim()), a[p] = g;
    }
    const c = {};
    for (const [p, y] of Object.entries(this.hand)) (y.on || y.ha) && (c[p] = { on: y.on, value: y.value, ha: !!y.ha });
    const d = { id: this.blockId.trim(), params: o, comment: this.comment.trim(), expose: a, hand: c };
    this.entry.retain && (d.retain = this.retain), n && (d.portMap = Ec(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: d }));
  }
  idProblem() {
    const e = this.blockId.trim();
    return e === this.block.id || !this.idError ? null : this.idError(e);
  }
  renderId() {
    if (!this.idError) return v`${this.block.id}`;
    const e = this.idProblem();
    return v`<input type="text" class="id ${e ? "bad" : ""}" .value=${this.blockId} size=${Math.max(4, this.blockId.length)}
      spellcheck="false" title=${e ?? l("Block id (click to rename)")} aria-label=${l("Block id (click to rename)")}
      @pointerdown=${(t) => t.stopPropagation()} @input=${(t) => this.blockId = t.target.value} />`;
  }
  close() {
    this.dispatchEvent(new CustomEvent("close"));
  }
  set(e, t) {
    this.raw = { ...this.raw, [e]: t };
  }
  renderInput(e, t) {
    var c;
    const n = this.rawOf(e), s = e.input && this.wiredNow().has(e.key), o = (d) => this.set(e.key, d.target.value), r = (d) => this.set(e.key, d.detail.value);
    if (e.kind === "entity")
      return v`<yaac-entity-picker .value=${String(n)} .states=${this.states} .entityRole=${Dh(this.entry, e.key)}
        @change=${(d) => this.set(e.key, d.detail.value)}></yaac-entity-picker>`;
    if (e.kind === "bool")
      return v`<label class="check"><input type="checkbox" .checked=${!!n} ?disabled=${s}
        @change=${(d) => this.set(e.key, d.target.checked)} />${l(n ? "1 (on)" : "0 (off)")}</label>`;
    if (e.kind === "choice")
      return v`<select .value=${String(n)} @change=${o}>
        ${e.meta.options.map((d) => v`<option value=${d} ?selected=${d === String(n)}>${d}</option>`)}</select>`;
    if (e.kind === "optional" && e.type === "BOOL")
      return v`<select .value=${String(n)} @change=${o}>
        <option value="" ?selected=${n === ""}>${l("empty: hold last value")}</option>
        <option value="false" ?selected=${n === "false"}>${l("0 (off)")}</option>
        <option value="true" ?selected=${n === "true"}>${l("1 (on)")}</option></select>`;
    if (this.entry.category === "ref" && e.key === "name")
      return v`<yaac-combo placeholder=${l("e.g. setpoint_living")} .value=${String(n)} .options=${this.refNames} @change=${r}></yaac-combo>`;
    if (e.kind === "text" && ((c = e.meta.suggest) != null && c.length))
      return v`<yaac-combo .value=${String(n)} .options=${e.meta.suggest} @change=${r}></yaac-combo>`;
    if (e.kind === "text" && e.key === "PROGRAM") {
      const d = Xh(String(n)), u = (p, y, g) => this.set(e.key, Hs(d.map((f, b) => b === p ? { ...f, [y]: g } : f))), h = (p, y, g, f) => v`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${f}" placeholder=${g} .value=${d[p][y]} @change=${(b) => u(p, y, b.target.value)} />`;
      return v`<div class="program">
        ${d.map(
        (p, y) => v`<div class="prow">
            ${h(y, "days", l("daily"), "7em")} ${h(y, "time", "06:00", "4.5em")} = ${h(y, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(e.key, Hs(d.filter((g, f) => f !== y)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(e.key, Hs([...d, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${t ? v`<input type="text" class="bad" .value=${String(n)} @input=${o} />` : z}
      </div>`;
    }
    if (e.kind === "text" && e.key === "attribute") {
      const d = String(this.raw.entity_id ?? "");
      return v`<yaac-combo .value=${String(n)} placeholder=${l("empty = state")} .options=${Uh(this.states, d)} @change=${r}></yaac-combo>`;
    }
    const a = e.kind === "optional" ? l("empty: hold last value") : e.kind === "number" || e.kind === "json" ? l("Default {value}", { value: ct(e.default) }) : "";
    return e.kind === "json" ? v`<textarea rows=${Math.min(10, Math.max(2, String(n).split(`
`).length + 1))} spellcheck="false" class=${t ? "bad" : ""} .value=${String(n)} placeholder=${s ? l("wired") : a}
        ?disabled=${s} @input=${o}></textarea>` : v`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} inputmode=${e.kind === "text" ? "text" : "decimal"}
      .value=${String(n)} placeholder=${s ? l("wired") : a} ?disabled=${s} @input=${o} />`;
  }
  renderField(e, t) {
    const n = e.meta.unit ? v` <span class="unit">[${e.meta.unit}]</span>` : z;
    return v`<div class="row">
      <label title=${e.key}>${Me(this.entry, e.key)}${n}</label>
      <div>
        ${this.renderInput(e, t)}
        ${t ? v`<div class="err">${t}</div>` : z}
        ${e.desc || e.type === "DATA" || e.type === "TEXT" ? v`<div class="help">${e.desc || (e.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${e.input && this.wiredNow().has(e.key) ? ` · ${l("wired")}` : ""}</div>` : z}
      </div>
    </div>`;
  }
  setExpose(e, t) {
    const n = { ...this.expose };
    t ? n[e] = t : delete n[e], this.expose = n;
  }
  /** Outputs published as HA sensors: checkbox, optional name and unit (unit only for numbers). */
  renderExpose() {
    const e = Object.entries(this.entry.outputs).filter(([, n]) => ls(n));
    if (!e.length || this.entry.type.startsWith("OUT_")) return z;
    const t = (n, s, o) => {
      var r;
      return v`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((r = this.expose[n]) == null ? void 0 : r[s]) ?? ""} placeholder=${o}
      @input=${(a) => this.setExpose(n, { ...this.expose[n], [s]: a.target.value })} />`;
    };
    return v`<h3>${l("Expose as HA sensor")}</h3>
      ${e.map(([n, s]) => {
      const o = n in this.expose;
      return v`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(r) => this.setExpose(n, r.target.checked ? {} : null)} />${Me(this.entry, n)}</label>
          <div>
            ${o ? v`${t(n, "name", l("Name (empty = plan, block, output)"))}
                  ${s === "BOOL" ? z : t(n, "unit", l("Unit, e.g. °C"))}
                  <div class="help">${s === "BOOL" ? "binary_sensor" : "sensor"}, ${l("entity ID follows the name")}</div>` : v`<div class="help">${s}</div>`}
          </div>
        </div>`;
    })}`;
  }
  setHand(e, t) {
    const n = this.entry.outputs[e], s = this.hand[e] ?? { on: !1, value: n === "BOOL" ? !1 : 0, ha: !1 };
    this.hand = { ...this.hand, [e]: { ...s, ...t } };
  }
  /** Keep the state (timer, latch, ramp ...) across a Home Assistant restart; only blocks with a state. */
  renderRetain() {
    return this.entry.retain ? v`<h3>${l("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(e) => this.retain = e.target.checked} />${l("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? l("Continues where it stopped (time while HA is off does not count)") : l("Starts from scratch after a restart")}</div>` : z;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const e = Object.entries(this.entry.outputs).filter(([, t]) => ls(t));
    return e.length ? v`<h3>${l("Manual mode")}</h3>
      ${e.map(([t, n]) => {
      const s = this.hand[t], o = n === "BOOL" ? v`<label class="check"><input type="checkbox" .checked=${!!(s != null && s.value)}
                @change=${(r) => this.setHand(t, { value: r.target.checked })} />${l("Manual value 1")}</label>` : v`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(s == null ? void 0 : s.value) === null || (s == null ? void 0 : s.value) === void 0 ? "" : String(s.value)} placeholder=${l("Manual value")}
                @input=${(r) => {
        const a = parseFloat(r.target.value);
        this.setHand(t, { value: Number.isFinite(a) ? a : 0 });
      }} />`;
      return v`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(s != null && s.on)}
            @change=${(r) => this.setHand(t, { on: r.target.checked })} />${Me(this.entry, t)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(s != null && s.ha)}
              @change=${(r) => this.setHand(t, { ha: r.target.checked })} />${l("Controllable in HA")}</label>
            <div class="help">${s != null && s.on ? l("Output is at the manual value") : l("Automatic")}${s != null && s.ha ? ` · ${l("switch “… Manual” + {kind} “… Manual value”", { kind: n === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : z;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const e = (t) => {
      const n = this.liveInputs[t];
      if (this.wired.has(t) && typeof n == "number") return n;
      const s = this.fields.find((a) => a.key === t), o = s ? Oo(s, this.raw[t]) : null, r = o != null && o.ok && typeof o.value == "number" ? o.value : Number((s == null ? void 0 : s.default) ?? 0);
      return Number.isFinite(r) ? r : 0;
    };
    return { x0: e("IN_MIN"), x1: e("IN_MAX"), y0: e("OUT_MIN"), y1: e("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const e = this.liveInputs.IN;
    return v`<h3>${l("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof e == "number" ? e : void 0}></yaac-scale-chart>
      <div class="help">${l("Hover over the chart: IN → OUT.")} ${typeof e == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /**
   * COLOR/RGBWW: picker and hex code (R/G/B) and a slider plus number field per channel; all write the raw
   * channel constants. The big swatch shows the mixed colour (RGBWW: the approximated light).
   */
  renderMixer(e, t) {
    const n = this.wiredNow(), s = this.entry.input_defaults, o = fd(this.raw, n, this.liveInputs, s, t), r = fs(o, t), a = vi(o, t), c = In(o.slice(0, 3).map((f) => f ?? 0)), d = t.channels.every((f) => n.has(f)), u = yi.every((f) => n.has(f)), h = this.hexDraft ?? fa(o) ?? "", p = this.hexDraft !== null && !gi(this.hexDraft), y = (f, b = null) => {
      this.hexDraft = b, f && (this.raw = f);
    }, g = (f, b) => {
      const m = n.has(f), w = o[b], x = m ? void 0 : e.get(f);
      return v`<div class="mix-row">
        <label for="mix-${f}" title=${f}>${Me(this.entry, f)}</label>
        <input id="mix-${f}" type="range" min="0" max=${jn(f, t)} step="1" class="ch-${f}" .value=${String(w ?? 0)} ?disabled=${m}
          aria-label=${Me(this.entry, f)} @input=${($) => y(bi(this.raw, n, f, Number($.target.value), t))} />
        <input type="text" inputmode="numeric" class="num ${x ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${Me(this.entry, f)} ?disabled=${m}
          .value=${m ? w === null ? "" : String(w) : String(this.raw[f] ?? "")}
          placeholder=${m ? "–" : ct(s[f])} title=${m ? l("wired") : l("Default {value}", { value: ct(s[f]) })}
          @input=${($) => y(md(this.raw, n, f, $.target.value, t))} />
        <span class="help">${m ? w === null ? l("wired") : `${l("wired")} · ${l("live")}` : z}</span>
        ${x ? v`<div class="err">${x}</div>` : z}
      </div>`;
    };
    return v`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${r ? "" : "unknown"}" style=${r ? `background:${r};color:${ma(r)}` : ""}
            title=${t.type === Ln ? l("Approximation of the light (RGB, white channels and brightness)") : ""}>${a ?? "?"}</div>
          <input type="color" .value=${c} ?disabled=${u} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(f) => y(Po(this.raw, n, f.target.value))} />
          <input type="text" class="hex ${p ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${h} ?disabled=${u}
            @input=${(f) => {
      const b = f.target.value;
      y(Po(this.raw, n, b), b);
    }}
            @change=${() => {
      p || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${t.channels.map(g)}</div>
        <div class="help">${d ? l("All channels are wired: the color comes from the inputs.") : t.channels.some((f) => n.has(f)) ? l("Only the unwired channels are set here; wired channels follow their wire.") : t.type === Ln ? l("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? Ih(this.states, this.raw) : null;
  }
  render() {
    const e = this.entry, t = this.parsed(), n = new Map(t.map(({ f: d, r: u }) => [d.key, u.ok ? void 0 : u.error])), s = this.fields.filter((d) => !d.input), o = this.fields.filter((d) => d.input), r = this.idProblem(), a = this.wiredNow(), c = !!r || this.codeProblems() || t.some(({ f: d, r: u }) => !u.ok && !(d.input && a.has(d.key)));
    return v`
      <div class="card ${e.code ? "wide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(d) => d.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${e.color}">${e.symbol}</span>
          <div><h2>${e.title}</h2><div class="sub">${this.renderId()} · ${e.type}</div></div>
        <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${e.desc ? v`<p class="desc">${e.desc}</p>` : z}
          ${r ? v`<p class="err">${r}</p>` : z}
          ${this.blockId.trim() !== this.block.id && !r && Object.keys(this.block.expose ?? {}).length ? v`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : z}
          ${this.warning() ? v`<p class="warn">${this.warning()}</p>` : z}
          ${e.code ? this.renderCode() : z}
          ${s.length ? v`<h3>${l("Parameters")}</h3>${s.map((d) => this.renderField(d, n.get(d.key)))}` : z}
          ${mt(e.type) ? this.renderMixer(n, mt(e.type)) : z}
          ${o.length && !mt(e.type) ? v`<h3>${l("Constants at inputs")}</h3>${o.map((d) => this.renderField(d, n.get(d.key)))}` : z}
          ${e.type === "SCALE" ? this.renderScale() : z}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${e.type === "NOTE" ? l("Text") : e.type === "FRAME" ? l("Title") : l("Comment")}</h3>
          <textarea rows=${e.type === "NOTE" ? 6 : 2}
            placeholder=${e.type === "NOTE" ? l("Text of the note") : e.type === "FRAME" ? l("e.g. Outdoor temperature") : l("Shown below the block")} .value=${this.comment}
            @input=${(d) => this.comment = d.target.value}></textarea>
        </div>
        <footer>
          ${this.typeActions && e.type === "FRAME" ? v`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : z}
          ${this.typeActions && Ee(e.type) ? v`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : z}
          <button @click=${() => this.close()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${c} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
        ${this.confirmLimits ? this.renderLimitConfirm() : z}
      </div>`;
  }
  // -- Python code block ---------------------------------------------------------
  limitValues() {
    return Object.fromEntries(Object.entries(this.limits).map(([e, t]) => [e, Number(t.trim().replace(",", "."))]));
  }
  /** Ports, limits or code length are not acceptable (Apply is disabled). */
  codeProblems() {
    const e = this.entry.code;
    if (!e) return !1;
    const t = this.limitValues();
    return $o(e, t).size || Rs(this.ports, e.reserved).size || this.ports.in.length > t.ports || this.ports.out.length > t.ports ? !0 : ko(this.code) > t.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(e) {
    this.ports = e, this.code = sa(this.code, $n(e));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(e, t) {
    const n = $c(this.ports, e, t);
    n !== this.ports && (this.ports = n, this.code = Bc(this.code, $n(n), e, n[e][n[e].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(e, t) {
    var o;
    const n = this.nameBefore;
    this.nameBefore = null;
    const s = (o = this.ports[e][t]) == null ? void 0 : o.name;
    !n || !s || n === s || Rs(this.ports, this.entry.code.reserved).has(`${e}:${t}`) || (this.code = Pc(this.code, n, s));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(e, t, n) {
    const s = this.ports[e][t];
    if (e === "in" && s.name in this.raw && (n.name !== void 0 && n.name !== s.name || n.type && n.type !== s.type)) {
      const o = { ...this.raw };
      (!n.type || n.type === s.type) && (o[n.name] = o[s.name]), delete o[s.name], this.raw = o;
    }
    this.setPorts(Sc(this.ports, e, t, n));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(e) {
    return this.raw[e.key] ?? (e.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const e = { code: this.code, ports: $n(this.ports), limits: Jt(this.entry.code, this.limitValues()) };
        this.checkErrors = (await this.codeCheck(e)).errors;
      } catch (e) {
        this.checkErrors = [String(e.message ?? e)];
      } finally {
        this.checking = !1;
      }
    }
  }
  renderPortRow(e, t, n, s) {
    var u;
    const o = this.entry.code, r = this.ports[e], a = (h) => this.changePort(e, n, h), c = e === "in" && t.invalid === "default", d = (h) => {
      const p = Ac(t.type, h);
      a({ default: p.ok ? p.value : h });
    };
    return v`<div class="prow port-row">
      <input type="text" class="pname ${s === "name" || s === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${t.name} @input=${(h) => a({ name: h.target.value.trim() })}
        @focus=${() => this.nameBefore = t.name} @change=${() => this.finishRename(e, n)} />
      <select aria-label=${l("Type")} .value=${t.type} @change=${(h) => a({ type: h.target.value })}>
        ${o.types.map((h) => v`<option value=${h} ?selected=${h === t.type}>${h}</option>`)}
      </select>
      ${e === "in" ? v`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${t.invalid ?? "skip"}
            @change=${(h) => a({ invalid: h.target.value })}>
            ${o.invalid.map((h) => {
      var p;
      return v`<option value=${h} ?selected=${h === (t.invalid ?? "skip")}>${((p = Us[h]) == null ? void 0 : p.call(Us)) ?? h}</option>`;
    })}
          </select>` : z}
      ${c ? v`<input type="text" class="pdef ${s === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${_c(t.type, t.default)}
            @change=${(h) => d(h.target.value)} />` : z}
      <button type="button" title=${l("Move up")} ?disabled=${n === 0} @click=${() => this.setPorts(xo(this.ports, e, n, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${n === r.length - 1} @click=${() => this.setPorts(xo(this.ports, e, n, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts(kc(this.ports, e, n))}>✕</button>
      ${s ? v`<div class="err">${((u = Fs[s]) == null ? void 0 : u.call(Fs)) ?? s}</div>` : z}
    </div>`;
  }
  renderPorts(e) {
    const t = this.entry.code, n = this.limitValues().ports || t.limits.ports, s = Rs(this.ports, t.reserved), o = this.ports[e];
    return v`<h3>${l(e === "in" ? "Inputs" : "Outputs")}</h3>
      ${o.map((r, a) => this.renderPortRow(e, r, a, s.get(`${e}:${a}`)))}
      ${o.length > n ? v`<div class="err">${l("At most {n}", { n })}</div>` : z}
      <button type="button" class="port-add" ?disabled=${o.length >= n} @click=${() => this.addPortTo(e, n)}>
        + ${l(e === "in" ? "Input" : "Output")}</button>`;
  }
  renderLimits() {
    const e = this.entry.code, t = this.limitValues(), n = $o(e, t), s = Object.keys(Jt(e, t)).length;
    return v`<details class="limits" ?open=${s > 0 || n.size > 0}>
      <summary>${l("Limits")}${s ? ` (${l("{n} changed", { n: s })})` : ""}</summary>
      ${Object.keys(e.limits).map((o) => {
      var a;
      const r = n.get(o);
      return v`<div class="row">
          <label>${((a = Gt[o]) == null ? void 0 : a.call(Gt)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${r ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${r ? v`<div class="err">${r === "below" ? l("Must not be below the time per run") : l("{min} to {max}", { min: e.min[o], max: e.max[o] })}</div>` : z}
            <div class="help">${l("Default {value}", { value: e.limits[o] })} · ${l("max. {n}", { n: e.max[o] })}</div>
          </div>
        </div>`;
    })}
      <button type="button" @click=${() => this.limits = Object.fromEntries(Object.entries(e.limits).map(([o, r]) => [o, String(r)]))}>${l("Reset to defaults")}</button>
    </details>`;
  }
  renderCode() {
    const e = this.entry.code, t = this.codePolicy, n = this.limitValues(), s = ko(this.code), o = Cc(this.checkErrors ?? []), r = () => this.renderRoot.querySelector("yaac-code-editor");
    return v`
      ${t && !t.code ? v`<p class="warn">${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : z}
      ${t != null && t.imports ? v`<p class="warn">${l("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : z}
      <h3>${l("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((a) => a.line > 0)}
        @change=${(a) => {
      this.code = a.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${s > (n.chars || e.limits.chars) ? "err" : "help"}>${l("{n} of {max} characters", { n: s, max: n.chars || e.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? v`<span class="ok">${l("No problems found")}</span>` : z}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? l("Checking…") : l("Check")}</button>
      </div>
      ${o.length ? v`<ul class="code-errors">${o.map(
      (a) => v`<li class="err">${a.line ? v`<a href="#" @click=${(c) => {
        var d;
        c.preventDefault(), (d = r()) == null || d.goto(a.line);
      }}>${l("line {n}", { n: a.line })}</a>: ${Se(a.text)}` : Se(a.text)}</li>`
    )}</ul>` : z}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const e = this.entry.code, t = Jt(e, this.limitValues()), n = Object.entries(t).map(([s, o]) => {
      var r;
      return `${((r = Gt[s]) == null ? void 0 : r.call(Gt)) ?? s}: ${o} (${l("default")} ${e.limits[s]})`;
    });
    return v`<div class="confirm" role="alertdialog" aria-label=${l("Change the limits?")}>
      <div class="confirm-card">
        <h3>${l("Change the limits?")}</h3>
        <ul>${n.map((s) => v`<li>${s}</li>`)}</ul>
        <p>${l("Higher limits let a faulty or slow block hold up Home Assistant for longer; lower ones switch it off sooner. The checks are no sandbox.")}</p>
        <footer>
          <button @click=${() => this.confirmLimits = !1}>${l("Back")}</button>
          <button class="primary" @click=${() => {
      this.confirmLimits = !1, this.apply(!0);
    }}>${l("Apply with these limits")}</button>
        </footer>
      </div>
    </div>`;
  }
  firstUpdated() {
    var e;
    (e = this.renderRoot.querySelector(".card")) == null || e.focus();
  }
};
Bi.styles = Ft;
let oe = Bi;
ce([
  I({ attribute: !1 })
], oe.prototype, "block");
ce([
  I({ attribute: !1 })
], oe.prototype, "entry");
ce([
  I({ attribute: !1 })
], oe.prototype, "wired");
ce([
  I({ attribute: !1 })
], oe.prototype, "refNames");
ce([
  I({ attribute: !1 })
], oe.prototype, "states");
ce([
  I({ attribute: !1 })
], oe.prototype, "idError");
ce([
  I({ attribute: !1 })
], oe.prototype, "liveInputs");
ce([
  I({ type: Boolean })
], oe.prototype, "typeActions");
ce([
  I({ attribute: !1 })
], oe.prototype, "codePolicy");
ce([
  I({ attribute: !1 })
], oe.prototype, "codeCheck");
ce([
  N()
], oe.prototype, "code");
ce([
  N()
], oe.prototype, "ports");
ce([
  N()
], oe.prototype, "limits");
ce([
  N()
], oe.prototype, "checkErrors");
ce([
  N()
], oe.prototype, "checking");
ce([
  N()
], oe.prototype, "confirmLimits");
ce([
  N()
], oe.prototype, "raw");
ce([
  N()
], oe.prototype, "comment");
ce([
  N()
], oe.prototype, "blockId");
ce([
  N()
], oe.prototype, "expose");
ce([
  N()
], oe.prototype, "hand");
ce([
  N()
], oe.prototype, "retain");
ce([
  N()
], oe.prototype, "hexDraft");
customElements.define("yaac-block-dialog", oe);
var eu = Object.defineProperty, kt = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && eu(e, t, s), s;
};
const zi = class zi extends Ge {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.groups = [], this.onKey = (e) => {
      e.stopPropagation(), e.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : e.key === "Enter" && (e.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: Ut(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const e = this.values;
    if (Object.keys(To(e)).length) return;
    const t = { ...e, enabled: this.saved && e.enabled };
    this.dispatchEvent(new CustomEvent("apply", { detail: t }));
  }
  render() {
    const e = To(this.values), t = (n) => (s) => n(s.target.value);
    return v`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e.name ? "bad" : ""} .value=${this.name} @input=${t((n) => this.name = n)} />
            ${e.name ? v`<div class="err">${e.name}</div>` : z}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(Ye)} .value=${this.group} .options=${this.groups}
              @change=${(n) => this.group = n.detail.value}></yaac-combo></div></div>
          <div class="row"><label>${l("Mode")}</label><div>
            <select .value=${this.mode} @change=${t((n) => this.mode = n)}>
              <option value="event" ?selected=${this.mode === "event"}>${l("Event")}</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>${l("Cycle")}</option>
            </select>
            <div class="help">${this.mode === "event" ? l("Evaluates only when an input changes or a timer block wakes up.") : l("Evaluates the whole plan at a fixed interval.")}</div></div></div>
          ${this.mode === "cycle" ? v`<div class="row"><label>${l("Cycle time")} <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${e.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${t((n) => this.cycle = n)} />
                ${e.cycle_ms ? v`<div class="err">${e.cycle_ms}</div>` : z}</div></div>` : z}
          <div class="row"><label>${l("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(n) => this.enabled = n.target.checked} />${l("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? l("Takes effect on the next save.") : l("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
        </div>
        <footer>
          <button @click=${() => this.dispatchEvent(new CustomEvent("close"))}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${Object.keys(e).length > 0} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var e;
    (e = this.renderRoot.querySelector("input")) == null || e.focus();
  }
};
zi.styles = Ft;
let je = zi;
kt([
  I({ attribute: !1 })
], je.prototype, "plan");
kt([
  I({ type: Boolean })
], je.prototype, "saved");
kt([
  N()
], je.prototype, "name");
kt([
  N()
], je.prototype, "mode");
kt([
  N()
], je.prototype, "cycle");
kt([
  N()
], je.prototype, "enabled");
kt([
  N()
], je.prototype, "group");
kt([
  I({ attribute: !1 })
], je.prototype, "groups");
customElements.define("yaac-plan-dialog", je);
var tu = Object.defineProperty, Un = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && tu(e, t, s), s;
};
const Li = class Li extends Ge {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (e) => {
      e.stopPropagation(), e.key === "Escape" ? this.requestClose() : e.key === "Enter" && (e.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(Sn)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(e) {
    const t = e ? this.links.filter((n) => this.picked.has(Sn(n))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: t }));
  }
  toggle(e, t) {
    const n = new Set(this.picked);
    t ? n.add(Sn(e)) : n.delete(Sn(e)), this.picked = n;
  }
  where(e) {
    const t = e.sheet_name || e.sheet;
    return e.plan_id === this.planId ? `${t} · ${e.block_id}` : `${e.plan_name} / ${t} · ${e.block_id}`;
  }
  render() {
    return v`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Rename reference")} @pointerdown=${(e) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Rename reference")}</h2>
          <div class="sub">${this.from} → ${this.to}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="help">${l("These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):")}</div>
          ${this.links.map(
      (e) => v`<label class="check"><input type="checkbox" .checked=${this.picked.has(Sn(e))}
              @change=${(t) => this.toggle(e, t.target.checked)} />${this.where(e)}</label>`
    )}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button @click=${() => this.apply(!1)}>${l("Only this block")}</button>
          <button class="primary" ?disabled=${!this.picked.size} @click=${() => this.apply(!0)}>${l("Rename selected")}</button>
        </footer>
      </div>`;
  }
};
Li.styles = Ft;
let xt = Li;
Un([
  I()
], xt.prototype, "from");
Un([
  I()
], xt.prototype, "to");
Un([
  I()
], xt.prototype, "planId");
Un([
  I({ attribute: !1 })
], xt.prototype, "links");
Un([
  N()
], xt.prototype, "picked");
const Sn = (i) => `${i.plan_id}/${i.block_id}`;
customElements.define("yaac-ref-rename-dialog", xt);
var nu = Object.defineProperty, vs = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && nu(e, t, s), s;
};
const Wn = 140, Vn = 30, Ii = class Ii extends Ge {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (e) => {
      e.stopPropagation(), e.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = ch(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  setRow(e, t) {
    this.rows = { ...this.rows, [e]: t };
  }
  setField(e, t, n) {
    const s = this.rows[e];
    this.setRow(e, { ...s, raw: { ...s.raw, [t]: n } });
  }
  apply() {
    const e = Io(this.inputs, this.rows);
    Object.keys(e.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: e.signals }));
  }
  renderInput(e) {
    const t = this.rows[e.id] ?? { kind: "", raw: {} }, n = t.kind ? Aa(t.kind, e.type, t.raw) : null, s = (n == null ? void 0 : n.errors) ?? {}, o = n && !Object.keys(s).length ? th(n.spec, e.type, Is(n.spec)) : null;
    return v`<div class="sig">
      <div class="head">
        <div class="name">${e.id} <span class="src">${e.source ? `(${e.source})` : ""} · ${e.type}</span></div>
        ${o ? v`<svg width=${Wn} height=${Vn} viewBox="0 0 ${Wn} ${Vn}" role="img"
              aria-label=${l("Preview over {span}", { span: Bt(Is(n.spec)) })}>
              <title>${l("Preview over {span}", { span: Bt(Is(n.spec)) })}</title>
              ${L`<rect width=${Wn} height=${Vn} rx="4"></rect><path d=${nh(o, Wn, Vn)}></path>`}</svg>` : z}
        <select aria-label=${l("Signal of {id}", { id: e.id })}
          @change=${(r) => this.setRow(e.id, dh(t, r.target.value, e.type))}>
          <option value="" ?selected=${!t.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${ys(e.type).map((r) => v`<option value=${r} ?selected=${t.kind === r}>${Ea(r)}</option>`)}
        </select>
      </div>
      ${t.kind ? v`<div class="fields">
            ${Object.entries(t.raw).map(([r, a]) => {
      const c = Jd(r), d = c === "s" && typeof a == "string" ? Number(a.replace(",", ".")) : NaN;
      return v`<label class="field">
                <span>${Zd(r)}${c ? v` <span class="hint">[${c}]</span>` : z}</span>
                ${typeof a == "boolean" ? v`<span class="check"><input type="checkbox" .checked=${a}
                      @change=${(u) => this.setField(e.id, r, u.target.checked)} />${l(a ? "on" : "off")}</span>` : v`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${s[r] ? "bad" : ""} .value=${a}
                      @input=${(u) => this.setField(e.id, r, u.target.value)} />`}
                ${s[r] ? v`<span class="err">${s[r]}</span>` : v`<span class="hint">${Number.isFinite(d) && d >= 60 ? Bt(d) : ""}</span>`}
              </label>`;
    })}
          </div>` : z}
    </div>`;
  }
  render() {
    const e = Object.keys(Io(this.inputs, this.rows).errors).length > 0;
    return v`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Test signals")} @pointerdown=${(t) => t.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Test signals")}</h2>
          <div class="sub">${l("Inputs follow a synthetic signal instead of their history")}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <p class="desc">${this.mode === "sim" ? l("In the simulation an input with a signal follows it over the simulated time, counted from the start of the simulation. Saved with the plan; the running plan ignores it.") : l("In the backtest an input with a signal uses it instead of its history, counted from the start of the range. Saved with the plan; the running plan ignores it.")}</p>
          ${this.inputs.length ? this.inputs.map((t) => this.renderInput(t)) : v`<p class="desc">${l("The plan has no number or on/off inputs.")}</p>`}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${e} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
      </div>`;
  }
};
Ii.styles = [
  Ft,
  Ce`
      .card { width: min(720px, calc(100% - 32px)); }
      .sig { display: flex; flex-direction: column; gap: 6px; padding: 8px 0; border-bottom: 1px solid var(--yaac-border); }
      .sig:last-child { border-bottom: none; }
      .head { display: flex; align-items: center; gap: 10px; }
      .head .name { flex: 1; min-width: 0; font-size: 13px; font-weight: 600; overflow-wrap: anywhere; }
      .head .name .src { color: var(--yaac-muted); font-weight: 400; }
      .head select { width: 140px; flex: 0 0 auto; }
      .head svg { flex: 0 0 auto; }
      .head svg path { fill: none; stroke: var(--yaac-accent); stroke-width: 1.5; }
      .head svg rect { fill: var(--yaac-surface-2); }
      .fields { display: flex; flex-wrap: wrap; gap: 6px 10px; padding-left: 2px; }
      .field { display: flex; flex-direction: column; gap: 2px; width: 110px; font-size: 12px; }
      .field input[type="text"] { height: 30px; }
      .field .check { height: 30px; }
      .field .hint { color: var(--yaac-muted); font-size: 11px; min-height: 13px; }
      .field .err { margin-top: 0; font-size: 11px; }
    `
];
let Ht = Ii;
vs([
  I({ attribute: !1 })
], Ht.prototype, "inputs");
vs([
  I({ attribute: !1 })
], Ht.prototype, "signals");
vs([
  I()
], Ht.prototype, "mode");
vs([
  N()
], Ht.prototype, "rows");
customElements.define("yaac-signal-dialog", Ht);
const Ho = 50;
function en(i) {
  var t;
  const e = (t = i.sim) == null ? void 0 : t.scenarios;
  return Array.isArray(e) ? e.filter((n) => n && typeof n.name == "string") : [];
}
function su(i, e, t) {
  const n = { name: e, overrides: structuredClone(t) }, s = i.findIndex((o) => o.name === e);
  return s < 0 ? [...i, n] : i.map((o, r) => r === s ? n : o);
}
function iu(i, e) {
  return i.filter((t) => t.name !== e);
}
function ou(i) {
  const e = new Set(i.map((n) => n.name));
  let t = i.length + 1;
  for (; e.has(l("Scenario {n}", { n: t })); ) t++;
  return l("Scenario {n}", { n: t });
}
function Uo(i, e) {
  return e.trim() ? !i.some((t) => t.name === e) && i.length >= Ho ? l("At most {n} scenarios per plan", { n: Ho }) : "" : l("Enter a name");
}
function Ca(i) {
  const e = i.overrides.length;
  if (!e) return l("No changes");
  const t = Math.max(...i.overrides.map((n) => Number(n.dt) || 0));
  return l("{n} changes within +{time}", { n: e, time: Bt(t) });
}
function ru(i) {
  return i.overrides.map((e) => `+${Bt(e.dt)}  ${Fo[e.kind] ? l(Fo[e.kind]) : e.kind} ${e.key}${e.kind === "release" ? "" : ` = ${JSON.stringify(e.value)}`}`);
}
const Fo = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal"
};
function Ws(i, e) {
  return e && en(i).some((t) => t.name === e) ? e : "";
}
class au {
  constructor(e) {
    this.scenarios = e, this.label = l("Scenarios");
  }
  do(e) {
    this.before = e.plan.sim === void 0 ? void 0 : structuredClone(e.plan.sim);
    const t = { ...e.plan.sim ?? {} };
    delete t.scenarios;
    const n = this.scenarios.length ? { ...t, scenarios: structuredClone(this.scenarios) } : t;
    Object.keys(n).length ? e.plan.sim = n : delete e.plan.sim;
  }
  undo(e) {
    this.before === void 0 ? delete e.plan.sim : e.plan.sim = structuredClone(this.before);
  }
}
var lu = Object.defineProperty, Ei = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && lu(e, t, s), s;
};
const Di = class Di extends Ge {
  constructor() {
    super(...arguments), this.scenarios = [], this.canSave = !1, this.name = "", this.onKey = (e) => {
      e.stopPropagation(), e.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = ou(this.scenarios), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  save() {
    const e = this.name.trim();
    !this.canSave || Uo(this.scenarios, e) || this.dispatchEvent(new CustomEvent("save", { detail: { name: e } }));
  }
  render() {
    const e = this.name.trim(), t = Uo(this.scenarios, e), n = this.scenarios.some((s) => s.name === e);
    return v`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Scenarios")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Scenarios")}</h2>
          <div class="sub">${l("Hand changes a simulation or backtest applies at their time after the start")}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <h3>${l("Save the simulation as a scenario")}</h3>
          ${this.canSave ? v`<div class="save">
                  <input type="text" .value=${this.name} aria-label=${l("Name")} class=${t ? "bad" : ""}
                    @input=${(s) => this.name = s.target.value}
                    @keydown=${(s) => {
      s.key === "Enter" && (s.preventDefault(), this.save());
    }} />
                  <button class="primary" ?disabled=${!!t} @click=${() => this.save()}>${l(n ? "Replace" : "Save")}</button>
                </div>
                ${t ? v`<div class="err">${t}</div>` : ""}
                <div class="help">${l("Takes the hand changes of the running simulation (inputs, forces, parameters, signals) with their time since the start. Save the plan to keep the scenario.")}</div>` : v`<div class="help">${l("Start a simulation and change inputs, forces or parameters by hand to record a scenario.")}</div>`}
          <h3>${l("Scenarios of the plan")}</h3>
          ${this.scenarios.length ? this.scenarios.map(
      (s) => v`<div class="item" title=${ru(s).join(`
`)}>
                  <div class="what"><b>${s.name}</b><span>${Ca(s)}</span></div>
                  <button title=${l("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: s.name } }))}>${l("Delete")}</button>
                </div>`
    ) : v`<div class="help">${l("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
Di.styles = [
  Ft,
  Ce`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `
];
let hn = Di;
Ei([
  I({ attribute: !1 })
], hn.prototype, "scenarios");
Ei([
  I({ type: Boolean })
], hn.prototype, "canSave");
Ei([
  N()
], hn.prototype, "name");
customElements.define("yaac-scenario-dialog", hn);
function Ke(i) {
  return Array.isArray(i) ? `[${i.map(Ke).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((e) => i[e] !== void 0).sort().map((e) => `${JSON.stringify(e)}:${Ke(i[e])}`).join(",")}}` : JSON.stringify(i);
}
const Wo = /* @__PURE__ */ new Set(["x", "y", "sheet"]), cu = ["name", "group", "mode", "cycle_ms", "sheets"];
function Vo(i, e) {
  return Object.fromEntries(Object.entries(i).filter(([t]) => !e.has(t)));
}
const Ko = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}${i.delay ? "~" : ""}`;
function du(i, e) {
  const t = new Map(i.blocks.map((b) => [b.id, b])), n = new Map(e.blocks.map((b) => [b.id, b])), s = [...n.keys()].filter((b) => !t.has(b)), o = [...t.keys()].filter((b) => !n.has(b)), r = [], a = [];
  for (const [b, m] of t) {
    const w = n.get(b);
    w && (Ke(Vo(m, Wo)) !== Ke(Vo(w, Wo)) ? r.push(b) : Ke(m) !== Ke(w) && a.push(b));
  }
  const c = new Map(i.wires.map((b) => [Ko(b), b])), d = new Map(e.wires.map((b) => [Ko(b), b])), u = [...d.keys()].filter((b) => !c.has(b)).length, h = [...c.keys()].filter((b) => !d.has(b)).length, p = [...c].filter(([b, m]) => d.has(b) && Ke(m) !== Ke(d.get(b))).length, y = cu.filter((b) => Ke(i[b] ?? (b === "group" ? "" : null)) !== Ke(e[b] ?? (b === "group" ? "" : null))), g = s.length + o.length + r.length + u + h + y.length, f = a.length + p;
  return {
    blocksAdded: s,
    blocksRemoved: o,
    blocksChanged: r,
    blocksMoved: a,
    wiresAdded: u,
    wiresRemoved: h,
    wiresRerouted: p,
    settings: y,
    layoutOnly: !g && f > 0,
    same: !g && !f
  };
}
function hu(i) {
  if (i.same) return l("No differences");
  if (i.layoutOnly) return l("Only the layout differs");
  const e = [], t = [
    i.blocksAdded.length ? `+${i.blocksAdded.length}` : "",
    i.blocksRemoved.length ? `−${i.blocksRemoved.length}` : "",
    i.blocksChanged.length ? l("{n} changed", { n: i.blocksChanged.length }) : ""
  ].filter(Boolean);
  t.length && e.push(`${l("Blocks")}: ${t.join(" ")}`);
  const n = [i.wiresAdded ? `+${i.wiresAdded}` : "", i.wiresRemoved ? `−${i.wiresRemoved}` : ""].filter(Boolean);
  return n.length && e.push(`${l("Wires")}: ${n.join(" ")}`), i.settings.length && e.push(l("Plan settings")), (i.blocksMoved.length || i.wiresRerouted) && e.push(l("layout")), e.join(" · ");
}
function uu(i) {
  switch (i) {
    case "save":
      return l("Saved");
    case "tune":
      return l("Changed online");
    case "hand":
      return l("Manual mode");
    case "meta":
      return l("Renamed or moved");
    case "restore":
      return l("Restored");
    case "delete":
      return l("Deleted");
    default:
      return "";
  }
}
function pu(i) {
  return i < 1e3 ? `${i} B` : i < 1e6 ? `${(i / 1e3).toFixed(i < 1e4 ? 1 : 0)} kB` : `${(i / 1e6).toFixed(1)} MB`;
}
var fu = Object.defineProperty, gn = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && fu(e, t, s), s;
};
function cs(i) {
  return i ? new Date(i * 1e3).toLocaleString(Ya(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const ji = class ji extends Ge {
  constructor() {
    super(...arguments), this.planId = "", this.planName = "", this.viewing = 0, this.data = null, this.error = "", this.onKey = (e) => {
      e.stopPropagation(), e.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.addEventListener("keydown", this.onKey), this.load();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  async load() {
    try {
      this.data = await this.api.planHistory(this.planId);
    } catch (e) {
      this.error = e.message;
    }
  }
  emit(e, t) {
    this.dispatchEvent(new CustomEvent(e, { detail: { rev: t } }));
  }
  what(e) {
    const t = uu(e.kind);
    return v`${t || "—"}${e.restored_from !== void 0 ? v` <span class="tag">${l("from revision {rev}", { rev: e.restored_from })}</span>` : z}
      ${e.note ? v`<div class="note">${e.note}</div>` : z}`;
  }
  row(e) {
    return v`<tr class=${this.viewing === e.rev ? "on" : ""}>
      <td class="num">${e.rev}</td>
      <td>${cs(e.ts)}</td>
      <td>${e.user ?? "—"}</td>
      <td class="what">${this.what(e)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: e.summary.blocks, w: e.summary.wires, s: e.summary.sheets })}>
        ${e.summary.blocks} / ${e.summary.wires}</td>
      <td class="num">${pu(e.size)}</td>
      <td class="act">
        <button @click=${() => this.emit("show", e.rev)}>${l("Show")}</button>
        <button @click=${() => this.emit("restore", e.rev)}>${l("Restore")}</button>
      </td>
    </tr>`;
  }
  render() {
    const e = this.data, t = e == null ? void 0 : e.current;
    return v`
      <div class="card wide" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Versions")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Versions")}</h2><div class="sub">${this.planName || this.planId}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${this.error ? v`<div class="err">${this.error}</div>` : e ? v`<table>
                  <thead><tr><th>${l("Rev.")}</th><th>${l("Time")}</th><th>${l("User")}</th><th>${l("Type of change")}</th>
                    <th title=${l("Blocks / wires")}>${l("Blocks / wires")}</th><th>${l("Size")}</th><th></th></tr></thead>
                  <tbody>
                    ${t ? v`<tr class="cur"><td class="num">${t.rev}</td><td>${cs(t.ts)}</td><td>${t.user ?? "—"}</td>
                          <td class="what">${this.what(t)}</td><td></td><td></td><td class="act"><span class="tag">${l("current")}</span></td></tr>` : z}
                    ${e.revisions.map((n) => this.row(n))}
                  </tbody>
                </table>
                ${e.revisions.length ? z : v`<p class="desc">${l("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${l("Restoring saves the old version as a new revision, so it can be undone.")}</p>` : v`<p class="desc">${l("Loading…")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
ji.styles = [
  Ft,
  Ce`
      table { width: 100%; border-collapse: collapse; font-size: 13px; }
      th { text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase;
        color: var(--yaac-muted); padding: 4px 6px; border-bottom: 1px solid var(--yaac-border); }
      td { padding: 6px; border-bottom: 1px solid var(--yaac-border); vertical-align: top; }
      td.num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
      td.what .note { color: var(--yaac-muted); font-size: 12px; }
      tr.cur td { background: color-mix(in srgb, var(--yaac-accent) 8%, transparent); }
      tr.on td { background: color-mix(in srgb, var(--yaac-accent) 16%, transparent); }
      td.act { white-space: nowrap; text-align: right; }
      td.act button { padding: 4px 10px; }
      .tag { font-size: 11px; color: var(--yaac-muted); }
    `
];
let st = ji;
gn([
  I({ attribute: !1 })
], st.prototype, "api");
gn([
  I()
], st.prototype, "planId");
gn([
  I()
], st.prototype, "planName");
gn([
  I({ type: Number })
], st.prototype, "viewing");
gn([
  N()
], st.prototype, "data");
gn([
  N()
], st.prototype, "error");
customElements.define("yaac-history-dialog", st);
function bs(i, e) {
  const t = i.filter((s) => s.type === ie).map((s) => ({ id: s.id, r: et(s, K(e, s)) })).sort((s, o) => s.r.w * s.r.h - o.r.w * o.r.h), n = /* @__PURE__ */ new Map();
  for (const s of i) {
    const o = et(s, K(e, s)), r = t.find((a) => a.id !== s.id && hi(a.r, o));
    r && n.set(s.id, r.id);
  }
  return n;
}
function ln(i, e, t) {
  const n = [...t].map((o) => i.find((r) => r.id === o && r.type === ie)).filter((o) => !!o).map((o) => ({ id: o.id, r: et(o, K(e, o)) })), s = /* @__PURE__ */ new Set();
  for (const o of i) {
    const r = et(o, K(e, o));
    n.some((a) => a.id !== o.id && hi(a.r, r)) && s.add(o.id);
  }
  return s;
}
const En = (i) => i.type === ie && i.params.collapsed === !0;
function Ta(i, e, t, n) {
  return {
    type: `${ie}:${i.id}`,
    category: "area",
    symbol: "",
    color: mu,
    doc: "",
    title: "",
    desc: "",
    port_desc: {},
    inputs: Object.fromEntries(e.map((s) => [s.name, s.type])),
    outputs: Object.fromEntries(t.map((s) => [s.name, s.type])),
    params: {},
    input_defaults: {},
    meta: {},
    box: n
  };
}
const mu = "#78909c", qo = (i) => (i.comment ?? "").split(/\r?\n/)[0].trim();
function Go(i, e, t, n) {
  return e.filter((s) => n.test(s.type) && t.get(s.id) === i.id).sort((s, o) => s.y - o.y || s.x - o.x);
}
const tn = (i, e, t) => `${i}|${e}|${t}`;
function yu(i, e) {
  const t = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, n = i.filter(En);
  if (!n.length) return t;
  t.hidden = ln(i, e, n.map((o) => o.id));
  const s = bs(i, e);
  for (const o of n) {
    if (t.hidden.has(o.id)) continue;
    const r = Go(o, i, s, vt), a = Go(o, i, s, bt), c = (w) => String(w.params.name ?? "") || w.id, d = (w) => Math.max(0, ...w.map((x) => c(x).length)), u = Rn(o.params), h = Math.max(u.w, Gs + 40, se((d(r) + d(a)) * 7 + 40, O), se(qo(o).length * 7 + 50, O)), p = Oe + Math.max(r.length, a.length, 1) * we, y = (w) => Oe + w * we + we / 2, g = [
      ...r.map((w, x) => ({ name: w.id, dir: "in", x: 0, y: y(x) })),
      ...a.map((w, x) => ({ name: w.id, dir: "out", x: h, y: y(x) }))
    ], f = Object.fromEntries([...r, ...a].map((w) => [w.id, c(w)])), b = (w) => {
      var x;
      return ((x = K(e, w)) == null ? void 0 : x.inputs.IN) ?? "REAL";
    }, m = Ta(
      o,
      r.map((w) => ({ name: w.id, type: b(w) })),
      a.map((w) => ({ name: w.id, type: b(w) })),
      { w: h, h: p, ports: g, labels: f, collapsed: !0, area: u }
    );
    m.symbol = qo(o), t.stand.set(o.id, { block: { id: o.id, type: m.type, x: o.x, y: o.y, params: {} }, entry: m });
    for (const w of r)
      t.shown.set(tn(w.id, "IN", "in"), { id: o.id, port: w.id }), t.real.set(tn(o.id, w.id, "in"), { id: w.id, port: "IN" });
    for (const w of a)
      t.shown.set(tn(w.id, "OUT", "out"), { id: o.id, port: w.id }), t.real.set(tn(o.id, w.id, "out"), { id: w.id, port: "OUT" });
  }
  return t;
}
function gu(i, e, t, n) {
  const s = (c, d) => t.filter((u) => c.test(u.type)).flatMap((u) => {
    const h = ue(u, K(n, u)).find((p) => p.dir === d);
    return h ? [{ name: u.id, dir: d, x: d === "in" ? 0 : e.width, y: h.y - i.y, type: K(n, u).inputs.IN }] : [];
  }).sort((u, h) => u.y - h.y), o = s(vt, "in"), r = s(bt, "out"), a = Ta(i, o, r, {
    w: e.width,
    h: e.height,
    ports: [...o, ...r].map(({ name: c, dir: d, x: u, y: h }) => ({ name: c, dir: d, x: u, y: h }))
  });
  return { block: { id: i.id, type: a.type, x: i.x, y: i.y, params: {} }, entry: a };
}
const vu = /^(IN_|OUT_|REF_|NET_)|^FORECAST$/, Pa = /^[A-Za-z0-9_]+$/, Xo = 2 * O, Na = (i) => vt.test(i.type) || bt.test(i.type), ii = (i, e) => i.y - e.y || i.x - e.x;
function Jo(i, e) {
  const t = i.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", n = new Set(e);
  if (!n.has(t)) return t;
  let s = 2;
  for (; n.has(`${t}_${s}`); ) s++;
  return `${t}_${s}`;
}
function Ra(i, e, t, n) {
  const s = [];
  for (const o of i)
    vu.test(o.type) ? s.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !n.has(o.id) && Object.keys(o.expose ?? {}).length ? s.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !n.has(o.id) && Object.keys(o.hand ?? {}).length && s.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !e.length && !t.length && s.push(l("A block type needs at least one area input or output"));
  for (const o of [e, t]) {
    const r = o.map((c) => String(c.params.name ?? "").trim());
    r.some((c) => !c) && s.push(l("Every area connection needs a name"));
    const a = [...new Set(r.filter((c, d) => c && r.indexOf(c) !== d))];
    a.length && s.push(l("Connection names used twice: {names}", { names: a.join(", ") }));
  }
  return s;
}
function Zo(i, e, t) {
  const n = structuredClone(i);
  return delete n.sheet, delete n.expose, delete n.hand, n.x += e, n.y += t, n;
}
function bu(i, e, t) {
  const n = structuredClone(i);
  return n.x != null && (n.x += e), n.xa != null && (n.xa += e), n.xb != null && (n.xb += e), n.y != null && (n.y += t), n;
}
function Yo(i, e, t) {
  var w;
  const n = i.block(e);
  if ((n == null ? void 0 : n.type) !== ie) return { type: { ...t, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const s = i.plan.blocks, o = ln(s, i.catalog, [e]), r = bs(s, i.catalog), a = s.filter((x) => r.get(x.id) === e && Na(x)), c = a.filter((x) => vt.test(x.type)).sort(ii), d = a.filter((x) => bt.test(x.type)).sort(ii), u = new Set(a.map((x) => x.id)), h = s.filter((x) => o.has(x.id)), p = Ra(h, c, d, u), y = new Set(c.map((x) => x.id)), g = new Set(d.map((x) => x.id));
  for (const x of i.plan.wires) {
    const $ = o.has(x.from[0]), k = o.has(x.to[0]);
    $ !== k && (k && !(y.has(x.to[0]) && x.to[1] === "IN") && p.push(l("Wire {from} → {to} enters the area outside its connections", { from: x.from.join("."), to: x.to.join(".") })), $ && !(g.has(x.from[0]) && x.from[1] === "OUT") && p.push(l("Wire {from} → {to} leaves the area outside its connections", { from: x.from.join("."), to: x.to.join(".") })));
  }
  t.name.trim() || p.push(l("Name missing")), Pa.test(t.id) || p.push(l("Id: only letters, digits and _"));
  const f = Xo - Math.round(n.x / O) * O, b = Xo - Math.round(n.y / O) * O;
  return { type: {
    id: t.id,
    name: t.name.trim(),
    desc: ((w = t.desc) == null ? void 0 : w.trim()) ?? "",
    rev: 0,
    inputs: c.map((x) => x.id),
    outputs: d.map((x) => x.id),
    blocks: [Zo(n, f, b), ...h.map((x) => Zo(x, f, b))],
    wires: i.plan.wires.filter((x) => o.has(x.from[0]) && o.has(x.to[0])).map((x) => bu(x, f, b))
  }, problems: p };
}
function wu(i, e, t) {
  var y, g, f, b;
  const n = i.block(e), s = ln(i.plan.blocks, i.catalog, [e]), o = /* @__PURE__ */ new Set([e, ...s]), r = i.newId(Lt(t.id)), a = { id: r, type: Lt(t.id), x: n.x, y: n.y, params: {} }, c = [];
  for (const m of t.inputs) (g = (y = i.block(m)) == null ? void 0 : y.neg) != null && g.includes("IN") && c.push(m);
  c.length && (a.neg = c);
  for (const m of t.outputs) {
    const w = i.block(m);
    (f = w == null ? void 0 : w.expose) != null && f.OUT && ((a.expose ?? (a.expose = {}))[m] = structuredClone(w.expose.OUT)), (b = w == null ? void 0 : w.hand) != null && b.OUT && ((a.hand ?? (a.hand = {}))[m] = structuredClone(w.hand.OUT));
  }
  n.sheet && (a.sheet = n.sheet);
  const d = new Set(t.inputs), u = new Set(t.outputs), h = [];
  for (const m of i.plan.wires) {
    const w = o.has(m.from[0]), x = o.has(m.to[0]);
    w !== x && (x && d.has(m.to[0]) && h.push({ from: m.from, to: [r, m.to[0]], ...m.delay ? { delay: !0 } : {} }), w && u.has(m.from[0]) && h.push({ from: [r, m.from[0]], to: m.to, ...m.delay ? { delay: !0 } : {} }));
  }
  const p = i.plan.blocks.filter((m) => o.has(m.id)).map((m) => m.id);
  return { cmd: new Zt([new ra(p), new as([a], h)], l("Replace area with block")), id: r };
}
const xu = (i) => `${$t}${i}`;
function Ba(i) {
  const e = Nr(xu(i.id), i.name);
  return e.rev = i.rev, e.blocks = structuredClone(i.blocks), e.wires = structuredClone(i.wires), e;
}
function $u(i, e, t) {
  const n = Ba(i), s = /* @__PURE__ */ new Set();
  for (const o of n.blocks)
    i.inputs.includes(o.id) && (t.has(o.id) ? s.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(e.params, o.id) && (o.params = { ...o.params, IN: e.params[o.id] }));
  return { plan: n, fed: s };
}
function ku(i, e, t) {
  const n = i.blocks.map((g) => {
    const f = structuredClone(g);
    return delete f.sheet, f;
  }), s = bs(n, e), o = n.filter((g) => g.type === ie && !s.has(g.id)), r = o.length === 1 ? o[0].id : void 0, a = n.filter((g) => Na(g) && (!s.has(g.id) || s.get(g.id) === r)), c = (g, f) => {
    const b = new Set(f.map((w) => w.id)), m = g.filter((w) => b.has(w));
    return [...m, ...f.filter((w) => !m.includes(w.id)).sort(ii).map((w) => w.id)];
  }, d = a.filter((g) => vt.test(g.type)), u = a.filter((g) => bt.test(g.type)), h = new Set(a.map((g) => g.id)), p = Ra(n, d, u, h);
  n.some((g) => g.type === Lt(t.id)) && p.push(l("A block type cannot contain itself"));
  for (const g of n)
    h.has(g.id) && (delete g.expose, delete g.hand);
  return { type: {
    id: t.id,
    name: i.name.trim() || t.name,
    desc: t.desc ?? "",
    rev: t.rev,
    inputs: c(t.inputs, d),
    outputs: c(t.outputs, u),
    blocks: n,
    wires: structuredClone(i.wires)
  }, problems: p };
}
function Su(i, e) {
  return [
    ...Object.entries(i.plans).map(([n, s]) => `• ${l("Plan")} ${e(n)}: ${s[0] ?? ""}`),
    ...Object.entries(i.types).map(([n, s]) => `• ${l("Block type")} ${n}: ${s[0] ?? ""}`)
  ].join(`
`);
}
var Mu = Object.defineProperty, Ue = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && Mu(e, t, s), s;
};
const Hi = class Hi extends Ge {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (e) => {
      e.stopPropagation(), e.key === "Escape" ? this.requestClose() : e.key === "Enter" && !(e.composedPath()[0] instanceof HTMLTextAreaElement) && (e.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || Jo(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : Pa.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
  }
  errors() {
    const e = { id: this.newId, name: this.name.trim() };
    return this.mode === "area" ? this.problems(e) : e.name ? [] : [l("Name missing")];
  }
  apply() {
    if (this.idError() || this.errors().length) return;
    const e = { id: this.newId, name: this.name.trim(), desc: this.text.trim(), replace: this.replace };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const e = this.idError(), t = this.errors(), n = this.mode === "area", s = l(n ? "Save area as block type" : "Block type settings");
    return v`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${s} @pointerdown=${(o) => o.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${s}</h2>${n ? z : v`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = Jo(this.name, this.taken));
    }} />
            <div class="help">${l("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${n ? v`<div class="row"><label>${l("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${e ? v`<div class="err">${e}</div>` : v`<div class="help">${l("Cannot be changed later.")}</div>`}</div></div>` : z}
          <div class="row"><label>${l("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${n ? v`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${l("Replace the area with the new block")}</label>
                <div class="help">${l("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? v`<div class="row"><label>${l("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : z}
          ${t.length ? v`<div class="err">${t.map((o) => v`<div>• ${o}</div>`)}</div>` : z}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${!!e || t.length > 0} @click=${() => this.apply()}>${l(n ? "Save" : "Apply")}</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var e;
    (e = this.renderRoot.querySelector("input")) == null || e.focus();
  }
};
Hi.styles = Ft;
let Ae = Hi;
Ue([
  I()
], Ae.prototype, "mode");
Ue([
  I()
], Ae.prototype, "typeId");
Ue([
  I()
], Ae.prototype, "typeName");
Ue([
  I()
], Ae.prototype, "desc");
Ue([
  I({ attribute: !1 })
], Ae.prototype, "taken");
Ue([
  I({ attribute: !1 })
], Ae.prototype, "problems");
Ue([
  I({ attribute: !1 })
], Ae.prototype, "usedBy");
Ue([
  N()
], Ae.prototype, "name");
Ue([
  N()
], Ae.prototype, "newId");
Ue([
  N()
], Ae.prototype, "text");
Ue([
  N()
], Ae.prototype, "replace");
customElements.define("yaac-type-dialog", Ae);
function za(i, e) {
  const t = new Set(e);
  return {
    yaac: 1,
    blocks: structuredClone(i.plan.blocks.filter((n) => t.has(n.id))),
    wires: structuredClone(i.plan.wires.filter((n) => t.has(n.from[0]) && t.has(n.to[0])))
  };
}
function Eu(i) {
  try {
    const e = JSON.parse(i);
    return e && e.yaac === 1 && Array.isArray(e.blocks) && Array.isArray(e.wires) ? { ...e, blocks: pi(e.blocks) } : null;
  } catch {
    return null;
  }
}
function Qo(i, e, t, n) {
  const s = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), r = e.blocks.filter((d) => i.catalog.has(d.type)).map((d) => {
    const u = i.newId(d.type, s);
    return s.add(u), o.set(d.id, u), { ...structuredClone(d), id: u, x: d.x + t, y: d.y + n };
  }), a = e.wires.filter((d) => o.has(d.from[0]) && o.has(d.to[0])).map((d) => ({ ...d, from: [o.get(d.from[0]), d.from[1]], to: [o.get(d.to[0]), d.to[1]] })), c = new as(r, a);
  return c.label = l("Paste"), c;
}
function Au(i, e, t, n) {
  const s = za(i, e), o = Math.min(...s.blocks.map((a) => a.x)), r = Math.min(...s.blocks.map((a) => a.y));
  for (const a of s.blocks)
    a.x -= o, a.y -= r, delete a.sheet, delete a.hand;
  return { id: n, name: t.trim(), blocks: s.blocks, wires: s.wires };
}
function _u(i, e) {
  const t = `snip_${i.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, n = new Set(e);
  let s = t;
  for (let o = 2; n.has(s); o++) s = `${t}_${o}`;
  return s;
}
const er = 1600, Ou = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0, centre: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0, centre: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0, centre: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0, centre: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], Cu = 2, Tu = O, Pu = 2 * O, Nu = 4, Ru = 5 * O, Bu = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), tr = /^(OUT_|REF_OUT_|AREA_OUT_)/;
function Vs(i, e, t, n, s = /* @__PURE__ */ new Set(), o = Tu) {
  var le, ve;
  const r = new Map(i.map((S) => [S.id, S])), a = (S) => {
    const P = r.get(S);
    return xe(K(t.catalog, P), P.params, P.comment);
  }, c = new Map(i.map((S) => [S.id, Ur(S, a(S.id).w)])), d = (S) => c.get(S).ext, u = (S) => Object.keys(He(K(t.catalog, r.get(S)), r.get(S).params)), h = new Map(
    i.map((S) => {
      const P = new Set(u(S.id).filter((H) => !s.has(`${S.id}.${H}`)));
      return [S.id, Yc(S, K(t.catalog, S), P)];
    })
  ), p = (S) => Math.max(d(S), h.get(S)), y = new Map(i.map((S) => [S.id, []])), g = new Map(i.map((S) => [S.id, []]));
  for (const S of e)
    S.from[0] !== S.to[0] && ((le = y.get(S.to[0])) == null || le.push(S), (ve = g.get(S.from[0])) == null || ve.push(S));
  for (const [S, P] of y) {
    const H = u(S);
    P.sort((W, D) => H.indexOf(W.to[1]) - H.indexOf(D.to[1]));
  }
  const f = (S) => !y.get(S).length, b = new Map(i.map((S) => [S.id, []])), m = /* @__PURE__ */ new Map(), w = (S) => {
    m.set(S, 1);
    for (const P of g.get(S)) {
      const H = P.to[0];
      m.get(H) !== 1 && (b.get(S).includes(H) || b.get(S).push(H), m.has(H) || w(H));
    }
    m.set(S, 2);
  }, x = [...i].sort((S, P) => S.y - P.y || S.x - P.x);
  x.forEach((S) => f(S.id) && !m.has(S.id) && w(S.id)), x.forEach((S) => !m.has(S.id) && w(S.id));
  const $ = new Map(i.map((S) => [S.id, /* @__PURE__ */ new Set()]));
  for (const [S, P] of b) for (const H of P) $.get(H).add(S);
  const k = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Map();
  let R = 0;
  const V = (S, P) => {
    k.set(S, P);
    const H = y.get(S).filter((C) => $.get(S).has(C.from[0])), W = H.filter((C) => !k.has(C.from[0])), D = (C) => !(n.skipControl && Bu.has(C.to[1]));
    let _ = W.find((C) => D(C) && !f(C.from[0])) ?? W.find(D) ?? W.find((C) => !f(C.from[0]));
    _ && new Set(W.slice(0, W.indexOf(_)).map((C) => C.from[0])).size >= Cu && (_ = W.find(D) ?? _), _ && (B.set(S, _), V(_.from[0], P));
    for (const C of H) k.has(C.from[0]) || V(C.from[0], R++);
  }, he = x.filter((S) => tr.test(S.type) || !g.get(S.id).length && !f(S.id));
  for (const S of he) k.has(S.id) || V(S.id, R++);
  for (const S of x) k.has(S.id) || V(S.id, R++);
  const pe = (S) => new Set(y.get(S).filter((P) => f(P.from[0])).map((P) => P.from.join("."))).size, ke = [], Te = /* @__PURE__ */ new Set(), me = (S) => {
    Te.add(S), b.get(S).forEach((P) => !Te.has(P) && me(P)), ke.push(S);
  };
  x.forEach((S) => !Te.has(S.id) && me(S.id)), ke.reverse();
  const M = /* @__PURE__ */ new Map();
  if (n.centre)
    for (let S = 0; S < R; S++) {
      const P = ke.find((H) => k.get(H) === S && !f(H));
      P && pe(P) >= Nu && M.set(S, P);
    }
  const E = new Set(M.values()), A = (S) => {
    const P = pe(S), H = E.has(S) ? Math.ceil((P - 1) / 2) : P - 1;
    return H >= 3 ? (H - 1) * O + Ru : 0;
  }, T = (S, P) => Math.ceil((a(S).w + Math.max(n.gap, d(S) + p(P) + 30, A(P))) / O) * O, U = (S) => tr.test(r.get(S).type) && !f(S), q = (S) => {
    const P = new Map(i.map((D) => [D.id, 0])), H = () => {
      for (const D of ke)
        for (const _ of b.get(D)) S.has(`${D}>${_}`) || P.set(_, Math.max(P.get(_), P.get(D) + T(D, _)));
    };
    H();
    for (let D = 0; !n.ragged && D < 8; D++) {
      const _ = [...new Set(P.values())].sort((j, ne) => j - ne), C = /* @__PURE__ */ new Map();
      for (let j = _.length - 1; j >= 0; j--) C.set(_[j], j + 1 < _.length && _[j + 1] - _[j] <= Pu ? C.get(_[j + 1]) : _[j]);
      if (_.every((j) => C.get(j) === j)) break;
      for (const [j, ne] of P) P.set(j, C.get(ne));
      H();
    }
    const W = Math.ceil(Math.max(0, ...i.filter((D) => !U(D.id)).map((D) => P.get(D.id) + a(D.id).w + n.gap)) / O) * O;
    for (const D of i) U(D.id) && P.set(D.id, Math.max(P.get(D.id), W));
    return { x: P, width: Math.max(0, ...i.map((D) => P.get(D.id) + a(D.id).w)) };
  };
  let te = q(/* @__PURE__ */ new Set());
  if (n.wrap && te.width > er) {
    const S = (W, D) => {
      for (const _ of $.get(W)) D.has(_) || (D.add(_), S(_, D));
      return D;
    }, P = /* @__PURE__ */ new Map();
    for (let W = 0; W < R; W++) {
      const D = /* @__PURE__ */ new Set();
      for (const j of i) k.get(j.id) === W && S(j.id, D);
      const _ = /* @__PURE__ */ new Set([W, ...[...D].filter((j) => !f(j)).map((j) => k.get(j))]), C = [];
      for (const [j, ne] of b) for (const Y of ne) _.has(k.get(j)) && !_.has(k.get(Y)) && C.push(`${j}>${Y}`);
      C.length && P.set([..._].sort().join(","), C);
    }
    const H = /* @__PURE__ */ new Set();
    for (let W = 0; W < 6 && te.width > er; W++) {
      let D = null;
      for (const _ of P.values()) {
        if (_.every((ne) => H.has(ne))) continue;
        const C = /* @__PURE__ */ new Set([...H, ..._]);
        if (i.some((ne) => $.get(ne.id).size && [...$.get(ne.id)].every((Y) => C.has(`${Y}>${ne.id}`)))) continue;
        const j = q(C);
        (!D || j.width < D.c.width) && (D = { links: _, c: j });
      }
      if (!D || D.c.width > te.width * 0.9) break;
      D.links.forEach((_) => H.add(_)), te = D.c;
    }
  }
  const J = te.x, re = (S, P, H) => {
    var W;
    return ((W = ue({ ...r.get(S), x: 0, y: 0 }, K(t.catalog, r.get(S))).find((D) => D.dir === P && D.name === H)) == null ? void 0 : W.y) ?? 0;
  }, ae = (S) => {
    const P = /* @__PURE__ */ new Map(), H = [];
    let W = 0;
    for (let D = 0; D < R; D++) {
      const _ = ke.filter((F) => k.get(F) === D);
      if (!_.length) continue;
      const C = /* @__PURE__ */ new Map();
      for (const F of _) {
        const ee = B.get(F);
        C.set(F, ee && C.has(ee.from[0]) ? C.get(ee.from[0]) + re(ee.from[0], "out", ee.from[1]) - re(F, "in", ee.to[1]) : 0);
      }
      for (const F of _) {
        let ee = 0;
        for (const Xe of y.get(F)) {
          const rt = Xe.from[0];
          if (Xe === B.get(F) || !C.has(rt) || rt === F) continue;
          const Ua = J.get(rt) + a(rt).w, Fa = J.get(F), xs = _.filter((Le) => Le !== rt && Le !== F && J.get(Le) < Fa && J.get(Le) + a(Le).w > Ua);
          if (!xs.length) continue;
          const $s = C.get(F) + re(F, "in", Xe.to[1]), Wa = xs.map((Le) => C.get(Le) - 16), Wi = xs.map((Le) => C.get(Le) + a(Le).h + c.get(Le).h);
          $s > Math.min(...Wa) && $s < Math.max(...Wi) && (ee = Math.max(ee, Math.max(...Wi) + Z - $s));
        }
        if (!ee) continue;
        ee = Math.ceil(ee / O) * O;
        const ze = /* @__PURE__ */ new Set([F]);
        for (const Xe of _) {
          const rt = B.get(Xe);
          rt && ze.has(rt.from[0]) && ze.add(Xe);
        }
        for (const Xe of ze) C.set(Xe, C.get(Xe) + ee);
      }
      const j = S.get(D) ?? 0;
      if (j)
        for (const F of _) f(F) || C.set(F, C.get(F) + j);
      const ne = Math.min(...C.values()), Y = _.map((F) => {
        const ee = a(F);
        return { id: F, x: J.get(F) - p(F), dy: C.get(F) - ne, w: ee.w + p(F) + d(F), h: ee.h + c.get(F).h };
      }), de = _.length === 1 && f(_[0]) ? _ : [], fe = (F) => Y.some(
        (ee) => H.some((ze) => ee.x < ze.x + ze.w + 30 && ze.x < ee.x + ee.w + 30 && F + ee.dy < ze.y + ze.h + (ze.src && de.length ? Math.min(o, n.vgap) : n.vgap) && ze.y < F + ee.dy + ee.h)
      );
      let Be = W;
      const ws = (F, ee) => P.get(ee).x - (J.get(F) + a(F).w) <= T(F, ee), Fe = de.flatMap((F) => g.get(F).filter((ee) => P.has(ee.to[0]) && !E.has(ee.to[0]) && ws(F, ee.to[0])).map((ee) => ({ id: F, w: ee })))[0], Wt = Fe && P.get(Fe.w.to[0]).y + re(Fe.w.to[0], "in", Fe.w.to[1]) - re(Fe.id, "out", Fe.w.from[1]) - (C.get(Fe.id) - ne);
      if (Wt !== void 0 && Wt >= W && !fe(Wt)) Be = Wt;
      else for (; fe(Be); ) Be += O;
      for (const F of Y)
        P.set(F.id, { x: F.x + p(F.id), y: Be + F.dy }), H.push({ x: F.x, y: Be + F.dy - 16, w: F.w, h: F.h + 16, src: f(F.id) });
      W = Be;
    }
    return P;
  };
  let ye = ae(/* @__PURE__ */ new Map());
  const ge = /* @__PURE__ */ new Map();
  for (const [S, P] of M) {
    const H = ye.get(P), W = y.get(P).filter((_) => f(_.from[0]) && ye.has(_.from[0])).map((_) => ye.get(_.from[0]).y + re(_.from[0], "out", _.from[1]) - H.y - re(P, "in", _.to[1])).sort((_, C) => _ - C), D = Math.round(W[W.length >> 1] / O) * O;
    D >= O && ge.set(S, D);
  }
  return ge.size && (ye = ae(ge)), ye;
}
function zu(i, e, t, n) {
  const s = new Map(i.map((u) => [u.id, { ...u, ...n.get(u.id) ?? {} }])), o = [];
  let r = 0, a = 0, c = 0;
  for (const u of e) {
    const h = s.get(u.from[0]), p = s.get(u.to[0]);
    if (!h || !p) continue;
    const y = ue(h, K(t.catalog, h)).find((f) => f.dir === "out" && f.name === u.from[1]), g = ue(p, K(t.catalog, p)).find((f) => f.dir === "in" && f.name === u.to[1]);
    !y || !g || (o.push({ x1: y.x, y1: y.y, x2: g.x, y2: g.y }), r += Math.abs(g.x - y.x) + Math.abs(g.y - y.y), Math.abs(g.y - y.y) > 1 && a++, g.x < y.x && c++);
  }
  let d = 0;
  for (let u = 0; u < o.length; u++)
    for (let h = u + 1; h < o.length; h++) {
      const p = o[u], y = o[h];
      Math.min(p.x2, y.x2) - Math.max(p.x1, y.x1) > 0 && (p.y1 - y.y1) * (p.y2 - y.y2) < 0 && d++;
    }
  return d * 1e3 + c * 500 + a * 40 + r / 10;
}
function nr(i, e, t, n = [], s) {
  const o = i.filter((m) => m.type !== gt);
  if (o.length < 2) return [];
  const r = new Set(o.map((m) => m.id)), a = new Map(o.map((m) => [m.id, m])), c = e.filter((m) => r.has(m.from[0]) && r.has(m.to[0])), d = (s == null ? void 0 : s.x) ?? Math.min(...i.map((m) => m.x)), u = i.filter((m) => m.type === gt).sort((m, w) => m.y - w.y || m.x - w.x), h = /* @__PURE__ */ new Map();
  let p = (s == null ? void 0 : s.y) ?? Math.min(...i.map((m) => m.y));
  for (const m of u)
    h.set(m.id, { x: se(d, O), y: se(p, O) }), p += xe(K(t.catalog, m), m.params, m.comment).h + 2 * Z;
  u.length && (p += 2 * Z), p = Math.ceil((p - Z) / O) * O + Z;
  const y = new Set(e.map((m) => `${m.to[0]}.${m.to[1]}`)), g = /* @__PURE__ */ new Set(), f = [], b = (m) => new Map([...m].map(([w, x]) => [w, Qn(a.get(w), x.x + d, x.y + p, t)]));
  for (const m of Ou) {
    let w = b(Vs(o, c, t, m, y));
    const x = La(w);
    if (g.has(x)) continue;
    g.add(x);
    let $;
    f.push({
      name: m.name,
      result: () => {
        if (!$) {
          const k = u.map((R) => ({ ...R, ...h.get(R.id) }));
          let B = Ks(w, o, c, t, k);
          if (B) {
            const R = b(Vs(o, c, t, m, y, m.vgap)), V = Ks(R, o, c, t, k);
            V < B && ([w, B] = [R, V]);
          }
          if (B) {
            const R = b(Vs(o, c, t, { ...m, ragged: !0 }, y)), V = Ks(R, o, c, t, k);
            V < B && ([w, B] = [R, V]);
          }
          for (const [R, V] of h) w.set(R, V);
          n.length && Du(w, i, n, t), $ = { name: m.name, pos: w, score: zu(o, c, t, w), left: B };
        }
        return $;
      }
    });
  }
  return f;
}
function sr(i, e) {
  if (!i.length || !i[0].result().left) return i;
  const t = i.filter((s) => e <= 60 || !s.name.endsWith("compact"));
  let n = t[0];
  for (const s of t)
    if (s.result().left < n.result().left && (n = s), !n.result().left) break;
  return [n, ...i.filter((s) => s !== n)];
}
const La = (i) => [...i].map(([e, t]) => `${e}:${t.x},${t.y}`).join(";"), Pt = 2 * O;
function Lu(i) {
  return { x: Math.ceil((i.x + Pt) / O) * O, y: i.y + Br + O };
}
function Iu(i, e, t, n) {
  const s = e.flatMap((a) => {
    const c = t.get(a.id);
    if (!c) return [];
    const d = { ...a, ...c }, u = K(n.catalog, a);
    return [et(d, u), ...Dn(d, u)].filter((h) => !!h);
  });
  if (!s.length) return { width: i.params.width, height: i.params.height };
  const o = Math.max(...s.map((a) => a.x + a.w)) + Pt, r = Math.max(...s.map((a) => a.y + a.h)) + Pt;
  return {
    width: Math.max(80, Math.ceil((o - i.x) / O) * O),
    height: Math.max(60, Math.ceil((r - i.y) / O) * O)
  };
}
function Du(i, e, t, n) {
  const s = (c) => {
    const d = K(n.catalog, c);
    return [et(c, d), ...Dn(c, d)].filter((u) => !!u);
  }, o = e.flatMap((c) => i.has(c.id) ? s({ ...c, ...i.get(c.id) }) : []).map((c) => ({ x: c.x - Pt, y: c.y - Pt, w: c.w + 2 * Pt, h: c.h + 2 * Pt })), r = t.flatMap(s);
  if (!o.length || !r.length) return;
  const a = (c, d) => !o.some((u) => r.some((h) => Jr({ ...u, x: u.x + c, y: u.y + d }, h)));
  for (let c = 0; c < 400; c++) {
    let d = null;
    for (let u = -c; u <= c; u++)
      for (const [h, p] of [[u, -c], [u, c], [-c, u], [c, u]])
        d && Math.hypot(h, p) >= Math.hypot(...d) || a(h * O, p * O) && (d = [h, p]);
    if (d) {
      for (const u of i.values())
        u.x += d[0] * O, u.y += d[1] * O;
      return;
    }
  }
}
function Qn(i, e, t, n) {
  const s = ue({ ...i, x: 0, y: 0 }, K(n.catalog, i))[0], o = s ? (s.y % O + O) % O : 0;
  return { x: se(e, O), y: se(t + o, O) - o };
}
function ju(i, e, t, n, s = []) {
  const o = new Map([...s, ...e].map((h) => [h.id, { ...h, ...i.get(h.id) }])), r = [], a = [];
  for (const h of t) {
    const p = o.get(h.from[0]), y = o.get(h.to[0]), g = p && ue(p, K(n.catalog, p)).find((b) => b.dir === "out" && b.name === h.from[1]), f = y && ue(y, K(n.catalog, y)).find((b) => b.dir === "in" && b.name === h.to[1]);
    g && f && (r.push({ a: g, b: f, net: `${h.from[0]}.${h.from[1]}` }), a.push([h.from[0], h.to[0]]));
  }
  const c = [...o.values()].flatMap((h) => Kr(h, K(n.catalog, h))), d = [...o.values()].map((h) => ({ id: h.id, r: { x: h.x, y: h.y, ...xe(K(n.catalog, h), h.params, h.comment) } })), u = [...o.values()].flatMap(
    (h) => Dn(h, K(n.catalog, h)).flatMap((p) => p ? [{ id: h.id, r: p }] : [])
  );
  return { routes: Gr(r, void 0, c).routes, nets: r.map((h) => h.net), ends: a, bodies: d, texts: u };
}
function Kn(i, e, t, n, s = []) {
  const { routes: o, nets: r, ends: a, bodies: c, texts: d } = ju(i, e, t, n, s), u = new Map(c.map((f) => [f.id, f.r])), h = [], p = (f) => {
    const b = o[f.n], [m, w] = a[f.n], x = b[0].y === f.c ? m : b[b.length - 1].y === f.c ? w : void 0;
    return x === void 0 ? void 0 : u.get(x);
  }, y = (f, b, m, w) => {
    if (f.dir === "v") {
      const [B, R] = [b.x + 0.5, Math.min(f.c, b.x) - 0.5];
      return { axis: "x", at: f.c, from: m ? B : R, why: w, alt: { axis: "x", at: f.c, from: m ? R : B, why: w } };
    }
    const x = p(f), $ = Math.min(f.c, b.y), k = (B) => {
      const R = x.x > b.x === B, V = b.x + (R === B ? 0.5 : -0.5);
      return R ? [V, 1 / 0] : [-1 / 0, V];
    };
    return m ? !x || x.y > b.y + 0.5 ? { axis: "y", at: f.c, from: b.y + 0.5, why: w } : x.y < b.y - 0.5 ? { axis: "y", at: f.c, from: b.y - 0.5, why: w } : { axis: "y", at: f.c, from: x.y - 0.5, xr: k(!0), why: w } : !x || x.y < $ - 0.5 ? { axis: "y", at: f.c, from: $ - 0.5, why: w } : x.y > b.y + 0.5 ? { axis: "y", at: f.c, from: b.y + 0.5, why: w } : { axis: "y", at: f.c, from: b.y - 0.5, xr: k(!1), why: w };
  }, g = (f, b) => f.dir === "h" ? f.c > b.y + b.h / 2 : f.c > b.x + b.w / 2;
  for (const f of sc(o, r, a, c, O)) h.push(y(f, f.r, g(f, f.r), `near ${f.id}`));
  for (const f of ic(o, d)) {
    const b = u.get(f.id);
    h.push(y(f, b, f.dir === "h" ? f.r.y >= b.y + b.h - 0.5 : g(f, b), `text ${f.id}`));
  }
  h.push(...Hu(o, r));
  for (const f of oc(o)) h.push({ axis: f.dir === "h" ? "y" : "x", at: f.c, from: f.c - 0.5, why: "off raster" });
  if (!h.length)
    for (const f of ac(o, r)) {
      const b = Math.min(f.corner, f.x) - 0.5;
      h.push({ axis: "x", at: b, from: b, cosmetic: !0, why: "tight" });
    }
  return h;
}
function Hu(i, e) {
  const t = (s) => `${s.dir}${s.c}|${s.lo}|${s.hi}`, n = new Set(fo(i, e).map(t));
  return fo(i, e, O).map((s) => {
    const o = s.dir === "v" ? s.c : s.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: n.has(t(s)) || void 0 };
  });
}
const qn = (i) => i.length + 1e3 * i.filter((e) => e.hard).length, Uu = 60, Fu = 10;
function Ks(i, e, t, n, s = []) {
  let o = 3;
  const r = (y) => `${y.axis}|${y.from}|${y.xr ?? ""}`, a = (y) => `${y.why}|${y.axis}`, c = /* @__PURE__ */ new Set(), d = (y) => new Map([...y].map(([g, f]) => [g, { ...f }])), u = /* @__PURE__ */ new Set();
  let h = { n: 1 / 0, pos: d(i), first: "", kind: "" }, p = 0;
  for (let y = 0; y < Uu; y++) {
    const g = (k) => [...i.values()].some((B) => B[k.axis] > k.from && (!k.xr || B.x > k.xr[0] && B.x < k.xr[1])), f = Kn(i, e, t, n, s).filter((k) => !u.has(r(k)) && (g(k) || k.alt && g(k.alt))), b = f.filter((k) => k.axis === "y").sort((k, B) => k.at - B.at), m = f.filter((k) => k.axis === "x").sort((k, B) => k.at - B.at), w = f.filter((k) => k.hard).sort((k, B) => k.at - B.at)[0] ?? b[0] ?? m[0];
    if (!w) return u.size ? qn(Kn(i, e, t, n, s)) : 0;
    const x = f.length + 1e3 * f.filter((k) => k.hard).length;
    if (w.cosmetic && o-- <= 0) {
      if (h.n >= x) return qn(f);
      for (const [k, B] of h.pos) i.set(k, B);
      return qn(Kn(i, e, t, n, s));
    }
    const $ = w.alt && c.has(a(w)) ? w.alt : w;
    if (x < h.n)
      h = { n: x, pos: d(i), first: r(w), kind: w.alt && !c.has(a(w)) ? a(w) : "" }, p = 0;
    else if (++p >= Fu) {
      for (const [k, B] of h.pos) i.set(k, { ...B });
      h.kind ? c.add(h.kind) : u.add(h.first), h = { n: 1 / 0, pos: d(i), first: "", kind: "" }, p = 0;
      continue;
    }
    for (const k of i.values()) k[$.axis] > $.from && (!$.xr || k.x > $.xr[0] && k.x < $.xr[1]) && (k[$.axis] += O);
  }
  if (h.n < 1 / 0) for (const [y, g] of h.pos) i.set(y, g);
  return qn(Kn(i, e, t, n, s));
}
const Gn = ["x", "y", "xa", "xb"];
class Wu {
  constructor(e, t = l("Arrange")) {
    this.pos = e, this.label = t, this.prev = /* @__PURE__ */ new Map(), this.prevWires = /* @__PURE__ */ new Map();
  }
  do(e) {
    for (const [t, n] of this.pos) {
      const s = e.block(t);
      s && (this.prev.set(t, { x: s.x, y: s.y }), s.x = n.x, s.y = n.y);
    }
    this.prevWires.clear();
    for (const t of e.plan.wires)
      if (!(!this.pos.has(t.from[0]) || !this.pos.has(t.to[0])) && Gn.some((n) => t[n] !== void 0)) {
        this.prevWires.set(t, Object.fromEntries(Gn.map((n) => [n, t[n]])));
        for (const n of Gn) delete t[n];
      }
  }
  undo(e) {
    for (const [t, n] of this.prev) {
      const s = e.block(t);
      s && Object.assign(s, n);
    }
    for (const [t, n] of this.prevWires) for (const s of Gn) n[s] !== void 0 && (t[s] = n[s]);
  }
}
class ir {
  constructor() {
    this.ids = /* @__PURE__ */ new Set();
  }
  has(e) {
    return this.ids.has(e);
  }
  /** Click semantics: plain click selects only ``id`` unless it is already selected; additive toggles. */
  click(e, t) {
    t ? this.ids.has(e) ? this.ids.delete(e) : this.ids.add(e) : this.ids.has(e) || (this.ids = /* @__PURE__ */ new Set([e]));
  }
  set(e, t = !1) {
    this.ids = t ? /* @__PURE__ */ new Set([...this.ids, ...e]) : new Set(e);
  }
  clear() {
    this.ids.clear();
  }
  /** Drop ids that no longer exist (after undo/delete). */
  prune(e) {
    const t = new Set(e);
    for (const n of [...this.ids]) t.has(n) || this.ids.delete(n);
  }
  get size() {
    return this.ids.size;
  }
  list() {
    return [...this.ids];
  }
}
const or = 0.2, rr = 4;
class Vu {
  constructor(e = 0, t = 0, n = 1) {
    this.x = e, this.y = t, this.scale = n;
  }
  toWorld(e) {
    return { x: (e.x - this.x) / this.scale, y: (e.y - this.y) / this.scale };
  }
  toScreen(e) {
    return { x: e.x * this.scale + this.x, y: e.y * this.scale + this.y };
  }
  pan(e, t) {
    this.x += e, this.y += t;
  }
  /** Zoom by ``factor`` keeping the world point under ``screen`` fixed. */
  zoomAt(e, t) {
    const n = this.toWorld(e);
    this.scale = Math.min(rr, Math.max(or, this.scale * t)), this.x = e.x - n.x * this.scale, this.y = e.y - n.y * this.scale;
  }
  /** Fit a world rectangle into a screen area with a margin. */
  fit(e, t, n, s = 40) {
    if (e.w <= 0 || e.h <= 0) {
      this.x = s - e.x, this.y = s - e.y, this.scale = 1;
      return;
    }
    const o = Math.min((t - 2 * s) / e.w, (n - 2 * s) / e.h);
    this.scale = Math.min(rr, Math.max(or, Math.min(o, 1.5))), this.x = (t - e.w * this.scale) / 2 - e.x * this.scale, this.y = (n - e.h * this.scale) / 2 - e.y * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const Ku = 14, qu = 2 * Z;
class lt {
  constructor(e, t) {
    this.selection = new ir(), this.wireSelection = new ir(), this.hint = "", this.quickAdd = null, this.viewport = new Vu(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new Uc(e, t), this.history = new Vc(this.model), this.sheet = Ze(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), Ze(this.model.plan).some((n) => n.id === this.sheet) || (this.sheet = Ze(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((n) => n.id)), this.wireSelection.prune(this.model.plan.wires.map(Ie)), this.emit();
    });
  }
  onChange(e) {
    return this.listeners.add(e), () => this.listeners.delete(e);
  }
  emit() {
    for (const e of this.listeners) e();
  }
  // -- view state for rendering ------------------------------------------------
  /** Pending move offset (world units) while dragging blocks, applied only in rendering. */
  get dragOffset() {
    const e = this.gesture;
    return e.kind === "move" ? { ids: new Set(e.ids), dx: e.dx, dy: e.dy } : null;
  }
  /** Size of the area (FRAME) being resized. */
  get frameResize() {
    const e = this.gesture;
    return e.kind === "resize" ? { id: e.id, w: e.w, h: e.h } : null;
  }
  /** Marquee rectangle in world coordinates. */
  get marquee() {
    const e = this.gesture;
    if (e.kind !== "marquee") return null;
    const t = this.viewport.toWorld(e.start), n = this.viewport.toWorld(e.end);
    return go(t.x, t.y, n.x, n.y);
  }
  /** Wire hidden while it is being re-routed. */
  get detachedWire() {
    const e = this.gesture;
    return e.kind === "wire" && e.moved && e.detached ? e.detached : null;
  }
  /**
   * Routed wires and junctions for rendering and hit testing, including a pending block drag,
   * a wire being re-routed (hidden) and a bus being moved. Cached until one of them changes.
   */
  /** Blocks on the current sheet. */
  get blocks() {
    const e = this.model.plan;
    return e.blocks.filter((t) => De(e, t) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const e = new Set(this.blocks.map((t) => t.id));
    return this.model.plan.wires.filter((t) => e.has(t.from[0]) && e.has(t.to[0]));
  }
  /** Collapsed areas on the current sheet: hidden blocks, stand-ins, port mapping (cached). */
  get view() {
    const e = `${this.model.version}|${this.sheet}`;
    return (e !== this.viewKey || !this.viewCache) && (this.viewCache = yu(this.blocks, this.model.catalog), this.viewKey = e), this.viewCache;
  }
  /** Blocks as shown: without the contents of collapsed areas, each collapsed area as its stand-in. */
  get shownBlocks() {
    const e = this.view;
    return !e.hidden.size && !e.stand.size ? this.blocks : this.blocks.filter((t) => !e.hidden.has(t.id)).map((t) => {
      var n;
      return ((n = e.stand.get(t.id)) == null ? void 0 : n.block) ?? t;
    });
  }
  /** Catalog entry of a shown block (for a collapsed area its stand-in's). */
  entryOf(e) {
    var t;
    return ((t = this.view.stand.get(e.id)) == null ? void 0 : t.entry) ?? K(this.model.catalog, e);
  }
  /** The block port behind a shown port (a port of a collapsed area: its area connection's). */
  realPort(e, t, n) {
    return this.view.real.get(tn(e, t, n)) ?? { id: e, port: t };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(e, t, n, s) {
    var d;
    const o = this.view, r = o.shown.get(tn(e, t, n)) ?? (o.hidden.has(e) ? null : { id: e, port: t });
    if (!r) return null;
    let a = ((d = o.stand.get(r.id)) == null ? void 0 : d.block) ?? this.model.block(r.id);
    if (!a) return null;
    s != null && s.ids.has(r.id) && (a = { ...a, x: a.x + s.dx, y: a.y + s.dy });
    const c = ue(a, this.entryOf(a)).find((u) => u.dir === n && u.name === r.port);
    return c ? { ...c, id: e, name: t } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(e) {
    const t = [];
    for (const n of this.shownBlocks)
      for (const s of ue(n, this.entryOf(n))) {
        if (e && s.dir !== e) continue;
        const o = this.realPort(n.id, s.name, s.dir);
        t.push({ ...s, id: o.id, name: o.port });
      }
    return t;
  }
  /**
   * Show the stale ports of block type instances (ports the type lost that wires still use). Call
   * after the type entries in the catalog changed.
   */
  syncStale() {
    const e = this.model.catalog;
    for (const [t, n] of e) {
      if (!Ee(t)) continue;
      const s = n.stale ? this.typeBase.get(t) ?? n : n;
      this.typeBase.set(t, s);
      const o = Hc(s, this.model.plan, e);
      (o.stale ?? []).join() !== (n.stale ?? []).join() && e.set(t, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(e) {
    const t = this.model.block(e);
    if ((t == null ? void 0 : t.type) !== ie) return;
    const n = { ...t.params, collapsed: !En(t) }, s = new On(e, { params: n });
    s.label = En(t) ? l("Expand area") : l("Collapse area"), this.history.run(s), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return Or(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return Ze(this.model.plan);
  }
  /** Show another sheet (selection is cleared). */
  setSheet(e) {
    e === this.sheet || !this.sheets.some((t) => t.id === e) || (this.sheet = e, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit());
  }
  posKey(e) {
    return e.map((t) => {
      const n = this.model.block(t);
      return `${t}:${n == null ? void 0 : n.x},${n == null ? void 0 : n.y}` + ((n == null ? void 0 : n.type) === ie ? `,${n.params.width}x${n.params.height}${En(n) ? "c" : ""}` : "");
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
    const e = this.blocks.filter((y) => y.type !== ie && this.selection.has(y.id)), t = this.blocks.filter((y) => y.type === ie && this.selection.has(y.id)), n = bs(this.blocks, this.model.catalog);
    let s, o;
    if (e.length >= 2) {
      const y = this.blocks.filter((g) => g.type !== ie && !this.selection.has(g.id));
      s = e.map((g) => g.id), o = () => this.groupVariants(e, y);
    } else t.length ? (s = [...t.map((y) => y.id), ...ln(this.blocks, this.model.catalog, t.map((y) => y.id))], o = () => this.areasArranged(t, n)) : (s = this.blocks.map((y) => y.id), o = () => this.areasArranged([void 0], n));
    let r = this.arrangeState;
    if (!r || r.key !== this.posKey(s)) {
      const y = o();
      if (!y.length) return null;
      r = { key: "", variants: y, i: -1, shown: /* @__PURE__ */ new Map() };
    }
    const a = (y, g) => (r.shown.get(g) ?? y) !== y;
    let c = r.variants[(r.i + 1) % r.variants.length], d = c.result();
    for (; r.variants.length > 1 && r.i + 1 < r.variants.length && a(c, d.key); )
      r.variants.splice(r.i + 1, 1), c = r.variants[(r.i + 1) % r.variants.length], d = c.result();
    r.i = (r.i + 1) % r.variants.length, r.shown.set(d.key, c);
    const u = l("Arrange ({name})", { name: l(d.name) }), h = [];
    for (const [y, g] of d.sizes) {
      const f = this.model.block(y);
      f && (f.params.width !== g.width || f.params.height !== g.height) && h.push(new On(y, { params: { ...f.params, ...g } }));
    }
    const p = new Wu(d.pos, u);
    return this.history.run(h.length ? new Zt([p, ...h], u) : p), r.key = this.posKey(s), this.arrangeState = r, { name: d.name, i: r.i, n: r.variants.length };
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(e, t) {
    return sr(nr(e, this.wires, this.model, t), e.length).map((n) => {
      let s;
      return {
        result: () => {
          if (!s) {
            const o = n.result().pos;
            s = { name: n.name, pos: o, sizes: /* @__PURE__ */ new Map(), key: ar(o, /* @__PURE__ */ new Map()) };
          }
          return s;
        }
      };
    });
  }
  /** Variants of the areas ``roots`` (undefined: the whole sheet); variant i is variant i of each. */
  areasArranged(e, t) {
    const n = e.map((o) => this.areaVariants(o, t)).filter((o) => o.length);
    if (!n.length) return [];
    const s = Math.max(...n.map((o) => o.length));
    return Array.from({ length: s }, (o, r) => {
      let a;
      return {
        result: () => {
          if (!a) {
            const c = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map();
            for (const u of n) {
              const h = u[r % u.length].result();
              h.pos.forEach((p, y) => c.set(y, p)), h.sizes.forEach((p, y) => d.set(y, p));
            }
            a = { name: n[0][r % n[0].length].name, pos: c, sizes: d, key: ar(c, d) };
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
  areaVariants(e, t) {
    const n = this.model.catalog, s = (m) => t.get(m.id) === (e == null ? void 0 : e.id), o = this.blocks.filter((m) => m.type !== ie && s(m)), r = this.blocks.filter((m) => m.type === ie && s(m)), a = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
    for (const m of r) {
      if (En(m)) {
        const { w: x, h: $ } = Rn(m.params);
        c.set(m.id, { width: x, height: $ });
        continue;
      }
      const w = this.areaVariants(m, t)[0].result();
      w.pos.forEach((x, $) => a.set($, x)), w.sizes.forEach((x, $) => c.set($, x));
    }
    const d = /* @__PURE__ */ new Map();
    for (const m of r) for (const w of ln(this.blocks, n, [m.id])) d.set(w, m.id);
    const u = new Map(n), h = r.map((m) => {
      const w = this.blocks.filter((k) => t.get(k.id) === m.id && (vt.test(k.type) || bt.test(k.type))).map((k) => ({ ...k, ...a.get(k.id) })), x = this.view.stand.get(m.id), $ = x ? { ...x, entry: { ...x.entry, box: { ...x.entry.box, h: Math.max(x.entry.box.h, c.get(m.id).height) } } } : gu(m, c.get(m.id), w, n);
      return u.set($.entry.type, $.entry), $.block;
    }), p = (m, w) => {
      var x;
      return w.test(((x = this.model.block(m)) == null ? void 0 : x.type) ?? "") && t.get(m) === d.get(m) ? m : "";
    }, y = [];
    for (const m of this.wires) {
      const w = d.get(m.from[0]), x = d.get(m.to[0]);
      w && w === x || y.push({ ...m, from: w ? [w, p(m.from[0], bt)] : m.from, to: x ? [x, p(m.to[0], vt)] : m.to });
    }
    const g = (m) => {
      const w = /* @__PURE__ */ new Map();
      for (const $ of o) {
        const k = (m == null ? void 0 : m.get($.id)) ?? $;
        w.set($.id, { x: k.x, y: k.y });
      }
      for (const $ of r) {
        const k = (m == null ? void 0 : m.get($.id)) ?? $, B = k.x - $.x, R = k.y - $.y;
        w.set($.id, { x: $.x + B, y: $.y + R });
        for (const [V, he] of d) {
          if (he !== $.id) continue;
          const pe = a.get(V) ?? this.model.block(V);
          w.set(V, { x: pe.x + B, y: pe.y + R });
        }
      }
      const x = new Map(c);
      if (e) {
        const $ = r.map((k) => ({ ...k, params: { ...k.params, ...c.get(k.id) } }));
        x.set(e.id, Iu(e, [...o, ...$], w, this.model));
      }
      return { pos: w, sizes: x };
    }, f = [...o, ...h], b = sr(nr(f, y, { catalog: u }, [], e && Lu(e)), f.length);
    return b.length ? b.map((m) => {
      let w;
      return { name: m.name, result: () => w ?? (w = g(m.result().pos)) };
    }) : [{ name: "Signal flow", result: () => g() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var n;
    const e = this.model.plan, t = e.blocks.filter((s) => s.sheet !== De(e, s));
    (n = e.sheets) != null && n.length || this.history.run(new wn(this.sheets)), t.length && this.history.run(new ro(t.map((s) => s.id), this.sheets[0].id));
  }
  addSheet(e) {
    this.pinSheets();
    const t = _l(this.model.plan), n = [...this.sheets, { id: t, name: e || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new wn(n, l("Add sheet"))), this.setSheet(t), t;
  }
  renameSheet(e, t) {
    var s;
    const n = t.trim();
    return !n || ((s = this.sheets.find((o) => o.id === e)) == null ? void 0 : s.name) === n ? !1 : (this.history.run(new wn(this.sheets.map((o) => o.id === e ? { ...o, name: n } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(e) {
    var s;
    const t = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (t.blocks.some((o) => De(t, o) === e)) return l("Sheet is not empty");
    const n = this.sheets[0].id;
    return this.history.run(new wn(this.sheets.filter((o) => o.id !== e), l("Delete sheet"))), this.sheet === e && this.setSheet(((s = this.sheets[0]) == null ? void 0 : s.id) ?? n), null;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(e, t) {
    const n = [...this.sheets], s = n.findIndex((r) => r.id === e), o = s + t;
    s < 0 || o < 0 || o >= n.length || ([n[s], n[o]] = [n[o], n[s]], this.pinSheets(), this.history.run(new wn(n, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  moveSelectionToSheet(e) {
    const t = new Set(this.selection.list());
    if (!t.size || e === this.sheet) return null;
    const n = Ol(this.model.plan, t, e);
    return n.length ? l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: n.length }) : (this.pinSheets(), this.history.run(new ro([...t], e)), this.setSheet(e), this.selection.set([...t]), this.emit(), null);
  }
  placeOnSheet(e) {
    var t;
    if ((t = this.model.plan.sheets) != null && t.length) for (const n of e) n.sheet = this.sheet;
  }
  layout() {
    const e = this.gesture, t = this.dragOffset, n = this.detachedWire, s = e.kind === "bus" ? e : null, o = e.kind === "lane" ? e : null, r = e.kind === "side" ? e : null, a = [
      this.model.version,
      t ? `${[...t.ids].join(",")}:${t.dx}:${t.dy}` : "",
      n ? Ie(n) : "",
      s ? `${s.net}:${s.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      r ? `${r.key}:${r.side}:${r.x}` : "",
      this.sheet
    ].join("|");
    if (a === this.layoutKey) return this.layoutCache;
    const c = (g) => t != null && t.ids.has(g.id) ? { ...g, x: g.x + t.dx, y: g.y + t.dy } : g, d = [];
    for (const g of this.wires) {
      if (n && ft(g, n)) continue;
      const f = this.shownPort(g.from[0], g.from[1], "out", t), b = this.shownPort(g.to[0], g.to[1], "in", t);
      if (!f || !b) continue;
      const m = on(g.from);
      d.push({
        wire: g,
        key: Ie(g),
        net: m,
        type: ht(this.model, g.from[0], g.from[1], "out"),
        from: f,
        a: f,
        b,
        x: s && s.net === m ? s.x : g.x,
        y: o && o.key === Ie(g) ? o.y : g.y,
        xa: r && r.side === "a" && r.key === Ie(g) ? r.x : g.xa,
        xb: r && r.side === "b" && r.key === Ie(g) ? r.x : g.xb
      });
    }
    const u = this.shownBlocks.flatMap((g) => Kr(c(g), this.entryOf(g))), { routes: h, junctions: p } = Gr(d, void 0, u), y = new Map(d.map((g) => [g.net, g.type]));
    return this.layoutKey = a, this.layoutCache = {
      lines: d.map(({ wire: g, key: f, net: b, type: m, from: w }, x) => ({ wire: g, key: f, net: b, type: m, from: w, pts: h[x] })),
      junctions: p.map((g) => ({ ...g, type: y.get(g.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const e = this.gesture;
    if (e.kind !== "wire" || !e.moved) return null;
    const t = this.wireTarget(e), n = t ? Bs(this.model, e.fixed, t.port, e.detached) : null;
    return {
      a: e.anchor ?? e.fixed,
      b: (t == null ? void 0 : t.at) ?? this.viewport.toWorld(e.cursor),
      type: ht(this.model, e.fixed.id, e.fixed.name, e.fixed.dir),
      ok: !!(n != null && n.ok),
      reason: n && !n.ok ? n.reason : void 0,
      targets: this.candidates(e)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(e) {
    const t = e.fixed.dir === "out" ? "in" : "out", n = this.viewport.toWorld(e.cursor), s = Ku / this.viewport.scale;
    let o = null, r = s;
    for (const d of this.shownPorts(t)) {
      const u = Math.hypot(d.x - n.x, d.y - n.y);
      u <= r && (r = u, o = d);
    }
    if (o) return { port: o, at: o };
    if (t !== "out") return null;
    let a = null, c = s / 2;
    for (const d of this.layout().lines) {
      const { d: u, q: h } = mo(n, d.pts);
      u <= c && (c = u, a = { port: d.from, at: h });
    }
    return a;
  }
  candidates(e) {
    const t = e.fixed.dir === "out" ? "in" : "out", n = [];
    for (const s of this.shownPorts(t)) n.push({ ...s, ok: Bs(this.model, e.fixed, s, e.detached).ok });
    return n;
  }
  get busy() {
    return this.gesture.kind !== "none";
  }
  // -- pointer -------------------------------------------------------------------
  /** Online: a click on a block selects it (shift/ctrl toggles), on the canvas clears the
   *  selection; it only highlights the block's wires, nothing can be edited. */
  viewSelect(e, t = !1) {
    if (e === null) {
      if (!this.selection.size) return;
      this.selection.clear();
    } else t ? this.selection.click(e, !0) : this.selection.set([e]);
    this.emit();
  }
  pointerDown(e, t, n = {}) {
    if (this.hint = "", this.quickAdd = null, n.pan) {
      this.gesture = { kind: "pan", last: t };
      return;
    }
    const s = !!(n.shift || n.ctrl);
    if (e.kind === "port") {
      this.startWire(e.id, e.port, e.dir, t);
      return;
    }
    if (e.kind === "wire") {
      s || this.selection.clear(), this.wireSelection.click(e.key, s), this.gesture = { kind: "wirePress", key: e.key, start: t, alt: !!n.alt }, this.emit();
      return;
    }
    if (e.kind === "const" || e.kind === "inputs") {
      this.selection.set([e.id]), this.wireSelection.clear(), e.kind === "inputs" && this.setInputCount(e.id, e.n), this.emit();
      return;
    }
    if (e.kind === "sidegrip") {
      const o = this.sideHandles().find((r) => r.key === e.key && r.side === e.side);
      o && (this.gesture = { kind: "side", key: o.key, side: o.side, start: t, x0: o.x, x: o.x }), this.emit();
      return;
    }
    if (e.kind === "lanegrip") {
      const o = this.laneHandle();
      o && o.key === e.key && (this.gesture = { kind: "lane", key: o.key, start: t, y0: o.y, y: o.y }), this.emit();
      return;
    }
    if (e.kind === "busgrip") {
      const o = this.busHandle();
      o && o.net === e.net && (this.gesture = { kind: "bus", net: o.net, start: t, x0: o.x, x: o.x }), this.emit();
      return;
    }
    if (e.kind === "frameresize") {
      const o = this.model.block(e.id);
      if (o) {
        const { w: r, h: a } = Rn(o.params);
        this.gesture = { kind: "resize", id: o.id, start: t, w0: r, h0: a, w: r, h: a };
      }
      this.emit();
      return;
    }
    if (e.kind === "junction") {
      const o = this.layout().junctions.find((r) => r.net === e.net);
      o && (this.gesture = { kind: "bus", net: e.net, start: t, x0: o.x, x: o.x }), this.emit();
      return;
    }
    if (s || this.wireSelection.clear(), e.kind === "block") {
      if (this.selection.click(e.id, s), this.selection.has(e.id)) {
        const o = this.selection.list(), r = [...ln(this.blocks, this.model.catalog, o)].filter((a) => !this.selection.has(a));
        this.gesture = { kind: "move", start: t, dx: 0, dy: 0, ids: [...o, ...r], grab: e.id };
      }
    } else
      s || this.selection.clear(), this.gesture = { kind: "marquee", start: t, end: t, additive: s };
    this.emit();
  }
  /**
   * Pointer moved. Blocks snap their ports onto the raster, wire grips snap to raster lines; with
   * ``alt`` both use the fine grid.
   */
  pointerMove(e, t = {}) {
    const n = this.gesture, s = t.alt ? Z : O;
    if (n.kind === "pan")
      this.viewport.pan(e.x - n.last.x, e.y - n.last.y), n.last = e;
    else if (n.kind === "move") {
      const o = (e.x - n.start.x) / this.viewport.scale, r = (e.y - n.start.y) / this.viewport.scale, a = this.model.block(n.grab), c = a && !t.alt ? Qn(a, a.x + o, a.y + r, this.model) : null;
      n.dx = c ? c.x - a.x : se(o), n.dy = c ? c.y - a.y : se(r);
    } else if (n.kind === "marquee")
      n.end = e;
    else if (n.kind === "resize")
      n.w = Math.max(80, se(n.w0 + (e.x - n.start.x) / this.viewport.scale)), n.h = Math.max(60, se(n.h0 + (e.y - n.start.y) / this.viewport.scale));
    else if (n.kind === "wire")
      n.cursor = e, n.moved || (n.moved = Math.hypot(e.x - n.start.x, e.y - n.start.y) > 3);
    else if (n.kind === "wirePress") {
      if (Math.hypot(e.x - n.start.x, e.y - n.start.y) <= 3) return;
      this.dragFromWire(n, e);
    } else if (n.kind === "bus")
      n.x = se(n.x0 + (e.x - n.start.x) / this.viewport.scale, s);
    else if (n.kind === "lane")
      n.y = se(n.y0 + (e.y - n.start.y) / this.viewport.scale, s);
    else if (n.kind === "side")
      n.x = se(n.x0 + (e.x - n.start.x) / this.viewport.scale, s);
    else
      return;
    this.emit();
  }
  pointerUp() {
    const e = this.gesture;
    if (this.gesture = { kind: "none" }, e.kind === "wire")
      this.finishWire(e);
    else if (e.kind === "bus")
      e.x !== e.x0 && this.history.run(new zs(e.net, e.x));
    else if (e.kind === "lane")
      e.y !== e.y0 && this.history.run(new kn(e.key, "y", e.y));
    else if (e.kind === "side")
      e.x !== e.x0 && this.history.run(new kn(e.key, e.side === "a" ? "xa" : "xb", e.x));
    else if (e.kind === "resize") {
      const t = this.model.block(e.id);
      t && (e.w !== e.w0 || e.h !== e.h0) && this.updateBlock(e.id, { params: { ...t.params, width: e.w, height: e.h } });
    } else if (e.kind === "move" && (e.dx || e.dy))
      this.history.run(new Ao(e.ids, e.dx, e.dy));
    else if (e.kind === "marquee") {
      const t = this.viewport.toWorld(e.start), n = this.viewport.toWorld(e.end), s = go(t.x, t.y, n.x, n.y);
      if (s.w > 0 || s.h > 0) {
        const o = new Set(this.shownBlocks.map((r) => r.id));
        this.selection.set(this.model.blocksIn(s).filter((r) => o.has(r)), e.additive);
      }
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(e, t, n, s) {
    ({ id: e, port: t } = this.realPort(e, t, n));
    const o = this.shownPort(e, t, n);
    if (!o) return;
    const r = n === "in" ? la(this.model, e, t) : void 0;
    let a = o;
    r && (a = this.shownPort(r.from[0], r.from[1], "out") ?? a), this.gesture = { kind: "wire", fixed: a, detached: r, start: s, cursor: s, moved: !1 }, this.hint = "", this.emit();
  }
  /** Dragging a wire: branch a new wire from its source (Alt: move the net's bus instead). */
  dragFromWire(e, t) {
    const n = this.layout().lines.find((o) => o.key === e.key);
    if (!n) {
      this.gesture = { kind: "none" };
      return;
    }
    if (e.alt) {
      const o = n.pts.length === 4 ? n.pts[1].x : null;
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: n.net, start: e.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = se(o + (t.x - e.start.x) / this.viewport.scale, O));
      return;
    }
    this.wireSelection.clear();
    const s = mo(this.viewport.toWorld(e.start), n.pts).q;
    this.gesture = { kind: "wire", fixed: n.from, start: e.start, cursor: t, moved: !0, anchor: s };
  }
  /** Grip position: middle of the vertical segment of the single selected wire (``len`` = segment length). */
  busHandle() {
    const e = this.wireSelection.list();
    if (e.length !== 1) return null;
    const t = this.layout().lines.find((o) => o.key === e[0]);
    if (!t || t.pts.length !== 4 || t.pts[1].x !== t.pts[2].x) return null;
    const [n, s] = [t.pts[1].y, t.pts[2].y];
    return { net: t.net, x: t.pts[1].x, y: (n + s) / 2, len: Math.abs(s - n) };
  }
  /** Move the vertical segment (bus) of the selected wire's net by ``dx`` (one undo step). */
  shiftBus(e) {
    const t = this.busHandle();
    return !t || !e ? !1 : (this.history.run(new zs(t.net, se(t.x + e, Math.abs(e) < O ? Z : O))), !0);
  }
  /** Grip position: middle of the horizontal middle segment of the single selected backward wire. */
  laneHandle() {
    const e = this.wireSelection.list();
    if (e.length !== 1) return null;
    const t = this.layout().lines.find((o) => o.key === e[0]);
    if (!t || t.pts.length !== 6 || t.pts[2].y !== t.pts[3].y) return null;
    const [n, s] = [t.pts[2].x, t.pts[3].x];
    return { key: t.key, x: (n + s) / 2, y: t.pts[2].y, len: Math.abs(s - n) };
  }
  /** Move the middle segment of the selected backward wire by ``dy`` (one undo step). */
  shiftLane(e) {
    const t = this.laneHandle();
    return !t || !e ? !1 : (this.history.run(new kn(t.key, "y", se(t.y + e, Math.abs(e) < O ? Z : O))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(e) {
    this.model.plan.wires.some((t) => Ie(t) === e && t.y !== void 0) && this.history.run(new kn(e, "y", void 0));
  }
  /** Grips on both vertical segments of the single selected backward wire (a = source side, b = target side). */
  sideHandles() {
    const e = this.wireSelection.list();
    if (e.length !== 1) return [];
    const t = this.layout().lines.find((s) => s.key === e[0]);
    if (!t || t.pts.length !== 6 || t.pts[2].y !== t.pts[3].y) return [];
    const n = (s, o, r) => ({ key: t.key, side: s, x: o.x, y: (o.y + r.y) / 2, len: Math.abs(r.y - o.y) });
    return [n("a", t.pts[1], t.pts[2]), n("b", t.pts[3], t.pts[4])].filter((s) => s.len >= 12);
  }
  /** Reset one vertical segment of a backward wire to its automatic position. */
  resetSide(e, t) {
    const n = t === "a" ? "xa" : "xb";
    this.model.plan.wires.some((s) => Ie(s) === e && s[n] !== void 0) && this.history.run(new kn(e, n, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(e) {
    this.model.plan.wires.some((t) => on(t.from) === e && t.x !== void 0) && this.history.run(new zs(e, void 0));
  }
  finishWire(e) {
    if (!e.moved) {
      !e.detached && e.fixed.dir === "out" && (this.quickAdd = { id: e.fixed.id, port: e.fixed.name });
      return;
    }
    const t = this.wireTarget(e);
    if (!t) {
      e.detached && this.history.run(new Ot([e.detached], [], l("Delete wire")));
      return;
    }
    const n = Bs(this.model, e.fixed, t.port, e.detached);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    const s = [e.detached, n.replaces].filter((o) => !!o);
    this.history.run(new Ot(s, [n.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(e, t) {
    return ht(this.model, e, t, "in") !== "BOOL" ? !1 : (this.history.run(new qc(e, t)), !0);
  }
  cancelGesture() {
    this.gesture = { kind: "none" }, this.emit();
  }
  /** Move the view by screen pixels (touchpad scrolling). */
  panBy(e, t) {
    this.viewport.pan(e, t), this.emit();
  }
  wheel(e, t) {
    this.viewport.zoomAt(e, Math.exp(-t * 15e-4)), this.emit();
  }
  /** Zoom around a screen point by a factor (toolbar buttons). */
  zoomBy(e, t) {
    this.viewport.zoomAt(t, e), this.emit();
  }
  // -- commands --------------------------------------------------------------------
  /**
   * Quick add: a new block of ``type`` right of the output in ``quickAdd``, its first fitting input
   * wired to it (one undo step), selected; the search moves on to its output. Returns its id.
   */
  addAfter(e) {
    const t = this.quickAdd;
    this.quickAdd = null;
    const n = t && this.model.block(t.id), s = this.model.catalog.get(e), o = n && ue(n, K(this.model.catalog, n)).find((p) => p.dir === "out" && p.name === t.port), r = n && ht(this.model, n.id, t.port, "out"), a = s && r && xa(s, {}, r);
    if (!o || !s || !a) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(e, 0, 0), d = this.blocks.filter((p) => p.type !== ie).flatMap((p) => [et(p, K(this.model.catalog, p)), ...Dn(p, K(this.model.catalog, p))]).filter((p) => !!p);
    Object.assign(c, Sd(c, s, a, o, xe(s, c.params), d)), this.placeOnSheet([c]);
    const u = { from: [n.id, t.port], to: [c.id, a] }, h = aa(this.model, on(u.from));
    return h !== void 0 && (u.x = h), this.history.run(new Zt([new as([c]), new Ot([], [u])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
  }
  /** Open the quick-add search at the first output of a block (Shift+Enter). */
  openQuickAdd(e) {
    this.offerNext(e), this.emit();
  }
  closeQuickAdd() {
    this.quickAdd && (this.quickAdd = null, this.emit());
  }
  /** Drop a new block from the library at a screen point (snapped). */
  addBlock(e, t) {
    const n = this.viewport.toWorld(t), s = this.model.createBlock(e, 0, 0);
    return Object.assign(s, Qn(s, n.x, n.y, this.model)), this.placeOnSheet([s]), this.history.run(new as([s])), this.selection.set([s.id]), this.offerNext(s.id), this.emit(), s.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(e) {
    var s;
    const t = this.model.block(e), n = t && Object.keys(((s = K(this.model.catalog, t)) == null ? void 0 : s.outputs) ?? {})[0];
    this.quickAdd = n ? { id: e, port: n } : null;
  }
  deleteSelection() {
    const e = this.wireSelection.ids, t = this.model.plan.wires.filter((s) => e.has(Ie(s)));
    if (!this.selection.size && !t.length) return;
    const n = [];
    t.length && n.push(new Ot(t, [], l("Delete wires"))), this.selection.size && n.push(new ra(this.selection.list())), this.history.run(n.length === 1 ? n[0] : new Zt(n, l("Delete"))), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(e) {
    const t = this.model.plan.wires.filter((n) => Ie(n) === e);
    t.length && (this.history.run(new Ot(t, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(e, t, n = [], s) {
    const o = this.model.block(e);
    if (!o) return !1;
    const r = s ? Zh(this.model, e, t, s) : null;
    r && (t = r.patch);
    const a = t.id !== void 0 && t.id !== e ? t.id : void 0;
    if (a !== void 0 && oa(this.model, e, a)) return !1;
    const c = (t.params === void 0 || JSON.stringify(t.params) === JSON.stringify(o.params)) && (t.comment === void 0 || t.comment === (o.comment ?? "")) && (t.expose === void 0 || JSON.stringify(t.expose) === JSON.stringify(o.expose ?? {})) && (t.hand === void 0 || JSON.stringify(t.hand) === JSON.stringify(o.hand ?? {})) && (t.retain === void 0 || t.retain === (o.retain !== !1)) && (t.neg === void 0 || JSON.stringify(t.neg) === JSON.stringify(o.neg ?? [])), d = [];
    if (c || d.push(new On(e, t)), r && (r.remove.length || r.add.length) && d.push(new Ot(r.remove, r.add)), a !== void 0 && d.push(new Wc(e, a)), n.length && d.push(new Nl(n)), !d.length) return !1;
    const u = a !== void 0 && this.selection.has(e);
    return this.history.run(d.length === 1 ? d[0] : new Zt(d, n.length ? l("Rename reference") : l("Properties"))), u && this.selection.set([a], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(e, t, n) {
    const s = this.model.block(e);
    if (!s || (n === void 0 ? !(t in s.params) : s.params[t] === n)) return !1;
    const o = Qc(this.model, e, t, n);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(e, t) {
    const n = ed(this.model, e, t);
    return n ? (this.history.run(n), !0) : !1;
  }
  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(e) {
    return JSON.stringify(en(this.model.plan)) === JSON.stringify(e) ? !1 : (this.history.run(new au(e)), !0);
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(e) {
    const t = oh(Ys(this.model.plan), e);
    return Object.keys(t).length && this.history.run(new rh(e)), t;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(e) {
    const t = this.model.plan, n = Object.fromEntries(Object.entries(e).filter(([s, o]) => s === "group" ? (t[s] ?? "") !== o : t[s] !== o));
    return Object.keys(n).length ? (this.history.run(new td(n)), !0) : !1;
  }
  /** The only selected block, if exactly one is selected. */
  get singleBlock() {
    return this.selection.size === 1 ? this.selection.list()[0] : null;
  }
  selectAll() {
    this.selection.set(this.blocks.map((e) => e.id)), this.emit();
  }
  /** Move selection by grid steps (arrow keys). */
  nudge(e, t) {
    this.selection.size && this.history.run(new Ao(this.selection.list(), e * Z, t * Z));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, za(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const e = this.copySelection();
    return e && this.deleteSelection(), e;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(e, t) {
    const n = this.viewport.toWorld(t ?? { x: 200, y: 150 }), s = Qo(this.model, { blocks: e.blocks, wires: e.wires }, se(n.x), se(n.y));
    if (!s.blocks.length) return [];
    const o = s.blocks.find((c) => c.type !== ie && c.type !== gt) ?? s.blocks[0], r = Qn(o, o.x, o.y, this.model);
    for (const c of s.blocks)
      c.x += r.x - o.x, c.y += r.y - o.y;
    s.label = l("Snippet “{name}”", { name: e.name }), this.placeOnSheet(s.blocks), this.history.run(s);
    const a = s.blocks.map((c) => c.id);
    return this.selection.set(a), this.emit(), a;
  }
  paste(e) {
    const t = typeof e == "string" ? Eu(e) : e;
    if (!t || !t.blocks.length) return !1;
    this.pasteCount++;
    const n = qu * this.pasteCount, s = Qo(this.model, t, n, n);
    return s.blocks.length ? (this.placeOnSheet(s.blocks), this.history.run(s), this.selection.set(s.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  fit(e, t) {
    this.viewport.fit(this.model.bounds(new Set(this.blocks.map((n) => n.id))), e, t), this.emit();
  }
}
const ar = (i, e) => La(i) + [...e].map(([t, n]) => `;${t}=${n.width}x${n.height}`).join("");
var Gu = Object.defineProperty, vn = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && Gu(e, t, s), s;
};
let lr = null;
function cr() {
  return lr ?? (lr = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([i, e]) => ({
    uPlot: i.default ?? i,
    css: e.default
  }))), lr;
}
const dr = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"], Xu = 0.8, Ui = class Ui extends _e {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), cr().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
  }
  disconnectedCallback() {
    var e, t;
    super.disconnectedCallback(), (e = this.resize) == null || e.disconnect(), (t = this.plot) == null || t.destroy(), this.plot = void 0, cancelAnimationFrame(this.frame);
  }
  updated(e) {
    var n;
    const t = JSON.stringify([this.keys, this.keys.map((s) => this.labels[s] ?? s), this.loaded]);
    this.result !== this.built.result || t !== this.built.sig || this.keys.length && !this.plot ? (this.built = { result: this.result, sig: t }, this.build()) : e.has("cursor") && !this.hovering && ((n = this.plot) == null || n.redraw(!1, !1));
  }
  fit() {
    const e = this.renderRoot.querySelector(".box");
    this.plot && e && this.plot.setSize(this.size(e));
  }
  size(e) {
    var n, s;
    const t = ((s = (n = this.plot) == null ? void 0 : n.root.querySelector(".u-legend")) == null ? void 0 : s.offsetHeight) ?? 24;
    return { width: Math.max(200, e.clientWidth), height: Math.max(80, this.clientHeight - t - 8) };
  }
  async build() {
    var b;
    const e = ++this.token;
    (b = this.plot) == null || b.destroy(), this.plot = void 0;
    const t = this.result, n = this.renderRoot.querySelector(".box");
    if (!t || !this.keys.length || !n || !this.loaded) return;
    const { uPlot: s, css: o } = await cr();
    if (e !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const m = document.createElement("style");
      m.textContent = o, this.renderRoot.prepend(m);
    }
    const r = Vd(t, this.keys), a = r.bool.filter(Boolean).length;
    let c = 0;
    const d = r.bool.map((m) => m ? c++ : -1), u = [r.x, ...r.ys.map((m, w) => r.bool[w] ? m.map((x) => x === null ? null : x * Xu + d[w]) : m)], h = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", p = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", y = { stroke: h, grid: { stroke: p, width: 1 }, ticks: { stroke: p, width: 1 } }, g = r.bool.some((m) => !m), f = {
      ...this.size(n),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, a)] } },
      axes: [
        { ...y, values: (m, w) => Kd(w, (m.scales.x.max ?? 0) - (m.scales.x.min ?? 0), qi()) },
        { ...y, scale: "y", show: g, size: 50 },
        { ...y, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (m, w) => w === null ? "" : new Date(w * 1e3).toLocaleString(qi()) },
        ...this.keys.map((m, w) => ({
          label: this.labels[m] ?? m,
          scale: r.bool[w] ? "b" : "y",
          stroke: dr[w % dr.length],
          width: 1.6,
          paths: s.paths.stepped({ align: 1 }),
          value: (x, $, k, B) => B === null ? "–" : Qt(r.bool[w] ? r.ys[w][B] === null ? null : r.ys[w][B] === 1 : r.ys[w][B])
        }))
      ],
      cursor: { drag: { x: !0, y: !1 }, points: { size: 6 } },
      legend: { live: !0 },
      hooks: {
        setCursor: [
          (m) => {
            const w = m.cursor.left ?? -1;
            if (this.hovering = w >= 0, w < 0) return;
            const x = m.posToVal(w, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(
              () => this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: x }, bubbles: !0, composed: !0 }))
            );
          }
        ],
        draw: [
          (m) => {
            if (this.hovering || !this.cursor) return;
            const w = m.valToPos(this.cursor, "x", !0);
            if (w < m.bbox.left || w > m.bbox.left + m.bbox.width) return;
            const x = m.ctx;
            x.save(), x.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63", x.setLineDash([4, 3]), x.lineWidth = 1.2 * devicePixelRatio, x.beginPath(), x.moveTo(w, m.bbox.top), x.lineTo(w, m.bbox.top + m.bbox.height), x.stroke(), x.restore();
          }
        ]
      }
    };
    this.plot = new s(f, u, n), this.plot.over.addEventListener("dblclick", () => {
      var m;
      return (m = this.plot) == null ? void 0 : m.setScale("x", { min: t.t0, max: t.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? v`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? v`<div class="box"></div>` : v`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
Ui.styles = Ce`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let it = Ui;
vn([
  I({ attribute: !1 })
], it.prototype, "result");
vn([
  I({ attribute: !1 })
], it.prototype, "keys");
vn([
  I({ attribute: !1 })
], it.prototype, "labels");
vn([
  I({ type: Number })
], it.prototype, "cursor");
vn([
  N()
], it.prototype, "loaded");
vn([
  N()
], it.prototype, "failed");
customElements.define("yaac-trend", it);
function Ia(i) {
  return i.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function Ai(i, e) {
  const t = new Set(e);
  if (!t.has(i)) return i;
  for (let n = 2; ; n++) if (!t.has(`${i}_${n}`)) return `${i}_${n}`;
}
function hr(i, e) {
  const t = structuredClone(i);
  return t.id = Ai(`${i.id}_copy`, e), t.name = l("{name} (copy)", { name: i.name || i.id }), t.rev = 0, t.enabled = !1, t;
}
const _i = "yaac-plan";
function Ju(i, e) {
  const t = new Map(e.map((r) => [r.id, r])), n = [], s = /* @__PURE__ */ new Set(), o = (r) => {
    for (const a of r) {
      if (!Ee(a.type)) continue;
      const c = a.type.slice($t.length), d = t.get(c);
      !d || s.has(c) || (s.add(c), o(d.blocks), n.push(d));
    }
  };
  return o(i), n;
}
function Zu(i, e = []) {
  const { rev: t, enabled: n, ...s } = structuredClone(i);
  s.blocks = Eo(s.blocks);
  const o = Ju(i.blocks, e).map(({ id: r, name: a, desc: c, inputs: d, outputs: u, blocks: h, wires: p }) => ({ id: r, name: a, desc: c, inputs: d, outputs: u, blocks: Eo(h), wires: p }));
  return JSON.stringify({ kind: _i, plan: s, ...o.length ? { types: o } : {} }, null, 2);
}
function Yu(i) {
  try {
    const e = JSON.parse(i);
    return (e == null ? void 0 : e.kind) !== _i || !Array.isArray(e.types) ? [] : e.types.filter((t) => t && typeof t.id == "string" && Array.isArray(t.blocks) && Array.isArray(t.wires)).map((t) => ({ ...t, blocks: pi(t.blocks), desc: t.desc ?? "", rev: 0, inputs: t.inputs ?? [], outputs: t.outputs ?? [] }));
  } catch {
    return [];
  }
}
function ur(i, e) {
  const t = (n) => JSON.stringify([n.inputs, n.outputs, n.blocks, n.wires]);
  return t(i) === t(e);
}
function Qu(i, e, t) {
  const n = (s) => {
    for (const o of s) {
      if (!Ee(o.type)) continue;
      const r = t.get(o.type.slice($t.length));
      r && (o.type = Lt(r));
    }
  };
  n(i.blocks);
  for (const s of e)
    n(s.blocks), s.id = t.get(s.id) ?? s.id;
}
function ep(i) {
  return `yaac_${Ia(i.id)}.json`;
}
function tp(i, e) {
  let t;
  try {
    t = JSON.parse(i);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const n = t, s = n && typeof n == "object" && n.kind === _i ? n.plan : n;
  if (!s || typeof s != "object" || !Array.isArray(s.blocks) || !Array.isArray(s.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = Ia(typeof s.id == "string" && s.id ? s.id : String(s.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 3 },
    ...s,
    blocks: pi(s.blocks),
    id: Ai(o, e),
    name: typeof s.name == "string" ? s.name : o,
    rev: 0,
    enabled: !1
  };
}
function np(i) {
  var t;
  const e = /* @__PURE__ */ new Map();
  for (const n of i) {
    const s = String(((t = n.params) == null ? void 0 : t.entity_id) ?? "").trim();
    s.includes(".") && (e.get(s) ?? e.set(s, []).get(s)).push(n.id);
  }
  return e;
}
const sp = (i) => i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function Da(i) {
  return [...i.message ?? [], i.exception ?? ""].join(`
`);
}
function ip(i, e) {
  const t = np(e);
  if (!t.size) return [];
  const n = [...t.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${sp(o)}(?![\\w])`)]), s = [];
  for (const o of i) {
    const r = Da(o), a = n.filter(([, c]) => c.test(r)).map(([c]) => c);
    a.length && s.push({ entry: o, entities: a, blocks: [...new Set(a.flatMap((c) => t.get(c)))] });
  }
  return s.sort((o, r) => r.entry.timestamp - o.entry.timestamp);
}
function op(i, e) {
  return i.filter((t) => t.entry.timestamp > e).length;
}
function rp(i) {
  const e = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let t = "";
  for (const n of i) {
    const s = n.entry.level.toUpperCase();
    (!t || e.indexOf(s) < e.indexOf(t)) && (t = s);
  }
  return t;
}
const ap = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error"], ja = 2e3;
function Xn(i, e, t = ja) {
  if (!e.length) return i;
  const n = /* @__PURE__ */ new Map();
  for (const o of i) n.set(o.seq, o);
  for (const o of e) n.set(o.seq, o);
  const s = [...n.values()].sort((o, r) => o.seq - r.seq);
  return s.length > t ? s.slice(s.length - t) : s;
}
const lp = { plan: "", entity: "", kinds: [] };
function cp(i, e) {
  const t = new Set(e.kinds), n = [];
  for (let s = i.length - 1; s >= 0; s--) {
    const o = i[s];
    e.plan && o.plan !== e.plan || e.entity && o.entity !== e.entity || t.size && !t.has(o.kind) || n.push(o);
  }
  return n;
}
function dp(i) {
  const e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set();
  for (const n of i)
    n.plan && e.add(n.plan), n.entity && t.add(n.entity);
  return { plans: [...e].sort(), entities: [...t].sort() };
}
class hp {
  constructor(e = ja) {
    this.max = e, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(e) {
    if (e.backlog) {
      this.entries = Xn([], e.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = Xn(this.held, e.entries, this.max) : this.entries = Xn(this.entries, e.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = Xn(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function up(i) {
  return i.kind === "write_failed" || i.kind === "block_error" || i.kind === "plan" && i.text.startsWith("error") ? "error" : i.kind === "write_blocked" || i.kind === "plan" && i.text.startsWith("fallback") ? "warning" : "";
}
function Ve(i) {
  return i == null ? "–" : typeof i == "boolean" ? l(i ? "on" : "off") : String(typeof i == "number" ? Math.round(i * 1e3) / 1e3 : i);
}
function pp(i) {
  const e = i.indexOf(":"), t = e < 0 ? i : i.slice(0, e), n = e < 0 ? "" : i.slice(e + 1);
  switch (t) {
    case "entity":
      return l("{id} changed", { id: n });
    case "timer":
      return l("timer of {id}", { id: n });
    case "cycle":
      return l("cycle");
    case "start":
      return l("plan start");
    case "hand":
      return l("manual mode");
    case "force":
      return l("force");
    case "tune":
      return l("online change");
    case "ref":
      return l("page reference {id}", { id: n });
    case "forecast":
      return l("forecast of {id}", { id: n });
    case "net":
      return l("answer to {id}", { id: n });
    case "":
      return "";
    default:
      return i;
  }
}
function pr(i) {
  switch (i) {
    case "write":
      return l("Write");
    case "write_blocked":
      return l("Blocked write");
    case "write_failed":
      return l("Failed write");
    case "hand":
      return l("Manual mode");
    case "force":
      return l("Force");
    case "tune":
      return l("Online change");
    case "plan":
      return l("Plan");
    case "save":
      return l("Saved");
    case "block_error":
      return l("Block error");
    default:
      return i;
  }
}
function fr(i) {
  const e = i.indexOf(":"), t = e < 0 ? i : i.slice(0, e), n = e < 0 ? "" : i.slice(e + 1).trim(), o = {
    started: l("started"),
    stopped: l("stopped"),
    deleted: l("deleted"),
    promoted: l("now the last working version"),
    error: l("stopped with an error"),
    fallback: l("runs its last working version")
  }[t] ?? t;
  return n ? `${o}: ${n}` : o;
}
function fp(i) {
  const e = `${Ve(i.old)} → ${Ve(i.new)}`, t = i.block ? i.port ? `${i.block}.${i.port}` : i.block : "";
  switch (i.kind) {
    case "write":
      return l("{entity}: {change}", { entity: i.entity, change: e });
    case "write_blocked":
      return l("{entity}: {value} not written (write protection)", { entity: i.entity, value: Ve(i.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: i.entity, value: Ve(i.new), error: i.text });
    case "hand":
      return i.new === null || i.new === void 0 ? l("{target}: manual mode off", { target: t }) : l("{target}: manual {value}", { target: t, value: Ve(i.new) });
    case "force":
      return i.new === null || i.new === void 0 ? l("{target}: released", { target: t }) : l("{target}: forced to {value}", { target: t, value: Ve(i.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: t, what: i.text, rev: Ve(i.new) });
    case "plan":
      return i.new !== null && i.new !== void 0 ? `${fr(i.text)} (rev ${Ve(i.new)})` : fr(i.text);
    case "save":
      return i.text === "type" ? l("block type {id} saved (rev {rev})", { id: i.block, rev: Ve(i.new) }) : l("saved (rev {rev})", { rev: Ve(i.new) });
    case "block_error":
      return l("{target}: {error}", { target: t, error: i.text });
    default:
      return i.text;
  }
}
function mr(i) {
  return i.plan ? { plan: i.plan, block: i.block ? i.block.split("/")[0] : "" } : null;
}
function es(i) {
  const e = i.trim();
  return e === Ye ? "" : e;
}
function ds(i) {
  var e;
  return ((e = i.group) == null ? void 0 : e.trim()) || Ye;
}
function yr(i, e) {
  return ds(i) === (e.trim() || Ye) ? null : es(e);
}
function mp(i, e, t) {
  return !t.trim() || ds({ group: t }) === e ? [] : i.filter((n) => ds(n) === e).map((n) => n.id);
}
function yp(i) {
  var e, t;
  if (i.kind === "plan") {
    const { plan: n, current: s, saved: o, online: r } = i;
    return [
      { action: "open", label: "Open", disabled: s },
      { action: "rename", label: "Rename" },
      { action: "settings", label: "Plan settings…", disabled: r && s },
      o ? { action: "versions", label: "Versions…" } : null,
      null,
      { action: "duplicate", label: "Create copy" },
      { action: "export", label: "Export as JSON", disabled: !o && !s },
      o ? n.enabled ? { action: "disable", label: "Disable" } : { action: "enable", label: "Enable" } : null,
      null,
      { action: "delete", label: o ? "Delete" : "Discard", danger: !0, disabled: r && s }
    ].filter((a, c, d) => a !== null || c > 0 && d[c - 1] !== null);
  }
  if (i.kind === "type") {
    const n = !!((e = i.type.used_by) != null && e.plans.length || (t = i.type.used_by) != null && t.types.length);
    return [
      { action: "open", label: "Open", disabled: i.current },
      { action: "settings", label: "Block type settings…" },
      null,
      { action: "delete", label: "Delete", danger: !0, disabled: n }
    ];
  }
  return i.kind === "group" ? [
    { action: "new", label: "New plan in this group" },
    { action: "rename-group", label: "Rename group", disabled: i.group === Ye }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
const ts = ["auto", "light", "dark"], Ha = "yaac-theme";
function gp(i, e, t) {
  return i !== "auto" ? i : e ?? t ? "dark" : "light";
}
function vp(i) {
  return ts[(ts.indexOf(i) + 1) % ts.length];
}
function bp() {
  try {
    const i = localStorage.getItem(Ha);
    return ts.includes(i) ? i : "auto";
  } catch {
    return "auto";
  }
}
function wp(i) {
  try {
    localStorage.setItem(Ha, i);
  } catch {
  }
}
const xp = Ce`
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
`, $p = "0.19.0";
var kp = Object.defineProperty, X = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(e, t, s) || s);
  return s && kp(e, t, s), s;
};
const Mn = "\0new", Sp = /* @__PURE__ */ new Set(), gr = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function vr(i) {
  return i ? i.status === "fallback" && i.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: i.fallback_rev })}
${Se(i.error ?? "")}` : Se(i.error ?? "") : "";
}
const Mp = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, Fi = class Fi extends _e {
  constructor() {
    var e;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = bp(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simStart = $h(localStorage.getItem("yaac-simstart")), this.starting = null, this.simPending = null, this.onlinePending = null, this.btLimit = zd(localStorage.getItem("yaac-btlimit")), this.btScenario = "", this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.dropSheet = "", this.navCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = lp, this.evVersion = 0, this.tail = new hp(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (e = window.matchMedia) == null ? void 0 : e.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate();
  }
  get simStarting() {
    return this.starting === "sim";
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = this.media) == null || e.addEventListener("change", this.onMedia), this.logTimer = window.setInterval(() => void this.loadLog(), 3e4);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), clearInterval(this.logTimer), this.stopEvents(), this.stopLive(), (e = this.media) == null || e.removeEventListener("change", this.onMedia);
  }
  willUpdate(e) {
    var t, n, s, o;
    this.hass && Za(((t = this.hass.locale) == null ? void 0 : t.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new kl(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", gp(this.themeMode, (s = (n = this.hass) == null ? void 0 : n.themes) == null ? void 0 : s.darkMode, !!((o = this.media) != null && o.matches)));
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var e, t;
    this.catalog = Gi(this.catalog);
    for (const n of this.catalog) (e = this.editor) == null || e.model.catalog.set(n.type, n);
    (t = this.editor) == null || t.syncStale(), this.snippets = Ss(this.snippets);
  }
  toggleTheme() {
    this.themeMode = vp(this.themeMode), wp(this.themeMode);
  }
  async init() {
    try {
      this.catalog = Gi(await this.api.catalog()), this.loadCodePolicy(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
    } catch (e) {
      this.fail(e);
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
      this.deleted = await this.api.deletedPlans();
    } catch {
      this.deleted = [];
    }
    try {
      this.refs = await this.api.refs();
    } catch {
      this.refs = [];
    }
    this.editor && (this.editor.serverRefs = this.refs);
    try {
      this.snippets = Ss(await this.api.snippets());
    } catch {
      this.snippets = [];
    }
    await this.loadTypes();
  }
  /** Fetch the block types and put their entries into the catalog (and the open editor's). */
  async loadTypes() {
    var t;
    try {
      this.blockTypes = await this.api.types();
    } catch {
      this.blockTypes = [];
    }
    this.catalog = jc(this.catalog, this.blockTypes);
    const e = (t = this.editor) == null ? void 0 : t.model.catalog;
    if (e) {
      for (const n of [...e.keys()]) Ee(n) && e.delete(n);
      for (const n of this.catalog) Ee(n.type) && e.set(n.type, n);
      this.editor.syncStale(), this.requestUpdate();
    }
  }
  /** Save the selected blocks as a snippet (same name = overwrite after confirm). */
  async saveSnippet() {
    var r;
    const e = this.editor, t = (e == null ? void 0 : e.selection.list()) ?? [];
    if (!e || !t.length) return this.notify(l("Select blocks first"), "error");
    const n = (r = prompt(l("Snippet from {n} blocks – name:", { n: t.length }), "")) == null ? void 0 : r.trim();
    if (!n) return;
    const s = this.snippets.find((a) => !a.builtin && a.name.toLowerCase() === n.toLowerCase());
    if (s && !confirm(l("Overwrite snippet “{name}”?", { name: s.name }))) return;
    const o = Au(e.model, t, n, (s == null ? void 0 : s.id) ?? _u(n, this.snippets.map((a) => a.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = Ss(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: n }));
    } catch (a) {
      this.fail(a);
    }
  }
  insertSnippet(e) {
    var r;
    const t = this.editor, n = this.snippets.find((a) => a.id === e);
    if (!t || !n || this.live) return;
    const s = (r = this.renderRoot.querySelector("yaac-canvas")) == null ? void 0 : r.getBoundingClientRect(), o = t.insertSnippet(n, s ? { x: s.width / 3, y: s.height / 3 } : void 0);
    this.snippetInserted(n.name, o);
  }
  /** Toast after inserting a snippet: how many blocks still need an entity. */
  snippetInserted(e, t) {
    const n = this.editor;
    if (!n || !t.length) return;
    const s = t.map((r) => n.model.block(r)).filter((r) => r !== void 0), o = nd(s, n.model.catalog);
    this.notify(
      o ? l("Snippet “{name}” inserted – pick entities for {n} marked blocks", { name: e, n: o }) : l("Snippet “{name}” inserted – wire its inputs/outputs", { name: e })
    );
  }
  async deleteSnippet(e) {
    const t = this.snippets.find((n) => n.id === e);
    if (!(!t || !confirm(l("Delete snippet “{name}” permanently?", { name: t.name }))))
      try {
        await this.api.deleteSnippet(e), this.snippets = await this.api.snippets();
      } catch (n) {
        this.fail(n);
      }
  }
  /** Click on a reference target label: open the counterpart (another sheet or plan). */
  async jumpRef(e) {
    const t = this.editor, n = t && Cr(t.refs, t.model.plan).get(e), s = n == null ? void 0 : n.targets[0];
    if (!t || !s) return this.notify(l("No counterpart for this reference"), "error");
    if (s.plan_id !== t.model.plan.id && t.history.dirty && !this.live)
      return this.notify(l("Unsaved changes: save first"), "error");
    await this.gotoSheet(s.plan_id, s.sheet, s.block_id);
  }
  setEditor(e) {
    var t;
    this.typeEdit = null, this.closeRevision(), this.stopLive(), (t = this.unsub) == null || t.call(this), this.dialog = null, e.serverRefs = this.refs;
    try {
      e.history.persist(new Xa(e.model.plan.id, localStorage));
    } catch {
    }
    this.editor = e, this.unsub = e.onChange(() => this.requestUpdate()), this.updateComplete.then(() => {
      var n;
      return (n = this.canvas) == null ? void 0 : n.fit();
    });
  }
  async open(e) {
    var s;
    if ((s = this.editor) != null && s.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const t = await this.api.getPlan(e), n = !!this.live && !this.sim;
    this.setEditor(new lt(t, Et(this.catalog))), this.notify(""), n && await this.goOnline();
  }
  loadUnsaved(e, t) {
    var n;
    (n = this.editor) != null && n.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new lt(e, Et(this.catalog))), this.notify(t));
  }
  duplicate() {
    const e = this.editor;
    e && this.loadUnsaved(hr(e.model.toJSON(), this.plans.map((t) => t.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(e) {
    const t = URL.createObjectURL(new Blob([Zu(e, this.blockTypes)], { type: "application/json" })), n = document.createElement("a");
    n.href = t, n.download = ep(e), n.click(), setTimeout(() => URL.revokeObjectURL(t), 1e3);
  }
  importFile() {
    const e = document.createElement("input");
    e.type = "file", e.accept = ".json,application/json", e.onchange = async () => {
      var n;
      const t = (n = e.files) == null ? void 0 : n[0];
      if (t)
        try {
          const s = await t.text(), o = tp(s, this.plans.map((u) => u.id)), r = Yu(s), a = await this.importTypes(o, r), c = So(o.blocks, r), d = a ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: a }) : l("“{name}” imported – save to create it", { name: o.name });
          this.loadUnsaved(o, c.length ? `${d}. ${l("Contains Python code blocks ({ids}) – read their code before you enable the plan.", { ids: c.join(", ") })}` : d);
        } catch (s) {
          this.notify(s.message, "error");
        }
    }, e.click();
  }
  /**
   * Save the block types of an imported plan. A type whose id exists with the same content is
   * reused; with other content the user chooses: import it under a new id or use the existing one.
   * Returns the number of types created.
   */
  async importTypes(e, t) {
    if (!t.length) return 0;
    const n = new Map(this.blockTypes.map((a) => [a.id, a])), s = /* @__PURE__ */ new Set([...n.keys(), ...t.map((a) => a.id)]), o = /* @__PURE__ */ new Map(), r = [];
    for (const a of t) {
      const c = n.get(a.id), d = this.blockTypes.find((u) => u.id.startsWith(`${a.id}_`) && /^\d+$/.test(u.id.slice(a.id.length + 1)) && ur(u, a));
      if (!c) r.push(a);
      else {
        if (ur(c, a)) continue;
        if (d) o.set(a.id, d.id);
        else {
          const u = Ai(a.id, s);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: a.name, id: a.id, copy: u })
          ) && (s.add(u), o.set(a.id, u), r.push(a));
        }
      }
    }
    Qu(e, t, o);
    for (const a of r) await this.api.saveType(a, null);
    return r.length && await this.loadTypes(), r.length;
  }
  async deleteCurrent() {
    const e = this.editor;
    if (!e) return;
    const t = e.model.plan.id, n = this.plans.some((s) => s.id === t);
    if (confirm(n ? l("Delete plan “{name}”? It can be restored from “Deleted plans”.", { name: e.model.plan.name || t }) : l("Discard unsaved plan?")))
      try {
        n && await this.api.deletePlan(t), e.history.markSaved(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan(), this.notify(n ? l("Plan deleted") : "");
      } catch (s) {
        this.fail(s);
      }
  }
  newPlan(e = "") {
    var s;
    if ((s = this.editor) != null && s.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const t = `plan_${Date.now().toString(36)}`, n = Nr(t, l("New plan"));
    e && (n.group = e), this.setEditor(new lt(n, Et(this.catalog)));
  }
  async save() {
    const e = this.editor;
    if (e) {
      if (this.typeEdit) return this.saveTypeSheet();
      try {
        const t = e.model.toJSON(), n = await this.api.savePlan(t, t.rev);
        e.model.plan.rev = n.rev, e.model.plan.enabled = n.enabled, e.history.markSaved();
        const s = await this.saveRefRenames(e.model.pendingRefRenames);
        e.model.pendingRefRenames = [], this.notify(
          s ? l("Saved (revision {rev}), {n} linked references renamed in other plans", { rev: n.rev, n: s }) : l("Saved (revision {rev})", { rev: n.rev })
        ), await this.refresh();
      } catch (t) {
        this.fail(t);
      }
    }
  }
  /** Show revision ``rev`` of the open plan read-only on the canvas, with its changes up to the current plan. */
  async showRevision(e) {
    const t = this.editor;
    if (t)
      try {
        const n = await this.api.planRevision(t.model.plan.id, e);
        this.closeRevision(), (this.live || this.backtest) && this.stopLive();
        const s = new lt(n.plan, Et(this.catalog));
        s.serverRefs = this.refs;
        const o = s.onChange(() => this.requestUpdate());
        this.revView = { info: n, editor: s, changes: du(n.plan, t.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
      } catch (n) {
        this.fail(n);
      }
  }
  closeRevision() {
    this.revView && (this.revView.unsub(), this.revView = null, this.fitSoon());
  }
  /** Restore revision ``rev`` of the open plan as a new revision (it keeps running or stopped as it is). */
  async restoreRevision(e) {
    const t = this.editor;
    if (!t) return;
    const n = t.model.plan.id, s = t.model.plan.name || n;
    if (confirm(l("Restore revision {rev} of “{name}”? It is saved as a new revision; the current version stays in the history.", { rev: e, name: s })) && !(t.history.dirty && !confirm(l("Discard unsaved changes?"))))
      try {
        const o = await this.api.restorePlan(n, e, t.model.plan.rev);
        t.history.markSaved(), this.setEditor(new lt(o.plan, Et(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: e, next: o.rev }));
      } catch (o) {
        this.fail(o);
      }
  }
  /** Bring a deleted plan back (its last revision, disabled) and open it. */
  async restoreDeleted(e) {
    var t, n;
    if (confirm(l("Restore deleted plan “{name}” (revision {rev})? It comes back disabled.", { name: e.name, rev: e.rev })) && !((t = this.editor) != null && t.history.dirty && !confirm(l("Discard unsaved changes?"))))
      try {
        const s = await this.api.restorePlan(e.id);
        (n = this.editor) == null || n.history.markSaved(), await this.refresh(), this.setEditor(new lt(s.plan, Et(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: s.name || e.id, rev: s.rev }));
      } catch (s) {
        this.fail(s);
      }
  }
  /** Banner of a shown revision: read only, what differs from the current plan, restore and close. */
  renderRevBar() {
    const e = this.revView;
    if (!e) return "";
    const t = e.info;
    return v`<div class="crumbs revbar">
      <b>${l("Revision {rev} — read only", { rev: t.rev })}</b>
      <span class="ro">${cs(t.ts)}${t.user ? ` · ${t.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${hu(e.changes)}</span>
      <button class="txt" @click=${() => this.restoreRevision(t.rev)}>${l("Restore")}</button>
      <button class="txt" @click=${() => this.dialog = { kind: "history" }}>${l("Versions")}</button>
      <button title=${l("Close (Esc)")} @click=${() => this.closeRevision()}>×</button>
    </div>`;
  }
  planName(e) {
    var t;
    return ((t = this.plans.find((n) => n.id === e)) == null ? void 0 : t.name) || e;
  }
  /** Open block type ``id`` in the editor as its own sheet. */
  async openType(e) {
    var s, o, r;
    if (((s = this.typeEdit) == null ? void 0 : s.id) === e || (o = this.editor) != null && o.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const t = this.blockTypes.find((a) => a.id === e);
    if (!t) return this.notify(l("Unknown block type {id}", { id: e }), "error");
    this.setEditor(new lt(Ba(t), Et(this.catalog))), this.typeEdit = t;
    const n = ((r = t.used_by) == null ? void 0 : r.plans.length) ?? 0;
    this.notify(
      n === 1 ? l("Editing block type “{name}” – saving changes the plan that uses it", { name: t.name }) : n ? l("Editing block type “{name}” – saving changes {n} plans that use it", { name: t.name, n }) : ""
    );
  }
  /** Save the open type sheet; a change that breaks plans or types is only saved after confirming. */
  async saveTypeSheet() {
    var o;
    const e = this.editor, t = this.typeEdit;
    if (!e || !t) return;
    const { type: n, problems: s } = ku(e.model.plan, e.model.catalog, t);
    if (s.length) return this.notify(s.join(" · "), "error");
    try {
      let r;
      try {
        r = await this.api.saveType(n, t.rev);
      } catch (c) {
        if (!(c instanceof nn) || c.code !== "type_impact" || !c.impact) throw c;
        const d = Su(c.impact, (h) => this.planName(h)), u = `${l("This change breaks:")}
${d}

${l("Save anyway? Plans that no longer run keep running their last working version.")}`;
        if (!confirm(u)) return;
        r = await this.api.saveType(n, t.rev, !0);
      }
      e.model.plan.rev = r.rev, e.history.markSaved(), await this.refresh(), this.typeEdit = this.blockTypes.find((c) => c.id === r.id) ?? r;
      const a = ((o = this.typeEdit.used_by) == null ? void 0 : o.plans.length) ?? 0;
      this.notify(
        a === 1 ? l("Block type saved (revision {rev}), 1 plan uses it", { rev: r.rev }) : a ? l("Block type saved (revision {rev}), {n} plans use it", { rev: r.rev, n: a }) : l("Block type saved (revision {rev})", { rev: r.rev })
      );
    } catch (r) {
      this.fail(r);
    }
  }
  /** Save area ``frame`` as a new block type, optionally replacing the area with an instance. */
  async saveAreaAsType(e, t) {
    const n = this.editor;
    if (!n) return;
    const { type: s, problems: o } = Yo(n.model, e, t);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(s, null), await this.loadTypes(), this.closeDialog(), t.replace) {
        const { cmd: r, id: a } = wu(n.model, e, s);
        n.history.run(r), n.selection.set([a]);
      }
      this.notify(
        t.replace ? l("Block type “{name}” saved – the area is now one block, save the plan to keep it", { name: s.name }) : l("Block type “{name}” saved – it is in the library under “My blocks”", { name: s.name })
      );
    } catch (r) {
      this.fail(r);
    }
  }
  /** New name and description of a stored type (saved at once; the open sheet keeps its edits). */
  async setTypeMeta(e, t) {
    var s;
    const n = this.blockTypes.find((o) => o.id === e);
    if (n)
      try {
        const { ports: o, used_by: r, ...a } = n, c = await this.api.saveType({ ...a, name: t.name, desc: t.desc }, n.rev);
        this.closeDialog(), await this.refresh(), ((s = this.typeEdit) == null ? void 0 : s.id) === e && this.editor && (this.typeEdit = { ...this.typeEdit, name: c.name, desc: c.desc, rev: c.rev }, this.editor.model.plan.name = c.name, this.editor.model.plan.rev = c.rev), this.notify(l("Block type “{name}” saved", { name: c.name }));
      } catch (o) {
        this.fail(o);
      }
  }
  /** Delete a block type that nothing uses. */
  async deleteType(e) {
    var s, o, r, a;
    const t = this.blockTypes.find((c) => c.id === e);
    if (!t) return;
    const n = [...(((s = t.used_by) == null ? void 0 : s.plans) ?? []).map((c) => this.planName(c)), ...((o = t.used_by) == null ? void 0 : o.types) ?? []];
    if (n.length) return this.notify(l("“{name}” is used by {list} – remove its blocks there first", { name: t.name, list: n.join(", ") }), "error");
    if (confirm(l("Delete block type “{name}” permanently?", { name: t.name || e })))
      try {
        await this.api.deleteType(e);
        const c = ((r = this.typeEdit) == null ? void 0 : r.id) === e;
        c && ((a = this.editor) == null || a.history.markSaved()), await this.refresh(), c && (this.plans.length ? await this.open(this.plans[0].id) : this.newPlan()), this.notify(l("Block type deleted"));
      } catch (c) {
        this.fail(c);
      }
  }
  /** Write queued reference renames into the other plans (each plan saved once). */
  async saveRefRenames(e) {
    let t = 0;
    for (const n of new Set(e.map((s) => s.plan_id))) {
      const s = await this.api.getPlan(n), o = Rl(s, e.filter((r) => r.plan_id === n));
      o && await this.api.savePlan(s, s.rev ?? 0), t += o;
    }
    return t;
  }
  /** Switch to online mode: subscribe to live values of the saved plan. */
  async goOnline() {
    const e = this.editor;
    if (!e || this.live && !this.sim) return;
    const t = e.model.plan.id;
    if (!this.plans.some((o) => o.id === t)) return this.notify(l("Save the plan first"), "error");
    (this.sim || this.simPending) && this.stopLive(), this.closeRevision();
    const n = new ms(), s = {};
    this.dialog = null, this.onlinePending = s, this.starting = "online";
    try {
      const o = await this.api.subscribeLive(t, (r) => {
        n.apply(r), this.live === n && (this.liveVersion = n.version, n.deleted && (this.stopLive(), this.notify(l("Plan was deleted"), "error")));
      });
      if (this.onlinePending !== s || this.editor !== e || this.sim || this.backtest) return o();
      this.liveUnsub = o, this.live = n, this.liveVersion = n.version, e.history.dirty ? this.notify(l("Unsaved changes: live values show the saved version"), "error") : n.status === "fallback" ? this.notify(l("This version does not run – live values of the last working version"), "error") : n.status !== "running" && this.notify(l("Plan is not running – no live values"));
    } catch (o) {
      this.onlinePending === s && this.fail(o);
    } finally {
      this.onlinePending === s && (this.onlinePending = null, this.starting === "online" && (this.starting = null));
    }
  }
  stopLive() {
    var e, t;
    (e = this.liveUnsub) == null || e.call(this), this.liveUnsub = void 0, (t = this.simUnsub) == null || t.call(this), this.simUnsub = void 0, clearInterval(this.simAlive), this.simAlive = void 0, this.sim = null, this.simPending = null, this.onlinePending = null, this.starting = null, this.live = void 0, this.drill = [], this.backtest = null;
  }
  /** Simulation: run the shown plan (also unsaved) in a sandbox from the current HA states or a past
   * point of the history (played forward), as chosen in the simulation bar. Writes nothing. */
  async goSim() {
    const e = this.editor;
    if (!e || this.sim || this.simStarting) return;
    const t = this.chosenStart();
    t && ((this.live || this.backtest || this.onlinePending) && this.stopLive(), this.closeRevision(), this.dialog = null, await this.openSim(e, t));
  }
  /** The start chosen in the simulation bar; null (with a message) when it cannot be used. */
  chosenStart() {
    const e = Sh(this.simStart, Date.now() / 1e3);
    return "error" in e ? (this.notify(e.error, "error"), null) : e.start;
  }
  setSimStart(e) {
    this.simStart = { ...this.simStart, ...e }, localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }
  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  async openSim(e, t) {
    var u, h;
    const n = new xh(), s = {}, o = this.sim;
    this.simPending = s, this.starting = "sim";
    const r = t === "now" ? kh(this.simStart, this.planRunning(e)) : "fresh", a = Ws(e.model.plan, this.simStart.scenario), c = { plan: e.model.plan, start: t, states: r, speed: 1, playing: !0, ...a ? { scenario: a } : {} }, d = (p) => {
      var b, m, w, x;
      const y = (b = n.info) == null ? void 0 : b.error, g = ((m = n.info) == null ? void 0 : m.block_errors) ?? 0;
      if (n.apply(p), this.sim !== n) return;
      this.liveVersion = n.version, this.requestUpdate();
      const f = (w = n.info) == null ? void 0 : w.last_block_error;
      p.ended ? (this.stopLive(), this.notify(p.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : (x = n.info) != null && x.error && !y ? this.notify(`${l("Simulation stopped with an error")}: ${Se(n.info.error)}`, "error") : !g && f && this.notify(ki(f), "error");
    };
    try {
      let p;
      try {
        p = await this.api.subscribeSim(c, d);
      } catch (g) {
        if (!(g instanceof nn && g.code === "too_many_sessions" && o && this.sim === o)) throw g;
        if ((u = this.simUnsub) == null || u.call(this), this.simUnsub = void 0, this.simPending !== s) return;
        p = await this.api.subscribeSim(c, d);
      }
      const y = this.backtest || this.live && this.live !== (o == null ? void 0 : o.live);
      if (this.simPending !== s || this.editor !== e || y) return p();
      (h = this.simUnsub) == null || h.call(this), this.simUnsub = p, this.sim = n, clearInterval(this.simAlive), this.simAlive = setInterval(() => {
        const g = this.sim;
        g && vh(g, document.visibilityState === "visible") && this.api.simControl(g.session, { action: "keepalive" }).catch(() => {
        });
      }, gh), this.live = n.live, this.drill = [], this.liveVersion = n.version, n.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: n.missing.join(", ") }), "error");
    } catch (p) {
      this.simPending === s && this.fail(p);
    } finally {
      this.simPending === s && (this.simPending = null, this.starting === "sim" && (this.starting = null), this.sim === o && o && !this.simUnsub && this.stopLive());
    }
  }
  /** The plan shown in ``ed`` runs in Home Assistant (as saved). */
  planRunning(e) {
    var t;
    return ((t = this.plans.find((n) => n.id === e.model.plan.id)) == null ? void 0 : t.status) === "running";
  }
  async simControl(e) {
    const t = this.sim;
    if (t)
      try {
        const n = await this.api.simControl(t.session, e);
        if (this.sim !== t) return;
        t.setInfo(n), this.liveVersion = t.version, this.requestUpdate();
      } catch (n) {
        this.fail(n);
      }
  }
  /** End the running simulation and start it again from the chosen start (now or a history point). */
  async restartSim() {
    const e = this.editor;
    if (!e || this.simStarting) return;
    const t = this.chosenStart();
    t && await this.openSim(e, t);
  }
  /** Test signals of the inputs changed in the dialog: one undo step; the simulation follows at once, a backtest runs again. */
  async applySignals(e) {
    const t = this.editor;
    if (this.closeDialog(), !t) return;
    const n = t.setSignals(e);
    if (!Object.keys(n).length) return;
    this.requestUpdate();
    const s = this.sim;
    if (s)
      try {
        for (const [o, r] of Object.entries(n)) {
          const a = await this.api.simSet(s.session, { action: "set_signal", block_id: o, value: r });
          this.sim === s && s.setInfo(a.sim);
        }
        this.notify(l("Test signals applied in the simulation (save to keep them)"));
      } catch (o) {
        this.fail(o);
      }
    else this.backtest && await this.goBacktest();
  }
  /** Choice of the scenario a simulation start or backtest applies (hidden while the plan has none). */
  scenarioSelect(e, t, n = !1) {
    const s = this.editor, o = s ? en(s.model.plan) : [];
    if (!o.length) return "";
    const r = s ? Ws(s.model.plan, e) : "";
    return v`<select title=${l("Scenario: hand changes applied at their time after the start")} ?disabled=${n}
      @change=${(a) => t(a.target.value)}>
      <option value="" ?selected=${!r}>${l("Scenario: none")}</option>
      ${o.map((a) => v`<option value=${a.name} title=${Ca(a)} ?selected=${a.name === r}>${l("Scenario: {name}", { name: a.name })}</option>`)}
    </select>`;
  }
  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  async saveScenario(e) {
    const t = this.editor, n = this.sim;
    if (!(!t || !(n != null && n.session)))
      try {
        const s = await this.api.simScenario(n.session);
        if (this.editor !== t) return;
        t.setScenarios(su(en(t.model.plan), e, s.overrides)), this.closeDialog(), this.requestUpdate(), s.full ? this.notify(l("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name: e, n: s.overrides.length }), "error") : this.notify(l("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name: e, n: s.overrides.length }));
      } catch (s) {
        this.fail(s);
      }
  }
  deleteScenario(e) {
    const t = this.editor;
    t && (t.setScenarios(iu(en(t.model.plan), e)), this.requestUpdate());
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const e = this.editor;
    if (!e) return "";
    const t = Object.entries(Ys(e.model.plan)), n = t.length, s = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...t.map(([o, r]) => `${o}: ${ih(r)}`)];
    return v`<button class=${n ? "on" : ""} title=${s.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${n ? ` (${n})` : ""}</button>`;
  }
  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  simNotes(e) {
    const t = e.stillMissing(), n = Object.entries(e.assumed), s = [l("Inputs not fed from Home Assistant:"), ...n.map(([o, r]) => `${o}: ${Lo(r)}`)].join(`
`);
    return v`${t.length ? v`<span class="chip warn" title=${l("Click an input to set its value")}>${Q("warning", 12)} ${l("No start value: {ids}", { ids: t.join(", ") })}</span>` : ""}
    ${n.length ? v`<span class="chip" title=${s}>${l("Assumed inputs: {n}", { n: n.length })}</span>` : ""}
    ${e.pastHistory && e.historyEnd !== null ? v`<span class="chip warn" title=${l("The recorded history ends at {time}: the inputs hold their last value since", { time: ei(e.historyEnd) })}>${l("History over")}</span>` : ""}`;
  }
  /** Block states at the start: fresh or taken over from the running plan (start from now only). */
  statesSelect() {
    const e = this.editor, t = !!e && this.simStart.from === "now" && this.planRunning(e), n = l("Block states (timers, counters, latches, ...) at the start: fresh, or where the running plan is now"), s = t && this.simStart.states === "live";
    return v`<select title=${t ? n : `${n}
${l("Only for a start from now while the plan is running")}`} ?disabled=${!t}
      @change=${(o) => this.setSimStart({ states: o.target.value })}>
      <option value="fresh" ?selected=${!s}>${l("States: fresh")}</option>
      <option value="live" ?selected=${s}>${l("States: from the running plan")}</option>
    </select>`;
  }
  renderSimBar() {
    const e = this.sim, t = e == null ? void 0 : e.info;
    if (!e || !t) return "";
    const n = !e.active;
    return v`<div class="sim-bar">
      ${t.playing ? v`<button title=${l("Pause")} ?disabled=${n} @click=${() => this.simControl({ action: "pause" })}>${Q("pause", 14)}</button>` : v`<button title=${l("Play")} ?disabled=${n} @click=${() => this.simControl({ action: "play" })}>${Q("play", 14)}</button>`}
      <button title=${l("Step: to the next timer or input change")} ?disabled=${n} @click=${() => this.simControl({ action: "step" })}>${Q("step", 14)}</button>
      <span class="sep"></span>
      ${hh.map(
      (s) => v`<button class=${t.speed === s ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: s })}
          @click=${() => this.simControl({ action: "speed", speed: s })}>${s}×</button>`
    )}
      <span class="sep"></span>
      ${uh.map(
      (s) => v`<button title=${l("Jump ahead (clicks while a jump runs add up)")} ?disabled=${n || !fh(t)} @click=${() => this.simControl({ action: "jump", seconds: s.s })}>${l(s.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${ei(t.now)}</span>
      <span class="muted">${e.elapsed()}</span>
      ${t.target !== null ? v`<span class="muted" title=${l("Simulated time still to run")}>${l("Running…")} ${ph(t)}</span>` : ""}
      ${t.slow ? v`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${t.done && !t.error ? v`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${t.error ? v`<span class="chip warn" title=${Se(t.error)}>${Q("warning", 12)} ${l("Error")}</span>` : ""}
      ${((s) => s ? v`<span class="chip warn" title=${s.title}>${Q("warning", 12)} ${s.label}</span>` : "")(yh(t))}
      ${this.simNotes(e)}
      ${t.overrides_full ? v`<span class="chip warn" title=${l("A scenario saved from this simulation misses the later hand changes")}>${l("Only the first 1000 hand changes recorded")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${l("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => this.dialog = { kind: "scenarios" }}>${l("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(s) => {
      const o = s.target.value;
      this.setSimStart(o === "history" && !this.simStart.at ? { from: o, at: Ds(Date.now() / 1e3 - 86400) } : { from: o });
    }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history" ? v`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${Ds(Date.now() / 1e3 - an)} max=${Ds(Date.now() / 1e3)} @change=${(s) => this.setSimStart({ at: s.target.value })} />` : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (s) => this.setSimStart({ scenario: s }))}
      <button title=${l("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${l("Restart")}</button>
      ${this.simStarting ? v`<span class="muted">${l("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${bh(t)}>${l("Writes")}: ${e.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${Q("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(e = ((t) => (t = this.backtest) == null ? void 0 : t.range)() ?? "24 h") {
    var c;
    const n = this.editor;
    if (!n) return;
    this.live && this.stopLive(), this.closeRevision();
    const s = ((c = Bo.find((d) => d.id === e)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), r = this.backtest, a = { range: e, loading: !0, keys: (r == null ? void 0 : r.keys) ?? [], cursor: o, result: r == null ? void 0 : r.result };
    this.backtest = a, this.dialog = null;
    try {
      const d = n.model.plan, u = Ws(d, this.btScenario), h = await this.api.replay({ plan: d, t0: o - s, t1: o, points: 1500, max_seconds: this.btLimit, ...u ? { scenario: u } : {} });
      if (this.backtest !== a || this.editor !== n) return;
      const p = a.keys.length ? a.keys.filter((g) => g in h.series) : Ud(d, h);
      this.backtest = { ...a, loading: !1, result: h, keys: p, live: zo(h, o) }, this.liveVersion++;
      const y = mh(h);
      h.error ? this.notify(`${l("Backtest stopped with an error")}: ${Se(h.error)}`, "error") : h.truncated && h.t_end ? this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(h.t_end), s: this.btLimit }), "error") : y && this.notify(y, "error");
    } catch (d) {
      this.backtest === a && (this.backtest = { ...a, loading: !1 }), this.fail(d);
    }
  }
  setLimit(e) {
    this.btLimit = e, localStorage.setItem("yaac-btlimit", String(e));
  }
  setCursor(e) {
    const t = this.backtest;
    t != null && t.result && (this.backtest = { ...t, cursor: e, live: zo(t.result, e) }, this.liveVersion++);
  }
  pickPort(e, t, n) {
    const s = this.backtest, o = this.editor;
    if (!(s != null && s.result) || !o) return;
    const r = Fd(o.model.plan, e, t, n);
    if (!(r in s.result.series)) return this.notify(l("No values recorded for {key}", { key: r }), "error");
    if (!Sa(s.result.series[r]) && !s.keys.includes(r))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: r }));
    this.backtest = { ...s, keys: Wd(s.keys, r) };
  }
  /** Legend names: block id and port, with the entity of input/output blocks. */
  trendLabels(e) {
    var s;
    const t = this.editor, n = {};
    for (const o of e) {
      const [r] = o.split("."), a = (s = t == null ? void 0 : t.model.block(r)) == null ? void 0 : s.params.entity_id;
      n[o] = typeof a == "string" && a ? `${o} (${a})` : o;
    }
    return n;
  }
  renderTrend() {
    const e = this.backtest;
    if (!e) return "";
    const t = e.result, n = [];
    t != null && t.missing.length && n.push(l("No history: {ids}", { ids: t.missing.join(", ") }));
    for (const [r, a] of Object.entries((t == null ? void 0 : t.assumed) ?? {})) n.push(`${r}: ${Lo(a)}`);
    const o = Object.keys((t == null ? void 0 : t.writes) ?? {}).map((r) => `${r}: ${qd(t, r)}`).join(" · ");
    return v`<div class="trend">
      <div class="trend-bar">
        ${Bo.map(
      (r) => v`<button class=${e.range === r.id ? "on" : ""} ?disabled=${e.loading} @click=${() => this.goBacktest(r.id)}>${r.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${e.loading} @click=${() => this.goBacktest()}>${Q("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${e.loading}
          @change=${(r) => this.setLimit(Number(r.target.value))}>
          ${ka.map((r) => v`<option value=${r} ?selected=${r === this.btLimit}>${l("max. {s} s", { s: r })}</option>`)}
        </select>
        ${this.signalButton()}
        ${this.scenarioSelect(this.btScenario, (r) => {
      this.btScenario = r, this.goBacktest();
    }, e.loading)}
        ${e.loading ? v`<span class="muted">${l("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${t ? v`<span class="muted" title=${l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${o || "–"}</span>` : ""}
        ${n.length ? v`<span class="chip warn" title=${n.join(`
`)}>${Q("warning", 12)} ${n.length}</span>` : ""}
      </div>
      <yaac-trend .result=${t} .keys=${e.keys} .labels=${this.trendLabels(e.keys)} .cursor=${e.cursor}
        @yaac-cursor=${(r) => this.setCursor(r.detail.t)}></yaac-trend>
    </div>`;
  }
  /** Online: open the inside of instance ``id`` of the shown sheet (read-only, live values). */
  drillInto(e) {
    var u;
    const t = ((u = this.drill.at(-1)) == null ? void 0 : u.editor) ?? this.editor, n = t == null ? void 0 : t.model.block(e);
    if (!this.live || !t || !n || !Ee(n.type)) return;
    const s = this.blockTypes.find((h) => Lt(h.id) === n.type);
    if (!s) return this.notify(l("Block type {id} not found", { id: n.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${e}` : e, r = new Set(t.model.plan.wires.filter((h) => h.to[0] === e).map((h) => h.to[1])), { plan: a, fed: c } = $u(s, n, r), d = new lt(a, new Map(this.editor.model.catalog));
    this.drill = [...this.drill, { id: o, name: s.name, editor: d, fed: c }], this.updateComplete.then(() => {
      var h;
      return (h = this.canvas) == null ? void 0 : h.fit();
    });
  }
  /** Live state of the shown drill level (recomputed when the live state changes). */
  drillLive() {
    const e = this.drill.at(-1), t = this.live;
    if (!e || !t) return t;
    const n = this.scoped;
    if (n && n.live === t && n.prefix === e.id && n.version === t.version) return n.view;
    const s = e.editor.model.plan.blocks.filter((r) => Ee(r.type)).map((r) => {
      var a;
      return { id: r.id, outputs: ((a = this.blockTypes.find((c) => Lt(c.id) === r.type)) == null ? void 0 : a.outputs) ?? [] };
    }), o = Nd(t, e.id, s);
    return this.scoped = { live: t, prefix: e.id, version: t.version, view: o }, o;
  }
  renderCrumbs() {
    if (!this.drill.length) return "";
    const e = this.editor;
    return v`<div class="crumbs">
      <a @click=${() => this.drill = []}>${e.model.plan.name || e.model.plan.id}</a>
      ${this.drill.map((t, n) => v`<span>›</span>${n === this.drill.length - 1 ? v`<b title=${t.id}>${t.id.split("/").at(-1)} (${t.name})</b>` : v`<a title=${t.id} @click=${() => this.drill = this.drill.slice(0, n + 1)}>${t.id.split("/").at(-1)} (${t.name})</a>`}`)}
      <span class="ro">${l("read-only")}</span>
      <button title=${l("Back (Esc)")} @click=${() => this.drill = this.drill.slice(0, -1)}>×</button>
    </div>`;
  }
  async setForce(e, t, n) {
    var o;
    const s = this.editor;
    if (!(!s || !this.live))
      try {
        const r = this.sim;
        let a;
        if (r) {
          const d = await this.api.simSet(r.session, wh((o = s.model.block(e)) == null ? void 0 : o.type, e, t, n));
          r.setInfo(d.sim), a = d.forces;
        } else a = await this.api.force(s.model.plan.id, e, t, n);
        const c = this.live;
        if (!c) return;
        c.apply({ forces: a, removed: { forces: [...c.forces.keys()].filter((d) => !(d in a)) } }), this.liveVersion = c.version;
      } catch (r) {
        this.fail(r);
      }
  }
  /** Persisted manual mode from the online popup; updates the local plan without dirtying it. */
  async setHand(e, t, n) {
    var o, r, a;
    const s = this.editor;
    if (!(!s || this.sim)) {
      if (s.history.dirty) return this.notify(l("Save first: manual mode changes the saved plan"), "error");
      try {
        const c = await this.api.hand(s.model.plan.id, e, t, n), d = s.model.block(e);
        if (s.model.plan.rev = c.rev, d) {
          const u = { ...d.hand };
          c.hand ? u[t] = c.hand : delete u[t], Object.keys(u).length ? d.hand = u : delete d.hand;
        }
        this.requestUpdate(), (r = (o = this.shadowRoot) == null ? void 0 : o.querySelector("yaac-canvas")) == null || r.requestUpdate(), this.notify((a = c.hand) != null && a.on ? l("{port} in manual mode", { port: `${e}.${t}` }) : l("{port} back to automatic", { port: `${e}.${t}` })), await this.refresh();
      } catch (c) {
        this.fail(c);
      }
    }
  }
  async releaseAll() {
    const e = this.live;
    if (e)
      for (const t of [...e.forces.keys()]) {
        const n = t.lastIndexOf(".");
        await this.setForce(t.slice(0, n), t.slice(n + 1), null);
      }
  }
  async toggleEnabled() {
    const e = this.editor, t = this.plans.find((n) => n.id === (e == null ? void 0 : e.model.plan.id));
    if (!(!e || !t))
      try {
        const n = await this.api.enablePlan(t.id, !t.enabled);
        e.model.plan.enabled = n.enabled, await this.refresh();
      } catch (n) {
        this.fail(n);
      }
  }
  /** Online: send the edited block to the running plan (live when possible), undo on error. */
  async tuneBlock(e) {
    const t = this.editor, n = t == null ? void 0 : t.model.block(e);
    if (!(!t || !n || !this.live)) {
      if (this.sim) {
        try {
          await this.api.simSet(this.sim.session, { action: "set_params", block_id: e, params: n.params }), this.notify(l("{id}: applied in the simulation (save to keep it)", { id: e }));
        } catch (s) {
          t.undo(), this.fail(s);
        }
        this.requestUpdate();
        return;
      }
      try {
        const s = await this.api.tune(
          t.model.plan.id,
          e,
          { params: n.params, comment: n.comment ?? "", expose: n.expose ?? {}, hand: n.hand ?? {}, retain: n.retain !== !1 },
          t.model.plan.rev
        );
        t.model.plan.rev = s.rev, t.history.markSaved(), this.notify(s.live ? l("{id}: applied (live)", { id: e }) : l("{id}: applied, plan restarted", { id: e })), await this.refresh();
      } catch (s) {
        t.undo(), t.history.markSaved(), this.fail(s);
      }
      this.requestUpdate();
    }
  }
  editBlock(e) {
    var t, n;
    if (this.live && !this.sim && ((t = this.editor) != null && t.history.dirty))
      return this.notify(l("Unsaved changes: switch to edit mode and save first"), "error");
    e && ((n = this.editor) != null && n.model.block(e)) && (this.dialog = { kind: "block", id: e });
  }
  closeDialog() {
    var e;
    this.dialog = null, (e = this.canvas) == null || e.focus();
  }
  renderDialog() {
    var a, c, d, u, h;
    const e = this.editor, t = this.dialog;
    if (!e || !t) return "";
    if (t.kind === "history")
      return v`<yaac-history-dialog .api=${this.api} .planId=${e.model.plan.id} .planName=${e.model.plan.name}
        .viewing=${((a = this.revView) == null ? void 0 : a.info.rev) ?? 0}
        @close=${() => this.closeDialog()}
        @show=${(p) => void this.showRevision(p.detail.rev)}
        @restore=${(p) => void this.restoreRevision(p.detail.rev)}></yaac-history-dialog>`;
    if (t.kind === "refRename")
      return v`<yaac-ref-rename-dialog .from=${t.from} .to=${t.to} .links=${t.links} .planId=${e.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(p) => {
        const y = p.detail.map((g) => ({ plan_id: g.plan_id, block_id: g.block_id, from: t.from, to: t.to }));
        e.updateBlock(t.id, t.patch, y), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (t.kind === "signals")
      return v`<yaac-signal-dialog .inputs=${Qd(e.model.plan, e.model.catalog)} .signals=${Ys(e.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(p) => this.applySignals(p.detail)}></yaac-signal-dialog>`;
    if (t.kind === "scenarios")
      return v`<yaac-scenario-dialog .scenarios=${en(e.model.plan)} ?canSave=${!!((c = this.sim) != null && c.session) && !this.sim.ended}
        @close=${() => this.closeDialog()}
        @save=${(p) => void this.saveScenario(p.detail.name)}
        @delete=${(p) => this.deleteScenario(p.detail.name)}></yaac-scenario-dialog>`;
    if (t.kind === "plan")
      return v`<yaac-plan-dialog .plan=${e.model.plan} .groups=${[...new Set(this.plans.map((p) => p.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((p) => p.id === e.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(p) => {
        e.setPlanSettings(p.detail), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (t.kind === "areaType") {
      const p = e.model.block(t.frame), y = ((p == null ? void 0 : p.comment) ?? "").split(/\r?\n/)[0].trim();
      return v`<yaac-type-dialog mode="area" .typeName=${y} .taken=${this.blockTypes.map((g) => g.id)}
        .problems=${(g) => Yo(e.model, t.frame, g).problems}
        @close=${() => this.closeDialog()}
        @apply=${(g) => this.saveAreaAsType(t.frame, g.detail)}></yaac-type-dialog>`;
    }
    if (t.kind === "typeSettings") {
      const p = this.blockTypes.find((y) => y.id === t.id);
      return p ? v`<yaac-type-dialog mode="edit" .typeId=${p.id} .typeName=${p.name} .desc=${p.desc ?? ""}
        .usedBy=${[...(((d = p.used_by) == null ? void 0 : d.plans) ?? []).map((y) => this.planName(y)), ...((u = p.used_by) == null ? void 0 : u.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(y) => this.setTypeMeta(p.id, y.detail)}></yaac-type-dialog>` : "";
    }
    const n = e.model.block(t.id), s = n && K(e.model.catalog, n);
    if (!n || !s) return "";
    const o = new Set(e.model.plan.wires.filter((p) => p.to[0] === n.id).map((p) => p.to[1])), r = {};
    if (this.live)
      for (const p of e.model.plan.wires.filter((y) => y.to[0] === n.id)) {
        const y = this.live.value(p.from[0], p.from[1]);
        typeof y == "number" && (r[p.to[1]] = y);
      }
    return v`<yaac-block-dialog .block=${n} .refNames=${Bl(e.refs)} .entry=${s} .wired=${o} .states=${((h = this.hass) == null ? void 0 : h.states) ?? {}} .liveInputs=${r}
      .codePolicy=${this.codePolicy} .codeCheck=${(p) => this.api.codeCheck(p)}
      .idError=${this.live ? void 0 : (p) => oa(e.model, n.id, p)}
      ?typeActions=${!this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: n.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(n.type.slice($t.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(p) => {
      var m;
      const y = String(n.params.name ?? ""), g = String(((m = p.detail.params) == null ? void 0 : m.name) ?? y), f = g !== y ? Pl(e.refs, e.model.plan, n.id, y) : [];
      if (f.length) {
        this.dialog = { kind: "refRename", id: n.id, patch: p.detail, from: y, to: g, links: f };
        return;
      }
      const b = e.updateBlock(n.id, p.detail, [], p.detail.portMap);
      this.closeDialog(), b && this.live && this.tuneBlock(n.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav() {
    const e = this.editor, t = e == null ? void 0 : e.model.plan.id, n = [...this.plans];
    if (e && !this.typeEdit && !n.some((a) => a.id === t) && n.push({ id: t, name: `${e.model.plan.name} (${l("new")})`, group: e.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen)
      return v`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const s = !!this.live, o = n.find((a) => a.id === this.dragPlan), r = (a) => ({
      kind: "plan",
      plan: a,
      current: a.id === t,
      saved: this.plans.some((c) => c.id === a.id),
      online: s
    });
    return v`<nav class="nav" @contextmenu=${(a) => this.openNavMenu(a, { kind: "empty" })}>
      <div class="navhead"><span>${l("Plans")}</span><button class="navbtn" title=${l("Collapse navigator")} @click=${() => this.toggleNav()}>«</button></div>
      <div class="navtree">
      ${Cl(n).map(
      (a) => {
        var c;
        return v`<details open class=${this.dropGroup === a.group ? "drop" : ""}
            @dragover=${(d) => {
          !o || yr(o, a.group) === null || (d.preventDefault(), d.dataTransfer.dropEffect = "move", this.dropGroup = a.group);
        }}
            @dragleave=${(d) => {
          !d.currentTarget.contains(d.relatedTarget) && this.dropGroup === a.group && (this.dropGroup = "");
        }}
            @drop=${(d) => {
          d.preventDefault(), this.dropOnGroup(a.group);
        }}>
          <summary @contextmenu=${(d) => this.openNavMenu(d, { kind: "group", group: a.group })}>${((c = this.renaming) == null ? void 0 : c.kind) === "group" && this.renaming.key === a.group ? this.renameInput(a.group, (d) => this.renameGroup(a.group, d)) : l(a.group)}</summary>
          ${a.plans.map((d) => {
          var g;
          const u = d.id === t, h = u ? e.sheets : Ze(d), p = (u ? e.model.plan.name : d.name) || d.id, y = ((g = this.renaming) == null ? void 0 : g.kind) === "plan" && this.renaming.key === d.id;
          return v`<div class="plan ${u ? "on" : ""} ${this.dragPlan === d.id ? "dragging" : ""}" title=${vr(d) || l(gr[d.status] ?? d.status)}
                draggable=${y ? "false" : "true"}
                @dragstart=${(f) => {
            f.dataTransfer.setData("application/x-yaac-plan", d.id), f.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = d.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !u && !y && this.open(d.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: d.id }}
                @contextmenu=${(f) => this.openNavMenu(f, r(d))}>
                <span class="led ${d.status}"></span>${y ? this.renameInput(p, (f) => this.renamePlan(d.id, f)) : p}</div>
              ${h.length > 1 || u ? h.map(
            (f) => v`<div class="sheet ${u && e.sheet === f.id ? "on" : ""}"
                      @contextmenu=${(b) => this.openNavMenu(b, r(d))}
                      @click=${() => this.gotoSheet(d.id, f.id)}>${f.name}</div>`
          ) : ""}`;
        })}</details>`;
      }
    )}
      ${this.blockTypes.length ? v`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${this.blockTypes.map((a) => {
      var u, h;
      const c = ((u = this.typeEdit) == null ? void 0 : u.id) === a.id, d = ((h = a.used_by) == null ? void 0 : h.plans.length) ?? 0;
      return v`<div class="plan ${c ? "on" : ""}" title=${`${a.desc || a.id}
${d === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: d })}`}
                @click=${() => !c && this.openType(a.id)}
                @contextmenu=${(p) => this.openNavMenu(p, { kind: "type", type: a, current: c })}>
                <span class="led type"></span>${a.name || a.id}</div>`;
    })}</details>` : ""}
      ${this.deleted.length ? v`<details class="deleted">
            <summary>${l("Deleted plans")} (${this.deleted.length})</summary>
            ${this.deleted.map(
      (a) => v`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: a.rev, time: cs(a.archived) })}${a.by ? ` (${a.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(a)}><span class="led"></span>${a.name}</div>`
    )}</details>` : ""}
      ${o ? v`<div class="newgroup ${this.dropGroup === Mn ? "drop" : ""}"
            @dragover=${(a) => {
      a.preventDefault(), this.dropGroup = Mn;
    }}
            @dragleave=${() => this.dropGroup === Mn && (this.dropGroup = "")}
            @drop=${(a) => {
      a.preventDefault(), this.dropOnGroup(Mn);
    }}>+ ${l("Drop here for a new group")}</div>` : ""}
      </div>
    </nav>`;
  }
  /** Inline name field in the navigator: Enter or leaving it commits, Escape cancels. */
  renameInput(e, t) {
    let n = !1;
    const s = (o) => {
      n || (n = !0, this.renaming = null, o !== null && o.trim() && o.trim() !== e && t(o.trim()));
    };
    return v`<input class="ren" .value=${e} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
      @click=${(o) => o.stopPropagation()} @dblclick=${(o) => o.stopPropagation()}
      @keydown=${(o) => {
      o.stopPropagation(), o.key === "Enter" ? s(o.target.value) : o.key === "Escape" && s(null);
    }}
      @blur=${(o) => s(o.target.value)} />`;
  }
  openNavMenu(e, t) {
    var n, s;
    (s = (n = e.target).closest) != null && s.call(n, "input") || (e.preventDefault(), e.stopPropagation(), this.navCtx = { x: e.clientX, y: e.clientY, target: t });
  }
  renderNavMenu() {
    const e = this.navCtx;
    if (!e) return "";
    const t = (n) => {
      n.preventDefault(), this.navCtx = null;
    };
    return v`<div class="ctxback" @pointerdown=${t} @contextmenu=${t}></div>
      <div class="ctxmenu" role="menu" style="left:${e.x}px;top:${e.y}px"
        @keydown=${(n) => n.key === "Escape" && t(n)}>
        ${yp(e.target).map(
      (n) => n ? v`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => void this.navAction(n.action, e.target)}>${l(n.label)}</button>` : v`<hr />`
    )}
      </div>`;
  }
  /** Keep the context menu inside the window and focus its first entry; focus a new rename field. */
  updated(e) {
    var s;
    if (e.has("renaming") && this.renaming) {
      const o = this.renderRoot.querySelector(".nav input.ren");
      o == null || o.focus(), o == null || o.select();
    }
    if (!e.has("navCtx") || !this.navCtx) return;
    const t = this.renderRoot.querySelector(".ctxmenu");
    if (!t) return;
    const n = t.getBoundingClientRect();
    n.right > innerWidth - 4 && (t.style.left = `${Math.max(4, innerWidth - n.width - 4)}px`), n.bottom > innerHeight - 4 && (t.style.top = `${Math.max(4, innerHeight - n.height - 4)}px`), (s = t.querySelector("button:not([disabled])")) == null || s.focus();
  }
  async navAction(e, t) {
    var r, a;
    if (this.navCtx = null, t.kind === "type") {
      e === "open" ? await this.openType(t.type.id) : e === "settings" ? this.dialog = { kind: "typeSettings", id: t.type.id } : e === "delete" && await this.deleteType(t.type.id);
      return;
    }
    if (t.kind !== "plan") {
      e === "new" ? this.newPlan(t.kind === "group" ? es(t.group) : "") : e === "import" ? this.importFile() : e === "rename-group" && t.kind === "group" && (this.renaming = { kind: "group", key: t.group });
      return;
    }
    const { plan: n, current: s } = t, o = async () => s ? this.editor.model.toJSON() : await this.api.getPlan(n.id);
    try {
      switch (e) {
        case "open":
          return await this.open(n.id);
        case "rename":
          this.renaming = { kind: "plan", key: n.id };
          return;
        case "settings":
          s || await this.open(n.id), ((r = this.editor) == null ? void 0 : r.model.plan.id) === n.id && (this.dialog = { kind: "plan" });
          return;
        case "versions":
          s || await this.open(n.id), ((a = this.editor) == null ? void 0 : a.model.plan.id) === n.id && (this.dialog = { kind: "history" });
          return;
        case "duplicate":
          return this.loadUnsaved(hr(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
        case "export":
          return this.download(await o());
        case "enable":
        case "disable": {
          const c = await this.api.enablePlan(n.id, e === "enable");
          return s && (this.editor.model.plan.enabled = c.enabled), await this.refresh(), this.notify(c.enabled ? l("Plan enabled") : l("Plan disabled"));
        }
        case "delete":
          return s ? await this.deleteCurrent() : confirm(l("Delete plan “{name}”? It can be restored from “Deleted plans”.", { name: n.name || n.id })) ? (await this.api.deletePlan(n.id), await this.refresh(), this.notify(l("Plan deleted"))) : void 0;
      }
    } catch (c) {
      this.fail(c);
    }
  }
  /** Rename or move a plan: saved plans via the backend (no restart), the open unsaved one in the editor. */
  async setMeta(e, t) {
    const n = this.editor, s = (n == null ? void 0 : n.model.plan.id) === e ? n : void 0;
    if (!this.plans.some((r) => r.id === e)) {
      s == null || s.setPlanSettings(t);
      return;
    }
    const o = await this.api.setPlanMeta(e, t);
    if (s) {
      const r = s.model.plan;
      t.name !== void 0 && (r.name = o.name), t.group !== void 0 && (r.group = o.group || void 0), r.rev = o.rev;
    }
  }
  async renamePlan(e, t) {
    try {
      await this.setMeta(e, { name: t }), await this.refresh();
    } catch (n) {
      this.fail(n);
    }
  }
  async renameGroup(e, t) {
    const n = mp(this.plans, e, t), s = this.editor;
    try {
      for (const o of n) await this.setMeta(o, { group: es(t) });
      s && !this.plans.some((o) => o.id === s.model.plan.id) && ds(s.model.plan) === e && s.setPlanSettings({ group: es(t) }), await this.refresh();
    } catch (o) {
      this.fail(o), await this.refresh();
    }
  }
  async dropOnGroup(e) {
    var o, r;
    const t = this.dragPlan;
    this.dragPlan = this.dropGroup = "";
    const n = this.plans.find((a) => a.id === t) ?? (((o = this.editor) == null ? void 0 : o.model.plan.id) === t ? this.editor.model.plan : void 0);
    if (!n) return;
    if (e === Mn) {
      const a = (r = prompt(l("Name of the new group"))) == null ? void 0 : r.trim();
      if (!a) return;
      e = a;
    }
    const s = yr(n, e);
    if (s !== null)
      try {
        await this.setMeta(t, { group: s }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: n.name || t, group: l(s || Ye) }));
      } catch (a) {
        this.fail(a);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const e = this.editor;
    return e ? ip(this.haLog, e.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const e = this.editor;
    if (!e) return "";
    const t = this.logHits, n = e.model.plan.id, s = this.logSeen[n] ?? 0, o = op(t, s), r = rp(o ? t.filter((d) => d.entry.timestamp > s) : t), a = o ? r === "ERROR" || r === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
    return v`<button class="logbtn ${a}" title=${l("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${Q(o ? "warning" : "list")}
        ${o ? v`<span class="n"><span>${o}</span></span>` : t.length ? v`<span>${t.length}</span>` : ""}</button>
      ${this.logOpen ? v`<div class="logpop">
            <header>
              <div class="tabs">
                <button class=${c === "events" ? "on" : ""} @click=${() => this.setLogTab("events")}>${l("Events")}</button>
                <button class=${c === "ha" ? "on" : ""} @click=${() => this.setLogTab("ha")}>${l("Home Assistant log")}${t.length ? ` (${t.length})` : ""}</button>
              </div>
              <span class="sp"></span>
              ${c === "events" ? v`<button title=${this.tail.paused ? l("Show the new entries and follow again") : l("Stop adding new entries to the list")}
                      @click=${() => this.toggleEventPause()}>${this.tail.paused ? l("Resume ({n} new)", { n: this.tail.pending }) : l("Pause")}</button>
                    <button title=${l("Delete all entries of the event log")} @click=${() => void this.clearEventLog()}>${l("Clear")}</button>` : v`<button title=${l("Load the log again")} @click=${() => void this.loadLog()}>${l("Refresh")}</button>
                    <button ?disabled=${!o} @click=${() => this.markLogSeen(n, t)}>${l("Mark as read")}</button>`}
              <button title=${l("Close")} @click=${() => this.toggleConsole(!1)}>✕</button></header>
            ${c === "events" ? this.renderEvents() : this.renderHaLog(t, s)}
          </div>` : ""}`;
  }
  when(e) {
    const t = new Date(e * 1e3);
    return t.toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? t.toLocaleTimeString() : t.toLocaleString();
  }
  /** YAAC event log: filters and the entries, newest first (click opens the plan at the block). */
  renderEvents() {
    this.evVersion;
    const e = this.evFilter, t = this.tail.entries, { plans: n, entities: s } = dp(t), o = new Map(this.plans.map((h) => [h.id, h.name || h.id])), r = (h) => o.get(h) ?? h, a = cp(t, e), c = 300, d = (h) => this.evFilter = { ...e, ...h }, u = (h) => h.target.value;
    return v`<div class="evfilter">
        <select title=${l("Plan")} @change=${(h) => d({ plan: u(h) })}>
          <option value="" ?selected=${!e.plan}>${l("All plans")}</option>
          ${n.map((h) => v`<option value=${h} ?selected=${e.plan === h}>${r(h)}</option>`)}
        </select>
        <select title=${l("Entity")} @change=${(h) => d({ entity: u(h) })}>
          <option value="" ?selected=${!e.entity}>${l("All entities")}</option>
          ${s.map((h) => v`<option value=${h} ?selected=${e.entity === h}>${h}</option>`)}
        </select>
        <select title=${l("Kind")} @change=${(h) => d({ kinds: u(h) ? [u(h)] : [] })}>
          <option value="" ?selected=${!e.kinds.length}>${l("All kinds")}</option>
          ${ap.map((h) => v`<option value=${h} ?selected=${e.kinds[0] === h}>${pr(h)}</option>`)}
        </select>
      </div>
      ${a.slice(0, c).map((h) => this.renderEvent(h, r))}
      ${a.length > c ? v`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: a.length - c })}</div>` : ""}
      <div class="hint">${t.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(e, t) {
    const n = up(e), s = mr(e);
    return v`<div class="logitem ${n}" title=${s != null && s.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(e)}>
        <div class="meta"><span class="lvl ${n}">${pr(e.kind)}</span><span>${this.when(e.ts)}</span>
          ${e.plan ? v`<span>${t(e.plan)}</span>` : ""}</div>
        <div class="msg">${fp(e)}${e.trigger ? v`<span class="trg"> ← ${pp(e.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(e, t) {
    const n = (s) => {
      const o = [];
      let r = Da(s.entry).trim();
      for (; ; ) {
        let a = -1, c = "";
        for (const d of s.entities) {
          const u = r.indexOf(d);
          u >= 0 && (a < 0 || u < a) && ([a, c] = [u, d]);
        }
        if (a < 0) break;
        o.push(r.slice(0, a), v`<mark>${c}</mark>`), r = r.slice(a + c.length);
      }
      return o.push(r), o;
    };
    return v`${e.map(
      (s) => v`<div class="logitem ${s.entry.timestamp > t ? "new" : ""}" title=${l("Click to select the block")}
          @click=${() => this.showLogBlocks(s)}>
          <div class="meta"><span class="lvl ${s.entry.level.toUpperCase()}">${s.entry.level}</span>
            <span>${this.when(s.entry.timestamp)}</span>${(s.entry.count ?? 1) > 1 ? v`<span>${l("{n}×", { n: s.entry.count ?? 1 })}</span>` : ""}
            <span>${s.entry.name}</span></div>
          <div class="msg">${n(s)}</div></div>`
    )}
      <div class="hint">${l("Warnings and errors since the last Home Assistant start that name an entity of this plan.")}</div>`;
  }
  toggleConsole(e = !this.logOpen) {
    this.logOpen = e, e ? this.startEvents() : this.stopEvents();
  }
  setLogTab(e) {
    this.logTab = e, localStorage.setItem("yaac-logtab", e);
  }
  /** Live tail of the event log while the console is open. */
  async startEvents() {
    if (!(this.evUnsub || !this.api))
      try {
        this.evUnsub = await this.api.subscribeEvents((e) => {
          this.tail.push(e), this.evVersion++;
        }), this.logOpen || this.stopEvents();
      } catch (e) {
        this.fail(e);
      }
  }
  stopEvents() {
    var e;
    (e = this.evUnsub) == null || e.call(this), this.evUnsub = void 0;
  }
  toggleEventPause() {
    this.tail.paused ? this.tail.resume() : this.tail.pause(), this.evVersion++;
  }
  async clearEventLog() {
    if (confirm(l("Delete all entries of the event log? This cannot be undone.")))
      try {
        await this.api.clearEvents(), this.tail.clear(), this.evVersion++;
      } catch (e) {
        this.fail(e);
      }
  }
  /** Open the plan of an event (if another one is open) and select its block. */
  async showEvent(e) {
    var o, r;
    const t = mr(e);
    if (!t || !this.plans.some((a) => a.id === t.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== t.plan && await this.open(t.plan);
    const n = this.editor, s = t.block && (n == null ? void 0 : n.model.plan.id) === t.plan ? n.model.block(t.block) : void 0;
    !n || !s || (n.setSheet(De(n.model.plan, s)), n.selection.set([s.id]), (r = this.canvas) == null || r.focus());
  }
  markLogSeen(e, t) {
    this.logSeen = { ...this.logSeen, [e]: Math.max(...t.map((n) => n.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(e) {
    var o;
    const t = this.editor, n = t && e.blocks.length ? t.model.block(e.blocks[0]) : void 0;
    if (!t || !n) return;
    const s = De(t.model.plan, n);
    t.setSheet(s), t.selection.set(e.blocks.filter((r) => {
      const a = t.model.block(r);
      return !!a && De(t.model.plan, a) === s;
    })), (o = this.canvas) == null || o.focus();
  }
  toggleNav() {
    this.navOpen = !this.navOpen, localStorage.setItem("yaac-nav", this.navOpen ? "1" : "0");
  }
  async gotoSheet(e, t, n) {
    var o;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e && await this.open(e);
    const s = this.editor;
    !s || s.model.plan.id !== e || (s.setSheet(t), n && s.selection.set([n]), this.fitSoon());
  }
  fitSoon() {
    requestAnimationFrame(() => {
      var e;
      return (e = this.renderRoot.querySelector("yaac-canvas")) == null ? void 0 : e.fit();
    });
  }
  /** Sheet tabs under the canvas; drop selected blocks on a tab to move them. */
  renderTabs(e, t) {
    const n = /* @__PURE__ */ new Map();
    for (const o of e.model.plan.blocks) n.set(De(e.model.plan, o), (n.get(De(e.model.plan, o)) ?? 0) + 1);
    const s = !t && !this.starting;
    return v`<div class="tabs">
      ${e.sheets.map((o, r) => {
      const a = Al(e.model.plan, o.id, e.sheet === o.id, s);
      return v`<div class="tab ${e.sheet === o.id ? "on" : ""} ${this.dropSheet === o.id ? "drop" : ""}"
          title=${s ? l("Click: show · double-click: rename") : o.name}
          @click=${() => {
        e.setSheet(o.id), this.fitSoon();
      }}
          @dblclick=${() => s && this.renameSheet(e, o.id)}>
          ${o.name}<span class="n">${n.get(o.id) ?? 0}</span>
          ${a.move ? v`<span class="tb" title=${l("Move left")} @click=${(c) => this.sheetOp(c, () => r > 0 && e.moveSheet(o.id, -1))}>‹</span>
                <span class="tb" title=${l("Move right")} @click=${(c) => this.sheetOp(c, () => e.moveSheet(o.id, 1))}>›</span>` : ""}
          ${a.remove ? v`<span class="tb del" title=${l("Delete empty sheet")} @click=${(c) => this.sheetOp(c, () => {
        const d = e.removeSheet(o.id);
        d && this.notify(d, "error");
      })}>×</span>` : ""}</div>`;
    })}
      ${s ? v`<button title=${l("Add sheet")} @click=${() => {
      e.addSheet(), this.requestUpdate();
    }}>+</button>` : ""}
      ${s && e.selection.size && e.sheets.length > 1 ? v`<select title=${l("Move selection to another sheet")} @change=${(o) => {
      const r = o.target.value;
      o.target.value = "";
      const a = r && e.moveSelectionToSheet(r);
      a && this.notify(a, "error"), this.requestUpdate();
    }}>
            <option value="">${l("Move selection to …")}</option>
            ${e.sheets.filter((o) => o.id !== e.sheet).map((o) => v`<option value=${o.id}>${o.name}</option>`)}
          </select>` : ""}
    </div>`;
  }
  renameSheet(e, t) {
    const n = e.sheets.find((o) => o.id === t), s = prompt(l("Sheet name"), (n == null ? void 0 : n.name) ?? "");
    s !== null && e.renameSheet(t, s), this.requestUpdate();
  }
  arrange() {
    var t;
    const e = (t = this.editor) == null ? void 0 : t.arrange();
    if (!e) return this.notify(l("Nothing to arrange"), "error");
    this.notify(l("Arrangement {i}/{n}: {name}", { i: e.i + 1, n: e.n, name: l(e.name) })), this.fitSoon();
  }
  sheetOp(e, t) {
    e.stopPropagation(), t(), this.requestUpdate();
  }
  notify(e, t = "ok") {
    this.message = e, this.messageKind = t, clearTimeout(this.messageTimer), e && (this.messageTimer = window.setTimeout(() => this.message = "", t === "error" ? 8e3 : 3e3));
  }
  fail(e) {
    if (!(e instanceof nn)) return this.notify(String(e), "error");
    const t = e.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : e.errors.length && e.message !== e.errors.join("; ") ? `${Se(e.message)}: ${e.errors.map(Se).join("; ")}` : e.errors.length === 1 ? Se(e.errors[0]) : Se(e.message);
    this.notify(t, "error");
  }
  render() {
    var d, u, h, p, y, g, f, b;
    const e = this.editor, t = e == null ? void 0 : e.model.plan.id, n = this.plans.find((m) => m.id === t), s = (n == null ? void 0 : n.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, r = ((d = this.live) == null ? void 0 : d.forces.size) ?? 0, a = [...(((u = this.live) == null ? void 0 : u.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([m, w]) => `${m} = ${w}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    return v`
      <div class="toolbar">
        <div class="brand"><span class="logo">${Q("logo", 18)}</span><span>YAAC<span class="version">${$p}</span></span></div>
        <div class="select">
          <select title=${l("Choose plan")} @change=${(m) => this.open(m.target.value)}>
            ${this.plans.map(
      (m) => v`<option value=${m.id} ?selected=${m.id === t}>${(m.id === t ? e.model.plan.name : m.name) || m.id}</option>`
    )}
            ${e && !n ? v`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${e.model.plan.name}` : `${e.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title=${l("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${Q("file")}<span class="label">${l("New")}</span></button>
          <button title=${l("Duplicate")} ?disabled=${!e || o || !!this.typeEdit} @click=${() => this.duplicate()}>${Q("copy")}</button>
          <button title=${l("Export as JSON")} ?disabled=${!e || !!this.typeEdit} @click=${() => this.exportCurrent()}>${Q("download")}</button>
          <button title=${l("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${Q("upload")}</button>
          <button title=${this.typeEdit ? l("Delete block type") : l("Delete plan")} ?disabled=${!e || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${Q("trash")}</button>
          <button title=${this.typeEdit ? l("Block type settings") : l("Plan settings")} ?disabled=${!e || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${Q("gear")}</button>
          <button title=${l("Versions")} ?disabled=${!n || !!this.typeEdit} @click=${() => this.dialog = { kind: "history" }}>${Q("history")}</button>
        </div>
        <div class="group">
          <button title=${l("Undo (Ctrl+Z)")} ?disabled=${o || !(e != null && e.history.canUndo)} @click=${() => e == null ? void 0 : e.undo()}>${Q("undo")}</button>
          <button title=${l("Redo (Ctrl+Y)")} ?disabled=${o || !(e != null && e.history.canRedo)} @click=${() => e == null ? void 0 : e.redo()}>${Q("redo")}</button>
          <button title=${l("Properties (double-click, Enter)")} ?disabled=${o || !(e != null && e.singleBlock)}
            @click=${() => this.editBlock((e == null ? void 0 : e.singleBlock) ?? null)}>${Q("sliders")}</button>
          <button title=${l("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !e}
            @click=${() => this.arrange()}>${Q("layout")}<span class="label">${l("Arrange")}</span></button>
          <button title=${l("Save selection as snippet")} ?disabled=${o || !(e != null && e.selection.size)}
            @click=${() => this.saveSnippet()}>${Q("snippet")}</button>
          <button title=${l("Delete selection (Del)")} ?disabled=${o || !(e != null && e.selection.size)} @click=${() => e == null ? void 0 : e.deleteSelection()}>
            ${Q("trash")}
          </button>
        </div>
        <div class="mode">
          <button class=${o ? "" : "on"} title=${l("Edit")} ?disabled=${!e} @click=${() => {
      this.closeRevision(), this.stopLive();
    }}>
            ${Q("edit")}<span class="label">Edit</span></button>
          <button class="${this.backtest ? "on backtest" : ""}" ?disabled=${!e || !!this.typeEdit}
            title=${l("Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them")}
            @click=${() => this.backtest ? void 0 : this.goBacktest()}>${Q("chart")}<span class="label">${l("Backtest")}</span></button>
          <button class="${this.sim ? "on sim" : ""}" ?disabled=${!e || !!this.typeEdit || this.simStarting}
            title=${l("Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)")}
            @click=${() => this.goSim()}>${Q("flask")}<span class="label">${this.simStarting ? l("Starting…") : l("Simulation")}</span><span class="beta" title=${l("Beta: still being tested, may change")}>${l("BETA")}</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" ?disabled=${!e || !n}
            title=${n ? l("Online: live values, click an output to force it") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => this.goOnline()}>${Q("play")}<span class="label">Online</span></button>
        </div>
        ${n && !this.typeEdit ? v`<button title=${n.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${n.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${r ? v`<span class="chip forces" title="${a}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${r === 1 ? l("1 force active") : l("{n} forces active", { n: r })}</span>` : ""}
        ${e ? v`${this.typeEdit ? v`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((h = this.typeEdit.used_by) == null ? void 0 : h.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((p = this.typeEdit.used_by) == null ? void 0 : p.plans.length) ?? 0 })}</span>` : v`<span class="chip ${s}" title=${vr(n)}><span class="led"></span>${l(gr[s] ?? s)}</span>`}
              ${o && ((y = this.live) != null && y.load) ? v`<span class="chip count" title=${Cd(this.live.load)}>${Od(this.live.load)}</span>` : ""}
              ${this.codePolicy && !this.codePolicy.code && So(e.model.plan.blocks).length ? v`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: e.model.plan.blocks.length })}</span>` : ""}
        <button title=${l(Mp[this.themeMode])} @click=${() => this.toggleTheme()}>${Q(c)}</button>
        <span class="divider"></span>
        <button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!e || !!this.revView} @click=${() => this.save()}>
          ${Q("save")}<span class="label">${l("Save")}</span>${e != null && e.history.dirty ? v`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main ${this.sim ? "sim" : this.live ? "online" : this.backtest ? "backtest" : ""}" @yaac-port-pick=${(m) => this.pickPort(m.detail.id, m.detail.port, m.detail.dir)} @yaac-force=${(m) => this.setForce(m.detail.id, m.detail.port, m.detail.value)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-ref-jump=${(m) => this.jumpRef(m.detail.id)}
        @yaac-tune=${(m) => this.tuneBlock(m.detail.id)}
        @yaac-hand=${(m) => this.setHand(m.detail.id, m.detail.port, m.detail.change)} @yaac-edit-block=${(m) => this.editBlock(m.detail.id)}
        @keydown=${(m) => {
      (m.ctrlKey || m.metaKey) && m.key.toLowerCase() === "s" && !o && (m.preventDefault(), this.save()), m.key === "Escape" && this.drill.length ? this.drill = this.drill.slice(0, -1) : m.key === "Escape" && this.revView && this.closeRevision();
    }}
        @yaac-drill=${(m) => this.drillInto(m.detail.id)}>
        ${this.renderNav()}
        ${o ? "" : v`<yaac-library .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-snippet-insert=${(m) => this.insertSnippet(m.detail.id)}
          @yaac-snippet-delete=${(m) => this.deleteSnippet(m.detail.id)}
          @yaac-type-open=${(m) => this.openType(m.detail.id)}></yaac-library>`}
        <div class="work">
          ${this.renderLog()}
          ${this.renderCrumbs()}${this.renderRevBar()}
          <yaac-canvas .editor=${((g = this.revView) == null ? void 0 : g.editor) ?? ((f = this.drill.at(-1)) == null ? void 0 : f.editor) ?? e} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest || !!this.revView} .pick=${!!this.backtest} .sim=${!!this.sim} .fed=${((b = this.drill.at(-1)) == null ? void 0 : b.fed) ?? Sp}
            @yaac-snippet-inserted=${(m) => this.snippetInserted(m.detail.name, m.detail.ids)}></yaac-canvas>
          ${this.renderTrend()}
          ${this.renderSimBar()}
          ${this.revView ? this.renderTabs(this.revView.editor, !0) : e && !this.drill.length ? this.renderTabs(e, o) : ""}
        </div>
        ${this.renderDialog()}${this.renderNavMenu()}
        ${this.message ? v`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
Fi.styles = [
  xp,
  Ce`
      :host { display: flex; flex-direction: column; height: 100vh; height: 100dvh; box-sizing: border-box; overflow: hidden; color: var(--yaac-text);
        font: 14px var(--yaac-font); background: var(--yaac-bg); -webkit-font-smoothing: antialiased; }
      .toolbar { display: flex; align-items: center; gap: 8px; height: 56px; padding: 0 12px; flex-shrink: 0;
        position: relative; z-index: 1; background: var(--yaac-surface); border-bottom: 1px solid var(--yaac-border);
        box-shadow: 0 1px 3px var(--yaac-shadow); }
      .brand { display: flex; align-items: center; gap: 10px; padding-right: 6px; font-weight: 650; letter-spacing: 0.02em; }
      .version { margin-left: 6px; font-size: 11px; font-weight: 500; letter-spacing: 0; color: var(--yaac-muted); }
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
      .beta { margin-left: 4px; padding: 0 4px; border-radius: 4px; font-size: 9px; font-weight: 700; line-height: 14px;
        letter-spacing: 0.04em; color: #fff; background: #d97706; }
      .sim-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 4px 8px; font-size: 12px;
        border-top: 1px solid var(--yaac-border); background: var(--yaac-surface); }
      .sim-bar button { padding: 2px 8px; font-size: 12px; }
      .sim-bar button.on { background: var(--yaac-surface-2); color: var(--yaac-accent); font-weight: 600; }
      .sim-bar .clock { font-variant-numeric: tabular-nums; font-weight: 600; padding: 0 6px; }
      .sim-bar .spacer { flex: 1; }
      .sim-bar select, .sim-bar input { font-size: 12px; padding: 1px 2px; }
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
      .revbar { left: 20px; right: 20px; transform: none; width: fit-content; margin: 0 auto; border-color: var(--yaac-accent);
        flex-wrap: wrap; row-gap: 2px; }
      .revbar button.txt { height: 26px; padding: 0 10px; font-size: 12px; }
      .nav .plan.del { color: var(--yaac-muted); }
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
      .tab .tb.del { margin-left: 8px; }
      .tabs button { height: 26px; min-width: 26px; padding: 0 6px; }
      @media (max-width: 760px) {
        yaac-library, .nav { display: none; }
        .brand span:last-child, .label, .count { display: none; }
      }
    `
];
let G = Fi;
X([
  I({ attribute: !1 })
], G.prototype, "hass");
X([
  I({ type: Boolean })
], G.prototype, "narrow");
X([
  I({ attribute: !1 })
], G.prototype, "api");
X([
  N()
], G.prototype, "catalog");
X([
  N()
], G.prototype, "codePolicy");
X([
  N()
], G.prototype, "plans");
X([
  N()
], G.prototype, "editor");
X([
  N()
], G.prototype, "message");
X([
  N()
], G.prototype, "messageKind");
X([
  N()
], G.prototype, "dialog");
X([
  N()
], G.prototype, "revView");
X([
  N()
], G.prototype, "deleted");
X([
  I({ attribute: !1 })
], G.prototype, "themeMode");
X([
  N()
], G.prototype, "live");
X([
  N()
], G.prototype, "liveVersion");
X([
  N()
], G.prototype, "backtest");
X([
  N()
], G.prototype, "sim");
X([
  N()
], G.prototype, "simStart");
X([
  N()
], G.prototype, "starting");
X([
  N()
], G.prototype, "btLimit");
X([
  N()
], G.prototype, "btScenario");
X([
  N()
], G.prototype, "navOpen");
X([
  N()
], G.prototype, "dropSheet");
X([
  N()
], G.prototype, "navCtx");
X([
  N()
], G.prototype, "renaming");
X([
  N()
], G.prototype, "dragPlan");
X([
  N()
], G.prototype, "haLog");
X([
  N()
], G.prototype, "logOpen");
X([
  N()
], G.prototype, "logTab");
X([
  N()
], G.prototype, "evFilter");
X([
  N()
], G.prototype, "evVersion");
X([
  N()
], G.prototype, "logSeen");
X([
  N()
], G.prototype, "dropGroup");
X([
  N()
], G.prototype, "snippets");
X([
  N()
], G.prototype, "typeEdit");
X([
  N()
], G.prototype, "drill");
X([
  $l("yaac-canvas")
], G.prototype, "canvas");
customElements.define("yaac-panel", G);
export {
  G as YaacPanel
};
