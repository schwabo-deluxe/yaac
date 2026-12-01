function Se(i, e, t = customElements) {
  return t.get(i) ? !1 : (t.define(i, e), !0);
}
const Zi = "yaac-undo:", Qr = 720 * 3600 * 1e3, el = 6e5, tl = 20, nl = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), as = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
function Nn(i) {
  return Array.isArray(i) ? `[${i.map(Nn).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((e) => i[e] !== void 0).sort().map((e) => `${JSON.stringify(e)}:${Nn(i[e])}`).join(",")}}` : JSON.stringify(i);
}
function sl(i) {
  let e = 3735928559, t = 1103547991;
  for (let n = 0; n < i.length; n++) {
    const s = i.charCodeAt(n);
    e = Math.imul(e ^ s, 2654435761), t = Math.imul(t ^ s, 1597334677);
  }
  return e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), (t >>> 0).toString(36) + (e >>> 0).toString(36);
}
function Qs(i) {
  return Object.fromEntries(Object.entries(i).filter(([e]) => !nl.has(e)));
}
function Aa(i) {
  const e = Object.fromEntries(i.blocks.map((n) => [n.id, n])), t = Object.fromEntries(i.wires.map((n) => [as(n), n]));
  return sl(Nn({ f: Qs(i), b: e, w: t }));
}
function Os(i, e) {
  const t = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(e)])) {
    const s = i[n] === void 0 ? null : i[n], o = e[n] === void 0 ? null : e[n];
    Nn(s) !== Nn(o) && (t[n] = [structuredClone(s), structuredClone(o)]);
  }
  return Object.keys(t).length ? t : void 0;
}
function il(i, e) {
  const t = {}, n = Os(Object.fromEntries(i.blocks.map((a) => [a.id, a])), Object.fromEntries(e.blocks.map((a) => [a.id, a]))), s = Os(Object.fromEntries(i.wires.map((a) => [as(a), a])), Object.fromEntries(e.wires.map((a) => [as(a), a]))), o = Os(Qs(i), Qs(e));
  return n && (t.b = n), s && (t.w = s), o && (t.f = o), t;
}
function Yi(i, e, t) {
  const n = (o, a, r) => {
    for (const [c, h] of Object.entries(r ?? {})) {
      const u = h[t], d = o.findIndex((p) => a(p) === c);
      if (!u)
        d >= 0 && o.splice(d, 1);
      else if (d >= 0) {
        const p = o[d];
        for (const m of Object.keys(p)) delete p[m];
        Object.assign(p, structuredClone(u));
      } else o.push(structuredClone(u));
    }
  };
  n(i.blocks, (o) => o.id, e.b), n(i.wires, as, e.w);
  const s = i;
  for (const [o, a] of Object.entries(e.f ?? {})) {
    const r = a[t];
    r === null ? delete s[o] : s[o] = structuredClone(r);
  }
}
class ol {
  constructor(e) {
    this.step = e, this.label = e.label;
  }
  do(e) {
    Yi(e.plan, this.step.d, 1);
  }
  undo(e) {
    Yi(e.plan, this.step.d, 0);
  }
}
class al {
  constructor(e, t) {
    this.planId = e, this.storage = t;
  }
  get key() {
    return Zi + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(e) {
    let t;
    try {
      t = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let n = t.steps.map((s) => s.h).lastIndexOf(Aa(e)) + 1;
    return !n && t.saved && t.saved.rev === e.rev && (n = t.saved.n), t.steps.slice(0, n);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(e, t) {
    const n = Date.now();
    let s = e.filter((r) => n - r.t < Qr).slice(-200), o = e.length - s.length;
    const a = () => {
      const r = t && t.n - o > 0 ? { ...t, n: t.n - o } : void 0;
      return JSON.stringify({ steps: s, saved: r });
    };
    for (; s.length && a().length > el; ) {
      const r = Math.ceil(s.length / 4);
      s = s.slice(r), o += r;
    }
    for (let r = 0; r < 3; r++)
      try {
        s.length ? this.storage.setItem(this.key, a()) : this.storage.removeItem(this.key), this.prune();
        return;
      } catch {
        if (r === 0) this.prune(1);
        else {
          const c = Math.ceil(s.length / 2);
          s = s.slice(c), o += c;
        }
      }
  }
  /** Keep the histories of the most recently edited plans only. */
  prune(e = tl) {
    var n;
    const t = [];
    for (let s = 0; s < this.storage.length; s++) {
      const o = this.storage.key(s);
      if (!(!(o != null && o.startsWith(Zi)) || o === this.key))
        try {
          const a = JSON.parse(this.storage.getItem(o)).steps;
          t.push({ key: o, t: ((n = a.at(-1)) == null ? void 0 : n.t) ?? 0 });
        } catch {
          t.push({ key: o, t: 0 });
        }
    }
    t.sort((s, o) => o.t - s.t);
    for (const { key: s } of t.slice(Math.max(0, e - 1))) this.storage.removeItem(s);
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
  "Click: show · double-click: rename · right-click: menu": "Klick: anzeigen · Doppelklick: umbenennen · Rechtsklick: Menü",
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
  "Jump to": "Springen zu",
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
  "Lock editing (view only)": "Bearbeiten sperren (nur ansehen)",
  // sheets switched off
  "Switch sheet on": "Blatt einschalten",
  "Switch sheet off": "Blatt ausschalten",
  "Switch sheets on/off": "Blätter ein-/ausschalten",
  Sheets: "Blätter",
  "A switched-off sheet is stopped like a stopped plan: its blocks do not run and send nothing.": "Ein ausgeschaltetes Blatt ist gestoppt wie ein gestoppter Plan: seine Bausteine laufen nicht und senden nichts.",
  "switched off, stopped": "ausgeschaltet, gestoppt",
  "Switched off: the blocks do not run": "Ausgeschaltet: die Bausteine laufen nicht",
  "This sheet is switched off: its blocks do not run, as if the plan were stopped.": "Dieses Blatt ist ausgeschaltet: seine Bausteine laufen nicht, als wäre der Plan gestoppt.",
  "Not during a simulation or backtest: stop it first": "Nicht während einer Simulation oder eines Backtests: erst beenden",
  "Sheet switched on – save to apply it": "Blatt eingeschaltet – speichern, um es zu übernehmen",
  "Sheet switched off – save to apply it": "Blatt ausgeschaltet – speichern, um es zu übernehmen",
  "Sheet switched on (live)": "Blatt eingeschaltet (live)",
  "Sheet switched off (live)": "Blatt ausgeschaltet (live)",
  "sheet {id} switched on": "Blatt {id} eingeschaltet",
  "sheet {id} switched off": "Blatt {id} ausgeschaltet",
  "sheet switched off": "Blatt ausgeschaltet",
  "sheet switched on": "Blatt eingeschaltet",
  "Sheet switched on/off": "Blatt ein-/ausgeschaltet"
};
let xt = "en";
function ll(i) {
  const e = i != null && i.toLowerCase().startsWith("de") ? "de" : "en", t = e !== xt;
  return xt = e, t;
}
function Qi() {
  return xt;
}
function l(i, e) {
  const t = xt === "de" ? rl[i] ?? i : i;
  return e ? t.replace(/\{(\w+)\}/g, (n, s) => s in e ? String(e[s]) : n) : t;
}
function cl() {
  return xt === "de" ? "de-DE" : "en-US";
}
function _s(i, e = xt) {
  return i.map((t) => {
    if (!t.i18n) return t;
    const n = t.i18n.en ?? {
      name: t.name,
      desc: t.desc,
      comments: Object.fromEntries(t.blocks.filter((c) => c.comment).map((c) => [c.id, c.comment])),
      expose: Object.fromEntries(
        t.blocks.filter((c) => c.expose && Object.keys(c.expose).length).map((c) => [c.id, Object.values(c.expose)[0].name ?? ""])
      )
    }, s = e === "en" ? void 0 : t.i18n[e], o = { ...n.comments, ...(s == null ? void 0 : s.comments) ?? {} }, a = { ...n.expose, ...(s == null ? void 0 : s.expose) ?? {} }, r = (c) => {
      if (!c.expose || !a[c.id]) return c;
      const h = Object.fromEntries(Object.entries(c.expose).map(([u, d]) => [u, { ...d, name: a[c.id] }]));
      return { ...c, expose: h };
    };
    return {
      ...t,
      name: (s == null ? void 0 : s.name) || n.name || t.name,
      desc: (s == null ? void 0 : s.desc) || n.desc,
      blocks: t.blocks.map((c) => r(o[c.id] ? { ...c, comment: o[c.id] } : c)),
      i18n: { ...t.i18n, en: n }
    };
  });
}
function eo(i, e = xt) {
  return i.map((t) => {
    var o, a;
    const n = ((o = t.i18n) == null ? void 0 : o.en) ?? { title: t.title, desc: t.desc, port_desc: t.port_desc }, s = e === "en" || (a = t.i18n) == null ? void 0 : a[e];
    return {
      ...t,
      title: (s == null ? void 0 : s.title) || n.title,
      desc: (s == null ? void 0 : s.desc) || n.desc,
      port_desc: { ...n.port_desc, ...(s == null ? void 0 : s.port_desc) ?? {} },
      i18n: { ...t.i18n, en: n }
    };
  });
}
const hl = [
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
function Ee(i) {
  if (xt === "en") return i;
  for (const [e, t] of hl) {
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
const es = globalThis, di = es.ShadowRoot && (es.ShadyCSS === void 0 || es.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ui = Symbol(), to = /* @__PURE__ */ new WeakMap();
let Oa = class {
  constructor(e, t, n) {
    if (this._$cssResult$ = !0, n !== ui) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (di && e === void 0) {
      const n = t !== void 0 && t.length === 1;
      n && (e = to.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && to.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const dl = (i) => new Oa(typeof i == "string" ? i : i + "", void 0, ui), Pe = (i, ...e) => {
  const t = i.length === 1 ? i[0] : e.reduce((n, s, o) => n + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + i[o + 1], i[0]);
  return new Oa(t, i, ui);
}, ul = (i, e) => {
  if (di) i.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const n = document.createElement("style"), s = es.litNonce;
    s !== void 0 && n.setAttribute("nonce", s), n.textContent = t.cssText, i.appendChild(n);
  }
}, no = di ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const n of e.cssRules) t += n.cssText;
  return dl(t);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: pl, defineProperty: fl, getOwnPropertyDescriptor: ml, getOwnPropertyNames: yl, getOwnPropertySymbols: gl, getPrototypeOf: vl } = Object, gt = globalThis, so = gt.trustedTypes, bl = so ? so.emptyScript : "", Cs = gt.reactiveElementPolyfillSupport, Cn = (i, e) => i, rs = { toAttribute(i, e) {
  switch (e) {
    case Boolean:
      i = i ? bl : null;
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
} }, pi = (i, e) => !pl(i, e), io = { attribute: !0, type: String, converter: rs, reflect: !1, useDefault: !1, hasChanged: pi };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), gt.litPropertyMetadata ?? (gt.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let Yt = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = io) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const n = Symbol(), s = this.getPropertyDescriptor(e, n, t);
      s !== void 0 && fl(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, t, n) {
    const { get: s, set: o } = ml(this.prototype, e) ?? { get() {
      return this[t];
    }, set(a) {
      this[t] = a;
    } };
    return { get: s, set(a) {
      const r = s == null ? void 0 : s.call(this);
      o == null || o.call(this, a), this.requestUpdate(e, r, n);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? io;
  }
  static _$Ei() {
    if (this.hasOwnProperty(Cn("elementProperties"))) return;
    const e = vl(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(Cn("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Cn("properties"))) {
      const t = this.properties, n = [...yl(t), ...gl(t)];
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
      for (const s of n) t.unshift(no(s));
    } else e !== void 0 && t.push(no(e));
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
    return ul(e, this.constructor.elementStyles), e;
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
      const a = (((o = n.converter) == null ? void 0 : o.toAttribute) !== void 0 ? n.converter : rs).toAttribute(t, n.type);
      this._$Em = e, a == null ? this.removeAttribute(s) : this.setAttribute(s, a), this._$Em = null;
    }
  }
  _$AK(e, t) {
    var o, a;
    const n = this.constructor, s = n._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const r = n.getPropertyOptions(s), c = typeof r.converter == "function" ? { fromAttribute: r.converter } : ((o = r.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? r.converter : rs;
      this._$Em = s;
      const h = c.fromAttribute(t, r.type);
      this[s] = h ?? ((a = this._$Ej) == null ? void 0 : a.get(s)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(e, t, n, s = !1, o) {
    var a;
    if (e !== void 0) {
      const r = this.constructor;
      if (s === !1 && (o = this[e]), n ?? (n = r.getPropertyOptions(e)), !((n.hasChanged ?? pi)(o, t) || n.useDefault && n.reflect && o === ((a = this._$Ej) == null ? void 0 : a.get(e)) && !this.hasAttribute(r._$Eu(e, n)))) return;
      this.C(e, t, n);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: n, reflect: s, wrapped: o }, a) {
    n && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), o !== !0 || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), s === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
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
        for (const [o, a] of this._$Ep) this[o] = a;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [o, a] of s) {
        const { wrapped: r } = a, c = this[o];
        r !== !0 || this._$AL.has(o) || c === void 0 || this.C(o, void 0, a, c);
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
Yt.elementStyles = [], Yt.shadowRootOptions = { mode: "open" }, Yt[Cn("elementProperties")] = /* @__PURE__ */ new Map(), Yt[Cn("finalized")] = /* @__PURE__ */ new Map(), Cs == null || Cs({ ReactiveElement: Yt }), (gt.reactiveElementVersions ?? (gt.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Tn = globalThis, oo = (i) => i, ls = Tn.trustedTypes, ao = ls ? ls.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, _a = "$lit$", yt = `lit$${Math.random().toFixed(9).slice(2)}$`, Ca = "?" + yt, wl = `<${Ca}>`, Dt = document, Bn = () => Dt.createComment(""), zn = (i) => i === null || typeof i != "object" && typeof i != "function", fi = Array.isArray, xl = (i) => fi(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", Ts = `[ 	
\f\r]`, $n = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ro = /-->/g, lo = />/g, At = RegExp(`>|${Ts}(?:([^\\s"'>=/]+)(${Ts}*=${Ts}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), co = /'/g, ho = /"/g, Ta = /^(?:script|style|textarea|title)$/i, Pa = (i) => (e, ...t) => ({ _$litType$: i, strings: e, values: t }), y = Pa(1), L = Pa(2), nt = Symbol.for("lit-noChange"), D = Symbol.for("lit-nothing"), uo = /* @__PURE__ */ new WeakMap(), Pt = Dt.createTreeWalker(Dt, 129);
function Na(i, e) {
  if (!fi(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ao !== void 0 ? ao.createHTML(e) : e;
}
const kl = (i, e) => {
  const t = i.length - 1, n = [];
  let s, o = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", a = $n;
  for (let r = 0; r < t; r++) {
    const c = i[r];
    let h, u, d = -1, p = 0;
    for (; p < c.length && (a.lastIndex = p, u = a.exec(c), u !== null); ) p = a.lastIndex, a === $n ? u[1] === "!--" ? a = ro : u[1] !== void 0 ? a = lo : u[2] !== void 0 ? (Ta.test(u[2]) && (s = RegExp("</" + u[2], "g")), a = At) : u[3] !== void 0 && (a = At) : a === At ? u[0] === ">" ? (a = s ?? $n, d = -1) : u[1] === void 0 ? d = -2 : (d = a.lastIndex - u[2].length, h = u[1], a = u[3] === void 0 ? At : u[3] === '"' ? ho : co) : a === ho || a === co ? a = At : a === ro || a === lo ? a = $n : (a = At, s = void 0);
    const m = a === At && i[r + 1].startsWith("/>") ? " " : "";
    o += a === $n ? c + wl : d >= 0 ? (n.push(h), c.slice(0, d) + _a + c.slice(d) + yt + m) : c + yt + (d === -2 ? r : m);
  }
  return [Na(i, o + (i[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), n];
};
class Rn {
  constructor({ strings: e, _$litType$: t }, n) {
    let s;
    this.parts = [];
    let o = 0, a = 0;
    const r = e.length - 1, c = this.parts, [h, u] = kl(e, t);
    if (this.el = Rn.createElement(h, n), Pt.currentNode = this.el.content, t === 2 || t === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (s = Pt.nextNode()) !== null && c.length < r; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const d of s.getAttributeNames()) if (d.endsWith(_a)) {
          const p = u[a++], m = s.getAttribute(d).split(yt), v = /([.?@])?(.*)/.exec(p);
          c.push({ type: 1, index: o, name: v[2], strings: m, ctor: v[1] === "." ? Sl : v[1] === "?" ? Ml : v[1] === "@" ? El : ys }), s.removeAttribute(d);
        } else d.startsWith(yt) && (c.push({ type: 6, index: o }), s.removeAttribute(d));
        if (Ta.test(s.tagName)) {
          const d = s.textContent.split(yt), p = d.length - 1;
          if (p > 0) {
            s.textContent = ls ? ls.emptyScript : "";
            for (let m = 0; m < p; m++) s.append(d[m], Bn()), Pt.nextNode(), c.push({ type: 2, index: ++o });
            s.append(d[p], Bn());
          }
        }
      } else if (s.nodeType === 8) if (s.data === Ca) c.push({ type: 2, index: o });
      else {
        let d = -1;
        for (; (d = s.data.indexOf(yt, d + 1)) !== -1; ) c.push({ type: 7, index: o }), d += yt.length - 1;
      }
      o++;
    }
  }
  static createElement(e, t) {
    const n = Dt.createElement("template");
    return n.innerHTML = e, n;
  }
}
function un(i, e, t = i, n) {
  var a, r;
  if (e === nt) return e;
  let s = n !== void 0 ? (a = t._$Co) == null ? void 0 : a[n] : t._$Cl;
  const o = zn(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== o && ((r = s == null ? void 0 : s._$AO) == null || r.call(s, !1), o === void 0 ? s = void 0 : (s = new o(i), s._$AT(i, t, n)), n !== void 0 ? (t._$Co ?? (t._$Co = []))[n] = s : t._$Cl = s), s !== void 0 && (e = un(i, s._$AS(i, e.values), s, n)), e;
}
let $l = class {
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
    const { el: { content: t }, parts: n } = this._$AD, s = ((e == null ? void 0 : e.creationScope) ?? Dt).importNode(t, !0);
    Pt.currentNode = s;
    let o = Pt.nextNode(), a = 0, r = 0, c = n[0];
    for (; c !== void 0; ) {
      if (a === c.index) {
        let h;
        c.type === 2 ? h = new mn(o, o.nextSibling, this, e) : c.type === 1 ? h = new c.ctor(o, c.name, c.strings, this, e) : c.type === 6 && (h = new Al(o, this, e)), this._$AV.push(h), c = n[++r];
      }
      a !== (c == null ? void 0 : c.index) && (o = Pt.nextNode(), a++);
    }
    return Pt.currentNode = Dt, s;
  }
  p(e) {
    let t = 0;
    for (const n of this._$AV) n !== void 0 && (n.strings !== void 0 ? (n._$AI(e, n, t), t += n.strings.length - 2) : n._$AI(e[t])), t++;
  }
};
class mn {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, t, n, s) {
    this.type = 2, this._$AH = D, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    e = un(this, e, t), zn(e) ? e === D || e == null || e === "" ? (this._$AH !== D && this._$AR(), this._$AH = D) : e !== this._$AH && e !== nt && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : xl(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== D && zn(this._$AH) ? this._$AA.nextSibling.data = e : this.T(Dt.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var o;
    const { values: t, _$litType$: n } = e, s = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = Rn.createElement(Na(n.h, n.h[0]), this.options)), n);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === s) this._$AH.p(t);
    else {
      const a = new $l(s, this), r = a.u(this.options);
      a.p(t), this.T(r), this._$AH = a;
    }
  }
  _$AC(e) {
    let t = uo.get(e.strings);
    return t === void 0 && uo.set(e.strings, t = new Rn(e)), t;
  }
  k(e) {
    fi(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let n, s = 0;
    for (const o of e) s === t.length ? t.push(n = new mn(this.O(Bn()), this.O(Bn()), this, this.options)) : n = t[s], n._$AI(o), s++;
    s < t.length && (this._$AR(n && n._$AB.nextSibling, s), t.length = s);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    var n;
    for ((n = this._$AP) == null ? void 0 : n.call(this, !1, !0, t); e !== this._$AB; ) {
      const s = oo(e).nextSibling;
      oo(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var t;
    this._$AM === void 0 && (this._$Cv = e, (t = this._$AP) == null || t.call(this, e));
  }
}
let ys = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, n, s, o) {
    this.type = 1, this._$AH = D, this._$AN = void 0, this.element = e, this.name = t, this._$AM = s, this.options = o, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(new String()), this.strings = n) : this._$AH = D;
  }
  _$AI(e, t = this, n, s) {
    const o = this.strings;
    let a = !1;
    if (o === void 0) e = un(this, e, t, 0), a = !zn(e) || e !== this._$AH && e !== nt, a && (this._$AH = e);
    else {
      const r = e;
      let c, h;
      for (e = o[0], c = 0; c < o.length - 1; c++) h = un(this, r[n + c], t, c), h === nt && (h = this._$AH[c]), a || (a = !zn(h) || h !== this._$AH[c]), h === D ? e = D : e !== D && (e += (h ?? "") + o[c + 1]), this._$AH[c] = h;
    }
    a && !s && this.j(e);
  }
  j(e) {
    e === D ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
};
class Sl extends ys {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === D ? void 0 : e;
  }
}
let Ml = class extends ys {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== D);
  }
};
class El extends ys {
  constructor(e, t, n, s, o) {
    super(e, t, n, s, o), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = un(this, e, t, 0) ?? D) === nt) return;
    const n = this._$AH, s = e === D && n !== D || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, o = e !== D && (n === D || s);
    s && this.element.removeEventListener(this.name, this, n), o && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var t;
    typeof this._$AH == "function" ? this._$AH.call(((t = this.options) == null ? void 0 : t.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Al {
  constructor(e, t, n) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    un(this, e);
  }
}
const Ol = { I: mn }, Ps = Tn.litHtmlPolyfillSupport;
Ps == null || Ps(Rn, mn), (Tn.litHtmlVersions ?? (Tn.litHtmlVersions = [])).push("3.3.3");
const _l = (i, e, t) => {
  const n = (t == null ? void 0 : t.renderBefore) ?? e;
  let s = n._$litPart$;
  if (s === void 0) {
    const o = (t == null ? void 0 : t.renderBefore) ?? null;
    n._$litPart$ = s = new mn(e.insertBefore(Bn(), o), o, void 0, t ?? {});
  }
  return s._$AI(i), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const zt = globalThis;
let Ce = class extends Yt {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = _l(t, this.renderRoot, this.renderOptions);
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
    return nt;
  }
};
var Ea;
Ce._$litElement$ = !0, Ce.finalized = !0, (Ea = zt.litElementHydrateSupport) == null || Ea.call(zt, { LitElement: Ce });
const Ns = zt.litElementPolyfillSupport;
Ns == null || Ns({ LitElement: Ce });
(zt.litElementVersions ?? (zt.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Cl = { attribute: !0, type: String, converter: rs, reflect: !1, hasChanged: pi }, Tl = (i = Cl, e, t) => {
  const { kind: n, metadata: s } = t;
  let o = globalThis.litPropertyMetadata.get(s);
  if (o === void 0 && globalThis.litPropertyMetadata.set(s, o = /* @__PURE__ */ new Map()), n === "setter" && ((i = Object.create(i)).wrapped = !0), o.set(t.name, i), n === "accessor") {
    const { name: a } = t;
    return { set(r) {
      const c = e.get.call(this);
      e.set.call(this, r), this.requestUpdate(a, c, i, !0, r);
    }, init(r) {
      return r !== void 0 && this.C(a, void 0, i, r), r;
    } };
  }
  if (n === "setter") {
    const { name: a } = t;
    return function(r) {
      const c = this[a];
      e.call(this, r), this.requestUpdate(a, c, i, !0, r);
    };
  }
  throw Error("Unsupported decorator location: " + n);
};
function R(i) {
  return (e, t) => typeof t == "object" ? Tl(i, e, t) : ((n, s, o) => {
    const a = s.hasOwnProperty(o);
    return s.constructor.createProperty(o, n), a ? Object.getOwnPropertyDescriptor(s, o) : void 0;
  })(i, e, t);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function C(i) {
  return R({ ...i, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Pl = (i, e, t) => (t.configurable = !0, t.enumerable = !0, Reflect.decorate && typeof e != "object" && Object.defineProperty(i, e, t), t);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Nl(i, e) {
  return (t, n, s) => {
    const o = (a) => {
      var r;
      return ((r = a.renderRoot) == null ? void 0 : r.querySelector(i)) ?? null;
    };
    return Pl(t, n, { get() {
      return o(this);
    } });
  };
}
class an extends Error {
  constructor(e, t, n = [], s) {
    super(t), this.code = e, this.errors = n, this.impact = s;
  }
}
class Bl {
  constructor(e) {
    this.hass = e;
  }
  async ws(e) {
    try {
      return await this.hass.callWS(e);
    } catch (t) {
      const n = t;
      throw new an(n.code ?? "unknown", n.message ?? String(t), n.errors ?? [], n.impact);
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
  setSheets(e, t, n) {
    return this.ws({ type: "yaac/plans/sheets", plan_id: e, sheets: t, rev: n });
  }
  subscribeLive(e, t) {
    return this.subscribe(t, { type: "yaac/live/subscribe", plan_id: e });
  }
  async subscribe(e, t) {
    if (!this.hass.connection) throw new an("unsupported", "no websocket connection");
    try {
      const n = await this.hass.connection.subscribeMessage(e, t);
      return () => void Promise.resolve(n()).catch(() => {
      });
    } catch (n) {
      const s = n;
      throw new an(s.code ?? "unknown", s.message ?? String(n));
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
const zl = { id: "1", name: "Sheet 1" }, tt = "General", Rl = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], Ba = (i) => Rl.includes(i), za = (i) => i.startsWith("REF_OUT_"), Ll = (i) => Ba(i) && /_(TEXT|DATA)$/.test(i);
function Ue(i) {
  var e;
  return (e = i.sheets) != null && e.length ? i.sheets : [zl];
}
function Re(i, e) {
  const t = Ue(i);
  return e.sheet && t.some((n) => n.id === e.sheet) ? e.sheet : t[0].id;
}
const et = (i) => i.enabled !== !1;
function Dl(i, e, t) {
  return i.map((n) => {
    if (n.id !== e) return n;
    const { enabled: s, ...o } = n;
    return t ? o : { ...o, enabled: !1 };
  });
}
function Il(i, e, t, n) {
  const s = n && t && Ue(i).length > 1;
  return { move: s, remove: s && !i.blocks.some((o) => Re(i, o) === e) };
}
function jl(i) {
  const e = new Set(Ue(i).map((n) => n.id));
  let t = e.size + 1;
  for (; e.has(String(t)); ) t++;
  return String(t);
}
function Hl(i, e, t) {
  const n = new Map(i.blocks.map((s) => [s.id, e.has(s.id) ? t : Re(i, s)]));
  return i.wires.filter((s) => n.get(s.from[0]) !== n.get(s.to[0]));
}
function Ul(i) {
  var n;
  const e = /* @__PURE__ */ new Map();
  for (const s of i) {
    const o = ((n = s.group) == null ? void 0 : n.trim()) || tt;
    (e.get(o) ?? e.set(o, []).get(o)).push(s);
  }
  const t = (s) => (s.name || s.id).toLocaleLowerCase();
  return [...e.entries()].sort(([s], [o]) => s === tt ? -1 : o === tt ? 1 : s.localeCompare(o)).map(([s, o]) => ({ group: s, plans: o.sort((a, r) => t(a).localeCompare(t(r))) }));
}
class Kt {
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
class po {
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
function Wl(i) {
  const e = Ue(i);
  return i.blocks.filter((t) => Ba(t.type)).map((t) => {
    var s;
    const n = Re(i, t);
    return {
      name: String(t.params.name ?? ""),
      dir: za(t.type) ? "out" : "in",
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
function Ra(i, e) {
  return [...i.filter((t) => t.plan_id !== e.id), ...Wl(e)];
}
function La(i, e) {
  const t = /* @__PURE__ */ new Map(), n = (s) => s.plan_id === e.id ? s.sheet_name || s.sheet : `${s.plan_name} / ${s.sheet_name || s.sheet}`;
  for (const s of i) {
    if (s.plan_id !== e.id) continue;
    const o = i.filter((c) => c.name === s.name && c.dir !== s.dir && s.name), a = s.dir === "out" ? "→" : "←";
    let r;
    s.name ? o.length ? o.length === 1 ? r = `${a} ${n(o[0])}` : s.dir === "in" ? r = l("← {n} senders", { n: o.length }) : r = l("{arrow} {n} targets", { arrow: a, n: o.length }) : r = s.dir === "out" ? l("→ (unused)") : l("← no source!") : r = l("no name"), t.set(s.block_id, { label: r, targets: o, ok: !!o.length || s.dir === "out" });
  }
  return t;
}
function Vl(i, e, t) {
  const n = La(i, e).get(t);
  if (!n) return [];
  const s = n.targets.map((a) => ({
    label: `${a.plan_name || a.plan_id} / ${a.sheet_name || a.sheet} / ${a.block_id}`,
    plan_id: a.plan_id,
    sheet: a.sheet,
    block_id: a.block_id,
    current: a.plan_id === e.id
  })), o = (a, r) => a.localeCompare(r, void 0, { numeric: !0, sensitivity: "base" });
  return s.sort((a, r) => Number(r.current) - Number(a.current) || o(a.label, r.label));
}
function Fl(i, e, t, n) {
  const s = e.blocks.find((o) => o.id === t);
  return !s || !za(s.type) || Ll(s.type) || !n ? [] : Ra(i, e).filter((o) => o.dir === "in" && o.name === n);
}
class ql {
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
function Kl(i, e) {
  let t = 0;
  for (const n of e) {
    const s = i.blocks.find((o) => o.id === n.block_id && o.params.name === n.from);
    s && (s.params = { ...s.params, name: n.to }, t++);
  }
  return t;
}
function Gl(i) {
  const e = i.filter((t) => t.dir === "out").map((t) => t.name);
  return [.../* @__PURE__ */ new Set([...e, ...i.map((t) => t.name)])].filter(Boolean).sort((t, n) => t.localeCompare(n));
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Xl = { CHILD: 2 }, Da = (i) => (...e) => ({ _$litDirective$: i, values: e });
let Ia = class {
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
const Jl = {}, Gt = Da(class extends Ia {
  constructor() {
    super(...arguments), this.ot = Jl;
  }
  render(i, e) {
    return e();
  }
  update(i, [e, t]) {
    if (Array.isArray(e)) {
      if (Array.isArray(this.ot) && this.ot.length === e.length && e.every((n, s) => n === this.ot[s])) return nt;
    } else if (this.ot === e) return nt;
    return this.ot = Array.isArray(e) ? Array.from(e) : e, this.render(e, t);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: Zl } = Ol, fo = (i) => i, mo = () => document.createComment(""), Sn = (i, e, t) => {
  var o;
  const n = i._$AA.parentNode, s = e === void 0 ? i._$AB : e._$AA;
  if (t === void 0) {
    const a = n.insertBefore(mo(), s), r = n.insertBefore(mo(), s);
    t = new Zl(a, r, i, i.options);
  } else {
    const a = t._$AB.nextSibling, r = t._$AM, c = r !== i;
    if (c) {
      let h;
      (o = t._$AQ) == null || o.call(t, i), t._$AM = i, t._$AP !== void 0 && (h = i._$AU) !== r._$AU && t._$AP(h);
    }
    if (a !== s || c) {
      let h = t._$AA;
      for (; h !== a; ) {
        const u = fo(h).nextSibling;
        fo(n).insertBefore(h, s), h = u;
      }
    }
  }
  return t;
}, Ot = (i, e, t = i) => (i._$AI(e, t), i), Yl = {}, Ql = (i, e = Yl) => i._$AH = e, ec = (i) => i._$AH, Bs = (i) => {
  i._$AR(), i._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const yo = (i, e, t) => {
  const n = /* @__PURE__ */ new Map();
  for (let s = e; s <= t; s++) n.set(i[s], s);
  return n;
}, zs = Da(class extends Ia {
  constructor(i) {
    if (super(i), i.type !== Xl.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(i, e, t) {
    let n;
    t === void 0 ? t = e : e !== void 0 && (n = e);
    const s = [], o = [];
    let a = 0;
    for (const r of i) s[a] = n ? n(r, a) : a, o[a] = t(r, a), a++;
    return { values: o, keys: s };
  }
  render(i, e, t) {
    return this.dt(i, e, t).values;
  }
  update(i, [e, t, n]) {
    const s = ec(i), { values: o, keys: a } = this.dt(e, t, n);
    if (!Array.isArray(s)) return this.ut = a, o;
    const r = this.ut ?? (this.ut = []), c = [];
    let h, u, d = 0, p = s.length - 1, m = 0, v = o.length - 1;
    for (; d <= p && m <= v; ) if (s[d] === null) d++;
    else if (s[p] === null) p--;
    else if (r[d] === a[m]) c[m] = Ot(s[d], o[m]), d++, m++;
    else if (r[p] === a[v]) c[v] = Ot(s[p], o[v]), p--, v--;
    else if (r[d] === a[v]) c[v] = Ot(s[d], o[v]), Sn(i, c[v + 1], s[d]), d++, v--;
    else if (r[p] === a[m]) c[m] = Ot(s[p], o[m]), Sn(i, s[d], s[p]), p--, m++;
    else if (h === void 0 && (h = yo(a, m, v), u = yo(r, d, p)), h.has(r[d])) if (h.has(r[p])) {
      const f = u.get(a[m]), b = f !== void 0 ? s[f] : null;
      if (b === null) {
        const g = Sn(i, s[d]);
        Ot(g, o[m]), c[m] = g;
      } else c[m] = Ot(b, o[m]), Sn(i, s[d], b), s[f] = null;
      m++;
    } else Bs(s[p]), p--;
    else Bs(s[d]), d++;
    for (; m <= v; ) {
      const f = Sn(i, c[v + 1]);
      Ot(f, o[m]), c[m++] = f;
    }
    for (; d <= p; ) {
      const f = s[d++];
      f !== null && Bs(f);
    }
    return this.ut = a, Ql(i, c), nt;
  }
}), vt = 24, rn = 16, tc = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", nc = {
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
function gs(i) {
  return nc[i];
}
const Rt = "n_inputs";
function ja(i, e = "") {
  return { id: i, name: e, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const Y = 10, _ = 2 * Y, Te = 20, ke = 20, ei = 80;
function se(i, e = Y) {
  return Math.round(i / e) * e;
}
function cs(i, e = {}) {
  const t = i.variadic;
  if (!t) return Object.keys(i.inputs).length;
  const n = e[Rt];
  return typeof n == "number" && Number.isInteger(n) ? Math.min(Math.max(n, t.min), t.max) : t.min;
}
function We(i, e = {}) {
  return i ? i.variadic ? Object.fromEntries(Object.entries(i.inputs).slice(0, cs(i, e))) : i.inputs : {};
}
function Ae(i, e) {
  var t;
  return ((t = i == null ? void 0 : i.labels) == null ? void 0 : t[e]) ?? e;
}
const Ha = 14, kt = "NOTE", ie = "FRAME", Ua = 36;
function Ln(i) {
  const e = (t, n) => typeof t == "number" ? t : n;
  return {
    w: se(Math.min(4e3, Math.max(80, e(i.width, 400))), Y),
    h: se(Math.min(4e3, Math.max(60, e(i.height, 240))), Y)
  };
}
const Wa = 10, sc = 14, ic = 6.4;
function oc(i) {
  const e = typeof i.width == "number" ? i.width : 200;
  return se(Math.min(800, Math.max(80, e)), Y);
}
function Va(i, e) {
  return Fa(i, Math.max(4, Math.floor((e - 2 * Wa) / ic)));
}
function Fa(i, e) {
  const t = [];
  for (const n of (i ?? "").split(/\r?\n/)) {
    let s = "";
    for (const o of n.split(/\s+/).filter(Boolean)) {
      let a = o;
      for (; a.length > e; )
        s && t.push(s), t.push(a.slice(0, e)), a = a.slice(e), s = "";
      s ? s.length + 1 + a.length <= e ? s += ` ${a}` : (t.push(s), s = a) : s = a;
    }
    t.push(s);
  }
  return t;
}
function qa(i, e) {
  const t = oc(i), n = e ? Va(e, t).length : 1;
  return { w: t, h: se(n * sc + 2 * Wa, Y) };
}
function $e(i, e = {}, t) {
  if (!i) return { w: ei, h: Te + ke };
  if (i.box) return { w: i.box.w, h: i.box.h };
  if (i.type === kt) return qa(e, t);
  if (i.type === ie) return Ln(e);
  if (i.category === "ref") return { w: 6 * Y, h: 2 * ke };
  const n = We(i, e), s = Math.max(Object.keys(n).length, Object.keys(i.outputs).length, 1), o = (u) => Ae(i, u).length, a = Math.max(0, ...Object.keys(n).map(o)) + Math.max(0, ...Object.keys(i.outputs).map(o)), r = gs(i.type) ? vt + 8 : 0, c = i.labels ? i.symbol.length * 7 + 24 : 0;
  return { w: Math.max(ei, se(Math.max(a * 7 + 30 + r, c), Y * 2)), h: Te + s * ke + (i.variadic ? Ha : 0) };
}
function mi(i) {
  const { w: e, h: t } = $e(i), n = (r) => r.length ? Math.max(...r.map((c) => c.length)) * 6.2 + 8 : 0, s = n(Object.keys(i.inputs).map((r) => Ae(i, r))), o = e - n(Object.keys(i.outputs).map((r) => Ae(i, r))), a = Math.max(1, Math.min(1.6, (o - s - 8) / vt, (t - Te - 8) / rn));
  return { x: (s + o) / 2, y: (Te + t) / 2, scale: a };
}
const $t = /^AREA_IN_/, St = /^AREA_OUT_/;
function Ka(i) {
  if ($t.test(i.type) || St.test(i.type)) return String(i.params.name ?? "");
  const e = i.params.entity_id || (i.type === "OUT_DATA" ? i.params.service : "");
  if (typeof e == "string" && e) return e.length > 26 ? `…${e.slice(-25)}` : e;
  const t = i.params.value;
  if (t !== null && typeof t == "object") {
    const n = JSON.stringify(t);
    return n.length > 26 ? `${n.slice(0, 25)}…` : n;
  }
  return t == null ? "" : String(t);
}
const go = 34, Rs = 6;
function Ga(i) {
  if (!i) return [];
  const e = Fa(i, go);
  if (e.length <= Rs) return e;
  const t = e[Rs - 1].slice(0, go - 2);
  return [...e.slice(0, Rs - 1), `${t} …`];
}
function Xa(i, e) {
  const t = Ka(i), n = Ga(i.comment), s = Math.max(t.length, ...n.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (s - e) / 2), h: (t ? 13 : 0) + n.length * 11 + 8 };
}
function st(i, e) {
  const { w: t, h: n } = $e(e, i.params, i.comment);
  return { x: i.x, y: i.y, w: t, h: n };
}
function pe(i, e) {
  if (!e) return [];
  const { w: t } = $e(e, i.params);
  if (e.box) return e.box.ports.map((s) => ({ ...s, x: i.x + s.x, y: i.y + s.y }));
  const n = [];
  if (e.category === "ref") {
    const s = i.y + ke;
    for (const o of Object.keys(e.inputs)) n.push({ name: o, x: i.x, y: s, dir: "in" });
    for (const o of Object.keys(e.outputs)) n.push({ name: o, x: i.x + t, y: s, dir: "out" });
    return n;
  }
  return Object.keys(We(e, i.params)).forEach(
    (s, o) => n.push({ name: s, x: i.x, y: i.y + Te + o * ke + ke / 2, dir: "in" })
  ), Object.keys(e.outputs).forEach(
    (s, o) => n.push({ name: s, x: i.x + t, y: i.y + Te + o * ke + ke / 2, dir: "out" })
  ), n;
}
function Ja(i, e, t = 15) {
  if (e.x >= i.x + 2 * t) {
    const s = se((i.x + e.x) / 2);
    return [i, { x: s, y: i.y }, { x: s, y: e.y }, e];
  }
  const n = Math.round((i.y + e.y) / 2);
  return [i, { x: i.x + t, y: i.y }, { x: i.x + t, y: n }, { x: e.x - t, y: n }, { x: e.x - t, y: e.y }, e];
}
function Xt(i, e) {
  const t = Math.round(e.c);
  (i.get(t) ?? i.set(t, []).get(t)).push(e);
}
const hs = Math.ceil(Y / 2) - 1;
function Za(i, e, t, n, s) {
  const o = Math.round(e);
  for (let a = -hs; a <= hs; a++) {
    const r = i.get(o + a);
    if (r) {
      for (const c of r) if (c.net !== s && c.lo < n - 0.5 && t < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function Jt(i, e, t, n, s) {
  const o = Math.round(e);
  let a = 0;
  for (let r = -hs; r <= hs; r++) {
    const c = i.get(o + r);
    if (c)
      for (const h of c) {
        const u = Math.min(n, h.hi) - Math.max(t, h.lo);
        h.net !== s && u > 0.5 && (a += hc + u);
      }
  }
  return a;
}
function Ls(i, e, t, n, s) {
  return Za(i, e, Math.min(t, n), Math.max(t, n), s) ? er : 0;
}
const Ya = 300, ti = 120, ac = 60;
function Qa(i, e) {
  if (i.type === ie) return [];
  const { w: t, h: n } = $e(e, i.params, i.comment), [s, o] = Un(i, e), a = [{ x: i.x, y: i.y, w: t, h: n, hit: Ya }];
  return s && a.push({ ...s, hit: ti }), o && a.push({ ...o, hit: ti / 2 }), a;
}
const rc = Y;
function Un(i, e) {
  if (i.type === ie || i.type === kt) return [void 0, void 0];
  const { w: t, h: n } = $e(e, i.params, i.comment), s = Xa(i, t), o = rc;
  return [s.h > 8 ? { x: i.x - s.ext - o, y: i.y + n, w: t + 2 * s.ext + 2 * o, h: s.h - 8 + o } : void 0, { x: i.x - o, y: i.y - 14 - o, w: Math.min(t, 60) + 2 * o, h: 12 + o }];
}
const Be = 100;
class lc {
  constructor(e) {
    this.cells = /* @__PURE__ */ new Map();
    const t = e.filter((n) => n.hit === Ya).map((n) => ({ x: n.x - _, y: n.y - _, w: n.w + 2 * _, h: n.h + 2 * _, hit: ac }));
    this.halos = new Set(t), this.list = [...e, ...t];
    for (const n of this.list)
      for (let s = Math.floor(n.x / Be); s <= Math.floor((n.x + n.w) / Be); s++)
        for (let o = Math.floor(n.y / Be); o <= Math.floor((n.y + n.h) / Be); o++) {
          const a = s * 100003 + o;
          (this.cells.get(a) ?? this.cells.set(a, []).get(a)).push(n);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(e, t, n) {
    if (!this.list.length) return 0;
    const [s, o] = t < n ? [t, n] : [n, t], a = Math.floor(e / Be), r = Math.floor(s / Be);
    let c = 0;
    for (let h = r; h <= Math.floor(o / Be); h++)
      for (const u of this.cells.get(h * 100003 + a) ?? [])
        Math.max(Math.floor(u.x / Be), r) === h && u.y + 0.5 < e && e < u.y + u.h - 0.5 && u.x + 0.5 < o && s < u.x + u.w - 0.5 && (!this.halos.has(u) || Math.min(o, u.x + u.w) - Math.max(s, u.x) > _ + 0.5) && (c += u.hit);
    return c;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(e, t, n) {
    if (!this.list.length) return 0;
    const [s, o] = t < n ? [t, n] : [n, t], a = Math.floor(e / Be), r = Math.floor(s / Be);
    let c = 0;
    for (let h = r; h <= Math.floor(o / Be); h++)
      for (const u of this.cells.get(a * 100003 + h) ?? [])
        Math.max(Math.floor(u.y / Be), r) === h && u.x + 0.5 < e && e < u.x + u.w - 0.5 && u.y + 0.5 < o && s < u.y + u.h - 0.5 && (!this.halos.has(u) || Math.min(o, u.y + u.h) - Math.max(s, u.y) > _ + 0.5) && (c += u.hit);
    return c;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(e, t, n, s) {
    const o = /* @__PURE__ */ new Set(), [a, r] = [Math.min(n, s) - 200, Math.max(n, s) + 200];
    for (const c of this.list)
      !this.halos.has(c) && c.x < t && e < c.x + c.w && c.y < r && a < c.y + c.h && (o.add(Math.floor(c.y / _) * _ - _), o.add(Math.ceil((c.y + c.h) / _) * _ + _));
    return [...o].sort((c, h) => Math.abs(c - (n + s) / 2) - Math.abs(h - (n + s) / 2)).slice(0, 12);
  }
}
const cc = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((i) => i * _), er = 1e3, vo = [...cc, ...[1, -1, 3, -3, 5, -5, 7, -7].map((i) => i * Y)], hc = 100, dc = 30, uc = 50, pc = 25, bo = 80, Xe = (i) => Math.abs(i % _) > 0.5 ? 1 : 0;
function Ds(i, e, t) {
  const n = [];
  for (let s = Math.ceil(i / Y) * Y; s <= e; s += Y) n.push(s);
  return n.sort((s, o) => Xe(s) - Xe(o) || Math.abs(s - t) - Math.abs(o - t) || o - s);
}
function fc(i, e, t = 15) {
  return e.x >= i.x + 2 * t;
}
function mc(i, e, t, n = []) {
  const s = [];
  for (const [d, p] of e) {
    const m = p.filter((x) => i[x].y === void 0 && i[x].xa === void 0 && i[x].xb === void 0);
    if (!m.length) continue;
    const v = i[m[0]].a, f = m.map((x) => i[x].b.y), [b, g] = [Math.min(v.y, ...f), Math.max(v.y, ...f)];
    if (g - b < 0.5) continue;
    const w = m.map((x) => i[x].x).find((x) => x !== void 0), k = Math.max(...m.map((x) => i[x].b.x)) - t / 2, $ = Math.min(...m.map((x) => i[x].b.x)) - t / 2;
    s.push({ net: d, lo: b, hi: g, minX: v.x + t / 2, maxX: $, src: v.y, dst: f, manual: w !== void 0 && w <= k ? w : void 0 });
  }
  const o = s.map((d, p) => p), a = (d) => o[d] === d ? d : o[d] = a(o[d]);
  for (let d = 0; d < s.length; d++)
    for (let p = d + 1; p < s.length; p++) {
      const [m, v] = [s[d], s[p]];
      m.minX < v.maxX && v.minX < m.maxX && m.lo < v.hi && v.lo < m.hi && (o[a(d)] = a(p));
    }
  const r = /* @__PURE__ */ new Map();
  s.forEach((d, p) => (r.get(a(p)) ?? r.set(a(p), []).get(a(p))).push(d));
  const c = (d, p) => d > p.lo + 0.5 && d < p.hi - 0.5, h = (d, p) => d.dst.filter((m) => c(m, p)).length + (c(p.src, d) ? 1 : 0), u = /* @__PURE__ */ new Map();
  for (const d of r.values()) {
    if (d.length < 2) continue;
    d.sort((z, q) => Math.min(...z.dst) - Math.min(...q.dst));
    const p = [];
    for (const z of d) {
      let q = 0, de = 1 / 0;
      for (let fe = 0; fe <= p.length; fe++) {
        const Me = p.slice(0, fe).reduce((Ne, ye) => Ne + h(ye, z), 0) + p.slice(fe).reduce((Ne, ye) => Ne + h(z, ye), 0);
        Me < de && ([q, de] = [fe, Me]);
      }
      p.splice(q, 0, z);
    }
    const m = Math.min(...p.map((z) => z.maxX));
    let v = Math.min(...p.map((z) => z.minX));
    const [f, b] = [Math.min(...p.map((z) => z.lo)), Math.max(...p.map((z) => z.hi))], g = n.filter((z) => z.hit >= ti && z.y < b && f < z.y + z.h && z.x + z.w > v && z.x + z.w < m).map((z) => z.x + z.w), w = Math.max(v, ...g);
    m - w >= (p.length + 1) * _ && (v = w);
    const [k, $] = [Math.ceil(v / _) * _, Math.floor(m / _) * _], x = Math.max(k, Math.floor(((v + m) / 2 - (p.length - 1) * _ / 2) / _) * _), B = [{ k: -1, x: k - _ }];
    p.forEach((z, q) => z.manual !== void 0 && B.push({ k: q, x: z.manual })), B.push({ k: p.length, x: $ + _ });
    for (let z = 0; z < B.length - 1; z++) {
      const [q, de] = [B[z], B[z + 1]], [fe, Me] = [Math.floor(q.x / _ + 1 + 1e-6) * _, Math.ceil(de.x / _ - 1 - 1e-6) * _], Ne = fe + (de.k - q.k - 2) * _ <= Me;
      for (let ye = q.k + 1; ye < de.k; ye++) {
        const M = x + ye * _;
        u.set(p[ye].net, Ne ? Math.min(Math.max(M, fe + (ye - q.k - 1) * _), Me - (de.k - ye - 1) * _) : M);
      }
    }
  }
  return u;
}
function tr(i, e = 15, t = []) {
  const n = new lc(t), s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), a = new Array(i.length), r = /* @__PURE__ */ new Map();
  i.forEach((M, E) => {
    fc(M.a, M.b, e) && (r.get(M.net) ?? r.set(M.net, []).get(M.net)).push(E);
  });
  const c = /* @__PURE__ */ new Map(), h = gn + yn - 1, u = (M, E, A) => M > E + 1 && M < A - 1, d = (M, E) => {
    let A = 0;
    for (let P = 1; P < E.length - 1; P++) {
      const U = E[P];
      for (const G of [E[P - 1], E[P + 1]]) {
        if (G.y !== U.y || G.x === U.x) continue;
        const te = Math.sign(G.x - U.x);
        for (let Z = 1; Z <= h; Z++)
          for (const ae of s.get(Math.round(U.x) + te * Z) ?? []) ae.net !== M && u(U.y, ae.lo, ae.hi) && A++;
      }
    }
    for (let P = 0; P < E.length - 1; P++) {
      const [U, G] = [E[P], E[P + 1]];
      if (U.x !== G.x) continue;
      const [te, Z] = [Math.min(U.y, G.y), Math.max(U.y, G.y)];
      for (let ae = -h; ae <= h; ae++)
        for (const re of c.get(Math.round(U.x) + ae) ?? [])
          re.net !== M && re.s === Math.sign(U.x - re.x) && u(re.y, te, Z) && A++;
    }
    return A * pc;
  }, p = (M, E) => {
    let A = 0;
    for (let P = 0; P < E.length - 1; P++) {
      const [U, G] = [E[P], E[P + 1]], te = U.y === G.y, [Z, ae, re] = te ? [U.y, Math.min(U.x, G.x), Math.max(U.x, G.x)] : [U.x, Math.min(U.y, G.y), Math.max(U.y, G.y)];
      for (const [ge, ve] of te ? s : o)
        if (u(ge, ae, re))
          for (const le of ve) le.net !== M && u(Z, le.lo, le.hi) && A++;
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
      P.x === U.x ? Xt(s, { c: P.x, lo: Math.min(P.y, U.y), hi: Math.max(P.y, U.y), net: E }) : Xt(o, { c: P.y, lo: Math.min(P.x, U.x), hi: Math.max(P.x, U.x), net: E });
    }
  }, v = (M) => {
    for (const E of i)
      M !== void 0 && E.net !== M || (Xt(o, { c: E.a.y, lo: E.a.x, hi: E.a.x + e / 2, net: E.net }), Xt(o, { c: E.b.y, lo: E.b.x - e / 2, hi: E.b.x, net: E.net }));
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
  }, w = /* @__PURE__ */ new Map(), k = /* @__PURE__ */ new Set();
  for (const [M, E] of r) {
    const A = i[E[0]].a;
    Xt(w, { c: A.y, lo: A.x, hi: Math.min(...E.map((P) => i[P].b.x)), net: M });
    for (const P of E) Xt(w, { c: i[P].b.y, lo: A.x, hi: i[P].b.x, net: M });
  }
  const $ = (M, E, A, P) => {
    const [U, G] = A < P ? [A, P] : [P, A];
    let te = 0;
    for (const Z of w.get(Math.round(E)) ?? []) Z.net !== M && !k.has(Z.net) && Z.lo < G - 0.5 && U < Z.hi - 0.5 && te++;
    return te * uc;
  }, x = (M) => Math.min(...M.map((E) => i[E].b.x)) - i[M[0]].a.x, B = [...r].sort(([, M], [, E]) => x(M) - x(E)), z = mc(i, r, e, t), q = (M, E, A, P) => Ls(s, E, A, P, M) + n.v(E, A, P), de = (M, E, A, P) => Jt(o, E, Math.min(A, P), Math.max(A, P), M) + n.h(E, A, P) + $(M, E, A, P), fe = (M, E, A, P, U, G, te) => {
    const Z = P.map((re) => de(A, M.y, M.x, re)), ae = U.map((re) => de(A, E.y, re, E.x));
    for (const re of G) {
      const ge = P.map((le, be) => dc + Z[be] + q(A, le, M.y, re)), ve = U.map((le, be) => ae[be] + q(A, le, re, E.y));
      P.forEach(
        (le, be) => U.forEach((S, N) => {
          if (S <= le || ge[be] + ve[N] >= te.cost) return;
          let H = ge[be] + ve[N] + de(A, re, le, S) + bo * (Xe(re) + Xe(le) + Xe(S));
          if (H >= te.cost) return;
          const V = [M, { x: le, y: M.y }, { x: le, y: re }, { x: S, y: re }, { x: S, y: E.y }, E];
          H += d(A, V), H < te.cost && (te = { cost: H, pts: V });
        })
      );
    }
    return te;
  }, Me = (M) => {
    const E = (A) => M.slice().sort((P, U) => Xe(P) - Xe(U) || A * (P - U)).slice(0, 6);
    return [E(1), E(-1)];
  }, Ne = (M, E) => {
    const A = Math.round((M.y + E.y) / 2 / _) * _;
    return [...vo.map((P) => A + P), ...n.around(M.x, E.x, M.y, E.y)];
  };
  for (const [M, E] of B) {
    k.add(M);
    const A = i[E[0]].a, P = A.x + e / 2, U = E.filter((O) => i[O].y !== void 0 || i[O].xa !== void 0 || i[O].xb !== void 0);
    for (const O of U) {
      const { b: T, y: j, xa: ne, xb: Q } = i[O], [he, me] = Me(Ds(P + 0.5, T.x - e / 2 - 0.5, A.x)), De = ne !== void 0 ? [Math.max(ne, P)] : he, Ms = Q !== void 0 ? [Math.min(Q, T.x - e / 2)] : me, Fe = se((A.x + T.x) / 2), qt = { cost: 1 / 0, pts: [A, { x: Fe, y: A.y }, { x: Fe, y: T.y }, T] };
      a[O] = Nt(fe(A, T, M, De, Ms, j !== void 0 ? [j] : Ne(A, T), qt).pts), m(a[O], M);
    }
    const G = E.filter((O) => !U.includes(O));
    if (!G.length) continue;
    const te = Math.min(...G.map((O) => i[O].b.x)), Z = G.map((O) => i[O].b.y), ae = Math.min(A.y, ...Z), re = Math.max(A.y, ...Z), ge = te - e / 2, ve = G.map((O) => i[O].x).find((O) => O !== void 0), le = (O) => G.map((T) => {
      const j = (Q) => Math.floor((i[T].b.x - e / 2) / Q) * Q, ne = O <= i[T].b.x - e / 2 ? O : Math.max(P, j(_) >= P ? j(_) : j(Y));
      return Nt([A, { x: ne, y: A.y }, { x: ne, y: i[T].b.y }, i[T].b]);
    }), be = (O) => {
      le(O).forEach((T, j) => {
        a[G[j]] = T, m(T, M);
      });
    }, S = Math.max(...G.map((O) => i[O].b.x)) - e / 2;
    if (ve !== void 0 && ve <= S) {
      be(Math.max(ve, P));
      continue;
    }
    const N = se((A.x + te) / 2), H = (O) => (Za(s, O, ae, re, M) ? er : 0) + Jt(o, A.y, A.x, O, M) + n.h(A.y, A.x, O) + n.v(O, ae, re) + G.reduce((T, j) => T + Jt(o, i[j].b.y, O, i[j].b.x, M) + n.h(i[j].b.y, O, i[j].b.x), 0), V = () => {
      const O = ve !== void 0 ? ge : z.get(M) ?? N, T = Ds(P + 0.5, ge - 0.5, O).filter((Q) => H(Q) === 0), j = T.filter((Q) => le(Q).every((he) => d(M, he) === 0)), ne = (Q) => le(Q).reduce((he, me) => he + 1e3 * p(M, me), 0) + G.reduce((he, me) => he + $(M, i[me].b.y, Q, i[me].b.x), 0) + $(M, A.y, A.x, Q);
      return j.length ? j.reduce((Q, he) => ne(he) < ne(Q) ? he : Q) : T[0];
    }, I = V();
    if (I !== void 0) {
      be(I);
      const O = {
        net: M,
        x: I,
        lo: P,
        hi: ge,
        crossings: () => G.reduce((T, j) => T + p(M, a[j]), 0),
        fits: (T) => H(T) === 0 && le(T).every((j) => d(M, j) === 0),
        place: (T) => {
          f(M), be(T), O.x = T;
        },
        again: () => {
          const T = O.crossings();
          if (!T) return !1;
          const j = V();
          return j === void 0 || le(j).reduce((ne, Q) => ne + p(M, Q), 0) >= T ? !1 : (O.place(j), !0);
        }
      };
      b.push(O);
      continue;
    }
    for (const O of G) {
      const T = i[O].b, j = se((A.x + T.x) / 2), ne = Ds(P + 0.5, T.x - e / 2 - 0.5, j);
      let Q = { cost: 1 / 0, pts: [A, { x: j, y: A.y }, { x: j, y: T.y }, T] };
      for (const he of ne) {
        let me = de(M, A.y, A.x, he) + q(M, he, A.y, T.y) + de(M, T.y, he, T.x);
        const De = [A, { x: he, y: A.y }, { x: he, y: T.y }, T];
        if (me < Q.cost && (me += d(M, De)), me < Q.cost && (Q = { cost: me, pts: De }), me === 0) break;
      }
      if (Q.cost > 0) {
        const [he, me] = Me(ne);
        Q = fe(A, T, M, he, me, Ne(A, T), Q);
      }
      a[O] = Nt(Q.pts), m(a[O], M);
    }
  }
  let ye = 300;
  for (let M = 0; M < 3; M++) {
    let E = !1;
    for (const A of b) E = A.again() || E;
    for (const A of b)
      for (const P of b)
        A !== P && ye > 0 && A.crossings() > 0 && P.crossings() > 0 && (ye--, g(A, P) && (E = !0));
    if (!E) break;
  }
  return i.forEach(({ a: M, b: E, net: A, y: P, xa: U, xb: G }, te) => {
    if (a[te]) return;
    const Z = Ja(M, E, e);
    if (Z.length === 6) {
      const ae = [0, 1, 2, 3], re = Math.ceil(Z[1].x / _) * _, ge = Math.floor(Z[3].x / _) * _;
      Z[2].y = Math.round(Z[2].y / _) * _;
      const ve = U !== void 0 ? [Math.max(U, M.x + e / 2)] : ae.map((N) => re + N * _), le = G !== void 0 ? [Math.min(G, E.x - e / 2)] : ae.map((N) => ge - N * _), be = P !== void 0 ? [P] : [...vo.map((N) => Z[2].y + N), ...n.around(Math.min(M.x, E.x) - e, Math.max(M.x, E.x) + e, M.y, E.y)];
      let S = { cost: 1 / 0, x1: ve[0], x2: le[0], y: be[0] };
      e: for (const N of be)
        for (const H of ve)
          for (const V of le) {
            const I = Jt(o, M.y, M.x, H, A) + Ls(s, H, M.y, N, A) + Jt(o, N, Math.min(H, V), Math.max(H, V), A) + Ls(s, V, N, E.y, A) + Jt(o, E.y, V, E.x, A) + n.h(M.y, M.x, H) + n.v(H, M.y, N) + n.h(N, H, V) + n.v(V, N, E.y) + n.h(E.y, V, E.x) + d(A, [M, { x: H, y: M.y }, { x: H, y: N }, { x: V, y: N }, { x: V, y: E.y }, E]) + bo * Xe(N);
            if (I < S.cost && (S = { cost: I, x1: H, x2: V, y: N }), I === 0) break e;
          }
      Z[1] = { x: S.x1, y: M.y }, Z[2] = { x: S.x1, y: S.y }, Z[3] = { x: S.x2, y: S.y }, Z[4] = { x: S.x2, y: E.y };
    }
    a[te] = Nt(Z), m(a[te], A);
  }), { routes: a, junctions: bc(i.map((M) => M.net), a) };
}
function wo(i, e, t = Y / 2) {
  const n = i.flatMap((o, a) => o.slice(1).map((r, c) => ({ net: e[a], p: o[c], q: r }))), s = [];
  for (let o = 0; o < n.length; o++)
    for (let a = o + 1; a < n.length; a++) {
      const [r, c] = [n[o], n[a]];
      if (r.net === c.net) continue;
      const h = r.p.y === r.q.y && c.p.y === c.q.y && Math.abs(r.p.y - c.p.y) < t, u = !h && r.p.x === r.q.x && c.p.x === c.q.x && Math.abs(r.p.x - c.p.x) < t;
      if (!h && !u) continue;
      const d = h ? "x" : "y", p = Math.max(Math.min(r.p[d], r.q[d]), Math.min(c.p[d], c.q[d])), m = Math.min(Math.max(r.p[d], r.q[d]), Math.max(c.p[d], c.q[d]));
      m - p > 0.5 && s.push({ dir: h ? "h" : "v", c: h ? r.p.y : r.p.x, lo: p, hi: m });
    }
  return s;
}
function yc(i, e, t, n, s = Y) {
  const o = /* @__PURE__ */ new Map();
  e.forEach((c, h) => {
    const u = `${c}|${t[h][1]}`;
    (o.get(u) ?? o.set(u, []).get(u)).push(h);
  });
  const a = (c, h, u, d, p, m) => (o.get(`${c}|${h}`) ?? []).some((v) => {
    const f = i[v];
    for (let b = 0; b < f.length - 1; b++) {
      const [g, w] = [f[b], f[b + 1]];
      if (u ? g.y !== w.y || Math.abs(g.y - d) > 0.5 : g.x !== w.x || Math.abs(g.x - d) > 0.5) continue;
      const [k, $] = u ? [Math.min(g.x, w.x), Math.max(g.x, w.x)] : [Math.min(g.y, w.y), Math.max(g.y, w.y)];
      if (k <= p + 0.5 && m - 0.5 <= $) return !0;
    }
    return !1;
  }), r = [];
  for (let c = 0; c < i.length; c++) {
    const h = i[c];
    for (let u = 0; u < h.length - 1; u++) {
      const [d, p] = [h[u], h[u + 1]], m = d.y === p.y;
      for (const { id: v, r: f } of n) {
        if (v === t[c][0] || v === t[c][1]) continue;
        const [b, g, w, k] = [f.x - s, f.x + f.w + s, f.y - s, f.y + f.h + s], [$, x] = m ? [Math.max(Math.min(d.x, p.x), b), Math.min(Math.max(d.x, p.x), g)] : [Math.max(Math.min(d.y, p.y), w), Math.min(Math.max(d.y, p.y), k)];
        (m ? w + 0.5 < d.y && d.y < k - 0.5 : b + 0.5 < d.x && d.x < g - 0.5) && x - $ > s + 0.5 && !a(e[c], v, m, m ? d.y : d.x, $, x) && r.push({ dir: m ? "h" : "v", c: m ? d.y : d.x, r: f, id: v, n: c });
      }
    }
  }
  return r;
}
function gc(i, e) {
  const t = [];
  return i.forEach((n, s) => {
    for (let o = 0; o < n.length - 1; o++) {
      const [a, r] = [n[o], n[o + 1]], c = a.y === r.y;
      for (const { id: h, r: u } of e)
        (c ? u.y + 0.5 < a.y && a.y < u.y + u.h - 0.5 && Math.max(a.x, r.x) > u.x + 0.5 && Math.min(a.x, r.x) < u.x + u.w - 0.5 : u.x + 0.5 < a.x && a.x < u.x + u.w - 0.5 && Math.max(a.y, r.y) > u.y + 0.5 && Math.min(a.y, r.y) < u.y + u.h - 0.5) && t.push({ dir: c ? "h" : "v", c: c ? a.y : a.x, r: u, id: h, n: s });
    }
  }), t;
}
function vc(i) {
  const e = [];
  for (const t of i)
    for (let n = 0; n < t.length - 1; n++) {
      const [s, o] = [t[n], t[n + 1]];
      s.y === o.y && s.x !== o.x && Xe(s.y) ? e.push({ dir: "h", c: s.y }) : s.x === o.x && s.y !== o.y && Xe(s.x) && e.push({ dir: "v", c: s.x });
    }
  return e;
}
function bc(i, e) {
  const t = /* @__PURE__ */ new Map();
  i.forEach((s, o) => (t.get(s) ?? t.set(s, []).get(s)).push(e[o]));
  const n = [];
  for (const [s, o] of t) {
    if (o.length < 2) continue;
    const a = [];
    for (const c of o) for (let h = 0; h < c.length - 1; h++) a.push([c[h], c[h + 1]]);
    const r = /* @__PURE__ */ new Set();
    for (const c of o)
      for (const h of c.slice(1, -1)) {
        const u = `${h.x},${h.y}`;
        if (r.has(u)) continue;
        r.add(u);
        const d = /* @__PURE__ */ new Set();
        for (const [p, m] of a)
          if (p.x === m.x && Math.abs(p.x - h.x) < 0.5) {
            const v = Math.min(p.y, m.y), f = Math.max(p.y, m.y);
            h.y >= v - 0.5 && h.y <= f + 0.5 && (v < h.y - 0.5 && d.add("u"), f > h.y + 0.5 && d.add("d"));
          } else if (p.y === m.y && Math.abs(p.y - h.y) < 0.5) {
            const v = Math.min(p.x, m.x), f = Math.max(p.x, m.x);
            h.x >= v - 0.5 && h.x <= f + 0.5 && (v < h.x - 0.5 && d.add("l"), f > h.x + 0.5 && d.add("r"));
          }
        d.size >= 3 && n.push({ x: h.x, y: h.y, net: s });
      }
  }
  return n;
}
function xo(i, e) {
  let t = { d: 1 / 0, q: e[0] };
  for (let n = 0; n < e.length - 1; n++) {
    const [s, o] = [e[n], e[n + 1]], a = {
      x: Math.min(Math.max(i.x, Math.min(s.x, o.x)), Math.max(s.x, o.x)),
      y: Math.min(Math.max(i.y, Math.min(s.y, o.y)), Math.max(s.y, o.y))
    }, r = Math.hypot(i.x - a.x, i.y - a.y);
    r < t.d && (t = { d: r, q: a });
  }
  return t;
}
function Nt(i) {
  return i.filter((e, t) => t === 0 || e.x !== i[t - 1].x || e.y !== i[t - 1].y);
}
const yn = 5, gn = 6;
function nr(i, e = yn, t = gn) {
  const n = [], s = (o) => {
    let a = 0, r = n.length;
    for (; a < r; ) {
      const c = a + r >> 1;
      n[c].x <= o ? a = c + 1 : r = c;
    }
    return a;
  };
  for (const { pts: o, net: a } of i)
    for (let r = 0; r < o.length - 1; r++) {
      const [c, h] = [o[r], o[r + 1]];
      c.x === h.x && n.push({ x: c.x, y1: Math.min(c.y, h.y), y2: Math.max(c.y, h.y), net: a });
    }
  return n.sort((o, a) => o.x - a.x), i.map(({ pts: o, net: a }) => {
    const r = o.slice(0, -1).map(() => []), c = (h) => o[h].y === o[h + 1].y ? Math.sign(o[h + 1].x - o[h].x) : 0;
    for (let h = 0; h < o.length - 1; ) {
      const u = c(h);
      let d = h;
      for (; u && d + 1 < o.length - 1 && c(d + 1) === u; ) d++;
      if (!u) {
        h++;
        continue;
      }
      const [p, m] = [o[h], o[d + 1]], v = ($) => $ > 0 && $ < o.length - 1 ? xc : t + e, [f, b] = u > 0 ? [h, d + 1] : [d + 1, h], g = Math.min(p.x, m.x) + v(f), w = Math.max(p.x, m.x) - v(b), k = [];
      for (let $ = s(g); $ < n.length && n[$].x < w; $++) {
        const x = n[$];
        x.net !== a && p.y > x.y1 + 1 && p.y < x.y2 - 1 && k.push(x.x);
      }
      k.sort(($, x) => u * ($ - x));
      for (const [$, x] of k.entries()) {
        if ($ > 0 && Math.abs(x - k[$ - 1]) <= 2 * e) continue;
        let B = h;
        for (; B < d && u * (x - o[B + 1].x) > 0; ) B++;
        r[B].push(x);
      }
      h = d + 1;
    }
    return r;
  });
}
function wc(i, e, t = yn, n = gn) {
  const s = i.map((r, c) => ({ pts: r, net: e[c] })), o = nr(s, t, n), a = [];
  return s.forEach(
    ({ pts: r }, c) => o[c].forEach((h, u) => {
      const [d, p] = [r[u], r[u + 1]];
      for (const m of h)
        u > 0 && r[u - 1].x === d.x && Math.abs(m - d.x) < n + t ? a.push({ corner: d.x, x: m }) : u + 1 < r.length - 1 && r[u + 2].x === p.x && Math.abs(p.x - m) < n + t && a.push({ corner: p.x, x: m });
    })
  ), a;
}
function ko(i, e = gn, t, n = yn, s) {
  const o = Nt(i);
  if (o.length < 2) return "";
  const a = yi(o, t, e, n);
  let r = `M${o[0].x} ${o[0].y}`;
  const c = (u) => {
    for (const d of a.segs[u] ?? []) r += d.lead + d.arc;
  };
  for (let u = 1; u < o.length - 1; u++) {
    c(u - 1);
    const [d, p, m] = [o[u - 1], o[u], o[u + 1]], v = Math.hypot(p.x - d.x, p.y - d.y), f = Math.hypot(m.x - p.x, m.y - p.y), b = Math.min(e, v / 2, f / 2);
    if (d.x === p.x && p.x === m.x || d.y === p.y && p.y === m.y) continue;
    if (b <= 0 || s != null && s.has(`${p.x},${p.y}`) || a.merged.has(u)) {
      r += `L${p.x} ${p.y}`;
      continue;
    }
    const g = p.x - Math.sign(p.x - d.x) * b, w = p.y - Math.sign(p.y - d.y) * b, k = p.x + Math.sign(m.x - p.x) * b, $ = p.y + Math.sign(m.y - p.y) * b;
    r += `L${g} ${w}Q${p.x} ${p.y} ${k} ${$}`;
  }
  c(o.length - 2);
  const h = o[o.length - 1];
  return `${r}L${h.x} ${h.y}`;
}
const xc = 3;
function yi(i, e, t, n) {
  const s = /* @__PURE__ */ new Set();
  return { segs: i.slice(0, -1).map((a, r) => {
    const c = i[r + 1], h = e == null ? void 0 : e[r];
    if (!(h != null && h.length) || a.y !== c.y) return [];
    const u = Math.sign(c.x - a.x), d = (m) => u > 0 === m ? 1 : 0, p = [];
    return h.forEach((m, v) => {
      const f = v === 0 && r > 0 && i[r - 1].x === a.x && Math.abs(m - a.x) < t + n, b = !f && v === h.length - 1 && r + 1 < i.length - 1 && i[r + 2].x === c.x && Math.abs(c.x - m) < t + n;
      if (f) {
        const g = i[r - 1].y > a.y, w = m + u * n;
        s.add(r);
        const k = Math.abs(w - a.x) / 2;
        p.push({ x: m, lead: `L${a.x} ${a.y}`, from: a, rx: k, ry: k, sweep: d(g), arc: `A${k} ${k} 0 0 ${d(g)} ${w} ${a.y}` });
      } else if (b) {
        const g = i[r + 2].y < c.y, w = { x: m - u * n, y: a.y };
        s.add(r + 1);
        const k = Math.abs(c.x - w.x) / 2;
        p.push({ x: m, lead: `L${w.x} ${w.y}`, from: w, rx: k, ry: k, sweep: d(g), arc: `A${k} ${k} 0 0 ${d(g)} ${c.x} ${c.y}` });
      } else {
        const g = { x: m - u * n, y: a.y };
        p.push({ x: m, lead: `L${g.x} ${g.y}`, from: g, rx: n, ry: n, sweep: d(!0), arc: `A${n} ${n} 0 0 ${d(!0)} ${m + u * n} ${a.y}` });
      }
    }), p;
  }), merged: s };
}
function kc(i, e, t = yn, n = gn) {
  if (!(e != null && e.some((o) => o == null ? void 0 : o.length))) return "";
  const s = Nt(i);
  return yi(s, e, n, t).segs.flat().map((o) => `M${o.from.x} ${o.from.y}${o.arc}`).join("");
}
function $c(i, e, t = yn, n = 50, s = gn) {
  if (!(e != null && e.some((h) => h == null ? void 0 : h.length))) return "";
  const o = Nt(i), a = t * Math.cos(n * Math.PI / 180), r = (h) => +h.toFixed(2);
  let c = "";
  for (const h of yi(o, e, s, t).segs.flat()) {
    const u = h.sweep === 1 ? 1 : -1, d = Math.sign(h.x - h.from.x) || 1, p = h.from.x + d * h.rx, m = d > 0 == u > 0, v = (g) => {
      const w = Math.max(-1, Math.min(1, (g - p) / h.rx));
      return { x: g, y: h.from.y + (m ? -1 : 1) * h.ry * Math.sqrt(1 - w * w) };
    }, f = v(h.x - d * a), b = v(h.x + d * a);
    c += `M${r(f.x)} ${r(f.y)}A${h.rx} ${h.ry} 0 0 ${h.sweep} ${r(b.x)} ${r(b.y)}`;
  }
  return c;
}
function $o(i, e, t, n) {
  return { x: Math.min(i, t), y: Math.min(e, n), w: Math.abs(t - i), h: Math.abs(n - e) };
}
function gi(i, e) {
  return e.x >= i.x && e.y >= i.y && e.x + e.w <= i.x + i.w && e.y + e.h <= i.y + i.h;
}
function sr(i, e) {
  return i.x < e.x + e.w && e.x < i.x + i.w && i.y < e.y + e.h && e.y < i.y + i.h;
}
function ir(i, e, t, n, s = 1) {
  const o = gs(i);
  if (!o) return "";
  const a = e - vt * s / 2, r = t - rn * s / 2;
  return L`<g class="glyph" transform="translate(${a} ${r}) scale(${s})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${n}">
    ${o.axes ? L`<path class="axes" d=${tc} stroke="currentColor" stroke-width=${0.9 / s} opacity="0.45"></path>` : ""}
    ${o.thin ? L`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / s} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${n} stroke-width=${1.6 / Math.sqrt(s)}></path>
  </g>`;
}
function Sc(i, e = 26) {
  if (!gs(i)) return "";
  const t = e * rn / vt;
  return L`<svg width=${e} height=${t} viewBox="-1 -1 ${vt + 2} ${rn + 2}" aria-hidden="true">
    ${ir(i, vt / 2, rn / 2, "currentColor")}</svg>`;
}
let Dn = null, In = null, So = null;
const Mc = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, Ec = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function Ac(i) {
  const e = new i.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (t) => t !== null && Mc.test(t),
    construct: (t) => Ec.test(t),
    predicate: (t) => typeof t == "boolean",
    represent: { lowercase: (t) => t ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return i.CORE_SCHEMA.extend({ implicit: [e] });
}
function Oc() {
  return So ?? (So = import("./yaac-js-yaml-D_GngZ8w.js").then((i) => _c(i.default ?? i))), So;
}
function _c(i) {
  Dn = i, In = i && Ac(i);
}
function ni(i) {
  return typeof i == "number" ? Number.isFinite(i) : Array.isArray(i) ? i.every(ni) : i && typeof i == "object" ? Object.values(i).every(ni) : !0;
}
function Cc(i) {
  const e = i.trim();
  try {
    return { ok: !0, value: JSON.parse(e) };
  } catch {
    if (!Dn || !In) return { ok: !1 };
  }
  try {
    const t = Dn.load(e, { schema: In });
    return t !== null && typeof t == "object" && ni(t) ? { ok: !0, value: t } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function Mo(i) {
  return Dn && In && i && typeof i == "object" && !Array.isArray(i) && Object.keys(i).length ? Dn.dump(i, { flowLevel: 1, lineWidth: -1, schema: In }).trimEnd() : JSON.stringify(i);
}
const Tc = ["BOOL", "REAL", "INT", "TEXT", "DATA"], Pc = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function or(i, e) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(i) && !Pc.has(i) && !e.includes(i);
}
function ar(i, e, t = []) {
  const n = i == null ? void 0 : i.ports, s = n && typeof n == "object" && !Array.isArray(n) ? n[e] : void 0, o = /* @__PURE__ */ new Set(), a = [];
  for (const r of Array.isArray(s) ? s : []) {
    if (!r || typeof r != "object" || Array.isArray(r)) continue;
    const c = r.name, h = r.type ?? "REAL";
    typeof c != "string" || !or(c, t) || o.has(c) || !Tc.includes(h) || (o.add(c), a.push({ ...r, type: h }));
  }
  return a;
}
const Eo = /* @__PURE__ */ new WeakMap();
function vi(i, e) {
  var c;
  const t = e && "ports" in e ? e : i.params, n = t == null ? void 0 : t.ports, s = n && typeof n == "object" ? Eo.get(n) : void 0;
  if (s && s.base === i) return s.entry;
  const o = ((c = i.code) == null ? void 0 : c.reserved) ?? [], a = (h) => Object.fromEntries(ar(t, h, o).map((u) => [u.name, u.type])), r = { ...i, inputs: a("in"), outputs: a("out") };
  return n && typeof n == "object" && Eo.set(n, { base: i, entry: r }), r;
}
function K(i, e) {
  if (!e) return;
  const t = i.get(e.type);
  return t != null && t.code ? vi(t, e.params) : t;
}
function Nc(i, e) {
  const t = (n) => ar(i, n, e).map((s) => ({ ...s, from: s.name }));
  return { in: t("in"), out: t("out") };
}
function Bc(i, e) {
  const t = new Set([...i.in, ...i.out].map((s) => s.name)), n = e === "in" ? "x" : "y";
  if (!t.has(n)) return n;
  for (let s = 2; ; s++) if (!t.has(`${n}${s}`)) return `${n}${s}`;
}
function zc(i, e, t) {
  return i[e].length >= t ? i : { ...i, [e]: [...i[e], { name: Bc(i, e), type: "REAL" }] };
}
function Rc(i, e, t) {
  return { ...i, [e]: i[e].filter((n, s) => s !== t) };
}
function Ao(i, e, t, n) {
  const s = [...i[e]], o = t + n;
  return o < 0 || o >= s.length ? i : ([s[t], s[o]] = [s[o], s[t]], { ...i, [e]: s });
}
function Lc(i, e, t, n) {
  return { ...i, [e]: i[e].map((s, o) => o === t ? { ...s, ...n } : s) };
}
function Is(i, e) {
  const t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const s of [...i.in, ...i.out]) n.set(s.name, (n.get(s.name) ?? 0) + 1);
  for (const s of ["in", "out"])
    i[s].forEach((o, a) => {
      const r = `${s}:${a}`;
      or(o.name, e) ? (n.get(o.name) ?? 0) > 1 ? t.set(r, "twice") : s === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !Dc(o.type, o.default) && t.set(r, "default") : t.set(r, "name");
    });
  return t;
}
function Dc(i, e) {
  return i === "BOOL" ? typeof e == "boolean" || typeof e == "number" : i === "REAL" || i === "INT" ? typeof e == "number" || typeof e == "boolean" : i === "TEXT" ? typeof e == "string" : !0;
}
function Mn(i) {
  const e = (t, n) => {
    const s = { name: t.name, type: t.type };
    return n && t.invalid && t.invalid !== "skip" && (s.invalid = t.invalid), n && t.invalid === "default" && t.default !== void 0 && t.default !== null && (s.default = t.default), s;
  };
  return { in: i.in.map((t) => e(t, !0)), out: i.out.map((t) => e(t, !1)) };
}
function Ic(i, e) {
  const t = (n) => {
    const s = {};
    for (const o of e[n]) s[o.name] = null;
    for (const o of i[n]) o.from !== void 0 && o.from in s && (s[o.from] = o.name);
    return s;
  };
  return { in: t("in"), out: t("out") };
}
function jc(i, e) {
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
function Hc(i, e) {
  return e == null ? "" : i === "TEXT" && typeof e == "string" ? e : i === "BOOL" ? e ? "1" : "0" : JSON.stringify(e);
}
function rr(i, e) {
  const t = { ...i.limits };
  if (e && typeof e == "object" && !Array.isArray(e))
    for (const [n, s] of Object.entries(e))
      n in t && typeof s == "number" && (t[n] = Math.round(Math.min(Math.max(s, i.min[n]), i.max[n])));
  return t;
}
function Qt(i, e) {
  return Object.fromEntries(Object.entries(e).filter(([t, n]) => t in i.limits && n !== i.limits[t]));
}
function Oo(i, e) {
  const t = /* @__PURE__ */ new Map();
  for (const [n, s] of Object.entries(e))
    (!Number.isInteger(s) || s < i.min[n] || s > i.max[n]) && t.set(n, "range");
  return !t.has("off_ms") && e.off_ms < e.time_ms && t.set("off_ms", "below"), t;
}
function Uc(i, e, t) {
  const n = Qt(i, rr(i, e)), s = Qt(i, t);
  return Object.entries(s).some(([o, a]) => n[o] !== a);
}
function Wc(i) {
  return i.map((e) => {
    const t = /^line (\d+): (.*)$/s.exec(e);
    return t ? { line: Number(t[1]), text: t[2] } : { line: 0, text: e };
  });
}
function _o(i) {
  return [...i].length;
}
function Co(i, e = []) {
  return [
    ...i.filter((t) => t.type === To).map((t) => t.id),
    ...e.flatMap((t) => t.blocks.filter((n) => n.type === To).map((n) => `${t.id}/${n.id}`))
  ];
}
const To = "PY";
function Po(i) {
  return i.map((e) => {
    var n;
    const t = (n = e.params) == null ? void 0 : n.code;
    return typeof t == "string" && t.includes(`
`) ? { ...e, params: { ...e.params, code: t.split(`
`) } } : e;
  });
}
function bi(i) {
  return i.map((e) => {
    var n;
    const t = (n = e.params) == null ? void 0 : n.code;
    return Array.isArray(t) && t.every((s) => typeof s == "string") ? { ...e, params: { ...e.params, code: t.join(`
`) } } : e;
  });
}
const Vc = /^(r|u|f|b|br|rb|fr|rf)$/i;
function lr(i, e) {
  let t = "", n = 0, s = "";
  const o = (a) => a.replace(/(^|[^\w.])([A-Za-z_]\w*)/g, (r, c, h) => c + e(h));
  for (; n < i.length; ) {
    const a = i[n];
    if (a === "#") {
      const h = i.indexOf(`
`, n), u = h < 0 ? i.length : h;
      t += i.slice(n, u), n = u;
      continue;
    }
    let r = "";
    if (/[A-Za-z_]/.test(a)) {
      let h = n + 1;
      for (; h < i.length && /\w/.test(i[h]); ) h++;
      const u = i.slice(n, h);
      if ((i[h] === '"' || i[h] === "'") && Vc.test(u))
        r = u, t += u, n = h;
      else {
        t += s === "." ? u : e(u), s = "a", n = h;
        continue;
      }
    }
    const c = i[n];
    if (c === '"' || c === "'") {
      const h = i.startsWith(c.repeat(3), n), u = h ? c.repeat(3) : c;
      let d = n + u.length;
      for (; d < i.length && !i.startsWith(u, d); ) {
        if (i[d] === "\\") d++;
        else if (!h && i[d] === `
`) break;
        d++;
      }
      d = Math.min(d + u.length, i.length);
      let p = i.slice(n, d);
      /f/i.test(r) && (p = p.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (m, v) => v === void 0 ? m : `{${o(v)}}`)), t += p, s = "a", n = d;
      continue;
    }
    t += a, /\s/.test(a) || (s = a), n++;
  }
  return t;
}
function cr(i) {
  const e = /* @__PURE__ */ new Set();
  return lr(i, (t) => (e.add(t), t)), e;
}
function Fc(i, e, t) {
  return !e || e === t || cr(i).has(t) ? i : lr(i, (n) => n === e ? t : n);
}
const si = "# inputs:", wi = "# outputs:";
function qc(i) {
  const e = (n) => n.map((s) => `${s.name} (${s.type})`).join(", ") || "–", t = `${si} ${e(i.in)}   outputs: ${e(i.out)}`;
  return t.length <= 88 ? [t] : [`${si} ${e(i.in)}`, `${wi} ${e(i.out)}`];
}
function hr(i, e, t = !1) {
  var o, a;
  const n = i.split(`
`);
  let s = 0;
  if ((o = n[0]) != null && o.startsWith(si)) s = (a = n[1]) != null && a.startsWith(wi) ? 2 : 1;
  else if (!t) return i;
  return [...qc(e), ...n.slice(s)].join(`
`);
}
const Kc = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function Gc(i, e, t, n) {
  var c;
  const s = hr(i, e, !0);
  if (t === "in") return s;
  const o = e.out.find((h) => h.name === n);
  if (!o || cr(i).has(n)) return s;
  const a = s.split(`
`), r = (c = a[1]) != null && c.startsWith(wi) ? 2 : 1;
  return a.splice(r, 0, `${n} = ${Kc[o.type]}`), a.join(`
`);
}
const Et = "USER:", Xc = "user", Jc = "#5c6bc0";
function Oe(i) {
  return i.startsWith(Et);
}
function It(i) {
  return Et + i;
}
function Zc(i) {
  if (i.ports) return i.ports;
  const e = new Map(i.blocks.map((n) => [n.id, n])), t = (n) => {
    const s = e.get(n), o = s != null && s.type.endsWith("_BOOL") ? "BOOL" : "REAL";
    return { id: n, label: String((s == null ? void 0 : s.params.name) ?? n), type: o };
  };
  return { inputs: i.inputs.map(t), outputs: i.outputs.map(t) };
}
function Yc(i) {
  const { inputs: e, outputs: t } = Zc(i), n = new Map(i.blocks.map((a) => [a.id, a])), s = (a) => {
    var c;
    const r = (c = n.get(a.id)) == null ? void 0 : c.params.IN;
    return r ?? vs(a.type);
  }, o = Object.fromEntries([...e, ...t].map((a) => [a.id, a.label]));
  return {
    type: It(i.id),
    category: Xc,
    symbol: i.name || i.id,
    color: Jc,
    doc: "",
    title: i.name || i.id,
    desc: i.desc ?? "",
    port_desc: {},
    labels: o,
    inputs: Object.fromEntries(e.map((a) => [a.id, a.type])),
    outputs: Object.fromEntries(t.map((a) => [a.id, a.type])),
    params: {},
    input_defaults: Object.fromEntries(e.map((a) => [a.id, s(a)])),
    meta: {}
  };
}
function Qc(i, e) {
  return [...i.filter((t) => !Oe(t.type)), ...e.map(Yc)];
}
function dr(i) {
  if (!Oe(i.type)) return i.symbol;
  const e = i.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (e.length > 1 ? e.map((n) => n[0]).join("") : e[0] ?? i.symbol).slice(0, 3).toUpperCase();
}
function eh(i, e, t) {
  var c, h;
  const n = new Set(e.blocks.filter((u) => u.type === i.type).map((u) => u.id));
  if (!n.size) return i;
  const s = (u, d, p) => {
    const m = K(t, e.blocks.find((v) => v.id === u));
    return (p === "in" ? m == null ? void 0 : m.inputs[d] : m == null ? void 0 : m.outputs[d]) ?? "REAL";
  }, o = {}, a = {};
  for (const u of e.wires)
    n.has(u.to[0]) && !(u.to[1] in i.inputs) && (o[c = u.to[1]] ?? (o[c] = s(u.from[0], u.from[1], "out"))), n.has(u.from[0]) && !(u.from[1] in i.outputs) && (a[h = u.from[1]] ?? (a[h] = s(u.to[0], u.to[1], "in")));
  const r = [...Object.keys(o), ...Object.keys(a)];
  return r.length ? { ...i, inputs: { ...i.inputs, ...o }, outputs: { ...i.outputs, ...a }, stale: r } : i;
}
function _t(i) {
  return new Map(i.map((e) => [e.type, e]));
}
class th {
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
    const n = Oe(e) ? e.slice(Et.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : e.toLowerCase().replace(/[^a-z0-9]/g, ""), s = /* @__PURE__ */ new Set([...this.plan.blocks.map((a) => a.id), ...t]);
    let o = 1;
    for (; s.has(`${n}${o}`); ) o++;
    return `${n}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(e, t, n, s) {
    const o = this.catalog.get(e);
    if (!o) throw new Error(`unknown block type ${e}`);
    const a = o.code ? structuredClone(o.params) : {};
    return { id: this.newId(e, s), type: e, x: t, y: n, params: a };
  }
  wiresOf(e) {
    return this.plan.wires.filter((t) => e.has(t.from[0]) || e.has(t.to[0]));
  }
  blocksIn(e) {
    return this.plan.blocks.filter((t) => {
      const n = st(t, K(this.catalog, t));
      return t.type === ie ? gi(e, n) : sr(e, n);
    }).map((t) => t.id);
  }
  bounds(e) {
    const t = e ? this.plan.blocks.filter((r) => e.has(r.id)) : this.plan.blocks;
    if (!t.length) return { x: 0, y: 0, w: 0, h: 0 };
    let n = 1 / 0, s = 1 / 0, o = -1 / 0, a = -1 / 0;
    for (const r of t) {
      const c = st(r, K(this.catalog, r));
      n = Math.min(n, c.x), s = Math.min(s, c.y), o = Math.max(o, c.x + c.w), a = Math.max(a, c.y + c.h);
    }
    return { x: n, y: s, w: o - n, h: a - s };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const nh = /^[A-Za-z0-9_]+$/;
function ur(i, e, t) {
  return nh.test(t) ? t !== e && i.block(t) ? l("Block id already used") : null : l("Only letters, digits and _");
}
class sh {
  constructor(e, t) {
    this.from = e, this.to = t, this.label = l("Rename block");
  }
  swap(e, t, n) {
    var a;
    const s = e.block(t);
    if (!s) return;
    s.id = n;
    for (const r of e.plan.wires)
      r.from[0] === t && (r.from = [n, r.from[1]]), r.to[0] === t && (r.to = [n, r.to[1]]);
    const o = (a = e.plan.sim) == null ? void 0 : a.signals;
    o && t in o && (o[n] = o[t], delete o[t]);
  }
  do(e) {
    this.swap(e, this.from, this.to);
  }
  undo(e) {
    this.swap(e, this.to, this.from);
  }
}
class ds {
  constructor(e, t = []) {
    this.blocks = e, this.wires = t, this.label = l("Add blocks");
  }
  do(e) {
    e.plan.blocks.push(...structuredClone(this.blocks)), e.plan.wires.push(...structuredClone(this.wires));
  }
  undo(e) {
    const t = new Set(this.blocks.map((n) => n.id));
    e.plan.blocks = e.plan.blocks.filter((n) => !t.has(n.id)), e.plan.wires = e.plan.wires.filter((n) => !this.wires.some((s) => bt(s, n)));
  }
}
class pr {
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
class No {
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
function bt(i, e) {
  return i.from[0] === e.from[0] && i.from[1] === e.from[1] && i.to[0] === e.to[0] && i.to[1] === e.to[1];
}
class ih {
  constructor(e, t = 200) {
    this.model = e, this.limit = t, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(e) {
    for (const t of e.load(this.model.plan)) {
      const n = new ol(t);
      this.steps.set(n, t), this.done.push(n);
    }
    this.store = e, this.markSaved();
  }
  run(e) {
    const t = this.store ? structuredClone(this.model.plan) : null;
    e.do(this.model), t && this.steps.set(e, { label: e.label, d: il(t, this.model.plan), h: Aa(this.model.plan), t: Date.now() }), this.done.push(e), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
function xi(i, e) {
  return i === e || (i === "INT" || i === "BOOL") && e === "REAL";
}
function Je(i, e, t, n) {
  const s = i.block(e), o = s && K(i.catalog, s);
  return n === "in" ? s && We(o, s.params)[t] : o == null ? void 0 : o.outputs[t];
}
function He(i) {
  return `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
}
function ln(i) {
  return `${i[0]}.${i[1]}`;
}
function fr(i, e) {
  var t;
  return (t = i.plan.wires.find((n) => ln(n.from) === e && n.x !== void 0)) == null ? void 0 : t.x;
}
function mr(i, e, t) {
  return i.plan.wires.find((n) => n.to[0] === e && n.to[1] === t);
}
function oh(i, e, t, n) {
  const s = /* @__PURE__ */ new Map();
  for (const r of i.plan.wires)
    r.delay || n && bt(r, n) || (s.get(r.from[0]) ?? s.set(r.from[0], []).get(r.from[0])).push(r.to[0]);
  const o = /* @__PURE__ */ new Set(), a = [t];
  for (; a.length; ) {
    const r = a.pop();
    if (r === e) return !0;
    o.has(r) || (o.add(r), a.push(...s.get(r) ?? []));
  }
  return !1;
}
function Fn(i, e, t, n) {
  if (e.dir === t.dir) return { ok: !1, reason: e.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [s, o] = e.dir === "out" ? [e, t] : [t, e], a = Je(i, s.id, s.name, "out"), r = Je(i, o.id, o.name, "in");
  if (!a || !r) return { ok: !1, reason: l("Unknown port") };
  const c = (m) => {
    var v, f, b;
    return !!((b = (f = i.catalog.get(((v = i.block(m.id)) == null ? void 0 : v.type) ?? "")) == null ? void 0 : f.stale) != null && b.includes(m.name));
  };
  if (c(s) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!xi(a, r)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a, b: r }) };
  const h = { from: [s.id, s.name], to: [o.id, o.name] }, u = mr(i, o.id, o.name), d = u && !(n && bt(u, n)) ? u : void 0;
  if (d && bt(d, h)) return { ok: !1, reason: l("Already connected") };
  oh(i, s.id, o.id, d ?? n) && (h.delay = !0);
  const p = fr(i, ln(h.from));
  return p !== void 0 && (h.x = p), { ok: !0, wire: h, replaces: d };
}
class ft {
  constructor(e, t, n = l("Change wires")) {
    this.remove = e, this.add = t, this.label = n, this.removedAt = [];
  }
  do(e) {
    this.removedAt = [], e.plan.wires.forEach((t, n) => {
      this.remove.some((s) => bt(s, t)) && this.removedAt.push({ index: n, wire: t });
    }), e.plan.wires = e.plan.wires.filter((t) => !this.remove.some((n) => bt(n, t))), e.plan.wires.push(...structuredClone(this.add));
  }
  undo(e) {
    e.plan.wires = e.plan.wires.filter((t) => !this.add.some((n) => bt(n, t)));
    for (const { index: t, wire: n } of this.removedAt) e.plan.wires.splice(t, 0, n);
  }
}
class js {
  constructor(e, t) {
    this.net = e, this.x = t, this.label = l("Move junction"), this.prev = [];
  }
  wires(e) {
    return e.plan.wires.filter((t) => ln(t.from) === this.net);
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
class En {
  constructor(e, t, n) {
    this.key = e, this.field = t, this.value = n, this.label = l("Move wire");
  }
  wire(e) {
    return e.plan.wires.find((t) => He(t) === this.key);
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
class ah {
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
class en {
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
const rh = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function vs(i) {
  return i === "TEXT" ? "" : i === "DATA" ? {} : i === "BOOL" ? !1 : 0;
}
function lh(i) {
  return i === "BOOL" ? "bool" : i === "TEXT" ? "text" : i === "DATA" ? "json" : "number";
}
function ch(i, e, t) {
  var n;
  return t.kind === "entity" || i === "entity_id" ? { kind: "entity" } : (n = t.options) != null && n.length ? { kind: "choice" } : t.kind === "json" || e !== null && typeof e == "object" ? { kind: "json", type: "DATA" } : typeof e == "boolean" ? { kind: "bool", type: "BOOL" } : typeof e == "number" ? { kind: "number", type: "REAL" } : e === null ? { kind: "optional" } : { kind: "text" };
}
function Bo(i, e = {}) {
  const t = Object.values(i.inputs)[0] ?? "REAL", n = Object.entries(i.params).filter(([s]) => {
    var o;
    return !rh.has(((o = i.meta[s]) == null ? void 0 : o.kind) ?? "");
  }).map(([s, o]) => {
    const a = i.meta[s] ?? {}, r = ch(s, o, a);
    return {
      key: s,
      ...r,
      type: r.kind === "optional" ? t : r.type,
      default: o,
      meta: a,
      desc: i.port_desc[s] ?? a.desc ?? "",
      input: !1
    };
  });
  for (const [s, o] of Object.entries(We(i, e)))
    n.push({
      key: s,
      kind: lh(o),
      type: o,
      default: i.input_defaults[s] ?? vs(o),
      meta: i.meta[s] ?? {},
      desc: i.port_desc[s] ?? "",
      input: !0
    });
  return n;
}
function Vt(i) {
  const e = i.trim().replace(",", ".");
  if (!e || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(e)) return null;
  const t = Number(e);
  return Number.isFinite(t) ? t : null;
}
function zo(i, e) {
  let t;
  if (i.kind === "bool") t = !!e;
  else if (i.kind === "entity" || i.kind === "text" && i.type !== "TEXT") t = String(e).trim();
  else if (i.kind === "text") t = String(e);
  else if (i.kind === "json") {
    const n = String(e).trim();
    if (!n) return { ok: !0, value: void 0 };
    const s = Cc(n);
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
      const s = Vt(n);
      if (s === null) return { ok: !1, error: l("Not a number") };
      if (i.meta.min !== void 0 && s < i.meta.min) return { ok: !1, error: l("At least {n}", { n: i.meta.min }) };
      if (i.meta.max !== void 0 && s > i.meta.max) return { ok: !1, error: l("At most {n}", { n: i.meta.max }) };
      t = s;
    }
  }
  return { ok: !0, value: t === i.default ? void 0 : t };
}
function mt(i) {
  return i == null ? "" : typeof i == "boolean" ? i ? "1" : "0" : typeof i == "number" ? String(Number(i.toPrecision(6))) : typeof i == "string" ? i : JSON.stringify(i);
}
function hh(i, e, t) {
  const n = i.block(e), s = n && K(i.catalog, n), o = n && We(s, n.params)[t];
  if (!n || !s || !o) return null;
  const a = Object.prototype.hasOwnProperty.call(n.params, t);
  return { value: a ? n.params[t] : s.input_defaults[t] ?? vs(o), explicit: a, type: o };
}
const Ro = 16;
function yr(i, e, t) {
  if (!e || e.box || e.category === "ref" || i.type === kt || i.type === ie) return [];
  const n = [];
  return Object.entries(We(e, i.params)).forEach(([s, o], a) => {
    var m;
    if (!t.has(s)) return;
    const r = Object.prototype.hasOwnProperty.call(i.params, s), c = r ? i.params[s] : e.input_defaults[s] ?? vs(o), h = o === "TEXT" ? JSON.stringify(c) : mt(c), u = h.length > Ro ? `${h.slice(0, Ro - 1)}…` : h, d = (m = i.neg) != null && m.includes(s) ? -11 : -7, p = u.length * 6 + 6;
    n.push({ name: s, type: o, explicit: r, full: h, text: u, x: d - p, y: Te + a * ke + ke / 2 - 7, w: p, h: 14 });
  }), n;
}
function dh(i, e, t) {
  return Math.max(0, ...yr(i, e, t).map((n) => -n.x));
}
class Pn {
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
function uh(i, e, t, n) {
  const s = i.block(e);
  if (!s) return null;
  const o = { ...s.params };
  n === void 0 ? delete o[t] : o[t] = n;
  const a = new Pn(e, { params: o });
  return a.label = l("Constant"), a;
}
function ph(i, e, t) {
  const n = i.block(e), s = n && K(i.catalog, n), o = s == null ? void 0 : s.variadic;
  if (!n || !s || !o || t < o.min || t > o.max || t === cs(s, n.params)) return null;
  const a = new Set(Object.keys(We(s, { [Rt]: t }))), r = (d) => d in s.inputs && !a.has(d), c = Object.fromEntries(Object.entries(n.params).filter(([d]) => !r(d)));
  t === o.min ? delete c[Rt] : c[Rt] = t;
  const h = [], u = i.plan.wires.filter((d) => d.to[0] === e && r(d.to[1]));
  return u.length && h.push(new ft(u, [])), h.push(new Pn(e, { params: c, neg: (n.neg ?? []).filter((d) => !r(d)) })), new en(h, t > cs(s, n.params) ? l("Add input") : l("Remove input"));
}
class fh {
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
function Lo(i) {
  const e = {};
  return i.name.trim() || (e.name = l("Name missing")), i.mode !== "event" && i.mode !== "cycle" && (e.mode = l("Unknown mode")), (!Number.isInteger(i.cycle_ms) || i.cycle_ms < 10) && (e.cycle_ms = "Ganze Zahl ab 10 ms"), e;
}
function gr(i, e) {
  if (!e || !("entity_id" in e.params)) return !1;
  if (vr(e)) return !String(i.params.service ?? "").includes(".");
  const t = i.params.entity_id;
  return typeof t != "string" || !t.trim();
}
function vr(i) {
  return !!i && i.inputs.IN === "DATA" && "service" in i.params && "entity_id" in i.params;
}
function mh(i, e) {
  return i.filter((t) => gr(t, K(e, t))).length;
}
const br = "COLOR", jn = "RGBWW", ki = ["R", "G", "B"], yh = { R: "RO", G: "GO", B: "BO" }, gh = 255, vh = [207, 227, 255], bh = [255, 217, 160];
function wh(i) {
  const [e, t, n, s, o, a] = i, r = [e, t, n].map((c, h) => Math.min(255, c + s * vh[h] / 255 + o * bh[h] / 255) * (a / 100));
  return Hn(r);
}
const ct = {
  type: br,
  channels: ki,
  outputs: yh,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (i) => Hn(i),
  label: (i) => Hn(i)
}, xh = {
  type: jn,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: wh,
  label: (i) => `${i[5]} %`
}, kh = { [br]: ct, [jn]: xh };
function wt(i) {
  return kh[i];
}
function $h(i) {
  return jt(i, 255);
}
function jt(i, e) {
  return typeof i != "number" || Number.isNaN(i) ? null : Math.round(Math.min(e, Math.max(0, i)));
}
function Wn(i, e = ct) {
  return e.max[i] ?? 255;
}
function Hn(i) {
  return `#${i.map((e) => ($h(e) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function $i(i) {
  let e = i.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(e) && (e = e.replace(/./g, (t) => t + t)), /^[0-9a-f]{6}$/i.test(e) ? [0, 2, 4].map((t) => parseInt(e.slice(t, t + 2), 16)) : null;
}
function Sh(i, e, t = /* @__PURE__ */ new Set(), n = ct) {
  return n.channels.map((s) => {
    if (t.has(s)) return null;
    const o = s in i.params ? i.params[s] : (e == null ? void 0 : e.input_defaults[s]) ?? n.defaults[s];
    return jt(o, Wn(s, n));
  });
}
function Mh(i, e = ct) {
  return e.channels.map((t) => jt(i(e.outputs[t]), Wn(t, e)));
}
function wr(i, e) {
  return i.length === e.channels.length && i.every((t) => t !== null);
}
function bs(i, e = ct) {
  return wr(i, e) ? e.swatch(i) : null;
}
function Si(i, e = ct) {
  return wr(i, e) ? e.label(i) : null;
}
function xr(i) {
  const e = i.slice(0, 3);
  return e.length === 3 && e.every((t) => t !== null) ? Hn(e) : null;
}
function kr(i) {
  const e = $i(i);
  if (!e) return "#000";
  const [t, n, s] = e;
  return 0.299 * t + 0.587 * n + 0.114 * s > 150 ? "#000" : "#fff";
}
function $r(i) {
  const { h: e } = $e(i), t = mi(i), n = Math.round(vt * t.scale), s = Math.min(n, e - Te - 12);
  return { x: Math.round(t.x - n / 2), y: Math.round(t.y - s / 2), w: n, h: s };
}
function Eh(i, e = gh, t = 255) {
  const n = typeof i == "string" ? i.trim() : "";
  if (!n) return jt(e, t);
  const s = Vt(n);
  return s === null ? null : jt(s, t);
}
function Ah(i, e, t = {}, n = {}, s = ct) {
  return s.channels.map((o) => {
    const a = Wn(o, s);
    if (e.has(o)) return jt(t[o], a);
    const r = n[o];
    return Eh(i[o], typeof r == "number" ? r : s.defaults[o], a);
  });
}
function Mi(i, e, t, n, s = ct) {
  if (e.has(t)) return i;
  const o = jt(n, Wn(t, s));
  return o === null ? i : { ...i, [t]: String(o) };
}
function Oh(i, e, t, n, s = ct) {
  if (e.has(t)) return i;
  const o = Vt(n);
  return o === null ? { ...i, [t]: n } : Mi(i, e, t, o, s);
}
function Do(i, e, t) {
  const n = $i(t);
  if (!n) return null;
  let s = i;
  return ki.forEach((o, a) => s = Mi(s, e, o, n[a])), s;
}
const we = 8, tn = 3.5;
function Sr(i) {
  return `M0 ${Te}V${we}a${we} ${we} 0 0 1 ${we} -${we}H${i - we}a${we} ${we} 0 0 1 ${we} ${we}V${Te}Z`;
}
function _h(i, e, t) {
  const n = t - Ha + 2, s = (o, a, r, c) => L`
    <g class="vbtn" data-inputs=${a} transform="translate(${o} ${n})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${r ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return L`${e < i.max ? s(5, e + 1, !0, l("Add input (max. {n})", { n: i.max })) : ""}${e > i.min ? s(e < i.max ? 19 : 5, e - 1, !1, l("Remove last input")) : ""}`;
}
function Mr(i, e, t, n = !1, s = 0, o = 0, a = e) {
  const r = s + i.x, c = o + i.y;
  return L`<g class="swatch ${e ? "" : n ? "invalid" : "unknown"}">
    <title>${t}</title>
    <rect x=${r} y=${c} width=${i.w} height=${i.h} rx="4" style=${e ? `fill:${e}` : ""}></rect>
    ${e ? L`<text x=${r + i.w / 2} y=${c + i.h - 4} style="fill:${kr(e)}">${a ?? e}</text>` : n ? L`<path d="M${r + 4} ${c + 4}L${r + i.w - 4} ${c + i.h - 4}M${r + i.w - 4} ${c + 4}L${r + 4} ${c + i.h - 4}"></path>` : L`<text class="q" x=${r + i.w / 2} y=${c + i.h / 2 + 4}>?</text>`}
  </g>`;
}
function Ch(i, e) {
  return e.type !== jn ? l("Color {hex}", { hex: bs(i, e) ?? "" }) : l("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: xr(i) ?? "",
    cw: i[3] ?? "",
    ww: i[4] ?? "",
    bri: i[5] ?? ""
  });
}
function Th(i, e, t, n) {
  const s = new Set(n.channels.filter((c) => !t.has(c))), o = Sh(i, e, s, n), a = bs(o, n), r = a ? Ch(o, n) : l("Color from wired inputs (shown online)");
  return Mr($r(e), a, r, !1, 0, 0, Si(o, n));
}
function Ph(i, e) {
  const { w: t, h: n } = qa(i.params, i.comment), s = i.comment ? Va(i.comment, t) : [l("Note – double-click to edit")];
  return L`
    <g class="block note ${e ? "selected" : ""} ${i.comment ? "" : "empty-note"}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      ${e ? L`<rect class="halo" x="-4" y="-4" width=${t + 8} height=${n + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${t} height=${n} rx="4"></rect>
      <text class="note-text">${s.map((o, a) => L`<tspan x="10" y=${20 + a * 14}>${o}</tspan>`)}</text>
    </g>`;
}
function Er(i, e, t) {
  const { w: n, h: s } = t ?? Ln(i.params), o = (i.comment ?? "").split(/\r?\n/)[0].trim();
  return L`
    <g class="block frame ${e ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${i.id} data-type=${ie}
       transform="translate(${i.x} ${i.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${n} height=${s} rx="10"></rect>
      <rect class="frame-hit" width=${n} height=${s} rx="10"></rect>
      <rect class="frame-title-hit" width=${n} height=${Ua} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${Ar(i.id, 10, 10, !1)}
      ${e ? L`<g class="frame-grip" data-frameresize=${i.id}><title>${l("Drag: resize")}</title>
            <rect x=${n - 14} y=${s - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${n - 10} ${s - 2} L${n - 2} ${s - 10} M${n - 5} ${s - 2} L${n - 2} ${s - 5}"></path></g>` : ""}
    </g>`;
}
function Ar(i, e, t, n) {
  return L`<g class="collapse-btn" data-collapse=${i} transform="translate(${e} ${t})">
    <title>${l(n ? "Expand area" : "Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${n ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function Nh(i, e, t) {
  const n = e.box, { w: s, h: o } = n, a = e.symbol || l("Area"), r = (c) => {
    var p;
    const h = (c.dir === "in" ? e.inputs : e.outputs)[c.name], u = ((p = n.labels) == null ? void 0 : p[c.name]) ?? c.name, d = c.dir === "out";
    return L`
      <g class="port ${c.dir} ${h}" data-port=${c.name} data-dir=${c.dir}>
        <title>${u} (${h})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${tn}></circle>
        <text x=${d ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${d ? "end" : "start"}>${u}</text>
      </g>`;
  };
  return L`
    <g class="block area ${t ? "selected" : ""}" data-id=${i.id} data-type=${ie} transform="translate(${i.x} ${i.y})">
      <title>${a} – ${l("collapsed area, double-click: edit")}</title>
      ${n.area ? L`<rect class="area-rest" width=${n.area.w} height=${n.area.h} rx="10"></rect>` : ""}
      ${t ? L`<rect class="halo" x="-4" y="-4" width=${s + 8} height=${o + 8} rx=${we + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${s} height=${o} rx=${we}></rect>
      <rect class="body area-body" width=${s} height=${o} rx=${we}></rect>
      <path class="header" d=${Sr(s)} fill=${e.color}></path>
      <text class="symbol" x=${s / 2 + 8} y="14.5">${a}</text>
      ${Ar(i.id, 2, 2, !0)}
      ${n.ports.map(r)}
    </g>`;
}
function Bh(i, e, t, n) {
  const { w: s, h: o } = $e(e, i.params), a = Object.keys(e.inputs).length > 0, r = o / 2, c = 16, h = a ? s - c - 4 : 4, u = `M${h} ${r - 9} L${h + c} ${r} L${h} ${r + 9} Z`, d = a ? `M0 ${r} H${h}` : `M${h + c} ${r} H${s}`, p = `M${h} ${r - 11} V${r + 11}`, [m, v] = Object.entries(a ? e.inputs : e.outputs)[0], f = a ? 0 : s, b = String(i.params.name ?? "") || "?";
  return L`
    <g class="block ref ${t ? "selected" : ""}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      <title>${e.title} (${i.type}) – ${i.id}
${e.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${t ? L`<rect class="halo" x="-4" y="2" width=${s + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${s} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${d} style="stroke:${e.color}"></path>
      <path class="ref-line" d=${p} style="stroke:${e.color}"></path>
      <path class="body ref-body" d=${u} style="stroke:${e.color};fill:${e.color}"></path>
      <text class="ref-name" x=${a ? 0 : s} y=${r - 12} style="text-anchor:${a ? "start" : "end"}">${b}</text>
      ${n ? L`<g class="ref-jump ${n.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : s} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${n.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${v}" data-port=${m} data-dir=${a ? "in" : "out"}>
        <title>${m} (${v})</title>
        <circle class="hit" cx=${f} cy=${r} r="8"></circle>
        <circle class="dot" cx=${f} cy=${r} r=${tn}></circle>
      </g>
    </g>`;
}
function Io(i, e, t, n = /* @__PURE__ */ new Set(), s) {
  var k;
  if (i.type === kt) return Ph(i, t);
  if (i.type === ie) return Er(i, t);
  if ((e == null ? void 0 : e.category) === "ref") return Bh(i, e, t, s);
  if ((k = e == null ? void 0 : e.box) != null && k.collapsed) return Nh(i, e, t);
  const { w: o, h: a } = $e(e, i.params), r = (e == null ? void 0 : e.color) ?? "#9e9e9e", c = Object.entries(We(e, i.params)), h = Object.entries((e == null ? void 0 : e.outputs) ?? {}), u = new Set(i.neg ?? []), d = gr(i, e), p = vr(e), m = d ? l(p ? "no action" : "no entity") : Ka(i), v = l(p ? "No action set yet – double-click to set one" : "No entity chosen yet – double-click to pick one"), f = e ? `${e.title} (${i.type})
${e.desc}${d ? `
${v}` : ""}` : l("Unknown type {type}", { type: i.type }), b = ($) => Te + $ * ke + ke / 2, g = Ga(i.comment), w = a + (m ? 26 : 13);
  return L`
    <g class="block ${t ? "selected" : ""} ${e ? "" : "unknown"} ${d ? "noentity" : ""}" data-id=${i.id} data-type=${i.type}
       transform="translate(${i.x} ${i.y})">
      <title>${f}</title>
      ${t ? L`<rect class="halo" x="-4" y="-4" width=${o + 8} height=${a + 8} rx=${we + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${o} height=${a} rx=${we}></rect>
      <rect class="body" width=${o} height=${a} rx=${we}></rect>
      <path class="header" d=${Sr(o)} fill=${r}></path>
      <text class="symbol" x=${o / 2} y="14.5">${(e == null ? void 0 : e.symbol) ?? i.type}</text>
      ${e && wt(i.type) ? Th(i, e, n, wt(i.type)) : ""}
      ${e && !wt(i.type) ? (() => {
    const $ = mi(e);
    return ir(i.type, $.x, $.y, r, $.scale);
  })() : ""}
      <text class="id" x="2" y="-5">${i.id}</text>
      ${e != null && e.variadic ? _h(e.variadic, cs(e, i.params), a) : ""}
      ${m ? L`<text class="sub" x=${o / 2} y=${a + 13}>${m}</text>` : ""}
      ${g.length ? L`<text class="comment" x=${o / 2} y=${w}>${g.map(
    ($, x) => L`<tspan x=${o / 2} dy=${x ? 12 : 0}>${$}</tspan>`
  )}</text>` : ""}
      ${yr(i, e, n).map(
    ($) => L`<g class="const ${$.type} ${$.explicit ? "explicit" : ""}" data-const=${$.name}>
            <title>${l("Constant {name} = {value}", { name: Ae(e, $.name), value: $.full })}${$.explicit ? "" : ` (${l("default")})`}
${$.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${$.x} y=${$.y} width=${$.w} height=${$.h} rx="4"></rect>
            <text x=${$.x + $.w - 3} y=${$.y + 10.5} text-anchor="end">${$.text}</text>
          </g>`
  )}
      ${c.map(
    ([$, x], B) => {
      var z, q;
      return L`
          <g class="port in ${x} ${(z = e == null ? void 0 : e.stale) != null && z.includes($) ? "stale" : ""}" data-port=${$} data-dir="in">
            <title>${(q = e == null ? void 0 : e.stale) != null && q.includes($) ? `${$}: ${l("no longer in the block type – remove the wire")}` : `${Ae(e, $)} (${x}): ${(e == null ? void 0 : e.port_desc[$]) ?? ""}${x === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${b(B)} r="8"></circle>
            ${u.has($) ? L`<circle class="neg" cx=${-tn - 1} cy=${b(B)} r=${tn + 0.5}></circle>` : L`<circle class="dot" cx="0" cy=${b(B)} r=${tn}></circle>`}
            <text x="8" y=${b(B) + 3.5}>${Ae(e, $)}</text>
          </g>`;
    }
  )}
      ${h.map(
    ([$, x], B) => {
      var z, q;
      return L`
          <g class="port out ${x} ${(z = e == null ? void 0 : e.stale) != null && z.includes($) ? "stale" : ""}" data-port=${$} data-dir="out">
            <title>${(q = e == null ? void 0 : e.stale) != null && q.includes($) ? `${$}: ${l("no longer in the block type – remove the wire")}` : `${Ae(e, $)} (${x}): ${(e == null ? void 0 : e.port_desc[$]) ?? ""}`}</title>
            <circle class="hit" cx=${o} cy=${b(B)} r="8"></circle>
            <circle class="dot" cx=${o} cy=${b(B)} r=${tn}></circle>
            <text x=${o - 8} y=${b(B) + 3.5} text-anchor="end">${Ae(e, $)}</text>
          </g>`;
    }
  )}
    </g>`;
}
const zh = 8;
function Or(i, e, t) {
  var n;
  return (n = Object.entries(We(i, e)).find(([, s]) => xi(t, s))) == null ? void 0 : n[0];
}
function Rh(i, e, t) {
  const n = t.trim().toLowerCase(), s = (o) => !n || o.type.toLowerCase().startsWith(n) || o.symbol.toLowerCase() === n ? 0 : o.title.toLowerCase().startsWith(n) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(n) ? 2 : 3;
  return i.filter((o) => o.type !== kt && o.type !== ie && Or(o, o.params, e) !== void 0).map((o, a) => ({ e: o, r: s(o), i: a })).filter((o) => o.r < 3).sort((o, a) => o.r - a.r || o.i - a.i).slice(0, zh).map((o) => o.e);
}
function Lh(i, e, t, n, s, o) {
  const a = pe({ ...i, x: 0, y: 0 }, e).find((u) => u.dir === "in" && u.name === t), r = Math.ceil((n.x + 3 * _) / _) * _;
  let c = n.y - a.y;
  const h = (u) => !o.some((d) => r < d.x + d.w + Y && d.x < r + s.w + Y && u < d.y + d.h + 2 * Y && d.y < u + s.h + 2 * Y);
  for (let u = 0; u < 50 && !h(c); u++) c += _;
  return { x: r, y: c };
}
const Dh = 250, Ih = 30;
class jh {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(e) {
    const t = (a) => e.deltaMode === 1 ? a * Ih : e.deltaMode === 2 ? a * 400 : a, n = t(e.deltaX), s = t(e.deltaY), o = e.timeStamp - this.last > Dh;
    return this.last = e.timeStamp, e.ctrlKey || e.metaKey ? { kind: "zoom", dy: s } : e.shiftKey ? { kind: "pan", dx: -(n || s), dy: 0 } : (o && (this.mouse = Hh(e)), this.mouse ? { kind: "zoom", dy: s } : { kind: "pan", dx: -n, dy: -s });
  }
}
function Hh(i) {
  if (i.deltaMode !== 0) return !0;
  if (i.deltaX !== 0) return !1;
  const e = i.wheelDeltaY;
  return e ? Math.abs(e) % 120 === 0 : Number.isInteger(i.deltaY) && Math.abs(i.deltaY) >= 50;
}
function Uh(i) {
  const e = i.cpu_pct;
  return `${e >= 1 ? e.toFixed(1) : e >= 0.01 ? e.toFixed(3) : e > 0 ? "<0.01" : "0"} % CPU`;
}
function Wh(i) {
  return [
    "Rechenzeit dieses Plans (letzte Minute, Anteil eines CPU-Kerns)",
    `${i.runs_per_min} Auswertungen/min, ${i.ms_per_min} ms/min`,
    `Ø ${i.avg_ms} ms, max ${i.max_ms} ms je Auswertung`
  ].join(`
`);
}
const cn = (i, e) => `${i}.${e}`;
function ts(i) {
  const e = Math.max(0, Math.ceil(i));
  if (e < 60) return `${e} s`;
  const t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60), s = String(e % 60).padStart(2, "0");
  return t ? `${t}:${String(n).padStart(2, "0")}:${s}` : `${n}:${s}`;
}
class ws {
  constructor() {
    this.values = /* @__PURE__ */ new Map(), this.blocks = /* @__PURE__ */ new Map(), this.forces = /* @__PURE__ */ new Map(), this.hands = /* @__PURE__ */ new Map(), this.timers = /* @__PURE__ */ new Map(), this.errors = /* @__PURE__ */ new Map(), this.skew = 0, this.frozenNow = null, this.status = "", this.error = null, this.deleted = !1, this.load = null, this.version = 0;
  }
  apply(e) {
    var t, n, s, o, a, r;
    e.deleted && (this.deleted = !0), typeof e.status == "string" && (this.status = e.status), e.error !== void 0 && (this.error = e.error ?? null), e.load !== void 0 && (this.load = e.load ?? null);
    for (const [c, h] of Object.entries(e.values ?? {})) this.values.set(c, h);
    for (const [c, h] of Object.entries(e.blocks ?? {})) this.blocks.set(c, h);
    for (const [c, h] of Object.entries(e.forces ?? {})) this.forces.set(c, h);
    for (const c of ((t = e.removed) == null ? void 0 : t.values) ?? []) this.values.delete(c);
    for (const c of ((n = e.removed) == null ? void 0 : n.blocks) ?? []) this.blocks.delete(c);
    for (const c of ((s = e.removed) == null ? void 0 : s.forces) ?? []) this.forces.delete(c);
    for (const [c, h] of Object.entries(e.hands ?? {})) this.hands.set(c, h);
    for (const c of ((o = e.removed) == null ? void 0 : o.hands) ?? []) this.hands.delete(c);
    for (const [c, h] of Object.entries(e.timers ?? {})) this.timers.set(c, h);
    for (const c of ((a = e.removed) == null ? void 0 : a.timers) ?? []) this.timers.delete(c);
    for (const [c, h] of Object.entries(e.errors ?? {})) this.errors.set(c, h);
    for (const c of ((r = e.removed) == null ? void 0 : r.errors) ?? []) this.errors.delete(c);
    typeof e.now == "number" && (this.skew = e.now * 1e3 - Date.now()), this.version++;
  }
  value(e, t) {
    return this.values.get(cn(e, t));
  }
  forced(e, t) {
    return this.forces.has(cn(e, t));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(e, t) {
    return this.hands.has(cn(e, t)) && !this.forced(e, t);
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
function nn(i, e) {
  if (i == null) return "?";
  if (typeof i == "boolean") return i ? "1" : "0";
  if (typeof i == "number") {
    if (!Number.isFinite(i) || e === "INT" || Number.isInteger(i)) return String(i);
    const t = Math.abs(i), n = t >= 100 ? 1 : t >= 1 ? 2 : 3;
    return String(Number(i.toFixed(n)));
  }
  return _r(typeof i == "string" ? `"${i}"` : JSON.stringify(i), Vh);
}
const Vh = 24;
function _r(i, e) {
  return i.length > e ? `${i.slice(0, e - 1)}…` : i;
}
function qn(i) {
  return i === !0 ? "on" : i === !1 ? "off" : "";
}
function jo(i, e) {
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
function Fh(i, e) {
  const t = typeof i == "boolean" ? Number(i) : typeof i == "number" ? i : Number(i);
  return Number.isFinite(t) ? Math.min(e - 1, Math.max(0, Math.round(t))) : 0;
}
function qh(i, e, t = []) {
  const n = `${e}/`, s = new ws(), o = (r, c) => {
    for (const [h, u] of r) h.startsWith(n) && c.set(h.slice(n.length), u);
  };
  o(i.values, s.values), o(i.blocks, s.blocks), o(i.forces, s.forces), o(i.hands, s.hands), o(i.timers, s.timers), o(i.errors, s.errors);
  const a = ["error", "invalid", "ok"];
  for (const r of t) {
    for (const u of r.outputs)
      for (const d of [s.values, s.forces, s.hands]) {
        const p = d.get(cn(`${r.id}/${u}`, "OUT"));
        p !== void 0 && !d.has(cn(r.id, u)) && d.set(cn(r.id, u), p);
      }
    let c;
    for (const [u, d] of s.blocks)
      !u.startsWith(`${r.id}/`) || !a.includes(d) || (!c || a.indexOf(d) < a.indexOf(c)) && (c = d);
    c && !s.blocks.has(r.id) && s.blocks.set(r.id, c);
    const h = [...s.errors].find(([u]) => u.startsWith(`${r.id}/`));
    h && !s.errors.has(r.id) && s.errors.set(r.id, h[1]);
  }
  return s.skew = i.skew, s.frozenNow = i.frozenNow, s.status = i.status, s.error = i.error, s.load = i.load, s.version = i.version, s;
}
const Kh = {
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
function J(i, e = 18) {
  return L`<svg class="icon" width=${e} height=${e} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${Kh[i] ?? ""}></path></svg>`;
}
const Ho = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], Cr = [5, 20, 60, 180], Gh = 20;
function Xh(i) {
  const e = Number(i);
  return Cr.includes(e) ? e : Gh;
}
function Jh(i, e) {
  let t = 0, n = i.length - 1, s = -1;
  for (; t <= n; ) {
    const o = t + n >> 1;
    i[o][0] <= e ? (s = o, t = o + 1) : n = o - 1;
  }
  return s;
}
function Zh(i, e) {
  if (!i) return;
  const t = Jh(i, e);
  return t < 0 ? void 0 : i[t][1];
}
function Uo(i, e) {
  const t = new ws();
  for (const [n, s] of Object.entries(i.series)) {
    const o = Zh(s, e);
    o !== void 0 && t.values.set(n, o);
  }
  for (const [n, s] of Object.entries(i.status)) t.blocks.set(n, s);
  return t.status = i.error && i.error_t !== null && e >= i.error_t ? "error" : "running", t.error = t.status === "error" ? i.error : null, t.version = Math.round(e), t;
}
function Tr(i) {
  return !!(i != null && i.length) && i.every(([, e]) => e === null || typeof e == "number" || typeof e == "boolean");
}
function Yh(i) {
  return !!(i != null && i.some(([, e]) => typeof e == "boolean")) && i.every(([, e]) => e === null || typeof e == "boolean");
}
const Ei = /^(IN_|REF_IN|FORECAST)/, Qh = /^(OUT_|NET_)/, ed = 6;
function td(i, e) {
  const t = [];
  for (const n of i.blocks)
    if (Ei.test(n.type))
      for (const s of Object.keys(e.series)) s.startsWith(`${n.id}.`) && t.push(s);
  for (const n of i.blocks) Qh.test(n.type) && t.push(`${n.id}.IN`);
  return t.filter((n) => Tr(e.series[n])).slice(0, ed);
}
function nd(i, e, t, n) {
  if (n === "in") {
    const s = i.wires.find((o) => o.to[0] === e && o.to[1] === t);
    if (s) return `${s.from[0]}.${s.from[1]}`;
  }
  return `${e}.${t}`;
}
function sd(i, e) {
  return i.includes(e) ? i.filter((t) => t !== e) : [...i, e];
}
function id(i, e) {
  const t = /* @__PURE__ */ new Set([i.t0, i.t1]);
  for (const o of e) for (const [a] of i.series[o] ?? []) a >= i.t0 && a <= i.t1 && t.add(a);
  const n = [...t].sort((o, a) => o - a), s = e.map((o) => {
    const a = i.series[o] ?? [], r = [];
    let c = -1;
    for (const h of n) {
      for (; c + 1 < a.length && a[c + 1][0] <= h; ) c++;
      const u = c < 0 ? null : a[c][1];
      r.push(typeof u == "boolean" ? Number(u) : typeof u == "number" && Number.isFinite(u) ? u : null);
    }
    return r;
  });
  return { x: n, ys: s, bool: e.map((o) => Yh(i.series[o])) };
}
function od(i, e, t) {
  const n = (a) => new Date(a * 1e3), s = new Intl.DateTimeFormat(t, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(t, { day: "numeric", month: "numeric" });
  return e > 2 * 86400 ? i.map((a) => o.format(n(a))) : i.map((a, r) => {
    const c = n(a), h = c.getHours() === 0 && c.getMinutes() === 0;
    return r === 0 || h ? `${s.format(c)}
${o.format(c)}` : s.format(c);
  });
}
function ad(i, e) {
  var t, n;
  return ((t = i.write_counts) == null ? void 0 : t[e]) ?? ((n = i.writes[e]) == null ? void 0 : n.length) ?? 0;
}
const rd = ["constant", "step", "ramp", "sine", "pulse"], ld = ["constant", "step", "pulse"], Pr = 86400, hn = 31 * Pr, Hs = 1e-6, Ht = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: Pr, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, Ai = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function cd(i) {
  return Ai.has(i) ? "" : i === "phase" ? "°" : "s";
}
function Nr(i) {
  return {
    constant: l("Constant"),
    step: l("Step"),
    ramp: l("Ramp"),
    sine: l("Sine"),
    pulse: l("Pulse")
  }[i] ?? i;
}
function hd(i) {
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
  return i === "BOOL" ? ld : i === "REAL" || i === "INT" ? rd : [];
}
function dd(i, e, t) {
  const n = { kind: i };
  for (const [s, o] of Object.entries(Ht[i])) {
    const a = t == null ? void 0 : t[s];
    a !== void 0 && typeof a != "string" ? n[s] = a : n[s] = e === "BOOL" && Ai.has(s) ? o !== 0 : o;
  }
  return n;
}
function ud(i, e) {
  var n;
  const t = [];
  for (const s of i.blocks) {
    if (!Ei.test(s.type)) continue;
    const o = (n = e.get(s.type)) == null ? void 0 : n.outputs.OUT;
    if (!o || !xs(o).length) continue;
    const a = s.params.entity_id ?? s.params.name ?? "";
    t.push({ id: s.id, type: o, source: typeof a == "string" ? a : "" });
  }
  return t;
}
function ii(i) {
  var e;
  return ((e = i.sim) == null ? void 0 : e.signals) ?? {};
}
const Oi = (i, e) => {
  var n;
  const t = i[e] ?? ((n = Ht[i.kind]) == null ? void 0 : n[e]) ?? 0;
  return typeof t == "boolean" ? t ? 1 : 0 : Number(t);
};
function pd(i, e, t = "REAL") {
  const n = (o) => Oi(i, o);
  let s;
  switch (i.kind) {
    case "step":
      s = e >= n("at") - Hs ? n("to") : n("from");
      break;
    case "ramp": {
      const o = n("start"), a = n("duration");
      a <= 0 ? s = e >= o - Hs ? n("to") : n("from") : e <= o ? s = n("from") : e >= o + a ? s = n("to") : s = n("from") + (n("to") - n("from")) * (e - o) / a;
      break;
    }
    case "sine":
      s = n("offset") + n("amplitude") * Math.sin(2 * Math.PI * e / n("period") + n("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = n("period");
      s = ((e + Hs) % o + o) % o < n("width") ? n("high") : n("low");
      break;
    }
    default:
      s = n("value");
  }
  return t === "BOOL" ? s >= 0.5 : t === "INT" ? Math.round(s) : Math.round(s * 1e6) / 1e6;
}
function fd(i, e, t, n = 120) {
  const s = [];
  for (let o = 0; o <= n; o++) {
    const a = t * o / n, r = pd(i, a, e);
    s.push([a, typeof r == "boolean" ? Number(r) : r]);
  }
  return s;
}
function Us(i) {
  const e = (n) => Oi(i, n);
  let t = 3600;
  return i.kind === "sine" || i.kind === "pulse" ? t = 2 * e("period") : i.kind === "step" ? t = 2 * Math.max(e("at"), 1) : i.kind === "ramp" && (t = e("start") + e("duration") * 1.5 + 1), Math.min(hn, Math.max(60, t || 3600));
}
function md(i, e, t) {
  if (!i.length) return "";
  const n = i.map((d) => d[0]), s = i.map((d) => d[1]), o = Math.min(...n), a = Math.max(...n) - o || 1, r = Math.min(...s), c = Math.max(...s), h = 2, u = (d) => c === r ? t / 2 : h + (c - d) / (c - r) * (t - 2 * h);
  return i.map((d, p) => `${p ? "L" : "M"}${((d[0] - o) / a * e).toFixed(1)},${u(d[1]).toFixed(1)}`).join("");
}
function Br(i, e, t) {
  const n = { kind: i }, s = {};
  for (const o of Object.keys(Ht[i])) {
    const a = t[o];
    if (typeof a == "boolean") {
      n[o] = e === "BOOL" ? a : Number(a);
      continue;
    }
    const r = Vt(a ?? "");
    r === null ? s[o] = l("A number is needed") : n[o] = r;
  }
  return { spec: n, errors: { ...yd(n, e), ...s } };
}
function yd(i, e) {
  const t = {};
  xs(e).includes(i.kind) || (t.kind = l("Not available for this input"));
  const n = (s) => Oi(i, s);
  (i.kind === "sine" || i.kind === "pulse") && (n("period") >= 2 && n("period") <= hn || (t.period = l("Between 2 s and 31 days"))), i.kind === "pulse" && !(n("width") >= 0 && n("width") <= n("period")) && (t.width = l("Between 0 and the period")), i.kind === "ramp" && !(n("duration") >= 0 && n("duration") <= hn) && (t.duration = l("Between 0 and 31 days"));
  for (const s of ["at", "start"])
    s in Ht[i.kind] && !(Math.abs(n(s)) <= hn) && (t[s] = l("At most 31 days"));
  return t;
}
function zr(i) {
  const e = {};
  for (const t of Object.keys(Ht[i.kind])) {
    const n = i[t] ?? Ht[i.kind][t];
    e[t] = typeof n == "boolean" ? n : String(n);
  }
  return e;
}
function gd(i) {
  const e = (t) => {
    var n;
    return String(i[t] ?? ((n = Ht[i.kind]) == null ? void 0 : n[t]) ?? "");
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
function vd(i, e) {
  const t = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(e)]))
    JSON.stringify(i[n] ?? null) !== JSON.stringify(e[n] ?? null) && (t[n] = e[n] ?? null);
  return t;
}
class bd {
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
function Wo(i) {
  return i.startsWith("signal:") ? l("test signal ({kind})", { kind: Nr(i.slice(7)) }) : i.startsWith("ref:") ? l("replayed from plan {id}", { id: i.slice(4) }) : i === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : i === "forecast_frozen" ? l("forecast fetched at the start, not refreshed during the simulation") : i;
}
function Ws(i) {
  const e = new Date(i * 1e3), t = (n) => String(n).padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}T${t(e.getHours())}:${t(e.getMinutes())}`;
}
function wd(i) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(i)) return null;
  const e = new Date(i).getTime();
  return Number.isFinite(e) ? Math.floor(e / 1e3) : null;
}
function xd(i, e) {
  return i === null ? l("Choose a date and time") : i >= e ? l("The start must be in the past") : i < e - hn ? l("The start can be at most 31 days back") : "";
}
function kd(i, e) {
  const t = {};
  for (const n of i) {
    const s = e[n.id];
    t[n.id] = s && xs(n.type).includes(s.kind) ? { kind: s.kind, raw: zr(s) } : { kind: "", raw: {} };
  }
  return t;
}
function $d(i, e, t) {
  if (!e) return { kind: "", raw: {} };
  const n = { kind: e };
  for (const [s, o] of Object.entries(i.raw)) {
    if (!Ai.has(s)) continue;
    const a = typeof o == "boolean" ? o : Vt(o);
    a !== null && (n[s] = a);
  }
  return { kind: e, raw: zr(dd(e, t, n)) };
}
function Vo(i, e) {
  const t = {}, n = {};
  for (const s of i) {
    const o = e[s.id];
    if (!(o != null && o.kind)) continue;
    const a = Br(o.kind, s.type, o.raw);
    t[s.id] = a.spec, Object.keys(a.errors).length && (n[s.id] = a.errors);
  }
  return { signals: t, errors: n };
}
const Sd = [1, 10, 60, 600], Md = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function Ed(i) {
  return i.target === null || i.target <= i.now ? "" : `+${Lt(i.target - i.now)}`;
}
function Ad(i) {
  return !i.done && (i.target ?? i.now) < i.t1;
}
function _i(i) {
  return l("Block {block} failed at {time}: {text}", { block: i.block, time: ai(i.t), text: i.text });
}
function Od(i) {
  var n;
  const e = (n = i.block_errors) == null ? void 0 : n[0];
  if (!e) return null;
  const t = i.block_error_count ?? i.block_errors.length;
  return `${l("Block errors in the backtest: {n}", { n: t })}. ${_i(e)}`;
}
function _d(i) {
  const e = i.block_errors ?? 0;
  return !e || !i.last_block_error ? null : { label: l("Block errors: {n}", { n: e }), title: _i(i.last_block_error) };
}
const Cd = 6e4;
function Td(i, e) {
  return !!i && i.session !== "" && i.ended === null && e;
}
function Pd(i) {
  const e = Object.entries(i.writes).map(([t, n]) => `${t}: ${n}`);
  return e.length || e.push(l("Values the outputs would have written (nothing is written)")), i.write_back && e.push(l("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: i.fed_back ?? 0 })), i.write_back && i.write_back_from != null && i.now < i.write_back_from && e.push(l("Until the end of the recorded history the inputs play the history")), e.join(`
`);
}
function oi(i) {
  return !!i && Ei.test(i);
}
function Nd(i, e, t, n) {
  return oi(i) && t === "OUT" && n !== null ? { action: "set_input", block_id: e, value: n } : n === null ? { action: "release", block_id: e, port: t } : { action: "force", block_id: e, port: t, value: n };
}
class Bd {
  constructor() {
    this.live = new ws(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null, this.historyEnd = null;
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
    return this.info ? `+${Lt(this.info.now - this.info.t0)}` : "";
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
function Lt(i) {
  const e = Math.max(0, Math.floor(i)), t = Math.floor(e / 86400), n = e % 86400;
  if (!t) return ts(n);
  const s = Math.floor(n / 3600), o = String(Math.floor(n % 3600 / 60)).padStart(2, "0"), a = String(n % 60).padStart(2, "0");
  return `${t} d ${s}:${o}:${a}`;
}
function ai(i) {
  const e = new Date(i * 1e3), t = (n) => String(n).padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())} ${t(e.getHours())}:${t(e.getMinutes())}:${t(e.getSeconds())}`;
}
function zd(i) {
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
function Rd(i, e) {
  return i.from === "now" && i.states === "live" && e ? "live" : "fresh";
}
function Ld(i, e) {
  if (i.from === "now") return { start: "now" };
  const t = wd(i.at), n = xd(t, e);
  return n ? { error: n } : { start: { at: t } };
}
const Dd = 1180, Id = 900, jd = 600, Hd = 500;
function Fo(i, e) {
  return { size: i <= jd ? "phone" : i <= Dd ? "compact" : "full", short: e > 0 && e <= Hd, drawers: i <= Id };
}
function Ud(i) {
  const e = !i.editor || i.online;
  return [
    { action: "new", label: "New plan", disabled: i.online },
    { action: "duplicate", label: "Duplicate", disabled: e || i.typeEdit },
    { action: "export", label: "Export as JSON", disabled: !i.editor || i.typeEdit },
    { action: "import", label: "Import JSON", disabled: i.online },
    { action: "settings", label: i.typeEdit ? "Block type settings" : "Plan settings", disabled: e },
    { action: "versions", label: "Versions", disabled: !i.saved || i.typeEdit },
    { action: "delete", label: i.typeEdit ? "Delete block type" : "Delete plan", disabled: e, danger: !0 },
    null,
    { action: "undo", label: "Undo", disabled: i.online || !i.canUndo },
    { action: "redo", label: "Redo", disabled: i.online || !i.canRedo },
    { action: "properties", label: "Properties…", disabled: i.online || !i.single },
    { action: "arrange", label: "Arrange", disabled: e },
    { action: "snippet", label: "Save selection as snippet", disabled: i.online || !i.selection },
    { action: "deleteSelection", label: "Delete selection", disabled: i.online || !i.selection, danger: !0 },
    null,
    { action: "theme", label: i.theme }
  ];
}
const Wd = 0.55;
function Vd(i, e) {
  return Math.min(i, e) < 600 ? Wd : 0;
}
function Fd(i, e) {
  if (!e) return 0;
  const t = Math.round(i - e.height - e.offsetTop);
  return t >= 80 ? t : 0;
}
function qd(i, e, t) {
  return i === "1" ? !0 : i === "0" ? !1 : e && !t;
}
const Kd = 10, Rr = 500, Gd = 400, Xd = 30, Jd = 26, Zd = 14;
function us(i, e, t = Kd) {
  return Math.hypot(e.x - i.x, e.y - i.y) > t;
}
function Yd(i, e, t, n) {
  const s = { x: (i.x + e.x) / 2, y: (i.y + e.y) / 2 }, o = { x: (t.x + n.x) / 2, y: (t.y + n.y) / 2 }, a = Math.hypot(e.x - i.x, e.y - i.y), r = Math.hypot(n.x - t.x, n.y - t.y);
  return { center: o, factor: a > 1 && r > 1 ? r / a : 1, dx: o.x - s.x, dy: o.y - s.y };
}
class Qd {
  constructor() {
    this.pts = /* @__PURE__ */ new Map(), this.pair = null, this.spent = !1;
  }
  /** A finger went down; true when it starts a pinch (the single-finger gesture must be cancelled). */
  down(e, t) {
    if (this.pts.set(e, t), this.pair || this.pts.size !== 2) return !1;
    const [n, s] = [...this.pts.keys()];
    return this.pair = [n, s], this.spent = !0, !0;
  }
  /** A finger moved; the pinch step while two fingers pinch, else null. */
  move(e, t) {
    if (!this.pts.get(e)) return null;
    if (!this.pair || !this.pair.includes(e))
      return this.pts.set(e, t), null;
    const [s, o] = this.pair, a = this.pts.get(s), r = this.pts.get(o);
    return this.pts.set(e, t), Yd(a, r, this.pts.get(s), this.pts.get(o));
  }
  up(e) {
    var t;
    this.pts.delete(e), (t = this.pair) != null && t.includes(e) && (this.pair = null), this.pts.size || (this.spent = !1);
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
class eu {
  constructor() {
    this.last = null;
  }
  hit(e, t, n) {
    const s = this.last;
    return s && s.key === e && n - s.t < Gd && !us(s.p, t, Xd) ? (this.last = null, !0) : (this.last = { key: e, p: t, t: n }, !1);
  }
  reset() {
    this.last = null;
  }
}
function tu(i, e, t) {
  switch (i.kind) {
    case "block": {
      const n = i.selected && e > 1;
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
        { action: "paste", label: "Paste", disabled: !t },
        { action: "selectAll", label: "Select all" },
        { action: "marquee", label: "Select area" },
        { action: "arrange", label: "Arrange" },
        { action: "fit", label: "Fit" }
      ];
  }
}
var nu = Object.defineProperty, xe = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && nu(e, t, s), s;
};
const su = () => {
  var i;
  return !!((i = window.matchMedia) != null && i.call(window, "(pointer: coarse)").matches);
}, ri = "application/x-yaac-block", li = "application/x-yaac-snippet", zi = class zi extends Ce {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.locked = !1, this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.pinchFrom = null, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.touch = new Qd(), this.press = null, this.dblTap = new eu(), this.fitCut = !1, this.fitWhole = !1, this.menu = null, this.tip = null, this.tipTimer = 0, this.marqueeNext = !1, this.constEdit = null, this.timerTick = 0, this.onPointerDown = (e) => {
      var r, c, h, u;
      if (!this.editor) return;
      const t = e.pointerType === "touch";
      if (this.menu = null, this.tip = null, t) {
        if (e.preventDefault(), this.touch.down(e.pointerId, this.local(e))) {
          this.autoFit = !1, this.endPress(), this.pointerId !== null && (this.pointerId = null, this.classList.remove("panning"), this.editor.cancelGesture());
          return;
        }
        if (this.touch.count > 1) return;
      }
      if (this.pointerId !== null || (this.autoFit = !1, e.button !== 0 && e.button !== 1)) return;
      e.preventDefault(), this.focus(), this.pointerId = e.pointerId, e.currentTarget.setPointerCapture(e.pointerId);
      let n = this.targetOf(e);
      this.editor.tapWiring = t, this.editor.snapPx = t ? Jd : Zd;
      const s = this.local(e);
      if (this.startPress(e, n, s, t), t && n.kind === "canvas" && !this.marqueeNext && this.dblTap.hit("canvas", s, performance.now())) {
        this.pointerId = null, this.endPress(), this.editor.zoomBy(2, s);
        return;
      }
      if (n.kind === "collapse" && e.button === 0 && !this.live) {
        this.pointerId = null, this.editor.toggleCollapse(n.id);
        return;
      }
      if (n.kind === "refjump" && e.button === 0) {
        this.pointerId = null;
        const d = { id: n.id, x: e.clientX, y: e.clientY };
        this.dispatchEvent(new CustomEvent("yaac-ref-jump", { detail: d, bubbles: !0, composed: !0 }));
        return;
      }
      if (this.live || this.locked) {
        if (this.forceEdit = null, this.pick && n.kind === "port" && e.button === 0 && !this.spaceDown) {
          this.pointerId = null;
          const d = { id: n.id, port: n.port, dir: n.dir };
          this.dispatchEvent(new CustomEvent("yaac-port-pick", { detail: d, bubbles: !0, composed: !0 }));
          return;
        }
        if (this.readonly && (n.kind === "port" || n.kind === "const") && (n = { kind: "canvas" }), this.live && n.kind === "port" && n.dir === "out" && e.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.endPress(), this.openForce(n.id, n.port);
          return;
        }
        if (this.constEdit && this.commitConst(), this.live && n.kind === "const" && e.button === 0 && !this.spaceDown) {
          this.pointerId = null, this.startConstEdit(n.id, n.port);
          return;
        }
        if (n.kind === "block" && e.button === 0) {
          const d = `b:${n.id}`, p = performance.now();
          if (((r = this.lastPortClick) == null ? void 0 : r.key) === d && p - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, this.endPress(), this.live && Oe(((c = this.editor.model.block(n.id)) == null ? void 0 : c.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: n.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(n.id);
            return;
          }
          if (this.lastPortClick = { key: d, t: p }, this.editor.viewSelect(n.id, e.shiftKey || e.ctrlKey || e.metaKey), this.sim && !this.readonly && oi((h = this.editor.model.block(n.id)) == null ? void 0 : h.type)) {
            this.pointerId = null, this.endPress(), this.openForce(n.id, "OUT");
            return;
          }
        } else n.kind === "canvas" && e.button === 0 && this.editor.viewSelect(null);
        this.classList.add("panning"), this.editor.pointerDown({ kind: "canvas" }, this.local(e), { shift: !1, ctrl: !1, alt: !1, pan: !0 });
        return;
      }
      this.constEdit && this.commitConst();
      const o = n.kind === "port" && n.dir === "in" ? `p:${n.id}.${n.port}` : n.kind === "junction" || n.kind === "busgrip" ? `j:${n.net}` : n.kind === "lanegrip" ? `l:${n.key}` : n.kind === "sidegrip" ? `s:${n.side}:${n.key}` : n.kind === "block" ? `b:${n.id}` : n.kind === "wire" ? `w:${n.key}` : null;
      if (o && e.button === 0) {
        const d = o, p = performance.now();
        if (((u = this.lastPortClick) == null ? void 0 : u.key) === d && p - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, this.endPress(), n.kind === "port" ? this.editor.toggleNegation(n.id, n.port) : n.kind === "junction" || n.kind === "busgrip" ? this.editor.resetBus(n.net) : n.kind === "lanegrip" ? this.editor.resetLane(n.key) : n.kind === "sidegrip" ? this.editor.resetSide(n.key, n.side) : n.kind === "block" ? this.requestEdit(n.id) : n.kind === "wire" && this.editor.deleteWire(n.key);
          return;
        }
        this.lastPortClick = { key: d, t: p };
      }
      if (n.kind === "inputs" && e.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.endPress(), this.editor.pointerDown(n, this.local(e));
        return;
      }
      if (n.kind === "const" && e.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.endPress(), this.editor.pointerDown(n, this.local(e)), this.startConstEdit(n.id, n.port);
        return;
      }
      const a = e.button === 1 || this.spaceDown || t && n.kind === "canvas" && !this.marqueeNext;
      n.kind === "canvas" && (this.marqueeNext = !1), this.classList.toggle("panning", a), this.editor.pointerDown(n, this.local(e), { shift: e.shiftKey, ctrl: e.ctrlKey || e.metaKey, alt: e.altKey, pan: a });
    }, this.onPointerMove = (e) => {
      var s, o, a;
      const t = this.local(e);
      if (e.pointerType === "touch") {
        const r = this.touch.move(e.pointerId, t);
        if (r) {
          const c = (s = this.editor) == null ? void 0 : s.viewport;
          c && !this.pinchFrom && (this.pinchFrom = { x: c.x, y: c.y, scale: c.scale, transform: c.transform }), (o = this.editor) == null || o.pinch(r.center, r.factor, r.dx, r.dy);
          return;
        }
        if (this.touch.blocked) return;
      }
      if (e.pointerId !== this.pointerId) return;
      const n = this.press;
      if (n && !n.moved) {
        if (n.touch && !us(n.start, t)) return;
        n.moved = us(n.start, t, 3), n.moved && clearTimeout(n.timer);
      }
      (a = this.editor) == null || a.pointerMove(t, { alt: e.altKey });
    }, this.onPointerUp = (e) => {
      var n;
      if (e.pointerType === "touch" && (this.touch.up(e.pointerId), this.pinchFrom && !this.touch.pinching && this.pinchEnd()), this.menu && this.menu.ready === 1 / 0 && (this.menu.ready = performance.now() + 350), e.pointerId !== this.pointerId) return;
      this.pointerId = null;
      const t = this.press;
      this.endPress(), this.classList.remove("panning"), (n = this.editor) == null || n.pointerUp(), t != null && t.touch && !t.moved && e.type === "pointerup" && this.showTip(t);
    }, this.onWheel = (e) => {
      if (!this.editor) return;
      this.autoFit = !1, e.preventDefault();
      const t = this.wheelRouter.route(e);
      t.kind === "zoom" ? this.editor.wheel(this.local(e), t.dy) : this.editor.panBy(t.dx, t.dy);
    }, this.wheelRouter = new jh(), this.onDragOver = (e) => {
      var t, n;
      this.live || ((t = e.dataTransfer) != null && t.types.includes(ri) || (n = e.dataTransfer) != null && n.types.includes(li)) && (e.preventDefault(), e.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (e) => {
      var s, o;
      const t = (s = e.dataTransfer) == null ? void 0 : s.getData(li);
      if (t && this.editor && !this.live) {
        e.preventDefault();
        try {
          const a = JSON.parse(t), r = this.editor.insertSnippet(a, this.local(e));
          this.dispatchEvent(new CustomEvent("yaac-snippet-inserted", { detail: { name: a.name, ids: r }, bubbles: !0, composed: !0 }));
        } catch {
        }
        this.focus();
        return;
      }
      const n = (o = e.dataTransfer) == null ? void 0 : o.getData(ri);
      !n || !this.editor || this.live || (e.preventDefault(), this.editor.addBlock(n, this.local(e)), this.focus());
    }, this.onKeyDown = (e) => {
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
        else if (n && (s === "c" || s === "x")) this.copy(s === "x");
        else if (n && s === "v") this.pasteClip();
        else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !n && !t.selection.size && t.busHandle())
          t.shiftBus((e.key === "ArrowLeft" ? -1 : 1) * Y * (e.shiftKey ? 5 : 1));
        else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && !n && !t.selection.size && t.laneHandle())
          t.shiftLane((e.key === "ArrowUp" ? -1 : 1) * Y * (e.shiftKey ? 5 : 1));
        else if (e.key.startsWith("Arrow") && !n) {
          const a = e.shiftKey ? 5 : 1, r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
          t.nudge(r[0] * a, r[1] * a);
        } else s === "f" && !n ? this.fit(!0) : s === "a" && !n && !this.live ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : e.key === "Enter" && e.shiftKey && t.singleBlock ? t.openQuickAdd(t.singleBlock) : e.key === "Enter" && t.singleBlock ? this.requestEdit(t.singleBlock) : o = !1;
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
    if (this.pinchFrom) return this.pinchPreview();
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
    for (const a of e.composedPath()) {
      if (a instanceof SVGGElement && a.dataset.inputs && (s = Number(a.dataset.inputs)), a instanceof SVGGElement && a.dataset.const && (n = a.dataset.const), a instanceof SVGGElement && a.dataset.refjump && (o = !0), a instanceof SVGGElement && a.dataset.port && (t = { port: a.dataset.port, dir: a.dataset.dir }), a instanceof SVGGElement && a.dataset.wire) return { kind: "wire", key: a.dataset.wire };
      if (a instanceof SVGGElement && a.dataset.junction) return { kind: "junction", net: a.dataset.junction };
      if (a instanceof SVGGElement && a.dataset.busgrip) return { kind: "busgrip", net: a.dataset.busgrip };
      if (a instanceof SVGGElement && a.dataset.lanegrip) return { kind: "lanegrip", key: a.dataset.lanegrip };
      if (a instanceof SVGGElement && a.dataset.sidegrip)
        return { kind: "sidegrip", key: a.dataset.sidegrip, side: a.dataset.side === "a" ? "a" : "b" };
      if (a instanceof SVGGElement && a.dataset.frameresize) return { kind: "frameresize", id: a.dataset.frameresize };
      if (a instanceof SVGGElement && a.dataset.collapse) return { kind: "collapse", id: a.dataset.collapse };
      if (a instanceof SVGGElement && a.dataset.id)
        return n ? { kind: "const", id: a.dataset.id, port: n } : o ? { kind: "refjump", id: a.dataset.id } : s !== null ? { kind: "inputs", id: a.dataset.id, n: s } : t ? { kind: "port", id: a.dataset.id, ...t } : { kind: "block", id: a.dataset.id };
      if (a === this) break;
    }
    return { kind: "canvas" };
  }
  /** Pinch in progress: the drawn sheet (at the start view) is moved and scaled onto the current view. */
  pinchPreview() {
    var o;
    const e = this.pinchFrom, t = this.editor.viewport, n = t.scale / e.scale, s = (o = this.shadowRoot) == null ? void 0 : o.querySelector("svg.canvas");
    s && (s.style.willChange = "transform", s.style.transform = `translate(${t.x - e.x * n}px, ${t.y - e.y * n}px) scale(${n})`);
  }
  pinchEnd() {
    var t;
    this.pinchFrom = null;
    const e = (t = this.shadowRoot) == null ? void 0 : t.querySelector("svg.canvas");
    e && (e.style.transform = e.style.willChange = ""), this.requestUpdate();
  }
  startPress(e, t, n, s) {
    this.endPress();
    const o = { id: e.pointerId, start: n, target: t, touch: s, path: e.composedPath(), moved: !1, timer: 0 };
    s && !this.live && !this.locked && e.button === 0 && (o.timer = window.setTimeout(() => this.longPress(o), Rr)), this.press = o;
  }
  endPress() {
    this.press && clearTimeout(this.press.timer), this.press = null;
  }
  /** Held without moving: the gesture is dropped and the menu for the thing under the finger opens. */
  longPress(e) {
    var c;
    const t = this.editor;
    if (!t || this.press !== e || e.moved || this.pointerId !== e.id) return;
    this.pointerId = null, this.press = null, this.classList.remove("panning"), t.cancelGesture(), t.disarm();
    let n = e.target;
    (n.kind === "const" || n.kind === "inputs" || n.kind === "refjump" || n.kind === "frameresize") && (n = { kind: "block", id: n.id });
    const s = n.kind === "block" ? { kind: "block", selected: t.selection.has(n.id) } : n.kind === "wire" ? { kind: "wire" } : n.kind === "port" ? { kind: "port", dir: n.dir, bool: n.dir === "out" || Je(t.model, ...this.real(n), "in") === "BOOL" } : n.kind === "canvas" ? { kind: "canvas" } : null;
    if (!s) return;
    (c = navigator.vibrate) == null || c.call(navigator, 15);
    const o = tu(s, t.selection.size, !!this.memo), a = Math.max(8, Math.min(e.start.x, this.clientWidth - 216)), r = Math.max(8, Math.min(e.start.y, this.clientHeight - o.length * 42 - 16));
    this.menu = { x: a, y: r, target: n, items: o, ready: 1 / 0 };
  }
  real(e) {
    const t = this.editor.realPort(e.id, e.port, e.dir);
    return [t.id, t.port];
  }
  menuAction(e, t) {
    const n = this.editor;
    if (this.menu = null, !n) return;
    const s = () => {
      t.kind === "block" && !n.selection.has(t.id) && n.viewSelect(t.id);
    };
    if (e === "edit" && t.kind === "block") this.requestEdit(t.id);
    else if (e === "toggleSelect" && t.kind === "block") n.viewSelect(t.id, !0);
    else if (e === "copy")
      s(), this.copy(!1);
    else if (e === "duplicate") {
      s();
      const o = n.copySelection();
      o && n.paste(o);
    } else e === "delete" ? (s(), n.deleteSelection()) : e === "deleteWire" && t.kind === "wire" ? n.deleteWire(t.key) : e === "negate" && t.kind === "port" ? n.toggleNegation(...this.real(t)) : e === "next" && t.kind === "port" ? n.offerPort(...this.real(t)) : e === "paste" ? this.pasteClip() : e === "selectAll" ? n.selectAll() : e === "marquee" ? this.marqueeNext = !0 : e === "arrange" ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : e === "fit" && this.fit();
    this.focus();
  }
  renderMenu() {
    const e = this.menu;
    if (!e) return "";
    const t = (n) => n.stopPropagation();
    return y`<div class="cm-back" @pointerdown=${(n) => {
      n.stopPropagation(), this.menu = null;
    }}></div>
      <div class="cmenu" role="menu" style="left:${e.x}px;top:${e.y}px" @pointerdown=${t}>
        ${e.items.map((n) => y`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
          @click=${() => performance.now() > e.ready && this.menuAction(n.action, e.target)}>${l(n.label)}</button>`)}
      </div>`;
  }
  /** Touch has no hover: a tap shows the tooltip of what was tapped (wires always, everything when only viewing). */
  showTip(e) {
    var o;
    if (e.target.kind === "canvas" || !this.live && !this.locked && e.target.kind !== "wire" && e.target.kind !== "junction") return;
    let t = "";
    for (const a of e.path) {
      if (a === this) break;
      const r = a instanceof SVGElement ? a.querySelector(":scope > title") : null;
      if ((o = r == null ? void 0 : r.textContent) != null && o.trim()) {
        t = r.textContent.trim();
        break;
      }
    }
    if (!t) return;
    const n = Math.max(8, Math.min(e.start.x - 40, this.clientWidth - 330)), s = e.start.y > this.clientHeight / 2 ? Math.max(8, e.start.y - 90) : e.start.y + 24;
    this.tip = { x: n, y: s, text: t }, clearTimeout(this.tipTimer), this.tipTimer = window.setTimeout(() => this.tip = null, 4e3);
  }
  /** Insert a block in the middle of the view (library tap on a touch device). */
  insertAtCenter(e) {
    !this.editor || this.live || (this.editor.addBlock(e, { x: this.clientWidth / 2, y: this.clientHeight / 2 }), this.focus());
  }
  copy(e) {
    var s;
    const t = this.editor, n = e ? t.cutSelection() : t.copySelection();
    n && ((s = navigator.clipboard) == null || s.writeText(JSON.stringify(n)).catch(() => {
    })), this.memo = n ? JSON.stringify(n) : this.memo;
  }
  pasteClip() {
    var n;
    const e = this.editor, t = this.memo;
    (((n = navigator.clipboard) == null ? void 0 : n.readText()) ?? Promise.reject()).then((s) => e.paste(s) || (t ? e.paste(t) : !1)).catch(() => t && e.paste(t));
  }
  /** Online: ask the panel to send a changed block to the running plan. */
  requestTune(e) {
    this.live && this.dispatchEvent(new CustomEvent("yaac-tune", { detail: { id: e }, bubbles: !0, composed: !0 }));
  }
  /** Drag grip on the vertical segment of the selected wire (drag sideways moves it, double-click = automatic). */
  renderBusGrip() {
    const e = this.editor, t = e.laneHandle();
    if (t) {
      const o = Math.max(14, Math.min(36, t.len - 8)), a = e.sideHandles().map((r) => {
        const c = Math.max(10, Math.min(36, r.len - 8));
        return L`<g class="bus-grip" data-sidegrip=${r.key} data-side=${r.side} transform="translate(${r.x} ${r.y})">
        <title>${l("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-c / 2 - 4} width="18" height=${c + 8}></rect>
        <rect class="pill" x="-4.5" y=${-c / 2} width="9" height=${c} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return L`${a}<g class="bus-grip lane" data-lanegrip=${t.key} transform="translate(${t.x} ${t.y})">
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
    const n = this.editor, s = hh(n.model, e, t);
    if (s) {
      if (s.type === "BOOL") {
        n.setConstant(e, t, !s.value) && this.requestTune(e);
        return;
      }
      if (s.type === "TEXT" || s.type === "DATA") return this.requestEdit(e);
      this.constEdit = { id: e, port: t, text: mt(s.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const e = this.constEdit;
    if (!e || !this.editor) return !0;
    const t = e.text.trim(), n = Vt(t);
    return t && n === null ? (this.constEdit = { ...e, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(e.id, e.port, t ? n : void 0) && this.requestTune(e.id), this.focus(), !0);
  }
  renderConstEdit() {
    var u;
    const e = this.constEdit, t = this.editor, n = e && (t == null ? void 0 : t.model.block(e.id)), s = n && pe(n, K(t.model.catalog, n)).find((d) => d.dir === "in" && d.name === e.port);
    if (!e || !s) return "";
    const o = t.viewport.scale, a = t.viewport.toScreen({ x: s.x + ((u = n.neg) != null && u.includes(e.port) ? -11 : -7), y: s.y }), r = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), h = `left:${a.x - c}px;top:${a.y - r / 2}px;width:${c}px;height:${r}px;font-size:${Math.max(su() ? 16 : 11, 10 * o)}px`;
    return y`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${e.error ? "error" : ""}" style=${h}
      title=${l("Constant {port}: empty = default, Enter applies, Esc cancels", { port: e.port })} .value=${e.text}
      @input=${(d) => this.constEdit = { ...e, text: d.target.value, error: !1 }}
      @keydown=${(d) => {
      d.stopPropagation(), d.key === "Enter" ? this.commitConst() : d.key === "Escape" && (this.constEdit = null, this.focus());
    }}
      @blur=${() => this.constEdit && this.commitConst()}
      @pointerdown=${(d) => d.stopPropagation()} />`;
  }
  /**
   * Fit the plan into view; refits on resize until the user pans or zooms. On a small screen a big
   * plan is shown at a readable zoom from its top-left corner; ``toggle`` (fit button, F) pressed
   * again without moving the view switches to the whole plan and back.
   */
  fit(e = !1) {
    this.fitWhole = e && this.autoFit && this.fitCut ? !this.fitWhole : !1, this.autoFit = !0, this.fitNow();
  }
  fitNow() {
    var n;
    const e = this.getBoundingClientRect();
    if (e.width < 50 || e.height < 50) return;
    const t = (n = this.editor) == null ? void 0 : n.fit(e.width, e.height, this.fitWhole ? 0 : Vd(e.width, e.height));
    this.fitCut = !!t || this.fitWhole;
  }
  openForce(e, t) {
    var r, c, h;
    const n = this.editor.model.block(e), s = n && ((r = K(this.editor.model.catalog, n)) == null ? void 0 : r.outputs[t]);
    if (!s) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${e}.${t}`)) ?? ((h = this.live) == null ? void 0 : h.value(e, t)), a = s === "BOOL" || o === null || o === void 0 ? "" : s === "TEXT" ? String(o) : s === "DATA" ? JSON.stringify(o) : nn(o, s);
    this.forceEdit = { id: e, port: t, type: s, text: a, error: !1 }, s !== "BOOL" && this.updateComplete.then(() => {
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
      const n = Object.entries(t.hand ?? {}).filter(([, a]) => a.on).map(([a]) => a);
      if (!n.length) return "";
      const { w: s } = $e(K(e.model.catalog, t), t.params), o = l("MANUAL");
      return L`<g class="hand-badge" pointer-events="none" transform="translate(${t.x + s - 46} ${t.y - 16})">
        <title>${l("Manual mode: {ports}", { ports: n.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const e = this.forceEdit, t = jo(e.text, e.type);
    t === null ? this.forceEdit = { ...e, error: !0 } : this.sendForce(t);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const e = this.editor, t = e.quickAdd, n = t && e.model.block(t.id), s = n && K(e.model.catalog, n), o = s && pe(n, s).find((f) => f.dir === "out" && f.name === t.port), a = s == null ? void 0 : s.outputs[t.port];
    if (!t || !o || !a)
      return this.qaKey = "", "";
    const r = `${t.id}.${t.port}`;
    this.qaKey !== r && (this.qaKey = r, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var f;
      return (f = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : f.focus();
    }));
    const c = Rh([...e.model.catalog.values()], a, this.qaText), h = Math.min(this.qaIndex, c.length - 1), u = (f) => {
      var b;
      f && (e.addAfter(f.type), e.quickAdd ? (b = this.renderRoot.querySelector(".quick-add input")) == null || b.focus() : this.focus());
    }, d = () => {
      e.closeQuickAdd(), this.focus();
    }, p = e.viewport.toScreen(o), m = Math.max(4, Math.min(p.x + 12, this.clientWidth - 256)), v = Math.max(4, Math.min(p.y + 10, this.clientHeight - 270));
    return y`<div class="quick-add" style="left:${m}px;top:${v}px" @pointerdown=${(f) => f.stopPropagation()}>
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        placeholder=${l("Next block…")} .value=${this.qaText}
        @input=${(f) => {
      this.qaText = f.target.value, this.qaIndex = 0;
    }}
        @blur=${() => e.quickAdd && d()}
        @keydown=${(f) => {
      if (f.stopPropagation(), f.key === "Escape") d();
      else if (f.key === "Enter") u(c[h]);
      else if (f.key === "ArrowDown") this.qaIndex = Math.min(h + 1, c.length - 1);
      else if (f.key === "ArrowUp") this.qaIndex = Math.max(h - 1, 0);
      else return;
      f.preventDefault();
    }} />
      ${c.length ? c.map((f, b) => y`<div class="qa-item ${b === h ? "sel" : ""}" @pointerdown=${(g) => g.preventDefault()}
              @click=${() => u(f)} @pointerenter=${() => this.qaIndex = b}>
              <b style="background:${f.color}">${dr(f)}</b><span>${f.title}</span><small>${f.type}</small></div>`) : y`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: a, text: this.qaText.trim() }) : l("No block takes {type}", { type: a })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var p, m, v;
    const e = this.forceEdit, t = this.editor, n = e && (t == null ? void 0 : t.model.block(e.id)), s = n && pe(n, K(t.model.catalog, n)).find((f) => f.dir === "out" && f.name === e.port);
    if (!e || !s) return "";
    const o = t.viewport.toScreen(s), a = (p = this.live) == null ? void 0 : p.forced(e.id, e.port), r = (m = n.hand) == null ? void 0 : m[e.port], c = this.sim && e.port === "OUT" && oi(n.type), h = l(c ? "Set" : "Force"), u = `${e.id}.${e.port} = ${nn((v = this.live) == null ? void 0 : v.value(e.id, e.port), e.type)}`, d = () => {
      const f = jo(e.text, e.type);
      f === null ? this.forceEdit = { ...e, error: !0 } : this.sendHand({ on: !0, value: f });
    };
    return y`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(f) => f.stopPropagation()}
      @keydown=${(f) => {
      f.stopPropagation(), f.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${u}</span>
      ${e.type === "BOOL" ? y`<button class="f" title=${l(c ? "Set the input to 1 (true)" : "Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${l(c ? "Set the input to 0 (false)" : "Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : y`<input class=${e.error ? "error" : ""} .value=${e.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(f) => this.forceEdit = { ...e, text: f.target.value, error: !1 }}
              @keydown=${(f) => f.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${l(c ? "Set the input to this value" : "Force this value")} @click=${() => this.applyForceText()}>${h}</button>`}
      ${a ? y`<button title=${l("Remove force")} @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}
      ${e.type === "TEXT" || e.type === "DATA" || this.sim ? "" : y`<span class="sep"></span>`}
      ${e.type === "TEXT" || e.type === "DATA" || this.sim ? "" : e.type === "BOOL" ? y`<button class="h" title=${l("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${l("Manual 1")}</button>
            <button class="h" title=${l("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${l("Manual 0")}</button>` : y`<button class="h" title=${l("Manual mode with the entered value (saved)")} @click=${d}>${l("Manual")}</button>`}
      ${r != null && r.on && !this.sim ? y`<button title=${l("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${l("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(e) {
    const t = this.editor, n = new Map(t.blocks.map((o) => [o.id, o])), s = new Map(t.wires.map((o) => [`${o.to[0]}.${o.to[1]}`, o.from]));
    return L`${t.shownBlocks.map((o) => {
      const a = K(t.model.catalog, o);
      if (!a) return "";
      const { w: r, h: c } = $e(a, o.params), h = e.blockStatus(o.id), d = Object.keys(a.outputs).some((f) => e.forced(o.id, f)) ? "forced" : h === "invalid" || h === "error" ? h : "", p = e.errors.get(o.id), m = p ? _r(Ee(p), 60) : "", v = d === "forced" ? l("Output forced") : d === "invalid" ? l("Invalid: input or output without a valid value") : d === "error" ? p ? Ee(p) : l("Error in block") : "";
      return L`<g class="live">
        ${d ? L`<rect class="bstat ${d}" x=${o.x - 3} y=${o.y - 3} width=${r + 6} height=${c + 6} rx="10"><title>${v}</title></rect>` : ""}
        ${p ? L`<g class="block-err" transform="translate(${o.x} ${o.y - 34})"><title>${Ee(p)}</title>
            <rect width=${m.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${m}</text></g>` : ""}
        ${pe(o, a).filter((f) => f.dir === "out").map((f) => {
        const b = a.outputs[f.name], g = e.value(o.id, f.name), w = e.forced(o.id, f.name), k = e.hand(o.id, f.name), $ = `${w ? "F " : k ? "H " : ""}${nn(g, b)}`, x = $.length * 5.8 + 8, B = `${b} ${b === "BOOL" ? qn(g) : ""} ${g == null ? "invalid" : ""} ${w ? "forced" : k ? "hand" : ""}`;
        return L`<g class="live-val ${B}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${x} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${$}</text></g>`;
      })}
        ${o.type === "SEL" || o.type === "SEL_DATA" ? this.renderSelLive(o, a, e, s) : ""}
        ${wt(o.type) ? this.renderColorLive(o, a, e, wt(o.type)) : ""}
        ${pe(o, a).filter((f) => f.dir === "in").map((f) => {
        var q;
        const b = s.get(`${o.id}.${f.name}`);
        if (!b) return "";
        const g = a.inputs[f.name] ?? "REAL";
        let w = e.value(b[0], b[1]);
        g === "BOOL" && ((q = o.neg) != null && q.includes(f.name)) && typeof w == "boolean" && (w = !w);
        const k = nn(w, g), $ = k.length * 5.8 + 8, x = n.get(b[0]), B = x && pe(x, K(t.model.catalog, x)).find((de) => de.dir === "out" && de.name === b[1]);
        if (B && Math.abs(B.y - f.y) < 1 && f.x - B.x < $ + 70) return "";
        const z = `in ${g} ${g === "BOOL" ? qn(w) : ""} ${w == null ? "invalid" : ""}`;
        return L`<g class="live-val ${z}" pointer-events="none">
            <rect x=${f.x - 6 - $} y=${f.y - 17} width=${$} height="13" rx="4"></rect>
            <text x=${f.x - 2 - $} y=${f.y - 7.5}>${k}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(e) {
    const t = this.editor, n = Date.now();
    return L`${t.shownBlocks.map((s) => {
      const o = e.timer(s.id, n), a = K(t.model.catalog, s);
      if (!o || !a) return "";
      const { w: r, h: c } = $e(a, s.params), h = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, u = ts(o.left), d = u.length * 5.8 + 20;
      return L`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: ts(o.left), pt: ts(o.pt) })}</title>
        <rect class="track" x=${s.x + 3} y=${s.y + c - 4} width=${r - 6} height="2.5" rx="1.25"></rect>
        <rect class="bar" x=${s.x + 3} y=${s.y + c - 4} width=${(r - 6) * h} height="2.5" rx="1.25"></rect>
        <g transform="translate(${s.x + r - d} ${s.y - 17})">
          <rect width=${d} height="13" rx="4"></rect>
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
    const o = Mh((r) => n.value(e.id, r), s), a = bs(o, s);
    return L`<g class="color-live" pointer-events="none">
      ${Mr($r(t), a, "", !a, e.x, e.y, Si(o, s))}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(e, t, n, s) {
    const o = pe(e, t).filter((v) => v.dir === "in" && /^IN\d+$/.test(v.name));
    if (!o.length) return "";
    const a = s.get(`${e.id}.K`), r = a ? n.value(a[0], a[1]) : e.params.K ?? t.input_defaults.K ?? 0, c = Fh(r, o.length), h = o[c], u = mi(t), d = e.x + u.x - vt * u.scale / 2, p = e.y + u.y - rn * u.scale / 2, m = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
    return L`<g class="sel-live" pointer-events="none">
      <text x=${h.x + 8} y=${h.y + 3.5}>${h.name}</text>
      <circle cx=${h.x} cy=${h.y} r="4"></circle>
      <g transform="translate(${d} ${p}) scale(${u.scale})">
        <path class="stub" d="M1 4H7" stroke-width=${1 / u.scale}></path>
        <path class="lever" style="d: path('M1 ${m}H7L16 8H23')" stroke-width=${1.8 / Math.sqrt(u.scale)}></path>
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
      var a, r, c;
      return !!((c = (r = t.catalog.get(((a = t.block(s)) == null ? void 0 : a.type) ?? "")) == null ? void 0 : r.stale) != null && c.includes(o));
    };
    return n(e.from[0], e.from[1]) || n(e.to[0], e.to[1]);
  }
  renderWires(e) {
    const t = this.editor, n = this.live, s = nr(e.lines), o = e.lines.map((h, u) => ({ l: h, d: kc(h.pts, s[u]), gap: $c(h.pts, s[u]) })).filter((h) => h.d), a = new Set(e.junctions.map((h) => `${h.x},${h.y}`)), r = (h) => t.selection.has(h.from[0]) || t.selection.has(h.to[0]), c = e.lines.map((h, u) => ({ l: h, i: u, flow: r(h.wire) }));
    return c.sort((h, u) => Number(h.flow) - Number(u.flow)), L`${zs(
      c,
      ({ l: h }) => h.key,
      ({ l: h, i: u, flow: d }) => {
        const p = ko(h.pts, void 0, s[u], void 0, a), m = t.wireSelection.has(h.key), v = !!h.wire.delay, f = n && h.type === "BOOL" ? qn(n.value(h.wire.from[0], h.wire.from[1])) : "", b = this.staleWire(h.wire) ? "stale" : "";
        return L`<g class="wire-g ${h.type ?? ""} ${m ? "selected" : ""} ${d ? "flow" : ""} ${v ? "delay" : ""} ${f} ${b}" data-wire=${h.key}
          @mouseenter=${() => this.hoverBridge(h.key, !0)} @mouseleave=${() => this.hoverBridge(h.key, !1)}>
          <title>${h.key.replace(">", " → ")}${v ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${p}></path><path class="wire" d=${p}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${o.map((h) => h.gap).join("")}></path>${o.map(({ l: h, d: u }) => {
      const d = n && h.type === "BOOL" ? qn(n.value(h.wire.from[0], h.wire.from[1])) : "", p = t.wireSelection.has(h.key);
      return L`<g class="wire-g ${h.type ?? ""} ${p ? "selected" : ""} ${r(h.wire) ? "flow" : ""} ${h.wire.delay ? "delay" : ""} ${d}" data-bridge=${h.key}><path class="wire bridge" d=${u}></path></g>`;
    })}</g>
    ${e.junctions.map(
      (h) => L`<g class="junction ${h.type ?? ""}" data-junction=${h.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: h.net })}</title>
        <circle class="hit" cx=${h.x} cy=${h.y} r="7"></circle><circle class="dot" cx=${h.x} cy=${h.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(e, t) {
    const n = e.b.x >= e.a.x ? Ja(e.a, e.b) : [e.a, e.b];
    return L`
      <g class="targets">
        ${e.targets.map(
      (s) => L`<circle class="target ${s.ok ? "ok" : "bad"}" cx=${s.x} cy=${s.y} r=${7 / Math.min(t, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${e.type ?? ""} ${e.ok ? "ok" : ""}" d=${ko(n)}></path>`;
  }
  render() {
    var m, v;
    const e = this.editor;
    if (!e) return y``;
    const t = this.pinchFrom ?? e.viewport, n = e.dragOffset, s = e.marquee, o = Y * 2 * t.scale, a = e.selection.list().join(","), r = e.wireSelection.list().join(","), c = e.layout(), h = e.wirePreview, u = new Set(e.wires.map((f) => `${f.to[0]}.${f.to[1]}`)), d = La(e.refs, e.model.plan), p = (f) => e.view.stand.has(f.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(We(K(e.model.catalog, f), f.params)).filter((b) => !u.has(`${f.id}.${b}`) && !this.fed.has(`${f.id}.${b}`)));
    return y`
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
            ${Gt([e.model, e.model.version, a, e.sheet, (m = e.frameResize) == null ? void 0 : m.w, (v = e.frameResize) == null ? void 0 : v.h], () => {
      const f = e.frameResize;
      return zs(
        e.shownBlocks.filter((b) => b.type === ie),
        (b) => b.id,
        (b) => Er(b, e.selection.has(b.id), f && f.id === b.id ? f : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${Gt([c, r, a, this.live, this.liveVersion], () => this.renderWires(c))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks">
            ${Gt(
      [e.model, e.model.version, a, e.sheet, e.serverRefs],
      () => zs(
        e.shownBlocks.filter((f) => f.type !== ie),
        (f) => f.id,
        (f) => Io(f, e.entryOf(f), e.selection.has(f.id), p(f), d.get(f.id))
      )
    )}
          </g>
          ${Gt([this.live, this.liveVersion, e.model, e.model.version, e.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${Gt([this.live, this.liveVersion, this.timerTick, e.model, e.model.version, e.sheet], () => {
      var f;
      return (f = this.live) != null && f.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${Gt([e.model, e.model.version, e.sheet], () => this.renderHandBadges())}
          ${n ? L`<g class="drag" transform="translate(${n.dx} ${n.dy})" opacity="0.6">
                ${e.shownBlocks.filter((f) => n.ids.has(f.id)).map((f) => Io(f, e.entryOf(f), !0, p(f)))}
              </g>` : ""}
          ${h ? this.renderPreview(h, t.scale) : ""}
          ${e.armed ? L`<circle class="armed" cx=${e.armed.x} cy=${e.armed.y} r=${11 / Math.min(t.scale, 1.5)}></circle>` : ""}
          ${s ? L`<rect class="marquee" x=${s.x} y=${s.y} width=${s.w} height=${s.h}
                   stroke-width=${1 / t.scale}></rect>` : ""}
        </g>
      </svg>
      ${e.blocks.length ? "" : y`<div class="empty"><div><b>${l("Empty plan")}</b>${l("Drag blocks here from the library")}</div></div>`}
      ${e.hint ? y`<div class="hint">${e.hint}</div>` : e.armed && !this.live ? y`<div class="info">${e.armed.dir === "out" ? l("Tap an input to connect · tap the output again: next block") : l("Tap an output to connect")}</div>` : this.marqueeNext ? y`<div class="info">${l("Drag over the blocks to select them")}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : this.renderQuickAdd()}
      ${this.renderMenu()}
      ${this.tip ? y`<div class="tip" style="left:${this.tip.x}px;top:${this.tip.y}px">${this.tip.text}</div>` : ""}
      <div class="zoom">
        <button title=${l("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${J("minus", 16)}</button>
        <span class="pct">${Math.round(e.viewport.scale * 100)} %</span>
        <button title=${l("Zoom in")} @click=${() => this.zoomStep(1.25)}>${J("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${l("Fit (F) – again: whole plan or readable")} @click=${() => this.fit(!0)}>${J("fit", 16)}</button>
      </div>`;
  }
  zoomStep(e) {
    var n;
    this.autoFit = !1;
    const t = this.getBoundingClientRect();
    (n = this.editor) == null || n.zoomBy(e, { x: t.width / 2, y: t.height / 2 });
  }
};
zi.styles = Pe`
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
let ue = zi;
xe([
  R({ attribute: !1 })
], ue.prototype, "editor");
xe([
  R({ attribute: !1 })
], ue.prototype, "live");
xe([
  R({ type: Number })
], ue.prototype, "liveVersion");
xe([
  R({ type: Boolean })
], ue.prototype, "readonly");
xe([
  R({ type: Boolean })
], ue.prototype, "pick");
xe([
  R({ type: Boolean })
], ue.prototype, "sim");
xe([
  R({ attribute: !1 })
], ue.prototype, "fed");
xe([
  R({ type: Boolean })
], ue.prototype, "locked");
xe([
  C()
], ue.prototype, "qaText");
xe([
  C()
], ue.prototype, "qaIndex");
xe([
  C()
], ue.prototype, "forceEdit");
xe([
  C()
], ue.prototype, "menu");
xe([
  C()
], ue.prototype, "tip");
xe([
  C()
], ue.prototype, "marqueeNext");
xe([
  C()
], ue.prototype, "constEdit");
xe([
  C()
], ue.prototype, "timerTick");
Se("yaac-canvas", ue);
var iu = Object.defineProperty, vn = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && iu(e, t, s), s;
};
const ci = {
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
function ou(i, e = "") {
  const t = e.trim().toLowerCase(), n = /* @__PURE__ */ new Map();
  for (const s of Object.keys(ci)) n.set(s, []);
  for (const s of i) {
    const o = `${s.type} ${s.symbol} ${s.title} ${s.desc} ${l(ci[s.category] ?? "")}`;
    t && !o.toLowerCase().includes(t) || (n.has(s.category) || n.set(s.category, []), n.get(s.category).push(s));
  }
  return [...n].filter(([, s]) => s.length);
}
const au = ["math_adv", "templates"];
function ru(i, e) {
  const t = e.trim().toLowerCase(), n = i.filter((o) => !t || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(t)), s = (o, a) => o.name.localeCompare(a.name);
  return { templates: n.filter((o) => o.builtin).sort(s), own: n.filter((o) => !o.builtin) };
}
function Vs(i, e, t) {
  return !t.trim() && e.has(i);
}
const Ri = class Ri extends Ce {
  constructor() {
    super(...arguments), this.collapsed = new Set(au), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0", this.drawer = !1;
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
    return y`<div class="item snip" draggable=${this.drawer ? "false" : "true"}
        title=${`${e.name}
${e.desc ?? ""}
${l("{n} blocks – drag or click to insert", { n: e.blocks.length })}`}
        @click=${() => this.emit("yaac-snippet-insert", { id: e.id })}
        @dragstart=${(t) => {
      t.dataTransfer.setData(li, JSON.stringify(e)), t.dataTransfer.effectAllowed = "copy";
    }}>
        <span class="sym snipsym ${e.builtin ? "tpl" : ""}">${e.blocks.length}</span>
        <span class="text"><span class="name">${e.name}</span><span class="type">${e.desc || "Snippet"}</span></span>
        ${e.builtin ? "" : y`<span class="del" title=${l("Delete snippet")} @click=${(t) => {
      t.stopPropagation(), this.emit("yaac-snippet-delete", { id: e.id });
    }}>×</span>`}
      </div>`;
  }
  render() {
    if (this.closed && !this.drawer)
      return y`<button class="fold-btn" title=${l("Show blocks")} @click=${() => this.toggleOpen()}>»</button>
        <span class="vlabel" @click=${() => this.toggleOpen()}>${l("Blocks")}</span>`;
    const e = ou(this.catalog, this.filter), { templates: t, own: n } = ru(this.snippets, this.filter), s = Vs("templates", this.collapsed, this.filter);
    return y`
      <div class="top"><label class="search">
        ${J("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${l("Search blocks")} .value=${this.filter}
               @input=${(o) => this.filter = o.target.value} />
      </label>${this.drawer ? y`<button class="fold-btn" title=${l("Close")} @click=${() => this.emit("yaac-drawer-close", null)}>✕</button>` : y`<button class="fold-btn" title=${l("Collapse blocks")} @click=${() => this.toggleOpen()}>«</button>`}</div>
      <div class="list">
        ${t.length ? y`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${s ? "shut" : ""}">▾</span>${l("Templates")}<span>${t.length}</span>
            </h4>
            ${(s ? [] : t).map((o) => this.snippetItem(o))}` : ""}
        ${n.length ? y`<h4>Snippets<span>${n.length}</span></h4>
            ${n.map((o) => this.snippetItem(o))}` : ""}
        ${e.length || n.length || t.length ? "" : y`<div class="none">${l("Nothing found")}</div>`}
        ${e.map(
      ([o, a]) => y`
            <h4 class="fold" @click=${() => this.toggle(o)}>
              <span class="caret ${Vs(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(ci[o] ?? o)}<span>${a.length}</span>
            </h4>
            ${(Vs(o, this.collapsed, this.filter) ? [] : a).map(
        (r) => y`
                <div class="item" draggable=${this.drawer ? "false" : "true"} title=${`${r.title} (${r.type})
${r.desc}${Oe(r.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @click=${() => this.drawer && this.emit("yaac-block-insert", { type: r.type })}
                     @dblclick=${() => Oe(r.type) && this.emit("yaac-type-open", { id: r.type.slice(Et.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(ri, r.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${gs(r.type) ? Sc(r.type) : dr(r)}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
Ri.styles = Pe`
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
let it = Ri;
vn([
  C()
], it.prototype, "collapsed");
vn([
  R({ attribute: !1 })
], it.prototype, "catalog");
vn([
  R({ attribute: !1 })
], it.prototype, "snippets");
vn([
  C()
], it.prototype, "filter");
vn([
  R({ type: Boolean, reflect: !0 })
], it.prototype, "closed");
vn([
  R({ type: Boolean, reflect: !0 })
], it.prototype, "drawer");
Se("yaac-library", it);
const lu = ["number", "input_number"], cu = [...lu, "climate", "light"], hu = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], du = /* @__PURE__ */ new Set([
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
]), uu = [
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
], pu = ["sensor", "number", "input_number", "counter"], fu = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function mu(i) {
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
function Lr(i, e, t = "") {
  if (i.startsWith("weather.")) return !0;
  const n = (e == null ? void 0 : e.attributes) ?? {};
  return (t ? [t] : fu).some((s) => mu(n[s]));
}
function yu(i, e) {
  const t = String(e.entity_id ?? ""), n = i[t];
  if (!t) return null;
  if (n && !Lr(t, n, String(e.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: t });
  const s = e.hours_back, o = s === void 0 || s === "" ? 24 : Number(s), a = String(e.field || "temperature");
  return !t.startsWith("weather.") || !n || !(o > 0) || e.history_entity || a in (n.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: t, field: a });
}
function gu(i, e = "entity_id") {
  var o, a;
  if (!(e in i.params)) return null;
  if (((o = i.meta[e]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const t = (a = i.meta[e]) == null ? void 0 : a.domains;
  if (t != null && t.length) return { dir: "in", type: "REAL", domains: t };
  if (e !== "entity_id") return { dir: "in", type: "REAL" };
  const n = Object.values(i.outputs), s = Object.values(i.inputs);
  return !s.length && n.length ? { dir: "in", type: n[0] } : s.length ? { dir: "out", type: s[0] } : null;
}
function vu(i, e, t) {
  const n = i.split(".")[0];
  if (t.forecast) return Lr(i, e);
  if (t.domains) return t.domains.includes(n);
  if (t.dir === "out" && t.type === "DATA") return !0;
  if (t.dir === "out") return (t.type === "BOOL" ? hu : cu).includes(n);
  const s = e.state, o = s === "unavailable" || s === "unknown";
  return t.type === "BOOL" ? uu.includes(n) || du.has(s) : pu.includes(n) && o || s.trim() !== "" && Number.isFinite(Number(s));
}
function bu(i, e, t = "", n = !1, s = 100) {
  var r, c;
  const o = t.toLowerCase().split(/\s+/).filter(Boolean), a = [];
  for (const h of Object.keys(i).sort()) {
    const u = i[h];
    if (e && !n && !vu(h, u, e)) continue;
    const d = String(((r = u.attributes) == null ? void 0 : r.friendly_name) ?? ""), p = `${h} ${d}`.toLowerCase();
    if (o.every((m) => p.includes(m)) && (a.push({ id: h, name: d, state: u.state, unit: String(((c = u.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), a.length >= s))
      break;
  }
  return a;
}
function wu(i, e) {
  var t;
  return Object.keys(((t = i[e]) == null ? void 0 : t.attributes) ?? {}).filter((n) => n !== "friendly_name").sort();
}
const Ft = Pe`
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
  .card { display: flex; flex-direction: column; width: min(520px, calc(100% - 32px)); max-height: calc(100% - 48px - 2 * var(--yaac-sab, 0px));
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
    /* the sheet reaches under the system navigation bar: keep the buttons above it (like the sheet tabs),
       not while the keyboard covers that part anyway */
    footer { flex-wrap: wrap; padding: 10px calc(16px + var(--yaac-sar, 0px)) calc(12px + max(0px, var(--yaac-sab, 0px) - var(--yaac-kb, 0px)))
      calc(16px + var(--yaac-sal, 0px)); }    footer button { height: 40px; }
  }
  @media (pointer: coarse) {
    input[type="text"], input:not([type]), input[type="number"], input[type="search"], select, textarea { font-size: 16px; }
    input[type="text"], select { height: 40px; }
    button { min-height: 36px; }
  }
`, qo = "yaac-dialog-ghost";
var xu = Object.defineProperty, Ci = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && xu(e, t, s), s;
};
class Ze extends Ce {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(qo) === "1", this.drag = null, this.onHostDown = (e) => {
      e.composedPath()[0] === this && this.requestClose();
    }, this.onHeaderDown = (e) => {
      var o;
      if (e.target.closest("button") || e.button !== 0 || (o = window.matchMedia) != null && o.call(window, "(max-width: 600px)").matches) return;
      const t = e.currentTarget;
      t.setPointerCapture(e.pointerId), this.drag = { x: e.clientX, y: e.clientY, dx: this.dx, dy: this.dy };
      const n = (a) => {
        this.drag && (this.dx = this.drag.dx + a.clientX - this.drag.x, this.dy = this.drag.dy + a.clientY - this.drag.y);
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
    return y`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${l("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(qo, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
Ci([
  C()
], Ze.prototype, "dx");
Ci([
  C()
], Ze.prototype, "dy");
Ci([
  C()
], Ze.prototype, "ghost");
var ku = Object.defineProperty, bn = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && ku(e, t, s), s;
};
const Li = class Li extends Ce {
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
    return bu(this.states, this.entityRole, e, this.all, 100);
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
    return y`
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "" : "missing"} .value=${this.value} placeholder=${l("e.g. sensor.temperature")}
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${t ? "" : y`<div class="warn">${l("Entity does not exist in Home Assistant")}</div>`}
      ${this.open ? y`<div class="list" @pointerdown=${(n) => n.preventDefault()}>
            ${e.length ? e.map(
      (n, s) => y`<div class="opt ${s === this.active ? "active" : ""}" @click=${() => this.choose(n.id)}>
                    <span class="id">${n.id}</span><span class="state">${n.state}${n.unit ? ` ${n.unit}` : ""}</span>
                    <span class="name">${n.name}</span></div>`
    ) : y`<div class="empty">${l("No matching entity")}</div>`}
            ${this.entityRole ? y`<div class="foot"><span>${e.length >= 100 ? l("First 100 matches") : l("{n} matches", { n: e.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(n) => this.all = n.target.checked} />
                    ${l("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
Li.styles = Pe`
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
let ot = Li;
bn([
  R()
], ot.prototype, "value");
bn([
  R({ attribute: !1 })
], ot.prototype, "states");
bn([
  R({ attribute: !1 })
], ot.prototype, "entityRole");
bn([
  C()
], ot.prototype, "open");
bn([
  C()
], ot.prototype, "all");
bn([
  C()
], ot.prototype, "active");
Se("yaac-entity-picker", ot);
function $u(i, e, t) {
  const n = [...new Set(i.map((r) => r.trim()).filter(Boolean))], s = e.trim().toLocaleLowerCase();
  if (!t || !s) return n;
  const o = [], a = [];
  for (const r of n) {
    const c = r.toLocaleLowerCase();
    c.startsWith(s) ? o.push(r) : c.includes(s) && a.push(r);
  }
  return [...o, ...a];
}
var Su = Object.defineProperty, wn = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && Su(e, t, s), s;
};
const Di = class Di extends Ce {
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
    return $u(this.options, this.value, this.typed);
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
    return n < 0 ? e : y`${e.slice(0, n)}<b>${e.slice(n, n + t.length)}</b>${e.slice(n + t.length)}`;
  }
  render() {
    const e = this.open ? this.shown : [];
    return y`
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
      ${this.open ? y`<div class="list" role="listbox" @pointerdown=${(t) => t.preventDefault()}>
            ${e.length ? e.map(
      (t, n) => y`<div class="opt ${n === this.active ? "active" : ""} ${t === this.value.trim() ? "cur" : ""}" role="option"
                    @click=${() => this.choose(t)}>${this.label(t)}</div>`
    ) : y`<div class="empty">${this.options.length ? l("No match – the text is used as typed") : l("No suggestions")}</div>`}
          </div>` : ""}`;
  }
};
Di.styles = Pe`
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
let at = Di;
wn([
  R()
], at.prototype, "value");
wn([
  R({ attribute: !1 })
], at.prototype, "options");
wn([
  R()
], at.prototype, "placeholder");
wn([
  R()
], at.prototype, "inputClass");
wn([
  C()
], at.prototype, "open");
wn([
  C()
], at.prototype, "active");
Se("yaac-combo", at);
function ns(i, e) {
  if (i.x0 === i.x1) return null;
  let t = i.y0 + (e - i.x0) * (i.y1 - i.y0) / (i.x1 - i.x0);
  return i.clamp && (t = Math.min(Math.max(t, Math.min(i.y0, i.y1)), Math.max(i.y0, i.y1))), t;
}
function Mu(i, e) {
  let t = Math.min(i.x0, i.x1), n = Math.max(i.x0, i.x1);
  e !== void 0 && Number.isFinite(e) && (t = Math.min(t, e), n = Math.max(n, e));
  const s = n - t || Math.abs(t) || 1, o = t - s * 0.25, a = n + s * 0.25, r = [o, a, i.x0, i.x1].map((d) => ns(i, d)).filter((d) => d !== null);
  let c = Math.min(...r, i.y0, i.y1), h = Math.max(...r, i.y0, i.y1);
  const u = h - c || Math.abs(c) || 1;
  return c -= u * 0.1, h += u * 0.1, { xmin: o, xmax: a, ymin: c, ymax: h };
}
function Ko(i, e, t = 5) {
  const n = (e - i) / t;
  if (!(n > 0) || !Number.isFinite(n)) return [i];
  const s = 10 ** Math.floor(Math.log10(n)), o = [1, 2, 2.5, 5, 10].map((r) => r * s).find((r) => r >= n), a = [];
  for (let r = Math.ceil(i / o) * o; r <= e + o * 1e-9; r += o) a.push(Math.round(r / o) * o);
  return a;
}
var Eu = Object.defineProperty, Ti = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && Eu(e, t, s), s;
};
const qe = 460, Qe = 230, ze = 44, ut = 12, Ct = 10, Tt = 26, Ii = class Ii extends Ce {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const e = this.cfg;
    if (!e || e.x0 === e.x1) return y`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const t = Mu(e, this.live), n = (p) => ze + (p - t.xmin) / (t.xmax - t.xmin) * (qe - ze - ut), s = (p) => Ct + (1 - (p - t.ymin) / (t.ymax - t.ymin)) * (Qe - Ct - Tt), a = [t.xmin, Math.min(e.x0, e.x1), Math.max(e.x0, e.x1), t.xmax].map((p) => `${n(p)},${s(ns(e, p))}`).join(" "), r = (p) => nn(p, "REAL"), c = (p, m, v) => {
      const f = v.length * 6.2 + 10, b = Math.min(Math.max(p + 8, ze), qe - ut - f), g = Math.max(m - 22, Ct);
      return L`<g class="lbl"><rect x=${b} y=${g} width=${f} height="17" rx="5"></rect><text x=${b + 5} y=${g + 12.5}>${v}</text></g>`;
    }, h = this.hoverX, u = h === null ? null : ns(e, h), d = this.live === void 0 ? null : ns(e, this.live);
    return y`<svg viewBox="0 0 ${qe} ${Qe}"
      @pointermove=${(p) => {
      const m = p.currentTarget.getBoundingClientRect(), v = (p.clientX - m.left) / m.width * qe;
      this.hoverX = v < ze || v > qe - ut ? null : t.xmin + (v - ze) / (qe - ze - ut) * (t.xmax - t.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${Ko(t.xmin, t.xmax, 6).map((p) => L`<line class="grid" x1=${n(p)} x2=${n(p)} y1=${Ct} y2=${Qe - Tt}></line>
        <text class="tick" x=${n(p)} y=${Qe - Tt + 14} text-anchor="middle">${r(p)}</text>`)}
      ${Ko(t.ymin, t.ymax, 5).map((p) => L`<line class="grid" x1=${ze} x2=${qe - ut} y1=${s(p)} y2=${s(p)}></line>
        <text class="tick" x=${ze - 5} y=${s(p) + 3.5} text-anchor="end">${r(p)}</text>`)}
      <line class="axis" x1=${ze} x2=${qe - ut} y1=${Qe - Tt} y2=${Qe - Tt}></line>
      <line class="axis" x1=${ze} x2=${ze} y1=${Ct} y2=${Qe - Tt}></line>
      <text class="tick" x=${qe - ut} y=${Qe - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${Ct + 8}>OUT</text>
      <polyline class="curve" points=${a}></polyline>
      <circle class="pt" cx=${n(e.x0)} cy=${s(e.y0)} r="4"></circle>
      <circle class="pt" cx=${n(e.x1)} cy=${s(e.y1)} r="4"></circle>
      ${d !== null && this.live !== void 0 ? L`<circle class="live" cx=${n(this.live)} cy=${s(d)} r="5.5"><title>${l("current")}</title></circle>
            ${h === null ? c(n(this.live), s(d), `IN ${r(this.live)} → ${r(d)}`) : ""}` : ""}
      ${h !== null && u !== null ? L`<line class="cross" x1=${n(h)} x2=${n(h)} y1=${Ct} y2=${Qe - Tt}></line>
            <line class="cross" x1=${ze} x2=${qe - ut} y1=${s(u)} y2=${s(u)}></line>
            <circle class="hit" cx=${n(h)} cy=${s(u)} r="3.5"></circle>
            ${c(n(h), s(u), `${r(h)} → ${r(u)}`)}` : ""}
    </svg>`;
  }
};
Ii.styles = Pe`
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
let pn = Ii;
Ti([
  R({ attribute: !1 })
], pn.prototype, "cfg");
Ti([
  R({ attribute: !1 })
], pn.prototype, "live");
Ti([
  C()
], pn.prototype, "hoverX");
Se("yaac-scale-chart", pn);
function Au(i) {
  return i.split(/[;\n]/).map((e) => e.trim()).filter(Boolean).map((e) => {
    const [t, n = ""] = e.split("=", 2), s = t.trim().split(/\s+/), o = s.pop() ?? "";
    return { days: s.join(" "), time: o, value: n.trim() };
  });
}
function Fs(i) {
  return i.filter((e) => e.time.trim()).map((e) => ({ ...e, key: Ou(e.time) })).sort((e, t) => e.key - t.key).map((e) => `${e.days.trim() ? `${e.days.trim()} ` : ""}${e.time.trim()}=${e.value.trim() || "0"}`).join("; ");
}
function Ou(i) {
  const [e, t = "0"] = i.split(":"), n = Number(e) * 60 + Number(t);
  return Number.isFinite(n) ? n : 9999;
}
function ps(i) {
  return i === "BOOL" || i === "REAL" || i === "INT";
}
function _u(i, e, t, n) {
  var f;
  const s = i.block(e), o = s && i.catalog.get(s.type);
  if (!s || !(o != null && o.code) || !t.params) return { patch: t, remove: [], add: [] };
  const a = vi(o, t.params), r = (b, g) => g in n[b] ? n[b][g] : g, c = [], h = [];
  for (const b of i.plan.wires) {
    if (b.to[0] !== e && b.from[0] !== e) continue;
    const g = b.to[0] === e ? r("in", b.to[1]) : b.to[1], w = b.from[0] === e ? r("out", b.from[1]) : b.from[1], k = b.from[0] === e ? w === null ? void 0 : a.outputs[w] : Je(i, b.from[0], b.from[1], "out"), $ = b.to[0] === e ? g === null ? void 0 : a.inputs[g] : Je(i, b.to[0], b.to[1], "in");
    g === null || w === null || !k || !$ || !xi(k, $) ? c.push(b) : (g !== b.to[1] || w !== b.from[1]) && (c.push(b), h.push({ ...structuredClone(b), from: [b.from[0], w], to: [b.to[0], g] }));
  }
  const u = { ...t }, d = (t.neg ?? s.neg ?? []).flatMap((b) => {
    const g = r("in", b);
    return g !== null && a.inputs[g] === "BOOL" ? [g] : [];
  });
  (d.length || (f = s.neg) != null && f.length) && (u.neg = d);
  const p = (b, g) => {
    if (!b) return;
    const w = {};
    for (const [k, $] of Object.entries(b)) {
      const x = r("out", k), B = x === null ? void 0 : a.outputs[x], z = B && g(B, $);
      x !== null && z && (w[x] = z);
    }
    return w;
  }, m = p(t.expose ?? s.expose, (b, g) => ps(b) ? g : null);
  m && (u.expose = m);
  const v = p(t.hand ?? s.hand, (b, g) => ps(b) ? g : g.on ? { ...g, ha: !1 } : null);
  return v && (u.hand = v), { patch: u, remove: c, add: h };
}
var Cu = Object.defineProperty, ks = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && Cu(e, t, s), s;
};
const ji = class ji extends Ce {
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
    return this.failed ? y`<textarea spellcheck="false" .value=${this.value} @input=${(e) => this.emit(e.target.value)}
        @keydown=${(e) => {
      if (e.key !== "Tab") return;
      e.preventDefault();
      const t = e.target;
      t.setRangeText("    ", t.selectionStart, t.selectionEnd, "end"), this.emit(t.value);
    }}></textarea>` : y`<div class="host"></div>${this.loaded ? "" : y`<div class="loading">${l("Loading editor…")}</div>`}`;
  }
};
ji.styles = Pe`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let Ut = ji;
ks([
  R()
], Ut.prototype, "value");
ks([
  R({ attribute: !1 })
], Ut.prototype, "errors");
ks([
  C()
], Ut.prototype, "loaded");
ks([
  C()
], Ut.prototype, "failed");
Se("yaac-code-editor", Ut);
var Tu = Object.defineProperty, ce = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && Tu(e, t, s), s;
};
const Zt = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, qs = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, Ks = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, Hi = class Hi extends Ze {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.liveInputs = {}, this.typeActions = !1, this.codePolicy = null, this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.hexDraft = null, this.fields = [], this.onKey = (e) => {
      e.stopPropagation(), e.key === "Escape" ? this.close() : e.key === "Enter" && (e.ctrlKey || e.metaKey || !this.multiline(e.composedPath()[0])) && (e.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = Bo(this.entry, this.block.params);
    const e = this.block.params, t = {};
    for (const o of this.fields) {
      const a = Object.prototype.hasOwnProperty.call(e, o.key), r = a ? e[o.key] : o.default;
      o.kind === "bool" ? t[o.key] = !!r : o.kind === "json" ? t[o.key] = a ? Mo(r) : "" : o.kind === "optional" ? t[o.key] = r == null ? "" : o.type === "BOOL" ? String(!!r) : mt(r) : o.kind === "number" ? t[o.key] = a ? mt(r) : "" : t[o.key] = String(r ?? "");
    }
    this.raw = t;
    const n = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(e, o.key));
    this.fields.some((o) => o.kind === "json") && Oc().then(() => {
      const o = { ...this.raw };
      for (const a of n) o[a.key] === JSON.stringify(e[a.key]) && (o[a.key] = Mo(e[a.key]));
      this.raw = o;
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1;
    const s = this.entry.code;
    if (s) {
      this.code = String(e.code ?? this.entry.params.code ?? ""), this.portsBefore = Nc("ports" in e ? e : this.entry.params, s.reserved), this.ports = this.portsBefore;
      const o = rr(s, e.limits);
      this.limits = Object.fromEntries(Object.entries(o).map(([a, r]) => [a, String(r)]));
      for (const a of this.portsBefore.in) a.name in e && (t[a.name] = this.rawConst(a, e[a.name]));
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
    const e = vi(this.entry, { ports: Mn(this.ports) });
    return Bo(e, {}).filter((t) => t.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((e) => e.from !== void 0 && this.wired.has(e.from)).map((e) => e.name)) : this.wired;
  }
  rawConst(e, t) {
    return e.type === "BOOL" ? !!t : t == null ? "" : e.type === "DATA" ? JSON.stringify(t) : e.type === "TEXT" ? String(t) : mt(t);
  }
  parsed() {
    return this.currentFields().map((e) => ({ f: e, r: zo(e, this.rawOf(e)) }));
  }
  apply(e = !1) {
    var u, d;
    const t = this.parsed();
    if (t.some(({ r: p }) => !p.ok) || this.idProblem() || this.codeProblems()) return;
    const n = this.entry.code, s = n ? this.limitValues() : {};
    if (n && !e && Uc(n, this.block.params.limits, s)) {
      this.confirmLimits = !0;
      return;
    }
    const o = Rt in this.block.params ? { [Rt]: this.block.params[Rt] } : {};
    n && (o.code = this.code, o.ports = Mn(this.ports), o.limits = Qt(n, s));
    const a = this.wiredNow();
    for (const { f: p, r: m } of t)
      p.input && a.has(p.key) ? p.key in this.block.params && (o[p.key] = this.block.params[p.key]) : m.ok && m.value !== void 0 && (o[p.key] = m.value);
    const r = {};
    for (const [p, m] of Object.entries(this.expose)) {
      const v = {};
      (u = m.name) != null && u.trim() && (v.name = m.name.trim()), (d = m.unit) != null && d.trim() && (v.unit = m.unit.trim()), r[p] = v;
    }
    const c = {};
    for (const [p, m] of Object.entries(this.hand)) (m.on || m.ha) && (c[p] = { on: m.on, value: m.value, ha: !!m.ha });
    const h = { id: this.blockId.trim(), params: o, comment: this.comment.trim(), expose: r, hand: c };
    this.entry.retain && (h.retain = this.retain), n && (h.portMap = Ic(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: h }));
  }
  idProblem() {
    const e = this.blockId.trim();
    return e === this.block.id || !this.idError ? null : this.idError(e);
  }
  renderId() {
    if (!this.idError) return y`${this.block.id}`;
    const e = this.idProblem();
    return y`<input type="text" class="id ${e ? "bad" : ""}" .value=${this.blockId} size=${Math.max(4, this.blockId.length)}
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
    const n = this.rawOf(e), s = e.input && this.wiredNow().has(e.key), o = (h) => this.set(e.key, h.target.value), a = (h) => this.set(e.key, h.detail.value);
    if (e.kind === "entity")
      return y`<yaac-entity-picker .value=${String(n)} .states=${this.states} .entityRole=${gu(this.entry, e.key)}
        @change=${(h) => this.set(e.key, h.detail.value)}></yaac-entity-picker>`;
    if (e.kind === "bool")
      return y`<label class="check"><input type="checkbox" .checked=${!!n} ?disabled=${s}
        @change=${(h) => this.set(e.key, h.target.checked)} />${l(n ? "1 (on)" : "0 (off)")}</label>`;
    if (e.kind === "choice")
      return y`<select .value=${String(n)} @change=${o}>
        ${e.meta.options.map((h) => y`<option value=${h} ?selected=${h === String(n)}>${h}</option>`)}</select>`;
    if (e.kind === "optional" && e.type === "BOOL")
      return y`<select .value=${String(n)} @change=${o}>
        <option value="" ?selected=${n === ""}>${l("empty: hold last value")}</option>
        <option value="false" ?selected=${n === "false"}>${l("0 (off)")}</option>
        <option value="true" ?selected=${n === "true"}>${l("1 (on)")}</option></select>`;
    if (this.entry.category === "ref" && e.key === "name")
      return y`<yaac-combo placeholder=${l("e.g. setpoint_living")} .value=${String(n)} .options=${this.refNames} @change=${a}></yaac-combo>`;
    if (e.kind === "text" && ((c = e.meta.suggest) != null && c.length))
      return y`<yaac-combo .value=${String(n)} .options=${e.meta.suggest} @change=${a}></yaac-combo>`;
    if (e.kind === "text" && e.key === "PROGRAM") {
      const h = Au(String(n)), u = (p, m, v) => this.set(e.key, Fs(h.map((f, b) => b === p ? { ...f, [m]: v } : f))), d = (p, m, v, f) => y`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${f}" placeholder=${v} .value=${h[p][m]} @change=${(b) => u(p, m, b.target.value)} />`;
      return y`<div class="program">
        ${h.map(
        (p, m) => y`<div class="prow">
            ${d(m, "days", l("daily"), "7em")} ${d(m, "time", "06:00", "4.5em")} = ${d(m, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(e.key, Fs(h.filter((v, f) => f !== m)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(e.key, Fs([...h, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${t ? y`<input type="text" class="bad" .value=${String(n)} @input=${o} />` : D}
      </div>`;
    }
    if (e.kind === "text" && e.key === "attribute") {
      const h = String(this.raw.entity_id ?? "");
      return y`<yaac-combo .value=${String(n)} placeholder=${l("empty = state")} .options=${wu(this.states, h)} @change=${a}></yaac-combo>`;
    }
    const r = e.kind === "optional" ? l("empty: hold last value") : e.kind === "number" || e.kind === "json" ? l("Default {value}", { value: mt(e.default) }) : "";
    return e.kind === "json" ? y`<textarea rows=${Math.min(10, Math.max(2, String(n).split(`
`).length + 1))} spellcheck="false" class=${t ? "bad" : ""} .value=${String(n)} placeholder=${s ? l("wired") : r}
        ?disabled=${s} @input=${o}></textarea>` : y`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} inputmode=${e.kind === "text" ? "text" : "decimal"}
      .value=${String(n)} placeholder=${s ? l("wired") : r} ?disabled=${s} @input=${o} />`;
  }
  renderField(e, t) {
    const n = e.meta.unit ? y` <span class="unit">[${e.meta.unit}]</span>` : D;
    return y`<div class="row">
      <label title=${e.key}>${Ae(this.entry, e.key)}${n}</label>
      <div>
        ${this.renderInput(e, t)}
        ${t ? y`<div class="err">${t}</div>` : D}
        ${e.desc || e.type === "DATA" || e.type === "TEXT" ? y`<div class="help">${e.desc || (e.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${e.input && this.wiredNow().has(e.key) ? ` · ${l("wired")}` : ""}</div>` : D}
      </div>
    </div>`;
  }
  setExpose(e, t) {
    const n = { ...this.expose };
    t ? n[e] = t : delete n[e], this.expose = n;
  }
  /** Outputs published as HA sensors: checkbox, optional name and unit (unit only for numbers). */
  renderExpose() {
    const e = Object.entries(this.entry.outputs).filter(([, n]) => ps(n));
    if (!e.length || this.entry.type.startsWith("OUT_")) return D;
    const t = (n, s, o) => {
      var a;
      return y`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((a = this.expose[n]) == null ? void 0 : a[s]) ?? ""} placeholder=${o}
      @input=${(r) => this.setExpose(n, { ...this.expose[n], [s]: r.target.value })} />`;
    };
    return y`<h3>${l("Expose as HA sensor")}</h3>
      ${e.map(([n, s]) => {
      const o = n in this.expose;
      return y`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(a) => this.setExpose(n, a.target.checked ? {} : null)} />${Ae(this.entry, n)}</label>
          <div>
            ${o ? y`${t(n, "name", l("Name (empty = plan, block, output)"))}
                  ${s === "BOOL" ? D : t(n, "unit", l("Unit, e.g. °C"))}
                  <div class="help">${s === "BOOL" ? "binary_sensor" : "sensor"}, ${l("entity ID follows the name")}</div>` : y`<div class="help">${s}</div>`}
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
    return this.entry.retain ? y`<h3>${l("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(e) => this.retain = e.target.checked} />${l("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? l("Continues where it stopped (time while HA is off does not count)") : l("Starts from scratch after a restart")}</div>` : D;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const e = Object.entries(this.entry.outputs).filter(([, t]) => ps(t));
    return e.length ? y`<h3>${l("Manual mode")}</h3>
      ${e.map(([t, n]) => {
      const s = this.hand[t], o = n === "BOOL" ? y`<label class="check"><input type="checkbox" .checked=${!!(s != null && s.value)}
                @change=${(a) => this.setHand(t, { value: a.target.checked })} />${l("Manual value 1")}</label>` : y`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(s == null ? void 0 : s.value) === null || (s == null ? void 0 : s.value) === void 0 ? "" : String(s.value)} placeholder=${l("Manual value")}
                @input=${(a) => {
        const r = parseFloat(a.target.value);
        this.setHand(t, { value: Number.isFinite(r) ? r : 0 });
      }} />`;
      return y`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(s != null && s.on)}
            @change=${(a) => this.setHand(t, { on: a.target.checked })} />${Ae(this.entry, t)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(s != null && s.ha)}
              @change=${(a) => this.setHand(t, { ha: a.target.checked })} />${l("Controllable in HA")}</label>
            <div class="help">${s != null && s.on ? l("Output is at the manual value") : l("Automatic")}${s != null && s.ha ? ` · ${l("switch “… Manual” + {kind} “… Manual value”", { kind: n === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : D;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const e = (t) => {
      const n = this.liveInputs[t];
      if (this.wired.has(t) && typeof n == "number") return n;
      const s = this.fields.find((r) => r.key === t), o = s ? zo(s, this.raw[t]) : null, a = o != null && o.ok && typeof o.value == "number" ? o.value : Number((s == null ? void 0 : s.default) ?? 0);
      return Number.isFinite(a) ? a : 0;
    };
    return { x0: e("IN_MIN"), x1: e("IN_MAX"), y0: e("OUT_MIN"), y1: e("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const e = this.liveInputs.IN;
    return y`<h3>${l("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof e == "number" ? e : void 0}></yaac-scale-chart>
      <div class="help">${l("Hover over the chart: IN → OUT.")} ${typeof e == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /**
   * COLOR/RGBWW: picker and hex code (R/G/B) and a slider plus number field per channel; all write the raw
   * channel constants. The big swatch shows the mixed colour (RGBWW: the approximated light).
   */
  renderMixer(e, t) {
    const n = this.wiredNow(), s = this.entry.input_defaults, o = Ah(this.raw, n, this.liveInputs, s, t), a = bs(o, t), r = Si(o, t), c = Hn(o.slice(0, 3).map((f) => f ?? 0)), h = t.channels.every((f) => n.has(f)), u = ki.every((f) => n.has(f)), d = this.hexDraft ?? xr(o) ?? "", p = this.hexDraft !== null && !$i(this.hexDraft), m = (f, b = null) => {
      this.hexDraft = b, f && (this.raw = f);
    }, v = (f, b) => {
      const g = n.has(f), w = o[b], k = g ? void 0 : e.get(f);
      return y`<div class="mix-row">
        <label for="mix-${f}" title=${f}>${Ae(this.entry, f)}</label>
        <input id="mix-${f}" type="range" min="0" max=${Wn(f, t)} step="1" class="ch-${f}" .value=${String(w ?? 0)} ?disabled=${g}
          aria-label=${Ae(this.entry, f)} @input=${($) => m(Mi(this.raw, n, f, Number($.target.value), t))} />
        <input type="text" inputmode="numeric" class="num ${k ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${Ae(this.entry, f)} ?disabled=${g}
          .value=${g ? w === null ? "" : String(w) : String(this.raw[f] ?? "")}
          placeholder=${g ? "–" : mt(s[f])} title=${g ? l("wired") : l("Default {value}", { value: mt(s[f]) })}
          @input=${($) => m(Oh(this.raw, n, f, $.target.value, t))} />
        <span class="help">${g ? w === null ? l("wired") : `${l("wired")} · ${l("live")}` : D}</span>
        ${k ? y`<div class="err">${k}</div>` : D}
      </div>`;
    };
    return y`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${a ? "" : "unknown"}" style=${a ? `background:${a};color:${kr(a)}` : ""}
            title=${t.type === jn ? l("Approximation of the light (RGB, white channels and brightness)") : ""}>${r ?? "?"}</div>
          <input type="color" .value=${c} ?disabled=${u} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(f) => m(Do(this.raw, n, f.target.value))} />
          <input type="text" class="hex ${p ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${d} ?disabled=${u}
            @input=${(f) => {
      const b = f.target.value;
      m(Do(this.raw, n, b), b);
    }}
            @change=${() => {
      p || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${t.channels.map(v)}</div>
        <div class="help">${h ? l("All channels are wired: the color comes from the inputs.") : t.channels.some((f) => n.has(f)) ? l("Only the unwired channels are set here; wired channels follow their wire.") : t.type === jn ? l("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? yu(this.states, this.raw) : null;
  }
  render() {
    const e = this.entry, t = this.parsed(), n = new Map(t.map(({ f: h, r: u }) => [h.key, u.ok ? void 0 : u.error])), s = this.fields.filter((h) => !h.input), o = this.fields.filter((h) => h.input), a = this.idProblem(), r = this.wiredNow(), c = !!a || this.codeProblems() || t.some(({ f: h, r: u }) => !u.ok && !(h.input && r.has(h.key)));
    return y`
      <div class="card ${e.code ? "wide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(h) => h.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${e.color}">${e.symbol}</span>
          <div><h2>${e.title}</h2><div class="sub">${this.renderId()} · ${e.type}</div></div>
        <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${e.desc ? y`<p class="desc">${e.desc}</p>` : D}
          ${a ? y`<p class="err">${a}</p>` : D}
          ${this.blockId.trim() !== this.block.id && !a && Object.keys(this.block.expose ?? {}).length ? y`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : D}
          ${this.warning() ? y`<p class="warn">${this.warning()}</p>` : D}
          ${e.code ? this.renderCode() : D}
          ${s.length ? y`<h3>${l("Parameters")}</h3>${s.map((h) => this.renderField(h, n.get(h.key)))}` : D}
          ${wt(e.type) ? this.renderMixer(n, wt(e.type)) : D}
          ${o.length && !wt(e.type) ? y`<h3>${l("Constants at inputs")}</h3>${o.map((h) => this.renderField(h, n.get(h.key)))}` : D}
          ${e.type === "SCALE" ? this.renderScale() : D}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${e.type === "NOTE" ? l("Text") : e.type === "FRAME" ? l("Title") : l("Comment")}</h3>
          <textarea rows=${e.type === "NOTE" ? 6 : 2}
            placeholder=${e.type === "NOTE" ? l("Text of the note") : e.type === "FRAME" ? l("e.g. Outdoor temperature") : l("Shown below the block")} .value=${this.comment}
            @input=${(h) => this.comment = h.target.value}></textarea>
        </div>
        <footer>
          ${this.typeActions && e.type === "FRAME" ? y`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : D}
          ${this.typeActions && Oe(e.type) ? y`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : D}
          <button @click=${() => this.close()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${c} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
        ${this.confirmLimits ? this.renderLimitConfirm() : D}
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
    return Oo(e, t).size || Is(this.ports, e.reserved).size || this.ports.in.length > t.ports || this.ports.out.length > t.ports ? !0 : _o(this.code) > t.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(e) {
    this.ports = e, this.code = hr(this.code, Mn(e));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(e, t) {
    const n = zc(this.ports, e, t);
    n !== this.ports && (this.ports = n, this.code = Gc(this.code, Mn(n), e, n[e][n[e].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(e, t) {
    var o;
    const n = this.nameBefore;
    this.nameBefore = null;
    const s = (o = this.ports[e][t]) == null ? void 0 : o.name;
    !n || !s || n === s || Is(this.ports, this.entry.code.reserved).has(`${e}:${t}`) || (this.code = Fc(this.code, n, s));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(e, t, n) {
    const s = this.ports[e][t];
    if (e === "in" && s.name in this.raw && (n.name !== void 0 && n.name !== s.name || n.type && n.type !== s.type)) {
      const o = { ...this.raw };
      (!n.type || n.type === s.type) && (o[n.name] = o[s.name]), delete o[s.name], this.raw = o;
    }
    this.setPorts(Lc(this.ports, e, t, n));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(e) {
    return this.raw[e.key] ?? (e.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const e = { code: this.code, ports: Mn(this.ports), limits: Qt(this.entry.code, this.limitValues()) };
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
    const o = this.entry.code, a = this.ports[e], r = (d) => this.changePort(e, n, d), c = e === "in" && t.invalid === "default", h = (d) => {
      const p = jc(t.type, d);
      r({ default: p.ok ? p.value : d });
    };
    return y`<div class="prow port-row">
      <input type="text" class="pname ${s === "name" || s === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${t.name} @input=${(d) => r({ name: d.target.value.trim() })}
        @focus=${() => this.nameBefore = t.name} @change=${() => this.finishRename(e, n)} />
      <select aria-label=${l("Type")} .value=${t.type} @change=${(d) => r({ type: d.target.value })}>
        ${o.types.map((d) => y`<option value=${d} ?selected=${d === t.type}>${d}</option>`)}
      </select>
      ${e === "in" ? y`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${t.invalid ?? "skip"}
            @change=${(d) => r({ invalid: d.target.value })}>
            ${o.invalid.map((d) => {
      var p;
      return y`<option value=${d} ?selected=${d === (t.invalid ?? "skip")}>${((p = qs[d]) == null ? void 0 : p.call(qs)) ?? d}</option>`;
    })}
          </select>` : D}
      ${c ? y`<input type="text" class="pdef ${s === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${Hc(t.type, t.default)}
            @change=${(d) => h(d.target.value)} />` : D}
      <button type="button" title=${l("Move up")} ?disabled=${n === 0} @click=${() => this.setPorts(Ao(this.ports, e, n, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${n === a.length - 1} @click=${() => this.setPorts(Ao(this.ports, e, n, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts(Rc(this.ports, e, n))}>✕</button>
      ${s ? y`<div class="err">${((u = Ks[s]) == null ? void 0 : u.call(Ks)) ?? s}</div>` : D}
    </div>`;
  }
  renderPorts(e) {
    const t = this.entry.code, n = this.limitValues().ports || t.limits.ports, s = Is(this.ports, t.reserved), o = this.ports[e];
    return y`<h3>${l(e === "in" ? "Inputs" : "Outputs")}</h3>
      ${o.map((a, r) => this.renderPortRow(e, a, r, s.get(`${e}:${r}`)))}
      ${o.length > n ? y`<div class="err">${l("At most {n}", { n })}</div>` : D}
      <button type="button" class="port-add" ?disabled=${o.length >= n} @click=${() => this.addPortTo(e, n)}>
        + ${l(e === "in" ? "Input" : "Output")}</button>`;
  }
  renderLimits() {
    const e = this.entry.code, t = this.limitValues(), n = Oo(e, t), s = Object.keys(Qt(e, t)).length;
    return y`<details class="limits" ?open=${s > 0 || n.size > 0}>
      <summary>${l("Limits")}${s ? ` (${l("{n} changed", { n: s })})` : ""}</summary>
      ${Object.keys(e.limits).map((o) => {
      var r;
      const a = n.get(o);
      return y`<div class="row">
          <label>${((r = Zt[o]) == null ? void 0 : r.call(Zt)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${a ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${a ? y`<div class="err">${a === "below" ? l("Must not be below the time per run") : l("{min} to {max}", { min: e.min[o], max: e.max[o] })}</div>` : D}
            <div class="help">${l("Default {value}", { value: e.limits[o] })} · ${l("max. {n}", { n: e.max[o] })}</div>
          </div>
        </div>`;
    })}
      <button type="button" @click=${() => this.limits = Object.fromEntries(Object.entries(e.limits).map(([o, a]) => [o, String(a)]))}>${l("Reset to defaults")}</button>
    </details>`;
  }
  renderCode() {
    const e = this.entry.code, t = this.codePolicy, n = this.limitValues(), s = _o(this.code), o = Wc(this.checkErrors ?? []), a = () => this.renderRoot.querySelector("yaac-code-editor");
    return y`
      ${t && !t.code ? y`<p class="warn">${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : D}
      ${t != null && t.imports ? y`<p class="warn">${l("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : D}
      <h3>${l("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((r) => r.line > 0)}
        @change=${(r) => {
      this.code = r.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${s > (n.chars || e.limits.chars) ? "err" : "help"}>${l("{n} of {max} characters", { n: s, max: n.chars || e.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? y`<span class="ok">${l("No problems found")}</span>` : D}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? l("Checking…") : l("Check")}</button>
      </div>
      ${o.length ? y`<ul class="code-errors">${o.map(
      (r) => y`<li class="err">${r.line ? y`<a href="#" @click=${(c) => {
        var h;
        c.preventDefault(), (h = a()) == null || h.goto(r.line);
      }}>${l("line {n}", { n: r.line })}</a>: ${Ee(r.text)}` : Ee(r.text)}</li>`
    )}</ul>` : D}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const e = this.entry.code, t = Qt(e, this.limitValues()), n = Object.entries(t).map(([s, o]) => {
      var a;
      return `${((a = Zt[s]) == null ? void 0 : a.call(Zt)) ?? s}: ${o} (${l("default")} ${e.limits[s]})`;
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
    var e;
    (e = this.renderRoot.querySelector(".card")) == null || e.focus();
  }
};
Hi.styles = Ft;
let oe = Hi;
ce([
  R({ attribute: !1 })
], oe.prototype, "block");
ce([
  R({ attribute: !1 })
], oe.prototype, "entry");
ce([
  R({ attribute: !1 })
], oe.prototype, "wired");
ce([
  R({ attribute: !1 })
], oe.prototype, "refNames");
ce([
  R({ attribute: !1 })
], oe.prototype, "states");
ce([
  R({ attribute: !1 })
], oe.prototype, "idError");
ce([
  R({ attribute: !1 })
], oe.prototype, "liveInputs");
ce([
  R({ type: Boolean })
], oe.prototype, "typeActions");
ce([
  R({ attribute: !1 })
], oe.prototype, "codePolicy");
ce([
  R({ attribute: !1 })
], oe.prototype, "codeCheck");
ce([
  C()
], oe.prototype, "code");
ce([
  C()
], oe.prototype, "ports");
ce([
  C()
], oe.prototype, "limits");
ce([
  C()
], oe.prototype, "checkErrors");
ce([
  C()
], oe.prototype, "checking");
ce([
  C()
], oe.prototype, "confirmLimits");
ce([
  C()
], oe.prototype, "raw");
ce([
  C()
], oe.prototype, "comment");
ce([
  C()
], oe.prototype, "blockId");
ce([
  C()
], oe.prototype, "expose");
ce([
  C()
], oe.prototype, "hand");
ce([
  C()
], oe.prototype, "retain");
ce([
  C()
], oe.prototype, "hexDraft");
Se("yaac-block-dialog", oe);
var Pu = Object.defineProperty, ht = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && Pu(e, t, s), s;
};
const Ui = class Ui extends Ze {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.sheetsOn = {}, this.groups = [], this.onKey = (e) => {
      e.stopPropagation(), e.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : e.key === "Enter" && (e.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.sheetsOn = Object.fromEntries(Ue(this.plan).map((e) => [e.id, et(e)])), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: Vt(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const e = this.values;
    if (Object.keys(Lo(e)).length) return;
    const t = { ...e, enabled: this.saved && e.enabled, sheetsOn: { ...this.sheetsOn } };
    this.dispatchEvent(new CustomEvent("apply", { detail: t }));
  }
  render() {
    const e = Lo(this.values), t = (n) => (s) => n(s.target.value);
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e.name ? "bad" : ""} .value=${this.name} @input=${t((n) => this.name = n)} />
            ${e.name ? y`<div class="err">${e.name}</div>` : D}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(tt)} .value=${this.group} .options=${this.groups}
              @change=${(n) => this.group = n.detail.value}></yaac-combo></div></div>
          <div class="row"><label>${l("Mode")}</label><div>
            <select .value=${this.mode} @change=${t((n) => this.mode = n)}>
              <option value="event" ?selected=${this.mode === "event"}>${l("Event")}</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>${l("Cycle")}</option>
            </select>
            <div class="help">${this.mode === "event" ? l("Evaluates only when an input changes or a timer block wakes up.") : l("Evaluates the whole plan at a fixed interval.")}</div></div></div>
          ${this.mode === "cycle" ? y`<div class="row"><label>${l("Cycle time")} <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${e.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${t((n) => this.cycle = n)} />
                ${e.cycle_ms ? y`<div class="err">${e.cycle_ms}</div>` : D}</div></div>` : D}
          <div class="row"><label>${l("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(n) => this.enabled = n.target.checked} />${l("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? l("Takes effect on the next save.") : l("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
          <div class="row"><label>${l("Sheets")}</label><div>
            ${Ue(this.plan).map(
      (n) => y`<label class="check"><input type="checkbox" .checked=${this.sheetsOn[n.id] !== !1}
                @change=${(s) => this.sheetsOn = { ...this.sheetsOn, [n.id]: s.target.checked }} />${n.name}</label>`
    )}
            <div class="help">${l("A switched-off sheet is stopped like a stopped plan: its blocks do not run and send nothing.")}</div></div></div>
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
Ui.styles = Ft;
let Le = Ui;
ht([
  R({ attribute: !1 })
], Le.prototype, "plan");
ht([
  R({ type: Boolean })
], Le.prototype, "saved");
ht([
  C()
], Le.prototype, "name");
ht([
  C()
], Le.prototype, "mode");
ht([
  C()
], Le.prototype, "cycle");
ht([
  C()
], Le.prototype, "enabled");
ht([
  C()
], Le.prototype, "group");
ht([
  C()
], Le.prototype, "sheetsOn");
ht([
  R({ attribute: !1 })
], Le.prototype, "groups");
Se("yaac-plan-dialog", Le);
var Nu = Object.defineProperty, Vn = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && Nu(e, t, s), s;
};
const Wi = class Wi extends Ze {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (e) => {
      e.stopPropagation(), e.key === "Escape" ? this.requestClose() : e.key === "Enter" && (e.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(An)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(e) {
    const t = e ? this.links.filter((n) => this.picked.has(An(n))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: t }));
  }
  toggle(e, t) {
    const n = new Set(this.picked);
    t ? n.add(An(e)) : n.delete(An(e)), this.picked = n;
  }
  where(e) {
    const t = e.sheet_name || e.sheet;
    return e.plan_id === this.planId ? `${t} · ${e.block_id}` : `${e.plan_name} / ${t} · ${e.block_id}`;
  }
  render() {
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Rename reference")} @pointerdown=${(e) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Rename reference")}</h2>
          <div class="sub">${this.from} → ${this.to}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="help">${l("These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):")}</div>
          ${this.links.map(
      (e) => y`<label class="check"><input type="checkbox" .checked=${this.picked.has(An(e))}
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
Wi.styles = Ft;
let Mt = Wi;
Vn([
  R()
], Mt.prototype, "from");
Vn([
  R()
], Mt.prototype, "to");
Vn([
  R()
], Mt.prototype, "planId");
Vn([
  R({ attribute: !1 })
], Mt.prototype, "links");
Vn([
  C()
], Mt.prototype, "picked");
const An = (i) => `${i.plan_id}/${i.block_id}`;
Se("yaac-ref-rename-dialog", Mt);
var Bu = Object.defineProperty, $s = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && Bu(e, t, s), s;
};
const Kn = 140, Gn = 30, Vi = class Vi extends Ze {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (e) => {
      e.stopPropagation(), e.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = kd(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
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
    const e = Vo(this.inputs, this.rows);
    Object.keys(e.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: e.signals }));
  }
  renderInput(e) {
    const t = this.rows[e.id] ?? { kind: "", raw: {} }, n = t.kind ? Br(t.kind, e.type, t.raw) : null, s = (n == null ? void 0 : n.errors) ?? {}, o = n && !Object.keys(s).length ? fd(n.spec, e.type, Us(n.spec)) : null;
    return y`<div class="sig">
      <div class="head">
        <div class="name">${e.id} <span class="src">${e.source ? `(${e.source})` : ""} · ${e.type}</span></div>
        ${o ? y`<svg width=${Kn} height=${Gn} viewBox="0 0 ${Kn} ${Gn}" role="img"
              aria-label=${l("Preview over {span}", { span: Lt(Us(n.spec)) })}>
              <title>${l("Preview over {span}", { span: Lt(Us(n.spec)) })}</title>
              ${L`<rect width=${Kn} height=${Gn} rx="4"></rect><path d=${md(o, Kn, Gn)}></path>`}</svg>` : D}
        <select aria-label=${l("Signal of {id}", { id: e.id })}
          @change=${(a) => this.setRow(e.id, $d(t, a.target.value, e.type))}>
          <option value="" ?selected=${!t.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${xs(e.type).map((a) => y`<option value=${a} ?selected=${t.kind === a}>${Nr(a)}</option>`)}
        </select>
      </div>
      ${t.kind ? y`<div class="fields">
            ${Object.entries(t.raw).map(([a, r]) => {
      const c = cd(a), h = c === "s" && typeof r == "string" ? Number(r.replace(",", ".")) : NaN;
      return y`<label class="field">
                <span>${hd(a)}${c ? y` <span class="hint">[${c}]</span>` : D}</span>
                ${typeof r == "boolean" ? y`<span class="check"><input type="checkbox" .checked=${r}
                      @change=${(u) => this.setField(e.id, a, u.target.checked)} />${l(r ? "on" : "off")}</span>` : y`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${s[a] ? "bad" : ""} .value=${r}
                      @input=${(u) => this.setField(e.id, a, u.target.value)} />`}
                ${s[a] ? y`<span class="err">${s[a]}</span>` : y`<span class="hint">${Number.isFinite(h) && h >= 60 ? Lt(h) : ""}</span>`}
              </label>`;
    })}
          </div>` : D}
    </div>`;
  }
  render() {
    const e = Object.keys(Vo(this.inputs, this.rows).errors).length > 0;
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Test signals")} @pointerdown=${(t) => t.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Test signals")}</h2>
          <div class="sub">${l("Inputs follow a synthetic signal instead of their history")}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <p class="desc">${this.mode === "sim" ? l("In the simulation an input with a signal follows it over the simulated time, counted from the start of the simulation. Saved with the plan; the running plan ignores it.") : l("In the backtest an input with a signal uses it instead of its history, counted from the start of the range. Saved with the plan; the running plan ignores it.")}</p>
          ${this.inputs.length ? this.inputs.map((t) => this.renderInput(t)) : y`<p class="desc">${l("The plan has no number or on/off inputs.")}</p>`}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${e} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
      </div>`;
  }
};
Vi.styles = [
  Ft,
  Pe`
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
let Wt = Vi;
$s([
  R({ attribute: !1 })
], Wt.prototype, "inputs");
$s([
  R({ attribute: !1 })
], Wt.prototype, "signals");
$s([
  R()
], Wt.prototype, "mode");
$s([
  C()
], Wt.prototype, "rows");
Se("yaac-signal-dialog", Wt);
const Go = 50;
function sn(i) {
  var t;
  const e = (t = i.sim) == null ? void 0 : t.scenarios;
  return Array.isArray(e) ? e.filter((n) => n && typeof n.name == "string") : [];
}
function zu(i, e, t) {
  const n = { name: e, overrides: structuredClone(t) }, s = i.findIndex((o) => o.name === e);
  return s < 0 ? [...i, n] : i.map((o, a) => a === s ? n : o);
}
function Ru(i, e) {
  return i.filter((t) => t.name !== e);
}
function Lu(i) {
  const e = new Set(i.map((n) => n.name));
  let t = i.length + 1;
  for (; e.has(l("Scenario {n}", { n: t })); ) t++;
  return l("Scenario {n}", { n: t });
}
function Xo(i, e) {
  return e.trim() ? !i.some((t) => t.name === e) && i.length >= Go ? l("At most {n} scenarios per plan", { n: Go }) : "" : l("Enter a name");
}
function Dr(i) {
  const e = i.overrides.length;
  if (!e) return l("No changes");
  const t = Math.max(...i.overrides.map((n) => Number(n.dt) || 0));
  return l("{n} changes within +{time}", { n: e, time: Lt(t) });
}
function Du(i) {
  return i.overrides.map((e) => `+${Lt(e.dt)}  ${Jo[e.kind] ? l(Jo[e.kind]) : e.kind} ${e.key}${e.kind === "release" ? "" : ` = ${JSON.stringify(e.value)}`}`);
}
const Jo = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal"
};
function Gs(i, e) {
  return e && sn(i).some((t) => t.name === e) ? e : "";
}
class Iu {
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
var ju = Object.defineProperty, Pi = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && ju(e, t, s), s;
};
const Fi = class Fi extends Ze {
  constructor() {
    super(...arguments), this.scenarios = [], this.canSave = !1, this.name = "", this.onKey = (e) => {
      e.stopPropagation(), e.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = Lu(this.scenarios), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  save() {
    const e = this.name.trim();
    !this.canSave || Xo(this.scenarios, e) || this.dispatchEvent(new CustomEvent("save", { detail: { name: e } }));
  }
  render() {
    const e = this.name.trim(), t = Xo(this.scenarios, e), n = this.scenarios.some((s) => s.name === e);
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Scenarios")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Scenarios")}</h2>
          <div class="sub">${l("Hand changes a simulation or backtest applies at their time after the start")}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <h3>${l("Save the simulation as a scenario")}</h3>
          ${this.canSave ? y`<div class="save">
                  <input type="text" .value=${this.name} aria-label=${l("Name")} class=${t ? "bad" : ""}
                    @input=${(s) => this.name = s.target.value}
                    @keydown=${(s) => {
      s.key === "Enter" && (s.preventDefault(), this.save());
    }} />
                  <button class="primary" ?disabled=${!!t} @click=${() => this.save()}>${l(n ? "Replace" : "Save")}</button>
                </div>
                ${t ? y`<div class="err">${t}</div>` : ""}
                <div class="help">${l("Takes the hand changes of the running simulation (inputs, forces, parameters, signals) with their time since the start. Save the plan to keep the scenario.")}</div>` : y`<div class="help">${l("Start a simulation and change inputs, forces or parameters by hand to record a scenario.")}</div>`}
          <h3>${l("Scenarios of the plan")}</h3>
          ${this.scenarios.length ? this.scenarios.map(
      (s) => y`<div class="item" title=${Du(s).join(`
`)}>
                  <div class="what"><b>${s.name}</b><span>${Dr(s)}</span></div>
                  <button title=${l("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: s.name } }))}>${l("Delete")}</button>
                </div>`
    ) : y`<div class="help">${l("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
Fi.styles = [
  Ft,
  Pe`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `
];
let fn = Fi;
Pi([
  R({ attribute: !1 })
], fn.prototype, "scenarios");
Pi([
  R({ type: Boolean })
], fn.prototype, "canSave");
Pi([
  C()
], fn.prototype, "name");
Se("yaac-scenario-dialog", fn);
function Ge(i) {
  return Array.isArray(i) ? `[${i.map(Ge).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((e) => i[e] !== void 0).sort().map((e) => `${JSON.stringify(e)}:${Ge(i[e])}`).join(",")}}` : JSON.stringify(i);
}
const Zo = /* @__PURE__ */ new Set(["x", "y", "sheet"]), Hu = ["name", "group", "mode", "cycle_ms", "sheets"];
function Yo(i, e) {
  return Object.fromEntries(Object.entries(i).filter(([t]) => !e.has(t)));
}
const Qo = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}${i.delay ? "~" : ""}`;
function Uu(i, e) {
  const t = new Map(i.blocks.map((b) => [b.id, b])), n = new Map(e.blocks.map((b) => [b.id, b])), s = [...n.keys()].filter((b) => !t.has(b)), o = [...t.keys()].filter((b) => !n.has(b)), a = [], r = [];
  for (const [b, g] of t) {
    const w = n.get(b);
    w && (Ge(Yo(g, Zo)) !== Ge(Yo(w, Zo)) ? a.push(b) : Ge(g) !== Ge(w) && r.push(b));
  }
  const c = new Map(i.wires.map((b) => [Qo(b), b])), h = new Map(e.wires.map((b) => [Qo(b), b])), u = [...h.keys()].filter((b) => !c.has(b)).length, d = [...c.keys()].filter((b) => !h.has(b)).length, p = [...c].filter(([b, g]) => h.has(b) && Ge(g) !== Ge(h.get(b))).length, m = Hu.filter((b) => Ge(i[b] ?? (b === "group" ? "" : null)) !== Ge(e[b] ?? (b === "group" ? "" : null))), v = s.length + o.length + a.length + u + d + m.length, f = r.length + p;
  return {
    blocksAdded: s,
    blocksRemoved: o,
    blocksChanged: a,
    blocksMoved: r,
    wiresAdded: u,
    wiresRemoved: d,
    wiresRerouted: p,
    settings: m,
    layoutOnly: !v && f > 0,
    same: !v && !f
  };
}
function Wu(i) {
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
function Vu(i) {
  switch (i) {
    case "save":
      return l("Saved");
    case "tune":
      return l("Changed online");
    case "hand":
      return l("Manual mode");
    case "meta":
      return l("Renamed or moved");
    case "sheet":
      return l("Sheet switched on/off");
    case "restore":
      return l("Restored");
    case "delete":
      return l("Deleted");
    default:
      return "";
  }
}
function Fu(i) {
  return i < 1e3 ? `${i} B` : i < 1e6 ? `${(i / 1e3).toFixed(i < 1e4 ? 1 : 0)} kB` : `${(i / 1e6).toFixed(1)} MB`;
}
var qu = Object.defineProperty, xn = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && qu(e, t, s), s;
};
function fs(i) {
  return i ? new Date(i * 1e3).toLocaleString(cl(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const qi = class qi extends Ze {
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
    const t = Vu(e.kind);
    return y`${t || "—"}${e.restored_from !== void 0 ? y` <span class="tag">${l("from revision {rev}", { rev: e.restored_from })}</span>` : D}
      ${e.note ? y`<div class="note">${e.note}</div>` : D}`;
  }
  row(e) {
    return y`<tr class=${this.viewing === e.rev ? "on" : ""}>
      <td class="num">${e.rev}</td>
      <td>${fs(e.ts)}</td>
      <td>${e.user ?? "—"}</td>
      <td class="what">${this.what(e)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: e.summary.blocks, w: e.summary.wires, s: e.summary.sheets })}>
        ${e.summary.blocks} / ${e.summary.wires}</td>
      <td class="num">${Fu(e.size)}</td>
      <td class="act">
        <button @click=${() => this.emit("show", e.rev)}>${l("Show")}</button>
        <button @click=${() => this.emit("restore", e.rev)}>${l("Restore")}</button>
      </td>
    </tr>`;
  }
  render() {
    const e = this.data, t = e == null ? void 0 : e.current;
    return y`
      <div class="card wide" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Versions")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Versions")}</h2><div class="sub">${this.planName || this.planId}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${this.error ? y`<div class="err">${this.error}</div>` : e ? y`<table>
                  <thead><tr><th>${l("Rev.")}</th><th>${l("Time")}</th><th>${l("User")}</th><th>${l("Type of change")}</th>
                    <th title=${l("Blocks / wires")}>${l("Blocks / wires")}</th><th>${l("Size")}</th><th></th></tr></thead>
                  <tbody>
                    ${t ? y`<tr class="cur"><td class="num">${t.rev}</td><td>${fs(t.ts)}</td><td>${t.user ?? "—"}</td>
                          <td class="what">${this.what(t)}</td><td></td><td></td><td class="act"><span class="tag">${l("current")}</span></td></tr>` : D}
                    ${e.revisions.map((n) => this.row(n))}
                  </tbody>
                </table>
                ${e.revisions.length ? D : y`<p class="desc">${l("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${l("Restoring saves the old version as a new revision, so it can be undone.")}</p>` : y`<p class="desc">${l("Loading…")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
qi.styles = [
  Ft,
  Pe`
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
let rt = qi;
xn([
  R({ attribute: !1 })
], rt.prototype, "api");
xn([
  R()
], rt.prototype, "planId");
xn([
  R()
], rt.prototype, "planName");
xn([
  R({ type: Number })
], rt.prototype, "viewing");
xn([
  C()
], rt.prototype, "data");
xn([
  C()
], rt.prototype, "error");
Se("yaac-history-dialog", rt);
function Ss(i, e) {
  const t = i.filter((s) => s.type === ie).map((s) => ({ id: s.id, r: st(s, K(e, s)) })).sort((s, o) => s.r.w * s.r.h - o.r.w * o.r.h), n = /* @__PURE__ */ new Map();
  for (const s of i) {
    const o = st(s, K(e, s)), a = t.find((r) => r.id !== s.id && gi(r.r, o));
    a && n.set(s.id, a.id);
  }
  return n;
}
function dn(i, e, t) {
  const n = [...t].map((o) => i.find((a) => a.id === o && a.type === ie)).filter((o) => !!o).map((o) => ({ id: o.id, r: st(o, K(e, o)) })), s = /* @__PURE__ */ new Set();
  for (const o of i) {
    const a = st(o, K(e, o));
    n.some((r) => r.id !== o.id && gi(r.r, a)) && s.add(o.id);
  }
  return s;
}
const _n = (i) => i.type === ie && i.params.collapsed === !0;
function Ir(i, e, t, n) {
  return {
    type: `${ie}:${i.id}`,
    category: "area",
    symbol: "",
    color: Ku,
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
const Ku = "#78909c", ea = (i) => (i.comment ?? "").split(/\r?\n/)[0].trim();
function ta(i, e, t, n) {
  return e.filter((s) => n.test(s.type) && t.get(s.id) === i.id).sort((s, o) => s.y - o.y || s.x - o.x);
}
const on = (i, e, t) => `${i}|${e}|${t}`;
function Gu(i, e) {
  const t = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, n = i.filter(_n);
  if (!n.length) return t;
  t.hidden = dn(i, e, n.map((o) => o.id));
  const s = Ss(i, e);
  for (const o of n) {
    if (t.hidden.has(o.id)) continue;
    const a = ta(o, i, s, $t), r = ta(o, i, s, St), c = (w) => String(w.params.name ?? "") || w.id, h = (w) => Math.max(0, ...w.map((k) => c(k).length)), u = Ln(o.params), d = Math.max(u.w, ei + 40, se((h(a) + h(r)) * 7 + 40, _), se(ea(o).length * 7 + 50, _)), p = Te + Math.max(a.length, r.length, 1) * ke, m = (w) => Te + w * ke + ke / 2, v = [
      ...a.map((w, k) => ({ name: w.id, dir: "in", x: 0, y: m(k) })),
      ...r.map((w, k) => ({ name: w.id, dir: "out", x: d, y: m(k) }))
    ], f = Object.fromEntries([...a, ...r].map((w) => [w.id, c(w)])), b = (w) => {
      var k;
      return ((k = K(e, w)) == null ? void 0 : k.inputs.IN) ?? "REAL";
    }, g = Ir(
      o,
      a.map((w) => ({ name: w.id, type: b(w) })),
      r.map((w) => ({ name: w.id, type: b(w) })),
      { w: d, h: p, ports: v, labels: f, collapsed: !0, area: u }
    );
    g.symbol = ea(o), t.stand.set(o.id, { block: { id: o.id, type: g.type, x: o.x, y: o.y, params: {} }, entry: g });
    for (const w of a)
      t.shown.set(on(w.id, "IN", "in"), { id: o.id, port: w.id }), t.real.set(on(o.id, w.id, "in"), { id: w.id, port: "IN" });
    for (const w of r)
      t.shown.set(on(w.id, "OUT", "out"), { id: o.id, port: w.id }), t.real.set(on(o.id, w.id, "out"), { id: w.id, port: "OUT" });
  }
  return t;
}
function Xu(i, e, t, n) {
  const s = (c, h) => t.filter((u) => c.test(u.type)).flatMap((u) => {
    const d = pe(u, K(n, u)).find((p) => p.dir === h);
    return d ? [{ name: u.id, dir: h, x: h === "in" ? 0 : e.width, y: d.y - i.y, type: K(n, u).inputs.IN }] : [];
  }).sort((u, d) => u.y - d.y), o = s($t, "in"), a = s(St, "out"), r = Ir(i, o, a, {
    w: e.width,
    h: e.height,
    ports: [...o, ...a].map(({ name: c, dir: h, x: u, y: d }) => ({ name: c, dir: h, x: u, y: d }))
  });
  return { block: { id: i.id, type: r.type, x: i.x, y: i.y, params: {} }, entry: r };
}
const Ju = /^(IN_|OUT_|REF_|NET_)|^FORECAST$/, jr = /^[A-Za-z0-9_]+$/, na = 2 * _, Hr = (i) => $t.test(i.type) || St.test(i.type), hi = (i, e) => i.y - e.y || i.x - e.x;
function sa(i, e) {
  const t = i.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", n = new Set(e);
  if (!n.has(t)) return t;
  let s = 2;
  for (; n.has(`${t}_${s}`); ) s++;
  return `${t}_${s}`;
}
function Ur(i, e, t, n) {
  const s = [];
  for (const o of i)
    Ju.test(o.type) ? s.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !n.has(o.id) && Object.keys(o.expose ?? {}).length ? s.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !n.has(o.id) && Object.keys(o.hand ?? {}).length && s.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !e.length && !t.length && s.push(l("A block type needs at least one area input or output"));
  for (const o of [e, t]) {
    const a = o.map((c) => String(c.params.name ?? "").trim());
    a.some((c) => !c) && s.push(l("Every area connection needs a name"));
    const r = [...new Set(a.filter((c, h) => c && a.indexOf(c) !== h))];
    r.length && s.push(l("Connection names used twice: {names}", { names: r.join(", ") }));
  }
  return s;
}
function ia(i, e, t) {
  const n = structuredClone(i);
  return delete n.sheet, delete n.expose, delete n.hand, n.x += e, n.y += t, n;
}
function Zu(i, e, t) {
  const n = structuredClone(i);
  return n.x != null && (n.x += e), n.xa != null && (n.xa += e), n.xb != null && (n.xb += e), n.y != null && (n.y += t), n;
}
function oa(i, e, t) {
  var w;
  const n = i.block(e);
  if ((n == null ? void 0 : n.type) !== ie) return { type: { ...t, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const s = i.plan.blocks, o = dn(s, i.catalog, [e]), a = Ss(s, i.catalog), r = s.filter((k) => a.get(k.id) === e && Hr(k)), c = r.filter((k) => $t.test(k.type)).sort(hi), h = r.filter((k) => St.test(k.type)).sort(hi), u = new Set(r.map((k) => k.id)), d = s.filter((k) => o.has(k.id)), p = Ur(d, c, h, u), m = new Set(c.map((k) => k.id)), v = new Set(h.map((k) => k.id));
  for (const k of i.plan.wires) {
    const $ = o.has(k.from[0]), x = o.has(k.to[0]);
    $ !== x && (x && !(m.has(k.to[0]) && k.to[1] === "IN") && p.push(l("Wire {from} → {to} enters the area outside its connections", { from: k.from.join("."), to: k.to.join(".") })), $ && !(v.has(k.from[0]) && k.from[1] === "OUT") && p.push(l("Wire {from} → {to} leaves the area outside its connections", { from: k.from.join("."), to: k.to.join(".") })));
  }
  t.name.trim() || p.push(l("Name missing")), jr.test(t.id) || p.push(l("Id: only letters, digits and _"));
  const f = na - Math.round(n.x / _) * _, b = na - Math.round(n.y / _) * _;
  return { type: {
    id: t.id,
    name: t.name.trim(),
    desc: ((w = t.desc) == null ? void 0 : w.trim()) ?? "",
    rev: 0,
    inputs: c.map((k) => k.id),
    outputs: h.map((k) => k.id),
    blocks: [ia(n, f, b), ...d.map((k) => ia(k, f, b))],
    wires: i.plan.wires.filter((k) => o.has(k.from[0]) && o.has(k.to[0])).map((k) => Zu(k, f, b))
  }, problems: p };
}
function Yu(i, e, t) {
  var m, v, f, b;
  const n = i.block(e), s = dn(i.plan.blocks, i.catalog, [e]), o = /* @__PURE__ */ new Set([e, ...s]), a = i.newId(It(t.id)), r = { id: a, type: It(t.id), x: n.x, y: n.y, params: {} }, c = [];
  for (const g of t.inputs) (v = (m = i.block(g)) == null ? void 0 : m.neg) != null && v.includes("IN") && c.push(g);
  c.length && (r.neg = c);
  for (const g of t.outputs) {
    const w = i.block(g);
    (f = w == null ? void 0 : w.expose) != null && f.OUT && ((r.expose ?? (r.expose = {}))[g] = structuredClone(w.expose.OUT)), (b = w == null ? void 0 : w.hand) != null && b.OUT && ((r.hand ?? (r.hand = {}))[g] = structuredClone(w.hand.OUT));
  }
  n.sheet && (r.sheet = n.sheet);
  const h = new Set(t.inputs), u = new Set(t.outputs), d = [];
  for (const g of i.plan.wires) {
    const w = o.has(g.from[0]), k = o.has(g.to[0]);
    w !== k && (k && h.has(g.to[0]) && d.push({ from: g.from, to: [a, g.to[0]], ...g.delay ? { delay: !0 } : {} }), w && u.has(g.from[0]) && d.push({ from: [a, g.from[0]], to: g.to, ...g.delay ? { delay: !0 } : {} }));
  }
  const p = i.plan.blocks.filter((g) => o.has(g.id)).map((g) => g.id);
  return { cmd: new en([new pr(p), new ds([r], d)], l("Replace area with block")), id: a };
}
const Qu = (i) => `${Et}${i}`;
function Wr(i) {
  const e = ja(Qu(i.id), i.name);
  return e.rev = i.rev, e.blocks = structuredClone(i.blocks), e.wires = structuredClone(i.wires), e;
}
function ep(i, e, t) {
  const n = Wr(i), s = /* @__PURE__ */ new Set();
  for (const o of n.blocks)
    i.inputs.includes(o.id) && (t.has(o.id) ? s.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(e.params, o.id) && (o.params = { ...o.params, IN: e.params[o.id] }));
  return { plan: n, fed: s };
}
function tp(i, e, t) {
  const n = i.blocks.map((v) => {
    const f = structuredClone(v);
    return delete f.sheet, f;
  }), s = Ss(n, e), o = n.filter((v) => v.type === ie && !s.has(v.id)), a = o.length === 1 ? o[0].id : void 0, r = n.filter((v) => Hr(v) && (!s.has(v.id) || s.get(v.id) === a)), c = (v, f) => {
    const b = new Set(f.map((w) => w.id)), g = v.filter((w) => b.has(w));
    return [...g, ...f.filter((w) => !g.includes(w.id)).sort(hi).map((w) => w.id)];
  }, h = r.filter((v) => $t.test(v.type)), u = r.filter((v) => St.test(v.type)), d = new Set(r.map((v) => v.id)), p = Ur(n, h, u, d);
  n.some((v) => v.type === It(t.id)) && p.push(l("A block type cannot contain itself"));
  for (const v of n)
    d.has(v.id) && (delete v.expose, delete v.hand);
  return { type: {
    id: t.id,
    name: i.name.trim() || t.name,
    desc: t.desc ?? "",
    rev: t.rev,
    inputs: c(t.inputs, h),
    outputs: c(t.outputs, u),
    blocks: n,
    wires: structuredClone(i.wires)
  }, problems: p };
}
function np(i, e) {
  return [
    ...Object.entries(i.plans).map(([n, s]) => `• ${l("Plan")} ${e(n)}: ${s[0] ?? ""}`),
    ...Object.entries(i.types).map(([n, s]) => `• ${l("Block type")} ${n}: ${s[0] ?? ""}`)
  ].join(`
`);
}
var sp = Object.defineProperty, Ve = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && sp(e, t, s), s;
};
const Ki = class Ki extends Ze {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (e) => {
      e.stopPropagation(), e.key === "Escape" ? this.requestClose() : e.key === "Enter" && !(e.composedPath()[0] instanceof HTMLTextAreaElement) && (e.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || sa(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : jr.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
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
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${s} @pointerdown=${(o) => o.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${s}</h2>${n ? D : y`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = sa(this.name, this.taken));
    }} />
            <div class="help">${l("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${n ? y`<div class="row"><label>${l("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${e ? y`<div class="err">${e}</div>` : y`<div class="help">${l("Cannot be changed later.")}</div>`}</div></div>` : D}
          <div class="row"><label>${l("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${n ? y`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${l("Replace the area with the new block")}</label>
                <div class="help">${l("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? y`<div class="row"><label>${l("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : D}
          ${t.length ? y`<div class="err">${t.map((o) => y`<div>• ${o}</div>`)}</div>` : D}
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
Ki.styles = Ft;
let _e = Ki;
Ve([
  R()
], _e.prototype, "mode");
Ve([
  R()
], _e.prototype, "typeId");
Ve([
  R()
], _e.prototype, "typeName");
Ve([
  R()
], _e.prototype, "desc");
Ve([
  R({ attribute: !1 })
], _e.prototype, "taken");
Ve([
  R({ attribute: !1 })
], _e.prototype, "problems");
Ve([
  R({ attribute: !1 })
], _e.prototype, "usedBy");
Ve([
  C()
], _e.prototype, "name");
Ve([
  C()
], _e.prototype, "newId");
Ve([
  C()
], _e.prototype, "text");
Ve([
  C()
], _e.prototype, "replace");
Se("yaac-type-dialog", _e);
function Vr(i, e) {
  const t = new Set(e);
  return {
    yaac: 1,
    blocks: structuredClone(i.plan.blocks.filter((n) => t.has(n.id))),
    wires: structuredClone(i.plan.wires.filter((n) => t.has(n.from[0]) && t.has(n.to[0])))
  };
}
function ip(i) {
  try {
    const e = JSON.parse(i);
    return e && e.yaac === 1 && Array.isArray(e.blocks) && Array.isArray(e.wires) ? { ...e, blocks: bi(e.blocks) } : null;
  } catch {
    return null;
  }
}
function aa(i, e, t, n) {
  const s = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), a = e.blocks.filter((h) => i.catalog.has(h.type)).map((h) => {
    const u = i.newId(h.type, s);
    return s.add(u), o.set(h.id, u), { ...structuredClone(h), id: u, x: h.x + t, y: h.y + n };
  }), r = e.wires.filter((h) => o.has(h.from[0]) && o.has(h.to[0])).map((h) => ({ ...h, from: [o.get(h.from[0]), h.from[1]], to: [o.get(h.to[0]), h.to[1]] })), c = new ds(a, r);
  return c.label = l("Paste"), c;
}
function op(i, e, t, n) {
  const s = Vr(i, e), o = Math.min(...s.blocks.map((r) => r.x)), a = Math.min(...s.blocks.map((r) => r.y));
  for (const r of s.blocks)
    r.x -= o, r.y -= a, delete r.sheet, delete r.hand;
  return { id: n, name: t.trim(), blocks: s.blocks, wires: s.wires };
}
function ap(i, e) {
  const t = `snip_${i.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, n = new Set(e);
  let s = t;
  for (let o = 2; n.has(s); o++) s = `${t}_${o}`;
  return s;
}
const ra = 1600, rp = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0, centre: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0, centre: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0, centre: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0, centre: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], lp = 2, cp = _, hp = 2 * _, dp = 4, up = 5 * _, pp = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), la = /^(OUT_|REF_OUT_|AREA_OUT_)/;
function Xs(i, e, t, n, s = /* @__PURE__ */ new Set(), o = cp) {
  var le, be;
  const a = new Map(i.map((S) => [S.id, S])), r = (S) => {
    const N = a.get(S);
    return $e(K(t.catalog, N), N.params, N.comment);
  }, c = new Map(i.map((S) => [S.id, Xa(S, r(S.id).w)])), h = (S) => c.get(S).ext, u = (S) => Object.keys(We(K(t.catalog, a.get(S)), a.get(S).params)), d = new Map(
    i.map((S) => {
      const N = new Set(u(S.id).filter((H) => !s.has(`${S.id}.${H}`)));
      return [S.id, dh(S, K(t.catalog, S), N)];
    })
  ), p = (S) => Math.max(h(S), d.get(S)), m = new Map(i.map((S) => [S.id, []])), v = new Map(i.map((S) => [S.id, []]));
  for (const S of e)
    S.from[0] !== S.to[0] && ((le = m.get(S.to[0])) == null || le.push(S), (be = v.get(S.from[0])) == null || be.push(S));
  for (const [S, N] of m) {
    const H = u(S);
    N.sort((V, I) => H.indexOf(V.to[1]) - H.indexOf(I.to[1]));
  }
  const f = (S) => !m.get(S).length, b = new Map(i.map((S) => [S.id, []])), g = /* @__PURE__ */ new Map(), w = (S) => {
    g.set(S, 1);
    for (const N of v.get(S)) {
      const H = N.to[0];
      g.get(H) !== 1 && (b.get(S).includes(H) || b.get(S).push(H), g.has(H) || w(H));
    }
    g.set(S, 2);
  }, k = [...i].sort((S, N) => S.y - N.y || S.x - N.x);
  k.forEach((S) => f(S.id) && !g.has(S.id) && w(S.id)), k.forEach((S) => !g.has(S.id) && w(S.id));
  const $ = new Map(i.map((S) => [S.id, /* @__PURE__ */ new Set()]));
  for (const [S, N] of b) for (const H of N) $.get(H).add(S);
  const x = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Map();
  let z = 0;
  const q = (S, N) => {
    x.set(S, N);
    const H = m.get(S).filter((T) => $.get(S).has(T.from[0])), V = H.filter((T) => !x.has(T.from[0])), I = (T) => !(n.skipControl && pp.has(T.to[1]));
    let O = V.find((T) => I(T) && !f(T.from[0])) ?? V.find(I) ?? V.find((T) => !f(T.from[0]));
    O && new Set(V.slice(0, V.indexOf(O)).map((T) => T.from[0])).size >= lp && (O = V.find(I) ?? O), O && (B.set(S, O), q(O.from[0], N));
    for (const T of H) x.has(T.from[0]) || q(T.from[0], z++);
  }, de = k.filter((S) => la.test(S.type) || !v.get(S.id).length && !f(S.id));
  for (const S of de) x.has(S.id) || q(S.id, z++);
  for (const S of k) x.has(S.id) || q(S.id, z++);
  const fe = (S) => new Set(m.get(S).filter((N) => f(N.from[0])).map((N) => N.from.join("."))).size, Me = [], Ne = /* @__PURE__ */ new Set(), ye = (S) => {
    Ne.add(S), b.get(S).forEach((N) => !Ne.has(N) && ye(N)), Me.push(S);
  };
  k.forEach((S) => !Ne.has(S.id) && ye(S.id)), Me.reverse();
  const M = /* @__PURE__ */ new Map();
  if (n.centre)
    for (let S = 0; S < z; S++) {
      const N = Me.find((H) => x.get(H) === S && !f(H));
      N && fe(N) >= dp && M.set(S, N);
    }
  const E = new Set(M.values()), A = (S) => {
    const N = fe(S), H = E.has(S) ? Math.ceil((N - 1) / 2) : N - 1;
    return H >= 3 ? (H - 1) * _ + up : 0;
  }, P = (S, N) => Math.ceil((r(S).w + Math.max(n.gap, h(S) + p(N) + 30, A(N))) / _) * _, U = (S) => la.test(a.get(S).type) && !f(S), G = (S) => {
    const N = new Map(i.map((I) => [I.id, 0])), H = () => {
      for (const I of Me)
        for (const O of b.get(I)) S.has(`${I}>${O}`) || N.set(O, Math.max(N.get(O), N.get(I) + P(I, O)));
    };
    H();
    for (let I = 0; !n.ragged && I < 8; I++) {
      const O = [...new Set(N.values())].sort((j, ne) => j - ne), T = /* @__PURE__ */ new Map();
      for (let j = O.length - 1; j >= 0; j--) T.set(O[j], j + 1 < O.length && O[j + 1] - O[j] <= hp ? T.get(O[j + 1]) : O[j]);
      if (O.every((j) => T.get(j) === j)) break;
      for (const [j, ne] of N) N.set(j, T.get(ne));
      H();
    }
    const V = Math.ceil(Math.max(0, ...i.filter((I) => !U(I.id)).map((I) => N.get(I.id) + r(I.id).w + n.gap)) / _) * _;
    for (const I of i) U(I.id) && N.set(I.id, Math.max(N.get(I.id), V));
    return { x: N, width: Math.max(0, ...i.map((I) => N.get(I.id) + r(I.id).w)) };
  };
  let te = G(/* @__PURE__ */ new Set());
  if (n.wrap && te.width > ra) {
    const S = (V, I) => {
      for (const O of $.get(V)) I.has(O) || (I.add(O), S(O, I));
      return I;
    }, N = /* @__PURE__ */ new Map();
    for (let V = 0; V < z; V++) {
      const I = /* @__PURE__ */ new Set();
      for (const j of i) x.get(j.id) === V && S(j.id, I);
      const O = /* @__PURE__ */ new Set([V, ...[...I].filter((j) => !f(j)).map((j) => x.get(j))]), T = [];
      for (const [j, ne] of b) for (const Q of ne) O.has(x.get(j)) && !O.has(x.get(Q)) && T.push(`${j}>${Q}`);
      T.length && N.set([...O].sort().join(","), T);
    }
    const H = /* @__PURE__ */ new Set();
    for (let V = 0; V < 6 && te.width > ra; V++) {
      let I = null;
      for (const O of N.values()) {
        if (O.every((ne) => H.has(ne))) continue;
        const T = /* @__PURE__ */ new Set([...H, ...O]);
        if (i.some((ne) => $.get(ne.id).size && [...$.get(ne.id)].every((Q) => T.has(`${Q}>${ne.id}`)))) continue;
        const j = G(T);
        (!I || j.width < I.c.width) && (I = { links: O, c: j });
      }
      if (!I || I.c.width > te.width * 0.9) break;
      I.links.forEach((O) => H.add(O)), te = I.c;
    }
  }
  const Z = te.x, ae = (S, N, H) => {
    var V;
    return ((V = pe({ ...a.get(S), x: 0, y: 0 }, K(t.catalog, a.get(S))).find((I) => I.dir === N && I.name === H)) == null ? void 0 : V.y) ?? 0;
  }, re = (S) => {
    const N = /* @__PURE__ */ new Map(), H = [];
    let V = 0;
    for (let I = 0; I < z; I++) {
      const O = Me.filter((W) => x.get(W) === I);
      if (!O.length) continue;
      const T = /* @__PURE__ */ new Map();
      for (const W of O) {
        const ee = B.get(W);
        T.set(W, ee && T.has(ee.from[0]) ? T.get(ee.from[0]) + ae(ee.from[0], "out", ee.from[1]) - ae(W, "in", ee.to[1]) : 0);
      }
      for (const W of O) {
        let ee = 0;
        for (const Ye of m.get(W)) {
          const dt = Ye.from[0];
          if (Ye === B.get(W) || !T.has(dt) || dt === W) continue;
          const Jr = Z.get(dt) + r(dt).w, Zr = Z.get(W), Es = O.filter((je) => je !== dt && je !== W && Z.get(je) < Zr && Z.get(je) + r(je).w > Jr);
          if (!Es.length) continue;
          const As = T.get(W) + ae(W, "in", Ye.to[1]), Yr = Es.map((je) => T.get(je) - 16), Ji = Es.map((je) => T.get(je) + r(je).h + c.get(je).h);
          As > Math.min(...Yr) && As < Math.max(...Ji) && (ee = Math.max(ee, Math.max(...Ji) + Y - As));
        }
        if (!ee) continue;
        ee = Math.ceil(ee / _) * _;
        const Ie = /* @__PURE__ */ new Set([W]);
        for (const Ye of O) {
          const dt = B.get(Ye);
          dt && Ie.has(dt.from[0]) && Ie.add(Ye);
        }
        for (const Ye of Ie) T.set(Ye, T.get(Ye) + ee);
      }
      const j = S.get(I) ?? 0;
      if (j)
        for (const W of O) f(W) || T.set(W, T.get(W) + j);
      const ne = Math.min(...T.values()), Q = O.map((W) => {
        const ee = r(W);
        return { id: W, x: Z.get(W) - p(W), dy: T.get(W) - ne, w: ee.w + p(W) + h(W), h: ee.h + c.get(W).h };
      }), he = O.length === 1 && f(O[0]) ? O : [], me = (W) => Q.some(
        (ee) => H.some((Ie) => ee.x < Ie.x + Ie.w + 30 && Ie.x < ee.x + ee.w + 30 && W + ee.dy < Ie.y + Ie.h + (Ie.src && he.length ? Math.min(o, n.vgap) : n.vgap) && Ie.y < W + ee.dy + ee.h)
      );
      let De = V;
      const Ms = (W, ee) => N.get(ee).x - (Z.get(W) + r(W).w) <= P(W, ee), Fe = he.flatMap((W) => v.get(W).filter((ee) => N.has(ee.to[0]) && !E.has(ee.to[0]) && Ms(W, ee.to[0])).map((ee) => ({ id: W, w: ee })))[0], qt = Fe && N.get(Fe.w.to[0]).y + ae(Fe.w.to[0], "in", Fe.w.to[1]) - ae(Fe.id, "out", Fe.w.from[1]) - (T.get(Fe.id) - ne);
      if (qt !== void 0 && qt >= V && !me(qt)) De = qt;
      else for (; me(De); ) De += _;
      for (const W of Q)
        N.set(W.id, { x: W.x + p(W.id), y: De + W.dy }), H.push({ x: W.x, y: De + W.dy - 16, w: W.w, h: W.h + 16, src: f(W.id) });
      V = De;
    }
    return N;
  };
  let ge = re(/* @__PURE__ */ new Map());
  const ve = /* @__PURE__ */ new Map();
  for (const [S, N] of M) {
    const H = ge.get(N), V = m.get(N).filter((O) => f(O.from[0]) && ge.has(O.from[0])).map((O) => ge.get(O.from[0]).y + ae(O.from[0], "out", O.from[1]) - H.y - ae(N, "in", O.to[1])).sort((O, T) => O - T), I = Math.round(V[V.length >> 1] / _) * _;
    I >= _ && ve.set(S, I);
  }
  return ve.size && (ge = re(ve)), ge;
}
function fp(i, e, t, n) {
  const s = new Map(i.map((u) => [u.id, { ...u, ...n.get(u.id) ?? {} }])), o = [];
  let a = 0, r = 0, c = 0;
  for (const u of e) {
    const d = s.get(u.from[0]), p = s.get(u.to[0]);
    if (!d || !p) continue;
    const m = pe(d, K(t.catalog, d)).find((f) => f.dir === "out" && f.name === u.from[1]), v = pe(p, K(t.catalog, p)).find((f) => f.dir === "in" && f.name === u.to[1]);
    !m || !v || (o.push({ x1: m.x, y1: m.y, x2: v.x, y2: v.y }), a += Math.abs(v.x - m.x) + Math.abs(v.y - m.y), Math.abs(v.y - m.y) > 1 && r++, v.x < m.x && c++);
  }
  let h = 0;
  for (let u = 0; u < o.length; u++)
    for (let d = u + 1; d < o.length; d++) {
      const p = o[u], m = o[d];
      Math.min(p.x2, m.x2) - Math.max(p.x1, m.x1) > 0 && (p.y1 - m.y1) * (p.y2 - m.y2) < 0 && h++;
    }
  return h * 1e3 + c * 500 + r * 40 + a / 10;
}
function ca(i, e, t, n = [], s) {
  const o = i.filter((g) => g.type !== kt);
  if (o.length < 2) return [];
  const a = new Set(o.map((g) => g.id)), r = new Map(o.map((g) => [g.id, g])), c = e.filter((g) => a.has(g.from[0]) && a.has(g.to[0])), h = (s == null ? void 0 : s.x) ?? Math.min(...i.map((g) => g.x)), u = i.filter((g) => g.type === kt).sort((g, w) => g.y - w.y || g.x - w.x), d = /* @__PURE__ */ new Map();
  let p = (s == null ? void 0 : s.y) ?? Math.min(...i.map((g) => g.y));
  for (const g of u)
    d.set(g.id, { x: se(h, _), y: se(p, _) }), p += $e(K(t.catalog, g), g.params, g.comment).h + 2 * Y;
  u.length && (p += 2 * Y), p = Math.ceil((p - Y) / _) * _ + Y;
  const m = new Set(e.map((g) => `${g.to[0]}.${g.to[1]}`)), v = /* @__PURE__ */ new Set(), f = [], b = (g) => new Map([...g].map(([w, k]) => [w, ss(r.get(w), k.x + h, k.y + p, t)]));
  for (const g of rp) {
    let w = b(Xs(o, c, t, g, m));
    const k = Fr(w);
    if (v.has(k)) continue;
    v.add(k);
    let $;
    f.push({
      name: g.name,
      result: () => {
        if (!$) {
          const x = u.map((z) => ({ ...z, ...d.get(z.id) }));
          let B = Js(w, o, c, t, x);
          if (B) {
            const z = b(Xs(o, c, t, g, m, g.vgap)), q = Js(z, o, c, t, x);
            q < B && ([w, B] = [z, q]);
          }
          if (B) {
            const z = b(Xs(o, c, t, { ...g, ragged: !0 }, m)), q = Js(z, o, c, t, x);
            q < B && ([w, B] = [z, q]);
          }
          for (const [z, q] of d) w.set(z, q);
          n.length && gp(w, i, n, t), $ = { name: g.name, pos: w, score: fp(o, c, t, w), left: B };
        }
        return $;
      }
    });
  }
  return f;
}
function ha(i, e) {
  if (!i.length || !i[0].result().left) return i;
  const t = i.filter((s) => e <= 60 || !s.name.endsWith("compact"));
  let n = t[0];
  for (const s of t)
    if (s.result().left < n.result().left && (n = s), !n.result().left) break;
  return [n, ...i.filter((s) => s !== n)];
}
const Fr = (i) => [...i].map(([e, t]) => `${e}:${t.x},${t.y}`).join(";"), Bt = 2 * _;
function mp(i) {
  return { x: Math.ceil((i.x + Bt) / _) * _, y: i.y + Ua + _ };
}
function yp(i, e, t, n) {
  const s = e.flatMap((r) => {
    const c = t.get(r.id);
    if (!c) return [];
    const h = { ...r, ...c }, u = K(n.catalog, r);
    return [st(h, u), ...Un(h, u)].filter((d) => !!d);
  });
  if (!s.length) return { width: i.params.width, height: i.params.height };
  const o = Math.max(...s.map((r) => r.x + r.w)) + Bt, a = Math.max(...s.map((r) => r.y + r.h)) + Bt;
  return {
    width: Math.max(80, Math.ceil((o - i.x) / _) * _),
    height: Math.max(60, Math.ceil((a - i.y) / _) * _)
  };
}
function gp(i, e, t, n) {
  const s = (c) => {
    const h = K(n.catalog, c);
    return [st(c, h), ...Un(c, h)].filter((u) => !!u);
  }, o = e.flatMap((c) => i.has(c.id) ? s({ ...c, ...i.get(c.id) }) : []).map((c) => ({ x: c.x - Bt, y: c.y - Bt, w: c.w + 2 * Bt, h: c.h + 2 * Bt })), a = t.flatMap(s);
  if (!o.length || !a.length) return;
  const r = (c, h) => !o.some((u) => a.some((d) => sr({ ...u, x: u.x + c, y: u.y + h }, d)));
  for (let c = 0; c < 400; c++) {
    let h = null;
    for (let u = -c; u <= c; u++)
      for (const [d, p] of [[u, -c], [u, c], [-c, u], [c, u]])
        h && Math.hypot(d, p) >= Math.hypot(...h) || r(d * _, p * _) && (h = [d, p]);
    if (h) {
      for (const u of i.values())
        u.x += h[0] * _, u.y += h[1] * _;
      return;
    }
  }
}
function ss(i, e, t, n) {
  const s = pe({ ...i, x: 0, y: 0 }, K(n.catalog, i))[0], o = s ? (s.y % _ + _) % _ : 0;
  return { x: se(e, _), y: se(t + o, _) - o };
}
function vp(i, e, t, n, s = []) {
  const o = new Map([...s, ...e].map((d) => [d.id, { ...d, ...i.get(d.id) }])), a = [], r = [];
  for (const d of t) {
    const p = o.get(d.from[0]), m = o.get(d.to[0]), v = p && pe(p, K(n.catalog, p)).find((b) => b.dir === "out" && b.name === d.from[1]), f = m && pe(m, K(n.catalog, m)).find((b) => b.dir === "in" && b.name === d.to[1]);
    v && f && (a.push({ a: v, b: f, net: `${d.from[0]}.${d.from[1]}` }), r.push([d.from[0], d.to[0]]));
  }
  const c = [...o.values()].flatMap((d) => Qa(d, K(n.catalog, d))), h = [...o.values()].map((d) => ({ id: d.id, r: { x: d.x, y: d.y, ...$e(K(n.catalog, d), d.params, d.comment) } })), u = [...o.values()].flatMap(
    (d) => Un(d, K(n.catalog, d)).flatMap((p) => p ? [{ id: d.id, r: p }] : [])
  );
  return { routes: tr(a, void 0, c).routes, nets: a.map((d) => d.net), ends: r, bodies: h, texts: u };
}
function Xn(i, e, t, n, s = []) {
  const { routes: o, nets: a, ends: r, bodies: c, texts: h } = vp(i, e, t, n, s), u = new Map(c.map((f) => [f.id, f.r])), d = [], p = (f) => {
    const b = o[f.n], [g, w] = r[f.n], k = b[0].y === f.c ? g : b[b.length - 1].y === f.c ? w : void 0;
    return k === void 0 ? void 0 : u.get(k);
  }, m = (f, b, g, w) => {
    if (f.dir === "v") {
      const [B, z] = [b.x + 0.5, Math.min(f.c, b.x) - 0.5];
      return { axis: "x", at: f.c, from: g ? B : z, why: w, alt: { axis: "x", at: f.c, from: g ? z : B, why: w } };
    }
    const k = p(f), $ = Math.min(f.c, b.y), x = (B) => {
      const z = k.x > b.x === B, q = b.x + (z === B ? 0.5 : -0.5);
      return z ? [q, 1 / 0] : [-1 / 0, q];
    };
    return g ? !k || k.y > b.y + 0.5 ? { axis: "y", at: f.c, from: b.y + 0.5, why: w } : k.y < b.y - 0.5 ? { axis: "y", at: f.c, from: b.y - 0.5, why: w } : { axis: "y", at: f.c, from: k.y - 0.5, xr: x(!0), why: w } : !k || k.y < $ - 0.5 ? { axis: "y", at: f.c, from: $ - 0.5, why: w } : k.y > b.y + 0.5 ? { axis: "y", at: f.c, from: b.y + 0.5, why: w } : { axis: "y", at: f.c, from: b.y - 0.5, xr: x(!1), why: w };
  }, v = (f, b) => f.dir === "h" ? f.c > b.y + b.h / 2 : f.c > b.x + b.w / 2;
  for (const f of yc(o, a, r, c, _)) d.push(m(f, f.r, v(f, f.r), `near ${f.id}`));
  for (const f of gc(o, h)) {
    const b = u.get(f.id);
    d.push(m(f, b, f.dir === "h" ? f.r.y >= b.y + b.h - 0.5 : v(f, b), `text ${f.id}`));
  }
  d.push(...bp(o, a));
  for (const f of vc(o)) d.push({ axis: f.dir === "h" ? "y" : "x", at: f.c, from: f.c - 0.5, why: "off raster" });
  if (!d.length)
    for (const f of wc(o, a)) {
      const b = Math.min(f.corner, f.x) - 0.5;
      d.push({ axis: "x", at: b, from: b, cosmetic: !0, why: "tight" });
    }
  return d;
}
function bp(i, e) {
  const t = (s) => `${s.dir}${s.c}|${s.lo}|${s.hi}`, n = new Set(wo(i, e).map(t));
  return wo(i, e, _).map((s) => {
    const o = s.dir === "v" ? s.c : s.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: n.has(t(s)) || void 0 };
  });
}
const Jn = (i) => i.length + 1e3 * i.filter((e) => e.hard).length, wp = 60, xp = 10;
function Js(i, e, t, n, s = []) {
  let o = 3;
  const a = (m) => `${m.axis}|${m.from}|${m.xr ?? ""}`, r = (m) => `${m.why}|${m.axis}`, c = /* @__PURE__ */ new Set(), h = (m) => new Map([...m].map(([v, f]) => [v, { ...f }])), u = /* @__PURE__ */ new Set();
  let d = { n: 1 / 0, pos: h(i), first: "", kind: "" }, p = 0;
  for (let m = 0; m < wp; m++) {
    const v = (x) => [...i.values()].some((B) => B[x.axis] > x.from && (!x.xr || B.x > x.xr[0] && B.x < x.xr[1])), f = Xn(i, e, t, n, s).filter((x) => !u.has(a(x)) && (v(x) || x.alt && v(x.alt))), b = f.filter((x) => x.axis === "y").sort((x, B) => x.at - B.at), g = f.filter((x) => x.axis === "x").sort((x, B) => x.at - B.at), w = f.filter((x) => x.hard).sort((x, B) => x.at - B.at)[0] ?? b[0] ?? g[0];
    if (!w) return u.size ? Jn(Xn(i, e, t, n, s)) : 0;
    const k = f.length + 1e3 * f.filter((x) => x.hard).length;
    if (w.cosmetic && o-- <= 0) {
      if (d.n >= k) return Jn(f);
      for (const [x, B] of d.pos) i.set(x, B);
      return Jn(Xn(i, e, t, n, s));
    }
    const $ = w.alt && c.has(r(w)) ? w.alt : w;
    if (k < d.n)
      d = { n: k, pos: h(i), first: a(w), kind: w.alt && !c.has(r(w)) ? r(w) : "" }, p = 0;
    else if (++p >= xp) {
      for (const [x, B] of d.pos) i.set(x, { ...B });
      d.kind ? c.add(d.kind) : u.add(d.first), d = { n: 1 / 0, pos: h(i), first: "", kind: "" }, p = 0;
      continue;
    }
    for (const x of i.values()) x[$.axis] > $.from && (!$.xr || x.x > $.xr[0] && x.x < $.xr[1]) && (x[$.axis] += _);
  }
  if (d.n < 1 / 0) for (const [m, v] of d.pos) i.set(m, v);
  return Jn(Xn(i, e, t, n, s));
}
const Zn = ["x", "y", "xa", "xb"];
class kp {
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
      if (!(!this.pos.has(t.from[0]) || !this.pos.has(t.to[0])) && Zn.some((n) => t[n] !== void 0)) {
        this.prevWires.set(t, Object.fromEntries(Zn.map((n) => [n, t[n]])));
        for (const n of Zn) delete t[n];
      }
  }
  undo(e) {
    for (const [t, n] of this.prev) {
      const s = e.block(t);
      s && Object.assign(s, n);
    }
    for (const [t, n] of this.prevWires) for (const s of Zn) n[s] !== void 0 && (t[s] = n[s]);
  }
}
class da {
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
const ua = 0.2, pa = 4;
class $p {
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
    this.scale = Math.min(pa, Math.max(ua, this.scale * t)), this.x = e.x - n.x * this.scale, this.y = e.y - n.y * this.scale;
  }
  /**
   * Fit a world rectangle into a screen area with a margin. With ``minScale`` (small screens) the
   * zoom does not drop below it: the plan is shown readable from its top-left corner (the axis
   * that fits stays centred) and the rest is reached by panning. Returns whether the plan is
   * shown cut (false = the whole plan is visible).
   */
  fit(e, t, n, s = 40, o = 0) {
    if (e.w <= 0 || e.h <= 0)
      return this.x = s - e.x, this.y = s - e.y, this.scale = 1, !1;
    const a = (t - 2 * s) / e.w, r = (n - 2 * s) / e.h, c = Math.min(a, r), h = c < o, u = h ? Math.min(1, Math.max(o, Math.max(a, r))) : c;
    this.scale = Math.min(pa, Math.max(ua, Math.min(u, 1.5)));
    const d = (p, m, v) => v * this.scale <= p - 2 * s || !h ? (p - v * this.scale) / 2 - m * this.scale : s - m * this.scale;
    return this.x = d(t, e.x, e.w), this.y = d(n, e.y, e.h), h && (e.w * this.scale > t - 2 * s + 0.5 || e.h * this.scale > n - 2 * s + 0.5);
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const Sp = 14, Mp = 2 * Y;
class pt {
  constructor(e, t) {
    this.selection = new da(), this.wireSelection = new da(), this.hint = "", this.quickAdd = null, this.armed = null, this.tapWiring = !1, this.snapPx = Sp, this.viewport = new $p(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.viewListeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new th(e, t), this.history = new ih(this.model), this.sheet = Ue(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), Ue(this.model.plan).some((n) => n.id === this.sheet) || (this.sheet = Ue(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((n) => n.id)), this.wireSelection.prune(this.model.plan.wires.map(He)), this.emit();
    });
  }
  /**
   * Change notification. With ``view`` false the listener skips view-only changes (pan, zoom and
   * the previews of a running gesture): only the canvas draws those, many times per second.
   */
  onChange(e, t = !0) {
    return this.listeners.add(e), t && this.viewListeners.add(e), () => {
      this.listeners.delete(e), this.viewListeners.delete(e);
    };
  }
  emit() {
    for (const e of this.listeners) e();
  }
  emitView() {
    for (const e of this.viewListeners) e();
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
    return $o(t.x, t.y, n.x, n.y);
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
    return e.blocks.filter((t) => Re(e, t) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const e = new Set(this.blocks.map((t) => t.id));
    return this.model.plan.wires.filter((t) => e.has(t.from[0]) && e.has(t.to[0]));
  }
  /** Collapsed areas on the current sheet: hidden blocks, stand-ins, port mapping (cached). */
  get view() {
    const e = `${this.model.version}|${this.sheet}`;
    return (e !== this.viewKey || !this.viewCache) && (this.viewCache = Gu(this.blocks, this.model.catalog), this.viewKey = e), this.viewCache;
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
    return this.view.real.get(on(e, t, n)) ?? { id: e, port: t };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(e, t, n, s) {
    var h;
    const o = this.view, a = o.shown.get(on(e, t, n)) ?? (o.hidden.has(e) ? null : { id: e, port: t });
    if (!a) return null;
    let r = ((h = o.stand.get(a.id)) == null ? void 0 : h.block) ?? this.model.block(a.id);
    if (!r) return null;
    s != null && s.ids.has(a.id) && (r = { ...r, x: r.x + s.dx, y: r.y + s.dy });
    const c = pe(r, this.entryOf(r)).find((u) => u.dir === n && u.name === a.port);
    return c ? { ...c, id: e, name: t } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(e) {
    const t = [];
    for (const n of this.shownBlocks)
      for (const s of pe(n, this.entryOf(n))) {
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
      if (!Oe(t)) continue;
      const s = n.stale ? this.typeBase.get(t) ?? n : n;
      this.typeBase.set(t, s);
      const o = eh(s, this.model.plan, e);
      (o.stale ?? []).join() !== (n.stale ?? []).join() && e.set(t, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(e) {
    const t = this.model.block(e);
    if ((t == null ? void 0 : t.type) !== ie) return;
    const n = { ...t.params, collapsed: !_n(t) }, s = new Pn(e, { params: n });
    s.label = _n(t) ? l("Expand area") : l("Collapse area"), this.history.run(s), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return Ra(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return Ue(this.model.plan);
  }
  /** Show another sheet (selection is cleared). */
  setSheet(e) {
    e === this.sheet || !this.sheets.some((t) => t.id === e) || (this.sheet = e, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit());
  }
  posKey(e) {
    return e.map((t) => {
      const n = this.model.block(t);
      return `${t}:${n == null ? void 0 : n.x},${n == null ? void 0 : n.y}` + ((n == null ? void 0 : n.type) === ie ? `,${n.params.width}x${n.params.height}${_n(n) ? "c" : ""}` : "");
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
    const e = this.blocks.filter((m) => m.type !== ie && this.selection.has(m.id)), t = this.blocks.filter((m) => m.type === ie && this.selection.has(m.id)), n = Ss(this.blocks, this.model.catalog);
    let s, o;
    if (e.length >= 2) {
      const m = this.blocks.filter((v) => v.type !== ie && !this.selection.has(v.id));
      s = e.map((v) => v.id), o = () => this.groupVariants(e, m);
    } else t.length ? (s = [...t.map((m) => m.id), ...dn(this.blocks, this.model.catalog, t.map((m) => m.id))], o = () => this.areasArranged(t, n)) : (s = this.blocks.map((m) => m.id), o = () => this.areasArranged([void 0], n));
    let a = this.arrangeState;
    if (!a || a.key !== this.posKey(s)) {
      const m = o();
      if (!m.length) return null;
      a = { key: "", variants: m, i: -1, shown: /* @__PURE__ */ new Map() };
    }
    const r = (m, v) => (a.shown.get(v) ?? m) !== m;
    let c = a.variants[(a.i + 1) % a.variants.length], h = c.result();
    for (; a.variants.length > 1 && a.i + 1 < a.variants.length && r(c, h.key); )
      a.variants.splice(a.i + 1, 1), c = a.variants[(a.i + 1) % a.variants.length], h = c.result();
    a.i = (a.i + 1) % a.variants.length, a.shown.set(h.key, c);
    const u = l("Arrange ({name})", { name: l(h.name) }), d = [];
    for (const [m, v] of h.sizes) {
      const f = this.model.block(m);
      f && (f.params.width !== v.width || f.params.height !== v.height) && d.push(new Pn(m, { params: { ...f.params, ...v } }));
    }
    const p = new kp(h.pos, u);
    return this.history.run(d.length ? new en([p, ...d], u) : p), a.key = this.posKey(s), this.arrangeState = a, { name: h.name, i: a.i, n: a.variants.length };
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(e, t) {
    return ha(ca(e, this.wires, this.model, t), e.length).map((n) => {
      let s;
      return {
        result: () => {
          if (!s) {
            const o = n.result().pos;
            s = { name: n.name, pos: o, sizes: /* @__PURE__ */ new Map(), key: fa(o, /* @__PURE__ */ new Map()) };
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
    return Array.from({ length: s }, (o, a) => {
      let r;
      return {
        result: () => {
          if (!r) {
            const c = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
            for (const u of n) {
              const d = u[a % u.length].result();
              d.pos.forEach((p, m) => c.set(m, p)), d.sizes.forEach((p, m) => h.set(m, p));
            }
            r = { name: n[0][a % n[0].length].name, pos: c, sizes: h, key: fa(c, h) };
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
  areaVariants(e, t) {
    const n = this.model.catalog, s = (g) => t.get(g.id) === (e == null ? void 0 : e.id), o = this.blocks.filter((g) => g.type !== ie && s(g)), a = this.blocks.filter((g) => g.type === ie && s(g)), r = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
    for (const g of a) {
      if (_n(g)) {
        const { w: k, h: $ } = Ln(g.params);
        c.set(g.id, { width: k, height: $ });
        continue;
      }
      const w = this.areaVariants(g, t)[0].result();
      w.pos.forEach((k, $) => r.set($, k)), w.sizes.forEach((k, $) => c.set($, k));
    }
    const h = /* @__PURE__ */ new Map();
    for (const g of a) for (const w of dn(this.blocks, n, [g.id])) h.set(w, g.id);
    const u = new Map(n), d = a.map((g) => {
      const w = this.blocks.filter((x) => t.get(x.id) === g.id && ($t.test(x.type) || St.test(x.type))).map((x) => ({ ...x, ...r.get(x.id) })), k = this.view.stand.get(g.id), $ = k ? { ...k, entry: { ...k.entry, box: { ...k.entry.box, h: Math.max(k.entry.box.h, c.get(g.id).height) } } } : Xu(g, c.get(g.id), w, n);
      return u.set($.entry.type, $.entry), $.block;
    }), p = (g, w) => {
      var k;
      return w.test(((k = this.model.block(g)) == null ? void 0 : k.type) ?? "") && t.get(g) === h.get(g) ? g : "";
    }, m = [];
    for (const g of this.wires) {
      const w = h.get(g.from[0]), k = h.get(g.to[0]);
      w && w === k || m.push({ ...g, from: w ? [w, p(g.from[0], St)] : g.from, to: k ? [k, p(g.to[0], $t)] : g.to });
    }
    const v = (g) => {
      const w = /* @__PURE__ */ new Map();
      for (const $ of o) {
        const x = (g == null ? void 0 : g.get($.id)) ?? $;
        w.set($.id, { x: x.x, y: x.y });
      }
      for (const $ of a) {
        const x = (g == null ? void 0 : g.get($.id)) ?? $, B = x.x - $.x, z = x.y - $.y;
        w.set($.id, { x: $.x + B, y: $.y + z });
        for (const [q, de] of h) {
          if (de !== $.id) continue;
          const fe = r.get(q) ?? this.model.block(q);
          w.set(q, { x: fe.x + B, y: fe.y + z });
        }
      }
      const k = new Map(c);
      if (e) {
        const $ = a.map((x) => ({ ...x, params: { ...x.params, ...c.get(x.id) } }));
        k.set(e.id, yp(e, [...o, ...$], w, this.model));
      }
      return { pos: w, sizes: k };
    }, f = [...o, ...d], b = ha(ca(f, m, { catalog: u }, [], e && mp(e)), f.length);
    return b.length ? b.map((g) => {
      let w;
      return { name: g.name, result: () => w ?? (w = v(g.result().pos)) };
    }) : [{ name: "Signal flow", result: () => v() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var n;
    const e = this.model.plan, t = e.blocks.filter((s) => s.sheet !== Re(e, s));
    (n = e.sheets) != null && n.length || this.history.run(new Kt(this.sheets)), t.length && this.history.run(new po(t.map((s) => s.id), this.sheets[0].id));
  }
  addSheet(e) {
    this.pinSheets();
    const t = jl(this.model.plan), n = [...this.sheets, { id: t, name: e || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new Kt(n, l("Add sheet"))), this.setSheet(t), t;
  }
  renameSheet(e, t) {
    var s;
    const n = t.trim();
    return !n || ((s = this.sheets.find((o) => o.id === e)) == null ? void 0 : s.name) === n ? !1 : (this.history.run(new Kt(this.sheets.map((o) => o.id === e ? { ...o, name: n } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(e) {
    var s;
    const t = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (t.blocks.some((o) => Re(t, o) === e)) return l("Sheet is not empty");
    const n = this.sheets[0].id;
    return this.history.run(new Kt(this.sheets.filter((o) => o.id !== e), l("Delete sheet"))), this.sheet === e && this.setSheet(((s = this.sheets[0]) == null ? void 0 : s.id) ?? n), null;
  }
  /** Switch a sheet off (its blocks stop) or back on: one undo step; false if unchanged. */
  setSheetOn(e, t) {
    return this.setSheetsOn({ [e]: t });
  }
  /** Switch several sheets (id -> on) in one undo step; false if nothing changes. */
  setSheetsOn(e) {
    let t = this.sheets;
    const n = t.filter((o) => o.id in e && et(o) !== e[o.id]);
    if (!n.length) return !1;
    for (const o of n) t = Dl(t, o.id, e[o.id]);
    const s = n.length > 1 ? l("Switch sheets on/off") : e[n[0].id] ? l("Switch sheet on") : l("Switch sheet off");
    return this.history.run(new Kt(t, s)), !0;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(e, t) {
    const n = [...this.sheets], s = n.findIndex((a) => a.id === e), o = s + t;
    s < 0 || o < 0 || o >= n.length || ([n[s], n[o]] = [n[o], n[s]], this.pinSheets(), this.history.run(new Kt(n, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  moveSelectionToSheet(e) {
    const t = new Set(this.selection.list());
    if (!t.size || e === this.sheet) return null;
    const n = Hl(this.model.plan, t, e);
    return n.length ? l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: n.length }) : (this.pinSheets(), this.history.run(new po([...t], e)), this.setSheet(e), this.selection.set([...t]), this.emit(), null);
  }
  placeOnSheet(e) {
    var t;
    if ((t = this.model.plan.sheets) != null && t.length) for (const n of e) n.sheet = this.sheet;
  }
  layout() {
    const e = this.gesture, t = this.dragOffset, n = this.detachedWire, s = e.kind === "bus" ? e : null, o = e.kind === "lane" ? e : null, a = e.kind === "side" ? e : null, r = [
      this.model.version,
      t ? `${[...t.ids].join(",")}:${t.dx}:${t.dy}` : "",
      n ? He(n) : "",
      s ? `${s.net}:${s.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      a ? `${a.key}:${a.side}:${a.x}` : "",
      this.sheet
    ].join("|");
    if (r === this.layoutKey) return this.layoutCache;
    const c = (v) => t != null && t.ids.has(v.id) ? { ...v, x: v.x + t.dx, y: v.y + t.dy } : v, h = [];
    for (const v of this.wires) {
      if (n && bt(v, n)) continue;
      const f = this.shownPort(v.from[0], v.from[1], "out", t), b = this.shownPort(v.to[0], v.to[1], "in", t);
      if (!f || !b) continue;
      const g = ln(v.from);
      h.push({
        wire: v,
        key: He(v),
        net: g,
        type: Je(this.model, v.from[0], v.from[1], "out"),
        from: f,
        a: f,
        b,
        x: s && s.net === g ? s.x : v.x,
        y: o && o.key === He(v) ? o.y : v.y,
        xa: a && a.side === "a" && a.key === He(v) ? a.x : v.xa,
        xb: a && a.side === "b" && a.key === He(v) ? a.x : v.xb
      });
    }
    const u = this.shownBlocks.flatMap((v) => Qa(c(v), this.entryOf(v))), { routes: d, junctions: p } = tr(h, void 0, u), m = new Map(h.map((v) => [v.net, v.type]));
    return this.layoutKey = r, this.layoutCache = {
      lines: h.map(({ wire: v, key: f, net: b, type: g, from: w }, k) => ({ wire: v, key: f, net: b, type: g, from: w, pts: d[k] })),
      junctions: p.map((v) => ({ ...v, type: m.get(v.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const e = this.gesture, t = this.armed;
    if (t && e.kind !== "wire") {
      const o = Je(this.model, t.id, t.name, t.dir);
      return { a: t, b: t, type: o, ok: !1, targets: this.candidates({ kind: "wire", fixed: t, start: { x: 0, y: 0 }, cursor: { x: 0, y: 0 }, moved: !1 }) };
    }
    if (e.kind !== "wire" || !e.moved) return null;
    const n = this.wireTarget(e), s = n ? Fn(this.model, e.fixed, n.port, e.detached) : null;
    return {
      a: e.anchor ?? e.fixed,
      b: (n == null ? void 0 : n.at) ?? this.viewport.toWorld(e.cursor),
      type: Je(this.model, e.fixed.id, e.fixed.name, e.fixed.dir),
      ok: !!(s != null && s.ok),
      reason: s && !s.ok ? s.reason : void 0,
      targets: this.candidates(e)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(e) {
    const t = e.fixed.dir === "out" ? "in" : "out", n = this.viewport.toWorld(e.cursor), s = this.snapPx / this.viewport.scale;
    let o = null, a = s;
    for (const h of this.shownPorts(t)) {
      const u = Math.hypot(h.x - n.x, h.y - n.y);
      u <= a && (a = u, o = h);
    }
    if (o) return { port: o, at: o };
    if (t !== "out") return null;
    let r = null, c = s / 2;
    for (const h of this.layout().lines) {
      const { d: u, q: d } = xo(n, h.pts);
      u <= c && (c = u, r = { port: h.from, at: d });
    }
    return r;
  }
  candidates(e) {
    const t = e.fixed.dir === "out" ? "in" : "out", n = [];
    for (const s of this.shownPorts(t)) n.push({ ...s, ok: Fn(this.model, e.fixed, s, e.detached).ok });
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
    if (this.hint = "", this.quickAdd = null, e.kind !== "port" && !n.pan && (this.armed = null), n.pan) {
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
      const o = this.sideHandles().find((a) => a.key === e.key && a.side === e.side);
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
        const { w: a, h: r } = Ln(o.params);
        this.gesture = { kind: "resize", id: o.id, start: t, w0: a, h0: r, w: a, h: r };
      }
      this.emit();
      return;
    }
    if (e.kind === "junction") {
      const o = this.layout().junctions.find((a) => a.net === e.net);
      o && (this.gesture = { kind: "bus", net: e.net, start: t, x0: o.x, x: o.x }), this.emit();
      return;
    }
    if (s || this.wireSelection.clear(), e.kind === "block") {
      if (this.selection.click(e.id, s), this.selection.has(e.id)) {
        const o = this.selection.list(), a = [...dn(this.blocks, this.model.catalog, o)].filter((r) => !this.selection.has(r));
        this.gesture = { kind: "move", start: t, dx: 0, dy: 0, ids: [...o, ...a], grab: e.id };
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
    const n = this.gesture, s = t.alt ? Y : _;
    if (n.kind === "pan")
      this.viewport.pan(e.x - n.last.x, e.y - n.last.y), n.last = e;
    else if (n.kind === "move") {
      const o = (e.x - n.start.x) / this.viewport.scale, a = (e.y - n.start.y) / this.viewport.scale, r = this.model.block(n.grab), c = r && !t.alt ? ss(r, r.x + o, r.y + a, this.model) : null;
      n.dx = c ? c.x - r.x : se(o), n.dy = c ? c.y - r.y : se(a);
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
    this.emitView();
  }
  pointerUp() {
    const e = this.gesture;
    if (this.gesture = { kind: "none" }, e.kind === "wire")
      this.finishWire(e);
    else if (e.kind === "bus")
      e.x !== e.x0 && this.history.run(new js(e.net, e.x));
    else if (e.kind === "lane")
      e.y !== e.y0 && this.history.run(new En(e.key, "y", e.y));
    else if (e.kind === "side")
      e.x !== e.x0 && this.history.run(new En(e.key, e.side === "a" ? "xa" : "xb", e.x));
    else if (e.kind === "resize") {
      const t = this.model.block(e.id);
      t && (e.w !== e.w0 || e.h !== e.h0) && this.updateBlock(e.id, { params: { ...t.params, width: e.w, height: e.h } });
    } else if (e.kind === "move" && (e.dx || e.dy))
      this.history.run(new No(e.ids, e.dx, e.dy));
    else if (e.kind === "marquee") {
      const t = this.viewport.toWorld(e.start), n = this.viewport.toWorld(e.end), s = $o(t.x, t.y, n.x, n.y);
      if (s.w > 0 || s.h > 0) {
        const o = new Set(this.shownBlocks.map((a) => a.id));
        this.selection.set(this.model.blocksIn(s).filter((a) => o.has(a)), e.additive);
      }
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(e, t, n, s) {
    ({ id: e, port: t } = this.realPort(e, t, n));
    const o = this.shownPort(e, t, n);
    if (!o) return;
    const a = n === "in" ? mr(this.model, e, t) : void 0;
    let r = o;
    a && (r = this.shownPort(a.from[0], a.from[1], "out") ?? r), this.gesture = { kind: "wire", fixed: r, detached: a, start: s, cursor: s, moved: !1, tapped: o }, this.hint = "", this.emit();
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: n.net, start: e.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = se(o + (t.x - e.start.x) / this.viewport.scale, _));
      return;
    }
    this.wireSelection.clear();
    const s = xo(this.viewport.toWorld(e.start), n.pts).q;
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
    return !t || !e ? !1 : (this.history.run(new js(t.net, se(t.x + e, Math.abs(e) < _ ? Y : _))), !0);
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
    return !t || !e ? !1 : (this.history.run(new En(t.key, "y", se(t.y + e, Math.abs(e) < _ ? Y : _))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(e) {
    this.model.plan.wires.some((t) => He(t) === e && t.y !== void 0) && this.history.run(new En(e, "y", void 0));
  }
  /** Grips on both vertical segments of the single selected backward wire (a = source side, b = target side). */
  sideHandles() {
    const e = this.wireSelection.list();
    if (e.length !== 1) return [];
    const t = this.layout().lines.find((s) => s.key === e[0]);
    if (!t || t.pts.length !== 6 || t.pts[2].y !== t.pts[3].y) return [];
    const n = (s, o, a) => ({ key: t.key, side: s, x: o.x, y: (o.y + a.y) / 2, len: Math.abs(a.y - o.y) });
    return [n("a", t.pts[1], t.pts[2]), n("b", t.pts[3], t.pts[4])].filter((s) => s.len >= 12);
  }
  /** Reset one vertical segment of a backward wire to its automatic position. */
  resetSide(e, t) {
    const n = t === "a" ? "xa" : "xb";
    this.model.plan.wires.some((s) => He(s) === e && s[n] !== void 0) && this.history.run(new En(e, n, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(e) {
    this.model.plan.wires.some((t) => ln(t.from) === e && t.x !== void 0) && this.history.run(new js(e, void 0));
  }
  finishWire(e) {
    if (!e.moved && this.tapWiring) return this.tapPort(e.tapped ?? e.fixed);
    if (this.armed = null, !e.moved) {
      !e.detached && e.fixed.dir === "out" && (this.quickAdd = { id: e.fixed.id, port: e.fixed.name });
      return;
    }
    const t = this.wireTarget(e);
    if (!t) {
      e.detached && this.history.run(new ft([e.detached], [], l("Delete wire")));
      return;
    }
    const n = Fn(this.model, e.fixed, t.port, e.detached);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    const s = [e.detached, n.replaces].filter((o) => !!o);
    this.history.run(new ft(s, [n.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Tap wiring: arm a port, connect it to the armed one, or open quick add on a second tap. */
  tapPort(e) {
    const t = this.armed;
    if (this.armed = null, t && t.id === e.id && t.name === e.name && t.dir === e.dir) {
      e.dir === "out" && (this.quickAdd = { id: e.id, port: e.name });
      return;
    }
    if (!t || t.dir === e.dir) {
      this.armed = e;
      return;
    }
    const n = Fn(this.model, t, e);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    this.history.run(new ft(n.replaces ? [n.replaces] : [], [n.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Drop the armed port of tap wiring. */
  disarm() {
    this.armed && (this.armed = null, this.emit());
  }
  /** Open the quick-add search at one output. */
  offerPort(e, t) {
    this.quickAdd = { id: e, port: t }, this.emit();
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(e, t) {
    return Je(this.model, e, t, "in") !== "BOOL" ? !1 : (this.history.run(new ah(e, t)), !0);
  }
  cancelGesture() {
    this.gesture = { kind: "none" }, this.emit();
  }
  /** Move the view by screen pixels (touchpad scrolling). */
  panBy(e, t) {
    this.viewport.pan(e, t), this.emitView();
  }
  wheel(e, t) {
    this.viewport.zoomAt(e, Math.exp(-t * 15e-4)), this.emitView();
  }
  /** Two-finger gesture: the view follows the finger centre and zooms around it (one update). */
  pinch(e, t, n, s) {
    this.viewport.pan(n, s), this.viewport.zoomAt(e, t), this.emitView();
  }
  /** Zoom around a screen point by a factor (toolbar buttons). */
  zoomBy(e, t) {
    this.viewport.zoomAt(t, e), this.emitView();
  }
  // -- commands --------------------------------------------------------------------
  /**
   * Quick add: a new block of ``type`` right of the output in ``quickAdd``, its first fitting input
   * wired to it (one undo step), selected; the search moves on to its output. Returns its id.
   */
  addAfter(e) {
    const t = this.quickAdd;
    this.quickAdd = null;
    const n = t && this.model.block(t.id), s = this.model.catalog.get(e), o = n && pe(n, K(this.model.catalog, n)).find((p) => p.dir === "out" && p.name === t.port), a = n && Je(this.model, n.id, t.port, "out"), r = s && a && Or(s, {}, a);
    if (!o || !s || !r) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(e, 0, 0), h = this.blocks.filter((p) => p.type !== ie).flatMap((p) => [st(p, K(this.model.catalog, p)), ...Un(p, K(this.model.catalog, p))]).filter((p) => !!p);
    Object.assign(c, Lh(c, s, r, o, $e(s, c.params), h)), this.placeOnSheet([c]);
    const u = { from: [n.id, t.port], to: [c.id, r] }, d = fr(this.model, ln(u.from));
    return d !== void 0 && (u.x = d), this.history.run(new en([new ds([c]), new ft([], [u])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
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
    return Object.assign(s, ss(s, n.x, n.y, this.model)), this.placeOnSheet([s]), this.history.run(new ds([s])), this.selection.set([s.id]), this.offerNext(s.id), this.emit(), s.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(e) {
    var s;
    const t = this.model.block(e), n = t && Object.keys(((s = K(this.model.catalog, t)) == null ? void 0 : s.outputs) ?? {})[0];
    this.quickAdd = n ? { id: e, port: n } : null;
  }
  deleteSelection() {
    const e = this.wireSelection.ids, t = this.model.plan.wires.filter((s) => e.has(He(s)));
    if (!this.selection.size && !t.length) return;
    const n = [];
    t.length && n.push(new ft(t, [], l("Delete wires"))), this.selection.size && n.push(new pr(this.selection.list())), this.history.run(n.length === 1 ? n[0] : new en(n, l("Delete"))), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(e) {
    const t = this.model.plan.wires.filter((n) => He(n) === e);
    t.length && (this.history.run(new ft(t, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(e, t, n = [], s) {
    const o = this.model.block(e);
    if (!o) return !1;
    const a = s ? _u(this.model, e, t, s) : null;
    a && (t = a.patch);
    const r = t.id !== void 0 && t.id !== e ? t.id : void 0;
    if (r !== void 0 && ur(this.model, e, r)) return !1;
    const c = (t.params === void 0 || JSON.stringify(t.params) === JSON.stringify(o.params)) && (t.comment === void 0 || t.comment === (o.comment ?? "")) && (t.expose === void 0 || JSON.stringify(t.expose) === JSON.stringify(o.expose ?? {})) && (t.hand === void 0 || JSON.stringify(t.hand) === JSON.stringify(o.hand ?? {})) && (t.retain === void 0 || t.retain === (o.retain !== !1)) && (t.neg === void 0 || JSON.stringify(t.neg) === JSON.stringify(o.neg ?? [])), h = [];
    if (c || h.push(new Pn(e, t)), a && (a.remove.length || a.add.length) && h.push(new ft(a.remove, a.add)), r !== void 0 && h.push(new sh(e, r)), n.length && h.push(new ql(n)), !h.length) return !1;
    const u = r !== void 0 && this.selection.has(e);
    return this.history.run(h.length === 1 ? h[0] : new en(h, n.length ? l("Rename reference") : l("Properties"))), u && this.selection.set([r], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(e, t, n) {
    const s = this.model.block(e);
    if (!s || (n === void 0 ? !(t in s.params) : s.params[t] === n)) return !1;
    const o = uh(this.model, e, t, n);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(e, t) {
    const n = ph(this.model, e, t);
    return n ? (this.history.run(n), !0) : !1;
  }
  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(e) {
    return JSON.stringify(sn(this.model.plan)) === JSON.stringify(e) ? !1 : (this.history.run(new Iu(e)), !0);
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(e) {
    const t = vd(ii(this.model.plan), e);
    return Object.keys(t).length && this.history.run(new bd(e)), t;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(e) {
    const t = this.model.plan, n = Object.fromEntries(Object.entries(e).filter(([s, o]) => s === "group" ? (t[s] ?? "") !== o : t[s] !== o));
    return Object.keys(n).length ? (this.history.run(new fh(n)), !0) : !1;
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
    this.selection.size && this.history.run(new No(this.selection.list(), e * Y, t * Y));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, Vr(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const e = this.copySelection();
    return e && this.deleteSelection(), e;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(e, t) {
    const n = this.viewport.toWorld(t ?? { x: 200, y: 150 }), s = aa(this.model, { blocks: e.blocks, wires: e.wires }, se(n.x), se(n.y));
    if (!s.blocks.length) return [];
    const o = s.blocks.find((c) => c.type !== ie && c.type !== kt) ?? s.blocks[0], a = ss(o, o.x, o.y, this.model);
    for (const c of s.blocks)
      c.x += a.x - o.x, c.y += a.y - o.y;
    s.label = l("Snippet “{name}”", { name: e.name }), this.placeOnSheet(s.blocks), this.history.run(s);
    const r = s.blocks.map((c) => c.id);
    return this.selection.set(r), this.emit(), r;
  }
  paste(e) {
    const t = typeof e == "string" ? ip(e) : e;
    if (!t || !t.blocks.length) return !1;
    this.pasteCount++;
    const n = Mp * this.pasteCount, s = aa(this.model, t, n, n);
    return s.blocks.length ? (this.placeOnSheet(s.blocks), this.history.run(s), this.selection.set(s.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  /** Fit this sheet into the view; ``minScale`` keeps it readable on small screens (see ``Viewport.fit``). */
  fit(e, t, n = 0) {
    const s = this.viewport.fit(this.model.bounds(new Set(this.blocks.map((o) => o.id))), e, t, 40, n);
    return this.emit(), s;
  }
}
const fa = (i, e) => Fr(i) + [...e].map(([t, n]) => `;${t}=${n.width}x${n.height}`).join("");
var Ep = Object.defineProperty, kn = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && Ep(e, t, s), s;
};
let ma = null;
function ya() {
  return ma ?? (ma = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([i, e]) => ({
    uPlot: i.default ?? i,
    css: e.default
  }))), ma;
}
const ga = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"], Ap = 0.8, Gi = class Gi extends Ce {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), ya().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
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
    const { uPlot: s, css: o } = await ya();
    if (e !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const g = document.createElement("style");
      g.textContent = o, this.renderRoot.prepend(g);
    }
    const a = id(t, this.keys), r = a.bool.filter(Boolean).length;
    let c = 0;
    const h = a.bool.map((g) => g ? c++ : -1), u = [a.x, ...a.ys.map((g, w) => a.bool[w] ? g.map((k) => k === null ? null : k * Ap + h[w]) : g)], d = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", p = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", m = { stroke: d, grid: { stroke: p, width: 1 }, ticks: { stroke: p, width: 1 } }, v = a.bool.some((g) => !g), f = {
      ...this.size(n),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, r)] } },
      axes: [
        { ...m, values: (g, w) => od(w, (g.scales.x.max ?? 0) - (g.scales.x.min ?? 0), Qi()) },
        { ...m, scale: "y", show: v, size: 50 },
        { ...m, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (g, w) => w === null ? "" : new Date(w * 1e3).toLocaleString(Qi()) },
        ...this.keys.map((g, w) => ({
          label: this.labels[g] ?? g,
          scale: a.bool[w] ? "b" : "y",
          stroke: ga[w % ga.length],
          width: 1.6,
          paths: s.paths.stepped({ align: 1 }),
          value: (k, $, x, B) => B === null ? "–" : nn(a.bool[w] ? a.ys[w][B] === null ? null : a.ys[w][B] === 1 : a.ys[w][B])
        }))
      ],
      cursor: { drag: { x: !0, y: !1 }, points: { size: 6 } },
      legend: { live: !0 },
      hooks: {
        setCursor: [
          (g) => {
            const w = g.cursor.left ?? -1;
            if (this.hovering = w >= 0, w < 0) return;
            const k = g.posToVal(w, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(
              () => this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: k }, bubbles: !0, composed: !0 }))
            );
          }
        ],
        draw: [
          (g) => {
            if (this.hovering || !this.cursor) return;
            const w = g.valToPos(this.cursor, "x", !0);
            if (w < g.bbox.left || w > g.bbox.left + g.bbox.width) return;
            const k = g.ctx;
            k.save(), k.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63", k.setLineDash([4, 3]), k.lineWidth = 1.2 * devicePixelRatio, k.beginPath(), k.moveTo(w, g.bbox.top), k.lineTo(w, g.bbox.top + g.bbox.height), k.stroke(), k.restore();
          }
        ]
      }
    };
    this.plot = new s(f, u, n), this.plot.over.addEventListener("dblclick", () => {
      var g;
      return (g = this.plot) == null ? void 0 : g.setScale("x", { min: t.t0, max: t.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? y`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? y`<div class="box"></div>` : y`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
Gi.styles = Pe`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let lt = Gi;
kn([
  R({ attribute: !1 })
], lt.prototype, "result");
kn([
  R({ attribute: !1 })
], lt.prototype, "keys");
kn([
  R({ attribute: !1 })
], lt.prototype, "labels");
kn([
  R({ type: Number })
], lt.prototype, "cursor");
kn([
  C()
], lt.prototype, "loaded");
kn([
  C()
], lt.prototype, "failed");
Se("yaac-trend", lt);
function qr(i) {
  return i.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function Ni(i, e) {
  const t = new Set(e);
  if (!t.has(i)) return i;
  for (let n = 2; ; n++) if (!t.has(`${i}_${n}`)) return `${i}_${n}`;
}
function va(i, e) {
  const t = structuredClone(i);
  return t.id = Ni(`${i.id}_copy`, e), t.name = l("{name} (copy)", { name: i.name || i.id }), t.rev = 0, t.enabled = !1, t;
}
const Bi = "yaac-plan";
function Op(i, e) {
  const t = new Map(e.map((a) => [a.id, a])), n = [], s = /* @__PURE__ */ new Set(), o = (a) => {
    for (const r of a) {
      if (!Oe(r.type)) continue;
      const c = r.type.slice(Et.length), h = t.get(c);
      !h || s.has(c) || (s.add(c), o(h.blocks), n.push(h));
    }
  };
  return o(i), n;
}
function _p(i, e = []) {
  const { rev: t, enabled: n, ...s } = structuredClone(i);
  s.blocks = Po(s.blocks);
  const o = Op(i.blocks, e).map(({ id: a, name: r, desc: c, inputs: h, outputs: u, blocks: d, wires: p }) => ({ id: a, name: r, desc: c, inputs: h, outputs: u, blocks: Po(d), wires: p }));
  return JSON.stringify({ kind: Bi, plan: s, ...o.length ? { types: o } : {} }, null, 2);
}
function Cp(i) {
  try {
    const e = JSON.parse(i);
    return (e == null ? void 0 : e.kind) !== Bi || !Array.isArray(e.types) ? [] : e.types.filter((t) => t && typeof t.id == "string" && Array.isArray(t.blocks) && Array.isArray(t.wires)).map((t) => ({ ...t, blocks: bi(t.blocks), desc: t.desc ?? "", rev: 0, inputs: t.inputs ?? [], outputs: t.outputs ?? [] }));
  } catch {
    return [];
  }
}
function ba(i, e) {
  const t = (n) => JSON.stringify([n.inputs, n.outputs, n.blocks, n.wires]);
  return t(i) === t(e);
}
function Tp(i, e, t) {
  const n = (s) => {
    for (const o of s) {
      if (!Oe(o.type)) continue;
      const a = t.get(o.type.slice(Et.length));
      a && (o.type = It(a));
    }
  };
  n(i.blocks);
  for (const s of e)
    n(s.blocks), s.id = t.get(s.id) ?? s.id;
}
function Pp(i) {
  return `yaac_${qr(i.id)}.json`;
}
function Np(i, e) {
  let t;
  try {
    t = JSON.parse(i);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const n = t, s = n && typeof n == "object" && n.kind === Bi ? n.plan : n;
  if (!s || typeof s != "object" || !Array.isArray(s.blocks) || !Array.isArray(s.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = qr(typeof s.id == "string" && s.id ? s.id : String(s.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 3 },
    ...s,
    blocks: bi(s.blocks),
    id: Ni(o, e),
    name: typeof s.name == "string" ? s.name : o,
    rev: 0,
    enabled: !1
  };
}
function Bp(i) {
  var t;
  const e = /* @__PURE__ */ new Map();
  for (const n of i) {
    const s = String(((t = n.params) == null ? void 0 : t.entity_id) ?? "").trim();
    s.includes(".") && (e.get(s) ?? e.set(s, []).get(s)).push(n.id);
  }
  return e;
}
const zp = (i) => i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function Kr(i) {
  return [...i.message ?? [], i.exception ?? ""].join(`
`);
}
function Rp(i, e) {
  const t = Bp(e);
  if (!t.size) return [];
  const n = [...t.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${zp(o)}(?![\\w])`)]), s = [];
  for (const o of i) {
    const a = Kr(o), r = n.filter(([, c]) => c.test(a)).map(([c]) => c);
    r.length && s.push({ entry: o, entities: r, blocks: [...new Set(r.flatMap((c) => t.get(c)))] });
  }
  return s.sort((o, a) => a.entry.timestamp - o.entry.timestamp);
}
function Lp(i, e) {
  return i.filter((t) => t.entry.timestamp > e).length;
}
function Dp(i) {
  const e = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let t = "";
  for (const n of i) {
    const s = n.entry.level.toUpperCase();
    (!t || e.indexOf(s) < e.indexOf(t)) && (t = s);
  }
  return t;
}
const Ip = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error"], Gr = 2e3;
function Yn(i, e, t = Gr) {
  if (!e.length) return i;
  const n = /* @__PURE__ */ new Map();
  for (const o of i) n.set(o.seq, o);
  for (const o of e) n.set(o.seq, o);
  const s = [...n.values()].sort((o, a) => o.seq - a.seq);
  return s.length > t ? s.slice(s.length - t) : s;
}
const jp = { plan: "", entity: "", kinds: [] };
function Hp(i, e) {
  const t = new Set(e.kinds), n = [];
  for (let s = i.length - 1; s >= 0; s--) {
    const o = i[s];
    e.plan && o.plan !== e.plan || e.entity && o.entity !== e.entity || t.size && !t.has(o.kind) || n.push(o);
  }
  return n;
}
function Up(i) {
  const e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set();
  for (const n of i)
    n.plan && e.add(n.plan), n.entity && t.add(n.entity);
  return { plans: [...e].sort(), entities: [...t].sort() };
}
class Wp {
  constructor(e = Gr) {
    this.max = e, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(e) {
    if (e.backlog) {
      this.entries = Yn([], e.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = Yn(this.held, e.entries, this.max) : this.entries = Yn(this.entries, e.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = Yn(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function Vp(i) {
  return i.kind === "write_failed" || i.kind === "block_error" || i.kind === "plan" && i.text.startsWith("error") ? "error" : i.kind === "write_blocked" || i.kind === "plan" && i.text.startsWith("fallback") ? "warning" : "";
}
function Ke(i) {
  return i == null ? "–" : typeof i == "boolean" ? l(i ? "on" : "off") : String(typeof i == "number" ? Math.round(i * 1e3) / 1e3 : i);
}
function Fp(i) {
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
    case "sheet":
      return l("sheet {id} switched on", { id: n });
    case "sheet_off":
      return l("sheet {id} switched off", { id: n });
    case "":
      return "";
    default:
      return i;
  }
}
function wa(i) {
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
function xa(i) {
  const e = i.indexOf(":"), t = e < 0 ? i : i.slice(0, e), n = e < 0 ? "" : i.slice(e + 1).trim(), o = {
    started: l("started"),
    stopped: l("stopped"),
    deleted: l("deleted"),
    promoted: l("now the last working version"),
    error: l("stopped with an error"),
    fallback: l("runs its last working version"),
    "sheet off": l("sheet switched off"),
    "sheet on": l("sheet switched on")
  }[t] ?? t;
  return n ? `${o}: ${n}` : o;
}
function qp(i) {
  const e = `${Ke(i.old)} → ${Ke(i.new)}`, t = i.block ? i.port ? `${i.block}.${i.port}` : i.block : "";
  switch (i.kind) {
    case "write":
      return l("{entity}: {change}", { entity: i.entity, change: e });
    case "write_blocked":
      return l("{entity}: {value} not written (write protection)", { entity: i.entity, value: Ke(i.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: i.entity, value: Ke(i.new), error: i.text });
    case "hand":
      return i.new === null || i.new === void 0 ? l("{target}: manual mode off", { target: t }) : l("{target}: manual {value}", { target: t, value: Ke(i.new) });
    case "force":
      return i.new === null || i.new === void 0 ? l("{target}: released", { target: t }) : l("{target}: forced to {value}", { target: t, value: Ke(i.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: t, what: i.text, rev: Ke(i.new) });
    case "plan":
      return i.new !== null && i.new !== void 0 ? `${xa(i.text)} (rev ${Ke(i.new)})` : xa(i.text);
    case "save":
      return i.text === "type" ? l("block type {id} saved (rev {rev})", { id: i.block, rev: Ke(i.new) }) : l("saved (rev {rev})", { rev: Ke(i.new) });
    case "block_error":
      return l("{target}: {error}", { target: t, error: i.text });
    default:
      return i.text;
  }
}
function ka(i) {
  return i.plan ? { plan: i.plan, block: i.block ? i.block.split("/")[0] : "" } : null;
}
function is(i) {
  const e = i.trim();
  return e === tt ? "" : e;
}
function ms(i) {
  var e;
  return ((e = i.group) == null ? void 0 : e.trim()) || tt;
}
function $a(i, e) {
  return ms(i) === (e.trim() || tt) ? null : is(e);
}
function Kp(i, e, t) {
  return !t.trim() || ms({ group: t }) === e ? [] : i.filter((n) => ms(n) === e).map((n) => n.id);
}
function Sa(i) {
  var e, t;
  if (i.kind === "plan") {
    const { plan: n, current: s, saved: o, online: a } = i;
    return [
      { action: "open", label: "Open", disabled: s },
      { action: "rename", label: "Rename" },
      { action: "settings", label: "Plan settings…", disabled: a && s },
      o ? { action: "versions", label: "Versions…" } : null,
      null,
      { action: "duplicate", label: "Create copy" },
      { action: "export", label: "Export as JSON", disabled: !o && !s },
      o ? n.enabled ? { action: "disable", label: "Disable" } : { action: "enable", label: "Enable" } : null,
      null,
      { action: "delete", label: o ? "Delete" : "Discard", danger: !0, disabled: a && s }
    ].filter((r, c, h) => r !== null || c > 0 && h[c - 1] !== null);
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
  if (i.kind === "sheet") {
    const { sheet: n, shown: s, editable: o, toggle: a, empty: r, last: c } = i;
    return [
      { action: "open", label: "Show", disabled: s },
      { action: "rename", label: "Rename", disabled: !o },
      n.enabled === !1 ? { action: "sheet-on", label: "Switch sheet on", disabled: !a } : { action: "sheet-off", label: "Switch sheet off", disabled: !a },
      null,
      { action: "delete", label: "Delete empty sheet", danger: !0, disabled: !o || !r || c }
    ];
  }
  return i.kind === "group" ? [
    { action: "new", label: "New plan in this group" },
    { action: "rename-group", label: "Rename group", disabled: i.group === tt }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
const os = ["auto", "light", "dark"], Xr = "yaac-theme";
function Gp(i, e, t) {
  return i !== "auto" ? i : e ?? t ? "dark" : "light";
}
function Xp(i) {
  return os[(os.indexOf(i) + 1) % os.length];
}
function Jp() {
  try {
    const i = localStorage.getItem(Xr);
    return os.includes(i) ? i : "auto";
  } catch {
    return "auto";
  }
}
function Zp(i) {
  try {
    localStorage.setItem(Xr, i);
  } catch {
  }
}
const Yp = Pe`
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
`, Qp = "0.19.0";
var ef = Object.defineProperty, X = (i, e, t, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(e, t, s) || s);
  return s && ef(e, t, s), s;
};
const Zs = (i) => {
  var e;
  return !!((e = window.matchMedia) != null && e.call(window, i).matches);
}, On = "\0new", tf = /* @__PURE__ */ new Set(), Ys = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function Qn(i) {
  return i ? i.status === "fallback" && i.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: i.fallback_rev })}
${Ee(i.error ?? "")}` : Ee(i.error ?? "") : "";
}
const Ma = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, Xi = class Xi extends Ce {
  constructor() {
    var e;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = Jp(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simStart = zd(localStorage.getItem("yaac-simstart")), this.starting = null, this.simPending = null, this.onlinePending = null, this.btLimit = Xh(localStorage.getItem("yaac-btlimit")), this.btScenario = "", this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.layout = Fo(window.innerWidth, window.innerHeight), this.navDrawer = !1, this.libDrawer = !1, this.toolMenu = null, this.locked = qd(localStorage.getItem("yaac-lock"), Zs("(pointer: coarse)"), Zs("(any-pointer: fine)")), this.resizer = new ResizeObserver(() => this.measure()), this.onViewport = () => this.style.setProperty("--yaac-kb", `${Fd(window.innerHeight, window.visualViewport)}px`), this.navPress = null, this.dropSheet = "", this.navCtx = null, this.refCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = jp, this.evVersion = 0, this.tail = new Wp(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (e = window.matchMedia) == null ? void 0 : e.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate(), this.navDown = (t) => {
      var o, a, r;
      if (t.pointerType !== "touch" || (a = (o = t.target).closest) != null && a.call(o, "input")) return;
      const n = t.target, s = { timer: 0, x: t.clientX, y: t.clientY, fired: !1 };
      s.timer = window.setTimeout(() => {
        var c;
        this.navPress === s && (s.fired = !0, (c = navigator.vibrate) == null || c.call(navigator, 15), n.dispatchEvent(new MouseEvent("contextmenu", { bubbles: !0, composed: !0, cancelable: !0, clientX: s.x, clientY: s.y })));
      }, Rr), clearTimeout((r = this.navPress) == null ? void 0 : r.timer), this.navPress = s;
    }, this.navMove = (t) => {
      const n = this.navPress;
      n && !n.fired && us({ x: n.x, y: n.y }, { x: t.clientX, y: t.clientY }) && (clearTimeout(n.timer), this.navPress = null);
    }, this.navUp = () => {
      const t = this.navPress;
      t && (clearTimeout(t.timer), t.fired ? window.setTimeout(() => this.navPress === t && (this.navPress = null), 600) : this.navPress = null);
    }, this.navClick = {
      handleEvent: (t) => {
        var n;
        (n = this.navPress) != null && n.fired && (this.navPress = null, t.preventDefault(), t.stopPropagation());
      },
      capture: !0
    }, this.drawerClick = {
      handleEvent: (t) => {
        var n, s, o;
        (n = this.navPress) != null && n.fired || (o = (s = t.target).closest) != null && o.call(s, ".sheet, .plan:not(.on)") && (this.navDrawer = !1);
      },
      capture: !0
    }, this.navNativeMenu = {
      handleEvent: (t) => {
        const n = this.navPress;
        if (n) {
          if (clearTimeout(n.timer), n.fired && t.isTrusted) {
            t.preventDefault(), t.stopPropagation();
            return;
          }
          t.isTrusted && (n.fired = !0);
        }
      },
      capture: !0
    };
  }
  get simStarting() {
    return this.starting === "sim";
  }
  connectedCallback() {
    var e, t;
    super.connectedCallback(), (e = this.media) == null || e.addEventListener("change", this.onMedia), this.logTimer = window.setInterval(() => void this.loadLog(), 3e4), this.resizer.observe(this), (t = window.visualViewport) == null || t.addEventListener("resize", this.onViewport);
  }
  measure() {
    if (!this.clientWidth) return;
    const e = Fo(this.clientWidth, this.clientHeight);
    (e.size !== this.layout.size || e.short !== this.layout.short || e.drawers !== this.layout.drawers) && (this.layout = e), e.drawers || (this.navDrawer = this.libDrawer = !1);
  }
  disconnectedCallback() {
    var e, t;
    super.disconnectedCallback(), clearInterval(this.logTimer), this.stopEvents(), this.stopLive(), (e = this.media) == null || e.removeEventListener("change", this.onMedia), this.resizer.disconnect(), (t = window.visualViewport) == null || t.removeEventListener("resize", this.onViewport);
  }
  willUpdate(e) {
    var t, n, s, o;
    this.hass && ll(((t = this.hass.locale) == null ? void 0 : t.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new Bl(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", Gp(this.themeMode, (s = (n = this.hass) == null ? void 0 : n.themes) == null ? void 0 : s.darkMode, !!((o = this.media) != null && o.matches))), this.setAttribute("layout", this.layout.size), this.toggleAttribute("short", this.layout.short), this.toggleAttribute("drawers", this.layout.drawers);
  }
  /** The edit lock is offered on small layouts and touch screens only (a desktop never sees it). */
  get lockable() {
    return this.layout.size !== "full" || Zs("(pointer: coarse)");
  }
  toggleLock() {
    this.locked = !this.locked, localStorage.setItem("yaac-lock", this.locked ? "1" : "0"), this.notify(this.locked ? l("View only: tap shows, drag pans") : l("Editing unlocked"));
  }
  /** HA menu button (opens the HA sidebar on a phone); a plain button if HA's element is not loaded. */
  renderMenuButton() {
    var e;
    return !this.narrow && ((e = this.hass) == null ? void 0 : e.dockedSidebar) !== "always_hidden" ? "" : customElements.get("ha-menu-button") ? y`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>` : y`<button class="hamenu" title=${l("Menu")}
      @click=${() => this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }))}>${J("menu", 20)}</button>`;
  }
  toolState() {
    const e = this.editor, t = e == null ? void 0 : e.model.plan.id;
    return {
      editor: !!e,
      online: !!this.live || !!this.backtest || !!this.revView,
      typeEdit: !!this.typeEdit,
      saved: this.plans.some((n) => n.id === t),
      canUndo: !!(e != null && e.history.canUndo),
      canRedo: !!(e != null && e.history.canRedo),
      single: !!(e != null && e.singleBlock),
      selection: (e == null ? void 0 : e.selection.size) ?? 0,
      theme: Ma[this.themeMode]
    };
  }
  openToolMenu(e) {
    const t = e.currentTarget.getBoundingClientRect();
    this.toolMenu = this.toolMenu ? null : { x: Math.max(8, Math.min(t.right - 230, window.innerWidth - 238)), y: t.bottom + 4 };
  }
  toolAction(e) {
    const t = this.editor;
    this.toolMenu = null, e === "new" ? this.newPlan() : e === "duplicate" ? this.duplicate() : e === "export" ? this.exportCurrent() : e === "import" ? this.importFile() : e === "delete" ? this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent() : e === "settings" ? this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" } : e === "versions" ? this.dialog = { kind: "history" } : e === "undo" ? t == null || t.undo() : e === "redo" ? t == null || t.redo() : e === "properties" ? this.editBlock((t == null ? void 0 : t.singleBlock) ?? null) : e === "arrange" ? this.arrange() : e === "snippet" ? this.saveSnippet() : e === "deleteSelection" ? t == null || t.deleteSelection() : e === "theme" && this.toggleTheme();
  }
  renderToolMenu() {
    const e = this.toolMenu;
    if (!e) return "";
    const t = (n) => {
      n.preventDefault(), this.toolMenu = null;
    };
    return y`<div class="ctxback" @pointerdown=${t} @contextmenu=${t}></div>
      <div class="ctxmenu tools" role="menu" style="left:${e.x}px;top:${e.y}px;max-height:calc(100dvh - ${e.y + 8}px - var(--yaac-sab))"
        @keydown=${(n) => n.key === "Escape" && t(n)}>
        ${Ud(this.toolState()).map(
      (n) => n ? y`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => this.toolAction(n.action)}>${l(n.label)}</button>` : y`<hr />`
    )}
      </div>`;
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var e, t;
    this.catalog = eo(this.catalog);
    for (const n of this.catalog) (e = this.editor) == null || e.model.catalog.set(n.type, n);
    (t = this.editor) == null || t.syncStale(), this.snippets = _s(this.snippets);
  }
  toggleTheme() {
    this.themeMode = Xp(this.themeMode), Zp(this.themeMode);
  }
  async init() {
    try {
      this.catalog = eo(await this.api.catalog()), this.loadCodePolicy(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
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
      this.snippets = _s(await this.api.snippets());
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
    this.catalog = Qc(this.catalog, this.blockTypes);
    const e = (t = this.editor) == null ? void 0 : t.model.catalog;
    if (e) {
      for (const n of [...e.keys()]) Oe(n) && e.delete(n);
      for (const n of this.catalog) Oe(n.type) && e.set(n.type, n);
      this.editor.syncStale(), this.requestUpdate();
    }
  }
  /** Save the selected blocks as a snippet (same name = overwrite after confirm). */
  async saveSnippet() {
    var a;
    const e = this.editor, t = (e == null ? void 0 : e.selection.list()) ?? [];
    if (!e || !t.length) return this.notify(l("Select blocks first"), "error");
    const n = (a = prompt(l("Snippet from {n} blocks – name:", { n: t.length }), "")) == null ? void 0 : a.trim();
    if (!n) return;
    const s = this.snippets.find((r) => !r.builtin && r.name.toLowerCase() === n.toLowerCase());
    if (s && !confirm(l("Overwrite snippet “{name}”?", { name: s.name }))) return;
    const o = op(e.model, t, n, (s == null ? void 0 : s.id) ?? ap(n, this.snippets.map((r) => r.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = _s(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: n }));
    } catch (r) {
      this.fail(r);
    }
  }
  insertSnippet(e) {
    var a;
    const t = this.editor, n = this.snippets.find((r) => r.id === e);
    if (!t || !n || this.live) return;
    const s = (a = this.renderRoot.querySelector("yaac-canvas")) == null ? void 0 : a.getBoundingClientRect(), o = t.insertSnippet(n, s ? { x: s.width / 3, y: s.height / 3 } : void 0);
    this.snippetInserted(n.name, o);
  }
  /** Toast after inserting a snippet: how many blocks still need an entity. */
  snippetInserted(e, t) {
    const n = this.editor;
    if (!n || !t.length) return;
    const s = t.map((a) => n.model.block(a)).filter((a) => a !== void 0), o = mh(s, n.model.catalog);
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
  /** Click on a reference target label: open the counterpart (another sheet or plan); with
   * several senders or targets a menu at the click position lists them all. */
  async jumpRef(e, t, n) {
    const s = this.editor, o = s ? Vl(s.refs, s.model.plan, e) : [];
    if (!s || !o.length) return this.notify(l("No counterpart for this reference"), "error");
    if (o.length > 1) {
      const a = t ?? window.innerWidth / 2, r = n ?? window.innerHeight / 3, c = (o.length + 1) * 32 + 20;
      this.refCtx = {
        x: Math.max(4, Math.min(a, window.innerWidth - 264)),
        y: r + c > this.viewBottom() - 8 ? Math.max(8, r - c) : r,
        entries: o
      };
      return;
    }
    await this.jumpTo(o[0]);
  }
  async jumpTo(e) {
    this.refCtx = null;
    const t = this.editor;
    if (t) {
      if (e.plan_id !== t.model.plan.id && t.history.dirty && !this.live)
        return this.notify(l("Unsaved changes: save first"), "error");
      await this.gotoSheet(e.plan_id, e.sheet, e.block_id);
    }
  }
  renderRefMenu() {
    const e = this.refCtx;
    if (!e) return "";
    const t = (n) => {
      n.preventDefault(), this.refCtx = null;
    };
    return y`<div class="ctxback" @pointerdown=${t} @contextmenu=${t}></div>
      <div class="ctxmenu" role="menu" aria-label=${l("Jump to")} style="left:${e.x}px;top:${e.y}px"
        @keydown=${(n) => n.key === "Escape" && t(n)}>
        <div class="ctxhead">${l("Jump to")}</div>
        ${e.entries.map(
      (n) => y`<button role="menuitem" class=${n.current ? "cur" : ""} @click=${() => void this.jumpTo(n)}>${n.label}</button>`
    )}
      </div>`;
  }
  setEditor(e) {
    var t;
    this.typeEdit = null, this.closeRevision(), this.stopLive(), (t = this.unsub) == null || t.call(this), this.dialog = null, e.serverRefs = this.refs;
    try {
      e.history.persist(new al(e.model.plan.id, localStorage));
    } catch {
    }
    this.editor = e, this.unsub = e.onChange(() => this.requestUpdate(), !1), this.updateComplete.then(() => {
      var n;
      return (n = this.canvas) == null ? void 0 : n.fit();
    });
  }
  async open(e) {
    var s;
    if ((s = this.editor) != null && s.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const t = await this.api.getPlan(e), n = !!this.live && !this.sim;
    this.setEditor(new pt(t, _t(this.catalog))), this.notify(""), n && await this.goOnline();
  }
  loadUnsaved(e, t) {
    var n;
    (n = this.editor) != null && n.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new pt(e, _t(this.catalog))), this.notify(t));
  }
  duplicate() {
    const e = this.editor;
    e && this.loadUnsaved(va(e.model.toJSON(), this.plans.map((t) => t.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(e) {
    const t = URL.createObjectURL(new Blob([_p(e, this.blockTypes)], { type: "application/json" })), n = document.createElement("a");
    n.href = t, n.download = Pp(e), n.click(), setTimeout(() => URL.revokeObjectURL(t), 1e3);
  }
  importFile() {
    const e = document.createElement("input");
    e.type = "file", e.accept = ".json,application/json", e.onchange = async () => {
      var n;
      const t = (n = e.files) == null ? void 0 : n[0];
      if (t)
        try {
          const s = await t.text(), o = Np(s, this.plans.map((u) => u.id)), a = Cp(s), r = await this.importTypes(o, a), c = Co(o.blocks, a), h = r ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: r }) : l("“{name}” imported – save to create it", { name: o.name });
          this.loadUnsaved(o, c.length ? `${h}. ${l("Contains Python code blocks ({ids}) – read their code before you enable the plan.", { ids: c.join(", ") })}` : h);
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
    const n = new Map(this.blockTypes.map((r) => [r.id, r])), s = /* @__PURE__ */ new Set([...n.keys(), ...t.map((r) => r.id)]), o = /* @__PURE__ */ new Map(), a = [];
    for (const r of t) {
      const c = n.get(r.id), h = this.blockTypes.find((u) => u.id.startsWith(`${r.id}_`) && /^\d+$/.test(u.id.slice(r.id.length + 1)) && ba(u, r));
      if (!c) a.push(r);
      else {
        if (ba(c, r)) continue;
        if (h) o.set(r.id, h.id);
        else {
          const u = Ni(r.id, s);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: r.name, id: r.id, copy: u })
          ) && (s.add(u), o.set(r.id, u), a.push(r));
        }
      }
    }
    Tp(e, t, o);
    for (const r of a) await this.api.saveType(r, null);
    return a.length && await this.loadTypes(), a.length;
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
    const t = `plan_${Date.now().toString(36)}`, n = ja(t, l("New plan"));
    e && (n.group = e), this.setEditor(new pt(n, _t(this.catalog)));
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
        const s = new pt(n.plan, _t(this.catalog));
        s.serverRefs = this.refs;
        const o = s.onChange(() => this.requestUpdate(), !1);
        this.revView = { info: n, editor: s, changes: Uu(n.plan, t.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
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
        t.history.markSaved(), this.setEditor(new pt(o.plan, _t(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: e, next: o.rev }));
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
        (n = this.editor) == null || n.history.markSaved(), await this.refresh(), this.setEditor(new pt(s.plan, _t(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: s.name || e.id, rev: s.rev }));
      } catch (s) {
        this.fail(s);
      }
  }
  /** Banner of a shown revision: read only, what differs from the current plan, restore and close. */
  renderRevBar() {
    const e = this.revView;
    if (!e) return "";
    const t = e.info;
    return y`<div class="crumbs revbar">
      <b>${l("Revision {rev} — read only", { rev: t.rev })}</b>
      <span class="ro">${fs(t.ts)}${t.user ? ` · ${t.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${Wu(e.changes)}</span>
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
    var s, o, a;
    if (((s = this.typeEdit) == null ? void 0 : s.id) === e || (o = this.editor) != null && o.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const t = this.blockTypes.find((r) => r.id === e);
    if (!t) return this.notify(l("Unknown block type {id}", { id: e }), "error");
    this.setEditor(new pt(Wr(t), _t(this.catalog))), this.typeEdit = t;
    const n = ((a = t.used_by) == null ? void 0 : a.plans.length) ?? 0;
    this.notify(
      n === 1 ? l("Editing block type “{name}” – saving changes the plan that uses it", { name: t.name }) : n ? l("Editing block type “{name}” – saving changes {n} plans that use it", { name: t.name, n }) : ""
    );
  }
  /** Save the open type sheet; a change that breaks plans or types is only saved after confirming. */
  async saveTypeSheet() {
    var o;
    const e = this.editor, t = this.typeEdit;
    if (!e || !t) return;
    const { type: n, problems: s } = tp(e.model.plan, e.model.catalog, t);
    if (s.length) return this.notify(s.join(" · "), "error");
    try {
      let a;
      try {
        a = await this.api.saveType(n, t.rev);
      } catch (c) {
        if (!(c instanceof an) || c.code !== "type_impact" || !c.impact) throw c;
        const h = np(c.impact, (d) => this.planName(d)), u = `${l("This change breaks:")}
${h}

${l("Save anyway? Plans that no longer run keep running their last working version.")}`;
        if (!confirm(u)) return;
        a = await this.api.saveType(n, t.rev, !0);
      }
      e.model.plan.rev = a.rev, e.history.markSaved(), await this.refresh(), this.typeEdit = this.blockTypes.find((c) => c.id === a.id) ?? a;
      const r = ((o = this.typeEdit.used_by) == null ? void 0 : o.plans.length) ?? 0;
      this.notify(
        r === 1 ? l("Block type saved (revision {rev}), 1 plan uses it", { rev: a.rev }) : r ? l("Block type saved (revision {rev}), {n} plans use it", { rev: a.rev, n: r }) : l("Block type saved (revision {rev})", { rev: a.rev })
      );
    } catch (a) {
      this.fail(a);
    }
  }
  /** Save area ``frame`` as a new block type, optionally replacing the area with an instance. */
  async saveAreaAsType(e, t) {
    const n = this.editor;
    if (!n) return;
    const { type: s, problems: o } = oa(n.model, e, t);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(s, null), await this.loadTypes(), this.closeDialog(), t.replace) {
        const { cmd: a, id: r } = Yu(n.model, e, s);
        n.history.run(a), n.selection.set([r]);
      }
      this.notify(
        t.replace ? l("Block type “{name}” saved – the area is now one block, save the plan to keep it", { name: s.name }) : l("Block type “{name}” saved – it is in the library under “My blocks”", { name: s.name })
      );
    } catch (a) {
      this.fail(a);
    }
  }
  /** New name and description of a stored type (saved at once; the open sheet keeps its edits). */
  async setTypeMeta(e, t) {
    var s;
    const n = this.blockTypes.find((o) => o.id === e);
    if (n)
      try {
        const { ports: o, used_by: a, ...r } = n, c = await this.api.saveType({ ...r, name: t.name, desc: t.desc }, n.rev);
        this.closeDialog(), await this.refresh(), ((s = this.typeEdit) == null ? void 0 : s.id) === e && this.editor && (this.typeEdit = { ...this.typeEdit, name: c.name, desc: c.desc, rev: c.rev }, this.editor.model.plan.name = c.name, this.editor.model.plan.rev = c.rev), this.notify(l("Block type “{name}” saved", { name: c.name }));
      } catch (o) {
        this.fail(o);
      }
  }
  /** Delete a block type that nothing uses. */
  async deleteType(e) {
    var s, o, a, r;
    const t = this.blockTypes.find((c) => c.id === e);
    if (!t) return;
    const n = [...(((s = t.used_by) == null ? void 0 : s.plans) ?? []).map((c) => this.planName(c)), ...((o = t.used_by) == null ? void 0 : o.types) ?? []];
    if (n.length) return this.notify(l("“{name}” is used by {list} – remove its blocks there first", { name: t.name, list: n.join(", ") }), "error");
    if (confirm(l("Delete block type “{name}” permanently?", { name: t.name || e })))
      try {
        await this.api.deleteType(e);
        const c = ((a = this.typeEdit) == null ? void 0 : a.id) === e;
        c && ((r = this.editor) == null || r.history.markSaved()), await this.refresh(), c && (this.plans.length ? await this.open(this.plans[0].id) : this.newPlan()), this.notify(l("Block type deleted"));
      } catch (c) {
        this.fail(c);
      }
  }
  /** Write queued reference renames into the other plans (each plan saved once). */
  async saveRefRenames(e) {
    let t = 0;
    for (const n of new Set(e.map((s) => s.plan_id))) {
      const s = await this.api.getPlan(n), o = Kl(s, e.filter((a) => a.plan_id === n));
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
    const n = new ws(), s = {};
    this.dialog = null, this.onlinePending = s, this.starting = "online";
    try {
      const o = await this.api.subscribeLive(t, (a) => {
        n.apply(a), this.live === n && (this.liveVersion = n.version, n.deleted && (this.stopLive(), this.notify(l("Plan was deleted"), "error")));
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
    const e = Ld(this.simStart, Date.now() / 1e3);
    return "error" in e ? (this.notify(e.error, "error"), null) : e.start;
  }
  setSimStart(e) {
    this.simStart = { ...this.simStart, ...e }, localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }
  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  async openSim(e, t) {
    var u, d;
    const n = new Bd(), s = {}, o = this.sim;
    this.simPending = s, this.starting = "sim";
    const a = t === "now" ? Rd(this.simStart, this.planRunning(e)) : "fresh", r = Gs(e.model.plan, this.simStart.scenario), c = { plan: e.model.plan, start: t, states: a, speed: 1, playing: !0, ...r ? { scenario: r } : {} }, h = (p) => {
      var b, g, w, k;
      const m = (b = n.info) == null ? void 0 : b.error, v = ((g = n.info) == null ? void 0 : g.block_errors) ?? 0;
      if (n.apply(p), this.sim !== n) return;
      this.liveVersion = n.version, this.requestUpdate();
      const f = (w = n.info) == null ? void 0 : w.last_block_error;
      p.ended ? (this.stopLive(), this.notify(p.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : (k = n.info) != null && k.error && !m ? this.notify(`${l("Simulation stopped with an error")}: ${Ee(n.info.error)}`, "error") : !v && f && this.notify(_i(f), "error");
    };
    try {
      let p;
      try {
        p = await this.api.subscribeSim(c, h);
      } catch (v) {
        if (!(v instanceof an && v.code === "too_many_sessions" && o && this.sim === o)) throw v;
        if ((u = this.simUnsub) == null || u.call(this), this.simUnsub = void 0, this.simPending !== s) return;
        p = await this.api.subscribeSim(c, h);
      }
      const m = this.backtest || this.live && this.live !== (o == null ? void 0 : o.live);
      if (this.simPending !== s || this.editor !== e || m) return p();
      (d = this.simUnsub) == null || d.call(this), this.simUnsub = p, this.sim = n, clearInterval(this.simAlive), this.simAlive = setInterval(() => {
        const v = this.sim;
        v && Td(v, document.visibilityState === "visible") && this.api.simControl(v.session, { action: "keepalive" }).catch(() => {
        });
      }, Cd), this.live = n.live, this.drill = [], this.liveVersion = n.version, n.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: n.missing.join(", ") }), "error");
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
        for (const [o, a] of Object.entries(n)) {
          const r = await this.api.simSet(s.session, { action: "set_signal", block_id: o, value: a });
          this.sim === s && s.setInfo(r.sim);
        }
        this.notify(l("Test signals applied in the simulation (save to keep them)"));
      } catch (o) {
        this.fail(o);
      }
    else this.backtest && await this.goBacktest();
  }
  /** Choice of the scenario a simulation start or backtest applies (hidden while the plan has none). */
  scenarioSelect(e, t, n = !1) {
    const s = this.editor, o = s ? sn(s.model.plan) : [];
    if (!o.length) return "";
    const a = s ? Gs(s.model.plan, e) : "";
    return y`<select title=${l("Scenario: hand changes applied at their time after the start")} ?disabled=${n}
      @change=${(r) => t(r.target.value)}>
      <option value="" ?selected=${!a}>${l("Scenario: none")}</option>
      ${o.map((r) => y`<option value=${r.name} title=${Dr(r)} ?selected=${r.name === a}>${l("Scenario: {name}", { name: r.name })}</option>`)}
    </select>`;
  }
  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  async saveScenario(e) {
    const t = this.editor, n = this.sim;
    if (!(!t || !(n != null && n.session)))
      try {
        const s = await this.api.simScenario(n.session);
        if (this.editor !== t) return;
        t.setScenarios(zu(sn(t.model.plan), e, s.overrides)), this.closeDialog(), this.requestUpdate(), s.full ? this.notify(l("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name: e, n: s.overrides.length }), "error") : this.notify(l("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name: e, n: s.overrides.length }));
      } catch (s) {
        this.fail(s);
      }
  }
  deleteScenario(e) {
    const t = this.editor;
    t && (t.setScenarios(Ru(sn(t.model.plan), e)), this.requestUpdate());
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const e = this.editor;
    if (!e) return "";
    const t = Object.entries(ii(e.model.plan)), n = t.length, s = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...t.map(([o, a]) => `${o}: ${gd(a)}`)];
    return y`<button class=${n ? "on" : ""} title=${s.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${n ? ` (${n})` : ""}</button>`;
  }
  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  simNotes(e) {
    const t = e.stillMissing(), n = Object.entries(e.assumed), s = [l("Inputs not fed from Home Assistant:"), ...n.map(([o, a]) => `${o}: ${Wo(a)}`)].join(`
`);
    return y`${t.length ? y`<span class="chip warn" title=${l("Click an input to set its value")}>${J("warning", 12)} ${l("No start value: {ids}", { ids: t.join(", ") })}</span>` : ""}
    ${n.length ? y`<span class="chip" title=${s}>${l("Assumed inputs: {n}", { n: n.length })}</span>` : ""}
    ${e.pastHistory && e.historyEnd !== null ? y`<span class="chip warn" title=${l("The recorded history ends at {time}: the inputs hold their last value since", { time: ai(e.historyEnd) })}>${l("History over")}</span>` : ""}`;
  }
  /** Block states at the start: fresh or taken over from the running plan (start from now only). */
  statesSelect() {
    const e = this.editor, t = !!e && this.simStart.from === "now" && this.planRunning(e), n = l("Block states (timers, counters, latches, ...) at the start: fresh, or where the running plan is now"), s = t && this.simStart.states === "live";
    return y`<select title=${t ? n : `${n}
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
    return y`<div class="sim-bar">
      ${t.playing ? y`<button title=${l("Pause")} ?disabled=${n} @click=${() => this.simControl({ action: "pause" })}>${J("pause", 14)}</button>` : y`<button title=${l("Play")} ?disabled=${n} @click=${() => this.simControl({ action: "play" })}>${J("play", 14)}</button>`}
      <button title=${l("Step: to the next timer or input change")} ?disabled=${n} @click=${() => this.simControl({ action: "step" })}>${J("step", 14)}</button>
      <span class="sep"></span>
      ${Sd.map(
      (s) => y`<button class=${t.speed === s ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: s })}
          @click=${() => this.simControl({ action: "speed", speed: s })}>${s}×</button>`
    )}
      <span class="sep"></span>
      ${Md.map(
      (s) => y`<button title=${l("Jump ahead (clicks while a jump runs add up)")} ?disabled=${n || !Ad(t)} @click=${() => this.simControl({ action: "jump", seconds: s.s })}>${l(s.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${ai(t.now)}</span>
      <span class="muted">${e.elapsed()}</span>
      ${t.target !== null ? y`<span class="muted" title=${l("Simulated time still to run")}>${l("Running…")} ${Ed(t)}</span>` : ""}
      ${t.slow ? y`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${t.done && !t.error ? y`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${t.error ? y`<span class="chip warn" title=${Ee(t.error)}>${J("warning", 12)} ${l("Error")}</span>` : ""}
      ${((s) => s ? y`<span class="chip warn" title=${s.title}>${J("warning", 12)} ${s.label}</span>` : "")(_d(t))}
      ${this.simNotes(e)}
      ${t.overrides_full ? y`<span class="chip warn" title=${l("A scenario saved from this simulation misses the later hand changes")}>${l("Only the first 1000 hand changes recorded")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${l("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => this.dialog = { kind: "scenarios" }}>${l("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(s) => {
      const o = s.target.value;
      this.setSimStart(o === "history" && !this.simStart.at ? { from: o, at: Ws(Date.now() / 1e3 - 86400) } : { from: o });
    }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history" ? y`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${Ws(Date.now() / 1e3 - hn)} max=${Ws(Date.now() / 1e3)} @change=${(s) => this.setSimStart({ at: s.target.value })} />` : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (s) => this.setSimStart({ scenario: s }))}
      <button title=${l("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${l("Restart")}</button>
      ${this.simStarting ? y`<span class="muted">${l("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${Pd(t)}>${l("Writes")}: ${e.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${J("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(e = ((t) => (t = this.backtest) == null ? void 0 : t.range)() ?? "24 h") {
    var c;
    const n = this.editor;
    if (!n) return;
    this.live && this.stopLive(), this.closeRevision();
    const s = ((c = Ho.find((h) => h.id === e)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), a = this.backtest, r = { range: e, loading: !0, keys: (a == null ? void 0 : a.keys) ?? [], cursor: o, result: a == null ? void 0 : a.result };
    this.backtest = r, this.dialog = null;
    try {
      const h = n.model.plan, u = Gs(h, this.btScenario), d = await this.api.replay({ plan: h, t0: o - s, t1: o, points: 1500, max_seconds: this.btLimit, ...u ? { scenario: u } : {} });
      if (this.backtest !== r || this.editor !== n) return;
      const p = r.keys.length ? r.keys.filter((v) => v in d.series) : td(h, d);
      this.backtest = { ...r, loading: !1, result: d, keys: p, live: Uo(d, o) }, this.liveVersion++;
      const m = Od(d);
      d.error ? this.notify(`${l("Backtest stopped with an error")}: ${Ee(d.error)}`, "error") : d.truncated && d.t_end ? this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(d.t_end), s: this.btLimit }), "error") : m && this.notify(m, "error");
    } catch (h) {
      this.backtest === r && (this.backtest = { ...r, loading: !1 }), this.fail(h);
    }
  }
  setLimit(e) {
    this.btLimit = e, localStorage.setItem("yaac-btlimit", String(e));
  }
  setCursor(e) {
    const t = this.backtest;
    t != null && t.result && (this.backtest = { ...t, cursor: e, live: Uo(t.result, e) }, this.liveVersion++);
  }
  pickPort(e, t, n) {
    const s = this.backtest, o = this.editor;
    if (!(s != null && s.result) || !o) return;
    const a = nd(o.model.plan, e, t, n);
    if (!(a in s.result.series)) return this.notify(l("No values recorded for {key}", { key: a }), "error");
    if (!Tr(s.result.series[a]) && !s.keys.includes(a))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: a }));
    this.backtest = { ...s, keys: sd(s.keys, a) };
  }
  /** Legend names: block id and port, with the entity of input/output blocks. */
  trendLabels(e) {
    var s;
    const t = this.editor, n = {};
    for (const o of e) {
      const [a] = o.split("."), r = (s = t == null ? void 0 : t.model.block(a)) == null ? void 0 : s.params.entity_id;
      n[o] = typeof r == "string" && r ? `${o} (${r})` : o;
    }
    return n;
  }
  renderTrend() {
    const e = this.backtest;
    if (!e) return "";
    const t = e.result, n = [];
    t != null && t.missing.length && n.push(l("No history: {ids}", { ids: t.missing.join(", ") }));
    for (const [a, r] of Object.entries((t == null ? void 0 : t.assumed) ?? {})) n.push(`${a}: ${Wo(r)}`);
    const o = Object.keys((t == null ? void 0 : t.writes) ?? {}).map((a) => `${a}: ${ad(t, a)}`).join(" · ");
    return y`<div class="trend">
      <div class="trend-bar">
        ${Ho.map(
      (a) => y`<button class=${e.range === a.id ? "on" : ""} ?disabled=${e.loading} @click=${() => this.goBacktest(a.id)}>${a.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${e.loading} @click=${() => this.goBacktest()}>${J("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${e.loading}
          @change=${(a) => this.setLimit(Number(a.target.value))}>
          ${Cr.map((a) => y`<option value=${a} ?selected=${a === this.btLimit}>${l("max. {s} s", { s: a })}</option>`)}
        </select>
        ${this.signalButton()}
        ${this.scenarioSelect(this.btScenario, (a) => {
      this.btScenario = a, this.goBacktest();
    }, e.loading)}
        ${e.loading ? y`<span class="muted">${l("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${t ? y`<span class="muted" title=${l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${o || "–"}</span>` : ""}
        ${n.length ? y`<span class="chip warn" title=${n.join(`
`)}>${J("warning", 12)} ${n.length}</span>` : ""}
      </div>
      <yaac-trend .result=${t} .keys=${e.keys} .labels=${this.trendLabels(e.keys)} .cursor=${e.cursor}
        @yaac-cursor=${(a) => this.setCursor(a.detail.t)}></yaac-trend>
    </div>`;
  }
  /** Online: open the inside of instance ``id`` of the shown sheet (read-only, live values). */
  drillInto(e) {
    var u;
    const t = ((u = this.drill.at(-1)) == null ? void 0 : u.editor) ?? this.editor, n = t == null ? void 0 : t.model.block(e);
    if (!this.live || !t || !n || !Oe(n.type)) return;
    const s = this.blockTypes.find((d) => It(d.id) === n.type);
    if (!s) return this.notify(l("Block type {id} not found", { id: n.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${e}` : e, a = new Set(t.model.plan.wires.filter((d) => d.to[0] === e).map((d) => d.to[1])), { plan: r, fed: c } = ep(s, n, a), h = new pt(r, new Map(this.editor.model.catalog));
    this.drill = [...this.drill, { id: o, name: s.name, editor: h, fed: c }], this.updateComplete.then(() => {
      var d;
      return (d = this.canvas) == null ? void 0 : d.fit();
    });
  }
  /** Live state of the shown drill level (recomputed when the live state changes). */
  drillLive() {
    const e = this.drill.at(-1), t = this.live;
    if (!e || !t) return t;
    const n = this.scoped;
    if (n && n.live === t && n.prefix === e.id && n.version === t.version) return n.view;
    const s = e.editor.model.plan.blocks.filter((a) => Oe(a.type)).map((a) => {
      var r;
      return { id: a.id, outputs: ((r = this.blockTypes.find((c) => It(c.id) === a.type)) == null ? void 0 : r.outputs) ?? [] };
    }), o = qh(t, e.id, s);
    return this.scoped = { live: t, prefix: e.id, version: t.version, view: o }, o;
  }
  renderCrumbs() {
    if (!this.drill.length) return "";
    const e = this.editor;
    return y`<div class="crumbs">
      <a @click=${() => this.drill = []}>${e.model.plan.name || e.model.plan.id}</a>
      ${this.drill.map((t, n) => y`<span>›</span>${n === this.drill.length - 1 ? y`<b title=${t.id}>${t.id.split("/").at(-1)} (${t.name})</b>` : y`<a title=${t.id} @click=${() => this.drill = this.drill.slice(0, n + 1)}>${t.id.split("/").at(-1)} (${t.name})</a>`}`)}
      <span class="ro">${l("read-only")}</span>
      <button title=${l("Back (Esc)")} @click=${() => this.drill = this.drill.slice(0, -1)}>×</button>
    </div>`;
  }
  async setForce(e, t, n) {
    var o;
    const s = this.editor;
    if (!(!s || !this.live))
      try {
        const a = this.sim;
        let r;
        if (a) {
          const h = await this.api.simSet(a.session, Nd((o = s.model.block(e)) == null ? void 0 : o.type, e, t, n));
          a.setInfo(h.sim), r = h.forces;
        } else r = await this.api.force(s.model.plan.id, e, t, n);
        const c = this.live;
        if (!c) return;
        c.apply({ forces: r, removed: { forces: [...c.forces.keys()].filter((h) => !(h in r)) } }), this.liveVersion = c.version;
      } catch (a) {
        this.fail(a);
      }
  }
  /** Persisted manual mode from the online popup; updates the local plan without dirtying it. */
  async setHand(e, t, n) {
    var o, a, r;
    const s = this.editor;
    if (!(!s || this.sim)) {
      if (s.history.dirty) return this.notify(l("Save first: manual mode changes the saved plan"), "error");
      try {
        const c = await this.api.hand(s.model.plan.id, e, t, n), h = s.model.block(e);
        if (s.model.plan.rev = c.rev, h) {
          const u = { ...h.hand };
          c.hand ? u[t] = c.hand : delete u[t], Object.keys(u).length ? h.hand = u : delete h.hand;
        }
        this.requestUpdate(), (a = (o = this.shadowRoot) == null ? void 0 : o.querySelector("yaac-canvas")) == null || a.requestUpdate(), this.notify((r = c.hand) != null && r.on ? l("{port} in manual mode", { port: `${e}.${t}` }) : l("{port} back to automatic", { port: `${e}.${t}` })), await this.refresh();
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
    var r, c, h, u, d;
    const e = this.editor, t = this.dialog;
    if (!e || !t) return "";
    if (t.kind === "history")
      return y`<yaac-history-dialog .api=${this.api} .planId=${e.model.plan.id} .planName=${e.model.plan.name}
        .viewing=${((r = this.revView) == null ? void 0 : r.info.rev) ?? 0}
        @close=${() => this.closeDialog()}
        @show=${(p) => void this.showRevision(p.detail.rev)}
        @restore=${(p) => void this.restoreRevision(p.detail.rev)}></yaac-history-dialog>`;
    if (t.kind === "refRename")
      return y`<yaac-ref-rename-dialog .from=${t.from} .to=${t.to} .links=${t.links} .planId=${e.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(p) => {
        const m = p.detail.map((v) => ({ plan_id: v.plan_id, block_id: v.block_id, from: t.from, to: t.to }));
        e.updateBlock(t.id, t.patch, m), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (t.kind === "signals")
      return y`<yaac-signal-dialog .inputs=${ud(e.model.plan, e.model.catalog)} .signals=${ii(e.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(p) => this.applySignals(p.detail)}></yaac-signal-dialog>`;
    if (t.kind === "scenarios")
      return y`<yaac-scenario-dialog .scenarios=${sn(e.model.plan)} ?canSave=${!!((c = this.sim) != null && c.session) && !this.sim.ended}
        @close=${() => this.closeDialog()}
        @save=${(p) => void this.saveScenario(p.detail.name)}
        @delete=${(p) => this.deleteScenario(p.detail.name)}></yaac-scenario-dialog>`;
    if (t.kind === "plan")
      return y`<yaac-plan-dialog .plan=${e.model.plan} .groups=${[...new Set(this.plans.map((p) => p.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((p) => p.id === e.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(p) => {
        const { sheetsOn: m, ...v } = p.detail;
        e.setPlanSettings(v), e.setSheetsOn(m), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (t.kind === "areaType") {
      const p = e.model.block(t.frame), m = ((p == null ? void 0 : p.comment) ?? "").split(/\r?\n/)[0].trim();
      return y`<yaac-type-dialog mode="area" .typeName=${m} .taken=${this.blockTypes.map((v) => v.id)}
        .problems=${(v) => oa(e.model, t.frame, v).problems}
        @close=${() => this.closeDialog()}
        @apply=${(v) => this.saveAreaAsType(t.frame, v.detail)}></yaac-type-dialog>`;
    }
    if (t.kind === "typeSettings") {
      const p = this.blockTypes.find((m) => m.id === t.id);
      return p ? y`<yaac-type-dialog mode="edit" .typeId=${p.id} .typeName=${p.name} .desc=${p.desc ?? ""}
        .usedBy=${[...(((h = p.used_by) == null ? void 0 : h.plans) ?? []).map((m) => this.planName(m)), ...((u = p.used_by) == null ? void 0 : u.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(m) => this.setTypeMeta(p.id, m.detail)}></yaac-type-dialog>` : "";
    }
    const n = e.model.block(t.id), s = n && K(e.model.catalog, n);
    if (!n || !s) return "";
    const o = new Set(e.model.plan.wires.filter((p) => p.to[0] === n.id).map((p) => p.to[1])), a = {};
    if (this.live)
      for (const p of e.model.plan.wires.filter((m) => m.to[0] === n.id)) {
        const m = this.live.value(p.from[0], p.from[1]);
        typeof m == "number" && (a[p.to[1]] = m);
      }
    return y`<yaac-block-dialog .block=${n} .refNames=${Gl(e.refs)} .entry=${s} .wired=${o} .states=${((d = this.hass) == null ? void 0 : d.states) ?? {}} .liveInputs=${a}
      .codePolicy=${this.codePolicy} .codeCheck=${(p) => this.api.codeCheck(p)}
      .idError=${this.live ? void 0 : (p) => ur(e.model, n.id, p)}
      ?typeActions=${!this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: n.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(n.type.slice(Et.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(p) => {
      var g;
      const m = String(n.params.name ?? ""), v = String(((g = p.detail.params) == null ? void 0 : g.name) ?? m), f = v !== m ? Fl(e.refs, e.model.plan, n.id, m) : [];
      if (f.length) {
        this.dialog = { kind: "refRename", id: n.id, patch: p.detail, from: m, to: v, links: f };
        return;
      }
      const b = e.updateBlock(n.id, p.detail, [], p.detail.portMap);
      this.closeDialog(), b && this.live && this.tuneBlock(n.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav(e = !1) {
    const t = this.editor, n = t == null ? void 0 : t.model.plan.id, s = [...this.plans];
    if (t && !this.typeEdit && !s.some((c) => c.id === n) && s.push({ id: n, name: `${t.model.plan.name} (${l("new")})`, group: t.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen && !e)
      return y`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const o = !!this.live, a = s.find((c) => c.id === this.dragPlan), r = (c) => ({
      kind: "plan",
      plan: c,
      current: c.id === n,
      saved: this.plans.some((h) => h.id === c.id),
      online: o
    });
    return y`<nav class="nav ${e ? "drawer" : ""}" @contextmenu=${(c) => this.openNavMenu(c, { kind: "empty" })}
        @click=${e ? this.drawerClick : null}>
      <div class="navhead"><span>${l("Plans")}</span>${e ? y`<button class="navbtn" title=${l("Close")} @click=${() => this.navDrawer = !1}>✕</button>` : y`<button class="navbtn" title=${l("Collapse navigator")} @click=${() => this.toggleNav()}>«</button>`}</div>
      <div class="navtree" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp} @pointercancel=${this.navUp}
        @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${Ul(s).map(
      (c) => {
        var h;
        return y`<details open class=${this.dropGroup === c.group ? "drop" : ""}
            @dragover=${(u) => {
          !a || $a(a, c.group) === null || (u.preventDefault(), u.dataTransfer.dropEffect = "move", this.dropGroup = c.group);
        }}
            @dragleave=${(u) => {
          !u.currentTarget.contains(u.relatedTarget) && this.dropGroup === c.group && (this.dropGroup = "");
        }}
            @drop=${(u) => {
          u.preventDefault(), this.dropOnGroup(c.group);
        }}>
          <summary @contextmenu=${(u) => this.openNavMenu(u, { kind: "group", group: c.group })}>${((h = this.renaming) == null ? void 0 : h.kind) === "group" && this.renaming.key === c.group ? this.renameInput(c.group, (u) => this.renameGroup(c.group, u)) : l(c.group)}</summary>
          ${c.plans.map((u) => {
          var f;
          const d = u.id === n, p = d ? t.sheets : Ue(u), m = (d ? t.model.plan.name : u.name) || u.id, v = ((f = this.renaming) == null ? void 0 : f.kind) === "plan" && this.renaming.key === u.id;
          return y`<div class="plan ${d ? "on" : ""} ${this.dragPlan === u.id ? "dragging" : ""}" title=${Qn(u) || l(Ys[u.status] ?? u.status)}
                draggable=${v || e ? "false" : "true"}
                @dragstart=${(b) => {
            b.dataTransfer.setData("application/x-yaac-plan", u.id), b.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = u.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !d && !v && this.open(u.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: u.id }}
                @contextmenu=${(b) => this.openNavMenu(b, r(u))}>
                <span class="led ${u.status}"></span>${v ? this.renameInput(m, (b) => this.renamePlan(u.id, b)) : m}</div>
              ${p.length > 1 || d ? p.map(
            (b) => y`<div class="sheet ${d && t.sheet === b.id ? "on" : ""} ${et(b) ? "" : "off"}"
                      title=${et(b) ? b.name : `${b.name}: ${l("switched off, stopped")}`}
                      @contextmenu=${(g) => this.openNavMenu(g, d ? this.sheetTarget(t, b) : r(u))}
                      @click=${() => this.gotoSheet(u.id, b.id)}>${b.name}${et(b) ? "" : y`<span class="offb">${l("off")}</span>`}</div>`
          ) : ""}`;
        })}</details>`;
      }
    )}
      ${this.blockTypes.length ? y`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${this.blockTypes.map((c) => {
      var d, p;
      const h = ((d = this.typeEdit) == null ? void 0 : d.id) === c.id, u = ((p = c.used_by) == null ? void 0 : p.plans.length) ?? 0;
      return y`<div class="plan ${h ? "on" : ""}" title=${`${c.desc || c.id}
${u === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: u })}`}
                @click=${() => !h && this.openType(c.id)}
                @contextmenu=${(m) => this.openNavMenu(m, { kind: "type", type: c, current: h })}>
                <span class="led type"></span>${c.name || c.id}</div>`;
    })}</details>` : ""}
      ${this.deleted.length ? y`<details class="deleted">
            <summary>${l("Deleted plans")} (${this.deleted.length})</summary>
            ${this.deleted.map(
      (c) => y`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: c.rev, time: fs(c.archived) })}${c.by ? ` (${c.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(c)}><span class="led"></span>${c.name}</div>`
    )}</details>` : ""}
      ${a ? y`<div class="newgroup ${this.dropGroup === On ? "drop" : ""}"
            @dragover=${(c) => {
      c.preventDefault(), this.dropGroup = On;
    }}
            @dragleave=${() => this.dropGroup === On && (this.dropGroup = "")}
            @drop=${(c) => {
      c.preventDefault(), this.dropOnGroup(On);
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
    return y`<input class="ren" .value=${e} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
      @click=${(o) => o.stopPropagation()} @dblclick=${(o) => o.stopPropagation()}
      @keydown=${(o) => {
      o.stopPropagation(), o.key === "Enter" ? s(o.target.value) : o.key === "Escape" && s(null);
    }}
      @blur=${(o) => s(o.target.value)} />`;
  }
  /** Bottom of the usable screen: above the system navigation bar (safe area), like the sheet tabs. */
  viewBottom() {
    var e;
    return window.innerHeight - (((e = this.renderRoot.querySelector(".sab-probe")) == null ? void 0 : e.offsetHeight) ?? 0);
  }
  openNavMenu(e, t) {
    var a, r;
    if ((r = (a = e.target).closest) != null && r.call(a, "input")) return;
    e.preventDefault(), e.stopPropagation();
    const n = Sa(t).length * 32 + 12, s = Math.max(4, Math.min(e.clientX, window.innerWidth - 204)), o = e.clientY + n > this.viewBottom() - 8 ? Math.max(8, e.clientY - n) : e.clientY;
    this.navCtx = { x: s, y: o, target: t };
  }
  renderNavMenu() {
    const e = this.navCtx;
    if (!e) return "";
    const t = (n) => {
      n.preventDefault(), this.navCtx = null;
    };
    return y`<div class="ctxback" @pointerdown=${t} @contextmenu=${t}></div>
      <div class="ctxmenu" role="menu" style="left:${e.x}px;top:${e.y}px"
        @keydown=${(n) => n.key === "Escape" && t(n)}>
        ${Sa(e.target).map(
      (n) => n ? y`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => void this.navAction(n.action, e.target)}>${l(n.label)}</button>` : y`<hr />`
    )}
      </div>`;
  }
  /** Keep the context menu inside the window and focus its first entry; focus a new rename field. */
  updated(e) {
    var r;
    if (e.has("renaming") && this.renaming) {
      const c = this.renderRoot.querySelector(".nav input.ren");
      c == null || c.focus(), c == null || c.select();
    }
    const t = e.has("navCtx") && this.navCtx, n = e.has("refCtx") && this.refCtx;
    if (!t && !n) return;
    const s = this.renderRoot.querySelector(".ctxmenu");
    if (!s) return;
    const o = s.getBoundingClientRect();
    o.right > innerWidth - 4 && (s.style.left = `${Math.max(4, innerWidth - o.width - 4)}px`);
    const a = this.viewBottom();
    o.bottom > a - 4 && (s.style.top = `${Math.max(4, a - o.height - 4)}px`), (r = s.querySelector("button:not([disabled])")) == null || r.focus();
  }
  async navAction(e, t) {
    var a, r;
    if (this.navCtx = null, t.kind === "type") {
      e === "open" ? await this.openType(t.type.id) : e === "settings" ? this.dialog = { kind: "typeSettings", id: t.type.id } : e === "delete" && await this.deleteType(t.type.id);
      return;
    }
    if (t.kind === "sheet") {
      const c = this.editor, h = t.sheet.id;
      if (!c) return;
      if (e === "open")
        c.setSheet(h), this.fitSoon();
      else if (e === "rename") this.renameSheet(c, h);
      else if (e === "sheet-off" || e === "sheet-on") await this.setSheetOn(h, e === "sheet-on");
      else if (e === "delete") {
        const u = c.removeSheet(h);
        u && this.notify(u, "error");
      }
      this.requestUpdate();
      return;
    }
    if (t.kind !== "plan") {
      e === "new" ? this.newPlan(t.kind === "group" ? is(t.group) : "") : e === "import" ? this.importFile() : e === "rename-group" && t.kind === "group" && (this.renaming = { kind: "group", key: t.group });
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
          s || await this.open(n.id), ((a = this.editor) == null ? void 0 : a.model.plan.id) === n.id && (this.dialog = { kind: "plan" });
          return;
        case "versions":
          s || await this.open(n.id), ((r = this.editor) == null ? void 0 : r.model.plan.id) === n.id && (this.dialog = { kind: "history" });
          return;
        case "duplicate":
          return this.loadUnsaved(va(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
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
    if (!this.plans.some((a) => a.id === e)) {
      s == null || s.setPlanSettings(t);
      return;
    }
    const o = await this.api.setPlanMeta(e, t);
    if (s) {
      const a = s.model.plan;
      t.name !== void 0 && (a.name = o.name), t.group !== void 0 && (a.group = o.group || void 0), a.rev = o.rev;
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
    const n = Kp(this.plans, e, t), s = this.editor;
    try {
      for (const o of n) await this.setMeta(o, { group: is(t) });
      s && !this.plans.some((o) => o.id === s.model.plan.id) && ms(s.model.plan) === e && s.setPlanSettings({ group: is(t) }), await this.refresh();
    } catch (o) {
      this.fail(o), await this.refresh();
    }
  }
  async dropOnGroup(e) {
    var o, a;
    const t = this.dragPlan;
    this.dragPlan = this.dropGroup = "";
    const n = this.plans.find((r) => r.id === t) ?? (((o = this.editor) == null ? void 0 : o.model.plan.id) === t ? this.editor.model.plan : void 0);
    if (!n) return;
    if (e === On) {
      const r = (a = prompt(l("Name of the new group"))) == null ? void 0 : a.trim();
      if (!r) return;
      e = r;
    }
    const s = $a(n, e);
    if (s !== null)
      try {
        await this.setMeta(t, { group: s }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: n.name || t, group: l(s || tt) }));
      } catch (r) {
        this.fail(r);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const e = this.editor;
    return e ? Rp(this.haLog, e.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const e = this.editor;
    if (!e) return "";
    const t = this.logHits, n = e.model.plan.id, s = this.logSeen[n] ?? 0, o = Lp(t, s), a = Dp(o ? t.filter((h) => h.entry.timestamp > s) : t), r = o ? a === "ERROR" || a === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
    return y`<button class="logbtn ${r}" title=${l("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${J(o ? "warning" : "list")}
        ${o ? y`<span class="n"><span>${o}</span></span>` : t.length ? y`<span>${t.length}</span>` : ""}</button>
      ${this.logOpen ? y`<div class="logpop">
            <header>
              <div class="tabs">
                <button class=${c === "events" ? "on" : ""} @click=${() => this.setLogTab("events")}>${l("Events")}</button>
                <button class=${c === "ha" ? "on" : ""} @click=${() => this.setLogTab("ha")}>${l("Home Assistant log")}${t.length ? ` (${t.length})` : ""}</button>
              </div>
              <span class="sp"></span>
              ${c === "events" ? y`<button title=${this.tail.paused ? l("Show the new entries and follow again") : l("Stop adding new entries to the list")}
                      @click=${() => this.toggleEventPause()}>${this.tail.paused ? l("Resume ({n} new)", { n: this.tail.pending }) : l("Pause")}</button>
                    <button title=${l("Delete all entries of the event log")} @click=${() => void this.clearEventLog()}>${l("Clear")}</button>` : y`<button title=${l("Load the log again")} @click=${() => void this.loadLog()}>${l("Refresh")}</button>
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
    const e = this.evFilter, t = this.tail.entries, { plans: n, entities: s } = Up(t), o = new Map(this.plans.map((d) => [d.id, d.name || d.id])), a = (d) => o.get(d) ?? d, r = Hp(t, e), c = 300, h = (d) => this.evFilter = { ...e, ...d }, u = (d) => d.target.value;
    return y`<div class="evfilter">
        <select title=${l("Plan")} @change=${(d) => h({ plan: u(d) })}>
          <option value="" ?selected=${!e.plan}>${l("All plans")}</option>
          ${n.map((d) => y`<option value=${d} ?selected=${e.plan === d}>${a(d)}</option>`)}
        </select>
        <select title=${l("Entity")} @change=${(d) => h({ entity: u(d) })}>
          <option value="" ?selected=${!e.entity}>${l("All entities")}</option>
          ${s.map((d) => y`<option value=${d} ?selected=${e.entity === d}>${d}</option>`)}
        </select>
        <select title=${l("Kind")} @change=${(d) => h({ kinds: u(d) ? [u(d)] : [] })}>
          <option value="" ?selected=${!e.kinds.length}>${l("All kinds")}</option>
          ${Ip.map((d) => y`<option value=${d} ?selected=${e.kinds[0] === d}>${wa(d)}</option>`)}
        </select>
      </div>
      ${r.slice(0, c).map((d) => this.renderEvent(d, a))}
      ${r.length > c ? y`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: r.length - c })}</div>` : ""}
      <div class="hint">${t.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(e, t) {
    const n = Vp(e), s = ka(e);
    return y`<div class="logitem ${n}" title=${s != null && s.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(e)}>
        <div class="meta"><span class="lvl ${n}">${wa(e.kind)}</span><span>${this.when(e.ts)}</span>
          ${e.plan ? y`<span>${t(e.plan)}</span>` : ""}</div>
        <div class="msg">${qp(e)}${e.trigger ? y`<span class="trg"> ← ${Fp(e.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(e, t) {
    const n = (s) => {
      const o = [];
      let a = Kr(s.entry).trim();
      for (; ; ) {
        let r = -1, c = "";
        for (const h of s.entities) {
          const u = a.indexOf(h);
          u >= 0 && (r < 0 || u < r) && ([r, c] = [u, h]);
        }
        if (r < 0) break;
        o.push(a.slice(0, r), y`<mark>${c}</mark>`), a = a.slice(r + c.length);
      }
      return o.push(a), o;
    };
    return y`${e.map(
      (s) => y`<div class="logitem ${s.entry.timestamp > t ? "new" : ""}" title=${l("Click to select the block")}
          @click=${() => this.showLogBlocks(s)}>
          <div class="meta"><span class="lvl ${s.entry.level.toUpperCase()}">${s.entry.level}</span>
            <span>${this.when(s.entry.timestamp)}</span>${(s.entry.count ?? 1) > 1 ? y`<span>${l("{n}×", { n: s.entry.count ?? 1 })}</span>` : ""}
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
    var o, a;
    const t = ka(e);
    if (!t || !this.plans.some((r) => r.id === t.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== t.plan && await this.open(t.plan);
    const n = this.editor, s = t.block && (n == null ? void 0 : n.model.plan.id) === t.plan ? n.model.block(t.block) : void 0;
    !n || !s || (n.setSheet(Re(n.model.plan, s)), n.selection.set([s.id]), (a = this.canvas) == null || a.focus());
  }
  markLogSeen(e, t) {
    this.logSeen = { ...this.logSeen, [e]: Math.max(...t.map((n) => n.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(e) {
    var o;
    const t = this.editor, n = t && e.blocks.length ? t.model.block(e.blocks[0]) : void 0;
    if (!t || !n) return;
    const s = Re(t.model.plan, n);
    t.setSheet(s), t.selection.set(e.blocks.filter((a) => {
      const r = t.model.block(a);
      return !!r && Re(t.model.plan, r) === s;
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
    for (const a of e.model.plan.blocks) n.set(Re(e.model.plan, a), (n.get(Re(e.model.plan, a)) ?? 0) + 1);
    const s = !t && !this.starting, o = e === this.editor;
    return y`<div class="tabs" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp}
        @pointercancel=${this.navUp} @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${e.sheets.map((a, r) => {
      const c = Il(e.model.plan, a.id, e.sheet === a.id, s), h = s ? l("Click: show · double-click: rename · right-click: menu") : a.name;
      return y`<div class="tab ${e.sheet === a.id ? "on" : ""} ${this.dropSheet === a.id ? "drop" : ""} ${et(a) ? "" : "off"}"
          title=${et(a) ? h : `${h}
${l("Switched off: the blocks do not run")}`}
          @click=${() => {
        e.setSheet(a.id), this.fitSoon();
      }}
          @contextmenu=${(u) => o && this.openNavMenu(u, this.sheetTarget(e, a))}
          @dblclick=${() => s && this.renameSheet(e, a.id)}>
          ${a.name}${et(a) ? "" : y`<span class="offb">${l("off")}</span>`}<span class="n">${n.get(a.id) ?? 0}</span>
          ${c.move ? y`<span class="tb" title=${l("Move left")} @click=${(u) => this.sheetOp(u, () => r > 0 && e.moveSheet(a.id, -1))}>‹</span>
                <span class="tb" title=${l("Move right")} @click=${(u) => this.sheetOp(u, () => e.moveSheet(a.id, 1))}>›</span>` : ""}
          ${c.remove ? y`<span class="tb del" title=${l("Delete empty sheet")} @click=${(u) => this.sheetOp(u, () => {
        const d = e.removeSheet(a.id);
        d && this.notify(d, "error");
      })}>×</span>` : ""}</div>`;
    })}
      ${s ? y`<button title=${l("Add sheet")} @click=${() => {
      e.addSheet(), this.requestUpdate();
    }}>+</button>` : ""}
      ${s && e.selection.size && e.sheets.length > 1 ? y`<select title=${l("Move selection to another sheet")} @change=${(a) => {
      const r = a.target.value;
      a.target.value = "";
      const c = r && e.moveSelectionToSheet(r);
      c && this.notify(c, "error"), this.requestUpdate();
    }}>
            <option value="">${l("Move selection to …")}</option>
            ${e.sheets.filter((a) => a.id !== e.sheet).map((a) => y`<option value=${a.id}>${a.name}</option>`)}
          </select>` : ""}
    </div>`;
  }
  /** Context menu target of a sheet of the open plan. */
  sheetTarget(e, t) {
    const n = e.model.plan;
    return {
      kind: "sheet",
      sheet: t,
      shown: e.sheet === t.id,
      editable: e === this.editor && !this.live && !this.backtest && !this.revView && !this.starting,
      toggle: e === this.editor && !this.typeEdit && !this.revView,
      empty: !n.blocks.some((s) => Re(n, s) === t.id),
      last: e.sheets.length < 2
    };
  }
  /**
   * Switch a sheet of the open plan off (its blocks stop as in a stopped plan) or back on. Edit mode:
   * an undoable change saved with the plan. Online: sent at once, applied without a restart.
   */
  async setSheetOn(e, t) {
    const n = this.editor;
    if (!(!n || this.typeEdit || this.revView)) {
      if (this.sim || this.backtest || this.starting)
        return this.notify(l("Not during a simulation or backtest: stop it first"), "error");
      if (!this.live) {
        n.setSheetOn(e, t) && this.notify(l(t ? "Sheet switched on – save to apply it" : "Sheet switched off – save to apply it")), this.requestUpdate();
        return;
      }
      if (n.history.dirty) return this.notify(l("Unsaved changes: switch to edit mode and save first"), "error");
      if (n.setSheetOn(e, t)) {
        try {
          const s = await this.api.setSheets(n.model.plan.id, n.sheets, n.model.plan.rev);
          n.model.plan.rev = s.rev, n.history.markSaved(), this.notify(l(t ? "Sheet switched on (live)" : "Sheet switched off (live)")), await this.refresh();
        } catch (s) {
          n.undo(), n.history.markSaved(), this.fail(s);
        }
        this.requestUpdate();
      }
    }
  }
  /** Banner over the canvas while the shown sheet is switched off. */
  renderSheetOff() {
    const e = this.editor;
    if (!e || this.revView || this.drill.length || this.typeEdit) return "";
    const t = e.sheets.find((n) => n.id === e.sheet);
    return !t || et(t) ? "" : y`<div class="crumbs sheetoff" role="status">
      <span class="offb">${l("off")}</span>
      <span>${l("This sheet is switched off: its blocks do not run, as if the plan were stopped.")}</span>
      <button class="txt" @click=${() => void this.setSheetOn(t.id, !0)}>${l("Switch sheet on")}</button>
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
    if (!(e instanceof an)) return this.notify(String(e), "error");
    const t = e.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : e.errors.length && e.message !== e.errors.join("; ") ? `${Ee(e.message)}: ${e.errors.map(Ee).join("; ")}` : e.errors.length === 1 ? Ee(e.errors[0]) : Ee(e.message);
    this.notify(t, "error");
  }
  render() {
    var m, v, f, b, g, w, k, $;
    const e = this.editor, t = e == null ? void 0 : e.model.plan.id, n = this.plans.find((x) => x.id === t), s = (n == null ? void 0 : n.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, a = ((m = this.live) == null ? void 0 : m.forces.size) ?? 0, r = [...(((v = this.live) == null ? void 0 : v.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([x, B]) => `${x} = ${B}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun", h = this.layout.size === "phone", u = this.layout.size !== "full", d = this.layout.drawers, p = y`<button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!e || !!this.revView} @click=${() => this.save()}>
          ${J("save")}<span class="label">${l("Save")}</span>${e != null && e.history.dirty ? y`<span class="dirty"></span>` : ""}
        </button>`;
    return y`
      <div class="toolbar">
        ${this.renderMenuButton()}
        ${d ? y`<button class="navtoggle ${this.navDrawer ? "on" : ""}" title=${l("Plans")} @click=${() => {
      this.libDrawer = !1, this.navDrawer = !this.navDrawer;
    }}>${J("list", 20)}</button>` : ""}
        <div class="brand"><span class="logo">${J("logo", 18)}</span><span>YAAC<span class="version">${Qp}</span></span></div>
        <div class="select">
          <select title=${l("Choose plan")} @change=${(x) => this.open(x.target.value)}>
            ${this.plans.map(
      (x) => y`<option value=${x.id} ?selected=${x.id === t}>${(x.id === t ? e.model.plan.name : x.name) || x.id}</option>`
    )}
            ${e && !n ? y`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${e.model.plan.name}` : `${e.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        ${u ? y`<button class="more ${this.toolMenu ? "on" : ""}" title=${l("More")} @click=${(x) => this.openToolMenu(x)}>${J("more", 20)}</button>` : y`<div class="group">
          <button title=${l("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${J("file")}<span class="label">${l("New")}</span></button>
          <button title=${l("Duplicate")} ?disabled=${!e || o || !!this.typeEdit} @click=${() => this.duplicate()}>${J("copy")}</button>
          <button title=${l("Export as JSON")} ?disabled=${!e || !!this.typeEdit} @click=${() => this.exportCurrent()}>${J("download")}</button>
          <button title=${l("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${J("upload")}</button>
          <button title=${this.typeEdit ? l("Delete block type") : l("Delete plan")} ?disabled=${!e || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${J("trash")}</button>
          <button title=${this.typeEdit ? l("Block type settings") : l("Plan settings")} ?disabled=${!e || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${J("gear")}</button>
          <button title=${l("Versions")} ?disabled=${!n || !!this.typeEdit} @click=${() => this.dialog = { kind: "history" }}>${J("history")}</button>
        </div>
        <div class="group">
          <button title=${l("Undo (Ctrl+Z)")} ?disabled=${o || !(e != null && e.history.canUndo)} @click=${() => e == null ? void 0 : e.undo()}>${J("undo")}</button>
          <button title=${l("Redo (Ctrl+Y)")} ?disabled=${o || !(e != null && e.history.canRedo)} @click=${() => e == null ? void 0 : e.redo()}>${J("redo")}</button>
          <button title=${l("Properties (double-click, Enter)")} ?disabled=${o || !(e != null && e.singleBlock)}
            @click=${() => this.editBlock((e == null ? void 0 : e.singleBlock) ?? null)}>${J("sliders")}</button>
          <button title=${l("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !e}
            @click=${() => this.arrange()}>${J("layout")}<span class="label">${l("Arrange")}</span></button>
          <button title=${l("Save selection as snippet")} ?disabled=${o || !(e != null && e.selection.size)}
            @click=${() => this.saveSnippet()}>${J("snippet")}</button>
          <button title=${l("Delete selection (Del)")} ?disabled=${o || !(e != null && e.selection.size)} @click=${() => e == null ? void 0 : e.deleteSelection()}>
            ${J("trash")}
          </button>
        </div>`}
        ${h ? y`${p}<span class="break"></span>` : ""}
        <div class="mode">
          <button class=${o ? "" : "on"} title=${l("Edit")} ?disabled=${!e} @click=${() => {
      this.closeRevision(), this.stopLive();
    }}>
            ${J("edit")}<span class="label">Edit</span></button>
          <button class="${this.backtest ? "on backtest" : ""}" ?disabled=${!e || !!this.typeEdit}
            title=${l("Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them")}
            @click=${() => this.backtest ? void 0 : this.goBacktest()}>${J("chart")}<span class="label">${l("Backtest")}</span></button>
          <button class="${this.sim ? "on sim" : ""}" ?disabled=${!e || !!this.typeEdit || this.simStarting}
            title=${l("Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)")}
            @click=${() => this.goSim()}>${J("flask")}<span class="label">${this.simStarting ? l("Starting…") : l("Simulation")}</span><span class="beta" title=${l("Beta: still being tested, may change")}>${l("BETA")}</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" ?disabled=${!e || !n}
            title=${n ? l("Online: live values, click an output to force it") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => this.goOnline()}>${J("play")}<span class="label">Online</span></button>
        </div>
        ${n && !this.typeEdit ? y`<button title=${n.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${n.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${a ? y`<span class="chip forces" title="${r}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${a === 1 ? l("1 force active") : l("{n} forces active", { n: a })}</span>` : ""}
        ${e ? y`${this.typeEdit ? y`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((f = this.typeEdit.used_by) == null ? void 0 : f.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((b = this.typeEdit.used_by) == null ? void 0 : b.plans.length) ?? 0 })}</span>` : y`<span class="chip status ${s}" title=${Qn(n)}
                    @click=${() => h && this.notify(`${l(Ys[s] ?? s)}${Qn(n) ? ` – ${Qn(n)}` : ""}`)}><span class="led"></span><span class="txt">${l(Ys[s] ?? s)}</span></span>`}
              ${o && ((g = this.live) != null && g.load) ? y`<span class="chip count" title=${Wh(this.live.load)}>${Uh(this.live.load)}</span>` : ""}
              ${this.codePolicy && !this.codePolicy.code && Co(e.model.plan.blocks).length ? y`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: e.model.plan.blocks.length })}</span>` : ""}
        ${this.lockable && !o ? y`<button class="lock ${this.locked ? "on" : ""}" title=${this.locked ? l("Unlock editing") : l("Lock editing (view only)")}
              @click=${() => this.toggleLock()}>${J(this.locked ? "lock" : "unlock", 20)}</button>` : ""}
        ${d && !o ? y`<button class="libtoggle ${this.libDrawer ? "on" : ""}" title=${l("Blocks")} @click=${() => {
      this.navDrawer = !1, this.libDrawer = !this.libDrawer;
    }}>${J("blocks", 20)}</button>` : ""}
        ${u ? "" : y`<button title=${l(Ma[this.themeMode])} @click=${() => this.toggleTheme()}>${J(c)}</button>
          <span class="divider"></span>`}
        ${h ? "" : p}
      </div>
      <div class="main ${this.sim ? "sim" : this.live ? "online" : this.backtest ? "backtest" : ""}" @yaac-port-pick=${(x) => this.pickPort(x.detail.id, x.detail.port, x.detail.dir)} @yaac-force=${(x) => this.setForce(x.detail.id, x.detail.port, x.detail.value)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-ref-jump=${(x) => this.jumpRef(x.detail.id, x.detail.x, x.detail.y)}
        @yaac-tune=${(x) => this.tuneBlock(x.detail.id)}
        @yaac-hand=${(x) => this.setHand(x.detail.id, x.detail.port, x.detail.change)} @yaac-edit-block=${(x) => this.editBlock(x.detail.id)}
        @keydown=${(x) => {
      (x.ctrlKey || x.metaKey) && x.key.toLowerCase() === "s" && !o && (x.preventDefault(), this.save()), x.key === "Escape" && this.drill.length ? this.drill = this.drill.slice(0, -1) : x.key === "Escape" && this.revView && this.closeRevision();
    }}
        @yaac-drill=${(x) => this.drillInto(x.detail.id)}>
        ${d ? "" : this.renderNav()}
        ${o || d && !this.libDrawer ? "" : y`<yaac-library class=${d ? "drawer" : ""} .drawer=${d} .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-drawer-close=${() => this.libDrawer = !1}
          @yaac-block-insert=${(x) => {
      var B;
      this.libDrawer = !1, (B = this.canvas) == null || B.insertAtCenter(x.detail.type);
    }}
          @yaac-snippet-insert=${(x) => {
      this.libDrawer = !1, this.insertSnippet(x.detail.id);
    }}
          @yaac-snippet-delete=${(x) => this.deleteSnippet(x.detail.id)}
          @yaac-type-open=${(x) => this.openType(x.detail.id)}></yaac-library>`}
        <div class="sab-probe" aria-hidden="true"></div>
        <div class="work">
          ${this.renderLog()}
          ${this.renderCrumbs()}${this.renderRevBar()}${this.renderSheetOff()}
          <yaac-canvas .editor=${((w = this.revView) == null ? void 0 : w.editor) ?? ((k = this.drill.at(-1)) == null ? void 0 : k.editor) ?? e} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest || !!this.revView} .pick=${!!this.backtest}
            .locked=${this.lockable && this.locked && !o} .sim=${!!this.sim} .fed=${(($ = this.drill.at(-1)) == null ? void 0 : $.fed) ?? tf}
            @yaac-snippet-inserted=${(x) => this.snippetInserted(x.detail.name, x.detail.ids)}></yaac-canvas>
          ${this.renderTrend()}
          ${this.renderSimBar()}
          ${this.revView ? this.renderTabs(this.revView.editor, !0) : e && !this.drill.length ? this.renderTabs(e, o) : ""}
        </div>
        ${d && (this.navDrawer || this.libDrawer && !o) ? y`<div class="scrim" @click=${() => this.navDrawer = this.libDrawer = !1}></div>` : ""}
        ${d && this.navDrawer ? this.renderNav(!0) : ""}
        ${this.renderDialog()}${this.renderNavMenu()}${this.renderRefMenu()}${this.renderToolMenu()}
        ${this.message ? y`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
Xi.styles = [
  Yp,
  Pe`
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
      .ctxmenu .ctxhead { padding: 5px 12px 3px; font-size: 11px; color: var(--yaac-muted); text-transform: uppercase; letter-spacing: 0.04em; }
      .ctxmenu button.cur { font-weight: 600; }
      .nav .sheet { padding: 3px 8px 3px 26px; border-radius: 6px; cursor: pointer; color: var(--yaac-muted); }
      .nav .sheet:hover { background: var(--yaac-surface-2); }
      .nav .sheet.on { color: var(--yaac-accent); font-weight: 600; }
      .nav .sheet.off, .tab.off { opacity: 0.55; text-decoration: line-through; }
      .offb { display: inline-block; margin-left: 4px; padding: 0 5px; border-radius: 5px; font-size: 10px; font-weight: 700; line-height: 15px;
        text-transform: uppercase; text-decoration: none; background: var(--yaac-muted); color: var(--yaac-surface); }
      .sheetoff { left: 20px; right: 20px; transform: none; width: fit-content; max-width: calc(100% - 40px); margin: 0 auto;
        white-space: normal; border-color: var(--yaac-muted); }
      .sheetoff .offb { margin-left: 0; flex-shrink: 0; }
      .sheetoff button.txt { height: 26px; padding: 0 10px; font-size: 12px; flex-shrink: 0; }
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
      .sab-probe { position: absolute; width: 0; height: var(--yaac-sab); visibility: hidden; pointer-events: none; }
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
let F = Xi;
X([
  R({ attribute: !1 })
], F.prototype, "hass");
X([
  R({ type: Boolean, reflect: !0 })
], F.prototype, "narrow");
X([
  R({ attribute: !1 })
], F.prototype, "api");
X([
  C()
], F.prototype, "catalog");
X([
  C()
], F.prototype, "codePolicy");
X([
  C()
], F.prototype, "plans");
X([
  C()
], F.prototype, "editor");
X([
  C()
], F.prototype, "message");
X([
  C()
], F.prototype, "messageKind");
X([
  C()
], F.prototype, "dialog");
X([
  C()
], F.prototype, "revView");
X([
  C()
], F.prototype, "deleted");
X([
  R({ attribute: !1 })
], F.prototype, "themeMode");
X([
  C()
], F.prototype, "live");
X([
  C()
], F.prototype, "liveVersion");
X([
  C()
], F.prototype, "backtest");
X([
  C()
], F.prototype, "sim");
X([
  C()
], F.prototype, "simStart");
X([
  C()
], F.prototype, "starting");
X([
  C()
], F.prototype, "btLimit");
X([
  C()
], F.prototype, "btScenario");
X([
  C()
], F.prototype, "navOpen");
X([
  C()
], F.prototype, "layout");
X([
  C()
], F.prototype, "navDrawer");
X([
  C()
], F.prototype, "libDrawer");
X([
  C()
], F.prototype, "toolMenu");
X([
  C()
], F.prototype, "locked");
X([
  C()
], F.prototype, "dropSheet");
X([
  C()
], F.prototype, "navCtx");
X([
  C()
], F.prototype, "refCtx");
X([
  C()
], F.prototype, "renaming");
X([
  C()
], F.prototype, "dragPlan");
X([
  C()
], F.prototype, "haLog");
X([
  C()
], F.prototype, "logOpen");
X([
  C()
], F.prototype, "logTab");
X([
  C()
], F.prototype, "evFilter");
X([
  C()
], F.prototype, "evVersion");
X([
  C()
], F.prototype, "logSeen");
X([
  C()
], F.prototype, "dropGroup");
X([
  C()
], F.prototype, "snippets");
X([
  C()
], F.prototype, "typeEdit");
X([
  C()
], F.prototype, "drill");
X([
  Nl("yaac-canvas")
], F.prototype, "canvas");
Se("yaac-panel", F);
export {
  F as YaacPanel
};
