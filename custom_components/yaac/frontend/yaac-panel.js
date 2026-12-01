function Nt(i, t, e = customElements) {
  return e.get(i) ? !1 : (e.define(i, t), !0);
}
const bo = "yaac-undo:", Ml = 720 * 3600 * 1e3, El = 6e5, Al = 20, Ol = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), Ss = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
function Kn(i) {
  return Array.isArray(i) ? `[${i.map(Kn).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((t) => i[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Kn(i[t])}`).join(",")}}` : JSON.stringify(i);
}
function _l(i) {
  let t = 3735928559, e = 1103547991;
  for (let n = 0; n < i.length; n++) {
    const s = i.charCodeAt(n);
    t = Math.imul(t ^ s, 2654435761), e = Math.imul(e ^ s, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function yi(i) {
  return Object.fromEntries(Object.entries(i).filter(([t]) => !Ol.has(t)));
}
function Zr(i) {
  const t = Object.fromEntries(i.blocks.map((n) => [n.id, n])), e = Object.fromEntries(i.wires.map((n) => [Ss(n), n]));
  return _l(Kn({ f: yi(i), b: t, w: e }));
}
function Fs(i, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(t)])) {
    const s = i[n] === void 0 ? null : i[n], o = t[n] === void 0 ? null : t[n];
    Kn(s) !== Kn(o) && (e[n] = [structuredClone(s), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function Cl(i, t) {
  const e = {}, n = Fs(Object.fromEntries(i.blocks.map((r) => [r.id, r])), Object.fromEntries(t.blocks.map((r) => [r.id, r]))), s = Fs(Object.fromEntries(i.wires.map((r) => [Ss(r), r])), Object.fromEntries(t.wires.map((r) => [Ss(r), r]))), o = Fs(yi(i), yi(t));
  return n && (e.b = n), s && (e.w = s), o && (e.f = o), e;
}
function wo(i, t, e) {
  const n = (o, r, a) => {
    for (const [c, h] of Object.entries(a ?? {})) {
      const u = h[e], d = o.findIndex((p) => r(p) === c);
      if (!u)
        d >= 0 && o.splice(d, 1);
      else if (d >= 0) {
        const p = o[d];
        for (const m of Object.keys(p)) delete p[m];
        Object.assign(p, structuredClone(u));
      } else o.push(structuredClone(u));
    }
  };
  n(i.blocks, (o) => o.id, t.b), n(i.wires, Ss, t.w);
  const s = i;
  for (const [o, r] of Object.entries(t.f ?? {})) {
    const a = r[e];
    a === null ? delete s[o] : s[o] = structuredClone(a);
  }
}
class Tl {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    wo(t.plan, this.step.d, 1);
  }
  undo(t) {
    wo(t.plan, this.step.d, 0);
  }
}
class Pl {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return bo + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let n = e.steps.map((s) => s.h).lastIndexOf(Zr(t)) + 1;
    return !n && e.saved && e.saved.rev === t.rev && (n = e.saved.n), e.steps.slice(0, n);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const n = Date.now();
    let s = t.filter((a) => n - a.t < Ml).slice(-200), o = t.length - s.length;
    const r = () => {
      const a = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: s, saved: a });
    };
    for (; s.length && r().length > El; ) {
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
  prune(t = Al) {
    var n;
    const e = [];
    for (let s = 0; s < this.storage.length; s++) {
      const o = this.storage.key(s);
      if (!(!(o != null && o.startsWith(bo)) || o === this.key))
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
const Nl = {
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
  "message to {id}": "Nachricht an {id}",
  "poll of {id}": "Abfrage von {id}",
  "The id is made when the plan is saved.": "Die Id wird beim Speichern des Plans erzeugt.",
  "Copy URL": "URL kopieren",
  Copied: "Kopiert",
  "Anyone who knows this URL can send to the block: share it like a password.": "Wer diese URL kennt, kann an den Baustein senden: wie ein Passwort weitergeben.",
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
  "no maximum": "kein Maximum",
  "A whole number of at least {min}": "Eine ganze Zahl ab {min}",
  "At most {n}: raise the limit under Limits for more.": "Höchstens {n}: für mehr die Grenze unter Grenzen erhöhen.",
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
let Pe = "en";
function Bl(i) {
  const t = i != null && i.toLowerCase().startsWith("de") ? "de" : "en", e = t !== Pe;
  return Pe = t, e;
}
function xo() {
  return Pe;
}
function l(i, t) {
  const e = Pe === "de" ? Nl[i] ?? i : i;
  return t ? e.replace(/\{(\w+)\}/g, (n, s) => s in t ? String(t[s]) : n) : e;
}
function zl() {
  return Pe === "de" ? "de-DE" : "en-US";
}
function qs(i, t = Pe) {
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
      const h = Object.fromEntries(Object.entries(c.expose).map(([u, d]) => [u, { ...d, name: r[c.id] }]));
      return { ...c, expose: h };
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
function ko(i, t = Pe) {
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
const Rl = [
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
function Rt(i) {
  if (Pe === "en") return i;
  for (const [t, e] of Rl) {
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
const gs = globalThis, _i = gs.ShadowRoot && (gs.ShadyCSS === void 0 || gs.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Ci = Symbol(), $o = /* @__PURE__ */ new WeakMap();
let Yr = class {
  constructor(t, e, n) {
    if (this._$cssResult$ = !0, n !== Ci) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (_i && t === void 0) {
      const n = e !== void 0 && e.length === 1;
      n && (t = $o.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), n && $o.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Ll = (i) => new Yr(typeof i == "string" ? i : i + "", void 0, Ci), Vt = (i, ...t) => {
  const e = i.length === 1 ? i[0] : t.reduce((n, s, o) => n + ((r) => {
    if (r._$cssResult$ === !0) return r.cssText;
    if (typeof r == "number") return r;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + r + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + i[o + 1], i[0]);
  return new Yr(e, i, Ci);
}, Dl = (i, t) => {
  if (_i) i.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const n = document.createElement("style"), s = gs.litNonce;
    s !== void 0 && n.setAttribute("nonce", s), n.textContent = e.cssText, i.appendChild(n);
  }
}, So = _i ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const n of t.cssRules) e += n.cssText;
  return Ll(e);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Il, defineProperty: jl, getOwnPropertyDescriptor: Hl, getOwnPropertyNames: Ul, getOwnPropertySymbols: Wl, getPrototypeOf: Vl } = Object, Oe = globalThis, Mo = Oe.trustedTypes, Fl = Mo ? Mo.emptyScript : "", Ks = Oe.reactiveElementPolyfillSupport, Vn = (i, t) => i, Ms = { toAttribute(i, t) {
  switch (t) {
    case Boolean:
      i = i ? Fl : null;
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
} }, Ti = (i, t) => !Il(i, t), Eo = { attribute: !0, type: String, converter: Ms, reflect: !1, useDefault: !1, hasChanged: Ti };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), Oe.litPropertyMetadata ?? (Oe.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let dn = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = Eo) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const n = Symbol(), s = this.getPropertyDescriptor(t, n, e);
      s !== void 0 && jl(this.prototype, t, s);
    }
  }
  static getPropertyDescriptor(t, e, n) {
    const { get: s, set: o } = Hl(this.prototype, t) ?? { get() {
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
    return this.elementProperties.get(t) ?? Eo;
  }
  static _$Ei() {
    if (this.hasOwnProperty(Vn("elementProperties"))) return;
    const t = Vl(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(Vn("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Vn("properties"))) {
      const e = this.properties, n = [...Ul(e), ...Wl(e)];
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
      for (const s of n) e.unshift(So(s));
    } else t !== void 0 && e.push(So(t));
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
    return Dl(t, this.constructor.elementStyles), t;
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
      const r = (((o = n.converter) == null ? void 0 : o.toAttribute) !== void 0 ? n.converter : Ms).toAttribute(e, n.type);
      this._$Em = t, r == null ? this.removeAttribute(s) : this.setAttribute(s, r), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, r;
    const n = this.constructor, s = n._$Eh.get(t);
    if (s !== void 0 && this._$Em !== s) {
      const a = n.getPropertyOptions(s), c = typeof a.converter == "function" ? { fromAttribute: a.converter } : ((o = a.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? a.converter : Ms;
      this._$Em = s;
      const h = c.fromAttribute(e, a.type);
      this[s] = h ?? ((r = this._$Ej) == null ? void 0 : r.get(s)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(t, e, n, s = !1, o) {
    var r;
    if (t !== void 0) {
      const a = this.constructor;
      if (s === !1 && (o = this[t]), n ?? (n = a.getPropertyOptions(t)), !((n.hasChanged ?? Ti)(o, e) || n.useDefault && n.reflect && o === ((r = this._$Ej) == null ? void 0 : r.get(t)) && !this.hasAttribute(a._$Eu(t, n)))) return;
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
dn.elementStyles = [], dn.shadowRootOptions = { mode: "open" }, dn[Vn("elementProperties")] = /* @__PURE__ */ new Map(), dn[Vn("finalized")] = /* @__PURE__ */ new Map(), Ks == null || Ks({ ReactiveElement: dn }), (Oe.reactiveElementVersions ?? (Oe.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Fn = globalThis, Ao = (i) => i, Es = Fn.trustedTypes, Oo = Es ? Es.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, Qr = "$lit$", Ae = `lit$${Math.random().toFixed(9).slice(2)}$`, ta = "?" + Ae, ql = `<${ta}>`, Je = document, Gn = () => Je.createComment(""), Xn = (i) => i === null || typeof i != "object" && typeof i != "function", Pi = Array.isArray, Kl = (i) => Pi(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", Gs = `[ 	
\f\r]`, Ln = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, _o = /-->/g, Co = />/g, Ie = RegExp(`>|${Gs}(?:([^\\s"'>=/]+)(${Gs}*=${Gs}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), To = /'/g, Po = /"/g, ea = /^(?:script|style|textarea|title)$/i, na = (i) => (t, ...e) => ({ _$litType$: i, strings: t, values: e }), g = na(1), H = na(2), fe = Symbol.for("lit-noChange"), j = Symbol.for("lit-nothing"), No = /* @__PURE__ */ new WeakMap(), Ve = Je.createTreeWalker(Je, 129);
function sa(i, t) {
  if (!Pi(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Oo !== void 0 ? Oo.createHTML(t) : t;
}
const Gl = (i, t) => {
  const e = i.length - 1, n = [];
  let s, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", r = Ln;
  for (let a = 0; a < e; a++) {
    const c = i[a];
    let h, u, d = -1, p = 0;
    for (; p < c.length && (r.lastIndex = p, u = r.exec(c), u !== null); ) p = r.lastIndex, r === Ln ? u[1] === "!--" ? r = _o : u[1] !== void 0 ? r = Co : u[2] !== void 0 ? (ea.test(u[2]) && (s = RegExp("</" + u[2], "g")), r = Ie) : u[3] !== void 0 && (r = Ie) : r === Ie ? u[0] === ">" ? (r = s ?? Ln, d = -1) : u[1] === void 0 ? d = -2 : (d = r.lastIndex - u[2].length, h = u[1], r = u[3] === void 0 ? Ie : u[3] === '"' ? Po : To) : r === Po || r === To ? r = Ie : r === _o || r === Co ? r = Ln : (r = Ie, s = void 0);
    const m = r === Ie && i[a + 1].startsWith("/>") ? " " : "";
    o += r === Ln ? c + ql : d >= 0 ? (n.push(h), c.slice(0, d) + Qr + c.slice(d) + Ae + m) : c + Ae + (d === -2 ? a : m);
  }
  return [sa(i, o + (i[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), n];
};
class Jn {
  constructor({ strings: t, _$litType$: e }, n) {
    let s;
    this.parts = [];
    let o = 0, r = 0;
    const a = t.length - 1, c = this.parts, [h, u] = Gl(t, e);
    if (this.el = Jn.createElement(h, n), Ve.currentNode = this.el.content, e === 2 || e === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (s = Ve.nextNode()) !== null && c.length < a; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const d of s.getAttributeNames()) if (d.endsWith(Qr)) {
          const p = u[r++], m = s.getAttribute(d).split(Ae), y = /([.?@])?(.*)/.exec(p);
          c.push({ type: 1, index: o, name: y[2], strings: m, ctor: y[1] === "." ? Jl : y[1] === "?" ? Zl : y[1] === "@" ? Yl : zs }), s.removeAttribute(d);
        } else d.startsWith(Ae) && (c.push({ type: 6, index: o }), s.removeAttribute(d));
        if (ea.test(s.tagName)) {
          const d = s.textContent.split(Ae), p = d.length - 1;
          if (p > 0) {
            s.textContent = Es ? Es.emptyScript : "";
            for (let m = 0; m < p; m++) s.append(d[m], Gn()), Ve.nextNode(), c.push({ type: 2, index: ++o });
            s.append(d[p], Gn());
          }
        }
      } else if (s.nodeType === 8) if (s.data === ta) c.push({ type: 2, index: o });
      else {
        let d = -1;
        for (; (d = s.data.indexOf(Ae, d + 1)) !== -1; ) c.push({ type: 7, index: o }), d += Ae.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const n = Je.createElement("template");
    return n.innerHTML = t, n;
  }
}
function $n(i, t, e = i, n) {
  var r, a;
  if (t === fe) return t;
  let s = n !== void 0 ? (r = e._$Co) == null ? void 0 : r[n] : e._$Cl;
  const o = Xn(t) ? void 0 : t._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== o && ((a = s == null ? void 0 : s._$AO) == null || a.call(s, !1), o === void 0 ? s = void 0 : (s = new o(i), s._$AT(i, e, n)), n !== void 0 ? (e._$Co ?? (e._$Co = []))[n] = s : e._$Cl = s), s !== void 0 && (t = $n(i, s._$AS(i, t.values), s, n)), t;
}
let Xl = class {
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
    const { el: { content: e }, parts: n } = this._$AD, s = ((t == null ? void 0 : t.creationScope) ?? Je).importNode(e, !0);
    Ve.currentNode = s;
    let o = Ve.nextNode(), r = 0, a = 0, c = n[0];
    for (; c !== void 0; ) {
      if (r === c.index) {
        let h;
        c.type === 2 ? h = new En(o, o.nextSibling, this, t) : c.type === 1 ? h = new c.ctor(o, c.name, c.strings, this, t) : c.type === 6 && (h = new Ql(o, this, t)), this._$AV.push(h), c = n[++a];
      }
      r !== (c == null ? void 0 : c.index) && (o = Ve.nextNode(), r++);
    }
    return Ve.currentNode = Je, s;
  }
  p(t) {
    let e = 0;
    for (const n of this._$AV) n !== void 0 && (n.strings !== void 0 ? (n._$AI(t, n, e), e += n.strings.length - 2) : n._$AI(t[e])), e++;
  }
};
class En {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, n, s) {
    this.type = 2, this._$AH = j, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = n, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    t = $n(this, t, e), Xn(t) ? t === j || t == null || t === "" ? (this._$AH !== j && this._$AR(), this._$AH = j) : t !== this._$AH && t !== fe && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Kl(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== j && Xn(this._$AH) ? this._$AA.nextSibling.data = t : this.T(Je.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: n } = t, s = typeof n == "number" ? this._$AC(t) : (n.el === void 0 && (n.el = Jn.createElement(sa(n.h, n.h[0]), this.options)), n);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === s) this._$AH.p(e);
    else {
      const r = new Xl(s, this), a = r.u(this.options);
      r.p(e), this.T(a), this._$AH = r;
    }
  }
  _$AC(t) {
    let e = No.get(t.strings);
    return e === void 0 && No.set(t.strings, e = new Jn(t)), e;
  }
  k(t) {
    Pi(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let n, s = 0;
    for (const o of t) s === e.length ? e.push(n = new En(this.O(Gn()), this.O(Gn()), this, this.options)) : n = e[s], n._$AI(o), s++;
    s < e.length && (this._$AR(n && n._$AB.nextSibling, s), e.length = s);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var n;
    for ((n = this._$AP) == null ? void 0 : n.call(this, !1, !0, e); t !== this._$AB; ) {
      const s = Ao(t).nextSibling;
      Ao(t).remove(), t = s;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
let zs = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, n, s, o) {
    this.type = 1, this._$AH = j, this._$AN = void 0, this.element = t, this.name = e, this._$AM = s, this.options = o, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(new String()), this.strings = n) : this._$AH = j;
  }
  _$AI(t, e = this, n, s) {
    const o = this.strings;
    let r = !1;
    if (o === void 0) t = $n(this, t, e, 0), r = !Xn(t) || t !== this._$AH && t !== fe, r && (this._$AH = t);
    else {
      const a = t;
      let c, h;
      for (t = o[0], c = 0; c < o.length - 1; c++) h = $n(this, a[n + c], e, c), h === fe && (h = this._$AH[c]), r || (r = !Xn(h) || h !== this._$AH[c]), h === j ? t = j : t !== j && (t += (h ?? "") + o[c + 1]), this._$AH[c] = h;
    }
    r && !s && this.j(t);
  }
  j(t) {
    t === j ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
class Jl extends zs {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === j ? void 0 : t;
  }
}
let Zl = class extends zs {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== j);
  }
};
class Yl extends zs {
  constructor(t, e, n, s, o) {
    super(t, e, n, s, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = $n(this, t, e, 0) ?? j) === fe) return;
    const n = this._$AH, s = t === j && n !== j || t.capture !== n.capture || t.once !== n.once || t.passive !== n.passive, o = t !== j && (n === j || s);
    s && this.element.removeEventListener(this.name, this, n), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Ql {
  constructor(t, e, n) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = n;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    $n(this, t);
  }
}
const tc = { I: En }, Xs = Fn.litHtmlPolyfillSupport;
Xs == null || Xs(Jn, En), (Fn.litHtmlVersions ?? (Fn.litHtmlVersions = [])).push("3.3.3");
const ec = (i, t, e) => {
  const n = (e == null ? void 0 : e.renderBefore) ?? t;
  let s = n._$litPart$;
  if (s === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    n._$litPart$ = s = new En(t.insertBefore(Gn(), o), o, void 0, e ?? {});
  }
  return s._$AI(i), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ke = globalThis;
let Ut = class extends dn {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = ec(e, this.renderRoot, this.renderOptions);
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
    return fe;
  }
};
var Jr;
Ut._$litElement$ = !0, Ut.finalized = !0, (Jr = Ke.litElementHydrateSupport) == null || Jr.call(Ke, { LitElement: Ut });
const Js = Ke.litElementPolyfillSupport;
Js == null || Js({ LitElement: Ut });
(Ke.litElementVersions ?? (Ke.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const nc = { attribute: !0, type: String, converter: Ms, reflect: !1, hasChanged: Ti }, sc = (i = nc, t, e) => {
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
function I(i) {
  return (t, e) => typeof e == "object" ? sc(i, t, e) : ((n, s, o) => {
    const r = s.hasOwnProperty(o);
    return s.constructor.createProperty(o, n), r ? Object.getOwnPropertyDescriptor(s, o) : void 0;
  })(i, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function C(i) {
  return I({ ...i, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ic = (i, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(i, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function oc(i, t) {
  return (e, n, s) => {
    const o = (r) => {
      var a;
      return ((a = r.renderRoot) == null ? void 0 : a.querySelector(i)) ?? null;
    };
    return ic(e, n, { get() {
      return o(this);
    } });
  };
}
class gn extends Error {
  constructor(t, e, n = [], s) {
    super(e), this.code = t, this.errors = n, this.impact = s;
  }
}
class rc {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const n = e;
      throw new gn(n.code ?? "unknown", n.message ?? String(e), n.errors ?? [], n.impact);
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
  setSheets(t, e, n) {
    return this.ws({ type: "yaac/plans/sheets", plan_id: t, sheets: e, rev: n });
  }
  subscribeLive(t, e) {
    return this.subscribe(e, { type: "yaac/live/subscribe", plan_id: t });
  }
  async subscribe(t, e) {
    if (!this.hass.connection) throw new gn("unsupported", "no websocket connection");
    try {
      const n = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(n()).catch(() => {
      });
    } catch (n) {
      const s = n;
      throw new gn(s.code ?? "unknown", s.message ?? String(n));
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
const ac = { id: "1", name: "Sheet 1" }, pe = "General", lc = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], ia = (i) => lc.includes(i), oa = (i) => i.startsWith("REF_OUT_"), cc = (i) => ia(i) && /_(TEXT|DATA)$/.test(i);
function Qt(i) {
  var t;
  return (t = i.sheets) != null && t.length ? i.sheets : [ac];
}
function Kt(i, t) {
  const e = Qt(i);
  return t.sheet && e.some((n) => n.id === t.sheet) ? t.sheet : e[0].id;
}
const ue = (i) => i.enabled !== !1;
function hc(i, t, e) {
  return i.map((n) => {
    if (n.id !== t) return n;
    const { enabled: s, ...o } = n;
    return e ? o : { ...o, enabled: !1 };
  });
}
function dc(i, t, e, n) {
  const s = n && e && Qt(i).length > 1;
  return { move: s, remove: s && !i.blocks.some((o) => Kt(i, o) === t) };
}
function uc(i) {
  const t = new Set(Qt(i).map((n) => n.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function pc(i, t, e) {
  const n = new Map(i.blocks.map((s) => [s.id, t.has(s.id) ? e : Kt(i, s)]));
  return i.wires.filter((s) => n.get(s.from[0]) !== n.get(s.to[0]));
}
function fc(i) {
  var n;
  const t = /* @__PURE__ */ new Map();
  for (const s of i) {
    const o = ((n = s.group) == null ? void 0 : n.trim()) || pe;
    (t.get(o) ?? t.set(o, []).get(o)).push(s);
  }
  const e = (s) => (s.name || s.id).toLocaleLowerCase();
  return [...t.entries()].sort(([s], [o]) => s === pe ? -1 : o === pe ? 1 : s.localeCompare(o)).map(([s, o]) => ({ group: s, plans: o.sort((r, a) => e(r).localeCompare(e(a))) }));
}
class rn {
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
class Bo {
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
function mc(i) {
  const t = Qt(i);
  return i.blocks.filter((e) => ia(e.type)).map((e) => {
    var s;
    const n = Kt(i, e);
    return {
      name: String(e.params.name ?? ""),
      dir: oa(e.type) ? "out" : "in",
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
function ra(i, t) {
  return [...i.filter((e) => e.plan_id !== t.id), ...mc(t)];
}
function aa(i, t) {
  const e = /* @__PURE__ */ new Map(), n = (s) => s.plan_id === t.id ? s.sheet_name || s.sheet : `${s.plan_name} / ${s.sheet_name || s.sheet}`;
  for (const s of i) {
    if (s.plan_id !== t.id) continue;
    const o = i.filter((c) => c.name === s.name && c.dir !== s.dir && s.name), r = s.dir === "out" ? "→" : "←";
    let a;
    s.name ? o.length ? o.length === 1 ? a = `${r} ${n(o[0])}` : s.dir === "in" ? a = l("← {n} senders", { n: o.length }) : a = l("{arrow} {n} targets", { arrow: r, n: o.length }) : a = s.dir === "out" ? l("→ (unused)") : l("← no source!") : a = l("no name"), e.set(s.block_id, { label: a, targets: o, ok: !!o.length || s.dir === "out" });
  }
  return e;
}
function yc(i, t, e) {
  const n = aa(i, t).get(e);
  if (!n) return [];
  const s = n.targets.map((r) => ({
    label: `${r.plan_name || r.plan_id} / ${r.sheet_name || r.sheet} / ${r.block_id}`,
    plan_id: r.plan_id,
    sheet: r.sheet,
    block_id: r.block_id,
    current: r.plan_id === t.id
  })), o = (r, a) => r.localeCompare(a, void 0, { numeric: !0, sensitivity: "base" });
  return s.sort((r, a) => Number(a.current) - Number(r.current) || o(r.label, a.label));
}
function gc(i, t, e, n) {
  const s = t.blocks.find((o) => o.id === e);
  return !s || !oa(s.type) || cc(s.type) || !n ? [] : ra(i, t).filter((o) => o.dir === "in" && o.name === n);
}
class vc {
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
function bc(i, t) {
  let e = 0;
  for (const n of t) {
    const s = i.blocks.find((o) => o.id === n.block_id && o.params.name === n.from);
    s && (s.params = { ...s.params, name: n.to }, e++);
  }
  return e;
}
function wc(i) {
  const t = i.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...i.map((e) => e.name)])].filter(Boolean).sort((e, n) => e.localeCompare(n));
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const xc = { CHILD: 2 }, la = (i) => (...t) => ({ _$litDirective$: i, values: t });
let ca = class {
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
const kc = {}, an = la(class extends ca {
  constructor() {
    super(...arguments), this.ot = kc;
  }
  render(i, t) {
    return t();
  }
  update(i, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((n, s) => n === this.ot[s])) return fe;
    } else if (this.ot === t) return fe;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: $c } = tc, zo = (i) => i, Ro = () => document.createComment(""), Dn = (i, t, e) => {
  var o;
  const n = i._$AA.parentNode, s = t === void 0 ? i._$AB : t._$AA;
  if (e === void 0) {
    const r = n.insertBefore(Ro(), s), a = n.insertBefore(Ro(), s);
    e = new $c(r, a, i, i.options);
  } else {
    const r = e._$AB.nextSibling, a = e._$AM, c = a !== i;
    if (c) {
      let h;
      (o = e._$AQ) == null || o.call(e, i), e._$AM = i, e._$AP !== void 0 && (h = i._$AU) !== a._$AU && e._$AP(h);
    }
    if (r !== s || c) {
      let h = e._$AA;
      for (; h !== r; ) {
        const u = zo(h).nextSibling;
        zo(n).insertBefore(h, s), h = u;
      }
    }
  }
  return e;
}, je = (i, t, e = i) => (i._$AI(t, e), i), Sc = {}, Mc = (i, t = Sc) => i._$AH = t, Ec = (i) => i._$AH, Zs = (i) => {
  i._$AR(), i._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Lo = (i, t, e) => {
  const n = /* @__PURE__ */ new Map();
  for (let s = t; s <= e; s++) n.set(i[s], s);
  return n;
}, Ys = la(class extends ca {
  constructor(i) {
    if (super(i), i.type !== xc.CHILD) throw Error("repeat() can only be used in text expressions");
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
    const s = Ec(i), { values: o, keys: r } = this.dt(t, e, n);
    if (!Array.isArray(s)) return this.ut = r, o;
    const a = this.ut ?? (this.ut = []), c = [];
    let h, u, d = 0, p = s.length - 1, m = 0, y = o.length - 1;
    for (; d <= p && m <= y; ) if (s[d] === null) d++;
    else if (s[p] === null) p--;
    else if (a[d] === r[m]) c[m] = je(s[d], o[m]), d++, m++;
    else if (a[p] === r[y]) c[y] = je(s[p], o[y]), p--, y--;
    else if (a[d] === r[y]) c[y] = je(s[d], o[y]), Dn(i, c[y + 1], s[d]), d++, y--;
    else if (a[p] === r[m]) c[m] = je(s[p], o[m]), Dn(i, s[d], s[p]), p--, m++;
    else if (h === void 0 && (h = Lo(r, m, y), u = Lo(a, d, p)), h.has(a[d])) if (h.has(a[p])) {
      const f = u.get(r[m]), b = f !== void 0 ? s[f] : null;
      if (b === null) {
        const v = Dn(i, s[d]);
        je(v, o[m]), c[m] = v;
      } else c[m] = je(b, o[m]), Dn(i, s[d], b), s[f] = null;
      m++;
    } else Zs(s[p]), p--;
    else Zs(s[d]), d++;
    for (; m <= y; ) {
      const f = Dn(i, c[y + 1]);
      je(f, o[m]), c[m++] = f;
    }
    for (; d <= p; ) {
      const f = s[d++];
      f !== null && Zs(f);
    }
    return this.ut = r, Mc(i, c), fe;
  }
}), _e = 24, vn = 16, Ac = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", Oc = {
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
function Rs(i) {
  return Oc[i];
}
const Ge = "n_inputs";
function ha(i, t = "") {
  return { id: i, name: t, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const et = 10, M = 2 * et, Wt = 20, Tt = 20, gi = 80;
function dt(i, t = et) {
  return Math.round(i / t) * t;
}
function As(i, t = {}) {
  const e = i.variadic;
  if (!e) return Object.keys(i.inputs).length;
  const n = t[Ge];
  return typeof n == "number" && Number.isInteger(n) ? Math.min(Math.max(n, e.min), e.max) : e.min;
}
function te(i, t = {}) {
  return i ? i.variadic ? Object.fromEntries(Object.entries(i.inputs).slice(0, As(i, t))) : i.inputs : {};
}
function Lt(i, t) {
  var e;
  return ((e = i == null ? void 0 : i.labels) == null ? void 0 : e[t]) ?? t;
}
const da = 14, Ne = "NOTE", ut = "FRAME", ua = 36;
function Zn(i) {
  const t = (e, n) => typeof e == "number" ? e : n;
  return {
    w: dt(Math.min(4e3, Math.max(80, t(i.width, 400))), et),
    h: dt(Math.min(4e3, Math.max(60, t(i.height, 240))), et)
  };
}
const pa = 10, _c = 14, Cc = 6.4;
function Tc(i) {
  const t = typeof i.width == "number" ? i.width : 200;
  return dt(Math.min(800, Math.max(80, t)), et);
}
function fa(i, t) {
  return ma(i, Math.max(4, Math.floor((t - 2 * pa) / Cc)));
}
function ma(i, t) {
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
function ya(i, t) {
  const e = Tc(i), n = t ? fa(t, e).length : 1;
  return { w: e, h: dt(n * _c + 2 * pa, et) };
}
function Pt(i, t = {}, e) {
  if (!i) return { w: gi, h: Wt + Tt };
  if (i.box) return { w: i.box.w, h: i.box.h };
  if (i.type === Ne) return ya(t, e);
  if (i.type === ut) return Zn(t);
  if (i.category === "ref") return { w: 6 * et, h: 2 * Tt };
  const n = te(i, t), s = Math.max(Object.keys(n).length, Object.keys(i.outputs).length, 1), o = (u) => Lt(i, u).length, r = Math.max(0, ...Object.keys(n).map(o)) + Math.max(0, ...Object.keys(i.outputs).map(o)), a = Rs(i.type) ? _e + 8 : 0, c = i.labels ? i.symbol.length * 7 + 24 : 0;
  return { w: Math.max(gi, dt(Math.max(r * 7 + 30 + a, c), et * 2)), h: Wt + s * Tt + (i.variadic ? da : 0) };
}
function Ni(i) {
  const { w: t, h: e } = Pt(i), n = (a) => a.length ? Math.max(...a.map((c) => c.length)) * 6.2 + 8 : 0, s = n(Object.keys(i.inputs).map((a) => Lt(i, a))), o = t - n(Object.keys(i.outputs).map((a) => Lt(i, a))), r = Math.max(1, Math.min(1.6, (o - s - 8) / _e, (e - Wt - 8) / vn));
  return { x: (s + o) / 2, y: (Wt + e) / 2, scale: r };
}
const Be = /^AREA_IN_/, ze = /^AREA_OUT_/;
function ga(i) {
  if (Be.test(i.type) || ze.test(i.type)) return String(i.params.name ?? "");
  const t = i.params.entity_id || (i.type === "OUT_DATA" ? i.params.service : "");
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = i.params.value;
  if (e !== null && typeof e == "object") {
    const n = JSON.stringify(e);
    return n.length > 26 ? `${n.slice(0, 25)}…` : n;
  }
  return e == null ? "" : String(e);
}
const Do = 34, Qs = 6;
function va(i) {
  if (!i) return [];
  const t = ma(i, Do);
  if (t.length <= Qs) return t;
  const e = t[Qs - 1].slice(0, Do - 2);
  return [...t.slice(0, Qs - 1), `${e} …`];
}
function ba(i, t) {
  const e = ga(i), n = va(i.comment), s = Math.max(e.length, ...n.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (s - t) / 2), h: (e ? 13 : 0) + n.length * 11 + 8 };
}
function le(i, t) {
  const { w: e, h: n } = Pt(t, i.params, i.comment);
  return { x: i.x, y: i.y, w: e, h: n };
}
function xt(i, t) {
  if (!t) return [];
  const { w: e } = Pt(t, i.params);
  if (t.box) return t.box.ports.map((s) => ({ ...s, x: i.x + s.x, y: i.y + s.y }));
  const n = [];
  if (t.category === "ref") {
    const s = i.y + Tt;
    for (const o of Object.keys(t.inputs)) n.push({ name: o, x: i.x, y: s, dir: "in" });
    for (const o of Object.keys(t.outputs)) n.push({ name: o, x: i.x + e, y: s, dir: "out" });
    return n;
  }
  return Object.keys(te(t, i.params)).forEach(
    (s, o) => n.push({ name: s, x: i.x, y: i.y + Wt + o * Tt + Tt / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (s, o) => n.push({ name: s, x: i.x + e, y: i.y + Wt + o * Tt + Tt / 2, dir: "out" })
  ), n;
}
function wa(i, t, e = 15) {
  if (t.x >= i.x + 2 * e) {
    const s = dt((i.x + t.x) / 2);
    return [i, { x: s, y: i.y }, { x: s, y: t.y }, t];
  }
  const n = Math.round((i.y + t.y) / 2);
  return [i, { x: i.x + e, y: i.y }, { x: i.x + e, y: n }, { x: t.x - e, y: n }, { x: t.x - e, y: t.y }, t];
}
function ln(i, t) {
  const e = Math.round(t.c);
  (i.get(e) ?? i.set(e, []).get(e)).push(t);
}
const Os = Math.ceil(et / 2) - 1;
function xa(i, t, e, n, s) {
  const o = Math.round(t);
  for (let r = -Os; r <= Os; r++) {
    const a = i.get(o + r);
    if (a) {
      for (const c of a) if (c.net !== s && c.lo < n - 0.5 && e < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function cn(i, t, e, n, s) {
  const o = Math.round(t);
  let r = 0;
  for (let a = -Os; a <= Os; a++) {
    const c = i.get(o + a);
    if (c)
      for (const h of c) {
        const u = Math.min(n, h.hi) - Math.max(e, h.lo);
        h.net !== s && u > 0.5 && (r += Rc + u);
      }
  }
  return r;
}
function ti(i, t, e, n, s) {
  return xa(i, t, Math.min(e, n), Math.max(e, n), s) ? Sa : 0;
}
const ka = 300, _s = 120, Pc = 60;
function $a(i, t) {
  if (i.type === ut) return [];
  const { w: e, h: n } = Pt(t, i.params, i.comment), [s, o] = An(i, t), r = [{ x: i.x, y: i.y, w: e, h: n, hit: ka }];
  return s && r.push({ ...s, hit: _s }), o && r.push({ ...o, hit: _s / 2 }), r;
}
const Nc = et;
function An(i, t) {
  if (i.type === ut || i.type === Ne) return [void 0, void 0];
  const { w: e, h: n } = Pt(t, i.params, i.comment), s = ba(i, e), o = Nc;
  return [s.h > 8 ? { x: i.x - s.ext - o, y: i.y + n, w: e + 2 * s.ext + 2 * o, h: s.h - 8 + o } : void 0, { x: i.x - o, y: i.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const Ft = 100;
class Bc {
  constructor(t) {
    this.cells = /* @__PURE__ */ new Map();
    const e = t.filter((n) => n.hit === ka).map((n) => ({ x: n.x - M, y: n.y - M, w: n.w + 2 * M, h: n.h + 2 * M, hit: Pc }));
    this.halos = new Set(e), this.list = [...t, ...e];
    for (const n of this.list)
      for (let s = Math.floor(n.x / Ft); s <= Math.floor((n.x + n.w) / Ft); s++)
        for (let o = Math.floor(n.y / Ft); o <= Math.floor((n.y + n.h) / Ft); o++) {
          const r = s * 100003 + o;
          (this.cells.get(r) ?? this.cells.set(r, []).get(r)).push(n);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, n) {
    if (!this.list.length) return 0;
    const [s, o] = e < n ? [e, n] : [n, e], r = Math.floor(t / Ft), a = Math.floor(s / Ft);
    let c = 0;
    for (let h = a; h <= Math.floor(o / Ft); h++)
      for (const u of this.cells.get(h * 100003 + r) ?? [])
        Math.max(Math.floor(u.x / Ft), a) === h && u.y + 0.5 < t && t < u.y + u.h - 0.5 && u.x + 0.5 < o && s < u.x + u.w - 0.5 && (!this.halos.has(u) || Math.min(o, u.x + u.w) - Math.max(s, u.x) > M + 0.5) && (c += u.hit);
    return c;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, n) {
    if (!this.list.length) return 0;
    const [s, o] = e < n ? [e, n] : [n, e], r = Math.floor(t / Ft), a = Math.floor(s / Ft);
    let c = 0;
    for (let h = a; h <= Math.floor(o / Ft); h++)
      for (const u of this.cells.get(r * 100003 + h) ?? [])
        Math.max(Math.floor(u.y / Ft), a) === h && u.x + 0.5 < t && t < u.x + u.w - 0.5 && u.y + 0.5 < o && s < u.y + u.h - 0.5 && (!this.halos.has(u) || Math.min(o, u.y + u.h) - Math.max(s, u.y) > M + 0.5) && (c += u.hit);
    return c;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, n, s) {
    const o = /* @__PURE__ */ new Set(), [r, a] = [Math.min(n, s) - 200, Math.max(n, s) + 200];
    for (const c of this.list)
      !this.halos.has(c) && c.x < e && t < c.x + c.w && c.y < a && r < c.y + c.h && (o.add(Math.floor(c.y / M) * M - M), o.add(Math.ceil((c.y + c.h) / M) * M + M));
    return [...o].sort((c, h) => Math.abs(c - (n + s) / 2) - Math.abs(h - (n + s) / 2)).slice(0, 12);
  }
}
const zc = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((i) => i * M), Sa = 1e3, Io = [...zc, ...[1, -1, 3, -3, 5, -5, 7, -7].map((i) => i * et)], Rc = 100, Lc = 30, Dc = 50, Ic = 25, jo = 80, re = (i) => Math.abs(i % M) > 0.5 ? 1 : 0;
function ei(i, t, e) {
  const n = [];
  for (let s = Math.ceil(i / et) * et; s <= t; s += et) n.push(s);
  return n.sort((s, o) => re(s) - re(o) || Math.abs(s - e) - Math.abs(o - e) || o - s);
}
function jc(i, t, e = 15) {
  return t.x >= i.x + 2 * e;
}
function Hc(i, t, e, n = []) {
  const s = [];
  for (const [d, p] of t) {
    const m = p.filter((z) => i[z].y === void 0 && i[z].xa === void 0 && i[z].xb === void 0);
    if (!m.length) continue;
    const y = i[m[0]].a, f = m.map((z) => i[z].b.y), [b, v] = [Math.min(y.y, ...f), Math.max(y.y, ...f)];
    if (v - b < 0.5) continue;
    const w = m.map((z) => i[z].x).find((z) => z !== void 0), k = Math.max(...m.map((z) => i[z].b.x)) - e / 2, S = Math.min(...m.map((z) => i[z].b.x)) - e / 2, x = y.x + e / 2, P = Math.max(x, ...n.filter((z) => z.hit >= _s && z.y < v && b < z.y + z.h && z.x + z.w > x && z.x + z.w < S).map((z) => z.x + z.w)), B = S - P >= 2 * M ? P : x;
    s.push({ net: d, lo: b, hi: v, minX: B, maxX: S, src: y.y, dst: f, manual: w !== void 0 && w <= k ? w : void 0 });
  }
  const o = s.map((d, p) => p), r = (d) => o[d] === d ? d : o[d] = r(o[d]);
  for (let d = 0; d < s.length; d++)
    for (let p = d + 1; p < s.length; p++) {
      const [m, y] = [s[d], s[p]];
      m.minX < y.maxX && y.minX < m.maxX && m.lo < y.hi && y.lo < m.hi && (o[r(d)] = r(p));
    }
  const a = /* @__PURE__ */ new Map();
  s.forEach((d, p) => (a.get(r(p)) ?? a.set(r(p), []).get(r(p))).push(d));
  const c = (d, p) => d > p.lo + 0.5 && d < p.hi - 0.5, h = (d, p) => d.dst.filter((m) => c(m, p)).length + (c(p.src, d) ? 1 : 0), u = /* @__PURE__ */ new Map();
  for (const d of a.values()) {
    if (d.length < 2) continue;
    d.sort((B, z) => Math.min(...B.dst) - Math.min(...z.dst));
    const p = [];
    for (const B of d) {
      let z = 0, lt = 1 / 0;
      for (let Mt = 0; Mt <= p.length; Mt++) {
        const Xt = p.slice(0, Mt).reduce((Bt, St) => Bt + h(St, B), 0) + p.slice(Mt).reduce((Bt, St) => Bt + h(B, St), 0);
        Xt < lt && ([z, lt] = [Mt, Xt]);
      }
      p.splice(z, 0, B);
    }
    const m = Math.min(...p.map((B) => B.maxX));
    let y = Math.min(...p.map((B) => B.minX));
    const [f, b] = [Math.min(...p.map((B) => B.lo)), Math.max(...p.map((B) => B.hi))], v = n.filter((B) => B.hit >= _s && B.y < b && f < B.y + B.h && B.x + B.w > y && B.x + B.w < m).map((B) => B.x + B.w), w = Math.max(y, ...v);
    m - w >= (p.length + 1) * M && (y = w);
    const [k, S] = [Math.ceil(y / M) * M, Math.floor(m / M) * M], x = Math.max(k, Math.floor(((y + m) / 2 - (p.length - 1) * M / 2) / M) * M), P = [{ k: -1, x: k - M }];
    p.forEach((B, z) => B.manual !== void 0 && P.push({ k: z, x: B.manual })), P.push({ k: p.length, x: S + M });
    for (let B = 0; B < P.length - 1; B++) {
      const [z, lt] = [P[B], P[B + 1]], [Mt, Xt] = [Math.floor(z.x / M + 1 + 1e-6) * M, Math.ceil(lt.x / M - 1 - 1e-6) * M], Bt = Mt + (lt.k - z.k - 2) * M <= Xt;
      for (let St = z.k + 1; St < lt.k; St++) {
        const E = x + St * M;
        u.set(p[St].net, Bt ? Math.min(Math.max(E, Mt + (St - z.k - 1) * M), Xt - (lt.k - St - 1) * M) : E);
      }
    }
    if (P.length === 2) {
      const B = [];
      p.forEach((z, lt) => B.push(Math.max(u.get(z.net), z.minX > y ? (Math.floor(z.minX / M + 1e-6) + 1) * M : -1 / 0, lt ? B[lt - 1] + M : -1 / 0))), B[B.length - 1] <= S && p.forEach((z, lt) => u.set(z.net, B[lt]));
    }
  }
  return u;
}
function Ma(i, t = 15, e = []) {
  const n = new Bc(e), s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), r = new Array(i.length), a = /* @__PURE__ */ new Map();
  i.forEach((E, A) => {
    jc(E.a, E.b, t) && (a.get(E.net) ?? a.set(E.net, []).get(E.net)).push(A);
  });
  const c = /* @__PURE__ */ new Map(), h = _n + On - 1, u = (E, A, _) => E > A + 1 && E < _ - 1, d = (E, A) => {
    let _ = 0;
    for (let T = 1; T < A.length - 1; T++) {
      const V = A[T];
      for (const Z of [A[T - 1], A[T + 1]]) {
        if (Z.y !== V.y || Z.x === V.x) continue;
        const pt = Math.sign(Z.x - V.x);
        for (let st = 1; st <= h; st++)
          for (const yt of s.get(Math.round(V.x) + pt * st) ?? []) yt.net !== E && u(V.y, yt.lo, yt.hi) && _++;
      }
    }
    for (let T = 0; T < A.length - 1; T++) {
      const [V, Z] = [A[T], A[T + 1]];
      if (V.x !== Z.x) continue;
      const [pt, st] = [Math.min(V.y, Z.y), Math.max(V.y, Z.y)];
      for (let yt = -h; yt <= h; yt++)
        for (const ct of c.get(Math.round(V.x) + yt) ?? [])
          ct.net !== E && ct.s === Math.sign(V.x - ct.x) && u(ct.y, pt, st) && _++;
    }
    return _ * Ic;
  }, p = (E, A) => {
    let _ = 0;
    for (let T = 0; T < A.length - 1; T++) {
      const [V, Z] = [A[T], A[T + 1]], pt = V.y === Z.y, [st, yt, ct] = pt ? [V.y, Math.min(V.x, Z.x), Math.max(V.x, Z.x)] : [V.x, Math.min(V.y, Z.y), Math.max(V.y, Z.y)];
      for (const [jt, Ct] of pt ? s : o)
        if (u(jt, yt, ct))
          for (const ft of Ct) ft.net !== E && u(st, ft.lo, ft.hi) && _++;
    }
    return _;
  }, m = (E, A) => {
    for (let _ = 1; _ < E.length - 1; _++) {
      const T = E[_];
      for (const V of [E[_ - 1], E[_ + 1]])
        if (V.y === T.y && V.x !== T.x) {
          const Z = Math.round(T.x);
          (c.get(Z) ?? c.set(Z, []).get(Z)).push({ x: T.x, y: T.y, s: Math.sign(V.x - T.x), net: A });
        }
    }
    for (let _ = 0; _ < E.length - 1; _++) {
      const [T, V] = [E[_], E[_ + 1]];
      T.x === V.x ? ln(s, { c: T.x, lo: Math.min(T.y, V.y), hi: Math.max(T.y, V.y), net: A }) : ln(o, { c: T.y, lo: Math.min(T.x, V.x), hi: Math.max(T.x, V.x), net: A });
    }
  }, y = (E) => {
    for (const A of i)
      E !== void 0 && A.net !== E || (ln(o, { c: A.a.y, lo: A.a.x, hi: A.a.x + t / 2, net: A.net }), ln(o, { c: A.b.y, lo: A.b.x - t / 2, hi: A.b.x, net: A.net }));
  };
  y();
  const f = (E) => {
    for (const A of [s, o]) for (const [_, T] of A) A.set(_, T.filter((V) => V.net !== E));
    for (const [A, _] of c) c.set(A, _.filter((T) => T.net !== E));
    y(E);
  }, b = [], v = (E, A) => {
    const [_, T] = [E.x, A.x];
    if (T < E.lo || T > E.hi || _ < A.lo || _ > A.hi) return !1;
    const V = E.crossings() + A.crossings();
    f(A.net);
    let Z = !1;
    return E.fits(T) && (E.place(T), A.fits(_) && (A.place(_), Z = E.crossings() + A.crossings() < V)), Z || (E.place(_), A.place(T)), Z;
  }, w = /* @__PURE__ */ new Map(), k = /* @__PURE__ */ new Set();
  for (const [E, A] of a) {
    const _ = i[A[0]].a;
    ln(w, { c: _.y, lo: _.x, hi: Math.min(...A.map((T) => i[T].b.x)), net: E });
    for (const T of A) ln(w, { c: i[T].b.y, lo: _.x, hi: i[T].b.x, net: E });
  }
  const S = (E, A, _, T) => {
    const [V, Z] = _ < T ? [_, T] : [T, _];
    let pt = 0;
    for (const st of w.get(Math.round(A)) ?? []) st.net !== E && !k.has(st.net) && st.lo < Z - 0.5 && V < st.hi - 0.5 && pt++;
    return pt * Dc;
  }, x = (E) => Math.min(...E.map((A) => i[A].b.x)) - i[E[0]].a.x, P = [...a].sort(([, E], [, A]) => x(E) - x(A)), B = Hc(i, a, t, e), z = (E, A, _, T) => ti(s, A, _, T, E) + n.v(A, _, T), lt = (E, A, _, T) => cn(o, A, Math.min(_, T), Math.max(_, T), E) + n.h(A, _, T) + S(E, A, _, T), Mt = (E, A, _, T, V, Z, pt) => {
    const st = T.map((ct) => lt(_, E.y, E.x, ct)), yt = V.map((ct) => lt(_, A.y, ct, A.x));
    for (const ct of Z) {
      const jt = T.map((ft, bt) => Lc + st[bt] + z(_, ft, E.y, ct)), Ct = V.map((ft, bt) => yt[bt] + z(_, ft, ct, A.y));
      T.forEach(
        (ft, bt) => V.forEach((ot, rt) => {
          if (ot <= ft || jt[bt] + Ct[rt] >= pt.cost) return;
          let vt = jt[bt] + Ct[rt] + lt(_, ct, ft, ot) + jo * (re(ct) + re(ft) + re(ot));
          if (vt >= pt.cost) return;
          const wt = [E, { x: ft, y: E.y }, { x: ft, y: ct }, { x: ot, y: ct }, { x: ot, y: A.y }, A];
          vt += d(_, wt), vt < pt.cost && (pt = { cost: vt, pts: wt });
        })
      );
    }
    return pt;
  }, Xt = (E) => {
    const A = (_) => E.slice().sort((T, V) => re(T) - re(V) || _ * (T - V)).slice(0, 6);
    return [A(1), A(-1)];
  }, Bt = (E, A) => {
    const _ = Math.round((E.y + A.y) / 2 / M) * M;
    return [...Io.map((T) => _ + T), ...n.around(E.x, A.x, E.y, A.y)];
  };
  for (const [E, A] of P) {
    k.add(E);
    const _ = i[A[0]].a, T = _.x + t / 2, V = A.filter((K) => i[K].y !== void 0 || i[K].xa !== void 0 || i[K].xb !== void 0);
    for (const K of V) {
      const { b: G, y: at, xa: Et, xb: $ } = i[K], [O, R] = Xt(ei(T + 0.5, G.x - t / 2 - 0.5, _.x)), U = Et !== void 0 ? [Math.max(Et, T)] : O, D = $ !== void 0 ? [Math.min($, G.x - t / 2)] : R, L = dt((_.x + G.x) / 2), Y = { cost: 1 / 0, pts: [_, { x: L, y: _.y }, { x: L, y: G.y }, G] };
      r[K] = Fe(Mt(_, G, E, U, D, at !== void 0 ? [at] : Bt(_, G), Y).pts), m(r[K], E);
    }
    const Z = A.filter((K) => !V.includes(K));
    if (!Z.length) continue;
    const pt = Math.min(...Z.map((K) => i[K].b.x)), st = Z.map((K) => i[K].b.y), yt = Math.min(_.y, ...st), ct = Math.max(_.y, ...st), jt = pt - t / 2, Ct = Z.map((K) => i[K].x).find((K) => K !== void 0), ft = (K) => Z.map((G) => {
      const at = ($) => Math.floor((i[G].b.x - t / 2) / $) * $, Et = K <= i[G].b.x - t / 2 ? K : Math.max(T, at(M) >= T ? at(M) : at(et));
      return Fe([_, { x: Et, y: _.y }, { x: Et, y: i[G].b.y }, i[G].b]);
    }), bt = (K) => {
      ft(K).forEach((G, at) => {
        r[Z[at]] = G, m(G, E);
      });
    }, ot = Math.max(...Z.map((K) => i[K].b.x)) - t / 2;
    if (Ct !== void 0 && Ct <= ot) {
      bt(Math.max(Ct, T));
      continue;
    }
    const rt = dt((_.x + pt) / 2), vt = (K) => (xa(s, K, yt, ct, E) ? Sa : 0) + cn(o, _.y, _.x, K, E) + n.h(_.y, _.x, K) + n.v(K, yt, ct) + Z.reduce((G, at) => G + cn(o, i[at].b.y, K, i[at].b.x, E) + n.h(i[at].b.y, K, i[at].b.x), 0), wt = () => {
      const K = Ct !== void 0 ? jt : B.get(E) ?? rt, G = ei(T + 0.5, jt - 0.5, K).filter(($) => vt($) === 0), at = G.filter(($) => ft($).every((O) => d(E, O) === 0)), Et = ($) => ft($).reduce((O, R) => O + 1e3 * p(E, R), 0) + Z.reduce((O, R) => O + S(E, i[R].b.y, $, i[R].b.x), 0) + S(E, _.y, _.x, $);
      return at.length ? at.reduce(($, O) => Et(O) < Et($) ? O : $) : G[0];
    }, Ht = wt();
    if (Ht !== void 0) {
      bt(Ht);
      const K = {
        net: E,
        x: Ht,
        lo: T,
        hi: jt,
        crossings: () => Z.reduce((G, at) => G + p(E, r[at]), 0),
        fits: (G) => vt(G) === 0 && ft(G).every((at) => d(E, at) === 0),
        place: (G) => {
          f(E), bt(G), K.x = G;
        },
        again: () => {
          const G = K.crossings();
          if (!G) return !1;
          const at = wt();
          return at === void 0 || ft(at).reduce((Et, $) => Et + p(E, $), 0) >= G ? !1 : (K.place(at), !0);
        }
      };
      b.push(K);
      continue;
    }
    for (const K of Z) {
      const G = i[K].b, at = dt((_.x + G.x) / 2), Et = ei(T + 0.5, G.x - t / 2 - 0.5, at);
      let $ = { cost: 1 / 0, pts: [_, { x: at, y: _.y }, { x: at, y: G.y }, G] };
      for (const O of Et) {
        let R = lt(E, _.y, _.x, O) + z(E, O, _.y, G.y) + lt(E, G.y, O, G.x);
        const U = [_, { x: O, y: _.y }, { x: O, y: G.y }, G];
        if (R < $.cost && (R += d(E, U)), R < $.cost && ($ = { cost: R, pts: U }), R === 0) break;
      }
      if ($.cost > 0) {
        const [O, R] = Xt(Et);
        $ = Mt(_, G, E, O, R, Bt(_, G), $);
      }
      r[K] = Fe($.pts), m(r[K], E);
    }
  }
  let St = 300;
  for (let E = 0; E < 3; E++) {
    let A = !1;
    for (const _ of b) A = _.again() || A;
    for (const _ of b)
      for (const T of b)
        _ !== T && St > 0 && _.crossings() > 0 && T.crossings() > 0 && (St--, v(_, T) && (A = !0));
    if (!A) break;
  }
  return i.forEach(({ a: E, b: A, net: _, y: T, xa: V, xb: Z }, pt) => {
    if (r[pt]) return;
    const st = wa(E, A, t);
    if (st.length === 6) {
      const yt = [0, 1, 2, 3], ct = Math.ceil(st[1].x / M) * M, jt = Math.floor(st[3].x / M) * M;
      st[2].y = Math.round(st[2].y / M) * M;
      const Ct = V !== void 0 ? [Math.max(V, E.x + t / 2)] : yt.map((rt) => ct + rt * M), ft = Z !== void 0 ? [Math.min(Z, A.x - t / 2)] : yt.map((rt) => jt - rt * M), bt = T !== void 0 ? [T] : [...Io.map((rt) => st[2].y + rt), ...n.around(Math.min(E.x, A.x) - t, Math.max(E.x, A.x) + t, E.y, A.y)];
      let ot = { cost: 1 / 0, x1: Ct[0], x2: ft[0], y: bt[0] };
      t: for (const rt of bt)
        for (const vt of Ct)
          for (const wt of ft) {
            const Ht = cn(o, E.y, E.x, vt, _) + ti(s, vt, E.y, rt, _) + cn(o, rt, Math.min(vt, wt), Math.max(vt, wt), _) + ti(s, wt, rt, A.y, _) + cn(o, A.y, wt, A.x, _) + n.h(E.y, E.x, vt) + n.v(vt, E.y, rt) + n.h(rt, vt, wt) + n.v(wt, rt, A.y) + n.h(A.y, wt, A.x) + d(_, [E, { x: vt, y: E.y }, { x: vt, y: rt }, { x: wt, y: rt }, { x: wt, y: A.y }, A]) + jo * re(rt);
            if (Ht < ot.cost && (ot = { cost: Ht, x1: vt, x2: wt, y: rt }), Ht === 0) break t;
          }
      st[1] = { x: ot.x1, y: E.y }, st[2] = { x: ot.x1, y: ot.y }, st[3] = { x: ot.x2, y: ot.y }, st[4] = { x: ot.x2, y: A.y };
    }
    r[pt] = Fe(st), m(r[pt], _);
  }), { routes: r, junctions: Fc(i.map((E) => E.net), r) };
}
function Ho(i, t, e = et / 2) {
  const n = i.flatMap((o, r) => o.slice(1).map((a, c) => ({ net: t[r], p: o[c], q: a }))), s = [];
  for (let o = 0; o < n.length; o++)
    for (let r = o + 1; r < n.length; r++) {
      const [a, c] = [n[o], n[r]];
      if (a.net === c.net) continue;
      const h = a.p.y === a.q.y && c.p.y === c.q.y && Math.abs(a.p.y - c.p.y) < e, u = !h && a.p.x === a.q.x && c.p.x === c.q.x && Math.abs(a.p.x - c.p.x) < e;
      if (!h && !u) continue;
      const d = h ? "x" : "y", p = Math.max(Math.min(a.p[d], a.q[d]), Math.min(c.p[d], c.q[d])), m = Math.min(Math.max(a.p[d], a.q[d]), Math.max(c.p[d], c.q[d]));
      m - p > 0.5 && s.push({ dir: h ? "h" : "v", c: h ? a.p.y : a.p.x, lo: p, hi: m });
    }
  return s;
}
function Uc(i, t, e, n, s = et) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((c, h) => {
    const u = `${c}|${e[h][1]}`;
    (o.get(u) ?? o.set(u, []).get(u)).push(h);
  });
  const r = (c, h, u, d, p, m) => (o.get(`${c}|${h}`) ?? []).some((y) => {
    const f = i[y];
    for (let b = 0; b < f.length - 1; b++) {
      const [v, w] = [f[b], f[b + 1]];
      if (u ? v.y !== w.y || Math.abs(v.y - d) > 0.5 : v.x !== w.x || Math.abs(v.x - d) > 0.5) continue;
      const [k, S] = u ? [Math.min(v.x, w.x), Math.max(v.x, w.x)] : [Math.min(v.y, w.y), Math.max(v.y, w.y)];
      if (k <= p + 0.5 && m - 0.5 <= S) return !0;
    }
    return !1;
  }), a = [];
  for (let c = 0; c < i.length; c++) {
    const h = i[c];
    for (let u = 0; u < h.length - 1; u++) {
      const [d, p] = [h[u], h[u + 1]], m = d.y === p.y;
      for (const { id: y, r: f } of n) {
        if (y === e[c][0] || y === e[c][1]) continue;
        const [b, v, w, k] = [f.x - s, f.x + f.w + s, f.y - s, f.y + f.h + s], [S, x] = m ? [Math.max(Math.min(d.x, p.x), b), Math.min(Math.max(d.x, p.x), v)] : [Math.max(Math.min(d.y, p.y), w), Math.min(Math.max(d.y, p.y), k)];
        (m ? w + 0.5 < d.y && d.y < k - 0.5 : b + 0.5 < d.x && d.x < v - 0.5) && x - S > s + 0.5 && !r(t[c], y, m, m ? d.y : d.x, S, x) && a.push({ dir: m ? "h" : "v", c: m ? d.y : d.x, r: f, id: y, n: c });
      }
    }
  }
  return a;
}
function Wc(i, t) {
  const e = [];
  return i.forEach((n, s) => {
    for (let o = 0; o < n.length - 1; o++) {
      const [r, a] = [n[o], n[o + 1]], c = r.y === a.y;
      for (const { id: h, r: u } of t)
        (c ? u.y + 0.5 < r.y && r.y < u.y + u.h - 0.5 && Math.max(r.x, a.x) > u.x + 0.5 && Math.min(r.x, a.x) < u.x + u.w - 0.5 : u.x + 0.5 < r.x && r.x < u.x + u.w - 0.5 && Math.max(r.y, a.y) > u.y + 0.5 && Math.min(r.y, a.y) < u.y + u.h - 0.5) && e.push({ dir: c ? "h" : "v", c: c ? r.y : r.x, r: u, id: h, n: s });
    }
  }), e;
}
function Vc(i) {
  const t = [];
  for (const e of i)
    for (let n = 0; n < e.length - 1; n++) {
      const [s, o] = [e[n], e[n + 1]];
      s.y === o.y && s.x !== o.x && re(s.y) ? t.push({ dir: "h", c: s.y }) : s.x === o.x && s.y !== o.y && re(s.x) && t.push({ dir: "v", c: s.x });
    }
  return t;
}
function Fc(i, t) {
  const e = /* @__PURE__ */ new Map();
  i.forEach((s, o) => (e.get(s) ?? e.set(s, []).get(s)).push(t[o]));
  const n = [];
  for (const [s, o] of e) {
    if (o.length < 2) continue;
    const r = [];
    for (const c of o) for (let h = 0; h < c.length - 1; h++) r.push([c[h], c[h + 1]]);
    const a = /* @__PURE__ */ new Set();
    for (const c of o)
      for (const h of c.slice(1, -1)) {
        const u = `${h.x},${h.y}`;
        if (a.has(u)) continue;
        a.add(u);
        const d = /* @__PURE__ */ new Set();
        for (const [p, m] of r)
          if (p.x === m.x && Math.abs(p.x - h.x) < 0.5) {
            const y = Math.min(p.y, m.y), f = Math.max(p.y, m.y);
            h.y >= y - 0.5 && h.y <= f + 0.5 && (y < h.y - 0.5 && d.add("u"), f > h.y + 0.5 && d.add("d"));
          } else if (p.y === m.y && Math.abs(p.y - h.y) < 0.5) {
            const y = Math.min(p.x, m.x), f = Math.max(p.x, m.x);
            h.x >= y - 0.5 && h.x <= f + 0.5 && (y < h.x - 0.5 && d.add("l"), f > h.x + 0.5 && d.add("r"));
          }
        d.size >= 3 && n.push({ x: h.x, y: h.y, net: s });
      }
  }
  return n;
}
function Uo(i, t) {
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
function Fe(i) {
  return i.filter((t, e) => e === 0 || t.x !== i[e - 1].x || t.y !== i[e - 1].y);
}
const On = 5, _n = 6;
function Ea(i, t = On, e = _n) {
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
      const [c, h] = [o[a], o[a + 1]];
      c.x === h.x && n.push({ x: c.x, y1: Math.min(c.y, h.y), y2: Math.max(c.y, h.y), net: r });
    }
  return n.sort((o, r) => o.x - r.x), i.map(({ pts: o, net: r }) => {
    const a = o.slice(0, -1).map(() => []), c = (h) => o[h].y === o[h + 1].y ? Math.sign(o[h + 1].x - o[h].x) : 0;
    for (let h = 0; h < o.length - 1; ) {
      const u = c(h);
      let d = h;
      for (; u && d + 1 < o.length - 1 && c(d + 1) === u; ) d++;
      if (!u) {
        h++;
        continue;
      }
      const [p, m] = [o[h], o[d + 1]], y = (S) => S > 0 && S < o.length - 1 ? Kc : e + t, [f, b] = u > 0 ? [h, d + 1] : [d + 1, h], v = Math.min(p.x, m.x) + y(f), w = Math.max(p.x, m.x) - y(b), k = [];
      for (let S = s(v); S < n.length && n[S].x < w; S++) {
        const x = n[S];
        x.net !== r && p.y > x.y1 + 1 && p.y < x.y2 - 1 && k.push(x.x);
      }
      k.sort((S, x) => u * (S - x));
      for (const [S, x] of k.entries()) {
        if (S > 0 && Math.abs(x - k[S - 1]) <= 2 * t) continue;
        let P = h;
        for (; P < d && u * (x - o[P + 1].x) > 0; ) P++;
        a[P].push(x);
      }
      h = d + 1;
    }
    return a;
  });
}
function qc(i, t, e = On, n = _n) {
  const s = i.map((a, c) => ({ pts: a, net: t[c] })), o = Ea(s, e, n), r = [];
  return s.forEach(
    ({ pts: a }, c) => o[c].forEach((h, u) => {
      const [d, p] = [a[u], a[u + 1]];
      for (const m of h)
        u > 0 && a[u - 1].x === d.x && Math.abs(m - d.x) < n + e ? r.push({ corner: d.x, x: m }) : u + 1 < a.length - 1 && a[u + 2].x === p.x && Math.abs(p.x - m) < n + e && r.push({ corner: p.x, x: m });
    })
  ), r;
}
function Wo(i, t = _n, e, n = On, s) {
  const o = Fe(i);
  if (o.length < 2) return "";
  const r = Bi(o, e, t, n);
  let a = `M${o[0].x} ${o[0].y}`;
  const c = (u) => {
    for (const d of r.segs[u] ?? []) a += d.lead + d.arc;
  };
  for (let u = 1; u < o.length - 1; u++) {
    c(u - 1);
    const [d, p, m] = [o[u - 1], o[u], o[u + 1]], y = Math.hypot(p.x - d.x, p.y - d.y), f = Math.hypot(m.x - p.x, m.y - p.y), b = Math.min(t, y / 2, f / 2);
    if (d.x === p.x && p.x === m.x || d.y === p.y && p.y === m.y) continue;
    if (b <= 0 || s != null && s.has(`${p.x},${p.y}`) || r.merged.has(u)) {
      a += `L${p.x} ${p.y}`;
      continue;
    }
    const v = p.x - Math.sign(p.x - d.x) * b, w = p.y - Math.sign(p.y - d.y) * b, k = p.x + Math.sign(m.x - p.x) * b, S = p.y + Math.sign(m.y - p.y) * b;
    a += `L${v} ${w}Q${p.x} ${p.y} ${k} ${S}`;
  }
  c(o.length - 2);
  const h = o[o.length - 1];
  return `${a}L${h.x} ${h.y}`;
}
const Kc = 3;
function Bi(i, t, e, n) {
  const s = /* @__PURE__ */ new Set();
  return { segs: i.slice(0, -1).map((r, a) => {
    const c = i[a + 1], h = t == null ? void 0 : t[a];
    if (!(h != null && h.length) || r.y !== c.y) return [];
    const u = Math.sign(c.x - r.x), d = (m) => u > 0 === m ? 1 : 0, p = [];
    return h.forEach((m, y) => {
      const f = y === 0 && a > 0 && i[a - 1].x === r.x && Math.abs(m - r.x) < e + n, b = !f && y === h.length - 1 && a + 1 < i.length - 1 && i[a + 2].x === c.x && Math.abs(c.x - m) < e + n;
      if (f) {
        const v = i[a - 1].y > r.y, w = m + u * n;
        s.add(a);
        const k = Math.abs(w - r.x) / 2;
        p.push({ x: m, lead: `L${r.x} ${r.y}`, from: r, rx: k, ry: k, sweep: d(v), arc: `A${k} ${k} 0 0 ${d(v)} ${w} ${r.y}` });
      } else if (b) {
        const v = i[a + 2].y < c.y, w = { x: m - u * n, y: r.y };
        s.add(a + 1);
        const k = Math.abs(c.x - w.x) / 2;
        p.push({ x: m, lead: `L${w.x} ${w.y}`, from: w, rx: k, ry: k, sweep: d(v), arc: `A${k} ${k} 0 0 ${d(v)} ${c.x} ${c.y}` });
      } else {
        const v = { x: m - u * n, y: r.y };
        p.push({ x: m, lead: `L${v.x} ${v.y}`, from: v, rx: n, ry: n, sweep: d(!0), arc: `A${n} ${n} 0 0 ${d(!0)} ${m + u * n} ${r.y}` });
      }
    }), p;
  }), merged: s };
}
function Gc(i, t, e = On, n = _n) {
  if (!(t != null && t.some((o) => o == null ? void 0 : o.length))) return "";
  const s = Fe(i);
  return Bi(s, t, n, e).segs.flat().map((o) => `M${o.from.x} ${o.from.y}${o.arc}`).join("");
}
function Xc(i, t, e = On, n = 50, s = _n) {
  if (!(t != null && t.some((h) => h == null ? void 0 : h.length))) return "";
  const o = Fe(i), r = e * Math.cos(n * Math.PI / 180), a = (h) => +h.toFixed(2);
  let c = "";
  for (const h of Bi(o, t, s, e).segs.flat()) {
    const u = h.sweep === 1 ? 1 : -1, d = Math.sign(h.x - h.from.x) || 1, p = h.from.x + d * h.rx, m = d > 0 == u > 0, y = (v) => {
      const w = Math.max(-1, Math.min(1, (v - p) / h.rx));
      return { x: v, y: h.from.y + (m ? -1 : 1) * h.ry * Math.sqrt(1 - w * w) };
    }, f = y(h.x - d * r), b = y(h.x + d * r);
    c += `M${a(f.x)} ${a(f.y)}A${h.rx} ${h.ry} 0 0 ${h.sweep} ${a(b.x)} ${a(b.y)}`;
  }
  return c;
}
function Vo(i, t, e, n) {
  return { x: Math.min(i, e), y: Math.min(t, n), w: Math.abs(e - i), h: Math.abs(n - t) };
}
function zi(i, t) {
  return t.x >= i.x && t.y >= i.y && t.x + t.w <= i.x + i.w && t.y + t.h <= i.y + i.h;
}
function Aa(i, t) {
  return i.x < t.x + t.w && t.x < i.x + i.w && i.y < t.y + t.h && t.y < i.y + i.h;
}
function Oa(i, t, e, n, s = 1) {
  const o = Rs(i);
  if (!o) return "";
  const r = t - _e * s / 2, a = e - vn * s / 2;
  return H`<g class="glyph" transform="translate(${r} ${a}) scale(${s})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${n}">
    ${o.axes ? H`<path class="axes" d=${Ac} stroke="currentColor" stroke-width=${0.9 / s} opacity="0.45"></path>` : ""}
    ${o.thin ? H`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / s} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${n} stroke-width=${1.6 / Math.sqrt(s)}></path>
  </g>`;
}
function Jc(i, t = 26) {
  if (!Rs(i)) return "";
  const e = t * vn / _e;
  return H`<svg width=${t} height=${e} viewBox="-1 -1 ${_e + 2} ${vn + 2}" aria-hidden="true">
    ${Oa(i, _e / 2, vn / 2, "currentColor")}</svg>`;
}
let Yn = null, Qn = null, Fo = null;
const Zc = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, Yc = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function Qc(i) {
  const t = new i.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (e) => e !== null && Zc.test(e),
    construct: (e) => Yc.test(e),
    predicate: (e) => typeof e == "boolean",
    represent: { lowercase: (e) => e ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return i.CORE_SCHEMA.extend({ implicit: [t] });
}
function th() {
  return Fo ?? (Fo = import("./yaac-js-yaml-D_GngZ8w.js").then((i) => eh(i.default ?? i))), Fo;
}
function eh(i) {
  Yn = i, Qn = i && Qc(i);
}
function vi(i) {
  return typeof i == "number" ? Number.isFinite(i) : Array.isArray(i) ? i.every(vi) : i && typeof i == "object" ? Object.values(i).every(vi) : !0;
}
function nh(i) {
  const t = i.trim();
  try {
    return { ok: !0, value: JSON.parse(t) };
  } catch {
    if (!Yn || !Qn) return { ok: !1 };
  }
  try {
    const e = Yn.load(t, { schema: Qn });
    return e !== null && typeof e == "object" && vi(e) ? { ok: !0, value: e } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function qo(i) {
  return Yn && Qn && i && typeof i == "object" && !Array.isArray(i) && Object.keys(i).length ? Yn.dump(i, { flowLevel: 1, lineWidth: -1, schema: Qn }).trimEnd() : JSON.stringify(i);
}
const sh = ["BOOL", "REAL", "INT", "TEXT", "DATA"], ih = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function _a(i, t) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(i) && !ih.has(i) && !t.includes(i);
}
function Ca(i, t, e = []) {
  const n = i == null ? void 0 : i.ports, s = n && typeof n == "object" && !Array.isArray(n) ? n[t] : void 0, o = /* @__PURE__ */ new Set(), r = [];
  for (const a of Array.isArray(s) ? s : []) {
    if (!a || typeof a != "object" || Array.isArray(a)) continue;
    const c = a.name, h = a.type ?? "REAL";
    typeof c != "string" || !_a(c, e) || o.has(c) || !sh.includes(h) || (o.add(c), r.push({ ...a, type: h }));
  }
  return r;
}
const Ko = /* @__PURE__ */ new WeakMap();
function Ri(i, t) {
  var c;
  const e = t && "ports" in t ? t : i.params, n = e == null ? void 0 : e.ports, s = n && typeof n == "object" ? Ko.get(n) : void 0;
  if (s && s.base === i) return s.entry;
  const o = ((c = i.code) == null ? void 0 : c.reserved) ?? [], r = (h) => Object.fromEntries(Ca(e, h, o).map((u) => [u.name, u.type])), a = { ...i, inputs: r("in"), outputs: r("out") };
  return n && typeof n == "object" && Ko.set(n, { base: i, entry: a }), a;
}
function X(i, t) {
  if (!t) return;
  const e = i.get(t.type);
  return e != null && e.code ? Ri(e, t.params) : e;
}
function oh(i, t) {
  const e = (n) => Ca(i, n, t).map((s) => ({ ...s, from: s.name }));
  return { in: e("in"), out: e("out") };
}
function rh(i, t) {
  const e = new Set([...i.in, ...i.out].map((s) => s.name)), n = t === "in" ? "x" : "y";
  if (!e.has(n)) return n;
  for (let s = 2; ; s++) if (!e.has(`${n}${s}`)) return `${n}${s}`;
}
function ah(i, t, e) {
  return i[t].length >= e ? i : { ...i, [t]: [...i[t], { name: rh(i, t), type: "REAL" }] };
}
function lh(i, t, e) {
  return { ...i, [t]: i[t].filter((n, s) => s !== e) };
}
function Go(i, t, e, n) {
  const s = [...i[t]], o = e + n;
  return o < 0 || o >= s.length ? i : ([s[e], s[o]] = [s[o], s[e]], { ...i, [t]: s });
}
function ch(i, t, e, n) {
  return { ...i, [t]: i[t].map((s, o) => o === e ? { ...s, ...n } : s) };
}
function ni(i, t) {
  const e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const s of [...i.in, ...i.out]) n.set(s.name, (n.get(s.name) ?? 0) + 1);
  for (const s of ["in", "out"])
    i[s].forEach((o, r) => {
      const a = `${s}:${r}`;
      _a(o.name, t) ? (n.get(o.name) ?? 0) > 1 ? e.set(a, "twice") : s === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !hh(o.type, o.default) && e.set(a, "default") : e.set(a, "name");
    });
  return e;
}
function hh(i, t) {
  return i === "BOOL" ? typeof t == "boolean" || typeof t == "number" : i === "REAL" || i === "INT" ? typeof t == "number" || typeof t == "boolean" : i === "TEXT" ? typeof t == "string" : !0;
}
function In(i) {
  const t = (e, n) => {
    const s = { name: e.name, type: e.type };
    return n && e.invalid && e.invalid !== "skip" && (s.invalid = e.invalid), n && e.invalid === "default" && e.default !== void 0 && e.default !== null && (s.default = e.default), s;
  };
  return { in: i.in.map((e) => t(e, !0)), out: i.out.map((e) => t(e, !1)) };
}
function dh(i, t) {
  const e = (n) => {
    const s = {};
    for (const o of t[n]) s[o.name] = null;
    for (const o of i[n]) o.from !== void 0 && o.from in s && (s[o.from] = o.name);
    return s;
  };
  return { in: e("in"), out: e("out") };
}
function uh(i, t) {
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
function ph(i, t) {
  return t == null ? "" : i === "TEXT" && typeof t == "string" ? t : i === "BOOL" ? t ? "1" : "0" : JSON.stringify(t);
}
function Li(i, t) {
  return i.max[t] === void 0;
}
function Ta(i, t) {
  const e = { ...i.limits };
  if (t && typeof t == "object" && !Array.isArray(t))
    for (const [n, s] of Object.entries(t))
      n in e && typeof s == "number" && (e[n] = Math.round(Math.min(Math.max(s, i.min[n]), i.max[n] ?? 1 / 0)));
  return e;
}
function fh(i, t, e) {
  const n = { ...i }, s = Math.max(t.in.length, t.out.length);
  "ports" in n && s > n.ports && (n.ports = s);
  const o = wi(e);
  return "chars" in n && o > n.chars && (n.chars = o), n;
}
function vs(i, t) {
  return Object.fromEntries(Object.entries(t).filter(([e, n]) => e in i.limits && n !== i.limits[e]));
}
function Xo(i, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [n, s] of Object.entries(t)) {
    const o = i.max[n] ?? 1 / 0;
    (!Number.isInteger(s) || s < i.min[n] || s > o) && e.set(n, Li(i, n) ? "min" : "range");
  }
  return !e.has("off_ms") && t.off_ms < t.time_ms && e.set("off_ms", "below"), e;
}
function bi(i, t) {
  return Object.fromEntries(Object.entries(vs(i, t)).filter(([e]) => !Li(i, e)));
}
function mh(i, t, e) {
  const n = bi(i, Ta(i, t)), s = bi(i, e);
  return Object.entries(s).some(([o, r]) => n[o] !== r);
}
function yh(i) {
  return i.map((t) => {
    const e = /^line (\d+): (.*)$/s.exec(t);
    return e ? { line: Number(e[1]), text: e[2] } : { line: 0, text: t };
  });
}
function wi(i) {
  return [...i].length;
}
function Jo(i, t = []) {
  return [
    ...i.filter((e) => e.type === Zo).map((e) => e.id),
    ...t.flatMap((e) => e.blocks.filter((n) => n.type === Zo).map((n) => `${e.id}/${n.id}`))
  ];
}
const Zo = "PY";
function Yo(i) {
  return i.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return typeof e == "string" && e.includes(`
`) ? { ...t, params: { ...t.params, code: e.split(`
`) } } : t;
  });
}
function Di(i) {
  return i.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return Array.isArray(e) && e.every((s) => typeof s == "string") ? { ...t, params: { ...t.params, code: e.join(`
`) } } : t;
  });
}
const gh = /^(r|u|f|b|br|rb|fr|rf)$/i;
function Pa(i, t) {
  let e = "", n = 0, s = "";
  const o = (r) => r.replace(/(^|[^\w.])([A-Za-z_]\w*)/g, (a, c, h) => c + t(h));
  for (; n < i.length; ) {
    const r = i[n];
    if (r === "#") {
      const h = i.indexOf(`
`, n), u = h < 0 ? i.length : h;
      e += i.slice(n, u), n = u;
      continue;
    }
    let a = "";
    if (/[A-Za-z_]/.test(r)) {
      let h = n + 1;
      for (; h < i.length && /\w/.test(i[h]); ) h++;
      const u = i.slice(n, h);
      if ((i[h] === '"' || i[h] === "'") && gh.test(u))
        a = u, e += u, n = h;
      else {
        e += s === "." ? u : t(u), s = "a", n = h;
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
      /f/i.test(a) && (p = p.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (m, y) => y === void 0 ? m : `{${o(y)}}`)), e += p, s = "a", n = d;
      continue;
    }
    e += r, /\s/.test(r) || (s = r), n++;
  }
  return e;
}
function Na(i) {
  const t = /* @__PURE__ */ new Set();
  return Pa(i, (e) => (t.add(e), e)), t;
}
function vh(i, t, e) {
  return !t || t === e || Na(i).has(e) ? i : Pa(i, (n) => n === t ? e : n);
}
const xi = "# inputs:", Ii = "# outputs:";
function bh(i) {
  const t = (n) => n.map((s) => `${s.name} (${s.type})`).join(", ") || "–", e = `${xi} ${t(i.in)}   outputs: ${t(i.out)}`;
  return e.length <= 88 ? [e] : [`${xi} ${t(i.in)}`, `${Ii} ${t(i.out)}`];
}
function Ba(i, t, e = !1) {
  var o, r;
  const n = i.split(`
`);
  let s = 0;
  if ((o = n[0]) != null && o.startsWith(xi)) s = (r = n[1]) != null && r.startsWith(Ii) ? 2 : 1;
  else if (!e) return i;
  return [...bh(t), ...n.slice(s)].join(`
`);
}
const wh = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function xh(i, t, e, n) {
  var c;
  const s = Ba(i, t, !0);
  if (e === "in") return s;
  const o = t.out.find((h) => h.name === n);
  if (!o || Na(i).has(n)) return s;
  const r = s.split(`
`), a = (c = r[1]) != null && c.startsWith(Ii) ? 2 : 1;
  return r.splice(a, 0, `${n} = ${wh[o.type]}`), r.join(`
`);
}
const Le = "USER:", kh = "user", $h = "#5c6bc0";
function Dt(i) {
  return i.startsWith(Le);
}
function Ze(i) {
  return Le + i;
}
function Sh(i) {
  if (i.ports) return i.ports;
  const t = new Map(i.blocks.map((n) => [n.id, n])), e = (n) => {
    const s = t.get(n), o = s != null && s.type.endsWith("_BOOL") ? "BOOL" : "REAL";
    return { id: n, label: String((s == null ? void 0 : s.params.name) ?? n), type: o };
  };
  return { inputs: i.inputs.map(e), outputs: i.outputs.map(e) };
}
function Mh(i) {
  const { inputs: t, outputs: e } = Sh(i), n = new Map(i.blocks.map((r) => [r.id, r])), s = (r) => {
    var c;
    const a = (c = n.get(r.id)) == null ? void 0 : c.params.IN;
    return a ?? Ls(r.type);
  }, o = Object.fromEntries([...t, ...e].map((r) => [r.id, r.label]));
  return {
    type: Ze(i.id),
    category: kh,
    symbol: i.name || i.id,
    color: $h,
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
function Eh(i, t) {
  return [...i.filter((e) => !Dt(e.type)), ...t.map(Mh)];
}
function za(i) {
  if (!Dt(i.type)) return i.symbol;
  const t = i.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((n) => n[0]).join("") : t[0] ?? i.symbol).slice(0, 3).toUpperCase();
}
function Ah(i, t, e) {
  var c, h;
  const n = new Set(t.blocks.filter((u) => u.type === i.type).map((u) => u.id));
  if (!n.size) return i;
  const s = (u, d, p) => {
    const m = X(e, t.blocks.find((y) => y.id === u));
    return (p === "in" ? m == null ? void 0 : m.inputs[d] : m == null ? void 0 : m.outputs[d]) ?? "REAL";
  }, o = {}, r = {};
  for (const u of t.wires)
    n.has(u.to[0]) && !(u.to[1] in i.inputs) && (o[c = u.to[1]] ?? (o[c] = s(u.from[0], u.from[1], "out"))), n.has(u.from[0]) && !(u.from[1] in i.outputs) && (r[h = u.from[1]] ?? (r[h] = s(u.to[0], u.to[1], "in")));
  const a = [...Object.keys(o), ...Object.keys(r)];
  return a.length ? { ...i, inputs: { ...i.inputs, ...o }, outputs: { ...i.outputs, ...r }, stale: a } : i;
}
const ts = "NET_WEBHOOK";
function Ra(i = (t) => crypto.getRandomValues(t)) {
  return Array.from(i(new Uint8Array(16)), (t) => t.toString(16).padStart(2, "0")).join("");
}
function Oh(i, t) {
  return `${t.replace(/\/+$/, "")}/api/webhook/${encodeURIComponent(i)}`;
}
function _h(i, t = Ra) {
  for (const e of i) e.type === ts && (e.params = { ...e.params, webhook_id: t() });
}
function Ch(i, t) {
  var s;
  if (!t) return 0;
  const e = new Map(t.blocks.filter((o) => o.type === ts).map((o) => {
    var r;
    return [o.id, (r = o.params) == null ? void 0 : r.webhook_id];
  }));
  let n = 0;
  for (const o of i.blocks) {
    const r = e.get(o.id);
    o.type !== ts || (s = o.params) != null && s.webhook_id || typeof r != "string" || !r || (o.params = { ...o.params, webhook_id: r }, n++);
  }
  return n;
}
function He(i) {
  return new Map(i.map((t) => [t.type, t]));
}
class Th {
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
    const n = Dt(t) ? t.slice(Le.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), s = /* @__PURE__ */ new Set([...this.plan.blocks.map((r) => r.id), ...e]);
    let o = 1;
    for (; s.has(`${n}${o}`); ) o++;
    return `${n}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, n, s) {
    const o = this.catalog.get(t);
    if (!o) throw new Error(`unknown block type ${t}`);
    const r = o.code ? structuredClone(o.params) : {};
    return t === ts && (r.webhook_id = Ra()), { id: this.newId(t, s), type: t, x: e, y: n, params: r };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => {
      const n = le(e, X(this.catalog, e));
      return e.type === ut ? zi(t, n) : Aa(t, n);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((a) => t.has(a.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let n = 1 / 0, s = 1 / 0, o = -1 / 0, r = -1 / 0;
    for (const a of e) {
      const c = le(a, X(this.catalog, a));
      n = Math.min(n, c.x), s = Math.min(s, c.y), o = Math.max(o, c.x + c.w), r = Math.max(r, c.y + c.h);
    }
    return { x: n, y: s, w: o - n, h: r - s };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const Ph = /^[A-Za-z0-9_]+$/;
function La(i, t, e) {
  return Ph.test(e) ? e !== t && i.block(e) ? l("Block id already used") : null : l("Only letters, digits and _");
}
class Nh {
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
class Cs {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = l("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((n) => n.id));
    t.plan.blocks = t.plan.blocks.filter((n) => !e.has(n.id)), t.plan.wires = t.plan.wires.filter((n) => !this.wires.some((s) => Ce(s, n)));
  }
}
class Da {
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
class Qo {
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
function Ce(i, t) {
  return i.from[0] === t.from[0] && i.from[1] === t.from[1] && i.to[0] === t.to[0] && i.to[1] === t.to[1];
}
class Bh {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const n = new Tl(e);
      this.steps.set(n, e), this.done.push(n);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model), e && this.steps.set(t, { label: t.label, d: Cl(e, this.model.plan), h: Zr(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
function ji(i, t) {
  return i === t || (i === "INT" || i === "BOOL") && t === "REAL";
}
function ae(i, t, e, n) {
  const s = i.block(t), o = s && X(i.catalog, s);
  return n === "in" ? s && te(o, s.params)[e] : o == null ? void 0 : o.outputs[e];
}
function Yt(i) {
  return `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
}
function bn(i) {
  return `${i[0]}.${i[1]}`;
}
function Ia(i, t) {
  var e;
  return (e = i.plan.wires.find((n) => bn(n.from) === t && n.x !== void 0)) == null ? void 0 : e.x;
}
function ja(i, t, e) {
  return i.plan.wires.find((n) => n.to[0] === t && n.to[1] === e);
}
function zh(i, t, e, n) {
  const s = /* @__PURE__ */ new Map();
  for (const a of i.plan.wires)
    a.delay || n && Ce(a, n) || (s.get(a.from[0]) ?? s.set(a.from[0], []).get(a.from[0])).push(a.to[0]);
  const o = /* @__PURE__ */ new Set(), r = [e];
  for (; r.length; ) {
    const a = r.pop();
    if (a === t) return !0;
    o.has(a) || (o.add(a), r.push(...s.get(a) ?? []));
  }
  return !1;
}
function ls(i, t, e, n) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [s, o] = t.dir === "out" ? [t, e] : [e, t], r = ae(i, s.id, s.name, "out"), a = ae(i, o.id, o.name, "in");
  if (!r || !a) return { ok: !1, reason: l("Unknown port") };
  const c = (m) => {
    var y, f, b;
    return !!((b = (f = i.catalog.get(((y = i.block(m.id)) == null ? void 0 : y.type) ?? "")) == null ? void 0 : f.stale) != null && b.includes(m.name));
  };
  if (c(s) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!ji(r, a)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a: r, b: a }) };
  const h = { from: [s.id, s.name], to: [o.id, o.name] }, u = ja(i, o.id, o.name), d = u && !(n && Ce(u, n)) ? u : void 0;
  if (d && Ce(d, h)) return { ok: !1, reason: l("Already connected") };
  zh(i, s.id, o.id, d ?? n) && (h.delay = !0);
  const p = Ia(i, bn(h.from));
  return p !== void 0 && (h.x = p), { ok: !0, wire: h, replaces: d };
}
class Me {
  constructor(t, e, n = l("Change wires")) {
    this.remove = t, this.add = e, this.label = n, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, n) => {
      this.remove.some((s) => Ce(s, e)) && this.removedAt.push({ index: n, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((n) => Ce(n, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((n) => Ce(n, e)));
    for (const { index: e, wire: n } of this.removedAt) t.plan.wires.splice(e, 0, n);
  }
}
class si {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = l("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => bn(e.from) === this.net);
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
class jn {
  constructor(t, e, n) {
    this.key = t, this.field = e, this.value = n, this.label = l("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => Yt(e) === this.key);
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
class Rh {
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
class un {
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
const Lh = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function Ls(i) {
  return i === "TEXT" ? "" : i === "DATA" ? {} : i === "BOOL" ? !1 : 0;
}
function Dh(i) {
  return i === "BOOL" ? "bool" : i === "TEXT" ? "text" : i === "DATA" ? "json" : "number";
}
function Ih(i, t, e) {
  var n;
  return e.kind === "entity" || i === "entity_id" ? { kind: "entity" } : (n = e.options) != null && n.length ? { kind: "choice" } : e.kind === "json" || t !== null && typeof t == "object" ? { kind: "json", type: "DATA" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function jh(i, t) {
  const e = i.meta.entity_domains;
  return e != null && e.length ? e.includes(String(t.entity_id ?? "").trim().split(".")[0]) : !0;
}
function tr(i, t = {}) {
  const e = Object.values(i.inputs)[0] ?? "REAL", n = Object.entries(i.params).filter(([s]) => {
    var o;
    return !Lh.has(((o = i.meta[s]) == null ? void 0 : o.kind) ?? "");
  }).map(([s, o]) => {
    const r = i.meta[s] ?? {}, a = Ih(s, o, r);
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
  for (const [s, o] of Object.entries(te(i, t)))
    n.push({
      key: s,
      kind: Dh(o),
      type: o,
      default: i.input_defaults[s] ?? Ls(o),
      meta: i.meta[s] ?? {},
      desc: i.port_desc[s] ?? "",
      input: !0
    });
  return n;
}
function nn(i) {
  const t = i.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function er(i, t) {
  let e;
  if (i.kind === "bool") e = !!t;
  else if (i.kind === "entity" || i.kind === "text" && i.type !== "TEXT") e = String(t).trim();
  else if (i.kind === "text") e = String(t);
  else if (i.kind === "json") {
    const n = String(t).trim();
    if (!n) return { ok: !0, value: void 0 };
    const s = nh(n);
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
      const s = nn(n);
      if (s === null) return { ok: !1, error: l("Not a number") };
      if (i.meta.min !== void 0 && s < i.meta.min) return { ok: !1, error: l("At least {n}", { n: i.meta.min }) };
      if (i.meta.max !== void 0 && s > i.meta.max) return { ok: !1, error: l("At most {n}", { n: i.meta.max }) };
      e = s;
    }
  }
  return { ok: !0, value: e === i.default ? void 0 : e };
}
function Ee(i) {
  return i == null ? "" : typeof i == "boolean" ? i ? "1" : "0" : typeof i == "number" ? String(Number(i.toPrecision(6))) : typeof i == "string" ? i : JSON.stringify(i);
}
function Hh(i, t, e) {
  const n = i.block(t), s = n && X(i.catalog, n), o = n && te(s, n.params)[e];
  if (!n || !s || !o) return null;
  const r = Object.prototype.hasOwnProperty.call(n.params, e);
  return { value: r ? n.params[e] : s.input_defaults[e] ?? Ls(o), explicit: r, type: o };
}
const nr = 16;
function Ha(i, t, e) {
  if (!t || t.box || t.category === "ref" || i.type === Ne || i.type === ut) return [];
  const n = [];
  return Object.entries(te(t, i.params)).forEach(([s, o], r) => {
    var m;
    if (!e.has(s)) return;
    const a = Object.prototype.hasOwnProperty.call(i.params, s), c = a ? i.params[s] : t.input_defaults[s] ?? Ls(o), h = o === "TEXT" ? JSON.stringify(c) : Ee(c), u = h.length > nr ? `${h.slice(0, nr - 1)}…` : h, d = (m = i.neg) != null && m.includes(s) ? -11 : -7, p = u.length * 6 + 6;
    n.push({ name: s, type: o, explicit: a, full: h, text: u, x: d - p, y: Wt + r * Tt + Tt / 2 - 7, w: p, h: 14 });
  }), n;
}
function Uh(i, t, e) {
  return Math.max(0, ...Ha(i, t, e).map((n) => -n.x));
}
class qn {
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
function Wh(i, t, e, n) {
  const s = i.block(t);
  if (!s) return null;
  const o = { ...s.params };
  n === void 0 ? delete o[e] : o[e] = n;
  const r = new qn(t, { params: o });
  return r.label = l("Constant"), r;
}
function Vh(i, t, e) {
  const n = i.block(t), s = n && X(i.catalog, n), o = s == null ? void 0 : s.variadic;
  if (!n || !s || !o || e < o.min || e > o.max || e === As(s, n.params)) return null;
  const r = new Set(Object.keys(te(s, { [Ge]: e }))), a = (d) => d in s.inputs && !r.has(d), c = Object.fromEntries(Object.entries(n.params).filter(([d]) => !a(d)));
  e === o.min ? delete c[Ge] : c[Ge] = e;
  const h = [], u = i.plan.wires.filter((d) => d.to[0] === t && a(d.to[1]));
  return u.length && h.push(new Me(u, [])), h.push(new qn(t, { params: c, neg: (n.neg ?? []).filter((d) => !a(d)) })), new un(h, e > As(s, n.params) ? l("Add input") : l("Remove input"));
}
class Fh {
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
function sr(i) {
  const t = {};
  return i.name.trim() || (t.name = l("Name missing")), i.mode !== "event" && i.mode !== "cycle" && (t.mode = l("Unknown mode")), (!Number.isInteger(i.cycle_ms) || i.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function Ua(i, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  if (Wa(t)) return !String(i.params.service ?? "").includes(".");
  const e = i.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function Wa(i) {
  return !!i && i.inputs.IN === "DATA" && "service" in i.params && "entity_id" in i.params;
}
function qh(i, t) {
  return i.filter((e) => Ua(e, X(t, e))).length;
}
const Va = "COLOR", es = "RGBWW", Hi = ["R", "G", "B"], Kh = { R: "RO", G: "GO", B: "BO" }, Gh = 255, Xh = [207, 227, 255], Jh = [255, 217, 160];
function Zh(i) {
  const [t, e, n, s, o, r] = i, a = [t, e, n].map((c, h) => Math.min(255, c + s * Xh[h] / 255 + o * Jh[h] / 255) * (r / 100));
  return ns(a);
}
const we = {
  type: Va,
  channels: Hi,
  outputs: Kh,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (i) => ns(i),
  label: (i) => ns(i)
}, Yh = {
  type: es,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: Zh,
  label: (i) => `${i[5]} %`
}, Qh = { [Va]: we, [es]: Yh };
function Te(i) {
  return Qh[i];
}
function td(i) {
  return Ye(i, 255);
}
function Ye(i, t) {
  return typeof i != "number" || Number.isNaN(i) ? null : Math.round(Math.min(t, Math.max(0, i)));
}
function ss(i, t = we) {
  return t.max[i] ?? 255;
}
function ns(i) {
  return `#${i.map((t) => (td(t) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function Ui(i) {
  let t = i.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(t) && (t = t.replace(/./g, (e) => e + e)), /^[0-9a-f]{6}$/i.test(t) ? [0, 2, 4].map((e) => parseInt(t.slice(e, e + 2), 16)) : null;
}
function ed(i, t, e = /* @__PURE__ */ new Set(), n = we) {
  return n.channels.map((s) => {
    if (e.has(s)) return null;
    const o = s in i.params ? i.params[s] : (t == null ? void 0 : t.input_defaults[s]) ?? n.defaults[s];
    return Ye(o, ss(s, n));
  });
}
function nd(i, t = we) {
  return t.channels.map((e) => Ye(i(t.outputs[e]), ss(e, t)));
}
function Fa(i, t) {
  return i.length === t.channels.length && i.every((e) => e !== null);
}
function Ds(i, t = we) {
  return Fa(i, t) ? t.swatch(i) : null;
}
function Wi(i, t = we) {
  return Fa(i, t) ? t.label(i) : null;
}
function qa(i) {
  const t = i.slice(0, 3);
  return t.length === 3 && t.every((e) => e !== null) ? ns(t) : null;
}
function Ka(i) {
  const t = Ui(i);
  if (!t) return "#000";
  const [e, n, s] = t;
  return 0.299 * e + 0.587 * n + 0.114 * s > 150 ? "#000" : "#fff";
}
function Ga(i) {
  const { h: t } = Pt(i), e = Ni(i), n = Math.round(_e * e.scale), s = Math.min(n, t - Wt - 12);
  return { x: Math.round(e.x - n / 2), y: Math.round(e.y - s / 2), w: n, h: s };
}
function sd(i, t = Gh, e = 255) {
  const n = typeof i == "string" ? i.trim() : "";
  if (!n) return Ye(t, e);
  const s = nn(n);
  return s === null ? null : Ye(s, e);
}
function id(i, t, e = {}, n = {}, s = we) {
  return s.channels.map((o) => {
    const r = ss(o, s);
    if (t.has(o)) return Ye(e[o], r);
    const a = n[o];
    return sd(i[o], typeof a == "number" ? a : s.defaults[o], r);
  });
}
function Vi(i, t, e, n, s = we) {
  if (t.has(e)) return i;
  const o = Ye(n, ss(e, s));
  return o === null ? i : { ...i, [e]: String(o) };
}
function od(i, t, e, n, s = we) {
  if (t.has(e)) return i;
  const o = nn(n);
  return o === null ? { ...i, [e]: n } : Vi(i, t, e, o, s);
}
function ir(i, t, e) {
  const n = Ui(e);
  if (!n) return null;
  let s = i;
  return Hi.forEach((o, r) => s = Vi(s, t, o, n[r])), s;
}
const Ot = 8, pn = 3.5;
function Xa(i) {
  return `M0 ${Wt}V${Ot}a${Ot} ${Ot} 0 0 1 ${Ot} -${Ot}H${i - Ot}a${Ot} ${Ot} 0 0 1 ${Ot} ${Ot}V${Wt}Z`;
}
function rd(i, t, e) {
  const n = e - da + 2, s = (o, r, a, c) => H`
    <g class="vbtn" data-inputs=${r} transform="translate(${o} ${n})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${a ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return H`${t < i.max ? s(5, t + 1, !0, l("Add input (max. {n})", { n: i.max })) : ""}${t > i.min ? s(t < i.max ? 19 : 5, t - 1, !1, l("Remove last input")) : ""}`;
}
function Ja(i, t, e, n = !1, s = 0, o = 0, r = t) {
  const a = s + i.x, c = o + i.y;
  return H`<g class="swatch ${t ? "" : n ? "invalid" : "unknown"}">
    <title>${e}</title>
    <rect x=${a} y=${c} width=${i.w} height=${i.h} rx="4" style=${t ? `fill:${t}` : ""}></rect>
    ${t ? H`<text x=${a + i.w / 2} y=${c + i.h - 4} style="fill:${Ka(t)}">${r ?? t}</text>` : n ? H`<path d="M${a + 4} ${c + 4}L${a + i.w - 4} ${c + i.h - 4}M${a + i.w - 4} ${c + 4}L${a + 4} ${c + i.h - 4}"></path>` : H`<text class="q" x=${a + i.w / 2} y=${c + i.h / 2 + 4}>?</text>`}
  </g>`;
}
function ad(i, t) {
  return t.type !== es ? l("Color {hex}", { hex: Ds(i, t) ?? "" }) : l("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: qa(i) ?? "",
    cw: i[3] ?? "",
    ww: i[4] ?? "",
    bri: i[5] ?? ""
  });
}
function ld(i, t, e, n) {
  const s = new Set(n.channels.filter((c) => !e.has(c))), o = ed(i, t, s, n), r = Ds(o, n), a = r ? ad(o, n) : l("Color from wired inputs (shown online)");
  return Ja(Ga(t), r, a, !1, 0, 0, Wi(o, n));
}
function cd(i, t) {
  const { w: e, h: n } = ya(i.params, i.comment), s = i.comment ? fa(i.comment, e) : [l("Note – double-click to edit")];
  return H`
    <g class="block note ${t ? "selected" : ""} ${i.comment ? "" : "empty-note"}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      ${t ? H`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${n + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${n} rx="4"></rect>
      <text class="note-text">${s.map((o, r) => H`<tspan x="10" y=${20 + r * 14}>${o}</tspan>`)}</text>
    </g>`;
}
function Za(i, t, e) {
  const { w: n, h: s } = e ?? Zn(i.params), o = (i.comment ?? "").split(/\r?\n/)[0].trim();
  return H`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${i.id} data-type=${ut}
       transform="translate(${i.x} ${i.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${n} height=${s} rx="10"></rect>
      <rect class="frame-hit" width=${n} height=${s} rx="10"></rect>
      <rect class="frame-title-hit" width=${n} height=${ua} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${Ya(i.id, 10, 10, !1)}
      ${t ? H`<g class="frame-grip" data-frameresize=${i.id}><title>${l("Drag: resize")}</title>
            <rect x=${n - 14} y=${s - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${n - 10} ${s - 2} L${n - 2} ${s - 10} M${n - 5} ${s - 2} L${n - 2} ${s - 5}"></path></g>` : ""}
    </g>`;
}
function Ya(i, t, e, n) {
  return H`<g class="collapse-btn" data-collapse=${i} transform="translate(${t} ${e})">
    <title>${l(n ? "Expand area" : "Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${n ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function hd(i, t, e) {
  const n = t.box, { w: s, h: o } = n, r = t.symbol || l("Area"), a = (c) => {
    var p;
    const h = (c.dir === "in" ? t.inputs : t.outputs)[c.name], u = ((p = n.labels) == null ? void 0 : p[c.name]) ?? c.name, d = c.dir === "out";
    return H`
      <g class="port ${c.dir} ${h}" data-port=${c.name} data-dir=${c.dir}>
        <title>${u} (${h})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${pn}></circle>
        <text x=${d ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${d ? "end" : "start"}>${u}</text>
      </g>`;
  };
  return H`
    <g class="block area ${e ? "selected" : ""}" data-id=${i.id} data-type=${ut} transform="translate(${i.x} ${i.y})">
      <title>${r} – ${l("collapsed area, double-click: edit")}</title>
      ${n.area ? H`<rect class="area-rest" width=${n.area.w} height=${n.area.h} rx="10"></rect>` : ""}
      ${e ? H`<rect class="halo" x="-4" y="-4" width=${s + 8} height=${o + 8} rx=${Ot + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${s} height=${o} rx=${Ot}></rect>
      <rect class="body area-body" width=${s} height=${o} rx=${Ot}></rect>
      <path class="header" d=${Xa(s)} fill=${t.color}></path>
      <text class="symbol" x=${s / 2 + 8} y="14.5">${r}</text>
      ${Ya(i.id, 2, 2, !0)}
      ${n.ports.map(a)}
    </g>`;
}
function dd(i, t, e, n) {
  const { w: s, h: o } = Pt(t, i.params), r = Object.keys(t.inputs).length > 0, a = o / 2, c = 16, h = r ? s - c - 4 : 4, u = `M${h} ${a - 9} L${h + c} ${a} L${h} ${a + 9} Z`, d = r ? `M0 ${a} H${h}` : `M${h + c} ${a} H${s}`, p = `M${h} ${a - 11} V${a + 11}`, [m, y] = Object.entries(r ? t.inputs : t.outputs)[0], f = r ? 0 : s, b = String(i.params.name ?? "") || "?";
  return H`
    <g class="block ref ${e ? "selected" : ""}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      <title>${t.title} (${i.type}) – ${i.id}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e ? H`<rect class="halo" x="-4" y="2" width=${s + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${s} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${d} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${p} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${u} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${r ? 0 : s} y=${a - 12} style="text-anchor:${r ? "start" : "end"}">${b}</text>
      ${n ? H`<g class="ref-jump ${n.ok ? "" : "bad"}" data-refjump="1"><text x=${r ? 0 : s} y=${a + 22} style="text-anchor:${r ? "start" : "end"}">${n.label}</text></g>` : ""}
      <g class="port ${r ? "in" : "out"} ${y}" data-port=${m} data-dir=${r ? "in" : "out"}>
        <title>${m} (${y})</title>
        <circle class="hit" cx=${f} cy=${a} r="8"></circle>
        <circle class="dot" cx=${f} cy=${a} r=${pn}></circle>
      </g>
    </g>`;
}
function or(i, t, e, n = /* @__PURE__ */ new Set(), s) {
  var k;
  if (i.type === Ne) return cd(i, e);
  if (i.type === ut) return Za(i, e);
  if ((t == null ? void 0 : t.category) === "ref") return dd(i, t, e, s);
  if ((k = t == null ? void 0 : t.box) != null && k.collapsed) return hd(i, t, e);
  const { w: o, h: r } = Pt(t, i.params), a = (t == null ? void 0 : t.color) ?? "#9e9e9e", c = Object.entries(te(t, i.params)), h = Object.entries((t == null ? void 0 : t.outputs) ?? {}), u = new Set(i.neg ?? []), d = Ua(i, t), p = Wa(t), m = d ? l(p ? "no action" : "no entity") : ga(i), y = l(p ? "No action set yet – double-click to set one" : "No entity chosen yet – double-click to pick one"), f = t ? `${t.title} (${i.type})
${t.desc}${d ? `
${y}` : ""}` : l("Unknown type {type}", { type: i.type }), b = (S) => Wt + S * Tt + Tt / 2, v = va(i.comment), w = r + (m ? 26 : 13);
  return H`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${d ? "noentity" : ""}" data-id=${i.id} data-type=${i.type}
       transform="translate(${i.x} ${i.y})">
      <title>${f}</title>
      ${e ? H`<rect class="halo" x="-4" y="-4" width=${o + 8} height=${r + 8} rx=${Ot + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${o} height=${r} rx=${Ot}></rect>
      <rect class="body" width=${o} height=${r} rx=${Ot}></rect>
      <path class="header" d=${Xa(o)} fill=${a}></path>
      <text class="symbol" x=${o / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? i.type}</text>
      ${t && Te(i.type) ? ld(i, t, n, Te(i.type)) : ""}
      ${t && !Te(i.type) ? (() => {
    const S = Ni(t);
    return Oa(i.type, S.x, S.y, a, S.scale);
  })() : ""}
      <text class="id" x="2" y="-5">${i.id}</text>
      ${t != null && t.variadic ? rd(t.variadic, As(t, i.params), r) : ""}
      ${m ? H`<text class="sub" x=${o / 2} y=${r + 13}>${m}</text>` : ""}
      ${v.length ? H`<text class="comment" x=${o / 2} y=${w}>${v.map(
    (S, x) => H`<tspan x=${o / 2} dy=${x ? 12 : 0}>${S}</tspan>`
  )}</text>` : ""}
      ${Ha(i, t, n).map(
    (S) => H`<g class="const ${S.type} ${S.explicit ? "explicit" : ""}" data-const=${S.name}>
            <title>${l("Constant {name} = {value}", { name: Lt(t, S.name), value: S.full })}${S.explicit ? "" : ` (${l("default")})`}
${S.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${S.x} y=${S.y} width=${S.w} height=${S.h} rx="4"></rect>
            <text x=${S.x + S.w - 3} y=${S.y + 10.5} text-anchor="end">${S.text}</text>
          </g>`
  )}
      ${c.map(
    ([S, x], P) => {
      var B, z;
      return H`
          <g class="port in ${x} ${(B = t == null ? void 0 : t.stale) != null && B.includes(S) ? "stale" : ""}" data-port=${S} data-dir="in">
            <title>${(z = t == null ? void 0 : t.stale) != null && z.includes(S) ? `${S}: ${l("no longer in the block type – remove the wire")}` : `${Lt(t, S)} (${x}): ${(t == null ? void 0 : t.port_desc[S]) ?? ""}${x === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${b(P)} r="8"></circle>
            ${u.has(S) ? H`<circle class="neg" cx=${-pn - 1} cy=${b(P)} r=${pn + 0.5}></circle>` : H`<circle class="dot" cx="0" cy=${b(P)} r=${pn}></circle>`}
            <text x="8" y=${b(P) + 3.5}>${Lt(t, S)}</text>
          </g>`;
    }
  )}
      ${h.map(
    ([S, x], P) => {
      var B, z;
      return H`
          <g class="port out ${x} ${(B = t == null ? void 0 : t.stale) != null && B.includes(S) ? "stale" : ""}" data-port=${S} data-dir="out">
            <title>${(z = t == null ? void 0 : t.stale) != null && z.includes(S) ? `${S}: ${l("no longer in the block type – remove the wire")}` : `${Lt(t, S)} (${x}): ${(t == null ? void 0 : t.port_desc[S]) ?? ""}`}</title>
            <circle class="hit" cx=${o} cy=${b(P)} r="8"></circle>
            <circle class="dot" cx=${o} cy=${b(P)} r=${pn}></circle>
            <text x=${o - 8} y=${b(P) + 3.5} text-anchor="end">${Lt(t, S)}</text>
          </g>`;
    }
  )}
    </g>`;
}
const ud = 8;
function Qa(i, t, e) {
  var n;
  return (n = Object.entries(te(i, t)).find(([, s]) => ji(e, s))) == null ? void 0 : n[0];
}
function pd(i, t, e) {
  const n = e.trim().toLowerCase(), s = (o) => !n || o.type.toLowerCase().startsWith(n) || o.symbol.toLowerCase() === n ? 0 : o.title.toLowerCase().startsWith(n) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(n) ? 2 : 3;
  return i.filter((o) => o.type !== Ne && o.type !== ut && Qa(o, o.params, t) !== void 0).map((o, r) => ({ e: o, r: s(o), i: r })).filter((o) => o.r < 3).sort((o, r) => o.r - r.r || o.i - r.i).slice(0, ud).map((o) => o.e);
}
function fd(i, t, e, n, s, o) {
  const r = xt({ ...i, x: 0, y: 0 }, t).find((u) => u.dir === "in" && u.name === e), a = Math.ceil((n.x + 3 * M) / M) * M;
  let c = n.y - r.y;
  const h = (u) => !o.some((d) => a < d.x + d.w + et && d.x < a + s.w + et && u < d.y + d.h + 2 * et && d.y < u + s.h + 2 * et);
  for (let u = 0; u < 50 && !h(c); u++) c += M;
  return { x: a, y: c };
}
const md = 250, yd = 30;
class gd {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (r) => t.deltaMode === 1 ? r * yd : t.deltaMode === 2 ? r * 400 : r, n = e(t.deltaX), s = e(t.deltaY), o = t.timeStamp - this.last > md;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: s } : t.shiftKey ? { kind: "pan", dx: -(n || s), dy: 0 } : (o && (this.mouse = vd(t)), this.mouse ? { kind: "zoom", dy: s } : { kind: "pan", dx: -n, dy: -s });
  }
}
function vd(i) {
  if (i.deltaMode !== 0) return !0;
  if (i.deltaX !== 0) return !1;
  const t = i.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(i.deltaY) && Math.abs(i.deltaY) >= 50;
}
function bd(i) {
  const t = i.cpu_pct;
  return `${t >= 1 ? t.toFixed(1) : t >= 0.01 ? t.toFixed(3) : t > 0 ? "<0.01" : "0"} % CPU`;
}
function wd(i) {
  return [
    "Rechenzeit dieses Plans (letzte Minute, Anteil eines CPU-Kerns)",
    `${i.runs_per_min} Auswertungen/min, ${i.ms_per_min} ms/min`,
    `Ø ${i.avg_ms} ms, max ${i.max_ms} ms je Auswertung`
  ].join(`
`);
}
const wn = (i, t) => `${i}.${t}`;
function bs(i) {
  const t = Math.max(0, Math.ceil(i));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), n = Math.floor(t % 3600 / 60), s = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(n).padStart(2, "0")}:${s}` : `${n}:${s}`;
}
class Is {
  constructor() {
    this.values = /* @__PURE__ */ new Map(), this.blocks = /* @__PURE__ */ new Map(), this.forces = /* @__PURE__ */ new Map(), this.hands = /* @__PURE__ */ new Map(), this.timers = /* @__PURE__ */ new Map(), this.errors = /* @__PURE__ */ new Map(), this.skew = 0, this.frozenNow = null, this.status = "", this.error = null, this.deleted = !1, this.load = null, this.version = 0;
  }
  apply(t) {
    var e, n, s, o, r, a;
    t.deleted && (this.deleted = !0), typeof t.status == "string" && (this.status = t.status), t.error !== void 0 && (this.error = t.error ?? null), t.load !== void 0 && (this.load = t.load ?? null);
    for (const [c, h] of Object.entries(t.values ?? {})) this.values.set(c, h);
    for (const [c, h] of Object.entries(t.blocks ?? {})) this.blocks.set(c, h);
    for (const [c, h] of Object.entries(t.forces ?? {})) this.forces.set(c, h);
    for (const c of ((e = t.removed) == null ? void 0 : e.values) ?? []) this.values.delete(c);
    for (const c of ((n = t.removed) == null ? void 0 : n.blocks) ?? []) this.blocks.delete(c);
    for (const c of ((s = t.removed) == null ? void 0 : s.forces) ?? []) this.forces.delete(c);
    for (const [c, h] of Object.entries(t.hands ?? {})) this.hands.set(c, h);
    for (const c of ((o = t.removed) == null ? void 0 : o.hands) ?? []) this.hands.delete(c);
    for (const [c, h] of Object.entries(t.timers ?? {})) this.timers.set(c, h);
    for (const c of ((r = t.removed) == null ? void 0 : r.timers) ?? []) this.timers.delete(c);
    for (const [c, h] of Object.entries(t.errors ?? {})) this.errors.set(c, h);
    for (const c of ((a = t.removed) == null ? void 0 : a.errors) ?? []) this.errors.delete(c);
    typeof t.now == "number" && (this.skew = t.now * 1e3 - Date.now()), this.version++;
  }
  value(t, e) {
    return this.values.get(wn(t, e));
  }
  forced(t, e) {
    return this.forces.has(wn(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(wn(t, e)) && !this.forced(t, e);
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
function fn(i, t) {
  if (i == null) return "?";
  if (typeof i == "boolean") return i ? "1" : "0";
  if (typeof i == "number") {
    if (!Number.isFinite(i) || t === "INT" || Number.isInteger(i)) return String(i);
    const e = Math.abs(i), n = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(i.toFixed(n)));
  }
  return tl(typeof i == "string" ? `"${i}"` : JSON.stringify(i), xd);
}
const xd = 24;
function tl(i, t) {
  return i.length > t ? `${i.slice(0, t - 1)}…` : i;
}
function cs(i) {
  return i === !0 ? "on" : i === !1 ? "off" : "";
}
function rr(i, t) {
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
function kd(i, t) {
  const e = typeof i == "boolean" ? Number(i) : typeof i == "number" ? i : Number(i);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function $d(i, t, e = []) {
  const n = `${t}/`, s = new Is(), o = (a, c) => {
    for (const [h, u] of a) h.startsWith(n) && c.set(h.slice(n.length), u);
  };
  o(i.values, s.values), o(i.blocks, s.blocks), o(i.forces, s.forces), o(i.hands, s.hands), o(i.timers, s.timers), o(i.errors, s.errors);
  const r = ["error", "invalid", "ok"];
  for (const a of e) {
    for (const u of a.outputs)
      for (const d of [s.values, s.forces, s.hands]) {
        const p = d.get(wn(`${a.id}/${u}`, "OUT"));
        p !== void 0 && !d.has(wn(a.id, u)) && d.set(wn(a.id, u), p);
      }
    let c;
    for (const [u, d] of s.blocks)
      !u.startsWith(`${a.id}/`) || !r.includes(d) || (!c || r.indexOf(d) < r.indexOf(c)) && (c = d);
    c && !s.blocks.has(a.id) && s.blocks.set(a.id, c);
    const h = [...s.errors].find(([u]) => u.startsWith(`${a.id}/`));
    h && !s.errors.has(a.id) && s.errors.set(a.id, h[1]);
  }
  return s.skew = i.skew, s.frozenNow = i.frozenNow, s.status = i.status, s.error = i.error, s.load = i.load, s.version = i.version, s;
}
const Sd = {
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
function tt(i, t = 18) {
  return H`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${Sd[i] ?? ""}></path></svg>`;
}
const ar = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], el = [5, 20, 60, 180], Md = 20;
function Ed(i) {
  const t = Number(i);
  return el.includes(t) ? t : Md;
}
function Ad(i, t) {
  let e = 0, n = i.length - 1, s = -1;
  for (; e <= n; ) {
    const o = e + n >> 1;
    i[o][0] <= t ? (s = o, e = o + 1) : n = o - 1;
  }
  return s;
}
function Od(i, t) {
  if (!i) return;
  const e = Ad(i, t);
  return e < 0 ? void 0 : i[e][1];
}
function lr(i, t) {
  const e = new Is();
  for (const [n, s] of Object.entries(i.series)) {
    const o = Od(s, t);
    o !== void 0 && e.values.set(n, o);
  }
  for (const [n, s] of Object.entries(i.status)) e.blocks.set(n, s);
  return e.status = i.error && i.error_t !== null && t >= i.error_t ? "error" : "running", e.error = e.status === "error" ? i.error : null, e.version = Math.round(t), e;
}
function nl(i) {
  return !!(i != null && i.length) && i.every(([, t]) => t === null || typeof t == "number" || typeof t == "boolean");
}
function _d(i) {
  return !!(i != null && i.some(([, t]) => typeof t == "boolean")) && i.every(([, t]) => t === null || typeof t == "boolean");
}
const Fi = /^(IN_|REF_IN|FORECAST|NET_(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$)/, Cd = /^(OUT_|NET_(?!(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$))/, Td = 6;
function Pd(i, t) {
  const e = [];
  for (const n of i.blocks)
    if (Fi.test(n.type))
      for (const s of Object.keys(t.series)) s.startsWith(`${n.id}.`) && e.push(s);
  for (const n of i.blocks) Cd.test(n.type) && e.push(`${n.id}.IN`);
  return e.filter((n) => nl(t.series[n])).slice(0, Td);
}
function Nd(i, t, e, n) {
  if (n === "in") {
    const s = i.wires.find((o) => o.to[0] === t && o.to[1] === e);
    if (s) return `${s.from[0]}.${s.from[1]}`;
  }
  return `${t}.${e}`;
}
function Bd(i, t) {
  return i.includes(t) ? i.filter((e) => e !== t) : [...i, t];
}
function zd(i, t) {
  const e = /* @__PURE__ */ new Set([i.t0, i.t1]);
  for (const o of t) for (const [r] of i.series[o] ?? []) r >= i.t0 && r <= i.t1 && e.add(r);
  const n = [...e].sort((o, r) => o - r), s = t.map((o) => {
    const r = i.series[o] ?? [], a = [];
    let c = -1;
    for (const h of n) {
      for (; c + 1 < r.length && r[c + 1][0] <= h; ) c++;
      const u = c < 0 ? null : r[c][1];
      a.push(typeof u == "boolean" ? Number(u) : typeof u == "number" && Number.isFinite(u) ? u : null);
    }
    return a;
  });
  return { x: n, ys: s, bool: t.map((o) => _d(i.series[o])) };
}
function Rd(i, t, e) {
  const n = (r) => new Date(r * 1e3), s = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return t > 2 * 86400 ? i.map((r) => o.format(n(r))) : i.map((r, a) => {
    const c = n(r), h = c.getHours() === 0 && c.getMinutes() === 0;
    return a === 0 || h ? `${s.format(c)}
${o.format(c)}` : s.format(c);
  });
}
function Ld(i, t) {
  var e, n;
  return ((e = i.write_counts) == null ? void 0 : e[t]) ?? ((n = i.writes[t]) == null ? void 0 : n.length) ?? 0;
}
const Dd = ["constant", "step", "ramp", "sine", "pulse"], Id = ["constant", "step", "pulse"], sl = 86400, xn = 31 * sl, ii = 1e-6, Qe = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: sl, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, qi = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function jd(i) {
  return qi.has(i) ? "" : i === "phase" ? "°" : "s";
}
function il(i) {
  return {
    constant: l("Constant"),
    step: l("Step"),
    ramp: l("Ramp"),
    sine: l("Sine"),
    pulse: l("Pulse")
  }[i] ?? i;
}
function Hd(i) {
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
function js(i) {
  return i === "BOOL" ? Id : i === "REAL" || i === "INT" ? Dd : [];
}
function Ud(i, t, e) {
  const n = { kind: i };
  for (const [s, o] of Object.entries(Qe[i])) {
    const r = e == null ? void 0 : e[s];
    r !== void 0 && typeof r != "string" ? n[s] = r : n[s] = t === "BOOL" && qi.has(s) ? o !== 0 : o;
  }
  return n;
}
function Wd(i, t) {
  var n;
  const e = [];
  for (const s of i.blocks) {
    if (!Fi.test(s.type)) continue;
    const o = (n = t.get(s.type)) == null ? void 0 : n.outputs.OUT;
    if (!o || !js(o).length) continue;
    const r = s.params.entity_id ?? s.params.name ?? "";
    e.push({ id: s.id, type: o, source: typeof r == "string" ? r : "" });
  }
  return e;
}
function ki(i) {
  var t;
  return ((t = i.sim) == null ? void 0 : t.signals) ?? {};
}
const Ki = (i, t) => {
  var n;
  const e = i[t] ?? ((n = Qe[i.kind]) == null ? void 0 : n[t]) ?? 0;
  return typeof e == "boolean" ? e ? 1 : 0 : Number(e);
};
function Vd(i, t, e = "REAL") {
  const n = (o) => Ki(i, o);
  let s;
  switch (i.kind) {
    case "step":
      s = t >= n("at") - ii ? n("to") : n("from");
      break;
    case "ramp": {
      const o = n("start"), r = n("duration");
      r <= 0 ? s = t >= o - ii ? n("to") : n("from") : t <= o ? s = n("from") : t >= o + r ? s = n("to") : s = n("from") + (n("to") - n("from")) * (t - o) / r;
      break;
    }
    case "sine":
      s = n("offset") + n("amplitude") * Math.sin(2 * Math.PI * t / n("period") + n("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = n("period");
      s = ((t + ii) % o + o) % o < n("width") ? n("high") : n("low");
      break;
    }
    default:
      s = n("value");
  }
  return e === "BOOL" ? s >= 0.5 : e === "INT" ? Math.round(s) : Math.round(s * 1e6) / 1e6;
}
function Fd(i, t, e, n = 120) {
  const s = [];
  for (let o = 0; o <= n; o++) {
    const r = e * o / n, a = Vd(i, r, t);
    s.push([r, typeof a == "boolean" ? Number(a) : a]);
  }
  return s;
}
function oi(i) {
  const t = (n) => Ki(i, n);
  let e = 3600;
  return i.kind === "sine" || i.kind === "pulse" ? e = 2 * t("period") : i.kind === "step" ? e = 2 * Math.max(t("at"), 1) : i.kind === "ramp" && (e = t("start") + t("duration") * 1.5 + 1), Math.min(xn, Math.max(60, e || 3600));
}
function qd(i, t, e) {
  if (!i.length) return "";
  const n = i.map((d) => d[0]), s = i.map((d) => d[1]), o = Math.min(...n), r = Math.max(...n) - o || 1, a = Math.min(...s), c = Math.max(...s), h = 2, u = (d) => c === a ? e / 2 : h + (c - d) / (c - a) * (e - 2 * h);
  return i.map((d, p) => `${p ? "L" : "M"}${((d[0] - o) / r * t).toFixed(1)},${u(d[1]).toFixed(1)}`).join("");
}
function ol(i, t, e) {
  const n = { kind: i }, s = {};
  for (const o of Object.keys(Qe[i])) {
    const r = e[o];
    if (typeof r == "boolean") {
      n[o] = t === "BOOL" ? r : Number(r);
      continue;
    }
    const a = nn(r ?? "");
    a === null ? s[o] = l("A number is needed") : n[o] = a;
  }
  return { spec: n, errors: { ...Kd(n, t), ...s } };
}
function Kd(i, t) {
  const e = {};
  js(t).includes(i.kind) || (e.kind = l("Not available for this input"));
  const n = (s) => Ki(i, s);
  (i.kind === "sine" || i.kind === "pulse") && (n("period") >= 2 && n("period") <= xn || (e.period = l("Between 2 s and 31 days"))), i.kind === "pulse" && !(n("width") >= 0 && n("width") <= n("period")) && (e.width = l("Between 0 and the period")), i.kind === "ramp" && !(n("duration") >= 0 && n("duration") <= xn) && (e.duration = l("Between 0 and 31 days"));
  for (const s of ["at", "start"])
    s in Qe[i.kind] && !(Math.abs(n(s)) <= xn) && (e[s] = l("At most 31 days"));
  return e;
}
function rl(i) {
  const t = {};
  for (const e of Object.keys(Qe[i.kind])) {
    const n = i[e] ?? Qe[i.kind][e];
    t[e] = typeof n == "boolean" ? n : String(n);
  }
  return t;
}
function Gd(i) {
  const t = (e) => {
    var n;
    return String(i[e] ?? ((n = Qe[i.kind]) == null ? void 0 : n[e]) ?? "");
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
function Xd(i, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(t)]))
    JSON.stringify(i[n] ?? null) !== JSON.stringify(t[n] ?? null) && (e[n] = t[n] ?? null);
  return e;
}
class Jd {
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
function cr(i) {
  return i.startsWith("signal:") ? l("test signal ({kind})", { kind: il(i.slice(7)) }) : i.startsWith("ref:") ? l("replayed from plan {id}", { id: i.slice(4) }) : i === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : i === "forecast_frozen" ? l("forecast fetched at the start, not refreshed during the simulation") : i;
}
function ri(i) {
  const t = new Date(i * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())}T${e(t.getHours())}:${e(t.getMinutes())}`;
}
function Zd(i) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(i)) return null;
  const t = new Date(i).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1e3) : null;
}
function Yd(i, t) {
  return i === null ? l("Choose a date and time") : i >= t ? l("The start must be in the past") : i < t - xn ? l("The start can be at most 31 days back") : "";
}
function Qd(i, t) {
  const e = {};
  for (const n of i) {
    const s = t[n.id];
    e[n.id] = s && js(n.type).includes(s.kind) ? { kind: s.kind, raw: rl(s) } : { kind: "", raw: {} };
  }
  return e;
}
function tu(i, t, e) {
  if (!t) return { kind: "", raw: {} };
  const n = { kind: t };
  for (const [s, o] of Object.entries(i.raw)) {
    if (!qi.has(s)) continue;
    const r = typeof o == "boolean" ? o : nn(o);
    r !== null && (n[s] = r);
  }
  return { kind: t, raw: rl(Ud(t, e, n)) };
}
function hr(i, t) {
  const e = {}, n = {};
  for (const s of i) {
    const o = t[s.id];
    if (!(o != null && o.kind)) continue;
    const r = ol(o.kind, s.type, o.raw);
    e[s.id] = r.spec, Object.keys(r.errors).length && (n[s.id] = r.errors);
  }
  return { signals: e, errors: n };
}
const eu = [1, 10, 60, 600], nu = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function su(i) {
  return i.target === null || i.target <= i.now ? "" : `+${Xe(i.target - i.now)}`;
}
function iu(i) {
  return !i.done && (i.target ?? i.now) < i.t1;
}
function Gi(i) {
  return l("Block {block} failed at {time}: {text}", { block: i.block, time: Si(i.t), text: i.text });
}
function ou(i) {
  var n;
  const t = (n = i.block_errors) == null ? void 0 : n[0];
  if (!t) return null;
  const e = i.block_error_count ?? i.block_errors.length;
  return `${l("Block errors in the backtest: {n}", { n: e })}. ${Gi(t)}`;
}
function ru(i) {
  const t = i.block_errors ?? 0;
  return !t || !i.last_block_error ? null : { label: l("Block errors: {n}", { n: t }), title: Gi(i.last_block_error) };
}
const au = 6e4;
function lu(i, t) {
  return !!i && i.session !== "" && i.ended === null && t;
}
function cu(i) {
  const t = Object.entries(i.writes).map(([e, n]) => `${e}: ${n}`);
  return t.length || t.push(l("Values the outputs would have written (nothing is written)")), i.write_back && t.push(l("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: i.fed_back ?? 0 })), i.write_back && i.write_back_from != null && i.now < i.write_back_from && t.push(l("Until the end of the recorded history the inputs play the history")), t.join(`
`);
}
function $i(i) {
  return !!i && Fi.test(i);
}
function hu(i, t, e, n) {
  return $i(i) && e === "OUT" && n !== null ? { action: "set_input", block_id: t, value: n } : n === null ? { action: "release", block_id: t, port: e } : { action: "force", block_id: t, port: e, value: n };
}
class du {
  constructor() {
    this.live = new Is(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null, this.historyEnd = null;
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
    return this.info ? `+${Xe(this.info.now - this.info.t0)}` : "";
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
function Xe(i) {
  const t = Math.max(0, Math.floor(i)), e = Math.floor(t / 86400), n = t % 86400;
  if (!e) return bs(n);
  const s = Math.floor(n / 3600), o = String(Math.floor(n % 3600 / 60)).padStart(2, "0"), r = String(n % 60).padStart(2, "0");
  return `${e} d ${s}:${o}:${r}`;
}
function Si(i) {
  const t = new Date(i * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())} ${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}`;
}
function uu(i) {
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
function pu(i, t) {
  return i.from === "now" && i.states === "live" && t ? "live" : "fresh";
}
function fu(i, t) {
  if (i.from === "now") return { start: "now" };
  const e = Zd(i.at), n = Yd(e, t);
  return n ? { error: n } : { start: { at: e } };
}
const mu = 1180, yu = 900, gu = 600, vu = 500;
function dr(i, t) {
  return { size: i <= gu ? "phone" : i <= mu ? "compact" : "full", short: t > 0 && t <= vu, drawers: i <= yu };
}
function bu(i) {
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
const wu = 0.55;
function xu(i, t) {
  return Math.min(i, t) < 600 ? wu : 0;
}
function ku(i, t) {
  if (!t) return 0;
  const e = Math.round(i - t.height - t.offsetTop);
  return e >= 80 ? e : 0;
}
function $u(i, t, e) {
  return i === "1" ? !0 : i === "0" ? !1 : t && !e;
}
const Su = 10, al = 500, Mu = 400, Eu = 30, Au = 26, Ou = 14;
function Ts(i, t, e = Su) {
  return Math.hypot(t.x - i.x, t.y - i.y) > e;
}
function _u(i, t, e, n) {
  const s = { x: (i.x + t.x) / 2, y: (i.y + t.y) / 2 }, o = { x: (e.x + n.x) / 2, y: (e.y + n.y) / 2 }, r = Math.hypot(t.x - i.x, t.y - i.y), a = Math.hypot(n.x - e.x, n.y - e.y);
  return { center: o, factor: r > 1 && a > 1 ? a / r : 1, dx: o.x - s.x, dy: o.y - s.y };
}
class Cu {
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
    return this.pts.set(t, e), _u(r, a, this.pts.get(s), this.pts.get(o));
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
class Tu {
  constructor() {
    this.last = null;
  }
  hit(t, e, n) {
    const s = this.last;
    return s && s.key === t && n - s.t < Mu && !Ts(s.p, e, Eu) ? (this.last = null, !0) : (this.last = { key: t, p: e, t: n }, !1);
  }
  reset() {
    this.last = null;
  }
}
function Pu(i, t, e) {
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
var Nu = Object.defineProperty, _t = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Nu(t, e, s), s;
};
const Bu = () => {
  var i;
  return !!((i = window.matchMedia) != null && i.call(window, "(pointer: coarse)").matches);
}, Mi = "application/x-yaac-block", Ei = "application/x-yaac-snippet", eo = class eo extends Ut {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.locked = !1, this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.pinchFrom = null, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.touch = new Cu(), this.press = null, this.dblTap = new Tu(), this.fitCut = !1, this.fitWhole = !1, this.menu = null, this.tip = null, this.tipTimer = 0, this.marqueeNext = !1, this.constEdit = null, this.timerTick = 0, this.onPointerDown = (t) => {
      var a, c, h, u;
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
      this.editor.tapWiring = e, this.editor.snapPx = e ? Au : Ou;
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
        this.pointerId = null;
        const d = { id: n.id, x: t.clientX, y: t.clientY };
        this.dispatchEvent(new CustomEvent("yaac-ref-jump", { detail: d, bubbles: !0, composed: !0 }));
        return;
      }
      if (this.live || this.locked) {
        if (this.forceEdit = null, this.pick && n.kind === "port" && t.button === 0 && !this.spaceDown) {
          this.pointerId = null;
          const d = { id: n.id, port: n.port, dir: n.dir };
          this.dispatchEvent(new CustomEvent("yaac-port-pick", { detail: d, bubbles: !0, composed: !0 }));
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
          const d = `b:${n.id}`, p = performance.now();
          if (((a = this.lastPortClick) == null ? void 0 : a.key) === d && p - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, this.endPress(), this.live && Dt(((c = this.editor.model.block(n.id)) == null ? void 0 : c.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: n.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(n.id);
            return;
          }
          if (this.lastPortClick = { key: d, t: p }, this.editor.viewSelect(n.id, t.shiftKey || t.ctrlKey || t.metaKey), this.sim && !this.readonly && $i((h = this.editor.model.block(n.id)) == null ? void 0 : h.type)) {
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
        const d = o, p = performance.now();
        if (((u = this.lastPortClick) == null ? void 0 : u.key) === d && p - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, this.endPress(), n.kind === "port" ? this.editor.toggleNegation(n.id, n.port) : n.kind === "junction" || n.kind === "busgrip" ? this.editor.resetBus(n.net) : n.kind === "lanegrip" ? this.editor.resetLane(n.key) : n.kind === "sidegrip" ? this.editor.resetSide(n.key, n.side) : n.kind === "block" ? this.requestEdit(n.id) : n.kind === "wire" && this.editor.deleteWire(n.key);
          return;
        }
        this.lastPortClick = { key: d, t: p };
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
        if (n.touch && !Ts(n.start, e)) return;
        n.moved = Ts(n.start, e, 3), n.moved && clearTimeout(n.timer);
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
    }, this.wheelRouter = new gd(), this.onDragOver = (t) => {
      var e, n;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(Mi) || (n = t.dataTransfer) != null && n.types.includes(Ei)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var s, o;
      const e = (s = t.dataTransfer) == null ? void 0 : s.getData(Ei);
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
      const n = (o = t.dataTransfer) == null ? void 0 : o.getData(Mi);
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
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * et * (t.shiftKey ? 5 : 1));
        else if ((t.key === "ArrowUp" || t.key === "ArrowDown") && !n && !e.selection.size && e.laneHandle())
          e.shiftLane((t.key === "ArrowUp" ? -1 : 1) * et * (t.shiftKey ? 5 : 1));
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
    s && !this.live && !this.locked && t.button === 0 && (o.timer = window.setTimeout(() => this.longPress(o), al)), this.press = o;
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
    const s = n.kind === "block" ? { kind: "block", selected: e.selection.has(n.id) } : n.kind === "wire" ? { kind: "wire" } : n.kind === "port" ? { kind: "port", dir: n.dir, bool: n.dir === "out" || ae(e.model, ...this.real(n), "in") === "BOOL" } : n.kind === "canvas" ? { kind: "canvas" } : null;
    if (!s) return;
    (c = navigator.vibrate) == null || c.call(navigator, 15);
    const o = Pu(s, e.selection.size, !!this.memo), r = Math.max(8, Math.min(t.start.x, this.clientWidth - 216)), a = Math.max(8, Math.min(t.start.y, this.clientHeight - o.length * 42 - 16));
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
    return g`<div class="cm-back" @pointerdown=${(n) => {
      n.stopPropagation(), this.menu = null;
    }}></div>
      <div class="cmenu" role="menu" style="left:${t.x}px;top:${t.y}px" @pointerdown=${e}>
        ${t.items.map((n) => g`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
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
        return H`<g class="bus-grip" data-sidegrip=${a.key} data-side=${a.side} transform="translate(${a.x} ${a.y})">
        <title>${l("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-c / 2 - 4} width="18" height=${c + 8}></rect>
        <rect class="pill" x="-4.5" y=${-c / 2} width="9" height=${c} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return H`${r}<g class="bus-grip lane" data-lanegrip=${e.key} transform="translate(${e.x} ${e.y})">
      <title>${l("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-o / 2 - 4} y="-9" width=${o + 8} height="18"></rect>
      <rect class="pill" x=${-o / 2} y="-4.5" width=${o} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const n = t.busHandle();
    if (!n) return "";
    const s = Math.max(14, Math.min(36, n.len - 8));
    return H`<g class="bus-grip" data-busgrip=${n.net} transform="translate(${n.x} ${n.y})">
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
    const n = this.editor, s = Hh(n.model, t, e);
    if (s) {
      if (s.type === "BOOL") {
        n.setConstant(t, e, !s.value) && this.requestTune(t);
        return;
      }
      if (s.type === "TEXT" || s.type === "DATA") return this.requestEdit(t);
      this.constEdit = { id: t, port: e, text: Ee(s.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), n = nn(e);
    return e && n === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? n : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var u;
    const t = this.constEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), s = n && xt(n, X(e.model.catalog, n)).find((d) => d.dir === "in" && d.name === t.port);
    if (!t || !s) return "";
    const o = e.viewport.scale, r = e.viewport.toScreen({ x: s.x + ((u = n.neg) != null && u.includes(t.port) ? -11 : -7), y: s.y }), a = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), h = `left:${r.x - c}px;top:${r.y - a / 2}px;width:${c}px;height:${a}px;font-size:${Math.max(Bu() ? 16 : 11, 10 * o)}px`;
    return g`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${h}
      title=${l("Constant {port}: empty = default, Enter applies, Esc cancels", { port: t.port })} .value=${t.text}
      @input=${(d) => this.constEdit = { ...t, text: d.target.value, error: !1 }}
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
  fit(t = !1) {
    this.fitWhole = t && this.autoFit && this.fitCut ? !this.fitWhole : !1, this.autoFit = !0, this.fitNow();
  }
  fitNow() {
    var n;
    const t = this.getBoundingClientRect();
    if (t.width < 50 || t.height < 50) return;
    const e = (n = this.editor) == null ? void 0 : n.fit(t.width, t.height, this.fitWhole ? 0 : xu(t.width, t.height));
    this.fitCut = !!e || this.fitWhole;
  }
  openForce(t, e) {
    var a, c, h;
    const n = this.editor.model.block(t), s = n && ((a = X(this.editor.model.catalog, n)) == null ? void 0 : a.outputs[e]);
    if (!s) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${t}.${e}`)) ?? ((h = this.live) == null ? void 0 : h.value(t, e)), r = s === "BOOL" || o === null || o === void 0 ? "" : s === "TEXT" ? String(o) : s === "DATA" ? JSON.stringify(o) : fn(o, s);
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
    return H`${t.shownBlocks.map((e) => {
      const n = Object.entries(e.hand ?? {}).filter(([, r]) => r.on).map(([r]) => r);
      if (!n.length) return "";
      const { w: s } = Pt(X(t.model.catalog, e), e.params), o = l("MANUAL");
      return H`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + s - 46} ${e.y - 16})">
        <title>${l("Manual mode: {ports}", { ports: n.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = rr(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const t = this.editor, e = t.quickAdd, n = e && t.model.block(e.id), s = n && X(t.model.catalog, n), o = s && xt(n, s).find((f) => f.dir === "out" && f.name === e.port), r = s == null ? void 0 : s.outputs[e.port];
    if (!e || !o || !r)
      return this.qaKey = "", "";
    const a = `${e.id}.${e.port}`;
    this.qaKey !== a && (this.qaKey = a, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var f;
      return (f = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : f.focus();
    }));
    const c = pd([...t.model.catalog.values()], r, this.qaText), h = Math.min(this.qaIndex, c.length - 1), u = (f) => {
      var b;
      f && (t.addAfter(f.type), t.quickAdd ? (b = this.renderRoot.querySelector(".quick-add input")) == null || b.focus() : this.focus());
    }, d = () => {
      t.closeQuickAdd(), this.focus();
    }, p = t.viewport.toScreen(o), m = Math.max(4, Math.min(p.x + 12, this.clientWidth - 256)), y = Math.max(4, Math.min(p.y + 10, this.clientHeight - 270));
    return g`<div class="quick-add" style="left:${m}px;top:${y}px" @pointerdown=${(f) => f.stopPropagation()}>
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        placeholder=${l("Next block…")} .value=${this.qaText}
        @input=${(f) => {
      this.qaText = f.target.value, this.qaIndex = 0;
    }}
        @blur=${() => t.quickAdd && d()}
        @keydown=${(f) => {
      if (f.stopPropagation(), f.key === "Escape") d();
      else if (f.key === "Enter") u(c[h]);
      else if (f.key === "ArrowDown") this.qaIndex = Math.min(h + 1, c.length - 1);
      else if (f.key === "ArrowUp") this.qaIndex = Math.max(h - 1, 0);
      else return;
      f.preventDefault();
    }} />
      ${c.length ? c.map((f, b) => g`<div class="qa-item ${b === h ? "sel" : ""}" @pointerdown=${(v) => v.preventDefault()}
              @click=${() => u(f)} @pointerenter=${() => this.qaIndex = b}>
              <b style="background:${f.color}">${za(f)}</b><span>${f.title}</span><small>${f.type}</small></div>`) : g`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: r, text: this.qaText.trim() }) : l("No block takes {type}", { type: r })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var p, m, y;
    const t = this.forceEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), s = n && xt(n, X(e.model.catalog, n)).find((f) => f.dir === "out" && f.name === t.port);
    if (!t || !s) return "";
    const o = e.viewport.toScreen(s), r = (p = this.live) == null ? void 0 : p.forced(t.id, t.port), a = (m = n.hand) == null ? void 0 : m[t.port], c = this.sim && t.port === "OUT" && $i(n.type), h = l(c ? "Set" : "Force"), u = `${t.id}.${t.port} = ${fn((y = this.live) == null ? void 0 : y.value(t.id, t.port), t.type)}`, d = () => {
      const f = rr(t.text, t.type);
      f === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: f });
    };
    return g`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(f) => f.stopPropagation()}
      @keydown=${(f) => {
      f.stopPropagation(), f.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${u}</span>
      ${t.type === "BOOL" ? g`<button class="f" title=${l(c ? "Set the input to 1 (true)" : "Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${l(c ? "Set the input to 0 (false)" : "Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : g`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(f) => this.forceEdit = { ...t, text: f.target.value, error: !1 }}
              @keydown=${(f) => f.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${l(c ? "Set the input to this value" : "Force this value")} @click=${() => this.applyForceText()}>${h}</button>`}
      ${r ? g`<button title=${l("Remove force")} @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : g`<span class="sep"></span>`}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : t.type === "BOOL" ? g`<button class="h" title=${l("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${l("Manual 1")}</button>
            <button class="h" title=${l("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${l("Manual 0")}</button>` : g`<button class="h" title=${l("Manual mode with the entered value (saved)")} @click=${d}>${l("Manual")}</button>`}
      ${a != null && a.on && !this.sim ? g`<button title=${l("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${l("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, n = new Map(e.blocks.map((o) => [o.id, o])), s = new Map(e.wires.map((o) => [`${o.to[0]}.${o.to[1]}`, o.from]));
    return H`${e.shownBlocks.map((o) => {
      const r = X(e.model.catalog, o);
      if (!r) return "";
      const { w: a, h: c } = Pt(r, o.params), h = t.blockStatus(o.id), d = Object.keys(r.outputs).some((f) => t.forced(o.id, f)) ? "forced" : h === "invalid" || h === "error" ? h : "", p = t.errors.get(o.id), m = p ? tl(Rt(p), 60) : "", y = d === "forced" ? l("Output forced") : d === "invalid" ? l("Invalid: input or output without a valid value") : d === "error" ? p ? Rt(p) : l("Error in block") : "";
      return H`<g class="live">
        ${d ? H`<rect class="bstat ${d}" x=${o.x - 3} y=${o.y - 3} width=${a + 6} height=${c + 6} rx="10"><title>${y}</title></rect>` : ""}
        ${p ? H`<g class="block-err" transform="translate(${o.x} ${o.y - 34})"><title>${Rt(p)}</title>
            <rect width=${m.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${m}</text></g>` : ""}
        ${xt(o, r).filter((f) => f.dir === "out").map((f) => {
        const b = r.outputs[f.name], v = t.value(o.id, f.name), w = t.forced(o.id, f.name), k = t.hand(o.id, f.name), S = `${w ? "F " : k ? "H " : ""}${fn(v, b)}`, x = S.length * 5.8 + 8, P = `${b} ${b === "BOOL" ? cs(v) : ""} ${v == null ? "invalid" : ""} ${w ? "forced" : k ? "hand" : ""}`;
        return H`<g class="live-val ${P}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${x} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${S}</text></g>`;
      })}
        ${o.type === "SEL" || o.type === "SEL_DATA" ? this.renderSelLive(o, r, t, s) : ""}
        ${Te(o.type) ? this.renderColorLive(o, r, t, Te(o.type)) : ""}
        ${xt(o, r).filter((f) => f.dir === "in").map((f) => {
        var z;
        const b = s.get(`${o.id}.${f.name}`);
        if (!b) return "";
        const v = r.inputs[f.name] ?? "REAL";
        let w = t.value(b[0], b[1]);
        v === "BOOL" && ((z = o.neg) != null && z.includes(f.name)) && typeof w == "boolean" && (w = !w);
        const k = fn(w, v), S = k.length * 5.8 + 8, x = n.get(b[0]), P = x && xt(x, X(e.model.catalog, x)).find((lt) => lt.dir === "out" && lt.name === b[1]);
        if (P && Math.abs(P.y - f.y) < 1 && f.x - P.x < S + 70) return "";
        const B = `in ${v} ${v === "BOOL" ? cs(w) : ""} ${w == null ? "invalid" : ""}`;
        return H`<g class="live-val ${B}" pointer-events="none">
            <rect x=${f.x - 6 - S} y=${f.y - 17} width=${S} height="13" rx="4"></rect>
            <text x=${f.x - 2 - S} y=${f.y - 7.5}>${k}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, n = Date.now();
    return H`${e.shownBlocks.map((s) => {
      const o = t.timer(s.id, n), r = X(e.model.catalog, s);
      if (!o || !r) return "";
      const { w: a, h: c } = Pt(r, s.params), h = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, u = bs(o.left), d = u.length * 5.8 + 20;
      return H`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: bs(o.left), pt: bs(o.pt) })}</title>
        <rect class="track" x=${s.x + 3} y=${s.y + c - 4} width=${a - 6} height="2.5" rx="1.25"></rect>
        <rect class="bar" x=${s.x + 3} y=${s.y + c - 4} width=${(a - 6) * h} height="2.5" rx="1.25"></rect>
        <g transform="translate(${s.x + a - d} ${s.y - 17})">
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
  renderColorLive(t, e, n, s) {
    const o = nd((a) => n.value(t.id, a), s), r = Ds(o, s);
    return H`<g class="color-live" pointer-events="none">
      ${Ja(Ga(e), r, "", !r, t.x, t.y, Wi(o, s))}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, n, s) {
    const o = xt(t, e).filter((y) => y.dir === "in" && /^IN\d+$/.test(y.name));
    if (!o.length) return "";
    const r = s.get(`${t.id}.K`), a = r ? n.value(r[0], r[1]) : t.params.K ?? e.input_defaults.K ?? 0, c = kd(a, o.length), h = o[c], u = Ni(e), d = t.x + u.x - _e * u.scale / 2, p = t.y + u.y - vn * u.scale / 2, m = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
    return H`<g class="sel-live" pointer-events="none">
      <text x=${h.x + 8} y=${h.y + 3.5}>${h.name}</text>
      <circle cx=${h.x} cy=${h.y} r="4"></circle>
      <g transform="translate(${d} ${p}) scale(${u.scale})">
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
    const e = this.editor, n = this.live, s = Ea(t.lines), o = t.lines.map((h, u) => ({ l: h, d: Gc(h.pts, s[u]), gap: Xc(h.pts, s[u]) })).filter((h) => h.d), r = new Set(t.junctions.map((h) => `${h.x},${h.y}`)), a = (h) => e.selection.has(h.from[0]) || e.selection.has(h.to[0]), c = t.lines.map((h, u) => ({ l: h, i: u, flow: a(h.wire) }));
    return c.sort((h, u) => Number(h.flow) - Number(u.flow)), H`${Ys(
      c,
      ({ l: h }) => h.key,
      ({ l: h, i: u, flow: d }) => {
        const p = Wo(h.pts, void 0, s[u], void 0, r), m = e.wireSelection.has(h.key), y = !!h.wire.delay, f = n && h.type === "BOOL" ? cs(n.value(h.wire.from[0], h.wire.from[1])) : "", b = this.staleWire(h.wire) ? "stale" : "";
        return H`<g class="wire-g ${h.type ?? ""} ${m ? "selected" : ""} ${d ? "flow" : ""} ${y ? "delay" : ""} ${f} ${b}" data-wire=${h.key}
          @mouseenter=${() => this.hoverBridge(h.key, !0)} @mouseleave=${() => this.hoverBridge(h.key, !1)}>
          <title>${h.key.replace(">", " → ")}${y ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${p}></path><path class="wire" d=${p}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${o.map((h) => h.gap).join("")}></path>${o.map(({ l: h, d: u }) => {
      const d = n && h.type === "BOOL" ? cs(n.value(h.wire.from[0], h.wire.from[1])) : "", p = e.wireSelection.has(h.key);
      return H`<g class="wire-g ${h.type ?? ""} ${p ? "selected" : ""} ${a(h.wire) ? "flow" : ""} ${h.wire.delay ? "delay" : ""} ${d}" data-bridge=${h.key}><path class="wire bridge" d=${u}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (h) => H`<g class="junction ${h.type ?? ""}" data-junction=${h.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: h.net })}</title>
        <circle class="hit" cx=${h.x} cy=${h.y} r="7"></circle><circle class="dot" cx=${h.x} cy=${h.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const n = t.b.x >= t.a.x ? wa(t.a, t.b) : [t.a, t.b];
    return H`
      <g class="targets">
        ${t.targets.map(
      (s) => H`<circle class="target ${s.ok ? "ok" : "bad"}" cx=${s.x} cy=${s.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${Wo(n)}></path>`;
  }
  render() {
    var m, y;
    const t = this.editor;
    if (!t) return g``;
    const e = this.pinchFrom ?? t.viewport, n = t.dragOffset, s = t.marquee, o = et * 2 * e.scale, r = t.selection.list().join(","), a = t.wireSelection.list().join(","), c = t.layout(), h = t.wirePreview, u = new Set(t.wires.map((f) => `${f.to[0]}.${f.to[1]}`)), d = aa(t.refs, t.model.plan), p = (f) => t.view.stand.has(f.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(te(X(t.model.catalog, f), f.params)).filter((b) => !u.has(`${f.id}.${b}`) && !this.fed.has(`${f.id}.${b}`)));
    return g`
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
            ${an([t.model, t.model.version, r, t.sheet, (m = t.frameResize) == null ? void 0 : m.w, (y = t.frameResize) == null ? void 0 : y.h], () => {
      const f = t.frameResize;
      return Ys(
        t.shownBlocks.filter((b) => b.type === ut),
        (b) => b.id,
        (b) => Za(b, t.selection.has(b.id), f && f.id === b.id ? f : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${an([c, a, r, this.live, this.liveVersion], () => this.renderWires(c))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks">
            ${an(
      [t.model, t.model.version, r, t.sheet, t.serverRefs],
      () => Ys(
        t.shownBlocks.filter((f) => f.type !== ut),
        (f) => f.id,
        (f) => or(f, t.entryOf(f), t.selection.has(f.id), p(f), d.get(f.id))
      )
    )}
          </g>
          ${an([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${an([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var f;
      return (f = this.live) != null && f.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${an([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${n ? H`<g class="drag" transform="translate(${n.dx} ${n.dy})" opacity="0.6">
                ${t.shownBlocks.filter((f) => n.ids.has(f.id)).map((f) => or(f, t.entryOf(f), !0, p(f)))}
              </g>` : ""}
          ${h ? this.renderPreview(h, e.scale) : ""}
          ${t.armed ? H`<circle class="armed" cx=${t.armed.x} cy=${t.armed.y} r=${11 / Math.min(e.scale, 1.5)}></circle>` : ""}
          ${s ? H`<rect class="marquee" x=${s.x} y=${s.y} width=${s.w} height=${s.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.blocks.length ? "" : g`<div class="empty"><div><b>${l("Empty plan")}</b>${l("Drag blocks here from the library")}</div></div>`}
      ${t.hint ? g`<div class="hint">${t.hint}</div>` : t.armed && !this.live ? g`<div class="info">${t.armed.dir === "out" ? l("Tap an input to connect · tap the output again: next block") : l("Tap an output to connect")}</div>` : this.marqueeNext ? g`<div class="info">${l("Drag over the blocks to select them")}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : this.renderQuickAdd()}
      ${this.renderMenu()}
      ${this.tip ? g`<div class="tip" style="left:${this.tip.x}px;top:${this.tip.y}px">${this.tip.text}</div>` : ""}
      <div class="zoom">
        <button title=${l("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${tt("minus", 16)}</button>
        <span class="pct">${Math.round(t.viewport.scale * 100)} %</span>
        <button title=${l("Zoom in")} @click=${() => this.zoomStep(1.25)}>${tt("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${l("Fit (F) – again: whole plan or readable")} @click=${() => this.fit(!0)}>${tt("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var n;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (n = this.editor) == null || n.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
eo.styles = Vt`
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
let kt = eo;
_t([
  I({ attribute: !1 })
], kt.prototype, "editor");
_t([
  I({ attribute: !1 })
], kt.prototype, "live");
_t([
  I({ type: Number })
], kt.prototype, "liveVersion");
_t([
  I({ type: Boolean })
], kt.prototype, "readonly");
_t([
  I({ type: Boolean })
], kt.prototype, "pick");
_t([
  I({ type: Boolean })
], kt.prototype, "sim");
_t([
  I({ attribute: !1 })
], kt.prototype, "fed");
_t([
  I({ type: Boolean })
], kt.prototype, "locked");
_t([
  C()
], kt.prototype, "qaText");
_t([
  C()
], kt.prototype, "qaIndex");
_t([
  C()
], kt.prototype, "forceEdit");
_t([
  C()
], kt.prototype, "menu");
_t([
  C()
], kt.prototype, "tip");
_t([
  C()
], kt.prototype, "marqueeNext");
_t([
  C()
], kt.prototype, "constEdit");
_t([
  C()
], kt.prototype, "timerTick");
Nt("yaac-canvas", kt);
var zu = Object.defineProperty, Cn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && zu(t, e, s), s;
};
const Ai = {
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
function Ru(i, t = "") {
  const e = t.trim().toLowerCase(), n = /* @__PURE__ */ new Map();
  for (const s of Object.keys(Ai)) n.set(s, []);
  for (const s of i) {
    const o = `${s.type} ${s.symbol} ${s.title} ${s.desc} ${l(Ai[s.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (n.has(s.category) || n.set(s.category, []), n.get(s.category).push(s));
  }
  return [...n].filter(([, s]) => s.length);
}
const Lu = ["math_adv", "templates"];
function Du(i, t) {
  const e = t.trim().toLowerCase(), n = i.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), s = (o, r) => o.name.localeCompare(r.name);
  return { templates: n.filter((o) => o.builtin).sort(s), own: n.filter((o) => !o.builtin) };
}
function ai(i, t, e) {
  return !e.trim() && t.has(i);
}
const no = class no extends Ut {
  constructor() {
    super(...arguments), this.collapsed = new Set(Lu), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0", this.drawer = !1;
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
    return g`<div class="item snip" draggable=${this.drawer ? "false" : "true"}
        title=${`${t.name}
${t.desc ?? ""}
${l("{n} blocks – drag or click to insert", { n: t.blocks.length })}`}
        @click=${() => this.emit("yaac-snippet-insert", { id: t.id })}
        @dragstart=${(e) => {
      e.dataTransfer.setData(Ei, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
    }}>
        <span class="sym snipsym ${t.builtin ? "tpl" : ""}">${t.blocks.length}</span>
        <span class="text"><span class="name">${t.name}</span><span class="type">${t.desc || "Snippet"}</span></span>
        ${t.builtin ? "" : g`<span class="del" title=${l("Delete snippet")} @click=${(e) => {
      e.stopPropagation(), this.emit("yaac-snippet-delete", { id: t.id });
    }}>×</span>`}
      </div>`;
  }
  render() {
    if (this.closed && !this.drawer)
      return g`<button class="fold-btn" title=${l("Show blocks")} @click=${() => this.toggleOpen()}>»</button>
        <span class="vlabel" @click=${() => this.toggleOpen()}>${l("Blocks")}</span>`;
    const t = Ru(this.catalog, this.filter), { templates: e, own: n } = Du(this.snippets, this.filter), s = ai("templates", this.collapsed, this.filter);
    return g`
      <div class="top"><label class="search">
        ${tt("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${l("Search blocks")} .value=${this.filter}
               @input=${(o) => this.filter = o.target.value} />
      </label>${this.drawer ? g`<button class="fold-btn" title=${l("Close")} @click=${() => this.emit("yaac-drawer-close", null)}>✕</button>` : g`<button class="fold-btn" title=${l("Collapse blocks")} @click=${() => this.toggleOpen()}>«</button>`}</div>
      <div class="list">
        ${e.length ? g`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${s ? "shut" : ""}">▾</span>${l("Templates")}<span>${e.length}</span>
            </h4>
            ${(s ? [] : e).map((o) => this.snippetItem(o))}` : ""}
        ${n.length ? g`<h4>Snippets<span>${n.length}</span></h4>
            ${n.map((o) => this.snippetItem(o))}` : ""}
        ${t.length || n.length || e.length ? "" : g`<div class="none">${l("Nothing found")}</div>`}
        ${t.map(
      ([o, r]) => g`
            <h4 class="fold" @click=${() => this.toggle(o)}>
              <span class="caret ${ai(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(Ai[o] ?? o)}<span>${r.length}</span>
            </h4>
            ${(ai(o, this.collapsed, this.filter) ? [] : r).map(
        (a) => g`
                <div class="item" draggable=${this.drawer ? "false" : "true"} title=${`${a.title} (${a.type})
${a.desc}${Dt(a.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @click=${() => this.drawer && this.emit("yaac-block-insert", { type: a.type })}
                     @dblclick=${() => Dt(a.type) && this.emit("yaac-type-open", { id: a.type.slice(Le.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(Mi, a.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${a.color}">${Rs(a.type) ? Jc(a.type) : za(a)}</span>
                  <span class="text"><span class="name">${a.title || a.type}</span><span class="type">${a.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
no.styles = Vt`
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
let me = no;
Cn([
  C()
], me.prototype, "collapsed");
Cn([
  I({ attribute: !1 })
], me.prototype, "catalog");
Cn([
  I({ attribute: !1 })
], me.prototype, "snippets");
Cn([
  C()
], me.prototype, "filter");
Cn([
  I({ type: Boolean, reflect: !0 })
], me.prototype, "closed");
Cn([
  I({ type: Boolean, reflect: !0 })
], me.prototype, "drawer");
Nt("yaac-library", me);
const Iu = ["number", "input_number"], ju = [...Iu, "climate", "light", "cover"], Hu = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], Uu = [...Hu, "cover"], Wu = /* @__PURE__ */ new Set([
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
]), Vu = [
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
], Fu = ["sensor", "number", "input_number", "counter"], qu = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function Ku(i) {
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
function ll(i, t, e = "") {
  if (i.startsWith("weather.")) return !0;
  const n = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : qu).some((s) => Ku(n[s]));
}
function Gu(i, t) {
  const e = String(t.entity_id ?? ""), n = i[e];
  if (!e) return null;
  if (n && !ll(e, n, String(t.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const s = t.hours_back, o = s === void 0 || s === "" ? 24 : Number(s), r = String(t.field || "temperature");
  return !e.startsWith("weather.") || !n || !(o > 0) || t.history_entity || r in (n.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: r });
}
function Xu(i, t = "entity_id") {
  var o, r;
  if (!(t in i.params)) return null;
  if (((o = i.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (r = i.meta[t]) == null ? void 0 : r.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const n = Object.values(i.outputs), s = Object.values(i.inputs);
  return !s.length && n.length ? { dir: "in", type: n[0] } : s.length ? { dir: "out", type: s[0] } : null;
}
function Ju(i, t, e) {
  const n = i.split(".")[0];
  if (e.forecast) return ll(i, t);
  if (e.domains) return e.domains.includes(n);
  if (e.dir === "out" && e.type === "DATA") return !0;
  if (e.dir === "out") return (e.type === "BOOL" ? Uu : ju).includes(n);
  const s = t.state, o = s === "unavailable" || s === "unknown";
  return e.type === "BOOL" ? Vu.includes(n) || Wu.has(s) : n === "cover" ? "current_position" in (t.attributes ?? {}) || o : Fu.includes(n) && o || s.trim() !== "" && Number.isFinite(Number(s));
}
function Zu(i, t, e = "", n = !1, s = 100) {
  var a, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), r = [];
  for (const h of Object.keys(i).sort()) {
    const u = i[h];
    if (t && !n && !Ju(h, u, t)) continue;
    const d = String(((a = u.attributes) == null ? void 0 : a.friendly_name) ?? ""), p = `${h} ${d}`.toLowerCase();
    if (o.every((m) => p.includes(m)) && (r.push({ id: h, name: d, state: u.state, unit: String(((c = u.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), r.length >= s))
      break;
  }
  return r;
}
function Yu(i, t) {
  var e;
  return Object.keys(((e = i[t]) == null ? void 0 : e.attributes) ?? {}).filter((n) => n !== "friendly_name").sort();
}
const sn = Vt`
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
  .webhook-url { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
  .webhook-url code { flex: 1; min-width: 0; padding: 6px 8px; border-radius: 6px; background: var(--yaac-surface-2); font-size: 12px;
    overflow-wrap: anywhere; user-select: all; }
  .webhook-url button { flex: none; height: 30px; padding: 0 10px; }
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
`, ur = "yaac-dialog-ghost";
var Qu = Object.defineProperty, Xi = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Qu(t, e, s), s;
};
class ce extends Ut {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(ur) === "1", this.drag = null, this.onHostDown = (t) => {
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
    return g`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${l("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(ur, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
Xi([
  C()
], ce.prototype, "dx");
Xi([
  C()
], ce.prototype, "dy");
Xi([
  C()
], ce.prototype, "ghost");
var tp = Object.defineProperty, Tn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && tp(t, e, s), s;
};
const so = class so extends Ut {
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
    return Zu(this.states, this.entityRole, t, this.all, 100);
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
    return g`
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "" : "missing"} .value=${this.value} placeholder=${l("e.g. sensor.temperature")}
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${e ? "" : g`<div class="warn">${l("Entity does not exist in Home Assistant")}</div>`}
      ${this.open ? g`<div class="list" @pointerdown=${(n) => n.preventDefault()}>
            ${t.length ? t.map(
      (n, s) => g`<div class="opt ${s === this.active ? "active" : ""}" @click=${() => this.choose(n.id)}>
                    <span class="id">${n.id}</span><span class="state">${n.state}${n.unit ? ` ${n.unit}` : ""}</span>
                    <span class="name">${n.name}</span></div>`
    ) : g`<div class="empty">${l("No matching entity")}</div>`}
            ${this.entityRole ? g`<div class="foot"><span>${t.length >= 100 ? l("First 100 matches") : l("{n} matches", { n: t.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(n) => this.all = n.target.checked} />
                    ${l("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
so.styles = Vt`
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
let ye = so;
Tn([
  I()
], ye.prototype, "value");
Tn([
  I({ attribute: !1 })
], ye.prototype, "states");
Tn([
  I({ attribute: !1 })
], ye.prototype, "entityRole");
Tn([
  C()
], ye.prototype, "open");
Tn([
  C()
], ye.prototype, "all");
Tn([
  C()
], ye.prototype, "active");
Nt("yaac-entity-picker", ye);
function ep(i, t, e) {
  const n = [...new Set(i.map((a) => a.trim()).filter(Boolean))], s = t.trim().toLocaleLowerCase();
  if (!e || !s) return n;
  const o = [], r = [];
  for (const a of n) {
    const c = a.toLocaleLowerCase();
    c.startsWith(s) ? o.push(a) : c.includes(s) && r.push(a);
  }
  return [...o, ...r];
}
var np = Object.defineProperty, Pn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && np(t, e, s), s;
};
const io = class io extends Ut {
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
    return ep(this.options, this.value, this.typed);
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
    return n < 0 ? t : g`${t.slice(0, n)}<b>${t.slice(n, n + e.length)}</b>${t.slice(n + e.length)}`;
  }
  render() {
    const t = this.open ? this.shown : [];
    return g`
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
      ${this.open ? g`<div class="list" role="listbox" @pointerdown=${(e) => e.preventDefault()}>
            ${t.length ? t.map(
      (e, n) => g`<div class="opt ${n === this.active ? "active" : ""} ${e === this.value.trim() ? "cur" : ""}" role="option"
                    @click=${() => this.choose(e)}>${this.label(e)}</div>`
    ) : g`<div class="empty">${this.options.length ? l("No match – the text is used as typed") : l("No suggestions")}</div>`}
          </div>` : ""}`;
  }
};
io.styles = Vt`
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
let ge = io;
Pn([
  I()
], ge.prototype, "value");
Pn([
  I({ attribute: !1 })
], ge.prototype, "options");
Pn([
  I()
], ge.prototype, "placeholder");
Pn([
  I()
], ge.prototype, "inputClass");
Pn([
  C()
], ge.prototype, "open");
Pn([
  C()
], ge.prototype, "active");
Nt("yaac-combo", ge);
function ws(i, t) {
  if (i.x0 === i.x1) return null;
  let e = i.y0 + (t - i.x0) * (i.y1 - i.y0) / (i.x1 - i.x0);
  return i.clamp && (e = Math.min(Math.max(e, Math.min(i.y0, i.y1)), Math.max(i.y0, i.y1))), e;
}
function sp(i, t) {
  let e = Math.min(i.x0, i.x1), n = Math.max(i.x0, i.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), n = Math.max(n, t));
  const s = n - e || Math.abs(e) || 1, o = e - s * 0.25, r = n + s * 0.25, a = [o, r, i.x0, i.x1].map((d) => ws(i, d)).filter((d) => d !== null);
  let c = Math.min(...a, i.y0, i.y1), h = Math.max(...a, i.y0, i.y1);
  const u = h - c || Math.abs(c) || 1;
  return c -= u * 0.1, h += u * 0.1, { xmin: o, xmax: r, ymin: c, ymax: h };
}
function pr(i, t, e = 5) {
  const n = (t - i) / e;
  if (!(n > 0) || !Number.isFinite(n)) return [i];
  const s = 10 ** Math.floor(Math.log10(n)), o = [1, 2, 2.5, 5, 10].map((a) => a * s).find((a) => a >= n), r = [];
  for (let a = Math.ceil(i / o) * o; a <= t + o * 1e-9; a += o) r.push(Math.round(a / o) * o);
  return r;
}
var ip = Object.defineProperty, Ji = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && ip(t, e, s), s;
};
const se = 460, de = 230, qt = 44, $e = 12, Ue = 10, We = 26, oo = class oo extends Ut {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return g`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = sp(t, this.live), n = (p) => qt + (p - e.xmin) / (e.xmax - e.xmin) * (se - qt - $e), s = (p) => Ue + (1 - (p - e.ymin) / (e.ymax - e.ymin)) * (de - Ue - We), r = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((p) => `${n(p)},${s(ws(t, p))}`).join(" "), a = (p) => fn(p, "REAL"), c = (p, m, y) => {
      const f = y.length * 6.2 + 10, b = Math.min(Math.max(p + 8, qt), se - $e - f), v = Math.max(m - 22, Ue);
      return H`<g class="lbl"><rect x=${b} y=${v} width=${f} height="17" rx="5"></rect><text x=${b + 5} y=${v + 12.5}>${y}</text></g>`;
    }, h = this.hoverX, u = h === null ? null : ws(t, h), d = this.live === void 0 ? null : ws(t, this.live);
    return g`<svg viewBox="0 0 ${se} ${de}"
      @pointermove=${(p) => {
      const m = p.currentTarget.getBoundingClientRect(), y = (p.clientX - m.left) / m.width * se;
      this.hoverX = y < qt || y > se - $e ? null : e.xmin + (y - qt) / (se - qt - $e) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${pr(e.xmin, e.xmax, 6).map((p) => H`<line class="grid" x1=${n(p)} x2=${n(p)} y1=${Ue} y2=${de - We}></line>
        <text class="tick" x=${n(p)} y=${de - We + 14} text-anchor="middle">${a(p)}</text>`)}
      ${pr(e.ymin, e.ymax, 5).map((p) => H`<line class="grid" x1=${qt} x2=${se - $e} y1=${s(p)} y2=${s(p)}></line>
        <text class="tick" x=${qt - 5} y=${s(p) + 3.5} text-anchor="end">${a(p)}</text>`)}
      <line class="axis" x1=${qt} x2=${se - $e} y1=${de - We} y2=${de - We}></line>
      <line class="axis" x1=${qt} x2=${qt} y1=${Ue} y2=${de - We}></line>
      <text class="tick" x=${se - $e} y=${de - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${Ue + 8}>OUT</text>
      <polyline class="curve" points=${r}></polyline>
      <circle class="pt" cx=${n(t.x0)} cy=${s(t.y0)} r="4"></circle>
      <circle class="pt" cx=${n(t.x1)} cy=${s(t.y1)} r="4"></circle>
      ${d !== null && this.live !== void 0 ? H`<circle class="live" cx=${n(this.live)} cy=${s(d)} r="5.5"><title>${l("current")}</title></circle>
            ${h === null ? c(n(this.live), s(d), `IN ${a(this.live)} → ${a(d)}`) : ""}` : ""}
      ${h !== null && u !== null ? H`<line class="cross" x1=${n(h)} x2=${n(h)} y1=${Ue} y2=${de - We}></line>
            <line class="cross" x1=${qt} x2=${se - $e} y1=${s(u)} y2=${s(u)}></line>
            <circle class="hit" cx=${n(h)} cy=${s(u)} r="3.5"></circle>
            ${c(n(h), s(u), `${a(h)} → ${a(u)}`)}` : ""}
    </svg>`;
  }
};
oo.styles = Vt`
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
let Sn = oo;
Ji([
  I({ attribute: !1 })
], Sn.prototype, "cfg");
Ji([
  I({ attribute: !1 })
], Sn.prototype, "live");
Ji([
  C()
], Sn.prototype, "hoverX");
Nt("yaac-scale-chart", Sn);
function op(i) {
  return i.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, n = ""] = t.split("=", 2), s = e.trim().split(/\s+/), o = s.pop() ?? "";
    return { days: s.join(" "), time: o, value: n.trim() };
  });
}
function li(i) {
  return i.filter((t) => t.time.trim()).map((t) => ({ ...t, key: rp(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function rp(i) {
  const [t, e = "0"] = i.split(":"), n = Number(t) * 60 + Number(e);
  return Number.isFinite(n) ? n : 9999;
}
function Ps(i) {
  return i === "BOOL" || i === "REAL" || i === "INT";
}
function ap(i, t, e, n) {
  var f;
  const s = i.block(t), o = s && i.catalog.get(s.type);
  if (!s || !(o != null && o.code) || !e.params) return { patch: e, remove: [], add: [] };
  const r = Ri(o, e.params), a = (b, v) => v in n[b] ? n[b][v] : v, c = [], h = [];
  for (const b of i.plan.wires) {
    if (b.to[0] !== t && b.from[0] !== t) continue;
    const v = b.to[0] === t ? a("in", b.to[1]) : b.to[1], w = b.from[0] === t ? a("out", b.from[1]) : b.from[1], k = b.from[0] === t ? w === null ? void 0 : r.outputs[w] : ae(i, b.from[0], b.from[1], "out"), S = b.to[0] === t ? v === null ? void 0 : r.inputs[v] : ae(i, b.to[0], b.to[1], "in");
    v === null || w === null || !k || !S || !ji(k, S) ? c.push(b) : (v !== b.to[1] || w !== b.from[1]) && (c.push(b), h.push({ ...structuredClone(b), from: [b.from[0], w], to: [b.to[0], v] }));
  }
  const u = { ...e }, d = (e.neg ?? s.neg ?? []).flatMap((b) => {
    const v = a("in", b);
    return v !== null && r.inputs[v] === "BOOL" ? [v] : [];
  });
  (d.length || (f = s.neg) != null && f.length) && (u.neg = d);
  const p = (b, v) => {
    if (!b) return;
    const w = {};
    for (const [k, S] of Object.entries(b)) {
      const x = a("out", k), P = x === null ? void 0 : r.outputs[x], B = P && v(P, S);
      x !== null && B && (w[x] = B);
    }
    return w;
  }, m = p(e.expose ?? s.expose, (b, v) => Ps(b) ? v : null);
  m && (u.expose = m);
  const y = p(e.hand ?? s.hand, (b, v) => Ps(b) ? v : v.on ? { ...v, ha: !1 } : null);
  return y && (u.hand = y), { patch: u, remove: c, add: h };
}
var lp = Object.defineProperty, Hs = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && lp(t, e, s), s;
};
const ro = class ro extends Ut {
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
    return this.failed ? g`<textarea spellcheck="false" .value=${this.value} @input=${(t) => this.emit(t.target.value)}
        @keydown=${(t) => {
      if (t.key !== "Tab") return;
      t.preventDefault();
      const e = t.target;
      e.setRangeText("    ", e.selectionStart, e.selectionEnd, "end"), this.emit(e.value);
    }}></textarea>` : g`<div class="host"></div>${this.loaded ? "" : g`<div class="loading">${l("Loading editor…")}</div>`}`;
  }
};
ro.styles = Vt`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let tn = ro;
Hs([
  I()
], tn.prototype, "value");
Hs([
  I({ attribute: !1 })
], tn.prototype, "errors");
Hs([
  C()
], tn.prototype, "loaded");
Hs([
  C()
], tn.prototype, "failed");
Nt("yaac-code-editor", tn);
var cp = Object.defineProperty, mt = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && cp(t, e, s), s;
};
const hn = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, ci = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, hi = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, ao = class ao extends ce {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.baseUrl = "", this.liveInputs = {}, this.typeActions = !1, this.codePolicy = null, this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.hexDraft = null, this.copied = !1, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !this.multiline(t.composedPath()[0])) && (t.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = tr(this.entry, this.block.params);
    const t = this.block.params, e = {};
    for (const o of this.fields) {
      const r = Object.prototype.hasOwnProperty.call(t, o.key), a = r ? t[o.key] : o.default;
      o.kind === "bool" ? e[o.key] = !!a : o.kind === "json" ? e[o.key] = r ? qo(a) : "" : o.kind === "optional" ? e[o.key] = a == null ? "" : o.type === "BOOL" ? String(!!a) : Ee(a) : o.kind === "number" ? e[o.key] = r ? Ee(a) : "" : e[o.key] = String(a ?? "");
    }
    this.raw = e;
    const n = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(t, o.key));
    this.fields.some((o) => o.kind === "json") && th().then(() => {
      const o = { ...this.raw };
      for (const r of n) o[r.key] === JSON.stringify(t[r.key]) && (o[r.key] = qo(t[r.key]));
      this.raw = o;
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1;
    const s = this.entry.code;
    if (s) {
      this.code = String(t.code ?? this.entry.params.code ?? ""), this.portsBefore = oh("ports" in t ? t : this.entry.params, s.reserved), this.ports = this.portsBefore;
      const o = fh(Ta(s, t.limits), this.ports, this.code);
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
    const t = Ri(this.entry, { ports: In(this.ports) });
    return tr(t, {}).filter((e) => e.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((t) => t.from !== void 0 && this.wired.has(t.from)).map((t) => t.name)) : this.wired;
  }
  rawConst(t, e) {
    return t.type === "BOOL" ? !!e : e == null ? "" : t.type === "DATA" ? JSON.stringify(e) : t.type === "TEXT" ? String(e) : Ee(e);
  }
  parsed() {
    return this.currentFields().map((t) => ({ f: t, r: er(t, this.rawOf(t)) }));
  }
  apply(t = !1) {
    var u, d;
    const e = this.parsed();
    if (e.some(({ r: p }) => !p.ok) || this.idProblem() || this.codeProblems()) return;
    const n = this.entry.code, s = n ? this.limitValues() : {};
    if (n && !t && mh(n, this.block.params.limits, s)) {
      this.confirmLimits = !0;
      return;
    }
    const o = Ge in this.block.params ? { [Ge]: this.block.params[Ge] } : {};
    n && (o.code = this.code, o.ports = In(this.ports), o.limits = vs(n, s));
    const r = this.wiredNow();
    for (const { f: p, r: m } of e)
      p.input && r.has(p.key) ? p.key in this.block.params && (o[p.key] = this.block.params[p.key]) : m.ok && m.value !== void 0 && (o[p.key] = m.value);
    const a = {};
    for (const [p, m] of Object.entries(this.expose)) {
      const y = {};
      (u = m.name) != null && u.trim() && (y.name = m.name.trim()), (d = m.unit) != null && d.trim() && (y.unit = m.unit.trim()), a[p] = y;
    }
    const c = {};
    for (const [p, m] of Object.entries(this.hand)) (m.on || m.ha) && (c[p] = { on: m.on, value: m.value, ha: !!m.ha });
    const h = { id: this.blockId.trim(), params: o, comment: this.comment.trim(), expose: a, hand: c };
    this.entry.retain && (h.retain = this.retain), n && (h.portMap = dh(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: h }));
  }
  idProblem() {
    const t = this.blockId.trim();
    return t === this.block.id || !this.idError ? null : this.idError(t);
  }
  renderId() {
    if (!this.idError) return g`${this.block.id}`;
    const t = this.idProblem();
    return g`<input type="text" class="id ${t ? "bad" : ""}" .value=${this.blockId} size=${Math.max(4, this.blockId.length)}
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
    const n = this.rawOf(t), s = t.input && this.wiredNow().has(t.key), o = (h) => this.set(t.key, h.target.value), r = (h) => this.set(t.key, h.detail.value);
    if (t.kind === "entity")
      return g`<yaac-entity-picker .value=${String(n)} .states=${this.states} .entityRole=${Xu(this.entry, t.key)}
        @change=${(h) => this.set(t.key, h.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return g`<label class="check"><input type="checkbox" .checked=${!!n} ?disabled=${s}
        @change=${(h) => this.set(t.key, h.target.checked)} />${l(n ? "1 (on)" : "0 (off)")}</label>`;
    if (t.kind === "choice")
      return g`<select .value=${String(n)} @change=${o}>
        ${t.meta.options.map((h) => g`<option value=${h} ?selected=${h === String(n)}>${h}</option>`)}</select>`;
    if (t.kind === "optional" && t.type === "BOOL")
      return g`<select .value=${String(n)} @change=${o}>
        <option value="" ?selected=${n === ""}>${l("empty: hold last value")}</option>
        <option value="false" ?selected=${n === "false"}>${l("0 (off)")}</option>
        <option value="true" ?selected=${n === "true"}>${l("1 (on)")}</option></select>`;
    if (this.entry.category === "ref" && t.key === "name")
      return g`<yaac-combo placeholder=${l("e.g. setpoint_living")} .value=${String(n)} .options=${this.refNames} @change=${r}></yaac-combo>`;
    if (t.kind === "text" && ((c = t.meta.suggest) != null && c.length))
      return g`<yaac-combo .value=${String(n)} .options=${t.meta.suggest} @change=${r}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const h = op(String(n)), u = (p, m, y) => this.set(t.key, li(h.map((f, b) => b === p ? { ...f, [m]: y } : f))), d = (p, m, y, f) => g`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${f}" placeholder=${y} .value=${h[p][m]} @change=${(b) => u(p, m, b.target.value)} />`;
      return g`<div class="program">
        ${h.map(
        (p, m) => g`<div class="prow">
            ${d(m, "days", l("daily"), "7em")} ${d(m, "time", "06:00", "4.5em")} = ${d(m, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(t.key, li(h.filter((y, f) => f !== m)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, li([...h, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${e ? g`<input type="text" class="bad" .value=${String(n)} @input=${o} />` : j}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const h = String(this.raw.entity_id ?? "");
      return g`<yaac-combo .value=${String(n)} placeholder=${l("empty = state")} .options=${Yu(this.states, h)} @change=${r}></yaac-combo>`;
    }
    const a = t.kind === "optional" ? l("empty: hold last value") : t.kind === "number" || t.kind === "json" ? l("Default {value}", { value: Ee(t.default) }) : "";
    return t.kind === "json" ? g`<textarea rows=${Math.min(10, Math.max(2, String(n).split(`
`).length + 1))} spellcheck="false" class=${e ? "bad" : ""} .value=${String(n)} placeholder=${s ? l("wired") : a}
        ?disabled=${s} @input=${o}></textarea>` : g`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(n)} placeholder=${s ? l("wired") : a} ?disabled=${s} @input=${o} />`;
  }
  renderField(t, e) {
    const n = t.meta.unit ? g` <span class="unit">[${t.meta.unit}]</span>` : j;
    return g`<div class="row">
      <label title=${t.key}>${Lt(this.entry, t.key)}${n}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? g`<div class="err">${e}</div>` : j}
        ${t.desc || t.type === "DATA" || t.type === "TEXT" ? g`<div class="help">${t.desc || (t.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${t.input && this.wiredNow().has(t.key) ? ` · ${l("wired")}` : ""}</div>` : j}
        ${this.entry.type === ts && t.key === "webhook_id" ? this.renderWebhookUrl() : j}
      </div>
    </div>`;
  }
  /** Full URL of a webhook block with a copy button (from the id as typed). */
  renderWebhookUrl() {
    const t = String(this.raw.webhook_id ?? "").trim();
    if (!t) return g`<div class="help">${l("The id is made when the plan is saved.")}</div>`;
    const e = Oh(t, this.baseUrl || location.origin), n = () => {
      var s;
      return void ((s = navigator.clipboard) == null ? void 0 : s.writeText(e).then(() => this.copied = !0).catch(() => {
      }));
    };
    return g`<div class="webhook-url">
      <code>${e}</code>
      <button type="button" title=${l("Copy URL")} @click=${n}>${this.copied ? l("Copied") : l("Copy")}</button>
    </div>
    <div class="help">${l("Anyone who knows this URL can send to the block: share it like a password.")}</div>`;
  }
  setExpose(t, e) {
    const n = { ...this.expose };
    e ? n[t] = e : delete n[t], this.expose = n;
  }
  /** Outputs published as HA sensors: checkbox, optional name and unit (unit only for numbers). */
  renderExpose() {
    const t = Object.entries(this.entry.outputs).filter(([, n]) => Ps(n));
    if (!t.length || this.entry.type.startsWith("OUT_")) return j;
    const e = (n, s, o) => {
      var r;
      return g`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((r = this.expose[n]) == null ? void 0 : r[s]) ?? ""} placeholder=${o}
      @input=${(a) => this.setExpose(n, { ...this.expose[n], [s]: a.target.value })} />`;
    };
    return g`<h3>${l("Expose as HA sensor")}</h3>
      ${t.map(([n, s]) => {
      const o = n in this.expose;
      return g`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(r) => this.setExpose(n, r.target.checked ? {} : null)} />${Lt(this.entry, n)}</label>
          <div>
            ${o ? g`${e(n, "name", l("Name (empty = plan, block, output)"))}
                  ${s === "BOOL" ? j : e(n, "unit", l("Unit, e.g. °C"))}
                  <div class="help">${s === "BOOL" ? "binary_sensor" : "sensor"}, ${l("entity ID follows the name")}</div>` : g`<div class="help">${s}</div>`}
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
    return this.entry.retain ? g`<h3>${l("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(t) => this.retain = t.target.checked} />${l("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? l("Continues where it stopped (time while HA is off does not count)") : l("Starts from scratch after a restart")}</div>` : j;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs).filter(([, e]) => Ps(e));
    return t.length ? g`<h3>${l("Manual mode")}</h3>
      ${t.map(([e, n]) => {
      const s = this.hand[e], o = n === "BOOL" ? g`<label class="check"><input type="checkbox" .checked=${!!(s != null && s.value)}
                @change=${(r) => this.setHand(e, { value: r.target.checked })} />${l("Manual value 1")}</label>` : g`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(s == null ? void 0 : s.value) === null || (s == null ? void 0 : s.value) === void 0 ? "" : String(s.value)} placeholder=${l("Manual value")}
                @input=${(r) => {
        const a = parseFloat(r.target.value);
        this.setHand(e, { value: Number.isFinite(a) ? a : 0 });
      }} />`;
      return g`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(s != null && s.on)}
            @change=${(r) => this.setHand(e, { on: r.target.checked })} />${Lt(this.entry, e)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(s != null && s.ha)}
              @change=${(r) => this.setHand(e, { ha: r.target.checked })} />${l("Controllable in HA")}</label>
            <div class="help">${s != null && s.on ? l("Output is at the manual value") : l("Automatic")}${s != null && s.ha ? ` · ${l("switch “… Manual” + {kind} “… Manual value”", { kind: n === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : j;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const n = this.liveInputs[e];
      if (this.wired.has(e) && typeof n == "number") return n;
      const s = this.fields.find((a) => a.key === e), o = s ? er(s, this.raw[e]) : null, r = o != null && o.ok && typeof o.value == "number" ? o.value : Number((s == null ? void 0 : s.default) ?? 0);
      return Number.isFinite(r) ? r : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return g`<h3>${l("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">${l("Hover over the chart: IN → OUT.")} ${typeof t == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /**
   * COLOR/RGBWW: picker and hex code (R/G/B) and a slider plus number field per channel; all write the raw
   * channel constants. The big swatch shows the mixed colour (RGBWW: the approximated light).
   */
  renderMixer(t, e) {
    const n = this.wiredNow(), s = this.entry.input_defaults, o = id(this.raw, n, this.liveInputs, s, e), r = Ds(o, e), a = Wi(o, e), c = ns(o.slice(0, 3).map((f) => f ?? 0)), h = e.channels.every((f) => n.has(f)), u = Hi.every((f) => n.has(f)), d = this.hexDraft ?? qa(o) ?? "", p = this.hexDraft !== null && !Ui(this.hexDraft), m = (f, b = null) => {
      this.hexDraft = b, f && (this.raw = f);
    }, y = (f, b) => {
      const v = n.has(f), w = o[b], k = v ? void 0 : t.get(f);
      return g`<div class="mix-row">
        <label for="mix-${f}" title=${f}>${Lt(this.entry, f)}</label>
        <input id="mix-${f}" type="range" min="0" max=${ss(f, e)} step="1" class="ch-${f}" .value=${String(w ?? 0)} ?disabled=${v}
          aria-label=${Lt(this.entry, f)} @input=${(S) => m(Vi(this.raw, n, f, Number(S.target.value), e))} />
        <input type="text" inputmode="numeric" class="num ${k ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${Lt(this.entry, f)} ?disabled=${v}
          .value=${v ? w === null ? "" : String(w) : String(this.raw[f] ?? "")}
          placeholder=${v ? "–" : Ee(s[f])} title=${v ? l("wired") : l("Default {value}", { value: Ee(s[f]) })}
          @input=${(S) => m(od(this.raw, n, f, S.target.value, e))} />
        <span class="help">${v ? w === null ? l("wired") : `${l("wired")} · ${l("live")}` : j}</span>
        ${k ? g`<div class="err">${k}</div>` : j}
      </div>`;
    };
    return g`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${r ? "" : "unknown"}" style=${r ? `background:${r};color:${Ka(r)}` : ""}
            title=${e.type === es ? l("Approximation of the light (RGB, white channels and brightness)") : ""}>${a ?? "?"}</div>
          <input type="color" .value=${c} ?disabled=${u} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(f) => m(ir(this.raw, n, f.target.value))} />
          <input type="text" class="hex ${p ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${d} ?disabled=${u}
            @input=${(f) => {
      const b = f.target.value;
      m(ir(this.raw, n, b), b);
    }}
            @change=${() => {
      p || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${e.channels.map(y)}</div>
        <div class="help">${h ? l("All channels are wired: the color comes from the inputs.") : e.channels.some((f) => n.has(f)) ? l("Only the unwired channels are set here; wired channels follow their wire.") : e.type === es ? l("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? Gu(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), n = new Map(e.map(({ f: h, r: u }) => [h.key, u.ok ? void 0 : u.error])), s = this.fields.filter((h) => !h.input && jh(h, this.raw)), o = this.fields.filter((h) => h.input), r = this.idProblem(), a = this.wiredNow(), c = !!r || this.codeProblems() || e.some(({ f: h, r: u }) => !u.ok && !(h.input && a.has(h.key)));
    return g`
      <div class="card ${t.code ? "wide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(h) => h.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${t.desc ? g`<p class="desc">${t.desc}</p>` : j}
          ${r ? g`<p class="err">${r}</p>` : j}
          ${this.blockId.trim() !== this.block.id && !r && Object.keys(this.block.expose ?? {}).length ? g`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : j}
          ${this.warning() ? g`<p class="warn">${this.warning()}</p>` : j}
          ${t.code ? this.renderCode() : j}
          ${s.length ? g`<h3>${l("Parameters")}</h3>${s.map((h) => this.renderField(h, n.get(h.key)))}` : j}
          ${Te(t.type) ? this.renderMixer(n, Te(t.type)) : j}
          ${o.length && !Te(t.type) ? g`<h3>${l("Constants at inputs")}</h3>${o.map((h) => this.renderField(h, n.get(h.key)))}` : j}
          ${t.type === "SCALE" ? this.renderScale() : j}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${t.type === "NOTE" ? l("Text") : t.type === "FRAME" ? l("Title") : l("Comment")}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2}
            placeholder=${t.type === "NOTE" ? l("Text of the note") : t.type === "FRAME" ? l("e.g. Outdoor temperature") : l("Shown below the block")} .value=${this.comment}
            @input=${(h) => this.comment = h.target.value}></textarea>
        </div>
        <footer>
          ${this.typeActions && t.type === "FRAME" ? g`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : j}
          ${this.typeActions && Dt(t.type) ? g`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : j}
          <button @click=${() => this.close()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${c} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
        ${this.confirmLimits ? this.renderLimitConfirm() : j}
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
    return Xo(t, e).size || ni(this.ports, t.reserved).size || this.ports.in.length > e.ports || this.ports.out.length > e.ports ? !0 : wi(this.code) > e.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(t) {
    this.ports = t, this.code = Ba(this.code, In(t));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(t, e) {
    const n = ah(this.ports, t, e);
    n !== this.ports && (this.ports = n, this.code = xh(this.code, In(n), t, n[t][n[t].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(t, e) {
    var o;
    const n = this.nameBefore;
    this.nameBefore = null;
    const s = (o = this.ports[t][e]) == null ? void 0 : o.name;
    !n || !s || n === s || ni(this.ports, this.entry.code.reserved).has(`${t}:${e}`) || (this.code = vh(this.code, n, s));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(t, e, n) {
    const s = this.ports[t][e];
    if (t === "in" && s.name in this.raw && (n.name !== void 0 && n.name !== s.name || n.type && n.type !== s.type)) {
      const o = { ...this.raw };
      (!n.type || n.type === s.type) && (o[n.name] = o[s.name]), delete o[s.name], this.raw = o;
    }
    this.setPorts(ch(this.ports, t, e, n));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(t) {
    return this.raw[t.key] ?? (t.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const t = { code: this.code, ports: In(this.ports), limits: vs(this.entry.code, this.limitValues()) };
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
    const o = this.entry.code, r = this.ports[t], a = (d) => this.changePort(t, n, d), c = t === "in" && e.invalid === "default", h = (d) => {
      const p = uh(e.type, d);
      a({ default: p.ok ? p.value : d });
    };
    return g`<div class="prow port-row">
      <input type="text" class="pname ${s === "name" || s === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${e.name} @input=${(d) => a({ name: d.target.value.trim() })}
        @focus=${() => this.nameBefore = e.name} @change=${() => this.finishRename(t, n)} />
      <select aria-label=${l("Type")} .value=${e.type} @change=${(d) => a({ type: d.target.value })}>
        ${o.types.map((d) => g`<option value=${d} ?selected=${d === e.type}>${d}</option>`)}
      </select>
      ${t === "in" ? g`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${e.invalid ?? "skip"}
            @change=${(d) => a({ invalid: d.target.value })}>
            ${o.invalid.map((d) => {
      var p;
      return g`<option value=${d} ?selected=${d === (e.invalid ?? "skip")}>${((p = ci[d]) == null ? void 0 : p.call(ci)) ?? d}</option>`;
    })}
          </select>` : j}
      ${c ? g`<input type="text" class="pdef ${s === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${ph(e.type, e.default)}
            @change=${(d) => h(d.target.value)} />` : j}
      <button type="button" title=${l("Move up")} ?disabled=${n === 0} @click=${() => this.setPorts(Go(this.ports, t, n, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${n === r.length - 1} @click=${() => this.setPorts(Go(this.ports, t, n, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts(lh(this.ports, t, n))}>✕</button>
      ${s ? g`<div class="err">${((u = hi[s]) == null ? void 0 : u.call(hi)) ?? s}</div>` : j}
    </div>`;
  }
  renderPorts(t) {
    const e = this.entry.code, n = this.limitValues().ports || e.limits.ports, s = ni(this.ports, e.reserved), o = this.ports[t];
    return g`<h3>${l(t === "in" ? "Inputs" : "Outputs")}</h3>
      ${o.map((r, a) => this.renderPortRow(t, r, a, s.get(`${t}:${a}`)))}
      ${o.length > n ? g`<div class="err">${l("At most {n}", { n })}</div>` : j}
      <button type="button" class="port-add" ?disabled=${o.length >= n} @click=${() => this.addPortTo(t, n)}>
        + ${l(t === "in" ? "Input" : "Output")}</button>
      ${o.length === n ? g`<div class="help">${l("At most {n}: raise the limit under Limits for more.", { n })}</div>` : j}`;
  }
  renderLimits() {
    const t = this.entry.code, e = this.limitValues(), n = Xo(t, e), s = Object.keys(vs(t, e)).length;
    return g`<details class="limits" ?open=${s > 0 || n.size > 0}>
      <summary>${l("Limits")}${s ? ` (${l("{n} changed", { n: s })})` : ""}</summary>
      ${Object.keys(t.limits).map((o) => {
      var a;
      const r = n.get(o);
      return g`<div class="row">
          <label>${((a = hn[o]) == null ? void 0 : a.call(hn)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${r ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${r ? g`<div class="err">${this.limitProblemText(o, r)}</div>` : j}
            <div class="help">${l("Default {value}", { value: t.limits[o] })} · ${Li(t, o) ? l("no maximum") : l("max. {n}", { n: t.max[o] ?? "" })}</div>
          </div>
        </div>`;
    })}
      <button type="button" @click=${() => this.limits = Object.fromEntries(Object.entries(t.limits).map(([o, r]) => [o, String(r)]))}>${l("Reset to defaults")}</button>
    </details>`;
  }
  limitProblemText(t, e) {
    const n = this.entry.code;
    return e === "below" ? l("Must not be below the time per run") : e === "min" ? l("A whole number of at least {min}", { min: n.min[t] }) : l("{min} to {max}", { min: n.min[t], max: n.max[t] ?? "" });
  }
  renderCode() {
    const t = this.entry.code, e = this.codePolicy, n = this.limitValues(), s = wi(this.code), o = yh(this.checkErrors ?? []), r = () => this.renderRoot.querySelector("yaac-code-editor");
    return g`
      ${e && !e.code ? g`<p class="warn">${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : j}
      ${e != null && e.imports ? g`<p class="warn">${l("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : j}
      <h3>${l("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((a) => a.line > 0)}
        @change=${(a) => {
      this.code = a.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${s > (n.chars || t.limits.chars) ? "err" : "help"}>${l("{n} of {max} characters", { n: s, max: n.chars || t.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? g`<span class="ok">${l("No problems found")}</span>` : j}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? l("Checking…") : l("Check")}</button>
      </div>
      ${o.length ? g`<ul class="code-errors">${o.map(
      (a) => g`<li class="err">${a.line ? g`<a href="#" @click=${(c) => {
        var h;
        c.preventDefault(), (h = r()) == null || h.goto(a.line);
      }}>${l("line {n}", { n: a.line })}</a>: ${Rt(a.text)}` : Rt(a.text)}</li>`
    )}</ul>` : j}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const t = this.entry.code, e = bi(t, this.limitValues()), n = Object.entries(e).map(([s, o]) => {
      var r;
      return `${((r = hn[s]) == null ? void 0 : r.call(hn)) ?? s}: ${o} (${l("default")} ${t.limits[s]})`;
    });
    return g`<div class="confirm" role="alertdialog" aria-label=${l("Change the limits?")}>
      <div class="confirm-card">
        <h3>${l("Change the limits?")}</h3>
        <ul>${n.map((s) => g`<li>${s}</li>`)}</ul>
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
ao.styles = sn;
let ht = ao;
mt([
  I({ attribute: !1 })
], ht.prototype, "block");
mt([
  I({ attribute: !1 })
], ht.prototype, "entry");
mt([
  I({ attribute: !1 })
], ht.prototype, "wired");
mt([
  I({ attribute: !1 })
], ht.prototype, "refNames");
mt([
  I({ attribute: !1 })
], ht.prototype, "states");
mt([
  I({ attribute: !1 })
], ht.prototype, "baseUrl");
mt([
  I({ attribute: !1 })
], ht.prototype, "idError");
mt([
  I({ attribute: !1 })
], ht.prototype, "liveInputs");
mt([
  I({ type: Boolean })
], ht.prototype, "typeActions");
mt([
  I({ attribute: !1 })
], ht.prototype, "codePolicy");
mt([
  I({ attribute: !1 })
], ht.prototype, "codeCheck");
mt([
  C()
], ht.prototype, "code");
mt([
  C()
], ht.prototype, "ports");
mt([
  C()
], ht.prototype, "limits");
mt([
  C()
], ht.prototype, "checkErrors");
mt([
  C()
], ht.prototype, "checking");
mt([
  C()
], ht.prototype, "confirmLimits");
mt([
  C()
], ht.prototype, "raw");
mt([
  C()
], ht.prototype, "comment");
mt([
  C()
], ht.prototype, "blockId");
mt([
  C()
], ht.prototype, "expose");
mt([
  C()
], ht.prototype, "hand");
mt([
  C()
], ht.prototype, "retain");
mt([
  C()
], ht.prototype, "hexDraft");
mt([
  C()
], ht.prototype, "copied");
Nt("yaac-block-dialog", ht);
var hp = Object.defineProperty, xe = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && hp(t, e, s), s;
};
const lo = class lo extends ce {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.sheetsOn = {}, this.groups = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : t.key === "Enter" && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.sheetsOn = Object.fromEntries(Qt(this.plan).map((t) => [t.id, ue(t)])), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: nn(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(sr(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled, sheetsOn: { ...this.sheetsOn } };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = sr(this.values), e = (n) => (s) => n(s.target.value);
    return g`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((n) => this.name = n)} />
            ${t.name ? g`<div class="err">${t.name}</div>` : j}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(pe)} .value=${this.group} .options=${this.groups}
              @change=${(n) => this.group = n.detail.value}></yaac-combo></div></div>
          <div class="row"><label>${l("Mode")}</label><div>
            <select .value=${this.mode} @change=${e((n) => this.mode = n)}>
              <option value="event" ?selected=${this.mode === "event"}>${l("Event")}</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>${l("Cycle")}</option>
            </select>
            <div class="help">${this.mode === "event" ? l("Evaluates only when an input changes or a timer block wakes up.") : l("Evaluates the whole plan at a fixed interval.")}</div></div></div>
          ${this.mode === "cycle" ? g`<div class="row"><label>${l("Cycle time")} <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((n) => this.cycle = n)} />
                ${t.cycle_ms ? g`<div class="err">${t.cycle_ms}</div>` : j}</div></div>` : j}
          <div class="row"><label>${l("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(n) => this.enabled = n.target.checked} />${l("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? l("Takes effect on the next save.") : l("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
          <div class="row"><label>${l("Sheets")}</label><div>
            ${Qt(this.plan).map(
      (n) => g`<label class="check"><input type="checkbox" .checked=${this.sheetsOn[n.id] !== !1}
                @change=${(s) => this.sheetsOn = { ...this.sheetsOn, [n.id]: s.target.checked }} />${n.name}</label>`
    )}
            <div class="help">${l("A switched-off sheet is stopped like a stopped plan: its blocks do not run and send nothing.")}</div></div></div>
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
lo.styles = sn;
let Gt = lo;
xe([
  I({ attribute: !1 })
], Gt.prototype, "plan");
xe([
  I({ type: Boolean })
], Gt.prototype, "saved");
xe([
  C()
], Gt.prototype, "name");
xe([
  C()
], Gt.prototype, "mode");
xe([
  C()
], Gt.prototype, "cycle");
xe([
  C()
], Gt.prototype, "enabled");
xe([
  C()
], Gt.prototype, "group");
xe([
  C()
], Gt.prototype, "sheetsOn");
xe([
  I({ attribute: !1 })
], Gt.prototype, "groups");
Nt("yaac-plan-dialog", Gt);
var dp = Object.defineProperty, is = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && dp(t, e, s), s;
};
const co = class co extends ce {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(Hn)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((n) => this.picked.has(Hn(n))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const n = new Set(this.picked);
    e ? n.add(Hn(t)) : n.delete(Hn(t)), this.picked = n;
  }
  where(t) {
    const e = t.sheet_name || t.sheet;
    return t.plan_id === this.planId ? `${e} · ${t.block_id}` : `${t.plan_name} / ${e} · ${t.block_id}`;
  }
  render() {
    return g`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Rename reference")} @pointerdown=${(t) => t.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Rename reference")}</h2>
          <div class="sub">${this.from} → ${this.to}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="help">${l("These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):")}</div>
          ${this.links.map(
      (t) => g`<label class="check"><input type="checkbox" .checked=${this.picked.has(Hn(t))}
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
co.styles = sn;
let Re = co;
is([
  I()
], Re.prototype, "from");
is([
  I()
], Re.prototype, "to");
is([
  I()
], Re.prototype, "planId");
is([
  I({ attribute: !1 })
], Re.prototype, "links");
is([
  C()
], Re.prototype, "picked");
const Hn = (i) => `${i.plan_id}/${i.block_id}`;
Nt("yaac-ref-rename-dialog", Re);
var up = Object.defineProperty, Us = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && up(t, e, s), s;
};
const hs = 140, ds = 30, ho = class ho extends ce {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = Qd(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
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
    const t = hr(this.inputs, this.rows);
    Object.keys(t.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: t.signals }));
  }
  renderInput(t) {
    const e = this.rows[t.id] ?? { kind: "", raw: {} }, n = e.kind ? ol(e.kind, t.type, e.raw) : null, s = (n == null ? void 0 : n.errors) ?? {}, o = n && !Object.keys(s).length ? Fd(n.spec, t.type, oi(n.spec)) : null;
    return g`<div class="sig">
      <div class="head">
        <div class="name">${t.id} <span class="src">${t.source ? `(${t.source})` : ""} · ${t.type}</span></div>
        ${o ? g`<svg width=${hs} height=${ds} viewBox="0 0 ${hs} ${ds}" role="img"
              aria-label=${l("Preview over {span}", { span: Xe(oi(n.spec)) })}>
              <title>${l("Preview over {span}", { span: Xe(oi(n.spec)) })}</title>
              ${H`<rect width=${hs} height=${ds} rx="4"></rect><path d=${qd(o, hs, ds)}></path>`}</svg>` : j}
        <select aria-label=${l("Signal of {id}", { id: t.id })}
          @change=${(r) => this.setRow(t.id, tu(e, r.target.value, t.type))}>
          <option value="" ?selected=${!e.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${js(t.type).map((r) => g`<option value=${r} ?selected=${e.kind === r}>${il(r)}</option>`)}
        </select>
      </div>
      ${e.kind ? g`<div class="fields">
            ${Object.entries(e.raw).map(([r, a]) => {
      const c = jd(r), h = c === "s" && typeof a == "string" ? Number(a.replace(",", ".")) : NaN;
      return g`<label class="field">
                <span>${Hd(r)}${c ? g` <span class="hint">[${c}]</span>` : j}</span>
                ${typeof a == "boolean" ? g`<span class="check"><input type="checkbox" .checked=${a}
                      @change=${(u) => this.setField(t.id, r, u.target.checked)} />${l(a ? "on" : "off")}</span>` : g`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${s[r] ? "bad" : ""} .value=${a}
                      @input=${(u) => this.setField(t.id, r, u.target.value)} />`}
                ${s[r] ? g`<span class="err">${s[r]}</span>` : g`<span class="hint">${Number.isFinite(h) && h >= 60 ? Xe(h) : ""}</span>`}
              </label>`;
    })}
          </div>` : j}
    </div>`;
  }
  render() {
    const t = Object.keys(hr(this.inputs, this.rows).errors).length > 0;
    return g`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Test signals")} @pointerdown=${(e) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Test signals")}</h2>
          <div class="sub">${l("Inputs follow a synthetic signal instead of their history")}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <p class="desc">${this.mode === "sim" ? l("In the simulation an input with a signal follows it over the simulated time, counted from the start of the simulation. Saved with the plan; the running plan ignores it.") : l("In the backtest an input with a signal uses it instead of its history, counted from the start of the range. Saved with the plan; the running plan ignores it.")}</p>
          ${this.inputs.length ? this.inputs.map((e) => this.renderInput(e)) : g`<p class="desc">${l("The plan has no number or on/off inputs.")}</p>`}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${t} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
      </div>`;
  }
};
ho.styles = [
  sn,
  Vt`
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
let en = ho;
Us([
  I({ attribute: !1 })
], en.prototype, "inputs");
Us([
  I({ attribute: !1 })
], en.prototype, "signals");
Us([
  I()
], en.prototype, "mode");
Us([
  C()
], en.prototype, "rows");
Nt("yaac-signal-dialog", en);
const fr = 50;
function mn(i) {
  var e;
  const t = (e = i.sim) == null ? void 0 : e.scenarios;
  return Array.isArray(t) ? t.filter((n) => n && typeof n.name == "string") : [];
}
function pp(i, t, e) {
  const n = { name: t, overrides: structuredClone(e) }, s = i.findIndex((o) => o.name === t);
  return s < 0 ? [...i, n] : i.map((o, r) => r === s ? n : o);
}
function fp(i, t) {
  return i.filter((e) => e.name !== t);
}
function mp(i) {
  const t = new Set(i.map((n) => n.name));
  let e = i.length + 1;
  for (; t.has(l("Scenario {n}", { n: e })); ) e++;
  return l("Scenario {n}", { n: e });
}
function mr(i, t) {
  return t.trim() ? !i.some((e) => e.name === t) && i.length >= fr ? l("At most {n} scenarios per plan", { n: fr }) : "" : l("Enter a name");
}
function cl(i) {
  const t = i.overrides.length;
  if (!t) return l("No changes");
  const e = Math.max(...i.overrides.map((n) => Number(n.dt) || 0));
  return l("{n} changes within +{time}", { n: t, time: Xe(e) });
}
function yp(i) {
  return i.overrides.map((t) => `+${Xe(t.dt)}  ${yr[t.kind] ? l(yr[t.kind]) : t.kind} ${t.key}${t.kind === "release" ? "" : ` = ${JSON.stringify(t.value)}`}`);
}
const yr = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal"
};
function di(i, t) {
  return t && mn(i).some((e) => e.name === t) ? t : "";
}
class gp {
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
var vp = Object.defineProperty, Zi = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && vp(t, e, s), s;
};
const uo = class uo extends ce {
  constructor() {
    super(...arguments), this.scenarios = [], this.canSave = !1, this.name = "", this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = mp(this.scenarios), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  save() {
    const t = this.name.trim();
    !this.canSave || mr(this.scenarios, t) || this.dispatchEvent(new CustomEvent("save", { detail: { name: t } }));
  }
  render() {
    const t = this.name.trim(), e = mr(this.scenarios, t), n = this.scenarios.some((s) => s.name === t);
    return g`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Scenarios")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Scenarios")}</h2>
          <div class="sub">${l("Hand changes a simulation or backtest applies at their time after the start")}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <h3>${l("Save the simulation as a scenario")}</h3>
          ${this.canSave ? g`<div class="save">
                  <input type="text" .value=${this.name} aria-label=${l("Name")} class=${e ? "bad" : ""}
                    @input=${(s) => this.name = s.target.value}
                    @keydown=${(s) => {
      s.key === "Enter" && (s.preventDefault(), this.save());
    }} />
                  <button class="primary" ?disabled=${!!e} @click=${() => this.save()}>${l(n ? "Replace" : "Save")}</button>
                </div>
                ${e ? g`<div class="err">${e}</div>` : ""}
                <div class="help">${l("Takes the hand changes of the running simulation (inputs, forces, parameters, signals) with their time since the start. Save the plan to keep the scenario.")}</div>` : g`<div class="help">${l("Start a simulation and change inputs, forces or parameters by hand to record a scenario.")}</div>`}
          <h3>${l("Scenarios of the plan")}</h3>
          ${this.scenarios.length ? this.scenarios.map(
      (s) => g`<div class="item" title=${yp(s).join(`
`)}>
                  <div class="what"><b>${s.name}</b><span>${cl(s)}</span></div>
                  <button title=${l("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: s.name } }))}>${l("Delete")}</button>
                </div>`
    ) : g`<div class="help">${l("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
uo.styles = [
  sn,
  Vt`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `
];
let Mn = uo;
Zi([
  I({ attribute: !1 })
], Mn.prototype, "scenarios");
Zi([
  I({ type: Boolean })
], Mn.prototype, "canSave");
Zi([
  C()
], Mn.prototype, "name");
Nt("yaac-scenario-dialog", Mn);
function oe(i) {
  return Array.isArray(i) ? `[${i.map(oe).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((t) => i[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${oe(i[t])}`).join(",")}}` : JSON.stringify(i);
}
const gr = /* @__PURE__ */ new Set(["x", "y", "sheet"]), bp = ["name", "group", "mode", "cycle_ms", "sheets"];
function vr(i, t) {
  return Object.fromEntries(Object.entries(i).filter(([e]) => !t.has(e)));
}
const br = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}${i.delay ? "~" : ""}`;
function wp(i, t) {
  const e = new Map(i.blocks.map((b) => [b.id, b])), n = new Map(t.blocks.map((b) => [b.id, b])), s = [...n.keys()].filter((b) => !e.has(b)), o = [...e.keys()].filter((b) => !n.has(b)), r = [], a = [];
  for (const [b, v] of e) {
    const w = n.get(b);
    w && (oe(vr(v, gr)) !== oe(vr(w, gr)) ? r.push(b) : oe(v) !== oe(w) && a.push(b));
  }
  const c = new Map(i.wires.map((b) => [br(b), b])), h = new Map(t.wires.map((b) => [br(b), b])), u = [...h.keys()].filter((b) => !c.has(b)).length, d = [...c.keys()].filter((b) => !h.has(b)).length, p = [...c].filter(([b, v]) => h.has(b) && oe(v) !== oe(h.get(b))).length, m = bp.filter((b) => oe(i[b] ?? (b === "group" ? "" : null)) !== oe(t[b] ?? (b === "group" ? "" : null))), y = s.length + o.length + r.length + u + d + m.length, f = a.length + p;
  return {
    blocksAdded: s,
    blocksRemoved: o,
    blocksChanged: r,
    blocksMoved: a,
    wiresAdded: u,
    wiresRemoved: d,
    wiresRerouted: p,
    settings: m,
    layoutOnly: !y && f > 0,
    same: !y && !f
  };
}
function xp(i) {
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
function kp(i) {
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
function $p(i) {
  return i < 1e3 ? `${i} B` : i < 1e6 ? `${(i / 1e3).toFixed(i < 1e4 ? 1 : 0)} kB` : `${(i / 1e6).toFixed(1)} MB`;
}
var Sp = Object.defineProperty, Nn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Sp(t, e, s), s;
};
function Ns(i) {
  return i ? new Date(i * 1e3).toLocaleString(zl(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const po = class po extends ce {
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
    const e = kp(t.kind);
    return g`${e || "—"}${t.restored_from !== void 0 ? g` <span class="tag">${l("from revision {rev}", { rev: t.restored_from })}</span>` : j}
      ${t.note ? g`<div class="note">${t.note}</div>` : j}`;
  }
  row(t) {
    return g`<tr class=${this.viewing === t.rev ? "on" : ""}>
      <td class="num">${t.rev}</td>
      <td>${Ns(t.ts)}</td>
      <td>${t.user ?? "—"}</td>
      <td class="what">${this.what(t)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: t.summary.blocks, w: t.summary.wires, s: t.summary.sheets })}>
        ${t.summary.blocks} / ${t.summary.wires}</td>
      <td class="num">${$p(t.size)}</td>
      <td class="act">
        <button @click=${() => this.emit("show", t.rev)}>${l("Show")}</button>
        <button @click=${() => this.emit("restore", t.rev)}>${l("Restore")}</button>
      </td>
    </tr>`;
  }
  render() {
    const t = this.data, e = t == null ? void 0 : t.current;
    return g`
      <div class="card wide" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Versions")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Versions")}</h2><div class="sub">${this.planName || this.planId}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${this.error ? g`<div class="err">${this.error}</div>` : t ? g`<table>
                  <thead><tr><th>${l("Rev.")}</th><th>${l("Time")}</th><th>${l("User")}</th><th>${l("Type of change")}</th>
                    <th title=${l("Blocks / wires")}>${l("Blocks / wires")}</th><th>${l("Size")}</th><th></th></tr></thead>
                  <tbody>
                    ${e ? g`<tr class="cur"><td class="num">${e.rev}</td><td>${Ns(e.ts)}</td><td>${e.user ?? "—"}</td>
                          <td class="what">${this.what(e)}</td><td></td><td></td><td class="act"><span class="tag">${l("current")}</span></td></tr>` : j}
                    ${t.revisions.map((n) => this.row(n))}
                  </tbody>
                </table>
                ${t.revisions.length ? j : g`<p class="desc">${l("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${l("Restoring saves the old version as a new revision, so it can be undone.")}</p>` : g`<p class="desc">${l("Loading…")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
po.styles = [
  sn,
  Vt`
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
let ve = po;
Nn([
  I({ attribute: !1 })
], ve.prototype, "api");
Nn([
  I()
], ve.prototype, "planId");
Nn([
  I()
], ve.prototype, "planName");
Nn([
  I({ type: Number })
], ve.prototype, "viewing");
Nn([
  C()
], ve.prototype, "data");
Nn([
  C()
], ve.prototype, "error");
Nt("yaac-history-dialog", ve);
function Ws(i, t) {
  const e = i.filter((s) => s.type === ut).map((s) => ({ id: s.id, r: le(s, X(t, s)) })).sort((s, o) => s.r.w * s.r.h - o.r.w * o.r.h), n = /* @__PURE__ */ new Map();
  for (const s of i) {
    const o = le(s, X(t, s)), r = e.find((a) => a.id !== s.id && zi(a.r, o));
    r && n.set(s.id, r.id);
  }
  return n;
}
function kn(i, t, e) {
  const n = [...e].map((o) => i.find((r) => r.id === o && r.type === ut)).filter((o) => !!o).map((o) => ({ id: o.id, r: le(o, X(t, o)) })), s = /* @__PURE__ */ new Set();
  for (const o of i) {
    const r = le(o, X(t, o));
    n.some((a) => a.id !== o.id && zi(a.r, r)) && s.add(o.id);
  }
  return s;
}
const Wn = (i) => i.type === ut && i.params.collapsed === !0;
function hl(i, t, e, n) {
  return {
    type: `${ut}:${i.id}`,
    category: "area",
    symbol: "",
    color: Mp,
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
const Mp = "#78909c", wr = (i) => (i.comment ?? "").split(/\r?\n/)[0].trim();
function xr(i, t, e, n) {
  return t.filter((s) => n.test(s.type) && e.get(s.id) === i.id).sort((s, o) => s.y - o.y || s.x - o.x);
}
const yn = (i, t, e) => `${i}|${t}|${e}`;
function Ep(i, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, n = i.filter(Wn);
  if (!n.length) return e;
  e.hidden = kn(i, t, n.map((o) => o.id));
  const s = Ws(i, t);
  for (const o of n) {
    if (e.hidden.has(o.id)) continue;
    const r = xr(o, i, s, Be), a = xr(o, i, s, ze), c = (w) => String(w.params.name ?? "") || w.id, h = (w) => Math.max(0, ...w.map((k) => c(k).length)), u = Zn(o.params), d = Math.max(u.w, gi + 40, dt((h(r) + h(a)) * 7 + 40, M), dt(wr(o).length * 7 + 50, M)), p = Wt + Math.max(r.length, a.length, 1) * Tt, m = (w) => Wt + w * Tt + Tt / 2, y = [
      ...r.map((w, k) => ({ name: w.id, dir: "in", x: 0, y: m(k) })),
      ...a.map((w, k) => ({ name: w.id, dir: "out", x: d, y: m(k) }))
    ], f = Object.fromEntries([...r, ...a].map((w) => [w.id, c(w)])), b = (w) => {
      var k;
      return ((k = X(t, w)) == null ? void 0 : k.inputs.IN) ?? "REAL";
    }, v = hl(
      o,
      r.map((w) => ({ name: w.id, type: b(w) })),
      a.map((w) => ({ name: w.id, type: b(w) })),
      { w: d, h: p, ports: y, labels: f, collapsed: !0, area: u }
    );
    v.symbol = wr(o), e.stand.set(o.id, { block: { id: o.id, type: v.type, x: o.x, y: o.y, params: {} }, entry: v });
    for (const w of r)
      e.shown.set(yn(w.id, "IN", "in"), { id: o.id, port: w.id }), e.real.set(yn(o.id, w.id, "in"), { id: w.id, port: "IN" });
    for (const w of a)
      e.shown.set(yn(w.id, "OUT", "out"), { id: o.id, port: w.id }), e.real.set(yn(o.id, w.id, "out"), { id: w.id, port: "OUT" });
  }
  return e;
}
function Ap(i, t, e, n) {
  const s = (c, h) => e.filter((u) => c.test(u.type)).flatMap((u) => {
    const d = xt(u, X(n, u)).find((p) => p.dir === h);
    return d ? [{ name: u.id, dir: h, x: h === "in" ? 0 : t.width, y: d.y - i.y, type: X(n, u).inputs.IN }] : [];
  }).sort((u, d) => u.y - d.y), o = s(Be, "in"), r = s(ze, "out"), a = hl(i, o, r, {
    w: t.width,
    h: t.height,
    ports: [...o, ...r].map(({ name: c, dir: h, x: u, y: d }) => ({ name: c, dir: h, x: u, y: d }))
  });
  return { block: { id: i.id, type: a.type, x: i.x, y: i.y, params: {} }, entry: a };
}
const Op = /^(IN_|OUT_|REF_|NET_)|^FORECAST$/, dl = /^[A-Za-z0-9_]+$/, kr = 2 * M, ul = (i) => Be.test(i.type) || ze.test(i.type), Oi = (i, t) => i.y - t.y || i.x - t.x;
function $r(i, t) {
  const e = i.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", n = new Set(t);
  if (!n.has(e)) return e;
  let s = 2;
  for (; n.has(`${e}_${s}`); ) s++;
  return `${e}_${s}`;
}
function pl(i, t, e, n) {
  const s = [];
  for (const o of i)
    Op.test(o.type) ? s.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !n.has(o.id) && Object.keys(o.expose ?? {}).length ? s.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !n.has(o.id) && Object.keys(o.hand ?? {}).length && s.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && s.push(l("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const r = o.map((c) => String(c.params.name ?? "").trim());
    r.some((c) => !c) && s.push(l("Every area connection needs a name"));
    const a = [...new Set(r.filter((c, h) => c && r.indexOf(c) !== h))];
    a.length && s.push(l("Connection names used twice: {names}", { names: a.join(", ") }));
  }
  return s;
}
function Sr(i, t, e) {
  const n = structuredClone(i);
  return delete n.sheet, delete n.expose, delete n.hand, n.x += t, n.y += e, n;
}
function _p(i, t, e) {
  const n = structuredClone(i);
  return n.x != null && (n.x += t), n.xa != null && (n.xa += t), n.xb != null && (n.xb += t), n.y != null && (n.y += e), n;
}
function Mr(i, t, e) {
  var w;
  const n = i.block(t);
  if ((n == null ? void 0 : n.type) !== ut) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const s = i.plan.blocks, o = kn(s, i.catalog, [t]), r = Ws(s, i.catalog), a = s.filter((k) => r.get(k.id) === t && ul(k)), c = a.filter((k) => Be.test(k.type)).sort(Oi), h = a.filter((k) => ze.test(k.type)).sort(Oi), u = new Set(a.map((k) => k.id)), d = s.filter((k) => o.has(k.id)), p = pl(d, c, h, u), m = new Set(c.map((k) => k.id)), y = new Set(h.map((k) => k.id));
  for (const k of i.plan.wires) {
    const S = o.has(k.from[0]), x = o.has(k.to[0]);
    S !== x && (x && !(m.has(k.to[0]) && k.to[1] === "IN") && p.push(l("Wire {from} → {to} enters the area outside its connections", { from: k.from.join("."), to: k.to.join(".") })), S && !(y.has(k.from[0]) && k.from[1] === "OUT") && p.push(l("Wire {from} → {to} leaves the area outside its connections", { from: k.from.join("."), to: k.to.join(".") })));
  }
  e.name.trim() || p.push(l("Name missing")), dl.test(e.id) || p.push(l("Id: only letters, digits and _"));
  const f = kr - Math.round(n.x / M) * M, b = kr - Math.round(n.y / M) * M;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((w = e.desc) == null ? void 0 : w.trim()) ?? "",
    rev: 0,
    inputs: c.map((k) => k.id),
    outputs: h.map((k) => k.id),
    blocks: [Sr(n, f, b), ...d.map((k) => Sr(k, f, b))],
    wires: i.plan.wires.filter((k) => o.has(k.from[0]) && o.has(k.to[0])).map((k) => _p(k, f, b))
  }, problems: p };
}
function Cp(i, t, e) {
  var m, y, f, b;
  const n = i.block(t), s = kn(i.plan.blocks, i.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...s]), r = i.newId(Ze(e.id)), a = { id: r, type: Ze(e.id), x: n.x, y: n.y, params: {} }, c = [];
  for (const v of e.inputs) (y = (m = i.block(v)) == null ? void 0 : m.neg) != null && y.includes("IN") && c.push(v);
  c.length && (a.neg = c);
  for (const v of e.outputs) {
    const w = i.block(v);
    (f = w == null ? void 0 : w.expose) != null && f.OUT && ((a.expose ?? (a.expose = {}))[v] = structuredClone(w.expose.OUT)), (b = w == null ? void 0 : w.hand) != null && b.OUT && ((a.hand ?? (a.hand = {}))[v] = structuredClone(w.hand.OUT));
  }
  n.sheet && (a.sheet = n.sheet);
  const h = new Set(e.inputs), u = new Set(e.outputs), d = [];
  for (const v of i.plan.wires) {
    const w = o.has(v.from[0]), k = o.has(v.to[0]);
    w !== k && (k && h.has(v.to[0]) && d.push({ from: v.from, to: [r, v.to[0]], ...v.delay ? { delay: !0 } : {} }), w && u.has(v.from[0]) && d.push({ from: [r, v.from[0]], to: v.to, ...v.delay ? { delay: !0 } : {} }));
  }
  const p = i.plan.blocks.filter((v) => o.has(v.id)).map((v) => v.id);
  return { cmd: new un([new Da(p), new Cs([a], d)], l("Replace area with block")), id: r };
}
const Tp = (i) => `${Le}${i}`;
function fl(i) {
  const t = ha(Tp(i.id), i.name);
  return t.rev = i.rev, t.blocks = structuredClone(i.blocks), t.wires = structuredClone(i.wires), t;
}
function Pp(i, t, e) {
  const n = fl(i), s = /* @__PURE__ */ new Set();
  for (const o of n.blocks)
    i.inputs.includes(o.id) && (e.has(o.id) ? s.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: n, fed: s };
}
function Np(i, t, e) {
  const n = i.blocks.map((y) => {
    const f = structuredClone(y);
    return delete f.sheet, f;
  }), s = Ws(n, t), o = n.filter((y) => y.type === ut && !s.has(y.id)), r = o.length === 1 ? o[0].id : void 0, a = n.filter((y) => ul(y) && (!s.has(y.id) || s.get(y.id) === r)), c = (y, f) => {
    const b = new Set(f.map((w) => w.id)), v = y.filter((w) => b.has(w));
    return [...v, ...f.filter((w) => !v.includes(w.id)).sort(Oi).map((w) => w.id)];
  }, h = a.filter((y) => Be.test(y.type)), u = a.filter((y) => ze.test(y.type)), d = new Set(a.map((y) => y.id)), p = pl(n, h, u, d);
  n.some((y) => y.type === Ze(e.id)) && p.push(l("A block type cannot contain itself"));
  for (const y of n)
    d.has(y.id) && (delete y.expose, delete y.hand);
  return { type: {
    id: e.id,
    name: i.name.trim() || e.name,
    desc: e.desc ?? "",
    rev: e.rev,
    inputs: c(e.inputs, h),
    outputs: c(e.outputs, u),
    blocks: n,
    wires: structuredClone(i.wires)
  }, problems: p };
}
function Bp(i, t) {
  return [
    ...Object.entries(i.plans).map(([n, s]) => `• ${l("Plan")} ${t(n)}: ${s[0] ?? ""}`),
    ...Object.entries(i.types).map(([n, s]) => `• ${l("Block type")} ${n}: ${s[0] ?? ""}`)
  ].join(`
`);
}
var zp = Object.defineProperty, ee = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && zp(t, e, s), s;
};
const fo = class fo extends ce {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || $r(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : dl.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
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
    return g`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${s} @pointerdown=${(o) => o.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${s}</h2>${n ? j : g`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = $r(this.name, this.taken));
    }} />
            <div class="help">${l("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${n ? g`<div class="row"><label>${l("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? g`<div class="err">${t}</div>` : g`<div class="help">${l("Cannot be changed later.")}</div>`}</div></div>` : j}
          <div class="row"><label>${l("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${n ? g`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${l("Replace the area with the new block")}</label>
                <div class="help">${l("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? g`<div class="row"><label>${l("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : j}
          ${e.length ? g`<div class="err">${e.map((o) => g`<div>• ${o}</div>`)}</div>` : j}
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
fo.styles = sn;
let It = fo;
ee([
  I()
], It.prototype, "mode");
ee([
  I()
], It.prototype, "typeId");
ee([
  I()
], It.prototype, "typeName");
ee([
  I()
], It.prototype, "desc");
ee([
  I({ attribute: !1 })
], It.prototype, "taken");
ee([
  I({ attribute: !1 })
], It.prototype, "problems");
ee([
  I({ attribute: !1 })
], It.prototype, "usedBy");
ee([
  C()
], It.prototype, "name");
ee([
  C()
], It.prototype, "newId");
ee([
  C()
], It.prototype, "text");
ee([
  C()
], It.prototype, "replace");
Nt("yaac-type-dialog", It);
function ml(i, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(i.plan.blocks.filter((n) => e.has(n.id))),
    wires: structuredClone(i.plan.wires.filter((n) => e.has(n.from[0]) && e.has(n.to[0])))
  };
}
function Rp(i) {
  try {
    const t = JSON.parse(i);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? { ...t, blocks: Di(t.blocks) } : null;
  } catch {
    return null;
  }
}
function Er(i, t, e, n) {
  const s = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), r = t.blocks.filter((h) => i.catalog.has(h.type)).map((h) => {
    const u = i.newId(h.type, s);
    return s.add(u), o.set(h.id, u), { ...structuredClone(h), id: u, x: h.x + e, y: h.y + n };
  }), a = t.wires.filter((h) => o.has(h.from[0]) && o.has(h.to[0])).map((h) => ({ ...h, from: [o.get(h.from[0]), h.from[1]], to: [o.get(h.to[0]), h.to[1]] }));
  _h(r);
  const c = new Cs(r, a);
  return c.label = l("Paste"), c;
}
function Lp(i, t, e, n) {
  const s = ml(i, t), o = Math.min(...s.blocks.map((a) => a.x)), r = Math.min(...s.blocks.map((a) => a.y));
  for (const a of s.blocks)
    a.x -= o, a.y -= r, delete a.sheet, delete a.hand;
  return { id: n, name: e.trim(), blocks: s.blocks, wires: s.wires };
}
function Dp(i, t) {
  const e = `snip_${i.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, n = new Set(t);
  let s = e;
  for (let o = 2; n.has(s); o++) s = `${e}_${o}`;
  return s;
}
const Ar = 1600, Ip = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0, centre: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0, centre: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0, centre: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0, centre: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], jp = 2, Hp = M, Up = 2 * M, Or = 4, _r = 5 * M, Wp = 2, Vp = [1, 3 / 4, 9 / 16], Fp = 1.25, qp = 3, Kp = 6, Gp = 2 * M, Xp = 26, Jp = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), Cr = /^(OUT_|REF_OUT_|AREA_OUT_)/;
function Tr(i, t, e, n, s = /* @__PURE__ */ new Set(), o = Hp) {
  var G, at, Et;
  const r = new Map(i.map(($) => [$.id, $])), a = ($) => {
    const O = r.get($);
    return Pt(X(e.catalog, O), O.params, O.comment);
  }, c = new Map(i.map(($) => [$.id, ba($, a($.id).w)])), h = ($) => c.get($).ext, u = ($) => Object.keys(te(X(e.catalog, r.get($)), r.get($).params)), d = new Map(
    i.map(($) => {
      const O = new Set(u($.id).filter((R) => !s.has(`${$.id}.${R}`)));
      return [$.id, Uh($, X(e.catalog, $), O)];
    })
  ), p = ($) => Math.max(h($), d.get($)), m = new Map(i.map(($) => [$.id, []])), y = new Map(i.map(($) => [$.id, []]));
  for (const $ of t)
    $.from[0] !== $.to[0] && ((G = m.get($.to[0])) == null || G.push($), (at = y.get($.from[0])) == null || at.push($));
  for (const [$, O] of m) {
    const R = u($);
    O.sort((U, D) => R.indexOf(U.to[1]) - R.indexOf(D.to[1]));
  }
  const f = ($) => !m.get($).length, b = new Map(i.map(($) => [$.id, []])), v = /* @__PURE__ */ new Map(), w = ($) => {
    v.set($, 1);
    for (const O of y.get($)) {
      const R = O.to[0];
      v.get(R) !== 1 && (b.get($).includes(R) || b.get($).push(R), v.has(R) || w(R));
    }
    v.set($, 2);
  }, k = [...i].sort(($, O) => $.y - O.y || $.x - O.x);
  k.forEach(($) => f($.id) && !v.has($.id) && w($.id)), k.forEach(($) => !v.has($.id) && w($.id));
  const S = new Map(i.map(($) => [$.id, /* @__PURE__ */ new Set()]));
  for (const [$, O] of b) for (const R of O) S.get(R).add($);
  const x = /* @__PURE__ */ new Map(), P = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Map();
  let z = 0;
  const lt = ($, O) => {
    x.set($, O);
    const R = m.get($).filter((Y) => S.get($).has(Y.from[0])), U = R.filter((Y) => !x.has(Y.from[0])), D = (Y) => !(n.skipControl && Jp.has(Y.to[1]));
    let L = U.find((Y) => D(Y) && !f(Y.from[0])) ?? U.find(D) ?? U.find((Y) => !f(Y.from[0]));
    L && new Set(U.slice(0, U.indexOf(L)).map((Y) => Y.from[0])).size >= jp && (L = U.find(D) ?? L), L && (P.set($, L), lt(L.from[0], O));
    for (const Y of R)
      x.has(Y.from[0]) || (B.set(Y.from[0], $), lt(Y.from[0], z++));
  }, Mt = k.filter(($) => Cr.test($.type) || !y.get($.id).length && !f($.id));
  for (const $ of Mt) x.has($.id) || lt($.id, z++);
  for (const $ of k) x.has($.id) || lt($.id, z++);
  const Xt = ($) => new Set(m.get($).filter((O) => f(O.from[0])).map((O) => O.from.join("."))).size, Bt = [], St = /* @__PURE__ */ new Set(), E = ($) => {
    St.add($), b.get($).forEach((O) => !St.has(O) && E(O)), Bt.push($);
  };
  k.forEach(($) => !St.has($.id) && E($.id)), Bt.reverse();
  const A = /* @__PURE__ */ new Map();
  if ((n.fold ?? 1) > 1) {
    for (const $ of [...B.keys()].filter(f).sort((O, R) => x.get(O) - x.get(R))) {
      const O = B.get($);
      A.set(O, [...A.get(O) ?? [], $]);
    }
    for (const [$, O] of A) O.length < Or && A.delete($);
  }
  const _ = /* @__PURE__ */ new Map();
  if (n.centre)
    for (let $ = 0; $ < z; $++) {
      const O = Bt.find((R) => x.get(R) === $ && !f(R));
      O && Xt(O) >= Or && !A.has(O) && _.set($, O);
    }
  const T = new Set(_.values()), V = ($) => {
    const O = Xt($), R = T.has($) ? Math.ceil((O - 1) / 2) : O - 1;
    return R >= 3 ? (R - 1) * M + _r : 0;
  }, Z = ($, O) => Math.ceil((a($).w + Math.max(n.gap, h($) + p(O) + 30, V(O) + (A.has(O) ? h($) : 0))) / M) * M, pt = ($) => Cr.test(r.get($).type) && !f($), st = [], yt = /* @__PURE__ */ new Map(), ct = ($) => {
    const O = yt.get($);
    return O.run.get($).back + O.col.get($) * O.run.get($).cs;
  }, jt = /* @__PURE__ */ new Map();
  for (const [$, O] of A) {
    const R = (Et = P.get($)) == null ? void 0 : Et.from[0], U = R !== void 0 && f(R) && x.get(R) === x.get($) ? [R] : [], D = [...U, ...O], L = [], Y = (W) => `${a(W).w}x${a(W).h}`;
    for (const W of n.runs ? D : [])
      L.length && Y(L[L.length - 1][0]) === Y(W) ? L[L.length - 1].push(W) : L.push([W]);
    for (let W = 0; W < L.length && L.length > 1; )
      L[W].length >= qp ? W++ : W ? L.splice(W - 1, 2, [...L[W - 1], ...L[W]]) : L.splice(0, 2, [...L[0], ...L[1]]);
    L.length || L.push(D);
    const q = { to: $, col: /* @__PURE__ */ new Map(), run: /* @__PURE__ */ new Map(), right: 0 };
    st.push(q);
    let it = 0;
    for (const W of L) {
      const he = Math.min(n.fold, Math.max(L.length > 1 ? Math.min(2, W.length) : 1, Math.floor(W.length / 2))), ke = Math.max(...W.map(p)) + Math.max(...W.map((gt) => a(gt).w + h(gt))), ne = (gt) => Math.max(n.gap, h(gt) + p($) + 30, Math.max(_r, V($) - it * M) + h(gt)), zn = { cs: Math.ceil((ke + Gp) / M) * M, back: Math.ceil(Math.max(...W.map((gt) => a(gt).w + ne(gt))) / M) * M, right: 0 }, zt = W.filter((gt) => !U.includes(gt));
      for (const gt of W) {
        const on = zt.indexOf(gt);
        q.col.set(gt, on < 0 ? 0 : n.farFirst ? he - 1 - on % he : (on + W.length - zt.length) % he), q.run.set(gt, zn), yt.set(gt, q);
      }
      it += W.length;
    }
    jt.set($, Math.ceil(Math.max(...D.map((W) => ct(W) + p(W))) / M) * M);
  }
  const Ct = ($, O) => {
    var R;
    return ((R = yt.get($)) == null ? void 0 : R.to) === O ? ct($) : Z($, O);
  }, ft = ($) => {
    const O = new Map(i.map((D) => [D.id, 0]));
    for (const D of st) {
      const L = Math.max(...[...D.col.keys()].map(ct));
      for (const Y of D.col.keys()) O.set(Y, L - ct(Y));
    }
    const R = () => {
      for (const D of Bt)
        for (const L of b.get(D))
          $.has(`${D}>${L}`) || O.set(L, Math.max(O.get(L), O.get(D) + Math.max(Ct(D, L), f(D) ? 0 : jt.get(L) ?? 0)));
    };
    R();
    for (let D = 0; !n.ragged && D < 8; D++) {
      const L = [...new Set(O.values())].sort((q, it) => q - it), Y = /* @__PURE__ */ new Map();
      for (let q = L.length - 1; q >= 0; q--) Y.set(L[q], q + 1 < L.length && L[q + 1] - L[q] <= Up ? Y.get(L[q + 1]) : L[q]);
      if (L.every((q) => Y.get(q) === q)) break;
      for (const [q, it] of O) O.set(q, Y.get(it));
      R();
    }
    const U = Math.ceil(Math.max(0, ...i.filter((D) => !pt(D.id)).map((D) => O.get(D.id) + a(D.id).w + n.gap)) / M) * M;
    for (const D of i) pt(D.id) && O.set(D.id, Math.max(O.get(D.id), U));
    return { x: O, width: Math.max(0, ...i.map((D) => O.get(D.id) + a(D.id).w)) };
  };
  let bt = ft(/* @__PURE__ */ new Set());
  if (n.wrap && !A.size && bt.width > Ar) {
    const $ = (U, D) => {
      for (const L of S.get(U)) D.has(L) || (D.add(L), $(L, D));
      return D;
    }, O = /* @__PURE__ */ new Map();
    for (let U = 0; U < z; U++) {
      const D = /* @__PURE__ */ new Set();
      for (const q of i) x.get(q.id) === U && $(q.id, D);
      const L = /* @__PURE__ */ new Set([U, ...[...D].filter((q) => !f(q)).map((q) => x.get(q))]), Y = [];
      for (const [q, it] of b) for (const W of it) L.has(x.get(q)) && !L.has(x.get(W)) && Y.push(`${q}>${W}`);
      Y.length && O.set([...L].sort().join(","), Y);
    }
    const R = /* @__PURE__ */ new Set();
    for (let U = 0; U < 6 && bt.width > Ar; U++) {
      let D = null;
      for (const L of O.values()) {
        if (L.every((it) => R.has(it))) continue;
        const Y = /* @__PURE__ */ new Set([...R, ...L]);
        if (i.some((it) => S.get(it.id).size && [...S.get(it.id)].every((W) => Y.has(`${W}>${it.id}`)))) continue;
        const q = ft(Y);
        (!D || q.width < D.c.width) && (D = { links: L, c: q });
      }
      if (!D || D.c.width > bt.width * 0.9) break;
      D.links.forEach((L) => R.add(L)), bt = D.c;
    }
  }
  const ot = bt.x;
  for (const $ of st) {
    const O = [...$.col.keys()], R = (U) => ot.get($.to) - ct(U);
    if (O.every((U) => R(U) >= ot.get(U) && b.get(U).every((D) => R(U) + Ct(U, D) <= ot.get(D)))) for (const U of O) ot.set(U, R(U));
    for (const U of O) {
      const D = $.run.get(U);
      D.right = Math.max(D.right, ot.get(U) + a(U).w + h(U));
    }
    $.right = Math.max(...O.map((U) => $.run.get(U).right));
  }
  const rt = ($, O, R) => {
    var U;
    return ((U = xt({ ...r.get($), x: 0, y: 0 }, X(e.catalog, r.get($))).find((D) => D.dir === O && D.name === R)) == null ? void 0 : U.y) ?? 0;
  }, vt = ($) => {
    const O = new Set(y.get($).map((R) => R.from[1]));
    return xt({ ...r.get($), x: 0, y: 0 }, X(e.catalog, r.get($))).filter((R) => R.dir === "out" && O.has(R.name)).map((R) => R.y).sort((R, U) => R - U);
  }, wt = ($) => {
    const O = /* @__PURE__ */ new Map(), R = [], U = /* @__PURE__ */ new Map(), D = /* @__PURE__ */ new Map(), L = (q, it) => {
      const W = P.get(q), he = u(q), ke = Math.min(...m.get(q).filter((ne) => ne.from[0] === it).map((ne) => he.indexOf(ne.to[1])));
      return W && O.has(q) && ke > he.indexOf(W.to[1]) ? O.get(q).y + rt(q, "in", W.to[1]) : -1 / 0;
    };
    let Y = 0;
    for (let q = 0; q < z; q++) {
      const it = Bt.filter((N) => x.get(N) === q);
      if (!it.length) continue;
      const W = /* @__PURE__ */ new Map();
      for (const N of it) {
        const F = P.get(N);
        W.set(N, F && W.has(F.from[0]) ? W.get(F.from[0]) + rt(F.from[0], "out", F.from[1]) - rt(N, "in", F.to[1]) : 0);
      }
      for (const N of it) {
        let F = 0;
        for (const $t of m.get(N)) {
          const At = $t.from[0];
          if ($t === P.get(N) || !W.has(At) || At === N) continue;
          const rs = ot.get(At) + a(At).w, as = ot.get(N), Rn = it.filter((Zt) => Zt !== At && Zt !== N && ot.get(Zt) < as && ot.get(Zt) + a(Zt).w > rs);
          if (!Rn.length) continue;
          const Vs = W.get(N) + rt(N, "in", $t.to[1]), Sl = Rn.map((Zt) => W.get(Zt) - 16), vo = Rn.map((Zt) => W.get(Zt) + a(Zt).h + c.get(Zt).h);
          Vs > Math.min(...Sl) && Vs < Math.max(...vo) && (F = Math.max(F, Math.max(...vo) + et - Vs));
        }
        if (!F) continue;
        F = Math.ceil(F / M) * M;
        const nt = /* @__PURE__ */ new Set([N]);
        for (const $t of it) {
          const At = P.get($t);
          At && nt.has(At.from[0]) && nt.add($t);
        }
        for (const $t of nt) W.set($t, W.get($t) + F);
      }
      const he = $.get(q) ?? 0;
      if (he)
        for (const N of it) f(N) || W.set(N, W.get(N) + he);
      const ke = Math.min(...W.values()), ne = it.map((N) => {
        const F = a(N);
        return { id: N, x: ot.get(N) - p(N), dy: W.get(N) - ke, w: F.w + p(N) + h(N), h: F.h + c.get(N).h };
      }), zn = it.length === 1 && f(it[0]) ? it : [], zt = zn.length ? yt.get(it[0]) : void 0, gt = zt ? vt(it[0]) : [];
      if (zt && gt.length) {
        const N = ot.get(it[0]) + a(it[0]).w, F = zt.right;
        F > N && ne.push({ id: "", x: N, dy: gt[0], w: F - N, h: gt[gt.length - 1] - gt[0] });
      }
      if (!zt)
        for (const N of it)
          for (const F of y.get(N)) {
            const nt = st.find((At) => At.to === F.to[0]), $t = ot.get(N) + a(N).w;
            nt && x.get(nt.to) !== q && nt.right > $t && ne.push({ id: "", x: $t, dy: W.get(N) - ke + rt(N, "out", F.from[1]), w: nt.right - $t, h: 0 });
          }
      const on = (N) => N.src && zn.length ? Math.min(o, n.vgap) : n.vgap, xl = (N, F, nt) => !N.id && nt.wire ? F < nt.y + nt.h + M && nt.y < F + N.h + M : N.id ? nt.wire ? F - 16 - et < nt.y + nt.h && nt.y < F + N.h + M : F < nt.y + nt.h + Math.max(on(nt), zt && nt.src ? Xp : 0) && nt.y < F + N.h : F < nt.y + nt.h + on(nt) && nt.y - et < F + N.h, go = (N) => ne.some((F) => R.some((nt) => F.x < nt.x + nt.w + 30 && nt.x < F.x + F.w + 30 && xl(F, N + F.dy, nt))), kl = zt ? Math.max(D.get(zt) ?? -1 / 0, L(zt.to, it[0])) : 0;
      let Jt = (zt && Math.max(U.get(x.get(zt.to)) ?? 0, gt.length ? Math.ceil((kl + M - gt[0]) / M) * M : 0)) ?? Y;
      const $l = (N, F) => O.get(F).x - (ot.get(N) + a(N).w) <= Z(N, F), De = (zt ? [] : zn).flatMap((N) => y.get(N).filter((F) => O.has(F.to[0]) && !T.has(F.to[0]) && $l(N, F.to[0])).map((F) => ({ id: N, w: F })))[0], os = De && O.get(De.w.to[0]).y + rt(De.w.to[0], "in", De.w.to[1]) - rt(De.id, "out", De.w.from[1]) - (W.get(De.id) - ke);
      if (os !== void 0 && os >= Y && !go(os)) Jt = os;
      else for (; go(Jt); ) Jt += M;
      for (const N of ne) {
        if (!N.id) {
          R.push({ x: N.x, y: Jt + N.dy, w: N.w, h: N.h, src: !0, wire: !0 });
          continue;
        }
        O.set(N.id, { x: N.x + p(N.id), y: Jt + N.dy }), R.push({ x: N.x, y: Jt + N.dy - 16, w: N.w, h: N.h + 16, src: f(N.id) });
        const F = yt.get(N.id), nt = F ? vt(N.id) : [];
        F && nt.length && D.set(F, Math.max(D.get(F) ?? -1 / 0, Jt + N.dy + nt[nt.length - 1]));
        const $t = A.has(N.id) ? P.get(N.id) : void 0;
        if ($t && W.has($t.from[0])) {
          const At = $t.from[0], rs = ot.get(At) + a(At).w, as = Jt + N.dy + rt(N.id, "in", $t.to[1]), Rn = Jt + W.get(At) - ke + a(At).h + c.get(At).h;
          R.push({ x: rs, y: as, w: ot.get(N.id) - rs, h: Math.max(0, Rn - as), src: !0, wire: !0 });
        }
      }
      U.set(q, Jt), Y = Math.max(Y, Jt);
    }
    return O;
  };
  let Ht = wt(/* @__PURE__ */ new Map());
  const K = /* @__PURE__ */ new Map();
  for (const [$, O] of _) {
    const R = Ht.get(O), U = m.get(O).filter((L) => f(L.from[0]) && Ht.has(L.from[0])).map((L) => Ht.get(L.from[0]).y + rt(L.from[0], "out", L.from[1]) - R.y - rt(O, "in", L.to[1])).sort((L, Y) => L - Y), D = Math.round(U[U.length >> 1] / M) * M;
    D >= M && K.set($, D);
  }
  return K.size && (Ht = wt(K)), Ht;
}
function Pr(i, t, e) {
  const n = t.flatMap((s) => {
    const o = i.get(s.id);
    if (!o) return [];
    const r = { ...s, ...o }, a = X(e.catalog, s);
    return [le(r, a), ...An(r, a)].filter((c) => !!c);
  });
  return n.length ? {
    w: Math.max(...n.map((s) => s.x + s.w)) - Math.min(...n.map((s) => s.x)),
    h: Math.max(...n.map((s) => s.y + s.h)) - Math.min(...n.map((s) => s.y))
  } : { w: 0, h: 0 };
}
function ui(i, t, e, n, s, o) {
  const r = (p) => {
    const { w: m, h: y } = Pr(p, i, e);
    return y / Math.max(m, 1);
  }, a = (p) => Math.min(...Vp.map((m) => Math.max(p / m, m / p))), c = Tr(i, t, e, n, s, o);
  if (r(c) <= Wp) return c;
  const h = (p) => {
    const { w: m, h: y } = Pr(p, i, e);
    return (yl(i, t, e, p) + m * y / 1e3) * (1 + (a(y / Math.max(m, 1)) - 1) / 4);
  };
  let u = { pos: c, off: a(r(c)), cost: 1 / 0 };
  const d = /* @__PURE__ */ new Set();
  for (let p = 2; p <= Kp; p++)
    for (const m of [!0, !1])
      for (const y of [!1, !0]) {
        const f = Tr(i, t, e, { ...n, fold: p, farFirst: y, runs: m }, s, o), b = Yi(f);
        if (d.has(b)) continue;
        d.add(b);
        const v = { pos: f, off: Math.max(a(r(f)), Fp), cost: h(f) };
        (v.off < u.off - 1e-6 || v.off < u.off + 1e-6 && v.cost < u.cost) && (u = v);
      }
  return u.pos;
}
function yl(i, t, e, n) {
  const s = new Map(i.map((u) => [u.id, { ...u, ...n.get(u.id) ?? {} }])), o = [];
  let r = 0, a = 0, c = 0;
  for (const u of t) {
    const d = s.get(u.from[0]), p = s.get(u.to[0]);
    if (!d || !p) continue;
    const m = xt(d, X(e.catalog, d)).find((f) => f.dir === "out" && f.name === u.from[1]), y = xt(p, X(e.catalog, p)).find((f) => f.dir === "in" && f.name === u.to[1]);
    !m || !y || (o.push({ x1: m.x, y1: m.y, x2: y.x, y2: y.y }), r += Math.abs(y.x - m.x) + Math.abs(y.y - m.y), Math.abs(y.y - m.y) > 1 && a++, y.x < m.x && c++);
  }
  let h = 0;
  for (let u = 0; u < o.length; u++)
    for (let d = u + 1; d < o.length; d++) {
      const p = o[u], m = o[d];
      Math.min(p.x2, m.x2) - Math.max(p.x1, m.x1) > 0 && (p.y1 - m.y1) * (p.y2 - m.y2) < 0 && h++;
    }
  return h * 1e3 + c * 500 + a * 40 + r / 10;
}
function Nr(i, t, e, n = [], s) {
  const o = i.filter((v) => v.type !== Ne);
  if (o.length < 2) return [];
  const r = new Set(o.map((v) => v.id)), a = new Map(o.map((v) => [v.id, v])), c = t.filter((v) => r.has(v.from[0]) && r.has(v.to[0])), h = (s == null ? void 0 : s.x) ?? Math.min(...i.map((v) => v.x)), u = i.filter((v) => v.type === Ne).sort((v, w) => v.y - w.y || v.x - w.x), d = /* @__PURE__ */ new Map();
  let p = (s == null ? void 0 : s.y) ?? Math.min(...i.map((v) => v.y));
  for (const v of u)
    d.set(v.id, { x: dt(h, M), y: dt(p, M) }), p += Pt(X(e.catalog, v), v.params, v.comment).h + 2 * et;
  u.length && (p += 2 * et), p = Math.ceil((p - et) / M) * M + et;
  const m = new Set(t.map((v) => `${v.to[0]}.${v.to[1]}`)), y = /* @__PURE__ */ new Set(), f = [], b = (v) => new Map([...v].map(([w, k]) => [w, xs(a.get(w), k.x + h, k.y + p, e)]));
  for (const v of Ip) {
    let w = b(ui(o, c, e, v, m));
    const k = Yi(w);
    if (y.has(k)) continue;
    y.add(k);
    let S;
    f.push({
      name: v.name,
      result: () => {
        if (!S) {
          const x = u.map((B) => ({ ...B, ...d.get(B.id) }));
          let P = pi(w, o, c, e, x);
          if (P) {
            const B = b(ui(o, c, e, v, m, v.vgap)), z = pi(B, o, c, e, x);
            z < P && ([w, P] = [B, z]);
          }
          if (P) {
            const B = b(ui(o, c, e, { ...v, ragged: !0 }, m)), z = pi(B, o, c, e, x);
            z < P && ([w, P] = [B, z]);
          }
          for (const [B, z] of d) w.set(B, z);
          n.length && Qp(w, i, n, e), S = { name: v.name, pos: w, score: yl(o, c, e, w), left: P };
        }
        return S;
      }
    });
  }
  return f;
}
function Br(i, t) {
  if (!i.length || !i[0].result().left) return i;
  const e = i.filter((s) => t <= 60 || !s.name.endsWith("compact"));
  let n = e[0];
  for (const s of e)
    if (s.result().left < n.result().left && (n = s), !n.result().left) break;
  return [n, ...i.filter((s) => s !== n)];
}
const Yi = (i) => [...i].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), qe = 2 * M;
function Zp(i) {
  return { x: Math.ceil((i.x + qe) / M) * M, y: i.y + ua + M };
}
function Yp(i, t, e, n) {
  const s = t.flatMap((a) => {
    const c = e.get(a.id);
    if (!c) return [];
    const h = { ...a, ...c }, u = X(n.catalog, a);
    return [le(h, u), ...An(h, u)].filter((d) => !!d);
  });
  if (!s.length) return { width: i.params.width, height: i.params.height };
  const o = Math.max(...s.map((a) => a.x + a.w)) + qe, r = Math.max(...s.map((a) => a.y + a.h)) + qe;
  return {
    width: Math.max(80, Math.ceil((o - i.x) / M) * M),
    height: Math.max(60, Math.ceil((r - i.y) / M) * M)
  };
}
function Qp(i, t, e, n) {
  const s = (c) => {
    const h = X(n.catalog, c);
    return [le(c, h), ...An(c, h)].filter((u) => !!u);
  }, o = t.flatMap((c) => i.has(c.id) ? s({ ...c, ...i.get(c.id) }) : []).map((c) => ({ x: c.x - qe, y: c.y - qe, w: c.w + 2 * qe, h: c.h + 2 * qe })), r = e.flatMap(s);
  if (!o.length || !r.length) return;
  const a = (c, h) => !o.some((u) => r.some((d) => Aa({ ...u, x: u.x + c, y: u.y + h }, d)));
  for (let c = 0; c < 400; c++) {
    let h = null;
    for (let u = -c; u <= c; u++)
      for (const [d, p] of [[u, -c], [u, c], [-c, u], [c, u]])
        h && Math.hypot(d, p) >= Math.hypot(...h) || a(d * M, p * M) && (h = [d, p]);
    if (h) {
      for (const u of i.values())
        u.x += h[0] * M, u.y += h[1] * M;
      return;
    }
  }
}
function xs(i, t, e, n) {
  const s = xt({ ...i, x: 0, y: 0 }, X(n.catalog, i))[0], o = s ? (s.y % M + M) % M : 0;
  return { x: dt(t, M), y: dt(e + o, M) - o };
}
function tf(i, t, e, n, s = []) {
  const o = new Map([...s, ...t].map((d) => [d.id, { ...d, ...i.get(d.id) }])), r = [], a = [];
  for (const d of e) {
    const p = o.get(d.from[0]), m = o.get(d.to[0]), y = p && xt(p, X(n.catalog, p)).find((b) => b.dir === "out" && b.name === d.from[1]), f = m && xt(m, X(n.catalog, m)).find((b) => b.dir === "in" && b.name === d.to[1]);
    y && f && (r.push({ a: y, b: f, net: `${d.from[0]}.${d.from[1]}` }), a.push([d.from[0], d.to[0]]));
  }
  const c = [...o.values()].flatMap((d) => $a(d, X(n.catalog, d))), h = [...o.values()].map((d) => ({ id: d.id, r: { x: d.x, y: d.y, ...Pt(X(n.catalog, d), d.params, d.comment) } })), u = [...o.values()].flatMap(
    (d) => An(d, X(n.catalog, d)).flatMap((p) => p ? [{ id: d.id, r: p }] : [])
  );
  return { routes: Ma(r, void 0, c).routes, nets: r.map((d) => d.net), ends: a, bodies: h, texts: u };
}
function us(i, t, e, n, s = []) {
  const { routes: o, nets: r, ends: a, bodies: c, texts: h } = tf(i, t, e, n, s), u = new Map(c.map((f) => [f.id, f.r])), d = [], p = (f) => {
    const b = o[f.n], [v, w] = a[f.n], k = b[0].y === f.c ? v : b[b.length - 1].y === f.c ? w : void 0;
    return k === void 0 ? void 0 : u.get(k);
  }, m = (f, b, v, w) => {
    if (f.dir === "v") {
      const [P, B] = [b.x + 0.5, Math.min(f.c, b.x) - 0.5];
      return { axis: "x", at: f.c, from: v ? P : B, why: w, alt: { axis: "x", at: f.c, from: v ? B : P, why: w } };
    }
    const k = p(f), S = Math.min(f.c, b.y), x = (P) => {
      const B = k.x > b.x === P, z = b.x + (B === P ? 0.5 : -0.5);
      return B ? [z, 1 / 0] : [-1 / 0, z];
    };
    return v ? !k || k.y > b.y + 0.5 ? { axis: "y", at: f.c, from: b.y + 0.5, why: w } : k.y < b.y - 0.5 ? { axis: "y", at: f.c, from: b.y - 0.5, why: w } : { axis: "y", at: f.c, from: k.y - 0.5, xr: x(!0), why: w } : !k || k.y < S - 0.5 ? { axis: "y", at: f.c, from: S - 0.5, why: w } : k.y > b.y + 0.5 ? { axis: "y", at: f.c, from: b.y + 0.5, why: w } : { axis: "y", at: f.c, from: b.y - 0.5, xr: x(!1), why: w };
  }, y = (f, b) => f.dir === "h" ? f.c > b.y + b.h / 2 : f.c > b.x + b.w / 2;
  for (const f of Uc(o, r, a, c, M)) d.push(m(f, f.r, y(f, f.r), `near ${f.id}`));
  for (const f of Wc(o, h)) {
    const b = u.get(f.id);
    d.push(m(f, b, f.dir === "h" ? f.r.y >= b.y + b.h - 0.5 : y(f, b), `text ${f.id}`));
  }
  d.push(...ef(o, r));
  for (const f of Vc(o)) d.push({ axis: f.dir === "h" ? "y" : "x", at: f.c, from: f.c - 0.5, why: "off raster" });
  if (!d.length)
    for (const f of qc(o, r)) {
      const b = Math.min(f.corner, f.x) - 0.5;
      d.push({ axis: "x", at: b, from: b, cosmetic: !0, why: "tight" });
    }
  return d;
}
function ef(i, t) {
  const e = (s) => `${s.dir}${s.c}|${s.lo}|${s.hi}`, n = new Set(Ho(i, t).map(e));
  return Ho(i, t, M).map((s) => {
    const o = s.dir === "v" ? s.c : s.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: n.has(e(s)) || void 0 };
  });
}
const ps = (i) => i.length + 1e3 * i.filter((t) => t.hard).length, nf = 60, sf = 10;
function pi(i, t, e, n, s = []) {
  let o = 3;
  const r = (m) => `${m.axis}|${m.from}|${m.xr ?? ""}`, a = (m) => `${m.why}|${m.axis}`, c = /* @__PURE__ */ new Set(), h = (m) => new Map([...m].map(([y, f]) => [y, { ...f }])), u = /* @__PURE__ */ new Set();
  let d = { n: 1 / 0, pos: h(i), first: "", kind: "" }, p = 0;
  for (let m = 0; m < nf; m++) {
    const y = (x) => [...i.values()].some((P) => P[x.axis] > x.from && (!x.xr || P.x > x.xr[0] && P.x < x.xr[1])), f = us(i, t, e, n, s).filter((x) => !u.has(r(x)) && (y(x) || x.alt && y(x.alt))), b = f.filter((x) => x.axis === "y").sort((x, P) => x.at - P.at), v = f.filter((x) => x.axis === "x").sort((x, P) => x.at - P.at), w = f.filter((x) => x.hard).sort((x, P) => x.at - P.at)[0] ?? b[0] ?? v[0];
    if (!w) return u.size ? ps(us(i, t, e, n, s)) : 0;
    const k = f.length + 1e3 * f.filter((x) => x.hard).length;
    if (w.cosmetic && o-- <= 0) {
      if (d.n >= k) return ps(f);
      for (const [x, P] of d.pos) i.set(x, P);
      return ps(us(i, t, e, n, s));
    }
    const S = w.alt && c.has(a(w)) ? w.alt : w;
    if (k < d.n)
      d = { n: k, pos: h(i), first: r(w), kind: w.alt && !c.has(a(w)) ? a(w) : "" }, p = 0;
    else if (++p >= sf) {
      for (const [x, P] of d.pos) i.set(x, { ...P });
      d.kind ? c.add(d.kind) : u.add(d.first), d = { n: 1 / 0, pos: h(i), first: "", kind: "" }, p = 0;
      continue;
    }
    for (const x of i.values()) x[S.axis] > S.from && (!S.xr || x.x > S.xr[0] && x.x < S.xr[1]) && (x[S.axis] += M);
  }
  if (d.n < 1 / 0) for (const [m, y] of d.pos) i.set(m, y);
  return ps(us(i, t, e, n, s));
}
const fs = ["x", "y", "xa", "xb"];
class of {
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
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && fs.some((n) => e[n] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(fs.map((n) => [n, e[n]])));
        for (const n of fs) delete e[n];
      }
  }
  undo(t) {
    for (const [e, n] of this.prev) {
      const s = t.block(e);
      s && Object.assign(s, n);
    }
    for (const [e, n] of this.prevWires) for (const s of fs) n[s] !== void 0 && (e[s] = n[s]);
  }
}
class zr {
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
const Rr = 0.2, Lr = 4;
class rf {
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
    this.scale = Math.min(Lr, Math.max(Rr, this.scale * e)), this.x = t.x - n.x * this.scale, this.y = t.y - n.y * this.scale;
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
    const r = (e - 2 * s) / t.w, a = (n - 2 * s) / t.h, c = Math.min(r, a), h = c < o, u = h ? Math.min(1, Math.max(o, Math.max(r, a))) : c;
    this.scale = Math.min(Lr, Math.max(Rr, Math.min(u, 1.5)));
    const d = (p, m, y) => y * this.scale <= p - 2 * s || !h ? (p - y * this.scale) / 2 - m * this.scale : s - m * this.scale;
    return this.x = d(e, t.x, t.w), this.y = d(n, t.y, t.h), h && (t.w * this.scale > e - 2 * s + 0.5 || t.h * this.scale > n - 2 * s + 0.5);
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const af = 14, lf = 2 * et;
class Se {
  constructor(t, e) {
    this.selection = new zr(), this.wireSelection = new zr(), this.hint = "", this.quickAdd = null, this.armed = null, this.tapWiring = !1, this.snapPx = af, this.viewport = new rf(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.viewListeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new Th(t, e), this.history = new Bh(this.model), this.sheet = Qt(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), Qt(this.model.plan).some((n) => n.id === this.sheet) || (this.sheet = Qt(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((n) => n.id)), this.wireSelection.prune(this.model.plan.wires.map(Yt)), this.emit();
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
    return Vo(e.x, e.y, n.x, n.y);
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
    return t.blocks.filter((e) => Kt(t, e) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const t = new Set(this.blocks.map((e) => e.id));
    return this.model.plan.wires.filter((e) => t.has(e.from[0]) && t.has(e.to[0]));
  }
  /** Collapsed areas on the current sheet: hidden blocks, stand-ins, port mapping (cached). */
  get view() {
    const t = `${this.model.version}|${this.sheet}`;
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = Ep(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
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
    return ((e = this.view.stand.get(t.id)) == null ? void 0 : e.entry) ?? X(this.model.catalog, t);
  }
  /** The block port behind a shown port (a port of a collapsed area: its area connection's). */
  realPort(t, e, n) {
    return this.view.real.get(yn(t, e, n)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, n, s) {
    var h;
    const o = this.view, r = o.shown.get(yn(t, e, n)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
    if (!r) return null;
    let a = ((h = o.stand.get(r.id)) == null ? void 0 : h.block) ?? this.model.block(r.id);
    if (!a) return null;
    s != null && s.ids.has(r.id) && (a = { ...a, x: a.x + s.dx, y: a.y + s.dy });
    const c = xt(a, this.entryOf(a)).find((u) => u.dir === n && u.name === r.port);
    return c ? { ...c, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const n of this.shownBlocks)
      for (const s of xt(n, this.entryOf(n))) {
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
      if (!Dt(e)) continue;
      const s = n.stale ? this.typeBase.get(e) ?? n : n;
      this.typeBase.set(e, s);
      const o = Ah(s, this.model.plan, t);
      (o.stale ?? []).join() !== (n.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== ut) return;
    const n = { ...e.params, collapsed: !Wn(e) }, s = new qn(t, { params: n });
    s.label = Wn(e) ? l("Expand area") : l("Collapse area"), this.history.run(s), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return ra(this.serverRefs, this.model.plan);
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
      return `${e}:${n == null ? void 0 : n.x},${n == null ? void 0 : n.y}` + ((n == null ? void 0 : n.type) === ut ? `,${n.params.width}x${n.params.height}${Wn(n) ? "c" : ""}` : "");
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
    const t = this.blocks.filter((m) => m.type !== ut && this.selection.has(m.id)), e = this.blocks.filter((m) => m.type === ut && this.selection.has(m.id)), n = Ws(this.blocks, this.model.catalog);
    let s, o;
    if (t.length >= 2) {
      const m = this.blocks.filter((y) => y.type !== ut && !this.selection.has(y.id));
      s = t.map((y) => y.id), o = () => this.groupVariants(t, m);
    } else e.length ? (s = [...e.map((m) => m.id), ...kn(this.blocks, this.model.catalog, e.map((m) => m.id))], o = () => this.areasArranged(e, n)) : (s = this.blocks.map((m) => m.id), o = () => this.areasArranged([void 0], n));
    let r = this.arrangeState;
    if (!r || r.key !== this.posKey(s)) {
      const m = o();
      if (!m.length) return null;
      r = { key: "", variants: m, i: -1, shown: /* @__PURE__ */ new Map() };
    }
    const a = (m, y) => (r.shown.get(y) ?? m) !== m;
    let c = r.variants[(r.i + 1) % r.variants.length], h = c.result();
    for (; r.variants.length > 1 && r.i + 1 < r.variants.length && a(c, h.key); )
      r.variants.splice(r.i + 1, 1), c = r.variants[(r.i + 1) % r.variants.length], h = c.result();
    r.i = (r.i + 1) % r.variants.length, r.shown.set(h.key, c);
    const u = l("Arrange ({name})", { name: l(h.name) }), d = [];
    for (const [m, y] of h.sizes) {
      const f = this.model.block(m);
      f && (f.params.width !== y.width || f.params.height !== y.height) && d.push(new qn(m, { params: { ...f.params, ...y } }));
    }
    const p = new of(h.pos, u);
    return this.history.run(d.length ? new un([p, ...d], u) : p), r.key = this.posKey(s), this.arrangeState = r, { name: h.name, i: r.i, n: r.variants.length };
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return Br(Nr(t, this.wires, this.model, e), t.length).map((n) => {
      let s;
      return {
        result: () => {
          if (!s) {
            const o = n.result().pos;
            s = { name: n.name, pos: o, sizes: /* @__PURE__ */ new Map(), key: Dr(o, /* @__PURE__ */ new Map()) };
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
            const c = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
            for (const u of n) {
              const d = u[r % u.length].result();
              d.pos.forEach((p, m) => c.set(m, p)), d.sizes.forEach((p, m) => h.set(m, p));
            }
            a = { name: n[0][r % n[0].length].name, pos: c, sizes: h, key: Dr(c, h) };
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
    const n = this.model.catalog, s = (v) => e.get(v.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((v) => v.type !== ut && s(v)), r = this.blocks.filter((v) => v.type === ut && s(v)), a = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
    for (const v of r) {
      if (Wn(v)) {
        const { w: k, h: S } = Zn(v.params);
        c.set(v.id, { width: k, height: S });
        continue;
      }
      const w = this.areaVariants(v, e)[0].result();
      w.pos.forEach((k, S) => a.set(S, k)), w.sizes.forEach((k, S) => c.set(S, k));
    }
    const h = /* @__PURE__ */ new Map();
    for (const v of r) for (const w of kn(this.blocks, n, [v.id])) h.set(w, v.id);
    const u = new Map(n), d = r.map((v) => {
      const w = this.blocks.filter((x) => e.get(x.id) === v.id && (Be.test(x.type) || ze.test(x.type))).map((x) => ({ ...x, ...a.get(x.id) })), k = this.view.stand.get(v.id), S = k ? { ...k, entry: { ...k.entry, box: { ...k.entry.box, h: Math.max(k.entry.box.h, c.get(v.id).height) } } } : Ap(v, c.get(v.id), w, n);
      return u.set(S.entry.type, S.entry), S.block;
    }), p = (v, w) => {
      var k;
      return w.test(((k = this.model.block(v)) == null ? void 0 : k.type) ?? "") && e.get(v) === h.get(v) ? v : "";
    }, m = [];
    for (const v of this.wires) {
      const w = h.get(v.from[0]), k = h.get(v.to[0]);
      w && w === k || m.push({ ...v, from: w ? [w, p(v.from[0], ze)] : v.from, to: k ? [k, p(v.to[0], Be)] : v.to });
    }
    const y = (v) => {
      const w = /* @__PURE__ */ new Map();
      for (const S of o) {
        const x = (v == null ? void 0 : v.get(S.id)) ?? S;
        w.set(S.id, { x: x.x, y: x.y });
      }
      for (const S of r) {
        const x = (v == null ? void 0 : v.get(S.id)) ?? S, P = x.x - S.x, B = x.y - S.y;
        w.set(S.id, { x: S.x + P, y: S.y + B });
        for (const [z, lt] of h) {
          if (lt !== S.id) continue;
          const Mt = a.get(z) ?? this.model.block(z);
          w.set(z, { x: Mt.x + P, y: Mt.y + B });
        }
      }
      const k = new Map(c);
      if (t) {
        const S = r.map((x) => ({ ...x, params: { ...x.params, ...c.get(x.id) } }));
        k.set(t.id, Yp(t, [...o, ...S], w, this.model));
      }
      return { pos: w, sizes: k };
    }, f = [...o, ...d], b = Br(Nr(f, m, { catalog: u }, [], t && Zp(t)), f.length);
    return b.length ? b.map((v) => {
      let w;
      return { name: v.name, result: () => w ?? (w = y(v.result().pos)) };
    }) : [{ name: "Signal flow", result: () => y() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var n;
    const t = this.model.plan, e = t.blocks.filter((s) => s.sheet !== Kt(t, s));
    (n = t.sheets) != null && n.length || this.history.run(new rn(this.sheets)), e.length && this.history.run(new Bo(e.map((s) => s.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = uc(this.model.plan), n = [...this.sheets, { id: e, name: t || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new rn(n, l("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var s;
    const n = e.trim();
    return !n || ((s = this.sheets.find((o) => o.id === t)) == null ? void 0 : s.name) === n ? !1 : (this.history.run(new rn(this.sheets.map((o) => o.id === t ? { ...o, name: n } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var s;
    const e = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (e.blocks.some((o) => Kt(e, o) === t)) return l("Sheet is not empty");
    const n = this.sheets[0].id;
    return this.history.run(new rn(this.sheets.filter((o) => o.id !== t), l("Delete sheet"))), this.sheet === t && this.setSheet(((s = this.sheets[0]) == null ? void 0 : s.id) ?? n), null;
  }
  /** Switch a sheet off (its blocks stop) or back on: one undo step; false if unchanged. */
  setSheetOn(t, e) {
    return this.setSheetsOn({ [t]: e });
  }
  /** Switch several sheets (id -> on) in one undo step; false if nothing changes. */
  setSheetsOn(t) {
    let e = this.sheets;
    const n = e.filter((o) => o.id in t && ue(o) !== t[o.id]);
    if (!n.length) return !1;
    for (const o of n) e = hc(e, o.id, t[o.id]);
    const s = n.length > 1 ? l("Switch sheets on/off") : t[n[0].id] ? l("Switch sheet on") : l("Switch sheet off");
    return this.history.run(new rn(e, s)), !0;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const n = [...this.sheets], s = n.findIndex((r) => r.id === t), o = s + e;
    s < 0 || o < 0 || o >= n.length || ([n[s], n[o]] = [n[o], n[s]], this.pinSheets(), this.history.run(new rn(n, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  moveSelectionToSheet(t) {
    const e = new Set(this.selection.list());
    if (!e.size || t === this.sheet) return null;
    const n = pc(this.model.plan, e, t);
    return n.length ? l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: n.length }) : (this.pinSheets(), this.history.run(new Bo([...e], t)), this.setSheet(t), this.selection.set([...e]), this.emit(), null);
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const n of t) n.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, n = this.detachedWire, s = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, r = t.kind === "side" ? t : null, a = [
      this.model.version,
      e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : "",
      n ? Yt(n) : "",
      s ? `${s.net}:${s.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      r ? `${r.key}:${r.side}:${r.x}` : "",
      this.sheet
    ].join("|");
    if (a === this.layoutKey) return this.layoutCache;
    const c = (y) => e != null && e.ids.has(y.id) ? { ...y, x: y.x + e.dx, y: y.y + e.dy } : y, h = [];
    for (const y of this.wires) {
      if (n && Ce(y, n)) continue;
      const f = this.shownPort(y.from[0], y.from[1], "out", e), b = this.shownPort(y.to[0], y.to[1], "in", e);
      if (!f || !b) continue;
      const v = bn(y.from);
      h.push({
        wire: y,
        key: Yt(y),
        net: v,
        type: ae(this.model, y.from[0], y.from[1], "out"),
        from: f,
        a: f,
        b,
        x: s && s.net === v ? s.x : y.x,
        y: o && o.key === Yt(y) ? o.y : y.y,
        xa: r && r.side === "a" && r.key === Yt(y) ? r.x : y.xa,
        xb: r && r.side === "b" && r.key === Yt(y) ? r.x : y.xb
      });
    }
    const u = this.shownBlocks.flatMap((y) => $a(c(y), this.entryOf(y))), { routes: d, junctions: p } = Ma(h, void 0, u), m = new Map(h.map((y) => [y.net, y.type]));
    return this.layoutKey = a, this.layoutCache = {
      lines: h.map(({ wire: y, key: f, net: b, type: v, from: w }, k) => ({ wire: y, key: f, net: b, type: v, from: w, pts: d[k] })),
      junctions: p.map((y) => ({ ...y, type: m.get(y.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture, e = this.armed;
    if (e && t.kind !== "wire") {
      const o = ae(this.model, e.id, e.name, e.dir);
      return { a: e, b: e, type: o, ok: !1, targets: this.candidates({ kind: "wire", fixed: e, start: { x: 0, y: 0 }, cursor: { x: 0, y: 0 }, moved: !1 }) };
    }
    if (t.kind !== "wire" || !t.moved) return null;
    const n = this.wireTarget(t), s = n ? ls(this.model, t.fixed, n.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (n == null ? void 0 : n.at) ?? this.viewport.toWorld(t.cursor),
      type: ae(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(s != null && s.ok),
      reason: s && !s.ok ? s.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", n = this.viewport.toWorld(t.cursor), s = this.snapPx / this.viewport.scale;
    let o = null, r = s;
    for (const h of this.shownPorts(e)) {
      const u = Math.hypot(h.x - n.x, h.y - n.y);
      u <= r && (r = u, o = h);
    }
    if (o) return { port: o, at: o };
    if (e !== "out") return null;
    let a = null, c = s / 2;
    for (const h of this.layout().lines) {
      const { d: u, q: d } = Uo(n, h.pts);
      u <= c && (c = u, a = { port: h.from, at: d });
    }
    return a;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", n = [];
    for (const s of this.shownPorts(e)) n.push({ ...s, ok: ls(this.model, t.fixed, s, t.detached).ok });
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
        const { w: r, h: a } = Zn(o.params);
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
        const o = this.selection.list(), r = [...kn(this.blocks, this.model.catalog, o)].filter((a) => !this.selection.has(a));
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
    const n = this.gesture, s = e.alt ? et : M;
    if (n.kind === "pan")
      this.viewport.pan(t.x - n.last.x, t.y - n.last.y), n.last = t;
    else if (n.kind === "move") {
      const o = (t.x - n.start.x) / this.viewport.scale, r = (t.y - n.start.y) / this.viewport.scale, a = this.model.block(n.grab), c = a && !e.alt ? xs(a, a.x + o, a.y + r, this.model) : null;
      n.dx = c ? c.x - a.x : dt(o), n.dy = c ? c.y - a.y : dt(r);
    } else if (n.kind === "marquee")
      n.end = t;
    else if (n.kind === "resize")
      n.w = Math.max(80, dt(n.w0 + (t.x - n.start.x) / this.viewport.scale)), n.h = Math.max(60, dt(n.h0 + (t.y - n.start.y) / this.viewport.scale));
    else if (n.kind === "wire")
      n.cursor = t, n.moved || (n.moved = Math.hypot(t.x - n.start.x, t.y - n.start.y) > 3);
    else if (n.kind === "wirePress") {
      if (Math.hypot(t.x - n.start.x, t.y - n.start.y) <= 3) return;
      this.dragFromWire(n, t);
    } else if (n.kind === "bus")
      n.x = dt(n.x0 + (t.x - n.start.x) / this.viewport.scale, s);
    else if (n.kind === "lane")
      n.y = dt(n.y0 + (t.y - n.start.y) / this.viewport.scale, s);
    else if (n.kind === "side")
      n.x = dt(n.x0 + (t.x - n.start.x) / this.viewport.scale, s);
    else
      return;
    this.emitView();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new si(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new jn(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new jn(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new Qo(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), n = this.viewport.toWorld(t.end), s = Vo(e.x, e.y, n.x, n.y);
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
    const r = n === "in" ? ja(this.model, t, e) : void 0;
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: n.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = dt(o + (e.x - t.start.x) / this.viewport.scale, M));
      return;
    }
    this.wireSelection.clear();
    const s = Uo(this.viewport.toWorld(t.start), n.pts).q;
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
    return !e || !t ? !1 : (this.history.run(new si(e.net, dt(e.x + t, Math.abs(t) < M ? et : M))), !0);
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
    return !e || !t ? !1 : (this.history.run(new jn(e.key, "y", dt(e.y + t, Math.abs(t) < M ? et : M))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => Yt(e) === t && e.y !== void 0) && this.history.run(new jn(t, "y", void 0));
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
    this.model.plan.wires.some((s) => Yt(s) === t && s[n] !== void 0) && this.history.run(new jn(t, n, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => bn(e.from) === t && e.x !== void 0) && this.history.run(new si(t, void 0));
  }
  finishWire(t) {
    if (!t.moved && this.tapWiring) return this.tapPort(t.tapped ?? t.fixed);
    if (this.armed = null, !t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new Me([t.detached], [], l("Delete wire")));
      return;
    }
    const n = ls(this.model, t.fixed, e.port, t.detached);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    const s = [t.detached, n.replaces].filter((o) => !!o);
    this.history.run(new Me(s, [n.wire], "Verbinden")), this.wireSelection.set([]);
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
    const n = ls(this.model, e, t);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    this.history.run(new Me(n.replaces ? [n.replaces] : [], [n.wire], "Verbinden")), this.wireSelection.set([]);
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
    return ae(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new Rh(t, e)), !0);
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
    const n = e && this.model.block(e.id), s = this.model.catalog.get(t), o = n && xt(n, X(this.model.catalog, n)).find((p) => p.dir === "out" && p.name === e.port), r = n && ae(this.model, n.id, e.port, "out"), a = s && r && Qa(s, {}, r);
    if (!o || !s || !a) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(t, 0, 0), h = this.blocks.filter((p) => p.type !== ut).flatMap((p) => [le(p, X(this.model.catalog, p)), ...An(p, X(this.model.catalog, p))]).filter((p) => !!p);
    Object.assign(c, fd(c, s, a, o, Pt(s, c.params), h)), this.placeOnSheet([c]);
    const u = { from: [n.id, e.port], to: [c.id, a] }, d = Ia(this.model, bn(u.from));
    return d !== void 0 && (u.x = d), this.history.run(new un([new Cs([c]), new Me([], [u])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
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
    return Object.assign(s, xs(s, n.x, n.y, this.model)), this.placeOnSheet([s]), this.history.run(new Cs([s])), this.selection.set([s.id]), this.offerNext(s.id), this.emit(), s.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var s;
    const e = this.model.block(t), n = e && Object.keys(((s = X(this.model.catalog, e)) == null ? void 0 : s.outputs) ?? {})[0];
    this.quickAdd = n ? { id: t, port: n } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((s) => t.has(Yt(s)));
    if (!this.selection.size && !e.length) return;
    const n = [];
    e.length && n.push(new Me(e, [], l("Delete wires"))), this.selection.size && n.push(new Da(this.selection.list())), this.history.run(n.length === 1 ? n[0] : new un(n, l("Delete"))), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((n) => Yt(n) === t);
    e.length && (this.history.run(new Me(e, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, n = [], s) {
    const o = this.model.block(t);
    if (!o) return !1;
    const r = s ? ap(this.model, t, e, s) : null;
    r && (e = r.patch);
    const a = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (a !== void 0 && La(this.model, t, a)) return !1;
    const c = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(o.params)) && (e.comment === void 0 || e.comment === (o.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(o.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(o.hand ?? {})) && (e.retain === void 0 || e.retain === (o.retain !== !1)) && (e.neg === void 0 || JSON.stringify(e.neg) === JSON.stringify(o.neg ?? [])), h = [];
    if (c || h.push(new qn(t, e)), r && (r.remove.length || r.add.length) && h.push(new Me(r.remove, r.add)), a !== void 0 && h.push(new Nh(t, a)), n.length && h.push(new vc(n)), !h.length) return !1;
    const u = a !== void 0 && this.selection.has(t);
    return this.history.run(h.length === 1 ? h[0] : new un(h, n.length ? l("Rename reference") : l("Properties"))), u && this.selection.set([a], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, n) {
    const s = this.model.block(t);
    if (!s || (n === void 0 ? !(e in s.params) : s.params[e] === n)) return !1;
    const o = Wh(this.model, t, e, n);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const n = Vh(this.model, t, e);
    return n ? (this.history.run(n), !0) : !1;
  }
  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(t) {
    return JSON.stringify(mn(this.model.plan)) === JSON.stringify(t) ? !1 : (this.history.run(new gp(t)), !0);
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(t) {
    const e = Xd(ki(this.model.plan), t);
    return Object.keys(e).length && this.history.run(new Jd(t)), e;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, n = Object.fromEntries(Object.entries(t).filter(([s, o]) => s === "group" ? (e[s] ?? "") !== o : e[s] !== o));
    return Object.keys(n).length ? (this.history.run(new Fh(n)), !0) : !1;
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
    this.selection.size && this.history.run(new Qo(this.selection.list(), t * et, e * et));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, ml(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const n = this.viewport.toWorld(e ?? { x: 200, y: 150 }), s = Er(this.model, { blocks: t.blocks, wires: t.wires }, dt(n.x), dt(n.y));
    if (!s.blocks.length) return [];
    const o = s.blocks.find((c) => c.type !== ut && c.type !== Ne) ?? s.blocks[0], r = xs(o, o.x, o.y, this.model);
    for (const c of s.blocks)
      c.x += r.x - o.x, c.y += r.y - o.y;
    s.label = l("Snippet “{name}”", { name: t.name }), this.placeOnSheet(s.blocks), this.history.run(s);
    const a = s.blocks.map((c) => c.id);
    return this.selection.set(a), this.emit(), a;
  }
  paste(t) {
    const e = typeof t == "string" ? Rp(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const n = lf * this.pasteCount, s = Er(this.model, e, n, n);
    return s.blocks.length ? (this.placeOnSheet(s.blocks), this.history.run(s), this.selection.set(s.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  /** Fit this sheet into the view; ``minScale`` keeps it readable on small screens (see ``Viewport.fit``). */
  fit(t, e, n = 0) {
    const s = this.viewport.fit(this.model.bounds(new Set(this.blocks.map((o) => o.id))), t, e, 40, n);
    return this.emit(), s;
  }
}
const Dr = (i, t) => Yi(i) + [...t].map(([e, n]) => `;${e}=${n.width}x${n.height}`).join("");
var cf = Object.defineProperty, Bn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && cf(t, e, s), s;
};
let Ir = null;
function jr() {
  return Ir ?? (Ir = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([i, t]) => ({
    uPlot: i.default ?? i,
    css: t.default
  }))), Ir;
}
const Hr = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"], hf = 0.8, mo = class mo extends Ut {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), jr().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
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
    const { uPlot: s, css: o } = await jr();
    if (t !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const v = document.createElement("style");
      v.textContent = o, this.renderRoot.prepend(v);
    }
    const r = zd(e, this.keys), a = r.bool.filter(Boolean).length;
    let c = 0;
    const h = r.bool.map((v) => v ? c++ : -1), u = [r.x, ...r.ys.map((v, w) => r.bool[w] ? v.map((k) => k === null ? null : k * hf + h[w]) : v)], d = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", p = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", m = { stroke: d, grid: { stroke: p, width: 1 }, ticks: { stroke: p, width: 1 } }, y = r.bool.some((v) => !v), f = {
      ...this.size(n),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, a)] } },
      axes: [
        { ...m, values: (v, w) => Rd(w, (v.scales.x.max ?? 0) - (v.scales.x.min ?? 0), xo()) },
        { ...m, scale: "y", show: y, size: 50 },
        { ...m, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (v, w) => w === null ? "" : new Date(w * 1e3).toLocaleString(xo()) },
        ...this.keys.map((v, w) => ({
          label: this.labels[v] ?? v,
          scale: r.bool[w] ? "b" : "y",
          stroke: Hr[w % Hr.length],
          width: 1.6,
          paths: s.paths.stepped({ align: 1 }),
          value: (k, S, x, P) => P === null ? "–" : fn(r.bool[w] ? r.ys[w][P] === null ? null : r.ys[w][P] === 1 : r.ys[w][P])
        }))
      ],
      cursor: { drag: { x: !0, y: !1 }, points: { size: 6 } },
      legend: { live: !0 },
      hooks: {
        setCursor: [
          (v) => {
            const w = v.cursor.left ?? -1;
            if (this.hovering = w >= 0, w < 0) return;
            const k = v.posToVal(w, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(
              () => this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: k }, bubbles: !0, composed: !0 }))
            );
          }
        ],
        draw: [
          (v) => {
            if (this.hovering || !this.cursor) return;
            const w = v.valToPos(this.cursor, "x", !0);
            if (w < v.bbox.left || w > v.bbox.left + v.bbox.width) return;
            const k = v.ctx;
            k.save(), k.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63", k.setLineDash([4, 3]), k.lineWidth = 1.2 * devicePixelRatio, k.beginPath(), k.moveTo(w, v.bbox.top), k.lineTo(w, v.bbox.top + v.bbox.height), k.stroke(), k.restore();
          }
        ]
      }
    };
    this.plot = new s(f, u, n), this.plot.over.addEventListener("dblclick", () => {
      var v;
      return (v = this.plot) == null ? void 0 : v.setScale("x", { min: e.t0, max: e.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? g`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? g`<div class="box"></div>` : g`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
mo.styles = Vt`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let be = mo;
Bn([
  I({ attribute: !1 })
], be.prototype, "result");
Bn([
  I({ attribute: !1 })
], be.prototype, "keys");
Bn([
  I({ attribute: !1 })
], be.prototype, "labels");
Bn([
  I({ type: Number })
], be.prototype, "cursor");
Bn([
  C()
], be.prototype, "loaded");
Bn([
  C()
], be.prototype, "failed");
Nt("yaac-trend", be);
function gl(i) {
  return i.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function Qi(i, t) {
  const e = new Set(t);
  if (!e.has(i)) return i;
  for (let n = 2; ; n++) if (!e.has(`${i}_${n}`)) return `${i}_${n}`;
}
function Ur(i, t) {
  const e = structuredClone(i);
  return e.id = Qi(`${i.id}_copy`, t), e.name = l("{name} (copy)", { name: i.name || i.id }), e.rev = 0, e.enabled = !1, e;
}
const to = "yaac-plan";
function df(i, t) {
  const e = new Map(t.map((r) => [r.id, r])), n = [], s = /* @__PURE__ */ new Set(), o = (r) => {
    for (const a of r) {
      if (!Dt(a.type)) continue;
      const c = a.type.slice(Le.length), h = e.get(c);
      !h || s.has(c) || (s.add(c), o(h.blocks), n.push(h));
    }
  };
  return o(i), n;
}
function uf(i, t = []) {
  const { rev: e, enabled: n, ...s } = structuredClone(i);
  s.blocks = Yo(s.blocks);
  const o = df(i.blocks, t).map(({ id: r, name: a, desc: c, inputs: h, outputs: u, blocks: d, wires: p }) => ({ id: r, name: a, desc: c, inputs: h, outputs: u, blocks: Yo(d), wires: p }));
  return JSON.stringify({ kind: to, plan: s, ...o.length ? { types: o } : {} }, null, 2);
}
function pf(i) {
  try {
    const t = JSON.parse(i);
    return (t == null ? void 0 : t.kind) !== to || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, blocks: Di(e.blocks), desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function Wr(i, t) {
  const e = (n) => JSON.stringify([n.inputs, n.outputs, n.blocks, n.wires]);
  return e(i) === e(t);
}
function ff(i, t, e) {
  const n = (s) => {
    for (const o of s) {
      if (!Dt(o.type)) continue;
      const r = e.get(o.type.slice(Le.length));
      r && (o.type = Ze(r));
    }
  };
  n(i.blocks);
  for (const s of t)
    n(s.blocks), s.id = e.get(s.id) ?? s.id;
}
function mf(i) {
  return `yaac_${gl(i.id)}.json`;
}
function yf(i, t) {
  let e;
  try {
    e = JSON.parse(i);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const n = e, s = n && typeof n == "object" && n.kind === to ? n.plan : n;
  if (!s || typeof s != "object" || !Array.isArray(s.blocks) || !Array.isArray(s.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = gl(typeof s.id == "string" && s.id ? s.id : String(s.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 3 },
    ...s,
    blocks: Di(s.blocks),
    id: Qi(o, t),
    name: typeof s.name == "string" ? s.name : o,
    rev: 0,
    enabled: !1
  };
}
function gf(i) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const n of i) {
    const s = String(((e = n.params) == null ? void 0 : e.entity_id) ?? "").trim();
    s.includes(".") && (t.get(s) ?? t.set(s, []).get(s)).push(n.id);
  }
  return t;
}
const vf = (i) => i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function vl(i) {
  return [...i.message ?? [], i.exception ?? ""].join(`
`);
}
function bf(i, t) {
  const e = gf(t);
  if (!e.size) return [];
  const n = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${vf(o)}(?![\\w])`)]), s = [];
  for (const o of i) {
    const r = vl(o), a = n.filter(([, c]) => c.test(r)).map(([c]) => c);
    a.length && s.push({ entry: o, entities: a, blocks: [...new Set(a.flatMap((c) => e.get(c)))] });
  }
  return s.sort((o, r) => r.entry.timestamp - o.entry.timestamp);
}
function wf(i, t) {
  return i.filter((e) => e.entry.timestamp > t).length;
}
function xf(i) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const n of i) {
    const s = n.entry.level.toUpperCase();
    (!e || t.indexOf(s) < t.indexOf(e)) && (e = s);
  }
  return e;
}
const kf = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error"], bl = 2e3;
function ms(i, t, e = bl) {
  if (!t.length) return i;
  const n = /* @__PURE__ */ new Map();
  for (const o of i) n.set(o.seq, o);
  for (const o of t) n.set(o.seq, o);
  const s = [...n.values()].sort((o, r) => o.seq - r.seq);
  return s.length > e ? s.slice(s.length - e) : s;
}
const $f = { plan: "", entity: "", kinds: [] };
function Sf(i, t) {
  const e = new Set(t.kinds), n = [];
  for (let s = i.length - 1; s >= 0; s--) {
    const o = i[s];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || n.push(o);
  }
  return n;
}
function Mf(i) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const n of i)
    n.plan && t.add(n.plan), n.entity && e.add(n.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class Ef {
  constructor(t = bl) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = ms([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = ms(this.held, t.entries, this.max) : this.entries = ms(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = ms(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function Af(i) {
  return i.kind === "write_failed" || i.kind === "block_error" || i.kind === "plan" && i.text.startsWith("error") ? "error" : i.kind === "write_blocked" || i.kind === "plan" && i.text.startsWith("fallback") ? "warning" : "";
}
function ie(i) {
  return i == null ? "–" : typeof i == "boolean" ? l(i ? "on" : "off") : String(typeof i == "number" ? Math.round(i * 1e3) / 1e3 : i);
}
function Of(i) {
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
    case "net_in":
      return l("message to {id}", { id: n });
    case "poll":
      return l("poll of {id}", { id: n });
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
function Vr(i) {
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
function Fr(i) {
  const t = i.indexOf(":"), e = t < 0 ? i : i.slice(0, t), n = t < 0 ? "" : i.slice(t + 1).trim(), o = {
    started: l("started"),
    stopped: l("stopped"),
    deleted: l("deleted"),
    promoted: l("now the last working version"),
    error: l("stopped with an error"),
    fallback: l("runs its last working version"),
    "sheet off": l("sheet switched off"),
    "sheet on": l("sheet switched on")
  }[e] ?? e;
  return n ? `${o}: ${n}` : o;
}
function _f(i) {
  const t = `${ie(i.old)} → ${ie(i.new)}`, e = i.block ? i.port ? `${i.block}.${i.port}` : i.block : "";
  switch (i.kind) {
    case "write":
      return l("{entity}: {change}", { entity: i.entity, change: t });
    case "write_blocked":
      return l("{entity}: {value} not written (write protection)", { entity: i.entity, value: ie(i.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: i.entity, value: ie(i.new), error: i.text });
    case "hand":
      return i.new === null || i.new === void 0 ? l("{target}: manual mode off", { target: e }) : l("{target}: manual {value}", { target: e, value: ie(i.new) });
    case "force":
      return i.new === null || i.new === void 0 ? l("{target}: released", { target: e }) : l("{target}: forced to {value}", { target: e, value: ie(i.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: e, what: i.text, rev: ie(i.new) });
    case "plan":
      return i.new !== null && i.new !== void 0 ? `${Fr(i.text)} (rev ${ie(i.new)})` : Fr(i.text);
    case "save":
      return i.text === "type" ? l("block type {id} saved (rev {rev})", { id: i.block, rev: ie(i.new) }) : l("saved (rev {rev})", { rev: ie(i.new) });
    case "block_error":
      return l("{target}: {error}", { target: e, error: i.text });
    default:
      return i.text;
  }
}
function qr(i) {
  return i.plan ? { plan: i.plan, block: i.block ? i.block.split("/")[0] : "" } : null;
}
function ks(i) {
  const t = i.trim();
  return t === pe ? "" : t;
}
function Bs(i) {
  var t;
  return ((t = i.group) == null ? void 0 : t.trim()) || pe;
}
function Kr(i, t) {
  return Bs(i) === (t.trim() || pe) ? null : ks(t);
}
function Cf(i, t, e) {
  return !e.trim() || Bs({ group: e }) === t ? [] : i.filter((n) => Bs(n) === t).map((n) => n.id);
}
function Gr(i) {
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
    ].filter((a, c, h) => a !== null || c > 0 && h[c - 1] !== null);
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
  if (i.kind === "sheet") {
    const { sheet: n, shown: s, editable: o, toggle: r, empty: a, last: c } = i;
    return [
      { action: "open", label: "Show", disabled: s },
      { action: "rename", label: "Rename", disabled: !o },
      n.enabled === !1 ? { action: "sheet-on", label: "Switch sheet on", disabled: !r } : { action: "sheet-off", label: "Switch sheet off", disabled: !r },
      null,
      { action: "delete", label: "Delete empty sheet", danger: !0, disabled: !o || !a || c }
    ];
  }
  return i.kind === "group" ? [
    { action: "new", label: "New plan in this group" },
    { action: "rename-group", label: "Rename group", disabled: i.group === pe }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
const $s = ["auto", "light", "dark"], wl = "yaac-theme";
function Tf(i, t, e) {
  return i !== "auto" ? i : t ?? e ? "dark" : "light";
}
function Pf(i) {
  return $s[($s.indexOf(i) + 1) % $s.length];
}
function Nf() {
  try {
    const i = localStorage.getItem(wl);
    return $s.includes(i) ? i : "auto";
  } catch {
    return "auto";
  }
}
function Bf(i) {
  try {
    localStorage.setItem(wl, i);
  } catch {
  }
}
const zf = Vt`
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
`, Rf = "0.20.0";
var Lf = Object.defineProperty, Q = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, r; o >= 0; o--)
    (r = i[o]) && (s = r(t, e, s) || s);
  return s && Lf(t, e, s), s;
};
const fi = (i) => {
  var t;
  return !!((t = window.matchMedia) != null && t.call(window, i).matches);
}, Un = "\0new", Df = /* @__PURE__ */ new Set(), mi = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function ys(i) {
  return i ? i.status === "fallback" && i.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: i.fallback_rev })}
${Rt(i.error ?? "")}` : Rt(i.error ?? "") : "";
}
const Xr = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, yo = class yo extends Ut {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = Nf(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simStart = uu(localStorage.getItem("yaac-simstart")), this.starting = null, this.simPending = null, this.onlinePending = null, this.btLimit = Ed(localStorage.getItem("yaac-btlimit")), this.btScenario = "", this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.layout = dr(window.innerWidth, window.innerHeight), this.navDrawer = !1, this.libDrawer = !1, this.toolMenu = null, this.locked = $u(localStorage.getItem("yaac-lock"), fi("(pointer: coarse)"), fi("(any-pointer: fine)")), this.resizer = new ResizeObserver(() => this.measure()), this.onViewport = () => this.style.setProperty("--yaac-kb", `${ku(window.innerHeight, window.visualViewport)}px`), this.navPress = null, this.dropSheet = "", this.navCtx = null, this.refCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = $f, this.evVersion = 0, this.tail = new Ef(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate(), this.navDown = (e) => {
      var o, r, a;
      if (e.pointerType !== "touch" || (r = (o = e.target).closest) != null && r.call(o, "input")) return;
      const n = e.target, s = { timer: 0, x: e.clientX, y: e.clientY, fired: !1 };
      s.timer = window.setTimeout(() => {
        var c;
        this.navPress === s && (s.fired = !0, (c = navigator.vibrate) == null || c.call(navigator, 15), n.dispatchEvent(new MouseEvent("contextmenu", { bubbles: !0, composed: !0, cancelable: !0, clientX: s.x, clientY: s.y })));
      }, al), clearTimeout((a = this.navPress) == null ? void 0 : a.timer), this.navPress = s;
    }, this.navMove = (e) => {
      const n = this.navPress;
      n && !n.fired && Ts({ x: n.x, y: n.y }, { x: e.clientX, y: e.clientY }) && (clearTimeout(n.timer), this.navPress = null);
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
    const t = dr(this.clientWidth, this.clientHeight);
    (t.size !== this.layout.size || t.short !== this.layout.short || t.drawers !== this.layout.drawers) && (this.layout = t), t.drawers || (this.navDrawer = this.libDrawer = !1);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), clearInterval(this.logTimer), this.stopEvents(), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia), this.resizer.disconnect(), (e = window.visualViewport) == null || e.removeEventListener("resize", this.onViewport);
  }
  willUpdate(t) {
    var e, n, s, o;
    this.hass && Bl(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new rc(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", Tf(this.themeMode, (s = (n = this.hass) == null ? void 0 : n.themes) == null ? void 0 : s.darkMode, !!((o = this.media) != null && o.matches))), this.setAttribute("layout", this.layout.size), this.toggleAttribute("short", this.layout.short), this.toggleAttribute("drawers", this.layout.drawers);
  }
  /** The edit lock is offered on small layouts and touch screens only (a desktop never sees it). */
  get lockable() {
    return this.layout.size !== "full" || fi("(pointer: coarse)");
  }
  toggleLock() {
    this.locked = !this.locked, localStorage.setItem("yaac-lock", this.locked ? "1" : "0"), this.notify(this.locked ? l("View only: tap shows, drag pans") : l("Editing unlocked"));
  }
  /** HA menu button (opens the HA sidebar on a phone); a plain button if HA's element is not loaded. */
  renderMenuButton() {
    var t;
    return !this.narrow && ((t = this.hass) == null ? void 0 : t.dockedSidebar) !== "always_hidden" ? "" : customElements.get("ha-menu-button") ? g`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>` : g`<button class="hamenu" title=${l("Menu")}
      @click=${() => this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }))}>${tt("menu", 20)}</button>`;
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
      theme: Xr[this.themeMode]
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
    return g`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu tools" role="menu" style="left:${t.x}px;top:${t.y}px;max-height:calc(100dvh - ${t.y + 8}px - var(--yaac-sab))"
        @keydown=${(n) => n.key === "Escape" && e(n)}>
        ${bu(this.toolState()).map(
      (n) => n ? g`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => this.toolAction(n.action)}>${l(n.label)}</button>` : g`<hr />`
    )}
      </div>`;
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = ko(this.catalog);
    for (const n of this.catalog) (t = this.editor) == null || t.model.catalog.set(n.type, n);
    (e = this.editor) == null || e.syncStale(), this.snippets = qs(this.snippets);
  }
  toggleTheme() {
    this.themeMode = Pf(this.themeMode), Bf(this.themeMode);
  }
  async init() {
    try {
      this.catalog = ko(await this.api.catalog()), this.loadCodePolicy(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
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
      this.snippets = qs(await this.api.snippets());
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
    this.catalog = Eh(this.catalog, this.blockTypes);
    const t = (e = this.editor) == null ? void 0 : e.model.catalog;
    if (t) {
      for (const n of [...t.keys()]) Dt(n) && t.delete(n);
      for (const n of this.catalog) Dt(n.type) && t.set(n.type, n);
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
    const o = Lp(t.model, e, n, (s == null ? void 0 : s.id) ?? Dp(n, this.snippets.map((a) => a.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = qs(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: n }));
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
    const s = e.map((r) => n.model.block(r)).filter((r) => r !== void 0), o = qh(s, n.model.catalog);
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
  /** Click on a reference target label: open the counterpart (another sheet or plan); with
   * several senders or targets a menu at the click position lists them all. */
  async jumpRef(t, e, n) {
    const s = this.editor, o = s ? yc(s.refs, s.model.plan, t) : [];
    if (!s || !o.length) return this.notify(l("No counterpart for this reference"), "error");
    if (o.length > 1) {
      const r = e ?? window.innerWidth / 2, a = n ?? window.innerHeight / 3, c = (o.length + 1) * 32 + 20;
      this.refCtx = {
        x: Math.max(4, Math.min(r, window.innerWidth - 264)),
        y: a + c > this.viewBottom() - 8 ? Math.max(8, a - c) : a,
        entries: o
      };
      return;
    }
    await this.jumpTo(o[0]);
  }
  async jumpTo(t) {
    this.refCtx = null;
    const e = this.editor;
    if (e) {
      if (t.plan_id !== e.model.plan.id && e.history.dirty && !this.live)
        return this.notify(l("Unsaved changes: save first"), "error");
      await this.gotoSheet(t.plan_id, t.sheet, t.block_id);
    }
  }
  renderRefMenu() {
    const t = this.refCtx;
    if (!t) return "";
    const e = (n) => {
      n.preventDefault(), this.refCtx = null;
    };
    return g`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" aria-label=${l("Jump to")} style="left:${t.x}px;top:${t.y}px"
        @keydown=${(n) => n.key === "Escape" && e(n)}>
        <div class="ctxhead">${l("Jump to")}</div>
        ${t.entries.map(
      (n) => g`<button role="menuitem" class=${n.current ? "cur" : ""} @click=${() => void this.jumpTo(n)}>${n.label}</button>`
    )}
      </div>`;
  }
  setEditor(t) {
    var e;
    this.typeEdit = null, this.closeRevision(), this.stopLive(), (e = this.unsub) == null || e.call(this), this.dialog = null, t.serverRefs = this.refs;
    try {
      t.history.persist(new Pl(t.model.plan.id, localStorage));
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
    this.setEditor(new Se(e, He(this.catalog))), this.notify(""), n && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var n;
    (n = this.editor) != null && n.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new Se(t, He(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(Ur(t.model.toJSON(), this.plans.map((e) => e.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([uf(t, this.blockTypes)], { type: "application/json" })), n = document.createElement("a");
    n.href = e, n.download = mf(t), n.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var n;
      const e = (n = t.files) == null ? void 0 : n[0];
      if (e)
        try {
          const s = await e.text(), o = yf(s, this.plans.map((u) => u.id)), r = pf(s), a = await this.importTypes(o, r), c = Jo(o.blocks, r), h = a ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: a }) : l("“{name}” imported – save to create it", { name: o.name });
          this.loadUnsaved(o, c.length ? `${h}. ${l("Contains Python code blocks ({ids}) – read their code before you enable the plan.", { ids: c.join(", ") })}` : h);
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
      const c = n.get(a.id), h = this.blockTypes.find((u) => u.id.startsWith(`${a.id}_`) && /^\d+$/.test(u.id.slice(a.id.length + 1)) && Wr(u, a));
      if (!c) r.push(a);
      else {
        if (Wr(c, a)) continue;
        if (h) o.set(a.id, h.id);
        else {
          const u = Qi(a.id, s);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: a.name, id: a.id, copy: u })
          ) && (s.add(u), o.set(a.id, u), r.push(a));
        }
      }
    }
    ff(t, e, o);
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
    const e = `plan_${Date.now().toString(36)}`, n = ha(e, l("New plan"));
    t && (n.group = t), this.setEditor(new Se(n, He(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t) {
      if (this.typeEdit) return this.saveTypeSheet();
      try {
        const e = t.model.toJSON(), n = await this.api.savePlan(e, e.rev);
        t.model.plan.rev = n.rev, t.model.plan.enabled = n.enabled, Ch(t.model.plan, n.plan), t.history.markSaved();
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
        const s = new Se(n.plan, He(this.catalog));
        s.serverRefs = this.refs;
        const o = s.onChange(() => this.requestUpdate(), !1);
        this.revView = { info: n, editor: s, changes: wp(n.plan, e.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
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
        e.history.markSaved(), this.setEditor(new Se(o.plan, He(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: t, next: o.rev }));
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
        (n = this.editor) == null || n.history.markSaved(), await this.refresh(), this.setEditor(new Se(s.plan, He(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: s.name || t.id, rev: s.rev }));
      } catch (s) {
        this.fail(s);
      }
  }
  /** Banner of a shown revision: read only, what differs from the current plan, restore and close. */
  renderRevBar() {
    const t = this.revView;
    if (!t) return "";
    const e = t.info;
    return g`<div class="crumbs revbar">
      <b>${l("Revision {rev} — read only", { rev: e.rev })}</b>
      <span class="ro">${Ns(e.ts)}${e.user ? ` · ${e.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${xp(t.changes)}</span>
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
    this.setEditor(new Se(fl(e), He(this.catalog))), this.typeEdit = e;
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
    const { type: n, problems: s } = Np(t.model.plan, t.model.catalog, e);
    if (s.length) return this.notify(s.join(" · "), "error");
    try {
      let r;
      try {
        r = await this.api.saveType(n, e.rev);
      } catch (c) {
        if (!(c instanceof gn) || c.code !== "type_impact" || !c.impact) throw c;
        const h = Bp(c.impact, (d) => this.planName(d)), u = `${l("This change breaks:")}
${h}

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
    const { type: s, problems: o } = Mr(n.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(s, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: r, id: a } = Cp(n.model, t, s);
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
      const s = await this.api.getPlan(n), o = bc(s, t.filter((r) => r.plan_id === n));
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
    const n = new Is(), s = {};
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
    const t = fu(this.simStart, Date.now() / 1e3);
    return "error" in t ? (this.notify(t.error, "error"), null) : t.start;
  }
  setSimStart(t) {
    this.simStart = { ...this.simStart, ...t }, localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }
  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  async openSim(t, e) {
    var u, d;
    const n = new du(), s = {}, o = this.sim;
    this.simPending = s, this.starting = "sim";
    const r = e === "now" ? pu(this.simStart, this.planRunning(t)) : "fresh", a = di(t.model.plan, this.simStart.scenario), c = { plan: t.model.plan, start: e, states: r, speed: 1, playing: !0, ...a ? { scenario: a } : {} }, h = (p) => {
      var b, v, w, k;
      const m = (b = n.info) == null ? void 0 : b.error, y = ((v = n.info) == null ? void 0 : v.block_errors) ?? 0;
      if (n.apply(p), this.sim !== n) return;
      this.liveVersion = n.version, this.requestUpdate();
      const f = (w = n.info) == null ? void 0 : w.last_block_error;
      p.ended ? (this.stopLive(), this.notify(p.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : (k = n.info) != null && k.error && !m ? this.notify(`${l("Simulation stopped with an error")}: ${Rt(n.info.error)}`, "error") : !y && f && this.notify(Gi(f), "error");
    };
    try {
      let p;
      try {
        p = await this.api.subscribeSim(c, h);
      } catch (y) {
        if (!(y instanceof gn && y.code === "too_many_sessions" && o && this.sim === o)) throw y;
        if ((u = this.simUnsub) == null || u.call(this), this.simUnsub = void 0, this.simPending !== s) return;
        p = await this.api.subscribeSim(c, h);
      }
      const m = this.backtest || this.live && this.live !== (o == null ? void 0 : o.live);
      if (this.simPending !== s || this.editor !== t || m) return p();
      (d = this.simUnsub) == null || d.call(this), this.simUnsub = p, this.sim = n, clearInterval(this.simAlive), this.simAlive = setInterval(() => {
        const y = this.sim;
        y && lu(y, document.visibilityState === "visible") && this.api.simControl(y.session, { action: "keepalive" }).catch(() => {
        });
      }, au), this.live = n.live, this.drill = [], this.liveVersion = n.version, n.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: n.missing.join(", ") }), "error");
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
    const s = this.editor, o = s ? mn(s.model.plan) : [];
    if (!o.length) return "";
    const r = s ? di(s.model.plan, t) : "";
    return g`<select title=${l("Scenario: hand changes applied at their time after the start")} ?disabled=${n}
      @change=${(a) => e(a.target.value)}>
      <option value="" ?selected=${!r}>${l("Scenario: none")}</option>
      ${o.map((a) => g`<option value=${a.name} title=${cl(a)} ?selected=${a.name === r}>${l("Scenario: {name}", { name: a.name })}</option>`)}
    </select>`;
  }
  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  async saveScenario(t) {
    const e = this.editor, n = this.sim;
    if (!(!e || !(n != null && n.session)))
      try {
        const s = await this.api.simScenario(n.session);
        if (this.editor !== e) return;
        e.setScenarios(pp(mn(e.model.plan), t, s.overrides)), this.closeDialog(), this.requestUpdate(), s.full ? this.notify(l("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name: t, n: s.overrides.length }), "error") : this.notify(l("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name: t, n: s.overrides.length }));
      } catch (s) {
        this.fail(s);
      }
  }
  deleteScenario(t) {
    const e = this.editor;
    e && (e.setScenarios(fp(mn(e.model.plan), t)), this.requestUpdate());
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const t = this.editor;
    if (!t) return "";
    const e = Object.entries(ki(t.model.plan)), n = e.length, s = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...e.map(([o, r]) => `${o}: ${Gd(r)}`)];
    return g`<button class=${n ? "on" : ""} title=${s.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${n ? ` (${n})` : ""}</button>`;
  }
  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  simNotes(t) {
    const e = t.stillMissing(), n = Object.entries(t.assumed), s = [l("Inputs not fed from Home Assistant:"), ...n.map(([o, r]) => `${o}: ${cr(r)}`)].join(`
`);
    return g`${e.length ? g`<span class="chip warn" title=${l("Click an input to set its value")}>${tt("warning", 12)} ${l("No start value: {ids}", { ids: e.join(", ") })}</span>` : ""}
    ${n.length ? g`<span class="chip" title=${s}>${l("Assumed inputs: {n}", { n: n.length })}</span>` : ""}
    ${t.pastHistory && t.historyEnd !== null ? g`<span class="chip warn" title=${l("The recorded history ends at {time}: the inputs hold their last value since", { time: Si(t.historyEnd) })}>${l("History over")}</span>` : ""}`;
  }
  /** Block states at the start: fresh or taken over from the running plan (start from now only). */
  statesSelect() {
    const t = this.editor, e = !!t && this.simStart.from === "now" && this.planRunning(t), n = l("Block states (timers, counters, latches, ...) at the start: fresh, or where the running plan is now"), s = e && this.simStart.states === "live";
    return g`<select title=${e ? n : `${n}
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
    return g`<div class="sim-bar">
      ${e.playing ? g`<button title=${l("Pause")} ?disabled=${n} @click=${() => this.simControl({ action: "pause" })}>${tt("pause", 14)}</button>` : g`<button title=${l("Play")} ?disabled=${n} @click=${() => this.simControl({ action: "play" })}>${tt("play", 14)}</button>`}
      <button title=${l("Step: to the next timer or input change")} ?disabled=${n} @click=${() => this.simControl({ action: "step" })}>${tt("step", 14)}</button>
      <span class="sep"></span>
      ${eu.map(
      (s) => g`<button class=${e.speed === s ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: s })}
          @click=${() => this.simControl({ action: "speed", speed: s })}>${s}×</button>`
    )}
      <span class="sep"></span>
      ${nu.map(
      (s) => g`<button title=${l("Jump ahead (clicks while a jump runs add up)")} ?disabled=${n || !iu(e)} @click=${() => this.simControl({ action: "jump", seconds: s.s })}>${l(s.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${Si(e.now)}</span>
      <span class="muted">${t.elapsed()}</span>
      ${e.target !== null ? g`<span class="muted" title=${l("Simulated time still to run")}>${l("Running…")} ${su(e)}</span>` : ""}
      ${e.slow ? g`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${e.done && !e.error ? g`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${e.error ? g`<span class="chip warn" title=${Rt(e.error)}>${tt("warning", 12)} ${l("Error")}</span>` : ""}
      ${((s) => s ? g`<span class="chip warn" title=${s.title}>${tt("warning", 12)} ${s.label}</span>` : "")(ru(e))}
      ${this.simNotes(t)}
      ${e.overrides_full ? g`<span class="chip warn" title=${l("A scenario saved from this simulation misses the later hand changes")}>${l("Only the first 1000 hand changes recorded")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${l("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => this.dialog = { kind: "scenarios" }}>${l("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(s) => {
      const o = s.target.value;
      this.setSimStart(o === "history" && !this.simStart.at ? { from: o, at: ri(Date.now() / 1e3 - 86400) } : { from: o });
    }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history" ? g`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${ri(Date.now() / 1e3 - xn)} max=${ri(Date.now() / 1e3)} @change=${(s) => this.setSimStart({ at: s.target.value })} />` : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (s) => this.setSimStart({ scenario: s }))}
      <button title=${l("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${l("Restart")}</button>
      ${this.simStarting ? g`<span class="muted">${l("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${cu(e)}>${l("Writes")}: ${t.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${tt("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(t = ((e) => (e = this.backtest) == null ? void 0 : e.range)() ?? "24 h") {
    var c;
    const n = this.editor;
    if (!n) return;
    this.live && this.stopLive(), this.closeRevision();
    const s = ((c = ar.find((h) => h.id === t)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), r = this.backtest, a = { range: t, loading: !0, keys: (r == null ? void 0 : r.keys) ?? [], cursor: o, result: r == null ? void 0 : r.result };
    this.backtest = a, this.dialog = null;
    try {
      const h = n.model.plan, u = di(h, this.btScenario), d = await this.api.replay({ plan: h, t0: o - s, t1: o, points: 1500, max_seconds: this.btLimit, ...u ? { scenario: u } : {} });
      if (this.backtest !== a || this.editor !== n) return;
      const p = a.keys.length ? a.keys.filter((y) => y in d.series) : Pd(h, d);
      this.backtest = { ...a, loading: !1, result: d, keys: p, live: lr(d, o) }, this.liveVersion++;
      const m = ou(d);
      d.error ? this.notify(`${l("Backtest stopped with an error")}: ${Rt(d.error)}`, "error") : d.truncated && d.t_end ? this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(d.t_end), s: this.btLimit }), "error") : m && this.notify(m, "error");
    } catch (h) {
      this.backtest === a && (this.backtest = { ...a, loading: !1 }), this.fail(h);
    }
  }
  setLimit(t) {
    this.btLimit = t, localStorage.setItem("yaac-btlimit", String(t));
  }
  setCursor(t) {
    const e = this.backtest;
    e != null && e.result && (this.backtest = { ...e, cursor: t, live: lr(e.result, t) }, this.liveVersion++);
  }
  pickPort(t, e, n) {
    const s = this.backtest, o = this.editor;
    if (!(s != null && s.result) || !o) return;
    const r = Nd(o.model.plan, t, e, n);
    if (!(r in s.result.series)) return this.notify(l("No values recorded for {key}", { key: r }), "error");
    if (!nl(s.result.series[r]) && !s.keys.includes(r))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: r }));
    this.backtest = { ...s, keys: Bd(s.keys, r) };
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
    for (const [r, a] of Object.entries((e == null ? void 0 : e.assumed) ?? {})) n.push(`${r}: ${cr(a)}`);
    const o = Object.keys((e == null ? void 0 : e.writes) ?? {}).map((r) => `${r}: ${Ld(e, r)}`).join(" · ");
    return g`<div class="trend">
      <div class="trend-bar">
        ${ar.map(
      (r) => g`<button class=${t.range === r.id ? "on" : ""} ?disabled=${t.loading} @click=${() => this.goBacktest(r.id)}>${r.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${t.loading} @click=${() => this.goBacktest()}>${tt("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${t.loading}
          @change=${(r) => this.setLimit(Number(r.target.value))}>
          ${el.map((r) => g`<option value=${r} ?selected=${r === this.btLimit}>${l("max. {s} s", { s: r })}</option>`)}
        </select>
        ${this.signalButton()}
        ${this.scenarioSelect(this.btScenario, (r) => {
      this.btScenario = r, this.goBacktest();
    }, t.loading)}
        ${t.loading ? g`<span class="muted">${l("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${e ? g`<span class="muted" title=${l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${o || "–"}</span>` : ""}
        ${n.length ? g`<span class="chip warn" title=${n.join(`
`)}>${tt("warning", 12)} ${n.length}</span>` : ""}
      </div>
      <yaac-trend .result=${e} .keys=${t.keys} .labels=${this.trendLabels(t.keys)} .cursor=${t.cursor}
        @yaac-cursor=${(r) => this.setCursor(r.detail.t)}></yaac-trend>
    </div>`;
  }
  /** Online: open the inside of instance ``id`` of the shown sheet (read-only, live values). */
  drillInto(t) {
    var u;
    const e = ((u = this.drill.at(-1)) == null ? void 0 : u.editor) ?? this.editor, n = e == null ? void 0 : e.model.block(t);
    if (!this.live || !e || !n || !Dt(n.type)) return;
    const s = this.blockTypes.find((d) => Ze(d.id) === n.type);
    if (!s) return this.notify(l("Block type {id} not found", { id: n.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, r = new Set(e.model.plan.wires.filter((d) => d.to[0] === t).map((d) => d.to[1])), { plan: a, fed: c } = Pp(s, n, r), h = new Se(a, new Map(this.editor.model.catalog));
    this.drill = [...this.drill, { id: o, name: s.name, editor: h, fed: c }], this.updateComplete.then(() => {
      var d;
      return (d = this.canvas) == null ? void 0 : d.fit();
    });
  }
  /** Live state of the shown drill level (recomputed when the live state changes). */
  drillLive() {
    const t = this.drill.at(-1), e = this.live;
    if (!t || !e) return e;
    const n = this.scoped;
    if (n && n.live === e && n.prefix === t.id && n.version === e.version) return n.view;
    const s = t.editor.model.plan.blocks.filter((r) => Dt(r.type)).map((r) => {
      var a;
      return { id: r.id, outputs: ((a = this.blockTypes.find((c) => Ze(c.id) === r.type)) == null ? void 0 : a.outputs) ?? [] };
    }), o = $d(e, t.id, s);
    return this.scoped = { live: e, prefix: t.id, version: e.version, view: o }, o;
  }
  renderCrumbs() {
    if (!this.drill.length) return "";
    const t = this.editor;
    return g`<div class="crumbs">
      <a @click=${() => this.drill = []}>${t.model.plan.name || t.model.plan.id}</a>
      ${this.drill.map((e, n) => g`<span>›</span>${n === this.drill.length - 1 ? g`<b title=${e.id}>${e.id.split("/").at(-1)} (${e.name})</b>` : g`<a title=${e.id} @click=${() => this.drill = this.drill.slice(0, n + 1)}>${e.id.split("/").at(-1)} (${e.name})</a>`}`)}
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
          const h = await this.api.simSet(r.session, hu((o = s.model.block(t)) == null ? void 0 : o.type, t, e, n));
          r.setInfo(h.sim), a = h.forces;
        } else a = await this.api.force(s.model.plan.id, t, e, n);
        const c = this.live;
        if (!c) return;
        c.apply({ forces: a, removed: { forces: [...c.forces.keys()].filter((h) => !(h in a)) } }), this.liveVersion = c.version;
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
        const c = await this.api.hand(s.model.plan.id, t, e, n), h = s.model.block(t);
        if (s.model.plan.rev = c.rev, h) {
          const u = { ...h.hand };
          c.hand ? u[e] = c.hand : delete u[e], Object.keys(u).length ? h.hand = u : delete h.hand;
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
    var a, c, h, u, d, p, m;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "history")
      return g`<yaac-history-dialog .api=${this.api} .planId=${t.model.plan.id} .planName=${t.model.plan.name}
        .viewing=${((a = this.revView) == null ? void 0 : a.info.rev) ?? 0}
        @close=${() => this.closeDialog()}
        @show=${(y) => void this.showRevision(y.detail.rev)}
        @restore=${(y) => void this.restoreRevision(y.detail.rev)}></yaac-history-dialog>`;
    if (e.kind === "refRename")
      return g`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(y) => {
        const f = y.detail.map((b) => ({ plan_id: b.plan_id, block_id: b.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, f), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "signals")
      return g`<yaac-signal-dialog .inputs=${Wd(t.model.plan, t.model.catalog)} .signals=${ki(t.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(y) => this.applySignals(y.detail)}></yaac-signal-dialog>`;
    if (e.kind === "scenarios")
      return g`<yaac-scenario-dialog .scenarios=${mn(t.model.plan)} ?canSave=${!!((c = this.sim) != null && c.session) && !this.sim.ended}
        @close=${() => this.closeDialog()}
        @save=${(y) => void this.saveScenario(y.detail.name)}
        @delete=${(y) => this.deleteScenario(y.detail.name)}></yaac-scenario-dialog>`;
    if (e.kind === "plan")
      return g`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((y) => y.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((y) => y.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(y) => {
        const { sheetsOn: f, ...b } = y.detail;
        t.setPlanSettings(b), t.setSheetsOn(f), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const y = t.model.block(e.frame), f = ((y == null ? void 0 : y.comment) ?? "").split(/\r?\n/)[0].trim();
      return g`<yaac-type-dialog mode="area" .typeName=${f} .taken=${this.blockTypes.map((b) => b.id)}
        .problems=${(b) => Mr(t.model, e.frame, b).problems}
        @close=${() => this.closeDialog()}
        @apply=${(b) => this.saveAreaAsType(e.frame, b.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const y = this.blockTypes.find((f) => f.id === e.id);
      return y ? g`<yaac-type-dialog mode="edit" .typeId=${y.id} .typeName=${y.name} .desc=${y.desc ?? ""}
        .usedBy=${[...(((h = y.used_by) == null ? void 0 : h.plans) ?? []).map((f) => this.planName(f)), ...((u = y.used_by) == null ? void 0 : u.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(f) => this.setTypeMeta(y.id, f.detail)}></yaac-type-dialog>` : "";
    }
    const n = t.model.block(e.id), s = n && X(t.model.catalog, n);
    if (!n || !s) return "";
    const o = new Set(t.model.plan.wires.filter((y) => y.to[0] === n.id).map((y) => y.to[1])), r = {};
    if (this.live)
      for (const y of t.model.plan.wires.filter((f) => f.to[0] === n.id)) {
        const f = this.live.value(y.from[0], y.from[1]);
        typeof f == "number" && (r[y.to[1]] = f);
      }
    return g`<yaac-block-dialog .block=${n} .refNames=${wc(t.refs)} .entry=${s} .wired=${o} .states=${((d = this.hass) == null ? void 0 : d.states) ?? {}} .baseUrl=${((m = (p = this.hass) == null ? void 0 : p.hassUrl) == null ? void 0 : m.call(p, "")) ?? ""} .liveInputs=${r}
      .codePolicy=${this.codePolicy} .codeCheck=${(y) => this.api.codeCheck(y)}
      .idError=${this.live ? void 0 : (y) => La(t.model, n.id, y)}
      ?typeActions=${!this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: n.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(n.type.slice(Le.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(y) => {
      var k;
      const f = String(n.params.name ?? ""), b = String(((k = y.detail.params) == null ? void 0 : k.name) ?? f), v = b !== f ? gc(t.refs, t.model.plan, n.id, f) : [];
      if (v.length) {
        this.dialog = { kind: "refRename", id: n.id, patch: y.detail, from: f, to: b, links: v };
        return;
      }
      const w = t.updateBlock(n.id, y.detail, [], y.detail.portMap);
      this.closeDialog(), w && this.live && this.tuneBlock(n.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav(t = !1) {
    const e = this.editor, n = e == null ? void 0 : e.model.plan.id, s = [...this.plans];
    if (e && !this.typeEdit && !s.some((c) => c.id === n) && s.push({ id: n, name: `${e.model.plan.name} (${l("new")})`, group: e.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen && !t)
      return g`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const o = !!this.live, r = s.find((c) => c.id === this.dragPlan), a = (c) => ({
      kind: "plan",
      plan: c,
      current: c.id === n,
      saved: this.plans.some((h) => h.id === c.id),
      online: o
    });
    return g`<nav class="nav ${t ? "drawer" : ""}" @contextmenu=${(c) => this.openNavMenu(c, { kind: "empty" })}
        @click=${t ? this.drawerClick : null}>
      <div class="navhead"><span>${l("Plans")}</span>${t ? g`<button class="navbtn" title=${l("Close")} @click=${() => this.navDrawer = !1}>✕</button>` : g`<button class="navbtn" title=${l("Collapse navigator")} @click=${() => this.toggleNav()}>«</button>`}</div>
      <div class="navtree" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp} @pointercancel=${this.navUp}
        @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${fc(s).map(
      (c) => {
        var h;
        return g`<details open class=${this.dropGroup === c.group ? "drop" : ""}
            @dragover=${(u) => {
          !r || Kr(r, c.group) === null || (u.preventDefault(), u.dataTransfer.dropEffect = "move", this.dropGroup = c.group);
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
          const d = u.id === n, p = d ? e.sheets : Qt(u), m = (d ? e.model.plan.name : u.name) || u.id, y = ((f = this.renaming) == null ? void 0 : f.kind) === "plan" && this.renaming.key === u.id;
          return g`<div class="plan ${d ? "on" : ""} ${this.dragPlan === u.id ? "dragging" : ""}" title=${ys(u) || l(mi[u.status] ?? u.status)}
                draggable=${y || t ? "false" : "true"}
                @dragstart=${(b) => {
            b.dataTransfer.setData("application/x-yaac-plan", u.id), b.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = u.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !d && !y && this.open(u.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: u.id }}
                @contextmenu=${(b) => this.openNavMenu(b, a(u))}>
                <span class="led ${u.status}"></span>${y ? this.renameInput(m, (b) => this.renamePlan(u.id, b)) : m}</div>
              ${p.length > 1 || d ? p.map(
            (b) => g`<div class="sheet ${d && e.sheet === b.id ? "on" : ""} ${ue(b) ? "" : "off"}"
                      title=${ue(b) ? b.name : `${b.name}: ${l("switched off, stopped")}`}
                      @contextmenu=${(v) => this.openNavMenu(v, d ? this.sheetTarget(e, b) : a(u))}
                      @click=${() => this.gotoSheet(u.id, b.id)}>${b.name}${ue(b) ? "" : g`<span class="offb">${l("off")}</span>`}</div>`
          ) : ""}`;
        })}</details>`;
      }
    )}
      ${this.blockTypes.length ? g`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${this.blockTypes.map((c) => {
      var d, p;
      const h = ((d = this.typeEdit) == null ? void 0 : d.id) === c.id, u = ((p = c.used_by) == null ? void 0 : p.plans.length) ?? 0;
      return g`<div class="plan ${h ? "on" : ""}" title=${`${c.desc || c.id}
${u === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: u })}`}
                @click=${() => !h && this.openType(c.id)}
                @contextmenu=${(m) => this.openNavMenu(m, { kind: "type", type: c, current: h })}>
                <span class="led type"></span>${c.name || c.id}</div>`;
    })}</details>` : ""}
      ${this.deleted.length ? g`<details class="deleted">
            <summary>${l("Deleted plans")} (${this.deleted.length})</summary>
            ${this.deleted.map(
      (c) => g`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: c.rev, time: Ns(c.archived) })}${c.by ? ` (${c.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(c)}><span class="led"></span>${c.name}</div>`
    )}</details>` : ""}
      ${r ? g`<div class="newgroup ${this.dropGroup === Un ? "drop" : ""}"
            @dragover=${(c) => {
      c.preventDefault(), this.dropGroup = Un;
    }}
            @dragleave=${() => this.dropGroup === Un && (this.dropGroup = "")}
            @drop=${(c) => {
      c.preventDefault(), this.dropOnGroup(Un);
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
    return g`<input class="ren" .value=${t} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
      @click=${(o) => o.stopPropagation()} @dblclick=${(o) => o.stopPropagation()}
      @keydown=${(o) => {
      o.stopPropagation(), o.key === "Enter" ? s(o.target.value) : o.key === "Escape" && s(null);
    }}
      @blur=${(o) => s(o.target.value)} />`;
  }
  /** Bottom of the usable screen: above the system navigation bar (safe area), like the sheet tabs. */
  viewBottom() {
    var t;
    return window.innerHeight - (((t = this.renderRoot.querySelector(".sab-probe")) == null ? void 0 : t.offsetHeight) ?? 0);
  }
  openNavMenu(t, e) {
    var r, a;
    if ((a = (r = t.target).closest) != null && a.call(r, "input")) return;
    t.preventDefault(), t.stopPropagation();
    const n = Gr(e).length * 32 + 12, s = Math.max(4, Math.min(t.clientX, window.innerWidth - 204)), o = t.clientY + n > this.viewBottom() - 8 ? Math.max(8, t.clientY - n) : t.clientY;
    this.navCtx = { x: s, y: o, target: e };
  }
  renderNavMenu() {
    const t = this.navCtx;
    if (!t) return "";
    const e = (n) => {
      n.preventDefault(), this.navCtx = null;
    };
    return g`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" style="left:${t.x}px;top:${t.y}px"
        @keydown=${(n) => n.key === "Escape" && e(n)}>
        ${Gr(t.target).map(
      (n) => n ? g`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => void this.navAction(n.action, t.target)}>${l(n.label)}</button>` : g`<hr />`
    )}
      </div>`;
  }
  /** Keep the context menu inside the window and focus its first entry; focus a new rename field. */
  updated(t) {
    var a;
    if (t.has("renaming") && this.renaming) {
      const c = this.renderRoot.querySelector(".nav input.ren");
      c == null || c.focus(), c == null || c.select();
    }
    const e = t.has("navCtx") && this.navCtx, n = t.has("refCtx") && this.refCtx;
    if (!e && !n) return;
    const s = this.renderRoot.querySelector(".ctxmenu");
    if (!s) return;
    const o = s.getBoundingClientRect();
    o.right > innerWidth - 4 && (s.style.left = `${Math.max(4, innerWidth - o.width - 4)}px`);
    const r = this.viewBottom();
    o.bottom > r - 4 && (s.style.top = `${Math.max(4, r - o.height - 4)}px`), (a = s.querySelector("button:not([disabled])")) == null || a.focus();
  }
  async navAction(t, e) {
    var r, a;
    if (this.navCtx = null, e.kind === "type") {
      t === "open" ? await this.openType(e.type.id) : t === "settings" ? this.dialog = { kind: "typeSettings", id: e.type.id } : t === "delete" && await this.deleteType(e.type.id);
      return;
    }
    if (e.kind === "sheet") {
      const c = this.editor, h = e.sheet.id;
      if (!c) return;
      if (t === "open")
        c.setSheet(h), this.fitSoon();
      else if (t === "rename") this.renameSheet(c, h);
      else if (t === "sheet-off" || t === "sheet-on") await this.setSheetOn(h, t === "sheet-on");
      else if (t === "delete") {
        const u = c.removeSheet(h);
        u && this.notify(u, "error");
      }
      this.requestUpdate();
      return;
    }
    if (e.kind !== "plan") {
      t === "new" ? this.newPlan(e.kind === "group" ? ks(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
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
          return this.loadUnsaved(Ur(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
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
    const n = Cf(this.plans, t, e), s = this.editor;
    try {
      for (const o of n) await this.setMeta(o, { group: ks(e) });
      s && !this.plans.some((o) => o.id === s.model.plan.id) && Bs(s.model.plan) === t && s.setPlanSettings({ group: ks(e) }), await this.refresh();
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
    if (t === Un) {
      const a = (r = prompt(l("Name of the new group"))) == null ? void 0 : r.trim();
      if (!a) return;
      t = a;
    }
    const s = Kr(n, t);
    if (s !== null)
      try {
        await this.setMeta(e, { group: s }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: n.name || e, group: l(s || pe) }));
      } catch (a) {
        this.fail(a);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? bf(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, n = t.model.plan.id, s = this.logSeen[n] ?? 0, o = wf(e, s), r = xf(o ? e.filter((h) => h.entry.timestamp > s) : e), a = o ? r === "ERROR" || r === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
    return g`<button class="logbtn ${a}" title=${l("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${tt(o ? "warning" : "list")}
        ${o ? g`<span class="n"><span>${o}</span></span>` : e.length ? g`<span>${e.length}</span>` : ""}</button>
      ${this.logOpen ? g`<div class="logpop">
            <header>
              <div class="tabs">
                <button class=${c === "events" ? "on" : ""} @click=${() => this.setLogTab("events")}>${l("Events")}</button>
                <button class=${c === "ha" ? "on" : ""} @click=${() => this.setLogTab("ha")}>${l("Home Assistant log")}${e.length ? ` (${e.length})` : ""}</button>
              </div>
              <span class="sp"></span>
              ${c === "events" ? g`<button title=${this.tail.paused ? l("Show the new entries and follow again") : l("Stop adding new entries to the list")}
                      @click=${() => this.toggleEventPause()}>${this.tail.paused ? l("Resume ({n} new)", { n: this.tail.pending }) : l("Pause")}</button>
                    <button title=${l("Delete all entries of the event log")} @click=${() => void this.clearEventLog()}>${l("Clear")}</button>` : g`<button title=${l("Load the log again")} @click=${() => void this.loadLog()}>${l("Refresh")}</button>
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
    const t = this.evFilter, e = this.tail.entries, { plans: n, entities: s } = Mf(e), o = new Map(this.plans.map((d) => [d.id, d.name || d.id])), r = (d) => o.get(d) ?? d, a = Sf(e, t), c = 300, h = (d) => this.evFilter = { ...t, ...d }, u = (d) => d.target.value;
    return g`<div class="evfilter">
        <select title=${l("Plan")} @change=${(d) => h({ plan: u(d) })}>
          <option value="" ?selected=${!t.plan}>${l("All plans")}</option>
          ${n.map((d) => g`<option value=${d} ?selected=${t.plan === d}>${r(d)}</option>`)}
        </select>
        <select title=${l("Entity")} @change=${(d) => h({ entity: u(d) })}>
          <option value="" ?selected=${!t.entity}>${l("All entities")}</option>
          ${s.map((d) => g`<option value=${d} ?selected=${t.entity === d}>${d}</option>`)}
        </select>
        <select title=${l("Kind")} @change=${(d) => h({ kinds: u(d) ? [u(d)] : [] })}>
          <option value="" ?selected=${!t.kinds.length}>${l("All kinds")}</option>
          ${kf.map((d) => g`<option value=${d} ?selected=${t.kinds[0] === d}>${Vr(d)}</option>`)}
        </select>
      </div>
      ${a.slice(0, c).map((d) => this.renderEvent(d, r))}
      ${a.length > c ? g`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: a.length - c })}</div>` : ""}
      <div class="hint">${e.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const n = Af(t), s = qr(t);
    return g`<div class="logitem ${n}" title=${s != null && s.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${n}">${Vr(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? g`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${_f(t)}${t.trigger ? g`<span class="trg"> ← ${Of(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const n = (s) => {
      const o = [];
      let r = vl(s.entry).trim();
      for (; ; ) {
        let a = -1, c = "";
        for (const h of s.entities) {
          const u = r.indexOf(h);
          u >= 0 && (a < 0 || u < a) && ([a, c] = [u, h]);
        }
        if (a < 0) break;
        o.push(r.slice(0, a), g`<mark>${c}</mark>`), r = r.slice(a + c.length);
      }
      return o.push(r), o;
    };
    return g`${t.map(
      (s) => g`<div class="logitem ${s.entry.timestamp > e ? "new" : ""}" title=${l("Click to select the block")}
          @click=${() => this.showLogBlocks(s)}>
          <div class="meta"><span class="lvl ${s.entry.level.toUpperCase()}">${s.entry.level}</span>
            <span>${this.when(s.entry.timestamp)}</span>${(s.entry.count ?? 1) > 1 ? g`<span>${l("{n}×", { n: s.entry.count ?? 1 })}</span>` : ""}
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
    const e = qr(t);
    if (!e || !this.plans.some((a) => a.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const n = this.editor, s = e.block && (n == null ? void 0 : n.model.plan.id) === e.plan ? n.model.block(e.block) : void 0;
    !n || !s || (n.setSheet(Kt(n.model.plan, s)), n.selection.set([s.id]), (r = this.canvas) == null || r.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((n) => n.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, n = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !n) return;
    const s = Kt(e.model.plan, n);
    e.setSheet(s), e.selection.set(t.blocks.filter((r) => {
      const a = e.model.block(r);
      return !!a && Kt(e.model.plan, a) === s;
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
    for (const r of t.model.plan.blocks) n.set(Kt(t.model.plan, r), (n.get(Kt(t.model.plan, r)) ?? 0) + 1);
    const s = !e && !this.starting, o = t === this.editor;
    return g`<div class="tabs" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp}
        @pointercancel=${this.navUp} @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${t.sheets.map((r, a) => {
      const c = dc(t.model.plan, r.id, t.sheet === r.id, s), h = s ? l("Click: show · double-click: rename · right-click: menu") : r.name;
      return g`<div class="tab ${t.sheet === r.id ? "on" : ""} ${this.dropSheet === r.id ? "drop" : ""} ${ue(r) ? "" : "off"}"
          title=${ue(r) ? h : `${h}
${l("Switched off: the blocks do not run")}`}
          @click=${() => {
        t.setSheet(r.id), this.fitSoon();
      }}
          @contextmenu=${(u) => o && this.openNavMenu(u, this.sheetTarget(t, r))}
          @dblclick=${() => s && this.renameSheet(t, r.id)}>
          ${r.name}${ue(r) ? "" : g`<span class="offb">${l("off")}</span>`}<span class="n">${n.get(r.id) ?? 0}</span>
          ${c.move ? g`<span class="tb" title=${l("Move left")} @click=${(u) => this.sheetOp(u, () => a > 0 && t.moveSheet(r.id, -1))}>‹</span>
                <span class="tb" title=${l("Move right")} @click=${(u) => this.sheetOp(u, () => t.moveSheet(r.id, 1))}>›</span>` : ""}
          ${c.remove ? g`<span class="tb del" title=${l("Delete empty sheet")} @click=${(u) => this.sheetOp(u, () => {
        const d = t.removeSheet(r.id);
        d && this.notify(d, "error");
      })}>×</span>` : ""}</div>`;
    })}
      ${s ? g`<button title=${l("Add sheet")} @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>` : ""}
      ${s && t.selection.size && t.sheets.length > 1 ? g`<select title=${l("Move selection to another sheet")} @change=${(r) => {
      const a = r.target.value;
      r.target.value = "";
      const c = a && t.moveSelectionToSheet(a);
      c && this.notify(c, "error"), this.requestUpdate();
    }}>
            <option value="">${l("Move selection to …")}</option>
            ${t.sheets.filter((r) => r.id !== t.sheet).map((r) => g`<option value=${r.id}>${r.name}</option>`)}
          </select>` : ""}
    </div>`;
  }
  /** Context menu target of a sheet of the open plan. */
  sheetTarget(t, e) {
    const n = t.model.plan;
    return {
      kind: "sheet",
      sheet: e,
      shown: t.sheet === e.id,
      editable: t === this.editor && !this.live && !this.backtest && !this.revView && !this.starting,
      toggle: t === this.editor && !this.typeEdit && !this.revView,
      empty: !n.blocks.some((s) => Kt(n, s) === e.id),
      last: t.sheets.length < 2
    };
  }
  /**
   * Switch a sheet of the open plan off (its blocks stop as in a stopped plan) or back on. Edit mode:
   * an undoable change saved with the plan. Online: sent at once, applied without a restart.
   */
  async setSheetOn(t, e) {
    const n = this.editor;
    if (!(!n || this.typeEdit || this.revView)) {
      if (this.sim || this.backtest || this.starting)
        return this.notify(l("Not during a simulation or backtest: stop it first"), "error");
      if (!this.live) {
        n.setSheetOn(t, e) && this.notify(l(e ? "Sheet switched on – save to apply it" : "Sheet switched off – save to apply it")), this.requestUpdate();
        return;
      }
      if (n.history.dirty) return this.notify(l("Unsaved changes: switch to edit mode and save first"), "error");
      if (n.setSheetOn(t, e)) {
        try {
          const s = await this.api.setSheets(n.model.plan.id, n.sheets, n.model.plan.rev);
          n.model.plan.rev = s.rev, n.history.markSaved(), this.notify(l(e ? "Sheet switched on (live)" : "Sheet switched off (live)")), await this.refresh();
        } catch (s) {
          n.undo(), n.history.markSaved(), this.fail(s);
        }
        this.requestUpdate();
      }
    }
  }
  /** Banner over the canvas while the shown sheet is switched off. */
  renderSheetOff() {
    const t = this.editor;
    if (!t || this.revView || this.drill.length || this.typeEdit) return "";
    const e = t.sheets.find((n) => n.id === t.sheet);
    return !e || ue(e) ? "" : g`<div class="crumbs sheetoff" role="status">
      <span class="offb">${l("off")}</span>
      <span>${l("This sheet is switched off: its blocks do not run, as if the plan were stopped.")}</span>
      <button class="txt" @click=${() => void this.setSheetOn(e.id, !0)}>${l("Switch sheet on")}</button>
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
    if (!(t instanceof gn)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : t.errors.length && t.message !== t.errors.join("; ") ? `${Rt(t.message)}: ${t.errors.map(Rt).join("; ")}` : t.errors.length === 1 ? Rt(t.errors[0]) : Rt(t.message);
    this.notify(e, "error");
  }
  render() {
    var m, y, f, b, v, w, k, S;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, n = this.plans.find((x) => x.id === e), s = (n == null ? void 0 : n.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, r = ((m = this.live) == null ? void 0 : m.forces.size) ?? 0, a = [...(((y = this.live) == null ? void 0 : y.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([x, P]) => `${x} = ${P}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun", h = this.layout.size === "phone", u = this.layout.size !== "full", d = this.layout.drawers, p = g`<button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!t || !!this.revView} @click=${() => this.save()}>
          ${tt("save")}<span class="label">${l("Save")}</span>${t != null && t.history.dirty ? g`<span class="dirty"></span>` : ""}
        </button>`;
    return g`
      <div class="toolbar">
        ${this.renderMenuButton()}
        ${d ? g`<button class="navtoggle ${this.navDrawer ? "on" : ""}" title=${l("Plans")} @click=${() => {
      this.libDrawer = !1, this.navDrawer = !this.navDrawer;
    }}>${tt("list", 20)}</button>` : ""}
        <div class="brand"><span class="logo">${tt("logo", 18)}</span><span>YAAC<span class="version">${Rf}</span></span></div>
        <div class="select">
          <select title=${l("Choose plan")} @change=${(x) => this.open(x.target.value)}>
            ${this.plans.map(
      (x) => g`<option value=${x.id} ?selected=${x.id === e}>${(x.id === e ? t.model.plan.name : x.name) || x.id}</option>`
    )}
            ${t && !n ? g`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        ${u ? g`<button class="more ${this.toolMenu ? "on" : ""}" title=${l("More")} @click=${(x) => this.openToolMenu(x)}>${tt("more", 20)}</button>` : g`<div class="group">
          <button title=${l("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${tt("file")}<span class="label">${l("New")}</span></button>
          <button title=${l("Duplicate")} ?disabled=${!t || o || !!this.typeEdit} @click=${() => this.duplicate()}>${tt("copy")}</button>
          <button title=${l("Export as JSON")} ?disabled=${!t || !!this.typeEdit} @click=${() => this.exportCurrent()}>${tt("download")}</button>
          <button title=${l("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${tt("upload")}</button>
          <button title=${this.typeEdit ? l("Delete block type") : l("Delete plan")} ?disabled=${!t || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${tt("trash")}</button>
          <button title=${this.typeEdit ? l("Block type settings") : l("Plan settings")} ?disabled=${!t || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${tt("gear")}</button>
          <button title=${l("Versions")} ?disabled=${!n || !!this.typeEdit} @click=${() => this.dialog = { kind: "history" }}>${tt("history")}</button>
        </div>
        <div class="group">
          <button title=${l("Undo (Ctrl+Z)")} ?disabled=${o || !(t != null && t.history.canUndo)} @click=${() => t == null ? void 0 : t.undo()}>${tt("undo")}</button>
          <button title=${l("Redo (Ctrl+Y)")} ?disabled=${o || !(t != null && t.history.canRedo)} @click=${() => t == null ? void 0 : t.redo()}>${tt("redo")}</button>
          <button title=${l("Properties (double-click, Enter)")} ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${tt("sliders")}</button>
          <button title=${l("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !t}
            @click=${() => this.arrange()}>${tt("layout")}<span class="label">${l("Arrange")}</span></button>
          <button title=${l("Save selection as snippet")} ?disabled=${o || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${tt("snippet")}</button>
          <button title=${l("Delete selection (Del)")} ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${tt("trash")}
          </button>
        </div>`}
        ${h ? g`${p}<span class="break"></span>` : ""}
        <div class="mode">
          <button class=${o ? "" : "on"} title=${l("Edit")} ?disabled=${!t} @click=${() => {
      this.closeRevision(), this.stopLive();
    }}>
            ${tt("edit")}<span class="label">Edit</span></button>
          <button class="${this.backtest ? "on backtest" : ""}" ?disabled=${!t || !!this.typeEdit}
            title=${l("Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them")}
            @click=${() => this.backtest ? void 0 : this.goBacktest()}>${tt("chart")}<span class="label">${l("Backtest")}</span></button>
          <button class="${this.sim ? "on sim" : ""}" ?disabled=${!t || !!this.typeEdit || this.simStarting}
            title=${l("Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)")}
            @click=${() => this.goSim()}>${tt("flask")}<span class="label">${this.simStarting ? l("Starting…") : l("Simulation")}</span><span class="beta" title=${l("Beta: still being tested, may change")}>${l("BETA")}</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" ?disabled=${!t || !n}
            title=${n ? l("Online: live values, click an output to force it") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => this.goOnline()}>${tt("play")}<span class="label">Online</span></button>
        </div>
        ${n && !this.typeEdit ? g`<button title=${n.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${n.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${r ? g`<span class="chip forces" title="${a}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${r === 1 ? l("1 force active") : l("{n} forces active", { n: r })}</span>` : ""}
        ${t ? g`${this.typeEdit ? g`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((f = this.typeEdit.used_by) == null ? void 0 : f.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((b = this.typeEdit.used_by) == null ? void 0 : b.plans.length) ?? 0 })}</span>` : g`<span class="chip status ${s}" title=${ys(n)}
                    @click=${() => h && this.notify(`${l(mi[s] ?? s)}${ys(n) ? ` – ${ys(n)}` : ""}`)}><span class="led"></span><span class="txt">${l(mi[s] ?? s)}</span></span>`}
              ${o && ((v = this.live) != null && v.load) ? g`<span class="chip count" title=${wd(this.live.load)}>${bd(this.live.load)}</span>` : ""}
              ${this.codePolicy && !this.codePolicy.code && Jo(t.model.plan.blocks).length ? g`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        ${this.lockable && !o ? g`<button class="lock ${this.locked ? "on" : ""}" title=${this.locked ? l("Unlock editing") : l("Lock editing (view only)")}
              @click=${() => this.toggleLock()}>${tt(this.locked ? "lock" : "unlock", 20)}</button>` : ""}
        ${d && !o ? g`<button class="libtoggle ${this.libDrawer ? "on" : ""}" title=${l("Blocks")} @click=${() => {
      this.navDrawer = !1, this.libDrawer = !this.libDrawer;
    }}>${tt("blocks", 20)}</button>` : ""}
        ${u ? "" : g`<button title=${l(Xr[this.themeMode])} @click=${() => this.toggleTheme()}>${tt(c)}</button>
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
        ${o || d && !this.libDrawer ? "" : g`<yaac-library class=${d ? "drawer" : ""} .drawer=${d} .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-drawer-close=${() => this.libDrawer = !1}
          @yaac-block-insert=${(x) => {
      var P;
      this.libDrawer = !1, (P = this.canvas) == null || P.insertAtCenter(x.detail.type);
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
          <yaac-canvas .editor=${((w = this.revView) == null ? void 0 : w.editor) ?? ((k = this.drill.at(-1)) == null ? void 0 : k.editor) ?? t} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest || !!this.revView} .pick=${!!this.backtest}
            .locked=${this.lockable && this.locked && !o} .sim=${!!this.sim} .fed=${((S = this.drill.at(-1)) == null ? void 0 : S.fed) ?? Df}
            @yaac-snippet-inserted=${(x) => this.snippetInserted(x.detail.name, x.detail.ids)}></yaac-canvas>
          ${this.renderTrend()}
          ${this.renderSimBar()}
          ${this.revView ? this.renderTabs(this.revView.editor, !0) : t && !this.drill.length ? this.renderTabs(t, o) : ""}
        </div>
        ${d && (this.navDrawer || this.libDrawer && !o) ? g`<div class="scrim" @click=${() => this.navDrawer = this.libDrawer = !1}></div>` : ""}
        ${d && this.navDrawer ? this.renderNav(!0) : ""}
        ${this.renderDialog()}${this.renderNavMenu()}${this.renderRefMenu()}${this.renderToolMenu()}
        ${this.message ? g`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
yo.styles = [
  zf,
  Vt`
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
let J = yo;
Q([
  I({ attribute: !1 })
], J.prototype, "hass");
Q([
  I({ type: Boolean, reflect: !0 })
], J.prototype, "narrow");
Q([
  I({ attribute: !1 })
], J.prototype, "api");
Q([
  C()
], J.prototype, "catalog");
Q([
  C()
], J.prototype, "codePolicy");
Q([
  C()
], J.prototype, "plans");
Q([
  C()
], J.prototype, "editor");
Q([
  C()
], J.prototype, "message");
Q([
  C()
], J.prototype, "messageKind");
Q([
  C()
], J.prototype, "dialog");
Q([
  C()
], J.prototype, "revView");
Q([
  C()
], J.prototype, "deleted");
Q([
  I({ attribute: !1 })
], J.prototype, "themeMode");
Q([
  C()
], J.prototype, "live");
Q([
  C()
], J.prototype, "liveVersion");
Q([
  C()
], J.prototype, "backtest");
Q([
  C()
], J.prototype, "sim");
Q([
  C()
], J.prototype, "simStart");
Q([
  C()
], J.prototype, "starting");
Q([
  C()
], J.prototype, "btLimit");
Q([
  C()
], J.prototype, "btScenario");
Q([
  C()
], J.prototype, "navOpen");
Q([
  C()
], J.prototype, "layout");
Q([
  C()
], J.prototype, "navDrawer");
Q([
  C()
], J.prototype, "libDrawer");
Q([
  C()
], J.prototype, "toolMenu");
Q([
  C()
], J.prototype, "locked");
Q([
  C()
], J.prototype, "dropSheet");
Q([
  C()
], J.prototype, "navCtx");
Q([
  C()
], J.prototype, "refCtx");
Q([
  C()
], J.prototype, "renaming");
Q([
  C()
], J.prototype, "dragPlan");
Q([
  C()
], J.prototype, "haLog");
Q([
  C()
], J.prototype, "logOpen");
Q([
  C()
], J.prototype, "logTab");
Q([
  C()
], J.prototype, "evFilter");
Q([
  C()
], J.prototype, "evVersion");
Q([
  C()
], J.prototype, "logSeen");
Q([
  C()
], J.prototype, "dropGroup");
Q([
  C()
], J.prototype, "snippets");
Q([
  C()
], J.prototype, "typeEdit");
Q([
  C()
], J.prototype, "drill");
Q([
  oc("yaac-canvas")
], J.prototype, "canvas");
Nt("yaac-panel", J);
export {
  J as YaacPanel
};
