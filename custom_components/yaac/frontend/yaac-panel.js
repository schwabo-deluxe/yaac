const Mi = "yaac-undo:";
const va = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), Ws = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
function bs(i) {
  return Array.isArray(i) ? `[${i.map(bs).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((t) => i[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${bs(i[t])}`).join(",")}}` : JSON.stringify(i);
}
function ba(i) {
  let t = 3735928559, e = 1103547991;
  for (let s = 0; s < i.length; s++) {
    const n = i.charCodeAt(s);
    t = Math.imul(t ^ n, 2654435761), e = Math.imul(e ^ n, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function Pn(i) {
  return Object.fromEntries(Object.entries(i).filter(([t]) => !va.has(t)));
}
function Yo(i) {
  const t = Object.fromEntries(i.blocks.map((s) => [s.id, s])), e = Object.fromEntries(i.wires.map((s) => [Ws(s), s]));
  return ba(bs({ f: Pn(i), b: t, w: e }));
}
function dn(i, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(t)])) {
    const n = i[s] === void 0 ? null : i[s], o = t[s] === void 0 ? null : t[s];
    bs(n) !== bs(o) && (e[s] = [structuredClone(n), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function xa(i, t) {
  const e = {}, s = dn(Object.fromEntries(i.blocks.map((r) => [r.id, r])), Object.fromEntries(t.blocks.map((r) => [r.id, r]))), n = dn(Object.fromEntries(i.wires.map((r) => [Ws(r), r])), Object.fromEntries(t.wires.map((r) => [Ws(r), r]))), o = dn(Pn(i), Pn(t));
  return s && (e.b = s), n && (e.w = n), o && (e.f = o), e;
}
function Ei(i, t, e) {
  const s = (o, r, a) => {
    for (const [c, d] of Object.entries(a ?? {})) {
      const p = d[e], h = o.findIndex((u) => r(u) === c);
      if (!p)
        h >= 0 && o.splice(h, 1);
      else if (h >= 0) {
        const u = o[h];
        for (const y of Object.keys(u)) delete u[y];
        Object.assign(u, structuredClone(p));
      } else o.push(structuredClone(p));
    }
  };
  s(i.blocks, (o) => o.id, t.b), s(i.wires, Ws, t.w);
  const n = i;
  for (const [o, r] of Object.entries(t.f ?? {})) {
    const a = r[e];
    a === null ? delete n[o] : n[o] = structuredClone(a);
  }
}
class $a {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    Ei(t.plan, this.step.d, 1);
  }
  undo(t) {
    Ei(t.plan, this.step.d, 0);
  }
}
class wa {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return Mi + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let s = e.steps.map((n) => n.h).lastIndexOf(Yo(t)) + 1;
    return !s && e.saved && e.saved.rev === t.rev && (s = e.saved.n), e.steps.slice(0, s);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const s = Date.now();
    let n = t.filter((a) => s - a.t < 2592e6).slice(-200), o = t.length - n.length;
    const r = () => {
      const a = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: n, saved: a });
    };
    for (; n.length && r().length > 6e5; ) {
      const a = Math.ceil(n.length / 4);
      n = n.slice(a), o += a;
    }
    for (let a = 0; a < 3; a++)
      try {
        n.length ? this.storage.setItem(this.key, r()) : this.storage.removeItem(this.key), this.prune();
        return;
      } catch {
        if (a === 0) this.prune(1);
        else {
          const c = Math.ceil(n.length / 2);
          n = n.slice(c), o += c;
        }
      }
  }
  /** Keep the histories of the most recently edited plans only. */
  prune(t = 20) {
    var s;
    const e = [];
    for (let n = 0; n < this.storage.length; n++) {
      const o = this.storage.key(n);
      if (!(!(o != null && o.startsWith(Mi)) || o === this.key))
        try {
          const r = JSON.parse(this.storage.getItem(o)).steps;
          e.push({ key: o, t: ((s = r.at(-1)) == null ? void 0 : s.t) ?? 0 });
        } catch {
          e.push({ key: o, t: 0 });
        }
    }
    e.sort((n, o) => o.t - n.t);
    for (const { key: n } of e.slice(Math.max(0, t - 1))) this.storage.removeItem(n);
  }
}
const ka = {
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
  "Choose a date and time": "Datum und Uhrzeit wählen",
  "The start must be in the past": "Der Start muss in der Vergangenheit liegen",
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
  "Click to restore": "Klicken zum Wiederherstellen"
};
let ie = "en";
function Sa(i) {
  const t = i != null && i.toLowerCase().startsWith("de") ? "de" : "en", e = t !== ie;
  return ie = t, e;
}
function Ai() {
  return ie;
}
function l(i, t) {
  const e = ie === "de" ? ka[i] ?? i : i;
  return t ? e.replace(/\{(\w+)\}/g, (s, n) => n in t ? String(t[n]) : s) : e;
}
function Ma() {
  return ie === "de" ? "de-DE" : "en-US";
}
function hn(i, t = ie) {
  return i.map((e) => {
    if (!e.i18n) return e;
    const s = e.i18n.en ?? {
      name: e.name,
      desc: e.desc,
      comments: Object.fromEntries(e.blocks.filter((c) => c.comment).map((c) => [c.id, c.comment])),
      expose: Object.fromEntries(
        e.blocks.filter((c) => c.expose && Object.keys(c.expose).length).map((c) => [c.id, Object.values(c.expose)[0].name ?? ""])
      )
    }, n = t === "en" ? void 0 : e.i18n[t], o = { ...s.comments, ...(n == null ? void 0 : n.comments) ?? {} }, r = { ...s.expose, ...(n == null ? void 0 : n.expose) ?? {} }, a = (c) => {
      if (!c.expose || !r[c.id]) return c;
      const d = Object.fromEntries(Object.entries(c.expose).map(([p, h]) => [p, { ...h, name: r[c.id] }]));
      return { ...c, expose: d };
    };
    return {
      ...e,
      name: (n == null ? void 0 : n.name) || s.name || e.name,
      desc: (n == null ? void 0 : n.desc) || s.desc,
      blocks: e.blocks.map((c) => a(o[c.id] ? { ...c, comment: o[c.id] } : c)),
      i18n: { ...e.i18n, en: s }
    };
  });
}
function Oi(i, t = ie) {
  return i.map((e) => {
    var o, r;
    const s = ((o = e.i18n) == null ? void 0 : o.en) ?? { title: e.title, desc: e.desc, port_desc: e.port_desc }, n = t === "en" || (r = e.i18n) == null ? void 0 : r[t];
    return {
      ...e,
      title: (n == null ? void 0 : n.title) || s.title,
      desc: (n == null ? void 0 : n.desc) || s.desc,
      port_desc: { ...s.port_desc, ...(n == null ? void 0 : n.port_desc) ?? {} },
      i18n: { ...e.i18n, en: s }
    };
  });
}
const Ea = [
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
function bt(i) {
  if (ie === "en") return i;
  for (const [t, e] of Ea) {
    const s = t.exec(i);
    if (s) return e(s.groups ?? {});
  }
  return i;
}
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ls = globalThis, Un = Ls.ShadowRoot && (Ls.ShadyCSS === void 0 || Ls.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Fn = Symbol(), _i = /* @__PURE__ */ new WeakMap();
let Qo = class {
  constructor(t, e, s) {
    if (this._$cssResult$ = !0, s !== Fn) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (Un && t === void 0) {
      const s = e !== void 0 && e.length === 1;
      s && (t = _i.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && _i.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Aa = (i) => new Qo(typeof i == "string" ? i : i + "", void 0, Fn), At = (i, ...t) => {
  const e = i.length === 1 ? i[0] : t.reduce((s, n, o) => s + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(n) + i[o + 1], i[0]);
  return new Qo(e, i, Fn);
}, Oa = (i, t) => {
  if (Un) i.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const s = document.createElement("style"), n = Ls.litNonce;
    n !== void 0 && s.setAttribute("nonce", n), s.textContent = e.cssText, i.appendChild(s);
  }
}, Ci = Un ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const s of t.cssRules) e += s.cssText;
  return Aa(e);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: _a, defineProperty: Ca, getOwnPropertyDescriptor: Ta, getOwnPropertyNames: Pa, getOwnPropertySymbols: Na, getPrototypeOf: Ra } = Object, ee = globalThis, Ti = ee.trustedTypes, Ba = Ti ? Ti.emptyScript : "", pn = ee.reactiveElementPolyfillSupport, ms = (i, t) => i, Ks = { toAttribute(i, t) {
  switch (t) {
    case Boolean:
      i = i ? Ba : null;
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
} }, Vn = (i, t) => !_a(i, t), Pi = { attribute: !0, type: String, converter: Ks, reflect: !1, useDefault: !1, hasChanged: Vn };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), ee.litPropertyMetadata ?? (ee.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let Ie = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = Pi) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const s = Symbol(), n = this.getPropertyDescriptor(t, s, e);
      n !== void 0 && Ca(this.prototype, t, n);
    }
  }
  static getPropertyDescriptor(t, e, s) {
    const { get: n, set: o } = Ta(this.prototype, t) ?? { get() {
      return this[e];
    }, set(r) {
      this[e] = r;
    } };
    return { get: n, set(r) {
      const a = n == null ? void 0 : n.call(this);
      o == null || o.call(this, r), this.requestUpdate(t, a, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? Pi;
  }
  static _$Ei() {
    if (this.hasOwnProperty(ms("elementProperties"))) return;
    const t = Ra(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(ms("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ms("properties"))) {
      const e = this.properties, s = [...Pa(e), ...Na(e)];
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
      for (const n of s) e.unshift(Ci(n));
    } else t !== void 0 && e.push(Ci(t));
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
    return Oa(t, this.constructor.elementStyles), t;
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
      const r = (((o = s.converter) == null ? void 0 : o.toAttribute) !== void 0 ? s.converter : Ks).toAttribute(e, s.type);
      this._$Em = t, r == null ? this.removeAttribute(n) : this.setAttribute(n, r), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, r;
    const s = this.constructor, n = s._$Eh.get(t);
    if (n !== void 0 && this._$Em !== n) {
      const a = s.getPropertyOptions(n), c = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((o = a.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? a.converter : Ks;
      this._$Em = n;
      const d = c.fromAttribute(e, a.type);
      this[n] = d ?? ((r = this._$Ej) == null ? void 0 : r.get(n)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(t, e, s, n = !1, o) {
    var r;
    if (t !== void 0) {
      const a = this.constructor;
      if (n === !1 && (o = this[t]), s ?? (s = a.getPropertyOptions(t)), !((s.hasChanged ?? Vn)(o, e) || s.useDefault && s.reflect && o === ((r = this._$Ej) == null ? void 0 : r.get(t)) && !this.hasAttribute(a._$Eu(t, s)))) return;
      this.C(t, e, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: s, reflect: n, wrapped: o }, r) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, r ?? e ?? this[t]), o !== !0 || r !== void 0) || (this._$AL.has(t) || (this.hasUpdated || s || (e = void 0), this._$AL.set(t, e)), n === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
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
        for (const [o, r] of this._$Ep) this[o] = r;
        this._$Ep = void 0;
      }
      const n = this.constructor.elementProperties;
      if (n.size > 0) for (const [o, r] of n) {
        const { wrapped: a } = r, c = this[o];
        a !== !0 || this._$AL.has(o) || c === void 0 || this.C(o, void 0, r, c);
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
Ie.elementStyles = [], Ie.shadowRootOptions = { mode: "open" }, Ie[ms("elementProperties")] = /* @__PURE__ */ new Map(), Ie[ms("finalized")] = /* @__PURE__ */ new Map(), pn == null || pn({ ReactiveElement: Ie }), (ee.reactiveElementVersions ?? (ee.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ys = globalThis, Ni = (i) => i, qs = ys.trustedTypes, Ri = qs ? qs.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, tr = "$lit$", Yt = `lit$${Math.random().toFixed(9).slice(2)}$`, er = "?" + Yt, za = `<${er}>`, ke = document, xs = () => ke.createComment(""), $s = (i) => i === null || typeof i != "object" && typeof i != "function", Wn = Array.isArray, La = (i) => Wn(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", un = `[ 	
\f\r]`, as = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Bi = /-->/g, zi = />/g, pe = RegExp(`>|${un}(?:([^\\s"'>=/]+)(${un}*=${un}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Li = /'/g, Ii = /"/g, sr = /^(?:script|style|textarea|title)$/i, nr = (i) => (t, ...e) => ({ _$litType$: i, strings: t, values: e }), b = nr(1), B = nr(2), Ut = Symbol.for("lit-noChange"), R = Symbol.for("lit-nothing"), Di = /* @__PURE__ */ new WeakMap(), ve = ke.createTreeWalker(ke, 129);
function ir(i, t) {
  if (!Wn(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ri !== void 0 ? Ri.createHTML(t) : t;
}
const Ia = (i, t) => {
  const e = i.length - 1, s = [];
  let n, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", r = as;
  for (let a = 0; a < e; a++) {
    const c = i[a];
    let d, p, h = -1, u = 0;
    for (; u < c.length && (r.lastIndex = u, p = r.exec(c), p !== null); ) u = r.lastIndex, r === as ? p[1] === "!--" ? r = Bi : p[1] !== void 0 ? r = zi : p[2] !== void 0 ? (sr.test(p[2]) && (n = RegExp("</" + p[2], "g")), r = pe) : p[3] !== void 0 && (r = pe) : r === pe ? p[0] === ">" ? (r = n ?? as, h = -1) : p[1] === void 0 ? h = -2 : (h = r.lastIndex - p[2].length, d = p[1], r = p[3] === void 0 ? pe : p[3] === '"' ? Ii : Li) : r === Ii || r === Li ? r = pe : r === Bi || r === zi ? r = as : (r = pe, n = void 0);
    const y = r === pe && i[a + 1].startsWith("/>") ? " " : "";
    o += r === as ? c + za : h >= 0 ? (s.push(d), c.slice(0, h) + tr + c.slice(h) + Yt + y) : c + Yt + (h === -2 ? a : y);
  }
  return [ir(i, o + (i[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class ws {
  constructor({ strings: t, _$litType$: e }, s) {
    let n;
    this.parts = [];
    let o = 0, r = 0;
    const a = t.length - 1, c = this.parts, [d, p] = Ia(t, e);
    if (this.el = ws.createElement(d, s), ve.currentNode = this.el.content, e === 2 || e === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (n = ve.nextNode()) !== null && c.length < a; ) {
      if (n.nodeType === 1) {
        if (n.hasAttributes()) for (const h of n.getAttributeNames()) if (h.endsWith(tr)) {
          const u = p[r++], y = n.getAttribute(h).split(Yt), v = /([.?@])?(.*)/.exec(u);
          c.push({ type: 1, index: o, name: v[2], strings: y, ctor: v[1] === "." ? ja : v[1] === "?" ? Ha : v[1] === "@" ? Ua : tn }), n.removeAttribute(h);
        } else h.startsWith(Yt) && (c.push({ type: 6, index: o }), n.removeAttribute(h));
        if (sr.test(n.tagName)) {
          const h = n.textContent.split(Yt), u = h.length - 1;
          if (u > 0) {
            n.textContent = qs ? qs.emptyScript : "";
            for (let y = 0; y < u; y++) n.append(h[y], xs()), ve.nextNode(), c.push({ type: 2, index: ++o });
            n.append(h[u], xs());
          }
        }
      } else if (n.nodeType === 8) if (n.data === er) c.push({ type: 2, index: o });
      else {
        let h = -1;
        for (; (h = n.data.indexOf(Yt, h + 1)) !== -1; ) c.push({ type: 7, index: o }), h += Yt.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const s = ke.createElement("template");
    return s.innerHTML = t, s;
  }
}
function Ge(i, t, e = i, s) {
  var r, a;
  if (t === Ut) return t;
  let n = s !== void 0 ? (r = e._$Co) == null ? void 0 : r[s] : e._$Cl;
  const o = $s(t) ? void 0 : t._$litDirective$;
  return (n == null ? void 0 : n.constructor) !== o && ((a = n == null ? void 0 : n._$AO) == null || a.call(n, !1), o === void 0 ? n = void 0 : (n = new o(i), n._$AT(i, e, s)), s !== void 0 ? (e._$Co ?? (e._$Co = []))[s] = n : e._$Cl = n), n !== void 0 && (t = Ge(i, n._$AS(i, t.values), n, s)), t;
}
let Da = class {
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
    const { el: { content: e }, parts: s } = this._$AD, n = ((t == null ? void 0 : t.creationScope) ?? ke).importNode(e, !0);
    ve.currentNode = n;
    let o = ve.nextNode(), r = 0, a = 0, c = s[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let d;
        c.type === 2 ? d = new Je(o, o.nextSibling, this, t) : c.type === 1 ? d = new c.ctor(o, c.name, c.strings, this, t) : c.type === 6 && (d = new Fa(o, this, t)), this._$AV.push(d), c = s[++a];
      }
      r !== (c == null ? void 0 : c.index) && (o = ve.nextNode(), r++);
    }
    return ve.currentNode = ke, n;
  }
  p(t) {
    let e = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, e), e += s.strings.length - 2) : s._$AI(t[e])), e++;
  }
};
class Je {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, s, n) {
    this.type = 2, this._$AH = R, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = s, this.options = n, this._$Cv = (n == null ? void 0 : n.isConnected) ?? !0;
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
    t = Ge(this, t, e), $s(t) ? t === R || t == null || t === "" ? (this._$AH !== R && this._$AR(), this._$AH = R) : t !== this._$AH && t !== Ut && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : La(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== R && $s(this._$AH) ? this._$AA.nextSibling.data = t : this.T(ke.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: s } = t, n = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = ws.createElement(ir(s.h, s.h[0]), this.options)), s);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === n) this._$AH.p(e);
    else {
      const r = new Da(n, this), a = r.u(this.options);
      r.p(e), this.T(a), this._$AH = r;
    }
  }
  _$AC(t) {
    let e = Di.get(t.strings);
    return e === void 0 && Di.set(t.strings, e = new ws(t)), e;
  }
  k(t) {
    Wn(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let s, n = 0;
    for (const o of t) n === e.length ? e.push(s = new Je(this.O(xs()), this.O(xs()), this, this.options)) : s = e[n], s._$AI(o), n++;
    n < e.length && (this._$AR(s && s._$AB.nextSibling, n), e.length = n);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, e); t !== this._$AB; ) {
      const n = Ni(t).nextSibling;
      Ni(t).remove(), t = n;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
let tn = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, s, n, o) {
    this.type = 1, this._$AH = R, this._$AN = void 0, this.element = t, this.name = e, this._$AM = n, this.options = o, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = R;
  }
  _$AI(t, e = this, s, n) {
    const o = this.strings;
    let r = !1;
    if (o === void 0) t = Ge(this, t, e, 0), r = !$s(t) || t !== this._$AH && t !== Ut, r && (this._$AH = t);
    else {
      const a = t;
      let c, d;
      for (t = o[0], c = 0; c < o.length - 1; c++) d = Ge(this, a[s + c], e, c), d === Ut && (d = this._$AH[c]), r || (r = !$s(d) || d !== this._$AH[c]), d === R ? t = R : t !== R && (t += (d ?? "") + o[c + 1]), this._$AH[c] = d;
    }
    r && !n && this.j(t);
  }
  j(t) {
    t === R ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
class ja extends tn {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === R ? void 0 : t;
  }
}
let Ha = class extends tn {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== R);
  }
};
class Ua extends tn {
  constructor(t, e, s, n, o) {
    super(t, e, s, n, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = Ge(this, t, e, 0) ?? R) === Ut) return;
    const s = this._$AH, n = t === R && s !== R || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, o = t !== R && (s === R || n);
    n && this.element.removeEventListener(this.name, this, s), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Fa {
  constructor(t, e, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    Ge(this, t);
  }
}
const Va = { I: Je }, fn = ys.litHtmlPolyfillSupport;
fn == null || fn(ws, Je), (ys.litHtmlVersions ?? (ys.litHtmlVersions = [])).push("3.3.3");
const Wa = (i, t, e) => {
  const s = (e == null ? void 0 : e.renderBefore) ?? t;
  let n = s._$litPart$;
  if (n === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    s._$litPart$ = n = new Je(t.insertBefore(xs(), o), o, void 0, e ?? {});
  }
  return n._$AI(i), n;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const $e = globalThis;
let kt = class extends Ie {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Wa(e, this.renderRoot, this.renderOptions);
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
    return Ut;
  }
};
var Zo;
kt._$litElement$ = !0, kt.finalized = !0, (Zo = $e.litElementHydrateSupport) == null || Zo.call($e, { LitElement: kt });
const mn = $e.litElementPolyfillSupport;
mn == null || mn({ LitElement: kt });
($e.litElementVersions ?? ($e.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ka = { attribute: !0, type: String, converter: Ks, reflect: !1, hasChanged: Vn }, qa = (i = Ka, t, e) => {
  const { kind: s, metadata: n } = e;
  let o = globalThis.litPropertyMetadata.get(n);
  if (o === void 0 && globalThis.litPropertyMetadata.set(n, o = /* @__PURE__ */ new Map()), s === "setter" && ((i = Object.create(i)).wrapped = !0), o.set(e.name, i), s === "accessor") {
    const { name: r } = e;
    return { set(a) {
      const c = t.get.call(this);
      t.set.call(this, a), this.requestUpdate(r, c, i, !0, a);
    }, init(a) {
      return a !== void 0 && this.C(r, void 0, i, a), a;
    } };
  }
  if (s === "setter") {
    const { name: r } = e;
    return function(a) {
      const c = this[r];
      t.call(this, a), this.requestUpdate(r, c, i, !0, a);
    };
  }
  throw Error("Unsupported decorator location: " + s);
};
function L(i) {
  return (t, e) => typeof e == "object" ? qa(i, t, e) : ((s, n, o) => {
    const r = n.hasOwnProperty(o);
    return n.constructor.createProperty(o, s), r ? Object.getOwnPropertyDescriptor(n, o) : void 0;
  })(i, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function C(i) {
  return L({ ...i, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ga = (i, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(i, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Xa(i, t) {
  return (e, s, n) => {
    const o = (r) => {
      var a;
      return ((a = r.renderRoot) == null ? void 0 : a.querySelector(i)) ?? null;
    };
    return Ga(e, s, { get() {
      return o(this);
    } });
  };
}
class gs extends Error {
  constructor(t, e, s = [], n) {
    super(e), this.code = t, this.errors = s, this.impact = n;
  }
}
class Ja {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new gs(s.code ?? "unknown", s.message ?? String(e), s.errors ?? [], s.impact);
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
  planHistory(t) {
    return this.ws({ type: "yaac/plans/history", plan_id: t });
  }
  planRevision(t, e) {
    return this.ws({ type: "yaac/plans/revision", plan_id: t, rev: e });
  }
  restorePlan(t, e, s, n) {
    const o = { type: "yaac/plans/restore", plan_id: t };
    return e !== void 0 && (o.rev = e), s !== void 0 && (o.current_rev = s), n !== void 0 && (o.enabled = n), this.ws(o);
  }
  deletedPlans() {
    return this.ws({ type: "yaac/plans/deleted" });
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
    if (!this.hass.connection) throw new gs("unsupported", "no websocket connection");
    try {
      const s = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(s()).catch(() => {
      });
    } catch (s) {
      const n = s;
      throw new gs(n.code ?? "unknown", n.message ?? String(s));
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
const Za = { id: "1", name: "Sheet 1" }, Ht = "General", Ya = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], or = (i) => Ya.includes(i), rr = (i) => i.startsWith("REF_OUT_"), Qa = (i) => or(i) && /_(TEXT|DATA)$/.test(i);
function Qt(i) {
  var t;
  return (t = i.sheets) != null && t.length ? i.sheets : [Za];
}
function Dt(i, t) {
  const e = Qt(i);
  return t.sheet && e.some((s) => s.id === t.sheet) ? t.sheet : e[0].id;
}
function tl(i) {
  const t = new Set(Qt(i).map((s) => s.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function el(i, t, e) {
  const s = new Map(i.blocks.map((n) => [n.id, t.has(n.id) ? e : Dt(i, n)]));
  return i.wires.filter((n) => s.get(n.from[0]) !== s.get(n.to[0]));
}
function sl(i) {
  var s;
  const t = /* @__PURE__ */ new Map();
  for (const n of i) {
    const o = ((s = n.group) == null ? void 0 : s.trim()) || Ht;
    (t.get(o) ?? t.set(o, []).get(o)).push(n);
  }
  const e = (n) => (n.name || n.id).toLocaleLowerCase();
  return [...t.entries()].sort(([n], [o]) => n === Ht ? -1 : o === Ht ? 1 : n.localeCompare(o)).map(([n, o]) => ({ group: n, plans: o.sort((r, a) => e(r).localeCompare(e(a))) }));
}
class ls {
  constructor(t, e = l("Change sheets")) {
    this.sheets = t, this.label = e;
  }
  do(t) {
    this.prev = t.plan.sheets && structuredClone(t.plan.sheets), t.plan.sheets = structuredClone(this.sheets);
  }
  undo(t) {
    this.prev ? t.plan.sheets = this.prev : delete t.plan.sheets;
  }
}
class ji {
  constructor(t, e) {
    this.ids = t, this.sheet = e, this.label = l("Move to other sheet"), this.prev = /* @__PURE__ */ new Map();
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
function nl(i) {
  const t = Qt(i);
  return i.blocks.filter((e) => or(e.type)).map((e) => {
    var n;
    const s = Dt(i, e);
    return {
      name: String(e.params.name ?? ""),
      dir: rr(e.type) ? "out" : "in",
      type: e.type.slice(e.type.lastIndexOf("_") + 1),
      plan_id: i.id,
      plan_name: i.name || i.id,
      group: i.group ?? "",
      sheet: s,
      sheet_name: ((n = t.find((o) => o.id === s)) == null ? void 0 : n.name) ?? "",
      block_id: e.id
    };
  });
}
function ar(i, t) {
  return [...i.filter((e) => e.plan_id !== t.id), ...nl(t)];
}
function lr(i, t) {
  const e = /* @__PURE__ */ new Map(), s = (n) => n.plan_id === t.id ? n.sheet_name || n.sheet : `${n.plan_name} / ${n.sheet_name || n.sheet}`;
  for (const n of i) {
    if (n.plan_id !== t.id) continue;
    const o = i.filter((c) => c.name === n.name && c.dir !== n.dir && n.name), r = n.dir === "out" ? "→" : "←";
    let a;
    n.name ? o.length ? o.length === 1 ? a = `${r} ${s(o[0])}` : n.dir === "in" ? a = l("← {n} senders", { n: o.length }) : a = l("{arrow} {n} targets", { arrow: r, n: o.length }) : a = n.dir === "out" ? l("→ (unused)") : l("← no source!") : a = l("no name"), e.set(n.block_id, { label: a, targets: o, ok: !!o.length || n.dir === "out" });
  }
  return e;
}
function il(i, t, e, s) {
  const n = t.blocks.find((o) => o.id === e);
  return !n || !rr(n.type) || Qa(n.type) || !s ? [] : ar(i, t).filter((o) => o.dir === "in" && o.name === s);
}
class ol {
  constructor(t) {
    this.renames = t, this.label = l("Rename reference"), this.before = /* @__PURE__ */ new Map();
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
function rl(i, t) {
  let e = 0;
  for (const s of t) {
    const n = i.blocks.find((o) => o.id === s.block_id && o.params.name === s.from);
    n && (n.params = { ...n.params, name: s.to }, e++);
  }
  return e;
}
function al(i) {
  const t = i.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...i.map((e) => e.name)])].filter(Boolean).sort((e, s) => e.localeCompare(s));
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ll = { CHILD: 2 }, cr = (i) => (...t) => ({ _$litDirective$: i, values: t });
let dr = class {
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
const cl = {}, Re = cr(class extends dr {
  constructor() {
    super(...arguments), this.ot = cl;
  }
  render(i, t) {
    return t();
  }
  update(i, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, n) => s === this.ot[n])) return Ut;
    } else if (this.ot === t) return Ut;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: dl } = Va, Hi = (i) => i, Ui = () => document.createComment(""), cs = (i, t, e) => {
  var o;
  const s = i._$AA.parentNode, n = t === void 0 ? i._$AB : t._$AA;
  if (e === void 0) {
    const r = s.insertBefore(Ui(), n), a = s.insertBefore(Ui(), n);
    e = new dl(r, a, i, i.options);
  } else {
    const r = e._$AB.nextSibling, a = e._$AM, c = a !== i;
    if (c) {
      let d;
      (o = e._$AQ) == null || o.call(e, i), e._$AM = i, e._$AP !== void 0 && (d = i._$AU) !== a._$AU && e._$AP(d);
    }
    if (r !== n || c) {
      let d = e._$AA;
      for (; d !== r; ) {
        const p = Hi(d).nextSibling;
        Hi(s).insertBefore(d, n), d = p;
      }
    }
  }
  return e;
}, ue = (i, t, e = i) => (i._$AI(t, e), i), hl = {}, pl = (i, t = hl) => i._$AH = t, ul = (i) => i._$AH, yn = (i) => {
  i._$AR(), i._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Fi = (i, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let n = t; n <= e; n++) s.set(i[n], n);
  return s;
}, gn = cr(class extends dr {
  constructor(i) {
    if (super(i), i.type !== ll.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(i, t, e) {
    let s;
    e === void 0 ? e = t : t !== void 0 && (s = t);
    const n = [], o = [];
    let r = 0;
    for (const a of i) n[r] = s ? s(a, r) : r, o[r] = e(a, r), r++;
    return { values: o, keys: n };
  }
  render(i, t, e) {
    return this.dt(i, t, e).values;
  }
  update(i, [t, e, s]) {
    const n = ul(i), { values: o, keys: r } = this.dt(t, e, s);
    if (!Array.isArray(n)) return this.ut = r, o;
    const a = this.ut ?? (this.ut = []), c = [];
    let d, p, h = 0, u = n.length - 1, y = 0, v = o.length - 1;
    for (; h <= u && y <= v; ) if (n[h] === null) h++;
    else if (n[u] === null) u--;
    else if (a[h] === r[y]) c[y] = ue(n[h], o[y]), h++, y++;
    else if (a[u] === r[v]) c[v] = ue(n[u], o[v]), u--, v--;
    else if (a[h] === r[v]) c[v] = ue(n[h], o[v]), cs(i, c[v + 1], n[h]), h++, v--;
    else if (a[u] === r[y]) c[y] = ue(n[u], o[y]), cs(i, n[h], n[u]), u--, y++;
    else if (d === void 0 && (d = Fi(r, y, v), p = Fi(a, h, u)), d.has(a[h])) if (d.has(a[u])) {
      const m = p.get(r[y]), g = m !== void 0 ? n[m] : null;
      if (g === null) {
        const f = cs(i, n[h]);
        ue(f, o[y]), c[y] = f;
      } else c[y] = ue(g, o[y]), cs(i, n[h], g), n[m] = null;
      y++;
    } else yn(n[u]), u--;
    else yn(n[h]), h++;
    for (; y <= v; ) {
      const m = cs(i, c[v + 1]);
      ue(m, o[y]), c[y++] = m;
    }
    for (; h <= u; ) {
      const m = n[h++];
      m !== null && yn(m);
    }
    return this.ut = r, pl(i, c), Ut;
  }
}), se = 24, Ve = 16, fl = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", ml = {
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
  COLOR: { main: "M4 6a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M11 6a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M7.5 10.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0" }
};
function en(i) {
  return ml[i];
}
const we = "n_inputs";
function hr(i, t = "") {
  return { id: i, name: t, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const tt = 10, O = 2 * tt, St = 20, yt = 20, Nn = 80;
function it(i, t = tt) {
  return Math.round(i / t) * t;
}
function Gs(i, t = {}) {
  const e = i.variadic;
  if (!e) return Object.keys(i.inputs).length;
  const s = t[we];
  return typeof s == "number" && Number.isInteger(s) ? Math.min(Math.max(s, e.min), e.max) : e.min;
}
function Pt(i, t = {}) {
  return i ? i.variadic ? Object.fromEntries(Object.entries(i.inputs).slice(0, Gs(i, t))) : i.inputs : {};
}
function xt(i, t) {
  var e;
  return ((e = i == null ? void 0 : i.labels) == null ? void 0 : e[t]) ?? t;
}
const pr = 14, oe = "NOTE", ot = "FRAME", ur = 36;
function ks(i) {
  const t = (e, s) => typeof e == "number" ? e : s;
  return {
    w: it(Math.min(4e3, Math.max(80, t(i.width, 400))), tt),
    h: it(Math.min(4e3, Math.max(60, t(i.height, 240))), tt)
  };
}
const fr = 10, yl = 14, gl = 6.4;
function vl(i) {
  const t = typeof i.width == "number" ? i.width : 200;
  return it(Math.min(800, Math.max(80, t)), tt);
}
function mr(i, t) {
  return yr(i, Math.max(4, Math.floor((t - 2 * fr) / gl)));
}
function yr(i, t) {
  const e = [];
  for (const s of (i ?? "").split(/\r?\n/)) {
    let n = "";
    for (const o of s.split(/\s+/).filter(Boolean)) {
      let r = o;
      for (; r.length > t; )
        n && e.push(n), e.push(r.slice(0, t)), r = r.slice(t), n = "";
      n ? n.length + 1 + r.length <= t ? n += ` ${r}` : (e.push(n), n = r) : n = r;
    }
    e.push(n);
  }
  return e;
}
function gr(i, t) {
  const e = vl(i), s = t ? mr(t, e).length : 1;
  return { w: e, h: it(s * yl + 2 * fr, tt) };
}
function gt(i, t = {}, e) {
  if (!i) return { w: Nn, h: St + yt };
  if (i.box) return { w: i.box.w, h: i.box.h };
  if (i.type === oe) return gr(t, e);
  if (i.type === ot) return ks(t);
  if (i.category === "ref") return { w: 6 * tt, h: 2 * yt };
  const s = Pt(i, t), n = Math.max(Object.keys(s).length, Object.keys(i.outputs).length, 1), o = (p) => xt(i, p).length, r = Math.max(0, ...Object.keys(s).map(o)) + Math.max(0, ...Object.keys(i.outputs).map(o)), a = en(i.type) ? se + 8 : 0, c = i.labels ? i.symbol.length * 7 + 24 : 0;
  return { w: Math.max(Nn, it(Math.max(r * 7 + 30 + a, c), tt * 2)), h: St + n * yt + (i.variadic ? pr : 0) };
}
function Kn(i) {
  const { w: t, h: e } = gt(i), s = (a) => a.length ? Math.max(...a.map((c) => c.length)) * 6.2 + 8 : 0, n = s(Object.keys(i.inputs).map((a) => xt(i, a))), o = t - s(Object.keys(i.outputs).map((a) => xt(i, a))), r = Math.max(1, Math.min(1.6, (o - n - 8) / se, (e - St - 8) / Ve));
  return { x: (n + o) / 2, y: (St + e) / 2, scale: r };
}
const re = /^AREA_IN_/, ae = /^AREA_OUT_/;
function vr(i) {
  if (re.test(i.type) || ae.test(i.type)) return String(i.params.name ?? "");
  const t = i.params.entity_id || (i.type === "OUT_DATA" ? i.params.service : "");
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = i.params.value;
  if (e !== null && typeof e == "object") {
    const s = JSON.stringify(e);
    return s.length > 26 ? `${s.slice(0, 25)}…` : s;
  }
  return e == null ? "" : String(e);
}
const Vi = 34, vn = 6;
function br(i) {
  if (!i) return [];
  const t = yr(i, Vi);
  if (t.length <= vn) return t;
  const e = t[vn - 1].slice(0, Vi - 2);
  return [...t.slice(0, vn - 1), `${e} …`];
}
function xr(i, t) {
  const e = vr(i), s = br(i.comment), n = Math.max(e.length, ...s.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (n - t) / 2), h: (e ? 13 : 0) + s.length * 11 + 8 };
}
function Ft(i, t) {
  const { w: e, h: s } = gt(t, i.params, i.comment);
  return { x: i.x, y: i.y, w: e, h: s };
}
function ut(i, t) {
  if (!t) return [];
  const { w: e } = gt(t, i.params);
  if (t.box) return t.box.ports.map((n) => ({ ...n, x: i.x + n.x, y: i.y + n.y }));
  const s = [];
  if (t.category === "ref") {
    const n = i.y + yt;
    for (const o of Object.keys(t.inputs)) s.push({ name: o, x: i.x, y: n, dir: "in" });
    for (const o of Object.keys(t.outputs)) s.push({ name: o, x: i.x + e, y: n, dir: "out" });
    return s;
  }
  return Object.keys(Pt(t, i.params)).forEach(
    (n, o) => s.push({ name: n, x: i.x, y: i.y + St + o * yt + yt / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (n, o) => s.push({ name: n, x: i.x + e, y: i.y + St + o * yt + yt / 2, dir: "out" })
  ), s;
}
function $r(i, t, e = 15) {
  if (t.x >= i.x + 2 * e) {
    const n = it((i.x + t.x) / 2);
    return [i, { x: n, y: i.y }, { x: n, y: t.y }, t];
  }
  const s = Math.round((i.y + t.y) / 2);
  return [i, { x: i.x + e, y: i.y }, { x: i.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
function Be(i, t) {
  const e = Math.round(t.c);
  (i.get(e) ?? i.set(e, []).get(e)).push(t);
}
const Xs = Math.ceil(tt / 2) - 1;
function wr(i, t, e, s, n) {
  const o = Math.round(t);
  for (let r = -Xs; r <= Xs; r++) {
    const a = i.get(o + r);
    if (a) {
      for (const c of a) if (c.net !== n && c.lo < s - 0.5 && e < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function ze(i, t, e, s, n) {
  const o = Math.round(t);
  let r = 0;
  for (let a = -Xs; a <= Xs; a++) {
    const c = i.get(o + a);
    if (c)
      for (const d of c) {
        const p = Math.min(s, d.hi) - Math.max(e, d.lo);
        d.net !== n && p > 0.5 && (r += kl + p);
      }
  }
  return r;
}
function bn(i, t, e, s, n) {
  return wr(i, t, Math.min(e, s), Math.max(e, s), n) ? Mr : 0;
}
const kr = 300, Wi = 120, bl = 60;
function Sr(i, t) {
  if (i.type === ot) return [];
  const { w: e, h: s } = gt(t, i.params, i.comment), [n, o] = As(i, t), r = [{ x: i.x, y: i.y, w: e, h: s, hit: kr }];
  return n && r.push({ ...n, hit: Wi }), o && r.push({ ...o, hit: Wi / 2 }), r;
}
const xl = tt;
function As(i, t) {
  if (i.type === ot || i.type === oe) return [void 0, void 0];
  const { w: e, h: s } = gt(t, i.params, i.comment), n = xr(i, e), o = xl;
  return [n.h > 8 ? { x: i.x - n.ext - o, y: i.y + s, w: e + 2 * n.ext + 2 * o, h: n.h - 8 + o } : void 0, { x: i.x - o, y: i.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const Mt = 100;
class $l {
  constructor(t) {
    this.cells = /* @__PURE__ */ new Map();
    const e = t.filter((s) => s.hit === kr).map((s) => ({ x: s.x - O, y: s.y - O, w: s.w + 2 * O, h: s.h + 2 * O, hit: bl }));
    this.halos = new Set(e), this.list = [...t, ...e];
    for (const s of this.list)
      for (let n = Math.floor(s.x / Mt); n <= Math.floor((s.x + s.w) / Mt); n++)
        for (let o = Math.floor(s.y / Mt); o <= Math.floor((s.y + s.h) / Mt); o++) {
          const r = n * 100003 + o;
          (this.cells.get(r) ?? this.cells.set(r, []).get(r)).push(s);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, s) {
    if (!this.list.length) return 0;
    const [n, o] = e < s ? [e, s] : [s, e], r = Math.floor(t / Mt), a = Math.floor(n / Mt);
    let c = 0;
    for (let d = a; d <= Math.floor(o / Mt); d++)
      for (const p of this.cells.get(d * 100003 + r) ?? [])
        Math.max(Math.floor(p.x / Mt), a) === d && p.y + 0.5 < t && t < p.y + p.h - 0.5 && p.x + 0.5 < o && n < p.x + p.w - 0.5 && (!this.halos.has(p) || Math.min(o, p.x + p.w) - Math.max(n, p.x) > O + 0.5) && (c += p.hit);
    return c;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, s) {
    if (!this.list.length) return 0;
    const [n, o] = e < s ? [e, s] : [s, e], r = Math.floor(t / Mt), a = Math.floor(n / Mt);
    let c = 0;
    for (let d = a; d <= Math.floor(o / Mt); d++)
      for (const p of this.cells.get(r * 100003 + d) ?? [])
        Math.max(Math.floor(p.y / Mt), a) === d && p.x + 0.5 < t && t < p.x + p.w - 0.5 && p.y + 0.5 < o && n < p.y + p.h - 0.5 && (!this.halos.has(p) || Math.min(o, p.y + p.h) - Math.max(n, p.y) > O + 0.5) && (c += p.hit);
    return c;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, s, n) {
    const o = /* @__PURE__ */ new Set(), [r, a] = [Math.min(s, n) - 200, Math.max(s, n) + 200];
    for (const c of this.list)
      !this.halos.has(c) && c.x < e && t < c.x + c.w && c.y < a && r < c.y + c.h && (o.add(Math.floor(c.y / O) * O - O), o.add(Math.ceil((c.y + c.h) / O) * O + O));
    return [...o].sort((c, d) => Math.abs(c - (s + n) / 2) - Math.abs(d - (s + n) / 2)).slice(0, 12);
  }
}
const wl = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((i) => i * O), Mr = 1e3, Ki = [...wl, ...[1, -1, 3, -3, 5, -5, 7, -7].map((i) => i * tt)], kl = 100, Sl = 30, Ml = 50, El = 25, qi = 80, It = (i) => Math.abs(i % O) > 0.5 ? 1 : 0;
function xn(i, t, e) {
  const s = [];
  for (let n = Math.ceil(i / tt) * tt; n <= t; n += tt) s.push(n);
  return s.sort((n, o) => It(n) - It(o) || Math.abs(n - e) - Math.abs(o - e) || o - n);
}
function Al(i, t, e = 15) {
  return t.x >= i.x + 2 * e;
}
function Ol(i, t, e) {
  const s = [];
  for (const [p, h] of t) {
    const u = h.filter((w) => i[w].y === void 0 && i[w].xa === void 0 && i[w].xb === void 0);
    if (!u.length) continue;
    const y = i[u[0]].a, v = u.map((w) => i[w].b.y), [m, g] = [Math.min(y.y, ...v), Math.max(y.y, ...v)];
    if (g - m < 0.5) continue;
    const f = u.map((w) => i[w].x).find((w) => w !== void 0), x = Math.max(...u.map((w) => i[w].b.x)) - e / 2, $ = Math.min(...u.map((w) => i[w].b.x)) - e / 2;
    s.push({ net: p, lo: m, hi: g, minX: y.x + e / 2, maxX: $, src: y.y, dst: v, manual: f !== void 0 && f <= x ? f : void 0 });
  }
  const n = s.map((p, h) => h), o = (p) => n[p] === p ? p : n[p] = o(n[p]);
  for (let p = 0; p < s.length; p++)
    for (let h = p + 1; h < s.length; h++) {
      const [u, y] = [s[p], s[h]];
      u.minX < y.maxX && y.minX < u.maxX && u.lo < y.hi && y.lo < u.hi && (n[o(p)] = o(h));
    }
  const r = /* @__PURE__ */ new Map();
  s.forEach((p, h) => (r.get(o(h)) ?? r.set(o(h), []).get(o(h))).push(p));
  const a = (p, h) => p > h.lo + 0.5 && p < h.hi - 0.5, c = (p, h) => p.dst.filter((u) => a(u, h)).length + (a(h.src, p) ? 1 : 0), d = /* @__PURE__ */ new Map();
  for (const p of r.values()) {
    if (p.length < 2) continue;
    p.sort((x, $) => Math.min(...x.dst) - Math.min(...$.dst));
    const h = [];
    for (const x of p) {
      let $ = 0, w = 1 / 0;
      for (let k = 0; k <= h.length; k++) {
        const P = h.slice(0, k).reduce((q, X) => q + c(X, x), 0) + h.slice(k).reduce((q, X) => q + c(x, X), 0);
        P < w && ([$, w] = [k, P]);
      }
      h.splice($, 0, x);
    }
    const u = Math.min(...h.map((x) => x.minX)), y = Math.min(...h.map((x) => x.maxX)), [v, m] = [Math.ceil(u / O) * O, Math.floor(y / O) * O], g = Math.max(v, Math.floor(((u + y) / 2 - (h.length - 1) * O / 2) / O) * O), f = [{ k: -1, x: v - O }];
    h.forEach((x, $) => x.manual !== void 0 && f.push({ k: $, x: x.manual })), f.push({ k: h.length, x: m + O });
    for (let x = 0; x < f.length - 1; x++) {
      const [$, w] = [f[x], f[x + 1]], [k, P] = [Math.floor($.x / O + 1 + 1e-6) * O, Math.ceil(w.x / O - 1 - 1e-6) * O], q = k + (w.k - $.k - 2) * O <= P;
      for (let X = $.k + 1; X < w.k; X++) {
        const mt = g + X * O;
        d.set(h[X].net, q ? Math.min(Math.max(mt, k + (X - $.k - 1) * O), P - (w.k - X - 1) * O) : mt);
      }
    }
  }
  return d;
}
function Er(i, t = 15, e = []) {
  const s = new $l(e), n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), r = new Array(i.length), a = /* @__PURE__ */ new Map();
  i.forEach((S, A) => {
    Al(S.a, S.b, t) && (a.get(S.net) ?? a.set(S.net, []).get(S.net)).push(A);
  });
  const c = /* @__PURE__ */ new Map(), d = Ye + Ze - 1, p = (S, A, E) => S > A + 1 && S < E - 1, h = (S, A) => {
    let E = 0;
    for (let _ = 1; _ < A.length - 1; _++) {
      const H = A[_];
      for (const W of [A[_ - 1], A[_ + 1]]) {
        if (W.y !== H.y || W.x === H.x) continue;
        const at = Math.sign(W.x - H.x);
        for (let et = 1; et <= d; et++)
          for (const pt of n.get(Math.round(H.x) + at * et) ?? []) pt.net !== S && p(H.y, pt.lo, pt.hi) && E++;
      }
    }
    for (let _ = 0; _ < A.length - 1; _++) {
      const [H, W] = [A[_], A[_ + 1]];
      if (H.x !== W.x) continue;
      const [at, et] = [Math.min(H.y, W.y), Math.max(H.y, W.y)];
      for (let pt = -d; pt <= d; pt++)
        for (const lt of c.get(Math.round(H.x) + pt) ?? [])
          lt.net !== S && lt.s === Math.sign(H.x - lt.x) && p(lt.y, at, et) && E++;
    }
    return E * El;
  }, u = (S, A) => {
    let E = 0;
    for (let _ = 0; _ < A.length - 1; _++) {
      const [H, W] = [A[_], A[_ + 1]], at = H.y === W.y, [et, pt, lt] = at ? [H.y, Math.min(H.x, W.x), Math.max(H.x, W.x)] : [H.x, Math.min(H.y, W.y), Math.max(H.y, W.y)];
      for (const [M, z] of at ? n : o)
        if (p(M, pt, lt))
          for (const I of z) I.net !== S && p(et, I.lo, I.hi) && E++;
    }
    return E;
  }, y = (S, A) => {
    for (let E = 1; E < S.length - 1; E++) {
      const _ = S[E];
      for (const H of [S[E - 1], S[E + 1]])
        if (H.y === _.y && H.x !== _.x) {
          const W = Math.round(_.x);
          (c.get(W) ?? c.set(W, []).get(W)).push({ x: _.x, y: _.y, s: Math.sign(H.x - _.x), net: A });
        }
    }
    for (let E = 0; E < S.length - 1; E++) {
      const [_, H] = [S[E], S[E + 1]];
      _.x === H.x ? Be(n, { c: _.x, lo: Math.min(_.y, H.y), hi: Math.max(_.y, H.y), net: A }) : Be(o, { c: _.y, lo: Math.min(_.x, H.x), hi: Math.max(_.x, H.x), net: A });
    }
  }, v = (S) => {
    for (const A of i)
      S !== void 0 && A.net !== S || (Be(o, { c: A.a.y, lo: A.a.x, hi: A.a.x + t / 2, net: A.net }), Be(o, { c: A.b.y, lo: A.b.x - t / 2, hi: A.b.x, net: A.net }));
  };
  v();
  const m = (S) => {
    for (const A of [n, o]) for (const [E, _] of A) A.set(E, _.filter((H) => H.net !== S));
    for (const [A, E] of c) c.set(A, E.filter((_) => _.net !== S));
    v(S);
  }, g = [], f = (S, A) => {
    const [E, _] = [S.x, A.x];
    if (_ < S.lo || _ > S.hi || E < A.lo || E > A.hi) return !1;
    const H = S.crossings() + A.crossings();
    m(A.net);
    let W = !1;
    return S.fits(_) && (S.place(_), A.fits(E) && (A.place(E), W = S.crossings() + A.crossings() < H)), W || (S.place(E), A.place(_)), W;
  }, x = /* @__PURE__ */ new Map(), $ = /* @__PURE__ */ new Set();
  for (const [S, A] of a) {
    const E = i[A[0]].a;
    Be(x, { c: E.y, lo: E.x, hi: Math.min(...A.map((_) => i[_].b.x)), net: S });
    for (const _ of A) Be(x, { c: i[_].b.y, lo: E.x, hi: i[_].b.x, net: S });
  }
  const w = (S, A, E, _) => {
    const [H, W] = E < _ ? [E, _] : [_, E];
    let at = 0;
    for (const et of x.get(Math.round(A)) ?? []) et.net !== S && !$.has(et.net) && et.lo < W - 0.5 && H < et.hi - 0.5 && at++;
    return at * Ml;
  }, k = (S) => Math.min(...S.map((A) => i[A].b.x)) - i[S[0]].a.x, P = [...a].sort(([, S], [, A]) => k(S) - k(A)), q = Ol(i, a, t), X = (S, A, E, _) => bn(n, A, E, _, S) + s.v(A, E, _), mt = (S, A, E, _) => ze(o, A, Math.min(E, _), Math.max(E, _), S) + s.h(A, E, _) + w(S, A, E, _), Rt = (S, A, E, _, H, W, at) => {
    const et = _.map((lt) => mt(E, S.y, S.x, lt)), pt = H.map((lt) => mt(E, A.y, lt, A.x));
    for (const lt of W) {
      const M = _.map((I, J) => Sl + et[J] + X(E, I, S.y, lt)), z = H.map((I, J) => pt[J] + X(E, I, lt, A.y));
      _.forEach(
        (I, J) => H.forEach((N, D) => {
          if (N <= I || M[J] + z[D] >= at.cost) return;
          let F = M[J] + z[D] + mt(E, lt, I, N) + qi * (It(lt) + It(I) + It(N));
          if (F >= at.cost) return;
          const U = [S, { x: I, y: S.y }, { x: I, y: lt }, { x: N, y: lt }, { x: N, y: A.y }, A];
          F += h(E, U), F < at.cost && (at = { cost: F, pts: U });
        })
      );
    }
    return at;
  }, Te = (S) => {
    const A = (E) => S.slice().sort((_, H) => It(_) - It(H) || E * (_ - H)).slice(0, 6);
    return [A(1), A(-1)];
  }, is = (S, A) => {
    const E = Math.round((S.y + A.y) / 2 / O) * O;
    return [...Ki.map((_) => E + _), ...s.around(S.x, A.x, S.y, A.y)];
  };
  for (const [S, A] of P) {
    $.add(S);
    const E = i[A[0]].a, _ = E.x + t / 2, H = A.filter((j) => i[j].y !== void 0 || i[j].xa !== void 0 || i[j].xb !== void 0);
    for (const j of H) {
      const { b: V, y: T, xa: K, xb: Y } = i[j], [nt, ct] = Te(xn(_ + 0.5, V.x - t / 2 - 0.5, E.x)), Pe = K !== void 0 ? [Math.max(K, _)] : nt, cn = Y !== void 0 ? [Math.min(Y, V.x - t / 2)] : ct, Ne = it((E.x + V.x) / 2), rs = { cost: 1 / 0, pts: [E, { x: Ne, y: E.y }, { x: Ne, y: V.y }, V] };
      r[j] = be(Rt(E, V, S, Pe, cn, T !== void 0 ? [T] : is(E, V), rs).pts), y(r[j], S);
    }
    const W = A.filter((j) => !H.includes(j));
    if (!W.length) continue;
    const at = Math.min(...W.map((j) => i[j].b.x)), et = W.map((j) => i[j].b.y), pt = Math.min(E.y, ...et), lt = Math.max(E.y, ...et), M = at - t / 2, z = W.map((j) => i[j].x).find((j) => j !== void 0), I = (j) => W.map((V) => {
      const T = (Y) => Math.floor((i[V].b.x - t / 2) / Y) * Y, K = j <= i[V].b.x - t / 2 ? j : Math.max(_, T(O) >= _ ? T(O) : T(tt));
      return be([E, { x: K, y: E.y }, { x: K, y: i[V].b.y }, i[V].b]);
    }), J = (j) => {
      I(j).forEach((V, T) => {
        r[W[T]] = V, y(V, S);
      });
    }, N = Math.max(...W.map((j) => i[j].b.x)) - t / 2;
    if (z !== void 0 && z <= N) {
      J(Math.max(z, _));
      continue;
    }
    const D = it((E.x + at) / 2), F = (j) => (wr(n, j, pt, lt, S) ? Mr : 0) + ze(o, E.y, E.x, j, S) + s.h(E.y, E.x, j) + s.v(j, pt, lt) + W.reduce((V, T) => V + ze(o, i[T].b.y, j, i[T].b.x, S) + s.h(i[T].b.y, j, i[T].b.x), 0), U = () => {
      const j = z !== void 0 ? M : q.get(S) ?? D, V = xn(_ + 0.5, M - 0.5, j).filter((Y) => F(Y) === 0), T = V.filter((Y) => I(Y).every((nt) => h(S, nt) === 0)), K = (Y) => I(Y).reduce((nt, ct) => nt + 1e3 * u(S, ct), 0) + W.reduce((nt, ct) => nt + w(S, i[ct].b.y, Y, i[ct].b.x), 0) + w(S, E.y, E.x, Y);
      return T.length ? T.reduce((Y, nt) => K(nt) < K(Y) ? nt : Y) : V[0];
    }, ht = U();
    if (ht !== void 0) {
      J(ht);
      const j = {
        net: S,
        x: ht,
        lo: _,
        hi: M,
        crossings: () => W.reduce((V, T) => V + u(S, r[T]), 0),
        fits: (V) => F(V) === 0 && I(V).every((T) => h(S, T) === 0),
        place: (V) => {
          m(S), J(V), j.x = V;
        },
        again: () => {
          const V = j.crossings();
          if (!V) return !1;
          const T = U();
          return T === void 0 || I(T).reduce((K, Y) => K + u(S, Y), 0) >= V ? !1 : (j.place(T), !0);
        }
      };
      g.push(j);
      continue;
    }
    for (const j of W) {
      const V = i[j].b, T = it((E.x + V.x) / 2), K = xn(_ + 0.5, V.x - t / 2 - 0.5, T);
      let Y = { cost: 1 / 0, pts: [E, { x: T, y: E.y }, { x: T, y: V.y }, V] };
      for (const nt of K) {
        let ct = mt(S, E.y, E.x, nt) + X(S, nt, E.y, V.y) + mt(S, V.y, nt, V.x);
        const Pe = [E, { x: nt, y: E.y }, { x: nt, y: V.y }, V];
        if (ct < Y.cost && (ct += h(S, Pe)), ct < Y.cost && (Y = { cost: ct, pts: Pe }), ct === 0) break;
      }
      if (Y.cost > 0) {
        const [nt, ct] = Te(K);
        Y = Rt(E, V, S, nt, ct, is(E, V), Y);
      }
      r[j] = be(Y.pts), y(r[j], S);
    }
  }
  let os = 300;
  for (let S = 0; S < 3; S++) {
    let A = !1;
    for (const E of g) A = E.again() || A;
    for (const E of g)
      for (const _ of g)
        E !== _ && os > 0 && E.crossings() > 0 && _.crossings() > 0 && (os--, f(E, _) && (A = !0));
    if (!A) break;
  }
  return i.forEach(({ a: S, b: A, net: E, y: _, xa: H, xb: W }, at) => {
    if (r[at]) return;
    const et = $r(S, A, t);
    if (et.length === 6) {
      const pt = [0, 1, 2, 3], lt = Math.ceil(et[1].x / O) * O, M = Math.floor(et[3].x / O) * O;
      et[2].y = Math.round(et[2].y / O) * O;
      const z = H !== void 0 ? [Math.max(H, S.x + t / 2)] : pt.map((D) => lt + D * O), I = W !== void 0 ? [Math.min(W, A.x - t / 2)] : pt.map((D) => M - D * O), J = _ !== void 0 ? [_] : [...Ki.map((D) => et[2].y + D), ...s.around(Math.min(S.x, A.x) - t, Math.max(S.x, A.x) + t, S.y, A.y)];
      let N = { cost: 1 / 0, x1: z[0], x2: I[0], y: J[0] };
      t: for (const D of J)
        for (const F of z)
          for (const U of I) {
            const ht = ze(o, S.y, S.x, F, E) + bn(n, F, S.y, D, E) + ze(o, D, Math.min(F, U), Math.max(F, U), E) + bn(n, U, D, A.y, E) + ze(o, A.y, U, A.x, E) + s.h(S.y, S.x, F) + s.v(F, S.y, D) + s.h(D, F, U) + s.v(U, D, A.y) + s.h(A.y, U, A.x) + h(E, [S, { x: F, y: S.y }, { x: F, y: D }, { x: U, y: D }, { x: U, y: A.y }, A]) + qi * It(D);
            if (ht < N.cost && (N = { cost: ht, x1: F, x2: U, y: D }), ht === 0) break t;
          }
      et[1] = { x: N.x1, y: S.y }, et[2] = { x: N.x1, y: N.y }, et[3] = { x: N.x2, y: N.y }, et[4] = { x: N.x2, y: A.y };
    }
    r[at] = be(et), y(r[at], E);
  }), { routes: r, junctions: Pl(i.map((S) => S.net), r) };
}
function Gi(i, t, e = tt / 2) {
  const s = i.flatMap((o, r) => o.slice(1).map((a, c) => ({ net: t[r], p: o[c], q: a }))), n = [];
  for (let o = 0; o < s.length; o++)
    for (let r = o + 1; r < s.length; r++) {
      const [a, c] = [s[o], s[r]];
      if (a.net === c.net) continue;
      const d = a.p.y === a.q.y && c.p.y === c.q.y && Math.abs(a.p.y - c.p.y) < e, p = !d && a.p.x === a.q.x && c.p.x === c.q.x && Math.abs(a.p.x - c.p.x) < e;
      if (!d && !p) continue;
      const h = d ? "x" : "y", u = Math.max(Math.min(a.p[h], a.q[h]), Math.min(c.p[h], c.q[h])), y = Math.min(Math.max(a.p[h], a.q[h]), Math.max(c.p[h], c.q[h]));
      y - u > 0.5 && n.push({ dir: d ? "h" : "v", c: d ? a.p.y : a.p.x, lo: u, hi: y });
    }
  return n;
}
function _l(i, t, e, s, n = tt) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((c, d) => {
    const p = `${c}|${e[d][1]}`;
    (o.get(p) ?? o.set(p, []).get(p)).push(d);
  });
  const r = (c, d, p, h, u, y) => (o.get(`${c}|${d}`) ?? []).some((v) => {
    const m = i[v];
    for (let g = 0; g < m.length - 1; g++) {
      const [f, x] = [m[g], m[g + 1]];
      if (p ? f.y !== x.y || Math.abs(f.y - h) > 0.5 : f.x !== x.x || Math.abs(f.x - h) > 0.5) continue;
      const [$, w] = p ? [Math.min(f.x, x.x), Math.max(f.x, x.x)] : [Math.min(f.y, x.y), Math.max(f.y, x.y)];
      if ($ <= u + 0.5 && y - 0.5 <= w) return !0;
    }
    return !1;
  }), a = [];
  for (let c = 0; c < i.length; c++) {
    const d = i[c];
    for (let p = 0; p < d.length - 1; p++) {
      const [h, u] = [d[p], d[p + 1]], y = h.y === u.y;
      for (const { id: v, r: m } of s) {
        if (v === e[c][0] || v === e[c][1]) continue;
        const [g, f, x, $] = [m.x - n, m.x + m.w + n, m.y - n, m.y + m.h + n], [w, k] = y ? [Math.max(Math.min(h.x, u.x), g), Math.min(Math.max(h.x, u.x), f)] : [Math.max(Math.min(h.y, u.y), x), Math.min(Math.max(h.y, u.y), $)];
        (y ? x + 0.5 < h.y && h.y < $ - 0.5 : g + 0.5 < h.x && h.x < f - 0.5) && k - w > n + 0.5 && !r(t[c], v, y, y ? h.y : h.x, w, k) && a.push({ dir: y ? "h" : "v", c: y ? h.y : h.x, r: m, id: v, n: c });
      }
    }
  }
  return a;
}
function Cl(i, t) {
  const e = [];
  return i.forEach((s, n) => {
    for (let o = 0; o < s.length - 1; o++) {
      const [r, a] = [s[o], s[o + 1]], c = r.y === a.y;
      for (const { id: d, r: p } of t)
        (c ? p.y + 0.5 < r.y && r.y < p.y + p.h - 0.5 && Math.max(r.x, a.x) > p.x + 0.5 && Math.min(r.x, a.x) < p.x + p.w - 0.5 : p.x + 0.5 < r.x && r.x < p.x + p.w - 0.5 && Math.max(r.y, a.y) > p.y + 0.5 && Math.min(r.y, a.y) < p.y + p.h - 0.5) && e.push({ dir: c ? "h" : "v", c: c ? r.y : r.x, r: p, id: d, n });
    }
  }), e;
}
function Tl(i) {
  const t = [];
  for (const e of i)
    for (let s = 0; s < e.length - 1; s++) {
      const [n, o] = [e[s], e[s + 1]];
      n.y === o.y && n.x !== o.x && It(n.y) ? t.push({ dir: "h", c: n.y }) : n.x === o.x && n.y !== o.y && It(n.x) && t.push({ dir: "v", c: n.x });
    }
  return t;
}
function Pl(i, t) {
  const e = /* @__PURE__ */ new Map();
  i.forEach((n, o) => (e.get(n) ?? e.set(n, []).get(n)).push(t[o]));
  const s = [];
  for (const [n, o] of e) {
    if (o.length < 2) continue;
    const r = [];
    for (const c of o) for (let d = 0; d < c.length - 1; d++) r.push([c[d], c[d + 1]]);
    const a = /* @__PURE__ */ new Set();
    for (const c of o)
      for (const d of c.slice(1, -1)) {
        const p = `${d.x},${d.y}`;
        if (a.has(p)) continue;
        a.add(p);
        const h = /* @__PURE__ */ new Set();
        for (const [u, y] of r)
          if (u.x === y.x && Math.abs(u.x - d.x) < 0.5) {
            const v = Math.min(u.y, y.y), m = Math.max(u.y, y.y);
            d.y >= v - 0.5 && d.y <= m + 0.5 && (v < d.y - 0.5 && h.add("u"), m > d.y + 0.5 && h.add("d"));
          } else if (u.y === y.y && Math.abs(u.y - d.y) < 0.5) {
            const v = Math.min(u.x, y.x), m = Math.max(u.x, y.x);
            d.x >= v - 0.5 && d.x <= m + 0.5 && (v < d.x - 0.5 && h.add("l"), m > d.x + 0.5 && h.add("r"));
          }
        h.size >= 3 && s.push({ x: d.x, y: d.y, net: n });
      }
  }
  return s;
}
function Xi(i, t) {
  let e = { d: 1 / 0, q: t[0] };
  for (let s = 0; s < t.length - 1; s++) {
    const [n, o] = [t[s], t[s + 1]], r = {
      x: Math.min(Math.max(i.x, Math.min(n.x, o.x)), Math.max(n.x, o.x)),
      y: Math.min(Math.max(i.y, Math.min(n.y, o.y)), Math.max(n.y, o.y))
    }, a = Math.hypot(i.x - r.x, i.y - r.y);
    a < e.d && (e = { d: a, q: r });
  }
  return e;
}
function be(i) {
  return i.filter((t, e) => e === 0 || t.x !== i[e - 1].x || t.y !== i[e - 1].y);
}
const Ze = 5, Ye = 6;
function Ar(i, t = Ze, e = Ye) {
  const s = [], n = (o) => {
    let r = 0, a = s.length;
    for (; r < a; ) {
      const c = r + a >> 1;
      s[c].x <= o ? r = c + 1 : a = c;
    }
    return r;
  };
  for (const { pts: o, net: r } of i)
    for (let a = 0; a < o.length - 1; a++) {
      const [c, d] = [o[a], o[a + 1]];
      c.x === d.x && s.push({ x: c.x, y1: Math.min(c.y, d.y), y2: Math.max(c.y, d.y), net: r });
    }
  return s.sort((o, r) => o.x - r.x), i.map(({ pts: o, net: r }) => {
    const a = o.slice(0, -1).map(() => []), c = (d) => o[d].y === o[d + 1].y ? Math.sign(o[d + 1].x - o[d].x) : 0;
    for (let d = 0; d < o.length - 1; ) {
      const p = c(d);
      let h = d;
      for (; p && h + 1 < o.length - 1 && c(h + 1) === p; ) h++;
      if (!p) {
        d++;
        continue;
      }
      const [u, y] = [o[d], o[h + 1]], v = (w) => w > 0 && w < o.length - 1 ? Rl : e + t, [m, g] = p > 0 ? [d, h + 1] : [h + 1, d], f = Math.min(u.x, y.x) + v(m), x = Math.max(u.x, y.x) - v(g), $ = [];
      for (let w = n(f); w < s.length && s[w].x < x; w++) {
        const k = s[w];
        k.net !== r && u.y > k.y1 + 1 && u.y < k.y2 - 1 && $.push(k.x);
      }
      $.sort((w, k) => p * (w - k));
      for (const [w, k] of $.entries()) {
        if (w > 0 && Math.abs(k - $[w - 1]) <= 2 * t) continue;
        let P = d;
        for (; P < h && p * (k - o[P + 1].x) > 0; ) P++;
        a[P].push(k);
      }
      d = h + 1;
    }
    return a;
  });
}
function Nl(i, t, e = Ze, s = Ye) {
  const n = i.map((a, c) => ({ pts: a, net: t[c] })), o = Ar(n, e, s), r = [];
  return n.forEach(
    ({ pts: a }, c) => o[c].forEach((d, p) => {
      const [h, u] = [a[p], a[p + 1]];
      for (const y of d)
        p > 0 && a[p - 1].x === h.x && Math.abs(y - h.x) < s + e ? r.push({ corner: h.x, x: y }) : p + 1 < a.length - 1 && a[p + 2].x === u.x && Math.abs(u.x - y) < s + e && r.push({ corner: u.x, x: y });
    })
  ), r;
}
function Ji(i, t = Ye, e, s = Ze, n) {
  const o = be(i);
  if (o.length < 2) return "";
  const r = qn(o, e, t, s);
  let a = `M${o[0].x} ${o[0].y}`;
  const c = (p) => {
    for (const h of r.segs[p] ?? []) a += h.lead + h.arc;
  };
  for (let p = 1; p < o.length - 1; p++) {
    c(p - 1);
    const [h, u, y] = [o[p - 1], o[p], o[p + 1]], v = Math.hypot(u.x - h.x, u.y - h.y), m = Math.hypot(y.x - u.x, y.y - u.y), g = Math.min(t, v / 2, m / 2);
    if (h.x === u.x && u.x === y.x || h.y === u.y && u.y === y.y) continue;
    if (g <= 0 || n != null && n.has(`${u.x},${u.y}`) || r.merged.has(p)) {
      a += `L${u.x} ${u.y}`;
      continue;
    }
    const f = u.x - Math.sign(u.x - h.x) * g, x = u.y - Math.sign(u.y - h.y) * g, $ = u.x + Math.sign(y.x - u.x) * g, w = u.y + Math.sign(y.y - u.y) * g;
    a += `L${f} ${x}Q${u.x} ${u.y} ${$} ${w}`;
  }
  c(o.length - 2);
  const d = o[o.length - 1];
  return `${a}L${d.x} ${d.y}`;
}
const Rl = 3;
function qn(i, t, e, s) {
  const n = /* @__PURE__ */ new Set();
  return { segs: i.slice(0, -1).map((r, a) => {
    const c = i[a + 1], d = t == null ? void 0 : t[a];
    if (!(d != null && d.length) || r.y !== c.y) return [];
    const p = Math.sign(c.x - r.x), h = (y) => p > 0 === y ? 1 : 0, u = [];
    return d.forEach((y, v) => {
      const m = v === 0 && a > 0 && i[a - 1].x === r.x && Math.abs(y - r.x) < e + s, g = !m && v === d.length - 1 && a + 1 < i.length - 1 && i[a + 2].x === c.x && Math.abs(c.x - y) < e + s;
      if (m) {
        const f = i[a - 1].y > r.y, x = y + p * s;
        n.add(a);
        const $ = Math.abs(x - r.x) / 2;
        u.push({ x: y, lead: `L${r.x} ${r.y}`, from: r, rx: $, ry: $, sweep: h(f), arc: `A${$} ${$} 0 0 ${h(f)} ${x} ${r.y}` });
      } else if (g) {
        const f = i[a + 2].y < c.y, x = { x: y - p * s, y: r.y };
        n.add(a + 1);
        const $ = Math.abs(c.x - x.x) / 2;
        u.push({ x: y, lead: `L${x.x} ${x.y}`, from: x, rx: $, ry: $, sweep: h(f), arc: `A${$} ${$} 0 0 ${h(f)} ${c.x} ${c.y}` });
      } else {
        const f = { x: y - p * s, y: r.y };
        u.push({ x: y, lead: `L${f.x} ${f.y}`, from: f, rx: s, ry: s, sweep: h(!0), arc: `A${s} ${s} 0 0 ${h(!0)} ${y + p * s} ${r.y}` });
      }
    }), u;
  }), merged: n };
}
function Bl(i, t, e = Ze, s = Ye) {
  if (!(t != null && t.some((o) => o == null ? void 0 : o.length))) return "";
  const n = be(i);
  return qn(n, t, s, e).segs.flat().map((o) => `M${o.from.x} ${o.from.y}${o.arc}`).join("");
}
function zl(i, t, e = Ze, s = 50, n = Ye) {
  if (!(t != null && t.some((d) => d == null ? void 0 : d.length))) return "";
  const o = be(i), r = e * Math.cos(s * Math.PI / 180), a = (d) => +d.toFixed(2);
  let c = "";
  for (const d of qn(o, t, n, e).segs.flat()) {
    const p = d.sweep === 1 ? 1 : -1, h = Math.sign(d.x - d.from.x) || 1, u = d.from.x + h * d.rx, y = h > 0 == p > 0, v = (f) => {
      const x = Math.max(-1, Math.min(1, (f - u) / d.rx));
      return { x: f, y: d.from.y + (y ? -1 : 1) * d.ry * Math.sqrt(1 - x * x) };
    }, m = v(d.x - h * r), g = v(d.x + h * r);
    c += `M${a(m.x)} ${a(m.y)}A${d.rx} ${d.ry} 0 0 ${d.sweep} ${a(g.x)} ${a(g.y)}`;
  }
  return c;
}
function Zi(i, t, e, s) {
  return { x: Math.min(i, e), y: Math.min(t, s), w: Math.abs(e - i), h: Math.abs(s - t) };
}
function Gn(i, t) {
  return t.x >= i.x && t.y >= i.y && t.x + t.w <= i.x + i.w && t.y + t.h <= i.y + i.h;
}
function Or(i, t) {
  return i.x < t.x + t.w && t.x < i.x + i.w && i.y < t.y + t.h && t.y < i.y + i.h;
}
function _r(i, t, e, s, n = 1) {
  const o = en(i);
  if (!o) return "";
  const r = t - se * n / 2, a = e - Ve * n / 2;
  return B`<g class="glyph" transform="translate(${r} ${a}) scale(${n})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${s}">
    ${o.axes ? B`<path class="axes" d=${fl} stroke="currentColor" stroke-width=${0.9 / n} opacity="0.45"></path>` : ""}
    ${o.thin ? B`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / n} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${s} stroke-width=${1.6 / Math.sqrt(n)}></path>
  </g>`;
}
function Ll(i, t = 26) {
  if (!en(i)) return "";
  const e = t * Ve / se;
  return B`<svg width=${t} height=${e} viewBox="-1 -1 ${se + 2} ${Ve + 2}" aria-hidden="true">
    ${_r(i, se / 2, Ve / 2, "currentColor")}</svg>`;
}
let Ss = null, Ms = null, Yi = null;
const Il = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, Dl = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function jl(i) {
  const t = new i.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (e) => e !== null && Il.test(e),
    construct: (e) => Dl.test(e),
    predicate: (e) => typeof e == "boolean",
    represent: { lowercase: (e) => e ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return i.CORE_SCHEMA.extend({ implicit: [t] });
}
function Hl() {
  return Yi ?? (Yi = import("./yaac-js-yaml-D_GngZ8w.js").then((i) => Ul(i.default ?? i))), Yi;
}
function Ul(i) {
  Ss = i, Ms = i && jl(i);
}
function Rn(i) {
  return typeof i == "number" ? Number.isFinite(i) : Array.isArray(i) ? i.every(Rn) : i && typeof i == "object" ? Object.values(i).every(Rn) : !0;
}
function Fl(i) {
  const t = i.trim();
  try {
    return { ok: !0, value: JSON.parse(t) };
  } catch {
    if (!Ss || !Ms) return { ok: !1 };
  }
  try {
    const e = Ss.load(t, { schema: Ms });
    return e !== null && typeof e == "object" && Rn(e) ? { ok: !0, value: e } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function Qi(i) {
  return Ss && Ms && i && typeof i == "object" && !Array.isArray(i) && Object.keys(i).length ? Ss.dump(i, { flowLevel: 1, lineWidth: -1, schema: Ms }).trimEnd() : JSON.stringify(i);
}
const Vl = ["BOOL", "REAL", "INT", "TEXT", "DATA"], Wl = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function Cr(i, t) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(i) && !Wl.has(i) && !t.includes(i);
}
function Tr(i, t, e = []) {
  const s = i == null ? void 0 : i.ports, n = s && typeof s == "object" && !Array.isArray(s) ? s[t] : void 0, o = /* @__PURE__ */ new Set(), r = [];
  for (const a of Array.isArray(n) ? n : []) {
    if (!a || typeof a != "object" || Array.isArray(a)) continue;
    const c = a.name, d = a.type ?? "REAL";
    typeof c != "string" || !Cr(c, e) || o.has(c) || !Vl.includes(d) || (o.add(c), r.push({ ...a, type: d }));
  }
  return r;
}
const to = /* @__PURE__ */ new WeakMap();
function Xn(i, t) {
  var c;
  const e = t && "ports" in t ? t : i.params, s = e == null ? void 0 : e.ports, n = s && typeof s == "object" ? to.get(s) : void 0;
  if (n && n.base === i) return n.entry;
  const o = ((c = i.code) == null ? void 0 : c.reserved) ?? [], r = (d) => Object.fromEntries(Tr(e, d, o).map((p) => [p.name, p.type])), a = { ...i, inputs: r("in"), outputs: r("out") };
  return s && typeof s == "object" && to.set(s, { base: i, entry: a }), a;
}
function G(i, t) {
  if (!t) return;
  const e = i.get(t.type);
  return e != null && e.code ? Xn(e, t.params) : e;
}
function Kl(i, t) {
  const e = (s) => Tr(i, s, t).map((n) => ({ ...n, from: n.name }));
  return { in: e("in"), out: e("out") };
}
function ql(i, t) {
  const e = new Set([...i.in, ...i.out].map((n) => n.name)), s = t === "in" ? "x" : "y";
  if (!e.has(s)) return s;
  for (let n = 2; ; n++) if (!e.has(`${s}${n}`)) return `${s}${n}`;
}
function Gl(i, t, e) {
  return i[t].length >= e ? i : { ...i, [t]: [...i[t], { name: ql(i, t), type: "REAL" }] };
}
function Xl(i, t, e) {
  return { ...i, [t]: i[t].filter((s, n) => n !== e) };
}
function eo(i, t, e, s) {
  const n = [...i[t]], o = e + s;
  return o < 0 || o >= n.length ? i : ([n[e], n[o]] = [n[o], n[e]], { ...i, [t]: n });
}
function Jl(i, t, e, s) {
  return { ...i, [t]: i[t].map((n, o) => o === e ? { ...n, ...s } : n) };
}
function $n(i, t) {
  const e = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
  for (const n of [...i.in, ...i.out]) s.set(n.name, (s.get(n.name) ?? 0) + 1);
  for (const n of ["in", "out"])
    i[n].forEach((o, r) => {
      const a = `${n}:${r}`;
      Cr(o.name, t) ? (s.get(o.name) ?? 0) > 1 ? e.set(a, "twice") : n === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !Zl(o.type, o.default) && e.set(a, "default") : e.set(a, "name");
    });
  return e;
}
function Zl(i, t) {
  return i === "BOOL" ? typeof t == "boolean" || typeof t == "number" : i === "REAL" || i === "INT" ? typeof t == "number" || typeof t == "boolean" : i === "TEXT" ? typeof t == "string" : !0;
}
function ds(i) {
  const t = (e, s) => {
    const n = { name: e.name, type: e.type };
    return s && e.invalid && e.invalid !== "skip" && (n.invalid = e.invalid), s && e.invalid === "default" && e.default !== void 0 && e.default !== null && (n.default = e.default), n;
  };
  return { in: i.in.map((e) => t(e, !0)), out: i.out.map((e) => t(e, !1)) };
}
function Yl(i, t) {
  const e = (s) => {
    const n = {};
    for (const o of t[s]) n[o.name] = null;
    for (const o of i[s]) o.from !== void 0 && o.from in n && (n[o.from] = o.name);
    return n;
  };
  return { in: e("in"), out: e("out") };
}
function Ql(i, t) {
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
  const s = Number(e.replace(",", "."));
  return !Number.isFinite(s) || i === "INT" && !Number.isInteger(s) ? { ok: !1 } : { ok: !0, value: s };
}
function tc(i, t) {
  return t == null ? "" : i === "TEXT" && typeof t == "string" ? t : i === "BOOL" ? t ? "1" : "0" : JSON.stringify(t);
}
function Pr(i, t) {
  const e = { ...i.limits };
  if (t && typeof t == "object" && !Array.isArray(t))
    for (const [s, n] of Object.entries(t))
      s in e && typeof n == "number" && (e[s] = Math.round(Math.min(Math.max(n, i.min[s]), i.max[s])));
  return e;
}
function De(i, t) {
  return Object.fromEntries(Object.entries(t).filter(([e, s]) => e in i.limits && s !== i.limits[e]));
}
function so(i, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [s, n] of Object.entries(t))
    (!Number.isInteger(n) || n < i.min[s] || n > i.max[s]) && e.set(s, "range");
  return !e.has("off_ms") && t.off_ms < t.time_ms && e.set("off_ms", "below"), e;
}
function ec(i, t, e) {
  const s = De(i, Pr(i, t)), n = De(i, e);
  return Object.entries(n).some(([o, r]) => s[o] !== r);
}
function sc(i) {
  return i.map((t) => {
    const e = /^line (\d+): (.*)$/s.exec(t);
    return e ? { line: Number(e[1]), text: e[2] } : { line: 0, text: t };
  });
}
function no(i) {
  return [...i].length;
}
function io(i, t = []) {
  return [
    ...i.filter((e) => e.type === oo).map((e) => e.id),
    ...t.flatMap((e) => e.blocks.filter((s) => s.type === oo).map((s) => `${e.id}/${s.id}`))
  ];
}
const oo = "PY";
function ro(i) {
  return i.map((t) => {
    var s;
    const e = (s = t.params) == null ? void 0 : s.code;
    return typeof e == "string" && e.includes(`
`) ? { ...t, params: { ...t.params, code: e.split(`
`) } } : t;
  });
}
function Jn(i) {
  return i.map((t) => {
    var s;
    const e = (s = t.params) == null ? void 0 : s.code;
    return Array.isArray(e) && e.every((n) => typeof n == "string") ? { ...t, params: { ...t.params, code: e.join(`
`) } } : t;
  });
}
const nc = /^(r|u|f|b|br|rb|fr|rf)$/i;
function Nr(i, t) {
  let e = "", s = 0, n = "";
  const o = (r) => r.replace(/(^|[^\w.])([A-Za-z_]\w*)/g, (a, c, d) => c + t(d));
  for (; s < i.length; ) {
    const r = i[s];
    if (r === "#") {
      const d = i.indexOf(`
`, s), p = d < 0 ? i.length : d;
      e += i.slice(s, p), s = p;
      continue;
    }
    let a = "";
    if (/[A-Za-z_]/.test(r)) {
      let d = s + 1;
      for (; d < i.length && /\w/.test(i[d]); ) d++;
      const p = i.slice(s, d);
      if ((i[d] === '"' || i[d] === "'") && nc.test(p))
        a = p, e += p, s = d;
      else {
        e += n === "." ? p : t(p), n = "a", s = d;
        continue;
      }
    }
    const c = i[s];
    if (c === '"' || c === "'") {
      const d = i.startsWith(c.repeat(3), s), p = d ? c.repeat(3) : c;
      let h = s + p.length;
      for (; h < i.length && !i.startsWith(p, h); ) {
        if (i[h] === "\\") h++;
        else if (!d && i[h] === `
`) break;
        h++;
      }
      h = Math.min(h + p.length, i.length);
      let u = i.slice(s, h);
      /f/i.test(a) && (u = u.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (y, v) => v === void 0 ? y : `{${o(v)}}`)), e += u, n = "a", s = h;
      continue;
    }
    e += r, /\s/.test(r) || (n = r), s++;
  }
  return e;
}
function Rr(i) {
  const t = /* @__PURE__ */ new Set();
  return Nr(i, (e) => (t.add(e), e)), t;
}
function ic(i, t, e) {
  return !t || t === e || Rr(i).has(e) ? i : Nr(i, (s) => s === t ? e : s);
}
const Bn = "# inputs:", Zn = "# outputs:";
function oc(i) {
  const t = (s) => s.map((n) => `${n.name} (${n.type})`).join(", ") || "–", e = `${Bn} ${t(i.in)}   outputs: ${t(i.out)}`;
  return e.length <= 88 ? [e] : [`${Bn} ${t(i.in)}`, `${Zn} ${t(i.out)}`];
}
function Br(i, t, e = !1) {
  var o, r;
  const s = i.split(`
`);
  let n = 0;
  if ((o = s[0]) != null && o.startsWith(Bn)) n = (r = s[1]) != null && r.startsWith(Zn) ? 2 : 1;
  else if (!e) return i;
  return [...oc(t), ...s.slice(n)].join(`
`);
}
const rc = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function ac(i, t, e, s) {
  var c;
  const n = Br(i, t, !0);
  if (e === "in") return n;
  const o = t.out.find((d) => d.name === s);
  if (!o || Rr(i).has(s)) return n;
  const r = n.split(`
`), a = (c = r[1]) != null && c.startsWith(Zn) ? 2 : 1;
  return r.splice(a, 0, `${s} = ${rc[o.type]}`), r.join(`
`);
}
const de = "USER:", lc = "user", cc = "#5c6bc0";
function $t(i) {
  return i.startsWith(de);
}
function Se(i) {
  return de + i;
}
function dc(i) {
  if (i.ports) return i.ports;
  const t = new Map(i.blocks.map((s) => [s.id, s])), e = (s) => {
    const n = t.get(s), o = n != null && n.type.endsWith("_BOOL") ? "BOOL" : "REAL";
    return { id: s, label: String((n == null ? void 0 : n.params.name) ?? s), type: o };
  };
  return { inputs: i.inputs.map(e), outputs: i.outputs.map(e) };
}
function hc(i) {
  const { inputs: t, outputs: e } = dc(i), s = new Map(i.blocks.map((r) => [r.id, r])), n = (r) => {
    var c;
    const a = (c = s.get(r.id)) == null ? void 0 : c.params.IN;
    return a ?? sn(r.type);
  }, o = Object.fromEntries([...t, ...e].map((r) => [r.id, r.label]));
  return {
    type: Se(i.id),
    category: lc,
    symbol: i.name || i.id,
    color: cc,
    doc: "",
    title: i.name || i.id,
    desc: i.desc ?? "",
    port_desc: {},
    labels: o,
    inputs: Object.fromEntries(t.map((r) => [r.id, r.type])),
    outputs: Object.fromEntries(e.map((r) => [r.id, r.type])),
    params: {},
    input_defaults: Object.fromEntries(t.map((r) => [r.id, n(r)])),
    meta: {}
  };
}
function pc(i, t) {
  return [...i.filter((e) => !$t(e.type)), ...t.map(hc)];
}
function zr(i) {
  if (!$t(i.type)) return i.symbol;
  const t = i.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((s) => s[0]).join("") : t[0] ?? i.symbol).slice(0, 3).toUpperCase();
}
function uc(i, t, e) {
  var c, d;
  const s = new Set(t.blocks.filter((p) => p.type === i.type).map((p) => p.id));
  if (!s.size) return i;
  const n = (p, h, u) => {
    const y = G(e, t.blocks.find((v) => v.id === p));
    return (u === "in" ? y == null ? void 0 : y.inputs[h] : y == null ? void 0 : y.outputs[h]) ?? "REAL";
  }, o = {}, r = {};
  for (const p of t.wires)
    s.has(p.to[0]) && !(p.to[1] in i.inputs) && (o[c = p.to[1]] ?? (o[c] = n(p.from[0], p.from[1], "out"))), s.has(p.from[0]) && !(p.from[1] in i.outputs) && (r[d = p.from[1]] ?? (r[d] = n(p.to[0], p.to[1], "in")));
  const a = [...Object.keys(o), ...Object.keys(r)];
  return a.length ? { ...i, inputs: { ...i.inputs, ...o }, outputs: { ...i.outputs, ...r }, stale: a } : i;
}
function fe(i) {
  return new Map(i.map((t) => [t.type, t]));
}
class fc {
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
    const s = $t(t) ? t.slice(de.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), n = /* @__PURE__ */ new Set([...this.plan.blocks.map((r) => r.id), ...e]);
    let o = 1;
    for (; n.has(`${s}${o}`); ) o++;
    return `${s}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, s, n) {
    const o = this.catalog.get(t);
    if (!o) throw new Error(`unknown block type ${t}`);
    const r = o.code ? structuredClone(o.params) : {};
    return { id: this.newId(t, n), type: t, x: e, y: s, params: r };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => {
      const s = Ft(e, G(this.catalog, e));
      return e.type === ot ? Gn(t, s) : Or(t, s);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((a) => t.has(a.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, n = 1 / 0, o = -1 / 0, r = -1 / 0;
    for (const a of e) {
      const c = Ft(a, G(this.catalog, a));
      s = Math.min(s, c.x), n = Math.min(n, c.y), o = Math.max(o, c.x + c.w), r = Math.max(r, c.y + c.h);
    }
    return { x: s, y: n, w: o - s, h: r - n };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const mc = /^[A-Za-z0-9_]+$/;
function Lr(i, t, e) {
  return mc.test(e) ? e !== t && i.block(e) ? l("Block id already used") : null : l("Only letters, digits and _");
}
class yc {
  constructor(t, e) {
    this.from = t, this.to = e, this.label = l("Rename block");
  }
  swap(t, e, s) {
    var r;
    const n = t.block(e);
    if (!n) return;
    n.id = s;
    for (const a of t.plan.wires)
      a.from[0] === e && (a.from = [s, a.from[1]]), a.to[0] === e && (a.to = [s, a.to[1]]);
    const o = (r = t.plan.sim) == null ? void 0 : r.signals;
    o && e in o && (o[s] = o[e], delete o[e]);
  }
  do(t) {
    this.swap(t, this.from, this.to);
  }
  undo(t) {
    this.swap(t, this.to, this.from);
  }
}
class Js {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = l("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((n) => ne(n, s)));
  }
}
class Ir {
  constructor(t) {
    this.ids = t, this.label = l("Delete blocks"), this.removed = [], this.removedWires = [];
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
class ao {
  constructor(t, e, s) {
    this.ids = t, this.dx = e, this.dy = s, this.label = l("Move");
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
function ne(i, t) {
  return i.from[0] === t.from[0] && i.from[1] === t.from[1] && i.to[0] === t.to[0] && i.to[1] === t.to[1];
}
class gc {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const s = new $a(e);
      this.steps.set(s, e), this.done.push(s);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model), e && this.steps.set(t, { label: t.label, d: xa(e, this.model.plan), h: Yo(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
function Yn(i, t) {
  return i === t || (i === "INT" || i === "BOOL") && t === "REAL";
}
function te(i, t, e, s) {
  const n = i.block(t), o = n && G(i.catalog, n);
  return s === "in" ? n && Pt(o, n.params)[e] : o == null ? void 0 : o.outputs[e];
}
function Ct(i) {
  return `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
}
function We(i) {
  return `${i[0]}.${i[1]}`;
}
function Dr(i, t) {
  var e;
  return (e = i.plan.wires.find((s) => We(s.from) === t && s.x !== void 0)) == null ? void 0 : e.x;
}
function jr(i, t, e) {
  return i.plan.wires.find((s) => s.to[0] === t && s.to[1] === e);
}
function vc(i, t, e, s) {
  const n = /* @__PURE__ */ new Map();
  for (const a of i.plan.wires)
    a.delay || s && ne(a, s) || (n.get(a.from[0]) ?? n.set(a.from[0], []).get(a.from[0])).push(a.to[0]);
  const o = /* @__PURE__ */ new Set(), r = [e];
  for (; r.length; ) {
    const a = r.pop();
    if (a === t) return !0;
    o.has(a) || (o.add(a), r.push(...n.get(a) ?? []));
  }
  return !1;
}
function wn(i, t, e, s) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [n, o] = t.dir === "out" ? [t, e] : [e, t], r = te(i, n.id, n.name, "out"), a = te(i, o.id, o.name, "in");
  if (!r || !a) return { ok: !1, reason: l("Unknown port") };
  const c = (y) => {
    var v, m, g;
    return !!((g = (m = i.catalog.get(((v = i.block(y.id)) == null ? void 0 : v.type) ?? "")) == null ? void 0 : m.stale) != null && g.includes(y.name));
  };
  if (c(n) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!Yn(r, a)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a: r, b: a }) };
  const d = { from: [n.id, n.name], to: [o.id, o.name] }, p = jr(i, o.id, o.name), h = p && !(s && ne(p, s)) ? p : void 0;
  if (h && ne(h, d)) return { ok: !1, reason: l("Already connected") };
  vc(i, n.id, o.id, h ?? s) && (d.delay = !0);
  const u = Dr(i, We(d.from));
  return u !== void 0 && (d.x = u), { ok: !0, wire: d, replaces: h };
}
class ge {
  constructor(t, e, s = l("Change wires")) {
    this.remove = t, this.add = e, this.label = s, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, s) => {
      this.remove.some((n) => ne(n, e)) && this.removedAt.push({ index: s, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((s) => ne(s, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((s) => ne(s, e)));
    for (const { index: e, wire: s } of this.removedAt) t.plan.wires.splice(e, 0, s);
  }
}
class kn {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = l("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => We(e.from) === this.net);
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
class hs {
  constructor(t, e, s) {
    this.key = t, this.field = e, this.value = s, this.label = l("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => Ct(e) === this.key);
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
class bc {
  constructor(t, e) {
    this.id = t, this.port = e, this.label = l("Negate");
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
class je {
  constructor(t, e = l("Change")) {
    this.cmds = t, this.label = e;
  }
  do(t) {
    for (const e of this.cmds) e.do(t);
  }
  undo(t) {
    for (const e of [...this.cmds].reverse()) e.undo(t);
  }
}
const xc = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function sn(i) {
  return i === "TEXT" ? "" : i === "DATA" ? {} : i === "BOOL" ? !1 : 0;
}
function $c(i) {
  return i === "BOOL" ? "bool" : i === "TEXT" ? "text" : i === "DATA" ? "json" : "number";
}
function wc(i, t, e) {
  var s;
  return e.kind === "entity" || i === "entity_id" ? { kind: "entity" } : (s = e.options) != null && s.length ? { kind: "choice" } : e.kind === "json" || t !== null && typeof t == "object" ? { kind: "json", type: "DATA" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function lo(i, t = {}) {
  const e = Object.values(i.inputs)[0] ?? "REAL", s = Object.entries(i.params).filter(([n]) => {
    var o;
    return !xc.has(((o = i.meta[n]) == null ? void 0 : o.kind) ?? "");
  }).map(([n, o]) => {
    const r = i.meta[n] ?? {}, a = wc(n, o, r);
    return {
      key: n,
      ...a,
      type: a.kind === "optional" ? e : a.type,
      default: o,
      meta: r,
      desc: i.port_desc[n] ?? r.desc ?? "",
      input: !1
    };
  });
  for (const [n, o] of Object.entries(Pt(i, t)))
    s.push({
      key: n,
      kind: $c(o),
      type: o,
      default: i.input_defaults[n] ?? sn(o),
      meta: i.meta[n] ?? {},
      desc: i.port_desc[n] ?? "",
      input: !0
    });
  return s;
}
function Ce(i) {
  const t = i.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function co(i, t) {
  let e;
  if (i.kind === "bool") e = !!t;
  else if (i.kind === "entity" || i.kind === "text" && i.type !== "TEXT") e = String(t).trim();
  else if (i.kind === "text") e = String(t);
  else if (i.kind === "json") {
    const s = String(t).trim();
    if (!s) return { ok: !0, value: void 0 };
    const n = Fl(s);
    if (!n.ok) return { ok: !1, error: l("Not valid JSON or YAML") };
    if (e = n.value, JSON.stringify(e) === JSON.stringify(i.default)) return { ok: !0, value: void 0 };
  } else if (i.kind === "choice") {
    if (e = String(t), !i.meta.options.includes(e)) return { ok: !1, error: l("Invalid choice") };
  } else {
    const s = String(t).trim();
    if (i.kind === "optional" && !s) return { ok: !0, value: void 0 };
    if (i.kind === "optional" && i.type === "BOOL") e = s === "true" || s === "1";
    else {
      if (!s && i.kind === "number") return { ok: !0, value: void 0 };
      const n = Ce(s);
      if (n === null) return { ok: !1, error: l("Not a number") };
      if (i.meta.min !== void 0 && n < i.meta.min) return { ok: !1, error: l("At least {n}", { n: i.meta.min }) };
      if (i.meta.max !== void 0 && n > i.meta.max) return { ok: !1, error: l("At most {n}", { n: i.meta.max }) };
      e = n;
    }
  }
  return { ok: !0, value: e === i.default ? void 0 : e };
}
function Zt(i) {
  return i == null ? "" : typeof i == "boolean" ? i ? "1" : "0" : typeof i == "number" ? String(Number(i.toPrecision(6))) : typeof i == "string" ? i : JSON.stringify(i);
}
function kc(i, t, e) {
  const s = i.block(t), n = s && G(i.catalog, s), o = s && Pt(n, s.params)[e];
  if (!s || !n || !o) return null;
  const r = Object.prototype.hasOwnProperty.call(s.params, e);
  return { value: r ? s.params[e] : n.input_defaults[e] ?? sn(o), explicit: r, type: o };
}
const ho = 16;
function Hr(i, t, e) {
  if (!t || t.box || t.category === "ref" || i.type === oe || i.type === ot) return [];
  const s = [];
  return Object.entries(Pt(t, i.params)).forEach(([n, o], r) => {
    var y;
    if (!e.has(n)) return;
    const a = Object.prototype.hasOwnProperty.call(i.params, n), c = a ? i.params[n] : t.input_defaults[n] ?? sn(o), d = o === "TEXT" ? JSON.stringify(c) : Zt(c), p = d.length > ho ? `${d.slice(0, ho - 1)}…` : d, h = (y = i.neg) != null && y.includes(n) ? -11 : -7, u = p.length * 6 + 6;
    s.push({ name: n, type: o, explicit: a, full: d, text: p, x: h - u, y: St + r * yt + yt / 2 - 7, w: u, h: 14 });
  }), s;
}
function Sc(i, t, e) {
  return Math.max(0, ...Hr(i, t, e).map((s) => -s.x));
}
class vs {
  constructor(t, e) {
    this.id = t, this.patch = e, this.label = l("Properties"), this.before = {};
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
function Mc(i, t, e, s) {
  const n = i.block(t);
  if (!n) return null;
  const o = { ...n.params };
  s === void 0 ? delete o[e] : o[e] = s;
  const r = new vs(t, { params: o });
  return r.label = l("Constant"), r;
}
function Ec(i, t, e) {
  const s = i.block(t), n = s && G(i.catalog, s), o = n == null ? void 0 : n.variadic;
  if (!s || !n || !o || e < o.min || e > o.max || e === Gs(n, s.params)) return null;
  const r = new Set(Object.keys(Pt(n, { [we]: e }))), a = (h) => h in n.inputs && !r.has(h), c = Object.fromEntries(Object.entries(s.params).filter(([h]) => !a(h)));
  e === o.min ? delete c[we] : c[we] = e;
  const d = [], p = i.plan.wires.filter((h) => h.to[0] === t && a(h.to[1]));
  return p.length && d.push(new ge(p, [])), d.push(new vs(t, { params: c, neg: (s.neg ?? []).filter((h) => !a(h)) })), new je(d, e > Gs(n, s.params) ? l("Add input") : l("Remove input"));
}
class Ac {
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
function po(i) {
  const t = {};
  return i.name.trim() || (t.name = l("Name missing")), i.mode !== "event" && i.mode !== "cycle" && (t.mode = l("Unknown mode")), (!Number.isInteger(i.cycle_ms) || i.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function Ur(i, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  if (Fr(t)) return !String(i.params.service ?? "").includes(".");
  const e = i.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function Fr(i) {
  return !!i && i.inputs.IN === "DATA" && "service" in i.params && "entity_id" in i.params;
}
function Oc(i, t) {
  return i.filter((e) => Ur(e, G(t, e))).length;
}
const Es = "COLOR", Me = ["R", "G", "B"], _c = { R: "RO", G: "GO", B: "BO" }, Qn = 255;
function Ee(i) {
  return typeof i != "number" || Number.isNaN(i) ? null : Math.round(Math.min(255, Math.max(0, i)));
}
function Vr(i) {
  return `#${i.map((t) => (Ee(t) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function ti(i) {
  let t = i.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(t) && (t = t.replace(/./g, (e) => e + e)), /^[0-9a-f]{6}$/i.test(t) ? [0, 2, 4].map((e) => parseInt(t.slice(e, e + 2), 16)) : null;
}
function Cc(i, t, e = /* @__PURE__ */ new Set()) {
  return Me.map((s) => {
    if (e.has(s)) return null;
    const n = s in i.params ? i.params[s] : (t == null ? void 0 : t.input_defaults[s]) ?? Qn;
    return Ee(n);
  });
}
function Tc(i) {
  return Me.map((t) => Ee(i(_c[t])));
}
function ei(i) {
  return i.length === 3 && i.every((t) => t !== null) ? Vr(i) : null;
}
function Wr(i) {
  const t = ti(i);
  if (!t) return "#000";
  const [e, s, n] = t;
  return 0.299 * e + 0.587 * s + 0.114 * n > 150 ? "#000" : "#fff";
}
function Kr(i) {
  const { h: t } = gt(i), e = Kn(i), s = Math.round(se * e.scale), n = Math.min(s, t - St - 12);
  return { x: Math.round(e.x - s / 2), y: Math.round(e.y - n / 2), w: s, h: n };
}
function Pc(i, t = Qn) {
  const e = typeof i == "string" ? i.trim() : "";
  if (!e) return Ee(t);
  const s = Ce(e);
  return s === null ? null : Ee(s);
}
function Nc(i, t, e = {}, s = {}) {
  return Me.map((n) => {
    if (t.has(n)) return Ee(e[n]);
    const o = s[n];
    return Pc(i[n], typeof o == "number" ? o : Qn);
  });
}
function si(i, t, e, s) {
  if (t.has(e)) return i;
  const n = Ee(s);
  return n === null ? i : { ...i, [e]: String(n) };
}
function Rc(i, t, e, s) {
  if (t.has(e)) return i;
  const n = Ce(s);
  return n === null ? { ...i, [e]: s } : si(i, t, e, n);
}
function uo(i, t, e) {
  const s = ti(e);
  if (!s) return null;
  let n = i;
  return Me.forEach((o, r) => n = si(n, t, o, s[r])), n;
}
const ft = 8, He = 3.5;
function qr(i) {
  return `M0 ${St}V${ft}a${ft} ${ft} 0 0 1 ${ft} -${ft}H${i - ft}a${ft} ${ft} 0 0 1 ${ft} ${ft}V${St}Z`;
}
function Bc(i, t, e) {
  const s = e - pr + 2, n = (o, r, a, c) => B`
    <g class="vbtn" data-inputs=${r} transform="translate(${o} ${s})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${a ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return B`${t < i.max ? n(5, t + 1, !0, l("Add input (max. {n})", { n: i.max })) : ""}${t > i.min ? n(t < i.max ? 19 : 5, t - 1, !1, l("Remove last input")) : ""}`;
}
function Gr(i, t, e, s = !1, n = 0, o = 0) {
  const r = n + i.x, a = o + i.y;
  return B`<g class="swatch ${t ? "" : s ? "invalid" : "unknown"}">
    <title>${e}</title>
    <rect x=${r} y=${a} width=${i.w} height=${i.h} rx="4" style=${t ? `fill:${t}` : ""}></rect>
    ${t ? B`<text x=${r + i.w / 2} y=${a + i.h - 4} style="fill:${Wr(t)}">${t}</text>` : s ? B`<path d="M${r + 4} ${a + 4}L${r + i.w - 4} ${a + i.h - 4}M${r + i.w - 4} ${a + 4}L${r + 4} ${a + i.h - 4}"></path>` : B`<text class="q" x=${r + i.w / 2} y=${a + i.h / 2 + 4}>?</text>`}
  </g>`;
}
function zc(i, t, e) {
  const s = new Set(Me.filter((r) => !e.has(r))), n = ei(Cc(i, t, s)), o = n ? l("Color {hex}", { hex: n }) : l("Color from wired inputs (shown online)");
  return Gr(Kr(t), n, o);
}
function Lc(i, t) {
  const { w: e, h: s } = gr(i.params, i.comment), n = i.comment ? mr(i.comment, e) : [l("Note – double-click to edit")];
  return B`
    <g class="block note ${t ? "selected" : ""} ${i.comment ? "" : "empty-note"}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      ${t ? B`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${s + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${s} rx="4"></rect>
      <text class="note-text">${n.map((o, r) => B`<tspan x="10" y=${20 + r * 14}>${o}</tspan>`)}</text>
    </g>`;
}
function Xr(i, t, e) {
  const { w: s, h: n } = e ?? ks(i.params), o = (i.comment ?? "").split(/\r?\n/)[0].trim();
  return B`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${i.id} data-type=${ot}
       transform="translate(${i.x} ${i.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${s} height=${n} rx="10"></rect>
      <rect class="frame-hit" width=${s} height=${n} rx="10"></rect>
      <rect class="frame-title-hit" width=${s} height=${ur} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${Jr(i.id, 10, 10, !1)}
      ${t ? B`<g class="frame-grip" data-frameresize=${i.id}><title>${l("Drag: resize")}</title>
            <rect x=${s - 14} y=${n - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${s - 10} ${n - 2} L${s - 2} ${n - 10} M${s - 5} ${n - 2} L${s - 2} ${n - 5}"></path></g>` : ""}
    </g>`;
}
function Jr(i, t, e, s) {
  return B`<g class="collapse-btn" data-collapse=${i} transform="translate(${t} ${e})">
    <title>${l(s ? "Expand area" : "Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${s ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function Ic(i, t, e) {
  const s = t.box, { w: n, h: o } = s, r = t.symbol || l("Area"), a = (c) => {
    var u;
    const d = (c.dir === "in" ? t.inputs : t.outputs)[c.name], p = ((u = s.labels) == null ? void 0 : u[c.name]) ?? c.name, h = c.dir === "out";
    return B`
      <g class="port ${c.dir} ${d}" data-port=${c.name} data-dir=${c.dir}>
        <title>${p} (${d})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${He}></circle>
        <text x=${h ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${h ? "end" : "start"}>${p}</text>
      </g>`;
  };
  return B`
    <g class="block area ${e ? "selected" : ""}" data-id=${i.id} data-type=${ot} transform="translate(${i.x} ${i.y})">
      <title>${r} – ${l("collapsed area, double-click: edit")}</title>
      ${s.area ? B`<rect class="area-rest" width=${s.area.w} height=${s.area.h} rx="10"></rect>` : ""}
      ${e ? B`<rect class="halo" x="-4" y="-4" width=${n + 8} height=${o + 8} rx=${ft + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${n} height=${o} rx=${ft}></rect>
      <rect class="body area-body" width=${n} height=${o} rx=${ft}></rect>
      <path class="header" d=${qr(n)} fill=${t.color}></path>
      <text class="symbol" x=${n / 2 + 8} y="14.5">${r}</text>
      ${Jr(i.id, 2, 2, !0)}
      ${s.ports.map(a)}
    </g>`;
}
function Dc(i, t, e, s) {
  const { w: n, h: o } = gt(t, i.params), r = Object.keys(t.inputs).length > 0, a = o / 2, c = 16, d = r ? n - c - 4 : 4, p = `M${d} ${a - 9} L${d + c} ${a} L${d} ${a + 9} Z`, h = r ? `M0 ${a} H${d}` : `M${d + c} ${a} H${n}`, u = `M${d} ${a - 11} V${a + 11}`, [y, v] = Object.entries(r ? t.inputs : t.outputs)[0], m = r ? 0 : n, g = String(i.params.name ?? "") || "?";
  return B`
    <g class="block ref ${e ? "selected" : ""}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      <title>${t.title} (${i.type}) – ${i.id}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e ? B`<rect class="halo" x="-4" y="2" width=${n + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${n} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${h} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${u} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${p} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${r ? 0 : n} y=${a - 12} style="text-anchor:${r ? "start" : "end"}">${g}</text>
      ${s ? B`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${r ? 0 : n} y=${a + 22} style="text-anchor:${r ? "start" : "end"}">${s.label}</text></g>` : ""}
      <g class="port ${r ? "in" : "out"} ${v}" data-port=${y} data-dir=${r ? "in" : "out"}>
        <title>${y} (${v})</title>
        <circle class="hit" cx=${m} cy=${a} r="8"></circle>
        <circle class="dot" cx=${m} cy=${a} r=${He}></circle>
      </g>
    </g>`;
}
function fo(i, t, e, s = /* @__PURE__ */ new Set(), n) {
  var $;
  if (i.type === oe) return Lc(i, e);
  if (i.type === ot) return Xr(i, e);
  if ((t == null ? void 0 : t.category) === "ref") return Dc(i, t, e, n);
  if (($ = t == null ? void 0 : t.box) != null && $.collapsed) return Ic(i, t, e);
  const { w: o, h: r } = gt(t, i.params), a = (t == null ? void 0 : t.color) ?? "#9e9e9e", c = Object.entries(Pt(t, i.params)), d = Object.entries((t == null ? void 0 : t.outputs) ?? {}), p = new Set(i.neg ?? []), h = Ur(i, t), u = Fr(t), y = h ? l(u ? "no action" : "no entity") : vr(i), v = l(u ? "No action set yet – double-click to set one" : "No entity chosen yet – double-click to pick one"), m = t ? `${t.title} (${i.type})
${t.desc}${h ? `
${v}` : ""}` : l("Unknown type {type}", { type: i.type }), g = (w) => St + w * yt + yt / 2, f = br(i.comment), x = r + (y ? 26 : 13);
  return B`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${h ? "noentity" : ""}" data-id=${i.id} data-type=${i.type}
       transform="translate(${i.x} ${i.y})">
      <title>${m}</title>
      ${e ? B`<rect class="halo" x="-4" y="-4" width=${o + 8} height=${r + 8} rx=${ft + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${o} height=${r} rx=${ft}></rect>
      <rect class="body" width=${o} height=${r} rx=${ft}></rect>
      <path class="header" d=${qr(o)} fill=${a}></path>
      <text class="symbol" x=${o / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? i.type}</text>
      ${t && i.type === Es ? zc(i, t, s) : ""}
      ${t && i.type !== Es ? (() => {
    const w = Kn(t);
    return _r(i.type, w.x, w.y, a, w.scale);
  })() : ""}
      <text class="id" x="2" y="-5">${i.id}</text>
      ${t != null && t.variadic ? Bc(t.variadic, Gs(t, i.params), r) : ""}
      ${y ? B`<text class="sub" x=${o / 2} y=${r + 13}>${y}</text>` : ""}
      ${f.length ? B`<text class="comment" x=${o / 2} y=${x}>${f.map(
    (w, k) => B`<tspan x=${o / 2} dy=${k ? 12 : 0}>${w}</tspan>`
  )}</text>` : ""}
      ${Hr(i, t, s).map(
    (w) => B`<g class="const ${w.type} ${w.explicit ? "explicit" : ""}" data-const=${w.name}>
            <title>${l("Constant {name} = {value}", { name: xt(t, w.name), value: w.full })}${w.explicit ? "" : ` (${l("default")})`}
${w.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${w.x} y=${w.y} width=${w.w} height=${w.h} rx="4"></rect>
            <text x=${w.x + w.w - 3} y=${w.y + 10.5} text-anchor="end">${w.text}</text>
          </g>`
  )}
      ${c.map(
    ([w, k], P) => {
      var q, X;
      return B`
          <g class="port in ${k} ${(q = t == null ? void 0 : t.stale) != null && q.includes(w) ? "stale" : ""}" data-port=${w} data-dir="in">
            <title>${(X = t == null ? void 0 : t.stale) != null && X.includes(w) ? `${w}: ${l("no longer in the block type – remove the wire")}` : `${xt(t, w)} (${k}): ${(t == null ? void 0 : t.port_desc[w]) ?? ""}${k === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${g(P)} r="8"></circle>
            ${p.has(w) ? B`<circle class="neg" cx=${-He - 1} cy=${g(P)} r=${He + 0.5}></circle>` : B`<circle class="dot" cx="0" cy=${g(P)} r=${He}></circle>`}
            <text x="8" y=${g(P) + 3.5}>${xt(t, w)}</text>
          </g>`;
    }
  )}
      ${d.map(
    ([w, k], P) => {
      var q, X;
      return B`
          <g class="port out ${k} ${(q = t == null ? void 0 : t.stale) != null && q.includes(w) ? "stale" : ""}" data-port=${w} data-dir="out">
            <title>${(X = t == null ? void 0 : t.stale) != null && X.includes(w) ? `${w}: ${l("no longer in the block type – remove the wire")}` : `${xt(t, w)} (${k}): ${(t == null ? void 0 : t.port_desc[w]) ?? ""}`}</title>
            <circle class="hit" cx=${o} cy=${g(P)} r="8"></circle>
            <circle class="dot" cx=${o} cy=${g(P)} r=${He}></circle>
            <text x=${o - 8} y=${g(P) + 3.5} text-anchor="end">${xt(t, w)}</text>
          </g>`;
    }
  )}
    </g>`;
}
const jc = 8;
function Zr(i, t, e) {
  var s;
  return (s = Object.entries(Pt(i, t)).find(([, n]) => Yn(e, n))) == null ? void 0 : s[0];
}
function Hc(i, t, e) {
  const s = e.trim().toLowerCase(), n = (o) => !s || o.type.toLowerCase().startsWith(s) || o.symbol.toLowerCase() === s ? 0 : o.title.toLowerCase().startsWith(s) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(s) ? 2 : 3;
  return i.filter((o) => o.type !== oe && o.type !== ot && Zr(o, o.params, t) !== void 0).map((o, r) => ({ e: o, r: n(o), i: r })).filter((o) => o.r < 3).sort((o, r) => o.r - r.r || o.i - r.i).slice(0, jc).map((o) => o.e);
}
function Uc(i, t, e, s, n, o) {
  const r = ut({ ...i, x: 0, y: 0 }, t).find((p) => p.dir === "in" && p.name === e), a = Math.ceil((s.x + 3 * O) / O) * O;
  let c = s.y - r.y;
  const d = (p) => !o.some((h) => a < h.x + h.w + tt && h.x < a + n.w + tt && p < h.y + h.h + 2 * tt && h.y < p + n.h + 2 * tt);
  for (let p = 0; p < 50 && !d(c); p++) c += O;
  return { x: a, y: c };
}
const Fc = 250, Vc = 30;
class Wc {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (r) => t.deltaMode === 1 ? r * Vc : t.deltaMode === 2 ? r * 400 : r, s = e(t.deltaX), n = e(t.deltaY), o = t.timeStamp - this.last > Fc;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: n } : t.shiftKey ? { kind: "pan", dx: -(s || n), dy: 0 } : (o && (this.mouse = Kc(t)), this.mouse ? { kind: "zoom", dy: n } : { kind: "pan", dx: -s, dy: -n });
  }
}
function Kc(i) {
  if (i.deltaMode !== 0) return !0;
  if (i.deltaX !== 0) return !1;
  const t = i.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(i.deltaY) && Math.abs(i.deltaY) >= 50;
}
function qc(i) {
  const t = i.cpu_pct;
  return `${t >= 1 ? t.toFixed(1) : t >= 0.01 ? t.toFixed(3) : t > 0 ? "<0.01" : "0"} % CPU`;
}
function Gc(i) {
  return [
    "Rechenzeit dieses Plans (letzte Minute, Anteil eines CPU-Kerns)",
    `${i.runs_per_min} Auswertungen/min, ${i.ms_per_min} ms/min`,
    `Ø ${i.avg_ms} ms, max ${i.max_ms} ms je Auswertung`
  ].join(`
`);
}
const Ke = (i, t) => `${i}.${t}`;
function Is(i) {
  const t = Math.max(0, Math.ceil(i));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), s = Math.floor(t % 3600 / 60), n = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(s).padStart(2, "0")}:${n}` : `${s}:${n}`;
}
class nn {
  constructor() {
    this.values = /* @__PURE__ */ new Map(), this.blocks = /* @__PURE__ */ new Map(), this.forces = /* @__PURE__ */ new Map(), this.hands = /* @__PURE__ */ new Map(), this.timers = /* @__PURE__ */ new Map(), this.errors = /* @__PURE__ */ new Map(), this.skew = 0, this.frozenNow = null, this.status = "", this.error = null, this.deleted = !1, this.load = null, this.version = 0;
  }
  apply(t) {
    var e, s, n, o, r, a;
    t.deleted && (this.deleted = !0), typeof t.status == "string" && (this.status = t.status), t.error !== void 0 && (this.error = t.error ?? null), t.load !== void 0 && (this.load = t.load ?? null);
    for (const [c, d] of Object.entries(t.values ?? {})) this.values.set(c, d);
    for (const [c, d] of Object.entries(t.blocks ?? {})) this.blocks.set(c, d);
    for (const [c, d] of Object.entries(t.forces ?? {})) this.forces.set(c, d);
    for (const c of ((e = t.removed) == null ? void 0 : e.values) ?? []) this.values.delete(c);
    for (const c of ((s = t.removed) == null ? void 0 : s.blocks) ?? []) this.blocks.delete(c);
    for (const c of ((n = t.removed) == null ? void 0 : n.forces) ?? []) this.forces.delete(c);
    for (const [c, d] of Object.entries(t.hands ?? {})) this.hands.set(c, d);
    for (const c of ((o = t.removed) == null ? void 0 : o.hands) ?? []) this.hands.delete(c);
    for (const [c, d] of Object.entries(t.timers ?? {})) this.timers.set(c, d);
    for (const c of ((r = t.removed) == null ? void 0 : r.timers) ?? []) this.timers.delete(c);
    for (const [c, d] of Object.entries(t.errors ?? {})) this.errors.set(c, d);
    for (const c of ((a = t.removed) == null ? void 0 : a.errors) ?? []) this.errors.delete(c);
    typeof t.now == "number" && (this.skew = t.now * 1e3 - Date.now()), this.version++;
  }
  value(t, e) {
    return this.values.get(Ke(t, e));
  }
  forced(t, e) {
    return this.forces.has(Ke(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(Ke(t, e)) && !this.forced(t, e);
  }
  /** Running timer of a block: seconds left (>= 0) and PT, or undefined. */
  timer(t, e = Date.now()) {
    const s = this.timers.get(t);
    if (!s) return;
    const n = this.frozenNow ?? (e + this.skew) / 1e3;
    return { left: Math.max(0, s.due - n), pt: s.pt };
  }
  blockStatus(t) {
    const e = this.blocks.get(t);
    return e === "ok" || e === "invalid" || e === "error" ? e : void 0;
  }
}
function Ue(i, t) {
  if (i == null) return "?";
  if (typeof i == "boolean") return i ? "1" : "0";
  if (typeof i == "number") {
    if (!Number.isFinite(i) || t === "INT" || Number.isInteger(i)) return String(i);
    const e = Math.abs(i), s = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(i.toFixed(s)));
  }
  return Yr(typeof i == "string" ? `"${i}"` : JSON.stringify(i), Xc);
}
const Xc = 24;
function Yr(i, t) {
  return i.length > t ? `${i.slice(0, t - 1)}…` : i;
}
function Cs(i) {
  return i === !0 ? "on" : i === !1 ? "off" : "";
}
function mo(i, t) {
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
  const s = Number(e.replace(",", "."));
  return Number.isFinite(s) ? t === "INT" ? Math.round(s) : s : null;
}
function Jc(i, t) {
  const e = typeof i == "boolean" ? Number(i) : typeof i == "number" ? i : Number(i);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function Zc(i, t, e = []) {
  const s = `${t}/`, n = new nn(), o = (a, c) => {
    for (const [d, p] of a) d.startsWith(s) && c.set(d.slice(s.length), p);
  };
  o(i.values, n.values), o(i.blocks, n.blocks), o(i.forces, n.forces), o(i.hands, n.hands), o(i.timers, n.timers), o(i.errors, n.errors);
  const r = ["error", "invalid", "ok"];
  for (const a of e) {
    for (const p of a.outputs)
      for (const h of [n.values, n.forces, n.hands]) {
        const u = h.get(Ke(`${a.id}/${p}`, "OUT"));
        u !== void 0 && !h.has(Ke(a.id, p)) && h.set(Ke(a.id, p), u);
      }
    let c;
    for (const [p, h] of n.blocks)
      !p.startsWith(`${a.id}/`) || !r.includes(h) || (!c || r.indexOf(h) < r.indexOf(c)) && (c = h);
    c && !n.blocks.has(a.id) && n.blocks.set(a.id, c);
    const d = [...n.errors].find(([p]) => p.startsWith(`${a.id}/`));
    d && !n.errors.has(a.id) && n.errors.set(a.id, d[1]);
  }
  return n.skew = i.skew, n.frozenNow = i.frozenNow, n.status = i.status, n.error = i.error, n.load = i.load, n.version = i.version, n;
}
const Yc = {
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
function st(i, t = 18) {
  return B`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${Yc[i] ?? ""}></path></svg>`;
}
const yo = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], Qr = [5, 20, 60, 180], Qc = 20;
function td(i) {
  const t = Number(i);
  return Qr.includes(t) ? t : Qc;
}
function ed(i, t) {
  let e = 0, s = i.length - 1, n = -1;
  for (; e <= s; ) {
    const o = e + s >> 1;
    i[o][0] <= t ? (n = o, e = o + 1) : s = o - 1;
  }
  return n;
}
function sd(i, t) {
  if (!i) return;
  const e = ed(i, t);
  return e < 0 ? void 0 : i[e][1];
}
function go(i, t) {
  const e = new nn();
  for (const [s, n] of Object.entries(i.series)) {
    const o = sd(n, t);
    o !== void 0 && e.values.set(s, o);
  }
  for (const [s, n] of Object.entries(i.status)) e.blocks.set(s, n);
  return e.status = i.error && i.error_t !== null && t >= i.error_t ? "error" : "running", e.error = e.status === "error" ? i.error : null, e.version = Math.round(t), e;
}
function ta(i) {
  return !!(i != null && i.length) && i.every(([, t]) => t === null || typeof t == "number" || typeof t == "boolean");
}
function nd(i) {
  return !!(i != null && i.some(([, t]) => typeof t == "boolean")) && i.every(([, t]) => t === null || typeof t == "boolean");
}
const ni = /^(IN_|REF_IN|FORECAST)/, id = /^(OUT_|NET_)/, od = 6;
function rd(i, t) {
  const e = [];
  for (const s of i.blocks)
    if (ni.test(s.type))
      for (const n of Object.keys(t.series)) n.startsWith(`${s.id}.`) && e.push(n);
  for (const s of i.blocks) id.test(s.type) && e.push(`${s.id}.IN`);
  return e.filter((s) => ta(t.series[s])).slice(0, od);
}
function ad(i, t, e, s) {
  if (s === "in") {
    const n = i.wires.find((o) => o.to[0] === t && o.to[1] === e);
    if (n) return `${n.from[0]}.${n.from[1]}`;
  }
  return `${t}.${e}`;
}
function ld(i, t) {
  return i.includes(t) ? i.filter((e) => e !== t) : [...i, t];
}
function cd(i, t) {
  const e = /* @__PURE__ */ new Set([i.t0, i.t1]);
  for (const o of t) for (const [r] of i.series[o] ?? []) r >= i.t0 && r <= i.t1 && e.add(r);
  const s = [...e].sort((o, r) => o - r), n = t.map((o) => {
    const r = i.series[o] ?? [], a = [];
    let c = -1;
    for (const d of s) {
      for (; c + 1 < r.length && r[c + 1][0] <= d; ) c++;
      const p = c < 0 ? null : r[c][1];
      a.push(typeof p == "boolean" ? Number(p) : typeof p == "number" && Number.isFinite(p) ? p : null);
    }
    return a;
  });
  return { x: s, ys: n, bool: t.map((o) => nd(i.series[o])) };
}
function dd(i, t, e) {
  const s = (r) => new Date(r * 1e3), n = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return t > 2 * 86400 ? i.map((r) => o.format(s(r))) : i.map((r, a) => {
    const c = s(r), d = c.getHours() === 0 && c.getMinutes() === 0;
    return a === 0 || d ? `${n.format(c)}
${o.format(c)}` : n.format(c);
  });
}
function hd(i, t) {
  var e, s;
  return ((e = i.write_counts) == null ? void 0 : e[t]) ?? ((s = i.writes[t]) == null ? void 0 : s.length) ?? 0;
}
const pd = [1, 10, 60, 600], ud = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function zn(i) {
  return !!i && ni.test(i);
}
function fd(i, t, e, s) {
  return zn(i) && e === "OUT" && s !== null ? { action: "set_input", block_id: t, value: s } : s === null ? { action: "release", block_id: t, port: e } : { action: "force", block_id: t, port: e, value: s };
}
class md {
  constructor() {
    this.live = new nn(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null;
  }
  apply(t) {
    t.session && (this.session = t.session), t.missing && (this.missing = t.missing), t.assumed && (this.assumed = t.assumed), t.ended && (this.ended = t.ended), t.sim && this.setInfo(t.sim), this.live.apply(t);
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
    return this.info ? `+${Ds(this.info.now - this.info.t0)}` : "";
  }
  /** Total values the outputs would have written. */
  writes() {
    var t;
    return Object.values(((t = this.info) == null ? void 0 : t.writes) ?? {}).reduce((e, s) => e + s, 0);
  }
}
function Ds(i) {
  const t = Math.max(0, Math.floor(i)), e = Math.floor(t / 86400), s = t % 86400;
  if (!e) return Is(s);
  const n = Math.floor(s / 3600), o = String(Math.floor(s % 3600 / 60)).padStart(2, "0"), r = String(s % 60).padStart(2, "0");
  return `${e} d ${n}:${o}:${r}`;
}
function yd(i) {
  const t = new Date(i * 1e3), e = (s) => String(s).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())} ${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}`;
}
var gd = Object.defineProperty, Ot = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && gd(t, e, n), n;
};
const Ln = "application/x-yaac-block", In = "application/x-yaac-snippet", di = class di extends kt {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.constEdit = null, this.timerTick = 0, this.onPointerDown = (t) => {
      var o, r, a, c;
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
          const d = { id: e.id, port: e.port, dir: e.dir };
          this.dispatchEvent(new CustomEvent("yaac-port-pick", { detail: d, bubbles: !0, composed: !0 }));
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
          const d = `b:${e.id}`, p = performance.now();
          if (((o = this.lastPortClick) == null ? void 0 : o.key) === d && p - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, $t(((r = this.editor.model.block(e.id)) == null ? void 0 : r.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: e.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(e.id);
            return;
          }
          if (this.lastPortClick = { key: d, t: p }, this.editor.viewSelect(e.id, t.shiftKey || t.ctrlKey || t.metaKey), this.sim && !this.readonly && zn((a = this.editor.model.block(e.id)) == null ? void 0 : a.type)) {
            this.pointerId = null, this.openForce(e.id, "OUT");
            return;
          }
        } else e.kind === "canvas" && t.button === 0 && this.editor.viewSelect(null);
        this.classList.add("panning"), this.editor.pointerDown({ kind: "canvas" }, this.local(t), { shift: !1, ctrl: !1, alt: !1, pan: !0 });
        return;
      }
      this.constEdit && this.commitConst();
      const s = e.kind === "port" && e.dir === "in" ? `p:${e.id}.${e.port}` : e.kind === "junction" || e.kind === "busgrip" ? `j:${e.net}` : e.kind === "lanegrip" ? `l:${e.key}` : e.kind === "sidegrip" ? `s:${e.side}:${e.key}` : e.kind === "block" ? `b:${e.id}` : e.kind === "wire" ? `w:${e.key}` : null;
      if (s && t.button === 0) {
        const d = s, p = performance.now();
        if (((c = this.lastPortClick) == null ? void 0 : c.key) === d && p - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, e.kind === "port" ? this.editor.toggleNegation(e.id, e.port) : e.kind === "junction" || e.kind === "busgrip" ? this.editor.resetBus(e.net) : e.kind === "lanegrip" ? this.editor.resetLane(e.key) : e.kind === "sidegrip" ? this.editor.resetSide(e.key, e.side) : e.kind === "block" ? this.requestEdit(e.id) : e.kind === "wire" && this.editor.deleteWire(e.key);
          return;
        }
        this.lastPortClick = { key: d, t: p };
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
    }, this.wheelRouter = new Wc(), this.onDragOver = (t) => {
      var e, s;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(Ln) || (s = t.dataTransfer) != null && s.types.includes(In)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var n, o;
      const e = (n = t.dataTransfer) == null ? void 0 : n.getData(In);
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
      const s = (o = t.dataTransfer) == null ? void 0 : o.getData(Ln);
      !s || !this.editor || this.live || (t.preventDefault(), this.editor.addBlock(s, this.local(t)), this.focus());
    }, this.onKeyDown = (t) => {
      var r, a;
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
          const c = n === "c" ? e.copySelection() : e.cutSelection();
          c && ((r = navigator.clipboard) == null || r.writeText(JSON.stringify(c)).catch(() => {
          })), this.memo = c ? JSON.stringify(c) : this.memo;
        } else if (s && n === "v") {
          const c = this.memo;
          (((a = navigator.clipboard) == null ? void 0 : a.readText()) ?? Promise.reject()).then((d) => e.paste(d) || (c ? e.paste(c) : !1)).catch(() => c && e.paste(c));
        } else if ((t.key === "ArrowLeft" || t.key === "ArrowRight") && !s && !e.selection.size && e.busHandle())
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * tt * (t.shiftKey ? 5 : 1));
        else if ((t.key === "ArrowUp" || t.key === "ArrowDown") && !s && !e.selection.size && e.laneHandle())
          e.shiftLane((t.key === "ArrowUp" ? -1 : 1) * tt * (t.shiftKey ? 5 : 1));
        else if (t.key.startsWith("Arrow") && !s) {
          const c = t.shiftKey ? 5 : 1, d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
          e.nudge(d[0] * c, d[1] * c);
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
    for (const r of t.composedPath()) {
      if (r instanceof SVGGElement && r.dataset.inputs && (n = Number(r.dataset.inputs)), r instanceof SVGGElement && r.dataset.const && (s = r.dataset.const), r instanceof SVGGElement && r.dataset.refjump && (o = !0), r instanceof SVGGElement && r.dataset.port && (e = { port: r.dataset.port, dir: r.dataset.dir }), r instanceof SVGGElement && r.dataset.wire) return { kind: "wire", key: r.dataset.wire };
      if (r instanceof SVGGElement && r.dataset.junction) return { kind: "junction", net: r.dataset.junction };
      if (r instanceof SVGGElement && r.dataset.busgrip) return { kind: "busgrip", net: r.dataset.busgrip };
      if (r instanceof SVGGElement && r.dataset.lanegrip) return { kind: "lanegrip", key: r.dataset.lanegrip };
      if (r instanceof SVGGElement && r.dataset.sidegrip)
        return { kind: "sidegrip", key: r.dataset.sidegrip, side: r.dataset.side === "a" ? "a" : "b" };
      if (r instanceof SVGGElement && r.dataset.frameresize) return { kind: "frameresize", id: r.dataset.frameresize };
      if (r instanceof SVGGElement && r.dataset.collapse) return { kind: "collapse", id: r.dataset.collapse };
      if (r instanceof SVGGElement && r.dataset.id)
        return s ? { kind: "const", id: r.dataset.id, port: s } : o ? { kind: "refjump", id: r.dataset.id } : n !== null ? { kind: "inputs", id: r.dataset.id, n } : e ? { kind: "port", id: r.dataset.id, ...e } : { kind: "block", id: r.dataset.id };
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
        const c = Math.max(10, Math.min(36, a.len - 8));
        return B`<g class="bus-grip" data-sidegrip=${a.key} data-side=${a.side} transform="translate(${a.x} ${a.y})">
        <title>${l("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-c / 2 - 4} width="18" height=${c + 8}></rect>
        <rect class="pill" x="-4.5" y=${-c / 2} width="9" height=${c} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return B`${r}<g class="bus-grip lane" data-lanegrip=${e.key} transform="translate(${e.x} ${e.y})">
      <title>${l("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-o / 2 - 4} y="-9" width=${o + 8} height="18"></rect>
      <rect class="pill" x=${-o / 2} y="-4.5" width=${o} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const s = t.busHandle();
    if (!s) return "";
    const n = Math.max(14, Math.min(36, s.len - 8));
    return B`<g class="bus-grip" data-busgrip=${s.net} transform="translate(${s.x} ${s.y})">
      <title>${l("Drag sideways to move the vertical segment (arrow keys ←/→, Shift = 5 grid steps; double-click = automatic)")}</title>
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
    const s = this.editor, n = kc(s.model, t, e);
    if (n) {
      if (n.type === "BOOL") {
        s.setConstant(t, e, !n.value) && this.requestTune(t);
        return;
      }
      if (n.type === "TEXT" || n.type === "DATA") return this.requestEdit(t);
      this.constEdit = { id: t, port: e, text: Zt(n.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), s = Ce(e);
    return e && s === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? s : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var p;
    const t = this.constEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), n = s && ut(s, G(e.model.catalog, s)).find((h) => h.dir === "in" && h.name === t.port);
    if (!t || !n) return "";
    const o = e.viewport.scale, r = e.viewport.toScreen({ x: n.x + ((p = s.neg) != null && p.includes(t.port) ? -11 : -7), y: n.y }), a = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), d = `left:${r.x - c}px;top:${r.y - a / 2}px;width:${c}px;height:${a}px;font-size:${Math.max(11, 10 * o)}px`;
    return b`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${d}
      title=${l("Constant {port}: empty = default, Enter applies, Esc cancels", { port: t.port })} .value=${t.text}
      @input=${(h) => this.constEdit = { ...t, text: h.target.value, error: !1 }}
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
    var e;
    const t = this.getBoundingClientRect();
    t.width < 50 || t.height < 50 || (e = this.editor) == null || e.fit(t.width, t.height);
  }
  openForce(t, e) {
    var a, c, d;
    const s = this.editor.model.block(t), n = s && ((a = G(this.editor.model.catalog, s)) == null ? void 0 : a.outputs[e]);
    if (!n) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${t}.${e}`)) ?? ((d = this.live) == null ? void 0 : d.value(t, e)), r = n === "BOOL" || o === null || o === void 0 ? "" : n === "TEXT" ? String(o) : n === "DATA" ? JSON.stringify(o) : Ue(o, n);
    this.forceEdit = { id: t, port: e, type: n, text: r, error: !1 }, n !== "BOOL" && this.updateComplete.then(() => {
      var p;
      return (p = this.renderRoot.querySelector(".force-pop input")) == null ? void 0 : p.select();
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
      const s = Object.entries(e.hand ?? {}).filter(([, r]) => r.on).map(([r]) => r);
      if (!s.length) return "";
      const { w: n } = gt(G(t.model.catalog, e), e.params), o = l("MANUAL");
      return B`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + n - 46} ${e.y - 16})">
        <title>${l("Manual mode: {ports}", { ports: s.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = mo(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const t = this.editor, e = t.quickAdd, s = e && t.model.block(e.id), n = s && G(t.model.catalog, s), o = n && ut(s, n).find((m) => m.dir === "out" && m.name === e.port), r = n == null ? void 0 : n.outputs[e.port];
    if (!e || !o || !r)
      return this.qaKey = "", "";
    const a = `${e.id}.${e.port}`;
    this.qaKey !== a && (this.qaKey = a, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var m;
      return (m = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : m.focus();
    }));
    const c = Hc([...t.model.catalog.values()], r, this.qaText), d = Math.min(this.qaIndex, c.length - 1), p = (m) => {
      var g;
      m && (t.addAfter(m.type), t.quickAdd ? (g = this.renderRoot.querySelector(".quick-add input")) == null || g.focus() : this.focus());
    }, h = () => {
      t.closeQuickAdd(), this.focus();
    }, u = t.viewport.toScreen(o), y = Math.max(4, Math.min(u.x + 12, this.clientWidth - 256)), v = Math.max(4, Math.min(u.y + 10, this.clientHeight - 270));
    return b`<div class="quick-add" style="left:${y}px;top:${v}px" @pointerdown=${(m) => m.stopPropagation()}>
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        placeholder=${l("Next block…")} .value=${this.qaText}
        @input=${(m) => {
      this.qaText = m.target.value, this.qaIndex = 0;
    }}
        @blur=${() => t.quickAdd && h()}
        @keydown=${(m) => {
      if (m.stopPropagation(), m.key === "Escape") h();
      else if (m.key === "Enter") p(c[d]);
      else if (m.key === "ArrowDown") this.qaIndex = Math.min(d + 1, c.length - 1);
      else if (m.key === "ArrowUp") this.qaIndex = Math.max(d - 1, 0);
      else return;
      m.preventDefault();
    }} />
      ${c.length ? c.map((m, g) => b`<div class="qa-item ${g === d ? "sel" : ""}" @pointerdown=${(f) => f.preventDefault()}
              @click=${() => p(m)} @pointerenter=${() => this.qaIndex = g}>
              <b style="background:${m.color}">${zr(m)}</b><span>${m.title}</span><small>${m.type}</small></div>`) : b`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: r, text: this.qaText.trim() }) : l("No block takes {type}", { type: r })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var u, y, v;
    const t = this.forceEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), n = s && ut(s, G(e.model.catalog, s)).find((m) => m.dir === "out" && m.name === t.port);
    if (!t || !n) return "";
    const o = e.viewport.toScreen(n), r = (u = this.live) == null ? void 0 : u.forced(t.id, t.port), a = (y = s.hand) == null ? void 0 : y[t.port], c = this.sim && t.port === "OUT" && zn(s.type), d = l(c ? "Set" : "Force"), p = `${t.id}.${t.port} = ${Ue((v = this.live) == null ? void 0 : v.value(t.id, t.port), t.type)}`, h = () => {
      const m = mo(t.text, t.type);
      m === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: m });
    };
    return b`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(m) => m.stopPropagation()}
      @keydown=${(m) => {
      m.stopPropagation(), m.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${p}</span>
      ${t.type === "BOOL" ? b`<button class="f" title=${l(c ? "Set the input to 1 (true)" : "Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${l(c ? "Set the input to 0 (false)" : "Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : b`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(m) => this.forceEdit = { ...t, text: m.target.value, error: !1 }}
              @keydown=${(m) => m.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${l(c ? "Set the input to this value" : "Force this value")} @click=${() => this.applyForceText()}>${d}</button>`}
      ${r ? b`<button title=${l("Remove force")} @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : b`<span class="sep"></span>`}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : t.type === "BOOL" ? b`<button class="h" title=${l("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${l("Manual 1")}</button>
            <button class="h" title=${l("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${l("Manual 0")}</button>` : b`<button class="h" title=${l("Manual mode with the entered value (saved)")} @click=${h}>${l("Manual")}</button>`}
      ${a != null && a.on && !this.sim ? b`<button title=${l("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${l("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, s = new Map(e.blocks.map((o) => [o.id, o])), n = new Map(e.wires.map((o) => [`${o.to[0]}.${o.to[1]}`, o.from]));
    return B`${e.shownBlocks.map((o) => {
      const r = G(e.model.catalog, o);
      if (!r) return "";
      const { w: a, h: c } = gt(r, o.params), d = t.blockStatus(o.id), h = Object.keys(r.outputs).some((m) => t.forced(o.id, m)) ? "forced" : d === "invalid" || d === "error" ? d : "", u = t.errors.get(o.id), y = u ? Yr(bt(u), 60) : "", v = h === "forced" ? l("Output forced") : h === "invalid" ? l("Invalid: input or output without a valid value") : h === "error" ? u ? bt(u) : l("Error in block") : "";
      return B`<g class="live">
        ${h ? B`<rect class="bstat ${h}" x=${o.x - 3} y=${o.y - 3} width=${a + 6} height=${c + 6} rx="10"><title>${v}</title></rect>` : ""}
        ${u ? B`<g class="block-err" transform="translate(${o.x} ${o.y - 34})"><title>${bt(u)}</title>
            <rect width=${y.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${y}</text></g>` : ""}
        ${ut(o, r).filter((m) => m.dir === "out").map((m) => {
        const g = r.outputs[m.name], f = t.value(o.id, m.name), x = t.forced(o.id, m.name), $ = t.hand(o.id, m.name), w = `${x ? "F " : $ ? "H " : ""}${Ue(f, g)}`, k = w.length * 5.8 + 8, P = `${g} ${g === "BOOL" ? Cs(f) : ""} ${f == null ? "invalid" : ""} ${x ? "forced" : $ ? "hand" : ""}`;
        return B`<g class="live-val ${P}" pointer-events="none">
            <rect x=${m.x + 6} y=${m.y - 17} width=${k} height="13" rx="4"></rect>
            <text x=${m.x + 10} y=${m.y - 7.5}>${w}</text></g>`;
      })}
        ${o.type === "SEL" || o.type === "SEL_DATA" ? this.renderSelLive(o, r, t, n) : ""}
        ${o.type === Es ? this.renderColorLive(o, r, t) : ""}
        ${ut(o, r).filter((m) => m.dir === "in").map((m) => {
        var X;
        const g = n.get(`${o.id}.${m.name}`);
        if (!g) return "";
        const f = r.inputs[m.name] ?? "REAL";
        let x = t.value(g[0], g[1]);
        f === "BOOL" && ((X = o.neg) != null && X.includes(m.name)) && typeof x == "boolean" && (x = !x);
        const $ = Ue(x, f), w = $.length * 5.8 + 8, k = s.get(g[0]), P = k && ut(k, G(e.model.catalog, k)).find((mt) => mt.dir === "out" && mt.name === g[1]);
        if (P && Math.abs(P.y - m.y) < 1 && m.x - P.x < w + 70) return "";
        const q = `in ${f} ${f === "BOOL" ? Cs(x) : ""} ${x == null ? "invalid" : ""}`;
        return B`<g class="live-val ${q}" pointer-events="none">
            <rect x=${m.x - 6 - w} y=${m.y - 17} width=${w} height="13" rx="4"></rect>
            <text x=${m.x - 2 - w} y=${m.y - 7.5}>${$}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, s = Date.now();
    return B`${e.shownBlocks.map((n) => {
      const o = t.timer(n.id, s), r = G(e.model.catalog, n);
      if (!o || !r) return "";
      const { w: a, h: c } = gt(r, n.params), d = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, p = Is(o.left), h = p.length * 5.8 + 20;
      return B`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: Is(o.left), pt: Is(o.pt) })}</title>
        <rect class="track" x=${n.x + 3} y=${n.y + c - 4} width=${a - 6} height="2.5" rx="1.25"></rect>
        <rect class="bar" x=${n.x + 3} y=${n.y + c - 4} width=${(a - 6) * d} height="2.5" rx="1.25"></rect>
        <g transform="translate(${n.x + a - h} ${n.y - 17})">
          <rect width=${h} height="13" rx="4"></rect>
          <circle cx="7" cy="6.5" r="3.6"></circle><path d="M7 4.6V6.5L8.3 7.6"></path>
          <text x="14" y="9.5">${p}</text>
        </g></g>`;
    })}`;
  }
  /** COLOR online (also backtest and simulation): swatch of the output channels RO/GO/BO over the edit-mode one. */
  renderColorLive(t, e, s) {
    const n = ei(Tc((o) => s.value(t.id, o)));
    return B`<g class="color-live" pointer-events="none">
      ${Gr(Kr(e), n, "", !n, t.x, t.y)}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, s, n) {
    const o = ut(t, e).filter((v) => v.dir === "in" && /^IN\d+$/.test(v.name));
    if (!o.length) return "";
    const r = n.get(`${t.id}.K`), a = r ? s.value(r[0], r[1]) : t.params.K ?? e.input_defaults.K ?? 0, c = Jc(a, o.length), d = o[c], p = Kn(e), h = t.x + p.x - se * p.scale / 2, u = t.y + p.y - Ve * p.scale / 2, y = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
    return B`<g class="sel-live" pointer-events="none">
      <text x=${d.x + 8} y=${d.y + 3.5}>${d.name}</text>
      <circle cx=${d.x} cy=${d.y} r="4"></circle>
      <g transform="translate(${h} ${u}) scale(${p.scale})">
        <path class="stub" d="M1 4H7" stroke-width=${1 / p.scale}></path>
        <path class="lever" style="d: path('M1 ${y}H7L16 8H23')" stroke-width=${1.8 / Math.sqrt(p.scale)}></path>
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
      var r, a, c;
      return !!((c = (a = e.catalog.get(((r = e.block(n)) == null ? void 0 : r.type) ?? "")) == null ? void 0 : a.stale) != null && c.includes(o));
    };
    return s(t.from[0], t.from[1]) || s(t.to[0], t.to[1]);
  }
  renderWires(t) {
    const e = this.editor, s = this.live, n = Ar(t.lines), o = t.lines.map((d, p) => ({ l: d, d: Bl(d.pts, n[p]), gap: zl(d.pts, n[p]) })).filter((d) => d.d), r = new Set(t.junctions.map((d) => `${d.x},${d.y}`)), a = (d) => e.selection.has(d.from[0]) || e.selection.has(d.to[0]), c = t.lines.map((d, p) => ({ l: d, i: p, flow: a(d.wire) }));
    return c.sort((d, p) => Number(d.flow) - Number(p.flow)), B`${gn(
      c,
      ({ l: d }) => d.key,
      ({ l: d, i: p, flow: h }) => {
        const u = Ji(d.pts, void 0, n[p], void 0, r), y = e.wireSelection.has(d.key), v = !!d.wire.delay, m = s && d.type === "BOOL" ? Cs(s.value(d.wire.from[0], d.wire.from[1])) : "", g = this.staleWire(d.wire) ? "stale" : "";
        return B`<g class="wire-g ${d.type ?? ""} ${y ? "selected" : ""} ${h ? "flow" : ""} ${v ? "delay" : ""} ${m} ${g}" data-wire=${d.key}
          @mouseenter=${() => this.hoverBridge(d.key, !0)} @mouseleave=${() => this.hoverBridge(d.key, !1)}>
          <title>${d.key.replace(">", " → ")}${v ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${u}></path><path class="wire" d=${u}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${o.map((d) => d.gap).join("")}></path>${o.map(({ l: d, d: p }) => {
      const h = s && d.type === "BOOL" ? Cs(s.value(d.wire.from[0], d.wire.from[1])) : "", u = e.wireSelection.has(d.key);
      return B`<g class="wire-g ${d.type ?? ""} ${u ? "selected" : ""} ${a(d.wire) ? "flow" : ""} ${d.wire.delay ? "delay" : ""} ${h}" data-bridge=${d.key}><path class="wire bridge" d=${p}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (d) => B`<g class="junction ${d.type ?? ""}" data-junction=${d.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: d.net })}</title>
        <circle class="hit" cx=${d.x} cy=${d.y} r="7"></circle><circle class="dot" cx=${d.x} cy=${d.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const s = t.b.x >= t.a.x ? $r(t.a, t.b) : [t.a, t.b];
    return B`
      <g class="targets">
        ${t.targets.map(
      (n) => B`<circle class="target ${n.ok ? "ok" : "bad"}" cx=${n.x} cy=${n.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${Ji(s)}></path>`;
  }
  render() {
    var y, v;
    const t = this.editor;
    if (!t) return b``;
    const e = t.viewport, s = t.dragOffset, n = t.marquee, o = tt * 2 * e.scale, r = t.selection.list().join(","), a = t.wireSelection.list().join(","), c = t.layout(), d = t.wirePreview, p = new Set(t.wires.map((m) => `${m.to[0]}.${m.to[1]}`)), h = lr(t.refs, t.model.plan), u = (m) => t.view.stand.has(m.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(Pt(G(t.model.catalog, m), m.params)).filter((g) => !p.has(`${m.id}.${g}`) && !this.fed.has(`${m.id}.${g}`)));
    return b`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(m) => m.preventDefault()}>
        <defs>
          <pattern id="grid" width=${o} height=${o} patternUnits="userSpaceOnUse"
                   x=${(e.x % o + o) % o} y=${(e.y % o + o) % o}>
            <circle class="grid-dot" cx="1" cy="1" r=${e.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="frames">
            ${Re([t.model, t.model.version, r, t.sheet, (y = t.frameResize) == null ? void 0 : y.w, (v = t.frameResize) == null ? void 0 : v.h], () => {
      const m = t.frameResize;
      return gn(
        t.shownBlocks.filter((g) => g.type === ot),
        (g) => g.id,
        (g) => Xr(g, t.selection.has(g.id), m && m.id === g.id ? m : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${Re([c, a, r, this.live, this.liveVersion], () => this.renderWires(c))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks">
            ${Re(
      [t.model, t.model.version, r, t.sheet, t.serverRefs],
      () => gn(
        t.shownBlocks.filter((m) => m.type !== ot),
        (m) => m.id,
        (m) => fo(m, t.entryOf(m), t.selection.has(m.id), u(m), h.get(m.id))
      )
    )}
          </g>
          ${Re([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${Re([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var m;
      return (m = this.live) != null && m.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${Re([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${s ? B`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.shownBlocks.filter((m) => s.ids.has(m.id)).map((m) => fo(m, t.entryOf(m), !0, u(m)))}
              </g>` : ""}
          ${d ? this.renderPreview(d, e.scale) : ""}
          ${n ? B`<rect class="marquee" x=${n.x} y=${n.y} width=${n.w} height=${n.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.blocks.length ? "" : b`<div class="empty"><div><b>${l("Empty plan")}</b>${l("Drag blocks here from the library")}</div></div>`}
      ${t.hint ? b`<div class="hint">${t.hint}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : this.renderQuickAdd()}
      <div class="zoom">
        <button title=${l("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${st("minus", 16)}</button>
        <span class="pct">${Math.round(e.scale * 100)} %</span>
        <button title=${l("Zoom in")} @click=${() => this.zoomStep(1.25)}>${st("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${l("Fit (F)")} @click=${() => this.fit()}>${st("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var s;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (s = this.editor) == null || s.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
di.styles = At`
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
let vt = di;
Ot([
  L({ attribute: !1 })
], vt.prototype, "editor");
Ot([
  L({ attribute: !1 })
], vt.prototype, "live");
Ot([
  L({ type: Number })
], vt.prototype, "liveVersion");
Ot([
  L({ type: Boolean })
], vt.prototype, "readonly");
Ot([
  L({ type: Boolean })
], vt.prototype, "pick");
Ot([
  L({ type: Boolean })
], vt.prototype, "sim");
Ot([
  L({ attribute: !1 })
], vt.prototype, "fed");
Ot([
  C()
], vt.prototype, "qaText");
Ot([
  C()
], vt.prototype, "qaIndex");
Ot([
  C()
], vt.prototype, "forceEdit");
Ot([
  C()
], vt.prototype, "constEdit");
Ot([
  C()
], vt.prototype, "timerTick");
customElements.define("yaac-canvas", vt);
var vd = Object.defineProperty, Os = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && vd(t, e, n), n;
};
const Dn = {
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
function bd(i, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const n of Object.keys(Dn)) s.set(n, []);
  for (const n of i) {
    const o = `${n.type} ${n.symbol} ${n.title} ${n.desc} ${l(Dn[n.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (s.has(n.category) || s.set(n.category, []), s.get(n.category).push(n));
  }
  return [...s].filter(([, n]) => n.length);
}
const xd = ["math_adv", "templates"];
function $d(i, t) {
  const e = t.trim().toLowerCase(), s = i.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), n = (o, r) => o.name.localeCompare(r.name);
  return { templates: s.filter((o) => o.builtin).sort(n), own: s.filter((o) => !o.builtin) };
}
function Sn(i, t, e) {
  return !e.trim() && t.has(i);
}
const hi = class hi extends kt {
  constructor() {
    super(...arguments), this.collapsed = new Set(xd), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0";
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
${l("{n} blocks – drag or click to insert", { n: t.blocks.length })}`}
        @click=${() => this.emit("yaac-snippet-insert", { id: t.id })}
        @dragstart=${(e) => {
      e.dataTransfer.setData(In, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
    }}>
        <span class="sym snipsym ${t.builtin ? "tpl" : ""}">${t.blocks.length}</span>
        <span class="text"><span class="name">${t.name}</span><span class="type">${t.desc || "Snippet"}</span></span>
        ${t.builtin ? "" : b`<span class="del" title=${l("Delete snippet")} @click=${(e) => {
      e.stopPropagation(), this.emit("yaac-snippet-delete", { id: t.id });
    }}>×</span>`}
      </div>`;
  }
  render() {
    if (this.closed)
      return b`<button class="fold-btn" title=${l("Show blocks")} @click=${() => this.toggleOpen()}>»</button>
        <span class="vlabel" @click=${() => this.toggleOpen()}>${l("Blocks")}</span>`;
    const t = bd(this.catalog, this.filter), { templates: e, own: s } = $d(this.snippets, this.filter), n = Sn("templates", this.collapsed, this.filter);
    return b`
      <div class="top"><label class="search">
        ${st("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${l("Search blocks")} .value=${this.filter}
               @input=${(o) => this.filter = o.target.value} />
      </label><button class="fold-btn" title=${l("Collapse blocks")} @click=${() => this.toggleOpen()}>«</button></div>
      <div class="list">
        ${e.length ? b`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${n ? "shut" : ""}">▾</span>${l("Templates")}<span>${e.length}</span>
            </h4>
            ${(n ? [] : e).map((o) => this.snippetItem(o))}` : ""}
        ${s.length ? b`<h4>Snippets<span>${s.length}</span></h4>
            ${s.map((o) => this.snippetItem(o))}` : ""}
        ${t.length || s.length || e.length ? "" : b`<div class="none">${l("Nothing found")}</div>`}
        ${t.map(
      ([o, r]) => b`
            <h4 class="fold" @click=${() => this.toggle(o)}>
              <span class="caret ${Sn(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(Dn[o] ?? o)}<span>${r.length}</span>
            </h4>
            ${(Sn(o, this.collapsed, this.filter) ? [] : r).map(
        (a) => b`
                <div class="item" draggable="true" title=${`${a.title} (${a.type})
${a.desc}${$t(a.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @dblclick=${() => $t(a.type) && this.emit("yaac-type-open", { id: a.type.slice(de.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(Ln, a.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${a.color}">${en(a.type) ? Ll(a.type) : zr(a)}</span>
                  <span class="text"><span class="name">${a.title || a.type}</span><span class="type">${a.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
hi.styles = At`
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
let le = hi;
Os([
  C()
], le.prototype, "collapsed");
Os([
  L({ attribute: !1 })
], le.prototype, "catalog");
Os([
  L({ attribute: !1 })
], le.prototype, "snippets");
Os([
  C()
], le.prototype, "filter");
Os([
  L({ type: Boolean, reflect: !0 })
], le.prototype, "closed");
customElements.define("yaac-library", le);
const wd = ["number", "input_number"], kd = [...wd, "climate", "light"], Sd = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], Md = /* @__PURE__ */ new Set([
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
]), Ed = [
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
], Ad = ["sensor", "number", "input_number", "counter"], Od = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function _d(i) {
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
function ea(i, t, e = "") {
  if (i.startsWith("weather.")) return !0;
  const s = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : Od).some((n) => _d(s[n]));
}
function Cd(i, t) {
  const e = String(t.entity_id ?? ""), s = i[e];
  if (!e) return null;
  if (s && !ea(e, s, String(t.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const n = t.hours_back, o = n === void 0 || n === "" ? 24 : Number(n), r = String(t.field || "temperature");
  return !e.startsWith("weather.") || !s || !(o > 0) || t.history_entity || r in (s.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: r });
}
function Td(i, t = "entity_id") {
  var o, r;
  if (!(t in i.params)) return null;
  if (((o = i.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (r = i.meta[t]) == null ? void 0 : r.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const s = Object.values(i.outputs), n = Object.values(i.inputs);
  return !n.length && s.length ? { dir: "in", type: s[0] } : n.length ? { dir: "out", type: n[0] } : null;
}
function Pd(i, t, e) {
  const s = i.split(".")[0];
  if (e.forecast) return ea(i, t);
  if (e.domains) return e.domains.includes(s);
  if (e.dir === "out" && e.type === "DATA") return !0;
  if (e.dir === "out") return (e.type === "BOOL" ? Sd : kd).includes(s);
  const n = t.state, o = n === "unavailable" || n === "unknown";
  return e.type === "BOOL" ? Ed.includes(s) || Md.has(n) : Ad.includes(s) && o || n.trim() !== "" && Number.isFinite(Number(n));
}
function Nd(i, t, e = "", s = !1, n = 100) {
  var a, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), r = [];
  for (const d of Object.keys(i).sort()) {
    const p = i[d];
    if (t && !s && !Pd(d, p, t)) continue;
    const h = String(((a = p.attributes) == null ? void 0 : a.friendly_name) ?? ""), u = `${d} ${h}`.toLowerCase();
    if (o.every((y) => u.includes(y)) && (r.push({ id: d, name: h, state: p.state, unit: String(((c = p.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), r.length >= n))
      break;
  }
  return r;
}
function Rd(i, t) {
  var e;
  return Object.keys(((e = i[t]) == null ? void 0 : e.attributes) ?? {}).filter((s) => s !== "friendly_name").sort();
}
const Qe = At`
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
  /* colour mixer (COLOR) */
  .mixer { display: flex; flex-direction: column; gap: 8px; }
  .mix-top { display: flex; align-items: center; gap: 8px; }
  .swatch-big { flex: 0 0 72px; height: 34px; border-radius: 8px; border: 1px solid var(--yaac-border); display: flex;
    align-items: center; justify-content: center; font: 600 11px var(--yaac-font, system-ui, sans-serif); }
  .swatch-big.unknown { border-style: dashed; color: var(--yaac-muted); background: var(--yaac-surface-2); }
  .mix-top input[type="color"] { flex: 0 0 44px; height: 34px; padding: 2px; border-radius: 8px; border: 1px solid var(--yaac-border);
    background: var(--yaac-surface-2); cursor: pointer; }
  .mix-top input[type="color"]:disabled { opacity: 0.45; cursor: default; }
  .mix-top .hex { flex: 1; font-family: ui-monospace, monospace; }
  .mix-rows { display: grid; grid-template-columns: 28px 1fr 64px auto; align-items: center; gap: 8px; }
  .mix-row { display: contents; }
  .mix-row > label { font-size: 13px; font-weight: 600; }
  .mix-row input[type="range"] { width: 100%; margin: 0; accent-color: var(--yaac-accent); }
  .mix-row input.ch-R { accent-color: #e53935; }
  .mix-row input.ch-G { accent-color: #43a047; }
  .mix-row input.ch-B { accent-color: #1e88e5; }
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
`, vo = "yaac-dialog-ghost";
var Bd = Object.defineProperty, ii = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && Bd(t, e, n), n;
};
class Gt extends kt {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(vo) === "1", this.drag = null, this.onHostDown = (t) => {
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
    return b`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${l("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(vo, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
ii([
  C()
], Gt.prototype, "dx");
ii([
  C()
], Gt.prototype, "dy");
ii([
  C()
], Gt.prototype, "ghost");
var zd = Object.defineProperty, ts = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && zd(t, e, n), n;
};
const pi = class pi extends kt {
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
    return Nd(this.states, this.entityRole, t, this.all, 100);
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
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "" : "missing"} .value=${this.value} placeholder=${l("e.g. sensor.temperature")}
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${e ? "" : b`<div class="warn">${l("Entity does not exist in Home Assistant")}</div>`}
      ${this.open ? b`<div class="list" @pointerdown=${(s) => s.preventDefault()}>
            ${t.length ? t.map(
      (s, n) => b`<div class="opt ${n === this.active ? "active" : ""}" @click=${() => this.choose(s.id)}>
                    <span class="id">${s.id}</span><span class="state">${s.state}${s.unit ? ` ${s.unit}` : ""}</span>
                    <span class="name">${s.name}</span></div>`
    ) : b`<div class="empty">${l("No matching entity")}</div>`}
            ${this.entityRole ? b`<div class="foot"><span>${t.length >= 100 ? l("First 100 matches") : l("{n} matches", { n: t.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(s) => this.all = s.target.checked} />
                    ${l("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
pi.styles = At`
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
let Vt = pi;
ts([
  L()
], Vt.prototype, "value");
ts([
  L({ attribute: !1 })
], Vt.prototype, "states");
ts([
  L({ attribute: !1 })
], Vt.prototype, "entityRole");
ts([
  C()
], Vt.prototype, "open");
ts([
  C()
], Vt.prototype, "all");
ts([
  C()
], Vt.prototype, "active");
customElements.define("yaac-entity-picker", Vt);
function Ld(i, t, e) {
  const s = [...new Set(i.map((a) => a.trim()).filter(Boolean))], n = t.trim().toLocaleLowerCase();
  if (!e || !n) return s;
  const o = [], r = [];
  for (const a of s) {
    const c = a.toLocaleLowerCase();
    c.startsWith(n) ? o.push(a) : c.includes(n) && r.push(a);
  }
  return [...o, ...r];
}
var Id = Object.defineProperty, es = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && Id(t, e, n), n;
};
const ui = class ui extends kt {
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
    return Ld(this.options, this.value, this.typed);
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
    return s < 0 ? t : b`${t.slice(0, s)}<b>${t.slice(s, s + e.length)}</b>${t.slice(s + e.length)}`;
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
        <button class="caret" type="button" tabindex="-1" title=${l("Show suggestions")}
          @pointerdown=${(e) => e.preventDefault()}
          @click=${() => {
      var e;
      this.open ? this.open = !1 : ((e = this.renderRoot.querySelector("input")) == null || e.focus(), this.show());
    }}>▼</button>
      </div>
      ${this.open ? b`<div class="list" role="listbox" @pointerdown=${(e) => e.preventDefault()}>
            ${t.length ? t.map(
      (e, s) => b`<div class="opt ${s === this.active ? "active" : ""} ${e === this.value.trim() ? "cur" : ""}" role="option"
                    @click=${() => this.choose(e)}>${this.label(e)}</div>`
    ) : b`<div class="empty">${this.options.length ? l("No match – the text is used as typed") : l("No suggestions")}</div>`}
          </div>` : ""}`;
  }
};
ui.styles = At`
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
let Wt = ui;
es([
  L()
], Wt.prototype, "value");
es([
  L({ attribute: !1 })
], Wt.prototype, "options");
es([
  L()
], Wt.prototype, "placeholder");
es([
  L()
], Wt.prototype, "inputClass");
es([
  C()
], Wt.prototype, "open");
es([
  C()
], Wt.prototype, "active");
customElements.define("yaac-combo", Wt);
function js(i, t) {
  if (i.x0 === i.x1) return null;
  let e = i.y0 + (t - i.x0) * (i.y1 - i.y0) / (i.x1 - i.x0);
  return i.clamp && (e = Math.min(Math.max(e, Math.min(i.y0, i.y1)), Math.max(i.y0, i.y1))), e;
}
function Dd(i, t) {
  let e = Math.min(i.x0, i.x1), s = Math.max(i.x0, i.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), s = Math.max(s, t));
  const n = s - e || Math.abs(e) || 1, o = e - n * 0.25, r = s + n * 0.25, a = [o, r, i.x0, i.x1].map((h) => js(i, h)).filter((h) => h !== null);
  let c = Math.min(...a, i.y0, i.y1), d = Math.max(...a, i.y0, i.y1);
  const p = d - c || Math.abs(c) || 1;
  return c -= p * 0.1, d += p * 0.1, { xmin: o, xmax: r, ymin: c, ymax: d };
}
function bo(i, t, e = 5) {
  const s = (t - i) / e;
  if (!(s > 0) || !Number.isFinite(s)) return [i];
  const n = 10 ** Math.floor(Math.log10(s)), o = [1, 2, 2.5, 5, 10].map((a) => a * n).find((a) => a >= s), r = [];
  for (let a = Math.ceil(i / o) * o; a <= t + o * 1e-9; a += o) r.push(Math.round(a / o) * o);
  return r;
}
var jd = Object.defineProperty, oi = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && jd(t, e, n), n;
};
const Bt = 460, jt = 230, Et = 44, Xt = 12, me = 10, ye = 26, fi = class fi extends kt {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return b`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = Dd(t, this.live), s = (u) => Et + (u - e.xmin) / (e.xmax - e.xmin) * (Bt - Et - Xt), n = (u) => me + (1 - (u - e.ymin) / (e.ymax - e.ymin)) * (jt - me - ye), r = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((u) => `${s(u)},${n(js(t, u))}`).join(" "), a = (u) => Ue(u, "REAL"), c = (u, y, v) => {
      const m = v.length * 6.2 + 10, g = Math.min(Math.max(u + 8, Et), Bt - Xt - m), f = Math.max(y - 22, me);
      return B`<g class="lbl"><rect x=${g} y=${f} width=${m} height="17" rx="5"></rect><text x=${g + 5} y=${f + 12.5}>${v}</text></g>`;
    }, d = this.hoverX, p = d === null ? null : js(t, d), h = this.live === void 0 ? null : js(t, this.live);
    return b`<svg viewBox="0 0 ${Bt} ${jt}"
      @pointermove=${(u) => {
      const y = u.currentTarget.getBoundingClientRect(), v = (u.clientX - y.left) / y.width * Bt;
      this.hoverX = v < Et || v > Bt - Xt ? null : e.xmin + (v - Et) / (Bt - Et - Xt) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${bo(e.xmin, e.xmax, 6).map((u) => B`<line class="grid" x1=${s(u)} x2=${s(u)} y1=${me} y2=${jt - ye}></line>
        <text class="tick" x=${s(u)} y=${jt - ye + 14} text-anchor="middle">${a(u)}</text>`)}
      ${bo(e.ymin, e.ymax, 5).map((u) => B`<line class="grid" x1=${Et} x2=${Bt - Xt} y1=${n(u)} y2=${n(u)}></line>
        <text class="tick" x=${Et - 5} y=${n(u) + 3.5} text-anchor="end">${a(u)}</text>`)}
      <line class="axis" x1=${Et} x2=${Bt - Xt} y1=${jt - ye} y2=${jt - ye}></line>
      <line class="axis" x1=${Et} x2=${Et} y1=${me} y2=${jt - ye}></line>
      <text class="tick" x=${Bt - Xt} y=${jt - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${me + 8}>OUT</text>
      <polyline class="curve" points=${r}></polyline>
      <circle class="pt" cx=${s(t.x0)} cy=${n(t.y0)} r="4"></circle>
      <circle class="pt" cx=${s(t.x1)} cy=${n(t.y1)} r="4"></circle>
      ${h !== null && this.live !== void 0 ? B`<circle class="live" cx=${s(this.live)} cy=${n(h)} r="5.5"><title>${l("current")}</title></circle>
            ${d === null ? c(s(this.live), n(h), `IN ${a(this.live)} → ${a(h)}`) : ""}` : ""}
      ${d !== null && p !== null ? B`<line class="cross" x1=${s(d)} x2=${s(d)} y1=${me} y2=${jt - ye}></line>
            <line class="cross" x1=${Et} x2=${Bt - Xt} y1=${n(p)} y2=${n(p)}></line>
            <circle class="hit" cx=${s(d)} cy=${n(p)} r="3.5"></circle>
            ${c(s(d), n(p), `${a(d)} → ${a(p)}`)}` : ""}
    </svg>`;
  }
};
fi.styles = At`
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
let Xe = fi;
oi([
  L({ attribute: !1 })
], Xe.prototype, "cfg");
oi([
  L({ attribute: !1 })
], Xe.prototype, "live");
oi([
  C()
], Xe.prototype, "hoverX");
customElements.define("yaac-scale-chart", Xe);
function Hd(i) {
  return i.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, s = ""] = t.split("=", 2), n = e.trim().split(/\s+/), o = n.pop() ?? "";
    return { days: n.join(" "), time: o, value: s.trim() };
  });
}
function Mn(i) {
  return i.filter((t) => t.time.trim()).map((t) => ({ ...t, key: Ud(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function Ud(i) {
  const [t, e = "0"] = i.split(":"), s = Number(t) * 60 + Number(e);
  return Number.isFinite(s) ? s : 9999;
}
function Zs(i) {
  return i === "BOOL" || i === "REAL" || i === "INT";
}
function Fd(i, t, e, s) {
  var m;
  const n = i.block(t), o = n && i.catalog.get(n.type);
  if (!n || !(o != null && o.code) || !e.params) return { patch: e, remove: [], add: [] };
  const r = Xn(o, e.params), a = (g, f) => f in s[g] ? s[g][f] : f, c = [], d = [];
  for (const g of i.plan.wires) {
    if (g.to[0] !== t && g.from[0] !== t) continue;
    const f = g.to[0] === t ? a("in", g.to[1]) : g.to[1], x = g.from[0] === t ? a("out", g.from[1]) : g.from[1], $ = g.from[0] === t ? x === null ? void 0 : r.outputs[x] : te(i, g.from[0], g.from[1], "out"), w = g.to[0] === t ? f === null ? void 0 : r.inputs[f] : te(i, g.to[0], g.to[1], "in");
    f === null || x === null || !$ || !w || !Yn($, w) ? c.push(g) : (f !== g.to[1] || x !== g.from[1]) && (c.push(g), d.push({ ...structuredClone(g), from: [g.from[0], x], to: [g.to[0], f] }));
  }
  const p = { ...e }, h = (e.neg ?? n.neg ?? []).flatMap((g) => {
    const f = a("in", g);
    return f !== null && r.inputs[f] === "BOOL" ? [f] : [];
  });
  (h.length || (m = n.neg) != null && m.length) && (p.neg = h);
  const u = (g, f) => {
    if (!g) return;
    const x = {};
    for (const [$, w] of Object.entries(g)) {
      const k = a("out", $), P = k === null ? void 0 : r.outputs[k], q = P && f(P, w);
      k !== null && q && (x[k] = q);
    }
    return x;
  }, y = u(e.expose ?? n.expose, (g, f) => Zs(g) ? f : null);
  y && (p.expose = y);
  const v = u(e.hand ?? n.hand, (g, f) => Zs(g) ? f : f.on ? { ...f, ha: !1 } : null);
  return v && (p.hand = v), { patch: p, remove: c, add: d };
}
var Vd = Object.defineProperty, on = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && Vd(t, e, n), n;
};
const mi = class mi extends kt {
  constructor() {
    super(...arguments), this.value = "", this.errors = [], this.loaded = !1, this.failed = !1, this.editor = null;
  }
  firstUpdated() {
    import("./yaac-code-mirror-BMfQqm_a.js").then(({ createCodeEditor: t }) => {
      if (!this.isConnected) return;
      const e = this.renderRoot.querySelector(".host");
      this.editor = t(e, this.value, (s) => this.emit(s)), this.editor.setErrors(this.errors), this.loaded = !0;
    }).catch(() => this.failed = !0);
  }
  updated(t) {
    var e, s;
    t.has("errors") && ((e = this.editor) == null || e.setErrors(this.errors)), t.has("value") && ((s = this.editor) == null || s.setValue(this.value));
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
    }}></textarea>` : b`<div class="host"></div>${this.loaded ? "" : b`<div class="loading">${l("Loading editor…")}</div>`}`;
  }
};
mi.styles = At`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let Ae = mi;
on([
  L()
], Ae.prototype, "value");
on([
  L({ attribute: !1 })
], Ae.prototype, "errors");
on([
  C()
], Ae.prototype, "loaded");
on([
  C()
], Ae.prototype, "failed");
customElements.define("yaac-code-editor", Ae);
var Wd = Object.defineProperty, dt = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && Wd(t, e, n), n;
};
const Le = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, En = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, An = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, yi = class yi extends Gt {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.liveInputs = {}, this.typeActions = !1, this.codePolicy = null, this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.hexDraft = null, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !this.multiline(t.composedPath()[0])) && (t.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = lo(this.entry, this.block.params);
    const t = this.block.params, e = {};
    for (const o of this.fields) {
      const r = Object.prototype.hasOwnProperty.call(t, o.key), a = r ? t[o.key] : o.default;
      o.kind === "bool" ? e[o.key] = !!a : o.kind === "json" ? e[o.key] = r ? Qi(a) : "" : o.kind === "optional" ? e[o.key] = a == null ? "" : o.type === "BOOL" ? String(!!a) : Zt(a) : o.kind === "number" ? e[o.key] = r ? Zt(a) : "" : e[o.key] = String(a ?? "");
    }
    this.raw = e;
    const s = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(t, o.key));
    this.fields.some((o) => o.kind === "json") && Hl().then(() => {
      const o = { ...this.raw };
      for (const r of s) o[r.key] === JSON.stringify(t[r.key]) && (o[r.key] = Qi(t[r.key]));
      this.raw = o;
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1;
    const n = this.entry.code;
    if (n) {
      this.code = String(t.code ?? this.entry.params.code ?? ""), this.portsBefore = Kl("ports" in t ? t : this.entry.params, n.reserved), this.ports = this.portsBefore;
      const o = Pr(n, t.limits);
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
    const t = Xn(this.entry, { ports: ds(this.ports) });
    return lo(t, {}).filter((e) => e.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((t) => t.from !== void 0 && this.wired.has(t.from)).map((t) => t.name)) : this.wired;
  }
  rawConst(t, e) {
    return t.type === "BOOL" ? !!e : e == null ? "" : t.type === "DATA" ? JSON.stringify(e) : t.type === "TEXT" ? String(e) : Zt(e);
  }
  parsed() {
    return this.currentFields().map((t) => ({ f: t, r: co(t, this.rawOf(t)) }));
  }
  apply(t = !1) {
    var p, h;
    const e = this.parsed();
    if (e.some(({ r: u }) => !u.ok) || this.idProblem() || this.codeProblems()) return;
    const s = this.entry.code, n = s ? this.limitValues() : {};
    if (s && !t && ec(s, this.block.params.limits, n)) {
      this.confirmLimits = !0;
      return;
    }
    const o = we in this.block.params ? { [we]: this.block.params[we] } : {};
    s && (o.code = this.code, o.ports = ds(this.ports), o.limits = De(s, n));
    const r = this.wiredNow();
    for (const { f: u, r: y } of e)
      u.input && r.has(u.key) ? u.key in this.block.params && (o[u.key] = this.block.params[u.key]) : y.ok && y.value !== void 0 && (o[u.key] = y.value);
    const a = {};
    for (const [u, y] of Object.entries(this.expose)) {
      const v = {};
      (p = y.name) != null && p.trim() && (v.name = y.name.trim()), (h = y.unit) != null && h.trim() && (v.unit = y.unit.trim()), a[u] = v;
    }
    const c = {};
    for (const [u, y] of Object.entries(this.hand)) (y.on || y.ha) && (c[u] = { on: y.on, value: y.value, ha: !!y.ha });
    const d = { id: this.blockId.trim(), params: o, comment: this.comment.trim(), expose: a, hand: c };
    this.entry.retain && (d.retain = this.retain), s && (d.portMap = Yl(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: d }));
  }
  idProblem() {
    const t = this.blockId.trim();
    return t === this.block.id || !this.idError ? null : this.idError(t);
  }
  renderId() {
    if (!this.idError) return b`${this.block.id}`;
    const t = this.idProblem();
    return b`<input type="text" class="id ${t ? "bad" : ""}" .value=${this.blockId} size=${Math.max(4, this.blockId.length)}
      spellcheck="false" title=${t ?? l("Block id (click to rename)")} aria-label=${l("Block id (click to rename)")}
      @pointerdown=${(e) => e.stopPropagation()} @input=${(e) => this.blockId = e.target.value} />`;
  }
  close() {
    this.dispatchEvent(new CustomEvent("close"));
  }
  set(t, e) {
    this.raw = { ...this.raw, [t]: e };
  }
  renderInput(t, e) {
    var c;
    const s = this.rawOf(t), n = t.input && this.wiredNow().has(t.key), o = (d) => this.set(t.key, d.target.value), r = (d) => this.set(t.key, d.detail.value);
    if (t.kind === "entity")
      return b`<yaac-entity-picker .value=${String(s)} .states=${this.states} .entityRole=${Td(this.entry, t.key)}
        @change=${(d) => this.set(t.key, d.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return b`<label class="check"><input type="checkbox" .checked=${!!s} ?disabled=${n}
        @change=${(d) => this.set(t.key, d.target.checked)} />${l(s ? "1 (on)" : "0 (off)")}</label>`;
    if (t.kind === "choice")
      return b`<select .value=${String(s)} @change=${o}>
        ${t.meta.options.map((d) => b`<option value=${d} ?selected=${d === String(s)}>${d}</option>`)}</select>`;
    if (t.kind === "optional" && t.type === "BOOL")
      return b`<select .value=${String(s)} @change=${o}>
        <option value="" ?selected=${s === ""}>${l("empty: hold last value")}</option>
        <option value="false" ?selected=${s === "false"}>${l("0 (off)")}</option>
        <option value="true" ?selected=${s === "true"}>${l("1 (on)")}</option></select>`;
    if (this.entry.category === "ref" && t.key === "name")
      return b`<yaac-combo placeholder=${l("e.g. setpoint_living")} .value=${String(s)} .options=${this.refNames} @change=${r}></yaac-combo>`;
    if (t.kind === "text" && ((c = t.meta.suggest) != null && c.length))
      return b`<yaac-combo .value=${String(s)} .options=${t.meta.suggest} @change=${r}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const d = Hd(String(s)), p = (u, y, v) => this.set(t.key, Mn(d.map((m, g) => g === u ? { ...m, [y]: v } : m))), h = (u, y, v, m) => b`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${m}" placeholder=${v} .value=${d[u][y]} @change=${(g) => p(u, y, g.target.value)} />`;
      return b`<div class="program">
        ${d.map(
        (u, y) => b`<div class="prow">
            ${h(y, "days", l("daily"), "7em")} ${h(y, "time", "06:00", "4.5em")} = ${h(y, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(t.key, Mn(d.filter((v, m) => m !== y)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, Mn([...d, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${e ? b`<input type="text" class="bad" .value=${String(s)} @input=${o} />` : R}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const d = String(this.raw.entity_id ?? "");
      return b`<yaac-combo .value=${String(s)} placeholder=${l("empty = state")} .options=${Rd(this.states, d)} @change=${r}></yaac-combo>`;
    }
    const a = t.kind === "optional" ? l("empty: hold last value") : t.kind === "number" || t.kind === "json" ? l("Default {value}", { value: Zt(t.default) }) : "";
    return t.kind === "json" ? b`<textarea rows=${Math.min(10, Math.max(2, String(s).split(`
`).length + 1))} spellcheck="false" class=${e ? "bad" : ""} .value=${String(s)} placeholder=${n ? l("wired") : a}
        ?disabled=${n} @input=${o}></textarea>` : b`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(s)} placeholder=${n ? l("wired") : a} ?disabled=${n} @input=${o} />`;
  }
  renderField(t, e) {
    const s = t.meta.unit ? b` <span class="unit">[${t.meta.unit}]</span>` : R;
    return b`<div class="row">
      <label title=${t.key}>${xt(this.entry, t.key)}${s}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? b`<div class="err">${e}</div>` : R}
        ${t.desc || t.type === "DATA" || t.type === "TEXT" ? b`<div class="help">${t.desc || (t.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${t.input && this.wiredNow().has(t.key) ? ` · ${l("wired")}` : ""}</div>` : R}
      </div>
    </div>`;
  }
  setExpose(t, e) {
    const s = { ...this.expose };
    e ? s[t] = e : delete s[t], this.expose = s;
  }
  /** Outputs published as HA sensors: checkbox, optional name and unit (unit only for numbers). */
  renderExpose() {
    const t = Object.entries(this.entry.outputs).filter(([, s]) => Zs(s));
    if (!t.length || this.entry.type.startsWith("OUT_")) return R;
    const e = (s, n, o) => {
      var r;
      return b`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((r = this.expose[s]) == null ? void 0 : r[n]) ?? ""} placeholder=${o}
      @input=${(a) => this.setExpose(s, { ...this.expose[s], [n]: a.target.value })} />`;
    };
    return b`<h3>${l("Expose as HA sensor")}</h3>
      ${t.map(([s, n]) => {
      const o = s in this.expose;
      return b`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(r) => this.setExpose(s, r.target.checked ? {} : null)} />${xt(this.entry, s)}</label>
          <div>
            ${o ? b`${e(s, "name", l("Name (empty = plan, block, output)"))}
                  ${n === "BOOL" ? R : e(s, "unit", l("Unit, e.g. °C"))}
                  <div class="help">${n === "BOOL" ? "binary_sensor" : "sensor"}, ${l("entity ID follows the name")}</div>` : b`<div class="help">${n}</div>`}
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
    return this.entry.retain ? b`<h3>${l("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(t) => this.retain = t.target.checked} />${l("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? l("Continues where it stopped (time while HA is off does not count)") : l("Starts from scratch after a restart")}</div>` : R;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs).filter(([, e]) => Zs(e));
    return t.length ? b`<h3>${l("Manual mode")}</h3>
      ${t.map(([e, s]) => {
      const n = this.hand[e], o = s === "BOOL" ? b`<label class="check"><input type="checkbox" .checked=${!!(n != null && n.value)}
                @change=${(r) => this.setHand(e, { value: r.target.checked })} />${l("Manual value 1")}</label>` : b`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(n == null ? void 0 : n.value) === null || (n == null ? void 0 : n.value) === void 0 ? "" : String(n.value)} placeholder=${l("Manual value")}
                @input=${(r) => {
        const a = parseFloat(r.target.value);
        this.setHand(e, { value: Number.isFinite(a) ? a : 0 });
      }} />`;
      return b`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(n != null && n.on)}
            @change=${(r) => this.setHand(e, { on: r.target.checked })} />${xt(this.entry, e)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(n != null && n.ha)}
              @change=${(r) => this.setHand(e, { ha: r.target.checked })} />${l("Controllable in HA")}</label>
            <div class="help">${n != null && n.on ? l("Output is at the manual value") : l("Automatic")}${n != null && n.ha ? ` · ${l("switch “… Manual” + {kind} “… Manual value”", { kind: s === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : R;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const s = this.liveInputs[e];
      if (this.wired.has(e) && typeof s == "number") return s;
      const n = this.fields.find((a) => a.key === e), o = n ? co(n, this.raw[e]) : null, r = o != null && o.ok && typeof o.value == "number" ? o.value : Number((n == null ? void 0 : n.default) ?? 0);
      return Number.isFinite(r) ? r : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return b`<h3>${l("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">${l("Hover over the chart: IN → OUT.")} ${typeof t == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /** COLOR: picker, hex code and a slider plus number field per channel; all write the raw channel constants. */
  renderMixer(t) {
    const e = this.wiredNow(), s = this.entry.input_defaults, n = Nc(this.raw, e, this.liveInputs, s), o = ei(n), r = Vr(n.map((u) => u ?? 0)), a = Me.every((u) => e.has(u)), c = this.hexDraft ?? o ?? "", d = this.hexDraft !== null && !ti(this.hexDraft), p = (u, y = null) => {
      this.hexDraft = y, u && (this.raw = u);
    }, h = (u, y) => {
      const v = e.has(u), m = n[y], g = v ? void 0 : t.get(u);
      return b`<div class="mix-row">
        <label for="mix-${u}" title=${u}>${xt(this.entry, u)}</label>
        <input id="mix-${u}" type="range" min="0" max="255" step="1" class="ch-${u}" .value=${String(m ?? 0)} ?disabled=${v}
          aria-label=${xt(this.entry, u)} @input=${(f) => p(si(this.raw, e, u, Number(f.target.value)))} />
        <input type="text" inputmode="numeric" class="num ${g ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${xt(this.entry, u)} ?disabled=${v}
          .value=${v ? m === null ? "" : String(m) : String(this.raw[u] ?? "")}
          placeholder=${v ? "–" : Zt(s[u])} title=${v ? l("wired") : l("Default {value}", { value: Zt(s[u]) })}
          @input=${(f) => p(Rc(this.raw, e, u, f.target.value))} />
        <span class="help">${v ? m === null ? l("wired") : `${l("wired")} · ${l("live")}` : R}</span>
        ${g ? b`<div class="err">${g}</div>` : R}
      </div>`;
    };
    return b`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${o ? "" : "unknown"}" style=${o ? `background:${o};color:${Wr(o)}` : ""}>${o ?? "?"}</div>
          <input type="color" .value=${r} ?disabled=${a} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(u) => p(uo(this.raw, e, u.target.value))} />
          <input type="text" class="hex ${d ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${c} ?disabled=${a}
            @input=${(u) => {
      const y = u.target.value;
      p(uo(this.raw, e, y), y);
    }}
            @change=${() => {
      d || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${Me.map(h)}</div>
        <div class="help">${a ? l("All channels are wired: the color comes from the inputs.") : e.size ? l("Only the unwired channels are set here; wired channels follow their wire.") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? Cd(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), s = new Map(e.map(({ f: d, r: p }) => [d.key, p.ok ? void 0 : p.error])), n = this.fields.filter((d) => !d.input), o = this.fields.filter((d) => d.input), r = this.idProblem(), a = this.wiredNow(), c = !!r || this.codeProblems() || e.some(({ f: d, r: p }) => !p.ok && !(d.input && a.has(d.key)));
    return b`
      <div class="card ${t.code ? "wide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(d) => d.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${t.desc ? b`<p class="desc">${t.desc}</p>` : R}
          ${r ? b`<p class="err">${r}</p>` : R}
          ${this.blockId.trim() !== this.block.id && !r && Object.keys(this.block.expose ?? {}).length ? b`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : R}
          ${this.warning() ? b`<p class="warn">${this.warning()}</p>` : R}
          ${t.code ? this.renderCode() : R}
          ${n.length ? b`<h3>${l("Parameters")}</h3>${n.map((d) => this.renderField(d, s.get(d.key)))}` : R}
          ${t.type === Es ? this.renderMixer(s) : R}
          ${o.length && t.type !== Es ? b`<h3>${l("Constants at inputs")}</h3>${o.map((d) => this.renderField(d, s.get(d.key)))}` : R}
          ${t.type === "SCALE" ? this.renderScale() : R}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${t.type === "NOTE" ? l("Text") : t.type === "FRAME" ? l("Title") : l("Comment")}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2}
            placeholder=${t.type === "NOTE" ? l("Text of the note") : t.type === "FRAME" ? l("e.g. Outdoor temperature") : l("Shown below the block")} .value=${this.comment}
            @input=${(d) => this.comment = d.target.value}></textarea>
        </div>
        <footer>
          ${this.typeActions && t.type === "FRAME" ? b`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : R}
          ${this.typeActions && $t(t.type) ? b`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : R}
          <button @click=${() => this.close()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${c} @click=${() => this.apply()}>${l("Apply")}</button>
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
    return so(t, e).size || $n(this.ports, t.reserved).size || this.ports.in.length > e.ports || this.ports.out.length > e.ports ? !0 : no(this.code) > e.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(t) {
    this.ports = t, this.code = Br(this.code, ds(t));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(t, e) {
    const s = Gl(this.ports, t, e);
    s !== this.ports && (this.ports = s, this.code = ac(this.code, ds(s), t, s[t][s[t].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(t, e) {
    var o;
    const s = this.nameBefore;
    this.nameBefore = null;
    const n = (o = this.ports[t][e]) == null ? void 0 : o.name;
    !s || !n || s === n || $n(this.ports, this.entry.code.reserved).has(`${t}:${e}`) || (this.code = ic(this.code, s, n));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(t, e, s) {
    const n = this.ports[t][e];
    if (t === "in" && n.name in this.raw && (s.name !== void 0 && s.name !== n.name || s.type && s.type !== n.type)) {
      const o = { ...this.raw };
      (!s.type || s.type === n.type) && (o[s.name] = o[n.name]), delete o[n.name], this.raw = o;
    }
    this.setPorts(Jl(this.ports, t, e, s));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(t) {
    return this.raw[t.key] ?? (t.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const t = { code: this.code, ports: ds(this.ports), limits: De(this.entry.code, this.limitValues()) };
        this.checkErrors = (await this.codeCheck(t)).errors;
      } catch (t) {
        this.checkErrors = [String(t.message ?? t)];
      } finally {
        this.checking = !1;
      }
    }
  }
  renderPortRow(t, e, s, n) {
    var p;
    const o = this.entry.code, r = this.ports[t], a = (h) => this.changePort(t, s, h), c = t === "in" && e.invalid === "default", d = (h) => {
      const u = Ql(e.type, h);
      a({ default: u.ok ? u.value : h });
    };
    return b`<div class="prow port-row">
      <input type="text" class="pname ${n === "name" || n === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${e.name} @input=${(h) => a({ name: h.target.value.trim() })}
        @focus=${() => this.nameBefore = e.name} @change=${() => this.finishRename(t, s)} />
      <select aria-label=${l("Type")} .value=${e.type} @change=${(h) => a({ type: h.target.value })}>
        ${o.types.map((h) => b`<option value=${h} ?selected=${h === e.type}>${h}</option>`)}
      </select>
      ${t === "in" ? b`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${e.invalid ?? "skip"}
            @change=${(h) => a({ invalid: h.target.value })}>
            ${o.invalid.map((h) => {
      var u;
      return b`<option value=${h} ?selected=${h === (e.invalid ?? "skip")}>${((u = En[h]) == null ? void 0 : u.call(En)) ?? h}</option>`;
    })}
          </select>` : R}
      ${c ? b`<input type="text" class="pdef ${n === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${tc(e.type, e.default)}
            @change=${(h) => d(h.target.value)} />` : R}
      <button type="button" title=${l("Move up")} ?disabled=${s === 0} @click=${() => this.setPorts(eo(this.ports, t, s, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${s === r.length - 1} @click=${() => this.setPorts(eo(this.ports, t, s, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts(Xl(this.ports, t, s))}>✕</button>
      ${n ? b`<div class="err">${((p = An[n]) == null ? void 0 : p.call(An)) ?? n}</div>` : R}
    </div>`;
  }
  renderPorts(t) {
    const e = this.entry.code, s = this.limitValues().ports || e.limits.ports, n = $n(this.ports, e.reserved), o = this.ports[t];
    return b`<h3>${l(t === "in" ? "Inputs" : "Outputs")}</h3>
      ${o.map((r, a) => this.renderPortRow(t, r, a, n.get(`${t}:${a}`)))}
      ${o.length > s ? b`<div class="err">${l("At most {n}", { n: s })}</div>` : R}
      <button type="button" class="port-add" ?disabled=${o.length >= s} @click=${() => this.addPortTo(t, s)}>
        + ${l(t === "in" ? "Input" : "Output")}</button>`;
  }
  renderLimits() {
    const t = this.entry.code, e = this.limitValues(), s = so(t, e), n = Object.keys(De(t, e)).length;
    return b`<details class="limits" ?open=${n > 0 || s.size > 0}>
      <summary>${l("Limits")}${n ? ` (${l("{n} changed", { n })})` : ""}</summary>
      ${Object.keys(t.limits).map((o) => {
      var a;
      const r = s.get(o);
      return b`<div class="row">
          <label>${((a = Le[o]) == null ? void 0 : a.call(Le)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${r ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${r ? b`<div class="err">${r === "below" ? l("Must not be below the time per run") : l("{min} to {max}", { min: t.min[o], max: t.max[o] })}</div>` : R}
            <div class="help">${l("Default {value}", { value: t.limits[o] })} · ${l("max. {n}", { n: t.max[o] })}</div>
          </div>
        </div>`;
    })}
      <button type="button" @click=${() => this.limits = Object.fromEntries(Object.entries(t.limits).map(([o, r]) => [o, String(r)]))}>${l("Reset to defaults")}</button>
    </details>`;
  }
  renderCode() {
    const t = this.entry.code, e = this.codePolicy, s = this.limitValues(), n = no(this.code), o = sc(this.checkErrors ?? []), r = () => this.renderRoot.querySelector("yaac-code-editor");
    return b`
      ${e && !e.code ? b`<p class="warn">${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : R}
      ${e != null && e.imports ? b`<p class="warn">${l("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : R}
      <h3>${l("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((a) => a.line > 0)}
        @change=${(a) => {
      this.code = a.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${n > (s.chars || t.limits.chars) ? "err" : "help"}>${l("{n} of {max} characters", { n, max: s.chars || t.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? b`<span class="ok">${l("No problems found")}</span>` : R}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? l("Checking…") : l("Check")}</button>
      </div>
      ${o.length ? b`<ul class="code-errors">${o.map(
      (a) => b`<li class="err">${a.line ? b`<a href="#" @click=${(c) => {
        var d;
        c.preventDefault(), (d = r()) == null || d.goto(a.line);
      }}>${l("line {n}", { n: a.line })}</a>: ${bt(a.text)}` : bt(a.text)}</li>`
    )}</ul>` : R}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const t = this.entry.code, e = De(t, this.limitValues()), s = Object.entries(e).map(([n, o]) => {
      var r;
      return `${((r = Le[n]) == null ? void 0 : r.call(Le)) ?? n}: ${o} (${l("default")} ${t.limits[n]})`;
    });
    return b`<div class="confirm" role="alertdialog" aria-label=${l("Change the limits?")}>
      <div class="confirm-card">
        <h3>${l("Change the limits?")}</h3>
        <ul>${s.map((n) => b`<li>${n}</li>`)}</ul>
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
    var t;
    (t = this.renderRoot.querySelector(".card")) == null || t.focus();
  }
};
yi.styles = Qe;
let rt = yi;
dt([
  L({ attribute: !1 })
], rt.prototype, "block");
dt([
  L({ attribute: !1 })
], rt.prototype, "entry");
dt([
  L({ attribute: !1 })
], rt.prototype, "wired");
dt([
  L({ attribute: !1 })
], rt.prototype, "refNames");
dt([
  L({ attribute: !1 })
], rt.prototype, "states");
dt([
  L({ attribute: !1 })
], rt.prototype, "idError");
dt([
  L({ attribute: !1 })
], rt.prototype, "liveInputs");
dt([
  L({ type: Boolean })
], rt.prototype, "typeActions");
dt([
  L({ attribute: !1 })
], rt.prototype, "codePolicy");
dt([
  L({ attribute: !1 })
], rt.prototype, "codeCheck");
dt([
  C()
], rt.prototype, "code");
dt([
  C()
], rt.prototype, "ports");
dt([
  C()
], rt.prototype, "limits");
dt([
  C()
], rt.prototype, "checkErrors");
dt([
  C()
], rt.prototype, "checking");
dt([
  C()
], rt.prototype, "confirmLimits");
dt([
  C()
], rt.prototype, "raw");
dt([
  C()
], rt.prototype, "comment");
dt([
  C()
], rt.prototype, "blockId");
dt([
  C()
], rt.prototype, "expose");
dt([
  C()
], rt.prototype, "hand");
dt([
  C()
], rt.prototype, "retain");
dt([
  C()
], rt.prototype, "hexDraft");
customElements.define("yaac-block-dialog", rt);
var Kd = Object.defineProperty, he = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && Kd(t, e, n), n;
};
const gi = class gi extends Gt {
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
    return { name: this.name.trim(), mode: this.mode, cycle_ms: Ce(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(po(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = po(this.values), e = (s) => (n) => s(n.target.value);
    return b`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((s) => this.name = s)} />
            ${t.name ? b`<div class="err">${t.name}</div>` : R}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(Ht)} .value=${this.group} .options=${this.groups}
              @change=${(s) => this.group = s.detail.value}></yaac-combo></div></div>
          <div class="row"><label>${l("Mode")}</label><div>
            <select .value=${this.mode} @change=${e((s) => this.mode = s)}>
              <option value="event" ?selected=${this.mode === "event"}>${l("Event")}</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>${l("Cycle")}</option>
            </select>
            <div class="help">${this.mode === "event" ? l("Evaluates only when an input changes or a timer block wakes up.") : l("Evaluates the whole plan at a fixed interval.")}</div></div></div>
          ${this.mode === "cycle" ? b`<div class="row"><label>${l("Cycle time")} <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((s) => this.cycle = s)} />
                ${t.cycle_ms ? b`<div class="err">${t.cycle_ms}</div>` : R}</div></div>` : R}
          <div class="row"><label>${l("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(s) => this.enabled = s.target.checked} />${l("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? l("Takes effect on the next save.") : l("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
        </div>
        <footer>
          <button @click=${() => this.dispatchEvent(new CustomEvent("close"))}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${Object.keys(t).length > 0} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector("input")) == null || t.focus();
  }
};
gi.styles = Qe;
let Tt = gi;
he([
  L({ attribute: !1 })
], Tt.prototype, "plan");
he([
  L({ type: Boolean })
], Tt.prototype, "saved");
he([
  C()
], Tt.prototype, "name");
he([
  C()
], Tt.prototype, "mode");
he([
  C()
], Tt.prototype, "cycle");
he([
  C()
], Tt.prototype, "enabled");
he([
  C()
], Tt.prototype, "group");
he([
  L({ attribute: !1 })
], Tt.prototype, "groups");
customElements.define("yaac-plan-dialog", Tt);
var qd = Object.defineProperty, _s = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && qd(t, e, n), n;
};
const vi = class vi extends Gt {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(ps)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((s) => this.picked.has(ps(s))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const s = new Set(this.picked);
    e ? s.add(ps(t)) : s.delete(ps(t)), this.picked = s;
  }
  where(t) {
    const e = t.sheet_name || t.sheet;
    return t.plan_id === this.planId ? `${e} · ${t.block_id}` : `${t.plan_name} / ${e} · ${t.block_id}`;
  }
  render() {
    return b`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Rename reference")} @pointerdown=${(t) => t.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Rename reference")}</h2>
          <div class="sub">${this.from} → ${this.to}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="help">${l("These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):")}</div>
          ${this.links.map(
      (t) => b`<label class="check"><input type="checkbox" .checked=${this.picked.has(ps(t))}
              @change=${(e) => this.toggle(t, e.target.checked)} />${this.where(t)}</label>`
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
vi.styles = Qe;
let ce = vi;
_s([
  L()
], ce.prototype, "from");
_s([
  L()
], ce.prototype, "to");
_s([
  L()
], ce.prototype, "planId");
_s([
  L({ attribute: !1 })
], ce.prototype, "links");
_s([
  C()
], ce.prototype, "picked");
const ps = (i) => `${i.plan_id}/${i.block_id}`;
customElements.define("yaac-ref-rename-dialog", ce);
const Gd = ["constant", "step", "ramp", "sine", "pulse"], Xd = ["constant", "step", "pulse"], sa = 86400, Hs = 31 * sa, On = 1e-6, Oe = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: sa, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, ri = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function Jd(i) {
  return ri.has(i) ? "" : i === "phase" ? "°" : "s";
}
function na(i) {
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
function rn(i) {
  return i === "BOOL" ? Xd : i === "REAL" || i === "INT" ? Gd : [];
}
function Yd(i, t, e) {
  const s = { kind: i };
  for (const [n, o] of Object.entries(Oe[i])) {
    const r = e == null ? void 0 : e[n];
    r !== void 0 && typeof r != "string" ? s[n] = r : s[n] = t === "BOOL" && ri.has(n) ? o !== 0 : o;
  }
  return s;
}
function Qd(i, t) {
  var s;
  const e = [];
  for (const n of i.blocks) {
    if (!ni.test(n.type)) continue;
    const o = (s = t.get(n.type)) == null ? void 0 : s.outputs.OUT;
    if (!o || !rn(o).length) continue;
    const r = n.params.entity_id ?? n.params.name ?? "";
    e.push({ id: n.id, type: o, source: typeof r == "string" ? r : "" });
  }
  return e;
}
function jn(i) {
  var t;
  return ((t = i.sim) == null ? void 0 : t.signals) ?? {};
}
const ai = (i, t) => {
  var s;
  const e = i[t] ?? ((s = Oe[i.kind]) == null ? void 0 : s[t]) ?? 0;
  return typeof e == "boolean" ? e ? 1 : 0 : Number(e);
};
function th(i, t, e = "REAL") {
  const s = (o) => ai(i, o);
  let n;
  switch (i.kind) {
    case "step":
      n = t >= s("at") - On ? s("to") : s("from");
      break;
    case "ramp": {
      const o = s("start"), r = s("duration");
      r <= 0 ? n = t >= o - On ? s("to") : s("from") : t <= o ? n = s("from") : t >= o + r ? n = s("to") : n = s("from") + (s("to") - s("from")) * (t - o) / r;
      break;
    }
    case "sine":
      n = s("offset") + s("amplitude") * Math.sin(2 * Math.PI * t / s("period") + s("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = s("period");
      n = ((t + On) % o + o) % o < s("width") ? s("high") : s("low");
      break;
    }
    default:
      n = s("value");
  }
  return e === "BOOL" ? n >= 0.5 : e === "INT" ? Math.round(n) : Math.round(n * 1e6) / 1e6;
}
function eh(i, t, e, s = 120) {
  const n = [];
  for (let o = 0; o <= s; o++) {
    const r = e * o / s, a = th(i, r, t);
    n.push([r, typeof a == "boolean" ? Number(a) : a]);
  }
  return n;
}
function _n(i) {
  const t = (s) => ai(i, s);
  let e = 3600;
  return i.kind === "sine" || i.kind === "pulse" ? e = 2 * t("period") : i.kind === "step" ? e = 2 * Math.max(t("at"), 1) : i.kind === "ramp" && (e = t("start") + t("duration") * 1.5 + 1), Math.min(Hs, Math.max(60, e || 3600));
}
function sh(i, t, e) {
  if (!i.length) return "";
  const s = i.map((h) => h[0]), n = i.map((h) => h[1]), o = Math.min(...s), r = Math.max(...s) - o || 1, a = Math.min(...n), c = Math.max(...n), d = 2, p = (h) => c === a ? e / 2 : d + (c - h) / (c - a) * (e - 2 * d);
  return i.map((h, u) => `${u ? "L" : "M"}${((h[0] - o) / r * t).toFixed(1)},${p(h[1]).toFixed(1)}`).join("");
}
function ia(i, t, e) {
  const s = { kind: i }, n = {};
  for (const o of Object.keys(Oe[i])) {
    const r = e[o];
    if (typeof r == "boolean") {
      s[o] = t === "BOOL" ? r : Number(r);
      continue;
    }
    const a = Ce(r ?? "");
    a === null ? n[o] = l("A number is needed") : s[o] = a;
  }
  return { spec: s, errors: { ...nh(s, t), ...n } };
}
function nh(i, t) {
  const e = {};
  rn(t).includes(i.kind) || (e.kind = l("Not available for this input"));
  const s = (n) => ai(i, n);
  (i.kind === "sine" || i.kind === "pulse") && (s("period") >= 2 && s("period") <= Hs || (e.period = l("Between 2 s and 31 days"))), i.kind === "pulse" && !(s("width") >= 0 && s("width") <= s("period")) && (e.width = l("Between 0 and the period")), i.kind === "ramp" && !(s("duration") >= 0 && s("duration") <= Hs) && (e.duration = l("Between 0 and 31 days"));
  for (const n of ["at", "start"])
    n in Oe[i.kind] && !(Math.abs(s(n)) <= Hs) && (e[n] = l("At most 31 days"));
  return e;
}
function oa(i) {
  const t = {};
  for (const e of Object.keys(Oe[i.kind])) {
    const s = i[e] ?? Oe[i.kind][e];
    t[e] = typeof s == "boolean" ? s : String(s);
  }
  return t;
}
function ih(i) {
  const t = (e) => {
    var s;
    return String(i[e] ?? ((s = Oe[i.kind]) == null ? void 0 : s[e]) ?? "");
  };
  switch (i.kind) {
    case "step":
      return l("Step {from} → {to} at {at} s", { from: t("from"), to: t("to"), at: t("at") });
    case "ramp":
      return l("Ramp {from} → {to} in {duration} s", { from: t("from"), to: t("to"), duration: t("duration") });
    case "sine":
      return l("Sine {offset} ± {amplitude}, period {period} s", { offset: t("offset"), amplitude: t("amplitude"), period: t("period") });
    case "pulse":
      return l("Pulse {low}/{high}, period {period} s", { low: t("low"), high: t("high"), period: t("period") });
    default:
      return l("Constant {value}", { value: t("value") });
  }
}
function oh(i, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(t)]))
    JSON.stringify(i[s] ?? null) !== JSON.stringify(t[s] ?? null) && (e[s] = t[s] ?? null);
  return e;
}
class rh {
  constructor(t) {
    this.signals = t, this.label = l("Test signals");
  }
  do(t) {
    this.before = t.plan.sim === void 0 ? void 0 : structuredClone(t.plan.sim);
    const e = { ...t.plan.sim ?? {} };
    delete e.signals;
    const s = Object.keys(this.signals).length ? { ...e, signals: structuredClone(this.signals) } : e;
    Object.keys(s).length ? t.plan.sim = s : delete t.plan.sim;
  }
  undo(t) {
    this.before === void 0 ? delete t.plan.sim : t.plan.sim = structuredClone(this.before);
  }
}
function ah(i) {
  return i.startsWith("signal:") ? l("test signal ({kind})", { kind: na(i.slice(7)) }) : i.startsWith("ref:") ? l("replayed from plan {id}", { id: i.slice(4) }) : i === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : i;
}
function xo(i) {
  const t = new Date(i * 1e3), e = (s) => String(s).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())}T${e(t.getHours())}:${e(t.getMinutes())}`;
}
function lh(i) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(i)) return null;
  const t = new Date(i).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1e3) : null;
}
function ch(i, t) {
  return i === null ? l("Choose a date and time") : i >= t ? l("The start must be in the past") : "";
}
function dh(i, t) {
  const e = {};
  for (const s of i) {
    const n = t[s.id];
    e[s.id] = n && rn(s.type).includes(n.kind) ? { kind: n.kind, raw: oa(n) } : { kind: "", raw: {} };
  }
  return e;
}
function hh(i, t, e) {
  if (!t) return { kind: "", raw: {} };
  const s = { kind: t };
  for (const [n, o] of Object.entries(i.raw)) {
    if (!ri.has(n)) continue;
    const r = typeof o == "boolean" ? o : Ce(o);
    r !== null && (s[n] = r);
  }
  return { kind: t, raw: oa(Yd(t, e, s)) };
}
function $o(i, t) {
  const e = {}, s = {};
  for (const n of i) {
    const o = t[n.id];
    if (!(o != null && o.kind)) continue;
    const r = ia(o.kind, n.type, o.raw);
    e[n.id] = r.spec, Object.keys(r.errors).length && (s[n.id] = r.errors);
  }
  return { signals: e, errors: s };
}
var ph = Object.defineProperty, an = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && ph(t, e, n), n;
};
const Ts = 140, Ps = 30, bi = class bi extends Gt {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = dh(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  setRow(t, e) {
    this.rows = { ...this.rows, [t]: e };
  }
  setField(t, e, s) {
    const n = this.rows[t];
    this.setRow(t, { ...n, raw: { ...n.raw, [e]: s } });
  }
  apply() {
    const t = $o(this.inputs, this.rows);
    Object.keys(t.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: t.signals }));
  }
  renderInput(t) {
    const e = this.rows[t.id] ?? { kind: "", raw: {} }, s = e.kind ? ia(e.kind, t.type, e.raw) : null, n = (s == null ? void 0 : s.errors) ?? {}, o = s && !Object.keys(n).length ? eh(s.spec, t.type, _n(s.spec)) : null;
    return b`<div class="sig">
      <div class="head">
        <div class="name">${t.id} <span class="src">${t.source ? `(${t.source})` : ""} · ${t.type}</span></div>
        ${o ? b`<svg width=${Ts} height=${Ps} viewBox="0 0 ${Ts} ${Ps}" role="img"
              aria-label=${l("Preview over {span}", { span: Ds(_n(s.spec)) })}>
              <title>${l("Preview over {span}", { span: Ds(_n(s.spec)) })}</title>
              ${B`<rect width=${Ts} height=${Ps} rx="4"></rect><path d=${sh(o, Ts, Ps)}></path>`}</svg>` : R}
        <select aria-label=${l("Signal of {id}", { id: t.id })}
          @change=${(r) => this.setRow(t.id, hh(e, r.target.value, t.type))}>
          <option value="" ?selected=${!e.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${rn(t.type).map((r) => b`<option value=${r} ?selected=${e.kind === r}>${na(r)}</option>`)}
        </select>
      </div>
      ${e.kind ? b`<div class="fields">
            ${Object.entries(e.raw).map(([r, a]) => {
      const c = Jd(r), d = c === "s" && typeof a == "string" ? Number(a.replace(",", ".")) : NaN;
      return b`<label class="field">
                <span>${Zd(r)}${c ? b` <span class="hint">[${c}]</span>` : R}</span>
                ${typeof a == "boolean" ? b`<span class="check"><input type="checkbox" .checked=${a}
                      @change=${(p) => this.setField(t.id, r, p.target.checked)} />${l(a ? "on" : "off")}</span>` : b`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${n[r] ? "bad" : ""} .value=${a}
                      @input=${(p) => this.setField(t.id, r, p.target.value)} />`}
                ${n[r] ? b`<span class="err">${n[r]}</span>` : b`<span class="hint">${Number.isFinite(d) && d >= 60 ? Ds(d) : ""}</span>`}
              </label>`;
    })}
          </div>` : R}
    </div>`;
  }
  render() {
    const t = Object.keys($o(this.inputs, this.rows).errors).length > 0;
    return b`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Test signals")} @pointerdown=${(e) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Test signals")}</h2>
          <div class="sub">${l("Inputs follow a synthetic signal instead of their history")}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <p class="desc">${this.mode === "sim" ? l("In the simulation an input with a signal follows it over the simulated time, counted from the start of the simulation. Saved with the plan; the running plan ignores it.") : l("In the backtest an input with a signal uses it instead of its history, counted from the start of the range. Saved with the plan; the running plan ignores it.")}</p>
          ${this.inputs.length ? this.inputs.map((e) => this.renderInput(e)) : b`<p class="desc">${l("The plan has no number or on/off inputs.")}</p>`}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${t} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
      </div>`;
  }
};
bi.styles = [
  Qe,
  At`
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
let _e = bi;
an([
  L({ attribute: !1 })
], _e.prototype, "inputs");
an([
  L({ attribute: !1 })
], _e.prototype, "signals");
an([
  L()
], _e.prototype, "mode");
an([
  C()
], _e.prototype, "rows");
customElements.define("yaac-signal-dialog", _e);
function Lt(i) {
  return Array.isArray(i) ? `[${i.map(Lt).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((t) => i[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Lt(i[t])}`).join(",")}}` : JSON.stringify(i);
}
const wo = /* @__PURE__ */ new Set(["x", "y", "sheet"]), uh = ["name", "group", "mode", "cycle_ms", "sheets"];
function ko(i, t) {
  return Object.fromEntries(Object.entries(i).filter(([e]) => !t.has(e)));
}
const So = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}${i.delay ? "~" : ""}`;
function fh(i, t) {
  const e = new Map(i.blocks.map((g) => [g.id, g])), s = new Map(t.blocks.map((g) => [g.id, g])), n = [...s.keys()].filter((g) => !e.has(g)), o = [...e.keys()].filter((g) => !s.has(g)), r = [], a = [];
  for (const [g, f] of e) {
    const x = s.get(g);
    x && (Lt(ko(f, wo)) !== Lt(ko(x, wo)) ? r.push(g) : Lt(f) !== Lt(x) && a.push(g));
  }
  const c = new Map(i.wires.map((g) => [So(g), g])), d = new Map(t.wires.map((g) => [So(g), g])), p = [...d.keys()].filter((g) => !c.has(g)).length, h = [...c.keys()].filter((g) => !d.has(g)).length, u = [...c].filter(([g, f]) => d.has(g) && Lt(f) !== Lt(d.get(g))).length, y = uh.filter((g) => Lt(i[g] ?? (g === "group" ? "" : null)) !== Lt(t[g] ?? (g === "group" ? "" : null))), v = n.length + o.length + r.length + p + h + y.length, m = a.length + u;
  return {
    blocksAdded: n,
    blocksRemoved: o,
    blocksChanged: r,
    blocksMoved: a,
    wiresAdded: p,
    wiresRemoved: h,
    wiresRerouted: u,
    settings: y,
    layoutOnly: !v && m > 0,
    same: !v && !m
  };
}
function mh(i) {
  if (i.same) return l("No differences");
  if (i.layoutOnly) return l("Only the layout differs");
  const t = [], e = [
    i.blocksAdded.length ? `+${i.blocksAdded.length}` : "",
    i.blocksRemoved.length ? `−${i.blocksRemoved.length}` : "",
    i.blocksChanged.length ? l("{n} changed", { n: i.blocksChanged.length }) : ""
  ].filter(Boolean);
  e.length && t.push(`${l("Blocks")}: ${e.join(" ")}`);
  const s = [i.wiresAdded ? `+${i.wiresAdded}` : "", i.wiresRemoved ? `−${i.wiresRemoved}` : ""].filter(Boolean);
  return s.length && t.push(`${l("Wires")}: ${s.join(" ")}`), i.settings.length && t.push(l("Plan settings")), (i.blocksMoved.length || i.wiresRerouted) && t.push(l("layout")), t.join(" · ");
}
function yh(i) {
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
function gh(i) {
  return i < 1e3 ? `${i} B` : i < 1e6 ? `${(i / 1e3).toFixed(i < 1e4 ? 1 : 0)} kB` : `${(i / 1e6).toFixed(1)} MB`;
}
var vh = Object.defineProperty, ss = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && vh(t, e, n), n;
};
function Ys(i) {
  return i ? new Date(i * 1e3).toLocaleString(Ma(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const xi = class xi extends Gt {
  constructor() {
    super(...arguments), this.planId = "", this.planName = "", this.viewing = 0, this.data = null, this.error = "", this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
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
    } catch (t) {
      this.error = t.message;
    }
  }
  emit(t, e) {
    this.dispatchEvent(new CustomEvent(t, { detail: { rev: e } }));
  }
  what(t) {
    const e = yh(t.kind);
    return b`${e || "—"}${t.restored_from !== void 0 ? b` <span class="tag">${l("from revision {rev}", { rev: t.restored_from })}</span>` : R}
      ${t.note ? b`<div class="note">${t.note}</div>` : R}`;
  }
  row(t) {
    return b`<tr class=${this.viewing === t.rev ? "on" : ""}>
      <td class="num">${t.rev}</td>
      <td>${Ys(t.ts)}</td>
      <td>${t.user ?? "—"}</td>
      <td class="what">${this.what(t)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: t.summary.blocks, w: t.summary.wires, s: t.summary.sheets })}>
        ${t.summary.blocks} / ${t.summary.wires}</td>
      <td class="num">${gh(t.size)}</td>
      <td class="act">
        <button @click=${() => this.emit("show", t.rev)}>${l("Show")}</button>
        <button @click=${() => this.emit("restore", t.rev)}>${l("Restore")}</button>
      </td>
    </tr>`;
  }
  render() {
    const t = this.data, e = t == null ? void 0 : t.current;
    return b`
      <div class="card wide" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Versions")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Versions")}</h2><div class="sub">${this.planName || this.planId}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${this.error ? b`<div class="err">${this.error}</div>` : t ? b`<table>
                  <thead><tr><th>${l("Rev.")}</th><th>${l("Time")}</th><th>${l("User")}</th><th>${l("Type of change")}</th>
                    <th title=${l("Blocks / wires")}>${l("Blocks / wires")}</th><th>${l("Size")}</th><th></th></tr></thead>
                  <tbody>
                    ${e ? b`<tr class="cur"><td class="num">${e.rev}</td><td>${Ys(e.ts)}</td><td>${e.user ?? "—"}</td>
                          <td class="what">${this.what(e)}</td><td></td><td></td><td class="act"><span class="tag">${l("current")}</span></td></tr>` : R}
                    ${t.revisions.map((s) => this.row(s))}
                  </tbody>
                </table>
                ${t.revisions.length ? R : b`<p class="desc">${l("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${l("Restoring saves the old version as a new revision, so it can be undone.")}</p>` : b`<p class="desc">${l("Loading…")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
xi.styles = [
  Qe,
  At`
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
let Kt = xi;
ss([
  L({ attribute: !1 })
], Kt.prototype, "api");
ss([
  L()
], Kt.prototype, "planId");
ss([
  L()
], Kt.prototype, "planName");
ss([
  L({ type: Number })
], Kt.prototype, "viewing");
ss([
  C()
], Kt.prototype, "data");
ss([
  C()
], Kt.prototype, "error");
customElements.define("yaac-history-dialog", Kt);
function ln(i, t) {
  const e = i.filter((n) => n.type === ot).map((n) => ({ id: n.id, r: Ft(n, G(t, n)) })).sort((n, o) => n.r.w * n.r.h - o.r.w * o.r.h), s = /* @__PURE__ */ new Map();
  for (const n of i) {
    const o = Ft(n, G(t, n)), r = e.find((a) => a.id !== n.id && Gn(a.r, o));
    r && s.set(n.id, r.id);
  }
  return s;
}
function qe(i, t, e) {
  const s = [...e].map((o) => i.find((r) => r.id === o && r.type === ot)).filter((o) => !!o).map((o) => ({ id: o.id, r: Ft(o, G(t, o)) })), n = /* @__PURE__ */ new Set();
  for (const o of i) {
    const r = Ft(o, G(t, o));
    s.some((a) => a.id !== o.id && Gn(a.r, r)) && n.add(o.id);
  }
  return n;
}
const fs = (i) => i.type === ot && i.params.collapsed === !0;
function ra(i, t, e, s) {
  return {
    type: `${ot}:${i.id}`,
    category: "area",
    symbol: "",
    color: bh,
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
const bh = "#78909c", Mo = (i) => (i.comment ?? "").split(/\r?\n/)[0].trim();
function Eo(i, t, e, s) {
  return t.filter((n) => s.test(n.type) && e.get(n.id) === i.id).sort((n, o) => n.y - o.y || n.x - o.x);
}
const Fe = (i, t, e) => `${i}|${t}|${e}`;
function xh(i, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, s = i.filter(fs);
  if (!s.length) return e;
  e.hidden = qe(i, t, s.map((o) => o.id));
  const n = ln(i, t);
  for (const o of s) {
    if (e.hidden.has(o.id)) continue;
    const r = Eo(o, i, n, re), a = Eo(o, i, n, ae), c = (x) => String(x.params.name ?? "") || x.id, d = (x) => Math.max(0, ...x.map(($) => c($).length)), p = ks(o.params), h = Math.max(p.w, Nn + 40, it((d(r) + d(a)) * 7 + 40, O), it(Mo(o).length * 7 + 50, O)), u = St + Math.max(r.length, a.length, 1) * yt, y = (x) => St + x * yt + yt / 2, v = [
      ...r.map((x, $) => ({ name: x.id, dir: "in", x: 0, y: y($) })),
      ...a.map((x, $) => ({ name: x.id, dir: "out", x: h, y: y($) }))
    ], m = Object.fromEntries([...r, ...a].map((x) => [x.id, c(x)])), g = (x) => {
      var $;
      return (($ = G(t, x)) == null ? void 0 : $.inputs.IN) ?? "REAL";
    }, f = ra(
      o,
      r.map((x) => ({ name: x.id, type: g(x) })),
      a.map((x) => ({ name: x.id, type: g(x) })),
      { w: h, h: u, ports: v, labels: m, collapsed: !0, area: p }
    );
    f.symbol = Mo(o), e.stand.set(o.id, { block: { id: o.id, type: f.type, x: o.x, y: o.y, params: {} }, entry: f });
    for (const x of r)
      e.shown.set(Fe(x.id, "IN", "in"), { id: o.id, port: x.id }), e.real.set(Fe(o.id, x.id, "in"), { id: x.id, port: "IN" });
    for (const x of a)
      e.shown.set(Fe(x.id, "OUT", "out"), { id: o.id, port: x.id }), e.real.set(Fe(o.id, x.id, "out"), { id: x.id, port: "OUT" });
  }
  return e;
}
function $h(i, t, e, s) {
  const n = (c, d) => e.filter((p) => c.test(p.type)).flatMap((p) => {
    const h = ut(p, G(s, p)).find((u) => u.dir === d);
    return h ? [{ name: p.id, dir: d, x: d === "in" ? 0 : t.width, y: h.y - i.y, type: G(s, p).inputs.IN }] : [];
  }).sort((p, h) => p.y - h.y), o = n(re, "in"), r = n(ae, "out"), a = ra(i, o, r, {
    w: t.width,
    h: t.height,
    ports: [...o, ...r].map(({ name: c, dir: d, x: p, y: h }) => ({ name: c, dir: d, x: p, y: h }))
  });
  return { block: { id: i.id, type: a.type, x: i.x, y: i.y, params: {} }, entry: a };
}
const wh = /^(IN_|OUT_|REF_|NET_)|^FORECAST$/, aa = /^[A-Za-z0-9_]+$/, Ao = 2 * O, la = (i) => re.test(i.type) || ae.test(i.type), Hn = (i, t) => i.y - t.y || i.x - t.x;
function Oo(i, t) {
  const e = i.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", s = new Set(t);
  if (!s.has(e)) return e;
  let n = 2;
  for (; s.has(`${e}_${n}`); ) n++;
  return `${e}_${n}`;
}
function ca(i, t, e, s) {
  const n = [];
  for (const o of i)
    wh.test(o.type) ? n.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !s.has(o.id) && Object.keys(o.expose ?? {}).length ? n.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !s.has(o.id) && Object.keys(o.hand ?? {}).length && n.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && n.push(l("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const r = o.map((c) => String(c.params.name ?? "").trim());
    r.some((c) => !c) && n.push(l("Every area connection needs a name"));
    const a = [...new Set(r.filter((c, d) => c && r.indexOf(c) !== d))];
    a.length && n.push(l("Connection names used twice: {names}", { names: a.join(", ") }));
  }
  return n;
}
function _o(i, t, e) {
  const s = structuredClone(i);
  return delete s.sheet, delete s.expose, delete s.hand, s.x += t, s.y += e, s;
}
function kh(i, t, e) {
  const s = structuredClone(i);
  return s.x != null && (s.x += t), s.xa != null && (s.xa += t), s.xb != null && (s.xb += t), s.y != null && (s.y += e), s;
}
function Co(i, t, e) {
  var x;
  const s = i.block(t);
  if ((s == null ? void 0 : s.type) !== ot) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const n = i.plan.blocks, o = qe(n, i.catalog, [t]), r = ln(n, i.catalog), a = n.filter(($) => r.get($.id) === t && la($)), c = a.filter(($) => re.test($.type)).sort(Hn), d = a.filter(($) => ae.test($.type)).sort(Hn), p = new Set(a.map(($) => $.id)), h = n.filter(($) => o.has($.id)), u = ca(h, c, d, p), y = new Set(c.map(($) => $.id)), v = new Set(d.map(($) => $.id));
  for (const $ of i.plan.wires) {
    const w = o.has($.from[0]), k = o.has($.to[0]);
    w !== k && (k && !(y.has($.to[0]) && $.to[1] === "IN") && u.push(l("Wire {from} → {to} enters the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })), w && !(v.has($.from[0]) && $.from[1] === "OUT") && u.push(l("Wire {from} → {to} leaves the area outside its connections", { from: $.from.join("."), to: $.to.join(".") })));
  }
  e.name.trim() || u.push(l("Name missing")), aa.test(e.id) || u.push(l("Id: only letters, digits and _"));
  const m = Ao - Math.round(s.x / O) * O, g = Ao - Math.round(s.y / O) * O;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((x = e.desc) == null ? void 0 : x.trim()) ?? "",
    rev: 0,
    inputs: c.map(($) => $.id),
    outputs: d.map(($) => $.id),
    blocks: [_o(s, m, g), ...h.map(($) => _o($, m, g))],
    wires: i.plan.wires.filter(($) => o.has($.from[0]) && o.has($.to[0])).map(($) => kh($, m, g))
  }, problems: u };
}
function Sh(i, t, e) {
  var y, v, m, g;
  const s = i.block(t), n = qe(i.plan.blocks, i.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...n]), r = i.newId(Se(e.id)), a = { id: r, type: Se(e.id), x: s.x, y: s.y, params: {} }, c = [];
  for (const f of e.inputs) (v = (y = i.block(f)) == null ? void 0 : y.neg) != null && v.includes("IN") && c.push(f);
  c.length && (a.neg = c);
  for (const f of e.outputs) {
    const x = i.block(f);
    (m = x == null ? void 0 : x.expose) != null && m.OUT && ((a.expose ?? (a.expose = {}))[f] = structuredClone(x.expose.OUT)), (g = x == null ? void 0 : x.hand) != null && g.OUT && ((a.hand ?? (a.hand = {}))[f] = structuredClone(x.hand.OUT));
  }
  s.sheet && (a.sheet = s.sheet);
  const d = new Set(e.inputs), p = new Set(e.outputs), h = [];
  for (const f of i.plan.wires) {
    const x = o.has(f.from[0]), $ = o.has(f.to[0]);
    x !== $ && ($ && d.has(f.to[0]) && h.push({ from: f.from, to: [r, f.to[0]], ...f.delay ? { delay: !0 } : {} }), x && p.has(f.from[0]) && h.push({ from: [r, f.from[0]], to: f.to, ...f.delay ? { delay: !0 } : {} }));
  }
  const u = i.plan.blocks.filter((f) => o.has(f.id)).map((f) => f.id);
  return { cmd: new je([new Ir(u), new Js([a], h)], l("Replace area with block")), id: r };
}
const Mh = (i) => `${de}${i}`;
function da(i) {
  const t = hr(Mh(i.id), i.name);
  return t.rev = i.rev, t.blocks = structuredClone(i.blocks), t.wires = structuredClone(i.wires), t;
}
function Eh(i, t, e) {
  const s = da(i), n = /* @__PURE__ */ new Set();
  for (const o of s.blocks)
    i.inputs.includes(o.id) && (e.has(o.id) ? n.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: s, fed: n };
}
function Ah(i, t, e) {
  const s = i.blocks.map((v) => {
    const m = structuredClone(v);
    return delete m.sheet, m;
  }), n = ln(s, t), o = s.filter((v) => v.type === ot && !n.has(v.id)), r = o.length === 1 ? o[0].id : void 0, a = s.filter((v) => la(v) && (!n.has(v.id) || n.get(v.id) === r)), c = (v, m) => {
    const g = new Set(m.map((x) => x.id)), f = v.filter((x) => g.has(x));
    return [...f, ...m.filter((x) => !f.includes(x.id)).sort(Hn).map((x) => x.id)];
  }, d = a.filter((v) => re.test(v.type)), p = a.filter((v) => ae.test(v.type)), h = new Set(a.map((v) => v.id)), u = ca(s, d, p, h);
  s.some((v) => v.type === Se(e.id)) && u.push(l("A block type cannot contain itself"));
  for (const v of s)
    h.has(v.id) && (delete v.expose, delete v.hand);
  return { type: {
    id: e.id,
    name: i.name.trim() || e.name,
    desc: e.desc ?? "",
    rev: e.rev,
    inputs: c(e.inputs, d),
    outputs: c(e.outputs, p),
    blocks: s,
    wires: structuredClone(i.wires)
  }, problems: u };
}
function Oh(i, t) {
  return [
    ...Object.entries(i.plans).map(([s, n]) => `• ${l("Plan")} ${t(s)}: ${n[0] ?? ""}`),
    ...Object.entries(i.types).map(([s, n]) => `• ${l("Block type")} ${s}: ${n[0] ?? ""}`)
  ].join(`
`);
}
var _h = Object.defineProperty, Nt = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && _h(t, e, n), n;
};
const $i = class $i extends Gt {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || Oo(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : aa.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
  }
  errors() {
    const t = { id: this.newId, name: this.name.trim() };
    return this.mode === "area" ? this.problems(t) : t.name ? [] : [l("Name missing")];
  }
  apply() {
    if (this.idError() || this.errors().length) return;
    const t = { id: this.newId, name: this.name.trim(), desc: this.text.trim(), replace: this.replace };
    this.dispatchEvent(new CustomEvent("apply", { detail: t }));
  }
  render() {
    const t = this.idError(), e = this.errors(), s = this.mode === "area", n = l(s ? "Save area as block type" : "Block type settings");
    return b`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${n} @pointerdown=${(o) => o.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${n}</h2>${s ? R : b`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = Oo(this.name, this.taken));
    }} />
            <div class="help">${l("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${s ? b`<div class="row"><label>${l("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? b`<div class="err">${t}</div>` : b`<div class="help">${l("Cannot be changed later.")}</div>`}</div></div>` : R}
          <div class="row"><label>${l("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${s ? b`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${l("Replace the area with the new block")}</label>
                <div class="help">${l("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? b`<div class="row"><label>${l("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : R}
          ${e.length ? b`<div class="err">${e.map((o) => b`<div>• ${o}</div>`)}</div>` : R}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${!!t || e.length > 0} @click=${() => this.apply()}>${l(s ? "Save" : "Apply")}</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector("input")) == null || t.focus();
  }
};
$i.styles = Qe;
let wt = $i;
Nt([
  L()
], wt.prototype, "mode");
Nt([
  L()
], wt.prototype, "typeId");
Nt([
  L()
], wt.prototype, "typeName");
Nt([
  L()
], wt.prototype, "desc");
Nt([
  L({ attribute: !1 })
], wt.prototype, "taken");
Nt([
  L({ attribute: !1 })
], wt.prototype, "problems");
Nt([
  L({ attribute: !1 })
], wt.prototype, "usedBy");
Nt([
  C()
], wt.prototype, "name");
Nt([
  C()
], wt.prototype, "newId");
Nt([
  C()
], wt.prototype, "text");
Nt([
  C()
], wt.prototype, "replace");
customElements.define("yaac-type-dialog", wt);
function ha(i, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(i.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(i.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function Ch(i) {
  try {
    const t = JSON.parse(i);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? { ...t, blocks: Jn(t.blocks) } : null;
  } catch {
    return null;
  }
}
function To(i, t, e, s) {
  const n = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), r = t.blocks.filter((d) => i.catalog.has(d.type)).map((d) => {
    const p = i.newId(d.type, n);
    return n.add(p), o.set(d.id, p), { ...structuredClone(d), id: p, x: d.x + e, y: d.y + s };
  }), a = t.wires.filter((d) => o.has(d.from[0]) && o.has(d.to[0])).map((d) => ({ ...d, from: [o.get(d.from[0]), d.from[1]], to: [o.get(d.to[0]), d.to[1]] })), c = new Js(r, a);
  return c.label = l("Paste"), c;
}
function Th(i, t, e, s) {
  const n = ha(i, t), o = Math.min(...n.blocks.map((a) => a.x)), r = Math.min(...n.blocks.map((a) => a.y));
  for (const a of n.blocks)
    a.x -= o, a.y -= r, delete a.sheet, delete a.hand;
  return { id: s, name: e.trim(), blocks: n.blocks, wires: n.wires };
}
function Ph(i, t) {
  const e = `snip_${i.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, s = new Set(t);
  let n = e;
  for (let o = 2; s.has(n); o++) n = `${e}_${o}`;
  return n;
}
const Po = 1600, Nh = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], Rh = 2, Bh = O, zh = 2 * O, Lh = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), No = /^(OUT_|REF_OUT_|AREA_OUT_)/;
function Cn(i, t, e, s, n = /* @__PURE__ */ new Set(), o = Bh) {
  var pt, lt;
  const r = new Map(i.map((M) => [M.id, M])), a = (M) => {
    const z = r.get(M);
    return gt(G(e.catalog, z), z.params, z.comment);
  }, c = new Map(i.map((M) => [M.id, xr(M, a(M.id).w)])), d = (M) => c.get(M).ext, p = (M) => Object.keys(Pt(G(e.catalog, r.get(M)), r.get(M).params)), h = new Map(
    i.map((M) => {
      const z = new Set(p(M.id).filter((I) => !n.has(`${M.id}.${I}`)));
      return [M.id, Sc(M, G(e.catalog, M), z)];
    })
  ), u = (M) => Math.max(d(M), h.get(M)), y = new Map(i.map((M) => [M.id, []])), v = new Map(i.map((M) => [M.id, []]));
  for (const M of t)
    M.from[0] !== M.to[0] && ((pt = y.get(M.to[0])) == null || pt.push(M), (lt = v.get(M.from[0])) == null || lt.push(M));
  for (const [M, z] of y) {
    const I = p(M);
    z.sort((J, N) => I.indexOf(J.to[1]) - I.indexOf(N.to[1]));
  }
  const m = (M) => !y.get(M).length, g = new Map(i.map((M) => [M.id, []])), f = /* @__PURE__ */ new Map(), x = (M) => {
    f.set(M, 1);
    for (const z of v.get(M)) {
      const I = z.to[0];
      f.get(I) !== 1 && (g.get(M).includes(I) || g.get(M).push(I), f.has(I) || x(I));
    }
    f.set(M, 2);
  }, $ = [...i].sort((M, z) => M.y - z.y || M.x - z.x);
  $.forEach((M) => m(M.id) && !f.has(M.id) && x(M.id)), $.forEach((M) => !f.has(M.id) && x(M.id));
  const w = new Map(i.map((M) => [M.id, /* @__PURE__ */ new Set()]));
  for (const [M, z] of g) for (const I of z) w.get(I).add(M);
  const k = /* @__PURE__ */ new Map(), P = /* @__PURE__ */ new Map();
  let q = 0;
  const X = (M, z) => {
    k.set(M, z);
    const I = y.get(M).filter((F) => w.get(M).has(F.from[0])), J = I.filter((F) => !k.has(F.from[0])), N = (F) => !(s.skipControl && Lh.has(F.to[1]));
    let D = J.find((F) => N(F) && !m(F.from[0])) ?? J.find(N) ?? J.find((F) => !m(F.from[0]));
    D && new Set(J.slice(0, J.indexOf(D)).map((F) => F.from[0])).size >= Rh && (D = J.find(N) ?? D), D && (P.set(M, D), X(D.from[0], z));
    for (const F of I) k.has(F.from[0]) || X(F.from[0], q++);
  }, mt = $.filter((M) => No.test(M.type) || !v.get(M.id).length && !m(M.id));
  for (const M of mt) k.has(M.id) || X(M.id, q++);
  for (const M of $) k.has(M.id) || X(M.id, q++);
  const Rt = [], Te = /* @__PURE__ */ new Set(), is = (M) => {
    Te.add(M), g.get(M).forEach((z) => !Te.has(z) && is(z)), Rt.push(M);
  };
  $.forEach((M) => !Te.has(M.id) && is(M.id)), Rt.reverse();
  const os = (M, z) => Math.ceil((a(M).w + Math.max(s.gap, d(M) + u(z) + 30)) / O) * O, S = (M) => No.test(r.get(M).type) && !m(M), A = (M) => {
    const z = new Map(i.map((N) => [N.id, 0])), I = () => {
      for (const N of Rt)
        for (const D of g.get(N)) M.has(`${N}>${D}`) || z.set(D, Math.max(z.get(D), z.get(N) + os(N, D)));
    };
    I();
    for (let N = 0; !s.ragged && N < 8; N++) {
      const D = [...new Set(z.values())].sort((U, ht) => U - ht), F = /* @__PURE__ */ new Map();
      for (let U = D.length - 1; U >= 0; U--) F.set(D[U], U + 1 < D.length && D[U + 1] - D[U] <= zh ? F.get(D[U + 1]) : D[U]);
      if (D.every((U) => F.get(U) === U)) break;
      for (const [U, ht] of z) z.set(U, F.get(ht));
      I();
    }
    const J = Math.ceil(Math.max(0, ...i.filter((N) => !S(N.id)).map((N) => z.get(N.id) + a(N.id).w + s.gap)) / O) * O;
    for (const N of i) S(N.id) && z.set(N.id, Math.max(z.get(N.id), J));
    return { x: z, width: Math.max(0, ...i.map((N) => z.get(N.id) + a(N.id).w)) };
  };
  let E = A(/* @__PURE__ */ new Set());
  if (s.wrap && E.width > Po) {
    const M = (J, N) => {
      for (const D of w.get(J)) N.has(D) || (N.add(D), M(D, N));
      return N;
    }, z = /* @__PURE__ */ new Map();
    for (let J = 0; J < q; J++) {
      const N = /* @__PURE__ */ new Set();
      for (const U of i) k.get(U.id) === J && M(U.id, N);
      const D = /* @__PURE__ */ new Set([J, ...[...N].filter((U) => !m(U)).map((U) => k.get(U))]), F = [];
      for (const [U, ht] of g) for (const j of ht) D.has(k.get(U)) && !D.has(k.get(j)) && F.push(`${U}>${j}`);
      F.length && z.set([...D].sort().join(","), F);
    }
    const I = /* @__PURE__ */ new Set();
    for (let J = 0; J < 6 && E.width > Po; J++) {
      let N = null;
      for (const D of z.values()) {
        if (D.every((ht) => I.has(ht))) continue;
        const F = /* @__PURE__ */ new Set([...I, ...D]);
        if (i.some((ht) => w.get(ht.id).size && [...w.get(ht.id)].every((j) => F.has(`${j}>${ht.id}`)))) continue;
        const U = A(F);
        (!N || U.width < N.c.width) && (N = { links: D, c: U });
      }
      if (!N || N.c.width > E.width * 0.9) break;
      N.links.forEach((D) => I.add(D)), E = N.c;
    }
  }
  const _ = E.x, H = (M, z, I) => {
    var J;
    return ((J = ut({ ...r.get(M), x: 0, y: 0 }, G(e.catalog, r.get(M))).find((N) => N.dir === z && N.name === I)) == null ? void 0 : J.y) ?? 0;
  }, W = /* @__PURE__ */ new Map(), at = [];
  let et = 0;
  for (let M = 0; M < q; M++) {
    const z = Rt.filter((T) => k.get(T) === M);
    if (!z.length) continue;
    const I = /* @__PURE__ */ new Map();
    for (const T of z) {
      const K = P.get(T);
      I.set(T, K && I.has(K.from[0]) ? I.get(K.from[0]) + H(K.from[0], "out", K.from[1]) - H(T, "in", K.to[1]) : 0);
    }
    for (const T of z) {
      let K = 0;
      for (const nt of y.get(T)) {
        const ct = nt.from[0];
        if (nt === P.get(T) || !I.has(ct) || ct === T) continue;
        const Pe = _.get(ct) + a(ct).w, cn = _.get(T), Ne = z.filter((_t) => _t !== ct && _t !== T && _.get(_t) < cn && _.get(_t) + a(_t).w > Pe);
        if (!Ne.length) continue;
        const rs = I.get(T) + H(T, "in", nt.to[1]), ga = Ne.map((_t) => I.get(_t) - 16), Si = Ne.map((_t) => I.get(_t) + a(_t).h + c.get(_t).h);
        rs > Math.min(...ga) && rs < Math.max(...Si) && (K = Math.max(K, Math.max(...Si) + tt - rs));
      }
      if (!K) continue;
      K = Math.ceil(K / O) * O;
      const Y = /* @__PURE__ */ new Set([T]);
      for (const nt of z) {
        const ct = P.get(nt);
        ct && Y.has(ct.from[0]) && Y.add(nt);
      }
      for (const nt of Y) I.set(nt, I.get(nt) + K);
    }
    const J = Math.min(...I.values()), N = z.map((T) => {
      const K = a(T);
      return { id: T, x: _.get(T) - u(T), dy: I.get(T) - J, w: K.w + u(T) + d(T), h: K.h + c.get(T).h };
    }), D = z.length === 1 && m(z[0]) ? z : [], F = (T) => N.some(
      (K) => at.some((Y) => K.x < Y.x + Y.w + 30 && Y.x < K.x + K.w + 30 && T + K.dy < Y.y + Y.h + (Y.src && D.length ? Math.min(o, s.vgap) : s.vgap) && Y.y < T + K.dy + K.h)
    );
    let U = et;
    const ht = (T, K) => W.get(K).x - (_.get(T) + a(T).w) <= os(T, K), j = D.flatMap((T) => v.get(T).filter((K) => W.has(K.to[0]) && ht(T, K.to[0])).map((K) => ({ id: T, w: K })))[0], V = j && W.get(j.w.to[0]).y + H(j.w.to[0], "in", j.w.to[1]) - H(j.id, "out", j.w.from[1]) - (I.get(j.id) - J);
    if (V !== void 0 && V >= et && !F(V)) U = V;
    else for (; F(U); ) U += O;
    for (const T of N)
      W.set(T.id, { x: T.x + u(T.id), y: U + T.dy }), at.push({ x: T.x, y: U + T.dy - 16, w: T.w, h: T.h + 16, src: m(T.id) });
    et = U;
  }
  return W;
}
function Ih(i, t, e, s) {
  const n = new Map(i.map((p) => [p.id, { ...p, ...s.get(p.id) ?? {} }])), o = [];
  let r = 0, a = 0, c = 0;
  for (const p of t) {
    const h = n.get(p.from[0]), u = n.get(p.to[0]);
    if (!h || !u) continue;
    const y = ut(h, G(e.catalog, h)).find((m) => m.dir === "out" && m.name === p.from[1]), v = ut(u, G(e.catalog, u)).find((m) => m.dir === "in" && m.name === p.to[1]);
    !y || !v || (o.push({ x1: y.x, y1: y.y, x2: v.x, y2: v.y }), r += Math.abs(v.x - y.x) + Math.abs(v.y - y.y), Math.abs(v.y - y.y) > 1 && a++, v.x < y.x && c++);
  }
  let d = 0;
  for (let p = 0; p < o.length; p++)
    for (let h = p + 1; h < o.length; h++) {
      const u = o[p], y = o[h];
      Math.min(u.x2, y.x2) - Math.max(u.x1, y.x1) > 0 && (u.y1 - y.y1) * (u.y2 - y.y2) < 0 && d++;
    }
  return d * 1e3 + c * 500 + a * 40 + r / 10;
}
function Ro(i, t, e, s = [], n) {
  const o = i.filter((f) => f.type !== oe);
  if (o.length < 2) return [];
  const r = new Set(o.map((f) => f.id)), a = new Map(o.map((f) => [f.id, f])), c = t.filter((f) => r.has(f.from[0]) && r.has(f.to[0])), d = (n == null ? void 0 : n.x) ?? Math.min(...i.map((f) => f.x)), p = i.filter((f) => f.type === oe).sort((f, x) => f.y - x.y || f.x - x.x), h = /* @__PURE__ */ new Map();
  let u = (n == null ? void 0 : n.y) ?? Math.min(...i.map((f) => f.y));
  for (const f of p)
    h.set(f.id, { x: it(d, O), y: it(u, O) }), u += gt(G(e.catalog, f), f.params, f.comment).h + 2 * tt;
  p.length && (u += 2 * tt), u = Math.ceil((u - tt) / O) * O + tt;
  const y = new Set(t.map((f) => `${f.to[0]}.${f.to[1]}`)), v = /* @__PURE__ */ new Set(), m = [], g = (f) => new Map([...f].map(([x, $]) => [x, Us(a.get(x), $.x + d, $.y + u, e)]));
  for (const f of Nh) {
    let x = g(Cn(o, c, e, f, y));
    const $ = pa(x);
    if (v.has($)) continue;
    v.add($);
    let w;
    m.push({
      name: f.name,
      result: () => {
        if (!w) {
          const k = p.map((q) => ({ ...q, ...h.get(q.id) }));
          let P = Tn(x, o, c, e, k);
          if (P) {
            const q = g(Cn(o, c, e, f, y, f.vgap)), X = Tn(q, o, c, e, k);
            X < P && ([x, P] = [q, X]);
          }
          if (P) {
            const q = g(Cn(o, c, e, { ...f, ragged: !0 }, y)), X = Tn(q, o, c, e, k);
            X < P && ([x, P] = [q, X]);
          }
          for (const [q, X] of h) x.set(q, X);
          s.length && Hh(x, i, s, e), w = { name: f.name, pos: x, score: Ih(o, c, e, x), left: P };
        }
        return w;
      }
    });
  }
  return m;
}
function Bo(i, t) {
  if (!i.length || !i[0].result().left) return i;
  const e = i.filter((n) => t <= 60 || !n.name.endsWith("compact"));
  let s = e[0];
  for (const n of e)
    if (n.result().left < s.result().left && (s = n), !s.result().left) break;
  return [s, ...i.filter((n) => n !== s)];
}
const pa = (i) => [...i].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), xe = 2 * O;
function Dh(i) {
  return { x: Math.ceil((i.x + xe) / O) * O, y: i.y + ur + O };
}
function jh(i, t, e, s) {
  const n = t.flatMap((a) => {
    const c = e.get(a.id);
    if (!c) return [];
    const d = { ...a, ...c }, p = G(s.catalog, a);
    return [Ft(d, p), ...As(d, p)].filter((h) => !!h);
  });
  if (!n.length) return { width: i.params.width, height: i.params.height };
  const o = Math.max(...n.map((a) => a.x + a.w)) + xe, r = Math.max(...n.map((a) => a.y + a.h)) + xe;
  return {
    width: Math.max(80, Math.ceil((o - i.x) / O) * O),
    height: Math.max(60, Math.ceil((r - i.y) / O) * O)
  };
}
function Hh(i, t, e, s) {
  const n = (c) => {
    const d = G(s.catalog, c);
    return [Ft(c, d), ...As(c, d)].filter((p) => !!p);
  }, o = t.flatMap((c) => i.has(c.id) ? n({ ...c, ...i.get(c.id) }) : []).map((c) => ({ x: c.x - xe, y: c.y - xe, w: c.w + 2 * xe, h: c.h + 2 * xe })), r = e.flatMap(n);
  if (!o.length || !r.length) return;
  const a = (c, d) => !o.some((p) => r.some((h) => Or({ ...p, x: p.x + c, y: p.y + d }, h)));
  for (let c = 0; c < 400; c++) {
    let d = null;
    for (let p = -c; p <= c; p++)
      for (const [h, u] of [[p, -c], [p, c], [-c, p], [c, p]])
        d && Math.hypot(h, u) >= Math.hypot(...d) || a(h * O, u * O) && (d = [h, u]);
    if (d) {
      for (const p of i.values())
        p.x += d[0] * O, p.y += d[1] * O;
      return;
    }
  }
}
function Us(i, t, e, s) {
  const n = ut({ ...i, x: 0, y: 0 }, G(s.catalog, i))[0], o = n ? (n.y % O + O) % O : 0;
  return { x: it(t, O), y: it(e + o, O) - o };
}
function Uh(i, t, e, s, n = []) {
  const o = new Map([...n, ...t].map((h) => [h.id, { ...h, ...i.get(h.id) }])), r = [], a = [];
  for (const h of e) {
    const u = o.get(h.from[0]), y = o.get(h.to[0]), v = u && ut(u, G(s.catalog, u)).find((g) => g.dir === "out" && g.name === h.from[1]), m = y && ut(y, G(s.catalog, y)).find((g) => g.dir === "in" && g.name === h.to[1]);
    v && m && (r.push({ a: v, b: m, net: `${h.from[0]}.${h.from[1]}` }), a.push([h.from[0], h.to[0]]));
  }
  const c = [...o.values()].flatMap((h) => Sr(h, G(s.catalog, h))), d = [...o.values()].map((h) => ({ id: h.id, r: { x: h.x, y: h.y, ...gt(G(s.catalog, h), h.params, h.comment) } })), p = [...o.values()].flatMap(
    (h) => As(h, G(s.catalog, h)).flatMap((u) => u ? [{ id: h.id, r: u }] : [])
  );
  return { routes: Er(r, void 0, c).routes, nets: r.map((h) => h.net), ends: a, bodies: d, texts: p };
}
function Ns(i, t, e, s, n = []) {
  const { routes: o, nets: r, ends: a, bodies: c, texts: d } = Uh(i, t, e, s, n), p = new Map(c.map((m) => [m.id, m.r])), h = [], u = (m) => {
    const g = o[m.n], [f, x] = a[m.n], $ = g[0].y === m.c ? f : g[g.length - 1].y === m.c ? x : void 0;
    return $ === void 0 ? void 0 : p.get($);
  }, y = (m, g, f, x) => {
    if (m.dir === "v") {
      const [P, q] = [g.x + 0.5, Math.min(m.c, g.x) - 0.5];
      return { axis: "x", at: m.c, from: f ? P : q, why: x, alt: { axis: "x", at: m.c, from: f ? q : P, why: x } };
    }
    const $ = u(m), w = Math.min(m.c, g.y), k = (P) => {
      const q = $.x > g.x === P, X = g.x + (q === P ? 0.5 : -0.5);
      return q ? [X, 1 / 0] : [-1 / 0, X];
    };
    return f ? !$ || $.y > g.y + 0.5 ? { axis: "y", at: m.c, from: g.y + 0.5, why: x } : $.y < g.y - 0.5 ? { axis: "y", at: m.c, from: g.y - 0.5, why: x } : { axis: "y", at: m.c, from: $.y - 0.5, xr: k(!0), why: x } : !$ || $.y < w - 0.5 ? { axis: "y", at: m.c, from: w - 0.5, why: x } : $.y > g.y + 0.5 ? { axis: "y", at: m.c, from: g.y + 0.5, why: x } : { axis: "y", at: m.c, from: g.y - 0.5, xr: k(!1), why: x };
  }, v = (m, g) => m.dir === "h" ? m.c > g.y + g.h / 2 : m.c > g.x + g.w / 2;
  for (const m of _l(o, r, a, c, O)) h.push(y(m, m.r, v(m, m.r), `near ${m.id}`));
  for (const m of Cl(o, d)) {
    const g = p.get(m.id);
    h.push(y(m, g, m.dir === "h" ? m.r.y >= g.y + g.h - 0.5 : v(m, g), `text ${m.id}`));
  }
  h.push(...Fh(o, r));
  for (const m of Tl(o)) h.push({ axis: m.dir === "h" ? "y" : "x", at: m.c, from: m.c - 0.5, why: "off raster" });
  if (!h.length)
    for (const m of Nl(o, r)) {
      const g = Math.min(m.corner, m.x) - 0.5;
      h.push({ axis: "x", at: g, from: g, cosmetic: !0, why: "tight" });
    }
  return h;
}
function Fh(i, t) {
  const e = (n) => `${n.dir}${n.c}|${n.lo}|${n.hi}`, s = new Set(Gi(i, t).map(e));
  return Gi(i, t, O).map((n) => {
    const o = n.dir === "v" ? n.c : n.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: s.has(e(n)) || void 0 };
  });
}
const Rs = (i) => i.length + 1e3 * i.filter((t) => t.hard).length, Vh = 60, Wh = 10;
function Tn(i, t, e, s, n = []) {
  let o = 3;
  const r = (y) => `${y.axis}|${y.from}|${y.xr ?? ""}`, a = (y) => `${y.why}|${y.axis}`, c = /* @__PURE__ */ new Set(), d = (y) => new Map([...y].map(([v, m]) => [v, { ...m }])), p = /* @__PURE__ */ new Set();
  let h = { n: 1 / 0, pos: d(i), first: "", kind: "" }, u = 0;
  for (let y = 0; y < Vh; y++) {
    const v = (k) => [...i.values()].some((P) => P[k.axis] > k.from && (!k.xr || P.x > k.xr[0] && P.x < k.xr[1])), m = Ns(i, t, e, s, n).filter((k) => !p.has(r(k)) && (v(k) || k.alt && v(k.alt))), g = m.filter((k) => k.axis === "y").sort((k, P) => k.at - P.at), f = m.filter((k) => k.axis === "x").sort((k, P) => k.at - P.at), x = m.filter((k) => k.hard).sort((k, P) => k.at - P.at)[0] ?? g[0] ?? f[0];
    if (!x) return p.size ? Rs(Ns(i, t, e, s, n)) : 0;
    const $ = m.length + 1e3 * m.filter((k) => k.hard).length;
    if (x.cosmetic && o-- <= 0) {
      if (h.n >= $) return Rs(m);
      for (const [k, P] of h.pos) i.set(k, P);
      return Rs(Ns(i, t, e, s, n));
    }
    const w = x.alt && c.has(a(x)) ? x.alt : x;
    if ($ < h.n)
      h = { n: $, pos: d(i), first: r(x), kind: x.alt && !c.has(a(x)) ? a(x) : "" }, u = 0;
    else if (++u >= Wh) {
      for (const [k, P] of h.pos) i.set(k, { ...P });
      h.kind ? c.add(h.kind) : p.add(h.first), h = { n: 1 / 0, pos: d(i), first: "", kind: "" }, u = 0;
      continue;
    }
    for (const k of i.values()) k[w.axis] > w.from && (!w.xr || k.x > w.xr[0] && k.x < w.xr[1]) && (k[w.axis] += O);
  }
  if (h.n < 1 / 0) for (const [y, v] of h.pos) i.set(y, v);
  return Rs(Ns(i, t, e, s, n));
}
const Bs = ["x", "y", "xa", "xb"];
class Kh {
  constructor(t, e = l("Arrange")) {
    this.pos = t, this.label = e, this.prev = /* @__PURE__ */ new Map(), this.prevWires = /* @__PURE__ */ new Map();
  }
  do(t) {
    for (const [e, s] of this.pos) {
      const n = t.block(e);
      n && (this.prev.set(e, { x: n.x, y: n.y }), n.x = s.x, n.y = s.y);
    }
    this.prevWires.clear();
    for (const e of t.plan.wires)
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && Bs.some((s) => e[s] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(Bs.map((s) => [s, e[s]])));
        for (const s of Bs) delete e[s];
      }
  }
  undo(t) {
    for (const [e, s] of this.prev) {
      const n = t.block(e);
      n && Object.assign(n, s);
    }
    for (const [e, s] of this.prevWires) for (const n of Bs) s[n] !== void 0 && (e[n] = s[n]);
  }
}
class zo {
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
const Lo = 0.2, Io = 4;
class qh {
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
    this.scale = Math.min(Io, Math.max(Lo, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
  }
  /** Fit a world rectangle into a screen area with a margin. */
  fit(t, e, s, n = 40) {
    if (t.w <= 0 || t.h <= 0) {
      this.x = n - t.x, this.y = n - t.y, this.scale = 1;
      return;
    }
    const o = Math.min((e - 2 * n) / t.w, (s - 2 * n) / t.h);
    this.scale = Math.min(Io, Math.max(Lo, Math.min(o, 1.5))), this.x = (e - t.w * this.scale) / 2 - t.x * this.scale, this.y = (s - t.h * this.scale) / 2 - t.y * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const Gh = 14, Xh = 2 * tt;
class Jt {
  constructor(t, e) {
    this.selection = new zo(), this.wireSelection = new zo(), this.hint = "", this.quickAdd = null, this.viewport = new qh(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new fc(t, e), this.history = new gc(this.model), this.sheet = Qt(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), Qt(this.model.plan).some((s) => s.id === this.sheet) || (this.sheet = Qt(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.wireSelection.prune(this.model.plan.wires.map(Ct)), this.emit();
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
    return Zi(e.x, e.y, s.x, s.y);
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
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = xh(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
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
    return ((e = this.view.stand.get(t.id)) == null ? void 0 : e.entry) ?? G(this.model.catalog, t);
  }
  /** The block port behind a shown port (a port of a collapsed area: its area connection's). */
  realPort(t, e, s) {
    return this.view.real.get(Fe(t, e, s)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, s, n) {
    var d;
    const o = this.view, r = o.shown.get(Fe(t, e, s)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
    if (!r) return null;
    let a = ((d = o.stand.get(r.id)) == null ? void 0 : d.block) ?? this.model.block(r.id);
    if (!a) return null;
    n != null && n.ids.has(r.id) && (a = { ...a, x: a.x + n.dx, y: a.y + n.dy });
    const c = ut(a, this.entryOf(a)).find((p) => p.dir === s && p.name === r.port);
    return c ? { ...c, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const s of this.shownBlocks)
      for (const n of ut(s, this.entryOf(s))) {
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
      if (!$t(e)) continue;
      const n = s.stale ? this.typeBase.get(e) ?? s : s;
      this.typeBase.set(e, n);
      const o = uc(n, this.model.plan, t);
      (o.stale ?? []).join() !== (s.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== ot) return;
    const s = { ...e.params, collapsed: !fs(e) }, n = new vs(t, { params: s });
    n.label = fs(e) ? l("Expand area") : l("Collapse area"), this.history.run(n), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return ar(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return Qt(this.model.plan);
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit());
  }
  posKey(t) {
    return t.map((e) => {
      const s = this.model.block(e);
      return `${e}:${s == null ? void 0 : s.x},${s == null ? void 0 : s.y}` + ((s == null ? void 0 : s.type) === ot ? `,${s.params.width}x${s.params.height}${fs(s) ? "c" : ""}` : "");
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
    const t = this.blocks.filter((y) => y.type !== ot && this.selection.has(y.id)), e = this.blocks.filter((y) => y.type === ot && this.selection.has(y.id)), s = ln(this.blocks, this.model.catalog);
    let n, o;
    if (t.length >= 2) {
      const y = this.blocks.filter((v) => v.type !== ot && !this.selection.has(v.id));
      n = t.map((v) => v.id), o = () => this.groupVariants(t, y);
    } else e.length ? (n = [...e.map((y) => y.id), ...qe(this.blocks, this.model.catalog, e.map((y) => y.id))], o = () => this.areasArranged(e, s)) : (n = this.blocks.map((y) => y.id), o = () => this.areasArranged([void 0], s));
    let r = this.arrangeState;
    if (!r || r.key !== this.posKey(n)) {
      const y = o();
      if (!y.length) return null;
      r = { key: "", variants: y, i: -1, shown: /* @__PURE__ */ new Map() };
    }
    const a = (y, v) => (r.shown.get(v) ?? y) !== y;
    let c = r.variants[(r.i + 1) % r.variants.length], d = c.result();
    for (; r.variants.length > 1 && r.i + 1 < r.variants.length && a(c, d.key); )
      r.variants.splice(r.i + 1, 1), c = r.variants[(r.i + 1) % r.variants.length], d = c.result();
    r.i = (r.i + 1) % r.variants.length, r.shown.set(d.key, c);
    const p = l("Arrange ({name})", { name: l(d.name) }), h = [];
    for (const [y, v] of d.sizes) {
      const m = this.model.block(y);
      m && (m.params.width !== v.width || m.params.height !== v.height) && h.push(new vs(y, { params: { ...m.params, ...v } }));
    }
    const u = new Kh(d.pos, p);
    return this.history.run(h.length ? new je([u, ...h], p) : u), r.key = this.posKey(n), this.arrangeState = r, { name: d.name, i: r.i, n: r.variants.length };
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return Bo(Ro(t, this.wires, this.model, e), t.length).map((s) => {
      let n;
      return {
        result: () => {
          if (!n) {
            const o = s.result().pos;
            n = { name: s.name, pos: o, sizes: /* @__PURE__ */ new Map(), key: Do(o, /* @__PURE__ */ new Map()) };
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
    return Array.from({ length: n }, (o, r) => {
      let a;
      return {
        result: () => {
          if (!a) {
            const c = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map();
            for (const p of s) {
              const h = p[r % p.length].result();
              h.pos.forEach((u, y) => c.set(y, u)), h.sizes.forEach((u, y) => d.set(y, u));
            }
            a = { name: s[0][r % s[0].length].name, pos: c, sizes: d, key: Do(c, d) };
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
    const s = this.model.catalog, n = (f) => e.get(f.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((f) => f.type !== ot && n(f)), r = this.blocks.filter((f) => f.type === ot && n(f)), a = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
    for (const f of r) {
      if (fs(f)) {
        const { w: $, h: w } = ks(f.params);
        c.set(f.id, { width: $, height: w });
        continue;
      }
      const x = this.areaVariants(f, e)[0].result();
      x.pos.forEach(($, w) => a.set(w, $)), x.sizes.forEach(($, w) => c.set(w, $));
    }
    const d = /* @__PURE__ */ new Map();
    for (const f of r) for (const x of qe(this.blocks, s, [f.id])) d.set(x, f.id);
    const p = new Map(s), h = r.map((f) => {
      const x = this.blocks.filter((k) => e.get(k.id) === f.id && (re.test(k.type) || ae.test(k.type))).map((k) => ({ ...k, ...a.get(k.id) })), $ = this.view.stand.get(f.id), w = $ ? { ...$, entry: { ...$.entry, box: { ...$.entry.box, h: Math.max($.entry.box.h, c.get(f.id).height) } } } : $h(f, c.get(f.id), x, s);
      return p.set(w.entry.type, w.entry), w.block;
    }), u = (f, x) => {
      var $;
      return x.test((($ = this.model.block(f)) == null ? void 0 : $.type) ?? "") && e.get(f) === d.get(f) ? f : "";
    }, y = [];
    for (const f of this.wires) {
      const x = d.get(f.from[0]), $ = d.get(f.to[0]);
      x && x === $ || y.push({ ...f, from: x ? [x, u(f.from[0], ae)] : f.from, to: $ ? [$, u(f.to[0], re)] : f.to });
    }
    const v = (f) => {
      const x = /* @__PURE__ */ new Map();
      for (const w of o) {
        const k = (f == null ? void 0 : f.get(w.id)) ?? w;
        x.set(w.id, { x: k.x, y: k.y });
      }
      for (const w of r) {
        const k = (f == null ? void 0 : f.get(w.id)) ?? w, P = k.x - w.x, q = k.y - w.y;
        x.set(w.id, { x: w.x + P, y: w.y + q });
        for (const [X, mt] of d) {
          if (mt !== w.id) continue;
          const Rt = a.get(X) ?? this.model.block(X);
          x.set(X, { x: Rt.x + P, y: Rt.y + q });
        }
      }
      const $ = new Map(c);
      if (t) {
        const w = r.map((k) => ({ ...k, params: { ...k.params, ...c.get(k.id) } }));
        $.set(t.id, jh(t, [...o, ...w], x, this.model));
      }
      return { pos: x, sizes: $ };
    }, m = [...o, ...h], g = Bo(Ro(m, y, { catalog: p }, [], t && Dh(t)), m.length);
    return g.length ? g.map((f) => {
      let x;
      return { name: f.name, result: () => x ?? (x = v(f.result().pos)) };
    }) : [{ name: "Signal flow", result: () => v() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var s;
    const t = this.model.plan, e = t.blocks.filter((n) => n.sheet !== Dt(t, n));
    (s = t.sheets) != null && s.length || this.history.run(new ls(this.sheets)), e.length && this.history.run(new ji(e.map((n) => n.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = tl(this.model.plan), s = [...this.sheets, { id: e, name: t || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new ls(s, l("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var n;
    const s = e.trim();
    return !s || ((n = this.sheets.find((o) => o.id === t)) == null ? void 0 : n.name) === s ? !1 : (this.history.run(new ls(this.sheets.map((o) => o.id === t ? { ...o, name: s } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var n;
    const e = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (e.blocks.some((o) => Dt(e, o) === t)) return l("Sheet is not empty");
    const s = this.sheets[0].id;
    return this.history.run(new ls(this.sheets.filter((o) => o.id !== t), l("Delete sheet"))), this.sheet === t && this.setSheet(((n = this.sheets[0]) == null ? void 0 : n.id) ?? s), null;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const s = [...this.sheets], n = s.findIndex((r) => r.id === t), o = n + e;
    n < 0 || o < 0 || o >= s.length || ([s[n], s[o]] = [s[o], s[n]], this.pinSheets(), this.history.run(new ls(s, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  moveSelectionToSheet(t) {
    const e = new Set(this.selection.list());
    if (!e.size || t === this.sheet) return null;
    const s = el(this.model.plan, e, t);
    return s.length ? l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: s.length }) : (this.pinSheets(), this.history.run(new ji([...e], t)), this.setSheet(t), this.selection.set([...e]), this.emit(), null);
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const s of t) s.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, s = this.detachedWire, n = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, r = t.kind === "side" ? t : null, a = [
      this.model.version,
      e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : "",
      s ? Ct(s) : "",
      n ? `${n.net}:${n.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      r ? `${r.key}:${r.side}:${r.x}` : "",
      this.sheet
    ].join("|");
    if (a === this.layoutKey) return this.layoutCache;
    const c = (v) => e != null && e.ids.has(v.id) ? { ...v, x: v.x + e.dx, y: v.y + e.dy } : v, d = [];
    for (const v of this.wires) {
      if (s && ne(v, s)) continue;
      const m = this.shownPort(v.from[0], v.from[1], "out", e), g = this.shownPort(v.to[0], v.to[1], "in", e);
      if (!m || !g) continue;
      const f = We(v.from);
      d.push({
        wire: v,
        key: Ct(v),
        net: f,
        type: te(this.model, v.from[0], v.from[1], "out"),
        from: m,
        a: m,
        b: g,
        x: n && n.net === f ? n.x : v.x,
        y: o && o.key === Ct(v) ? o.y : v.y,
        xa: r && r.side === "a" && r.key === Ct(v) ? r.x : v.xa,
        xb: r && r.side === "b" && r.key === Ct(v) ? r.x : v.xb
      });
    }
    const p = this.shownBlocks.flatMap((v) => Sr(c(v), this.entryOf(v))), { routes: h, junctions: u } = Er(d, void 0, p), y = new Map(d.map((v) => [v.net, v.type]));
    return this.layoutKey = a, this.layoutCache = {
      lines: d.map(({ wire: v, key: m, net: g, type: f, from: x }, $) => ({ wire: v, key: m, net: g, type: f, from: x, pts: h[$] })),
      junctions: u.map((v) => ({ ...v, type: y.get(v.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture;
    if (t.kind !== "wire" || !t.moved) return null;
    const e = this.wireTarget(t), s = e ? wn(this.model, t.fixed, e.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (e == null ? void 0 : e.at) ?? this.viewport.toWorld(t.cursor),
      type: te(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(s != null && s.ok),
      reason: s && !s.ok ? s.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = this.viewport.toWorld(t.cursor), n = Gh / this.viewport.scale;
    let o = null, r = n;
    for (const d of this.shownPorts(e)) {
      const p = Math.hypot(d.x - s.x, d.y - s.y);
      p <= r && (r = p, o = d);
    }
    if (o) return { port: o, at: o };
    if (e !== "out") return null;
    let a = null, c = n / 2;
    for (const d of this.layout().lines) {
      const { d: p, q: h } = Xi(s, d.pts);
      p <= c && (c = p, a = { port: d.from, at: h });
    }
    return a;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = [];
    for (const n of this.shownPorts(e)) s.push({ ...n, ok: wn(this.model, t.fixed, n, t.detached).ok });
    return s;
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
        const { w: r, h: a } = ks(o.params);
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
    if (n || this.wireSelection.clear(), t.kind === "block") {
      if (this.selection.click(t.id, n), this.selection.has(t.id)) {
        const o = this.selection.list(), r = [...qe(this.blocks, this.model.catalog, o)].filter((a) => !this.selection.has(a));
        this.gesture = { kind: "move", start: e, dx: 0, dy: 0, ids: [...o, ...r], grab: t.id };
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
    const s = this.gesture, n = e.alt ? tt : O;
    if (s.kind === "pan")
      this.viewport.pan(t.x - s.last.x, t.y - s.last.y), s.last = t;
    else if (s.kind === "move") {
      const o = (t.x - s.start.x) / this.viewport.scale, r = (t.y - s.start.y) / this.viewport.scale, a = this.model.block(s.grab), c = a && !e.alt ? Us(a, a.x + o, a.y + r, this.model) : null;
      s.dx = c ? c.x - a.x : it(o), s.dy = c ? c.y - a.y : it(r);
    } else if (s.kind === "marquee")
      s.end = t;
    else if (s.kind === "resize")
      s.w = Math.max(80, it(s.w0 + (t.x - s.start.x) / this.viewport.scale)), s.h = Math.max(60, it(s.h0 + (t.y - s.start.y) / this.viewport.scale));
    else if (s.kind === "wire")
      s.cursor = t, s.moved || (s.moved = Math.hypot(t.x - s.start.x, t.y - s.start.y) > 3);
    else if (s.kind === "wirePress") {
      if (Math.hypot(t.x - s.start.x, t.y - s.start.y) <= 3) return;
      this.dragFromWire(s, t);
    } else if (s.kind === "bus")
      s.x = it(s.x0 + (t.x - s.start.x) / this.viewport.scale, n);
    else if (s.kind === "lane")
      s.y = it(s.y0 + (t.y - s.start.y) / this.viewport.scale, n);
    else if (s.kind === "side")
      s.x = it(s.x0 + (t.x - s.start.x) / this.viewport.scale, n);
    else
      return;
    this.emit();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new kn(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new hs(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new hs(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new ao(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), n = Zi(e.x, e.y, s.x, s.y);
      if (n.w > 0 || n.h > 0) {
        const o = new Set(this.shownBlocks.map((r) => r.id));
        this.selection.set(this.model.blocksIn(n).filter((r) => o.has(r)), t.additive);
      }
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(t, e, s, n) {
    ({ id: t, port: e } = this.realPort(t, e, s));
    const o = this.shownPort(t, e, s);
    if (!o) return;
    const r = s === "in" ? jr(this.model, t, e) : void 0;
    let a = o;
    r && (a = this.shownPort(r.from[0], r.from[1], "out") ?? a), this.gesture = { kind: "wire", fixed: a, detached: r, start: n, cursor: n, moved: !1 }, this.hint = "", this.emit();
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: s.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = it(o + (e.x - t.start.x) / this.viewport.scale, O));
      return;
    }
    this.wireSelection.clear();
    const n = Xi(this.viewport.toWorld(t.start), s.pts).q;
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
    return !e || !t ? !1 : (this.history.run(new kn(e.net, it(e.x + t, Math.abs(t) < O ? tt : O))), !0);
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
    return !e || !t ? !1 : (this.history.run(new hs(e.key, "y", it(e.y + t, Math.abs(t) < O ? tt : O))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => Ct(e) === t && e.y !== void 0) && this.history.run(new hs(t, "y", void 0));
  }
  /** Grips on both vertical segments of the single selected backward wire (a = source side, b = target side). */
  sideHandles() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return [];
    const e = this.layout().lines.find((n) => n.key === t[0]);
    if (!e || e.pts.length !== 6 || e.pts[2].y !== e.pts[3].y) return [];
    const s = (n, o, r) => ({ key: e.key, side: n, x: o.x, y: (o.y + r.y) / 2, len: Math.abs(r.y - o.y) });
    return [s("a", e.pts[1], e.pts[2]), s("b", e.pts[3], e.pts[4])].filter((n) => n.len >= 12);
  }
  /** Reset one vertical segment of a backward wire to its automatic position. */
  resetSide(t, e) {
    const s = e === "a" ? "xa" : "xb";
    this.model.plan.wires.some((n) => Ct(n) === t && n[s] !== void 0) && this.history.run(new hs(t, s, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => We(e.from) === t && e.x !== void 0) && this.history.run(new kn(t, void 0));
  }
  finishWire(t) {
    if (!t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new ge([t.detached], [], l("Delete wire")));
      return;
    }
    const s = wn(this.model, t.fixed, e.port, t.detached);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    const n = [t.detached, s.replaces].filter((o) => !!o);
    this.history.run(new ge(n, [s.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(t, e) {
    return te(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new bc(t, e)), !0);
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
    const s = e && this.model.block(e.id), n = this.model.catalog.get(t), o = s && ut(s, G(this.model.catalog, s)).find((u) => u.dir === "out" && u.name === e.port), r = s && te(this.model, s.id, e.port, "out"), a = n && r && Zr(n, {}, r);
    if (!o || !n || !a) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(t, 0, 0), d = this.blocks.filter((u) => u.type !== ot).flatMap((u) => [Ft(u, G(this.model.catalog, u)), ...As(u, G(this.model.catalog, u))]).filter((u) => !!u);
    Object.assign(c, Uc(c, n, a, o, gt(n, c.params), d)), this.placeOnSheet([c]);
    const p = { from: [s.id, e.port], to: [c.id, a] }, h = Dr(this.model, We(p.from));
    return h !== void 0 && (p.x = h), this.history.run(new je([new Js([c]), new ge([], [p])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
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
    return Object.assign(n, Us(n, s.x, s.y, this.model)), this.placeOnSheet([n]), this.history.run(new Js([n])), this.selection.set([n.id]), this.offerNext(n.id), this.emit(), n.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var n;
    const e = this.model.block(t), s = e && Object.keys(((n = G(this.model.catalog, e)) == null ? void 0 : n.outputs) ?? {})[0];
    this.quickAdd = s ? { id: t, port: s } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((n) => t.has(Ct(n)));
    if (!this.selection.size && !e.length) return;
    const s = [];
    e.length && s.push(new ge(e, [], l("Delete wires"))), this.selection.size && s.push(new Ir(this.selection.list())), this.history.run(s.length === 1 ? s[0] : new je(s, l("Delete"))), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((s) => Ct(s) === t);
    e.length && (this.history.run(new ge(e, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, s = [], n) {
    const o = this.model.block(t);
    if (!o) return !1;
    const r = n ? Fd(this.model, t, e, n) : null;
    r && (e = r.patch);
    const a = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (a !== void 0 && Lr(this.model, t, a)) return !1;
    const c = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(o.params)) && (e.comment === void 0 || e.comment === (o.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(o.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(o.hand ?? {})) && (e.retain === void 0 || e.retain === (o.retain !== !1)) && (e.neg === void 0 || JSON.stringify(e.neg) === JSON.stringify(o.neg ?? [])), d = [];
    if (c || d.push(new vs(t, e)), r && (r.remove.length || r.add.length) && d.push(new ge(r.remove, r.add)), a !== void 0 && d.push(new yc(t, a)), s.length && d.push(new ol(s)), !d.length) return !1;
    const p = a !== void 0 && this.selection.has(t);
    return this.history.run(d.length === 1 ? d[0] : new je(d, s.length ? l("Rename reference") : l("Properties"))), p && this.selection.set([a], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, s) {
    const n = this.model.block(t);
    if (!n || (s === void 0 ? !(e in n.params) : n.params[e] === s)) return !1;
    const o = Mc(this.model, t, e, s);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const s = Ec(this.model, t, e);
    return s ? (this.history.run(s), !0) : !1;
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(t) {
    const e = oh(jn(this.model.plan), t);
    return Object.keys(e).length && this.history.run(new rh(t)), e;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, s = Object.fromEntries(Object.entries(t).filter(([n, o]) => n === "group" ? (e[n] ?? "") !== o : e[n] !== o));
    return Object.keys(s).length ? (this.history.run(new Ac(s)), !0) : !1;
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
    this.selection.size && this.history.run(new ao(this.selection.list(), t * tt, e * tt));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, ha(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const s = this.viewport.toWorld(e ?? { x: 200, y: 150 }), n = To(this.model, { blocks: t.blocks, wires: t.wires }, it(s.x), it(s.y));
    if (!n.blocks.length) return [];
    const o = n.blocks.find((c) => c.type !== ot && c.type !== oe) ?? n.blocks[0], r = Us(o, o.x, o.y, this.model);
    for (const c of n.blocks)
      c.x += r.x - o.x, c.y += r.y - o.y;
    n.label = l("Snippet “{name}”", { name: t.name }), this.placeOnSheet(n.blocks), this.history.run(n);
    const a = n.blocks.map((c) => c.id);
    return this.selection.set(a), this.emit(), a;
  }
  paste(t) {
    const e = typeof t == "string" ? Ch(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = Xh * this.pasteCount, n = To(this.model, e, s, s);
    return n.blocks.length ? (this.placeOnSheet(n.blocks), this.history.run(n), this.selection.set(n.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  fit(t, e) {
    this.viewport.fit(this.model.bounds(), t, e), this.emit();
  }
}
const Do = (i, t) => pa(i) + [...t].map(([e, s]) => `;${e}=${s.width}x${s.height}`).join("");
var Jh = Object.defineProperty, ns = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && Jh(t, e, n), n;
};
let jo = null;
function Ho() {
  return jo ?? (jo = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([i, t]) => ({
    uPlot: i.default ?? i,
    css: t.default
  }))), jo;
}
const Uo = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"], Zh = 0.8, wi = class wi extends kt {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), Ho().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), (t = this.resize) == null || t.disconnect(), (e = this.plot) == null || e.destroy(), this.plot = void 0, cancelAnimationFrame(this.frame);
  }
  updated(t) {
    var s;
    const e = JSON.stringify([this.keys, this.keys.map((n) => this.labels[n] ?? n), this.loaded]);
    this.result !== this.built.result || e !== this.built.sig || this.keys.length && !this.plot ? (this.built = { result: this.result, sig: e }, this.build()) : t.has("cursor") && !this.hovering && ((s = this.plot) == null || s.redraw(!1, !1));
  }
  fit() {
    const t = this.renderRoot.querySelector(".box");
    this.plot && t && this.plot.setSize(this.size(t));
  }
  size(t) {
    var s, n;
    const e = ((n = (s = this.plot) == null ? void 0 : s.root.querySelector(".u-legend")) == null ? void 0 : n.offsetHeight) ?? 24;
    return { width: Math.max(200, t.clientWidth), height: Math.max(80, this.clientHeight - e - 8) };
  }
  async build() {
    var g;
    const t = ++this.token;
    (g = this.plot) == null || g.destroy(), this.plot = void 0;
    const e = this.result, s = this.renderRoot.querySelector(".box");
    if (!e || !this.keys.length || !s || !this.loaded) return;
    const { uPlot: n, css: o } = await Ho();
    if (t !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const f = document.createElement("style");
      f.textContent = o, this.renderRoot.prepend(f);
    }
    const r = cd(e, this.keys), a = r.bool.filter(Boolean).length;
    let c = 0;
    const d = r.bool.map((f) => f ? c++ : -1), p = [r.x, ...r.ys.map((f, x) => r.bool[x] ? f.map(($) => $ === null ? null : $ * Zh + d[x]) : f)], h = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", u = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", y = { stroke: h, grid: { stroke: u, width: 1 }, ticks: { stroke: u, width: 1 } }, v = r.bool.some((f) => !f), m = {
      ...this.size(s),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, a)] } },
      axes: [
        { ...y, values: (f, x) => dd(x, (f.scales.x.max ?? 0) - (f.scales.x.min ?? 0), Ai()) },
        { ...y, scale: "y", show: v, size: 50 },
        { ...y, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (f, x) => x === null ? "" : new Date(x * 1e3).toLocaleString(Ai()) },
        ...this.keys.map((f, x) => ({
          label: this.labels[f] ?? f,
          scale: r.bool[x] ? "b" : "y",
          stroke: Uo[x % Uo.length],
          width: 1.6,
          paths: n.paths.stepped({ align: 1 }),
          value: ($, w, k, P) => P === null ? "–" : Ue(r.bool[x] ? r.ys[x][P] === null ? null : r.ys[x][P] === 1 : r.ys[x][P])
        }))
      ],
      cursor: { drag: { x: !0, y: !1 }, points: { size: 6 } },
      legend: { live: !0 },
      hooks: {
        setCursor: [
          (f) => {
            const x = f.cursor.left ?? -1;
            if (this.hovering = x >= 0, x < 0) return;
            const $ = f.posToVal(x, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(
              () => this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: $ }, bubbles: !0, composed: !0 }))
            );
          }
        ],
        draw: [
          (f) => {
            if (this.hovering || !this.cursor) return;
            const x = f.valToPos(this.cursor, "x", !0);
            if (x < f.bbox.left || x > f.bbox.left + f.bbox.width) return;
            const $ = f.ctx;
            $.save(), $.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63", $.setLineDash([4, 3]), $.lineWidth = 1.2 * devicePixelRatio, $.beginPath(), $.moveTo(x, f.bbox.top), $.lineTo(x, f.bbox.top + f.bbox.height), $.stroke(), $.restore();
          }
        ]
      }
    };
    this.plot = new n(m, p, s), this.plot.over.addEventListener("dblclick", () => {
      var f;
      return (f = this.plot) == null ? void 0 : f.setScale("x", { min: e.t0, max: e.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? b`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? b`<div class="box"></div>` : b`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
wi.styles = At`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let qt = wi;
ns([
  L({ attribute: !1 })
], qt.prototype, "result");
ns([
  L({ attribute: !1 })
], qt.prototype, "keys");
ns([
  L({ attribute: !1 })
], qt.prototype, "labels");
ns([
  L({ type: Number })
], qt.prototype, "cursor");
ns([
  C()
], qt.prototype, "loaded");
ns([
  C()
], qt.prototype, "failed");
customElements.define("yaac-trend", qt);
function ua(i) {
  return i.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function li(i, t) {
  const e = new Set(t);
  if (!e.has(i)) return i;
  for (let s = 2; ; s++) if (!e.has(`${i}_${s}`)) return `${i}_${s}`;
}
function Fo(i, t) {
  const e = structuredClone(i);
  return e.id = li(`${i.id}_copy`, t), e.name = l("{name} (copy)", { name: i.name || i.id }), e.rev = 0, e.enabled = !1, e;
}
const ci = "yaac-plan";
function Yh(i, t) {
  const e = new Map(t.map((r) => [r.id, r])), s = [], n = /* @__PURE__ */ new Set(), o = (r) => {
    for (const a of r) {
      if (!$t(a.type)) continue;
      const c = a.type.slice(de.length), d = e.get(c);
      !d || n.has(c) || (n.add(c), o(d.blocks), s.push(d));
    }
  };
  return o(i), s;
}
function Qh(i, t = []) {
  const { rev: e, enabled: s, ...n } = structuredClone(i);
  n.blocks = ro(n.blocks);
  const o = Yh(i.blocks, t).map(({ id: r, name: a, desc: c, inputs: d, outputs: p, blocks: h, wires: u }) => ({ id: r, name: a, desc: c, inputs: d, outputs: p, blocks: ro(h), wires: u }));
  return JSON.stringify({ kind: ci, plan: n, ...o.length ? { types: o } : {} }, null, 2);
}
function tp(i) {
  try {
    const t = JSON.parse(i);
    return (t == null ? void 0 : t.kind) !== ci || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, blocks: Jn(e.blocks), desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function Vo(i, t) {
  const e = (s) => JSON.stringify([s.inputs, s.outputs, s.blocks, s.wires]);
  return e(i) === e(t);
}
function ep(i, t, e) {
  const s = (n) => {
    for (const o of n) {
      if (!$t(o.type)) continue;
      const r = e.get(o.type.slice(de.length));
      r && (o.type = Se(r));
    }
  };
  s(i.blocks);
  for (const n of t)
    s(n.blocks), n.id = e.get(n.id) ?? n.id;
}
function sp(i) {
  return `yaac_${ua(i.id)}.json`;
}
function np(i, t) {
  let e;
  try {
    e = JSON.parse(i);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const s = e, n = s && typeof s == "object" && s.kind === ci ? s.plan : s;
  if (!n || typeof n != "object" || !Array.isArray(n.blocks) || !Array.isArray(n.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = ua(typeof n.id == "string" && n.id ? n.id : String(n.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 3 },
    ...n,
    blocks: Jn(n.blocks),
    id: li(o, t),
    name: typeof n.name == "string" ? n.name : o,
    rev: 0,
    enabled: !1
  };
}
function ip(i) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const s of i) {
    const n = String(((e = s.params) == null ? void 0 : e.entity_id) ?? "").trim();
    n.includes(".") && (t.get(n) ?? t.set(n, []).get(n)).push(s.id);
  }
  return t;
}
const op = (i) => i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function fa(i) {
  return [...i.message ?? [], i.exception ?? ""].join(`
`);
}
function rp(i, t) {
  const e = ip(t);
  if (!e.size) return [];
  const s = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${op(o)}(?![\\w])`)]), n = [];
  for (const o of i) {
    const r = fa(o), a = s.filter(([, c]) => c.test(r)).map(([c]) => c);
    a.length && n.push({ entry: o, entities: a, blocks: [...new Set(a.flatMap((c) => e.get(c)))] });
  }
  return n.sort((o, r) => r.entry.timestamp - o.entry.timestamp);
}
function ap(i, t) {
  return i.filter((e) => e.entry.timestamp > t).length;
}
function lp(i) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const s of i) {
    const n = s.entry.level.toUpperCase();
    (!e || t.indexOf(n) < t.indexOf(e)) && (e = n);
  }
  return e;
}
const cp = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error"], ma = 2e3;
function zs(i, t, e = ma) {
  if (!t.length) return i;
  const s = /* @__PURE__ */ new Map();
  for (const o of i) s.set(o.seq, o);
  for (const o of t) s.set(o.seq, o);
  const n = [...s.values()].sort((o, r) => o.seq - r.seq);
  return n.length > e ? n.slice(n.length - e) : n;
}
const dp = { plan: "", entity: "", kinds: [] };
function hp(i, t) {
  const e = new Set(t.kinds), s = [];
  for (let n = i.length - 1; n >= 0; n--) {
    const o = i[n];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || s.push(o);
  }
  return s;
}
function pp(i) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const s of i)
    s.plan && t.add(s.plan), s.entity && e.add(s.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class up {
  constructor(t = ma) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = zs([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = zs(this.held, t.entries, this.max) : this.entries = zs(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = zs(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function fp(i) {
  return i.kind === "write_failed" || i.kind === "block_error" || i.kind === "plan" && i.text.startsWith("error") ? "error" : i.kind === "write_blocked" || i.kind === "plan" && i.text.startsWith("fallback") ? "warning" : "";
}
function zt(i) {
  return i == null ? "–" : typeof i == "boolean" ? l(i ? "on" : "off") : String(typeof i == "number" ? Math.round(i * 1e3) / 1e3 : i);
}
function mp(i) {
  const t = i.indexOf(":"), e = t < 0 ? i : i.slice(0, t), s = t < 0 ? "" : i.slice(t + 1);
  switch (e) {
    case "entity":
      return l("{id} changed", { id: s });
    case "timer":
      return l("timer of {id}", { id: s });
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
      return l("page reference {id}", { id: s });
    case "forecast":
      return l("forecast of {id}", { id: s });
    case "net":
      return l("answer to {id}", { id: s });
    case "":
      return "";
    default:
      return i;
  }
}
function Wo(i) {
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
function Ko(i) {
  const t = i.indexOf(":"), e = t < 0 ? i : i.slice(0, t), s = t < 0 ? "" : i.slice(t + 1).trim(), o = {
    started: l("started"),
    stopped: l("stopped"),
    deleted: l("deleted"),
    promoted: l("now the last working version"),
    error: l("stopped with an error"),
    fallback: l("runs its last working version")
  }[e] ?? e;
  return s ? `${o}: ${s}` : o;
}
function yp(i) {
  const t = `${zt(i.old)} → ${zt(i.new)}`, e = i.block ? i.port ? `${i.block}.${i.port}` : i.block : "";
  switch (i.kind) {
    case "write":
      return l("{entity}: {change}", { entity: i.entity, change: t });
    case "write_blocked":
      return l("{entity}: {value} not written (write protection)", { entity: i.entity, value: zt(i.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: i.entity, value: zt(i.new), error: i.text });
    case "hand":
      return i.new === null || i.new === void 0 ? l("{target}: manual mode off", { target: e }) : l("{target}: manual {value}", { target: e, value: zt(i.new) });
    case "force":
      return i.new === null || i.new === void 0 ? l("{target}: released", { target: e }) : l("{target}: forced to {value}", { target: e, value: zt(i.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: e, what: i.text, rev: zt(i.new) });
    case "plan":
      return i.new !== null && i.new !== void 0 ? `${Ko(i.text)} (rev ${zt(i.new)})` : Ko(i.text);
    case "save":
      return i.text === "type" ? l("block type {id} saved (rev {rev})", { id: i.block, rev: zt(i.new) }) : l("saved (rev {rev})", { rev: zt(i.new) });
    case "block_error":
      return l("{target}: {error}", { target: e, error: i.text });
    default:
      return i.text;
  }
}
function qo(i) {
  return i.plan ? { plan: i.plan, block: i.block ? i.block.split("/")[0] : "" } : null;
}
function Fs(i) {
  const t = i.trim();
  return t === Ht ? "" : t;
}
function Qs(i) {
  var t;
  return ((t = i.group) == null ? void 0 : t.trim()) || Ht;
}
function Go(i, t) {
  return Qs(i) === (t.trim() || Ht) ? null : Fs(t);
}
function gp(i, t, e) {
  return !e.trim() || Qs({ group: e }) === t ? [] : i.filter((s) => Qs(s) === t).map((s) => s.id);
}
function vp(i) {
  var t, e;
  if (i.kind === "plan") {
    const { plan: s, current: n, saved: o, online: r } = i;
    return [
      { action: "open", label: "Open", disabled: n },
      { action: "rename", label: "Rename" },
      { action: "settings", label: "Plan settings…", disabled: r && n },
      o ? { action: "versions", label: "Versions…" } : null,
      null,
      { action: "duplicate", label: "Create copy" },
      { action: "export", label: "Export as JSON", disabled: !o && !n },
      o ? s.enabled ? { action: "disable", label: "Disable" } : { action: "enable", label: "Enable" } : null,
      null,
      { action: "delete", label: o ? "Delete" : "Discard", danger: !0, disabled: r && n }
    ].filter((a, c, d) => a !== null || c > 0 && d[c - 1] !== null);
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
    { action: "rename-group", label: "Rename group", disabled: i.group === Ht }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
const Vs = ["auto", "light", "dark"], ya = "yaac-theme";
function bp(i, t, e) {
  return i !== "auto" ? i : t ?? e ? "dark" : "light";
}
function xp(i) {
  return Vs[(Vs.indexOf(i) + 1) % Vs.length];
}
function $p() {
  try {
    const i = localStorage.getItem(ya);
    return Vs.includes(i) ? i : "auto";
  } catch {
    return "auto";
  }
}
function wp(i) {
  try {
    localStorage.setItem(ya, i);
  } catch {
  }
}
const kp = At`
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
var Sp = Object.defineProperty, Q = (i, t, e, s) => {
  for (var n = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (n = r(t, e, n) || n);
  return n && Sp(t, e, n), n;
};
const us = "\0new", Mp = /* @__PURE__ */ new Set(), Xo = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function Jo(i) {
  return i ? i.status === "fallback" && i.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: i.fallback_rev })}
${bt(i.error ?? "")}` : bt(i.error ?? "") : "";
}
const Ep = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, ki = class ki extends kt {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = $p(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simFrom = "now", this.simAt = "", this.btLimit = td(localStorage.getItem("yaac-btlimit")), this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.dropSheet = "", this.navCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = dp, this.evVersion = 0, this.tail = new up(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate();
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
    this.hass && Sa(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new Ja(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", bp(this.themeMode, (n = (s = this.hass) == null ? void 0 : s.themes) == null ? void 0 : n.darkMode, !!((o = this.media) != null && o.matches)));
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = Oi(this.catalog);
    for (const s of this.catalog) (t = this.editor) == null || t.model.catalog.set(s.type, s);
    (e = this.editor) == null || e.syncStale(), this.snippets = hn(this.snippets);
  }
  toggleTheme() {
    this.themeMode = xp(this.themeMode), wp(this.themeMode);
  }
  async init() {
    try {
      this.catalog = Oi(await this.api.catalog()), this.loadCodePolicy(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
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
      this.snippets = hn(await this.api.snippets());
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
    this.catalog = pc(this.catalog, this.blockTypes);
    const t = (e = this.editor) == null ? void 0 : e.model.catalog;
    if (t) {
      for (const s of [...t.keys()]) $t(s) && t.delete(s);
      for (const s of this.catalog) $t(s.type) && t.set(s.type, s);
      this.editor.syncStale(), this.requestUpdate();
    }
  }
  /** Save the selected blocks as a snippet (same name = overwrite after confirm). */
  async saveSnippet() {
    var r;
    const t = this.editor, e = (t == null ? void 0 : t.selection.list()) ?? [];
    if (!t || !e.length) return this.notify(l("Select blocks first"), "error");
    const s = (r = prompt(l("Snippet from {n} blocks – name:", { n: e.length }), "")) == null ? void 0 : r.trim();
    if (!s) return;
    const n = this.snippets.find((a) => !a.builtin && a.name.toLowerCase() === s.toLowerCase());
    if (n && !confirm(l("Overwrite snippet “{name}”?", { name: n.name }))) return;
    const o = Th(t.model, e, s, (n == null ? void 0 : n.id) ?? Ph(s, this.snippets.map((a) => a.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = hn(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: s }));
    } catch (a) {
      this.fail(a);
    }
  }
  insertSnippet(t) {
    var r;
    const e = this.editor, s = this.snippets.find((a) => a.id === t);
    if (!e || !s || this.live) return;
    const n = (r = this.renderRoot.querySelector("yaac-canvas")) == null ? void 0 : r.getBoundingClientRect(), o = e.insertSnippet(s, n ? { x: n.width / 3, y: n.height / 3 } : void 0);
    this.snippetInserted(s.name, o);
  }
  /** Toast after inserting a snippet: how many blocks still need an entity. */
  snippetInserted(t, e) {
    const s = this.editor;
    if (!s || !e.length) return;
    const n = e.map((r) => s.model.block(r)).filter((r) => r !== void 0), o = Oc(n, s.model.catalog);
    this.notify(
      o ? l("Snippet “{name}” inserted – pick entities for {n} marked blocks", { name: t, n: o }) : l("Snippet “{name}” inserted – wire its inputs/outputs", { name: t })
    );
  }
  async deleteSnippet(t) {
    const e = this.snippets.find((s) => s.id === t);
    if (!(!e || !confirm(l("Delete snippet “{name}” permanently?", { name: e.name }))))
      try {
        await this.api.deleteSnippet(t), this.snippets = await this.api.snippets();
      } catch (s) {
        this.fail(s);
      }
  }
  /** Click on a reference target label: open the counterpart (another sheet or plan). */
  async jumpRef(t) {
    const e = this.editor, s = e && lr(e.refs, e.model.plan).get(t), n = s == null ? void 0 : s.targets[0];
    if (!e || !n) return this.notify(l("No counterpart for this reference"), "error");
    if (n.plan_id !== e.model.plan.id && e.history.dirty && !this.live)
      return this.notify(l("Unsaved changes: save first"), "error");
    await this.gotoSheet(n.plan_id, n.sheet, n.block_id);
  }
  setEditor(t) {
    var e;
    this.typeEdit = null, this.closeRevision(), this.stopLive(), (e = this.unsub) == null || e.call(this), this.dialog = null, t.serverRefs = this.refs;
    try {
      t.history.persist(new wa(t.model.plan.id, localStorage));
    } catch {
    }
    this.editor = t, this.unsub = t.onChange(() => this.requestUpdate()), this.updateComplete.then(() => {
      var s;
      return (s = this.canvas) == null ? void 0 : s.fit();
    });
  }
  async open(t) {
    var n;
    if ((n = this.editor) != null && n.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const e = await this.api.getPlan(t), s = !!this.live && !this.sim;
    this.setEditor(new Jt(e, fe(this.catalog))), this.notify(""), s && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var s;
    (s = this.editor) != null && s.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new Jt(t, fe(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(Fo(t.model.toJSON(), this.plans.map((e) => e.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([Qh(t, this.blockTypes)], { type: "application/json" })), s = document.createElement("a");
    s.href = e, s.download = sp(t), s.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var s;
      const e = (s = t.files) == null ? void 0 : s[0];
      if (e)
        try {
          const n = await e.text(), o = np(n, this.plans.map((p) => p.id)), r = tp(n), a = await this.importTypes(o, r), c = io(o.blocks, r), d = a ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: a }) : l("“{name}” imported – save to create it", { name: o.name });
          this.loadUnsaved(o, c.length ? `${d}. ${l("Contains Python code blocks ({ids}) – read their code before you enable the plan.", { ids: c.join(", ") })}` : d);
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
    const s = new Map(this.blockTypes.map((a) => [a.id, a])), n = /* @__PURE__ */ new Set([...s.keys(), ...e.map((a) => a.id)]), o = /* @__PURE__ */ new Map(), r = [];
    for (const a of e) {
      const c = s.get(a.id), d = this.blockTypes.find((p) => p.id.startsWith(`${a.id}_`) && /^\d+$/.test(p.id.slice(a.id.length + 1)) && Vo(p, a));
      if (!c) r.push(a);
      else {
        if (Vo(c, a)) continue;
        if (d) o.set(a.id, d.id);
        else {
          const p = li(a.id, n);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: a.name, id: a.id, copy: p })
          ) && (n.add(p), o.set(a.id, p), r.push(a));
        }
      }
    }
    ep(t, e, o);
    for (const a of r) await this.api.saveType(a, null);
    return r.length && await this.loadTypes(), r.length;
  }
  async deleteCurrent() {
    const t = this.editor;
    if (!t) return;
    const e = t.model.plan.id, s = this.plans.some((n) => n.id === e);
    if (confirm(s ? l("Delete plan “{name}”? It can be restored from “Deleted plans”.", { name: t.model.plan.name || e }) : l("Discard unsaved plan?")))
      try {
        s && await this.api.deletePlan(e), t.history.markSaved(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan(), this.notify(s ? l("Plan deleted") : "");
      } catch (n) {
        this.fail(n);
      }
  }
  newPlan(t = "") {
    var n;
    if ((n = this.editor) != null && n.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const e = `plan_${Date.now().toString(36)}`, s = hr(e, l("New plan"));
    t && (s.group = t), this.setEditor(new Jt(s, fe(this.catalog)));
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
          n ? l("Saved (revision {rev}), {n} linked references renamed in other plans", { rev: s.rev, n }) : l("Saved (revision {rev})", { rev: s.rev })
        ), await this.refresh();
      } catch (e) {
        this.fail(e);
      }
    }
  }
  /** Show revision ``rev`` of the open plan read-only on the canvas, with its changes up to the current plan. */
  async showRevision(t) {
    const e = this.editor;
    if (e)
      try {
        const s = await this.api.planRevision(e.model.plan.id, t);
        this.closeRevision(), (this.live || this.backtest) && this.stopLive();
        const n = new Jt(s.plan, fe(this.catalog));
        n.serverRefs = this.refs;
        const o = n.onChange(() => this.requestUpdate());
        this.revView = { info: s, editor: n, changes: fh(s.plan, e.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
      } catch (s) {
        this.fail(s);
      }
  }
  closeRevision() {
    this.revView && (this.revView.unsub(), this.revView = null, this.fitSoon());
  }
  /** Restore revision ``rev`` of the open plan as a new revision (it keeps running or stopped as it is). */
  async restoreRevision(t) {
    const e = this.editor;
    if (!e) return;
    const s = e.model.plan.id, n = e.model.plan.name || s;
    if (confirm(l("Restore revision {rev} of “{name}”? It is saved as a new revision; the current version stays in the history.", { rev: t, name: n })) && !(e.history.dirty && !confirm(l("Discard unsaved changes?"))))
      try {
        const o = await this.api.restorePlan(s, t, e.model.plan.rev);
        e.history.markSaved(), this.setEditor(new Jt(o.plan, fe(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: t, next: o.rev }));
      } catch (o) {
        this.fail(o);
      }
  }
  /** Bring a deleted plan back (its last revision, disabled) and open it. */
  async restoreDeleted(t) {
    var e, s;
    if (confirm(l("Restore deleted plan “{name}” (revision {rev})? It comes back disabled.", { name: t.name, rev: t.rev })) && !((e = this.editor) != null && e.history.dirty && !confirm(l("Discard unsaved changes?"))))
      try {
        const n = await this.api.restorePlan(t.id);
        (s = this.editor) == null || s.history.markSaved(), await this.refresh(), this.setEditor(new Jt(n.plan, fe(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: n.name || t.id, rev: n.rev }));
      } catch (n) {
        this.fail(n);
      }
  }
  /** Banner of a shown revision: read only, what differs from the current plan, restore and close. */
  renderRevBar() {
    const t = this.revView;
    if (!t) return "";
    const e = t.info;
    return b`<div class="crumbs revbar">
      <b>${l("Revision {rev} — read only", { rev: e.rev })}</b>
      <span class="ro">${Ys(e.ts)}${e.user ? ` · ${e.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${mh(t.changes)}</span>
      <button class="txt" @click=${() => this.restoreRevision(e.rev)}>${l("Restore")}</button>
      <button class="txt" @click=${() => this.dialog = { kind: "history" }}>${l("Versions")}</button>
      <button title=${l("Close (Esc)")} @click=${() => this.closeRevision()}>×</button>
    </div>`;
  }
  planName(t) {
    var e;
    return ((e = this.plans.find((s) => s.id === t)) == null ? void 0 : e.name) || t;
  }
  /** Open block type ``id`` in the editor as its own sheet. */
  async openType(t) {
    var n, o, r;
    if (((n = this.typeEdit) == null ? void 0 : n.id) === t || (o = this.editor) != null && o.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const e = this.blockTypes.find((a) => a.id === t);
    if (!e) return this.notify(l("Unknown block type {id}", { id: t }), "error");
    this.setEditor(new Jt(da(e), fe(this.catalog))), this.typeEdit = e;
    const s = ((r = e.used_by) == null ? void 0 : r.plans.length) ?? 0;
    this.notify(
      s === 1 ? l("Editing block type “{name}” – saving changes the plan that uses it", { name: e.name }) : s ? l("Editing block type “{name}” – saving changes {n} plans that use it", { name: e.name, n: s }) : ""
    );
  }
  /** Save the open type sheet; a change that breaks plans or types is only saved after confirming. */
  async saveTypeSheet() {
    var o;
    const t = this.editor, e = this.typeEdit;
    if (!t || !e) return;
    const { type: s, problems: n } = Ah(t.model.plan, t.model.catalog, e);
    if (n.length) return this.notify(n.join(" · "), "error");
    try {
      let r;
      try {
        r = await this.api.saveType(s, e.rev);
      } catch (c) {
        if (!(c instanceof gs) || c.code !== "type_impact" || !c.impact) throw c;
        const d = Oh(c.impact, (h) => this.planName(h)), p = `${l("This change breaks:")}
${d}

${l("Save anyway? Plans that no longer run keep running their last working version.")}`;
        if (!confirm(p)) return;
        r = await this.api.saveType(s, e.rev, !0);
      }
      t.model.plan.rev = r.rev, t.history.markSaved(), await this.refresh(), this.typeEdit = this.blockTypes.find((c) => c.id === r.id) ?? r;
      const a = ((o = this.typeEdit.used_by) == null ? void 0 : o.plans.length) ?? 0;
      this.notify(
        a === 1 ? l("Block type saved (revision {rev}), 1 plan uses it", { rev: r.rev }) : a ? l("Block type saved (revision {rev}), {n} plans use it", { rev: r.rev, n: a }) : l("Block type saved (revision {rev})", { rev: r.rev })
      );
    } catch (r) {
      this.fail(r);
    }
  }
  /** Save area ``frame`` as a new block type, optionally replacing the area with an instance. */
  async saveAreaAsType(t, e) {
    const s = this.editor;
    if (!s) return;
    const { type: n, problems: o } = Co(s.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(n, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: r, id: a } = Sh(s.model, t, n);
        s.history.run(r), s.selection.set([a]);
      }
      this.notify(
        e.replace ? l("Block type “{name}” saved – the area is now one block, save the plan to keep it", { name: n.name }) : l("Block type “{name}” saved – it is in the library under “My blocks”", { name: n.name })
      );
    } catch (r) {
      this.fail(r);
    }
  }
  /** New name and description of a stored type (saved at once; the open sheet keeps its edits). */
  async setTypeMeta(t, e) {
    var n;
    const s = this.blockTypes.find((o) => o.id === t);
    if (s)
      try {
        const { ports: o, used_by: r, ...a } = s, c = await this.api.saveType({ ...a, name: e.name, desc: e.desc }, s.rev);
        this.closeDialog(), await this.refresh(), ((n = this.typeEdit) == null ? void 0 : n.id) === t && this.editor && (this.typeEdit = { ...this.typeEdit, name: c.name, desc: c.desc, rev: c.rev }, this.editor.model.plan.name = c.name, this.editor.model.plan.rev = c.rev), this.notify(l("Block type “{name}” saved", { name: c.name }));
      } catch (o) {
        this.fail(o);
      }
  }
  /** Delete a block type that nothing uses. */
  async deleteType(t) {
    var n, o, r, a;
    const e = this.blockTypes.find((c) => c.id === t);
    if (!e) return;
    const s = [...(((n = e.used_by) == null ? void 0 : n.plans) ?? []).map((c) => this.planName(c)), ...((o = e.used_by) == null ? void 0 : o.types) ?? []];
    if (s.length) return this.notify(l("“{name}” is used by {list} – remove its blocks there first", { name: e.name, list: s.join(", ") }), "error");
    if (confirm(l("Delete block type “{name}” permanently?", { name: e.name || t })))
      try {
        await this.api.deleteType(t);
        const c = ((r = this.typeEdit) == null ? void 0 : r.id) === t;
        c && ((a = this.editor) == null || a.history.markSaved()), await this.refresh(), c && (this.plans.length ? await this.open(this.plans[0].id) : this.newPlan()), this.notify(l("Block type deleted"));
      } catch (c) {
        this.fail(c);
      }
  }
  /** Write queued reference renames into the other plans (each plan saved once). */
  async saveRefRenames(t) {
    let e = 0;
    for (const s of new Set(t.map((n) => n.plan_id))) {
      const n = await this.api.getPlan(s), o = rl(n, t.filter((r) => r.plan_id === s));
      o && await this.api.savePlan(n, n.rev ?? 0), e += o;
    }
    return e;
  }
  /** Switch to online mode: subscribe to live values of the saved plan. */
  async goOnline() {
    const t = this.editor;
    if (!t || this.live && !this.sim) return;
    const e = t.model.plan.id;
    if (!this.plans.some((n) => n.id === e)) return this.notify(l("Save the plan first"), "error");
    this.sim && this.stopLive(), this.closeRevision();
    const s = new nn();
    this.dialog = null;
    try {
      const n = await this.api.subscribeLive(e, (o) => {
        s.apply(o), this.live === s && (this.liveVersion = s.version, s.deleted && (this.stopLive(), this.notify(l("Plan was deleted"), "error")));
      });
      if (this.editor !== t) return n();
      this.liveUnsub = n, this.live = s, this.liveVersion = s.version, t.history.dirty ? this.notify(l("Unsaved changes: live values show the saved version"), "error") : s.status === "fallback" ? this.notify(l("This version does not run – live values of the last working version"), "error") : s.status !== "running" && this.notify(l("Plan is not running – no live values"));
    } catch (n) {
      this.fail(n);
    }
  }
  stopLive() {
    var t, e;
    (t = this.liveUnsub) == null || t.call(this), this.liveUnsub = void 0, (e = this.simUnsub) == null || e.call(this), this.simUnsub = void 0, this.sim = null, this.live = void 0, this.drill = [], this.backtest = null;
  }
  /** Simulation: run the shown plan (also unsaved) in a sandbox from the current HA states or a past
   * point of the history (played forward). Writes nothing. */
  async goSim(t = "now") {
    const e = this.editor;
    if (!e || this.sim) return;
    (this.live || this.backtest) && this.stopLive(), this.closeRevision();
    const s = new md();
    this.dialog = null;
    try {
      const n = await this.api.subscribeSim({ plan: e.model.plan, start: t, speed: 1, playing: !0 }, (o) => {
        var a, c;
        const r = (a = s.info) == null ? void 0 : a.error;
        s.apply(o), this.sim === s && (this.liveVersion = s.version, this.requestUpdate(), o.ended ? (this.stopLive(), this.notify(o.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : (c = s.info) != null && c.error && !r && this.notify(`${l("Simulation stopped with an error")}: ${bt(s.info.error)}`, "error"));
      });
      if (this.editor !== e) return n();
      this.simUnsub = n, this.sim = s, this.live = s.live, this.liveVersion = s.version, s.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: s.missing.join(", ") }), "error");
    } catch (n) {
      this.fail(n);
    }
  }
  async simControl(t) {
    const e = this.sim;
    if (e)
      try {
        const s = await this.api.simControl(e.session, t);
        if (this.sim !== e) return;
        e.setInfo(s), this.liveVersion = e.version, this.requestUpdate();
      } catch (s) {
        this.fail(s);
      }
  }
  /** End the running simulation and start it again from the chosen start (now or a history point). */
  async restartSim() {
    let t = "now";
    if (this.simFrom === "history") {
      const e = lh(this.simAt), s = ch(e, Date.now() / 1e3);
      if (s) return this.notify(s, "error");
      t = { at: e };
    }
    this.stopLive(), await this.goSim(t);
  }
  /** Test signals of the inputs changed in the dialog: one undo step; the simulation follows at once, a backtest runs again. */
  async applySignals(t) {
    const e = this.editor;
    if (this.closeDialog(), !e) return;
    const s = e.setSignals(t);
    if (!Object.keys(s).length) return;
    this.requestUpdate();
    const n = this.sim;
    if (n)
      try {
        for (const [o, r] of Object.entries(s)) {
          const a = await this.api.simSet(n.session, { action: "set_signal", block_id: o, value: r });
          this.sim === n && n.setInfo(a.sim);
        }
        this.notify(l("Test signals applied in the simulation (save to keep them)"));
      } catch (o) {
        this.fail(o);
      }
    else this.backtest && await this.goBacktest();
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const t = this.editor;
    if (!t) return "";
    const e = Object.entries(jn(t.model.plan)), s = e.length, n = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...e.map(([o, r]) => `${o}: ${ih(r)}`)];
    return b`<button class=${s ? "on" : ""} title=${n.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${s ? ` (${s})` : ""}</button>`;
  }
  renderSimBar() {
    const t = this.sim, e = t == null ? void 0 : t.info;
    if (!t || !e) return "";
    const s = !t.active, n = Object.entries(e.writes).map(([o, r]) => `${o}: ${r}`).join(`
`);
    return b`<div class="sim-bar">
      ${e.playing ? b`<button title=${l("Pause")} ?disabled=${s} @click=${() => this.simControl({ action: "pause" })}>${st("pause", 14)}</button>` : b`<button title=${l("Play")} ?disabled=${s} @click=${() => this.simControl({ action: "play" })}>${st("play", 14)}</button>`}
      <button title=${l("Step: to the next timer or input change")} ?disabled=${s} @click=${() => this.simControl({ action: "step" })}>${st("step", 14)}</button>
      <span class="sep"></span>
      ${pd.map(
      (o) => b`<button class=${e.speed === o ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: o })}
          @click=${() => this.simControl({ action: "speed", speed: o })}>${o}×</button>`
    )}
      <span class="sep"></span>
      ${ud.map(
      (o) => b`<button title=${l("Jump ahead")} ?disabled=${s || e.target !== null} @click=${() => this.simControl({ action: "jump", seconds: o.s })}>${l(o.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${yd(e.now)}</span>
      <span class="muted">${t.elapsed()}</span>
      ${e.target !== null ? b`<span class="muted">${l("Running…")}</span>` : ""}
      ${e.slow ? b`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${e.done && !e.error ? b`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${e.error ? b`<span class="chip warn" title=${bt(e.error)}>${st("warning", 12)} ${l("Error")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(o) => {
      this.simFrom = o.target.value, this.simFrom === "history" && !this.simAt && (this.simAt = xo(Date.now() / 1e3 - 86400));
    }}>
        <option value="now" ?selected=${this.simFrom === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simFrom === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simFrom === "history" ? b`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simAt}
            max=${xo(Date.now() / 1e3)} @change=${(o) => this.simAt = o.target.value} />` : ""}
      <button title=${l("Start the simulation again from the chosen start")} @click=${() => this.restartSim()}>${l("Restart")}</button>
      <span class="sep"></span>
      <span class="muted" title=${n || l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${t.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${st("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(t = ((e) => (e = this.backtest) == null ? void 0 : e.range)() ?? "24 h") {
    var c;
    const s = this.editor;
    if (!s) return;
    this.live && this.stopLive(), this.closeRevision();
    const n = ((c = yo.find((d) => d.id === t)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), r = this.backtest, a = { range: t, loading: !0, keys: (r == null ? void 0 : r.keys) ?? [], cursor: o, result: r == null ? void 0 : r.result };
    this.backtest = a, this.dialog = null;
    try {
      const d = s.model.plan, p = await this.api.replay({ plan: d, t0: o - n, t1: o, points: 1500, max_seconds: this.btLimit });
      if (this.backtest !== a || this.editor !== s) return;
      const h = a.keys.length ? a.keys.filter((u) => u in p.series) : rd(d, p);
      this.backtest = { ...a, loading: !1, result: p, keys: h, live: go(p, o) }, this.liveVersion++, p.error ? this.notify(`${l("Backtest stopped with an error")}: ${bt(p.error)}`, "error") : p.truncated && p.t_end && this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(p.t_end), s: this.btLimit }), "error");
    } catch (d) {
      this.backtest === a && (this.backtest = { ...a, loading: !1 }), this.fail(d);
    }
  }
  setLimit(t) {
    this.btLimit = t, localStorage.setItem("yaac-btlimit", String(t));
  }
  setCursor(t) {
    const e = this.backtest;
    e != null && e.result && (this.backtest = { ...e, cursor: t, live: go(e.result, t) }, this.liveVersion++);
  }
  pickPort(t, e, s) {
    const n = this.backtest, o = this.editor;
    if (!(n != null && n.result) || !o) return;
    const r = ad(o.model.plan, t, e, s);
    if (!(r in n.result.series)) return this.notify(l("No values recorded for {key}", { key: r }), "error");
    if (!ta(n.result.series[r]) && !n.keys.includes(r))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: r }));
    this.backtest = { ...n, keys: ld(n.keys, r) };
  }
  /** Legend names: block id and port, with the entity of input/output blocks. */
  trendLabels(t) {
    var n;
    const e = this.editor, s = {};
    for (const o of t) {
      const [r] = o.split("."), a = (n = e == null ? void 0 : e.model.block(r)) == null ? void 0 : n.params.entity_id;
      s[o] = typeof a == "string" && a ? `${o} (${a})` : o;
    }
    return s;
  }
  renderTrend() {
    const t = this.backtest;
    if (!t) return "";
    const e = t.result, s = [];
    e != null && e.missing.length && s.push(l("No history: {ids}", { ids: e.missing.join(", ") }));
    for (const [r, a] of Object.entries((e == null ? void 0 : e.assumed) ?? {})) s.push(`${r}: ${ah(a)}`);
    const o = Object.keys((e == null ? void 0 : e.writes) ?? {}).map((r) => `${r}: ${hd(e, r)}`).join(" · ");
    return b`<div class="trend">
      <div class="trend-bar">
        ${yo.map(
      (r) => b`<button class=${t.range === r.id ? "on" : ""} ?disabled=${t.loading} @click=${() => this.goBacktest(r.id)}>${r.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${t.loading} @click=${() => this.goBacktest()}>${st("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${t.loading}
          @change=${(r) => this.setLimit(Number(r.target.value))}>
          ${Qr.map((r) => b`<option value=${r} ?selected=${r === this.btLimit}>${l("max. {s} s", { s: r })}</option>`)}
        </select>
        ${this.signalButton()}
        ${t.loading ? b`<span class="muted">${l("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${e ? b`<span class="muted" title=${l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${o || "–"}</span>` : ""}
        ${s.length ? b`<span class="chip warn" title=${s.join(`
`)}>${st("warning", 12)} ${s.length}</span>` : ""}
      </div>
      <yaac-trend .result=${e} .keys=${t.keys} .labels=${this.trendLabels(t.keys)} .cursor=${t.cursor}
        @yaac-cursor=${(r) => this.setCursor(r.detail.t)}></yaac-trend>
    </div>`;
  }
  /** Online: open the inside of instance ``id`` of the shown sheet (read-only, live values). */
  drillInto(t) {
    var p;
    const e = ((p = this.drill.at(-1)) == null ? void 0 : p.editor) ?? this.editor, s = e == null ? void 0 : e.model.block(t);
    if (!this.live || !e || !s || !$t(s.type)) return;
    const n = this.blockTypes.find((h) => Se(h.id) === s.type);
    if (!n) return this.notify(l("Block type {id} not found", { id: s.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, r = new Set(e.model.plan.wires.filter((h) => h.to[0] === t).map((h) => h.to[1])), { plan: a, fed: c } = Eh(n, s, r), d = new Jt(a, new Map(this.editor.model.catalog));
    this.drill = [...this.drill, { id: o, name: n.name, editor: d, fed: c }], this.updateComplete.then(() => {
      var h;
      return (h = this.canvas) == null ? void 0 : h.fit();
    });
  }
  /** Live state of the shown drill level (recomputed when the live state changes). */
  drillLive() {
    const t = this.drill.at(-1), e = this.live;
    if (!t || !e) return e;
    const s = this.scoped;
    if (s && s.live === e && s.prefix === t.id && s.version === e.version) return s.view;
    const n = t.editor.model.plan.blocks.filter((r) => $t(r.type)).map((r) => {
      var a;
      return { id: r.id, outputs: ((a = this.blockTypes.find((c) => Se(c.id) === r.type)) == null ? void 0 : a.outputs) ?? [] };
    }), o = Zc(e, t.id, n);
    return this.scoped = { live: e, prefix: t.id, version: e.version, view: o }, o;
  }
  renderCrumbs() {
    if (!this.drill.length) return "";
    const t = this.editor;
    return b`<div class="crumbs">
      <a @click=${() => this.drill = []}>${t.model.plan.name || t.model.plan.id}</a>
      ${this.drill.map((e, s) => b`<span>›</span>${s === this.drill.length - 1 ? b`<b title=${e.id}>${e.id.split("/").at(-1)} (${e.name})</b>` : b`<a title=${e.id} @click=${() => this.drill = this.drill.slice(0, s + 1)}>${e.id.split("/").at(-1)} (${e.name})</a>`}`)}
      <span class="ro">${l("read-only")}</span>
      <button title=${l("Back (Esc)")} @click=${() => this.drill = this.drill.slice(0, -1)}>×</button>
    </div>`;
  }
  async setForce(t, e, s) {
    var o;
    const n = this.editor;
    if (!(!n || !this.live))
      try {
        const r = this.sim;
        let a;
        if (r) {
          const d = await this.api.simSet(r.session, fd((o = n.model.block(t)) == null ? void 0 : o.type, t, e, s));
          r.setInfo(d.sim), a = d.forces;
        } else a = await this.api.force(n.model.plan.id, t, e, s);
        const c = this.live;
        if (!c) return;
        c.apply({ forces: a, removed: { forces: [...c.forces.keys()].filter((d) => !(d in a)) } }), this.liveVersion = c.version;
      } catch (r) {
        this.fail(r);
      }
  }
  /** Persisted manual mode from the online popup; updates the local plan without dirtying it. */
  async setHand(t, e, s) {
    var o, r, a;
    const n = this.editor;
    if (!(!n || this.sim)) {
      if (n.history.dirty) return this.notify(l("Save first: manual mode changes the saved plan"), "error");
      try {
        const c = await this.api.hand(n.model.plan.id, t, e, s), d = n.model.block(t);
        if (n.model.plan.rev = c.rev, d) {
          const p = { ...d.hand };
          c.hand ? p[e] = c.hand : delete p[e], Object.keys(p).length ? d.hand = p : delete d.hand;
        }
        this.requestUpdate(), (r = (o = this.shadowRoot) == null ? void 0 : o.querySelector("yaac-canvas")) == null || r.requestUpdate(), this.notify((a = c.hand) != null && a.on ? l("{port} in manual mode", { port: `${t}.${e}` }) : l("{port} back to automatic", { port: `${t}.${e}` })), await this.refresh();
      } catch (c) {
        this.fail(c);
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
      if (this.sim) {
        try {
          await this.api.simSet(this.sim.session, { action: "set_params", block_id: t, params: s.params }), this.notify(l("{id}: applied in the simulation (save to keep it)", { id: t }));
        } catch (n) {
          e.undo(), this.fail(n);
        }
        this.requestUpdate();
        return;
      }
      try {
        const n = await this.api.tune(
          e.model.plan.id,
          t,
          { params: s.params, comment: s.comment ?? "", expose: s.expose ?? {}, hand: s.hand ?? {}, retain: s.retain !== !1 },
          e.model.plan.rev
        );
        e.model.plan.rev = n.rev, e.history.markSaved(), this.notify(n.live ? l("{id}: applied (live)", { id: t }) : l("{id}: applied, plan restarted", { id: t })), await this.refresh();
      } catch (n) {
        e.undo(), e.history.markSaved(), this.fail(n);
      }
      this.requestUpdate();
    }
  }
  editBlock(t) {
    var e, s;
    if (this.live && !this.sim && ((e = this.editor) != null && e.history.dirty))
      return this.notify(l("Unsaved changes: switch to edit mode and save first"), "error");
    t && ((s = this.editor) != null && s.model.block(t)) && (this.dialog = { kind: "block", id: t });
  }
  closeDialog() {
    var t;
    this.dialog = null, (t = this.canvas) == null || t.focus();
  }
  renderDialog() {
    var a, c, d, p;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "history")
      return b`<yaac-history-dialog .api=${this.api} .planId=${t.model.plan.id} .planName=${t.model.plan.name}
        .viewing=${((a = this.revView) == null ? void 0 : a.info.rev) ?? 0}
        @close=${() => this.closeDialog()}
        @show=${(h) => void this.showRevision(h.detail.rev)}
        @restore=${(h) => void this.restoreRevision(h.detail.rev)}></yaac-history-dialog>`;
    if (e.kind === "refRename")
      return b`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(h) => {
        const u = h.detail.map((y) => ({ plan_id: y.plan_id, block_id: y.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, u), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "signals")
      return b`<yaac-signal-dialog .inputs=${Qd(t.model.plan, t.model.catalog)} .signals=${jn(t.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(h) => this.applySignals(h.detail)}></yaac-signal-dialog>`;
    if (e.kind === "plan")
      return b`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((h) => h.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((h) => h.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(h) => {
        t.setPlanSettings(h.detail), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const h = t.model.block(e.frame), u = ((h == null ? void 0 : h.comment) ?? "").split(/\r?\n/)[0].trim();
      return b`<yaac-type-dialog mode="area" .typeName=${u} .taken=${this.blockTypes.map((y) => y.id)}
        .problems=${(y) => Co(t.model, e.frame, y).problems}
        @close=${() => this.closeDialog()}
        @apply=${(y) => this.saveAreaAsType(e.frame, y.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const h = this.blockTypes.find((u) => u.id === e.id);
      return h ? b`<yaac-type-dialog mode="edit" .typeId=${h.id} .typeName=${h.name} .desc=${h.desc ?? ""}
        .usedBy=${[...(((c = h.used_by) == null ? void 0 : c.plans) ?? []).map((u) => this.planName(u)), ...((d = h.used_by) == null ? void 0 : d.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(u) => this.setTypeMeta(h.id, u.detail)}></yaac-type-dialog>` : "";
    }
    const s = t.model.block(e.id), n = s && G(t.model.catalog, s);
    if (!s || !n) return "";
    const o = new Set(t.model.plan.wires.filter((h) => h.to[0] === s.id).map((h) => h.to[1])), r = {};
    if (this.live)
      for (const h of t.model.plan.wires.filter((u) => u.to[0] === s.id)) {
        const u = this.live.value(h.from[0], h.from[1]);
        typeof u == "number" && (r[h.to[1]] = u);
      }
    return b`<yaac-block-dialog .block=${s} .refNames=${al(t.refs)} .entry=${n} .wired=${o} .states=${((p = this.hass) == null ? void 0 : p.states) ?? {}} .liveInputs=${r}
      .codePolicy=${this.codePolicy} .codeCheck=${(h) => this.api.codeCheck(h)}
      .idError=${this.live ? void 0 : (h) => Lr(t.model, s.id, h)}
      ?typeActions=${!this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: s.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(s.type.slice(de.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(h) => {
      var g;
      const u = String(s.params.name ?? ""), y = String(((g = h.detail.params) == null ? void 0 : g.name) ?? u), v = y !== u ? il(t.refs, t.model.plan, s.id, u) : [];
      if (v.length) {
        this.dialog = { kind: "refRename", id: s.id, patch: h.detail, from: u, to: y, links: v };
        return;
      }
      const m = t.updateBlock(s.id, h.detail, [], h.detail.portMap);
      this.closeDialog(), m && this.live && this.tuneBlock(s.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav() {
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = [...this.plans];
    if (t && !this.typeEdit && !s.some((a) => a.id === e) && s.push({ id: e, name: `${t.model.plan.name} (${l("new")})`, group: t.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen)
      return b`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const n = !!this.live, o = s.find((a) => a.id === this.dragPlan), r = (a) => ({
      kind: "plan",
      plan: a,
      current: a.id === e,
      saved: this.plans.some((c) => c.id === a.id),
      online: n
    });
    return b`<nav class="nav" @contextmenu=${(a) => this.openNavMenu(a, { kind: "empty" })}>
      <div class="navhead"><span>${l("Plans")}</span><button class="navbtn" title=${l("Collapse navigator")} @click=${() => this.toggleNav()}>«</button></div>
      <div class="navtree">
      ${sl(s).map(
      (a) => {
        var c;
        return b`<details open class=${this.dropGroup === a.group ? "drop" : ""}
            @dragover=${(d) => {
          !o || Go(o, a.group) === null || (d.preventDefault(), d.dataTransfer.dropEffect = "move", this.dropGroup = a.group);
        }}
            @dragleave=${(d) => {
          !d.currentTarget.contains(d.relatedTarget) && this.dropGroup === a.group && (this.dropGroup = "");
        }}
            @drop=${(d) => {
          d.preventDefault(), this.dropOnGroup(a.group);
        }}>
          <summary @contextmenu=${(d) => this.openNavMenu(d, { kind: "group", group: a.group })}>${((c = this.renaming) == null ? void 0 : c.kind) === "group" && this.renaming.key === a.group ? this.renameInput(a.group, (d) => this.renameGroup(a.group, d)) : l(a.group)}</summary>
          ${a.plans.map((d) => {
          var v;
          const p = d.id === e, h = p ? t.sheets : Qt(d), u = (p ? t.model.plan.name : d.name) || d.id, y = ((v = this.renaming) == null ? void 0 : v.kind) === "plan" && this.renaming.key === d.id;
          return b`<div class="plan ${p ? "on" : ""} ${this.dragPlan === d.id ? "dragging" : ""}" title=${Jo(d) || l(Xo[d.status] ?? d.status)}
                draggable=${y ? "false" : "true"}
                @dragstart=${(m) => {
            m.dataTransfer.setData("application/x-yaac-plan", d.id), m.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = d.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !p && !y && this.open(d.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: d.id }}
                @contextmenu=${(m) => this.openNavMenu(m, r(d))}>
                <span class="led ${d.status}"></span>${y ? this.renameInput(u, (m) => this.renamePlan(d.id, m)) : u}</div>
              ${h.length > 1 || p ? h.map(
            (m) => b`<div class="sheet ${p && t.sheet === m.id ? "on" : ""}"
                      @contextmenu=${(g) => this.openNavMenu(g, r(d))}
                      @click=${() => this.gotoSheet(d.id, m.id)}>${m.name}</div>`
          ) : ""}`;
        })}</details>`;
      }
    )}
      ${this.blockTypes.length ? b`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${this.blockTypes.map((a) => {
      var p, h;
      const c = ((p = this.typeEdit) == null ? void 0 : p.id) === a.id, d = ((h = a.used_by) == null ? void 0 : h.plans.length) ?? 0;
      return b`<div class="plan ${c ? "on" : ""}" title=${`${a.desc || a.id}
${d === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: d })}`}
                @click=${() => !c && this.openType(a.id)}
                @contextmenu=${(u) => this.openNavMenu(u, { kind: "type", type: a, current: c })}>
                <span class="led type"></span>${a.name || a.id}</div>`;
    })}</details>` : ""}
      ${this.deleted.length ? b`<details class="deleted">
            <summary>${l("Deleted plans")} (${this.deleted.length})</summary>
            ${this.deleted.map(
      (a) => b`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: a.rev, time: Ys(a.archived) })}${a.by ? ` (${a.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(a)}><span class="led"></span>${a.name}</div>`
    )}</details>` : ""}
      ${o ? b`<div class="newgroup ${this.dropGroup === us ? "drop" : ""}"
            @dragover=${(a) => {
      a.preventDefault(), this.dropGroup = us;
    }}
            @dragleave=${() => this.dropGroup === us && (this.dropGroup = "")}
            @drop=${(a) => {
      a.preventDefault(), this.dropOnGroup(us);
    }}>+ ${l("Drop here for a new group")}</div>` : ""}
      </div>
    </nav>`;
  }
  /** Inline name field in the navigator: Enter or leaving it commits, Escape cancels. */
  renameInput(t, e) {
    let s = !1;
    const n = (o) => {
      s || (s = !0, this.renaming = null, o !== null && o.trim() && o.trim() !== t && e(o.trim()));
    };
    return b`<input class="ren" .value=${t} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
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
    return b`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" style="left:${t.x}px;top:${t.y}px"
        @keydown=${(s) => s.key === "Escape" && e(s)}>
        ${vp(t.target).map(
      (s) => s ? b`<button role="menuitem" class=${s.danger ? "danger" : ""} ?disabled=${s.disabled}
                @click=${() => void this.navAction(s.action, t.target)}>${l(s.label)}</button>` : b`<hr />`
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
    var r, a;
    if (this.navCtx = null, e.kind === "type") {
      t === "open" ? await this.openType(e.type.id) : t === "settings" ? this.dialog = { kind: "typeSettings", id: e.type.id } : t === "delete" && await this.deleteType(e.type.id);
      return;
    }
    if (e.kind !== "plan") {
      t === "new" ? this.newPlan(e.kind === "group" ? Fs(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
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
          n || await this.open(s.id), ((r = this.editor) == null ? void 0 : r.model.plan.id) === s.id && (this.dialog = { kind: "plan" });
          return;
        case "versions":
          n || await this.open(s.id), ((a = this.editor) == null ? void 0 : a.model.plan.id) === s.id && (this.dialog = { kind: "history" });
          return;
        case "duplicate":
          return this.loadUnsaved(Fo(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
        case "export":
          return this.download(await o());
        case "enable":
        case "disable": {
          const c = await this.api.enablePlan(s.id, t === "enable");
          return n && (this.editor.model.plan.enabled = c.enabled), await this.refresh(), this.notify(c.enabled ? l("Plan enabled") : l("Plan disabled"));
        }
        case "delete":
          return n ? await this.deleteCurrent() : confirm(l("Delete plan “{name}”? It can be restored from “Deleted plans”.", { name: s.name || s.id })) ? (await this.api.deletePlan(s.id), await this.refresh(), this.notify(l("Plan deleted"))) : void 0;
      }
    } catch (c) {
      this.fail(c);
    }
  }
  /** Rename or move a plan: saved plans via the backend (no restart), the open unsaved one in the editor. */
  async setMeta(t, e) {
    const s = this.editor, n = (s == null ? void 0 : s.model.plan.id) === t ? s : void 0;
    if (!this.plans.some((r) => r.id === t)) {
      n == null || n.setPlanSettings(e);
      return;
    }
    const o = await this.api.setPlanMeta(t, e);
    if (n) {
      const r = n.model.plan;
      e.name !== void 0 && (r.name = o.name), e.group !== void 0 && (r.group = o.group || void 0), r.rev = o.rev;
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
    const s = gp(this.plans, t, e), n = this.editor;
    try {
      for (const o of s) await this.setMeta(o, { group: Fs(e) });
      n && !this.plans.some((o) => o.id === n.model.plan.id) && Qs(n.model.plan) === t && n.setPlanSettings({ group: Fs(e) }), await this.refresh();
    } catch (o) {
      this.fail(o), await this.refresh();
    }
  }
  async dropOnGroup(t) {
    var o, r;
    const e = this.dragPlan;
    this.dragPlan = this.dropGroup = "";
    const s = this.plans.find((a) => a.id === e) ?? (((o = this.editor) == null ? void 0 : o.model.plan.id) === e ? this.editor.model.plan : void 0);
    if (!s) return;
    if (t === us) {
      const a = (r = prompt(l("Name of the new group"))) == null ? void 0 : r.trim();
      if (!a) return;
      t = a;
    }
    const n = Go(s, t);
    if (n !== null)
      try {
        await this.setMeta(e, { group: n }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: s.name || e, group: l(n || Ht) }));
      } catch (a) {
        this.fail(a);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? rp(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, s = t.model.plan.id, n = this.logSeen[s] ?? 0, o = ap(e, n), r = lp(o ? e.filter((d) => d.entry.timestamp > n) : e), a = o ? r === "ERROR" || r === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
    return b`<button class="logbtn ${a}" title=${l("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${st(o ? "warning" : "list")}
        ${o ? b`<span class="n"><span>${o}</span></span>` : e.length ? b`<span>${e.length}</span>` : ""}</button>
      ${this.logOpen ? b`<div class="logpop">
            <header>
              <div class="tabs">
                <button class=${c === "events" ? "on" : ""} @click=${() => this.setLogTab("events")}>${l("Events")}</button>
                <button class=${c === "ha" ? "on" : ""} @click=${() => this.setLogTab("ha")}>${l("Home Assistant log")}${e.length ? ` (${e.length})` : ""}</button>
              </div>
              <span class="sp"></span>
              ${c === "events" ? b`<button title=${this.tail.paused ? l("Show the new entries and follow again") : l("Stop adding new entries to the list")}
                      @click=${() => this.toggleEventPause()}>${this.tail.paused ? l("Resume ({n} new)", { n: this.tail.pending }) : l("Pause")}</button>
                    <button title=${l("Delete all entries of the event log")} @click=${() => void this.clearEventLog()}>${l("Clear")}</button>` : b`<button title=${l("Load the log again")} @click=${() => void this.loadLog()}>${l("Refresh")}</button>
                    <button ?disabled=${!o} @click=${() => this.markLogSeen(s, e)}>${l("Mark as read")}</button>`}
              <button title=${l("Close")} @click=${() => this.toggleConsole(!1)}>✕</button></header>
            ${c === "events" ? this.renderEvents() : this.renderHaLog(e, n)}
          </div>` : ""}`;
  }
  when(t) {
    const e = new Date(t * 1e3);
    return e.toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? e.toLocaleTimeString() : e.toLocaleString();
  }
  /** YAAC event log: filters and the entries, newest first (click opens the plan at the block). */
  renderEvents() {
    this.evVersion;
    const t = this.evFilter, e = this.tail.entries, { plans: s, entities: n } = pp(e), o = new Map(this.plans.map((h) => [h.id, h.name || h.id])), r = (h) => o.get(h) ?? h, a = hp(e, t), c = 300, d = (h) => this.evFilter = { ...t, ...h }, p = (h) => h.target.value;
    return b`<div class="evfilter">
        <select title=${l("Plan")} @change=${(h) => d({ plan: p(h) })}>
          <option value="" ?selected=${!t.plan}>${l("All plans")}</option>
          ${s.map((h) => b`<option value=${h} ?selected=${t.plan === h}>${r(h)}</option>`)}
        </select>
        <select title=${l("Entity")} @change=${(h) => d({ entity: p(h) })}>
          <option value="" ?selected=${!t.entity}>${l("All entities")}</option>
          ${n.map((h) => b`<option value=${h} ?selected=${t.entity === h}>${h}</option>`)}
        </select>
        <select title=${l("Kind")} @change=${(h) => d({ kinds: p(h) ? [p(h)] : [] })}>
          <option value="" ?selected=${!t.kinds.length}>${l("All kinds")}</option>
          ${cp.map((h) => b`<option value=${h} ?selected=${t.kinds[0] === h}>${Wo(h)}</option>`)}
        </select>
      </div>
      ${a.slice(0, c).map((h) => this.renderEvent(h, r))}
      ${a.length > c ? b`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: a.length - c })}</div>` : ""}
      <div class="hint">${e.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const s = fp(t), n = qo(t);
    return b`<div class="logitem ${s}" title=${n != null && n.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${s}">${Wo(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? b`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${yp(t)}${t.trigger ? b`<span class="trg"> ← ${mp(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const s = (n) => {
      const o = [];
      let r = fa(n.entry).trim();
      for (; ; ) {
        let a = -1, c = "";
        for (const d of n.entities) {
          const p = r.indexOf(d);
          p >= 0 && (a < 0 || p < a) && ([a, c] = [p, d]);
        }
        if (a < 0) break;
        o.push(r.slice(0, a), b`<mark>${c}</mark>`), r = r.slice(a + c.length);
      }
      return o.push(r), o;
    };
    return b`${t.map(
      (n) => b`<div class="logitem ${n.entry.timestamp > e ? "new" : ""}" title=${l("Click to select the block")}
          @click=${() => this.showLogBlocks(n)}>
          <div class="meta"><span class="lvl ${n.entry.level.toUpperCase()}">${n.entry.level}</span>
            <span>${this.when(n.entry.timestamp)}</span>${(n.entry.count ?? 1) > 1 ? b`<span>${l("{n}×", { n: n.entry.count ?? 1 })}</span>` : ""}
            <span>${n.entry.name}</span></div>
          <div class="msg">${s(n)}</div></div>`
    )}
      <div class="hint">${l("Warnings and errors since the last Home Assistant start that name an entity of this plan.")}</div>`;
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
    if (confirm(l("Delete all entries of the event log? This cannot be undone.")))
      try {
        await this.api.clearEvents(), this.tail.clear(), this.evVersion++;
      } catch (t) {
        this.fail(t);
      }
  }
  /** Open the plan of an event (if another one is open) and select its block. */
  async showEvent(t) {
    var o, r;
    const e = qo(t);
    if (!e || !this.plans.some((a) => a.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const s = this.editor, n = e.block && (s == null ? void 0 : s.model.plan.id) === e.plan ? s.model.block(e.block) : void 0;
    !s || !n || (s.setSheet(Dt(s.model.plan, n)), s.selection.set([n.id]), (r = this.canvas) == null || r.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((s) => s.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, s = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !s) return;
    const n = Dt(e.model.plan, s);
    e.setSheet(n), e.selection.set(t.blocks.filter((r) => {
      const a = e.model.block(r);
      return !!a && Dt(e.model.plan, a) === n;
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
    for (const n of t.model.plan.blocks) s.set(Dt(t.model.plan, n), (s.get(Dt(t.model.plan, n)) ?? 0) + 1);
    return b`<div class="tabs">
      ${t.sheets.map(
      (n, o) => b`<div class="tab ${t.sheet === n.id ? "on" : ""} ${this.dropSheet === n.id ? "drop" : ""}"
          title=${e ? n.name : l("Click: show · double-click: rename")}
          @click=${() => {
        t.setSheet(n.id), this.fitSoon();
      }}
          @dblclick=${() => !e && this.renameSheet(t, n.id)}>
          ${n.name}<span class="n">${s.get(n.id) ?? 0}</span>
          ${!e && t.sheet === n.id && t.sheets.length > 1 ? b`<span class="tb" title=${l("Move left")} @click=${(r) => this.sheetOp(r, () => o > 0 && t.moveSheet(n.id, -1))}>‹</span>
                <span class="tb" title=${l("Move right")} @click=${(r) => this.sheetOp(r, () => t.moveSheet(n.id, 1))}>›</span>
                <span class="tb" title=${l("Delete empty sheet")} @click=${(r) => this.sheetOp(r, () => {
        const a = t.removeSheet(n.id);
        a && this.notify(a, "error");
      })}>×</span>` : ""}</div>`
    )}
      ${e ? "" : b`<button title=${l("Add sheet")} @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>`}
      ${!e && t.selection.size && t.sheets.length > 1 ? b`<select title=${l("Move selection to another sheet")} @change=${(n) => {
      const o = n.target.value;
      n.target.value = "";
      const r = o && t.moveSelectionToSheet(o);
      r && this.notify(r, "error"), this.requestUpdate();
    }}>
            <option value="">${l("Move selection to …")}</option>
            ${t.sheets.filter((n) => n.id !== t.sheet).map((n) => b`<option value=${n.id}>${n.name}</option>`)}
          </select>` : ""}
    </div>`;
  }
  renameSheet(t, e) {
    const s = t.sheets.find((o) => o.id === e), n = prompt(l("Sheet name"), (s == null ? void 0 : s.name) ?? "");
    n !== null && t.renameSheet(e, n), this.requestUpdate();
  }
  arrange() {
    var e;
    const t = (e = this.editor) == null ? void 0 : e.arrange();
    if (!t) return this.notify(l("Nothing to arrange"), "error");
    this.notify(l("Arrangement {i}/{n}: {name}", { i: t.i + 1, n: t.n, name: l(t.name) })), this.fitSoon();
  }
  sheetOp(t, e) {
    t.stopPropagation(), e(), this.requestUpdate();
  }
  notify(t, e = "ok") {
    this.message = t, this.messageKind = e, clearTimeout(this.messageTimer), t && (this.messageTimer = window.setTimeout(() => this.message = "", e === "error" ? 8e3 : 3e3));
  }
  fail(t) {
    if (!(t instanceof gs)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : t.errors.length && t.message !== t.errors.join("; ") ? `${bt(t.message)}: ${t.errors.map(bt).join("; ")}` : t.errors.length === 1 ? bt(t.errors[0]) : bt(t.message);
    this.notify(e, "error");
  }
  render() {
    var d, p, h, u, y, v, m, g;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((f) => f.id === e), n = (s == null ? void 0 : s.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, r = ((d = this.live) == null ? void 0 : d.forces.size) ?? 0, a = [...(((p = this.live) == null ? void 0 : p.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([f, x]) => `${f} = ${x}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    return b`
      <div class="toolbar">
        <div class="brand"><span class="logo">${st("logo", 18)}</span><span>YAAC</span></div>
        <div class="select">
          <select title=${l("Choose plan")} @change=${(f) => this.open(f.target.value)}>
            ${this.plans.map(
      (f) => b`<option value=${f.id} ?selected=${f.id === e}>${(f.id === e ? t.model.plan.name : f.name) || f.id}</option>`
    )}
            ${t && !s ? b`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title=${l("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${st("file")}<span class="label">${l("New")}</span></button>
          <button title=${l("Duplicate")} ?disabled=${!t || o || !!this.typeEdit} @click=${() => this.duplicate()}>${st("copy")}</button>
          <button title=${l("Export as JSON")} ?disabled=${!t || !!this.typeEdit} @click=${() => this.exportCurrent()}>${st("download")}</button>
          <button title=${l("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${st("upload")}</button>
          <button title=${this.typeEdit ? l("Delete block type") : l("Delete plan")} ?disabled=${!t || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${st("trash")}</button>
          <button title=${this.typeEdit ? l("Block type settings") : l("Plan settings")} ?disabled=${!t || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${st("gear")}</button>
          <button title=${l("Versions")} ?disabled=${!s || !!this.typeEdit} @click=${() => this.dialog = { kind: "history" }}>${st("history")}</button>
        </div>
        <div class="group">
          <button title=${l("Undo (Ctrl+Z)")} ?disabled=${o || !(t != null && t.history.canUndo)} @click=${() => t == null ? void 0 : t.undo()}>${st("undo")}</button>
          <button title=${l("Redo (Ctrl+Y)")} ?disabled=${o || !(t != null && t.history.canRedo)} @click=${() => t == null ? void 0 : t.redo()}>${st("redo")}</button>
          <button title=${l("Properties (double-click, Enter)")} ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${st("sliders")}</button>
          <button title=${l("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !t}
            @click=${() => this.arrange()}>${st("layout")}<span class="label">${l("Arrange")}</span></button>
          <button title=${l("Save selection as snippet")} ?disabled=${o || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${st("snippet")}</button>
          <button title=${l("Delete selection (Del)")} ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${st("trash")}
          </button>
        </div>
        <div class="mode">
          <button class=${o ? "" : "on"} title=${l("Edit")} ?disabled=${!t} @click=${() => {
      this.closeRevision(), this.stopLive();
    }}>
            ${st("edit")}<span class="label">Edit</span></button>
          <button class="${this.backtest ? "on backtest" : ""}" ?disabled=${!t || !!this.typeEdit}
            title=${l("Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them")}
            @click=${() => this.backtest ? void 0 : this.goBacktest()}>${st("chart")}<span class="label">${l("Backtest")}</span></button>
          <button class="${this.sim ? "on sim" : ""}" ?disabled=${!t || !!this.typeEdit}
            title=${l("Simulation: run the plan in a sandbox from the current states, set inputs by hand, play fast (nothing is written)")}
            @click=${() => this.goSim()}>${st("flask")}<span class="label">${l("Simulation")}</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" ?disabled=${!t || !s}
            title=${s ? l("Online: live values, click an output to force it") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => this.goOnline()}>${st("play")}<span class="label">Online</span></button>
        </div>
        ${s && !this.typeEdit ? b`<button title=${s.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${s.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${r ? b`<span class="chip forces" title="${a}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${r === 1 ? l("1 force active") : l("{n} forces active", { n: r })}</span>` : ""}
        ${t ? b`${this.typeEdit ? b`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((h = this.typeEdit.used_by) == null ? void 0 : h.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((u = this.typeEdit.used_by) == null ? void 0 : u.plans.length) ?? 0 })}</span>` : b`<span class="chip ${n}" title=${Jo(s)}><span class="led"></span>${l(Xo[n] ?? n)}</span>`}
              ${o && ((y = this.live) != null && y.load) ? b`<span class="chip count" title=${Gc(this.live.load)}>${qc(this.live.load)}</span>` : ""}
              ${this.codePolicy && !this.codePolicy.code && io(t.model.plan.blocks).length ? b`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        <button title=${l(Ep[this.themeMode])} @click=${() => this.toggleTheme()}>${st(c)}</button>
        <span class="divider"></span>
        <button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!t || !!this.revView} @click=${() => this.save()}>
          ${st("save")}<span class="label">${l("Save")}</span>${t != null && t.history.dirty ? b`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main ${this.sim ? "sim" : this.live ? "online" : this.backtest ? "backtest" : ""}" @yaac-port-pick=${(f) => this.pickPort(f.detail.id, f.detail.port, f.detail.dir)} @yaac-force=${(f) => this.setForce(f.detail.id, f.detail.port, f.detail.value)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-ref-jump=${(f) => this.jumpRef(f.detail.id)}
        @yaac-tune=${(f) => this.tuneBlock(f.detail.id)}
        @yaac-hand=${(f) => this.setHand(f.detail.id, f.detail.port, f.detail.change)} @yaac-edit-block=${(f) => this.editBlock(f.detail.id)}
        @keydown=${(f) => {
      (f.ctrlKey || f.metaKey) && f.key.toLowerCase() === "s" && !o && (f.preventDefault(), this.save()), f.key === "Escape" && this.drill.length ? this.drill = this.drill.slice(0, -1) : f.key === "Escape" && this.revView && this.closeRevision();
    }}
        @yaac-drill=${(f) => this.drillInto(f.detail.id)}>
        ${this.renderNav()}
        ${o ? "" : b`<yaac-library .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-snippet-insert=${(f) => this.insertSnippet(f.detail.id)}
          @yaac-snippet-delete=${(f) => this.deleteSnippet(f.detail.id)}
          @yaac-type-open=${(f) => this.openType(f.detail.id)}></yaac-library>`}
        <div class="work">
          ${this.renderLog()}
          ${this.renderCrumbs()}${this.renderRevBar()}
          <yaac-canvas .editor=${((v = this.revView) == null ? void 0 : v.editor) ?? ((m = this.drill.at(-1)) == null ? void 0 : m.editor) ?? t} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest || !!this.revView} .pick=${!!this.backtest} .sim=${!!this.sim} .fed=${((g = this.drill.at(-1)) == null ? void 0 : g.fed) ?? Mp}
            @yaac-snippet-inserted=${(f) => this.snippetInserted(f.detail.name, f.detail.ids)}></yaac-canvas>
          ${this.renderTrend()}
          ${this.renderSimBar()}
          ${this.revView ? this.renderTabs(this.revView.editor, !0) : t && !this.drill.length ? this.renderTabs(t, o) : ""}
        </div>
        ${this.renderDialog()}${this.renderNavMenu()}
        ${this.message ? b`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
ki.styles = [
  kp,
  At`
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
      .tabs button { height: 26px; min-width: 26px; padding: 0 6px; }
      @media (max-width: 760px) {
        yaac-library, .nav { display: none; }
        .brand span:last-child, .label, .count { display: none; }
      }
    `
];
let Z = ki;
Q([
  L({ attribute: !1 })
], Z.prototype, "hass");
Q([
  L({ type: Boolean })
], Z.prototype, "narrow");
Q([
  L({ attribute: !1 })
], Z.prototype, "api");
Q([
  C()
], Z.prototype, "catalog");
Q([
  C()
], Z.prototype, "codePolicy");
Q([
  C()
], Z.prototype, "plans");
Q([
  C()
], Z.prototype, "editor");
Q([
  C()
], Z.prototype, "message");
Q([
  C()
], Z.prototype, "messageKind");
Q([
  C()
], Z.prototype, "dialog");
Q([
  C()
], Z.prototype, "revView");
Q([
  C()
], Z.prototype, "deleted");
Q([
  L({ attribute: !1 })
], Z.prototype, "themeMode");
Q([
  C()
], Z.prototype, "live");
Q([
  C()
], Z.prototype, "liveVersion");
Q([
  C()
], Z.prototype, "backtest");
Q([
  C()
], Z.prototype, "sim");
Q([
  C()
], Z.prototype, "simFrom");
Q([
  C()
], Z.prototype, "simAt");
Q([
  C()
], Z.prototype, "btLimit");
Q([
  C()
], Z.prototype, "navOpen");
Q([
  C()
], Z.prototype, "dropSheet");
Q([
  C()
], Z.prototype, "navCtx");
Q([
  C()
], Z.prototype, "renaming");
Q([
  C()
], Z.prototype, "dragPlan");
Q([
  C()
], Z.prototype, "haLog");
Q([
  C()
], Z.prototype, "logOpen");
Q([
  C()
], Z.prototype, "logTab");
Q([
  C()
], Z.prototype, "evFilter");
Q([
  C()
], Z.prototype, "evVersion");
Q([
  C()
], Z.prototype, "logSeen");
Q([
  C()
], Z.prototype, "dropGroup");
Q([
  C()
], Z.prototype, "snippets");
Q([
  C()
], Z.prototype, "typeEdit");
Q([
  C()
], Z.prototype, "drill");
Q([
  Xa("yaac-canvas")
], Z.prototype, "canvas");
customElements.define("yaac-panel", Z);
export {
  Z as YaacPanel
};
