function Bt(i, t, e = customElements) {
  return e.get(i) ? !1 : (e.define(i, t), !0);
}
const ma = "yaac-undo:", Lc = 720 * 3600 * 1e3, Ic = 6e5, jc = 20, Hc = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), si = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
function $s(i) {
  return Array.isArray(i) ? `[${i.map($s).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((t) => i[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${$s(i[t])}`).join(",")}}` : JSON.stringify(i);
}
function Uc(i) {
  let t = 3735928559, e = 1103547991;
  for (let n = 0; n < i.length; n++) {
    const s = i.charCodeAt(n);
    t = Math.imul(t ^ s, 2654435761), e = Math.imul(e ^ s, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function eo(i) {
  return Object.fromEntries(Object.entries(i).filter(([t]) => !Hc.has(t)));
}
function nl(i) {
  const t = Object.fromEntries(i.blocks.map((n) => [n.id, n])), e = Object.fromEntries(i.wires.map((n) => [si(n), n]));
  return Uc($s({ f: eo(i), b: t, w: e }));
}
function _i(i, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(t)])) {
    const s = i[n] === void 0 ? null : i[n], o = t[n] === void 0 ? null : t[n];
    $s(s) !== $s(o) && (e[n] = [structuredClone(s), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function Wc(i, t) {
  const e = {}, n = _i(Object.fromEntries(i.blocks.map((a) => [a.id, a])), Object.fromEntries(t.blocks.map((a) => [a.id, a]))), s = _i(Object.fromEntries(i.wires.map((a) => [si(a), a])), Object.fromEntries(t.wires.map((a) => [si(a), a]))), o = _i(eo(i), eo(t));
  return n && (e.b = n), s && (e.w = s), o && (e.f = o), e;
}
function ya(i, t, e) {
  const n = (o, a, r) => {
    for (const [c, h] of Object.entries(r ?? {})) {
      const p = h[e], d = o.findIndex((u) => a(u) === c);
      if (!p)
        d >= 0 && o.splice(d, 1);
      else if (d >= 0) {
        const u = o[d];
        for (const y of Object.keys(u)) delete u[y];
        Object.assign(u, structuredClone(p));
      } else o.push(structuredClone(p));
    }
  };
  n(i.blocks, (o) => o.id, t.b), n(i.wires, si, t.w);
  const s = i;
  for (const [o, a] of Object.entries(t.f ?? {})) {
    const r = a[e];
    r === null ? delete s[o] : s[o] = structuredClone(r);
  }
}
class Fc {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    ya(t.plan, this.step.d, 1);
  }
  undo(t) {
    ya(t.plan, this.step.d, 0);
  }
}
class Vc {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return ma + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let n = e.steps.map((s) => s.h).lastIndexOf(nl(t)) + 1;
    return !n && e.saved && e.saved.rev === t.rev && (n = e.saved.n), e.steps.slice(0, n);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const n = Date.now();
    let s = t.filter((r) => n - r.t < Lc).slice(-200), o = t.length - s.length;
    const a = () => {
      const r = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: s, saved: r });
    };
    for (; s.length && a().length > Ic; ) {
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
  prune(t = jc) {
    var n;
    const e = [];
    for (let s = 0; s < this.storage.length; s++) {
      const o = this.storage.key(s);
      if (!(!(o != null && o.startsWith(ma)) || o === this.key))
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
const Kc = {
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
  // curve editor (INTERP)
  "At least {n} points": "Mindestens {n} Stützpunkte",
  "At most {n} points": "Höchstens {n} Stützpunkte",
  "Each x value only once": "Jeden x-Wert nur einmal",
  "Point {n}": "Stützpunkt {n}",
  "Remove point": "Stützpunkt entfernen",
  Point: "Stützpunkt",
  Snap: "Einrasten",
  "Fix the points to see the curve.": "Stützpunkte korrigieren, um die Kennlinie zu sehen.",
  "Drag points or use the arrow keys; double-click the plot to add one. Rows are sorted by x.": "Punkte ziehen oder mit den Pfeiltasten verschieben; Doppelklick in die Grafik fügt einen hinzu. Zeilen werden nach x sortiert.",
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
  "Sheet switched on/off": "Blatt ein-/ausgeschaltet",
  // balcony / facade (FACADE)
  "Add windows to see the sunlit share of the glass.": "Fenster hinzufügen, um den besonnten Anteil der Scheiben zu sehen.",
  "All lengths in metres. Reference point (red dot): the inner face of the left wall at the glass, on the floor, seen from inside looking out; x runs to the right. Depth 0 = no wall or ceiling, wall height 0 = higher than the windows.": "Alle Längen in Metern. Bezugspunkt (roter Punkt): die Innenseite der linken Wand an der Scheibe, auf dem Boden, von innen nach draußen gesehen; x läuft nach rechts. Tiefe 0 = keine Wand bzw. Decke, Wandhöhe 0 = höher als die Fenster.",
  "Balcony / facade": "Balkon / Fassade",
  "below the horizon": "unter dem Horizont",
  ceiling: "Decke",
  Date: "Datum",
  "Delete window": "Fenster löschen",
  "facade azimuth empty: preview with {az}°": "Fassaden-Azimut leer: Vorschau mit {az}°",
  facade: "Fassade",
  "from the left": "von links",
  "from the right": "von rechts",
  inside: "innen",
  left: "links",
  "Lengths must be numbers ≥ 0": "Längen müssen Zahlen ≥ 0 sein",
  "location unknown: preview for Munich": "Standort unbekannt: Vorschau für München",
  "not on the facade": "nicht auf der Fassade",
  "profile angle {p}°": "Profilwinkel {p}°",
  right: "rechts",
  "Side cut (outside right)": "Schnitt (außen rechts)",
  "Sun elevation {elev}°, azimuth {az}°": "Sonnenhöhe {elev}°, Azimut {az}°",
  sunlit: "besonnt",
  "Name of window {n}": "Name von Fenster {n}",
  "Top view (outside up)": "Draufsicht (außen oben)",
  "View from inside": "Ansicht von innen",
  "win_top must be above win_bottom": "win_top muss über win_bottom liegen",
  "Window number: the window input of the blind template": "Fensternummer: der Eingang window der Jalousie-Vorlage",
  Window: "Fenster",
  Windows: "Fenster",
  empty: "leer",
  "Balcony: ceiling and side walls": "Balkon: Decke und Seitenwände",
  none: "keine",
  "# = the window input of a blind (1 = first, 0 = none: the sun counts as on the glass). Removing a window renumbers the ones after it.": "# = der Eingang window einer Jalousie (1 = erstes, 0 = keins: die Sonne gilt als auf der Scheibe). Entfernen nummeriert die folgenden Fenster neu.",
  Settings: "Einstellungen",
  "Blind type (preset)": "Jalousie-Typ (Vorlage)",
  "Empty fields use the value shown in grey: the preset's, else the default. Only deviations are stored; a blind's override input wins over these settings.": "Leere Felder nehmen den grau angezeigten Wert: den der Vorlage, sonst den Standard. Gespeichert werden nur Abweichungen; der Eingang override einer Jalousie gewinnt gegen diese Einstellungen.",
  auto: "auto",
  "Changed here": "Hier geändert",
  "Changed by the preset": "Durch die Vorlage geändert",
  Default: "Standard",
  "Show the whole description": "Ganze Beschreibung zeigen",
  "Sun: when to shade": "Sonne: wann beschatten",
  "Position and slats: how to shade": "Position und Lamellen: wie beschatten",
  "Heat and winter": "Hitze und Winter",
  Wind: "Wind",
  "Presence, door and manual": "Anwesenheit, Tür und Hand",
  "None (defaults)": "Keine (Standardwerte)",
  "Two-way slats 80 mm (closed at 0 % and 100 %)": "Wendelamellen 80 mm (zu bei 0 % und 100 %)",
  "One-way slats 80 mm (closed at 0 %)": "Lamellen 80 mm in eine Richtung (zu bei 0 %)",
  Inside: "Innen",
  Top: "Draufsicht",
  Side: "Schnitt",
  Drawing: "Zeichnung"
};
let Ge = "en";
function qc(i) {
  const t = i != null && i.toLowerCase().startsWith("de") ? "de" : "en", e = t !== Ge;
  return Ge = t, e;
}
function ga() {
  return Ge;
}
function l(i, t) {
  const e = Ge === "de" ? Kc[i] ?? i : i;
  return t ? e.replace(/\{(\w+)\}/g, (n, s) => s in t ? String(t[s]) : n) : e;
}
function Gc() {
  return Ge === "de" ? "de-DE" : "en-US";
}
function Xc(i) {
  const t = {};
  for (const e of Object.values(i.i18n ?? {}))
    for (const [n, s] of Object.entries(e.params ?? {})) {
      const o = i.blocks.find((a) => a.id === n);
      if (o)
        for (const a of Object.keys(s)) (t[n] ?? (t[n] = {}))[a] = o.params[a];
    }
  return t;
}
function Ai(i, t = Ge) {
  return i.map((e) => {
    if (!e.i18n) return e;
    const n = e.i18n.en ?? {
      name: e.name,
      desc: e.desc,
      comments: Object.fromEntries(e.blocks.filter((h) => h.comment).map((h) => [h.id, h.comment])),
      expose: Object.fromEntries(
        e.blocks.filter((h) => h.expose && Object.keys(h.expose).length).map((h) => [h.id, Object.values(h.expose)[0].name ?? ""])
      ),
      params: Xc(e)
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
function va(i, t = Ge) {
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
const Jc = [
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
function qt(i) {
  if (Ge === "en") return i;
  for (const [t, e] of Jc) {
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
const Xs = globalThis, wo = Xs.ShadowRoot && (Xs.ShadyCSS === void 0 || Xs.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, $o = Symbol(), ba = /* @__PURE__ */ new WeakMap();
let sl = class {
  constructor(t, e, n) {
    if (this._$cssResult$ = !0, n !== $o) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (wo && t === void 0) {
      const n = e !== void 0 && e.length === 1;
      n && (t = ba.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), n && ba.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Zc = (i) => new sl(typeof i == "string" ? i : i + "", void 0, $o), It = (i, ...t) => {
  const e = i.length === 1 ? i[0] : t.reduce((n, s, o) => n + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + i[o + 1], i[0]);
  return new sl(e, i, $o);
}, Yc = (i, t) => {
  if (wo) i.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const n = document.createElement("style"), s = Xs.litNonce;
    s !== void 0 && n.setAttribute("nonce", s), n.textContent = e.cssText, i.appendChild(n);
  }
}, xa = wo ? (i) => i : (i) => i instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const n of t.cssRules) e += n.cssText;
  return Zc(e);
})(i) : i;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Qc, defineProperty: th, getOwnPropertyDescriptor: eh, getOwnPropertyNames: nh, getOwnPropertySymbols: sh, getPrototypeOf: ih } = Object, Fe = globalThis, wa = Fe.trustedTypes, oh = wa ? wa.emptyScript : "", Oi = Fe.reactiveElementPolyfillSupport, bs = (i, t) => i, ii = { toAttribute(i, t) {
  switch (t) {
    case Boolean:
      i = i ? oh : null;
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
} }, ko = (i, t) => !Qc(i, t), $a = { attribute: !0, type: String, converter: ii, reflect: !1, useDefault: !1, hasChanged: ko };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), Fe.litPropertyMetadata ?? (Fe.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let Bn = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = $a) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const n = Symbol(), s = this.getPropertyDescriptor(t, n, e);
      s !== void 0 && th(this.prototype, t, s);
    }
  }
  static getPropertyDescriptor(t, e, n) {
    const { get: s, set: o } = eh(this.prototype, t) ?? { get() {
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
    return this.elementProperties.get(t) ?? $a;
  }
  static _$Ei() {
    if (this.hasOwnProperty(bs("elementProperties"))) return;
    const t = ih(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(bs("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(bs("properties"))) {
      const e = this.properties, n = [...nh(e), ...sh(e)];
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
      for (const s of n) e.unshift(xa(s));
    } else t !== void 0 && e.push(xa(t));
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
    return Yc(t, this.constructor.elementStyles), t;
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
      const a = (((o = n.converter) == null ? void 0 : o.toAttribute) !== void 0 ? n.converter : ii).toAttribute(e, n.type);
      this._$Em = t, a == null ? this.removeAttribute(s) : this.setAttribute(s, a), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, a;
    const n = this.constructor, s = n._$Eh.get(t);
    if (s !== void 0 && this._$Em !== s) {
      const r = n.getPropertyOptions(s), c = typeof r.converter == "function" ? { fromAttribute: r.converter } : ((o = r.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? r.converter : ii;
      this._$Em = s;
      const h = c.fromAttribute(e, r.type);
      this[s] = h ?? ((a = this._$Ej) == null ? void 0 : a.get(s)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(t, e, n, s = !1, o) {
    var a;
    if (t !== void 0) {
      const r = this.constructor;
      if (s === !1 && (o = this[t]), n ?? (n = r.getPropertyOptions(t)), !((n.hasChanged ?? ko)(o, e) || n.useDefault && n.reflect && o === ((a = this._$Ej) == null ? void 0 : a.get(t)) && !this.hasAttribute(r._$Eu(t, n)))) return;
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
Bn.elementStyles = [], Bn.shadowRootOptions = { mode: "open" }, Bn[bs("elementProperties")] = /* @__PURE__ */ new Map(), Bn[bs("finalized")] = /* @__PURE__ */ new Map(), Oi == null || Oi({ ReactiveElement: Bn }), (Fe.reactiveElementVersions ?? (Fe.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const xs = globalThis, ka = (i) => i, oi = xs.trustedTypes, Sa = oi ? oi.createPolicy("lit-html", { createHTML: (i) => i }) : void 0, il = "$lit$", He = `lit$${Math.random().toFixed(9).slice(2)}$`, ol = "?" + He, ah = `<${ol}>`, xn = document, ks = () => xn.createComment(""), Ss = (i) => i === null || typeof i != "object" && typeof i != "function", So = Array.isArray, rh = (i) => So(i) || typeof (i == null ? void 0 : i[Symbol.iterator]) == "function", Ci = `[ 	
\f\r]`, rs = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Ma = /-->/g, Ea = />/g, an = RegExp(`>|${Ci}(?:([^\\s"'>=/]+)(${Ci}*=${Ci}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), _a = /'/g, Aa = /"/g, al = /^(?:script|style|textarea|title)$/i, rl = (i) => (t, ...e) => ({ _$litType$: i, strings: t, values: e }), g = rl(1), B = rl(2), Oe = Symbol.for("lit-noChange"), O = Symbol.for("lit-nothing"), Oa = /* @__PURE__ */ new WeakMap(), dn = xn.createTreeWalker(xn, 129);
function ll(i, t) {
  if (!So(i) || !i.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Sa !== void 0 ? Sa.createHTML(t) : t;
}
const lh = (i, t) => {
  const e = i.length - 1, n = [];
  let s, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", a = rs;
  for (let r = 0; r < e; r++) {
    const c = i[r];
    let h, p, d = -1, u = 0;
    for (; u < c.length && (a.lastIndex = u, p = a.exec(c), p !== null); ) u = a.lastIndex, a === rs ? p[1] === "!--" ? a = Ma : p[1] !== void 0 ? a = Ea : p[2] !== void 0 ? (al.test(p[2]) && (s = RegExp("</" + p[2], "g")), a = an) : p[3] !== void 0 && (a = an) : a === an ? p[0] === ">" ? (a = s ?? rs, d = -1) : p[1] === void 0 ? d = -2 : (d = a.lastIndex - p[2].length, h = p[1], a = p[3] === void 0 ? an : p[3] === '"' ? Aa : _a) : a === Aa || a === _a ? a = an : a === Ma || a === Ea ? a = rs : (a = an, s = void 0);
    const y = a === an && i[r + 1].startsWith("/>") ? " " : "";
    o += a === rs ? c + ah : d >= 0 ? (n.push(h), c.slice(0, d) + il + c.slice(d) + He + y) : c + He + (d === -2 ? r : y);
  }
  return [ll(i, o + (i[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), n];
};
class Ms {
  constructor({ strings: t, _$litType$: e }, n) {
    let s;
    this.parts = [];
    let o = 0, a = 0;
    const r = t.length - 1, c = this.parts, [h, p] = lh(t, e);
    if (this.el = Ms.createElement(h, n), dn.currentNode = this.el.content, e === 2 || e === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (s = dn.nextNode()) !== null && c.length < r; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const d of s.getAttributeNames()) if (d.endsWith(il)) {
          const u = p[a++], y = s.getAttribute(d).split(He), m = /([.?@])?(.*)/.exec(u);
          c.push({ type: 1, index: o, name: m[2], strings: y, ctor: m[1] === "." ? hh : m[1] === "?" ? dh : m[1] === "@" ? ph : gi }), s.removeAttribute(d);
        } else d.startsWith(He) && (c.push({ type: 6, index: o }), s.removeAttribute(d));
        if (al.test(s.tagName)) {
          const d = s.textContent.split(He), u = d.length - 1;
          if (u > 0) {
            s.textContent = oi ? oi.emptyScript : "";
            for (let y = 0; y < u; y++) s.append(d[y], ks()), dn.nextNode(), c.push({ type: 2, index: ++o });
            s.append(d[u], ks());
          }
        }
      } else if (s.nodeType === 8) if (s.data === ol) c.push({ type: 2, index: o });
      else {
        let d = -1;
        for (; (d = s.data.indexOf(He, d + 1)) !== -1; ) c.push({ type: 7, index: o }), d += He.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const n = xn.createElement("template");
    return n.innerHTML = t, n;
  }
}
function Gn(i, t, e = i, n) {
  var a, r;
  if (t === Oe) return t;
  let s = n !== void 0 ? (a = e._$Co) == null ? void 0 : a[n] : e._$Cl;
  const o = Ss(t) ? void 0 : t._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== o && ((r = s == null ? void 0 : s._$AO) == null || r.call(s, !1), o === void 0 ? s = void 0 : (s = new o(i), s._$AT(i, e, n)), n !== void 0 ? (e._$Co ?? (e._$Co = []))[n] = s : e._$Cl = s), s !== void 0 && (t = Gn(i, s._$AS(i, t.values), s, n)), t;
}
let ch = class {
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
    const { el: { content: e }, parts: n } = this._$AD, s = ((t == null ? void 0 : t.creationScope) ?? xn).importNode(e, !0);
    dn.currentNode = s;
    let o = dn.nextNode(), a = 0, r = 0, c = n[0];
    for (; c !== void 0; ) {
      if (a === c.index) {
        let h;
        c.type === 2 ? h = new Zn(o, o.nextSibling, this, t) : c.type === 1 ? h = new c.ctor(o, c.name, c.strings, this, t) : c.type === 6 && (h = new uh(o, this, t)), this._$AV.push(h), c = n[++r];
      }
      a !== (c == null ? void 0 : c.index) && (o = dn.nextNode(), a++);
    }
    return dn.currentNode = xn, s;
  }
  p(t) {
    let e = 0;
    for (const n of this._$AV) n !== void 0 && (n.strings !== void 0 ? (n._$AI(t, n, e), e += n.strings.length - 2) : n._$AI(t[e])), e++;
  }
};
class Zn {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, n, s) {
    this.type = 2, this._$AH = O, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = n, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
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
    t = Gn(this, t, e), Ss(t) ? t === O || t == null || t === "" ? (this._$AH !== O && this._$AR(), this._$AH = O) : t !== this._$AH && t !== Oe && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : rh(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== O && Ss(this._$AH) ? this._$AA.nextSibling.data = t : this.T(xn.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: n } = t, s = typeof n == "number" ? this._$AC(t) : (n.el === void 0 && (n.el = Ms.createElement(ll(n.h, n.h[0]), this.options)), n);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === s) this._$AH.p(e);
    else {
      const a = new ch(s, this), r = a.u(this.options);
      a.p(e), this.T(r), this._$AH = a;
    }
  }
  _$AC(t) {
    let e = Oa.get(t.strings);
    return e === void 0 && Oa.set(t.strings, e = new Ms(t)), e;
  }
  k(t) {
    So(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let n, s = 0;
    for (const o of t) s === e.length ? e.push(n = new Zn(this.O(ks()), this.O(ks()), this, this.options)) : n = e[s], n._$AI(o), s++;
    s < e.length && (this._$AR(n && n._$AB.nextSibling, s), e.length = s);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var n;
    for ((n = this._$AP) == null ? void 0 : n.call(this, !1, !0, e); t !== this._$AB; ) {
      const s = ka(t).nextSibling;
      ka(t).remove(), t = s;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
let gi = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, n, s, o) {
    this.type = 1, this._$AH = O, this._$AN = void 0, this.element = t, this.name = e, this._$AM = s, this.options = o, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(new String()), this.strings = n) : this._$AH = O;
  }
  _$AI(t, e = this, n, s) {
    const o = this.strings;
    let a = !1;
    if (o === void 0) t = Gn(this, t, e, 0), a = !Ss(t) || t !== this._$AH && t !== Oe, a && (this._$AH = t);
    else {
      const r = t;
      let c, h;
      for (t = o[0], c = 0; c < o.length - 1; c++) h = Gn(this, r[n + c], e, c), h === Oe && (h = this._$AH[c]), a || (a = !Ss(h) || h !== this._$AH[c]), h === O ? t = O : t !== O && (t += (h ?? "") + o[c + 1]), this._$AH[c] = h;
    }
    a && !s && this.j(t);
  }
  j(t) {
    t === O ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
class hh extends gi {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === O ? void 0 : t;
  }
}
let dh = class extends gi {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== O);
  }
};
class ph extends gi {
  constructor(t, e, n, s, o) {
    super(t, e, n, s, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = Gn(this, t, e, 0) ?? O) === Oe) return;
    const n = this._$AH, s = t === O && n !== O || t.capture !== n.capture || t.once !== n.once || t.passive !== n.passive, o = t !== O && (n === O || s);
    s && this.element.removeEventListener(this.name, this, n), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class uh {
  constructor(t, e, n) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = n;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    Gn(this, t);
  }
}
const fh = { I: Zn }, Pi = xs.litHtmlPolyfillSupport;
Pi == null || Pi(Ms, Zn), (xs.litHtmlVersions ?? (xs.litHtmlVersions = [])).push("3.3.3");
const mh = (i, t, e) => {
  const n = (e == null ? void 0 : e.renderBefore) ?? t;
  let s = n._$litPart$;
  if (s === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    n._$litPart$ = s = new Zn(t.insertBefore(ks(), o), o, void 0, e ?? {});
  }
  return s._$AI(i), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const gn = globalThis;
let Ft = class extends Bn {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = mh(e, this.renderRoot, this.renderOptions);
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
    return Oe;
  }
};
var el;
Ft._$litElement$ = !0, Ft.finalized = !0, (el = gn.litElementHydrateSupport) == null || el.call(gn, { LitElement: Ft });
const Ti = gn.litElementPolyfillSupport;
Ti == null || Ti({ LitElement: Ft });
(gn.litElementVersions ?? (gn.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const yh = { attribute: !0, type: String, converter: ii, reflect: !1, hasChanged: ko }, gh = (i = yh, t, e) => {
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
function I(i) {
  return (t, e) => typeof e == "object" ? gh(i, t, e) : ((n, s, o) => {
    const a = s.hasOwnProperty(o);
    return s.constructor.createProperty(o, n), a ? Object.getOwnPropertyDescriptor(s, o) : void 0;
  })(i, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function z(i) {
  return I({ ...i, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const vh = (i, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(i, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function bh(i, t) {
  return (e, n, s) => {
    const o = (a) => {
      var r;
      return ((r = a.renderRoot) == null ? void 0 : r.querySelector(i)) ?? null;
    };
    return vh(e, n, { get() {
      return o(this);
    } });
  };
}
class Un extends Error {
  constructor(t, e, n = [], s) {
    super(e), this.code = t, this.errors = n, this.impact = s;
  }
}
class xh {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const n = e;
      throw new Un(n.code ?? "unknown", n.message ?? String(e), n.errors ?? [], n.impact);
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
    if (!this.hass.connection) throw new Un("unsupported", "no websocket connection");
    try {
      const n = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(n()).catch(() => {
      });
    } catch (n) {
      const s = n;
      throw new Un(s.code ?? "unknown", s.message ?? String(n));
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
const wh = { id: "1", name: "Sheet 1" }, Ae = "General", $h = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], cl = (i) => $h.includes(i), hl = (i) => i.startsWith("REF_OUT_"), kh = (i) => cl(i) && /_(TEXT|DATA)$/.test(i);
function pe(i) {
  var t;
  return (t = i.sheets) != null && t.length ? i.sheets : [wh];
}
function se(i, t) {
  const e = pe(i);
  return t.sheet && e.some((n) => n.id === t.sheet) ? t.sheet : e[0].id;
}
const _e = (i) => i.enabled !== !1;
function Sh(i, t, e) {
  return i.map((n) => {
    if (n.id !== t) return n;
    const { enabled: s, ...o } = n;
    return e ? o : { ...o, enabled: !1 };
  });
}
function Mh(i, t, e, n) {
  const s = n && e && pe(i).length > 1;
  return { move: s, remove: s && !i.blocks.some((o) => se(i, o) === t) };
}
function Eh(i) {
  const t = new Set(pe(i).map((n) => n.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function _h(i, t, e) {
  const n = new Map(i.blocks.map((s) => [s.id, t.has(s.id) ? e : se(i, s)]));
  return i.wires.filter((s) => n.get(s.from[0]) !== n.get(s.to[0]));
}
function Ah(i) {
  var n;
  const t = /* @__PURE__ */ new Map();
  for (const s of i) {
    const o = ((n = s.group) == null ? void 0 : n.trim()) || Ae;
    (t.get(o) ?? t.set(o, []).get(o)).push(s);
  }
  const e = (s) => (s.name || s.id).toLocaleLowerCase();
  return [...t.entries()].sort(([s], [o]) => s === Ae ? -1 : o === Ae ? 1 : s.localeCompare(o)).map(([s, o]) => ({ group: s, plans: o.sort((a, r) => e(a).localeCompare(e(r))) }));
}
class On {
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
class Ca {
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
function Oh(i) {
  const t = pe(i);
  return i.blocks.filter((e) => cl(e.type)).map((e) => {
    var s;
    const n = se(i, e);
    return {
      name: String(e.params.name ?? ""),
      dir: hl(e.type) ? "out" : "in",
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
function dl(i, t) {
  return [...i.filter((e) => e.plan_id !== t.id), ...Oh(t)];
}
function pl(i, t) {
  const e = /* @__PURE__ */ new Map(), n = (s) => s.plan_id === t.id ? s.sheet_name || s.sheet : `${s.plan_name} / ${s.sheet_name || s.sheet}`;
  for (const s of i) {
    if (s.plan_id !== t.id) continue;
    const o = i.filter((c) => c.name === s.name && c.dir !== s.dir && s.name), a = s.dir === "out" ? "→" : "←";
    let r;
    s.name ? o.length ? o.length === 1 ? r = `${a} ${n(o[0])}` : s.dir === "in" ? r = l("← {n} senders", { n: o.length }) : r = l("{arrow} {n} targets", { arrow: a, n: o.length }) : r = s.dir === "out" ? l("→ (unused)") : l("← no source!") : r = l("no name"), e.set(s.block_id, { label: r, targets: o, ok: !!o.length || s.dir === "out" });
  }
  return e;
}
function Ch(i, t, e) {
  const n = pl(i, t).get(e);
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
function Ph(i, t, e, n) {
  const s = t.blocks.find((o) => o.id === e);
  return !s || !hl(s.type) || kh(s.type) || !n ? [] : dl(i, t).filter((o) => o.dir === "in" && o.name === n);
}
class Th {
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
function zh(i, t) {
  let e = 0;
  for (const n of t) {
    const s = i.blocks.find((o) => o.id === n.block_id && o.params.name === n.from);
    s && (s.params = { ...s.params, name: n.to }, e++);
  }
  return e;
}
function Nh(i) {
  const t = i.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...i.map((e) => e.name)])].filter(Boolean).sort((e, n) => e.localeCompare(n));
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Bh = { CHILD: 2 }, ul = (i) => (...t) => ({ _$litDirective$: i, values: t });
let fl = class {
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
const Rh = {}, Cn = ul(class extends fl {
  constructor() {
    super(...arguments), this.ot = Rh;
  }
  render(i, t) {
    return t();
  }
  update(i, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((n, s) => n === this.ot[s])) return Oe;
    } else if (this.ot === t) return Oe;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: Dh } = fh, Pa = (i) => i, Ta = () => document.createComment(""), ls = (i, t, e) => {
  var o;
  const n = i._$AA.parentNode, s = t === void 0 ? i._$AB : t._$AA;
  if (e === void 0) {
    const a = n.insertBefore(Ta(), s), r = n.insertBefore(Ta(), s);
    e = new Dh(a, r, i, i.options);
  } else {
    const a = e._$AB.nextSibling, r = e._$AM, c = r !== i;
    if (c) {
      let h;
      (o = e._$AQ) == null || o.call(e, i), e._$AM = i, e._$AP !== void 0 && (h = i._$AU) !== r._$AU && e._$AP(h);
    }
    if (a !== s || c) {
      let h = e._$AA;
      for (; h !== a; ) {
        const p = Pa(h).nextSibling;
        Pa(n).insertBefore(h, s), h = p;
      }
    }
  }
  return e;
}, rn = (i, t, e = i) => (i._$AI(t, e), i), Lh = {}, Ih = (i, t = Lh) => i._$AH = t, jh = (i) => i._$AH, zi = (i) => {
  i._$AR(), i._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const za = (i, t, e) => {
  const n = /* @__PURE__ */ new Map();
  for (let s = t; s <= e; s++) n.set(i[s], s);
  return n;
}, Ni = ul(class extends fl {
  constructor(i) {
    if (super(i), i.type !== Bh.CHILD) throw Error("repeat() can only be used in text expressions");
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
    const s = jh(i), { values: o, keys: a } = this.dt(t, e, n);
    if (!Array.isArray(s)) return this.ut = a, o;
    const r = this.ut ?? (this.ut = []), c = [];
    let h, p, d = 0, u = s.length - 1, y = 0, m = o.length - 1;
    for (; d <= u && y <= m; ) if (s[d] === null) d++;
    else if (s[u] === null) u--;
    else if (r[d] === a[y]) c[y] = rn(s[d], o[y]), d++, y++;
    else if (r[u] === a[m]) c[m] = rn(s[u], o[m]), u--, m--;
    else if (r[d] === a[m]) c[m] = rn(s[d], o[m]), ls(i, c[m + 1], s[d]), d++, m--;
    else if (r[u] === a[y]) c[y] = rn(s[u], o[y]), ls(i, s[d], s[u]), u--, y++;
    else if (h === void 0 && (h = za(a, y, m), p = za(r, d, u)), h.has(r[d])) if (h.has(r[u])) {
      const f = p.get(a[y]), v = f !== void 0 ? s[f] : null;
      if (v === null) {
        const b = ls(i, s[d]);
        rn(b, o[y]), c[y] = b;
      } else c[y] = rn(v, o[y]), ls(i, s[d], v), s[f] = null;
      y++;
    } else zi(s[u]), u--;
    else zi(s[d]), d++;
    for (; y <= m; ) {
      const f = ls(i, c[m + 1]);
      rn(f, o[y]), c[y++] = f;
    }
    for (; d <= u; ) {
      const f = s[d++];
      f !== null && zi(f);
    }
    return this.ut = a, Ih(i, c), Oe;
  }
}), Ve = 24, Wn = 16, Hh = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", Uh = {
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
function vi(i) {
  return Uh[i];
}
const vn = "n_inputs";
function ml(i, t = "") {
  return { id: i, name: t, version: 3, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const rt = 10, _ = 2 * rt, Qt = 20, Ut = 20, no = 80;
function ut(i, t = rt) {
  return Math.round(i / t) * t;
}
function ai(i, t = {}) {
  const e = i.variadic;
  if (!e) return Object.keys(i.inputs).length;
  const n = t[vn];
  return typeof n == "number" && Number.isInteger(n) ? Math.min(Math.max(n, e.min), e.max) : e.min;
}
function te(i, t = {}) {
  return i ? i.variadic ? Object.fromEntries(Object.entries(i.inputs).slice(0, ai(i, t))) : i.inputs : {};
}
function Ht(i, t) {
  var e;
  return ((e = i == null ? void 0 : i.labels) == null ? void 0 : e[t]) ?? t;
}
function Na(i, t, e) {
  var s;
  const n = (s = i == null ? void 0 : i.port_desc) == null ? void 0 : s[t];
  return `${Ht(i, t)} (${e})${n ? `: ${n}` : ""}`;
}
const yl = 14, Xe = "NOTE", vt = "FRAME", gl = 36;
function Es(i) {
  const t = (e, n) => typeof e == "number" ? e : n;
  return {
    w: ut(Math.min(4e3, Math.max(80, t(i.width, 400))), rt),
    h: ut(Math.min(4e3, Math.max(60, t(i.height, 240))), rt)
  };
}
const vl = 10, Wh = 14, Fh = 6.4;
function Vh(i) {
  const t = typeof i.width == "number" ? i.width : 200;
  return ut(Math.min(800, Math.max(80, t)), rt);
}
function bl(i, t) {
  return xl(i, Math.max(4, Math.floor((t - 2 * vl) / Fh)));
}
function xl(i, t) {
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
function wl(i, t) {
  const e = Vh(i), n = t ? bl(t, e).length : 1;
  return { w: e, h: ut(n * Wh + 2 * vl, rt) };
}
function Vt(i, t = {}, e) {
  if (!i) return { w: no, h: Qt + Ut };
  if (i.box) return { w: i.box.w, h: i.box.h };
  if (i.type === Xe) return wl(t, e);
  if (i.type === vt) return Es(t);
  if (i.category === "ref") return { w: 6 * rt, h: 2 * Ut };
  const n = te(i, t), s = Math.max(Object.keys(n).length, Object.keys(i.outputs).length, 1), o = (p) => Ht(i, p).length, a = Math.max(0, ...Object.keys(n).map(o)) + Math.max(0, ...Object.keys(i.outputs).map(o)), r = vi(i.type) ? Ve + 8 : 0, c = i.labels ? i.symbol.length * 7 + 24 : 0;
  return { w: Math.max(no, ut(Math.max(a * 7 + 30 + r, c), rt * 2)), h: Qt + s * Ut + (i.variadic ? yl : 0) };
}
function Mo(i) {
  const { w: t, h: e } = Vt(i), n = (r) => r.length ? Math.max(...r.map((c) => c.length)) * 6.2 + 8 : 0, s = n(Object.keys(i.inputs).map((r) => Ht(i, r))), o = t - n(Object.keys(i.outputs).map((r) => Ht(i, r))), a = Math.max(1, Math.min(1.6, (o - s - 8) / Ve, (e - Qt - 8) / Wn));
  return { x: (s + o) / 2, y: (Qt + e) / 2, scale: a };
}
const Je = /^AREA_IN_/, Ze = /^AREA_OUT_/;
function $l(i) {
  if (Je.test(i.type) || Ze.test(i.type)) return String(i.params.name ?? "");
  const t = i.params.entity_id || (i.type === "OUT_DATA" ? i.params.service : "");
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = i.params.value;
  if (e !== null && typeof e == "object") {
    const n = JSON.stringify(e);
    return n.length > 26 ? `${n.slice(0, 25)}…` : n;
  }
  return e == null ? "" : String(e);
}
const Ba = 34, Bi = 6;
function kl(i) {
  if (!i) return [];
  const t = xl(i, Ba);
  if (t.length <= Bi) return t;
  const e = t[Bi - 1].slice(0, Ba - 2);
  return [...t.slice(0, Bi - 1), `${e} …`];
}
function Sl(i, t) {
  const e = $l(i), n = kl(i.comment), s = Math.max(e.length, ...n.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (s - t) / 2), h: (e ? 13 : 0) + n.length * 11 + 8 };
}
function ie(i, t) {
  const { w: e, h: n } = Vt(t, i.params, i.comment);
  return { x: i.x, y: i.y, w: e, h: n };
}
function Ct(i, t) {
  if (!t) return [];
  const { w: e } = Vt(t, i.params);
  if (t.box) return t.box.ports.map((s) => ({ ...s, x: i.x + s.x, y: i.y + s.y }));
  const n = [];
  if (t.category === "ref") {
    const s = i.y + Ut;
    for (const o of Object.keys(t.inputs)) n.push({ name: o, x: i.x, y: s, dir: "in" });
    for (const o of Object.keys(t.outputs)) n.push({ name: o, x: i.x + e, y: s, dir: "out" });
    return n;
  }
  return Object.keys(te(t, i.params)).forEach(
    (s, o) => n.push({ name: s, x: i.x, y: i.y + Qt + o * Ut + Ut / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (s, o) => n.push({ name: s, x: i.x + e, y: i.y + Qt + o * Ut + Ut / 2, dir: "out" })
  ), n;
}
function Ml(i, t, e = 15) {
  if (t.x >= i.x + 2 * e) {
    const s = ut((i.x + t.x) / 2);
    return [i, { x: s, y: i.y }, { x: s, y: t.y }, t];
  }
  const n = Math.round((i.y + t.y) / 2);
  return [i, { x: i.x + e, y: i.y }, { x: i.x + e, y: n }, { x: t.x - e, y: n }, { x: t.x - e, y: t.y }, t];
}
function Pn(i, t) {
  const e = Math.round(t.c);
  (i.get(e) ?? i.set(e, []).get(e)).push(t);
}
const ri = Math.ceil(rt / 2) - 1;
function El(i, t, e, n, s) {
  const o = Math.round(t);
  for (let a = -ri; a <= ri; a++) {
    const r = i.get(o + a);
    if (r) {
      for (const c of r) if (c.net !== s && c.lo < n - 0.5 && e < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function Tn(i, t, e, n, s) {
  const o = Math.round(t);
  let a = 0;
  for (let r = -ri; r <= ri; r++) {
    const c = i.get(o + r);
    if (c)
      for (const h of c) {
        const p = Math.min(n, h.hi) - Math.max(e, h.lo);
        h.net !== s && p > 0.5 && (a += Cl + p);
      }
  }
  return a;
}
function Ri(i, t, e, n, s) {
  return El(i, t, Math.min(e, n), Math.max(e, n), s) ? Ol : 0;
}
const _l = 300, li = 120, Kh = 60;
function Al(i, t) {
  if (i.type === vt) return [];
  const { w: e, h: n } = Vt(t, i.params, i.comment), [s, o] = En(i, t), a = [{ x: i.x, y: i.y, w: e, h: n, hit: _l }];
  return s && a.push({ ...s, hit: li }), o && a.push({ ...o, hit: li / 2 }), a;
}
const qh = rt;
function En(i, t) {
  if (i.type === vt || i.type === Xe) return [void 0, void 0];
  const { w: e, h: n } = Vt(t, i.params, i.comment), s = Sl(i, e), o = qh;
  return [s.h > 8 ? { x: i.x - s.ext - o, y: i.y + n, w: e + 2 * s.ext + 2 * o, h: s.h - 8 + o } : void 0, { x: i.x - o, y: i.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const ee = 100;
class Gh {
  constructor(t) {
    this.cells = /* @__PURE__ */ new Map();
    const e = t.filter((n) => n.hit === _l).map((n) => ({ x: n.x - _, y: n.y - _, w: n.w + 2 * _, h: n.h + 2 * _, hit: Kh }));
    this.halos = new Set(e), this.list = [...t, ...e];
    for (const n of this.list)
      for (let s = Math.floor(n.x / ee); s <= Math.floor((n.x + n.w) / ee); s++)
        for (let o = Math.floor(n.y / ee); o <= Math.floor((n.y + n.h) / ee); o++) {
          const a = s * 100003 + o;
          (this.cells.get(a) ?? this.cells.set(a, []).get(a)).push(n);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, n) {
    if (!this.list.length) return 0;
    const [s, o] = e < n ? [e, n] : [n, e], a = Math.floor(t / ee), r = Math.floor(s / ee);
    let c = 0;
    for (let h = r; h <= Math.floor(o / ee); h++)
      for (const p of this.cells.get(h * 100003 + a) ?? [])
        Math.max(Math.floor(p.x / ee), r) === h && p.y + 0.5 < t && t < p.y + p.h - 0.5 && p.x + 0.5 < o && s < p.x + p.w - 0.5 && (!this.halos.has(p) || Math.min(o, p.x + p.w) - Math.max(s, p.x) > _ + 0.5) && (c += p.hit);
    return c;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, n) {
    if (!this.list.length) return 0;
    const [s, o] = e < n ? [e, n] : [n, e], a = Math.floor(t / ee), r = Math.floor(s / ee);
    let c = 0;
    for (let h = r; h <= Math.floor(o / ee); h++)
      for (const p of this.cells.get(a * 100003 + h) ?? [])
        Math.max(Math.floor(p.y / ee), r) === h && p.x + 0.5 < t && t < p.x + p.w - 0.5 && p.y + 0.5 < o && s < p.y + p.h - 0.5 && (!this.halos.has(p) || Math.min(o, p.y + p.h) - Math.max(s, p.y) > _ + 0.5) && (c += p.hit);
    return c;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, n, s) {
    const o = /* @__PURE__ */ new Set(), [a, r] = [Math.min(n, s) - 200, Math.max(n, s) + 200];
    for (const c of this.list)
      !this.halos.has(c) && c.x < e && t < c.x + c.w && c.y < r && a < c.y + c.h && (o.add(Math.floor(c.y / _) * _ - _), o.add(Math.ceil((c.y + c.h) / _) * _ + _));
    return [...o].sort((c, h) => Math.abs(c - (n + s) / 2) - Math.abs(h - (n + s) / 2)).slice(0, 12);
  }
}
const Xh = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((i) => i * _), Ol = 1e3, Ra = [...Xh, ...[1, -1, 3, -3, 5, -5, 7, -7].map((i) => i * rt)], Cl = 100, Jh = 30, Zh = 50, Yh = 25, Da = 80, de = (i) => Math.abs(i % _) > 0.5 ? 1 : 0;
function Di(i, t, e) {
  const n = [];
  for (let s = Math.ceil(i / rt) * rt; s <= t; s += rt) n.push(s);
  return n.sort((s, o) => de(s) - de(o) || Math.abs(s - e) - Math.abs(o - e) || o - s);
}
function Qh(i, t, e = 15) {
  return t.x >= i.x + 2 * e;
}
function td(i, t, e, n = []) {
  const s = [];
  for (const [d, u] of t) {
    const y = u.filter((S) => i[S].y === void 0 && i[S].xa === void 0 && i[S].xb === void 0);
    if (!y.length) continue;
    const m = i[y[0]].a, f = y.map((S) => i[S].b.y), [v, b] = [Math.min(m.y, ...f), Math.max(m.y, ...f)];
    if (b - v < 0.5) continue;
    const x = y.map((S) => i[S].x).find((S) => S !== void 0), w = Math.max(...y.map((S) => i[S].b.x)) - e / 2, M = Math.min(...y.map((S) => i[S].b.x)) - e / 2, $ = m.x + e / 2, P = Math.max($, ...n.filter((S) => S.hit >= li && S.y < b && v < S.y + S.h && S.x + S.w > $ && S.x + S.w < M).map((S) => S.x + S.w)), N = M - P >= 2 * _ ? P : $;
    s.push({ net: d, lo: v, hi: b, minX: N, maxX: M, src: m.y, dst: f, manual: x !== void 0 && x <= w ? x : void 0 });
  }
  const o = s.map((d, u) => u), a = (d) => o[d] === d ? d : o[d] = a(o[d]);
  for (let d = 0; d < s.length; d++)
    for (let u = d + 1; u < s.length; u++) {
      const [y, m] = [s[d], s[u]];
      y.minX < m.maxX && m.minX < y.maxX && y.lo < m.hi && m.lo < y.hi && (o[a(d)] = a(u));
    }
  const r = /* @__PURE__ */ new Map();
  s.forEach((d, u) => (r.get(a(u)) ?? r.set(a(u), []).get(a(u))).push(d));
  const c = (d, u) => d > u.lo + 0.5 && d < u.hi - 0.5, h = (d, u) => d.dst.filter((y) => c(y, u)).length + (c(u.src, d) ? 1 : 0), p = /* @__PURE__ */ new Map();
  for (const d of r.values()) {
    if (d.length < 2) continue;
    d.sort((N, S) => Math.min(...N.dst) - Math.min(...S.dst));
    const u = [];
    for (const N of d) {
      let S = 0, L = 1 / 0;
      for (let F = 0; F <= u.length; F++) {
        const Q = u.slice(0, F).reduce((_t, St) => _t + h(St, N), 0) + u.slice(F).reduce((_t, St) => _t + h(N, St), 0);
        Q < L && ([S, L] = [F, Q]);
      }
      u.splice(S, 0, N);
    }
    const y = Math.min(...u.map((N) => N.maxX));
    let m = Math.min(...u.map((N) => N.minX));
    const [f, v] = [Math.min(...u.map((N) => N.lo)), Math.max(...u.map((N) => N.hi))], b = n.filter((N) => N.hit >= li && N.y < v && f < N.y + N.h && N.x + N.w > m && N.x + N.w < y).map((N) => N.x + N.w), x = Math.max(m, ...b);
    y - x >= (u.length + 1) * _ && (m = x);
    const [w, M] = [Math.ceil(m / _) * _, Math.floor(y / _) * _], $ = Math.max(w, Math.floor(((m + y) / 2 - (u.length - 1) * _ / 2) / _) * _), P = [{ k: -1, x: w - _ }];
    u.forEach((N, S) => N.manual !== void 0 && P.push({ k: S, x: N.manual })), P.push({ k: u.length, x: M + _ });
    for (let N = 0; N < P.length - 1; N++) {
      const [S, L] = [P[N], P[N + 1]], [F, Q] = [Math.floor(S.x / _ + 1 + 1e-6) * _, Math.ceil(L.x / _ - 1 - 1e-6) * _], _t = F + (L.k - S.k - 2) * _ <= Q;
      for (let St = S.k + 1; St < L.k; St++) {
        const E = $ + St * _;
        p.set(u[St].net, _t ? Math.min(Math.max(E, F + (St - S.k - 1) * _), Q - (L.k - St - 1) * _) : E);
      }
    }
    if (P.length === 2) {
      const N = [];
      u.forEach((S, L) => N.push(Math.max(p.get(S.net), S.minX > m ? (Math.floor(S.minX / _ + 1e-6) + 1) * _ : -1 / 0, L ? N[L - 1] + _ : -1 / 0))), N[N.length - 1] <= M && u.forEach((S, L) => p.set(S.net, N[L]));
    }
  }
  return p;
}
function Pl(i, t = 15, e = []) {
  const n = new Gh(e), s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), a = new Array(i.length), r = /* @__PURE__ */ new Map();
  i.forEach((E, T) => {
    Qh(E.a, E.b, t) && (r.get(E.net) ?? r.set(E.net, []).get(E.net)).push(T);
  });
  const c = /* @__PURE__ */ new Map(), h = Qn + Yn - 1, p = (E, T, C) => E > T + 1 && E < C - 1, d = (E, T) => {
    let C = 0;
    for (let D = 1; D < T.length - 1; D++) {
      const q = T[D];
      for (const tt of [T[D - 1], T[D + 1]]) {
        if (tt.y !== q.y || tt.x === q.x) continue;
        const bt = Math.sign(tt.x - q.x);
        for (let it = 1; it <= h; it++)
          for (const Mt of s.get(Math.round(q.x) + bt * it) ?? []) Mt.net !== E && p(q.y, Mt.lo, Mt.hi) && C++;
      }
    }
    for (let D = 0; D < T.length - 1; D++) {
      const [q, tt] = [T[D], T[D + 1]];
      if (q.x !== tt.x) continue;
      const [bt, it] = [Math.min(q.y, tt.y), Math.max(q.y, tt.y)];
      for (let Mt = -h; Mt <= h; Mt++)
        for (const xt of c.get(Math.round(q.x) + Mt) ?? [])
          xt.net !== E && xt.s === Math.sign(q.x - xt.x) && p(xt.y, bt, it) && C++;
    }
    return C * Yh;
  }, u = (E, T) => {
    let C = 0;
    for (let D = 0; D < T.length - 1; D++) {
      const [q, tt] = [T[D], T[D + 1]], bt = q.y === tt.y, [it, Mt, xt] = bt ? [q.y, Math.min(q.x, tt.x), Math.max(q.x, tt.x)] : [q.x, Math.min(q.y, tt.y), Math.max(q.y, tt.y)];
      for (const [Jt, jt] of bt ? s : o)
        if (p(Jt, Mt, xt))
          for (const ft of jt) ft.net !== E && p(it, ft.lo, ft.hi) && C++;
    }
    return C;
  }, y = (E, T) => {
    for (let C = 1; C < E.length - 1; C++) {
      const D = E[C];
      for (const q of [E[C - 1], E[C + 1]])
        if (q.y === D.y && q.x !== D.x) {
          const tt = Math.round(D.x);
          (c.get(tt) ?? c.set(tt, []).get(tt)).push({ x: D.x, y: D.y, s: Math.sign(q.x - D.x), net: T });
        }
    }
    for (let C = 0; C < E.length - 1; C++) {
      const [D, q] = [E[C], E[C + 1]];
      D.x === q.x ? Pn(s, { c: D.x, lo: Math.min(D.y, q.y), hi: Math.max(D.y, q.y), net: T }) : Pn(o, { c: D.y, lo: Math.min(D.x, q.x), hi: Math.max(D.x, q.x), net: T });
    }
  }, m = (E) => {
    for (const T of i)
      E !== void 0 && T.net !== E || (Pn(o, { c: T.a.y, lo: T.a.x, hi: T.a.x + t / 2, net: T.net }), Pn(o, { c: T.b.y, lo: T.b.x - t / 2, hi: T.b.x, net: T.net }));
  };
  m();
  const f = (E) => {
    for (const T of [s, o]) for (const [C, D] of T) T.set(C, D.filter((q) => q.net !== E));
    for (const [T, C] of c) c.set(T, C.filter((D) => D.net !== E));
    m(E);
  }, v = [], b = (E, T) => {
    const [C, D] = [E.x, T.x];
    if (D < E.lo || D > E.hi || C < T.lo || C > T.hi) return !1;
    const q = E.crossings() + T.crossings();
    f(T.net);
    let tt = !1;
    return E.fits(D) && (E.place(D), T.fits(C) && (T.place(C), tt = E.crossings() + T.crossings() < q)), tt || (E.place(C), T.place(D)), tt;
  }, x = /* @__PURE__ */ new Map(), w = /* @__PURE__ */ new Set();
  for (const [E, T] of r) {
    const C = i[T[0]].a;
    Pn(x, { c: C.y, lo: C.x, hi: Math.min(...T.map((D) => i[D].b.x)), net: E });
    for (const D of T) Pn(x, { c: i[D].b.y, lo: C.x, hi: i[D].b.x, net: E });
  }
  const M = (E, T, C, D) => {
    const [q, tt] = C < D ? [C, D] : [D, C];
    let bt = 0;
    for (const it of x.get(Math.round(T)) ?? []) it.net !== E && !w.has(it.net) && it.lo < tt - 0.5 && q < it.hi - 0.5 && bt++;
    return bt * Zh;
  }, $ = (E) => Math.min(...E.map((T) => i[T].b.x)) - i[E[0]].a.x, P = [...r].sort(([, E], [, T]) => $(E) - $(T)), N = td(i, r, t, e), S = (E, T, C, D) => Ri(s, T, C, D, E) + n.v(T, C, D), L = (E, T, C, D) => Tn(o, T, Math.min(C, D), Math.max(C, D), E) + n.h(T, C, D) + M(E, T, C, D), F = (E, T, C, D, q, tt, bt) => {
    const it = D.map((xt) => L(C, E.y, E.x, xt)), Mt = q.map((xt) => L(C, T.y, xt, T.x));
    for (const xt of tt) {
      const Jt = D.map((ft, Pt) => Jh + it[Pt] + S(C, ft, E.y, xt)), jt = q.map((ft, Pt) => Mt[Pt] + S(C, ft, xt, T.y));
      D.forEach(
        (ft, Pt) => q.forEach((kt, mt) => {
          if (kt <= ft || Jt[Pt] + jt[mt] >= bt.cost) return;
          let Et = Jt[Pt] + jt[mt] + L(C, xt, ft, kt) + Da * (de(xt) + de(ft) + de(kt));
          if (Et >= bt.cost) return;
          const Ot = [E, { x: ft, y: E.y }, { x: ft, y: xt }, { x: kt, y: xt }, { x: kt, y: T.y }, T];
          Et += d(C, Ot), Et < bt.cost && (bt = { cost: Et, pts: Ot });
        })
      );
    }
    return bt;
  }, Q = (E) => {
    const T = (C) => E.slice().sort((D, q) => de(D) - de(q) || C * (D - q)).slice(0, 6);
    return [T(1), T(-1)];
  }, _t = (E, T) => {
    const C = Math.round((E.y + T.y) / 2 / _) * _;
    return [...Ra.map((D) => C + D), ...n.around(E.x, T.x, E.y, T.y)];
  };
  for (const [E, T] of P) {
    w.add(E);
    const C = i[T[0]].a, D = C.x + t / 2, q = T.filter((X) => i[X].y !== void 0 || i[X].xa !== void 0 || i[X].xb !== void 0);
    for (const X of q) {
      const { b: W, y: st, xa: Nt, xb: ct } = i[X], [$t, Tt] = Q(Di(D + 0.5, W.x - t / 2 - 0.5, C.x)), me = Nt !== void 0 ? [Math.max(Nt, D)] : $t, en = ct !== void 0 ? [Math.min(ct, W.x - t / 2)] : Tt, ae = ut((C.x + W.x) / 2), k = { cost: 1 / 0, pts: [C, { x: ae, y: C.y }, { x: ae, y: W.y }, W] };
      a[X] = pn(F(C, W, E, me, en, st !== void 0 ? [st] : _t(C, W), k).pts), y(a[X], E);
    }
    const tt = T.filter((X) => !q.includes(X));
    if (!tt.length) continue;
    const bt = Math.min(...tt.map((X) => i[X].b.x)), it = tt.map((X) => i[X].b.y), Mt = Math.min(C.y, ...it), xt = Math.max(C.y, ...it), Jt = bt - t / 2, jt = tt.map((X) => i[X].x).find((X) => X !== void 0), ft = (X) => tt.map((W) => {
      const st = (ct) => Math.floor((i[W].b.x - t / 2) / ct) * ct, Nt = X <= i[W].b.x - t / 2 ? X : Math.max(D, st(_) >= D ? st(_) : st(rt));
      return pn([C, { x: Nt, y: C.y }, { x: Nt, y: i[W].b.y }, i[W].b]);
    }), Pt = (X) => {
      ft(X).forEach((W, st) => {
        a[tt[st]] = W, y(W, E);
      });
    }, kt = Math.max(...tt.map((X) => i[X].b.x)) - t / 2;
    if (jt !== void 0 && jt <= kt) {
      Pt(Math.max(jt, D));
      continue;
    }
    const mt = ut((C.x + bt) / 2), Et = (X) => (El(s, X, Mt, xt, E) ? Ol : 0) + Tn(o, C.y, C.x, X, E) + n.h(C.y, C.x, X) + n.v(X, Mt, xt) + tt.reduce((W, st) => W + Tn(o, i[st].b.y, X, i[st].b.x, E) + n.h(i[st].b.y, X, i[st].b.x), 0), Ot = () => {
      const X = jt !== void 0 ? Jt : N.get(E) ?? mt, W = Di(D + 0.5, Jt - 0.5, X).filter((ct) => Et(ct) === 0), st = W.filter((ct) => ft(ct).every(($t) => d(E, $t) === 0)), Nt = (ct) => ft(ct).reduce(($t, Tt) => $t + 1e3 * u(E, Tt), 0) + tt.reduce(($t, Tt) => $t + M(E, i[Tt].b.y, ct, i[Tt].b.x), 0) + M(E, C.y, C.x, ct);
      return st.length ? st.reduce((ct, $t) => Nt($t) < Nt(ct) ? $t : ct) : W[0];
    }, fe = Ot();
    if (fe !== void 0) {
      Pt(fe);
      const X = {
        net: E,
        x: fe,
        lo: D,
        hi: Jt,
        crossings: () => tt.reduce((W, st) => W + u(E, a[st]), 0),
        fits: (W) => Et(W) === 0 && ft(W).every((st) => d(E, st) === 0),
        place: (W) => {
          f(E), Pt(W), X.x = W;
        },
        again: () => {
          const W = X.crossings();
          if (!W) return !1;
          const st = Ot();
          return st === void 0 || ft(st).reduce((Nt, ct) => Nt + u(E, ct), 0) >= W ? !1 : (X.place(st), !0);
        }
      };
      v.push(X);
      continue;
    }
    for (const X of tt) {
      const W = i[X].b, st = ut((C.x + W.x) / 2), Nt = Di(D + 0.5, W.x - t / 2 - 0.5, st);
      let ct = { cost: 1 / 0, pts: [C, { x: st, y: C.y }, { x: st, y: W.y }, W] };
      for (const $t of Nt) {
        let Tt = L(E, C.y, C.x, $t) + S(E, $t, C.y, W.y) + L(E, W.y, $t, W.x);
        const me = [C, { x: $t, y: C.y }, { x: $t, y: W.y }, W];
        if (Tt < ct.cost && (Tt += d(E, me)), Tt < ct.cost && (ct = { cost: Tt, pts: me }), Tt === 0) break;
      }
      if (ct.cost > 0) {
        const [$t, Tt] = Q(Nt);
        if (ct = F(C, W, E, $t, Tt, _t(C, W), ct), ct.cost >= Cl) {
          const me = [];
          for (let ae = Math.ceil(Math.min(C.y, W.y) / _) * _; ae <= Math.max(C.y, W.y); ae += _) me.push(ae);
          const en = Nt.filter((ae) => !de(ae));
          ct = F(C, W, E, en, en, me, ct);
        }
      }
      a[X] = pn(ct.pts), y(a[X], E);
    }
  }
  let St = 300;
  for (let E = 0; E < 3; E++) {
    let T = !1;
    for (const C of v) T = C.again() || T;
    for (const C of v)
      for (const D of v)
        C !== D && St > 0 && C.crossings() > 0 && D.crossings() > 0 && (St--, b(C, D) && (T = !0));
    if (!T) break;
  }
  return i.forEach(({ a: E, b: T, net: C, y: D, xa: q, xb: tt }, bt) => {
    if (a[bt]) return;
    const it = Ml(E, T, t);
    if (it.length === 6) {
      const Mt = [0, 1, 2, 3], xt = Math.ceil(it[1].x / _) * _, Jt = Math.floor(it[3].x / _) * _;
      it[2].y = Math.round(it[2].y / _) * _;
      const jt = q !== void 0 ? [Math.max(q, E.x + t / 2)] : Mt.map((mt) => xt + mt * _), ft = tt !== void 0 ? [Math.min(tt, T.x - t / 2)] : Mt.map((mt) => Jt - mt * _), Pt = D !== void 0 ? [D] : [...Ra.map((mt) => it[2].y + mt), ...n.around(Math.min(E.x, T.x) - t, Math.max(E.x, T.x) + t, E.y, T.y)];
      let kt = { cost: 1 / 0, x1: jt[0], x2: ft[0], y: Pt[0] };
      t: for (const mt of Pt)
        for (const Et of jt)
          for (const Ot of ft) {
            const fe = Tn(o, E.y, E.x, Et, C) + Ri(s, Et, E.y, mt, C) + Tn(o, mt, Math.min(Et, Ot), Math.max(Et, Ot), C) + Ri(s, Ot, mt, T.y, C) + Tn(o, T.y, Ot, T.x, C) + n.h(E.y, E.x, Et) + n.v(Et, E.y, mt) + n.h(mt, Et, Ot) + n.v(Ot, mt, T.y) + n.h(T.y, Ot, T.x) + d(C, [E, { x: Et, y: E.y }, { x: Et, y: mt }, { x: Ot, y: mt }, { x: Ot, y: T.y }, T]) + Da * de(mt);
            if (fe < kt.cost && (kt = { cost: fe, x1: Et, x2: Ot, y: mt }), fe === 0) break t;
          }
      it[1] = { x: kt.x1, y: E.y }, it[2] = { x: kt.x1, y: kt.y }, it[3] = { x: kt.x2, y: kt.y }, it[4] = { x: kt.x2, y: T.y };
    }
    a[bt] = pn(it), y(a[bt], C);
  }), { routes: a, junctions: id(i.map((E) => E.net), a) };
}
function La(i, t, e = rt / 2) {
  const n = i.flatMap((o, a) => o.slice(1).map((r, c) => ({ net: t[a], p: o[c], q: r }))), s = [];
  for (let o = 0; o < n.length; o++)
    for (let a = o + 1; a < n.length; a++) {
      const [r, c] = [n[o], n[a]];
      if (r.net === c.net) continue;
      const h = r.p.y === r.q.y && c.p.y === c.q.y && Math.abs(r.p.y - c.p.y) < e, p = !h && r.p.x === r.q.x && c.p.x === c.q.x && Math.abs(r.p.x - c.p.x) < e;
      if (!h && !p) continue;
      const d = h ? "x" : "y", u = Math.max(Math.min(r.p[d], r.q[d]), Math.min(c.p[d], c.q[d])), y = Math.min(Math.max(r.p[d], r.q[d]), Math.max(c.p[d], c.q[d]));
      y - u > 0.5 && s.push({ dir: h ? "h" : "v", c: h ? r.p.y : r.p.x, lo: u, hi: y });
    }
  return s;
}
function ed(i, t, e, n, s = rt) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((c, h) => {
    const p = `${c}|${e[h][1]}`;
    (o.get(p) ?? o.set(p, []).get(p)).push(h);
  });
  const a = (c, h, p, d, u, y) => (o.get(`${c}|${h}`) ?? []).some((m) => {
    const f = i[m];
    for (let v = 0; v < f.length - 1; v++) {
      const [b, x] = [f[v], f[v + 1]];
      if (p ? b.y !== x.y || Math.abs(b.y - d) > 0.5 : b.x !== x.x || Math.abs(b.x - d) > 0.5) continue;
      const [w, M] = p ? [Math.min(b.x, x.x), Math.max(b.x, x.x)] : [Math.min(b.y, x.y), Math.max(b.y, x.y)];
      if (w <= u + 0.5 && y - 0.5 <= M) return !0;
    }
    return !1;
  }), r = [];
  for (let c = 0; c < i.length; c++) {
    const h = i[c];
    for (let p = 0; p < h.length - 1; p++) {
      const [d, u] = [h[p], h[p + 1]], y = d.y === u.y;
      for (const { id: m, r: f } of n) {
        if (m === e[c][0] || m === e[c][1]) continue;
        const [v, b, x, w] = [f.x - s, f.x + f.w + s, f.y - s, f.y + f.h + s], [M, $] = y ? [Math.max(Math.min(d.x, u.x), v), Math.min(Math.max(d.x, u.x), b)] : [Math.max(Math.min(d.y, u.y), x), Math.min(Math.max(d.y, u.y), w)];
        (y ? x + 0.5 < d.y && d.y < w - 0.5 : v + 0.5 < d.x && d.x < b - 0.5) && $ - M > s + 0.5 && !a(t[c], m, y, y ? d.y : d.x, M, $) && r.push({ dir: y ? "h" : "v", c: y ? d.y : d.x, r: f, id: m, n: c });
      }
    }
  }
  return r;
}
function nd(i, t) {
  const e = [];
  return i.forEach((n, s) => {
    for (let o = 0; o < n.length - 1; o++) {
      const [a, r] = [n[o], n[o + 1]], c = a.y === r.y;
      for (const { id: h, r: p } of t)
        (c ? p.y + 0.5 < a.y && a.y < p.y + p.h - 0.5 && Math.max(a.x, r.x) > p.x + 0.5 && Math.min(a.x, r.x) < p.x + p.w - 0.5 : p.x + 0.5 < a.x && a.x < p.x + p.w - 0.5 && Math.max(a.y, r.y) > p.y + 0.5 && Math.min(a.y, r.y) < p.y + p.h - 0.5) && e.push({ dir: c ? "h" : "v", c: c ? a.y : a.x, r: p, id: h, n: s });
    }
  }), e;
}
function sd(i) {
  const t = [];
  for (const e of i)
    for (let n = 0; n < e.length - 1; n++) {
      const [s, o] = [e[n], e[n + 1]];
      s.y === o.y && s.x !== o.x && de(s.y) ? t.push({ dir: "h", c: s.y }) : s.x === o.x && s.y !== o.y && de(s.x) && t.push({ dir: "v", c: s.x });
    }
  return t;
}
function id(i, t) {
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
        for (const [u, y] of a)
          if (u.x === y.x && Math.abs(u.x - h.x) < 0.5) {
            const m = Math.min(u.y, y.y), f = Math.max(u.y, y.y);
            h.y >= m - 0.5 && h.y <= f + 0.5 && (m < h.y - 0.5 && d.add("u"), f > h.y + 0.5 && d.add("d"));
          } else if (u.y === y.y && Math.abs(u.y - h.y) < 0.5) {
            const m = Math.min(u.x, y.x), f = Math.max(u.x, y.x);
            h.x >= m - 0.5 && h.x <= f + 0.5 && (m < h.x - 0.5 && d.add("l"), f > h.x + 0.5 && d.add("r"));
          }
        d.size >= 3 && n.push({ x: h.x, y: h.y, net: s });
      }
  }
  return n;
}
function Ia(i, t) {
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
function pn(i) {
  return i.filter((t, e) => e === 0 || t.x !== i[e - 1].x || t.y !== i[e - 1].y);
}
const Yn = 5, Qn = 6;
function Tl(i, t = Yn, e = Qn) {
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
      const [u, y] = [o[h], o[d + 1]], m = (M) => M > 0 && M < o.length - 1 ? ad : e + t, [f, v] = p > 0 ? [h, d + 1] : [d + 1, h], b = Math.min(u.x, y.x) + m(f), x = Math.max(u.x, y.x) - m(v), w = [];
      for (let M = s(b); M < n.length && n[M].x < x; M++) {
        const $ = n[M];
        $.net !== a && u.y > $.y1 + 1 && u.y < $.y2 - 1 && w.push($.x);
      }
      w.sort((M, $) => p * (M - $));
      for (const [M, $] of w.entries()) {
        if (M > 0 && Math.abs($ - w[M - 1]) <= 2 * t) continue;
        let P = h;
        for (; P < d && p * ($ - o[P + 1].x) > 0; ) P++;
        r[P].push($);
      }
      h = d + 1;
    }
    return r;
  });
}
function od(i, t, e = Yn, n = Qn) {
  const s = i.map((r, c) => ({ pts: r, net: t[c] })), o = Tl(s, e, n), a = [];
  return s.forEach(
    ({ pts: r }, c) => o[c].forEach((h, p) => {
      const [d, u] = [r[p], r[p + 1]];
      for (const y of h)
        p > 0 && r[p - 1].x === d.x && Math.abs(y - d.x) < n + e ? a.push({ corner: d.x, x: y }) : p + 1 < r.length - 1 && r[p + 2].x === u.x && Math.abs(u.x - y) < n + e && a.push({ corner: u.x, x: y });
    })
  ), a;
}
function ja(i, t = Qn, e, n = Yn, s) {
  const o = pn(i);
  if (o.length < 2) return "";
  const a = Eo(o, e, t, n);
  let r = `M${o[0].x} ${o[0].y}`;
  const c = (p) => {
    for (const d of a.segs[p] ?? []) r += d.lead + d.arc;
  };
  for (let p = 1; p < o.length - 1; p++) {
    c(p - 1);
    const [d, u, y] = [o[p - 1], o[p], o[p + 1]], m = Math.hypot(u.x - d.x, u.y - d.y), f = Math.hypot(y.x - u.x, y.y - u.y), v = Math.min(t, m / 2, f / 2);
    if (d.x === u.x && u.x === y.x || d.y === u.y && u.y === y.y) continue;
    if (v <= 0 || s != null && s.has(`${u.x},${u.y}`) || a.merged.has(p)) {
      r += `L${u.x} ${u.y}`;
      continue;
    }
    const b = u.x - Math.sign(u.x - d.x) * v, x = u.y - Math.sign(u.y - d.y) * v, w = u.x + Math.sign(y.x - u.x) * v, M = u.y + Math.sign(y.y - u.y) * v;
    r += `L${b} ${x}Q${u.x} ${u.y} ${w} ${M}`;
  }
  c(o.length - 2);
  const h = o[o.length - 1];
  return `${r}L${h.x} ${h.y}`;
}
const ad = 3;
function Eo(i, t, e, n) {
  const s = /* @__PURE__ */ new Set();
  return { segs: i.slice(0, -1).map((a, r) => {
    const c = i[r + 1], h = t == null ? void 0 : t[r];
    if (!(h != null && h.length) || a.y !== c.y) return [];
    const p = Math.sign(c.x - a.x), d = (y) => p > 0 === y ? 1 : 0, u = [];
    return h.forEach((y, m) => {
      const f = m === 0 && r > 0 && i[r - 1].x === a.x && Math.abs(y - a.x) < e + n, v = !f && m === h.length - 1 && r + 1 < i.length - 1 && i[r + 2].x === c.x && Math.abs(c.x - y) < e + n;
      if (f) {
        const b = i[r - 1].y > a.y, x = y + p * n;
        s.add(r);
        const w = Math.abs(x - a.x) / 2;
        u.push({ x: y, lead: `L${a.x} ${a.y}`, from: a, rx: w, ry: w, sweep: d(b), arc: `A${w} ${w} 0 0 ${d(b)} ${x} ${a.y}` });
      } else if (v) {
        const b = i[r + 2].y < c.y, x = { x: y - p * n, y: a.y };
        s.add(r + 1);
        const w = Math.abs(c.x - x.x) / 2;
        u.push({ x: y, lead: `L${x.x} ${x.y}`, from: x, rx: w, ry: w, sweep: d(b), arc: `A${w} ${w} 0 0 ${d(b)} ${c.x} ${c.y}` });
      } else {
        const b = { x: y - p * n, y: a.y };
        u.push({ x: y, lead: `L${b.x} ${b.y}`, from: b, rx: n, ry: n, sweep: d(!0), arc: `A${n} ${n} 0 0 ${d(!0)} ${y + p * n} ${a.y}` });
      }
    }), u;
  }), merged: s };
}
function rd(i, t, e = Yn, n = Qn) {
  if (!(t != null && t.some((o) => o == null ? void 0 : o.length))) return "";
  const s = pn(i);
  return Eo(s, t, n, e).segs.flat().map((o) => `M${o.from.x} ${o.from.y}${o.arc}`).join("");
}
function ld(i, t, e = Yn, n = 50, s = Qn) {
  if (!(t != null && t.some((h) => h == null ? void 0 : h.length))) return "";
  const o = pn(i), a = e * Math.cos(n * Math.PI / 180), r = (h) => +h.toFixed(2);
  let c = "";
  for (const h of Eo(o, t, s, e).segs.flat()) {
    const p = h.sweep === 1 ? 1 : -1, d = Math.sign(h.x - h.from.x) || 1, u = h.from.x + d * h.rx, y = d > 0 == p > 0, m = (b) => {
      const x = Math.max(-1, Math.min(1, (b - u) / h.rx));
      return { x: b, y: h.from.y + (y ? -1 : 1) * h.ry * Math.sqrt(1 - x * x) };
    }, f = m(h.x - d * a), v = m(h.x + d * a);
    c += `M${r(f.x)} ${r(f.y)}A${h.rx} ${h.ry} 0 0 ${h.sweep} ${r(v.x)} ${r(v.y)}`;
  }
  return c;
}
function Ha(i, t, e, n) {
  return { x: Math.min(i, e), y: Math.min(t, n), w: Math.abs(e - i), h: Math.abs(n - t) };
}
function _o(i, t) {
  return t.x >= i.x && t.y >= i.y && t.x + t.w <= i.x + i.w && t.y + t.h <= i.y + i.h;
}
function zl(i, t) {
  return i.x < t.x + t.w && t.x < i.x + i.w && i.y < t.y + t.h && t.y < i.y + i.h;
}
function Nl(i, t, e, n, s = 1, o = vi(i)) {
  if (!o) return "";
  const a = t - Ve * s / 2, r = e - Wn * s / 2;
  return B`<g class="glyph" transform="translate(${a} ${r}) scale(${s})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${n}">
    ${o.axes ? B`<path class="axes" d=${Hh} stroke="currentColor" stroke-width=${0.9 / s} opacity="0.45"></path>` : ""}
    ${o.thin ? B`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / s} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${n} stroke-width=${1.6 / Math.sqrt(s)}></path>
  </g>`;
}
function cd(i, t = 26) {
  if (!vi(i)) return "";
  const e = t * Wn / Ve;
  return B`<svg width=${t} height=${e} viewBox="-1 -1 ${Ve + 2} ${Wn + 2}" aria-hidden="true">
    ${Nl(i, Ve / 2, Wn / 2, "currentColor")}</svg>`;
}
let _s = null, As = null, Ua = null;
const hd = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, dd = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function pd(i) {
  const t = new i.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (e) => e !== null && hd.test(e),
    construct: (e) => dd.test(e),
    predicate: (e) => typeof e == "boolean",
    represent: { lowercase: (e) => e ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return i.CORE_SCHEMA.extend({ implicit: [t] });
}
function ud() {
  return Ua ?? (Ua = import("./yaac-js-yaml-D_GngZ8w.js").then((i) => fd(i.default ?? i))), Ua;
}
function fd(i) {
  _s = i, As = i && pd(i);
}
function so(i) {
  return typeof i == "number" ? Number.isFinite(i) : Array.isArray(i) ? i.every(so) : i && typeof i == "object" ? Object.values(i).every(so) : !0;
}
function Bl(i) {
  const t = i.trim();
  try {
    return { ok: !0, value: JSON.parse(t) };
  } catch {
    if (!_s || !As) return { ok: !1 };
  }
  try {
    const e = _s.load(t, { schema: As });
    return e !== null && typeof e == "object" && so(e) ? { ok: !0, value: e } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function Wa(i) {
  return _s && As && i && typeof i == "object" && !Array.isArray(i) && Object.keys(i).length ? _s.dump(i, { flowLevel: 1, lineWidth: -1, schema: As }).trimEnd() : JSON.stringify(i);
}
const md = "PACK", yd = /^[A-Za-z_][A-Za-z0-9_]{0,39}$/;
function gd(i, t) {
  const e = typeof i == "string" ? i.split(",").map((s) => s.trim()) : [], n = [];
  for (let s = 0; s < t; s++) {
    const o = e[s] ?? "";
    n.push(yd.test(o) && !n.includes(o) ? o : `IN${s + 1}`);
  }
  return n;
}
function vd(i, t) {
  var o;
  const e = ((o = i.variadic) == null ? void 0 : o.max) ?? Object.keys(i.inputs).length, n = gd(t.keys, e), s = { ...i.labels ?? {} };
  return n.forEach((a, r) => {
    a !== `IN${r + 1}` && (s[`IN${r + 1}`] = a);
  }), Object.keys(s).length ? { ...i, labels: s } : i;
}
const bd = ["BOOL", "REAL", "INT", "TEXT", "DATA"], xd = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function Rl(i, t) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(i) && !xd.has(i) && !t.includes(i);
}
function io(i, t, e = []) {
  const n = i == null ? void 0 : i.ports, s = n && typeof n == "object" && !Array.isArray(n) ? n[t] : void 0, o = /* @__PURE__ */ new Set(), a = [];
  for (const r of Array.isArray(s) ? s : []) {
    if (!r || typeof r != "object" || Array.isArray(r)) continue;
    const c = r.name, h = r.type ?? "REAL";
    typeof c != "string" || !Rl(c, e) || o.has(c) || !bd.includes(h) || (o.add(c), a.push({ ...r, type: h }));
  }
  return a;
}
const Fa = /* @__PURE__ */ new WeakMap();
function ci(i, t) {
  var p;
  const e = t && "ports" in t ? t : i.params, n = e == null ? void 0 : e.ports, s = n && typeof n == "object" ? Fa.get(n) : void 0;
  if (s && s.base === i) return s.entry;
  const o = ((p = i.code) == null ? void 0 : p.reserved) ?? [], a = { in: io(e, "in", o), out: io(e, "out", o) }, r = (d) => Object.fromEntries(a[d].map((u) => [u.name, u.type])), c = {};
  for (const d of [...a.in, ...a.out]) typeof d.desc == "string" && d.desc.trim() && (c[d.name] = d.desc.trim());
  const h = { ...i, inputs: r("in"), outputs: r("out"), port_desc: c };
  return n && typeof n == "object" && Fa.set(n, { base: i, entry: h }), h;
}
function Z(i, t) {
  if (!t) return;
  const e = i.get(t.type);
  return (e == null ? void 0 : e.type) === md ? vd(e, t.params) : e != null && e.code ? ci(e, t.params) : e;
}
function wd(i, t) {
  const e = (n) => io(i, n, t).map((s) => ({ ...s, from: s.name }));
  return { in: e("in"), out: e("out") };
}
function $d(i, t) {
  const e = new Set([...i.in, ...i.out].map((s) => s.name)), n = t === "in" ? "x" : "y";
  if (!e.has(n)) return n;
  for (let s = 2; ; s++) if (!e.has(`${n}${s}`)) return `${n}${s}`;
}
function kd(i, t, e) {
  return i[t].length >= e ? i : { ...i, [t]: [...i[t], { name: $d(i, t), type: "REAL" }] };
}
function Sd(i, t, e) {
  return { ...i, [t]: i[t].filter((n, s) => s !== e) };
}
function Va(i, t, e, n) {
  const s = [...i[t]], o = e + n;
  return o < 0 || o >= s.length ? i : ([s[e], s[o]] = [s[o], s[e]], { ...i, [t]: s });
}
function Md(i, t, e, n) {
  return { ...i, [t]: i[t].map((s, o) => o === e ? { ...s, ...n } : s) };
}
function Li(i, t) {
  const e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const s of [...i.in, ...i.out]) n.set(s.name, (n.get(s.name) ?? 0) + 1);
  for (const s of ["in", "out"])
    i[s].forEach((o, a) => {
      const r = `${s}:${a}`;
      Rl(o.name, t) ? (n.get(o.name) ?? 0) > 1 ? e.set(r, "twice") : s === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !Ed(o.type, o.default) && e.set(r, "default") : e.set(r, "name");
    });
  return e;
}
function Ed(i, t) {
  return i === "BOOL" ? typeof t == "boolean" || typeof t == "number" : i === "REAL" || i === "INT" ? typeof t == "number" || typeof t == "boolean" : i === "TEXT" ? typeof t == "string" : !0;
}
function zn(i) {
  const t = (e, n) => {
    const s = { name: e.name, type: e.type };
    n && e.invalid && e.invalid !== "skip" && (s.invalid = e.invalid), n && e.invalid === "default" && e.default !== void 0 && e.default !== null && (s.default = e.default);
    const o = typeof e.desc == "string" ? e.desc.trim() : "";
    return o && (s.desc = o), s;
  };
  return { in: i.in.map((e) => t(e, !0)), out: i.out.map((e) => t(e, !1)) };
}
function _d(i, t) {
  const e = (n) => {
    const s = {};
    for (const o of t[n]) s[o.name] = null;
    for (const o of i[n]) o.from !== void 0 && o.from in s && (s[o.from] = o.name);
    return s;
  };
  return { in: e("in"), out: e("out") };
}
function Ad(i, t) {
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
function Od(i, t) {
  return t == null ? "" : i === "TEXT" && typeof t == "string" ? t : i === "BOOL" ? t ? "1" : "0" : JSON.stringify(t);
}
function Ao(i, t) {
  return i.max[t] === void 0;
}
function Dl(i, t) {
  const e = { ...i.limits };
  if (t && typeof t == "object" && !Array.isArray(t))
    for (const [n, s] of Object.entries(t))
      n in e && typeof s == "number" && (e[n] = Math.round(Math.min(Math.max(s, i.min[n]), i.max[n] ?? 1 / 0)));
  return e;
}
function Cd(i, t, e) {
  const n = { ...i }, s = Math.max(t.in.length, t.out.length);
  "ports" in n && s > n.ports && (n.ports = s);
  const o = ao(e);
  return "chars" in n && o > n.chars && (n.chars = o), n;
}
function Js(i, t) {
  return Object.fromEntries(Object.entries(t).filter(([e, n]) => e in i.limits && n !== i.limits[e]));
}
function Ka(i, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [n, s] of Object.entries(t)) {
    const o = i.max[n] ?? 1 / 0;
    (!Number.isInteger(s) || s < i.min[n] || s > o) && e.set(n, Ao(i, n) ? "min" : "range");
  }
  return !e.has("off_ms") && t.off_ms < t.time_ms && e.set("off_ms", "below"), e;
}
function oo(i, t) {
  return Object.fromEntries(Object.entries(Js(i, t)).filter(([e]) => !Ao(i, e)));
}
function Pd(i, t, e) {
  const n = oo(i, Dl(i, t)), s = oo(i, e);
  return Object.entries(s).some(([o, a]) => n[o] !== a);
}
function Td(i) {
  return i.map((t) => {
    const e = /^line (\d+): (.*)$/s.exec(t);
    return e ? { line: Number(e[1]), text: e[2] } : { line: 0, text: t };
  });
}
function ao(i) {
  return [...i].length;
}
function qa(i, t = []) {
  return [
    ...i.filter((e) => e.type === Ga).map((e) => e.id),
    ...t.flatMap((e) => e.blocks.filter((n) => n.type === Ga).map((n) => `${e.id}/${n.id}`))
  ];
}
const Ga = "PY";
function Xa(i) {
  return i.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return typeof e == "string" && e.includes(`
`) ? { ...t, params: { ...t.params, code: e.split(`
`) } } : t;
  });
}
function Oo(i) {
  return i.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return Array.isArray(e) && e.every((s) => typeof s == "string") ? { ...t, params: { ...t.params, code: e.join(`
`) } } : t;
  });
}
const zd = /^(r|u|f|b|br|rb|fr|rf)$/i;
function Ll(i, t) {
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
      if ((i[h] === '"' || i[h] === "'") && zd.test(p))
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
      /f/i.test(r) && (u = u.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (y, m) => m === void 0 ? y : `{${o(m)}}`)), e += u, s = "a", n = d;
      continue;
    }
    e += a, /\s/.test(a) || (s = a), n++;
  }
  return e;
}
function Il(i) {
  const t = /* @__PURE__ */ new Set();
  return Ll(i, (e) => (t.add(e), e)), t;
}
function Nd(i, t, e) {
  return !t || t === e || Il(i).has(e) ? i : Ll(i, (n) => n === t ? e : n);
}
const ro = "# inputs:", Co = "# outputs:";
function Bd(i) {
  const t = (n) => n.map((s) => `${s.name} (${s.type})`).join(", ") || "–", e = `${ro} ${t(i.in)}   outputs: ${t(i.out)}`;
  return e.length <= 88 ? [e] : [`${ro} ${t(i.in)}`, `${Co} ${t(i.out)}`];
}
function jl(i, t, e = !1) {
  var o, a;
  const n = i.split(`
`);
  let s = 0;
  if ((o = n[0]) != null && o.startsWith(ro)) s = (a = n[1]) != null && a.startsWith(Co) ? 2 : 1;
  else if (!e) return i;
  return [...Bd(t), ...n.slice(s)].join(`
`);
}
const Rd = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function Dd(i, t, e, n) {
  var c;
  const s = jl(i, t, !0);
  if (e === "in") return s;
  const o = t.out.find((h) => h.name === n);
  if (!o || Il(i).has(n)) return s;
  const a = s.split(`
`), r = (c = a[1]) != null && c.startsWith(Co) ? 2 : 1;
  return a.splice(r, 0, `${n} = ${Rd[o.type]}`), a.join(`
`);
}
const tn = "USER:", Ld = "user", Id = "#5c6bc0";
function Gt(i) {
  return i.startsWith(tn);
}
function wn(i) {
  return tn + i;
}
function jd(i) {
  if (i.ports) return i.ports;
  const t = new Map(i.blocks.map((n) => [n.id, n])), e = (n) => {
    const s = t.get(n), o = s != null && s.type.endsWith("_BOOL") ? "BOOL" : "REAL";
    return { id: n, label: String((s == null ? void 0 : s.params.name) ?? n), type: o };
  };
  return { inputs: i.inputs.map(e), outputs: i.outputs.map(e) };
}
function Hd(i) {
  const { inputs: t, outputs: e } = jd(i), n = new Map(i.blocks.map((a) => [a.id, a])), s = (a) => {
    var c;
    const r = (c = n.get(a.id)) == null ? void 0 : c.params.IN;
    return r ?? bi(a.type);
  }, o = Object.fromEntries([...t, ...e].map((a) => [a.id, a.label]));
  return {
    type: wn(i.id),
    category: Ld,
    symbol: i.name || i.id,
    color: Id,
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
function Ud(i, t) {
  return [...i.filter((e) => !Gt(e.type)), ...t.map(Hd)];
}
function Hl(i) {
  if (!Gt(i.type)) return i.symbol;
  const t = i.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((n) => n[0]).join("") : t[0] ?? i.symbol).slice(0, 3).toUpperCase();
}
function Wd(i, t, e) {
  var c, h;
  const n = new Set(t.blocks.filter((p) => p.type === i.type).map((p) => p.id));
  if (!n.size) return i;
  const s = (p, d, u) => {
    const y = Z(e, t.blocks.find((m) => m.id === p));
    return (u === "in" ? y == null ? void 0 : y.inputs[d] : y == null ? void 0 : y.outputs[d]) ?? "REAL";
  }, o = {}, a = {};
  for (const p of t.wires)
    n.has(p.to[0]) && !(p.to[1] in i.inputs) && (o[c = p.to[1]] ?? (o[c] = s(p.from[0], p.from[1], "out"))), n.has(p.from[0]) && !(p.from[1] in i.outputs) && (a[h = p.from[1]] ?? (a[h] = s(p.to[0], p.to[1], "in")));
  const r = [...Object.keys(o), ...Object.keys(a)];
  return r.length ? { ...i, inputs: { ...i.inputs, ...o }, outputs: { ...i.outputs, ...a }, stale: r } : i;
}
const Os = "NET_WEBHOOK";
function Ul(i = (t) => crypto.getRandomValues(t)) {
  return Array.from(i(new Uint8Array(16)), (t) => t.toString(16).padStart(2, "0")).join("");
}
function Fd(i, t) {
  return `${t.replace(/\/+$/, "")}/api/webhook/${encodeURIComponent(i)}`;
}
function Vd(i, t = Ul) {
  for (const e of i) e.type === Os && (e.params = { ...e.params, webhook_id: t() });
}
function Kd(i, t) {
  var s;
  if (!t) return 0;
  const e = new Map(t.blocks.filter((o) => o.type === Os).map((o) => {
    var a;
    return [o.id, (a = o.params) == null ? void 0 : a.webhook_id];
  }));
  let n = 0;
  for (const o of i.blocks) {
    const a = e.get(o.id);
    o.type !== Os || (s = o.params) != null && s.webhook_id || typeof a != "string" || !a || (o.params = { ...o.params, webhook_id: a }, n++);
  }
  return n;
}
function ln(i) {
  return new Map(i.map((t) => [t.type, t]));
}
class qd {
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
    const n = Gt(t) ? t.slice(tn.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), s = /* @__PURE__ */ new Set([...this.plan.blocks.map((a) => a.id), ...e]);
    let o = 1;
    for (; s.has(`${n}${o}`); ) o++;
    return `${n}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, n, s) {
    const o = this.catalog.get(t);
    if (!o) throw new Error(`unknown block type ${t}`);
    const a = o.code ? structuredClone(o.params) : {};
    return t === Os && (a.webhook_id = Ul()), { id: this.newId(t, s), type: t, x: e, y: n, params: a };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => {
      const n = ie(e, Z(this.catalog, e));
      return e.type === vt ? _o(t, n) : zl(t, n);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((r) => t.has(r.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let n = 1 / 0, s = 1 / 0, o = -1 / 0, a = -1 / 0;
    for (const r of e) {
      const c = ie(r, Z(this.catalog, r));
      n = Math.min(n, c.x), s = Math.min(s, c.y), o = Math.max(o, c.x + c.w), a = Math.max(a, c.y + c.h);
    }
    return { x: n, y: s, w: o - n, h: a - s };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const Gd = /^[A-Za-z0-9_]+$/;
function Wl(i, t, e) {
  return Gd.test(e) ? e !== t && i.block(e) ? l("Block id already used") : null : l("Only letters, digits and _");
}
class Xd {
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
class hi {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = l("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((n) => n.id));
    t.plan.blocks = t.plan.blocks.filter((n) => !e.has(n.id)), t.plan.wires = t.plan.wires.filter((n) => !this.wires.some((s) => Ke(s, n)));
  }
}
class Fl {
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
class di {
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
function Ke(i, t) {
  return i.from[0] === t.from[0] && i.from[1] === t.from[1] && i.to[0] === t.to[0] && i.to[1] === t.to[1];
}
class Jd {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const n = new Fc(e);
      this.steps.set(n, e), this.done.push(n);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model), e && this.steps.set(t, { label: t.label, d: Wc(e, this.model.plan), h: nl(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
    return this.done.at(-1) instanceof di;
  }
  /** The next redo step is a move of blocks. */
  get canRedoMove() {
    return this.undone.at(-1) instanceof di;
  }
  /** True when there are changes since the last ``markSaved``. */
  get dirty() {
    return this.done.at(-1) !== this.savedAt;
  }
  markSaved() {
    this.savedAt = this.done.at(-1), this.savedRev = this.model.plan.rev, this.flush();
  }
}
function Po(i, t) {
  return i === t || (i === "INT" || i === "BOOL") && t === "REAL";
}
function $e(i, t, e, n) {
  const s = i.block(t), o = s && Z(i.catalog, s);
  return n === "in" ? s && te(o, s.params)[e] : o == null ? void 0 : o.outputs[e];
}
function he(i) {
  return `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}`;
}
function Fn(i) {
  return `${i[0]}.${i[1]}`;
}
function Vl(i, t) {
  var e;
  return (e = i.plan.wires.find((n) => Fn(n.from) === t && n.x !== void 0)) == null ? void 0 : e.x;
}
function Kl(i, t, e) {
  return i.plan.wires.find((n) => n.to[0] === t && n.to[1] === e);
}
function Zd(i, t, e, n) {
  const s = /* @__PURE__ */ new Map();
  for (const r of i.plan.wires)
    r.delay || n && Ke(r, n) || (s.get(r.from[0]) ?? s.set(r.from[0], []).get(r.from[0])).push(r.to[0]);
  const o = /* @__PURE__ */ new Set(), a = [e];
  for (; a.length; ) {
    const r = a.pop();
    if (r === t) return !0;
    o.has(r) || (o.add(r), a.push(...s.get(r) ?? []));
  }
  return !1;
}
function js(i, t, e, n) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [s, o] = t.dir === "out" ? [t, e] : [e, t], a = $e(i, s.id, s.name, "out"), r = $e(i, o.id, o.name, "in");
  if (!a || !r) return { ok: !1, reason: l("Unknown port") };
  const c = (y) => {
    var m, f, v;
    return !!((v = (f = i.catalog.get(((m = i.block(y.id)) == null ? void 0 : m.type) ?? "")) == null ? void 0 : f.stale) != null && v.includes(y.name));
  };
  if (c(s) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!Po(a, r)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a, b: r }) };
  const h = { from: [s.id, s.name], to: [o.id, o.name] }, p = Kl(i, o.id, o.name), d = p && !(n && Ke(p, n)) ? p : void 0;
  if (d && Ke(d, h)) return { ok: !1, reason: l("Already connected") };
  Zd(i, s.id, o.id, d ?? n) && (h.delay = !0);
  const u = Vl(i, Fn(h.from));
  return u !== void 0 && (h.x = u), { ok: !0, wire: h, replaces: d };
}
class je {
  constructor(t, e, n = l("Change wires")) {
    this.remove = t, this.add = e, this.label = n, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, n) => {
      this.remove.some((s) => Ke(s, e)) && this.removedAt.push({ index: n, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((n) => Ke(n, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((n) => Ke(n, e)));
    for (const { index: e, wire: n } of this.removedAt) t.plan.wires.splice(e, 0, n);
  }
}
class Ii {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = l("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => Fn(e.from) === this.net);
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
class cs {
  constructor(t, e, n) {
    this.key = t, this.field = e, this.value = n, this.label = l("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => he(e) === this.key);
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
class Yd {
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
class Dn {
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
const Qd = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function bi(i) {
  return i === "TEXT" ? "" : i === "DATA" ? {} : i === "BOOL" ? !1 : 0;
}
function tp(i) {
  return i === "BOOL" ? "bool" : i === "TEXT" ? "text" : i === "DATA" ? "json" : "number";
}
function ep(i, t, e) {
  var n;
  return e.kind === "entity" || i === "entity_id" ? { kind: "entity" } : (n = e.options) != null && n.length ? { kind: "choice" } : e.kind === "json" || t !== null && typeof t == "object" ? { kind: "json", type: "DATA" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function ql(i, t) {
  const e = i.meta.entity_domains;
  return e != null && e.length ? e.includes(String(t.entity_id ?? "").trim().split(".")[0]) : !0;
}
function lo(i, t = {}) {
  const e = Object.values(i.inputs)[0] ?? "REAL", n = Object.entries(i.params).filter(([s]) => {
    var o;
    return !Qd.has(((o = i.meta[s]) == null ? void 0 : o.kind) ?? "");
  }).map(([s, o]) => {
    const a = i.meta[s] ?? {}, r = ep(s, o, a);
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
  for (const [s, o] of Object.entries(te(i, t)))
    n.push({
      key: s,
      kind: tp(o),
      type: o,
      default: i.input_defaults[s] ?? bi(o),
      meta: i.meta[s] ?? {},
      desc: i.port_desc[s] ?? "",
      input: !0
    });
  return n;
}
function Wt(i) {
  const t = i.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Ja(i, t) {
  let e;
  if (i.kind === "bool") e = !!t;
  else if (i.kind === "entity" || i.kind === "text" && i.type !== "TEXT") e = String(t).trim();
  else if (i.kind === "text") e = String(t);
  else if (i.kind === "json") {
    const n = String(t).trim();
    if (!n) return { ok: !0, value: void 0 };
    const s = Bl(n);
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
      const s = Wt(n);
      if (s === null) return { ok: !1, error: l("Not a number") };
      if (i.meta.min !== void 0 && s < i.meta.min) return { ok: !1, error: l("At least {n}", { n: i.meta.min }) };
      if (i.meta.max !== void 0 && s > i.meta.max) return { ok: !1, error: l("At most {n}", { n: i.meta.max }) };
      e = s;
    }
  }
  return { ok: !0, value: e === i.default ? void 0 : e };
}
function gt(i) {
  return i == null ? "" : typeof i == "boolean" ? i ? "1" : "0" : typeof i == "number" ? String(Number(i.toPrecision(6))) : typeof i == "string" ? i : JSON.stringify(i);
}
function np(i, t, e) {
  const n = i.block(t), s = n && Z(i.catalog, n), o = n && te(s, n.params)[e];
  if (!n || !s || !o) return null;
  const a = Object.prototype.hasOwnProperty.call(n.params, e);
  return { value: a ? n.params[e] : s.input_defaults[e] ?? bi(o), explicit: a, type: o };
}
const Za = 16;
function To(i, t, e) {
  if (!t || t.box || t.category === "ref" || i.type === Xe || i.type === vt) return [];
  const n = [];
  return Object.entries(te(t, i.params)).forEach(([s, o], a) => {
    var y;
    if (!e.has(s)) return;
    const r = Object.prototype.hasOwnProperty.call(i.params, s), c = r ? i.params[s] : t.input_defaults[s] ?? bi(o), h = o === "TEXT" ? JSON.stringify(c) : gt(c), p = h.length > Za ? `${h.slice(0, Za - 1)}…` : h, d = (y = i.neg) != null && y.includes(s) ? -11 : -7, u = p.length * 6 + 6;
    n.push({ name: s, type: o, explicit: r, full: h, text: p, x: d - u, y: Qt + a * Ut + Ut / 2 - 7, w: u, h: 14 });
  }), n;
}
function sp(i, t, e) {
  return Math.max(0, ...To(i, t, e).map((n) => -n.x));
}
class ws {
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
function ip(i, t, e, n) {
  const s = i.block(t);
  if (!s) return null;
  const o = { ...s.params };
  n === void 0 ? delete o[e] : o[e] = n;
  const a = new ws(t, { params: o });
  return a.label = l("Constant"), a;
}
function op(i, t, e) {
  const n = i.block(t), s = n && Z(i.catalog, n), o = s == null ? void 0 : s.variadic;
  if (!n || !s || !o || e < o.min || e > o.max || e === ai(s, n.params)) return null;
  const a = new Set(Object.keys(te(s, { [vn]: e }))), r = (d) => d in s.inputs && !a.has(d), c = Object.fromEntries(Object.entries(n.params).filter(([d]) => !r(d)));
  e === o.min ? delete c[vn] : c[vn] = e;
  const h = [], p = i.plan.wires.filter((d) => d.to[0] === t && r(d.to[1]));
  return p.length && h.push(new je(p, [])), h.push(new ws(t, { params: c, neg: (n.neg ?? []).filter((d) => !r(d)) })), new Dn(h, e > ai(s, n.params) ? l("Add input") : l("Remove input"));
}
class ap {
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
function Ya(i) {
  const t = {};
  return i.name.trim() || (t.name = l("Name missing")), i.mode !== "event" && i.mode !== "cycle" && (t.mode = l("Unknown mode")), (!Number.isInteger(i.cycle_ms) || i.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function Gl(i, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  if (Xl(t)) return !String(i.params.service ?? "").includes(".");
  const e = i.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function Xl(i) {
  return !!i && i.inputs.IN === "DATA" && "service" in i.params && "entity_id" in i.params;
}
function rp(i, t) {
  return i.filter((e) => Gl(e, Z(t, e))).length;
}
function Zs(i, t) {
  if (i.x0 === i.x1) return null;
  let e = i.y0 + (t - i.x0) * (i.y1 - i.y0) / (i.x1 - i.x0);
  return i.clamp && (e = Math.min(Math.max(e, Math.min(i.y0, i.y1)), Math.max(i.y0, i.y1))), e;
}
function lp(i, t) {
  let e = Math.min(i.x0, i.x1), n = Math.max(i.x0, i.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), n = Math.max(n, t));
  const s = n - e || Math.abs(e) || 1, o = e - s * 0.25, a = n + s * 0.25, r = [o, a, i.x0, i.x1].map((d) => Zs(i, d)).filter((d) => d !== null);
  let c = Math.min(...r, i.y0, i.y1), h = Math.max(...r, i.y0, i.y1);
  const p = h - c || Math.abs(c) || 1;
  return c -= p * 0.1, h += p * 0.1, { xmin: o, xmax: a, ymin: c, ymax: h };
}
function Cs(i, t, e = 5) {
  const n = (t - i) / e;
  if (!(n > 0) || !Number.isFinite(n)) return [i];
  const s = 10 ** Math.floor(Math.log10(n)), o = [1, 2, 2.5, 5, 10].map((r) => r * s).find((r) => r >= n), a = [];
  for (let r = Math.ceil(i / o) * o; r <= t + o * 1e-9; r += o) a.push(Math.round(r / o) * o);
  return a;
}
const pi = 2, Ps = 20;
function zo(i) {
  return i.replace(/\n/g, ";").split(";").map((t) => t.trim()).filter(Boolean).map((t) => {
    const e = t.indexOf(":");
    return e < 0 ? { x: t, y: "" } : { x: t.slice(0, e).trim(), y: t.slice(e + 1).trim() };
  });
}
function Jl(i) {
  return i.map((t) => `${t.x.trim()}:${t.y.trim()}`).join("; ");
}
function Ue(i) {
  return Wt(i);
}
function un(i) {
  const t = /* @__PURE__ */ new Map();
  i.forEach((r, c) => {
    Ue(r.x) === null ? t.set(c, "x") : Ue(r.y) === null && t.set(c, "y");
  });
  const e = /* @__PURE__ */ new Map();
  i.forEach((r, c) => {
    const h = Ue(r.x);
    h === null || t.has(c) || (e.has(h) ? (t.set(c, "dup"), t.has(e.get(h)) || t.set(e.get(h), "dup")) : e.set(h, c));
  });
  let n = null;
  i.length < pi ? n = l("At least {n} points", { n: pi }) : i.length > Ps ? n = l("At most {n} points", { n: Ps }) : [...t.values()].some((r) => r === "x" || r === "y") ? n = l("Not a number") : t.size && (n = l("Each x value only once"));
  const s = i.map((r) => ({ x: Ue(r.x) ?? NaN, y: Ue(r.y) ?? NaN })), o = s.some((r, c) => c > 0 && r.x < s[c - 1].x);
  return { points: n ? null : [...s].sort((r, c) => r.x - c.x), problems: t, error: n, unsorted: o };
}
function fn(i) {
  const t = (e) => Ue(e.x) ?? 1 / 0;
  return i.map((e, n) => ({ r: e, i: n })).sort((e, n) => t(e.r) - t(n.r) || e.i - n.i).map((e) => e.r);
}
function cp(i, t) {
  const e = zo(i), n = un(e);
  if (n.error) return { ok: !1, error: n.error };
  const s = n.unsorted ? Jl(fn(e)) : i.trim();
  return { ok: !0, value: s === t ? void 0 : s };
}
function Ts(i, t, e = !1) {
  const n = i.length;
  if (!e && t <= i[0].x) return i[0].y;
  if (!e && t >= i[n - 1].x) return i[n - 1].y;
  let s = 1;
  for (; s < n - 1 && t > i[s].x; ) s++;
  const o = i[s - 1], a = i[s];
  return o.y + (a.y - o.y) * (t - o.x) / (a.x - o.x);
}
function Qa(i, t = !1, e) {
  let n = Math.min(...i.map((u) => u.x)), s = Math.max(...i.map((u) => u.x));
  e !== void 0 && Number.isFinite(e) && (n = Math.min(n, e), s = Math.max(s, e));
  const o = s - n || Math.abs(n) || 1, a = n - o * 0.08, r = s + o * 0.08, c = [...i.map((u) => u.y), Ts(i, a, t), Ts(i, r, t)];
  let h = Math.min(...c), p = Math.max(...c);
  const d = p - h || Math.abs(h) || 1;
  return h -= d * 0.1, p += d * 0.1, { xmin: a, xmax: r, ymin: h, ymax: p };
}
function tr(i, t, e) {
  const n = Cs(i, t, e);
  return n.length > 1 ? n[1] - n[0] : Math.abs(t - i) / e || 1;
}
function hp(i, t, e) {
  return {
    x: t.left + (e.x - i.xmin) / (i.xmax - i.xmin) * (t.w - t.left - t.right),
    y: t.top + (1 - (e.y - i.ymin) / (i.ymax - i.ymin)) * (t.h - t.top - t.bottom)
  };
}
function er(i, t, e, n) {
  return {
    x: i.xmin + (e - t.left) / (t.w - t.left - t.right) * (i.xmax - i.xmin),
    y: i.ymin + (1 - (n - t.top) / (t.h - t.top - t.bottom)) * (i.ymax - i.ymin)
  };
}
function Hs(i) {
  return { x: tr(i.xmin, i.xmax, 6) / 5, y: tr(i.ymin, i.ymax, 5) / 5 };
}
function We(i, t) {
  if (!(t > 0)) return i;
  const e = Math.max(0, -Math.floor(Math.log10(t)) + 1);
  return Number((Math.round(i / t) * t).toFixed(Math.min(e, 10)));
}
function nr(i, t, e, n, s) {
  var p, d;
  const o = s ? n.x : n.x / 100, a = s ? n.y : n.y / 100;
  let r = We(e.x, o);
  const c = (p = i[t - 1]) == null ? void 0 : p.x, h = (d = i[t + 1]) == null ? void 0 : d.x;
  return c !== void 0 && r <= c && (r = We(c + o, o)), h !== void 0 && r >= h && (r = We(h - o, o)), (c !== void 0 && r <= c || h !== void 0 && r >= h) && (r = i[t].x), { x: r, y: We(e.y, a) };
}
function sr(i, t, e) {
  return i.map((n, s) => s === t ? { x: gt(e.x), y: gt(e.y) } : n);
}
function dp(i, t = { x: 1, y: 1 }) {
  if (i.length >= Ps) return null;
  const n = un(i).points;
  if (!n) {
    const r = i.map((h) => Ue(h.x)).filter((h) => h !== null), c = r.length ? Math.max(...r) + 1 : 0;
    return [...i, { x: gt(c), y: i.length && i[i.length - 1].y || "0" }];
  }
  let s = 1;
  for (let r = 2; r < n.length; r++) n[r].x - n[r - 1].x > n[s].x - n[s - 1].x && (s = r);
  const o = We((n[s].x + n[s - 1].x) / 2, t.x / 100), a = We(Ts(n, o), t.y / 100);
  return fn([...i, { x: gt(o), y: gt(a) }]);
}
function pp(i, t) {
  return i.length >= Ps || i.some((e) => Ue(e.x) === t.x) ? null : fn([...i, { x: gt(t.x), y: gt(t.y) }]);
}
function ir(i, t) {
  return i.length <= pi ? i : i.filter((e, n) => n !== t);
}
function up(i) {
  const t = un(zo(i)).points;
  if (!t) return null;
  const e = t[0].x, n = t[t.length - 1].x, s = t.map((p) => p.y), o = Math.min(...s), a = Math.max(...s), r = (p) => 4 + (p - e) / (n - e) * 18, c = (p) => a === o ? 8 : 13 - (p - o) / (a - o) * 10, h = (p) => Math.round(p * 10) / 10;
  return t.map((p, d) => `${d ? "L" : "M"}${h(r(p.x))} ${h(c(p.y))}`).join("");
}
const Zl = "COLOR", zs = "RGBWW", No = ["R", "G", "B"], fp = { R: "RO", G: "GO", B: "BO" }, mp = 255, yp = [207, 227, 255], gp = [255, 217, 160];
function vp(i) {
  const [t, e, n, s, o, a] = i, r = [t, e, n].map((c, h) => Math.min(255, c + s * yp[h] / 255 + o * gp[h] / 255) * (a / 100));
  return Ns(r);
}
const Be = {
  type: Zl,
  channels: No,
  outputs: fp,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (i) => Ns(i),
  label: (i) => Ns(i)
}, bp = {
  type: zs,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: vp,
  label: (i) => `${i[5]} %`
}, xp = { [Zl]: Be, [zs]: bp };
function qe(i) {
  return xp[i];
}
function wp(i) {
  return $n(i, 255);
}
function $n(i, t) {
  return typeof i != "number" || Number.isNaN(i) ? null : Math.round(Math.min(t, Math.max(0, i)));
}
function Bs(i, t = Be) {
  return t.max[i] ?? 255;
}
function Ns(i) {
  return `#${i.map((t) => (wp(t) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function Bo(i) {
  let t = i.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(t) && (t = t.replace(/./g, (e) => e + e)), /^[0-9a-f]{6}$/i.test(t) ? [0, 2, 4].map((e) => parseInt(t.slice(e, e + 2), 16)) : null;
}
function $p(i, t, e = /* @__PURE__ */ new Set(), n = Be) {
  return n.channels.map((s) => {
    if (e.has(s)) return null;
    const o = s in i.params ? i.params[s] : (t == null ? void 0 : t.input_defaults[s]) ?? n.defaults[s];
    return $n(o, Bs(s, n));
  });
}
function kp(i, t = Be) {
  return t.channels.map((e) => $n(i(t.outputs[e]), Bs(e, t)));
}
function Yl(i, t) {
  return i.length === t.channels.length && i.every((e) => e !== null);
}
function xi(i, t = Be) {
  return Yl(i, t) ? t.swatch(i) : null;
}
function Ro(i, t = Be) {
  return Yl(i, t) ? t.label(i) : null;
}
function Ql(i) {
  const t = i.slice(0, 3);
  return t.length === 3 && t.every((e) => e !== null) ? Ns(t) : null;
}
function tc(i) {
  const t = Bo(i);
  if (!t) return "#000";
  const [e, n, s] = t;
  return 0.299 * e + 0.587 * n + 0.114 * s > 150 ? "#000" : "#fff";
}
function ec(i) {
  const { h: t } = Vt(i), e = Mo(i), n = Math.round(Ve * e.scale), s = Math.min(n, t - Qt - 12);
  return { x: Math.round(e.x - n / 2), y: Math.round(e.y - s / 2), w: n, h: s };
}
function Sp(i, t = mp, e = 255) {
  const n = typeof i == "string" ? i.trim() : "";
  if (!n) return $n(t, e);
  const s = Wt(n);
  return s === null ? null : $n(s, e);
}
function Mp(i, t, e = {}, n = {}, s = Be) {
  return s.channels.map((o) => {
    const a = Bs(o, s);
    if (t.has(o)) return $n(e[o], a);
    const r = n[o];
    return Sp(i[o], typeof r == "number" ? r : s.defaults[o], a);
  });
}
function Do(i, t, e, n, s = Be) {
  if (t.has(e)) return i;
  const o = $n(n, Bs(e, s));
  return o === null ? i : { ...i, [e]: String(o) };
}
function Ep(i, t, e, n, s = Be) {
  if (t.has(e)) return i;
  const o = Wt(n);
  return o === null ? { ...i, [e]: n } : Do(i, t, e, o, s);
}
function or(i, t, e) {
  const n = Bo(e);
  if (!n) return null;
  let s = i;
  return No.forEach((o, a) => s = Do(s, t, o, n[a])), s;
}
const Lt = 8, Ln = 3.5;
function _p(i, t) {
  const e = up(String(i.params.POINTS ?? t.params.POINTS ?? ""));
  return e ? { axes: !0, main: e } : void 0;
}
function nc(i) {
  return `M0 ${Qt}V${Lt}a${Lt} ${Lt} 0 0 1 ${Lt} -${Lt}H${i - Lt}a${Lt} ${Lt} 0 0 1 ${Lt} ${Lt}V${Qt}Z`;
}
function Ap(i, t, e) {
  const n = e - yl + 2, s = (o, a, r, c) => B`
    <g class="vbtn" data-inputs=${a} transform="translate(${o} ${n})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${r ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return B`${t < i.max ? s(5, t + 1, !0, l("Add input (max. {n})", { n: i.max })) : ""}${t > i.min ? s(t < i.max ? 19 : 5, t - 1, !1, l("Remove last input")) : ""}`;
}
function sc(i, t, e, n = !1, s = 0, o = 0, a = t) {
  const r = s + i.x, c = o + i.y;
  return B`<g class="swatch ${t ? "" : n ? "invalid" : "unknown"}">
    <title>${e}</title>
    <rect x=${r} y=${c} width=${i.w} height=${i.h} rx="4" style=${t ? `fill:${t}` : ""}></rect>
    ${t ? B`<text x=${r + i.w / 2} y=${c + i.h - 4} style="fill:${tc(t)}">${a ?? t}</text>` : n ? B`<path d="M${r + 4} ${c + 4}L${r + i.w - 4} ${c + i.h - 4}M${r + i.w - 4} ${c + 4}L${r + 4} ${c + i.h - 4}"></path>` : B`<text class="q" x=${r + i.w / 2} y=${c + i.h / 2 + 4}>?</text>`}
  </g>`;
}
function Op(i, t) {
  return t.type !== zs ? l("Color {hex}", { hex: xi(i, t) ?? "" }) : l("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: Ql(i) ?? "",
    cw: i[3] ?? "",
    ww: i[4] ?? "",
    bri: i[5] ?? ""
  });
}
function Cp(i, t, e, n) {
  const s = new Set(n.channels.filter((c) => !e.has(c))), o = $p(i, t, s, n), a = xi(o, n), r = a ? Op(o, n) : l("Color from wired inputs (shown online)");
  return sc(ec(t), a, r, !1, 0, 0, Ro(o, n));
}
function Pp(i, t) {
  const { w: e, h: n } = wl(i.params, i.comment), s = i.comment ? bl(i.comment, e) : [l("Note – double-click to edit")];
  return B`
    <g class="block note ${t ? "selected" : ""} ${i.comment ? "" : "empty-note"}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      ${t ? B`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${n + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${n} rx="4"></rect>
      <text class="note-text">${s.map((o, a) => B`<tspan x="10" y=${20 + a * 14}>${o}</tspan>`)}</text>
    </g>`;
}
function ic(i, t, e) {
  const { w: n, h: s } = e ?? Es(i.params), o = (i.comment ?? "").split(/\r?\n/)[0].trim();
  return B`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${i.id} data-type=${vt}
       transform="translate(${i.x} ${i.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${n} height=${s} rx="10"></rect>
      <rect class="frame-hit" width=${n} height=${s} rx="10"></rect>
      <rect class="frame-title-hit" width=${n} height=${gl} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${oc(i.id, 10, 10, !1)}
      ${t ? B`<g class="frame-grip" data-frameresize=${i.id}><title>${l("Drag: resize")}</title>
            <rect x=${n - 14} y=${s - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${n - 10} ${s - 2} L${n - 2} ${s - 10} M${n - 5} ${s - 2} L${n - 2} ${s - 5}"></path></g>` : ""}
    </g>`;
}
function oc(i, t, e, n) {
  return B`<g class="collapse-btn" data-collapse=${i} transform="translate(${t} ${e})">
    <title>${l(n ? "Expand area" : "Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${n ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function Tp(i, t, e) {
  const n = t.box, { w: s, h: o } = n, a = t.symbol || l("Area"), r = (c) => {
    var u;
    const h = (c.dir === "in" ? t.inputs : t.outputs)[c.name], p = ((u = n.labels) == null ? void 0 : u[c.name]) ?? c.name, d = c.dir === "out";
    return B`
      <g class="port ${c.dir} ${h}" data-port=${c.name} data-dir=${c.dir}>
        <title>${p} (${h})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${Ln}></circle>
        <text x=${d ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${d ? "end" : "start"}>${p}</text>
      </g>`;
  };
  return B`
    <g class="block area ${e ? "selected" : ""}" data-id=${i.id} data-type=${vt} transform="translate(${i.x} ${i.y})">
      <title>${a} – ${l("collapsed area, double-click: edit")}</title>
      ${n.area ? B`<rect class="area-rest" width=${n.area.w} height=${n.area.h} rx="10"></rect>` : ""}
      ${e ? B`<rect class="halo" x="-4" y="-4" width=${s + 8} height=${o + 8} rx=${Lt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${s} height=${o} rx=${Lt}></rect>
      <rect class="body area-body" width=${s} height=${o} rx=${Lt}></rect>
      <path class="header" d=${nc(s)} fill=${t.color}></path>
      <text class="symbol" x=${s / 2 + 8} y="14.5">${a}</text>
      ${oc(i.id, 2, 2, !0)}
      ${n.ports.map(r)}
    </g>`;
}
function zp(i, t, e, n) {
  const { w: s, h: o } = Vt(t, i.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = 16, h = a ? s - c - 4 : 4, p = `M${h} ${r - 9} L${h + c} ${r} L${h} ${r + 9} Z`, d = a ? `M0 ${r} H${h}` : `M${h + c} ${r} H${s}`, u = `M${h} ${r - 11} V${r + 11}`, [y, m] = Object.entries(a ? t.inputs : t.outputs)[0], f = a ? 0 : s, v = String(i.params.name ?? "") || "?";
  return B`
    <g class="block ref ${e ? "selected" : ""}" data-id=${i.id} transform="translate(${i.x} ${i.y})">
      <title>${t.title} (${i.type}) – ${i.id}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e ? B`<rect class="halo" x="-4" y="2" width=${s + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${s} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${d} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${u} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${p} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${a ? 0 : s} y=${r - 12} style="text-anchor:${a ? "start" : "end"}">${v}</text>
      ${n ? B`<g class="ref-jump ${n.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : s} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${n.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${m}" data-port=${y} data-dir=${a ? "in" : "out"}>
        <title>${y} (${m})</title>
        <circle class="hit" cx=${f} cy=${r} r="8"></circle>
        <circle class="dot" cx=${f} cy=${r} r=${Ln}></circle>
      </g>
    </g>`;
}
function ar(i, t, e, n = /* @__PURE__ */ new Set(), s) {
  var w;
  if (i.type === Xe) return Pp(i, e);
  if (i.type === vt) return ic(i, e);
  if ((t == null ? void 0 : t.category) === "ref") return zp(i, t, e, s);
  if ((w = t == null ? void 0 : t.box) != null && w.collapsed) return Tp(i, t, e);
  const { w: o, h: a } = Vt(t, i.params), r = (t == null ? void 0 : t.color) ?? "#9e9e9e", c = Object.entries(te(t, i.params)), h = Object.entries((t == null ? void 0 : t.outputs) ?? {}), p = new Set(i.neg ?? []), d = Gl(i, t), u = Xl(t), y = d ? l(u ? "no action" : "no entity") : $l(i), m = l(u ? "No action set yet – double-click to set one" : "No entity chosen yet – double-click to pick one"), f = t ? `${t.title} (${i.type})
${t.desc}${d ? `
${m}` : ""}` : l("Unknown type {type}", { type: i.type }), v = (M) => Qt + M * Ut + Ut / 2, b = kl(i.comment), x = a + (y ? 26 : 13);
  return B`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${d ? "noentity" : ""}" data-id=${i.id} data-type=${i.type}
       transform="translate(${i.x} ${i.y})">
      <title>${f}</title>
      ${e ? B`<rect class="halo" x="-4" y="-4" width=${o + 8} height=${a + 8} rx=${Lt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${o} height=${a} rx=${Lt}></rect>
      <rect class="body" width=${o} height=${a} rx=${Lt}></rect>
      <path class="header" d=${nc(o)} fill=${r}></path>
      <text class="symbol" x=${o / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? i.type}</text>
      ${t && qe(i.type) ? Cp(i, t, n, qe(i.type)) : ""}
      ${t && !qe(i.type) ? (() => {
    const M = Mo(t);
    return Nl(i.type, M.x, M.y, r, M.scale, i.type === "INTERP" ? _p(i, t) : void 0);
  })() : ""}
      <text class="id" x="2" y="-5">${i.id}</text>
      ${t != null && t.variadic ? Ap(t.variadic, ai(t, i.params), a) : ""}
      ${y ? B`<text class="sub" x=${o / 2} y=${a + 13}>${y}</text>` : ""}
      ${b.length ? B`<text class="comment" x=${o / 2} y=${x}>${b.map(
    (M, $) => B`<tspan x=${o / 2} dy=${$ ? 12 : 0}>${M}</tspan>`
  )}</text>` : ""}
      ${To(i, t, n).map(
    (M) => B`<g class="const ${M.type} ${M.explicit ? "explicit" : ""}" data-const=${M.name}>
            <title>${l("Constant {name} = {value}", { name: Ht(t, M.name), value: M.full })}${M.explicit ? "" : ` (${l("default")})`}
${M.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${M.x} y=${M.y} width=${M.w} height=${M.h} rx="4"></rect>
            <text x=${M.x + M.w - 3} y=${M.y + 10.5} text-anchor="end">${M.text}</text>
          </g>`
  )}
      ${c.map(
    ([M, $], P) => {
      var N, S;
      return B`
          <g class="port in ${$} ${(N = t == null ? void 0 : t.stale) != null && N.includes(M) ? "stale" : ""}" data-port=${M} data-dir="in">
            <title>${(S = t == null ? void 0 : t.stale) != null && S.includes(M) ? `${M}: ${l("no longer in the block type – remove the wire")}` : `${Na(t, M, $)}${$ === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${v(P)} r="8"></circle>
            ${p.has(M) ? B`<circle class="neg" cx=${-Ln - 1} cy=${v(P)} r=${Ln + 0.5}></circle>` : B`<circle class="dot" cx="0" cy=${v(P)} r=${Ln}></circle>`}
            <text x="8" y=${v(P) + 3.5}>${Ht(t, M)}</text>
          </g>`;
    }
  )}
      ${h.map(
    ([M, $], P) => {
      var N, S;
      return B`
          <g class="port out ${$} ${(N = t == null ? void 0 : t.stale) != null && N.includes(M) ? "stale" : ""}" data-port=${M} data-dir="out">
            <title>${(S = t == null ? void 0 : t.stale) != null && S.includes(M) ? `${M}: ${l("no longer in the block type – remove the wire")}` : Na(t, M, $)}</title>
            <circle class="hit" cx=${o} cy=${v(P)} r="8"></circle>
            <circle class="dot" cx=${o} cy=${v(P)} r=${Ln}></circle>
            <text x=${o - 8} y=${v(P) + 3.5} text-anchor="end">${Ht(t, M)}</text>
          </g>`;
    }
  )}
    </g>`;
}
const Np = 8;
function ac(i, t, e) {
  var n;
  return (n = Object.entries(te(i, t)).find(([, s]) => Po(e, s))) == null ? void 0 : n[0];
}
function Bp(i, t, e) {
  const n = e.trim().toLowerCase(), s = (o) => !n || o.type.toLowerCase().startsWith(n) || o.symbol.toLowerCase() === n ? 0 : o.title.toLowerCase().startsWith(n) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(n) ? 2 : 3;
  return i.filter((o) => o.type !== Xe && o.type !== vt && ac(o, o.params, t) !== void 0).map((o, a) => ({ e: o, r: s(o), i: a })).filter((o) => o.r < 3).sort((o, a) => o.r - a.r || o.i - a.i).slice(0, Np).map((o) => o.e);
}
function Rp(i, t, e, n, s, o) {
  const a = Ct({ ...i, x: 0, y: 0 }, t).find((p) => p.dir === "in" && p.name === e), r = Math.ceil((n.x + 3 * _) / _) * _;
  let c = n.y - a.y;
  const h = (p) => !o.some((d) => r < d.x + d.w + rt && d.x < r + s.w + rt && p < d.y + d.h + 2 * rt && d.y < p + s.h + 2 * rt);
  for (let p = 0; p < 50 && !h(c); p++) c += _;
  return { x: r, y: c };
}
const Dp = 250, Lp = 30;
class Ip {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (a) => t.deltaMode === 1 ? a * Lp : t.deltaMode === 2 ? a * 400 : a, n = e(t.deltaX), s = e(t.deltaY), o = t.timeStamp - this.last > Dp;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: s } : t.shiftKey ? { kind: "pan", dx: -(n || s), dy: 0 } : (o && (this.mouse = jp(t)), this.mouse ? { kind: "zoom", dy: s } : { kind: "pan", dx: -n, dy: -s });
  }
}
function jp(i) {
  if (i.deltaMode !== 0) return !0;
  if (i.deltaX !== 0) return !1;
  const t = i.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(i.deltaY) && Math.abs(i.deltaY) >= 50;
}
function Hp(i) {
  const t = i.cpu_pct;
  return `${t >= 1 ? t.toFixed(1) : t >= 0.01 ? t.toFixed(3) : t > 0 ? "<0.01" : "0"} % CPU`;
}
function Up(i) {
  return [
    "Rechenzeit dieses Plans (letzte Minute, Anteil eines CPU-Kerns)",
    `${i.runs_per_min} Auswertungen/min, ${i.ms_per_min} ms/min`,
    `Ø ${i.avg_ms} ms, max ${i.max_ms} ms je Auswertung`
  ].join(`
`);
}
const Vn = (i, t) => `${i}.${t}`;
function Ys(i) {
  const t = Math.max(0, Math.ceil(i));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), n = Math.floor(t % 3600 / 60), s = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(n).padStart(2, "0")}:${s}` : `${n}:${s}`;
}
class wi {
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
    return this.values.get(Vn(t, e));
  }
  forced(t, e) {
    return this.forces.has(Vn(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(Vn(t, e)) && !this.forced(t, e);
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
function mn(i, t) {
  if (i == null) return "?";
  if (typeof i == "boolean") return i ? "1" : "0";
  if (typeof i == "number") {
    if (!Number.isFinite(i) || t === "INT" || Number.isInteger(i)) return String(i);
    const e = Math.abs(i), n = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(i.toFixed(n)));
  }
  return rc(typeof i == "string" ? `"${i}"` : JSON.stringify(i), Wp);
}
const Wp = 24;
function rc(i, t) {
  return i.length > t ? `${i.slice(0, t - 1)}…` : i;
}
function Us(i) {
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
function Fp(i, t) {
  const e = typeof i == "boolean" ? Number(i) : typeof i == "number" ? i : Number(i);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function Vp(i, t, e = []) {
  const n = `${t}/`, s = new wi(), o = (r, c) => {
    for (const [h, p] of r) h.startsWith(n) && c.set(h.slice(n.length), p);
  };
  o(i.values, s.values), o(i.blocks, s.blocks), o(i.forces, s.forces), o(i.hands, s.hands), o(i.timers, s.timers), o(i.errors, s.errors);
  const a = ["error", "invalid", "ok"];
  for (const r of e) {
    for (const p of r.outputs)
      for (const d of [s.values, s.forces, s.hands]) {
        const u = d.get(Vn(`${r.id}/${p}`, "OUT"));
        u !== void 0 && !d.has(Vn(r.id, p)) && d.set(Vn(r.id, p), u);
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
const Kp = {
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
function ot(i, t = 18) {
  return B`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${Kp[i] ?? ""}></path></svg>`;
}
const lr = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], lc = [5, 20, 60, 180], qp = 20;
function Gp(i) {
  const t = Number(i);
  return lc.includes(t) ? t : qp;
}
function Xp(i, t) {
  let e = 0, n = i.length - 1, s = -1;
  for (; e <= n; ) {
    const o = e + n >> 1;
    i[o][0] <= t ? (s = o, e = o + 1) : n = o - 1;
  }
  return s;
}
function Jp(i, t) {
  if (!i) return;
  const e = Xp(i, t);
  return e < 0 ? void 0 : i[e][1];
}
function cr(i, t) {
  const e = new wi();
  for (const [n, s] of Object.entries(i.series)) {
    const o = Jp(s, t);
    o !== void 0 && e.values.set(n, o);
  }
  for (const [n, s] of Object.entries(i.status)) e.blocks.set(n, s);
  return e.status = i.error && i.error_t !== null && t >= i.error_t ? "error" : "running", e.error = e.status === "error" ? i.error : null, e.version = Math.round(t), e;
}
function cc(i) {
  return !!(i != null && i.length) && i.every(([, t]) => t === null || typeof t == "number" || typeof t == "boolean");
}
function Zp(i) {
  return !!(i != null && i.some(([, t]) => typeof t == "boolean")) && i.every(([, t]) => t === null || typeof t == "boolean");
}
const Lo = /^(IN_|REF_IN|FORECAST|NET_(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$)/, Yp = /^(OUT_|NET_(?!(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$))/, Qp = 6;
function tu(i, t) {
  const e = [];
  for (const n of i.blocks)
    if (Lo.test(n.type))
      for (const s of Object.keys(t.series)) s.startsWith(`${n.id}.`) && e.push(s);
  for (const n of i.blocks) Yp.test(n.type) && e.push(`${n.id}.IN`);
  return e.filter((n) => cc(t.series[n])).slice(0, Qp);
}
function eu(i, t, e, n) {
  if (n === "in") {
    const s = i.wires.find((o) => o.to[0] === t && o.to[1] === e);
    if (s) return `${s.from[0]}.${s.from[1]}`;
  }
  return `${t}.${e}`;
}
function nu(i, t) {
  return i.includes(t) ? i.filter((e) => e !== t) : [...i, t];
}
function su(i, t) {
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
  return { x: n, ys: s, bool: t.map((o) => Zp(i.series[o])) };
}
function iu(i, t, e) {
  const n = (a) => new Date(a * 1e3), s = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return t > 2 * 86400 ? i.map((a) => o.format(n(a))) : i.map((a, r) => {
    const c = n(a), h = c.getHours() === 0 && c.getMinutes() === 0;
    return r === 0 || h ? `${s.format(c)}
${o.format(c)}` : s.format(c);
  });
}
function ou(i, t) {
  var e, n;
  return ((e = i.write_counts) == null ? void 0 : e[t]) ?? ((n = i.writes[t]) == null ? void 0 : n.length) ?? 0;
}
const au = ["constant", "step", "ramp", "sine", "pulse"], ru = ["constant", "step", "pulse"], hc = 86400, Kn = 31 * hc, ji = 1e-6, kn = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: hc, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, Io = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function lu(i) {
  return Io.has(i) ? "" : i === "phase" ? "°" : "s";
}
function dc(i) {
  return {
    constant: l("Constant"),
    step: l("Step"),
    ramp: l("Ramp"),
    sine: l("Sine"),
    pulse: l("Pulse")
  }[i] ?? i;
}
function cu(i) {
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
function $i(i) {
  return i === "BOOL" ? ru : i === "REAL" || i === "INT" ? au : [];
}
function hu(i, t, e) {
  const n = { kind: i };
  for (const [s, o] of Object.entries(kn[i])) {
    const a = e == null ? void 0 : e[s];
    a !== void 0 && typeof a != "string" ? n[s] = a : n[s] = t === "BOOL" && Io.has(s) ? o !== 0 : o;
  }
  return n;
}
function du(i, t) {
  var n;
  const e = [];
  for (const s of i.blocks) {
    if (!Lo.test(s.type)) continue;
    const o = (n = t.get(s.type)) == null ? void 0 : n.outputs.OUT;
    if (!o || !$i(o).length) continue;
    const a = s.params.entity_id ?? s.params.name ?? "";
    e.push({ id: s.id, type: o, source: typeof a == "string" ? a : "" });
  }
  return e;
}
function co(i) {
  var t;
  return ((t = i.sim) == null ? void 0 : t.signals) ?? {};
}
const jo = (i, t) => {
  var n;
  const e = i[t] ?? ((n = kn[i.kind]) == null ? void 0 : n[t]) ?? 0;
  return typeof e == "boolean" ? e ? 1 : 0 : Number(e);
};
function pu(i, t, e = "REAL") {
  const n = (o) => jo(i, o);
  let s;
  switch (i.kind) {
    case "step":
      s = t >= n("at") - ji ? n("to") : n("from");
      break;
    case "ramp": {
      const o = n("start"), a = n("duration");
      a <= 0 ? s = t >= o - ji ? n("to") : n("from") : t <= o ? s = n("from") : t >= o + a ? s = n("to") : s = n("from") + (n("to") - n("from")) * (t - o) / a;
      break;
    }
    case "sine":
      s = n("offset") + n("amplitude") * Math.sin(2 * Math.PI * t / n("period") + n("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = n("period");
      s = ((t + ji) % o + o) % o < n("width") ? n("high") : n("low");
      break;
    }
    default:
      s = n("value");
  }
  return e === "BOOL" ? s >= 0.5 : e === "INT" ? Math.round(s) : Math.round(s * 1e6) / 1e6;
}
function uu(i, t, e, n = 120) {
  const s = [];
  for (let o = 0; o <= n; o++) {
    const a = e * o / n, r = pu(i, a, t);
    s.push([a, typeof r == "boolean" ? Number(r) : r]);
  }
  return s;
}
function Hi(i) {
  const t = (n) => jo(i, n);
  let e = 3600;
  return i.kind === "sine" || i.kind === "pulse" ? e = 2 * t("period") : i.kind === "step" ? e = 2 * Math.max(t("at"), 1) : i.kind === "ramp" && (e = t("start") + t("duration") * 1.5 + 1), Math.min(Kn, Math.max(60, e || 3600));
}
function fu(i, t, e) {
  if (!i.length) return "";
  const n = i.map((d) => d[0]), s = i.map((d) => d[1]), o = Math.min(...n), a = Math.max(...n) - o || 1, r = Math.min(...s), c = Math.max(...s), h = 2, p = (d) => c === r ? e / 2 : h + (c - d) / (c - r) * (e - 2 * h);
  return i.map((d, u) => `${u ? "L" : "M"}${((d[0] - o) / a * t).toFixed(1)},${p(d[1]).toFixed(1)}`).join("");
}
function pc(i, t, e) {
  const n = { kind: i }, s = {};
  for (const o of Object.keys(kn[i])) {
    const a = e[o];
    if (typeof a == "boolean") {
      n[o] = t === "BOOL" ? a : Number(a);
      continue;
    }
    const r = Wt(a ?? "");
    r === null ? s[o] = l("A number is needed") : n[o] = r;
  }
  return { spec: n, errors: { ...mu(n, t), ...s } };
}
function mu(i, t) {
  const e = {};
  $i(t).includes(i.kind) || (e.kind = l("Not available for this input"));
  const n = (s) => jo(i, s);
  (i.kind === "sine" || i.kind === "pulse") && (n("period") >= 2 && n("period") <= Kn || (e.period = l("Between 2 s and 31 days"))), i.kind === "pulse" && !(n("width") >= 0 && n("width") <= n("period")) && (e.width = l("Between 0 and the period")), i.kind === "ramp" && !(n("duration") >= 0 && n("duration") <= Kn) && (e.duration = l("Between 0 and 31 days"));
  for (const s of ["at", "start"])
    s in kn[i.kind] && !(Math.abs(n(s)) <= Kn) && (e[s] = l("At most 31 days"));
  return e;
}
function uc(i) {
  const t = {};
  for (const e of Object.keys(kn[i.kind])) {
    const n = i[e] ?? kn[i.kind][e];
    t[e] = typeof n == "boolean" ? n : String(n);
  }
  return t;
}
function yu(i) {
  const t = (e) => {
    var n;
    return String(i[e] ?? ((n = kn[i.kind]) == null ? void 0 : n[e]) ?? "");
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
function gu(i, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(i), ...Object.keys(t)]))
    JSON.stringify(i[n] ?? null) !== JSON.stringify(t[n] ?? null) && (e[n] = t[n] ?? null);
  return e;
}
class vu {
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
function hr(i) {
  return i.startsWith("signal:") ? l("test signal ({kind})", { kind: dc(i.slice(7)) }) : i.startsWith("ref:") ? l("replayed from plan {id}", { id: i.slice(4) }) : i === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : i === "forecast_frozen" ? l("forecast fetched at the start, not refreshed during the simulation") : i;
}
function Ui(i) {
  const t = new Date(i * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())}T${e(t.getHours())}:${e(t.getMinutes())}`;
}
function bu(i) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(i)) return null;
  const t = new Date(i).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1e3) : null;
}
function xu(i, t) {
  return i === null ? l("Choose a date and time") : i >= t ? l("The start must be in the past") : i < t - Kn ? l("The start can be at most 31 days back") : "";
}
function wu(i, t) {
  const e = {};
  for (const n of i) {
    const s = t[n.id];
    e[n.id] = s && $i(n.type).includes(s.kind) ? { kind: s.kind, raw: uc(s) } : { kind: "", raw: {} };
  }
  return e;
}
function $u(i, t, e) {
  if (!t) return { kind: "", raw: {} };
  const n = { kind: t };
  for (const [s, o] of Object.entries(i.raw)) {
    if (!Io.has(s)) continue;
    const a = typeof o == "boolean" ? o : Wt(o);
    a !== null && (n[s] = a);
  }
  return { kind: t, raw: uc(hu(t, e, n)) };
}
function dr(i, t) {
  const e = {}, n = {};
  for (const s of i) {
    const o = t[s.id];
    if (!(o != null && o.kind)) continue;
    const a = pc(o.kind, s.type, o.raw);
    e[s.id] = a.spec, Object.keys(a.errors).length && (n[s.id] = a.errors);
  }
  return { signals: e, errors: n };
}
const ku = [1, 10, 60, 600], Su = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function Mu(i) {
  return i.target === null || i.target <= i.now ? "" : `+${bn(i.target - i.now)}`;
}
function Eu(i) {
  return !i.done && (i.target ?? i.now) < i.t1;
}
function Ho(i) {
  return l("Block {block} failed at {time}: {text}", { block: i.block, time: po(i.t), text: i.text });
}
function _u(i) {
  var n;
  const t = (n = i.block_errors) == null ? void 0 : n[0];
  if (!t) return null;
  const e = i.block_error_count ?? i.block_errors.length;
  return `${l("Block errors in the backtest: {n}", { n: e })}. ${Ho(t)}`;
}
function Au(i) {
  const t = i.block_errors ?? 0;
  return !t || !i.last_block_error ? null : { label: l("Block errors: {n}", { n: t }), title: Ho(i.last_block_error) };
}
const Ou = 6e4;
function Cu(i, t) {
  return !!i && i.session !== "" && i.ended === null && t;
}
function Pu(i) {
  const t = Object.entries(i.writes).map(([e, n]) => `${e}: ${n}`);
  return t.length || t.push(l("Values the outputs would have written (nothing is written)")), i.write_back && t.push(l("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: i.fed_back ?? 0 })), i.write_back && i.write_back_from != null && i.now < i.write_back_from && t.push(l("Until the end of the recorded history the inputs play the history")), t.join(`
`);
}
function ho(i) {
  return !!i && Lo.test(i);
}
function Tu(i, t, e, n) {
  return ho(i) && e === "OUT" && n !== null ? { action: "set_input", block_id: t, value: n } : n === null ? { action: "release", block_id: t, port: e } : { action: "force", block_id: t, port: e, value: n };
}
class zu {
  constructor() {
    this.live = new wi(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null, this.historyEnd = null;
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
    return this.info ? `+${bn(this.info.now - this.info.t0)}` : "";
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
function bn(i) {
  const t = Math.max(0, Math.floor(i)), e = Math.floor(t / 86400), n = t % 86400;
  if (!e) return Ys(n);
  const s = Math.floor(n / 3600), o = String(Math.floor(n % 3600 / 60)).padStart(2, "0"), a = String(n % 60).padStart(2, "0");
  return `${e} d ${s}:${o}:${a}`;
}
function po(i) {
  const t = new Date(i * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())} ${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}`;
}
function Nu(i) {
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
function Bu(i, t) {
  return i.from === "now" && i.states === "live" && t ? "live" : "fresh";
}
function Ru(i, t) {
  if (i.from === "now") return { start: "now" };
  const e = bu(i.at), n = xu(e, t);
  return n ? { error: n } : { start: { at: e } };
}
const Du = 1180, Lu = 900, Iu = 600, ju = 500;
function pr(i, t) {
  return { size: i <= Iu ? "phone" : i <= Du ? "compact" : "full", short: t > 0 && t <= ju, drawers: i <= Lu };
}
function Hu(i) {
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
const Uu = 0.55;
function Wu(i, t) {
  return Math.min(i, t) < 600 ? Uu : 0;
}
function Fu(i, t) {
  if (!t) return 0;
  const e = Math.round(i - t.height - t.offsetTop);
  return e >= 80 ? e : 0;
}
function Vu(i, t, e) {
  return i === "1" ? !0 : i === "0" ? !1 : t && !e;
}
function Ku(i) {
  return i.live && !i.drill && !i.backtest && !i.revision && !i.locked;
}
const qu = 10, fc = 500, Gu = 400, Xu = 30, Ju = 26, Zu = 14;
function ui(i, t, e = qu) {
  return Math.hypot(t.x - i.x, t.y - i.y) > e;
}
function Yu(i, t, e, n) {
  const s = { x: (i.x + t.x) / 2, y: (i.y + t.y) / 2 }, o = { x: (e.x + n.x) / 2, y: (e.y + n.y) / 2 }, a = Math.hypot(t.x - i.x, t.y - i.y), r = Math.hypot(n.x - e.x, n.y - e.y);
  return { center: o, factor: a > 1 && r > 1 ? r / a : 1, dx: o.x - s.x, dy: o.y - s.y };
}
class Qu {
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
    return this.pts.set(t, e), Yu(a, r, this.pts.get(s), this.pts.get(o));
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
class tf {
  constructor() {
    this.last = null;
  }
  hit(t, e, n) {
    const s = this.last;
    return s && s.key === t && n - s.t < Gu && !ui(s.p, e, Xu) ? (this.last = null, !0) : (this.last = { key: t, p: e, t: n }, !1);
  }
  reset() {
    this.last = null;
  }
}
function ef(i, t, e) {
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
var nf = Object.defineProperty, Rt = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && nf(t, e, s), s;
};
const sf = () => {
  var i;
  return !!((i = window.matchMedia) != null && i.call(window, "(pointer: coarse)").matches);
}, uo = "application/x-yaac-block", fo = "application/x-yaac-snippet", Xo = class Xo extends Ft {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.locked = !1, this.movable = !1, this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.pinchFrom = null, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.touch = new Qu(), this.press = null, this.dblTap = new tf(), this.fitCut = !1, this.fitWhole = !1, this.menu = null, this.tip = null, this.tipTimer = 0, this.marqueeNext = !1, this.constEdit = null, this.timerTick = 0, this.onPointerDown = (t) => {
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
      this.editor.tapWiring = e, this.editor.snapPx = e ? Ju : Zu;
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
            this.lastPortClick = null, this.pointerId = null, this.endPress(), this.live && Gt(((c = this.editor.model.block(n.id)) == null ? void 0 : c.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: n.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(n.id);
            return;
          }
          this.lastPortClick = { key: d, t: u };
          const y = t.shiftKey || t.ctrlKey || t.metaKey;
          if (this.sim && !this.readonly && ho((h = this.editor.model.block(n.id)) == null ? void 0 : h.type)) {
            this.editor.viewSelect(n.id, y), this.pointerId = null, this.endPress(), this.openForce(n.id, "OUT");
            return;
          }
          if (this.movable && !this.spaceDown) {
            this.editor.viewPress(n.id, this.local(t), y);
            return;
          }
          this.editor.viewSelect(n.id, y);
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
        if (n.touch && !ui(n.start, e)) return;
        n.moved = ui(n.start, e, 3), n.moved && clearTimeout(n.timer);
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
    }, this.wheelRouter = new Ip(), this.onDragOver = (t) => {
      var e, n;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(uo) || (n = t.dataTransfer) != null && n.types.includes(fo)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var s, o;
      const e = (s = t.dataTransfer) == null ? void 0 : s.getData(fo);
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
      const n = (o = t.dataTransfer) == null ? void 0 : o.getData(uo);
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
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * rt * (t.shiftKey ? 5 : 1));
        else if ((t.key === "ArrowUp" || t.key === "ArrowDown") && !n && !e.selection.size && e.laneHandle())
          e.shiftLane((t.key === "ArrowUp" ? -1 : 1) * rt * (t.shiftKey ? 5 : 1));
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
    s && !this.live && !this.locked && t.button === 0 && (o.timer = window.setTimeout(() => this.longPress(o), fc)), this.press = o;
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
    const s = n.kind === "block" ? { kind: "block", selected: e.selection.has(n.id) } : n.kind === "wire" ? { kind: "wire" } : n.kind === "port" ? { kind: "port", dir: n.dir, bool: n.dir === "out" || $e(e.model, ...this.real(n), "in") === "BOOL" } : n.kind === "canvas" ? { kind: "canvas" } : null;
    if (!s) return;
    (c = navigator.vibrate) == null || c.call(navigator, 15);
    const o = ef(s, e.selection.size, !!this.memo), a = Math.max(8, Math.min(t.start.x, this.clientWidth - 216)), r = Math.max(8, Math.min(t.start.y, this.clientHeight - o.length * 42 - 16));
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
        return B`<g class="bus-grip" data-sidegrip=${r.key} data-side=${r.side} transform="translate(${r.x} ${r.y})">
        <title>${l("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-c / 2 - 4} width="18" height=${c + 8}></rect>
        <rect class="pill" x="-4.5" y=${-c / 2} width="9" height=${c} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return B`${a}<g class="bus-grip lane" data-lanegrip=${e.key} transform="translate(${e.x} ${e.y})">
      <title>${l("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-o / 2 - 4} y="-9" width=${o + 8} height="18"></rect>
      <rect class="pill" x=${-o / 2} y="-4.5" width=${o} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const n = t.busHandle();
    if (!n) return "";
    const s = Math.max(14, Math.min(36, n.len - 8));
    return B`<g class="bus-grip" data-busgrip=${n.net} transform="translate(${n.x} ${n.y})">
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
    const n = this.editor, s = np(n.model, t, e);
    if (s) {
      if (s.type === "BOOL") {
        n.setConstant(t, e, !s.value) && this.requestTune(t);
        return;
      }
      if (s.type === "TEXT" || s.type === "DATA") return this.requestEdit(t);
      this.constEdit = { id: t, port: e, text: gt(s.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), n = Wt(e);
    return e && n === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? n : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var p;
    const t = this.constEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), s = n && Ct(n, Z(e.model.catalog, n)).find((d) => d.dir === "in" && d.name === t.port);
    if (!t || !s) return "";
    const o = e.viewport.scale, a = e.viewport.toScreen({ x: s.x + ((p = n.neg) != null && p.includes(t.port) ? -11 : -7), y: s.y }), r = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), h = `left:${a.x - c}px;top:${a.y - r / 2}px;width:${c}px;height:${r}px;font-size:${Math.max(sf() ? 16 : 11, 10 * o)}px`;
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
    const e = (n = this.editor) == null ? void 0 : n.fit(t.width, t.height, this.fitWhole ? 0 : Wu(t.width, t.height));
    this.fitCut = !!e || this.fitWhole;
  }
  openForce(t, e) {
    var r, c, h;
    const n = this.editor.model.block(t), s = n && ((r = Z(this.editor.model.catalog, n)) == null ? void 0 : r.outputs[e]);
    if (!s) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${t}.${e}`)) ?? ((h = this.live) == null ? void 0 : h.value(t, e)), a = s === "BOOL" || o === null || o === void 0 ? "" : s === "TEXT" ? String(o) : s === "DATA" ? JSON.stringify(o) : mn(o, s);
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
    return B`${t.shownBlocks.map((e) => {
      const n = Object.entries(e.hand ?? {}).filter(([, a]) => a.on).map(([a]) => a);
      if (!n.length) return "";
      const { w: s } = Vt(Z(t.model.catalog, e), e.params), o = l("MANUAL");
      return B`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + s - 46} ${e.y - 16})">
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
    const t = this.editor, e = t.quickAdd, n = e && t.model.block(e.id), s = n && Z(t.model.catalog, n), o = s && Ct(n, s).find((f) => f.dir === "out" && f.name === e.port), a = s == null ? void 0 : s.outputs[e.port];
    if (!e || !o || !a)
      return this.qaKey = "", "";
    const r = `${e.id}.${e.port}`;
    this.qaKey !== r && (this.qaKey = r, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var f;
      return (f = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : f.focus();
    }));
    const c = Bp([...t.model.catalog.values()], a, this.qaText), h = Math.min(this.qaIndex, c.length - 1), p = (f) => {
      var v;
      f && (t.addAfter(f.type), t.quickAdd ? (v = this.renderRoot.querySelector(".quick-add input")) == null || v.focus() : this.focus());
    }, d = () => {
      t.closeQuickAdd(), this.focus();
    }, u = t.viewport.toScreen(o), y = Math.max(4, Math.min(u.x + 12, this.clientWidth - 256)), m = Math.max(4, Math.min(u.y + 10, this.clientHeight - 270));
    return g`<div class="quick-add" style="left:${y}px;top:${m}px" @pointerdown=${(f) => f.stopPropagation()}>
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
      ${c.length ? c.map((f, v) => g`<div class="qa-item ${v === h ? "sel" : ""}" @pointerdown=${(b) => b.preventDefault()}
              @click=${() => p(f)} @pointerenter=${() => this.qaIndex = v}>
              <b style="background:${f.color}">${Hl(f)}</b><span>${f.title}</span><small>${f.type}</small></div>`) : g`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: a, text: this.qaText.trim() }) : l("No block takes {type}", { type: a })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var u, y, m;
    const t = this.forceEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), s = n && Ct(n, Z(e.model.catalog, n)).find((f) => f.dir === "out" && f.name === t.port);
    if (!t || !s) return "";
    const o = e.viewport.toScreen(s), a = (u = this.live) == null ? void 0 : u.forced(t.id, t.port), r = (y = n.hand) == null ? void 0 : y[t.port], c = this.sim && t.port === "OUT" && ho(n.type), h = l(c ? "Set" : "Force"), p = `${t.id}.${t.port} = ${mn((m = this.live) == null ? void 0 : m.value(t.id, t.port), t.type)}`, d = () => {
      const f = rr(t.text, t.type);
      f === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: f });
    };
    return g`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(f) => f.stopPropagation()}
      @keydown=${(f) => {
      f.stopPropagation(), f.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${p}</span>
      ${t.type === "BOOL" ? g`<button class="f" title=${l(c ? "Set the input to 1 (true)" : "Force to 1 (true)")} @click=${() => this.sendForce(!0)}>1</button>
            <button class="f" title=${l(c ? "Set the input to 0 (false)" : "Force to 0 (false)")} @click=${() => this.sendForce(!1)}>0</button>` : g`<input class=${t.error ? "error" : ""} .value=${t.text} autocomplete="off" data-1p-ignore data-lpignore="true"
              @input=${(f) => this.forceEdit = { ...t, text: f.target.value, error: !1 }}
              @keydown=${(f) => f.key === "Enter" && this.applyForceText()} />
            <button class="f" title=${l(c ? "Set the input to this value" : "Force this value")} @click=${() => this.applyForceText()}>${h}</button>`}
      ${a ? g`<button title=${l("Remove force")} @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : g`<span class="sep"></span>`}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : t.type === "BOOL" ? g`<button class="h" title=${l("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${l("Manual 1")}</button>
            <button class="h" title=${l("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${l("Manual 0")}</button>` : g`<button class="h" title=${l("Manual mode with the entered value (saved)")} @click=${d}>${l("Manual")}</button>`}
      ${r != null && r.on && !this.sim ? g`<button title=${l("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${l("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, n = new Map(e.blocks.map((o) => [o.id, o])), s = new Map(e.wires.map((o) => [`${o.to[0]}.${o.to[1]}`, o.from]));
    return B`${e.shownBlocks.map((o) => {
      const a = Z(e.model.catalog, o);
      if (!a) return "";
      const { w: r, h: c } = Vt(a, o.params), h = t.blockStatus(o.id), d = Object.keys(a.outputs).some((f) => t.forced(o.id, f)) ? "forced" : h === "invalid" || h === "error" ? h : "", u = t.errors.get(o.id), y = u ? rc(qt(u), 60) : "", m = d === "forced" ? l("Output forced") : d === "invalid" ? l("Invalid: input or output without a valid value") : d === "error" ? u ? qt(u) : l("Error in block") : "";
      return B`<g class="live">
        ${d ? B`<rect class="bstat ${d}" x=${o.x - 3} y=${o.y - 3} width=${r + 6} height=${c + 6} rx="10"><title>${m}</title></rect>` : ""}
        ${u ? B`<g class="block-err" transform="translate(${o.x} ${o.y - 34})"><title>${qt(u)}</title>
            <rect width=${y.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${y}</text></g>` : ""}
        ${Ct(o, a).filter((f) => f.dir === "out").map((f) => {
        const v = a.outputs[f.name], b = t.value(o.id, f.name), x = t.forced(o.id, f.name), w = t.hand(o.id, f.name), M = `${x ? "F " : w ? "H " : ""}${mn(b, v)}`, $ = M.length * 5.8 + 8, P = `${v} ${v === "BOOL" ? Us(b) : ""} ${b == null ? "invalid" : ""} ${x ? "forced" : w ? "hand" : ""}`;
        return B`<g class="live-val ${P}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${$} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${M}</text></g>`;
      })}
        ${o.type === "SEL" || o.type === "SEL_DATA" ? this.renderSelLive(o, a, t, s) : ""}
        ${qe(o.type) ? this.renderColorLive(o, a, t, qe(o.type)) : ""}
        ${Ct(o, a).filter((f) => f.dir === "in").map((f) => {
        var S;
        const v = s.get(`${o.id}.${f.name}`);
        if (!v) return "";
        const b = a.inputs[f.name] ?? "REAL";
        let x = t.value(v[0], v[1]);
        b === "BOOL" && ((S = o.neg) != null && S.includes(f.name)) && typeof x == "boolean" && (x = !x);
        const w = mn(x, b), M = w.length * 5.8 + 8, $ = n.get(v[0]), P = $ && Ct($, Z(e.model.catalog, $)).find((L) => L.dir === "out" && L.name === v[1]);
        if (P && Math.abs(P.y - f.y) < 1 && f.x - P.x < M + 70) return "";
        const N = `in ${b} ${b === "BOOL" ? Us(x) : ""} ${x == null ? "invalid" : ""}`;
        return B`<g class="live-val ${N}" pointer-events="none">
            <rect x=${f.x - 6 - M} y=${f.y - 17} width=${M} height="13" rx="4"></rect>
            <text x=${f.x - 2 - M} y=${f.y - 7.5}>${w}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, n = Date.now();
    return B`${e.shownBlocks.map((s) => {
      const o = t.timer(s.id, n), a = Z(e.model.catalog, s);
      if (!o || !a) return "";
      const { w: r, h: c } = Vt(a, s.params), h = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, p = Ys(o.left), d = p.length * 5.8 + 20;
      return B`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: Ys(o.left), pt: Ys(o.pt) })}</title>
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
    const o = kp((r) => n.value(t.id, r), s), a = xi(o, s);
    return B`<g class="color-live" pointer-events="none">
      ${sc(ec(e), a, "", !a, t.x, t.y, Ro(o, s))}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, n, s) {
    const o = Ct(t, e).filter((m) => m.dir === "in" && /^IN\d+$/.test(m.name));
    if (!o.length) return "";
    const a = s.get(`${t.id}.K`), r = a ? n.value(a[0], a[1]) : t.params.K ?? e.input_defaults.K ?? 0, c = Fp(r, o.length), h = o[c], p = Mo(e), d = t.x + p.x - Ve * p.scale / 2, u = t.y + p.y - Wn * p.scale / 2, y = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
    return B`<g class="sel-live" pointer-events="none">
      <text x=${h.x + 8} y=${h.y + 3.5}>${h.name}</text>
      <circle cx=${h.x} cy=${h.y} r="4"></circle>
      <g transform="translate(${d} ${u}) scale(${p.scale})">
        <path class="stub" d="M1 4H7" stroke-width=${1 / p.scale}></path>
        <path class="lever" style="d: path('M1 ${y}H7L16 8H23')" stroke-width=${1.8 / Math.sqrt(p.scale)}></path>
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
    const e = this.editor, n = this.live, s = Tl(t.lines), o = t.lines.map((h, p) => ({ l: h, d: rd(h.pts, s[p]), gap: ld(h.pts, s[p]) })).filter((h) => h.d), a = new Set(t.junctions.map((h) => `${h.x},${h.y}`)), r = (h) => e.selection.has(h.from[0]) || e.selection.has(h.to[0]), c = t.lines.map((h, p) => ({ l: h, i: p, flow: r(h.wire) }));
    return c.sort((h, p) => Number(h.flow) - Number(p.flow)), B`${Ni(
      c,
      ({ l: h }) => h.key,
      ({ l: h, i: p, flow: d }) => {
        const u = ja(h.pts, void 0, s[p], void 0, a), y = e.wireSelection.has(h.key), m = !!h.wire.delay, f = n && h.type === "BOOL" ? Us(n.value(h.wire.from[0], h.wire.from[1])) : "", v = this.staleWire(h.wire) ? "stale" : "";
        return B`<g class="wire-g ${h.type ?? ""} ${y ? "selected" : ""} ${d ? "flow" : ""} ${m ? "delay" : ""} ${f} ${v}" data-wire=${h.key}
          @mouseenter=${() => this.hoverBridge(h.key, !0)} @mouseleave=${() => this.hoverBridge(h.key, !1)}>
          <title>${h.key.replace(">", " → ")}${m ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${u}></path><path class="wire" d=${u}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${o.map((h) => h.gap).join("")}></path>${o.map(({ l: h, d: p }) => {
      const d = n && h.type === "BOOL" ? Us(n.value(h.wire.from[0], h.wire.from[1])) : "", u = e.wireSelection.has(h.key);
      return B`<g class="wire-g ${h.type ?? ""} ${u ? "selected" : ""} ${r(h.wire) ? "flow" : ""} ${h.wire.delay ? "delay" : ""} ${d}" data-bridge=${h.key}><path class="wire bridge" d=${p}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (h) => B`<g class="junction ${h.type ?? ""}" data-junction=${h.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: h.net })}</title>
        <circle class="hit" cx=${h.x} cy=${h.y} r="7"></circle><circle class="dot" cx=${h.x} cy=${h.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const n = t.b.x >= t.a.x ? Ml(t.a, t.b) : [t.a, t.b];
    return B`
      <g class="targets">
        ${t.targets.map(
      (s) => B`<circle class="target ${s.ok ? "ok" : "bad"}" cx=${s.x} cy=${s.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.ok ? "ok" : ""}" d=${ja(n)}></path>`;
  }
  render() {
    var m, f;
    const t = this.editor;
    if (!t) return g``;
    const e = this.pinchFrom ?? t.viewport, n = t.dragOffset, s = t.marquee, o = rt * 2 * e.scale, a = o * 5, r = t.selection.list().join(","), c = t.wireSelection.list().join(","), h = t.layout(), p = t.wirePreview, d = new Set(t.wires.map((v) => `${v.to[0]}.${v.to[1]}`)), u = pl(t.refs, t.model.plan), y = (v) => t.view.stand.has(v.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(te(Z(t.model.catalog, v), v.params)).filter((b) => !d.has(`${v.id}.${b}`) && !this.fed.has(`${v.id}.${b}`)));
    return g`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${(v) => v.preventDefault()}>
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
        ${a >= 40 ? B`<rect width="100%" height="100%" fill="url(#grid-major)"></rect>` : ""}
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="frames">
            ${Cn([t.model, t.model.version, r, t.sheet, (m = t.frameResize) == null ? void 0 : m.w, (f = t.frameResize) == null ? void 0 : f.h], () => {
      const v = t.frameResize;
      return Ni(
        t.shownBlocks.filter((b) => b.type === vt),
        (b) => b.id,
        (b) => ic(b, t.selection.has(b.id), v && v.id === b.id ? v : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${Cn([h, c, r, this.live, this.liveVersion], () => this.renderWires(h))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks">
            ${Cn(
      [t.model, t.model.version, r, t.sheet, t.serverRefs],
      () => Ni(
        t.shownBlocks.filter((v) => v.type !== vt),
        (v) => v.id,
        (v) => ar(v, t.entryOf(v), t.selection.has(v.id), y(v), u.get(v.id))
      )
    )}
          </g>
          ${Cn([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${Cn([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var v;
      return (v = this.live) != null && v.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${Cn([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${n ? B`<g class="drag" transform="translate(${n.dx} ${n.dy})" opacity="0.6">
                ${t.shownBlocks.filter((v) => n.ids.has(v.id)).map((v) => ar(v, t.entryOf(v), !0, y(v)))}
              </g>` : ""}
          ${p ? this.renderPreview(p, e.scale) : ""}
          ${t.armed ? B`<circle class="armed" cx=${t.armed.x} cy=${t.armed.y} r=${11 / Math.min(e.scale, 1.5)}></circle>` : ""}
          ${s ? B`<rect class="marquee" x=${s.x} y=${s.y} width=${s.w} height=${s.h}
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
        <button title=${l("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${ot("minus", 16)}</button>
        <span class="pct">${Math.round(t.viewport.scale * 100)} %</span>
        <button title=${l("Zoom in")} @click=${() => this.zoomStep(1.25)}>${ot("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${l("Fit (F) – again: whole plan or readable")} @click=${() => this.fit(!0)}>${ot("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var n;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (n = this.editor) == null || n.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
Xo.styles = It`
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
let At = Xo;
Rt([
  I({ attribute: !1 })
], At.prototype, "editor");
Rt([
  I({ attribute: !1 })
], At.prototype, "live");
Rt([
  I({ type: Number })
], At.prototype, "liveVersion");
Rt([
  I({ type: Boolean })
], At.prototype, "readonly");
Rt([
  I({ type: Boolean })
], At.prototype, "pick");
Rt([
  I({ type: Boolean })
], At.prototype, "sim");
Rt([
  I({ attribute: !1 })
], At.prototype, "fed");
Rt([
  I({ type: Boolean })
], At.prototype, "locked");
Rt([
  I({ type: Boolean })
], At.prototype, "movable");
Rt([
  z()
], At.prototype, "qaText");
Rt([
  z()
], At.prototype, "qaIndex");
Rt([
  z()
], At.prototype, "forceEdit");
Rt([
  z()
], At.prototype, "menu");
Rt([
  z()
], At.prototype, "tip");
Rt([
  z()
], At.prototype, "marqueeNext");
Rt([
  z()
], At.prototype, "constEdit");
Rt([
  z()
], At.prototype, "timerTick");
Bt("yaac-canvas", At);
var of = Object.defineProperty, ts = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && of(t, e, s), s;
};
const mo = {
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
function af(i, t = "") {
  const e = t.trim().toLowerCase(), n = /* @__PURE__ */ new Map();
  for (const s of Object.keys(mo)) n.set(s, []);
  for (const s of i) {
    const o = `${s.type} ${s.symbol} ${s.title} ${s.desc} ${l(mo[s.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (n.has(s.category) || n.set(s.category, []), n.get(s.category).push(s));
  }
  return [...n].filter(([, s]) => s.length);
}
const rf = ["math_adv", "templates"];
function lf(i, t) {
  const e = t.trim().toLowerCase(), n = i.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), s = (o, a) => o.name.localeCompare(a.name);
  return { templates: n.filter((o) => o.builtin).sort(s), own: n.filter((o) => !o.builtin) };
}
function Wi(i, t, e) {
  return !e.trim() && t.has(i);
}
const Jo = class Jo extends Ft {
  constructor() {
    super(...arguments), this.collapsed = new Set(rf), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0", this.drawer = !1;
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
      e.dataTransfer.setData(fo, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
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
    const t = af(this.catalog, this.filter), { templates: e, own: n } = lf(this.snippets, this.filter), s = Wi("templates", this.collapsed, this.filter);
    return g`
      <div class="top"><label class="search">
        ${ot("search", 16)}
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
      ([o, a]) => g`
            <h4 class="fold" @click=${() => this.toggle(o)}>
              <span class="caret ${Wi(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(mo[o] ?? o)}<span>${a.length}</span>
            </h4>
            ${(Wi(o, this.collapsed, this.filter) ? [] : a).map(
        (r) => g`
                <div class="item" draggable=${this.drawer ? "false" : "true"} title=${`${r.title} (${r.type})
${r.desc}${Gt(r.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @click=${() => this.drawer && this.emit("yaac-block-insert", { type: r.type })}
                     @dblclick=${() => Gt(r.type) && this.emit("yaac-type-open", { id: r.type.slice(tn.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(uo, r.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${vi(r.type) ? cd(r.type) : Hl(r)}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
Jo.styles = It`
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
let Ce = Jo;
ts([
  z()
], Ce.prototype, "collapsed");
ts([
  I({ attribute: !1 })
], Ce.prototype, "catalog");
ts([
  I({ attribute: !1 })
], Ce.prototype, "snippets");
ts([
  z()
], Ce.prototype, "filter");
ts([
  I({ type: Boolean, reflect: !0 })
], Ce.prototype, "closed");
ts([
  I({ type: Boolean, reflect: !0 })
], Ce.prototype, "drawer");
Bt("yaac-library", Ce);
const cf = ["number", "input_number"], hf = [...cf, "climate", "light", "cover"], df = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], pf = [...df, "cover"], uf = /* @__PURE__ */ new Set([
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
]), ff = [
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
], mf = ["sensor", "number", "input_number", "counter"], yf = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function gf(i) {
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
function mc(i, t, e = "") {
  if (i.startsWith("weather.")) return !0;
  const n = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : yf).some((s) => gf(n[s]));
}
function vf(i, t) {
  const e = String(t.entity_id ?? ""), n = i[e];
  if (!e) return null;
  if (n && !mc(e, n, String(t.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const s = t.hours_back, o = s === void 0 || s === "" ? 24 : Number(s), a = String(t.field || "temperature");
  return !e.startsWith("weather.") || !n || !(o > 0) || t.history_entity || a in (n.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: a });
}
function bf(i, t = "entity_id") {
  var o, a;
  if (!(t in i.params)) return null;
  if (((o = i.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (a = i.meta[t]) == null ? void 0 : a.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const n = Object.values(i.outputs), s = Object.values(i.inputs);
  return !s.length && n.length ? { dir: "in", type: n[0] } : s.length ? { dir: "out", type: s[0] } : null;
}
function xf(i, t, e) {
  const n = i.split(".")[0];
  if (e.forecast) return mc(i, t);
  if (e.domains) return e.domains.includes(n);
  if (e.dir === "out" && e.type === "DATA") return !0;
  if (e.dir === "out") return (e.type === "BOOL" ? pf : hf).includes(n);
  const s = t.state, o = s === "unavailable" || s === "unknown";
  return e.type === "BOOL" ? ff.includes(n) || uf.has(s) : n === "cover" ? "current_position" in (t.attributes ?? {}) || o : mf.includes(n) && o || s.trim() !== "" && Number.isFinite(Number(s));
}
function wf(i, t, e = "", n = !1, s = 100) {
  var r, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), a = [];
  for (const h of Object.keys(i).sort()) {
    const p = i[h];
    if (t && !n && !xf(h, p, t)) continue;
    const d = String(((r = p.attributes) == null ? void 0 : r.friendly_name) ?? ""), u = `${h} ${d}`.toLowerCase();
    if (o.every((y) => u.includes(y)) && (a.push({ id: h, name: d, state: p.state, unit: String(((c = p.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), a.length >= s))
      break;
  }
  return a;
}
function $f(i, t) {
  var e;
  return Object.keys(((e = i[t]) == null ? void 0 : e.attributes) ?? {}).filter((n) => n !== "friendly_name").sort();
}
const _n = It`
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
  .desc.clamp { display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; cursor: pointer; }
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
  /* balcony / facade (FACADE) */
  .fac-fields { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 6px 10px; margin-top: 8px; }
  .fac-az { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .fac-az label { font-size: 12px; font-weight: 550; }
  .fac-az input { width: 6em; flex: 0 0 auto; }
  .fac-az .help { margin: 0; flex: 1 1 12em; }
  .fac-win-bar { display: flex; align-items: center; gap: 8px; margin-top: 4px; }
  .fac-win-bar .help { margin: 0; flex: 1; }
  /* collapsible groups (FACADE balcony, BLIND_CFG settings) */
  details.grp { border: 1px solid var(--yaac-border); border-radius: 10px; padding: 0 10px; }
  details.grp + details.grp { margin-top: 6px; }
  details.grp > summary { cursor: pointer; padding: 7px 0; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px; list-style: none; }
  details.grp > summary::-webkit-details-marker { display: none; }
  details.grp > summary::before { content: "▸"; color: var(--yaac-muted); font-size: 11px; transition: transform 0.15s; }
  details.grp[open] > summary::before { transform: rotate(90deg); }
  details.grp > summary .sum { font-weight: 400; font-size: 12px; color: var(--yaac-muted); margin-left: auto; text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
  details.grp[open] { padding-bottom: 10px; }
  .dev-badge { font-size: 11px; font-weight: 600; padding: 1px 7px; border-radius: 999px; background: color-mix(in srgb, var(--yaac-accent) 22%, transparent); color: var(--yaac-text); white-space: nowrap; }
  .cfg-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 6px 12px; }
  .cfg-field { display: grid; grid-template-columns: minmax(0, 1fr) 6.5em; gap: 2px 8px; align-items: center; min-width: 0; padding: 2px 0 2px 8px; border-left: 3px solid transparent; }
  .cfg-field.set { border-left-color: var(--yaac-accent); }
  .cfg-field.preset { border-left-color: color-mix(in srgb, var(--yaac-accent) 40%, transparent); }
  .cfg-field > label { font-size: 12px; font-family: var(--yaac-mono, ui-monospace, monospace); overflow-wrap: anywhere; }
  .cfg-field > label .unit { color: var(--yaac-muted); font-family: var(--yaac-font, system-ui, sans-serif); }
  .cfg-field input[type="text"] { width: 100%; min-width: 0; box-sizing: border-box; text-align: right; font-variant-numeric: tabular-nums; }
  .cfg-field .help, .cfg-field .err { grid-column: 1 / -1; margin: 0; font-size: 11px; }
  .cfg-preset { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .cfg-preset select { width: auto; flex: 1 1 14em; }
  .fac-field { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .fac-field > label { font-size: 12px; font-weight: 550; }
  .fac-field .unit { color: var(--yaac-muted); font-weight: 400; }
  .fac-win { display: grid; grid-template-columns: auto minmax(5em, 1.4fr) repeat(4, minmax(3.6em, 1fr)) auto; gap: 4px 6px; align-items: center; }
  .fac-win .hd { font-size: 11px; font-weight: 600; color: var(--yaac-muted); }
  .fac-win .wnum { font-weight: 600; font-variant-numeric: tabular-nums; text-align: right; min-width: 1.4em; }
  .fac-win input { min-width: 0; width: 100%; box-sizing: border-box; }
  .fac-win .err { grid-column: 1 / -1; margin-top: 0; }
  @media (max-width: 600px) {
    .fac-win { grid-template-columns: repeat(4, minmax(0, 1fr)) auto; }
    .fac-win .wname { grid-column: 2 / -1; }
    .fac-win .hd.wname, .fac-win .hd.wnum { display: none; }
  }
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
`, ur = "yaac-dialog-ghost";
var kf = Object.defineProperty, Uo = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && kf(t, e, s), s;
};
class Me extends Ft {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(ur) === "1", this.drag = null, this.onHostDown = (t) => {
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
    return g`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${l("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(ur, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
Uo([
  z()
], Me.prototype, "dx");
Uo([
  z()
], Me.prototype, "dy");
Uo([
  z()
], Me.prototype, "ghost");
var Sf = Object.defineProperty, es = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Sf(t, e, s), s;
};
const Zo = class Zo extends Ft {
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
    return wf(this.states, this.entityRole, t, this.all, 100);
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
Zo.styles = It`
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
let Pe = Zo;
es([
  I()
], Pe.prototype, "value");
es([
  I({ attribute: !1 })
], Pe.prototype, "states");
es([
  I({ attribute: !1 })
], Pe.prototype, "entityRole");
es([
  z()
], Pe.prototype, "open");
es([
  z()
], Pe.prototype, "all");
es([
  z()
], Pe.prototype, "active");
Bt("yaac-entity-picker", Pe);
function Mf(i, t, e) {
  const n = [...new Set(i.map((r) => r.trim()).filter(Boolean))], s = t.trim().toLocaleLowerCase();
  if (!e || !s) return n;
  const o = [], a = [];
  for (const r of n) {
    const c = r.toLocaleLowerCase();
    c.startsWith(s) ? o.push(r) : c.includes(s) && a.push(r);
  }
  return [...o, ...a];
}
var Ef = Object.defineProperty, ns = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Ef(t, e, s), s;
};
const Yo = class Yo extends Ft {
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
    return Mf(this.options, this.value, this.typed);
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
Yo.styles = It`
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
let Te = Yo;
ns([
  I()
], Te.prototype, "value");
ns([
  I({ attribute: !1 })
], Te.prototype, "options");
ns([
  I()
], Te.prototype, "placeholder");
ns([
  I()
], Te.prototype, "inputClass");
ns([
  z()
], Te.prototype, "open");
ns([
  z()
], Te.prototype, "active");
Bt("yaac-combo", Te);
var _f = Object.defineProperty, Wo = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && _f(t, e, s), s;
};
const ve = 460, Ee = 230, ne = 44, Le = 12, cn = 10, hn = 26, Qo = class Qo extends Ft {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return g`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = lp(t, this.live), n = (u) => ne + (u - e.xmin) / (e.xmax - e.xmin) * (ve - ne - Le), s = (u) => cn + (1 - (u - e.ymin) / (e.ymax - e.ymin)) * (Ee - cn - hn), a = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((u) => `${n(u)},${s(Zs(t, u))}`).join(" "), r = (u) => mn(u, "REAL"), c = (u, y, m) => {
      const f = m.length * 6.2 + 10, v = Math.min(Math.max(u + 8, ne), ve - Le - f), b = Math.max(y - 22, cn);
      return B`<g class="lbl"><rect x=${v} y=${b} width=${f} height="17" rx="5"></rect><text x=${v + 5} y=${b + 12.5}>${m}</text></g>`;
    }, h = this.hoverX, p = h === null ? null : Zs(t, h), d = this.live === void 0 ? null : Zs(t, this.live);
    return g`<svg viewBox="0 0 ${ve} ${Ee}"
      @pointermove=${(u) => {
      const y = u.currentTarget.getBoundingClientRect(), m = (u.clientX - y.left) / y.width * ve;
      this.hoverX = m < ne || m > ve - Le ? null : e.xmin + (m - ne) / (ve - ne - Le) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${Cs(e.xmin, e.xmax, 6).map((u) => B`<line class="grid" x1=${n(u)} x2=${n(u)} y1=${cn} y2=${Ee - hn}></line>
        <text class="tick" x=${n(u)} y=${Ee - hn + 14} text-anchor="middle">${r(u)}</text>`)}
      ${Cs(e.ymin, e.ymax, 5).map((u) => B`<line class="grid" x1=${ne} x2=${ve - Le} y1=${s(u)} y2=${s(u)}></line>
        <text class="tick" x=${ne - 5} y=${s(u) + 3.5} text-anchor="end">${r(u)}</text>`)}
      <line class="axis" x1=${ne} x2=${ve - Le} y1=${Ee - hn} y2=${Ee - hn}></line>
      <line class="axis" x1=${ne} x2=${ne} y1=${cn} y2=${Ee - hn}></line>
      <text class="tick" x=${ve - Le} y=${Ee - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${cn + 8}>OUT</text>
      <polyline class="curve" points=${a}></polyline>
      <circle class="pt" cx=${n(t.x0)} cy=${s(t.y0)} r="4"></circle>
      <circle class="pt" cx=${n(t.x1)} cy=${s(t.y1)} r="4"></circle>
      ${d !== null && this.live !== void 0 ? B`<circle class="live" cx=${n(this.live)} cy=${s(d)} r="5.5"><title>${l("current")}</title></circle>
            ${h === null ? c(n(this.live), s(d), `IN ${r(this.live)} → ${r(d)}`) : ""}` : ""}
      ${h !== null && p !== null ? B`<line class="cross" x1=${n(h)} x2=${n(h)} y1=${cn} y2=${Ee - hn}></line>
            <line class="cross" x1=${ne} x2=${ve - Le} y1=${s(p)} y2=${s(p)}></line>
            <circle class="hit" cx=${n(h)} cy=${s(p)} r="3.5"></circle>
            ${c(n(h), s(p), `${r(h)} → ${r(p)}`)}` : ""}
    </svg>`;
  }
};
Qo.styles = It`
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
let Xn = Qo;
Wo([
  I({ attribute: !1 })
], Xn.prototype, "cfg");
Wo([
  I({ attribute: !1 })
], Xn.prototype, "live");
Wo([
  z()
], Xn.prototype, "hoverX");
Bt("yaac-scale-chart", Xn);
var Af = Object.defineProperty, Rs = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Af(t, e, s), s;
};
const et = { w: 360, h: 230, left: 40, right: 10, top: 10, bottom: 24 }, ta = class ta extends Ft {
  constructor() {
    super(...arguments), this.value = "", this.outside = "hold", this.snap = !0, this.drag = null;
  }
  emit(t) {
    const e = Jl(t);
    e !== this.value && (this.value = e, this.dispatchEvent(new CustomEvent("change", { detail: { value: e } })));
  }
  rows() {
    return zo(this.value);
  }
  /** viewBox coordinates of a pointer event. */
  local(t) {
    const n = this.renderRoot.querySelector("svg").getBoundingClientRect();
    return { sx: (t.clientX - n.left) / n.width * et.w, sy: (t.clientY - n.top) / n.height * et.h };
  }
  view(t) {
    var e;
    return ((e = this.drag) == null ? void 0 : e.view) ?? Qa(t, this.outside === "extrapolate", this.live);
  }
  onDown(t, e, n) {
    var o;
    if (t.button !== 0) return;
    t.preventDefault(), t.stopPropagation();
    const s = this.rows();
    un(s).unsorted && this.emit(fn(s)), (o = t.currentTarget.closest("svg")) == null || o.setPointerCapture(t.pointerId), this.drag = { i: e, view: n };
  }
  onMove(t) {
    if (!this.drag) return;
    const e = this.rows(), n = un(e).points;
    if (!n) return;
    const { sx: s, sy: o } = this.local(t), a = this.drag.view, r = nr(n, this.drag.i, er(a, et, s, o), Hs(a), this.snap);
    this.emit(sr(e, this.drag.i, r));
  }
  onUp() {
    this.drag = null;
  }
  /** Double click on the plot: new point there (on the snap raster). */
  onDbl(t, e) {
    if (t.target.closest(".pt")) return;
    const { sx: n, sy: s } = this.local(t);
    if (n < et.left || n > et.w - et.right || s < et.top || s > et.h - et.bottom) return;
    const o = er(e, et, n, s), a = Hs(e), r = this.snap ? 1 : 0.01, c = pp(this.rows(), { x: We(o.x, a.x * r), y: We(o.y, a.y * r) });
    c && this.emit(c);
  }
  /** Arrow keys move the focused point by one snap step (Shift: five). */
  onKey(t, e, n, s) {
    const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[t.key];
    if (t.key === "Delete" || t.key === "Backspace") {
      t.preventDefault(), this.emit(ir(fn(this.rows()), e));
      return;
    }
    if (!a) return;
    t.preventDefault();
    const r = Hs(s), c = t.shiftKey ? 5 : 1, h = { x: n[e].x + a[0] * r.x * c, y: n[e].y + a[1] * r.y * c };
    this.emit(sr(fn(this.rows()), e, nr(n, e, h, r, !0)));
  }
  renderPlot(t) {
    const e = this.view(t), n = this.outside === "extrapolate", s = (m) => hp(e, et, m), o = (m) => mn(m, "REAL"), a = (m) => s({ x: m, y: Ts(t, m, n) }), r = (m) => m.map((f) => `${f.x},${f.y}`).join(" "), c = t[0], h = t[t.length - 1], p = (m, f, v) => {
      const b = v.length * 6.2 + 10, x = Math.min(Math.max(m + 8, et.left), et.w - et.right - b), w = Math.max(f - 24, et.top);
      return B`<g class="lbl" pointer-events="none"><rect x=${x} y=${w} width=${b} height="17" rx="5"></rect><text x=${x + 5} y=${w + 12.5}>${v}</text></g>`;
    }, d = this.live !== void 0 && Number.isFinite(this.live) ? this.live : null, u = d === null ? null : Ts(t, d, n), y = this.drag;
    return g`<svg viewBox="0 0 ${et.w} ${et.h}" role="img" aria-label=${l("Characteristic")}
      @pointermove=${(m) => this.onMove(m)} @pointerup=${() => this.onUp()} @pointercancel=${() => this.onUp()}
      @dblclick=${(m) => this.onDbl(m, e)}>
      ${Cs(e.xmin, e.xmax, 6).map((m) => {
      const f = s({ x: m, y: e.ymin });
      return B`<line class="grid" x1=${f.x} x2=${f.x} y1=${et.top} y2=${et.h - et.bottom}></line>
          <text class="tick" x=${f.x} y=${et.h - et.bottom + 14} text-anchor="middle">${o(m)}</text>`;
    })}
      ${Cs(e.ymin, e.ymax, 5).map((m) => {
      const f = s({ x: e.xmin, y: m });
      return B`<line class="grid" x1=${et.left} x2=${et.w - et.right} y1=${f.y} y2=${f.y}></line>
          <text class="tick" x=${et.left - 5} y=${f.y + 3.5} text-anchor="end">${o(m)}</text>`;
    })}
      <line class="axis" x1=${et.left} x2=${et.w - et.right} y1=${et.h - et.bottom} y2=${et.h - et.bottom}></line>
      <line class="axis" x1=${et.left} x2=${et.left} y1=${et.top} y2=${et.h - et.bottom}></line>
      <text class="tick" x=${et.w - et.right - 2} y=${et.h - et.bottom - 4} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${et.top + 8}>OUT</text>
      <polyline class="outer" points=${r([a(e.xmin), s(c)])}></polyline>
      <polyline class="outer" points=${r([s(h), a(e.xmax)])}></polyline>
      <polyline class="curve" points=${r(t.map(s))}></polyline>
      ${t.map((m, f) => {
      const v = s(m);
      return B`<g class="pt ${(y == null ? void 0 : y.i) === f ? "on" : ""}" tabindex="0" role="slider" aria-label=${l("Point {n}", { n: f + 1 })}
            aria-valuetext=${`${o(m.x)} → ${o(m.y)}`}
            @pointerdown=${(b) => this.onDown(b, f, e)} @keydown=${(b) => this.onKey(b, f, t, e)}>
          <circle class="hit" cx=${v.x} cy=${v.y} r="13"></circle>
          <circle class="dot" cx=${v.x} cy=${v.y} r="4.5"></circle>
          <title>${o(m.x)} → ${o(m.y)}</title></g>`;
    })}
      ${d !== null && u !== null ? B`<circle class="live" cx=${a(d).x} cy=${a(d).y} r="5.5" pointer-events="none"></circle>
            ${y ? "" : p(a(d).x, a(d).y, `IN ${o(d)} → ${o(u)}`)}` : ""}
      ${y && t[y.i] ? p(s(t[y.i]).x, s(t[y.i]).y, `${o(t[y.i].x)} → ${o(t[y.i].y)}`) : ""}
    </svg>`;
  }
  renderTable(t, e) {
    const n = (a, r, c) => this.emit(t.map((h, p) => p === a ? { ...h, [r]: c } : h)), s = (a, r) => {
      const c = e.get(a) === r || e.get(a) === "dup" && r === "x";
      return g`<input type="text" autocomplete="off" spellcheck="false" data-1p-ignore data-lpignore="true" class=${c ? "bad" : ""}
        aria-label=${`${r} ${a + 1}`} .value=${t[a][r]}
        @input=${(h) => n(a, r, h.target.value)}
        @change=${() => this.emit(fn(this.rows()))} />`;
    }, o = dp(t, this.stepsFor(t));
    return g`<div class="table">
      <div class="head"><span class="n">#</span><span>x · IN</span><span>y · OUT</span><span></span></div>
      <div class="rows">
        ${t.map(
      (a, r) => g`<div class="prow">
            <span class="n">${r + 1}</span>${s(r, "x")}${s(r, "y")}
            <button type="button" title=${l("Remove point")} aria-label=${l("Remove point")} ?disabled=${t.length <= pi}
              @click=${() => this.emit(ir(t, r))}>✕</button>
          </div>`
    )}
      </div>
      <div class="tools">
        <button type="button" ?disabled=${!o} @click=${() => o && this.emit(o)}>+ ${l("Point")}</button>
        <span class="n">${t.length}/${Ps}</span>
        <label><input type="checkbox" .checked=${this.snap} @change=${(a) => this.snap = a.target.checked} />${l("Snap")}</label>
      </div>
    </div>`;
  }
  stepsFor(t) {
    const e = un(t).points;
    return e ? Hs(Qa(e, this.outside === "extrapolate")) : { x: 1, y: 1 };
  }
  render() {
    const t = this.rows(), e = un(t);
    return g`<div class="wrap">
        ${e.points ? this.renderPlot(e.points) : g`<div class="none" style="flex:1 1 300px">${l("Fix the points to see the curve.")}</div>`}
        ${this.renderTable(t, e.problems)}
      </div>
      ${e.error ? g`<div class="err">${e.error}</div>` : O}`;
  }
};
ta.styles = It`
    :host { display: block; }
    .wrap { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start; }
    svg { flex: 1 1 300px; min-width: 0; width: 100%; height: auto; display: block; border-radius: 10px; background: var(--yaac-surface-2); touch-action: none; user-select: none; -webkit-user-select: none; }
    .grid { stroke: var(--yaac-border); stroke-width: 1; }
    .axis { stroke: var(--yaac-muted); stroke-width: 1.2; }
    .tick { fill: var(--yaac-muted); font: 10px var(--yaac-font, system-ui, sans-serif); }
    .curve { fill: none; stroke: var(--yaac-real); stroke-width: 2.4; stroke-linejoin: round; }
    .outer { fill: none; stroke: var(--yaac-real); stroke-width: 1.6; stroke-dasharray: 5 4; opacity: 0.7; }
    .pt { cursor: grab; outline: none; }
    .pt .hit { fill: transparent; }
    .pt .dot { fill: var(--yaac-surface); stroke: var(--yaac-real); stroke-width: 2; }
    .pt:hover .dot, .pt:focus-visible .dot, .pt.on .dot { fill: var(--yaac-real); }
    .pt:focus-visible .hit { stroke: var(--yaac-accent); stroke-width: 1.5; }
    .live { fill: var(--yaac-ok); stroke: #fff; stroke-width: 1.5; }
    .lbl rect { fill: var(--yaac-surface); stroke: var(--yaac-border); }
    .lbl text { fill: var(--yaac-text); font: 600 11px var(--yaac-font, system-ui, sans-serif); }
    .table { flex: 1 0 170px; max-width: 240px; display: flex; flex-direction: column; gap: 4px; }
    .head, .prow { display: grid; grid-template-columns: 1.4em 1fr 1fr 28px; gap: 4px; align-items: center; }
    .head { font-size: 11px; color: var(--yaac-muted); font-weight: 600; }
    .rows { display: flex; flex-direction: column; gap: 4px; max-height: 236px; overflow-y: auto; padding-right: 2px; }
    .n { font-size: 11px; color: var(--yaac-muted); text-align: right; }
    input[type="text"] { box-sizing: border-box; width: 100%; min-width: 0; height: 28px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); }
    input.bad { border-color: var(--yaac-error); }
    button { height: 28px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    button:disabled { opacity: 0.45; cursor: default; }
    .tools { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 12px; }
    .tools label { display: inline-flex; gap: 4px; align-items: center; color: var(--yaac-muted); }
    .tools input { accent-color: var(--yaac-accent); margin: 0; }
    .err { font-size: 12px; color: var(--yaac-error); }
    .none { padding: 12px; color: var(--yaac-muted); font-size: 12px; }
    @media (pointer: coarse) {
      input[type="text"], button { height: 36px; }
      .head, .prow { grid-template-columns: 1.4em 1fr 1fr 36px; }
    }
  `;
let Ye = ta;
Rs([
  I()
], Ye.prototype, "value");
Rs([
  I()
], Ye.prototype, "outside");
Rs([
  I({ attribute: !1 })
], Ye.prototype, "live");
Rs([
  z()
], Ye.prototype, "snap");
Rs([
  z()
], Ye.prototype, "drag");
Bt("yaac-curve-editor", Ye);
function Of(i) {
  return i.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, n = ""] = t.split("=", 2), s = e.trim().split(/\s+/), o = s.pop() ?? "";
    return { days: s.join(" "), time: o, value: n.trim() };
  });
}
function Fi(i) {
  return i.filter((t) => t.time.trim()).map((t) => ({ ...t, key: Cf(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function Cf(i) {
  const [t, e = "0"] = i.split(":"), n = Number(t) * 60 + Number(e);
  return Number.isFinite(n) ? n : 9999;
}
function fi(i) {
  return i === "BOOL" || i === "REAL" || i === "INT";
}
function Pf(i, t, e, n) {
  var f;
  const s = i.block(t), o = s && i.catalog.get(s.type);
  if (!s || !(o != null && o.code) || !e.params) return { patch: e, remove: [], add: [] };
  const a = ci(o, e.params), r = (v, b) => b in n[v] ? n[v][b] : b, c = [], h = [];
  for (const v of i.plan.wires) {
    if (v.to[0] !== t && v.from[0] !== t) continue;
    const b = v.to[0] === t ? r("in", v.to[1]) : v.to[1], x = v.from[0] === t ? r("out", v.from[1]) : v.from[1], w = v.from[0] === t ? x === null ? void 0 : a.outputs[x] : $e(i, v.from[0], v.from[1], "out"), M = v.to[0] === t ? b === null ? void 0 : a.inputs[b] : $e(i, v.to[0], v.to[1], "in");
    b === null || x === null || !w || !M || !Po(w, M) ? c.push(v) : (b !== v.to[1] || x !== v.from[1]) && (c.push(v), h.push({ ...structuredClone(v), from: [v.from[0], x], to: [v.to[0], b] }));
  }
  const p = { ...e }, d = (e.neg ?? s.neg ?? []).flatMap((v) => {
    const b = r("in", v);
    return b !== null && a.inputs[b] === "BOOL" ? [b] : [];
  });
  (d.length || (f = s.neg) != null && f.length) && (p.neg = d);
  const u = (v, b) => {
    if (!v) return;
    const x = {};
    for (const [w, M] of Object.entries(v)) {
      const $ = r("out", w), P = $ === null ? void 0 : a.outputs[$], N = P && b(P, M);
      $ !== null && N && (x[$] = N);
    }
    return x;
  }, y = u(e.expose ?? s.expose, (v, b) => fi(v) ? b : null);
  y && (p.expose = y);
  const m = u(e.hand ?? s.hand, (v, b) => fi(v) ? b : b.on ? { ...b, ha: !1 } : null);
  return m && (p.hand = m), { patch: p, remove: c, add: h };
}
var Tf = Object.defineProperty, ki = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Tf(t, e, s), s;
};
const ea = class ea extends Ft {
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
ea.styles = It`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let Sn = ea;
ki([
  I()
], Sn.prototype, "value");
ki([
  I({ attribute: !1 })
], Sn.prototype, "errors");
ki([
  z()
], Sn.prototype, "loaded");
ki([
  z()
], Sn.prototype, "failed");
Bt("yaac-code-editor", Sn);
function zf(i) {
  const t = Math.max(i.inputs.length, i.outputs.length);
  return Array.from({ length: t }, (e, n) => [i.inputs[n] ?? null, i.outputs[n] ?? null]);
}
function Nf(i, t = {}, e = /* @__PURE__ */ new Set()) {
  const n = lo(i, t), s = new Map(n.filter((c) => c.input).map((c) => [c.key, c])), o = Object.entries(te(i, t)).map(([c, h]) => {
    const p = s.get(c), d = (p == null ? void 0 : p.default) ?? null, u = c in t ? t[c] : d, y = e.has(c);
    return {
      name: c,
      label: Ht(i, c),
      type: h,
      desc: i.port_desc[c] ?? "",
      value: y ? "" : gt(u),
      changed: !y && c in t && gt(t[c]) !== gt(d),
      wired: y
    };
  }), a = Object.entries(i.outputs).map(([c, h]) => ({
    name: c,
    label: Ht(i, c),
    type: h,
    desc: i.port_desc[c] ?? "",
    value: "",
    changed: !1,
    wired: !1
  })), r = n.filter((c) => !c.input && ql(c, t)).map((c) => {
    const h = c.key in t ? t[c.key] : c.default;
    return {
      key: c.key,
      desc: c.desc,
      value: gt(h),
      def: gt(c.default),
      unit: c.meta.unit ?? "",
      changed: gt(h) !== gt(c.default)
    };
  });
  return { inputs: o, outputs: a, params: r };
}
const Bf = It`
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
`, hs = "FACADE", yo = ["ovh_depth", "ovh_height", "wall_l_depth", "wall_l_height", "wall_r_x", "wall_r_depth", "wall_r_height"], go = ["win_x", "win_w", "win_bottom", "win_top"], ds = 16, Fo = 180, ke = (i) => i * Math.PI / 180, fr = (i) => i * 180 / Math.PI, Rn = (i, t) => (i % t + t) % t;
function Rf(i, t, e) {
  const n = i / 864e5 + 24405875e-1 - 2451545, s = ke(Rn(357.529 + 0.98560028 * n, 360)), o = Rn(280.459 + 0.98564736 * n, 360), a = ke(Rn(o + 1.915 * Math.sin(s) + 0.02 * Math.sin(2 * s), 360)), r = ke(23.439 - 36e-8 * n), c = Math.atan2(Math.cos(r) * Math.sin(a), Math.cos(a)), h = Math.asin(Math.sin(r) * Math.sin(a)), p = Rn(18.697374558 + 24.06570982441908 * n, 24), d = ke(p * 15 + e) - c, u = ke(t), y = Math.sin(u) * Math.sin(h) + Math.cos(u) * Math.cos(h) * Math.cos(d), m = fr(Math.asin(Math.max(-1, Math.min(1, y)))), f = Math.atan2(-Math.sin(d), Math.tan(h) * Math.cos(u) - Math.sin(u) * Math.cos(d));
  return { elev: m, az: Rn(fr(f), 360) };
}
function yc(i, t) {
  return Rn(i - t + 180, 360) - 180;
}
function vo(i, t = Fo) {
  const e = i.facade_az;
  return typeof e == "number" && Number.isFinite(e) ? e : t;
}
function Df(i, t, e, n, s = Fo) {
  const o = (P) => {
    const N = i[P];
    return typeof N == "number" && Number.isFinite(N) ? N : 0;
  }, { win_x: a, win_w: r, win_bottom: c, win_top: h } = t, p = (P, N) => Array.from({ length: ds }, (S, L) => {
    const F = a + (L + 0.5) / ds * r;
    return { x0: a + L / ds * r, x1: a + (L + 1) / ds * r, bot: P(F), top: N };
  }), d = yc(n, vo(i, s));
  if (e <= 0 || Math.abs(d) >= 89.5) return { lit: 0, strips: p(() => c, c) };
  if (!Object.keys(i).length || h <= c) return { lit: 1, strips: h > c ? p(() => c, h) : [] };
  const u = Math.tan(ke(e));
  let y = h;
  o("ovh_depth") > 0 && (y = Math.min(y, (o("ovh_height") || h) - o("ovh_depth") * u / Math.cos(ke(d))));
  const m = d < 0 ? "l" : "r", f = o(`wall_${m}_depth`), v = o(`wall_${m}_height`), b = o("wall_r_x"), x = Math.sin(ke(Math.abs(d))), M = p((P) => {
    const N = d < 0 ? P : b - P;
    let S = c;
    return f > 0 && (d < 0 || b > 0) && x > 0.01 && N < f * x / Math.cos(ke(d)) && (S = Math.max(S, (v || 1 / 0) - Math.max(N, 0) * u / x)), S;
  }, y), $ = M.reduce((P, N) => P + Math.max(0, N.top - N.bot), 0);
  return { lit: Math.min($ / ds / (h - c), 1), strips: M };
}
const ms = (i) => typeof i == "number" && Number.isFinite(i) ? i : 0;
function Lf(i) {
  return Array.isArray(i) ? i.filter((t) => !!t && typeof t == "object" && !Array.isArray(t)).map((t) => ({ name: typeof t.name == "string" ? t.name : "", win_x: ms(t.win_x), win_w: ms(t.win_w), win_bottom: ms(t.win_bottom), win_top: ms(t.win_top) })) : [];
}
function mr(i) {
  const t = i.trim();
  if (!t) return [];
  const e = Bl(t);
  return e.ok && Array.isArray(e.value) ? Lf(e.value) : null;
}
function If(i) {
  return JSON.stringify(i);
}
function jf(i) {
  const t = {};
  for (const n of yo) t[n] = Wt(String(i[n] ?? "")) ?? 0;
  const e = Wt(String(i.facade_az ?? ""));
  return t.facade_az = e, t;
}
function Qs(i, t) {
  const e = i.name.trim();
  return e ? `${t + 1} ${e}` : String(t + 1);
}
function Hf(i, t) {
  const e = i[i.length - 1];
  return e ? { name: t, win_x: Uf(e.win_x + e.win_w), win_w: e.win_w, win_bottom: e.win_bottom, win_top: e.win_top } : { name: t, win_x: 0, win_w: 1, win_bottom: 0, win_top: 2 };
}
const Uf = (i) => Math.round(i * 1e3) / 1e3;
function yr(i) {
  const t = go.filter((e) => !(i[e] >= 0));
  return i.win_top <= i.win_bottom && t.push("top"), t;
}
function Vi(i, t) {
  const e = (c) => Math.max(0, ms(i[c])), n = t.map((c) => c.win_x + c.win_w), s = Math.min(0, ...t.map((c) => c.win_x)), o = Math.max(s + 1, e("wall_r_x"), ...n), a = Math.max(0.5, e("ovh_depth"), e("wall_l_depth"), e("wall_r_depth")), r = Math.max(2, e("ovh_height"), e("wall_l_height"), e("wall_r_height"), ...t.map((c) => c.win_top));
  return { x0: s, x1: o, depth: a, height: r };
}
function gr(i, t) {
  const e = ke(i - t);
  return { dx: Math.sin(e), dy: -Math.cos(e) };
}
function Wf(i, t) {
  const [e, n, s] = i.split("-").map(Number);
  return new Date(e, (n || 1) - 1, s || 1, Math.floor(t / 60), t % 60).getTime();
}
function Ff(i) {
  const t = (e) => String(e).padStart(2, "0");
  return `${i.getFullYear()}-${t(i.getMonth() + 1)}-${t(i.getDate())}`;
}
function Vf(i) {
  const t = (e) => String(e).padStart(2, "0");
  return `${t(Math.floor(i / 60))}:${t(i % 60)}`;
}
var Kf = Object.defineProperty, An = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Kf(t, e, s), s;
};
const be = 360, Yt = 26, Kt = 0.14, Ws = 0.55, ce = (i) => (Math.round(i * 10) / 10).toFixed(1), vr = (i) => `${Math.round(i * 100)} %`, br = { lat: 48.14, lon: 11.58 }, na = class na extends Ft {
  constructor() {
    super(...arguments), this.geo = {}, this.windows = [], this.lat = null, this.lon = null, this.date = Ff(/* @__PURE__ */ new Date()), this.minutes = Math.round(((/* @__PURE__ */ new Date()).getHours() * 60 + (/* @__PURE__ */ new Date()).getMinutes()) / 5) * 5, this.view = "front", this.pendingMinutes = null, this.onTime = (t) => {
      const e = this.pendingMinutes === null;
      this.pendingMinutes = Number(t.target.value), e && requestAnimationFrame(() => {
        this.pendingMinutes !== null && (this.minutes = this.pendingMinutes), this.pendingMinutes = null;
      });
    };
  }
  /** Sun position of the preview time. */
  sun() {
    const t = this.lat ?? br.lat, e = this.lon ?? br.lon, { elev: n, az: s } = Rf(Wf(this.date, this.minutes), t, e), o = yc(s, vo(this.geo));
    return { elev: n, az: s, g: o, on: n > 0 && Math.abs(o) < 89.5 };
  }
  render() {
    const t = this.sun(), e = this.windows.map((o) => Df(this.geo, o, t.elev, t.az)), n = [
      ["front", l("Inside"), l("View from inside")],
      ["top", l("Top"), l("Top view (outside up)")],
      ["side", l("Side"), l("Side cut (outside right)")]
    ], s = this.view === "top" ? this.topView(t, e) : this.view === "side" ? this.sideView(t) : this.frontView(e);
    return g`<div class="bar"><div class="tabs" role="tablist" aria-label=${l("Drawing")}>
        ${n.map(
      ([o, a, r]) => g`<button type="button" role="tab" title=${r} aria-selected=${this.view === o ? "true" : "false"}
            @click=${() => this.view = o}>${a}</button>`
    )}
        </div>
        <span class="cap">${n.find(([o]) => o === this.view)[2]}</span>
      </div>
      <div class="drawing" role="tabpanel">${s}</div>
      ${this.renderPreview(t, e)}`;
  }
  renderPreview(t, e) {
    const n = t.g < 0 ? l("from the left") : l("from the right"), s = typeof this.geo.facade_az != "number";
    return g`<div class="preview">
      <div class="when">
        <input id="fd" type="date" aria-label=${l("Date")} .value=${this.date} @change=${(o) => this.date = o.target.value || this.date} />
        <label for="ft" class="time">${Vf(this.minutes)}</label>
        <input id="ft" type="range" min="0" max="1439" step="1" .value=${String(this.minutes)} aria-label=${l("Time")}
          @input=${this.onTime} />
      </div>
      <div class="chips">
        ${this.windows.length ? this.windows.map(
      (o, a) => g`<span class="chip ${e[a].lit > 0 ? "sunny" : ""}" title=${l("sunlit")}>${Qs(o, a)} <b>${vr(e[a].lit)}</b></span>`
    ) : g`<span class="readout">${l("Add windows to see the sunlit share of the glass.")}</span>`}
      </div>
      <div class="readout">
        ${l("Sun elevation {elev}°, azimuth {az}°", { elev: ce(t.elev), az: ce(t.az) })} ·
        ${t.elev <= 0 ? l("below the horizon") : t.on ? `${Math.round(Math.abs(t.g))}° ${n}` : l("not on the facade")}
        ${s ? g` · ${l("facade azimuth empty: preview with {az}°", { az: Fo })}` : O}
        ${this.lat === null ? g` · ${l("location unknown: preview for Munich")}` : O}
      </div>
    </div>`;
  }
  // -- top view: x to the right, outward up, room below the glass line ------------------
  topView(t, e) {
    const n = this.geo, s = Vi(n, this.windows), o = s.x0 - Kt - 0.3, a = s.x1 + Kt + 0.3, r = (be - 2 * Yt) / (a - o), c = s.depth + 0.4, h = Yt + 26, p = Math.round((c + Ws) * r + h + Yt), d = (S) => Yt + (S - o) * r, u = (S) => h + (c - S) * r, y = (S) => Math.max(0, Number(n[S]) || 0), m = y("wall_r_x") || s.x1, f = vo(n), v = (S, L, F, Q) => L > 0 ? B`<rect class="wall ${F > 0 ? "low" : ""}" x=${d(S)} y=${u(L)} width=${Kt * r} height=${L * r} />
          <text class="lbl mid" x=${d(S + Kt / 2)} y=${u(L) - 4}>${Q} ${ce(L)} m</text>` : O, b = be - 12, x = 6, w = gr(0, f), M = gr(t.az, f), $ = { x: d((s.x0 + m) / 2), y: u(s.depth / 2) }, P = Math.min(be, p) / 2 - 16, N = { x: $.x + M.dx * P, y: $.y + M.dy * P };
    return B`<svg viewBox="0 0 ${be} ${p}" role="img" aria-label=${l("Top view (outside up)")}>
      <rect class="room" x=${d(o)} y=${u(0)} width=${(a - o) * r} height=${Ws * r} />
      <text class="lbl" x=${d(o) + 4} y=${u(-Ws) - 4}>${l("inside")}</text>
      ${y("ovh_depth") > 0 ? B`<rect class="ceil" x=${d(Math.min(0, s.x0))} y=${u(y("ovh_depth"))} width=${(m - Math.min(0, s.x0)) * r} height=${y("ovh_depth") * r} />
          <text class="lbl end" x=${d(m) - 6} y=${u(y("ovh_depth")) + 12}>${l("ceiling")} ${ce(y("ovh_depth"))} m</text>` : O}
      ${t.on ? this.windows.map((S) => {
      const L = d(S.win_x + S.win_w / 2);
      return B`<line class="ray" x1=${L} y1=${u(0)} x2=${L + M.dx * 2 * P} y2=${u(0) + M.dy * 2 * P} />`;
    }) : O}
      ${v(-Kt, y("wall_l_depth"), y("wall_l_height"), l("left"))}
      ${y("wall_r_x") > 0 ? v(y("wall_r_x"), y("wall_r_depth"), y("wall_r_height"), l("right")) : O}
      <line class="glassline" x1=${d(o)} y1=${u(0)} x2=${d(a)} y2=${u(0)} />
      ${this.windows.map((S, L) => {
      const F = d(S.win_x), Q = d(S.win_x + S.win_w);
      return B`<line class="glass-top" x1=${F + 1} y1=${u(0)} x2=${Q - 1} y2=${u(0)} />
          ${e[L].lit > 0 ? B`<line class="glass-top" style="stroke:#facc15" x1=${F + 1} y1=${u(0)} x2=${F + 1 + (Q - F - 2) * e[L].lit} y2=${u(0)} />` : O}
          <text class="lbl mid" x=${(F + Q) / 2} y=${u(0) + 14}>${Qs(S, L)}</text>`;
    })}
      <circle cx=${d(0)} cy=${u(0)} r="3" fill="var(--yaac-error)" />
      <g class="compass">
        <circle cx=${b - 10} cy=${x + 10} r="14" />
        <line class="needle" x1=${b - 10} y1=${x + 10} x2=${b - 10 + w.dx * 11} y2=${x + 10 + w.dy * 11} />
        <text class="lbl strong mid" x=${b - 10 + w.dx * 22} y=${x + 13 + w.dy * 22}>N</text>
      </g>
      <text class="lbl strong" x="8" y="18">↑ ${l("facade")} ${Math.round(f)}°</text>
      ${t.elev > 0 ? B`<circle class="sun ${t.on ? "" : "off"}" cx=${Math.min(be - 8, Math.max(8, N.x))} cy=${Math.min(p - 8, Math.max(8, N.y))} r="7" />` : O}
    </svg>`;
  }
  // -- view from inside: x to the right, height up --------------------------------------
  frontView(t) {
    const e = this.geo, n = Vi(e, this.windows), s = n.x0 - Kt - 0.3, o = n.x1 + Kt + 0.3, a = (be - 2 * Yt) / (o - s), r = n.height + 0.35, c = Math.round(r * a + 2 * Yt), h = (f) => Yt + (f - s) * a, p = (f) => Yt + (r - f) * a, d = (f) => Math.max(0, Number(e[f]) || 0), u = d("wall_r_x") || n.x1, y = (f, v, b) => v > 0 ? B`<rect class="wall ${b > 0 ? "low" : ""}" x=${h(f)} y=${p(b || r)} width=${Kt * a} height=${(b || r) * a} />` : O, m = d("ovh_depth") > 0 ? d("ovh_height") || Math.max(0, ...this.windows.map((f) => f.win_top)) : 0;
    return B`<svg viewBox="0 0 ${be} ${c}" role="img" aria-label=${l("View from inside")}>
      ${m > 0 ? B`<rect class="slab" x=${h(Math.min(0, n.x0))} y=${p(m + Kt)} width=${(u - Math.min(0, n.x0)) * a} height=${Kt * a} />
          <text class="lbl" x=${h(Math.min(0, n.x0)) + 4} y=${p(m + Kt) - 4}>${l("ceiling")} ${ce(m)} m</text>` : O}
      ${y(-Kt, d("wall_l_depth"), d("wall_l_height"))}
      ${d("wall_r_x") > 0 ? y(d("wall_r_x"), d("wall_r_depth"), d("wall_r_height")) : O}
      ${d("wall_l_depth") > 0 && d("wall_l_height") > 0 ? B`<text class="lbl" x=${h(0) + 3} y=${p(d("wall_l_height")) - 3}>${ce(d("wall_l_height"))} m</text>` : O}
      ${d("wall_r_x") > 0 && d("wall_r_depth") > 0 && d("wall_r_height") > 0 ? B`<text class="lbl end" x=${h(d("wall_r_x")) - 3} y=${p(d("wall_r_height")) - 3}>${ce(d("wall_r_height"))} m</text>` : O}
      ${this.windows.map((f, v) => f.win_top > f.win_bottom && f.win_w > 0 ? B`<rect class="glass" x=${h(f.win_x)} y=${p(f.win_top)} width=${f.win_w * a} height=${(f.win_top - f.win_bottom) * a} />
          ${t[v].strips.map((x) => {
      const w = Math.max(x.bot, f.win_bottom), M = Math.min(x.top, f.win_top);
      return M > w ? B`<rect class="lit" x=${h(x.x0)} y=${p(M)} width=${(x.x1 - x.x0) * a + 0.4} height=${(M - w) * a} />` : O;
    })}
          <text class="lbl strong mid" x=${h(f.win_x + f.win_w / 2)} y=${p(f.win_top) + 12}>${Qs(f, v)}</text>
          <text class="lbl strong mid" x=${h(f.win_x + f.win_w / 2)} y=${p(f.win_bottom) - 6}>${vr(t[v].lit)}</text>` : O)}
      <line class="floor" x1=${h(s)} y1=${p(0)} x2=${h(o)} y2=${p(0)} />
      <circle cx=${h(0)} cy=${p(0)} r="3" fill="var(--yaac-error)" />
      <text class="lbl" x=${h(0) + 5} y=${p(0) + 13}>x = 0</text>
      ${d("wall_r_x") > 0 ? B`<text class="lbl end" x=${h(d("wall_r_x"))} y=${p(0) + 13}>${ce(d("wall_r_x"))} m</text>` : O}
    </svg>`;
  }
  // -- side cut: out from the glass to the right, height up; the sun's profile ray --------
  sideView(t) {
    const e = this.geo, n = Vi(e, this.windows), s = (w) => Math.max(0, Number(e[w]) || 0), o = n.depth + 0.6, a = -Ws, r = n.height + 0.35, c = Math.min((be - 2 * Yt) / (o - a), 150 / r), h = Math.round(r * c + 2 * Yt), p = (w) => Yt + (w - a) * c + (be - 2 * Yt - (o - a) * c) / 2, d = (w) => Yt + (r - w) * c, u = Math.max(0, ...this.windows.map((w) => w.win_top)), y = this.windows.length ? Math.min(...this.windows.map((w) => w.win_bottom)) : 0, m = s("ovh_depth"), f = m > 0 ? s("ovh_height") || u : 0, v = t.on ? Math.tan(t.elev * Math.PI / 180) / Math.cos(t.g * Math.PI / 180) : 0, b = m > 0 && t.on ? f - m * v : u, x = Math.min(u, b);
    return B`<svg viewBox="0 0 ${be} ${h}" role="img" aria-label=${l("Side cut (outside right)")}>
      <rect class="room" x=${p(a)} y=${d(r)} width=${-a * c} height=${r * c} />
      <text class="lbl" x=${p(a) + 4} y=${d(r) + 12}>${l("inside")}</text>
      ${m > 0 ? B`<rect class="slab" x=${p(0)} y=${d(f + Kt)} width=${m * c} height=${Kt * c} />
          <text class="lbl end" x=${p(m)} y=${d(f) + 12}>${ce(m)} m · ${ce(f)} m</text>` : O}
      ${u > y ? B`<rect class="glass" x=${p(0) - 3} y=${d(u)} width="6" height=${(u - y) * c} />` : O}
      ${t.on && x > y ? B`<rect class="lit" x=${p(0) - 3} y=${d(x)} width="6" height=${(x - y) * c} />` : O}
      ${t.on ? B`<line class="ray" x1=${p(0)} y1=${d(Math.max(y, x))} x2=${p(o)} y2=${d(Math.max(y, x) + (o - 0) * v)} />` : O}
      <line class="floor" x1=${p(a)} y1=${d(0)} x2=${p(o)} y2=${d(0)} />
      ${t.on ? B`<text class="lbl end" x=${p(o) - 2} y=${d(0) - 4}>${l("profile angle {p}°", { p: ce(Math.atan(v) * 180 / Math.PI) })}</text>` : O}
    </svg>`;
  }
};
na.styles = It`
    :host { display: block; }
    .bar { display: flex; align-items: center; gap: 4px 10px; flex-wrap: wrap; margin-bottom: 6px; }
    .cap { font-size: 12px; color: var(--yaac-muted); }
    .tabs { display: flex; gap: 2px; padding: 2px; border-radius: 9px; background: var(--yaac-surface-2); border: 1px solid var(--yaac-border); }
    .tabs button { font: inherit; font-size: 12px; padding: 4px 10px; border: 0; border-radius: 7px; background: none; color: var(--yaac-muted); cursor: pointer; white-space: nowrap; }
    .tabs button[aria-selected="true"] { background: var(--yaac-surface); color: var(--yaac-text); font-weight: 600; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25); }
    .drawing { display: flex; justify-content: center; border-radius: 10px; background: var(--yaac-surface-2); }
    svg { width: 100%; max-width: 520px; height: auto; max-height: 250px; display: block; }
    .lbl { fill: var(--yaac-muted); font: 10px var(--yaac-font, system-ui, sans-serif); }
    .lbl.strong { fill: var(--yaac-text); font-weight: 600; }
    .lbl.mid { text-anchor: middle; }
    .lbl.end { text-anchor: end; }
    .room { fill: var(--yaac-surface); }
    .glassline { stroke: var(--yaac-muted); stroke-width: 2; }
    .glass { fill: rgba(96, 165, 250, 0.28); stroke: #60a5fa; stroke-width: 1.2; }
    .glass-top { stroke: #60a5fa; stroke-width: 5; stroke-linecap: butt; }
    .lit { fill: rgba(250, 204, 21, 0.85); }
    .wall { fill: var(--yaac-muted); fill-opacity: 0.55; }
    .wall.low { fill-opacity: 0.25; stroke: var(--yaac-muted); stroke-dasharray: 3 2; stroke-width: 1; }
    .ceil { fill: var(--yaac-muted); fill-opacity: 0.14; stroke: var(--yaac-muted); stroke-dasharray: 5 3; stroke-width: 1; }
    .slab { fill: var(--yaac-muted); fill-opacity: 0.55; }
    .floor { stroke: var(--yaac-muted); stroke-width: 1.5; }
    .ray { stroke: #eab308; stroke-width: 1.2; stroke-dasharray: 4 3; }
    .sun { fill: #facc15; stroke: #eab308; stroke-width: 1.5; }
    .sun.off { fill: var(--yaac-surface); stroke: var(--yaac-muted); }
    .compass circle { fill: var(--yaac-surface); stroke: var(--yaac-border); }
    .needle { stroke: var(--yaac-error); stroke-width: 2; stroke-linecap: round; }
    .normal { stroke: var(--yaac-accent); stroke-width: 1.5; marker-end: none; }
    .preview { display: flex; flex-wrap: wrap; gap: 6px 8px; align-items: center; margin-top: 8px; font-size: 13px; }
    /* Date, time and slider on a row of their own: the chips change width with their values, and a
       slider sharing their row would resize under the pointer and jump. */
    .when { display: flex; flex: 1 1 100%; gap: 8px; align-items: center; min-width: 0; }
    .when .time { flex: 0 0 auto; min-width: 5ch; text-align: right; }
    .preview input[type="range"] { flex: 1 1 auto; min-width: 0; width: 100%; margin: 0; accent-color: #eab308; touch-action: none; }
    .preview input[type="date"] { font: inherit; padding: 3px 6px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface); color: var(--yaac-text); }
    .readout { flex: 1 1 100%; color: var(--yaac-muted); font-size: 12px; }
    .chips { display: contents; }
    .chip { padding: 3px 9px; border-radius: 999px; background: var(--yaac-surface-2); border: 1px solid var(--yaac-border); font-size: 12px; }
    .chip b { font-variant-numeric: tabular-nums; display: inline-block; min-width: 4.5ch; text-align: right; }
    .chip.sunny { background: rgba(250, 204, 21, 0.25); border-color: #eab308; }
    .time { font-variant-numeric: tabular-nums; font-weight: 600; }
  `;
let Se = na;
An([
  I({ attribute: !1 })
], Se.prototype, "geo");
An([
  I({ attribute: !1 })
], Se.prototype, "windows");
An([
  I({ attribute: !1 })
], Se.prototype, "lat");
An([
  I({ attribute: !1 })
], Se.prototype, "lon");
An([
  z()
], Se.prototype, "date");
An([
  z()
], Se.prototype, "minutes");
An([
  z()
], Se.prototype, "view");
Bt("yaac-facade-view", Se);
const ps = "BLIND_CFG", In = "preset", qf = ["sun", "slats", "heat", "wind", "presence"], Gf = {
  sun: () => l("Sun: when to shade"),
  slats: () => l("Position and slats: how to shade"),
  heat: () => l("Heat and winter"),
  wind: () => l("Wind"),
  presence: () => l("Presence, door and manual")
}, Ki = {
  "": () => l("None (defaults)"),
  two_way_80: () => l("Two-way slats 80 mm (closed at 0 % and 100 %)"),
  one_way_80: () => l("One-way slats 80 mm (closed at 0 %)")
};
function Xf(i) {
  return qf.map((t) => ({
    group: t,
    keys: Object.keys(i.params).filter((e) => {
      var n;
      return ((n = i.meta[e]) == null ? void 0 : n.group) === t;
    })
  })).filter((t) => t.keys.length);
}
function gc(i, t) {
  var e, n;
  return ((n = (e = i.meta[In]) == null ? void 0 : e.presets) == null ? void 0 : n[t]) ?? {};
}
function Jf(i, t, e) {
  const n = gc(i, t);
  return e in n ? n[e] : i.params[e];
}
function vc(i, t, e) {
  const n = i.params[e], s = gc(i, String(t[In] ?? ""));
  return Object.prototype.hasOwnProperty.call(t, e) ? t[e] !== n || e in s ? "set" : null : e in s && s[e] !== n ? "preset" : null;
}
function Zf(i, t, e) {
  return e.filter((n) => vc(i, t, n) !== null);
}
var Yf = Object.defineProperty, dt = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Yf(t, e, s), s;
};
const Nn = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, qi = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, Gi = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, sa = class sa extends Me {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.baseUrl = "", this.liveInputs = {}, this.typeActions = !1, this.codePolicy = null, this.site = null, this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.hexDraft = null, this.copied = !1, this.help = !1, this.winDraft = {}, this.descOpen = !1, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !this.multiline(t.composedPath()[0])) && (t.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = lo(this.entry, this.block.params);
    const t = this.block.params, e = {};
    for (const o of this.fields) {
      const a = Object.prototype.hasOwnProperty.call(t, o.key), r = a ? t[o.key] : o.default;
      o.kind === "bool" ? e[o.key] = !!r : o.kind === "json" ? e[o.key] = a ? Wa(r) : "" : o.kind === "optional" ? e[o.key] = r == null ? "" : o.type === "BOOL" ? String(!!r) : gt(r) : o.kind === "number" ? e[o.key] = a ? gt(r) : "" : e[o.key] = String(r ?? "");
    }
    this.raw = e;
    const n = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(t, o.key));
    this.fields.some((o) => o.kind === "json") && ud().then(() => {
      const o = { ...this.raw };
      for (const a of n) o[a.key] === JSON.stringify(t[a.key]) && (o[a.key] = Wa(t[a.key]));
      this.raw = o;
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1;
    const s = this.entry.code;
    if (s) {
      this.code = String(t.code ?? this.entry.params.code ?? ""), this.portsBefore = wd("ports" in t ? t : this.entry.params, s.reserved), this.ports = this.portsBefore;
      const o = Cd(Dl(s, t.limits), this.ports, this.code);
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
    if (this.entry.type === ps) {
      const e = String(this.raw[In] ?? "");
      return this.fields.map((n) => n.meta.group ? { ...n, default: Jf(this.entry, e, n.key) } : n);
    }
    if (!this.entry.code) return this.fields;
    const t = ci(this.entry, { ports: zn(this.ports) });
    return lo(t, {}).filter((e) => e.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((t) => t.from !== void 0 && this.wired.has(t.from)).map((t) => t.name)) : this.wired;
  }
  rawConst(t, e) {
    return t.type === "BOOL" ? !!e : e == null ? "" : t.type === "DATA" ? JSON.stringify(e) : t.type === "TEXT" ? String(e) : gt(e);
  }
  parsed() {
    return this.currentFields().map((t) => ({ f: t, r: this.isCurve(t) ? cp(String(this.rawOf(t)), String(t.default)) : Ja(t, this.rawOf(t)) }));
  }
  /** The POINTS text of the characteristic curve (checked like the engine, sorted by x on apply). */
  isCurve(t) {
    return this.entry.type === "INTERP" && t.key === "POINTS";
  }
  apply(t = !1) {
    var p, d;
    const e = this.parsed();
    if (e.some(({ r: u }) => !u.ok) || this.idProblem() || this.codeProblems()) return;
    const n = this.entry.code, s = n ? this.limitValues() : {};
    if (n && !t && Pd(n, this.block.params.limits, s)) {
      this.confirmLimits = !0;
      return;
    }
    const o = vn in this.block.params ? { [vn]: this.block.params[vn] } : {};
    n && (o.code = this.code, o.ports = zn(this.ports), o.limits = Js(n, s));
    const a = this.wiredNow();
    for (const { f: u, r: y } of e)
      u.input && a.has(u.key) ? u.key in this.block.params && (o[u.key] = this.block.params[u.key]) : y.ok && y.value !== void 0 && (o[u.key] = y.value);
    const r = {};
    for (const [u, y] of Object.entries(this.expose)) {
      const m = {};
      (p = y.name) != null && p.trim() && (m.name = y.name.trim()), (d = y.unit) != null && d.trim() && (m.unit = y.unit.trim()), r[u] = m;
    }
    const c = {};
    for (const [u, y] of Object.entries(this.hand)) (y.on || y.ha) && (c[u] = { on: y.on, value: y.value, ha: !!y.ha });
    const h = { id: this.blockId.trim(), params: o, comment: this.comment.trim(), expose: r, hand: c };
    this.entry.retain && (h.retain = this.retain), n && (h.portMap = _d(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: h }));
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
    const n = this.rawOf(t), s = t.input && this.wiredNow().has(t.key), o = (h) => this.set(t.key, h.target.value), a = (h) => this.set(t.key, h.detail.value);
    if (t.kind === "entity")
      return g`<yaac-entity-picker .value=${String(n)} .states=${this.states} .entityRole=${bf(this.entry, t.key)}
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
      return g`<yaac-combo placeholder=${l("e.g. setpoint_living")} .value=${String(n)} .options=${this.refNames} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && ((c = t.meta.suggest) != null && c.length))
      return g`<yaac-combo .value=${String(n)} .options=${t.meta.suggest} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const h = Of(String(n)), p = (u, y, m) => this.set(t.key, Fi(h.map((f, v) => v === u ? { ...f, [y]: m } : f))), d = (u, y, m, f) => g`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${f}" placeholder=${m} .value=${h[u][y]} @change=${(v) => p(u, y, v.target.value)} />`;
      return g`<div class="program">
        ${h.map(
        (u, y) => g`<div class="prow">
            ${d(y, "days", l("daily"), "7em")} ${d(y, "time", "06:00", "4.5em")} = ${d(y, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(t.key, Fi(h.filter((m, f) => f !== y)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, Fi([...h, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${e ? g`<input type="text" class="bad" .value=${String(n)} @input=${o} />` : O}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const h = String(this.raw.entity_id ?? "");
      return g`<yaac-combo .value=${String(n)} placeholder=${l("empty = state")} .options=${$f(this.states, h)} @change=${a}></yaac-combo>`;
    }
    const r = t.kind === "optional" ? l("empty: hold last value") : t.kind === "number" || t.kind === "json" ? l("Default {value}", { value: gt(t.default) }) : "";
    return t.kind === "json" ? g`<textarea rows=${Math.min(10, Math.max(2, String(n).split(`
`).length + 1))} spellcheck="false" class=${e ? "bad" : ""} .value=${String(n)} placeholder=${s ? l("wired") : r}
        ?disabled=${s} @input=${o}></textarea>` : g`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(n)} placeholder=${s ? l("wired") : r} ?disabled=${s} @input=${o} />`;
  }
  renderField(t, e) {
    const n = t.meta.unit ? g` <span class="unit">[${t.meta.unit}]</span>` : O;
    return g`<div class="row">
      <label title=${t.key}>${Ht(this.entry, t.key)}${n}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? g`<div class="err">${e}</div>` : O}
        ${t.desc || t.type === "DATA" || t.type === "TEXT" ? g`<div class="help">${t.desc || (t.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${t.input && this.wiredNow().has(t.key) ? ` · ${l("wired")}` : ""}</div>` : O}
        ${this.entry.type === Os && t.key === "webhook_id" ? this.renderWebhookUrl() : O}
      </div>
    </div>`;
  }
  /** Full URL of a webhook block with a copy button (from the id as typed). */
  renderWebhookUrl() {
    const t = String(this.raw.webhook_id ?? "").trim();
    if (!t) return g`<div class="help">${l("The id is made when the plan is saved.")}</div>`;
    const e = Fd(t, this.baseUrl || location.origin), n = () => {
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
    const t = Object.entries(this.entry.outputs).filter(([, n]) => fi(n));
    if (!t.length || this.entry.type.startsWith("OUT_")) return O;
    const e = (n, s, o) => {
      var a;
      return g`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((a = this.expose[n]) == null ? void 0 : a[s]) ?? ""} placeholder=${o}
      @input=${(r) => this.setExpose(n, { ...this.expose[n], [s]: r.target.value })} />`;
    };
    return g`<h3>${l("Expose as HA sensor")}</h3>
      ${t.map(([n, s]) => {
      const o = n in this.expose;
      return g`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(a) => this.setExpose(n, a.target.checked ? {} : null)} />${Ht(this.entry, n)}</label>
          <div>
            ${o ? g`${e(n, "name", l("Name (empty = plan, block, output)"))}
                  ${s === "BOOL" ? O : e(n, "unit", l("Unit, e.g. °C"))}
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
      <div class="help">${this.retain ? l("Continues where it stopped (time while HA is off does not count)") : l("Starts from scratch after a restart")}</div>` : O;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs).filter(([, e]) => fi(e));
    return t.length ? g`<h3>${l("Manual mode")}</h3>
      ${t.map(([e, n]) => {
      const s = this.hand[e], o = n === "BOOL" ? g`<label class="check"><input type="checkbox" .checked=${!!(s != null && s.value)}
                @change=${(a) => this.setHand(e, { value: a.target.checked })} />${l("Manual value 1")}</label>` : g`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(s == null ? void 0 : s.value) === null || (s == null ? void 0 : s.value) === void 0 ? "" : String(s.value)} placeholder=${l("Manual value")}
                @input=${(a) => {
        const r = parseFloat(a.target.value);
        this.setHand(e, { value: Number.isFinite(r) ? r : 0 });
      }} />`;
      return g`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(s != null && s.on)}
            @change=${(a) => this.setHand(e, { on: a.target.checked })} />${Ht(this.entry, e)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(s != null && s.ha)}
              @change=${(a) => this.setHand(e, { ha: a.target.checked })} />${l("Controllable in HA")}</label>
            <div class="help">${s != null && s.on ? l("Output is at the manual value") : l("Automatic")}${s != null && s.ha ? ` · ${l("switch “… Manual” + {kind} “… Manual value”", { kind: n === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : O;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const n = this.liveInputs[e];
      if (this.wired.has(e) && typeof n == "number") return n;
      const s = this.fields.find((r) => r.key === e), o = s ? Ja(s, this.raw[e]) : null, a = o != null && o.ok && typeof o.value == "number" ? o.value : Number((s == null ? void 0 : s.default) ?? 0);
      return Number.isFinite(a) ? a : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return g`<h3>${l("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">${l("Hover over the chart: IN → OUT.")} ${typeof t == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /** INTERP: graphical editor of the points (table + plot), synced with the POINTS text field. */
  renderCurve() {
    const t = this.liveInputs.IN;
    return g`<h3>${l("Characteristic")}</h3>
      <yaac-curve-editor .value=${String(this.raw.POINTS ?? "")} .outside=${String(this.raw.OUTSIDE ?? "hold")}
        .live=${typeof t == "number" ? t : void 0}
        @change=${(e) => this.set("POINTS", e.detail.value)}></yaac-curve-editor>
      <div class="help">${l("Drag points or use the arrow keys; double-click the plot to add one. Rows are sorted by x.")} ${typeof t == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /**
   * COLOR/RGBWW: picker and hex code (R/G/B) and a slider plus number field per channel; all write the raw
   * channel constants. The big swatch shows the mixed colour (RGBWW: the approximated light).
   */
  renderMixer(t, e) {
    const n = this.wiredNow(), s = this.entry.input_defaults, o = Mp(this.raw, n, this.liveInputs, s, e), a = xi(o, e), r = Ro(o, e), c = Ns(o.slice(0, 3).map((f) => f ?? 0)), h = e.channels.every((f) => n.has(f)), p = No.every((f) => n.has(f)), d = this.hexDraft ?? Ql(o) ?? "", u = this.hexDraft !== null && !Bo(this.hexDraft), y = (f, v = null) => {
      this.hexDraft = v, f && (this.raw = f);
    }, m = (f, v) => {
      const b = n.has(f), x = o[v], w = b ? void 0 : t.get(f);
      return g`<div class="mix-row">
        <label for="mix-${f}" title=${f}>${Ht(this.entry, f)}</label>
        <input id="mix-${f}" type="range" min="0" max=${Bs(f, e)} step="1" class="ch-${f}" .value=${String(x ?? 0)} ?disabled=${b}
          aria-label=${Ht(this.entry, f)} @input=${(M) => y(Do(this.raw, n, f, Number(M.target.value), e))} />
        <input type="text" inputmode="numeric" class="num ${w ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${Ht(this.entry, f)} ?disabled=${b}
          .value=${b ? x === null ? "" : String(x) : String(this.raw[f] ?? "")}
          placeholder=${b ? "–" : gt(s[f])} title=${b ? l("wired") : l("Default {value}", { value: gt(s[f]) })}
          @input=${(M) => y(Ep(this.raw, n, f, M.target.value, e))} />
        <span class="help">${b ? x === null ? l("wired") : `${l("wired")} · ${l("live")}` : O}</span>
        ${w ? g`<div class="err">${w}</div>` : O}
      </div>`;
    };
    return g`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${a ? "" : "unknown"}" style=${a ? `background:${a};color:${tc(a)}` : ""}
            title=${e.type === zs ? l("Approximation of the light (RGB, white channels and brightness)") : ""}>${r ?? "?"}</div>
          <input type="color" .value=${c} ?disabled=${p} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(f) => y(or(this.raw, n, f.target.value))} />
          <input type="text" class="hex ${u ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${d} ?disabled=${p}
            @input=${(f) => {
      const v = f.target.value;
      y(or(this.raw, n, v), v);
    }}
            @change=${() => {
      u || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${e.channels.map(m)}</div>
        <div class="help">${h ? l("All channels are wired: the color comes from the inputs.") : e.channels.some((f) => n.has(f)) ? l("Only the unwired channels are set here; wired channels follow their wire.") : e.type === zs ? l("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  // -- Balcony / facade -------------------------------------------------------------
  /** FACADE windows as typed (the raw ``windows`` text; unparseable = none). */
  facadeWindows() {
    return mr(String(this.raw.windows ?? "")) ?? [];
  }
  setWindows(t, e = {}) {
    this.winDraft = e, this.set("windows", If(t));
  }
  /** One window cell typed: kept as text, the window takes the number when it parses. */
  typeWindowCell(t, e, n, s) {
    const o = t.map((a) => ({ ...a }));
    if (n === "name") o[e].name = s;
    else {
      const a = Wt(s);
      a !== null && (o[e][n] = a);
    }
    this.setWindows(o, n === "name" ? this.winDraft : { ...this.winDraft, [`${e}:${n}`]: s });
  }
  /** FACADE: a window cell does not parse or a window is not valid (Apply is disabled). */
  facadeProblems() {
    return Object.values(this.winDraft).some((t) => Wt(t) === null || Wt(t) < 0) ? !0 : this.facadeWindows().some((t) => yr(t).length > 0);
  }
  /** FACADE: facade azimuth, one drawing (tabs) with the sun preview, the window table, the balcony collapsed. */
  renderFacade(t) {
    var u, y;
    const e = this.facadeWindows(), n = mr(String(this.raw.windows ?? "")) === null, s = new Map(this.fields.map((m) => [m.key, m])), o = (m) => {
      const f = s.get(m);
      if (!f) return O;
      const v = t.get(m);
      return g`<div class="fac-field">
        <label title=${f.desc}>${m}${f.meta.unit ? g` <span class="unit">[${f.meta.unit}]</span>` : O}</label>
        ${this.renderInput(f, v)}
        ${v ? g`<div class="err">${v}</div>` : O}
      </div>`;
    }, a = s.get("facade_az"), r = t.get("facade_az"), c = jf(this.raw), h = (m) => Number(c[m]) || 0, p = [
      h("ovh_depth") > 0 ? `${l("ceiling")} ${gt(h("ovh_depth"))} m` : "",
      h("wall_l_depth") > 0 ? `${l("left")} ${gt(h("wall_l_depth"))} m` : "",
      h("wall_r_x") > 0 && h("wall_r_depth") > 0 ? `${l("right")} ${gt(h("wall_r_depth"))} m` : ""
    ].filter(Boolean), d = yo.some((m) => t.get(m));
    return g`<h3>${l("Balcony / facade")}</h3>
      ${a ? g`<div class="fac-az">
            <label for="fac-az">facade_az <span class="unit">[°]</span></label>
            <input id="fac-az" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""}
              .value=${String(this.raw.facade_az ?? "")} placeholder=${l("empty")} @input=${(m) => this.set("facade_az", m.target.value)} />
            <div class="help">${a.desc}</div>
            ${r ? g`<div class="err">${r}</div>` : O}
          </div>` : O}
      <yaac-facade-view .geo=${c} .windows=${e} .lat=${((u = this.site) == null ? void 0 : u.lat) ?? null} .lon=${((y = this.site) == null ? void 0 : y.lon) ?? null}></yaac-facade-view>
      <details class="grp" ?open=${d}>
        <summary>${l("Balcony: ceiling and side walls")}<span class="sum">${p.length ? p.join(" · ") : l("none")}</span></summary>
        <div class="help">${l("All lengths in metres. Reference point (red dot): the inner face of the left wall at the glass, on the floor, seen from inside looking out; x runs to the right. Depth 0 = no wall or ceiling, wall height 0 = higher than the windows.")}</div>
        <div class="fac-fields">${yo.map(o)}</div>
      </details>
      ${this.renderFacadeWindows(e, n)}`;
  }
  /** FACADE window table: number, name, the four lengths, delete. */
  renderFacadeWindows(t, e) {
    const n = (s, o, a) => {
      const r = this.winDraft[`${s}:${a}`], c = r !== void 0 && (Wt(r) === null || Wt(r) < 0);
      return g`<input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "bad" : ""}
        aria-label="${Qs(o, s)} ${a}" .value=${r ?? String(o[a])}
        @input=${(h) => this.typeWindowCell(t, s, a, h.target.value)} />`;
    };
    return g`<h3>${l("Windows")}</h3>
      <div class="fac-win">
        <span class="hd wnum" title=${l("Window number: the window input of the blind template")}>#</span><span class="hd wname">${l("Name")}</span>${go.map((s) => g`<span class="hd">${s} [m]</span>`)}<span></span>
        ${t.map((s, o) => {
      const a = yr(s);
      return g`<span class="wnum" title=${l("Window number: the window input of the blind template")}>${o + 1}</span>
            <input class="wname" type="text" autocomplete="off" data-1p-ignore data-lpignore="true" maxlength="40" .value=${s.name}
              aria-label=${l("Name of window {n}", { n: o + 1 })} @input=${(r) => this.typeWindowCell(t, o, "name", r.target.value)} />
            ${go.map((r) => n(o, s, r))}
            <button type="button" title=${l("Delete window")} aria-label=${l("Delete window")} @click=${() => this.setWindows(t.filter((r, c) => c !== o))}>✕</button>
            ${a.length ? g`<div class="err">${a.includes("top") ? l("win_top must be above win_bottom") : l("Lengths must be numbers ≥ 0")}</div>` : O}`;
    })}
      </div>
      ${e ? g`<div class="err">${l("Not valid JSON or YAML")}</div>` : O}
      <div class="fac-win-bar">
        <button type="button" class="port-add" ?disabled=${t.length >= 20}
          @click=${() => this.setWindows([...t, Hf(t, "")])}>+ ${l("Window")}</button>
        <div class="help">${l("# = the window input of a blind (1 = first, 0 = none: the sun counts as on the glass). Removing a window renumbers the ones after it.")}</div>
      </div>`;
  }
  // -- Blind settings ------------------------------------------------------------------
  /** BLIND_CFG: the preset, then one collapsible group per topic with its deviations marked. */
  renderBlindCfg(t) {
    var r;
    const e = this.entry, n = this.currentParams(), s = String(this.raw[In] ?? ""), o = new Map(this.currentFields().map((c) => [c.key, c])), a = ((r = e.meta[In]) == null ? void 0 : r.options) ?? [""];
    return g`<h3>${l("Settings")}</h3>
      <div class="cfg-preset">
        <label for="cfg-preset">${l("Blind type (preset)")}</label>
        <select id="cfg-preset" @change=${(c) => this.set(In, c.target.value)}>
          ${a.map((c) => {
      var h;
      return g`<option value=${c} ?selected=${c === s}>${((h = Ki[c]) == null ? void 0 : h.call(Ki)) ?? c}</option>`;
    })}
        </select>
      </div>
      <div class="help">${l("Empty fields use the value shown in grey: the preset's, else the default. Only deviations are stored; a blind's override input wins over these settings.")}</div>
      ${Xf(e).map(({ group: c, keys: h }) => {
      const p = Zf(e, n, h);
      return g`<details class="grp cfg-group" ?open=${h.some((d) => t.get(d))}>
          <summary>${Gf[c]()}${p.length ? g`<span class="dev-badge">${l("{n} changed", { n: p.length })}</span>` : O}
            <span class="sum">${p.join(", ")}</span></summary>
          <div class="cfg-grid">${h.map((d) => this.renderCfgField(o.get(d), t.get(d), vc(e, n, d)))}</div>
        </details>`;
    })}`;
  }
  renderCfgField(t, e, n) {
    const s = t.meta.unit ? g` <span class="unit">[${t.meta.unit}]</span>` : O, o = `cfg-${t.key}`, a = this.rawOf(t), r = t.kind === "bool" ? g`<input id=${o} type="checkbox" .checked=${!!a} @change=${(h) => this.set(t.key, h.target.checked)} />` : g`<input id=${o} type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e ? "bad" : ""}
            .value=${String(a)} placeholder=${t.default === null ? l("auto") : gt(t.default)}
            @input=${(h) => this.set(t.key, h.target.value)} />`, c = l(n === "set" ? "Changed here" : n === "preset" ? "Changed by the preset" : "Default");
    return g`<div class="cfg-field ${n ?? ""}" title=${c}>
      <label for=${o}>${t.key}${s}</label>
      ${r}
      ${e ? g`<div class="err">${e}</div>` : O}
      ${t.desc ? g`<div class="help">${t.desc}</div>` : O}
    </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? vf(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), n = new Map(e.map(({ f: h, r: p }) => [h.key, p.ok ? void 0 : p.error])), s = this.fields.filter((h) => !h.input && ql(h, this.raw)), o = this.fields.filter((h) => h.input), a = this.idProblem(), r = this.wiredNow(), c = !!a || this.codeProblems() || t.type === hs && this.facadeProblems() || e.some(({ f: h, r: p }) => !p.ok && !(h.input && r.has(h.key)));
    return g`
      <div class="card ${t.code || t.type === hs || t.type === ps || t.type === "INTERP" ? "wide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(h) => h.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>
          <button class="ghost-btn ${this.help ? "on" : ""}" title=${l("Help: what the inputs, outputs and parameters do")}
            aria-pressed=${this.help ? "true" : "false"} @click=${() => this.help = !this.help}>?</button>
          ${this.ghostButton()}</header>
        ${this.help ? this.renderHelp() : g`<div class="body">
          ${t.desc ? (t.type === hs || t.type === ps) && !this.descOpen ? g`<p class="desc clamp" title=${l("Show the whole description")} @click=${() => this.descOpen = !0}>${t.desc}</p>` : g`<p class="desc">${t.desc}</p>` : O}
          ${a ? g`<p class="err">${a}</p>` : O}
          ${this.blockId.trim() !== this.block.id && !a && Object.keys(this.block.expose ?? {}).length ? g`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : O}
          ${this.warning() ? g`<p class="warn">${this.warning()}</p>` : O}
          ${t.code ? this.renderCode() : O}
          ${t.type === "INTERP" ? this.renderCurve() : O}
          ${s.length && t.type !== hs && t.type !== ps ? g`<h3>${l("Parameters")}</h3>${s.map((h) => this.renderField(h, n.get(h.key)))}` : O}
          ${t.type === hs ? this.renderFacade(n) : O}
          ${t.type === ps ? this.renderBlindCfg(n) : O}
          ${qe(t.type) ? this.renderMixer(n, qe(t.type)) : O}
          ${o.length && !qe(t.type) ? g`<h3>${l("Constants at inputs")}</h3>${o.map((h) => this.renderField(h, n.get(h.key)))}` : O}
          ${t.type === "SCALE" ? this.renderScale() : O}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${t.type === "NOTE" ? l("Text") : t.type === "FRAME" ? l("Title") : l("Comment")}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2}
            placeholder=${t.type === "NOTE" ? l("Text of the note") : t.type === "FRAME" ? l("e.g. Outdoor temperature") : l("Shown below the block")} .value=${this.comment}
            @input=${(h) => this.comment = h.target.value}></textarea>
        </div>`}
        <footer>
          ${this.typeActions && t.type === "FRAME" ? g`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : O}
          ${this.typeActions && Gt(t.type) ? g`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : O}
          <button @click=${() => this.close()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${c} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
        ${this.confirmLimits ? this.renderLimitConfirm() : O}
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
    if (!t) return g`<div class="bh-txt ${e}"></div>`;
    const n = e === "in" ? this.liveInputs[t.name] : void 0;
    return g`<div class="bh-txt ${e}">
      <div class="bh-name"><b>${t.label}</b> <span class="bh-type t-${t.type}">${t.type}</span>
        ${t.wired ? g`<span class="bh-val">${l("wired")}${typeof n == "number" ? ` · ${gt(n)}` : ""}</span>` : e === "in" ? g`<span class="bh-val ${t.changed ? "set" : ""}">= ${t.value || "—"}</span>` : O}</div>
      <div class="help">${t.desc || l("No description")}</div></div>`;
  }
  renderHelp() {
    const t = this.entry, e = this.currentParams(), n = t.code ? ci(t, { ports: zn(this.ports) }) : t, s = Nf(n, e, this.wiredNow()), o = zf(s), a = o.length;
    return g`<div class="body bh">
      ${t.desc ? g`<p class="desc">${t.desc}</p>` : O}
      ${a ? g`<div class="bh-cols"><h3 class="in">${s.inputs.length ? l("Inputs") : ""}</h3><span></span><span></span><span></span><h3 class="out">${s.outputs.length ? l("Outputs") : ""}</h3></div>
          <div class="bh-grid" style="--bh-color:${t.color}">
            ${o.map(([r, c], h) => g`
              ${this.renderHelpPort(r, "in")}
              <div class="bh-pin in ${r ? `t-${r.type}` : "none"} ${r != null && r.wired ? "wired" : ""}"></div>
              <div class="bh-body ${h === 0 ? "top" : ""} ${h === a - 1 ? "bottom" : ""}">
                <span class="pn">${(r == null ? void 0 : r.label) ?? ""}</span>
                ${h === 0 ? g`<span class="bh-sym" style="background:${t.color}">${t.symbol}</span>` : g`<span></span>`}
                <span class="pn r">${(c == null ? void 0 : c.label) ?? ""}</span></div>
              <div class="bh-pin out ${c ? `t-${c.type}` : "none"}"></div>
              ${this.renderHelpPort(c, "out")}`)}
          </div>` : O}
      ${s.params.length ? g`<h3>${l("Parameters")}</h3>
          <div class="bh-params">
            ${s.params.map((r) => g`<div class="bh-param">
              <div class="bh-name"><b>${r.key}</b>${r.unit ? g` <span class="unit">[${r.unit}]</span>` : O}</div>
              <div><span class="bh-val ${r.changed ? "set" : ""}">= ${r.value || "—"}</span>
                ${r.changed ? g`<span class="help"> · ${l("Default {value}", { value: r.def || "—" })}</span>` : O}
                <div class="help">${r.desc || l("No description")}</div></div></div>`)}
          </div>` : O}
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
    return Ka(t, e).size || Li(this.ports, t.reserved).size || this.ports.in.length > e.ports || this.ports.out.length > e.ports ? !0 : ao(this.code) > e.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(t) {
    this.ports = t, this.code = jl(this.code, zn(t));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(t, e) {
    const n = kd(this.ports, t, e);
    n !== this.ports && (this.ports = n, this.code = Dd(this.code, zn(n), t, n[t][n[t].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(t, e) {
    var o;
    const n = this.nameBefore;
    this.nameBefore = null;
    const s = (o = this.ports[t][e]) == null ? void 0 : o.name;
    !n || !s || n === s || Li(this.ports, this.entry.code.reserved).has(`${t}:${e}`) || (this.code = Nd(this.code, n, s));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(t, e, n) {
    const s = this.ports[t][e];
    if (t === "in" && s.name in this.raw && (n.name !== void 0 && n.name !== s.name || n.type && n.type !== s.type)) {
      const o = { ...this.raw };
      (!n.type || n.type === s.type) && (o[n.name] = o[s.name]), delete o[s.name], this.raw = o;
    }
    this.setPorts(Md(this.ports, t, e, n));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(t) {
    return this.raw[t.key] ?? (t.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const t = { code: this.code, ports: zn(this.ports), limits: Js(this.entry.code, this.limitValues()) };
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
      const u = Ad(e.type, d);
      r({ default: u.ok ? u.value : d });
    };
    return g`<div class="prow port-row">
      <input type="text" class="pname ${s === "name" || s === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${e.name} @input=${(d) => r({ name: d.target.value.trim() })}
        @focus=${() => this.nameBefore = e.name} @change=${() => this.finishRename(t, n)} />
      <select aria-label=${l("Type")} .value=${e.type} @change=${(d) => r({ type: d.target.value })}>
        ${o.types.map((d) => g`<option value=${d} ?selected=${d === e.type}>${d}</option>`)}
      </select>
      ${t === "in" ? g`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${e.invalid ?? "skip"}
            @change=${(d) => r({ invalid: d.target.value })}>
            ${o.invalid.map((d) => {
      var u;
      return g`<option value=${d} ?selected=${d === (e.invalid ?? "skip")}>${((u = qi[d]) == null ? void 0 : u.call(qi)) ?? d}</option>`;
    })}
          </select>` : O}
      ${c ? g`<input type="text" class="pdef ${s === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${Od(e.type, e.default)}
            @change=${(d) => h(d.target.value)} />` : O}
      <button type="button" title=${l("Move up")} ?disabled=${n === 0} @click=${() => this.setPorts(Va(this.ports, t, n, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${n === a.length - 1} @click=${() => this.setPorts(Va(this.ports, t, n, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts(Sd(this.ports, t, n))}>✕</button>
      <input type="text" class="pdesc" autocomplete="off" data-1p-ignore data-lpignore="true" aria-label=${l("Description")}
        placeholder=${l("Description (tooltip)")} .value=${e.desc ?? ""} @change=${(d) => r({ desc: d.target.value })} />
      ${s ? g`<div class="err">${((p = Gi[s]) == null ? void 0 : p.call(Gi)) ?? s}</div>` : O}
    </div>`;
  }
  renderPorts(t) {
    const e = this.entry.code, n = this.limitValues().ports || e.limits.ports, s = Li(this.ports, e.reserved), o = this.ports[t];
    return g`<h3>${l(t === "in" ? "Inputs" : "Outputs")}</h3>
      ${o.map((a, r) => this.renderPortRow(t, a, r, s.get(`${t}:${r}`)))}
      ${o.length > n ? g`<div class="err">${l("At most {n}", { n })}</div>` : O}
      <button type="button" class="port-add" ?disabled=${o.length >= n} @click=${() => this.addPortTo(t, n)}>
        + ${l(t === "in" ? "Input" : "Output")}</button>
      ${o.length === n ? g`<div class="help">${l("At most {n}: raise the limit under Limits for more.", { n })}</div>` : O}`;
  }
  renderLimits() {
    const t = this.entry.code, e = this.limitValues(), n = Ka(t, e), s = Object.keys(Js(t, e)).length;
    return g`<details class="limits" ?open=${s > 0 || n.size > 0}>
      <summary>${l("Limits")}${s ? ` (${l("{n} changed", { n: s })})` : ""}</summary>
      ${Object.keys(t.limits).map((o) => {
      var r;
      const a = n.get(o);
      return g`<div class="row">
          <label>${((r = Nn[o]) == null ? void 0 : r.call(Nn)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${a ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${a ? g`<div class="err">${this.limitProblemText(o, a)}</div>` : O}
            <div class="help">${l("Default {value}", { value: t.limits[o] })} · ${Ao(t, o) ? l("no maximum") : l("max. {n}", { n: t.max[o] ?? "" })}</div>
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
    const t = this.entry.code, e = this.codePolicy, n = this.limitValues(), s = ao(this.code), o = Td(this.checkErrors ?? []), a = () => this.renderRoot.querySelector("yaac-code-editor");
    return g`
      ${e && !e.code ? g`<p class="warn">${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : O}
      ${e != null && e.imports ? g`<p class="warn">${l("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : O}
      <h3>${l("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((r) => r.line > 0)}
        @change=${(r) => {
      this.code = r.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${s > (n.chars || t.limits.chars) ? "err" : "help"}>${l("{n} of {max} characters", { n: s, max: n.chars || t.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? g`<span class="ok">${l("No problems found")}</span>` : O}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? l("Checking…") : l("Check")}</button>
      </div>
      ${o.length ? g`<ul class="code-errors">${o.map(
      (r) => g`<li class="err">${r.line ? g`<a href="#" @click=${(c) => {
        var h;
        c.preventDefault(), (h = a()) == null || h.goto(r.line);
      }}>${l("line {n}", { n: r.line })}</a>: ${qt(r.text)}` : qt(r.text)}</li>`
    )}</ul>` : O}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const t = this.entry.code, e = oo(t, this.limitValues()), n = Object.entries(e).map(([s, o]) => {
      var a;
      return `${((a = Nn[s]) == null ? void 0 : a.call(Nn)) ?? s}: ${o} (${l("default")} ${t.limits[s]})`;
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
sa.styles = [_n, Bf];
let ht = sa;
dt([
  I({ attribute: !1 })
], ht.prototype, "block");
dt([
  I({ attribute: !1 })
], ht.prototype, "entry");
dt([
  I({ attribute: !1 })
], ht.prototype, "wired");
dt([
  I({ attribute: !1 })
], ht.prototype, "refNames");
dt([
  I({ attribute: !1 })
], ht.prototype, "states");
dt([
  I({ attribute: !1 })
], ht.prototype, "baseUrl");
dt([
  I({ attribute: !1 })
], ht.prototype, "idError");
dt([
  I({ attribute: !1 })
], ht.prototype, "liveInputs");
dt([
  I({ type: Boolean })
], ht.prototype, "typeActions");
dt([
  I({ attribute: !1 })
], ht.prototype, "codePolicy");
dt([
  I({ attribute: !1 })
], ht.prototype, "codeCheck");
dt([
  I({ attribute: !1 })
], ht.prototype, "site");
dt([
  z()
], ht.prototype, "code");
dt([
  z()
], ht.prototype, "ports");
dt([
  z()
], ht.prototype, "limits");
dt([
  z()
], ht.prototype, "checkErrors");
dt([
  z()
], ht.prototype, "checking");
dt([
  z()
], ht.prototype, "confirmLimits");
dt([
  z()
], ht.prototype, "raw");
dt([
  z()
], ht.prototype, "comment");
dt([
  z()
], ht.prototype, "blockId");
dt([
  z()
], ht.prototype, "expose");
dt([
  z()
], ht.prototype, "hand");
dt([
  z()
], ht.prototype, "retain");
dt([
  z()
], ht.prototype, "hexDraft");
dt([
  z()
], ht.prototype, "copied");
dt([
  z()
], ht.prototype, "help");
dt([
  z()
], ht.prototype, "winDraft");
dt([
  z()
], ht.prototype, "descOpen");
Bt("yaac-block-dialog", ht);
var Qf = Object.defineProperty, Re = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Qf(t, e, s), s;
};
const ia = class ia extends Me {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.sheetsOn = {}, this.groups = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : t.key === "Enter" && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.sheetsOn = Object.fromEntries(pe(this.plan).map((t) => [t.id, _e(t)])), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: Wt(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(Ya(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled, sheetsOn: { ...this.sheetsOn } };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = Ya(this.values), e = (n) => (s) => n(s.target.value);
    return g`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((n) => this.name = n)} />
            ${t.name ? g`<div class="err">${t.name}</div>` : O}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(Ae)} .value=${this.group} .options=${this.groups}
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
                ${t.cycle_ms ? g`<div class="err">${t.cycle_ms}</div>` : O}</div></div>` : O}
          <div class="row"><label>${l("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(n) => this.enabled = n.target.checked} />${l("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? l("Takes effect on the next save.") : l("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
          <div class="row"><label>${l("Sheets")}</label><div>
            ${pe(this.plan).map(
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
ia.styles = _n;
let oe = ia;
Re([
  I({ attribute: !1 })
], oe.prototype, "plan");
Re([
  I({ type: Boolean })
], oe.prototype, "saved");
Re([
  z()
], oe.prototype, "name");
Re([
  z()
], oe.prototype, "mode");
Re([
  z()
], oe.prototype, "cycle");
Re([
  z()
], oe.prototype, "enabled");
Re([
  z()
], oe.prototype, "group");
Re([
  z()
], oe.prototype, "sheetsOn");
Re([
  I({ attribute: !1 })
], oe.prototype, "groups");
Bt("yaac-plan-dialog", oe);
var tm = Object.defineProperty, Ds = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && tm(t, e, s), s;
};
const oa = class oa extends Me {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(us)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((n) => this.picked.has(us(n))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const n = new Set(this.picked);
    e ? n.add(us(t)) : n.delete(us(t)), this.picked = n;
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
      (t) => g`<label class="check"><input type="checkbox" .checked=${this.picked.has(us(t))}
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
oa.styles = _n;
let Qe = oa;
Ds([
  I()
], Qe.prototype, "from");
Ds([
  I()
], Qe.prototype, "to");
Ds([
  I()
], Qe.prototype, "planId");
Ds([
  I({ attribute: !1 })
], Qe.prototype, "links");
Ds([
  z()
], Qe.prototype, "picked");
const us = (i) => `${i.plan_id}/${i.block_id}`;
Bt("yaac-ref-rename-dialog", Qe);
var em = Object.defineProperty, Si = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && em(t, e, s), s;
};
const Fs = 140, Vs = 30, aa = class aa extends Me {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = wu(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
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
    const t = dr(this.inputs, this.rows);
    Object.keys(t.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: t.signals }));
  }
  renderInput(t) {
    const e = this.rows[t.id] ?? { kind: "", raw: {} }, n = e.kind ? pc(e.kind, t.type, e.raw) : null, s = (n == null ? void 0 : n.errors) ?? {}, o = n && !Object.keys(s).length ? uu(n.spec, t.type, Hi(n.spec)) : null;
    return g`<div class="sig">
      <div class="head">
        <div class="name">${t.id} <span class="src">${t.source ? `(${t.source})` : ""} · ${t.type}</span></div>
        ${o ? g`<svg width=${Fs} height=${Vs} viewBox="0 0 ${Fs} ${Vs}" role="img"
              aria-label=${l("Preview over {span}", { span: bn(Hi(n.spec)) })}>
              <title>${l("Preview over {span}", { span: bn(Hi(n.spec)) })}</title>
              ${B`<rect width=${Fs} height=${Vs} rx="4"></rect><path d=${fu(o, Fs, Vs)}></path>`}</svg>` : O}
        <select aria-label=${l("Signal of {id}", { id: t.id })}
          @change=${(a) => this.setRow(t.id, $u(e, a.target.value, t.type))}>
          <option value="" ?selected=${!e.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${$i(t.type).map((a) => g`<option value=${a} ?selected=${e.kind === a}>${dc(a)}</option>`)}
        </select>
      </div>
      ${e.kind ? g`<div class="fields">
            ${Object.entries(e.raw).map(([a, r]) => {
      const c = lu(a), h = c === "s" && typeof r == "string" ? Number(r.replace(",", ".")) : NaN;
      return g`<label class="field">
                <span>${cu(a)}${c ? g` <span class="hint">[${c}]</span>` : O}</span>
                ${typeof r == "boolean" ? g`<span class="check"><input type="checkbox" .checked=${r}
                      @change=${(p) => this.setField(t.id, a, p.target.checked)} />${l(r ? "on" : "off")}</span>` : g`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${s[a] ? "bad" : ""} .value=${r}
                      @input=${(p) => this.setField(t.id, a, p.target.value)} />`}
                ${s[a] ? g`<span class="err">${s[a]}</span>` : g`<span class="hint">${Number.isFinite(h) && h >= 60 ? bn(h) : ""}</span>`}
              </label>`;
    })}
          </div>` : O}
    </div>`;
  }
  render() {
    const t = Object.keys(dr(this.inputs, this.rows).errors).length > 0;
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
aa.styles = [
  _n,
  It`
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
let Mn = aa;
Si([
  I({ attribute: !1 })
], Mn.prototype, "inputs");
Si([
  I({ attribute: !1 })
], Mn.prototype, "signals");
Si([
  I()
], Mn.prototype, "mode");
Si([
  z()
], Mn.prototype, "rows");
Bt("yaac-signal-dialog", Mn);
const xr = 50;
function jn(i) {
  var e;
  const t = (e = i.sim) == null ? void 0 : e.scenarios;
  return Array.isArray(t) ? t.filter((n) => n && typeof n.name == "string") : [];
}
function nm(i, t, e) {
  const n = { name: t, overrides: structuredClone(e) }, s = i.findIndex((o) => o.name === t);
  return s < 0 ? [...i, n] : i.map((o, a) => a === s ? n : o);
}
function sm(i, t) {
  return i.filter((e) => e.name !== t);
}
function im(i) {
  const t = new Set(i.map((n) => n.name));
  let e = i.length + 1;
  for (; t.has(l("Scenario {n}", { n: e })); ) e++;
  return l("Scenario {n}", { n: e });
}
function wr(i, t) {
  return t.trim() ? !i.some((e) => e.name === t) && i.length >= xr ? l("At most {n} scenarios per plan", { n: xr }) : "" : l("Enter a name");
}
function bc(i) {
  const t = i.overrides.length;
  if (!t) return l("No changes");
  const e = Math.max(...i.overrides.map((n) => Number(n.dt) || 0));
  return l("{n} changes within +{time}", { n: t, time: bn(e) });
}
function om(i) {
  return i.overrides.map((t) => `+${bn(t.dt)}  ${$r[t.kind] ? l($r[t.kind]) : t.kind} ${t.key}${t.kind === "release" ? "" : ` = ${JSON.stringify(t.value)}`}`);
}
const $r = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal"
};
function Xi(i, t) {
  return t && jn(i).some((e) => e.name === t) ? t : "";
}
class am {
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
var rm = Object.defineProperty, Vo = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && rm(t, e, s), s;
};
const ra = class ra extends Me {
  constructor() {
    super(...arguments), this.scenarios = [], this.canSave = !1, this.name = "", this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = im(this.scenarios), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  save() {
    const t = this.name.trim();
    !this.canSave || wr(this.scenarios, t) || this.dispatchEvent(new CustomEvent("save", { detail: { name: t } }));
  }
  render() {
    const t = this.name.trim(), e = wr(this.scenarios, t), n = this.scenarios.some((s) => s.name === t);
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
      (s) => g`<div class="item" title=${om(s).join(`
`)}>
                  <div class="what"><b>${s.name}</b><span>${bc(s)}</span></div>
                  <button title=${l("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: s.name } }))}>${l("Delete")}</button>
                </div>`
    ) : g`<div class="help">${l("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
ra.styles = [
  _n,
  It`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `
];
let Jn = ra;
Vo([
  I({ attribute: !1 })
], Jn.prototype, "scenarios");
Vo([
  I({ type: Boolean })
], Jn.prototype, "canSave");
Vo([
  z()
], Jn.prototype, "name");
Bt("yaac-scenario-dialog", Jn);
function we(i) {
  return Array.isArray(i) ? `[${i.map(we).join(",")}]` : i && typeof i == "object" ? `{${Object.keys(i).filter((t) => i[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${we(i[t])}`).join(",")}}` : JSON.stringify(i);
}
const kr = /* @__PURE__ */ new Set(["x", "y", "sheet"]), lm = ["name", "group", "mode", "cycle_ms", "sheets"];
function Sr(i, t) {
  return Object.fromEntries(Object.entries(i).filter(([e]) => !t.has(e)));
}
const Mr = (i) => `${i.from[0]}.${i.from[1]}>${i.to[0]}.${i.to[1]}${i.delay ? "~" : ""}`;
function cm(i, t) {
  const e = new Map(i.blocks.map((v) => [v.id, v])), n = new Map(t.blocks.map((v) => [v.id, v])), s = [...n.keys()].filter((v) => !e.has(v)), o = [...e.keys()].filter((v) => !n.has(v)), a = [], r = [];
  for (const [v, b] of e) {
    const x = n.get(v);
    x && (we(Sr(b, kr)) !== we(Sr(x, kr)) ? a.push(v) : we(b) !== we(x) && r.push(v));
  }
  const c = new Map(i.wires.map((v) => [Mr(v), v])), h = new Map(t.wires.map((v) => [Mr(v), v])), p = [...h.keys()].filter((v) => !c.has(v)).length, d = [...c.keys()].filter((v) => !h.has(v)).length, u = [...c].filter(([v, b]) => h.has(v) && we(b) !== we(h.get(v))).length, y = lm.filter((v) => we(i[v] ?? (v === "group" ? "" : null)) !== we(t[v] ?? (v === "group" ? "" : null))), m = s.length + o.length + a.length + p + d + y.length, f = r.length + u;
  return {
    blocksAdded: s,
    blocksRemoved: o,
    blocksChanged: a,
    blocksMoved: r,
    wiresAdded: p,
    wiresRemoved: d,
    wiresRerouted: u,
    settings: y,
    layoutOnly: !m && f > 0,
    same: !m && !f
  };
}
function hm(i) {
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
function dm(i) {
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
function pm(i) {
  return i < 1e3 ? `${i} B` : i < 1e6 ? `${(i / 1e3).toFixed(i < 1e4 ? 1 : 0)} kB` : `${(i / 1e6).toFixed(1)} MB`;
}
var um = Object.defineProperty, ss = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && um(t, e, s), s;
};
function mi(i) {
  return i ? new Date(i * 1e3).toLocaleString(Gc(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const la = class la extends Me {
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
    const e = dm(t.kind);
    return g`${e || "—"}${t.restored_from !== void 0 ? g` <span class="tag">${l("from revision {rev}", { rev: t.restored_from })}</span>` : O}
      ${t.note ? g`<div class="note">${t.note}</div>` : O}`;
  }
  row(t) {
    return g`<tr class=${this.viewing === t.rev ? "on" : ""}>
      <td class="num">${t.rev}</td>
      <td>${mi(t.ts)}</td>
      <td>${t.user ?? "—"}</td>
      <td class="what">${this.what(t)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: t.summary.blocks, w: t.summary.wires, s: t.summary.sheets })}>
        ${t.summary.blocks} / ${t.summary.wires}</td>
      <td class="num">${pm(t.size)}</td>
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
                    ${e ? g`<tr class="cur"><td class="num">${e.rev}</td><td>${mi(e.ts)}</td><td>${e.user ?? "—"}</td>
                          <td class="what">${this.what(e)}</td><td></td><td></td><td class="act"><span class="tag">${l("current")}</span></td></tr>` : O}
                    ${t.revisions.map((n) => this.row(n))}
                  </tbody>
                </table>
                ${t.revisions.length ? O : g`<p class="desc">${l("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${l("Restoring saves the old version as a new revision, so it can be undone.")}</p>` : g`<p class="desc">${l("Loading…")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
la.styles = [
  _n,
  It`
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
let ze = la;
ss([
  I({ attribute: !1 })
], ze.prototype, "api");
ss([
  I()
], ze.prototype, "planId");
ss([
  I()
], ze.prototype, "planName");
ss([
  I({ type: Number })
], ze.prototype, "viewing");
ss([
  z()
], ze.prototype, "data");
ss([
  z()
], ze.prototype, "error");
Bt("yaac-history-dialog", ze);
function Mi(i, t) {
  const e = i.filter((s) => s.type === vt).map((s) => ({ id: s.id, r: ie(s, Z(t, s)) })).sort((s, o) => s.r.w * s.r.h - o.r.w * o.r.h), n = /* @__PURE__ */ new Map();
  for (const s of i) {
    const o = ie(s, Z(t, s)), a = e.find((r) => r.id !== s.id && _o(r.r, o));
    a && n.set(s.id, a.id);
  }
  return n;
}
function qn(i, t, e) {
  const n = [...e].map((o) => i.find((a) => a.id === o && a.type === vt)).filter((o) => !!o).map((o) => ({ id: o.id, r: ie(o, Z(t, o)) })), s = /* @__PURE__ */ new Set();
  for (const o of i) {
    const a = ie(o, Z(t, o));
    n.some((r) => r.id !== o.id && _o(r.r, a)) && s.add(o.id);
  }
  return s;
}
const ys = (i) => i.type === vt && i.params.collapsed === !0;
function xc(i, t, e, n) {
  return {
    type: `${vt}:${i.id}`,
    category: "area",
    symbol: "",
    color: fm,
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
const fm = "#78909c", Er = (i) => (i.comment ?? "").split(/\r?\n/)[0].trim();
function _r(i, t, e, n) {
  return t.filter((s) => n.test(s.type) && e.get(s.id) === i.id).sort((s, o) => s.y - o.y || s.x - o.x);
}
const Hn = (i, t, e) => `${i}|${t}|${e}`;
function mm(i, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, n = i.filter(ys);
  if (!n.length) return e;
  e.hidden = qn(i, t, n.map((o) => o.id));
  const s = Mi(i, t);
  for (const o of n) {
    if (e.hidden.has(o.id)) continue;
    const a = _r(o, i, s, Je), r = _r(o, i, s, Ze), c = (x) => String(x.params.name ?? "") || x.id, h = (x) => Math.max(0, ...x.map((w) => c(w).length)), p = Es(o.params), d = Math.max(p.w, no + 40, ut((h(a) + h(r)) * 7 + 40, _), ut(Er(o).length * 7 + 50, _)), u = Qt + Math.max(a.length, r.length, 1) * Ut, y = (x) => Qt + x * Ut + Ut / 2, m = [
      ...a.map((x, w) => ({ name: x.id, dir: "in", x: 0, y: y(w) })),
      ...r.map((x, w) => ({ name: x.id, dir: "out", x: d, y: y(w) }))
    ], f = Object.fromEntries([...a, ...r].map((x) => [x.id, c(x)])), v = (x) => {
      var w;
      return ((w = Z(t, x)) == null ? void 0 : w.inputs.IN) ?? "REAL";
    }, b = xc(
      o,
      a.map((x) => ({ name: x.id, type: v(x) })),
      r.map((x) => ({ name: x.id, type: v(x) })),
      { w: d, h: u, ports: m, labels: f, collapsed: !0, area: p }
    );
    b.symbol = Er(o), e.stand.set(o.id, { block: { id: o.id, type: b.type, x: o.x, y: o.y, params: {} }, entry: b });
    for (const x of a)
      e.shown.set(Hn(x.id, "IN", "in"), { id: o.id, port: x.id }), e.real.set(Hn(o.id, x.id, "in"), { id: x.id, port: "IN" });
    for (const x of r)
      e.shown.set(Hn(x.id, "OUT", "out"), { id: o.id, port: x.id }), e.real.set(Hn(o.id, x.id, "out"), { id: x.id, port: "OUT" });
  }
  return e;
}
function ym(i, t, e, n) {
  const s = (c, h) => e.filter((p) => c.test(p.type)).flatMap((p) => {
    const d = Ct(p, Z(n, p)).find((u) => u.dir === h);
    return d ? [{ name: p.id, dir: h, x: h === "in" ? 0 : t.width, y: d.y - i.y, type: Z(n, p).inputs.IN }] : [];
  }).sort((p, d) => p.y - d.y), o = s(Je, "in"), a = s(Ze, "out"), r = xc(i, o, a, {
    w: t.width,
    h: t.height,
    ports: [...o, ...a].map(({ name: c, dir: h, x: p, y: d }) => ({ name: c, dir: h, x: p, y: d }))
  });
  return { block: { id: i.id, type: r.type, x: i.x, y: i.y, params: {} }, entry: r };
}
const gm = /^(IN_|OUT_|REF_|NET_)|^FORECAST$/, wc = /^[A-Za-z0-9_]+$/, Ar = 2 * _, $c = (i) => Je.test(i.type) || Ze.test(i.type), bo = (i, t) => i.y - t.y || i.x - t.x;
function Or(i, t) {
  const e = i.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", n = new Set(t);
  if (!n.has(e)) return e;
  let s = 2;
  for (; n.has(`${e}_${s}`); ) s++;
  return `${e}_${s}`;
}
function kc(i, t, e, n) {
  const s = [];
  for (const o of i)
    gm.test(o.type) ? s.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !n.has(o.id) && Object.keys(o.expose ?? {}).length ? s.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !n.has(o.id) && Object.keys(o.hand ?? {}).length && s.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && s.push(l("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const a = o.map((c) => String(c.params.name ?? "").trim());
    a.some((c) => !c) && s.push(l("Every area connection needs a name"));
    const r = [...new Set(a.filter((c, h) => c && a.indexOf(c) !== h))];
    r.length && s.push(l("Connection names used twice: {names}", { names: r.join(", ") }));
  }
  return s;
}
function Cr(i, t, e) {
  const n = structuredClone(i);
  return delete n.sheet, delete n.expose, delete n.hand, n.x += t, n.y += e, n;
}
function vm(i, t, e) {
  const n = structuredClone(i);
  return n.x != null && (n.x += t), n.xa != null && (n.xa += t), n.xb != null && (n.xb += t), n.y != null && (n.y += e), n;
}
function Pr(i, t, e) {
  var x;
  const n = i.block(t);
  if ((n == null ? void 0 : n.type) !== vt) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const s = i.plan.blocks, o = qn(s, i.catalog, [t]), a = Mi(s, i.catalog), r = s.filter((w) => a.get(w.id) === t && $c(w)), c = r.filter((w) => Je.test(w.type)).sort(bo), h = r.filter((w) => Ze.test(w.type)).sort(bo), p = new Set(r.map((w) => w.id)), d = s.filter((w) => o.has(w.id)), u = kc(d, c, h, p), y = new Set(c.map((w) => w.id)), m = new Set(h.map((w) => w.id));
  for (const w of i.plan.wires) {
    const M = o.has(w.from[0]), $ = o.has(w.to[0]);
    M !== $ && ($ && !(y.has(w.to[0]) && w.to[1] === "IN") && u.push(l("Wire {from} → {to} enters the area outside its connections", { from: w.from.join("."), to: w.to.join(".") })), M && !(m.has(w.from[0]) && w.from[1] === "OUT") && u.push(l("Wire {from} → {to} leaves the area outside its connections", { from: w.from.join("."), to: w.to.join(".") })));
  }
  e.name.trim() || u.push(l("Name missing")), wc.test(e.id) || u.push(l("Id: only letters, digits and _"));
  const f = Ar - Math.round(n.x / _) * _, v = Ar - Math.round(n.y / _) * _;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((x = e.desc) == null ? void 0 : x.trim()) ?? "",
    rev: 0,
    inputs: c.map((w) => w.id),
    outputs: h.map((w) => w.id),
    blocks: [Cr(n, f, v), ...d.map((w) => Cr(w, f, v))],
    wires: i.plan.wires.filter((w) => o.has(w.from[0]) && o.has(w.to[0])).map((w) => vm(w, f, v))
  }, problems: u };
}
function bm(i, t, e) {
  var y, m, f, v;
  const n = i.block(t), s = qn(i.plan.blocks, i.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...s]), a = i.newId(wn(e.id)), r = { id: a, type: wn(e.id), x: n.x, y: n.y, params: {} }, c = [];
  for (const b of e.inputs) (m = (y = i.block(b)) == null ? void 0 : y.neg) != null && m.includes("IN") && c.push(b);
  c.length && (r.neg = c);
  for (const b of e.outputs) {
    const x = i.block(b);
    (f = x == null ? void 0 : x.expose) != null && f.OUT && ((r.expose ?? (r.expose = {}))[b] = structuredClone(x.expose.OUT)), (v = x == null ? void 0 : x.hand) != null && v.OUT && ((r.hand ?? (r.hand = {}))[b] = structuredClone(x.hand.OUT));
  }
  n.sheet && (r.sheet = n.sheet);
  const h = new Set(e.inputs), p = new Set(e.outputs), d = [];
  for (const b of i.plan.wires) {
    const x = o.has(b.from[0]), w = o.has(b.to[0]);
    x !== w && (w && h.has(b.to[0]) && d.push({ from: b.from, to: [a, b.to[0]], ...b.delay ? { delay: !0 } : {} }), x && p.has(b.from[0]) && d.push({ from: [a, b.from[0]], to: b.to, ...b.delay ? { delay: !0 } : {} }));
  }
  const u = i.plan.blocks.filter((b) => o.has(b.id)).map((b) => b.id);
  return { cmd: new Dn([new Fl(u), new hi([r], d)], l("Replace area with block")), id: a };
}
const xm = (i) => `${tn}${i}`;
function Sc(i) {
  const t = ml(xm(i.id), i.name);
  return t.rev = i.rev, t.blocks = structuredClone(i.blocks), t.wires = structuredClone(i.wires), t;
}
function wm(i, t, e) {
  const n = Sc(i), s = /* @__PURE__ */ new Set();
  for (const o of n.blocks)
    i.inputs.includes(o.id) && (e.has(o.id) ? s.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: n, fed: s };
}
function $m(i, t, e) {
  const n = i.blocks.map((m) => {
    const f = structuredClone(m);
    return delete f.sheet, f;
  }), s = Mi(n, t), o = n.filter((m) => m.type === vt && !s.has(m.id)), a = o.length === 1 ? o[0].id : void 0, r = n.filter((m) => $c(m) && (!s.has(m.id) || s.get(m.id) === a)), c = (m, f) => {
    const v = new Set(f.map((x) => x.id)), b = m.filter((x) => v.has(x));
    return [...b, ...f.filter((x) => !b.includes(x.id)).sort(bo).map((x) => x.id)];
  }, h = r.filter((m) => Je.test(m.type)), p = r.filter((m) => Ze.test(m.type)), d = new Set(r.map((m) => m.id)), u = kc(n, h, p, d);
  n.some((m) => m.type === wn(e.id)) && u.push(l("A block type cannot contain itself"));
  for (const m of n)
    d.has(m.id) && (delete m.expose, delete m.hand);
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
function km(i, t) {
  return [
    ...Object.entries(i.plans).map(([n, s]) => `• ${l("Plan")} ${t(n)}: ${s[0] ?? ""}`),
    ...Object.entries(i.types).map(([n, s]) => `• ${l("Block type")} ${n}: ${s[0] ?? ""}`)
  ].join(`
`);
}
var Sm = Object.defineProperty, ue = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Sm(t, e, s), s;
};
const ca = class ca extends Me {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || Or(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : wc.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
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
        <header @pointerdown=${this.onHeaderDown}><div><h2>${s}</h2>${n ? O : g`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = Or(this.name, this.taken));
    }} />
            <div class="help">${l("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${n ? g`<div class="row"><label>${l("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? g`<div class="err">${t}</div>` : g`<div class="help">${l("Cannot be changed later.")}</div>`}</div></div>` : O}
          <div class="row"><label>${l("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${n ? g`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${l("Replace the area with the new block")}</label>
                <div class="help">${l("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? g`<div class="row"><label>${l("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : O}
          ${e.length ? g`<div class="err">${e.map((o) => g`<div>• ${o}</div>`)}</div>` : O}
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
ca.styles = _n;
let Xt = ca;
ue([
  I()
], Xt.prototype, "mode");
ue([
  I()
], Xt.prototype, "typeId");
ue([
  I()
], Xt.prototype, "typeName");
ue([
  I()
], Xt.prototype, "desc");
ue([
  I({ attribute: !1 })
], Xt.prototype, "taken");
ue([
  I({ attribute: !1 })
], Xt.prototype, "problems");
ue([
  I({ attribute: !1 })
], Xt.prototype, "usedBy");
ue([
  z()
], Xt.prototype, "name");
ue([
  z()
], Xt.prototype, "newId");
ue([
  z()
], Xt.prototype, "text");
ue([
  z()
], Xt.prototype, "replace");
Bt("yaac-type-dialog", Xt);
function Mc(i, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(i.plan.blocks.filter((n) => e.has(n.id))),
    wires: structuredClone(i.plan.wires.filter((n) => e.has(n.from[0]) && e.has(n.to[0])))
  };
}
function Mm(i) {
  try {
    const t = JSON.parse(i);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? { ...t, blocks: Oo(t.blocks) } : null;
  } catch {
    return null;
  }
}
function Tr(i, t, e, n) {
  const s = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), a = t.blocks.filter((h) => i.catalog.has(h.type)).map((h) => {
    const p = i.newId(h.type, s);
    return s.add(p), o.set(h.id, p), { ...structuredClone(h), id: p, x: h.x + e, y: h.y + n };
  }), r = t.wires.filter((h) => o.has(h.from[0]) && o.has(h.to[0])).map((h) => ({ ...h, from: [o.get(h.from[0]), h.from[1]], to: [o.get(h.to[0]), h.to[1]] }));
  Vd(a);
  const c = new hi(a, r);
  return c.label = l("Paste"), c;
}
function Em(i, t, e, n) {
  const s = Mc(i, t), o = Math.min(...s.blocks.map((r) => r.x)), a = Math.min(...s.blocks.map((r) => r.y));
  for (const r of s.blocks)
    r.x -= o, r.y -= a, delete r.sheet, delete r.hand;
  return { id: n, name: e.trim(), blocks: s.blocks, wires: s.wires };
}
function _m(i, t) {
  const e = `snip_${i.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, n = new Set(t);
  let s = e;
  for (let o = 2; n.has(s); o++) s = `${e}_${o}`;
  return s;
}
const zr = 1600, Am = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0, centre: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0, centre: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0, centre: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0, centre: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], Om = 2, Cm = _, Pm = 2 * _, Ji = 4, Nr = 5 * _, Tm = 2, zm = [1, 3 / 4, 9 / 16], Nm = 1.25, Bm = 3, Rm = 6, Dm = 2 * _, Lm = 26, Im = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), xo = /^(OUT_|REF_OUT_|AREA_OUT_)/;
function Br(i, t, e, n, s = /* @__PURE__ */ new Set(), o = Cm) {
  var me, en, ae;
  const a = new Map(i.map((k) => [k.id, k])), r = (k) => {
    const A = a.get(k);
    return Vt(Z(e.catalog, A), A.params, A.comment);
  }, c = new Map(i.map((k) => [k.id, Sl(k, r(k.id).w)])), h = (k) => c.get(k).ext, p = (k) => Object.keys(te(Z(e.catalog, a.get(k)), a.get(k).params)), d = new Map(
    i.map((k) => {
      const A = new Set(p(k.id).filter((U) => !s.has(`${k.id}.${U}`)));
      return [k.id, sp(k, Z(e.catalog, k), A)];
    })
  ), u = (k) => Math.max(h(k), d.get(k)), y = new Map(i.map((k) => [k.id, []])), m = new Map(i.map((k) => [k.id, []]));
  for (const k of t)
    k.from[0] !== k.to[0] && ((me = y.get(k.to[0])) == null || me.push(k), (en = m.get(k.from[0])) == null || en.push(k));
  for (const [k, A] of y) {
    const U = p(k);
    A.sort((K, j) => U.indexOf(K.to[1]) - U.indexOf(j.to[1]));
  }
  const f = (k) => !y.get(k).length, v = (k) => new Set(y.get(k).filter((A) => f(A.from[0])).map((A) => A.from[0])), b = (k) => new Set(m.get(k).map((A) => A.to[0])), x = (k, A) => {
    const U = /* @__PURE__ */ new Set([k]), K = [k];
    for (; K.length; )
      for (const j of b(K.pop())) {
        if (j === A) return !0;
        U.has(j) || U.add(j) && K.push(j);
      }
    return !1;
  }, w = new Set(i.filter((k) => v(k.id).size >= Ji).map((k) => k.id)), M = (k, A) => k !== A && w.has(A) && !x(k, A) && !x(A, k), $ = new Set([...w].filter((k) => [...v(k)].some((A) => [...b(A)].some((U) => M(k, U))))), P = new Map(i.map((k) => [k.id, []])), N = /* @__PURE__ */ new Map(), S = (k) => {
    N.set(k, 1);
    for (const A of m.get(k)) {
      const U = A.to[0];
      N.get(U) !== 1 && (P.get(k).includes(U) || P.get(k).push(U), N.has(U) || S(U));
    }
    N.set(k, 2);
  }, L = [...i].sort((k, A) => k.y - A.y || k.x - A.x);
  L.forEach((k) => f(k.id) && !N.has(k.id) && S(k.id)), L.forEach((k) => !N.has(k.id) && S(k.id));
  const F = new Map(i.map((k) => [k.id, /* @__PURE__ */ new Set()]));
  for (const [k, A] of P) for (const U of A) F.get(U).add(k);
  const Q = /* @__PURE__ */ new Map(), _t = /* @__PURE__ */ new Map(), St = /* @__PURE__ */ new Map();
  let E = 0;
  const T = (k, A) => {
    Q.set(k, A);
    let U = y.get(k).filter((J) => F.get(k).has(J.from[0]));
    const K = U.filter((J) => !Q.has(J.from[0]) && !($.has(k) && f(J.from[0]))), j = (J) => !(n.skipControl && Im.has(J.to[1]));
    let H = K.find((J) => j(J) && !f(J.from[0])) ?? K.find(j) ?? K.find((J) => !f(J.from[0]));
    H && new Set(K.slice(0, K.indexOf(H)).map((J) => J.from[0])).size >= Om && (H = K.find(j) ?? H), H && (_t.set(k, H), T(H.from[0], A)), $.has(k) && (U = [...U.filter((J) => b(J.from[0]).size < 2), ...U.filter((J) => b(J.from[0]).size >= 2)]);
    for (const J of U)
      Q.has(J.from[0]) || (St.set(J.from[0], k), T(J.from[0], E++));
  }, C = L.filter((k) => xo.test(k.type) || !m.get(k.id).length && !f(k.id));
  for (const k of C) Q.has(k.id) || T(k.id, E++);
  for (const k of L) Q.has(k.id) || T(k.id, E++);
  const D = (k) => new Set(y.get(k).filter((A) => f(A.from[0])).map((A) => A.from.join("."))).size, q = [], tt = /* @__PURE__ */ new Set(), bt = (k) => {
    tt.add(k), P.get(k).forEach((A) => !tt.has(A) && bt(A)), q.push(k);
  };
  L.forEach((k) => !tt.has(k.id) && bt(k.id)), q.reverse();
  const it = /* @__PURE__ */ new Map();
  if ((n.fold ?? 1) > 1) {
    for (const k of [...St.keys()].filter(f).sort((A, U) => Q.get(A) - Q.get(U))) {
      const A = St.get(k);
      it.set(A, [...it.get(A) ?? [], k]);
    }
    for (const [k, A] of it) (A.length < Ji || $.has(k)) && it.delete(k);
  }
  const Mt = /* @__PURE__ */ new Map();
  if (n.centre)
    for (let k = 0; k < E; k++) {
      const A = q.find((U) => Q.get(U) === k && !f(U));
      A && D(A) >= Ji && !it.has(A) && !$.has(A) && Mt.set(k, A);
    }
  const xt = new Set(Mt.values()), Jt = (k) => {
    const A = D(k), U = xt.has(k) ? Math.ceil((A - 1) / 2) : A - 1;
    return U >= 3 ? (U - 1) * _ + Nr : 0;
  }, jt = (k, A) => Math.ceil((r(k).w + Math.max(n.gap, h(k) + u(A) + 30, Jt(A) + (it.has(A) ? h(k) : 0))) / _) * _, ft = (k) => xo.test(a.get(k).type) && !f(k), Pt = [], kt = /* @__PURE__ */ new Map(), mt = (k) => {
    const A = kt.get(k);
    return A.run.get(k).back + A.col.get(k) * A.run.get(k).cs;
  }, Et = /* @__PURE__ */ new Map();
  for (const [k, A] of it) {
    const U = (ae = _t.get(k)) == null ? void 0 : ae.from[0], K = U !== void 0 && f(U) && Q.get(U) === Q.get(k) ? [U] : [], j = [...K, ...A], H = [], J = (V) => `${r(V).w}x${r(V).h}`;
    for (const V of n.runs ? j : [])
      H.length && J(H[H.length - 1][0]) === J(V) ? H[H.length - 1].push(V) : H.push([V]);
    for (let V = 0; V < H.length && H.length > 1; )
      H[V].length >= Bm ? V++ : V ? H.splice(V - 1, 2, [...H[V - 1], ...H[V]]) : H.splice(0, 2, [...H[0], ...H[1]]);
    H.length || H.push(j);
    const at = { to: k, col: /* @__PURE__ */ new Map(), run: /* @__PURE__ */ new Map(), right: 0 };
    Pt.push(at);
    let pt = 0;
    for (const V of H) {
      const wt = Math.min(n.fold, Math.max(H.length > 1 ? Math.min(2, V.length) : 1, Math.floor(V.length / 2))), nn = Math.max(...V.map(u)) + Math.max(...V.map((yt) => r(yt).w + h(yt))), De = (yt) => Math.max(n.gap, h(yt) + u(k) + 30, Math.max(Nr, Jt(k) - pt * _) + h(yt)), ye = { cs: Math.ceil((nn + Dm) / _) * _, back: Math.ceil(Math.max(...V.map((yt) => r(yt).w + De(yt))) / _) * _, right: 0 }, sn = V.filter((yt) => !K.includes(yt));
      for (const yt of V) {
        const re = sn.indexOf(yt);
        at.col.set(yt, re < 0 ? 0 : n.farFirst ? wt - 1 - re % wt : (re + V.length - sn.length) % wt), at.run.set(yt, ye), kt.set(yt, at);
      }
      pt += V.length;
    }
    Et.set(k, Math.ceil(Math.max(...j.map((V) => mt(V) + u(V))) / _) * _);
  }
  const Ot = (k, A) => {
    var U;
    return ((U = kt.get(k)) == null ? void 0 : U.to) === A ? mt(k) : jt(k, A);
  }, fe = (k) => {
    const A = new Map(i.map((j) => [j.id, 0]));
    for (const j of Pt) {
      const H = Math.max(...[...j.col.keys()].map(mt));
      for (const J of j.col.keys()) A.set(J, H - mt(J));
    }
    const U = () => {
      for (const j of q)
        for (const H of P.get(j))
          k.has(`${j}>${H}`) || A.set(H, Math.max(A.get(H), A.get(j) + Math.max(Ot(j, H), f(j) ? 0 : Et.get(H) ?? 0)));
    };
    U();
    for (let j = 0; !n.ragged && j < 8; j++) {
      const H = [...new Set(A.values())].sort((at, pt) => at - pt), J = /* @__PURE__ */ new Map();
      for (let at = H.length - 1; at >= 0; at--) J.set(H[at], at + 1 < H.length && H[at + 1] - H[at] <= Pm ? J.get(H[at + 1]) : H[at]);
      if (H.every((at) => J.get(at) === at)) break;
      for (const [at, pt] of A) A.set(at, J.get(pt));
      U();
    }
    const K = Math.ceil(Math.max(0, ...i.filter((j) => !ft(j.id)).map((j) => A.get(j.id) + r(j.id).w + n.gap)) / _) * _;
    for (const j of i) ft(j.id) && A.set(j.id, Math.max(A.get(j.id), K));
    return { x: A, width: Math.max(0, ...i.map((j) => A.get(j.id) + r(j.id).w)) };
  };
  let X = fe(/* @__PURE__ */ new Set());
  if (n.wrap && !it.size && X.width > zr) {
    const k = (K, j) => {
      for (const H of F.get(K)) j.has(H) || (j.add(H), k(H, j));
      return j;
    }, A = /* @__PURE__ */ new Map();
    for (let K = 0; K < E; K++) {
      const j = /* @__PURE__ */ new Set();
      for (const at of i) Q.get(at.id) === K && k(at.id, j);
      const H = /* @__PURE__ */ new Set([K, ...[...j].filter((at) => !f(at)).map((at) => Q.get(at))]), J = [];
      for (const [at, pt] of P) for (const V of pt) H.has(Q.get(at)) && !H.has(Q.get(V)) && J.push(`${at}>${V}`);
      J.length && A.set([...H].sort().join(","), J);
    }
    const U = /* @__PURE__ */ new Set();
    for (let K = 0; K < 6 && X.width > zr; K++) {
      let j = null;
      for (const H of A.values()) {
        if (H.every((pt) => U.has(pt))) continue;
        const J = /* @__PURE__ */ new Set([...U, ...H]);
        if (i.some((pt) => F.get(pt.id).size && [...F.get(pt.id)].every((V) => J.has(`${V}>${pt.id}`)))) continue;
        const at = fe(J);
        (!j || at.width < j.c.width) && (j = { links: H, c: at });
      }
      if (!j || j.c.width > X.width * 0.9) break;
      j.links.forEach((H) => U.add(H)), X = j.c;
    }
  }
  const W = X.x;
  for (const k of Pt) {
    const A = [...k.col.keys()], U = (K) => W.get(k.to) - mt(K);
    if (A.every((K) => U(K) >= W.get(K) && P.get(K).every((j) => U(K) + Ot(K, j) <= W.get(j)))) for (const K of A) W.set(K, U(K));
    for (const K of A) {
      const j = k.run.get(K);
      j.right = Math.max(j.right, W.get(K) + r(K).w + h(K));
    }
    k.right = Math.max(...A.map((K) => k.run.get(K).right));
  }
  const st = (k, A, U) => {
    var K;
    return ((K = Ct({ ...a.get(k), x: 0, y: 0 }, Z(e.catalog, a.get(k))).find((j) => j.dir === A && j.name === U)) == null ? void 0 : K.y) ?? 0;
  }, Nt = (k) => {
    const A = new Set(m.get(k).map((U) => U.from[1]));
    return Ct({ ...a.get(k), x: 0, y: 0 }, Z(e.catalog, a.get(k))).filter((U) => U.dir === "out" && A.has(U.name)).map((U) => U.y).sort((U, K) => U - K);
  }, ct = (k) => {
    const A = /* @__PURE__ */ new Map(), U = [], K = /* @__PURE__ */ new Map(), j = /* @__PURE__ */ new Map(), H = (pt, V) => {
      const wt = _t.get(pt), nn = p(pt), De = Math.min(...y.get(pt).filter((ye) => ye.from[0] === V).map((ye) => nn.indexOf(ye.to[1])));
      return wt && A.has(pt) && De > nn.indexOf(wt.to[1]) ? A.get(pt).y + st(pt, "in", wt.to[1]) : -1 / 0;
    };
    let J = 0, at = -1 / 0;
    for (let pt = 0; pt < E; pt++) {
      const V = q.filter((R) => Q.get(R) === pt);
      if (!V.length) continue;
      const wt = /* @__PURE__ */ new Map();
      for (const R of V) {
        const G = _t.get(R);
        wt.set(R, G && wt.has(G.from[0]) ? wt.get(G.from[0]) + st(G.from[0], "out", G.from[1]) - st(R, "in", G.to[1]) : 0);
      }
      for (const R of V) {
        let G = 0;
        for (const zt of y.get(R)) {
          const Dt = zt.from[0];
          if (zt === _t.get(R) || !wt.has(Dt) || Dt === R) continue;
          const Ls = W.get(Dt) + r(Dt).w, Is = W.get(R), as = V.filter((le) => le !== Dt && le !== R && W.get(le) < Is && W.get(le) + r(le).w > Ls);
          if (!as.length) continue;
          const Ei = wt.get(R) + st(R, "in", zt.to[1]), Dc = as.map((le) => wt.get(le) - 16), fa = as.map((le) => wt.get(le) + r(le).h + c.get(le).h);
          Ei > Math.min(...Dc) && Ei < Math.max(...fa) && (G = Math.max(G, Math.max(...fa) + rt - Ei));
        }
        if (!G) continue;
        G = Math.ceil(G / _) * _;
        const lt = /* @__PURE__ */ new Set([R]);
        for (const zt of V) {
          const Dt = _t.get(zt);
          Dt && lt.has(Dt.from[0]) && lt.add(zt);
        }
        for (const zt of lt) wt.set(zt, wt.get(zt) + G);
      }
      const nn = k.get(pt) ?? 0;
      if (nn)
        for (const R of V) f(R) || wt.set(R, wt.get(R) + nn);
      const De = Math.min(...wt.values()), ye = V.map((R) => {
        const G = r(R);
        return { id: R, x: W.get(R) - u(R), dy: wt.get(R) - De, w: G.w + u(R) + h(R), h: G.h + c.get(R).h };
      }), sn = V.length === 1 && f(V[0]) ? V : [], yt = sn.length ? kt.get(V[0]) : void 0, re = yt ? Nt(V[0]) : [];
      if (yt && re.length) {
        const R = W.get(V[0]) + r(V[0]).w, G = yt.right;
        G > R && ye.push({ id: "", x: R, dy: re[0], w: G - R, h: re[re.length - 1] - re[0] });
      }
      if (!yt)
        for (const R of V)
          for (const G of m.get(R)) {
            const lt = Pt.find((Dt) => Dt.to === G.to[0]), zt = W.get(R) + r(R).w;
            lt && Q.get(lt.to) !== pt && lt.right > zt && ye.push({ id: "", x: zt, dy: wt.get(R) - De + st(R, "out", G.from[1]), w: lt.right - zt, h: 0 });
          }
      const pa = (R) => R.src && sn.length || R.out && ge ? Math.min(o, n.vgap) : n.vgap, Tc = (R, G, lt) => !R.id && lt.wire ? G < lt.y + lt.h + _ && lt.y < G + R.h + _ : R.id ? lt.wire ? G - 16 - rt < lt.y + lt.h && lt.y < G + R.h + _ : G < lt.y + lt.h + Math.max(pa(lt), yt && lt.src ? Lm : 0) && lt.y < G + R.h : G < lt.y + lt.h + pa(lt) && lt.y - rt < G + R.h, ua = (R) => ye.some((G) => U.some((lt) => G.x < lt.x + lt.w + 30 && lt.x < G.x + G.w + 30 && Tc(G, R + G.dy, lt))), zc = yt ? Math.max(j.get(yt) ?? -1 / 0, H(yt.to, V[0])) : 0, Nc = yt && Math.max(K.get(Q.get(yt.to)) ?? 0, re.length ? Math.ceil((zc + _ - re[0]) / _) * _ : 0), ge = V.length === 1 && ft(V[0]) ? y.get(V[0])[0] : void 0, Bc = V.some((R) => $.has(R)) ? Math.min(J, Math.max(0, at)) : ge && A.has(ge.from[0]) ? Math.min(J, A.get(ge.from[0]).y) : J;
      let Zt = Nc ?? Bc;
      const Rc = (R, G) => A.get(G).x - (W.get(R) + r(R).w) <= jt(R, G), on = (yt || sn.some((R) => [...b(R)].some((G) => $.has(G))) ? [] : sn).flatMap((R) => m.get(R).filter((G) => A.has(G.to[0]) && !xt.has(G.to[0]) && Rc(R, G.to[0])).map((G) => ({ id: R, w: G })))[0], os = on ? A.get(on.w.to[0]).y + st(on.w.to[0], "in", on.w.to[1]) - st(on.id, "out", on.w.from[1]) - (wt.get(on.id) - De) : (
        // (an output: level with the output feeding it)
        ge && A.has(ge.from[0]) && A.get(ge.from[0]).y + st(ge.from[0], "out", ge.from[1]) - st(V[0], "in", ge.to[1])
      );
      if (os !== void 0 && os !== !1 && os >= Zt && !ua(os)) Zt = os;
      else for (; ua(Zt); ) Zt += _;
      for (const R of ye) {
        if (!R.id) {
          U.push({ x: R.x, y: Zt + R.dy, w: R.w, h: R.h, src: !0, wire: !0 });
          continue;
        }
        A.set(R.id, { x: R.x + u(R.id), y: Zt + R.dy }), U.push({ x: R.x, y: Zt + R.dy - 16, w: R.w, h: R.h + 16, src: f(R.id), out: ft(R.id) });
        const G = kt.get(R.id), lt = G ? Nt(R.id) : [];
        G && lt.length && j.set(G, Math.max(j.get(G) ?? -1 / 0, Zt + R.dy + lt[lt.length - 1]));
        const zt = it.has(R.id) ? _t.get(R.id) : void 0;
        if (zt && wt.has(zt.from[0])) {
          const Dt = zt.from[0], Ls = W.get(Dt) + r(Dt).w, Is = Zt + R.dy + st(R.id, "in", zt.to[1]), as = Zt + wt.get(Dt) - De + r(Dt).h + c.get(Dt).h;
          U.push({ x: Ls, y: Is, w: W.get(R.id) - Ls, h: Math.max(0, as - Is), src: !0, wire: !0 });
        }
      }
      K.set(pt, Zt), V.some((R) => $.has(R)) && (at = Zt), J = Math.max(J, Zt);
    }
    return A;
  };
  let $t = ct(/* @__PURE__ */ new Map());
  const Tt = /* @__PURE__ */ new Map();
  for (const [k, A] of Mt) {
    const U = $t.get(A), K = y.get(A).filter((H) => f(H.from[0]) && $t.has(H.from[0])).map((H) => $t.get(H.from[0]).y + st(H.from[0], "out", H.from[1]) - U.y - st(A, "in", H.to[1])).sort((H, J) => H - J), j = Math.round(K[K.length >> 1] / _) * _;
    j >= _ && Tt.set(k, j);
  }
  return Tt.size && ($t = ct(Tt)), $t;
}
function Rr(i, t, e) {
  const n = t.flatMap((s) => {
    const o = i.get(s.id);
    if (!o) return [];
    const a = { ...s, ...o }, r = Z(e.catalog, s);
    return [ie(a, r), ...En(a, r)].filter((c) => !!c);
  });
  return n.length ? {
    w: Math.max(...n.map((s) => s.x + s.w)) - Math.min(...n.map((s) => s.x)),
    h: Math.max(...n.map((s) => s.y + s.h)) - Math.min(...n.map((s) => s.y))
  } : { w: 0, h: 0 };
}
function Zi(i, t, e, n, s, o) {
  const a = (u) => {
    const { w: y, h: m } = Rr(u, i, e);
    return m / Math.max(y, 1);
  }, r = (u) => Math.min(...zm.map((y) => Math.max(u / y, y / u))), c = Br(i, t, e, n, s, o);
  if (a(c) <= Tm) return c;
  const h = (u) => {
    const { w: y, h: m } = Rr(u, i, e);
    return (Ec(i, t, e, u) + y * m / 1e3) * (1 + (r(m / Math.max(y, 1)) - 1) / 4);
  };
  let p = { pos: c, off: r(a(c)), cost: 1 / 0 };
  const d = /* @__PURE__ */ new Set();
  for (let u = 2; u <= Rm; u++)
    for (const y of [!0, !1])
      for (const m of [!1, !0]) {
        const f = Br(i, t, e, { ...n, fold: u, farFirst: m, runs: y }, s, o), v = Ko(f);
        if (d.has(v)) continue;
        d.add(v);
        const b = { pos: f, off: Math.max(r(a(f)), Nm), cost: h(f) };
        (b.off < p.off - 1e-6 || b.off < p.off + 1e-6 && b.cost < p.cost) && (p = b);
      }
  return p.pos;
}
function Ec(i, t, e, n) {
  const s = new Map(i.map((p) => [p.id, { ...p, ...n.get(p.id) ?? {} }])), o = [];
  let a = 0, r = 0, c = 0;
  for (const p of t) {
    const d = s.get(p.from[0]), u = s.get(p.to[0]);
    if (!d || !u) continue;
    const y = Ct(d, Z(e.catalog, d)).find((f) => f.dir === "out" && f.name === p.from[1]), m = Ct(u, Z(e.catalog, u)).find((f) => f.dir === "in" && f.name === p.to[1]);
    !y || !m || (o.push({ x1: y.x, y1: y.y, x2: m.x, y2: m.y }), a += Math.abs(m.x - y.x) + Math.abs(m.y - y.y), Math.abs(m.y - y.y) > 1 && r++, m.x < y.x && c++);
  }
  let h = 0;
  for (let p = 0; p < o.length; p++)
    for (let d = p + 1; d < o.length; d++) {
      const u = o[p], y = o[d];
      Math.min(u.x2, y.x2) - Math.max(u.x1, y.x1) > 0 && (u.y1 - y.y1) * (u.y2 - y.y2) < 0 && h++;
    }
  return h * 1e3 + c * 500 + r * 40 + a / 10;
}
const Dr = 2 * rt, jm = 6;
function Hm(i, t, e, n, s, o, a, r) {
  const c = t.map((S) => Vt(Z(s.catalog, S), S.params, S.comment)), h = Math.max(...c.map((S) => S.w)), p = c.reduce((S, L) => S + L.h, 0) + (t.length - 1) * Dr, d = [], u = [];
  for (const S of e) {
    const L = { ...S, ...i.get(S.id) }, F = Z(s.catalog, L), Q = En(L, F).filter((E) => !!E), _t = new Set(Object.keys(te(F, L.params)).filter((E) => !o.has(`${S.id}.${E}`))), St = To(L, F, _t).map((E) => ({ x: L.x + E.x, y: L.y + E.y, w: E.w, h: E.h }));
    d.push(ie(L, F), ...Q), u.push(...[ie(L, F), ...St].map((E) => ({ r: E, gap: _ })), ...Q.map((E) => ({ r: E, gap: 0 })));
  }
  for (const S of _c(i, e, n, s).routes)
    for (let L = 1; L < S.length; L++) {
      const [F, Q] = [S[L - 1], S[L]];
      u.push({ r: { x: Math.min(F.x, Q.x), y: Math.min(F.y, Q.y), w: Math.abs(Q.x - F.x), h: Math.abs(Q.y - F.y) }, gap: _ });
    }
  const y = {
    x: Math.min(...d.map((S) => S.x)),
    y: Math.min(...d.map((S) => S.y)),
    r: Math.max(...d.map((S) => S.x + S.w)),
    b: Math.max(...d.map((S) => S.y + S.h))
  }, m = (S) => {
    const L = u.filter(({ r: F }) => F.x < S + h + _ && F.x + F.w > S - _);
    return Math.floor(((L.length ? Math.min(...L.map(({ r: F, gap: Q }) => F.y - Q)) : y.y) - p) / _) * _;
  }, f = /* @__PURE__ */ new Map();
  for (const S of n) S.from[0] !== S.to[0] && f.set(S.to[0], (f.get(S.to[0]) ?? /* @__PURE__ */ new Set()).add(S.to[1]));
  const v = e.filter((S) => f.has(S.id) && !xo.test(S.type)).map((S) => ({ id: S.id, ...i.get(S.id) })).sort((S, L) => f.get(L.id).size - f.get(S.id).size || S.x - L.x || S.y - L.y)[0], b = ut(a.x, _), x = [];
  if (v) {
    const S = Math.max(b, Math.floor((y.r - h) / _) * _);
    for (let L = ut(v.x, _); !x.length || L >= S; L -= _) x.push(L);
  }
  const w = [.../* @__PURE__ */ new Set([...x, b])].map((S, L) => {
    const F = m(S);
    return { x: S, y: F, i: L, area: (Math.max(y.r, S + h) - Math.min(y.x, S)) * (y.b - Math.min(y.y, F)) };
  }).sort((S, L) => S.area - L.area || S.i - L.i), M = w.slice(0, jm - 1);
  M.some((S) => S.x === b) || M.push(w.find((S) => S.x === b));
  const $ = (S, L) => {
    let F = L;
    return t.map((Q, _t) => {
      const St = { ...Q, x: S, y: F };
      return F += c[_t].h + Dr, St;
    });
  };
  let P;
  for (const S of M) {
    const L = $(S.x, S.y), F = vs(gs(i, e, n, s, L));
    if ((!P || F < P.left) && (P = { y: S.y, placed: L, left: F }), F <= r) break;
  }
  const N = Math.max(0, ut(a.y, _) - P.y);
  if (N) for (const S of i.values()) S.y += N;
  for (const S of P.placed) i.set(S.id, { x: S.x, y: S.y + N });
  return P.left;
}
function Lr(i, t, e, n = [], s) {
  const o = i.filter((b) => b.type !== Xe);
  if (o.length < 2) return [];
  const a = new Set(o.map((b) => b.id)), r = new Map(o.map((b) => [b.id, b])), c = t.filter((b) => a.has(b.from[0]) && a.has(b.to[0])), h = (s == null ? void 0 : s.x) ?? Math.min(...i.map((b) => b.x)), p = i.filter((b) => b.type === Xe).sort((b, x) => b.y - x.y || b.x - x.x), d = (s == null ? void 0 : s.y) ?? Math.min(...i.map((b) => b.y)), u = Math.ceil((d - rt) / _) * _ + rt, y = new Set(t.map((b) => `${b.to[0]}.${b.to[1]}`)), m = /* @__PURE__ */ new Set(), f = [], v = (b) => new Map([...b].map(([x, w]) => [x, ti(r.get(x), w.x + h, w.y + u, e)]));
  for (const b of Am) {
    let x = v(Zi(o, c, e, b, y));
    const w = Ko(x);
    if (m.has(w)) continue;
    m.add(w);
    let M;
    f.push({
      name: b.name,
      result: () => {
        if (!M) {
          let $ = Yi(x, o, c, e);
          if ($) {
            const P = v(Zi(o, c, e, b, y, b.vgap)), N = Yi(P, o, c, e);
            N < $ && ([x, $] = [P, N]);
          }
          if ($) {
            const P = v(Zi(o, c, e, { ...b, ragged: !0 }, y)), N = Yi(P, o, c, e);
            N < $ && ([x, $] = [P, N]);
          }
          p.length && ($ = Hm(x, p, o, c, e, y, { x: h, y: d }, $)), n.length && Fm(x, i, n, e), M = { name: b.name, pos: x, score: Ec(o, c, e, x), left: $ };
        }
        return M;
      }
    });
  }
  return f;
}
function Ir(i, t) {
  if (!i.length || !i[0].result().left) return i;
  const e = i.filter((s) => t <= 60 || !s.name.endsWith("compact"));
  let n = e[0];
  for (const s of e)
    if (s.result().left < n.result().left && (n = s), !n.result().left) break;
  return [n, ...i.filter((s) => s !== n)];
}
const Ko = (i) => [...i].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), yn = 2 * _;
function Um(i) {
  return { x: Math.ceil((i.x + yn) / _) * _, y: i.y + gl + _ };
}
function Wm(i, t, e, n) {
  const s = t.flatMap((r) => {
    const c = e.get(r.id);
    if (!c) return [];
    const h = { ...r, ...c }, p = Z(n.catalog, r);
    return [ie(h, p), ...En(h, p)].filter((d) => !!d);
  });
  if (!s.length) return { width: i.params.width, height: i.params.height };
  const o = Math.max(...s.map((r) => r.x + r.w)) + yn, a = Math.max(...s.map((r) => r.y + r.h)) + yn;
  return {
    width: Math.max(80, Math.ceil((o - i.x) / _) * _),
    height: Math.max(60, Math.ceil((a - i.y) / _) * _)
  };
}
function Fm(i, t, e, n) {
  const s = (c) => {
    const h = Z(n.catalog, c);
    return [ie(c, h), ...En(c, h)].filter((p) => !!p);
  }, o = t.flatMap((c) => i.has(c.id) ? s({ ...c, ...i.get(c.id) }) : []).map((c) => ({ x: c.x - yn, y: c.y - yn, w: c.w + 2 * yn, h: c.h + 2 * yn })), a = e.flatMap(s);
  if (!o.length || !a.length) return;
  const r = (c, h) => !o.some((p) => a.some((d) => zl({ ...p, x: p.x + c, y: p.y + h }, d)));
  for (let c = 0; c < 400; c++) {
    let h = null;
    for (let p = -c; p <= c; p++)
      for (const [d, u] of [[p, -c], [p, c], [-c, p], [c, p]])
        h && Math.hypot(d, u) >= Math.hypot(...h) || r(d * _, u * _) && (h = [d, u]);
    if (h) {
      for (const p of i.values())
        p.x += h[0] * _, p.y += h[1] * _;
      return;
    }
  }
}
function ti(i, t, e, n) {
  const s = Ct({ ...i, x: 0, y: 0 }, Z(n.catalog, i))[0], o = s ? (s.y % _ + _) % _ : 0;
  return { x: ut(t, _), y: ut(e + o, _) - o };
}
function _c(i, t, e, n, s = []) {
  const o = new Map([...s, ...t].map((d) => [d.id, { ...d, ...i.get(d.id) }])), a = [], r = [];
  for (const d of e) {
    const u = o.get(d.from[0]), y = o.get(d.to[0]), m = u && Ct(u, Z(n.catalog, u)).find((v) => v.dir === "out" && v.name === d.from[1]), f = y && Ct(y, Z(n.catalog, y)).find((v) => v.dir === "in" && v.name === d.to[1]);
    m && f && (a.push({ a: m, b: f, net: `${d.from[0]}.${d.from[1]}` }), r.push([d.from[0], d.to[0]]));
  }
  const c = [...o.values()].flatMap((d) => Al(d, Z(n.catalog, d))), h = [...o.values()].map((d) => ({ id: d.id, r: { x: d.x, y: d.y, ...Vt(Z(n.catalog, d), d.params, d.comment) } })), p = [...o.values()].flatMap(
    (d) => En(d, Z(n.catalog, d)).flatMap((u) => u ? [{ id: d.id, r: u }] : [])
  );
  return { routes: Pl(a, void 0, c).routes, nets: a.map((d) => d.net), ends: r, bodies: h, texts: p };
}
function gs(i, t, e, n, s = []) {
  const { routes: o, nets: a, ends: r, bodies: c, texts: h } = _c(i, t, e, n, s), p = new Map(c.map((f) => [f.id, f.r])), d = [], u = (f) => {
    const v = o[f.n], [b, x] = r[f.n], w = v[0].y === f.c ? b : v[v.length - 1].y === f.c ? x : void 0;
    return w === void 0 ? void 0 : p.get(w);
  }, y = (f, v, b, x) => {
    if (f.dir === "v") {
      const [P, N] = [v.x + 0.5, Math.min(f.c, v.x) - 0.5];
      return { axis: "x", at: f.c, from: b ? P : N, why: x, alt: { axis: "x", at: f.c, from: b ? N : P, why: x } };
    }
    const w = u(f), M = Math.min(f.c, v.y), $ = (P) => {
      const N = w.x > v.x === P, S = v.x + (N === P ? 0.5 : -0.5);
      return N ? [S, 1 / 0] : [-1 / 0, S];
    };
    return b ? !w || w.y > v.y + 0.5 ? { axis: "y", at: f.c, from: v.y + 0.5, why: x } : w.y < v.y - 0.5 ? { axis: "y", at: f.c, from: v.y - 0.5, why: x } : { axis: "y", at: f.c, from: w.y - 0.5, xr: $(!0), why: x } : !w || w.y < M - 0.5 ? { axis: "y", at: f.c, from: M - 0.5, why: x } : w.y > v.y + 0.5 ? { axis: "y", at: f.c, from: v.y + 0.5, why: x } : { axis: "y", at: f.c, from: v.y - 0.5, xr: $(!1), why: x };
  }, m = (f, v) => f.dir === "h" ? f.c > v.y + v.h / 2 : f.c > v.x + v.w / 2;
  for (const f of ed(o, a, r, c, _)) d.push(y(f, f.r, m(f, f.r), `near ${f.id}`));
  for (const f of nd(o, h)) {
    const v = p.get(f.id);
    d.push(y(f, v, f.dir === "h" ? f.r.y >= v.y + v.h - 0.5 : m(f, v), `text ${f.id}`));
  }
  d.push(...Vm(o, a));
  for (const f of sd(o)) d.push({ axis: f.dir === "h" ? "y" : "x", at: f.c, from: f.c - 0.5, why: "off raster" });
  if (!d.length)
    for (const f of od(o, a)) {
      const v = Math.min(f.corner, f.x) - 0.5;
      d.push({ axis: "x", at: v, from: v, cosmetic: !0, why: "tight" });
    }
  return d;
}
function Vm(i, t) {
  const e = (s) => `${s.dir}${s.c}|${s.lo}|${s.hi}`, n = new Set(La(i, t).map(e));
  return La(i, t, _).map((s) => {
    const o = s.dir === "v" ? s.c : s.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: n.has(e(s)) || void 0 };
  });
}
const vs = (i) => i.length + 1e3 * i.filter((t) => t.hard).length, Km = 60, qm = 10;
function Yi(i, t, e, n, s = []) {
  let o = 3;
  const a = (y) => `${y.axis}|${y.from}|${y.xr ?? ""}`, r = (y) => `${y.why}|${y.axis}`, c = /* @__PURE__ */ new Set(), h = (y) => new Map([...y].map(([m, f]) => [m, { ...f }])), p = /* @__PURE__ */ new Set();
  let d = { n: 1 / 0, pos: h(i), first: "", kind: "" }, u = 0;
  for (let y = 0; y < Km; y++) {
    const m = ($) => [...i.values()].some((P) => P[$.axis] > $.from && (!$.xr || P.x > $.xr[0] && P.x < $.xr[1])), f = gs(i, t, e, n, s).filter(($) => !p.has(a($)) && (m($) || $.alt && m($.alt))), v = f.filter(($) => $.axis === "y").sort(($, P) => $.at - P.at), b = f.filter(($) => $.axis === "x").sort(($, P) => $.at - P.at), x = f.filter(($) => $.hard).sort(($, P) => $.at - P.at)[0] ?? v[0] ?? b[0];
    if (!x) return p.size ? vs(gs(i, t, e, n, s)) : 0;
    const w = f.length + 1e3 * f.filter(($) => $.hard).length;
    if (x.cosmetic && o-- <= 0) {
      if (d.n >= w) return vs(f);
      for (const [$, P] of d.pos) i.set($, P);
      return vs(gs(i, t, e, n, s));
    }
    const M = x.alt && c.has(r(x)) ? x.alt : x;
    if (w < d.n)
      d = { n: w, pos: h(i), first: a(x), kind: x.alt && !c.has(r(x)) ? r(x) : "" }, u = 0;
    else if (++u >= qm) {
      for (const [$, P] of d.pos) i.set($, { ...P });
      d.kind ? c.add(d.kind) : p.add(d.first), d = { n: 1 / 0, pos: h(i), first: "", kind: "" }, u = 0;
      continue;
    }
    for (const $ of i.values()) $[M.axis] > M.from && (!M.xr || $.x > M.xr[0] && $.x < M.xr[1]) && ($[M.axis] += _);
  }
  if (d.n < 1 / 0) for (const [y, m] of d.pos) i.set(y, m);
  return vs(gs(i, t, e, n, s));
}
const Ks = ["x", "y", "xa", "xb"];
class Gm {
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
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && Ks.some((n) => e[n] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(Ks.map((n) => [n, e[n]])));
        for (const n of Ks) delete e[n];
      }
  }
  undo(t) {
    for (const [e, n] of this.prev) {
      const s = t.block(e);
      s && Object.assign(s, n);
    }
    for (const [e, n] of this.prevWires) for (const s of Ks) n[s] !== void 0 && (e[s] = n[s]);
  }
}
class jr {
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
const Hr = 0.2, Ur = 4;
class Xm {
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
    this.scale = Math.min(Ur, Math.max(Hr, this.scale * e)), this.x = t.x - n.x * this.scale, this.y = t.y - n.y * this.scale;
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
    this.scale = Math.min(Ur, Math.max(Hr, Math.min(p, 1.5)));
    const d = (u, y, m) => m * this.scale <= u - 2 * s || !h ? (u - m * this.scale) / 2 - y * this.scale : s - y * this.scale;
    return this.x = d(e, t.x, t.w), this.y = d(n, t.y, t.h), h && (t.w * this.scale > e - 2 * s + 0.5 || t.h * this.scale > n - 2 * s + 0.5);
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const Jm = 14, Zm = 2 * rt;
class Ie {
  constructor(t, e) {
    this.selection = new jr(), this.wireSelection = new jr(), this.hint = "", this.quickAdd = null, this.armed = null, this.tapWiring = !1, this.snapPx = Jm, this.viewport = new Xm(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.viewListeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new qd(t, e), this.history = new Jd(this.model), this.sheet = pe(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), pe(this.model.plan).some((n) => n.id === this.sheet) || (this.sheet = pe(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((n) => n.id)), this.wireSelection.prune(this.model.plan.wires.map(he)), this.emit();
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
    return Ha(e.x, e.y, n.x, n.y);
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
    return t.blocks.filter((e) => se(t, e) === this.sheet);
  }
  /** Wires between blocks of the current sheet. */
  get wires() {
    const t = new Set(this.blocks.map((e) => e.id));
    return this.model.plan.wires.filter((e) => t.has(e.from[0]) && t.has(e.to[0]));
  }
  /** Collapsed areas on the current sheet: hidden blocks, stand-ins, port mapping (cached). */
  get view() {
    const t = `${this.model.version}|${this.sheet}`;
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = mm(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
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
    return this.view.real.get(Hn(t, e, n)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, n, s) {
    var h;
    const o = this.view, a = o.shown.get(Hn(t, e, n)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
    if (!a) return null;
    let r = ((h = o.stand.get(a.id)) == null ? void 0 : h.block) ?? this.model.block(a.id);
    if (!r) return null;
    s != null && s.ids.has(a.id) && (r = { ...r, x: r.x + s.dx, y: r.y + s.dy });
    const c = Ct(r, this.entryOf(r)).find((p) => p.dir === n && p.name === a.port);
    return c ? { ...c, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const n of this.shownBlocks)
      for (const s of Ct(n, this.entryOf(n))) {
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
      if (!Gt(e)) continue;
      const s = n.stale ? this.typeBase.get(e) ?? n : n;
      this.typeBase.set(e, s);
      const o = Wd(s, this.model.plan, t);
      (o.stale ?? []).join() !== (n.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== vt) return;
    const n = { ...e.params, collapsed: !ys(e) }, s = new ws(t, { params: n });
    s.label = ys(e) ? l("Expand area") : l("Collapse area"), this.history.run(s), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return dl(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return pe(this.model.plan);
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit());
  }
  posKey(t) {
    return t.map((e) => {
      const n = this.model.block(e);
      return `${e}:${n == null ? void 0 : n.x},${n == null ? void 0 : n.y}` + ((n == null ? void 0 : n.type) === vt ? `,${n.params.width}x${n.params.height}${ys(n) ? "c" : ""}` : "");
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
    const t = this.blocks.filter((y) => y.type !== vt && this.selection.has(y.id)), e = this.blocks.filter((y) => y.type === vt && this.selection.has(y.id)), n = Mi(this.blocks, this.model.catalog);
    let s, o;
    if (t.length >= 2) {
      const y = this.blocks.filter((m) => m.type !== vt && !this.selection.has(m.id));
      s = t.map((m) => m.id), o = () => this.groupVariants(t, y);
    } else e.length ? (s = [...e.map((y) => y.id), ...qn(this.blocks, this.model.catalog, e.map((y) => y.id))], o = () => this.areasArranged(e, n)) : (s = this.blocks.map((y) => y.id), o = () => this.areasArranged([void 0], n));
    let a = this.arrangeState;
    if (!a || a.key !== this.posKey(s)) {
      const y = o();
      if (!y.length) return null;
      a = { key: "", variants: y, i: -1, shown: /* @__PURE__ */ new Map() };
    }
    const r = (y, m) => (a.shown.get(m) ?? y) !== y;
    let c = a.variants[(a.i + 1) % a.variants.length], h = c.result();
    for (; a.variants.length > 1 && a.i + 1 < a.variants.length && r(c, h.key); )
      a.variants.splice(a.i + 1, 1), c = a.variants[(a.i + 1) % a.variants.length], h = c.result();
    a.i = (a.i + 1) % a.variants.length, a.shown.set(h.key, c);
    const p = l("Arrange ({name})", { name: l(h.name) }), d = [];
    for (const [y, m] of h.sizes) {
      const f = this.model.block(y);
      f && (f.params.width !== m.width || f.params.height !== m.height) && d.push(new ws(y, { params: { ...f.params, ...m } }));
    }
    const u = new Gm(h.pos, p);
    return this.history.run(d.length ? new Dn([u, ...d], p) : u), a.key = this.posKey(s), this.arrangeState = a, { name: h.name, i: a.i, n: a.variants.length };
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return Ir(Lr(t, this.wires, this.model, e), t.length).map((n) => {
      let s;
      return {
        result: () => {
          if (!s) {
            const o = n.result().pos;
            s = { name: n.name, pos: o, sizes: /* @__PURE__ */ new Map(), key: Wr(o, /* @__PURE__ */ new Map()) };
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
              d.pos.forEach((u, y) => c.set(y, u)), d.sizes.forEach((u, y) => h.set(y, u));
            }
            r = { name: n[0][a % n[0].length].name, pos: c, sizes: h, key: Wr(c, h) };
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
    const n = this.model.catalog, s = (b) => e.get(b.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((b) => b.type !== vt && s(b)), a = this.blocks.filter((b) => b.type === vt && s(b)), r = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
    for (const b of a) {
      if (ys(b)) {
        const { w, h: M } = Es(b.params);
        c.set(b.id, { width: w, height: M });
        continue;
      }
      const x = this.areaVariants(b, e)[0].result();
      x.pos.forEach((w, M) => r.set(M, w)), x.sizes.forEach((w, M) => c.set(M, w));
    }
    const h = /* @__PURE__ */ new Map();
    for (const b of a) for (const x of qn(this.blocks, n, [b.id])) h.set(x, b.id);
    const p = new Map(n), d = a.map((b) => {
      const x = this.blocks.filter(($) => e.get($.id) === b.id && (Je.test($.type) || Ze.test($.type))).map(($) => ({ ...$, ...r.get($.id) })), w = this.view.stand.get(b.id), M = w ? { ...w, entry: { ...w.entry, box: { ...w.entry.box, h: Math.max(w.entry.box.h, c.get(b.id).height) } } } : ym(b, c.get(b.id), x, n);
      return p.set(M.entry.type, M.entry), M.block;
    }), u = (b, x) => {
      var w;
      return x.test(((w = this.model.block(b)) == null ? void 0 : w.type) ?? "") && e.get(b) === h.get(b) ? b : "";
    }, y = [];
    for (const b of this.wires) {
      const x = h.get(b.from[0]), w = h.get(b.to[0]);
      x && x === w || y.push({ ...b, from: x ? [x, u(b.from[0], Ze)] : b.from, to: w ? [w, u(b.to[0], Je)] : b.to });
    }
    const m = (b) => {
      const x = /* @__PURE__ */ new Map();
      for (const M of o) {
        const $ = (b == null ? void 0 : b.get(M.id)) ?? M;
        x.set(M.id, { x: $.x, y: $.y });
      }
      for (const M of a) {
        const $ = (b == null ? void 0 : b.get(M.id)) ?? M, P = $.x - M.x, N = $.y - M.y;
        x.set(M.id, { x: M.x + P, y: M.y + N });
        for (const [S, L] of h) {
          if (L !== M.id) continue;
          const F = r.get(S) ?? this.model.block(S);
          x.set(S, { x: F.x + P, y: F.y + N });
        }
      }
      const w = new Map(c);
      if (t) {
        const M = a.map(($) => ({ ...$, params: { ...$.params, ...c.get($.id) } }));
        w.set(t.id, Wm(t, [...o, ...M], x, this.model));
      }
      return { pos: x, sizes: w };
    }, f = [...o, ...d], v = Ir(Lr(f, y, { catalog: p }, [], t && Um(t)), f.length);
    return v.length ? v.map((b) => {
      let x;
      return { name: b.name, result: () => x ?? (x = m(b.result().pos)) };
    }) : [{ name: "Signal flow", result: () => m() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var n;
    const t = this.model.plan, e = t.blocks.filter((s) => s.sheet !== se(t, s));
    (n = t.sheets) != null && n.length || this.history.run(new On(this.sheets)), e.length && this.history.run(new Ca(e.map((s) => s.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = Eh(this.model.plan), n = [...this.sheets, { id: e, name: t || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new On(n, l("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var s;
    const n = e.trim();
    return !n || ((s = this.sheets.find((o) => o.id === t)) == null ? void 0 : s.name) === n ? !1 : (this.history.run(new On(this.sheets.map((o) => o.id === t ? { ...o, name: n } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var s;
    const e = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (e.blocks.some((o) => se(e, o) === t)) return l("Sheet is not empty");
    const n = this.sheets[0].id;
    return this.history.run(new On(this.sheets.filter((o) => o.id !== t), l("Delete sheet"))), this.sheet === t && this.setSheet(((s = this.sheets[0]) == null ? void 0 : s.id) ?? n), null;
  }
  /** Switch a sheet off (its blocks stop) or back on: one undo step; false if unchanged. */
  setSheetOn(t, e) {
    return this.setSheetsOn({ [t]: e });
  }
  /** Switch several sheets (id -> on) in one undo step; false if nothing changes. */
  setSheetsOn(t) {
    let e = this.sheets;
    const n = e.filter((o) => o.id in t && _e(o) !== t[o.id]);
    if (!n.length) return !1;
    for (const o of n) e = Sh(e, o.id, t[o.id]);
    const s = n.length > 1 ? l("Switch sheets on/off") : t[n[0].id] ? l("Switch sheet on") : l("Switch sheet off");
    return this.history.run(new On(e, s)), !0;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const n = [...this.sheets], s = n.findIndex((a) => a.id === t), o = s + e;
    s < 0 || o < 0 || o >= n.length || ([n[s], n[o]] = [n[o], n[s]], this.pinSheets(), this.history.run(new On(n, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  moveSelectionToSheet(t) {
    const e = new Set(this.selection.list());
    if (!e.size || t === this.sheet) return null;
    const n = _h(this.model.plan, e, t);
    return n.length ? l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: n.length }) : (this.pinSheets(), this.history.run(new Ca([...e], t)), this.setSheet(t), this.selection.set([...e]), this.emit(), null);
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const n of t) n.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, n = this.detachedWire, s = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, a = t.kind === "side" ? t : null, r = [
      this.model.version,
      e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : "",
      n ? he(n) : "",
      s ? `${s.net}:${s.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      a ? `${a.key}:${a.side}:${a.x}` : "",
      this.sheet
    ].join("|");
    if (r === this.layoutKey) return this.layoutCache;
    const c = (m) => e != null && e.ids.has(m.id) ? { ...m, x: m.x + e.dx, y: m.y + e.dy } : m, h = [];
    for (const m of this.wires) {
      if (n && Ke(m, n)) continue;
      const f = this.shownPort(m.from[0], m.from[1], "out", e), v = this.shownPort(m.to[0], m.to[1], "in", e);
      if (!f || !v) continue;
      const b = Fn(m.from);
      h.push({
        wire: m,
        key: he(m),
        net: b,
        type: $e(this.model, m.from[0], m.from[1], "out"),
        from: f,
        a: f,
        b: v,
        x: s && s.net === b ? s.x : m.x,
        y: o && o.key === he(m) ? o.y : m.y,
        xa: a && a.side === "a" && a.key === he(m) ? a.x : m.xa,
        xb: a && a.side === "b" && a.key === he(m) ? a.x : m.xb
      });
    }
    const p = this.shownBlocks.flatMap((m) => Al(c(m), this.entryOf(m))), { routes: d, junctions: u } = Pl(h, void 0, p), y = new Map(h.map((m) => [m.net, m.type]));
    return this.layoutKey = r, this.layoutCache = {
      lines: h.map(({ wire: m, key: f, net: v, type: b, from: x }, w) => ({ wire: m, key: f, net: v, type: b, from: x, pts: d[w] })),
      junctions: u.map((m) => ({ ...m, type: y.get(m.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture, e = this.armed;
    if (e && t.kind !== "wire") {
      const o = $e(this.model, e.id, e.name, e.dir);
      return { a: e, b: e, type: o, ok: !1, targets: this.candidates({ kind: "wire", fixed: e, start: { x: 0, y: 0 }, cursor: { x: 0, y: 0 }, moved: !1 }) };
    }
    if (t.kind !== "wire" || !t.moved) return null;
    const n = this.wireTarget(t), s = n ? js(this.model, t.fixed, n.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (n == null ? void 0 : n.at) ?? this.viewport.toWorld(t.cursor),
      type: $e(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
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
      const { d: p, q: d } = Ia(n, h.pts);
      p <= c && (c = p, r = { port: h.from, at: d });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", n = [];
    for (const s of this.shownPorts(e)) n.push({ ...s, ok: js(this.model, t.fixed, s, t.detached).ok });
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
    const n = this.selection.list(), s = [...qn(this.blocks, this.model.catalog, n)].filter((o) => !this.selection.has(o));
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
        const { w: a, h: r } = Es(o.params);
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
    const n = this.gesture, s = e.alt ? rt : _;
    if (n.kind === "pan")
      this.viewport.pan(t.x - n.last.x, t.y - n.last.y), n.last = t;
    else if (n.kind === "move") {
      const o = (t.x - n.start.x) / this.viewport.scale, a = (t.y - n.start.y) / this.viewport.scale, r = this.model.block(n.grab), c = r && !e.alt ? ti(r, r.x + o, r.y + a, this.model) : null;
      n.dx = c ? c.x - r.x : ut(o), n.dy = c ? c.y - r.y : ut(a);
    } else if (n.kind === "marquee")
      n.end = t;
    else if (n.kind === "resize")
      n.w = Math.max(80, ut(n.w0 + (t.x - n.start.x) / this.viewport.scale)), n.h = Math.max(60, ut(n.h0 + (t.y - n.start.y) / this.viewport.scale));
    else if (n.kind === "wire")
      n.cursor = t, n.moved || (n.moved = Math.hypot(t.x - n.start.x, t.y - n.start.y) > 3);
    else if (n.kind === "wirePress") {
      if (Math.hypot(t.x - n.start.x, t.y - n.start.y) <= 3) return;
      this.dragFromWire(n, t);
    } else if (n.kind === "bus")
      n.x = ut(n.x0 + (t.x - n.start.x) / this.viewport.scale, s);
    else if (n.kind === "lane")
      n.y = ut(n.y0 + (t.y - n.start.y) / this.viewport.scale, s);
    else if (n.kind === "side")
      n.x = ut(n.x0 + (t.x - n.start.x) / this.viewport.scale, s);
    else
      return;
    this.emitView();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new Ii(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new cs(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new cs(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new di(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), n = this.viewport.toWorld(t.end), s = Ha(e.x, e.y, n.x, n.y);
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
    const a = n === "in" ? Kl(this.model, t, e) : void 0;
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: n.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = ut(o + (e.x - t.start.x) / this.viewport.scale, _));
      return;
    }
    this.wireSelection.clear();
    const s = Ia(this.viewport.toWorld(t.start), n.pts).q;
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
    return !e || !t ? !1 : (this.history.run(new Ii(e.net, ut(e.x + t, Math.abs(t) < _ ? rt : _))), !0);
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
    return !e || !t ? !1 : (this.history.run(new cs(e.key, "y", ut(e.y + t, Math.abs(t) < _ ? rt : _))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => he(e) === t && e.y !== void 0) && this.history.run(new cs(t, "y", void 0));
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
    this.model.plan.wires.some((s) => he(s) === t && s[n] !== void 0) && this.history.run(new cs(t, n, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => Fn(e.from) === t && e.x !== void 0) && this.history.run(new Ii(t, void 0));
  }
  finishWire(t) {
    if (!t.moved && this.tapWiring) return this.tapPort(t.tapped ?? t.fixed);
    if (this.armed = null, !t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new je([t.detached], [], l("Delete wire")));
      return;
    }
    const n = js(this.model, t.fixed, e.port, t.detached);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    const s = [t.detached, n.replaces].filter((o) => !!o);
    this.history.run(new je(s, [n.wire], "Verbinden")), this.wireSelection.set([]);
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
    const n = js(this.model, e, t);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    this.history.run(new je(n.replaces ? [n.replaces] : [], [n.wire], "Verbinden")), this.wireSelection.set([]);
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
    return $e(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new Yd(t, e)), !0);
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
    const n = e && this.model.block(e.id), s = this.model.catalog.get(t), o = n && Ct(n, Z(this.model.catalog, n)).find((u) => u.dir === "out" && u.name === e.port), a = n && $e(this.model, n.id, e.port, "out"), r = s && a && ac(s, {}, a);
    if (!o || !s || !r) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(t, 0, 0), h = this.blocks.filter((u) => u.type !== vt).flatMap((u) => [ie(u, Z(this.model.catalog, u)), ...En(u, Z(this.model.catalog, u))]).filter((u) => !!u);
    Object.assign(c, Rp(c, s, r, o, Vt(s, c.params), h)), this.placeOnSheet([c]);
    const p = { from: [n.id, e.port], to: [c.id, r] }, d = Vl(this.model, Fn(p.from));
    return d !== void 0 && (p.x = d), this.history.run(new Dn([new hi([c]), new je([], [p])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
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
    return Object.assign(s, ti(s, n.x, n.y, this.model)), this.placeOnSheet([s]), this.history.run(new hi([s])), this.selection.set([s.id]), this.offerNext(s.id), this.emit(), s.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var s;
    const e = this.model.block(t), n = e && Object.keys(((s = Z(this.model.catalog, e)) == null ? void 0 : s.outputs) ?? {})[0];
    this.quickAdd = n ? { id: t, port: n } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((s) => t.has(he(s)));
    if (!this.selection.size && !e.length) return;
    const n = [];
    e.length && n.push(new je(e, [], l("Delete wires"))), this.selection.size && n.push(new Fl(this.selection.list())), this.history.run(n.length === 1 ? n[0] : new Dn(n, l("Delete"))), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((n) => he(n) === t);
    e.length && (this.history.run(new je(e, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, n = [], s) {
    const o = this.model.block(t);
    if (!o) return !1;
    const a = s ? Pf(this.model, t, e, s) : null;
    a && (e = a.patch);
    const r = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (r !== void 0 && Wl(this.model, t, r)) return !1;
    const c = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(o.params)) && (e.comment === void 0 || e.comment === (o.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(o.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(o.hand ?? {})) && (e.retain === void 0 || e.retain === (o.retain !== !1)) && (e.neg === void 0 || JSON.stringify(e.neg) === JSON.stringify(o.neg ?? [])), h = [];
    if (c || h.push(new ws(t, e)), a && (a.remove.length || a.add.length) && h.push(new je(a.remove, a.add)), r !== void 0 && h.push(new Xd(t, r)), n.length && h.push(new Th(n)), !h.length) return !1;
    const p = r !== void 0 && this.selection.has(t);
    return this.history.run(h.length === 1 ? h[0] : new Dn(h, n.length ? l("Rename reference") : l("Properties"))), p && this.selection.set([r], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, n) {
    const s = this.model.block(t);
    if (!s || (n === void 0 ? !(e in s.params) : s.params[e] === n)) return !1;
    const o = ip(this.model, t, e, n);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const n = op(this.model, t, e);
    return n ? (this.history.run(n), !0) : !1;
  }
  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(t) {
    return JSON.stringify(jn(this.model.plan)) === JSON.stringify(t) ? !1 : (this.history.run(new am(t)), !0);
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(t) {
    const e = gu(co(this.model.plan), t);
    return Object.keys(e).length && this.history.run(new vu(t)), e;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, n = Object.fromEntries(Object.entries(t).filter(([s, o]) => s === "group" ? (e[s] ?? "") !== o : e[s] !== o));
    return Object.keys(n).length ? (this.history.run(new ap(n)), !0) : !1;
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
    this.selection.size && this.history.run(new di(this.selection.list(), t * rt, e * rt));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, Mc(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const n = this.viewport.toWorld(e ?? { x: 200, y: 150 }), s = Tr(this.model, { blocks: t.blocks, wires: t.wires }, ut(n.x), ut(n.y));
    if (!s.blocks.length) return [];
    const o = s.blocks.find((c) => c.type !== vt && c.type !== Xe) ?? s.blocks[0], a = ti(o, o.x, o.y, this.model);
    for (const c of s.blocks)
      c.x += a.x - o.x, c.y += a.y - o.y;
    s.label = l("Snippet “{name}”", { name: t.name }), this.placeOnSheet(s.blocks), this.history.run(s);
    const r = s.blocks.map((c) => c.id);
    return this.selection.set(r), this.emit(), r;
  }
  paste(t) {
    const e = typeof t == "string" ? Mm(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const n = Zm * this.pasteCount, s = Tr(this.model, e, n, n);
    return s.blocks.length ? (this.placeOnSheet(s.blocks), this.history.run(s), this.selection.set(s.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  /** Fit this sheet into the view; ``minScale`` keeps it readable on small screens (see ``Viewport.fit``). */
  fit(t, e, n = 0) {
    const s = this.viewport.fit(this.model.bounds(new Set(this.blocks.map((o) => o.id))), t, e, 40, n);
    return this.emit(), s;
  }
}
const Wr = (i, t) => Ko(i) + [...t].map(([e, n]) => `;${e}=${n.width}x${n.height}`).join("");
var Ym = Object.defineProperty, is = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Ym(t, e, s), s;
};
let Fr = null;
function Vr() {
  return Fr ?? (Fr = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([i, t]) => ({
    uPlot: i.default ?? i,
    css: t.default
  }))), Fr;
}
const Kr = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"], Qm = 0.8, ha = class ha extends Ft {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), Vr().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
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
    var v;
    const t = ++this.token;
    (v = this.plot) == null || v.destroy(), this.plot = void 0;
    const e = this.result, n = this.renderRoot.querySelector(".box");
    if (!e || !this.keys.length || !n || !this.loaded) return;
    const { uPlot: s, css: o } = await Vr();
    if (t !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const b = document.createElement("style");
      b.textContent = o, this.renderRoot.prepend(b);
    }
    const a = su(e, this.keys), r = a.bool.filter(Boolean).length;
    let c = 0;
    const h = a.bool.map((b) => b ? c++ : -1), p = [a.x, ...a.ys.map((b, x) => a.bool[x] ? b.map((w) => w === null ? null : w * Qm + h[x]) : b)], d = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", u = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", y = { stroke: d, grid: { stroke: u, width: 1 }, ticks: { stroke: u, width: 1 } }, m = a.bool.some((b) => !b), f = {
      ...this.size(n),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, r)] } },
      axes: [
        { ...y, values: (b, x) => iu(x, (b.scales.x.max ?? 0) - (b.scales.x.min ?? 0), ga()) },
        { ...y, scale: "y", show: m, size: 50 },
        { ...y, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (b, x) => x === null ? "" : new Date(x * 1e3).toLocaleString(ga()) },
        ...this.keys.map((b, x) => ({
          label: this.labels[b] ?? b,
          scale: a.bool[x] ? "b" : "y",
          stroke: Kr[x % Kr.length],
          width: 1.6,
          paths: s.paths.stepped({ align: 1 }),
          value: (w, M, $, P) => P === null ? "–" : mn(a.bool[x] ? a.ys[x][P] === null ? null : a.ys[x][P] === 1 : a.ys[x][P])
        }))
      ],
      cursor: { drag: { x: !0, y: !1 }, points: { size: 6 } },
      legend: { live: !0 },
      hooks: {
        setCursor: [
          (b) => {
            const x = b.cursor.left ?? -1;
            if (this.hovering = x >= 0, x < 0) return;
            const w = b.posToVal(x, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(
              () => this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: w }, bubbles: !0, composed: !0 }))
            );
          }
        ],
        draw: [
          (b) => {
            if (this.hovering || !this.cursor) return;
            const x = b.valToPos(this.cursor, "x", !0);
            if (x < b.bbox.left || x > b.bbox.left + b.bbox.width) return;
            const w = b.ctx;
            w.save(), w.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63", w.setLineDash([4, 3]), w.lineWidth = 1.2 * devicePixelRatio, w.beginPath(), w.moveTo(x, b.bbox.top), w.lineTo(x, b.bbox.top + b.bbox.height), w.stroke(), w.restore();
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
    return this.failed ? g`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? g`<div class="box"></div>` : g`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
ha.styles = It`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let Ne = ha;
is([
  I({ attribute: !1 })
], Ne.prototype, "result");
is([
  I({ attribute: !1 })
], Ne.prototype, "keys");
is([
  I({ attribute: !1 })
], Ne.prototype, "labels");
is([
  I({ type: Number })
], Ne.prototype, "cursor");
is([
  z()
], Ne.prototype, "loaded");
is([
  z()
], Ne.prototype, "failed");
Bt("yaac-trend", Ne);
function Ac(i) {
  return i.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function qo(i, t) {
  const e = new Set(t);
  if (!e.has(i)) return i;
  for (let n = 2; ; n++) if (!e.has(`${i}_${n}`)) return `${i}_${n}`;
}
function qr(i, t) {
  const e = structuredClone(i);
  return e.id = qo(`${i.id}_copy`, t), e.name = l("{name} (copy)", { name: i.name || i.id }), e.rev = 0, e.enabled = !1, e;
}
const Go = "yaac-plan";
function ty(i, t) {
  const e = new Map(t.map((a) => [a.id, a])), n = [], s = /* @__PURE__ */ new Set(), o = (a) => {
    for (const r of a) {
      if (!Gt(r.type)) continue;
      const c = r.type.slice(tn.length), h = e.get(c);
      !h || s.has(c) || (s.add(c), o(h.blocks), n.push(h));
    }
  };
  return o(i), n;
}
function ey(i, t = []) {
  const { rev: e, enabled: n, ...s } = structuredClone(i);
  s.blocks = Xa(s.blocks);
  const o = ty(i.blocks, t).map(({ id: a, name: r, desc: c, inputs: h, outputs: p, blocks: d, wires: u }) => ({ id: a, name: r, desc: c, inputs: h, outputs: p, blocks: Xa(d), wires: u }));
  return JSON.stringify({ kind: Go, plan: s, ...o.length ? { types: o } : {} }, null, 2);
}
function ny(i) {
  try {
    const t = JSON.parse(i);
    return (t == null ? void 0 : t.kind) !== Go || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, blocks: Oo(e.blocks), desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function Gr(i, t) {
  const e = (n) => JSON.stringify([n.inputs, n.outputs, n.blocks, n.wires]);
  return e(i) === e(t);
}
function sy(i, t, e) {
  const n = (s) => {
    for (const o of s) {
      if (!Gt(o.type)) continue;
      const a = e.get(o.type.slice(tn.length));
      a && (o.type = wn(a));
    }
  };
  n(i.blocks);
  for (const s of t)
    n(s.blocks), s.id = e.get(s.id) ?? s.id;
}
function iy(i) {
  return `yaac_${Ac(i.id)}.json`;
}
function oy(i, t) {
  let e;
  try {
    e = JSON.parse(i);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const n = e, s = n && typeof n == "object" && n.kind === Go ? n.plan : n;
  if (!s || typeof s != "object" || !Array.isArray(s.blocks) || !Array.isArray(s.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = Ac(typeof s.id == "string" && s.id ? s.id : String(s.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 3 },
    ...s,
    blocks: Oo(s.blocks),
    id: qo(o, t),
    name: typeof s.name == "string" ? s.name : o,
    rev: 0,
    enabled: !1
  };
}
function ay(i) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const n of i) {
    const s = String(((e = n.params) == null ? void 0 : e.entity_id) ?? "").trim();
    s.includes(".") && (t.get(s) ?? t.set(s, []).get(s)).push(n.id);
  }
  return t;
}
const ry = (i) => i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function Oc(i) {
  return [...i.message ?? [], i.exception ?? ""].join(`
`);
}
function ly(i, t) {
  const e = ay(t);
  if (!e.size) return [];
  const n = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${ry(o)}(?![\\w])`)]), s = [];
  for (const o of i) {
    const a = Oc(o), r = n.filter(([, c]) => c.test(a)).map(([c]) => c);
    r.length && s.push({ entry: o, entities: r, blocks: [...new Set(r.flatMap((c) => e.get(c)))] });
  }
  return s.sort((o, a) => a.entry.timestamp - o.entry.timestamp);
}
function cy(i, t) {
  return i.filter((e) => e.entry.timestamp > t).length;
}
function hy(i) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const n of i) {
    const s = n.entry.level.toUpperCase();
    (!e || t.indexOf(s) < t.indexOf(e)) && (e = s);
  }
  return e;
}
const dy = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error"], Cc = 2e3;
function qs(i, t, e = Cc) {
  if (!t.length) return i;
  const n = /* @__PURE__ */ new Map();
  for (const o of i) n.set(o.seq, o);
  for (const o of t) n.set(o.seq, o);
  const s = [...n.values()].sort((o, a) => o.seq - a.seq);
  return s.length > e ? s.slice(s.length - e) : s;
}
const py = { plan: "", entity: "", kinds: [] };
function uy(i, t) {
  const e = new Set(t.kinds), n = [];
  for (let s = i.length - 1; s >= 0; s--) {
    const o = i[s];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || n.push(o);
  }
  return n;
}
function fy(i) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const n of i)
    n.plan && t.add(n.plan), n.entity && e.add(n.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class my {
  constructor(t = Cc) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = qs([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = qs(this.held, t.entries, this.max) : this.entries = qs(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = qs(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function yy(i) {
  return i.kind === "write_failed" || i.kind === "block_error" || i.kind === "plan" && i.text.startsWith("error") ? "error" : i.kind === "write_blocked" || i.kind === "plan" && i.text.startsWith("fallback") ? "warning" : "";
}
function xe(i) {
  return i == null ? "–" : typeof i == "boolean" ? l(i ? "on" : "off") : String(typeof i == "number" ? Math.round(i * 1e3) / 1e3 : i);
}
function gy(i) {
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
function Xr(i) {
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
function Jr(i) {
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
function vy(i) {
  const t = `${xe(i.old)} → ${xe(i.new)}`, e = i.block ? i.port ? `${i.block}.${i.port}` : i.block : "";
  switch (i.kind) {
    case "write":
      return l("{entity}: {change}", { entity: i.entity, change: t });
    case "write_blocked":
      return l("{entity}: {value} not written (write protection)", { entity: i.entity, value: xe(i.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: i.entity, value: xe(i.new), error: i.text });
    case "hand":
      return i.new === null || i.new === void 0 ? l("{target}: manual mode off", { target: e }) : l("{target}: manual {value}", { target: e, value: xe(i.new) });
    case "force":
      return i.new === null || i.new === void 0 ? l("{target}: released", { target: e }) : l("{target}: forced to {value}", { target: e, value: xe(i.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: e, what: i.text, rev: xe(i.new) });
    case "plan":
      return i.new !== null && i.new !== void 0 ? `${Jr(i.text)} (rev ${xe(i.new)})` : Jr(i.text);
    case "save":
      return i.text === "type" ? l("block type {id} saved (rev {rev})", { id: i.block, rev: xe(i.new) }) : l("saved (rev {rev})", { rev: xe(i.new) });
    case "block_error":
      return l("{target}: {error}", { target: e, error: i.text });
    default:
      return i.text;
  }
}
function Zr(i) {
  return i.plan ? { plan: i.plan, block: i.block ? i.block.split("/")[0] : "" } : null;
}
function ei(i) {
  const t = i.trim();
  return t === Ae ? "" : t;
}
function yi(i) {
  var t;
  return ((t = i.group) == null ? void 0 : t.trim()) || Ae;
}
function Yr(i, t) {
  return yi(i) === (t.trim() || Ae) ? null : ei(t);
}
function by(i, t, e) {
  return !e.trim() || yi({ group: e }) === t ? [] : i.filter((n) => yi(n) === t).map((n) => n.id);
}
function Qr(i) {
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
    { action: "rename-group", label: "Rename group", disabled: i.group === Ae }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
const ni = ["auto", "light", "dark"], Pc = "yaac-theme";
function xy(i, t, e) {
  return i !== "auto" ? i : t ?? e ? "dark" : "light";
}
function wy(i) {
  return ni[(ni.indexOf(i) + 1) % ni.length];
}
function $y() {
  try {
    const i = localStorage.getItem(Pc);
    return ni.includes(i) ? i : "auto";
  } catch {
    return "auto";
  }
}
function ky(i) {
  try {
    localStorage.setItem(Pc, i);
  } catch {
  }
}
const Sy = It`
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
`, My = "0.20.0";
var Ey = Object.defineProperty, nt = (i, t, e, n) => {
  for (var s = void 0, o = i.length - 1, a; o >= 0; o--)
    (a = i[o]) && (s = a(t, e, s) || s);
  return s && Ey(t, e, s), s;
};
const Qi = (i) => {
  var t;
  return !!((t = window.matchMedia) != null && t.call(window, i).matches);
};
function _y(i) {
  var n, s;
  const t = (n = i == null ? void 0 : i.config) == null ? void 0 : n.latitude, e = (s = i == null ? void 0 : i.config) == null ? void 0 : s.longitude;
  return typeof t == "number" && typeof e == "number" ? { lat: t, lon: e } : null;
}
const fs = "\0new", Ay = /* @__PURE__ */ new Set(), to = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function Gs(i) {
  return i ? i.status === "fallback" && i.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: i.fallback_rev })}
${qt(i.error ?? "")}` : qt(i.error ?? "") : "";
}
const tl = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, da = class da extends Ft {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = $y(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simStart = Nu(localStorage.getItem("yaac-simstart")), this.starting = null, this.simPending = null, this.onlinePending = null, this.btLimit = Gp(localStorage.getItem("yaac-btlimit")), this.btScenario = "", this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.layout = pr(window.innerWidth, window.innerHeight), this.navDrawer = !1, this.libDrawer = !1, this.toolMenu = null, this.locked = Vu(localStorage.getItem("yaac-lock"), Qi("(pointer: coarse)"), Qi("(any-pointer: fine)")), this.resizer = new ResizeObserver(() => this.measure()), this.onViewport = () => this.style.setProperty("--yaac-kb", `${Fu(window.innerHeight, window.visualViewport)}px`), this.navPress = null, this.dropSheet = "", this.navCtx = null, this.refCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = py, this.evVersion = 0, this.tail = new my(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate(), this.navDown = (e) => {
      var o, a, r;
      if (e.pointerType !== "touch" || (a = (o = e.target).closest) != null && a.call(o, "input")) return;
      const n = e.target, s = { timer: 0, x: e.clientX, y: e.clientY, fired: !1 };
      s.timer = window.setTimeout(() => {
        var c;
        this.navPress === s && (s.fired = !0, (c = navigator.vibrate) == null || c.call(navigator, 15), n.dispatchEvent(new MouseEvent("contextmenu", { bubbles: !0, composed: !0, cancelable: !0, clientX: s.x, clientY: s.y })));
      }, fc), clearTimeout((r = this.navPress) == null ? void 0 : r.timer), this.navPress = s;
    }, this.navMove = (e) => {
      const n = this.navPress;
      n && !n.fired && ui({ x: n.x, y: n.y }, { x: e.clientX, y: e.clientY }) && (clearTimeout(n.timer), this.navPress = null);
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
    const t = pr(this.clientWidth, this.clientHeight);
    (t.size !== this.layout.size || t.short !== this.layout.short || t.drawers !== this.layout.drawers) && (this.layout = t), t.drawers || (this.navDrawer = this.libDrawer = !1);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), clearInterval(this.logTimer), this.stopEvents(), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia), this.resizer.disconnect(), (e = window.visualViewport) == null || e.removeEventListener("resize", this.onViewport);
  }
  willUpdate(t) {
    var e, n, s, o;
    this.hass && qc(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new xh(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", xy(this.themeMode, (s = (n = this.hass) == null ? void 0 : n.themes) == null ? void 0 : s.darkMode, !!((o = this.media) != null && o.matches))), this.setAttribute("layout", this.layout.size), this.toggleAttribute("short", this.layout.short), this.toggleAttribute("drawers", this.layout.drawers);
  }
  /** The edit lock is offered on small layouts and touch screens only (a desktop never sees it). */
  get lockable() {
    return this.layout.size !== "full" || Qi("(pointer: coarse)");
  }
  /** Online or simulation: blocks can be dragged (positions only). */
  get movable() {
    return Ku({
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
    return !this.narrow && ((t = this.hass) == null ? void 0 : t.dockedSidebar) !== "always_hidden" ? "" : customElements.get("ha-menu-button") ? g`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>` : g`<button class="hamenu" title=${l("Menu")}
      @click=${() => this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }))}>${ot("menu", 20)}</button>`;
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
      theme: tl[this.themeMode]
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
    return g`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu tools" role="menu" style="left:${t.x}px;top:${t.y}px;max-height:calc(100dvh - ${t.y + 8}px - var(--yaac-sab))"
        @keydown=${(n) => n.key === "Escape" && e(n)}>
        ${Hu(this.toolState()).map(
      (n) => n ? g`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => this.toolAction(n.action)}>${l(n.label)}</button>` : g`<hr />`
    )}
      </div>`;
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = va(this.catalog);
    for (const n of this.catalog) (t = this.editor) == null || t.model.catalog.set(n.type, n);
    (e = this.editor) == null || e.syncStale(), this.snippets = Ai(this.snippets);
  }
  toggleTheme() {
    this.themeMode = wy(this.themeMode), ky(this.themeMode);
  }
  async init() {
    try {
      this.catalog = va(await this.api.catalog()), this.loadCodePolicy(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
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
      this.snippets = Ai(await this.api.snippets());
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
    this.catalog = Ud(this.catalog, this.blockTypes);
    const t = (e = this.editor) == null ? void 0 : e.model.catalog;
    if (t) {
      for (const n of [...t.keys()]) Gt(n) && t.delete(n);
      for (const n of this.catalog) Gt(n.type) && t.set(n.type, n);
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
    const o = Em(t.model, e, n, (s == null ? void 0 : s.id) ?? _m(n, this.snippets.map((r) => r.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = Ai(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: n }));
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
    const s = e.map((a) => n.model.block(a)).filter((a) => a !== void 0), o = rp(s, n.model.catalog);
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
    const s = this.editor, o = s ? Ch(s.refs, s.model.plan, t) : [];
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
      t.history.persist(new Vc(t.model.plan.id, localStorage));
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
    this.setEditor(new Ie(e, ln(this.catalog))), this.notify(""), n && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var n;
    (n = this.editor) != null && n.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new Ie(t, ln(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(qr(t.model.toJSON(), this.plans.map((e) => e.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([ey(t, this.blockTypes)], { type: "application/json" })), n = document.createElement("a");
    n.href = e, n.download = iy(t), n.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var n;
      const e = (n = t.files) == null ? void 0 : n[0];
      if (e)
        try {
          const s = await e.text(), o = oy(s, this.plans.map((p) => p.id)), a = ny(s), r = await this.importTypes(o, a), c = qa(o.blocks, a), h = r ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: r }) : l("“{name}” imported – save to create it", { name: o.name });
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
      const c = n.get(r.id), h = this.blockTypes.find((p) => p.id.startsWith(`${r.id}_`) && /^\d+$/.test(p.id.slice(r.id.length + 1)) && Gr(p, r));
      if (!c) a.push(r);
      else {
        if (Gr(c, r)) continue;
        if (h) o.set(r.id, h.id);
        else {
          const p = qo(r.id, s);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: r.name, id: r.id, copy: p })
          ) && (s.add(p), o.set(r.id, p), a.push(r));
        }
      }
    }
    sy(t, e, o);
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
    const e = `plan_${Date.now().toString(36)}`, n = ml(e, l("New plan"));
    t && (n.group = t), this.setEditor(new Ie(n, ln(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t) {
      if (this.typeEdit) return this.saveTypeSheet();
      try {
        const e = t.model.toJSON(), n = await this.api.savePlan(e, e.rev);
        t.model.plan.rev = n.rev, t.model.plan.enabled = n.enabled, Kd(t.model.plan, n.plan), t.history.markSaved();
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
        const s = new Ie(n.plan, ln(this.catalog));
        s.serverRefs = this.refs;
        const o = s.onChange(() => this.requestUpdate(), !1);
        this.revView = { info: n, editor: s, changes: cm(n.plan, e.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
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
        e.history.markSaved(), this.setEditor(new Ie(o.plan, ln(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: t, next: o.rev }));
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
        (n = this.editor) == null || n.history.markSaved(), await this.refresh(), this.setEditor(new Ie(s.plan, ln(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: s.name || t.id, rev: s.rev }));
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
      <span class="ro">${mi(e.ts)}${e.user ? ` · ${e.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${hm(t.changes)}</span>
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
    this.setEditor(new Ie(Sc(e), ln(this.catalog))), this.typeEdit = e;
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
    const { type: n, problems: s } = $m(t.model.plan, t.model.catalog, e);
    if (s.length) return this.notify(s.join(" · "), "error");
    try {
      let a;
      try {
        a = await this.api.saveType(n, e.rev);
      } catch (c) {
        if (!(c instanceof Un) || c.code !== "type_impact" || !c.impact) throw c;
        const h = km(c.impact, (d) => this.planName(d)), p = `${l("This change breaks:")}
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
    const { type: s, problems: o } = Pr(n.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(s, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: a, id: r } = bm(n.model, t, s);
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
      const s = await this.api.getPlan(n), o = zh(s, t.filter((a) => a.plan_id === n));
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
    const n = new wi(), s = {};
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
    const t = Ru(this.simStart, Date.now() / 1e3);
    return "error" in t ? (this.notify(t.error, "error"), null) : t.start;
  }
  setSimStart(t) {
    this.simStart = { ...this.simStart, ...t }, localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }
  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  async openSim(t, e) {
    var p, d;
    const n = new zu(), s = {}, o = this.sim;
    this.simPending = s, this.starting = "sim";
    const a = e === "now" ? Bu(this.simStart, this.planRunning(t)) : "fresh", r = Xi(t.model.plan, this.simStart.scenario), c = { plan: t.model.plan, start: e, states: a, speed: 1, playing: !0, ...r ? { scenario: r } : {} }, h = (u) => {
      var v, b, x, w;
      const y = (v = n.info) == null ? void 0 : v.error, m = ((b = n.info) == null ? void 0 : b.block_errors) ?? 0;
      if (n.apply(u), this.sim !== n) return;
      this.liveVersion = n.version, this.requestUpdate();
      const f = (x = n.info) == null ? void 0 : x.last_block_error;
      u.ended ? (this.stopLive(), this.notify(u.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : (w = n.info) != null && w.error && !y ? this.notify(`${l("Simulation stopped with an error")}: ${qt(n.info.error)}`, "error") : !m && f && this.notify(Ho(f), "error");
    };
    try {
      let u;
      try {
        u = await this.api.subscribeSim(c, h);
      } catch (m) {
        if (!(m instanceof Un && m.code === "too_many_sessions" && o && this.sim === o)) throw m;
        if ((p = this.simUnsub) == null || p.call(this), this.simUnsub = void 0, this.simPending !== s) return;
        u = await this.api.subscribeSim(c, h);
      }
      const y = this.backtest || this.live && this.live !== (o == null ? void 0 : o.live);
      if (this.simPending !== s || this.editor !== t || y) return u();
      (d = this.simUnsub) == null || d.call(this), this.simUnsub = u, this.sim = n, clearInterval(this.simAlive), this.simAlive = setInterval(() => {
        const m = this.sim;
        m && Cu(m, document.visibilityState === "visible") && this.api.simControl(m.session, { action: "keepalive" }).catch(() => {
        });
      }, Ou), this.live = n.live, this.drill = [], this.liveVersion = n.version, n.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: n.missing.join(", ") }), "error");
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
    const s = this.editor, o = s ? jn(s.model.plan) : [];
    if (!o.length) return "";
    const a = s ? Xi(s.model.plan, t) : "";
    return g`<select title=${l("Scenario: hand changes applied at their time after the start")} ?disabled=${n}
      @change=${(r) => e(r.target.value)}>
      <option value="" ?selected=${!a}>${l("Scenario: none")}</option>
      ${o.map((r) => g`<option value=${r.name} title=${bc(r)} ?selected=${r.name === a}>${l("Scenario: {name}", { name: r.name })}</option>`)}
    </select>`;
  }
  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  async saveScenario(t) {
    const e = this.editor, n = this.sim;
    if (!(!e || !(n != null && n.session)))
      try {
        const s = await this.api.simScenario(n.session);
        if (this.editor !== e) return;
        e.setScenarios(nm(jn(e.model.plan), t, s.overrides)), this.closeDialog(), this.requestUpdate(), s.full ? this.notify(l("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name: t, n: s.overrides.length }), "error") : this.notify(l("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name: t, n: s.overrides.length }));
      } catch (s) {
        this.fail(s);
      }
  }
  deleteScenario(t) {
    const e = this.editor;
    e && (e.setScenarios(sm(jn(e.model.plan), t)), this.requestUpdate());
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const t = this.editor;
    if (!t) return "";
    const e = Object.entries(co(t.model.plan)), n = e.length, s = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...e.map(([o, a]) => `${o}: ${yu(a)}`)];
    return g`<button class=${n ? "on" : ""} title=${s.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${n ? ` (${n})` : ""}</button>`;
  }
  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  simNotes(t) {
    const e = t.stillMissing(), n = Object.entries(t.assumed), s = [l("Inputs not fed from Home Assistant:"), ...n.map(([o, a]) => `${o}: ${hr(a)}`)].join(`
`);
    return g`${e.length ? g`<span class="chip warn" title=${l("Click an input to set its value")}>${ot("warning", 12)} ${l("No start value: {ids}", { ids: e.join(", ") })}</span>` : ""}
    ${n.length ? g`<span class="chip" title=${s}>${l("Assumed inputs: {n}", { n: n.length })}</span>` : ""}
    ${t.pastHistory && t.historyEnd !== null ? g`<span class="chip warn" title=${l("The recorded history ends at {time}: the inputs hold their last value since", { time: po(t.historyEnd) })}>${l("History over")}</span>` : ""}`;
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
      ${e.playing ? g`<button title=${l("Pause")} ?disabled=${n} @click=${() => this.simControl({ action: "pause" })}>${ot("pause", 14)}</button>` : g`<button title=${l("Play")} ?disabled=${n} @click=${() => this.simControl({ action: "play" })}>${ot("play", 14)}</button>`}
      <button title=${l("Step: to the next timer or input change")} ?disabled=${n} @click=${() => this.simControl({ action: "step" })}>${ot("step", 14)}</button>
      <span class="sep"></span>
      ${ku.map(
      (s) => g`<button class=${e.speed === s ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: s })}
          @click=${() => this.simControl({ action: "speed", speed: s })}>${s}×</button>`
    )}
      <span class="sep"></span>
      ${Su.map(
      (s) => g`<button title=${l("Jump ahead (clicks while a jump runs add up)")} ?disabled=${n || !Eu(e)} @click=${() => this.simControl({ action: "jump", seconds: s.s })}>${l(s.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${po(e.now)}</span>
      <span class="muted">${t.elapsed()}</span>
      ${e.target !== null ? g`<span class="muted" title=${l("Simulated time still to run")}>${l("Running…")} ${Mu(e)}</span>` : ""}
      ${e.slow ? g`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${e.done && !e.error ? g`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${e.error ? g`<span class="chip warn" title=${qt(e.error)}>${ot("warning", 12)} ${l("Error")}</span>` : ""}
      ${((s) => s ? g`<span class="chip warn" title=${s.title}>${ot("warning", 12)} ${s.label}</span>` : "")(Au(e))}
      ${this.simNotes(t)}
      ${e.overrides_full ? g`<span class="chip warn" title=${l("A scenario saved from this simulation misses the later hand changes")}>${l("Only the first 1000 hand changes recorded")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${l("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => this.dialog = { kind: "scenarios" }}>${l("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(s) => {
      const o = s.target.value;
      this.setSimStart(o === "history" && !this.simStart.at ? { from: o, at: Ui(Date.now() / 1e3 - 86400) } : { from: o });
    }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history" ? g`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${Ui(Date.now() / 1e3 - Kn)} max=${Ui(Date.now() / 1e3)} @change=${(s) => this.setSimStart({ at: s.target.value })} />` : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (s) => this.setSimStart({ scenario: s }))}
      <button title=${l("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${l("Restart")}</button>
      ${this.simStarting ? g`<span class="muted">${l("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${Pu(e)}>${l("Writes")}: ${t.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${ot("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(t = ((e) => (e = this.backtest) == null ? void 0 : e.range)() ?? "24 h") {
    var c;
    const n = this.editor;
    if (!n) return;
    this.live && this.stopLive(), this.closeRevision();
    const s = ((c = lr.find((h) => h.id === t)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), a = this.backtest, r = { range: t, loading: !0, keys: (a == null ? void 0 : a.keys) ?? [], cursor: o, result: a == null ? void 0 : a.result };
    this.backtest = r, this.dialog = null;
    try {
      const h = n.model.plan, p = Xi(h, this.btScenario), d = await this.api.replay({ plan: h, t0: o - s, t1: o, points: 1500, max_seconds: this.btLimit, ...p ? { scenario: p } : {} });
      if (this.backtest !== r || this.editor !== n) return;
      const u = r.keys.length ? r.keys.filter((m) => m in d.series) : tu(h, d);
      this.backtest = { ...r, loading: !1, result: d, keys: u, live: cr(d, o) }, this.liveVersion++;
      const y = _u(d);
      d.error ? this.notify(`${l("Backtest stopped with an error")}: ${qt(d.error)}`, "error") : d.truncated && d.t_end ? this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(d.t_end), s: this.btLimit }), "error") : y && this.notify(y, "error");
    } catch (h) {
      this.backtest === r && (this.backtest = { ...r, loading: !1 }), this.fail(h);
    }
  }
  setLimit(t) {
    this.btLimit = t, localStorage.setItem("yaac-btlimit", String(t));
  }
  setCursor(t) {
    const e = this.backtest;
    e != null && e.result && (this.backtest = { ...e, cursor: t, live: cr(e.result, t) }, this.liveVersion++);
  }
  pickPort(t, e, n) {
    const s = this.backtest, o = this.editor;
    if (!(s != null && s.result) || !o) return;
    const a = eu(o.model.plan, t, e, n);
    if (!(a in s.result.series)) return this.notify(l("No values recorded for {key}", { key: a }), "error");
    if (!cc(s.result.series[a]) && !s.keys.includes(a))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: a }));
    this.backtest = { ...s, keys: nu(s.keys, a) };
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
    for (const [a, r] of Object.entries((e == null ? void 0 : e.assumed) ?? {})) n.push(`${a}: ${hr(r)}`);
    const o = Object.keys((e == null ? void 0 : e.writes) ?? {}).map((a) => `${a}: ${ou(e, a)}`).join(" · ");
    return g`<div class="trend">
      <div class="trend-bar">
        ${lr.map(
      (a) => g`<button class=${t.range === a.id ? "on" : ""} ?disabled=${t.loading} @click=${() => this.goBacktest(a.id)}>${a.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${t.loading} @click=${() => this.goBacktest()}>${ot("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${t.loading}
          @change=${(a) => this.setLimit(Number(a.target.value))}>
          ${lc.map((a) => g`<option value=${a} ?selected=${a === this.btLimit}>${l("max. {s} s", { s: a })}</option>`)}
        </select>
        ${this.signalButton()}
        ${this.scenarioSelect(this.btScenario, (a) => {
      this.btScenario = a, this.goBacktest();
    }, t.loading)}
        ${t.loading ? g`<span class="muted">${l("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${e ? g`<span class="muted" title=${l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${o || "–"}</span>` : ""}
        ${n.length ? g`<span class="chip warn" title=${n.join(`
`)}>${ot("warning", 12)} ${n.length}</span>` : ""}
      </div>
      <yaac-trend .result=${e} .keys=${t.keys} .labels=${this.trendLabels(t.keys)} .cursor=${t.cursor}
        @yaac-cursor=${(a) => this.setCursor(a.detail.t)}></yaac-trend>
    </div>`;
  }
  /** Online: open the inside of instance ``id`` of the shown sheet (read-only, live values). */
  drillInto(t) {
    var p;
    const e = ((p = this.drill.at(-1)) == null ? void 0 : p.editor) ?? this.editor, n = e == null ? void 0 : e.model.block(t);
    if (!this.live || !e || !n || !Gt(n.type)) return;
    const s = this.blockTypes.find((d) => wn(d.id) === n.type);
    if (!s) return this.notify(l("Block type {id} not found", { id: n.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, a = new Set(e.model.plan.wires.filter((d) => d.to[0] === t).map((d) => d.to[1])), { plan: r, fed: c } = wm(s, n, a), h = new Ie(r, new Map(this.editor.model.catalog));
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
    const s = t.editor.model.plan.blocks.filter((a) => Gt(a.type)).map((a) => {
      var r;
      return { id: a.id, outputs: ((r = this.blockTypes.find((c) => wn(c.id) === a.type)) == null ? void 0 : r.outputs) ?? [] };
    }), o = Vp(e, t.id, s);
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
        const a = this.sim;
        let r;
        if (a) {
          const h = await this.api.simSet(a.session, Tu((o = s.model.block(t)) == null ? void 0 : o.type, t, e, n));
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
    var r, c, h, p, d, u, y;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "history")
      return g`<yaac-history-dialog .api=${this.api} .planId=${t.model.plan.id} .planName=${t.model.plan.name}
        .viewing=${((r = this.revView) == null ? void 0 : r.info.rev) ?? 0}
        @close=${() => this.closeDialog()}
        @show=${(m) => void this.showRevision(m.detail.rev)}
        @restore=${(m) => void this.restoreRevision(m.detail.rev)}></yaac-history-dialog>`;
    if (e.kind === "refRename")
      return g`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(m) => {
        const f = m.detail.map((v) => ({ plan_id: v.plan_id, block_id: v.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, f), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "signals")
      return g`<yaac-signal-dialog .inputs=${du(t.model.plan, t.model.catalog)} .signals=${co(t.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(m) => this.applySignals(m.detail)}></yaac-signal-dialog>`;
    if (e.kind === "scenarios")
      return g`<yaac-scenario-dialog .scenarios=${jn(t.model.plan)} ?canSave=${!!((c = this.sim) != null && c.session) && !this.sim.ended}
        @close=${() => this.closeDialog()}
        @save=${(m) => void this.saveScenario(m.detail.name)}
        @delete=${(m) => this.deleteScenario(m.detail.name)}></yaac-scenario-dialog>`;
    if (e.kind === "plan")
      return g`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((m) => m.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((m) => m.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(m) => {
        const { sheetsOn: f, ...v } = m.detail;
        t.setPlanSettings(v), t.setSheetsOn(f), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const m = t.model.block(e.frame), f = ((m == null ? void 0 : m.comment) ?? "").split(/\r?\n/)[0].trim();
      return g`<yaac-type-dialog mode="area" .typeName=${f} .taken=${this.blockTypes.map((v) => v.id)}
        .problems=${(v) => Pr(t.model, e.frame, v).problems}
        @close=${() => this.closeDialog()}
        @apply=${(v) => this.saveAreaAsType(e.frame, v.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const m = this.blockTypes.find((f) => f.id === e.id);
      return m ? g`<yaac-type-dialog mode="edit" .typeId=${m.id} .typeName=${m.name} .desc=${m.desc ?? ""}
        .usedBy=${[...(((h = m.used_by) == null ? void 0 : h.plans) ?? []).map((f) => this.planName(f)), ...((p = m.used_by) == null ? void 0 : p.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(f) => this.setTypeMeta(m.id, f.detail)}></yaac-type-dialog>` : "";
    }
    const n = t.model.block(e.id), s = n && Z(t.model.catalog, n);
    if (!n || !s) return "";
    const o = new Set(t.model.plan.wires.filter((m) => m.to[0] === n.id).map((m) => m.to[1])), a = {};
    if (this.live)
      for (const m of t.model.plan.wires.filter((f) => f.to[0] === n.id)) {
        const f = this.live.value(m.from[0], m.from[1]);
        typeof f == "number" && (a[m.to[1]] = f);
      }
    return g`<yaac-block-dialog .block=${n} .refNames=${Nh(t.refs)} .entry=${s} .wired=${o} .states=${((d = this.hass) == null ? void 0 : d.states) ?? {}} .baseUrl=${((y = (u = this.hass) == null ? void 0 : u.hassUrl) == null ? void 0 : y.call(u, "")) ?? ""} .liveInputs=${a} .site=${_y(this.hass)}
      .codePolicy=${this.codePolicy} .codeCheck=${(m) => this.api.codeCheck(m)}
      .idError=${this.live ? void 0 : (m) => Wl(t.model, n.id, m)}
      ?typeActions=${!this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: n.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(n.type.slice(tn.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(m) => {
      var w;
      const f = String(n.params.name ?? ""), v = String(((w = m.detail.params) == null ? void 0 : w.name) ?? f), b = v !== f ? Ph(t.refs, t.model.plan, n.id, f) : [];
      if (b.length) {
        this.dialog = { kind: "refRename", id: n.id, patch: m.detail, from: f, to: v, links: b };
        return;
      }
      const x = t.updateBlock(n.id, m.detail, [], m.detail.portMap);
      this.closeDialog(), x && this.live && this.tuneBlock(n.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav(t = !1) {
    const e = this.editor, n = e == null ? void 0 : e.model.plan.id, s = [...this.plans];
    if (e && !this.typeEdit && !s.some((c) => c.id === n) && s.push({ id: n, name: `${e.model.plan.name} (${l("new")})`, group: e.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen && !t)
      return g`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const o = !!this.live, a = s.find((c) => c.id === this.dragPlan), r = (c) => ({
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
      ${Ah(s).map(
      (c) => {
        var h;
        return g`<details open class=${this.dropGroup === c.group ? "drop" : ""}
            @dragover=${(p) => {
          !a || Yr(a, c.group) === null || (p.preventDefault(), p.dataTransfer.dropEffect = "move", this.dropGroup = c.group);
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
          const d = p.id === n, u = d ? e.sheets : pe(p), y = (d ? e.model.plan.name : p.name) || p.id, m = ((f = this.renaming) == null ? void 0 : f.kind) === "plan" && this.renaming.key === p.id;
          return g`<div class="plan ${d ? "on" : ""} ${this.dragPlan === p.id ? "dragging" : ""}" title=${Gs(p) || l(to[p.status] ?? p.status)}
                draggable=${m || t ? "false" : "true"}
                @dragstart=${(v) => {
            v.dataTransfer.setData("application/x-yaac-plan", p.id), v.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = p.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !d && !m && this.open(p.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: p.id }}
                @contextmenu=${(v) => this.openNavMenu(v, r(p))}>
                <span class="led ${p.status}"></span>${m ? this.renameInput(y, (v) => this.renamePlan(p.id, v)) : y}</div>
              ${u.length > 1 || d ? u.map(
            (v) => g`<div class="sheet ${d && e.sheet === v.id ? "on" : ""} ${_e(v) ? "" : "off"}"
                      title=${_e(v) ? v.name : `${v.name}: ${l("switched off, stopped")}`}
                      @contextmenu=${(b) => this.openNavMenu(b, d ? this.sheetTarget(e, v) : r(p))}
                      @click=${() => this.gotoSheet(p.id, v.id)}>${v.name}${_e(v) ? "" : g`<span class="offb">${l("off")}</span>`}</div>`
          ) : ""}`;
        })}</details>`;
      }
    )}
      ${this.blockTypes.length ? g`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${this.blockTypes.map((c) => {
      var d, u;
      const h = ((d = this.typeEdit) == null ? void 0 : d.id) === c.id, p = ((u = c.used_by) == null ? void 0 : u.plans.length) ?? 0;
      return g`<div class="plan ${h ? "on" : ""}" title=${`${c.desc || c.id}
${p === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: p })}`}
                @click=${() => !h && this.openType(c.id)}
                @contextmenu=${(y) => this.openNavMenu(y, { kind: "type", type: c, current: h })}>
                <span class="led type"></span>${c.name || c.id}</div>`;
    })}</details>` : ""}
      ${this.deleted.length ? g`<details class="deleted">
            <summary>${l("Deleted plans")} (${this.deleted.length})</summary>
            ${this.deleted.map(
      (c) => g`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: c.rev, time: mi(c.archived) })}${c.by ? ` (${c.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(c)}><span class="led"></span>${c.name}</div>`
    )}</details>` : ""}
      ${a ? g`<div class="newgroup ${this.dropGroup === fs ? "drop" : ""}"
            @dragover=${(c) => {
      c.preventDefault(), this.dropGroup = fs;
    }}
            @dragleave=${() => this.dropGroup === fs && (this.dropGroup = "")}
            @drop=${(c) => {
      c.preventDefault(), this.dropOnGroup(fs);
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
    var a, r;
    if ((r = (a = t.target).closest) != null && r.call(a, "input")) return;
    t.preventDefault(), t.stopPropagation();
    const n = Qr(e).length * 32 + 12, s = Math.max(4, Math.min(t.clientX, window.innerWidth - 204)), o = t.clientY + n > this.viewBottom() - 8 ? Math.max(8, t.clientY - n) : t.clientY;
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
        ${Qr(t.target).map(
      (n) => n ? g`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => void this.navAction(n.action, t.target)}>${l(n.label)}</button>` : g`<hr />`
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
      t === "new" ? this.newPlan(e.kind === "group" ? ei(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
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
          return this.loadUnsaved(qr(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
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
    const n = by(this.plans, t, e), s = this.editor;
    try {
      for (const o of n) await this.setMeta(o, { group: ei(e) });
      s && !this.plans.some((o) => o.id === s.model.plan.id) && yi(s.model.plan) === t && s.setPlanSettings({ group: ei(e) }), await this.refresh();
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
    if (t === fs) {
      const r = (a = prompt(l("Name of the new group"))) == null ? void 0 : a.trim();
      if (!r) return;
      t = r;
    }
    const s = Yr(n, t);
    if (s !== null)
      try {
        await this.setMeta(e, { group: s }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: n.name || e, group: l(s || Ae) }));
      } catch (r) {
        this.fail(r);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? ly(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, n = t.model.plan.id, s = this.logSeen[n] ?? 0, o = cy(e, s), a = hy(o ? e.filter((h) => h.entry.timestamp > s) : e), r = o ? a === "ERROR" || a === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
    return g`<button class="logbtn ${r}" title=${l("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${ot(o ? "warning" : "list")}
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
    const t = this.evFilter, e = this.tail.entries, { plans: n, entities: s } = fy(e), o = new Map(this.plans.map((d) => [d.id, d.name || d.id])), a = (d) => o.get(d) ?? d, r = uy(e, t), c = 300, h = (d) => this.evFilter = { ...t, ...d }, p = (d) => d.target.value;
    return g`<div class="evfilter">
        <select title=${l("Plan")} @change=${(d) => h({ plan: p(d) })}>
          <option value="" ?selected=${!t.plan}>${l("All plans")}</option>
          ${n.map((d) => g`<option value=${d} ?selected=${t.plan === d}>${a(d)}</option>`)}
        </select>
        <select title=${l("Entity")} @change=${(d) => h({ entity: p(d) })}>
          <option value="" ?selected=${!t.entity}>${l("All entities")}</option>
          ${s.map((d) => g`<option value=${d} ?selected=${t.entity === d}>${d}</option>`)}
        </select>
        <select title=${l("Kind")} @change=${(d) => h({ kinds: p(d) ? [p(d)] : [] })}>
          <option value="" ?selected=${!t.kinds.length}>${l("All kinds")}</option>
          ${dy.map((d) => g`<option value=${d} ?selected=${t.kinds[0] === d}>${Xr(d)}</option>`)}
        </select>
      </div>
      ${r.slice(0, c).map((d) => this.renderEvent(d, a))}
      ${r.length > c ? g`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: r.length - c })}</div>` : ""}
      <div class="hint">${e.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const n = yy(t), s = Zr(t);
    return g`<div class="logitem ${n}" title=${s != null && s.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${n}">${Xr(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? g`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${vy(t)}${t.trigger ? g`<span class="trg"> ← ${gy(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const n = (s) => {
      const o = [];
      let a = Oc(s.entry).trim();
      for (; ; ) {
        let r = -1, c = "";
        for (const h of s.entities) {
          const p = a.indexOf(h);
          p >= 0 && (r < 0 || p < r) && ([r, c] = [p, h]);
        }
        if (r < 0) break;
        o.push(a.slice(0, r), g`<mark>${c}</mark>`), a = a.slice(r + c.length);
      }
      return o.push(a), o;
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
    var o, a;
    const e = Zr(t);
    if (!e || !this.plans.some((r) => r.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const n = this.editor, s = e.block && (n == null ? void 0 : n.model.plan.id) === e.plan ? n.model.block(e.block) : void 0;
    !n || !s || (n.setSheet(se(n.model.plan, s)), n.selection.set([s.id]), (a = this.canvas) == null || a.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((n) => n.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, n = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !n) return;
    const s = se(e.model.plan, n);
    e.setSheet(s), e.selection.set(t.blocks.filter((a) => {
      const r = e.model.block(a);
      return !!r && se(e.model.plan, r) === s;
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
    for (const a of t.model.plan.blocks) n.set(se(t.model.plan, a), (n.get(se(t.model.plan, a)) ?? 0) + 1);
    const s = !e && !this.starting, o = t === this.editor;
    return g`<div class="tabs" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp}
        @pointercancel=${this.navUp} @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${t.sheets.map((a, r) => {
      const c = Mh(t.model.plan, a.id, t.sheet === a.id, s), h = s ? l("Click: show · double-click: rename · right-click: menu") : a.name;
      return g`<div class="tab ${t.sheet === a.id ? "on" : ""} ${this.dropSheet === a.id ? "drop" : ""} ${_e(a) ? "" : "off"}"
          title=${_e(a) ? h : `${h}
${l("Switched off: the blocks do not run")}`}
          @click=${() => {
        t.setSheet(a.id), this.fitSoon();
      }}
          @contextmenu=${(p) => o && this.openNavMenu(p, this.sheetTarget(t, a))}
          @dblclick=${() => s && this.renameSheet(t, a.id)}>
          ${a.name}${_e(a) ? "" : g`<span class="offb">${l("off")}</span>`}<span class="n">${n.get(a.id) ?? 0}</span>
          ${c.move ? g`<span class="tb" title=${l("Move left")} @click=${(p) => this.sheetOp(p, () => r > 0 && t.moveSheet(a.id, -1))}>‹</span>
                <span class="tb" title=${l("Move right")} @click=${(p) => this.sheetOp(p, () => t.moveSheet(a.id, 1))}>›</span>` : ""}
          ${c.remove ? g`<span class="tb del" title=${l("Delete empty sheet")} @click=${(p) => this.sheetOp(p, () => {
        const d = t.removeSheet(a.id);
        d && this.notify(d, "error");
      })}>×</span>` : ""}</div>`;
    })}
      ${s ? g`<button title=${l("Add sheet")} @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>` : ""}
      ${s && t.selection.size && t.sheets.length > 1 ? g`<select title=${l("Move selection to another sheet")} @change=${(a) => {
      const r = a.target.value;
      a.target.value = "";
      const c = r && t.moveSelectionToSheet(r);
      c && this.notify(c, "error"), this.requestUpdate();
    }}>
            <option value="">${l("Move selection to …")}</option>
            ${t.sheets.filter((a) => a.id !== t.sheet).map((a) => g`<option value=${a.id}>${a.name}</option>`)}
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
      empty: !n.blocks.some((s) => se(n, s) === e.id),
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
    return !e || _e(e) ? "" : g`<div class="crumbs sheetoff" role="status">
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
    if (!(t instanceof Un)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : t.errors.length && t.message !== t.errors.join("; ") ? `${qt(t.message)}: ${t.errors.map(qt).join("; ")}` : t.errors.length === 1 ? qt(t.errors[0]) : qt(t.message);
    this.notify(e, "error");
  }
  render() {
    var y, m, f, v, b, x, w, M;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, n = this.plans.find(($) => $.id === e), s = (n == null ? void 0 : n.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, a = ((y = this.live) == null ? void 0 : y.forces.size) ?? 0, r = [...(((m = this.live) == null ? void 0 : m.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([$, P]) => `${$} = ${P}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun", h = this.layout.size === "phone", p = this.layout.size !== "full", d = this.layout.drawers, u = g`<button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!t || !!this.revView} @click=${() => this.save()}>
          ${ot("save")}<span class="label">${l("Save")}</span>${t != null && t.history.dirty ? g`<span class="dirty"></span>` : ""}
        </button>`;
    return g`
      <div class="toolbar">
        ${this.renderMenuButton()}
        ${d ? g`<button class="navtoggle ${this.navDrawer ? "on" : ""}" title=${l("Plans")} @click=${() => {
      this.libDrawer = !1, this.navDrawer = !this.navDrawer;
    }}>${ot("list", 20)}</button>` : ""}
        <div class="brand"><span class="logo">${ot("logo", 18)}</span><span>YAAC<span class="version">${My}</span></span></div>
        <div class="select">
          <select title=${l("Choose plan")} @change=${($) => this.open($.target.value)}>
            ${this.plans.map(
      ($) => g`<option value=${$.id} ?selected=${$.id === e}>${($.id === e ? t.model.plan.name : $.name) || $.id}</option>`
    )}
            ${t && !n ? g`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        ${p ? g`<button class="more ${this.toolMenu ? "on" : ""}" title=${l("More")} @click=${($) => this.openToolMenu($)}>${ot("more", 20)}</button>` : g`<div class="group">
          <button title=${l("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${ot("file")}<span class="label">${l("New")}</span></button>
          <button title=${l("Duplicate")} ?disabled=${!t || o || !!this.typeEdit} @click=${() => this.duplicate()}>${ot("copy")}</button>
          <button title=${l("Export as JSON")} ?disabled=${!t || !!this.typeEdit} @click=${() => this.exportCurrent()}>${ot("download")}</button>
          <button title=${l("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${ot("upload")}</button>
          <button title=${this.typeEdit ? l("Delete block type") : l("Delete plan")} ?disabled=${!t || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${ot("trash")}</button>
          <button title=${this.typeEdit ? l("Block type settings") : l("Plan settings")} ?disabled=${!t || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${ot("gear")}</button>
          <button title=${l("Versions")} ?disabled=${!n || !!this.typeEdit} @click=${() => this.dialog = { kind: "history" }}>${ot("history")}</button>
        </div>
        <div class="group">
          <button title=${l("Undo (Ctrl+Z)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canUndoMove) : !(t != null && t.history.canUndo)}
            @click=${() => this.undoRedo(!1)}>${ot("undo")}</button>
          <button title=${l("Redo (Ctrl+Y)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canRedoMove) : !(t != null && t.history.canRedo)}
            @click=${() => this.undoRedo(!0)}>${ot("redo")}</button>
          <button title=${l("Properties (double-click, Enter)")} ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${ot("sliders")}</button>
          <button title=${l("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !t}
            @click=${() => this.arrange()}>${ot("layout")}<span class="label">${l("Arrange")}</span></button>
          <button title=${l("Save selection as snippet")} ?disabled=${o || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${ot("snippet")}</button>
          <button title=${l("Delete selection (Del)")} ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${ot("trash")}
          </button>
        </div>`}
        ${h ? g`${u}<span class="break"></span>` : ""}
        <div class="mode">
          <button class=${o ? "" : "on"} title=${l("Edit")} ?disabled=${!t} @click=${() => {
      this.closeRevision(), this.stopLive();
    }}>
            ${ot("edit")}<span class="label">Edit</span></button>
          <button class="${this.backtest ? "on backtest" : ""}" ?disabled=${!t || !!this.typeEdit}
            title=${l("Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them")}
            @click=${() => this.backtest ? void 0 : this.goBacktest()}>${ot("chart")}<span class="label">${l("Backtest")}</span></button>
          <button class="${this.sim ? "on sim" : ""}" ?disabled=${!t || !!this.typeEdit || this.simStarting}
            title=${l("Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)")}
            @click=${() => this.goSim()}>${ot("flask")}<span class="label">${this.simStarting ? l("Starting…") : l("Simulation")}</span><span class="beta" title=${l("Beta: still being tested, may change")}>${l("BETA")}</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" ?disabled=${!t || !n}
            title=${n ? l("Online: live values, click an output to force it, drag blocks to move them") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => this.goOnline()}>${ot("play")}<span class="label">Online</span></button>
        </div>
        ${n && !this.typeEdit ? g`<button title=${n.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${n.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${a ? g`<span class="chip forces" title="${r}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${a === 1 ? l("1 force active") : l("{n} forces active", { n: a })}</span>` : ""}
        ${t ? g`${this.typeEdit ? g`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((f = this.typeEdit.used_by) == null ? void 0 : f.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((v = this.typeEdit.used_by) == null ? void 0 : v.plans.length) ?? 0 })}</span>` : g`<span class="chip status ${s}" title=${Gs(n)}
                    @click=${() => h && this.notify(`${l(to[s] ?? s)}${Gs(n) ? ` – ${Gs(n)}` : ""}`)}><span class="led"></span><span class="txt">${l(to[s] ?? s)}</span></span>`}
              ${o && ((b = this.live) != null && b.load) ? g`<span class="chip count" title=${Up(this.live.load)}>${Hp(this.live.load)}</span>` : ""}
              ${this.codePolicy && !this.codePolicy.code && qa(t.model.plan.blocks).length ? g`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        ${this.lockable && !this.backtest && !this.revView ? g`<button class="lock ${this.locked ? "on" : ""}" title=${this.locked ? l("Unlock editing") : l("Lock editing (view only)")}
              @click=${() => this.toggleLock()}>${ot(this.locked ? "lock" : "unlock", 20)}</button>` : ""}
        ${d && !o ? g`<button class="libtoggle ${this.libDrawer ? "on" : ""}" title=${l("Blocks")} @click=${() => {
      this.navDrawer = !1, this.libDrawer = !this.libDrawer;
    }}>${ot("blocks", 20)}</button>` : ""}
        ${p ? "" : g`<button title=${l(tl[this.themeMode])} @click=${() => this.toggleTheme()}>${ot(c)}</button>
          <span class="divider"></span>`}
        ${h ? "" : u}
      </div>
      <div class="main ${this.sim ? "sim" : this.live ? "online" : this.backtest ? "backtest" : ""}" @yaac-port-pick=${($) => this.pickPort($.detail.id, $.detail.port, $.detail.dir)} @yaac-force=${($) => this.setForce($.detail.id, $.detail.port, $.detail.value)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-ref-jump=${($) => this.jumpRef($.detail.id, $.detail.x, $.detail.y)}
        @yaac-tune=${($) => this.tuneBlock($.detail.id)}
        @yaac-hand=${($) => this.setHand($.detail.id, $.detail.port, $.detail.change)} @yaac-edit-block=${($) => this.editBlock($.detail.id)}
        @keydown=${($) => {
      ($.ctrlKey || $.metaKey) && $.key.toLowerCase() === "s" && !this.revView && ($.preventDefault(), this.save()), $.key === "Escape" && this.drill.length ? this.drill = this.drill.slice(0, -1) : $.key === "Escape" && this.revView && this.closeRevision();
    }}
        @yaac-drill=${($) => this.drillInto($.detail.id)}>
        ${d ? "" : this.renderNav()}
        ${o || d && !this.libDrawer ? "" : g`<yaac-library class=${d ? "drawer" : ""} .drawer=${d} .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-drawer-close=${() => this.libDrawer = !1}
          @yaac-block-insert=${($) => {
      var P;
      this.libDrawer = !1, (P = this.canvas) == null || P.insertAtCenter($.detail.type);
    }}
          @yaac-snippet-insert=${($) => {
      this.libDrawer = !1, this.insertSnippet($.detail.id);
    }}
          @yaac-snippet-delete=${($) => this.deleteSnippet($.detail.id)}
          @yaac-type-open=${($) => this.openType($.detail.id)}></yaac-library>`}
        <div class="sab-probe" aria-hidden="true"></div>
        <div class="work">
          ${this.renderLog()}
          ${this.renderCrumbs()}${this.renderRevBar()}${this.renderSheetOff()}
          <yaac-canvas .editor=${((x = this.revView) == null ? void 0 : x.editor) ?? ((w = this.drill.at(-1)) == null ? void 0 : w.editor) ?? t} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest || !!this.revView} .pick=${!!this.backtest}
            .locked=${this.lockable && this.locked && !o} .sim=${!!this.sim} .movable=${this.movable} .fed=${((M = this.drill.at(-1)) == null ? void 0 : M.fed) ?? Ay}
            @yaac-snippet-inserted=${($) => this.snippetInserted($.detail.name, $.detail.ids)}></yaac-canvas>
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
da.styles = [
  Sy,
  It`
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
let Y = da;
nt([
  I({ attribute: !1 })
], Y.prototype, "hass");
nt([
  I({ type: Boolean, reflect: !0 })
], Y.prototype, "narrow");
nt([
  I({ attribute: !1 })
], Y.prototype, "api");
nt([
  z()
], Y.prototype, "catalog");
nt([
  z()
], Y.prototype, "codePolicy");
nt([
  z()
], Y.prototype, "plans");
nt([
  z()
], Y.prototype, "editor");
nt([
  z()
], Y.prototype, "message");
nt([
  z()
], Y.prototype, "messageKind");
nt([
  z()
], Y.prototype, "dialog");
nt([
  z()
], Y.prototype, "revView");
nt([
  z()
], Y.prototype, "deleted");
nt([
  I({ attribute: !1 })
], Y.prototype, "themeMode");
nt([
  z()
], Y.prototype, "live");
nt([
  z()
], Y.prototype, "liveVersion");
nt([
  z()
], Y.prototype, "backtest");
nt([
  z()
], Y.prototype, "sim");
nt([
  z()
], Y.prototype, "simStart");
nt([
  z()
], Y.prototype, "starting");
nt([
  z()
], Y.prototype, "btLimit");
nt([
  z()
], Y.prototype, "btScenario");
nt([
  z()
], Y.prototype, "navOpen");
nt([
  z()
], Y.prototype, "layout");
nt([
  z()
], Y.prototype, "navDrawer");
nt([
  z()
], Y.prototype, "libDrawer");
nt([
  z()
], Y.prototype, "toolMenu");
nt([
  z()
], Y.prototype, "locked");
nt([
  z()
], Y.prototype, "dropSheet");
nt([
  z()
], Y.prototype, "navCtx");
nt([
  z()
], Y.prototype, "refCtx");
nt([
  z()
], Y.prototype, "renaming");
nt([
  z()
], Y.prototype, "dragPlan");
nt([
  z()
], Y.prototype, "haLog");
nt([
  z()
], Y.prototype, "logOpen");
nt([
  z()
], Y.prototype, "logTab");
nt([
  z()
], Y.prototype, "evFilter");
nt([
  z()
], Y.prototype, "evVersion");
nt([
  z()
], Y.prototype, "logSeen");
nt([
  z()
], Y.prototype, "dropGroup");
nt([
  z()
], Y.prototype, "snippets");
nt([
  z()
], Y.prototype, "typeEdit");
nt([
  z()
], Y.prototype, "drill");
nt([
  bh("yaac-canvas")
], Y.prototype, "canvas");
Bt("yaac-panel", Y);
export {
  Y as YaacPanel
};
