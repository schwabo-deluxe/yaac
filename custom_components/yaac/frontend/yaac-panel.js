function St(i, t, e = customElements) {
  return e.get(i) ? !1 : (e.define(i, t), !0);
}
const Ji = "yaac-undo:", Ya = 720 * 3600 * 1e3, Qa = 6e5, tl = 20, el = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), os = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
function Pn(i) {
  return Array.isArray(i) ? `[${i.map(Pn).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((t) => i[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Pn(i[t])}`).join(",")}}` : JSON.stringify(i);
}
function nl(i) {
  let t = 3735928559, e = 1103547991;
  for (let n = 0; n < i.length; n++) {
    const s = i.charCodeAt(n);
    t = Math.imul(t ^ s, 2654435761), e = Math.imul(e ^ s, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function Ys(i) {
  return Object.fromEntries(Object.entries(i).filter(([t]) => !el.has(t)));
}
function Er(i) {
  const t = Object.fromEntries(i.blocks.map((n) => [n.id, n])), e = Object.fromEntries(i.wires.map((n) => [os(n), n]));
  return nl(Pn({ f: Ys(i), b: t, w: e }));
}
function As(i, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(t)])) {
    const s = i[n] === void 0 ? null : i[n], o = t[n] === void 0 ? null : t[n];
    Pn(s) !== Pn(o) && (e[n] = [structuredClone(s), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function sl(i, t) {
  const e = {}, n = As(Object.fromEntries(i.blocks.map((r) => [r.id, r])), Object.fromEntries(t.blocks.map((r) => [r.id, r]))), s = As(Object.fromEntries(i.wires.map((r) => [os(r), r])), Object.fromEntries(t.wires.map((r) => [os(r), r]))), o = As(Ys(i), Ys(t));
  return n && (e.b = n), s && (e.w = s), o && (e.f = o), e;
}
function Zi(i, t, e) {
  const n = (o, r, a) => {
    for (const [c, d] of Object.entries(a ?? {})) {
      const u = d[e], h = o.findIndex((p) => r(p) === c);
      if (!u)
        h >= 0 && o.splice(h, 1);
      else if (h >= 0) {
        const p = o[h];
        for (const m of Object.keys(p)) delete p[m];
        Object.assign(p, structuredClone(u));
      } else o.push(structuredClone(u));
    }
  };
  n(i.blocks, (o) => o.id, t.b), n(i.wires, os, t.w);
  const s = i;
  for (const [o, r] of Object.entries(t.f ?? {})) {
    const a = r[e];
    a === null ? delete s[o] : s[o] = structuredClone(a);
  }
}
class il {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    Zi(t.plan, this.step.d, 1);
  }
  undo(t) {
    Zi(t.plan, this.step.d, 0);
  }
}
class ol {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return Ji + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let n = e.steps.map((s) => s.h).lastIndexOf(Er(t)) + 1;
    return !n && e.saved && e.saved.rev === t.rev && (n = e.saved.n), e.steps.slice(0, n);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const n = Date.now();
    let s = t.filter((a) => n - a.t < Ya).slice(-200), o = t.length - s.length;
    const r = () => {
      const a = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: s, saved: a });
    };
    for (; s.length && r().length > Qa; ) {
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
  prune(t = tl) {
    var n;
    const e = [];
    for (let s = 0; s < this.storage.length; s++) {
      const o = this.storage.key(s);
      if (!(!(o != null && o.startsWith(Ji)) || o === this.key))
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
const rl = {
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
  "Save the hand changes of this simulation as a scenario, delete scenarios": "Handeingriffe dieser Simulation als Szenario speichern, Szenarien löschen",
  // phones and touch
  "Properties…": "Eigenschaften…",
  "Remove from selection": "Aus Auswahl entfernen",
  "Add to selection": "Zur Auswahl hinzufügen",
  "Copy selection": "Auswahl kopieren",
  Copy: "Kopieren",
  "Duplicate selection": "Auswahl duplizieren",
  "Delete selection": "Auswahl löschen",
  "Add next block…": "Nächsten Baustein anfügen…",
  "Negate input": "Eingang negieren",
  "Select all": "Alles auswählen",
  "Select area": "Bereich auswählen",
  Fit: "Einpassen",
  Undo: "Rückgängig",
  Redo: "Wiederholen",
  "Tap an input to connect · tap the output again: next block": "Eingang antippen zum Verbinden · Ausgang nochmal antippen: nächster Baustein",
  "Tap an output to connect": "Ausgang antippen zum Verbinden",
  "Drag over the blocks to select them": "Über die Bausteine ziehen, um sie auszuwählen",
  "Fit (F) – again: whole plan or readable": "Einpassen (F) – nochmal: ganzer Plan oder lesbar",
  "View only: tap shows, drag pans": "Nur ansehen: Tippen zeigt an, Ziehen verschiebt die Ansicht",
  "Editing unlocked": "Bearbeiten entsperrt",
  Menu: "Menü",
  More: "Mehr",
  "Unlock editing": "Bearbeiten entsperren",
  "Lock editing (view only)": "Bearbeiten sperren (nur ansehen)"
};
let be = "en";
function al(i) {
  const t = i != null && i.toLowerCase().startsWith("de") ? "de" : "en", e = t !== be;
  return be = t, e;
}
function Yi() {
  return be;
}
function l(i, t) {
  const e = be === "de" ? rl[i] ?? i : i;
  return t ? e.replace(/\{(\w+)\}/g, (n, s) => s in t ? String(t[s]) : n) : e;
}
function ll() {
  return be === "de" ? "de-DE" : "en-US";
}
function _s(i, t = be) {
  return i.map((e) => {
    if (!e.i18n) return e;
    const n = e.i18n.en ?? {
      name: e.name,
      desc: e.desc,
      comments: Object.fromEntries(e.blocks.filter((c) => c.comment).map((c) => [c.id, c.comment])),
      expose: Object.fromEntries(
        e.blocks.filter((c) => c.expose && Object.keys(c.expose).length).map((c) => [c.id, Object.values(c.expose)[0].name ?? ""])
      )
    }, s = t === "en" ? void 0 : e.i18n[t], o = { ...n.comments, ...(s == null ? void 0 : s.comments) ?? {} }, r = { ...n.expose, ...(s == null ? void 0 : s.expose) ?? {} }, a = (c) => {
      if (!c.expose || !r[c.id]) return c;
      const d = Object.fromEntries(Object.entries(c.expose).map(([u, h]) => [u, { ...h, name: r[c.id] }]));
      return { ...c, expose: d };
    };
    return {
      ...e,
      name: (s == null ? void 0 : s.name) || n.name || e.name,
      desc: (s == null ? void 0 : s.desc) || n.desc,
      blocks: e.blocks.map((c) => a(o[c.id] ? { ...c, comment: o[c.id] } : c)),
      i18n: { ...e.i18n, en: n }
    };
  });
}
function Qi(i, t = be) {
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
const cl = [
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
function Et(i) {
  if (be === "en") return i;
  for (const [t, e] of cl) {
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
const Qn = globalThis, di = Qn.ShadowRoot && (Qn.ShadyCSS === void 0 || Qn.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, hi = Symbol(), to = /* @__PURE__ */ new WeakMap();
let Ar = class {
  constructor(t, e, n) {
    if (this._$cssResult$ = !0, n !== hi) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (di && t === void 0) {
      const n = e !== void 0 && e.length === 1;
      n && (t = to.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), n && to.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const dl = (i) => new Ar(typeof i == "string" ? i : i + "", void 0, hi), Pt = (i, ...t) => {
  const e = i.length === 1 ? i[0] : t.reduce((n, s, o) => n + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + i[o + 1], i[0]);
  return new Ar(e, i, hi);
}, hl = (i, t) => {
  if (di) i.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const n = document.createElement("style"), s = Qn.litNonce;
    s !== void 0 && n.setAttribute("nonce", s), n.textContent = e.cssText, i.appendChild(n);
  }
}, eo = di ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const n of t.cssRules) e += n.cssText;
  return dl(e);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: ul, defineProperty: pl, getOwnPropertyDescriptor: fl, getOwnPropertyNames: ml, getOwnPropertySymbols: yl, getPrototypeOf: gl } = Object, me = globalThis, no = me.trustedTypes, vl = no ? no.emptyScript : "", Os = me.reactiveElementPolyfillSupport, On = (i, t) => i, rs = { toAttribute(i, t) {
  switch (t) {
    case Boolean:
      i = i ? vl : null;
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
} }, ui = (i, t) => !ul(i, t), so = { attribute: !0, type: String, converter: rs, reflect: !1, useDefault: !1, hasChanged: ui };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), me.litPropertyMetadata ?? (me.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let Je = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = so) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const n = Symbol(), s = this.getPropertyDescriptor(t, n, e);
      s !== void 0 && pl(this.prototype, t, s);
    }
  }
  static getPropertyDescriptor(t, e, n) {
    const { get: s, set: o } = fl(this.prototype, t) ?? { get() {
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
    return this.elementProperties.get(t) ?? so;
  }
  static _$Ei() {
    if (this.hasOwnProperty(On("elementProperties"))) return;
    const t = gl(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(On("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(On("properties"))) {
      const e = this.properties, n = [...ml(e), ...yl(e)];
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
      for (const s of n) e.unshift(eo(s));
    } else t !== void 0 && e.push(eo(t));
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
    return hl(t, this.constructor.elementStyles), t;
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
      const r = (((o = n.converter) == null ? void 0 : o.toAttribute) !== void 0 ? n.converter : rs).toAttribute(e, n.type);
      this._$Em = t, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, r;
    const n = this.constructor, s = n._$Eh.get(t);
    if (s !== void 0 && this._$Em !== s) {
      const a = n.getPropertyOptions(s), c = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((o = a.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? a.converter : rs;
      this._$Em = s;
      const d = c.fromAttribute(e, a.type);
      this[s] = d ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(t, e, n, s = !1, o) {
    var r;
    if (t !== void 0) {
      const a = this.constructor;
      if (s === !1 && (o = this[t]), n ?? (n = a.getPropertyOptions(t)), !((n.hasChanged ?? ui)(o, e) || n.useDefault && n.reflect && o === ((r = this._$Ej) == null ? void 0 : r.get(t)) && !this.hasAttribute(a._$Eu(t, n)))) return;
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
        const { wrapped: a } = r, c = this[o];
        a !== !0 || this._$AL.has(o) || c === void 0 || this.C(o, void 0, r, c);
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
Je.elementStyles = [], Je.shadowRootOptions = { mode: "open" }, Je[On("elementProperties")] = /* @__PURE__ */ new Map(), Je[On("finalized")] = /* @__PURE__ */ new Map(), Os == null || Os({ ReactiveElement: Je }), (me.reactiveElementVersions ?? (me.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Cn = globalThis, io = (i) => i, as = Cn.trustedTypes, oo = as ? as.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, _r = "$lit$", fe = `lit$${Math.random().toFixed(9).slice(2)}$`, Or = "?" + fe, bl = `<${Or}>`, Le = document, Nn = () => Le.createComment(""), zn = (i) => i === null || typeof i != "object" && typeof i != "function", pi = Array.isArray, xl = (i) => pi(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", Cs = `[ 	
\f\r]`, wn = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ro = /-->/g, ao = />/g, Ee = RegExp(`>|${Cs}(?:([^\\s"'>=/]+)(${Cs}*=${Cs}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), lo = /'/g, co = /"/g, Cr = /^(?:script|style|textarea|title)$/i, Tr = (i) => (t, ...e) => ({ _$litType$: i, strings: t, values: e }), y = Tr(1), L = Tr(2), ee = Symbol.for("lit-noChange"), D = Symbol.for("lit-nothing"), ho = /* @__PURE__ */ new WeakMap(), Te = Le.createTreeWalker(Le, 129);
function Pr(i, t) {
  if (!pi(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return oo !== void 0 ? oo.createHTML(t) : t;
}
const wl = (i, t) => {
  const e = i.length - 1, n = [];
  let s, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", r = wn;
  for (let a = 0; a < e; a++) {
    const c = i[a];
    let d, u, h = -1, p = 0;
    for (; p < c.length && (r.lastIndex = p, u = r.exec(c), u !== null); ) p = r.lastIndex, r === wn ? u[1] === "!--" ? r = ro : u[1] !== void 0 ? r = ao : u[2] !== void 0 ? (Cr.test(u[2]) && (s = RegExp("</" + u[2], "g")), r = Ee) : u[3] !== void 0 && (r = Ee) : r === Ee ? u[0] === ">" ? (r = s ?? wn, h = -1) : u[1] === void 0 ? h = -2 : (h = r.lastIndex - u[2].length, d = u[1], r = u[3] === void 0 ? Ee : u[3] === '"' ? co : lo) : r === co || r === lo ? r = Ee : r === ro || r === ao ? r = wn : (r = Ee, s = void 0);
    const m = r === Ee && i[a + 1].startsWith("/>") ? " " : "";
    o += r === wn ? c + bl : h >= 0 ? (n.push(d), c.slice(0, h) + _r + c.slice(h) + fe + m) : c + fe + (h === -2 ? a : m);
  }
  return [Pr(i, o + (i[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), n];
};
class Rn {
  constructor({ strings: t, _$litType$: e }, n) {
    let s;
    this.parts = [];
    let o = 0, r = 0;
    const a = t.length - 1, c = this.parts, [d, u] = wl(t, e);
    if (this.el = Rn.createElement(d, n), Te.currentNode = this.el.content, e === 2 || e === 3) {
      const h = this.el.content.firstChild;
      h.replaceWith(...h.childNodes);
    }
    for (; (s = Te.nextNode()) !== null && c.length < a; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const h of s.getAttributeNames()) if (h.endsWith(_r)) {
          const p = u[r++], m = s.getAttribute(h).split(fe), v = /([.?@])?(.*)/.exec(p);
          c.push({ type: 1, index: o, name: v[2], strings: m, ctor: v[1] === "." ? $l : v[1] === "?" ? Sl : v[1] === "@" ? Ml : ms }), s.removeAttribute(h);
        } else h.startsWith(fe) && (c.push({ type: 6, index: o }), s.removeAttribute(h));
        if (Cr.test(s.tagName)) {
          const h = s.textContent.split(fe), p = h.length - 1;
          if (p > 0) {
            s.textContent = as ? as.emptyScript : "";
            for (let m = 0; m < p; m++) s.append(h[m], Nn()), Te.nextNode(), c.push({ type: 2, index: ++o });
            s.append(h[p], Nn());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Or) c.push({ type: 2, index: o });
      else {
        let h = -1;
        for (; (h = s.data.indexOf(fe, h + 1)) !== -1; ) c.push({ type: 7, index: o }), h += fe.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const n = Le.createElement("template");
    return n.innerHTML = t, n;
  }
}
function dn(i, t, e = i, n) {
  var r, a;
  if (t === ee) return t;
  let s = n !== void 0 ? (r = e._$Co) == null ? void 0 : r[n] : e._$Cl;
  const o = zn(t) ? void 0 : t._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== o && ((a = s == null ? void 0 : s._$AO) == null || a.call(s, !1), o === void 0 ? s = void 0 : (s = new o(i), s._$AT(i, e, n)), n !== void 0 ? (e._$Co ?? (e._$Co = []))[n] = s : e._$Cl = s), s !== void 0 && (t = dn(i, s._$AS(i, t.values), s, n)), t;
}
let kl = class {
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
    const { el: { content: e }, parts: n } = this._$AD, s = ((t == null ? void 0 : t.creationScope) ?? Le).importNode(e, !0);
    Te.currentNode = s;
    let o = Te.nextNode(), r = 0, a = 0, c = n[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let d;
        c.type === 2 ? d = new pn(o, o.nextSibling, this, t) : c.type === 1 ? d = new c.ctor(o, c.name, c.strings, this, t) : c.type === 6 && (d = new El(o, this, t)), this._$AV.push(d), c = n[++a];
      }
      r !== (c == null ? void 0 : c.index) && (o = Te.nextNode(), r++);
    }
    return Te.currentNode = Le, s;
  }
  p(t) {
    let e = 0;
    for (const n of this._$AV) n !== void 0 && (n.strings !== void 0 ? (n._$AI(t, n, e), e += n.strings.length - 2) : n._$AI(t[e])), e++;
  }
};
class pn {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, n, s) {
    this.type = 2, this._$AH = D, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = n, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    t = dn(this, t, e), zn(t) ? t === D || t == null || t === "" ? (this._$AH !== D && this._$AR(), this._$AH = D) : t !== this._$AH && t !== ee && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : xl(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== D && zn(this._$AH) ? this._$AA.nextSibling.data = t : this.T(Le.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: n } = t, s = typeof n == "number" ? this._$AC(t) : (n.el === void 0 && (n.el = Rn.createElement(Pr(n.h, n.h[0]), this.options)), n);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === s) this._$AH.p(e);
    else {
      const r = new kl(s, this), a = r.u(this.options);
      r.p(e), this.T(a), this._$AH = r;
    }
  }
  _$AC(t) {
    let e = ho.get(t.strings);
    return e === void 0 && ho.set(t.strings, e = new Rn(t)), e;
  }
  k(t) {
    pi(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let n, s = 0;
    for (const o of t) s === e.length ? e.push(n = new pn(this.O(Nn()), this.O(Nn()), this, this.options)) : n = e[s], n._$AI(o), s++;
    s < e.length && (this._$AR(n && n._$AB.nextSibling, s), e.length = s);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var n;
    for ((n = this._$AP) == null ? void 0 : n.call(this, !1, !0, e); t !== this._$AB; ) {
      const s = io(t).nextSibling;
      io(t).remove(), t = s;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
let ms = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, n, s, o) {
    this.type = 1, this._$AH = D, this._$AN = void 0, this.element = t, this.name = e, this._$AM = s, this.options = o, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(new String()), this.strings = n) : this._$AH = D;
  }
  _$AI(t, e = this, n, s) {
    const o = this.strings;
    let r = !1;
    if (o === void 0) t = dn(this, t, e, 0), r = !zn(t) || t !== this._$AH && t !== ee, r && (this._$AH = t);
    else {
      const a = t;
      let c, d;
      for (t = o[0], c = 0; c < o.length - 1; c++) d = dn(this, a[n + c], e, c), d === ee && (d = this._$AH[c]), r || (r = !zn(d) || d !== this._$AH[c]), d === D ? t = D : t !== D && (t += (d ?? "") + o[c + 1]), this._$AH[c] = d;
    }
    r && !s && this.j(t);
  }
  j(t) {
    t === D ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
class $l extends ms {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === D ? void 0 : t;
  }
}
let Sl = class extends ms {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== D);
  }
};
class Ml extends ms {
  constructor(t, e, n, s, o) {
    super(t, e, n, s, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = dn(this, t, e, 0) ?? D) === ee) return;
    const n = this._$AH, s = t === D && n !== D || t.capture !== n.capture || t.once !== n.once || t.passive !== n.passive, o = t !== D && (n === D || s);
    s && this.element.removeEventListener(this.name, this, n), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class El {
  constructor(t, e, n) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = n;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    dn(this, t);
  }
}
const Al = { I: pn }, Ts = Cn.litHtmlPolyfillSupport;
Ts == null || Ts(Rn, pn), (Cn.litHtmlVersions ?? (Cn.litHtmlVersions = [])).push("3.3.3");
const _l = (i, t, e) => {
  const n = (e == null ? void 0 : e.renderBefore) ?? t;
  let s = n._$litPart$;
  if (s === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    n._$litPart$ = s = new pn(t.insertBefore(Nn(), o), o, void 0, e ?? {});
  }
  return s._$AI(i), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ze = globalThis;
let Ct = class extends Je {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = _l(e, this.renderRoot, this.renderOptions);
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
    return ee;
  }
};
var Mr;
Ct._$litElement$ = !0, Ct.finalized = !0, (Mr = ze.litElementHydrateSupport) == null || Mr.call(ze, { LitElement: Ct });
const Ps = ze.litElementPolyfillSupport;
Ps == null || Ps({ LitElement: Ct });
(ze.litElementVersions ?? (ze.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ol = { attribute: !0, type: String, converter: rs, reflect: !1, hasChanged: ui }, Cl = (i = Ol, t, e) => {
  const { kind: n, metadata: s } = e;
  let o = globalThis.litPropertyMetadata.get(s);
  if (o === void 0 && globalThis.litPropertyMetadata.set(s, o = /* @__PURE__ */ new Map()), n === "setter" && ((i = Object.create(i)).wrapped = !0), o.set(e.name, i), n === "accessor") {
    const { name: r } = e;
    return { set(a) {
      const c = t.get.call(this);
      t.set.call(this, a), this.requestUpdate(r, c, i, !0, a);
    }, init(a) {
      return a !== void 0 && this.C(r, void 0, i, a), a;
    } };
  }
  if (n === "setter") {
    const { name: r } = e;
    return function(a) {
      const c = this[r];
      t.call(this, a), this.requestUpdate(r, c, i, !0, a);
    };
  }
  throw Error("Unsupported decorator location: " + n);
};
function B(i) {
  return (t, e) => typeof e == "object" ? Cl(i, t, e) : ((n, s, o) => {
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
  return B({ ...i, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Tl = (i, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(i, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Pl(i, t) {
  return (e, n, s) => {
    const o = (r) => {
      var a;
      return ((a = r.renderRoot) == null ? void 0 : a.querySelector(i)) ?? null;
    };
    return Tl(e, n, { get() {
      return o(this);
    } });
  };
}
class sn extends Error {
  constructor(t, e, n = [], s) {
    super(e), this.code = t, this.errors = n, this.impact = s;
  }
}
class Nl {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const n = e;
      throw new sn(n.code ?? "unknown", n.message ?? String(e), n.errors ?? [], n.impact);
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
  planHistory(t) {
    return this.ws({ type: "yaac/plans/history", plan_id: t });
  }
  planRevision(t, e) {
    return this.ws({ type: "yaac/plans/revision", plan_id: t, rev: e });
  }
  restorePlan(t, e, n, s) {
    const o = { type: "yaac/plans/restore", plan_id: t };
    return e !== void 0 && (o.rev = e), n !== void 0 && (o.current_rev = n), s !== void 0 && (o.enabled = s), this.ws(o);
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
    if (!this.hass.connection) throw new sn("unsupported", "no websocket connection");
    try {
      const n = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(n()).catch(() => {
      });
    } catch (n) {
      const s = n;
      throw new sn(s.code ?? "unknown", s.message ?? String(n));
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
  simScenario(t) {
    return this.ws({ type: "yaac/sim/scenario", session: t });
  }
}
const zl = { id: "1", name: "Sheet 1" }, te = "General", Rl = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], Nr = (i) => Rl.includes(i), zr = (i) => i.startsWith("REF_OUT_"), Bl = (i) => Nr(i) && /_(TEXT|DATA)$/.test(i);
function Qt(i) {
  var t;
  return (t = i.sheets) != null && t.length ? i.sheets : [zl];
}
function jt(i, t) {
  const e = Qt(i);
  return t.sheet && e.some((n) => n.id === t.sheet) ? t.sheet : e[0].id;
}
function Ll(i, t, e, n) {
  const s = n && e && Qt(i).length > 1;
  return { move: s, remove: s && !i.blocks.some((o) => jt(i, o) === t) };
}
function Dl(i) {
  const t = new Set(Qt(i).map((n) => n.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function Il(i, t, e) {
  const n = new Map(i.blocks.map((s) => [s.id, t.has(s.id) ? e : jt(i, s)]));
  return i.wires.filter((s) => n.get(s.from[0]) !== n.get(s.to[0]));
}
function jl(i) {
  var n;
  const t = /* @__PURE__ */ new Map();
  for (const s of i) {
    const o = ((n = s.group) == null ? void 0 : n.trim()) || te;
    (t.get(o) ?? t.set(o, []).get(o)).push(s);
  }
  const e = (s) => (s.name || s.id).toLocaleLowerCase();
  return [...t.entries()].sort(([s], [o]) => s === te ? -1 : o === te ? 1 : s.localeCompare(o)).map(([s, o]) => ({ group: s, plans: o.sort((r, a) => e(r).localeCompare(e(a))) }));
}
class kn {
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
class uo {
  constructor(t, e) {
    this.ids = t, this.sheet = e, this.label = l("Move to other sheet"), this.prev = /* @__PURE__ */ new Map();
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
function Hl(i) {
  const t = Qt(i);
  return i.blocks.filter((e) => Nr(e.type)).map((e) => {
    var s;
    const n = jt(i, e);
    return {
      name: String(e.params.name ?? ""),
      dir: zr(e.type) ? "out" : "in",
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
function Rr(i, t) {
  return [...i.filter((e) => e.plan_id !== t.id), ...Hl(t)];
}
function Br(i, t) {
  const e = /* @__PURE__ */ new Map(), n = (s) => s.plan_id === t.id ? s.sheet_name || s.sheet : `${s.plan_name} / ${s.sheet_name || s.sheet}`;
  for (const s of i) {
    if (s.plan_id !== t.id) continue;
    const o = i.filter((c) => c.name === s.name && c.dir !== s.dir && s.name), r = s.dir === "out" ? "→" : "←";
    let a;
    s.name ? o.length ? o.length === 1 ? a = `${r} ${n(o[0])}` : s.dir === "in" ? a = l("← {n} senders", { n: o.length }) : a = l("{arrow} {n} targets", { arrow: r, n: o.length }) : a = s.dir === "out" ? l("→ (unused)") : l("← no source!") : a = l("no name"), e.set(s.block_id, { label: a, targets: o, ok: !!o.length || s.dir === "out" });
  }
  return e;
}
function Ul(i, t, e, n) {
  const s = t.blocks.find((o) => o.id === e);
  return !s || !zr(s.type) || Bl(s.type) || !n ? [] : Rr(i, t).filter((o) => o.dir === "in" && o.name === n);
}
class Wl {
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
function Vl(i, t) {
  let e = 0;
  for (const n of t) {
    const s = i.blocks.find((o) => o.id === n.block_id && o.params.name === n.from);
    s && (s.params = { ...s.params, name: n.to }, e++);
  }
  return e;
}
function Fl(i) {
  const t = i.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...i.map((e) => e.name)])].filter(Boolean).sort((e, n) => e.localeCompare(n));
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ql = { CHILD: 2 }, Lr = (i) => (...t) => ({ _$litDirective$: i, values: t });
let Dr = class {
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
const Kl = {}, qe = Lr(class extends Dr {
  constructor() {
    super(...arguments), this.ot = Kl;
  }
  render(i, t) {
    return t();
  }
  update(i, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((n, s) => n === this.ot[s])) return ee;
    } else if (this.ot === t) return ee;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: Gl } = Al, po = (i) => i, fo = () => document.createComment(""), $n = (i, t, e) => {
  var o;
  const n = i._$AA.parentNode, s = t === void 0 ? i._$AB : t._$AA;
  if (e === void 0) {
    const r = n.insertBefore(fo(), s), a = n.insertBefore(fo(), s);
    e = new Gl(r, a, i, i.options);
  } else {
    const r = e._$AB.nextSibling, a = e._$AM, c = a !== i;
    if (c) {
      let d;
      (o = e._$AQ) == null || o.call(e, i), e._$AM = i, e._$AP !== void 0 && (d = i._$AU) !== a._$AU && e._$AP(d);
    }
    if (r !== s || c) {
      let d = e._$AA;
      for (; d !== r; ) {
        const u = po(d).nextSibling;
        po(n).insertBefore(d, s), d = u;
      }
    }
  }
  return e;
}, Ae = (i, t, e = i) => (i._$AI(t, e), i), Xl = {}, Jl = (i, t = Xl) => i._$AH = t, Zl = (i) => i._$AH, Ns = (i) => {
  i._$AR(), i._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const mo = (i, t, e) => {
  const n = /* @__PURE__ */ new Map();
  for (let s = t; s <= e; s++) n.set(i[s], s);
  return n;
}, zs = Lr(class extends Dr {
  constructor(i) {
    if (super(i), i.type !== ql.CHILD) throw Error("repeat() can only be used in text expressions");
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
    const s = Zl(i), { values: o, keys: r } = this.dt(t, e, n);
    if (!Array.isArray(s)) return this.ut = r, o;
    const a = this.ut ?? (this.ut = []), c = [];
    let d, u, h = 0, p = s.length - 1, m = 0, v = o.length - 1;
    for (; h <= p && m <= v; ) if (s[h] === null) h++;
    else if (s[p] === null) p--;
    else if (a[h] === r[m]) c[m] = Ae(s[h], o[m]), h++, m++;
    else if (a[p] === r[v]) c[v] = Ae(s[p], o[v]), p--, v--;
    else if (a[h] === r[v]) c[v] = Ae(s[h], o[v]), $n(i, c[v + 1], s[h]), h++, v--;
    else if (a[p] === r[m]) c[m] = Ae(s[p], o[m]), $n(i, s[h], s[p]), p--, m++;
    else if (d === void 0 && (d = mo(r, m, v), u = mo(a, h, p)), d.has(a[h])) if (d.has(a[p])) {
      const f = u.get(r[m]), b = f !== void 0 ? s[f] : null;
      if (b === null) {
        const g = $n(i, s[h]);
        Ae(g, o[m]), c[m] = g;
      } else c[m] = Ae(b, o[m]), $n(i, s[h], b), s[f] = null;
      m++;
    } else Ns(s[p]), p--;
    else Ns(s[h]), h++;
    for (; m <= v; ) {
      const f = $n(i, c[v + 1]);
      Ae(f, o[m]), c[m++] = f;
    }
    for (; h <= p; ) {
      const f = s[h++];
      f !== null && Ns(f);
    }
    return this.ut = r, Jl(i, c), ee;
  }
}), ye = 24, on = 16, Yl = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", Ql = {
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
function ys(i) {
  return Ql[i];
}
const Re = "n_inputs";
function Ir(i, t = "") {
  return { id: i, name: t, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const Y = 10, O = 2 * Y, Tt = 20, kt = 20, Qs = 80;
function st(i, t = Y) {
  return Math.round(i / t) * t;
}
function ls(i, t = {}) {
  const e = i.variadic;
  if (!e) return Object.keys(i.inputs).length;
  const n = t[Re];
  return typeof n == "number" && Number.isInteger(n) ? Math.min(Math.max(n, e.min), e.max) : e.min;
}
function Ut(i, t = {}) {
  return i ? i.variadic ? Object.fromEntries(Object.entries(i.inputs).slice(0, ls(i, t))) : i.inputs : {};
}
function At(i, t) {
  var e;
  return ((e = i == null ? void 0 : i.labels) == null ? void 0 : e[t]) ?? t;
}
const jr = 14, xe = "NOTE", it = "FRAME", Hr = 36;
function Bn(i) {
  const t = (e, n) => typeof e == "number" ? e : n;
  return {
    w: st(Math.min(4e3, Math.max(80, t(i.width, 400))), Y),
    h: st(Math.min(4e3, Math.max(60, t(i.height, 240))), Y)
  };
}
const Ur = 10, tc = 14, ec = 6.4;
function nc(i) {
  const t = typeof i.width == "number" ? i.width : 200;
  return st(Math.min(800, Math.max(80, t)), Y);
}
function Wr(i, t) {
  return Vr(i, Math.max(4, Math.floor((t - 2 * Ur) / ec)));
}
function Vr(i, t) {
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
function Fr(i, t) {
  const e = nc(i), n = t ? Wr(t, e).length : 1;
  return { w: e, h: st(n * tc + 2 * Ur, Y) };
}
function $t(i, t = {}, e) {
  if (!i) return { w: Qs, h: Tt + kt };
  if (i.box) return { w: i.box.w, h: i.box.h };
  if (i.type === xe) return Fr(t, e);
  if (i.type === it) return Bn(t);
  if (i.category === "ref") return { w: 6 * Y, h: 2 * kt };
  const n = Ut(i, t), s = Math.max(Object.keys(n).length, Object.keys(i.outputs).length, 1), o = (u) => At(i, u).length, r = Math.max(0, ...Object.keys(n).map(o)) + Math.max(0, ...Object.keys(i.outputs).map(o)), a = ys(i.type) ? ye + 8 : 0, c = i.labels ? i.symbol.length * 7 + 24 : 0;
  return { w: Math.max(Qs, st(Math.max(r * 7 + 30 + a, c), Y * 2)), h: Tt + s * kt + (i.variadic ? jr : 0) };
}
function fi(i) {
  const { w: t, h: e } = $t(i), n = (a) => a.length ? Math.max(...a.map((c) => c.length)) * 6.2 + 8 : 0, s = n(Object.keys(i.inputs).map((a) => At(i, a))), o = t - n(Object.keys(i.outputs).map((a) => At(i, a))), r = Math.max(1, Math.min(1.6, (o - s - 8) / ye, (e - Tt - 8) / on));
  return { x: (s + o) / 2, y: (Tt + e) / 2, scale: r };
}
const we = /^AREA_IN_/, ke = /^AREA_OUT_/;
function qr(i) {
  if (we.test(i.type) || ke.test(i.type)) return String(i.params.name ?? "");
  const t = i.params.entity_id || (i.type === "OUT_DATA" ? i.params.service : "");
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = i.params.value;
  if (e !== null && typeof e == "object") {
    const n = JSON.stringify(e);
    return n.length > 26 ? `${n.slice(0, 25)}…` : n;
  }
  return e == null ? "" : String(e);
}
const yo = 34, Rs = 6;
function Kr(i) {
  if (!i) return [];
  const t = Vr(i, yo);
  if (t.length <= Rs) return t;
  const e = t[Rs - 1].slice(0, yo - 2);
  return [...t.slice(0, Rs - 1), `${e} …`];
}
function Gr(i, t) {
  const e = qr(i), n = Kr(i.comment), s = Math.max(e.length, ...n.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (s - t) / 2), h: (e ? 13 : 0) + n.length * 11 + 8 };
}
function ne(i, t) {
  const { w: e, h: n } = $t(t, i.params, i.comment);
  return { x: i.x, y: i.y, w: e, h: n };
}
function pt(i, t) {
  if (!t) return [];
  const { w: e } = $t(t, i.params);
  if (t.box) return t.box.ports.map((s) => ({ ...s, x: i.x + s.x, y: i.y + s.y }));
  const n = [];
  if (t.category === "ref") {
    const s = i.y + kt;
    for (const o of Object.keys(t.inputs)) n.push({ name: o, x: i.x, y: s, dir: "in" });
    for (const o of Object.keys(t.outputs)) n.push({ name: o, x: i.x + e, y: s, dir: "out" });
    return n;
  }
  return Object.keys(Ut(t, i.params)).forEach(
    (s, o) => n.push({ name: s, x: i.x, y: i.y + Tt + o * kt + kt / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (s, o) => n.push({ name: s, x: i.x + e, y: i.y + Tt + o * kt + kt / 2, dir: "out" })
  ), n;
}
function Xr(i, t, e = 15) {
  if (t.x >= i.x + 2 * e) {
    const s = st((i.x + t.x) / 2);
    return [i, { x: s, y: i.y }, { x: s, y: t.y }, t];
  }
  const n = Math.round((i.y + t.y) / 2);
  return [i, { x: i.x + e, y: i.y }, { x: i.x + e, y: n }, { x: t.x - e, y: n }, { x: t.x - e, y: t.y }, t];
}
function Ke(i, t) {
  const e = Math.round(t.c);
  (i.get(e) ?? i.set(e, []).get(e)).push(t);
}
const cs = Math.ceil(Y / 2) - 1;
function Jr(i, t, e, n, s) {
  const o = Math.round(t);
  for (let r = -cs; r <= cs; r++) {
    const a = i.get(o + r);
    if (a) {
      for (const c of a) if (c.net !== s && c.lo < n - 0.5 && e < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function Ge(i, t, e, n, s) {
  const o = Math.round(t);
  let r = 0;
  for (let a = -cs; a <= cs; a++) {
    const c = i.get(o + a);
    if (c)
      for (const d of c) {
        const u = Math.min(n, d.hi) - Math.max(e, d.lo);
        d.net !== s && u > 0.5 && (r += ac + u);
      }
  }
  return r;
}
function Bs(i, t, e, n, s) {
  return Jr(i, t, Math.min(e, n), Math.max(e, n), s) ? Qr : 0;
}
const Zr = 300, ti = 120, sc = 60;
function Yr(i, t) {
  if (i.type === it) return [];
  const { w: e, h: n } = $t(t, i.params, i.comment), [s, o] = Hn(i, t), r = [{ x: i.x, y: i.y, w: e, h: n, hit: Zr }];
  return s && r.push({ ...s, hit: ti }), o && r.push({ ...o, hit: ti / 2 }), r;
}
const ic = Y;
function Hn(i, t) {
  if (i.type === it || i.type === xe) return [void 0, void 0];
  const { w: e, h: n } = $t(t, i.params, i.comment), s = Gr(i, e), o = ic;
  return [s.h > 8 ? { x: i.x - s.ext - o, y: i.y + n, w: e + 2 * s.ext + 2 * o, h: s.h - 8 + o } : void 0, { x: i.x - o, y: i.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const zt = 100;
class oc {
  constructor(t) {
    this.cells = /* @__PURE__ */ new Map();
    const e = t.filter((n) => n.hit === Zr).map((n) => ({ x: n.x - O, y: n.y - O, w: n.w + 2 * O, h: n.h + 2 * O, hit: sc }));
    this.halos = new Set(e), this.list = [...t, ...e];
    for (const n of this.list)
      for (let s = Math.floor(n.x / zt); s <= Math.floor((n.x + n.w) / zt); s++)
        for (let o = Math.floor(n.y / zt); o <= Math.floor((n.y + n.h) / zt); o++) {
          const r = s * 100003 + o;
          (this.cells.get(r) ?? this.cells.set(r, []).get(r)).push(n);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, n) {
    if (!this.list.length) return 0;
    const [s, o] = e < n ? [e, n] : [n, e], r = Math.floor(t / zt), a = Math.floor(s / zt);
    let c = 0;
    for (let d = a; d <= Math.floor(o / zt); d++)
      for (const u of this.cells.get(d * 100003 + r) ?? [])
        Math.max(Math.floor(u.x / zt), a) === d && u.y + 0.5 < t && t < u.y + u.h - 0.5 && u.x + 0.5 < o && s < u.x + u.w - 0.5 && (!this.halos.has(u) || Math.min(o, u.x + u.w) - Math.max(s, u.x) > O + 0.5) && (c += u.hit);
    return c;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, n) {
    if (!this.list.length) return 0;
    const [s, o] = e < n ? [e, n] : [n, e], r = Math.floor(t / zt), a = Math.floor(s / zt);
    let c = 0;
    for (let d = a; d <= Math.floor(o / zt); d++)
      for (const u of this.cells.get(r * 100003 + d) ?? [])
        Math.max(Math.floor(u.y / zt), a) === d && u.x + 0.5 < t && t < u.x + u.w - 0.5 && u.y + 0.5 < o && s < u.y + u.h - 0.5 && (!this.halos.has(u) || Math.min(o, u.y + u.h) - Math.max(s, u.y) > O + 0.5) && (c += u.hit);
    return c;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, n, s) {
    const o = /* @__PURE__ */ new Set(), [r, a] = [Math.min(n, s) - 200, Math.max(n, s) + 200];
    for (const c of this.list)
      !this.halos.has(c) && c.x < e && t < c.x + c.w && c.y < a && r < c.y + c.h && (o.add(Math.floor(c.y / O) * O - O), o.add(Math.ceil((c.y + c.h) / O) * O + O));
    return [...o].sort((c, d) => Math.abs(c - (n + s) / 2) - Math.abs(d - (n + s) / 2)).slice(0, 12);
  }
}
const rc = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((i) => i * O), Qr = 1e3, go = [...rc, ...[1, -1, 3, -3, 5, -5, 7, -7].map((i) => i * Y)], ac = 100, lc = 30, cc = 50, dc = 25, vo = 80, Gt = (i) => Math.abs(i % O) > 0.5 ? 1 : 0;
function Ls(i, t, e) {
  const n = [];
  for (let s = Math.ceil(i / Y) * Y; s <= t; s += Y) n.push(s);
  return n.sort((s, o) => Gt(s) - Gt(o) || Math.abs(s - e) - Math.abs(o - e) || o - s);
}
function hc(i, t, e = 15) {
  return t.x >= i.x + 2 * e;
}
function uc(i, t, e, n = []) {
  const s = [];
  for (const [h, p] of t) {
    const m = p.filter((w) => i[w].y === void 0 && i[w].xa === void 0 && i[w].xb === void 0);
    if (!m.length) continue;
    const v = i[m[0]].a, f = m.map((w) => i[w].b.y), [b, g] = [Math.min(v.y, ...f), Math.max(v.y, ...f)];
    if (g - b < 0.5) continue;
    const x = m.map((w) => i[w].x).find((w) => w !== void 0), k = Math.max(...m.map((w) => i[w].b.x)) - e / 2, $ = Math.min(...m.map((w) => i[w].b.x)) - e / 2;
    s.push({ net: h, lo: b, hi: g, minX: v.x + e / 2, maxX: $, src: v.y, dst: f, manual: x !== void 0 && x <= k ? x : void 0 });
  }
  const o = s.map((h, p) => p), r = (h) => o[h] === h ? h : o[h] = r(o[h]);
  for (let h = 0; h < s.length; h++)
    for (let p = h + 1; p < s.length; p++) {
      const [m, v] = [s[h], s[p]];
      m.minX < v.maxX && v.minX < m.maxX && m.lo < v.hi && v.lo < m.hi && (o[r(h)] = r(p));
    }
  const a = /* @__PURE__ */ new Map();
  s.forEach((h, p) => (a.get(r(p)) ?? a.set(r(p), []).get(r(p))).push(h));
  const c = (h, p) => h > p.lo + 0.5 && h < p.hi - 0.5, d = (h, p) => h.dst.filter((m) => c(m, p)).length + (c(p.src, h) ? 1 : 0), u = /* @__PURE__ */ new Map();
  for (const h of a.values()) {
    if (h.length < 2) continue;
    h.sort((R, q) => Math.min(...R.dst) - Math.min(...q.dst));
    const p = [];
    for (const R of h) {
      let q = 0, ht = 1 / 0;
      for (let ft = 0; ft <= p.length; ft++) {
        const Mt = p.slice(0, ft).reduce((Nt, yt) => Nt + d(yt, R), 0) + p.slice(ft).reduce((Nt, yt) => Nt + d(R, yt), 0);
        Mt < ht && ([q, ht] = [ft, Mt]);
      }
      p.splice(q, 0, R);
    }
    const m = Math.min(...p.map((R) => R.maxX));
    let v = Math.min(...p.map((R) => R.minX));
    const [f, b] = [Math.min(...p.map((R) => R.lo)), Math.max(...p.map((R) => R.hi))], g = n.filter((R) => R.hit >= ti && R.y < b && f < R.y + R.h && R.x + R.w > v && R.x + R.w < m).map((R) => R.x + R.w), x = Math.max(v, ...g);
    m - x >= (p.length + 1) * O && (v = x);
    const [k, $] = [Math.ceil(v / O) * O, Math.floor(m / O) * O], w = Math.max(k, Math.floor(((v + m) / 2 - (p.length - 1) * O / 2) / O) * O), z = [{ k: -1, x: k - O }];
    p.forEach((R, q) => R.manual !== void 0 && z.push({ k: q, x: R.manual })), z.push({ k: p.length, x: $ + O });
    for (let R = 0; R < z.length - 1; R++) {
      const [q, ht] = [z[R], z[R + 1]], [ft, Mt] = [Math.floor(q.x / O + 1 + 1e-6) * O, Math.ceil(ht.x / O - 1 - 1e-6) * O], Nt = ft + (ht.k - q.k - 2) * O <= Mt;
      for (let yt = q.k + 1; yt < ht.k; yt++) {
        const M = w + yt * O;
        u.set(p[yt].net, Nt ? Math.min(Math.max(M, ft + (yt - q.k - 1) * O), Mt - (ht.k - yt - 1) * O) : M);
      }
    }
  }
  return u;
}
function ta(i, t = 15, e = []) {
  const n = new oc(e), s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), r = new Array(i.length), a = /* @__PURE__ */ new Map();
  i.forEach((M, E) => {
    hc(M.a, M.b, t) && (a.get(M.net) ?? a.set(M.net, []).get(M.net)).push(E);
  });
  const c = /* @__PURE__ */ new Map(), d = mn + fn - 1, u = (M, E, A) => M > E + 1 && M < A - 1, h = (M, E) => {
    let A = 0;
    for (let P = 1; P < E.length - 1; P++) {
      const U = E[P];
      for (const G of [E[P - 1], E[P + 1]]) {
        if (G.y !== U.y || G.x === U.x) continue;
        const et = Math.sign(G.x - U.x);
        for (let Z = 1; Z <= d; Z++)
          for (const rt of s.get(Math.round(U.x) + et * Z) ?? []) rt.net !== M && u(U.y, rt.lo, rt.hi) && A++;
      }
    }
    for (let P = 0; P < E.length - 1; P++) {
      const [U, G] = [E[P], E[P + 1]];
      if (U.x !== G.x) continue;
      const [et, Z] = [Math.min(U.y, G.y), Math.max(U.y, G.y)];
      for (let rt = -d; rt <= d; rt++)
        for (const at of c.get(Math.round(U.x) + rt) ?? [])
          at.net !== M && at.s === Math.sign(U.x - at.x) && u(at.y, et, Z) && A++;
    }
    return A * dc;
  }, p = (M, E) => {
    let A = 0;
    for (let P = 0; P < E.length - 1; P++) {
      const [U, G] = [E[P], E[P + 1]], et = U.y === G.y, [Z, rt, at] = et ? [U.y, Math.min(U.x, G.x), Math.max(U.x, G.x)] : [U.x, Math.min(U.y, G.y), Math.max(U.y, G.y)];
      for (const [gt, vt] of et ? s : o)
        if (u(gt, rt, at))
          for (const lt of vt) lt.net !== M && u(Z, lt.lo, lt.hi) && A++;
    }
    return A;
  }, m = (M, E) => {
    for (let A = 1; A < M.length - 1; A++) {
      const P = M[A];
      for (const U of [M[A - 1], M[A + 1]])
        if (U.y === P.y && U.x !== P.x) {
          const G = Math.round(P.x);
          (c.get(G) ?? c.set(G, []).get(G)).push({ x: P.x, y: P.y, s: Math.sign(U.x - P.x), net: E });
        }
    }
    for (let A = 0; A < M.length - 1; A++) {
      const [P, U] = [M[A], M[A + 1]];
      P.x === U.x ? Ke(s, { c: P.x, lo: Math.min(P.y, U.y), hi: Math.max(P.y, U.y), net: E }) : Ke(o, { c: P.y, lo: Math.min(P.x, U.x), hi: Math.max(P.x, U.x), net: E });
    }
  }, v = (M) => {
    for (const E of i)
      M !== void 0 && E.net !== M || (Ke(o, { c: E.a.y, lo: E.a.x, hi: E.a.x + t / 2, net: E.net }), Ke(o, { c: E.b.y, lo: E.b.x - t / 2, hi: E.b.x, net: E.net }));
  };
  v();
  const f = (M) => {
    for (const E of [s, o]) for (const [A, P] of E) E.set(A, P.filter((U) => U.net !== M));
    for (const [E, A] of c) c.set(E, A.filter((P) => P.net !== M));
    v(M);
  }, b = [], g = (M, E) => {
    const [A, P] = [M.x, E.x];
    if (P < M.lo || P > M.hi || A < E.lo || A > E.hi) return !1;
    const U = M.crossings() + E.crossings();
    f(E.net);
    let G = !1;
    return M.fits(P) && (M.place(P), E.fits(A) && (E.place(A), G = M.crossings() + E.crossings() < U)), G || (M.place(A), E.place(P)), G;
  }, x = /* @__PURE__ */ new Map(), k = /* @__PURE__ */ new Set();
  for (const [M, E] of a) {
    const A = i[E[0]].a;
    Ke(x, { c: A.y, lo: A.x, hi: Math.min(...E.map((P) => i[P].b.x)), net: M });
    for (const P of E) Ke(x, { c: i[P].b.y, lo: A.x, hi: i[P].b.x, net: M });
  }
  const $ = (M, E, A, P) => {
    const [U, G] = A < P ? [A, P] : [P, A];
    let et = 0;
    for (const Z of x.get(Math.round(E)) ?? []) Z.net !== M && !k.has(Z.net) && Z.lo < G - 0.5 && U < Z.hi - 0.5 && et++;
    return et * cc;
  }, w = (M) => Math.min(...M.map((E) => i[E].b.x)) - i[M[0]].a.x, z = [...a].sort(([, M], [, E]) => w(M) - w(E)), R = uc(i, a, t, e), q = (M, E, A, P) => Bs(s, E, A, P, M) + n.v(E, A, P), ht = (M, E, A, P) => Ge(o, E, Math.min(A, P), Math.max(A, P), M) + n.h(E, A, P) + $(M, E, A, P), ft = (M, E, A, P, U, G, et) => {
    const Z = P.map((at) => ht(A, M.y, M.x, at)), rt = U.map((at) => ht(A, E.y, at, E.x));
    for (const at of G) {
      const gt = P.map((lt, bt) => lc + Z[bt] + q(A, lt, M.y, at)), vt = U.map((lt, bt) => rt[bt] + q(A, lt, at, E.y));
      P.forEach(
        (lt, bt) => U.forEach((S, N) => {
          if (S <= lt || gt[bt] + vt[N] >= et.cost) return;
          let H = gt[bt] + vt[N] + ht(A, at, lt, S) + vo * (Gt(at) + Gt(lt) + Gt(S));
          if (H >= et.cost) return;
          const V = [M, { x: lt, y: M.y }, { x: lt, y: at }, { x: S, y: at }, { x: S, y: E.y }, E];
          H += h(A, V), H < et.cost && (et = { cost: H, pts: V });
        })
      );
    }
    return et;
  }, Mt = (M) => {
    const E = (A) => M.slice().sort((P, U) => Gt(P) - Gt(U) || A * (P - U)).slice(0, 6);
    return [E(1), E(-1)];
  }, Nt = (M, E) => {
    const A = Math.round((M.y + E.y) / 2 / O) * O;
    return [...go.map((P) => A + P), ...n.around(M.x, E.x, M.y, E.y)];
  };
  for (const [M, E] of z) {
    k.add(M);
    const A = i[E[0]].a, P = A.x + t / 2, U = E.filter((_) => i[_].y !== void 0 || i[_].xa !== void 0 || i[_].xb !== void 0);
    for (const _ of U) {
      const { b: C, y: j, xa: nt, xb: Q } = i[_], [dt, mt] = Mt(Ls(P + 0.5, C.x - t / 2 - 0.5, A.x)), Bt = nt !== void 0 ? [Math.max(nt, P)] : dt, Ss = Q !== void 0 ? [Math.min(Q, C.x - t / 2)] : mt, Vt = st((A.x + C.x) / 2), Fe = { cost: 1 / 0, pts: [A, { x: Vt, y: A.y }, { x: Vt, y: C.y }, C] };
      r[_] = Pe(ft(A, C, M, Bt, Ss, j !== void 0 ? [j] : Nt(A, C), Fe).pts), m(r[_], M);
    }
    const G = E.filter((_) => !U.includes(_));
    if (!G.length) continue;
    const et = Math.min(...G.map((_) => i[_].b.x)), Z = G.map((_) => i[_].b.y), rt = Math.min(A.y, ...Z), at = Math.max(A.y, ...Z), gt = et - t / 2, vt = G.map((_) => i[_].x).find((_) => _ !== void 0), lt = (_) => G.map((C) => {
      const j = (Q) => Math.floor((i[C].b.x - t / 2) / Q) * Q, nt = _ <= i[C].b.x - t / 2 ? _ : Math.max(P, j(O) >= P ? j(O) : j(Y));
      return Pe([A, { x: nt, y: A.y }, { x: nt, y: i[C].b.y }, i[C].b]);
    }), bt = (_) => {
      lt(_).forEach((C, j) => {
        r[G[j]] = C, m(C, M);
      });
    }, S = Math.max(...G.map((_) => i[_].b.x)) - t / 2;
    if (vt !== void 0 && vt <= S) {
      bt(Math.max(vt, P));
      continue;
    }
    const N = st((A.x + et) / 2), H = (_) => (Jr(s, _, rt, at, M) ? Qr : 0) + Ge(o, A.y, A.x, _, M) + n.h(A.y, A.x, _) + n.v(_, rt, at) + G.reduce((C, j) => C + Ge(o, i[j].b.y, _, i[j].b.x, M) + n.h(i[j].b.y, _, i[j].b.x), 0), V = () => {
      const _ = vt !== void 0 ? gt : R.get(M) ?? N, C = Ls(P + 0.5, gt - 0.5, _).filter((Q) => H(Q) === 0), j = C.filter((Q) => lt(Q).every((dt) => h(M, dt) === 0)), nt = (Q) => lt(Q).reduce((dt, mt) => dt + 1e3 * p(M, mt), 0) + G.reduce((dt, mt) => dt + $(M, i[mt].b.y, Q, i[mt].b.x), 0) + $(M, A.y, A.x, Q);
      return j.length ? j.reduce((Q, dt) => nt(dt) < nt(Q) ? dt : Q) : C[0];
    }, I = V();
    if (I !== void 0) {
      bt(I);
      const _ = {
        net: M,
        x: I,
        lo: P,
        hi: gt,
        crossings: () => G.reduce((C, j) => C + p(M, r[j]), 0),
        fits: (C) => H(C) === 0 && lt(C).every((j) => h(M, j) === 0),
        place: (C) => {
          f(M), bt(C), _.x = C;
        },
        again: () => {
          const C = _.crossings();
          if (!C) return !1;
          const j = V();
          return j === void 0 || lt(j).reduce((nt, Q) => nt + p(M, Q), 0) >= C ? !1 : (_.place(j), !0);
        }
      };
      b.push(_);
      continue;
    }
    for (const _ of G) {
      const C = i[_].b, j = st((A.x + C.x) / 2), nt = Ls(P + 0.5, C.x - t / 2 - 0.5, j);
      let Q = { cost: 1 / 0, pts: [A, { x: j, y: A.y }, { x: j, y: C.y }, C] };
      for (const dt of nt) {
        let mt = ht(M, A.y, A.x, dt) + q(M, dt, A.y, C.y) + ht(M, C.y, dt, C.x);
        const Bt = [A, { x: dt, y: A.y }, { x: dt, y: C.y }, C];
        if (mt < Q.cost && (mt += h(M, Bt)), mt < Q.cost && (Q = { cost: mt, pts: Bt }), mt === 0) break;
      }
      if (Q.cost > 0) {
        const [dt, mt] = Mt(nt);
        Q = ft(A, C, M, dt, mt, Nt(A, C), Q);
      }
      r[_] = Pe(Q.pts), m(r[_], M);
    }
  }
  let yt = 300;
  for (let M = 0; M < 3; M++) {
    let E = !1;
    for (const A of b) E = A.again() || E;
    for (const A of b)
      for (const P of b)
        A !== P && yt > 0 && A.crossings() > 0 && P.crossings() > 0 && (yt--, g(A, P) && (E = !0));
    if (!E) break;
  }
  return i.forEach(({ a: M, b: E, net: A, y: P, xa: U, xb: G }, et) => {
    if (r[et]) return;
    const Z = Xr(M, E, t);
    if (Z.length === 6) {
      const rt = [0, 1, 2, 3], at = Math.ceil(Z[1].x / O) * O, gt = Math.floor(Z[3].x / O) * O;
      Z[2].y = Math.round(Z[2].y / O) * O;
      const vt = U !== void 0 ? [Math.max(U, M.x + t / 2)] : rt.map((N) => at + N * O), lt = G !== void 0 ? [Math.min(G, E.x - t / 2)] : rt.map((N) => gt - N * O), bt = P !== void 0 ? [P] : [...go.map((N) => Z[2].y + N), ...n.around(Math.min(M.x, E.x) - t, Math.max(M.x, E.x) + t, M.y, E.y)];
      let S = { cost: 1 / 0, x1: vt[0], x2: lt[0], y: bt[0] };
      t: for (const N of bt)
        for (const H of vt)
          for (const V of lt) {
            const I = Ge(o, M.y, M.x, H, A) + Bs(s, H, M.y, N, A) + Ge(o, N, Math.min(H, V), Math.max(H, V), A) + Bs(s, V, N, E.y, A) + Ge(o, E.y, V, E.x, A) + n.h(M.y, M.x, H) + n.v(H, M.y, N) + n.h(N, H, V) + n.v(V, N, E.y) + n.h(E.y, V, E.x) + h(A, [M, { x: H, y: M.y }, { x: H, y: N }, { x: V, y: N }, { x: V, y: E.y }, E]) + vo * Gt(N);
            if (I < S.cost && (S = { cost: I, x1: H, x2: V, y: N }), I === 0) break t;
          }
      Z[1] = { x: S.x1, y: M.y }, Z[2] = { x: S.x1, y: S.y }, Z[3] = { x: S.x2, y: S.y }, Z[4] = { x: S.x2, y: E.y };
    }
    r[et] = Pe(Z), m(r[et], A);
  }), { routes: r, junctions: yc(i.map((M) => M.net), r) };
}
function bo(i, t, e = Y / 2) {
  const n = i.flatMap((o, r) => o.slice(1).map((a, c) => ({ net: t[r], p: o[c], q: a }))), s = [];
  for (let o = 0; o < n.length; o++)
    for (let r = o + 1; r < n.length; r++) {
      const [a, c] = [n[o], n[r]];
      if (a.net === c.net) continue;
      const d = a.p.y === a.q.y && c.p.y === c.q.y && Math.abs(a.p.y - c.p.y) < e, u = !d && a.p.x === a.q.x && c.p.x === c.q.x && Math.abs(a.p.x - c.p.x) < e;
      if (!d && !u) continue;
      const h = d ? "x" : "y", p = Math.max(Math.min(a.p[h], a.q[h]), Math.min(c.p[h], c.q[h])), m = Math.min(Math.max(a.p[h], a.q[h]), Math.max(c.p[h], c.q[h]));
      m - p > 0.5 && s.push({ dir: d ? "h" : "v", c: d ? a.p.y : a.p.x, lo: p, hi: m });
    }
  return s;
}
function pc(i, t, e, n, s = Y) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((c, d) => {
    const u = `${c}|${e[d][1]}`;
    (o.get(u) ?? o.set(u, []).get(u)).push(d);
  });
  const r = (c, d, u, h, p, m) => (o.get(`${c}|${d}`) ?? []).some((v) => {
    const f = i[v];
    for (let b = 0; b < f.length - 1; b++) {
      const [g, x] = [f[b], f[b + 1]];
      if (u ? g.y !== x.y || Math.abs(g.y - h) > 0.5 : g.x !== x.x || Math.abs(g.x - h) > 0.5) continue;
      const [k, $] = u ? [Math.min(g.x, x.x), Math.max(g.x, x.x)] : [Math.min(g.y, x.y), Math.max(g.y, x.y)];
      if (k <= p + 0.5 && m - 0.5 <= $) return !0;
    }
    return !1;
  }), a = [];
  for (let c = 0; c < i.length; c++) {
    const d = i[c];
    for (let u = 0; u < d.length - 1; u++) {
      const [h, p] = [d[u], d[u + 1]], m = h.y === p.y;
      for (const { id: v, r: f } of n) {
        if (v === e[c][0] || v === e[c][1]) continue;
        const [b, g, x, k] = [f.x - s, f.x + f.w + s, f.y - s, f.y + f.h + s], [$, w] = m ? [Math.max(Math.min(h.x, p.x), b), Math.min(Math.max(h.x, p.x), g)] : [Math.max(Math.min(h.y, p.y), x), Math.min(Math.max(h.y, p.y), k)];
        (m ? x + 0.5 < h.y && h.y < k - 0.5 : b + 0.5 < h.x && h.x < g - 0.5) && w - $ > s + 0.5 && !r(t[c], v, m, m ? h.y : h.x, $, w) && a.push({ dir: m ? "h" : "v", c: m ? h.y : h.x, r: f, id: v, n: c });
      }
    }
  }
  return a;
}
function fc(i, t) {
  const e = [];
  return i.forEach((n, s) => {
    for (let o = 0; o < n.length - 1; o++) {
      const [r, a] = [n[o], n[o + 1]], c = r.y === a.y;
      for (const { id: d, r: u } of t)
        (c ? u.y + 0.5 < r.y && r.y < u.y + u.h - 0.5 && Math.max(r.x, a.x) > u.x + 0.5 && Math.min(r.x, a.x) < u.x + u.w - 0.5 : u.x + 0.5 < r.x && r.x < u.x + u.w - 0.5 && Math.max(r.y, a.y) > u.y + 0.5 && Math.min(r.y, a.y) < u.y + u.h - 0.5) && e.push({ dir: c ? "h" : "v", c: c ? r.y : r.x, r: u, id: d, n: s });
    }
  }), e;
}
function mc(i) {
  const t = [];
  for (const e of i)
    for (let n = 0; n < e.length - 1; n++) {
      const [s, o] = [e[n], e[n + 1]];
      s.y === o.y && s.x !== o.x && Gt(s.y) ? t.push({ dir: "h", c: s.y }) : s.x === o.x && s.y !== o.y && Gt(s.x) && t.push({ dir: "v", c: s.x });
    }
  return t;
}
function yc(i, t) {
  const e = /* @__PURE__ */ new Map();
  i.forEach((s, o) => (e.get(s) ?? e.set(s, []).get(s)).push(t[o]));
  const n = [];
  for (const [s, o] of e) {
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
        for (const [p, m] of r)
          if (p.x === m.x && Math.abs(p.x - d.x) < 0.5) {
            const v = Math.min(p.y, m.y), f = Math.max(p.y, m.y);
            d.y >= v - 0.5 && d.y <= f + 0.5 && (v < d.y - 0.5 && h.add("u"), f > d.y + 0.5 && h.add("d"));
          } else if (p.y === m.y && Math.abs(p.y - d.y) < 0.5) {
            const v = Math.min(p.x, m.x), f = Math.max(p.x, m.x);
            d.x >= v - 0.5 && d.x <= f + 0.5 && (v < d.x - 0.5 && h.add("l"), f > d.x + 0.5 && h.add("r"));
          }
        h.size >= 3 && n.push({ x: d.x, y: d.y, net: s });
      }
  }
  return n;
}
function xo(i, t) {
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
function Pe(i) {
  return i.filter((t, e) => e === 0 || t.x !== i[e - 1].x || t.y !== i[e - 1].y);
}
const fn = 5, mn = 6;
function ea(i, t = fn, e = mn) {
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
      const [p, m] = [o[d], o[h + 1]], v = ($) => $ > 0 && $ < o.length - 1 ? vc : e + t, [f, b] = u > 0 ? [d, h + 1] : [h + 1, d], g = Math.min(p.x, m.x) + v(f), x = Math.max(p.x, m.x) - v(b), k = [];
      for (let $ = s(g); $ < n.length && n[$].x < x; $++) {
        const w = n[$];
        w.net !== r && p.y > w.y1 + 1 && p.y < w.y2 - 1 && k.push(w.x);
      }
      k.sort(($, w) => u * ($ - w));
      for (const [$, w] of k.entries()) {
        if ($ > 0 && Math.abs(w - k[$ - 1]) <= 2 * t) continue;
        let z = d;
        for (; z < h && u * (w - o[z + 1].x) > 0; ) z++;
        a[z].push(w);
      }
      d = h + 1;
    }
    return a;
  });
}
function gc(i, t, e = fn, n = mn) {
  const s = i.map((a, c) => ({ pts: a, net: t[c] })), o = ea(s, e, n), r = [];
  return s.forEach(
    ({ pts: a }, c) => o[c].forEach((d, u) => {
      const [h, p] = [a[u], a[u + 1]];
      for (const m of d)
        u > 0 && a[u - 1].x === h.x && Math.abs(m - h.x) < n + e ? r.push({ corner: h.x, x: m }) : u + 1 < a.length - 1 && a[u + 2].x === p.x && Math.abs(p.x - m) < n + e && r.push({ corner: p.x, x: m });
    })
  ), r;
}
function wo(i, t = mn, e, n = fn, s) {
  const o = Pe(i);
  if (o.length < 2) return "";
  const r = mi(o, e, t, n);
  let a = `M${o[0].x} ${o[0].y}`;
  const c = (u) => {
    for (const h of r.segs[u] ?? []) a += h.lead + h.arc;
  };
  for (let u = 1; u < o.length - 1; u++) {
    c(u - 1);
    const [h, p, m] = [o[u - 1], o[u], o[u + 1]], v = Math.hypot(p.x - h.x, p.y - h.y), f = Math.hypot(m.x - p.x, m.y - p.y), b = Math.min(t, v / 2, f / 2);
    if (h.x === p.x && p.x === m.x || h.y === p.y && p.y === m.y) continue;
    if (b <= 0 || s != null && s.has(`${p.x},${p.y}`) || r.merged.has(u)) {
      a += `L${p.x} ${p.y}`;
      continue;
    }
    const g = p.x - Math.sign(p.x - h.x) * b, x = p.y - Math.sign(p.y - h.y) * b, k = p.x + Math.sign(m.x - p.x) * b, $ = p.y + Math.sign(m.y - p.y) * b;
    a += `L${g} ${x}Q${p.x} ${p.y} ${k} ${$}`;
  }
  c(o.length - 2);
  const d = o[o.length - 1];
  return `${a}L${d.x} ${d.y}`;
}
const vc = 3;
function mi(i, t, e, n) {
  const s = /* @__PURE__ */ new Set();
  return { segs: i.slice(0, -1).map((r, a) => {
    const c = i[a + 1], d = t == null ? void 0 : t[a];
    if (!(d != null && d.length) || r.y !== c.y) return [];
    const u = Math.sign(c.x - r.x), h = (m) => u > 0 === m ? 1 : 0, p = [];
    return d.forEach((m, v) => {
      const f = v === 0 && a > 0 && i[a - 1].x === r.x && Math.abs(m - r.x) < e + n, b = !f && v === d.length - 1 && a + 1 < i.length - 1 && i[a + 2].x === c.x && Math.abs(c.x - m) < e + n;
      if (f) {
        const g = i[a - 1].y > r.y, x = m + u * n;
        s.add(a);
        const k = Math.abs(x - r.x) / 2;
        p.push({ x: m, lead: `L${r.x} ${r.y}`, from: r, rx: k, ry: k, sweep: h(g), arc: `A${k} ${k} 0 0 ${h(g)} ${x} ${r.y}` });
      } else if (b) {
        const g = i[a + 2].y < c.y, x = { x: m - u * n, y: r.y };
        s.add(a + 1);
        const k = Math.abs(c.x - x.x) / 2;
        p.push({ x: m, lead: `L${x.x} ${x.y}`, from: x, rx: k, ry: k, sweep: h(g), arc: `A${k} ${k} 0 0 ${h(g)} ${c.x} ${c.y}` });
      } else {
        const g = { x: m - u * n, y: r.y };
        p.push({ x: m, lead: `L${g.x} ${g.y}`, from: g, rx: n, ry: n, sweep: h(!0), arc: `A${n} ${n} 0 0 ${h(!0)} ${m + u * n} ${r.y}` });
      }
    }), p;
  }), merged: s };
}
function bc(i, t, e = fn, n = mn) {
  if (!(t != null && t.some((o) => o == null ? void 0 : o.length))) return "";
  const s = Pe(i);
  return mi(s, t, n, e).segs.flat().map((o) => `M${o.from.x} ${o.from.y}${o.arc}`).join("");
}
function xc(i, t, e = fn, n = 50, s = mn) {
  if (!(t != null && t.some((d) => d == null ? void 0 : d.length))) return "";
  const o = Pe(i), r = e * Math.cos(n * Math.PI / 180), a = (d) => +d.toFixed(2);
  let c = "";
  for (const d of mi(o, t, s, e).segs.flat()) {
    const u = d.sweep === 1 ? 1 : -1, h = Math.sign(d.x - d.from.x) || 1, p = d.from.x + h * d.rx, m = h > 0 == u > 0, v = (g) => {
      const x = Math.max(-1, Math.min(1, (g - p) / d.rx));
      return { x: g, y: d.from.y + (m ? -1 : 1) * d.ry * Math.sqrt(1 - x * x) };
    }, f = v(d.x - h * r), b = v(d.x + h * r);
    c += `M${a(f.x)} ${a(f.y)}A${d.rx} ${d.ry} 0 0 ${d.sweep} ${a(b.x)} ${a(b.y)}`;
  }
  return c;
}
function ko(i, t, e, n) {
  return { x: Math.min(i, e), y: Math.min(t, n), w: Math.abs(e - i), h: Math.abs(n - t) };
}
function yi(i, t) {
  return t.x >= i.x && t.y >= i.y && t.x + t.w <= i.x + i.w && t.y + t.h <= i.y + i.h;
}
function na(i, t) {
  return i.x < t.x + t.w && t.x < i.x + i.w && i.y < t.y + t.h && t.y < i.y + i.h;
}
function sa(i, t, e, n, s = 1) {
  const o = ys(i);
  if (!o) return "";
  const r = t - ye * s / 2, a = e - on * s / 2;
  return L`<g class="glyph" transform="translate(${r} ${a}) scale(${s})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${n}">
    ${o.axes ? L`<path class="axes" d=${Yl} stroke="currentColor" stroke-width=${0.9 / s} opacity="0.45"></path>` : ""}
    ${o.thin ? L`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / s} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${n} stroke-width=${1.6 / Math.sqrt(s)}></path>
  </g>`;
}
function wc(i, t = 26) {
  if (!ys(i)) return "";
  const e = t * on / ye;
  return L`<svg width=${t} height=${e} viewBox="-1 -1 ${ye + 2} ${on + 2}" aria-hidden="true">
    ${sa(i, ye / 2, on / 2, "currentColor")}</svg>`;
}
let Ln = null, Dn = null, $o = null;
const kc = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, $c = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function Sc(i) {
  const t = new i.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (e) => e !== null && kc.test(e),
    construct: (e) => $c.test(e),
    predicate: (e) => typeof e == "boolean",
    represent: { lowercase: (e) => e ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return i.CORE_SCHEMA.extend({ implicit: [t] });
}
function Mc() {
  return $o ?? ($o = import("./yaac-js-yaml-D_GngZ8w.js").then((i) => Ec(i.default ?? i))), $o;
}
function Ec(i) {
  Ln = i, Dn = i && Sc(i);
}
function ei(i) {
  return typeof i == "number" ? Number.isFinite(i) : Array.isArray(i) ? i.every(ei) : i && typeof i == "object" ? Object.values(i).every(ei) : !0;
}
function Ac(i) {
  const t = i.trim();
  try {
    return { ok: !0, value: JSON.parse(t) };
  } catch {
    if (!Ln || !Dn) return { ok: !1 };
  }
  try {
    const e = Ln.load(t, { schema: Dn });
    return e !== null && typeof e == "object" && ei(e) ? { ok: !0, value: e } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function So(i) {
  return Ln && Dn && i && typeof i == "object" && !Array.isArray(i) && Object.keys(i).length ? Ln.dump(i, { flowLevel: 1, lineWidth: -1, schema: Dn }).trimEnd() : JSON.stringify(i);
}
const _c = ["BOOL", "REAL", "INT", "TEXT", "DATA"], Oc = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function ia(i, t) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(i) && !Oc.has(i) && !t.includes(i);
}
function oa(i, t, e = []) {
  const n = i == null ? void 0 : i.ports, s = n && typeof n == "object" && !Array.isArray(n) ? n[t] : void 0, o = /* @__PURE__ */ new Set(), r = [];
  for (const a of Array.isArray(s) ? s : []) {
    if (!a || typeof a != "object" || Array.isArray(a)) continue;
    const c = a.name, d = a.type ?? "REAL";
    typeof c != "string" || !ia(c, e) || o.has(c) || !_c.includes(d) || (o.add(c), r.push({ ...a, type: d }));
  }
  return r;
}
const Mo = /* @__PURE__ */ new WeakMap();
function gi(i, t) {
  var c;
  const e = t && "ports" in t ? t : i.params, n = e == null ? void 0 : e.ports, s = n && typeof n == "object" ? Mo.get(n) : void 0;
  if (s && s.base === i) return s.entry;
  const o = ((c = i.code) == null ? void 0 : c.reserved) ?? [], r = (d) => Object.fromEntries(oa(e, d, o).map((u) => [u.name, u.type])), a = { ...i, inputs: r("in"), outputs: r("out") };
  return n && typeof n == "object" && Mo.set(n, { base: i, entry: a }), a;
}
function K(i, t) {
  if (!t) return;
  const e = i.get(t.type);
  return e != null && e.code ? gi(e, t.params) : e;
}
function Cc(i, t) {
  const e = (n) => oa(i, n, t).map((s) => ({ ...s, from: s.name }));
  return { in: e("in"), out: e("out") };
}
function Tc(i, t) {
  const e = new Set([...i.in, ...i.out].map((s) => s.name)), n = t === "in" ? "x" : "y";
  if (!e.has(n)) return n;
  for (let s = 2; ; s++) if (!e.has(`${n}${s}`)) return `${n}${s}`;
}
function Pc(i, t, e) {
  return i[t].length >= e ? i : { ...i, [t]: [...i[t], { name: Tc(i, t), type: "REAL" }] };
}
function Nc(i, t, e) {
  return { ...i, [t]: i[t].filter((n, s) => s !== e) };
}
function Eo(i, t, e, n) {
  const s = [...i[t]], o = e + n;
  return o < 0 || o >= s.length ? i : ([s[e], s[o]] = [s[o], s[e]], { ...i, [t]: s });
}
function zc(i, t, e, n) {
  return { ...i, [t]: i[t].map((s, o) => o === e ? { ...s, ...n } : s) };
}
function Ds(i, t) {
  const e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const s of [...i.in, ...i.out]) n.set(s.name, (n.get(s.name) ?? 0) + 1);
  for (const s of ["in", "out"])
    i[s].forEach((o, r) => {
      const a = `${s}:${r}`;
      ia(o.name, t) ? (n.get(o.name) ?? 0) > 1 ? e.set(a, "twice") : s === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !Rc(o.type, o.default) && e.set(a, "default") : e.set(a, "name");
    });
  return e;
}
function Rc(i, t) {
  return i === "BOOL" ? typeof t == "boolean" || typeof t == "number" : i === "REAL" || i === "INT" ? typeof t == "number" || typeof t == "boolean" : i === "TEXT" ? typeof t == "string" : !0;
}
function Sn(i) {
  const t = (e, n) => {
    const s = { name: e.name, type: e.type };
    return n && e.invalid && e.invalid !== "skip" && (s.invalid = e.invalid), n && e.invalid === "default" && e.default !== void 0 && e.default !== null && (s.default = e.default), s;
  };
  return { in: i.in.map((e) => t(e, !0)), out: i.out.map((e) => t(e, !1)) };
}
function Bc(i, t) {
  const e = (n) => {
    const s = {};
    for (const o of t[n]) s[o.name] = null;
    for (const o of i[n]) o.from !== void 0 && o.from in s && (s[o.from] = o.name);
    return s;
  };
  return { in: e("in"), out: e("out") };
}
function Lc(i, t) {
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
function Dc(i, t) {
  return t == null ? "" : i === "TEXT" && typeof t == "string" ? t : i === "BOOL" ? t ? "1" : "0" : JSON.stringify(t);
}
function ra(i, t) {
  const e = { ...i.limits };
  if (t && typeof t == "object" && !Array.isArray(t))
    for (const [n, s] of Object.entries(t))
      n in e && typeof s == "number" && (e[n] = Math.round(Math.min(Math.max(s, i.min[n]), i.max[n])));
  return e;
}
function Ze(i, t) {
  return Object.fromEntries(Object.entries(t).filter(([e, n]) => e in i.limits && n !== i.limits[e]));
}
function Ao(i, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [n, s] of Object.entries(t))
    (!Number.isInteger(s) || s < i.min[n] || s > i.max[n]) && e.set(n, "range");
  return !e.has("off_ms") && t.off_ms < t.time_ms && e.set("off_ms", "below"), e;
}
function Ic(i, t, e) {
  const n = Ze(i, ra(i, t)), s = Ze(i, e);
  return Object.entries(s).some(([o, r]) => n[o] !== r);
}
function jc(i) {
  return i.map((t) => {
    const e = /^line (\d+): (.*)$/s.exec(t);
    return e ? { line: Number(e[1]), text: e[2] } : { line: 0, text: t };
  });
}
function _o(i) {
  return [...i].length;
}
function Oo(i, t = []) {
  return [
    ...i.filter((e) => e.type === Co).map((e) => e.id),
    ...t.flatMap((e) => e.blocks.filter((n) => n.type === Co).map((n) => `${e.id}/${n.id}`))
  ];
}
const Co = "PY";
function To(i) {
  return i.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return typeof e == "string" && e.includes(`
`) ? { ...t, params: { ...t.params, code: e.split(`
`) } } : t;
  });
}
function vi(i) {
  return i.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return Array.isArray(e) && e.every((s) => typeof s == "string") ? { ...t, params: { ...t.params, code: e.join(`
`) } } : t;
  });
}
const Hc = /^(r|u|f|b|br|rb|fr|rf)$/i;
function aa(i, t) {
  let e = "", n = 0, s = "";
  const o = (r) => r.replace(/(^|[^\w.])([A-Za-z_]\w*)/g, (a, c, d) => c + t(d));
  for (; n < i.length; ) {
    const r = i[n];
    if (r === "#") {
      const d = i.indexOf(`
`, n), u = d < 0 ? i.length : d;
      e += i.slice(n, u), n = u;
      continue;
    }
    let a = "";
    if (/[A-Za-z_]/.test(r)) {
      let d = n + 1;
      for (; d < i.length && /\w/.test(i[d]); ) d++;
      const u = i.slice(n, d);
      if ((i[d] === '"' || i[d] === "'") && Hc.test(u))
        a = u, e += u, n = d;
      else {
        e += s === "." ? u : t(u), s = "a", n = d;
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
      /f/i.test(a) && (p = p.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (m, v) => v === void 0 ? m : `{${o(v)}}`)), e += p, s = "a", n = h;
      continue;
    }
    e += r, /\s/.test(r) || (s = r), n++;
  }
  return e;
}
function la(i) {
  const t = /* @__PURE__ */ new Set();
  return aa(i, (e) => (t.add(e), e)), t;
}
function Uc(i, t, e) {
  return !t || t === e || la(i).has(e) ? i : aa(i, (n) => n === t ? e : n);
}
const ni = "# inputs:", bi = "# outputs:";
function Wc(i) {
  const t = (n) => n.map((s) => `${s.name} (${s.type})`).join(", ") || "–", e = `${ni} ${t(i.in)}   outputs: ${t(i.out)}`;
  return e.length <= 88 ? [e] : [`${ni} ${t(i.in)}`, `${bi} ${t(i.out)}`];
}
function ca(i, t, e = !1) {
  var o, r;
  const n = i.split(`
`);
  let s = 0;
  if ((o = n[0]) != null && o.startsWith(ni)) s = (r = n[1]) != null && r.startsWith(bi) ? 2 : 1;
  else if (!e) return i;
  return [...Wc(t), ...n.slice(s)].join(`
`);
}
const Vc = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function Fc(i, t, e, n) {
  var c;
  const s = ca(i, t, !0);
  if (e === "in") return s;
  const o = t.out.find((d) => d.name === n);
  if (!o || la(i).has(n)) return s;
  const r = s.split(`
`), a = (c = r[1]) != null && c.startsWith(bi) ? 2 : 1;
  return r.splice(a, 0, `${n} = ${Vc[o.type]}`), r.join(`
`);
}
const Se = "USER:", qc = "user", Kc = "#5c6bc0";
function _t(i) {
  return i.startsWith(Se);
}
function De(i) {
  return Se + i;
}
function Gc(i) {
  if (i.ports) return i.ports;
  const t = new Map(i.blocks.map((n) => [n.id, n])), e = (n) => {
    const s = t.get(n), o = s != null && s.type.endsWith("_BOOL") ? "BOOL" : "REAL";
    return { id: n, label: String((s == null ? void 0 : s.params.name) ?? n), type: o };
  };
  return { inputs: i.inputs.map(e), outputs: i.outputs.map(e) };
}
function Xc(i) {
  const { inputs: t, outputs: e } = Gc(i), n = new Map(i.blocks.map((r) => [r.id, r])), s = (r) => {
    var c;
    const a = (c = n.get(r.id)) == null ? void 0 : c.params.IN;
    return a ?? gs(r.type);
  }, o = Object.fromEntries([...t, ...e].map((r) => [r.id, r.label]));
  return {
    type: De(i.id),
    category: qc,
    symbol: i.name || i.id,
    color: Kc,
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
function Jc(i, t) {
  return [...i.filter((e) => !_t(e.type)), ...t.map(Xc)];
}
function da(i) {
  if (!_t(i.type)) return i.symbol;
  const t = i.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((n) => n[0]).join("") : t[0] ?? i.symbol).slice(0, 3).toUpperCase();
}
function Zc(i, t, e) {
  var c, d;
  const n = new Set(t.blocks.filter((u) => u.type === i.type).map((u) => u.id));
  if (!n.size) return i;
  const s = (u, h, p) => {
    const m = K(e, t.blocks.find((v) => v.id === u));
    return (p === "in" ? m == null ? void 0 : m.inputs[h] : m == null ? void 0 : m.outputs[h]) ?? "REAL";
  }, o = {}, r = {};
  for (const u of t.wires)
    n.has(u.to[0]) && !(u.to[1] in i.inputs) && (o[c = u.to[1]] ?? (o[c] = s(u.from[0], u.from[1], "out"))), n.has(u.from[0]) && !(u.from[1] in i.outputs) && (r[d = u.from[1]] ?? (r[d] = s(u.to[0], u.to[1], "in")));
  const a = [...Object.keys(o), ...Object.keys(r)];
  return a.length ? { ...i, inputs: { ...i.inputs, ...o }, outputs: { ...i.outputs, ...r }, stale: a } : i;
}
function _e(i) {
  return new Map(i.map((t) => [t.type, t]));
}
class Yc {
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
    const n = _t(t) ? t.slice(Se.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), s = /* @__PURE__ */ new Set([...this.plan.blocks.map((r) => r.id), ...e]);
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
      const n = ne(e, K(this.catalog, e));
      return e.type === it ? yi(t, n) : na(t, n);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((a) => t.has(a.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let n = 1 / 0, s = 1 / 0, o = -1 / 0, r = -1 / 0;
    for (const a of e) {
      const c = ne(a, K(this.catalog, a));
      n = Math.min(n, c.x), s = Math.min(s, c.y), o = Math.max(o, c.x + c.w), r = Math.max(r, c.y + c.h);
    }
    return { x: n, y: s, w: o - n, h: r - s };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const Qc = /^[A-Za-z0-9_]+$/;
function ha(i, t, e) {
  return Qc.test(e) ? e !== t && i.block(e) ? l("Block id already used") : null : l("Only letters, digits and _");
}
class td {
  constructor(t, e) {
    this.from = t, this.to = e, this.label = l("Rename block");
  }
  swap(t, e, n) {
    var r;
    const s = t.block(e);
    if (!s) return;
    s.id = n;
    for (const a of t.plan.wires)
      a.from[0] === e && (a.from = [n, a.from[1]]), a.to[0] === e && (a.to = [n, a.to[1]]);
    const o = (r = t.plan.sim) == null ? void 0 : r.signals;
    o && e in o && (o[n] = o[e], delete o[e]);
  }
  do(t) {
    this.swap(t, this.from, this.to);
  }
  undo(t) {
    this.swap(t, this.to, this.from);
  }
}
class ds {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = l("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((n) => n.id));
    t.plan.blocks = t.plan.blocks.filter((n) => !e.has(n.id)), t.plan.wires = t.plan.wires.filter((n) => !this.wires.some((s) => ge(s, n)));
  }
}
class ua {
  constructor(t) {
    this.ids = t, this.label = l("Delete blocks"), this.removed = [], this.removedWires = [];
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
class Po {
  constructor(t, e, n) {
    this.ids = t, this.dx = e, this.dy = n, this.label = l("Move");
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
function ge(i, t) {
  return i.from[0] === t.from[0] && i.from[1] === t.from[1] && i.to[0] === t.to[0] && i.to[1] === t.to[1];
}
class ed {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const n = new il(e);
      this.steps.set(n, e), this.done.push(n);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model), e && this.steps.set(t, { label: t.label, d: sl(e, this.model.plan), h: Er(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
function xi(i, t) {
  return i === t || (i === "INT" || i === "BOOL") && t === "REAL";
}
function Xt(i, t, e, n) {
  const s = i.block(t), o = s && K(i.catalog, s);
  return n === "in" ? s && Ut(o, s.params)[e] : o == null ? void 0 : o.outputs[e];
}
function It(i) {
  return `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
}
function rn(i) {
  return `${i[0]}.${i[1]}`;
}
function pa(i, t) {
  var e;
  return (e = i.plan.wires.find((n) => rn(n.from) === t && n.x !== void 0)) == null ? void 0 : e.x;
}
function fa(i, t, e) {
  return i.plan.wires.find((n) => n.to[0] === t && n.to[1] === e);
}
function nd(i, t, e, n) {
  const s = /* @__PURE__ */ new Map();
  for (const a of i.plan.wires)
    a.delay || n && ge(a, n) || (s.get(a.from[0]) ?? s.set(a.from[0], []).get(a.from[0])).push(a.to[0]);
  const o = /* @__PURE__ */ new Set(), r = [e];
  for (; r.length; ) {
    const a = r.pop();
    if (a === t) return !0;
    o.has(a) || (o.add(a), r.push(...s.get(a) ?? []));
  }
  return !1;
}
function Vn(i, t, e, n) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [s, o] = t.dir === "out" ? [t, e] : [e, t], r = Xt(i, s.id, s.name, "out"), a = Xt(i, o.id, o.name, "in");
  if (!r || !a) return { ok: !1, reason: l("Unknown port") };
  const c = (m) => {
    var v, f, b;
    return !!((b = (f = i.catalog.get(((v = i.block(m.id)) == null ? void 0 : v.type) ?? "")) == null ? void 0 : f.stale) != null && b.includes(m.name));
  };
  if (c(s) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!xi(r, a)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a: r, b: a }) };
  const d = { from: [s.id, s.name], to: [o.id, o.name] }, u = fa(i, o.id, o.name), h = u && !(n && ge(u, n)) ? u : void 0;
  if (h && ge(h, d)) return { ok: !1, reason: l("Already connected") };
  nd(i, s.id, o.id, h ?? n) && (d.delay = !0);
  const p = pa(i, rn(d.from));
  return p !== void 0 && (d.x = p), { ok: !0, wire: d, replaces: h };
}
class ue {
  constructor(t, e, n = l("Change wires")) {
    this.remove = t, this.add = e, this.label = n, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, n) => {
      this.remove.some((s) => ge(s, e)) && this.removedAt.push({ index: n, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((n) => ge(n, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((n) => ge(n, e)));
    for (const { index: e, wire: n } of this.removedAt) t.plan.wires.splice(e, 0, n);
  }
}
class Is {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = l("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => rn(e.from) === this.net);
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
class Mn {
  constructor(t, e, n) {
    this.key = t, this.field = e, this.value = n, this.label = l("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => It(e) === this.key);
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
class sd {
  constructor(t, e) {
    this.id = t, this.port = e, this.label = l("Negate");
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
class Ye {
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
const id = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function gs(i) {
  return i === "TEXT" ? "" : i === "DATA" ? {} : i === "BOOL" ? !1 : 0;
}
function od(i) {
  return i === "BOOL" ? "bool" : i === "TEXT" ? "text" : i === "DATA" ? "json" : "number";
}
function rd(i, t, e) {
  var n;
  return e.kind === "entity" || i === "entity_id" ? { kind: "entity" } : (n = e.options) != null && n.length ? { kind: "choice" } : e.kind === "json" || t !== null && typeof t == "object" ? { kind: "json", type: "DATA" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function No(i, t = {}) {
  const e = Object.values(i.inputs)[0] ?? "REAL", n = Object.entries(i.params).filter(([s]) => {
    var o;
    return !id.has(((o = i.meta[s]) == null ? void 0 : o.kind) ?? "");
  }).map(([s, o]) => {
    const r = i.meta[s] ?? {}, a = rd(s, o, r);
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
  for (const [s, o] of Object.entries(Ut(i, t)))
    n.push({
      key: s,
      kind: od(o),
      type: o,
      default: i.input_defaults[s] ?? gs(o),
      meta: i.meta[s] ?? {},
      desc: i.port_desc[s] ?? "",
      input: !0
    });
  return n;
}
function We(i) {
  const t = i.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function zo(i, t) {
  let e;
  if (i.kind === "bool") e = !!t;
  else if (i.kind === "entity" || i.kind === "text" && i.type !== "TEXT") e = String(t).trim();
  else if (i.kind === "text") e = String(t);
  else if (i.kind === "json") {
    const n = String(t).trim();
    if (!n) return { ok: !0, value: void 0 };
    const s = Ac(n);
    if (!s.ok) return { ok: !1, error: l("Not valid JSON or YAML") };
    if (e = s.value, JSON.stringify(e) === JSON.stringify(i.default)) return { ok: !0, value: void 0 };
  } else if (i.kind === "choice") {
    if (e = String(t), !i.meta.options.includes(e)) return { ok: !1, error: l("Invalid choice") };
  } else {
    const n = String(t).trim();
    if (i.kind === "optional" && !n) return { ok: !0, value: void 0 };
    if (i.kind === "optional" && i.type === "BOOL") e = n === "true" || n === "1";
    else {
      if (!n && i.kind === "number") return { ok: !0, value: void 0 };
      const s = We(n);
      if (s === null) return { ok: !1, error: l("Not a number") };
      if (i.meta.min !== void 0 && s < i.meta.min) return { ok: !1, error: l("At least {n}", { n: i.meta.min }) };
      if (i.meta.max !== void 0 && s > i.meta.max) return { ok: !1, error: l("At most {n}", { n: i.meta.max }) };
      e = s;
    }
  }
  return { ok: !0, value: e === i.default ? void 0 : e };
}
function pe(i) {
  return i == null ? "" : typeof i == "boolean" ? i ? "1" : "0" : typeof i == "number" ? String(Number(i.toPrecision(6))) : typeof i == "string" ? i : JSON.stringify(i);
}
function ad(i, t, e) {
  const n = i.block(t), s = n && K(i.catalog, n), o = n && Ut(s, n.params)[e];
  if (!n || !s || !o) return null;
  const r = Object.prototype.hasOwnProperty.call(n.params, e);
  return { value: r ? n.params[e] : s.input_defaults[e] ?? gs(o), explicit: r, type: o };
}
const Ro = 16;
function ma(i, t, e) {
  if (!t || t.box || t.category === "ref" || i.type === xe || i.type === it) return [];
  const n = [];
  return Object.entries(Ut(t, i.params)).forEach(([s, o], r) => {
    var m;
    if (!e.has(s)) return;
    const a = Object.prototype.hasOwnProperty.call(i.params, s), c = a ? i.params[s] : t.input_defaults[s] ?? gs(o), d = o === "TEXT" ? JSON.stringify(c) : pe(c), u = d.length > Ro ? `${d.slice(0, Ro - 1)}…` : d, h = (m = i.neg) != null && m.includes(s) ? -11 : -7, p = u.length * 6 + 6;
    n.push({ name: s, type: o, explicit: a, full: d, text: u, x: h - p, y: Tt + r * kt + kt / 2 - 7, w: p, h: 14 });
  }), n;
}
function ld(i, t, e) {
  return Math.max(0, ...ma(i, t, e).map((n) => -n.x));
}
class Tn {
  constructor(t, e) {
    this.id = t, this.patch = e, this.label = l("Properties"), this.before = {};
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
function cd(i, t, e, n) {
  const s = i.block(t);
  if (!s) return null;
  const o = { ...s.params };
  n === void 0 ? delete o[e] : o[e] = n;
  const r = new Tn(t, { params: o });
  return r.label = l("Constant"), r;
}
function dd(i, t, e) {
  const n = i.block(t), s = n && K(i.catalog, n), o = s == null ? void 0 : s.variadic;
  if (!n || !s || !o || e < o.min || e > o.max || e === ls(s, n.params)) return null;
  const r = new Set(Object.keys(Ut(s, { [Re]: e }))), a = (h) => h in s.inputs && !r.has(h), c = Object.fromEntries(Object.entries(n.params).filter(([h]) => !a(h)));
  e === o.min ? delete c[Re] : c[Re] = e;
  const d = [], u = i.plan.wires.filter((h) => h.to[0] === t && a(h.to[1]));
  return u.length && d.push(new ue(u, [])), d.push(new Tn(t, { params: c, neg: (n.neg ?? []).filter((h) => !a(h)) })), new Ye(d, e > ls(s, n.params) ? l("Add input") : l("Remove input"));
}
class hd {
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
function Bo(i) {
  const t = {};
  return i.name.trim() || (t.name = l("Name missing")), i.mode !== "event" && i.mode !== "cycle" && (t.mode = l("Unknown mode")), (!Number.isInteger(i.cycle_ms) || i.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function ya(i, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  if (ga(t)) return !String(i.params.service ?? "").includes(".");
  const e = i.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function ga(i) {
  return !!i && i.inputs.IN === "DATA" && "service" in i.params && "entity_id" in i.params;
}
function ud(i, t) {
  return i.filter((e) => ya(e, K(t, e))).length;
}
const va = "COLOR", In = "RGBWW", wi = ["R", "G", "B"], pd = { R: "RO", G: "GO", B: "BO" }, fd = 255, md = [207, 227, 255], yd = [255, 217, 160];
function gd(i) {
  const [t, e, n, s, o, r] = i, a = [t, e, n].map((c, d) => Math.min(255, c + s * md[d] / 255 + o * yd[d] / 255) * (r / 100));
  return jn(a);
}
const le = {
  type: va,
  channels: wi,
  outputs: pd,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (i) => jn(i),
  label: (i) => jn(i)
}, vd = {
  type: In,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: gd,
  label: (i) => `${i[5]} %`
}, bd = { [va]: le, [In]: vd };
function ve(i) {
  return bd[i];
}
function xd(i) {
  return Ie(i, 255);
}
function Ie(i, t) {
  return typeof i != "number" || Number.isNaN(i) ? null : Math.round(Math.min(t, Math.max(0, i)));
}
function Un(i, t = le) {
  return t.max[i] ?? 255;
}
function jn(i) {
  return `#${i.map((t) => (xd(t) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function ki(i) {
  let t = i.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(t) && (t = t.replace(/./g, (e) => e + e)), /^[0-9a-f]{6}$/i.test(t) ? [0, 2, 4].map((e) => parseInt(t.slice(e, e + 2), 16)) : null;
}
function wd(i, t, e = /* @__PURE__ */ new Set(), n = le) {
  return n.channels.map((s) => {
    if (e.has(s)) return null;
    const o = s in i.params ? i.params[s] : (t == null ? void 0 : t.input_defaults[s]) ?? n.defaults[s];
    return Ie(o, Un(s, n));
  });
}
function kd(i, t = le) {
  return t.channels.map((e) => Ie(i(t.outputs[e]), Un(e, t)));
}
function ba(i, t) {
  return i.length === t.channels.length && i.every((e) => e !== null);
}
function vs(i, t = le) {
  return ba(i, t) ? t.swatch(i) : null;
}
function $i(i, t = le) {
  return ba(i, t) ? t.label(i) : null;
}
function xa(i) {
  const t = i.slice(0, 3);
  return t.length === 3 && t.every((e) => e !== null) ? jn(t) : null;
}
function wa(i) {
  const t = ki(i);
  if (!t) return "#000";
  const [e, n, s] = t;
  return 0.299 * e + 0.587 * n + 0.114 * s > 150 ? "#000" : "#fff";
}
function ka(i) {
  const { h: t } = $t(i), e = fi(i), n = Math.round(ye * e.scale), s = Math.min(n, t - Tt - 12);
  return { x: Math.round(e.x - n / 2), y: Math.round(e.y - s / 2), w: n, h: s };
}
function $d(i, t = fd, e = 255) {
  const n = typeof i == "string" ? i.trim() : "";
  if (!n) return Ie(t, e);
  const s = We(n);
  return s === null ? null : Ie(s, e);
}
function Sd(i, t, e = {}, n = {}, s = le) {
  return s.channels.map((o) => {
    const r = Un(o, s);
    if (t.has(o)) return Ie(e[o], r);
    const a = n[o];
    return $d(i[o], typeof a == "number" ? a : s.defaults[o], r);
  });
}
function Si(i, t, e, n, s = le) {
  if (t.has(e)) return i;
  const o = Ie(n, Un(e, s));
  return o === null ? i : { ...i, [e]: String(o) };
}
function Md(i, t, e, n, s = le) {
  if (t.has(e)) return i;
  const o = We(n);
  return o === null ? { ...i, [e]: n } : Si(i, t, e, o, s);
}
function Lo(i, t, e) {
  const n = ki(e);
  if (!n) return null;
  let s = i;
  return wi.forEach((o, r) => s = Si(s, t, o, n[r])), s;
}
const xt = 8, Qe = 3.5;
function $a(i) {
  return `M0 ${Tt}V${xt}a${xt} ${xt} 0 0 1 ${xt} -${xt}H${i - xt}a${xt} ${xt} 0 0 1 ${xt} ${xt}V${Tt}Z`;
}
function Ed(i, t, e) {
  const n = e - jr + 2, s = (o, r, a, c) => L`
    <g class="vbtn" data-inputs=${r} transform="translate(${o} ${n})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${a ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return L`${t < i.max ? s(5, t + 1, !0, l("Add input (max. {n})", { n: i.max })) : ""}${t > i.min ? s(t < i.max ? 19 : 5, t - 1, !1, l("Remove last input")) : ""}`;
}
function Sa(i, t, e, n = !1, s = 0, o = 0, r = t) {
  const a = s + i.x, c = o + i.y;
  return L`<g class="swatch ${t ? "" : n ? "invalid" : "unknown"}">
    <title>${e}</title>
    <rect x=${a} y=${c} width=${i.w} height=${i.h} rx="4" style=${t ? `fill:${t}` : ""}></rect>
    ${t ? L`<text x=${a + i.w / 2} y=${c + i.h - 4} style="fill:${wa(t)}">${r ?? t}</text>` : n ? L`<path d="M${a + 4} ${c + 4}L${a + i.w - 4} ${c + i.h - 4}M${a + i.w - 4} ${c + 4}L${a + 4} ${c + i.h - 4}"></path>` : L`<text class="q" x=${a + i.w / 2} y=${c + i.h / 2 + 4}>?</text>`}
  </g>`;
}
function Ad(i, t) {
  return t.type !== In ? l("Color {hex}", { hex: vs(i, t) ?? "" }) : l("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: xa(i) ?? "",
    cw: i[3] ?? "",
    ww: i[4] ?? "",
    bri: i[5] ?? ""
  });
}
function _d(i, t, e, n) {
  const s = new Set(n.channels.filter((c) => !e.has(c))), o = wd(i, t, s, n), r = vs(o, n), a = r ? Ad(o, n) : l("Color from wired inputs (shown online)");
  return Sa(ka(t), r, a, !1, 0, 0, $i(o, n));
}
function Od(i, t) {
  const { w: e, h: n } = Fr(i.params, i.comment), s = i.comment ? Wr(i.comment, e) : [l("Note – double-click to edit")];
  return L`
    <g class="block note ${t ? "selected" : ""} ${i.comment ? "" : "empty-note"}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      ${t ? L`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${n + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${n} rx="4"></rect>
      <text class="note-text">${s.map((o, r) => L`<tspan x="10" y=${20 + r * 14}>${o}</tspan>`)}</text>
    </g>`;
}
function Ma(i, t, e) {
  const { w: n, h: s } = e ?? Bn(i.params), o = (i.comment ?? "").split(/\r?\n/)[0].trim();
  return L`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${i.id} data-type=${it}
       transform="translate(${i.x} ${i.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${n} height=${s} rx="10"></rect>
      <rect class="frame-hit" width=${n} height=${s} rx="10"></rect>
      <rect class="frame-title-hit" width=${n} height=${Hr} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${Ea(i.id, 10, 10, !1)}
      ${t ? L`<g class="frame-grip" data-frameresize=${i.id}><title>${l("Drag: resize")}</title>
            <rect x=${n - 14} y=${s - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${n - 10} ${s - 2} L${n - 2} ${s - 10} M${n - 5} ${s - 2} L${n - 2} ${s - 5}"></path></g>` : ""}
    </g>`;
}
function Ea(i, t, e, n) {
  return L`<g class="collapse-btn" data-collapse=${i} transform="translate(${t} ${e})">
    <title>${l(n ? "Expand area" : "Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${n ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function Cd(i, t, e) {
  const n = t.box, { w: s, h: o } = n, r = t.symbol || l("Area"), a = (c) => {
    var p;
    const d = (c.dir === "in" ? t.inputs : t.outputs)[c.name], u = ((p = n.labels) == null ? void 0 : p[c.name]) ?? c.name, h = c.dir === "out";
    return L`
      <g class="port ${c.dir} ${d}" data-port=${c.name} data-dir=${c.dir}>
        <title>${u} (${d})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${Qe}></circle>
        <text x=${h ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${h ? "end" : "start"}>${u}</text>
      </g>`;
  };
  return L`
    <g class="block area ${e ? "selected" : ""}" data-id=${i.id} data-type=${it} transform="translate(${i.x} ${i.y})">
      <title>${r} – ${l("collapsed area, double-click: edit")}</title>
      ${n.area ? L`<rect class="area-rest" width=${n.area.w} height=${n.area.h} rx="10"></rect>` : ""}
      ${e ? L`<rect class="halo" x="-4" y="-4" width=${s + 8} height=${o + 8} rx=${xt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${s} height=${o} rx=${xt}></rect>
      <rect class="body area-body" width=${s} height=${o} rx=${xt}></rect>
      <path class="header" d=${$a(s)} fill=${t.color}></path>
      <text class="symbol" x=${s / 2 + 8} y="14.5">${r}</text>
      ${Ea(i.id, 2, 2, !0)}
      ${n.ports.map(a)}
    </g>`;
}
function Td(i, t, e, n) {
  const { w: s, h: o } = $t(t, i.params), r = Object.keys(t.inputs).length > 0, a = o / 2, c = 16, d = r ? s - c - 4 : 4, u = `M${d} ${a - 9} L${d + c} ${a} L${d} ${a + 9} Z`, h = r ? `M0 ${a} H${d}` : `M${d + c} ${a} H${s}`, p = `M${d} ${a - 11} V${a + 11}`, [m, v] = Object.entries(r ? t.inputs : t.outputs)[0], f = r ? 0 : s, b = String(i.params.name ?? "") || "?";
  return L`
    <g class="block ref ${e ? "selected" : ""}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      <title>${t.title} (${i.type}) – ${i.id}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e ? L`<rect class="halo" x="-4" y="2" width=${s + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${s} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${h} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${p} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${u} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${r ? 0 : s} y=${a - 12} style="text-anchor:${r ? "start" : "end"}">${b}</text>
      ${n ? L`<g class="ref-jump ${n.ok ? "" : "bad"}" data-refjump="1"><text x=${r ? 0 : s} y=${a + 22} style="text-anchor:${r ? "start" : "end"}">${n.label}</text></g>` : ""}
      <g class="port ${r ? "in" : "out"} ${v}" data-port=${m} data-dir=${r ? "in" : "out"}>
        <title>${m} (${v})</title>
        <circle class="hit" cx=${f} cy=${a} r="8"></circle>
        <circle class="dot" cx=${f} cy=${a} r=${Qe}></circle>
      </g>
    </g>`;
}
function Do(i, t, e, n = /* @__PURE__ */ new Set(), s) {
  var k;
  if (i.type === xe) return Od(i, e);
  if (i.type === it) return Ma(i, e);
  if ((t == null ? void 0 : t.category) === "ref") return Td(i, t, e, s);
  if ((k = t == null ? void 0 : t.box) != null && k.collapsed) return Cd(i, t, e);
  const { w: o, h: r } = $t(t, i.params), a = (t == null ? void 0 : t.color) ?? "#9e9e9e", c = Object.entries(Ut(t, i.params)), d = Object.entries((t == null ? void 0 : t.outputs) ?? {}), u = new Set(i.neg ?? []), h = ya(i, t), p = ga(t), m = h ? l(p ? "no action" : "no entity") : qr(i), v = l(p ? "No action set yet – double-click to set one" : "No entity chosen yet – double-click to pick one"), f = t ? `${t.title} (${i.type})
${t.desc}${h ? `
${v}` : ""}` : l("Unknown type {type}", { type: i.type }), b = ($) => Tt + $ * kt + kt / 2, g = Kr(i.comment), x = r + (m ? 26 : 13);
  return L`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${h ? "noentity" : ""}" data-id=${i.id} data-type=${i.type}
       transform="translate(${i.x} ${i.y})">
      <title>${f}</title>
      ${e ? L`<rect class="halo" x="-4" y="-4" width=${o + 8} height=${r + 8} rx=${xt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${o} height=${r} rx=${xt}></rect>
      <rect class="body" width=${o} height=${r} rx=${xt}></rect>
      <path class="header" d=${$a(o)} fill=${a}></path>
      <text class="symbol" x=${o / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? i.type}</text>
      ${t && ve(i.type) ? _d(i, t, n, ve(i.type)) : ""}
      ${t && !ve(i.type) ? (() => {
    const $ = fi(t);
    return sa(i.type, $.x, $.y, a, $.scale);
  })() : ""}
      <text class="id" x="2" y="-5">${i.id}</text>
      ${t != null && t.variadic ? Ed(t.variadic, ls(t, i.params), r) : ""}
      ${m ? L`<text class="sub" x=${o / 2} y=${r + 13}>${m}</text>` : ""}
      ${g.length ? L`<text class="comment" x=${o / 2} y=${x}>${g.map(
    ($, w) => L`<tspan x=${o / 2} dy=${w ? 12 : 0}>${$}</tspan>`
  )}</text>` : ""}
      ${ma(i, t, n).map(
    ($) => L`<g class="const ${$.type} ${$.explicit ? "explicit" : ""}" data-const=${$.name}>
            <title>${l("Constant {name} = {value}", { name: At(t, $.name), value: $.full })}${$.explicit ? "" : ` (${l("default")})`}
${$.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${$.x} y=${$.y} width=${$.w} height=${$.h} rx="4"></rect>
            <text x=${$.x + $.w - 3} y=${$.y + 10.5} text-anchor="end">${$.text}</text>
          </g>`
  )}
      ${c.map(
    ([$, w], z) => {
      var R, q;
      return L`
          <g class="port in ${w} ${(R = t == null ? void 0 : t.stale) != null && R.includes($) ? "stale" : ""}" data-port=${$} data-dir="in">
            <title>${(q = t == null ? void 0 : t.stale) != null && q.includes($) ? `${$}: ${l("no longer in the block type – remove the wire")}` : `${At(t, $)} (${w}): ${(t == null ? void 0 : t.port_desc[$]) ?? ""}${w === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${b(z)} r="8"></circle>
            ${u.has($) ? L`<circle class="neg" cx=${-Qe - 1} cy=${b(z)} r=${Qe + 0.5}></circle>` : L`<circle class="dot" cx="0" cy=${b(z)} r=${Qe}></circle>`}
            <text x="8" y=${b(z) + 3.5}>${At(t, $)}</text>
          </g>`;
    }
  )}
      ${d.map(
    ([$, w], z) => {
      var R, q;
      return L`
          <g class="port out ${w} ${(R = t == null ? void 0 : t.stale) != null && R.includes($) ? "stale" : ""}" data-port=${$} data-dir="out">
            <title>${(q = t == null ? void 0 : t.stale) != null && q.includes($) ? `${$}: ${l("no longer in the block type – remove the wire")}` : `${At(t, $)} (${w}): ${(t == null ? void 0 : t.port_desc[$]) ?? ""}`}</title>
            <circle class="hit" cx=${o} cy=${b(z)} r="8"></circle>
            <circle class="dot" cx=${o} cy=${b(z)} r=${Qe}></circle>
            <text x=${o - 8} y=${b(z) + 3.5} text-anchor="end">${At(t, $)}</text>
          </g>`;
    }
  )}
    </g>`;
}
const Pd = 8;
function Aa(i, t, e) {
  var n;
  return (n = Object.entries(Ut(i, t)).find(([, s]) => xi(e, s))) == null ? void 0 : n[0];
}
function Nd(i, t, e) {
  const n = e.trim().toLowerCase(), s = (o) => !n || o.type.toLowerCase().startsWith(n) || o.symbol.toLowerCase() === n ? 0 : o.title.toLowerCase().startsWith(n) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(n) ? 2 : 3;
  return i.filter((o) => o.type !== xe && o.type !== it && Aa(o, o.params, t) !== void 0).map((o, r) => ({ e: o, r: s(o), i: r })).filter((o) => o.r < 3).sort((o, r) => o.r - r.r || o.i - r.i).slice(0, Pd).map((o) => o.e);
}
function zd(i, t, e, n, s, o) {
  const r = pt({ ...i, x: 0, y: 0 }, t).find((u) => u.dir === "in" && u.name === e), a = Math.ceil((n.x + 3 * O) / O) * O;
  let c = n.y - r.y;
  const d = (u) => !o.some((h) => a < h.x + h.w + Y && h.x < a + s.w + Y && u < h.y + h.h + 2 * Y && h.y < u + s.h + 2 * Y);
  for (let u = 0; u < 50 && !d(c); u++) c += O;
  return { x: a, y: c };
}
const Rd = 250, Bd = 30;
class Ld {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (r) => t.deltaMode === 1 ? r * Bd : t.deltaMode === 2 ? r * 400 : r, n = e(t.deltaX), s = e(t.deltaY), o = t.timeStamp - this.last > Rd;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: s } : t.shiftKey ? { kind: "pan", dx: -(n || s), dy: 0 } : (o && (this.mouse = Dd(t)), this.mouse ? { kind: "zoom", dy: s } : { kind: "pan", dx: -n, dy: -s });
  }
}
function Dd(i) {
  if (i.deltaMode !== 0) return !0;
  if (i.deltaX !== 0) return !1;
  const t = i.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(i.deltaY) && Math.abs(i.deltaY) >= 50;
}
function Id(i) {
  const t = i.cpu_pct;
  return `${t >= 1 ? t.toFixed(1) : t >= 0.01 ? t.toFixed(3) : t > 0 ? "<0.01" : "0"} % CPU`;
}
function jd(i) {
  return [
    "Rechenzeit dieses Plans (letzte Minute, Anteil eines CPU-Kerns)",
    `${i.runs_per_min} Auswertungen/min, ${i.ms_per_min} ms/min`,
    `Ø ${i.avg_ms} ms, max ${i.max_ms} ms je Auswertung`
  ].join(`
`);
}
const an = (i, t) => `${i}.${t}`;
function ts(i) {
  const t = Math.max(0, Math.ceil(i));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), n = Math.floor(t % 3600 / 60), s = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(n).padStart(2, "0")}:${s}` : `${n}:${s}`;
}
class bs {
  constructor() {
    this.values = /* @__PURE__ */ new Map(), this.blocks = /* @__PURE__ */ new Map(), this.forces = /* @__PURE__ */ new Map(), this.hands = /* @__PURE__ */ new Map(), this.timers = /* @__PURE__ */ new Map(), this.errors = /* @__PURE__ */ new Map(), this.skew = 0, this.frozenNow = null, this.status = "", this.error = null, this.deleted = !1, this.load = null, this.version = 0;
  }
  apply(t) {
    var e, n, s, o, r, a;
    t.deleted && (this.deleted = !0), typeof t.status == "string" && (this.status = t.status), t.error !== void 0 && (this.error = t.error ?? null), t.load !== void 0 && (this.load = t.load ?? null);
    for (const [c, d] of Object.entries(t.values ?? {})) this.values.set(c, d);
    for (const [c, d] of Object.entries(t.blocks ?? {})) this.blocks.set(c, d);
    for (const [c, d] of Object.entries(t.forces ?? {})) this.forces.set(c, d);
    for (const c of ((e = t.removed) == null ? void 0 : e.values) ?? []) this.values.delete(c);
    for (const c of ((n = t.removed) == null ? void 0 : n.blocks) ?? []) this.blocks.delete(c);
    for (const c of ((s = t.removed) == null ? void 0 : s.forces) ?? []) this.forces.delete(c);
    for (const [c, d] of Object.entries(t.hands ?? {})) this.hands.set(c, d);
    for (const c of ((o = t.removed) == null ? void 0 : o.hands) ?? []) this.hands.delete(c);
    for (const [c, d] of Object.entries(t.timers ?? {})) this.timers.set(c, d);
    for (const c of ((r = t.removed) == null ? void 0 : r.timers) ?? []) this.timers.delete(c);
    for (const [c, d] of Object.entries(t.errors ?? {})) this.errors.set(c, d);
    for (const c of ((a = t.removed) == null ? void 0 : a.errors) ?? []) this.errors.delete(c);
    typeof t.now == "number" && (this.skew = t.now * 1e3 - Date.now()), this.version++;
  }
  value(t, e) {
    return this.values.get(an(t, e));
  }
  forced(t, e) {
    return this.forces.has(an(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(an(t, e)) && !this.forced(t, e);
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
function tn(i, t) {
  if (i == null) return "?";
  if (typeof i == "boolean") return i ? "1" : "0";
  if (typeof i == "number") {
    if (!Number.isFinite(i) || t === "INT" || Number.isInteger(i)) return String(i);
    const e = Math.abs(i), n = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(i.toFixed(n)));
  }
  return _a(typeof i == "string" ? `"${i}"` : JSON.stringify(i), Hd);
}
const Hd = 24;
function _a(i, t) {
  return i.length > t ? `${i.slice(0, t - 1)}…` : i;
}
function Fn(i) {
  return i === !0 ? "on" : i === !1 ? "off" : "";
}
function Io(i, t) {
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
function Ud(i, t) {
  const e = typeof i == "boolean" ? Number(i) : typeof i == "number" ? i : Number(i);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function Wd(i, t, e = []) {
  const n = `${t}/`, s = new bs(), o = (a, c) => {
    for (const [d, u] of a) d.startsWith(n) && c.set(d.slice(n.length), u);
  };
  o(i.values, s.values), o(i.blocks, s.blocks), o(i.forces, s.forces), o(i.hands, s.hands), o(i.timers, s.timers), o(i.errors, s.errors);
  const r = ["error", "invalid", "ok"];
  for (const a of e) {
    for (const u of a.outputs)
      for (const h of [s.values, s.forces, s.hands]) {
        const p = h.get(an(`${a.id}/${u}`, "OUT"));
        p !== void 0 && !h.has(an(a.id, u)) && h.set(an(a.id, u), p);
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
const Vd = {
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
  history: "M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5M12 7v5l3 2",
  menu: "M4 6h16M4 12h16M4 18h16",
  more: "M12 5h.01M12 12h.01M12 19h.01",
  lock: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11",
  unlock: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 6.8-1.2",
  blocks: "M4 4h7v7H4zM4 15h7v5H4zM15 4h5v5h-5zM17.5 13v8M13.5 17h8"
};
function J(i, t = 18) {
  return L`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${Vd[i] ?? ""}></path></svg>`;
}
const jo = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], Oa = [5, 20, 60, 180], Fd = 20;
function qd(i) {
  const t = Number(i);
  return Oa.includes(t) ? t : Fd;
}
function Kd(i, t) {
  let e = 0, n = i.length - 1, s = -1;
  for (; e <= n; ) {
    const o = e + n >> 1;
    i[o][0] <= t ? (s = o, e = o + 1) : n = o - 1;
  }
  return s;
}
function Gd(i, t) {
  if (!i) return;
  const e = Kd(i, t);
  return e < 0 ? void 0 : i[e][1];
}
function Ho(i, t) {
  const e = new bs();
  for (const [n, s] of Object.entries(i.series)) {
    const o = Gd(s, t);
    o !== void 0 && e.values.set(n, o);
  }
  for (const [n, s] of Object.entries(i.status)) e.blocks.set(n, s);
  return e.status = i.error && i.error_t !== null && t >= i.error_t ? "error" : "running", e.error = e.status === "error" ? i.error : null, e.version = Math.round(t), e;
}
function Ca(i) {
  return !!(i != null && i.length) && i.every(([, t]) => t === null || typeof t == "number" || typeof t == "boolean");
}
function Xd(i) {
  return !!(i != null && i.some(([, t]) => typeof t == "boolean")) && i.every(([, t]) => t === null || typeof t == "boolean");
}
const Mi = /^(IN_|REF_IN|FORECAST)/, Jd = /^(OUT_|NET_)/, Zd = 6;
function Yd(i, t) {
  const e = [];
  for (const n of i.blocks)
    if (Mi.test(n.type))
      for (const s of Object.keys(t.series)) s.startsWith(`${n.id}.`) && e.push(s);
  for (const n of i.blocks) Jd.test(n.type) && e.push(`${n.id}.IN`);
  return e.filter((n) => Ca(t.series[n])).slice(0, Zd);
}
function Qd(i, t, e, n) {
  if (n === "in") {
    const s = i.wires.find((o) => o.to[0] === t && o.to[1] === e);
    if (s) return `${s.from[0]}.${s.from[1]}`;
  }
  return `${t}.${e}`;
}
function th(i, t) {
  return i.includes(t) ? i.filter((e) => e !== t) : [...i, t];
}
function eh(i, t) {
  const e = /* @__PURE__ */ new Set([i.t0, i.t1]);
  for (const o of t) for (const [r] of i.series[o] ?? []) r >= i.t0 && r <= i.t1 && e.add(r);
  const n = [...e].sort((o, r) => o - r), s = t.map((o) => {
    const r = i.series[o] ?? [], a = [];
    let c = -1;
    for (const d of n) {
      for (; c + 1 < r.length && r[c + 1][0] <= d; ) c++;
      const u = c < 0 ? null : r[c][1];
      a.push(typeof u == "boolean" ? Number(u) : typeof u == "number" && Number.isFinite(u) ? u : null);
    }
    return a;
  });
  return { x: n, ys: s, bool: t.map((o) => Xd(i.series[o])) };
}
function nh(i, t, e) {
  const n = (r) => new Date(r * 1e3), s = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return t > 2 * 86400 ? i.map((r) => o.format(n(r))) : i.map((r, a) => {
    const c = n(r), d = c.getHours() === 0 && c.getMinutes() === 0;
    return a === 0 || d ? `${s.format(c)}
${o.format(c)}` : s.format(c);
  });
}
function sh(i, t) {
  var e, n;
  return ((e = i.write_counts) == null ? void 0 : e[t]) ?? ((n = i.writes[t]) == null ? void 0 : n.length) ?? 0;
}
const ih = ["constant", "step", "ramp", "sine", "pulse"], oh = ["constant", "step", "pulse"], Ta = 86400, ln = 31 * Ta, js = 1e-6, je = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: Ta, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, Ei = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function rh(i) {
  return Ei.has(i) ? "" : i === "phase" ? "°" : "s";
}
function Pa(i) {
  return {
    constant: l("Constant"),
    step: l("Step"),
    ramp: l("Ramp"),
    sine: l("Sine"),
    pulse: l("Pulse")
  }[i] ?? i;
}
function ah(i) {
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
function xs(i) {
  return i === "BOOL" ? oh : i === "REAL" || i === "INT" ? ih : [];
}
function lh(i, t, e) {
  const n = { kind: i };
  for (const [s, o] of Object.entries(je[i])) {
    const r = e == null ? void 0 : e[s];
    r !== void 0 && typeof r != "string" ? n[s] = r : n[s] = t === "BOOL" && Ei.has(s) ? o !== 0 : o;
  }
  return n;
}
function ch(i, t) {
  var n;
  const e = [];
  for (const s of i.blocks) {
    if (!Mi.test(s.type)) continue;
    const o = (n = t.get(s.type)) == null ? void 0 : n.outputs.OUT;
    if (!o || !xs(o).length) continue;
    const r = s.params.entity_id ?? s.params.name ?? "";
    e.push({ id: s.id, type: o, source: typeof r == "string" ? r : "" });
  }
  return e;
}
function si(i) {
  var t;
  return ((t = i.sim) == null ? void 0 : t.signals) ?? {};
}
const Ai = (i, t) => {
  var n;
  const e = i[t] ?? ((n = je[i.kind]) == null ? void 0 : n[t]) ?? 0;
  return typeof e == "boolean" ? e ? 1 : 0 : Number(e);
};
function dh(i, t, e = "REAL") {
  const n = (o) => Ai(i, o);
  let s;
  switch (i.kind) {
    case "step":
      s = t >= n("at") - js ? n("to") : n("from");
      break;
    case "ramp": {
      const o = n("start"), r = n("duration");
      r <= 0 ? s = t >= o - js ? n("to") : n("from") : t <= o ? s = n("from") : t >= o + r ? s = n("to") : s = n("from") + (n("to") - n("from")) * (t - o) / r;
      break;
    }
    case "sine":
      s = n("offset") + n("amplitude") * Math.sin(2 * Math.PI * t / n("period") + n("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = n("period");
      s = ((t + js) % o + o) % o < n("width") ? n("high") : n("low");
      break;
    }
    default:
      s = n("value");
  }
  return e === "BOOL" ? s >= 0.5 : e === "INT" ? Math.round(s) : Math.round(s * 1e6) / 1e6;
}
function hh(i, t, e, n = 120) {
  const s = [];
  for (let o = 0; o <= n; o++) {
    const r = e * o / n, a = dh(i, r, t);
    s.push([r, typeof a == "boolean" ? Number(a) : a]);
  }
  return s;
}
function Hs(i) {
  const t = (n) => Ai(i, n);
  let e = 3600;
  return i.kind === "sine" || i.kind === "pulse" ? e = 2 * t("period") : i.kind === "step" ? e = 2 * Math.max(t("at"), 1) : i.kind === "ramp" && (e = t("start") + t("duration") * 1.5 + 1), Math.min(ln, Math.max(60, e || 3600));
}
function uh(i, t, e) {
  if (!i.length) return "";
  const n = i.map((h) => h[0]), s = i.map((h) => h[1]), o = Math.min(...n), r = Math.max(...n) - o || 1, a = Math.min(...s), c = Math.max(...s), d = 2, u = (h) => c === a ? e / 2 : d + (c - h) / (c - a) * (e - 2 * d);
  return i.map((h, p) => `${p ? "L" : "M"}${((h[0] - o) / r * t).toFixed(1)},${u(h[1]).toFixed(1)}`).join("");
}
function Na(i, t, e) {
  const n = { kind: i }, s = {};
  for (const o of Object.keys(je[i])) {
    const r = e[o];
    if (typeof r == "boolean") {
      n[o] = t === "BOOL" ? r : Number(r);
      continue;
    }
    const a = We(r ?? "");
    a === null ? s[o] = l("A number is needed") : n[o] = a;
  }
  return { spec: n, errors: { ...ph(n, t), ...s } };
}
function ph(i, t) {
  const e = {};
  xs(t).includes(i.kind) || (e.kind = l("Not available for this input"));
  const n = (s) => Ai(i, s);
  (i.kind === "sine" || i.kind === "pulse") && (n("period") >= 2 && n("period") <= ln || (e.period = l("Between 2 s and 31 days"))), i.kind === "pulse" && !(n("width") >= 0 && n("width") <= n("period")) && (e.width = l("Between 0 and the period")), i.kind === "ramp" && !(n("duration") >= 0 && n("duration") <= ln) && (e.duration = l("Between 0 and 31 days"));
  for (const s of ["at", "start"])
    s in je[i.kind] && !(Math.abs(n(s)) <= ln) && (e[s] = l("At most 31 days"));
  return e;
}
function za(i) {
  const t = {};
  for (const e of Object.keys(je[i.kind])) {
    const n = i[e] ?? je[i.kind][e];
    t[e] = typeof n == "boolean" ? n : String(n);
  }
  return t;
}
function fh(i) {
  const t = (e) => {
    var n;
    return String(i[e] ?? ((n = je[i.kind]) == null ? void 0 : n[e]) ?? "");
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
function mh(i, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(t)]))
    JSON.stringify(i[n] ?? null) !== JSON.stringify(t[n] ?? null) && (e[n] = t[n] ?? null);
  return e;
}
class yh {
  constructor(t) {
    this.signals = t, this.label = l("Test signals");
  }
  do(t) {
    this.before = t.plan.sim === void 0 ? void 0 : structuredClone(t.plan.sim);
    const e = { ...t.plan.sim ?? {} };
    delete e.signals;
    const n = Object.keys(this.signals).length ? { ...e, signals: structuredClone(this.signals) } : e;
    Object.keys(n).length ? t.plan.sim = n : delete t.plan.sim;
  }
  undo(t) {
    this.before === void 0 ? delete t.plan.sim : t.plan.sim = structuredClone(this.before);
  }
}
function Uo(i) {
  return i.startsWith("signal:") ? l("test signal ({kind})", { kind: Pa(i.slice(7)) }) : i.startsWith("ref:") ? l("replayed from plan {id}", { id: i.slice(4) }) : i === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : i === "forecast_frozen" ? l("forecast fetched at the start, not refreshed during the simulation") : i;
}
function Us(i) {
  const t = new Date(i * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())}T${e(t.getHours())}:${e(t.getMinutes())}`;
}
function gh(i) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(i)) return null;
  const t = new Date(i).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1e3) : null;
}
function vh(i, t) {
  return i === null ? l("Choose a date and time") : i >= t ? l("The start must be in the past") : i < t - ln ? l("The start can be at most 31 days back") : "";
}
function bh(i, t) {
  const e = {};
  for (const n of i) {
    const s = t[n.id];
    e[n.id] = s && xs(n.type).includes(s.kind) ? { kind: s.kind, raw: za(s) } : { kind: "", raw: {} };
  }
  return e;
}
function xh(i, t, e) {
  if (!t) return { kind: "", raw: {} };
  const n = { kind: t };
  for (const [s, o] of Object.entries(i.raw)) {
    if (!Ei.has(s)) continue;
    const r = typeof o == "boolean" ? o : We(o);
    r !== null && (n[s] = r);
  }
  return { kind: t, raw: za(lh(t, e, n)) };
}
function Wo(i, t) {
  const e = {}, n = {};
  for (const s of i) {
    const o = t[s.id];
    if (!(o != null && o.kind)) continue;
    const r = Na(o.kind, s.type, o.raw);
    e[s.id] = r.spec, Object.keys(r.errors).length && (n[s.id] = r.errors);
  }
  return { signals: e, errors: n };
}
const wh = [1, 10, 60, 600], kh = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function $h(i) {
  return i.target === null || i.target <= i.now ? "" : `+${Be(i.target - i.now)}`;
}
function Sh(i) {
  return !i.done && (i.target ?? i.now) < i.t1;
}
function _i(i) {
  return l("Block {block} failed at {time}: {text}", { block: i.block, time: oi(i.t), text: i.text });
}
function Mh(i) {
  var n;
  const t = (n = i.block_errors) == null ? void 0 : n[0];
  if (!t) return null;
  const e = i.block_error_count ?? i.block_errors.length;
  return `${l("Block errors in the backtest: {n}", { n: e })}. ${_i(t)}`;
}
function Eh(i) {
  const t = i.block_errors ?? 0;
  return !t || !i.last_block_error ? null : { label: l("Block errors: {n}", { n: t }), title: _i(i.last_block_error) };
}
const Ah = 6e4;
function _h(i, t) {
  return !!i && i.session !== "" && i.ended === null && t;
}
function Oh(i) {
  const t = Object.entries(i.writes).map(([e, n]) => `${e}: ${n}`);
  return t.length || t.push(l("Values the outputs would have written (nothing is written)")), i.write_back && t.push(l("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: i.fed_back ?? 0 })), i.write_back && i.write_back_from != null && i.now < i.write_back_from && t.push(l("Until the end of the recorded history the inputs play the history")), t.join(`
`);
}
function ii(i) {
  return !!i && Mi.test(i);
}
function Ch(i, t, e, n) {
  return ii(i) && e === "OUT" && n !== null ? { action: "set_input", block_id: t, value: n } : n === null ? { action: "release", block_id: t, port: e } : { action: "force", block_id: t, port: e, value: n };
}
class Th {
  constructor() {
    this.live = new bs(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null, this.historyEnd = null;
  }
  apply(t) {
    t.session && (this.session = t.session), t.history_end !== void 0 && (this.historyEnd = t.history_end), t.missing && (this.missing = t.missing), t.assumed && (this.assumed = t.assumed), t.ended && (this.ended = t.ended), t.sim && this.setInfo(t.sim), this.live.apply(t);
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
    return this.info ? `+${Be(this.info.now - this.info.t0)}` : "";
  }
  /** Inputs without a start value that still have none (an input set by hand drops out). */
  stillMissing() {
    return this.missing.filter((t) => this.live.value(t, "OUT") == null);
  }
  /** The simulated time is past the recorded history: the inputs hold their last value. */
  get pastHistory() {
    return this.historyEnd !== null && !!this.info && this.info.now >= this.historyEnd;
  }
  /** Total values the outputs would have written. */
  writes() {
    var t;
    return Object.values(((t = this.info) == null ? void 0 : t.writes) ?? {}).reduce((e, n) => e + n, 0);
  }
}
function Be(i) {
  const t = Math.max(0, Math.floor(i)), e = Math.floor(t / 86400), n = t % 86400;
  if (!e) return ts(n);
  const s = Math.floor(n / 3600), o = String(Math.floor(n % 3600 / 60)).padStart(2, "0"), r = String(n % 60).padStart(2, "0");
  return `${e} d ${s}:${o}:${r}`;
}
function oi(i) {
  const t = new Date(i * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())} ${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}`;
}
function Ph(i) {
  try {
    const t = JSON.parse(i ?? "");
    if (t && (t.from === "now" || t.from === "history"))
      return {
        from: t.from,
        at: typeof t.at == "string" ? t.at : "",
        states: t.states === "live" ? "live" : "fresh",
        scenario: typeof t.scenario == "string" ? t.scenario : ""
      };
  } catch {
  }
  return { from: "now", at: "", states: "fresh", scenario: "" };
}
function Nh(i, t) {
  return i.from === "now" && i.states === "live" && t ? "live" : "fresh";
}
function zh(i, t) {
  if (i.from === "now") return { start: "now" };
  const e = gh(i.at), n = vh(e, t);
  return n ? { error: n } : { start: { at: e } };
}
const Rh = 1180, Bh = 900, Lh = 600, Dh = 500;
function Vo(i, t) {
  return { size: i <= Lh ? "phone" : i <= Rh ? "compact" : "full", short: t > 0 && t <= Dh, drawers: i <= Bh };
}
function Ih(i) {
  const t = !i.editor || i.online;
  return [
    { action: "new", label: "New plan", disabled: i.online },
    { action: "duplicate", label: "Duplicate", disabled: t || i.typeEdit },
    { action: "export", label: "Export as JSON", disabled: !i.editor || i.typeEdit },
    { action: "import", label: "Import JSON", disabled: i.online },
    { action: "settings", label: i.typeEdit ? "Block type settings" : "Plan settings", disabled: t },
    { action: "versions", label: "Versions", disabled: !i.saved || i.typeEdit },
    { action: "delete", label: i.typeEdit ? "Delete block type" : "Delete plan", disabled: t, danger: !0 },
    null,
    { action: "undo", label: "Undo", disabled: i.online || !i.canUndo },
    { action: "redo", label: "Redo", disabled: i.online || !i.canRedo },
    { action: "properties", label: "Properties…", disabled: i.online || !i.single },
    { action: "arrange", label: "Arrange", disabled: t },
    { action: "snippet", label: "Save selection as snippet", disabled: i.online || !i.selection },
    { action: "deleteSelection", label: "Delete selection", disabled: i.online || !i.selection, danger: !0 },
    null,
    { action: "theme", label: i.theme }
  ];
}
const jh = 0.55;
function Hh(i, t) {
  return Math.min(i, t) < 600 ? jh : 0;
}
function Uh(i, t) {
  if (!t) return 0;
  const e = Math.round(i - t.height - t.offsetTop);
  return e >= 80 ? e : 0;
}
function Wh(i, t, e) {
  return i === "1" ? !0 : i === "0" ? !1 : t && !e;
}
const Vh = 10, Ra = 500, Fh = 400, qh = 30, Kh = 26, Gh = 14;
function hs(i, t, e = Vh) {
  return Math.hypot(t.x - i.x, t.y - i.y) > e;
}
function Xh(i, t, e, n) {
  const s = { x: (i.x + t.x) / 2, y: (i.y + t.y) / 2 }, o = { x: (e.x + n.x) / 2, y: (e.y + n.y) / 2 }, r = Math.hypot(t.x - i.x, t.y - i.y), a = Math.hypot(n.x - e.x, n.y - e.y);
  return { center: o, factor: r > 1 && a > 1 ? a / r : 1, dx: o.x - s.x, dy: o.y - s.y };
}
class Jh {
  constructor() {
    this.pts = /* @__PURE__ */ new Map(), this.pair = null, this.spent = !1;
  }
  /** A finger went down; true when it starts a pinch (the single-finger gesture must be cancelled). */
  down(t, e) {
    if (this.pts.set(t, e), this.pair || this.pts.size !== 2) return !1;
    const [n, s] = [...this.pts.keys()];
    return this.pair = [n, s], this.spent = !0, !0;
  }
  /** A finger moved; the pinch step while two fingers pinch, else null. */
  move(t, e) {
    if (!this.pts.get(t)) return null;
    if (!this.pair || !this.pair.includes(t))
      return this.pts.set(t, e), null;
    const [s, o] = this.pair, r = this.pts.get(s), a = this.pts.get(o);
    return this.pts.set(t, e), Xh(r, a, this.pts.get(s), this.pts.get(o));
  }
  up(t) {
    var e;
    this.pts.delete(t), (e = this.pair) != null && e.includes(t) && (this.pair = null), this.pts.size || (this.spent = !1);
  }
  get pinching() {
    return this.pair !== null;
  }
  /** A pinch happened and fingers are still down: single-finger gestures are off. */
  get blocked() {
    return this.spent;
  }
  get count() {
    return this.pts.size;
  }
}
class Zh {
  constructor() {
    this.last = null;
  }
  hit(t, e, n) {
    const s = this.last;
    return s && s.key === t && n - s.t < Fh && !hs(s.p, e, qh) ? (this.last = null, !0) : (this.last = { key: t, p: e, t: n }, !1);
  }
  reset() {
    this.last = null;
  }
}
function Yh(i, t, e) {
  switch (i.kind) {
    case "block": {
      const n = i.selected && t > 1;
      return [
        { action: "edit", label: "Properties…" },
        { action: "toggleSelect", label: i.selected ? "Remove from selection" : "Add to selection" },
        { action: "copy", label: n ? "Copy selection" : "Copy" },
        { action: "duplicate", label: n ? "Duplicate selection" : "Duplicate" },
        { action: "delete", label: n ? "Delete selection" : "Delete", danger: !0 }
      ];
    }
    case "wire":
      return [{ action: "deleteWire", label: "Delete wire", danger: !0 }];
    case "port":
      return i.dir === "out" ? [{ action: "next", label: "Add next block…" }] : [{ action: "negate", label: "Negate input", disabled: !i.bool }];
    case "canvas":
      return [
        { action: "paste", label: "Paste", disabled: !e },
        { action: "selectAll", label: "Select all" },
        { action: "marquee", label: "Select area" },
        { action: "arrange", label: "Arrange" },
        { action: "fit", label: "Fit" }
      ];
  }
}
var Qh = Object.defineProperty, wt = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Qh(t, e, s), s;
};
const tu = () => {
  var i;
  return !!((i = window.matchMedia) != null && i.call(window, "(pointer: coarse)").matches);
}, ri = "application/x-yaac-block", ai = "application/x-yaac-snippet", zi = class zi extends Ct {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.locked = !1, this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.pinchFrom = null, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.touch = new Jh(), this.press = null, this.dblTap = new Zh(), this.fitCut = !1, this.fitWhole = !1, this.menu = null, this.tip = null, this.tipTimer = 0, this.marqueeNext = !1, this.constEdit = null, this.timerTick = 0, this.onPointerDown = (t) => {
      var a, c, d, u;
      if (!this.editor) return;
      const e = t.pointerType === "touch";
      if (this.menu = null, this.tip = null, e) {
        if (t.preventDefault(), this.touch.down(t.pointerId, this.local(t))) {
          this.autoFit = !1, this.endPress(), this.pointerId !== null && (this.pointerId = null, this.classList.remove("panning"), this.editor.cancelGesture());
          return;
        }
        if (this.touch.count > 1) return;
      }
      if (this.pointerId !== null || (this.autoFit = !1, t.button !== 0 && t.button !== 1)) return;
      t.preventDefault(), this.focus(), this.pointerId = t.pointerId, t.currentTarget.setPointerCapture(t.pointerId);
      let n = this.targetOf(t);
      this.editor.tapWiring = e, this.editor.snapPx = e ? Kh : Gh;
      const s = this.local(t);
      if (this.startPress(t, n, s, e), e && n.kind === "canvas" && !this.marqueeNext && this.dblTap.hit("canvas", s, performance.now())) {
        this.pointerId = null, this.endPress(), this.editor.zoomBy(2, s);
        return;
      }
      if (n.kind === "collapse" && t.button === 0 && !this.live) {
        this.pointerId = null, this.editor.toggleCollapse(n.id);
        return;
      }
      if (n.kind === "refjump" && t.button === 0) {
        this.pointerId = null, this.dispatchEvent(new CustomEvent("yaac-ref-jump", { detail: { id: n.id }, bubbles: !0, composed: !0 }));
        return;
      }
      if (this.live || this.locked) {
        if (this.forceEdit = null, this.pick && n.kind === "port" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null;
          const h = { id: n.id, port: n.port, dir: n.dir };
          this.dispatchEvent(new CustomEvent("yaac-port-pick", { detail: h, bubbles: !0, composed: !0 }));
          return;
        }
        if (this.readonly && (n.kind === "port" || n.kind === "const") && (n = { kind: "canvas" }), this.live && n.kind === "port" && n.dir === "out" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.endPress(), this.openForce(n.id, n.port);
          return;
        }
        if (this.constEdit && this.commitConst(), this.live && n.kind === "const" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.startConstEdit(n.id, n.port);
          return;
        }
        if (n.kind === "block" && t.button === 0) {
          const h = `b:${n.id}`, p = performance.now();
          if (((a = this.lastPortClick) == null ? void 0 : a.key) === h && p - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, this.endPress(), this.live && _t(((c = this.editor.model.block(n.id)) == null ? void 0 : c.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: n.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(n.id);
            return;
          }
          if (this.lastPortClick = { key: h, t: p }, this.editor.viewSelect(n.id, t.shiftKey || t.ctrlKey || t.metaKey), this.sim && !this.readonly && ii((d = this.editor.model.block(n.id)) == null ? void 0 : d.type)) {
            this.pointerId = null, this.endPress(), this.openForce(n.id, "OUT");
            return;
          }
        } else n.kind === "canvas" && t.button === 0 && this.editor.viewSelect(null);
        this.classList.add("panning"), this.editor.pointerDown({ kind: "canvas" }, this.local(t), { shift: !1, ctrl: !1, alt: !1, pan: !0 });
        return;
      }
      this.constEdit && this.commitConst();
      const o = n.kind === "port" && n.dir === "in" ? `p:${n.id}.${n.port}` : n.kind === "junction" || n.kind === "busgrip" ? `j:${n.net}` : n.kind === "lanegrip" ? `l:${n.key}` : n.kind === "sidegrip" ? `s:${n.side}:${n.key}` : n.kind === "block" ? `b:${n.id}` : n.kind === "wire" ? `w:${n.key}` : null;
      if (o && t.button === 0) {
        const h = o, p = performance.now();
        if (((u = this.lastPortClick) == null ? void 0 : u.key) === h && p - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, this.endPress(), n.kind === "port" ? this.editor.toggleNegation(n.id, n.port) : n.kind === "junction" || n.kind === "busgrip" ? this.editor.resetBus(n.net) : n.kind === "lanegrip" ? this.editor.resetLane(n.key) : n.kind === "sidegrip" ? this.editor.resetSide(n.key, n.side) : n.kind === "block" ? this.requestEdit(n.id) : n.kind === "wire" && this.editor.deleteWire(n.key);
          return;
        }
        this.lastPortClick = { key: h, t: p };
      }
      if (n.kind === "inputs" && t.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.endPress(), this.editor.pointerDown(n, this.local(t));
        return;
      }
      if (n.kind === "const" && t.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.endPress(), this.editor.pointerDown(n, this.local(t)), this.startConstEdit(n.id, n.port);
        return;
      }
      const r = t.button === 1 || this.spaceDown || e && n.kind === "canvas" && !this.marqueeNext;
      n.kind === "canvas" && (this.marqueeNext = !1), this.classList.toggle("panning", r), this.editor.pointerDown(n, this.local(t), { shift: t.shiftKey, ctrl: t.ctrlKey || t.metaKey, alt: t.altKey, pan: r });
    }, this.onPointerMove = (t) => {
      var s, o, r;
      const e = this.local(t);
      if (t.pointerType === "touch") {
        const a = this.touch.move(t.pointerId, e);
        if (a) {
          const c = (s = this.editor) == null ? void 0 : s.viewport;
          c && !this.pinchFrom && (this.pinchFrom = { x: c.x, y: c.y, scale: c.scale, transform: c.transform }), (o = this.editor) == null || o.pinch(a.center, a.factor, a.dx, a.dy);
          return;
        }
        if (this.touch.blocked) return;
      }
      if (t.pointerId !== this.pointerId) return;
      const n = this.press;
      if (n && !n.moved) {
        if (n.touch && !hs(n.start, e)) return;
        n.moved = hs(n.start, e, 3), n.moved && clearTimeout(n.timer);
      }
      (r = this.editor) == null || r.pointerMove(e, { alt: t.altKey });
    }, this.onPointerUp = (t) => {
      var n;
      if (t.pointerType === "touch" && (this.touch.up(t.pointerId), this.pinchFrom && !this.touch.pinching && this.pinchEnd()), this.menu && this.menu.ready === 1 / 0 && (this.menu.ready = performance.now() + 350), t.pointerId !== this.pointerId) return;
      this.pointerId = null;
      const e = this.press;
      this.endPress(), this.classList.remove("panning"), (n = this.editor) == null || n.pointerUp(), e != null && e.touch && !e.moved && t.type === "pointerup" && this.showTip(e);
    }, this.onWheel = (t) => {
      if (!this.editor) return;
      this.autoFit = !1, t.preventDefault();
      const e = this.wheelRouter.route(t);
      e.kind === "zoom" ? this.editor.wheel(this.local(t), e.dy) : this.editor.panBy(e.dx, e.dy);
    }, this.wheelRouter = new Ld(), this.onDragOver = (t) => {
      var e, n;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(ri) || (n = t.dataTransfer) != null && n.types.includes(ai)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var s, o;
      const e = (s = t.dataTransfer) == null ? void 0 : s.getData(ai);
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
      const n = (o = t.dataTransfer) == null ? void 0 : o.getData(ri);
      !n || !this.editor || this.live || (t.preventDefault(), this.editor.addBlock(n, this.local(t)), this.focus());
    }, this.onKeyDown = (t) => {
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
        else if (n && (s === "c" || s === "x")) this.copy(s === "x");
        else if (n && s === "v") this.pasteClip();
        else if ((t.key === "ArrowLeft" || t.key === "ArrowRight") && !n && !e.selection.size && e.busHandle())
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * Y * (t.shiftKey ? 5 : 1));
        else if ((t.key === "ArrowUp" || t.key === "ArrowDown") && !n && !e.selection.size && e.laneHandle())
          e.shiftLane((t.key === "ArrowUp" ? -1 : 1) * Y * (t.shiftKey ? 5 : 1));
        else if (t.key.startsWith("Arrow") && !n) {
          const r = t.shiftKey ? 5 : 1, a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
          e.nudge(a[0] * r, a[1] * r);
        } else s === "f" && !n ? this.fit(!0) : s === "a" && !n && !this.live ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : t.key === "Enter" && t.shiftKey && e.singleBlock ? e.openQuickAdd(e.singleBlock) : t.key === "Enter" && e.singleBlock ? this.requestEdit(e.singleBlock) : o = !1;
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
    if (this.pinchFrom) return this.pinchPreview();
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
  /** Pinch in progress: the drawn sheet (at the start view) is moved and scaled onto the current view. */
  pinchPreview() {
    var o;
    const t = this.pinchFrom, e = this.editor.viewport, n = e.scale / t.scale, s = (o = this.shadowRoot) == null ? void 0 : o.querySelector("svg.canvas");
    s && (s.style.willChange = "transform", s.style.transform = `translate(${e.x - t.x * n}px, ${e.y - t.y * n}px) scale(${n})`);
  }
  pinchEnd() {
    var e;
    this.pinchFrom = null;
    const t = (e = this.shadowRoot) == null ? void 0 : e.querySelector("svg.canvas");
    t && (t.style.transform = t.style.willChange = ""), this.requestUpdate();
  }
  startPress(t, e, n, s) {
    this.endPress();
    const o = { id: t.pointerId, start: n, target: e, touch: s, path: t.composedPath(), moved: !1, timer: 0 };
    s && !this.live && !this.locked && t.button === 0 && (o.timer = window.setTimeout(() => this.longPress(o), Ra)), this.press = o;
  }
  endPress() {
    this.press && clearTimeout(this.press.timer), this.press = null;
  }
  /** Held without moving: the gesture is dropped and the menu for the thing under the finger opens. */
  longPress(t) {
    var c;
    const e = this.editor;
    if (!e || this.press !== t || t.moved || this.pointerId !== t.id) return;
    this.pointerId = null, this.press = null, this.classList.remove("panning"), e.cancelGesture(), e.disarm();
    let n = t.target;
    (n.kind === "const" || n.kind === "inputs" || n.kind === "refjump" || n.kind === "frameresize") && (n = { kind: "block", id: n.id });
    const s = n.kind === "block" ? { kind: "block", selected: e.selection.has(n.id) } : n.kind === "wire" ? { kind: "wire" } : n.kind === "port" ? { kind: "port", dir: n.dir, bool: n.dir === "out" || Xt(e.model, ...this.real(n), "in") === "BOOL" } : n.kind === "canvas" ? { kind: "canvas" } : null;
    if (!s) return;
    (c = navigator.vibrate) == null || c.call(navigator, 15);
    const o = Yh(s, e.selection.size, !!this.memo), r = Math.max(8, Math.min(t.start.x, this.clientWidth - 216)), a = Math.max(8, Math.min(t.start.y, this.clientHeight - o.length * 42 - 16));
    this.menu = { x: r, y: a, target: n, items: o, ready: 1 / 0 };
  }
  real(t) {
    const e = this.editor.realPort(t.id, t.port, t.dir);
    return [e.id, e.port];
  }
  menuAction(t, e) {
    const n = this.editor;
    if (this.menu = null, !n) return;
    const s = () => {
      e.kind === "block" && !n.selection.has(e.id) && n.viewSelect(e.id);
    };
    if (t === "edit" && e.kind === "block") this.requestEdit(e.id);
    else if (t === "toggleSelect" && e.kind === "block") n.viewSelect(e.id, !0);
    else if (t === "copy")
      s(), this.copy(!1);
    else if (t === "duplicate") {
      s();
      const o = n.copySelection();
      o && n.paste(o);
    } else t === "delete" ? (s(), n.deleteSelection()) : t === "deleteWire" && e.kind === "wire" ? n.deleteWire(e.key) : t === "negate" && e.kind === "port" ? n.toggleNegation(...this.real(e)) : t === "next" && e.kind === "port" ? n.offerPort(...this.real(e)) : t === "paste" ? this.pasteClip() : t === "selectAll" ? n.selectAll() : t === "marquee" ? this.marqueeNext = !0 : t === "arrange" ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : t === "fit" && this.fit();
    this.focus();
  }
  renderMenu() {
    const t = this.menu;
    if (!t) return "";
    const e = (n) => n.stopPropagation();
    return y`<div class="cm-back" @pointerdown=${(n) => {
      n.stopPropagation(), this.menu = null;
    }}></div>
      <div class="cmenu" role="menu" style="left:${t.x}px;top:${t.y}px" @pointerdown=${e}>
        ${t.items.map((n) => y`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
          @click=${() => performance.now() > t.ready && this.menuAction(n.action, t.target)}>${l(n.label)}</button>`)}
      </div>`;
  }
  /** Touch has no hover: a tap shows the tooltip of what was tapped (wires always, everything when only viewing). */
  showTip(t) {
    var o;
    if (t.target.kind === "canvas" || !this.live && !this.locked && t.target.kind !== "wire" && t.target.kind !== "junction") return;
    let e = "";
    for (const r of t.path) {
      if (r === this) break;
      const a = r instanceof SVGElement ? r.querySelector(":scope > title") : null;
      if ((o = a == null ? void 0 : a.textContent) != null && o.trim()) {
        e = a.textContent.trim();
        break;
      }
    }
    if (!e) return;
    const n = Math.max(8, Math.min(t.start.x - 40, this.clientWidth - 330)), s = t.start.y > this.clientHeight / 2 ? Math.max(8, t.start.y - 90) : t.start.y + 24;
    this.tip = { x: n, y: s, text: e }, clearTimeout(this.tipTimer), this.tipTimer = window.setTimeout(() => this.tip = null, 4e3);
  }
  /** Insert a block in the middle of the view (library tap on a touch device). */
  insertAtCenter(t) {
    !this.editor || this.live || (this.editor.addBlock(t, { x: this.clientWidth / 2, y: this.clientHeight / 2 }), this.focus());
  }
  copy(t) {
    var s;
    const e = this.editor, n = t ? e.cutSelection() : e.copySelection();
    n && ((s = navigator.clipboard) == null || s.writeText(JSON.stringify(n)).catch(() => {
    })), this.memo = n ? JSON.stringify(n) : this.memo;
  }
  pasteClip() {
    var n;
    const t = this.editor, e = this.memo;
    (((n = navigator.clipboard) == null ? void 0 : n.readText()) ?? Promise.reject()).then((s) => t.paste(s) || (e ? t.paste(e) : !1)).catch(() => e && t.paste(e));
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
        return L`<g class="bus-grip" data-sidegrip=${a.key} data-side=${a.side} transform="translate(${a.x} ${a.y})">
        <title>${l("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-c / 2 - 4} width="18" height=${c + 8}></rect>
        <rect class="pill" x="-4.5" y=${-c / 2} width="9" height=${c} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return L`${r}<g class="bus-grip lane" data-lanegrip=${e.key} transform="translate(${e.x} ${e.y})">
      <title>${l("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-o / 2 - 4} y="-9" width=${o + 8} height="18"></rect>
      <rect class="pill" x=${-o / 2} y="-4.5" width=${o} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const n = t.busHandle();
    if (!n) return "";
    const s = Math.max(14, Math.min(36, n.len - 8));
    return L`<g class="bus-grip" data-busgrip=${n.net} transform="translate(${n.x} ${n.y})">
      <title>${l("Drag sideways to move the vertical segment (arrow keys ←/→, Shift = 5 grid steps; double-click = automatic)")}</title>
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
    const n = this.editor, s = ad(n.model, t, e);
    if (s) {
      if (s.type === "BOOL") {
        n.setConstant(t, e, !s.value) && this.requestTune(t);
        return;
      }
      if (s.type === "TEXT" || s.type === "DATA") return this.requestEdit(t);
      this.constEdit = { id: t, port: e, text: pe(s.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), n = We(e);
    return e && n === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? n : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var u;
    const t = this.constEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), s = n && pt(n, K(e.model.catalog, n)).find((h) => h.dir === "in" && h.name === t.port);
    if (!t || !s) return "";
    const o = e.viewport.scale, r = e.viewport.toScreen({ x: s.x + ((u = n.neg) != null && u.includes(t.port) ? -11 : -7), y: s.y }), a = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), d = `left:${r.x - c}px;top:${r.y - a / 2}px;width:${c}px;height:${a}px;font-size:${Math.max(tu() ? 16 : 11, 10 * o)}px`;
    return y`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${d}
      title=${l("Constant {port}: empty = default, Enter applies, Esc cancels", { port: t.port })} .value=${t.text}
      @input=${(h) => this.constEdit = { ...t, text: h.target.value, error: !1 }}
      @keydown=${(h) => {
      h.stopPropagation(), h.key === "Enter" ? this.commitConst() : h.key === "Escape" && (this.constEdit = null, this.focus());
    }}
      @blur=${() => this.constEdit && this.commitConst()}
      @pointerdown=${(h) => h.stopPropagation()} />`;
  }
  /**
   * Fit the plan into view; refits on resize until the user pans or zooms. On a small screen a big
   * plan is shown at a readable zoom from its top-left corner; ``toggle`` (fit button, F) pressed
   * again without moving the view switches to the whole plan and back.
   */
  fit(t = !1) {
    this.fitWhole = t && this.autoFit && this.fitCut ? !this.fitWhole : !1, this.autoFit = !0, this.fitNow();
  }
  fitNow() {
    var n;
    const t = this.getBoundingClientRect();
    if (t.width < 50 || t.height < 50) return;
    const e = (n = this.editor) == null ? void 0 : n.fit(t.width, t.height, this.fitWhole ? 0 : Hh(t.width, t.height));
    this.fitCut = !!e || this.fitWhole;
  }
  openForce(t, e) {
    var a, c, d;
    const n = this.editor.model.block(t), s = n && ((a = K(this.editor.model.catalog, n)) == null ? void 0 : a.outputs[e]);
    if (!s) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${t}.${e}`)) ?? ((d = this.live) == null ? void 0 : d.value(t, e)), r = s === "BOOL" || o === null || o === void 0 ? "" : s === "TEXT" ? String(o) : s === "DATA" ? JSON.stringify(o) : tn(o, s);
    this.forceEdit = { id: t, port: e, type: s, text: r, error: !1 }, s !== "BOOL" && this.updateComplete.then(() => {
      var u;
      return (u = this.renderRoot.querySelector(".force-pop input")) == null ? void 0 : u.select();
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
    return L`${t.shownBlocks.map((e) => {
      const n = Object.entries(e.hand ?? {}).filter(([, r]) => r.on).map(([r]) => r);
      if (!n.length) return "";
      const { w: s } = $t(K(t.model.catalog, e), e.params), o = l("MANUAL");
      return L`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + s - 46} ${e.y - 16})">
        <title>${l("Manual mode: {ports}", { ports: n.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = Io(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const t = this.editor, e = t.quickAdd, n = e && t.model.block(e.id), s = n && K(t.model.catalog, n), o = s && pt(n, s).find((f) => f.dir === "out" && f.name === e.port), r = s == null ? void 0 : s.outputs[e.port];
    if (!e || !o || !r)
      return this.qaKey = "", "";
    const a = `${e.id}.${e.port}`;
    this.qaKey !== a && (this.qaKey = a, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var f;
      return (f = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : f.focus();
    }));
    const c = Nd([...t.model.catalog.values()], r, this.qaText), d = Math.min(this.qaIndex, c.length - 1), u = (f) => {
      var b;
      f && (t.addAfter(f.type), t.quickAdd ? (b = this.renderRoot.querySelector(".quick-add input")) == null || b.focus() : this.focus());
    }, h = () => {
      t.closeQuickAdd(), this.focus();
    }, p = t.viewport.toScreen(o), m = Math.max(4, Math.min(p.x + 12, this.clientWidth - 256)), v = Math.max(4, Math.min(p.y + 10, this.clientHeight - 270));
    return y`<div class="quick-add" style="left:${m}px;top:${v}px" @pointerdown=${(f) => f.stopPropagation()}>
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        placeholder=${l("Next block…")} .value=${this.qaText}
        @input=${(f) => {
      this.qaText = f.target.value, this.qaIndex = 0;
    }}
        @blur=${() => t.quickAdd && h()}
        @keydown=${(f) => {
      if (f.stopPropagation(), f.key === "Escape") h();
      else if (f.key === "Enter") u(c[d]);
      else if (f.key === "ArrowDown") this.qaIndex = Math.min(d + 1, c.length - 1);
      else if (f.key === "ArrowUp") this.qaIndex = Math.max(d - 1, 0);
      else return;
      f.preventDefault();
    }} />
      ${c.length ? c.map((f, b) => y`<div class="qa-item ${b === d ? "sel" : ""}" @pointerdown=${(g) => g.preventDefault()}
              @click=${() => u(f)} @pointerenter=${() => this.qaIndex = b}>
              <b style="background:${f.color}">${da(f)}</b><span>${f.title}</span><small>${f.type}</small></div>`) : y`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: r, text: this.qaText.trim() }) : l("No block takes {type}", { type: r })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var p, m, v;
    const t = this.forceEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), s = n && pt(n, K(e.model.catalog, n)).find((f) => f.dir === "out" && f.name === t.port);
    if (!t || !s) return "";
    const o = e.viewport.toScreen(s), r = (p = this.live) == null ? void 0 : p.forced(t.id, t.port), a = (m = n.hand) == null ? void 0 : m[t.port], c = this.sim && t.port === "OUT" && ii(n.type), d = l(c ? "Set" : "Force"), u = `${t.id}.${t.port} = ${tn((v = this.live) == null ? void 0 : v.value(t.id, t.port), t.type)}`, h = () => {
      const f = Io(t.text, t.type);
      f === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: f });
    };
    return y`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(f) => f.stopPropagation()}
      @keydown=${(f) => {
      f.stopPropagation(), f.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${u}</span>
      ${t.type === "BOOL" ? y`<button class="f" title=${l(c ? "Set the input to 1 (true)" : "Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${l(c ? "Set the input to 0 (false)" : "Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : y`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(f) => this.forceEdit = { ...t, text: f.target.value, error: !1 }}
              @keydown=${(f) => f.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${l(c ? "Set the input to this value" : "Force this value")} @click=${() => this.applyForceText()}>${d}</button>`}
      ${r ? y`<button title=${l("Remove force")} @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : y`<span class="sep"></span>`}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : t.type === "BOOL" ? y`<button class="h" title=${l("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${l("Manual 1")}</button>
            <button class="h" title=${l("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${l("Manual 0")}</button>` : y`<button class="h" title=${l("Manual mode with the entered value (saved)")} @click=${h}>${l("Manual")}</button>`}
      ${a != null && a.on && !this.sim ? y`<button title=${l("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${l("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, n = new Map(e.blocks.map((o) => [o.id, o])), s = new Map(e.wires.map((o) => [`${o.to[0]}.${o.to[1]}`, o.from]));
    return L`${e.shownBlocks.map((o) => {
      const r = K(e.model.catalog, o);
      if (!r) return "";
      const { w: a, h: c } = $t(r, o.params), d = t.blockStatus(o.id), h = Object.keys(r.outputs).some((f) => t.forced(o.id, f)) ? "forced" : d === "invalid" || d === "error" ? d : "", p = t.errors.get(o.id), m = p ? _a(Et(p), 60) : "", v = h === "forced" ? l("Output forced") : h === "invalid" ? l("Invalid: input or output without a valid value") : h === "error" ? p ? Et(p) : l("Error in block") : "";
      return L`<g class="live">
        ${h ? L`<rect class="bstat ${h}" x=${o.x - 3} y=${o.y - 3} width=${a + 6} height=${c + 6} rx="10"><title>${v}</title></rect>` : ""}
        ${p ? L`<g class="block-err" transform="translate(${o.x} ${o.y - 34})"><title>${Et(p)}</title>
            <rect width=${m.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${m}</text></g>` : ""}
        ${pt(o, r).filter((f) => f.dir === "out").map((f) => {
        const b = r.outputs[f.name], g = t.value(o.id, f.name), x = t.forced(o.id, f.name), k = t.hand(o.id, f.name), $ = `${x ? "F " : k ? "H " : ""}${tn(g, b)}`, w = $.length * 5.8 + 8, z = `${b} ${b === "BOOL" ? Fn(g) : ""} ${g == null ? "invalid" : ""} ${x ? "forced" : k ? "hand" : ""}`;
        return L`<g class="live-val ${z}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${w} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${$}</text></g>`;
      })}
        ${o.type === "SEL" || o.type === "SEL_DATA" ? this.renderSelLive(o, r, t, s) : ""}
        ${ve(o.type) ? this.renderColorLive(o, r, t, ve(o.type)) : ""}
        ${pt(o, r).filter((f) => f.dir === "in").map((f) => {
        var q;
        const b = s.get(`${o.id}.${f.name}`);
        if (!b) return "";
        const g = r.inputs[f.name] ?? "REAL";
        let x = t.value(b[0], b[1]);
        g === "BOOL" && ((q = o.neg) != null && q.includes(f.name)) && typeof x == "boolean" && (x = !x);
        const k = tn(x, g), $ = k.length * 5.8 + 8, w = n.get(b[0]), z = w && pt(w, K(e.model.catalog, w)).find((ht) => ht.dir === "out" && ht.name === b[1]);
        if (z && Math.abs(z.y - f.y) < 1 && f.x - z.x < $ + 70) return "";
        const R = `in ${g} ${g === "BOOL" ? Fn(x) : ""} ${x == null ? "invalid" : ""}`;
        return L`<g class="live-val ${R}" pointer-events="none">
            <rect x=${f.x - 6 - $} y=${f.y - 17} width=${$} height="13" rx="4"></rect>
            <text x=${f.x - 2 - $} y=${f.y - 7.5}>${k}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, n = Date.now();
    return L`${e.shownBlocks.map((s) => {
      const o = t.timer(s.id, n), r = K(e.model.catalog, s);
      if (!o || !r) return "";
      const { w: a, h: c } = $t(r, s.params), d = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, u = ts(o.left), h = u.length * 5.8 + 20;
      return L`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: ts(o.left), pt: ts(o.pt) })}</title>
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
  renderColorLive(t, e, n, s) {
    const o = kd((a) => n.value(t.id, a), s), r = vs(o, s);
    return L`<g class="color-live" pointer-events="none">
      ${Sa(ka(e), r, "", !r, t.x, t.y, $i(o, s))}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, n, s) {
    const o = pt(t, e).filter((v) => v.dir === "in" && /^IN\d+$/.test(v.name));
    if (!o.length) return "";
    const r = s.get(`${t.id}.K`), a = r ? n.value(r[0], r[1]) : t.params.K ?? e.input_defaults.K ?? 0, c = Ud(a, o.length), d = o[c], u = fi(e), h = t.x + u.x - ye * u.scale / 2, p = t.y + u.y - on * u.scale / 2, m = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
    return L`<g class="sel-live" pointer-events="none">
      <text x=${d.x + 8} y=${d.y + 3.5}>${d.name}</text>
      <circle cx=${d.x} cy=${d.y} r="4"></circle>
      <g transform="translate(${h} ${p}) scale(${u.scale})">
        <path class="stub" d="M1 4H7" stroke-width=${1 / u.scale}></path>
        <path class="lever" style="d: path('M1 ${m}H7L16 8H23')" stroke-width=${1.8 / Math.sqrt(u.scale)}></path>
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
      var r, a, c;
      return !!((c = (a = e.catalog.get(((r = e.block(s)) == null ? void 0 : r.type) ?? "")) == null ? void 0 : a.stale) != null && c.includes(o));
    };
    return n(t.from[0], t.from[1]) || n(t.to[0], t.to[1]);
  }
  renderWires(t) {
    const e = this.editor, n = this.live, s = ea(t.lines), o = t.lines.map((d, u) => ({ l: d, d: bc(d.pts, s[u]), gap: xc(d.pts, s[u]) })).filter((d) => d.d), r = new Set(t.junctions.map((d) => `${d.x},${d.y}`)), a = (d) => e.selection.has(d.from[0]) || e.selection.has(d.to[0]), c = t.lines.map((d, u) => ({ l: d, i: u, flow: a(d.wire) }));
    return c.sort((d, u) => Number(d.flow) - Number(u.flow)), L`${zs(
      c,
      ({ l: d }) => d.key,
      ({ l: d, i: u, flow: h }) => {
        const p = wo(d.pts, void 0, s[u], void 0, r), m = e.wireSelection.has(d.key), v = !!d.wire.delay, f = n && d.type === "BOOL" ? Fn(n.value(d.wire.from[0], d.wire.from[1])) : "", b = this.staleWire(d.wire) ? "stale" : "";
        return L`<g class="wire-g ${d.type ?? ""} ${m ? "selected" : ""} ${h ? "flow" : ""} ${v ? "delay" : ""} ${f} ${b}" data-wire=${d.key}
          @mouseenter=${() => this.hoverBridge(d.key, !0)} @mouseleave=${() => this.hoverBridge(d.key, !1)}>
          <title>${d.key.replace(">", " → ")}${v ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${p}></path><path class="wire" d=${p}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${o.map((d) => d.gap).join("")}></path>${o.map(({ l: d, d: u }) => {
      const h = n && d.type === "BOOL" ? Fn(n.value(d.wire.from[0], d.wire.from[1])) : "", p = e.wireSelection.has(d.key);
      return L`<g class="wire-g ${d.type ?? ""} ${p ? "selected" : ""} ${a(d.wire) ? "flow" : ""} ${d.wire.delay ? "delay" : ""} ${h}" data-bridge=${d.key}><path class="wire bridge" d=${u}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (d) => L`<g class="junction ${d.type ?? ""}" data-junction=${d.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: d.net })}</title>
        <circle class="hit" cx=${d.x} cy=${d.y} r="7"></circle><circle class="dot" cx=${d.x} cy=${d.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const n = t.b.x >= t.a.x ? Xr(t.a, t.b) : [t.a, t.b];
    return L`
      <g class="targets">
        ${t.targets.map(
      (s) => L`<circle class="target ${s.ok ? "ok" : "bad"}" cx=${s.x} cy=${s.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${wo(n)}></path>`;
  }
  render() {
    var m, v;
    const t = this.editor;
    if (!t) return y``;
    const e = this.pinchFrom ?? t.viewport, n = t.dragOffset, s = t.marquee, o = Y * 2 * e.scale, r = t.selection.list().join(","), a = t.wireSelection.list().join(","), c = t.layout(), d = t.wirePreview, u = new Set(t.wires.map((f) => `${f.to[0]}.${f.to[1]}`)), h = Br(t.refs, t.model.plan), p = (f) => t.view.stand.has(f.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(Ut(K(t.model.catalog, f), f.params)).filter((b) => !u.has(`${f.id}.${b}`) && !this.fed.has(`${f.id}.${b}`)));
    return y`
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
            ${qe([t.model, t.model.version, r, t.sheet, (m = t.frameResize) == null ? void 0 : m.w, (v = t.frameResize) == null ? void 0 : v.h], () => {
      const f = t.frameResize;
      return zs(
        t.shownBlocks.filter((b) => b.type === it),
        (b) => b.id,
        (b) => Ma(b, t.selection.has(b.id), f && f.id === b.id ? f : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${qe([c, a, r, this.live, this.liveVersion], () => this.renderWires(c))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks">
            ${qe(
      [t.model, t.model.version, r, t.sheet, t.serverRefs],
      () => zs(
        t.shownBlocks.filter((f) => f.type !== it),
        (f) => f.id,
        (f) => Do(f, t.entryOf(f), t.selection.has(f.id), p(f), h.get(f.id))
      )
    )}
          </g>
          ${qe([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${qe([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var f;
      return (f = this.live) != null && f.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${qe([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${n ? L`<g class="drag" transform="translate(${n.dx} ${n.dy})" opacity="0.6">
                ${t.shownBlocks.filter((f) => n.ids.has(f.id)).map((f) => Do(f, t.entryOf(f), !0, p(f)))}
              </g>` : ""}
          ${d ? this.renderPreview(d, e.scale) : ""}
          ${t.armed ? L`<circle class="armed" cx=${t.armed.x} cy=${t.armed.y} r=${11 / Math.min(e.scale, 1.5)}></circle>` : ""}
          ${s ? L`<rect class="marquee" x=${s.x} y=${s.y} width=${s.w} height=${s.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.blocks.length ? "" : y`<div class="empty"><div><b>${l("Empty plan")}</b>${l("Drag blocks here from the library")}</div></div>`}
      ${t.hint ? y`<div class="hint">${t.hint}</div>` : t.armed && !this.live ? y`<div class="info">${t.armed.dir === "out" ? l("Tap an input to connect · tap the output again: next block") : l("Tap an output to connect")}</div>` : this.marqueeNext ? y`<div class="info">${l("Drag over the blocks to select them")}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : this.renderQuickAdd()}
      ${this.renderMenu()}
      ${this.tip ? y`<div class="tip" style="left:${this.tip.x}px;top:${this.tip.y}px">${this.tip.text}</div>` : ""}
      <div class="zoom">
        <button title=${l("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${J("minus", 16)}</button>
        <span class="pct">${Math.round(t.viewport.scale * 100)} %</span>
        <button title=${l("Zoom in")} @click=${() => this.zoomStep(1.25)}>${J("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${l("Fit (F) – again: whole plan or readable")} @click=${() => this.fit(!0)}>${J("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var n;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (n = this.editor) == null || n.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
zi.styles = Pt`
    /* Colors come from theme tokens (theme.ts) set on the panel host. */
    :host { display: block; position: relative; overflow: hidden; outline: none; touch-action: none;
      background: var(--yaac-bg); }
    svg.canvas { width: 100%; height: 100%; display: block; user-select: none; transform-origin: 0 0; }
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
    .info { position: absolute; left: 50%; top: 14px; transform: translateX(-50%); max-width: calc(100% - 32px); box-sizing: border-box;
      padding: 6px 12px; border-radius: 10px; font: 12px var(--yaac-font, system-ui, sans-serif); color: #fff; text-align: center;
      background: var(--yaac-accent); box-shadow: 0 4px 12px var(--yaac-shadow); pointer-events: none; }
    .armed { fill: none; stroke: var(--yaac-accent); stroke-width: 2.5; pointer-events: none; animation: yaac-pulse 1s ease-in-out infinite alternate; }
    @keyframes yaac-pulse { to { stroke-opacity: 0.35; } }
    .cm-back { position: absolute; inset: 0; z-index: 4; }
    .cmenu { position: absolute; z-index: 5; min-width: 200px; padding: 4px; border-radius: 12px; display: flex; flex-direction: column;
      background: var(--yaac-surface); box-shadow: 0 12px 32px var(--yaac-shadow), 0 0 0 1px var(--yaac-border);
      font: 14px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); }
    .cmenu button { all: unset; box-sizing: border-box; padding: 10px 14px; border-radius: 8px; cursor: pointer; white-space: nowrap; }
    .cmenu button:hover:not([disabled]) { background: var(--yaac-surface-hover); }
    .cmenu button[disabled] { opacity: 0.4; cursor: default; }
    .cmenu button.danger { color: var(--yaac-error); }
    .tip { position: absolute; z-index: 4; max-width: min(320px, calc(100% - 24px)); padding: 8px 10px; border-radius: 10px; white-space: pre-line;
      font: 12.5px/1.4 var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); background: var(--yaac-surface);
      box-shadow: 0 8px 24px var(--yaac-shadow), 0 0 0 1px var(--yaac-border); pointer-events: none; }
    /* touch: bigger invisible hit areas (screen pixels at any zoom), bigger controls */
    @media (pointer: coarse) {
      .port .hit, .junction .hit, .bus-grip .hit { stroke: transparent; stroke-width: 14px; vector-effect: non-scaling-stroke; }
      .wire-hit { stroke-width: 22px; vector-effect: non-scaling-stroke; }
      .zoom button { width: 40px; height: 40px; }
      .force-pop { flex-wrap: wrap; max-width: calc(100% - 24px); }
      .force-pop input, .quick-add input { font-size: 16px; }
      .force-pop button { padding: 8px 12px; }
      .qa-item { padding: 9px 6px; }
      .quick-add { width: min(280px, calc(100% - 16px)); }
    }
  `;
let ut = zi;
wt([
  B({ attribute: !1 })
], ut.prototype, "editor");
wt([
  B({ attribute: !1 })
], ut.prototype, "live");
wt([
  B({ type: Number })
], ut.prototype, "liveVersion");
wt([
  B({ type: Boolean })
], ut.prototype, "readonly");
wt([
  B({ type: Boolean })
], ut.prototype, "pick");
wt([
  B({ type: Boolean })
], ut.prototype, "sim");
wt([
  B({ attribute: !1 })
], ut.prototype, "fed");
wt([
  B({ type: Boolean })
], ut.prototype, "locked");
wt([
  T()
], ut.prototype, "qaText");
wt([
  T()
], ut.prototype, "qaIndex");
wt([
  T()
], ut.prototype, "forceEdit");
wt([
  T()
], ut.prototype, "menu");
wt([
  T()
], ut.prototype, "tip");
wt([
  T()
], ut.prototype, "marqueeNext");
wt([
  T()
], ut.prototype, "constEdit");
wt([
  T()
], ut.prototype, "timerTick");
St("yaac-canvas", ut);
var eu = Object.defineProperty, yn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && eu(t, e, s), s;
};
const li = {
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
function nu(i, t = "") {
  const e = t.trim().toLowerCase(), n = /* @__PURE__ */ new Map();
  for (const s of Object.keys(li)) n.set(s, []);
  for (const s of i) {
    const o = `${s.type} ${s.symbol} ${s.title} ${s.desc} ${l(li[s.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (n.has(s.category) || n.set(s.category, []), n.get(s.category).push(s));
  }
  return [...n].filter(([, s]) => s.length);
}
const su = ["math_adv", "templates"];
function iu(i, t) {
  const e = t.trim().toLowerCase(), n = i.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), s = (o, r) => o.name.localeCompare(r.name);
  return { templates: n.filter((o) => o.builtin).sort(s), own: n.filter((o) => !o.builtin) };
}
function Ws(i, t, e) {
  return !e.trim() && t.has(i);
}
const Ri = class Ri extends Ct {
  constructor() {
    super(...arguments), this.collapsed = new Set(su), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0", this.drawer = !1;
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
    return y`<div class="item snip" draggable=${this.drawer ? "false" : "true"}
        title=${`${t.name}
${t.desc ?? ""}
${l("{n} blocks – drag or click to insert", { n: t.blocks.length })}`}
        @click=${() => this.emit("yaac-snippet-insert", { id: t.id })}
        @dragstart=${(e) => {
      e.dataTransfer.setData(ai, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
    }}>
        <span class="sym snipsym ${t.builtin ? "tpl" : ""}">${t.blocks.length}</span>
        <span class="text"><span class="name">${t.name}</span><span class="type">${t.desc || "Snippet"}</span></span>
        ${t.builtin ? "" : y`<span class="del" title=${l("Delete snippet")} @click=${(e) => {
      e.stopPropagation(), this.emit("yaac-snippet-delete", { id: t.id });
    }}>×</span>`}
      </div>`;
  }
  render() {
    if (this.closed && !this.drawer)
      return y`<button class="fold-btn" title=${l("Show blocks")} @click=${() => this.toggleOpen()}>»</button>
        <span class="vlabel" @click=${() => this.toggleOpen()}>${l("Blocks")}</span>`;
    const t = nu(this.catalog, this.filter), { templates: e, own: n } = iu(this.snippets, this.filter), s = Ws("templates", this.collapsed, this.filter);
    return y`
      <div class="top"><label class="search">
        ${J("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${l("Search blocks")} .value=${this.filter}
               @input=${(o) => this.filter = o.target.value} />
      </label>${this.drawer ? y`<button class="fold-btn" title=${l("Close")} @click=${() => this.emit("yaac-drawer-close", null)}>✕</button>` : y`<button class="fold-btn" title=${l("Collapse blocks")} @click=${() => this.toggleOpen()}>«</button>`}</div>
      <div class="list">
        ${e.length ? y`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${s ? "shut" : ""}">▾</span>${l("Templates")}<span>${e.length}</span>
            </h4>
            ${(s ? [] : e).map((o) => this.snippetItem(o))}` : ""}
        ${n.length ? y`<h4>Snippets<span>${n.length}</span></h4>
            ${n.map((o) => this.snippetItem(o))}` : ""}
        ${t.length || n.length || e.length ? "" : y`<div class="none">${l("Nothing found")}</div>`}
        ${t.map(
      ([o, r]) => y`
            <h4 class="fold" @click=${() => this.toggle(o)}>
              <span class="caret ${Ws(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(li[o] ?? o)}<span>${r.length}</span>
            </h4>
            ${(Ws(o, this.collapsed, this.filter) ? [] : r).map(
        (a) => y`
                <div class="item" draggable=${this.drawer ? "false" : "true"} title=${`${a.title} (${a.type})
${a.desc}${_t(a.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @click=${() => this.drawer && this.emit("yaac-block-insert", { type: a.type })}
                     @dblclick=${() => _t(a.type) && this.emit("yaac-type-open", { id: a.type.slice(Se.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(ri, a.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${a.color}">${ys(a.type) ? wc(a.type) : da(a)}</span>
                  <span class="text"><span class="name">${a.title || a.type}</span><span class="type">${a.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
Ri.styles = Pt`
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
    :host([drawer]) .item { padding: 9px 6px; cursor: pointer; }
    :host([drawer]) .item .del { opacity: 1; padding: 4px 10px; }
    :host([drawer]) .fold-btn { height: 36px; min-width: 36px; }
    :host([drawer]) h4.fold { padding: 6px 0; }
    @media (pointer: coarse) { input { font-size: 16px; } }
  `;
let se = Ri;
yn([
  T()
], se.prototype, "collapsed");
yn([
  B({ attribute: !1 })
], se.prototype, "catalog");
yn([
  B({ attribute: !1 })
], se.prototype, "snippets");
yn([
  T()
], se.prototype, "filter");
yn([
  B({ type: Boolean, reflect: !0 })
], se.prototype, "closed");
yn([
  B({ type: Boolean, reflect: !0 })
], se.prototype, "drawer");
St("yaac-library", se);
const ou = ["number", "input_number"], ru = [...ou, "climate", "light"], au = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], lu = /* @__PURE__ */ new Set([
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
]), cu = [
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
], du = ["sensor", "number", "input_number", "counter"], hu = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function uu(i) {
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
function Ba(i, t, e = "") {
  if (i.startsWith("weather.")) return !0;
  const n = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : hu).some((s) => uu(n[s]));
}
function pu(i, t) {
  const e = String(t.entity_id ?? ""), n = i[e];
  if (!e) return null;
  if (n && !Ba(e, n, String(t.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const s = t.hours_back, o = s === void 0 || s === "" ? 24 : Number(s), r = String(t.field || "temperature");
  return !e.startsWith("weather.") || !n || !(o > 0) || t.history_entity || r in (n.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: r });
}
function fu(i, t = "entity_id") {
  var o, r;
  if (!(t in i.params)) return null;
  if (((o = i.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (r = i.meta[t]) == null ? void 0 : r.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const n = Object.values(i.outputs), s = Object.values(i.inputs);
  return !s.length && n.length ? { dir: "in", type: n[0] } : s.length ? { dir: "out", type: s[0] } : null;
}
function mu(i, t, e) {
  const n = i.split(".")[0];
  if (e.forecast) return Ba(i, t);
  if (e.domains) return e.domains.includes(n);
  if (e.dir === "out" && e.type === "DATA") return !0;
  if (e.dir === "out") return (e.type === "BOOL" ? au : ru).includes(n);
  const s = t.state, o = s === "unavailable" || s === "unknown";
  return e.type === "BOOL" ? cu.includes(n) || lu.has(s) : du.includes(n) && o || s.trim() !== "" && Number.isFinite(Number(s));
}
function yu(i, t, e = "", n = !1, s = 100) {
  var a, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), r = [];
  for (const d of Object.keys(i).sort()) {
    const u = i[d];
    if (t && !n && !mu(d, u, t)) continue;
    const h = String(((a = u.attributes) == null ? void 0 : a.friendly_name) ?? ""), p = `${d} ${h}`.toLowerCase();
    if (o.every((m) => p.includes(m)) && (r.push({ id: d, name: h, state: u.state, unit: String(((c = u.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), r.length >= s))
      break;
  }
  return r;
}
function gu(i, t) {
  var e;
  return Object.keys(((e = i[t]) == null ? void 0 : e.attributes) ?? {}).filter((n) => n !== "friendly_name").sort();
}
const Ve = Pt`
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
  /* phones: full-screen sheet above the on-screen keyboard (--yaac-kb, set by the panel), no dragging;
     16 px inputs (smaller ones make iOS zoom into the page on focus) */
  @media (max-width: 600px) {
    :host { align-items: stretch; }
    .card, :host .card { width: 100%; max-width: none; height: calc(100% - var(--yaac-kb, 0px)); max-height: none;
      border-radius: 0; transform: none !important; box-shadow: none; }
    header { cursor: default; padding: 12px 16px 10px; }
    .body { padding: 12px 16px; }
    .row { grid-template-columns: 1fr; gap: 4px; }
    .row > label { padding-top: 0; }
    footer { flex-wrap: wrap; padding: 10px 16px 12px; }
    footer button { height: 40px; }
  }
  @media (pointer: coarse) {
    input[type="text"], input:not([type]), input[type="number"], input[type="search"], select, textarea { font-size: 16px; }
    input[type="text"], select { height: 40px; }
    button { min-height: 36px; }
  }
`, Fo = "yaac-dialog-ghost";
var vu = Object.defineProperty, Oi = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && vu(t, e, s), s;
};
class Jt extends Ct {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(Fo) === "1", this.drag = null, this.onHostDown = (t) => {
      t.composedPath()[0] === this && this.requestClose();
    }, this.onHeaderDown = (t) => {
      var o;
      if (t.target.closest("button") || t.button !== 0 || (o = window.matchMedia) != null && o.call(window, "(max-width: 600px)").matches) return;
      const e = t.currentTarget;
      e.setPointerCapture(t.pointerId), this.drag = { x: t.clientX, y: t.clientY, dx: this.dx, dy: this.dy };
      const n = (r) => {
        this.drag && (this.dx = this.drag.dx + r.clientX - this.drag.x, this.dy = this.drag.dy + r.clientY - this.drag.y);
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
    return y`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${l("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(Fo, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
Oi([
  T()
], Jt.prototype, "dx");
Oi([
  T()
], Jt.prototype, "dy");
Oi([
  T()
], Jt.prototype, "ghost");
var bu = Object.defineProperty, gn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && bu(t, e, s), s;
};
const Bi = class Bi extends Ct {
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
    return yu(this.states, this.entityRole, t, this.all, 100);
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
    return y`
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "" : "missing"} .value=${this.value} placeholder=${l("e.g. sensor.temperature")}
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${e ? "" : y`<div class="warn">${l("Entity does not exist in Home Assistant")}</div>`}
      ${this.open ? y`<div class="list" @pointerdown=${(n) => n.preventDefault()}>
            ${t.length ? t.map(
      (n, s) => y`<div class="opt ${s === this.active ? "active" : ""}" @click=${() => this.choose(n.id)}>
                    <span class="id">${n.id}</span><span class="state">${n.state}${n.unit ? ` ${n.unit}` : ""}</span>
                    <span class="name">${n.name}</span></div>`
    ) : y`<div class="empty">${l("No matching entity")}</div>`}
            ${this.entityRole ? y`<div class="foot"><span>${t.length >= 100 ? l("First 100 matches") : l("{n} matches", { n: t.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(n) => this.all = n.target.checked} />
                    ${l("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
Bi.styles = Pt`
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
let ie = Bi;
gn([
  B()
], ie.prototype, "value");
gn([
  B({ attribute: !1 })
], ie.prototype, "states");
gn([
  B({ attribute: !1 })
], ie.prototype, "entityRole");
gn([
  T()
], ie.prototype, "open");
gn([
  T()
], ie.prototype, "all");
gn([
  T()
], ie.prototype, "active");
St("yaac-entity-picker", ie);
function xu(i, t, e) {
  const n = [...new Set(i.map((a) => a.trim()).filter(Boolean))], s = t.trim().toLocaleLowerCase();
  if (!e || !s) return n;
  const o = [], r = [];
  for (const a of n) {
    const c = a.toLocaleLowerCase();
    c.startsWith(s) ? o.push(a) : c.includes(s) && r.push(a);
  }
  return [...o, ...r];
}
var wu = Object.defineProperty, vn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && wu(t, e, s), s;
};
const Li = class Li extends Ct {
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
    return xu(this.options, this.value, this.typed);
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
    return n < 0 ? t : y`${t.slice(0, n)}<b>${t.slice(n, n + e.length)}</b>${t.slice(n + e.length)}`;
  }
  render() {
    const t = this.open ? this.shown : [];
    return y`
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
      ${this.open ? y`<div class="list" role="listbox" @pointerdown=${(e) => e.preventDefault()}>
            ${t.length ? t.map(
      (e, n) => y`<div class="opt ${n === this.active ? "active" : ""} ${e === this.value.trim() ? "cur" : ""}" role="option"
                    @click=${() => this.choose(e)}>${this.label(e)}</div>`
    ) : y`<div class="empty">${this.options.length ? l("No match – the text is used as typed") : l("No suggestions")}</div>`}
          </div>` : ""}`;
  }
};
Li.styles = Pt`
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
let oe = Li;
vn([
  B()
], oe.prototype, "value");
vn([
  B({ attribute: !1 })
], oe.prototype, "options");
vn([
  B()
], oe.prototype, "placeholder");
vn([
  B()
], oe.prototype, "inputClass");
vn([
  T()
], oe.prototype, "open");
vn([
  T()
], oe.prototype, "active");
St("yaac-combo", oe);
function es(i, t) {
  if (i.x0 === i.x1) return null;
  let e = i.y0 + (t - i.x0) * (i.y1 - i.y0) / (i.x1 - i.x0);
  return i.clamp && (e = Math.min(Math.max(e, Math.min(i.y0, i.y1)), Math.max(i.y0, i.y1))), e;
}
function ku(i, t) {
  let e = Math.min(i.x0, i.x1), n = Math.max(i.x0, i.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), n = Math.max(n, t));
  const s = n - e || Math.abs(e) || 1, o = e - s * 0.25, r = n + s * 0.25, a = [o, r, i.x0, i.x1].map((h) => es(i, h)).filter((h) => h !== null);
  let c = Math.min(...a, i.y0, i.y1), d = Math.max(...a, i.y0, i.y1);
  const u = d - c || Math.abs(c) || 1;
  return c -= u * 0.1, d += u * 0.1, { xmin: o, xmax: r, ymin: c, ymax: d };
}
function qo(i, t, e = 5) {
  const n = (t - i) / e;
  if (!(n > 0) || !Number.isFinite(n)) return [i];
  const s = 10 ** Math.floor(Math.log10(n)), o = [1, 2, 2.5, 5, 10].map((a) => a * s).find((a) => a >= n), r = [];
  for (let a = Math.ceil(i / o) * o; a <= t + o * 1e-9; a += o) r.push(Math.round(a / o) * o);
  return r;
}
var $u = Object.defineProperty, Ci = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && $u(t, e, s), s;
};
const Ft = 460, Yt = 230, Rt = 44, de = 12, Oe = 10, Ce = 26, Di = class Di extends Ct {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return y`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = ku(t, this.live), n = (p) => Rt + (p - e.xmin) / (e.xmax - e.xmin) * (Ft - Rt - de), s = (p) => Oe + (1 - (p - e.ymin) / (e.ymax - e.ymin)) * (Yt - Oe - Ce), r = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((p) => `${n(p)},${s(es(t, p))}`).join(" "), a = (p) => tn(p, "REAL"), c = (p, m, v) => {
      const f = v.length * 6.2 + 10, b = Math.min(Math.max(p + 8, Rt), Ft - de - f), g = Math.max(m - 22, Oe);
      return L`<g class="lbl"><rect x=${b} y=${g} width=${f} height="17" rx="5"></rect><text x=${b + 5} y=${g + 12.5}>${v}</text></g>`;
    }, d = this.hoverX, u = d === null ? null : es(t, d), h = this.live === void 0 ? null : es(t, this.live);
    return y`<svg viewBox="0 0 ${Ft} ${Yt}"
      @pointermove=${(p) => {
      const m = p.currentTarget.getBoundingClientRect(), v = (p.clientX - m.left) / m.width * Ft;
      this.hoverX = v < Rt || v > Ft - de ? null : e.xmin + (v - Rt) / (Ft - Rt - de) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${qo(e.xmin, e.xmax, 6).map((p) => L`<line class="grid" x1=${n(p)} x2=${n(p)} y1=${Oe} y2=${Yt - Ce}></line>
        <text class="tick" x=${n(p)} y=${Yt - Ce + 14} text-anchor="middle">${a(p)}</text>`)}
      ${qo(e.ymin, e.ymax, 5).map((p) => L`<line class="grid" x1=${Rt} x2=${Ft - de} y1=${s(p)} y2=${s(p)}></line>
        <text class="tick" x=${Rt - 5} y=${s(p) + 3.5} text-anchor="end">${a(p)}</text>`)}
      <line class="axis" x1=${Rt} x2=${Ft - de} y1=${Yt - Ce} y2=${Yt - Ce}></line>
      <line class="axis" x1=${Rt} x2=${Rt} y1=${Oe} y2=${Yt - Ce}></line>
      <text class="tick" x=${Ft - de} y=${Yt - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${Oe + 8}>OUT</text>
      <polyline class="curve" points=${r}></polyline>
      <circle class="pt" cx=${n(t.x0)} cy=${s(t.y0)} r="4"></circle>
      <circle class="pt" cx=${n(t.x1)} cy=${s(t.y1)} r="4"></circle>
      ${h !== null && this.live !== void 0 ? L`<circle class="live" cx=${n(this.live)} cy=${s(h)} r="5.5"><title>${l("current")}</title></circle>
            ${d === null ? c(n(this.live), s(h), `IN ${a(this.live)} → ${a(h)}`) : ""}` : ""}
      ${d !== null && u !== null ? L`<line class="cross" x1=${n(d)} x2=${n(d)} y1=${Oe} y2=${Yt - Ce}></line>
            <line class="cross" x1=${Rt} x2=${Ft - de} y1=${s(u)} y2=${s(u)}></line>
            <circle class="hit" cx=${n(d)} cy=${s(u)} r="3.5"></circle>
            ${c(n(d), s(u), `${a(d)} → ${a(u)}`)}` : ""}
    </svg>`;
  }
};
Di.styles = Pt`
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
let hn = Di;
Ci([
  B({ attribute: !1 })
], hn.prototype, "cfg");
Ci([
  B({ attribute: !1 })
], hn.prototype, "live");
Ci([
  T()
], hn.prototype, "hoverX");
St("yaac-scale-chart", hn);
function Su(i) {
  return i.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, n = ""] = t.split("=", 2), s = e.trim().split(/\s+/), o = s.pop() ?? "";
    return { days: s.join(" "), time: o, value: n.trim() };
  });
}
function Vs(i) {
  return i.filter((t) => t.time.trim()).map((t) => ({ ...t, key: Mu(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function Mu(i) {
  const [t, e = "0"] = i.split(":"), n = Number(t) * 60 + Number(e);
  return Number.isFinite(n) ? n : 9999;
}
function us(i) {
  return i === "BOOL" || i === "REAL" || i === "INT";
}
function Eu(i, t, e, n) {
  var f;
  const s = i.block(t), o = s && i.catalog.get(s.type);
  if (!s || !(o != null && o.code) || !e.params) return { patch: e, remove: [], add: [] };
  const r = gi(o, e.params), a = (b, g) => g in n[b] ? n[b][g] : g, c = [], d = [];
  for (const b of i.plan.wires) {
    if (b.to[0] !== t && b.from[0] !== t) continue;
    const g = b.to[0] === t ? a("in", b.to[1]) : b.to[1], x = b.from[0] === t ? a("out", b.from[1]) : b.from[1], k = b.from[0] === t ? x === null ? void 0 : r.outputs[x] : Xt(i, b.from[0], b.from[1], "out"), $ = b.to[0] === t ? g === null ? void 0 : r.inputs[g] : Xt(i, b.to[0], b.to[1], "in");
    g === null || x === null || !k || !$ || !xi(k, $) ? c.push(b) : (g !== b.to[1] || x !== b.from[1]) && (c.push(b), d.push({ ...structuredClone(b), from: [b.from[0], x], to: [b.to[0], g] }));
  }
  const u = { ...e }, h = (e.neg ?? s.neg ?? []).flatMap((b) => {
    const g = a("in", b);
    return g !== null && r.inputs[g] === "BOOL" ? [g] : [];
  });
  (h.length || (f = s.neg) != null && f.length) && (u.neg = h);
  const p = (b, g) => {
    if (!b) return;
    const x = {};
    for (const [k, $] of Object.entries(b)) {
      const w = a("out", k), z = w === null ? void 0 : r.outputs[w], R = z && g(z, $);
      w !== null && R && (x[w] = R);
    }
    return x;
  }, m = p(e.expose ?? s.expose, (b, g) => us(b) ? g : null);
  m && (u.expose = m);
  const v = p(e.hand ?? s.hand, (b, g) => us(b) ? g : g.on ? { ...g, ha: !1 } : null);
  return v && (u.hand = v), { patch: u, remove: c, add: d };
}
var Au = Object.defineProperty, ws = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Au(t, e, s), s;
};
const Ii = class Ii extends Ct {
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
    return this.failed ? y`<textarea spellcheck="false" .value=${this.value} @input=${(t) => this.emit(t.target.value)}
        @keydown=${(t) => {
      if (t.key !== "Tab") return;
      t.preventDefault();
      const e = t.target;
      e.setRangeText("    ", e.selectionStart, e.selectionEnd, "end"), this.emit(e.value);
    }}></textarea>` : y`<div class="host"></div>${this.loaded ? "" : y`<div class="loading">${l("Loading editor…")}</div>`}`;
  }
};
Ii.styles = Pt`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let He = Ii;
ws([
  B()
], He.prototype, "value");
ws([
  B({ attribute: !1 })
], He.prototype, "errors");
ws([
  T()
], He.prototype, "loaded");
ws([
  T()
], He.prototype, "failed");
St("yaac-code-editor", He);
var _u = Object.defineProperty, ct = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && _u(t, e, s), s;
};
const Xe = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, Fs = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, qs = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, ji = class ji extends Jt {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.liveInputs = {}, this.typeActions = !1, this.codePolicy = null, this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.hexDraft = null, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !this.multiline(t.composedPath()[0])) && (t.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = No(this.entry, this.block.params);
    const t = this.block.params, e = {};
    for (const o of this.fields) {
      const r = Object.prototype.hasOwnProperty.call(t, o.key), a = r ? t[o.key] : o.default;
      o.kind === "bool" ? e[o.key] = !!a : o.kind === "json" ? e[o.key] = r ? So(a) : "" : o.kind === "optional" ? e[o.key] = a == null ? "" : o.type === "BOOL" ? String(!!a) : pe(a) : o.kind === "number" ? e[o.key] = r ? pe(a) : "" : e[o.key] = String(a ?? "");
    }
    this.raw = e;
    const n = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(t, o.key));
    this.fields.some((o) => o.kind === "json") && Mc().then(() => {
      const o = { ...this.raw };
      for (const r of n) o[r.key] === JSON.stringify(t[r.key]) && (o[r.key] = So(t[r.key]));
      this.raw = o;
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1;
    const s = this.entry.code;
    if (s) {
      this.code = String(t.code ?? this.entry.params.code ?? ""), this.portsBefore = Cc("ports" in t ? t : this.entry.params, s.reserved), this.ports = this.portsBefore;
      const o = ra(s, t.limits);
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
    const t = gi(this.entry, { ports: Sn(this.ports) });
    return No(t, {}).filter((e) => e.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((t) => t.from !== void 0 && this.wired.has(t.from)).map((t) => t.name)) : this.wired;
  }
  rawConst(t, e) {
    return t.type === "BOOL" ? !!e : e == null ? "" : t.type === "DATA" ? JSON.stringify(e) : t.type === "TEXT" ? String(e) : pe(e);
  }
  parsed() {
    return this.currentFields().map((t) => ({ f: t, r: zo(t, this.rawOf(t)) }));
  }
  apply(t = !1) {
    var u, h;
    const e = this.parsed();
    if (e.some(({ r: p }) => !p.ok) || this.idProblem() || this.codeProblems()) return;
    const n = this.entry.code, s = n ? this.limitValues() : {};
    if (n && !t && Ic(n, this.block.params.limits, s)) {
      this.confirmLimits = !0;
      return;
    }
    const o = Re in this.block.params ? { [Re]: this.block.params[Re] } : {};
    n && (o.code = this.code, o.ports = Sn(this.ports), o.limits = Ze(n, s));
    const r = this.wiredNow();
    for (const { f: p, r: m } of e)
      p.input && r.has(p.key) ? p.key in this.block.params && (o[p.key] = this.block.params[p.key]) : m.ok && m.value !== void 0 && (o[p.key] = m.value);
    const a = {};
    for (const [p, m] of Object.entries(this.expose)) {
      const v = {};
      (u = m.name) != null && u.trim() && (v.name = m.name.trim()), (h = m.unit) != null && h.trim() && (v.unit = m.unit.trim()), a[p] = v;
    }
    const c = {};
    for (const [p, m] of Object.entries(this.hand)) (m.on || m.ha) && (c[p] = { on: m.on, value: m.value, ha: !!m.ha });
    const d = { id: this.blockId.trim(), params: o, comment: this.comment.trim(), expose: a, hand: c };
    this.entry.retain && (d.retain = this.retain), n && (d.portMap = Bc(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: d }));
  }
  idProblem() {
    const t = this.blockId.trim();
    return t === this.block.id || !this.idError ? null : this.idError(t);
  }
  renderId() {
    if (!this.idError) return y`${this.block.id}`;
    const t = this.idProblem();
    return y`<input type="text" class="id ${t ? "bad" : ""}" .value=${this.blockId} size=${Math.max(4, this.blockId.length)}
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
    const n = this.rawOf(t), s = t.input && this.wiredNow().has(t.key), o = (d) => this.set(t.key, d.target.value), r = (d) => this.set(t.key, d.detail.value);
    if (t.kind === "entity")
      return y`<yaac-entity-picker .value=${String(n)} .states=${this.states} .entityRole=${fu(this.entry, t.key)}
        @change=${(d) => this.set(t.key, d.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return y`<label class="check"><input type="checkbox" .checked=${!!n} ?disabled=${s}
        @change=${(d) => this.set(t.key, d.target.checked)} />${l(n ? "1 (on)" : "0 (off)")}</label>`;
    if (t.kind === "choice")
      return y`<select .value=${String(n)} @change=${o}>
        ${t.meta.options.map((d) => y`<option value=${d} ?selected=${d === String(n)}>${d}</option>`)}</select>`;
    if (t.kind === "optional" && t.type === "BOOL")
      return y`<select .value=${String(n)} @change=${o}>
        <option value="" ?selected=${n === ""}>${l("empty: hold last value")}</option>
        <option value="false" ?selected=${n === "false"}>${l("0 (off)")}</option>
        <option value="true" ?selected=${n === "true"}>${l("1 (on)")}</option></select>`;
    if (this.entry.category === "ref" && t.key === "name")
      return y`<yaac-combo placeholder=${l("e.g. setpoint_living")} .value=${String(n)} .options=${this.refNames} @change=${r}></yaac-combo>`;
    if (t.kind === "text" && ((c = t.meta.suggest) != null && c.length))
      return y`<yaac-combo .value=${String(n)} .options=${t.meta.suggest} @change=${r}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const d = Su(String(n)), u = (p, m, v) => this.set(t.key, Vs(d.map((f, b) => b === p ? { ...f, [m]: v } : f))), h = (p, m, v, f) => y`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${f}" placeholder=${v} .value=${d[p][m]} @change=${(b) => u(p, m, b.target.value)} />`;
      return y`<div class="program">
        ${d.map(
        (p, m) => y`<div class="prow">
            ${h(m, "days", l("daily"), "7em")} ${h(m, "time", "06:00", "4.5em")} = ${h(m, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(t.key, Vs(d.filter((v, f) => f !== m)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, Vs([...d, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${e ? y`<input type="text" class="bad" .value=${String(n)} @input=${o} />` : D}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const d = String(this.raw.entity_id ?? "");
      return y`<yaac-combo .value=${String(n)} placeholder=${l("empty = state")} .options=${gu(this.states, d)} @change=${r}></yaac-combo>`;
    }
    const a = t.kind === "optional" ? l("empty: hold last value") : t.kind === "number" || t.kind === "json" ? l("Default {value}", { value: pe(t.default) }) : "";
    return t.kind === "json" ? y`<textarea rows=${Math.min(10, Math.max(2, String(n).split(`
`).length + 1))} spellcheck="false" class=${e ? "bad" : ""} .value=${String(n)} placeholder=${s ? l("wired") : a}
        ?disabled=${s} @input=${o}></textarea>` : y`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(n)} placeholder=${s ? l("wired") : a} ?disabled=${s} @input=${o} />`;
  }
  renderField(t, e) {
    const n = t.meta.unit ? y` <span class="unit">[${t.meta.unit}]</span>` : D;
    return y`<div class="row">
      <label title=${t.key}>${At(this.entry, t.key)}${n}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? y`<div class="err">${e}</div>` : D}
        ${t.desc || t.type === "DATA" || t.type === "TEXT" ? y`<div class="help">${t.desc || (t.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${t.input && this.wiredNow().has(t.key) ? ` · ${l("wired")}` : ""}</div>` : D}
      </div>
    </div>`;
  }
  setExpose(t, e) {
    const n = { ...this.expose };
    e ? n[t] = e : delete n[t], this.expose = n;
  }
  /** Outputs published as HA sensors: checkbox, optional name and unit (unit only for numbers). */
  renderExpose() {
    const t = Object.entries(this.entry.outputs).filter(([, n]) => us(n));
    if (!t.length || this.entry.type.startsWith("OUT_")) return D;
    const e = (n, s, o) => {
      var r;
      return y`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((r = this.expose[n]) == null ? void 0 : r[s]) ?? ""} placeholder=${o}
      @input=${(a) => this.setExpose(n, { ...this.expose[n], [s]: a.target.value })} />`;
    };
    return y`<h3>${l("Expose as HA sensor")}</h3>
      ${t.map(([n, s]) => {
      const o = n in this.expose;
      return y`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(r) => this.setExpose(n, r.target.checked ? {} : null)} />${At(this.entry, n)}</label>
          <div>
            ${o ? y`${e(n, "name", l("Name (empty = plan, block, output)"))}
                  ${s === "BOOL" ? D : e(n, "unit", l("Unit, e.g. °C"))}
                  <div class="help">${s === "BOOL" ? "binary_sensor" : "sensor"}, ${l("entity ID follows the name")}</div>` : y`<div class="help">${s}</div>`}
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
    return this.entry.retain ? y`<h3>${l("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(t) => this.retain = t.target.checked} />${l("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? l("Continues where it stopped (time while HA is off does not count)") : l("Starts from scratch after a restart")}</div>` : D;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs).filter(([, e]) => us(e));
    return t.length ? y`<h3>${l("Manual mode")}</h3>
      ${t.map(([e, n]) => {
      const s = this.hand[e], o = n === "BOOL" ? y`<label class="check"><input type="checkbox" .checked=${!!(s != null && s.value)}
                @change=${(r) => this.setHand(e, { value: r.target.checked })} />${l("Manual value 1")}</label>` : y`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(s == null ? void 0 : s.value) === null || (s == null ? void 0 : s.value) === void 0 ? "" : String(s.value)} placeholder=${l("Manual value")}
                @input=${(r) => {
        const a = parseFloat(r.target.value);
        this.setHand(e, { value: Number.isFinite(a) ? a : 0 });
      }} />`;
      return y`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(s != null && s.on)}
            @change=${(r) => this.setHand(e, { on: r.target.checked })} />${At(this.entry, e)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(s != null && s.ha)}
              @change=${(r) => this.setHand(e, { ha: r.target.checked })} />${l("Controllable in HA")}</label>
            <div class="help">${s != null && s.on ? l("Output is at the manual value") : l("Automatic")}${s != null && s.ha ? ` · ${l("switch “… Manual” + {kind} “… Manual value”", { kind: n === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : D;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const n = this.liveInputs[e];
      if (this.wired.has(e) && typeof n == "number") return n;
      const s = this.fields.find((a) => a.key === e), o = s ? zo(s, this.raw[e]) : null, r = o != null && o.ok && typeof o.value == "number" ? o.value : Number((s == null ? void 0 : s.default) ?? 0);
      return Number.isFinite(r) ? r : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return y`<h3>${l("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">${l("Hover over the chart: IN → OUT.")} ${typeof t == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /**
   * COLOR/RGBWW: picker and hex code (R/G/B) and a slider plus number field per channel; all write the raw
   * channel constants. The big swatch shows the mixed colour (RGBWW: the approximated light).
   */
  renderMixer(t, e) {
    const n = this.wiredNow(), s = this.entry.input_defaults, o = Sd(this.raw, n, this.liveInputs, s, e), r = vs(o, e), a = $i(o, e), c = jn(o.slice(0, 3).map((f) => f ?? 0)), d = e.channels.every((f) => n.has(f)), u = wi.every((f) => n.has(f)), h = this.hexDraft ?? xa(o) ?? "", p = this.hexDraft !== null && !ki(this.hexDraft), m = (f, b = null) => {
      this.hexDraft = b, f && (this.raw = f);
    }, v = (f, b) => {
      const g = n.has(f), x = o[b], k = g ? void 0 : t.get(f);
      return y`<div class="mix-row">
        <label for="mix-${f}" title=${f}>${At(this.entry, f)}</label>
        <input id="mix-${f}" type="range" min="0" max=${Un(f, e)} step="1" class="ch-${f}" .value=${String(x ?? 0)} ?disabled=${g}
          aria-label=${At(this.entry, f)} @input=${($) => m(Si(this.raw, n, f, Number($.target.value), e))} />
        <input type="text" inputmode="numeric" class="num ${k ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${At(this.entry, f)} ?disabled=${g}
          .value=${g ? x === null ? "" : String(x) : String(this.raw[f] ?? "")}
          placeholder=${g ? "–" : pe(s[f])} title=${g ? l("wired") : l("Default {value}", { value: pe(s[f]) })}
          @input=${($) => m(Md(this.raw, n, f, $.target.value, e))} />
        <span class="help">${g ? x === null ? l("wired") : `${l("wired")} · ${l("live")}` : D}</span>
        ${k ? y`<div class="err">${k}</div>` : D}
      </div>`;
    };
    return y`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${r ? "" : "unknown"}" style=${r ? `background:${r};color:${wa(r)}` : ""}
            title=${e.type === In ? l("Approximation of the light (RGB, white channels and brightness)") : ""}>${a ?? "?"}</div>
          <input type="color" .value=${c} ?disabled=${u} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(f) => m(Lo(this.raw, n, f.target.value))} />
          <input type="text" class="hex ${p ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${h} ?disabled=${u}
            @input=${(f) => {
      const b = f.target.value;
      m(Lo(this.raw, n, b), b);
    }}
            @change=${() => {
      p || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${e.channels.map(v)}</div>
        <div class="help">${d ? l("All channels are wired: the color comes from the inputs.") : e.channels.some((f) => n.has(f)) ? l("Only the unwired channels are set here; wired channels follow their wire.") : e.type === In ? l("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? pu(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), n = new Map(e.map(({ f: d, r: u }) => [d.key, u.ok ? void 0 : u.error])), s = this.fields.filter((d) => !d.input), o = this.fields.filter((d) => d.input), r = this.idProblem(), a = this.wiredNow(), c = !!r || this.codeProblems() || e.some(({ f: d, r: u }) => !u.ok && !(d.input && a.has(d.key)));
    return y`
      <div class="card ${t.code ? "wide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(d) => d.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${t.desc ? y`<p class="desc">${t.desc}</p>` : D}
          ${r ? y`<p class="err">${r}</p>` : D}
          ${this.blockId.trim() !== this.block.id && !r && Object.keys(this.block.expose ?? {}).length ? y`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : D}
          ${this.warning() ? y`<p class="warn">${this.warning()}</p>` : D}
          ${t.code ? this.renderCode() : D}
          ${s.length ? y`<h3>${l("Parameters")}</h3>${s.map((d) => this.renderField(d, n.get(d.key)))}` : D}
          ${ve(t.type) ? this.renderMixer(n, ve(t.type)) : D}
          ${o.length && !ve(t.type) ? y`<h3>${l("Constants at inputs")}</h3>${o.map((d) => this.renderField(d, n.get(d.key)))}` : D}
          ${t.type === "SCALE" ? this.renderScale() : D}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${t.type === "NOTE" ? l("Text") : t.type === "FRAME" ? l("Title") : l("Comment")}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2}
            placeholder=${t.type === "NOTE" ? l("Text of the note") : t.type === "FRAME" ? l("e.g. Outdoor temperature") : l("Shown below the block")} .value=${this.comment}
            @input=${(d) => this.comment = d.target.value}></textarea>
        </div>
        <footer>
          ${this.typeActions && t.type === "FRAME" ? y`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : D}
          ${this.typeActions && _t(t.type) ? y`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : D}
          <button @click=${() => this.close()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${c} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
        ${this.confirmLimits ? this.renderLimitConfirm() : D}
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
    return Ao(t, e).size || Ds(this.ports, t.reserved).size || this.ports.in.length > e.ports || this.ports.out.length > e.ports ? !0 : _o(this.code) > e.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(t) {
    this.ports = t, this.code = ca(this.code, Sn(t));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(t, e) {
    const n = Pc(this.ports, t, e);
    n !== this.ports && (this.ports = n, this.code = Fc(this.code, Sn(n), t, n[t][n[t].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(t, e) {
    var o;
    const n = this.nameBefore;
    this.nameBefore = null;
    const s = (o = this.ports[t][e]) == null ? void 0 : o.name;
    !n || !s || n === s || Ds(this.ports, this.entry.code.reserved).has(`${t}:${e}`) || (this.code = Uc(this.code, n, s));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(t, e, n) {
    const s = this.ports[t][e];
    if (t === "in" && s.name in this.raw && (n.name !== void 0 && n.name !== s.name || n.type && n.type !== s.type)) {
      const o = { ...this.raw };
      (!n.type || n.type === s.type) && (o[n.name] = o[s.name]), delete o[s.name], this.raw = o;
    }
    this.setPorts(zc(this.ports, t, e, n));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(t) {
    return this.raw[t.key] ?? (t.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const t = { code: this.code, ports: Sn(this.ports), limits: Ze(this.entry.code, this.limitValues()) };
        this.checkErrors = (await this.codeCheck(t)).errors;
      } catch (t) {
        this.checkErrors = [String(t.message ?? t)];
      } finally {
        this.checking = !1;
      }
    }
  }
  renderPortRow(t, e, n, s) {
    var u;
    const o = this.entry.code, r = this.ports[t], a = (h) => this.changePort(t, n, h), c = t === "in" && e.invalid === "default", d = (h) => {
      const p = Lc(e.type, h);
      a({ default: p.ok ? p.value : h });
    };
    return y`<div class="prow port-row">
      <input type="text" class="pname ${s === "name" || s === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${e.name} @input=${(h) => a({ name: h.target.value.trim() })}
        @focus=${() => this.nameBefore = e.name} @change=${() => this.finishRename(t, n)} />
      <select aria-label=${l("Type")} .value=${e.type} @change=${(h) => a({ type: h.target.value })}>
        ${o.types.map((h) => y`<option value=${h} ?selected=${h === e.type}>${h}</option>`)}
      </select>
      ${t === "in" ? y`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${e.invalid ?? "skip"}
            @change=${(h) => a({ invalid: h.target.value })}>
            ${o.invalid.map((h) => {
      var p;
      return y`<option value=${h} ?selected=${h === (e.invalid ?? "skip")}>${((p = Fs[h]) == null ? void 0 : p.call(Fs)) ?? h}</option>`;
    })}
          </select>` : D}
      ${c ? y`<input type="text" class="pdef ${s === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${Dc(e.type, e.default)}
            @change=${(h) => d(h.target.value)} />` : D}
      <button type="button" title=${l("Move up")} ?disabled=${n === 0} @click=${() => this.setPorts(Eo(this.ports, t, n, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${n === r.length - 1} @click=${() => this.setPorts(Eo(this.ports, t, n, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts(Nc(this.ports, t, n))}>✕</button>
      ${s ? y`<div class="err">${((u = qs[s]) == null ? void 0 : u.call(qs)) ?? s}</div>` : D}
    </div>`;
  }
  renderPorts(t) {
    const e = this.entry.code, n = this.limitValues().ports || e.limits.ports, s = Ds(this.ports, e.reserved), o = this.ports[t];
    return y`<h3>${l(t === "in" ? "Inputs" : "Outputs")}</h3>
      ${o.map((r, a) => this.renderPortRow(t, r, a, s.get(`${t}:${a}`)))}
      ${o.length > n ? y`<div class="err">${l("At most {n}", { n })}</div>` : D}
      <button type="button" class="port-add" ?disabled=${o.length >= n} @click=${() => this.addPortTo(t, n)}>
        + ${l(t === "in" ? "Input" : "Output")}</button>`;
  }
  renderLimits() {
    const t = this.entry.code, e = this.limitValues(), n = Ao(t, e), s = Object.keys(Ze(t, e)).length;
    return y`<details class="limits" ?open=${s > 0 || n.size > 0}>
      <summary>${l("Limits")}${s ? ` (${l("{n} changed", { n: s })})` : ""}</summary>
      ${Object.keys(t.limits).map((o) => {
      var a;
      const r = n.get(o);
      return y`<div class="row">
          <label>${((a = Xe[o]) == null ? void 0 : a.call(Xe)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${r ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${r ? y`<div class="err">${r === "below" ? l("Must not be below the time per run") : l("{min} to {max}", { min: t.min[o], max: t.max[o] })}</div>` : D}
            <div class="help">${l("Default {value}", { value: t.limits[o] })} · ${l("max. {n}", { n: t.max[o] })}</div>
          </div>
        </div>`;
    })}
      <button type="button" @click=${() => this.limits = Object.fromEntries(Object.entries(t.limits).map(([o, r]) => [o, String(r)]))}>${l("Reset to defaults")}</button>
    </details>`;
  }
  renderCode() {
    const t = this.entry.code, e = this.codePolicy, n = this.limitValues(), s = _o(this.code), o = jc(this.checkErrors ?? []), r = () => this.renderRoot.querySelector("yaac-code-editor");
    return y`
      ${e && !e.code ? y`<p class="warn">${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : D}
      ${e != null && e.imports ? y`<p class="warn">${l("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : D}
      <h3>${l("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((a) => a.line > 0)}
        @change=${(a) => {
      this.code = a.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${s > (n.chars || t.limits.chars) ? "err" : "help"}>${l("{n} of {max} characters", { n: s, max: n.chars || t.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? y`<span class="ok">${l("No problems found")}</span>` : D}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? l("Checking…") : l("Check")}</button>
      </div>
      ${o.length ? y`<ul class="code-errors">${o.map(
      (a) => y`<li class="err">${a.line ? y`<a href="#" @click=${(c) => {
        var d;
        c.preventDefault(), (d = r()) == null || d.goto(a.line);
      }}>${l("line {n}", { n: a.line })}</a>: ${Et(a.text)}` : Et(a.text)}</li>`
    )}</ul>` : D}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const t = this.entry.code, e = Ze(t, this.limitValues()), n = Object.entries(e).map(([s, o]) => {
      var r;
      return `${((r = Xe[s]) == null ? void 0 : r.call(Xe)) ?? s}: ${o} (${l("default")} ${t.limits[s]})`;
    });
    return y`<div class="confirm" role="alertdialog" aria-label=${l("Change the limits?")}>
      <div class="confirm-card">
        <h3>${l("Change the limits?")}</h3>
        <ul>${n.map((s) => y`<li>${s}</li>`)}</ul>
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
ji.styles = Ve;
let ot = ji;
ct([
  B({ attribute: !1 })
], ot.prototype, "block");
ct([
  B({ attribute: !1 })
], ot.prototype, "entry");
ct([
  B({ attribute: !1 })
], ot.prototype, "wired");
ct([
  B({ attribute: !1 })
], ot.prototype, "refNames");
ct([
  B({ attribute: !1 })
], ot.prototype, "states");
ct([
  B({ attribute: !1 })
], ot.prototype, "idError");
ct([
  B({ attribute: !1 })
], ot.prototype, "liveInputs");
ct([
  B({ type: Boolean })
], ot.prototype, "typeActions");
ct([
  B({ attribute: !1 })
], ot.prototype, "codePolicy");
ct([
  B({ attribute: !1 })
], ot.prototype, "codeCheck");
ct([
  T()
], ot.prototype, "code");
ct([
  T()
], ot.prototype, "ports");
ct([
  T()
], ot.prototype, "limits");
ct([
  T()
], ot.prototype, "checkErrors");
ct([
  T()
], ot.prototype, "checking");
ct([
  T()
], ot.prototype, "confirmLimits");
ct([
  T()
], ot.prototype, "raw");
ct([
  T()
], ot.prototype, "comment");
ct([
  T()
], ot.prototype, "blockId");
ct([
  T()
], ot.prototype, "expose");
ct([
  T()
], ot.prototype, "hand");
ct([
  T()
], ot.prototype, "retain");
ct([
  T()
], ot.prototype, "hexDraft");
St("yaac-block-dialog", ot);
var Ou = Object.defineProperty, Me = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Ou(t, e, s), s;
};
const Hi = class Hi extends Jt {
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
    return { name: this.name.trim(), mode: this.mode, cycle_ms: We(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(Bo(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = Bo(this.values), e = (n) => (s) => n(s.target.value);
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((n) => this.name = n)} />
            ${t.name ? y`<div class="err">${t.name}</div>` : D}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(te)} .value=${this.group} .options=${this.groups}
              @change=${(n) => this.group = n.detail.value}></yaac-combo></div></div>
          <div class="row"><label>${l("Mode")}</label><div>
            <select .value=${this.mode} @change=${e((n) => this.mode = n)}>
              <option value="event" ?selected=${this.mode === "event"}>${l("Event")}</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>${l("Cycle")}</option>
            </select>
            <div class="help">${this.mode === "event" ? l("Evaluates only when an input changes or a timer block wakes up.") : l("Evaluates the whole plan at a fixed interval.")}</div></div></div>
          ${this.mode === "cycle" ? y`<div class="row"><label>${l("Cycle time")} <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((n) => this.cycle = n)} />
                ${t.cycle_ms ? y`<div class="err">${t.cycle_ms}</div>` : D}</div></div>` : D}
          <div class="row"><label>${l("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(n) => this.enabled = n.target.checked} />${l("Plan runs in Home Assistant")}</label>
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
Hi.styles = Ve;
let Ht = Hi;
Me([
  B({ attribute: !1 })
], Ht.prototype, "plan");
Me([
  B({ type: Boolean })
], Ht.prototype, "saved");
Me([
  T()
], Ht.prototype, "name");
Me([
  T()
], Ht.prototype, "mode");
Me([
  T()
], Ht.prototype, "cycle");
Me([
  T()
], Ht.prototype, "enabled");
Me([
  T()
], Ht.prototype, "group");
Me([
  B({ attribute: !1 })
], Ht.prototype, "groups");
St("yaac-plan-dialog", Ht);
var Cu = Object.defineProperty, Wn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Cu(t, e, s), s;
};
const Ui = class Ui extends Jt {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(En)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((n) => this.picked.has(En(n))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const n = new Set(this.picked);
    e ? n.add(En(t)) : n.delete(En(t)), this.picked = n;
  }
  where(t) {
    const e = t.sheet_name || t.sheet;
    return t.plan_id === this.planId ? `${e} · ${t.block_id}` : `${t.plan_name} / ${e} · ${t.block_id}`;
  }
  render() {
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Rename reference")} @pointerdown=${(t) => t.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Rename reference")}</h2>
          <div class="sub">${this.from} → ${this.to}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="help">${l("These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):")}</div>
          ${this.links.map(
      (t) => y`<label class="check"><input type="checkbox" .checked=${this.picked.has(En(t))}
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
Ui.styles = Ve;
let $e = Ui;
Wn([
  B()
], $e.prototype, "from");
Wn([
  B()
], $e.prototype, "to");
Wn([
  B()
], $e.prototype, "planId");
Wn([
  B({ attribute: !1 })
], $e.prototype, "links");
Wn([
  T()
], $e.prototype, "picked");
const En = (i) => `${i.plan_id}/${i.block_id}`;
St("yaac-ref-rename-dialog", $e);
var Tu = Object.defineProperty, ks = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Tu(t, e, s), s;
};
const qn = 140, Kn = 30, Wi = class Wi extends Jt {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = bh(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  setRow(t, e) {
    this.rows = { ...this.rows, [t]: e };
  }
  setField(t, e, n) {
    const s = this.rows[t];
    this.setRow(t, { ...s, raw: { ...s.raw, [e]: n } });
  }
  apply() {
    const t = Wo(this.inputs, this.rows);
    Object.keys(t.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: t.signals }));
  }
  renderInput(t) {
    const e = this.rows[t.id] ?? { kind: "", raw: {} }, n = e.kind ? Na(e.kind, t.type, e.raw) : null, s = (n == null ? void 0 : n.errors) ?? {}, o = n && !Object.keys(s).length ? hh(n.spec, t.type, Hs(n.spec)) : null;
    return y`<div class="sig">
      <div class="head">
        <div class="name">${t.id} <span class="src">${t.source ? `(${t.source})` : ""} · ${t.type}</span></div>
        ${o ? y`<svg width=${qn} height=${Kn} viewBox="0 0 ${qn} ${Kn}" role="img"
              aria-label=${l("Preview over {span}", { span: Be(Hs(n.spec)) })}>
              <title>${l("Preview over {span}", { span: Be(Hs(n.spec)) })}</title>
              ${L`<rect width=${qn} height=${Kn} rx="4"></rect><path d=${uh(o, qn, Kn)}></path>`}</svg>` : D}
        <select aria-label=${l("Signal of {id}", { id: t.id })}
          @change=${(r) => this.setRow(t.id, xh(e, r.target.value, t.type))}>
          <option value="" ?selected=${!e.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${xs(t.type).map((r) => y`<option value=${r} ?selected=${e.kind === r}>${Pa(r)}</option>`)}
        </select>
      </div>
      ${e.kind ? y`<div class="fields">
            ${Object.entries(e.raw).map(([r, a]) => {
      const c = rh(r), d = c === "s" && typeof a == "string" ? Number(a.replace(",", ".")) : NaN;
      return y`<label class="field">
                <span>${ah(r)}${c ? y` <span class="hint">[${c}]</span>` : D}</span>
                ${typeof a == "boolean" ? y`<span class="check"><input type="checkbox" .checked=${a}
                      @change=${(u) => this.setField(t.id, r, u.target.checked)} />${l(a ? "on" : "off")}</span>` : y`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${s[r] ? "bad" : ""} .value=${a}
                      @input=${(u) => this.setField(t.id, r, u.target.value)} />`}
                ${s[r] ? y`<span class="err">${s[r]}</span>` : y`<span class="hint">${Number.isFinite(d) && d >= 60 ? Be(d) : ""}</span>`}
              </label>`;
    })}
          </div>` : D}
    </div>`;
  }
  render() {
    const t = Object.keys(Wo(this.inputs, this.rows).errors).length > 0;
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Test signals")} @pointerdown=${(e) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Test signals")}</h2>
          <div class="sub">${l("Inputs follow a synthetic signal instead of their history")}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <p class="desc">${this.mode === "sim" ? l("In the simulation an input with a signal follows it over the simulated time, counted from the start of the simulation. Saved with the plan; the running plan ignores it.") : l("In the backtest an input with a signal uses it instead of its history, counted from the start of the range. Saved with the plan; the running plan ignores it.")}</p>
          ${this.inputs.length ? this.inputs.map((e) => this.renderInput(e)) : y`<p class="desc">${l("The plan has no number or on/off inputs.")}</p>`}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${t} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
      </div>`;
  }
};
Wi.styles = [
  Ve,
  Pt`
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
let Ue = Wi;
ks([
  B({ attribute: !1 })
], Ue.prototype, "inputs");
ks([
  B({ attribute: !1 })
], Ue.prototype, "signals");
ks([
  B()
], Ue.prototype, "mode");
ks([
  T()
], Ue.prototype, "rows");
St("yaac-signal-dialog", Ue);
const Ko = 50;
function en(i) {
  var e;
  const t = (e = i.sim) == null ? void 0 : e.scenarios;
  return Array.isArray(t) ? t.filter((n) => n && typeof n.name == "string") : [];
}
function Pu(i, t, e) {
  const n = { name: t, overrides: structuredClone(e) }, s = i.findIndex((o) => o.name === t);
  return s < 0 ? [...i, n] : i.map((o, r) => r === s ? n : o);
}
function Nu(i, t) {
  return i.filter((e) => e.name !== t);
}
function zu(i) {
  const t = new Set(i.map((n) => n.name));
  let e = i.length + 1;
  for (; t.has(l("Scenario {n}", { n: e })); ) e++;
  return l("Scenario {n}", { n: e });
}
function Go(i, t) {
  return t.trim() ? !i.some((e) => e.name === t) && i.length >= Ko ? l("At most {n} scenarios per plan", { n: Ko }) : "" : l("Enter a name");
}
function La(i) {
  const t = i.overrides.length;
  if (!t) return l("No changes");
  const e = Math.max(...i.overrides.map((n) => Number(n.dt) || 0));
  return l("{n} changes within +{time}", { n: t, time: Be(e) });
}
function Ru(i) {
  return i.overrides.map((t) => `+${Be(t.dt)}  ${Xo[t.kind] ? l(Xo[t.kind]) : t.kind} ${t.key}${t.kind === "release" ? "" : ` = ${JSON.stringify(t.value)}`}`);
}
const Xo = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal"
};
function Ks(i, t) {
  return t && en(i).some((e) => e.name === t) ? t : "";
}
class Bu {
  constructor(t) {
    this.scenarios = t, this.label = l("Scenarios");
  }
  do(t) {
    this.before = t.plan.sim === void 0 ? void 0 : structuredClone(t.plan.sim);
    const e = { ...t.plan.sim ?? {} };
    delete e.scenarios;
    const n = this.scenarios.length ? { ...e, scenarios: structuredClone(this.scenarios) } : e;
    Object.keys(n).length ? t.plan.sim = n : delete t.plan.sim;
  }
  undo(t) {
    this.before === void 0 ? delete t.plan.sim : t.plan.sim = structuredClone(this.before);
  }
}
var Lu = Object.defineProperty, Ti = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Lu(t, e, s), s;
};
const Vi = class Vi extends Jt {
  constructor() {
    super(...arguments), this.scenarios = [], this.canSave = !1, this.name = "", this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = zu(this.scenarios), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  save() {
    const t = this.name.trim();
    !this.canSave || Go(this.scenarios, t) || this.dispatchEvent(new CustomEvent("save", { detail: { name: t } }));
  }
  render() {
    const t = this.name.trim(), e = Go(this.scenarios, t), n = this.scenarios.some((s) => s.name === t);
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Scenarios")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Scenarios")}</h2>
          <div class="sub">${l("Hand changes a simulation or backtest applies at their time after the start")}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <h3>${l("Save the simulation as a scenario")}</h3>
          ${this.canSave ? y`<div class="save">
                  <input type="text" .value=${this.name} aria-label=${l("Name")} class=${e ? "bad" : ""}
                    @input=${(s) => this.name = s.target.value}
                    @keydown=${(s) => {
      s.key === "Enter" && (s.preventDefault(), this.save());
    }} />
                  <button class="primary" ?disabled=${!!e} @click=${() => this.save()}>${l(n ? "Replace" : "Save")}</button>
                </div>
                ${e ? y`<div class="err">${e}</div>` : ""}
                <div class="help">${l("Takes the hand changes of the running simulation (inputs, forces, parameters, signals) with their time since the start. Save the plan to keep the scenario.")}</div>` : y`<div class="help">${l("Start a simulation and change inputs, forces or parameters by hand to record a scenario.")}</div>`}
          <h3>${l("Scenarios of the plan")}</h3>
          ${this.scenarios.length ? this.scenarios.map(
      (s) => y`<div class="item" title=${Ru(s).join(`
`)}>
                  <div class="what"><b>${s.name}</b><span>${La(s)}</span></div>
                  <button title=${l("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: s.name } }))}>${l("Delete")}</button>
                </div>`
    ) : y`<div class="help">${l("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
Vi.styles = [
  Ve,
  Pt`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `
];
let un = Vi;
Ti([
  B({ attribute: !1 })
], un.prototype, "scenarios");
Ti([
  B({ type: Boolean })
], un.prototype, "canSave");
Ti([
  T()
], un.prototype, "name");
St("yaac-scenario-dialog", un);
function Kt(i) {
  return Array.isArray(i) ? `[${i.map(Kt).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((t) => i[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Kt(i[t])}`).join(",")}}` : JSON.stringify(i);
}
const Jo = /* @__PURE__ */ new Set(["x", "y", "sheet"]), Du = ["name", "group", "mode", "cycle_ms", "sheets"];
function Zo(i, t) {
  return Object.fromEntries(Object.entries(i).filter(([e]) => !t.has(e)));
}
const Yo = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}${i.delay ? "~" : ""}`;
function Iu(i, t) {
  const e = new Map(i.blocks.map((b) => [b.id, b])), n = new Map(t.blocks.map((b) => [b.id, b])), s = [...n.keys()].filter((b) => !e.has(b)), o = [...e.keys()].filter((b) => !n.has(b)), r = [], a = [];
  for (const [b, g] of e) {
    const x = n.get(b);
    x && (Kt(Zo(g, Jo)) !== Kt(Zo(x, Jo)) ? r.push(b) : Kt(g) !== Kt(x) && a.push(b));
  }
  const c = new Map(i.wires.map((b) => [Yo(b), b])), d = new Map(t.wires.map((b) => [Yo(b), b])), u = [...d.keys()].filter((b) => !c.has(b)).length, h = [...c.keys()].filter((b) => !d.has(b)).length, p = [...c].filter(([b, g]) => d.has(b) && Kt(g) !== Kt(d.get(b))).length, m = Du.filter((b) => Kt(i[b] ?? (b === "group" ? "" : null)) !== Kt(t[b] ?? (b === "group" ? "" : null))), v = s.length + o.length + r.length + u + h + m.length, f = a.length + p;
  return {
    blocksAdded: s,
    blocksRemoved: o,
    blocksChanged: r,
    blocksMoved: a,
    wiresAdded: u,
    wiresRemoved: h,
    wiresRerouted: p,
    settings: m,
    layoutOnly: !v && f > 0,
    same: !v && !f
  };
}
function ju(i) {
  if (i.same) return l("No differences");
  if (i.layoutOnly) return l("Only the layout differs");
  const t = [], e = [
    i.blocksAdded.length ? `+${i.blocksAdded.length}` : "",
    i.blocksRemoved.length ? `−${i.blocksRemoved.length}` : "",
    i.blocksChanged.length ? l("{n} changed", { n: i.blocksChanged.length }) : ""
  ].filter(Boolean);
  e.length && t.push(`${l("Blocks")}: ${e.join(" ")}`);
  const n = [i.wiresAdded ? `+${i.wiresAdded}` : "", i.wiresRemoved ? `−${i.wiresRemoved}` : ""].filter(Boolean);
  return n.length && t.push(`${l("Wires")}: ${n.join(" ")}`), i.settings.length && t.push(l("Plan settings")), (i.blocksMoved.length || i.wiresRerouted) && t.push(l("layout")), t.join(" · ");
}
function Hu(i) {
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
function Uu(i) {
  return i < 1e3 ? `${i} B` : i < 1e6 ? `${(i / 1e3).toFixed(i < 1e4 ? 1 : 0)} kB` : `${(i / 1e6).toFixed(1)} MB`;
}
var Wu = Object.defineProperty, bn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Wu(t, e, s), s;
};
function ps(i) {
  return i ? new Date(i * 1e3).toLocaleString(ll(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const Fi = class Fi extends Jt {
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
    const e = Hu(t.kind);
    return y`${e || "—"}${t.restored_from !== void 0 ? y` <span class="tag">${l("from revision {rev}", { rev: t.restored_from })}</span>` : D}
      ${t.note ? y`<div class="note">${t.note}</div>` : D}`;
  }
  row(t) {
    return y`<tr class=${this.viewing === t.rev ? "on" : ""}>
      <td class="num">${t.rev}</td>
      <td>${ps(t.ts)}</td>
      <td>${t.user ?? "—"}</td>
      <td class="what">${this.what(t)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: t.summary.blocks, w: t.summary.wires, s: t.summary.sheets })}>
        ${t.summary.blocks} / ${t.summary.wires}</td>
      <td class="num">${Uu(t.size)}</td>
      <td class="act">
        <button @click=${() => this.emit("show", t.rev)}>${l("Show")}</button>
        <button @click=${() => this.emit("restore", t.rev)}>${l("Restore")}</button>
      </td>
    </tr>`;
  }
  render() {
    const t = this.data, e = t == null ? void 0 : t.current;
    return y`
      <div class="card wide" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Versions")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Versions")}</h2><div class="sub">${this.planName || this.planId}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${this.error ? y`<div class="err">${this.error}</div>` : t ? y`<table>
                  <thead><tr><th>${l("Rev.")}</th><th>${l("Time")}</th><th>${l("User")}</th><th>${l("Type of change")}</th>
                    <th title=${l("Blocks / wires")}>${l("Blocks / wires")}</th><th>${l("Size")}</th><th></th></tr></thead>
                  <tbody>
                    ${e ? y`<tr class="cur"><td class="num">${e.rev}</td><td>${ps(e.ts)}</td><td>${e.user ?? "—"}</td>
                          <td class="what">${this.what(e)}</td><td></td><td></td><td class="act"><span class="tag">${l("current")}</span></td></tr>` : D}
                    ${t.revisions.map((n) => this.row(n))}
                  </tbody>
                </table>
                ${t.revisions.length ? D : y`<p class="desc">${l("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${l("Restoring saves the old version as a new revision, so it can be undone.")}</p>` : y`<p class="desc">${l("Loading…")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
Fi.styles = [
  Ve,
  Pt`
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
let re = Fi;
bn([
  B({ attribute: !1 })
], re.prototype, "api");
bn([
  B()
], re.prototype, "planId");
bn([
  B()
], re.prototype, "planName");
bn([
  B({ type: Number })
], re.prototype, "viewing");
bn([
  T()
], re.prototype, "data");
bn([
  T()
], re.prototype, "error");
St("yaac-history-dialog", re);
function $s(i, t) {
  const e = i.filter((s) => s.type === it).map((s) => ({ id: s.id, r: ne(s, K(t, s)) })).sort((s, o) => s.r.w * s.r.h - o.r.w * o.r.h), n = /* @__PURE__ */ new Map();
  for (const s of i) {
    const o = ne(s, K(t, s)), r = e.find((a) => a.id !== s.id && yi(a.r, o));
    r && n.set(s.id, r.id);
  }
  return n;
}
function cn(i, t, e) {
  const n = [...e].map((o) => i.find((r) => r.id === o && r.type === it)).filter((o) => !!o).map((o) => ({ id: o.id, r: ne(o, K(t, o)) })), s = /* @__PURE__ */ new Set();
  for (const o of i) {
    const r = ne(o, K(t, o));
    n.some((a) => a.id !== o.id && yi(a.r, r)) && s.add(o.id);
  }
  return s;
}
const _n = (i) => i.type === it && i.params.collapsed === !0;
function Da(i, t, e, n) {
  return {
    type: `${it}:${i.id}`,
    category: "area",
    symbol: "",
    color: Vu,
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
const Vu = "#78909c", Qo = (i) => (i.comment ?? "").split(/\r?\n/)[0].trim();
function tr(i, t, e, n) {
  return t.filter((s) => n.test(s.type) && e.get(s.id) === i.id).sort((s, o) => s.y - o.y || s.x - o.x);
}
const nn = (i, t, e) => `${i}|${t}|${e}`;
function Fu(i, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, n = i.filter(_n);
  if (!n.length) return e;
  e.hidden = cn(i, t, n.map((o) => o.id));
  const s = $s(i, t);
  for (const o of n) {
    if (e.hidden.has(o.id)) continue;
    const r = tr(o, i, s, we), a = tr(o, i, s, ke), c = (x) => String(x.params.name ?? "") || x.id, d = (x) => Math.max(0, ...x.map((k) => c(k).length)), u = Bn(o.params), h = Math.max(u.w, Qs + 40, st((d(r) + d(a)) * 7 + 40, O), st(Qo(o).length * 7 + 50, O)), p = Tt + Math.max(r.length, a.length, 1) * kt, m = (x) => Tt + x * kt + kt / 2, v = [
      ...r.map((x, k) => ({ name: x.id, dir: "in", x: 0, y: m(k) })),
      ...a.map((x, k) => ({ name: x.id, dir: "out", x: h, y: m(k) }))
    ], f = Object.fromEntries([...r, ...a].map((x) => [x.id, c(x)])), b = (x) => {
      var k;
      return ((k = K(t, x)) == null ? void 0 : k.inputs.IN) ?? "REAL";
    }, g = Da(
      o,
      r.map((x) => ({ name: x.id, type: b(x) })),
      a.map((x) => ({ name: x.id, type: b(x) })),
      { w: h, h: p, ports: v, labels: f, collapsed: !0, area: u }
    );
    g.symbol = Qo(o), e.stand.set(o.id, { block: { id: o.id, type: g.type, x: o.x, y: o.y, params: {} }, entry: g });
    for (const x of r)
      e.shown.set(nn(x.id, "IN", "in"), { id: o.id, port: x.id }), e.real.set(nn(o.id, x.id, "in"), { id: x.id, port: "IN" });
    for (const x of a)
      e.shown.set(nn(x.id, "OUT", "out"), { id: o.id, port: x.id }), e.real.set(nn(o.id, x.id, "out"), { id: x.id, port: "OUT" });
  }
  return e;
}
function qu(i, t, e, n) {
  const s = (c, d) => e.filter((u) => c.test(u.type)).flatMap((u) => {
    const h = pt(u, K(n, u)).find((p) => p.dir === d);
    return h ? [{ name: u.id, dir: d, x: d === "in" ? 0 : t.width, y: h.y - i.y, type: K(n, u).inputs.IN }] : [];
  }).sort((u, h) => u.y - h.y), o = s(we, "in"), r = s(ke, "out"), a = Da(i, o, r, {
    w: t.width,
    h: t.height,
    ports: [...o, ...r].map(({ name: c, dir: d, x: u, y: h }) => ({ name: c, dir: d, x: u, y: h }))
  });
  return { block: { id: i.id, type: a.type, x: i.x, y: i.y, params: {} }, entry: a };
}
const Ku = /^(IN_|OUT_|REF_|NET_)|^FORECAST$/, Ia = /^[A-Za-z0-9_]+$/, er = 2 * O, ja = (i) => we.test(i.type) || ke.test(i.type), ci = (i, t) => i.y - t.y || i.x - t.x;
function nr(i, t) {
  const e = i.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", n = new Set(t);
  if (!n.has(e)) return e;
  let s = 2;
  for (; n.has(`${e}_${s}`); ) s++;
  return `${e}_${s}`;
}
function Ha(i, t, e, n) {
  const s = [];
  for (const o of i)
    Ku.test(o.type) ? s.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !n.has(o.id) && Object.keys(o.expose ?? {}).length ? s.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !n.has(o.id) && Object.keys(o.hand ?? {}).length && s.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && s.push(l("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const r = o.map((c) => String(c.params.name ?? "").trim());
    r.some((c) => !c) && s.push(l("Every area connection needs a name"));
    const a = [...new Set(r.filter((c, d) => c && r.indexOf(c) !== d))];
    a.length && s.push(l("Connection names used twice: {names}", { names: a.join(", ") }));
  }
  return s;
}
function sr(i, t, e) {
  const n = structuredClone(i);
  return delete n.sheet, delete n.expose, delete n.hand, n.x += t, n.y += e, n;
}
function Gu(i, t, e) {
  const n = structuredClone(i);
  return n.x != null && (n.x += t), n.xa != null && (n.xa += t), n.xb != null && (n.xb += t), n.y != null && (n.y += e), n;
}
function ir(i, t, e) {
  var x;
  const n = i.block(t);
  if ((n == null ? void 0 : n.type) !== it) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const s = i.plan.blocks, o = cn(s, i.catalog, [t]), r = $s(s, i.catalog), a = s.filter((k) => r.get(k.id) === t && ja(k)), c = a.filter((k) => we.test(k.type)).sort(ci), d = a.filter((k) => ke.test(k.type)).sort(ci), u = new Set(a.map((k) => k.id)), h = s.filter((k) => o.has(k.id)), p = Ha(h, c, d, u), m = new Set(c.map((k) => k.id)), v = new Set(d.map((k) => k.id));
  for (const k of i.plan.wires) {
    const $ = o.has(k.from[0]), w = o.has(k.to[0]);
    $ !== w && (w && !(m.has(k.to[0]) && k.to[1] === "IN") && p.push(l("Wire {from} → {to} enters the area outside its connections", { from: k.from.join("."), to: k.to.join(".") })), $ && !(v.has(k.from[0]) && k.from[1] === "OUT") && p.push(l("Wire {from} → {to} leaves the area outside its connections", { from: k.from.join("."), to: k.to.join(".") })));
  }
  e.name.trim() || p.push(l("Name missing")), Ia.test(e.id) || p.push(l("Id: only letters, digits and _"));
  const f = er - Math.round(n.x / O) * O, b = er - Math.round(n.y / O) * O;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((x = e.desc) == null ? void 0 : x.trim()) ?? "",
    rev: 0,
    inputs: c.map((k) => k.id),
    outputs: d.map((k) => k.id),
    blocks: [sr(n, f, b), ...h.map((k) => sr(k, f, b))],
    wires: i.plan.wires.filter((k) => o.has(k.from[0]) && o.has(k.to[0])).map((k) => Gu(k, f, b))
  }, problems: p };
}
function Xu(i, t, e) {
  var m, v, f, b;
  const n = i.block(t), s = cn(i.plan.blocks, i.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...s]), r = i.newId(De(e.id)), a = { id: r, type: De(e.id), x: n.x, y: n.y, params: {} }, c = [];
  for (const g of e.inputs) (v = (m = i.block(g)) == null ? void 0 : m.neg) != null && v.includes("IN") && c.push(g);
  c.length && (a.neg = c);
  for (const g of e.outputs) {
    const x = i.block(g);
    (f = x == null ? void 0 : x.expose) != null && f.OUT && ((a.expose ?? (a.expose = {}))[g] = structuredClone(x.expose.OUT)), (b = x == null ? void 0 : x.hand) != null && b.OUT && ((a.hand ?? (a.hand = {}))[g] = structuredClone(x.hand.OUT));
  }
  n.sheet && (a.sheet = n.sheet);
  const d = new Set(e.inputs), u = new Set(e.outputs), h = [];
  for (const g of i.plan.wires) {
    const x = o.has(g.from[0]), k = o.has(g.to[0]);
    x !== k && (k && d.has(g.to[0]) && h.push({ from: g.from, to: [r, g.to[0]], ...g.delay ? { delay: !0 } : {} }), x && u.has(g.from[0]) && h.push({ from: [r, g.from[0]], to: g.to, ...g.delay ? { delay: !0 } : {} }));
  }
  const p = i.plan.blocks.filter((g) => o.has(g.id)).map((g) => g.id);
  return { cmd: new Ye([new ua(p), new ds([a], h)], l("Replace area with block")), id: r };
}
const Ju = (i) => `${Se}${i}`;
function Ua(i) {
  const t = Ir(Ju(i.id), i.name);
  return t.rev = i.rev, t.blocks = structuredClone(i.blocks), t.wires = structuredClone(i.wires), t;
}
function Zu(i, t, e) {
  const n = Ua(i), s = /* @__PURE__ */ new Set();
  for (const o of n.blocks)
    i.inputs.includes(o.id) && (e.has(o.id) ? s.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: n, fed: s };
}
function Yu(i, t, e) {
  const n = i.blocks.map((v) => {
    const f = structuredClone(v);
    return delete f.sheet, f;
  }), s = $s(n, t), o = n.filter((v) => v.type === it && !s.has(v.id)), r = o.length === 1 ? o[0].id : void 0, a = n.filter((v) => ja(v) && (!s.has(v.id) || s.get(v.id) === r)), c = (v, f) => {
    const b = new Set(f.map((x) => x.id)), g = v.filter((x) => b.has(x));
    return [...g, ...f.filter((x) => !g.includes(x.id)).sort(ci).map((x) => x.id)];
  }, d = a.filter((v) => we.test(v.type)), u = a.filter((v) => ke.test(v.type)), h = new Set(a.map((v) => v.id)), p = Ha(n, d, u, h);
  n.some((v) => v.type === De(e.id)) && p.push(l("A block type cannot contain itself"));
  for (const v of n)
    h.has(v.id) && (delete v.expose, delete v.hand);
  return { type: {
    id: e.id,
    name: i.name.trim() || e.name,
    desc: e.desc ?? "",
    rev: e.rev,
    inputs: c(e.inputs, d),
    outputs: c(e.outputs, u),
    blocks: n,
    wires: structuredClone(i.wires)
  }, problems: p };
}
function Qu(i, t) {
  return [
    ...Object.entries(i.plans).map(([n, s]) => `• ${l("Plan")} ${t(n)}: ${s[0] ?? ""}`),
    ...Object.entries(i.types).map(([n, s]) => `• ${l("Block type")} ${n}: ${s[0] ?? ""}`)
  ].join(`
`);
}
var tp = Object.defineProperty, Wt = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && tp(t, e, s), s;
};
const qi = class qi extends Jt {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || nr(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : Ia.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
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
    const t = this.idError(), e = this.errors(), n = this.mode === "area", s = l(n ? "Save area as block type" : "Block type settings");
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${s} @pointerdown=${(o) => o.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${s}</h2>${n ? D : y`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = nr(this.name, this.taken));
    }} />
            <div class="help">${l("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${n ? y`<div class="row"><label>${l("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? y`<div class="err">${t}</div>` : y`<div class="help">${l("Cannot be changed later.")}</div>`}</div></div>` : D}
          <div class="row"><label>${l("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${n ? y`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${l("Replace the area with the new block")}</label>
                <div class="help">${l("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? y`<div class="row"><label>${l("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : D}
          ${e.length ? y`<div class="err">${e.map((o) => y`<div>• ${o}</div>`)}</div>` : D}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${!!t || e.length > 0} @click=${() => this.apply()}>${l(n ? "Save" : "Apply")}</button>
        </footer>
      </div>`;
  }
  firstUpdated() {
    var t;
    (t = this.renderRoot.querySelector("input")) == null || t.focus();
  }
};
qi.styles = Ve;
let Ot = qi;
Wt([
  B()
], Ot.prototype, "mode");
Wt([
  B()
], Ot.prototype, "typeId");
Wt([
  B()
], Ot.prototype, "typeName");
Wt([
  B()
], Ot.prototype, "desc");
Wt([
  B({ attribute: !1 })
], Ot.prototype, "taken");
Wt([
  B({ attribute: !1 })
], Ot.prototype, "problems");
Wt([
  B({ attribute: !1 })
], Ot.prototype, "usedBy");
Wt([
  T()
], Ot.prototype, "name");
Wt([
  T()
], Ot.prototype, "newId");
Wt([
  T()
], Ot.prototype, "text");
Wt([
  T()
], Ot.prototype, "replace");
St("yaac-type-dialog", Ot);
function Wa(i, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(i.plan.blocks.filter((n) => e.has(n.id))),
    wires: structuredClone(i.plan.wires.filter((n) => e.has(n.from[0]) && e.has(n.to[0])))
  };
}
function ep(i) {
  try {
    const t = JSON.parse(i);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? { ...t, blocks: vi(t.blocks) } : null;
  } catch {
    return null;
  }
}
function or(i, t, e, n) {
  const s = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), r = t.blocks.filter((d) => i.catalog.has(d.type)).map((d) => {
    const u = i.newId(d.type, s);
    return s.add(u), o.set(d.id, u), { ...structuredClone(d), id: u, x: d.x + e, y: d.y + n };
  }), a = t.wires.filter((d) => o.has(d.from[0]) && o.has(d.to[0])).map((d) => ({ ...d, from: [o.get(d.from[0]), d.from[1]], to: [o.get(d.to[0]), d.to[1]] })), c = new ds(r, a);
  return c.label = l("Paste"), c;
}
function np(i, t, e, n) {
  const s = Wa(i, t), o = Math.min(...s.blocks.map((a) => a.x)), r = Math.min(...s.blocks.map((a) => a.y));
  for (const a of s.blocks)
    a.x -= o, a.y -= r, delete a.sheet, delete a.hand;
  return { id: n, name: e.trim(), blocks: s.blocks, wires: s.wires };
}
function sp(i, t) {
  const e = `snip_${i.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, n = new Set(t);
  let s = e;
  for (let o = 2; n.has(s); o++) s = `${e}_${o}`;
  return s;
}
const rr = 1600, ip = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0, centre: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0, centre: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0, centre: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0, centre: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], op = 2, rp = O, ap = 2 * O, lp = 4, cp = 5 * O, dp = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), ar = /^(OUT_|REF_OUT_|AREA_OUT_)/;
function Gs(i, t, e, n, s = /* @__PURE__ */ new Set(), o = rp) {
  var lt, bt;
  const r = new Map(i.map((S) => [S.id, S])), a = (S) => {
    const N = r.get(S);
    return $t(K(e.catalog, N), N.params, N.comment);
  }, c = new Map(i.map((S) => [S.id, Gr(S, a(S.id).w)])), d = (S) => c.get(S).ext, u = (S) => Object.keys(Ut(K(e.catalog, r.get(S)), r.get(S).params)), h = new Map(
    i.map((S) => {
      const N = new Set(u(S.id).filter((H) => !s.has(`${S.id}.${H}`)));
      return [S.id, ld(S, K(e.catalog, S), N)];
    })
  ), p = (S) => Math.max(d(S), h.get(S)), m = new Map(i.map((S) => [S.id, []])), v = new Map(i.map((S) => [S.id, []]));
  for (const S of t)
    S.from[0] !== S.to[0] && ((lt = m.get(S.to[0])) == null || lt.push(S), (bt = v.get(S.from[0])) == null || bt.push(S));
  for (const [S, N] of m) {
    const H = u(S);
    N.sort((V, I) => H.indexOf(V.to[1]) - H.indexOf(I.to[1]));
  }
  const f = (S) => !m.get(S).length, b = new Map(i.map((S) => [S.id, []])), g = /* @__PURE__ */ new Map(), x = (S) => {
    g.set(S, 1);
    for (const N of v.get(S)) {
      const H = N.to[0];
      g.get(H) !== 1 && (b.get(S).includes(H) || b.get(S).push(H), g.has(H) || x(H));
    }
    g.set(S, 2);
  }, k = [...i].sort((S, N) => S.y - N.y || S.x - N.x);
  k.forEach((S) => f(S.id) && !g.has(S.id) && x(S.id)), k.forEach((S) => !g.has(S.id) && x(S.id));
  const $ = new Map(i.map((S) => [S.id, /* @__PURE__ */ new Set()]));
  for (const [S, N] of b) for (const H of N) $.get(H).add(S);
  const w = /* @__PURE__ */ new Map(), z = /* @__PURE__ */ new Map();
  let R = 0;
  const q = (S, N) => {
    w.set(S, N);
    const H = m.get(S).filter((C) => $.get(S).has(C.from[0])), V = H.filter((C) => !w.has(C.from[0])), I = (C) => !(n.skipControl && dp.has(C.to[1]));
    let _ = V.find((C) => I(C) && !f(C.from[0])) ?? V.find(I) ?? V.find((C) => !f(C.from[0]));
    _ && new Set(V.slice(0, V.indexOf(_)).map((C) => C.from[0])).size >= op && (_ = V.find(I) ?? _), _ && (z.set(S, _), q(_.from[0], N));
    for (const C of H) w.has(C.from[0]) || q(C.from[0], R++);
  }, ht = k.filter((S) => ar.test(S.type) || !v.get(S.id).length && !f(S.id));
  for (const S of ht) w.has(S.id) || q(S.id, R++);
  for (const S of k) w.has(S.id) || q(S.id, R++);
  const ft = (S) => new Set(m.get(S).filter((N) => f(N.from[0])).map((N) => N.from.join("."))).size, Mt = [], Nt = /* @__PURE__ */ new Set(), yt = (S) => {
    Nt.add(S), b.get(S).forEach((N) => !Nt.has(N) && yt(N)), Mt.push(S);
  };
  k.forEach((S) => !Nt.has(S.id) && yt(S.id)), Mt.reverse();
  const M = /* @__PURE__ */ new Map();
  if (n.centre)
    for (let S = 0; S < R; S++) {
      const N = Mt.find((H) => w.get(H) === S && !f(H));
      N && ft(N) >= lp && M.set(S, N);
    }
  const E = new Set(M.values()), A = (S) => {
    const N = ft(S), H = E.has(S) ? Math.ceil((N - 1) / 2) : N - 1;
    return H >= 3 ? (H - 1) * O + cp : 0;
  }, P = (S, N) => Math.ceil((a(S).w + Math.max(n.gap, d(S) + p(N) + 30, A(N))) / O) * O, U = (S) => ar.test(r.get(S).type) && !f(S), G = (S) => {
    const N = new Map(i.map((I) => [I.id, 0])), H = () => {
      for (const I of Mt)
        for (const _ of b.get(I)) S.has(`${I}>${_}`) || N.set(_, Math.max(N.get(_), N.get(I) + P(I, _)));
    };
    H();
    for (let I = 0; !n.ragged && I < 8; I++) {
      const _ = [...new Set(N.values())].sort((j, nt) => j - nt), C = /* @__PURE__ */ new Map();
      for (let j = _.length - 1; j >= 0; j--) C.set(_[j], j + 1 < _.length && _[j + 1] - _[j] <= ap ? C.get(_[j + 1]) : _[j]);
      if (_.every((j) => C.get(j) === j)) break;
      for (const [j, nt] of N) N.set(j, C.get(nt));
      H();
    }
    const V = Math.ceil(Math.max(0, ...i.filter((I) => !U(I.id)).map((I) => N.get(I.id) + a(I.id).w + n.gap)) / O) * O;
    for (const I of i) U(I.id) && N.set(I.id, Math.max(N.get(I.id), V));
    return { x: N, width: Math.max(0, ...i.map((I) => N.get(I.id) + a(I.id).w)) };
  };
  let et = G(/* @__PURE__ */ new Set());
  if (n.wrap && et.width > rr) {
    const S = (V, I) => {
      for (const _ of $.get(V)) I.has(_) || (I.add(_), S(_, I));
      return I;
    }, N = /* @__PURE__ */ new Map();
    for (let V = 0; V < R; V++) {
      const I = /* @__PURE__ */ new Set();
      for (const j of i) w.get(j.id) === V && S(j.id, I);
      const _ = /* @__PURE__ */ new Set([V, ...[...I].filter((j) => !f(j)).map((j) => w.get(j))]), C = [];
      for (const [j, nt] of b) for (const Q of nt) _.has(w.get(j)) && !_.has(w.get(Q)) && C.push(`${j}>${Q}`);
      C.length && N.set([..._].sort().join(","), C);
    }
    const H = /* @__PURE__ */ new Set();
    for (let V = 0; V < 6 && et.width > rr; V++) {
      let I = null;
      for (const _ of N.values()) {
        if (_.every((nt) => H.has(nt))) continue;
        const C = /* @__PURE__ */ new Set([...H, ..._]);
        if (i.some((nt) => $.get(nt.id).size && [...$.get(nt.id)].every((Q) => C.has(`${Q}>${nt.id}`)))) continue;
        const j = G(C);
        (!I || j.width < I.c.width) && (I = { links: _, c: j });
      }
      if (!I || I.c.width > et.width * 0.9) break;
      I.links.forEach((_) => H.add(_)), et = I.c;
    }
  }
  const Z = et.x, rt = (S, N, H) => {
    var V;
    return ((V = pt({ ...r.get(S), x: 0, y: 0 }, K(e.catalog, r.get(S))).find((I) => I.dir === N && I.name === H)) == null ? void 0 : V.y) ?? 0;
  }, at = (S) => {
    const N = /* @__PURE__ */ new Map(), H = [];
    let V = 0;
    for (let I = 0; I < R; I++) {
      const _ = Mt.filter((W) => w.get(W) === I);
      if (!_.length) continue;
      const C = /* @__PURE__ */ new Map();
      for (const W of _) {
        const tt = z.get(W);
        C.set(W, tt && C.has(tt.from[0]) ? C.get(tt.from[0]) + rt(tt.from[0], "out", tt.from[1]) - rt(W, "in", tt.to[1]) : 0);
      }
      for (const W of _) {
        let tt = 0;
        for (const Zt of m.get(W)) {
          const ce = Zt.from[0];
          if (Zt === z.get(W) || !C.has(ce) || ce === W) continue;
          const Xa = Z.get(ce) + a(ce).w, Ja = Z.get(W), Ms = _.filter((Dt) => Dt !== ce && Dt !== W && Z.get(Dt) < Ja && Z.get(Dt) + a(Dt).w > Xa);
          if (!Ms.length) continue;
          const Es = C.get(W) + rt(W, "in", Zt.to[1]), Za = Ms.map((Dt) => C.get(Dt) - 16), Xi = Ms.map((Dt) => C.get(Dt) + a(Dt).h + c.get(Dt).h);
          Es > Math.min(...Za) && Es < Math.max(...Xi) && (tt = Math.max(tt, Math.max(...Xi) + Y - Es));
        }
        if (!tt) continue;
        tt = Math.ceil(tt / O) * O;
        const Lt = /* @__PURE__ */ new Set([W]);
        for (const Zt of _) {
          const ce = z.get(Zt);
          ce && Lt.has(ce.from[0]) && Lt.add(Zt);
        }
        for (const Zt of Lt) C.set(Zt, C.get(Zt) + tt);
      }
      const j = S.get(I) ?? 0;
      if (j)
        for (const W of _) f(W) || C.set(W, C.get(W) + j);
      const nt = Math.min(...C.values()), Q = _.map((W) => {
        const tt = a(W);
        return { id: W, x: Z.get(W) - p(W), dy: C.get(W) - nt, w: tt.w + p(W) + d(W), h: tt.h + c.get(W).h };
      }), dt = _.length === 1 && f(_[0]) ? _ : [], mt = (W) => Q.some(
        (tt) => H.some((Lt) => tt.x < Lt.x + Lt.w + 30 && Lt.x < tt.x + tt.w + 30 && W + tt.dy < Lt.y + Lt.h + (Lt.src && dt.length ? Math.min(o, n.vgap) : n.vgap) && Lt.y < W + tt.dy + tt.h)
      );
      let Bt = V;
      const Ss = (W, tt) => N.get(tt).x - (Z.get(W) + a(W).w) <= P(W, tt), Vt = dt.flatMap((W) => v.get(W).filter((tt) => N.has(tt.to[0]) && !E.has(tt.to[0]) && Ss(W, tt.to[0])).map((tt) => ({ id: W, w: tt })))[0], Fe = Vt && N.get(Vt.w.to[0]).y + rt(Vt.w.to[0], "in", Vt.w.to[1]) - rt(Vt.id, "out", Vt.w.from[1]) - (C.get(Vt.id) - nt);
      if (Fe !== void 0 && Fe >= V && !mt(Fe)) Bt = Fe;
      else for (; mt(Bt); ) Bt += O;
      for (const W of Q)
        N.set(W.id, { x: W.x + p(W.id), y: Bt + W.dy }), H.push({ x: W.x, y: Bt + W.dy - 16, w: W.w, h: W.h + 16, src: f(W.id) });
      V = Bt;
    }
    return N;
  };
  let gt = at(/* @__PURE__ */ new Map());
  const vt = /* @__PURE__ */ new Map();
  for (const [S, N] of M) {
    const H = gt.get(N), V = m.get(N).filter((_) => f(_.from[0]) && gt.has(_.from[0])).map((_) => gt.get(_.from[0]).y + rt(_.from[0], "out", _.from[1]) - H.y - rt(N, "in", _.to[1])).sort((_, C) => _ - C), I = Math.round(V[V.length >> 1] / O) * O;
    I >= O && vt.set(S, I);
  }
  return vt.size && (gt = at(vt)), gt;
}
function hp(i, t, e, n) {
  const s = new Map(i.map((u) => [u.id, { ...u, ...n.get(u.id) ?? {} }])), o = [];
  let r = 0, a = 0, c = 0;
  for (const u of t) {
    const h = s.get(u.from[0]), p = s.get(u.to[0]);
    if (!h || !p) continue;
    const m = pt(h, K(e.catalog, h)).find((f) => f.dir === "out" && f.name === u.from[1]), v = pt(p, K(e.catalog, p)).find((f) => f.dir === "in" && f.name === u.to[1]);
    !m || !v || (o.push({ x1: m.x, y1: m.y, x2: v.x, y2: v.y }), r += Math.abs(v.x - m.x) + Math.abs(v.y - m.y), Math.abs(v.y - m.y) > 1 && a++, v.x < m.x && c++);
  }
  let d = 0;
  for (let u = 0; u < o.length; u++)
    for (let h = u + 1; h < o.length; h++) {
      const p = o[u], m = o[h];
      Math.min(p.x2, m.x2) - Math.max(p.x1, m.x1) > 0 && (p.y1 - m.y1) * (p.y2 - m.y2) < 0 && d++;
    }
  return d * 1e3 + c * 500 + a * 40 + r / 10;
}
function lr(i, t, e, n = [], s) {
  const o = i.filter((g) => g.type !== xe);
  if (o.length < 2) return [];
  const r = new Set(o.map((g) => g.id)), a = new Map(o.map((g) => [g.id, g])), c = t.filter((g) => r.has(g.from[0]) && r.has(g.to[0])), d = (s == null ? void 0 : s.x) ?? Math.min(...i.map((g) => g.x)), u = i.filter((g) => g.type === xe).sort((g, x) => g.y - x.y || g.x - x.x), h = /* @__PURE__ */ new Map();
  let p = (s == null ? void 0 : s.y) ?? Math.min(...i.map((g) => g.y));
  for (const g of u)
    h.set(g.id, { x: st(d, O), y: st(p, O) }), p += $t(K(e.catalog, g), g.params, g.comment).h + 2 * Y;
  u.length && (p += 2 * Y), p = Math.ceil((p - Y) / O) * O + Y;
  const m = new Set(t.map((g) => `${g.to[0]}.${g.to[1]}`)), v = /* @__PURE__ */ new Set(), f = [], b = (g) => new Map([...g].map(([x, k]) => [x, ns(a.get(x), k.x + d, k.y + p, e)]));
  for (const g of ip) {
    let x = b(Gs(o, c, e, g, m));
    const k = Va(x);
    if (v.has(k)) continue;
    v.add(k);
    let $;
    f.push({
      name: g.name,
      result: () => {
        if (!$) {
          const w = u.map((R) => ({ ...R, ...h.get(R.id) }));
          let z = Xs(x, o, c, e, w);
          if (z) {
            const R = b(Gs(o, c, e, g, m, g.vgap)), q = Xs(R, o, c, e, w);
            q < z && ([x, z] = [R, q]);
          }
          if (z) {
            const R = b(Gs(o, c, e, { ...g, ragged: !0 }, m)), q = Xs(R, o, c, e, w);
            q < z && ([x, z] = [R, q]);
          }
          for (const [R, q] of h) x.set(R, q);
          n.length && fp(x, i, n, e), $ = { name: g.name, pos: x, score: hp(o, c, e, x), left: z };
        }
        return $;
      }
    });
  }
  return f;
}
function cr(i, t) {
  if (!i.length || !i[0].result().left) return i;
  const e = i.filter((s) => t <= 60 || !s.name.endsWith("compact"));
  let n = e[0];
  for (const s of e)
    if (s.result().left < n.result().left && (n = s), !n.result().left) break;
  return [n, ...i.filter((s) => s !== n)];
}
const Va = (i) => [...i].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), Ne = 2 * O;
function up(i) {
  return { x: Math.ceil((i.x + Ne) / O) * O, y: i.y + Hr + O };
}
function pp(i, t, e, n) {
  const s = t.flatMap((a) => {
    const c = e.get(a.id);
    if (!c) return [];
    const d = { ...a, ...c }, u = K(n.catalog, a);
    return [ne(d, u), ...Hn(d, u)].filter((h) => !!h);
  });
  if (!s.length) return { width: i.params.width, height: i.params.height };
  const o = Math.max(...s.map((a) => a.x + a.w)) + Ne, r = Math.max(...s.map((a) => a.y + a.h)) + Ne;
  return {
    width: Math.max(80, Math.ceil((o - i.x) / O) * O),
    height: Math.max(60, Math.ceil((r - i.y) / O) * O)
  };
}
function fp(i, t, e, n) {
  const s = (c) => {
    const d = K(n.catalog, c);
    return [ne(c, d), ...Hn(c, d)].filter((u) => !!u);
  }, o = t.flatMap((c) => i.has(c.id) ? s({ ...c, ...i.get(c.id) }) : []).map((c) => ({ x: c.x - Ne, y: c.y - Ne, w: c.w + 2 * Ne, h: c.h + 2 * Ne })), r = e.flatMap(s);
  if (!o.length || !r.length) return;
  const a = (c, d) => !o.some((u) => r.some((h) => na({ ...u, x: u.x + c, y: u.y + d }, h)));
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
function ns(i, t, e, n) {
  const s = pt({ ...i, x: 0, y: 0 }, K(n.catalog, i))[0], o = s ? (s.y % O + O) % O : 0;
  return { x: st(t, O), y: st(e + o, O) - o };
}
function mp(i, t, e, n, s = []) {
  const o = new Map([...s, ...t].map((h) => [h.id, { ...h, ...i.get(h.id) }])), r = [], a = [];
  for (const h of e) {
    const p = o.get(h.from[0]), m = o.get(h.to[0]), v = p && pt(p, K(n.catalog, p)).find((b) => b.dir === "out" && b.name === h.from[1]), f = m && pt(m, K(n.catalog, m)).find((b) => b.dir === "in" && b.name === h.to[1]);
    v && f && (r.push({ a: v, b: f, net: `${h.from[0]}.${h.from[1]}` }), a.push([h.from[0], h.to[0]]));
  }
  const c = [...o.values()].flatMap((h) => Yr(h, K(n.catalog, h))), d = [...o.values()].map((h) => ({ id: h.id, r: { x: h.x, y: h.y, ...$t(K(n.catalog, h), h.params, h.comment) } })), u = [...o.values()].flatMap(
    (h) => Hn(h, K(n.catalog, h)).flatMap((p) => p ? [{ id: h.id, r: p }] : [])
  );
  return { routes: ta(r, void 0, c).routes, nets: r.map((h) => h.net), ends: a, bodies: d, texts: u };
}
function Gn(i, t, e, n, s = []) {
  const { routes: o, nets: r, ends: a, bodies: c, texts: d } = mp(i, t, e, n, s), u = new Map(c.map((f) => [f.id, f.r])), h = [], p = (f) => {
    const b = o[f.n], [g, x] = a[f.n], k = b[0].y === f.c ? g : b[b.length - 1].y === f.c ? x : void 0;
    return k === void 0 ? void 0 : u.get(k);
  }, m = (f, b, g, x) => {
    if (f.dir === "v") {
      const [z, R] = [b.x + 0.5, Math.min(f.c, b.x) - 0.5];
      return { axis: "x", at: f.c, from: g ? z : R, why: x, alt: { axis: "x", at: f.c, from: g ? R : z, why: x } };
    }
    const k = p(f), $ = Math.min(f.c, b.y), w = (z) => {
      const R = k.x > b.x === z, q = b.x + (R === z ? 0.5 : -0.5);
      return R ? [q, 1 / 0] : [-1 / 0, q];
    };
    return g ? !k || k.y > b.y + 0.5 ? { axis: "y", at: f.c, from: b.y + 0.5, why: x } : k.y < b.y - 0.5 ? { axis: "y", at: f.c, from: b.y - 0.5, why: x } : { axis: "y", at: f.c, from: k.y - 0.5, xr: w(!0), why: x } : !k || k.y < $ - 0.5 ? { axis: "y", at: f.c, from: $ - 0.5, why: x } : k.y > b.y + 0.5 ? { axis: "y", at: f.c, from: b.y + 0.5, why: x } : { axis: "y", at: f.c, from: b.y - 0.5, xr: w(!1), why: x };
  }, v = (f, b) => f.dir === "h" ? f.c > b.y + b.h / 2 : f.c > b.x + b.w / 2;
  for (const f of pc(o, r, a, c, O)) h.push(m(f, f.r, v(f, f.r), `near ${f.id}`));
  for (const f of fc(o, d)) {
    const b = u.get(f.id);
    h.push(m(f, b, f.dir === "h" ? f.r.y >= b.y + b.h - 0.5 : v(f, b), `text ${f.id}`));
  }
  h.push(...yp(o, r));
  for (const f of mc(o)) h.push({ axis: f.dir === "h" ? "y" : "x", at: f.c, from: f.c - 0.5, why: "off raster" });
  if (!h.length)
    for (const f of gc(o, r)) {
      const b = Math.min(f.corner, f.x) - 0.5;
      h.push({ axis: "x", at: b, from: b, cosmetic: !0, why: "tight" });
    }
  return h;
}
function yp(i, t) {
  const e = (s) => `${s.dir}${s.c}|${s.lo}|${s.hi}`, n = new Set(bo(i, t).map(e));
  return bo(i, t, O).map((s) => {
    const o = s.dir === "v" ? s.c : s.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: n.has(e(s)) || void 0 };
  });
}
const Xn = (i) => i.length + 1e3 * i.filter((t) => t.hard).length, gp = 60, vp = 10;
function Xs(i, t, e, n, s = []) {
  let o = 3;
  const r = (m) => `${m.axis}|${m.from}|${m.xr ?? ""}`, a = (m) => `${m.why}|${m.axis}`, c = /* @__PURE__ */ new Set(), d = (m) => new Map([...m].map(([v, f]) => [v, { ...f }])), u = /* @__PURE__ */ new Set();
  let h = { n: 1 / 0, pos: d(i), first: "", kind: "" }, p = 0;
  for (let m = 0; m < gp; m++) {
    const v = (w) => [...i.values()].some((z) => z[w.axis] > w.from && (!w.xr || z.x > w.xr[0] && z.x < w.xr[1])), f = Gn(i, t, e, n, s).filter((w) => !u.has(r(w)) && (v(w) || w.alt && v(w.alt))), b = f.filter((w) => w.axis === "y").sort((w, z) => w.at - z.at), g = f.filter((w) => w.axis === "x").sort((w, z) => w.at - z.at), x = f.filter((w) => w.hard).sort((w, z) => w.at - z.at)[0] ?? b[0] ?? g[0];
    if (!x) return u.size ? Xn(Gn(i, t, e, n, s)) : 0;
    const k = f.length + 1e3 * f.filter((w) => w.hard).length;
    if (x.cosmetic && o-- <= 0) {
      if (h.n >= k) return Xn(f);
      for (const [w, z] of h.pos) i.set(w, z);
      return Xn(Gn(i, t, e, n, s));
    }
    const $ = x.alt && c.has(a(x)) ? x.alt : x;
    if (k < h.n)
      h = { n: k, pos: d(i), first: r(x), kind: x.alt && !c.has(a(x)) ? a(x) : "" }, p = 0;
    else if (++p >= vp) {
      for (const [w, z] of h.pos) i.set(w, { ...z });
      h.kind ? c.add(h.kind) : u.add(h.first), h = { n: 1 / 0, pos: d(i), first: "", kind: "" }, p = 0;
      continue;
    }
    for (const w of i.values()) w[$.axis] > $.from && (!$.xr || w.x > $.xr[0] && w.x < $.xr[1]) && (w[$.axis] += O);
  }
  if (h.n < 1 / 0) for (const [m, v] of h.pos) i.set(m, v);
  return Xn(Gn(i, t, e, n, s));
}
const Jn = ["x", "y", "xa", "xb"];
class bp {
  constructor(t, e = l("Arrange")) {
    this.pos = t, this.label = e, this.prev = /* @__PURE__ */ new Map(), this.prevWires = /* @__PURE__ */ new Map();
  }
  do(t) {
    for (const [e, n] of this.pos) {
      const s = t.block(e);
      s && (this.prev.set(e, { x: s.x, y: s.y }), s.x = n.x, s.y = n.y);
    }
    this.prevWires.clear();
    for (const e of t.plan.wires)
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && Jn.some((n) => e[n] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(Jn.map((n) => [n, e[n]])));
        for (const n of Jn) delete e[n];
      }
  }
  undo(t) {
    for (const [e, n] of this.prev) {
      const s = t.block(e);
      s && Object.assign(s, n);
    }
    for (const [e, n] of this.prevWires) for (const s of Jn) n[s] !== void 0 && (e[s] = n[s]);
  }
}
class dr {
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
const hr = 0.2, ur = 4;
class xp {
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
    this.scale = Math.min(ur, Math.max(hr, this.scale * e)), this.x = t.x - n.x * this.scale, this.y = t.y - n.y * this.scale;
  }
  /**
   * Fit a world rectangle into a screen area with a margin. With ``minScale`` (small screens) the
   * zoom does not drop below it: the plan is shown readable from its top-left corner (the axis
   * that fits stays centred) and the rest is reached by panning. Returns whether the plan is
   * shown cut (false = the whole plan is visible).
   */
  fit(t, e, n, s = 40, o = 0) {
    if (t.w <= 0 || t.h <= 0)
      return this.x = s - t.x, this.y = s - t.y, this.scale = 1, !1;
    const r = (e - 2 * s) / t.w, a = (n - 2 * s) / t.h, c = Math.min(r, a), d = c < o, u = d ? Math.min(1, Math.max(o, Math.max(r, a))) : c;
    this.scale = Math.min(ur, Math.max(hr, Math.min(u, 1.5)));
    const h = (p, m, v) => v * this.scale <= p - 2 * s || !d ? (p - v * this.scale) / 2 - m * this.scale : s - m * this.scale;
    return this.x = h(e, t.x, t.w), this.y = h(n, t.y, t.h), d && (t.w * this.scale > e - 2 * s + 0.5 || t.h * this.scale > n - 2 * s + 0.5);
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const wp = 14, kp = 2 * Y;
class he {
  constructor(t, e) {
    this.selection = new dr(), this.wireSelection = new dr(), this.hint = "", this.quickAdd = null, this.armed = null, this.tapWiring = !1, this.snapPx = wp, this.viewport = new xp(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.viewListeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new Yc(t, e), this.history = new ed(this.model), this.sheet = Qt(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), Qt(this.model.plan).some((n) => n.id === this.sheet) || (this.sheet = Qt(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((n) => n.id)), this.wireSelection.prune(this.model.plan.wires.map(It)), this.emit();
    });
  }
  /**
   * Change notification. With ``view`` false the listener skips view-only changes (pan, zoom and
   * the previews of a running gesture): only the canvas draws those, many times per second.
   */
  onChange(t, e = !0) {
    return this.listeners.add(t), e && this.viewListeners.add(t), () => {
      this.listeners.delete(t), this.viewListeners.delete(t);
    };
  }
  emit() {
    for (const t of this.listeners) t();
  }
  emitView() {
    for (const t of this.viewListeners) t();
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
    return ko(e.x, e.y, n.x, n.y);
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
    return t.blocks.filter((e) => jt(t, e) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const t = new Set(this.blocks.map((e) => e.id));
    return this.model.plan.wires.filter((e) => t.has(e.from[0]) && t.has(e.to[0]));
  }
  /** Collapsed areas on the current sheet: hidden blocks, stand-ins, port mapping (cached). */
  get view() {
    const t = `${this.model.version}|${this.sheet}`;
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = Fu(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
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
    return ((e = this.view.stand.get(t.id)) == null ? void 0 : e.entry) ?? K(this.model.catalog, t);
  }
  /** The block port behind a shown port (a port of a collapsed area: its area connection's). */
  realPort(t, e, n) {
    return this.view.real.get(nn(t, e, n)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, n, s) {
    var d;
    const o = this.view, r = o.shown.get(nn(t, e, n)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
    if (!r) return null;
    let a = ((d = o.stand.get(r.id)) == null ? void 0 : d.block) ?? this.model.block(r.id);
    if (!a) return null;
    s != null && s.ids.has(r.id) && (a = { ...a, x: a.x + s.dx, y: a.y + s.dy });
    const c = pt(a, this.entryOf(a)).find((u) => u.dir === n && u.name === r.port);
    return c ? { ...c, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const n of this.shownBlocks)
      for (const s of pt(n, this.entryOf(n))) {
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
      if (!_t(e)) continue;
      const s = n.stale ? this.typeBase.get(e) ?? n : n;
      this.typeBase.set(e, s);
      const o = Zc(s, this.model.plan, t);
      (o.stale ?? []).join() !== (n.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== it) return;
    const n = { ...e.params, collapsed: !_n(e) }, s = new Tn(t, { params: n });
    s.label = _n(e) ? l("Expand area") : l("Collapse area"), this.history.run(s), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return Rr(this.serverRefs, this.model.plan);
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
      const n = this.model.block(e);
      return `${e}:${n == null ? void 0 : n.x},${n == null ? void 0 : n.y}` + ((n == null ? void 0 : n.type) === it ? `,${n.params.width}x${n.params.height}${_n(n) ? "c" : ""}` : "");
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
    const t = this.blocks.filter((m) => m.type !== it && this.selection.has(m.id)), e = this.blocks.filter((m) => m.type === it && this.selection.has(m.id)), n = $s(this.blocks, this.model.catalog);
    let s, o;
    if (t.length >= 2) {
      const m = this.blocks.filter((v) => v.type !== it && !this.selection.has(v.id));
      s = t.map((v) => v.id), o = () => this.groupVariants(t, m);
    } else e.length ? (s = [...e.map((m) => m.id), ...cn(this.blocks, this.model.catalog, e.map((m) => m.id))], o = () => this.areasArranged(e, n)) : (s = this.blocks.map((m) => m.id), o = () => this.areasArranged([void 0], n));
    let r = this.arrangeState;
    if (!r || r.key !== this.posKey(s)) {
      const m = o();
      if (!m.length) return null;
      r = { key: "", variants: m, i: -1, shown: /* @__PURE__ */ new Map() };
    }
    const a = (m, v) => (r.shown.get(v) ?? m) !== m;
    let c = r.variants[(r.i + 1) % r.variants.length], d = c.result();
    for (; r.variants.length > 1 && r.i + 1 < r.variants.length && a(c, d.key); )
      r.variants.splice(r.i + 1, 1), c = r.variants[(r.i + 1) % r.variants.length], d = c.result();
    r.i = (r.i + 1) % r.variants.length, r.shown.set(d.key, c);
    const u = l("Arrange ({name})", { name: l(d.name) }), h = [];
    for (const [m, v] of d.sizes) {
      const f = this.model.block(m);
      f && (f.params.width !== v.width || f.params.height !== v.height) && h.push(new Tn(m, { params: { ...f.params, ...v } }));
    }
    const p = new bp(d.pos, u);
    return this.history.run(h.length ? new Ye([p, ...h], u) : p), r.key = this.posKey(s), this.arrangeState = r, { name: d.name, i: r.i, n: r.variants.length };
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return cr(lr(t, this.wires, this.model, e), t.length).map((n) => {
      let s;
      return {
        result: () => {
          if (!s) {
            const o = n.result().pos;
            s = { name: n.name, pos: o, sizes: /* @__PURE__ */ new Map(), key: pr(o, /* @__PURE__ */ new Map()) };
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
            const c = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map();
            for (const u of n) {
              const h = u[r % u.length].result();
              h.pos.forEach((p, m) => c.set(m, p)), h.sizes.forEach((p, m) => d.set(m, p));
            }
            a = { name: n[0][r % n[0].length].name, pos: c, sizes: d, key: pr(c, d) };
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
    const n = this.model.catalog, s = (g) => e.get(g.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((g) => g.type !== it && s(g)), r = this.blocks.filter((g) => g.type === it && s(g)), a = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
    for (const g of r) {
      if (_n(g)) {
        const { w: k, h: $ } = Bn(g.params);
        c.set(g.id, { width: k, height: $ });
        continue;
      }
      const x = this.areaVariants(g, e)[0].result();
      x.pos.forEach((k, $) => a.set($, k)), x.sizes.forEach((k, $) => c.set($, k));
    }
    const d = /* @__PURE__ */ new Map();
    for (const g of r) for (const x of cn(this.blocks, n, [g.id])) d.set(x, g.id);
    const u = new Map(n), h = r.map((g) => {
      const x = this.blocks.filter((w) => e.get(w.id) === g.id && (we.test(w.type) || ke.test(w.type))).map((w) => ({ ...w, ...a.get(w.id) })), k = this.view.stand.get(g.id), $ = k ? { ...k, entry: { ...k.entry, box: { ...k.entry.box, h: Math.max(k.entry.box.h, c.get(g.id).height) } } } : qu(g, c.get(g.id), x, n);
      return u.set($.entry.type, $.entry), $.block;
    }), p = (g, x) => {
      var k;
      return x.test(((k = this.model.block(g)) == null ? void 0 : k.type) ?? "") && e.get(g) === d.get(g) ? g : "";
    }, m = [];
    for (const g of this.wires) {
      const x = d.get(g.from[0]), k = d.get(g.to[0]);
      x && x === k || m.push({ ...g, from: x ? [x, p(g.from[0], ke)] : g.from, to: k ? [k, p(g.to[0], we)] : g.to });
    }
    const v = (g) => {
      const x = /* @__PURE__ */ new Map();
      for (const $ of o) {
        const w = (g == null ? void 0 : g.get($.id)) ?? $;
        x.set($.id, { x: w.x, y: w.y });
      }
      for (const $ of r) {
        const w = (g == null ? void 0 : g.get($.id)) ?? $, z = w.x - $.x, R = w.y - $.y;
        x.set($.id, { x: $.x + z, y: $.y + R });
        for (const [q, ht] of d) {
          if (ht !== $.id) continue;
          const ft = a.get(q) ?? this.model.block(q);
          x.set(q, { x: ft.x + z, y: ft.y + R });
        }
      }
      const k = new Map(c);
      if (t) {
        const $ = r.map((w) => ({ ...w, params: { ...w.params, ...c.get(w.id) } }));
        k.set(t.id, pp(t, [...o, ...$], x, this.model));
      }
      return { pos: x, sizes: k };
    }, f = [...o, ...h], b = cr(lr(f, m, { catalog: u }, [], t && up(t)), f.length);
    return b.length ? b.map((g) => {
      let x;
      return { name: g.name, result: () => x ?? (x = v(g.result().pos)) };
    }) : [{ name: "Signal flow", result: () => v() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var n;
    const t = this.model.plan, e = t.blocks.filter((s) => s.sheet !== jt(t, s));
    (n = t.sheets) != null && n.length || this.history.run(new kn(this.sheets)), e.length && this.history.run(new uo(e.map((s) => s.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = Dl(this.model.plan), n = [...this.sheets, { id: e, name: t || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new kn(n, l("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var s;
    const n = e.trim();
    return !n || ((s = this.sheets.find((o) => o.id === t)) == null ? void 0 : s.name) === n ? !1 : (this.history.run(new kn(this.sheets.map((o) => o.id === t ? { ...o, name: n } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var s;
    const e = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (e.blocks.some((o) => jt(e, o) === t)) return l("Sheet is not empty");
    const n = this.sheets[0].id;
    return this.history.run(new kn(this.sheets.filter((o) => o.id !== t), l("Delete sheet"))), this.sheet === t && this.setSheet(((s = this.sheets[0]) == null ? void 0 : s.id) ?? n), null;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const n = [...this.sheets], s = n.findIndex((r) => r.id === t), o = s + e;
    s < 0 || o < 0 || o >= n.length || ([n[s], n[o]] = [n[o], n[s]], this.pinSheets(), this.history.run(new kn(n, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  moveSelectionToSheet(t) {
    const e = new Set(this.selection.list());
    if (!e.size || t === this.sheet) return null;
    const n = Il(this.model.plan, e, t);
    return n.length ? l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: n.length }) : (this.pinSheets(), this.history.run(new uo([...e], t)), this.setSheet(t), this.selection.set([...e]), this.emit(), null);
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const n of t) n.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, n = this.detachedWire, s = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, r = t.kind === "side" ? t : null, a = [
      this.model.version,
      e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : "",
      n ? It(n) : "",
      s ? `${s.net}:${s.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      r ? `${r.key}:${r.side}:${r.x}` : "",
      this.sheet
    ].join("|");
    if (a === this.layoutKey) return this.layoutCache;
    const c = (v) => e != null && e.ids.has(v.id) ? { ...v, x: v.x + e.dx, y: v.y + e.dy } : v, d = [];
    for (const v of this.wires) {
      if (n && ge(v, n)) continue;
      const f = this.shownPort(v.from[0], v.from[1], "out", e), b = this.shownPort(v.to[0], v.to[1], "in", e);
      if (!f || !b) continue;
      const g = rn(v.from);
      d.push({
        wire: v,
        key: It(v),
        net: g,
        type: Xt(this.model, v.from[0], v.from[1], "out"),
        from: f,
        a: f,
        b,
        x: s && s.net === g ? s.x : v.x,
        y: o && o.key === It(v) ? o.y : v.y,
        xa: r && r.side === "a" && r.key === It(v) ? r.x : v.xa,
        xb: r && r.side === "b" && r.key === It(v) ? r.x : v.xb
      });
    }
    const u = this.shownBlocks.flatMap((v) => Yr(c(v), this.entryOf(v))), { routes: h, junctions: p } = ta(d, void 0, u), m = new Map(d.map((v) => [v.net, v.type]));
    return this.layoutKey = a, this.layoutCache = {
      lines: d.map(({ wire: v, key: f, net: b, type: g, from: x }, k) => ({ wire: v, key: f, net: b, type: g, from: x, pts: h[k] })),
      junctions: p.map((v) => ({ ...v, type: m.get(v.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture, e = this.armed;
    if (e && t.kind !== "wire") {
      const o = Xt(this.model, e.id, e.name, e.dir);
      return { a: e, b: e, type: o, ok: !1, targets: this.candidates({ kind: "wire", fixed: e, start: { x: 0, y: 0 }, cursor: { x: 0, y: 0 }, moved: !1 }) };
    }
    if (t.kind !== "wire" || !t.moved) return null;
    const n = this.wireTarget(t), s = n ? Vn(this.model, t.fixed, n.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (n == null ? void 0 : n.at) ?? this.viewport.toWorld(t.cursor),
      type: Xt(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(s != null && s.ok),
      reason: s && !s.ok ? s.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", n = this.viewport.toWorld(t.cursor), s = this.snapPx / this.viewport.scale;
    let o = null, r = s;
    for (const d of this.shownPorts(e)) {
      const u = Math.hypot(d.x - n.x, d.y - n.y);
      u <= r && (r = u, o = d);
    }
    if (o) return { port: o, at: o };
    if (e !== "out") return null;
    let a = null, c = s / 2;
    for (const d of this.layout().lines) {
      const { d: u, q: h } = xo(n, d.pts);
      u <= c && (c = u, a = { port: d.from, at: h });
    }
    return a;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", n = [];
    for (const s of this.shownPorts(e)) n.push({ ...s, ok: Vn(this.model, t.fixed, s, t.detached).ok });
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
    if (this.hint = "", this.quickAdd = null, t.kind !== "port" && !n.pan && (this.armed = null), n.pan) {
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
        const { w: r, h: a } = Bn(o.params);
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
        const o = this.selection.list(), r = [...cn(this.blocks, this.model.catalog, o)].filter((a) => !this.selection.has(a));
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
    const n = this.gesture, s = e.alt ? Y : O;
    if (n.kind === "pan")
      this.viewport.pan(t.x - n.last.x, t.y - n.last.y), n.last = t;
    else if (n.kind === "move") {
      const o = (t.x - n.start.x) / this.viewport.scale, r = (t.y - n.start.y) / this.viewport.scale, a = this.model.block(n.grab), c = a && !e.alt ? ns(a, a.x + o, a.y + r, this.model) : null;
      n.dx = c ? c.x - a.x : st(o), n.dy = c ? c.y - a.y : st(r);
    } else if (n.kind === "marquee")
      n.end = t;
    else if (n.kind === "resize")
      n.w = Math.max(80, st(n.w0 + (t.x - n.start.x) / this.viewport.scale)), n.h = Math.max(60, st(n.h0 + (t.y - n.start.y) / this.viewport.scale));
    else if (n.kind === "wire")
      n.cursor = t, n.moved || (n.moved = Math.hypot(t.x - n.start.x, t.y - n.start.y) > 3);
    else if (n.kind === "wirePress") {
      if (Math.hypot(t.x - n.start.x, t.y - n.start.y) <= 3) return;
      this.dragFromWire(n, t);
    } else if (n.kind === "bus")
      n.x = st(n.x0 + (t.x - n.start.x) / this.viewport.scale, s);
    else if (n.kind === "lane")
      n.y = st(n.y0 + (t.y - n.start.y) / this.viewport.scale, s);
    else if (n.kind === "side")
      n.x = st(n.x0 + (t.x - n.start.x) / this.viewport.scale, s);
    else
      return;
    this.emitView();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new Is(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new Mn(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new Mn(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new Po(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), n = this.viewport.toWorld(t.end), s = ko(e.x, e.y, n.x, n.y);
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
    const r = n === "in" ? fa(this.model, t, e) : void 0;
    let a = o;
    r && (a = this.shownPort(r.from[0], r.from[1], "out") ?? a), this.gesture = { kind: "wire", fixed: a, detached: r, start: s, cursor: s, moved: !1, tapped: o }, this.hint = "", this.emit();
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: n.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = st(o + (e.x - t.start.x) / this.viewport.scale, O));
      return;
    }
    this.wireSelection.clear();
    const s = xo(this.viewport.toWorld(t.start), n.pts).q;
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
    return !e || !t ? !1 : (this.history.run(new Is(e.net, st(e.x + t, Math.abs(t) < O ? Y : O))), !0);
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
    return !e || !t ? !1 : (this.history.run(new Mn(e.key, "y", st(e.y + t, Math.abs(t) < O ? Y : O))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => It(e) === t && e.y !== void 0) && this.history.run(new Mn(t, "y", void 0));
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
    this.model.plan.wires.some((s) => It(s) === t && s[n] !== void 0) && this.history.run(new Mn(t, n, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => rn(e.from) === t && e.x !== void 0) && this.history.run(new Is(t, void 0));
  }
  finishWire(t) {
    if (!t.moved && this.tapWiring) return this.tapPort(t.tapped ?? t.fixed);
    if (this.armed = null, !t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new ue([t.detached], [], l("Delete wire")));
      return;
    }
    const n = Vn(this.model, t.fixed, e.port, t.detached);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    const s = [t.detached, n.replaces].filter((o) => !!o);
    this.history.run(new ue(s, [n.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Tap wiring: arm a port, connect it to the armed one, or open quick add on a second tap. */
  tapPort(t) {
    const e = this.armed;
    if (this.armed = null, e && e.id === t.id && e.name === t.name && e.dir === t.dir) {
      t.dir === "out" && (this.quickAdd = { id: t.id, port: t.name });
      return;
    }
    if (!e || e.dir === t.dir) {
      this.armed = t;
      return;
    }
    const n = Vn(this.model, e, t);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    this.history.run(new ue(n.replaces ? [n.replaces] : [], [n.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Drop the armed port of tap wiring. */
  disarm() {
    this.armed && (this.armed = null, this.emit());
  }
  /** Open the quick-add search at one output. */
  offerPort(t, e) {
    this.quickAdd = { id: t, port: e }, this.emit();
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(t, e) {
    return Xt(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new sd(t, e)), !0);
  }
  cancelGesture() {
    this.gesture = { kind: "none" }, this.emit();
  }
  /** Move the view by screen pixels (touchpad scrolling). */
  panBy(t, e) {
    this.viewport.pan(t, e), this.emitView();
  }
  wheel(t, e) {
    this.viewport.zoomAt(t, Math.exp(-e * 15e-4)), this.emitView();
  }
  /** Two-finger gesture: the view follows the finger centre and zooms around it (one update). */
  pinch(t, e, n, s) {
    this.viewport.pan(n, s), this.viewport.zoomAt(t, e), this.emitView();
  }
  /** Zoom around a screen point by a factor (toolbar buttons). */
  zoomBy(t, e) {
    this.viewport.zoomAt(e, t), this.emitView();
  }
  // -- commands --------------------------------------------------------------------
  /**
   * Quick add: a new block of ``type`` right of the output in ``quickAdd``, its first fitting input
   * wired to it (one undo step), selected; the search moves on to its output. Returns its id.
   */
  addAfter(t) {
    const e = this.quickAdd;
    this.quickAdd = null;
    const n = e && this.model.block(e.id), s = this.model.catalog.get(t), o = n && pt(n, K(this.model.catalog, n)).find((p) => p.dir === "out" && p.name === e.port), r = n && Xt(this.model, n.id, e.port, "out"), a = s && r && Aa(s, {}, r);
    if (!o || !s || !a) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(t, 0, 0), d = this.blocks.filter((p) => p.type !== it).flatMap((p) => [ne(p, K(this.model.catalog, p)), ...Hn(p, K(this.model.catalog, p))]).filter((p) => !!p);
    Object.assign(c, zd(c, s, a, o, $t(s, c.params), d)), this.placeOnSheet([c]);
    const u = { from: [n.id, e.port], to: [c.id, a] }, h = pa(this.model, rn(u.from));
    return h !== void 0 && (u.x = h), this.history.run(new Ye([new ds([c]), new ue([], [u])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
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
    return Object.assign(s, ns(s, n.x, n.y, this.model)), this.placeOnSheet([s]), this.history.run(new ds([s])), this.selection.set([s.id]), this.offerNext(s.id), this.emit(), s.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var s;
    const e = this.model.block(t), n = e && Object.keys(((s = K(this.model.catalog, e)) == null ? void 0 : s.outputs) ?? {})[0];
    this.quickAdd = n ? { id: t, port: n } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((s) => t.has(It(s)));
    if (!this.selection.size && !e.length) return;
    const n = [];
    e.length && n.push(new ue(e, [], l("Delete wires"))), this.selection.size && n.push(new ua(this.selection.list())), this.history.run(n.length === 1 ? n[0] : new Ye(n, l("Delete"))), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((n) => It(n) === t);
    e.length && (this.history.run(new ue(e, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, n = [], s) {
    const o = this.model.block(t);
    if (!o) return !1;
    const r = s ? Eu(this.model, t, e, s) : null;
    r && (e = r.patch);
    const a = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (a !== void 0 && ha(this.model, t, a)) return !1;
    const c = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(o.params)) && (e.comment === void 0 || e.comment === (o.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(o.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(o.hand ?? {})) && (e.retain === void 0 || e.retain === (o.retain !== !1)) && (e.neg === void 0 || JSON.stringify(e.neg) === JSON.stringify(o.neg ?? [])), d = [];
    if (c || d.push(new Tn(t, e)), r && (r.remove.length || r.add.length) && d.push(new ue(r.remove, r.add)), a !== void 0 && d.push(new td(t, a)), n.length && d.push(new Wl(n)), !d.length) return !1;
    const u = a !== void 0 && this.selection.has(t);
    return this.history.run(d.length === 1 ? d[0] : new Ye(d, n.length ? l("Rename reference") : l("Properties"))), u && this.selection.set([a], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, n) {
    const s = this.model.block(t);
    if (!s || (n === void 0 ? !(e in s.params) : s.params[e] === n)) return !1;
    const o = cd(this.model, t, e, n);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const n = dd(this.model, t, e);
    return n ? (this.history.run(n), !0) : !1;
  }
  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(t) {
    return JSON.stringify(en(this.model.plan)) === JSON.stringify(t) ? !1 : (this.history.run(new Bu(t)), !0);
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(t) {
    const e = mh(si(this.model.plan), t);
    return Object.keys(e).length && this.history.run(new yh(t)), e;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, n = Object.fromEntries(Object.entries(t).filter(([s, o]) => s === "group" ? (e[s] ?? "") !== o : e[s] !== o));
    return Object.keys(n).length ? (this.history.run(new hd(n)), !0) : !1;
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
    this.selection.size && this.history.run(new Po(this.selection.list(), t * Y, e * Y));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, Wa(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const n = this.viewport.toWorld(e ?? { x: 200, y: 150 }), s = or(this.model, { blocks: t.blocks, wires: t.wires }, st(n.x), st(n.y));
    if (!s.blocks.length) return [];
    const o = s.blocks.find((c) => c.type !== it && c.type !== xe) ?? s.blocks[0], r = ns(o, o.x, o.y, this.model);
    for (const c of s.blocks)
      c.x += r.x - o.x, c.y += r.y - o.y;
    s.label = l("Snippet “{name}”", { name: t.name }), this.placeOnSheet(s.blocks), this.history.run(s);
    const a = s.blocks.map((c) => c.id);
    return this.selection.set(a), this.emit(), a;
  }
  paste(t) {
    const e = typeof t == "string" ? ep(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const n = kp * this.pasteCount, s = or(this.model, e, n, n);
    return s.blocks.length ? (this.placeOnSheet(s.blocks), this.history.run(s), this.selection.set(s.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  /** Fit this sheet into the view; ``minScale`` keeps it readable on small screens (see ``Viewport.fit``). */
  fit(t, e, n = 0) {
    const s = this.viewport.fit(this.model.bounds(new Set(this.blocks.map((o) => o.id))), t, e, 40, n);
    return this.emit(), s;
  }
}
const pr = (i, t) => Va(i) + [...t].map(([e, n]) => `;${e}=${n.width}x${n.height}`).join("");
var $p = Object.defineProperty, xn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && $p(t, e, s), s;
};
let fr = null;
function mr() {
  return fr ?? (fr = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([i, t]) => ({
    uPlot: i.default ?? i,
    css: t.default
  }))), fr;
}
const yr = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"], Sp = 0.8, Ki = class Ki extends Ct {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), mr().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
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
    var b;
    const t = ++this.token;
    (b = this.plot) == null || b.destroy(), this.plot = void 0;
    const e = this.result, n = this.renderRoot.querySelector(".box");
    if (!e || !this.keys.length || !n || !this.loaded) return;
    const { uPlot: s, css: o } = await mr();
    if (t !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const g = document.createElement("style");
      g.textContent = o, this.renderRoot.prepend(g);
    }
    const r = eh(e, this.keys), a = r.bool.filter(Boolean).length;
    let c = 0;
    const d = r.bool.map((g) => g ? c++ : -1), u = [r.x, ...r.ys.map((g, x) => r.bool[x] ? g.map((k) => k === null ? null : k * Sp + d[x]) : g)], h = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", p = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", m = { stroke: h, grid: { stroke: p, width: 1 }, ticks: { stroke: p, width: 1 } }, v = r.bool.some((g) => !g), f = {
      ...this.size(n),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, a)] } },
      axes: [
        { ...m, values: (g, x) => nh(x, (g.scales.x.max ?? 0) - (g.scales.x.min ?? 0), Yi()) },
        { ...m, scale: "y", show: v, size: 50 },
        { ...m, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (g, x) => x === null ? "" : new Date(x * 1e3).toLocaleString(Yi()) },
        ...this.keys.map((g, x) => ({
          label: this.labels[g] ?? g,
          scale: r.bool[x] ? "b" : "y",
          stroke: yr[x % yr.length],
          width: 1.6,
          paths: s.paths.stepped({ align: 1 }),
          value: (k, $, w, z) => z === null ? "–" : tn(r.bool[x] ? r.ys[x][z] === null ? null : r.ys[x][z] === 1 : r.ys[x][z])
        }))
      ],
      cursor: { drag: { x: !0, y: !1 }, points: { size: 6 } },
      legend: { live: !0 },
      hooks: {
        setCursor: [
          (g) => {
            const x = g.cursor.left ?? -1;
            if (this.hovering = x >= 0, x < 0) return;
            const k = g.posToVal(x, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(
              () => this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: k }, bubbles: !0, composed: !0 }))
            );
          }
        ],
        draw: [
          (g) => {
            if (this.hovering || !this.cursor) return;
            const x = g.valToPos(this.cursor, "x", !0);
            if (x < g.bbox.left || x > g.bbox.left + g.bbox.width) return;
            const k = g.ctx;
            k.save(), k.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63", k.setLineDash([4, 3]), k.lineWidth = 1.2 * devicePixelRatio, k.beginPath(), k.moveTo(x, g.bbox.top), k.lineTo(x, g.bbox.top + g.bbox.height), k.stroke(), k.restore();
          }
        ]
      }
    };
    this.plot = new s(f, u, n), this.plot.over.addEventListener("dblclick", () => {
      var g;
      return (g = this.plot) == null ? void 0 : g.setScale("x", { min: e.t0, max: e.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? y`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? y`<div class="box"></div>` : y`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
Ki.styles = Pt`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let ae = Ki;
xn([
  B({ attribute: !1 })
], ae.prototype, "result");
xn([
  B({ attribute: !1 })
], ae.prototype, "keys");
xn([
  B({ attribute: !1 })
], ae.prototype, "labels");
xn([
  B({ type: Number })
], ae.prototype, "cursor");
xn([
  T()
], ae.prototype, "loaded");
xn([
  T()
], ae.prototype, "failed");
St("yaac-trend", ae);
function Fa(i) {
  return i.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function Pi(i, t) {
  const e = new Set(t);
  if (!e.has(i)) return i;
  for (let n = 2; ; n++) if (!e.has(`${i}_${n}`)) return `${i}_${n}`;
}
function gr(i, t) {
  const e = structuredClone(i);
  return e.id = Pi(`${i.id}_copy`, t), e.name = l("{name} (copy)", { name: i.name || i.id }), e.rev = 0, e.enabled = !1, e;
}
const Ni = "yaac-plan";
function Mp(i, t) {
  const e = new Map(t.map((r) => [r.id, r])), n = [], s = /* @__PURE__ */ new Set(), o = (r) => {
    for (const a of r) {
      if (!_t(a.type)) continue;
      const c = a.type.slice(Se.length), d = e.get(c);
      !d || s.has(c) || (s.add(c), o(d.blocks), n.push(d));
    }
  };
  return o(i), n;
}
function Ep(i, t = []) {
  const { rev: e, enabled: n, ...s } = structuredClone(i);
  s.blocks = To(s.blocks);
  const o = Mp(i.blocks, t).map(({ id: r, name: a, desc: c, inputs: d, outputs: u, blocks: h, wires: p }) => ({ id: r, name: a, desc: c, inputs: d, outputs: u, blocks: To(h), wires: p }));
  return JSON.stringify({ kind: Ni, plan: s, ...o.length ? { types: o } : {} }, null, 2);
}
function Ap(i) {
  try {
    const t = JSON.parse(i);
    return (t == null ? void 0 : t.kind) !== Ni || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, blocks: vi(e.blocks), desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function vr(i, t) {
  const e = (n) => JSON.stringify([n.inputs, n.outputs, n.blocks, n.wires]);
  return e(i) === e(t);
}
function _p(i, t, e) {
  const n = (s) => {
    for (const o of s) {
      if (!_t(o.type)) continue;
      const r = e.get(o.type.slice(Se.length));
      r && (o.type = De(r));
    }
  };
  n(i.blocks);
  for (const s of t)
    n(s.blocks), s.id = e.get(s.id) ?? s.id;
}
function Op(i) {
  return `yaac_${Fa(i.id)}.json`;
}
function Cp(i, t) {
  let e;
  try {
    e = JSON.parse(i);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const n = e, s = n && typeof n == "object" && n.kind === Ni ? n.plan : n;
  if (!s || typeof s != "object" || !Array.isArray(s.blocks) || !Array.isArray(s.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = Fa(typeof s.id == "string" && s.id ? s.id : String(s.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 3 },
    ...s,
    blocks: vi(s.blocks),
    id: Pi(o, t),
    name: typeof s.name == "string" ? s.name : o,
    rev: 0,
    enabled: !1
  };
}
function Tp(i) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const n of i) {
    const s = String(((e = n.params) == null ? void 0 : e.entity_id) ?? "").trim();
    s.includes(".") && (t.get(s) ?? t.set(s, []).get(s)).push(n.id);
  }
  return t;
}
const Pp = (i) => i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function qa(i) {
  return [...i.message ?? [], i.exception ?? ""].join(`
`);
}
function Np(i, t) {
  const e = Tp(t);
  if (!e.size) return [];
  const n = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${Pp(o)}(?![\\w])`)]), s = [];
  for (const o of i) {
    const r = qa(o), a = n.filter(([, c]) => c.test(r)).map(([c]) => c);
    a.length && s.push({ entry: o, entities: a, blocks: [...new Set(a.flatMap((c) => e.get(c)))] });
  }
  return s.sort((o, r) => r.entry.timestamp - o.entry.timestamp);
}
function zp(i, t) {
  return i.filter((e) => e.entry.timestamp > t).length;
}
function Rp(i) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const n of i) {
    const s = n.entry.level.toUpperCase();
    (!e || t.indexOf(s) < t.indexOf(e)) && (e = s);
  }
  return e;
}
const Bp = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error"], Ka = 2e3;
function Zn(i, t, e = Ka) {
  if (!t.length) return i;
  const n = /* @__PURE__ */ new Map();
  for (const o of i) n.set(o.seq, o);
  for (const o of t) n.set(o.seq, o);
  const s = [...n.values()].sort((o, r) => o.seq - r.seq);
  return s.length > e ? s.slice(s.length - e) : s;
}
const Lp = { plan: "", entity: "", kinds: [] };
function Dp(i, t) {
  const e = new Set(t.kinds), n = [];
  for (let s = i.length - 1; s >= 0; s--) {
    const o = i[s];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || n.push(o);
  }
  return n;
}
function Ip(i) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const n of i)
    n.plan && t.add(n.plan), n.entity && e.add(n.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class jp {
  constructor(t = Ka) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = Zn([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = Zn(this.held, t.entries, this.max) : this.entries = Zn(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = Zn(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function Hp(i) {
  return i.kind === "write_failed" || i.kind === "block_error" || i.kind === "plan" && i.text.startsWith("error") ? "error" : i.kind === "write_blocked" || i.kind === "plan" && i.text.startsWith("fallback") ? "warning" : "";
}
function qt(i) {
  return i == null ? "–" : typeof i == "boolean" ? l(i ? "on" : "off") : String(typeof i == "number" ? Math.round(i * 1e3) / 1e3 : i);
}
function Up(i) {
  const t = i.indexOf(":"), e = t < 0 ? i : i.slice(0, t), n = t < 0 ? "" : i.slice(t + 1);
  switch (e) {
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
function br(i) {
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
function xr(i) {
  const t = i.indexOf(":"), e = t < 0 ? i : i.slice(0, t), n = t < 0 ? "" : i.slice(t + 1).trim(), o = {
    started: l("started"),
    stopped: l("stopped"),
    deleted: l("deleted"),
    promoted: l("now the last working version"),
    error: l("stopped with an error"),
    fallback: l("runs its last working version")
  }[e] ?? e;
  return n ? `${o}: ${n}` : o;
}
function Wp(i) {
  const t = `${qt(i.old)} → ${qt(i.new)}`, e = i.block ? i.port ? `${i.block}.${i.port}` : i.block : "";
  switch (i.kind) {
    case "write":
      return l("{entity}: {change}", { entity: i.entity, change: t });
    case "write_blocked":
      return l("{entity}: {value} not written (write protection)", { entity: i.entity, value: qt(i.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: i.entity, value: qt(i.new), error: i.text });
    case "hand":
      return i.new === null || i.new === void 0 ? l("{target}: manual mode off", { target: e }) : l("{target}: manual {value}", { target: e, value: qt(i.new) });
    case "force":
      return i.new === null || i.new === void 0 ? l("{target}: released", { target: e }) : l("{target}: forced to {value}", { target: e, value: qt(i.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: e, what: i.text, rev: qt(i.new) });
    case "plan":
      return i.new !== null && i.new !== void 0 ? `${xr(i.text)} (rev ${qt(i.new)})` : xr(i.text);
    case "save":
      return i.text === "type" ? l("block type {id} saved (rev {rev})", { id: i.block, rev: qt(i.new) }) : l("saved (rev {rev})", { rev: qt(i.new) });
    case "block_error":
      return l("{target}: {error}", { target: e, error: i.text });
    default:
      return i.text;
  }
}
function wr(i) {
  return i.plan ? { plan: i.plan, block: i.block ? i.block.split("/")[0] : "" } : null;
}
function ss(i) {
  const t = i.trim();
  return t === te ? "" : t;
}
function fs(i) {
  var t;
  return ((t = i.group) == null ? void 0 : t.trim()) || te;
}
function kr(i, t) {
  return fs(i) === (t.trim() || te) ? null : ss(t);
}
function Vp(i, t, e) {
  return !e.trim() || fs({ group: e }) === t ? [] : i.filter((n) => fs(n) === t).map((n) => n.id);
}
function $r(i) {
  var t, e;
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
    { action: "rename-group", label: "Rename group", disabled: i.group === te }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
const is = ["auto", "light", "dark"], Ga = "yaac-theme";
function Fp(i, t, e) {
  return i !== "auto" ? i : t ?? e ? "dark" : "light";
}
function qp(i) {
  return is[(is.indexOf(i) + 1) % is.length];
}
function Kp() {
  try {
    const i = localStorage.getItem(Ga);
    return is.includes(i) ? i : "auto";
  } catch {
    return "auto";
  }
}
function Gp(i) {
  try {
    localStorage.setItem(Ga, i);
  } catch {
  }
}
const Xp = Pt`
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
`, Jp = "0.19.0";
var Zp = Object.defineProperty, X = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Zp(t, e, s), s;
};
const Js = (i) => {
  var t;
  return !!((t = window.matchMedia) != null && t.call(window, i).matches);
}, An = "\0new", Yp = /* @__PURE__ */ new Set(), Zs = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function Yn(i) {
  return i ? i.status === "fallback" && i.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: i.fallback_rev })}
${Et(i.error ?? "")}` : Et(i.error ?? "") : "";
}
const Sr = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, Gi = class Gi extends Ct {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = Kp(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simStart = Ph(localStorage.getItem("yaac-simstart")), this.starting = null, this.simPending = null, this.onlinePending = null, this.btLimit = qd(localStorage.getItem("yaac-btlimit")), this.btScenario = "", this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.layout = Vo(window.innerWidth, window.innerHeight), this.navDrawer = !1, this.libDrawer = !1, this.toolMenu = null, this.locked = Wh(localStorage.getItem("yaac-lock"), Js("(pointer: coarse)"), Js("(any-pointer: fine)")), this.resizer = new ResizeObserver(() => this.measure()), this.onViewport = () => this.style.setProperty("--yaac-kb", `${Uh(window.innerHeight, window.visualViewport)}px`), this.navPress = null, this.dropSheet = "", this.navCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = Lp, this.evVersion = 0, this.tail = new jp(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate(), this.navDown = (e) => {
      var o, r, a;
      if (e.pointerType !== "touch" || (r = (o = e.target).closest) != null && r.call(o, "input")) return;
      const n = e.target, s = { timer: 0, x: e.clientX, y: e.clientY, fired: !1 };
      s.timer = window.setTimeout(() => {
        var c;
        this.navPress === s && (s.fired = !0, (c = navigator.vibrate) == null || c.call(navigator, 15), n.dispatchEvent(new MouseEvent("contextmenu", { bubbles: !0, composed: !0, cancelable: !0, clientX: s.x, clientY: s.y })));
      }, Ra), clearTimeout((a = this.navPress) == null ? void 0 : a.timer), this.navPress = s;
    }, this.navMove = (e) => {
      const n = this.navPress;
      n && !n.fired && hs({ x: n.x, y: n.y }, { x: e.clientX, y: e.clientY }) && (clearTimeout(n.timer), this.navPress = null);
    }, this.navUp = () => {
      const e = this.navPress;
      e && (clearTimeout(e.timer), e.fired ? window.setTimeout(() => this.navPress === e && (this.navPress = null), 600) : this.navPress = null);
    }, this.navClick = {
      handleEvent: (e) => {
        var n;
        (n = this.navPress) != null && n.fired && (this.navPress = null, e.preventDefault(), e.stopPropagation());
      },
      capture: !0
    }, this.drawerClick = {
      handleEvent: (e) => {
        var n, s, o;
        (n = this.navPress) != null && n.fired || (o = (s = e.target).closest) != null && o.call(s, ".sheet, .plan:not(.on)") && (this.navDrawer = !1);
      },
      capture: !0
    }, this.navNativeMenu = {
      handleEvent: (e) => {
        const n = this.navPress;
        if (n) {
          if (clearTimeout(n.timer), n.fired && e.isTrusted) {
            e.preventDefault(), e.stopPropagation();
            return;
          }
          e.isTrusted && (n.fired = !0);
        }
      },
      capture: !0
    };
  }
  get simStarting() {
    return this.starting === "sim";
  }
  connectedCallback() {
    var t, e;
    super.connectedCallback(), (t = this.media) == null || t.addEventListener("change", this.onMedia), this.logTimer = window.setInterval(() => void this.loadLog(), 3e4), this.resizer.observe(this), (e = window.visualViewport) == null || e.addEventListener("resize", this.onViewport);
  }
  measure() {
    if (!this.clientWidth) return;
    const t = Vo(this.clientWidth, this.clientHeight);
    (t.size !== this.layout.size || t.short !== this.layout.short || t.drawers !== this.layout.drawers) && (this.layout = t), t.drawers || (this.navDrawer = this.libDrawer = !1);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), clearInterval(this.logTimer), this.stopEvents(), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia), this.resizer.disconnect(), (e = window.visualViewport) == null || e.removeEventListener("resize", this.onViewport);
  }
  willUpdate(t) {
    var e, n, s, o;
    this.hass && al(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new Nl(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", Fp(this.themeMode, (s = (n = this.hass) == null ? void 0 : n.themes) == null ? void 0 : s.darkMode, !!((o = this.media) != null && o.matches))), this.setAttribute("layout", this.layout.size), this.toggleAttribute("short", this.layout.short), this.toggleAttribute("drawers", this.layout.drawers);
  }
  /** The edit lock is offered on small layouts and touch screens only (a desktop never sees it). */
  get lockable() {
    return this.layout.size !== "full" || Js("(pointer: coarse)");
  }
  toggleLock() {
    this.locked = !this.locked, localStorage.setItem("yaac-lock", this.locked ? "1" : "0"), this.notify(this.locked ? l("View only: tap shows, drag pans") : l("Editing unlocked"));
  }
  /** HA menu button (opens the HA sidebar on a phone); a plain button if HA's element is not loaded. */
  renderMenuButton() {
    var t;
    return !this.narrow && ((t = this.hass) == null ? void 0 : t.dockedSidebar) !== "always_hidden" ? "" : customElements.get("ha-menu-button") ? y`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>` : y`<button class="hamenu" title=${l("Menu")}
      @click=${() => this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }))}>${J("menu", 20)}</button>`;
  }
  toolState() {
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id;
    return {
      editor: !!t,
      online: !!this.live || !!this.backtest || !!this.revView,
      typeEdit: !!this.typeEdit,
      saved: this.plans.some((n) => n.id === e),
      canUndo: !!(t != null && t.history.canUndo),
      canRedo: !!(t != null && t.history.canRedo),
      single: !!(t != null && t.singleBlock),
      selection: (t == null ? void 0 : t.selection.size) ?? 0,
      theme: Sr[this.themeMode]
    };
  }
  openToolMenu(t) {
    const e = t.currentTarget.getBoundingClientRect();
    this.toolMenu = this.toolMenu ? null : { x: Math.max(8, Math.min(e.right - 230, window.innerWidth - 238)), y: e.bottom + 4 };
  }
  toolAction(t) {
    const e = this.editor;
    this.toolMenu = null, t === "new" ? this.newPlan() : t === "duplicate" ? this.duplicate() : t === "export" ? this.exportCurrent() : t === "import" ? this.importFile() : t === "delete" ? this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent() : t === "settings" ? this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" } : t === "versions" ? this.dialog = { kind: "history" } : t === "undo" ? e == null || e.undo() : t === "redo" ? e == null || e.redo() : t === "properties" ? this.editBlock((e == null ? void 0 : e.singleBlock) ?? null) : t === "arrange" ? this.arrange() : t === "snippet" ? this.saveSnippet() : t === "deleteSelection" ? e == null || e.deleteSelection() : t === "theme" && this.toggleTheme();
  }
  renderToolMenu() {
    const t = this.toolMenu;
    if (!t) return "";
    const e = (n) => {
      n.preventDefault(), this.toolMenu = null;
    };
    return y`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu tools" role="menu" style="left:${t.x}px;top:${t.y}px;max-height:calc(100dvh - ${t.y + 8}px)"
        @keydown=${(n) => n.key === "Escape" && e(n)}>
        ${Ih(this.toolState()).map(
      (n) => n ? y`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => this.toolAction(n.action)}>${l(n.label)}</button>` : y`<hr />`
    )}
      </div>`;
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = Qi(this.catalog);
    for (const n of this.catalog) (t = this.editor) == null || t.model.catalog.set(n.type, n);
    (e = this.editor) == null || e.syncStale(), this.snippets = _s(this.snippets);
  }
  toggleTheme() {
    this.themeMode = qp(this.themeMode), Gp(this.themeMode);
  }
  async init() {
    try {
      this.catalog = Qi(await this.api.catalog()), this.loadCodePolicy(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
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
      this.snippets = _s(await this.api.snippets());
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
    this.catalog = Jc(this.catalog, this.blockTypes);
    const t = (e = this.editor) == null ? void 0 : e.model.catalog;
    if (t) {
      for (const n of [...t.keys()]) _t(n) && t.delete(n);
      for (const n of this.catalog) _t(n.type) && t.set(n.type, n);
      this.editor.syncStale(), this.requestUpdate();
    }
  }
  /** Save the selected blocks as a snippet (same name = overwrite after confirm). */
  async saveSnippet() {
    var r;
    const t = this.editor, e = (t == null ? void 0 : t.selection.list()) ?? [];
    if (!t || !e.length) return this.notify(l("Select blocks first"), "error");
    const n = (r = prompt(l("Snippet from {n} blocks – name:", { n: e.length }), "")) == null ? void 0 : r.trim();
    if (!n) return;
    const s = this.snippets.find((a) => !a.builtin && a.name.toLowerCase() === n.toLowerCase());
    if (s && !confirm(l("Overwrite snippet “{name}”?", { name: s.name }))) return;
    const o = np(t.model, e, n, (s == null ? void 0 : s.id) ?? sp(n, this.snippets.map((a) => a.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = _s(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: n }));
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
    const s = e.map((r) => n.model.block(r)).filter((r) => r !== void 0), o = ud(s, n.model.catalog);
    this.notify(
      o ? l("Snippet “{name}” inserted – pick entities for {n} marked blocks", { name: t, n: o }) : l("Snippet “{name}” inserted – wire its inputs/outputs", { name: t })
    );
  }
  async deleteSnippet(t) {
    const e = this.snippets.find((n) => n.id === t);
    if (!(!e || !confirm(l("Delete snippet “{name}” permanently?", { name: e.name }))))
      try {
        await this.api.deleteSnippet(t), this.snippets = await this.api.snippets();
      } catch (n) {
        this.fail(n);
      }
  }
  /** Click on a reference target label: open the counterpart (another sheet or plan). */
  async jumpRef(t) {
    const e = this.editor, n = e && Br(e.refs, e.model.plan).get(t), s = n == null ? void 0 : n.targets[0];
    if (!e || !s) return this.notify(l("No counterpart for this reference"), "error");
    if (s.plan_id !== e.model.plan.id && e.history.dirty && !this.live)
      return this.notify(l("Unsaved changes: save first"), "error");
    await this.gotoSheet(s.plan_id, s.sheet, s.block_id);
  }
  setEditor(t) {
    var e;
    this.typeEdit = null, this.closeRevision(), this.stopLive(), (e = this.unsub) == null || e.call(this), this.dialog = null, t.serverRefs = this.refs;
    try {
      t.history.persist(new ol(t.model.plan.id, localStorage));
    } catch {
    }
    this.editor = t, this.unsub = t.onChange(() => this.requestUpdate(), !1), this.updateComplete.then(() => {
      var n;
      return (n = this.canvas) == null ? void 0 : n.fit();
    });
  }
  async open(t) {
    var s;
    if ((s = this.editor) != null && s.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const e = await this.api.getPlan(t), n = !!this.live && !this.sim;
    this.setEditor(new he(e, _e(this.catalog))), this.notify(""), n && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var n;
    (n = this.editor) != null && n.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new he(t, _e(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(gr(t.model.toJSON(), this.plans.map((e) => e.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([Ep(t, this.blockTypes)], { type: "application/json" })), n = document.createElement("a");
    n.href = e, n.download = Op(t), n.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var n;
      const e = (n = t.files) == null ? void 0 : n[0];
      if (e)
        try {
          const s = await e.text(), o = Cp(s, this.plans.map((u) => u.id)), r = Ap(s), a = await this.importTypes(o, r), c = Oo(o.blocks, r), d = a ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: a }) : l("“{name}” imported – save to create it", { name: o.name });
          this.loadUnsaved(o, c.length ? `${d}. ${l("Contains Python code blocks ({ids}) – read their code before you enable the plan.", { ids: c.join(", ") })}` : d);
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
      const c = n.get(a.id), d = this.blockTypes.find((u) => u.id.startsWith(`${a.id}_`) && /^\d+$/.test(u.id.slice(a.id.length + 1)) && vr(u, a));
      if (!c) r.push(a);
      else {
        if (vr(c, a)) continue;
        if (d) o.set(a.id, d.id);
        else {
          const u = Pi(a.id, s);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: a.name, id: a.id, copy: u })
          ) && (s.add(u), o.set(a.id, u), r.push(a));
        }
      }
    }
    _p(t, e, o);
    for (const a of r) await this.api.saveType(a, null);
    return r.length && await this.loadTypes(), r.length;
  }
  async deleteCurrent() {
    const t = this.editor;
    if (!t) return;
    const e = t.model.plan.id, n = this.plans.some((s) => s.id === e);
    if (confirm(n ? l("Delete plan “{name}”? It can be restored from “Deleted plans”.", { name: t.model.plan.name || e }) : l("Discard unsaved plan?")))
      try {
        n && await this.api.deletePlan(e), t.history.markSaved(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan(), this.notify(n ? l("Plan deleted") : "");
      } catch (s) {
        this.fail(s);
      }
  }
  newPlan(t = "") {
    var s;
    if ((s = this.editor) != null && s.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const e = `plan_${Date.now().toString(36)}`, n = Ir(e, l("New plan"));
    t && (n.group = t), this.setEditor(new he(n, _e(this.catalog)));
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
          s ? l("Saved (revision {rev}), {n} linked references renamed in other plans", { rev: n.rev, n: s }) : l("Saved (revision {rev})", { rev: n.rev })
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
        const n = await this.api.planRevision(e.model.plan.id, t);
        this.closeRevision(), (this.live || this.backtest) && this.stopLive();
        const s = new he(n.plan, _e(this.catalog));
        s.serverRefs = this.refs;
        const o = s.onChange(() => this.requestUpdate(), !1);
        this.revView = { info: n, editor: s, changes: Iu(n.plan, e.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
      } catch (n) {
        this.fail(n);
      }
  }
  closeRevision() {
    this.revView && (this.revView.unsub(), this.revView = null, this.fitSoon());
  }
  /** Restore revision ``rev`` of the open plan as a new revision (it keeps running or stopped as it is). */
  async restoreRevision(t) {
    const e = this.editor;
    if (!e) return;
    const n = e.model.plan.id, s = e.model.plan.name || n;
    if (confirm(l("Restore revision {rev} of “{name}”? It is saved as a new revision; the current version stays in the history.", { rev: t, name: s })) && !(e.history.dirty && !confirm(l("Discard unsaved changes?"))))
      try {
        const o = await this.api.restorePlan(n, t, e.model.plan.rev);
        e.history.markSaved(), this.setEditor(new he(o.plan, _e(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: t, next: o.rev }));
      } catch (o) {
        this.fail(o);
      }
  }
  /** Bring a deleted plan back (its last revision, disabled) and open it. */
  async restoreDeleted(t) {
    var e, n;
    if (confirm(l("Restore deleted plan “{name}” (revision {rev})? It comes back disabled.", { name: t.name, rev: t.rev })) && !((e = this.editor) != null && e.history.dirty && !confirm(l("Discard unsaved changes?"))))
      try {
        const s = await this.api.restorePlan(t.id);
        (n = this.editor) == null || n.history.markSaved(), await this.refresh(), this.setEditor(new he(s.plan, _e(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: s.name || t.id, rev: s.rev }));
      } catch (s) {
        this.fail(s);
      }
  }
  /** Banner of a shown revision: read only, what differs from the current plan, restore and close. */
  renderRevBar() {
    const t = this.revView;
    if (!t) return "";
    const e = t.info;
    return y`<div class="crumbs revbar">
      <b>${l("Revision {rev} — read only", { rev: e.rev })}</b>
      <span class="ro">${ps(e.ts)}${e.user ? ` · ${e.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${ju(t.changes)}</span>
      <button class="txt" @click=${() => this.restoreRevision(e.rev)}>${l("Restore")}</button>
      <button class="txt" @click=${() => this.dialog = { kind: "history" }}>${l("Versions")}</button>
      <button title=${l("Close (Esc)")} @click=${() => this.closeRevision()}>×</button>
    </div>`;
  }
  planName(t) {
    var e;
    return ((e = this.plans.find((n) => n.id === t)) == null ? void 0 : e.name) || t;
  }
  /** Open block type ``id`` in the editor as its own sheet. */
  async openType(t) {
    var s, o, r;
    if (((s = this.typeEdit) == null ? void 0 : s.id) === t || (o = this.editor) != null && o.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const e = this.blockTypes.find((a) => a.id === t);
    if (!e) return this.notify(l("Unknown block type {id}", { id: t }), "error");
    this.setEditor(new he(Ua(e), _e(this.catalog))), this.typeEdit = e;
    const n = ((r = e.used_by) == null ? void 0 : r.plans.length) ?? 0;
    this.notify(
      n === 1 ? l("Editing block type “{name}” – saving changes the plan that uses it", { name: e.name }) : n ? l("Editing block type “{name}” – saving changes {n} plans that use it", { name: e.name, n }) : ""
    );
  }
  /** Save the open type sheet; a change that breaks plans or types is only saved after confirming. */
  async saveTypeSheet() {
    var o;
    const t = this.editor, e = this.typeEdit;
    if (!t || !e) return;
    const { type: n, problems: s } = Yu(t.model.plan, t.model.catalog, e);
    if (s.length) return this.notify(s.join(" · "), "error");
    try {
      let r;
      try {
        r = await this.api.saveType(n, e.rev);
      } catch (c) {
        if (!(c instanceof sn) || c.code !== "type_impact" || !c.impact) throw c;
        const d = Qu(c.impact, (h) => this.planName(h)), u = `${l("This change breaks:")}
${d}

${l("Save anyway? Plans that no longer run keep running their last working version.")}`;
        if (!confirm(u)) return;
        r = await this.api.saveType(n, e.rev, !0);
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
    const n = this.editor;
    if (!n) return;
    const { type: s, problems: o } = ir(n.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(s, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: r, id: a } = Xu(n.model, t, s);
        n.history.run(r), n.selection.set([a]);
      }
      this.notify(
        e.replace ? l("Block type “{name}” saved – the area is now one block, save the plan to keep it", { name: s.name }) : l("Block type “{name}” saved – it is in the library under “My blocks”", { name: s.name })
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
        const { ports: o, used_by: r, ...a } = n, c = await this.api.saveType({ ...a, name: e.name, desc: e.desc }, n.rev);
        this.closeDialog(), await this.refresh(), ((s = this.typeEdit) == null ? void 0 : s.id) === t && this.editor && (this.typeEdit = { ...this.typeEdit, name: c.name, desc: c.desc, rev: c.rev }, this.editor.model.plan.name = c.name, this.editor.model.plan.rev = c.rev), this.notify(l("Block type “{name}” saved", { name: c.name }));
      } catch (o) {
        this.fail(o);
      }
  }
  /** Delete a block type that nothing uses. */
  async deleteType(t) {
    var s, o, r, a;
    const e = this.blockTypes.find((c) => c.id === t);
    if (!e) return;
    const n = [...(((s = e.used_by) == null ? void 0 : s.plans) ?? []).map((c) => this.planName(c)), ...((o = e.used_by) == null ? void 0 : o.types) ?? []];
    if (n.length) return this.notify(l("“{name}” is used by {list} – remove its blocks there first", { name: e.name, list: n.join(", ") }), "error");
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
    for (const n of new Set(t.map((s) => s.plan_id))) {
      const s = await this.api.getPlan(n), o = Vl(s, t.filter((r) => r.plan_id === n));
      o && await this.api.savePlan(s, s.rev ?? 0), e += o;
    }
    return e;
  }
  /** Switch to online mode: subscribe to live values of the saved plan. */
  async goOnline() {
    const t = this.editor;
    if (!t || this.live && !this.sim) return;
    const e = t.model.plan.id;
    if (!this.plans.some((o) => o.id === e)) return this.notify(l("Save the plan first"), "error");
    (this.sim || this.simPending) && this.stopLive(), this.closeRevision();
    const n = new bs(), s = {};
    this.dialog = null, this.onlinePending = s, this.starting = "online";
    try {
      const o = await this.api.subscribeLive(e, (r) => {
        n.apply(r), this.live === n && (this.liveVersion = n.version, n.deleted && (this.stopLive(), this.notify(l("Plan was deleted"), "error")));
      });
      if (this.onlinePending !== s || this.editor !== t || this.sim || this.backtest) return o();
      this.liveUnsub = o, this.live = n, this.liveVersion = n.version, t.history.dirty ? this.notify(l("Unsaved changes: live values show the saved version"), "error") : n.status === "fallback" ? this.notify(l("This version does not run – live values of the last working version"), "error") : n.status !== "running" && this.notify(l("Plan is not running – no live values"));
    } catch (o) {
      this.onlinePending === s && this.fail(o);
    } finally {
      this.onlinePending === s && (this.onlinePending = null, this.starting === "online" && (this.starting = null));
    }
  }
  stopLive() {
    var t, e;
    (t = this.liveUnsub) == null || t.call(this), this.liveUnsub = void 0, (e = this.simUnsub) == null || e.call(this), this.simUnsub = void 0, clearInterval(this.simAlive), this.simAlive = void 0, this.sim = null, this.simPending = null, this.onlinePending = null, this.starting = null, this.live = void 0, this.drill = [], this.backtest = null;
  }
  /** Simulation: run the shown plan (also unsaved) in a sandbox from the current HA states or a past
   * point of the history (played forward), as chosen in the simulation bar. Writes nothing. */
  async goSim() {
    const t = this.editor;
    if (!t || this.sim || this.simStarting) return;
    const e = this.chosenStart();
    e && ((this.live || this.backtest || this.onlinePending) && this.stopLive(), this.closeRevision(), this.dialog = null, await this.openSim(t, e));
  }
  /** The start chosen in the simulation bar; null (with a message) when it cannot be used. */
  chosenStart() {
    const t = zh(this.simStart, Date.now() / 1e3);
    return "error" in t ? (this.notify(t.error, "error"), null) : t.start;
  }
  setSimStart(t) {
    this.simStart = { ...this.simStart, ...t }, localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }
  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  async openSim(t, e) {
    var u, h;
    const n = new Th(), s = {}, o = this.sim;
    this.simPending = s, this.starting = "sim";
    const r = e === "now" ? Nh(this.simStart, this.planRunning(t)) : "fresh", a = Ks(t.model.plan, this.simStart.scenario), c = { plan: t.model.plan, start: e, states: r, speed: 1, playing: !0, ...a ? { scenario: a } : {} }, d = (p) => {
      var b, g, x, k;
      const m = (b = n.info) == null ? void 0 : b.error, v = ((g = n.info) == null ? void 0 : g.block_errors) ?? 0;
      if (n.apply(p), this.sim !== n) return;
      this.liveVersion = n.version, this.requestUpdate();
      const f = (x = n.info) == null ? void 0 : x.last_block_error;
      p.ended ? (this.stopLive(), this.notify(p.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : (k = n.info) != null && k.error && !m ? this.notify(`${l("Simulation stopped with an error")}: ${Et(n.info.error)}`, "error") : !v && f && this.notify(_i(f), "error");
    };
    try {
      let p;
      try {
        p = await this.api.subscribeSim(c, d);
      } catch (v) {
        if (!(v instanceof sn && v.code === "too_many_sessions" && o && this.sim === o)) throw v;
        if ((u = this.simUnsub) == null || u.call(this), this.simUnsub = void 0, this.simPending !== s) return;
        p = await this.api.subscribeSim(c, d);
      }
      const m = this.backtest || this.live && this.live !== (o == null ? void 0 : o.live);
      if (this.simPending !== s || this.editor !== t || m) return p();
      (h = this.simUnsub) == null || h.call(this), this.simUnsub = p, this.sim = n, clearInterval(this.simAlive), this.simAlive = setInterval(() => {
        const v = this.sim;
        v && _h(v, document.visibilityState === "visible") && this.api.simControl(v.session, { action: "keepalive" }).catch(() => {
        });
      }, Ah), this.live = n.live, this.drill = [], this.liveVersion = n.version, n.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: n.missing.join(", ") }), "error");
    } catch (p) {
      this.simPending === s && this.fail(p);
    } finally {
      this.simPending === s && (this.simPending = null, this.starting === "sim" && (this.starting = null), this.sim === o && o && !this.simUnsub && this.stopLive());
    }
  }
  /** The plan shown in ``ed`` runs in Home Assistant (as saved). */
  planRunning(t) {
    var e;
    return ((e = this.plans.find((n) => n.id === t.model.plan.id)) == null ? void 0 : e.status) === "running";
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
  /** End the running simulation and start it again from the chosen start (now or a history point). */
  async restartSim() {
    const t = this.editor;
    if (!t || this.simStarting) return;
    const e = this.chosenStart();
    e && await this.openSim(t, e);
  }
  /** Test signals of the inputs changed in the dialog: one undo step; the simulation follows at once, a backtest runs again. */
  async applySignals(t) {
    const e = this.editor;
    if (this.closeDialog(), !e) return;
    const n = e.setSignals(t);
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
  scenarioSelect(t, e, n = !1) {
    const s = this.editor, o = s ? en(s.model.plan) : [];
    if (!o.length) return "";
    const r = s ? Ks(s.model.plan, t) : "";
    return y`<select title=${l("Scenario: hand changes applied at their time after the start")} ?disabled=${n}
      @change=${(a) => e(a.target.value)}>
      <option value="" ?selected=${!r}>${l("Scenario: none")}</option>
      ${o.map((a) => y`<option value=${a.name} title=${La(a)} ?selected=${a.name === r}>${l("Scenario: {name}", { name: a.name })}</option>`)}
    </select>`;
  }
  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  async saveScenario(t) {
    const e = this.editor, n = this.sim;
    if (!(!e || !(n != null && n.session)))
      try {
        const s = await this.api.simScenario(n.session);
        if (this.editor !== e) return;
        e.setScenarios(Pu(en(e.model.plan), t, s.overrides)), this.closeDialog(), this.requestUpdate(), s.full ? this.notify(l("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name: t, n: s.overrides.length }), "error") : this.notify(l("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name: t, n: s.overrides.length }));
      } catch (s) {
        this.fail(s);
      }
  }
  deleteScenario(t) {
    const e = this.editor;
    e && (e.setScenarios(Nu(en(e.model.plan), t)), this.requestUpdate());
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const t = this.editor;
    if (!t) return "";
    const e = Object.entries(si(t.model.plan)), n = e.length, s = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...e.map(([o, r]) => `${o}: ${fh(r)}`)];
    return y`<button class=${n ? "on" : ""} title=${s.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${n ? ` (${n})` : ""}</button>`;
  }
  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  simNotes(t) {
    const e = t.stillMissing(), n = Object.entries(t.assumed), s = [l("Inputs not fed from Home Assistant:"), ...n.map(([o, r]) => `${o}: ${Uo(r)}`)].join(`
`);
    return y`${e.length ? y`<span class="chip warn" title=${l("Click an input to set its value")}>${J("warning", 12)} ${l("No start value: {ids}", { ids: e.join(", ") })}</span>` : ""}
    ${n.length ? y`<span class="chip" title=${s}>${l("Assumed inputs: {n}", { n: n.length })}</span>` : ""}
    ${t.pastHistory && t.historyEnd !== null ? y`<span class="chip warn" title=${l("The recorded history ends at {time}: the inputs hold their last value since", { time: oi(t.historyEnd) })}>${l("History over")}</span>` : ""}`;
  }
  /** Block states at the start: fresh or taken over from the running plan (start from now only). */
  statesSelect() {
    const t = this.editor, e = !!t && this.simStart.from === "now" && this.planRunning(t), n = l("Block states (timers, counters, latches, ...) at the start: fresh, or where the running plan is now"), s = e && this.simStart.states === "live";
    return y`<select title=${e ? n : `${n}
${l("Only for a start from now while the plan is running")}`} ?disabled=${!e}
      @change=${(o) => this.setSimStart({ states: o.target.value })}>
      <option value="fresh" ?selected=${!s}>${l("States: fresh")}</option>
      <option value="live" ?selected=${s}>${l("States: from the running plan")}</option>
    </select>`;
  }
  renderSimBar() {
    const t = this.sim, e = t == null ? void 0 : t.info;
    if (!t || !e) return "";
    const n = !t.active;
    return y`<div class="sim-bar">
      ${e.playing ? y`<button title=${l("Pause")} ?disabled=${n} @click=${() => this.simControl({ action: "pause" })}>${J("pause", 14)}</button>` : y`<button title=${l("Play")} ?disabled=${n} @click=${() => this.simControl({ action: "play" })}>${J("play", 14)}</button>`}
      <button title=${l("Step: to the next timer or input change")} ?disabled=${n} @click=${() => this.simControl({ action: "step" })}>${J("step", 14)}</button>
      <span class="sep"></span>
      ${wh.map(
      (s) => y`<button class=${e.speed === s ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: s })}
          @click=${() => this.simControl({ action: "speed", speed: s })}>${s}×</button>`
    )}
      <span class="sep"></span>
      ${kh.map(
      (s) => y`<button title=${l("Jump ahead (clicks while a jump runs add up)")} ?disabled=${n || !Sh(e)} @click=${() => this.simControl({ action: "jump", seconds: s.s })}>${l(s.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${oi(e.now)}</span>
      <span class="muted">${t.elapsed()}</span>
      ${e.target !== null ? y`<span class="muted" title=${l("Simulated time still to run")}>${l("Running…")} ${$h(e)}</span>` : ""}
      ${e.slow ? y`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${e.done && !e.error ? y`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${e.error ? y`<span class="chip warn" title=${Et(e.error)}>${J("warning", 12)} ${l("Error")}</span>` : ""}
      ${((s) => s ? y`<span class="chip warn" title=${s.title}>${J("warning", 12)} ${s.label}</span>` : "")(Eh(e))}
      ${this.simNotes(t)}
      ${e.overrides_full ? y`<span class="chip warn" title=${l("A scenario saved from this simulation misses the later hand changes")}>${l("Only the first 1000 hand changes recorded")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${l("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => this.dialog = { kind: "scenarios" }}>${l("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(s) => {
      const o = s.target.value;
      this.setSimStart(o === "history" && !this.simStart.at ? { from: o, at: Us(Date.now() / 1e3 - 86400) } : { from: o });
    }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history" ? y`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${Us(Date.now() / 1e3 - ln)} max=${Us(Date.now() / 1e3)} @change=${(s) => this.setSimStart({ at: s.target.value })} />` : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (s) => this.setSimStart({ scenario: s }))}
      <button title=${l("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${l("Restart")}</button>
      ${this.simStarting ? y`<span class="muted">${l("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${Oh(e)}>${l("Writes")}: ${t.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${J("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(t = ((e) => (e = this.backtest) == null ? void 0 : e.range)() ?? "24 h") {
    var c;
    const n = this.editor;
    if (!n) return;
    this.live && this.stopLive(), this.closeRevision();
    const s = ((c = jo.find((d) => d.id === t)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), r = this.backtest, a = { range: t, loading: !0, keys: (r == null ? void 0 : r.keys) ?? [], cursor: o, result: r == null ? void 0 : r.result };
    this.backtest = a, this.dialog = null;
    try {
      const d = n.model.plan, u = Ks(d, this.btScenario), h = await this.api.replay({ plan: d, t0: o - s, t1: o, points: 1500, max_seconds: this.btLimit, ...u ? { scenario: u } : {} });
      if (this.backtest !== a || this.editor !== n) return;
      const p = a.keys.length ? a.keys.filter((v) => v in h.series) : Yd(d, h);
      this.backtest = { ...a, loading: !1, result: h, keys: p, live: Ho(h, o) }, this.liveVersion++;
      const m = Mh(h);
      h.error ? this.notify(`${l("Backtest stopped with an error")}: ${Et(h.error)}`, "error") : h.truncated && h.t_end ? this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(h.t_end), s: this.btLimit }), "error") : m && this.notify(m, "error");
    } catch (d) {
      this.backtest === a && (this.backtest = { ...a, loading: !1 }), this.fail(d);
    }
  }
  setLimit(t) {
    this.btLimit = t, localStorage.setItem("yaac-btlimit", String(t));
  }
  setCursor(t) {
    const e = this.backtest;
    e != null && e.result && (this.backtest = { ...e, cursor: t, live: Ho(e.result, t) }, this.liveVersion++);
  }
  pickPort(t, e, n) {
    const s = this.backtest, o = this.editor;
    if (!(s != null && s.result) || !o) return;
    const r = Qd(o.model.plan, t, e, n);
    if (!(r in s.result.series)) return this.notify(l("No values recorded for {key}", { key: r }), "error");
    if (!Ca(s.result.series[r]) && !s.keys.includes(r))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: r }));
    this.backtest = { ...s, keys: th(s.keys, r) };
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
    e != null && e.missing.length && n.push(l("No history: {ids}", { ids: e.missing.join(", ") }));
    for (const [r, a] of Object.entries((e == null ? void 0 : e.assumed) ?? {})) n.push(`${r}: ${Uo(a)}`);
    const o = Object.keys((e == null ? void 0 : e.writes) ?? {}).map((r) => `${r}: ${sh(e, r)}`).join(" · ");
    return y`<div class="trend">
      <div class="trend-bar">
        ${jo.map(
      (r) => y`<button class=${t.range === r.id ? "on" : ""} ?disabled=${t.loading} @click=${() => this.goBacktest(r.id)}>${r.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${t.loading} @click=${() => this.goBacktest()}>${J("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${t.loading}
          @change=${(r) => this.setLimit(Number(r.target.value))}>
          ${Oa.map((r) => y`<option value=${r} ?selected=${r === this.btLimit}>${l("max. {s} s", { s: r })}</option>`)}
        </select>
        ${this.signalButton()}
        ${this.scenarioSelect(this.btScenario, (r) => {
      this.btScenario = r, this.goBacktest();
    }, t.loading)}
        ${t.loading ? y`<span class="muted">${l("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${e ? y`<span class="muted" title=${l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${o || "–"}</span>` : ""}
        ${n.length ? y`<span class="chip warn" title=${n.join(`
`)}>${J("warning", 12)} ${n.length}</span>` : ""}
      </div>
      <yaac-trend .result=${e} .keys=${t.keys} .labels=${this.trendLabels(t.keys)} .cursor=${t.cursor}
        @yaac-cursor=${(r) => this.setCursor(r.detail.t)}></yaac-trend>
    </div>`;
  }
  /** Online: open the inside of instance ``id`` of the shown sheet (read-only, live values). */
  drillInto(t) {
    var u;
    const e = ((u = this.drill.at(-1)) == null ? void 0 : u.editor) ?? this.editor, n = e == null ? void 0 : e.model.block(t);
    if (!this.live || !e || !n || !_t(n.type)) return;
    const s = this.blockTypes.find((h) => De(h.id) === n.type);
    if (!s) return this.notify(l("Block type {id} not found", { id: n.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, r = new Set(e.model.plan.wires.filter((h) => h.to[0] === t).map((h) => h.to[1])), { plan: a, fed: c } = Zu(s, n, r), d = new he(a, new Map(this.editor.model.catalog));
    this.drill = [...this.drill, { id: o, name: s.name, editor: d, fed: c }], this.updateComplete.then(() => {
      var h;
      return (h = this.canvas) == null ? void 0 : h.fit();
    });
  }
  /** Live state of the shown drill level (recomputed when the live state changes). */
  drillLive() {
    const t = this.drill.at(-1), e = this.live;
    if (!t || !e) return e;
    const n = this.scoped;
    if (n && n.live === e && n.prefix === t.id && n.version === e.version) return n.view;
    const s = t.editor.model.plan.blocks.filter((r) => _t(r.type)).map((r) => {
      var a;
      return { id: r.id, outputs: ((a = this.blockTypes.find((c) => De(c.id) === r.type)) == null ? void 0 : a.outputs) ?? [] };
    }), o = Wd(e, t.id, s);
    return this.scoped = { live: e, prefix: t.id, version: e.version, view: o }, o;
  }
  renderCrumbs() {
    if (!this.drill.length) return "";
    const t = this.editor;
    return y`<div class="crumbs">
      <a @click=${() => this.drill = []}>${t.model.plan.name || t.model.plan.id}</a>
      ${this.drill.map((e, n) => y`<span>›</span>${n === this.drill.length - 1 ? y`<b title=${e.id}>${e.id.split("/").at(-1)} (${e.name})</b>` : y`<a title=${e.id} @click=${() => this.drill = this.drill.slice(0, n + 1)}>${e.id.split("/").at(-1)} (${e.name})</a>`}`)}
      <span class="ro">${l("read-only")}</span>
      <button title=${l("Back (Esc)")} @click=${() => this.drill = this.drill.slice(0, -1)}>×</button>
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
          const d = await this.api.simSet(r.session, Ch((o = s.model.block(t)) == null ? void 0 : o.type, t, e, n));
          r.setInfo(d.sim), a = d.forces;
        } else a = await this.api.force(s.model.plan.id, t, e, n);
        const c = this.live;
        if (!c) return;
        c.apply({ forces: a, removed: { forces: [...c.forces.keys()].filter((d) => !(d in a)) } }), this.liveVersion = c.version;
      } catch (r) {
        this.fail(r);
      }
  }
  /** Persisted manual mode from the online popup; updates the local plan without dirtying it. */
  async setHand(t, e, n) {
    var o, r, a;
    const s = this.editor;
    if (!(!s || this.sim)) {
      if (s.history.dirty) return this.notify(l("Save first: manual mode changes the saved plan"), "error");
      try {
        const c = await this.api.hand(s.model.plan.id, t, e, n), d = s.model.block(t);
        if (s.model.plan.rev = c.rev, d) {
          const u = { ...d.hand };
          c.hand ? u[e] = c.hand : delete u[e], Object.keys(u).length ? d.hand = u : delete d.hand;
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
          await this.api.simSet(this.sim.session, { action: "set_params", block_id: t, params: n.params }), this.notify(l("{id}: applied in the simulation (save to keep it)", { id: t }));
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
        e.model.plan.rev = s.rev, e.history.markSaved(), this.notify(s.live ? l("{id}: applied (live)", { id: t }) : l("{id}: applied, plan restarted", { id: t })), await this.refresh();
      } catch (s) {
        e.undo(), e.history.markSaved(), this.fail(s);
      }
      this.requestUpdate();
    }
  }
  editBlock(t) {
    var e, n;
    if (this.live && !this.sim && ((e = this.editor) != null && e.history.dirty))
      return this.notify(l("Unsaved changes: switch to edit mode and save first"), "error");
    t && ((n = this.editor) != null && n.model.block(t)) && (this.dialog = { kind: "block", id: t });
  }
  closeDialog() {
    var t;
    this.dialog = null, (t = this.canvas) == null || t.focus();
  }
  renderDialog() {
    var a, c, d, u, h;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "history")
      return y`<yaac-history-dialog .api=${this.api} .planId=${t.model.plan.id} .planName=${t.model.plan.name}
        .viewing=${((a = this.revView) == null ? void 0 : a.info.rev) ?? 0}
        @close=${() => this.closeDialog()}
        @show=${(p) => void this.showRevision(p.detail.rev)}
        @restore=${(p) => void this.restoreRevision(p.detail.rev)}></yaac-history-dialog>`;
    if (e.kind === "refRename")
      return y`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(p) => {
        const m = p.detail.map((v) => ({ plan_id: v.plan_id, block_id: v.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, m), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "signals")
      return y`<yaac-signal-dialog .inputs=${ch(t.model.plan, t.model.catalog)} .signals=${si(t.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(p) => this.applySignals(p.detail)}></yaac-signal-dialog>`;
    if (e.kind === "scenarios")
      return y`<yaac-scenario-dialog .scenarios=${en(t.model.plan)} ?canSave=${!!((c = this.sim) != null && c.session) && !this.sim.ended}
        @close=${() => this.closeDialog()}
        @save=${(p) => void this.saveScenario(p.detail.name)}
        @delete=${(p) => this.deleteScenario(p.detail.name)}></yaac-scenario-dialog>`;
    if (e.kind === "plan")
      return y`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((p) => p.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((p) => p.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(p) => {
        t.setPlanSettings(p.detail), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const p = t.model.block(e.frame), m = ((p == null ? void 0 : p.comment) ?? "").split(/\r?\n/)[0].trim();
      return y`<yaac-type-dialog mode="area" .typeName=${m} .taken=${this.blockTypes.map((v) => v.id)}
        .problems=${(v) => ir(t.model, e.frame, v).problems}
        @close=${() => this.closeDialog()}
        @apply=${(v) => this.saveAreaAsType(e.frame, v.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const p = this.blockTypes.find((m) => m.id === e.id);
      return p ? y`<yaac-type-dialog mode="edit" .typeId=${p.id} .typeName=${p.name} .desc=${p.desc ?? ""}
        .usedBy=${[...(((d = p.used_by) == null ? void 0 : d.plans) ?? []).map((m) => this.planName(m)), ...((u = p.used_by) == null ? void 0 : u.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(m) => this.setTypeMeta(p.id, m.detail)}></yaac-type-dialog>` : "";
    }
    const n = t.model.block(e.id), s = n && K(t.model.catalog, n);
    if (!n || !s) return "";
    const o = new Set(t.model.plan.wires.filter((p) => p.to[0] === n.id).map((p) => p.to[1])), r = {};
    if (this.live)
      for (const p of t.model.plan.wires.filter((m) => m.to[0] === n.id)) {
        const m = this.live.value(p.from[0], p.from[1]);
        typeof m == "number" && (r[p.to[1]] = m);
      }
    return y`<yaac-block-dialog .block=${n} .refNames=${Fl(t.refs)} .entry=${s} .wired=${o} .states=${((h = this.hass) == null ? void 0 : h.states) ?? {}} .liveInputs=${r}
      .codePolicy=${this.codePolicy} .codeCheck=${(p) => this.api.codeCheck(p)}
      .idError=${this.live ? void 0 : (p) => ha(t.model, n.id, p)}
      ?typeActions=${!this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: n.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(n.type.slice(Se.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(p) => {
      var g;
      const m = String(n.params.name ?? ""), v = String(((g = p.detail.params) == null ? void 0 : g.name) ?? m), f = v !== m ? Ul(t.refs, t.model.plan, n.id, m) : [];
      if (f.length) {
        this.dialog = { kind: "refRename", id: n.id, patch: p.detail, from: m, to: v, links: f };
        return;
      }
      const b = t.updateBlock(n.id, p.detail, [], p.detail.portMap);
      this.closeDialog(), b && this.live && this.tuneBlock(n.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav(t = !1) {
    const e = this.editor, n = e == null ? void 0 : e.model.plan.id, s = [...this.plans];
    if (e && !this.typeEdit && !s.some((c) => c.id === n) && s.push({ id: n, name: `${e.model.plan.name} (${l("new")})`, group: e.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen && !t)
      return y`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const o = !!this.live, r = s.find((c) => c.id === this.dragPlan), a = (c) => ({
      kind: "plan",
      plan: c,
      current: c.id === n,
      saved: this.plans.some((d) => d.id === c.id),
      online: o
    });
    return y`<nav class="nav ${t ? "drawer" : ""}" @contextmenu=${(c) => this.openNavMenu(c, { kind: "empty" })}
        @click=${t ? this.drawerClick : null}>
      <div class="navhead"><span>${l("Plans")}</span>${t ? y`<button class="navbtn" title=${l("Close")} @click=${() => this.navDrawer = !1}>✕</button>` : y`<button class="navbtn" title=${l("Collapse navigator")} @click=${() => this.toggleNav()}>«</button>`}</div>
      <div class="navtree" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp} @pointercancel=${this.navUp}
        @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${jl(s).map(
      (c) => {
        var d;
        return y`<details open class=${this.dropGroup === c.group ? "drop" : ""}
            @dragover=${(u) => {
          !r || kr(r, c.group) === null || (u.preventDefault(), u.dataTransfer.dropEffect = "move", this.dropGroup = c.group);
        }}
            @dragleave=${(u) => {
          !u.currentTarget.contains(u.relatedTarget) && this.dropGroup === c.group && (this.dropGroup = "");
        }}
            @drop=${(u) => {
          u.preventDefault(), this.dropOnGroup(c.group);
        }}>
          <summary @contextmenu=${(u) => this.openNavMenu(u, { kind: "group", group: c.group })}>${((d = this.renaming) == null ? void 0 : d.kind) === "group" && this.renaming.key === c.group ? this.renameInput(c.group, (u) => this.renameGroup(c.group, u)) : l(c.group)}</summary>
          ${c.plans.map((u) => {
          var f;
          const h = u.id === n, p = h ? e.sheets : Qt(u), m = (h ? e.model.plan.name : u.name) || u.id, v = ((f = this.renaming) == null ? void 0 : f.kind) === "plan" && this.renaming.key === u.id;
          return y`<div class="plan ${h ? "on" : ""} ${this.dragPlan === u.id ? "dragging" : ""}" title=${Yn(u) || l(Zs[u.status] ?? u.status)}
                draggable=${v || t ? "false" : "true"}
                @dragstart=${(b) => {
            b.dataTransfer.setData("application/x-yaac-plan", u.id), b.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = u.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !h && !v && this.open(u.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: u.id }}
                @contextmenu=${(b) => this.openNavMenu(b, a(u))}>
                <span class="led ${u.status}"></span>${v ? this.renameInput(m, (b) => this.renamePlan(u.id, b)) : m}</div>
              ${p.length > 1 || h ? p.map(
            (b) => y`<div class="sheet ${h && e.sheet === b.id ? "on" : ""}"
                      @contextmenu=${(g) => this.openNavMenu(g, a(u))}
                      @click=${() => this.gotoSheet(u.id, b.id)}>${b.name}</div>`
          ) : ""}`;
        })}</details>`;
      }
    )}
      ${this.blockTypes.length ? y`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${this.blockTypes.map((c) => {
      var h, p;
      const d = ((h = this.typeEdit) == null ? void 0 : h.id) === c.id, u = ((p = c.used_by) == null ? void 0 : p.plans.length) ?? 0;
      return y`<div class="plan ${d ? "on" : ""}" title=${`${c.desc || c.id}
${u === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: u })}`}
                @click=${() => !d && this.openType(c.id)}
                @contextmenu=${(m) => this.openNavMenu(m, { kind: "type", type: c, current: d })}>
                <span class="led type"></span>${c.name || c.id}</div>`;
    })}</details>` : ""}
      ${this.deleted.length ? y`<details class="deleted">
            <summary>${l("Deleted plans")} (${this.deleted.length})</summary>
            ${this.deleted.map(
      (c) => y`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: c.rev, time: ps(c.archived) })}${c.by ? ` (${c.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(c)}><span class="led"></span>${c.name}</div>`
    )}</details>` : ""}
      ${r ? y`<div class="newgroup ${this.dropGroup === An ? "drop" : ""}"
            @dragover=${(c) => {
      c.preventDefault(), this.dropGroup = An;
    }}
            @dragleave=${() => this.dropGroup === An && (this.dropGroup = "")}
            @drop=${(c) => {
      c.preventDefault(), this.dropOnGroup(An);
    }}>+ ${l("Drop here for a new group")}</div>` : ""}
      </div>
    </nav>`;
  }
  /** Inline name field in the navigator: Enter or leaving it commits, Escape cancels. */
  renameInput(t, e) {
    let n = !1;
    const s = (o) => {
      n || (n = !0, this.renaming = null, o !== null && o.trim() && o.trim() !== t && e(o.trim()));
    };
    return y`<input class="ren" .value=${t} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
      @click=${(o) => o.stopPropagation()} @dblclick=${(o) => o.stopPropagation()}
      @keydown=${(o) => {
      o.stopPropagation(), o.key === "Enter" ? s(o.target.value) : o.key === "Escape" && s(null);
    }}
      @blur=${(o) => s(o.target.value)} />`;
  }
  openNavMenu(t, e) {
    var r, a;
    if ((a = (r = t.target).closest) != null && a.call(r, "input")) return;
    t.preventDefault(), t.stopPropagation();
    const n = $r(e).length * 32 + 12, s = Math.max(4, Math.min(t.clientX, window.innerWidth - 204)), o = t.clientY + n > window.innerHeight - 8 ? Math.max(8, t.clientY - n) : t.clientY;
    this.navCtx = { x: s, y: o, target: e };
  }
  renderNavMenu() {
    const t = this.navCtx;
    if (!t) return "";
    const e = (n) => {
      n.preventDefault(), this.navCtx = null;
    };
    return y`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" style="left:${t.x}px;top:${t.y}px"
        @keydown=${(n) => n.key === "Escape" && e(n)}>
        ${$r(t.target).map(
      (n) => n ? y`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => void this.navAction(n.action, t.target)}>${l(n.label)}</button>` : y`<hr />`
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
    var r, a;
    if (this.navCtx = null, e.kind === "type") {
      t === "open" ? await this.openType(e.type.id) : t === "settings" ? this.dialog = { kind: "typeSettings", id: e.type.id } : t === "delete" && await this.deleteType(e.type.id);
      return;
    }
    if (e.kind !== "plan") {
      t === "new" ? this.newPlan(e.kind === "group" ? ss(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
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
        case "versions":
          s || await this.open(n.id), ((a = this.editor) == null ? void 0 : a.model.plan.id) === n.id && (this.dialog = { kind: "history" });
          return;
        case "duplicate":
          return this.loadUnsaved(gr(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
        case "export":
          return this.download(await o());
        case "enable":
        case "disable": {
          const c = await this.api.enablePlan(n.id, t === "enable");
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
    const n = Vp(this.plans, t, e), s = this.editor;
    try {
      for (const o of n) await this.setMeta(o, { group: ss(e) });
      s && !this.plans.some((o) => o.id === s.model.plan.id) && fs(s.model.plan) === t && s.setPlanSettings({ group: ss(e) }), await this.refresh();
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
    if (t === An) {
      const a = (r = prompt(l("Name of the new group"))) == null ? void 0 : r.trim();
      if (!a) return;
      t = a;
    }
    const s = kr(n, t);
    if (s !== null)
      try {
        await this.setMeta(e, { group: s }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: n.name || e, group: l(s || te) }));
      } catch (a) {
        this.fail(a);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? Np(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, n = t.model.plan.id, s = this.logSeen[n] ?? 0, o = zp(e, s), r = Rp(o ? e.filter((d) => d.entry.timestamp > s) : e), a = o ? r === "ERROR" || r === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
    return y`<button class="logbtn ${a}" title=${l("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${J(o ? "warning" : "list")}
        ${o ? y`<span class="n"><span>${o}</span></span>` : e.length ? y`<span>${e.length}</span>` : ""}</button>
      ${this.logOpen ? y`<div class="logpop">
            <header>
              <div class="tabs">
                <button class=${c === "events" ? "on" : ""} @click=${() => this.setLogTab("events")}>${l("Events")}</button>
                <button class=${c === "ha" ? "on" : ""} @click=${() => this.setLogTab("ha")}>${l("Home Assistant log")}${e.length ? ` (${e.length})` : ""}</button>
              </div>
              <span class="sp"></span>
              ${c === "events" ? y`<button title=${this.tail.paused ? l("Show the new entries and follow again") : l("Stop adding new entries to the list")}
                      @click=${() => this.toggleEventPause()}>${this.tail.paused ? l("Resume ({n} new)", { n: this.tail.pending }) : l("Pause")}</button>
                    <button title=${l("Delete all entries of the event log")} @click=${() => void this.clearEventLog()}>${l("Clear")}</button>` : y`<button title=${l("Load the log again")} @click=${() => void this.loadLog()}>${l("Refresh")}</button>
                    <button ?disabled=${!o} @click=${() => this.markLogSeen(n, e)}>${l("Mark as read")}</button>`}
              <button title=${l("Close")} @click=${() => this.toggleConsole(!1)}>✕</button></header>
            ${c === "events" ? this.renderEvents() : this.renderHaLog(e, s)}
          </div>` : ""}`;
  }
  when(t) {
    const e = new Date(t * 1e3);
    return e.toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? e.toLocaleTimeString() : e.toLocaleString();
  }
  /** YAAC event log: filters and the entries, newest first (click opens the plan at the block). */
  renderEvents() {
    this.evVersion;
    const t = this.evFilter, e = this.tail.entries, { plans: n, entities: s } = Ip(e), o = new Map(this.plans.map((h) => [h.id, h.name || h.id])), r = (h) => o.get(h) ?? h, a = Dp(e, t), c = 300, d = (h) => this.evFilter = { ...t, ...h }, u = (h) => h.target.value;
    return y`<div class="evfilter">
        <select title=${l("Plan")} @change=${(h) => d({ plan: u(h) })}>
          <option value="" ?selected=${!t.plan}>${l("All plans")}</option>
          ${n.map((h) => y`<option value=${h} ?selected=${t.plan === h}>${r(h)}</option>`)}
        </select>
        <select title=${l("Entity")} @change=${(h) => d({ entity: u(h) })}>
          <option value="" ?selected=${!t.entity}>${l("All entities")}</option>
          ${s.map((h) => y`<option value=${h} ?selected=${t.entity === h}>${h}</option>`)}
        </select>
        <select title=${l("Kind")} @change=${(h) => d({ kinds: u(h) ? [u(h)] : [] })}>
          <option value="" ?selected=${!t.kinds.length}>${l("All kinds")}</option>
          ${Bp.map((h) => y`<option value=${h} ?selected=${t.kinds[0] === h}>${br(h)}</option>`)}
        </select>
      </div>
      ${a.slice(0, c).map((h) => this.renderEvent(h, r))}
      ${a.length > c ? y`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: a.length - c })}</div>` : ""}
      <div class="hint">${e.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const n = Hp(t), s = wr(t);
    return y`<div class="logitem ${n}" title=${s != null && s.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${n}">${br(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? y`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${Wp(t)}${t.trigger ? y`<span class="trg"> ← ${Up(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const n = (s) => {
      const o = [];
      let r = qa(s.entry).trim();
      for (; ; ) {
        let a = -1, c = "";
        for (const d of s.entities) {
          const u = r.indexOf(d);
          u >= 0 && (a < 0 || u < a) && ([a, c] = [u, d]);
        }
        if (a < 0) break;
        o.push(r.slice(0, a), y`<mark>${c}</mark>`), r = r.slice(a + c.length);
      }
      return o.push(r), o;
    };
    return y`${t.map(
      (s) => y`<div class="logitem ${s.entry.timestamp > e ? "new" : ""}" title=${l("Click to select the block")}
          @click=${() => this.showLogBlocks(s)}>
          <div class="meta"><span class="lvl ${s.entry.level.toUpperCase()}">${s.entry.level}</span>
            <span>${this.when(s.entry.timestamp)}</span>${(s.entry.count ?? 1) > 1 ? y`<span>${l("{n}×", { n: s.entry.count ?? 1 })}</span>` : ""}
            <span>${s.entry.name}</span></div>
          <div class="msg">${n(s)}</div></div>`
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
    const e = wr(t);
    if (!e || !this.plans.some((a) => a.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const n = this.editor, s = e.block && (n == null ? void 0 : n.model.plan.id) === e.plan ? n.model.block(e.block) : void 0;
    !n || !s || (n.setSheet(jt(n.model.plan, s)), n.selection.set([s.id]), (r = this.canvas) == null || r.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((n) => n.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, n = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !n) return;
    const s = jt(e.model.plan, n);
    e.setSheet(s), e.selection.set(t.blocks.filter((r) => {
      const a = e.model.block(r);
      return !!a && jt(e.model.plan, a) === s;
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
    for (const o of t.model.plan.blocks) n.set(jt(t.model.plan, o), (n.get(jt(t.model.plan, o)) ?? 0) + 1);
    const s = !e && !this.starting;
    return y`<div class="tabs">
      ${t.sheets.map((o, r) => {
      const a = Ll(t.model.plan, o.id, t.sheet === o.id, s);
      return y`<div class="tab ${t.sheet === o.id ? "on" : ""} ${this.dropSheet === o.id ? "drop" : ""}"
          title=${s ? l("Click: show · double-click: rename") : o.name}
          @click=${() => {
        t.setSheet(o.id), this.fitSoon();
      }}
          @dblclick=${() => s && this.renameSheet(t, o.id)}>
          ${o.name}<span class="n">${n.get(o.id) ?? 0}</span>
          ${a.move ? y`<span class="tb" title=${l("Move left")} @click=${(c) => this.sheetOp(c, () => r > 0 && t.moveSheet(o.id, -1))}>‹</span>
                <span class="tb" title=${l("Move right")} @click=${(c) => this.sheetOp(c, () => t.moveSheet(o.id, 1))}>›</span>` : ""}
          ${a.remove ? y`<span class="tb del" title=${l("Delete empty sheet")} @click=${(c) => this.sheetOp(c, () => {
        const d = t.removeSheet(o.id);
        d && this.notify(d, "error");
      })}>×</span>` : ""}</div>`;
    })}
      ${s ? y`<button title=${l("Add sheet")} @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>` : ""}
      ${s && t.selection.size && t.sheets.length > 1 ? y`<select title=${l("Move selection to another sheet")} @change=${(o) => {
      const r = o.target.value;
      o.target.value = "";
      const a = r && t.moveSelectionToSheet(r);
      a && this.notify(a, "error"), this.requestUpdate();
    }}>
            <option value="">${l("Move selection to …")}</option>
            ${t.sheets.filter((o) => o.id !== t.sheet).map((o) => y`<option value=${o.id}>${o.name}</option>`)}
          </select>` : ""}
    </div>`;
  }
  renameSheet(t, e) {
    const n = t.sheets.find((o) => o.id === e), s = prompt(l("Sheet name"), (n == null ? void 0 : n.name) ?? "");
    s !== null && t.renameSheet(e, s), this.requestUpdate();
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
    if (!(t instanceof sn)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : t.errors.length && t.message !== t.errors.join("; ") ? `${Et(t.message)}: ${t.errors.map(Et).join("; ")}` : t.errors.length === 1 ? Et(t.errors[0]) : Et(t.message);
    this.notify(e, "error");
  }
  render() {
    var m, v, f, b, g, x, k, $;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, n = this.plans.find((w) => w.id === e), s = (n == null ? void 0 : n.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, r = ((m = this.live) == null ? void 0 : m.forces.size) ?? 0, a = [...(((v = this.live) == null ? void 0 : v.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([w, z]) => `${w} = ${z}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun", d = this.layout.size === "phone", u = this.layout.size !== "full", h = this.layout.drawers, p = y`<button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!t || !!this.revView} @click=${() => this.save()}>
          ${J("save")}<span class="label">${l("Save")}</span>${t != null && t.history.dirty ? y`<span class="dirty"></span>` : ""}
        </button>`;
    return y`
      <div class="toolbar">
        ${this.renderMenuButton()}
        ${h ? y`<button class="navtoggle ${this.navDrawer ? "on" : ""}" title=${l("Plans")} @click=${() => {
      this.libDrawer = !1, this.navDrawer = !this.navDrawer;
    }}>${J("list", 20)}</button>` : ""}
        <div class="brand"><span class="logo">${J("logo", 18)}</span><span>YAAC<span class="version">${Jp}</span></span></div>
        <div class="select">
          <select title=${l("Choose plan")} @change=${(w) => this.open(w.target.value)}>
            ${this.plans.map(
      (w) => y`<option value=${w.id} ?selected=${w.id === e}>${(w.id === e ? t.model.plan.name : w.name) || w.id}</option>`
    )}
            ${t && !n ? y`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        ${u ? y`<button class="more ${this.toolMenu ? "on" : ""}" title=${l("More")} @click=${(w) => this.openToolMenu(w)}>${J("more", 20)}</button>` : y`<div class="group">
          <button title=${l("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${J("file")}<span class="label">${l("New")}</span></button>
          <button title=${l("Duplicate")} ?disabled=${!t || o || !!this.typeEdit} @click=${() => this.duplicate()}>${J("copy")}</button>
          <button title=${l("Export as JSON")} ?disabled=${!t || !!this.typeEdit} @click=${() => this.exportCurrent()}>${J("download")}</button>
          <button title=${l("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${J("upload")}</button>
          <button title=${this.typeEdit ? l("Delete block type") : l("Delete plan")} ?disabled=${!t || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${J("trash")}</button>
          <button title=${this.typeEdit ? l("Block type settings") : l("Plan settings")} ?disabled=${!t || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${J("gear")}</button>
          <button title=${l("Versions")} ?disabled=${!n || !!this.typeEdit} @click=${() => this.dialog = { kind: "history" }}>${J("history")}</button>
        </div>
        <div class="group">
          <button title=${l("Undo (Ctrl+Z)")} ?disabled=${o || !(t != null && t.history.canUndo)} @click=${() => t == null ? void 0 : t.undo()}>${J("undo")}</button>
          <button title=${l("Redo (Ctrl+Y)")} ?disabled=${o || !(t != null && t.history.canRedo)} @click=${() => t == null ? void 0 : t.redo()}>${J("redo")}</button>
          <button title=${l("Properties (double-click, Enter)")} ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${J("sliders")}</button>
          <button title=${l("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !t}
            @click=${() => this.arrange()}>${J("layout")}<span class="label">${l("Arrange")}</span></button>
          <button title=${l("Save selection as snippet")} ?disabled=${o || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${J("snippet")}</button>
          <button title=${l("Delete selection (Del)")} ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${J("trash")}
          </button>
        </div>`}
        ${d ? y`${p}<span class="break"></span>` : ""}
        <div class="mode">
          <button class=${o ? "" : "on"} title=${l("Edit")} ?disabled=${!t} @click=${() => {
      this.closeRevision(), this.stopLive();
    }}>
            ${J("edit")}<span class="label">Edit</span></button>
          <button class="${this.backtest ? "on backtest" : ""}" ?disabled=${!t || !!this.typeEdit}
            title=${l("Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them")}
            @click=${() => this.backtest ? void 0 : this.goBacktest()}>${J("chart")}<span class="label">${l("Backtest")}</span></button>
          <button class="${this.sim ? "on sim" : ""}" ?disabled=${!t || !!this.typeEdit || this.simStarting}
            title=${l("Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)")}
            @click=${() => this.goSim()}>${J("flask")}<span class="label">${this.simStarting ? l("Starting…") : l("Simulation")}</span><span class="beta" title=${l("Beta: still being tested, may change")}>${l("BETA")}</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" ?disabled=${!t || !n}
            title=${n ? l("Online: live values, click an output to force it") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => this.goOnline()}>${J("play")}<span class="label">Online</span></button>
        </div>
        ${n && !this.typeEdit ? y`<button title=${n.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${n.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${r ? y`<span class="chip forces" title="${a}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${r === 1 ? l("1 force active") : l("{n} forces active", { n: r })}</span>` : ""}
        ${t ? y`${this.typeEdit ? y`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((f = this.typeEdit.used_by) == null ? void 0 : f.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((b = this.typeEdit.used_by) == null ? void 0 : b.plans.length) ?? 0 })}</span>` : y`<span class="chip status ${s}" title=${Yn(n)}
                    @click=${() => d && this.notify(`${l(Zs[s] ?? s)}${Yn(n) ? ` – ${Yn(n)}` : ""}`)}><span class="led"></span><span class="txt">${l(Zs[s] ?? s)}</span></span>`}
              ${o && ((g = this.live) != null && g.load) ? y`<span class="chip count" title=${jd(this.live.load)}>${Id(this.live.load)}</span>` : ""}
              ${this.codePolicy && !this.codePolicy.code && Oo(t.model.plan.blocks).length ? y`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        ${this.lockable && !o ? y`<button class="lock ${this.locked ? "on" : ""}" title=${this.locked ? l("Unlock editing") : l("Lock editing (view only)")}
              @click=${() => this.toggleLock()}>${J(this.locked ? "lock" : "unlock", 20)}</button>` : ""}
        ${h && !o ? y`<button class="libtoggle ${this.libDrawer ? "on" : ""}" title=${l("Blocks")} @click=${() => {
      this.navDrawer = !1, this.libDrawer = !this.libDrawer;
    }}>${J("blocks", 20)}</button>` : ""}
        ${u ? "" : y`<button title=${l(Sr[this.themeMode])} @click=${() => this.toggleTheme()}>${J(c)}</button>
          <span class="divider"></span>`}
        ${d ? "" : p}
      </div>
      <div class="main ${this.sim ? "sim" : this.live ? "online" : this.backtest ? "backtest" : ""}" @yaac-port-pick=${(w) => this.pickPort(w.detail.id, w.detail.port, w.detail.dir)} @yaac-force=${(w) => this.setForce(w.detail.id, w.detail.port, w.detail.value)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-ref-jump=${(w) => this.jumpRef(w.detail.id)}
        @yaac-tune=${(w) => this.tuneBlock(w.detail.id)}
        @yaac-hand=${(w) => this.setHand(w.detail.id, w.detail.port, w.detail.change)} @yaac-edit-block=${(w) => this.editBlock(w.detail.id)}
        @keydown=${(w) => {
      (w.ctrlKey || w.metaKey) && w.key.toLowerCase() === "s" && !o && (w.preventDefault(), this.save()), w.key === "Escape" && this.drill.length ? this.drill = this.drill.slice(0, -1) : w.key === "Escape" && this.revView && this.closeRevision();
    }}
        @yaac-drill=${(w) => this.drillInto(w.detail.id)}>
        ${h ? "" : this.renderNav()}
        ${o || h && !this.libDrawer ? "" : y`<yaac-library class=${h ? "drawer" : ""} .drawer=${h} .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-drawer-close=${() => this.libDrawer = !1}
          @yaac-block-insert=${(w) => {
      var z;
      this.libDrawer = !1, (z = this.canvas) == null || z.insertAtCenter(w.detail.type);
    }}
          @yaac-snippet-insert=${(w) => {
      this.libDrawer = !1, this.insertSnippet(w.detail.id);
    }}
          @yaac-snippet-delete=${(w) => this.deleteSnippet(w.detail.id)}
          @yaac-type-open=${(w) => this.openType(w.detail.id)}></yaac-library>`}
        <div class="work">
          ${this.renderLog()}
          ${this.renderCrumbs()}${this.renderRevBar()}
          <yaac-canvas .editor=${((x = this.revView) == null ? void 0 : x.editor) ?? ((k = this.drill.at(-1)) == null ? void 0 : k.editor) ?? t} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest || !!this.revView} .pick=${!!this.backtest}
            .locked=${this.lockable && this.locked && !o} .sim=${!!this.sim} .fed=${(($ = this.drill.at(-1)) == null ? void 0 : $.fed) ?? Yp}
            @yaac-snippet-inserted=${(w) => this.snippetInserted(w.detail.name, w.detail.ids)}></yaac-canvas>
          ${this.renderTrend()}
          ${this.renderSimBar()}
          ${this.revView ? this.renderTabs(this.revView.editor, !0) : t && !this.drill.length ? this.renderTabs(t, o) : ""}
        </div>
        ${h && (this.navDrawer || this.libDrawer && !o) ? y`<div class="scrim" @click=${() => this.navDrawer = this.libDrawer = !1}></div>` : ""}
        ${h && this.navDrawer ? this.renderNav(!0) : ""}
        ${this.renderDialog()}${this.renderNavMenu()}${this.renderToolMenu()}
        ${this.message ? y`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
Gi.styles = [
  Xp,
  Pt`
      :host { display: flex; flex-direction: column; height: 100vh; height: 100dvh; box-sizing: border-box; overflow: hidden; color: var(--yaac-text);
        font: 14px var(--yaac-font); background: var(--yaac-bg); -webkit-font-smoothing: antialiased;
        /* safe areas (notch, system bars) like the HA frontend: its variables, env() outside HA */
        --yaac-sat: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));
        --yaac-sab: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
        --yaac-sal: var(--safe-area-inset-left, env(safe-area-inset-left, 0px));
        --yaac-sar: var(--safe-area-inset-right, env(safe-area-inset-right, 0px)); }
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
      .toast { position: absolute; left: 50%; bottom: calc(20px + var(--yaac-sab)); transform: translateX(-50%); z-index: 2; max-width: 70%;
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
      /* --- phones and small windows (layout attribute from the panel width) --- */
      .toolbar { padding-top: var(--yaac-sat); height: calc(56px + var(--yaac-sat)); padding-right: calc(12px + var(--yaac-sar)); }
      :host([narrow]) .toolbar { padding-left: calc(12px + var(--yaac-sal)); }
      .work { padding-bottom: var(--yaac-sab); padding-right: var(--yaac-sar); background: var(--yaac-surface); }
      :host([narrow]) .nav:not(.drawer) { padding-left: calc(6px + var(--yaac-sal)); }
      ha-menu-button { color: var(--yaac-text); margin: 0 -4px 0 -8px; }
      .hamenu { color: var(--yaac-text); }
      .lock.on { color: var(--yaac-accent); background: color-mix(in srgb, var(--yaac-accent) 14%, transparent); }
      .break { display: none; }
      .tools { min-width: 230px; overflow-y: auto; }
      :host(:not([layout="full"])) .toolbar { overflow-x: auto; scrollbar-width: none; }
      :host(:not([layout="full"])) .toolbar > * { flex-shrink: 0; }
      :host(:not([layout="full"])) .toolbar > .select { flex: 0 1 260px; min-width: 96px; }
      :host(:not([layout="full"])) .toolbar select { width: 100%; max-width: none; text-overflow: ellipsis; }
      :host(:not([layout="full"])) .brand span:last-child, :host(:not([layout="full"])) .mode .label,
      :host(:not([layout="full"])) .beta, :host(:not([layout="full"])) .count { display: none; }
      :host([layout="phone"]) .toolbar { flex-wrap: wrap; height: auto; row-gap: 6px; column-gap: 6px;
        padding: calc(6px + var(--yaac-sat)) calc(8px + var(--yaac-sar)) 6px 8px; overflow-x: visible; }
      :host([layout="phone"][narrow]) .toolbar { padding-left: calc(8px + var(--yaac-sal)); }
      :host([layout="phone"]) .toolbar > .select { flex: 1 1 0; }
      :host([layout="phone"]) .break { display: block; flex-basis: 100%; height: 0; }
      :host([layout="phone"]) .brand, :host([layout="phone"]) .label { display: none; }
      :host([layout="phone"]) .chip.status .txt { display: none; }
      :host([layout="phone"]) .chip { padding: 0 9px; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
      :host([layout="phone"]) button.primary { padding: 0 10px; }
      :host([short]) .toolbar { height: calc(48px + var(--yaac-sat)); }
      :host([short]) .tabs { height: 30px; }
      :host([drawers]) .brand { display: none; }
      .scrim { position: absolute; inset: 0; z-index: 20; background: rgba(0, 0, 0, 0.35); animation: fade 0.15s ease-out; }
      @keyframes fade { from { opacity: 0; } }
      .nav.drawer, yaac-library.drawer { position: absolute; top: 0; bottom: 0; z-index: 21; width: min(320px, 86%); box-sizing: border-box;
        box-shadow: 0 12px 40px var(--yaac-shadow); padding-bottom: calc(8px + var(--yaac-sab)); }
      .nav.drawer { left: 0; padding-left: calc(6px + var(--yaac-sal)); animation: from-left 0.18s ease-out; }
      yaac-library.drawer { right: 0; border-left: 1px solid var(--yaac-border); padding-right: var(--yaac-sar); animation: from-right 0.18s ease-out; }
      @keyframes from-left { from { transform: translateX(-100%); } }
      @keyframes from-right { from { transform: translateX(100%); } }
      .nav.drawer .plan, .nav.drawer .sheet { padding-top: 10px; padding-bottom: 10px; }
      .nav.drawer .navbtn { height: 36px; min-width: 36px; }
      :host([layout="phone"]) .sim-bar { gap: 2px; padding: 4px 6px; }
      :host([layout="phone"]) .trend { min-height: 140px; }
      :host([layout="phone"]) .toast { max-width: 90%; }
      :host([drawers]) .tabs { padding-left: calc(8px + var(--yaac-sal)); }
      @media (pointer: coarse) {
        select, input { font-size: 16px; }
        .tabs { height: 42px; }
        .tab { height: 34px; }
        .sim-bar button, .trend-bar button { min-height: 32px; }
        .ctxmenu button { padding: 11px 14px; font-size: 14px; }
      }
    `
];
let F = Gi;
X([
  B({ attribute: !1 })
], F.prototype, "hass");
X([
  B({ type: Boolean, reflect: !0 })
], F.prototype, "narrow");
X([
  B({ attribute: !1 })
], F.prototype, "api");
X([
  T()
], F.prototype, "catalog");
X([
  T()
], F.prototype, "codePolicy");
X([
  T()
], F.prototype, "plans");
X([
  T()
], F.prototype, "editor");
X([
  T()
], F.prototype, "message");
X([
  T()
], F.prototype, "messageKind");
X([
  T()
], F.prototype, "dialog");
X([
  T()
], F.prototype, "revView");
X([
  T()
], F.prototype, "deleted");
X([
  B({ attribute: !1 })
], F.prototype, "themeMode");
X([
  T()
], F.prototype, "live");
X([
  T()
], F.prototype, "liveVersion");
X([
  T()
], F.prototype, "backtest");
X([
  T()
], F.prototype, "sim");
X([
  T()
], F.prototype, "simStart");
X([
  T()
], F.prototype, "starting");
X([
  T()
], F.prototype, "btLimit");
X([
  T()
], F.prototype, "btScenario");
X([
  T()
], F.prototype, "navOpen");
X([
  T()
], F.prototype, "layout");
X([
  T()
], F.prototype, "navDrawer");
X([
  T()
], F.prototype, "libDrawer");
X([
  T()
], F.prototype, "toolMenu");
X([
  T()
], F.prototype, "locked");
X([
  T()
], F.prototype, "dropSheet");
X([
  T()
], F.prototype, "navCtx");
X([
  T()
], F.prototype, "renaming");
X([
  T()
], F.prototype, "dragPlan");
X([
  T()
], F.prototype, "haLog");
X([
  T()
], F.prototype, "logOpen");
X([
  T()
], F.prototype, "logTab");
X([
  T()
], F.prototype, "evFilter");
X([
  T()
], F.prototype, "evVersion");
X([
  T()
], F.prototype, "logSeen");
X([
  T()
], F.prototype, "dropGroup");
X([
  T()
], F.prototype, "snippets");
X([
  T()
], F.prototype, "typeEdit");
X([
  T()
], F.prototype, "drill");
X([
  Pl("yaac-canvas")
], F.prototype, "canvas");
St("yaac-panel", F);
export {
  F as YaacPanel
};
