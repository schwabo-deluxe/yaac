const Us = "yaac-undo:";
const wi = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), je = (o) => `${o.from[0]}.${o.from[1]}>${o.to[0]}.${o.to[1]}`;
function Me(o) {
  return Array.isArray(o) ? `[${o.map(Me).join(",")}]` : o && typeof o == "object" ? `{${Object.keys(o).filter((t) => o[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Me(o[t])}`).join(",")}}` : JSON.stringify(o);
}
function Mi(o) {
  let t = 3735928559, e = 1103547991;
  for (let s = 0; s < o.length; s++) {
    const n = o.charCodeAt(s);
    t = Math.imul(t ^ n, 2654435761), e = Math.imul(e ^ n, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function ms(o) {
  return Object.fromEntries(Object.entries(o).filter(([t]) => !wi.has(t)));
}
function Ln(o) {
  const t = Object.fromEntries(o.blocks.map((s) => [s.id, s])), e = Object.fromEntries(o.wires.map((s) => [je(s), s]));
  return Mi(Me({ f: ms(o), b: t, w: e }));
}
function Xe(o, t) {
  const e = {};
  for (const s of /* @__PURE__ */ new Set([...Object.keys(o), ...Object.keys(t)])) {
    const n = o[s] === void 0 ? null : o[s], i = t[s] === void 0 ? null : t[s];
    Me(n) !== Me(i) && (e[s] = [structuredClone(n), structuredClone(i)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function Si(o, t) {
  const e = {}, s = Xe(Object.fromEntries(o.blocks.map((a) => [a.id, a])), Object.fromEntries(t.blocks.map((a) => [a.id, a]))), n = Xe(Object.fromEntries(o.wires.map((a) => [je(a), a])), Object.fromEntries(t.wires.map((a) => [je(a), a]))), i = Xe(ms(o), ms(t));
  return s && (e.b = s), n && (e.w = n), i && (e.f = i), e;
}
function Fs(o, t, e) {
  const s = (i, a, r) => {
    for (const [l, c] of Object.entries(r ?? {})) {
      const h = c[e], p = i.findIndex((u) => a(u) === l);
      if (!h)
        p >= 0 && i.splice(p, 1);
      else if (p >= 0) {
        const u = i[p];
        for (const f of Object.keys(u)) delete u[f];
        Object.assign(u, structuredClone(h));
      } else i.push(structuredClone(h));
    }
  };
  s(o.blocks, (i) => i.id, t.b), s(o.wires, je, t.w);
  const n = o;
  for (const [i, a] of Object.entries(t.f ?? {})) {
    const r = a[e];
    r === null ? delete n[i] : n[i] = structuredClone(r);
  }
}
class Ei {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    Fs(t.plan, this.step.d, 1);
  }
  undo(t) {
    Fs(t.plan, this.step.d, 0);
  }
}
class Ai {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return Us + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let s = e.steps.map((n) => n.h).lastIndexOf(Ln(t)) + 1;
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
      if (!(!(i != null && i.startsWith(Us)) || i === this.key))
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
const _i = {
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
  "Starts from scratch after a restart": "Startet nach einem Neustart von vorn"
};
let Se = "en";
function Oi(o) {
  const t = o != null && o.toLowerCase().startsWith("de") ? "de" : "en", e = t !== Se;
  return Se = t, e;
}
function d(o, t) {
  const e = Se === "de" ? _i[o] ?? o : o;
  return t ? e.replace(/\{(\w+)\}/g, (s, n) => n in t ? String(t[n]) : s) : e;
}
function Ze(o, t = Se) {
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
      const c = Object.fromEntries(Object.entries(l.expose).map(([h, p]) => [h, { ...p, name: a[l.id] }]));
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
function Vs(o, t = Se) {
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
const ze = globalThis, bs = ze.ShadowRoot && (ze.ShadyCSS === void 0 || ze.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, $s = Symbol(), Ws = /* @__PURE__ */ new WeakMap();
let zn = class {
  constructor(t, e, s) {
    if (this._$cssResult$ = !0, s !== $s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (bs && t === void 0) {
      const s = e !== void 0 && e.length === 1;
      s && (t = Ws.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && Ws.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Ci = (o) => new zn(typeof o == "string" ? o : o + "", void 0, $s), Lt = (o, ...t) => {
  const e = o.length === 1 ? o[0] : t.reduce((s, n, i) => s + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(n) + o[i + 1], o[0]);
  return new zn(e, o, $s);
}, Pi = (o, t) => {
  if (bs) o.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const s = document.createElement("style"), n = ze.litNonce;
    n !== void 0 && s.setAttribute("nonce", n), s.textContent = e.cssText, o.appendChild(s);
  }
}, Ks = bs ? (o) => o : (o) => o instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const s of t.cssRules) e += s.cssText;
  return Ci(e);
})(o) : o;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ni, defineProperty: Ri, getOwnPropertyDescriptor: Li, getOwnPropertyNames: zi, getOwnPropertySymbols: Ti, getPrototypeOf: Hi } = Object, Pt = globalThis, Gs = Pt.trustedTypes, Ii = Gs ? Gs.emptyScript : "", Ye = Pt.reactiveElementPolyfillSupport, be = (o, t) => o, Be = { toAttribute(o, t) {
  switch (t) {
    case Boolean:
      o = o ? Ii : null;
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
} }, ks = (o, t) => !Ni(o, t), qs = { attribute: !0, type: String, converter: Be, reflect: !1, useDefault: !1, hasChanged: ks };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), Pt.litPropertyMetadata ?? (Pt.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let Yt = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = qs) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const s = Symbol(), n = this.getPropertyDescriptor(t, s, e);
      n !== void 0 && Ri(this.prototype, t, n);
    }
  }
  static getPropertyDescriptor(t, e, s) {
    const { get: n, set: i } = Li(this.prototype, t) ?? { get() {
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
    return this.elementProperties.get(t) ?? qs;
  }
  static _$Ei() {
    if (this.hasOwnProperty(be("elementProperties"))) return;
    const t = Hi(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(be("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(be("properties"))) {
      const e = this.properties, s = [...zi(e), ...Ti(e)];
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
      for (const n of s) e.unshift(Ks(n));
    } else t !== void 0 && e.push(Ks(t));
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
    return Pi(t, this.constructor.elementStyles), t;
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
      const a = (((i = s.converter) == null ? void 0 : i.toAttribute) !== void 0 ? s.converter : Be).toAttribute(e, s.type);
      this._$Em = t, a == null ? this.removeAttribute(n) : this.setAttribute(n, a), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var i, a;
    const s = this.constructor, n = s._$Eh.get(t);
    if (n !== void 0 && this._$Em !== n) {
      const r = s.getPropertyOptions(n), l = typeof r.converter == "function" ? { fromAttribute: r.converter } : ((i = r.converter) == null ? void 0 : i.fromAttribute) !== void 0 ? r.converter : Be;
      this._$Em = n;
      const c = l.fromAttribute(e, r.type);
      this[n] = c ?? ((a = this._$Ej) == null ? void 0 : a.get(n)) ?? c, this._$Em = null;
    }
  }
  requestUpdate(t, e, s, n = !1, i) {
    var a;
    if (t !== void 0) {
      const r = this.constructor;
      if (n === !1 && (i = this[t]), s ?? (s = r.getPropertyOptions(t)), !((s.hasChanged ?? ks)(i, e) || s.useDefault && s.reflect && i === ((a = this._$Ej) == null ? void 0 : a.get(t)) && !this.hasAttribute(r._$Eu(t, s)))) return;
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
Yt.elementStyles = [], Yt.shadowRootOptions = { mode: "open" }, Yt[be("elementProperties")] = /* @__PURE__ */ new Map(), Yt[be("finalized")] = /* @__PURE__ */ new Map(), Ye == null || Ye({ ReactiveElement: Yt }), (Pt.reactiveElementVersions ?? (Pt.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const $e = globalThis, Js = (o) => o, Ue = $e.trustedTypes, Xs = Ue ? Ue.createPolicy("lit-html", { createHTML: (o) => o }) : void 0, Tn = "$lit$", Ot = `lit$${Math.random().toFixed(9).slice(2)}$`, Hn = "?" + Ot, Di = `<${Hn}>`, Kt = document, Ee = () => Kt.createComment(""), Ae = (o) => o === null || typeof o != "object" && typeof o != "function", ws = Array.isArray, ji = (o) => ws(o) || typeof (o == null ? void 0 : o[Symbol.iterator]) == "function", Qe = `[ 	
\f\r]`, de = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Zs = /-->/g, Ys = />/g, Ht = RegExp(`>|${Qe}(?:([^\\s"'>=/]+)(${Qe}*=${Qe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Qs = /'/g, tn = /"/g, In = /^(?:script|style|textarea|title)$/i, Dn = (o) => (t, ...e) => ({ _$litType$: o, strings: t, values: e }), v = Dn(1), P = Dn(2), wt = Symbol.for("lit-noChange"), D = Symbol.for("lit-nothing"), en = /* @__PURE__ */ new WeakMap(), Bt = Kt.createTreeWalker(Kt, 129);
function jn(o, t) {
  if (!ws(o) || !o.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Xs !== void 0 ? Xs.createHTML(t) : t;
}
const Bi = (o, t) => {
  const e = o.length - 1, s = [];
  let n, i = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", a = de;
  for (let r = 0; r < e; r++) {
    const l = o[r];
    let c, h, p = -1, u = 0;
    for (; u < l.length && (a.lastIndex = u, h = a.exec(l), h !== null); ) u = a.lastIndex, a === de ? h[1] === "!--" ? a = Zs : h[1] !== void 0 ? a = Ys : h[2] !== void 0 ? (In.test(h[2]) && (n = RegExp("</" + h[2], "g")), a = Ht) : h[3] !== void 0 && (a = Ht) : a === Ht ? h[0] === ">" ? (a = n ?? de, p = -1) : h[1] === void 0 ? p = -2 : (p = a.lastIndex - h[2].length, c = h[1], a = h[3] === void 0 ? Ht : h[3] === '"' ? tn : Qs) : a === tn || a === Qs ? a = Ht : a === Zs || a === Ys ? a = de : (a = Ht, n = void 0);
    const f = a === Ht && o[r + 1].startsWith("/>") ? " " : "";
    i += a === de ? l + Di : p >= 0 ? (s.push(c), l.slice(0, p) + Tn + l.slice(p) + Ot + f) : l + Ot + (p === -2 ? r : f);
  }
  return [jn(o, i + (o[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class _e {
  constructor({ strings: t, _$litType$: e }, s) {
    let n;
    this.parts = [];
    let i = 0, a = 0;
    const r = t.length - 1, l = this.parts, [c, h] = Bi(t, e);
    if (this.el = _e.createElement(c, s), Bt.currentNode = this.el.content, e === 2 || e === 3) {
      const p = this.el.content.firstChild;
      p.replaceWith(...p.childNodes);
    }
    for (; (n = Bt.nextNode()) !== null && l.length < r; ) {
      if (n.nodeType === 1) {
        if (n.hasAttributes()) for (const p of n.getAttributeNames()) if (p.endsWith(Tn)) {
          const u = h[a++], f = n.getAttribute(p).split(Ot), y = /([.?@])?(.*)/.exec(u);
          l.push({ type: 1, index: i, name: y[2], strings: f, ctor: y[1] === "." ? Fi : y[1] === "?" ? Vi : y[1] === "@" ? Wi : Ke }), n.removeAttribute(p);
        } else p.startsWith(Ot) && (l.push({ type: 6, index: i }), n.removeAttribute(p));
        if (In.test(n.tagName)) {
          const p = n.textContent.split(Ot), u = p.length - 1;
          if (u > 0) {
            n.textContent = Ue ? Ue.emptyScript : "";
            for (let f = 0; f < u; f++) n.append(p[f], Ee()), Bt.nextNode(), l.push({ type: 2, index: ++i });
            n.append(p[u], Ee());
          }
        }
      } else if (n.nodeType === 8) if (n.data === Hn) l.push({ type: 2, index: i });
      else {
        let p = -1;
        for (; (p = n.data.indexOf(Ot, p + 1)) !== -1; ) l.push({ type: 7, index: i }), p += Ot.length - 1;
      }
      i++;
    }
  }
  static createElement(t, e) {
    const s = Kt.createElement("template");
    return s.innerHTML = t, s;
  }
}
function te(o, t, e = o, s) {
  var a, r;
  if (t === wt) return t;
  let n = s !== void 0 ? (a = e._$Co) == null ? void 0 : a[s] : e._$Cl;
  const i = Ae(t) ? void 0 : t._$litDirective$;
  return (n == null ? void 0 : n.constructor) !== i && ((r = n == null ? void 0 : n._$AO) == null || r.call(n, !1), i === void 0 ? n = void 0 : (n = new i(o), n._$AT(o, e, s)), s !== void 0 ? (e._$Co ?? (e._$Co = []))[s] = n : e._$Cl = n), n !== void 0 && (t = te(o, n._$AS(o, t.values), n, s)), t;
}
let Ui = class {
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
    const { el: { content: e }, parts: s } = this._$AD, n = ((t == null ? void 0 : t.creationScope) ?? Kt).importNode(e, !0);
    Bt.currentNode = n;
    let i = Bt.nextNode(), a = 0, r = 0, l = s[0];
    for (; l !== void 0; ) {
      if (a === l.index) {
        let c;
        l.type === 2 ? c = new ne(i, i.nextSibling, this, t) : l.type === 1 ? c = new l.ctor(i, l.name, l.strings, this, t) : l.type === 6 && (c = new Ki(i, this, t)), this._$AV.push(c), l = s[++r];
      }
      a !== (l == null ? void 0 : l.index) && (i = Bt.nextNode(), a++);
    }
    return Bt.currentNode = Kt, n;
  }
  p(t) {
    let e = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, e), e += s.strings.length - 2) : s._$AI(t[e])), e++;
  }
};
class ne {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, s, n) {
    this.type = 2, this._$AH = D, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = s, this.options = n, this._$Cv = (n == null ? void 0 : n.isConnected) ?? !0;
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
    t = te(this, t, e), Ae(t) ? t === D || t == null || t === "" ? (this._$AH !== D && this._$AR(), this._$AH = D) : t !== this._$AH && t !== wt && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : ji(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== D && Ae(this._$AH) ? this._$AA.nextSibling.data = t : this.T(Kt.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var i;
    const { values: e, _$litType$: s } = t, n = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = _e.createElement(jn(s.h, s.h[0]), this.options)), s);
    if (((i = this._$AH) == null ? void 0 : i._$AD) === n) this._$AH.p(e);
    else {
      const a = new Ui(n, this), r = a.u(this.options);
      a.p(e), this.T(r), this._$AH = a;
    }
  }
  _$AC(t) {
    let e = en.get(t.strings);
    return e === void 0 && en.set(t.strings, e = new _e(t)), e;
  }
  k(t) {
    ws(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let s, n = 0;
    for (const i of t) n === e.length ? e.push(s = new ne(this.O(Ee()), this.O(Ee()), this, this.options)) : s = e[n], s._$AI(i), n++;
    n < e.length && (this._$AR(s && s._$AB.nextSibling, n), e.length = n);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, e); t !== this._$AB; ) {
      const n = Js(t).nextSibling;
      Js(t).remove(), t = n;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
let Ke = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, s, n, i) {
    this.type = 1, this._$AH = D, this._$AN = void 0, this.element = t, this.name = e, this._$AM = n, this.options = i, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = D;
  }
  _$AI(t, e = this, s, n) {
    const i = this.strings;
    let a = !1;
    if (i === void 0) t = te(this, t, e, 0), a = !Ae(t) || t !== this._$AH && t !== wt, a && (this._$AH = t);
    else {
      const r = t;
      let l, c;
      for (t = i[0], l = 0; l < i.length - 1; l++) c = te(this, r[s + l], e, l), c === wt && (c = this._$AH[l]), a || (a = !Ae(c) || c !== this._$AH[l]), c === D ? t = D : t !== D && (t += (c ?? "") + i[l + 1]), this._$AH[l] = c;
    }
    a && !n && this.j(t);
  }
  j(t) {
    t === D ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
class Fi extends Ke {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === D ? void 0 : t;
  }
}
let Vi = class extends Ke {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== D);
  }
};
class Wi extends Ke {
  constructor(t, e, s, n, i) {
    super(t, e, s, n, i), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = te(this, t, e, 0) ?? D) === wt) return;
    const s = this._$AH, n = t === D && s !== D || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, i = t !== D && (s === D || n);
    n && this.element.removeEventListener(this.name, this, s), i && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Ki {
  constructor(t, e, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    te(this, t);
  }
}
const Gi = { I: ne }, ts = $e.litHtmlPolyfillSupport;
ts == null || ts(_e, ne), ($e.litHtmlVersions ?? ($e.litHtmlVersions = [])).push("3.3.3");
const qi = (o, t, e) => {
  const s = (e == null ? void 0 : e.renderBefore) ?? t;
  let n = s._$litPart$;
  if (n === void 0) {
    const i = (e == null ? void 0 : e.renderBefore) ?? null;
    s._$litPart$ = n = new ne(t.insertBefore(Ee(), i), i, void 0, e ?? {});
  }
  return n._$AI(o), n;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ft = globalThis;
let mt = class extends Yt {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = qi(e, this.renderRoot, this.renderOptions);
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
    return wt;
  }
};
var Rn;
mt._$litElement$ = !0, mt.finalized = !0, (Rn = Ft.litElementHydrateSupport) == null || Rn.call(Ft, { LitElement: mt });
const es = Ft.litElementPolyfillSupport;
es == null || es({ LitElement: mt });
(Ft.litElementVersions ?? (Ft.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ji = { attribute: !0, type: String, converter: Be, reflect: !1, hasChanged: ks }, Xi = (o = Ji, t, e) => {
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
  return (t, e) => typeof e == "object" ? Xi(o, t, e) : ((s, n, i) => {
    const a = n.hasOwnProperty(i);
    return n.constructor.createProperty(i, s), a ? Object.getOwnPropertyDescriptor(n, i) : void 0;
  })(o, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function T(o) {
  return F({ ...o, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Zi = (o, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(o, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Yi(o, t) {
  return (e, s, n) => {
    const i = (a) => {
      var r;
      return ((r = a.renderRoot) == null ? void 0 : r.querySelector(o)) ?? null;
    };
    return Zi(e, s, { get() {
      return i(this);
    } });
  };
}
class Te extends Error {
  constructor(t, e, s = []) {
    super(e), this.code = t, this.errors = s;
  }
}
class Qi {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const s = e;
      throw new Te(s.code ?? "unknown", s.message ?? String(e), s.errors ?? []);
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
    if (!this.hass.connection) throw new Te("unsupported", "Keine Websocket-Verbindung");
    try {
      const s = await this.hass.connection.subscribeMessage(e, { type: "yaac/live/subscribe", plan_id: t });
      return () => void Promise.resolve(s()).catch(() => {
      });
    } catch (s) {
      const n = s;
      throw new Te(n.code ?? "unknown", n.message ?? String(s));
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
const to = { id: "1", name: "Sheet 1" }, kt = "General", eo = ["REF_IN_REAL", "REF_IN_BOOL", "REF_OUT_REAL", "REF_OUT_BOOL"], so = (o) => eo.includes(o), Bn = (o) => o.startsWith("REF_OUT_");
function Ct(o) {
  var t;
  return (t = o.sheets) != null && t.length ? o.sheets : [to];
}
function $t(o, t) {
  const e = Ct(o);
  return t.sheet && e.some((s) => s.id === t.sheet) ? t.sheet : e[0].id;
}
function no(o) {
  const t = new Set(Ct(o).map((s) => s.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function io(o, t, e) {
  const s = new Map(o.blocks.map((n) => [n.id, t.has(n.id) ? e : $t(o, n)]));
  return o.wires.filter((n) => s.get(n.from[0]) !== s.get(n.to[0]));
}
function oo(o) {
  var s;
  const t = /* @__PURE__ */ new Map();
  for (const n of o) {
    const i = ((s = n.group) == null ? void 0 : s.trim()) || kt;
    (t.get(i) ?? t.set(i, []).get(i)).push(n);
  }
  const e = (n) => (n.name || n.id).toLocaleLowerCase();
  return [...t.entries()].sort(([n], [i]) => n === kt ? -1 : i === kt ? 1 : n.localeCompare(i)).map(([n, i]) => ({ group: n, plans: i.sort((a, r) => e(a).localeCompare(e(r))) }));
}
class pe {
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
class sn {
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
function ao(o) {
  const t = Ct(o);
  return o.blocks.filter((e) => so(e.type)).map((e) => {
    var n;
    const s = $t(o, e);
    return {
      name: String(e.params.name ?? ""),
      dir: Bn(e.type) ? "out" : "in",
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
function Un(o, t) {
  return [...o.filter((e) => e.plan_id !== t.id), ...ao(t)];
}
function Fn(o, t) {
  const e = /* @__PURE__ */ new Map(), s = (n) => n.plan_id === t.id ? n.sheet_name || n.sheet : `${n.plan_name} / ${n.sheet_name || n.sheet}`;
  for (const n of o) {
    if (n.plan_id !== t.id) continue;
    const i = o.filter((l) => l.name === n.name && l.dir !== n.dir && n.name), a = n.dir === "out" ? "→" : "←";
    let r;
    n.name ? i.length ? i.length === 1 ? r = `${a} ${s(i[0])}` : r = d("{arrow} {n} targets", { arrow: a, n: i.length }) : r = n.dir === "out" ? d("→ (unused)") : d("← no source!") : r = d("no name"), e.set(n.block_id, { label: r, targets: i, ok: !!i.length || n.dir === "out" });
  }
  return e;
}
function ro(o, t, e, s) {
  const n = t.blocks.find((i) => i.id === e);
  return !n || !Bn(n.type) || !s ? [] : Un(o, t).filter((i) => i.dir === "in" && i.name === s);
}
class lo {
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
      const i = { ...n.params };
      s === void 0 ? delete i.name : i.name = s, n.params = i;
    }
  }
}
function co(o, t) {
  let e = 0;
  for (const s of t) {
    const n = o.blocks.find((i) => i.id === s.block_id && i.params.name === s.from);
    n && (n.params = { ...n.params, name: s.to }, e++);
  }
  return e;
}
function ho(o) {
  const t = o.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...o.map((e) => e.name)])].filter(Boolean).sort((e, s) => e.localeCompare(s));
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const po = { CHILD: 2 }, Vn = (o) => (...t) => ({ _$litDirective$: o, values: t });
let Wn = class {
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
const uo = {}, Xt = Vn(class extends Wn {
  constructor() {
    super(...arguments), this.ot = uo;
  }
  render(o, t) {
    return t();
  }
  update(o, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((s, n) => s === this.ot[n])) return wt;
    } else if (this.ot === t) return wt;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: fo } = Gi, nn = (o) => o, on = () => document.createComment(""), ue = (o, t, e) => {
  var i;
  const s = o._$AA.parentNode, n = t === void 0 ? o._$AB : t._$AA;
  if (e === void 0) {
    const a = s.insertBefore(on(), n), r = s.insertBefore(on(), n);
    e = new fo(a, r, o, o.options);
  } else {
    const a = e._$AB.nextSibling, r = e._$AM, l = r !== o;
    if (l) {
      let c;
      (i = e._$AQ) == null || i.call(e, o), e._$AM = o, e._$AP !== void 0 && (c = o._$AU) !== r._$AU && e._$AP(c);
    }
    if (a !== n || l) {
      let c = e._$AA;
      for (; c !== a; ) {
        const h = nn(c).nextSibling;
        nn(s).insertBefore(c, n), c = h;
      }
    }
  }
  return e;
}, It = (o, t, e = o) => (o._$AI(t, e), o), mo = {}, yo = (o, t = mo) => o._$AH = t, go = (o) => o._$AH, ss = (o) => {
  o._$AR(), o._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const an = (o, t, e) => {
  const s = /* @__PURE__ */ new Map();
  for (let n = t; n <= e; n++) s.set(o[n], n);
  return s;
}, ns = Vn(class extends Wn {
  constructor(o) {
    if (super(o), o.type !== po.CHILD) throw Error("repeat() can only be used in text expressions");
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
    const n = go(o), { values: i, keys: a } = this.dt(t, e, s);
    if (!Array.isArray(n)) return this.ut = a, i;
    const r = this.ut ?? (this.ut = []), l = [];
    let c, h, p = 0, u = n.length - 1, f = 0, y = i.length - 1;
    for (; p <= u && f <= y; ) if (n[p] === null) p++;
    else if (n[u] === null) u--;
    else if (r[p] === a[f]) l[f] = It(n[p], i[f]), p++, f++;
    else if (r[u] === a[y]) l[y] = It(n[u], i[y]), u--, y--;
    else if (r[p] === a[y]) l[y] = It(n[p], i[y]), ue(o, l[y + 1], n[p]), p++, y--;
    else if (r[u] === a[f]) l[f] = It(n[u], i[f]), ue(o, n[p], n[u]), u--, f++;
    else if (c === void 0 && (c = an(a, f, y), h = an(r, p, u)), c.has(r[p])) if (c.has(r[u])) {
      const m = h.get(a[f]), g = m !== void 0 ? n[m] : null;
      if (g === null) {
        const $ = ue(o, n[p]);
        It($, i[f]), l[f] = $;
      } else l[f] = It(g, i[f]), ue(o, n[p], g), n[m] = null;
      f++;
    } else ss(n[u]), u--;
    else ss(n[p]), p++;
    for (; f <= y; ) {
      const m = ue(o, l[y + 1]);
      It(m, i[f]), l[f++] = m;
    }
    for (; p <= u; ) {
      const m = n[p++];
      m !== null && ss(m);
    }
    return this.ut = a, yo(o, l), wt;
  }
}), Vt = 24, Qt = 16, vo = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", xo = {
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
function Ge(o) {
  return xo[o];
}
const Wt = "n_inputs";
function bo(o, t = "") {
  return { id: o, name: t, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const U = 10, I = 2 * U, Mt = 20, vt = 20, rn = 80;
function K(o, t = U) {
  return Math.round(o / t) * t;
}
function Fe(o, t = {}) {
  const e = o.variadic;
  if (!e) return Object.keys(o.inputs).length;
  const s = t[Wt];
  return typeof s == "number" && Number.isInteger(s) ? Math.min(Math.max(s, e.min), e.max) : e.min;
}
function zt(o, t = {}) {
  return o ? o.variadic ? Object.fromEntries(Object.entries(o.inputs).slice(0, Fe(o, t))) : o.inputs : {};
}
const Kn = 14, Oe = "NOTE", xt = "FRAME", $o = 36;
function Ms(o) {
  const t = (e, s) => typeof e == "number" ? e : s;
  return {
    w: K(Math.min(4e3, Math.max(80, t(o.width, 400))), U),
    h: K(Math.min(4e3, Math.max(60, t(o.height, 240))), U)
  };
}
const Gn = 10, ko = 14, wo = 6.4;
function Mo(o) {
  const t = typeof o.width == "number" ? o.width : 200;
  return K(Math.min(800, Math.max(80, t)), U);
}
function qn(o, t) {
  return Jn(o, Math.max(4, Math.floor((t - 2 * Gn) / wo)));
}
function Jn(o, t) {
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
function Xn(o, t) {
  const e = Mo(o), s = t ? qn(t, e).length : 1;
  return { w: e, h: K(s * ko + 2 * Gn, U) };
}
function lt(o, t = {}, e) {
  if (!o) return { w: rn, h: Mt + vt };
  if (o.type === Oe) return Xn(t, e);
  if (o.type === xt) return Ms(t);
  if (o.category === "ref") return { w: 6 * U, h: 2 * vt };
  const s = zt(o, t), n = Math.max(Object.keys(s).length, Object.keys(o.outputs).length, 1), i = Math.max(0, ...Object.keys(s).map((l) => l.length)) + Math.max(0, ...Object.keys(o.outputs).map((l) => l.length)), a = Ge(o.type) ? Vt + 8 : 0;
  return { w: Math.max(rn, K(i * 7 + 30 + a, U * 2)), h: Mt + n * vt + (o.variadic ? Kn : 0) };
}
function Zn(o) {
  const { w: t, h: e } = lt(o), s = (r) => r.length ? Math.max(...r.map((l) => l.length)) * 6.2 + 8 : 0, n = s(Object.keys(o.inputs)), i = t - s(Object.keys(o.outputs)), a = Math.max(1, Math.min(1.6, (i - n - 8) / Vt, (e - Mt - 8) / Qt));
  return { x: (n + i) / 2, y: (Mt + e) / 2, scale: a };
}
function Yn(o) {
  const t = o.params.entity_id;
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = o.params.value;
  return e == null ? "" : String(e);
}
const ln = 34, is = 6;
function Qn(o) {
  if (!o) return [];
  const t = Jn(o, ln);
  if (t.length <= is) return t;
  const e = t[is - 1].slice(0, ln - 2);
  return [...t.slice(0, is - 1), `${e} …`];
}
function ti(o, t) {
  const e = Yn(o), s = Qn(o.comment), n = Math.max(e.length, ...s.map((i) => i.length), 0) * 5;
  return { ext: Math.max(0, (n - t) / 2), h: (e ? 13 : 0) + s.length * 11 + 8 };
}
function cn(o, t) {
  const { w: e, h: s } = lt(t, o.params, o.comment);
  return { x: o.x, y: o.y, w: e, h: s };
}
function nt(o, t) {
  if (!t) return [];
  const { w: e } = lt(t, o.params), s = [];
  if (t.category === "ref") {
    const n = o.y + vt;
    for (const i of Object.keys(t.inputs)) s.push({ name: i, x: o.x, y: n, dir: "in" });
    for (const i of Object.keys(t.outputs)) s.push({ name: i, x: o.x + e, y: n, dir: "out" });
    return s;
  }
  return Object.keys(zt(t, o.params)).forEach(
    (n, i) => s.push({ name: n, x: o.x, y: o.y + Mt + i * vt + vt / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (n, i) => s.push({ name: n, x: o.x + e, y: o.y + Mt + i * vt + vt / 2, dir: "out" })
  ), s;
}
function ei(o, t, e = 15) {
  if (t.x >= o.x + 2 * e) {
    const n = K((o.x + t.x) / 2);
    return [o, { x: n, y: o.y }, { x: n, y: t.y }, t];
  }
  const s = Math.round((o.y + t.y) / 2);
  return [o, { x: o.x + e, y: o.y }, { x: o.x + e, y: s }, { x: t.x - e, y: s }, { x: t.x - e, y: t.y }, t];
}
function Ne(o, t) {
  const e = Math.round(t.c);
  (o.get(e) ?? o.set(e, []).get(e)).push(t);
}
const Ve = Math.ceil(U / 2) - 1;
function si(o, t, e, s, n) {
  const i = Math.round(t);
  for (let a = -Ve; a <= Ve; a++) {
    const r = o.get(i + a);
    if (r) {
      for (const l of r) if (l.net !== n && l.lo < s - 0.5 && e < l.hi - 0.5) return !0;
    }
  }
  return !1;
}
function Zt(o, t, e, s, n) {
  const i = Math.round(t);
  let a = 0;
  for (let r = -Ve; r <= Ve; r++) {
    const l = o.get(i + r);
    if (l)
      for (const c of l) {
        const h = Math.min(s, c.hi) - Math.max(e, c.lo);
        c.net !== n && h > 0.5 && (a += Oo + h);
      }
  }
  return a;
}
function os(o, t, e, s, n) {
  return si(o, t, Math.min(e, s), Math.max(e, s), n) ? ai : 0;
}
const ni = 300, hn = 120, So = 60;
function ii(o, t) {
  if (o.type === xt) return [];
  const { w: e, h: s } = lt(t, o.params, o.comment), [n, i] = oi(o, t), a = [{ x: o.x, y: o.y, w: e, h: s, hit: ni }];
  return n && a.push({ ...n, hit: hn }), i && a.push({ ...i, hit: hn / 2 }), a;
}
const Eo = U;
function oi(o, t) {
  if (o.type === xt || o.type === Oe) return [void 0, void 0];
  const { w: e, h: s } = lt(t, o.params, o.comment), n = ti(o, e), i = Eo;
  return [n.h > 8 ? { x: o.x - n.ext - i, y: o.y + s, w: e + 2 * n.ext + 2 * i, h: n.h - 8 + i } : void 0, { x: o.x - i, y: o.y - 14 - i, w: Math.min(e, 60) + 2 * i, h: 12 + i }];
}
const ht = 100;
class Ao {
  constructor(t) {
    this.cells = /* @__PURE__ */ new Map();
    const e = t.filter((s) => s.hit === ni).map((s) => ({ x: s.x - U, y: s.y - U, w: s.w + 2 * U, h: s.h + 2 * U, hit: So }));
    this.halos = new Set(e), this.list = [...t, ...e];
    for (const s of this.list)
      for (let n = Math.floor(s.x / ht); n <= Math.floor((s.x + s.w) / ht); n++)
        for (let i = Math.floor(s.y / ht); i <= Math.floor((s.y + s.h) / ht); i++) {
          const a = n * 100003 + i;
          (this.cells.get(a) ?? this.cells.set(a, []).get(a)).push(s);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, s) {
    if (!this.list.length) return 0;
    const [n, i] = e < s ? [e, s] : [s, e], a = Math.floor(t / ht), r = Math.floor(n / ht);
    let l = 0;
    for (let c = r; c <= Math.floor(i / ht); c++)
      for (const h of this.cells.get(c * 100003 + a) ?? [])
        Math.max(Math.floor(h.x / ht), r) === c && h.y + 0.5 < t && t < h.y + h.h - 0.5 && h.x + 0.5 < i && n < h.x + h.w - 0.5 && (!this.halos.has(h) || Math.min(i, h.x + h.w) - Math.max(n, h.x) > U + 0.5) && (l += h.hit);
    return l;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, s) {
    if (!this.list.length) return 0;
    const [n, i] = e < s ? [e, s] : [s, e], a = Math.floor(t / ht), r = Math.floor(n / ht);
    let l = 0;
    for (let c = r; c <= Math.floor(i / ht); c++)
      for (const h of this.cells.get(a * 100003 + c) ?? [])
        Math.max(Math.floor(h.y / ht), r) === c && h.x + 0.5 < t && t < h.x + h.w - 0.5 && h.y + 0.5 < i && n < h.y + h.h - 0.5 && (!this.halos.has(h) || Math.min(i, h.y + h.h) - Math.max(n, h.y) > U + 0.5) && (l += h.hit);
    return l;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, s, n) {
    const i = /* @__PURE__ */ new Set(), [a, r] = [Math.min(s, n) - 200, Math.max(s, n) + 200];
    for (const l of this.list)
      !this.halos.has(l) && l.x < e && t < l.x + l.w && l.y < r && a < l.y + l.h && (i.add(Math.floor(l.y / I) * I - I), i.add(Math.ceil((l.y + l.h) / I) * I + I));
    return [...i].sort((l, c) => Math.abs(l - (s + n) / 2) - Math.abs(c - (s + n) / 2)).slice(0, 12);
  }
}
const _o = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((o) => o * I), ai = 1e3, dn = [..._o, ...[1, -1, 3, -3, 5, -5, 7, -7].map((o) => o * U)], Oo = 100, Co = 30, Po = 25, ee = (o) => Math.abs(o % I) > 0.5 ? 1 : 0;
function as(o, t, e) {
  const s = [];
  for (let n = Math.ceil(o / U) * U; n <= t; n += U) s.push(n);
  return s.sort((n, i) => ee(n) - ee(i) || Math.abs(n - e) - Math.abs(i - e) || i - n);
}
function No(o, t, e = 15) {
  return t.x >= o.x + 2 * e;
}
function ri(o, t = 15, e = []) {
  const s = new Ao(e), n = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = new Array(o.length), r = /* @__PURE__ */ new Map();
  o.forEach((b, M) => {
    No(b.a, b.b, t) && (r.get(b.net) ?? r.set(b.net, []).get(b.net)).push(M);
  });
  const l = /* @__PURE__ */ new Map(), c = oe + ie - 1, h = (b, M, k) => b > M + 1 && b < k - 1, p = (b, M) => {
    let k = 0;
    for (let A = 1; A < M.length - 1; A++) {
      const z = M[A];
      for (const j of [M[A - 1], M[A + 1]]) {
        if (j.y !== z.y || j.x === z.x) continue;
        const Z = Math.sign(j.x - z.x);
        for (let V = 1; V <= c; V++)
          for (const J of n.get(Math.round(z.x) + Z * V) ?? []) J.net !== b && h(z.y, J.lo, J.hi) && k++;
      }
    }
    for (let A = 0; A < M.length - 1; A++) {
      const [z, j] = [M[A], M[A + 1]];
      if (z.x !== j.x) continue;
      const [Z, V] = [Math.min(z.y, j.y), Math.max(z.y, j.y)];
      for (let J = -c; J <= c; J++)
        for (const q of l.get(Math.round(z.x) + J) ?? [])
          q.net !== b && q.s === Math.sign(z.x - q.x) && h(q.y, Z, V) && k++;
    }
    return k * Po;
  }, u = (b, M) => {
    let k = 0;
    for (let A = 0; A < M.length - 1; A++) {
      const [z, j] = [M[A], M[A + 1]], Z = z.y === j.y, [V, J, q] = Z ? [z.y, Math.min(z.x, j.x), Math.max(z.x, j.x)] : [z.x, Math.min(z.y, j.y), Math.max(z.y, j.y)];
      for (const [pt, at] of Z ? n : i)
        if (h(pt, J, q))
          for (const Y of at) Y.net !== b && h(V, Y.lo, Y.hi) && k++;
    }
    return k;
  }, f = (b, M) => {
    for (let k = 1; k < b.length - 1; k++) {
      const A = b[k];
      for (const z of [b[k - 1], b[k + 1]])
        if (z.y === A.y && z.x !== A.x) {
          const j = Math.round(A.x);
          (l.get(j) ?? l.set(j, []).get(j)).push({ x: A.x, y: A.y, s: Math.sign(z.x - A.x), net: M });
        }
    }
    for (let k = 0; k < b.length - 1; k++) {
      const [A, z] = [b[k], b[k + 1]];
      A.x === z.x ? Ne(n, { c: A.x, lo: Math.min(A.y, z.y), hi: Math.max(A.y, z.y), net: M }) : Ne(i, { c: A.y, lo: Math.min(A.x, z.x), hi: Math.max(A.x, z.x), net: M });
    }
  };
  for (const b of o)
    Ne(i, { c: b.a.y, lo: b.a.x, hi: b.a.x + t / 2, net: b.net }), Ne(i, { c: b.b.y, lo: b.b.x - t / 2, hi: b.b.x, net: b.net });
  const y = (b) => Math.min(...b.map((M) => o[M].b.x)) - o[b[0]].a.x, m = [...r].sort(([, b], [, M]) => y(b) - y(M)), g = (b, M, k, A) => os(n, M, k, A, b) + s.v(M, k, A), $ = (b, M, k, A) => Zt(i, M, Math.min(k, A), Math.max(k, A), b) + s.h(M, k, A), S = (b, M, k, A, z, j, Z) => {
    const V = A.map((q) => $(k, b.y, b.x, q)), J = z.map((q) => $(k, M.y, q, M.x));
    for (const q of j) {
      const pt = A.map((Y, ot) => Co + V[ot] + g(k, Y, b.y, q)), at = z.map((Y, ot) => J[ot] + g(k, Y, q, M.y));
      A.forEach(
        (Y, ot) => z.forEach((et, x) => {
          if (et <= Y || pt[ot] + at[x] >= Z.cost) return;
          let _ = pt[ot] + at[x] + $(k, q, Y, et);
          if (_ >= Z.cost) return;
          const R = [b, { x: Y, y: b.y }, { x: Y, y: q }, { x: et, y: q }, { x: et, y: M.y }, M];
          _ += p(k, R), _ < Z.cost && (Z = { cost: _, pts: R });
        })
      );
    }
    return Z;
  }, w = (b) => {
    const M = (k) => b.slice().sort((A, z) => ee(A) - ee(z) || k * (A - z)).slice(0, 6);
    return [M(1), M(-1)];
  }, N = (b, M) => {
    const k = Math.round((b.y + M.y) / 2 / I) * I;
    return [...dn.map((A) => k + A), ...s.around(b.x, M.x, b.y, M.y)];
  };
  for (const [b, M] of m) {
    const k = o[M[0]].a, A = k.x + t / 2, z = M.filter((C) => o[C].y !== void 0 || o[C].xa !== void 0 || o[C].xb !== void 0);
    for (const C of z) {
      const { b: O, y: E, xa: H, xb: W } = o[C], [tt, st] = w(as(A + 0.5, O.x - t / 2 - 0.5, k.x)), qt = H !== void 0 ? [Math.max(H, A)] : tt, Je = W !== void 0 ? [Math.min(W, O.x - t / 2)] : st, Jt = K((k.x + O.x) / 2), he = { cost: 1 / 0, pts: [k, { x: Jt, y: k.y }, { x: Jt, y: O.y }, O] };
      a[C] = Ut(S(k, O, b, qt, Je, E !== void 0 ? [E] : N(k, O), he).pts), f(a[C], b);
    }
    const j = M.filter((C) => !z.includes(C));
    if (!j.length) continue;
    const Z = Math.min(...j.map((C) => o[C].b.x)), V = j.map((C) => o[C].b.y), J = Math.min(k.y, ...V), q = Math.max(k.y, ...V), pt = Z - t / 2, at = j.map((C) => o[C].x).find((C) => C !== void 0), Y = (C) => j.map((O) => {
      const E = (W) => Math.floor((o[O].b.x - t / 2) / W) * W, H = C <= o[O].b.x - t / 2 ? C : Math.max(A, E(I) >= A ? E(I) : E(U));
      return Ut([k, { x: H, y: k.y }, { x: H, y: o[O].b.y }, o[O].b]);
    }), ot = (C) => {
      Y(C).forEach((O, E) => {
        a[j[E]] = O, f(O, b);
      });
    };
    if (at !== void 0) {
      ot(Math.max(at, A));
      continue;
    }
    const et = K((k.x + Z) / 2), x = (C) => (si(n, C, J, q, b) ? ai : 0) + Zt(i, k.y, k.x, C, b) + s.h(k.y, k.x, C) + s.v(C, J, q) + j.reduce((O, E) => O + Zt(i, o[E].b.y, C, o[E].b.x, b) + s.h(o[E].b.y, C, o[E].b.x), 0), _ = as(A + 0.5, pt - 0.5, et).filter((C) => x(C) === 0), R = _.filter((C) => Y(C).every((O) => p(b, O) === 0)).slice(0, 8), L = (C) => Y(C).reduce((O, E) => O + u(b, E), 0), B = R.length ? R.reduce((C, O) => L(O) < L(C) ? O : C) : _[0];
    if (B !== void 0) {
      ot(B);
      continue;
    }
    for (const C of j) {
      const O = o[C].b, E = K((k.x + O.x) / 2), H = as(A + 0.5, O.x - t / 2 - 0.5, E);
      let W = { cost: 1 / 0, pts: [k, { x: E, y: k.y }, { x: E, y: O.y }, O] };
      for (const tt of H) {
        let st = $(b, k.y, k.x, tt) + g(b, tt, k.y, O.y) + $(b, O.y, tt, O.x);
        const qt = [k, { x: tt, y: k.y }, { x: tt, y: O.y }, O];
        if (st < W.cost && (st += p(b, qt)), st < W.cost && (W = { cost: st, pts: qt }), st === 0) break;
      }
      if (W.cost > 0) {
        const [tt, st] = w(H);
        W = S(k, O, b, tt, st, N(k, O), W);
      }
      a[C] = Ut(W.pts), f(a[C], b);
    }
  }
  return o.forEach(({ a: b, b: M, net: k, y: A, xa: z, xb: j }, Z) => {
    if (a[Z]) return;
    const V = ei(b, M, t);
    if (V.length === 6) {
      const J = [0, 1, 2, 3], q = Math.ceil(V[1].x / I) * I, pt = Math.floor(V[3].x / I) * I;
      V[2].y = Math.round(V[2].y / I) * I;
      const at = z !== void 0 ? [Math.max(z, b.x + t / 2)] : J.map((x) => q + x * I), Y = j !== void 0 ? [Math.min(j, M.x - t / 2)] : J.map((x) => pt - x * I), ot = A !== void 0 ? [A] : [...dn.map((x) => V[2].y + x), ...s.around(Math.min(b.x, M.x) - t, Math.max(b.x, M.x) + t, b.y, M.y)];
      let et = { cost: 1 / 0, x1: at[0], x2: Y[0], y: ot[0] };
      t: for (const x of ot)
        for (const _ of at)
          for (const R of Y) {
            const L = Zt(i, b.y, b.x, _, k) + os(n, _, b.y, x, k) + Zt(i, x, Math.min(_, R), Math.max(_, R), k) + os(n, R, x, M.y, k) + Zt(i, M.y, R, M.x, k) + s.h(b.y, b.x, _) + s.v(_, b.y, x) + s.h(x, _, R) + s.v(R, x, M.y) + s.h(M.y, R, M.x) + p(k, [b, { x: _, y: b.y }, { x: _, y: x }, { x: R, y: x }, { x: R, y: M.y }, M]);
            if (L < et.cost && (et = { cost: L, x1: _, x2: R, y: x }), L === 0) break t;
          }
      V[1] = { x: et.x1, y: b.y }, V[2] = { x: et.x1, y: et.y }, V[3] = { x: et.x2, y: et.y }, V[4] = { x: et.x2, y: M.y };
    }
    a[Z] = Ut(V), f(a[Z], k);
  }), { routes: a, junctions: To(o.map((b) => b.net), a) };
}
function pn(o, t, e = U / 2) {
  const s = o.flatMap((i, a) => i.slice(1).map((r, l) => ({ net: t[a], p: i[l], q: r }))), n = [];
  for (let i = 0; i < s.length; i++)
    for (let a = i + 1; a < s.length; a++) {
      const [r, l] = [s[i], s[a]];
      if (r.net === l.net) continue;
      const c = r.p.y === r.q.y && l.p.y === l.q.y && Math.abs(r.p.y - l.p.y) < e, h = !c && r.p.x === r.q.x && l.p.x === l.q.x && Math.abs(r.p.x - l.p.x) < e;
      if (!c && !h) continue;
      const p = c ? "x" : "y", u = Math.max(Math.min(r.p[p], r.q[p]), Math.min(l.p[p], l.q[p])), f = Math.min(Math.max(r.p[p], r.q[p]), Math.max(l.p[p], l.q[p]));
      f - u > 0.5 && n.push({ dir: c ? "h" : "v", c: c ? r.p.y : r.p.x, lo: u, hi: f });
    }
  return n;
}
function Ro(o, t, e, s, n = U) {
  const i = /* @__PURE__ */ new Map();
  t.forEach((r, l) => {
    (i.get(r) ?? i.set(r, /* @__PURE__ */ new Set()).get(r)).add(e[l][0]).add(e[l][1]);
  });
  const a = [];
  for (let r = 0; r < o.length; r++) {
    const l = i.get(t[r]), c = o[r];
    for (let h = 0; h < c.length - 1; h++) {
      const [p, u] = [c[h], c[h + 1]], f = p.y === u.y;
      for (const { id: y, r: m } of s) {
        if (l.has(y)) continue;
        const [g, $, S, w] = [m.x - n, m.x + m.w + n, m.y - n, m.y + m.h + n];
        (f ? S + 0.5 < p.y && p.y < w - 0.5 && Math.min(Math.max(p.x, u.x), $) - Math.max(Math.min(p.x, u.x), g) > n + 0.5 : g + 0.5 < p.x && p.x < $ - 0.5 && Math.min(Math.max(p.y, u.y), w) - Math.max(Math.min(p.y, u.y), S) > n + 0.5) && a.push({ dir: f ? "h" : "v", c: f ? p.y : p.x, r: m, id: y, n: r });
      }
    }
  }
  return a;
}
function Lo(o, t) {
  const e = [];
  return o.forEach((s, n) => {
    for (let i = 0; i < s.length - 1; i++) {
      const [a, r] = [s[i], s[i + 1]], l = a.y === r.y;
      for (const { id: c, r: h } of t)
        (l ? h.y + 0.5 < a.y && a.y < h.y + h.h - 0.5 && Math.max(a.x, r.x) > h.x + 0.5 && Math.min(a.x, r.x) < h.x + h.w - 0.5 : h.x + 0.5 < a.x && a.x < h.x + h.w - 0.5 && Math.max(a.y, r.y) > h.y + 0.5 && Math.min(a.y, r.y) < h.y + h.h - 0.5) && e.push({ dir: l ? "h" : "v", c: l ? a.y : a.x, r: h, id: c, n });
    }
  }), e;
}
function zo(o) {
  const t = [];
  for (const e of o)
    for (let s = 0; s < e.length - 1; s++) {
      const [n, i] = [e[s], e[s + 1]];
      n.y === i.y && n.x !== i.x && ee(n.y) ? t.push({ dir: "h", c: n.y }) : n.x === i.x && n.y !== i.y && ee(n.x) && t.push({ dir: "v", c: n.x });
    }
  return t;
}
function To(o, t) {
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
        const h = `${c.x},${c.y}`;
        if (r.has(h)) continue;
        r.add(h);
        const p = /* @__PURE__ */ new Set();
        for (const [u, f] of a)
          if (u.x === f.x && Math.abs(u.x - c.x) < 0.5) {
            const y = Math.min(u.y, f.y), m = Math.max(u.y, f.y);
            c.y >= y - 0.5 && c.y <= m + 0.5 && (y < c.y - 0.5 && p.add("u"), m > c.y + 0.5 && p.add("d"));
          } else if (u.y === f.y && Math.abs(u.y - c.y) < 0.5) {
            const y = Math.min(u.x, f.x), m = Math.max(u.x, f.x);
            c.x >= y - 0.5 && c.x <= m + 0.5 && (y < c.x - 0.5 && p.add("l"), m > c.x + 0.5 && p.add("r"));
          }
        p.size >= 3 && s.push({ x: c.x, y: c.y, net: n });
      }
  }
  return s;
}
function un(o, t) {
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
function Ut(o) {
  return o.filter((t, e) => e === 0 || t.x !== o[e - 1].x || t.y !== o[e - 1].y);
}
const ie = 5, oe = 6;
function li(o, t = ie, e = oe) {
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
      const h = l(c);
      let p = c;
      for (; h && p + 1 < i.length - 1 && l(p + 1) === h; ) p++;
      if (!h) {
        c++;
        continue;
      }
      const [u, f] = [i[c], i[p + 1]], y = (N) => N > 0 && N < i.length - 1 ? Io : e + t, [m, g] = h > 0 ? [c, p + 1] : [p + 1, c], $ = Math.min(u.x, f.x) + y(m), S = Math.max(u.x, f.x) - y(g), w = [];
      for (let N = n($); N < s.length && s[N].x < S; N++) {
        const b = s[N];
        b.net !== a && u.y > b.y1 + 1 && u.y < b.y2 - 1 && w.push(b.x);
      }
      w.sort((N, b) => h * (N - b));
      for (const [N, b] of w.entries()) {
        if (N > 0 && Math.abs(b - w[N - 1]) <= 2 * t) continue;
        let M = c;
        for (; M < p && h * (b - i[M + 1].x) > 0; ) M++;
        r[M].push(b);
      }
      c = p + 1;
    }
    return r;
  });
}
function Ho(o, t, e = ie, s = oe) {
  const n = o.map((r, l) => ({ pts: r, net: t[l] })), i = li(n, e, s), a = [];
  return n.forEach(
    ({ pts: r }, l) => i[l].forEach((c, h) => {
      const [p, u] = [r[h], r[h + 1]];
      for (const f of c)
        h > 0 && r[h - 1].x === p.x && Math.abs(f - p.x) < s + e ? a.push({ corner: p.x, x: f }) : h + 1 < r.length - 1 && r[h + 2].x === u.x && Math.abs(u.x - f) < s + e && a.push({ corner: u.x, x: f });
    })
  ), a;
}
function fn(o, t = oe, e, s = ie, n) {
  const i = Ut(o);
  if (i.length < 2) return "";
  const a = Ss(i, e, t, s);
  let r = `M${i[0].x} ${i[0].y}`;
  const l = (h) => {
    for (const p of a.segs[h] ?? []) r += p.lead + p.arc;
  };
  for (let h = 1; h < i.length - 1; h++) {
    l(h - 1);
    const [p, u, f] = [i[h - 1], i[h], i[h + 1]], y = Math.hypot(u.x - p.x, u.y - p.y), m = Math.hypot(f.x - u.x, f.y - u.y), g = Math.min(t, y / 2, m / 2);
    if (p.x === u.x && u.x === f.x || p.y === u.y && u.y === f.y) continue;
    if (g <= 0 || n != null && n.has(`${u.x},${u.y}`) || a.merged.has(h)) {
      r += `L${u.x} ${u.y}`;
      continue;
    }
    const $ = u.x - Math.sign(u.x - p.x) * g, S = u.y - Math.sign(u.y - p.y) * g, w = u.x + Math.sign(f.x - u.x) * g, N = u.y + Math.sign(f.y - u.y) * g;
    r += `L${$} ${S}Q${u.x} ${u.y} ${w} ${N}`;
  }
  l(i.length - 2);
  const c = i[i.length - 1];
  return `${r}L${c.x} ${c.y}`;
}
const Io = 3;
function Ss(o, t, e, s) {
  const n = /* @__PURE__ */ new Set();
  return { segs: o.slice(0, -1).map((a, r) => {
    const l = o[r + 1], c = t == null ? void 0 : t[r];
    if (!(c != null && c.length) || a.y !== l.y) return [];
    const h = Math.sign(l.x - a.x), p = (f) => h > 0 === f ? 1 : 0, u = [];
    return c.forEach((f, y) => {
      const m = y === 0 && r > 0 && o[r - 1].x === a.x && Math.abs(f - a.x) < e + s, g = !m && y === c.length - 1 && r + 1 < o.length - 1 && o[r + 2].x === l.x && Math.abs(l.x - f) < e + s;
      if (m) {
        const $ = o[r - 1].y > a.y, S = f + h * s;
        n.add(r);
        const w = Math.abs(S - a.x) / 2;
        u.push({ x: f, lead: `L${a.x} ${a.y}`, from: a, rx: w, ry: w, sweep: p($), arc: `A${w} ${w} 0 0 ${p($)} ${S} ${a.y}` });
      } else if (g) {
        const $ = o[r + 2].y < l.y, S = { x: f - h * s, y: a.y };
        n.add(r + 1);
        const w = Math.abs(l.x - S.x) / 2;
        u.push({ x: f, lead: `L${S.x} ${S.y}`, from: S, rx: w, ry: w, sweep: p($), arc: `A${w} ${w} 0 0 ${p($)} ${l.x} ${l.y}` });
      } else {
        const $ = { x: f - h * s, y: a.y };
        u.push({ x: f, lead: `L${$.x} ${$.y}`, from: $, rx: s, ry: s, sweep: p(!0), arc: `A${s} ${s} 0 0 ${p(!0)} ${f + h * s} ${a.y}` });
      }
    }), u;
  }), merged: n };
}
function Do(o, t, e = ie, s = oe) {
  if (!(t != null && t.some((i) => i == null ? void 0 : i.length))) return "";
  const n = Ut(o);
  return Ss(n, t, s, e).segs.flat().map((i) => `M${i.from.x} ${i.from.y}${i.arc}`).join("");
}
function jo(o, t, e = ie, s = 50, n = oe) {
  if (!(t != null && t.some((c) => c == null ? void 0 : c.length))) return "";
  const i = Ut(o), a = e * Math.cos(s * Math.PI / 180), r = (c) => +c.toFixed(2);
  let l = "";
  for (const c of Ss(i, t, n, e).segs.flat()) {
    const h = c.sweep === 1 ? 1 : -1, p = Math.sign(c.x - c.from.x) || 1, u = c.from.x + p * c.rx, f = p > 0 == h > 0, y = ($) => {
      const S = Math.max(-1, Math.min(1, ($ - u) / c.rx));
      return { x: $, y: c.from.y + (f ? -1 : 1) * c.ry * Math.sqrt(1 - S * S) };
    }, m = y(c.x - p * a), g = y(c.x + p * a);
    l += `M${r(m.x)} ${r(m.y)}A${c.rx} ${c.ry} 0 0 ${c.sweep} ${r(g.x)} ${r(g.y)}`;
  }
  return l;
}
function mn(o, t, e, s) {
  return { x: Math.min(o, e), y: Math.min(t, s), w: Math.abs(e - o), h: Math.abs(s - t) };
}
function Bo(o, t) {
  return t.x >= o.x && t.y >= o.y && t.x + t.w <= o.x + o.w && t.y + t.h <= o.y + o.h;
}
function Uo(o, t) {
  return o.x < t.x + t.w && t.x < o.x + o.w && o.y < t.y + t.h && t.y < o.y + o.h;
}
function ci(o, t, e, s, n = 1) {
  const i = Ge(o);
  if (!i) return "";
  const a = t - Vt * n / 2, r = e - Qt * n / 2;
  return P`<g class="glyph" transform="translate(${a} ${r}) scale(${n})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${s}">
    ${i.axes ? P`<path class="axes" d=${vo} stroke="currentColor" stroke-width=${0.9 / n} opacity="0.45"></path>` : ""}
    ${i.thin ? P`<path class="thin" d=${i.thin} stroke="currentColor" stroke-width=${1 / n} opacity="0.6"></path>` : ""}
    <path class="main" d=${i.main} stroke=${s} stroke-width=${1.6 / Math.sqrt(n)}></path>
  </g>`;
}
function Fo(o, t = 26) {
  if (!Ge(o)) return "";
  const e = t * Qt / Vt;
  return P`<svg width=${t} height=${e} viewBox="-1 -1 ${Vt + 2} ${Qt + 2}" aria-hidden="true">
    ${ci(o, Vt / 2, Qt / 2, "currentColor")}</svg>`;
}
function rs(o) {
  return new Map(o.map((t) => [t.type, t]));
}
class Vo {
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
    const s = t.toLowerCase().replace(/[^a-z0-9]/g, ""), n = /* @__PURE__ */ new Set([...this.plan.blocks.map((a) => a.id), ...e]);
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
      const s = cn(e, this.catalog.get(e.type));
      return e.type === xt ? Bo(t, s) : Uo(t, s);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((r) => t.has(r.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let s = 1 / 0, n = 1 / 0, i = -1 / 0, a = -1 / 0;
    for (const r of e) {
      const l = cn(r, this.catalog.get(r.type));
      s = Math.min(s, l.x), n = Math.min(n, l.y), i = Math.max(i, l.x + l.w), a = Math.max(a, l.y + l.h);
    }
    return { x: s, y: n, w: i - s, h: a - n };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const Wo = /^[A-Za-z0-9_]+$/;
function hi(o, t, e) {
  return Wo.test(e) ? e !== t && o.block(e) ? d("Block id already used") : null : d("Only letters, digits and _");
}
class Ko {
  constructor(t, e) {
    this.from = t, this.to = e, this.label = d("Rename block");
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
class di {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = d("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((s) => s.id));
    t.plan.blocks = t.plan.blocks.filter((s) => !e.has(s.id)), t.plan.wires = t.plan.wires.filter((s) => !this.wires.some((n) => Nt(n, s)));
  }
}
class Go {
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
class yn {
  constructor(t, e, s) {
    this.ids = t, this.dx = e, this.dy = s, this.label = d("Move");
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
function Nt(o, t) {
  return o.from[0] === t.from[0] && o.from[1] === t.from[1] && o.to[0] === t.to[0] && o.to[1] === t.to[1];
}
class qo {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const s = new Ei(e);
      this.steps.set(s, e), this.done.push(s);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model), e && this.steps.set(t, { label: t.label, d: Si(e, this.model.plan), h: Ln(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
function Jo(o, t) {
  return o === t || o === "INT" && t === "REAL";
}
function ke(o, t, e, s) {
  const n = o.block(t), i = n && o.catalog.get(n.type);
  return s === "in" ? n && zt(i, n.params)[e] : i == null ? void 0 : i.outputs[e];
}
function ft(o) {
  return `${o.from[0]}.${o.from[1]}>${o.to[0]}.${o.to[1]}`;
}
function Ce(o) {
  return `${o[0]}.${o[1]}`;
}
function Xo(o, t) {
  var e;
  return (e = o.plan.wires.find((s) => Ce(s.from) === t && s.x !== void 0)) == null ? void 0 : e.x;
}
function pi(o, t, e) {
  return o.plan.wires.find((s) => s.to[0] === t && s.to[1] === e);
}
function Zo(o, t, e, s) {
  const n = /* @__PURE__ */ new Map();
  for (const r of o.plan.wires)
    r.delay || s && Nt(r, s) || (n.get(r.from[0]) ?? n.set(r.from[0], []).get(r.from[0])).push(r.to[0]);
  const i = /* @__PURE__ */ new Set(), a = [e];
  for (; a.length; ) {
    const r = a.pop();
    if (r === t) return !0;
    i.has(r) || (i.add(r), a.push(...n.get(r) ?? []));
  }
  return !1;
}
function ls(o, t, e, s) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? d("Two inputs") : d("Two outputs") };
  const [n, i] = t.dir === "out" ? [t, e] : [e, t], a = ke(o, n.id, n.name, "out"), r = ke(o, i.id, i.name, "in");
  if (!a || !r) return { ok: !1, reason: d("Unknown port") };
  if (!Jo(a, r)) return { ok: !1, reason: d("{a} → {b} needs a conversion block", { a, b: r }) };
  const l = { from: [n.id, n.name], to: [i.id, i.name] }, c = pi(o, i.id, i.name), h = c && !(s && Nt(c, s)) ? c : void 0;
  if (h && Nt(h, l)) return { ok: !1, reason: d("Already connected") };
  Zo(o, n.id, i.id, h ?? s) && (l.delay = !0);
  const p = Xo(o, Ce(l.from));
  return p !== void 0 && (l.x = p), { ok: !0, wire: l, replaces: h };
}
function Yo(o, t, e, s) {
  let n = null, i = e;
  for (const a of o.plan.blocks)
    for (const r of nt(a, o.catalog.get(a.type))) {
      if (r.dir !== s) continue;
      const l = Math.hypot(r.x - t.x, r.y - t.y);
      l <= i && (i = l, n = { ...r, id: a.id });
    }
  return n;
}
class ge {
  constructor(t, e, s = d("Change wires")) {
    this.remove = t, this.add = e, this.label = s, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, s) => {
      this.remove.some((n) => Nt(n, e)) && this.removedAt.push({ index: s, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((s) => Nt(s, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((s) => Nt(s, e)));
    for (const { index: e, wire: s } of this.removedAt) t.plan.wires.splice(e, 0, s);
  }
}
class cs {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = d("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => Ce(e.from) === this.net);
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
class fe {
  constructor(t, e, s) {
    this.key = t, this.field = e, this.value = s, this.label = d("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => ft(e) === this.key);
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
class Qo {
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
class ys {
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
function Es(o) {
  return o === "BOOL" ? !1 : 0;
}
function ta(o, t, e) {
  var s;
  return e.kind === "entity" || o === "entity_id" ? { kind: "entity" } : (s = e.options) != null && s.length ? { kind: "choice" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function ea(o, t = {}) {
  const e = Object.values(o.inputs)[0] ?? "REAL", s = Object.entries(o.params).map(([n, i]) => {
    const a = o.meta[n] ?? {}, r = ta(n, i, a);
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
      default: o.input_defaults[n] ?? Es(i),
      meta: o.meta[n] ?? {},
      desc: o.port_desc[n] ?? "",
      input: !0
    });
  return s;
}
function As(o) {
  const t = o.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function gn(o, t) {
  let e;
  if (o.kind === "bool") e = !!t;
  else if (o.kind === "entity" || o.kind === "text") e = String(t).trim();
  else if (o.kind === "choice") {
    if (e = String(t), !o.meta.options.includes(e)) return { ok: !1, error: d("Invalid choice") };
  } else {
    const s = String(t).trim();
    if (o.kind === "optional" && !s) return { ok: !0, value: void 0 };
    if (o.kind === "optional" && o.type === "BOOL") e = s === "true" || s === "1";
    else {
      if (!s && o.kind === "number") return { ok: !0, value: void 0 };
      const n = As(s);
      if (n === null) return { ok: !1, error: d("Not a number") };
      if (o.meta.min !== void 0 && n < o.meta.min) return { ok: !1, error: d("At least {n}", { n: o.meta.min }) };
      if (o.meta.max !== void 0 && n > o.meta.max) return { ok: !1, error: d("At most {n}", { n: o.meta.max }) };
      e = n;
    }
  }
  return { ok: !0, value: e === o.default ? void 0 : e };
}
function we(o) {
  return o == null ? "" : typeof o == "boolean" ? o ? "1" : "0" : typeof o == "number" ? String(Number(o.toPrecision(6))) : o;
}
function sa(o, t, e) {
  const s = o.block(t), n = s && o.catalog.get(s.type), i = s && zt(n, s.params)[e];
  if (!s || !n || !i) return null;
  const a = Object.prototype.hasOwnProperty.call(s.params, e);
  return { value: a ? s.params[e] : n.input_defaults[e] ?? Es(i), explicit: a, type: i };
}
class _s {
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
function na(o, t, e, s) {
  const n = o.block(t);
  if (!n) return null;
  const i = { ...n.params };
  s === void 0 ? delete i[e] : i[e] = s;
  const a = new _s(t, { params: i });
  return a.label = d("Constant"), a;
}
function ia(o, t, e) {
  const s = o.block(t), n = s && o.catalog.get(s.type), i = n == null ? void 0 : n.variadic;
  if (!s || !n || !i || e < i.min || e > i.max || e === Fe(n, s.params)) return null;
  const a = new Set(Object.keys(zt(n, { [Wt]: e }))), r = (p) => p in n.inputs && !a.has(p), l = Object.fromEntries(Object.entries(s.params).filter(([p]) => !r(p)));
  e === i.min ? delete l[Wt] : l[Wt] = e;
  const c = [], h = o.plan.wires.filter((p) => p.to[0] === t && r(p.to[1]));
  return h.length && c.push(new ge(h, [])), c.push(new _s(t, { params: l, neg: (s.neg ?? []).filter((p) => !r(p)) })), new ys(c, e > Fe(n, s.params) ? d("Add input") : d("Remove input"));
}
class oa {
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
function vn(o) {
  const t = {};
  return o.name.trim() || (t.name = d("Name missing")), o.mode !== "event" && o.mode !== "cycle" && (t.mode = d("Unknown mode")), (!Number.isInteger(o.cycle_ms) || o.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function ui(o, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  const e = o.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function aa(o, t) {
  return o.filter((e) => ui(e, t.get(e.type))).length;
}
const rt = 8, ve = 3.5;
function ra(o) {
  return `M0 ${Mt}V${rt}a${rt} ${rt} 0 0 1 ${rt} -${rt}H${o - rt}a${rt} ${rt} 0 0 1 ${rt} ${rt}V${Mt}Z`;
}
function la(o, t, e) {
  const s = e - Kn + 2, n = (i, a, r, l) => P`
    <g class="vbtn" data-inputs=${a} transform="translate(${i} ${s})">
      <title>${l}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${r ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return P`${t < o.max ? n(5, t + 1, !0, d("Add input (max. {n})", { n: o.max })) : ""}${t > o.min ? n(t < o.max ? 19 : 5, t - 1, !1, d("Remove last input")) : ""}`;
}
function ca(o, t) {
  const { w: e, h: s } = Xn(o.params, o.comment), n = o.comment ? qn(o.comment, e) : [d("Note – double-click to edit")];
  return P`
    <g class="block note ${t ? "selected" : ""} ${o.comment ? "" : "empty-note"}" data-id=${o.id} transform="translate(${o.x} ${o.y})">
      ${t ? P`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${s + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${s} rx="4"></rect>
      <text class="note-text">${n.map((i, a) => P`<tspan x="10" y=${20 + a * 14}>${i}</tspan>`)}</text>
    </g>`;
}
function fi(o, t, e) {
  const { w: s, h: n } = e ?? Ms(o.params), i = (o.comment ?? "").split(/\r?\n/)[0].trim();
  return P`
    <g class="block frame ${t ? "selected" : ""} ${i ? "" : "empty-frame"}" data-id=${o.id} data-type=${xt}
       transform="translate(${o.x} ${o.y})">
      <title>${i || d("Area")} – ${d("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${s} height=${n} rx="10"></rect>
      <rect class="frame-hit" width=${s} height=${n} rx="10"></rect>
      <rect class="frame-title-hit" width=${s} height=${$o} rx="10"></rect>
      <text class="frame-title" x="14" y="26">${i || d("Area – double-click to name")}</text>
      ${t ? P`<g class="frame-grip" data-frameresize=${o.id}><title>${d("Drag: resize")}</title>
            <rect x=${s - 14} y=${n - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${s - 10} ${n - 2} L${s - 2} ${n - 10} M${s - 5} ${n - 2} L${s - 2} ${n - 5}"></path></g>` : ""}
    </g>`;
}
function ha(o, t, e, s) {
  const { w: n, h: i } = lt(t, o.params), a = Object.keys(t.inputs).length > 0, r = i / 2, l = 16, c = a ? n - l - 4 : 4, h = `M${c} ${r - 9} L${c + l} ${r} L${c} ${r + 9} Z`, p = a ? `M0 ${r} H${c}` : `M${c + l} ${r} H${n}`, u = `M${c} ${r - 11} V${r + 11}`, [f, y] = Object.entries(a ? t.inputs : t.outputs)[0], m = a ? 0 : n, g = String(o.params.name ?? "") || "?";
  return P`
    <g class="block ref ${e ? "selected" : ""}" data-id=${o.id} transform="translate(${o.x} ${o.y})">
      <title>${t.title} (${o.type}) – ${o.id}
${t.desc}
${d("Double-click: rename · click target: jump")}</title>
      ${e ? P`<rect class="halo" x="-4" y="2" width=${n + 8} height=${i - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${n} height=${i - 8} fill="transparent"></rect>
      <path class="ref-line" d=${p} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${u} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${h} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${a ? 0 : n} y=${r - 12} style="text-anchor:${a ? "start" : "end"}">${g}</text>
      ${s ? P`<g class="ref-jump ${s.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : n} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${s.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${y}" data-port=${f} data-dir=${a ? "in" : "out"}>
        <title>${f} (${y})</title>
        <circle class="hit" cx=${m} cy=${r} r="8"></circle>
        <circle class="dot" cx=${m} cy=${r} r=${ve}></circle>
      </g>
    </g>`;
}
function xn(o, t, e, s = /* @__PURE__ */ new Set(), n) {
  if (o.type === Oe) return ca(o, e);
  if (o.type === xt) return fi(o, e);
  if ((t == null ? void 0 : t.category) === "ref") return ha(o, t, e, n);
  const { w: i, h: a } = lt(t, o.params), r = (t == null ? void 0 : t.color) ?? "#9e9e9e", l = Object.entries(zt(t, o.params)), c = Object.entries((t == null ? void 0 : t.outputs) ?? {}), h = new Set(o.neg ?? []), p = ui(o, t), u = p ? d("no entity") : Yn(o), f = t ? `${t.title} (${o.type})
${t.desc}${p ? `
${d("No entity chosen yet – double-click to pick one")}` : ""}` : d("Unknown type {type}", { type: o.type }), y = ($) => Mt + $ * vt + vt / 2, m = Qn(o.comment), g = a + (u ? 26 : 13);
  return P`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${p ? "noentity" : ""}" data-id=${o.id} data-type=${o.type}
       transform="translate(${o.x} ${o.y})">
      <title>${f}</title>
      ${e ? P`<rect class="halo" x="-4" y="-4" width=${i + 8} height=${a + 8} rx=${rt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${i} height=${a} rx=${rt}></rect>
      <rect class="body" width=${i} height=${a} rx=${rt}></rect>
      <path class="header" d=${ra(i)} fill=${r}></path>
      <text class="symbol" x=${i / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? o.type}</text>
      ${t ? (() => {
    const $ = Zn(t);
    return ci(o.type, $.x, $.y, r, $.scale);
  })() : ""}
      <text class="id" x="2" y="-5">${o.id}</text>
      ${t != null && t.variadic ? la(t.variadic, Fe(t, o.params), a) : ""}
      ${u ? P`<text class="sub" x=${i / 2} y=${a + 13}>${u}</text>` : ""}
      ${m.length ? P`<text class="comment" x=${i / 2} y=${g}>${m.map(
    ($, S) => P`<tspan x=${i / 2} dy=${S ? 12 : 0}>${$}</tspan>`
  )}</text>` : ""}
      ${l.map(([$, S], w) => {
    if (!s.has($)) return "";
    const N = Object.prototype.hasOwnProperty.call(o.params, $), b = N ? o.params[$] : (t == null ? void 0 : t.input_defaults[$]) ?? Es(S), M = we(b), k = h.has($) ? -11 : -7;
    return P`<g class="const ${S} ${N ? "explicit" : ""}" data-const=${$}>
            <title>${d("Constant {name} = {value}", { name: $, value: M })}${N ? "" : ` (${d("default")})`}
${d(S === "BOOL" ? "Click: toggle" : "Click: change")}</title>
            <rect x=${k - M.length * 6 - 6} y=${y(w) - 7} width=${M.length * 6 + 6} height="14" rx="4"></rect>
            <text x=${k - 3} y=${y(w) + 3.5} text-anchor="end">${M}</text>
          </g>`;
  })}
      ${l.map(
    ([$, S], w) => P`
          <g class="port in ${S}" data-port=${$} data-dir="in">
            <title>${$} (${S}): ${(t == null ? void 0 : t.port_desc[$]) ?? ""}${S === "BOOL" ? `
${d("Double-click: negate")}` : ""}</title>
            <circle class="hit" cx="0" cy=${y(w)} r="8"></circle>
            ${h.has($) ? P`<circle class="neg" cx=${-ve - 1} cy=${y(w)} r=${ve + 0.5}></circle>` : P`<circle class="dot" cx="0" cy=${y(w)} r=${ve}></circle>`}
            <text x="8" y=${y(w) + 3.5}>${$}</text>
          </g>`
  )}
      ${c.map(
    ([$, S], w) => P`
          <g class="port out ${S}" data-port=${$} data-dir="out">
            <title>${$} (${S}): ${(t == null ? void 0 : t.port_desc[$]) ?? ""}</title>
            <circle class="hit" cx=${i} cy=${y(w)} r="8"></circle>
            <circle class="dot" cx=${i} cy=${y(w)} r=${ve}></circle>
            <text x=${i - 8} y=${y(w) + 3.5} text-anchor="end">${$}</text>
          </g>`
  )}
    </g>`;
}
const da = 250, pa = 30;
class ua {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (a) => t.deltaMode === 1 ? a * pa : t.deltaMode === 2 ? a * 400 : a, s = e(t.deltaX), n = e(t.deltaY), i = t.timeStamp - this.last > da;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: n } : t.shiftKey ? { kind: "pan", dx: -(s || n), dy: 0 } : (i && (this.mouse = fa(t)), this.mouse ? { kind: "zoom", dy: n } : { kind: "pan", dx: -s, dy: -n });
  }
}
function fa(o) {
  if (o.deltaMode !== 0) return !0;
  if (o.deltaX !== 0) return !1;
  const t = o.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(o.deltaY) && Math.abs(o.deltaY) >= 50;
}
function ma(o) {
  const t = o.cpu_pct;
  return `${t >= 1 ? t.toFixed(1) : t >= 0.01 ? t.toFixed(3) : t > 0 ? "<0.01" : "0"} % CPU`;
}
function ya(o) {
  return [
    "Rechenzeit dieses Plans (letzte Minute, Anteil eines CPU-Kerns)",
    `${o.runs_per_min} Auswertungen/min, ${o.ms_per_min} ms/min`,
    `Ø ${o.avg_ms} ms, max ${o.max_ms} ms je Auswertung`
  ].join(`
`);
}
const hs = (o, t) => `${o}.${t}`;
function ds(o) {
  const t = Math.max(0, Math.ceil(o));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), s = Math.floor(t % 3600 / 60), n = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(s).padStart(2, "0")}:${n}` : `${s}:${n}`;
}
class ga {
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
    return this.values.get(hs(t, e));
  }
  forced(t, e) {
    return this.forces.has(hs(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(hs(t, e)) && !this.forced(t, e);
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
function xe(o, t) {
  if (o == null) return "?";
  if (typeof o == "boolean") return o ? "1" : "0";
  if (typeof o == "number") {
    if (!Number.isFinite(o) || t === "INT" || Number.isInteger(o)) return String(o);
    const e = Math.abs(o), s = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(o.toFixed(s)));
  }
  return String(o);
}
function Re(o) {
  return o === !0 ? "on" : o === !1 ? "off" : "";
}
function bn(o, t) {
  const e = o.trim().toLowerCase();
  if (t === "BOOL")
    return ["1", "true", "on", "an", "ein"].includes(e) ? !0 : ["0", "false", "aus", "off"].includes(e) ? !1 : null;
  if (!e) return null;
  const s = Number(e.replace(",", "."));
  return Number.isFinite(s) ? t === "INT" ? Math.round(s) : s : null;
}
function va(o, t) {
  const e = typeof o == "boolean" ? Number(o) : typeof o == "number" ? o : Number(o);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
const xa = {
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
function Q(o, t = 18) {
  return P`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${xa[o] ?? ""}></path></svg>`;
}
var ba = Object.defineProperty, ae = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && ba(t, e, n), n;
};
const gs = "application/x-yaac-block", vs = "application/x-yaac-snippet", Ns = class Ns extends mt {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.forceEdit = null, this.frame = 0, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.constEdit = null, this.timerTick = 0, this.onPointerDown = (t) => {
      var i, a;
      if (!this.editor || this.pointerId !== null || (this.autoFit = !1, t.button !== 0 && t.button !== 1)) return;
      t.preventDefault(), this.focus(), this.pointerId = t.pointerId, t.currentTarget.setPointerCapture(t.pointerId);
      const e = this.targetOf(t);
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
      t.pointerId === this.pointerId && ((e = this.editor) == null || e.pointerMove(this.local(t)));
    }, this.onPointerUp = (t) => {
      var e;
      t.pointerId === this.pointerId && (this.pointerId = null, this.classList.remove("panning"), (e = this.editor) == null || e.pointerUp());
    }, this.onWheel = (t) => {
      if (!this.editor) return;
      this.autoFit = !1, t.preventDefault();
      const e = this.wheelRouter.route(t);
      e.kind === "zoom" ? this.editor.wheel(this.local(t), e.dy) : this.editor.panBy(e.dx, e.dy);
    }, this.wheelRouter = new ua(), this.onDragOver = (t) => {
      var e, s;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(gs) || (s = t.dataTransfer) != null && s.types.includes(vs)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var n, i;
      const e = (n = t.dataTransfer) == null ? void 0 : n.getData(vs);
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
      const s = (i = t.dataTransfer) == null ? void 0 : i.getData(gs);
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
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * U * (t.shiftKey ? 5 : 1));
        else if ((t.key === "ArrowUp" || t.key === "ArrowDown") && !s && !e.selection.size && e.laneHandle())
          e.shiftLane((t.key === "ArrowUp" ? -1 : 1) * U * (t.shiftKey ? 5 : 1));
        else if (t.key.startsWith("Arrow") && !s) {
          const l = t.shiftKey ? 5 : 1, c = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
          e.nudge(c[0] * l, c[1] * l);
        } else n === "f" && !s ? this.fit() : n === "a" && !s && !this.live ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : t.key === "Enter" && e.singleBlock ? this.requestEdit(e.singleBlock) : i = !1;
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
        return P`<g class="bus-grip" data-sidegrip=${r.key} data-side=${r.side} transform="translate(${r.x} ${r.y})">
        <title>${d("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-l / 2 - 4} width="18" height=${l + 8}></rect>
        <rect class="pill" x="-4.5" y=${-l / 2} width="9" height=${l} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return P`${a}<g class="bus-grip lane" data-lanegrip=${e.key} transform="translate(${e.x} ${e.y})">
      <title>${d("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-i / 2 - 4} y="-9" width=${i + 8} height="18"></rect>
      <rect class="pill" x=${-i / 2} y="-4.5" width=${i} height="9" rx="4.5"></rect>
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
    const s = this.editor, n = sa(s.model, t, e);
    if (n) {
      if (n.type === "BOOL") {
        s.setConstant(t, e, !n.value) && this.requestTune(t);
        return;
      }
      this.constEdit = { id: t, port: e, text: we(n.value), error: !1 }, this.updateComplete.then(() => {
        const i = this.renderRoot.querySelector(".const-edit");
        i == null || i.focus(), i == null || i.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), s = As(e);
    return e && s === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? s : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var h;
    const t = this.constEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), n = s && nt(s, e.model.catalog.get(s.type)).find((p) => p.dir === "in" && p.name === t.port);
    if (!t || !n) return "";
    const i = e.viewport.scale, a = e.viewport.toScreen({ x: n.x + ((h = s.neg) != null && h.includes(t.port) ? -11 : -7), y: n.y }), r = Math.max(18, Math.round(16 * i)), l = Math.max(56, Math.round(64 * i)), c = `left:${a.x - l}px;top:${a.y - r / 2}px;width:${l}px;height:${r}px;font-size:${Math.max(11, 10 * i)}px`;
    return v`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${c}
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
    const i = ((l = this.live) == null ? void 0 : l.forces.get(`${t}.${e}`)) ?? ((c = this.live) == null ? void 0 : c.value(t, e)), a = n === "BOOL" || i === null || i === void 0 ? "" : xe(i, n);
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
    return P`${t.blocks.map((e) => {
      const s = Object.entries(e.hand ?? {}).filter(([, a]) => a.on).map(([a]) => a);
      if (!s.length) return "";
      const { w: n } = lt(t.model.catalog.get(e.type), e.params), i = d("MANUAL");
      return P`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + n - 46} ${e.y - 16})">
        <title>${d("Manual mode: {ports}", { ports: s.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${i}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = bn(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  renderForcePop() {
    var h, p, u;
    const t = this.forceEdit, e = this.editor, s = t && (e == null ? void 0 : e.model.block(t.id)), n = s && nt(s, e.model.catalog.get(s.type)).find((f) => f.dir === "out" && f.name === t.port);
    if (!t || !n) return "";
    const i = e.viewport.toScreen(n), a = (h = this.live) == null ? void 0 : h.forced(t.id, t.port), r = (p = s.hand) == null ? void 0 : p[t.port], l = `${t.id}.${t.port} = ${xe((u = this.live) == null ? void 0 : u.value(t.id, t.port), t.type)}`, c = () => {
      const f = bn(t.text, t.type);
      f === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: f });
    };
    return v`<div class="force-pop" style="left:${i.x + 12}px;top:${i.y + 10}px" @pointerdown=${(f) => f.stopPropagation()}
      @keydown=${(f) => {
      f.stopPropagation(), f.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${l}</span>
      ${t.type === "BOOL" ? v`<button class="f" title=${d("Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${d("Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : v`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(f) => this.forceEdit = { ...t, text: f.target.value, error: !1 }}
              @keydown=${(f) => f.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${d("Force this value")} @click=${() => this.applyForceText()}>${d("Force")}</button>`}
      ${a ? v`<button title=${d("Remove force")} @click=${() => this.sendForce(null)}>${d("Release")}</button>` : ""}
      <span class="sep"></span>
      ${t.type === "BOOL" ? v`<button class="h" title=${d("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${d("Manual 1")}</button>
            <button class="h" title=${d("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${d("Manual 0")}</button>` : v`<button class="h" title=${d("Manual mode with the entered value (saved)")} @click=${c}>${d("Manual")}</button>`}
      ${r != null && r.on ? v`<button title=${d("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${d("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, s = new Map(e.blocks.map((i) => [i.id, i])), n = new Map(e.wires.map((i) => [`${i.to[0]}.${i.to[1]}`, i.from]));
    return P`${e.blocks.map((i) => {
      const a = e.model.catalog.get(i.type);
      if (!a) return "";
      const { w: r, h: l } = lt(a, i.params), c = t.blockStatus(i.id), p = Object.keys(a.outputs).some((f) => t.forced(i.id, f)) ? "forced" : c === "invalid" || c === "error" ? c : "", u = p === "forced" ? d("Output forced") : p === "invalid" ? d("Invalid: input or output without a valid value") : p === "error" ? d("Error in block") : "";
      return P`<g class="live">
        ${p ? P`<rect class="bstat ${p}" x=${i.x - 3} y=${i.y - 3} width=${r + 6} height=${l + 6} rx="10"><title>${u}</title></rect>` : ""}
        ${nt(i, a).filter((f) => f.dir === "out").map((f) => {
        const y = a.outputs[f.name], m = t.value(i.id, f.name), g = t.forced(i.id, f.name), $ = t.hand(i.id, f.name), S = `${g ? "F " : $ ? "H " : ""}${xe(m, y)}`, w = S.length * 5.8 + 8, N = `${y} ${y === "BOOL" ? Re(m) : ""} ${m == null ? "invalid" : ""} ${g ? "forced" : $ ? "hand" : ""}`;
        return P`<g class="live-val ${N}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${w} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${S}</text></g>`;
      })}
        ${i.type === "SEL" ? this.renderSelLive(i, a, t, n) : ""}
        ${nt(i, a).filter((f) => f.dir === "in").map((f) => {
        var M;
        const y = n.get(`${i.id}.${f.name}`);
        if (!y) return "";
        const m = a.inputs[f.name] ?? "REAL";
        let g = t.value(y[0], y[1]);
        m === "BOOL" && ((M = i.neg) != null && M.includes(f.name)) && typeof g == "boolean" && (g = !g);
        const $ = xe(g, m), S = $.length * 5.8 + 8, w = s.get(y[0]), N = w && nt(w, e.model.catalog.get(w.type)).find((k) => k.dir === "out" && k.name === y[1]);
        if (N && Math.abs(N.y - f.y) < 1 && f.x - N.x < S + 70) return "";
        const b = `in ${m} ${m === "BOOL" ? Re(g) : ""} ${g == null ? "invalid" : ""}`;
        return P`<g class="live-val ${b}" pointer-events="none">
            <rect x=${f.x - 6 - S} y=${f.y - 17} width=${S} height="13" rx="4"></rect>
            <text x=${f.x - 2 - S} y=${f.y - 7.5}>${$}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, s = Date.now();
    return P`${e.blocks.map((n) => {
      const i = t.timer(n.id, s), a = e.model.catalog.get(n.type);
      if (!i || !a) return "";
      const { w: r, h: l } = lt(a, n.params), c = i.pt > 0 ? Math.min(1, Math.max(0, 1 - i.left / i.pt)) : 1, h = ds(i.left), p = h.length * 5.8 + 20;
      return P`<g class="timer-live" pointer-events="none">
        <title>${d("Timer running: {left} of {pt} left", { left: ds(i.left), pt: ds(i.pt) })}</title>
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
    const i = nt(t, e).filter((y) => y.dir === "in" && /^IN\d+$/.test(y.name));
    if (!i.length) return "";
    const a = n.get(`${t.id}.K`), r = a ? s.value(a[0], a[1]) : t.params.K ?? e.input_defaults.K ?? 0, l = va(r, i.length), c = i[l], h = Zn(e), p = t.x + h.x - Vt * h.scale / 2, u = t.y + h.y - Qt * h.scale / 2, f = i.length > 1 ? 4 + 8 * l / (i.length - 1) : 4;
    return P`<g class="sel-live" pointer-events="none">
      <text x=${c.x + 8} y=${c.y + 3.5}>${c.name}</text>
      <circle cx=${c.x} cy=${c.y} r="4"></circle>
      <g transform="translate(${p} ${u}) scale(${h.scale})">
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
  renderWires(t) {
    const e = this.editor, s = this.live, n = li(t.lines), i = t.lines.map((r, l) => ({ l: r, d: Do(r.pts, n[l]), gap: jo(r.pts, n[l]) })).filter((r) => r.d), a = new Set(t.junctions.map((r) => `${r.x},${r.y}`));
    return P`${ns(
      t.lines,
      (r) => r.key,
      (r, l) => {
        const c = fn(r.pts, void 0, n[l], void 0, a), h = e.wireSelection.has(r.key), p = !!r.wire.delay, u = s && r.type === "BOOL" ? Re(s.value(r.wire.from[0], r.wire.from[1])) : "";
        return P`<g class="wire-g ${r.type ?? ""} ${h ? "selected" : ""} ${p ? "delay" : ""} ${u}" data-wire=${r.key}
          @mouseenter=${() => this.hoverBridge(r.key, !0)} @mouseleave=${() => this.hoverBridge(r.key, !1)}>
          <title>${r.key.replace(">", " → ")}${p ? ` (${d("feedback, delayed by 1 step")})` : ""}
${d("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${c}></path><path class="wire" d=${c}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${i.map((r) => r.gap).join("")}></path>${i.map(({ l: r, d: l }) => {
      const c = s && r.type === "BOOL" ? Re(s.value(r.wire.from[0], r.wire.from[1])) : "", h = e.wireSelection.has(r.key);
      return P`<g class="wire-g ${r.type ?? ""} ${h ? "selected" : ""} ${r.wire.delay ? "delay" : ""} ${c}" data-bridge=${r.key}><path class="wire bridge" d=${l}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (r) => P`<g class="junction ${r.type ?? ""}" data-junction=${r.net}>
        <title>${d("Junction of {net} – drag to move, double-click: automatic", { net: r.net })}</title>
        <circle class="hit" cx=${r.x} cy=${r.y} r="7"></circle><circle class="dot" cx=${r.x} cy=${r.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const s = t.b.x >= t.a.x ? ei(t.a, t.b) : [t.a, t.b];
    return P`
      <g class="targets">
        ${t.targets.map(
      (n) => P`<circle class="target ${n.ok ? "ok" : "bad"}" cx=${n.x} cy=${n.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${fn(s)}></path>`;
  }
  render() {
    var f, y;
    const t = this.editor;
    if (!t) return v``;
    const e = t.viewport, s = t.dragOffset, n = t.marquee, i = U * 2 * e.scale, a = t.selection.list().join(","), r = t.wireSelection.list().join(","), l = t.layout(), c = t.wirePreview, h = new Set(t.wires.map((m) => `${m.to[0]}.${m.to[1]}`)), p = Fn(t.refs, t.model.plan), u = (m) => new Set(Object.keys(zt(t.model.catalog.get(m.type), m.params)).filter((g) => !h.has(`${m.id}.${g}`)));
    return v`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(m) => m.preventDefault()}>
        <defs>
          <pattern id="grid" width=${i} height=${i} patternUnits="userSpaceOnUse"
                   x=${(e.x % i + i) % i} y=${(e.y % i + i) % i}>
            <circle class="grid-dot" cx="1" cy="1" r=${e.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="frames">
            ${Xt([t.model, t.model.version, a, t.sheet, (f = t.frameResize) == null ? void 0 : f.w, (y = t.frameResize) == null ? void 0 : y.h], () => {
      const m = t.frameResize;
      return ns(
        t.blocks.filter((g) => g.type === xt),
        (g) => g.id,
        (g) => fi(g, t.selection.has(g.id), m && m.id === g.id ? m : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${Xt([l, r, this.live, this.liveVersion], () => this.renderWires(l))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks">
            ${Xt(
      [t.model, t.model.version, a, t.sheet, t.serverRefs],
      () => ns(
        t.blocks.filter((m) => m.type !== xt),
        (m) => m.id,
        (m) => xn(m, t.model.catalog.get(m.type), t.selection.has(m.id), u(m), p.get(m.id))
      )
    )}
          </g>
          ${Xt([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${Xt([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var m;
      return (m = this.live) != null && m.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${Xt([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${s ? P`<g class="drag" transform="translate(${s.dx} ${s.dy})" opacity="0.6">
                ${t.blocks.filter((m) => s.ids.has(m.id)).map((m) => xn(m, t.model.catalog.get(m.type), !0))}
              </g>` : ""}
          ${c ? this.renderPreview(c, e.scale) : ""}
          ${n ? P`<rect class="marquee" x=${n.x} y=${n.y} width=${n.w} height=${n.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.blocks.length ? "" : v`<div class="empty"><div><b>${d("Empty plan")}</b>${d("Drag blocks here from the library")}</div></div>`}
      ${t.hint ? v`<div class="hint">${t.hint}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : ""}
      <div class="zoom">
        <button title=${d("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${Q("minus", 16)}</button>
        <span class="pct">${Math.round(e.scale * 100)} %</span>
        <button title=${d("Zoom in")} @click=${() => this.zoomStep(1.25)}>${Q("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${d("Fit (F)")} @click=${() => this.fit()}>${Q("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var s;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (s = this.editor) == null || s.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
Ns.styles = Lt`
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
    .empty b { display: block; color: var(--yaac-text); font-size: 16px; margin-bottom: 4px; }
  `;
let St = Ns;
ae([
  F({ attribute: !1 })
], St.prototype, "editor");
ae([
  F({ attribute: !1 })
], St.prototype, "live");
ae([
  F({ type: Number })
], St.prototype, "liveVersion");
ae([
  T()
], St.prototype, "forceEdit");
ae([
  T()
], St.prototype, "constEdit");
ae([
  T()
], St.prototype, "timerTick");
customElements.define("yaac-canvas", St);
var $a = Object.defineProperty, qe = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && $a(t, e, n), n;
};
const xs = {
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
function ka(o, t = "") {
  const e = t.trim().toLowerCase(), s = /* @__PURE__ */ new Map();
  for (const n of Object.keys(xs)) s.set(n, []);
  for (const n of o) {
    const i = `${n.type} ${n.symbol} ${n.title} ${n.desc} ${d(xs[n.category] ?? "")}`;
    e && !i.toLowerCase().includes(e) || (s.has(n.category) || s.set(n.category, []), s.get(n.category).push(n));
  }
  return [...s].filter(([, n]) => n.length);
}
const wa = ["math_adv", "templates"];
function Ma(o, t) {
  const e = t.trim().toLowerCase(), s = o.filter((i) => !e || `${i.name} ${i.desc ?? ""}`.toLowerCase().includes(e)), n = (i, a) => i.name.localeCompare(a.name);
  return { templates: s.filter((i) => i.builtin).sort(n), own: s.filter((i) => !i.builtin) };
}
function ps(o, t, e) {
  return !e.trim() && t.has(o);
}
const Rs = class Rs extends mt {
  constructor() {
    super(...arguments), this.collapsed = new Set(wa), this.catalog = [], this.snippets = [], this.filter = "";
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
    return v`<div class="item snip" draggable="true"
        title=${`${t.name}
${t.desc ?? ""}
${d("{n} blocks – drag or click to insert", { n: t.blocks.length })}`}
        @click=${() => this.emit("yaac-snippet-insert", { id: t.id })}
        @dragstart=${(e) => {
      e.dataTransfer.setData(vs, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
    }}>
        <span class="sym snipsym ${t.builtin ? "tpl" : ""}">${t.blocks.length}</span>
        <span class="text"><span class="name">${t.name}</span><span class="type">${t.desc || "Snippet"}</span></span>
        ${t.builtin ? "" : v`<span class="del" title=${d("Delete snippet")} @click=${(e) => {
      e.stopPropagation(), this.emit("yaac-snippet-delete", { id: t.id });
    }}>×</span>`}
      </div>`;
  }
  render() {
    const t = ka(this.catalog, this.filter), { templates: e, own: s } = Ma(this.snippets, this.filter), n = ps("templates", this.collapsed, this.filter);
    return v`
      <label class="search">
        ${Q("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${d("Search blocks")} .value=${this.filter}
               @input=${(i) => this.filter = i.target.value} />
      </label>
      <div class="list">
        ${e.length ? v`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${n ? "shut" : ""}">▾</span>${d("Templates")}<span>${e.length}</span>
            </h4>
            ${(n ? [] : e).map((i) => this.snippetItem(i))}` : ""}
        ${s.length ? v`<h4>Snippets<span>${s.length}</span></h4>
            ${s.map((i) => this.snippetItem(i))}` : ""}
        ${t.length || s.length || e.length ? "" : v`<div class="none">${d("Nothing found")}</div>`}
        ${t.map(
      ([i, a]) => v`
            <h4 class="fold" @click=${() => this.toggle(i)}>
              <span class="caret ${ps(i, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${d(xs[i] ?? i)}<span>${a.length}</span>
            </h4>
            ${(ps(i, this.collapsed, this.filter) ? [] : a).map(
        (r) => v`
                <div class="item" draggable="true" title=${`${r.title} (${r.type})
${r.desc}`}
                     @dragstart=${(l) => {
          l.dataTransfer.setData(gs, r.type), l.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${Ge(r.type) ? Fo(r.type) : r.symbol}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
Rs.styles = Lt`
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
let Gt = Rs;
qe([
  T()
], Gt.prototype, "collapsed");
qe([
  F({ attribute: !1 })
], Gt.prototype, "catalog");
qe([
  F({ attribute: !1 })
], Gt.prototype, "snippets");
qe([
  T()
], Gt.prototype, "filter");
customElements.define("yaac-library", Gt);
const Sa = ["number", "input_number"], Ea = [...Sa, "climate", "light"], Aa = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], _a = /* @__PURE__ */ new Set([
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
]), Oa = [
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
], Ca = ["sensor", "number", "input_number", "counter"], Pa = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function Na(o) {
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
function mi(o, t, e = "") {
  if (o.startsWith("weather.")) return !0;
  const s = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : Pa).some((n) => Na(s[n]));
}
function Ra(o, t) {
  const e = String(t.entity_id ?? ""), s = o[e];
  if (!e) return null;
  if (s && !mi(e, s, String(t.attribute ?? ""))) return d("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const n = t.hours_back, i = n === void 0 || n === "" ? 24 : Number(n), a = String(t.field || "temperature");
  return !e.startsWith("weather.") || !s || !(i > 0) || t.history_entity || a in (s.attributes ?? {}) ? null : d("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: a });
}
function La(o, t = "entity_id") {
  var i, a;
  if (!(t in o.params)) return null;
  if (((i = o.meta[t]) == null ? void 0 : i.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (a = o.meta[t]) == null ? void 0 : a.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const s = Object.values(o.outputs), n = Object.values(o.inputs);
  return !n.length && s.length ? { dir: "in", type: s[0] } : n.length ? { dir: "out", type: n[0] } : null;
}
function za(o, t, e) {
  const s = o.split(".")[0];
  if (e.forecast) return mi(o, t);
  if (e.domains) return e.domains.includes(s);
  if (e.dir === "out") return (e.type === "BOOL" ? Aa : Ea).includes(s);
  const n = t.state, i = n === "unavailable" || n === "unknown";
  return e.type === "BOOL" ? Oa.includes(s) || _a.has(n) : Ca.includes(s) && i || n.trim() !== "" && Number.isFinite(Number(n));
}
function Ta(o, t, e = "", s = !1, n = 100) {
  var r, l;
  const i = e.toLowerCase().split(/\s+/).filter(Boolean), a = [];
  for (const c of Object.keys(o).sort()) {
    const h = o[c];
    if (t && !s && !za(c, h, t)) continue;
    const p = String(((r = h.attributes) == null ? void 0 : r.friendly_name) ?? ""), u = `${c} ${p}`.toLowerCase();
    if (i.every((f) => u.includes(f)) && (a.push({ id: c, name: p, state: h.state, unit: String(((l = h.attributes) == null ? void 0 : l.unit_of_measurement) ?? "") }), a.length >= n))
      break;
  }
  return a;
}
function Ha(o, t) {
  var e;
  return Object.keys(((e = o[t]) == null ? void 0 : e.attributes) ?? {}).filter((s) => s !== "friendly_name").sort();
}
const Os = Lt`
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
`, $n = "yaac-dialog-ghost";
var Ia = Object.defineProperty, Cs = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && Ia(t, e, n), n;
};
class re extends mt {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem($n) === "1", this.drag = null, this.onHostDown = (t) => {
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
    return v`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${d("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem($n, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
Cs([
  T()
], re.prototype, "dx");
Cs([
  T()
], re.prototype, "dy");
Cs([
  T()
], re.prototype, "ghost");
var Da = Object.defineProperty, le = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && Da(t, e, n), n;
};
const Ls = class Ls extends mt {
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
    return Ta(this.states, this.entityRole, t, this.all, 100);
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
    return v`
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "" : "missing"} .value=${this.value} placeholder=${d("e.g. sensor.temperature")}
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${e ? "" : v`<div class="warn">${d("Entity does not exist in Home Assistant")}</div>`}
      ${this.open ? v`<div class="list" @pointerdown=${(s) => s.preventDefault()}>
            ${t.length ? t.map(
      (s, n) => v`<div class="opt ${n === this.active ? "active" : ""}" @click=${() => this.choose(s.id)}>
                    <span class="id">${s.id}</span><span class="state">${s.state}${s.unit ? ` ${s.unit}` : ""}</span>
                    <span class="name">${s.name}</span></div>`
    ) : v`<div class="empty">${d("No matching entity")}</div>`}
            ${this.entityRole ? v`<div class="foot"><span>${t.length >= 100 ? d("First 100 matches") : d("{n} matches", { n: t.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(s) => this.all = s.target.checked} />
                    ${d("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
Ls.styles = Lt`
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
let Et = Ls;
le([
  F()
], Et.prototype, "value");
le([
  F({ attribute: !1 })
], Et.prototype, "states");
le([
  F({ attribute: !1 })
], Et.prototype, "entityRole");
le([
  T()
], Et.prototype, "open");
le([
  T()
], Et.prototype, "all");
le([
  T()
], Et.prototype, "active");
customElements.define("yaac-entity-picker", Et);
function ja(o, t, e) {
  const s = [...new Set(o.map((r) => r.trim()).filter(Boolean))], n = t.trim().toLocaleLowerCase();
  if (!e || !n) return s;
  const i = [], a = [];
  for (const r of s) {
    const l = r.toLocaleLowerCase();
    l.startsWith(n) ? i.push(r) : l.includes(n) && a.push(r);
  }
  return [...i, ...a];
}
var Ba = Object.defineProperty, ce = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && Ba(t, e, n), n;
};
const zs = class zs extends mt {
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
    return ja(this.options, this.value, this.typed);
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
    return s < 0 ? t : v`${t.slice(0, s)}<b>${t.slice(s, s + e.length)}</b>${t.slice(s + e.length)}`;
  }
  render() {
    const t = this.open ? this.shown : [];
    return v`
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
      ${this.open ? v`<div class="list" role="listbox" @pointerdown=${(e) => e.preventDefault()}>
            ${t.length ? t.map(
      (e, s) => v`<div class="opt ${s === this.active ? "active" : ""} ${e === this.value.trim() ? "cur" : ""}" role="option"
                    @click=${() => this.choose(e)}>${this.label(e)}</div>`
    ) : v`<div class="empty">${this.options.length ? d("No match – the text is used as typed") : d("No suggestions")}</div>`}
          </div>` : ""}`;
  }
};
zs.styles = Lt`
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
let At = zs;
ce([
  F()
], At.prototype, "value");
ce([
  F({ attribute: !1 })
], At.prototype, "options");
ce([
  F()
], At.prototype, "placeholder");
ce([
  F()
], At.prototype, "inputClass");
ce([
  T()
], At.prototype, "open");
ce([
  T()
], At.prototype, "active");
customElements.define("yaac-combo", At);
function He(o, t) {
  if (o.x0 === o.x1) return null;
  let e = o.y0 + (t - o.x0) * (o.y1 - o.y0) / (o.x1 - o.x0);
  return o.clamp && (e = Math.min(Math.max(e, Math.min(o.y0, o.y1)), Math.max(o.y0, o.y1))), e;
}
function Ua(o, t) {
  let e = Math.min(o.x0, o.x1), s = Math.max(o.x0, o.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), s = Math.max(s, t));
  const n = s - e || Math.abs(e) || 1, i = e - n * 0.25, a = s + n * 0.25, r = [i, a, o.x0, o.x1].map((p) => He(o, p)).filter((p) => p !== null);
  let l = Math.min(...r, o.y0, o.y1), c = Math.max(...r, o.y0, o.y1);
  const h = c - l || Math.abs(l) || 1;
  return l -= h * 0.1, c += h * 0.1, { xmin: i, xmax: a, ymin: l, ymax: c };
}
function kn(o, t, e = 5) {
  const s = (t - o) / e;
  if (!(s > 0) || !Number.isFinite(s)) return [o];
  const n = 10 ** Math.floor(Math.log10(s)), i = [1, 2, 2.5, 5, 10].map((r) => r * n).find((r) => r >= s), a = [];
  for (let r = Math.ceil(o / i) * i; r <= t + i * 1e-9; r += i) a.push(Math.round(r / i) * i);
  return a;
}
var Fa = Object.defineProperty, Ps = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && Fa(t, e, n), n;
};
const gt = 460, bt = 230, dt = 44, _t = 12, Dt = 10, jt = 26, Ts = class Ts extends mt {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return v`<div class="none">${d("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = Ua(t, this.live), s = (u) => dt + (u - e.xmin) / (e.xmax - e.xmin) * (gt - dt - _t), n = (u) => Dt + (1 - (u - e.ymin) / (e.ymax - e.ymin)) * (bt - Dt - jt), a = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((u) => `${s(u)},${n(He(t, u))}`).join(" "), r = (u) => xe(u, "REAL"), l = (u, f, y) => {
      const m = y.length * 6.2 + 10, g = Math.min(Math.max(u + 8, dt), gt - _t - m), $ = Math.max(f - 22, Dt);
      return P`<g class="lbl"><rect x=${g} y=${$} width=${m} height="17" rx="5"></rect><text x=${g + 5} y=${$ + 12.5}>${y}</text></g>`;
    }, c = this.hoverX, h = c === null ? null : He(t, c), p = this.live === void 0 ? null : He(t, this.live);
    return v`<svg viewBox="0 0 ${gt} ${bt}"
      @pointermove=${(u) => {
      const f = u.currentTarget.getBoundingClientRect(), y = (u.clientX - f.left) / f.width * gt;
      this.hoverX = y < dt || y > gt - _t ? null : e.xmin + (y - dt) / (gt - dt - _t) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${kn(e.xmin, e.xmax, 6).map((u) => P`<line class="grid" x1=${s(u)} x2=${s(u)} y1=${Dt} y2=${bt - jt}></line>
        <text class="tick" x=${s(u)} y=${bt - jt + 14} text-anchor="middle">${r(u)}</text>`)}
      ${kn(e.ymin, e.ymax, 5).map((u) => P`<line class="grid" x1=${dt} x2=${gt - _t} y1=${n(u)} y2=${n(u)}></line>
        <text class="tick" x=${dt - 5} y=${n(u) + 3.5} text-anchor="end">${r(u)}</text>`)}
      <line class="axis" x1=${dt} x2=${gt - _t} y1=${bt - jt} y2=${bt - jt}></line>
      <line class="axis" x1=${dt} x2=${dt} y1=${Dt} y2=${bt - jt}></line>
      <text class="tick" x=${gt - _t} y=${bt - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${Dt + 8}>OUT</text>
      <polyline class="curve" points=${a}></polyline>
      <circle class="pt" cx=${s(t.x0)} cy=${n(t.y0)} r="4"></circle>
      <circle class="pt" cx=${s(t.x1)} cy=${n(t.y1)} r="4"></circle>
      ${p !== null && this.live !== void 0 ? P`<circle class="live" cx=${s(this.live)} cy=${n(p)} r="5.5"><title>${d("current")}</title></circle>
            ${c === null ? l(s(this.live), n(p), `IN ${r(this.live)} → ${r(p)}`) : ""}` : ""}
      ${c !== null && h !== null ? P`<line class="cross" x1=${s(c)} x2=${s(c)} y1=${Dt} y2=${bt - jt}></line>
            <line class="cross" x1=${dt} x2=${gt - _t} y1=${n(h)} y2=${n(h)}></line>
            <circle class="hit" cx=${s(c)} cy=${n(h)} r="3.5"></circle>
            ${l(s(c), n(h), `${r(c)} → ${r(h)}`)}` : ""}
    </svg>`;
  }
};
Ts.styles = Lt`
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
let se = Ts;
Ps([
  F({ attribute: !1 })
], se.prototype, "cfg");
Ps([
  F({ attribute: !1 })
], se.prototype, "live");
Ps([
  T()
], se.prototype, "hoverX");
customElements.define("yaac-scale-chart", se);
function Va(o) {
  return o.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, s = ""] = t.split("=", 2), n = e.trim().split(/\s+/), i = n.pop() ?? "";
    return { days: n.join(" "), time: i, value: s.trim() };
  });
}
function us(o) {
  return o.filter((t) => t.time.trim()).map((t) => ({ ...t, key: Wa(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function Wa(o) {
  const [t, e = "0"] = o.split(":"), s = Number(t) * 60 + Number(e);
  return Number.isFinite(s) ? s : 9999;
}
var Ka = Object.defineProperty, ct = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && Ka(t, e, n), n;
};
const Hs = class Hs extends re {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.liveInputs = {}, this.raw = {}, this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !(t.composedPath()[0] instanceof HTMLTextAreaElement)) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = ea(this.entry, this.block.params);
    const t = this.block.params, e = {};
    for (const s of this.fields) {
      const n = Object.prototype.hasOwnProperty.call(t, s.key), i = n ? t[s.key] : s.default;
      s.kind === "bool" ? e[s.key] = !!i : s.kind === "optional" ? e[s.key] = i == null ? "" : s.type === "BOOL" ? String(!!i) : we(i) : s.kind === "number" ? e[s.key] = n ? we(i) : "" : e[s.key] = String(i ?? "");
    }
    this.raw = e, this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1, this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  parsed() {
    return this.fields.map((t) => ({ f: t, r: gn(t, this.raw[t.key]) }));
  }
  apply() {
    var a, r;
    const t = this.parsed();
    if (t.some(({ r: l }) => !l.ok) || this.idProblem()) return;
    const e = Wt in this.block.params ? { [Wt]: this.block.params[Wt] } : {};
    for (const { f: l, r: c } of t)
      l.input && this.wired.has(l.key) ? l.key in this.block.params && (e[l.key] = this.block.params[l.key]) : c.ok && c.value !== void 0 && (e[l.key] = c.value);
    const s = {};
    for (const [l, c] of Object.entries(this.expose)) {
      const h = {};
      (a = c.name) != null && a.trim() && (h.name = c.name.trim()), (r = c.unit) != null && r.trim() && (h.unit = c.unit.trim()), s[l] = h;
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
    if (!this.idError) return v`${this.block.id}`;
    const t = this.idProblem();
    return v`<input type="text" class="id ${t ? "bad" : ""}" .value=${this.blockId} size=${Math.max(4, this.blockId.length)}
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
    const s = this.raw[t.key], n = t.input && this.wired.has(t.key), i = (c) => this.set(t.key, c.target.value), a = (c) => this.set(t.key, c.detail.value);
    if (t.kind === "entity")
      return v`<yaac-entity-picker .value=${String(s)} .states=${this.states} .entityRole=${La(this.entry, t.key)}
        @change=${(c) => this.set(t.key, c.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return v`<label class="check"><input type="checkbox" .checked=${!!s} ?disabled=${n}
        @change=${(c) => this.set(t.key, c.target.checked)} />${d(s ? "1 (on)" : "0 (off)")}</label>`;
    if (t.kind === "choice")
      return v`<select .value=${String(s)} @change=${i}>
        ${t.meta.options.map((c) => v`<option value=${c} ?selected=${c === String(s)}>${c}</option>`)}</select>`;
    if (t.kind === "optional" && t.type === "BOOL")
      return v`<select .value=${String(s)} @change=${i}>
        <option value="" ?selected=${s === ""}>${d("empty: hold last value")}</option>
        <option value="false" ?selected=${s === "false"}>${d("0 (off)")}</option>
        <option value="true" ?selected=${s === "true"}>${d("1 (on)")}</option></select>`;
    if (this.entry.category === "ref" && t.key === "name")
      return v`<yaac-combo placeholder=${d("e.g. setpoint_living")} .value=${String(s)} .options=${this.refNames} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && ((l = t.meta.suggest) != null && l.length))
      return v`<yaac-combo .value=${String(s)} .options=${t.meta.suggest} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const c = Va(String(s)), h = (u, f, y) => this.set(t.key, us(c.map((m, g) => g === u ? { ...m, [f]: y } : m))), p = (u, f, y, m) => v`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${m}" placeholder=${y} .value=${c[u][f]} @change=${(g) => h(u, f, g.target.value)} />`;
      return v`<div class="program">
        ${c.map(
        (u, f) => v`<div class="prow">
            ${p(f, "days", d("daily"), "7em")} ${p(f, "time", "06:00", "4.5em")} = ${p(f, "value", "0", "4em")}
            <button type="button" title=${d("Delete row")} @click=${() => this.set(t.key, us(c.filter((y, m) => m !== f)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, us([...c, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${d("Switch point")}</button>
        ${e ? v`<input type="text" class="bad" .value=${String(s)} @input=${i} />` : D}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const c = String(this.raw.entity_id ?? "");
      return v`<yaac-combo .value=${String(s)} placeholder=${d("empty = state")} .options=${Ha(this.states, c)} @change=${a}></yaac-combo>`;
    }
    const r = t.kind === "optional" ? d("empty: hold last value") : t.kind === "number" ? d("Default {value}", { value: we(t.default) }) : "";
    return v`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(s)} placeholder=${n ? d("wired") : r} ?disabled=${n} @input=${i} />`;
  }
  renderField(t, e) {
    const s = t.meta.unit ? v` <span class="unit">[${t.meta.unit}]</span>` : D;
    return v`<div class="row">
      <label title=${t.key}>${t.key}${s}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? v`<div class="err">${e}</div>` : D}
        ${t.desc ? v`<div class="help">${t.desc}${t.input && this.wired.has(t.key) ? ` · ${d("wired")}` : ""}</div>` : D}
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
    if (!t.length || this.entry.type.startsWith("OUT_")) return D;
    const e = (s, n, i) => {
      var a;
      return v`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((a = this.expose[s]) == null ? void 0 : a[n]) ?? ""} placeholder=${i}
      @input=${(r) => this.setExpose(s, { ...this.expose[s], [n]: r.target.value })} />`;
    };
    return v`<h3>${d("Expose as HA sensor")}</h3>
      ${t.map(([s, n]) => {
      const i = s in this.expose;
      return v`<div class="row">
          <label class="check"><input type="checkbox" .checked=${i}
            @change=${(a) => this.setExpose(s, a.target.checked ? {} : null)} />${s}</label>
          <div>
            ${i ? v`${e(s, "name", d("Name (empty = plan, block, output)"))}
                  ${n === "BOOL" ? D : e(s, "unit", d("Unit, e.g. °C"))}
                  <div class="help">${n === "BOOL" ? "binary_sensor" : "sensor"}, ${d("entity ID follows the name")}</div>` : v`<div class="help">${n}</div>`}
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
    return this.entry.retain ? v`<h3>${d("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(t) => this.retain = t.target.checked} />${d("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? d("Continues where it stopped (time while HA is off does not count)") : d("Starts from scratch after a restart")}</div>` : D;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs);
    return t.length ? v`<h3>${d("Manual mode")}</h3>
      ${t.map(([e, s]) => {
      const n = this.hand[e], i = s === "BOOL" ? v`<label class="check"><input type="checkbox" .checked=${!!(n != null && n.value)}
                @change=${(a) => this.setHand(e, { value: a.target.checked })} />${d("Manual value 1")}</label>` : v`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(n == null ? void 0 : n.value) === null || (n == null ? void 0 : n.value) === void 0 ? "" : String(n.value)} placeholder=${d("Manual value")}
                @input=${(a) => {
        const r = parseFloat(a.target.value);
        this.setHand(e, { value: Number.isFinite(r) ? r : 0 });
      }} />`;
      return v`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(n != null && n.on)}
            @change=${(a) => this.setHand(e, { on: a.target.checked })} />${e}</label>
          <div>
            ${i}
            <label class="check"><input type="checkbox" .checked=${!!(n != null && n.ha)}
              @change=${(a) => this.setHand(e, { ha: a.target.checked })} />${d("Controllable in HA")}</label>
            <div class="help">${n != null && n.on ? d("Output is at the manual value") : d("Automatic")}${n != null && n.ha ? ` · ${d("switch “… Manual” + {kind} “… Manual value”", { kind: s === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : D;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const s = this.liveInputs[e];
      if (this.wired.has(e) && typeof s == "number") return s;
      const n = this.fields.find((r) => r.key === e), i = n ? gn(n, this.raw[e]) : null, a = i != null && i.ok && typeof i.value == "number" ? i.value : Number((n == null ? void 0 : n.default) ?? 0);
      return Number.isFinite(a) ? a : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return v`<h3>${d("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">${d("Hover over the chart: IN → OUT.")} ${typeof t == "number" ? d("Green dot: current value.") : ""}</div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? Ra(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), s = new Map(e.map(({ f: l, r: c }) => [l.key, c.ok ? void 0 : c.error])), n = this.fields.filter((l) => !l.input), i = this.fields.filter((l) => l.input), a = this.idProblem(), r = !!a || e.some(({ f: l, r: c }) => !c.ok && !(l.input && this.wired.has(l.key)));
    return v`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${d("Properties {id}", { id: this.block.id })} @pointerdown=${(l) => l.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${t.desc ? v`<p class="desc">${t.desc}</p>` : D}
          ${a ? v`<p class="err">${a}</p>` : D}
          ${this.blockId.trim() !== this.block.id && !a && Object.keys(this.block.expose ?? {}).length ? v`<p class="warn">${d("Exposed outputs of this block become new HA entities after renaming.")}</p>` : D}
          ${this.warning() ? v`<p class="warn">${this.warning()}</p>` : D}
          ${n.length ? v`<h3>${d("Parameters")}</h3>${n.map((l) => this.renderField(l, s.get(l.key)))}` : D}
          ${i.length ? v`<h3>${d("Constants at inputs")}</h3>${i.map((l) => this.renderField(l, s.get(l.key)))}` : D}
          ${t.type === "SCALE" ? this.renderScale() : D}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${t.type === "NOTE" ? d("Text") : t.type === "FRAME" ? d("Title") : d("Comment")}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2}
            placeholder=${t.type === "NOTE" ? d("Text of the note") : t.type === "FRAME" ? d("e.g. Outdoor temperature") : d("Shown below the block")} .value=${this.comment}
            @input=${(l) => this.comment = l.target.value}></textarea>
        </div>
        <footer>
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
Hs.styles = Os;
let it = Hs;
ct([
  F({ attribute: !1 })
], it.prototype, "block");
ct([
  F({ attribute: !1 })
], it.prototype, "entry");
ct([
  F({ attribute: !1 })
], it.prototype, "wired");
ct([
  F({ attribute: !1 })
], it.prototype, "refNames");
ct([
  F({ attribute: !1 })
], it.prototype, "states");
ct([
  F({ attribute: !1 })
], it.prototype, "idError");
ct([
  F({ attribute: !1 })
], it.prototype, "liveInputs");
ct([
  T()
], it.prototype, "raw");
ct([
  T()
], it.prototype, "comment");
ct([
  T()
], it.prototype, "blockId");
ct([
  T()
], it.prototype, "expose");
ct([
  T()
], it.prototype, "hand");
ct([
  T()
], it.prototype, "retain");
customElements.define("yaac-block-dialog", it);
var Ga = Object.defineProperty, Tt = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && Ga(t, e, n), n;
};
const Is = class Is extends re {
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
    return { name: this.name.trim(), mode: this.mode, cycle_ms: As(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(vn(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = vn(this.values), e = (s) => (n) => s(n.target.value);
    return v`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${d("Plan settings")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${d("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${d("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((s) => this.name = s)} />
            ${t.name ? v`<div class="err">${t.name}</div>` : D}</div></div>
          <div class="row"><label>${d("Group")}</label><div>
            <yaac-combo placeholder=${d(kt)} .value=${this.group} .options=${this.groups}
              @change=${(s) => this.group = s.detail.value}></yaac-combo></div></div>
          <div class="row"><label>${d("Mode")}</label><div>
            <select .value=${this.mode} @change=${e((s) => this.mode = s)}>
              <option value="event" ?selected=${this.mode === "event"}>${d("Event")}</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>${d("Cycle")}</option>
            </select>
            <div class="help">${this.mode === "event" ? d("Evaluates only when an input changes or a timer block wakes up.") : d("Evaluates the whole plan at a fixed interval.")}</div></div></div>
          ${this.mode === "cycle" ? v`<div class="row"><label>${d("Cycle time")} <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((s) => this.cycle = s)} />
                ${t.cycle_ms ? v`<div class="err">${t.cycle_ms}</div>` : D}</div></div>` : D}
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
Is.styles = Os;
let yt = Is;
Tt([
  F({ attribute: !1 })
], yt.prototype, "plan");
Tt([
  F({ type: Boolean })
], yt.prototype, "saved");
Tt([
  T()
], yt.prototype, "name");
Tt([
  T()
], yt.prototype, "mode");
Tt([
  T()
], yt.prototype, "cycle");
Tt([
  T()
], yt.prototype, "enabled");
Tt([
  T()
], yt.prototype, "group");
Tt([
  F({ attribute: !1 })
], yt.prototype, "groups");
customElements.define("yaac-plan-dialog", yt);
var qa = Object.defineProperty, Pe = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && qa(t, e, n), n;
};
const Ds = class Ds extends re {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(me)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((s) => this.picked.has(me(s))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const s = new Set(this.picked);
    e ? s.add(me(t)) : s.delete(me(t)), this.picked = s;
  }
  where(t) {
    const e = t.sheet_name || t.sheet;
    return t.plan_id === this.planId ? `${e} · ${t.block_id}` : `${t.plan_name} / ${e} · ${t.block_id}`;
  }
  render() {
    return v`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${d("Rename reference")} @pointerdown=${(t) => t.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${d("Rename reference")}</h2>
          <div class="sub">${this.from} → ${this.to}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="help">${d("These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):")}</div>
          ${this.links.map(
      (t) => v`<label class="check"><input type="checkbox" .checked=${this.picked.has(me(t))}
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
Ds.styles = Os;
let Rt = Ds;
Pe([
  F()
], Rt.prototype, "from");
Pe([
  F()
], Rt.prototype, "to");
Pe([
  F()
], Rt.prototype, "planId");
Pe([
  F({ attribute: !1 })
], Rt.prototype, "links");
Pe([
  T()
], Rt.prototype, "picked");
const me = (o) => `${o.plan_id}/${o.block_id}`;
customElements.define("yaac-ref-rename-dialog", Rt);
function yi(o, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(o.plan.blocks.filter((s) => e.has(s.id))),
    wires: structuredClone(o.plan.wires.filter((s) => e.has(s.from[0]) && e.has(s.to[0])))
  };
}
function Ja(o) {
  try {
    const t = JSON.parse(o);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? t : null;
  } catch {
    return null;
  }
}
function wn(o, t, e, s) {
  const n = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map(), a = t.blocks.filter((c) => o.catalog.has(c.type)).map((c) => {
    const h = o.newId(c.type, n);
    return n.add(h), i.set(c.id, h), { ...structuredClone(c), id: h, x: c.x + e, y: c.y + s };
  }), r = t.wires.filter((c) => i.has(c.from[0]) && i.has(c.to[0])).map((c) => ({ ...c, from: [i.get(c.from[0]), c.from[1]], to: [i.get(c.to[0]), c.to[1]] })), l = new di(a, r);
  return l.label = d("Paste"), l;
}
function Xa(o, t, e, s) {
  const n = yi(o, t), i = Math.min(...n.blocks.map((r) => r.x)), a = Math.min(...n.blocks.map((r) => r.y));
  for (const r of n.blocks)
    r.x -= i, r.y -= a, delete r.sheet, delete r.hand;
  return { id: s, name: e.trim(), blocks: n.blocks, wires: n.wires };
}
function Za(o, t) {
  const e = `snip_${o.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, s = new Set(t);
  let n = e;
  for (let i = 2; s.has(n); i++) n = `${e}_${i}`;
  return n;
}
const Mn = 1600, Ya = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], Qa = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), Sn = /^(OUT_|REF_OUT_)/;
function tr(o, t, e, s) {
  var ot, et;
  const n = new Map(o.map((x) => [x.id, x])), i = (x) => {
    const _ = n.get(x);
    return lt(e.catalog.get(_.type), _.params, _.comment);
  }, a = new Map(o.map((x) => [x.id, ti(x, i(x.id).w)])), r = (x) => a.get(x).ext, l = (x) => {
    var _;
    return Object.keys(((_ = e.catalog.get(n.get(x).type)) == null ? void 0 : _.inputs) ?? {});
  }, c = new Map(o.map((x) => [x.id, []])), h = new Map(o.map((x) => [x.id, []]));
  for (const x of t)
    x.from[0] !== x.to[0] && ((ot = c.get(x.to[0])) == null || ot.push(x), (et = h.get(x.from[0])) == null || et.push(x));
  for (const [x, _] of c) {
    const R = l(x);
    _.sort((L, B) => R.indexOf(L.to[1]) - R.indexOf(B.to[1]));
  }
  const p = (x) => !c.get(x).length, u = new Map(o.map((x) => [x.id, []])), f = /* @__PURE__ */ new Map(), y = (x) => {
    f.set(x, 1);
    for (const _ of h.get(x)) {
      const R = _.to[0];
      f.get(R) !== 1 && (u.get(x).includes(R) || u.get(x).push(R), f.has(R) || y(R));
    }
    f.set(x, 2);
  }, m = [...o].sort((x, _) => x.y - _.y || x.x - _.x);
  m.forEach((x) => p(x.id) && !f.has(x.id) && y(x.id)), m.forEach((x) => !f.has(x.id) && y(x.id));
  const g = new Map(o.map((x) => [x.id, /* @__PURE__ */ new Set()]));
  for (const [x, _] of u) for (const R of _) g.get(R).add(x);
  const $ = /* @__PURE__ */ new Map(), S = /* @__PURE__ */ new Map();
  let w = 0;
  const N = (x, _) => {
    $.set(x, _);
    const R = c.get(x).filter((O) => g.get(x).has(O.from[0])), L = R.filter((O) => !$.has(O.from[0])), B = (O) => !(s.skipControl && Qa.has(O.to[1])), C = L.find((O) => B(O) && !p(O.from[0])) ?? L.find(B) ?? L.find((O) => !p(O.from[0]));
    C && (S.set(x, C), N(C.from[0], _));
    for (const O of R) $.has(O.from[0]) || N(O.from[0], w++);
  }, b = m.filter((x) => Sn.test(x.type) || !h.get(x.id).length && !p(x.id));
  for (const x of b) $.has(x.id) || N(x.id, w++);
  for (const x of m) $.has(x.id) || N(x.id, w++);
  const M = [], k = /* @__PURE__ */ new Set(), A = (x) => {
    k.add(x), u.get(x).forEach((_) => !k.has(_) && A(_)), M.push(x);
  };
  m.forEach((x) => !k.has(x.id) && A(x.id)), M.reverse();
  const z = (x, _) => Math.ceil((i(x).w + Math.max(s.gap, r(x) + r(_) + 30)) / I) * I, j = (x) => Sn.test(n.get(x).type) && !p(x), Z = (x) => {
    const _ = new Map(o.map((L) => [L.id, 0]));
    for (const L of M)
      for (const B of u.get(L)) x.has(`${L}>${B}`) || _.set(B, Math.max(_.get(B), _.get(L) + z(L, B)));
    const R = Math.ceil(Math.max(0, ...o.filter((L) => !j(L.id)).map((L) => _.get(L.id) + i(L.id).w + s.gap)) / I) * I;
    for (const L of o) j(L.id) && _.set(L.id, Math.max(_.get(L.id), R));
    return { x: _, width: Math.max(0, ...o.map((L) => _.get(L.id) + i(L.id).w)) };
  };
  let V = Z(/* @__PURE__ */ new Set());
  if (s.wrap && V.width > Mn) {
    const x = (L, B) => {
      for (const C of g.get(L)) B.has(C) || (B.add(C), x(C, B));
      return B;
    }, _ = /* @__PURE__ */ new Map();
    for (let L = 0; L < w; L++) {
      const B = /* @__PURE__ */ new Set();
      for (const E of o) $.get(E.id) === L && x(E.id, B);
      const C = /* @__PURE__ */ new Set([L, ...[...B].filter((E) => !p(E)).map((E) => $.get(E))]), O = [];
      for (const [E, H] of u) for (const W of H) C.has($.get(E)) && !C.has($.get(W)) && O.push(`${E}>${W}`);
      O.length && _.set([...C].sort().join(","), O);
    }
    const R = /* @__PURE__ */ new Set();
    for (let L = 0; L < 6 && V.width > Mn; L++) {
      let B = null;
      for (const C of _.values()) {
        if (C.every((H) => R.has(H))) continue;
        const O = /* @__PURE__ */ new Set([...R, ...C]);
        if (o.some((H) => g.get(H.id).size && [...g.get(H.id)].every((W) => O.has(`${W}>${H.id}`)))) continue;
        const E = Z(O);
        (!B || E.width < B.c.width) && (B = { links: C, c: E });
      }
      if (!B || B.c.width > V.width * 0.9) break;
      B.links.forEach((C) => R.add(C)), V = B.c;
    }
  }
  const J = V.x, q = (x, _, R) => {
    var L;
    return ((L = nt({ ...n.get(x), x: 0, y: 0 }, e.catalog.get(n.get(x).type)).find((B) => B.dir === _ && B.name === R)) == null ? void 0 : L.y) ?? 0;
  }, pt = /* @__PURE__ */ new Map(), at = [];
  let Y = 0;
  for (let x = 0; x < w; x++) {
    const _ = M.filter((E) => $.get(E) === x);
    if (!_.length) continue;
    const R = /* @__PURE__ */ new Map();
    for (const E of _) {
      const H = S.get(E);
      R.set(E, H && R.has(H.from[0]) ? R.get(H.from[0]) + q(H.from[0], "out", H.from[1]) - q(E, "in", H.to[1]) : 0);
    }
    for (const E of _) {
      let H = 0;
      for (const tt of c.get(E)) {
        const st = tt.from[0];
        if (tt === S.get(E) || !R.has(st) || st === E) continue;
        const qt = J.get(st) + i(st).w, Je = J.get(E), Jt = _.filter((ut) => ut !== st && ut !== E && J.get(ut) < Je && J.get(ut) + i(ut).w > qt);
        if (!Jt.length) continue;
        const he = R.get(E) + q(E, "in", tt.to[1]), ki = Jt.map((ut) => R.get(ut) - 16), Bs = Jt.map((ut) => R.get(ut) + i(ut).h + a.get(ut).h);
        he > Math.min(...ki) && he < Math.max(...Bs) && (H = Math.max(H, Math.max(...Bs) + U - he));
      }
      if (!H) continue;
      H = Math.ceil(H / I) * I;
      const W = /* @__PURE__ */ new Set([E]);
      for (const tt of _) {
        const st = S.get(tt);
        st && W.has(st.from[0]) && W.add(tt);
      }
      for (const tt of W) R.set(tt, R.get(tt) + H);
    }
    const L = Math.min(...R.values()), B = _.map((E) => {
      const H = i(E);
      return { id: E, x: J.get(E) - r(E), dy: R.get(E) - L, w: H.w + 2 * r(E), h: H.h + a.get(E).h };
    }), C = (E) => B.some(
      (H) => at.some((W) => H.x < W.x + W.w + 30 && W.x < H.x + H.w + 30 && E + H.dy < W.y + W.h && W.y < E + H.dy + H.h)
    );
    let O = Y;
    for (; C(O); ) O += I;
    for (const E of B)
      pt.set(E.id, { x: E.x + r(E.id), y: O + E.dy }), at.push({ x: E.x, y: O + E.dy - 16, w: E.w, h: E.h + 16 + s.vgap });
    Y = O;
  }
  return pt;
}
function er(o, t, e, s) {
  const n = new Map(o.map((h) => [h.id, { ...h, ...s.get(h.id) ?? {} }])), i = [];
  let a = 0, r = 0, l = 0;
  for (const h of t) {
    const p = n.get(h.from[0]), u = n.get(h.to[0]);
    if (!p || !u) continue;
    const f = nt(p, e.catalog.get(p.type)).find((m) => m.dir === "out" && m.name === h.from[1]), y = nt(u, e.catalog.get(u.type)).find((m) => m.dir === "in" && m.name === h.to[1]);
    !f || !y || (i.push({ x1: f.x, y1: f.y, x2: y.x, y2: y.y }), a += Math.abs(y.x - f.x) + Math.abs(y.y - f.y), Math.abs(y.y - f.y) > 1 && r++, y.x < f.x && l++);
  }
  let c = 0;
  for (let h = 0; h < i.length; h++)
    for (let p = h + 1; p < i.length; p++) {
      const u = i[h], f = i[p];
      Math.min(u.x2, f.x2) - Math.max(u.x1, f.x1) > 0 && (u.y1 - f.y1) * (u.y2 - f.y2) < 0 && c++;
    }
  return c * 1e3 + l * 500 + r * 40 + a / 10;
}
function sr(o, t, e) {
  const s = o.filter((f) => f.type !== Oe);
  if (s.length < 2) return [];
  const n = new Set(s.map((f) => f.id)), i = new Map(s.map((f) => [f.id, f])), a = t.filter((f) => n.has(f.from[0]) && n.has(f.to[0])), r = Math.min(...o.map((f) => f.x)), l = o.filter((f) => f.type === Oe).sort((f, y) => f.y - y.y || f.x - y.x), c = /* @__PURE__ */ new Map();
  let h = Math.min(...o.map((f) => f.y));
  for (const f of l)
    c.set(f.id, { x: K(r, I), y: K(h, I) }), h += lt(e.catalog.get(f.type), f.params, f.comment).h + 2 * U;
  l.length && (h += 2 * U), h = Math.ceil((h - U) / I) * I + U;
  const p = /* @__PURE__ */ new Set(), u = [];
  for (const f of Ya) {
    const y = tr(s, a, e, f), m = new Map([...y].map(([$, S]) => [$, nr(i.get($), S.x + r, S.y + h, e)]));
    lr(m, s, a, e);
    for (const [$, S] of c) m.set($, S);
    const g = [...m].map(([$, S]) => `${$}:${S.x},${S.y}`).join(";");
    p.has(g) || (p.add(g), u.push({ name: f.name, pos: m, score: er(s, a, e, m) }));
  }
  return u;
}
function nr(o, t, e, s) {
  const n = nt({ ...o, x: 0, y: 0 }, s.catalog.get(o.type))[0], i = n ? (n.y % I + I) % I : 0;
  return { x: K(t, I), y: K(e + i, I) - i };
}
function ir(o, t, e, s) {
  const n = new Map(t.map((h) => [h.id, { ...h, ...o.get(h.id) }])), i = [], a = [];
  for (const h of e) {
    const p = n.get(h.from[0]), u = n.get(h.to[0]), f = p && nt(p, s.catalog.get(p.type)).find((m) => m.dir === "out" && m.name === h.from[1]), y = u && nt(u, s.catalog.get(u.type)).find((m) => m.dir === "in" && m.name === h.to[1]);
    f && y && (i.push({ a: f, b: y, net: `${h.from[0]}.${h.from[1]}` }), a.push([h.from[0], h.to[0]]));
  }
  const r = [...n.values()].flatMap((h) => ii(h, s.catalog.get(h.type))), l = [...n.values()].map((h) => ({ id: h.id, r: { x: h.x, y: h.y, ...lt(s.catalog.get(h.type), h.params, h.comment) } })), c = [...n.values()].flatMap(
    (h) => oi(h, s.catalog.get(h.type)).flatMap((p) => p ? [{ id: h.id, r: p }] : [])
  );
  return { routes: ri(i, void 0, r).routes, nets: i.map((h) => h.net), ends: a, bodies: l, texts: c };
}
function or(o, t, e, s) {
  const { routes: n, nets: i, ends: a, bodies: r, texts: l } = ir(o, t, e, s), c = new Map(r.map((m) => [m.id, m.r])), h = [], p = (m) => {
    const g = n[m.n], [$, S] = a[m.n], w = g[0].y === m.c ? $ : g[g.length - 1].y === m.c ? S : void 0;
    return w === void 0 ? void 0 : c.get(w);
  }, u = (m, g, $, S) => {
    if (m.dir === "v") {
      const [M, k] = [g.x + 0.5, Math.min(m.c, g.x) - 0.5];
      return { axis: "x", at: m.c, from: $ ? M : k, why: S, alt: { axis: "x", at: m.c, from: $ ? k : M, why: S } };
    }
    const w = p(m), N = Math.min(m.c, g.y), b = (M) => {
      const k = w.x > g.x === M, A = g.x + (k === M ? 0.5 : -0.5);
      return k ? [A, 1 / 0] : [-1 / 0, A];
    };
    return $ ? !w || w.y > g.y + 0.5 ? { axis: "y", at: m.c, from: g.y + 0.5, why: S } : w.y < g.y - 0.5 ? { axis: "y", at: m.c, from: g.y - 0.5, why: S } : { axis: "y", at: m.c, from: w.y - 0.5, xr: b(!0), why: S } : !w || w.y < N - 0.5 ? { axis: "y", at: m.c, from: N - 0.5, why: S } : w.y > g.y + 0.5 ? { axis: "y", at: m.c, from: g.y + 0.5, why: S } : { axis: "y", at: m.c, from: g.y - 0.5, xr: b(!1), why: S };
  }, f = (m, g) => m.dir === "h" ? m.c > g.y + g.h / 2 : m.c > g.x + g.w / 2;
  for (const m of Ro(n, i, a, r, I)) h.push(u(m, m.r, f(m, m.r), `near ${m.id}`));
  for (const m of Lo(n, l)) {
    const g = c.get(m.id);
    h.push(u(m, g, m.dir === "h" ? m.r.y >= g.y + g.h - 0.5 : f(m, g), `text ${m.id}`));
  }
  const y = new Set(pn(n, i).map((m) => `${m.dir}${m.c}`));
  for (const m of pn(n, i, I)) {
    const g = m.dir === "v" ? m.c : m.lo;
    h.push({ axis: "x", at: g, from: g, why: "overlap", hard: y.has(`${m.dir}${m.c}`) || void 0 });
  }
  for (const m of zo(n)) h.push({ axis: m.dir === "h" ? "y" : "x", at: m.c, from: m.c - 0.5, why: "off raster" });
  if (!h.length)
    for (const m of Ho(n, i)) {
      const g = Math.min(m.corner, m.x) - 0.5;
      h.push({ axis: "x", at: g, from: g, cosmetic: !0, why: "tight" });
    }
  return h;
}
const ar = 60, rr = 10;
function lr(o, t, e, s) {
  let n = 3;
  const i = (u) => `${u.why}|${u.axis}|${u.at}|${u.from}`, a = (u) => `${u.why}|${u.axis}`, r = /* @__PURE__ */ new Set(), l = (u) => new Map([...u].map(([f, y]) => [f, { ...y }])), c = /* @__PURE__ */ new Set();
  let h = { n: 1 / 0, pos: l(o), first: "", kind: "" }, p = 0;
  for (let u = 0; u < ar; u++) {
    const f = or(o, t, e, s).filter((w) => !c.has(i(w))), y = f.filter((w) => w.axis === "y").sort((w, N) => w.at - N.at), m = f.filter((w) => w.axis === "x").sort((w, N) => w.at - N.at), g = f.filter((w) => w.hard).sort((w, N) => w.at - N.at)[0] ?? y[0] ?? m[0];
    if (!g || g.cosmetic && n-- <= 0) return;
    const $ = g.alt && r.has(a(g)) ? g.alt : g, S = f.length + 1e3 * f.filter((w) => w.hard).length;
    if (S < h.n)
      h = { n: S, pos: l(o), first: i(g), kind: g.alt && !r.has(a(g)) ? a(g) : "" }, p = 0;
    else if (++p >= rr) {
      for (const [w, N] of h.pos) o.set(w, { ...N });
      h.kind ? r.add(h.kind) : c.add(h.first), h = { n: 1 / 0, pos: l(o), first: "", kind: "" }, p = 0;
      continue;
    }
    for (const w of o.values()) w[$.axis] > $.from && (!$.xr || w.x > $.xr[0] && w.x < $.xr[1]) && (w[$.axis] += I);
  }
  if (h.n < 1 / 0) for (const [u, f] of h.pos) o.set(u, f);
}
const Le = ["x", "y", "xa", "xb"];
class cr {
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
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && Le.some((s) => e[s] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(Le.map((s) => [s, e[s]])));
        for (const s of Le) delete e[s];
      }
  }
  undo(t) {
    for (const [e, s] of this.prev) {
      const n = t.block(e);
      n && Object.assign(n, s);
    }
    for (const [e, s] of this.prevWires) for (const n of Le) s[n] !== void 0 && (e[n] = s[n]);
  }
}
class En {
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
const An = 0.2, _n = 4;
class hr {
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
    this.scale = Math.min(_n, Math.max(An, this.scale * e)), this.x = t.x - s.x * this.scale, this.y = t.y - s.y * this.scale;
  }
  /** Fit a world rectangle into a screen area with a margin. */
  fit(t, e, s, n = 40) {
    if (t.w <= 0 || t.h <= 0) {
      this.x = n - t.x, this.y = n - t.y, this.scale = 1;
      return;
    }
    const i = Math.min((e - 2 * n) / t.w, (s - 2 * n) / t.h);
    this.scale = Math.min(_n, Math.max(An, Math.min(i, 1.5))), this.x = (e - t.w * this.scale) / 2 - t.x * this.scale, this.y = (s - t.h * this.scale) / 2 - t.y * this.scale;
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const dr = 14, pr = 2 * U;
class fs {
  constructor(t, e) {
    this.selection = new En(), this.wireSelection = new En(), this.hint = "", this.viewport = new hr(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.arrangeState = null, this.model = new Vo(t, e), this.history = new qo(this.model), this.sheet = Ct(this.model.plan)[0].id, this.model.onChange(() => {
      Ct(this.model.plan).some((s) => s.id === this.sheet) || (this.sheet = Ct(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((s) => s.id)), this.wireSelection.prune(this.model.plan.wires.map(ft)), this.emit();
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
    return mn(e.x, e.y, s.x, s.y);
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
    return t.blocks.filter((e) => $t(t, e) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const t = new Set(this.blocks.map((e) => e.id));
    return this.model.plan.wires.filter((e) => t.has(e.from[0]) && t.has(e.to[0]));
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return Un(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return Ct(this.model.plan);
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit());
  }
  posKey(t) {
    return t.map((e) => {
      const s = this.model.block(e);
      return `${e}:${s == null ? void 0 : s.x},${s == null ? void 0 : s.y}`;
    }).join(";");
  }
  /**
   * Arrange the selection (2+ blocks) or the whole sheet. Clicking again right after tries the next
   * variant (best first); returns its name and position, or null when nothing to arrange.
   */
  arrange() {
    this.selection.list();
    const t = this.blocks.filter((a) => a.type !== xt && this.selection.has(a.id)), e = t.length >= 2 ? t : this.blocks.filter((a) => a.type !== xt), s = e.map((a) => a.id);
    let n = this.arrangeState;
    if (!n || n.key !== this.posKey(s)) {
      const a = sr(e, this.wires, this.model);
      if (!a.length) return null;
      n = { key: "", variants: a, i: -1 };
    }
    n.i = (n.i + 1) % n.variants.length;
    const i = n.variants[n.i];
    return this.history.run(new cr(i.pos, d("Arrange ({name})", { name: d(i.name) }))), n.key = this.posKey(s), this.arrangeState = n, { name: i.name, i: n.i, n: n.variants.length };
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var s;
    const t = this.model.plan, e = t.blocks.filter((n) => n.sheet !== $t(t, n));
    (s = t.sheets) != null && s.length || this.history.run(new pe(this.sheets)), e.length && this.history.run(new sn(e.map((n) => n.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = no(this.model.plan), s = [...this.sheets, { id: e, name: t || d("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new pe(s, d("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var n;
    const s = e.trim();
    return !s || ((n = this.sheets.find((i) => i.id === t)) == null ? void 0 : n.name) === s ? !1 : (this.history.run(new pe(this.sheets.map((i) => i.id === t ? { ...i, name: s } : i), d("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var n;
    const e = this.model.plan;
    if (this.sheets.length < 2) return d("The last sheet cannot be deleted");
    if (e.blocks.some((i) => $t(e, i) === t)) return d("Sheet is not empty");
    const s = this.sheets[0].id;
    return this.history.run(new pe(this.sheets.filter((i) => i.id !== t), d("Delete sheet"))), this.sheet === t && this.setSheet(((n = this.sheets[0]) == null ? void 0 : n.id) ?? s), null;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const s = [...this.sheets], n = s.findIndex((a) => a.id === t), i = n + e;
    n < 0 || i < 0 || i >= s.length || ([s[n], s[i]] = [s[i], s[n]], this.pinSheets(), this.history.run(new pe(s, d("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  moveSelectionToSheet(t) {
    const e = new Set(this.selection.list());
    if (!e.size || t === this.sheet) return null;
    const s = io(this.model.plan, e, t);
    return s.length ? d("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: s.length }) : (this.pinSheets(), this.history.run(new sn([...e], t)), this.setSheet(t), this.selection.set([...e]), this.emit(), null);
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const s of t) s.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, s = this.detachedWire, n = t.kind === "bus" ? t : null, i = t.kind === "lane" ? t : null, a = t.kind === "side" ? t : null, r = [
      this.model.version,
      e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : "",
      s ? ft(s) : "",
      n ? `${n.net}:${n.x}` : "",
      i ? `${i.key}:${i.y}` : "",
      a ? `${a.key}:${a.side}:${a.x}` : "",
      this.sheet
    ].join("|");
    if (r === this.layoutKey) return this.layoutCache;
    const l = (y) => {
      const m = this.model.block(y);
      return m ? e != null && e.ids.has(y) ? { ...m, x: m.x + e.dx, y: m.y + e.dy } : m : null;
    }, c = [];
    for (const y of this.wires) {
      if (s && Nt(y, s)) continue;
      const m = l(y.from[0]), g = l(y.to[0]);
      if (!m || !g) continue;
      const $ = nt(m, this.model.catalog.get(m.type)).find((N) => N.dir === "out" && N.name === y.from[1]), S = nt(g, this.model.catalog.get(g.type)).find((N) => N.dir === "in" && N.name === y.to[1]);
      if (!$ || !S) continue;
      const w = Ce(y.from);
      c.push({
        wire: y,
        key: ft(y),
        net: w,
        type: ke(this.model, y.from[0], y.from[1], "out"),
        from: { ...$, id: m.id },
        a: $,
        b: S,
        x: n && n.net === w ? n.x : y.x,
        y: i && i.key === ft(y) ? i.y : y.y,
        xa: a && a.side === "a" && a.key === ft(y) ? a.x : y.xa,
        xb: a && a.side === "b" && a.key === ft(y) ? a.x : y.xb
      });
    }
    const h = this.blocks.flatMap((y) => {
      const m = l(y.id);
      return m ? ii(m, this.model.catalog.get(y.type)) : [];
    }), { routes: p, junctions: u } = ri(c, void 0, h), f = new Map(c.map((y) => [y.net, y.type]));
    return this.layoutKey = r, this.layoutCache = {
      lines: c.map(({ wire: y, key: m, net: g, type: $, from: S }, w) => ({ wire: y, key: m, net: g, type: $, from: S, pts: p[w] })),
      junctions: u.map((y) => ({ ...y, type: f.get(y.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture;
    if (t.kind !== "wire" || !t.moved) return null;
    const e = this.wireTarget(t), s = e ? ls(this.model, t.fixed, e.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (e == null ? void 0 : e.at) ?? this.viewport.toWorld(t.cursor),
      type: ke(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(s != null && s.ok),
      reason: s && !s.ok ? s.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = this.viewport.toWorld(t.cursor), n = dr / this.viewport.scale, i = Yo(this.model, s, n, e);
    if (i) return { port: i, at: i };
    if (e !== "out") return null;
    let a = null, r = n / 2;
    for (const l of this.layout().lines) {
      const { d: c, q: h } = un(s, l.pts);
      c <= r && (r = c, a = { port: l.from, at: h });
    }
    return a;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", s = [];
    for (const n of this.blocks)
      for (const i of nt(n, this.model.catalog.get(n.type))) {
        if (i.dir !== e) continue;
        const a = { ...i, id: n.id };
        s.push({ ...a, ok: ls(this.model, t.fixed, a, t.detached).ok });
      }
    return s;
  }
  get busy() {
    return this.gesture.kind !== "none";
  }
  // -- pointer -------------------------------------------------------------------
  pointerDown(t, e, s = {}) {
    if (this.hint = "", s.pan) {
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
        const { w: a, h: r } = Ms(i.params);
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
    n || this.wireSelection.clear(), t.kind === "block" ? (this.selection.click(t.id, n), this.selection.has(t.id) && (this.gesture = { kind: "move", start: e, dx: 0, dy: 0, ids: this.selection.list() })) : (n || this.selection.clear(), this.gesture = { kind: "marquee", start: e, end: e, additive: n }), this.emit();
  }
  pointerMove(t) {
    const e = this.gesture;
    if (e.kind === "pan")
      this.viewport.pan(t.x - e.last.x, t.y - e.last.y), e.last = t;
    else if (e.kind === "move")
      e.dx = K((t.x - e.start.x) / this.viewport.scale), e.dy = K((t.y - e.start.y) / this.viewport.scale);
    else if (e.kind === "marquee")
      e.end = t;
    else if (e.kind === "resize")
      e.w = Math.max(80, K(e.w0 + (t.x - e.start.x) / this.viewport.scale)), e.h = Math.max(60, K(e.h0 + (t.y - e.start.y) / this.viewport.scale));
    else if (e.kind === "wire")
      e.cursor = t, e.moved || (e.moved = Math.hypot(t.x - e.start.x, t.y - e.start.y) > 3);
    else if (e.kind === "wirePress") {
      if (Math.hypot(t.x - e.start.x, t.y - e.start.y) <= 3) return;
      this.dragFromWire(e, t);
    } else if (e.kind === "bus")
      e.x = K(e.x0 + (t.x - e.start.x) / this.viewport.scale);
    else if (e.kind === "lane")
      e.y = K(e.y0 + (t.y - e.start.y) / this.viewport.scale);
    else if (e.kind === "side")
      e.x = K(e.x0 + (t.x - e.start.x) / this.viewport.scale);
    else
      return;
    this.emit();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new cs(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new fe(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new fe(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new yn(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), s = this.viewport.toWorld(t.end), n = mn(e.x, e.y, s.x, s.y);
      if (n.w > 0 || n.h > 0) {
        const i = new Set(this.blocks.map((a) => a.id));
        this.selection.set(this.model.blocksIn(n).filter((a) => i.has(a)), t.additive);
      }
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(t, e, s, n) {
    const i = this.model.block(t), a = i && nt(i, this.model.catalog.get(i.type)).find((c) => c.name === e && c.dir === s);
    if (!a) return;
    const r = s === "in" ? pi(this.model, t, e) : void 0;
    let l = { ...a, id: t };
    if (r) {
      const c = this.model.block(r.from[0]), h = nt(c, this.model.catalog.get(c.type)).find((p) => p.dir === "out" && p.name === r.from[1]);
      h && (l = { ...h, id: c.id });
    }
    this.gesture = { kind: "wire", fixed: l, detached: r, start: n, cursor: n, moved: !1 }, this.hint = "", this.emit();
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
      this.gesture = i === null ? { kind: "none" } : { kind: "bus", net: s.net, start: t.start, x0: i, x: i }, this.gesture.kind === "bus" && (this.gesture.x = K(i + (e.x - t.start.x) / this.viewport.scale));
      return;
    }
    this.wireSelection.clear();
    const n = un(this.viewport.toWorld(t.start), s.pts).q;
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
    return !e || !t ? !1 : (this.history.run(new cs(e.net, K(e.x + t))), !0);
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
    return !e || !t ? !1 : (this.history.run(new fe(e.key, "y", K(e.y + t))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => ft(e) === t && e.y !== void 0) && this.history.run(new fe(t, "y", void 0));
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
    this.model.plan.wires.some((n) => ft(n) === t && n[s] !== void 0) && this.history.run(new fe(t, s, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => Ce(e.from) === t && e.x !== void 0) && this.history.run(new cs(t, void 0));
  }
  finishWire(t) {
    if (!t.moved) return;
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new ge([t.detached], [], d("Delete wire")));
      return;
    }
    const s = ls(this.model, t.fixed, e.port, t.detached);
    if (!s.ok) {
      this.hint = s.reason;
      return;
    }
    const n = [t.detached, s.replaces].filter((i) => !!i);
    this.history.run(new ge(n, [s.wire], "Verbinden")), this.wireSelection.set([]);
  }
  /** Toggle the negation circle on a BOOL input (double-click). */
  toggleNegation(t, e) {
    return ke(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new Qo(t, e)), !0);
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
  /** Drop a new block from the library at a screen point (snapped). */
  addBlock(t, e) {
    const s = this.viewport.toWorld(e), n = this.model.createBlock(t, K(s.x), K(s.y));
    return this.placeOnSheet([n]), this.history.run(new di([n])), this.selection.set([n.id]), this.emit(), n.id;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((n) => t.has(ft(n)));
    if (!this.selection.size && !e.length) return;
    const s = [];
    e.length && s.push(new ge(e, [], d("Delete wires"))), this.selection.size && s.push(new Go(this.selection.list())), this.history.run(s.length === 1 ? s[0] : new ys(s, d("Delete"))), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((s) => ft(s) === t);
    e.length && (this.history.run(new ge(e, [], d("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, s = []) {
    const n = this.model.block(t);
    if (!n) return !1;
    const i = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (i !== void 0 && hi(this.model, t, i)) return !1;
    const a = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(n.params)) && (e.comment === void 0 || e.comment === (n.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(n.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(n.hand ?? {})) && (e.retain === void 0 || e.retain === (n.retain !== !1)), r = [];
    if (a || r.push(new _s(t, e)), i !== void 0 && r.push(new Ko(t, i)), s.length && r.push(new lo(s)), !r.length) return !1;
    const l = i !== void 0 && this.selection.has(t);
    return this.history.run(r.length === 1 ? r[0] : new ys(r, s.length ? d("Rename reference") : d("Properties"))), l && this.selection.set([i], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, s) {
    const n = this.model.block(t);
    if (!n || (s === void 0 ? !(e in n.params) : n.params[e] === s)) return !1;
    const i = na(this.model, t, e, s);
    return i ? (this.history.run(i), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const s = ia(this.model, t, e);
    return s ? (this.history.run(s), !0) : !1;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, s = Object.fromEntries(Object.entries(t).filter(([n, i]) => n === "group" ? (e[n] ?? "") !== i : e[n] !== i));
    return Object.keys(s).length ? (this.history.run(new oa(s)), !0) : !1;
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
    this.selection.size && this.history.run(new yn(this.selection.list(), t * U, e * U));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, yi(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const s = this.viewport.toWorld(e ?? { x: 200, y: 150 }), n = wn(this.model, { blocks: t.blocks, wires: t.wires }, K(s.x), K(s.y));
    if (!n.blocks.length) return [];
    n.label = d("Snippet “{name}”", { name: t.name }), this.placeOnSheet(n.blocks), this.history.run(n);
    const i = n.blocks.map((a) => a.id);
    return this.selection.set(i), this.emit(), i;
  }
  paste(t) {
    const e = typeof t == "string" ? Ja(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const s = pr * this.pasteCount, n = wn(this.model, e, s, s);
    return n.blocks.length ? (this.placeOnSheet(n.blocks), this.history.run(n), this.selection.set(n.blocks.map((i) => i.id)), this.emit(), !0) : !1;
  }
  fit(t, e) {
    this.viewport.fit(this.model.bounds(), t, e), this.emit();
  }
}
function gi(o) {
  return o.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function vi(o, t) {
  const e = new Set(t);
  if (!e.has(o)) return o;
  for (let s = 2; ; s++) if (!e.has(`${o}_${s}`)) return `${o}_${s}`;
}
function On(o, t) {
  const e = structuredClone(o);
  return e.id = vi(`${o.id}_copy`, t), e.name = d("{name} (copy)", { name: o.name || o.id }), e.rev = 0, e.enabled = !1, e;
}
const xi = "yaac-plan";
function ur(o) {
  const { rev: t, enabled: e, ...s } = structuredClone(o);
  return JSON.stringify({ kind: xi, plan: s }, null, 2);
}
function fr(o) {
  return `yaac_${gi(o.id)}.json`;
}
function mr(o, t) {
  let e;
  try {
    e = JSON.parse(o);
  } catch {
    throw new Error(d("Not a valid JSON file"));
  }
  const s = e, n = s && typeof s == "object" && s.kind === xi ? s.plan : s;
  if (!n || typeof n != "object" || !Array.isArray(n.blocks) || !Array.isArray(n.wires))
    throw new Error(d("File contains no YAAC plan"));
  const i = gi(typeof n.id == "string" && n.id ? n.id : String(n.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 3 },
    ...n,
    id: vi(i, t),
    name: typeof n.name == "string" ? n.name : i,
    rev: 0,
    enabled: !1
  };
}
function yr(o) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const s of o) {
    const n = String(((e = s.params) == null ? void 0 : e.entity_id) ?? "").trim();
    n.includes(".") && (t.get(n) ?? t.set(n, []).get(n)).push(s.id);
  }
  return t;
}
const gr = (o) => o.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function bi(o) {
  return [...o.message ?? [], o.exception ?? ""].join(`
`);
}
function vr(o, t) {
  const e = yr(t);
  if (!e.size) return [];
  const s = [...e.keys()].map((i) => [i, new RegExp(`(?<![\\w.])${gr(i)}(?![\\w])`)]), n = [];
  for (const i of o) {
    const a = bi(i), r = s.filter(([, l]) => l.test(a)).map(([l]) => l);
    r.length && n.push({ entry: i, entities: r, blocks: [...new Set(r.flatMap((l) => e.get(l)))] });
  }
  return n.sort((i, a) => a.entry.timestamp - i.entry.timestamp);
}
function xr(o, t) {
  return o.filter((e) => e.entry.timestamp > t).length;
}
function br(o) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const s of o) {
    const n = s.entry.level.toUpperCase();
    (!e || t.indexOf(n) < t.indexOf(e)) && (e = n);
  }
  return e;
}
function Ie(o) {
  const t = o.trim();
  return t === kt ? "" : t;
}
function We(o) {
  var t;
  return ((t = o.group) == null ? void 0 : t.trim()) || kt;
}
function Cn(o, t) {
  return We(o) === (t.trim() || kt) ? null : Ie(t);
}
function $r(o, t, e) {
  return !e.trim() || We({ group: e }) === t ? [] : o.filter((s) => We(s) === t).map((s) => s.id);
}
function kr(o) {
  if (o.kind === "plan") {
    const { plan: t, current: e, saved: s, online: n } = o;
    return [
      { action: "open", label: "Open", disabled: e },
      { action: "rename", label: "Rename" },
      { action: "settings", label: "Plan settings…", disabled: n && e },
      null,
      { action: "duplicate", label: "Create copy" },
      { action: "export", label: "Export as JSON", disabled: !s && !e },
      s ? t.enabled ? { action: "disable", label: "Disable" } : { action: "enable", label: "Enable" } : null,
      null,
      { action: "delete", label: s ? "Delete" : "Discard", danger: !0, disabled: n && e }
    ].filter((i, a, r) => i !== null || a > 0 && r[a - 1] !== null);
  }
  return o.kind === "group" ? [
    { action: "new", label: "New plan in this group" },
    { action: "rename-group", label: "Rename group", disabled: o.group === kt }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
const De = ["auto", "light", "dark"], $i = "yaac-theme";
function wr(o, t, e) {
  return o !== "auto" ? o : t ?? e ? "dark" : "light";
}
function Mr(o) {
  return De[(De.indexOf(o) + 1) % De.length];
}
function Sr() {
  try {
    const o = localStorage.getItem($i);
    return De.includes(o) ? o : "auto";
  } catch {
    return "auto";
  }
}
function Er(o) {
  try {
    localStorage.setItem($i, o);
  } catch {
  }
}
const Ar = Lt`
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
var _r = Object.defineProperty, X = (o, t, e, s) => {
  for (var n = void 0, i = o.length - 1, a; i >= 0; i--)
    (a = o[i]) && (n = a(t, e, n) || n);
  return n && _r(t, e, n), n;
};
const ye = "\0new", Pn = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function Nn(o) {
  return o ? o.status === "fallback" && o.fallback_rev != null ? `${d("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: o.fallback_rev })}
${o.error ?? ""}` : o.error ?? "" : "";
}
const Or = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, js = class js extends mt {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.themeMode = Sr(), this.liveVersion = 0, this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.dropSheet = "", this.navCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate();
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
    this.hass && Oi(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new Qi(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", wr(this.themeMode, (n = (s = this.hass) == null ? void 0 : s.themes) == null ? void 0 : n.darkMode, !!((i = this.media) != null && i.matches)));
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t;
    this.catalog = Vs(this.catalog);
    for (const e of this.catalog) (t = this.editor) == null || t.model.catalog.set(e.type, e);
    this.snippets = Ze(this.snippets);
  }
  toggleTheme() {
    this.themeMode = Mr(this.themeMode), Er(this.themeMode);
  }
  async init() {
    try {
      this.catalog = Vs(await this.api.catalog()), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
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
      this.snippets = Ze(await this.api.snippets());
    } catch {
      this.snippets = [];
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
    const i = Xa(t.model, e, s, (n == null ? void 0 : n.id) ?? Za(s, this.snippets.map((r) => r.id)));
    try {
      await this.api.saveSnippet(i), this.snippets = Ze(await this.api.snippets()), this.notify(d("Snippet “{name}” saved", { name: s }));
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
    const n = e.map((a) => s.model.block(a)).filter((a) => a !== void 0), i = aa(n, s.model.catalog);
    this.notify(
      i ? d("Snippet “{name}” inserted – pick entities for {n} marked blocks", { name: t, n: i }) : d("Snippet “{name}” inserted – wire its inputs/outputs", { name: t })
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
    const e = this.editor, s = e && Fn(e.refs, e.model.plan).get(t), n = s == null ? void 0 : s.targets[0];
    if (!e || !n) return this.notify(d("No counterpart for this reference"), "error");
    if (n.plan_id !== e.model.plan.id && e.history.dirty && !this.live)
      return this.notify(d("Unsaved changes: save first"), "error");
    await this.gotoSheet(n.plan_id, n.sheet, n.block_id);
  }
  setEditor(t) {
    var e;
    this.stopLive(), (e = this.unsub) == null || e.call(this), this.dialog = null, t.serverRefs = this.refs;
    try {
      t.history.persist(new Ai(t.model.plan.id, localStorage));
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
    this.setEditor(new fs(e, rs(this.catalog))), this.notify(""), s && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var s;
    (s = this.editor) != null && s.history.dirty && !confirm(d("Discard unsaved changes?")) || (this.setEditor(new fs(t, rs(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(On(t.model.toJSON(), this.plans.map((e) => e.id)), d("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([ur(t)], { type: "application/json" })), s = document.createElement("a");
    s.href = e, s.download = fr(t), s.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var s;
      const e = (s = t.files) == null ? void 0 : s[0];
      if (e)
        try {
          const n = mr(await e.text(), this.plans.map((i) => i.id));
          this.loadUnsaved(n, d("“{name}” imported – save to create it", { name: n.name }));
        } catch (n) {
          this.notify(n.message, "error");
        }
    }, t.click();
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
    const e = `plan_${Date.now().toString(36)}`, s = bo(e, d("New plan"));
    t && (s.group = t), this.setEditor(new fs(s, rs(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t)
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
  /** Write queued reference renames into the other plans (each plan saved once). */
  async saveRefRenames(t) {
    let e = 0;
    for (const s of new Set(t.map((n) => n.plan_id))) {
      const n = await this.api.getPlan(s), i = co(n, t.filter((a) => a.plan_id === s));
      i && await this.api.savePlan(n, n.rev ?? 0), e += i;
    }
    return e;
  }
  /** Switch to online mode: subscribe to live values of the saved plan. */
  async goOnline() {
    const t = this.editor;
    if (!t || this.live) return;
    const e = t.model.plan.id;
    if (!this.plans.some((n) => n.id === e)) return this.notify(d("Save the plan first"), "error");
    const s = new ga();
    this.dialog = null;
    try {
      const n = await this.api.subscribeLive(e, (i) => {
        s.apply(i), this.live === s && (this.liveVersion = s.version, s.deleted && (this.stopLive(), this.notify(d("Plan was deleted"), "error")));
      });
      if (this.editor !== t) return n();
      this.liveUnsub = n, this.live = s, this.liveVersion = s.version, t.history.dirty ? this.notify(d("Unsaved changes: live values show the saved version"), "error") : s.status === "fallback" ? this.notify(d("This version does not run – live values of the last working version"), "error") : s.status !== "running" && this.notify(d("Plan is not running – no live values"));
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
      if (n.history.dirty) return this.notify(d("Save first: manual mode changes the saved plan"), "error");
      try {
        const l = await this.api.hand(n.model.plan.id, t, e, s), c = n.model.block(t);
        if (n.model.plan.rev = l.rev, c) {
          const h = { ...c.hand };
          l.hand ? h[e] = l.hand : delete h[e], Object.keys(h).length ? c.hand = h : delete c.hand;
        }
        this.requestUpdate(), (a = (i = this.shadowRoot) == null ? void 0 : i.querySelector("yaac-canvas")) == null || a.requestUpdate(), this.notify((r = l.hand) != null && r.on ? d("{port} in manual mode", { port: `${t}.${e}` }) : d("{port} back to automatic", { port: `${t}.${e}` })), await this.refresh();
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
    var r;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "refRename")
      return v`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(l) => {
        const c = l.detail.map((h) => ({ plan_id: h.plan_id, block_id: h.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, c), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "plan")
      return v`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((l) => l.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((l) => l.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(l) => {
        t.setPlanSettings(l.detail), this.closeDialog();
      }}></yaac-plan-dialog>`;
    const s = t.model.block(e.id), n = s && t.model.catalog.get(s.type);
    if (!s || !n) return "";
    const i = new Set(t.model.plan.wires.filter((l) => l.to[0] === s.id).map((l) => l.to[1])), a = {};
    if (this.live)
      for (const l of t.model.plan.wires.filter((c) => c.to[0] === s.id)) {
        const c = this.live.value(l.from[0], l.from[1]);
        typeof c == "number" && (a[l.to[1]] = c);
      }
    return v`<yaac-block-dialog .block=${s} .refNames=${ho(t.refs)} .entry=${n} .wired=${i} .states=${((r = this.hass) == null ? void 0 : r.states) ?? {}} .liveInputs=${a}
      .idError=${this.live ? void 0 : (l) => hi(t.model, s.id, l)}
      @close=${() => this.closeDialog()}
      @apply=${(l) => {
      var f;
      const c = String(s.params.name ?? ""), h = String(((f = l.detail.params) == null ? void 0 : f.name) ?? c), p = h !== c ? ro(t.refs, t.model.plan, s.id, c) : [];
      if (p.length) {
        this.dialog = { kind: "refRename", id: s.id, patch: l.detail, from: c, to: h, links: p };
        return;
      }
      const u = t.updateBlock(s.id, l.detail);
      this.closeDialog(), u && this.live && this.tuneBlock(s.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav() {
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = [...this.plans];
    if (t && !s.some((r) => r.id === e) && s.push({ id: e, name: `${t.model.plan.name} (${d("new")})`, group: t.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen)
      return v`<nav class="nav closed"><button class="navbtn" title=${d("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${d("Plans")}</span></nav>`;
    const n = !!this.live, i = s.find((r) => r.id === this.dragPlan), a = (r) => ({
      kind: "plan",
      plan: r,
      current: r.id === e,
      saved: this.plans.some((l) => l.id === r.id),
      online: n
    });
    return v`<nav class="nav" @contextmenu=${(r) => this.openNavMenu(r, { kind: "empty" })}>
      <div class="navhead"><span>${d("Plans")}</span><button class="navbtn" title=${d("Collapse navigator")} @click=${() => this.toggleNav()}>«</button></div>
      <div class="navtree">
      ${oo(s).map(
      (r) => {
        var l;
        return v`<details open class=${this.dropGroup === r.group ? "drop" : ""}
            @dragover=${(c) => {
          !i || Cn(i, r.group) === null || (c.preventDefault(), c.dataTransfer.dropEffect = "move", this.dropGroup = r.group);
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
          const h = c.id === e, p = h ? t.sheets : Ct(c), u = (h ? t.model.plan.name : c.name) || c.id, f = ((y = this.renaming) == null ? void 0 : y.kind) === "plan" && this.renaming.key === c.id;
          return v`<div class="plan ${h ? "on" : ""} ${this.dragPlan === c.id ? "dragging" : ""}" title=${Nn(c) || d(Pn[c.status] ?? c.status)}
                draggable=${f ? "false" : "true"}
                @dragstart=${(m) => {
            m.dataTransfer.setData("application/x-yaac-plan", c.id), m.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = c.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !h && !f && this.open(c.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: c.id }}
                @contextmenu=${(m) => this.openNavMenu(m, a(c))}>
                <span class="led ${c.status}"></span>${f ? this.renameInput(u, (m) => this.renamePlan(c.id, m)) : u}</div>
              ${p.length > 1 || h ? p.map(
            (m) => v`<div class="sheet ${h && t.sheet === m.id ? "on" : ""}"
                      @contextmenu=${(g) => this.openNavMenu(g, a(c))}
                      @click=${() => this.gotoSheet(c.id, m.id)}>${m.name}</div>`
          ) : ""}`;
        })}</details>`;
      }
    )}
      ${i ? v`<div class="newgroup ${this.dropGroup === ye ? "drop" : ""}"
            @dragover=${(r) => {
      r.preventDefault(), this.dropGroup = ye;
    }}
            @dragleave=${() => this.dropGroup === ye && (this.dropGroup = "")}
            @drop=${(r) => {
      r.preventDefault(), this.dropOnGroup(ye);
    }}>+ ${d("Drop here for a new group")}</div>` : ""}
      </div>
    </nav>`;
  }
  /** Inline name field in the navigator: Enter or leaving it commits, Escape cancels. */
  renameInput(t, e) {
    let s = !1;
    const n = (i) => {
      s || (s = !0, this.renaming = null, i !== null && i.trim() && i.trim() !== t && e(i.trim()));
    };
    return v`<input class="ren" .value=${t} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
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
    return v`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" style="left:${t.x}px;top:${t.y}px"
        @keydown=${(s) => s.key === "Escape" && e(s)}>
        ${kr(t.target).map(
      (s) => s ? v`<button role="menuitem" class=${s.danger ? "danger" : ""} ?disabled=${s.disabled}
                @click=${() => void this.navAction(s.action, t.target)}>${d(s.label)}</button>` : v`<hr />`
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
    if (this.navCtx = null, e.kind !== "plan") {
      t === "new" ? this.newPlan(e.kind === "group" ? Ie(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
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
          return this.loadUnsaved(On(await i(), this.plans.map((r) => r.id)), d("Copy created – save to create it"));
        case "export":
          return this.download(await i());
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
    const s = $r(this.plans, t, e), n = this.editor;
    try {
      for (const i of s) await this.setMeta(i, { group: Ie(e) });
      n && !this.plans.some((i) => i.id === n.model.plan.id) && We(n.model.plan) === t && n.setPlanSettings({ group: Ie(e) }), await this.refresh();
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
    if (t === ye) {
      const r = (a = prompt(d("Name of the new group"))) == null ? void 0 : a.trim();
      if (!r) return;
      t = r;
    }
    const n = Cn(s, t);
    if (n !== null)
      try {
        await this.setMeta(e, { group: n }), await this.refresh(), this.notify(d("“{name}” moved to {group}", { name: s.name || e, group: d(n || kt) }));
      } catch (r) {
        this.fail(r);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? vr(this.haLog, t.model.plan.blocks) : [];
  }
  /** Warning sign at the top right of the canvas; click lists the log entries of this plan's entities. */
  renderLog() {
    const t = this.editor, e = this.logHits;
    if (!t || !e.length) return "";
    const s = t.model.plan.id, n = this.logSeen[s] ?? 0, i = xr(e, n), a = br(i ? e.filter((h) => h.entry.timestamp > n) : e), r = i ? a === "ERROR" || a === "CRITICAL" ? "error" : "warning" : "seen", l = (h) => {
      const p = new Date(h * 1e3);
      return p.toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? p.toLocaleTimeString() : p.toLocaleString();
    }, c = (h) => {
      const p = [];
      let u = bi(h.entry).trim();
      for (; ; ) {
        let f = -1, y = "";
        for (const m of h.entities) {
          const g = u.indexOf(m);
          g >= 0 && (f < 0 || g < f) && ([f, y] = [g, m]);
        }
        if (f < 0) break;
        p.push(u.slice(0, f), v`<mark>${y}</mark>`), u = u.slice(f + y.length);
      }
      return p.push(u), p;
    };
    return v`<button class="logbtn ${r}" title=${d("Home Assistant log entries about entities of this plan")}
        @click=${() => this.logOpen = !this.logOpen}>${Q("warning")}
        ${i ? v`<span class="n"><span>${i}</span></span>` : v`<span>${e.length}</span>`}</button>
      ${this.logOpen ? v`<div class="logpop">
            <header>${d("HA log for this plan")}<span class="sp"></span>
              <button title=${d("Load the log again")} @click=${() => void this.loadLog()}>${d("Refresh")}</button>
              <button ?disabled=${!i} @click=${() => this.markLogSeen(s, e)}>${d("Mark as read")}</button>
              <button title=${d("Close")} @click=${() => this.logOpen = !1}>✕</button></header>
            ${e.map(
      (h) => v`<div class="logitem ${h.entry.timestamp > n ? "new" : ""}" title=${d("Click to select the block")}
                @click=${() => this.showLogBlocks(h)}>
                <div class="meta"><span class="lvl ${h.entry.level.toUpperCase()}">${h.entry.level}</span>
                  <span>${l(h.entry.timestamp)}</span>${(h.entry.count ?? 1) > 1 ? v`<span>${d("{n}×", { n: h.entry.count ?? 1 })}</span>` : ""}
                  <span>${h.entry.name}</span></div>
                <div class="msg">${c(h)}</div></div>`
    )}
            <div class="hint">${d("Warnings and errors since the last Home Assistant start that name an entity of this plan.")}</div>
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
    const n = $t(e.model.plan, s);
    e.setSheet(n), e.selection.set(t.blocks.filter((a) => {
      const r = e.model.block(a);
      return !!r && $t(e.model.plan, r) === n;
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
    for (const n of t.model.plan.blocks) s.set($t(t.model.plan, n), (s.get($t(t.model.plan, n)) ?? 0) + 1);
    return v`<div class="tabs">
      ${t.sheets.map(
      (n, i) => v`<div class="tab ${t.sheet === n.id ? "on" : ""} ${this.dropSheet === n.id ? "drop" : ""}"
          title=${e ? n.name : d("Click: show · double-click: rename")}
          @click=${() => {
        t.setSheet(n.id), this.fitSoon();
      }}
          @dblclick=${() => !e && this.renameSheet(t, n.id)}>
          ${n.name}<span class="n">${s.get(n.id) ?? 0}</span>
          ${!e && t.sheet === n.id && t.sheets.length > 1 ? v`<span class="tb" title=${d("Move left")} @click=${(a) => this.sheetOp(a, () => i > 0 && t.moveSheet(n.id, -1))}>‹</span>
                <span class="tb" title=${d("Move right")} @click=${(a) => this.sheetOp(a, () => t.moveSheet(n.id, 1))}>›</span>
                <span class="tb" title=${d("Delete empty sheet")} @click=${(a) => this.sheetOp(a, () => {
        const r = t.removeSheet(n.id);
        r && this.notify(r, "error");
      })}>×</span>` : ""}</div>`
    )}
      ${e ? "" : v`<button title=${d("Add sheet")} @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>`}
      ${!e && t.selection.size && t.sheets.length > 1 ? v`<select title=${d("Move selection to another sheet")} @change=${(n) => {
      const i = n.target.value;
      n.target.value = "";
      const a = i && t.moveSelectionToSheet(i);
      a && this.notify(a, "error"), this.requestUpdate();
    }}>
            <option value="">${d("Move selection to …")}</option>
            ${t.sheets.filter((n) => n.id !== t.sheet).map((n) => v`<option value=${n.id}>${n.name}</option>`)}
          </select>` : ""}
    </div>`;
  }
  renameSheet(t, e) {
    const s = t.sheets.find((i) => i.id === e), n = prompt(d("Sheet name"), (s == null ? void 0 : s.name) ?? "");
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
    if (!(t instanceof Te)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? d("Conflict: the plan was changed elsewhere – please reload") : `${t.message}${t.errors.length ? `: ${t.errors.join("; ")}` : ""}`;
    this.notify(e, "error");
  }
  render() {
    var c, h, p;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, s = this.plans.find((u) => u.id === e), n = (s == null ? void 0 : s.status) ?? "new", i = !!this.live, a = ((c = this.live) == null ? void 0 : c.forces.size) ?? 0, r = [...(((h = this.live) == null ? void 0 : h.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([u, f]) => `${u} = ${f}`).join(`
`), l = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun";
    return v`
      <div class="toolbar">
        <div class="brand"><span class="logo">${Q("logo", 18)}</span><span>YAAC</span></div>
        <div class="select">
          <select title=${d("Choose plan")} @change=${(u) => this.open(u.target.value)}>
            ${this.plans.map(
      (u) => v`<option value=${u.id} ?selected=${u.id === e}>${(u.id === e ? t.model.plan.name : u.name) || u.id}</option>`
    )}
            ${t && !s ? v`<option selected value="">${t.model.plan.name} (${d("new")})</option>` : ""}
          </select>
        </div>
        <div class="group">
          <button title=${d("New plan")} ?disabled=${i} @click=${() => this.newPlan()}>${Q("file")}<span class="label">${d("New")}</span></button>
          <button title=${d("Duplicate")} ?disabled=${!t || i} @click=${() => this.duplicate()}>${Q("copy")}</button>
          <button title=${d("Export as JSON")} ?disabled=${!t} @click=${() => this.exportCurrent()}>${Q("download")}</button>
          <button title=${d("Import JSON")} ?disabled=${i} @click=${() => this.importFile()}>${Q("upload")}</button>
          <button title=${d("Delete plan")} ?disabled=${!t || i} @click=${() => this.deleteCurrent()}>${Q("trash")}</button>
          <button title=${d("Plan settings")} ?disabled=${!t || i} @click=${() => this.dialog = { kind: "plan" }}>${Q("gear")}</button>
        </div>
        <div class="group">
          <button title=${d("Undo (Ctrl+Z)")} ?disabled=${i || !(t != null && t.history.canUndo)} @click=${() => t == null ? void 0 : t.undo()}>${Q("undo")}</button>
          <button title=${d("Redo (Ctrl+Y)")} ?disabled=${i || !(t != null && t.history.canRedo)} @click=${() => t == null ? void 0 : t.redo()}>${Q("redo")}</button>
          <button title=${d("Properties (double-click, Enter)")} ?disabled=${i || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${Q("sliders")}</button>
          <button title=${d("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${i || !t}
            @click=${() => this.arrange()}>${Q("layout")}<span class="label">${d("Arrange")}</span></button>
          <button title=${d("Save selection as snippet")} ?disabled=${i || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${Q("snippet")}</button>
          <button title=${d("Delete selection (Del)")} ?disabled=${i || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${Q("trash")}
          </button>
        </div>
        <div class="mode">
          <button class=${i ? "" : "on"} title=${d("Edit")} ?disabled=${!t} @click=${() => this.stopLive()}>
            ${Q("edit")}<span class="label">Edit</span></button>
          <button class="${i ? "on online" : ""}" ?disabled=${!t || !s}
            title=${d(s ? "Online: live values, click an output to force it" : "Save the plan first")}
            @click=${() => this.goOnline()}>${Q("play")}<span class="label">Online</span></button>
        </div>
        ${i && s ? v`<button title=${s.enabled ? d("Stop plan") : d("Start plan")} @click=${() => this.toggleEnabled()}>
              ${s.enabled ? d("Stop") : d("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${a ? v`<span class="chip forces" title="${r}\n${d("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${a === 1 ? d("1 force active") : d("{n} forces active", { n: a })}</span>` : ""}
        ${t ? v`<span class="chip ${n}" title=${Nn(s)}><span class="led"></span>${d(Pn[n] ?? n)}</span>
              ${i && ((p = this.live) != null && p.load) ? v`<span class="chip count" title=${ya(this.live.load)}>${ma(this.live.load)}</span>` : ""}
              <span class="chip count">${d("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        <button title=${d(Or[this.themeMode])} @click=${() => this.toggleTheme()}>${Q(l)}</button>
        <span class="divider"></span>
        <button class="primary" title=${d("Save (Ctrl+S)")} ?disabled=${!t} @click=${() => this.save()}>
          ${Q("save")}<span class="label">${d("Save")}</span>${t != null && t.history.dirty ? v`<span class="dirty"></span>` : ""}
        </button>
      </div>
      <div class="main ${i ? "online" : ""}" @yaac-force=${(u) => this.setForce(u.detail.id, u.detail.port, u.detail.value)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-ref-jump=${(u) => this.jumpRef(u.detail.id)}
        @yaac-tune=${(u) => this.tuneBlock(u.detail.id)}
        @yaac-hand=${(u) => this.setHand(u.detail.id, u.detail.port, u.detail.change)} @yaac-edit-block=${(u) => this.editBlock(u.detail.id)}
        @keydown=${(u) => {
      (u.ctrlKey || u.metaKey) && u.key.toLowerCase() === "s" && !i && (u.preventDefault(), this.save());
    }}>
        ${this.renderNav()}
        ${i ? "" : v`<yaac-library .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-snippet-insert=${(u) => this.insertSnippet(u.detail.id)}
          @yaac-snippet-delete=${(u) => this.deleteSnippet(u.detail.id)}></yaac-library>`}
        <div class="work">
          ${this.renderLog()}
          <yaac-canvas .editor=${t} .live=${this.live} .liveVersion=${this.liveVersion}
            @yaac-snippet-inserted=${(u) => this.snippetInserted(u.detail.name, u.detail.ids)}></yaac-canvas>
          ${t ? this.renderTabs(t, i) : ""}
        </div>
        ${this.renderDialog()}${this.renderNavMenu()}
        ${this.message ? v`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
js.styles = [
  Ar,
  Lt`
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
let G = js;
X([
  F({ attribute: !1 })
], G.prototype, "hass");
X([
  F({ type: Boolean })
], G.prototype, "narrow");
X([
  F({ attribute: !1 })
], G.prototype, "api");
X([
  T()
], G.prototype, "catalog");
X([
  T()
], G.prototype, "plans");
X([
  T()
], G.prototype, "editor");
X([
  T()
], G.prototype, "message");
X([
  T()
], G.prototype, "messageKind");
X([
  T()
], G.prototype, "dialog");
X([
  F({ attribute: !1 })
], G.prototype, "themeMode");
X([
  T()
], G.prototype, "live");
X([
  T()
], G.prototype, "liveVersion");
X([
  T()
], G.prototype, "navOpen");
X([
  T()
], G.prototype, "dropSheet");
X([
  T()
], G.prototype, "navCtx");
X([
  T()
], G.prototype, "renaming");
X([
  T()
], G.prototype, "dragPlan");
X([
  T()
], G.prototype, "haLog");
X([
  T()
], G.prototype, "logOpen");
X([
  T()
], G.prototype, "logSeen");
X([
  T()
], G.prototype, "dropGroup");
X([
  T()
], G.prototype, "snippets");
X([
  Yi("yaac-canvas")
], G.prototype, "canvas");
customElements.define("yaac-panel", G);
export {
  G as YaacPanel
};
