function Ht(i, t, e = customElements) {
  return e.get(i) ? !1 : (e.define(i, t), !0);
}
const No = "yaac-undo:", Il = 720 * 3600 * 1e3, jl = 6e5, Hl = 20, Ul = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), Ts = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
function ns(i) {
  return Array.isArray(i) ? `[${i.map(ns).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((t) => i[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${ns(i[t])}`).join(",")}}` : JSON.stringify(i);
}
function Wl(i) {
  let t = 3735928559, e = 1103547991;
  for (let n = 0; n < i.length; n++) {
    const s = i.charCodeAt(n);
    t = Math.imul(t ^ s, 2654435761), e = Math.imul(e ^ s, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function Ei(i) {
  return Object.fromEntries(Object.entries(i).filter(([t]) => !Ul.has(t)));
}
function cr(i) {
  const t = Object.fromEntries(i.blocks.map((n) => [n.id, n])), e = Object.fromEntries(i.wires.map((n) => [Ts(n), n]));
  return Wl(ns({ f: Ei(i), b: t, w: e }));
}
function ti(i, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(t)])) {
    const s = i[n] === void 0 ? null : i[n], o = t[n] === void 0 ? null : t[n];
    ns(s) !== ns(o) && (e[n] = [structuredClone(s), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function Vl(i, t) {
  const e = {}, n = ti(Object.fromEntries(i.blocks.map((a) => [a.id, a])), Object.fromEntries(t.blocks.map((a) => [a.id, a]))), s = ti(Object.fromEntries(i.wires.map((a) => [Ts(a), a])), Object.fromEntries(t.wires.map((a) => [Ts(a), a]))), o = ti(Ei(i), Ei(t));
  return n && (e.b = n), s && (e.w = s), o && (e.f = o), e;
}
function zo(i, t, e) {
  const n = (o, a, r) => {
    for (const [c, h] of Object.entries(r ?? {})) {
      const p = h[e], d = o.findIndex((u) => a(u) === c);
      if (!p)
        d >= 0 && o.splice(d, 1);
      else if (d >= 0) {
        const u = o[d];
        for (const m of Object.keys(u)) delete u[m];
        Object.assign(u, structuredClone(p));
      } else o.push(structuredClone(p));
    }
  };
  n(i.blocks, (o) => o.id, t.b), n(i.wires, Ts, t.w);
  const s = i;
  for (const [o, a] of Object.entries(t.f ?? {})) {
    const r = a[e];
    r === null ? delete s[o] : s[o] = structuredClone(r);
  }
}
class Fl {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    zo(t.plan, this.step.d, 1);
  }
  undo(t) {
    zo(t.plan, this.step.d, 0);
  }
}
class ql {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return No + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let n = e.steps.map((s) => s.h).lastIndexOf(cr(t)) + 1;
    return !n && e.saved && e.saved.rev === t.rev && (n = e.saved.n), e.steps.slice(0, n);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const n = Date.now();
    let s = t.filter((r) => n - r.t < Il).slice(-200), o = t.length - s.length;
    const a = () => {
      const r = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: s, saved: r });
    };
    for (; s.length && a().length > jl; ) {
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
  prune(t = Hl) {
    var n;
    const e = [];
    for (let s = 0; s < this.storage.length; s++) {
      const o = this.storage.key(s);
      if (!(!(o != null && o.startsWith(No)) || o === this.key))
        try {
          const a = JSON.parse(this.storage.getItem(o)).steps;
          e.push({ key: o, t: ((n = a.at(-1)) == null ? void 0 : n.t) ?? 0 });
        } catch {
          e.push({ key: o, t: 0 });
        }
    }
    e.sort((s, o) => o.t - s.t);
    for (const { key: s } of e.slice(Math.max(0, t - 1))) this.storage.removeItem(s);
  }
}
const Kl = {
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
  "Help: what the inputs, outputs and parameters do": "Hilfe: was die Ein-, Ausgänge und Parameter tun",
  "Highlighted values differ from the default. Inputs without a wire use their constant.": "Hervorgehobene Werte weichen vom Standard ab. Eingänge ohne Draht verwenden ihre Konstante.",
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
  "No description": "Keine Beschreibung",
  "No matching entity": "Keine passende Entität",
  "no name": "kein Name",
  "Not a number": "Keine Zahl",
  "Not a valid JSON file": "Keine gültige JSON-Datei",
  "Not saved": "Nicht gespeichert",
  "Note – double-click to edit": "Notiz – Doppelklick zum Bearbeiten",
  Notes: "Notizen",
  "Nothing found": "Nichts gefunden",
  "Nothing to arrange": "Nichts anzuordnen",
  "Online: live values, click an output to force it, drag blocks to move them": "Online: Live-Werte, Ausgang anklicken zum Forcen, Blöcke ziehen zum Verschieben",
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
  "Description (tooltip)": "Beschreibung (Tooltip)",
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
let Re = "en";
function Gl(i) {
  const t = i != null && i.toLowerCase().startsWith("de") ? "de" : "en", e = t !== Re;
  return Re = t, e;
}
function Bo() {
  return Re;
}
function l(i, t) {
  const e = Re === "de" ? Kl[i] ?? i : i;
  return t ? e.replace(/\{(\w+)\}/g, (n, s) => s in t ? String(t[s]) : n) : e;
}
function Xl() {
  return Re === "de" ? "de-DE" : "en-US";
}
function Jl(i) {
  const t = {};
  for (const e of Object.values(i.i18n ?? {}))
    for (const [n, s] of Object.entries(e.params ?? {})) {
      const o = i.blocks.find((a) => a.id === n);
      if (o)
        for (const a of Object.keys(s)) (t[n] ?? (t[n] = {}))[a] = o.params[a];
    }
  return t;
}
function ei(i, t = Re) {
  return i.map((e) => {
    if (!e.i18n) return e;
    const n = e.i18n.en ?? {
      name: e.name,
      desc: e.desc,
      comments: Object.fromEntries(e.blocks.filter((h) => h.comment).map((h) => [h.id, h.comment])),
      expose: Object.fromEntries(
        e.blocks.filter((h) => h.expose && Object.keys(h.expose).length).map((h) => [h.id, Object.values(h.expose)[0].name ?? ""])
      ),
      params: Jl(e)
    }, s = t === "en" ? void 0 : e.i18n[t], o = { ...n.comments, ...(s == null ? void 0 : s.comments) ?? {} }, a = { ...n.expose, ...(s == null ? void 0 : s.expose) ?? {} }, r = (h) => {
      var d, u;
      const p = { ...(d = n.params) == null ? void 0 : d[h.id], ...(u = s == null ? void 0 : s.params) == null ? void 0 : u[h.id] };
      return Object.keys(p).length ? { ...h, params: { ...h.params, ...p } } : h;
    }, c = (h) => {
      if (!h.expose || !a[h.id]) return h;
      const p = Object.fromEntries(Object.entries(h.expose).map(([d, u]) => [d, { ...u, name: a[h.id] }]));
      return { ...h, expose: p };
    };
    return {
      ...e,
      name: (s == null ? void 0 : s.name) || n.name || e.name,
      desc: (s == null ? void 0 : s.desc) || n.desc,
      blocks: e.blocks.map((h) => r(c(o[h.id] ? { ...h, comment: o[h.id] } : h))),
      i18n: { ...e.i18n, en: n }
    };
  });
}
function Ro(i, t = Re) {
  return i.map((e) => {
    var o, a;
    const n = ((o = e.i18n) == null ? void 0 : o.en) ?? { title: e.title, desc: e.desc, port_desc: e.port_desc }, s = t === "en" || (a = e.i18n) == null ? void 0 : a[t];
    return {
      ...e,
      title: (s == null ? void 0 : s.title) || n.title,
      desc: (s == null ? void 0 : s.desc) || n.desc,
      port_desc: { ...n.port_desc, ...(s == null ? void 0 : s.port_desc) ?? {} },
      i18n: { ...e.i18n, en: n }
    };
  });
}
const Zl = [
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
function Ut(i) {
  if (Re === "en") return i;
  for (const [t, e] of Zl) {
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
const Ss = globalThis, Ui = Ss.ShadowRoot && (Ss.ShadyCSS === void 0 || Ss.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Wi = Symbol(), Lo = /* @__PURE__ */ new WeakMap();
let hr = class {
  constructor(t, e, n) {
    if (this._$cssResult$ = !0, n !== Wi) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (Ui && t === void 0) {
      const n = e !== void 0 && e.length === 1;
      n && (t = Lo.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), n && Lo.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Yl = (i) => new hr(typeof i == "string" ? i : i + "", void 0, Wi), Ft = (i, ...t) => {
  const e = i.length === 1 ? i[0] : t.reduce((n, s, o) => n + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + i[o + 1], i[0]);
  return new hr(e, i, Wi);
}, Ql = (i, t) => {
  if (Ui) i.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const n = document.createElement("style"), s = Ss.litNonce;
    s !== void 0 && n.setAttribute("nonce", s), n.textContent = e.cssText, i.appendChild(n);
  }
}, Do = Ui ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const n of t.cssRules) e += n.cssText;
  return Yl(e);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: tc, defineProperty: ec, getOwnPropertyDescriptor: nc, getOwnPropertyNames: sc, getOwnPropertySymbols: ic, getPrototypeOf: oc } = Object, Pe = globalThis, Io = Pe.trustedTypes, ac = Io ? Io.emptyScript : "", ni = Pe.reactiveElementPolyfillSupport, Qn = (i, t) => i, Ps = { toAttribute(i, t) {
  switch (t) {
    case Boolean:
      i = i ? ac : null;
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
} }, Vi = (i, t) => !tc(i, t), jo = { attribute: !0, type: String, converter: Ps, reflect: !1, useDefault: !1, hasChanged: Vi };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), Pe.litPropertyMetadata ?? (Pe.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let bn = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = jo) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const n = Symbol(), s = this.getPropertyDescriptor(t, n, e);
      s !== void 0 && ec(this.prototype, t, s);
    }
  }
  static getPropertyDescriptor(t, e, n) {
    const { get: s, set: o } = nc(this.prototype, t) ?? { get() {
      return this[e];
    }, set(a) {
      this[e] = a;
    } };
    return { get: s, set(a) {
      const r = s == null ? void 0 : s.call(this);
      o == null || o.call(this, a), this.requestUpdate(t, r, n);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? jo;
  }
  static _$Ei() {
    if (this.hasOwnProperty(Qn("elementProperties"))) return;
    const t = oc(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(Qn("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Qn("properties"))) {
      const e = this.properties, n = [...sc(e), ...ic(e)];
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
      for (const s of n) e.unshift(Do(s));
    } else t !== void 0 && e.push(Do(t));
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
    return Ql(t, this.constructor.elementStyles), t;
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
      const a = (((o = n.converter) == null ? void 0 : o.toAttribute) !== void 0 ? n.converter : Ps).toAttribute(e, n.type);
      this._$Em = t, a == null ? this.removeAttribute(s) : this.setAttribute(s, a), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, a;
    const n = this.constructor, s = n._$Eh.get(t);
    if (s !== void 0 && this._$Em !== s) {
      const r = n.getPropertyOptions(s), c = typeof r.converter == "function" ? { fromAttribute: r.converter } : ((o = r.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? r.converter : Ps;
      this._$Em = s;
      const h = c.fromAttribute(e, r.type);
      this[s] = h ?? ((a = this._$Ej) == null ? void 0 : a.get(s)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(t, e, n, s = !1, o) {
    var a;
    if (t !== void 0) {
      const r = this.constructor;
      if (s === !1 && (o = this[t]), n ?? (n = r.getPropertyOptions(t)), !((n.hasChanged ?? Vi)(o, e) || n.useDefault && n.reflect && o === ((a = this._$Ej) == null ? void 0 : a.get(t)) && !this.hasAttribute(r._$Eu(t, n)))) return;
      this.C(t, e, n);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: n, reflect: s, wrapped: o }, a) {
    n && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, a ?? e ?? this[t]), o !== !0 || a !== void 0) || (this._$AL.has(t) || (this.hasUpdated || n || (e = void 0), this._$AL.set(t, e)), s === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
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
        for (const [o, a] of this._$Ep) this[o] = a;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [o, a] of s) {
        const { wrapped: r } = a, c = this[o];
        r !== !0 || this._$AL.has(o) || c === void 0 || this.C(o, void 0, a, c);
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
bn.elementStyles = [], bn.shadowRootOptions = { mode: "open" }, bn[Qn("elementProperties")] = /* @__PURE__ */ new Map(), bn[Qn("finalized")] = /* @__PURE__ */ new Map(), ni == null || ni({ ReactiveElement: bn }), (Pe.reactiveElementVersions ?? (Pe.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ts = globalThis, Ho = (i) => i, Ns = ts.trustedTypes, Uo = Ns ? Ns.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, dr = "$lit$", Te = `lit$${Math.random().toFixed(9).slice(2)}$`, pr = "?" + Te, rc = `<${pr}>`, sn = document, ss = () => sn.createComment(""), is = (i) => i === null || typeof i != "object" && typeof i != "function", Fi = Array.isArray, lc = (i) => Fi(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", si = `[ 	
\f\r]`, Fn = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Wo = /-->/g, Vo = />/g, qe = RegExp(`>|${si}(?:([^\\s"'>=/]+)(${si}*=${si}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Fo = /'/g, qo = /"/g, ur = /^(?:script|style|textarea|title)$/i, fr = (i) => (t, ...e) => ({ _$litType$: i, strings: t, values: e }), v = fr(1), U = fr(2), be = Symbol.for("lit-noChange"), L = Symbol.for("lit-nothing"), Ko = /* @__PURE__ */ new WeakMap(), Ze = sn.createTreeWalker(sn, 129);
function mr(i, t) {
  if (!Fi(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Uo !== void 0 ? Uo.createHTML(t) : t;
}
const cc = (i, t) => {
  const e = i.length - 1, n = [];
  let s, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", a = Fn;
  for (let r = 0; r < e; r++) {
    const c = i[r];
    let h, p, d = -1, u = 0;
    for (; u < c.length && (a.lastIndex = u, p = a.exec(c), p !== null); ) u = a.lastIndex, a === Fn ? p[1] === "!--" ? a = Wo : p[1] !== void 0 ? a = Vo : p[2] !== void 0 ? (ur.test(p[2]) && (s = RegExp("</" + p[2], "g")), a = qe) : p[3] !== void 0 && (a = qe) : a === qe ? p[0] === ">" ? (a = s ?? Fn, d = -1) : p[1] === void 0 ? d = -2 : (d = a.lastIndex - p[2].length, h = p[1], a = p[3] === void 0 ? qe : p[3] === '"' ? qo : Fo) : a === qo || a === Fo ? a = qe : a === Wo || a === Vo ? a = Fn : (a = qe, s = void 0);
    const m = a === qe && i[r + 1].startsWith("/>") ? " " : "";
    o += a === Fn ? c + rc : d >= 0 ? (n.push(h), c.slice(0, d) + dr + c.slice(d) + Te + m) : c + Te + (d === -2 ? r : m);
  }
  return [mr(i, o + (i[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), n];
};
class os {
  constructor({ strings: t, _$litType$: e }, n) {
    let s;
    this.parts = [];
    let o = 0, a = 0;
    const r = t.length - 1, c = this.parts, [h, p] = cc(t, e);
    if (this.el = os.createElement(h, n), Ze.currentNode = this.el.content, e === 2 || e === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (s = Ze.nextNode()) !== null && c.length < r; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const d of s.getAttributeNames()) if (d.endsWith(dr)) {
          const u = p[a++], m = s.getAttribute(d).split(Te), y = /([.?@])?(.*)/.exec(u);
          c.push({ type: 1, index: o, name: y[2], strings: m, ctor: y[1] === "." ? dc : y[1] === "?" ? pc : y[1] === "@" ? uc : Vs }), s.removeAttribute(d);
        } else d.startsWith(Te) && (c.push({ type: 6, index: o }), s.removeAttribute(d));
        if (ur.test(s.tagName)) {
          const d = s.textContent.split(Te), u = d.length - 1;
          if (u > 0) {
            s.textContent = Ns ? Ns.emptyScript : "";
            for (let m = 0; m < u; m++) s.append(d[m], ss()), Ze.nextNode(), c.push({ type: 2, index: ++o });
            s.append(d[u], ss());
          }
        }
      } else if (s.nodeType === 8) if (s.data === pr) c.push({ type: 2, index: o });
      else {
        let d = -1;
        for (; (d = s.data.indexOf(Te, d + 1)) !== -1; ) c.push({ type: 7, index: o }), d += Te.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const n = sn.createElement("template");
    return n.innerHTML = t, n;
  }
}
function Tn(i, t, e = i, n) {
  var a, r;
  if (t === be) return t;
  let s = n !== void 0 ? (a = e._$Co) == null ? void 0 : a[n] : e._$Cl;
  const o = is(t) ? void 0 : t._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== o && ((r = s == null ? void 0 : s._$AO) == null || r.call(s, !1), o === void 0 ? s = void 0 : (s = new o(i), s._$AT(i, e, n)), n !== void 0 ? (e._$Co ?? (e._$Co = []))[n] = s : e._$Cl = s), s !== void 0 && (t = Tn(i, s._$AS(i, t.values), s, n)), t;
}
let hc = class {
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
    const { el: { content: e }, parts: n } = this._$AD, s = ((t == null ? void 0 : t.creationScope) ?? sn).importNode(e, !0);
    Ze.currentNode = s;
    let o = Ze.nextNode(), a = 0, r = 0, c = n[0];
    for (; c !== void 0; ) {
      if (a === c.index) {
        let h;
        c.type === 2 ? h = new zn(o, o.nextSibling, this, t) : c.type === 1 ? h = new c.ctor(o, c.name, c.strings, this, t) : c.type === 6 && (h = new fc(o, this, t)), this._$AV.push(h), c = n[++r];
      }
      a !== (c == null ? void 0 : c.index) && (o = Ze.nextNode(), a++);
    }
    return Ze.currentNode = sn, s;
  }
  p(t) {
    let e = 0;
    for (const n of this._$AV) n !== void 0 && (n.strings !== void 0 ? (n._$AI(t, n, e), e += n.strings.length - 2) : n._$AI(t[e])), e++;
  }
};
class zn {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, n, s) {
    this.type = 2, this._$AH = L, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = n, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    t = Tn(this, t, e), is(t) ? t === L || t == null || t === "" ? (this._$AH !== L && this._$AR(), this._$AH = L) : t !== this._$AH && t !== be && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : lc(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== L && is(this._$AH) ? this._$AA.nextSibling.data = t : this.T(sn.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: n } = t, s = typeof n == "number" ? this._$AC(t) : (n.el === void 0 && (n.el = os.createElement(mr(n.h, n.h[0]), this.options)), n);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === s) this._$AH.p(e);
    else {
      const a = new hc(s, this), r = a.u(this.options);
      a.p(e), this.T(r), this._$AH = a;
    }
  }
  _$AC(t) {
    let e = Ko.get(t.strings);
    return e === void 0 && Ko.set(t.strings, e = new os(t)), e;
  }
  k(t) {
    Fi(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let n, s = 0;
    for (const o of t) s === e.length ? e.push(n = new zn(this.O(ss()), this.O(ss()), this, this.options)) : n = e[s], n._$AI(o), s++;
    s < e.length && (this._$AR(n && n._$AB.nextSibling, s), e.length = s);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var n;
    for ((n = this._$AP) == null ? void 0 : n.call(this, !1, !0, e); t !== this._$AB; ) {
      const s = Ho(t).nextSibling;
      Ho(t).remove(), t = s;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
let Vs = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, n, s, o) {
    this.type = 1, this._$AH = L, this._$AN = void 0, this.element = t, this.name = e, this._$AM = s, this.options = o, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(new String()), this.strings = n) : this._$AH = L;
  }
  _$AI(t, e = this, n, s) {
    const o = this.strings;
    let a = !1;
    if (o === void 0) t = Tn(this, t, e, 0), a = !is(t) || t !== this._$AH && t !== be, a && (this._$AH = t);
    else {
      const r = t;
      let c, h;
      for (t = o[0], c = 0; c < o.length - 1; c++) h = Tn(this, r[n + c], e, c), h === be && (h = this._$AH[c]), a || (a = !is(h) || h !== this._$AH[c]), h === L ? t = L : t !== L && (t += (h ?? "") + o[c + 1]), this._$AH[c] = h;
    }
    a && !s && this.j(t);
  }
  j(t) {
    t === L ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
class dc extends Vs {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === L ? void 0 : t;
  }
}
let pc = class extends Vs {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== L);
  }
};
class uc extends Vs {
  constructor(t, e, n, s, o) {
    super(t, e, n, s, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = Tn(this, t, e, 0) ?? L) === be) return;
    const n = this._$AH, s = t === L && n !== L || t.capture !== n.capture || t.once !== n.once || t.passive !== n.passive, o = t !== L && (n === L || s);
    s && this.element.removeEventListener(this.name, this, n), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class fc {
  constructor(t, e, n) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = n;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    Tn(this, t);
  }
}
const mc = { I: zn }, ii = ts.litHtmlPolyfillSupport;
ii == null || ii(os, zn), (ts.litHtmlVersions ?? (ts.litHtmlVersions = [])).push("3.3.3");
const yc = (i, t, e) => {
  const n = (e == null ? void 0 : e.renderBefore) ?? t;
  let s = n._$litPart$;
  if (s === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    n._$litPart$ = s = new zn(t.insertBefore(ss(), o), o, void 0, e ?? {});
  }
  return s._$AI(i), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const tn = globalThis;
let Gt = class extends bn {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = yc(e, this.renderRoot, this.renderOptions);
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
    return be;
  }
};
var lr;
Gt._$litElement$ = !0, Gt.finalized = !0, (lr = tn.litElementHydrateSupport) == null || lr.call(tn, { LitElement: Gt });
const oi = tn.litElementPolyfillSupport;
oi == null || oi({ LitElement: Gt });
(tn.litElementVersions ?? (tn.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const gc = { attribute: !0, type: String, converter: Ps, reflect: !1, hasChanged: Vi }, vc = (i = gc, t, e) => {
  const { kind: n, metadata: s } = e;
  let o = globalThis.litPropertyMetadata.get(s);
  if (o === void 0 && globalThis.litPropertyMetadata.set(s, o = /* @__PURE__ */ new Map()), n === "setter" && ((i = Object.create(i)).wrapped = !0), o.set(e.name, i), n === "accessor") {
    const { name: a } = e;
    return { set(r) {
      const c = t.get.call(this);
      t.set.call(this, r), this.requestUpdate(a, c, i, !0, r);
    }, init(r) {
      return r !== void 0 && this.C(a, void 0, i, r), r;
    } };
  }
  if (n === "setter") {
    const { name: a } = e;
    return function(r) {
      const c = this[a];
      t.call(this, r), this.requestUpdate(a, c, i, !0, r);
    };
  }
  throw Error("Unsupported decorator location: " + n);
};
function j(i) {
  return (t, e) => typeof e == "object" ? vc(i, t, e) : ((n, s, o) => {
    const a = s.hasOwnProperty(o);
    return s.constructor.createProperty(o, n), a ? Object.getOwnPropertyDescriptor(s, o) : void 0;
  })(i, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function T(i) {
  return j({ ...i, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const bc = (i, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(i, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function xc(i, t) {
  return (e, n, s) => {
    const o = (a) => {
      var r;
      return ((r = a.renderRoot) == null ? void 0 : r.querySelector(i)) ?? null;
    };
    return bc(e, n, { get() {
      return o(this);
    } });
  };
}
class Mn extends Error {
  constructor(t, e, n = [], s) {
    super(e), this.code = t, this.errors = n, this.impact = s;
  }
}
class wc {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const n = e;
      throw new Mn(n.code ?? "unknown", n.message ?? String(e), n.errors ?? [], n.impact);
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
    if (!this.hass.connection) throw new Mn("unsupported", "no websocket connection");
    try {
      const n = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(n()).catch(() => {
      });
    } catch (n) {
      const s = n;
      throw new Mn(s.code ?? "unknown", s.message ?? String(n));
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
const kc = { id: "1", name: "Sheet 1" }, ve = "General", $c = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], yr = (i) => $c.includes(i), gr = (i) => i.startsWith("REF_OUT_"), Sc = (i) => yr(i) && /_(TEXT|DATA)$/.test(i);
function oe(i) {
  var t;
  return (t = i.sheets) != null && t.length ? i.sheets : [kc];
}
function Qt(i, t) {
  const e = oe(i);
  return t.sheet && e.some((n) => n.id === t.sheet) ? t.sheet : e[0].id;
}
const ge = (i) => i.enabled !== !1;
function Mc(i, t, e) {
  return i.map((n) => {
    if (n.id !== t) return n;
    const { enabled: s, ...o } = n;
    return e ? o : { ...o, enabled: !1 };
  });
}
function Ec(i, t, e, n) {
  const s = n && e && oe(i).length > 1;
  return { move: s, remove: s && !i.blocks.some((o) => Qt(i, o) === t) };
}
function Ac(i) {
  const t = new Set(oe(i).map((n) => n.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function Oc(i, t, e) {
  const n = new Map(i.blocks.map((s) => [s.id, t.has(s.id) ? e : Qt(i, s)]));
  return i.wires.filter((s) => n.get(s.from[0]) !== n.get(s.to[0]));
}
function _c(i) {
  var n;
  const t = /* @__PURE__ */ new Map();
  for (const s of i) {
    const o = ((n = s.group) == null ? void 0 : n.trim()) || ve;
    (t.get(o) ?? t.set(o, []).get(o)).push(s);
  }
  const e = (s) => (s.name || s.id).toLocaleLowerCase();
  return [...t.entries()].sort(([s], [o]) => s === ve ? -1 : o === ve ? 1 : s.localeCompare(o)).map(([s, o]) => ({ group: s, plans: o.sort((a, r) => e(a).localeCompare(e(r))) }));
}
class un {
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
class Go {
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
function Cc(i) {
  const t = oe(i);
  return i.blocks.filter((e) => yr(e.type)).map((e) => {
    var s;
    const n = Qt(i, e);
    return {
      name: String(e.params.name ?? ""),
      dir: gr(e.type) ? "out" : "in",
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
function vr(i, t) {
  return [...i.filter((e) => e.plan_id !== t.id), ...Cc(t)];
}
function br(i, t) {
  const e = /* @__PURE__ */ new Map(), n = (s) => s.plan_id === t.id ? s.sheet_name || s.sheet : `${s.plan_name} / ${s.sheet_name || s.sheet}`;
  for (const s of i) {
    if (s.plan_id !== t.id) continue;
    const o = i.filter((c) => c.name === s.name && c.dir !== s.dir && s.name), a = s.dir === "out" ? "→" : "←";
    let r;
    s.name ? o.length ? o.length === 1 ? r = `${a} ${n(o[0])}` : s.dir === "in" ? r = l("← {n} senders", { n: o.length }) : r = l("{arrow} {n} targets", { arrow: a, n: o.length }) : r = s.dir === "out" ? l("→ (unused)") : l("← no source!") : r = l("no name"), e.set(s.block_id, { label: r, targets: o, ok: !!o.length || s.dir === "out" });
  }
  return e;
}
function Tc(i, t, e) {
  const n = br(i, t).get(e);
  if (!n) return [];
  const s = n.targets.map((a) => ({
    label: `${a.plan_name || a.plan_id} / ${a.sheet_name || a.sheet} / ${a.block_id}`,
    plan_id: a.plan_id,
    sheet: a.sheet,
    block_id: a.block_id,
    current: a.plan_id === t.id
  })), o = (a, r) => a.localeCompare(r, void 0, { numeric: !0, sensitivity: "base" });
  return s.sort((a, r) => Number(r.current) - Number(a.current) || o(a.label, r.label));
}
function Pc(i, t, e, n) {
  const s = t.blocks.find((o) => o.id === e);
  return !s || !gr(s.type) || Sc(s.type) || !n ? [] : vr(i, t).filter((o) => o.dir === "in" && o.name === n);
}
class Nc {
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
function zc(i, t) {
  let e = 0;
  for (const n of t) {
    const s = i.blocks.find((o) => o.id === n.block_id && o.params.name === n.from);
    s && (s.params = { ...s.params, name: n.to }, e++);
  }
  return e;
}
function Bc(i) {
  const t = i.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...i.map((e) => e.name)])].filter(Boolean).sort((e, n) => e.localeCompare(n));
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Rc = { CHILD: 2 }, xr = (i) => (...t) => ({ _$litDirective$: i, values: t });
let wr = class {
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
const Lc = {}, fn = xr(class extends wr {
  constructor() {
    super(...arguments), this.ot = Lc;
  }
  render(i, t) {
    return t();
  }
  update(i, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((n, s) => n === this.ot[s])) return be;
    } else if (this.ot === t) return be;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: Dc } = mc, Xo = (i) => i, Jo = () => document.createComment(""), qn = (i, t, e) => {
  var o;
  const n = i._$AA.parentNode, s = t === void 0 ? i._$AB : t._$AA;
  if (e === void 0) {
    const a = n.insertBefore(Jo(), s), r = n.insertBefore(Jo(), s);
    e = new Dc(a, r, i, i.options);
  } else {
    const a = e._$AB.nextSibling, r = e._$AM, c = r !== i;
    if (c) {
      let h;
      (o = e._$AQ) == null || o.call(e, i), e._$AM = i, e._$AP !== void 0 && (h = i._$AU) !== r._$AU && e._$AP(h);
    }
    if (a !== s || c) {
      let h = e._$AA;
      for (; h !== a; ) {
        const p = Xo(h).nextSibling;
        Xo(n).insertBefore(h, s), h = p;
      }
    }
  }
  return e;
}, Ke = (i, t, e = i) => (i._$AI(t, e), i), Ic = {}, jc = (i, t = Ic) => i._$AH = t, Hc = (i) => i._$AH, ai = (i) => {
  i._$AR(), i._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Zo = (i, t, e) => {
  const n = /* @__PURE__ */ new Map();
  for (let s = t; s <= e; s++) n.set(i[s], s);
  return n;
}, ri = xr(class extends wr {
  constructor(i) {
    if (super(i), i.type !== Rc.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(i, t, e) {
    let n;
    e === void 0 ? e = t : t !== void 0 && (n = t);
    const s = [], o = [];
    let a = 0;
    for (const r of i) s[a] = n ? n(r, a) : a, o[a] = e(r, a), a++;
    return { values: o, keys: s };
  }
  render(i, t, e) {
    return this.dt(i, t, e).values;
  }
  update(i, [t, e, n]) {
    const s = Hc(i), { values: o, keys: a } = this.dt(t, e, n);
    if (!Array.isArray(s)) return this.ut = a, o;
    const r = this.ut ?? (this.ut = []), c = [];
    let h, p, d = 0, u = s.length - 1, m = 0, y = o.length - 1;
    for (; d <= u && m <= y; ) if (s[d] === null) d++;
    else if (s[u] === null) u--;
    else if (r[d] === a[m]) c[m] = Ke(s[d], o[m]), d++, m++;
    else if (r[u] === a[y]) c[y] = Ke(s[u], o[y]), u--, y--;
    else if (r[d] === a[y]) c[y] = Ke(s[d], o[y]), qn(i, c[y + 1], s[d]), d++, y--;
    else if (r[u] === a[m]) c[m] = Ke(s[u], o[m]), qn(i, s[d], s[u]), u--, m++;
    else if (h === void 0 && (h = Zo(a, m, y), p = Zo(r, d, u)), h.has(r[d])) if (h.has(r[u])) {
      const f = p.get(a[m]), g = f !== void 0 ? s[f] : null;
      if (g === null) {
        const b = qn(i, s[d]);
        Ke(b, o[m]), c[m] = b;
      } else c[m] = Ke(g, o[m]), qn(i, s[d], g), s[f] = null;
      m++;
    } else ai(s[u]), u--;
    else ai(s[d]), d++;
    for (; m <= y; ) {
      const f = qn(i, c[y + 1]);
      Ke(f, o[m]), c[m++] = f;
    }
    for (; d <= u; ) {
      const f = s[d++];
      f !== null && ai(f);
    }
    return this.ut = a, jc(i, c), be;
  }
}), Ne = 24, En = 16, Uc = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", Wc = {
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
function Fs(i) {
  return Wc[i];
}
const en = "n_inputs";
function kr(i, t = "") {
  return { id: i, name: t, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const at = 10, A = 2 * at, Xt = 20, It = 20, Ai = 80;
function dt(i, t = at) {
  return Math.round(i / t) * t;
}
function zs(i, t = {}) {
  const e = i.variadic;
  if (!e) return Object.keys(i.inputs).length;
  const n = t[en];
  return typeof n == "number" && Number.isInteger(n) ? Math.min(Math.max(n, e.min), e.max) : e.min;
}
function Jt(i, t = {}) {
  return i ? i.variadic ? Object.fromEntries(Object.entries(i.inputs).slice(0, zs(i, t))) : i.inputs : {};
}
function Dt(i, t) {
  var e;
  return ((e = i == null ? void 0 : i.labels) == null ? void 0 : e[t]) ?? t;
}
function Yo(i, t, e) {
  var s;
  const n = (s = i == null ? void 0 : i.port_desc) == null ? void 0 : s[t];
  return `${Dt(i, t)} (${e})${n ? `: ${n}` : ""}`;
}
const $r = 14, Le = "NOTE", mt = "FRAME", Sr = 36;
function as(i) {
  const t = (e, n) => typeof e == "number" ? e : n;
  return {
    w: dt(Math.min(4e3, Math.max(80, t(i.width, 400))), at),
    h: dt(Math.min(4e3, Math.max(60, t(i.height, 240))), at)
  };
}
const Mr = 10, Vc = 14, Fc = 6.4;
function qc(i) {
  const t = typeof i.width == "number" ? i.width : 200;
  return dt(Math.min(800, Math.max(80, t)), at);
}
function Er(i, t) {
  return Ar(i, Math.max(4, Math.floor((t - 2 * Mr) / Fc)));
}
function Ar(i, t) {
  const e = [];
  for (const n of (i ?? "").split(/\r?\n/)) {
    let s = "";
    for (const o of n.split(/\s+/).filter(Boolean)) {
      let a = o;
      for (; a.length > t; )
        s && e.push(s), e.push(a.slice(0, t)), a = a.slice(t), s = "";
      s ? s.length + 1 + a.length <= t ? s += ` ${a}` : (e.push(s), s = a) : s = a;
    }
    e.push(s);
  }
  return e;
}
function Or(i, t) {
  const e = qc(i), n = t ? Er(t, e).length : 1;
  return { w: e, h: dt(n * Vc + 2 * Mr, at) };
}
function jt(i, t = {}, e) {
  if (!i) return { w: Ai, h: Xt + It };
  if (i.box) return { w: i.box.w, h: i.box.h };
  if (i.type === Le) return Or(t, e);
  if (i.type === mt) return as(t);
  if (i.category === "ref") return { w: 6 * at, h: 2 * It };
  const n = Jt(i, t), s = Math.max(Object.keys(n).length, Object.keys(i.outputs).length, 1), o = (p) => Dt(i, p).length, a = Math.max(0, ...Object.keys(n).map(o)) + Math.max(0, ...Object.keys(i.outputs).map(o)), r = Fs(i.type) ? Ne + 8 : 0, c = i.labels ? i.symbol.length * 7 + 24 : 0;
  return { w: Math.max(Ai, dt(Math.max(a * 7 + 30 + r, c), at * 2)), h: Xt + s * It + (i.variadic ? $r : 0) };
}
function qi(i) {
  const { w: t, h: e } = jt(i), n = (r) => r.length ? Math.max(...r.map((c) => c.length)) * 6.2 + 8 : 0, s = n(Object.keys(i.inputs).map((r) => Dt(i, r))), o = t - n(Object.keys(i.outputs).map((r) => Dt(i, r))), a = Math.max(1, Math.min(1.6, (o - s - 8) / Ne, (e - Xt - 8) / En));
  return { x: (s + o) / 2, y: (Xt + e) / 2, scale: a };
}
const De = /^AREA_IN_/, Ie = /^AREA_OUT_/;
function _r(i) {
  if (De.test(i.type) || Ie.test(i.type)) return String(i.params.name ?? "");
  const t = i.params.entity_id || (i.type === "OUT_DATA" ? i.params.service : "");
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = i.params.value;
  if (e !== null && typeof e == "object") {
    const n = JSON.stringify(e);
    return n.length > 26 ? `${n.slice(0, 25)}…` : n;
  }
  return e == null ? "" : String(e);
}
const Qo = 34, li = 6;
function Cr(i) {
  if (!i) return [];
  const t = Ar(i, Qo);
  if (t.length <= li) return t;
  const e = t[li - 1].slice(0, Qo - 2);
  return [...t.slice(0, li - 1), `${e} …`];
}
function Tr(i, t) {
  const e = _r(i), n = Cr(i.comment), s = Math.max(e.length, ...n.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (s - t) / 2), h: (e ? 13 : 0) + n.length * 11 + 8 };
}
function te(i, t) {
  const { w: e, h: n } = jt(t, i.params, i.comment);
  return { x: i.x, y: i.y, w: e, h: n };
}
function Ot(i, t) {
  if (!t) return [];
  const { w: e } = jt(t, i.params);
  if (t.box) return t.box.ports.map((s) => ({ ...s, x: i.x + s.x, y: i.y + s.y }));
  const n = [];
  if (t.category === "ref") {
    const s = i.y + It;
    for (const o of Object.keys(t.inputs)) n.push({ name: o, x: i.x, y: s, dir: "in" });
    for (const o of Object.keys(t.outputs)) n.push({ name: o, x: i.x + e, y: s, dir: "out" });
    return n;
  }
  return Object.keys(Jt(t, i.params)).forEach(
    (s, o) => n.push({ name: s, x: i.x, y: i.y + Xt + o * It + It / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (s, o) => n.push({ name: s, x: i.x + e, y: i.y + Xt + o * It + It / 2, dir: "out" })
  ), n;
}
function Pr(i, t, e = 15) {
  if (t.x >= i.x + 2 * e) {
    const s = dt((i.x + t.x) / 2);
    return [i, { x: s, y: i.y }, { x: s, y: t.y }, t];
  }
  const n = Math.round((i.y + t.y) / 2);
  return [i, { x: i.x + e, y: i.y }, { x: i.x + e, y: n }, { x: t.x - e, y: n }, { x: t.x - e, y: t.y }, t];
}
function mn(i, t) {
  const e = Math.round(t.c);
  (i.get(e) ?? i.set(e, []).get(e)).push(t);
}
const Bs = Math.ceil(at / 2) - 1;
function Nr(i, t, e, n, s) {
  const o = Math.round(t);
  for (let a = -Bs; a <= Bs; a++) {
    const r = i.get(o + a);
    if (r) {
      for (const c of r) if (c.net !== s && c.lo < n - 0.5 && e < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function yn(i, t, e, n, s) {
  const o = Math.round(t);
  let a = 0;
  for (let r = -Bs; r <= Bs; r++) {
    const c = i.get(o + r);
    if (c)
      for (const h of c) {
        const p = Math.min(n, h.hi) - Math.max(e, h.lo);
        h.net !== s && p > 0.5 && (a += Zc + p);
      }
  }
  return a;
}
function ci(i, t, e, n, s) {
  return Nr(i, t, Math.min(e, n), Math.max(e, n), s) ? Rr : 0;
}
const zr = 300, Rs = 120, Kc = 60;
function Br(i, t) {
  if (i.type === mt) return [];
  const { w: e, h: n } = jt(t, i.params, i.comment), [s, o] = hn(i, t), a = [{ x: i.x, y: i.y, w: e, h: n, hit: zr }];
  return s && a.push({ ...s, hit: Rs }), o && a.push({ ...o, hit: Rs / 2 }), a;
}
const Gc = at;
function hn(i, t) {
  if (i.type === mt || i.type === Le) return [void 0, void 0];
  const { w: e, h: n } = jt(t, i.params, i.comment), s = Tr(i, e), o = Gc;
  return [s.h > 8 ? { x: i.x - s.ext - o, y: i.y + n, w: e + 2 * s.ext + 2 * o, h: s.h - 8 + o } : void 0, { x: i.x - o, y: i.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const Zt = 100;
class Xc {
  constructor(t) {
    this.cells = /* @__PURE__ */ new Map();
    const e = t.filter((n) => n.hit === zr).map((n) => ({ x: n.x - A, y: n.y - A, w: n.w + 2 * A, h: n.h + 2 * A, hit: Kc }));
    this.halos = new Set(e), this.list = [...t, ...e];
    for (const n of this.list)
      for (let s = Math.floor(n.x / Zt); s <= Math.floor((n.x + n.w) / Zt); s++)
        for (let o = Math.floor(n.y / Zt); o <= Math.floor((n.y + n.h) / Zt); o++) {
          const a = s * 100003 + o;
          (this.cells.get(a) ?? this.cells.set(a, []).get(a)).push(n);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, n) {
    if (!this.list.length) return 0;
    const [s, o] = e < n ? [e, n] : [n, e], a = Math.floor(t / Zt), r = Math.floor(s / Zt);
    let c = 0;
    for (let h = r; h <= Math.floor(o / Zt); h++)
      for (const p of this.cells.get(h * 100003 + a) ?? [])
        Math.max(Math.floor(p.x / Zt), r) === h && p.y + 0.5 < t && t < p.y + p.h - 0.5 && p.x + 0.5 < o && s < p.x + p.w - 0.5 && (!this.halos.has(p) || Math.min(o, p.x + p.w) - Math.max(s, p.x) > A + 0.5) && (c += p.hit);
    return c;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, n) {
    if (!this.list.length) return 0;
    const [s, o] = e < n ? [e, n] : [n, e], a = Math.floor(t / Zt), r = Math.floor(s / Zt);
    let c = 0;
    for (let h = r; h <= Math.floor(o / Zt); h++)
      for (const p of this.cells.get(a * 100003 + h) ?? [])
        Math.max(Math.floor(p.y / Zt), r) === h && p.x + 0.5 < t && t < p.x + p.w - 0.5 && p.y + 0.5 < o && s < p.y + p.h - 0.5 && (!this.halos.has(p) || Math.min(o, p.y + p.h) - Math.max(s, p.y) > A + 0.5) && (c += p.hit);
    return c;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, n, s) {
    const o = /* @__PURE__ */ new Set(), [a, r] = [Math.min(n, s) - 200, Math.max(n, s) + 200];
    for (const c of this.list)
      !this.halos.has(c) && c.x < e && t < c.x + c.w && c.y < r && a < c.y + c.h && (o.add(Math.floor(c.y / A) * A - A), o.add(Math.ceil((c.y + c.h) / A) * A + A));
    return [...o].sort((c, h) => Math.abs(c - (n + s) / 2) - Math.abs(h - (n + s) / 2)).slice(0, 12);
  }
}
const Jc = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((i) => i * A), Rr = 1e3, ta = [...Jc, ...[1, -1, 3, -3, 5, -5, 7, -7].map((i) => i * at)], Zc = 100, Yc = 30, Qc = 50, th = 25, ea = 80, ue = (i) => Math.abs(i % A) > 0.5 ? 1 : 0;
function hi(i, t, e) {
  const n = [];
  for (let s = Math.ceil(i / at) * at; s <= t; s += at) n.push(s);
  return n.sort((s, o) => ue(s) - ue(o) || Math.abs(s - e) - Math.abs(o - e) || o - s);
}
function eh(i, t, e = 15) {
  return t.x >= i.x + 2 * e;
}
function nh(i, t, e, n = []) {
  const s = [];
  for (const [d, u] of t) {
    const m = u.filter((M) => i[M].y === void 0 && i[M].xa === void 0 && i[M].xb === void 0);
    if (!m.length) continue;
    const y = i[m[0]].a, f = m.map((M) => i[M].b.y), [g, b] = [Math.min(y.y, ...f), Math.max(y.y, ...f)];
    if (b - g < 0.5) continue;
    const x = m.map((M) => i[M].x).find((M) => M !== void 0), k = Math.max(...m.map((M) => i[M].b.x)) - e / 2, S = Math.min(...m.map((M) => i[M].b.x)) - e / 2, w = y.x + e / 2, P = Math.max(w, ...n.filter((M) => M.hit >= Rs && M.y < b && g < M.y + M.h && M.x + M.w > w && M.x + M.w < S).map((M) => M.x + M.w)), B = S - P >= 2 * A ? P : w;
    s.push({ net: d, lo: g, hi: b, minX: B, maxX: S, src: y.y, dst: f, manual: x !== void 0 && x <= k ? x : void 0 });
  }
  const o = s.map((d, u) => u), a = (d) => o[d] === d ? d : o[d] = a(o[d]);
  for (let d = 0; d < s.length; d++)
    for (let u = d + 1; u < s.length; u++) {
      const [m, y] = [s[d], s[u]];
      m.minX < y.maxX && y.minX < m.maxX && m.lo < y.hi && y.lo < m.hi && (o[a(d)] = a(u));
    }
  const r = /* @__PURE__ */ new Map();
  s.forEach((d, u) => (r.get(a(u)) ?? r.set(a(u), []).get(a(u))).push(d));
  const c = (d, u) => d > u.lo + 0.5 && d < u.hi - 0.5, h = (d, u) => d.dst.filter((m) => c(m, u)).length + (c(u.src, d) ? 1 : 0), p = /* @__PURE__ */ new Map();
  for (const d of r.values()) {
    if (d.length < 2) continue;
    d.sort((B, M) => Math.min(...B.dst) - Math.min(...M.dst));
    const u = [];
    for (const B of d) {
      let M = 0, H = 1 / 0;
      for (let X = 0; X <= u.length; X++) {
        const it = u.slice(0, X).reduce((Mt, kt) => Mt + h(kt, B), 0) + u.slice(X).reduce((Mt, kt) => Mt + h(B, kt), 0);
        it < H && ([M, H] = [X, it]);
      }
      u.splice(M, 0, B);
    }
    const m = Math.min(...u.map((B) => B.maxX));
    let y = Math.min(...u.map((B) => B.minX));
    const [f, g] = [Math.min(...u.map((B) => B.lo)), Math.max(...u.map((B) => B.hi))], b = n.filter((B) => B.hit >= Rs && B.y < g && f < B.y + B.h && B.x + B.w > y && B.x + B.w < m).map((B) => B.x + B.w), x = Math.max(y, ...b);
    m - x >= (u.length + 1) * A && (y = x);
    const [k, S] = [Math.ceil(y / A) * A, Math.floor(m / A) * A], w = Math.max(k, Math.floor(((y + m) / 2 - (u.length - 1) * A / 2) / A) * A), P = [{ k: -1, x: k - A }];
    u.forEach((B, M) => B.manual !== void 0 && P.push({ k: M, x: B.manual })), P.push({ k: u.length, x: S + A });
    for (let B = 0; B < P.length - 1; B++) {
      const [M, H] = [P[B], P[B + 1]], [X, it] = [Math.floor(M.x / A + 1 + 1e-6) * A, Math.ceil(H.x / A - 1 - 1e-6) * A], Mt = X + (H.k - M.k - 2) * A <= it;
      for (let kt = M.k + 1; kt < H.k; kt++) {
        const E = w + kt * A;
        p.set(u[kt].net, Mt ? Math.min(Math.max(E, X + (kt - M.k - 1) * A), it - (H.k - kt - 1) * A) : E);
      }
    }
    if (P.length === 2) {
      const B = [];
      u.forEach((M, H) => B.push(Math.max(p.get(M.net), M.minX > y ? (Math.floor(M.minX / A + 1e-6) + 1) * A : -1 / 0, H ? B[H - 1] + A : -1 / 0))), B[B.length - 1] <= S && u.forEach((M, H) => p.set(M.net, B[H]));
    }
  }
  return p;
}
function Lr(i, t = 15, e = []) {
  const n = new Xc(e), s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), a = new Array(i.length), r = /* @__PURE__ */ new Map();
  i.forEach((E, _) => {
    eh(E.a, E.b, t) && (r.get(E.net) ?? r.set(E.net, []).get(E.net)).push(_);
  });
  const c = /* @__PURE__ */ new Map(), h = Rn + Bn - 1, p = (E, _, C) => E > _ + 1 && E < C - 1, d = (E, _) => {
    let C = 0;
    for (let z = 1; z < _.length - 1; z++) {
      const q = _[z];
      for (const Q of [_[z - 1], _[z + 1]]) {
        if (Q.y !== q.y || Q.x === q.x) continue;
        const gt = Math.sign(Q.x - q.x);
        for (let nt = 1; nt <= h; nt++)
          for (const $t of s.get(Math.round(q.x) + gt * nt) ?? []) $t.net !== E && p(q.y, $t.lo, $t.hi) && C++;
      }
    }
    for (let z = 0; z < _.length - 1; z++) {
      const [q, Q] = [_[z], _[z + 1]];
      if (q.x !== Q.x) continue;
      const [gt, nt] = [Math.min(q.y, Q.y), Math.max(q.y, Q.y)];
      for (let $t = -h; $t <= h; $t++)
        for (const vt of c.get(Math.round(q.x) + $t) ?? [])
          vt.net !== E && vt.s === Math.sign(q.x - vt.x) && p(vt.y, gt, nt) && C++;
    }
    return C * th;
  }, u = (E, _) => {
    let C = 0;
    for (let z = 0; z < _.length - 1; z++) {
      const [q, Q] = [_[z], _[z + 1]], gt = q.y === Q.y, [nt, $t, vt] = gt ? [q.y, Math.min(q.x, Q.x), Math.max(q.x, Q.x)] : [q.x, Math.min(q.y, Q.y), Math.max(q.y, Q.y)];
      for (const [qt, Lt] of gt ? s : o)
        if (p(qt, $t, vt))
          for (const pt of Lt) pt.net !== E && p(nt, pt.lo, pt.hi) && C++;
    }
    return C;
  }, m = (E, _) => {
    for (let C = 1; C < E.length - 1; C++) {
      const z = E[C];
      for (const q of [E[C - 1], E[C + 1]])
        if (q.y === z.y && q.x !== z.x) {
          const Q = Math.round(z.x);
          (c.get(Q) ?? c.set(Q, []).get(Q)).push({ x: z.x, y: z.y, s: Math.sign(q.x - z.x), net: _ });
        }
    }
    for (let C = 0; C < E.length - 1; C++) {
      const [z, q] = [E[C], E[C + 1]];
      z.x === q.x ? mn(s, { c: z.x, lo: Math.min(z.y, q.y), hi: Math.max(z.y, q.y), net: _ }) : mn(o, { c: z.y, lo: Math.min(z.x, q.x), hi: Math.max(z.x, q.x), net: _ });
    }
  }, y = (E) => {
    for (const _ of i)
      E !== void 0 && _.net !== E || (mn(o, { c: _.a.y, lo: _.a.x, hi: _.a.x + t / 2, net: _.net }), mn(o, { c: _.b.y, lo: _.b.x - t / 2, hi: _.b.x, net: _.net }));
  };
  y();
  const f = (E) => {
    for (const _ of [s, o]) for (const [C, z] of _) _.set(C, z.filter((q) => q.net !== E));
    for (const [_, C] of c) c.set(_, C.filter((z) => z.net !== E));
    y(E);
  }, g = [], b = (E, _) => {
    const [C, z] = [E.x, _.x];
    if (z < E.lo || z > E.hi || C < _.lo || C > _.hi) return !1;
    const q = E.crossings() + _.crossings();
    f(_.net);
    let Q = !1;
    return E.fits(z) && (E.place(z), _.fits(C) && (_.place(C), Q = E.crossings() + _.crossings() < q)), Q || (E.place(C), _.place(z)), Q;
  }, x = /* @__PURE__ */ new Map(), k = /* @__PURE__ */ new Set();
  for (const [E, _] of r) {
    const C = i[_[0]].a;
    mn(x, { c: C.y, lo: C.x, hi: Math.min(..._.map((z) => i[z].b.x)), net: E });
    for (const z of _) mn(x, { c: i[z].b.y, lo: C.x, hi: i[z].b.x, net: E });
  }
  const S = (E, _, C, z) => {
    const [q, Q] = C < z ? [C, z] : [z, C];
    let gt = 0;
    for (const nt of x.get(Math.round(_)) ?? []) nt.net !== E && !k.has(nt.net) && nt.lo < Q - 0.5 && q < nt.hi - 0.5 && gt++;
    return gt * Qc;
  }, w = (E) => Math.min(...E.map((_) => i[_].b.x)) - i[E[0]].a.x, P = [...r].sort(([, E], [, _]) => w(E) - w(_)), B = nh(i, r, t, e), M = (E, _, C, z) => ci(s, _, C, z, E) + n.v(_, C, z), H = (E, _, C, z) => yn(o, _, Math.min(C, z), Math.max(C, z), E) + n.h(_, C, z) + S(E, _, C, z), X = (E, _, C, z, q, Q, gt) => {
    const nt = z.map((vt) => H(C, E.y, E.x, vt)), $t = q.map((vt) => H(C, _.y, vt, _.x));
    for (const vt of Q) {
      const qt = z.map((pt, _t) => Yc + nt[_t] + M(C, pt, E.y, vt)), Lt = q.map((pt, _t) => $t[_t] + M(C, pt, vt, _.y));
      z.forEach(
        (pt, _t) => q.forEach((wt, ut) => {
          if (wt <= pt || qt[_t] + Lt[ut] >= gt.cost) return;
          let St = qt[_t] + Lt[ut] + H(C, vt, pt, wt) + ea * (ue(vt) + ue(pt) + ue(wt));
          if (St >= gt.cost) return;
          const At = [E, { x: pt, y: E.y }, { x: pt, y: vt }, { x: wt, y: vt }, { x: wt, y: _.y }, _];
          St += d(C, At), St < gt.cost && (gt = { cost: St, pts: At });
        })
      );
    }
    return gt;
  }, it = (E) => {
    const _ = (C) => E.slice().sort((z, q) => ue(z) - ue(q) || C * (z - q)).slice(0, 6);
    return [_(1), _(-1)];
  }, Mt = (E, _) => {
    const C = Math.round((E.y + _.y) / 2 / A) * A;
    return [...ta.map((z) => C + z), ...n.around(E.x, _.x, E.y, _.y)];
  };
  for (const [E, _] of P) {
    k.add(E);
    const C = i[_[0]].a, z = C.x + t / 2, q = _.filter((G) => i[G].y !== void 0 || i[G].xa !== void 0 || i[G].xb !== void 0);
    for (const G of q) {
      const { b: W, y: et, xa: Nt, xb: lt } = i[G], [xt, Ct] = it(hi(z + 0.5, W.x - t / 2 - 0.5, C.x)), Ue = Nt !== void 0 ? [Math.max(Nt, z)] : xt, fs = lt !== void 0 ? [Math.min(lt, W.x - t / 2)] : Ct, Un = dt((C.x + W.x) / 2), $ = { cost: 1 / 0, pts: [C, { x: Un, y: C.y }, { x: Un, y: W.y }, W] };
      a[G] = Ye(X(C, W, E, Ue, fs, et !== void 0 ? [et] : Mt(C, W), $).pts), m(a[G], E);
    }
    const Q = _.filter((G) => !q.includes(G));
    if (!Q.length) continue;
    const gt = Math.min(...Q.map((G) => i[G].b.x)), nt = Q.map((G) => i[G].b.y), $t = Math.min(C.y, ...nt), vt = Math.max(C.y, ...nt), qt = gt - t / 2, Lt = Q.map((G) => i[G].x).find((G) => G !== void 0), pt = (G) => Q.map((W) => {
      const et = (lt) => Math.floor((i[W].b.x - t / 2) / lt) * lt, Nt = G <= i[W].b.x - t / 2 ? G : Math.max(z, et(A) >= z ? et(A) : et(at));
      return Ye([C, { x: Nt, y: C.y }, { x: Nt, y: i[W].b.y }, i[W].b]);
    }), _t = (G) => {
      pt(G).forEach((W, et) => {
        a[Q[et]] = W, m(W, E);
      });
    }, wt = Math.max(...Q.map((G) => i[G].b.x)) - t / 2;
    if (Lt !== void 0 && Lt <= wt) {
      _t(Math.max(Lt, z));
      continue;
    }
    const ut = dt((C.x + gt) / 2), St = (G) => (Nr(s, G, $t, vt, E) ? Rr : 0) + yn(o, C.y, C.x, G, E) + n.h(C.y, C.x, G) + n.v(G, $t, vt) + Q.reduce((W, et) => W + yn(o, i[et].b.y, G, i[et].b.x, E) + n.h(i[et].b.y, G, i[et].b.x), 0), At = () => {
      const G = Lt !== void 0 ? qt : B.get(E) ?? ut, W = hi(z + 0.5, qt - 0.5, G).filter((lt) => St(lt) === 0), et = W.filter((lt) => pt(lt).every((xt) => d(E, xt) === 0)), Nt = (lt) => pt(lt).reduce((xt, Ct) => xt + 1e3 * u(E, Ct), 0) + Q.reduce((xt, Ct) => xt + S(E, i[Ct].b.y, lt, i[Ct].b.x), 0) + S(E, C.y, C.x, lt);
      return et.length ? et.reduce((lt, xt) => Nt(xt) < Nt(lt) ? xt : lt) : W[0];
    }, re = At();
    if (re !== void 0) {
      _t(re);
      const G = {
        net: E,
        x: re,
        lo: z,
        hi: qt,
        crossings: () => Q.reduce((W, et) => W + u(E, a[et]), 0),
        fits: (W) => St(W) === 0 && pt(W).every((et) => d(E, et) === 0),
        place: (W) => {
          f(E), _t(W), G.x = W;
        },
        again: () => {
          const W = G.crossings();
          if (!W) return !1;
          const et = At();
          return et === void 0 || pt(et).reduce((Nt, lt) => Nt + u(E, lt), 0) >= W ? !1 : (G.place(et), !0);
        }
      };
      g.push(G);
      continue;
    }
    for (const G of Q) {
      const W = i[G].b, et = dt((C.x + W.x) / 2), Nt = hi(z + 0.5, W.x - t / 2 - 0.5, et);
      let lt = { cost: 1 / 0, pts: [C, { x: et, y: C.y }, { x: et, y: W.y }, W] };
      for (const xt of Nt) {
        let Ct = H(E, C.y, C.x, xt) + M(E, xt, C.y, W.y) + H(E, W.y, xt, W.x);
        const Ue = [C, { x: xt, y: C.y }, { x: xt, y: W.y }, W];
        if (Ct < lt.cost && (Ct += d(E, Ue)), Ct < lt.cost && (lt = { cost: Ct, pts: Ue }), Ct === 0) break;
      }
      if (lt.cost > 0) {
        const [xt, Ct] = it(Nt);
        lt = X(C, W, E, xt, Ct, Mt(C, W), lt);
      }
      a[G] = Ye(lt.pts), m(a[G], E);
    }
  }
  let kt = 300;
  for (let E = 0; E < 3; E++) {
    let _ = !1;
    for (const C of g) _ = C.again() || _;
    for (const C of g)
      for (const z of g)
        C !== z && kt > 0 && C.crossings() > 0 && z.crossings() > 0 && (kt--, b(C, z) && (_ = !0));
    if (!_) break;
  }
  return i.forEach(({ a: E, b: _, net: C, y: z, xa: q, xb: Q }, gt) => {
    if (a[gt]) return;
    const nt = Pr(E, _, t);
    if (nt.length === 6) {
      const $t = [0, 1, 2, 3], vt = Math.ceil(nt[1].x / A) * A, qt = Math.floor(nt[3].x / A) * A;
      nt[2].y = Math.round(nt[2].y / A) * A;
      const Lt = q !== void 0 ? [Math.max(q, E.x + t / 2)] : $t.map((ut) => vt + ut * A), pt = Q !== void 0 ? [Math.min(Q, _.x - t / 2)] : $t.map((ut) => qt - ut * A), _t = z !== void 0 ? [z] : [...ta.map((ut) => nt[2].y + ut), ...n.around(Math.min(E.x, _.x) - t, Math.max(E.x, _.x) + t, E.y, _.y)];
      let wt = { cost: 1 / 0, x1: Lt[0], x2: pt[0], y: _t[0] };
      t: for (const ut of _t)
        for (const St of Lt)
          for (const At of pt) {
            const re = yn(o, E.y, E.x, St, C) + ci(s, St, E.y, ut, C) + yn(o, ut, Math.min(St, At), Math.max(St, At), C) + ci(s, At, ut, _.y, C) + yn(o, _.y, At, _.x, C) + n.h(E.y, E.x, St) + n.v(St, E.y, ut) + n.h(ut, St, At) + n.v(At, ut, _.y) + n.h(_.y, At, _.x) + d(C, [E, { x: St, y: E.y }, { x: St, y: ut }, { x: At, y: ut }, { x: At, y: _.y }, _]) + ea * ue(ut);
            if (re < wt.cost && (wt = { cost: re, x1: St, x2: At, y: ut }), re === 0) break t;
          }
      nt[1] = { x: wt.x1, y: E.y }, nt[2] = { x: wt.x1, y: wt.y }, nt[3] = { x: wt.x2, y: wt.y }, nt[4] = { x: wt.x2, y: _.y };
    }
    a[gt] = Ye(nt), m(a[gt], C);
  }), { routes: a, junctions: ah(i.map((E) => E.net), a) };
}
function na(i, t, e = at / 2) {
  const n = i.flatMap((o, a) => o.slice(1).map((r, c) => ({ net: t[a], p: o[c], q: r }))), s = [];
  for (let o = 0; o < n.length; o++)
    for (let a = o + 1; a < n.length; a++) {
      const [r, c] = [n[o], n[a]];
      if (r.net === c.net) continue;
      const h = r.p.y === r.q.y && c.p.y === c.q.y && Math.abs(r.p.y - c.p.y) < e, p = !h && r.p.x === r.q.x && c.p.x === c.q.x && Math.abs(r.p.x - c.p.x) < e;
      if (!h && !p) continue;
      const d = h ? "x" : "y", u = Math.max(Math.min(r.p[d], r.q[d]), Math.min(c.p[d], c.q[d])), m = Math.min(Math.max(r.p[d], r.q[d]), Math.max(c.p[d], c.q[d]));
      m - u > 0.5 && s.push({ dir: h ? "h" : "v", c: h ? r.p.y : r.p.x, lo: u, hi: m });
    }
  return s;
}
function sh(i, t, e, n, s = at) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((c, h) => {
    const p = `${c}|${e[h][1]}`;
    (o.get(p) ?? o.set(p, []).get(p)).push(h);
  });
  const a = (c, h, p, d, u, m) => (o.get(`${c}|${h}`) ?? []).some((y) => {
    const f = i[y];
    for (let g = 0; g < f.length - 1; g++) {
      const [b, x] = [f[g], f[g + 1]];
      if (p ? b.y !== x.y || Math.abs(b.y - d) > 0.5 : b.x !== x.x || Math.abs(b.x - d) > 0.5) continue;
      const [k, S] = p ? [Math.min(b.x, x.x), Math.max(b.x, x.x)] : [Math.min(b.y, x.y), Math.max(b.y, x.y)];
      if (k <= u + 0.5 && m - 0.5 <= S) return !0;
    }
    return !1;
  }), r = [];
  for (let c = 0; c < i.length; c++) {
    const h = i[c];
    for (let p = 0; p < h.length - 1; p++) {
      const [d, u] = [h[p], h[p + 1]], m = d.y === u.y;
      for (const { id: y, r: f } of n) {
        if (y === e[c][0] || y === e[c][1]) continue;
        const [g, b, x, k] = [f.x - s, f.x + f.w + s, f.y - s, f.y + f.h + s], [S, w] = m ? [Math.max(Math.min(d.x, u.x), g), Math.min(Math.max(d.x, u.x), b)] : [Math.max(Math.min(d.y, u.y), x), Math.min(Math.max(d.y, u.y), k)];
        (m ? x + 0.5 < d.y && d.y < k - 0.5 : g + 0.5 < d.x && d.x < b - 0.5) && w - S > s + 0.5 && !a(t[c], y, m, m ? d.y : d.x, S, w) && r.push({ dir: m ? "h" : "v", c: m ? d.y : d.x, r: f, id: y, n: c });
      }
    }
  }
  return r;
}
function ih(i, t) {
  const e = [];
  return i.forEach((n, s) => {
    for (let o = 0; o < n.length - 1; o++) {
      const [a, r] = [n[o], n[o + 1]], c = a.y === r.y;
      for (const { id: h, r: p } of t)
        (c ? p.y + 0.5 < a.y && a.y < p.y + p.h - 0.5 && Math.max(a.x, r.x) > p.x + 0.5 && Math.min(a.x, r.x) < p.x + p.w - 0.5 : p.x + 0.5 < a.x && a.x < p.x + p.w - 0.5 && Math.max(a.y, r.y) > p.y + 0.5 && Math.min(a.y, r.y) < p.y + p.h - 0.5) && e.push({ dir: c ? "h" : "v", c: c ? a.y : a.x, r: p, id: h, n: s });
    }
  }), e;
}
function oh(i) {
  const t = [];
  for (const e of i)
    for (let n = 0; n < e.length - 1; n++) {
      const [s, o] = [e[n], e[n + 1]];
      s.y === o.y && s.x !== o.x && ue(s.y) ? t.push({ dir: "h", c: s.y }) : s.x === o.x && s.y !== o.y && ue(s.x) && t.push({ dir: "v", c: s.x });
    }
  return t;
}
function ah(i, t) {
  const e = /* @__PURE__ */ new Map();
  i.forEach((s, o) => (e.get(s) ?? e.set(s, []).get(s)).push(t[o]));
  const n = [];
  for (const [s, o] of e) {
    if (o.length < 2) continue;
    const a = [];
    for (const c of o) for (let h = 0; h < c.length - 1; h++) a.push([c[h], c[h + 1]]);
    const r = /* @__PURE__ */ new Set();
    for (const c of o)
      for (const h of c.slice(1, -1)) {
        const p = `${h.x},${h.y}`;
        if (r.has(p)) continue;
        r.add(p);
        const d = /* @__PURE__ */ new Set();
        for (const [u, m] of a)
          if (u.x === m.x && Math.abs(u.x - h.x) < 0.5) {
            const y = Math.min(u.y, m.y), f = Math.max(u.y, m.y);
            h.y >= y - 0.5 && h.y <= f + 0.5 && (y < h.y - 0.5 && d.add("u"), f > h.y + 0.5 && d.add("d"));
          } else if (u.y === m.y && Math.abs(u.y - h.y) < 0.5) {
            const y = Math.min(u.x, m.x), f = Math.max(u.x, m.x);
            h.x >= y - 0.5 && h.x <= f + 0.5 && (y < h.x - 0.5 && d.add("l"), f > h.x + 0.5 && d.add("r"));
          }
        d.size >= 3 && n.push({ x: h.x, y: h.y, net: s });
      }
  }
  return n;
}
function sa(i, t) {
  let e = { d: 1 / 0, q: t[0] };
  for (let n = 0; n < t.length - 1; n++) {
    const [s, o] = [t[n], t[n + 1]], a = {
      x: Math.min(Math.max(i.x, Math.min(s.x, o.x)), Math.max(s.x, o.x)),
      y: Math.min(Math.max(i.y, Math.min(s.y, o.y)), Math.max(s.y, o.y))
    }, r = Math.hypot(i.x - a.x, i.y - a.y);
    r < e.d && (e = { d: r, q: a });
  }
  return e;
}
function Ye(i) {
  return i.filter((t, e) => e === 0 || t.x !== i[e - 1].x || t.y !== i[e - 1].y);
}
const Bn = 5, Rn = 6;
function Dr(i, t = Bn, e = Rn) {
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
      const p = c(h);
      let d = h;
      for (; p && d + 1 < o.length - 1 && c(d + 1) === p; ) d++;
      if (!p) {
        h++;
        continue;
      }
      const [u, m] = [o[h], o[d + 1]], y = (S) => S > 0 && S < o.length - 1 ? lh : e + t, [f, g] = p > 0 ? [h, d + 1] : [d + 1, h], b = Math.min(u.x, m.x) + y(f), x = Math.max(u.x, m.x) - y(g), k = [];
      for (let S = s(b); S < n.length && n[S].x < x; S++) {
        const w = n[S];
        w.net !== a && u.y > w.y1 + 1 && u.y < w.y2 - 1 && k.push(w.x);
      }
      k.sort((S, w) => p * (S - w));
      for (const [S, w] of k.entries()) {
        if (S > 0 && Math.abs(w - k[S - 1]) <= 2 * t) continue;
        let P = h;
        for (; P < d && p * (w - o[P + 1].x) > 0; ) P++;
        r[P].push(w);
      }
      h = d + 1;
    }
    return r;
  });
}
function rh(i, t, e = Bn, n = Rn) {
  const s = i.map((r, c) => ({ pts: r, net: t[c] })), o = Dr(s, e, n), a = [];
  return s.forEach(
    ({ pts: r }, c) => o[c].forEach((h, p) => {
      const [d, u] = [r[p], r[p + 1]];
      for (const m of h)
        p > 0 && r[p - 1].x === d.x && Math.abs(m - d.x) < n + e ? a.push({ corner: d.x, x: m }) : p + 1 < r.length - 1 && r[p + 2].x === u.x && Math.abs(u.x - m) < n + e && a.push({ corner: u.x, x: m });
    })
  ), a;
}
function ia(i, t = Rn, e, n = Bn, s) {
  const o = Ye(i);
  if (o.length < 2) return "";
  const a = Ki(o, e, t, n);
  let r = `M${o[0].x} ${o[0].y}`;
  const c = (p) => {
    for (const d of a.segs[p] ?? []) r += d.lead + d.arc;
  };
  for (let p = 1; p < o.length - 1; p++) {
    c(p - 1);
    const [d, u, m] = [o[p - 1], o[p], o[p + 1]], y = Math.hypot(u.x - d.x, u.y - d.y), f = Math.hypot(m.x - u.x, m.y - u.y), g = Math.min(t, y / 2, f / 2);
    if (d.x === u.x && u.x === m.x || d.y === u.y && u.y === m.y) continue;
    if (g <= 0 || s != null && s.has(`${u.x},${u.y}`) || a.merged.has(p)) {
      r += `L${u.x} ${u.y}`;
      continue;
    }
    const b = u.x - Math.sign(u.x - d.x) * g, x = u.y - Math.sign(u.y - d.y) * g, k = u.x + Math.sign(m.x - u.x) * g, S = u.y + Math.sign(m.y - u.y) * g;
    r += `L${b} ${x}Q${u.x} ${u.y} ${k} ${S}`;
  }
  c(o.length - 2);
  const h = o[o.length - 1];
  return `${r}L${h.x} ${h.y}`;
}
const lh = 3;
function Ki(i, t, e, n) {
  const s = /* @__PURE__ */ new Set();
  return { segs: i.slice(0, -1).map((a, r) => {
    const c = i[r + 1], h = t == null ? void 0 : t[r];
    if (!(h != null && h.length) || a.y !== c.y) return [];
    const p = Math.sign(c.x - a.x), d = (m) => p > 0 === m ? 1 : 0, u = [];
    return h.forEach((m, y) => {
      const f = y === 0 && r > 0 && i[r - 1].x === a.x && Math.abs(m - a.x) < e + n, g = !f && y === h.length - 1 && r + 1 < i.length - 1 && i[r + 2].x === c.x && Math.abs(c.x - m) < e + n;
      if (f) {
        const b = i[r - 1].y > a.y, x = m + p * n;
        s.add(r);
        const k = Math.abs(x - a.x) / 2;
        u.push({ x: m, lead: `L${a.x} ${a.y}`, from: a, rx: k, ry: k, sweep: d(b), arc: `A${k} ${k} 0 0 ${d(b)} ${x} ${a.y}` });
      } else if (g) {
        const b = i[r + 2].y < c.y, x = { x: m - p * n, y: a.y };
        s.add(r + 1);
        const k = Math.abs(c.x - x.x) / 2;
        u.push({ x: m, lead: `L${x.x} ${x.y}`, from: x, rx: k, ry: k, sweep: d(b), arc: `A${k} ${k} 0 0 ${d(b)} ${c.x} ${c.y}` });
      } else {
        const b = { x: m - p * n, y: a.y };
        u.push({ x: m, lead: `L${b.x} ${b.y}`, from: b, rx: n, ry: n, sweep: d(!0), arc: `A${n} ${n} 0 0 ${d(!0)} ${m + p * n} ${a.y}` });
      }
    }), u;
  }), merged: s };
}
function ch(i, t, e = Bn, n = Rn) {
  if (!(t != null && t.some((o) => o == null ? void 0 : o.length))) return "";
  const s = Ye(i);
  return Ki(s, t, n, e).segs.flat().map((o) => `M${o.from.x} ${o.from.y}${o.arc}`).join("");
}
function hh(i, t, e = Bn, n = 50, s = Rn) {
  if (!(t != null && t.some((h) => h == null ? void 0 : h.length))) return "";
  const o = Ye(i), a = e * Math.cos(n * Math.PI / 180), r = (h) => +h.toFixed(2);
  let c = "";
  for (const h of Ki(o, t, s, e).segs.flat()) {
    const p = h.sweep === 1 ? 1 : -1, d = Math.sign(h.x - h.from.x) || 1, u = h.from.x + d * h.rx, m = d > 0 == p > 0, y = (b) => {
      const x = Math.max(-1, Math.min(1, (b - u) / h.rx));
      return { x: b, y: h.from.y + (m ? -1 : 1) * h.ry * Math.sqrt(1 - x * x) };
    }, f = y(h.x - d * a), g = y(h.x + d * a);
    c += `M${r(f.x)} ${r(f.y)}A${h.rx} ${h.ry} 0 0 ${h.sweep} ${r(g.x)} ${r(g.y)}`;
  }
  return c;
}
function oa(i, t, e, n) {
  return { x: Math.min(i, e), y: Math.min(t, n), w: Math.abs(e - i), h: Math.abs(n - t) };
}
function Gi(i, t) {
  return t.x >= i.x && t.y >= i.y && t.x + t.w <= i.x + i.w && t.y + t.h <= i.y + i.h;
}
function Ir(i, t) {
  return i.x < t.x + t.w && t.x < i.x + i.w && i.y < t.y + t.h && t.y < i.y + i.h;
}
function jr(i, t, e, n, s = 1) {
  const o = Fs(i);
  if (!o) return "";
  const a = t - Ne * s / 2, r = e - En * s / 2;
  return U`<g class="glyph" transform="translate(${a} ${r}) scale(${s})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${n}">
    ${o.axes ? U`<path class="axes" d=${Uc} stroke="currentColor" stroke-width=${0.9 / s} opacity="0.45"></path>` : ""}
    ${o.thin ? U`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / s} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${n} stroke-width=${1.6 / Math.sqrt(s)}></path>
  </g>`;
}
function dh(i, t = 26) {
  if (!Fs(i)) return "";
  const e = t * En / Ne;
  return U`<svg width=${t} height=${e} viewBox="-1 -1 ${Ne + 2} ${En + 2}" aria-hidden="true">
    ${jr(i, Ne / 2, En / 2, "currentColor")}</svg>`;
}
let rs = null, ls = null, aa = null;
const ph = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, uh = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function fh(i) {
  const t = new i.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (e) => e !== null && ph.test(e),
    construct: (e) => uh.test(e),
    predicate: (e) => typeof e == "boolean",
    represent: { lowercase: (e) => e ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return i.CORE_SCHEMA.extend({ implicit: [t] });
}
function mh() {
  return aa ?? (aa = import("./yaac-js-yaml-D_GngZ8w.js").then((i) => yh(i.default ?? i))), aa;
}
function yh(i) {
  rs = i, ls = i && fh(i);
}
function Oi(i) {
  return typeof i == "number" ? Number.isFinite(i) : Array.isArray(i) ? i.every(Oi) : i && typeof i == "object" ? Object.values(i).every(Oi) : !0;
}
function gh(i) {
  const t = i.trim();
  try {
    return { ok: !0, value: JSON.parse(t) };
  } catch {
    if (!rs || !ls) return { ok: !1 };
  }
  try {
    const e = rs.load(t, { schema: ls });
    return e !== null && typeof e == "object" && Oi(e) ? { ok: !0, value: e } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function ra(i) {
  return rs && ls && i && typeof i == "object" && !Array.isArray(i) && Object.keys(i).length ? rs.dump(i, { flowLevel: 1, lineWidth: -1, schema: ls }).trimEnd() : JSON.stringify(i);
}
const vh = ["BOOL", "REAL", "INT", "TEXT", "DATA"], bh = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function Hr(i, t) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(i) && !bh.has(i) && !t.includes(i);
}
function _i(i, t, e = []) {
  const n = i == null ? void 0 : i.ports, s = n && typeof n == "object" && !Array.isArray(n) ? n[t] : void 0, o = /* @__PURE__ */ new Set(), a = [];
  for (const r of Array.isArray(s) ? s : []) {
    if (!r || typeof r != "object" || Array.isArray(r)) continue;
    const c = r.name, h = r.type ?? "REAL";
    typeof c != "string" || !Hr(c, e) || o.has(c) || !vh.includes(h) || (o.add(c), a.push({ ...r, type: h }));
  }
  return a;
}
const la = /* @__PURE__ */ new WeakMap();
function Ls(i, t) {
  var p;
  const e = t && "ports" in t ? t : i.params, n = e == null ? void 0 : e.ports, s = n && typeof n == "object" ? la.get(n) : void 0;
  if (s && s.base === i) return s.entry;
  const o = ((p = i.code) == null ? void 0 : p.reserved) ?? [], a = { in: _i(e, "in", o), out: _i(e, "out", o) }, r = (d) => Object.fromEntries(a[d].map((u) => [u.name, u.type])), c = {};
  for (const d of [...a.in, ...a.out]) typeof d.desc == "string" && d.desc.trim() && (c[d.name] = d.desc.trim());
  const h = { ...i, inputs: r("in"), outputs: r("out"), port_desc: c };
  return n && typeof n == "object" && la.set(n, { base: i, entry: h }), h;
}
function Z(i, t) {
  if (!t) return;
  const e = i.get(t.type);
  return e != null && e.code ? Ls(e, t.params) : e;
}
function xh(i, t) {
  const e = (n) => _i(i, n, t).map((s) => ({ ...s, from: s.name }));
  return { in: e("in"), out: e("out") };
}
function wh(i, t) {
  const e = new Set([...i.in, ...i.out].map((s) => s.name)), n = t === "in" ? "x" : "y";
  if (!e.has(n)) return n;
  for (let s = 2; ; s++) if (!e.has(`${n}${s}`)) return `${n}${s}`;
}
function kh(i, t, e) {
  return i[t].length >= e ? i : { ...i, [t]: [...i[t], { name: wh(i, t), type: "REAL" }] };
}
function $h(i, t, e) {
  return { ...i, [t]: i[t].filter((n, s) => s !== e) };
}
function ca(i, t, e, n) {
  const s = [...i[t]], o = e + n;
  return o < 0 || o >= s.length ? i : ([s[e], s[o]] = [s[o], s[e]], { ...i, [t]: s });
}
function Sh(i, t, e, n) {
  return { ...i, [t]: i[t].map((s, o) => o === e ? { ...s, ...n } : s) };
}
function di(i, t) {
  const e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const s of [...i.in, ...i.out]) n.set(s.name, (n.get(s.name) ?? 0) + 1);
  for (const s of ["in", "out"])
    i[s].forEach((o, a) => {
      const r = `${s}:${a}`;
      Hr(o.name, t) ? (n.get(o.name) ?? 0) > 1 ? e.set(r, "twice") : s === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !Mh(o.type, o.default) && e.set(r, "default") : e.set(r, "name");
    });
  return e;
}
function Mh(i, t) {
  return i === "BOOL" ? typeof t == "boolean" || typeof t == "number" : i === "REAL" || i === "INT" ? typeof t == "number" || typeof t == "boolean" : i === "TEXT" ? typeof t == "string" : !0;
}
function gn(i) {
  const t = (e, n) => {
    const s = { name: e.name, type: e.type };
    n && e.invalid && e.invalid !== "skip" && (s.invalid = e.invalid), n && e.invalid === "default" && e.default !== void 0 && e.default !== null && (s.default = e.default);
    const o = typeof e.desc == "string" ? e.desc.trim() : "";
    return o && (s.desc = o), s;
  };
  return { in: i.in.map((e) => t(e, !0)), out: i.out.map((e) => t(e, !1)) };
}
function Eh(i, t) {
  const e = (n) => {
    const s = {};
    for (const o of t[n]) s[o.name] = null;
    for (const o of i[n]) o.from !== void 0 && o.from in s && (s[o.from] = o.name);
    return s;
  };
  return { in: e("in"), out: e("out") };
}
function Ah(i, t) {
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
function Oh(i, t) {
  return t == null ? "" : i === "TEXT" && typeof t == "string" ? t : i === "BOOL" ? t ? "1" : "0" : JSON.stringify(t);
}
function Xi(i, t) {
  return i.max[t] === void 0;
}
function Ur(i, t) {
  const e = { ...i.limits };
  if (t && typeof t == "object" && !Array.isArray(t))
    for (const [n, s] of Object.entries(t))
      n in e && typeof s == "number" && (e[n] = Math.round(Math.min(Math.max(s, i.min[n]), i.max[n] ?? 1 / 0)));
  return e;
}
function _h(i, t, e) {
  const n = { ...i }, s = Math.max(t.in.length, t.out.length);
  "ports" in n && s > n.ports && (n.ports = s);
  const o = Ti(e);
  return "chars" in n && o > n.chars && (n.chars = o), n;
}
function Ms(i, t) {
  return Object.fromEntries(Object.entries(t).filter(([e, n]) => e in i.limits && n !== i.limits[e]));
}
function ha(i, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [n, s] of Object.entries(t)) {
    const o = i.max[n] ?? 1 / 0;
    (!Number.isInteger(s) || s < i.min[n] || s > o) && e.set(n, Xi(i, n) ? "min" : "range");
  }
  return !e.has("off_ms") && t.off_ms < t.time_ms && e.set("off_ms", "below"), e;
}
function Ci(i, t) {
  return Object.fromEntries(Object.entries(Ms(i, t)).filter(([e]) => !Xi(i, e)));
}
function Ch(i, t, e) {
  const n = Ci(i, Ur(i, t)), s = Ci(i, e);
  return Object.entries(s).some(([o, a]) => n[o] !== a);
}
function Th(i) {
  return i.map((t) => {
    const e = /^line (\d+): (.*)$/s.exec(t);
    return e ? { line: Number(e[1]), text: e[2] } : { line: 0, text: t };
  });
}
function Ti(i) {
  return [...i].length;
}
function da(i, t = []) {
  return [
    ...i.filter((e) => e.type === pa).map((e) => e.id),
    ...t.flatMap((e) => e.blocks.filter((n) => n.type === pa).map((n) => `${e.id}/${n.id}`))
  ];
}
const pa = "PY";
function ua(i) {
  return i.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return typeof e == "string" && e.includes(`
`) ? { ...t, params: { ...t.params, code: e.split(`
`) } } : t;
  });
}
function Ji(i) {
  return i.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return Array.isArray(e) && e.every((s) => typeof s == "string") ? { ...t, params: { ...t.params, code: e.join(`
`) } } : t;
  });
}
const Ph = /^(r|u|f|b|br|rb|fr|rf)$/i;
function Wr(i, t) {
  let e = "", n = 0, s = "";
  const o = (a) => a.replace(/(^|[^\w.])([A-Za-z_]\w*)/g, (r, c, h) => c + t(h));
  for (; n < i.length; ) {
    const a = i[n];
    if (a === "#") {
      const h = i.indexOf(`
`, n), p = h < 0 ? i.length : h;
      e += i.slice(n, p), n = p;
      continue;
    }
    let r = "";
    if (/[A-Za-z_]/.test(a)) {
      let h = n + 1;
      for (; h < i.length && /\w/.test(i[h]); ) h++;
      const p = i.slice(n, h);
      if ((i[h] === '"' || i[h] === "'") && Ph.test(p))
        r = p, e += p, n = h;
      else {
        e += s === "." ? p : t(p), s = "a", n = h;
        continue;
      }
    }
    const c = i[n];
    if (c === '"' || c === "'") {
      const h = i.startsWith(c.repeat(3), n), p = h ? c.repeat(3) : c;
      let d = n + p.length;
      for (; d < i.length && !i.startsWith(p, d); ) {
        if (i[d] === "\\") d++;
        else if (!h && i[d] === `
`) break;
        d++;
      }
      d = Math.min(d + p.length, i.length);
      let u = i.slice(n, d);
      /f/i.test(r) && (u = u.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (m, y) => y === void 0 ? m : `{${o(y)}}`)), e += u, s = "a", n = d;
      continue;
    }
    e += a, /\s/.test(a) || (s = a), n++;
  }
  return e;
}
function Vr(i) {
  const t = /* @__PURE__ */ new Set();
  return Wr(i, (e) => (t.add(e), e)), t;
}
function Nh(i, t, e) {
  return !t || t === e || Vr(i).has(e) ? i : Wr(i, (n) => n === t ? e : n);
}
const Pi = "# inputs:", Zi = "# outputs:";
function zh(i) {
  const t = (n) => n.map((s) => `${s.name} (${s.type})`).join(", ") || "–", e = `${Pi} ${t(i.in)}   outputs: ${t(i.out)}`;
  return e.length <= 88 ? [e] : [`${Pi} ${t(i.in)}`, `${Zi} ${t(i.out)}`];
}
function Fr(i, t, e = !1) {
  var o, a;
  const n = i.split(`
`);
  let s = 0;
  if ((o = n[0]) != null && o.startsWith(Pi)) s = (a = n[1]) != null && a.startsWith(Zi) ? 2 : 1;
  else if (!e) return i;
  return [...zh(t), ...n.slice(s)].join(`
`);
}
const Bh = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function Rh(i, t, e, n) {
  var c;
  const s = Fr(i, t, !0);
  if (e === "in") return s;
  const o = t.out.find((h) => h.name === n);
  if (!o || Vr(i).has(n)) return s;
  const a = s.split(`
`), r = (c = a[1]) != null && c.startsWith(Zi) ? 2 : 1;
  return a.splice(r, 0, `${n} = ${Bh[o.type]}`), a.join(`
`);
}
const He = "USER:", Lh = "user", Dh = "#5c6bc0";
function Wt(i) {
  return i.startsWith(He);
}
function on(i) {
  return He + i;
}
function Ih(i) {
  if (i.ports) return i.ports;
  const t = new Map(i.blocks.map((n) => [n.id, n])), e = (n) => {
    const s = t.get(n), o = s != null && s.type.endsWith("_BOOL") ? "BOOL" : "REAL";
    return { id: n, label: String((s == null ? void 0 : s.params.name) ?? n), type: o };
  };
  return { inputs: i.inputs.map(e), outputs: i.outputs.map(e) };
}
function jh(i) {
  const { inputs: t, outputs: e } = Ih(i), n = new Map(i.blocks.map((a) => [a.id, a])), s = (a) => {
    var c;
    const r = (c = n.get(a.id)) == null ? void 0 : c.params.IN;
    return r ?? qs(a.type);
  }, o = Object.fromEntries([...t, ...e].map((a) => [a.id, a.label]));
  return {
    type: on(i.id),
    category: Lh,
    symbol: i.name || i.id,
    color: Dh,
    doc: "",
    title: i.name || i.id,
    desc: i.desc ?? "",
    port_desc: {},
    labels: o,
    inputs: Object.fromEntries(t.map((a) => [a.id, a.type])),
    outputs: Object.fromEntries(e.map((a) => [a.id, a.type])),
    params: {},
    input_defaults: Object.fromEntries(t.map((a) => [a.id, s(a)])),
    meta: {}
  };
}
function Hh(i, t) {
  return [...i.filter((e) => !Wt(e.type)), ...t.map(jh)];
}
function qr(i) {
  if (!Wt(i.type)) return i.symbol;
  const t = i.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((n) => n[0]).join("") : t[0] ?? i.symbol).slice(0, 3).toUpperCase();
}
function Uh(i, t, e) {
  var c, h;
  const n = new Set(t.blocks.filter((p) => p.type === i.type).map((p) => p.id));
  if (!n.size) return i;
  const s = (p, d, u) => {
    const m = Z(e, t.blocks.find((y) => y.id === p));
    return (u === "in" ? m == null ? void 0 : m.inputs[d] : m == null ? void 0 : m.outputs[d]) ?? "REAL";
  }, o = {}, a = {};
  for (const p of t.wires)
    n.has(p.to[0]) && !(p.to[1] in i.inputs) && (o[c = p.to[1]] ?? (o[c] = s(p.from[0], p.from[1], "out"))), n.has(p.from[0]) && !(p.from[1] in i.outputs) && (a[h = p.from[1]] ?? (a[h] = s(p.to[0], p.to[1], "in")));
  const r = [...Object.keys(o), ...Object.keys(a)];
  return r.length ? { ...i, inputs: { ...i.inputs, ...o }, outputs: { ...i.outputs, ...a }, stale: r } : i;
}
const cs = "NET_WEBHOOK";
function Kr(i = (t) => crypto.getRandomValues(t)) {
  return Array.from(i(new Uint8Array(16)), (t) => t.toString(16).padStart(2, "0")).join("");
}
function Wh(i, t) {
  return `${t.replace(/\/+$/, "")}/api/webhook/${encodeURIComponent(i)}`;
}
function Vh(i, t = Kr) {
  for (const e of i) e.type === cs && (e.params = { ...e.params, webhook_id: t() });
}
function Fh(i, t) {
  var s;
  if (!t) return 0;
  const e = new Map(t.blocks.filter((o) => o.type === cs).map((o) => {
    var a;
    return [o.id, (a = o.params) == null ? void 0 : a.webhook_id];
  }));
  let n = 0;
  for (const o of i.blocks) {
    const a = e.get(o.id);
    o.type !== cs || (s = o.params) != null && s.webhook_id || typeof a != "string" || !a || (o.params = { ...o.params, webhook_id: a }, n++);
  }
  return n;
}
function Ge(i) {
  return new Map(i.map((t) => [t.type, t]));
}
class qh {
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
    const n = Wt(t) ? t.slice(He.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), s = /* @__PURE__ */ new Set([...this.plan.blocks.map((a) => a.id), ...e]);
    let o = 1;
    for (; s.has(`${n}${o}`); ) o++;
    return `${n}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, n, s) {
    const o = this.catalog.get(t);
    if (!o) throw new Error(`unknown block type ${t}`);
    const a = o.code ? structuredClone(o.params) : {};
    return t === cs && (a.webhook_id = Kr()), { id: this.newId(t, s), type: t, x: e, y: n, params: a };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => {
      const n = te(e, Z(this.catalog, e));
      return e.type === mt ? Gi(t, n) : Ir(t, n);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((r) => t.has(r.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let n = 1 / 0, s = 1 / 0, o = -1 / 0, a = -1 / 0;
    for (const r of e) {
      const c = te(r, Z(this.catalog, r));
      n = Math.min(n, c.x), s = Math.min(s, c.y), o = Math.max(o, c.x + c.w), a = Math.max(a, c.y + c.h);
    }
    return { x: n, y: s, w: o - n, h: a - s };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const Kh = /^[A-Za-z0-9_]+$/;
function Gr(i, t, e) {
  return Kh.test(e) ? e !== t && i.block(e) ? l("Block id already used") : null : l("Only letters, digits and _");
}
class Gh {
  constructor(t, e) {
    this.from = t, this.to = e, this.label = l("Rename block");
  }
  swap(t, e, n) {
    var a;
    const s = t.block(e);
    if (!s) return;
    s.id = n;
    for (const r of t.plan.wires)
      r.from[0] === e && (r.from = [n, r.from[1]]), r.to[0] === e && (r.to = [n, r.to[1]]);
    const o = (a = t.plan.sim) == null ? void 0 : a.signals;
    o && e in o && (o[n] = o[e], delete o[e]);
  }
  do(t) {
    this.swap(t, this.from, this.to);
  }
  undo(t) {
    this.swap(t, this.to, this.from);
  }
}
class Ds {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = l("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((n) => n.id));
    t.plan.blocks = t.plan.blocks.filter((n) => !e.has(n.id)), t.plan.wires = t.plan.wires.filter((n) => !this.wires.some((s) => ze(s, n)));
  }
}
class Xr {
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
class Is {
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
function ze(i, t) {
  return i.from[0] === t.from[0] && i.from[1] === t.from[1] && i.to[0] === t.to[0] && i.to[1] === t.to[1];
}
class Xh {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const n = new Fl(e);
      this.steps.set(n, e), this.done.push(n);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model), e && this.steps.set(t, { label: t.label, d: Vl(e, this.model.plan), h: cr(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
  /** The last step is a move of blocks (online only such steps can be undone). */
  get canUndoMove() {
    return this.done.at(-1) instanceof Is;
  }
  /** The next redo step is a move of blocks. */
  get canRedoMove() {
    return this.undone.at(-1) instanceof Is;
  }
  /** True when there are changes since the last ``markSaved``. */
  get dirty() {
    return this.done.at(-1) !== this.savedAt;
  }
  markSaved() {
    this.savedAt = this.done.at(-1), this.savedRev = this.model.plan.rev, this.flush();
  }
}
function Yi(i, t) {
  return i === t || (i === "INT" || i === "BOOL") && t === "REAL";
}
function fe(i, t, e, n) {
  const s = i.block(t), o = s && Z(i.catalog, s);
  return n === "in" ? s && Jt(o, s.params)[e] : o == null ? void 0 : o.outputs[e];
}
function ie(i) {
  return `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
}
function An(i) {
  return `${i[0]}.${i[1]}`;
}
function Jr(i, t) {
  var e;
  return (e = i.plan.wires.find((n) => An(n.from) === t && n.x !== void 0)) == null ? void 0 : e.x;
}
function Zr(i, t, e) {
  return i.plan.wires.find((n) => n.to[0] === t && n.to[1] === e);
}
function Jh(i, t, e, n) {
  const s = /* @__PURE__ */ new Map();
  for (const r of i.plan.wires)
    r.delay || n && ze(r, n) || (s.get(r.from[0]) ?? s.set(r.from[0], []).get(r.from[0])).push(r.to[0]);
  const o = /* @__PURE__ */ new Set(), a = [e];
  for (; a.length; ) {
    const r = a.pop();
    if (r === t) return !0;
    o.has(r) || (o.add(r), a.push(...s.get(r) ?? []));
  }
  return !1;
}
function gs(i, t, e, n) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [s, o] = t.dir === "out" ? [t, e] : [e, t], a = fe(i, s.id, s.name, "out"), r = fe(i, o.id, o.name, "in");
  if (!a || !r) return { ok: !1, reason: l("Unknown port") };
  const c = (m) => {
    var y, f, g;
    return !!((g = (f = i.catalog.get(((y = i.block(m.id)) == null ? void 0 : y.type) ?? "")) == null ? void 0 : f.stale) != null && g.includes(m.name));
  };
  if (c(s) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!Yi(a, r)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a, b: r }) };
  const h = { from: [s.id, s.name], to: [o.id, o.name] }, p = Zr(i, o.id, o.name), d = p && !(n && ze(p, n)) ? p : void 0;
  if (d && ze(d, h)) return { ok: !1, reason: l("Already connected") };
  Jh(i, s.id, o.id, d ?? n) && (h.delay = !0);
  const u = Jr(i, An(h.from));
  return u !== void 0 && (h.x = u), { ok: !0, wire: h, replaces: d };
}
class Ce {
  constructor(t, e, n = l("Change wires")) {
    this.remove = t, this.add = e, this.label = n, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, n) => {
      this.remove.some((s) => ze(s, e)) && this.removedAt.push({ index: n, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((n) => ze(n, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((n) => ze(n, e)));
    for (const { index: e, wire: n } of this.removedAt) t.plan.wires.splice(e, 0, n);
  }
}
class pi {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = l("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => An(e.from) === this.net);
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
class Kn {
  constructor(t, e, n) {
    this.key = t, this.field = e, this.value = n, this.label = l("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => ie(e) === this.key);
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
class Zh {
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
class xn {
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
const Yh = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function qs(i) {
  return i === "TEXT" ? "" : i === "DATA" ? {} : i === "BOOL" ? !1 : 0;
}
function Qh(i) {
  return i === "BOOL" ? "bool" : i === "TEXT" ? "text" : i === "DATA" ? "json" : "number";
}
function td(i, t, e) {
  var n;
  return e.kind === "entity" || i === "entity_id" ? { kind: "entity" } : (n = e.options) != null && n.length ? { kind: "choice" } : e.kind === "json" || t !== null && typeof t == "object" ? { kind: "json", type: "DATA" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function Yr(i, t) {
  const e = i.meta.entity_domains;
  return e != null && e.length ? e.includes(String(t.entity_id ?? "").trim().split(".")[0]) : !0;
}
function Ni(i, t = {}) {
  const e = Object.values(i.inputs)[0] ?? "REAL", n = Object.entries(i.params).filter(([s]) => {
    var o;
    return !Yh.has(((o = i.meta[s]) == null ? void 0 : o.kind) ?? "");
  }).map(([s, o]) => {
    const a = i.meta[s] ?? {}, r = td(s, o, a);
    return {
      key: s,
      ...r,
      type: r.kind === "optional" ? e : r.type,
      default: o,
      meta: a,
      desc: i.port_desc[s] ?? a.desc ?? "",
      input: !1
    };
  });
  for (const [s, o] of Object.entries(Jt(i, t)))
    n.push({
      key: s,
      kind: Qh(o),
      type: o,
      default: i.input_defaults[s] ?? qs(o),
      meta: i.meta[s] ?? {},
      desc: i.port_desc[s] ?? "",
      input: !0
    });
  return n;
}
function dn(i) {
  const t = i.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function fa(i, t) {
  let e;
  if (i.kind === "bool") e = !!t;
  else if (i.kind === "entity" || i.kind === "text" && i.type !== "TEXT") e = String(t).trim();
  else if (i.kind === "text") e = String(t);
  else if (i.kind === "json") {
    const n = String(t).trim();
    if (!n) return { ok: !0, value: void 0 };
    const s = gh(n);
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
      const s = dn(n);
      if (s === null) return { ok: !1, error: l("Not a number") };
      if (i.meta.min !== void 0 && s < i.meta.min) return { ok: !1, error: l("At least {n}", { n: i.meta.min }) };
      if (i.meta.max !== void 0 && s > i.meta.max) return { ok: !1, error: l("At most {n}", { n: i.meta.max }) };
      e = s;
    }
  }
  return { ok: !0, value: e === i.default ? void 0 : e };
}
function Rt(i) {
  return i == null ? "" : typeof i == "boolean" ? i ? "1" : "0" : typeof i == "number" ? String(Number(i.toPrecision(6))) : typeof i == "string" ? i : JSON.stringify(i);
}
function ed(i, t, e) {
  const n = i.block(t), s = n && Z(i.catalog, n), o = n && Jt(s, n.params)[e];
  if (!n || !s || !o) return null;
  const a = Object.prototype.hasOwnProperty.call(n.params, e);
  return { value: a ? n.params[e] : s.input_defaults[e] ?? qs(o), explicit: a, type: o };
}
const ma = 16;
function Qi(i, t, e) {
  if (!t || t.box || t.category === "ref" || i.type === Le || i.type === mt) return [];
  const n = [];
  return Object.entries(Jt(t, i.params)).forEach(([s, o], a) => {
    var m;
    if (!e.has(s)) return;
    const r = Object.prototype.hasOwnProperty.call(i.params, s), c = r ? i.params[s] : t.input_defaults[s] ?? qs(o), h = o === "TEXT" ? JSON.stringify(c) : Rt(c), p = h.length > ma ? `${h.slice(0, ma - 1)}…` : h, d = (m = i.neg) != null && m.includes(s) ? -11 : -7, u = p.length * 6 + 6;
    n.push({ name: s, type: o, explicit: r, full: h, text: p, x: d - u, y: Xt + a * It + It / 2 - 7, w: u, h: 14 });
  }), n;
}
function nd(i, t, e) {
  return Math.max(0, ...Qi(i, t, e).map((n) => -n.x));
}
class es {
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
function sd(i, t, e, n) {
  const s = i.block(t);
  if (!s) return null;
  const o = { ...s.params };
  n === void 0 ? delete o[e] : o[e] = n;
  const a = new es(t, { params: o });
  return a.label = l("Constant"), a;
}
function id(i, t, e) {
  const n = i.block(t), s = n && Z(i.catalog, n), o = s == null ? void 0 : s.variadic;
  if (!n || !s || !o || e < o.min || e > o.max || e === zs(s, n.params)) return null;
  const a = new Set(Object.keys(Jt(s, { [en]: e }))), r = (d) => d in s.inputs && !a.has(d), c = Object.fromEntries(Object.entries(n.params).filter(([d]) => !r(d)));
  e === o.min ? delete c[en] : c[en] = e;
  const h = [], p = i.plan.wires.filter((d) => d.to[0] === t && r(d.to[1]));
  return p.length && h.push(new Ce(p, [])), h.push(new es(t, { params: c, neg: (n.neg ?? []).filter((d) => !r(d)) })), new xn(h, e > zs(s, n.params) ? l("Add input") : l("Remove input"));
}
class od {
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
function ya(i) {
  const t = {};
  return i.name.trim() || (t.name = l("Name missing")), i.mode !== "event" && i.mode !== "cycle" && (t.mode = l("Unknown mode")), (!Number.isInteger(i.cycle_ms) || i.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function Qr(i, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  if (tl(t)) return !String(i.params.service ?? "").includes(".");
  const e = i.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function tl(i) {
  return !!i && i.inputs.IN === "DATA" && "service" in i.params && "entity_id" in i.params;
}
function ad(i, t) {
  return i.filter((e) => Qr(e, Z(t, e))).length;
}
const el = "COLOR", hs = "RGBWW", to = ["R", "G", "B"], rd = { R: "RO", G: "GO", B: "BO" }, ld = 255, cd = [207, 227, 255], hd = [255, 217, 160];
function dd(i) {
  const [t, e, n, s, o, a] = i, r = [t, e, n].map((c, h) => Math.min(255, c + s * cd[h] / 255 + o * hd[h] / 255) * (a / 100));
  return ds(r);
}
const Me = {
  type: el,
  channels: to,
  outputs: rd,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (i) => ds(i),
  label: (i) => ds(i)
}, pd = {
  type: hs,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: dd,
  label: (i) => `${i[5]} %`
}, ud = { [el]: Me, [hs]: pd };
function Be(i) {
  return ud[i];
}
function fd(i) {
  return an(i, 255);
}
function an(i, t) {
  return typeof i != "number" || Number.isNaN(i) ? null : Math.round(Math.min(t, Math.max(0, i)));
}
function ps(i, t = Me) {
  return t.max[i] ?? 255;
}
function ds(i) {
  return `#${i.map((t) => (fd(t) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function eo(i) {
  let t = i.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(t) && (t = t.replace(/./g, (e) => e + e)), /^[0-9a-f]{6}$/i.test(t) ? [0, 2, 4].map((e) => parseInt(t.slice(e, e + 2), 16)) : null;
}
function md(i, t, e = /* @__PURE__ */ new Set(), n = Me) {
  return n.channels.map((s) => {
    if (e.has(s)) return null;
    const o = s in i.params ? i.params[s] : (t == null ? void 0 : t.input_defaults[s]) ?? n.defaults[s];
    return an(o, ps(s, n));
  });
}
function yd(i, t = Me) {
  return t.channels.map((e) => an(i(t.outputs[e]), ps(e, t)));
}
function nl(i, t) {
  return i.length === t.channels.length && i.every((e) => e !== null);
}
function Ks(i, t = Me) {
  return nl(i, t) ? t.swatch(i) : null;
}
function no(i, t = Me) {
  return nl(i, t) ? t.label(i) : null;
}
function sl(i) {
  const t = i.slice(0, 3);
  return t.length === 3 && t.every((e) => e !== null) ? ds(t) : null;
}
function il(i) {
  const t = eo(i);
  if (!t) return "#000";
  const [e, n, s] = t;
  return 0.299 * e + 0.587 * n + 0.114 * s > 150 ? "#000" : "#fff";
}
function ol(i) {
  const { h: t } = jt(i), e = qi(i), n = Math.round(Ne * e.scale), s = Math.min(n, t - Xt - 12);
  return { x: Math.round(e.x - n / 2), y: Math.round(e.y - s / 2), w: n, h: s };
}
function gd(i, t = ld, e = 255) {
  const n = typeof i == "string" ? i.trim() : "";
  if (!n) return an(t, e);
  const s = dn(n);
  return s === null ? null : an(s, e);
}
function vd(i, t, e = {}, n = {}, s = Me) {
  return s.channels.map((o) => {
    const a = ps(o, s);
    if (t.has(o)) return an(e[o], a);
    const r = n[o];
    return gd(i[o], typeof r == "number" ? r : s.defaults[o], a);
  });
}
function so(i, t, e, n, s = Me) {
  if (t.has(e)) return i;
  const o = an(n, ps(e, s));
  return o === null ? i : { ...i, [e]: String(o) };
}
function bd(i, t, e, n, s = Me) {
  if (t.has(e)) return i;
  const o = dn(n);
  return o === null ? { ...i, [e]: n } : so(i, t, e, o, s);
}
function ga(i, t, e) {
  const n = eo(e);
  if (!n) return null;
  let s = i;
  return to.forEach((o, a) => s = so(s, t, o, n[a])), s;
}
const Bt = 8, wn = 3.5;
function al(i) {
  return `M0 ${Xt}V${Bt}a${Bt} ${Bt} 0 0 1 ${Bt} -${Bt}H${i - Bt}a${Bt} ${Bt} 0 0 1 ${Bt} ${Bt}V${Xt}Z`;
}
function xd(i, t, e) {
  const n = e - $r + 2, s = (o, a, r, c) => U`
    <g class="vbtn" data-inputs=${a} transform="translate(${o} ${n})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${r ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return U`${t < i.max ? s(5, t + 1, !0, l("Add input (max. {n})", { n: i.max })) : ""}${t > i.min ? s(t < i.max ? 19 : 5, t - 1, !1, l("Remove last input")) : ""}`;
}
function rl(i, t, e, n = !1, s = 0, o = 0, a = t) {
  const r = s + i.x, c = o + i.y;
  return U`<g class="swatch ${t ? "" : n ? "invalid" : "unknown"}">
    <title>${e}</title>
    <rect x=${r} y=${c} width=${i.w} height=${i.h} rx="4" style=${t ? `fill:${t}` : ""}></rect>
    ${t ? U`<text x=${r + i.w / 2} y=${c + i.h - 4} style="fill:${il(t)}">${a ?? t}</text>` : n ? U`<path d="M${r + 4} ${c + 4}L${r + i.w - 4} ${c + i.h - 4}M${r + i.w - 4} ${c + 4}L${r + 4} ${c + i.h - 4}"></path>` : U`<text class="q" x=${r + i.w / 2} y=${c + i.h / 2 + 4}>?</text>`}
  </g>`;
}
function wd(i, t) {
  return t.type !== hs ? l("Color {hex}", { hex: Ks(i, t) ?? "" }) : l("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: sl(i) ?? "",
    cw: i[3] ?? "",
    ww: i[4] ?? "",
    bri: i[5] ?? ""
  });
}
function kd(i, t, e, n) {
  const s = new Set(n.channels.filter((c) => !e.has(c))), o = md(i, t, s, n), a = Ks(o, n), r = a ? wd(o, n) : l("Color from wired inputs (shown online)");
  return rl(ol(t), a, r, !1, 0, 0, no(o, n));
}
function $d(i, t) {
  const { w: e, h: n } = Or(i.params, i.comment), s = i.comment ? Er(i.comment, e) : [l("Note – double-click to edit")];
  return U`
    <g class="block note ${t ? "selected" : ""} ${i.comment ? "" : "empty-note"}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      ${t ? U`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${n + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${n} rx="4"></rect>
      <text class="note-text">${s.map((o, a) => U`<tspan x="10" y=${20 + a * 14}>${o}</tspan>`)}</text>
    </g>`;
}
function ll(i, t, e) {
  const { w: n, h: s } = e ?? as(i.params), o = (i.comment ?? "").split(/\r?\n/)[0].trim();
  return U`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${i.id} data-type=${mt}
       transform="translate(${i.x} ${i.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${n} height=${s} rx="10"></rect>
      <rect class="frame-hit" width=${n} height=${s} rx="10"></rect>
      <rect class="frame-title-hit" width=${n} height=${Sr} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${cl(i.id, 10, 10, !1)}
      ${t ? U`<g class="frame-grip" data-frameresize=${i.id}><title>${l("Drag: resize")}</title>
            <rect x=${n - 14} y=${s - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${n - 10} ${s - 2} L${n - 2} ${s - 10} M${n - 5} ${s - 2} L${n - 2} ${s - 5}"></path></g>` : ""}
    </g>`;
}
function cl(i, t, e, n) {
  return U`<g class="collapse-btn" data-collapse=${i} transform="translate(${t} ${e})">
    <title>${l(n ? "Expand area" : "Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${n ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function Sd(i, t, e) {
  const n = t.box, { w: s, h: o } = n, a = t.symbol || l("Area"), r = (c) => {
    var u;
    const h = (c.dir === "in" ? t.inputs : t.outputs)[c.name], p = ((u = n.labels) == null ? void 0 : u[c.name]) ?? c.name, d = c.dir === "out";
    return U`
      <g class="port ${c.dir} ${h}" data-port=${c.name} data-dir=${c.dir}>
        <title>${p} (${h})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${wn}></circle>
        <text x=${d ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${d ? "end" : "start"}>${p}</text>
      </g>`;
  };
  return U`
    <g class="block area ${e ? "selected" : ""}" data-id=${i.id} data-type=${mt} transform="translate(${i.x} ${i.y})">
      <title>${a} – ${l("collapsed area, double-click: edit")}</title>
      ${n.area ? U`<rect class="area-rest" width=${n.area.w} height=${n.area.h} rx="10"></rect>` : ""}
      ${e ? U`<rect class="halo" x="-4" y="-4" width=${s + 8} height=${o + 8} rx=${Bt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${s} height=${o} rx=${Bt}></rect>
      <rect class="body area-body" width=${s} height=${o} rx=${Bt}></rect>
      <path class="header" d=${al(s)} fill=${t.color}></path>
      <text class="symbol" x=${s / 2 + 8} y="14.5">${a}</text>
      ${cl(i.id, 2, 2, !0)}
      ${n.ports.map(r)}
    </g>`;
}
function Md(i, t, e, n) {
  const { w: s, h: o } = jt(t, i.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = 16, h = a ? s - c - 4 : 4, p = `M${h} ${r - 9} L${h + c} ${r} L${h} ${r + 9} Z`, d = a ? `M0 ${r} H${h}` : `M${h + c} ${r} H${s}`, u = `M${h} ${r - 11} V${r + 11}`, [m, y] = Object.entries(a ? t.inputs : t.outputs)[0], f = a ? 0 : s, g = String(i.params.name ?? "") || "?";
  return U`
    <g class="block ref ${e ? "selected" : ""}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      <title>${t.title} (${i.type}) – ${i.id}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e ? U`<rect class="halo" x="-4" y="2" width=${s + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${s} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${d} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${u} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${p} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${a ? 0 : s} y=${r - 12} style="text-anchor:${a ? "start" : "end"}">${g}</text>
      ${n ? U`<g class="ref-jump ${n.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : s} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${n.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${y}" data-port=${m} data-dir=${a ? "in" : "out"}>
        <title>${m} (${y})</title>
        <circle class="hit" cx=${f} cy=${r} r="8"></circle>
        <circle class="dot" cx=${f} cy=${r} r=${wn}></circle>
      </g>
    </g>`;
}
function va(i, t, e, n = /* @__PURE__ */ new Set(), s) {
  var k;
  if (i.type === Le) return $d(i, e);
  if (i.type === mt) return ll(i, e);
  if ((t == null ? void 0 : t.category) === "ref") return Md(i, t, e, s);
  if ((k = t == null ? void 0 : t.box) != null && k.collapsed) return Sd(i, t, e);
  const { w: o, h: a } = jt(t, i.params), r = (t == null ? void 0 : t.color) ?? "#9e9e9e", c = Object.entries(Jt(t, i.params)), h = Object.entries((t == null ? void 0 : t.outputs) ?? {}), p = new Set(i.neg ?? []), d = Qr(i, t), u = tl(t), m = d ? l(u ? "no action" : "no entity") : _r(i), y = l(u ? "No action set yet – double-click to set one" : "No entity chosen yet – double-click to pick one"), f = t ? `${t.title} (${i.type})
${t.desc}${d ? `
${y}` : ""}` : l("Unknown type {type}", { type: i.type }), g = (S) => Xt + S * It + It / 2, b = Cr(i.comment), x = a + (m ? 26 : 13);
  return U`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${d ? "noentity" : ""}" data-id=${i.id} data-type=${i.type}
       transform="translate(${i.x} ${i.y})">
      <title>${f}</title>
      ${e ? U`<rect class="halo" x="-4" y="-4" width=${o + 8} height=${a + 8} rx=${Bt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${o} height=${a} rx=${Bt}></rect>
      <rect class="body" width=${o} height=${a} rx=${Bt}></rect>
      <path class="header" d=${al(o)} fill=${r}></path>
      <text class="symbol" x=${o / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? i.type}</text>
      ${t && Be(i.type) ? kd(i, t, n, Be(i.type)) : ""}
      ${t && !Be(i.type) ? (() => {
    const S = qi(t);
    return jr(i.type, S.x, S.y, r, S.scale);
  })() : ""}
      <text class="id" x="2" y="-5">${i.id}</text>
      ${t != null && t.variadic ? xd(t.variadic, zs(t, i.params), a) : ""}
      ${m ? U`<text class="sub" x=${o / 2} y=${a + 13}>${m}</text>` : ""}
      ${b.length ? U`<text class="comment" x=${o / 2} y=${x}>${b.map(
    (S, w) => U`<tspan x=${o / 2} dy=${w ? 12 : 0}>${S}</tspan>`
  )}</text>` : ""}
      ${Qi(i, t, n).map(
    (S) => U`<g class="const ${S.type} ${S.explicit ? "explicit" : ""}" data-const=${S.name}>
            <title>${l("Constant {name} = {value}", { name: Dt(t, S.name), value: S.full })}${S.explicit ? "" : ` (${l("default")})`}
${S.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${S.x} y=${S.y} width=${S.w} height=${S.h} rx="4"></rect>
            <text x=${S.x + S.w - 3} y=${S.y + 10.5} text-anchor="end">${S.text}</text>
          </g>`
  )}
      ${c.map(
    ([S, w], P) => {
      var B, M;
      return U`
          <g class="port in ${w} ${(B = t == null ? void 0 : t.stale) != null && B.includes(S) ? "stale" : ""}" data-port=${S} data-dir="in">
            <title>${(M = t == null ? void 0 : t.stale) != null && M.includes(S) ? `${S}: ${l("no longer in the block type – remove the wire")}` : `${Yo(t, S, w)}${w === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${g(P)} r="8"></circle>
            ${p.has(S) ? U`<circle class="neg" cx=${-wn - 1} cy=${g(P)} r=${wn + 0.5}></circle>` : U`<circle class="dot" cx="0" cy=${g(P)} r=${wn}></circle>`}
            <text x="8" y=${g(P) + 3.5}>${Dt(t, S)}</text>
          </g>`;
    }
  )}
      ${h.map(
    ([S, w], P) => {
      var B, M;
      return U`
          <g class="port out ${w} ${(B = t == null ? void 0 : t.stale) != null && B.includes(S) ? "stale" : ""}" data-port=${S} data-dir="out">
            <title>${(M = t == null ? void 0 : t.stale) != null && M.includes(S) ? `${S}: ${l("no longer in the block type – remove the wire")}` : Yo(t, S, w)}</title>
            <circle class="hit" cx=${o} cy=${g(P)} r="8"></circle>
            <circle class="dot" cx=${o} cy=${g(P)} r=${wn}></circle>
            <text x=${o - 8} y=${g(P) + 3.5} text-anchor="end">${Dt(t, S)}</text>
          </g>`;
    }
  )}
    </g>`;
}
const Ed = 8;
function hl(i, t, e) {
  var n;
  return (n = Object.entries(Jt(i, t)).find(([, s]) => Yi(e, s))) == null ? void 0 : n[0];
}
function Ad(i, t, e) {
  const n = e.trim().toLowerCase(), s = (o) => !n || o.type.toLowerCase().startsWith(n) || o.symbol.toLowerCase() === n ? 0 : o.title.toLowerCase().startsWith(n) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(n) ? 2 : 3;
  return i.filter((o) => o.type !== Le && o.type !== mt && hl(o, o.params, t) !== void 0).map((o, a) => ({ e: o, r: s(o), i: a })).filter((o) => o.r < 3).sort((o, a) => o.r - a.r || o.i - a.i).slice(0, Ed).map((o) => o.e);
}
function Od(i, t, e, n, s, o) {
  const a = Ot({ ...i, x: 0, y: 0 }, t).find((p) => p.dir === "in" && p.name === e), r = Math.ceil((n.x + 3 * A) / A) * A;
  let c = n.y - a.y;
  const h = (p) => !o.some((d) => r < d.x + d.w + at && d.x < r + s.w + at && p < d.y + d.h + 2 * at && d.y < p + s.h + 2 * at);
  for (let p = 0; p < 50 && !h(c); p++) c += A;
  return { x: r, y: c };
}
const _d = 250, Cd = 30;
class Td {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (a) => t.deltaMode === 1 ? a * Cd : t.deltaMode === 2 ? a * 400 : a, n = e(t.deltaX), s = e(t.deltaY), o = t.timeStamp - this.last > _d;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: s } : t.shiftKey ? { kind: "pan", dx: -(n || s), dy: 0 } : (o && (this.mouse = Pd(t)), this.mouse ? { kind: "zoom", dy: s } : { kind: "pan", dx: -n, dy: -s });
  }
}
function Pd(i) {
  if (i.deltaMode !== 0) return !0;
  if (i.deltaX !== 0) return !1;
  const t = i.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(i.deltaY) && Math.abs(i.deltaY) >= 50;
}
function Nd(i) {
  const t = i.cpu_pct;
  return `${t >= 1 ? t.toFixed(1) : t >= 0.01 ? t.toFixed(3) : t > 0 ? "<0.01" : "0"} % CPU`;
}
function zd(i) {
  return [
    "Rechenzeit dieses Plans (letzte Minute, Anteil eines CPU-Kerns)",
    `${i.runs_per_min} Auswertungen/min, ${i.ms_per_min} ms/min`,
    `Ø ${i.avg_ms} ms, max ${i.max_ms} ms je Auswertung`
  ].join(`
`);
}
const On = (i, t) => `${i}.${t}`;
function Es(i) {
  const t = Math.max(0, Math.ceil(i));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), n = Math.floor(t % 3600 / 60), s = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(n).padStart(2, "0")}:${s}` : `${n}:${s}`;
}
class Gs {
  constructor() {
    this.values = /* @__PURE__ */ new Map(), this.blocks = /* @__PURE__ */ new Map(), this.forces = /* @__PURE__ */ new Map(), this.hands = /* @__PURE__ */ new Map(), this.timers = /* @__PURE__ */ new Map(), this.errors = /* @__PURE__ */ new Map(), this.skew = 0, this.frozenNow = null, this.status = "", this.error = null, this.deleted = !1, this.load = null, this.version = 0;
  }
  apply(t) {
    var e, n, s, o, a, r;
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
    for (const c of ((a = t.removed) == null ? void 0 : a.timers) ?? []) this.timers.delete(c);
    for (const [c, h] of Object.entries(t.errors ?? {})) this.errors.set(c, h);
    for (const c of ((r = t.removed) == null ? void 0 : r.errors) ?? []) this.errors.delete(c);
    typeof t.now == "number" && (this.skew = t.now * 1e3 - Date.now()), this.version++;
  }
  value(t, e) {
    return this.values.get(On(t, e));
  }
  forced(t, e) {
    return this.forces.has(On(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(On(t, e)) && !this.forced(t, e);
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
function kn(i, t) {
  if (i == null) return "?";
  if (typeof i == "boolean") return i ? "1" : "0";
  if (typeof i == "number") {
    if (!Number.isFinite(i) || t === "INT" || Number.isInteger(i)) return String(i);
    const e = Math.abs(i), n = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(i.toFixed(n)));
  }
  return dl(typeof i == "string" ? `"${i}"` : JSON.stringify(i), Bd);
}
const Bd = 24;
function dl(i, t) {
  return i.length > t ? `${i.slice(0, t - 1)}…` : i;
}
function vs(i) {
  return i === !0 ? "on" : i === !1 ? "off" : "";
}
function ba(i, t) {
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
function Rd(i, t) {
  const e = typeof i == "boolean" ? Number(i) : typeof i == "number" ? i : Number(i);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function Ld(i, t, e = []) {
  const n = `${t}/`, s = new Gs(), o = (r, c) => {
    for (const [h, p] of r) h.startsWith(n) && c.set(h.slice(n.length), p);
  };
  o(i.values, s.values), o(i.blocks, s.blocks), o(i.forces, s.forces), o(i.hands, s.hands), o(i.timers, s.timers), o(i.errors, s.errors);
  const a = ["error", "invalid", "ok"];
  for (const r of e) {
    for (const p of r.outputs)
      for (const d of [s.values, s.forces, s.hands]) {
        const u = d.get(On(`${r.id}/${p}`, "OUT"));
        u !== void 0 && !d.has(On(r.id, p)) && d.set(On(r.id, p), u);
      }
    let c;
    for (const [p, d] of s.blocks)
      !p.startsWith(`${r.id}/`) || !a.includes(d) || (!c || a.indexOf(d) < a.indexOf(c)) && (c = d);
    c && !s.blocks.has(r.id) && s.blocks.set(r.id, c);
    const h = [...s.errors].find(([p]) => p.startsWith(`${r.id}/`));
    h && !s.errors.has(r.id) && s.errors.set(r.id, h[1]);
  }
  return s.skew = i.skew, s.frozenNow = i.frozenNow, s.status = i.status, s.error = i.error, s.load = i.load, s.version = i.version, s;
}
const Dd = {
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
function st(i, t = 18) {
  return U`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${Dd[i] ?? ""}></path></svg>`;
}
const xa = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], pl = [5, 20, 60, 180], Id = 20;
function jd(i) {
  const t = Number(i);
  return pl.includes(t) ? t : Id;
}
function Hd(i, t) {
  let e = 0, n = i.length - 1, s = -1;
  for (; e <= n; ) {
    const o = e + n >> 1;
    i[o][0] <= t ? (s = o, e = o + 1) : n = o - 1;
  }
  return s;
}
function Ud(i, t) {
  if (!i) return;
  const e = Hd(i, t);
  return e < 0 ? void 0 : i[e][1];
}
function wa(i, t) {
  const e = new Gs();
  for (const [n, s] of Object.entries(i.series)) {
    const o = Ud(s, t);
    o !== void 0 && e.values.set(n, o);
  }
  for (const [n, s] of Object.entries(i.status)) e.blocks.set(n, s);
  return e.status = i.error && i.error_t !== null && t >= i.error_t ? "error" : "running", e.error = e.status === "error" ? i.error : null, e.version = Math.round(t), e;
}
function ul(i) {
  return !!(i != null && i.length) && i.every(([, t]) => t === null || typeof t == "number" || typeof t == "boolean");
}
function Wd(i) {
  return !!(i != null && i.some(([, t]) => typeof t == "boolean")) && i.every(([, t]) => t === null || typeof t == "boolean");
}
const io = /^(IN_|REF_IN|FORECAST|NET_(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$)/, Vd = /^(OUT_|NET_(?!(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$))/, Fd = 6;
function qd(i, t) {
  const e = [];
  for (const n of i.blocks)
    if (io.test(n.type))
      for (const s of Object.keys(t.series)) s.startsWith(`${n.id}.`) && e.push(s);
  for (const n of i.blocks) Vd.test(n.type) && e.push(`${n.id}.IN`);
  return e.filter((n) => ul(t.series[n])).slice(0, Fd);
}
function Kd(i, t, e, n) {
  if (n === "in") {
    const s = i.wires.find((o) => o.to[0] === t && o.to[1] === e);
    if (s) return `${s.from[0]}.${s.from[1]}`;
  }
  return `${t}.${e}`;
}
function Gd(i, t) {
  return i.includes(t) ? i.filter((e) => e !== t) : [...i, t];
}
function Xd(i, t) {
  const e = /* @__PURE__ */ new Set([i.t0, i.t1]);
  for (const o of t) for (const [a] of i.series[o] ?? []) a >= i.t0 && a <= i.t1 && e.add(a);
  const n = [...e].sort((o, a) => o - a), s = t.map((o) => {
    const a = i.series[o] ?? [], r = [];
    let c = -1;
    for (const h of n) {
      for (; c + 1 < a.length && a[c + 1][0] <= h; ) c++;
      const p = c < 0 ? null : a[c][1];
      r.push(typeof p == "boolean" ? Number(p) : typeof p == "number" && Number.isFinite(p) ? p : null);
    }
    return r;
  });
  return { x: n, ys: s, bool: t.map((o) => Wd(i.series[o])) };
}
function Jd(i, t, e) {
  const n = (a) => new Date(a * 1e3), s = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return t > 2 * 86400 ? i.map((a) => o.format(n(a))) : i.map((a, r) => {
    const c = n(a), h = c.getHours() === 0 && c.getMinutes() === 0;
    return r === 0 || h ? `${s.format(c)}
${o.format(c)}` : s.format(c);
  });
}
function Zd(i, t) {
  var e, n;
  return ((e = i.write_counts) == null ? void 0 : e[t]) ?? ((n = i.writes[t]) == null ? void 0 : n.length) ?? 0;
}
const Yd = ["constant", "step", "ramp", "sine", "pulse"], Qd = ["constant", "step", "pulse"], fl = 86400, _n = 31 * fl, ui = 1e-6, rn = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: fl, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, oo = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function tp(i) {
  return oo.has(i) ? "" : i === "phase" ? "°" : "s";
}
function ml(i) {
  return {
    constant: l("Constant"),
    step: l("Step"),
    ramp: l("Ramp"),
    sine: l("Sine"),
    pulse: l("Pulse")
  }[i] ?? i;
}
function ep(i) {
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
function Xs(i) {
  return i === "BOOL" ? Qd : i === "REAL" || i === "INT" ? Yd : [];
}
function np(i, t, e) {
  const n = { kind: i };
  for (const [s, o] of Object.entries(rn[i])) {
    const a = e == null ? void 0 : e[s];
    a !== void 0 && typeof a != "string" ? n[s] = a : n[s] = t === "BOOL" && oo.has(s) ? o !== 0 : o;
  }
  return n;
}
function sp(i, t) {
  var n;
  const e = [];
  for (const s of i.blocks) {
    if (!io.test(s.type)) continue;
    const o = (n = t.get(s.type)) == null ? void 0 : n.outputs.OUT;
    if (!o || !Xs(o).length) continue;
    const a = s.params.entity_id ?? s.params.name ?? "";
    e.push({ id: s.id, type: o, source: typeof a == "string" ? a : "" });
  }
  return e;
}
function zi(i) {
  var t;
  return ((t = i.sim) == null ? void 0 : t.signals) ?? {};
}
const ao = (i, t) => {
  var n;
  const e = i[t] ?? ((n = rn[i.kind]) == null ? void 0 : n[t]) ?? 0;
  return typeof e == "boolean" ? e ? 1 : 0 : Number(e);
};
function ip(i, t, e = "REAL") {
  const n = (o) => ao(i, o);
  let s;
  switch (i.kind) {
    case "step":
      s = t >= n("at") - ui ? n("to") : n("from");
      break;
    case "ramp": {
      const o = n("start"), a = n("duration");
      a <= 0 ? s = t >= o - ui ? n("to") : n("from") : t <= o ? s = n("from") : t >= o + a ? s = n("to") : s = n("from") + (n("to") - n("from")) * (t - o) / a;
      break;
    }
    case "sine":
      s = n("offset") + n("amplitude") * Math.sin(2 * Math.PI * t / n("period") + n("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = n("period");
      s = ((t + ui) % o + o) % o < n("width") ? n("high") : n("low");
      break;
    }
    default:
      s = n("value");
  }
  return e === "BOOL" ? s >= 0.5 : e === "INT" ? Math.round(s) : Math.round(s * 1e6) / 1e6;
}
function op(i, t, e, n = 120) {
  const s = [];
  for (let o = 0; o <= n; o++) {
    const a = e * o / n, r = ip(i, a, t);
    s.push([a, typeof r == "boolean" ? Number(r) : r]);
  }
  return s;
}
function fi(i) {
  const t = (n) => ao(i, n);
  let e = 3600;
  return i.kind === "sine" || i.kind === "pulse" ? e = 2 * t("period") : i.kind === "step" ? e = 2 * Math.max(t("at"), 1) : i.kind === "ramp" && (e = t("start") + t("duration") * 1.5 + 1), Math.min(_n, Math.max(60, e || 3600));
}
function ap(i, t, e) {
  if (!i.length) return "";
  const n = i.map((d) => d[0]), s = i.map((d) => d[1]), o = Math.min(...n), a = Math.max(...n) - o || 1, r = Math.min(...s), c = Math.max(...s), h = 2, p = (d) => c === r ? e / 2 : h + (c - d) / (c - r) * (e - 2 * h);
  return i.map((d, u) => `${u ? "L" : "M"}${((d[0] - o) / a * t).toFixed(1)},${p(d[1]).toFixed(1)}`).join("");
}
function yl(i, t, e) {
  const n = { kind: i }, s = {};
  for (const o of Object.keys(rn[i])) {
    const a = e[o];
    if (typeof a == "boolean") {
      n[o] = t === "BOOL" ? a : Number(a);
      continue;
    }
    const r = dn(a ?? "");
    r === null ? s[o] = l("A number is needed") : n[o] = r;
  }
  return { spec: n, errors: { ...rp(n, t), ...s } };
}
function rp(i, t) {
  const e = {};
  Xs(t).includes(i.kind) || (e.kind = l("Not available for this input"));
  const n = (s) => ao(i, s);
  (i.kind === "sine" || i.kind === "pulse") && (n("period") >= 2 && n("period") <= _n || (e.period = l("Between 2 s and 31 days"))), i.kind === "pulse" && !(n("width") >= 0 && n("width") <= n("period")) && (e.width = l("Between 0 and the period")), i.kind === "ramp" && !(n("duration") >= 0 && n("duration") <= _n) && (e.duration = l("Between 0 and 31 days"));
  for (const s of ["at", "start"])
    s in rn[i.kind] && !(Math.abs(n(s)) <= _n) && (e[s] = l("At most 31 days"));
  return e;
}
function gl(i) {
  const t = {};
  for (const e of Object.keys(rn[i.kind])) {
    const n = i[e] ?? rn[i.kind][e];
    t[e] = typeof n == "boolean" ? n : String(n);
  }
  return t;
}
function lp(i) {
  const t = (e) => {
    var n;
    return String(i[e] ?? ((n = rn[i.kind]) == null ? void 0 : n[e]) ?? "");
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
function cp(i, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(t)]))
    JSON.stringify(i[n] ?? null) !== JSON.stringify(t[n] ?? null) && (e[n] = t[n] ?? null);
  return e;
}
class hp {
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
function ka(i) {
  return i.startsWith("signal:") ? l("test signal ({kind})", { kind: ml(i.slice(7)) }) : i.startsWith("ref:") ? l("replayed from plan {id}", { id: i.slice(4) }) : i === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : i === "forecast_frozen" ? l("forecast fetched at the start, not refreshed during the simulation") : i;
}
function mi(i) {
  const t = new Date(i * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())}T${e(t.getHours())}:${e(t.getMinutes())}`;
}
function dp(i) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(i)) return null;
  const t = new Date(i).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1e3) : null;
}
function pp(i, t) {
  return i === null ? l("Choose a date and time") : i >= t ? l("The start must be in the past") : i < t - _n ? l("The start can be at most 31 days back") : "";
}
function up(i, t) {
  const e = {};
  for (const n of i) {
    const s = t[n.id];
    e[n.id] = s && Xs(n.type).includes(s.kind) ? { kind: s.kind, raw: gl(s) } : { kind: "", raw: {} };
  }
  return e;
}
function fp(i, t, e) {
  if (!t) return { kind: "", raw: {} };
  const n = { kind: t };
  for (const [s, o] of Object.entries(i.raw)) {
    if (!oo.has(s)) continue;
    const a = typeof o == "boolean" ? o : dn(o);
    a !== null && (n[s] = a);
  }
  return { kind: t, raw: gl(np(t, e, n)) };
}
function $a(i, t) {
  const e = {}, n = {};
  for (const s of i) {
    const o = t[s.id];
    if (!(o != null && o.kind)) continue;
    const a = yl(o.kind, s.type, o.raw);
    e[s.id] = a.spec, Object.keys(a.errors).length && (n[s.id] = a.errors);
  }
  return { signals: e, errors: n };
}
const mp = [1, 10, 60, 600], yp = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function gp(i) {
  return i.target === null || i.target <= i.now ? "" : `+${nn(i.target - i.now)}`;
}
function vp(i) {
  return !i.done && (i.target ?? i.now) < i.t1;
}
function ro(i) {
  return l("Block {block} failed at {time}: {text}", { block: i.block, time: Ri(i.t), text: i.text });
}
function bp(i) {
  var n;
  const t = (n = i.block_errors) == null ? void 0 : n[0];
  if (!t) return null;
  const e = i.block_error_count ?? i.block_errors.length;
  return `${l("Block errors in the backtest: {n}", { n: e })}. ${ro(t)}`;
}
function xp(i) {
  const t = i.block_errors ?? 0;
  return !t || !i.last_block_error ? null : { label: l("Block errors: {n}", { n: t }), title: ro(i.last_block_error) };
}
const wp = 6e4;
function kp(i, t) {
  return !!i && i.session !== "" && i.ended === null && t;
}
function $p(i) {
  const t = Object.entries(i.writes).map(([e, n]) => `${e}: ${n}`);
  return t.length || t.push(l("Values the outputs would have written (nothing is written)")), i.write_back && t.push(l("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: i.fed_back ?? 0 })), i.write_back && i.write_back_from != null && i.now < i.write_back_from && t.push(l("Until the end of the recorded history the inputs play the history")), t.join(`
`);
}
function Bi(i) {
  return !!i && io.test(i);
}
function Sp(i, t, e, n) {
  return Bi(i) && e === "OUT" && n !== null ? { action: "set_input", block_id: t, value: n } : n === null ? { action: "release", block_id: t, port: e } : { action: "force", block_id: t, port: e, value: n };
}
class Mp {
  constructor() {
    this.live = new Gs(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null, this.historyEnd = null;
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
    return this.info ? `+${nn(this.info.now - this.info.t0)}` : "";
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
function nn(i) {
  const t = Math.max(0, Math.floor(i)), e = Math.floor(t / 86400), n = t % 86400;
  if (!e) return Es(n);
  const s = Math.floor(n / 3600), o = String(Math.floor(n % 3600 / 60)).padStart(2, "0"), a = String(n % 60).padStart(2, "0");
  return `${e} d ${s}:${o}:${a}`;
}
function Ri(i) {
  const t = new Date(i * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())} ${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}`;
}
function Ep(i) {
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
function Ap(i, t) {
  return i.from === "now" && i.states === "live" && t ? "live" : "fresh";
}
function Op(i, t) {
  if (i.from === "now") return { start: "now" };
  const e = dp(i.at), n = pp(e, t);
  return n ? { error: n } : { start: { at: e } };
}
const _p = 1180, Cp = 900, Tp = 600, Pp = 500;
function Sa(i, t) {
  return { size: i <= Tp ? "phone" : i <= _p ? "compact" : "full", short: t > 0 && t <= Pp, drawers: i <= Cp };
}
function Np(i) {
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
    { action: "undo", label: "Undo", disabled: i.online && !i.movable || !i.canUndo },
    { action: "redo", label: "Redo", disabled: i.online && !i.movable || !i.canRedo },
    { action: "properties", label: "Properties…", disabled: i.online || !i.single },
    { action: "arrange", label: "Arrange", disabled: t },
    { action: "snippet", label: "Save selection as snippet", disabled: i.online || !i.selection },
    { action: "deleteSelection", label: "Delete selection", disabled: i.online || !i.selection, danger: !0 },
    null,
    { action: "theme", label: i.theme }
  ];
}
const zp = 0.55;
function Bp(i, t) {
  return Math.min(i, t) < 600 ? zp : 0;
}
function Rp(i, t) {
  if (!t) return 0;
  const e = Math.round(i - t.height - t.offsetTop);
  return e >= 80 ? e : 0;
}
function Lp(i, t, e) {
  return i === "1" ? !0 : i === "0" ? !1 : t && !e;
}
function Dp(i) {
  return i.live && !i.drill && !i.backtest && !i.revision && !i.locked;
}
const Ip = 10, vl = 500, jp = 400, Hp = 30, Up = 26, Wp = 14;
function js(i, t, e = Ip) {
  return Math.hypot(t.x - i.x, t.y - i.y) > e;
}
function Vp(i, t, e, n) {
  const s = { x: (i.x + t.x) / 2, y: (i.y + t.y) / 2 }, o = { x: (e.x + n.x) / 2, y: (e.y + n.y) / 2 }, a = Math.hypot(t.x - i.x, t.y - i.y), r = Math.hypot(n.x - e.x, n.y - e.y);
  return { center: o, factor: a > 1 && r > 1 ? r / a : 1, dx: o.x - s.x, dy: o.y - s.y };
}
class Fp {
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
    const [s, o] = this.pair, a = this.pts.get(s), r = this.pts.get(o);
    return this.pts.set(t, e), Vp(a, r, this.pts.get(s), this.pts.get(o));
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
class qp {
  constructor() {
    this.last = null;
  }
  hit(t, e, n) {
    const s = this.last;
    return s && s.key === t && n - s.t < jp && !js(s.p, e, Hp) ? (this.last = null, !0) : (this.last = { key: t, p: e, t: n }, !1);
  }
  reset() {
    this.last = null;
  }
}
function Kp(i, t, e) {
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
var Gp = Object.defineProperty, Pt = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Gp(t, e, s), s;
};
const Xp = () => {
  var i;
  return !!((i = window.matchMedia) != null && i.call(window, "(pointer: coarse)").matches);
}, Li = "application/x-yaac-block", Di = "application/x-yaac-snippet", mo = class mo extends Gt {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.locked = !1, this.movable = !1, this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.pinchFrom = null, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.touch = new Fp(), this.press = null, this.dblTap = new qp(), this.fitCut = !1, this.fitWhole = !1, this.menu = null, this.tip = null, this.tipTimer = 0, this.marqueeNext = !1, this.constEdit = null, this.timerTick = 0, this.onPointerDown = (t) => {
      var r, c, h, p;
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
      this.editor.tapWiring = e, this.editor.snapPx = e ? Up : Wp;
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
          const d = `b:${n.id}`, u = performance.now();
          if (((r = this.lastPortClick) == null ? void 0 : r.key) === d && u - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, this.endPress(), this.live && Wt(((c = this.editor.model.block(n.id)) == null ? void 0 : c.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: n.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(n.id);
            return;
          }
          this.lastPortClick = { key: d, t: u };
          const m = t.shiftKey || t.ctrlKey || t.metaKey;
          if (this.sim && !this.readonly && Bi((h = this.editor.model.block(n.id)) == null ? void 0 : h.type)) {
            this.editor.viewSelect(n.id, m), this.pointerId = null, this.endPress(), this.openForce(n.id, "OUT");
            return;
          }
          if (this.movable && !this.spaceDown) {
            this.editor.viewPress(n.id, this.local(t), m);
            return;
          }
          this.editor.viewSelect(n.id, m);
        } else n.kind === "canvas" && t.button === 0 && this.editor.viewSelect(null);
        this.classList.add("panning"), this.editor.pointerDown({ kind: "canvas" }, this.local(t), { shift: !1, ctrl: !1, alt: !1, pan: !0 });
        return;
      }
      this.constEdit && this.commitConst();
      const o = n.kind === "port" && n.dir === "in" ? `p:${n.id}.${n.port}` : n.kind === "junction" || n.kind === "busgrip" ? `j:${n.net}` : n.kind === "lanegrip" ? `l:${n.key}` : n.kind === "sidegrip" ? `s:${n.side}:${n.key}` : n.kind === "block" ? `b:${n.id}` : n.kind === "wire" ? `w:${n.key}` : null;
      if (o && t.button === 0) {
        const d = o, u = performance.now();
        if (((p = this.lastPortClick) == null ? void 0 : p.key) === d && u - this.lastPortClick.t < 400) {
          this.lastPortClick = null, this.pointerId = null, this.endPress(), n.kind === "port" ? this.editor.toggleNegation(n.id, n.port) : n.kind === "junction" || n.kind === "busgrip" ? this.editor.resetBus(n.net) : n.kind === "lanegrip" ? this.editor.resetLane(n.key) : n.kind === "sidegrip" ? this.editor.resetSide(n.key, n.side) : n.kind === "block" ? this.requestEdit(n.id) : n.kind === "wire" && this.editor.deleteWire(n.key);
          return;
        }
        this.lastPortClick = { key: d, t: u };
      }
      if (n.kind === "inputs" && t.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.endPress(), this.editor.pointerDown(n, this.local(t));
        return;
      }
      if (n.kind === "const" && t.button === 0 && !this.spaceDown) {
        this.pointerId = null, this.endPress(), this.editor.pointerDown(n, this.local(t)), this.startConstEdit(n.id, n.port);
        return;
      }
      const a = t.button === 1 || this.spaceDown || e && n.kind === "canvas" && !this.marqueeNext;
      n.kind === "canvas" && (this.marqueeNext = !1), this.classList.toggle("panning", a), this.editor.pointerDown(n, this.local(t), { shift: t.shiftKey, ctrl: t.ctrlKey || t.metaKey, alt: t.altKey, pan: a });
    }, this.onPointerMove = (t) => {
      var s, o, a;
      const e = this.local(t);
      if (t.pointerType === "touch") {
        const r = this.touch.move(t.pointerId, e);
        if (r) {
          const c = (s = this.editor) == null ? void 0 : s.viewport;
          c && !this.pinchFrom && (this.pinchFrom = { x: c.x, y: c.y, scale: c.scale, transform: c.transform }), (o = this.editor) == null || o.pinch(r.center, r.factor, r.dx, r.dy);
          return;
        }
        if (this.touch.blocked) return;
      }
      if (t.pointerId !== this.pointerId) return;
      const n = this.press;
      if (n && !n.moved) {
        if (n.touch && !js(n.start, e)) return;
        n.moved = js(n.start, e, 3), n.moved && clearTimeout(n.timer);
      }
      (a = this.editor) == null || a.pointerMove(e, { alt: t.altKey });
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
    }, this.wheelRouter = new Td(), this.onDragOver = (t) => {
      var e, n;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(Li) || (n = t.dataTransfer) != null && n.types.includes(Di)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var s, o;
      const e = (s = t.dataTransfer) == null ? void 0 : s.getData(Di);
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
      const n = (o = t.dataTransfer) == null ? void 0 : o.getData(Li);
      !n || !this.editor || this.live || (t.preventDefault(), this.editor.addBlock(n, this.local(t)), this.focus());
    }, this.onKeyDown = (t) => {
      const e = this.editor;
      if (!e || t.composedPath()[0] instanceof HTMLInputElement) return;
      this.autoFit = !1;
      const n = t.ctrlKey || t.metaKey, s = t.key.toLowerCase();
      let o = !0;
      if (!(this.live && this.movable && this.onlineKey(t, n, s)) && !(this.live && t.key !== " " && s !== "f" && t.key !== "Escape")) {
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
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * at * (t.shiftKey ? 5 : 1));
        else if ((t.key === "ArrowUp" || t.key === "ArrowDown") && !n && !e.selection.size && e.laneHandle())
          e.shiftLane((t.key === "ArrowUp" ? -1 : 1) * at * (t.shiftKey ? 5 : 1));
        else if (t.key.startsWith("Arrow") && !n) {
          const a = t.shiftKey ? 5 : 1, r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
          e.nudge(r[0] * a, r[1] * a);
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
    this.setTicking(!!this.live && this.live.timers.size > 0), t.has("movable") && this.classList.toggle("movable", this.movable), t.has("live") && (this.classList.toggle("online", !!this.live), this.constEdit = null, this.live || (this.forceEdit = null), (e = this.editor) == null || e.cancelGesture()), t.has("editor") && ((n = this.unsub) == null || n.call(this), this.unsub = (s = this.editor) == null ? void 0 : s.onChange(() => this.schedule()));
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
    for (const a of t.composedPath()) {
      if (a instanceof SVGGElement && a.dataset.inputs && (s = Number(a.dataset.inputs)), a instanceof SVGGElement && a.dataset.const && (n = a.dataset.const), a instanceof SVGGElement && a.dataset.refjump && (o = !0), a instanceof SVGGElement && a.dataset.port && (e = { port: a.dataset.port, dir: a.dataset.dir }), a instanceof SVGGElement && a.dataset.wire) return { kind: "wire", key: a.dataset.wire };
      if (a instanceof SVGGElement && a.dataset.junction) return { kind: "junction", net: a.dataset.junction };
      if (a instanceof SVGGElement && a.dataset.busgrip) return { kind: "busgrip", net: a.dataset.busgrip };
      if (a instanceof SVGGElement && a.dataset.lanegrip) return { kind: "lanegrip", key: a.dataset.lanegrip };
      if (a instanceof SVGGElement && a.dataset.sidegrip)
        return { kind: "sidegrip", key: a.dataset.sidegrip, side: a.dataset.side === "a" ? "a" : "b" };
      if (a instanceof SVGGElement && a.dataset.frameresize) return { kind: "frameresize", id: a.dataset.frameresize };
      if (a instanceof SVGGElement && a.dataset.collapse) return { kind: "collapse", id: a.dataset.collapse };
      if (a instanceof SVGGElement && a.dataset.id)
        return n ? { kind: "const", id: a.dataset.id, port: n } : o ? { kind: "refjump", id: a.dataset.id } : s !== null ? { kind: "inputs", id: a.dataset.id, n: s } : e ? { kind: "port", id: a.dataset.id, ...e } : { kind: "block", id: a.dataset.id };
      if (a === this) break;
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
    s && !this.live && !this.locked && t.button === 0 && (o.timer = window.setTimeout(() => this.longPress(o), vl)), this.press = o;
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
    const s = n.kind === "block" ? { kind: "block", selected: e.selection.has(n.id) } : n.kind === "wire" ? { kind: "wire" } : n.kind === "port" ? { kind: "port", dir: n.dir, bool: n.dir === "out" || fe(e.model, ...this.real(n), "in") === "BOOL" } : n.kind === "canvas" ? { kind: "canvas" } : null;
    if (!s) return;
    (c = navigator.vibrate) == null || c.call(navigator, 15);
    const o = Kp(s, e.selection.size, !!this.memo), a = Math.max(8, Math.min(t.start.x, this.clientWidth - 216)), r = Math.max(8, Math.min(t.start.y, this.clientHeight - o.length * 42 - 16));
    this.menu = { x: a, y: r, target: n, items: o, ready: 1 / 0 };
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
    return v`<div class="cm-back" @pointerdown=${(n) => {
      n.stopPropagation(), this.menu = null;
    }}></div>
      <div class="cmenu" role="menu" style="left:${t.x}px;top:${t.y}px" @pointerdown=${e}>
        ${t.items.map((n) => v`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
          @click=${() => performance.now() > t.ready && this.menuAction(n.action, t.target)}>${l(n.label)}</button>`)}
      </div>`;
  }
  /** Touch has no hover: a tap shows the tooltip of what was tapped (wires always, everything when only viewing). */
  showTip(t) {
    var o;
    if (t.target.kind === "canvas" || !this.live && !this.locked && t.target.kind !== "wire" && t.target.kind !== "junction") return;
    let e = "";
    for (const a of t.path) {
      if (a === this) break;
      const r = a instanceof SVGElement ? a.querySelector(":scope > title") : null;
      if ((o = r == null ? void 0 : r.textContent) != null && o.trim()) {
        e = r.textContent.trim();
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
  /** Online with movable blocks: arrow keys move the selection, Ctrl+Z/Y undo and redo moves. */
  onlineKey(t, e, n) {
    const s = this.editor;
    if (t.key.startsWith("Arrow") && !e && s.selection.size) {
      const o = t.shiftKey ? 5 : 1, a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
      if (!a) return !1;
      s.nudge(a[0] * o, a[1] * o);
    } else if (e && n === "z" && !t.shiftKey) s.undoMove();
    else if (e && (n === "y" || n === "z" && t.shiftKey)) s.redoMove();
    else return !1;
    return t.preventDefault(), !0;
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
      const o = Math.max(14, Math.min(36, e.len - 8)), a = t.sideHandles().map((r) => {
        const c = Math.max(10, Math.min(36, r.len - 8));
        return U`<g class="bus-grip" data-sidegrip=${r.key} data-side=${r.side} transform="translate(${r.x} ${r.y})">
        <title>${l("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-c / 2 - 4} width="18" height=${c + 8}></rect>
        <rect class="pill" x="-4.5" y=${-c / 2} width="9" height=${c} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return U`${a}<g class="bus-grip lane" data-lanegrip=${e.key} transform="translate(${e.x} ${e.y})">
      <title>${l("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-o / 2 - 4} y="-9" width=${o + 8} height="18"></rect>
      <rect class="pill" x=${-o / 2} y="-4.5" width=${o} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const n = t.busHandle();
    if (!n) return "";
    const s = Math.max(14, Math.min(36, n.len - 8));
    return U`<g class="bus-grip" data-busgrip=${n.net} transform="translate(${n.x} ${n.y})">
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
    const n = this.editor, s = ed(n.model, t, e);
    if (s) {
      if (s.type === "BOOL") {
        n.setConstant(t, e, !s.value) && this.requestTune(t);
        return;
      }
      if (s.type === "TEXT" || s.type === "DATA") return this.requestEdit(t);
      this.constEdit = { id: t, port: e, text: Rt(s.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), n = dn(e);
    return e && n === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? n : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var p;
    const t = this.constEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), s = n && Ot(n, Z(e.model.catalog, n)).find((d) => d.dir === "in" && d.name === t.port);
    if (!t || !s) return "";
    const o = e.viewport.scale, a = e.viewport.toScreen({ x: s.x + ((p = n.neg) != null && p.includes(t.port) ? -11 : -7), y: s.y }), r = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), h = `left:${a.x - c}px;top:${a.y - r / 2}px;width:${c}px;height:${r}px;font-size:${Math.max(Xp() ? 16 : 11, 10 * o)}px`;
    return v`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${h}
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
    const e = (n = this.editor) == null ? void 0 : n.fit(t.width, t.height, this.fitWhole ? 0 : Bp(t.width, t.height));
    this.fitCut = !!e || this.fitWhole;
  }
  openForce(t, e) {
    var r, c, h;
    const n = this.editor.model.block(t), s = n && ((r = Z(this.editor.model.catalog, n)) == null ? void 0 : r.outputs[e]);
    if (!s) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${t}.${e}`)) ?? ((h = this.live) == null ? void 0 : h.value(t, e)), a = s === "BOOL" || o === null || o === void 0 ? "" : s === "TEXT" ? String(o) : s === "DATA" ? JSON.stringify(o) : kn(o, s);
    this.forceEdit = { id: t, port: e, type: s, text: a, error: !1 }, s !== "BOOL" && this.updateComplete.then(() => {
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
    return U`${t.shownBlocks.map((e) => {
      const n = Object.entries(e.hand ?? {}).filter(([, a]) => a.on).map(([a]) => a);
      if (!n.length) return "";
      const { w: s } = jt(Z(t.model.catalog, e), e.params), o = l("MANUAL");
      return U`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + s - 46} ${e.y - 16})">
        <title>${l("Manual mode: {ports}", { ports: n.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = ba(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const t = this.editor, e = t.quickAdd, n = e && t.model.block(e.id), s = n && Z(t.model.catalog, n), o = s && Ot(n, s).find((f) => f.dir === "out" && f.name === e.port), a = s == null ? void 0 : s.outputs[e.port];
    if (!e || !o || !a)
      return this.qaKey = "", "";
    const r = `${e.id}.${e.port}`;
    this.qaKey !== r && (this.qaKey = r, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var f;
      return (f = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : f.focus();
    }));
    const c = Ad([...t.model.catalog.values()], a, this.qaText), h = Math.min(this.qaIndex, c.length - 1), p = (f) => {
      var g;
      f && (t.addAfter(f.type), t.quickAdd ? (g = this.renderRoot.querySelector(".quick-add input")) == null || g.focus() : this.focus());
    }, d = () => {
      t.closeQuickAdd(), this.focus();
    }, u = t.viewport.toScreen(o), m = Math.max(4, Math.min(u.x + 12, this.clientWidth - 256)), y = Math.max(4, Math.min(u.y + 10, this.clientHeight - 270));
    return v`<div class="quick-add" style="left:${m}px;top:${y}px" @pointerdown=${(f) => f.stopPropagation()}>
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        placeholder=${l("Next block…")} .value=${this.qaText}
        @input=${(f) => {
      this.qaText = f.target.value, this.qaIndex = 0;
    }}
        @blur=${() => t.quickAdd && d()}
        @keydown=${(f) => {
      if (f.stopPropagation(), f.key === "Escape") d();
      else if (f.key === "Enter") p(c[h]);
      else if (f.key === "ArrowDown") this.qaIndex = Math.min(h + 1, c.length - 1);
      else if (f.key === "ArrowUp") this.qaIndex = Math.max(h - 1, 0);
      else return;
      f.preventDefault();
    }} />
      ${c.length ? c.map((f, g) => v`<div class="qa-item ${g === h ? "sel" : ""}" @pointerdown=${(b) => b.preventDefault()}
              @click=${() => p(f)} @pointerenter=${() => this.qaIndex = g}>
              <b style="background:${f.color}">${qr(f)}</b><span>${f.title}</span><small>${f.type}</small></div>`) : v`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: a, text: this.qaText.trim() }) : l("No block takes {type}", { type: a })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var u, m, y;
    const t = this.forceEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), s = n && Ot(n, Z(e.model.catalog, n)).find((f) => f.dir === "out" && f.name === t.port);
    if (!t || !s) return "";
    const o = e.viewport.toScreen(s), a = (u = this.live) == null ? void 0 : u.forced(t.id, t.port), r = (m = n.hand) == null ? void 0 : m[t.port], c = this.sim && t.port === "OUT" && Bi(n.type), h = l(c ? "Set" : "Force"), p = `${t.id}.${t.port} = ${kn((y = this.live) == null ? void 0 : y.value(t.id, t.port), t.type)}`, d = () => {
      const f = ba(t.text, t.type);
      f === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: f });
    };
    return v`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(f) => f.stopPropagation()}
      @keydown=${(f) => {
      f.stopPropagation(), f.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${p}</span>
      ${t.type === "BOOL" ? v`<button class="f" title=${l(c ? "Set the input to 1 (true)" : "Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${l(c ? "Set the input to 0 (false)" : "Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : v`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(f) => this.forceEdit = { ...t, text: f.target.value, error: !1 }}
              @keydown=${(f) => f.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${l(c ? "Set the input to this value" : "Force this value")} @click=${() => this.applyForceText()}>${h}</button>`}
      ${a ? v`<button title=${l("Remove force")} @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : v`<span class="sep"></span>`}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : t.type === "BOOL" ? v`<button class="h" title=${l("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${l("Manual 1")}</button>
            <button class="h" title=${l("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${l("Manual 0")}</button>` : v`<button class="h" title=${l("Manual mode with the entered value (saved)")} @click=${d}>${l("Manual")}</button>`}
      ${r != null && r.on && !this.sim ? v`<button title=${l("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${l("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, n = new Map(e.blocks.map((o) => [o.id, o])), s = new Map(e.wires.map((o) => [`${o.to[0]}.${o.to[1]}`, o.from]));
    return U`${e.shownBlocks.map((o) => {
      const a = Z(e.model.catalog, o);
      if (!a) return "";
      const { w: r, h: c } = jt(a, o.params), h = t.blockStatus(o.id), d = Object.keys(a.outputs).some((f) => t.forced(o.id, f)) ? "forced" : h === "invalid" || h === "error" ? h : "", u = t.errors.get(o.id), m = u ? dl(Ut(u), 60) : "", y = d === "forced" ? l("Output forced") : d === "invalid" ? l("Invalid: input or output without a valid value") : d === "error" ? u ? Ut(u) : l("Error in block") : "";
      return U`<g class="live">
        ${d ? U`<rect class="bstat ${d}" x=${o.x - 3} y=${o.y - 3} width=${r + 6} height=${c + 6} rx="10"><title>${y}</title></rect>` : ""}
        ${u ? U`<g class="block-err" transform="translate(${o.x} ${o.y - 34})"><title>${Ut(u)}</title>
            <rect width=${m.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${m}</text></g>` : ""}
        ${Ot(o, a).filter((f) => f.dir === "out").map((f) => {
        const g = a.outputs[f.name], b = t.value(o.id, f.name), x = t.forced(o.id, f.name), k = t.hand(o.id, f.name), S = `${x ? "F " : k ? "H " : ""}${kn(b, g)}`, w = S.length * 5.8 + 8, P = `${g} ${g === "BOOL" ? vs(b) : ""} ${b == null ? "invalid" : ""} ${x ? "forced" : k ? "hand" : ""}`;
        return U`<g class="live-val ${P}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${w} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${S}</text></g>`;
      })}
        ${o.type === "SEL" || o.type === "SEL_DATA" ? this.renderSelLive(o, a, t, s) : ""}
        ${Be(o.type) ? this.renderColorLive(o, a, t, Be(o.type)) : ""}
        ${Ot(o, a).filter((f) => f.dir === "in").map((f) => {
        var M;
        const g = s.get(`${o.id}.${f.name}`);
        if (!g) return "";
        const b = a.inputs[f.name] ?? "REAL";
        let x = t.value(g[0], g[1]);
        b === "BOOL" && ((M = o.neg) != null && M.includes(f.name)) && typeof x == "boolean" && (x = !x);
        const k = kn(x, b), S = k.length * 5.8 + 8, w = n.get(g[0]), P = w && Ot(w, Z(e.model.catalog, w)).find((H) => H.dir === "out" && H.name === g[1]);
        if (P && Math.abs(P.y - f.y) < 1 && f.x - P.x < S + 70) return "";
        const B = `in ${b} ${b === "BOOL" ? vs(x) : ""} ${x == null ? "invalid" : ""}`;
        return U`<g class="live-val ${B}" pointer-events="none">
            <rect x=${f.x - 6 - S} y=${f.y - 17} width=${S} height="13" rx="4"></rect>
            <text x=${f.x - 2 - S} y=${f.y - 7.5}>${k}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, n = Date.now();
    return U`${e.shownBlocks.map((s) => {
      const o = t.timer(s.id, n), a = Z(e.model.catalog, s);
      if (!o || !a) return "";
      const { w: r, h: c } = jt(a, s.params), h = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, p = Es(o.left), d = p.length * 5.8 + 20;
      return U`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: Es(o.left), pt: Es(o.pt) })}</title>
        <rect class="track" x=${s.x + 3} y=${s.y + c - 4} width=${r - 6} height="2.5" rx="1.25"></rect>
        <rect class="bar" x=${s.x + 3} y=${s.y + c - 4} width=${(r - 6) * h} height="2.5" rx="1.25"></rect>
        <g transform="translate(${s.x + r - d} ${s.y - 17})">
          <rect width=${d} height="13" rx="4"></rect>
          <circle cx="7" cy="6.5" r="3.6"></circle><path d="M7 4.6V6.5L8.3 7.6"></path>
          <text x="14" y="9.5">${p}</text>
        </g></g>`;
    })}`;
  }
  /**
   * COLOR/RGBWW online (also backtest and simulation): swatch of the output channels (RO/GO/BO, RGBWW also
   * CWO/WWO/BRIO) over the edit-mode one.
   */
  renderColorLive(t, e, n, s) {
    const o = yd((r) => n.value(t.id, r), s), a = Ks(o, s);
    return U`<g class="color-live" pointer-events="none">
      ${rl(ol(e), a, "", !a, t.x, t.y, no(o, s))}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, n, s) {
    const o = Ot(t, e).filter((y) => y.dir === "in" && /^IN\d+$/.test(y.name));
    if (!o.length) return "";
    const a = s.get(`${t.id}.K`), r = a ? n.value(a[0], a[1]) : t.params.K ?? e.input_defaults.K ?? 0, c = Rd(r, o.length), h = o[c], p = qi(e), d = t.x + p.x - Ne * p.scale / 2, u = t.y + p.y - En * p.scale / 2, m = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
    return U`<g class="sel-live" pointer-events="none">
      <text x=${h.x + 8} y=${h.y + 3.5}>${h.name}</text>
      <circle cx=${h.x} cy=${h.y} r="4"></circle>
      <g transform="translate(${d} ${u}) scale(${p.scale})">
        <path class="stub" d="M1 4H7" stroke-width=${1 / p.scale}></path>
        <path class="lever" style="d: path('M1 ${m}H7L16 8H23')" stroke-width=${1.8 / Math.sqrt(p.scale)}></path>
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
      var a, r, c;
      return !!((c = (r = e.catalog.get(((a = e.block(s)) == null ? void 0 : a.type) ?? "")) == null ? void 0 : r.stale) != null && c.includes(o));
    };
    return n(t.from[0], t.from[1]) || n(t.to[0], t.to[1]);
  }
  renderWires(t) {
    const e = this.editor, n = this.live, s = Dr(t.lines), o = t.lines.map((h, p) => ({ l: h, d: ch(h.pts, s[p]), gap: hh(h.pts, s[p]) })).filter((h) => h.d), a = new Set(t.junctions.map((h) => `${h.x},${h.y}`)), r = (h) => e.selection.has(h.from[0]) || e.selection.has(h.to[0]), c = t.lines.map((h, p) => ({ l: h, i: p, flow: r(h.wire) }));
    return c.sort((h, p) => Number(h.flow) - Number(p.flow)), U`${ri(
      c,
      ({ l: h }) => h.key,
      ({ l: h, i: p, flow: d }) => {
        const u = ia(h.pts, void 0, s[p], void 0, a), m = e.wireSelection.has(h.key), y = !!h.wire.delay, f = n && h.type === "BOOL" ? vs(n.value(h.wire.from[0], h.wire.from[1])) : "", g = this.staleWire(h.wire) ? "stale" : "";
        return U`<g class="wire-g ${h.type ?? ""} ${m ? "selected" : ""} ${d ? "flow" : ""} ${y ? "delay" : ""} ${f} ${g}" data-wire=${h.key}
          @mouseenter=${() => this.hoverBridge(h.key, !0)} @mouseleave=${() => this.hoverBridge(h.key, !1)}>
          <title>${h.key.replace(">", " → ")}${y ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${u}></path><path class="wire" d=${u}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${o.map((h) => h.gap).join("")}></path>${o.map(({ l: h, d: p }) => {
      const d = n && h.type === "BOOL" ? vs(n.value(h.wire.from[0], h.wire.from[1])) : "", u = e.wireSelection.has(h.key);
      return U`<g class="wire-g ${h.type ?? ""} ${u ? "selected" : ""} ${r(h.wire) ? "flow" : ""} ${h.wire.delay ? "delay" : ""} ${d}" data-bridge=${h.key}><path class="wire bridge" d=${p}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (h) => U`<g class="junction ${h.type ?? ""}" data-junction=${h.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: h.net })}</title>
        <circle class="hit" cx=${h.x} cy=${h.y} r="7"></circle><circle class="dot" cx=${h.x} cy=${h.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const n = t.b.x >= t.a.x ? Pr(t.a, t.b) : [t.a, t.b];
    return U`
      <g class="targets">
        ${t.targets.map(
      (s) => U`<circle class="target ${s.ok ? "ok" : "bad"}" cx=${s.x} cy=${s.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${ia(n)}></path>`;
  }
  render() {
    var y, f;
    const t = this.editor;
    if (!t) return v``;
    const e = this.pinchFrom ?? t.viewport, n = t.dragOffset, s = t.marquee, o = at * 2 * e.scale, a = o * 5, r = t.selection.list().join(","), c = t.wireSelection.list().join(","), h = t.layout(), p = t.wirePreview, d = new Set(t.wires.map((g) => `${g.to[0]}.${g.to[1]}`)), u = br(t.refs, t.model.plan), m = (g) => t.view.stand.has(g.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(Jt(Z(t.model.catalog, g), g.params)).filter((b) => !d.has(`${g.id}.${b}`) && !this.fed.has(`${g.id}.${b}`)));
    return v`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(g) => g.preventDefault()}>
        <defs>
          <pattern id="grid" width=${o} height=${o} patternUnits="userSpaceOnUse"
                   x=${(e.x % o + o) % o} y=${(e.y % o + o) % o}>
            <circle class="grid-dot" cx="1" cy="1" r=${e.scale > 0.5 ? 1 : 0.7}></circle>
          </pattern>
          <pattern id="grid-major" width=${a} height=${a} patternUnits="userSpaceOnUse"
                   x=${(e.x % a + a) % a} y=${(e.y % a + a) % a}>
            <path class="grid-line" shape-rendering="crispEdges" d=${`M1 0V${a}M0 1H${a}`}></path>
          </pattern>
        </defs>
        ${a >= 40 ? U`<rect width="100%" height="100%" fill="url(#grid-major)"></rect>` : ""}
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="frames">
            ${fn([t.model, t.model.version, r, t.sheet, (y = t.frameResize) == null ? void 0 : y.w, (f = t.frameResize) == null ? void 0 : f.h], () => {
      const g = t.frameResize;
      return ri(
        t.shownBlocks.filter((b) => b.type === mt),
        (b) => b.id,
        (b) => ll(b, t.selection.has(b.id), g && g.id === b.id ? g : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${fn([h, c, r, this.live, this.liveVersion], () => this.renderWires(h))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks">
            ${fn(
      [t.model, t.model.version, r, t.sheet, t.serverRefs],
      () => ri(
        t.shownBlocks.filter((g) => g.type !== mt),
        (g) => g.id,
        (g) => va(g, t.entryOf(g), t.selection.has(g.id), m(g), u.get(g.id))
      )
    )}
          </g>
          ${fn([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${fn([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var g;
      return (g = this.live) != null && g.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${fn([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${n ? U`<g class="drag" transform="translate(${n.dx} ${n.dy})" opacity="0.6">
                ${t.shownBlocks.filter((g) => n.ids.has(g.id)).map((g) => va(g, t.entryOf(g), !0, m(g)))}
              </g>` : ""}
          ${p ? this.renderPreview(p, e.scale) : ""}
          ${t.armed ? U`<circle class="armed" cx=${t.armed.x} cy=${t.armed.y} r=${11 / Math.min(e.scale, 1.5)}></circle>` : ""}
          ${s ? U`<rect class="marquee" x=${s.x} y=${s.y} width=${s.w} height=${s.h}
                   stroke-width=${1 / e.scale}></rect>` : ""}
        </g>
      </svg>
      ${t.blocks.length ? "" : v`<div class="empty"><div><b>${l("Empty plan")}</b>${l("Drag blocks here from the library")}</div></div>`}
      ${t.hint ? v`<div class="hint">${t.hint}</div>` : t.armed && !this.live ? v`<div class="info">${t.armed.dir === "out" ? l("Tap an input to connect · tap the output again: next block") : l("Tap an output to connect")}</div>` : this.marqueeNext ? v`<div class="info">${l("Drag over the blocks to select them")}</div>` : ""}
      ${this.renderConstEdit()}
      ${this.live ? this.renderForcePop() : this.renderQuickAdd()}
      ${this.renderMenu()}
      ${this.tip ? v`<div class="tip" style="left:${this.tip.x}px;top:${this.tip.y}px">${this.tip.text}</div>` : ""}
      <div class="zoom">
        <button title=${l("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${st("minus", 16)}</button>
        <span class="pct">${Math.round(t.viewport.scale * 100)} %</span>
        <button title=${l("Zoom in")} @click=${() => this.zoomStep(1.25)}>${st("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${l("Fit (F) – again: whole plan or readable")} @click=${() => this.fit(!0)}>${st("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var n;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (n = this.editor) == null || n.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
mo.styles = Ft`
    /* Colors come from theme tokens (theme.ts) set on the panel host. */
    :host { display: block; position: relative; overflow: hidden; outline: none; touch-action: none;
      background: var(--yaac-bg); }
    svg.canvas { width: 100%; height: 100%; display: block; user-select: none; transform-origin: 0 0; }
    :host(.panning) svg.canvas, :host(.space) svg.canvas { cursor: grab; }
    :host(.panning) svg.canvas { cursor: grabbing; }
    .grid-dot { fill: var(--yaac-grid); }
    .grid-line { stroke: var(--yaac-grid); stroke-width: 1; fill: none; opacity: 0.5; }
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
    :host(.online.movable) .block { cursor: move; }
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
let Et = mo;
Pt([
  j({ attribute: !1 })
], Et.prototype, "editor");
Pt([
  j({ attribute: !1 })
], Et.prototype, "live");
Pt([
  j({ type: Number })
], Et.prototype, "liveVersion");
Pt([
  j({ type: Boolean })
], Et.prototype, "readonly");
Pt([
  j({ type: Boolean })
], Et.prototype, "pick");
Pt([
  j({ type: Boolean })
], Et.prototype, "sim");
Pt([
  j({ attribute: !1 })
], Et.prototype, "fed");
Pt([
  j({ type: Boolean })
], Et.prototype, "locked");
Pt([
  j({ type: Boolean })
], Et.prototype, "movable");
Pt([
  T()
], Et.prototype, "qaText");
Pt([
  T()
], Et.prototype, "qaIndex");
Pt([
  T()
], Et.prototype, "forceEdit");
Pt([
  T()
], Et.prototype, "menu");
Pt([
  T()
], Et.prototype, "tip");
Pt([
  T()
], Et.prototype, "marqueeNext");
Pt([
  T()
], Et.prototype, "constEdit");
Pt([
  T()
], Et.prototype, "timerTick");
Ht("yaac-canvas", Et);
var Jp = Object.defineProperty, Ln = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Jp(t, e, s), s;
};
const Ii = {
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
function Zp(i, t = "") {
  const e = t.trim().toLowerCase(), n = /* @__PURE__ */ new Map();
  for (const s of Object.keys(Ii)) n.set(s, []);
  for (const s of i) {
    const o = `${s.type} ${s.symbol} ${s.title} ${s.desc} ${l(Ii[s.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (n.has(s.category) || n.set(s.category, []), n.get(s.category).push(s));
  }
  return [...n].filter(([, s]) => s.length);
}
const Yp = ["math_adv", "templates"];
function Qp(i, t) {
  const e = t.trim().toLowerCase(), n = i.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), s = (o, a) => o.name.localeCompare(a.name);
  return { templates: n.filter((o) => o.builtin).sort(s), own: n.filter((o) => !o.builtin) };
}
function yi(i, t, e) {
  return !e.trim() && t.has(i);
}
const yo = class yo extends Gt {
  constructor() {
    super(...arguments), this.collapsed = new Set(Yp), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0", this.drawer = !1;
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
    return v`<div class="item snip" draggable=${this.drawer ? "false" : "true"}
        title=${`${t.name}
${t.desc ?? ""}
${l("{n} blocks – drag or click to insert", { n: t.blocks.length })}`}
        @click=${() => this.emit("yaac-snippet-insert", { id: t.id })}
        @dragstart=${(e) => {
      e.dataTransfer.setData(Di, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
    }}>
        <span class="sym snipsym ${t.builtin ? "tpl" : ""}">${t.blocks.length}</span>
        <span class="text"><span class="name">${t.name}</span><span class="type">${t.desc || "Snippet"}</span></span>
        ${t.builtin ? "" : v`<span class="del" title=${l("Delete snippet")} @click=${(e) => {
      e.stopPropagation(), this.emit("yaac-snippet-delete", { id: t.id });
    }}>×</span>`}
      </div>`;
  }
  render() {
    if (this.closed && !this.drawer)
      return v`<button class="fold-btn" title=${l("Show blocks")} @click=${() => this.toggleOpen()}>»</button>
        <span class="vlabel" @click=${() => this.toggleOpen()}>${l("Blocks")}</span>`;
    const t = Zp(this.catalog, this.filter), { templates: e, own: n } = Qp(this.snippets, this.filter), s = yi("templates", this.collapsed, this.filter);
    return v`
      <div class="top"><label class="search">
        ${st("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${l("Search blocks")} .value=${this.filter}
               @input=${(o) => this.filter = o.target.value} />
      </label>${this.drawer ? v`<button class="fold-btn" title=${l("Close")} @click=${() => this.emit("yaac-drawer-close", null)}>✕</button>` : v`<button class="fold-btn" title=${l("Collapse blocks")} @click=${() => this.toggleOpen()}>«</button>`}</div>
      <div class="list">
        ${e.length ? v`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${s ? "shut" : ""}">▾</span>${l("Templates")}<span>${e.length}</span>
            </h4>
            ${(s ? [] : e).map((o) => this.snippetItem(o))}` : ""}
        ${n.length ? v`<h4>Snippets<span>${n.length}</span></h4>
            ${n.map((o) => this.snippetItem(o))}` : ""}
        ${t.length || n.length || e.length ? "" : v`<div class="none">${l("Nothing found")}</div>`}
        ${t.map(
      ([o, a]) => v`
            <h4 class="fold" @click=${() => this.toggle(o)}>
              <span class="caret ${yi(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(Ii[o] ?? o)}<span>${a.length}</span>
            </h4>
            ${(yi(o, this.collapsed, this.filter) ? [] : a).map(
        (r) => v`
                <div class="item" draggable=${this.drawer ? "false" : "true"} title=${`${r.title} (${r.type})
${r.desc}${Wt(r.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @click=${() => this.drawer && this.emit("yaac-block-insert", { type: r.type })}
                     @dblclick=${() => Wt(r.type) && this.emit("yaac-type-open", { id: r.type.slice(He.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(Li, r.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${Fs(r.type) ? dh(r.type) : qr(r)}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
yo.styles = Ft`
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
let xe = yo;
Ln([
  T()
], xe.prototype, "collapsed");
Ln([
  j({ attribute: !1 })
], xe.prototype, "catalog");
Ln([
  j({ attribute: !1 })
], xe.prototype, "snippets");
Ln([
  T()
], xe.prototype, "filter");
Ln([
  j({ type: Boolean, reflect: !0 })
], xe.prototype, "closed");
Ln([
  j({ type: Boolean, reflect: !0 })
], xe.prototype, "drawer");
Ht("yaac-library", xe);
const tu = ["number", "input_number"], eu = [...tu, "climate", "light", "cover"], nu = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], su = [...nu, "cover"], iu = /* @__PURE__ */ new Set([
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
]), ou = [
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
], au = ["sensor", "number", "input_number", "counter"], ru = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function lu(i) {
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
function bl(i, t, e = "") {
  if (i.startsWith("weather.")) return !0;
  const n = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : ru).some((s) => lu(n[s]));
}
function cu(i, t) {
  const e = String(t.entity_id ?? ""), n = i[e];
  if (!e) return null;
  if (n && !bl(e, n, String(t.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const s = t.hours_back, o = s === void 0 || s === "" ? 24 : Number(s), a = String(t.field || "temperature");
  return !e.startsWith("weather.") || !n || !(o > 0) || t.history_entity || a in (n.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: a });
}
function hu(i, t = "entity_id") {
  var o, a;
  if (!(t in i.params)) return null;
  if (((o = i.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (a = i.meta[t]) == null ? void 0 : a.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const n = Object.values(i.outputs), s = Object.values(i.inputs);
  return !s.length && n.length ? { dir: "in", type: n[0] } : s.length ? { dir: "out", type: s[0] } : null;
}
function du(i, t, e) {
  const n = i.split(".")[0];
  if (e.forecast) return bl(i, t);
  if (e.domains) return e.domains.includes(n);
  if (e.dir === "out" && e.type === "DATA") return !0;
  if (e.dir === "out") return (e.type === "BOOL" ? su : eu).includes(n);
  const s = t.state, o = s === "unavailable" || s === "unknown";
  return e.type === "BOOL" ? ou.includes(n) || iu.has(s) : n === "cover" ? "current_position" in (t.attributes ?? {}) || o : au.includes(n) && o || s.trim() !== "" && Number.isFinite(Number(s));
}
function pu(i, t, e = "", n = !1, s = 100) {
  var r, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), a = [];
  for (const h of Object.keys(i).sort()) {
    const p = i[h];
    if (t && !n && !du(h, p, t)) continue;
    const d = String(((r = p.attributes) == null ? void 0 : r.friendly_name) ?? ""), u = `${h} ${d}`.toLowerCase();
    if (o.every((m) => u.includes(m)) && (a.push({ id: h, name: d, state: p.state, unit: String(((c = p.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), a.length >= s))
      break;
  }
  return a;
}
function uu(i, t) {
  var e;
  return Object.keys(((e = i[t]) == null ? void 0 : e.attributes) ?? {}).filter((n) => n !== "friendly_name").sort();
}
const pn = Ft`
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
  .port-row .pdesc { flex-basis: 100%; font-size: 12px; }
  .port-row + .port-row { margin-top: 6px; }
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
`, Ma = "yaac-dialog-ghost";
var fu = Object.defineProperty, lo = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && fu(t, e, s), s;
};
class me extends Gt {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(Ma) === "1", this.drag = null, this.onHostDown = (t) => {
      t.composedPath()[0] === this && this.requestClose();
    }, this.onHeaderDown = (t) => {
      var o;
      if (t.target.closest("button") || t.button !== 0 || (o = window.matchMedia) != null && o.call(window, "(max-width: 600px)").matches) return;
      const e = t.currentTarget;
      e.setPointerCapture(t.pointerId), this.drag = { x: t.clientX, y: t.clientY, dx: this.dx, dy: this.dy };
      const n = (a) => {
        this.drag && (this.dx = this.drag.dx + a.clientX - this.drag.x, this.dy = this.drag.dy + a.clientY - this.drag.y);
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
    return v`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${l("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(Ma, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
lo([
  T()
], me.prototype, "dx");
lo([
  T()
], me.prototype, "dy");
lo([
  T()
], me.prototype, "ghost");
var mu = Object.defineProperty, Dn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && mu(t, e, s), s;
};
const go = class go extends Gt {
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
    return pu(this.states, this.entityRole, t, this.all, 100);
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
      <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "" : "missing"} .value=${this.value} placeholder=${l("e.g. sensor.temperature")}
        spellcheck="false" autocomplete="off"
        @focus=${() => {
      this.open = !0, this.typed = !1;
    }}
        @blur=${() => setTimeout(() => this.open = !1, 150)}
        @input=${this.onInput} @keydown=${this.onKey} />
      ${e ? "" : v`<div class="warn">${l("Entity does not exist in Home Assistant")}</div>`}
      ${this.open ? v`<div class="list" @pointerdown=${(n) => n.preventDefault()}>
            ${t.length ? t.map(
      (n, s) => v`<div class="opt ${s === this.active ? "active" : ""}" @click=${() => this.choose(n.id)}>
                    <span class="id">${n.id}</span><span class="state">${n.state}${n.unit ? ` ${n.unit}` : ""}</span>
                    <span class="name">${n.name}</span></div>`
    ) : v`<div class="empty">${l("No matching entity")}</div>`}
            ${this.entityRole ? v`<div class="foot"><span>${t.length >= 100 ? l("First 100 matches") : l("{n} matches", { n: t.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(n) => this.all = n.target.checked} />
                    ${l("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
go.styles = Ft`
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
let we = go;
Dn([
  j()
], we.prototype, "value");
Dn([
  j({ attribute: !1 })
], we.prototype, "states");
Dn([
  j({ attribute: !1 })
], we.prototype, "entityRole");
Dn([
  T()
], we.prototype, "open");
Dn([
  T()
], we.prototype, "all");
Dn([
  T()
], we.prototype, "active");
Ht("yaac-entity-picker", we);
function yu(i, t, e) {
  const n = [...new Set(i.map((r) => r.trim()).filter(Boolean))], s = t.trim().toLocaleLowerCase();
  if (!e || !s) return n;
  const o = [], a = [];
  for (const r of n) {
    const c = r.toLocaleLowerCase();
    c.startsWith(s) ? o.push(r) : c.includes(s) && a.push(r);
  }
  return [...o, ...a];
}
var gu = Object.defineProperty, In = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && gu(t, e, s), s;
};
const vo = class vo extends Gt {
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
    return yu(this.options, this.value, this.typed);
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
    return n < 0 ? t : v`${t.slice(0, n)}<b>${t.slice(n, n + e.length)}</b>${t.slice(n + e.length)}`;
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
        <button class="caret" type="button" tabindex="-1" title=${l("Show suggestions")}
          @pointerdown=${(e) => e.preventDefault()}
          @click=${() => {
      var e;
      this.open ? this.open = !1 : ((e = this.renderRoot.querySelector("input")) == null || e.focus(), this.show());
    }}>▼</button>
      </div>
      ${this.open ? v`<div class="list" role="listbox" @pointerdown=${(e) => e.preventDefault()}>
            ${t.length ? t.map(
      (e, n) => v`<div class="opt ${n === this.active ? "active" : ""} ${e === this.value.trim() ? "cur" : ""}" role="option"
                    @click=${() => this.choose(e)}>${this.label(e)}</div>`
    ) : v`<div class="empty">${this.options.length ? l("No match – the text is used as typed") : l("No suggestions")}</div>`}
          </div>` : ""}`;
  }
};
vo.styles = Ft`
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
let ke = vo;
In([
  j()
], ke.prototype, "value");
In([
  j({ attribute: !1 })
], ke.prototype, "options");
In([
  j()
], ke.prototype, "placeholder");
In([
  j()
], ke.prototype, "inputClass");
In([
  T()
], ke.prototype, "open");
In([
  T()
], ke.prototype, "active");
Ht("yaac-combo", ke);
function As(i, t) {
  if (i.x0 === i.x1) return null;
  let e = i.y0 + (t - i.x0) * (i.y1 - i.y0) / (i.x1 - i.x0);
  return i.clamp && (e = Math.min(Math.max(e, Math.min(i.y0, i.y1)), Math.max(i.y0, i.y1))), e;
}
function vu(i, t) {
  let e = Math.min(i.x0, i.x1), n = Math.max(i.x0, i.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), n = Math.max(n, t));
  const s = n - e || Math.abs(e) || 1, o = e - s * 0.25, a = n + s * 0.25, r = [o, a, i.x0, i.x1].map((d) => As(i, d)).filter((d) => d !== null);
  let c = Math.min(...r, i.y0, i.y1), h = Math.max(...r, i.y0, i.y1);
  const p = h - c || Math.abs(c) || 1;
  return c -= p * 0.1, h += p * 0.1, { xmin: o, xmax: a, ymin: c, ymax: h };
}
function Ea(i, t, e = 5) {
  const n = (t - i) / e;
  if (!(n > 0) || !Number.isFinite(n)) return [i];
  const s = 10 ** Math.floor(Math.log10(n)), o = [1, 2, 2.5, 5, 10].map((r) => r * s).find((r) => r >= n), a = [];
  for (let r = Math.ceil(i / o) * o; r <= t + o * 1e-9; r += o) a.push(Math.round(r / o) * o);
  return a;
}
var bu = Object.defineProperty, co = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && bu(t, e, s), s;
};
const he = 460, ye = 230, Yt = 44, Oe = 12, Xe = 10, Je = 26, bo = class bo extends Gt {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return v`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = vu(t, this.live), n = (u) => Yt + (u - e.xmin) / (e.xmax - e.xmin) * (he - Yt - Oe), s = (u) => Xe + (1 - (u - e.ymin) / (e.ymax - e.ymin)) * (ye - Xe - Je), a = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((u) => `${n(u)},${s(As(t, u))}`).join(" "), r = (u) => kn(u, "REAL"), c = (u, m, y) => {
      const f = y.length * 6.2 + 10, g = Math.min(Math.max(u + 8, Yt), he - Oe - f), b = Math.max(m - 22, Xe);
      return U`<g class="lbl"><rect x=${g} y=${b} width=${f} height="17" rx="5"></rect><text x=${g + 5} y=${b + 12.5}>${y}</text></g>`;
    }, h = this.hoverX, p = h === null ? null : As(t, h), d = this.live === void 0 ? null : As(t, this.live);
    return v`<svg viewBox="0 0 ${he} ${ye}"
      @pointermove=${(u) => {
      const m = u.currentTarget.getBoundingClientRect(), y = (u.clientX - m.left) / m.width * he;
      this.hoverX = y < Yt || y > he - Oe ? null : e.xmin + (y - Yt) / (he - Yt - Oe) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${Ea(e.xmin, e.xmax, 6).map((u) => U`<line class="grid" x1=${n(u)} x2=${n(u)} y1=${Xe} y2=${ye - Je}></line>
        <text class="tick" x=${n(u)} y=${ye - Je + 14} text-anchor="middle">${r(u)}</text>`)}
      ${Ea(e.ymin, e.ymax, 5).map((u) => U`<line class="grid" x1=${Yt} x2=${he - Oe} y1=${s(u)} y2=${s(u)}></line>
        <text class="tick" x=${Yt - 5} y=${s(u) + 3.5} text-anchor="end">${r(u)}</text>`)}
      <line class="axis" x1=${Yt} x2=${he - Oe} y1=${ye - Je} y2=${ye - Je}></line>
      <line class="axis" x1=${Yt} x2=${Yt} y1=${Xe} y2=${ye - Je}></line>
      <text class="tick" x=${he - Oe} y=${ye - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${Xe + 8}>OUT</text>
      <polyline class="curve" points=${a}></polyline>
      <circle class="pt" cx=${n(t.x0)} cy=${s(t.y0)} r="4"></circle>
      <circle class="pt" cx=${n(t.x1)} cy=${s(t.y1)} r="4"></circle>
      ${d !== null && this.live !== void 0 ? U`<circle class="live" cx=${n(this.live)} cy=${s(d)} r="5.5"><title>${l("current")}</title></circle>
            ${h === null ? c(n(this.live), s(d), `IN ${r(this.live)} → ${r(d)}`) : ""}` : ""}
      ${h !== null && p !== null ? U`<line class="cross" x1=${n(h)} x2=${n(h)} y1=${Xe} y2=${ye - Je}></line>
            <line class="cross" x1=${Yt} x2=${he - Oe} y1=${s(p)} y2=${s(p)}></line>
            <circle class="hit" cx=${n(h)} cy=${s(p)} r="3.5"></circle>
            ${c(n(h), s(p), `${r(h)} → ${r(p)}`)}` : ""}
    </svg>`;
  }
};
bo.styles = Ft`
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
let Pn = bo;
co([
  j({ attribute: !1 })
], Pn.prototype, "cfg");
co([
  j({ attribute: !1 })
], Pn.prototype, "live");
co([
  T()
], Pn.prototype, "hoverX");
Ht("yaac-scale-chart", Pn);
function xu(i) {
  return i.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, n = ""] = t.split("=", 2), s = e.trim().split(/\s+/), o = s.pop() ?? "";
    return { days: s.join(" "), time: o, value: n.trim() };
  });
}
function gi(i) {
  return i.filter((t) => t.time.trim()).map((t) => ({ ...t, key: wu(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function wu(i) {
  const [t, e = "0"] = i.split(":"), n = Number(t) * 60 + Number(e);
  return Number.isFinite(n) ? n : 9999;
}
function Hs(i) {
  return i === "BOOL" || i === "REAL" || i === "INT";
}
function ku(i, t, e, n) {
  var f;
  const s = i.block(t), o = s && i.catalog.get(s.type);
  if (!s || !(o != null && o.code) || !e.params) return { patch: e, remove: [], add: [] };
  const a = Ls(o, e.params), r = (g, b) => b in n[g] ? n[g][b] : b, c = [], h = [];
  for (const g of i.plan.wires) {
    if (g.to[0] !== t && g.from[0] !== t) continue;
    const b = g.to[0] === t ? r("in", g.to[1]) : g.to[1], x = g.from[0] === t ? r("out", g.from[1]) : g.from[1], k = g.from[0] === t ? x === null ? void 0 : a.outputs[x] : fe(i, g.from[0], g.from[1], "out"), S = g.to[0] === t ? b === null ? void 0 : a.inputs[b] : fe(i, g.to[0], g.to[1], "in");
    b === null || x === null || !k || !S || !Yi(k, S) ? c.push(g) : (b !== g.to[1] || x !== g.from[1]) && (c.push(g), h.push({ ...structuredClone(g), from: [g.from[0], x], to: [g.to[0], b] }));
  }
  const p = { ...e }, d = (e.neg ?? s.neg ?? []).flatMap((g) => {
    const b = r("in", g);
    return b !== null && a.inputs[b] === "BOOL" ? [b] : [];
  });
  (d.length || (f = s.neg) != null && f.length) && (p.neg = d);
  const u = (g, b) => {
    if (!g) return;
    const x = {};
    for (const [k, S] of Object.entries(g)) {
      const w = r("out", k), P = w === null ? void 0 : a.outputs[w], B = P && b(P, S);
      w !== null && B && (x[w] = B);
    }
    return x;
  }, m = u(e.expose ?? s.expose, (g, b) => Hs(g) ? b : null);
  m && (p.expose = m);
  const y = u(e.hand ?? s.hand, (g, b) => Hs(g) ? b : b.on ? { ...b, ha: !1 } : null);
  return y && (p.hand = y), { patch: p, remove: c, add: h };
}
var $u = Object.defineProperty, Js = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && $u(t, e, s), s;
};
const xo = class xo extends Gt {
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
    return this.failed ? v`<textarea spellcheck="false" .value=${this.value} @input=${(t) => this.emit(t.target.value)}
        @keydown=${(t) => {
      if (t.key !== "Tab") return;
      t.preventDefault();
      const e = t.target;
      e.setRangeText("    ", e.selectionStart, e.selectionEnd, "end"), this.emit(e.value);
    }}></textarea>` : v`<div class="host"></div>${this.loaded ? "" : v`<div class="loading">${l("Loading editor…")}</div>`}`;
  }
};
xo.styles = Ft`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let ln = xo;
Js([
  j()
], ln.prototype, "value");
Js([
  j({ attribute: !1 })
], ln.prototype, "errors");
Js([
  T()
], ln.prototype, "loaded");
Js([
  T()
], ln.prototype, "failed");
Ht("yaac-code-editor", ln);
function Su(i) {
  const t = Math.max(i.inputs.length, i.outputs.length);
  return Array.from({ length: t }, (e, n) => [i.inputs[n] ?? null, i.outputs[n] ?? null]);
}
function Mu(i, t = {}, e = /* @__PURE__ */ new Set()) {
  const n = Ni(i, t), s = new Map(n.filter((c) => c.input).map((c) => [c.key, c])), o = Object.entries(Jt(i, t)).map(([c, h]) => {
    const p = s.get(c), d = (p == null ? void 0 : p.default) ?? null, u = c in t ? t[c] : d, m = e.has(c);
    return {
      name: c,
      label: Dt(i, c),
      type: h,
      desc: i.port_desc[c] ?? "",
      value: m ? "" : Rt(u),
      changed: !m && c in t && Rt(t[c]) !== Rt(d),
      wired: m
    };
  }), a = Object.entries(i.outputs).map(([c, h]) => ({
    name: c,
    label: Dt(i, c),
    type: h,
    desc: i.port_desc[c] ?? "",
    value: "",
    changed: !1,
    wired: !1
  })), r = n.filter((c) => !c.input && Yr(c, t)).map((c) => {
    const h = c.key in t ? t[c.key] : c.default;
    return {
      key: c.key,
      desc: c.desc,
      value: Rt(h),
      def: Rt(c.default),
      unit: c.meta.unit ?? "",
      changed: Rt(h) !== Rt(c.default)
    };
  });
  return { inputs: o, outputs: a, params: r };
}
const Eu = Ft`
  .bh { gap: 10px; }
  .bh-cols, .bh-grid { display: grid; grid-template-columns: minmax(0, 1fr) 26px minmax(96px, auto) 26px minmax(0, 1fr); column-gap: 0; }
  .bh-cols h3 { margin: 0; }
  .bh-cols h3.in { text-align: right; padding-right: 6px; }
  .bh-cols h3.out { padding-left: 6px; }
  .bh-txt { padding: 6px 0 10px; min-width: 0; }
  .bh-txt.in { text-align: right; padding-right: 6px; }
  .bh-txt.out { padding-left: 6px; }
  .bh-txt .help { margin-top: 2px; overflow-wrap: anywhere; }
  .bh-name { font-size: 13px; line-height: 20px; overflow-wrap: anywhere; }
  .bh-type { display: inline-block; padding: 0 5px; border-radius: 4px; font: 600 10px/16px ui-monospace, monospace; vertical-align: 1px;
    color: #fff; background: var(--bh-pin, var(--yaac-muted)); }
  .bh-val { font: 12px ui-monospace, monospace; color: var(--yaac-muted); overflow-wrap: anywhere; }
  .bh-val.set { color: var(--yaac-text); font-weight: 600; background: color-mix(in srgb, var(--yaac-accent) 18%, transparent);
    padding: 0 4px; border-radius: 4px; }
  .t-BOOL { --bh-pin: var(--yaac-bool); }
  .t-REAL, .t-INT { --bh-pin: var(--yaac-real); }
  .t-TEXT { --bh-pin: var(--yaac-textport); }
  .t-DATA { --bh-pin: var(--yaac-data); }
  /* pin: a line from the text to the block at the height of the port name, a dot at the open end */
  .bh-pin { position: relative; }
  .bh-pin:not(.none)::before { content: ""; position: absolute; left: 0; right: 0; top: 15px; height: 2px; background: var(--bh-pin); }
  .bh-pin:not(.none)::after { content: ""; position: absolute; top: 12px; width: 8px; height: 8px; border-radius: 50%; background: var(--bh-pin); }
  .bh-pin.in::after { left: 0; }
  .bh-pin.out::after { right: 0; }
  .bh-pin.wired::after { box-shadow: 0 0 0 3px color-mix(in srgb, var(--bh-pin) 30%, transparent); }
  .bh-body { display: grid; grid-template-columns: 1fr auto 1fr; align-items: start; gap: 6px; padding: 6px 8px 10px;
    background: color-mix(in srgb, var(--bh-color) 14%, var(--yaac-surface-2));
    border-left: 2px solid var(--bh-color); border-right: 2px solid var(--bh-color); }
  .bh-body.top { border-top: 2px solid var(--bh-color); border-radius: 10px 10px 0 0; padding-top: 6px; }
  .bh-body.bottom { border-bottom: 2px solid var(--bh-color); border-radius: 0 0 10px 10px; }
  .bh-body.top.bottom { border-radius: 10px; }
  .bh-body .pn { font: 600 12px/20px ui-monospace, monospace; white-space: nowrap; }
  .bh-body .pn.r { text-align: right; }
  .bh-sym { padding: 0 7px; border-radius: 6px; color: #fff; font: 700 12px/20px var(--yaac-font, system-ui, sans-serif); white-space: nowrap; }
  .bh-params { display: flex; flex-direction: column; gap: 8px; }
  .bh-param { display: grid; grid-template-columns: 150px 1fr; gap: 10px; }
  .bh-param .unit { color: var(--yaac-muted); font-weight: 400; }
  @media (max-width: 600px) {
    .bh-cols, .bh-grid { grid-template-columns: minmax(0, 1fr) 14px minmax(72px, auto) 14px minmax(0, 1fr); }
    .bh-body { padding: 6px 4px 10px; gap: 2px; }
    .bh-body .pn { font-size: 11px; }
    .bh-param { grid-template-columns: 1fr; gap: 2px; }
  }
`;
var Au = Object.defineProperty, yt = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Au(t, e, s), s;
};
const vn = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, vi = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, bi = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, wo = class wo extends me {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.baseUrl = "", this.liveInputs = {}, this.typeActions = !1, this.codePolicy = null, this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.hexDraft = null, this.copied = !1, this.help = !1, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !this.multiline(t.composedPath()[0])) && (t.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = Ni(this.entry, this.block.params);
    const t = this.block.params, e = {};
    for (const o of this.fields) {
      const a = Object.prototype.hasOwnProperty.call(t, o.key), r = a ? t[o.key] : o.default;
      o.kind === "bool" ? e[o.key] = !!r : o.kind === "json" ? e[o.key] = a ? ra(r) : "" : o.kind === "optional" ? e[o.key] = r == null ? "" : o.type === "BOOL" ? String(!!r) : Rt(r) : o.kind === "number" ? e[o.key] = a ? Rt(r) : "" : e[o.key] = String(r ?? "");
    }
    this.raw = e;
    const n = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(t, o.key));
    this.fields.some((o) => o.kind === "json") && mh().then(() => {
      const o = { ...this.raw };
      for (const a of n) o[a.key] === JSON.stringify(t[a.key]) && (o[a.key] = ra(t[a.key]));
      this.raw = o;
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1;
    const s = this.entry.code;
    if (s) {
      this.code = String(t.code ?? this.entry.params.code ?? ""), this.portsBefore = xh("ports" in t ? t : this.entry.params, s.reserved), this.ports = this.portsBefore;
      const o = _h(Ur(s, t.limits), this.ports, this.code);
      this.limits = Object.fromEntries(Object.entries(o).map(([a, r]) => [a, String(r)]));
      for (const a of this.portsBefore.in) a.name in t && (e[a.name] = this.rawConst(a, t[a.name]));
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
    const t = Ls(this.entry, { ports: gn(this.ports) });
    return Ni(t, {}).filter((e) => e.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((t) => t.from !== void 0 && this.wired.has(t.from)).map((t) => t.name)) : this.wired;
  }
  rawConst(t, e) {
    return t.type === "BOOL" ? !!e : e == null ? "" : t.type === "DATA" ? JSON.stringify(e) : t.type === "TEXT" ? String(e) : Rt(e);
  }
  parsed() {
    return this.currentFields().map((t) => ({ f: t, r: fa(t, this.rawOf(t)) }));
  }
  apply(t = !1) {
    var p, d;
    const e = this.parsed();
    if (e.some(({ r: u }) => !u.ok) || this.idProblem() || this.codeProblems()) return;
    const n = this.entry.code, s = n ? this.limitValues() : {};
    if (n && !t && Ch(n, this.block.params.limits, s)) {
      this.confirmLimits = !0;
      return;
    }
    const o = en in this.block.params ? { [en]: this.block.params[en] } : {};
    n && (o.code = this.code, o.ports = gn(this.ports), o.limits = Ms(n, s));
    const a = this.wiredNow();
    for (const { f: u, r: m } of e)
      u.input && a.has(u.key) ? u.key in this.block.params && (o[u.key] = this.block.params[u.key]) : m.ok && m.value !== void 0 && (o[u.key] = m.value);
    const r = {};
    for (const [u, m] of Object.entries(this.expose)) {
      const y = {};
      (p = m.name) != null && p.trim() && (y.name = m.name.trim()), (d = m.unit) != null && d.trim() && (y.unit = m.unit.trim()), r[u] = y;
    }
    const c = {};
    for (const [u, m] of Object.entries(this.hand)) (m.on || m.ha) && (c[u] = { on: m.on, value: m.value, ha: !!m.ha });
    const h = { id: this.blockId.trim(), params: o, comment: this.comment.trim(), expose: r, hand: c };
    this.entry.retain && (h.retain = this.retain), n && (h.portMap = Eh(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: h }));
  }
  idProblem() {
    const t = this.blockId.trim();
    return t === this.block.id || !this.idError ? null : this.idError(t);
  }
  renderId() {
    if (!this.idError) return v`${this.block.id}`;
    const t = this.idProblem();
    return v`<input type="text" class="id ${t ? "bad" : ""}" .value=${this.blockId} size=${Math.max(4, this.blockId.length)}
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
    const n = this.rawOf(t), s = t.input && this.wiredNow().has(t.key), o = (h) => this.set(t.key, h.target.value), a = (h) => this.set(t.key, h.detail.value);
    if (t.kind === "entity")
      return v`<yaac-entity-picker .value=${String(n)} .states=${this.states} .entityRole=${hu(this.entry, t.key)}
        @change=${(h) => this.set(t.key, h.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return v`<label class="check"><input type="checkbox" .checked=${!!n} ?disabled=${s}
        @change=${(h) => this.set(t.key, h.target.checked)} />${l(n ? "1 (on)" : "0 (off)")}</label>`;
    if (t.kind === "choice")
      return v`<select .value=${String(n)} @change=${o}>
        ${t.meta.options.map((h) => v`<option value=${h} ?selected=${h === String(n)}>${h}</option>`)}</select>`;
    if (t.kind === "optional" && t.type === "BOOL")
      return v`<select .value=${String(n)} @change=${o}>
        <option value="" ?selected=${n === ""}>${l("empty: hold last value")}</option>
        <option value="false" ?selected=${n === "false"}>${l("0 (off)")}</option>
        <option value="true" ?selected=${n === "true"}>${l("1 (on)")}</option></select>`;
    if (this.entry.category === "ref" && t.key === "name")
      return v`<yaac-combo placeholder=${l("e.g. setpoint_living")} .value=${String(n)} .options=${this.refNames} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && ((c = t.meta.suggest) != null && c.length))
      return v`<yaac-combo .value=${String(n)} .options=${t.meta.suggest} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const h = xu(String(n)), p = (u, m, y) => this.set(t.key, gi(h.map((f, g) => g === u ? { ...f, [m]: y } : f))), d = (u, m, y, f) => v`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${f}" placeholder=${y} .value=${h[u][m]} @change=${(g) => p(u, m, g.target.value)} />`;
      return v`<div class="program">
        ${h.map(
        (u, m) => v`<div class="prow">
            ${d(m, "days", l("daily"), "7em")} ${d(m, "time", "06:00", "4.5em")} = ${d(m, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(t.key, gi(h.filter((y, f) => f !== m)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, gi([...h, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${e ? v`<input type="text" class="bad" .value=${String(n)} @input=${o} />` : L}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const h = String(this.raw.entity_id ?? "");
      return v`<yaac-combo .value=${String(n)} placeholder=${l("empty = state")} .options=${uu(this.states, h)} @change=${a}></yaac-combo>`;
    }
    const r = t.kind === "optional" ? l("empty: hold last value") : t.kind === "number" || t.kind === "json" ? l("Default {value}", { value: Rt(t.default) }) : "";
    return t.kind === "json" ? v`<textarea rows=${Math.min(10, Math.max(2, String(n).split(`
`).length + 1))} spellcheck="false" class=${e ? "bad" : ""} .value=${String(n)} placeholder=${s ? l("wired") : r}
        ?disabled=${s} @input=${o}></textarea>` : v`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(n)} placeholder=${s ? l("wired") : r} ?disabled=${s} @input=${o} />`;
  }
  renderField(t, e) {
    const n = t.meta.unit ? v` <span class="unit">[${t.meta.unit}]</span>` : L;
    return v`<div class="row">
      <label title=${t.key}>${Dt(this.entry, t.key)}${n}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? v`<div class="err">${e}</div>` : L}
        ${t.desc || t.type === "DATA" || t.type === "TEXT" ? v`<div class="help">${t.desc || (t.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${t.input && this.wiredNow().has(t.key) ? ` · ${l("wired")}` : ""}</div>` : L}
        ${this.entry.type === cs && t.key === "webhook_id" ? this.renderWebhookUrl() : L}
      </div>
    </div>`;
  }
  /** Full URL of a webhook block with a copy button (from the id as typed). */
  renderWebhookUrl() {
    const t = String(this.raw.webhook_id ?? "").trim();
    if (!t) return v`<div class="help">${l("The id is made when the plan is saved.")}</div>`;
    const e = Wh(t, this.baseUrl || location.origin), n = () => {
      var s;
      return void ((s = navigator.clipboard) == null ? void 0 : s.writeText(e).then(() => this.copied = !0).catch(() => {
      }));
    };
    return v`<div class="webhook-url">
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
    const t = Object.entries(this.entry.outputs).filter(([, n]) => Hs(n));
    if (!t.length || this.entry.type.startsWith("OUT_")) return L;
    const e = (n, s, o) => {
      var a;
      return v`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((a = this.expose[n]) == null ? void 0 : a[s]) ?? ""} placeholder=${o}
      @input=${(r) => this.setExpose(n, { ...this.expose[n], [s]: r.target.value })} />`;
    };
    return v`<h3>${l("Expose as HA sensor")}</h3>
      ${t.map(([n, s]) => {
      const o = n in this.expose;
      return v`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(a) => this.setExpose(n, a.target.checked ? {} : null)} />${Dt(this.entry, n)}</label>
          <div>
            ${o ? v`${e(n, "name", l("Name (empty = plan, block, output)"))}
                  ${s === "BOOL" ? L : e(n, "unit", l("Unit, e.g. °C"))}
                  <div class="help">${s === "BOOL" ? "binary_sensor" : "sensor"}, ${l("entity ID follows the name")}</div>` : v`<div class="help">${s}</div>`}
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
    return this.entry.retain ? v`<h3>${l("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(t) => this.retain = t.target.checked} />${l("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? l("Continues where it stopped (time while HA is off does not count)") : l("Starts from scratch after a restart")}</div>` : L;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs).filter(([, e]) => Hs(e));
    return t.length ? v`<h3>${l("Manual mode")}</h3>
      ${t.map(([e, n]) => {
      const s = this.hand[e], o = n === "BOOL" ? v`<label class="check"><input type="checkbox" .checked=${!!(s != null && s.value)}
                @change=${(a) => this.setHand(e, { value: a.target.checked })} />${l("Manual value 1")}</label>` : v`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(s == null ? void 0 : s.value) === null || (s == null ? void 0 : s.value) === void 0 ? "" : String(s.value)} placeholder=${l("Manual value")}
                @input=${(a) => {
        const r = parseFloat(a.target.value);
        this.setHand(e, { value: Number.isFinite(r) ? r : 0 });
      }} />`;
      return v`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(s != null && s.on)}
            @change=${(a) => this.setHand(e, { on: a.target.checked })} />${Dt(this.entry, e)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(s != null && s.ha)}
              @change=${(a) => this.setHand(e, { ha: a.target.checked })} />${l("Controllable in HA")}</label>
            <div class="help">${s != null && s.on ? l("Output is at the manual value") : l("Automatic")}${s != null && s.ha ? ` · ${l("switch “… Manual” + {kind} “… Manual value”", { kind: n === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : L;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const n = this.liveInputs[e];
      if (this.wired.has(e) && typeof n == "number") return n;
      const s = this.fields.find((r) => r.key === e), o = s ? fa(s, this.raw[e]) : null, a = o != null && o.ok && typeof o.value == "number" ? o.value : Number((s == null ? void 0 : s.default) ?? 0);
      return Number.isFinite(a) ? a : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return v`<h3>${l("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">${l("Hover over the chart: IN → OUT.")} ${typeof t == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /**
   * COLOR/RGBWW: picker and hex code (R/G/B) and a slider plus number field per channel; all write the raw
   * channel constants. The big swatch shows the mixed colour (RGBWW: the approximated light).
   */
  renderMixer(t, e) {
    const n = this.wiredNow(), s = this.entry.input_defaults, o = vd(this.raw, n, this.liveInputs, s, e), a = Ks(o, e), r = no(o, e), c = ds(o.slice(0, 3).map((f) => f ?? 0)), h = e.channels.every((f) => n.has(f)), p = to.every((f) => n.has(f)), d = this.hexDraft ?? sl(o) ?? "", u = this.hexDraft !== null && !eo(this.hexDraft), m = (f, g = null) => {
      this.hexDraft = g, f && (this.raw = f);
    }, y = (f, g) => {
      const b = n.has(f), x = o[g], k = b ? void 0 : t.get(f);
      return v`<div class="mix-row">
        <label for="mix-${f}" title=${f}>${Dt(this.entry, f)}</label>
        <input id="mix-${f}" type="range" min="0" max=${ps(f, e)} step="1" class="ch-${f}" .value=${String(x ?? 0)} ?disabled=${b}
          aria-label=${Dt(this.entry, f)} @input=${(S) => m(so(this.raw, n, f, Number(S.target.value), e))} />
        <input type="text" inputmode="numeric" class="num ${k ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${Dt(this.entry, f)} ?disabled=${b}
          .value=${b ? x === null ? "" : String(x) : String(this.raw[f] ?? "")}
          placeholder=${b ? "–" : Rt(s[f])} title=${b ? l("wired") : l("Default {value}", { value: Rt(s[f]) })}
          @input=${(S) => m(bd(this.raw, n, f, S.target.value, e))} />
        <span class="help">${b ? x === null ? l("wired") : `${l("wired")} · ${l("live")}` : L}</span>
        ${k ? v`<div class="err">${k}</div>` : L}
      </div>`;
    };
    return v`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${a ? "" : "unknown"}" style=${a ? `background:${a};color:${il(a)}` : ""}
            title=${e.type === hs ? l("Approximation of the light (RGB, white channels and brightness)") : ""}>${r ?? "?"}</div>
          <input type="color" .value=${c} ?disabled=${p} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(f) => m(ga(this.raw, n, f.target.value))} />
          <input type="text" class="hex ${u ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${d} ?disabled=${p}
            @input=${(f) => {
      const g = f.target.value;
      m(ga(this.raw, n, g), g);
    }}
            @change=${() => {
      u || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${e.channels.map(y)}</div>
        <div class="help">${h ? l("All channels are wired: the color comes from the inputs.") : e.channels.some((f) => n.has(f)) ? l("Only the unwired channels are set here; wired channels follow their wire.") : e.type === hs ? l("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? cu(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), n = new Map(e.map(({ f: h, r: p }) => [h.key, p.ok ? void 0 : p.error])), s = this.fields.filter((h) => !h.input && Yr(h, this.raw)), o = this.fields.filter((h) => h.input), a = this.idProblem(), r = this.wiredNow(), c = !!a || this.codeProblems() || e.some(({ f: h, r: p }) => !p.ok && !(h.input && r.has(h.key)));
    return v`
      <div class="card ${t.code ? "wide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(h) => h.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>
          <button class="ghost-btn ${this.help ? "on" : ""}" title=${l("Help: what the inputs, outputs and parameters do")}
            aria-pressed=${this.help ? "true" : "false"} @click=${() => this.help = !this.help}>?</button>
          ${this.ghostButton()}</header>
        ${this.help ? this.renderHelp() : v`<div class="body">
          ${t.desc ? v`<p class="desc">${t.desc}</p>` : L}
          ${a ? v`<p class="err">${a}</p>` : L}
          ${this.blockId.trim() !== this.block.id && !a && Object.keys(this.block.expose ?? {}).length ? v`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : L}
          ${this.warning() ? v`<p class="warn">${this.warning()}</p>` : L}
          ${t.code ? this.renderCode() : L}
          ${s.length ? v`<h3>${l("Parameters")}</h3>${s.map((h) => this.renderField(h, n.get(h.key)))}` : L}
          ${Be(t.type) ? this.renderMixer(n, Be(t.type)) : L}
          ${o.length && !Be(t.type) ? v`<h3>${l("Constants at inputs")}</h3>${o.map((h) => this.renderField(h, n.get(h.key)))}` : L}
          ${t.type === "SCALE" ? this.renderScale() : L}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${t.type === "NOTE" ? l("Text") : t.type === "FRAME" ? l("Title") : l("Comment")}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2}
            placeholder=${t.type === "NOTE" ? l("Text of the note") : t.type === "FRAME" ? l("e.g. Outdoor temperature") : l("Shown below the block")} .value=${this.comment}
            @input=${(h) => this.comment = h.target.value}></textarea>
        </div>`}
        <footer>
          ${this.typeActions && t.type === "FRAME" ? v`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : L}
          ${this.typeActions && Wt(t.type) ? v`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : L}
          <button @click=${() => this.close()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${c} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
        ${this.confirmLimits ? this.renderLimitConfirm() : L}
      </div>`;
  }
  // -- Help view ---------------------------------------------------------------------
  /** Params as they are edited now (unparseable fields keep their saved value). */
  currentParams() {
    const t = { ...this.block.params };
    for (const { f: e, r: n } of this.parsed())
      n.ok && (n.value === void 0 ? delete t[e.key] : t[e.key] = n.value);
    return t;
  }
  renderHelpPort(t, e) {
    if (!t) return v`<div class="bh-txt ${e}"></div>`;
    const n = e === "in" ? this.liveInputs[t.name] : void 0;
    return v`<div class="bh-txt ${e}">
      <div class="bh-name"><b>${t.label}</b> <span class="bh-type t-${t.type}">${t.type}</span>
        ${t.wired ? v`<span class="bh-val">${l("wired")}${typeof n == "number" ? ` · ${Rt(n)}` : ""}</span>` : e === "in" ? v`<span class="bh-val ${t.changed ? "set" : ""}">= ${t.value || "—"}</span>` : L}</div>
      <div class="help">${t.desc || l("No description")}</div></div>`;
  }
  renderHelp() {
    const t = this.entry, e = this.currentParams(), n = t.code ? Ls(t, { ports: gn(this.ports) }) : t, s = Mu(n, e, this.wiredNow()), o = Su(s), a = o.length;
    return v`<div class="body bh">
      ${t.desc ? v`<p class="desc">${t.desc}</p>` : L}
      ${a ? v`<div class="bh-cols"><h3 class="in">${s.inputs.length ? l("Inputs") : ""}</h3><span></span><span></span><span></span><h3 class="out">${s.outputs.length ? l("Outputs") : ""}</h3></div>
          <div class="bh-grid" style="--bh-color:${t.color}">
            ${o.map(([r, c], h) => v`
              ${this.renderHelpPort(r, "in")}
              <div class="bh-pin in ${r ? `t-${r.type}` : "none"} ${r != null && r.wired ? "wired" : ""}"></div>
              <div class="bh-body ${h === 0 ? "top" : ""} ${h === a - 1 ? "bottom" : ""}">
                <span class="pn">${(r == null ? void 0 : r.label) ?? ""}</span>
                ${h === 0 ? v`<span class="bh-sym" style="background:${t.color}">${t.symbol}</span>` : v`<span></span>`}
                <span class="pn r">${(c == null ? void 0 : c.label) ?? ""}</span></div>
              <div class="bh-pin out ${c ? `t-${c.type}` : "none"}"></div>
              ${this.renderHelpPort(c, "out")}`)}
          </div>` : L}
      ${s.params.length ? v`<h3>${l("Parameters")}</h3>
          <div class="bh-params">
            ${s.params.map((r) => v`<div class="bh-param">
              <div class="bh-name"><b>${r.key}</b>${r.unit ? v` <span class="unit">[${r.unit}]</span>` : L}</div>
              <div><span class="bh-val ${r.changed ? "set" : ""}">= ${r.value || "—"}</span>
                ${r.changed ? v`<span class="help"> · ${l("Default {value}", { value: r.def || "—" })}</span>` : L}
                <div class="help">${r.desc || l("No description")}</div></div></div>`)}
          </div>` : L}
      <p class="help">${l("Highlighted values differ from the default. Inputs without a wire use their constant.")}</p>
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
    return ha(t, e).size || di(this.ports, t.reserved).size || this.ports.in.length > e.ports || this.ports.out.length > e.ports ? !0 : Ti(this.code) > e.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(t) {
    this.ports = t, this.code = Fr(this.code, gn(t));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(t, e) {
    const n = kh(this.ports, t, e);
    n !== this.ports && (this.ports = n, this.code = Rh(this.code, gn(n), t, n[t][n[t].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(t, e) {
    var o;
    const n = this.nameBefore;
    this.nameBefore = null;
    const s = (o = this.ports[t][e]) == null ? void 0 : o.name;
    !n || !s || n === s || di(this.ports, this.entry.code.reserved).has(`${t}:${e}`) || (this.code = Nh(this.code, n, s));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(t, e, n) {
    const s = this.ports[t][e];
    if (t === "in" && s.name in this.raw && (n.name !== void 0 && n.name !== s.name || n.type && n.type !== s.type)) {
      const o = { ...this.raw };
      (!n.type || n.type === s.type) && (o[n.name] = o[s.name]), delete o[s.name], this.raw = o;
    }
    this.setPorts(Sh(this.ports, t, e, n));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(t) {
    return this.raw[t.key] ?? (t.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const t = { code: this.code, ports: gn(this.ports), limits: Ms(this.entry.code, this.limitValues()) };
        this.checkErrors = (await this.codeCheck(t)).errors;
      } catch (t) {
        this.checkErrors = [String(t.message ?? t)];
      } finally {
        this.checking = !1;
      }
    }
  }
  renderPortRow(t, e, n, s) {
    var p;
    const o = this.entry.code, a = this.ports[t], r = (d) => this.changePort(t, n, d), c = t === "in" && e.invalid === "default", h = (d) => {
      const u = Ah(e.type, d);
      r({ default: u.ok ? u.value : d });
    };
    return v`<div class="prow port-row">
      <input type="text" class="pname ${s === "name" || s === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${e.name} @input=${(d) => r({ name: d.target.value.trim() })}
        @focus=${() => this.nameBefore = e.name} @change=${() => this.finishRename(t, n)} />
      <select aria-label=${l("Type")} .value=${e.type} @change=${(d) => r({ type: d.target.value })}>
        ${o.types.map((d) => v`<option value=${d} ?selected=${d === e.type}>${d}</option>`)}
      </select>
      ${t === "in" ? v`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${e.invalid ?? "skip"}
            @change=${(d) => r({ invalid: d.target.value })}>
            ${o.invalid.map((d) => {
      var u;
      return v`<option value=${d} ?selected=${d === (e.invalid ?? "skip")}>${((u = vi[d]) == null ? void 0 : u.call(vi)) ?? d}</option>`;
    })}
          </select>` : L}
      ${c ? v`<input type="text" class="pdef ${s === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${Oh(e.type, e.default)}
            @change=${(d) => h(d.target.value)} />` : L}
      <button type="button" title=${l("Move up")} ?disabled=${n === 0} @click=${() => this.setPorts(ca(this.ports, t, n, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${n === a.length - 1} @click=${() => this.setPorts(ca(this.ports, t, n, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts($h(this.ports, t, n))}>✕</button>
      <input type="text" class="pdesc" autocomplete="off" data-1p-ignore data-lpignore="true" aria-label=${l("Description")}
        placeholder=${l("Description (tooltip)")} .value=${e.desc ?? ""} @change=${(d) => r({ desc: d.target.value })} />
      ${s ? v`<div class="err">${((p = bi[s]) == null ? void 0 : p.call(bi)) ?? s}</div>` : L}
    </div>`;
  }
  renderPorts(t) {
    const e = this.entry.code, n = this.limitValues().ports || e.limits.ports, s = di(this.ports, e.reserved), o = this.ports[t];
    return v`<h3>${l(t === "in" ? "Inputs" : "Outputs")}</h3>
      ${o.map((a, r) => this.renderPortRow(t, a, r, s.get(`${t}:${r}`)))}
      ${o.length > n ? v`<div class="err">${l("At most {n}", { n })}</div>` : L}
      <button type="button" class="port-add" ?disabled=${o.length >= n} @click=${() => this.addPortTo(t, n)}>
        + ${l(t === "in" ? "Input" : "Output")}</button>
      ${o.length === n ? v`<div class="help">${l("At most {n}: raise the limit under Limits for more.", { n })}</div>` : L}`;
  }
  renderLimits() {
    const t = this.entry.code, e = this.limitValues(), n = ha(t, e), s = Object.keys(Ms(t, e)).length;
    return v`<details class="limits" ?open=${s > 0 || n.size > 0}>
      <summary>${l("Limits")}${s ? ` (${l("{n} changed", { n: s })})` : ""}</summary>
      ${Object.keys(t.limits).map((o) => {
      var r;
      const a = n.get(o);
      return v`<div class="row">
          <label>${((r = vn[o]) == null ? void 0 : r.call(vn)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${a ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${a ? v`<div class="err">${this.limitProblemText(o, a)}</div>` : L}
            <div class="help">${l("Default {value}", { value: t.limits[o] })} · ${Xi(t, o) ? l("no maximum") : l("max. {n}", { n: t.max[o] ?? "" })}</div>
          </div>
        </div>`;
    })}
      <button type="button" @click=${() => this.limits = Object.fromEntries(Object.entries(t.limits).map(([o, a]) => [o, String(a)]))}>${l("Reset to defaults")}</button>
    </details>`;
  }
  limitProblemText(t, e) {
    const n = this.entry.code;
    return e === "below" ? l("Must not be below the time per run") : e === "min" ? l("A whole number of at least {min}", { min: n.min[t] }) : l("{min} to {max}", { min: n.min[t], max: n.max[t] ?? "" });
  }
  renderCode() {
    const t = this.entry.code, e = this.codePolicy, n = this.limitValues(), s = Ti(this.code), o = Th(this.checkErrors ?? []), a = () => this.renderRoot.querySelector("yaac-code-editor");
    return v`
      ${e && !e.code ? v`<p class="warn">${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : L}
      ${e != null && e.imports ? v`<p class="warn">${l("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : L}
      <h3>${l("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((r) => r.line > 0)}
        @change=${(r) => {
      this.code = r.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${s > (n.chars || t.limits.chars) ? "err" : "help"}>${l("{n} of {max} characters", { n: s, max: n.chars || t.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? v`<span class="ok">${l("No problems found")}</span>` : L}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? l("Checking…") : l("Check")}</button>
      </div>
      ${o.length ? v`<ul class="code-errors">${o.map(
      (r) => v`<li class="err">${r.line ? v`<a href="#" @click=${(c) => {
        var h;
        c.preventDefault(), (h = a()) == null || h.goto(r.line);
      }}>${l("line {n}", { n: r.line })}</a>: ${Ut(r.text)}` : Ut(r.text)}</li>`
    )}</ul>` : L}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const t = this.entry.code, e = Ci(t, this.limitValues()), n = Object.entries(e).map(([s, o]) => {
      var a;
      return `${((a = vn[s]) == null ? void 0 : a.call(vn)) ?? s}: ${o} (${l("default")} ${t.limits[s]})`;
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
    var t;
    (t = this.renderRoot.querySelector(".card")) == null || t.focus();
  }
};
wo.styles = [pn, Eu];
let ct = wo;
yt([
  j({ attribute: !1 })
], ct.prototype, "block");
yt([
  j({ attribute: !1 })
], ct.prototype, "entry");
yt([
  j({ attribute: !1 })
], ct.prototype, "wired");
yt([
  j({ attribute: !1 })
], ct.prototype, "refNames");
yt([
  j({ attribute: !1 })
], ct.prototype, "states");
yt([
  j({ attribute: !1 })
], ct.prototype, "baseUrl");
yt([
  j({ attribute: !1 })
], ct.prototype, "idError");
yt([
  j({ attribute: !1 })
], ct.prototype, "liveInputs");
yt([
  j({ type: Boolean })
], ct.prototype, "typeActions");
yt([
  j({ attribute: !1 })
], ct.prototype, "codePolicy");
yt([
  j({ attribute: !1 })
], ct.prototype, "codeCheck");
yt([
  T()
], ct.prototype, "code");
yt([
  T()
], ct.prototype, "ports");
yt([
  T()
], ct.prototype, "limits");
yt([
  T()
], ct.prototype, "checkErrors");
yt([
  T()
], ct.prototype, "checking");
yt([
  T()
], ct.prototype, "confirmLimits");
yt([
  T()
], ct.prototype, "raw");
yt([
  T()
], ct.prototype, "comment");
yt([
  T()
], ct.prototype, "blockId");
yt([
  T()
], ct.prototype, "expose");
yt([
  T()
], ct.prototype, "hand");
yt([
  T()
], ct.prototype, "retain");
yt([
  T()
], ct.prototype, "hexDraft");
yt([
  T()
], ct.prototype, "copied");
yt([
  T()
], ct.prototype, "help");
Ht("yaac-block-dialog", ct);
var Ou = Object.defineProperty, Ee = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Ou(t, e, s), s;
};
const ko = class ko extends me {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.sheetsOn = {}, this.groups = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : t.key === "Enter" && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.sheetsOn = Object.fromEntries(oe(this.plan).map((t) => [t.id, ge(t)])), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: dn(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(ya(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled, sheetsOn: { ...this.sheetsOn } };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = ya(this.values), e = (n) => (s) => n(s.target.value);
    return v`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((n) => this.name = n)} />
            ${t.name ? v`<div class="err">${t.name}</div>` : L}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(ve)} .value=${this.group} .options=${this.groups}
              @change=${(n) => this.group = n.detail.value}></yaac-combo></div></div>
          <div class="row"><label>${l("Mode")}</label><div>
            <select .value=${this.mode} @change=${e((n) => this.mode = n)}>
              <option value="event" ?selected=${this.mode === "event"}>${l("Event")}</option>
              <option value="cycle" ?selected=${this.mode === "cycle"}>${l("Cycle")}</option>
            </select>
            <div class="help">${this.mode === "event" ? l("Evaluates only when an input changes or a timer block wakes up.") : l("Evaluates the whole plan at a fixed interval.")}</div></div></div>
          ${this.mode === "cycle" ? v`<div class="row"><label>${l("Cycle time")} <span class="unit">[ms]</span></label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" inputmode="numeric" class=${t.cycle_ms ? "bad" : ""} .value=${this.cycle}
                  @input=${e((n) => this.cycle = n)} />
                ${t.cycle_ms ? v`<div class="err">${t.cycle_ms}</div>` : L}</div></div>` : L}
          <div class="row"><label>${l("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(n) => this.enabled = n.target.checked} />${l("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? l("Takes effect on the next save.") : l("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
          <div class="row"><label>${l("Sheets")}</label><div>
            ${oe(this.plan).map(
      (n) => v`<label class="check"><input type="checkbox" .checked=${this.sheetsOn[n.id] !== !1}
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
ko.styles = pn;
let ee = ko;
Ee([
  j({ attribute: !1 })
], ee.prototype, "plan");
Ee([
  j({ type: Boolean })
], ee.prototype, "saved");
Ee([
  T()
], ee.prototype, "name");
Ee([
  T()
], ee.prototype, "mode");
Ee([
  T()
], ee.prototype, "cycle");
Ee([
  T()
], ee.prototype, "enabled");
Ee([
  T()
], ee.prototype, "group");
Ee([
  T()
], ee.prototype, "sheetsOn");
Ee([
  j({ attribute: !1 })
], ee.prototype, "groups");
Ht("yaac-plan-dialog", ee);
var _u = Object.defineProperty, us = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && _u(t, e, s), s;
};
const $o = class $o extends me {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(Gn)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((n) => this.picked.has(Gn(n))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const n = new Set(this.picked);
    e ? n.add(Gn(t)) : n.delete(Gn(t)), this.picked = n;
  }
  where(t) {
    const e = t.sheet_name || t.sheet;
    return t.plan_id === this.planId ? `${e} · ${t.block_id}` : `${t.plan_name} / ${e} · ${t.block_id}`;
  }
  render() {
    return v`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Rename reference")} @pointerdown=${(t) => t.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Rename reference")}</h2>
          <div class="sub">${this.from} → ${this.to}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="help">${l("These reference inputs use the old name. Rename the selected ones too (other plans are changed when you save):")}</div>
          ${this.links.map(
      (t) => v`<label class="check"><input type="checkbox" .checked=${this.picked.has(Gn(t))}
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
$o.styles = pn;
let je = $o;
us([
  j()
], je.prototype, "from");
us([
  j()
], je.prototype, "to");
us([
  j()
], je.prototype, "planId");
us([
  j({ attribute: !1 })
], je.prototype, "links");
us([
  T()
], je.prototype, "picked");
const Gn = (i) => `${i.plan_id}/${i.block_id}`;
Ht("yaac-ref-rename-dialog", je);
var Cu = Object.defineProperty, Zs = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Cu(t, e, s), s;
};
const bs = 140, xs = 30, So = class So extends me {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = up(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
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
    const t = $a(this.inputs, this.rows);
    Object.keys(t.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: t.signals }));
  }
  renderInput(t) {
    const e = this.rows[t.id] ?? { kind: "", raw: {} }, n = e.kind ? yl(e.kind, t.type, e.raw) : null, s = (n == null ? void 0 : n.errors) ?? {}, o = n && !Object.keys(s).length ? op(n.spec, t.type, fi(n.spec)) : null;
    return v`<div class="sig">
      <div class="head">
        <div class="name">${t.id} <span class="src">${t.source ? `(${t.source})` : ""} · ${t.type}</span></div>
        ${o ? v`<svg width=${bs} height=${xs} viewBox="0 0 ${bs} ${xs}" role="img"
              aria-label=${l("Preview over {span}", { span: nn(fi(n.spec)) })}>
              <title>${l("Preview over {span}", { span: nn(fi(n.spec)) })}</title>
              ${U`<rect width=${bs} height=${xs} rx="4"></rect><path d=${ap(o, bs, xs)}></path>`}</svg>` : L}
        <select aria-label=${l("Signal of {id}", { id: t.id })}
          @change=${(a) => this.setRow(t.id, fp(e, a.target.value, t.type))}>
          <option value="" ?selected=${!e.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${Xs(t.type).map((a) => v`<option value=${a} ?selected=${e.kind === a}>${ml(a)}</option>`)}
        </select>
      </div>
      ${e.kind ? v`<div class="fields">
            ${Object.entries(e.raw).map(([a, r]) => {
      const c = tp(a), h = c === "s" && typeof r == "string" ? Number(r.replace(",", ".")) : NaN;
      return v`<label class="field">
                <span>${ep(a)}${c ? v` <span class="hint">[${c}]</span>` : L}</span>
                ${typeof r == "boolean" ? v`<span class="check"><input type="checkbox" .checked=${r}
                      @change=${(p) => this.setField(t.id, a, p.target.checked)} />${l(r ? "on" : "off")}</span>` : v`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${s[a] ? "bad" : ""} .value=${r}
                      @input=${(p) => this.setField(t.id, a, p.target.value)} />`}
                ${s[a] ? v`<span class="err">${s[a]}</span>` : v`<span class="hint">${Number.isFinite(h) && h >= 60 ? nn(h) : ""}</span>`}
              </label>`;
    })}
          </div>` : L}
    </div>`;
  }
  render() {
    const t = Object.keys($a(this.inputs, this.rows).errors).length > 0;
    return v`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Test signals")} @pointerdown=${(e) => e.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Test signals")}</h2>
          <div class="sub">${l("Inputs follow a synthetic signal instead of their history")}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <p class="desc">${this.mode === "sim" ? l("In the simulation an input with a signal follows it over the simulated time, counted from the start of the simulation. Saved with the plan; the running plan ignores it.") : l("In the backtest an input with a signal uses it instead of its history, counted from the start of the range. Saved with the plan; the running plan ignores it.")}</p>
          ${this.inputs.length ? this.inputs.map((e) => this.renderInput(e)) : v`<p class="desc">${l("The plan has no number or on/off inputs.")}</p>`}
        </div>
        <footer>
          <button @click=${() => this.requestClose()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${t} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
      </div>`;
  }
};
So.styles = [
  pn,
  Ft`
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
let cn = So;
Zs([
  j({ attribute: !1 })
], cn.prototype, "inputs");
Zs([
  j({ attribute: !1 })
], cn.prototype, "signals");
Zs([
  j()
], cn.prototype, "mode");
Zs([
  T()
], cn.prototype, "rows");
Ht("yaac-signal-dialog", cn);
const Aa = 50;
function $n(i) {
  var e;
  const t = (e = i.sim) == null ? void 0 : e.scenarios;
  return Array.isArray(t) ? t.filter((n) => n && typeof n.name == "string") : [];
}
function Tu(i, t, e) {
  const n = { name: t, overrides: structuredClone(e) }, s = i.findIndex((o) => o.name === t);
  return s < 0 ? [...i, n] : i.map((o, a) => a === s ? n : o);
}
function Pu(i, t) {
  return i.filter((e) => e.name !== t);
}
function Nu(i) {
  const t = new Set(i.map((n) => n.name));
  let e = i.length + 1;
  for (; t.has(l("Scenario {n}", { n: e })); ) e++;
  return l("Scenario {n}", { n: e });
}
function Oa(i, t) {
  return t.trim() ? !i.some((e) => e.name === t) && i.length >= Aa ? l("At most {n} scenarios per plan", { n: Aa }) : "" : l("Enter a name");
}
function xl(i) {
  const t = i.overrides.length;
  if (!t) return l("No changes");
  const e = Math.max(...i.overrides.map((n) => Number(n.dt) || 0));
  return l("{n} changes within +{time}", { n: t, time: nn(e) });
}
function zu(i) {
  return i.overrides.map((t) => `+${nn(t.dt)}  ${_a[t.kind] ? l(_a[t.kind]) : t.kind} ${t.key}${t.kind === "release" ? "" : ` = ${JSON.stringify(t.value)}`}`);
}
const _a = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal"
};
function xi(i, t) {
  return t && $n(i).some((e) => e.name === t) ? t : "";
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
var Ru = Object.defineProperty, ho = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Ru(t, e, s), s;
};
const Mo = class Mo extends me {
  constructor() {
    super(...arguments), this.scenarios = [], this.canSave = !1, this.name = "", this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = Nu(this.scenarios), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  save() {
    const t = this.name.trim();
    !this.canSave || Oa(this.scenarios, t) || this.dispatchEvent(new CustomEvent("save", { detail: { name: t } }));
  }
  render() {
    const t = this.name.trim(), e = Oa(this.scenarios, t), n = this.scenarios.some((s) => s.name === t);
    return v`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Scenarios")} @pointerdown=${(s) => s.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Scenarios")}</h2>
          <div class="sub">${l("Hand changes a simulation or backtest applies at their time after the start")}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <h3>${l("Save the simulation as a scenario")}</h3>
          ${this.canSave ? v`<div class="save">
                  <input type="text" .value=${this.name} aria-label=${l("Name")} class=${e ? "bad" : ""}
                    @input=${(s) => this.name = s.target.value}
                    @keydown=${(s) => {
      s.key === "Enter" && (s.preventDefault(), this.save());
    }} />
                  <button class="primary" ?disabled=${!!e} @click=${() => this.save()}>${l(n ? "Replace" : "Save")}</button>
                </div>
                ${e ? v`<div class="err">${e}</div>` : ""}
                <div class="help">${l("Takes the hand changes of the running simulation (inputs, forces, parameters, signals) with their time since the start. Save the plan to keep the scenario.")}</div>` : v`<div class="help">${l("Start a simulation and change inputs, forces or parameters by hand to record a scenario.")}</div>`}
          <h3>${l("Scenarios of the plan")}</h3>
          ${this.scenarios.length ? this.scenarios.map(
      (s) => v`<div class="item" title=${zu(s).join(`
`)}>
                  <div class="what"><b>${s.name}</b><span>${xl(s)}</span></div>
                  <button title=${l("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: s.name } }))}>${l("Delete")}</button>
                </div>`
    ) : v`<div class="help">${l("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
Mo.styles = [
  pn,
  Ft`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `
];
let Nn = Mo;
ho([
  j({ attribute: !1 })
], Nn.prototype, "scenarios");
ho([
  j({ type: Boolean })
], Nn.prototype, "canSave");
ho([
  T()
], Nn.prototype, "name");
Ht("yaac-scenario-dialog", Nn);
function pe(i) {
  return Array.isArray(i) ? `[${i.map(pe).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((t) => i[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${pe(i[t])}`).join(",")}}` : JSON.stringify(i);
}
const Ca = /* @__PURE__ */ new Set(["x", "y", "sheet"]), Lu = ["name", "group", "mode", "cycle_ms", "sheets"];
function Ta(i, t) {
  return Object.fromEntries(Object.entries(i).filter(([e]) => !t.has(e)));
}
const Pa = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}${i.delay ? "~" : ""}`;
function Du(i, t) {
  const e = new Map(i.blocks.map((g) => [g.id, g])), n = new Map(t.blocks.map((g) => [g.id, g])), s = [...n.keys()].filter((g) => !e.has(g)), o = [...e.keys()].filter((g) => !n.has(g)), a = [], r = [];
  for (const [g, b] of e) {
    const x = n.get(g);
    x && (pe(Ta(b, Ca)) !== pe(Ta(x, Ca)) ? a.push(g) : pe(b) !== pe(x) && r.push(g));
  }
  const c = new Map(i.wires.map((g) => [Pa(g), g])), h = new Map(t.wires.map((g) => [Pa(g), g])), p = [...h.keys()].filter((g) => !c.has(g)).length, d = [...c.keys()].filter((g) => !h.has(g)).length, u = [...c].filter(([g, b]) => h.has(g) && pe(b) !== pe(h.get(g))).length, m = Lu.filter((g) => pe(i[g] ?? (g === "group" ? "" : null)) !== pe(t[g] ?? (g === "group" ? "" : null))), y = s.length + o.length + a.length + p + d + m.length, f = r.length + u;
  return {
    blocksAdded: s,
    blocksRemoved: o,
    blocksChanged: a,
    blocksMoved: r,
    wiresAdded: p,
    wiresRemoved: d,
    wiresRerouted: u,
    settings: m,
    layoutOnly: !y && f > 0,
    same: !y && !f
  };
}
function Iu(i) {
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
function ju(i) {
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
function Hu(i) {
  return i < 1e3 ? `${i} B` : i < 1e6 ? `${(i / 1e3).toFixed(i < 1e4 ? 1 : 0)} kB` : `${(i / 1e6).toFixed(1)} MB`;
}
var Uu = Object.defineProperty, jn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Uu(t, e, s), s;
};
function Us(i) {
  return i ? new Date(i * 1e3).toLocaleString(Xl(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const Eo = class Eo extends me {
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
    const e = ju(t.kind);
    return v`${e || "—"}${t.restored_from !== void 0 ? v` <span class="tag">${l("from revision {rev}", { rev: t.restored_from })}</span>` : L}
      ${t.note ? v`<div class="note">${t.note}</div>` : L}`;
  }
  row(t) {
    return v`<tr class=${this.viewing === t.rev ? "on" : ""}>
      <td class="num">${t.rev}</td>
      <td>${Us(t.ts)}</td>
      <td>${t.user ?? "—"}</td>
      <td class="what">${this.what(t)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: t.summary.blocks, w: t.summary.wires, s: t.summary.sheets })}>
        ${t.summary.blocks} / ${t.summary.wires}</td>
      <td class="num">${Hu(t.size)}</td>
      <td class="act">
        <button @click=${() => this.emit("show", t.rev)}>${l("Show")}</button>
        <button @click=${() => this.emit("restore", t.rev)}>${l("Restore")}</button>
      </td>
    </tr>`;
  }
  render() {
    const t = this.data, e = t == null ? void 0 : t.current;
    return v`
      <div class="card wide" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Versions")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Versions")}</h2><div class="sub">${this.planName || this.planId}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          ${this.error ? v`<div class="err">${this.error}</div>` : t ? v`<table>
                  <thead><tr><th>${l("Rev.")}</th><th>${l("Time")}</th><th>${l("User")}</th><th>${l("Type of change")}</th>
                    <th title=${l("Blocks / wires")}>${l("Blocks / wires")}</th><th>${l("Size")}</th><th></th></tr></thead>
                  <tbody>
                    ${e ? v`<tr class="cur"><td class="num">${e.rev}</td><td>${Us(e.ts)}</td><td>${e.user ?? "—"}</td>
                          <td class="what">${this.what(e)}</td><td></td><td></td><td class="act"><span class="tag">${l("current")}</span></td></tr>` : L}
                    ${t.revisions.map((n) => this.row(n))}
                  </tbody>
                </table>
                ${t.revisions.length ? L : v`<p class="desc">${l("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${l("Restoring saves the old version as a new revision, so it can be undone.")}</p>` : v`<p class="desc">${l("Loading…")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
Eo.styles = [
  pn,
  Ft`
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
let $e = Eo;
jn([
  j({ attribute: !1 })
], $e.prototype, "api");
jn([
  j()
], $e.prototype, "planId");
jn([
  j()
], $e.prototype, "planName");
jn([
  j({ type: Number })
], $e.prototype, "viewing");
jn([
  T()
], $e.prototype, "data");
jn([
  T()
], $e.prototype, "error");
Ht("yaac-history-dialog", $e);
function Ys(i, t) {
  const e = i.filter((s) => s.type === mt).map((s) => ({ id: s.id, r: te(s, Z(t, s)) })).sort((s, o) => s.r.w * s.r.h - o.r.w * o.r.h), n = /* @__PURE__ */ new Map();
  for (const s of i) {
    const o = te(s, Z(t, s)), a = e.find((r) => r.id !== s.id && Gi(r.r, o));
    a && n.set(s.id, a.id);
  }
  return n;
}
function Cn(i, t, e) {
  const n = [...e].map((o) => i.find((a) => a.id === o && a.type === mt)).filter((o) => !!o).map((o) => ({ id: o.id, r: te(o, Z(t, o)) })), s = /* @__PURE__ */ new Set();
  for (const o of i) {
    const a = te(o, Z(t, o));
    n.some((r) => r.id !== o.id && Gi(r.r, a)) && s.add(o.id);
  }
  return s;
}
const Jn = (i) => i.type === mt && i.params.collapsed === !0;
function wl(i, t, e, n) {
  return {
    type: `${mt}:${i.id}`,
    category: "area",
    symbol: "",
    color: Wu,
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
const Wu = "#78909c", Na = (i) => (i.comment ?? "").split(/\r?\n/)[0].trim();
function za(i, t, e, n) {
  return t.filter((s) => n.test(s.type) && e.get(s.id) === i.id).sort((s, o) => s.y - o.y || s.x - o.x);
}
const Sn = (i, t, e) => `${i}|${t}|${e}`;
function Vu(i, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, n = i.filter(Jn);
  if (!n.length) return e;
  e.hidden = Cn(i, t, n.map((o) => o.id));
  const s = Ys(i, t);
  for (const o of n) {
    if (e.hidden.has(o.id)) continue;
    const a = za(o, i, s, De), r = za(o, i, s, Ie), c = (x) => String(x.params.name ?? "") || x.id, h = (x) => Math.max(0, ...x.map((k) => c(k).length)), p = as(o.params), d = Math.max(p.w, Ai + 40, dt((h(a) + h(r)) * 7 + 40, A), dt(Na(o).length * 7 + 50, A)), u = Xt + Math.max(a.length, r.length, 1) * It, m = (x) => Xt + x * It + It / 2, y = [
      ...a.map((x, k) => ({ name: x.id, dir: "in", x: 0, y: m(k) })),
      ...r.map((x, k) => ({ name: x.id, dir: "out", x: d, y: m(k) }))
    ], f = Object.fromEntries([...a, ...r].map((x) => [x.id, c(x)])), g = (x) => {
      var k;
      return ((k = Z(t, x)) == null ? void 0 : k.inputs.IN) ?? "REAL";
    }, b = wl(
      o,
      a.map((x) => ({ name: x.id, type: g(x) })),
      r.map((x) => ({ name: x.id, type: g(x) })),
      { w: d, h: u, ports: y, labels: f, collapsed: !0, area: p }
    );
    b.symbol = Na(o), e.stand.set(o.id, { block: { id: o.id, type: b.type, x: o.x, y: o.y, params: {} }, entry: b });
    for (const x of a)
      e.shown.set(Sn(x.id, "IN", "in"), { id: o.id, port: x.id }), e.real.set(Sn(o.id, x.id, "in"), { id: x.id, port: "IN" });
    for (const x of r)
      e.shown.set(Sn(x.id, "OUT", "out"), { id: o.id, port: x.id }), e.real.set(Sn(o.id, x.id, "out"), { id: x.id, port: "OUT" });
  }
  return e;
}
function Fu(i, t, e, n) {
  const s = (c, h) => e.filter((p) => c.test(p.type)).flatMap((p) => {
    const d = Ot(p, Z(n, p)).find((u) => u.dir === h);
    return d ? [{ name: p.id, dir: h, x: h === "in" ? 0 : t.width, y: d.y - i.y, type: Z(n, p).inputs.IN }] : [];
  }).sort((p, d) => p.y - d.y), o = s(De, "in"), a = s(Ie, "out"), r = wl(i, o, a, {
    w: t.width,
    h: t.height,
    ports: [...o, ...a].map(({ name: c, dir: h, x: p, y: d }) => ({ name: c, dir: h, x: p, y: d }))
  });
  return { block: { id: i.id, type: r.type, x: i.x, y: i.y, params: {} }, entry: r };
}
const qu = /^(IN_|OUT_|REF_|NET_)|^FORECAST$/, kl = /^[A-Za-z0-9_]+$/, Ba = 2 * A, $l = (i) => De.test(i.type) || Ie.test(i.type), ji = (i, t) => i.y - t.y || i.x - t.x;
function Ra(i, t) {
  const e = i.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", n = new Set(t);
  if (!n.has(e)) return e;
  let s = 2;
  for (; n.has(`${e}_${s}`); ) s++;
  return `${e}_${s}`;
}
function Sl(i, t, e, n) {
  const s = [];
  for (const o of i)
    qu.test(o.type) ? s.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !n.has(o.id) && Object.keys(o.expose ?? {}).length ? s.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !n.has(o.id) && Object.keys(o.hand ?? {}).length && s.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && s.push(l("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const a = o.map((c) => String(c.params.name ?? "").trim());
    a.some((c) => !c) && s.push(l("Every area connection needs a name"));
    const r = [...new Set(a.filter((c, h) => c && a.indexOf(c) !== h))];
    r.length && s.push(l("Connection names used twice: {names}", { names: r.join(", ") }));
  }
  return s;
}
function La(i, t, e) {
  const n = structuredClone(i);
  return delete n.sheet, delete n.expose, delete n.hand, n.x += t, n.y += e, n;
}
function Ku(i, t, e) {
  const n = structuredClone(i);
  return n.x != null && (n.x += t), n.xa != null && (n.xa += t), n.xb != null && (n.xb += t), n.y != null && (n.y += e), n;
}
function Da(i, t, e) {
  var x;
  const n = i.block(t);
  if ((n == null ? void 0 : n.type) !== mt) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const s = i.plan.blocks, o = Cn(s, i.catalog, [t]), a = Ys(s, i.catalog), r = s.filter((k) => a.get(k.id) === t && $l(k)), c = r.filter((k) => De.test(k.type)).sort(ji), h = r.filter((k) => Ie.test(k.type)).sort(ji), p = new Set(r.map((k) => k.id)), d = s.filter((k) => o.has(k.id)), u = Sl(d, c, h, p), m = new Set(c.map((k) => k.id)), y = new Set(h.map((k) => k.id));
  for (const k of i.plan.wires) {
    const S = o.has(k.from[0]), w = o.has(k.to[0]);
    S !== w && (w && !(m.has(k.to[0]) && k.to[1] === "IN") && u.push(l("Wire {from} → {to} enters the area outside its connections", { from: k.from.join("."), to: k.to.join(".") })), S && !(y.has(k.from[0]) && k.from[1] === "OUT") && u.push(l("Wire {from} → {to} leaves the area outside its connections", { from: k.from.join("."), to: k.to.join(".") })));
  }
  e.name.trim() || u.push(l("Name missing")), kl.test(e.id) || u.push(l("Id: only letters, digits and _"));
  const f = Ba - Math.round(n.x / A) * A, g = Ba - Math.round(n.y / A) * A;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((x = e.desc) == null ? void 0 : x.trim()) ?? "",
    rev: 0,
    inputs: c.map((k) => k.id),
    outputs: h.map((k) => k.id),
    blocks: [La(n, f, g), ...d.map((k) => La(k, f, g))],
    wires: i.plan.wires.filter((k) => o.has(k.from[0]) && o.has(k.to[0])).map((k) => Ku(k, f, g))
  }, problems: u };
}
function Gu(i, t, e) {
  var m, y, f, g;
  const n = i.block(t), s = Cn(i.plan.blocks, i.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...s]), a = i.newId(on(e.id)), r = { id: a, type: on(e.id), x: n.x, y: n.y, params: {} }, c = [];
  for (const b of e.inputs) (y = (m = i.block(b)) == null ? void 0 : m.neg) != null && y.includes("IN") && c.push(b);
  c.length && (r.neg = c);
  for (const b of e.outputs) {
    const x = i.block(b);
    (f = x == null ? void 0 : x.expose) != null && f.OUT && ((r.expose ?? (r.expose = {}))[b] = structuredClone(x.expose.OUT)), (g = x == null ? void 0 : x.hand) != null && g.OUT && ((r.hand ?? (r.hand = {}))[b] = structuredClone(x.hand.OUT));
  }
  n.sheet && (r.sheet = n.sheet);
  const h = new Set(e.inputs), p = new Set(e.outputs), d = [];
  for (const b of i.plan.wires) {
    const x = o.has(b.from[0]), k = o.has(b.to[0]);
    x !== k && (k && h.has(b.to[0]) && d.push({ from: b.from, to: [a, b.to[0]], ...b.delay ? { delay: !0 } : {} }), x && p.has(b.from[0]) && d.push({ from: [a, b.from[0]], to: b.to, ...b.delay ? { delay: !0 } : {} }));
  }
  const u = i.plan.blocks.filter((b) => o.has(b.id)).map((b) => b.id);
  return { cmd: new xn([new Xr(u), new Ds([r], d)], l("Replace area with block")), id: a };
}
const Xu = (i) => `${He}${i}`;
function Ml(i) {
  const t = kr(Xu(i.id), i.name);
  return t.rev = i.rev, t.blocks = structuredClone(i.blocks), t.wires = structuredClone(i.wires), t;
}
function Ju(i, t, e) {
  const n = Ml(i), s = /* @__PURE__ */ new Set();
  for (const o of n.blocks)
    i.inputs.includes(o.id) && (e.has(o.id) ? s.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: n, fed: s };
}
function Zu(i, t, e) {
  const n = i.blocks.map((y) => {
    const f = structuredClone(y);
    return delete f.sheet, f;
  }), s = Ys(n, t), o = n.filter((y) => y.type === mt && !s.has(y.id)), a = o.length === 1 ? o[0].id : void 0, r = n.filter((y) => $l(y) && (!s.has(y.id) || s.get(y.id) === a)), c = (y, f) => {
    const g = new Set(f.map((x) => x.id)), b = y.filter((x) => g.has(x));
    return [...b, ...f.filter((x) => !b.includes(x.id)).sort(ji).map((x) => x.id)];
  }, h = r.filter((y) => De.test(y.type)), p = r.filter((y) => Ie.test(y.type)), d = new Set(r.map((y) => y.id)), u = Sl(n, h, p, d);
  n.some((y) => y.type === on(e.id)) && u.push(l("A block type cannot contain itself"));
  for (const y of n)
    d.has(y.id) && (delete y.expose, delete y.hand);
  return { type: {
    id: e.id,
    name: i.name.trim() || e.name,
    desc: e.desc ?? "",
    rev: e.rev,
    inputs: c(e.inputs, h),
    outputs: c(e.outputs, p),
    blocks: n,
    wires: structuredClone(i.wires)
  }, problems: u };
}
function Yu(i, t) {
  return [
    ...Object.entries(i.plans).map(([n, s]) => `• ${l("Plan")} ${t(n)}: ${s[0] ?? ""}`),
    ...Object.entries(i.types).map(([n, s]) => `• ${l("Block type")} ${n}: ${s[0] ?? ""}`)
  ].join(`
`);
}
var Qu = Object.defineProperty, ae = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Qu(t, e, s), s;
};
const Ao = class Ao extends me {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || Ra(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : kl.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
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
    return v`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${s} @pointerdown=${(o) => o.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${s}</h2>${n ? L : v`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = Ra(this.name, this.taken));
    }} />
            <div class="help">${l("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${n ? v`<div class="row"><label>${l("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? v`<div class="err">${t}</div>` : v`<div class="help">${l("Cannot be changed later.")}</div>`}</div></div>` : L}
          <div class="row"><label>${l("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${n ? v`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${l("Replace the area with the new block")}</label>
                <div class="help">${l("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? v`<div class="row"><label>${l("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : L}
          ${e.length ? v`<div class="err">${e.map((o) => v`<div>• ${o}</div>`)}</div>` : L}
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
Ao.styles = pn;
let Vt = Ao;
ae([
  j()
], Vt.prototype, "mode");
ae([
  j()
], Vt.prototype, "typeId");
ae([
  j()
], Vt.prototype, "typeName");
ae([
  j()
], Vt.prototype, "desc");
ae([
  j({ attribute: !1 })
], Vt.prototype, "taken");
ae([
  j({ attribute: !1 })
], Vt.prototype, "problems");
ae([
  j({ attribute: !1 })
], Vt.prototype, "usedBy");
ae([
  T()
], Vt.prototype, "name");
ae([
  T()
], Vt.prototype, "newId");
ae([
  T()
], Vt.prototype, "text");
ae([
  T()
], Vt.prototype, "replace");
Ht("yaac-type-dialog", Vt);
function El(i, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(i.plan.blocks.filter((n) => e.has(n.id))),
    wires: structuredClone(i.plan.wires.filter((n) => e.has(n.from[0]) && e.has(n.to[0])))
  };
}
function tf(i) {
  try {
    const t = JSON.parse(i);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? { ...t, blocks: Ji(t.blocks) } : null;
  } catch {
    return null;
  }
}
function Ia(i, t, e, n) {
  const s = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), a = t.blocks.filter((h) => i.catalog.has(h.type)).map((h) => {
    const p = i.newId(h.type, s);
    return s.add(p), o.set(h.id, p), { ...structuredClone(h), id: p, x: h.x + e, y: h.y + n };
  }), r = t.wires.filter((h) => o.has(h.from[0]) && o.has(h.to[0])).map((h) => ({ ...h, from: [o.get(h.from[0]), h.from[1]], to: [o.get(h.to[0]), h.to[1]] }));
  Vh(a);
  const c = new Ds(a, r);
  return c.label = l("Paste"), c;
}
function ef(i, t, e, n) {
  const s = El(i, t), o = Math.min(...s.blocks.map((r) => r.x)), a = Math.min(...s.blocks.map((r) => r.y));
  for (const r of s.blocks)
    r.x -= o, r.y -= a, delete r.sheet, delete r.hand;
  return { id: n, name: e.trim(), blocks: s.blocks, wires: s.wires };
}
function nf(i, t) {
  const e = `snip_${i.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, n = new Set(t);
  let s = e;
  for (let o = 2; n.has(s); o++) s = `${e}_${o}`;
  return s;
}
const ja = 1600, sf = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0, centre: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0, centre: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0, centre: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0, centre: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], of = 2, af = A, rf = 2 * A, wi = 4, Ha = 5 * A, lf = 2, cf = [1, 3 / 4, 9 / 16], hf = 1.25, df = 3, pf = 6, uf = 2 * A, ff = 26, mf = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), Hi = /^(OUT_|REF_OUT_|AREA_OUT_)/;
function Ua(i, t, e, n, s = /* @__PURE__ */ new Set(), o = af) {
  var Ue, fs, Un;
  const a = new Map(i.map(($) => [$.id, $])), r = ($) => {
    const O = a.get($);
    return jt(Z(e.catalog, O), O.params, O.comment);
  }, c = new Map(i.map(($) => [$.id, Tr($, r($.id).w)])), h = ($) => c.get($).ext, p = ($) => Object.keys(Jt(Z(e.catalog, a.get($)), a.get($).params)), d = new Map(
    i.map(($) => {
      const O = new Set(p($.id).filter((I) => !s.has(`${$.id}.${I}`)));
      return [$.id, nd($, Z(e.catalog, $), O)];
    })
  ), u = ($) => Math.max(h($), d.get($)), m = new Map(i.map(($) => [$.id, []])), y = new Map(i.map(($) => [$.id, []]));
  for (const $ of t)
    $.from[0] !== $.to[0] && ((Ue = m.get($.to[0])) == null || Ue.push($), (fs = y.get($.from[0])) == null || fs.push($));
  for (const [$, O] of m) {
    const I = p($);
    O.sort((F, R) => I.indexOf(F.to[1]) - I.indexOf(R.to[1]));
  }
  const f = ($) => !m.get($).length, g = ($) => new Set(m.get($).filter((O) => f(O.from[0])).map((O) => O.from[0])), b = ($) => new Set(y.get($).map((O) => O.to[0])), x = ($, O) => {
    const I = /* @__PURE__ */ new Set([$]), F = [$];
    for (; F.length; )
      for (const R of b(F.pop())) {
        if (R === O) return !0;
        I.has(R) || I.add(R) && F.push(R);
      }
    return !1;
  }, k = new Set(i.filter(($) => g($.id).size >= wi).map(($) => $.id)), S = ($, O) => $ !== O && k.has(O) && !x($, O) && !x(O, $), w = new Set([...k].filter(($) => [...g($)].some((O) => [...b(O)].some((I) => S($, I))))), P = new Map(i.map(($) => [$.id, []])), B = /* @__PURE__ */ new Map(), M = ($) => {
    B.set($, 1);
    for (const O of y.get($)) {
      const I = O.to[0];
      B.get(I) !== 1 && (P.get($).includes(I) || P.get($).push(I), B.has(I) || M(I));
    }
    B.set($, 2);
  }, H = [...i].sort(($, O) => $.y - O.y || $.x - O.x);
  H.forEach(($) => f($.id) && !B.has($.id) && M($.id)), H.forEach(($) => !B.has($.id) && M($.id));
  const X = new Map(i.map(($) => [$.id, /* @__PURE__ */ new Set()]));
  for (const [$, O] of P) for (const I of O) X.get(I).add($);
  const it = /* @__PURE__ */ new Map(), Mt = /* @__PURE__ */ new Map(), kt = /* @__PURE__ */ new Map();
  let E = 0;
  const _ = ($, O) => {
    it.set($, O);
    let I = m.get($).filter((J) => X.get($).has(J.from[0]));
    const F = I.filter((J) => !it.has(J.from[0]) && !(w.has($) && f(J.from[0]))), R = (J) => !(n.skipControl && mf.has(J.to[1]));
    let D = F.find((J) => R(J) && !f(J.from[0])) ?? F.find(R) ?? F.find((J) => !f(J.from[0]));
    D && new Set(F.slice(0, F.indexOf(D)).map((J) => J.from[0])).size >= of && (D = F.find(R) ?? D), D && (Mt.set($, D), _(D.from[0], O)), w.has($) && (I = [...I.filter((J) => b(J.from[0]).size < 2), ...I.filter((J) => b(J.from[0]).size >= 2)]);
    for (const J of I)
      it.has(J.from[0]) || (kt.set(J.from[0], $), _(J.from[0], E++));
  }, C = H.filter(($) => Hi.test($.type) || !y.get($.id).length && !f($.id));
  for (const $ of C) it.has($.id) || _($.id, E++);
  for (const $ of H) it.has($.id) || _($.id, E++);
  const z = ($) => new Set(m.get($).filter((O) => f(O.from[0])).map((O) => O.from.join("."))).size, q = [], Q = /* @__PURE__ */ new Set(), gt = ($) => {
    Q.add($), P.get($).forEach((O) => !Q.has(O) && gt(O)), q.push($);
  };
  H.forEach(($) => !Q.has($.id) && gt($.id)), q.reverse();
  const nt = /* @__PURE__ */ new Map();
  if ((n.fold ?? 1) > 1) {
    for (const $ of [...kt.keys()].filter(f).sort((O, I) => it.get(O) - it.get(I))) {
      const O = kt.get($);
      nt.set(O, [...nt.get(O) ?? [], $]);
    }
    for (const [$, O] of nt) (O.length < wi || w.has($)) && nt.delete($);
  }
  const $t = /* @__PURE__ */ new Map();
  if (n.centre)
    for (let $ = 0; $ < E; $++) {
      const O = q.find((I) => it.get(I) === $ && !f(I));
      O && z(O) >= wi && !nt.has(O) && !w.has(O) && $t.set($, O);
    }
  const vt = new Set($t.values()), qt = ($) => {
    const O = z($), I = vt.has($) ? Math.ceil((O - 1) / 2) : O - 1;
    return I >= 3 ? (I - 1) * A + Ha : 0;
  }, Lt = ($, O) => Math.ceil((r($).w + Math.max(n.gap, h($) + u(O) + 30, qt(O) + (nt.has(O) ? h($) : 0))) / A) * A, pt = ($) => Hi.test(a.get($).type) && !f($), _t = [], wt = /* @__PURE__ */ new Map(), ut = ($) => {
    const O = wt.get($);
    return O.run.get($).back + O.col.get($) * O.run.get($).cs;
  }, St = /* @__PURE__ */ new Map();
  for (const [$, O] of nt) {
    const I = (Un = Mt.get($)) == null ? void 0 : Un.from[0], F = I !== void 0 && f(I) && it.get(I) === it.get($) ? [I] : [], R = [...F, ...O], D = [], J = (V) => `${r(V).w}x${r(V).h}`;
    for (const V of n.runs ? R : [])
      D.length && J(D[D.length - 1][0]) === J(V) ? D[D.length - 1].push(V) : D.push([V]);
    for (let V = 0; V < D.length && D.length > 1; )
      D[V].length >= df ? V++ : V ? D.splice(V - 1, 2, [...D[V - 1], ...D[V]]) : D.splice(0, 2, [...D[0], ...D[1]]);
    D.length || D.push(R);
    const ot = { to: $, col: /* @__PURE__ */ new Map(), run: /* @__PURE__ */ new Map(), right: 0 };
    _t.push(ot);
    let ht = 0;
    for (const V of D) {
      const bt = Math.min(n.fold, Math.max(D.length > 1 ? Math.min(2, V.length) : 1, Math.floor(V.length / 2))), We = Math.max(...V.map(u)) + Math.max(...V.map((ft) => r(ft).w + h(ft))), Ae = (ft) => Math.max(n.gap, h(ft) + u($) + 30, Math.max(Ha, qt($) - ht * A) + h(ft)), le = { cs: Math.ceil((We + uf) / A) * A, back: Math.ceil(Math.max(...V.map((ft) => r(ft).w + Ae(ft))) / A) * A, right: 0 }, Ve = V.filter((ft) => !F.includes(ft));
      for (const ft of V) {
        const ne = Ve.indexOf(ft);
        ot.col.set(ft, ne < 0 ? 0 : n.farFirst ? bt - 1 - ne % bt : (ne + V.length - Ve.length) % bt), ot.run.set(ft, le), wt.set(ft, ot);
      }
      ht += V.length;
    }
    St.set($, Math.ceil(Math.max(...R.map((V) => ut(V) + u(V))) / A) * A);
  }
  const At = ($, O) => {
    var I;
    return ((I = wt.get($)) == null ? void 0 : I.to) === O ? ut($) : Lt($, O);
  }, re = ($) => {
    const O = new Map(i.map((R) => [R.id, 0]));
    for (const R of _t) {
      const D = Math.max(...[...R.col.keys()].map(ut));
      for (const J of R.col.keys()) O.set(J, D - ut(J));
    }
    const I = () => {
      for (const R of q)
        for (const D of P.get(R))
          $.has(`${R}>${D}`) || O.set(D, Math.max(O.get(D), O.get(R) + Math.max(At(R, D), f(R) ? 0 : St.get(D) ?? 0)));
    };
    I();
    for (let R = 0; !n.ragged && R < 8; R++) {
      const D = [...new Set(O.values())].sort((ot, ht) => ot - ht), J = /* @__PURE__ */ new Map();
      for (let ot = D.length - 1; ot >= 0; ot--) J.set(D[ot], ot + 1 < D.length && D[ot + 1] - D[ot] <= rf ? J.get(D[ot + 1]) : D[ot]);
      if (D.every((ot) => J.get(ot) === ot)) break;
      for (const [ot, ht] of O) O.set(ot, J.get(ht));
      I();
    }
    const F = Math.ceil(Math.max(0, ...i.filter((R) => !pt(R.id)).map((R) => O.get(R.id) + r(R.id).w + n.gap)) / A) * A;
    for (const R of i) pt(R.id) && O.set(R.id, Math.max(O.get(R.id), F));
    return { x: O, width: Math.max(0, ...i.map((R) => O.get(R.id) + r(R.id).w)) };
  };
  let G = re(/* @__PURE__ */ new Set());
  if (n.wrap && !nt.size && G.width > ja) {
    const $ = (F, R) => {
      for (const D of X.get(F)) R.has(D) || (R.add(D), $(D, R));
      return R;
    }, O = /* @__PURE__ */ new Map();
    for (let F = 0; F < E; F++) {
      const R = /* @__PURE__ */ new Set();
      for (const ot of i) it.get(ot.id) === F && $(ot.id, R);
      const D = /* @__PURE__ */ new Set([F, ...[...R].filter((ot) => !f(ot)).map((ot) => it.get(ot))]), J = [];
      for (const [ot, ht] of P) for (const V of ht) D.has(it.get(ot)) && !D.has(it.get(V)) && J.push(`${ot}>${V}`);
      J.length && O.set([...D].sort().join(","), J);
    }
    const I = /* @__PURE__ */ new Set();
    for (let F = 0; F < 6 && G.width > ja; F++) {
      let R = null;
      for (const D of O.values()) {
        if (D.every((ht) => I.has(ht))) continue;
        const J = /* @__PURE__ */ new Set([...I, ...D]);
        if (i.some((ht) => X.get(ht.id).size && [...X.get(ht.id)].every((V) => J.has(`${V}>${ht.id}`)))) continue;
        const ot = re(J);
        (!R || ot.width < R.c.width) && (R = { links: D, c: ot });
      }
      if (!R || R.c.width > G.width * 0.9) break;
      R.links.forEach((D) => I.add(D)), G = R.c;
    }
  }
  const W = G.x;
  for (const $ of _t) {
    const O = [...$.col.keys()], I = (F) => W.get($.to) - ut(F);
    if (O.every((F) => I(F) >= W.get(F) && P.get(F).every((R) => I(F) + At(F, R) <= W.get(R)))) for (const F of O) W.set(F, I(F));
    for (const F of O) {
      const R = $.run.get(F);
      R.right = Math.max(R.right, W.get(F) + r(F).w + h(F));
    }
    $.right = Math.max(...O.map((F) => $.run.get(F).right));
  }
  const et = ($, O, I) => {
    var F;
    return ((F = Ot({ ...a.get($), x: 0, y: 0 }, Z(e.catalog, a.get($))).find((R) => R.dir === O && R.name === I)) == null ? void 0 : F.y) ?? 0;
  }, Nt = ($) => {
    const O = new Set(y.get($).map((I) => I.from[1]));
    return Ot({ ...a.get($), x: 0, y: 0 }, Z(e.catalog, a.get($))).filter((I) => I.dir === "out" && O.has(I.name)).map((I) => I.y).sort((I, F) => I - F);
  }, lt = ($) => {
    const O = /* @__PURE__ */ new Map(), I = [], F = /* @__PURE__ */ new Map(), R = /* @__PURE__ */ new Map(), D = (ht, V) => {
      const bt = Mt.get(ht), We = p(ht), Ae = Math.min(...m.get(ht).filter((le) => le.from[0] === V).map((le) => We.indexOf(le.to[1])));
      return bt && O.has(ht) && Ae > We.indexOf(bt.to[1]) ? O.get(ht).y + et(ht, "in", bt.to[1]) : -1 / 0;
    };
    let J = 0, ot = -1 / 0;
    for (let ht = 0; ht < E; ht++) {
      const V = q.filter((N) => it.get(N) === ht);
      if (!V.length) continue;
      const bt = /* @__PURE__ */ new Map();
      for (const N of V) {
        const K = Mt.get(N);
        bt.set(N, K && bt.has(K.from[0]) ? bt.get(K.from[0]) + et(K.from[0], "out", K.from[1]) - et(N, "in", K.to[1]) : 0);
      }
      for (const N of V) {
        let K = 0;
        for (const Tt of m.get(N)) {
          const zt = Tt.from[0];
          if (Tt === Mt.get(N) || !bt.has(zt) || zt === N) continue;
          const ms = W.get(zt) + r(zt).w, ys = W.get(N), Vn = V.filter((se) => se !== zt && se !== N && W.get(se) < ys && W.get(se) + r(se).w > ms);
          if (!Vn.length) continue;
          const Qs = bt.get(N) + et(N, "in", Tt.to[1]), Dl = Vn.map((se) => bt.get(se) - 16), Po = Vn.map((se) => bt.get(se) + r(se).h + c.get(se).h);
          Qs > Math.min(...Dl) && Qs < Math.max(...Po) && (K = Math.max(K, Math.max(...Po) + at - Qs));
        }
        if (!K) continue;
        K = Math.ceil(K / A) * A;
        const rt = /* @__PURE__ */ new Set([N]);
        for (const Tt of V) {
          const zt = Mt.get(Tt);
          zt && rt.has(zt.from[0]) && rt.add(Tt);
        }
        for (const Tt of rt) bt.set(Tt, bt.get(Tt) + K);
      }
      const We = $.get(ht) ?? 0;
      if (We)
        for (const N of V) f(N) || bt.set(N, bt.get(N) + We);
      const Ae = Math.min(...bt.values()), le = V.map((N) => {
        const K = r(N);
        return { id: N, x: W.get(N) - u(N), dy: bt.get(N) - Ae, w: K.w + u(N) + h(N), h: K.h + c.get(N).h };
      }), Ve = V.length === 1 && f(V[0]) ? V : [], ft = Ve.length ? wt.get(V[0]) : void 0, ne = ft ? Nt(V[0]) : [];
      if (ft && ne.length) {
        const N = W.get(V[0]) + r(V[0]).w, K = ft.right;
        K > N && le.push({ id: "", x: N, dy: ne[0], w: K - N, h: ne[ne.length - 1] - ne[0] });
      }
      if (!ft)
        for (const N of V)
          for (const K of y.get(N)) {
            const rt = _t.find((zt) => zt.to === K.to[0]), Tt = W.get(N) + r(N).w;
            rt && it.get(rt.to) !== ht && rt.right > Tt && le.push({ id: "", x: Tt, dy: bt.get(N) - Ae + et(N, "out", K.from[1]), w: rt.right - Tt, h: 0 });
          }
      const Co = (N) => N.src && Ve.length || N.out && ce ? Math.min(o, n.vgap) : n.vgap, Nl = (N, K, rt) => !N.id && rt.wire ? K < rt.y + rt.h + A && rt.y < K + N.h + A : N.id ? rt.wire ? K - 16 - at < rt.y + rt.h && rt.y < K + N.h + A : K < rt.y + rt.h + Math.max(Co(rt), ft && rt.src ? ff : 0) && rt.y < K + N.h : K < rt.y + rt.h + Co(rt) && rt.y - at < K + N.h, To = (N) => le.some((K) => I.some((rt) => K.x < rt.x + rt.w + 30 && rt.x < K.x + K.w + 30 && Nl(K, N + K.dy, rt))), zl = ft ? Math.max(R.get(ft) ?? -1 / 0, D(ft.to, V[0])) : 0, Bl = ft && Math.max(F.get(it.get(ft.to)) ?? 0, ne.length ? Math.ceil((zl + A - ne[0]) / A) * A : 0), ce = V.length === 1 && pt(V[0]) ? m.get(V[0])[0] : void 0, Rl = V.some((N) => w.has(N)) ? Math.min(J, Math.max(0, ot)) : ce && O.has(ce.from[0]) ? Math.min(J, O.get(ce.from[0]).y) : J;
      let Kt = Bl ?? Rl;
      const Ll = (N, K) => O.get(K).x - (W.get(N) + r(N).w) <= Lt(N, K), Fe = (ft || Ve.some((N) => [...b(N)].some((K) => w.has(K))) ? [] : Ve).flatMap((N) => y.get(N).filter((K) => O.has(K.to[0]) && !vt.has(K.to[0]) && Ll(N, K.to[0])).map((K) => ({ id: N, w: K })))[0], Wn = Fe ? O.get(Fe.w.to[0]).y + et(Fe.w.to[0], "in", Fe.w.to[1]) - et(Fe.id, "out", Fe.w.from[1]) - (bt.get(Fe.id) - Ae) : (
        // (an output: level with the output feeding it)
        ce && O.has(ce.from[0]) && O.get(ce.from[0]).y + et(ce.from[0], "out", ce.from[1]) - et(V[0], "in", ce.to[1])
      );
      if (Wn !== void 0 && Wn !== !1 && Wn >= Kt && !To(Wn)) Kt = Wn;
      else for (; To(Kt); ) Kt += A;
      for (const N of le) {
        if (!N.id) {
          I.push({ x: N.x, y: Kt + N.dy, w: N.w, h: N.h, src: !0, wire: !0 });
          continue;
        }
        O.set(N.id, { x: N.x + u(N.id), y: Kt + N.dy }), I.push({ x: N.x, y: Kt + N.dy - 16, w: N.w, h: N.h + 16, src: f(N.id), out: pt(N.id) });
        const K = wt.get(N.id), rt = K ? Nt(N.id) : [];
        K && rt.length && R.set(K, Math.max(R.get(K) ?? -1 / 0, Kt + N.dy + rt[rt.length - 1]));
        const Tt = nt.has(N.id) ? Mt.get(N.id) : void 0;
        if (Tt && bt.has(Tt.from[0])) {
          const zt = Tt.from[0], ms = W.get(zt) + r(zt).w, ys = Kt + N.dy + et(N.id, "in", Tt.to[1]), Vn = Kt + bt.get(zt) - Ae + r(zt).h + c.get(zt).h;
          I.push({ x: ms, y: ys, w: W.get(N.id) - ms, h: Math.max(0, Vn - ys), src: !0, wire: !0 });
        }
      }
      F.set(ht, Kt), V.some((N) => w.has(N)) && (ot = Kt), J = Math.max(J, Kt);
    }
    return O;
  };
  let xt = lt(/* @__PURE__ */ new Map());
  const Ct = /* @__PURE__ */ new Map();
  for (const [$, O] of $t) {
    const I = xt.get(O), F = m.get(O).filter((D) => f(D.from[0]) && xt.has(D.from[0])).map((D) => xt.get(D.from[0]).y + et(D.from[0], "out", D.from[1]) - I.y - et(O, "in", D.to[1])).sort((D, J) => D - J), R = Math.round(F[F.length >> 1] / A) * A;
    R >= A && Ct.set($, R);
  }
  return Ct.size && (xt = lt(Ct)), xt;
}
function Wa(i, t, e) {
  const n = t.flatMap((s) => {
    const o = i.get(s.id);
    if (!o) return [];
    const a = { ...s, ...o }, r = Z(e.catalog, s);
    return [te(a, r), ...hn(a, r)].filter((c) => !!c);
  });
  return n.length ? {
    w: Math.max(...n.map((s) => s.x + s.w)) - Math.min(...n.map((s) => s.x)),
    h: Math.max(...n.map((s) => s.y + s.h)) - Math.min(...n.map((s) => s.y))
  } : { w: 0, h: 0 };
}
function ki(i, t, e, n, s, o) {
  const a = (u) => {
    const { w: m, h: y } = Wa(u, i, e);
    return y / Math.max(m, 1);
  }, r = (u) => Math.min(...cf.map((m) => Math.max(u / m, m / u))), c = Ua(i, t, e, n, s, o);
  if (a(c) <= lf) return c;
  const h = (u) => {
    const { w: m, h: y } = Wa(u, i, e);
    return (Al(i, t, e, u) + m * y / 1e3) * (1 + (r(y / Math.max(m, 1)) - 1) / 4);
  };
  let p = { pos: c, off: r(a(c)), cost: 1 / 0 };
  const d = /* @__PURE__ */ new Set();
  for (let u = 2; u <= pf; u++)
    for (const m of [!0, !1])
      for (const y of [!1, !0]) {
        const f = Ua(i, t, e, { ...n, fold: u, farFirst: y, runs: m }, s, o), g = po(f);
        if (d.has(g)) continue;
        d.add(g);
        const b = { pos: f, off: Math.max(r(a(f)), hf), cost: h(f) };
        (b.off < p.off - 1e-6 || b.off < p.off + 1e-6 && b.cost < p.cost) && (p = b);
      }
  return p.pos;
}
function Al(i, t, e, n) {
  const s = new Map(i.map((p) => [p.id, { ...p, ...n.get(p.id) ?? {} }])), o = [];
  let a = 0, r = 0, c = 0;
  for (const p of t) {
    const d = s.get(p.from[0]), u = s.get(p.to[0]);
    if (!d || !u) continue;
    const m = Ot(d, Z(e.catalog, d)).find((f) => f.dir === "out" && f.name === p.from[1]), y = Ot(u, Z(e.catalog, u)).find((f) => f.dir === "in" && f.name === p.to[1]);
    !m || !y || (o.push({ x1: m.x, y1: m.y, x2: y.x, y2: y.y }), a += Math.abs(y.x - m.x) + Math.abs(y.y - m.y), Math.abs(y.y - m.y) > 1 && r++, y.x < m.x && c++);
  }
  let h = 0;
  for (let p = 0; p < o.length; p++)
    for (let d = p + 1; d < o.length; d++) {
      const u = o[p], m = o[d];
      Math.min(u.x2, m.x2) - Math.max(u.x1, m.x1) > 0 && (u.y1 - m.y1) * (u.y2 - m.y2) < 0 && h++;
    }
  return h * 1e3 + c * 500 + r * 40 + a / 10;
}
const Va = 2 * at, yf = 6;
function gf(i, t, e, n, s, o, a, r) {
  const c = t.map((M) => jt(Z(s.catalog, M), M.params, M.comment)), h = Math.max(...c.map((M) => M.w)), p = c.reduce((M, H) => M + H.h, 0) + (t.length - 1) * Va, d = [], u = [];
  for (const M of e) {
    const H = { ...M, ...i.get(M.id) }, X = Z(s.catalog, H), it = hn(H, X).filter((E) => !!E), Mt = new Set(Object.keys(Jt(X, H.params)).filter((E) => !o.has(`${M.id}.${E}`))), kt = Qi(H, X, Mt).map((E) => ({ x: H.x + E.x, y: H.y + E.y, w: E.w, h: E.h }));
    d.push(te(H, X), ...it), u.push(...[te(H, X), ...kt].map((E) => ({ r: E, gap: A })), ...it.map((E) => ({ r: E, gap: 0 })));
  }
  for (const M of Ol(i, e, n, s).routes)
    for (let H = 1; H < M.length; H++) {
      const [X, it] = [M[H - 1], M[H]];
      u.push({ r: { x: Math.min(X.x, it.x), y: Math.min(X.y, it.y), w: Math.abs(it.x - X.x), h: Math.abs(it.y - X.y) }, gap: A });
    }
  const m = {
    x: Math.min(...d.map((M) => M.x)),
    y: Math.min(...d.map((M) => M.y)),
    r: Math.max(...d.map((M) => M.x + M.w)),
    b: Math.max(...d.map((M) => M.y + M.h))
  }, y = (M) => {
    const H = u.filter(({ r: X }) => X.x < M + h + A && X.x + X.w > M - A);
    return Math.floor(((H.length ? Math.min(...H.map(({ r: X, gap: it }) => X.y - it)) : m.y) - p) / A) * A;
  }, f = /* @__PURE__ */ new Map();
  for (const M of n) M.from[0] !== M.to[0] && f.set(M.to[0], (f.get(M.to[0]) ?? /* @__PURE__ */ new Set()).add(M.to[1]));
  const g = e.filter((M) => f.has(M.id) && !Hi.test(M.type)).map((M) => ({ id: M.id, ...i.get(M.id) })).sort((M, H) => f.get(H.id).size - f.get(M.id).size || M.x - H.x || M.y - H.y)[0], b = dt(a.x, A), x = [];
  if (g) {
    const M = Math.max(b, Math.floor((m.r - h) / A) * A);
    for (let H = dt(g.x, A); !x.length || H >= M; H -= A) x.push(H);
  }
  const k = [.../* @__PURE__ */ new Set([...x, b])].map((M, H) => {
    const X = y(M);
    return { x: M, y: X, i: H, area: (Math.max(m.r, M + h) - Math.min(m.x, M)) * (m.b - Math.min(m.y, X)) };
  }).sort((M, H) => M.area - H.area || M.i - H.i), S = k.slice(0, yf - 1);
  S.some((M) => M.x === b) || S.push(k.find((M) => M.x === b));
  const w = (M, H) => {
    let X = H;
    return t.map((it, Mt) => {
      const kt = { ...it, x: M, y: X };
      return X += c[Mt].h + Va, kt;
    });
  };
  let P;
  for (const M of S) {
    const H = w(M.x, M.y), X = Yn(Zn(i, e, n, s, H));
    if ((!P || X < P.left) && (P = { y: M.y, placed: H, left: X }), X <= r) break;
  }
  const B = Math.max(0, dt(a.y, A) - P.y);
  if (B) for (const M of i.values()) M.y += B;
  for (const M of P.placed) i.set(M.id, { x: M.x, y: M.y + B });
  return P.left;
}
function Fa(i, t, e, n = [], s) {
  const o = i.filter((b) => b.type !== Le);
  if (o.length < 2) return [];
  const a = new Set(o.map((b) => b.id)), r = new Map(o.map((b) => [b.id, b])), c = t.filter((b) => a.has(b.from[0]) && a.has(b.to[0])), h = (s == null ? void 0 : s.x) ?? Math.min(...i.map((b) => b.x)), p = i.filter((b) => b.type === Le).sort((b, x) => b.y - x.y || b.x - x.x), d = (s == null ? void 0 : s.y) ?? Math.min(...i.map((b) => b.y)), u = Math.ceil((d - at) / A) * A + at, m = new Set(t.map((b) => `${b.to[0]}.${b.to[1]}`)), y = /* @__PURE__ */ new Set(), f = [], g = (b) => new Map([...b].map(([x, k]) => [x, Os(r.get(x), k.x + h, k.y + u, e)]));
  for (const b of sf) {
    let x = g(ki(o, c, e, b, m));
    const k = po(x);
    if (y.has(k)) continue;
    y.add(k);
    let S;
    f.push({
      name: b.name,
      result: () => {
        if (!S) {
          let w = $i(x, o, c, e);
          if (w) {
            const P = g(ki(o, c, e, b, m, b.vgap)), B = $i(P, o, c, e);
            B < w && ([x, w] = [P, B]);
          }
          if (w) {
            const P = g(ki(o, c, e, { ...b, ragged: !0 }, m)), B = $i(P, o, c, e);
            B < w && ([x, w] = [P, B]);
          }
          p.length && (w = gf(x, p, o, c, e, m, { x: h, y: d }, w)), n.length && xf(x, i, n, e), S = { name: b.name, pos: x, score: Al(o, c, e, x), left: w };
        }
        return S;
      }
    });
  }
  return f;
}
function qa(i, t) {
  if (!i.length || !i[0].result().left) return i;
  const e = i.filter((s) => t <= 60 || !s.name.endsWith("compact"));
  let n = e[0];
  for (const s of e)
    if (s.result().left < n.result().left && (n = s), !n.result().left) break;
  return [n, ...i.filter((s) => s !== n)];
}
const po = (i) => [...i].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), Qe = 2 * A;
function vf(i) {
  return { x: Math.ceil((i.x + Qe) / A) * A, y: i.y + Sr + A };
}
function bf(i, t, e, n) {
  const s = t.flatMap((r) => {
    const c = e.get(r.id);
    if (!c) return [];
    const h = { ...r, ...c }, p = Z(n.catalog, r);
    return [te(h, p), ...hn(h, p)].filter((d) => !!d);
  });
  if (!s.length) return { width: i.params.width, height: i.params.height };
  const o = Math.max(...s.map((r) => r.x + r.w)) + Qe, a = Math.max(...s.map((r) => r.y + r.h)) + Qe;
  return {
    width: Math.max(80, Math.ceil((o - i.x) / A) * A),
    height: Math.max(60, Math.ceil((a - i.y) / A) * A)
  };
}
function xf(i, t, e, n) {
  const s = (c) => {
    const h = Z(n.catalog, c);
    return [te(c, h), ...hn(c, h)].filter((p) => !!p);
  }, o = t.flatMap((c) => i.has(c.id) ? s({ ...c, ...i.get(c.id) }) : []).map((c) => ({ x: c.x - Qe, y: c.y - Qe, w: c.w + 2 * Qe, h: c.h + 2 * Qe })), a = e.flatMap(s);
  if (!o.length || !a.length) return;
  const r = (c, h) => !o.some((p) => a.some((d) => Ir({ ...p, x: p.x + c, y: p.y + h }, d)));
  for (let c = 0; c < 400; c++) {
    let h = null;
    for (let p = -c; p <= c; p++)
      for (const [d, u] of [[p, -c], [p, c], [-c, p], [c, p]])
        h && Math.hypot(d, u) >= Math.hypot(...h) || r(d * A, u * A) && (h = [d, u]);
    if (h) {
      for (const p of i.values())
        p.x += h[0] * A, p.y += h[1] * A;
      return;
    }
  }
}
function Os(i, t, e, n) {
  const s = Ot({ ...i, x: 0, y: 0 }, Z(n.catalog, i))[0], o = s ? (s.y % A + A) % A : 0;
  return { x: dt(t, A), y: dt(e + o, A) - o };
}
function Ol(i, t, e, n, s = []) {
  const o = new Map([...s, ...t].map((d) => [d.id, { ...d, ...i.get(d.id) }])), a = [], r = [];
  for (const d of e) {
    const u = o.get(d.from[0]), m = o.get(d.to[0]), y = u && Ot(u, Z(n.catalog, u)).find((g) => g.dir === "out" && g.name === d.from[1]), f = m && Ot(m, Z(n.catalog, m)).find((g) => g.dir === "in" && g.name === d.to[1]);
    y && f && (a.push({ a: y, b: f, net: `${d.from[0]}.${d.from[1]}` }), r.push([d.from[0], d.to[0]]));
  }
  const c = [...o.values()].flatMap((d) => Br(d, Z(n.catalog, d))), h = [...o.values()].map((d) => ({ id: d.id, r: { x: d.x, y: d.y, ...jt(Z(n.catalog, d), d.params, d.comment) } })), p = [...o.values()].flatMap(
    (d) => hn(d, Z(n.catalog, d)).flatMap((u) => u ? [{ id: d.id, r: u }] : [])
  );
  return { routes: Lr(a, void 0, c).routes, nets: a.map((d) => d.net), ends: r, bodies: h, texts: p };
}
function Zn(i, t, e, n, s = []) {
  const { routes: o, nets: a, ends: r, bodies: c, texts: h } = Ol(i, t, e, n, s), p = new Map(c.map((f) => [f.id, f.r])), d = [], u = (f) => {
    const g = o[f.n], [b, x] = r[f.n], k = g[0].y === f.c ? b : g[g.length - 1].y === f.c ? x : void 0;
    return k === void 0 ? void 0 : p.get(k);
  }, m = (f, g, b, x) => {
    if (f.dir === "v") {
      const [P, B] = [g.x + 0.5, Math.min(f.c, g.x) - 0.5];
      return { axis: "x", at: f.c, from: b ? P : B, why: x, alt: { axis: "x", at: f.c, from: b ? B : P, why: x } };
    }
    const k = u(f), S = Math.min(f.c, g.y), w = (P) => {
      const B = k.x > g.x === P, M = g.x + (B === P ? 0.5 : -0.5);
      return B ? [M, 1 / 0] : [-1 / 0, M];
    };
    return b ? !k || k.y > g.y + 0.5 ? { axis: "y", at: f.c, from: g.y + 0.5, why: x } : k.y < g.y - 0.5 ? { axis: "y", at: f.c, from: g.y - 0.5, why: x } : { axis: "y", at: f.c, from: k.y - 0.5, xr: w(!0), why: x } : !k || k.y < S - 0.5 ? { axis: "y", at: f.c, from: S - 0.5, why: x } : k.y > g.y + 0.5 ? { axis: "y", at: f.c, from: g.y + 0.5, why: x } : { axis: "y", at: f.c, from: g.y - 0.5, xr: w(!1), why: x };
  }, y = (f, g) => f.dir === "h" ? f.c > g.y + g.h / 2 : f.c > g.x + g.w / 2;
  for (const f of sh(o, a, r, c, A)) d.push(m(f, f.r, y(f, f.r), `near ${f.id}`));
  for (const f of ih(o, h)) {
    const g = p.get(f.id);
    d.push(m(f, g, f.dir === "h" ? f.r.y >= g.y + g.h - 0.5 : y(f, g), `text ${f.id}`));
  }
  d.push(...wf(o, a));
  for (const f of oh(o)) d.push({ axis: f.dir === "h" ? "y" : "x", at: f.c, from: f.c - 0.5, why: "off raster" });
  if (!d.length)
    for (const f of rh(o, a)) {
      const g = Math.min(f.corner, f.x) - 0.5;
      d.push({ axis: "x", at: g, from: g, cosmetic: !0, why: "tight" });
    }
  return d;
}
function wf(i, t) {
  const e = (s) => `${s.dir}${s.c}|${s.lo}|${s.hi}`, n = new Set(na(i, t).map(e));
  return na(i, t, A).map((s) => {
    const o = s.dir === "v" ? s.c : s.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: n.has(e(s)) || void 0 };
  });
}
const Yn = (i) => i.length + 1e3 * i.filter((t) => t.hard).length, kf = 60, $f = 10;
function $i(i, t, e, n, s = []) {
  let o = 3;
  const a = (m) => `${m.axis}|${m.from}|${m.xr ?? ""}`, r = (m) => `${m.why}|${m.axis}`, c = /* @__PURE__ */ new Set(), h = (m) => new Map([...m].map(([y, f]) => [y, { ...f }])), p = /* @__PURE__ */ new Set();
  let d = { n: 1 / 0, pos: h(i), first: "", kind: "" }, u = 0;
  for (let m = 0; m < kf; m++) {
    const y = (w) => [...i.values()].some((P) => P[w.axis] > w.from && (!w.xr || P.x > w.xr[0] && P.x < w.xr[1])), f = Zn(i, t, e, n, s).filter((w) => !p.has(a(w)) && (y(w) || w.alt && y(w.alt))), g = f.filter((w) => w.axis === "y").sort((w, P) => w.at - P.at), b = f.filter((w) => w.axis === "x").sort((w, P) => w.at - P.at), x = f.filter((w) => w.hard).sort((w, P) => w.at - P.at)[0] ?? g[0] ?? b[0];
    if (!x) return p.size ? Yn(Zn(i, t, e, n, s)) : 0;
    const k = f.length + 1e3 * f.filter((w) => w.hard).length;
    if (x.cosmetic && o-- <= 0) {
      if (d.n >= k) return Yn(f);
      for (const [w, P] of d.pos) i.set(w, P);
      return Yn(Zn(i, t, e, n, s));
    }
    const S = x.alt && c.has(r(x)) ? x.alt : x;
    if (k < d.n)
      d = { n: k, pos: h(i), first: a(x), kind: x.alt && !c.has(r(x)) ? r(x) : "" }, u = 0;
    else if (++u >= $f) {
      for (const [w, P] of d.pos) i.set(w, { ...P });
      d.kind ? c.add(d.kind) : p.add(d.first), d = { n: 1 / 0, pos: h(i), first: "", kind: "" }, u = 0;
      continue;
    }
    for (const w of i.values()) w[S.axis] > S.from && (!S.xr || w.x > S.xr[0] && w.x < S.xr[1]) && (w[S.axis] += A);
  }
  if (d.n < 1 / 0) for (const [m, y] of d.pos) i.set(m, y);
  return Yn(Zn(i, t, e, n, s));
}
const ws = ["x", "y", "xa", "xb"];
class Sf {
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
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && ws.some((n) => e[n] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(ws.map((n) => [n, e[n]])));
        for (const n of ws) delete e[n];
      }
  }
  undo(t) {
    for (const [e, n] of this.prev) {
      const s = t.block(e);
      s && Object.assign(s, n);
    }
    for (const [e, n] of this.prevWires) for (const s of ws) n[s] !== void 0 && (e[s] = n[s]);
  }
}
class Ka {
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
const Ga = 0.2, Xa = 4;
class Mf {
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
    this.scale = Math.min(Xa, Math.max(Ga, this.scale * e)), this.x = t.x - n.x * this.scale, this.y = t.y - n.y * this.scale;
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
    const a = (e - 2 * s) / t.w, r = (n - 2 * s) / t.h, c = Math.min(a, r), h = c < o, p = h ? Math.min(1, Math.max(o, Math.max(a, r))) : c;
    this.scale = Math.min(Xa, Math.max(Ga, Math.min(p, 1.5)));
    const d = (u, m, y) => y * this.scale <= u - 2 * s || !h ? (u - y * this.scale) / 2 - m * this.scale : s - m * this.scale;
    return this.x = d(e, t.x, t.w), this.y = d(n, t.y, t.h), h && (t.w * this.scale > e - 2 * s + 0.5 || t.h * this.scale > n - 2 * s + 0.5);
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const Ef = 14, Af = 2 * at;
class _e {
  constructor(t, e) {
    this.selection = new Ka(), this.wireSelection = new Ka(), this.hint = "", this.quickAdd = null, this.armed = null, this.tapWiring = !1, this.snapPx = Ef, this.viewport = new Mf(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.viewListeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new qh(t, e), this.history = new Xh(this.model), this.sheet = oe(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), oe(this.model.plan).some((n) => n.id === this.sheet) || (this.sheet = oe(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((n) => n.id)), this.wireSelection.prune(this.model.plan.wires.map(ie)), this.emit();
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
    return oa(e.x, e.y, n.x, n.y);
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
    return t.blocks.filter((e) => Qt(t, e) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const t = new Set(this.blocks.map((e) => e.id));
    return this.model.plan.wires.filter((e) => t.has(e.from[0]) && t.has(e.to[0]));
  }
  /** Collapsed areas on the current sheet: hidden blocks, stand-ins, port mapping (cached). */
  get view() {
    const t = `${this.model.version}|${this.sheet}`;
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = Vu(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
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
    return ((e = this.view.stand.get(t.id)) == null ? void 0 : e.entry) ?? Z(this.model.catalog, t);
  }
  /** The block port behind a shown port (a port of a collapsed area: its area connection's). */
  realPort(t, e, n) {
    return this.view.real.get(Sn(t, e, n)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, n, s) {
    var h;
    const o = this.view, a = o.shown.get(Sn(t, e, n)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
    if (!a) return null;
    let r = ((h = o.stand.get(a.id)) == null ? void 0 : h.block) ?? this.model.block(a.id);
    if (!r) return null;
    s != null && s.ids.has(a.id) && (r = { ...r, x: r.x + s.dx, y: r.y + s.dy });
    const c = Ot(r, this.entryOf(r)).find((p) => p.dir === n && p.name === a.port);
    return c ? { ...c, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const n of this.shownBlocks)
      for (const s of Ot(n, this.entryOf(n))) {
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
      if (!Wt(e)) continue;
      const s = n.stale ? this.typeBase.get(e) ?? n : n;
      this.typeBase.set(e, s);
      const o = Uh(s, this.model.plan, t);
      (o.stale ?? []).join() !== (n.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== mt) return;
    const n = { ...e.params, collapsed: !Jn(e) }, s = new es(t, { params: n });
    s.label = Jn(e) ? l("Expand area") : l("Collapse area"), this.history.run(s), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return vr(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return oe(this.model.plan);
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit());
  }
  posKey(t) {
    return t.map((e) => {
      const n = this.model.block(e);
      return `${e}:${n == null ? void 0 : n.x},${n == null ? void 0 : n.y}` + ((n == null ? void 0 : n.type) === mt ? `,${n.params.width}x${n.params.height}${Jn(n) ? "c" : ""}` : "");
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
    const t = this.blocks.filter((m) => m.type !== mt && this.selection.has(m.id)), e = this.blocks.filter((m) => m.type === mt && this.selection.has(m.id)), n = Ys(this.blocks, this.model.catalog);
    let s, o;
    if (t.length >= 2) {
      const m = this.blocks.filter((y) => y.type !== mt && !this.selection.has(y.id));
      s = t.map((y) => y.id), o = () => this.groupVariants(t, m);
    } else e.length ? (s = [...e.map((m) => m.id), ...Cn(this.blocks, this.model.catalog, e.map((m) => m.id))], o = () => this.areasArranged(e, n)) : (s = this.blocks.map((m) => m.id), o = () => this.areasArranged([void 0], n));
    let a = this.arrangeState;
    if (!a || a.key !== this.posKey(s)) {
      const m = o();
      if (!m.length) return null;
      a = { key: "", variants: m, i: -1, shown: /* @__PURE__ */ new Map() };
    }
    const r = (m, y) => (a.shown.get(y) ?? m) !== m;
    let c = a.variants[(a.i + 1) % a.variants.length], h = c.result();
    for (; a.variants.length > 1 && a.i + 1 < a.variants.length && r(c, h.key); )
      a.variants.splice(a.i + 1, 1), c = a.variants[(a.i + 1) % a.variants.length], h = c.result();
    a.i = (a.i + 1) % a.variants.length, a.shown.set(h.key, c);
    const p = l("Arrange ({name})", { name: l(h.name) }), d = [];
    for (const [m, y] of h.sizes) {
      const f = this.model.block(m);
      f && (f.params.width !== y.width || f.params.height !== y.height) && d.push(new es(m, { params: { ...f.params, ...y } }));
    }
    const u = new Sf(h.pos, p);
    return this.history.run(d.length ? new xn([u, ...d], p) : u), a.key = this.posKey(s), this.arrangeState = a, { name: h.name, i: a.i, n: a.variants.length };
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return qa(Fa(t, this.wires, this.model, e), t.length).map((n) => {
      let s;
      return {
        result: () => {
          if (!s) {
            const o = n.result().pos;
            s = { name: n.name, pos: o, sizes: /* @__PURE__ */ new Map(), key: Ja(o, /* @__PURE__ */ new Map()) };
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
    return Array.from({ length: s }, (o, a) => {
      let r;
      return {
        result: () => {
          if (!r) {
            const c = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
            for (const p of n) {
              const d = p[a % p.length].result();
              d.pos.forEach((u, m) => c.set(m, u)), d.sizes.forEach((u, m) => h.set(m, u));
            }
            r = { name: n[0][a % n[0].length].name, pos: c, sizes: h, key: Ja(c, h) };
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
    const n = this.model.catalog, s = (b) => e.get(b.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((b) => b.type !== mt && s(b)), a = this.blocks.filter((b) => b.type === mt && s(b)), r = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
    for (const b of a) {
      if (Jn(b)) {
        const { w: k, h: S } = as(b.params);
        c.set(b.id, { width: k, height: S });
        continue;
      }
      const x = this.areaVariants(b, e)[0].result();
      x.pos.forEach((k, S) => r.set(S, k)), x.sizes.forEach((k, S) => c.set(S, k));
    }
    const h = /* @__PURE__ */ new Map();
    for (const b of a) for (const x of Cn(this.blocks, n, [b.id])) h.set(x, b.id);
    const p = new Map(n), d = a.map((b) => {
      const x = this.blocks.filter((w) => e.get(w.id) === b.id && (De.test(w.type) || Ie.test(w.type))).map((w) => ({ ...w, ...r.get(w.id) })), k = this.view.stand.get(b.id), S = k ? { ...k, entry: { ...k.entry, box: { ...k.entry.box, h: Math.max(k.entry.box.h, c.get(b.id).height) } } } : Fu(b, c.get(b.id), x, n);
      return p.set(S.entry.type, S.entry), S.block;
    }), u = (b, x) => {
      var k;
      return x.test(((k = this.model.block(b)) == null ? void 0 : k.type) ?? "") && e.get(b) === h.get(b) ? b : "";
    }, m = [];
    for (const b of this.wires) {
      const x = h.get(b.from[0]), k = h.get(b.to[0]);
      x && x === k || m.push({ ...b, from: x ? [x, u(b.from[0], Ie)] : b.from, to: k ? [k, u(b.to[0], De)] : b.to });
    }
    const y = (b) => {
      const x = /* @__PURE__ */ new Map();
      for (const S of o) {
        const w = (b == null ? void 0 : b.get(S.id)) ?? S;
        x.set(S.id, { x: w.x, y: w.y });
      }
      for (const S of a) {
        const w = (b == null ? void 0 : b.get(S.id)) ?? S, P = w.x - S.x, B = w.y - S.y;
        x.set(S.id, { x: S.x + P, y: S.y + B });
        for (const [M, H] of h) {
          if (H !== S.id) continue;
          const X = r.get(M) ?? this.model.block(M);
          x.set(M, { x: X.x + P, y: X.y + B });
        }
      }
      const k = new Map(c);
      if (t) {
        const S = a.map((w) => ({ ...w, params: { ...w.params, ...c.get(w.id) } }));
        k.set(t.id, bf(t, [...o, ...S], x, this.model));
      }
      return { pos: x, sizes: k };
    }, f = [...o, ...d], g = qa(Fa(f, m, { catalog: p }, [], t && vf(t)), f.length);
    return g.length ? g.map((b) => {
      let x;
      return { name: b.name, result: () => x ?? (x = y(b.result().pos)) };
    }) : [{ name: "Signal flow", result: () => y() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var n;
    const t = this.model.plan, e = t.blocks.filter((s) => s.sheet !== Qt(t, s));
    (n = t.sheets) != null && n.length || this.history.run(new un(this.sheets)), e.length && this.history.run(new Go(e.map((s) => s.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = Ac(this.model.plan), n = [...this.sheets, { id: e, name: t || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new un(n, l("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var s;
    const n = e.trim();
    return !n || ((s = this.sheets.find((o) => o.id === t)) == null ? void 0 : s.name) === n ? !1 : (this.history.run(new un(this.sheets.map((o) => o.id === t ? { ...o, name: n } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var s;
    const e = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (e.blocks.some((o) => Qt(e, o) === t)) return l("Sheet is not empty");
    const n = this.sheets[0].id;
    return this.history.run(new un(this.sheets.filter((o) => o.id !== t), l("Delete sheet"))), this.sheet === t && this.setSheet(((s = this.sheets[0]) == null ? void 0 : s.id) ?? n), null;
  }
  /** Switch a sheet off (its blocks stop) or back on: one undo step; false if unchanged. */
  setSheetOn(t, e) {
    return this.setSheetsOn({ [t]: e });
  }
  /** Switch several sheets (id -> on) in one undo step; false if nothing changes. */
  setSheetsOn(t) {
    let e = this.sheets;
    const n = e.filter((o) => o.id in t && ge(o) !== t[o.id]);
    if (!n.length) return !1;
    for (const o of n) e = Mc(e, o.id, t[o.id]);
    const s = n.length > 1 ? l("Switch sheets on/off") : t[n[0].id] ? l("Switch sheet on") : l("Switch sheet off");
    return this.history.run(new un(e, s)), !0;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const n = [...this.sheets], s = n.findIndex((a) => a.id === t), o = s + e;
    s < 0 || o < 0 || o >= n.length || ([n[s], n[o]] = [n[o], n[s]], this.pinSheets(), this.history.run(new un(n, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  moveSelectionToSheet(t) {
    const e = new Set(this.selection.list());
    if (!e.size || t === this.sheet) return null;
    const n = Oc(this.model.plan, e, t);
    return n.length ? l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: n.length }) : (this.pinSheets(), this.history.run(new Go([...e], t)), this.setSheet(t), this.selection.set([...e]), this.emit(), null);
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const n of t) n.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, n = this.detachedWire, s = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, a = t.kind === "side" ? t : null, r = [
      this.model.version,
      e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : "",
      n ? ie(n) : "",
      s ? `${s.net}:${s.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      a ? `${a.key}:${a.side}:${a.x}` : "",
      this.sheet
    ].join("|");
    if (r === this.layoutKey) return this.layoutCache;
    const c = (y) => e != null && e.ids.has(y.id) ? { ...y, x: y.x + e.dx, y: y.y + e.dy } : y, h = [];
    for (const y of this.wires) {
      if (n && ze(y, n)) continue;
      const f = this.shownPort(y.from[0], y.from[1], "out", e), g = this.shownPort(y.to[0], y.to[1], "in", e);
      if (!f || !g) continue;
      const b = An(y.from);
      h.push({
        wire: y,
        key: ie(y),
        net: b,
        type: fe(this.model, y.from[0], y.from[1], "out"),
        from: f,
        a: f,
        b: g,
        x: s && s.net === b ? s.x : y.x,
        y: o && o.key === ie(y) ? o.y : y.y,
        xa: a && a.side === "a" && a.key === ie(y) ? a.x : y.xa,
        xb: a && a.side === "b" && a.key === ie(y) ? a.x : y.xb
      });
    }
    const p = this.shownBlocks.flatMap((y) => Br(c(y), this.entryOf(y))), { routes: d, junctions: u } = Lr(h, void 0, p), m = new Map(h.map((y) => [y.net, y.type]));
    return this.layoutKey = r, this.layoutCache = {
      lines: h.map(({ wire: y, key: f, net: g, type: b, from: x }, k) => ({ wire: y, key: f, net: g, type: b, from: x, pts: d[k] })),
      junctions: u.map((y) => ({ ...y, type: m.get(y.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture, e = this.armed;
    if (e && t.kind !== "wire") {
      const o = fe(this.model, e.id, e.name, e.dir);
      return { a: e, b: e, type: o, ok: !1, targets: this.candidates({ kind: "wire", fixed: e, start: { x: 0, y: 0 }, cursor: { x: 0, y: 0 }, moved: !1 }) };
    }
    if (t.kind !== "wire" || !t.moved) return null;
    const n = this.wireTarget(t), s = n ? gs(this.model, t.fixed, n.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (n == null ? void 0 : n.at) ?? this.viewport.toWorld(t.cursor),
      type: fe(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(s != null && s.ok),
      reason: s && !s.ok ? s.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", n = this.viewport.toWorld(t.cursor), s = this.snapPx / this.viewport.scale;
    let o = null, a = s;
    for (const h of this.shownPorts(e)) {
      const p = Math.hypot(h.x - n.x, h.y - n.y);
      p <= a && (a = p, o = h);
    }
    if (o) return { port: o, at: o };
    if (e !== "out") return null;
    let r = null, c = s / 2;
    for (const h of this.layout().lines) {
      const { d: p, q: d } = sa(n, h.pts);
      p <= c && (c = p, r = { port: h.from, at: d });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", n = [];
    for (const s of this.shownPorts(e)) n.push({ ...s, ok: gs(this.model, t.fixed, s, t.detached).ok });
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
  /**
   * Online: a press on a block selects it like in edit mode (shift/ctrl toggles, a selected block
   * keeps the selection) and a drag moves the selection. Only positions change: no wires, ports,
   * grips or parameters are touched.
   */
  viewPress(t, e, n = !1) {
    this.hint = "", this.quickAdd = null, this.armed = null, this.wireSelection.clear(), this.selection.click(t, n), this.selection.has(t) && this.startMove(t, e), this.emit();
  }
  /** Online: undo the last step when it is a move of blocks (other steps stay for edit mode). */
  undoMove() {
    return this.history.canUndoMove && this.history.undo();
  }
  /** Online: redo the next step when it is a move of blocks. */
  redoMove() {
    return this.history.canRedoMove && this.history.redo();
  }
  /** Drag the selection, grabbed at block ``grab``; an area (FRAME) takes the blocks inside it along. */
  startMove(t, e) {
    const n = this.selection.list(), s = [...Cn(this.blocks, this.model.catalog, n)].filter((o) => !this.selection.has(o));
    this.gesture = { kind: "move", start: e, dx: 0, dy: 0, ids: [...n, ...s], grab: t };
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
        const { w: a, h: r } = as(o.params);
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
    s || this.wireSelection.clear(), t.kind === "block" ? (this.selection.click(t.id, s), this.selection.has(t.id) && this.startMove(t.id, e)) : (s || this.selection.clear(), this.gesture = { kind: "marquee", start: e, end: e, additive: s }), this.emit();
  }
  /**
   * Pointer moved. Blocks snap their ports onto the raster, wire grips snap to raster lines; with
   * ``alt`` both use the fine grid.
   */
  pointerMove(t, e = {}) {
    const n = this.gesture, s = e.alt ? at : A;
    if (n.kind === "pan")
      this.viewport.pan(t.x - n.last.x, t.y - n.last.y), n.last = t;
    else if (n.kind === "move") {
      const o = (t.x - n.start.x) / this.viewport.scale, a = (t.y - n.start.y) / this.viewport.scale, r = this.model.block(n.grab), c = r && !e.alt ? Os(r, r.x + o, r.y + a, this.model) : null;
      n.dx = c ? c.x - r.x : dt(o), n.dy = c ? c.y - r.y : dt(a);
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
      t.x !== t.x0 && this.history.run(new pi(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new Kn(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new Kn(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new Is(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), n = this.viewport.toWorld(t.end), s = oa(e.x, e.y, n.x, n.y);
      if (s.w > 0 || s.h > 0) {
        const o = new Set(this.shownBlocks.map((a) => a.id));
        this.selection.set(this.model.blocksIn(s).filter((a) => o.has(a)), t.additive);
      }
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(t, e, n, s) {
    ({ id: t, port: e } = this.realPort(t, e, n));
    const o = this.shownPort(t, e, n);
    if (!o) return;
    const a = n === "in" ? Zr(this.model, t, e) : void 0;
    let r = o;
    a && (r = this.shownPort(a.from[0], a.from[1], "out") ?? r), this.gesture = { kind: "wire", fixed: r, detached: a, start: s, cursor: s, moved: !1, tapped: o }, this.hint = "", this.emit();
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: n.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = dt(o + (e.x - t.start.x) / this.viewport.scale, A));
      return;
    }
    this.wireSelection.clear();
    const s = sa(this.viewport.toWorld(t.start), n.pts).q;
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
    return !e || !t ? !1 : (this.history.run(new pi(e.net, dt(e.x + t, Math.abs(t) < A ? at : A))), !0);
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
    return !e || !t ? !1 : (this.history.run(new Kn(e.key, "y", dt(e.y + t, Math.abs(t) < A ? at : A))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => ie(e) === t && e.y !== void 0) && this.history.run(new Kn(t, "y", void 0));
  }
  /** Grips on both vertical segments of the single selected backward wire (a = source side, b = target side). */
  sideHandles() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return [];
    const e = this.layout().lines.find((s) => s.key === t[0]);
    if (!e || e.pts.length !== 6 || e.pts[2].y !== e.pts[3].y) return [];
    const n = (s, o, a) => ({ key: e.key, side: s, x: o.x, y: (o.y + a.y) / 2, len: Math.abs(a.y - o.y) });
    return [n("a", e.pts[1], e.pts[2]), n("b", e.pts[3], e.pts[4])].filter((s) => s.len >= 12);
  }
  /** Reset one vertical segment of a backward wire to its automatic position. */
  resetSide(t, e) {
    const n = e === "a" ? "xa" : "xb";
    this.model.plan.wires.some((s) => ie(s) === t && s[n] !== void 0) && this.history.run(new Kn(t, n, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => An(e.from) === t && e.x !== void 0) && this.history.run(new pi(t, void 0));
  }
  finishWire(t) {
    if (!t.moved && this.tapWiring) return this.tapPort(t.tapped ?? t.fixed);
    if (this.armed = null, !t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new Ce([t.detached], [], l("Delete wire")));
      return;
    }
    const n = gs(this.model, t.fixed, e.port, t.detached);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    const s = [t.detached, n.replaces].filter((o) => !!o);
    this.history.run(new Ce(s, [n.wire], "Verbinden")), this.wireSelection.set([]);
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
    const n = gs(this.model, e, t);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    this.history.run(new Ce(n.replaces ? [n.replaces] : [], [n.wire], "Verbinden")), this.wireSelection.set([]);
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
    return fe(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new Zh(t, e)), !0);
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
    const n = e && this.model.block(e.id), s = this.model.catalog.get(t), o = n && Ot(n, Z(this.model.catalog, n)).find((u) => u.dir === "out" && u.name === e.port), a = n && fe(this.model, n.id, e.port, "out"), r = s && a && hl(s, {}, a);
    if (!o || !s || !r) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(t, 0, 0), h = this.blocks.filter((u) => u.type !== mt).flatMap((u) => [te(u, Z(this.model.catalog, u)), ...hn(u, Z(this.model.catalog, u))]).filter((u) => !!u);
    Object.assign(c, Od(c, s, r, o, jt(s, c.params), h)), this.placeOnSheet([c]);
    const p = { from: [n.id, e.port], to: [c.id, r] }, d = Jr(this.model, An(p.from));
    return d !== void 0 && (p.x = d), this.history.run(new xn([new Ds([c]), new Ce([], [p])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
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
    return Object.assign(s, Os(s, n.x, n.y, this.model)), this.placeOnSheet([s]), this.history.run(new Ds([s])), this.selection.set([s.id]), this.offerNext(s.id), this.emit(), s.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var s;
    const e = this.model.block(t), n = e && Object.keys(((s = Z(this.model.catalog, e)) == null ? void 0 : s.outputs) ?? {})[0];
    this.quickAdd = n ? { id: t, port: n } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((s) => t.has(ie(s)));
    if (!this.selection.size && !e.length) return;
    const n = [];
    e.length && n.push(new Ce(e, [], l("Delete wires"))), this.selection.size && n.push(new Xr(this.selection.list())), this.history.run(n.length === 1 ? n[0] : new xn(n, l("Delete"))), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((n) => ie(n) === t);
    e.length && (this.history.run(new Ce(e, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, n = [], s) {
    const o = this.model.block(t);
    if (!o) return !1;
    const a = s ? ku(this.model, t, e, s) : null;
    a && (e = a.patch);
    const r = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (r !== void 0 && Gr(this.model, t, r)) return !1;
    const c = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(o.params)) && (e.comment === void 0 || e.comment === (o.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(o.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(o.hand ?? {})) && (e.retain === void 0 || e.retain === (o.retain !== !1)) && (e.neg === void 0 || JSON.stringify(e.neg) === JSON.stringify(o.neg ?? [])), h = [];
    if (c || h.push(new es(t, e)), a && (a.remove.length || a.add.length) && h.push(new Ce(a.remove, a.add)), r !== void 0 && h.push(new Gh(t, r)), n.length && h.push(new Nc(n)), !h.length) return !1;
    const p = r !== void 0 && this.selection.has(t);
    return this.history.run(h.length === 1 ? h[0] : new xn(h, n.length ? l("Rename reference") : l("Properties"))), p && this.selection.set([r], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, n) {
    const s = this.model.block(t);
    if (!s || (n === void 0 ? !(e in s.params) : s.params[e] === n)) return !1;
    const o = sd(this.model, t, e, n);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const n = id(this.model, t, e);
    return n ? (this.history.run(n), !0) : !1;
  }
  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(t) {
    return JSON.stringify($n(this.model.plan)) === JSON.stringify(t) ? !1 : (this.history.run(new Bu(t)), !0);
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(t) {
    const e = cp(zi(this.model.plan), t);
    return Object.keys(e).length && this.history.run(new hp(t)), e;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, n = Object.fromEntries(Object.entries(t).filter(([s, o]) => s === "group" ? (e[s] ?? "") !== o : e[s] !== o));
    return Object.keys(n).length ? (this.history.run(new od(n)), !0) : !1;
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
    this.selection.size && this.history.run(new Is(this.selection.list(), t * at, e * at));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, El(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const n = this.viewport.toWorld(e ?? { x: 200, y: 150 }), s = Ia(this.model, { blocks: t.blocks, wires: t.wires }, dt(n.x), dt(n.y));
    if (!s.blocks.length) return [];
    const o = s.blocks.find((c) => c.type !== mt && c.type !== Le) ?? s.blocks[0], a = Os(o, o.x, o.y, this.model);
    for (const c of s.blocks)
      c.x += a.x - o.x, c.y += a.y - o.y;
    s.label = l("Snippet “{name}”", { name: t.name }), this.placeOnSheet(s.blocks), this.history.run(s);
    const r = s.blocks.map((c) => c.id);
    return this.selection.set(r), this.emit(), r;
  }
  paste(t) {
    const e = typeof t == "string" ? tf(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const n = Af * this.pasteCount, s = Ia(this.model, e, n, n);
    return s.blocks.length ? (this.placeOnSheet(s.blocks), this.history.run(s), this.selection.set(s.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  /** Fit this sheet into the view; ``minScale`` keeps it readable on small screens (see ``Viewport.fit``). */
  fit(t, e, n = 0) {
    const s = this.viewport.fit(this.model.bounds(new Set(this.blocks.map((o) => o.id))), t, e, 40, n);
    return this.emit(), s;
  }
}
const Ja = (i, t) => po(i) + [...t].map(([e, n]) => `;${e}=${n.width}x${n.height}`).join("");
var Of = Object.defineProperty, Hn = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Of(t, e, s), s;
};
let Za = null;
function Ya() {
  return Za ?? (Za = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([i, t]) => ({
    uPlot: i.default ?? i,
    css: t.default
  }))), Za;
}
const Qa = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"], _f = 0.8, Oo = class Oo extends Gt {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), Ya().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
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
    const { uPlot: s, css: o } = await Ya();
    if (t !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const b = document.createElement("style");
      b.textContent = o, this.renderRoot.prepend(b);
    }
    const a = Xd(e, this.keys), r = a.bool.filter(Boolean).length;
    let c = 0;
    const h = a.bool.map((b) => b ? c++ : -1), p = [a.x, ...a.ys.map((b, x) => a.bool[x] ? b.map((k) => k === null ? null : k * _f + h[x]) : b)], d = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", u = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", m = { stroke: d, grid: { stroke: u, width: 1 }, ticks: { stroke: u, width: 1 } }, y = a.bool.some((b) => !b), f = {
      ...this.size(n),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, r)] } },
      axes: [
        { ...m, values: (b, x) => Jd(x, (b.scales.x.max ?? 0) - (b.scales.x.min ?? 0), Bo()) },
        { ...m, scale: "y", show: y, size: 50 },
        { ...m, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (b, x) => x === null ? "" : new Date(x * 1e3).toLocaleString(Bo()) },
        ...this.keys.map((b, x) => ({
          label: this.labels[b] ?? b,
          scale: a.bool[x] ? "b" : "y",
          stroke: Qa[x % Qa.length],
          width: 1.6,
          paths: s.paths.stepped({ align: 1 }),
          value: (k, S, w, P) => P === null ? "–" : kn(a.bool[x] ? a.ys[x][P] === null ? null : a.ys[x][P] === 1 : a.ys[x][P])
        }))
      ],
      cursor: { drag: { x: !0, y: !1 }, points: { size: 6 } },
      legend: { live: !0 },
      hooks: {
        setCursor: [
          (b) => {
            const x = b.cursor.left ?? -1;
            if (this.hovering = x >= 0, x < 0) return;
            const k = b.posToVal(x, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(
              () => this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: k }, bubbles: !0, composed: !0 }))
            );
          }
        ],
        draw: [
          (b) => {
            if (this.hovering || !this.cursor) return;
            const x = b.valToPos(this.cursor, "x", !0);
            if (x < b.bbox.left || x > b.bbox.left + b.bbox.width) return;
            const k = b.ctx;
            k.save(), k.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63", k.setLineDash([4, 3]), k.lineWidth = 1.2 * devicePixelRatio, k.beginPath(), k.moveTo(x, b.bbox.top), k.lineTo(x, b.bbox.top + b.bbox.height), k.stroke(), k.restore();
          }
        ]
      }
    };
    this.plot = new s(f, p, n), this.plot.over.addEventListener("dblclick", () => {
      var b;
      return (b = this.plot) == null ? void 0 : b.setScale("x", { min: e.t0, max: e.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? v`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? v`<div class="box"></div>` : v`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
Oo.styles = Ft`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let Se = Oo;
Hn([
  j({ attribute: !1 })
], Se.prototype, "result");
Hn([
  j({ attribute: !1 })
], Se.prototype, "keys");
Hn([
  j({ attribute: !1 })
], Se.prototype, "labels");
Hn([
  j({ type: Number })
], Se.prototype, "cursor");
Hn([
  T()
], Se.prototype, "loaded");
Hn([
  T()
], Se.prototype, "failed");
Ht("yaac-trend", Se);
function _l(i) {
  return i.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function uo(i, t) {
  const e = new Set(t);
  if (!e.has(i)) return i;
  for (let n = 2; ; n++) if (!e.has(`${i}_${n}`)) return `${i}_${n}`;
}
function tr(i, t) {
  const e = structuredClone(i);
  return e.id = uo(`${i.id}_copy`, t), e.name = l("{name} (copy)", { name: i.name || i.id }), e.rev = 0, e.enabled = !1, e;
}
const fo = "yaac-plan";
function Cf(i, t) {
  const e = new Map(t.map((a) => [a.id, a])), n = [], s = /* @__PURE__ */ new Set(), o = (a) => {
    for (const r of a) {
      if (!Wt(r.type)) continue;
      const c = r.type.slice(He.length), h = e.get(c);
      !h || s.has(c) || (s.add(c), o(h.blocks), n.push(h));
    }
  };
  return o(i), n;
}
function Tf(i, t = []) {
  const { rev: e, enabled: n, ...s } = structuredClone(i);
  s.blocks = ua(s.blocks);
  const o = Cf(i.blocks, t).map(({ id: a, name: r, desc: c, inputs: h, outputs: p, blocks: d, wires: u }) => ({ id: a, name: r, desc: c, inputs: h, outputs: p, blocks: ua(d), wires: u }));
  return JSON.stringify({ kind: fo, plan: s, ...o.length ? { types: o } : {} }, null, 2);
}
function Pf(i) {
  try {
    const t = JSON.parse(i);
    return (t == null ? void 0 : t.kind) !== fo || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, blocks: Ji(e.blocks), desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function er(i, t) {
  const e = (n) => JSON.stringify([n.inputs, n.outputs, n.blocks, n.wires]);
  return e(i) === e(t);
}
function Nf(i, t, e) {
  const n = (s) => {
    for (const o of s) {
      if (!Wt(o.type)) continue;
      const a = e.get(o.type.slice(He.length));
      a && (o.type = on(a));
    }
  };
  n(i.blocks);
  for (const s of t)
    n(s.blocks), s.id = e.get(s.id) ?? s.id;
}
function zf(i) {
  return `yaac_${_l(i.id)}.json`;
}
function Bf(i, t) {
  let e;
  try {
    e = JSON.parse(i);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const n = e, s = n && typeof n == "object" && n.kind === fo ? n.plan : n;
  if (!s || typeof s != "object" || !Array.isArray(s.blocks) || !Array.isArray(s.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = _l(typeof s.id == "string" && s.id ? s.id : String(s.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 3 },
    ...s,
    blocks: Ji(s.blocks),
    id: uo(o, t),
    name: typeof s.name == "string" ? s.name : o,
    rev: 0,
    enabled: !1
  };
}
function Rf(i) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const n of i) {
    const s = String(((e = n.params) == null ? void 0 : e.entity_id) ?? "").trim();
    s.includes(".") && (t.get(s) ?? t.set(s, []).get(s)).push(n.id);
  }
  return t;
}
const Lf = (i) => i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function Cl(i) {
  return [...i.message ?? [], i.exception ?? ""].join(`
`);
}
function Df(i, t) {
  const e = Rf(t);
  if (!e.size) return [];
  const n = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${Lf(o)}(?![\\w])`)]), s = [];
  for (const o of i) {
    const a = Cl(o), r = n.filter(([, c]) => c.test(a)).map(([c]) => c);
    r.length && s.push({ entry: o, entities: r, blocks: [...new Set(r.flatMap((c) => e.get(c)))] });
  }
  return s.sort((o, a) => a.entry.timestamp - o.entry.timestamp);
}
function If(i, t) {
  return i.filter((e) => e.entry.timestamp > t).length;
}
function jf(i) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const n of i) {
    const s = n.entry.level.toUpperCase();
    (!e || t.indexOf(s) < t.indexOf(e)) && (e = s);
  }
  return e;
}
const Hf = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error"], Tl = 2e3;
function ks(i, t, e = Tl) {
  if (!t.length) return i;
  const n = /* @__PURE__ */ new Map();
  for (const o of i) n.set(o.seq, o);
  for (const o of t) n.set(o.seq, o);
  const s = [...n.values()].sort((o, a) => o.seq - a.seq);
  return s.length > e ? s.slice(s.length - e) : s;
}
const Uf = { plan: "", entity: "", kinds: [] };
function Wf(i, t) {
  const e = new Set(t.kinds), n = [];
  for (let s = i.length - 1; s >= 0; s--) {
    const o = i[s];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || n.push(o);
  }
  return n;
}
function Vf(i) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const n of i)
    n.plan && t.add(n.plan), n.entity && e.add(n.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class Ff {
  constructor(t = Tl) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = ks([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = ks(this.held, t.entries, this.max) : this.entries = ks(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = ks(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function qf(i) {
  return i.kind === "write_failed" || i.kind === "block_error" || i.kind === "plan" && i.text.startsWith("error") ? "error" : i.kind === "write_blocked" || i.kind === "plan" && i.text.startsWith("fallback") ? "warning" : "";
}
function de(i) {
  return i == null ? "–" : typeof i == "boolean" ? l(i ? "on" : "off") : String(typeof i == "number" ? Math.round(i * 1e3) / 1e3 : i);
}
function Kf(i) {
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
function nr(i) {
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
function sr(i) {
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
function Gf(i) {
  const t = `${de(i.old)} → ${de(i.new)}`, e = i.block ? i.port ? `${i.block}.${i.port}` : i.block : "";
  switch (i.kind) {
    case "write":
      return l("{entity}: {change}", { entity: i.entity, change: t });
    case "write_blocked":
      return l("{entity}: {value} not written (write protection)", { entity: i.entity, value: de(i.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: i.entity, value: de(i.new), error: i.text });
    case "hand":
      return i.new === null || i.new === void 0 ? l("{target}: manual mode off", { target: e }) : l("{target}: manual {value}", { target: e, value: de(i.new) });
    case "force":
      return i.new === null || i.new === void 0 ? l("{target}: released", { target: e }) : l("{target}: forced to {value}", { target: e, value: de(i.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: e, what: i.text, rev: de(i.new) });
    case "plan":
      return i.new !== null && i.new !== void 0 ? `${sr(i.text)} (rev ${de(i.new)})` : sr(i.text);
    case "save":
      return i.text === "type" ? l("block type {id} saved (rev {rev})", { id: i.block, rev: de(i.new) }) : l("saved (rev {rev})", { rev: de(i.new) });
    case "block_error":
      return l("{target}: {error}", { target: e, error: i.text });
    default:
      return i.text;
  }
}
function ir(i) {
  return i.plan ? { plan: i.plan, block: i.block ? i.block.split("/")[0] : "" } : null;
}
function _s(i) {
  const t = i.trim();
  return t === ve ? "" : t;
}
function Ws(i) {
  var t;
  return ((t = i.group) == null ? void 0 : t.trim()) || ve;
}
function or(i, t) {
  return Ws(i) === (t.trim() || ve) ? null : _s(t);
}
function Xf(i, t, e) {
  return !e.trim() || Ws({ group: e }) === t ? [] : i.filter((n) => Ws(n) === t).map((n) => n.id);
}
function ar(i) {
  var t, e;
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
    const n = !!((t = i.type.used_by) != null && t.plans.length || (e = i.type.used_by) != null && e.types.length);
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
    { action: "rename-group", label: "Rename group", disabled: i.group === ve }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
const Cs = ["auto", "light", "dark"], Pl = "yaac-theme";
function Jf(i, t, e) {
  return i !== "auto" ? i : t ?? e ? "dark" : "light";
}
function Zf(i) {
  return Cs[(Cs.indexOf(i) + 1) % Cs.length];
}
function Yf() {
  try {
    const i = localStorage.getItem(Pl);
    return Cs.includes(i) ? i : "auto";
  } catch {
    return "auto";
  }
}
function Qf(i) {
  try {
    localStorage.setItem(Pl, i);
  } catch {
  }
}
const tm = Ft`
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
`, em = "0.20.0";
var nm = Object.defineProperty, tt = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && nm(t, e, s), s;
};
const Si = (i) => {
  var t;
  return !!((t = window.matchMedia) != null && t.call(window, i).matches);
}, Xn = "\0new", sm = /* @__PURE__ */ new Set(), Mi = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function $s(i) {
  return i ? i.status === "fallback" && i.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: i.fallback_rev })}
${Ut(i.error ?? "")}` : Ut(i.error ?? "") : "";
}
const rr = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, _o = class _o extends Gt {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = Yf(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simStart = Ep(localStorage.getItem("yaac-simstart")), this.starting = null, this.simPending = null, this.onlinePending = null, this.btLimit = jd(localStorage.getItem("yaac-btlimit")), this.btScenario = "", this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.layout = Sa(window.innerWidth, window.innerHeight), this.navDrawer = !1, this.libDrawer = !1, this.toolMenu = null, this.locked = Lp(localStorage.getItem("yaac-lock"), Si("(pointer: coarse)"), Si("(any-pointer: fine)")), this.resizer = new ResizeObserver(() => this.measure()), this.onViewport = () => this.style.setProperty("--yaac-kb", `${Rp(window.innerHeight, window.visualViewport)}px`), this.navPress = null, this.dropSheet = "", this.navCtx = null, this.refCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = Uf, this.evVersion = 0, this.tail = new Ff(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate(), this.navDown = (e) => {
      var o, a, r;
      if (e.pointerType !== "touch" || (a = (o = e.target).closest) != null && a.call(o, "input")) return;
      const n = e.target, s = { timer: 0, x: e.clientX, y: e.clientY, fired: !1 };
      s.timer = window.setTimeout(() => {
        var c;
        this.navPress === s && (s.fired = !0, (c = navigator.vibrate) == null || c.call(navigator, 15), n.dispatchEvent(new MouseEvent("contextmenu", { bubbles: !0, composed: !0, cancelable: !0, clientX: s.x, clientY: s.y })));
      }, vl), clearTimeout((r = this.navPress) == null ? void 0 : r.timer), this.navPress = s;
    }, this.navMove = (e) => {
      const n = this.navPress;
      n && !n.fired && js({ x: n.x, y: n.y }, { x: e.clientX, y: e.clientY }) && (clearTimeout(n.timer), this.navPress = null);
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
    const t = Sa(this.clientWidth, this.clientHeight);
    (t.size !== this.layout.size || t.short !== this.layout.short || t.drawers !== this.layout.drawers) && (this.layout = t), t.drawers || (this.navDrawer = this.libDrawer = !1);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), clearInterval(this.logTimer), this.stopEvents(), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia), this.resizer.disconnect(), (e = window.visualViewport) == null || e.removeEventListener("resize", this.onViewport);
  }
  willUpdate(t) {
    var e, n, s, o;
    this.hass && Gl(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new wc(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", Jf(this.themeMode, (s = (n = this.hass) == null ? void 0 : n.themes) == null ? void 0 : s.darkMode, !!((o = this.media) != null && o.matches))), this.setAttribute("layout", this.layout.size), this.toggleAttribute("short", this.layout.short), this.toggleAttribute("drawers", this.layout.drawers);
  }
  /** The edit lock is offered on small layouts and touch screens only (a desktop never sees it). */
  get lockable() {
    return this.layout.size !== "full" || Si("(pointer: coarse)");
  }
  /** Online or simulation: blocks can be dragged (positions only). */
  get movable() {
    return Dp({
      live: !!this.live,
      drill: this.drill.length > 0,
      backtest: !!this.backtest,
      revision: !!this.revView,
      locked: this.lockable && this.locked
    });
  }
  /** Undo or redo; online only moves of blocks (structural steps wait for edit mode). */
  undoRedo(t) {
    const e = this.editor;
    if (!e) return;
    !!this.live || !!this.backtest || !!this.revView ? this.movable && (t ? e.redoMove() : e.undoMove()) : t ? e.redo() : e.undo();
  }
  toggleLock() {
    this.locked = !this.locked, localStorage.setItem("yaac-lock", this.locked ? "1" : "0"), this.notify(this.locked ? l("View only: tap shows, drag pans") : l("Editing unlocked"));
  }
  /** HA menu button (opens the HA sidebar on a phone); a plain button if HA's element is not loaded. */
  renderMenuButton() {
    var t;
    return !this.narrow && ((t = this.hass) == null ? void 0 : t.dockedSidebar) !== "always_hidden" ? "" : customElements.get("ha-menu-button") ? v`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>` : v`<button class="hamenu" title=${l("Menu")}
      @click=${() => this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }))}>${st("menu", 20)}</button>`;
  }
  toolState() {
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id;
    return {
      editor: !!t,
      online: !!this.live || !!this.backtest || !!this.revView,
      typeEdit: !!this.typeEdit,
      saved: this.plans.some((n) => n.id === e),
      movable: this.movable,
      canUndo: !!(this.live || this.backtest || this.revView ? t != null && t.history.canUndoMove : t != null && t.history.canUndo),
      canRedo: !!(this.live || this.backtest || this.revView ? t != null && t.history.canRedoMove : t != null && t.history.canRedo),
      single: !!(t != null && t.singleBlock),
      selection: (t == null ? void 0 : t.selection.size) ?? 0,
      theme: rr[this.themeMode]
    };
  }
  openToolMenu(t) {
    const e = t.currentTarget.getBoundingClientRect();
    this.toolMenu = this.toolMenu ? null : { x: Math.max(8, Math.min(e.right - 230, window.innerWidth - 238)), y: e.bottom + 4 };
  }
  toolAction(t) {
    const e = this.editor;
    this.toolMenu = null, t === "new" ? this.newPlan() : t === "duplicate" ? this.duplicate() : t === "export" ? this.exportCurrent() : t === "import" ? this.importFile() : t === "delete" ? this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent() : t === "settings" ? this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" } : t === "versions" ? this.dialog = { kind: "history" } : t === "undo" ? this.undoRedo(!1) : t === "redo" ? this.undoRedo(!0) : t === "properties" ? this.editBlock((e == null ? void 0 : e.singleBlock) ?? null) : t === "arrange" ? this.arrange() : t === "snippet" ? this.saveSnippet() : t === "deleteSelection" ? e == null || e.deleteSelection() : t === "theme" && this.toggleTheme();
  }
  renderToolMenu() {
    const t = this.toolMenu;
    if (!t) return "";
    const e = (n) => {
      n.preventDefault(), this.toolMenu = null;
    };
    return v`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu tools" role="menu" style="left:${t.x}px;top:${t.y}px;max-height:calc(100dvh - ${t.y + 8}px - var(--yaac-sab))"
        @keydown=${(n) => n.key === "Escape" && e(n)}>
        ${Np(this.toolState()).map(
      (n) => n ? v`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => this.toolAction(n.action)}>${l(n.label)}</button>` : v`<hr />`
    )}
      </div>`;
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = Ro(this.catalog);
    for (const n of this.catalog) (t = this.editor) == null || t.model.catalog.set(n.type, n);
    (e = this.editor) == null || e.syncStale(), this.snippets = ei(this.snippets);
  }
  toggleTheme() {
    this.themeMode = Zf(this.themeMode), Qf(this.themeMode);
  }
  async init() {
    try {
      this.catalog = Ro(await this.api.catalog()), this.loadCodePolicy(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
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
      this.snippets = ei(await this.api.snippets());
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
    this.catalog = Hh(this.catalog, this.blockTypes);
    const t = (e = this.editor) == null ? void 0 : e.model.catalog;
    if (t) {
      for (const n of [...t.keys()]) Wt(n) && t.delete(n);
      for (const n of this.catalog) Wt(n.type) && t.set(n.type, n);
      this.editor.syncStale(), this.requestUpdate();
    }
  }
  /** Save the selected blocks as a snippet (same name = overwrite after confirm). */
  async saveSnippet() {
    var a;
    const t = this.editor, e = (t == null ? void 0 : t.selection.list()) ?? [];
    if (!t || !e.length) return this.notify(l("Select blocks first"), "error");
    const n = (a = prompt(l("Snippet from {n} blocks – name:", { n: e.length }), "")) == null ? void 0 : a.trim();
    if (!n) return;
    const s = this.snippets.find((r) => !r.builtin && r.name.toLowerCase() === n.toLowerCase());
    if (s && !confirm(l("Overwrite snippet “{name}”?", { name: s.name }))) return;
    const o = ef(t.model, e, n, (s == null ? void 0 : s.id) ?? nf(n, this.snippets.map((r) => r.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = ei(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: n }));
    } catch (r) {
      this.fail(r);
    }
  }
  insertSnippet(t) {
    var a;
    const e = this.editor, n = this.snippets.find((r) => r.id === t);
    if (!e || !n || this.live) return;
    const s = (a = this.renderRoot.querySelector("yaac-canvas")) == null ? void 0 : a.getBoundingClientRect(), o = e.insertSnippet(n, s ? { x: s.width / 3, y: s.height / 3 } : void 0);
    this.snippetInserted(n.name, o);
  }
  /** Toast after inserting a snippet: how many blocks still need an entity. */
  snippetInserted(t, e) {
    const n = this.editor;
    if (!n || !e.length) return;
    const s = e.map((a) => n.model.block(a)).filter((a) => a !== void 0), o = ad(s, n.model.catalog);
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
    const s = this.editor, o = s ? Tc(s.refs, s.model.plan, t) : [];
    if (!s || !o.length) return this.notify(l("No counterpart for this reference"), "error");
    if (o.length > 1) {
      const a = e ?? window.innerWidth / 2, r = n ?? window.innerHeight / 3, c = (o.length + 1) * 32 + 20;
      this.refCtx = {
        x: Math.max(4, Math.min(a, window.innerWidth - 264)),
        y: r + c > this.viewBottom() - 8 ? Math.max(8, r - c) : r,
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
    return v`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" aria-label=${l("Jump to")} style="left:${t.x}px;top:${t.y}px"
        @keydown=${(n) => n.key === "Escape" && e(n)}>
        <div class="ctxhead">${l("Jump to")}</div>
        ${t.entries.map(
      (n) => v`<button role="menuitem" class=${n.current ? "cur" : ""} @click=${() => void this.jumpTo(n)}>${n.label}</button>`
    )}
      </div>`;
  }
  setEditor(t) {
    var e;
    this.typeEdit = null, this.closeRevision(), this.stopLive(), (e = this.unsub) == null || e.call(this), this.dialog = null, t.serverRefs = this.refs;
    try {
      t.history.persist(new ql(t.model.plan.id, localStorage));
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
    this.setEditor(new _e(e, Ge(this.catalog))), this.notify(""), n && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var n;
    (n = this.editor) != null && n.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new _e(t, Ge(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(tr(t.model.toJSON(), this.plans.map((e) => e.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([Tf(t, this.blockTypes)], { type: "application/json" })), n = document.createElement("a");
    n.href = e, n.download = zf(t), n.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var n;
      const e = (n = t.files) == null ? void 0 : n[0];
      if (e)
        try {
          const s = await e.text(), o = Bf(s, this.plans.map((p) => p.id)), a = Pf(s), r = await this.importTypes(o, a), c = da(o.blocks, a), h = r ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: r }) : l("“{name}” imported – save to create it", { name: o.name });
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
    const n = new Map(this.blockTypes.map((r) => [r.id, r])), s = /* @__PURE__ */ new Set([...n.keys(), ...e.map((r) => r.id)]), o = /* @__PURE__ */ new Map(), a = [];
    for (const r of e) {
      const c = n.get(r.id), h = this.blockTypes.find((p) => p.id.startsWith(`${r.id}_`) && /^\d+$/.test(p.id.slice(r.id.length + 1)) && er(p, r));
      if (!c) a.push(r);
      else {
        if (er(c, r)) continue;
        if (h) o.set(r.id, h.id);
        else {
          const p = uo(r.id, s);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: r.name, id: r.id, copy: p })
          ) && (s.add(p), o.set(r.id, p), a.push(r));
        }
      }
    }
    Nf(t, e, o);
    for (const r of a) await this.api.saveType(r, null);
    return a.length && await this.loadTypes(), a.length;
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
    const e = `plan_${Date.now().toString(36)}`, n = kr(e, l("New plan"));
    t && (n.group = t), this.setEditor(new _e(n, Ge(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t) {
      if (this.typeEdit) return this.saveTypeSheet();
      try {
        const e = t.model.toJSON(), n = await this.api.savePlan(e, e.rev);
        t.model.plan.rev = n.rev, t.model.plan.enabled = n.enabled, Fh(t.model.plan, n.plan), t.history.markSaved();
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
        const s = new _e(n.plan, Ge(this.catalog));
        s.serverRefs = this.refs;
        const o = s.onChange(() => this.requestUpdate(), !1);
        this.revView = { info: n, editor: s, changes: Du(n.plan, e.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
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
        e.history.markSaved(), this.setEditor(new _e(o.plan, Ge(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: t, next: o.rev }));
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
        (n = this.editor) == null || n.history.markSaved(), await this.refresh(), this.setEditor(new _e(s.plan, Ge(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: s.name || t.id, rev: s.rev }));
      } catch (s) {
        this.fail(s);
      }
  }
  /** Banner of a shown revision: read only, what differs from the current plan, restore and close. */
  renderRevBar() {
    const t = this.revView;
    if (!t) return "";
    const e = t.info;
    return v`<div class="crumbs revbar">
      <b>${l("Revision {rev} — read only", { rev: e.rev })}</b>
      <span class="ro">${Us(e.ts)}${e.user ? ` · ${e.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${Iu(t.changes)}</span>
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
    var s, o, a;
    if (((s = this.typeEdit) == null ? void 0 : s.id) === t || (o = this.editor) != null && o.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const e = this.blockTypes.find((r) => r.id === t);
    if (!e) return this.notify(l("Unknown block type {id}", { id: t }), "error");
    this.setEditor(new _e(Ml(e), Ge(this.catalog))), this.typeEdit = e;
    const n = ((a = e.used_by) == null ? void 0 : a.plans.length) ?? 0;
    this.notify(
      n === 1 ? l("Editing block type “{name}” – saving changes the plan that uses it", { name: e.name }) : n ? l("Editing block type “{name}” – saving changes {n} plans that use it", { name: e.name, n }) : ""
    );
  }
  /** Save the open type sheet; a change that breaks plans or types is only saved after confirming. */
  async saveTypeSheet() {
    var o;
    const t = this.editor, e = this.typeEdit;
    if (!t || !e) return;
    const { type: n, problems: s } = Zu(t.model.plan, t.model.catalog, e);
    if (s.length) return this.notify(s.join(" · "), "error");
    try {
      let a;
      try {
        a = await this.api.saveType(n, e.rev);
      } catch (c) {
        if (!(c instanceof Mn) || c.code !== "type_impact" || !c.impact) throw c;
        const h = Yu(c.impact, (d) => this.planName(d)), p = `${l("This change breaks:")}
${h}

${l("Save anyway? Plans that no longer run keep running their last working version.")}`;
        if (!confirm(p)) return;
        a = await this.api.saveType(n, e.rev, !0);
      }
      t.model.plan.rev = a.rev, t.history.markSaved(), await this.refresh(), this.typeEdit = this.blockTypes.find((c) => c.id === a.id) ?? a;
      const r = ((o = this.typeEdit.used_by) == null ? void 0 : o.plans.length) ?? 0;
      this.notify(
        r === 1 ? l("Block type saved (revision {rev}), 1 plan uses it", { rev: a.rev }) : r ? l("Block type saved (revision {rev}), {n} plans use it", { rev: a.rev, n: r }) : l("Block type saved (revision {rev})", { rev: a.rev })
      );
    } catch (a) {
      this.fail(a);
    }
  }
  /** Save area ``frame`` as a new block type, optionally replacing the area with an instance. */
  async saveAreaAsType(t, e) {
    const n = this.editor;
    if (!n) return;
    const { type: s, problems: o } = Da(n.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(s, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: a, id: r } = Gu(n.model, t, s);
        n.history.run(a), n.selection.set([r]);
      }
      this.notify(
        e.replace ? l("Block type “{name}” saved – the area is now one block, save the plan to keep it", { name: s.name }) : l("Block type “{name}” saved – it is in the library under “My blocks”", { name: s.name })
      );
    } catch (a) {
      this.fail(a);
    }
  }
  /** New name and description of a stored type (saved at once; the open sheet keeps its edits). */
  async setTypeMeta(t, e) {
    var s;
    const n = this.blockTypes.find((o) => o.id === t);
    if (n)
      try {
        const { ports: o, used_by: a, ...r } = n, c = await this.api.saveType({ ...r, name: e.name, desc: e.desc }, n.rev);
        this.closeDialog(), await this.refresh(), ((s = this.typeEdit) == null ? void 0 : s.id) === t && this.editor && (this.typeEdit = { ...this.typeEdit, name: c.name, desc: c.desc, rev: c.rev }, this.editor.model.plan.name = c.name, this.editor.model.plan.rev = c.rev), this.notify(l("Block type “{name}” saved", { name: c.name }));
      } catch (o) {
        this.fail(o);
      }
  }
  /** Delete a block type that nothing uses. */
  async deleteType(t) {
    var s, o, a, r;
    const e = this.blockTypes.find((c) => c.id === t);
    if (!e) return;
    const n = [...(((s = e.used_by) == null ? void 0 : s.plans) ?? []).map((c) => this.planName(c)), ...((o = e.used_by) == null ? void 0 : o.types) ?? []];
    if (n.length) return this.notify(l("“{name}” is used by {list} – remove its blocks there first", { name: e.name, list: n.join(", ") }), "error");
    if (confirm(l("Delete block type “{name}” permanently?", { name: e.name || t })))
      try {
        await this.api.deleteType(t);
        const c = ((a = this.typeEdit) == null ? void 0 : a.id) === t;
        c && ((r = this.editor) == null || r.history.markSaved()), await this.refresh(), c && (this.plans.length ? await this.open(this.plans[0].id) : this.newPlan()), this.notify(l("Block type deleted"));
      } catch (c) {
        this.fail(c);
      }
  }
  /** Write queued reference renames into the other plans (each plan saved once). */
  async saveRefRenames(t) {
    let e = 0;
    for (const n of new Set(t.map((s) => s.plan_id))) {
      const s = await this.api.getPlan(n), o = zc(s, t.filter((a) => a.plan_id === n));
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
    const n = new Gs(), s = {};
    this.dialog = null, this.onlinePending = s, this.starting = "online";
    try {
      const o = await this.api.subscribeLive(e, (a) => {
        n.apply(a), this.live === n && (this.liveVersion = n.version, n.deleted && (this.stopLive(), this.notify(l("Plan was deleted"), "error")));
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
    const t = Op(this.simStart, Date.now() / 1e3);
    return "error" in t ? (this.notify(t.error, "error"), null) : t.start;
  }
  setSimStart(t) {
    this.simStart = { ...this.simStart, ...t }, localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }
  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  async openSim(t, e) {
    var p, d;
    const n = new Mp(), s = {}, o = this.sim;
    this.simPending = s, this.starting = "sim";
    const a = e === "now" ? Ap(this.simStart, this.planRunning(t)) : "fresh", r = xi(t.model.plan, this.simStart.scenario), c = { plan: t.model.plan, start: e, states: a, speed: 1, playing: !0, ...r ? { scenario: r } : {} }, h = (u) => {
      var g, b, x, k;
      const m = (g = n.info) == null ? void 0 : g.error, y = ((b = n.info) == null ? void 0 : b.block_errors) ?? 0;
      if (n.apply(u), this.sim !== n) return;
      this.liveVersion = n.version, this.requestUpdate();
      const f = (x = n.info) == null ? void 0 : x.last_block_error;
      u.ended ? (this.stopLive(), this.notify(u.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : (k = n.info) != null && k.error && !m ? this.notify(`${l("Simulation stopped with an error")}: ${Ut(n.info.error)}`, "error") : !y && f && this.notify(ro(f), "error");
    };
    try {
      let u;
      try {
        u = await this.api.subscribeSim(c, h);
      } catch (y) {
        if (!(y instanceof Mn && y.code === "too_many_sessions" && o && this.sim === o)) throw y;
        if ((p = this.simUnsub) == null || p.call(this), this.simUnsub = void 0, this.simPending !== s) return;
        u = await this.api.subscribeSim(c, h);
      }
      const m = this.backtest || this.live && this.live !== (o == null ? void 0 : o.live);
      if (this.simPending !== s || this.editor !== t || m) return u();
      (d = this.simUnsub) == null || d.call(this), this.simUnsub = u, this.sim = n, clearInterval(this.simAlive), this.simAlive = setInterval(() => {
        const y = this.sim;
        y && kp(y, document.visibilityState === "visible") && this.api.simControl(y.session, { action: "keepalive" }).catch(() => {
        });
      }, wp), this.live = n.live, this.drill = [], this.liveVersion = n.version, n.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: n.missing.join(", ") }), "error");
    } catch (u) {
      this.simPending === s && this.fail(u);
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
  scenarioSelect(t, e, n = !1) {
    const s = this.editor, o = s ? $n(s.model.plan) : [];
    if (!o.length) return "";
    const a = s ? xi(s.model.plan, t) : "";
    return v`<select title=${l("Scenario: hand changes applied at their time after the start")} ?disabled=${n}
      @change=${(r) => e(r.target.value)}>
      <option value="" ?selected=${!a}>${l("Scenario: none")}</option>
      ${o.map((r) => v`<option value=${r.name} title=${xl(r)} ?selected=${r.name === a}>${l("Scenario: {name}", { name: r.name })}</option>`)}
    </select>`;
  }
  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  async saveScenario(t) {
    const e = this.editor, n = this.sim;
    if (!(!e || !(n != null && n.session)))
      try {
        const s = await this.api.simScenario(n.session);
        if (this.editor !== e) return;
        e.setScenarios(Tu($n(e.model.plan), t, s.overrides)), this.closeDialog(), this.requestUpdate(), s.full ? this.notify(l("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name: t, n: s.overrides.length }), "error") : this.notify(l("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name: t, n: s.overrides.length }));
      } catch (s) {
        this.fail(s);
      }
  }
  deleteScenario(t) {
    const e = this.editor;
    e && (e.setScenarios(Pu($n(e.model.plan), t)), this.requestUpdate());
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const t = this.editor;
    if (!t) return "";
    const e = Object.entries(zi(t.model.plan)), n = e.length, s = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...e.map(([o, a]) => `${o}: ${lp(a)}`)];
    return v`<button class=${n ? "on" : ""} title=${s.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${n ? ` (${n})` : ""}</button>`;
  }
  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  simNotes(t) {
    const e = t.stillMissing(), n = Object.entries(t.assumed), s = [l("Inputs not fed from Home Assistant:"), ...n.map(([o, a]) => `${o}: ${ka(a)}`)].join(`
`);
    return v`${e.length ? v`<span class="chip warn" title=${l("Click an input to set its value")}>${st("warning", 12)} ${l("No start value: {ids}", { ids: e.join(", ") })}</span>` : ""}
    ${n.length ? v`<span class="chip" title=${s}>${l("Assumed inputs: {n}", { n: n.length })}</span>` : ""}
    ${t.pastHistory && t.historyEnd !== null ? v`<span class="chip warn" title=${l("The recorded history ends at {time}: the inputs hold their last value since", { time: Ri(t.historyEnd) })}>${l("History over")}</span>` : ""}`;
  }
  /** Block states at the start: fresh or taken over from the running plan (start from now only). */
  statesSelect() {
    const t = this.editor, e = !!t && this.simStart.from === "now" && this.planRunning(t), n = l("Block states (timers, counters, latches, ...) at the start: fresh, or where the running plan is now"), s = e && this.simStart.states === "live";
    return v`<select title=${e ? n : `${n}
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
    return v`<div class="sim-bar">
      ${e.playing ? v`<button title=${l("Pause")} ?disabled=${n} @click=${() => this.simControl({ action: "pause" })}>${st("pause", 14)}</button>` : v`<button title=${l("Play")} ?disabled=${n} @click=${() => this.simControl({ action: "play" })}>${st("play", 14)}</button>`}
      <button title=${l("Step: to the next timer or input change")} ?disabled=${n} @click=${() => this.simControl({ action: "step" })}>${st("step", 14)}</button>
      <span class="sep"></span>
      ${mp.map(
      (s) => v`<button class=${e.speed === s ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: s })}
          @click=${() => this.simControl({ action: "speed", speed: s })}>${s}×</button>`
    )}
      <span class="sep"></span>
      ${yp.map(
      (s) => v`<button title=${l("Jump ahead (clicks while a jump runs add up)")} ?disabled=${n || !vp(e)} @click=${() => this.simControl({ action: "jump", seconds: s.s })}>${l(s.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${Ri(e.now)}</span>
      <span class="muted">${t.elapsed()}</span>
      ${e.target !== null ? v`<span class="muted" title=${l("Simulated time still to run")}>${l("Running…")} ${gp(e)}</span>` : ""}
      ${e.slow ? v`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${e.done && !e.error ? v`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${e.error ? v`<span class="chip warn" title=${Ut(e.error)}>${st("warning", 12)} ${l("Error")}</span>` : ""}
      ${((s) => s ? v`<span class="chip warn" title=${s.title}>${st("warning", 12)} ${s.label}</span>` : "")(xp(e))}
      ${this.simNotes(t)}
      ${e.overrides_full ? v`<span class="chip warn" title=${l("A scenario saved from this simulation misses the later hand changes")}>${l("Only the first 1000 hand changes recorded")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${l("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => this.dialog = { kind: "scenarios" }}>${l("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(s) => {
      const o = s.target.value;
      this.setSimStart(o === "history" && !this.simStart.at ? { from: o, at: mi(Date.now() / 1e3 - 86400) } : { from: o });
    }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history" ? v`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${mi(Date.now() / 1e3 - _n)} max=${mi(Date.now() / 1e3)} @change=${(s) => this.setSimStart({ at: s.target.value })} />` : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (s) => this.setSimStart({ scenario: s }))}
      <button title=${l("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${l("Restart")}</button>
      ${this.simStarting ? v`<span class="muted">${l("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${$p(e)}>${l("Writes")}: ${t.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${st("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(t = ((e) => (e = this.backtest) == null ? void 0 : e.range)() ?? "24 h") {
    var c;
    const n = this.editor;
    if (!n) return;
    this.live && this.stopLive(), this.closeRevision();
    const s = ((c = xa.find((h) => h.id === t)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), a = this.backtest, r = { range: t, loading: !0, keys: (a == null ? void 0 : a.keys) ?? [], cursor: o, result: a == null ? void 0 : a.result };
    this.backtest = r, this.dialog = null;
    try {
      const h = n.model.plan, p = xi(h, this.btScenario), d = await this.api.replay({ plan: h, t0: o - s, t1: o, points: 1500, max_seconds: this.btLimit, ...p ? { scenario: p } : {} });
      if (this.backtest !== r || this.editor !== n) return;
      const u = r.keys.length ? r.keys.filter((y) => y in d.series) : qd(h, d);
      this.backtest = { ...r, loading: !1, result: d, keys: u, live: wa(d, o) }, this.liveVersion++;
      const m = bp(d);
      d.error ? this.notify(`${l("Backtest stopped with an error")}: ${Ut(d.error)}`, "error") : d.truncated && d.t_end ? this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(d.t_end), s: this.btLimit }), "error") : m && this.notify(m, "error");
    } catch (h) {
      this.backtest === r && (this.backtest = { ...r, loading: !1 }), this.fail(h);
    }
  }
  setLimit(t) {
    this.btLimit = t, localStorage.setItem("yaac-btlimit", String(t));
  }
  setCursor(t) {
    const e = this.backtest;
    e != null && e.result && (this.backtest = { ...e, cursor: t, live: wa(e.result, t) }, this.liveVersion++);
  }
  pickPort(t, e, n) {
    const s = this.backtest, o = this.editor;
    if (!(s != null && s.result) || !o) return;
    const a = Kd(o.model.plan, t, e, n);
    if (!(a in s.result.series)) return this.notify(l("No values recorded for {key}", { key: a }), "error");
    if (!ul(s.result.series[a]) && !s.keys.includes(a))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: a }));
    this.backtest = { ...s, keys: Gd(s.keys, a) };
  }
  /** Legend names: block id and port, with the entity of input/output blocks. */
  trendLabels(t) {
    var s;
    const e = this.editor, n = {};
    for (const o of t) {
      const [a] = o.split("."), r = (s = e == null ? void 0 : e.model.block(a)) == null ? void 0 : s.params.entity_id;
      n[o] = typeof r == "string" && r ? `${o} (${r})` : o;
    }
    return n;
  }
  renderTrend() {
    const t = this.backtest;
    if (!t) return "";
    const e = t.result, n = [];
    e != null && e.missing.length && n.push(l("No history: {ids}", { ids: e.missing.join(", ") }));
    for (const [a, r] of Object.entries((e == null ? void 0 : e.assumed) ?? {})) n.push(`${a}: ${ka(r)}`);
    const o = Object.keys((e == null ? void 0 : e.writes) ?? {}).map((a) => `${a}: ${Zd(e, a)}`).join(" · ");
    return v`<div class="trend">
      <div class="trend-bar">
        ${xa.map(
      (a) => v`<button class=${t.range === a.id ? "on" : ""} ?disabled=${t.loading} @click=${() => this.goBacktest(a.id)}>${a.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${t.loading} @click=${() => this.goBacktest()}>${st("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${t.loading}
          @change=${(a) => this.setLimit(Number(a.target.value))}>
          ${pl.map((a) => v`<option value=${a} ?selected=${a === this.btLimit}>${l("max. {s} s", { s: a })}</option>`)}
        </select>
        ${this.signalButton()}
        ${this.scenarioSelect(this.btScenario, (a) => {
      this.btScenario = a, this.goBacktest();
    }, t.loading)}
        ${t.loading ? v`<span class="muted">${l("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${e ? v`<span class="muted" title=${l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${o || "–"}</span>` : ""}
        ${n.length ? v`<span class="chip warn" title=${n.join(`
`)}>${st("warning", 12)} ${n.length}</span>` : ""}
      </div>
      <yaac-trend .result=${e} .keys=${t.keys} .labels=${this.trendLabels(t.keys)} .cursor=${t.cursor}
        @yaac-cursor=${(a) => this.setCursor(a.detail.t)}></yaac-trend>
    </div>`;
  }
  /** Online: open the inside of instance ``id`` of the shown sheet (read-only, live values). */
  drillInto(t) {
    var p;
    const e = ((p = this.drill.at(-1)) == null ? void 0 : p.editor) ?? this.editor, n = e == null ? void 0 : e.model.block(t);
    if (!this.live || !e || !n || !Wt(n.type)) return;
    const s = this.blockTypes.find((d) => on(d.id) === n.type);
    if (!s) return this.notify(l("Block type {id} not found", { id: n.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, a = new Set(e.model.plan.wires.filter((d) => d.to[0] === t).map((d) => d.to[1])), { plan: r, fed: c } = Ju(s, n, a), h = new _e(r, new Map(this.editor.model.catalog));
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
    const s = t.editor.model.plan.blocks.filter((a) => Wt(a.type)).map((a) => {
      var r;
      return { id: a.id, outputs: ((r = this.blockTypes.find((c) => on(c.id) === a.type)) == null ? void 0 : r.outputs) ?? [] };
    }), o = Ld(e, t.id, s);
    return this.scoped = { live: e, prefix: t.id, version: e.version, view: o }, o;
  }
  renderCrumbs() {
    if (!this.drill.length) return "";
    const t = this.editor;
    return v`<div class="crumbs">
      <a @click=${() => this.drill = []}>${t.model.plan.name || t.model.plan.id}</a>
      ${this.drill.map((e, n) => v`<span>›</span>${n === this.drill.length - 1 ? v`<b title=${e.id}>${e.id.split("/").at(-1)} (${e.name})</b>` : v`<a title=${e.id} @click=${() => this.drill = this.drill.slice(0, n + 1)}>${e.id.split("/").at(-1)} (${e.name})</a>`}`)}
      <span class="ro">${l("read-only")}</span>
      <button title=${l("Back (Esc)")} @click=${() => this.drill = this.drill.slice(0, -1)}>×</button>
    </div>`;
  }
  async setForce(t, e, n) {
    var o;
    const s = this.editor;
    if (!(!s || !this.live))
      try {
        const a = this.sim;
        let r;
        if (a) {
          const h = await this.api.simSet(a.session, Sp((o = s.model.block(t)) == null ? void 0 : o.type, t, e, n));
          a.setInfo(h.sim), r = h.forces;
        } else r = await this.api.force(s.model.plan.id, t, e, n);
        const c = this.live;
        if (!c) return;
        c.apply({ forces: r, removed: { forces: [...c.forces.keys()].filter((h) => !(h in r)) } }), this.liveVersion = c.version;
      } catch (a) {
        this.fail(a);
      }
  }
  /** Persisted manual mode from the online popup; updates the local plan without dirtying it. */
  async setHand(t, e, n) {
    var o, a, r;
    const s = this.editor;
    if (!(!s || this.sim)) {
      if (s.history.dirty) return this.notify(l("Save first: manual mode changes the saved plan"), "error");
      try {
        const c = await this.api.hand(s.model.plan.id, t, e, n), h = s.model.block(t);
        if (s.model.plan.rev = c.rev, h) {
          const p = { ...h.hand };
          c.hand ? p[e] = c.hand : delete p[e], Object.keys(p).length ? h.hand = p : delete h.hand;
        }
        this.requestUpdate(), (a = (o = this.shadowRoot) == null ? void 0 : o.querySelector("yaac-canvas")) == null || a.requestUpdate(), this.notify((r = c.hand) != null && r.on ? l("{port} in manual mode", { port: `${t}.${e}` }) : l("{port} back to automatic", { port: `${t}.${e}` })), await this.refresh();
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
    var r, c, h, p, d, u, m;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "history")
      return v`<yaac-history-dialog .api=${this.api} .planId=${t.model.plan.id} .planName=${t.model.plan.name}
        .viewing=${((r = this.revView) == null ? void 0 : r.info.rev) ?? 0}
        @close=${() => this.closeDialog()}
        @show=${(y) => void this.showRevision(y.detail.rev)}
        @restore=${(y) => void this.restoreRevision(y.detail.rev)}></yaac-history-dialog>`;
    if (e.kind === "refRename")
      return v`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(y) => {
        const f = y.detail.map((g) => ({ plan_id: g.plan_id, block_id: g.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, f), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "signals")
      return v`<yaac-signal-dialog .inputs=${sp(t.model.plan, t.model.catalog)} .signals=${zi(t.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(y) => this.applySignals(y.detail)}></yaac-signal-dialog>`;
    if (e.kind === "scenarios")
      return v`<yaac-scenario-dialog .scenarios=${$n(t.model.plan)} ?canSave=${!!((c = this.sim) != null && c.session) && !this.sim.ended}
        @close=${() => this.closeDialog()}
        @save=${(y) => void this.saveScenario(y.detail.name)}
        @delete=${(y) => this.deleteScenario(y.detail.name)}></yaac-scenario-dialog>`;
    if (e.kind === "plan")
      return v`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((y) => y.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((y) => y.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(y) => {
        const { sheetsOn: f, ...g } = y.detail;
        t.setPlanSettings(g), t.setSheetsOn(f), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const y = t.model.block(e.frame), f = ((y == null ? void 0 : y.comment) ?? "").split(/\r?\n/)[0].trim();
      return v`<yaac-type-dialog mode="area" .typeName=${f} .taken=${this.blockTypes.map((g) => g.id)}
        .problems=${(g) => Da(t.model, e.frame, g).problems}
        @close=${() => this.closeDialog()}
        @apply=${(g) => this.saveAreaAsType(e.frame, g.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const y = this.blockTypes.find((f) => f.id === e.id);
      return y ? v`<yaac-type-dialog mode="edit" .typeId=${y.id} .typeName=${y.name} .desc=${y.desc ?? ""}
        .usedBy=${[...(((h = y.used_by) == null ? void 0 : h.plans) ?? []).map((f) => this.planName(f)), ...((p = y.used_by) == null ? void 0 : p.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(f) => this.setTypeMeta(y.id, f.detail)}></yaac-type-dialog>` : "";
    }
    const n = t.model.block(e.id), s = n && Z(t.model.catalog, n);
    if (!n || !s) return "";
    const o = new Set(t.model.plan.wires.filter((y) => y.to[0] === n.id).map((y) => y.to[1])), a = {};
    if (this.live)
      for (const y of t.model.plan.wires.filter((f) => f.to[0] === n.id)) {
        const f = this.live.value(y.from[0], y.from[1]);
        typeof f == "number" && (a[y.to[1]] = f);
      }
    return v`<yaac-block-dialog .block=${n} .refNames=${Bc(t.refs)} .entry=${s} .wired=${o} .states=${((d = this.hass) == null ? void 0 : d.states) ?? {}} .baseUrl=${((m = (u = this.hass) == null ? void 0 : u.hassUrl) == null ? void 0 : m.call(u, "")) ?? ""} .liveInputs=${a}
      .codePolicy=${this.codePolicy} .codeCheck=${(y) => this.api.codeCheck(y)}
      .idError=${this.live ? void 0 : (y) => Gr(t.model, n.id, y)}
      ?typeActions=${!this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: n.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(n.type.slice(He.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(y) => {
      var k;
      const f = String(n.params.name ?? ""), g = String(((k = y.detail.params) == null ? void 0 : k.name) ?? f), b = g !== f ? Pc(t.refs, t.model.plan, n.id, f) : [];
      if (b.length) {
        this.dialog = { kind: "refRename", id: n.id, patch: y.detail, from: f, to: g, links: b };
        return;
      }
      const x = t.updateBlock(n.id, y.detail, [], y.detail.portMap);
      this.closeDialog(), x && this.live && this.tuneBlock(n.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav(t = !1) {
    const e = this.editor, n = e == null ? void 0 : e.model.plan.id, s = [...this.plans];
    if (e && !this.typeEdit && !s.some((c) => c.id === n) && s.push({ id: n, name: `${e.model.plan.name} (${l("new")})`, group: e.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen && !t)
      return v`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const o = !!this.live, a = s.find((c) => c.id === this.dragPlan), r = (c) => ({
      kind: "plan",
      plan: c,
      current: c.id === n,
      saved: this.plans.some((h) => h.id === c.id),
      online: o
    });
    return v`<nav class="nav ${t ? "drawer" : ""}" @contextmenu=${(c) => this.openNavMenu(c, { kind: "empty" })}
        @click=${t ? this.drawerClick : null}>
      <div class="navhead"><span>${l("Plans")}</span>${t ? v`<button class="navbtn" title=${l("Close")} @click=${() => this.navDrawer = !1}>✕</button>` : v`<button class="navbtn" title=${l("Collapse navigator")} @click=${() => this.toggleNav()}>«</button>`}</div>
      <div class="navtree" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp} @pointercancel=${this.navUp}
        @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${_c(s).map(
      (c) => {
        var h;
        return v`<details open class=${this.dropGroup === c.group ? "drop" : ""}
            @dragover=${(p) => {
          !a || or(a, c.group) === null || (p.preventDefault(), p.dataTransfer.dropEffect = "move", this.dropGroup = c.group);
        }}
            @dragleave=${(p) => {
          !p.currentTarget.contains(p.relatedTarget) && this.dropGroup === c.group && (this.dropGroup = "");
        }}
            @drop=${(p) => {
          p.preventDefault(), this.dropOnGroup(c.group);
        }}>
          <summary @contextmenu=${(p) => this.openNavMenu(p, { kind: "group", group: c.group })}>${((h = this.renaming) == null ? void 0 : h.kind) === "group" && this.renaming.key === c.group ? this.renameInput(c.group, (p) => this.renameGroup(c.group, p)) : l(c.group)}</summary>
          ${c.plans.map((p) => {
          var f;
          const d = p.id === n, u = d ? e.sheets : oe(p), m = (d ? e.model.plan.name : p.name) || p.id, y = ((f = this.renaming) == null ? void 0 : f.kind) === "plan" && this.renaming.key === p.id;
          return v`<div class="plan ${d ? "on" : ""} ${this.dragPlan === p.id ? "dragging" : ""}" title=${$s(p) || l(Mi[p.status] ?? p.status)}
                draggable=${y || t ? "false" : "true"}
                @dragstart=${(g) => {
            g.dataTransfer.setData("application/x-yaac-plan", p.id), g.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = p.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !d && !y && this.open(p.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: p.id }}
                @contextmenu=${(g) => this.openNavMenu(g, r(p))}>
                <span class="led ${p.status}"></span>${y ? this.renameInput(m, (g) => this.renamePlan(p.id, g)) : m}</div>
              ${u.length > 1 || d ? u.map(
            (g) => v`<div class="sheet ${d && e.sheet === g.id ? "on" : ""} ${ge(g) ? "" : "off"}"
                      title=${ge(g) ? g.name : `${g.name}: ${l("switched off, stopped")}`}
                      @contextmenu=${(b) => this.openNavMenu(b, d ? this.sheetTarget(e, g) : r(p))}
                      @click=${() => this.gotoSheet(p.id, g.id)}>${g.name}${ge(g) ? "" : v`<span class="offb">${l("off")}</span>`}</div>`
          ) : ""}`;
        })}</details>`;
      }
    )}
      ${this.blockTypes.length ? v`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${this.blockTypes.map((c) => {
      var d, u;
      const h = ((d = this.typeEdit) == null ? void 0 : d.id) === c.id, p = ((u = c.used_by) == null ? void 0 : u.plans.length) ?? 0;
      return v`<div class="plan ${h ? "on" : ""}" title=${`${c.desc || c.id}
${p === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: p })}`}
                @click=${() => !h && this.openType(c.id)}
                @contextmenu=${(m) => this.openNavMenu(m, { kind: "type", type: c, current: h })}>
                <span class="led type"></span>${c.name || c.id}</div>`;
    })}</details>` : ""}
      ${this.deleted.length ? v`<details class="deleted">
            <summary>${l("Deleted plans")} (${this.deleted.length})</summary>
            ${this.deleted.map(
      (c) => v`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: c.rev, time: Us(c.archived) })}${c.by ? ` (${c.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(c)}><span class="led"></span>${c.name}</div>`
    )}</details>` : ""}
      ${a ? v`<div class="newgroup ${this.dropGroup === Xn ? "drop" : ""}"
            @dragover=${(c) => {
      c.preventDefault(), this.dropGroup = Xn;
    }}
            @dragleave=${() => this.dropGroup === Xn && (this.dropGroup = "")}
            @drop=${(c) => {
      c.preventDefault(), this.dropOnGroup(Xn);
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
    return v`<input class="ren" .value=${t} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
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
    var a, r;
    if ((r = (a = t.target).closest) != null && r.call(a, "input")) return;
    t.preventDefault(), t.stopPropagation();
    const n = ar(e).length * 32 + 12, s = Math.max(4, Math.min(t.clientX, window.innerWidth - 204)), o = t.clientY + n > this.viewBottom() - 8 ? Math.max(8, t.clientY - n) : t.clientY;
    this.navCtx = { x: s, y: o, target: e };
  }
  renderNavMenu() {
    const t = this.navCtx;
    if (!t) return "";
    const e = (n) => {
      n.preventDefault(), this.navCtx = null;
    };
    return v`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" style="left:${t.x}px;top:${t.y}px"
        @keydown=${(n) => n.key === "Escape" && e(n)}>
        ${ar(t.target).map(
      (n) => n ? v`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => void this.navAction(n.action, t.target)}>${l(n.label)}</button>` : v`<hr />`
    )}
      </div>`;
  }
  /** Keep the context menu inside the window and focus its first entry; focus a new rename field. */
  updated(t) {
    var r;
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
    const a = this.viewBottom();
    o.bottom > a - 4 && (s.style.top = `${Math.max(4, a - o.height - 4)}px`), (r = s.querySelector("button:not([disabled])")) == null || r.focus();
  }
  async navAction(t, e) {
    var a, r;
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
        const p = c.removeSheet(h);
        p && this.notify(p, "error");
      }
      this.requestUpdate();
      return;
    }
    if (e.kind !== "plan") {
      t === "new" ? this.newPlan(e.kind === "group" ? _s(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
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
          s || await this.open(n.id), ((a = this.editor) == null ? void 0 : a.model.plan.id) === n.id && (this.dialog = { kind: "plan" });
          return;
        case "versions":
          s || await this.open(n.id), ((r = this.editor) == null ? void 0 : r.model.plan.id) === n.id && (this.dialog = { kind: "history" });
          return;
        case "duplicate":
          return this.loadUnsaved(tr(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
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
    if (!this.plans.some((a) => a.id === t)) {
      s == null || s.setPlanSettings(e);
      return;
    }
    const o = await this.api.setPlanMeta(t, e);
    if (s) {
      const a = s.model.plan;
      e.name !== void 0 && (a.name = o.name), e.group !== void 0 && (a.group = o.group || void 0), a.rev = o.rev;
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
    const n = Xf(this.plans, t, e), s = this.editor;
    try {
      for (const o of n) await this.setMeta(o, { group: _s(e) });
      s && !this.plans.some((o) => o.id === s.model.plan.id) && Ws(s.model.plan) === t && s.setPlanSettings({ group: _s(e) }), await this.refresh();
    } catch (o) {
      this.fail(o), await this.refresh();
    }
  }
  async dropOnGroup(t) {
    var o, a;
    const e = this.dragPlan;
    this.dragPlan = this.dropGroup = "";
    const n = this.plans.find((r) => r.id === e) ?? (((o = this.editor) == null ? void 0 : o.model.plan.id) === e ? this.editor.model.plan : void 0);
    if (!n) return;
    if (t === Xn) {
      const r = (a = prompt(l("Name of the new group"))) == null ? void 0 : a.trim();
      if (!r) return;
      t = r;
    }
    const s = or(n, t);
    if (s !== null)
      try {
        await this.setMeta(e, { group: s }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: n.name || e, group: l(s || ve) }));
      } catch (r) {
        this.fail(r);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? Df(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, n = t.model.plan.id, s = this.logSeen[n] ?? 0, o = If(e, s), a = jf(o ? e.filter((h) => h.entry.timestamp > s) : e), r = o ? a === "ERROR" || a === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
    return v`<button class="logbtn ${r}" title=${l("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${st(o ? "warning" : "list")}
        ${o ? v`<span class="n"><span>${o}</span></span>` : e.length ? v`<span>${e.length}</span>` : ""}</button>
      ${this.logOpen ? v`<div class="logpop">
            <header>
              <div class="tabs">
                <button class=${c === "events" ? "on" : ""} @click=${() => this.setLogTab("events")}>${l("Events")}</button>
                <button class=${c === "ha" ? "on" : ""} @click=${() => this.setLogTab("ha")}>${l("Home Assistant log")}${e.length ? ` (${e.length})` : ""}</button>
              </div>
              <span class="sp"></span>
              ${c === "events" ? v`<button title=${this.tail.paused ? l("Show the new entries and follow again") : l("Stop adding new entries to the list")}
                      @click=${() => this.toggleEventPause()}>${this.tail.paused ? l("Resume ({n} new)", { n: this.tail.pending }) : l("Pause")}</button>
                    <button title=${l("Delete all entries of the event log")} @click=${() => void this.clearEventLog()}>${l("Clear")}</button>` : v`<button title=${l("Load the log again")} @click=${() => void this.loadLog()}>${l("Refresh")}</button>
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
    const t = this.evFilter, e = this.tail.entries, { plans: n, entities: s } = Vf(e), o = new Map(this.plans.map((d) => [d.id, d.name || d.id])), a = (d) => o.get(d) ?? d, r = Wf(e, t), c = 300, h = (d) => this.evFilter = { ...t, ...d }, p = (d) => d.target.value;
    return v`<div class="evfilter">
        <select title=${l("Plan")} @change=${(d) => h({ plan: p(d) })}>
          <option value="" ?selected=${!t.plan}>${l("All plans")}</option>
          ${n.map((d) => v`<option value=${d} ?selected=${t.plan === d}>${a(d)}</option>`)}
        </select>
        <select title=${l("Entity")} @change=${(d) => h({ entity: p(d) })}>
          <option value="" ?selected=${!t.entity}>${l("All entities")}</option>
          ${s.map((d) => v`<option value=${d} ?selected=${t.entity === d}>${d}</option>`)}
        </select>
        <select title=${l("Kind")} @change=${(d) => h({ kinds: p(d) ? [p(d)] : [] })}>
          <option value="" ?selected=${!t.kinds.length}>${l("All kinds")}</option>
          ${Hf.map((d) => v`<option value=${d} ?selected=${t.kinds[0] === d}>${nr(d)}</option>`)}
        </select>
      </div>
      ${r.slice(0, c).map((d) => this.renderEvent(d, a))}
      ${r.length > c ? v`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: r.length - c })}</div>` : ""}
      <div class="hint">${e.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const n = qf(t), s = ir(t);
    return v`<div class="logitem ${n}" title=${s != null && s.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${n}">${nr(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? v`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${Gf(t)}${t.trigger ? v`<span class="trg"> ← ${Kf(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const n = (s) => {
      const o = [];
      let a = Cl(s.entry).trim();
      for (; ; ) {
        let r = -1, c = "";
        for (const h of s.entities) {
          const p = a.indexOf(h);
          p >= 0 && (r < 0 || p < r) && ([r, c] = [p, h]);
        }
        if (r < 0) break;
        o.push(a.slice(0, r), v`<mark>${c}</mark>`), a = a.slice(r + c.length);
      }
      return o.push(a), o;
    };
    return v`${t.map(
      (s) => v`<div class="logitem ${s.entry.timestamp > e ? "new" : ""}" title=${l("Click to select the block")}
          @click=${() => this.showLogBlocks(s)}>
          <div class="meta"><span class="lvl ${s.entry.level.toUpperCase()}">${s.entry.level}</span>
            <span>${this.when(s.entry.timestamp)}</span>${(s.entry.count ?? 1) > 1 ? v`<span>${l("{n}×", { n: s.entry.count ?? 1 })}</span>` : ""}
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
    var o, a;
    const e = ir(t);
    if (!e || !this.plans.some((r) => r.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const n = this.editor, s = e.block && (n == null ? void 0 : n.model.plan.id) === e.plan ? n.model.block(e.block) : void 0;
    !n || !s || (n.setSheet(Qt(n.model.plan, s)), n.selection.set([s.id]), (a = this.canvas) == null || a.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((n) => n.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, n = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !n) return;
    const s = Qt(e.model.plan, n);
    e.setSheet(s), e.selection.set(t.blocks.filter((a) => {
      const r = e.model.block(a);
      return !!r && Qt(e.model.plan, r) === s;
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
    for (const a of t.model.plan.blocks) n.set(Qt(t.model.plan, a), (n.get(Qt(t.model.plan, a)) ?? 0) + 1);
    const s = !e && !this.starting, o = t === this.editor;
    return v`<div class="tabs" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp}
        @pointercancel=${this.navUp} @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${t.sheets.map((a, r) => {
      const c = Ec(t.model.plan, a.id, t.sheet === a.id, s), h = s ? l("Click: show · double-click: rename · right-click: menu") : a.name;
      return v`<div class="tab ${t.sheet === a.id ? "on" : ""} ${this.dropSheet === a.id ? "drop" : ""} ${ge(a) ? "" : "off"}"
          title=${ge(a) ? h : `${h}
${l("Switched off: the blocks do not run")}`}
          @click=${() => {
        t.setSheet(a.id), this.fitSoon();
      }}
          @contextmenu=${(p) => o && this.openNavMenu(p, this.sheetTarget(t, a))}
          @dblclick=${() => s && this.renameSheet(t, a.id)}>
          ${a.name}${ge(a) ? "" : v`<span class="offb">${l("off")}</span>`}<span class="n">${n.get(a.id) ?? 0}</span>
          ${c.move ? v`<span class="tb" title=${l("Move left")} @click=${(p) => this.sheetOp(p, () => r > 0 && t.moveSheet(a.id, -1))}>‹</span>
                <span class="tb" title=${l("Move right")} @click=${(p) => this.sheetOp(p, () => t.moveSheet(a.id, 1))}>›</span>` : ""}
          ${c.remove ? v`<span class="tb del" title=${l("Delete empty sheet")} @click=${(p) => this.sheetOp(p, () => {
        const d = t.removeSheet(a.id);
        d && this.notify(d, "error");
      })}>×</span>` : ""}</div>`;
    })}
      ${s ? v`<button title=${l("Add sheet")} @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>` : ""}
      ${s && t.selection.size && t.sheets.length > 1 ? v`<select title=${l("Move selection to another sheet")} @change=${(a) => {
      const r = a.target.value;
      a.target.value = "";
      const c = r && t.moveSelectionToSheet(r);
      c && this.notify(c, "error"), this.requestUpdate();
    }}>
            <option value="">${l("Move selection to …")}</option>
            ${t.sheets.filter((a) => a.id !== t.sheet).map((a) => v`<option value=${a.id}>${a.name}</option>`)}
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
      empty: !n.blocks.some((s) => Qt(n, s) === e.id),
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
    return !e || ge(e) ? "" : v`<div class="crumbs sheetoff" role="status">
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
    if (!(t instanceof Mn)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : t.errors.length && t.message !== t.errors.join("; ") ? `${Ut(t.message)}: ${t.errors.map(Ut).join("; ")}` : t.errors.length === 1 ? Ut(t.errors[0]) : Ut(t.message);
    this.notify(e, "error");
  }
  render() {
    var m, y, f, g, b, x, k, S;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, n = this.plans.find((w) => w.id === e), s = (n == null ? void 0 : n.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, a = ((m = this.live) == null ? void 0 : m.forces.size) ?? 0, r = [...(((y = this.live) == null ? void 0 : y.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([w, P]) => `${w} = ${P}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun", h = this.layout.size === "phone", p = this.layout.size !== "full", d = this.layout.drawers, u = v`<button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!t || !!this.revView} @click=${() => this.save()}>
          ${st("save")}<span class="label">${l("Save")}</span>${t != null && t.history.dirty ? v`<span class="dirty"></span>` : ""}
        </button>`;
    return v`
      <div class="toolbar">
        ${this.renderMenuButton()}
        ${d ? v`<button class="navtoggle ${this.navDrawer ? "on" : ""}" title=${l("Plans")} @click=${() => {
      this.libDrawer = !1, this.navDrawer = !this.navDrawer;
    }}>${st("list", 20)}</button>` : ""}
        <div class="brand"><span class="logo">${st("logo", 18)}</span><span>YAAC<span class="version">${em}</span></span></div>
        <div class="select">
          <select title=${l("Choose plan")} @change=${(w) => this.open(w.target.value)}>
            ${this.plans.map(
      (w) => v`<option value=${w.id} ?selected=${w.id === e}>${(w.id === e ? t.model.plan.name : w.name) || w.id}</option>`
    )}
            ${t && !n ? v`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        ${p ? v`<button class="more ${this.toolMenu ? "on" : ""}" title=${l("More")} @click=${(w) => this.openToolMenu(w)}>${st("more", 20)}</button>` : v`<div class="group">
          <button title=${l("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${st("file")}<span class="label">${l("New")}</span></button>
          <button title=${l("Duplicate")} ?disabled=${!t || o || !!this.typeEdit} @click=${() => this.duplicate()}>${st("copy")}</button>
          <button title=${l("Export as JSON")} ?disabled=${!t || !!this.typeEdit} @click=${() => this.exportCurrent()}>${st("download")}</button>
          <button title=${l("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${st("upload")}</button>
          <button title=${this.typeEdit ? l("Delete block type") : l("Delete plan")} ?disabled=${!t || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${st("trash")}</button>
          <button title=${this.typeEdit ? l("Block type settings") : l("Plan settings")} ?disabled=${!t || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${st("gear")}</button>
          <button title=${l("Versions")} ?disabled=${!n || !!this.typeEdit} @click=${() => this.dialog = { kind: "history" }}>${st("history")}</button>
        </div>
        <div class="group">
          <button title=${l("Undo (Ctrl+Z)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canUndoMove) : !(t != null && t.history.canUndo)}
            @click=${() => this.undoRedo(!1)}>${st("undo")}</button>
          <button title=${l("Redo (Ctrl+Y)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canRedoMove) : !(t != null && t.history.canRedo)}
            @click=${() => this.undoRedo(!0)}>${st("redo")}</button>
          <button title=${l("Properties (double-click, Enter)")} ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${st("sliders")}</button>
          <button title=${l("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !t}
            @click=${() => this.arrange()}>${st("layout")}<span class="label">${l("Arrange")}</span></button>
          <button title=${l("Save selection as snippet")} ?disabled=${o || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${st("snippet")}</button>
          <button title=${l("Delete selection (Del)")} ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${st("trash")}
          </button>
        </div>`}
        ${h ? v`${u}<span class="break"></span>` : ""}
        <div class="mode">
          <button class=${o ? "" : "on"} title=${l("Edit")} ?disabled=${!t} @click=${() => {
      this.closeRevision(), this.stopLive();
    }}>
            ${st("edit")}<span class="label">Edit</span></button>
          <button class="${this.backtest ? "on backtest" : ""}" ?disabled=${!t || !!this.typeEdit}
            title=${l("Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them")}
            @click=${() => this.backtest ? void 0 : this.goBacktest()}>${st("chart")}<span class="label">${l("Backtest")}</span></button>
          <button class="${this.sim ? "on sim" : ""}" ?disabled=${!t || !!this.typeEdit || this.simStarting}
            title=${l("Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)")}
            @click=${() => this.goSim()}>${st("flask")}<span class="label">${this.simStarting ? l("Starting…") : l("Simulation")}</span><span class="beta" title=${l("Beta: still being tested, may change")}>${l("BETA")}</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" ?disabled=${!t || !n}
            title=${n ? l("Online: live values, click an output to force it, drag blocks to move them") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => this.goOnline()}>${st("play")}<span class="label">Online</span></button>
        </div>
        ${n && !this.typeEdit ? v`<button title=${n.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${n.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${a ? v`<span class="chip forces" title="${r}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${a === 1 ? l("1 force active") : l("{n} forces active", { n: a })}</span>` : ""}
        ${t ? v`${this.typeEdit ? v`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((f = this.typeEdit.used_by) == null ? void 0 : f.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((g = this.typeEdit.used_by) == null ? void 0 : g.plans.length) ?? 0 })}</span>` : v`<span class="chip status ${s}" title=${$s(n)}
                    @click=${() => h && this.notify(`${l(Mi[s] ?? s)}${$s(n) ? ` – ${$s(n)}` : ""}`)}><span class="led"></span><span class="txt">${l(Mi[s] ?? s)}</span></span>`}
              ${o && ((b = this.live) != null && b.load) ? v`<span class="chip count" title=${zd(this.live.load)}>${Nd(this.live.load)}</span>` : ""}
              ${this.codePolicy && !this.codePolicy.code && da(t.model.plan.blocks).length ? v`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        ${this.lockable && !this.backtest && !this.revView ? v`<button class="lock ${this.locked ? "on" : ""}" title=${this.locked ? l("Unlock editing") : l("Lock editing (view only)")}
              @click=${() => this.toggleLock()}>${st(this.locked ? "lock" : "unlock", 20)}</button>` : ""}
        ${d && !o ? v`<button class="libtoggle ${this.libDrawer ? "on" : ""}" title=${l("Blocks")} @click=${() => {
      this.navDrawer = !1, this.libDrawer = !this.libDrawer;
    }}>${st("blocks", 20)}</button>` : ""}
        ${p ? "" : v`<button title=${l(rr[this.themeMode])} @click=${() => this.toggleTheme()}>${st(c)}</button>
          <span class="divider"></span>`}
        ${h ? "" : u}
      </div>
      <div class="main ${this.sim ? "sim" : this.live ? "online" : this.backtest ? "backtest" : ""}" @yaac-port-pick=${(w) => this.pickPort(w.detail.id, w.detail.port, w.detail.dir)} @yaac-force=${(w) => this.setForce(w.detail.id, w.detail.port, w.detail.value)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-ref-jump=${(w) => this.jumpRef(w.detail.id, w.detail.x, w.detail.y)}
        @yaac-tune=${(w) => this.tuneBlock(w.detail.id)}
        @yaac-hand=${(w) => this.setHand(w.detail.id, w.detail.port, w.detail.change)} @yaac-edit-block=${(w) => this.editBlock(w.detail.id)}
        @keydown=${(w) => {
      (w.ctrlKey || w.metaKey) && w.key.toLowerCase() === "s" && !this.revView && (w.preventDefault(), this.save()), w.key === "Escape" && this.drill.length ? this.drill = this.drill.slice(0, -1) : w.key === "Escape" && this.revView && this.closeRevision();
    }}
        @yaac-drill=${(w) => this.drillInto(w.detail.id)}>
        ${d ? "" : this.renderNav()}
        ${o || d && !this.libDrawer ? "" : v`<yaac-library class=${d ? "drawer" : ""} .drawer=${d} .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-drawer-close=${() => this.libDrawer = !1}
          @yaac-block-insert=${(w) => {
      var P;
      this.libDrawer = !1, (P = this.canvas) == null || P.insertAtCenter(w.detail.type);
    }}
          @yaac-snippet-insert=${(w) => {
      this.libDrawer = !1, this.insertSnippet(w.detail.id);
    }}
          @yaac-snippet-delete=${(w) => this.deleteSnippet(w.detail.id)}
          @yaac-type-open=${(w) => this.openType(w.detail.id)}></yaac-library>`}
        <div class="sab-probe" aria-hidden="true"></div>
        <div class="work">
          ${this.renderLog()}
          ${this.renderCrumbs()}${this.renderRevBar()}${this.renderSheetOff()}
          <yaac-canvas .editor=${((x = this.revView) == null ? void 0 : x.editor) ?? ((k = this.drill.at(-1)) == null ? void 0 : k.editor) ?? t} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest || !!this.revView} .pick=${!!this.backtest}
            .locked=${this.lockable && this.locked && !o} .sim=${!!this.sim} .movable=${this.movable} .fed=${((S = this.drill.at(-1)) == null ? void 0 : S.fed) ?? sm}
            @yaac-snippet-inserted=${(w) => this.snippetInserted(w.detail.name, w.detail.ids)}></yaac-canvas>
          ${this.renderTrend()}
          ${this.renderSimBar()}
          ${this.revView ? this.renderTabs(this.revView.editor, !0) : t && !this.drill.length ? this.renderTabs(t, o) : ""}
        </div>
        ${d && (this.navDrawer || this.libDrawer && !o) ? v`<div class="scrim" @click=${() => this.navDrawer = this.libDrawer = !1}></div>` : ""}
        ${d && this.navDrawer ? this.renderNav(!0) : ""}
        ${this.renderDialog()}${this.renderNavMenu()}${this.renderRefMenu()}${this.renderToolMenu()}
        ${this.message ? v`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
_o.styles = [
  tm,
  Ft`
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
let Y = _o;
tt([
  j({ attribute: !1 })
], Y.prototype, "hass");
tt([
  j({ type: Boolean, reflect: !0 })
], Y.prototype, "narrow");
tt([
  j({ attribute: !1 })
], Y.prototype, "api");
tt([
  T()
], Y.prototype, "catalog");
tt([
  T()
], Y.prototype, "codePolicy");
tt([
  T()
], Y.prototype, "plans");
tt([
  T()
], Y.prototype, "editor");
tt([
  T()
], Y.prototype, "message");
tt([
  T()
], Y.prototype, "messageKind");
tt([
  T()
], Y.prototype, "dialog");
tt([
  T()
], Y.prototype, "revView");
tt([
  T()
], Y.prototype, "deleted");
tt([
  j({ attribute: !1 })
], Y.prototype, "themeMode");
tt([
  T()
], Y.prototype, "live");
tt([
  T()
], Y.prototype, "liveVersion");
tt([
  T()
], Y.prototype, "backtest");
tt([
  T()
], Y.prototype, "sim");
tt([
  T()
], Y.prototype, "simStart");
tt([
  T()
], Y.prototype, "starting");
tt([
  T()
], Y.prototype, "btLimit");
tt([
  T()
], Y.prototype, "btScenario");
tt([
  T()
], Y.prototype, "navOpen");
tt([
  T()
], Y.prototype, "layout");
tt([
  T()
], Y.prototype, "navDrawer");
tt([
  T()
], Y.prototype, "libDrawer");
tt([
  T()
], Y.prototype, "toolMenu");
tt([
  T()
], Y.prototype, "locked");
tt([
  T()
], Y.prototype, "dropSheet");
tt([
  T()
], Y.prototype, "navCtx");
tt([
  T()
], Y.prototype, "refCtx");
tt([
  T()
], Y.prototype, "renaming");
tt([
  T()
], Y.prototype, "dragPlan");
tt([
  T()
], Y.prototype, "haLog");
tt([
  T()
], Y.prototype, "logOpen");
tt([
  T()
], Y.prototype, "logTab");
tt([
  T()
], Y.prototype, "evFilter");
tt([
  T()
], Y.prototype, "evVersion");
tt([
  T()
], Y.prototype, "logSeen");
tt([
  T()
], Y.prototype, "dropGroup");
tt([
  T()
], Y.prototype, "snippets");
tt([
  T()
], Y.prototype, "typeEdit");
tt([
  T()
], Y.prototype, "drill");
tt([
  xc("yaac-canvas")
], Y.prototype, "canvas");
Ht("yaac-panel", Y);
export {
  Y as YaacPanel
};
