function Dt(s, t, e = customElements) {
  return e.get(s) ? !1 : (e.define(s, t), !0);
}
const rr = "yaac-undo:", ad = 720 * 3600 * 1e3, rd = 6e5, ld = 20, cd = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), Ei = (s) => `${s.from[0]}.${s.from[1]}>${s.to[0]}.${s.to[1]}`;
function Ls(s) {
  return Array.isArray(s) ? `[${s.map(Ls).join(",")}]` : s && typeof s == "object" ? `{${Object.keys(s).filter((t) => s[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Ls(s[t])}`).join(",")}}` : JSON.stringify(s);
}
function hd(s) {
  let t = 3735928559, e = 1103547991;
  for (let n = 0; n < s.length; n++) {
    const i = s.charCodeAt(n);
    t = Math.imul(t ^ i, 2654435761), e = Math.imul(e ^ i, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function No(s) {
  return Object.fromEntries(Object.entries(s).filter(([t]) => !cd.has(t)));
}
function pc(s) {
  const t = Object.fromEntries(s.blocks.map((n) => [n.id, n])), e = Object.fromEntries(s.wires.map((n) => [Ei(n), n]));
  return hd(Ls({ f: No(s), b: t, w: e }));
}
function no(s, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(s), ...Object.keys(t)])) {
    const i = s[n] === void 0 ? null : s[n], o = t[n] === void 0 ? null : t[n];
    Ls(i) !== Ls(o) && (e[n] = [structuredClone(i), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function dd(s, t) {
  const e = {}, n = no(Object.fromEntries(s.blocks.map((a) => [a.id, a])), Object.fromEntries(t.blocks.map((a) => [a.id, a]))), i = no(Object.fromEntries(s.wires.map((a) => [Ei(a), a])), Object.fromEntries(t.wires.map((a) => [Ei(a), a]))), o = no(No(s), No(t));
  return n && (e.b = n), i && (e.w = i), o && (e.f = o), e;
}
function lr(s, t, e) {
  const n = (o, a, r) => {
    for (const [c, h] of Object.entries(r ?? {})) {
      const u = h[e], d = o.findIndex((p) => a(p) === c);
      if (!u)
        d >= 0 && o.splice(d, 1);
      else if (d >= 0) {
        const p = o[d];
        for (const m of Object.keys(p)) delete p[m];
        Object.assign(p, structuredClone(u));
      } else o.push(structuredClone(u));
    }
  };
  n(s.blocks, (o) => o.id, t.b), n(s.wires, Ei, t.w);
  const i = s;
  for (const [o, a] of Object.entries(t.f ?? {})) {
    const r = a[e];
    r === null ? delete i[o] : i[o] = structuredClone(r);
  }
}
class ud {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    lr(t.plan, this.step.d, 1);
  }
  undo(t) {
    lr(t.plan, this.step.d, 0);
  }
}
class pd {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return rr + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let n = e.steps.map((i) => i.h).lastIndexOf(pc(t)) + 1;
    return !n && e.saved && e.saved.rev === t.rev && (n = e.saved.n), e.steps.slice(0, n);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const n = Date.now();
    let i = t.filter((r) => n - r.t < ad).slice(-200), o = t.length - i.length;
    const a = () => {
      const r = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: i, saved: r });
    };
    for (; i.length && a().length > rd; ) {
      const r = Math.ceil(i.length / 4);
      i = i.slice(r), o += r;
    }
    for (let r = 0; r < 3; r++)
      try {
        i.length ? this.storage.setItem(this.key, a()) : this.storage.removeItem(this.key), this.prune();
        return;
      } catch {
        if (r === 0) this.prune(1);
        else {
          const c = Math.ceil(i.length / 2);
          i = i.slice(c), o += c;
        }
      }
  }
  /** Keep the histories of the most recently edited plans only. */
  prune(t = ld) {
    var n;
    const e = [];
    for (let i = 0; i < this.storage.length; i++) {
      const o = this.storage.key(i);
      if (!(!(o != null && o.startsWith(rr)) || o === this.key))
        try {
          const a = JSON.parse(this.storage.getItem(o)).steps;
          e.push({ key: o, t: ((n = a.at(-1)) == null ? void 0 : n.t) ?? 0 });
        } catch {
          e.push({ key: o, t: 0 });
        }
    }
    e.sort((i, o) => o.t - i.t);
    for (const { key: i } of e.slice(Math.max(0, t - 1))) this.storage.removeItem(i);
  }
}
const fd = {
  "Compute load, last minute": "Rechenlast, letzte Minute",
  "This plan": "Dieser Plan",
  "Not running": "Läuft nicht",
  Total: "Gesamt",
  "{runs} runs/min, {ms} ms/min, {pct} % of one CPU core": "{runs} Auswertungen/min, {ms} ms/min, {pct} % eines CPU-Kerns",
  "Avg {avg} ms, max {max} ms per run": "Ø {avg} ms, max {max} ms je Auswertung",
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
  "Untangle inputs": "Eingänge entwirren",
  "Untangle inputs (U): swap the wires on interchangeable inputs (+ × & ≥1 MIN MAX …) so that they do not cross; selection or whole sheet": "Eingänge entwirren (U): Leitungen an vertauschbaren Eingängen (+ × & ≥1 MIN MAX …) so tauschen, dass sie sich nicht kreuzen; Auswahl oder ganzes Blatt",
  "No crossing wires on interchangeable inputs": "Keine gekreuzten Leitungen an vertauschbaren Eingängen",
  "Untangled: inputs swapped on {n} blocks": "Entwirrt: Eingänge an {n} Bausteinen getauscht",
  "inputs swapped on {n} blocks": "Eingänge an {n} Bausteinen getauscht",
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
  // offset curves (SETPOINT_LEARN)
  "Heating offset curve": "Kennlinie Verschiebung Heizen",
  "Cooling offset curve": "Kennlinie Verschiebung Kühlen",
  "Shows the learned curves (x: outdoor temperature °C, y: offset K). An edit replaces the learned curve when applied.": "Zeigt die gelernten Kennlinien (x: Außentemperatur °C, y: Verschiebung K). Eine Änderung ersetzt beim Übernehmen die gelernte Kennlinie.",
  "Shows the curve params; the learned curves are shown in online mode. An edit replaces the learned curve when applied.": "Zeigt die Kennlinien-Parameter; die gelernten Kennlinien zeigt der Online-Modus. Eine Änderung ersetzt beim Übernehmen die gelernte Kennlinie.",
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
  Energy: "Energie",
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
  "Search plans": "Plan suchen",
  "No plans found": "Keine Pläne gefunden",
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
  "answer to question {id}": "Antwort auf Frage {id}",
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
  "Type parameter": "Typparameter",
  "Label on the block (empty = {name})": "Beschriftung am Block (leer = {name})",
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
  answer: "Antwort",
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
  Preset: "Vorlage",
  "Unknown kind {kind}": "Unbekannte Art {kind}",
  "Settings (override)": "Einstellungen (Übersteuerung)",
  "Empty fields take the value of the Settings block at CFG, else the default. A value set here wins.": "Leere Felder nehmen den Wert des Einstellungs-Bausteins an CFG, sonst den Standard. Ein hier gesetzter Wert gewinnt.",
  "from CFG": "aus CFG",
  "from CFG / default: {value}": "aus CFG / Standard: {value}",
  "Empty fields use the value shown in grey: the preset's, else the default. Only deviations are stored; a value set on the reading block (a blind's override input, an energy block's own setting) wins over these settings.": "Leere Felder nehmen den grau angezeigten Wert: den der Vorlage, sonst den Standard. Gespeichert werden nur Abweichungen; ein am lesenden Baustein gesetzter Wert (der Eingang override einer Jalousie, eine eigene Einstellung eines Energie-Bausteins) gewinnt gegen diese Einstellungen.",
  auto: "auto",
  "Changed here": "Hier geändert",
  "Changed by the preset": "Durch die Vorlage geändert",
  Default: "Standard",
  "Show the whole description": "Ganze Beschreibung zeigen",
  Inside: "Innen",
  Top: "Draufsicht",
  Side: "Schnitt",
  Drawing: "Zeichnung",
  "DATA bundle": "DATA-Bündel",
  "e.g. sun_shading": "z. B. sonnenschutz",
  "Replace with jump mark": "Durch Sprungmarke ersetzen",
  "Wire jump mark again": "Sprungmarke wieder verdrahten",
  "Not a jump mark": "Keine Sprungmarke",
  "The jump mark has no wired source": "Die Sprungmarke hat keine verdrahtete Quelle",
  "The targets are on other sheets: move them to the sheet of the source first": "Die Ziele liegen auf anderen Blättern: zuerst auf das Blatt der Quelle verschieben",
  "Wire jump mark": "Sprungmarke verdrahten",
  "Page references": "Seitenverweise",
  "Jump marks": "Sprungmarken",
  "{n} wire(s) would connect sheets. Replace them with jump marks?": "{n} Draht/Drähte würden Blätter verbinden. Durch Sprungmarken ersetzen?",
  "{id}: jump mark without a name": "{id}: Sprungmarke ohne Namen",
  "jump mark {name} has more than one source: {ids}": "Sprungmarke {name} hat mehr als eine Quelle: {ids}",
  "{id}: jump mark {name} has no source in this plan": "{id}: Sprungmarke {name} hat keine Quelle in diesem Plan",
  "{id}: jump mark {name} is {a}, its source is {b}": "{id}: Sprungmarke {name} ist {a}, ihre Quelle ist {b}",
  "DATA with named values (e.g. from a Bundle block), drawn in its own colour": "DATA mit benannten Werten (z. B. von einem Bündeln-Block), in eigener Farbe gezeichnet",
  "At least one blind is needed.": "Mindestens eine Jalousie ist nötig.",
  "At most {n} blinds.": "Höchstens {n} Jalousien.",
  "Blind {n}: name with letters and digits, starting with a letter (up to 20).": "Jalousie {n}: Name aus Buchstaben und Ziffern, beginnend mit einem Buchstaben (bis 20 Zeichen).",
  "Blind {n}: the name {name} is used twice.": "Jalousie {n}: der Name {name} kommt doppelt vor.",
  "Blind {n}: window must be a whole number from 0.": "Jalousie {n}: Fenster muss eine ganze Zahl ab 0 sein.",
  "Unknown text key {key}.": "Unbekannter Text-Schlüssel {key}.",
  "The text key {key} is used twice.": "Der Text-Schlüssel {key} kommt doppelt vor.",
  Door: "Tür",
  "Own settings (JSON)": "Eigene Einstellungen (JSON)",
  "Window number in the facade block, 0 = no glass geometry": "Fensternummer im Fassaden-Baustein, 0 = keine Glasgeometrie",
  "The door input blocks this blind": "Der Türeingang sperrt diese Jalousie",
  "Own settings: a JSON object, e.g. pos_shade: 20": "Eigene Einstellungen: ein JSON-Objekt, z. B. pos_shade: 20",
  Blind: "Jalousie",
  Blinds: "Jalousien",
  "Own texts": "Eigene Texte",
  Profiles: "Profile",
  Profile: "Profil",
  Setting: "Einstellung",
  "Max. hours": "Max. Stunden",
  "Profile index (input profile)": "Profilindex (Eingang profile)",
  "Hours until a manual profile falls back to the automatic one, 0 = unlimited": "Stunden, bis ein manuelles Profil auf das automatische zurückfällt, 0 = unbegrenzt",
  "No profiles: only the base settings apply.": "Keine Profile: es gelten nur die Grundeinstellungen.",
  "The profiles are not a valid list; fix them in the field below.": "Die Profile sind keine gültige Liste; bitte im Feld darunter korrigieren.",
  "At most {n} profiles.": "Höchstens {n} Profile.",
  "Profile {n}: a name of 1 to 30 characters.": "Profil {n}: ein Name mit 1 bis 30 Zeichen.",
  "Profile {n}: the name {name} is used twice.": "Profil {n}: der Name {name} kommt doppelt vor.",
  "Profile {n}: max_h from 0 to {max} hours (0 = unlimited).": "Profil {n}: max_h von 0 bis {max} Stunden (0 = unbegrenzt).",
  "Profile {n}: {problem}": "Profil {n}: {problem}",
  "{key} is not a setting of the blinds.": "{key} ist keine Einstellung der Jalousien.",
  "{key}: true or false": "{key}: wahr oder falsch",
  "{key}: one of {list}": "{key}: einer von {list}",
  "{key}: a text": "{key}: ein Text",
  "{key}: a number from {lo} to {hi}": "{key}: eine Zahl von {lo} bis {hi}",
  "The texts are not valid; fix them in the field below.": "Die Texte sind ungültig; bitte im Feld darunter korrigieren.",
  "No own texts: the built-in texts of the language are used.": "Keine eigenen Texte: es gelten die eingebauten Texte der Sprache.",
  "Text (placeholders in curly braces are filled in)": "Text (Platzhalter in geschweiften Klammern werden gefüllt)",
  "The blinds are not a valid list; fix them in the field below.": "Die Jalousien sind keine gültige Liste; bitte im Feld darunter korrigieren.",
  "One row per blind. The name is used in the status (pos_<name>, why_<name>); the order is the order in the block.": "Eine Zeile je Jalousie. Der Name steckt im Status (pos_<name>, why_<name>); die Reihenfolge ist die im Baustein."
};
let sn = "en";
function md(s) {
  const t = s != null && s.toLowerCase().startsWith("de") ? "de" : "en", e = t !== sn;
  return sn = t, e;
}
function cr() {
  return sn;
}
function l(s, t) {
  const e = sn === "de" ? fd[s] ?? s : s;
  return t ? e.replace(/\{(\w+)\}/g, (n, i) => i in t ? String(t[i]) : n) : e;
}
function gd() {
  return sn === "de" ? "de-DE" : "en-US";
}
function yd(s) {
  const t = {};
  for (const e of Object.values(s.i18n ?? {}))
    for (const [n, i] of Object.entries(e.params ?? {})) {
      const o = s.blocks.find((a) => a.id === n);
      if (o)
        for (const a of Object.keys(i)) (t[n] ?? (t[n] = {}))[a] = o.params[a];
    }
  return t;
}
function so(s, t = sn) {
  return s.map((e) => {
    if (!e.i18n) return e;
    const n = e.i18n.en ?? {
      name: e.name,
      desc: e.desc,
      comments: Object.fromEntries(e.blocks.filter((h) => h.comment).map((h) => [h.id, h.comment])),
      expose: Object.fromEntries(
        e.blocks.filter((h) => h.expose && Object.keys(h.expose).length).map((h) => [h.id, Object.values(h.expose)[0].name ?? ""])
      ),
      params: yd(e)
    }, i = t === "en" ? void 0 : e.i18n[t], o = { ...n.comments, ...(i == null ? void 0 : i.comments) ?? {} }, a = { ...n.expose, ...(i == null ? void 0 : i.expose) ?? {} }, r = (h) => {
      var d, p;
      const u = { ...(d = n.params) == null ? void 0 : d[h.id], ...(p = i == null ? void 0 : i.params) == null ? void 0 : p[h.id] };
      return Object.keys(u).length ? { ...h, params: { ...h.params, ...u } } : h;
    }, c = (h) => {
      if (!h.expose || !a[h.id]) return h;
      const u = Object.fromEntries(Object.entries(h.expose).map(([d, p]) => [d, { ...p, name: a[h.id] }]));
      return { ...h, expose: u };
    };
    return {
      ...e,
      name: (i == null ? void 0 : i.name) || n.name || e.name,
      desc: (i == null ? void 0 : i.desc) || n.desc,
      blocks: e.blocks.map((h) => r(c(o[h.id] ? { ...h, comment: o[h.id] } : h))),
      i18n: { ...e.i18n, en: n }
    };
  });
}
function hr(s, t = sn) {
  return s.map((e) => {
    var o, a;
    const n = ((o = e.i18n) == null ? void 0 : o.en) ?? { title: e.title, desc: e.desc, port_desc: e.port_desc }, i = t === "en" || (a = e.i18n) == null ? void 0 : a[t];
    return {
      ...e,
      title: (i == null ? void 0 : i.title) || n.title,
      desc: (i == null ? void 0 : i.desc) || n.desc,
      port_desc: { ...n.port_desc, ...(i == null ? void 0 : i.port_desc) ?? {} },
      i18n: { ...e.i18n, en: n },
      ...e.schemas ? { schemas: vd(e.schemas, t) } : {}
    };
  });
}
function vd(s, t) {
  return Object.fromEntries(
    Object.entries(s).map(([e, n]) => {
      var r, c;
      const i = ((r = n.i18n) == null ? void 0 : r.en) ?? n.texts, o = t === "en" || (c = n.i18n) == null ? void 0 : c[t], a = o ? {
        ...i,
        ...o,
        groups: { ...i.groups, ...o.groups },
        presets: { ...i.presets, ...o.presets },
        fields: { ...i.fields, ...o.fields }
      } : i;
      return [e, { ...n, texts: a, i18n: { ...n.i18n, en: i } }];
    })
  );
}
const bd = [
  // simulation and backtest (yaac/sim/*, yaac/replay)
  [/^the simulation has ended$/, () => l("the simulation has ended")],
  [/^at most (?<n>\d+) simulations at a time$/, (s) => l("at most {n} simulations at a time", s)],
  [/^the start must be in the past$/, () => l("The start must be in the past")],
  [/^the start can be at most 31 days back$/, () => l("The start can be at most 31 days back")],
  [/^unknown simulation session$/, () => l("unknown simulation session")],
  [/^simulation is closed$/, () => l("the simulation has ended")],
  [/^speed must be one of (?<list>[\d, ]+)$/, (s) => l("speed must be one of {list}", s)],
  [/^jump must be between 0 and (?<s>\d+) s$/, (s) => l("jump must be between 0 and {s} s", s)],
  [/^(?<id>\S+) is not an input block$/, (s) => l("{id} is not an input block", s)],
  [/^not input blocks: (?<ids>.+)$/, (s) => l("not input blocks: {ids}", s)],
  [/^unknown block (?<id>\S+)$/, (s) => l("unknown block {id}", s)],
  [/^(?<key>\S+) is not an output$/, (s) => l("{key} is not an output", s)],
  [/^(?<id>\S+): ports change, restart needed$/, (s) => l("{id}: ports change, restart needed", s)],
  [/^a signal must be an object or null$/, () => l("a signal must be an object or null")],
  [/^bad value (?<value>.+) for (?<type>\w+): (?<why>.*)$/, (s) => l("bad value {value} for {type}: {why}", s)],
  [/^replay span is limited to 31 days$/, () => l("the span is limited to 31 days")],
  [/^t1 must be after t0$/, () => l("the end must be after the start")],
  [/^the states of the running plan need a start from now$/, () => l("the states of the running plan need a start from now")],
  [/^plan (?<id>\S+) is not running$/, (s) => l("plan {id} is not running", s)],
  [/^unknown scenario (?<name>.+)$/, (s) => l("unknown scenario {name}", s)],
  [/^scenario (?<name>.+): name used twice$/, (s) => l("scenario {name}: name used twice", s)],
  [/^block '(?<id>[^']+)': step_s must be at least (?<min>[\d.]+) s \(empty = automatic\)$/, (s) => l("{id}: step_s must be at least {min} s (empty = automatic)", s)],
  [/^(?<id>\S+): step_s must be at least (?<min>[\d.]+) s \(empty = automatic\)$/, (s) => l("{id}: step_s must be at least {min} s (empty = automatic)", s)],
  [
    /^write-back loop on (?<entity>\S+)$/,
    (s) => l("write-back loop on {entity}: the plan's writes feed its own inputs again and again at one instant", s)
  ],
  [
    /^Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC integration options to run this plan$/,
    () => l('Python code blocks are disabled: turn on "Allow Python code blocks" in the YAAC integration options to run this plan')
  ],
  [/^Python code blocks are disabled$/, () => l("Python code blocks are disabled")],
  // jump marks (engine/jumps.py)
  [/^block '(?<id>[^']+)': jump mark without a name$/, (s) => l("{id}: jump mark without a name", s)],
  [/^jump mark '(?<name>[^']+)' has more than one source: (?<ids>.+)$/, (s) => l("jump mark {name} has more than one source: {ids}", s)],
  [/^block '(?<id>[^']+)': jump mark '(?<name>[^']+)' has no source in this plan$/, (s) => l("{id}: jump mark {name} has no source in this plan", s)],
  [
    /^block '(?<id>[^']+)': jump mark '(?<name>[^']+)' is (?<a>\w+), its source is (?<b>\w+)$/,
    (s) => l("{id}: jump mark {name} is {a}, its source is {b}", s)
  ],
  [/^line (?<n>\d+): import is not allowed \(needs the import option\)$/, (s) => l("line {n}: import is not allowed (needs the import option)", s)],
  [
    /^line (?<n>\d+): import of '(?<module>[\w.]+)' is not allowed: network and processes only through the network blocks \((?<blocks>[^)]*)\)$/,
    (s) => `${l("line {n}", s)}: ${l("import of '{module}' is not allowed: network and processes only through the network blocks ({blocks})", s)}`
  ],
  [
    /^import of '(?<module>[\w.]+)' is not allowed: network and processes only through the network blocks \((?<blocks>[^)]*)\)$/,
    (s) => l("import of '{module}' is not allowed: network and processes only through the network blocks ({blocks})", s)
  ],
  [/^line (?<n>\d+): loop limit: more than (?<loops>\d+) loop iterations and calls$/, (s) => l("line {n}: loop limit: more than {loops} loop iterations and calls", s)],
  [
    /^switched off: (?<count>\d+) executions in a row took more than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (s) => l("switched off: {count} executions in a row took more than {ms} ms (restart the plan to run it again)", s)
  ],
  [
    /^switched off: one execution took (?<took>\d+) ms, more than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (s) => l("switched off: one execution took {took} ms, more than {ms} ms (restart the plan to run it again)", s)
  ],
  [
    /^switched off: line (?<n>\d+): time limit: ran longer than (?<ms>\d+) ms \(restart the plan to run it again\)$/,
    (s) => l("switched off: line {n}: time limit: ran longer than {ms} ms (restart the plan to run it again)", s)
  ]
];
function Qt(s) {
  if (sn === "en") return s;
  for (const [t, e] of bd) {
    const n = t.exec(s);
    if (n) return e(n.groups ?? {});
  }
  return s;
}
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const yi = globalThis, oa = yi.ShadowRoot && (yi.ShadyCSS === void 0 || yi.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, aa = Symbol(), dr = /* @__PURE__ */ new WeakMap();
let fc = class {
  constructor(t, e, n) {
    if (this._$cssResult$ = !0, n !== aa) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (oa && t === void 0) {
      const n = e !== void 0 && e.length === 1;
      n && (t = dr.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), n && dr.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const xd = (s) => new fc(typeof s == "string" ? s : s + "", void 0, aa), Ut = (s, ...t) => {
  const e = s.length === 1 ? s[0] : t.reduce((n, i, o) => n + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + s[o + 1], s[0]);
  return new fc(e, s, aa);
}, wd = (s, t) => {
  if (oa) s.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const n = document.createElement("style"), i = yi.litNonce;
    i !== void 0 && n.setAttribute("nonce", i), n.textContent = e.cssText, s.appendChild(n);
  }
}, ur = oa ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const n of t.cssRules) e += n.cssText;
  return xd(e);
})(s) : s;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: $d, defineProperty: kd, getOwnPropertyDescriptor: Sd, getOwnPropertyNames: Md, getOwnPropertySymbols: _d, getPrototypeOf: Ed } = Object, Qe = globalThis, pr = Qe.trustedTypes, Ad = pr ? pr.emptyScript : "", io = Qe.reactiveElementPolyfillSupport, Bs = (s, t) => s, Ai = { toAttribute(s, t) {
  switch (t) {
    case Boolean:
      s = s ? Ad : null;
      break;
    case Object:
    case Array:
      s = s == null ? s : JSON.stringify(s);
  }
  return s;
}, fromAttribute(s, t) {
  let e = s;
  switch (t) {
    case Boolean:
      e = s !== null;
      break;
    case Number:
      e = s === null ? null : Number(s);
      break;
    case Object:
    case Array:
      try {
        e = JSON.parse(s);
      } catch {
        e = null;
      }
  }
  return e;
} }, ra = (s, t) => !$d(s, t), fr = { attribute: !0, type: String, converter: Ai, reflect: !1, useDefault: !1, hasChanged: ra };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), Qe.litPropertyMetadata ?? (Qe.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let Xn = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = fr) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const n = Symbol(), i = this.getPropertyDescriptor(t, n, e);
      i !== void 0 && kd(this.prototype, t, i);
    }
  }
  static getPropertyDescriptor(t, e, n) {
    const { get: i, set: o } = Sd(this.prototype, t) ?? { get() {
      return this[e];
    }, set(a) {
      this[e] = a;
    } };
    return { get: i, set(a) {
      const r = i == null ? void 0 : i.call(this);
      o == null || o.call(this, a), this.requestUpdate(t, r, n);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? fr;
  }
  static _$Ei() {
    if (this.hasOwnProperty(Bs("elementProperties"))) return;
    const t = Ed(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(Bs("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Bs("properties"))) {
      const e = this.properties, n = [...Md(e), ..._d(e)];
      for (const i of n) this.createProperty(i, e[i]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [n, i] of e) this.elementProperties.set(n, i);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, n] of this.elementProperties) {
      const i = this._$Eu(e, n);
      i !== void 0 && this._$Eh.set(i, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const n = new Set(t.flat(1 / 0).reverse());
      for (const i of n) e.unshift(ur(i));
    } else t !== void 0 && e.push(ur(t));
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
    return wd(t, this.constructor.elementStyles), t;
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
    const n = this.constructor.elementProperties.get(t), i = this.constructor._$Eu(t, n);
    if (i !== void 0 && n.reflect === !0) {
      const a = (((o = n.converter) == null ? void 0 : o.toAttribute) !== void 0 ? n.converter : Ai).toAttribute(e, n.type);
      this._$Em = t, a == null ? this.removeAttribute(i) : this.setAttribute(i, a), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, a;
    const n = this.constructor, i = n._$Eh.get(t);
    if (i !== void 0 && this._$Em !== i) {
      const r = n.getPropertyOptions(i), c = typeof r.converter == "function" ? { fromAttribute: r.converter } : ((o = r.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? r.converter : Ai;
      this._$Em = i;
      const h = c.fromAttribute(e, r.type);
      this[i] = h ?? ((a = this._$Ej) == null ? void 0 : a.get(i)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(t, e, n, i = !1, o) {
    var a;
    if (t !== void 0) {
      const r = this.constructor;
      if (i === !1 && (o = this[t]), n ?? (n = r.getPropertyOptions(t)), !((n.hasChanged ?? ra)(o, e) || n.useDefault && n.reflect && o === ((a = this._$Ej) == null ? void 0 : a.get(t)) && !this.hasAttribute(r._$Eu(t, n)))) return;
      this.C(t, e, n);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: n, reflect: i, wrapped: o }, a) {
    n && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, a ?? e ?? this[t]), o !== !0 || a !== void 0) || (this._$AL.has(t) || (this.hasUpdated || n || (e = void 0), this._$AL.set(t, e)), i === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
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
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [o, a] of i) {
        const { wrapped: r } = a, c = this[o];
        r !== !0 || this._$AL.has(o) || c === void 0 || this.C(o, void 0, a, c);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (n = this._$EO) == null || n.forEach((i) => {
        var o;
        return (o = i.hostUpdate) == null ? void 0 : o.call(i);
      }), this.update(e)) : this._$EM();
    } catch (i) {
      throw t = !1, this._$EM(), i;
    }
    t && this._$AE(e);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    var e;
    (e = this._$EO) == null || e.forEach((n) => {
      var i;
      return (i = n.hostUpdated) == null ? void 0 : i.call(n);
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
Xn.elementStyles = [], Xn.shadowRootOptions = { mode: "open" }, Xn[Bs("elementProperties")] = /* @__PURE__ */ new Map(), Xn[Bs("finalized")] = /* @__PURE__ */ new Map(), io == null || io({ ReactiveElement: Xn }), (Qe.reactiveElementVersions ?? (Qe.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Rs = globalThis, mr = (s) => s, Oi = Rs.trustedTypes, gr = Oi ? Oi.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, mc = "$lit$", Je = `lit$${Math.random().toFixed(9).slice(2)}$`, gc = "?" + Je, Od = `<${gc}>`, zn = document, Is = () => zn.createComment(""), js = (s) => s === null || typeof s != "object" && typeof s != "function", la = Array.isArray, Td = (s) => la(s) || typeof (s == null ? void 0 : s[Symbol.iterator]) == "function", oo = `[ 	
\f\r]`, Ms = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, yr = /-->/g, vr = />/g, bn = RegExp(`>|${oo}(?:([^\\s"'>=/]+)(${oo}*=${oo}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), br = /'/g, xr = /"/g, yc = /^(?:script|style|textarea|title)$/i, vc = (s) => (t, ...e) => ({ _$litType$: s, strings: t, values: e }), y = vc(1), D = vc(2), Le = Symbol.for("lit-noChange"), N = Symbol.for("lit-nothing"), wr = /* @__PURE__ */ new WeakMap(), Mn = zn.createTreeWalker(zn, 129);
function bc(s, t) {
  if (!la(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return gr !== void 0 ? gr.createHTML(t) : t;
}
const Pd = (s, t) => {
  const e = s.length - 1, n = [];
  let i, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", a = Ms;
  for (let r = 0; r < e; r++) {
    const c = s[r];
    let h, u, d = -1, p = 0;
    for (; p < c.length && (a.lastIndex = p, u = a.exec(c), u !== null); ) p = a.lastIndex, a === Ms ? u[1] === "!--" ? a = yr : u[1] !== void 0 ? a = vr : u[2] !== void 0 ? (yc.test(u[2]) && (i = RegExp("</" + u[2], "g")), a = bn) : u[3] !== void 0 && (a = bn) : a === bn ? u[0] === ">" ? (a = i ?? Ms, d = -1) : u[1] === void 0 ? d = -2 : (d = a.lastIndex - u[2].length, h = u[1], a = u[3] === void 0 ? bn : u[3] === '"' ? xr : br) : a === xr || a === br ? a = bn : a === yr || a === vr ? a = Ms : (a = bn, i = void 0);
    const m = a === bn && s[r + 1].startsWith("/>") ? " " : "";
    o += a === Ms ? c + Od : d >= 0 ? (n.push(h), c.slice(0, d) + mc + c.slice(d) + Je + m) : c + Je + (d === -2 ? r : m);
  }
  return [bc(s, o + (s[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), n];
};
class Hs {
  constructor({ strings: t, _$litType$: e }, n) {
    let i;
    this.parts = [];
    let o = 0, a = 0;
    const r = t.length - 1, c = this.parts, [h, u] = Pd(t, e);
    if (this.el = Hs.createElement(h, n), Mn.currentNode = this.el.content, e === 2 || e === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (i = Mn.nextNode()) !== null && c.length < r; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const d of i.getAttributeNames()) if (d.endsWith(mc)) {
          const p = u[a++], m = i.getAttribute(d).split(Je), v = /([.?@])?(.*)/.exec(p);
          c.push({ type: 1, index: o, name: v[2], strings: m, ctor: v[1] === "." ? Nd : v[1] === "?" ? zd : v[1] === "@" ? Bd : Vi }), i.removeAttribute(d);
        } else d.startsWith(Je) && (c.push({ type: 6, index: o }), i.removeAttribute(d));
        if (yc.test(i.tagName)) {
          const d = i.textContent.split(Je), p = d.length - 1;
          if (p > 0) {
            i.textContent = Oi ? Oi.emptyScript : "";
            for (let m = 0; m < p; m++) i.append(d[m], Is()), Mn.nextNode(), c.push({ type: 2, index: ++o });
            i.append(d[p], Is());
          }
        }
      } else if (i.nodeType === 8) if (i.data === gc) c.push({ type: 2, index: o });
      else {
        let d = -1;
        for (; (d = i.data.indexOf(Je, d + 1)) !== -1; ) c.push({ type: 7, index: o }), d += Je.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const n = zn.createElement("template");
    return n.innerHTML = t, n;
  }
}
function cs(s, t, e = s, n) {
  var a, r;
  if (t === Le) return t;
  let i = n !== void 0 ? (a = e._$Co) == null ? void 0 : a[n] : e._$Cl;
  const o = js(t) ? void 0 : t._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== o && ((r = i == null ? void 0 : i._$AO) == null || r.call(i, !1), o === void 0 ? i = void 0 : (i = new o(s), i._$AT(s, e, n)), n !== void 0 ? (e._$Co ?? (e._$Co = []))[n] = i : e._$Cl = i), i !== void 0 && (t = cs(s, i._$AS(s, t.values), i, n)), t;
}
let Cd = class {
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
    const { el: { content: e }, parts: n } = this._$AD, i = ((t == null ? void 0 : t.creationScope) ?? zn).importNode(e, !0);
    Mn.currentNode = i;
    let o = Mn.nextNode(), a = 0, r = 0, c = n[0];
    for (; c !== void 0; ) {
      if (a === c.index) {
        let h;
        c.type === 2 ? h = new us(o, o.nextSibling, this, t) : c.type === 1 ? h = new c.ctor(o, c.name, c.strings, this, t) : c.type === 6 && (h = new Rd(o, this, t)), this._$AV.push(h), c = n[++r];
      }
      a !== (c == null ? void 0 : c.index) && (o = Mn.nextNode(), a++);
    }
    return Mn.currentNode = zn, i;
  }
  p(t) {
    let e = 0;
    for (const n of this._$AV) n !== void 0 && (n.strings !== void 0 ? (n._$AI(t, n, e), e += n.strings.length - 2) : n._$AI(t[e])), e++;
  }
};
class us {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, n, i) {
    this.type = 2, this._$AH = N, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = n, this.options = i, this._$Cv = (i == null ? void 0 : i.isConnected) ?? !0;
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
    t = cs(this, t, e), js(t) ? t === N || t == null || t === "" ? (this._$AH !== N && this._$AR(), this._$AH = N) : t !== this._$AH && t !== Le && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Td(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== N && js(this._$AH) ? this._$AA.nextSibling.data = t : this.T(zn.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: n } = t, i = typeof n == "number" ? this._$AC(t) : (n.el === void 0 && (n.el = Hs.createElement(bc(n.h, n.h[0]), this.options)), n);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === i) this._$AH.p(e);
    else {
      const a = new Cd(i, this), r = a.u(this.options);
      a.p(e), this.T(r), this._$AH = a;
    }
  }
  _$AC(t) {
    let e = wr.get(t.strings);
    return e === void 0 && wr.set(t.strings, e = new Hs(t)), e;
  }
  k(t) {
    la(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let n, i = 0;
    for (const o of t) i === e.length ? e.push(n = new us(this.O(Is()), this.O(Is()), this, this.options)) : n = e[i], n._$AI(o), i++;
    i < e.length && (this._$AR(n && n._$AB.nextSibling, i), e.length = i);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var n;
    for ((n = this._$AP) == null ? void 0 : n.call(this, !1, !0, e); t !== this._$AB; ) {
      const i = mr(t).nextSibling;
      mr(t).remove(), t = i;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
let Vi = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, n, i, o) {
    this.type = 1, this._$AH = N, this._$AN = void 0, this.element = t, this.name = e, this._$AM = i, this.options = o, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(new String()), this.strings = n) : this._$AH = N;
  }
  _$AI(t, e = this, n, i) {
    const o = this.strings;
    let a = !1;
    if (o === void 0) t = cs(this, t, e, 0), a = !js(t) || t !== this._$AH && t !== Le, a && (this._$AH = t);
    else {
      const r = t;
      let c, h;
      for (t = o[0], c = 0; c < o.length - 1; c++) h = cs(this, r[n + c], e, c), h === Le && (h = this._$AH[c]), a || (a = !js(h) || h !== this._$AH[c]), h === N ? t = N : t !== N && (t += (h ?? "") + o[c + 1]), this._$AH[c] = h;
    }
    a && !i && this.j(t);
  }
  j(t) {
    t === N ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
class Nd extends Vi {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === N ? void 0 : t;
  }
}
let zd = class extends Vi {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== N);
  }
};
class Bd extends Vi {
  constructor(t, e, n, i, o) {
    super(t, e, n, i, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = cs(this, t, e, 0) ?? N) === Le) return;
    const n = this._$AH, i = t === N && n !== N || t.capture !== n.capture || t.once !== n.once || t.passive !== n.passive, o = t !== N && (n === N || i);
    i && this.element.removeEventListener(this.name, this, n), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Rd {
  constructor(t, e, n) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = n;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    cs(this, t);
  }
}
const Dd = { I: us }, ao = Rs.litHtmlPolyfillSupport;
ao == null || ao(Hs, us), (Rs.litHtmlVersions ?? (Rs.litHtmlVersions = [])).push("3.3.3");
const Ld = (s, t, e) => {
  const n = (e == null ? void 0 : e.renderBefore) ?? t;
  let i = n._$litPart$;
  if (i === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    n._$litPart$ = i = new us(t.insertBefore(Is(), o), o, void 0, e ?? {});
  }
  return i._$AI(s), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Pn = globalThis;
let Kt = class extends Xn {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Ld(e, this.renderRoot, this.renderOptions);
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
    return Le;
  }
};
var uc;
Kt._$litElement$ = !0, Kt.finalized = !0, (uc = Pn.litElementHydrateSupport) == null || uc.call(Pn, { LitElement: Kt });
const ro = Pn.litElementPolyfillSupport;
ro == null || ro({ LitElement: Kt });
(Pn.litElementVersions ?? (Pn.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Id = { CHILD: 2 }, ca = (s) => (...t) => ({ _$litDirective$: s, values: t });
let ha = class {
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
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: jd } = Dd, $r = (s) => s, kr = () => document.createComment(""), _s = (s, t, e) => {
  var o;
  const n = s._$AA.parentNode, i = t === void 0 ? s._$AB : t._$AA;
  if (e === void 0) {
    const a = n.insertBefore(kr(), i), r = n.insertBefore(kr(), i);
    e = new jd(a, r, s, s.options);
  } else {
    const a = e._$AB.nextSibling, r = e._$AM, c = r !== s;
    if (c) {
      let h;
      (o = e._$AQ) == null || o.call(e, s), e._$AM = s, e._$AP !== void 0 && (h = s._$AU) !== r._$AU && e._$AP(h);
    }
    if (a !== i || c) {
      let h = e._$AA;
      for (; h !== a; ) {
        const u = $r(h).nextSibling;
        $r(n).insertBefore(h, i), h = u;
      }
    }
  }
  return e;
}, xn = (s, t, e = s) => (s._$AI(t, e), s), Hd = {}, xc = (s, t = Hd) => s._$AH = t, Ud = (s) => s._$AH, lo = (s) => {
  s._$AR(), s._$AA.remove();
};
/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Fd = ca(class extends ha {
  constructor() {
    super(...arguments), this.key = N;
  }
  render(s, t) {
    return this.key = s, t;
  }
  update(s, [t, e]) {
    return t !== this.key && (xc(s), this.key = t), e;
  }
});
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Wd = { attribute: !0, type: String, converter: Ai, reflect: !1, hasChanged: ra }, Vd = (s = Wd, t, e) => {
  const { kind: n, metadata: i } = e;
  let o = globalThis.litPropertyMetadata.get(i);
  if (o === void 0 && globalThis.litPropertyMetadata.set(i, o = /* @__PURE__ */ new Map()), n === "setter" && ((s = Object.create(s)).wrapped = !0), o.set(e.name, s), n === "accessor") {
    const { name: a } = e;
    return { set(r) {
      const c = t.get.call(this);
      t.set.call(this, r), this.requestUpdate(a, c, s, !0, r);
    }, init(r) {
      return r !== void 0 && this.C(a, void 0, s, r), r;
    } };
  }
  if (n === "setter") {
    const { name: a } = e;
    return function(r) {
      const c = this[a];
      t.call(this, r), this.requestUpdate(a, c, s, !0, r);
    };
  }
  throw Error("Unsupported decorator location: " + n);
};
function F(s) {
  return (t, e) => typeof e == "object" ? Vd(s, t, e) : ((n, i, o) => {
    const a = i.hasOwnProperty(o);
    return i.constructor.createProperty(o, n), a ? Object.getOwnPropertyDescriptor(i, o) : void 0;
  })(s, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function R(s) {
  return F({ ...s, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Kd = (s, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(s, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function qd(s, t) {
  return (e, n, i) => {
    const o = (a) => {
      var r;
      return ((r = a.renderRoot) == null ? void 0 : r.querySelector(s)) ?? null;
    };
    return Kd(e, n, { get() {
      return o(this);
    } });
  };
}
class ss extends Error {
  constructor(t, e, n = [], i) {
    super(e), this.code = t, this.errors = n, this.impact = i;
  }
}
class Gd {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const n = e;
      throw new ss(n.code ?? "unknown", n.message ?? String(e), n.errors ?? [], n.impact);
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
  load() {
    return this.ws({ type: "yaac/load" });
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
  restorePlan(t, e, n, i) {
    const o = { type: "yaac/plans/restore", plan_id: t };
    return e !== void 0 && (o.rev = e), n !== void 0 && (o.current_rev = n), i !== void 0 && (o.enabled = i), this.ws(o);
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
    if (!this.hass.connection) throw new ss("unsupported", "no websocket connection");
    try {
      const n = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(n()).catch(() => {
      });
    } catch (n) {
      const i = n;
      throw new ss(i.code ?? "unknown", i.message ?? String(n));
    }
  }
  force(t, e, n, i) {
    return this.ws({ type: "yaac/force", plan_id: t, block_id: e, port: n, value: i });
  }
  tune(t, e, n, i) {
    return this.ws({ type: "yaac/tune", plan_id: t, block_id: e, rev: i, ...n });
  }
  hand(t, e, n, i) {
    return this.ws({ type: "yaac/hand", plan_id: t, block_id: e, port: n, ...i });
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
const Jd = { id: "1", name: "Sheet 1" }, De = "General", Xd = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], wc = (s) => Xd.includes(s), $c = (s) => s.startsWith("REF_OUT_"), Zd = (s) => wc(s) && /_(TEXT|DATA)$/.test(s);
function te(s) {
  var t;
  return (t = s.sheets) != null && t.length ? s.sheets : [Jd];
}
function Pt(s, t) {
  const e = te(s);
  return t.sheet && e.some((n) => n.id === t.sheet) ? t.sheet : e[0].id;
}
const ze = (s) => s.enabled !== !1;
function Yd(s, t, e) {
  return s.map((n) => {
    if (n.id !== t) return n;
    const { enabled: i, ...o } = n;
    return e ? o : { ...o, enabled: !1 };
  });
}
function Qd(s, t, e, n) {
  const i = n && e && te(s).length > 1;
  return { move: i, remove: i && !s.blocks.some((o) => Pt(s, o) === t) };
}
function tu(s) {
  const t = new Set(te(s).map((n) => n.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function Sr(s, t, e) {
  const n = new Map(s.blocks.map((i) => [i.id, t.has(i.id) ? e : Pt(s, i)]));
  return s.wires.filter((i) => n.get(i.from[0]) !== n.get(i.to[0]));
}
function eu(s) {
  var n;
  const t = /* @__PURE__ */ new Map();
  for (const i of s) {
    const o = ((n = i.group) == null ? void 0 : n.trim()) || De;
    (t.get(o) ?? t.set(o, []).get(o)).push(i);
  }
  const e = (i) => (i.name || i.id).toLocaleLowerCase();
  return [...t.entries()].sort(([i], [o]) => i === De ? -1 : o === De ? 1 : i.localeCompare(o)).map(([i, o]) => ({ group: i, plans: o.sort((a, r) => e(a).localeCompare(e(r))) }));
}
class Wn {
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
class Mr {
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
      const i = t.block(e);
      i && (n === void 0 ? delete i.sheet : i.sheet = n);
    }
  }
}
function nu(s) {
  const t = te(s);
  return s.blocks.filter((e) => wc(e.type)).map((e) => {
    var i;
    const n = Pt(s, e);
    return {
      name: String(e.params.name ?? ""),
      dir: $c(e.type) ? "out" : "in",
      type: e.type.slice(e.type.lastIndexOf("_") + 1),
      plan_id: s.id,
      plan_name: s.name || s.id,
      group: s.group ?? "",
      sheet: n,
      sheet_name: ((i = t.find((o) => o.id === n)) == null ? void 0 : i.name) ?? "",
      block_id: e.id
    };
  });
}
function kc(s, t) {
  return [...s.filter((e) => e.plan_id !== t.id), ...nu(t)];
}
function Sc(s, t) {
  const e = /* @__PURE__ */ new Map(), n = (i) => i.plan_id === t.id ? i.sheet_name || i.sheet : `${i.plan_name} / ${i.sheet_name || i.sheet}`;
  for (const i of s) {
    if (i.plan_id !== t.id) continue;
    const o = s.filter((c) => c.name === i.name && c.dir !== i.dir && i.name), a = i.dir === "out" ? "→" : "←";
    let r;
    i.name ? o.length ? o.length === 1 ? r = `${a} ${n(o[0])}` : i.dir === "in" ? r = l("← {n} senders", { n: o.length }) : r = l("{arrow} {n} targets", { arrow: a, n: o.length }) : r = i.dir === "out" ? l("→ (unused)") : l("← no source!") : r = l("no name"), e.set(i.block_id, { label: r, targets: o, ok: !!o.length || i.dir === "out" });
  }
  return e;
}
function su(s, t, e) {
  const n = Sc(s, t).get(e);
  if (!n) return [];
  const i = n.targets.map((a) => ({
    label: `${a.plan_name || a.plan_id} / ${a.sheet_name || a.sheet} / ${a.block_id}`,
    plan_id: a.plan_id,
    sheet: a.sheet,
    block_id: a.block_id,
    current: a.plan_id === t.id
  })), o = (a, r) => a.localeCompare(r, void 0, { numeric: !0, sensitivity: "base" });
  return i.sort((a, r) => Number(r.current) - Number(a.current) || o(a.label, r.label));
}
function iu(s, t, e, n) {
  const i = t.blocks.find((o) => o.id === e);
  return !i || !$c(i.type) || Zd(i.type) || !n ? [] : kc(s, t).filter((o) => o.dir === "in" && o.name === n);
}
class ou {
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
      const i = t.block(e);
      if (!i) continue;
      const o = { ...i.params };
      n === void 0 ? delete o.name : o.name = n, i.params = o;
    }
  }
}
function au(s, t) {
  let e = 0;
  for (const n of t) {
    const i = s.blocks.find((o) => o.id === n.block_id && o.params.name === n.from);
    i && (i.params = { ...i.params, name: n.to }, e++);
  }
  return e;
}
function ru(s) {
  const t = s.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...s.map((e) => e.name)])].filter(Boolean).sort((e, n) => e.localeCompare(n));
}
const tn = 24, is = 16, lu = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", cu = {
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
  // time-proportional output: pulse train with a fixed period (7) and growing on-time
  PWM: { main: "M1 13H2V3H4V13H9V3H13V13H16V3H22V13H23" },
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
function Ki(s) {
  return cu[s];
}
const Cn = "n_inputs";
function Mc(s, t = "") {
  return { id: s, name: t, version: 4, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const ht = 10, P = 2 * ht, ce = 20, Ct = 20, zo = 80;
function bt(s, t = ht) {
  return Math.round(s / t) * t;
}
function Ti(s, t = {}) {
  const e = s.variadic;
  if (!e) return Object.keys(s.inputs).length;
  const n = t[Cn];
  return typeof n == "number" && Number.isInteger(n) ? Math.min(Math.max(n, e.min), e.max) : e.min;
}
function se(s, t = {}) {
  return s ? s.variadic ? Object.fromEntries(Object.entries(s.inputs).slice(0, Ti(s, t))) : s.inputs : {};
}
function Gt(s, t) {
  var e;
  return ((e = s == null ? void 0 : s.labels) == null ? void 0 : e[t]) ?? t;
}
function _r(s, t, e) {
  var i;
  const n = (i = s == null ? void 0 : s.port_desc) == null ? void 0 : i[t];
  return `${Gt(s, t)} (${e})${n ? `: ${n}` : ""}`;
}
const _c = 14, on = "NOTE", xt = "FRAME", Ec = 36;
function Us(s) {
  const t = (e, n) => typeof e == "number" ? e : n;
  return {
    w: bt(Math.min(4e3, Math.max(80, t(s.width, 400))), ht),
    h: bt(Math.min(4e3, Math.max(60, t(s.height, 240))), ht)
  };
}
const Pi = 10, hu = 14, du = 6.4;
function uu(s) {
  const t = typeof s.width == "number" ? s.width : 200;
  return bt(Math.min(800, Math.max(80, t)), ht);
}
function Ac(s = {}) {
  const t = typeof s.font_size == "number" ? s.font_size : 12;
  return Math.min(48, Math.max(8, t));
}
function Oc(s = 12) {
  return Math.round(hu * s / 12);
}
function Tc(s = 12) {
  return Pi + Math.round(s * 0.85);
}
function Pc(s, t, e = 12) {
  return Cc(s, Math.max(4, Math.floor((t - 2 * Pi) / (du * e / 12))));
}
function Cc(s, t) {
  const e = [];
  for (const n of (s ?? "").split(/\r?\n/)) {
    let i = "";
    for (const o of n.split(/\s+/).filter(Boolean)) {
      let a = o;
      for (; a.length > t; )
        i && e.push(i), e.push(a.slice(0, t)), a = a.slice(t), i = "";
      i ? i.length + 1 + a.length <= t ? i += ` ${a}` : (e.push(i), i = a) : i = a;
    }
    e.push(i);
  }
  return e;
}
function Nc(s, t) {
  const e = uu(s), n = Ac(s), i = t ? Pc(t, e, n).length : 1;
  return { w: e, h: bt(i * Oc(n) + 2 * Pi + (Tc(n) - Pi - 10), ht) };
}
function Ht(s, t = {}, e) {
  if (!s) return { w: zo, h: ce + Ct };
  if (s.box) return { w: s.box.w, h: s.box.h };
  if (s.type === on) return Nc(t, e);
  if (s.type === xt) return Us(t);
  if (s.category === "ref" || s.category === "jump") return { w: 6 * ht, h: 2 * Ct };
  const n = se(s, t), i = Math.max(Object.keys(n).length, Object.keys(s.outputs).length, 1), o = (u) => Gt(s, u).length, a = Math.max(0, ...Object.keys(n).map(o)) + Math.max(0, ...Object.keys(s.outputs).map(o)), r = Ki(s.type) ? tn + 8 : 0, c = s.labels ? s.symbol.length * 7 + 24 : 0;
  return { w: Math.max(zo, bt(Math.max(a * 7 + 30 + r, c), ht * 2)), h: ce + i * Ct + (s.variadic ? _c : 0) };
}
function da(s) {
  const { w: t, h: e } = Ht(s), n = (r) => r.length ? Math.max(...r.map((c) => c.length)) * 6.2 + 8 : 0, i = n(Object.keys(s.inputs).map((r) => Gt(s, r))), o = t - n(Object.keys(s.outputs).map((r) => Gt(s, r))), a = Math.max(1, Math.min(1.6, (o - i - 8) / tn, (e - ce - 8) / is));
  return { x: (i + o) / 2, y: (ce + e) / 2, scale: a };
}
const an = /^AREA_IN_/, rn = /^AREA_OUT_/;
function zc(s) {
  if (an.test(s.type) || rn.test(s.type)) return String(s.params.name ?? "");
  if (s.type === "CFG") return String(s.params.kind || "blind");
  const t = s.params.entity_id || (s.type === "OUT_DATA" ? s.params.service : "");
  if (typeof t == "string" && t) return t.length > 26 ? `…${t.slice(-25)}` : t;
  const e = s.params.value;
  if (e !== null && typeof e == "object") {
    const n = JSON.stringify(e);
    return n.length > 26 ? `${n.slice(0, 25)}…` : n;
  }
  return e == null ? "" : String(e);
}
const Er = 34, co = 6;
function Bc(s) {
  if (!s) return [];
  const t = Cc(s, Er);
  if (t.length <= co) return t;
  const e = t[co - 1].slice(0, Er - 2);
  return [...t.slice(0, co - 1), `${e} …`];
}
function Rc(s, t) {
  const e = zc(s), n = Bc(s.comment), i = Math.max(e.length, ...n.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (i - t) / 2), h: (e ? 13 : 0) + n.length * 11 + 8 };
}
function he(s, t) {
  const { w: e, h: n } = Ht(t, s.params, s.comment);
  return { x: s.x, y: s.y, w: e, h: n };
}
function St(s, t) {
  if (!t) return [];
  const { w: e } = Ht(t, s.params);
  if (t.box) return t.box.ports.map((i) => ({ ...i, x: s.x + i.x, y: s.y + i.y }));
  const n = [];
  if (t.category === "ref" || t.category === "jump") {
    const i = s.y + Ct;
    for (const o of Object.keys(t.inputs)) n.push({ name: o, x: s.x, y: i, dir: "in" });
    for (const o of Object.keys(t.outputs)) n.push({ name: o, x: s.x + e, y: i, dir: "out" });
    return n;
  }
  return Object.keys(se(t, s.params)).forEach(
    (i, o) => n.push({ name: i, x: s.x, y: s.y + ce + o * Ct + Ct / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (i, o) => n.push({ name: i, x: s.x + e, y: s.y + ce + o * Ct + Ct / 2, dir: "out" })
  ), n;
}
function Dc(s, t, e = 15) {
  if (t.x >= s.x + 2 * e) {
    const i = bt((s.x + t.x) / 2);
    return [s, { x: i, y: s.y }, { x: i, y: t.y }, t];
  }
  const n = Math.round((s.y + t.y) / 2);
  return [s, { x: s.x + e, y: s.y }, { x: s.x + e, y: n }, { x: t.x - e, y: n }, { x: t.x - e, y: t.y }, t];
}
function Vn(s, t) {
  const e = Math.round(t.c);
  (s.get(e) ?? s.set(e, []).get(e)).push(t);
}
const Ci = Math.ceil(ht / 2) - 1;
function Lc(s, t, e, n, i) {
  const o = Math.round(t);
  for (let a = -Ci; a <= Ci; a++) {
    const r = s.get(o + a);
    if (r) {
      for (const c of r) if (c.net !== i && c.lo < n - 0.5 && e < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function Kn(s, t, e, n, i) {
  const o = Math.round(t);
  let a = 0;
  for (let r = -Ci; r <= Ci; r++) {
    const c = s.get(o + r);
    if (c)
      for (const h of c) {
        const u = Math.min(n, h.hi) - Math.max(e, h.lo);
        h.net !== i && u > -0.5 && (a += Uc + Math.max(u, 0));
      }
  }
  return a;
}
function ho(s, t, e, n, i) {
  return Lc(s, t, Math.min(e, n), Math.max(e, n), i) ? Hc : 0;
}
const Ic = 300, Ni = 120, pu = 60;
function jc(s, t) {
  if (s.type === xt) return [];
  const { w: e, h: n } = Ht(t, s.params, s.comment), [i, o] = fn(s, t), a = [{ x: s.x, y: s.y, w: e, h: n, hit: Ic }];
  return i && a.push({ ...i, hit: Ni }), o && a.push({ ...o, hit: Ni / 2 }), a;
}
const fu = ht;
function fn(s, t) {
  if (s.type === xt || s.type === on) return [void 0, void 0];
  const { w: e, h: n } = Ht(t, s.params, s.comment), i = Rc(s, e), o = fu;
  return [i.h > 8 ? { x: s.x - i.ext - o, y: s.y + n, w: e + 2 * i.ext + 2 * o, h: i.h - 8 + o } : void 0, { x: s.x - o, y: s.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const ue = 100;
class mu {
  constructor(t) {
    this.cells = /* @__PURE__ */ new Map();
    const e = t.filter((n) => n.hit === Ic).map((n) => ({ x: n.x - P, y: n.y - P, w: n.w + 2 * P, h: n.h + 2 * P, hit: pu }));
    this.halos = new Set(e), this.list = [...t, ...e];
    for (const n of this.list)
      for (let i = Math.floor(n.x / ue); i <= Math.floor((n.x + n.w) / ue); i++)
        for (let o = Math.floor(n.y / ue); o <= Math.floor((n.y + n.h) / ue); o++) {
          const a = i * 100003 + o;
          (this.cells.get(a) ?? this.cells.set(a, []).get(a)).push(n);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, n) {
    if (!this.list.length) return 0;
    const [i, o] = e < n ? [e, n] : [n, e], a = Math.floor(t / ue), r = Math.floor(i / ue);
    let c = 0;
    for (let h = r; h <= Math.floor(o / ue); h++)
      for (const u of this.cells.get(h * 100003 + a) ?? [])
        Math.max(Math.floor(u.x / ue), r) === h && u.y + 0.5 < t && t < u.y + u.h - 0.5 && u.x + 0.5 < o && i < u.x + u.w - 0.5 && (!this.halos.has(u) || Math.min(o, u.x + u.w) - Math.max(i, u.x) > P + 0.5) && (c += u.hit);
    return c;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, n) {
    if (!this.list.length) return 0;
    const [i, o] = e < n ? [e, n] : [n, e], a = Math.floor(t / ue), r = Math.floor(i / ue);
    let c = 0;
    for (let h = r; h <= Math.floor(o / ue); h++)
      for (const u of this.cells.get(a * 100003 + h) ?? [])
        Math.max(Math.floor(u.y / ue), r) === h && u.x + 0.5 < t && t < u.x + u.w - 0.5 && u.y + 0.5 < o && i < u.y + u.h - 0.5 && (!this.halos.has(u) || Math.min(o, u.y + u.h) - Math.max(i, u.y) > P + 0.5) && (c += u.hit);
    return c;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, n, i) {
    const o = /* @__PURE__ */ new Set(), [a, r] = [Math.min(n, i) - 200, Math.max(n, i) + 200];
    for (const c of this.list)
      !this.halos.has(c) && c.x < e && t < c.x + c.w && c.y < r && a < c.y + c.h && (o.add(Math.floor(c.y / P) * P - P), o.add(Math.ceil((c.y + c.h) / P) * P + P));
    return [...o].sort((c, h) => Math.abs(c - (n + i) / 2) - Math.abs(h - (n + i) / 2)).slice(0, 12);
  }
}
const gu = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((s) => s * P), Hc = 1e3, Ar = [...gu, ...[1, -1, 3, -3, 5, -5, 7, -7].map((s) => s * ht)], Uc = 100, yu = 30, vu = 50, bu = 25, Or = 80, Tr = 40, xu = 10, wu = 1, $u = 1500, ku = 4, Su = 12, xe = (s) => Math.abs(s % P) > 0.5 ? 1 : 0;
function uo(s, t, e) {
  const n = [];
  for (let i = Math.ceil(s / ht) * ht; i <= t; i += ht) n.push(i);
  return n.sort((i, o) => xe(i) - xe(o) || Math.abs(i - e) - Math.abs(o - e) || o - i);
}
function Bo(s, t, e = 15) {
  return t.x >= s.x + 2 * e;
}
function Mu(s, t, e, n = []) {
  const i = [];
  for (const [d, p] of t) {
    const m = p.filter((S) => s[S].y === void 0 && s[S].xa === void 0 && s[S].xb === void 0);
    if (!m.length) continue;
    const v = s[m[0]].a, f = m.map((S) => s[S].b.y), [x, g] = [Math.min(v.y, ...f), Math.max(v.y, ...f)];
    if (g - x < 0.5) continue;
    const b = m.map((S) => s[S].x).find((S) => S !== void 0), w = Math.max(...m.map((S) => s[S].b.x)) - e / 2, $ = Math.min(...m.map((S) => s[S].b.x)) - e / 2, E = v.x + e / 2, O = Math.max(E, ...n.filter((S) => S.hit >= Ni && S.y < g && x < S.y + S.h && S.x + S.w > E && S.x + S.w < $).map((S) => S.x + S.w)), B = $ - O >= 2 * P ? O : E;
    i.push({ net: d, lo: x, hi: g, minX: B, maxX: $, src: v.y, dst: f, manual: b !== void 0 && b <= w ? b : void 0 });
  }
  const o = i.map((d, p) => p), a = (d) => o[d] === d ? d : o[d] = a(o[d]);
  for (let d = 0; d < i.length; d++)
    for (let p = d + 1; p < i.length; p++) {
      const [m, v] = [i[d], i[p]];
      m.minX < v.maxX && v.minX < m.maxX && m.lo < v.hi && v.lo < m.hi && (o[a(d)] = a(p));
    }
  const r = /* @__PURE__ */ new Map();
  i.forEach((d, p) => (r.get(a(p)) ?? r.set(a(p), []).get(a(p))).push(d));
  const c = (d, p) => d > p.lo + 0.5 && d < p.hi - 0.5, h = (d, p) => d.dst.filter((m) => c(m, p)).length + (c(p.src, d) ? 1 : 0), u = /* @__PURE__ */ new Map();
  for (const d of r.values()) {
    if (d.length < 2) continue;
    d.sort((B, S) => Math.min(...B.dst) - Math.min(...S.dst));
    const p = [];
    for (const B of d) {
      let S = 0, j = 1 / 0;
      for (let q = 0; q <= p.length; q++) {
        const ut = p.slice(0, q).reduce((Nt, kt) => Nt + h(kt, B), 0) + p.slice(q).reduce((Nt, kt) => Nt + h(B, kt), 0);
        ut < j && ([S, j] = [q, ut]);
      }
      p.splice(S, 0, B);
    }
    const m = Math.min(...p.map((B) => B.maxX));
    let v = Math.min(...p.map((B) => B.minX));
    const [f, x] = [Math.min(...p.map((B) => B.lo)), Math.max(...p.map((B) => B.hi))], g = n.filter((B) => B.hit >= Ni && B.y < x && f < B.y + B.h && B.x + B.w > v && B.x + B.w < m).map((B) => B.x + B.w), b = Math.max(v, ...g);
    m - b >= (p.length + 1) * P && (v = b);
    const [w, $] = [Math.ceil(v / P) * P, Math.floor(m / P) * P], E = w, O = [{ k: -1, x: w - P }];
    p.forEach((B, S) => B.manual !== void 0 && O.push({ k: S, x: B.manual })), O.push({ k: p.length, x: $ + P });
    for (let B = 0; B < O.length - 1; B++) {
      const [S, j] = [O[B], O[B + 1]], [q, ut] = [Math.floor(S.x / P + 1 + 1e-6) * P, Math.ceil(j.x / P - 1 - 1e-6) * P], Nt = q + (j.k - S.k - 2) * P <= ut;
      for (let kt = S.k + 1; kt < j.k; kt++) {
        const vt = E + kt * P;
        u.set(p[kt].net, Nt ? Math.min(Math.max(vt, q + (kt - S.k - 1) * P), ut - (j.k - kt - 1) * P) : vt);
      }
    }
    if (O.length === 2) {
      const B = [];
      p.forEach((S, j) => B.push(Math.max(u.get(S.net), S.minX > v ? (Math.floor(S.minX / P + 1e-6) + 1) * P : -1 / 0, j ? B[j - 1] + P : -1 / 0))), B[B.length - 1] <= $ && p.forEach((S, j) => u.set(S.net, B[j]));
    }
  }
  return u;
}
function Fc(s, t = 15, e = [], n) {
  const i = new mu(e), o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), r = new Array(s.length), c = /* @__PURE__ */ new Map();
  s.forEach((T, A) => {
    !(n != null && n[A]) && Bo(T.a, T.b, t) && (c.get(T.net) ?? c.set(T.net, []).get(T.net)).push(A);
  });
  const h = /* @__PURE__ */ new Map(), u = fs + ps - 1, d = (T, A, _) => T > A + 1 && T < _ - 1, p = (T, A) => {
    let _ = 0;
    for (let C = 1; C < A.length - 1; C++) {
      const W = A[C];
      for (const Z of [A[C - 1], A[C + 1]]) {
        if (Z.y !== W.y || Z.x === W.x) continue;
        const lt = Math.sign(Z.x - W.x);
        for (let rt = 1; rt <= u; rt++)
          for (const wt of o.get(Math.round(W.x) + lt * rt) ?? []) wt.net !== T && d(W.y, wt.lo, wt.hi) && _++;
      }
    }
    for (let C = 0; C < A.length - 1; C++) {
      const [W, Z] = [A[C], A[C + 1]];
      if (W.x !== Z.x) continue;
      const [lt, rt] = [Math.min(W.y, Z.y), Math.max(W.y, Z.y)];
      for (let wt = -u; wt <= u; wt++)
        for (const gt of h.get(Math.round(W.x) + wt) ?? [])
          gt.net !== T && gt.s === Math.sign(W.x - gt.x) && d(gt.y, lt, rt) && _++;
    }
    return _ * bu;
  }, m = (T, A) => {
    let _ = 0;
    for (let C = 0; C < A.length - 1; C++) {
      const [W, Z] = [A[C], A[C + 1]], lt = W.y === Z.y, [rt, wt, gt] = lt ? [W.y, Math.min(W.x, Z.x), Math.max(W.x, Z.x)] : [W.x, Math.min(W.y, Z.y), Math.max(W.y, Z.y)];
      for (const [It, Tt] of lt ? o : a) {
        if (!d(It, wt, gt)) continue;
        let ot, pt;
        for (const Mt of Tt)
          Mt.net === T || Mt.net === ot || !d(rt, Mt.lo, Mt.hi) || pt != null && pt.has(Mt.net) || (ot === void 0 ? ot = Mt.net : (pt ?? (pt = /* @__PURE__ */ new Set())).add(Mt.net), _++);
      }
    }
    return _;
  }, v = (T, A, _) => {
    for (let C = 1; C < T.length - 1; C++) {
      const W = T[C];
      for (const Z of [T[C - 1], T[C + 1]])
        if (Z.y === W.y && Z.x !== W.x) {
          const lt = Math.round(W.x);
          (h.get(lt) ?? h.set(lt, []).get(lt)).push({ x: W.x, y: W.y, s: Math.sign(Z.x - W.x), net: A, w: _ });
        }
    }
    for (let C = 0; C < T.length - 1; C++) {
      const [W, Z] = [T[C], T[C + 1]];
      W.x === Z.x ? Vn(o, { c: W.x, lo: Math.min(W.y, Z.y), hi: Math.max(W.y, Z.y), net: A, w: _ }) : Vn(a, { c: W.y, lo: Math.min(W.x, Z.x), hi: Math.max(W.x, Z.x), net: A, w: _ });
    }
  }, f = (T) => {
    for (const A of [o, a]) for (const [_, C] of A) C.some((W) => W.w === T) && A.set(_, C.filter((W) => W.w !== T));
    for (const [A, _] of h) _.some((C) => C.w === T) && h.set(A, _.filter((C) => C.w !== T));
  }, x = (T) => {
    for (const A of s)
      T !== void 0 && A.net !== T || (Vn(a, { c: A.a.y, lo: A.a.x, hi: A.a.x + t / 2, net: A.net }), Vn(a, { c: A.b.y, lo: A.b.x - t / 2, hi: A.b.x, net: A.net }));
  };
  x(), n == null || n.forEach((T, A) => {
    T && (r[A] = T, v(T, s[A].net));
  });
  const g = (T) => {
    for (const A of [o, a]) for (const [_, C] of A) A.set(_, C.filter((W) => W.net !== T));
    for (const [A, _] of h) h.set(A, _.filter((C) => C.net !== T));
    x(T);
  }, b = [], w = (T, A) => {
    const [_, C] = [T.x, A.x];
    if (C < T.lo || C > T.hi || _ < A.lo || _ > A.hi) return !1;
    const W = T.crossings() + A.crossings();
    g(A.net);
    let Z = !1;
    return T.fits(C) && (T.place(C), A.fits(_) && (A.place(_), Z = T.crossings() + A.crossings() < W)), Z || (T.place(_), A.place(C)), Z;
  }, $ = /* @__PURE__ */ new Map(), E = /* @__PURE__ */ new Set();
  for (const [T, A] of c) {
    const _ = s[A[0]].a;
    Vn($, { c: _.y, lo: _.x, hi: Math.min(...A.map((C) => s[C].b.x)), net: T });
    for (const C of A) Vn($, { c: s[C].b.y, lo: _.x, hi: s[C].b.x, net: T });
  }
  const O = (T, A, _, C) => {
    const [W, Z] = _ < C ? [_, C] : [C, _];
    let lt = 0;
    for (const rt of $.get(Math.round(A)) ?? []) rt.net !== T && !E.has(rt.net) && rt.lo < Z - 0.5 && W < rt.hi - 0.5 && lt++;
    return lt * vu;
  }, B = (T) => Math.min(...T.map((A) => s[A].b.x)) - s[T[0]].a.x, S = /* @__PURE__ */ new Map();
  for (const [T, A] of c) {
    const _ = s[A[0]].a, C = A.map((rt) => s[rt].b.y), [W, Z] = [Math.min(_.y, ...C), Math.max(_.y, ...C)];
    let lt = 0;
    if (Z - W > 0.5)
      for (let rt = Math.ceil((_.x + t / 2 + 0.5) / P) * P; rt <= B(A) + _.x - t / 2 - 0.5; rt += P)
        i.v(rt, W, Z) + i.h(_.y, _.x, rt) + A.reduce((wt, gt) => wt + i.h(s[gt].b.y, rt, s[gt].b.x), 0) === 0 && lt++;
    S.set(T, Z - W > 0.5 ? lt : 1 / 0);
  }
  const j = [...c].sort(([T, A], [_, C]) => B(A) - B(C) || S.get(T) - S.get(_)), q = Mu(s, c, t, e), ut = /* @__PURE__ */ new Map();
  for (const [T, A] of s.entries()) {
    if (Bo(A.a, A.b, t) || A.xb !== void 0 || n != null && n[T]) continue;
    const _ = ut.get(A.b.x) ?? ut.set(A.b.x, { n: 0, lo: 1 / 0, hi: -1 / 0 }).get(A.b.x);
    [_.n, _.lo, _.hi] = [_.n + 1, Math.min(_.lo, A.a.y, A.b.y), Math.max(_.hi, A.a.y, A.b.y)];
  }
  const Nt = (T, A, _) => [...ut].some(([C, W]) => T < C && T > (Math.floor((C - t) / P) - Math.min(W.n, ku)) * P + ht / 2 && W.lo < _ && A < W.hi), kt = (T, A, _, C) => ho(o, A, _, C, T) + i.v(A, _, C), vt = (T, A, _, C) => Kn(a, A, Math.min(_, C), Math.max(_, C), T) + i.h(A, _, C) + O(T, A, _, C), At = (T, A, _, C, W, Z, lt) => {
    const rt = C.map((gt) => vt(_, T.y, T.x, gt)), wt = W.map((gt) => vt(_, A.y, gt, A.x));
    for (const gt of Z) {
      const It = C.map((ot, pt) => yu + rt[pt] + kt(_, ot, T.y, gt)), Tt = W.map((ot, pt) => wt[pt] + kt(_, ot, gt, A.y));
      C.forEach(
        (ot, pt) => W.forEach((Mt, Ce) => {
          if (Mt <= ot || It[pt] + Tt[Ce] >= lt.cost) return;
          let _t = It[pt] + Tt[Ce] + vt(_, gt, ot, Mt) + Or * (xe(gt) + xe(ot) + xe(Mt));
          if (_t >= lt.cost) return;
          const Xt = [T, { x: ot, y: T.y }, { x: ot, y: gt }, { x: Mt, y: gt }, { x: Mt, y: A.y }, A];
          _t += p(_, Xt), _t < lt.cost && (lt = { cost: _t, pts: Xt });
        })
      );
    }
    return lt;
  }, me = (T) => {
    const A = (_) => T.slice().sort((C, W) => xe(C) - xe(W) || _ * (C - W)).slice(0, 6);
    return [A(1), A(-1)];
  }, Fn = (T, A) => {
    const _ = Math.round((T.y + A.y) / 2 / P) * P;
    return [...Ar.map((C) => _ + C), ...i.around(T.x, A.x, T.y, A.y)];
  };
  for (const [T, A] of j) {
    E.add(T);
    const _ = s[A[0]].a, C = _.x + t / 2, W = A.filter((tt) => s[tt].y !== void 0 || s[tt].xa !== void 0 || s[tt].xb !== void 0);
    for (const tt of W) {
      const { b: Q, y: mt, xa: k, xb: M } = s[tt], [L, K] = me(uo(C + 0.5, Q.x - t / 2 - 0.5, _.x)), H = k !== void 0 ? [Math.max(k, C)] : L, V = M !== void 0 ? [Math.min(M, Q.x - t / 2)] : K, X = bt((_.x + Q.x) / 2), U = { cost: 1 / 0, pts: [_, { x: X, y: _.y }, { x: X, y: Q.y }, Q] };
      r[tt] = _n(At(_, Q, T, H, V, mt !== void 0 ? [mt] : Fn(_, Q), U).pts), v(r[tt], T);
    }
    const Z = A.filter((tt) => !W.includes(tt));
    if (!Z.length) continue;
    const lt = Math.min(...Z.map((tt) => s[tt].b.x)), rt = Z.map((tt) => s[tt].b.y), wt = Math.min(_.y, ...rt), gt = Math.max(_.y, ...rt), It = lt - t / 2, Tt = Z.map((tt) => s[tt].x).find((tt) => tt !== void 0), ot = (tt) => Z.map((Q) => {
      const mt = (M) => Math.floor((s[Q].b.x - t / 2) / M) * M, k = tt <= s[Q].b.x - t / 2 ? tt : Math.max(C, mt(P) >= C ? mt(P) : mt(ht));
      return _n([_, { x: k, y: _.y }, { x: k, y: s[Q].b.y }, s[Q].b]);
    }), pt = (tt) => {
      ot(tt).forEach((Q, mt) => {
        r[Z[mt]] = Q, v(Q, T);
      });
    }, Mt = Math.max(...Z.map((tt) => s[tt].b.x)) - t / 2;
    if (Tt !== void 0 && Tt <= Mt) {
      pt(Math.max(Tt, C));
      continue;
    }
    const Ce = bt((_.x + lt) / 2), _t = (tt) => (Lc(o, tt, wt, gt, T) ? Hc : 0) + Kn(a, _.y, _.x, tt, T) + i.h(_.y, _.x, tt) + i.v(tt, wt, gt) + Z.reduce((Q, mt) => Q + Kn(a, s[mt].b.y, tt, s[mt].b.x, T) + i.h(s[mt].b.y, tt, s[mt].b.x), 0), Xt = () => {
      const tt = Tt !== void 0 ? It : q.get(T) ?? Ce, Q = uo(C + 0.5, It - 0.5, tt).filter((M) => _t(M) === 0), mt = Q.filter((M) => ot(M).every((L) => p(T, L) === 0)), k = (M) => ot(M).reduce((L, K) => L + 1e3 * m(T, K), 0) + Z.reduce((L, K) => L + O(T, s[K].b.y, M, s[K].b.x), 0) + O(T, _.y, _.x, M) + (Nt(M, wt, gt) ? $u : 0);
      return mt.length ? mt.reduce((M, L) => k(L) < k(M) ? L : M) : Q[0];
    }, oe = Xt();
    if (oe !== void 0) {
      pt(oe);
      const tt = {
        net: T,
        x: oe,
        lo: C,
        hi: It,
        crossings: () => Z.reduce((Q, mt) => Q + m(T, r[mt]), 0),
        fits: (Q) => _t(Q) === 0 && ot(Q).every((mt) => p(T, mt) === 0),
        place: (Q) => {
          g(T), pt(Q), tt.x = Q;
        },
        again: () => {
          const Q = tt.crossings();
          if (!Q) return !1;
          const mt = Xt();
          return mt === void 0 || ot(mt).reduce((k, M) => k + m(T, M), 0) >= Q ? !1 : (tt.place(mt), !0);
        }
      };
      b.push(tt);
      continue;
    }
    for (const tt of Z) {
      const Q = s[tt].b, mt = bt((_.x + Q.x) / 2), k = uo(C + 0.5, Q.x - t / 2 - 0.5, mt);
      let M = { cost: 1 / 0, pts: [_, { x: mt, y: _.y }, { x: mt, y: Q.y }, Q] };
      for (const L of k) {
        let K = vt(T, _.y, _.x, L) + kt(T, L, _.y, Q.y) + vt(T, Q.y, L, Q.x);
        const H = [_, { x: L, y: _.y }, { x: L, y: Q.y }, Q];
        if (K < M.cost && (K += p(T, H)), K < M.cost && (M = { cost: K, pts: H }), K === 0) break;
      }
      if (M.cost > 0) {
        const [L, K] = me(k);
        if (M = At(_, Q, T, L, K, Fn(_, Q), M), M.cost >= Uc) {
          const H = [];
          for (let X = Math.ceil(Math.min(_.y, Q.y) / P) * P; X <= Math.max(_.y, Q.y); X += P) H.push(X);
          const V = k.filter((X) => !xe(X));
          M = At(_, Q, T, V, V, H, M);
        }
      }
      r[tt] = _n(M.pts), v(r[tt], T);
    }
  }
  let Pe = 300;
  for (let T = 0; T < 3; T++) {
    let A = !1;
    for (const _ of b) A = _.again() || A;
    for (const _ of b)
      for (const C of b)
        _ !== C && Pe > 0 && _.crossings() > 0 && C.crossings() > 0 && (Pe--, w(_, C) && (A = !0));
    if (!A) break;
  }
  const gn = [0, 1, 2, 3], ge = [];
  let to = Su;
  const yn = (T) => {
    const { a: A, b: _, net: C, y: W, xa: Z, xb: lt } = s[T], rt = Dc(A, _, t), wt = Math.ceil(rt[1].x / P) * P, gt = Math.floor(rt[3].x / P) * P, It = Math.round(rt[2].y / P) * P, Tt = /* @__PURE__ */ new Set();
    s.forEach((U, G) => {
      const I = r[G];
      G !== T && I && U.net === C && I.length > 3 && I[1].y === A.y && I[2].x === I[1].x && I[1].x >= A.x + t / 2 && Tt.add(I[1].x);
    });
    const ot = Z !== void 0 ? [Math.max(Z, A.x + t / 2)] : [.../* @__PURE__ */ new Set([...gn.map((U) => wt + U * P), ...Tt])], pt = lt !== void 0 ? [Math.min(lt, _.x - t / 2)] : gn.map((U) => gt - U * P), Mt = W !== void 0 ? [W] : [...Ar.map((U) => It + U), ...i.around(Math.min(A.x, _.x) - t, Math.max(A.x, _.x) + t, A.y, _.y)], Ce = (U, G, I) => [A, { x: U, y: A.y }, { x: U, y: I }, { x: G, y: I }, { x: G, y: _.y }, _];
    let _t = { cost: 1 / 0, rank: 1 / 0, n: 0, x1: ot[0], x2: pt[0], y: Mt[0] };
    const Xt = /* @__PURE__ */ new Map(), oe = (U, G) => {
      let I = Xt.get(U);
      return I === void 0 && Xt.set(U, I = G()), I;
    }, tt = (U) => oe(`h${U}`, () => Kn(a, A.y, A.x, U, C) + i.h(A.y, A.x, U)), Q = (U) => oe(`t${U}`, () => Kn(a, _.y, U, _.x, C) + i.h(_.y, U, _.x)), mt = (U, G) => oe(`u${U}|${G}`, () => ho(o, U, A.y, G, C) + i.v(U, A.y, G)), k = (U, G) => oe(`d${U}|${G}`, () => ho(o, U, G, _.y, C) + i.v(U, G, _.y)), M = (U, G) => oe(`c${U.x}|${U.y}|${G.x}|${G.y}`, () => m(C, [U, G])), [L, K] = [Math.min(...ot, ...pt), Math.max(...ot, ...pt)], H = /* @__PURE__ */ new Map(), V = (U, G, I) => {
      let st = H.get(U);
      if (!st) {
        H.set(U, st = []);
        for (const [zt, $t] of o) {
          if (!d(zt, L, K)) continue;
          const Et = /* @__PURE__ */ new Set();
          for (const jt of $t)
            jt.net !== C && !Et.has(jt.net) && d(U, jt.lo, jt.hi) && (Et.add(jt.net), st.push(zt));
        }
      }
      const [qt, ye] = [Math.min(G, I), Math.max(G, I)];
      let Ft = 0;
      for (const zt of st) d(zt, qt, ye) && Ft++;
      return Ft;
    }, X = (U) => {
      for (const G of U)
        for (const I of ot)
          for (const st of pt) {
            const qt = tt(I) + mt(I, G) + Kn(a, G, Math.min(I, st), Math.max(I, st), C) + i.h(G, I, st) + k(st, G) + Q(st) + Or * xe(G);
            if (qt > _t.cost) continue;
            const [ye, Ft, zt, $t] = [{ x: I, y: A.y }, { x: I, y: G }, { x: st, y: G }, { x: st, y: _.y }], Et = M(A, ye) + M(ye, Ft) + V(G, I, st) + M(zt, $t) + M($t, _);
            if (qt === _t.cost && Tr * Et >= _t.rank) continue;
            const jt = Tr * Et + p(C, Ce(I, st, G)) + (Tt.size && !Tt.has(I) ? xu : 0) + (st === gt ? wu : 0);
            if ((qt < _t.cost || jt < _t.rank) && (_t = { cost: qt, rank: jt, n: Et, x1: I, x2: st, y: G }), qt === 0 && jt === 0) return !0;
          }
      return !1;
    };
    if (!X(Mt) && W === void 0 && _t.n > 0 && to-- > 0) {
      const U = [];
      for (let G = Math.ceil((Math.min(A.y, _.y) + P) / P) * P; G <= Math.max(A.y, _.y) - P; G += P) Mt.includes(G) || U.push(G);
      X(U.sort((G, I) => Math.abs(G - It) - Math.abs(I - It)));
    }
    return r[T] = _n(Ce(_t.x1, _t.x2, _t.y)), v(r[T], C, T), ge[T] = _t;
  }, ie = [];
  s.forEach((T, A) => {
    r[A] || yn(A).n > 0 && T.y === void 0 && T.xa === void 0 && T.xb === void 0 && ie.push(A);
  });
  for (let T = 0, A = ie.length > 0; T < 2 && A; T++) {
    A = !1;
    for (const _ of ie) {
      const C = r[_];
      f(_), yn(_), A || (A = C.length !== r[_].length || C.some((W, Z) => W.x !== r[_][Z].x || W.y !== r[_][Z].y));
    }
  }
  const ws = (T, A) => {
    for (let _ = 0; _ < T.length - 1; _++)
      for (let C = 0; C < A.length - 1; C++) {
        const [W, Z, lt, rt] = T[_].y === T[_ + 1].y ? [T[_], T[_ + 1], A[C], A[C + 1]] : [A[C], A[C + 1], T[_], T[_ + 1]];
        if (!(W.y !== Z.y || lt.x !== rt.x) && d(lt.x, Math.min(W.x, Z.x), Math.max(W.x, Z.x)) && d(W.y, Math.min(lt.y, rt.y), Math.max(lt.y, rt.y)))
          return !0;
      }
    return !1;
  };
  let $s = 6;
  for (let T = 0; T < ie.length; T++)
    for (let A = T + 1; A < ie.length && $s > 0; A++) {
      const [_, C] = [ie[T], ie[A]];
      if (s[_].net === s[C].net || !ws(r[_], r[C])) continue;
      $s--;
      const W = () => m(s[_].net, r[_]) + m(s[C].net, r[C]), [Z, lt, rt, wt, gt, It] = [W(), ge[_].cost + ge[C].cost, r[_], r[C], ge[_], ge[C]];
      f(_), f(C), yn(C), yn(_), !(W() < Z && ge[_].cost + ge[C].cost <= lt) && ([ge[_], ge[C]] = [gt, It], f(_), f(C), r[_] = rt, r[C] = wt, v(rt, s[_].net, _), v(wt, s[C].net, C));
    }
  return { routes: r, junctions: Ou(s.map((T) => T.net), r) };
}
function Ro(s, t, e = ht / 2) {
  const n = s.flatMap((o, a) => o.slice(1).map((r, c) => ({ net: t[a], p: o[c], q: r }))), i = [];
  for (let o = 0; o < n.length; o++)
    for (let a = o + 1; a < n.length; a++) {
      const [r, c] = [n[o], n[a]];
      if (r.net === c.net) continue;
      const h = r.p.y === r.q.y && c.p.y === c.q.y && Math.abs(r.p.y - c.p.y) < e, u = !h && r.p.x === r.q.x && c.p.x === c.q.x && Math.abs(r.p.x - c.p.x) < e;
      if (!h && !u) continue;
      const d = h ? "x" : "y", p = Math.max(Math.min(r.p[d], r.q[d]), Math.min(c.p[d], c.q[d])), m = Math.min(Math.max(r.p[d], r.q[d]), Math.max(c.p[d], c.q[d]));
      m - p > 0.5 && i.push({ dir: h ? "h" : "v", c: h ? r.p.y : r.p.x, lo: p, hi: m });
    }
  return i;
}
function _u(s, t, e, n, i = ht) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((c, h) => {
    const u = `${c}|${e[h][1]}`;
    (o.get(u) ?? o.set(u, []).get(u)).push(h);
  });
  const a = (c, h, u, d, p, m) => (o.get(`${c}|${h}`) ?? []).some((v) => {
    const f = s[v];
    for (let x = 0; x < f.length - 1; x++) {
      const [g, b] = [f[x], f[x + 1]];
      if (u ? g.y !== b.y || Math.abs(g.y - d) > 0.5 : g.x !== b.x || Math.abs(g.x - d) > 0.5) continue;
      const [w, $] = u ? [Math.min(g.x, b.x), Math.max(g.x, b.x)] : [Math.min(g.y, b.y), Math.max(g.y, b.y)];
      if (w <= p + 0.5 && m - 0.5 <= $) return !0;
    }
    return !1;
  }), r = [];
  for (let c = 0; c < s.length; c++) {
    const h = s[c];
    for (let u = 0; u < h.length - 1; u++) {
      const [d, p] = [h[u], h[u + 1]], m = d.y === p.y;
      for (const { id: v, r: f } of n) {
        if (v === e[c][0] || v === e[c][1]) continue;
        const [x, g, b, w] = [f.x - i, f.x + f.w + i, f.y - i, f.y + f.h + i], [$, E] = m ? [Math.max(Math.min(d.x, p.x), x), Math.min(Math.max(d.x, p.x), g)] : [Math.max(Math.min(d.y, p.y), b), Math.min(Math.max(d.y, p.y), w)];
        (m ? b + 0.5 < d.y && d.y < w - 0.5 : x + 0.5 < d.x && d.x < g - 0.5) && E - $ > i + 0.5 && !a(t[c], v, m, m ? d.y : d.x, $, E) && r.push({ dir: m ? "h" : "v", c: m ? d.y : d.x, r: f, id: v, n: c });
      }
    }
  }
  return r;
}
function Eu(s, t) {
  const e = [];
  return s.forEach((n, i) => {
    for (let o = 0; o < n.length - 1; o++) {
      const [a, r] = [n[o], n[o + 1]], c = a.y === r.y;
      for (const { id: h, r: u } of t)
        (c ? u.y + 0.5 < a.y && a.y < u.y + u.h - 0.5 && Math.max(a.x, r.x) > u.x + 0.5 && Math.min(a.x, r.x) < u.x + u.w - 0.5 : u.x + 0.5 < a.x && a.x < u.x + u.w - 0.5 && Math.max(a.y, r.y) > u.y + 0.5 && Math.min(a.y, r.y) < u.y + u.h - 0.5) && e.push({ dir: c ? "h" : "v", c: c ? a.y : a.x, r: u, id: h, n: i });
    }
  }), e;
}
function Au(s) {
  const t = [];
  for (const e of s)
    for (let n = 0; n < e.length - 1; n++) {
      const [i, o] = [e[n], e[n + 1]];
      i.y === o.y && i.x !== o.x && xe(i.y) ? t.push({ dir: "h", c: i.y }) : i.x === o.x && i.y !== o.y && xe(i.x) && t.push({ dir: "v", c: i.x });
    }
  return t;
}
function Ou(s, t) {
  const e = /* @__PURE__ */ new Map();
  s.forEach((i, o) => (e.get(i) ?? e.set(i, []).get(i)).push(t[o]));
  const n = [];
  for (const [i, o] of e) {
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
        d.size >= 3 && n.push({ x: h.x, y: h.y, net: i });
      }
  }
  return n;
}
function Pr(s, t) {
  let e = { d: 1 / 0, q: t[0] };
  for (let n = 0; n < t.length - 1; n++) {
    const [i, o] = [t[n], t[n + 1]], a = {
      x: Math.min(Math.max(s.x, Math.min(i.x, o.x)), Math.max(i.x, o.x)),
      y: Math.min(Math.max(s.y, Math.min(i.y, o.y)), Math.max(i.y, o.y))
    }, r = Math.hypot(s.x - a.x, s.y - a.y);
    r < e.d && (e = { d: r, q: a });
  }
  return e;
}
function _n(s) {
  return s.filter((t, e) => e === 0 || t.x !== s[e - 1].x || t.y !== s[e - 1].y);
}
const ps = 5, fs = 6;
function Wc(s, t = ps, e = fs) {
  const n = [], i = (o) => {
    let a = 0, r = n.length;
    for (; a < r; ) {
      const c = a + r >> 1;
      n[c].x <= o ? a = c + 1 : r = c;
    }
    return a;
  };
  for (const { pts: o, net: a } of s)
    for (let r = 0; r < o.length - 1; r++) {
      const [c, h] = [o[r], o[r + 1]];
      c.x === h.x && n.push({ x: c.x, y1: Math.min(c.y, h.y), y2: Math.max(c.y, h.y), net: a });
    }
  return n.sort((o, a) => o.x - a.x), s.map(({ pts: o, net: a }) => {
    const r = o.slice(0, -1).map(() => []), c = (h) => o[h].y === o[h + 1].y ? Math.sign(o[h + 1].x - o[h].x) : 0;
    for (let h = 0; h < o.length - 1; ) {
      const u = c(h);
      let d = h;
      for (; u && d + 1 < o.length - 1 && c(d + 1) === u; ) d++;
      if (!u) {
        h++;
        continue;
      }
      const [p, m] = [o[h], o[d + 1]], v = ($) => $ > 0 && $ < o.length - 1 ? Pu : e + t, [f, x] = u > 0 ? [h, d + 1] : [d + 1, h], g = Math.min(p.x, m.x) + v(f), b = Math.max(p.x, m.x) - v(x), w = [];
      for (let $ = i(g); $ < n.length && n[$].x < b; $++) {
        const E = n[$];
        E.net !== a && p.y > E.y1 + 1 && p.y < E.y2 - 1 && w.push(E.x);
      }
      w.sort(($, E) => u * ($ - E));
      for (const [$, E] of w.entries()) {
        if ($ > 0 && Math.abs(E - w[$ - 1]) <= 2 * t) continue;
        let O = h;
        for (; O < d && u * (E - o[O + 1].x) > 0; ) O++;
        r[O].push(E);
      }
      h = d + 1;
    }
    return r;
  });
}
function Tu(s, t, e = ps, n = fs) {
  const i = s.map((r, c) => ({ pts: r, net: t[c] })), o = Wc(i, e, n), a = [];
  return i.forEach(
    ({ pts: r }, c) => o[c].forEach((h, u) => {
      const [d, p] = [r[u], r[u + 1]];
      for (const m of h)
        u > 0 && r[u - 1].x === d.x && Math.abs(m - d.x) < n + e ? a.push({ corner: d.x, x: m }) : u + 1 < r.length - 1 && r[u + 2].x === p.x && Math.abs(p.x - m) < n + e && a.push({ corner: p.x, x: m });
    })
  ), a;
}
function Vc(s, t = fs, e, n = ps, i) {
  const o = _n(s);
  if (o.length < 2) return "";
  const a = ua(o, e, t, n);
  let r = `M${o[0].x} ${o[0].y}`;
  const c = (u) => {
    for (const d of a.segs[u] ?? []) r += d.lead + d.arc;
  };
  for (let u = 1; u < o.length - 1; u++) {
    c(u - 1);
    const [d, p, m] = [o[u - 1], o[u], o[u + 1]], v = Math.hypot(p.x - d.x, p.y - d.y), f = Math.hypot(m.x - p.x, m.y - p.y), x = Math.min(t, v / 2, f / 2);
    if (d.x === p.x && p.x === m.x || d.y === p.y && p.y === m.y) continue;
    if (x <= 0 || i != null && i.has(`${p.x},${p.y}`) || a.merged.has(u)) {
      r += `L${p.x} ${p.y}`;
      continue;
    }
    const g = p.x - Math.sign(p.x - d.x) * x, b = p.y - Math.sign(p.y - d.y) * x, w = p.x + Math.sign(m.x - p.x) * x, $ = p.y + Math.sign(m.y - p.y) * x;
    r += `L${g} ${b}Q${p.x} ${p.y} ${w} ${$}`;
  }
  c(o.length - 2);
  const h = o[o.length - 1];
  return `${r}L${h.x} ${h.y}`;
}
const Pu = 3;
function ua(s, t, e, n) {
  const i = /* @__PURE__ */ new Set();
  return { segs: s.slice(0, -1).map((a, r) => {
    const c = s[r + 1], h = t == null ? void 0 : t[r];
    if (!(h != null && h.length) || a.y !== c.y) return [];
    const u = Math.sign(c.x - a.x), d = (m) => u > 0 === m ? 1 : 0, p = [];
    return h.forEach((m, v) => {
      const f = v === 0 && r > 0 && s[r - 1].x === a.x && Math.abs(m - a.x) < e + n, x = !f && v === h.length - 1 && r + 1 < s.length - 1 && s[r + 2].x === c.x && Math.abs(c.x - m) < e + n;
      if (f) {
        const g = s[r - 1].y > a.y, b = m + u * n;
        i.add(r);
        const w = Math.abs(b - a.x) / 2;
        p.push({ x: m, lead: `L${a.x} ${a.y}`, from: a, rx: w, ry: w, sweep: d(g), arc: `A${w} ${w} 0 0 ${d(g)} ${b} ${a.y}` });
      } else if (x) {
        const g = s[r + 2].y < c.y, b = { x: m - u * n, y: a.y };
        i.add(r + 1);
        const w = Math.abs(c.x - b.x) / 2;
        p.push({ x: m, lead: `L${b.x} ${b.y}`, from: b, rx: w, ry: w, sweep: d(g), arc: `A${w} ${w} 0 0 ${d(g)} ${c.x} ${c.y}` });
      } else {
        const g = { x: m - u * n, y: a.y };
        p.push({ x: m, lead: `L${g.x} ${g.y}`, from: g, rx: n, ry: n, sweep: d(!0), arc: `A${n} ${n} 0 0 ${d(!0)} ${m + u * n} ${a.y}` });
      }
    }), p;
  }), merged: i };
}
function Cu(s, t, e = ps, n = fs) {
  if (!(t != null && t.some((o) => o == null ? void 0 : o.length))) return "";
  const i = _n(s);
  return ua(i, t, n, e).segs.flat().map((o) => `M${o.from.x} ${o.from.y}${o.arc}`).join("");
}
function Nu(s, t, e = ps, n = 50, i = fs) {
  if (!(t != null && t.some((h) => h == null ? void 0 : h.length))) return "";
  const o = _n(s), a = e * Math.cos(n * Math.PI / 180), r = (h) => +h.toFixed(2);
  let c = "";
  for (const h of ua(o, t, i, e).segs.flat()) {
    const u = h.sweep === 1 ? 1 : -1, d = Math.sign(h.x - h.from.x) || 1, p = h.from.x + d * h.rx, m = d > 0 == u > 0, v = (g) => {
      const b = Math.max(-1, Math.min(1, (g - p) / h.rx));
      return { x: g, y: h.from.y + (m ? -1 : 1) * h.ry * Math.sqrt(1 - b * b) };
    }, f = v(h.x - d * a), x = v(h.x + d * a);
    c += `M${r(f.x)} ${r(f.y)}A${h.rx} ${h.ry} 0 0 ${h.sweep} ${r(x.x)} ${r(x.y)}`;
  }
  return c;
}
function Cr(s, t, e, n) {
  return { x: Math.min(s, e), y: Math.min(t, n), w: Math.abs(e - s), h: Math.abs(n - t) };
}
function pa(s, t) {
  return t.x >= s.x && t.y >= s.y && t.x + t.w <= s.x + s.w && t.y + t.h <= s.y + s.h;
}
function fa(s, t) {
  return s.x < t.x + t.w && t.x < s.x + s.w && s.y < t.y + t.h && t.y < s.y + s.h;
}
const zu = "PACK", Kc = /^[A-Za-z_][A-Za-z0-9_]{0,39}$/;
function Bu(s, t) {
  const e = typeof s == "string" ? s.split(",").map((i) => i.trim()) : [], n = [];
  for (let i = 0; i < t; i++) {
    const o = e[i] ?? "";
    n.push(Kc.test(o) && !n.includes(o) ? o : `IN${i + 1}`);
  }
  return n;
}
function Ze(s, t, e) {
  var i, o;
  return s ? (t === "in" ? s.inputs[e] : s.outputs[e]) === "DATA" && !!((o = (i = s.bundles) == null ? void 0 : i[t]) != null && o.includes(e)) : !1;
}
function Nr(s, t, e) {
  return Ze(s, t, e) ? "bundle" : "";
}
function Ru(s, t) {
  var o;
  const e = ((o = s.variadic) == null ? void 0 : o.max) ?? Object.keys(s.inputs).length, n = Bu(t.keys, e), i = { ...s.labels ?? {} };
  return n.forEach((a, r) => {
    a !== `IN${r + 1}` && (i[`IN${r + 1}`] = a);
  }), Object.keys(i).length ? { ...s, labels: i } : s;
}
const Du = "UNPACK", Lu = ["REAL", "BOOL", "INT", "TEXT"], Iu = 16;
function ju(s) {
  if (typeof s != "string") return [];
  const t = [];
  for (const e of s.split(",")) {
    const [n, i = ""] = e.trim().split(":", 2).map((a) => a.trim()), o = i.toUpperCase() || "REAL";
    Kc.test(n) && Lu.includes(o) && !t.some(([a]) => a === n) && t.push([n, o]);
  }
  return t.slice(0, Iu);
}
const zr = /* @__PURE__ */ new WeakMap();
function Hu(s, t) {
  const e = ju(t.keys), n = e.map(([a, r]) => `${a}:${r}`).join(",");
  let i = zr.get(s);
  i || zr.set(s, i = /* @__PURE__ */ new Map());
  let o = i.get(n);
  return o || i.set(n, o = { ...s, outputs: Object.fromEntries(e) }), o;
}
const Sn = "CFG", Yt = "kind", Re = "preset", Uu = "BLIND_CFG";
function qc(s, t) {
  const e = t == null ? void 0 : t[Yt];
  return typeof e == "string" && e ? e : String(s.params[Yt] ?? "blind");
}
function ma(s, t) {
  var e;
  return (e = s.schemas) == null ? void 0 : e[qc(s, t ?? s.params)];
}
function Gc(s, t) {
  var a;
  const e = qc(s, t), n = (a = s.schemas) == null ? void 0 : a[e];
  if (!n) return s;
  const i = {}, o = { [Yt]: s.meta[Yt] ?? {} };
  o[Re] = { options: ["", ...Object.keys(n.presets)], presets: n.presets };
  for (const [r, c] of Object.entries(n.fields)) {
    const { default: h, ...u } = c;
    i[r] = h, o[r] = u;
  }
  return {
    ...s,
    cfgKind: e,
    params: { [Yt]: e, [Re]: "", ...i },
    meta: o,
    port_desc: { ...s.port_desc, ...n.texts.preset ? { [Re]: n.texts.preset } : {}, ...n.texts.fields }
  };
}
function Fu(s) {
  const t = ma(s);
  return t ? t.groups.map((e) => ({
    group: e,
    title: t.texts.groups[e] ?? e,
    keys: Object.keys(s.params).filter((n) => {
      var i;
      return ((i = s.meta[n]) == null ? void 0 : i.group) === e;
    })
  })).filter((e) => e.keys.length) : [];
}
function Wu(s, t) {
  var e;
  return ((e = ma(s)) == null ? void 0 : e.texts.presets[t]) ?? t;
}
function Vu(s, t) {
  var e, n;
  return ((n = (e = s.schemas) == null ? void 0 : e[t]) == null ? void 0 : n.texts.title) ?? t;
}
function Jc(s, t) {
  var e, n;
  return ((n = (e = s.meta[Re]) == null ? void 0 : e.presets) == null ? void 0 : n[t]) ?? {};
}
function Ku(s, t, e) {
  const n = Jc(s, t);
  return e in n ? n[e] : s.params[e];
}
function Xc(s, t, e) {
  const n = s.params[e], i = Jc(s, String(t[Re] ?? ""));
  return Object.prototype.hasOwnProperty.call(t, e) ? t[e] !== n || e in i ? "set" : null : e in i && i[e] !== n ? "preset" : null;
}
function Zc(s) {
  return s.cfg ? Object.keys(s.params).filter((t) => {
    var e;
    return (e = s.meta[t]) == null ? void 0 : e.group;
  }) : [];
}
function qu(s, t) {
  const e = Zc(s);
  if (!e.length) return [];
  if (!t) return [{ group: "", title: "", keys: e }];
  const n = [...new Set(e.map((i) => String(s.meta[i].group)))].filter((i) => !t.groups.includes(i));
  return [...t.groups, ...n].map((i) => ({ group: i, title: t.texts.groups[i] ?? i, keys: e.filter((o) => s.meta[o].group === i) })).filter((i) => i.keys.length);
}
function Gu(s, t) {
  var e;
  return (e = s == null ? void 0 : s.fields[t]) == null ? void 0 : e.default;
}
function Ju(s, t, e) {
  return e.filter((n) => Xc(s, t, n) !== null);
}
function Yc(s) {
  return s.type !== Uu ? s : { ...s, type: Sn, params: { [Yt]: "blind", ...s.params ?? {} } };
}
const Xu = ["BOOL", "REAL", "INT", "TEXT", "DATA"], Zu = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function Qc(s, t) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(s) && !Zu.has(s) && !t.includes(s);
}
function Do(s, t, e = []) {
  const n = s == null ? void 0 : s.ports, i = n && typeof n == "object" && !Array.isArray(n) ? n[t] : void 0, o = /* @__PURE__ */ new Set(), a = [];
  for (const r of Array.isArray(i) ? i : []) {
    if (!r || typeof r != "object" || Array.isArray(r)) continue;
    const c = r.name, h = r.type ?? "REAL";
    typeof c != "string" || !Qc(c, e) || o.has(c) || !Xu.includes(h) || (o.add(c), a.push({ ...r, type: h }));
  }
  return a;
}
const Br = /* @__PURE__ */ new WeakMap();
function zi(s, t) {
  var p;
  const e = t && "ports" in t ? t : s.params, n = e == null ? void 0 : e.ports, i = n && typeof n == "object" ? Br.get(n) : void 0;
  if (i && i.base === s) return i.entry;
  const o = ((p = s.code) == null ? void 0 : p.reserved) ?? [], a = { in: Do(e, "in", o), out: Do(e, "out", o) }, r = (m) => Object.fromEntries(a[m].map((v) => [v.name, v.type])), c = {};
  for (const m of [...a.in, ...a.out]) typeof m.desc == "string" && m.desc.trim() && (c[m.name] = m.desc.trim());
  const h = (m) => a[m].filter((v) => v.type === "DATA" && v.bundle === !0).map((v) => v.name), u = { in: h("in"), out: h("out") }, d = { ...s, inputs: r("in"), outputs: r("out"), port_desc: c, bundles: u };
  return n && typeof n == "object" && Br.set(n, { base: s, entry: d }), d;
}
const Rr = /* @__PURE__ */ new WeakMap();
function Yu(s, t = {}) {
  const e = s.optional_outputs;
  if (!e) return s;
  const n = (r) => {
    const c = t[e[r]] ?? s.params[e[r]];
    return c != null && c !== 0 && c !== "" && c !== !1;
  }, i = Object.keys(e).map((r) => n(r) ? "1" : "0").join("");
  let o = Rr.get(s);
  o || Rr.set(s, o = /* @__PURE__ */ new Map());
  let a = o.get(i);
  if (!a) {
    const r = Object.fromEntries(Object.entries(s.outputs).filter(([c]) => !(c in e) || n(c)));
    a = Object.keys(r).length === Object.keys(s.outputs).length ? s : { ...s, outputs: r }, o.set(i, a);
  }
  return a;
}
function Y(s, t) {
  if (!t) return;
  const e = s.get(t.type);
  return (e == null ? void 0 : e.type) === zu ? Ru(e, t.params) : (e == null ? void 0 : e.type) === Du ? Hu(e, t.params) : (e == null ? void 0 : e.type) === Sn ? Gc(e, t.params) : e != null && e.optional_outputs ? Yu(e, t.params) : e != null && e.code ? zi(e, t.params) : e;
}
function Qu(s, t) {
  const e = (n) => Do(s, n, t).map((i) => ({ ...i, from: i.name }));
  return { in: e("in"), out: e("out") };
}
function tp(s, t) {
  const e = new Set([...s.in, ...s.out].map((i) => i.name)), n = t === "in" ? "x" : "y";
  if (!e.has(n)) return n;
  for (let i = 2; ; i++) if (!e.has(`${n}${i}`)) return `${n}${i}`;
}
function ep(s, t, e) {
  return s[t].length >= e ? s : { ...s, [t]: [...s[t], { name: tp(s, t), type: "REAL" }] };
}
function np(s, t, e) {
  return { ...s, [t]: s[t].filter((n, i) => i !== e) };
}
function Dr(s, t, e, n) {
  const i = [...s[t]], o = e + n;
  return o < 0 || o >= i.length ? s : ([i[e], i[o]] = [i[o], i[e]], { ...s, [t]: i });
}
function sp(s, t, e, n) {
  return { ...s, [t]: s[t].map((i, o) => o === e ? { ...i, ...n } : i) };
}
function po(s, t) {
  const e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const i of [...s.in, ...s.out]) n.set(i.name, (n.get(i.name) ?? 0) + 1);
  for (const i of ["in", "out"])
    s[i].forEach((o, a) => {
      const r = `${i}:${a}`;
      Qc(o.name, t) ? (n.get(o.name) ?? 0) > 1 ? e.set(r, "twice") : i === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !ip(o.type, o.default) && e.set(r, "default") : e.set(r, "name");
    });
  return e;
}
function ip(s, t) {
  return s === "BOOL" ? typeof t == "boolean" || typeof t == "number" : s === "REAL" || s === "INT" ? typeof t == "number" || typeof t == "boolean" : s === "TEXT" ? typeof t == "string" : !0;
}
function qn(s) {
  const t = (e, n) => {
    const i = { name: e.name, type: e.type };
    n && e.invalid && e.invalid !== "skip" && (i.invalid = e.invalid), n && e.invalid === "default" && e.default !== void 0 && e.default !== null && (i.default = e.default);
    const o = typeof e.desc == "string" ? e.desc.trim() : "";
    return o && (i.desc = o), e.type === "DATA" && e.bundle === !0 && (i.bundle = !0), i;
  };
  return { in: s.in.map((e) => t(e, !0)), out: s.out.map((e) => t(e, !1)) };
}
const Bi = "BUNDLE";
function fo(s) {
  return s.type === "DATA" && s.bundle === !0 ? Bi : s.type;
}
function op(s) {
  return s === Bi ? { type: "DATA", bundle: !0 } : { type: s, bundle: void 0 };
}
function ap(s, t) {
  const e = (n) => {
    const i = {};
    for (const o of t[n]) i[o.name] = null;
    for (const o of s[n]) o.from !== void 0 && o.from in i && (i[o.from] = o.name);
    return i;
  };
  return { in: e("in"), out: e("out") };
}
function rp(s, t) {
  const e = t.trim();
  if (s === "TEXT") return { ok: !0, value: t === "" ? null : t };
  if (!e) return { ok: !0, value: null };
  if (s === "BOOL")
    return /^(1|true|on)$/i.test(e) ? { ok: !0, value: !0 } : /^(0|false|off)$/i.test(e) ? { ok: !0, value: !1 } : { ok: !1 };
  if (s === "DATA")
    try {
      return { ok: !0, value: JSON.parse(e) };
    } catch {
      return { ok: !1 };
    }
  const n = Number(e.replace(",", "."));
  return !Number.isFinite(n) || s === "INT" && !Number.isInteger(n) ? { ok: !1 } : { ok: !0, value: n };
}
function lp(s, t) {
  return t == null ? "" : s === "TEXT" && typeof t == "string" ? t : s === "BOOL" ? t ? "1" : "0" : JSON.stringify(t);
}
function ga(s, t) {
  return s.max[t] === void 0;
}
function th(s, t) {
  const e = { ...s.limits };
  if (t && typeof t == "object" && !Array.isArray(t))
    for (const [n, i] of Object.entries(t))
      n in e && typeof i == "number" && (e[n] = Math.round(Math.min(Math.max(i, s.min[n]), s.max[n] ?? 1 / 0)));
  return e;
}
function cp(s, t, e) {
  const n = { ...s }, i = Math.max(t.in.length, t.out.length);
  "ports" in n && i > n.ports && (n.ports = i);
  const o = Io(e);
  return "chars" in n && o > n.chars && (n.chars = o), n;
}
function vi(s, t) {
  return Object.fromEntries(Object.entries(t).filter(([e, n]) => e in s.limits && n !== s.limits[e]));
}
function Lr(s, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [n, i] of Object.entries(t)) {
    const o = s.max[n] ?? 1 / 0;
    (!Number.isInteger(i) || i < s.min[n] || i > o) && e.set(n, ga(s, n) ? "min" : "range");
  }
  return !e.has("off_ms") && t.off_ms < t.time_ms && e.set("off_ms", "below"), e;
}
function Lo(s, t) {
  return Object.fromEntries(Object.entries(vi(s, t)).filter(([e]) => !ga(s, e)));
}
function hp(s, t, e) {
  const n = Lo(s, th(s, t)), i = Lo(s, e);
  return Object.entries(i).some(([o, a]) => n[o] !== a);
}
function dp(s) {
  return s.map((t) => {
    const e = /^line (\d+): (.*)$/s.exec(t);
    return e ? { line: Number(e[1]), text: e[2] } : { line: 0, text: t };
  });
}
function Io(s) {
  return [...s].length;
}
function Ir(s, t = []) {
  return [
    ...s.filter((e) => e.type === jr).map((e) => e.id),
    ...t.flatMap((e) => e.blocks.filter((n) => n.type === jr).map((n) => `${e.id}/${n.id}`))
  ];
}
const jr = "PY";
function Hr(s) {
  return s.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return typeof e == "string" && e.includes(`
`) ? { ...t, params: { ...t.params, code: e.split(`
`) } } : t;
  });
}
function ya(s) {
  return s.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return Array.isArray(e) && e.every((i) => typeof i == "string") ? { ...t, params: { ...t.params, code: e.join(`
`) } } : t;
  });
}
const up = /^(r|u|f|b|br|rb|fr|rf)$/i;
function eh(s, t) {
  let e = "", n = 0, i = "";
  const o = (a) => a.replace(/(^|[^\w.])([A-Za-z_]\w*)/g, (r, c, h) => c + t(h));
  for (; n < s.length; ) {
    const a = s[n];
    if (a === "#") {
      const h = s.indexOf(`
`, n), u = h < 0 ? s.length : h;
      e += s.slice(n, u), n = u;
      continue;
    }
    let r = "";
    if (/[A-Za-z_]/.test(a)) {
      let h = n + 1;
      for (; h < s.length && /\w/.test(s[h]); ) h++;
      const u = s.slice(n, h);
      if ((s[h] === '"' || s[h] === "'") && up.test(u))
        r = u, e += u, n = h;
      else {
        e += i === "." ? u : t(u), i = "a", n = h;
        continue;
      }
    }
    const c = s[n];
    if (c === '"' || c === "'") {
      const h = s.startsWith(c.repeat(3), n), u = h ? c.repeat(3) : c;
      let d = n + u.length;
      for (; d < s.length && !s.startsWith(u, d); ) {
        if (s[d] === "\\") d++;
        else if (!h && s[d] === `
`) break;
        d++;
      }
      d = Math.min(d + u.length, s.length);
      let p = s.slice(n, d);
      /f/i.test(r) && (p = p.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (m, v) => v === void 0 ? m : `{${o(v)}}`)), e += p, i = "a", n = d;
      continue;
    }
    e += a, /\s/.test(a) || (i = a), n++;
  }
  return e;
}
function nh(s) {
  const t = /* @__PURE__ */ new Set();
  return eh(s, (e) => (t.add(e), e)), t;
}
function pp(s, t, e) {
  return !t || t === e || nh(s).has(e) ? s : eh(s, (n) => n === t ? e : n);
}
const jo = "# inputs:", va = "# outputs:";
function fp(s) {
  const t = (n) => n.map((i) => `${i.name} (${i.type})`).join(", ") || "–", e = `${jo} ${t(s.in)}   outputs: ${t(s.out)}`;
  return e.length <= 88 ? [e] : [`${jo} ${t(s.in)}`, `${va} ${t(s.out)}`];
}
function sh(s, t, e = !1) {
  var o, a;
  const n = s.split(`
`);
  let i = 0;
  if ((o = n[0]) != null && o.startsWith(jo)) i = (a = n[1]) != null && a.startsWith(va) ? 2 : 1;
  else if (!e) return s;
  return [...fp(t), ...n.slice(i)].join(`
`);
}
const mp = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function gp(s, t, e, n) {
  var c;
  const i = sh(s, t, !0);
  if (e === "in") return i;
  const o = t.out.find((h) => h.name === n);
  if (!o || nh(s).has(n)) return i;
  const a = i.split(`
`), r = (c = a[1]) != null && c.startsWith(va) ? 2 : 1;
  return a.splice(r, 0, `${n} = ${mp[o.type]}`), a.join(`
`);
}
let Fs = null, Ws = null, Ur = null;
const yp = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, vp = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function bp(s) {
  const t = new s.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (e) => e !== null && yp.test(e),
    construct: (e) => vp.test(e),
    predicate: (e) => typeof e == "boolean",
    represent: { lowercase: (e) => e ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return s.CORE_SCHEMA.extend({ implicit: [t] });
}
function xp() {
  return Ur ?? (Ur = import("./yaac-js-yaml-D_GngZ8w.js").then((s) => wp(s.default ?? s))), Ur;
}
function wp(s) {
  Fs = s, Ws = s && bp(s);
}
function Ho(s) {
  return typeof s == "number" ? Number.isFinite(s) : Array.isArray(s) ? s.every(Ho) : s && typeof s == "object" ? Object.values(s).every(Ho) : !0;
}
function jn(s) {
  const t = s.trim();
  try {
    return { ok: !0, value: JSON.parse(t) };
  } catch {
    if (!Fs || !Ws) return { ok: !1 };
  }
  try {
    const e = Fs.load(t, { schema: Ws });
    return e !== null && typeof e == "object" && Ho(e) ? { ok: !0, value: e } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function mo(s) {
  return Fs && Ws && s && typeof s == "object" && !Array.isArray(s) && Object.keys(s).length ? Fs.dump(s, { flowLevel: 1, lineWidth: -1, schema: Ws }).trimEnd() : JSON.stringify(s);
}
function ba(s, t) {
  return s === t || (s === "INT" || s === "BOOL") && t === "REAL";
}
function Ee(s, t, e, n) {
  const i = s.block(t), o = i && Y(s.catalog, i);
  return n === "in" ? i && se(o, i.params)[e] : o == null ? void 0 : o.outputs[e];
}
function go(s, t, e, n) {
  const i = s.block(t);
  return Ze(i && Y(s.catalog, i), n, e);
}
function le(s) {
  return `${s.from[0]}.${s.from[1]}>${s.to[0]}.${s.to[1]}`;
}
function os(s) {
  return `${s[0]}.${s[1]}`;
}
function ih(s, t) {
  var e;
  return (e = s.plan.wires.find((n) => os(n.from) === t && n.x !== void 0)) == null ? void 0 : e.x;
}
function oh(s, t, e) {
  return s.plan.wires.find((n) => n.to[0] === t && n.to[1] === e);
}
function $p(s, t, e, n) {
  const i = /* @__PURE__ */ new Map();
  for (const r of s.plan.wires)
    r.delay || n && en(r, n) || (i.get(r.from[0]) ?? i.set(r.from[0], []).get(r.from[0])).push(r.to[0]);
  for (const [r, c] of Yp(s.plan)) (i.get(r) ?? i.set(r, []).get(r)).push(c);
  const o = /* @__PURE__ */ new Set(), a = [e];
  for (; a.length; ) {
    const r = a.pop();
    if (r === t) return !0;
    o.has(r) || (o.add(r), a.push(...i.get(r) ?? []));
  }
  return !1;
}
function oi(s, t, e, n) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [i, o] = t.dir === "out" ? [t, e] : [e, t], a = Ee(s, i.id, i.name, "out"), r = Ee(s, o.id, o.name, "in");
  if (!a || !r) return { ok: !1, reason: l("Unknown port") };
  const c = (m) => {
    var v, f, x;
    return !!((x = (f = s.catalog.get(((v = s.block(m.id)) == null ? void 0 : v.type) ?? "")) == null ? void 0 : f.stale) != null && x.includes(m.name));
  };
  if (c(i) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!ba(a, r)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a, b: r }) };
  const h = { from: [i.id, i.name], to: [o.id, o.name] }, u = oh(s, o.id, o.name), d = u && !(n && en(u, n)) ? u : void 0;
  if (d && en(d, h)) return { ok: !1, reason: l("Already connected") };
  $p(s, i.id, o.id, d ?? n) && (h.delay = !0);
  const p = ih(s, os(h.from));
  return p !== void 0 && (h.x = p), { ok: !0, wire: h, replaces: d };
}
class _e {
  constructor(t, e, n = l("Change wires")) {
    this.remove = t, this.add = e, this.label = n, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, n) => {
      this.remove.some((i) => en(i, e)) && this.removedAt.push({ index: n, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((n) => en(n, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((n) => en(n, e)));
    for (const { index: e, wire: n } of this.removedAt) t.plan.wires.splice(e, 0, n);
  }
}
class yo {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = l("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => os(e.from) === this.net);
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
class Es {
  constructor(t, e, n) {
    this.key = t, this.field = e, this.value = n, this.label = l("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => le(e) === this.key);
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
class kp {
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
class Be {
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
const Sp = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function qi(s) {
  return s === "TEXT" ? "" : s === "DATA" ? {} : s === "BOOL" ? !1 : 0;
}
function Mp(s) {
  return s === "BOOL" ? "bool" : s === "TEXT" ? "text" : s === "DATA" ? "json" : "number";
}
function _p(s, t, e) {
  var n;
  return e.kind === "entity" || s === "entity_id" ? { kind: "entity" } : (n = e.options) != null && n.length ? { kind: "choice" } : e.kind === "json" || t !== null && typeof t == "object" ? { kind: "json", type: "DATA" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null && e.kind === "bool" ? { kind: "optional", type: "BOOL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function ah(s, t) {
  const e = s.meta.entity_domains;
  return e != null && e.length ? e.includes(String(t.entity_id ?? "").trim().split(".")[0]) : !0;
}
function bi(s, t = {}) {
  const e = Object.values(s.inputs)[0] ?? "REAL", n = Object.entries(s.params).filter(([i]) => {
    var o;
    return !Sp.has(((o = s.meta[i]) == null ? void 0 : o.kind) ?? "");
  }).map(([i, o]) => {
    const a = s.meta[i] ?? {}, r = _p(i, o, a);
    return {
      key: i,
      ...r,
      type: r.kind === "optional" ? r.type ?? e : r.type,
      default: o,
      meta: a,
      desc: s.port_desc[i] ?? a.desc ?? "",
      input: !1
    };
  });
  for (const [i, o] of Object.entries(se(s, t)))
    n.push({
      key: i,
      kind: Mp(o),
      type: o,
      default: s.input_defaults[i] ?? qi(o),
      meta: s.meta[i] ?? {},
      desc: s.port_desc[i] ?? "",
      input: !0
    });
  return n;
}
function Jt(s) {
  const t = s.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function Fr(s, t) {
  let e;
  if (s.kind === "bool") e = !!t;
  else if (s.kind === "entity" || s.kind === "text" && s.type !== "TEXT") e = String(t).trim();
  else if (s.kind === "text") e = String(t);
  else if (s.kind === "json") {
    const n = String(t).trim();
    if (!n) return { ok: !0, value: void 0 };
    const i = jn(n);
    if (!i.ok) return { ok: !1, error: l("Not valid JSON or YAML") };
    if (e = i.value, JSON.stringify(e) === JSON.stringify(s.default)) return { ok: !0, value: void 0 };
  } else if (s.kind === "choice") {
    if (e = String(t), !s.meta.options.includes(e)) return { ok: !1, error: l("Invalid choice") };
  } else {
    const n = String(t).trim();
    if (s.kind === "optional" && !n) return { ok: !0, value: void 0 };
    if (s.kind === "optional" && s.type === "BOOL") e = n === "true" || n === "1";
    else {
      if (!n && s.kind === "number") return { ok: !0, value: void 0 };
      const i = Jt(n);
      if (i === null) return { ok: !1, error: l("Not a number") };
      if (s.meta.min !== void 0 && i < s.meta.min) return { ok: !1, error: l("At least {n}", { n: s.meta.min }) };
      if (s.meta.max !== void 0 && i > s.meta.max) return { ok: !1, error: l("At most {n}", { n: s.meta.max }) };
      e = i;
    }
  }
  return { ok: !0, value: e === s.default ? void 0 : e };
}
function yt(s) {
  return s == null ? "" : typeof s == "boolean" ? s ? "1" : "0" : typeof s == "number" ? String(Number(s.toPrecision(6))) : typeof s == "string" ? s : JSON.stringify(s);
}
function Ep(s, t, e) {
  const n = s.block(t), i = n && Y(s.catalog, n), o = n && se(i, n.params)[e];
  if (!n || !i || !o) return null;
  const a = Object.prototype.hasOwnProperty.call(n.params, e);
  return { value: a ? n.params[e] : i.input_defaults[e] ?? qi(o), explicit: a, type: o };
}
const Wr = 16;
function xa(s, t, e) {
  if (!t || t.box || t.category === "ref" || t.category === "jump" || s.type === on || s.type === xt) return [];
  const n = [];
  return Object.entries(se(t, s.params)).forEach(([i, o], a) => {
    var m;
    if (!e.has(i)) return;
    const r = Object.prototype.hasOwnProperty.call(s.params, i), c = r ? s.params[i] : t.input_defaults[i] ?? qi(o), h = o === "TEXT" ? JSON.stringify(c) : yt(c), u = h.length > Wr ? `${h.slice(0, Wr - 1)}…` : h, d = (m = s.neg) != null && m.includes(i) ? -11 : -7, p = u.length * 6 + 6;
    n.push({ name: i, type: o, explicit: r, full: h, text: u, x: d - p, y: ce + a * Ct + Ct / 2 - 7, w: p, h: 14 });
  }), n;
}
function Ap(s, t, e) {
  return Math.max(0, ...xa(s, t, e).map((n) => -n.x));
}
class Ds {
  constructor(t, e) {
    this.id = t, this.patch = e, this.label = l("Properties"), this.before = {};
  }
  apply(t, e) {
    const n = t.block(this.id);
    n && (e.params && (n.params = structuredClone(e.params)), e.comment !== void 0 && (e.comment ? n.comment = e.comment : delete n.comment), e.neg && (e.neg.length ? n.neg = [...e.neg] : delete n.neg), e.expose && (Object.keys(e.expose).length ? n.expose = structuredClone(e.expose) : delete n.expose), e.hand && (Object.keys(e.hand).length ? n.hand = structuredClone(e.hand) : delete n.hand), e.retain !== void 0 && (e.retain ? delete n.retain : n.retain = !1), e.tparams && (Object.keys(e.tparams).length ? n.tparams = structuredClone(e.tparams) : delete n.tparams));
  }
  do(t) {
    const e = t.block(this.id);
    e && (this.before = {}, this.patch.params && (this.before.params = structuredClone(e.params)), this.patch.comment !== void 0 && (this.before.comment = e.comment ?? ""), this.patch.neg && (this.before.neg = [...e.neg ?? []]), this.patch.expose && (this.before.expose = structuredClone(e.expose ?? {})), this.patch.hand && (this.before.hand = structuredClone(e.hand ?? {})), this.patch.retain !== void 0 && (this.before.retain = e.retain !== !1), this.patch.tparams && (this.before.tparams = structuredClone(e.tparams ?? {})), this.apply(t, this.patch));
  }
  undo(t) {
    this.apply(t, this.before);
  }
}
function Op(s, t, e, n) {
  const i = s.block(t);
  if (!i) return null;
  const o = { ...i.params };
  n === void 0 ? delete o[e] : o[e] = n;
  const a = new Ds(t, { params: o });
  return a.label = l("Constant"), a;
}
function Tp(s, t, e) {
  const n = s.block(t), i = n && Y(s.catalog, n), o = i == null ? void 0 : i.variadic;
  if (!n || !i || !o || e < o.min || e > o.max || e === Ti(i, n.params)) return null;
  const a = new Set(Object.keys(se(i, { [Cn]: e }))), r = (d) => d in i.inputs && !a.has(d), c = Object.fromEntries(Object.entries(n.params).filter(([d]) => !r(d)));
  e === o.min ? delete c[Cn] : c[Cn] = e;
  const h = [], u = s.plan.wires.filter((d) => d.to[0] === t && r(d.to[1]));
  return u.length && h.push(new _e(u, [])), h.push(new Ds(t, { params: c, neg: (n.neg ?? []).filter((d) => !r(d)) })), new Be(h, e > Ti(i, n.params) ? l("Add input") : l("Remove input"));
}
class Pp {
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
function Vr(s) {
  const t = {};
  return s.name.trim() || (t.name = l("Name missing")), s.mode !== "event" && s.mode !== "cycle" && (t.mode = l("Unknown mode")), (!Number.isInteger(s.cycle_ms) || s.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function rh(s, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  if (lh(t)) return !String(s.params.service ?? "").includes(".");
  const e = s.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function lh(s) {
  return !!s && s.inputs.IN === "DATA" && "service" in s.params && "entity_id" in s.params;
}
function Cp(s, t) {
  return s.filter((e) => rh(e, Y(t, e))).length;
}
const mn = "USER:", Np = "user", zp = "#5c6bc0";
function ee(s) {
  return s.startsWith(mn);
}
function ln(s) {
  return mn + s;
}
function Bp(s) {
  if (s.ports) return s.ports;
  const t = new Map(s.blocks.map((n) => [n.id, n])), e = (n) => {
    const i = t.get(n), o = i == null ? void 0 : i.type.slice(i.type.lastIndexOf("_") + 1), a = o === "BOOL" || o === "TEXT" || o === "DATA" ? o : "REAL";
    return { id: n, label: String((i == null ? void 0 : i.params.name) ?? n), type: a };
  };
  return { inputs: s.inputs.map(e), outputs: s.outputs.map(e) };
}
const Rp = "@";
function Dp(s) {
  return s.blocks.flatMap(
    (t) => Object.entries(t.tparams ?? {}).map(([e, n]) => ({ id: `${Rp}${t.id}.${e}`, block: t.id, param: e, label: n.trim() || e }))
  );
}
function Lp(s, t) {
  const e = { params: {}, meta: {}, port_desc: {}, labels: {} }, n = new Map(s.blocks.map((i) => [i.id, i]));
  for (const i of Dp(s)) {
    const o = n.get(i.block), a = o && (t == null ? void 0 : t.get(o.type)), r = o == null ? void 0 : o.params[i.param];
    e.params[i.id] = r !== void 0 ? r : (a == null ? void 0 : a.params[i.param]) ?? null, e.labels[i.id] = i.label;
    const c = a == null ? void 0 : a.meta[i.param];
    c && (e.meta[i.id] = { ...c });
    const h = a == null ? void 0 : a.port_desc[i.param];
    h && (e.port_desc[i.id] = h);
  }
  return e;
}
function Kr(s, t) {
  const { inputs: e, outputs: n } = Bp(s), i = t ? Ip(s, e, n, t) : void 0, o = new Map(s.blocks.map((h) => [h.id, h])), a = (h) => {
    var d;
    const u = (d = o.get(h.id)) == null ? void 0 : d.params.IN;
    return u ?? qi(h.type);
  }, r = Lp(s, t), c = { ...Object.fromEntries([...e, ...n].map((h) => [h.id, h.label])), ...r.labels };
  return {
    type: ln(s.id),
    category: Np,
    symbol: s.name || s.id,
    color: zp,
    doc: "",
    title: s.name || s.id,
    desc: s.desc ?? "",
    port_desc: r.port_desc,
    labels: c,
    inputs: Object.fromEntries(e.map((h) => [h.id, h.type])),
    outputs: Object.fromEntries(n.map((h) => [h.id, h.type])),
    params: r.params,
    input_defaults: Object.fromEntries(e.map((h) => [h.id, a(h)])),
    meta: r.meta,
    ...i ? { bundles: i } : {}
  };
}
function Ip(s, t, e, n) {
  const i = new Map(s.blocks.map((c) => [c.id, c])), o = (c, h, u) => {
    var p, m, v;
    const d = i.get(c);
    return !!(d && ((v = (m = (p = n.get(d.type)) == null ? void 0 : p.bundles) == null ? void 0 : m[h]) != null && v.includes(u)));
  }, a = t.filter((c) => c.type === "DATA" && s.wires.some((h) => h.from[0] === c.id && o(h.to[0], "in", h.to[1]))).map((c) => c.id), r = e.filter((c) => c.type === "DATA" && s.wires.some((h) => h.to[0] === c.id && o(h.from[0], "out", h.from[1]))).map((c) => c.id);
  if (!(!a.length && !r.length))
    return { ...a.length ? { in: a } : {}, ...r.length ? { out: r } : {} };
}
function jp(s, t) {
  const e = new Map(s.map((n) => [n.type, n]));
  for (const n of t) e.set(ln(n.id), Kr(n, e));
  return [...s.filter((n) => !ee(n.type)), ...t.map((n) => Kr(n, e))];
}
function ch(s) {
  if (!ee(s.type)) return s.symbol;
  const t = s.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((n) => n[0]).join("") : t[0] ?? s.symbol).slice(0, 3).toUpperCase();
}
function Hp(s, t, e) {
  var c, h;
  const n = new Set(t.blocks.filter((u) => u.type === s.type).map((u) => u.id));
  if (!n.size) return s;
  const i = (u, d, p) => {
    const m = Y(e, t.blocks.find((v) => v.id === u));
    return (p === "in" ? m == null ? void 0 : m.inputs[d] : m == null ? void 0 : m.outputs[d]) ?? "REAL";
  }, o = {}, a = {};
  for (const u of t.wires)
    n.has(u.to[0]) && !(u.to[1] in s.inputs) && (o[c = u.to[1]] ?? (o[c] = i(u.from[0], u.from[1], "out"))), n.has(u.from[0]) && !(u.from[1] in s.outputs) && (a[h = u.from[1]] ?? (a[h] = i(u.to[0], u.to[1], "in")));
  const r = [...Object.keys(o), ...Object.keys(a)];
  return r.length ? { ...s, inputs: { ...s.inputs, ...o }, outputs: { ...s.outputs, ...a }, stale: r } : s;
}
const Vs = "NET_WEBHOOK";
function hh(s = (t) => crypto.getRandomValues(t)) {
  return Array.from(s(new Uint8Array(16)), (t) => t.toString(16).padStart(2, "0")).join("");
}
function Up(s, t) {
  return `${t.replace(/\/+$/, "")}/api/webhook/${encodeURIComponent(s)}`;
}
function Fp(s, t = hh) {
  for (const e of s) e.type === Vs && (e.params = { ...e.params, webhook_id: t() });
}
function Wp(s, t) {
  var i;
  if (!t) return 0;
  const e = new Map(t.blocks.filter((o) => o.type === Vs).map((o) => {
    var a;
    return [o.id, (a = o.params) == null ? void 0 : a.webhook_id];
  }));
  let n = 0;
  for (const o of s.blocks) {
    const a = e.get(o.id);
    o.type !== Vs || (i = o.params) != null && i.webhook_id || typeof a != "string" || !a || (o.params = { ...o.params, webhook_id: a }, n++);
  }
  return n;
}
function wn(s) {
  return new Map(s.map((t) => [t.type, t]));
}
class Vp {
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
    const n = ee(t) ? t.slice(mn.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), i = /* @__PURE__ */ new Set([...this.plan.blocks.map((a) => a.id), ...e]);
    let o = 1;
    for (; i.has(`${n}${o}`); ) o++;
    return `${n}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, n, i) {
    const o = this.catalog.get(t);
    if (!o) throw new Error(`unknown block type ${t}`);
    const a = o.code ? structuredClone(o.params) : {};
    return t === Vs && (a.webhook_id = hh()), { id: this.newId(t, i), type: t, x: e, y: n, params: a };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => {
      const n = he(e, Y(this.catalog, e));
      return e.type === xt ? pa(t, n) : fa(t, n);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((r) => t.has(r.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let n = 1 / 0, i = 1 / 0, o = -1 / 0, a = -1 / 0;
    for (const r of e) {
      const c = he(r, Y(this.catalog, r));
      n = Math.min(n, c.x), i = Math.min(i, c.y), o = Math.max(o, c.x + c.w), a = Math.max(a, c.y + c.h);
    }
    return { x: n, y: i, w: o - n, h: a - i };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const Kp = /^[A-Za-z0-9_]+$/;
function dh(s, t, e) {
  return Kp.test(e) ? e !== t && s.block(e) ? l("Block id already used") : null : l("Only letters, digits and _");
}
class qp {
  constructor(t, e) {
    this.from = t, this.to = e, this.label = l("Rename block");
  }
  swap(t, e, n) {
    var a;
    const i = t.block(e);
    if (!i) return;
    i.id = n;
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
class Ks {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = l("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((n) => n.id));
    t.plan.blocks = t.plan.blocks.filter((n) => !e.has(n.id)), t.plan.wires = t.plan.wires.filter((n) => !this.wires.some((i) => en(i, n)));
  }
}
class wa {
  constructor(t) {
    this.ids = t, this.label = l("Delete blocks"), this.removed = [], this.removedWires = [];
  }
  do(t) {
    const e = new Set(this.ids);
    this.removed = [], this.removedWires = [], t.plan.blocks.forEach((n, i) => e.has(n.id) && this.removed.push({ index: i, block: n })), t.plan.wires.forEach(
      (n, i) => (e.has(n.from[0]) || e.has(n.to[0])) && this.removedWires.push({ index: i, wire: n })
    ), t.plan.blocks = t.plan.blocks.filter((n) => !e.has(n.id)), t.plan.wires = t.plan.wires.filter((n) => !e.has(n.from[0]) && !e.has(n.to[0]));
  }
  undo(t) {
    for (const { index: e, block: n } of this.removed) t.plan.blocks.splice(e, 0, n);
    for (const { index: e, wire: n } of this.removedWires) t.plan.wires.splice(e, 0, n);
  }
}
class Ri {
  constructor(t, e, n) {
    this.ids = t, this.dx = e, this.dy = n, this.label = l("Move");
  }
  shift(t, e, n) {
    const i = new Set(this.ids);
    for (const o of t.plan.blocks)
      i.has(o.id) && (o.x += e, o.y += n);
  }
  do(t) {
    this.shift(t, this.dx, this.dy);
  }
  undo(t) {
    this.shift(t, -this.dx, -this.dy);
  }
}
function en(s, t) {
  return s.from[0] === t.from[0] && s.from[1] === t.from[1] && s.to[0] === t.to[0] && s.to[1] === t.to[1];
}
class Gp {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const n = new ud(e);
      this.steps.set(n, e), this.done.push(n);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model), e && this.steps.set(t, { label: t.label, d: dd(e, this.model.plan), h: pc(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
      e.map((i) => this.steps.get(i)),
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
    return this.done.at(-1) instanceof Ri;
  }
  /** The next redo step is a move of blocks. */
  get canRedoMove() {
    return this.undone.at(-1) instanceof Ri;
  }
  /** True when there are changes since the last ``markSaved``. */
  get dirty() {
    return this.done.at(-1) !== this.savedAt;
  }
  markSaved() {
    this.savedAt = this.done.at(-1), this.savedRev = this.model.plan.rev, this.flush();
  }
}
const Jp = /^JUMP_(IN|OUT)_(REAL|BOOL|TEXT|DATA)$/, cn = (s) => Jp.test(s), hn = (s) => s.startsWith("JUMP_OUT_"), Di = (s) => s.startsWith("JUMP_IN_"), Rt = (s) => String(s.params.name ?? "").trim();
function Xp(s) {
  return s === "BOOL" || s === "TEXT" || s === "DATA" ? s : "REAL";
}
function Zp(s) {
  const t = s.blocks.filter((n) => hn(n.type)).map(Rt), e = s.blocks.filter((n) => cn(n.type)).map(Rt);
  return [.../* @__PURE__ */ new Set([...t.sort((n, i) => n.localeCompare(i)), ...e])].filter(Boolean);
}
function $a(s, t) {
  const e = s.blocks.find((i) => i.id === t);
  if (!e || !cn(e.type) || !Rt(e)) return [];
  const n = hn(e.type) ? Di : hn;
  return s.blocks.filter((i) => i.id !== t && n(i.type) && Rt(i) === Rt(e));
}
function Yp(s) {
  const t = /* @__PURE__ */ new Map();
  for (const e of s.blocks) hn(e.type) && Rt(e) && !t.has(Rt(e)) && t.set(Rt(e), e.id);
  return s.blocks.filter((e) => Di(e.type) && t.has(Rt(e))).map((e) => [t.get(Rt(e)), e.id]);
}
function Qp(s, t, e = /* @__PURE__ */ new Set()) {
  const n = /* @__PURE__ */ new Set([...s.blocks.filter((a) => cn(a.type)).map(Rt), ...e]), i = t.toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "") || "mark";
  if (!n.has(i)) return i;
  let o = 2;
  for (; n.has(`${i}_${o}`); ) o++;
  return `${i}_${o}`;
}
const qr = (s, t, e, n) => {
  const i = s.block(t);
  return i && St(i, Y(s.catalog, i)).find((o) => o.name === e && o.dir === n);
}, tf = (s, t, e, n) => {
  const i = s.block(t), o = i && Y(s.catalog, i);
  return n === "out" ? o == null ? void 0 : o.outputs[e] : o == null ? void 0 : o.inputs[e];
};
function Gr(s, t, e) {
  if (!t.length) return null;
  const n = [], i = [], o = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map();
  for (const c of s.plan.wires) {
    const h = s.block(c.to[0]);
    h && hn(h.type) && Rt(h) && r.set(`${c.from[0]}.${c.from[1]}`, Rt(h));
  }
  for (const c of t) {
    const h = Xp(tf(s, c.from[0], c.from[1], "out")), u = `${c.from[0]}.${c.from[1]}`;
    let d = r.get(u);
    if (!d) {
      d = Qp(s.plan, `${c.from[0]}_${c.from[1]}`, a), a.add(d), r.set(u, d);
      const x = qr(s, c.from[0], c.from[1], "out"), g = s.createBlock(`JUMP_OUT_${h}`, 0, 0, o);
      o.add(g.id), g.params = { name: d }, g.x = ((x == null ? void 0 : x.x) ?? 0) + 2 * P, g.y = ((x == null ? void 0 : x.y) ?? Ct) - Ct;
      const b = e(c.from[0]);
      b && (g.sheet = b), n.push(g), i.push({ from: [c.from[0], c.from[1]], to: [g.id, "IN"] });
    }
    const p = qr(s, c.to[0], c.to[1], "in"), m = s.createBlock(`JUMP_IN_${h}`, 0, 0, o);
    o.add(m.id), m.params = { name: d };
    const v = s.catalog.get(m.type);
    m.x = ((p == null ? void 0 : p.x) ?? 0) - (v ? Ht(v).w : 60) - 2 * P, m.y = ((p == null ? void 0 : p.y) ?? Ct) - Ct;
    const f = e(c.to[0]);
    f && (m.sheet = f), n.push(m), i.push({ from: [m.id, "OUT"], to: [c.to[0], c.to[1]], ...c.delay ? { delay: !0 } : {} });
  }
  return new Be([new _e(t, []), new Ks(n, i)], l("Replace with jump mark"));
}
function ef(s, t) {
  const e = (f) => Pt(s.plan, f), n = s.block(t);
  if (!n || !cn(n.type)) return l("Not a jump mark");
  const i = Rt(n), o = hn(n.type) ? n : s.plan.blocks.find((f) => hn(f.type) && Rt(f) === i), a = o && s.plan.wires.find((f) => f.to[0] === o.id && f.to[1] === "IN");
  if (!o || !a) return l("The jump mark has no wired source");
  const r = s.block(a.from[0]), c = e(r ?? o), h = s.plan.blocks.filter((f) => Di(f.type) && Rt(f) === i), u = h.filter((f) => e(f) === c), d = Di(n.type) ? u.filter((f) => f.id === n.id) : u;
  if (!d.length) return l("The targets are on other sheets: move them to the sheet of the source first");
  const p = new Set(d.map((f) => f.id)), m = s.plan.wires.filter((f) => p.has(f.from[0])).map((f) => ({ from: [a.from[0], a.from[1]], to: [f.to[0], f.to[1]], ...f.delay || a.delay ? { delay: !0 } : {} })), v = [...p];
  return h.length === d.length && v.push(o.id), new Be([new wa(v), new _e([], m)], l("Wire jump mark"));
}
function nf(s) {
  const t = /* @__PURE__ */ new Map(), e = te(s), n = (i) => {
    var a;
    const o = Pt(s, i);
    return ((a = e.find((r) => r.id === o)) == null ? void 0 : a.name) || o;
  };
  for (const i of s.blocks) {
    if (!cn(i.type)) continue;
    const o = $a(s, i.id), a = hn(i.type), r = a ? "→" : "←", c = (u) => Pt(s, u) === Pt(s, i);
    let h;
    if (!Rt(i)) h = l("no name");
    else if (!o.length) h = l(a ? "→ (unused)" : "← no source!");
    else if (a && o.length > 1) h = l("{arrow} {n} targets", { arrow: r, n: o.length });
    else if (!a && o.length > 1) h = l("← {n} senders", { n: o.length });
    else if (!c(o[0])) h = `${r} ${n(o[0])}`;
    else if (a) h = `${r} ${o[0].id}`;
    else {
      const u = s.wires.find((d) => d.to[0] === o[0].id && d.to[1] === "IN");
      h = `${r} ${u ? u.from[0] : o[0].id}`;
    }
    t.set(i.id, { label: h, ok: !!Rt(i) && (a || o.length === 1), targets: o });
  }
  return t;
}
function sf(s, t, e) {
  const n = te(s);
  return $a(s, t).map((i) => {
    var a;
    const o = Pt(s, i);
    return { label: `${((a = n.find((r) => r.id === o)) == null ? void 0 : a.name) || o} / ${i.id}`, plan_id: s.id, sheet: o, block_id: i.id, current: o === e };
  }).sort((i, o) => Number(o.current) - Number(i.current) || i.label.localeCompare(o.label, void 0, { numeric: !0 }));
}
function of(s, t) {
  const e = /* @__PURE__ */ new Set();
  for (const n of t) for (const i of $a(s, n)) e.add(i.id);
  return e;
}
function af(s) {
  let t = 0;
  for (const e of s) t = (t * 31 + e.charCodeAt(0)) % 360;
  return t;
}
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const rf = {}, Gn = ca(class extends ha {
  constructor() {
    super(...arguments), this.ot = rf;
  }
  render(s, t) {
    return t();
  }
  update(s, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((n, i) => n === this.ot[i])) return Le;
    } else if (this.ot === t) return Le;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Jr = (s, t, e) => {
  const n = /* @__PURE__ */ new Map();
  for (let i = t; i <= e; i++) n.set(s[i], i);
  return n;
}, vo = ca(class extends ha {
  constructor(s) {
    if (super(s), s.type !== Id.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(s, t, e) {
    let n;
    e === void 0 ? e = t : t !== void 0 && (n = t);
    const i = [], o = [];
    let a = 0;
    for (const r of s) i[a] = n ? n(r, a) : a, o[a] = e(r, a), a++;
    return { values: o, keys: i };
  }
  render(s, t, e) {
    return this.dt(s, t, e).values;
  }
  update(s, [t, e, n]) {
    const i = Ud(s), { values: o, keys: a } = this.dt(t, e, n);
    if (!Array.isArray(i)) return this.ut = a, o;
    const r = this.ut ?? (this.ut = []), c = [];
    let h, u, d = 0, p = i.length - 1, m = 0, v = o.length - 1;
    for (; d <= p && m <= v; ) if (i[d] === null) d++;
    else if (i[p] === null) p--;
    else if (r[d] === a[m]) c[m] = xn(i[d], o[m]), d++, m++;
    else if (r[p] === a[v]) c[v] = xn(i[p], o[v]), p--, v--;
    else if (r[d] === a[v]) c[v] = xn(i[d], o[v]), _s(s, c[v + 1], i[d]), d++, v--;
    else if (r[p] === a[m]) c[m] = xn(i[p], o[m]), _s(s, i[d], i[p]), p--, m++;
    else if (h === void 0 && (h = Jr(a, m, v), u = Jr(r, d, p)), h.has(r[d])) if (h.has(r[p])) {
      const f = u.get(a[m]), x = f !== void 0 ? i[f] : null;
      if (x === null) {
        const g = _s(s, i[d]);
        xn(g, o[m]), c[m] = g;
      } else c[m] = xn(x, o[m]), _s(s, i[d], x), i[f] = null;
      m++;
    } else lo(i[p]), p--;
    else lo(i[d]), d++;
    for (; m <= v; ) {
      const f = _s(s, c[v + 1]);
      xn(f, o[m]), c[m++] = f;
    }
    for (; d <= p; ) {
      const f = i[d++];
      f !== null && lo(f);
    }
    return this.ut = a, xc(s, c), Le;
  }
});
function uh(s, t, e, n, i = 1, o = Ki(s)) {
  if (!o) return "";
  const a = t - tn * i / 2, r = e - is * i / 2;
  return D`<g class="glyph" transform="translate(${a} ${r}) scale(${i})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${n}">
    ${o.axes ? D`<path class="axes" d=${lu} stroke="currentColor" stroke-width=${0.9 / i} opacity="0.45"></path>` : ""}
    ${o.thin ? D`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / i} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${n} stroke-width=${1.6 / Math.sqrt(i)}></path>
  </g>`;
}
function lf(s, t = 26) {
  if (!Ki(s)) return "";
  const e = t * is / tn;
  return D`<svg width=${t} height=${e} viewBox="-1 -1 ${tn + 2} ${is + 2}" aria-hidden="true">
    ${uh(s, tn / 2, is / 2, "currentColor")}</svg>`;
}
function xi(s, t) {
  if (s.x0 === s.x1) return null;
  let e = s.y0 + (t - s.x0) * (s.y1 - s.y0) / (s.x1 - s.x0);
  return s.clamp && (e = Math.min(Math.max(e, Math.min(s.y0, s.y1)), Math.max(s.y0, s.y1))), e;
}
function cf(s, t) {
  let e = Math.min(s.x0, s.x1), n = Math.max(s.x0, s.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), n = Math.max(n, t));
  const i = n - e || Math.abs(e) || 1, o = e - i * 0.25, a = n + i * 0.25, r = [o, a, s.x0, s.x1].map((d) => xi(s, d)).filter((d) => d !== null);
  let c = Math.min(...r, s.y0, s.y1), h = Math.max(...r, s.y0, s.y1);
  const u = h - c || Math.abs(c) || 1;
  return c -= u * 0.1, h += u * 0.1, { xmin: o, xmax: a, ymin: c, ymax: h };
}
function qs(s, t, e = 5) {
  const n = (t - s) / e;
  if (!(n > 0) || !Number.isFinite(n)) return [s];
  const i = 10 ** Math.floor(Math.log10(n)), o = [1, 2, 2.5, 5, 10].map((r) => r * i).find((r) => r >= n), a = [];
  for (let r = Math.ceil(s / o) * o; r <= t + o * 1e-9; r += o) a.push(Math.round(r / o) * o);
  return a;
}
const Li = 2, Gs = 20;
function ka(s) {
  return s.replace(/\n/g, ";").split(";").map((t) => t.trim()).filter(Boolean).map((t) => {
    const e = t.indexOf(":");
    return e < 0 ? { x: t, y: "" } : { x: t.slice(0, e).trim(), y: t.slice(e + 1).trim() };
  });
}
function ph(s) {
  return s.map((t) => `${t.x.trim()}:${t.y.trim()}`).join("; ");
}
function Xe(s) {
  return Jt(s);
}
function En(s) {
  const t = /* @__PURE__ */ new Map();
  s.forEach((r, c) => {
    Xe(r.x) === null ? t.set(c, "x") : Xe(r.y) === null && t.set(c, "y");
  });
  const e = /* @__PURE__ */ new Map();
  s.forEach((r, c) => {
    const h = Xe(r.x);
    h === null || t.has(c) || (e.has(h) ? (t.set(c, "dup"), t.has(e.get(h)) || t.set(e.get(h), "dup")) : e.set(h, c));
  });
  let n = null;
  s.length < Li ? n = l("At least {n} points", { n: Li }) : s.length > Gs ? n = l("At most {n} points", { n: Gs }) : [...t.values()].some((r) => r === "x" || r === "y") ? n = l("Not a number") : t.size && (n = l("Each x value only once"));
  const i = s.map((r) => ({ x: Xe(r.x) ?? NaN, y: Xe(r.y) ?? NaN })), o = i.some((r, c) => c > 0 && r.x < i[c - 1].x);
  return { points: n ? null : [...i].sort((r, c) => r.x - c.x), problems: t, error: n, unsorted: o };
}
function An(s) {
  const t = (e) => Xe(e.x) ?? 1 / 0;
  return s.map((e, n) => ({ r: e, i: n })).sort((e, n) => t(e.r) - t(n.r) || e.i - n.i).map((e) => e.r);
}
function fh(s, t) {
  const e = ka(s), n = En(e);
  if (n.error) return { ok: !1, error: n.error };
  const i = n.unsorted ? ph(An(e)) : s.trim();
  return { ok: !0, value: i === t ? void 0 : i };
}
function Js(s, t, e = !1) {
  const n = s.length;
  if (!e && t <= s[0].x) return s[0].y;
  if (!e && t >= s[n - 1].x) return s[n - 1].y;
  let i = 1;
  for (; i < n - 1 && t > s[i].x; ) i++;
  const o = s[i - 1], a = s[i];
  return o.y + (a.y - o.y) * (t - o.x) / (a.x - o.x);
}
function Xr(s, t = !1, e) {
  let n = Math.min(...s.map((p) => p.x)), i = Math.max(...s.map((p) => p.x));
  e !== void 0 && Number.isFinite(e) && (n = Math.min(n, e), i = Math.max(i, e));
  const o = i - n || Math.abs(n) || 1, a = n - o * 0.08, r = i + o * 0.08, c = [...s.map((p) => p.y), Js(s, a, t), Js(s, r, t)];
  let h = Math.min(...c), u = Math.max(...c);
  const d = u - h || Math.abs(h) || 1;
  return h -= d * 0.1, u += d * 0.1, { xmin: a, xmax: r, ymin: h, ymax: u };
}
function Zr(s, t, e) {
  const n = qs(s, t, e);
  return n.length > 1 ? n[1] - n[0] : Math.abs(t - s) / e || 1;
}
function hf(s, t, e) {
  return {
    x: t.left + (e.x - s.xmin) / (s.xmax - s.xmin) * (t.w - t.left - t.right),
    y: t.top + (1 - (e.y - s.ymin) / (s.ymax - s.ymin)) * (t.h - t.top - t.bottom)
  };
}
function Yr(s, t, e, n) {
  return {
    x: s.xmin + (e - t.left) / (t.w - t.left - t.right) * (s.xmax - s.xmin),
    y: s.ymin + (1 - (n - t.top) / (t.h - t.top - t.bottom)) * (s.ymax - s.ymin)
  };
}
function ai(s) {
  return { x: Zr(s.xmin, s.xmax, 6) / 5, y: Zr(s.ymin, s.ymax, 5) / 5 };
}
function Ye(s, t) {
  if (!(t > 0)) return s;
  const e = Math.max(0, -Math.floor(Math.log10(t)) + 1);
  return Number((Math.round(s / t) * t).toFixed(Math.min(e, 10)));
}
function Qr(s, t, e, n, i) {
  var u, d;
  const o = i ? n.x : n.x / 100, a = i ? n.y : n.y / 100;
  let r = Ye(e.x, o);
  const c = (u = s[t - 1]) == null ? void 0 : u.x, h = (d = s[t + 1]) == null ? void 0 : d.x;
  return c !== void 0 && r <= c && (r = Ye(c + o, o)), h !== void 0 && r >= h && (r = Ye(h - o, o)), (c !== void 0 && r <= c || h !== void 0 && r >= h) && (r = s[t].x), { x: r, y: Ye(e.y, a) };
}
function tl(s, t, e) {
  return s.map((n, i) => i === t ? { x: yt(e.x), y: yt(e.y) } : n);
}
function df(s, t = { x: 1, y: 1 }) {
  if (s.length >= Gs) return null;
  const n = En(s).points;
  if (!n) {
    const r = s.map((h) => Xe(h.x)).filter((h) => h !== null), c = r.length ? Math.max(...r) + 1 : 0;
    return [...s, { x: yt(c), y: s.length && s[s.length - 1].y || "0" }];
  }
  let i = 1;
  for (let r = 2; r < n.length; r++) n[r].x - n[r - 1].x > n[i].x - n[i - 1].x && (i = r);
  const o = Ye((n[i].x + n[i - 1].x) / 2, t.x / 100), a = Ye(Js(n, o), t.y / 100);
  return An([...s, { x: yt(o), y: yt(a) }]);
}
function uf(s, t) {
  return s.length >= Gs || s.some((e) => Xe(e.x) === t.x) ? null : An([...s, { x: yt(t.x), y: yt(t.y) }]);
}
function el(s, t) {
  return s.length <= Li ? s : s.filter((e, n) => n !== t);
}
function pf(s) {
  const t = En(ka(s)).points;
  if (!t) return null;
  const e = t[0].x, n = t[t.length - 1].x, i = t.map((u) => u.y), o = Math.min(...i), a = Math.max(...i), r = (u) => 4 + (u - e) / (n - e) * 18, c = (u) => a === o ? 8 : 13 - (u - o) / (a - o) * 10, h = (u) => Math.round(u * 10) / 10;
  return t.map((u, d) => `${d ? "L" : "M"}${h(r(u.x))} ${h(c(u.y))}`).join("");
}
const mh = "COLOR", Xs = "RGBWW", Sa = ["R", "G", "B"], ff = { R: "RO", G: "GO", B: "BO" }, mf = 255, gf = [207, 227, 255], yf = [255, 217, 160];
function vf(s) {
  const [t, e, n, i, o, a] = s, r = [t, e, n].map((c, h) => Math.min(255, c + i * gf[h] / 255 + o * yf[h] / 255) * (a / 100));
  return Zs(r);
}
const Ve = {
  type: mh,
  channels: Sa,
  outputs: ff,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (s) => Zs(s),
  label: (s) => Zs(s)
}, bf = {
  type: Xs,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: vf,
  label: (s) => `${s[5]} %`
}, xf = { [mh]: Ve, [Xs]: bf };
function nn(s) {
  return xf[s];
}
function wf(s) {
  return Bn(s, 255);
}
function Bn(s, t) {
  return typeof s != "number" || Number.isNaN(s) ? null : Math.round(Math.min(t, Math.max(0, s)));
}
function ti(s, t = Ve) {
  return t.max[s] ?? 255;
}
function Zs(s) {
  return `#${s.map((t) => (wf(t) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function Ma(s) {
  let t = s.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(t) && (t = t.replace(/./g, (e) => e + e)), /^[0-9a-f]{6}$/i.test(t) ? [0, 2, 4].map((e) => parseInt(t.slice(e, e + 2), 16)) : null;
}
function $f(s, t, e = /* @__PURE__ */ new Set(), n = Ve) {
  return n.channels.map((i) => {
    if (e.has(i)) return null;
    const o = i in s.params ? s.params[i] : (t == null ? void 0 : t.input_defaults[i]) ?? n.defaults[i];
    return Bn(o, ti(i, n));
  });
}
function kf(s, t = Ve) {
  return t.channels.map((e) => Bn(s(t.outputs[e]), ti(e, t)));
}
function gh(s, t) {
  return s.length === t.channels.length && s.every((e) => e !== null);
}
function Gi(s, t = Ve) {
  return gh(s, t) ? t.swatch(s) : null;
}
function _a(s, t = Ve) {
  return gh(s, t) ? t.label(s) : null;
}
function yh(s) {
  const t = s.slice(0, 3);
  return t.length === 3 && t.every((e) => e !== null) ? Zs(t) : null;
}
function vh(s) {
  const t = Ma(s);
  if (!t) return "#000";
  const [e, n, i] = t;
  return 0.299 * e + 0.587 * n + 0.114 * i > 150 ? "#000" : "#fff";
}
function bh(s) {
  const { h: t } = Ht(s), e = da(s), n = Math.round(tn * e.scale), i = Math.min(n, t - ce - 12);
  return { x: Math.round(e.x - n / 2), y: Math.round(e.y - i / 2), w: n, h: i };
}
function Sf(s, t = mf, e = 255) {
  const n = typeof s == "string" ? s.trim() : "";
  if (!n) return Bn(t, e);
  const i = Jt(n);
  return i === null ? null : Bn(i, e);
}
function Mf(s, t, e = {}, n = {}, i = Ve) {
  return i.channels.map((o) => {
    const a = ti(o, i);
    if (t.has(o)) return Bn(e[o], a);
    const r = n[o];
    return Sf(s[o], typeof r == "number" ? r : i.defaults[o], a);
  });
}
function Ea(s, t, e, n, i = Ve) {
  if (t.has(e)) return s;
  const o = Bn(n, ti(e, i));
  return o === null ? s : { ...s, [e]: String(o) };
}
function _f(s, t, e, n, i = Ve) {
  if (t.has(e)) return s;
  const o = Jt(n);
  return o === null ? { ...s, [e]: n } : Ea(s, t, e, o, i);
}
function nl(s, t, e) {
  const n = Ma(e);
  if (!n) return null;
  let i = s;
  return Sa.forEach((o, a) => i = Ea(i, t, o, n[a])), i;
}
const Vt = 8, Rn = 3.5;
function Ef(s, t) {
  const e = pf(String(s.params.POINTS ?? t.params.POINTS ?? ""));
  return e ? { axes: !0, main: e } : void 0;
}
function xh(s) {
  return `M0 ${ce}V${Vt}a${Vt} ${Vt} 0 0 1 ${Vt} -${Vt}H${s - Vt}a${Vt} ${Vt} 0 0 1 ${Vt} ${Vt}V${ce}Z`;
}
function Af(s, t, e) {
  const n = e - _c + 2, i = (o, a, r, c) => D`
    <g class="vbtn" data-inputs=${a} transform="translate(${o} ${n})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${r ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return D`${t < s.max ? i(5, t + 1, !0, l("Add input (max. {n})", { n: s.max })) : ""}${t > s.min ? i(t < s.max ? 19 : 5, t - 1, !1, l("Remove last input")) : ""}`;
}
function wh(s, t, e, n = !1, i = 0, o = 0, a = t) {
  const r = i + s.x, c = o + s.y;
  return D`<g class="swatch ${t ? "" : n ? "invalid" : "unknown"}">
    <title>${e}</title>
    <rect x=${r} y=${c} width=${s.w} height=${s.h} rx="4" style=${t ? `fill:${t}` : ""}></rect>
    ${t ? D`<text x=${r + s.w / 2} y=${c + s.h - 4} style="fill:${vh(t)}">${a ?? t}</text>` : n ? D`<path d="M${r + 4} ${c + 4}L${r + s.w - 4} ${c + s.h - 4}M${r + s.w - 4} ${c + 4}L${r + 4} ${c + s.h - 4}"></path>` : D`<text class="q" x=${r + s.w / 2} y=${c + s.h / 2 + 4}>?</text>`}
  </g>`;
}
function Of(s, t) {
  return t.type !== Xs ? l("Color {hex}", { hex: Gi(s, t) ?? "" }) : l("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: yh(s) ?? "",
    cw: s[3] ?? "",
    ww: s[4] ?? "",
    bri: s[5] ?? ""
  });
}
function Tf(s, t, e, n) {
  const i = new Set(n.channels.filter((c) => !e.has(c))), o = $f(s, t, i, n), a = Gi(o, n), r = a ? Of(o, n) : l("Color from wired inputs (shown online)");
  return wh(bh(t), a, r, !1, 0, 0, _a(o, n));
}
function Pf(s, t) {
  const { w: e, h: n } = Nc(s.params, s.comment), i = Ac(s.params), o = s.comment ? Pc(s.comment, e, i) : [l("Note – double-click to edit")], a = Oc(i), r = Tc(i);
  return D`
    <g class="block note ${t ? "selected" : ""} ${s.comment ? "" : "empty-note"}" data-id=${s.id} transform="translate(${s.x} ${s.y})">
      ${t ? D`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${n + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${n} rx="4"></rect>
      <text class="note-text" style=${i === 12 ? "" : `font-size:${i}px;font-weight:${i >= 16 ? 600 : 400}`}>${o.map((c, h) => D`<tspan x="10" y=${r + h * a}>${c}</tspan>`)}</text>
    </g>`;
}
function $h(s, t, e) {
  const { w: n, h: i } = e ?? Us(s.params), o = (s.comment ?? "").split(/\r?\n/)[0].trim();
  return D`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${s.id} data-type=${xt}
       transform="translate(${s.x} ${s.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${n} height=${i} rx="10"></rect>
      <rect class="frame-hit" width=${n} height=${i} rx="10"></rect>
      <rect class="frame-title-hit" width=${n} height=${Ec} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${kh(s.id, 10, 10, !1)}
      ${t ? D`<g class="frame-grip" data-frameresize=${s.id}><title>${l("Drag: resize")}</title>
            <rect x=${n - 14} y=${i - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${n - 10} ${i - 2} L${n - 2} ${i - 10} M${n - 5} ${i - 2} L${n - 2} ${i - 5}"></path></g>` : ""}
    </g>`;
}
function kh(s, t, e, n) {
  return D`<g class="collapse-btn" data-collapse=${s} transform="translate(${t} ${e})">
    <title>${l(n ? "Expand area" : "Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${n ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function Cf(s, t, e) {
  const n = t.box, { w: i, h: o } = n, a = t.symbol || l("Area"), r = (c) => {
    var p;
    const h = (c.dir === "in" ? t.inputs : t.outputs)[c.name], u = ((p = n.labels) == null ? void 0 : p[c.name]) ?? c.name, d = c.dir === "out";
    return D`
      <g class="port ${c.dir} ${h}" data-port=${c.name} data-dir=${c.dir}>
        <title>${u} (${h})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${Rn}></circle>
        <text x=${d ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${d ? "end" : "start"}>${u}</text>
      </g>`;
  };
  return D`
    <g class="block area ${e ? "selected" : ""}" data-id=${s.id} data-type=${xt} transform="translate(${s.x} ${s.y})">
      <title>${a} – ${l("collapsed area, double-click: edit")}</title>
      ${n.area ? D`<rect class="area-rest" width=${n.area.w} height=${n.area.h} rx="10"></rect>` : ""}
      ${e ? D`<rect class="halo" x="-4" y="-4" width=${i + 8} height=${o + 8} rx=${Vt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${i} height=${o} rx=${Vt}></rect>
      <rect class="body area-body" width=${i} height=${o} rx=${Vt}></rect>
      <path class="header" d=${xh(i)} fill=${t.color}></path>
      <text class="symbol" x=${i / 2 + 8} y="14.5">${a}</text>
      ${kh(s.id, 2, 2, !0)}
      ${n.ports.map(r)}
    </g>`;
}
function Nf(s, t, e, n) {
  const { w: i, h: o } = Ht(t, s.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = 16, h = a ? i - c - 4 : 4, u = `M${h} ${r - 9} L${h + c} ${r} L${h} ${r + 9} Z`, d = a ? `M0 ${r} H${h}` : `M${h + c} ${r} H${i}`, p = `M${h} ${r - 11} V${r + 11}`, [m, v] = Object.entries(a ? t.inputs : t.outputs)[0], f = a ? 0 : i, x = String(s.params.name ?? "") || "?";
  return D`
    <g class="block ref ${e ? "selected" : ""}" data-id=${s.id} transform="translate(${s.x} ${s.y})">
      <title>${t.title} (${s.type}) – ${s.id}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e ? D`<rect class="halo" x="-4" y="2" width=${i + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${i} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${d} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${p} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${u} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${a ? 0 : i} y=${r - 12} style="text-anchor:${a ? "start" : "end"}">${x}</text>
      ${n ? D`<g class="ref-jump ${n.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : i} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${n.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${v}" data-port=${m} data-dir=${a ? "in" : "out"}>
        <title>${m} (${v})</title>
        <circle class="hit" cx=${f} cy=${r} r="8"></circle>
        <circle class="dot" cx=${f} cy=${r} r=${Rn}></circle>
      </g>
    </g>`;
}
function zf(s, t, e, n) {
  const { w: i, h: o } = Ht(t, s.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = String(s.params.name ?? "").trim(), h = c ? `hsl(${af(c)} 55% 45%)` : t.color, u = 8, d = i - 8, p = 9, m = a ? `M${u} ${r - p} H${d - 8} L${d} ${r} L${d - 8} ${r + p} H${u} Z` : `M${u} ${r - p} H${d} V${r + p} H${u} L${u + 8} ${r} Z`, v = a ? `M0 ${r} H${u}` : `M${d} ${r} H${i}`, [f, x] = Object.entries(a ? t.inputs : t.outputs)[0], g = a ? 0 : i, b = c.length > 9 ? `${c.slice(0, 8)}…` : c || "?";
  return D`
    <g class="block ref jump ${e ? "selected" : ""} ${n != null && n.hot ? "hot" : ""}" data-id=${s.id} transform="translate(${s.x} ${s.y})">
      <title>${t.title} (${s.type}) – ${s.id}: ${c || "?"}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e || n != null && n.hot ? D`<rect class="halo" x="-4" y="2" width=${i + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${i} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${v} style="stroke:${h}"></path>
      <path class="body ref-body jump-body" d=${m} style="stroke:${h};fill:${h}"></path>
      <text class="jump-name" x=${(u + d) / 2 + (a ? -3 : 3)} y=${r + 4} style="text-anchor:middle;fill:#fff;font-size:10px">${b}</text>
      ${n ? D`<g class="ref-jump ${n.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : i} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${n.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${x}" data-port=${f} data-dir=${a ? "in" : "out"}>
        <title>${f} (${x})</title>
        <circle class="hit" cx=${g} cy=${r} r="8"></circle>
        <circle class="dot" cx=${g} cy=${r} r=${Rn}></circle>
      </g>
    </g>`;
}
function sl(s, t, e) {
  const n = Rn * 1.8;
  return e ? D`<rect class="dot" x=${s - n / 2} y=${t - n / 2} width=${n} height=${n} rx="1.5"></rect>` : D`<circle class="dot" cx=${s} cy=${t} r=${Rn}></circle>`;
}
function il(s, t, e, n = /* @__PURE__ */ new Set(), i) {
  var w;
  if (s.type === on) return Pf(s, e);
  if (s.type === xt) return $h(s, e);
  if ((t == null ? void 0 : t.category) === "ref") return Nf(s, t, e, i);
  if ((t == null ? void 0 : t.category) === "jump") return zf(s, t, e, i);
  if ((w = t == null ? void 0 : t.box) != null && w.collapsed) return Cf(s, t, e);
  const { w: o, h: a } = Ht(t, s.params), r = (t == null ? void 0 : t.color) ?? "#9e9e9e", c = Object.entries(se(t, s.params)), h = Object.entries((t == null ? void 0 : t.outputs) ?? {}), u = new Set(s.neg ?? []), d = rh(s, t), p = lh(t), m = d ? l(p ? "no action" : "no entity") : zc(s), v = l(p ? "No action set yet – double-click to set one" : "No entity chosen yet – double-click to pick one"), f = t ? `${t.title} (${s.type})
${t.desc}${d ? `
${v}` : ""}` : l("Unknown type {type}", { type: s.type }), x = ($) => ce + $ * Ct + Ct / 2, g = Bc(s.comment), b = a + (m ? 26 : 13);
  return D`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${d ? "noentity" : ""}" data-id=${s.id} data-type=${s.type}
       transform="translate(${s.x} ${s.y})">
      <title>${f}</title>
      ${e ? D`<rect class="halo" x="-4" y="-4" width=${o + 8} height=${a + 8} rx=${Vt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${o} height=${a} rx=${Vt}></rect>
      <rect class="body" width=${o} height=${a} rx=${Vt}></rect>
      <path class="header" d=${xh(o)} fill=${r}></path>
      <text class="symbol" x=${o / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? s.type}</text>
      ${t && nn(s.type) ? Tf(s, t, n, nn(s.type)) : ""}
      ${t && !nn(s.type) ? (() => {
    const $ = da(t);
    return uh(s.type, $.x, $.y, r, $.scale, s.type === "INTERP" ? Ef(s, t) : void 0);
  })() : ""}
      <text class="id" x="2" y="-5">${s.id}</text>
      ${t != null && t.variadic ? Af(t.variadic, Ti(t, s.params), a) : ""}
      ${m ? D`<text class="sub" x=${o / 2} y=${a + 13}>${m}</text>` : ""}
      ${g.length ? D`<text class="comment" x=${o / 2} y=${b}>${g.map(
    ($, E) => D`<tspan x=${o / 2} dy=${E ? 12 : 0}>${$}</tspan>`
  )}</text>` : ""}
      ${xa(s, t, n).map(
    ($) => D`<g class="const ${$.type} ${$.explicit ? "explicit" : ""}" data-const=${$.name}>
            <title>${l("Constant {name} = {value}", { name: Gt(t, $.name), value: $.full })}${$.explicit ? "" : ` (${l("default")})`}
${$.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${$.x} y=${$.y} width=${$.w} height=${$.h} rx="4"></rect>
            <text x=${$.x + $.w - 3} y=${$.y + 10.5} text-anchor="end">${$.text}</text>
          </g>`
  )}
      ${c.map(
    ([$, E], O) => {
      var B, S;
      return D`
          <g class="port in ${E} ${Nr(t, "in", $)} ${(B = t == null ? void 0 : t.stale) != null && B.includes($) ? "stale" : ""}" data-port=${$} data-dir="in">
            <title>${(S = t == null ? void 0 : t.stale) != null && S.includes($) ? `${$}: ${l("no longer in the block type – remove the wire")}` : `${_r(t, $, Ze(t, "in", $) ? l("DATA bundle") : E)}${E === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${x(O)} r="8"></circle>
            ${u.has($) ? D`<circle class="neg" cx=${-Rn - 1} cy=${x(O)} r=${Rn + 0.5}></circle>` : sl(0, x(O), Ze(t, "in", $))}
            <text x="8" y=${x(O) + 3.5}>${Gt(t, $)}</text>
          </g>`;
    }
  )}
      ${h.map(
    ([$, E], O) => {
      var B, S;
      return D`
          <g class="port out ${E} ${Nr(t, "out", $)} ${(B = t == null ? void 0 : t.stale) != null && B.includes($) ? "stale" : ""}" data-port=${$} data-dir="out">
            <title>${(S = t == null ? void 0 : t.stale) != null && S.includes($) ? `${$}: ${l("no longer in the block type – remove the wire")}` : _r(t, $, Ze(t, "out", $) ? l("DATA bundle") : E)}</title>
            <circle class="hit" cx=${o} cy=${x(O)} r="8"></circle>
            ${sl(o, x(O), Ze(t, "out", $))}
            <text x=${o - 8} y=${x(O) + 3.5} text-anchor="end">${Gt(t, $)}</text>
          </g>`;
    }
  )}
    </g>`;
}
class Bf {
  constructor() {
    this.last = null, this.paths = /* @__PURE__ */ new WeakMap();
  }
  of(t) {
    var r;
    if (((r = this.last) == null ? void 0 : r.layout) === t) return this.last.geo;
    const e = Wc(t.lines), n = t.lines.map((c, h) => ({ l: c, d: Cu(c.pts, e[h]), gap: Nu(c.pts, e[h]) })).filter((c) => c.d), i = new Set(t.junctions.map((c) => `${c.x},${c.y}`)), a = { paths: t.lines.map((c, h) => {
      const u = `${JSON.stringify(e[h])}|${c.pts.filter((m) => i.has(`${m.x},${m.y}`)).map((m) => `${m.x},${m.y}`).join(";")}`, d = this.paths.get(c.pts);
      if (d && d.sig === u) return d.d;
      const p = Vc(c.pts, void 0, e[h], void 0, i);
      return this.paths.set(c.pts, { sig: u, d: p }), p;
    }), bridges: n, gap: n.map((c) => c.gap).join("") };
    return this.last = { layout: t, geo: a }, a;
  }
}
const Rf = 8;
function Sh(s, t, e) {
  var n;
  return (n = Object.entries(se(s, t)).find(([, i]) => ba(e, i))) == null ? void 0 : n[0];
}
function Df(s, t, e) {
  const n = e.trim().toLowerCase(), i = (o) => !n || o.type.toLowerCase().startsWith(n) || o.symbol.toLowerCase() === n ? 0 : o.title.toLowerCase().startsWith(n) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(n) ? 2 : 3;
  return s.filter((o) => o.type !== on && o.type !== xt && Sh(o, o.params, t) !== void 0).map((o, a) => ({ e: o, r: i(o), i: a })).filter((o) => o.r < 3).sort((o, a) => o.r - a.r || o.i - a.i).slice(0, Rf).map((o) => o.e);
}
function Lf(s, t, e, n, i, o) {
  const a = St({ ...s, x: 0, y: 0 }, t).find((u) => u.dir === "in" && u.name === e), r = Math.ceil((n.x + 3 * P) / P) * P;
  let c = n.y - a.y;
  const h = (u) => !o.some((d) => r < d.x + d.w + ht && d.x < r + i.w + ht && u < d.y + d.h + 2 * ht && d.y < u + i.h + 2 * ht);
  for (let u = 0; u < 50 && !h(c); u++) c += P;
  return { x: r, y: c };
}
const If = 250, jf = 30;
class Hf {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (a) => t.deltaMode === 1 ? a * jf : t.deltaMode === 2 ? a * 400 : a, n = e(t.deltaX), i = e(t.deltaY), o = t.timeStamp - this.last > If;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: i } : t.shiftKey ? { kind: "pan", dx: -(n || i), dy: 0 } : (o && (this.mouse = Uf(t)), this.mouse ? { kind: "zoom", dy: i } : { kind: "pan", dx: -n, dy: -i });
  }
}
function Uf(s) {
  if (s.deltaMode !== 0) return !0;
  if (s.deltaX !== 0) return !1;
  const t = s.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(s.deltaY) && Math.abs(s.deltaY) >= 50;
}
const Uo = "BLINDS", Ys = 8, Mh = /^[A-Za-z][A-Za-z0-9]{0,19}$/, dn = (s) => s !== null && typeof s == "object" && !Array.isArray(s);
function Fo(s) {
  const t = s.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = jn(t);
  if (!e.ok || !Array.isArray(e.value)) return { ok: !1 };
  const n = [];
  for (const i of e.value) {
    if (!dn(i)) return { ok: !1 };
    const o = {
      name: typeof i.name == "string" ? i.name : "",
      window: typeof i.window == "number" ? i.window : 0,
      door: i.door === !0
    };
    dn(i.override) && Object.keys(i.override).length && (o.override = i.override), n.push(o);
  }
  return { ok: !0, rows: n };
}
function Ff(s) {
  return s.map((t) => {
    const e = { name: t.name, window: t.window, door: t.door };
    return t.override && Object.keys(t.override).length && (e.override = t.override), e;
  });
}
function _h(s) {
  if (!s.length) return [l("At least one blind is needed.")];
  const t = [];
  s.length > Ys && t.push(l("At most {n} blinds.", { n: Ys }));
  const e = /* @__PURE__ */ new Set();
  return s.forEach((n, i) => {
    const o = i + 1;
    Mh.test(n.name) ? e.has(n.name) ? t.push(l("Blind {n}: the name {name} is used twice.", { n: o, name: n.name })) : e.add(n.name) : t.push(l("Blind {n}: name with letters and digits, starting with a letter (up to 20).", { n: o })), (!Number.isInteger(n.window) || n.window < 0) && t.push(l("Blind {n}: window must be a whole number from 0.", { n: o }));
  }), t;
}
function Wf(s) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  return s.forEach((n, i) => {
    (!Mh.test(n.name) || e.has(n.name)) && t.add(i), e.add(n.name);
  }), t;
}
function Vf(s) {
  if (s.length >= Ys) return s;
  const t = new Set(s.map((n) => n.name));
  let e = "blind";
  for (let n = 2; t.has(e); n++) e = `blind${n}`;
  return [...s, { name: e, window: 1, door: !1 }];
}
function Kf(s, t) {
  return s.length > 1 ? s.filter((e, n) => n !== t) : s;
}
function ol(s, t, e) {
  const n = t + e;
  if (t < 0 || t >= s.length || n < 0 || n >= s.length) return s;
  const i = [...s];
  return [i[t], i[n]] = [i[n], i[t]], i;
}
function ri(s, t, e) {
  return s.map((n, i) => {
    if (i !== t) return n;
    const o = { ...n, ...e };
    return (!o.override || !Object.keys(o.override).length) && delete o.override, o;
  });
}
function qf(s) {
  const t = s.trim();
  if (!t) return { ok: !0, value: void 0 };
  const e = jn(t);
  return e.ok && dn(e.value) ? { ok: !0, value: Object.keys(e.value).length ? e.value : void 0 } : { ok: !1 };
}
function Gf(s) {
  const t = s.trim();
  return /^\d+$/.test(t) ? Number(t) : NaN;
}
const Qs = 8, al = 720;
function Eh(s) {
  const t = s.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = jn(t);
  if (!e.ok || !Array.isArray(e.value)) return { ok: !1 };
  const n = [];
  for (const i of e.value) {
    if (!dn(i)) return { ok: !1 };
    n.push({
      name: typeof i.name == "string" ? i.name : "",
      max_h: typeof i.max_h == "number" ? i.max_h : 0,
      set: dn(i.set) ? i.set : {}
    });
  }
  return { ok: !0, rows: n };
}
function Jf(s) {
  return s.map((t) => ({ name: t.name, max_h: t.max_h, set: t.set }));
}
function Ah(s, t, e) {
  var a;
  const n = s == null ? void 0 : s.fields[t];
  if (!s) return;
  if (!n) return l("{key} is not a setting of the blinds.", { key: t });
  if (typeof n.default == "boolean") return typeof e == "boolean" ? void 0 : l("{key}: true or false", { key: t });
  if ((a = n.options) != null && a.length) return typeof e == "string" && n.options.includes(e) ? void 0 : l("{key}: one of {list}", { key: t, list: n.options.join(", ") });
  if (typeof n.default == "string") return typeof e == "string" ? void 0 : l("{key}: a text", { key: t });
  if (e === null && n.default === null) return;
  const i = n.min ?? -1 / 0, o = n.max ?? 1 / 0;
  if (!(typeof e == "number" && Number.isFinite(e) && e >= i && e <= o))
    return l("{key}: a number from {lo} to {hi}", { key: t, lo: n.min ?? "-∞", hi: n.max ?? "∞" });
}
function Oh(s, t) {
  const e = [];
  s.length > Qs && e.push(l("At most {n} profiles.", { n: Qs }));
  const n = /* @__PURE__ */ new Set();
  return s.forEach((i, o) => {
    const a = o + 1;
    !i.name.trim() || i.name.length > 30 ? e.push(l("Profile {n}: a name of 1 to 30 characters.", { n: a })) : n.has(i.name) ? e.push(l("Profile {n}: the name {name} is used twice.", { n: a, name: i.name })) : n.add(i.name), (!Number.isFinite(i.max_h) || i.max_h < 0 || i.max_h > al) && e.push(l("Profile {n}: max_h from 0 to {max} hours (0 = unlimited).", { n: a, max: al }));
    for (const [r, c] of Object.entries(i.set)) {
      const h = Ah(t, r, c);
      h && e.push(l("Profile {n}: {problem}", { n: a, problem: h }));
    }
  }), e;
}
function Xf(s) {
  if (s.length >= Qs) return s;
  const t = new Set(s.map((n) => n.name));
  let e = "profile1";
  for (let n = 2; t.has(e); n++) e = `profile${n}`;
  return [...s, { name: e, max_h: 0, set: {} }];
}
function Zf(s, t) {
  return s.filter((e, n) => n !== t);
}
function rl(s, t, e) {
  const n = t + e;
  if (t < 0 || t >= s.length || n < 0 || n >= s.length) return s;
  const i = [...s];
  return [i[t], i[n]] = [i[n], i[t]], i;
}
function As(s, t, e) {
  return s.map((n, i) => i === t ? { ...n, ...e } : n);
}
function Yf(s, t) {
  var o;
  const n = Object.keys((t == null ? void 0 : t.fields) ?? {}).find((a) => !(a in s.set)) ?? "";
  if (!n) return s;
  const i = (o = t == null ? void 0 : t.fields[n]) == null ? void 0 : o.default;
  return { ...s, set: { ...s.set, [n]: i ?? 0 } };
}
function Qf(s, t) {
  const e = { ...s.set };
  return delete e[t], { ...s, set: e };
}
function tm(s, t, e) {
  const n = e.key ?? t;
  if (n !== t && n in s.set) return s;
  const i = {};
  for (const [o, a] of Object.entries(s.set))
    o === t ? i[n] = e.value !== void 0 ? e.value : a : i[o] = a;
  return { ...s, set: i };
}
function em(s, t, e) {
  var a;
  const n = s == null ? void 0 : s.fields[t], i = e.trim();
  if ((a = n == null ? void 0 : n.options) != null && a.length || typeof (n == null ? void 0 : n.default) == "string") return { ok: !0, value: e };
  if (i === "true" || i === "false") return { ok: !0, value: i === "true" };
  if (i === "null" || i === "") return { ok: !0, value: null };
  const o = Number(i);
  return Number.isFinite(o) ? { ok: !0, value: o } : { ok: !1 };
}
const Ii = [
  "title",
  "privacy",
  "wind",
  "wind_fail",
  "wind_hand",
  "ask_auto",
  "why_windy",
  "why_nodata",
  "why_door",
  "why_hand",
  "why_privacy",
  "why_privacy_eve",
  "why_privacy_hand",
  "why_hold_closed",
  "why_profile",
  "why_windy_hold",
  "why_tilted",
  "why_closed",
  "why_wind_hand",
  "why_night",
  "why_wait_off",
  "why_shade",
  "why_heat",
  "why_wait_on",
  "why_low",
  "why_away",
  "why_dull",
  "why_cool",
  "why_glass"
];
function Th(s) {
  const t = s.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = jn(t);
  if (!e.ok || !dn(e.value)) return { ok: !1 };
  const n = [];
  for (const [i, o] of Object.entries(e.value)) {
    if (typeof o != "string") return { ok: !1 };
    n.push({ key: i, value: o });
  }
  return { ok: !0, rows: n };
}
function nm(s) {
  return Object.fromEntries(s.map((t) => [t.key, t.value]));
}
function Ph(s) {
  const t = [], e = /* @__PURE__ */ new Set();
  for (const n of s)
    Ii.includes(n.key) ? e.has(n.key) && t.push(l("The text key {key} is used twice.", { key: n.key })) : t.push(l("Unknown text key {key}.", { key: n.key || "?" })), e.add(n.key);
  return t;
}
function sm(s) {
  const t = new Set(s.map((e) => e.key));
  return [...s, { key: Ii.find((e) => !t.has(e)) ?? "", value: "" }];
}
function im(s, t) {
  return s.filter((e, n) => n !== t);
}
function ll(s, t, e) {
  return s.map((n, i) => i === t ? { ...n, ...e } : n);
}
const cl = 64;
function om(s, t) {
  if (!dn(t)) return [];
  const e = [];
  if (Array.isArray(s))
    for (const i of s) dn(i) && typeof i.name == "string" && e.push(i.name);
  else e.push("blind");
  const n = [];
  for (const i of e) {
    const o = t[`why_${i}`];
    typeof o == "string" && o && n.push({ name: i, why: o });
  }
  return n;
}
function am(s, t) {
  const e = t ? `${s.name}: ${s.why}` : s.why;
  return e.length > cl ? `${e.slice(0, cl - 1)}…` : e;
}
const as = (s, t) => `${s}.${t}`;
function wi(s) {
  const t = Math.max(0, Math.ceil(s));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), n = Math.floor(t % 3600 / 60), i = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(n).padStart(2, "0")}:${i}` : `${n}:${i}`;
}
class Ji {
  constructor() {
    this.values = /* @__PURE__ */ new Map(), this.blocks = /* @__PURE__ */ new Map(), this.forces = /* @__PURE__ */ new Map(), this.hands = /* @__PURE__ */ new Map(), this.timers = /* @__PURE__ */ new Map(), this.errors = /* @__PURE__ */ new Map(), this.skew = 0, this.frozenNow = null, this.status = "", this.error = null, this.deleted = !1, this.load = null, this.version = 0;
  }
  apply(t) {
    var e, n, i, o, a, r;
    t.deleted && (this.deleted = !0), typeof t.status == "string" && (this.status = t.status), t.error !== void 0 && (this.error = t.error ?? null), t.load !== void 0 && (this.load = t.load ?? null);
    for (const [c, h] of Object.entries(t.values ?? {})) this.values.set(c, h);
    for (const [c, h] of Object.entries(t.blocks ?? {})) this.blocks.set(c, h);
    for (const [c, h] of Object.entries(t.forces ?? {})) this.forces.set(c, h);
    for (const c of ((e = t.removed) == null ? void 0 : e.values) ?? []) this.values.delete(c);
    for (const c of ((n = t.removed) == null ? void 0 : n.blocks) ?? []) this.blocks.delete(c);
    for (const c of ((i = t.removed) == null ? void 0 : i.forces) ?? []) this.forces.delete(c);
    for (const [c, h] of Object.entries(t.hands ?? {})) this.hands.set(c, h);
    for (const c of ((o = t.removed) == null ? void 0 : o.hands) ?? []) this.hands.delete(c);
    for (const [c, h] of Object.entries(t.timers ?? {})) this.timers.set(c, h);
    for (const c of ((a = t.removed) == null ? void 0 : a.timers) ?? []) this.timers.delete(c);
    for (const [c, h] of Object.entries(t.errors ?? {})) this.errors.set(c, h);
    for (const c of ((r = t.removed) == null ? void 0 : r.errors) ?? []) this.errors.delete(c);
    typeof t.now == "number" && (this.skew = t.now * 1e3 - Date.now()), this.version++;
  }
  value(t, e) {
    return this.values.get(as(t, e));
  }
  forced(t, e) {
    return this.forces.has(as(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(as(t, e)) && !this.forced(t, e);
  }
  /** Running timer of a block: seconds left (>= 0) and PT, or undefined. */
  timer(t, e = Date.now()) {
    const n = this.timers.get(t);
    if (!n) return;
    const i = this.frozenNow ?? (e + this.skew) / 1e3;
    return { left: Math.max(0, n.due - i), pt: n.pt };
  }
  blockStatus(t) {
    const e = this.blocks.get(t);
    return e === "ok" || e === "invalid" || e === "error" ? e : void 0;
  }
}
function On(s, t) {
  if (s == null) return "?";
  if (typeof s == "boolean") return s ? "1" : "0";
  if (typeof s == "number") {
    if (!Number.isFinite(s) || t === "INT" || Number.isInteger(s)) return String(s);
    const e = Math.abs(s), n = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(s.toFixed(n)));
  }
  return Ch(typeof s == "string" ? `"${s}"` : JSON.stringify(s), rm);
}
const rm = 24;
function Ch(s, t) {
  return s.length > t ? `${s.slice(0, t - 1)}…` : s;
}
function li(s) {
  return s === !0 ? "on" : s === !1 ? "off" : "";
}
function hl(s, t) {
  const e = s.trim().toLowerCase();
  if (t === "BOOL")
    return ["1", "true", "on", "an", "ein"].includes(e) ? !0 : ["0", "false", "aus", "off"].includes(e) ? !1 : null;
  if (t === "TEXT") return s;
  if (t === "DATA")
    try {
      return JSON.parse(s);
    } catch {
      return null;
    }
  if (!e) return null;
  const n = Number(e.replace(",", "."));
  return Number.isFinite(n) ? t === "INT" ? Math.round(n) : n : null;
}
function lm(s, t) {
  const e = typeof s == "boolean" ? Number(s) : typeof s == "number" ? s : Number(s);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function cm(s, t, e = []) {
  const n = `${t}/`, i = new Ji(), o = (r, c) => {
    for (const [h, u] of r) h.startsWith(n) && c.set(h.slice(n.length), u);
  };
  o(s.values, i.values), o(s.blocks, i.blocks), o(s.forces, i.forces), o(s.hands, i.hands), o(s.timers, i.timers), o(s.errors, i.errors);
  const a = ["error", "invalid", "ok"];
  for (const r of e) {
    for (const u of r.outputs)
      for (const d of [i.values, i.forces, i.hands]) {
        const p = d.get(as(`${r.id}/${u}`, "OUT"));
        p !== void 0 && !d.has(as(r.id, u)) && d.set(as(r.id, u), p);
      }
    let c;
    for (const [u, d] of i.blocks)
      !u.startsWith(`${r.id}/`) || !a.includes(d) || (!c || a.indexOf(d) < a.indexOf(c)) && (c = d);
    c && !i.blocks.has(r.id) && i.blocks.set(r.id, c);
    const h = [...i.errors].find(([u]) => u.startsWith(`${r.id}/`));
    h && !i.errors.has(r.id) && i.errors.set(r.id, h[1]);
  }
  return i.skew = s.skew, i.frozenNow = s.frozenNow, i.status = s.status, i.error = s.error, i.load = s.load, i.version = s.version, i;
}
const hm = {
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
  untangle: "M3 7h4l6 10h4M3 17h4l6-10h4M17 5h4v14h-4z",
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
function ct(s, t = 18) {
  return D`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${hm[s] ?? ""}></path></svg>`;
}
const dl = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], Nh = [5, 20, 60, 180], dm = 20;
function um(s) {
  const t = Number(s);
  return Nh.includes(t) ? t : dm;
}
function pm(s, t) {
  let e = 0, n = s.length - 1, i = -1;
  for (; e <= n; ) {
    const o = e + n >> 1;
    s[o][0] <= t ? (i = o, e = o + 1) : n = o - 1;
  }
  return i;
}
function fm(s, t) {
  if (!s) return;
  const e = pm(s, t);
  return e < 0 ? void 0 : s[e][1];
}
function ul(s, t) {
  const e = new Ji();
  for (const [n, i] of Object.entries(s.series)) {
    const o = fm(i, t);
    o !== void 0 && e.values.set(n, o);
  }
  for (const [n, i] of Object.entries(s.status)) e.blocks.set(n, i);
  return e.status = s.error && s.error_t !== null && t >= s.error_t ? "error" : "running", e.error = e.status === "error" ? s.error : null, e.version = Math.round(t), e;
}
function zh(s) {
  return !!(s != null && s.length) && s.every(([, t]) => t === null || typeof t == "number" || typeof t == "boolean");
}
function mm(s) {
  return !!(s != null && s.some(([, t]) => typeof t == "boolean")) && s.every(([, t]) => t === null || typeof t == "boolean");
}
const Aa = /^(IN_|REF_IN|FORECAST|PRICES$|NET_(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$)/, gm = /^(OUT_|NET_(?!(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$))/, ym = 6;
function vm(s, t) {
  const e = [];
  for (const n of s.blocks)
    if (Aa.test(n.type))
      for (const i of Object.keys(t.series)) i.startsWith(`${n.id}.`) && e.push(i);
  for (const n of s.blocks) gm.test(n.type) && e.push(`${n.id}.IN`);
  return e.filter((n) => zh(t.series[n])).slice(0, ym);
}
function bm(s, t, e, n) {
  if (n === "in") {
    const i = s.wires.find((o) => o.to[0] === t && o.to[1] === e);
    if (i) return `${i.from[0]}.${i.from[1]}`;
  }
  return `${t}.${e}`;
}
function xm(s, t) {
  return s.includes(t) ? s.filter((e) => e !== t) : [...s, t];
}
function wm(s, t) {
  const e = /* @__PURE__ */ new Set([s.t0, s.t1]);
  for (const o of t) for (const [a] of s.series[o] ?? []) a >= s.t0 && a <= s.t1 && e.add(a);
  const n = [...e].sort((o, a) => o - a), i = t.map((o) => {
    const a = s.series[o] ?? [], r = [];
    let c = -1;
    for (const h of n) {
      for (; c + 1 < a.length && a[c + 1][0] <= h; ) c++;
      const u = c < 0 ? null : a[c][1];
      r.push(typeof u == "boolean" ? Number(u) : typeof u == "number" && Number.isFinite(u) ? u : null);
    }
    return r;
  });
  return { x: n, ys: i, bool: t.map((o) => mm(s.series[o])) };
}
function $m(s, t, e) {
  const n = (a) => new Date(a * 1e3), i = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return t > 2 * 86400 ? s.map((a) => o.format(n(a))) : s.map((a, r) => {
    const c = n(a), h = c.getHours() === 0 && c.getMinutes() === 0;
    return r === 0 || h ? `${i.format(c)}
${o.format(c)}` : i.format(c);
  });
}
function km(s, t) {
  var e, n;
  return ((e = s.write_counts) == null ? void 0 : e[t]) ?? ((n = s.writes[t]) == null ? void 0 : n.length) ?? 0;
}
const Sm = ["constant", "step", "ramp", "sine", "pulse"], Mm = ["constant", "step", "pulse"], Bh = 86400, rs = 31 * Bh, bo = 1e-6, Dn = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: Bh, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, Oa = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function _m(s) {
  return Oa.has(s) ? "" : s === "phase" ? "°" : "s";
}
function Rh(s) {
  return {
    constant: l("Constant"),
    step: l("Step"),
    ramp: l("Ramp"),
    sine: l("Sine"),
    pulse: l("Pulse")
  }[s] ?? s;
}
function Em(s) {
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
  }[s] ?? s;
}
function Xi(s) {
  return s === "BOOL" ? Mm : s === "REAL" || s === "INT" ? Sm : [];
}
function Am(s, t, e) {
  const n = { kind: s };
  for (const [i, o] of Object.entries(Dn[s])) {
    const a = e == null ? void 0 : e[i];
    a !== void 0 && typeof a != "string" ? n[i] = a : n[i] = t === "BOOL" && Oa.has(i) ? o !== 0 : o;
  }
  return n;
}
function Om(s, t) {
  var n;
  const e = [];
  for (const i of s.blocks) {
    if (!Aa.test(i.type)) continue;
    const o = (n = t.get(i.type)) == null ? void 0 : n.outputs, a = (o == null ? void 0 : o.OUT) ?? (o == null ? void 0 : o.NOW);
    if (!a || !Xi(a).length) continue;
    const r = i.params.entity_id ?? i.params.name ?? "";
    e.push({ id: i.id, type: a, source: typeof r == "string" ? r : "" });
  }
  return e;
}
function Wo(s) {
  var t;
  return ((t = s.sim) == null ? void 0 : t.signals) ?? {};
}
const Ta = (s, t) => {
  var n;
  const e = s[t] ?? ((n = Dn[s.kind]) == null ? void 0 : n[t]) ?? 0;
  return typeof e == "boolean" ? e ? 1 : 0 : Number(e);
};
function Tm(s, t, e = "REAL") {
  const n = (o) => Ta(s, o);
  let i;
  switch (s.kind) {
    case "step":
      i = t >= n("at") - bo ? n("to") : n("from");
      break;
    case "ramp": {
      const o = n("start"), a = n("duration");
      a <= 0 ? i = t >= o - bo ? n("to") : n("from") : t <= o ? i = n("from") : t >= o + a ? i = n("to") : i = n("from") + (n("to") - n("from")) * (t - o) / a;
      break;
    }
    case "sine":
      i = n("offset") + n("amplitude") * Math.sin(2 * Math.PI * t / n("period") + n("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = n("period");
      i = ((t + bo) % o + o) % o < n("width") ? n("high") : n("low");
      break;
    }
    default:
      i = n("value");
  }
  return e === "BOOL" ? i >= 0.5 : e === "INT" ? Math.round(i) : Math.round(i * 1e6) / 1e6;
}
function Pm(s, t, e, n = 120) {
  const i = [];
  for (let o = 0; o <= n; o++) {
    const a = e * o / n, r = Tm(s, a, t);
    i.push([a, typeof r == "boolean" ? Number(r) : r]);
  }
  return i;
}
function xo(s) {
  const t = (n) => Ta(s, n);
  let e = 3600;
  return s.kind === "sine" || s.kind === "pulse" ? e = 2 * t("period") : s.kind === "step" ? e = 2 * Math.max(t("at"), 1) : s.kind === "ramp" && (e = t("start") + t("duration") * 1.5 + 1), Math.min(rs, Math.max(60, e || 3600));
}
function Cm(s, t, e) {
  if (!s.length) return "";
  const n = s.map((d) => d[0]), i = s.map((d) => d[1]), o = Math.min(...n), a = Math.max(...n) - o || 1, r = Math.min(...i), c = Math.max(...i), h = 2, u = (d) => c === r ? e / 2 : h + (c - d) / (c - r) * (e - 2 * h);
  return s.map((d, p) => `${p ? "L" : "M"}${((d[0] - o) / a * t).toFixed(1)},${u(d[1]).toFixed(1)}`).join("");
}
function Dh(s, t, e) {
  const n = { kind: s }, i = {};
  for (const o of Object.keys(Dn[s])) {
    const a = e[o];
    if (typeof a == "boolean") {
      n[o] = t === "BOOL" ? a : Number(a);
      continue;
    }
    const r = Jt(a ?? "");
    r === null ? i[o] = l("A number is needed") : n[o] = r;
  }
  return { spec: n, errors: { ...Nm(n, t), ...i } };
}
function Nm(s, t) {
  const e = {};
  Xi(t).includes(s.kind) || (e.kind = l("Not available for this input"));
  const n = (i) => Ta(s, i);
  (s.kind === "sine" || s.kind === "pulse") && (n("period") >= 2 && n("period") <= rs || (e.period = l("Between 2 s and 31 days"))), s.kind === "pulse" && !(n("width") >= 0 && n("width") <= n("period")) && (e.width = l("Between 0 and the period")), s.kind === "ramp" && !(n("duration") >= 0 && n("duration") <= rs) && (e.duration = l("Between 0 and 31 days"));
  for (const i of ["at", "start"])
    i in Dn[s.kind] && !(Math.abs(n(i)) <= rs) && (e[i] = l("At most 31 days"));
  return e;
}
function Lh(s) {
  const t = {};
  for (const e of Object.keys(Dn[s.kind])) {
    const n = s[e] ?? Dn[s.kind][e];
    t[e] = typeof n == "boolean" ? n : String(n);
  }
  return t;
}
function zm(s) {
  const t = (e) => {
    var n;
    return String(s[e] ?? ((n = Dn[s.kind]) == null ? void 0 : n[e]) ?? "");
  };
  switch (s.kind) {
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
function Bm(s, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(s), ...Object.keys(t)]))
    JSON.stringify(s[n] ?? null) !== JSON.stringify(t[n] ?? null) && (e[n] = t[n] ?? null);
  return e;
}
class Rm {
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
function pl(s) {
  return s.startsWith("signal:") ? l("test signal ({kind})", { kind: Rh(s.slice(7)) }) : s.startsWith("ref:") ? l("replayed from plan {id}", { id: s.slice(4) }) : s === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : s === "forecast_frozen" ? l("forecast fetched at the start, not refreshed during the simulation") : s;
}
function wo(s) {
  const t = new Date(s * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())}T${e(t.getHours())}:${e(t.getMinutes())}`;
}
function Dm(s) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(s)) return null;
  const t = new Date(s).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1e3) : null;
}
function Lm(s, t) {
  return s === null ? l("Choose a date and time") : s >= t ? l("The start must be in the past") : s < t - rs ? l("The start can be at most 31 days back") : "";
}
function Im(s, t) {
  const e = {};
  for (const n of s) {
    const i = t[n.id];
    e[n.id] = i && Xi(n.type).includes(i.kind) ? { kind: i.kind, raw: Lh(i) } : { kind: "", raw: {} };
  }
  return e;
}
function jm(s, t, e) {
  if (!t) return { kind: "", raw: {} };
  const n = { kind: t };
  for (const [i, o] of Object.entries(s.raw)) {
    if (!Oa.has(i)) continue;
    const a = typeof o == "boolean" ? o : Jt(o);
    a !== null && (n[i] = a);
  }
  return { kind: t, raw: Lh(Am(t, e, n)) };
}
function fl(s, t) {
  const e = {}, n = {};
  for (const i of s) {
    const o = t[i.id];
    if (!(o != null && o.kind)) continue;
    const a = Dh(o.kind, i.type, o.raw);
    e[i.id] = a.spec, Object.keys(a.errors).length && (n[i.id] = a.errors);
  }
  return { signals: e, errors: n };
}
const Hm = [1, 10, 60, 600], Um = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function Fm(s) {
  return s.target === null || s.target <= s.now ? "" : `+${Nn(s.target - s.now)}`;
}
function Wm(s) {
  return !s.done && (s.target ?? s.now) < s.t1;
}
function Pa(s) {
  return l("Block {block} failed at {time}: {text}", { block: s.block, time: Ko(s.t), text: s.text });
}
function Vm(s) {
  var n;
  const t = (n = s.block_errors) == null ? void 0 : n[0];
  if (!t) return null;
  const e = s.block_error_count ?? s.block_errors.length;
  return `${l("Block errors in the backtest: {n}", { n: e })}. ${Pa(t)}`;
}
function Km(s) {
  const t = s.block_errors ?? 0;
  return !t || !s.last_block_error ? null : { label: l("Block errors: {n}", { n: t }), title: Pa(s.last_block_error) };
}
const qm = 6e4;
function Gm(s, t) {
  return !!s && s.session !== "" && s.ended === null && t;
}
function Jm(s) {
  const t = Object.entries(s.writes).map(([e, n]) => `${e}: ${n}`);
  return t.length || t.push(l("Values the outputs would have written (nothing is written)")), s.write_back && t.push(l("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: s.fed_back ?? 0 })), s.write_back && s.write_back_from != null && s.now < s.write_back_from && t.push(l("Until the end of the recorded history the inputs play the history")), t.join(`
`);
}
function Vo(s) {
  return !!s && Aa.test(s);
}
const ml = { YES: "yes", NO: "no", ALT: "alt" };
function Xm(s, t, e, n) {
  return s === "ASK" && n === !0 && ml[e] ? { action: "answer", block_id: t, value: ml[e] } : Vo(s) && e === "OUT" && n !== null ? { action: "set_input", block_id: t, value: n } : n === null ? { action: "release", block_id: t, port: e } : { action: "force", block_id: t, port: e, value: n };
}
class Zm {
  constructor() {
    this.live = new Ji(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null, this.historyEnd = null;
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
    return this.info ? `+${Nn(this.info.now - this.info.t0)}` : "";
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
function Nn(s) {
  const t = Math.max(0, Math.floor(s)), e = Math.floor(t / 86400), n = t % 86400;
  if (!e) return wi(n);
  const i = Math.floor(n / 3600), o = String(Math.floor(n % 3600 / 60)).padStart(2, "0"), a = String(n % 60).padStart(2, "0");
  return `${e} d ${i}:${o}:${a}`;
}
function Ko(s) {
  const t = new Date(s * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())} ${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}`;
}
function Ym(s) {
  try {
    const t = JSON.parse(s ?? "");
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
function Qm(s, t) {
  return s.from === "now" && s.states === "live" && t ? "live" : "fresh";
}
function tg(s, t) {
  if (s.from === "now") return { start: "now" };
  const e = Dm(s.at), n = Lm(e, t);
  return n ? { error: n } : { start: { at: e } };
}
const eg = 1180, ng = 900, sg = 600, ig = 500;
function gl(s, t) {
  return { size: s <= sg ? "phone" : s <= eg ? "compact" : "full", short: t > 0 && t <= ig, drawers: s <= ng };
}
function og(s) {
  const t = !s.editor || s.online;
  return [
    { action: "new", label: "New plan", disabled: s.online },
    { action: "duplicate", label: "Duplicate", disabled: t || s.typeEdit },
    { action: "export", label: "Export as JSON", disabled: !s.editor || s.typeEdit },
    { action: "import", label: "Import JSON", disabled: s.online },
    { action: "settings", label: s.typeEdit ? "Block type settings" : "Plan settings", disabled: t },
    { action: "versions", label: "Versions", disabled: !s.saved || s.typeEdit },
    { action: "delete", label: s.typeEdit ? "Delete block type" : "Delete plan", disabled: t, danger: !0 },
    null,
    { action: "undo", label: "Undo", disabled: s.online && !s.movable || !s.canUndo },
    { action: "redo", label: "Redo", disabled: s.online && !s.movable || !s.canRedo },
    { action: "properties", label: "Properties…", disabled: s.online || !s.single },
    { action: "arrange", label: "Arrange", disabled: t },
    { action: "untangle", label: "Untangle inputs", disabled: t },
    { action: "snippet", label: "Save selection as snippet", disabled: s.online || !s.selection },
    { action: "deleteSelection", label: "Delete selection", disabled: s.online || !s.selection, danger: !0 },
    null,
    { action: "theme", label: s.theme }
  ];
}
const ag = 0.55;
function rg(s, t) {
  return Math.min(s, t) < 600 ? ag : 0;
}
function lg(s, t) {
  if (!t) return 0;
  const e = Math.round(s - t.height - t.offsetTop);
  return e >= 80 ? e : 0;
}
function cg(s, t, e) {
  return s === "1" ? !0 : s === "0" ? !1 : t && !e;
}
function hg(s) {
  return s.live && !s.drill && !s.backtest && !s.revision && !s.locked;
}
const dg = 10, Ih = 500, ug = 400, pg = 30, fg = 26, mg = 14;
function ji(s, t, e = dg) {
  return Math.hypot(t.x - s.x, t.y - s.y) > e;
}
function gg(s, t, e, n) {
  const i = { x: (s.x + t.x) / 2, y: (s.y + t.y) / 2 }, o = { x: (e.x + n.x) / 2, y: (e.y + n.y) / 2 }, a = Math.hypot(t.x - s.x, t.y - s.y), r = Math.hypot(n.x - e.x, n.y - e.y);
  return { center: o, factor: a > 1 && r > 1 ? r / a : 1, dx: o.x - i.x, dy: o.y - i.y };
}
class yg {
  constructor() {
    this.pts = /* @__PURE__ */ new Map(), this.pair = null, this.spent = !1;
  }
  /** A finger went down; true when it starts a pinch (the single-finger gesture must be cancelled). */
  down(t, e) {
    if (this.pts.set(t, e), this.pair || this.pts.size !== 2) return !1;
    const [n, i] = [...this.pts.keys()];
    return this.pair = [n, i], this.spent = !0, !0;
  }
  /** A finger moved; the pinch step while two fingers pinch, else null. */
  move(t, e) {
    if (!this.pts.get(t)) return null;
    if (!this.pair || !this.pair.includes(t))
      return this.pts.set(t, e), null;
    const [i, o] = this.pair, a = this.pts.get(i), r = this.pts.get(o);
    return this.pts.set(t, e), gg(a, r, this.pts.get(i), this.pts.get(o));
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
class vg {
  constructor() {
    this.last = null;
  }
  hit(t, e, n) {
    const i = this.last;
    return i && i.key === t && n - i.t < ug && !ji(i.p, e, pg) ? (this.last = null, !0) : (this.last = { key: t, p: e, t: n }, !1);
  }
  reset() {
    this.last = null;
  }
}
function bg(s, t, e) {
  switch (s.kind) {
    case "block": {
      const n = s.selected && t > 1;
      return [
        { action: "edit", label: "Properties…" },
        { action: "toggleSelect", label: s.selected ? "Remove from selection" : "Add to selection" },
        { action: "copy", label: n ? "Copy selection" : "Copy" },
        { action: "duplicate", label: n ? "Duplicate selection" : "Duplicate" },
        ...s.jump ? [{ action: "toWire", label: "Wire jump mark again" }] : [],
        { action: "delete", label: n ? "Delete selection" : "Delete", danger: !0 }
      ];
    }
    case "wire":
      return [
        { action: "toJump", label: "Replace with jump mark" },
        { action: "deleteWire", label: "Delete wire", danger: !0 }
      ];
    case "port":
      return s.dir === "out" ? [{ action: "next", label: "Add next block…" }] : [{ action: "negate", label: "Negate input", disabled: !s.bool }];
    case "canvas":
      return [
        { action: "paste", label: "Paste", disabled: !e },
        { action: "selectAll", label: "Select all" },
        { action: "marquee", label: "Select area" },
        { action: "arrange", label: "Arrange" },
        { action: "untangle", label: "Untangle inputs" },
        { action: "fit", label: "Fit" }
      ];
  }
}
var xg = Object.defineProperty, Lt = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && xg(t, e, i), i;
};
const wg = () => {
  var s;
  return !!((s = window.matchMedia) != null && s.call(window, "(pointer: coarse)").matches);
}, qo = "application/x-yaac-block", Go = "application/x-yaac-snippet", ja = class ja extends Kt {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.locked = !1, this.movable = !1, this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.pinchFrom = null, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.touch = new yg(), this.press = null, this.dblTap = new vg(), this.fitCut = !1, this.fitWhole = !1, this.menu = null, this.tip = null, this.tipTimer = 0, this.marqueeNext = !1, this.constEdit = null, this.timerTick = 0, this.hoverJump = "", this.onPointerDown = (t) => {
      var r, c, h, u;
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
      this.editor.tapWiring = e, this.editor.snapPx = e ? fg : mg;
      const i = this.local(t);
      if (this.startPress(t, n, i, e), e && n.kind === "canvas" && !this.marqueeNext && this.dblTap.hit("canvas", i, performance.now())) {
        this.pointerId = null, this.endPress(), this.editor.zoomBy(2, i);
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
          if (((r = this.lastPortClick) == null ? void 0 : r.key) === d && p - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, this.endPress(), this.live && ee(((c = this.editor.model.block(n.id)) == null ? void 0 : c.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: n.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(n.id);
            return;
          }
          this.lastPortClick = { key: d, t: p };
          const m = t.shiftKey || t.ctrlKey || t.metaKey;
          if (this.sim && !this.readonly && Vo((h = this.editor.model.block(n.id)) == null ? void 0 : h.type)) {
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
      const a = t.button === 1 || this.spaceDown || e && n.kind === "canvas" && !this.marqueeNext;
      n.kind === "canvas" && (this.marqueeNext = !1), this.classList.toggle("panning", a), this.editor.pointerDown(n, this.local(t), { shift: t.shiftKey, ctrl: t.ctrlKey || t.metaKey, alt: t.altKey, pan: a });
    }, this.onPointerMove = (t) => {
      var i, o, a;
      const e = this.local(t);
      if (t.pointerType === "touch") {
        const r = this.touch.move(t.pointerId, e);
        if (r) {
          const c = (i = this.editor) == null ? void 0 : i.viewport;
          c && !this.pinchFrom && (this.pinchFrom = { x: c.x, y: c.y, scale: c.scale, transform: c.transform }), (o = this.editor) == null || o.pinch(r.center, r.factor, r.dx, r.dy);
          return;
        }
        if (this.touch.blocked) return;
      }
      if (t.pointerId !== this.pointerId) return;
      const n = this.press;
      if (n && !n.moved) {
        if (n.touch && !ji(n.start, e)) return;
        n.moved = ji(n.start, e, 3), n.moved && clearTimeout(n.timer);
      }
      (a = this.editor) == null || a.pointerMove(e, { alt: t.altKey });
    }, this.onPointerUp = (t) => {
      var n;
      if (t.pointerType === "touch" && (this.touch.up(t.pointerId), this.pinchFrom && !this.touch.pinching && this.pinchEnd()), this.menu && this.menu.ready === 1 / 0 && (this.menu.ready = performance.now() + 350), t.pointerId !== this.pointerId) return;
      this.pointerId = null;
      const e = this.press;
      this.endPress(), this.classList.remove("panning"), (n = this.editor) == null || n.pointerUp(), e != null && e.touch && !e.moved && t.type === "pointerup" && this.showTip(e);
    }, this.onContextMenu = (t) => {
      if (t.preventDefault(), !this.editor || this.live || this.locked || t.pointerType === "touch") return;
      const e = this.targetOf(t);
      e.kind !== "canvas" && this.openMenu(e, this.local(t), 0);
    }, this.onBlockOver = (t) => {
      var o, a;
      const e = this.targetOf(t), n = e.kind === "block" || e.kind === "port" || e.kind === "refjump" ? e.id : "", i = n && cn(((a = (o = this.editor) == null ? void 0 : o.model.block(n)) == null ? void 0 : a.type) ?? "") ? n : "";
      i !== this.hoverJump && (this.hoverJump = i);
    }, this.onWheel = (t) => {
      if (!this.editor) return;
      this.autoFit = !1, t.preventDefault();
      const e = this.wheelRouter.route(t);
      e.kind === "zoom" ? this.editor.wheel(this.local(t), e.dy) : this.editor.panBy(e.dx, e.dy);
    }, this.wheelRouter = new Hf(), this.onDragOver = (t) => {
      var e, n;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(qo) || (n = t.dataTransfer) != null && n.types.includes(Go)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var i, o;
      const e = (i = t.dataTransfer) == null ? void 0 : i.getData(Go);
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
      const n = (o = t.dataTransfer) == null ? void 0 : o.getData(qo);
      !n || !this.editor || this.live || (t.preventDefault(), this.editor.addBlock(n, this.local(t)), this.focus());
    }, this.onKeyDown = (t) => {
      const e = this.editor;
      if (!e || t.composedPath()[0] instanceof HTMLInputElement) return;
      this.autoFit = !1;
      const n = t.ctrlKey || t.metaKey, i = t.key.toLowerCase();
      let o = !0;
      if (!(this.live && this.movable && this.onlineKey(t, n, i)) && !(this.live && t.key !== " " && i !== "f" && t.key !== "Escape")) {
        if (this.live && t.key === "Escape" && (this.forceEdit = null), t.key === " ")
          this.spaceDown = !0, this.classList.add("space");
        else if (t.key === "Delete" || t.key === "Backspace") e.deleteSelection();
        else if (t.key === "Escape")
          e.cancelGesture(), e.selection.clear(), e.wireSelection.clear(), this.requestUpdate();
        else if (n && i === "z" && !t.shiftKey) e.undo();
        else if (n && (i === "y" || i === "z" && t.shiftKey)) e.redo();
        else if (n && i === "a") e.selectAll();
        else if (n && (i === "c" || i === "x")) this.copy(i === "x");
        else if (n && i === "v") this.pasteClip();
        else if ((t.key === "ArrowLeft" || t.key === "ArrowRight") && !n && !e.selection.size && e.busHandle())
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * ht * (t.shiftKey ? 5 : 1));
        else if ((t.key === "ArrowUp" || t.key === "ArrowDown") && !n && !e.selection.size && e.laneHandle())
          e.shiftLane((t.key === "ArrowUp" ? -1 : 1) * ht * (t.shiftKey ? 5 : 1));
        else if (t.key.startsWith("Arrow") && !n) {
          const a = t.shiftKey ? 5 : 1, r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
          e.nudge(r[0] * a, r[1] * a);
        } else i === "f" && !n ? this.fit(!0) : i === "a" && !n && !this.live ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : i === "u" && !n && !this.live ? this.dispatchEvent(new CustomEvent("yaac-untangle", { bubbles: !0, composed: !0 })) : t.key === "Enter" && t.shiftKey && e.singleBlock ? e.openQuickAdd(e.singleBlock) : t.key === "Enter" && e.singleBlock ? this.requestEdit(e.singleBlock) : o = !1;
        o && t.preventDefault();
      }
    }, this.memo = null, this.onKeyUp = (t) => {
      t.key === " " && (this.spaceDown = !1, this.classList.remove("space"));
    }, this.wireGeo = new Bf();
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
    var e, n, i;
    this.setTicking(!!this.live && this.live.timers.size > 0), t.has("movable") && this.classList.toggle("movable", this.movable), t.has("live") && (this.classList.toggle("online", !!this.live), this.constEdit = null, this.live || (this.forceEdit = null), (e = this.editor) == null || e.cancelGesture()), t.has("editor") && ((n = this.unsub) == null || n.call(this), this.unsub = (i = this.editor) == null ? void 0 : i.onChange(() => this.schedule()));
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
    let e = null, n = null, i = null, o = !1;
    for (const a of t.composedPath()) {
      if (a instanceof SVGGElement && a.dataset.inputs && (i = Number(a.dataset.inputs)), a instanceof SVGGElement && a.dataset.const && (n = a.dataset.const), a instanceof SVGGElement && a.dataset.refjump && (o = !0), a instanceof SVGGElement && a.dataset.port && (e = { port: a.dataset.port, dir: a.dataset.dir }), a instanceof SVGGElement && a.dataset.wire) return { kind: "wire", key: a.dataset.wire };
      if (a instanceof SVGGElement && a.dataset.junction) return { kind: "junction", net: a.dataset.junction };
      if (a instanceof SVGGElement && a.dataset.busgrip) return { kind: "busgrip", net: a.dataset.busgrip };
      if (a instanceof SVGGElement && a.dataset.lanegrip) return { kind: "lanegrip", key: a.dataset.lanegrip };
      if (a instanceof SVGGElement && a.dataset.sidegrip)
        return { kind: "sidegrip", key: a.dataset.sidegrip, side: a.dataset.side === "a" ? "a" : "b" };
      if (a instanceof SVGGElement && a.dataset.frameresize) return { kind: "frameresize", id: a.dataset.frameresize };
      if (a instanceof SVGGElement && a.dataset.collapse) return { kind: "collapse", id: a.dataset.collapse };
      if (a instanceof SVGGElement && a.dataset.id)
        return n ? { kind: "const", id: a.dataset.id, port: n } : o ? { kind: "refjump", id: a.dataset.id } : i !== null ? { kind: "inputs", id: a.dataset.id, n: i } : e ? { kind: "port", id: a.dataset.id, ...e } : { kind: "block", id: a.dataset.id };
      if (a === this) break;
    }
    return { kind: "canvas" };
  }
  /** Pinch in progress: the drawn sheet (at the start view) is moved and scaled onto the current view. */
  pinchPreview() {
    var o;
    const t = this.pinchFrom, e = this.editor.viewport, n = e.scale / t.scale, i = (o = this.shadowRoot) == null ? void 0 : o.querySelector("svg.canvas");
    i && (i.style.willChange = "transform", i.style.transform = `translate(${e.x - t.x * n}px, ${e.y - t.y * n}px) scale(${n})`);
  }
  pinchEnd() {
    var e;
    this.pinchFrom = null;
    const t = (e = this.shadowRoot) == null ? void 0 : e.querySelector("svg.canvas");
    t && (t.style.transform = t.style.willChange = ""), this.requestUpdate();
  }
  startPress(t, e, n, i) {
    this.endPress();
    const o = { id: t.pointerId, start: n, target: e, touch: i, path: t.composedPath(), moved: !1, timer: 0 };
    i && !this.live && !this.locked && t.button === 0 && (o.timer = window.setTimeout(() => this.longPress(o), Ih)), this.press = o;
  }
  endPress() {
    this.press && clearTimeout(this.press.timer), this.press = null;
  }
  /** Held without moving: the gesture is dropped and the menu for the thing under the finger opens. */
  longPress(t) {
    var n;
    const e = this.editor;
    !e || this.press !== t || t.moved || this.pointerId !== t.id || (this.pointerId = null, this.press = null, this.classList.remove("panning"), e.cancelGesture(), e.disarm(), this.openMenu(t.target, t.start) && ((n = navigator.vibrate) == null || n.call(navigator, 15)));
  }
  /** Context menu for a target at a local point; ``ready`` Infinity waits for the finger to lift. */
  openMenu(t, e, n = 1 / 0) {
    var d;
    const i = this.editor;
    if (!i) return !1;
    let o = t;
    (o.kind === "const" || o.kind === "inputs" || o.kind === "refjump" || o.kind === "frameresize") && (o = { kind: "block", id: o.id });
    const a = o.kind === "block" && cn(((d = i.model.block(o.id)) == null ? void 0 : d.type) ?? ""), r = o.kind === "block" ? { kind: "block", selected: i.selection.has(o.id), jump: a } : o.kind === "wire" ? { kind: "wire" } : o.kind === "port" ? { kind: "port", dir: o.dir, bool: o.dir === "out" || Ee(i.model, ...this.real(o), "in") === "BOOL" } : o.kind === "canvas" ? { kind: "canvas" } : null;
    if (!r) return !1;
    const c = bg(r, i.selection.size, !!this.memo), h = Math.max(8, Math.min(e.x, this.clientWidth - 216)), u = Math.max(8, Math.min(e.y, this.clientHeight - c.length * 42 - 16));
    return this.menu = { x: h, y: u, target: o, items: c, ready: n }, !0;
  }
  real(t) {
    const e = this.editor.realPort(t.id, t.port, t.dir);
    return [e.id, e.port];
  }
  menuAction(t, e) {
    var a, r;
    const n = this.editor, i = { x: ((a = this.menu) == null ? void 0 : a.x) ?? 20, y: ((r = this.menu) == null ? void 0 : r.y) ?? 20 };
    if (this.menu = null, !n) return;
    const o = () => {
      e.kind === "block" && !n.selection.has(e.id) && n.viewSelect(e.id);
    };
    if (t === "edit" && e.kind === "block") this.requestEdit(e.id);
    else if (t === "toggleSelect" && e.kind === "block") n.viewSelect(e.id, !0);
    else if (t === "copy")
      o(), this.copy(!1);
    else if (t === "duplicate") {
      o();
      const c = n.copySelection();
      c && n.paste(c);
    } else if (t === "delete")
      o(), n.deleteSelection();
    else if (t === "deleteWire" && e.kind === "wire") n.deleteWire(e.key);
    else if (t === "toJump" && e.kind === "wire") n.wireToJump(e.key);
    else if (t === "toWire" && e.kind === "block") {
      const c = n.jumpToWire(e.id);
      c && (this.tip = { x: i.x, y: i.y, text: c });
    } else t === "negate" && e.kind === "port" ? n.toggleNegation(...this.real(e)) : t === "next" && e.kind === "port" ? n.offerPort(...this.real(e)) : t === "paste" ? this.pasteClip() : t === "selectAll" ? n.selectAll() : t === "marquee" ? this.marqueeNext = !0 : t === "arrange" ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : t === "untangle" ? this.dispatchEvent(new CustomEvent("yaac-untangle", { bubbles: !0, composed: !0 })) : t === "fit" && this.fit();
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
    for (const a of t.path) {
      if (a === this) break;
      const r = a instanceof SVGElement ? a.querySelector(":scope > title") : null;
      if ((o = r == null ? void 0 : r.textContent) != null && o.trim()) {
        e = r.textContent.trim();
        break;
      }
    }
    if (!e) return;
    const n = Math.max(8, Math.min(t.start.x - 40, this.clientWidth - 330)), i = t.start.y > this.clientHeight / 2 ? Math.max(8, t.start.y - 90) : t.start.y + 24;
    this.tip = { x: n, y: i, text: e }, clearTimeout(this.tipTimer), this.tipTimer = window.setTimeout(() => this.tip = null, 4e3);
  }
  /** Insert a block in the middle of the view (library tap on a touch device). */
  insertAtCenter(t) {
    !this.editor || this.live || (this.editor.addBlock(t, { x: this.clientWidth / 2, y: this.clientHeight / 2 }), this.focus());
  }
  /** Online with movable blocks: arrow keys move the selection, Ctrl+Z/Y undo and redo moves. */
  onlineKey(t, e, n) {
    const i = this.editor;
    if (t.key.startsWith("Arrow") && !e && i.selection.size) {
      const o = t.shiftKey ? 5 : 1, a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
      if (!a) return !1;
      i.nudge(a[0] * o, a[1] * o);
    } else if (e && n === "z" && !t.shiftKey) i.undoMove();
    else if (e && (n === "y" || n === "z" && t.shiftKey)) i.redoMove();
    else return !1;
    return t.preventDefault(), !0;
  }
  copy(t) {
    var i;
    const e = this.editor, n = t ? e.cutSelection() : e.copySelection();
    n && ((i = navigator.clipboard) == null || i.writeText(JSON.stringify(n)).catch(() => {
    })), this.memo = n ? JSON.stringify(n) : this.memo;
  }
  pasteClip() {
    var n;
    const t = this.editor, e = this.memo;
    (((n = navigator.clipboard) == null ? void 0 : n.readText()) ?? Promise.reject()).then((i) => t.paste(i) || (e ? t.paste(e) : !1)).catch(() => e && t.paste(e));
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
        return D`<g class="bus-grip" data-sidegrip=${r.key} data-side=${r.side} transform="translate(${r.x} ${r.y})">
        <title>${l("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-c / 2 - 4} width="18" height=${c + 8}></rect>
        <rect class="pill" x="-4.5" y=${-c / 2} width="9" height=${c} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return D`${a}<g class="bus-grip lane" data-lanegrip=${e.key} transform="translate(${e.x} ${e.y})">
      <title>${l("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-o / 2 - 4} y="-9" width=${o + 8} height="18"></rect>
      <rect class="pill" x=${-o / 2} y="-4.5" width=${o} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const n = t.busHandle();
    if (!n) return "";
    const i = Math.max(14, Math.min(36, n.len - 8));
    return D`<g class="bus-grip" data-busgrip=${n.net} transform="translate(${n.x} ${n.y})">
      <title>${l("Drag sideways to move the vertical segment (arrow keys ←/→, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x="-9" y=${-i / 2 - 4} width="18" height=${i + 8}></rect>
      <rect class="pill" x="-4.5" y=${-i / 2} width="9" height=${i} rx="4.5"></rect>
      <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
  }
  /** Ask the panel to open the parameter dialog of a block. */
  requestEdit(t) {
    this.dispatchEvent(new CustomEvent("yaac-edit-block", { detail: { id: t }, bubbles: !0, composed: !0 }));
  }
  /** BOOL constants toggle on click, numeric ones open an inline input over the label. */
  startConstEdit(t, e) {
    const n = this.editor, i = Ep(n.model, t, e);
    if (i) {
      if (i.type === "BOOL") {
        n.setConstant(t, e, !i.value) && this.requestTune(t);
        return;
      }
      if (i.type === "TEXT" || i.type === "DATA") return this.requestEdit(t);
      this.constEdit = { id: t, port: e, text: yt(i.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), n = Jt(e);
    return e && n === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? n : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var u;
    const t = this.constEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), i = n && St(n, Y(e.model.catalog, n)).find((d) => d.dir === "in" && d.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.scale, a = e.viewport.toScreen({ x: i.x + ((u = n.neg) != null && u.includes(t.port) ? -11 : -7), y: i.y }), r = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), h = `left:${a.x - c}px;top:${a.y - r / 2}px;width:${c}px;height:${r}px;font-size:${Math.max(wg() ? 16 : 11, 10 * o)}px`;
    return y`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" class="const-edit ${t.error ? "error" : ""}" style=${h}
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
    const e = (n = this.editor) == null ? void 0 : n.fit(t.width, t.height, this.fitWhole ? 0 : rg(t.width, t.height));
    this.fitCut = !!e || this.fitWhole;
  }
  openForce(t, e) {
    var r, c, h;
    const n = this.editor.model.block(t), i = n && ((r = Y(this.editor.model.catalog, n)) == null ? void 0 : r.outputs[e]);
    if (!i) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${t}.${e}`)) ?? ((h = this.live) == null ? void 0 : h.value(t, e)), a = i === "BOOL" || o === null || o === void 0 ? "" : i === "TEXT" ? String(o) : i === "DATA" ? JSON.stringify(o) : On(o, i);
    this.forceEdit = { id: t, port: e, type: i, text: a, error: !1 }, i !== "BOOL" && this.updateComplete.then(() => {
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
    return D`${t.shownBlocks.map((e) => {
      const n = Object.entries(e.hand ?? {}).filter(([, a]) => a.on).map(([a]) => a);
      if (!n.length) return "";
      const { w: i } = Ht(Y(t.model.catalog, e), e.params), o = l("MANUAL");
      return D`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + i - 46} ${e.y - 16})">
        <title>${l("Manual mode: {ports}", { ports: n.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = hl(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const t = this.editor, e = t.quickAdd, n = e && t.model.block(e.id), i = n && Y(t.model.catalog, n), o = i && St(n, i).find((f) => f.dir === "out" && f.name === e.port), a = i == null ? void 0 : i.outputs[e.port];
    if (!e || !o || !a)
      return this.qaKey = "", "";
    const r = `${e.id}.${e.port}`;
    this.qaKey !== r && (this.qaKey = r, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var f;
      return (f = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : f.focus();
    }));
    const c = Df([...t.model.catalog.values()], a, this.qaText), h = Math.min(this.qaIndex, c.length - 1), u = (f) => {
      var x;
      f && (t.addAfter(f.type), t.quickAdd ? (x = this.renderRoot.querySelector(".quick-add input")) == null || x.focus() : this.focus());
    }, d = () => {
      t.closeQuickAdd(), this.focus();
    }, p = t.viewport.toScreen(o), m = Math.max(4, Math.min(p.x + 12, this.clientWidth - 256)), v = Math.max(4, Math.min(p.y + 10, this.clientHeight - 270));
    return y`<div class="quick-add" style="left:${m}px;top:${v}px" @pointerdown=${(f) => f.stopPropagation()}>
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
      ${c.length ? c.map((f, x) => y`<div class="qa-item ${x === h ? "sel" : ""}" @pointerdown=${(g) => g.preventDefault()}
              @click=${() => u(f)} @pointerenter=${() => this.qaIndex = x}>
              <b style="background:${f.color}">${ch(f)}</b><span>${f.title}</span><small>${f.type}</small></div>`) : y`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: a, text: this.qaText.trim() }) : l("No block takes {type}", { type: a })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var p, m, v;
    const t = this.forceEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), i = n && St(n, Y(e.model.catalog, n)).find((f) => f.dir === "out" && f.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.toScreen(i), a = (p = this.live) == null ? void 0 : p.forced(t.id, t.port), r = (m = n.hand) == null ? void 0 : m[t.port], c = this.sim && t.port === "OUT" && Vo(n.type), h = l(c ? "Set" : "Force"), u = `${t.id}.${t.port} = ${On((v = this.live) == null ? void 0 : v.value(t.id, t.port), t.type)}`, d = () => {
      const f = hl(t.text, t.type);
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
            <button class="f" title=${l(c ? "Set the input to this value" : "Force this value")} @click=${() => this.applyForceText()}>${h}</button>`}
      ${a ? y`<button title=${l("Remove force")} @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : y`<span class="sep"></span>`}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : t.type === "BOOL" ? y`<button class="h" title=${l("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${l("Manual 1")}</button>
            <button class="h" title=${l("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${l("Manual 0")}</button>` : y`<button class="h" title=${l("Manual mode with the entered value (saved)")} @click=${d}>${l("Manual")}</button>`}
      ${r != null && r.on && !this.sim ? y`<button title=${l("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${l("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, n = new Map(e.blocks.map((o) => [o.id, o])), i = new Map(e.wires.map((o) => [`${o.to[0]}.${o.to[1]}`, o.from]));
    return D`${e.shownBlocks.map((o) => {
      const a = Y(e.model.catalog, o);
      if (!a) return "";
      const { w: r, h: c } = Ht(a, o.params), h = t.blockStatus(o.id), d = Object.keys(a.outputs).some((f) => t.forced(o.id, f)) ? "forced" : h === "invalid" || h === "error" ? h : "", p = t.errors.get(o.id), m = p ? Ch(Qt(p), 60) : "", v = d === "forced" ? l("Output forced") : d === "invalid" ? l("Invalid: input or output without a valid value") : d === "error" ? p ? Qt(p) : l("Error in block") : "";
      return D`<g class="live">
        ${d ? D`<rect class="bstat ${d}" x=${o.x - 3} y=${o.y - 3} width=${r + 6} height=${c + 6} rx="10"><title>${v}</title></rect>` : ""}
        ${p ? D`<g class="block-err" transform="translate(${o.x} ${o.y - 34})"><title>${Qt(p)}</title>
            <rect width=${m.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${m}</text></g>` : ""}
        ${o.type === Uo ? this.renderBlindWhys(o, t, p ? 17 : 0) : ""}
        ${St(o, a).filter((f) => f.dir === "out").map((f) => {
        const x = a.outputs[f.name], g = t.value(o.id, f.name), b = t.forced(o.id, f.name), w = t.hand(o.id, f.name), $ = `${b ? "F " : w ? "H " : ""}${On(g, x)}`, E = $.length * 5.8 + 8, O = `${x} ${x === "BOOL" ? li(g) : ""} ${g == null ? "invalid" : ""} ${b ? "forced" : w ? "hand" : ""}`;
        return D`<g class="live-val ${O}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${E} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${$}</text></g>`;
      })}
        ${o.type === "SEL" || o.type === "SEL_DATA" ? this.renderSelLive(o, a, t, i) : ""}
        ${nn(o.type) ? this.renderColorLive(o, a, t, nn(o.type)) : ""}
        ${St(o, a).filter((f) => f.dir === "in").map((f) => {
        var S;
        const x = i.get(`${o.id}.${f.name}`);
        if (!x) return "";
        const g = a.inputs[f.name] ?? "REAL";
        let b = t.value(x[0], x[1]);
        g === "BOOL" && ((S = o.neg) != null && S.includes(f.name)) && typeof b == "boolean" && (b = !b);
        const w = On(b, g), $ = w.length * 5.8 + 8, E = n.get(x[0]), O = E && St(E, Y(e.model.catalog, E)).find((j) => j.dir === "out" && j.name === x[1]);
        if (O && Math.abs(O.y - f.y) < 1 && f.x - O.x < $ + 70) return "";
        const B = `in ${g} ${g === "BOOL" ? li(b) : ""} ${b == null ? "invalid" : ""}`;
        return D`<g class="live-val ${B}" pointer-events="none">
            <rect x=${f.x - 6 - $} y=${f.y - 17} width=${$} height="13" rx="4"></rect>
            <text x=${f.x - 2 - $} y=${f.y - 7.5}>${w}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** BLINDS online: the reason (`why_<name>` of the status) of each blind, above the block (its size stays). */
  renderBlindWhys(t, e, n) {
    const i = om(t.params.blinds ?? [{ name: "blind" }], e.value(t.id, "status"));
    return D`${i.map((o, a) => {
      const r = am(o, i.length > 1), c = t.y - 17 - n - 15 * (i.length - 1 - a);
      return D`<g class="blind-why" pointer-events="none" transform="translate(${t.x} ${c})">
        <title>${o.name}: ${o.why}</title>
        <rect width=${r.length * 5.4 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${r}</text></g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, n = Date.now();
    return D`${e.shownBlocks.map((i) => {
      const o = t.timer(i.id, n), a = Y(e.model.catalog, i);
      if (!o || !a) return "";
      const { w: r, h: c } = Ht(a, i.params), h = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, u = wi(o.left), d = u.length * 5.8 + 20;
      return D`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: wi(o.left), pt: wi(o.pt) })}</title>
        <rect class="track" x=${i.x + 3} y=${i.y + c - 4} width=${r - 6} height="2.5" rx="1.25"></rect>
        <rect class="bar" x=${i.x + 3} y=${i.y + c - 4} width=${(r - 6) * h} height="2.5" rx="1.25"></rect>
        <g transform="translate(${i.x + r - d} ${i.y - 17})">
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
  renderColorLive(t, e, n, i) {
    const o = kf((r) => n.value(t.id, r), i), a = Gi(o, i);
    return D`<g class="color-live" pointer-events="none">
      ${wh(bh(e), a, "", !a, t.x, t.y, _a(o, i))}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, n, i) {
    const o = St(t, e).filter((v) => v.dir === "in" && /^IN\d+$/.test(v.name));
    if (!o.length) return "";
    const a = i.get(`${t.id}.K`), r = a ? n.value(a[0], a[1]) : t.params.K ?? e.input_defaults.K ?? 0, c = lm(r, o.length), h = o[c], u = da(e), d = t.x + u.x - tn * u.scale / 2, p = t.y + u.y - is * u.scale / 2, m = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
    return D`<g class="sel-live" pointer-events="none">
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
    const e = this.editor.model, n = (i, o) => {
      var a, r, c;
      return !!((c = (r = e.catalog.get(((a = e.block(i)) == null ? void 0 : a.type) ?? "")) == null ? void 0 : r.stale) != null && c.includes(o));
    };
    return n(t.from[0], t.from[1]) || n(t.to[0], t.to[1]);
  }
  renderWires(t) {
    const e = this.editor, n = this.live, { paths: i, bridges: o, gap: a } = this.wireGeo.of(t), r = (h) => e.selection.has(h.from[0]) || e.selection.has(h.to[0]), c = t.lines.map((h, u) => ({ l: h, i: u, flow: r(h.wire) }));
    return c.sort((h, u) => Number(h.flow) - Number(u.flow)), D`${vo(
      c,
      ({ l: h }) => h.key,
      ({ l: h, i: u, flow: d }) => {
        const p = i[u], m = e.wireSelection.has(h.key), v = !!h.wire.delay, f = n && h.type === "BOOL" ? li(n.value(h.wire.from[0], h.wire.from[1])) : "", x = this.staleWire(h.wire) ? "stale" : "";
        return D`<g class="wire-g ${h.type ?? ""} ${h.bundle ? "bundle" : ""} ${m ? "selected" : ""} ${d ? "flow" : ""} ${v ? "delay" : ""} ${f} ${x}" data-wire=${h.key}
          @mouseenter=${() => this.hoverBridge(h.key, !0)} @mouseleave=${() => this.hoverBridge(h.key, !1)}>
          <title>${h.key.replace(">", " → ")}${v ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${p}></path><path class="wire" d=${p}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${a}></path>${o.map(({ l: h, d: u }) => {
      const d = n && h.type === "BOOL" ? li(n.value(h.wire.from[0], h.wire.from[1])) : "", p = e.wireSelection.has(h.key);
      return D`<g class="wire-g ${h.type ?? ""} ${h.bundle ? "bundle" : ""} ${p ? "selected" : ""} ${r(h.wire) ? "flow" : ""} ${h.wire.delay ? "delay" : ""} ${d}" data-bridge=${h.key}><path class="wire bridge" d=${u}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (h) => D`<g class="junction ${h.type ?? ""} ${h.bundle ? "bundle" : ""}" data-junction=${h.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: h.net })}</title>
        <circle class="hit" cx=${h.x} cy=${h.y} r="7"></circle><circle class="dot" cx=${h.x} cy=${h.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const n = t.b.x >= t.a.x ? Dc(t.a, t.b) : [t.a, t.b];
    return D`
      <g class="targets">
        ${t.targets.map(
      (i) => D`<circle class="target ${i.ok ? "ok" : "bad"}" cx=${i.x} cy=${i.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.bundle ? "bundle" : ""} ${t.ok ? "ok" : ""}" d=${Vc(n)}></path>`;
  }
  render() {
    var f, x;
    const t = this.editor;
    if (!t) return y``;
    const e = this.pinchFrom ?? t.viewport, n = t.dragOffset, i = t.marquee, o = ht * 2 * e.scale, a = o * 5, r = t.selection.list().join(","), c = t.wireSelection.list().join(","), h = t.layout(), u = t.wirePreview, d = new Set(t.wires.map((g) => `${g.to[0]}.${g.to[1]}`)), p = new Map(Sc(t.refs, t.model.plan)), m = of(t.model.plan, [...t.selection.list(), this.hoverJump]);
    for (const [g, b] of nf(t.model.plan)) p.set(g, { label: b.label, ok: b.ok, hot: m.has(g) });
    const v = (g) => t.view.stand.has(g.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(se(Y(t.model.catalog, g), g.params)).filter((b) => !d.has(`${g.id}.${b}`) && !this.fed.has(`${g.id}.${b}`)));
    return y`
      <svg class="canvas" @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
           @pointercancel=${this.onPointerUp} @wheel=${this.onWheel} @dragover=${this.onDragOver} @drop=${this.onDrop}
           @contextmenu=${this.onContextMenu}>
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
        ${a >= 40 ? D`<rect width="100%" height="100%" fill="url(#grid-major)"></rect>` : ""}
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="frames">
            ${Gn([t.model, t.model.version, r, t.sheet, (f = t.frameResize) == null ? void 0 : f.w, (x = t.frameResize) == null ? void 0 : x.h], () => {
      const g = t.frameResize;
      return vo(
        t.shownBlocks.filter((b) => b.type === xt),
        (b) => b.id,
        (b) => $h(b, t.selection.has(b.id), g && g.id === b.id ? g : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${Gn([h, c, r, this.live, this.liveVersion], () => this.renderWires(h))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks" @pointerover=${this.onBlockOver}>
            ${Gn(
      [t.model, t.model.version, r, t.sheet, t.serverRefs, this.hoverJump],
      () => vo(
        t.shownBlocks.filter((g) => g.type !== xt),
        (g) => g.id,
        (g) => il(g, t.entryOf(g), t.selection.has(g.id), v(g), p.get(g.id))
      )
    )}
          </g>
          ${Gn([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${Gn([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var g;
      return (g = this.live) != null && g.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${Gn([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${n ? D`<g class="drag" transform="translate(${n.dx} ${n.dy})" opacity="0.6">
                ${t.shownBlocks.filter((g) => n.ids.has(g.id)).map((g) => il(g, t.entryOf(g), !0, v(g)))}
              </g>` : ""}
          ${u ? this.renderPreview(u, e.scale) : ""}
          ${t.armed ? D`<circle class="armed" cx=${t.armed.x} cy=${t.armed.y} r=${11 / Math.min(e.scale, 1.5)}></circle>` : ""}
          ${i ? D`<rect class="marquee" x=${i.x} y=${i.y} width=${i.w} height=${i.h}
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
        <button title=${l("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${ct("minus", 16)}</button>
        <span class="pct">${Math.round(t.viewport.scale * 100)} %</span>
        <button title=${l("Zoom in")} @click=${() => this.zoomStep(1.25)}>${ct("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${l("Fit (F) – again: whole plan or readable")} @click=${() => this.fit(!0)}>${ct("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var n;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (n = this.editor) == null || n.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
ja.styles = Ut`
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
    /* bundle (DATA of named values): own colour and a square pin */
    .port.bundle .dot { fill: var(--yaac-bundle); }
    .port.bundle:hover .dot { transform: scale(1.25); transform-box: fill-box; transform-origin: center; }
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
    .wire-g.bundle .wire { --wc: var(--yaac-bundle); stroke-width: 2.25; }
    .preview.BOOL { stroke: var(--yaac-bool); }
    .preview.REAL, .preview.INT { stroke: var(--yaac-real); }
    .preview.TEXT { stroke: var(--yaac-textport); }
    .preview.DATA { stroke: var(--yaac-data); }
    .preview.bundle { stroke: var(--yaac-bundle); }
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
    .junction.bundle .dot { fill: var(--yaac-bundle); }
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
    .blind-why rect { fill: var(--yaac-surface-2); stroke: var(--yaac-border); }
    .blind-why text { font: 600 9.5px var(--yaac-font, system-ui, sans-serif); fill: var(--yaac-text); }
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
let Ot = ja;
Lt([
  F({ attribute: !1 })
], Ot.prototype, "editor");
Lt([
  F({ attribute: !1 })
], Ot.prototype, "live");
Lt([
  F({ type: Number })
], Ot.prototype, "liveVersion");
Lt([
  F({ type: Boolean })
], Ot.prototype, "readonly");
Lt([
  F({ type: Boolean })
], Ot.prototype, "pick");
Lt([
  F({ type: Boolean })
], Ot.prototype, "sim");
Lt([
  F({ attribute: !1 })
], Ot.prototype, "fed");
Lt([
  F({ type: Boolean })
], Ot.prototype, "locked");
Lt([
  F({ type: Boolean })
], Ot.prototype, "movable");
Lt([
  R()
], Ot.prototype, "qaText");
Lt([
  R()
], Ot.prototype, "qaIndex");
Lt([
  R()
], Ot.prototype, "forceEdit");
Lt([
  R()
], Ot.prototype, "menu");
Lt([
  R()
], Ot.prototype, "tip");
Lt([
  R()
], Ot.prototype, "marqueeNext");
Lt([
  R()
], Ot.prototype, "constEdit");
Lt([
  R()
], Ot.prototype, "timerTick");
Lt([
  R()
], Ot.prototype, "hoverJump");
Dt("yaac-canvas", Ot);
var $g = Object.defineProperty, ms = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && $g(t, e, i), i;
};
const Jo = {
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
  energy: "Energy",
  note: "Notes",
  select: "Selection",
  convert: "Conversion",
  random: "Random",
  code: "Code",
  ref: "Page references",
  jump: "Jump marks"
};
function kg(s, t = "") {
  const e = t.trim().toLowerCase(), n = /* @__PURE__ */ new Map();
  for (const i of Object.keys(Jo)) n.set(i, []);
  for (const i of s) {
    const o = `${i.type} ${i.symbol} ${i.title} ${i.desc} ${l(Jo[i.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (n.has(i.category) || n.set(i.category, []), n.get(i.category).push(i));
  }
  return [...n].filter(([, i]) => i.length);
}
const Sg = ["math_adv", "templates"];
function Mg(s, t) {
  const e = t.trim().toLowerCase(), n = s.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), i = (o, a) => o.name.localeCompare(a.name);
  return { templates: n.filter((o) => o.builtin).sort(i), own: n.filter((o) => !o.builtin) };
}
function $o(s, t, e) {
  return !e.trim() && t.has(s);
}
const Ha = class Ha extends Kt {
  constructor() {
    super(...arguments), this.collapsed = new Set(Sg), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0", this.drawer = !1;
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
      e.dataTransfer.setData(Go, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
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
    const t = kg(this.catalog, this.filter), { templates: e, own: n } = Mg(this.snippets, this.filter), i = $o("templates", this.collapsed, this.filter);
    return y`
      <div class="top"><label class="search">
        ${ct("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${l("Search blocks")} .value=${this.filter}
               @input=${(o) => this.filter = o.target.value} />
      </label>${this.drawer ? y`<button class="fold-btn" title=${l("Close")} @click=${() => this.emit("yaac-drawer-close", null)}>✕</button>` : y`<button class="fold-btn" title=${l("Collapse blocks")} @click=${() => this.toggleOpen()}>«</button>`}</div>
      <div class="list">
        ${e.length ? y`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${i ? "shut" : ""}">▾</span>${l("Templates")}<span>${e.length}</span>
            </h4>
            ${(i ? [] : e).map((o) => this.snippetItem(o))}` : ""}
        ${n.length ? y`<h4>Snippets<span>${n.length}</span></h4>
            ${n.map((o) => this.snippetItem(o))}` : ""}
        ${t.length || n.length || e.length ? "" : y`<div class="none">${l("Nothing found")}</div>`}
        ${t.map(
      ([o, a]) => y`
            <h4 class="fold" @click=${() => this.toggle(o)}>
              <span class="caret ${$o(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(Jo[o] ?? o)}<span>${a.length}</span>
            </h4>
            ${($o(o, this.collapsed, this.filter) ? [] : a).map(
        (r) => y`
                <div class="item" draggable=${this.drawer ? "false" : "true"} title=${`${r.title} (${r.type})
${r.desc}${ee(r.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @click=${() => this.drawer && this.emit("yaac-block-insert", { type: r.type })}
                     @dblclick=${() => ee(r.type) && this.emit("yaac-type-open", { id: r.type.slice(mn.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(qo, r.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${Ki(r.type) ? lf(r.type) : ch(r)}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
Ha.styles = Ut`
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
let Ie = Ha;
ms([
  R()
], Ie.prototype, "collapsed");
ms([
  F({ attribute: !1 })
], Ie.prototype, "catalog");
ms([
  F({ attribute: !1 })
], Ie.prototype, "snippets");
ms([
  R()
], Ie.prototype, "filter");
ms([
  F({ type: Boolean, reflect: !0 })
], Ie.prototype, "closed");
ms([
  F({ type: Boolean, reflect: !0 })
], Ie.prototype, "drawer");
Dt("yaac-library", Ie);
const _g = ["number", "input_number"], Eg = [..._g, "climate", "light", "cover"], Ag = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], Og = [...Ag, "cover"], Tg = /* @__PURE__ */ new Set([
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
]), Pg = [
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
  "siren",
  "input_button",
  "button",
  "event"
], Cg = ["sensor", "number", "input_number", "counter"], Ng = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function zg(s) {
  if (Array.isArray(s)) {
    const t = s[0];
    return typeof t == "object" && t !== null && ("datetime" in t || "period_start" in t);
  }
  if (typeof s == "object" && s !== null) {
    const t = Object.keys(s);
    return t.length > 0 && !Number.isNaN(Date.parse(t[0]));
  }
  return !1;
}
function jh(s, t, e = "") {
  if (s.startsWith("weather.")) return !0;
  const n = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : Ng).some((i) => zg(n[i]));
}
function Bg(s, t) {
  const e = String(t.entity_id ?? ""), n = s[e];
  if (!e) return null;
  if (n && !jh(e, n, String(t.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const i = t.hours_back, o = i === void 0 || i === "" ? 24 : Number(i), a = String(t.field || "temperature");
  return !e.startsWith("weather.") || !n || !(o > 0) || t.history_entity || a in (n.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: a });
}
function Rg(s, t = "entity_id") {
  var o, a;
  if (!(t in s.params)) return null;
  if (((o = s.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (a = s.meta[t]) == null ? void 0 : a.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const n = Object.values(s.outputs), i = Object.values(s.inputs);
  return !i.length && n.length ? { dir: "in", type: n[0] } : i.length ? { dir: "out", type: i[0] } : null;
}
function Dg(s, t, e) {
  const n = s.split(".")[0];
  if (e.forecast) return jh(s, t);
  if (e.domains) return e.domains.includes(n);
  if (e.dir === "out" && e.type === "DATA") return !0;
  if (e.dir === "out") return (e.type === "BOOL" ? Og : Eg).includes(n);
  const i = t.state, o = i === "unavailable" || i === "unknown";
  return e.type === "BOOL" ? Pg.includes(n) || Tg.has(i) : n === "cover" ? "current_position" in (t.attributes ?? {}) || o : Cg.includes(n) && o || i.trim() !== "" && Number.isFinite(Number(i));
}
function Lg(s, t, e = "", n = !1, i = 100) {
  var r, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), a = [];
  for (const h of Object.keys(s).sort()) {
    const u = s[h];
    if (t && !n && !Dg(h, u, t)) continue;
    const d = String(((r = u.attributes) == null ? void 0 : r.friendly_name) ?? ""), p = `${h} ${d}`.toLowerCase();
    if (o.every((m) => p.includes(m)) && (a.push({ id: h, name: d, state: u.state, unit: String(((c = u.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), a.length >= i))
      break;
  }
  return a;
}
function Ig(s, t) {
  var e;
  return Object.keys(((e = s[t]) == null ? void 0 : e.attributes) ?? {}).filter((n) => n !== "friendly_name").sort();
}
const Hn = Ut`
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
  .tparam { margin-top: 6px; display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; font-size: 12px; }
  .tparam input[type=text] { flex: 1 1 10em; }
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
  /* collapsible groups (FACADE balcony, CFG settings) */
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
`, yl = "yaac-dialog-ghost";
var jg = Object.defineProperty, Ca = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && jg(t, e, i), i;
};
class Te extends Kt {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(yl) === "1", this.drag = null, this.onHostDown = (t) => {
      t.composedPath()[0] === this && this.requestClose();
    }, this.onHeaderDown = (t) => {
      var o;
      if (t.target.closest("button") || t.button !== 0 || (o = window.matchMedia) != null && o.call(window, "(max-width: 600px)").matches) return;
      const e = t.currentTarget;
      e.setPointerCapture(t.pointerId), this.drag = { x: t.clientX, y: t.clientY, dx: this.dx, dy: this.dy };
      const n = (a) => {
        this.drag && (this.dx = this.drag.dx + a.clientX - this.drag.x, this.dy = this.drag.dy + a.clientY - this.drag.y);
      }, i = () => {
        this.drag = null, e.removeEventListener("pointermove", n), e.removeEventListener("pointerup", i);
      };
      e.addEventListener("pointermove", n), e.addEventListener("pointerup", i);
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
      this.ghost = !this.ghost, localStorage.setItem(yl, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
Ca([
  R()
], Te.prototype, "dx");
Ca([
  R()
], Te.prototype, "dy");
Ca([
  R()
], Te.prototype, "ghost");
var Hg = Object.defineProperty, gs = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Hg(t, e, i), i;
};
const Ua = class Ua extends Kt {
  constructor() {
    super(...arguments), this.value = "", this.states = {}, this.entityRole = null, this.open = !1, this.all = !1, this.active = 0, this.typed = !1, this.place = () => {
      const t = this.renderRoot.querySelector(".list"), e = this.renderRoot.querySelector("input[type=text]");
      if (!t || !e) return;
      const n = e.getBoundingClientRect();
      t.style.left = t.style.top = "0px";
      const i = t.getBoundingClientRect();
      t.style.left = `${n.left - i.left}px`, t.style.top = `${n.bottom + 4 - i.top}px`, t.style.minWidth = `${n.width}px`, t.style.maxWidth = `${Math.max(n.width, window.innerWidth - n.left - 12)}px`;
    };
  }
  get options() {
    const t = this.value && this.states[this.value] && !this.typed ? "" : this.value;
    return Lg(this.states, this.entityRole, t, this.all, 100);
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
      (n, i) => y`<div class="opt ${i === this.active ? "active" : ""}" @click=${() => this.choose(n.id)}>
                    <span class="id">${n.id}</span><span class="state">${n.state}${n.unit ? ` ${n.unit}` : ""}</span>
                    <span class="name">${n.name}</span></div>`
    ) : y`<div class="empty">${l("No matching entity")}</div>`}
            ${this.entityRole ? y`<div class="foot"><span>${t.length >= 100 ? l("First 100 matches") : l("{n} matches", { n: t.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(n) => this.all = n.target.checked} />
                    ${l("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
Ua.styles = Ut`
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
let je = Ua;
gs([
  F()
], je.prototype, "value");
gs([
  F({ attribute: !1 })
], je.prototype, "states");
gs([
  F({ attribute: !1 })
], je.prototype, "entityRole");
gs([
  R()
], je.prototype, "open");
gs([
  R()
], je.prototype, "all");
gs([
  R()
], je.prototype, "active");
Dt("yaac-entity-picker", je);
function Ug(s, t, e) {
  const n = [...new Set(s.map((r) => r.trim()).filter(Boolean))], i = t.trim().toLocaleLowerCase();
  if (!e || !i) return n;
  const o = [], a = [];
  for (const r of n) {
    const c = r.toLocaleLowerCase();
    c.startsWith(i) ? o.push(r) : c.includes(i) && a.push(r);
  }
  return [...o, ...a];
}
var Fg = Object.defineProperty, ys = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Fg(t, e, i), i;
};
const Fa = class Fa extends Kt {
  constructor() {
    super(...arguments), this.value = "", this.options = [], this.placeholder = "", this.inputClass = "", this.open = !1, this.active = 0, this.typed = !1, this.place = () => {
      const t = this.renderRoot.querySelector(".list"), e = this.renderRoot.querySelector("input");
      if (!t || !e) return;
      const n = e.getBoundingClientRect();
      t.style.left = t.style.top = "0px";
      const i = t.getBoundingClientRect();
      t.style.left = `${n.left - i.left}px`, t.style.top = `${n.bottom + 4 - i.top}px`, t.style.minWidth = `${n.width}px`;
    };
  }
  get shown() {
    return Ug(this.options, this.value, this.typed);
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
Fa.styles = Ut`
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
let He = Fa;
ys([
  F()
], He.prototype, "value");
ys([
  F({ attribute: !1 })
], He.prototype, "options");
ys([
  F()
], He.prototype, "placeholder");
ys([
  F()
], He.prototype, "inputClass");
ys([
  R()
], He.prototype, "open");
ys([
  R()
], He.prototype, "active");
Dt("yaac-combo", He);
var Wg = Object.defineProperty, Na = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Wg(t, e, i), i;
};
const $e = 460, Ne = 230, pe = 44, qe = 12, $n = 10, kn = 26, Wa = class Wa extends Kt {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return y`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = cf(t, this.live), n = (p) => pe + (p - e.xmin) / (e.xmax - e.xmin) * ($e - pe - qe), i = (p) => $n + (1 - (p - e.ymin) / (e.ymax - e.ymin)) * (Ne - $n - kn), a = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((p) => `${n(p)},${i(xi(t, p))}`).join(" "), r = (p) => On(p, "REAL"), c = (p, m, v) => {
      const f = v.length * 6.2 + 10, x = Math.min(Math.max(p + 8, pe), $e - qe - f), g = Math.max(m - 22, $n);
      return D`<g class="lbl"><rect x=${x} y=${g} width=${f} height="17" rx="5"></rect><text x=${x + 5} y=${g + 12.5}>${v}</text></g>`;
    }, h = this.hoverX, u = h === null ? null : xi(t, h), d = this.live === void 0 ? null : xi(t, this.live);
    return y`<svg viewBox="0 0 ${$e} ${Ne}"
      @pointermove=${(p) => {
      const m = p.currentTarget.getBoundingClientRect(), v = (p.clientX - m.left) / m.width * $e;
      this.hoverX = v < pe || v > $e - qe ? null : e.xmin + (v - pe) / ($e - pe - qe) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${qs(e.xmin, e.xmax, 6).map((p) => D`<line class="grid" x1=${n(p)} x2=${n(p)} y1=${$n} y2=${Ne - kn}></line>
        <text class="tick" x=${n(p)} y=${Ne - kn + 14} text-anchor="middle">${r(p)}</text>`)}
      ${qs(e.ymin, e.ymax, 5).map((p) => D`<line class="grid" x1=${pe} x2=${$e - qe} y1=${i(p)} y2=${i(p)}></line>
        <text class="tick" x=${pe - 5} y=${i(p) + 3.5} text-anchor="end">${r(p)}</text>`)}
      <line class="axis" x1=${pe} x2=${$e - qe} y1=${Ne - kn} y2=${Ne - kn}></line>
      <line class="axis" x1=${pe} x2=${pe} y1=${$n} y2=${Ne - kn}></line>
      <text class="tick" x=${$e - qe} y=${Ne - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${$n + 8}>OUT</text>
      <polyline class="curve" points=${a}></polyline>
      <circle class="pt" cx=${n(t.x0)} cy=${i(t.y0)} r="4"></circle>
      <circle class="pt" cx=${n(t.x1)} cy=${i(t.y1)} r="4"></circle>
      ${d !== null && this.live !== void 0 ? D`<circle class="live" cx=${n(this.live)} cy=${i(d)} r="5.5"><title>${l("current")}</title></circle>
            ${h === null ? c(n(this.live), i(d), `IN ${r(this.live)} → ${r(d)}`) : ""}` : ""}
      ${h !== null && u !== null ? D`<line class="cross" x1=${n(h)} x2=${n(h)} y1=${$n} y2=${Ne - kn}></line>
            <line class="cross" x1=${pe} x2=${$e - qe} y1=${i(u)} y2=${i(u)}></line>
            <circle class="hit" cx=${n(h)} cy=${i(u)} r="3.5"></circle>
            ${c(n(h), i(u), `${r(h)} → ${r(u)}`)}` : ""}
    </svg>`;
  }
};
Wa.styles = Ut`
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
let hs = Wa;
Na([
  F({ attribute: !1 })
], hs.prototype, "cfg");
Na([
  F({ attribute: !1 })
], hs.prototype, "live");
Na([
  R()
], hs.prototype, "hoverX");
Dt("yaac-scale-chart", hs);
var Vg = Object.defineProperty, ei = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Vg(t, e, i), i;
};
const at = { w: 360, h: 230, left: 40, right: 10, top: 10, bottom: 24 }, Va = class Va extends Kt {
  constructor() {
    super(...arguments), this.value = "", this.outside = "hold", this.snap = !0, this.drag = null;
  }
  emit(t) {
    const e = ph(t);
    e !== this.value && (this.value = e, this.dispatchEvent(new CustomEvent("change", { detail: { value: e } })));
  }
  rows() {
    return ka(this.value);
  }
  /** viewBox coordinates of a pointer event. */
  local(t) {
    const n = this.renderRoot.querySelector("svg").getBoundingClientRect();
    return { sx: (t.clientX - n.left) / n.width * at.w, sy: (t.clientY - n.top) / n.height * at.h };
  }
  view(t) {
    var e;
    return ((e = this.drag) == null ? void 0 : e.view) ?? Xr(t, this.outside === "extrapolate", this.live);
  }
  onDown(t, e, n) {
    var o;
    if (t.button !== 0) return;
    t.preventDefault(), t.stopPropagation();
    const i = this.rows();
    En(i).unsorted && this.emit(An(i)), (o = t.currentTarget.closest("svg")) == null || o.setPointerCapture(t.pointerId), this.drag = { i: e, view: n };
  }
  onMove(t) {
    if (!this.drag) return;
    const e = this.rows(), n = En(e).points;
    if (!n) return;
    const { sx: i, sy: o } = this.local(t), a = this.drag.view, r = Qr(n, this.drag.i, Yr(a, at, i, o), ai(a), this.snap);
    this.emit(tl(e, this.drag.i, r));
  }
  onUp() {
    this.drag = null;
  }
  /** Double click on the plot: new point there (on the snap raster). */
  onDbl(t, e) {
    if (t.target.closest(".pt")) return;
    const { sx: n, sy: i } = this.local(t);
    if (n < at.left || n > at.w - at.right || i < at.top || i > at.h - at.bottom) return;
    const o = Yr(e, at, n, i), a = ai(e), r = this.snap ? 1 : 0.01, c = uf(this.rows(), { x: Ye(o.x, a.x * r), y: Ye(o.y, a.y * r) });
    c && this.emit(c);
  }
  /** Arrow keys move the focused point by one snap step (Shift: five). */
  onKey(t, e, n, i) {
    const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[t.key];
    if (t.key === "Delete" || t.key === "Backspace") {
      t.preventDefault(), this.emit(el(An(this.rows()), e));
      return;
    }
    if (!a) return;
    t.preventDefault();
    const r = ai(i), c = t.shiftKey ? 5 : 1, h = { x: n[e].x + a[0] * r.x * c, y: n[e].y + a[1] * r.y * c };
    this.emit(tl(An(this.rows()), e, Qr(n, e, h, r, !0)));
  }
  renderPlot(t) {
    const e = this.view(t), n = this.outside === "extrapolate", i = (v) => hf(e, at, v), o = (v) => On(v, "REAL"), a = (v) => i({ x: v, y: Js(t, v, n) }), r = (v) => v.map((f) => `${f.x},${f.y}`).join(" "), c = t[0], h = t[t.length - 1], u = (v, f, x) => {
      const g = x.length * 6.2 + 10, b = Math.min(Math.max(v + 8, at.left), at.w - at.right - g), w = Math.max(f - 24, at.top);
      return D`<g class="lbl" pointer-events="none"><rect x=${b} y=${w} width=${g} height="17" rx="5"></rect><text x=${b + 5} y=${w + 12.5}>${x}</text></g>`;
    }, d = this.live !== void 0 && Number.isFinite(this.live) ? this.live : null, p = d === null ? null : Js(t, d, n), m = this.drag;
    return y`<svg viewBox="0 0 ${at.w} ${at.h}" role="img" aria-label=${l("Characteristic")}
      @pointermove=${(v) => this.onMove(v)} @pointerup=${() => this.onUp()} @pointercancel=${() => this.onUp()}
      @dblclick=${(v) => this.onDbl(v, e)}>
      ${qs(e.xmin, e.xmax, 6).map((v) => {
      const f = i({ x: v, y: e.ymin });
      return D`<line class="grid" x1=${f.x} x2=${f.x} y1=${at.top} y2=${at.h - at.bottom}></line>
          <text class="tick" x=${f.x} y=${at.h - at.bottom + 14} text-anchor="middle">${o(v)}</text>`;
    })}
      ${qs(e.ymin, e.ymax, 5).map((v) => {
      const f = i({ x: e.xmin, y: v });
      return D`<line class="grid" x1=${at.left} x2=${at.w - at.right} y1=${f.y} y2=${f.y}></line>
          <text class="tick" x=${at.left - 5} y=${f.y + 3.5} text-anchor="end">${o(v)}</text>`;
    })}
      <line class="axis" x1=${at.left} x2=${at.w - at.right} y1=${at.h - at.bottom} y2=${at.h - at.bottom}></line>
      <line class="axis" x1=${at.left} x2=${at.left} y1=${at.top} y2=${at.h - at.bottom}></line>
      <text class="tick" x=${at.w - at.right - 2} y=${at.h - at.bottom - 4} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${at.top + 8}>OUT</text>
      <polyline class="outer" points=${r([a(e.xmin), i(c)])}></polyline>
      <polyline class="outer" points=${r([i(h), a(e.xmax)])}></polyline>
      <polyline class="curve" points=${r(t.map(i))}></polyline>
      ${t.map((v, f) => {
      const x = i(v);
      return D`<g class="pt ${(m == null ? void 0 : m.i) === f ? "on" : ""}" tabindex="0" role="slider" aria-label=${l("Point {n}", { n: f + 1 })}
            aria-valuetext=${`${o(v.x)} → ${o(v.y)}`}
            @pointerdown=${(g) => this.onDown(g, f, e)} @keydown=${(g) => this.onKey(g, f, t, e)}>
          <circle class="hit" cx=${x.x} cy=${x.y} r="13"></circle>
          <circle class="dot" cx=${x.x} cy=${x.y} r="4.5"></circle>
          <title>${o(v.x)} → ${o(v.y)}</title></g>`;
    })}
      ${d !== null && p !== null ? D`<circle class="live" cx=${a(d).x} cy=${a(d).y} r="5.5" pointer-events="none"></circle>
            ${m ? "" : u(a(d).x, a(d).y, `IN ${o(d)} → ${o(p)}`)}` : ""}
      ${m && t[m.i] ? u(i(t[m.i]).x, i(t[m.i]).y, `${o(t[m.i].x)} → ${o(t[m.i].y)}`) : ""}
    </svg>`;
  }
  renderTable(t, e) {
    const n = (a, r, c) => this.emit(t.map((h, u) => u === a ? { ...h, [r]: c } : h)), i = (a, r) => {
      const c = e.get(a) === r || e.get(a) === "dup" && r === "x";
      return y`<input type="text" autocomplete="off" spellcheck="false" data-1p-ignore data-lpignore="true" class=${c ? "bad" : ""}
        aria-label=${`${r} ${a + 1}`} .value=${t[a][r]}
        @input=${(h) => n(a, r, h.target.value)}
        @change=${() => this.emit(An(this.rows()))} />`;
    }, o = df(t, this.stepsFor(t));
    return y`<div class="table">
      <div class="head"><span class="n">#</span><span>x · IN</span><span>y · OUT</span><span></span></div>
      <div class="rows">
        ${t.map(
      (a, r) => y`<div class="prow">
            <span class="n">${r + 1}</span>${i(r, "x")}${i(r, "y")}
            <button type="button" title=${l("Remove point")} aria-label=${l("Remove point")} ?disabled=${t.length <= Li}
              @click=${() => this.emit(el(t, r))}>✕</button>
          </div>`
    )}
      </div>
      <div class="tools">
        <button type="button" ?disabled=${!o} @click=${() => o && this.emit(o)}>+ ${l("Point")}</button>
        <span class="n">${t.length}/${Gs}</span>
        <label><input type="checkbox" .checked=${this.snap} @change=${(a) => this.snap = a.target.checked} />${l("Snap")}</label>
      </div>
    </div>`;
  }
  stepsFor(t) {
    const e = En(t).points;
    return e ? ai(Xr(e, this.outside === "extrapolate")) : { x: 1, y: 1 };
  }
  render() {
    const t = this.rows(), e = En(t);
    return y`<div class="wrap">
        ${e.points ? this.renderPlot(e.points) : y`<div class="none" style="flex:1 1 300px">${l("Fix the points to see the curve.")}</div>`}
        ${this.renderTable(t, e.problems)}
      </div>
      ${e.error ? y`<div class="err">${e.error}</div>` : N}`;
  }
};
Va.styles = Ut`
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
let un = Va;
ei([
  F()
], un.prototype, "value");
ei([
  F()
], un.prototype, "outside");
ei([
  F({ attribute: !1 })
], un.prototype, "live");
ei([
  R()
], un.prototype, "snap");
ei([
  R()
], un.prototype, "drag");
Dt("yaac-curve-editor", un);
var Kg = Object.defineProperty, vs = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Kg(t, e, i), i;
};
const Ka = class Ka extends Kt {
  constructor() {
    super(...arguments), this.blinds = "", this.texts = "", this.profiles = "", this.drafts = {};
  }
  rows() {
    const t = Fo(this.blinds);
    if (!t.ok) return null;
    if (t.rows.length || this.blinds.trim()) return t.rows;
    const e = Fo(JSON.stringify(this.fallback ?? []));
    return e.ok ? e.rows : [];
  }
  emit(t, e) {
    this.dispatchEvent(new CustomEvent("change", { detail: { key: t, value: JSON.stringify(e) }, bubbles: !0, composed: !0 }));
  }
  putBlinds(t) {
    this.emit("blinds", Ff(t));
  }
  putTexts(t) {
    this.emit("texts", nm(t));
  }
  onOverride(t, e, n) {
    const i = qf(n), o = { ...this.drafts };
    i.ok ? (delete o[e], this.drafts = o, this.putBlinds(ri(t, e, { override: i.value }))) : (o[e] = n, this.drafts = o);
  }
  renderBlinds(t) {
    const e = Wf(t), n = _h(t), i = (o) => o.target.value;
    return y`<div class="grid">
        <span></span><span class="head">${l("Name")}</span><span class="head">${l("Window")}</span><span class="head">${l("Door")}</span><span class="head">${l("Own settings (JSON)")}</span><span></span>
        ${t.map((o, a) => {
      const r = this.drafts[a], c = Number.isInteger(o.window) && o.window >= 0;
      return y`<span class="n">${a + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e.has(a) ? "bad" : ""} .value=${o.name} aria-label=${l("Name")}
              @change=${(h) => this.putBlinds(ri(t, a, { name: i(h).trim() }))} />
            <input type="text" inputmode="numeric" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "" : "bad"} .value=${String(o.window)} aria-label=${l("Window")}
              title=${l("Window number in the facade block, 0 = no glass geometry")}
              @change=${(h) => {
        const u = Gf(i(h));
        this.putBlinds(ri(t, a, { window: Number.isNaN(u) ? -1 : u }));
      }} />
            <input type="checkbox" .checked=${o.door} aria-label=${l("Door")} title=${l("The door input blocks this blind")}
              @change=${(h) => this.putBlinds(ri(t, a, { door: h.target.checked }))} />
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" spellcheck="false" class=${r !== void 0 ? "bad" : ""} placeholder='{"pos_shade": 20}'
              .value=${r ?? (o.override ? JSON.stringify(o.override) : "")} aria-label=${l("Own settings (JSON)")}
              @input=${(h) => this.onOverride(t, a, i(h))} />
            <span class="acts">
              <button type="button" title=${l("Move up")} ?disabled=${a === 0} @click=${() => this.putBlinds(ol(t, a, -1))}>↑</button>
              <button type="button" title=${l("Move down")} ?disabled=${a === t.length - 1} @click=${() => this.putBlinds(ol(t, a, 1))}>↓</button>
              <button type="button" title=${l("Delete row")} ?disabled=${t.length <= 1} @click=${() => this.putBlinds(Kf(t, a))}>✕</button>
            </span>`;
    })}
      </div>
      ${Object.keys(this.drafts).length ? y`<div class="err">${l("Own settings: a JSON object, e.g. pos_shade: 20")}</div>` : N}
      ${n.map((o) => y`<div class="err">${o}</div>`)}
      <div class="tools"><button type="button" ?disabled=${t.length >= Ys} @click=${() => this.putBlinds(Vf(t))}>+ ${l("Blind")}</button>
        <span>${t.length} / ${Ys}</span></div>`;
  }
  putProfiles(t) {
    this.emit("profiles", Jf(t));
  }
  renderSetting(t, e, n) {
    var u, d;
    const i = t[e], o = i.set[n], a = (u = this.schema) == null ? void 0 : u.fields[n], r = Ah(this.schema, n, o) !== void 0, c = (p) => this.putProfiles(As(t, e, { set: tm(i, n, p).set })), h = typeof (a == null ? void 0 : a.default) == "boolean" ? y`<input type="checkbox" .checked=${o === !0} aria-label=${l("Value")} @change=${(p) => c({ value: p.target.checked })} />` : (d = a == null ? void 0 : a.options) != null && d.length ? y`<select class=${r ? "bad" : ""} aria-label=${l("Value")} @change=${(p) => c({ value: p.target.value })}>
              ${a.options.map((p) => y`<option value=${p} ?selected=${p === o}>${p}</option>`)}
            </select>` : y`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""} .value=${o === null ? "" : String(o)} aria-label=${l("Value")}
              title=${(a == null ? void 0 : a.unit) ?? ""}
              @change=${(p) => {
      const m = em(this.schema, n, p.target.value);
      m.ok && c({ value: m.value });
    }} />`;
    return y`<div class="srow">
      <input type="text" list="yaac-blind-setting-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${a || !this.schema ? "" : "bad"} .value=${n} aria-label=${l("Setting")}
        @change=${(p) => c({ key: p.target.value.trim() })} />
      ${h}
      <button type="button" title=${l("Delete row")} @click=${() => this.putProfiles(As(t, e, Qf(i, n)))}>✕</button>
    </div>`;
  }
  renderProfiles() {
    var i;
    const t = Eh(this.profiles);
    if (!t.ok) return y`<div class="err">${l("The profiles are not a valid list; fix them in the field below.")}</div>`;
    const e = t.rows, n = Oh(e, this.schema);
    return y`${e.length ? N : y`<div class="none">${l("No profiles: only the base settings apply.")}</div>`}
      ${e.map(
      (o, a) => y`<div class="prof">
          <div class="phead">
            <span class="n" title=${l("Profile index (input profile)")}>${a + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${o.name} aria-label=${l("Name")}
              @change=${(r) => this.putProfiles(As(e, a, { name: r.target.value.trim() }))} />
            <input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${String(o.max_h)} aria-label=${l("Max. hours")}
              title=${l("Hours until a manual profile falls back to the automatic one, 0 = unlimited")}
              @change=${(r) => this.putProfiles(As(e, a, { max_h: Number(r.target.value.trim() || "0") }))} />
            <span class="acts">
              <button type="button" title=${l("Move up")} ?disabled=${a === 0} @click=${() => this.putProfiles(rl(e, a, -1))}>↑</button>
              <button type="button" title=${l("Move down")} ?disabled=${a === e.length - 1} @click=${() => this.putProfiles(rl(e, a, 1))}>↓</button>
              <button type="button" title=${l("Delete row")} @click=${() => this.putProfiles(Zf(e, a))}>✕</button>
            </span>
          </div>
          ${Object.keys(o.set).map((r) => this.renderSetting(e, a, r))}
          <div class="tools"><button type="button" @click=${() => this.putProfiles(As(e, a, Yf(o, this.schema)))}>+ ${l("Setting")}</button></div>
        </div>`
    )}
      <datalist id="yaac-blind-setting-keys">${Object.keys(((i = this.schema) == null ? void 0 : i.fields) ?? {}).map((o) => y`<option value=${o}></option>`)}</datalist>
      ${n.map((o) => y`<div class="err">${o}</div>`)}
      <div class="tools"><button type="button" ?disabled=${e.length >= Qs} @click=${() => this.putProfiles(Xf(e))}>+ ${l("Profile")}</button>
        <span>${e.length} / ${Qs}</span></div>`;
  }
  renderTexts() {
    const t = Th(this.texts);
    if (!t.ok) return y`<div class="none">${l("The texts are not valid; fix them in the field below.")}</div>`;
    const e = t.rows, n = Ph(e);
    return y`${e.length ? N : y`<div class="none">${l("No own texts: the built-in texts of the language are used.")}</div>`}
      ${e.map(
      (i, o) => y`<div class="trow">
          <input type="text" list="yaac-blind-text-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${Ii.includes(i.key) ? "" : "bad"} .value=${i.key}
            @change=${(a) => this.putTexts(ll(e, o, { key: a.target.value.trim() }))} />
          <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${i.value} placeholder=${l("Text (placeholders in curly braces are filled in)")}
            @change=${(a) => this.putTexts(ll(e, o, { value: a.target.value }))} />
          <button type="button" title=${l("Delete row")} @click=${() => this.putTexts(im(e, o))}>✕</button>
        </div>`
    )}
      <datalist id="yaac-blind-text-keys">${Ii.map((i) => y`<option value=${i}></option>`)}</datalist>
      ${n.map((i) => y`<div class="err">${i}</div>`)}
      <div class="tools"><button type="button" @click=${() => this.putTexts(sm(e))}>+ ${l("Text")}</button></div>`;
  }
  render() {
    const t = this.rows();
    return y`${t ? this.renderBlinds(t) : y`<div class="err">${l("The blinds are not a valid list; fix them in the field below.")}</div>`}
      <h4>${l("Profiles")}</h4>${this.renderProfiles()}
      <h4>${l("Own texts")}</h4>${this.renderTexts()}`;
  }
};
Ka.styles = Ut`
    :host { display: block; }
    .grid { display: grid; grid-template-columns: 1.4em minmax(7em, 1fr) 5em 3.6em minmax(8em, 1.4fr) auto; gap: 4px; align-items: center; }
    .head { font-size: 11px; color: var(--yaac-muted); font-weight: 600; }
    .n { font-size: 11px; color: var(--yaac-muted); text-align: right; }
    input[type="text"] { box-sizing: border-box; width: 100%; min-width: 0; height: 28px; padding: 0 6px; border-radius: 6px; border: 1px solid var(--yaac-border);
      background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); }
    input.bad { border-color: var(--yaac-error); }
    input[type="checkbox"] { accent-color: var(--yaac-accent); margin: 0 auto; }
    button { height: 28px; min-width: 28px; border-radius: 6px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); cursor: pointer; font: inherit; font-size: 12px; }
    button:disabled { opacity: 0.45; cursor: default; }
    .acts { display: flex; gap: 2px; }
    .tools { margin-top: 6px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 12px; color: var(--yaac-muted); }
    .err { font-size: 12px; color: var(--yaac-error); margin-top: 4px; }
    h4 { margin: 14px 0 6px; font-size: 13px; }
    .trow { display: grid; grid-template-columns: minmax(8em, 12em) 1fr 28px; gap: 4px; align-items: center; margin-bottom: 4px; }
    .prof { border: 1px solid var(--yaac-border); border-radius: 8px; padding: 6px; margin-bottom: 6px; }
    .phead { display: grid; grid-template-columns: 1.4em minmax(7em, 1fr) 5em auto; gap: 4px; align-items: center; margin-bottom: 4px; }
    .srow { display: grid; grid-template-columns: minmax(8em, 1fr) minmax(6em, 1fr) 28px; gap: 4px; align-items: center; margin: 0 0 3px 1.4em; }
    .none { padding: 6px 0; color: var(--yaac-muted); font-size: 12px; }
  `;
let Ue = Ka;
vs([
  F()
], Ue.prototype, "blinds");
vs([
  F()
], Ue.prototype, "texts");
vs([
  F()
], Ue.prototype, "profiles");
vs([
  F({ attribute: !1 })
], Ue.prototype, "schema");
vs([
  F({ attribute: !1 })
], Ue.prototype, "fallback");
vs([
  R()
], Ue.prototype, "drafts");
Dt("yaac-blinds-editor", Ue);
const Xo = "SETPOINT_LEARN", Zo = [
  { key: "curve_heat", output: "CURVE_HEAT", ofs: "ofs_heat" },
  { key: "curve_cool", output: "CURVE_COOL", ofs: "ofs_cool" }
];
function vl(s, t) {
  return s === Xo && Zo.some((e) => e.key === t);
}
function qg(s, t) {
  return s.trim() ? fh(s, t) : { ok: !0, value: t === "" ? void 0 : "" };
}
function ci(s, t) {
  const e = typeof s == "number" ? s : typeof s == "string" && s.trim() ? Number(s.replace(",", ".")) : NaN;
  return Number.isFinite(e) ? e : t;
}
function Gg(s, t, e, n) {
  let i = ci(s, -15), o = ci(t, 25), a = ci(e, 5);
  (!(o > i) || !(a > 0) || Math.floor((o - i) / a + 1e-6) + 1 > 20) && ([i, o, a] = [-15, 25, 5]);
  const r = yt(ci(n, 0)), c = [], h = Math.floor((o - i) / a + 1e-6);
  for (let u = 0; u <= h; u++) c.push(Number((i + u * a).toFixed(6)));
  return o - c[c.length - 1] > 1e-6 && c.push(o), c.map((u) => `${yt(u)}:${r}`).join("; ");
}
function Jg(s) {
  return s.touched ? s.param : typeof s.live == "string" && s.live.trim() ? s.live : s.param.trim() ? s.param : s.flat;
}
function Xg(s) {
  return s.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, n = ""] = t.split("=", 2), i = e.trim().split(/\s+/), o = i.pop() ?? "";
    return { days: i.join(" "), time: o, value: n.trim() };
  });
}
function ko(s) {
  return s.filter((t) => t.time.trim()).map((t) => ({ ...t, key: Zg(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function Zg(s) {
  const [t, e = "0"] = s.split(":"), n = Number(t) * 60 + Number(e);
  return Number.isFinite(n) ? n : 9999;
}
function Hi(s) {
  return s === "BOOL" || s === "REAL" || s === "INT";
}
function Yg(s, t, e, n) {
  var f;
  const i = s.block(t), o = i && s.catalog.get(i.type);
  if (!i || !(o != null && o.code) || !e.params) return { patch: e, remove: [], add: [] };
  const a = zi(o, e.params), r = (x, g) => g in n[x] ? n[x][g] : g, c = [], h = [];
  for (const x of s.plan.wires) {
    if (x.to[0] !== t && x.from[0] !== t) continue;
    const g = x.to[0] === t ? r("in", x.to[1]) : x.to[1], b = x.from[0] === t ? r("out", x.from[1]) : x.from[1], w = x.from[0] === t ? b === null ? void 0 : a.outputs[b] : Ee(s, x.from[0], x.from[1], "out"), $ = x.to[0] === t ? g === null ? void 0 : a.inputs[g] : Ee(s, x.to[0], x.to[1], "in");
    g === null || b === null || !w || !$ || !ba(w, $) ? c.push(x) : (g !== x.to[1] || b !== x.from[1]) && (c.push(x), h.push({ ...structuredClone(x), from: [x.from[0], b], to: [x.to[0], g] }));
  }
  const u = { ...e }, d = (e.neg ?? i.neg ?? []).flatMap((x) => {
    const g = r("in", x);
    return g !== null && a.inputs[g] === "BOOL" ? [g] : [];
  });
  (d.length || (f = i.neg) != null && f.length) && (u.neg = d);
  const p = (x, g) => {
    if (!x) return;
    const b = {};
    for (const [w, $] of Object.entries(x)) {
      const E = r("out", w), O = E === null ? void 0 : a.outputs[E], B = O && g(O, $);
      E !== null && B && (b[E] = B);
    }
    return b;
  }, m = p(e.expose ?? i.expose, (x, g) => Hi(x) ? g : null);
  m && (u.expose = m);
  const v = p(e.hand ?? i.hand, (x, g) => Hi(x) ? g : g.on ? { ...g, ha: !1 } : null);
  return v && (u.hand = v), { patch: u, remove: c, add: h };
}
var Qg = Object.defineProperty, Zi = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Qg(t, e, i), i;
};
const qa = class qa extends Kt {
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
qa.styles = Ut`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let Ln = qa;
Zi([
  F()
], Ln.prototype, "value");
Zi([
  F({ attribute: !1 })
], Ln.prototype, "errors");
Zi([
  R()
], Ln.prototype, "loaded");
Zi([
  R()
], Ln.prototype, "failed");
Dt("yaac-code-editor", Ln);
function ty(s) {
  const t = Math.max(s.inputs.length, s.outputs.length);
  return Array.from({ length: t }, (e, n) => [s.inputs[n] ?? null, s.outputs[n] ?? null]);
}
function ey(s, t = {}, e = /* @__PURE__ */ new Set()) {
  const n = bi(s, t), i = new Map(n.filter((c) => c.input).map((c) => [c.key, c])), o = Object.entries(se(s, t)).map(([c, h]) => {
    const u = i.get(c), d = (u == null ? void 0 : u.default) ?? null, p = c in t ? t[c] : d, m = e.has(c);
    return {
      name: c,
      label: Gt(s, c),
      type: h,
      bundle: Ze(s, "in", c),
      desc: s.port_desc[c] ?? "",
      value: m ? "" : yt(p),
      changed: !m && c in t && yt(t[c]) !== yt(d),
      wired: m
    };
  }), a = Object.entries(s.outputs).map(([c, h]) => ({
    name: c,
    label: Gt(s, c),
    type: h,
    bundle: Ze(s, "out", c),
    desc: s.port_desc[c] ?? "",
    value: "",
    changed: !1,
    wired: !1
  })), r = n.filter((c) => !c.input && ah(c, t)).map((c) => {
    const h = c.key in t ? t[c.key] : c.default;
    return {
      key: c.key,
      desc: c.desc,
      value: yt(h),
      def: yt(c.default),
      unit: c.meta.unit ?? "",
      changed: yt(h) !== yt(c.default)
    };
  });
  return { inputs: o, outputs: a, params: r };
}
const ny = Ut`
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
  .t-DATA.bundle { --bh-pin: var(--yaac-bundle); }
  /* pin: a line from the text to the block at the height of the port name, a dot at the open end */
  .bh-pin { position: relative; }
  .bh-pin:not(.none)::before { content: ""; position: absolute; left: 0; right: 0; top: 15px; height: 2px; background: var(--bh-pin); }
  .bh-pin:not(.none)::after { content: ""; position: absolute; top: 12px; width: 8px; height: 8px; border-radius: 50%; background: var(--bh-pin); }
  .bh-pin.bundle::after { border-radius: 2px; }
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
`, Os = "FACADE", Yo = ["ovh_depth", "ovh_height", "wall_l_depth", "wall_l_height", "wall_r_x", "wall_r_depth", "wall_r_height"], Qo = ["win_x", "win_w", "win_bottom", "win_top"], Ts = 16, za = 180, Ae = (s) => s * Math.PI / 180, bl = (s) => s * 180 / Math.PI, Zn = (s, t) => (s % t + t) % t;
function sy(s, t, e) {
  const n = s / 864e5 + 24405875e-1 - 2451545, i = Ae(Zn(357.529 + 0.98560028 * n, 360)), o = Zn(280.459 + 0.98564736 * n, 360), a = Ae(Zn(o + 1.915 * Math.sin(i) + 0.02 * Math.sin(2 * i), 360)), r = Ae(23.439 - 36e-8 * n), c = Math.atan2(Math.cos(r) * Math.sin(a), Math.cos(a)), h = Math.asin(Math.sin(r) * Math.sin(a)), u = Zn(18.697374558 + 24.06570982441908 * n, 24), d = Ae(u * 15 + e) - c, p = Ae(t), m = Math.sin(p) * Math.sin(h) + Math.cos(p) * Math.cos(h) * Math.cos(d), v = bl(Math.asin(Math.max(-1, Math.min(1, m)))), f = Math.atan2(-Math.sin(d), Math.tan(h) * Math.cos(p) - Math.sin(p) * Math.cos(d));
  return { elev: v, az: Zn(bl(f), 360) };
}
function Hh(s, t) {
  return Zn(s - t + 180, 360) - 180;
}
function ta(s, t = za) {
  const e = s.facade_az;
  return typeof e == "number" && Number.isFinite(e) ? e : t;
}
function iy(s, t, e, n, i = za) {
  const o = (O) => {
    const B = s[O];
    return typeof B == "number" && Number.isFinite(B) ? B : 0;
  }, { win_x: a, win_w: r, win_bottom: c, win_top: h } = t, u = (O, B) => Array.from({ length: Ts }, (S, j) => {
    const q = a + (j + 0.5) / Ts * r;
    return { x0: a + j / Ts * r, x1: a + (j + 1) / Ts * r, bot: O(q), top: B };
  }), d = Hh(n, ta(s, i));
  if (e <= 0 || Math.abs(d) >= 89.5) return { lit: 0, strips: u(() => c, c) };
  if (!Object.keys(s).length || h <= c) return { lit: 1, strips: h > c ? u(() => c, h) : [] };
  const p = Math.tan(Ae(e));
  let m = h;
  o("ovh_depth") > 0 && (m = Math.min(m, (o("ovh_height") || h) - o("ovh_depth") * p / Math.cos(Ae(d))));
  const v = d < 0 ? "l" : "r", f = o(`wall_${v}_depth`), x = o(`wall_${v}_height`), g = o("wall_r_x"), b = Math.sin(Ae(Math.abs(d))), $ = u((O) => {
    const B = d < 0 ? O : g - O;
    let S = c;
    return f > 0 && (d < 0 || g > 0) && b > 0.01 && B < f * b / Math.cos(Ae(d)) && (S = Math.max(S, (x || 1 / 0) - Math.max(B, 0) * p / b)), S;
  }, m), E = $.reduce((O, B) => O + Math.max(0, B.top - B.bot), 0);
  return { lit: Math.min(E / Ts / (h - c), 1), strips: $ };
}
const Ns = (s) => typeof s == "number" && Number.isFinite(s) ? s : 0;
function oy(s) {
  return Array.isArray(s) ? s.filter((t) => !!t && typeof t == "object" && !Array.isArray(t)).map((t) => ({ name: typeof t.name == "string" ? t.name : "", win_x: Ns(t.win_x), win_w: Ns(t.win_w), win_bottom: Ns(t.win_bottom), win_top: Ns(t.win_top) })) : [];
}
function xl(s) {
  const t = s.trim();
  if (!t) return [];
  const e = jn(t);
  return e.ok && Array.isArray(e.value) ? oy(e.value) : null;
}
function ay(s) {
  return JSON.stringify(s);
}
function ry(s) {
  const t = {};
  for (const n of Yo) t[n] = Jt(String(s[n] ?? "")) ?? 0;
  const e = Jt(String(s.facade_az ?? ""));
  return t.facade_az = e, t;
}
function $i(s, t) {
  const e = s.name.trim();
  return e ? `${t + 1} ${e}` : String(t + 1);
}
function ly(s, t) {
  const e = s[s.length - 1];
  return e ? { name: t, win_x: cy(e.win_x + e.win_w), win_w: e.win_w, win_bottom: e.win_bottom, win_top: e.win_top } : { name: t, win_x: 0, win_w: 1, win_bottom: 0, win_top: 2 };
}
const cy = (s) => Math.round(s * 1e3) / 1e3;
function wl(s) {
  const t = Qo.filter((e) => !(s[e] >= 0));
  return s.win_top <= s.win_bottom && t.push("top"), t;
}
function So(s, t) {
  const e = (c) => Math.max(0, Ns(s[c])), n = t.map((c) => c.win_x + c.win_w), i = Math.min(0, ...t.map((c) => c.win_x)), o = Math.max(i + 1, e("wall_r_x"), ...n), a = Math.max(0.5, e("ovh_depth"), e("wall_l_depth"), e("wall_r_depth")), r = Math.max(2, e("ovh_height"), e("wall_l_height"), e("wall_r_height"), ...t.map((c) => c.win_top));
  return { x0: i, x1: o, depth: a, height: r };
}
function $l(s, t) {
  const e = Ae(s - t);
  return { dx: Math.sin(e), dy: -Math.cos(e) };
}
function hy(s, t) {
  const [e, n, i] = s.split("-").map(Number);
  return new Date(e, (n || 1) - 1, i || 1, Math.floor(t / 60), t % 60).getTime();
}
function dy(s) {
  const t = (e) => String(e).padStart(2, "0");
  return `${s.getFullYear()}-${t(s.getMonth() + 1)}-${t(s.getDate())}`;
}
function uy(s) {
  const t = (e) => String(e).padStart(2, "0");
  return `${t(Math.floor(s / 60))}:${t(s % 60)}`;
}
var py = Object.defineProperty, Un = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && py(t, e, i), i;
};
const ke = 360, re = 26, Zt = 0.14, hi = 0.55, be = (s) => (Math.round(s * 10) / 10).toFixed(1), kl = (s) => `${Math.round(s * 100)} %`, Sl = { lat: 48.14, lon: 11.58 }, Ga = class Ga extends Kt {
  constructor() {
    super(...arguments), this.geo = {}, this.windows = [], this.lat = null, this.lon = null, this.date = dy(/* @__PURE__ */ new Date()), this.minutes = Math.round(((/* @__PURE__ */ new Date()).getHours() * 60 + (/* @__PURE__ */ new Date()).getMinutes()) / 5) * 5, this.view = "front", this.pendingMinutes = null, this.onTime = (t) => {
      const e = this.pendingMinutes === null;
      this.pendingMinutes = Number(t.target.value), e && requestAnimationFrame(() => {
        this.pendingMinutes !== null && (this.minutes = this.pendingMinutes), this.pendingMinutes = null;
      });
    };
  }
  /** Sun position of the preview time. */
  sun() {
    const t = this.lat ?? Sl.lat, e = this.lon ?? Sl.lon, { elev: n, az: i } = sy(hy(this.date, this.minutes), t, e), o = Hh(i, ta(this.geo));
    return { elev: n, az: i, g: o, on: n > 0 && Math.abs(o) < 89.5 };
  }
  render() {
    const t = this.sun(), e = this.windows.map((o) => iy(this.geo, o, t.elev, t.az)), n = [
      ["front", l("Inside"), l("View from inside")],
      ["top", l("Top"), l("Top view (outside up)")],
      ["side", l("Side"), l("Side cut (outside right)")]
    ], i = this.view === "top" ? this.topView(t, e) : this.view === "side" ? this.sideView(t) : this.frontView(e);
    return y`<div class="bar"><div class="tabs" role="tablist" aria-label=${l("Drawing")}>
        ${n.map(
      ([o, a, r]) => y`<button type="button" role="tab" title=${r} aria-selected=${this.view === o ? "true" : "false"}
            @click=${() => this.view = o}>${a}</button>`
    )}
        </div>
        <span class="cap">${n.find(([o]) => o === this.view)[2]}</span>
      </div>
      <div class="drawing" role="tabpanel">${i}</div>
      ${this.renderPreview(t, e)}`;
  }
  renderPreview(t, e) {
    const n = t.g < 0 ? l("from the left") : l("from the right"), i = typeof this.geo.facade_az != "number";
    return y`<div class="preview">
      <div class="when">
        <input id="fd" type="date" aria-label=${l("Date")} .value=${this.date} @change=${(o) => this.date = o.target.value || this.date} />
        <label for="ft" class="time">${uy(this.minutes)}</label>
        <input id="ft" type="range" min="0" max="1439" step="1" .value=${String(this.minutes)} aria-label=${l("Time")}
          @input=${this.onTime} />
      </div>
      <div class="chips">
        ${this.windows.length ? this.windows.map(
      (o, a) => y`<span class="chip ${e[a].lit > 0 ? "sunny" : ""}" title=${l("sunlit")}>${$i(o, a)} <b>${kl(e[a].lit)}</b></span>`
    ) : y`<span class="readout">${l("Add windows to see the sunlit share of the glass.")}</span>`}
      </div>
      <div class="readout">
        ${l("Sun elevation {elev}°, azimuth {az}°", { elev: be(t.elev), az: be(t.az) })} ·
        ${t.elev <= 0 ? l("below the horizon") : t.on ? `${Math.round(Math.abs(t.g))}° ${n}` : l("not on the facade")}
        ${i ? y` · ${l("facade azimuth empty: preview with {az}°", { az: za })}` : N}
        ${this.lat === null ? y` · ${l("location unknown: preview for Munich")}` : N}
      </div>
    </div>`;
  }
  // -- top view: x to the right, outward up, room below the glass line ------------------
  topView(t, e) {
    const n = this.geo, i = So(n, this.windows), o = i.x0 - Zt - 0.3, a = i.x1 + Zt + 0.3, r = (ke - 2 * re) / (a - o), c = i.depth + 0.4, h = re + 26, u = Math.round((c + hi) * r + h + re), d = (S) => re + (S - o) * r, p = (S) => h + (c - S) * r, m = (S) => Math.max(0, Number(n[S]) || 0), v = m("wall_r_x") || i.x1, f = ta(n), x = (S, j, q, ut) => j > 0 ? D`<rect class="wall ${q > 0 ? "low" : ""}" x=${d(S)} y=${p(j)} width=${Zt * r} height=${j * r} />
          <text class="lbl mid" x=${d(S + Zt / 2)} y=${p(j) - 4}>${ut} ${be(j)} m</text>` : N, g = ke - 12, b = 6, w = $l(0, f), $ = $l(t.az, f), E = { x: d((i.x0 + v) / 2), y: p(i.depth / 2) }, O = Math.min(ke, u) / 2 - 16, B = { x: E.x + $.dx * O, y: E.y + $.dy * O };
    return D`<svg viewBox="0 0 ${ke} ${u}" role="img" aria-label=${l("Top view (outside up)")}>
      <rect class="room" x=${d(o)} y=${p(0)} width=${(a - o) * r} height=${hi * r} />
      <text class="lbl" x=${d(o) + 4} y=${p(-hi) - 4}>${l("inside")}</text>
      ${m("ovh_depth") > 0 ? D`<rect class="ceil" x=${d(Math.min(0, i.x0))} y=${p(m("ovh_depth"))} width=${(v - Math.min(0, i.x0)) * r} height=${m("ovh_depth") * r} />
          <text class="lbl end" x=${d(v) - 6} y=${p(m("ovh_depth")) + 12}>${l("ceiling")} ${be(m("ovh_depth"))} m</text>` : N}
      ${t.on ? this.windows.map((S) => {
      const j = d(S.win_x + S.win_w / 2);
      return D`<line class="ray" x1=${j} y1=${p(0)} x2=${j + $.dx * 2 * O} y2=${p(0) + $.dy * 2 * O} />`;
    }) : N}
      ${x(-Zt, m("wall_l_depth"), m("wall_l_height"), l("left"))}
      ${m("wall_r_x") > 0 ? x(m("wall_r_x"), m("wall_r_depth"), m("wall_r_height"), l("right")) : N}
      <line class="glassline" x1=${d(o)} y1=${p(0)} x2=${d(a)} y2=${p(0)} />
      ${this.windows.map((S, j) => {
      const q = d(S.win_x), ut = d(S.win_x + S.win_w);
      return D`<line class="glass-top" x1=${q + 1} y1=${p(0)} x2=${ut - 1} y2=${p(0)} />
          ${e[j].lit > 0 ? D`<line class="glass-top" style="stroke:#facc15" x1=${q + 1} y1=${p(0)} x2=${q + 1 + (ut - q - 2) * e[j].lit} y2=${p(0)} />` : N}
          <text class="lbl mid" x=${(q + ut) / 2} y=${p(0) + 14}>${$i(S, j)}</text>`;
    })}
      <circle cx=${d(0)} cy=${p(0)} r="3" fill="var(--yaac-error)" />
      <g class="compass">
        <circle cx=${g - 10} cy=${b + 10} r="14" />
        <line class="needle" x1=${g - 10} y1=${b + 10} x2=${g - 10 + w.dx * 11} y2=${b + 10 + w.dy * 11} />
        <text class="lbl strong mid" x=${g - 10 + w.dx * 22} y=${b + 13 + w.dy * 22}>N</text>
      </g>
      <text class="lbl strong" x="8" y="18">↑ ${l("facade")} ${Math.round(f)}°</text>
      ${t.elev > 0 ? D`<circle class="sun ${t.on ? "" : "off"}" cx=${Math.min(ke - 8, Math.max(8, B.x))} cy=${Math.min(u - 8, Math.max(8, B.y))} r="7" />` : N}
    </svg>`;
  }
  // -- view from inside: x to the right, height up --------------------------------------
  frontView(t) {
    const e = this.geo, n = So(e, this.windows), i = n.x0 - Zt - 0.3, o = n.x1 + Zt + 0.3, a = (ke - 2 * re) / (o - i), r = n.height + 0.35, c = Math.round(r * a + 2 * re), h = (f) => re + (f - i) * a, u = (f) => re + (r - f) * a, d = (f) => Math.max(0, Number(e[f]) || 0), p = d("wall_r_x") || n.x1, m = (f, x, g) => x > 0 ? D`<rect class="wall ${g > 0 ? "low" : ""}" x=${h(f)} y=${u(g || r)} width=${Zt * a} height=${(g || r) * a} />` : N, v = d("ovh_depth") > 0 ? d("ovh_height") || Math.max(0, ...this.windows.map((f) => f.win_top)) : 0;
    return D`<svg viewBox="0 0 ${ke} ${c}" role="img" aria-label=${l("View from inside")}>
      ${v > 0 ? D`<rect class="slab" x=${h(Math.min(0, n.x0))} y=${u(v + Zt)} width=${(p - Math.min(0, n.x0)) * a} height=${Zt * a} />
          <text class="lbl" x=${h(Math.min(0, n.x0)) + 4} y=${u(v + Zt) - 4}>${l("ceiling")} ${be(v)} m</text>` : N}
      ${m(-Zt, d("wall_l_depth"), d("wall_l_height"))}
      ${d("wall_r_x") > 0 ? m(d("wall_r_x"), d("wall_r_depth"), d("wall_r_height")) : N}
      ${d("wall_l_depth") > 0 && d("wall_l_height") > 0 ? D`<text class="lbl" x=${h(0) + 3} y=${u(d("wall_l_height")) - 3}>${be(d("wall_l_height"))} m</text>` : N}
      ${d("wall_r_x") > 0 && d("wall_r_depth") > 0 && d("wall_r_height") > 0 ? D`<text class="lbl end" x=${h(d("wall_r_x")) - 3} y=${u(d("wall_r_height")) - 3}>${be(d("wall_r_height"))} m</text>` : N}
      ${this.windows.map((f, x) => f.win_top > f.win_bottom && f.win_w > 0 ? D`<rect class="glass" x=${h(f.win_x)} y=${u(f.win_top)} width=${f.win_w * a} height=${(f.win_top - f.win_bottom) * a} />
          ${t[x].strips.map((b) => {
      const w = Math.max(b.bot, f.win_bottom), $ = Math.min(b.top, f.win_top);
      return $ > w ? D`<rect class="lit" x=${h(b.x0)} y=${u($)} width=${(b.x1 - b.x0) * a + 0.4} height=${($ - w) * a} />` : N;
    })}
          <text class="lbl strong mid" x=${h(f.win_x + f.win_w / 2)} y=${u(f.win_top) + 12}>${$i(f, x)}</text>
          <text class="lbl strong mid" x=${h(f.win_x + f.win_w / 2)} y=${u(f.win_bottom) - 6}>${kl(t[x].lit)}</text>` : N)}
      <line class="floor" x1=${h(i)} y1=${u(0)} x2=${h(o)} y2=${u(0)} />
      <circle cx=${h(0)} cy=${u(0)} r="3" fill="var(--yaac-error)" />
      <text class="lbl" x=${h(0) + 5} y=${u(0) + 13}>x = 0</text>
      ${d("wall_r_x") > 0 ? D`<text class="lbl end" x=${h(d("wall_r_x"))} y=${u(0) + 13}>${be(d("wall_r_x"))} m</text>` : N}
    </svg>`;
  }
  // -- side cut: out from the glass to the right, height up; the sun's profile ray --------
  sideView(t) {
    const e = this.geo, n = So(e, this.windows), i = (w) => Math.max(0, Number(e[w]) || 0), o = n.depth + 0.6, a = -hi, r = n.height + 0.35, c = Math.min((ke - 2 * re) / (o - a), 150 / r), h = Math.round(r * c + 2 * re), u = (w) => re + (w - a) * c + (ke - 2 * re - (o - a) * c) / 2, d = (w) => re + (r - w) * c, p = Math.max(0, ...this.windows.map((w) => w.win_top)), m = this.windows.length ? Math.min(...this.windows.map((w) => w.win_bottom)) : 0, v = i("ovh_depth"), f = v > 0 ? i("ovh_height") || p : 0, x = t.on ? Math.tan(t.elev * Math.PI / 180) / Math.cos(t.g * Math.PI / 180) : 0, g = v > 0 && t.on ? f - v * x : p, b = Math.min(p, g);
    return D`<svg viewBox="0 0 ${ke} ${h}" role="img" aria-label=${l("Side cut (outside right)")}>
      <rect class="room" x=${u(a)} y=${d(r)} width=${-a * c} height=${r * c} />
      <text class="lbl" x=${u(a) + 4} y=${d(r) + 12}>${l("inside")}</text>
      ${v > 0 ? D`<rect class="slab" x=${u(0)} y=${d(f + Zt)} width=${v * c} height=${Zt * c} />
          <text class="lbl end" x=${u(v)} y=${d(f) + 12}>${be(v)} m · ${be(f)} m</text>` : N}
      ${p > m ? D`<rect class="glass" x=${u(0) - 3} y=${d(p)} width="6" height=${(p - m) * c} />` : N}
      ${t.on && b > m ? D`<rect class="lit" x=${u(0) - 3} y=${d(b)} width="6" height=${(b - m) * c} />` : N}
      ${t.on ? D`<line class="ray" x1=${u(0)} y1=${d(Math.max(m, b))} x2=${u(o)} y2=${d(Math.max(m, b) + (o - 0) * x)} />` : N}
      <line class="floor" x1=${u(a)} y1=${d(0)} x2=${u(o)} y2=${d(0)} />
      ${t.on ? D`<text class="lbl end" x=${u(o) - 2} y=${d(0) - 4}>${l("profile angle {p}°", { p: be(Math.atan(x) * 180 / Math.PI) })}</text>` : N}
    </svg>`;
  }
};
Ga.styles = Ut`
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
let Oe = Ga;
Un([
  F({ attribute: !1 })
], Oe.prototype, "geo");
Un([
  F({ attribute: !1 })
], Oe.prototype, "windows");
Un([
  F({ attribute: !1 })
], Oe.prototype, "lat");
Un([
  F({ attribute: !1 })
], Oe.prototype, "lon");
Un([
  R()
], Oe.prototype, "date");
Un([
  R()
], Oe.prototype, "minutes");
Un([
  R()
], Oe.prototype, "view");
Dt("yaac-facade-view", Oe);
var fy = Object.defineProperty, ft = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && fy(t, e, i), i;
};
const Jn = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, Mo = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, _o = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, Ja = class Ja extends Te {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.baseUrl = "", this.liveInputs = {}, this.liveOutputs = {}, this.typeActions = !1, this.typeSheet = !1, this.codePolicy = null, this.site = null, this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.touchedCurves = /* @__PURE__ */ new Set(), this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.tp = {}, this.hexDraft = null, this.copied = !1, this.help = !1, this.winDraft = {}, this.descOpen = !1, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !this.multiline(t.composedPath()[0])) && (t.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = bi(this.entry, this.block.params);
    const t = this.block.params, e = this.rawFrom(t);
    this.raw = e;
    const n = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(t, o.key));
    this.fields.some((o) => o.kind === "json") && xp().then(() => {
      const o = { ...this.raw };
      for (const a of n) o[a.key] === JSON.stringify(t[a.key]) && (o[a.key] = mo(t[a.key]));
      this.raw = o;
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1, this.tp = { ...this.block.tparams ?? {} };
    const i = this.entry.code;
    if (i) {
      this.code = String(t.code ?? this.entry.params.code ?? ""), this.portsBefore = Qu("ports" in t ? t : this.entry.params, i.reserved), this.ports = this.portsBefore;
      const o = cp(th(i, t.limits), this.ports, this.code);
      this.limits = Object.fromEntries(Object.entries(o).map(([a, r]) => [a, String(r)]));
      for (const a of this.portsBefore.in) a.name in t && (e[a.name] = this.rawConst(a, t[a.name]));
      this.raw = e;
    }
    this.addEventListener("keydown", this.onKey);
  }
  /** Dialog texts of the param fields for stored params (missing ones show the default). */
  rawFrom(t) {
    const e = {};
    for (const n of this.fields) {
      const i = Object.prototype.hasOwnProperty.call(t, n.key), o = i ? t[n.key] : n.default;
      n.kind === "bool" ? e[n.key] = !!o : n.kind === "json" ? e[n.key] = i ? mo(o) : "" : n.kind === "optional" ? e[n.key] = o == null ? "" : n.type === "BOOL" ? String(!!o) : yt(o) : n.kind === "number" ? e[n.key] = i ? yt(o) : "" : e[n.key] = String(o ?? "");
    }
    return e;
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
    if (this.entry.type === Sn) {
      const e = String(this.raw[Re] ?? "");
      return this.fields.map((n) => n.meta.group ? { ...n, default: Ku(this.entry, e, n.key) } : n);
    }
    if (!this.entry.code) return this.fields;
    const t = zi(this.entry, { ports: qn(this.ports) });
    return bi(t, {}).filter((e) => e.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((t) => t.from !== void 0 && this.wired.has(t.from)).map((t) => t.name)) : this.wired;
  }
  rawConst(t, e) {
    return t.type === "BOOL" ? !!e : e == null ? "" : t.type === "DATA" ? JSON.stringify(e) : t.type === "TEXT" ? String(e) : yt(e);
  }
  parsed() {
    return this.currentFields().map((t) => ({ f: t, r: vl(this.entry.type, t.key) ? qg(String(this.rawOf(t)), String(t.default ?? "")) : this.isCurve(t) ? fh(String(this.rawOf(t)), String(t.default)) : this.checkBlinds(t, Fr(t, this.rawOf(t))) }));
  }
  /** BLINDS: `blinds` and `texts` are checked like the engine (names, count, text keys). */
  checkBlinds(t, e) {
    if (this.entry.type !== Uo || !e.ok || e.value === void 0) return e;
    const n = t.key === "blinds" ? (() => {
      const i = Fo(JSON.stringify(e.value));
      return i.ok ? _h(i.rows) : [l("Not valid JSON or YAML")];
    })() : t.key === "profiles" ? (() => {
      const i = Eh(JSON.stringify(e.value));
      return i.ok ? Oh(i.rows, this.cfgSchema) : [l("Not valid JSON or YAML")];
    })() : t.key === "texts" ? (() => {
      const i = Th(JSON.stringify(e.value));
      return i.ok ? Ph(i.rows) : [l("Not valid JSON or YAML")];
    })() : [];
    return n.length ? { ok: !1, error: n.join(" ") } : e;
  }
  /** The POINTS text of the characteristic curve (checked like the engine, sorted by x on apply). */
  isCurve(t) {
    return this.entry.type === "INTERP" && t.key === "POINTS";
  }
  apply(t = !1) {
    var u, d;
    const e = this.parsed();
    if (e.some(({ r: p }) => !p.ok) || this.idProblem() || this.codeProblems()) return;
    const n = this.entry.code, i = n ? this.limitValues() : {};
    if (n && !t && hp(n, this.block.params.limits, i)) {
      this.confirmLimits = !0;
      return;
    }
    const o = Cn in this.block.params ? { [Cn]: this.block.params[Cn] } : {};
    n && (o.code = this.code, o.ports = qn(this.ports), o.limits = vi(n, i));
    const a = this.wiredNow();
    for (const { f: p, r: m } of e)
      p.input && a.has(p.key) ? p.key in this.block.params && (o[p.key] = this.block.params[p.key]) : m.ok && m.value !== void 0 && (o[p.key] = m.value);
    const r = {};
    for (const [p, m] of Object.entries(this.expose)) {
      const v = {};
      (u = m.name) != null && u.trim() && (v.name = m.name.trim()), (d = m.unit) != null && d.trim() && (v.unit = m.unit.trim()), r[p] = v;
    }
    const c = {};
    for (const [p, m] of Object.entries(this.hand)) (m.on || m.ha) && (c[p] = { on: m.on, value: m.value, ha: !!m.ha });
    const h = { id: this.blockId.trim(), params: o, comment: this.comment.trim(), expose: r, hand: c };
    this.entry.retain && (h.retain = this.retain), this.typeSheet && (h.tparams = this.tparamsNow()), n && (h.portMap = ap(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: h }));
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
    this.raw = { ...this.raw, [t]: e }, vl(this.entry.type, t) && (this.touchedCurves = /* @__PURE__ */ new Set([...this.touchedCurves, t]));
  }
  renderInput(t, e) {
    var h;
    const n = this.rawOf(t), i = t.input && this.wiredNow().has(t.key), o = (u) => this.set(t.key, u.target.value), a = (u) => this.set(t.key, u.detail.value);
    if (t.kind === "entity")
      return y`<yaac-entity-picker .value=${String(n)} .states=${this.states} .entityRole=${Rg(this.entry, t.key)}
        @change=${(u) => this.set(t.key, u.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return y`<label class="check"><input type="checkbox" .checked=${!!n} ?disabled=${i}
        @change=${(u) => this.set(t.key, u.target.checked)} />${l(n ? "1 (on)" : "0 (off)")}</label>`;
    if (t.kind === "choice")
      return y`<select .value=${String(n)} @change=${o}>
        ${t.meta.options.map((u) => y`<option value=${u} ?selected=${u === String(n)}>${u}</option>`)}</select>`;
    const r = this.entry.cfg && t.meta.group ? this.cfgPlaceholder(t) : null;
    if (t.kind === "optional" && t.type === "BOOL")
      return y`<select .value=${String(n)} @change=${o}>
        <option value="" ?selected=${n === ""}>${r ?? l("empty: hold last value")}</option>
        <option value="false" ?selected=${n === "false"}>${l("0 (off)")}</option>
        <option value="true" ?selected=${n === "true"}>${l("1 (on)")}</option></select>`;
    if ((this.entry.category === "ref" || this.entry.category === "jump") && t.key === "name")
      return y`<yaac-combo placeholder=${this.entry.category === "jump" ? l("e.g. sun_shading") : l("e.g. setpoint_living")} .value=${String(n)} .options=${this.refNames} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && ((h = t.meta.suggest) != null && h.length))
      return y`<yaac-combo .value=${String(n)} .options=${t.meta.suggest} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const u = Xg(String(n)), d = (m, v, f) => this.set(t.key, ko(u.map((x, g) => g === m ? { ...x, [v]: f } : x))), p = (m, v, f, x) => y`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${x}" placeholder=${f} .value=${u[m][v]} @change=${(g) => d(m, v, g.target.value)} />`;
      return y`<div class="program">
        ${u.map(
        (m, v) => y`<div class="prow">
            ${p(v, "days", l("daily"), "7em")} ${p(v, "time", "06:00", "4.5em")} = ${p(v, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(t.key, ko(u.filter((f, x) => x !== v)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, ko([...u, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${e ? y`<input type="text" class="bad" .value=${String(n)} @input=${o} />` : N}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const u = String(this.raw.entity_id ?? "");
      return y`<yaac-combo .value=${String(n)} placeholder=${l("empty = state")} .options=${Ig(this.states, u)} @change=${a}></yaac-combo>`;
    }
    const c = r ?? (t.kind === "optional" ? l("empty: hold last value") : t.kind === "number" || t.kind === "json" ? l("Default {value}", { value: yt(t.default) }) : "");
    return t.kind === "json" ? y`<textarea rows=${Math.min(10, Math.max(2, String(n).split(`
`).length + 1))} spellcheck="false" class=${e ? "bad" : ""} .value=${String(n)} placeholder=${i ? l("wired") : c}
        ?disabled=${i} @input=${o}></textarea>` : y`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(n)} placeholder=${i ? l("wired") : c} ?disabled=${i} @input=${o} />`;
  }
  /** The type parameters as they are edited now: only params this block still has. */
  tparamsNow() {
    const t = new Set(this.fields.filter((e) => !e.input).map((e) => e.key));
    return Object.fromEntries(Object.entries(this.tp).filter(([e]) => t.has(e)).map(([e, n]) => [e, n.trim()]));
  }
  /** Block type sheet: checkbox that offers the param to the instances, with its label. */
  renderTypeParam(t) {
    const e = t.key in this.tp, n = (i) => {
      const o = { ...this.tp };
      i === null ? delete o[t.key] : o[t.key] = i, this.tp = o;
    };
    return y`<div class="tparam">
      <label class="check"><input type="checkbox" .checked=${e}
        @change=${(i) => n(i.target.checked ? "" : null)} />${l("Type parameter")}</label>
      ${e ? y`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.tp[t.key]}
            placeholder=${l("Label on the block (empty = {name})", { name: t.key })} @input=${(i) => n(i.target.value)} />` : N}
    </div>`;
  }
  renderField(t, e) {
    const n = t.meta.unit ? y` <span class="unit">[${t.meta.unit}]</span>` : N;
    return y`<div class="row">
      <label title=${t.key}>${Gt(this.entry, t.key)}${n}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? y`<div class="err">${e}</div>` : N}
        ${t.desc || t.type === "DATA" || t.type === "TEXT" ? y`<div class="help">${t.desc || (t.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${t.input && this.wiredNow().has(t.key) ? ` · ${l("wired")}` : ""}</div>` : N}
        ${this.entry.type === Vs && t.key === "webhook_id" ? this.renderWebhookUrl() : N}
        ${this.typeSheet && !t.input ? this.renderTypeParam(t) : N}
      </div>
    </div>`;
  }
  /** Full URL of a webhook block with a copy button (from the id as typed). */
  renderWebhookUrl() {
    const t = String(this.raw.webhook_id ?? "").trim();
    if (!t) return y`<div class="help">${l("The id is made when the plan is saved.")}</div>`;
    const e = Up(t, this.baseUrl || location.origin), n = () => {
      var i;
      return void ((i = navigator.clipboard) == null ? void 0 : i.writeText(e).then(() => this.copied = !0).catch(() => {
      }));
    };
    return y`<div class="webhook-url">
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
    const t = Object.entries(this.entry.outputs).filter(([, n]) => Hi(n));
    if (!t.length || this.entry.type.startsWith("OUT_")) return N;
    const e = (n, i, o) => {
      var a;
      return y`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((a = this.expose[n]) == null ? void 0 : a[i]) ?? ""} placeholder=${o}
      @input=${(r) => this.setExpose(n, { ...this.expose[n], [i]: r.target.value })} />`;
    };
    return y`<h3>${l("Expose as HA sensor")}</h3>
      ${t.map(([n, i]) => {
      const o = n in this.expose;
      return y`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(a) => this.setExpose(n, a.target.checked ? {} : null)} />${Gt(this.entry, n)}</label>
          <div>
            ${o ? y`${e(n, "name", l("Name (empty = plan, block, output)"))}
                  ${i === "BOOL" ? N : e(n, "unit", l("Unit, e.g. °C"))}
                  <div class="help">${i === "BOOL" ? "binary_sensor" : "sensor"}, ${l("entity ID follows the name")}</div>` : y`<div class="help">${i}</div>`}
          </div>
        </div>`;
    })}`;
  }
  setHand(t, e) {
    const n = this.entry.outputs[t], i = this.hand[t] ?? { on: !1, value: n === "BOOL" ? !1 : 0, ha: !1 };
    this.hand = { ...this.hand, [t]: { ...i, ...e } };
  }
  /** Keep the state (timer, latch, ramp ...) across a Home Assistant restart; only blocks with a state. */
  renderRetain() {
    return this.entry.retain ? y`<h3>${l("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(t) => this.retain = t.target.checked} />${l("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? l("Continues where it stopped (time while HA is off does not count)") : l("Starts from scratch after a restart")}</div>` : N;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs).filter(([, e]) => Hi(e));
    return t.length ? y`<h3>${l("Manual mode")}</h3>
      ${t.map(([e, n]) => {
      const i = this.hand[e], o = n === "BOOL" ? y`<label class="check"><input type="checkbox" .checked=${!!(i != null && i.value)}
                @change=${(a) => this.setHand(e, { value: a.target.checked })} />${l("Manual value 1")}</label>` : y`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(i == null ? void 0 : i.value) === null || (i == null ? void 0 : i.value) === void 0 ? "" : String(i.value)} placeholder=${l("Manual value")}
                @input=${(a) => {
        const r = parseFloat(a.target.value);
        this.setHand(e, { value: Number.isFinite(r) ? r : 0 });
      }} />`;
      return y`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(i != null && i.on)}
            @change=${(a) => this.setHand(e, { on: a.target.checked })} />${Gt(this.entry, e)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(i != null && i.ha)}
              @change=${(a) => this.setHand(e, { ha: a.target.checked })} />${l("Controllable in HA")}</label>
            <div class="help">${i != null && i.on ? l("Output is at the manual value") : l("Automatic")}${i != null && i.ha ? ` · ${l("switch “… Manual” + {kind} “… Manual value”", { kind: n === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : N;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const n = this.liveInputs[e];
      if (this.wired.has(e) && typeof n == "number") return n;
      const i = this.fields.find((r) => r.key === e), o = i ? Fr(i, this.raw[e]) : null, a = o != null && o.ok && typeof o.value == "number" ? o.value : Number((i == null ? void 0 : i.default) ?? 0);
      return Number.isFinite(a) ? a : 0;
    };
    return { x0: t("IN_MIN"), x1: t("IN_MAX"), y0: t("OUT_MIN"), y1: t("OUT_MAX"), clamp: !!this.raw.clamp };
  }
  renderScale() {
    const t = this.liveInputs.IN;
    return y`<h3>${l("Characteristic")}</h3>
      <yaac-scale-chart .cfg=${this.scaleCfg()} .live=${typeof t == "number" ? t : void 0}></yaac-scale-chart>
      <div class="help">${l("Hover over the chart: IN → OUT.")} ${typeof t == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /** BLINDS: table of the blinds and the own texts, synced with the two JSON fields below. */
  renderBlinds() {
    const t = this.fields.find((e) => e.key === "blinds");
    return y`<h3>${l("Blinds")}</h3>
      <yaac-blinds-editor .blinds=${String(this.raw.blinds ?? "")} .profiles=${String(this.raw.profiles ?? "")} .schema=${this.cfgSchema} .texts=${String(this.raw.texts ?? "")} .fallback=${t == null ? void 0 : t.default}
        @change=${(e) => {
      const { key: n, value: i } = e.detail, o = jn(i);
      this.set(n, o.ok ? mo(o.value) : i);
    }}></yaac-blinds-editor>
      <div class="help">${l("One row per blind. The name is used in the status (pos_<name>, why_<name>); the order is the order in the block.")}</div>`;
  }
  /** INTERP: graphical editor of the points (table + plot), synced with the POINTS text field. */
  renderCurve() {
    const t = this.liveInputs.IN;
    return y`<h3>${l("Characteristic")}</h3>
      <yaac-curve-editor .value=${String(this.raw.POINTS ?? "")} .outside=${String(this.raw.OUTSIDE ?? "hold")}
        .live=${typeof t == "number" ? t : void 0}
        @change=${(e) => this.set("POINTS", e.detail.value)}></yaac-curve-editor>
      <div class="help">${l("Drag points or use the arrow keys; double-click the plot to add one. Rows are sorted by x.")} ${typeof t == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /**
   * SETPOINT_LEARN: the heating and cooling offset curves over the outdoor temperature in the
   * curve editor (online the learned ones); an edit goes to ``curve_heat``/``curve_cool`` and the
   * block takes it over.
   */
  renderLearnCurves() {
    const t = this.liveInputs.AT, e = { curve_heat: l("Heating offset curve"), curve_cool: l("Cooling offset curve") }, n = Zo.some((i) => typeof this.liveOutputs[i.output] == "string");
    return y`${Zo.map((i) => {
      const o = Jg({
        param: String(this.raw[i.key] ?? ""),
        touched: this.touchedCurves.has(i.key),
        live: this.liveOutputs[i.output],
        flat: Gg(this.raw.at_min, this.raw.at_max, this.raw.at_step, this.raw[i.ofs])
      });
      return y`<h3>${e[i.key]}</h3>
          <yaac-curve-editor .value=${o} .outside=${"hold"} .live=${typeof t == "number" ? t : void 0}
            @change=${(a) => this.set(i.key, a.detail.value)}></yaac-curve-editor>`;
    })}
      <div class="help">${l(n ? "Shows the learned curves (x: outdoor temperature °C, y: offset K). An edit replaces the learned curve when applied." : "Shows the curve params; the learned curves are shown in online mode. An edit replaces the learned curve when applied.")}
        ${typeof t == "number" ? l("Green dot: current value.") : ""}</div>`;
  }
  /**
   * COLOR/RGBWW: picker and hex code (R/G/B) and a slider plus number field per channel; all write the raw
   * channel constants. The big swatch shows the mixed colour (RGBWW: the approximated light).
   */
  renderMixer(t, e) {
    const n = this.wiredNow(), i = this.entry.input_defaults, o = Mf(this.raw, n, this.liveInputs, i, e), a = Gi(o, e), r = _a(o, e), c = Zs(o.slice(0, 3).map((f) => f ?? 0)), h = e.channels.every((f) => n.has(f)), u = Sa.every((f) => n.has(f)), d = this.hexDraft ?? yh(o) ?? "", p = this.hexDraft !== null && !Ma(this.hexDraft), m = (f, x = null) => {
      this.hexDraft = x, f && (this.raw = f);
    }, v = (f, x) => {
      const g = n.has(f), b = o[x], w = g ? void 0 : t.get(f);
      return y`<div class="mix-row">
        <label for="mix-${f}" title=${f}>${Gt(this.entry, f)}</label>
        <input id="mix-${f}" type="range" min="0" max=${ti(f, e)} step="1" class="ch-${f}" .value=${String(b ?? 0)} ?disabled=${g}
          aria-label=${Gt(this.entry, f)} @input=${($) => m(Ea(this.raw, n, f, Number($.target.value), e))} />
        <input type="text" inputmode="numeric" class="num ${w ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${Gt(this.entry, f)} ?disabled=${g}
          .value=${g ? b === null ? "" : String(b) : String(this.raw[f] ?? "")}
          placeholder=${g ? "–" : yt(i[f])} title=${g ? l("wired") : l("Default {value}", { value: yt(i[f]) })}
          @input=${($) => m(_f(this.raw, n, f, $.target.value, e))} />
        <span class="help">${g ? b === null ? l("wired") : `${l("wired")} · ${l("live")}` : N}</span>
        ${w ? y`<div class="err">${w}</div>` : N}
      </div>`;
    };
    return y`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${a ? "" : "unknown"}" style=${a ? `background:${a};color:${vh(a)}` : ""}
            title=${e.type === Xs ? l("Approximation of the light (RGB, white channels and brightness)") : ""}>${r ?? "?"}</div>
          <input type="color" .value=${c} ?disabled=${u} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(f) => m(nl(this.raw, n, f.target.value))} />
          <input type="text" class="hex ${p ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${d} ?disabled=${u}
            @input=${(f) => {
      const x = f.target.value;
      m(nl(this.raw, n, x), x);
    }}
            @change=${() => {
      p || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${e.channels.map(v)}</div>
        <div class="help">${h ? l("All channels are wired: the color comes from the inputs.") : e.channels.some((f) => n.has(f)) ? l("Only the unwired channels are set here; wired channels follow their wire.") : e.type === Xs ? l("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  // -- Balcony / facade -------------------------------------------------------------
  /** FACADE windows as typed (the raw ``windows`` text; unparseable = none). */
  facadeWindows() {
    return xl(String(this.raw.windows ?? "")) ?? [];
  }
  setWindows(t, e = {}) {
    this.winDraft = e, this.set("windows", ay(t));
  }
  /** One window cell typed: kept as text, the window takes the number when it parses. */
  typeWindowCell(t, e, n, i) {
    const o = t.map((a) => ({ ...a }));
    if (n === "name") o[e].name = i;
    else {
      const a = Jt(i);
      a !== null && (o[e][n] = a);
    }
    this.setWindows(o, n === "name" ? this.winDraft : { ...this.winDraft, [`${e}:${n}`]: i });
  }
  /** FACADE: a window cell does not parse or a window is not valid (Apply is disabled). */
  facadeProblems() {
    return Object.values(this.winDraft).some((t) => Jt(t) === null || Jt(t) < 0) ? !0 : this.facadeWindows().some((t) => wl(t).length > 0);
  }
  /** FACADE: facade azimuth, one drawing (tabs) with the sun preview, the window table, the balcony collapsed. */
  renderFacade(t) {
    var p, m;
    const e = this.facadeWindows(), n = xl(String(this.raw.windows ?? "")) === null, i = new Map(this.fields.map((v) => [v.key, v])), o = (v) => {
      const f = i.get(v);
      if (!f) return N;
      const x = t.get(v);
      return y`<div class="fac-field">
        <label title=${f.desc}>${v}${f.meta.unit ? y` <span class="unit">[${f.meta.unit}]</span>` : N}</label>
        ${this.renderInput(f, x)}
        ${x ? y`<div class="err">${x}</div>` : N}
      </div>`;
    }, a = i.get("facade_az"), r = t.get("facade_az"), c = ry(this.raw), h = (v) => Number(c[v]) || 0, u = [
      h("ovh_depth") > 0 ? `${l("ceiling")} ${yt(h("ovh_depth"))} m` : "",
      h("wall_l_depth") > 0 ? `${l("left")} ${yt(h("wall_l_depth"))} m` : "",
      h("wall_r_x") > 0 && h("wall_r_depth") > 0 ? `${l("right")} ${yt(h("wall_r_depth"))} m` : ""
    ].filter(Boolean), d = Yo.some((v) => t.get(v));
    return y`<h3>${l("Balcony / facade")}</h3>
      ${a ? y`<div class="fac-az">
            <label for="fac-az">facade_az <span class="unit">[°]</span></label>
            <input id="fac-az" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""}
              .value=${String(this.raw.facade_az ?? "")} placeholder=${l("empty")} @input=${(v) => this.set("facade_az", v.target.value)} />
            <div class="help">${a.desc}</div>
            ${r ? y`<div class="err">${r}</div>` : N}
          </div>` : N}
      <yaac-facade-view .geo=${c} .windows=${e} .lat=${((p = this.site) == null ? void 0 : p.lat) ?? null} .lon=${((m = this.site) == null ? void 0 : m.lon) ?? null}></yaac-facade-view>
      <details class="grp" ?open=${d}>
        <summary>${l("Balcony: ceiling and side walls")}<span class="sum">${u.length ? u.join(" · ") : l("none")}</span></summary>
        <div class="help">${l("All lengths in metres. Reference point (red dot): the inner face of the left wall at the glass, on the floor, seen from inside looking out; x runs to the right. Depth 0 = no wall or ceiling, wall height 0 = higher than the windows.")}</div>
        <div class="fac-fields">${Yo.map(o)}</div>
      </details>
      ${this.renderFacadeWindows(e, n)}`;
  }
  /** FACADE window table: number, name, the four lengths, delete. */
  renderFacadeWindows(t, e) {
    const n = (i, o, a) => {
      const r = this.winDraft[`${i}:${a}`], c = r !== void 0 && (Jt(r) === null || Jt(r) < 0);
      return y`<input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "bad" : ""}
        aria-label="${$i(o, i)} ${a}" .value=${r ?? String(o[a])}
        @input=${(h) => this.typeWindowCell(t, i, a, h.target.value)} />`;
    };
    return y`<h3>${l("Windows")}</h3>
      <div class="fac-win">
        <span class="hd wnum" title=${l("Window number: the window input of the blind template")}>#</span><span class="hd wname">${l("Name")}</span>${Qo.map((i) => y`<span class="hd">${i} [m]</span>`)}<span></span>
        ${t.map((i, o) => {
      const a = wl(i);
      return y`<span class="wnum" title=${l("Window number: the window input of the blind template")}>${o + 1}</span>
            <input class="wname" type="text" autocomplete="off" data-1p-ignore data-lpignore="true" maxlength="40" .value=${i.name}
              aria-label=${l("Name of window {n}", { n: o + 1 })} @input=${(r) => this.typeWindowCell(t, o, "name", r.target.value)} />
            ${Qo.map((r) => n(o, i, r))}
            <button type="button" title=${l("Delete window")} aria-label=${l("Delete window")} @click=${() => this.setWindows(t.filter((r, c) => c !== o))}>✕</button>
            ${a.length ? y`<div class="err">${a.includes("top") ? l("win_top must be above win_bottom") : l("Lengths must be numbers ≥ 0")}</div>` : N}`;
    })}
      </div>
      ${e ? y`<div class="err">${l("Not valid JSON or YAML")}</div>` : N}
      <div class="fac-win-bar">
        <button type="button" class="port-add" ?disabled=${t.length >= 20}
          @click=${() => this.setWindows([...t, ly(t, "")])}>+ ${l("Window")}</button>
        <div class="help">${l("# = the window input of a blind (1 = first, 0 = none: the sun counts as on the glass). Removing a window renumbers the ones after it.")}</div>
      </div>`;
  }
  // -- Settings block -------------------------------------------------------------------
  /** Settings block: another kind has other settings; values of the old kind are dropped. */
  changeKind(t) {
    t !== this.raw[Yt] && (this.entry = Gc(this.entry, { [Yt]: t }), this.fields = bi(this.entry, { [Yt]: t }), this.raw = this.rawFrom({ [Yt]: t }));
  }
  /** Placeholder of an empty settings param of a reading block: from CFG, else the schema default. */
  cfgPlaceholder(t) {
    const e = Gu(this.cfgSchema, t.key);
    if (e == null) return l("from CFG");
    const n = typeof e == "boolean" ? l(e ? "1 (on)" : "0 (off)") : yt(e);
    return l("from CFG / default: {value}", { value: n });
  }
  /** Settings params of a block that reads a Settings block: empty = the CFG value, else the default. */
  renderSettings(t) {
    const e = new Map(this.fields.map((n) => [n.key, n]));
    return y`<h3>${l("Settings (override)")}</h3>
      <div class="help">${l("Empty fields take the value of the Settings block at CFG, else the default. A value set here wins.")}</div>
      ${qu(this.entry, this.cfgSchema).map(({ title: n, keys: i }) => {
      const o = i.filter((a) => this.raw[a] !== "" && this.raw[a] !== void 0);
      return y`<details class="grp cfg-group" ?open=${o.length > 0 || i.some((a) => t.get(a))}>
          <summary>${n || l("Settings")}${o.length ? y`<span class="dev-badge">${l("{n} changed", { n: o.length })}</span>` : N}
            <span class="sum">${o.join(", ")}</span></summary>
          ${i.map((a) => e.get(a)).filter((a) => !!a).map((a) => this.renderField(a, t.get(a.key)))}
        </details>`;
    })}`;
  }
  /** Settings block: kind, preset (if the kind has some), then one collapsible group per topic
   * with its deviations marked. */
  renderCfg(t) {
    var u, d;
    const e = this.entry, n = this.currentParams(), i = String(this.raw[Re] ?? ""), o = String(this.raw[Yt] ?? ""), a = new Map(this.currentFields().map((p) => [p.key, p])), r = ((u = e.meta[Yt]) == null ? void 0 : u.options) ?? [], c = ((d = e.meta[Re]) == null ? void 0 : d.options) ?? [""], h = ma(e, { [Yt]: o });
    return y`<h3>${l("Settings")}</h3>
      <div class="cfg-preset">
        <label for="cfg-kind">${l("Kind")}</label>
        <select id="cfg-kind" class=${t.get(Yt) ? "bad" : ""} @change=${(p) => this.changeKind(p.target.value)}>
          ${(r.includes(o) ? r : [...r, o]).map((p) => y`<option value=${p} ?selected=${p === o}>${Vu(e, p)}</option>`)}
        </select>
      </div>
      ${h ? y`<div class="help">${h.texts.text}</div>` : y`<div class="err">${l("Unknown kind {kind}", { kind: o })}</div>`}
      ${c.length > 1 ? y`<div class="cfg-preset">
            <label for="cfg-preset">${(h == null ? void 0 : h.texts.preset) || l("Preset")}</label>
            <select id="cfg-preset" @change=${(p) => this.set(Re, p.target.value)}>
              ${c.map((p) => y`<option value=${p} ?selected=${p === i}>${Wu(e, p)}</option>`)}
            </select>
          </div>` : N}
      <div class="help">${l("Empty fields use the value shown in grey: the preset's, else the default. Only deviations are stored; a value set on the reading block (a blind's override input, an energy block's own setting) wins over these settings.")}</div>
      ${Fu(e).map(({ title: p, keys: m }) => {
      const v = Ju(e, n, m);
      return y`<details class="grp cfg-group" ?open=${m.some((f) => t.get(f))}>
          <summary>${p}${v.length ? y`<span class="dev-badge">${l("{n} changed", { n: v.length })}</span>` : N}
            <span class="sum">${v.join(", ")}</span></summary>
          <div class="cfg-grid">${m.map((f) => this.renderCfgField(a.get(f), t.get(f), Xc(e, n, f)))}</div>
        </details>`;
    })}`;
  }
  renderCfgField(t, e, n) {
    const i = t.meta.unit ? y` <span class="unit">[${t.meta.unit}]</span>` : N, o = `cfg-${t.key}`, a = this.rawOf(t), r = t.kind === "bool" ? y`<input id=${o} type="checkbox" .checked=${!!a} @change=${(h) => this.set(t.key, h.target.checked)} />` : y`<input id=${o} type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e ? "bad" : ""}
            .value=${String(a)} placeholder=${t.default === null ? l("auto") : yt(t.default)}
            @input=${(h) => this.set(t.key, h.target.value)} />`, c = l(n === "set" ? "Changed here" : n === "preset" ? "Changed by the preset" : "Default");
    return y`<div class="cfg-field ${n ?? ""}" title=${c}>
      <label for=${o}>${t.key}${i}</label>
      ${r}
      ${e ? y`<div class="err">${e}</div>` : N}
      ${t.desc ? y`<div class="help">${t.desc}</div>` : N}
    </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? Bg(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), n = new Map(e.map(({ f: u, r: d }) => [u.key, d.ok ? void 0 : d.error])), i = new Set(Zc(t)), o = this.fields.filter((u) => !u.input && !i.has(u.key) && ah(u, this.raw)), a = this.fields.filter((u) => u.input), r = this.idProblem(), c = this.wiredNow(), h = !!r || this.codeProblems() || t.type === Os && this.facadeProblems() || e.some(({ f: u, r: d }) => !d.ok && !(u.input && c.has(u.key)));
    return y`
      <div class="card ${t.code || t.type === Os || t.type === Sn || t.type === "INTERP" || t.type === Xo ? "wide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(u) => u.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>
          <button class="ghost-btn ${this.help ? "on" : ""}" title=${l("Help: what the inputs, outputs and parameters do")}
            aria-pressed=${this.help ? "true" : "false"} @click=${() => this.help = !this.help}>?</button>
          ${this.ghostButton()}</header>
        ${this.help ? this.renderHelp() : y`<div class="body">
          ${t.desc ? (t.type === Os || t.type === Sn) && !this.descOpen ? y`<p class="desc clamp" title=${l("Show the whole description")} @click=${() => this.descOpen = !0}>${t.desc}</p>` : y`<p class="desc">${t.desc}</p>` : N}
          ${r ? y`<p class="err">${r}</p>` : N}
          ${this.blockId.trim() !== this.block.id && !r && Object.keys(this.block.expose ?? {}).length ? y`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : N}
          ${this.warning() ? y`<p class="warn">${this.warning()}</p>` : N}
          ${t.code ? this.renderCode() : N}
          ${t.type === "INTERP" ? this.renderCurve() : N}
          ${t.type === Uo ? this.renderBlinds() : N}
          ${t.type === Xo ? this.renderLearnCurves() : N}
          ${o.length && t.type !== Os && t.type !== Sn ? y`<h3>${l("Parameters")}</h3>${o.map((u) => this.renderField(u, n.get(u.key)))}` : N}
          ${t.type === Os ? this.renderFacade(n) : N}
          ${t.type === Sn ? this.renderCfg(n) : N}
          ${i.size ? this.renderSettings(n) : N}
          ${nn(t.type) ? this.renderMixer(n, nn(t.type)) : N}
          ${a.length && !nn(t.type) ? y`<h3>${l("Constants at inputs")}</h3>${a.map((u) => this.renderField(u, n.get(u.key)))}` : N}
          ${t.type === "SCALE" ? this.renderScale() : N}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${t.type === "NOTE" ? l("Text") : t.type === "FRAME" ? l("Title") : l("Comment")}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2}
            placeholder=${t.type === "NOTE" ? l("Text of the note") : t.type === "FRAME" ? l("e.g. Outdoor temperature") : l("Shown below the block")} .value=${this.comment}
            @input=${(u) => this.comment = u.target.value}></textarea>
        </div>`}
        <footer>
          ${this.typeActions && t.type === "FRAME" ? y`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : N}
          ${this.typeActions && ee(t.type) ? y`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : N}
          <button @click=${() => this.close()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${h} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
        ${this.confirmLimits ? this.renderLimitConfirm() : N}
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
    if (!t) return y`<div class="bh-txt ${e}"></div>`;
    const n = e === "in" ? this.liveInputs[t.name] : void 0;
    return y`<div class="bh-txt ${e}">
      <div class="bh-name"><b>${t.label}</b> <span class="bh-type t-${t.type} ${t.bundle ? "bundle" : ""}">${t.bundle ? l("DATA bundle") : t.type}</span>
        ${t.wired ? y`<span class="bh-val">${l("wired")}${typeof n == "number" ? ` · ${yt(n)}` : ""}</span>` : e === "in" ? y`<span class="bh-val ${t.changed ? "set" : ""}">= ${t.value || "—"}</span>` : N}</div>
      <div class="help">${t.desc || l("No description")}</div></div>`;
  }
  renderHelp() {
    const t = this.entry, e = this.currentParams(), n = t.code ? zi(t, { ports: qn(this.ports) }) : t, i = ey(n, e, this.wiredNow()), o = ty(i), a = o.length;
    return y`<div class="body bh">
      ${t.desc ? y`<p class="desc">${t.desc}</p>` : N}
      ${a ? y`<div class="bh-cols"><h3 class="in">${i.inputs.length ? l("Inputs") : ""}</h3><span></span><span></span><span></span><h3 class="out">${i.outputs.length ? l("Outputs") : ""}</h3></div>
          <div class="bh-grid" style="--bh-color:${t.color}">
            ${o.map(([r, c], h) => y`
              ${this.renderHelpPort(r, "in")}
              <div class="bh-pin in ${r ? `t-${r.type}` : "none"} ${r != null && r.bundle ? "bundle" : ""} ${r != null && r.wired ? "wired" : ""}"></div>
              <div class="bh-body ${h === 0 ? "top" : ""} ${h === a - 1 ? "bottom" : ""}">
                <span class="pn">${(r == null ? void 0 : r.label) ?? ""}</span>
                ${h === 0 ? y`<span class="bh-sym" style="background:${t.color}">${t.symbol}</span>` : y`<span></span>`}
                <span class="pn r">${(c == null ? void 0 : c.label) ?? ""}</span></div>
              <div class="bh-pin out ${c ? `t-${c.type}` : "none"} ${c != null && c.bundle ? "bundle" : ""}"></div>
              ${this.renderHelpPort(c, "out")}`)}
          </div>` : N}
      ${i.params.length ? y`<h3>${l("Parameters")}</h3>
          <div class="bh-params">
            ${i.params.map((r) => y`<div class="bh-param">
              <div class="bh-name"><b>${r.key}</b>${r.unit ? y` <span class="unit">[${r.unit}]</span>` : N}</div>
              <div><span class="bh-val ${r.changed ? "set" : ""}">= ${r.value || "—"}</span>
                ${r.changed ? y`<span class="help"> · ${l("Default {value}", { value: r.def || "—" })}</span>` : N}
                <div class="help">${r.desc || l("No description")}</div></div></div>`)}
          </div>` : N}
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
    return Lr(t, e).size || po(this.ports, t.reserved).size || this.ports.in.length > e.ports || this.ports.out.length > e.ports ? !0 : Io(this.code) > e.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(t) {
    this.ports = t, this.code = sh(this.code, qn(t));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(t, e) {
    const n = ep(this.ports, t, e);
    n !== this.ports && (this.ports = n, this.code = gp(this.code, qn(n), t, n[t][n[t].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(t, e) {
    var o;
    const n = this.nameBefore;
    this.nameBefore = null;
    const i = (o = this.ports[t][e]) == null ? void 0 : o.name;
    !n || !i || n === i || po(this.ports, this.entry.code.reserved).has(`${t}:${e}`) || (this.code = pp(this.code, n, i));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(t, e, n) {
    const i = this.ports[t][e];
    if (t === "in" && i.name in this.raw && (n.name !== void 0 && n.name !== i.name || n.type && n.type !== i.type)) {
      const o = { ...this.raw };
      (!n.type || n.type === i.type) && (o[n.name] = o[i.name]), delete o[i.name], this.raw = o;
    }
    this.setPorts(sp(this.ports, t, e, n));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(t) {
    return this.raw[t.key] ?? (t.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const t = { code: this.code, ports: qn(this.ports), limits: vi(this.entry.code, this.limitValues()) };
        this.checkErrors = (await this.codeCheck(t)).errors;
      } catch (t) {
        this.checkErrors = [String(t.message ?? t)];
      } finally {
        this.checking = !1;
      }
    }
  }
  renderPortRow(t, e, n, i) {
    var u;
    const o = this.entry.code, a = this.ports[t], r = (d) => this.changePort(t, n, d), c = t === "in" && e.invalid === "default", h = (d) => {
      const p = rp(e.type, d);
      r({ default: p.ok ? p.value : d });
    };
    return y`<div class="prow port-row">
      <input type="text" class="pname ${i === "name" || i === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${e.name} @input=${(d) => r({ name: d.target.value.trim() })}
        @focus=${() => this.nameBefore = e.name} @change=${() => this.finishRename(t, n)} />
      <select aria-label=${l("Type")} .value=${fo(e)} @change=${(d) => r(op(d.target.value))}>
        ${o.types.map((d) => y`<option value=${d} ?selected=${d === fo(e)}>${d}</option>`)}
        ${o.types.includes("DATA") ? y`<option value=${Bi} ?selected=${fo(e) === Bi} title=${l("DATA with named values (e.g. from a Bundle block), drawn in its own colour")}>${l("DATA bundle")}</option>` : N}
      </select>
      ${t === "in" ? y`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${e.invalid ?? "skip"}
            @change=${(d) => r({ invalid: d.target.value })}>
            ${o.invalid.map((d) => {
      var p;
      return y`<option value=${d} ?selected=${d === (e.invalid ?? "skip")}>${((p = Mo[d]) == null ? void 0 : p.call(Mo)) ?? d}</option>`;
    })}
          </select>` : N}
      ${c ? y`<input type="text" class="pdef ${i === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${lp(e.type, e.default)}
            @change=${(d) => h(d.target.value)} />` : N}
      <button type="button" title=${l("Move up")} ?disabled=${n === 0} @click=${() => this.setPorts(Dr(this.ports, t, n, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${n === a.length - 1} @click=${() => this.setPorts(Dr(this.ports, t, n, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts(np(this.ports, t, n))}>✕</button>
      <input type="text" class="pdesc" autocomplete="off" data-1p-ignore data-lpignore="true" aria-label=${l("Description")}
        placeholder=${l("Description (tooltip)")} .value=${e.desc ?? ""} @change=${(d) => r({ desc: d.target.value })} />
      ${i ? y`<div class="err">${((u = _o[i]) == null ? void 0 : u.call(_o)) ?? i}</div>` : N}
    </div>`;
  }
  renderPorts(t) {
    const e = this.entry.code, n = this.limitValues().ports || e.limits.ports, i = po(this.ports, e.reserved), o = this.ports[t];
    return y`<h3>${l(t === "in" ? "Inputs" : "Outputs")}</h3>
      ${o.map((a, r) => this.renderPortRow(t, a, r, i.get(`${t}:${r}`)))}
      ${o.length > n ? y`<div class="err">${l("At most {n}", { n })}</div>` : N}
      <button type="button" class="port-add" ?disabled=${o.length >= n} @click=${() => this.addPortTo(t, n)}>
        + ${l(t === "in" ? "Input" : "Output")}</button>
      ${o.length === n ? y`<div class="help">${l("At most {n}: raise the limit under Limits for more.", { n })}</div>` : N}`;
  }
  renderLimits() {
    const t = this.entry.code, e = this.limitValues(), n = Lr(t, e), i = Object.keys(vi(t, e)).length;
    return y`<details class="limits" ?open=${i > 0 || n.size > 0}>
      <summary>${l("Limits")}${i ? ` (${l("{n} changed", { n: i })})` : ""}</summary>
      ${Object.keys(t.limits).map((o) => {
      var r;
      const a = n.get(o);
      return y`<div class="row">
          <label>${((r = Jn[o]) == null ? void 0 : r.call(Jn)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${a ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${a ? y`<div class="err">${this.limitProblemText(o, a)}</div>` : N}
            <div class="help">${l("Default {value}", { value: t.limits[o] })} · ${ga(t, o) ? l("no maximum") : l("max. {n}", { n: t.max[o] ?? "" })}</div>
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
    const t = this.entry.code, e = this.codePolicy, n = this.limitValues(), i = Io(this.code), o = dp(this.checkErrors ?? []), a = () => this.renderRoot.querySelector("yaac-code-editor");
    return y`
      ${e && !e.code ? y`<p class="warn">${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : N}
      ${e != null && e.imports ? y`<p class="warn">${l("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : N}
      <h3>${l("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((r) => r.line > 0)}
        @change=${(r) => {
      this.code = r.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${i > (n.chars || t.limits.chars) ? "err" : "help"}>${l("{n} of {max} characters", { n: i, max: n.chars || t.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? y`<span class="ok">${l("No problems found")}</span>` : N}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? l("Checking…") : l("Check")}</button>
      </div>
      ${o.length ? y`<ul class="code-errors">${o.map(
      (r) => y`<li class="err">${r.line ? y`<a href="#" @click=${(c) => {
        var h;
        c.preventDefault(), (h = a()) == null || h.goto(r.line);
      }}>${l("line {n}", { n: r.line })}</a>: ${Qt(r.text)}` : Qt(r.text)}</li>`
    )}</ul>` : N}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const t = this.entry.code, e = Lo(t, this.limitValues()), n = Object.entries(e).map(([i, o]) => {
      var a;
      return `${((a = Jn[i]) == null ? void 0 : a.call(Jn)) ?? i}: ${o} (${l("default")} ${t.limits[i]})`;
    });
    return y`<div class="confirm" role="alertdialog" aria-label=${l("Change the limits?")}>
      <div class="confirm-card">
        <h3>${l("Change the limits?")}</h3>
        <ul>${n.map((i) => y`<li>${i}</li>`)}</ul>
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
Ja.styles = [Hn, ny];
let dt = Ja;
ft([
  F({ attribute: !1 })
], dt.prototype, "block");
ft([
  F({ attribute: !1 })
], dt.prototype, "entry");
ft([
  F({ attribute: !1 })
], dt.prototype, "wired");
ft([
  F({ attribute: !1 })
], dt.prototype, "refNames");
ft([
  F({ attribute: !1 })
], dt.prototype, "states");
ft([
  F({ attribute: !1 })
], dt.prototype, "baseUrl");
ft([
  F({ attribute: !1 })
], dt.prototype, "idError");
ft([
  F({ attribute: !1 })
], dt.prototype, "liveInputs");
ft([
  F({ attribute: !1 })
], dt.prototype, "liveOutputs");
ft([
  F({ type: Boolean })
], dt.prototype, "typeActions");
ft([
  F({ type: Boolean })
], dt.prototype, "typeSheet");
ft([
  F({ attribute: !1 })
], dt.prototype, "codePolicy");
ft([
  F({ attribute: !1 })
], dt.prototype, "codeCheck");
ft([
  F({ attribute: !1 })
], dt.prototype, "site");
ft([
  F({ attribute: !1 })
], dt.prototype, "cfgSchema");
ft([
  R()
], dt.prototype, "code");
ft([
  R()
], dt.prototype, "ports");
ft([
  R()
], dt.prototype, "limits");
ft([
  R()
], dt.prototype, "checkErrors");
ft([
  R()
], dt.prototype, "checking");
ft([
  R()
], dt.prototype, "confirmLimits");
ft([
  R()
], dt.prototype, "raw");
ft([
  R()
], dt.prototype, "touchedCurves");
ft([
  R()
], dt.prototype, "comment");
ft([
  R()
], dt.prototype, "blockId");
ft([
  R()
], dt.prototype, "expose");
ft([
  R()
], dt.prototype, "hand");
ft([
  R()
], dt.prototype, "retain");
ft([
  R()
], dt.prototype, "tp");
ft([
  R()
], dt.prototype, "hexDraft");
ft([
  R()
], dt.prototype, "copied");
ft([
  R()
], dt.prototype, "help");
ft([
  R()
], dt.prototype, "winDraft");
ft([
  R()
], dt.prototype, "descOpen");
Dt("yaac-block-dialog", dt);
var my = Object.defineProperty, Ke = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && my(t, e, i), i;
};
const Xa = class Xa extends Te {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.sheetsOn = {}, this.groups = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : t.key === "Enter" && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.sheetsOn = Object.fromEntries(te(this.plan).map((t) => [t.id, ze(t)])), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: Jt(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(Vr(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled, sheetsOn: { ...this.sheetsOn } };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = Vr(this.values), e = (n) => (i) => n(i.target.value);
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((n) => this.name = n)} />
            ${t.name ? y`<div class="err">${t.name}</div>` : N}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(De)} .value=${this.group} .options=${this.groups}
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
                ${t.cycle_ms ? y`<div class="err">${t.cycle_ms}</div>` : N}</div></div>` : N}
          <div class="row"><label>${l("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(n) => this.enabled = n.target.checked} />${l("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? l("Takes effect on the next save.") : l("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
          <div class="row"><label>${l("Sheets")}</label><div>
            ${te(this.plan).map(
      (n) => y`<label class="check"><input type="checkbox" .checked=${this.sheetsOn[n.id] !== !1}
                @change=${(i) => this.sheetsOn = { ...this.sheetsOn, [n.id]: i.target.checked }} />${n.name}</label>`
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
Xa.styles = Hn;
let fe = Xa;
Ke([
  F({ attribute: !1 })
], fe.prototype, "plan");
Ke([
  F({ type: Boolean })
], fe.prototype, "saved");
Ke([
  R()
], fe.prototype, "name");
Ke([
  R()
], fe.prototype, "mode");
Ke([
  R()
], fe.prototype, "cycle");
Ke([
  R()
], fe.prototype, "enabled");
Ke([
  R()
], fe.prototype, "group");
Ke([
  R()
], fe.prototype, "sheetsOn");
Ke([
  F({ attribute: !1 })
], fe.prototype, "groups");
Dt("yaac-plan-dialog", fe);
var gy = Object.defineProperty, ni = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && gy(t, e, i), i;
};
const Za = class Za extends Te {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(Ps)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((n) => this.picked.has(Ps(n))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const n = new Set(this.picked);
    e ? n.add(Ps(t)) : n.delete(Ps(t)), this.picked = n;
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
      (t) => y`<label class="check"><input type="checkbox" .checked=${this.picked.has(Ps(t))}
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
Za.styles = Hn;
let pn = Za;
ni([
  F()
], pn.prototype, "from");
ni([
  F()
], pn.prototype, "to");
ni([
  F()
], pn.prototype, "planId");
ni([
  F({ attribute: !1 })
], pn.prototype, "links");
ni([
  R()
], pn.prototype, "picked");
const Ps = (s) => `${s.plan_id}/${s.block_id}`;
Dt("yaac-ref-rename-dialog", pn);
var yy = Object.defineProperty, Yi = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && yy(t, e, i), i;
};
const di = 140, ui = 30, Ya = class Ya extends Te {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = Im(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  setRow(t, e) {
    this.rows = { ...this.rows, [t]: e };
  }
  setField(t, e, n) {
    const i = this.rows[t];
    this.setRow(t, { ...i, raw: { ...i.raw, [e]: n } });
  }
  apply() {
    const t = fl(this.inputs, this.rows);
    Object.keys(t.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: t.signals }));
  }
  renderInput(t) {
    const e = this.rows[t.id] ?? { kind: "", raw: {} }, n = e.kind ? Dh(e.kind, t.type, e.raw) : null, i = (n == null ? void 0 : n.errors) ?? {}, o = n && !Object.keys(i).length ? Pm(n.spec, t.type, xo(n.spec)) : null;
    return y`<div class="sig">
      <div class="head">
        <div class="name">${t.id} <span class="src">${t.source ? `(${t.source})` : ""} · ${t.type}</span></div>
        ${o ? y`<svg width=${di} height=${ui} viewBox="0 0 ${di} ${ui}" role="img"
              aria-label=${l("Preview over {span}", { span: Nn(xo(n.spec)) })}>
              <title>${l("Preview over {span}", { span: Nn(xo(n.spec)) })}</title>
              ${D`<rect width=${di} height=${ui} rx="4"></rect><path d=${Cm(o, di, ui)}></path>`}</svg>` : N}
        <select aria-label=${l("Signal of {id}", { id: t.id })}
          @change=${(a) => this.setRow(t.id, jm(e, a.target.value, t.type))}>
          <option value="" ?selected=${!e.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${Xi(t.type).map((a) => y`<option value=${a} ?selected=${e.kind === a}>${Rh(a)}</option>`)}
        </select>
      </div>
      ${e.kind ? y`<div class="fields">
            ${Object.entries(e.raw).map(([a, r]) => {
      const c = _m(a), h = c === "s" && typeof r == "string" ? Number(r.replace(",", ".")) : NaN;
      return y`<label class="field">
                <span>${Em(a)}${c ? y` <span class="hint">[${c}]</span>` : N}</span>
                ${typeof r == "boolean" ? y`<span class="check"><input type="checkbox" .checked=${r}
                      @change=${(u) => this.setField(t.id, a, u.target.checked)} />${l(r ? "on" : "off")}</span>` : y`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${i[a] ? "bad" : ""} .value=${r}
                      @input=${(u) => this.setField(t.id, a, u.target.value)} />`}
                ${i[a] ? y`<span class="err">${i[a]}</span>` : y`<span class="hint">${Number.isFinite(h) && h >= 60 ? Nn(h) : ""}</span>`}
              </label>`;
    })}
          </div>` : N}
    </div>`;
  }
  render() {
    const t = Object.keys(fl(this.inputs, this.rows).errors).length > 0;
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
Ya.styles = [
  Hn,
  Ut`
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
let In = Ya;
Yi([
  F({ attribute: !1 })
], In.prototype, "inputs");
Yi([
  F({ attribute: !1 })
], In.prototype, "signals");
Yi([
  F()
], In.prototype, "mode");
Yi([
  R()
], In.prototype, "rows");
Dt("yaac-signal-dialog", In);
const Ml = 50;
function Yn(s) {
  var e;
  const t = (e = s.sim) == null ? void 0 : e.scenarios;
  return Array.isArray(t) ? t.filter((n) => n && typeof n.name == "string") : [];
}
function vy(s, t, e) {
  const n = { name: t, overrides: structuredClone(e) }, i = s.findIndex((o) => o.name === t);
  return i < 0 ? [...s, n] : s.map((o, a) => a === i ? n : o);
}
function by(s, t) {
  return s.filter((e) => e.name !== t);
}
function xy(s) {
  const t = new Set(s.map((n) => n.name));
  let e = s.length + 1;
  for (; t.has(l("Scenario {n}", { n: e })); ) e++;
  return l("Scenario {n}", { n: e });
}
function _l(s, t) {
  return t.trim() ? !s.some((e) => e.name === t) && s.length >= Ml ? l("At most {n} scenarios per plan", { n: Ml }) : "" : l("Enter a name");
}
function Uh(s) {
  const t = s.overrides.length;
  if (!t) return l("No changes");
  const e = Math.max(...s.overrides.map((n) => Number(n.dt) || 0));
  return l("{n} changes within +{time}", { n: t, time: Nn(e) });
}
function wy(s) {
  return s.overrides.map((t) => `+${Nn(t.dt)}  ${El[t.kind] ? l(El[t.kind]) : t.kind} ${t.key}${t.kind === "release" ? "" : ` = ${JSON.stringify(t.value)}`}`);
}
const El = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal",
  answer: "answer"
};
function Eo(s, t) {
  return t && Yn(s).some((e) => e.name === t) ? t : "";
}
class $y {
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
var ky = Object.defineProperty, Ba = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && ky(t, e, i), i;
};
const Qa = class Qa extends Te {
  constructor() {
    super(...arguments), this.scenarios = [], this.canSave = !1, this.name = "", this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = xy(this.scenarios), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  save() {
    const t = this.name.trim();
    !this.canSave || _l(this.scenarios, t) || this.dispatchEvent(new CustomEvent("save", { detail: { name: t } }));
  }
  render() {
    const t = this.name.trim(), e = _l(this.scenarios, t), n = this.scenarios.some((i) => i.name === t);
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Scenarios")} @pointerdown=${(i) => i.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Scenarios")}</h2>
          <div class="sub">${l("Hand changes a simulation or backtest applies at their time after the start")}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <h3>${l("Save the simulation as a scenario")}</h3>
          ${this.canSave ? y`<div class="save">
                  <input type="text" .value=${this.name} aria-label=${l("Name")} class=${e ? "bad" : ""}
                    @input=${(i) => this.name = i.target.value}
                    @keydown=${(i) => {
      i.key === "Enter" && (i.preventDefault(), this.save());
    }} />
                  <button class="primary" ?disabled=${!!e} @click=${() => this.save()}>${l(n ? "Replace" : "Save")}</button>
                </div>
                ${e ? y`<div class="err">${e}</div>` : ""}
                <div class="help">${l("Takes the hand changes of the running simulation (inputs, forces, parameters, signals) with their time since the start. Save the plan to keep the scenario.")}</div>` : y`<div class="help">${l("Start a simulation and change inputs, forces or parameters by hand to record a scenario.")}</div>`}
          <h3>${l("Scenarios of the plan")}</h3>
          ${this.scenarios.length ? this.scenarios.map(
      (i) => y`<div class="item" title=${wy(i).join(`
`)}>
                  <div class="what"><b>${i.name}</b><span>${Uh(i)}</span></div>
                  <button title=${l("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: i.name } }))}>${l("Delete")}</button>
                </div>`
    ) : y`<div class="help">${l("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
Qa.styles = [
  Hn,
  Ut`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `
];
let ds = Qa;
Ba([
  F({ attribute: !1 })
], ds.prototype, "scenarios");
Ba([
  F({ type: Boolean })
], ds.prototype, "canSave");
Ba([
  R()
], ds.prototype, "name");
Dt("yaac-scenario-dialog", ds);
function Me(s) {
  return Array.isArray(s) ? `[${s.map(Me).join(",")}]` : s && typeof s == "object" ? `{${Object.keys(s).filter((t) => s[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Me(s[t])}`).join(",")}}` : JSON.stringify(s);
}
const Al = /* @__PURE__ */ new Set(["x", "y", "sheet"]), Sy = ["name", "group", "mode", "cycle_ms", "sheets"];
function Ol(s, t) {
  return Object.fromEntries(Object.entries(s).filter(([e]) => !t.has(e)));
}
const Tl = (s) => `${s.from[0]}.${s.from[1]}>${s.to[0]}.${s.to[1]}${s.delay ? "~" : ""}`;
function My(s, t) {
  const e = new Map(s.blocks.map((x) => [x.id, x])), n = new Map(t.blocks.map((x) => [x.id, x])), i = [...n.keys()].filter((x) => !e.has(x)), o = [...e.keys()].filter((x) => !n.has(x)), a = [], r = [];
  for (const [x, g] of e) {
    const b = n.get(x);
    b && (Me(Ol(g, Al)) !== Me(Ol(b, Al)) ? a.push(x) : Me(g) !== Me(b) && r.push(x));
  }
  const c = new Map(s.wires.map((x) => [Tl(x), x])), h = new Map(t.wires.map((x) => [Tl(x), x])), u = [...h.keys()].filter((x) => !c.has(x)).length, d = [...c.keys()].filter((x) => !h.has(x)).length, p = [...c].filter(([x, g]) => h.has(x) && Me(g) !== Me(h.get(x))).length, m = Sy.filter((x) => Me(s[x] ?? (x === "group" ? "" : null)) !== Me(t[x] ?? (x === "group" ? "" : null))), v = i.length + o.length + a.length + u + d + m.length, f = r.length + p;
  return {
    blocksAdded: i,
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
function _y(s) {
  if (s.same) return l("No differences");
  if (s.layoutOnly) return l("Only the layout differs");
  const t = [], e = [
    s.blocksAdded.length ? `+${s.blocksAdded.length}` : "",
    s.blocksRemoved.length ? `−${s.blocksRemoved.length}` : "",
    s.blocksChanged.length ? l("{n} changed", { n: s.blocksChanged.length }) : ""
  ].filter(Boolean);
  e.length && t.push(`${l("Blocks")}: ${e.join(" ")}`);
  const n = [s.wiresAdded ? `+${s.wiresAdded}` : "", s.wiresRemoved ? `−${s.wiresRemoved}` : ""].filter(Boolean);
  return n.length && t.push(`${l("Wires")}: ${n.join(" ")}`), s.settings.length && t.push(l("Plan settings")), (s.blocksMoved.length || s.wiresRerouted) && t.push(l("layout")), t.join(" · ");
}
function Ey(s) {
  switch (s) {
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
function Ay(s) {
  return s < 1e3 ? `${s} B` : s < 1e6 ? `${(s / 1e3).toFixed(s < 1e4 ? 1 : 0)} kB` : `${(s / 1e6).toFixed(1)} MB`;
}
var Oy = Object.defineProperty, bs = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Oy(t, e, i), i;
};
function Ui(s) {
  return s ? new Date(s * 1e3).toLocaleString(gd(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const tr = class tr extends Te {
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
    const e = Ey(t.kind);
    return y`${e || "—"}${t.restored_from !== void 0 ? y` <span class="tag">${l("from revision {rev}", { rev: t.restored_from })}</span>` : N}
      ${t.note ? y`<div class="note">${t.note}</div>` : N}`;
  }
  row(t) {
    return y`<tr class=${this.viewing === t.rev ? "on" : ""}>
      <td class="num">${t.rev}</td>
      <td>${Ui(t.ts)}</td>
      <td>${t.user ?? "—"}</td>
      <td class="what">${this.what(t)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: t.summary.blocks, w: t.summary.wires, s: t.summary.sheets })}>
        ${t.summary.blocks} / ${t.summary.wires}</td>
      <td class="num">${Ay(t.size)}</td>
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
                    ${e ? y`<tr class="cur"><td class="num">${e.rev}</td><td>${Ui(e.ts)}</td><td>${e.user ?? "—"}</td>
                          <td class="what">${this.what(e)}</td><td></td><td></td><td class="act"><span class="tag">${l("current")}</span></td></tr>` : N}
                    ${t.revisions.map((n) => this.row(n))}
                  </tbody>
                </table>
                ${t.revisions.length ? N : y`<p class="desc">${l("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${l("Restoring saves the old version as a new revision, so it can be undone.")}</p>` : y`<p class="desc">${l("Loading…")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
tr.styles = [
  Hn,
  Ut`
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
let Fe = tr;
bs([
  F({ attribute: !1 })
], Fe.prototype, "api");
bs([
  F()
], Fe.prototype, "planId");
bs([
  F()
], Fe.prototype, "planName");
bs([
  F({ type: Number })
], Fe.prototype, "viewing");
bs([
  R()
], Fe.prototype, "data");
bs([
  R()
], Fe.prototype, "error");
Dt("yaac-history-dialog", Fe);
function Qi(s, t) {
  const e = s.filter((i) => i.type === xt).map((i) => ({ id: i.id, r: he(i, Y(t, i)) })).sort((i, o) => i.r.w * i.r.h - o.r.w * o.r.h), n = /* @__PURE__ */ new Map();
  for (const i of s) {
    const o = he(i, Y(t, i)), a = e.find((r) => r.id !== i.id && pa(r.r, o));
    a && n.set(i.id, a.id);
  }
  return n;
}
function ls(s, t, e) {
  const n = [...e].map((o) => s.find((a) => a.id === o && a.type === xt)).filter((o) => !!o).map((o) => ({ id: o.id, r: he(o, Y(t, o)) })), i = /* @__PURE__ */ new Set();
  for (const o of s) {
    const a = he(o, Y(t, o));
    n.some((r) => r.id !== o.id && pa(r.r, a)) && i.add(o.id);
  }
  return i;
}
const zs = (s) => s.type === xt && s.params.collapsed === !0;
function Fh(s, t, e, n) {
  return {
    type: `${xt}:${s.id}`,
    category: "area",
    symbol: "",
    color: Ty,
    doc: "",
    title: "",
    desc: "",
    port_desc: {},
    inputs: Object.fromEntries(t.map((i) => [i.name, i.type])),
    outputs: Object.fromEntries(e.map((i) => [i.name, i.type])),
    params: {},
    input_defaults: {},
    meta: {},
    box: n
  };
}
const Ty = "#78909c", Pl = (s) => (s.comment ?? "").split(/\r?\n/)[0].trim();
function Cl(s, t, e, n) {
  return t.filter((i) => n.test(i.type) && e.get(i.id) === s.id).sort((i, o) => i.y - o.y || i.x - o.x);
}
const Qn = (s, t, e) => `${s}|${t}|${e}`;
function Py(s, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, n = s.filter(zs);
  if (!n.length) return e;
  e.hidden = ls(s, t, n.map((o) => o.id));
  const i = Qi(s, t);
  for (const o of n) {
    if (e.hidden.has(o.id)) continue;
    const a = Cl(o, s, i, an), r = Cl(o, s, i, rn), c = (b) => String(b.params.name ?? "") || b.id, h = (b) => Math.max(0, ...b.map((w) => c(w).length)), u = Us(o.params), d = Math.max(u.w, zo + 40, bt((h(a) + h(r)) * 7 + 40, P), bt(Pl(o).length * 7 + 50, P)), p = ce + Math.max(a.length, r.length, 1) * Ct, m = (b) => ce + b * Ct + Ct / 2, v = [
      ...a.map((b, w) => ({ name: b.id, dir: "in", x: 0, y: m(w) })),
      ...r.map((b, w) => ({ name: b.id, dir: "out", x: d, y: m(w) }))
    ], f = Object.fromEntries([...a, ...r].map((b) => [b.id, c(b)])), x = (b) => {
      var w;
      return ((w = Y(t, b)) == null ? void 0 : w.inputs.IN) ?? "REAL";
    }, g = Fh(
      o,
      a.map((b) => ({ name: b.id, type: x(b) })),
      r.map((b) => ({ name: b.id, type: x(b) })),
      { w: d, h: p, ports: v, labels: f, collapsed: !0, area: u }
    );
    g.symbol = Pl(o), e.stand.set(o.id, { block: { id: o.id, type: g.type, x: o.x, y: o.y, params: {} }, entry: g });
    for (const b of a)
      e.shown.set(Qn(b.id, "IN", "in"), { id: o.id, port: b.id }), e.real.set(Qn(o.id, b.id, "in"), { id: b.id, port: "IN" });
    for (const b of r)
      e.shown.set(Qn(b.id, "OUT", "out"), { id: o.id, port: b.id }), e.real.set(Qn(o.id, b.id, "out"), { id: b.id, port: "OUT" });
  }
  return e;
}
function Cy(s, t, e, n) {
  const i = (c, h) => e.filter((u) => c.test(u.type)).flatMap((u) => {
    const d = St(u, Y(n, u)).find((p) => p.dir === h);
    return d ? [{ name: u.id, dir: h, x: h === "in" ? 0 : t.width, y: d.y - s.y, type: Y(n, u).inputs.IN }] : [];
  }).sort((u, d) => u.y - d.y), o = i(an, "in"), a = i(rn, "out"), r = Fh(s, o, a, {
    w: t.width,
    h: t.height,
    ports: [...o, ...a].map(({ name: c, dir: h, x: u, y: d }) => ({ name: c, dir: h, x: u, y: d }))
  });
  return { block: { id: s.id, type: r.type, x: s.x, y: s.y, params: {} }, entry: r };
}
const Ny = /^(IN_|OUT_|REF_|NET_|JUMP_)|^(FORECAST|PRICES)$/, Wh = /^[A-Za-z0-9_]+$/, Nl = 2 * P, Vh = (s) => an.test(s.type) || rn.test(s.type), ea = (s, t) => s.y - t.y || s.x - t.x;
function zl(s, t) {
  const e = s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", n = new Set(t);
  if (!n.has(e)) return e;
  let i = 2;
  for (; n.has(`${e}_${i}`); ) i++;
  return `${e}_${i}`;
}
function Kh(s, t, e, n) {
  const i = [];
  for (const o of s)
    Ny.test(o.type) ? i.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !n.has(o.id) && Object.keys(o.expose ?? {}).length ? i.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !n.has(o.id) && Object.keys(o.hand ?? {}).length && i.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && i.push(l("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const a = o.map((c) => String(c.params.name ?? "").trim());
    a.some((c) => !c) && i.push(l("Every area connection needs a name"));
    const r = [...new Set(a.filter((c, h) => c && a.indexOf(c) !== h))];
    r.length && i.push(l("Connection names used twice: {names}", { names: r.join(", ") }));
  }
  return i;
}
function Bl(s, t, e) {
  const n = structuredClone(s);
  return delete n.sheet, delete n.expose, delete n.hand, n.x += t, n.y += e, n;
}
function zy(s, t, e) {
  const n = structuredClone(s);
  return n.x != null && (n.x += t), n.xa != null && (n.xa += t), n.xb != null && (n.xb += t), n.y != null && (n.y += e), n;
}
function Rl(s, t, e) {
  var b;
  const n = s.block(t);
  if ((n == null ? void 0 : n.type) !== xt) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const i = s.plan.blocks, o = ls(i, s.catalog, [t]), a = Qi(i, s.catalog), r = i.filter((w) => a.get(w.id) === t && Vh(w)), c = r.filter((w) => an.test(w.type)).sort(ea), h = r.filter((w) => rn.test(w.type)).sort(ea), u = new Set(r.map((w) => w.id)), d = i.filter((w) => o.has(w.id)), p = Kh(d, c, h, u), m = new Set(c.map((w) => w.id)), v = new Set(h.map((w) => w.id));
  for (const w of s.plan.wires) {
    const $ = o.has(w.from[0]), E = o.has(w.to[0]);
    $ !== E && (E && !(m.has(w.to[0]) && w.to[1] === "IN") && p.push(l("Wire {from} → {to} enters the area outside its connections", { from: w.from.join("."), to: w.to.join(".") })), $ && !(v.has(w.from[0]) && w.from[1] === "OUT") && p.push(l("Wire {from} → {to} leaves the area outside its connections", { from: w.from.join("."), to: w.to.join(".") })));
  }
  e.name.trim() || p.push(l("Name missing")), Wh.test(e.id) || p.push(l("Id: only letters, digits and _"));
  const f = Nl - Math.round(n.x / P) * P, x = Nl - Math.round(n.y / P) * P;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((b = e.desc) == null ? void 0 : b.trim()) ?? "",
    rev: 0,
    inputs: c.map((w) => w.id),
    outputs: h.map((w) => w.id),
    blocks: [Bl(n, f, x), ...d.map((w) => Bl(w, f, x))],
    wires: s.plan.wires.filter((w) => o.has(w.from[0]) && o.has(w.to[0])).map((w) => zy(w, f, x))
  }, problems: p };
}
function By(s, t, e) {
  var m, v, f, x;
  const n = s.block(t), i = ls(s.plan.blocks, s.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...i]), a = s.newId(ln(e.id)), r = { id: a, type: ln(e.id), x: n.x, y: n.y, params: {} }, c = [];
  for (const g of e.inputs) (v = (m = s.block(g)) == null ? void 0 : m.neg) != null && v.includes("IN") && c.push(g);
  c.length && (r.neg = c);
  for (const g of e.outputs) {
    const b = s.block(g);
    (f = b == null ? void 0 : b.expose) != null && f.OUT && ((r.expose ?? (r.expose = {}))[g] = structuredClone(b.expose.OUT)), (x = b == null ? void 0 : b.hand) != null && x.OUT && ((r.hand ?? (r.hand = {}))[g] = structuredClone(b.hand.OUT));
  }
  n.sheet && (r.sheet = n.sheet);
  const h = new Set(e.inputs), u = new Set(e.outputs), d = [];
  for (const g of s.plan.wires) {
    const b = o.has(g.from[0]), w = o.has(g.to[0]);
    b !== w && (w && h.has(g.to[0]) && d.push({ from: g.from, to: [a, g.to[0]], ...g.delay ? { delay: !0 } : {} }), b && u.has(g.from[0]) && d.push({ from: [a, g.from[0]], to: g.to, ...g.delay ? { delay: !0 } : {} }));
  }
  const p = s.plan.blocks.filter((g) => o.has(g.id)).map((g) => g.id);
  return { cmd: new Be([new wa(p), new Ks([r], d)], l("Replace area with block")), id: a };
}
const Ry = (s) => `${mn}${s}`;
function qh(s) {
  const t = Mc(Ry(s.id), s.name);
  return t.rev = s.rev, t.blocks = structuredClone(s.blocks), t.wires = structuredClone(s.wires), t;
}
function Dy(s, t, e) {
  const n = qh(s), i = /* @__PURE__ */ new Set();
  for (const o of n.blocks)
    s.inputs.includes(o.id) && (e.has(o.id) ? i.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: n, fed: i };
}
function Ly(s, t, e) {
  const n = s.blocks.map((v) => {
    const f = structuredClone(v);
    return delete f.sheet, f;
  }), i = Qi(n, t), o = n.filter((v) => v.type === xt && !i.has(v.id)), a = o.length === 1 ? o[0].id : void 0, r = n.filter((v) => Vh(v) && (!i.has(v.id) || i.get(v.id) === a)), c = (v, f) => {
    const x = new Set(f.map((b) => b.id)), g = v.filter((b) => x.has(b));
    return [...g, ...f.filter((b) => !g.includes(b.id)).sort(ea).map((b) => b.id)];
  }, h = r.filter((v) => an.test(v.type)), u = r.filter((v) => rn.test(v.type)), d = new Set(r.map((v) => v.id)), p = Kh(n, h, u, d);
  n.some((v) => v.type === ln(e.id)) && p.push(l("A block type cannot contain itself"));
  for (const v of n)
    d.has(v.id) && (delete v.expose, delete v.hand);
  return { type: {
    id: e.id,
    name: s.name.trim() || e.name,
    desc: e.desc ?? "",
    rev: e.rev,
    inputs: c(e.inputs, h),
    outputs: c(e.outputs, u),
    blocks: n,
    wires: structuredClone(s.wires)
  }, problems: p };
}
function Iy(s, t) {
  return [
    ...Object.entries(s.plans).map(([n, i]) => `• ${l("Plan")} ${t(n)}: ${i[0] ?? ""}`),
    ...Object.entries(s.types).map(([n, i]) => `• ${l("Block type")} ${n}: ${i[0] ?? ""}`)
  ].join(`
`);
}
var jy = Object.defineProperty, we = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && jy(t, e, i), i;
};
const er = class er extends Te {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || zl(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : Wh.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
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
    const t = this.idError(), e = this.errors(), n = this.mode === "area", i = l(n ? "Save area as block type" : "Block type settings");
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${i} @pointerdown=${(o) => o.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${i}</h2>${n ? N : y`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = zl(this.name, this.taken));
    }} />
            <div class="help">${l("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${n ? y`<div class="row"><label>${l("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? y`<div class="err">${t}</div>` : y`<div class="help">${l("Cannot be changed later.")}</div>`}</div></div>` : N}
          <div class="row"><label>${l("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${n ? y`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${l("Replace the area with the new block")}</label>
                <div class="help">${l("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? y`<div class="row"><label>${l("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : N}
          ${e.length ? y`<div class="err">${e.map((o) => y`<div>• ${o}</div>`)}</div>` : N}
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
er.styles = Hn;
let ne = er;
we([
  F()
], ne.prototype, "mode");
we([
  F()
], ne.prototype, "typeId");
we([
  F()
], ne.prototype, "typeName");
we([
  F()
], ne.prototype, "desc");
we([
  F({ attribute: !1 })
], ne.prototype, "taken");
we([
  F({ attribute: !1 })
], ne.prototype, "problems");
we([
  F({ attribute: !1 })
], ne.prototype, "usedBy");
we([
  R()
], ne.prototype, "name");
we([
  R()
], ne.prototype, "newId");
we([
  R()
], ne.prototype, "text");
we([
  R()
], ne.prototype, "replace");
Dt("yaac-type-dialog", ne);
function Gh(s, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(s.plan.blocks.filter((n) => e.has(n.id))),
    wires: structuredClone(s.plan.wires.filter((n) => e.has(n.from[0]) && e.has(n.to[0])))
  };
}
function Hy(s) {
  try {
    const t = JSON.parse(s);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? { ...t, blocks: ya(t.blocks) } : null;
  } catch {
    return null;
  }
}
function Dl(s, t, e, n) {
  const i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), a = t.blocks.map(Yc).filter((h) => s.catalog.has(h.type)).map((h) => {
    const u = s.newId(h.type, i);
    return i.add(u), o.set(h.id, u), { ...structuredClone(h), id: u, x: h.x + e, y: h.y + n };
  }), r = t.wires.filter((h) => o.has(h.from[0]) && o.has(h.to[0])).map((h) => ({ ...h, from: [o.get(h.from[0]), h.from[1]], to: [o.get(h.to[0]), h.to[1]] }));
  Fp(a);
  const c = new Ks(a, r);
  return c.label = l("Paste"), c;
}
function Uy(s, t, e, n) {
  const i = Gh(s, t), o = Math.min(...i.blocks.map((r) => r.x)), a = Math.min(...i.blocks.map((r) => r.y));
  for (const r of i.blocks)
    r.x -= o, r.y -= a, delete r.sheet, delete r.hand;
  return { id: n, name: e.trim(), blocks: i.blocks, wires: i.wires };
}
function Fy(s, t) {
  const e = `snip_${s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, n = new Set(t);
  let i = e;
  for (let o = 2; n.has(i); o++) i = `${e}_${o}`;
  return i;
}
function Ra(s, t = {}) {
  if (!(s != null && s.commutative)) return [];
  const e = se(s, t), n = s.commutative.filter((i) => i in e);
  return n.length >= 2 ? n : [];
}
function Ll(s, t, e, n) {
  var a, r;
  const i = new Map(s.map((c) => [c.id, St({ ...c, ...n == null ? void 0 : n.get(c.id) }, Y(e.catalog, c))])), o = [];
  for (const c of t) {
    const h = (a = i.get(c.from[0])) == null ? void 0 : a.find((d) => d.dir === "out" && d.name === c.from[1]), u = (r = i.get(c.to[0])) == null ? void 0 : r.find((d) => d.dir === "in" && d.name === c.to[1]);
    h && u && o.push({ to: c.to, a: h, b: u });
  }
  return o;
}
function na(s, t, e) {
  const n = /* @__PURE__ */ new Map();
  for (const o of e) (n.get(o.to[0]) ?? n.set(o.to[0], []).get(o.to[0])).push(o);
  const i = [];
  for (const o of s) {
    const a = n.get(o.id);
    if (!a || a.length < 2) continue;
    const r = Ra(Y(t.catalog, o), o.params);
    if (!r.length || r.some((d) => o.tparams && d in o.tparams)) continue;
    const c = [];
    for (const d of r) {
      const p = a.filter((m) => m.to[1] === d);
      p.length === 1 && Bo(p[0].a, p[0].b) && c.push({ port: d, y: p[0].a.y, i: c.length });
    }
    const h = [...c].sort((d, p) => d.y - p.y || d.i - p.i), u = {};
    h.forEach((d, p) => {
      d.port !== c[p].port && (u[d.port] = c[p].port);
    }), Object.keys(u).length && i.push({ id: o.id, map: u });
  }
  return i;
}
function Wy(s, t) {
  const e = new Map(t.map((n) => [n.id, n.map]));
  return s.map((n) => {
    var i;
    return { ...n, to: [n.to[0], ((i = e.get(n.to[0])) == null ? void 0 : i[n.to[1]]) ?? n.to[1]] };
  });
}
function Il(s, t) {
  const e = new Map(s.map((o) => [o.id, o.map])), n = new Map(t.map((o) => [o.id, o.map])), i = [];
  for (const o of /* @__PURE__ */ new Set([...e.keys(), ...n.keys()])) {
    const a = e.get(o) ?? {}, r = n.get(o) ?? {}, c = {};
    for (const h of /* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(r)])) {
      const u = a[h] ?? h, d = r[u] ?? u;
      d !== h && (c[h] = d);
    }
    Object.keys(c).length && i.push({ id: o, map: c });
  }
  return i;
}
function Vy(s) {
  return s.map((t) => ({ id: t.id, map: Object.fromEntries(Object.entries(t.map).map(([e, n]) => [n, e])) }));
}
function Ky(s, t, e) {
  const n = new Set(Ra(Y(s.catalog, t), t.params)), i = Object.keys(e), o = new Set(Object.values(e));
  return i.every((a) => n.has(a) && o.has(a)) && o.size === i.length;
}
class Ao {
  constructor(t, e = l("Untangle inputs")) {
    this.swaps = t, this.label = e, this.prev = [], this.prevTo = /* @__PURE__ */ new Map();
  }
  do(t) {
    var e;
    this.prev = [], this.prevTo.clear();
    for (const { id: n, map: i } of this.swaps) {
      const o = t.block(n);
      if (!o || !Ky(t, o, i)) continue;
      this.prev.push({ b: o, params: o.params, neg: o.neg });
      const a = {};
      for (const [r, c] of Object.entries(o.params)) r in i || (a[r] = c);
      for (const [r, c] of Object.entries(o.params)) r in i && (a[i[r]] = c);
      o.params = a, (e = o.neg) != null && e.some((r) => r in i) && (o.neg = o.neg.map((r) => i[r] ?? r).sort());
      for (const r of t.plan.wires)
        r.to[0] !== n || !(r.to[1] in i) || (this.prevTo.set(r, r.to), r.to = [n, i[r.to[1]]]);
    }
  }
  undo() {
    for (const { b: t, params: e, neg: n } of this.prev)
      t.params = e, n ? t.neg = n : delete t.neg;
    for (const [t, e] of this.prevTo) t.to = e;
  }
}
function jl(s) {
  const t = /* @__PURE__ */ new Map(), e = /* @__PURE__ */ new Map();
  for (const { net: o, pts: a } of s)
    for (let r = 0; r < a.length - 1; r++) {
      const [c, h] = [a[r], a[r + 1]], u = c.y === h.y, d = u ? { net: o, c: c.y, lo: Math.min(c.x, h.x), hi: Math.max(c.x, h.x) } : { net: o, c: c.x, lo: Math.min(c.y, h.y), hi: Math.max(c.y, h.y) };
      d.hi - d.lo >= 0.5 && (u ? t : e).set(`${o}|${d.c}|${d.lo}|${d.hi}`, d);
    }
  let n = 0;
  const i = /* @__PURE__ */ new Set();
  for (const o of t.values())
    for (const a of e.values()) {
      if (o.net === a.net || !(a.c > o.lo + 1 && a.c < o.hi - 1 && o.c > a.lo + 1 && o.c < a.hi - 1)) continue;
      const r = `${o.net}|${a.net}|${a.c}|${o.c}`;
      i.has(r) || (i.add(r), n++);
    }
  return n;
}
const Hl = 1600, qy = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0, centre: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0, centre: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0, centre: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0, centre: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], Gy = 2, Ul = P, Jy = 2 * P, Oo = 4, Fl = 5 * P, Xy = 2, Zy = [1, 3 / 4, 9 / 16], Yy = 1.25, Qy = 3, tv = 6, ev = 2 * P, nv = 26, sv = 4, iv = 4 * P, ov = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), sa = /^(OUT_|REF_OUT_|AREA_OUT_|JUMP_OUT_)/;
function av(s, t, e) {
  const n = /* @__PURE__ */ new Map();
  for (const a of s) {
    const r = t(a);
    r !== void 0 && n.set(r, [...n.get(r) ?? [], a]);
  }
  const i = [], o = /* @__PURE__ */ new Set();
  for (const a of s) {
    if (o.has(a)) continue;
    const r = t(a), c = r === void 0 ? [a] : n.get(r).map((h, u) => ({ g: h, i: u, k: e(h) })).sort((h, u) => h.k - u.k || h.i - u.i).map((h) => h.g);
    for (const h of c) o.add(h) && i.push(h);
  }
  return i;
}
function Wl(s, t, e, n, i = /* @__PURE__ */ new Set(), o = Ul) {
  var tt, Q, mt;
  const a = new Map(s.map((k) => [k.id, k])), r = (k) => {
    const M = a.get(k);
    return Ht(Y(e.catalog, M), M.params, M.comment);
  }, c = new Map(s.map((k) => [k.id, Rc(k, r(k.id).w)])), h = (k) => c.get(k).ext, u = (k) => Object.keys(se(Y(e.catalog, a.get(k)), a.get(k).params)), d = new Map(
    s.map((k) => {
      const M = new Set(u(k.id).filter((L) => !i.has(`${k.id}.${L}`)));
      return [k.id, Ap(k, Y(e.catalog, k), M)];
    })
  ), p = (k) => Math.max(h(k), d.get(k)), m = new Map(s.map((k) => [k.id, []])), v = new Map(s.map((k) => [k.id, []]));
  for (const k of t)
    k.from[0] !== k.to[0] && ((tt = m.get(k.to[0])) == null || tt.push(k), (Q = v.get(k.from[0])) == null || Q.push(k));
  for (const [k, M] of m) {
    const L = u(k);
    M.sort((K, H) => L.indexOf(K.to[1]) - L.indexOf(H.to[1]));
  }
  const f = (k) => !m.get(k).length, x = (k) => new Set(m.get(k).filter((M) => f(M.from[0])).map((M) => M.from[0])), g = (k) => new Set(v.get(k).map((M) => M.to[0])), b = (k, M) => {
    const L = /* @__PURE__ */ new Set([k]), K = [k];
    for (; K.length; )
      for (const H of g(K.pop())) {
        if (H === M) return !0;
        L.has(H) || L.add(H) && K.push(H);
      }
    return !1;
  }, w = new Set(s.filter((k) => x(k.id).size >= Oo).map((k) => k.id)), $ = (k, M) => k !== M && w.has(M) && !b(k, M) && !b(M, k), E = new Set([...w].filter((k) => [...x(k)].some((M) => [...g(M)].some((L) => $(k, L))))), O = (k) => {
    const M = new Set(m.get(k).map((L) => L.from[0]));
    return M.size === 1 ? [...M][0] : void 0;
  }, B = (k) => {
    var V;
    const M = a.get(O(k)), L = Object.keys(((V = Y(e.catalog, M)) == null ? void 0 : V.outputs) ?? {}), K = St({ ...M, x: 0, y: 0 }, Y(e.catalog, M)).filter((X) => X.dir === "out"), H = (X) => {
      var U;
      return ((U = K.find((G) => G.name === X)) == null ? void 0 : U.y) ?? L.indexOf(X);
    };
    return Math.min(...m.get(k).map((X) => H(X.from[1])));
  }, S = (k) => sa.test(a.get(k).type) && !f(k), j = (k) => {
    var M;
    return S(k) || !f(k) && !v.get(k).length && ((M = Y(e.catalog, a.get(k))) == null ? void 0 : M.category) === "io" && !w.has(k);
  }, q = new Map(s.map((k) => [k.id, []])), ut = /* @__PURE__ */ new Map(), Nt = (k) => {
    ut.set(k, 1);
    for (const M of v.get(k)) {
      const L = M.to[0];
      ut.get(L) !== 1 && (q.get(k).includes(L) || q.get(k).push(L), ut.has(L) || Nt(L));
    }
    ut.set(k, 2);
  }, kt = [...s].sort((k, M) => k.y - M.y || k.x - M.x);
  kt.forEach((k) => f(k.id) && !ut.has(k.id) && Nt(k.id)), kt.forEach((k) => !ut.has(k.id) && Nt(k.id));
  const vt = new Map(s.map((k) => [k.id, /* @__PURE__ */ new Set()]));
  for (const [k, M] of q) for (const L of M) vt.get(L).add(k);
  const At = /* @__PURE__ */ new Map(), me = /* @__PURE__ */ new Map(), Fn = /* @__PURE__ */ new Map();
  let Pe = 0;
  const gn = (k, M) => {
    At.set(k, M);
    let L = m.get(k).filter((X) => vt.get(k).has(X.from[0]));
    const K = L.filter((X) => !At.has(X.from[0]) && !(E.has(k) && f(X.from[0]))), H = (X) => !(n.skipControl && ov.has(X.to[1]));
    let V = K.find((X) => H(X) && !f(X.from[0])) ?? K.find(H) ?? K.find((X) => !f(X.from[0]));
    V && new Set(K.slice(0, K.indexOf(V)).map((X) => X.from[0])).size >= Gy && (V = K.find(H) ?? V), V && (me.set(k, V), gn(V.from[0], M)), E.has(k) && (L = [...L.filter((X) => g(X.from[0]).size < 2), ...L.filter((X) => g(X.from[0]).size >= 2)]);
    for (const X of L)
      At.has(X.from[0]) || (Fn.set(X.from[0], k), gn(X.from[0], Pe++));
  }, ge = av(
    kt.filter((k) => sa.test(k.type) || !v.get(k.id).length && !f(k.id)).map((k) => k.id),
    (k) => v.get(k).length ? void 0 : O(k),
    B
  ).map((k) => a.get(k));
  for (const k of ge) At.has(k.id) || gn(k.id, Pe++);
  for (const k of kt) At.has(k.id) || gn(k.id, Pe++);
  const to = (k) => new Set(m.get(k).filter((M) => M.from[0] !== k && !vt.get(k).has(M.from[0])).map((M) => M.from.join("."))).size, yn = (k) => new Set(m.get(k).filter((M) => f(M.from[0])).map((M) => M.from.join("."))).size, ie = [], ws = /* @__PURE__ */ new Set(), $s = (k) => {
    ws.add(k), q.get(k).forEach((M) => !ws.has(M) && $s(M)), ie.push(k);
  };
  kt.forEach((k) => !ws.has(k.id) && $s(k.id)), ie.reverse();
  const T = /* @__PURE__ */ new Map();
  if ((n.fold ?? 1) > 1) {
    for (const k of [...Fn.keys()].filter(f).sort((M, L) => At.get(M) - At.get(L))) {
      const M = Fn.get(k);
      T.set(M, [...T.get(M) ?? [], k]);
    }
    for (const [k, M] of T) (M.length < Oo || E.has(k)) && T.delete(k);
  }
  const A = /* @__PURE__ */ new Map();
  if (n.centre)
    for (let k = 0; k < Pe; k++) {
      const M = ie.find((L) => At.get(L) === k && !f(L));
      M && yn(M) >= Oo && !T.has(M) && !E.has(M) && A.set(k, M);
    }
  const _ = new Set(A.values()), C = (k) => {
    const M = yn(k), L = _.has(k) ? Math.ceil((M - 1) / 2) : M - 1;
    return L >= 3 ? (L - 1 + to(k)) * P + Fl : 0;
  }, W = (k, M) => Math.ceil((r(k).w + Math.max(n.gap, h(k) + p(M) + 30, C(M) + (T.has(M) ? h(k) : 0))) / P) * P, Z = [], lt = /* @__PURE__ */ new Map(), rt = (k) => {
    const M = lt.get(k);
    return M.run.get(k).back + M.col.get(k) * M.run.get(k).cs;
  }, wt = /* @__PURE__ */ new Map();
  for (const [k, M] of T) {
    const L = (mt = me.get(k)) == null ? void 0 : mt.from[0], K = L !== void 0 && f(L) && At.get(L) === At.get(k) ? [L] : [], H = [...K, ...M], V = [], X = (I) => `${r(I).w}x${r(I).h}`;
    for (const I of n.runs ? H : [])
      V.length && X(V[V.length - 1][0]) === X(I) ? V[V.length - 1].push(I) : V.push([I]);
    for (let I = 0; I < V.length && V.length > 1; )
      V[I].length >= Qy ? I++ : I ? V.splice(I - 1, 2, [...V[I - 1], ...V[I]]) : V.splice(0, 2, [...V[0], ...V[1]]);
    V.length || V.push(H);
    const U = { to: k, col: /* @__PURE__ */ new Map(), run: /* @__PURE__ */ new Map(), right: 0 };
    Z.push(U);
    let G = 0;
    for (const I of V) {
      const st = Math.min(n.fold, Math.max(V.length > 1 ? Math.min(2, I.length) : 1, Math.floor(I.length / 2))), qt = Math.max(...I.map(p)) + Math.max(...I.map(($t) => r($t).w + h($t))), ye = ($t) => Math.max(n.gap, h($t) + p(k) + 30, Math.max(Fl, C(k) - G * P) + h($t)), Ft = { cs: Math.ceil((qt + ev) / P) * P, back: Math.ceil(Math.max(...I.map(($t) => r($t).w + ye($t))) / P) * P, right: 0 }, zt = I.filter(($t) => !K.includes($t));
      for (const $t of I) {
        const Et = zt.indexOf($t);
        U.col.set($t, Et < 0 ? 0 : n.farFirst ? st - 1 - Et % st : (Et + I.length - zt.length) % st), U.run.set($t, Ft), lt.set($t, U);
      }
      G += I.length;
    }
    wt.set(k, Math.ceil(Math.max(...H.map((I) => rt(I) + p(I))) / P) * P);
  }
  const gt = (k, M) => {
    var L;
    return ((L = lt.get(k)) == null ? void 0 : L.to) === M ? rt(k) : W(k, M);
  }, It = (k) => {
    const M = new Map(s.map((H) => [H.id, 0]));
    for (const H of Z) {
      const V = Math.max(...[...H.col.keys()].map(rt));
      for (const X of H.col.keys()) M.set(X, V - rt(X));
    }
    const L = () => {
      for (const H of ie)
        for (const V of q.get(H))
          k.has(`${H}>${V}`) || M.set(V, Math.max(M.get(V), M.get(H) + Math.max(gt(H, V), f(H) ? 0 : wt.get(V) ?? 0)));
    };
    L();
    for (let H = 0; !n.ragged && H < 8; H++) {
      const V = [...new Set(M.values())].sort((U, G) => U - G), X = /* @__PURE__ */ new Map();
      for (let U = V.length - 1; U >= 0; U--) X.set(V[U], U + 1 < V.length && V[U + 1] - V[U] <= Jy ? X.get(V[U + 1]) : V[U]);
      if (V.every((U) => X.get(U) === U)) break;
      for (const [U, G] of M) M.set(U, X.get(G));
      L();
    }
    const K = Math.ceil(Math.max(0, ...s.filter((H) => !j(H.id)).map((H) => M.get(H.id) + r(H.id).w + n.gap)) / P) * P;
    for (const H of s) j(H.id) && M.set(H.id, Math.max(M.get(H.id), K));
    return { x: M, width: Math.max(0, ...s.map((H) => M.get(H.id) + r(H.id).w)) };
  };
  let Tt = It(/* @__PURE__ */ new Set());
  if (n.wrap && !T.size && Tt.width > Hl) {
    const k = (K, H) => {
      for (const V of vt.get(K)) H.has(V) || (H.add(V), k(V, H));
      return H;
    }, M = /* @__PURE__ */ new Map();
    for (let K = 0; K < Pe; K++) {
      const H = /* @__PURE__ */ new Set();
      for (const U of s) At.get(U.id) === K && k(U.id, H);
      const V = /* @__PURE__ */ new Set([K, ...[...H].filter((U) => !f(U)).map((U) => At.get(U))]), X = [];
      for (const [U, G] of q) for (const I of G) V.has(At.get(U)) && !V.has(At.get(I)) && X.push(`${U}>${I}`);
      X.length && M.set([...V].sort().join(","), X);
    }
    const L = /* @__PURE__ */ new Set();
    for (let K = 0; K < 6 && Tt.width > Hl; K++) {
      let H = null;
      for (const V of M.values()) {
        if (V.every((G) => L.has(G))) continue;
        const X = /* @__PURE__ */ new Set([...L, ...V]);
        if (s.some((G) => vt.get(G.id).size && [...vt.get(G.id)].every((I) => X.has(`${I}>${G.id}`)))) continue;
        const U = It(X);
        (!H || U.width < H.c.width) && (H = { links: V, c: U });
      }
      if (!H || H.c.width > Tt.width * 0.9) break;
      H.links.forEach((V) => L.add(V)), Tt = H.c;
    }
  }
  const ot = Tt.x;
  for (const k of Z) {
    const M = [...k.col.keys()], L = (K) => ot.get(k.to) - rt(K);
    if (M.every((K) => L(K) >= ot.get(K) && q.get(K).every((H) => L(K) + gt(K, H) <= ot.get(H)))) for (const K of M) ot.set(K, L(K));
    for (const K of M) {
      const H = k.run.get(K);
      H.right = Math.max(H.right, ot.get(K) + r(K).w + h(K));
    }
    k.right = Math.max(...M.map((K) => k.run.get(K).right));
  }
  const pt = (k, M, L) => {
    var K;
    return ((K = St({ ...a.get(k), x: 0, y: 0 }, Y(e.catalog, a.get(k))).find((H) => H.dir === M && H.name === L)) == null ? void 0 : K.y) ?? 0;
  }, Mt = (k) => {
    const M = new Set(v.get(k).map((L) => L.from[1]));
    return St({ ...a.get(k), x: 0, y: 0 }, Y(e.catalog, a.get(k))).filter((L) => L.dir === "out" && M.has(L.name)).map((L) => L.y).sort((L, K) => L - K);
  }, Ce = (k) => {
    var M;
    return ((M = St({ ...a.get(k), x: 0, y: 0 }, Y(e.catalog, a.get(k)))[0]) == null ? void 0 : M.y) ?? 0;
  }, _t = (k) => {
    const M = /* @__PURE__ */ new Map(), L = [], K = /* @__PURE__ */ new Map(), H = /* @__PURE__ */ new Map(), V = (G, I) => {
      const st = me.get(G), qt = u(G), ye = Math.min(...m.get(G).filter((Ft) => Ft.from[0] === I).map((Ft) => qt.indexOf(Ft.to[1])));
      return st && M.has(G) && ye > qt.indexOf(st.to[1]) ? M.get(G).y + pt(G, "in", st.to[1]) : -1 / 0;
    };
    let X = 0, U = -1 / 0;
    for (let G = 0; G < Pe; G++) {
      const I = ie.filter((z) => At.get(z) === G);
      if (!I.length) continue;
      const st = /* @__PURE__ */ new Map();
      for (const z of I) {
        const J = me.get(z);
        st.set(z, J && st.has(J.from[0]) ? st.get(J.from[0]) + pt(J.from[0], "out", J.from[1]) - pt(z, "in", J.to[1]) : 0);
      }
      for (const z of I) {
        let J = 0;
        for (const Bt of m.get(z)) {
          const Wt = Bt.from[0];
          if (Bt === me.get(z) || !st.has(Wt) || Wt === z) continue;
          const si = ot.get(Wt) + r(Wt).w, ii = ot.get(z), Ss = I.filter((ve) => ve !== Wt && ve !== z && ot.get(ve) < ii && ot.get(ve) + r(ve).w > si);
          if (!Ss.length) continue;
          const eo = st.get(z) + pt(z, "in", Bt.to[1]), od = Ss.map((ve) => st.get(ve) - 16), ar = Ss.map((ve) => st.get(ve) + r(ve).h + c.get(ve).h);
          eo > Math.min(...od) && eo < Math.max(...ar) && (J = Math.max(J, Math.max(...ar) + ht - eo));
        }
        if (!J) continue;
        J = Math.ceil(J / P) * P;
        const nt = /* @__PURE__ */ new Set([z]);
        for (const Bt of I) {
          const Wt = me.get(Bt);
          Wt && nt.has(Wt.from[0]) && nt.add(Bt);
        }
        for (const Bt of nt) st.set(Bt, st.get(Bt) + J);
      }
      const qt = k.get(G) ?? 0;
      if (qt)
        for (const z of I) f(z) || st.set(z, st.get(z) + qt);
      const ye = Math.min(...st.values()), Ft = ye - hv(ht - (st.get(I[0]) - ye + Ce(I[0])), P), zt = I.map((z) => {
        const J = r(z);
        return { id: z, x: ot.get(z) - p(z), dy: st.get(z) - Ft, w: J.w + p(z) + h(z), h: J.h + c.get(z).h };
      });
      for (const z of I) {
        const J = me.get(z);
        if (!J || !st.has(J.from[0])) continue;
        const nt = ot.get(J.from[0]) + r(J.from[0]).w;
        ot.get(z) > nt && zt.push({ id: "", x: nt, dy: st.get(z) - Ft + pt(z, "in", J.to[1]), w: ot.get(z) - nt, h: 0, row: !0 });
      }
      const $t = I.length === 1 && f(I[0]) ? I : [], Et = $t.length ? lt.get(I[0]) : void 0, jt = Et ? Mt(I[0]) : [];
      if (Et && jt.length) {
        const z = ot.get(I[0]) + r(I[0]).w, J = Et.right;
        J > z && zt.push({ id: "", x: z, dy: zt[0].dy + jt[0], w: J - z, h: jt[jt.length - 1] - jt[0] });
      }
      if (!Et)
        for (const z of I)
          for (const J of v.get(z)) {
            const nt = Z.find((Wt) => Wt.to === J.to[0]), Bt = ot.get(z) + r(z).w;
            nt && At.get(nt.to) !== G && nt.right > Bt && zt.push({ id: "", x: Bt, dy: st.get(z) - Ft + pt(z, "out", J.from[1]), w: nt.right - Bt, h: 0 });
          }
      const ir = (z, J) => z.src && ($t.length || J.id && f(J.id)) || z.out && (de || J.id && j(J.id)) ? Math.min(z.lines && o === Ul ? ht : o, n.vgap) : n.vgap, Qh = (z, J, nt) => z.row ? nt.wire ? J > nt.y - P && J < nt.y + nt.h + P : J > nt.y - ht && J < nt.y + nt.h + ht + 2 : !z.id && nt.wire ? J < nt.y + nt.h + P && nt.y < J + z.h + P : z.id ? nt.wire ? J - 16 - ht < nt.y + nt.h && nt.y < J + z.h + P : J < nt.y + nt.h + Math.max(ir(nt, z), Et && nt.src ? nv : 0) && nt.y < J + z.h : J < nt.y + nt.h + ir(nt, z) && nt.y - ht < J + z.h, or = (z) => zt.some((J) => L.some((nt) => J.x < nt.x + nt.w + 30 && nt.x < J.x + J.w + 30 && Qh(J, z + J.dy, nt))), td = Et ? Math.max(H.get(Et) ?? -1 / 0, V(Et.to, I[0])) : 0, ed = Et && Math.max(K.get(At.get(Et.to)) ?? 0, jt.length ? Math.ceil((td + P - jt[0] - zt[0].dy) / P) * P : 0), de = I.length === 1 && j(I[0]) ? m.get(I[0])[0] : void 0, nd = I.some((z) => E.has(z)) ? Math.min(X, Math.max(0, U)) : de && M.has(de.from[0]) ? Math.min(X, M.get(de.from[0]).y) : X, sd = de ? [...g(de.from[0])].filter((z) => z !== I[0] && M.has(z) && j(z)).map((z) => M.get(z).y) : [];
      let ae = ed ?? Math.floor(Math.max(nd, ...sd) / P) * P;
      const id = (z, J) => M.get(J).x - (ot.get(z) + r(z).w) <= W(z, J), vn = (Et || $t.some((z) => [...g(z)].some((J) => E.has(J))) ? [] : $t).flatMap((z) => v.get(z).filter((J) => M.has(J.to[0]) && !_.has(J.to[0]) && id(z, J.to[0])).map((J) => ({ id: z, w: J })))[0], ks = vn ? M.get(vn.w.to[0]).y + pt(vn.w.to[0], "in", vn.w.to[1]) - pt(vn.id, "out", vn.w.from[1]) - (st.get(vn.id) - Ft) : (
        // (an output: level with the output feeding it)
        de && M.has(de.from[0]) && M.get(de.from[0]).y + pt(de.from[0], "out", de.from[1]) - pt(I[0], "in", de.to[1]) - zt[0].dy
      );
      if (ks !== void 0 && ks !== !1 && ks >= ae && !or(ks)) ae = ks;
      else for (; or(ae); ) ae += P;
      for (const z of zt) {
        if (!z.id) {
          z.row || L.push({ x: z.x, y: ae + z.dy, w: z.w, h: z.h, src: !0, wire: !0 });
          continue;
        }
        M.set(z.id, { x: z.x + p(z.id), y: ae + z.dy }), L.push({ x: z.x, y: ae + z.dy - 16, w: z.w, h: z.h + 16, src: f(z.id), out: j(z.id), lines: c.get(z.id).h > 21 });
        const J = lt.get(z.id), nt = J ? Mt(z.id) : [];
        J && nt.length && H.set(J, Math.max(H.get(J) ?? -1 / 0, ae + z.dy + nt[nt.length - 1]));
        const Bt = T.has(z.id) ? me.get(z.id) : void 0;
        if (Bt && st.has(Bt.from[0])) {
          const Wt = Bt.from[0], si = ot.get(Wt) + r(Wt).w, ii = ae + z.dy + pt(z.id, "in", Bt.to[1]), Ss = ae + st.get(Wt) - Ft + r(Wt).h + c.get(Wt).h;
          L.push({ x: si, y: ii, w: ot.get(z.id) - si, h: Math.max(0, Ss - ii), src: !0, wire: !0 });
        }
      }
      K.set(G, ae), I.some((z) => E.has(z)) && (U = ae), X = Math.max(X, ae);
    }
    return M;
  };
  let Xt = _t(/* @__PURE__ */ new Map());
  const oe = /* @__PURE__ */ new Map();
  for (const [k, M] of A) {
    const L = Xt.get(M), K = m.get(M).filter((V) => f(V.from[0]) && Xt.has(V.from[0])).map((V) => Xt.get(V.from[0]).y + pt(V.from[0], "out", V.from[1]) - L.y - pt(M, "in", V.to[1])).sort((V, X) => V - X), H = Math.round(K[K.length >> 1] / P) * P;
    H >= P && oe.set(k, H);
  }
  return oe.size && (Xt = _t(oe)), Xt;
}
function Vl(s, t, e) {
  const n = t.flatMap((i) => {
    const o = s.get(i.id);
    if (!o) return [];
    const a = { ...i, ...o }, r = Y(e.catalog, i);
    return [he(a, r), ...fn(a, r)].filter((c) => !!c);
  });
  return n.length ? {
    w: Math.max(...n.map((i) => i.x + i.w)) - Math.min(...n.map((i) => i.x)),
    h: Math.max(...n.map((i) => i.y + i.h)) - Math.min(...n.map((i) => i.y))
  } : { w: 0, h: 0 };
}
function pi(s, t, e, n, i, o) {
  const a = (p) => {
    const { w: m, h: v } = Vl(p, s, e);
    return v / Math.max(m, 1);
  }, r = (p) => Math.min(...Zy.map((m) => Math.max(p / m, m / p))), c = Wl(s, t, e, n, i, o);
  if (a(c) <= Xy) return c;
  const h = (p) => {
    const { w: m, h: v } = Vl(p, s, e);
    return (ki(s, t, e, p) + m * v / 1e3) * (1 + (r(v / Math.max(m, 1)) - 1) / 4);
  };
  let u = { pos: c, off: r(a(c)), cost: 1 / 0 };
  const d = /* @__PURE__ */ new Set();
  for (let p = 2; p <= tv; p++)
    for (const m of [!0, !1])
      for (const v of [!1, !0]) {
        const f = Wl(s, t, e, { ...n, fold: p, farFirst: v, runs: m }, i, o), x = Da(f);
        if (d.has(x)) continue;
        d.add(x);
        const g = { pos: f, off: Math.max(r(a(f)), Yy), cost: h(f) };
        (g.off < u.off - 1e-6 || g.off < u.off + 1e-6 && g.cost < u.cost) && (u = g);
      }
  return u.pos;
}
const Kl = (s) => s.slice(1, -1).filter((t, e) => s[e].x === t.x != (t.x === s[e + 2].x)).length;
function rv(s, t, e, n, i) {
  const o = new Map(t.map((h) => [h.id, h])), a = /* @__PURE__ */ new Map();
  for (const h of e) for (const u of /* @__PURE__ */ new Set([h.from[0], h.to[0]])) a.set(u, (a.get(u) ?? 0) + 1);
  const r = (h, u) => {
    const d = { ...o.get(h), ...s.get(h) }, p = Y(n.catalog, d);
    return [he(d, p), ...fn(d, p)].filter((m) => !!m).map((m) => ({ x: m.x - u, y: m.y - u, w: m.w + 2 * u, h: m.h + 2 * u }));
  };
  let c = Fi(s, t, e, n);
  for (let h = 0; h < c.routes.length; h++) {
    const u = c.routes[h], d = Kl(u);
    if (!d) continue;
    let p = { y: u[0].y, len: -1 };
    for (let f = 1; f < u.length; f++) u[f].y === u[f - 1].y && Math.abs(u[f].x - u[f - 1].x) > p.len && (p = { y: u[f].y, len: Math.abs(u[f].x - u[f - 1].x) });
    const [m, v] = c.ends[h];
    for (const [f, x] of [[m, p.y - u[0].y], [v, p.y - u[u.length - 1].y]]) {
      if (a.get(f) !== 1 || !x || Math.abs(x) > iv) continue;
      const g = s.get(f);
      g.y += x;
      const b = r(f, sv), $ = !t.some((O) => O.id !== f && r(O.id, 0).some((B) => b.some((S) => fa(S, B)))) ? Fi(s, t, e, n) : void 0, E = $ && Kl($.routes[h]) < d ? es(ts(s, t, e, n)) : 1 / 0;
      if (E <= i) {
        i = E, c = $;
        break;
      }
      g.y -= x;
    }
  }
  return i;
}
function ki(s, t, e, n) {
  const i = new Map(s.map((u) => [u.id, { ...u, ...n.get(u.id) ?? {} }])), o = [];
  let a = 0, r = 0, c = 0;
  for (const u of t) {
    const d = i.get(u.from[0]), p = i.get(u.to[0]);
    if (!d || !p) continue;
    const m = St(d, Y(e.catalog, d)).find((f) => f.dir === "out" && f.name === u.from[1]), v = St(p, Y(e.catalog, p)).find((f) => f.dir === "in" && f.name === u.to[1]);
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
const ql = 2 * ht, lv = 6;
function cv(s, t, e, n, i, o, a, r) {
  const c = t.map((S) => Ht(Y(i.catalog, S), S.params, S.comment)), h = Math.max(...c.map((S) => S.w)), u = c.reduce((S, j) => S + j.h, 0) + (t.length - 1) * ql, d = [], p = [];
  for (const S of e) {
    const j = { ...S, ...s.get(S.id) }, q = Y(i.catalog, j), ut = fn(j, q).filter((vt) => !!vt), Nt = new Set(Object.keys(se(q, j.params)).filter((vt) => !o.has(`${S.id}.${vt}`))), kt = xa(j, q, Nt).map((vt) => ({ x: j.x + vt.x, y: j.y + vt.y, w: vt.w, h: vt.h }));
    d.push(he(j, q), ...ut), p.push(...[he(j, q), ...kt].map((vt) => ({ r: vt, gap: P })), ...ut.map((vt) => ({ r: vt, gap: 0 })));
  }
  for (const S of Fi(s, e, n, i).routes)
    for (let j = 1; j < S.length; j++) {
      const [q, ut] = [S[j - 1], S[j]];
      p.push({ r: { x: Math.min(q.x, ut.x), y: Math.min(q.y, ut.y), w: Math.abs(ut.x - q.x), h: Math.abs(ut.y - q.y) }, gap: P });
    }
  const m = {
    x: Math.min(...d.map((S) => S.x)),
    y: Math.min(...d.map((S) => S.y)),
    r: Math.max(...d.map((S) => S.x + S.w)),
    b: Math.max(...d.map((S) => S.y + S.h))
  }, v = (S) => {
    const j = p.filter(({ r: q }) => q.x < S + h + P && q.x + q.w > S - P);
    return Math.floor(((j.length ? Math.min(...j.map(({ r: q, gap: ut }) => q.y - ut)) : m.y) - u) / P) * P;
  }, f = /* @__PURE__ */ new Map();
  for (const S of n) S.from[0] !== S.to[0] && f.set(S.to[0], (f.get(S.to[0]) ?? /* @__PURE__ */ new Set()).add(S.to[1]));
  const x = e.filter((S) => f.has(S.id) && !sa.test(S.type)).map((S) => ({ id: S.id, ...s.get(S.id) })).sort((S, j) => f.get(j.id).size - f.get(S.id).size || S.x - j.x || S.y - j.y)[0], g = bt(a.x, P), b = [];
  if (x) {
    const S = Math.max(g, Math.floor((m.r - h) / P) * P);
    for (let j = bt(x.x, P); !b.length || j >= S; j -= P) b.push(j);
  }
  const w = [.../* @__PURE__ */ new Set([...b, g])].map((S, j) => {
    const q = v(S);
    return { x: S, y: q, i: j, area: (Math.max(m.r, S + h) - Math.min(m.x, S)) * (m.b - Math.min(m.y, q)) };
  }).sort((S, j) => S.area - j.area || S.i - j.i), $ = w.slice(0, lv - 1);
  $.some((S) => S.x === g) || $.push(w.find((S) => S.x === g));
  const E = (S, j) => {
    let q = j;
    return t.map((ut, Nt) => {
      const kt = { ...ut, x: S, y: q };
      return q += c[Nt].h + ql, kt;
    });
  };
  let O;
  for (const S of $) {
    const j = E(S.x, S.y), q = es(ts(s, e, n, i, j));
    if ((!O || q < O.left) && (O = { y: S.y, placed: j, left: q }), q <= r) break;
  }
  const B = Math.max(0, bt(a.y, P) - O.y);
  if (B) for (const S of s.values()) S.y += B;
  for (const S of O.placed) s.set(S.id, { x: S.x, y: S.y + B });
  return O.left;
}
function Gl(s, t, e, n = [], i) {
  const o = s.filter((g) => g.type !== on);
  if (o.length < 2) return [];
  const a = new Set(o.map((g) => g.id)), r = new Map(o.map((g) => [g.id, g])), c = t.filter((g) => a.has(g.from[0]) && a.has(g.to[0])).map((g) => ({ ...g, to: [...g.to] })), h = (i == null ? void 0 : i.x) ?? Math.min(...s.map((g) => g.x)), u = s.filter((g) => g.type === on).sort((g, b) => g.y - b.y || g.x - b.x), d = (i == null ? void 0 : i.y) ?? Math.min(...s.map((g) => g.y)), p = Math.ceil((d - ht) / P) * P + ht, m = new Set(t.map((g) => `${g.to[0]}.${g.to[1]}`)), v = /* @__PURE__ */ new Set(), f = [], x = (g) => new Map([...g].map(([b, w]) => [b, Si(r.get(b), w.x + h, w.y + p, e)]));
  for (const g of qy) {
    let b = pi(o, c, e, g, m), w = c;
    const $ = na(o, e, Ll(o, c, e, b));
    if ($.length) {
      w = Wy(c, $);
      const S = pi(o, w, e, g, m);
      !na(o, e, Ll(o, w, e, S)).length && ki(o, w, e, S) <= ki(o, w, e, b) && (b = S);
    }
    let E = x(b);
    const O = Da(E) + ($.length ? JSON.stringify($) : "");
    if (v.has(O)) continue;
    v.add(O);
    let B;
    f.push({
      name: g.name,
      result: () => {
        if (!B) {
          let S = To(E, o, w, e);
          if (S) {
            const j = x(pi(o, w, e, g, m, g.vgap)), q = To(j, o, w, e);
            q < S && ([E, S] = [j, q]);
          }
          if (S) {
            const j = x(pi(o, w, e, { ...g, ragged: !0 }, m)), q = To(j, o, w, e);
            q < S && ([E, S] = [j, q]);
          }
          S = rv(E, o, w, e, S), u.length && (S = cv(E, u, o, w, e, m, { x: h, y: d }, S)), n.length && pv(E, s, n, e), B = { name: g.name, pos: E, score: ki(o, w, e, E), left: S, swaps: $ };
        }
        return B;
      }
    });
  }
  return f;
}
function Jl(s, t) {
  if (!s.length || !s[0].result().left) return s;
  const e = s.filter((i) => t <= 60 || !i.name.endsWith("compact"));
  let n = e[0];
  for (const i of e)
    if (i.result().left < n.result().left && (n = i), !n.result().left) break;
  return [n, ...s.filter((i) => i !== n)];
}
const hv = (s, t) => (s % t + t) % t, Da = (s) => [...s].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), Tn = 2 * P;
function dv(s) {
  return { x: Math.ceil((s.x + Tn) / P) * P, y: s.y + Ec + P };
}
function uv(s, t, e, n) {
  const i = t.flatMap((r) => {
    const c = e.get(r.id);
    if (!c) return [];
    const h = { ...r, ...c }, u = Y(n.catalog, r);
    return [he(h, u), ...fn(h, u)].filter((d) => !!d);
  });
  if (!i.length) return { width: s.params.width, height: s.params.height };
  const o = Math.max(...i.map((r) => r.x + r.w)) + Tn, a = Math.max(...i.map((r) => r.y + r.h)) + Tn;
  return {
    width: Math.max(80, Math.ceil((o - s.x) / P) * P),
    height: Math.max(60, Math.ceil((a - s.y) / P) * P)
  };
}
function pv(s, t, e, n) {
  const i = (c) => {
    const h = Y(n.catalog, c);
    return [he(c, h), ...fn(c, h)].filter((u) => !!u);
  }, o = t.flatMap((c) => s.has(c.id) ? i({ ...c, ...s.get(c.id) }) : []).map((c) => ({ x: c.x - Tn, y: c.y - Tn, w: c.w + 2 * Tn, h: c.h + 2 * Tn })), a = e.flatMap(i);
  if (!o.length || !a.length) return;
  const r = (c, h) => !o.some((u) => a.some((d) => fa({ ...u, x: u.x + c, y: u.y + h }, d)));
  for (let c = 0; c < 400; c++) {
    let h = null;
    for (let u = -c; u <= c; u++)
      for (const [d, p] of [[u, -c], [u, c], [-c, u], [c, u]])
        h && Math.hypot(d, p) >= Math.hypot(...h) || r(d * P, p * P) && (h = [d, p]);
    if (h) {
      for (const u of s.values())
        u.x += h[0] * P, u.y += h[1] * P;
      return;
    }
  }
}
function Si(s, t, e, n) {
  const i = St({ ...s, x: 0, y: 0 }, Y(n.catalog, s))[0], o = i ? (i.y % P + P) % P : 0;
  return { x: bt(t, P), y: bt(e + o, P) - o };
}
function Fi(s, t, e, n, i = []) {
  const o = new Map([...i, ...t].map((d) => [d.id, { ...d, ...s.get(d.id) }])), a = [], r = [];
  for (const d of e) {
    const p = o.get(d.from[0]), m = o.get(d.to[0]), v = p && St(p, Y(n.catalog, p)).find((x) => x.dir === "out" && x.name === d.from[1]), f = m && St(m, Y(n.catalog, m)).find((x) => x.dir === "in" && x.name === d.to[1]);
    v && f && (a.push({ a: v, b: f, net: `${d.from[0]}.${d.from[1]}` }), r.push([d.from[0], d.to[0]]));
  }
  const c = [...o.values()].flatMap((d) => jc(d, Y(n.catalog, d))), h = [...o.values()].map((d) => ({ id: d.id, r: { x: d.x, y: d.y, ...Ht(Y(n.catalog, d), d.params, d.comment) } })), u = [...o.values()].flatMap(
    (d) => fn(d, Y(n.catalog, d)).flatMap((p) => p ? [{ id: d.id, r: p }] : [])
  );
  return { routes: Fc(a, void 0, c).routes, nets: a.map((d) => d.net), ends: r, bodies: h, texts: u };
}
function ts(s, t, e, n, i = []) {
  const { routes: o, nets: a, ends: r, bodies: c, texts: h } = Fi(s, t, e, n, i), u = new Map(c.map((f) => [f.id, f.r])), d = [], p = (f) => {
    const x = o[f.n], [g, b] = r[f.n], w = x[0].y === f.c ? g : x[x.length - 1].y === f.c ? b : void 0;
    return w === void 0 ? void 0 : u.get(w);
  }, m = (f, x, g, b) => {
    if (f.dir === "v") {
      const [O, B] = [x.x + 0.5, Math.min(f.c, x.x) - 0.5];
      return { axis: "x", at: f.c, from: g ? O : B, why: b, alt: { axis: "x", at: f.c, from: g ? B : O, why: b } };
    }
    const w = p(f), $ = Math.min(f.c, x.y), E = (O) => {
      const B = w.x > x.x === O, S = x.x + (B === O ? 0.5 : -0.5);
      return B ? [S, 1 / 0] : [-1 / 0, S];
    };
    return g ? !w || w.y > x.y + 0.5 ? { axis: "y", at: f.c, from: x.y + 0.5, why: b } : w.y < x.y - 0.5 ? { axis: "y", at: f.c, from: x.y - 0.5, why: b } : { axis: "y", at: f.c, from: w.y - 0.5, xr: E(!0), why: b } : !w || w.y < $ - 0.5 ? { axis: "y", at: f.c, from: $ - 0.5, why: b } : w.y > x.y + 0.5 ? { axis: "y", at: f.c, from: x.y + 0.5, why: b } : { axis: "y", at: f.c, from: x.y - 0.5, xr: E(!1), why: b };
  }, v = (f, x) => f.dir === "h" ? f.c > x.y + x.h / 2 : f.c > x.x + x.w / 2;
  for (const f of _u(o, a, r, c, P)) d.push(m(f, f.r, v(f, f.r), `near ${f.id}`));
  for (const f of Eu(o, h)) {
    const x = u.get(f.id);
    d.push(m(f, x, f.dir === "h" ? f.r.y >= x.y + x.h - 0.5 : v(f, x), `text ${f.id}`));
  }
  d.push(...fv(o, a));
  for (const f of Au(o)) d.push({ axis: f.dir === "h" ? "y" : "x", at: f.c, from: f.c - 0.5, why: "off raster" });
  if (!d.length)
    for (const f of Tu(o, a)) {
      const x = Math.min(f.corner, f.x) - 0.5;
      d.push({ axis: "x", at: x, from: x, cosmetic: !0, why: "tight" });
    }
  return d;
}
function fv(s, t) {
  const e = (i) => `${i.dir}${i.c}|${i.lo}|${i.hi}`, n = new Set(Ro(s, t).map(e));
  return Ro(s, t, P).map((i) => {
    const o = i.dir === "v" ? i.c : i.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: n.has(e(i)) || void 0 };
  });
}
const es = (s) => s.length + 1e3 * s.filter((t) => t.hard).length, mv = 60, gv = 10;
function To(s, t, e, n, i = []) {
  let o = 3;
  const a = (m) => `${m.axis}|${m.from}|${m.xr ?? ""}`, r = (m) => `${m.why}|${m.axis}`, c = /* @__PURE__ */ new Set(), h = (m) => new Map([...m].map(([v, f]) => [v, { ...f }])), u = /* @__PURE__ */ new Set();
  let d = { n: 1 / 0, pos: h(s), first: "", kind: "" }, p = 0;
  for (let m = 0; m < mv; m++) {
    const v = (E) => [...s.values()].some((O) => O[E.axis] > E.from && (!E.xr || O.x > E.xr[0] && O.x < E.xr[1])), f = ts(s, t, e, n, i).filter((E) => !u.has(a(E)) && (v(E) || E.alt && v(E.alt))), x = f.filter((E) => E.axis === "y").sort((E, O) => E.at - O.at), g = f.filter((E) => E.axis === "x").sort((E, O) => E.at - O.at), b = f.filter((E) => E.hard).sort((E, O) => E.at - O.at)[0] ?? x[0] ?? g[0];
    if (!b) return u.size ? es(ts(s, t, e, n, i)) : 0;
    const w = f.length + 1e3 * f.filter((E) => E.hard).length;
    if (b.cosmetic && o-- <= 0) {
      if (d.n >= w) return es(f);
      for (const [E, O] of d.pos) s.set(E, O);
      return es(ts(s, t, e, n, i));
    }
    const $ = b.alt && c.has(r(b)) ? b.alt : b;
    if (w < d.n)
      d = { n: w, pos: h(s), first: a(b), kind: b.alt && !c.has(r(b)) ? r(b) : "" }, p = 0;
    else if (++p >= gv) {
      for (const [E, O] of d.pos) s.set(E, { ...O });
      d.kind ? c.add(d.kind) : u.add(d.first), d = { n: 1 / 0, pos: h(s), first: "", kind: "" }, p = 0;
      continue;
    }
    for (const E of s.values()) E[$.axis] > $.from && (!$.xr || E.x > $.xr[0] && E.x < $.xr[1]) && (E[$.axis] += P);
  }
  if (d.n < 1 / 0) for (const [m, v] of d.pos) s.set(m, v);
  return es(ts(s, t, e, n, i));
}
const fi = ["x", "y", "xa", "xb"];
class yv {
  constructor(t, e = l("Arrange")) {
    this.pos = t, this.label = e, this.prev = /* @__PURE__ */ new Map(), this.prevWires = /* @__PURE__ */ new Map();
  }
  do(t) {
    for (const [e, n] of this.pos) {
      const i = t.block(e);
      i && (this.prev.set(e, { x: i.x, y: i.y }), i.x = n.x, i.y = n.y);
    }
    this.prevWires.clear();
    for (const e of t.plan.wires)
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && fi.some((n) => e[n] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(fi.map((n) => [n, e[n]])));
        for (const n of fi) delete e[n];
      }
  }
  undo(t) {
    for (const [e, n] of this.prev) {
      const i = t.block(e);
      i && Object.assign(i, n);
    }
    for (const [e, n] of this.prevWires) for (const i of fi) n[i] !== void 0 && (e[i] = n[i]);
  }
}
class Xl {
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
const Zl = 0.2, Yl = 4;
class vv {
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
    this.scale = Math.min(Yl, Math.max(Zl, this.scale * e)), this.x = t.x - n.x * this.scale, this.y = t.y - n.y * this.scale;
  }
  /**
   * Fit a world rectangle into a screen area with a margin. With ``minScale`` (small screens) the
   * zoom does not drop below it: the plan is shown readable from its top-left corner (the axis
   * that fits stays centred) and the rest is reached by panning. Returns whether the plan is
   * shown cut (false = the whole plan is visible).
   */
  fit(t, e, n, i = 40, o = 0) {
    if (t.w <= 0 || t.h <= 0)
      return this.x = i - t.x, this.y = i - t.y, this.scale = 1, !1;
    const a = (e - 2 * i) / t.w, r = (n - 2 * i) / t.h, c = Math.min(a, r), h = c < o, u = h ? Math.min(1, Math.max(o, Math.max(a, r))) : c;
    this.scale = Math.min(Yl, Math.max(Zl, Math.min(u, 1.5)));
    const d = (p, m, v) => v * this.scale <= p - 2 * i || !h ? (p - v * this.scale) / 2 - m * this.scale : i - m * this.scale;
    return this.x = d(e, t.x, t.w), this.y = d(n, t.y, t.h), h && (t.w * this.scale > e - 2 * i + 0.5 || t.h * this.scale > n - 2 * i + 0.5);
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const bv = 14, xv = 2 * ht;
class Ge {
  constructor(t, e) {
    this.selection = new Xl(), this.wireSelection = new Xl(), this.hint = "", this.quickAdd = null, this.armed = null, this.tapWiring = !1, this.snapPx = bv, this.viewport = new vv(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.staticKey = "", this.staticLayout = null, this.staticEnds = /* @__PURE__ */ new Map(), this.fullRoutes = 0, this.listeners = /* @__PURE__ */ new Set(), this.viewListeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new Vp(t, e), this.history = new Gp(this.model), this.sheet = te(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), te(this.model.plan).some((n) => n.id === this.sheet) || (this.sheet = te(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((n) => n.id)), this.wireSelection.prune(this.model.plan.wires.map(le)), this.emit();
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
    return Cr(e.x, e.y, n.x, n.y);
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
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = Py(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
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
    return ((e = this.view.stand.get(t.id)) == null ? void 0 : e.entry) ?? Y(this.model.catalog, t);
  }
  /** The block port behind a shown port (a port of a collapsed area: its area connection's). */
  realPort(t, e, n) {
    return this.view.real.get(Qn(t, e, n)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, n, i) {
    var h;
    const o = this.view, a = o.shown.get(Qn(t, e, n)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
    if (!a) return null;
    let r = ((h = o.stand.get(a.id)) == null ? void 0 : h.block) ?? this.model.block(a.id);
    if (!r) return null;
    i != null && i.ids.has(a.id) && (r = { ...r, x: r.x + i.dx, y: r.y + i.dy });
    const c = St(r, this.entryOf(r)).find((u) => u.dir === n && u.name === a.port);
    return c ? { ...c, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const n of this.shownBlocks)
      for (const i of St(n, this.entryOf(n))) {
        if (t && i.dir !== t) continue;
        const o = this.realPort(n.id, i.name, i.dir);
        e.push({ ...i, id: o.id, name: o.port });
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
      if (!ee(e)) continue;
      const i = n.stale ? this.typeBase.get(e) ?? n : n;
      this.typeBase.set(e, i);
      const o = Hp(i, this.model.plan, t);
      (o.stale ?? []).join() !== (n.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== xt) return;
    const n = { ...e.params, collapsed: !zs(e) }, i = new Ds(t, { params: n });
    i.label = zs(e) ? l("Expand area") : l("Collapse area"), this.history.run(i), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return kc(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return te(this.model.plan);
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit());
  }
  /** Which wire ends where: variants are made for the wires of the moment. */
  wireSig() {
    return this.wires.map(le).join(";");
  }
  posKey(t) {
    return t.map((e) => {
      const n = this.model.block(e);
      return `${e}:${n == null ? void 0 : n.x},${n == null ? void 0 : n.y}` + ((n == null ? void 0 : n.type) === xt ? `,${n.params.width}x${n.params.height}${zs(n) ? "c" : ""}` : "");
    }).join(";");
  }
  /**
   * Arrange the selection (2+ blocks), the selected areas (FRAME) or the whole sheet. An area is
   * arranged inside itself and fits itself around its blocks; around it, it is placed like one block
   * with its area connections as its ports, and takes everything inside it along. Clicking again right
   * after tries the next variant (best first); returns its name and position, or null when nothing to
   * arrange. Wires on interchangeable inputs (+ × & ≥1 …) change places where that keeps them from
   * crossing (same undo step; ``swapped`` = blocks with such a change).
   */
  arrange() {
    const t = this.blocks.filter((f) => f.type !== xt && this.selection.has(f.id)), e = this.blocks.filter((f) => f.type === xt && this.selection.has(f.id)), n = Qi(this.blocks, this.model.catalog);
    let i, o;
    if (t.length >= 2) {
      const f = this.blocks.filter((x) => x.type !== xt && !this.selection.has(x.id));
      i = t.map((x) => x.id), o = () => this.groupVariants(t, f);
    } else e.length ? (i = [...e.map((f) => f.id), ...ls(this.blocks, this.model.catalog, e.map((f) => f.id))], o = () => this.areasArranged(e, n)) : (i = this.blocks.map((f) => f.id), o = () => this.areasArranged([void 0], n));
    let a = this.arrangeState;
    if (!a || a.key !== this.posKey(i) + this.wireSig()) {
      const f = o();
      if (!f.length) return null;
      a = { key: "", variants: f, i: -1, shown: /* @__PURE__ */ new Map(), applied: [] };
    }
    const r = (f, x) => (a.shown.get(x) ?? f) !== f;
    let c = a.variants[(a.i + 1) % a.variants.length], h = c.result();
    for (; a.variants.length > 1 && a.i + 1 < a.variants.length && r(c, h.key); )
      a.variants.splice(a.i + 1, 1), c = a.variants[(a.i + 1) % a.variants.length], h = c.result();
    a.i = (a.i + 1) % a.variants.length, a.shown.set(h.key, c);
    const u = l("Arrange ({name})", { name: l(h.name) }), d = [];
    for (const [f, x] of h.sizes) {
      const g = this.model.block(f);
      g && (g.params.width !== x.width || g.params.height !== x.height) && d.push(new Ds(f, { params: { ...g.params, ...x } }));
    }
    const p = new yv(h.pos, u), m = Il(Vy(a.applied), h.swaps), v = [p, ...d, ...m.length ? [new Ao(m, u)] : []];
    return this.history.run(v.length > 1 ? new Be(v, u) : p), m.length && this.wireSelection.clear(), a.applied = h.swaps, a.key = this.posKey(i) + this.wireSig(), this.arrangeState = a, { name: h.name, i: a.i, n: a.variants.length, swapped: h.swaps.length };
  }
  /**
   * Swap the wires on interchangeable inputs (+ × & ≥1 MIN MAX …) so that they cross less: for the
   * selected blocks, else the whole sheet. First the wires of each block go in the order of their
   * sources, top down (``inputSwaps``); then any two wires of a block change places where the routed
   * sheet has fewer crossings after it (also a wire coming back from the right). Nothing moves; the
   * negation and the stored constant of an input go with its wire, the plan computes the same. A swap
   * that would leave more crossings than before, or wires closer to each other, is dropped. Returns the number of blocks changed (one
   * undo step).
   */
  untangle() {
    const t = this.view.hidden, e = this.blocks.filter((m) => !t.has(m.id)), n = this.selection.size ? e.filter((m) => this.selection.has(m.id)) : e, i = this.layout().lines, o = (m) => Ro(m.map((v) => v.pts), m.map((v) => v.net), P).length, a = (m) => {
      const v = new Ao(m);
      v.do(this.model), this.layoutKey = "";
      const f = this.layout().lines, x = o(f) > r ? 1 / 0 : jl(f);
      return v.undo(), this.layoutKey = "", x;
    }, r = o(i);
    let c = jl(i), h = [];
    const u = na(n, this.model, i.map((m) => ({ to: m.wire.to, a: m.from, b: m.pts.at(-1) })));
    if (u.length) {
      const m = a(u);
      if (m <= c) [h, c] = [u, m];
      else
        for (const v of u) {
          const f = a([...h, v]);
          f <= c && ([h, c] = [[...h, v], f]);
        }
    }
    let d = wv;
    const p = /* @__PURE__ */ new Map();
    for (const m of i) (p.get(m.wire.to[0]) ?? p.set(m.wire.to[0], /* @__PURE__ */ new Set()).get(m.wire.to[0])).add(m.wire.to[1]);
    for (let m = !0; m && c > 0 && d > 0; ) {
      m = !1;
      for (const v of n) {
        const f = Ra(Y(this.model.catalog, v), v.params).filter((x) => {
          var g;
          return (g = p.get(v.id)) == null ? void 0 : g.has(x);
        });
        if (!f.some((x) => v.tparams && x in v.tparams))
          for (let x = 0; x < f.length; x++)
            for (let g = x + 1; g < f.length && c > 0 && d > 0; g++) {
              d--;
              const b = Il(h, [{ id: v.id, map: { [f[x]]: f[g], [f[g]]: f[x] } }]), w = a(b);
              w < c && ([h, c, m] = [b, w, !0]);
            }
      }
    }
    return h.length ? (this.history.run(new Ao(h)), this.wireSelection.clear(), h.length) : 0;
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return Jl(Gl(t, this.wires, this.model, e), t.length).map((n) => {
      let i;
      return {
        result: () => {
          if (!i) {
            const { pos: o, swaps: a } = n.result();
            i = { name: n.name, pos: o, sizes: /* @__PURE__ */ new Map(), swaps: a, key: Ql(o, /* @__PURE__ */ new Map(), a) };
          }
          return i;
        }
      };
    });
  }
  /** Variants of the areas ``roots`` (undefined: the whole sheet); variant i is variant i of each. */
  areasArranged(t, e) {
    const n = t.map((o) => this.areaVariants(o, e)).filter((o) => o.length);
    if (!n.length) return [];
    const i = Math.max(...n.map((o) => o.length));
    return Array.from({ length: i }, (o, a) => {
      let r;
      return {
        result: () => {
          if (!r) {
            const c = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), u = [];
            for (const d of n) {
              const p = d[a % d.length].result();
              p.pos.forEach((m, v) => c.set(v, m)), p.sizes.forEach((m, v) => h.set(v, m)), u.push(...p.swaps);
            }
            r = { name: n[0][a % n[0].length].name, pos: c, sizes: h, swaps: u, key: Ql(c, h, u) };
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
    const n = this.model.catalog, i = (b) => e.get(b.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((b) => b.type !== xt && i(b)), a = this.blocks.filter((b) => b.type === xt && i(b)), r = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), h = [];
    for (const b of a) {
      if (zs(b)) {
        const { w: $, h: E } = Us(b.params);
        c.set(b.id, { width: $, height: E });
        continue;
      }
      const w = this.areaVariants(b, e)[0].result();
      w.pos.forEach(($, E) => r.set(E, $)), w.sizes.forEach(($, E) => c.set(E, $)), h.push(...w.swaps);
    }
    const u = /* @__PURE__ */ new Map();
    for (const b of a) for (const w of ls(this.blocks, n, [b.id])) u.set(w, b.id);
    const d = new Map(n), p = a.map((b) => {
      const w = this.blocks.filter((O) => e.get(O.id) === b.id && (an.test(O.type) || rn.test(O.type))).map((O) => ({ ...O, ...r.get(O.id) })), $ = this.view.stand.get(b.id), E = $ ? { ...$, entry: { ...$.entry, box: { ...$.entry.box, h: Math.max($.entry.box.h, c.get(b.id).height) } } } : Cy(b, c.get(b.id), w, n);
      return d.set(E.entry.type, E.entry), E.block;
    }), m = (b, w) => {
      var $;
      return w.test((($ = this.model.block(b)) == null ? void 0 : $.type) ?? "") && e.get(b) === u.get(b) ? b : "";
    }, v = [];
    for (const b of this.wires) {
      const w = u.get(b.from[0]), $ = u.get(b.to[0]);
      w && w === $ || v.push({ ...b, from: w ? [w, m(b.from[0], rn)] : b.from, to: $ ? [$, m(b.to[0], an)] : b.to });
    }
    const f = (b, w = []) => {
      const $ = /* @__PURE__ */ new Map();
      for (const O of o) {
        const B = (b == null ? void 0 : b.get(O.id)) ?? O;
        $.set(O.id, { x: B.x, y: B.y });
      }
      for (const O of a) {
        const B = (b == null ? void 0 : b.get(O.id)) ?? O, S = B.x - O.x, j = B.y - O.y;
        $.set(O.id, { x: O.x + S, y: O.y + j });
        for (const [q, ut] of u) {
          if (ut !== O.id) continue;
          const Nt = r.get(q) ?? this.model.block(q);
          $.set(q, { x: Nt.x + S, y: Nt.y + j });
        }
      }
      const E = new Map(c);
      if (t) {
        const O = a.map((B) => ({ ...B, params: { ...B.params, ...c.get(B.id) } }));
        E.set(t.id, uv(t, [...o, ...O], $, this.model));
      }
      return { pos: $, sizes: E, swaps: [...h, ...w] };
    }, x = [...o, ...p], g = Jl(Gl(x, v, { catalog: d }, [], t && dv(t)), x.length);
    return g.length ? g.map((b) => {
      let w;
      return { name: b.name, result: () => w ?? (w = f(b.result().pos, b.result().swaps)) };
    }) : [{ name: "Signal flow", result: () => f() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var n;
    const t = this.model.plan, e = t.blocks.filter((i) => i.sheet !== Pt(t, i));
    (n = t.sheets) != null && n.length || this.history.run(new Wn(this.sheets)), e.length && this.history.run(new Mr(e.map((i) => i.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = tu(this.model.plan), n = [...this.sheets, { id: e, name: t || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new Wn(n, l("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var i;
    const n = e.trim();
    return !n || ((i = this.sheets.find((o) => o.id === t)) == null ? void 0 : i.name) === n ? !1 : (this.history.run(new Wn(this.sheets.map((o) => o.id === t ? { ...o, name: n } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var i;
    const e = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (e.blocks.some((o) => Pt(e, o) === t)) return l("Sheet is not empty");
    const n = this.sheets[0].id;
    return this.history.run(new Wn(this.sheets.filter((o) => o.id !== t), l("Delete sheet"))), this.sheet === t && this.setSheet(((i = this.sheets[0]) == null ? void 0 : i.id) ?? n), null;
  }
  /** Switch a sheet off (its blocks stop) or back on: one undo step; false if unchanged. */
  setSheetOn(t, e) {
    return this.setSheetsOn({ [t]: e });
  }
  /** Switch several sheets (id -> on) in one undo step; false if nothing changes. */
  setSheetsOn(t) {
    let e = this.sheets;
    const n = e.filter((o) => o.id in t && ze(o) !== t[o.id]);
    if (!n.length) return !1;
    for (const o of n) e = Yd(e, o.id, t[o.id]);
    const i = n.length > 1 ? l("Switch sheets on/off") : t[n[0].id] ? l("Switch sheet on") : l("Switch sheet off");
    return this.history.run(new Wn(e, i)), !0;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const n = [...this.sheets], i = n.findIndex((a) => a.id === t), o = i + e;
    i < 0 || o < 0 || o >= n.length || ([n[i], n[o]] = [n[o], n[i]], this.pinSheets(), this.history.run(new Wn(n, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  /** Wires that would connect sheets if the selection moved to ``target``. */
  crossingCount(t) {
    return Sr(this.model.plan, new Set(this.selection.list()), t).length;
  }
  /** Move the selection to another sheet; ``jumps``: wires that would cross sheets become jump marks (one undo step). */
  moveSelectionToSheet(t, e = !1) {
    const n = new Set(this.selection.list());
    if (!n.size || t === this.sheet) return null;
    const i = Sr(this.model.plan, n, t);
    if (i.length && !e)
      return l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: i.length });
    this.pinSheets();
    const o = this.model.plan, a = Gr(this.model, i, (c) => n.has(c) ? t : Pt(o, this.model.block(c))), r = new Mr([...n], t);
    return this.history.run(a ? new Be([a, r], l("Move to other sheet")) : r), this.setSheet(t), this.selection.set([...n]), this.emit(), null;
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const n of t) n.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, n = this.detachedWire, i = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, a = t.kind === "side" ? t : null, r = [
      this.model.version,
      n ? le(n) : "",
      i ? `${i.net}:${i.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      a ? `${a.key}:${a.side}:${a.x}` : "",
      this.sheet
    ].join("|"), c = `${e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : ""}|${r}`;
    if (c === this.layoutKey) return this.layoutCache;
    const h = (w) => e != null && e.ids.has(w.id) ? { ...w, x: w.x + e.dx, y: w.y + e.dy } : w, u = [];
    for (const w of this.wires) {
      if (n && en(w, n)) continue;
      const $ = this.shownPort(w.from[0], w.from[1], "out", e), E = this.shownPort(w.to[0], w.to[1], "in", e);
      if (!$ || !E) continue;
      const O = os(w.from);
      u.push({
        wire: w,
        key: le(w),
        net: O,
        type: Ee(this.model, w.from[0], w.from[1], "out"),
        bundle: go(this.model, w.from[0], w.from[1], "out"),
        from: $,
        a: $,
        b: E,
        x: i && i.net === O ? i.x : w.x,
        y: o && o.key === le(w) ? o.y : w.y,
        xa: a && a.side === "a" && a.key === le(w) ? a.x : w.xa,
        xb: a && a.side === "b" && a.key === le(w) ? a.x : w.xb
      });
    }
    const d = this.shownBlocks.flatMap((w) => jc(h(w), this.entryOf(w)));
    let p, m;
    const v = this.staticLayout;
    if (e && v && this.staticKey === r) {
      const w = new Map(v.lines.map((E) => [E.key, E])), $ = /* @__PURE__ */ new Set();
      for (const E of u) {
        const O = this.staticEnds.get(E.key);
        (!O || O[0].x !== E.a.x || O[0].y !== E.a.y || O[1].x !== E.b.x || O[1].y !== E.b.y) && $.add(E.net);
      }
      $.size < u.length && (m = u.map((E) => $.has(E.net) ? void 0 : w.get(E.key)), p = m.map((E) => E == null ? void 0 : E.pts));
    }
    p || this.fullRoutes++;
    const { routes: f, junctions: x } = Fc(u, void 0, d, p), g = new Map(u.map((w) => [w.net, w.type])), b = new Set(u.filter((w) => w.bundle).map((w) => w.net));
    return this.layoutKey = c, this.layoutCache = {
      lines: u.map(({ wire: w, key: $, net: E, type: O, bundle: B, from: S }, j) => {
        const q = m == null ? void 0 : m[j];
        return q && q.wire === w && q.from.x === S.x && q.from.y === S.y && q.type === O && q.bundle === B ? q : { wire: w, key: $, net: E, type: O, bundle: B, from: S, pts: f[j] };
      }),
      junctions: x.map((w) => ({ ...w, type: g.get(w.net), bundle: b.has(w.net) }))
    }, e || (this.staticKey = r, this.staticLayout = this.layoutCache, this.staticEnds = new Map(u.map((w) => [w.key, [w.a, w.b]]))), this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture, e = this.armed;
    if (e && t.kind !== "wire") {
      const o = Ee(this.model, e.id, e.name, e.dir);
      return { a: e, b: e, type: o, bundle: go(this.model, e.id, e.name, e.dir), ok: !1, targets: this.candidates({ kind: "wire", fixed: e, start: { x: 0, y: 0 }, cursor: { x: 0, y: 0 }, moved: !1 }) };
    }
    if (t.kind !== "wire" || !t.moved) return null;
    const n = this.wireTarget(t), i = n ? oi(this.model, t.fixed, n.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (n == null ? void 0 : n.at) ?? this.viewport.toWorld(t.cursor),
      type: Ee(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      bundle: go(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      ok: !!(i != null && i.ok),
      reason: i && !i.ok ? i.reason : void 0,
      targets: this.candidates(t)
    };
  }
  /** Port under the cursor; for a wire started at an input also an existing wire (= branch of its net). */
  wireTarget(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", n = this.viewport.toWorld(t.cursor), i = this.snapPx / this.viewport.scale;
    let o = null, a = i;
    for (const h of this.shownPorts(e)) {
      const u = Math.hypot(h.x - n.x, h.y - n.y);
      u <= a && (a = u, o = h);
    }
    if (o) return { port: o, at: o };
    if (e !== "out") return null;
    let r = null, c = i / 2;
    for (const h of this.layout().lines) {
      const { d: u, q: d } = Pr(n, h.pts);
      u <= c && (c = u, r = { port: h.from, at: d });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", n = [];
    for (const i of this.shownPorts(e)) n.push({ ...i, ok: oi(this.model, t.fixed, i, t.detached).ok });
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
    const n = this.selection.list(), i = [...ls(this.blocks, this.model.catalog, n)].filter((o) => !this.selection.has(o));
    this.gesture = { kind: "move", start: e, dx: 0, dy: 0, ids: [...n, ...i], grab: t };
  }
  pointerDown(t, e, n = {}) {
    if (this.hint = "", this.quickAdd = null, t.kind !== "port" && !n.pan && (this.armed = null), n.pan) {
      this.gesture = { kind: "pan", last: e };
      return;
    }
    const i = !!(n.shift || n.ctrl);
    if (t.kind === "port") {
      this.startWire(t.id, t.port, t.dir, e);
      return;
    }
    if (t.kind === "wire") {
      i || this.selection.clear(), this.wireSelection.click(t.key, i), this.gesture = { kind: "wirePress", key: t.key, start: e, alt: !!n.alt }, this.emit();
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
        const { w: a, h: r } = Us(o.params);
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
    i || this.wireSelection.clear(), t.kind === "block" ? (this.selection.click(t.id, i), this.selection.has(t.id) && this.startMove(t.id, e)) : (i || this.selection.clear(), this.gesture = { kind: "marquee", start: e, end: e, additive: i }), this.emit();
  }
  /**
   * Pointer moved. Blocks snap their ports onto the raster, wire grips snap to raster lines; with
   * ``alt`` both use the fine grid.
   */
  pointerMove(t, e = {}) {
    const n = this.gesture, i = e.alt ? ht : P;
    if (n.kind === "pan")
      this.viewport.pan(t.x - n.last.x, t.y - n.last.y), n.last = t;
    else if (n.kind === "move") {
      const o = (t.x - n.start.x) / this.viewport.scale, a = (t.y - n.start.y) / this.viewport.scale, r = this.model.block(n.grab), c = r && !e.alt ? Si(r, r.x + o, r.y + a, this.model) : null;
      n.dx = c ? c.x - r.x : bt(o), n.dy = c ? c.y - r.y : bt(a);
    } else if (n.kind === "marquee")
      n.end = t;
    else if (n.kind === "resize")
      n.w = Math.max(80, bt(n.w0 + (t.x - n.start.x) / this.viewport.scale)), n.h = Math.max(60, bt(n.h0 + (t.y - n.start.y) / this.viewport.scale));
    else if (n.kind === "wire")
      n.cursor = t, n.moved || (n.moved = Math.hypot(t.x - n.start.x, t.y - n.start.y) > 3);
    else if (n.kind === "wirePress") {
      if (Math.hypot(t.x - n.start.x, t.y - n.start.y) <= 3) return;
      this.dragFromWire(n, t);
    } else if (n.kind === "bus")
      n.x = bt(n.x0 + (t.x - n.start.x) / this.viewport.scale, i);
    else if (n.kind === "lane")
      n.y = bt(n.y0 + (t.y - n.start.y) / this.viewport.scale, i);
    else if (n.kind === "side")
      n.x = bt(n.x0 + (t.x - n.start.x) / this.viewport.scale, i);
    else
      return;
    this.emitView();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new yo(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new Es(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new Es(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new Ri(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), n = this.viewport.toWorld(t.end), i = Cr(e.x, e.y, n.x, n.y);
      if (i.w > 0 || i.h > 0) {
        const o = new Set(this.shownBlocks.map((a) => a.id));
        this.selection.set(this.model.blocksIn(i).filter((a) => o.has(a)), t.additive);
      }
    }
    this.emit();
  }
  /** Press on a port: outputs start a new wire, a driven input picks up its wire's free end. */
  startWire(t, e, n, i) {
    ({ id: t, port: e } = this.realPort(t, e, n));
    const o = this.shownPort(t, e, n);
    if (!o) return;
    const a = n === "in" ? oh(this.model, t, e) : void 0;
    let r = o;
    a && (r = this.shownPort(a.from[0], a.from[1], "out") ?? r), this.gesture = { kind: "wire", fixed: r, detached: a, start: i, cursor: i, moved: !1, tapped: o }, this.hint = "", this.emit();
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: n.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = bt(o + (e.x - t.start.x) / this.viewport.scale, P));
      return;
    }
    this.wireSelection.clear();
    const i = Pr(this.viewport.toWorld(t.start), n.pts).q;
    this.gesture = { kind: "wire", fixed: n.from, start: t.start, cursor: e, moved: !0, anchor: i };
  }
  /** Grip position: middle of the vertical segment of the single selected wire (``len`` = segment length). */
  busHandle() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return null;
    const e = this.layout().lines.find((o) => o.key === t[0]);
    if (!e || e.pts.length !== 4 || e.pts[1].x !== e.pts[2].x) return null;
    const [n, i] = [e.pts[1].y, e.pts[2].y];
    return { net: e.net, x: e.pts[1].x, y: (n + i) / 2, len: Math.abs(i - n) };
  }
  /** Move the vertical segment (bus) of the selected wire's net by ``dx`` (one undo step). */
  shiftBus(t) {
    const e = this.busHandle();
    return !e || !t ? !1 : (this.history.run(new yo(e.net, bt(e.x + t, Math.abs(t) < P ? ht : P))), !0);
  }
  /** Grip position: middle of the horizontal middle segment of the single selected backward wire. */
  laneHandle() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return null;
    const e = this.layout().lines.find((o) => o.key === t[0]);
    if (!e || e.pts.length !== 6 || e.pts[2].y !== e.pts[3].y) return null;
    const [n, i] = [e.pts[2].x, e.pts[3].x];
    return { key: e.key, x: (n + i) / 2, y: e.pts[2].y, len: Math.abs(i - n) };
  }
  /** Move the middle segment of the selected backward wire by ``dy`` (one undo step). */
  shiftLane(t) {
    const e = this.laneHandle();
    return !e || !t ? !1 : (this.history.run(new Es(e.key, "y", bt(e.y + t, Math.abs(t) < P ? ht : P))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => le(e) === t && e.y !== void 0) && this.history.run(new Es(t, "y", void 0));
  }
  /** Grips on both vertical segments of the single selected backward wire (a = source side, b = target side). */
  sideHandles() {
    const t = this.wireSelection.list();
    if (t.length !== 1) return [];
    const e = this.layout().lines.find((i) => i.key === t[0]);
    if (!e || e.pts.length !== 6 || e.pts[2].y !== e.pts[3].y) return [];
    const n = (i, o, a) => ({ key: e.key, side: i, x: o.x, y: (o.y + a.y) / 2, len: Math.abs(a.y - o.y) });
    return [n("a", e.pts[1], e.pts[2]), n("b", e.pts[3], e.pts[4])].filter((i) => i.len >= 12);
  }
  /** Reset one vertical segment of a backward wire to its automatic position. */
  resetSide(t, e) {
    const n = e === "a" ? "xa" : "xb";
    this.model.plan.wires.some((i) => le(i) === t && i[n] !== void 0) && this.history.run(new Es(t, n, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => os(e.from) === t && e.x !== void 0) && this.history.run(new yo(t, void 0));
  }
  finishWire(t) {
    if (!t.moved && this.tapWiring) return this.tapPort(t.tapped ?? t.fixed);
    if (this.armed = null, !t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new _e([t.detached], [], l("Delete wire")));
      return;
    }
    const n = oi(this.model, t.fixed, e.port, t.detached);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    const i = [t.detached, n.replaces].filter((o) => !!o);
    this.history.run(new _e(i, [n.wire], "Verbinden")), this.wireSelection.set([]);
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
    const n = oi(this.model, e, t);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    this.history.run(new _e(n.replaces ? [n.replaces] : [], [n.wire], "Verbinden")), this.wireSelection.set([]);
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
    return Ee(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new kp(t, e)), !0);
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
  pinch(t, e, n, i) {
    this.viewport.pan(n, i), this.viewport.zoomAt(t, e), this.emitView();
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
    const n = e && this.model.block(e.id), i = this.model.catalog.get(t), o = n && St(n, Y(this.model.catalog, n)).find((p) => p.dir === "out" && p.name === e.port), a = n && Ee(this.model, n.id, e.port, "out"), r = i && a && Sh(i, {}, a);
    if (!o || !i || !r) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(t, 0, 0), h = this.blocks.filter((p) => p.type !== xt).flatMap((p) => [he(p, Y(this.model.catalog, p)), ...fn(p, Y(this.model.catalog, p))]).filter((p) => !!p);
    Object.assign(c, Lf(c, i, r, o, Ht(i, c.params), h)), this.placeOnSheet([c]);
    const u = { from: [n.id, e.port], to: [c.id, r] }, d = ih(this.model, os(u.from));
    return d !== void 0 && (u.x = d), this.history.run(new Be([new Ks([c]), new _e([], [u])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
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
    const n = this.viewport.toWorld(e), i = this.model.createBlock(t, 0, 0);
    return Object.assign(i, Si(i, n.x, n.y, this.model)), this.placeOnSheet([i]), this.history.run(new Ks([i])), this.selection.set([i.id]), this.offerNext(i.id), this.emit(), i.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var i;
    const e = this.model.block(t), n = e && Object.keys(((i = Y(this.model.catalog, e)) == null ? void 0 : i.outputs) ?? {})[0];
    this.quickAdd = n ? { id: t, port: n } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((i) => t.has(le(i)));
    if (!this.selection.size && !e.length) return;
    const n = [];
    e.length && n.push(new _e(e, [], l("Delete wires"))), this.selection.size && n.push(new wa(this.selection.list())), this.history.run(n.length === 1 ? n[0] : new Be(n, l("Delete"))), this.wireSelection.clear();
  }
  /** Replace a wire (and, for a selected wire, every selected wire) by a jump mark pair; one undo step. */
  wireToJump(t) {
    var r;
    const e = this.wireSelection.ids.has(t) ? this.wireSelection.ids : /* @__PURE__ */ new Set([t]), n = this.model.plan, i = n.wires.filter((c) => e.has(le(c))), o = !!((r = n.sheets) != null && r.length), a = Gr(this.model, i, (c) => o ? Pt(n, this.model.block(c)) : void 0);
    a && (this.history.run(a), this.wireSelection.clear());
  }
  /** Replace a jump mark by wires again (targets on the sheet of the source). Returns an error text. */
  jumpToWire(t) {
    const e = ef(this.model, t);
    return typeof e == "string" ? e : (this.history.run(e), this.selection.clear(), null);
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((n) => le(n) === t);
    e.length && (this.history.run(new _e(e, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, n = [], i) {
    const o = this.model.block(t);
    if (!o) return !1;
    const a = i ? Yg(this.model, t, e, i) : null;
    a && (e = a.patch);
    const r = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (r !== void 0 && dh(this.model, t, r)) return !1;
    const c = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(o.params)) && (e.comment === void 0 || e.comment === (o.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(o.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(o.hand ?? {})) && (e.retain === void 0 || e.retain === (o.retain !== !1)) && (e.tparams === void 0 || JSON.stringify(e.tparams) === JSON.stringify(o.tparams ?? {})) && (e.neg === void 0 || JSON.stringify(e.neg) === JSON.stringify(o.neg ?? [])), h = [];
    if (c || h.push(new Ds(t, e)), a && (a.remove.length || a.add.length) && h.push(new _e(a.remove, a.add)), r !== void 0 && h.push(new qp(t, r)), n.length && h.push(new ou(n)), !h.length) return !1;
    const u = r !== void 0 && this.selection.has(t);
    return this.history.run(h.length === 1 ? h[0] : new Be(h, n.length ? l("Rename reference") : l("Properties"))), u && this.selection.set([r], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, n) {
    const i = this.model.block(t);
    if (!i || (n === void 0 ? !(e in i.params) : i.params[e] === n)) return !1;
    const o = Op(this.model, t, e, n);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const n = Tp(this.model, t, e);
    return n ? (this.history.run(n), !0) : !1;
  }
  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(t) {
    return JSON.stringify(Yn(this.model.plan)) === JSON.stringify(t) ? !1 : (this.history.run(new $y(t)), !0);
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(t) {
    const e = Bm(Wo(this.model.plan), t);
    return Object.keys(e).length && this.history.run(new Rm(t)), e;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, n = Object.fromEntries(Object.entries(t).filter(([i, o]) => i === "group" ? (e[i] ?? "") !== o : e[i] !== o));
    return Object.keys(n).length ? (this.history.run(new Pp(n)), !0) : !1;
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
    this.selection.size && this.history.run(new Ri(this.selection.list(), t * ht, e * ht));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, Gh(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const n = this.viewport.toWorld(e ?? { x: 200, y: 150 }), i = Dl(this.model, { blocks: t.blocks, wires: t.wires }, bt(n.x), bt(n.y));
    if (!i.blocks.length) return [];
    const o = i.blocks.find((c) => c.type !== xt && c.type !== on) ?? i.blocks[0], a = Si(o, o.x, o.y, this.model);
    for (const c of i.blocks)
      c.x += a.x - o.x, c.y += a.y - o.y;
    i.label = l("Snippet “{name}”", { name: t.name }), this.placeOnSheet(i.blocks), this.history.run(i);
    const r = i.blocks.map((c) => c.id);
    return this.selection.set(r), this.emit(), r;
  }
  paste(t) {
    const e = typeof t == "string" ? Hy(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const n = xv * this.pasteCount, i = Dl(this.model, e, n, n);
    return i.blocks.length ? (this.placeOnSheet(i.blocks), this.history.run(i), this.selection.set(i.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  /** Fit this sheet into the view; ``minScale`` keeps it readable on small screens (see ``Viewport.fit``). */
  fit(t, e, n = 0) {
    const i = this.viewport.fit(this.model.bounds(new Set(this.blocks.map((o) => o.id))), t, e, 40, n);
    return this.emit(), i;
  }
}
const wv = 300, Ql = (s, t, e) => Da(s) + [...t].map(([n, i]) => `;${n}=${i.width}x${i.height}`).join("") + (e.length ? JSON.stringify(e) : ""), $v = 5, kv = 20, Sv = 1e4;
function ia(s) {
  return s >= 1 ? s.toFixed(1) : s >= 0.01 ? s.toFixed(3) : s > 0 ? "<0.01" : "0";
}
function Mv(s) {
  return s >= kv ? "alarm" : s >= $v ? "warn" : "ok";
}
function _v(s, t, e, n) {
  if (!s) return null;
  let i = null;
  if (e && t) {
    const o = n ?? s.plans[t];
    i = o ? ia(o.cpu_pct) : "–";
  }
  return { plan: i, total: ia(s.total.cpu_pct), level: Mv(s.total.cpu_pct) };
}
function tc(s, t, e, n, i, o) {
  const a = [s, l("{runs} runs/min, {ms} ms/min, {pct} % of one CPU core", { runs: t, ms: e, pct: ia(n) })];
  return i !== void 0 && o !== void 0 && a.push(l("Avg {avg} ms, max {max} ms per run", { avg: i, max: o })), a;
}
function Ev(s, t, e, n) {
  const i = [l("Compute load, last minute")];
  if (e && t) {
    const a = n ?? s.plans[t];
    a ? i.push("", ...tc(l("This plan"), a.runs_per_min, a.ms_per_min, a.cpu_pct, a.avg_ms, a.max_ms)) : i.push("", l("This plan"), l("Not running"));
  }
  const o = s.total;
  return i.push("", ...tc(l("All plans"), o.runs_per_min, o.ms_per_min, o.cpu_pct)), i.join(`
`);
}
class Av {
  constructor(t, e, n = Sv) {
    this.fetch = t, this.onChange = e, this.every = n, this.report = null, this.timer = null, this.busy = !1, this.gen = 0;
  }
  get running() {
    return this.timer !== null;
  }
  start() {
    this.timer || (this.tick(), this.timer = setInterval(() => void this.tick(), this.every));
  }
  stop() {
    this.timer && clearInterval(this.timer), this.timer = null, this.gen++;
  }
  async tick() {
    if (this.busy) return;
    this.busy = !0;
    const t = this.gen;
    try {
      const e = await this.fetch();
      t === this.gen && (this.report = e, this.onChange());
    } catch {
    } finally {
      this.busy = !1;
    }
  }
}
var Ov = Object.defineProperty, xs = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Ov(t, e, i), i;
};
let ec = null;
function nc() {
  return ec ?? (ec = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([s, t]) => ({
    uPlot: s.default ?? s,
    css: t.default
  }))), ec;
}
const sc = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"], Tv = 0.8, nr = class nr extends Kt {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), nc().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), (t = this.resize) == null || t.disconnect(), (e = this.plot) == null || e.destroy(), this.plot = void 0, cancelAnimationFrame(this.frame);
  }
  updated(t) {
    var n;
    const e = JSON.stringify([this.keys, this.keys.map((i) => this.labels[i] ?? i), this.loaded]);
    this.result !== this.built.result || e !== this.built.sig || this.keys.length && !this.plot ? (this.built = { result: this.result, sig: e }, this.build()) : t.has("cursor") && !this.hovering && ((n = this.plot) == null || n.redraw(!1, !1));
  }
  fit() {
    const t = this.renderRoot.querySelector(".box");
    this.plot && t && this.plot.setSize(this.size(t));
  }
  size(t) {
    var n, i;
    const e = ((i = (n = this.plot) == null ? void 0 : n.root.querySelector(".u-legend")) == null ? void 0 : i.offsetHeight) ?? 24;
    return { width: Math.max(200, t.clientWidth), height: Math.max(80, this.clientHeight - e - 8) };
  }
  async build() {
    var x;
    const t = ++this.token;
    (x = this.plot) == null || x.destroy(), this.plot = void 0;
    const e = this.result, n = this.renderRoot.querySelector(".box");
    if (!e || !this.keys.length || !n || !this.loaded) return;
    const { uPlot: i, css: o } = await nc();
    if (t !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const g = document.createElement("style");
      g.textContent = o, this.renderRoot.prepend(g);
    }
    const a = wm(e, this.keys), r = a.bool.filter(Boolean).length;
    let c = 0;
    const h = a.bool.map((g) => g ? c++ : -1), u = [a.x, ...a.ys.map((g, b) => a.bool[b] ? g.map((w) => w === null ? null : w * Tv + h[b]) : g)], d = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", p = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", m = { stroke: d, grid: { stroke: p, width: 1 }, ticks: { stroke: p, width: 1 } }, v = a.bool.some((g) => !g), f = {
      ...this.size(n),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, r)] } },
      axes: [
        { ...m, values: (g, b) => $m(b, (g.scales.x.max ?? 0) - (g.scales.x.min ?? 0), cr()) },
        { ...m, scale: "y", show: v, size: 50 },
        { ...m, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (g, b) => b === null ? "" : new Date(b * 1e3).toLocaleString(cr()) },
        ...this.keys.map((g, b) => ({
          label: this.labels[g] ?? g,
          scale: a.bool[b] ? "b" : "y",
          stroke: sc[b % sc.length],
          width: 1.6,
          paths: i.paths.stepped({ align: 1 }),
          value: (w, $, E, O) => O === null ? "–" : On(a.bool[b] ? a.ys[b][O] === null ? null : a.ys[b][O] === 1 : a.ys[b][O])
        }))
      ],
      cursor: { drag: { x: !0, y: !1 }, points: { size: 6 } },
      legend: { live: !0 },
      hooks: {
        setCursor: [
          (g) => {
            const b = g.cursor.left ?? -1;
            if (this.hovering = b >= 0, b < 0) return;
            const w = g.posToVal(b, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(
              () => this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: w }, bubbles: !0, composed: !0 }))
            );
          }
        ],
        draw: [
          (g) => {
            if (this.hovering || !this.cursor) return;
            const b = g.valToPos(this.cursor, "x", !0);
            if (b < g.bbox.left || b > g.bbox.left + g.bbox.width) return;
            const w = g.ctx;
            w.save(), w.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63", w.setLineDash([4, 3]), w.lineWidth = 1.2 * devicePixelRatio, w.beginPath(), w.moveTo(b, g.bbox.top), w.lineTo(b, g.bbox.top + g.bbox.height), w.stroke(), w.restore();
          }
        ]
      }
    };
    this.plot = new i(f, u, n), this.plot.over.addEventListener("dblclick", () => {
      var g;
      return (g = this.plot) == null ? void 0 : g.setScale("x", { min: e.t0, max: e.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? y`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? y`<div class="box"></div>` : y`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
nr.styles = Ut`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let We = nr;
xs([
  F({ attribute: !1 })
], We.prototype, "result");
xs([
  F({ attribute: !1 })
], We.prototype, "keys");
xs([
  F({ attribute: !1 })
], We.prototype, "labels");
xs([
  F({ type: Number })
], We.prototype, "cursor");
xs([
  R()
], We.prototype, "loaded");
xs([
  R()
], We.prototype, "failed");
Dt("yaac-trend", We);
function Jh(s) {
  return s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function La(s, t) {
  const e = new Set(t);
  if (!e.has(s)) return s;
  for (let n = 2; ; n++) if (!e.has(`${s}_${n}`)) return `${s}_${n}`;
}
function ic(s, t) {
  const e = structuredClone(s);
  return e.id = La(`${s.id}_copy`, t), e.name = l("{name} (copy)", { name: s.name || s.id }), e.rev = 0, e.enabled = !1, e;
}
const Ia = "yaac-plan";
function Pv(s, t) {
  const e = new Map(t.map((a) => [a.id, a])), n = [], i = /* @__PURE__ */ new Set(), o = (a) => {
    for (const r of a) {
      if (!ee(r.type)) continue;
      const c = r.type.slice(mn.length), h = e.get(c);
      !h || i.has(c) || (i.add(c), o(h.blocks), n.push(h));
    }
  };
  return o(s), n;
}
function Cv(s, t = []) {
  const { rev: e, enabled: n, ...i } = structuredClone(s);
  i.blocks = Hr(i.blocks);
  const o = Pv(s.blocks, t).map(({ id: a, name: r, desc: c, inputs: h, outputs: u, blocks: d, wires: p }) => ({ id: a, name: r, desc: c, inputs: h, outputs: u, blocks: Hr(d), wires: p }));
  return JSON.stringify({ kind: Ia, plan: i, ...o.length ? { types: o } : {} }, null, 2);
}
function Nv(s) {
  try {
    const t = JSON.parse(s);
    return (t == null ? void 0 : t.kind) !== Ia || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, blocks: ya(e.blocks), desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function oc(s, t) {
  const e = (n) => JSON.stringify([n.inputs, n.outputs, n.blocks, n.wires]);
  return e(s) === e(t);
}
function zv(s, t, e) {
  const n = (i) => {
    for (const o of i) {
      if (!ee(o.type)) continue;
      const a = e.get(o.type.slice(mn.length));
      a && (o.type = ln(a));
    }
  };
  n(s.blocks);
  for (const i of t)
    n(i.blocks), i.id = e.get(i.id) ?? i.id;
}
function Bv(s) {
  return `yaac_${Jh(s.id)}.json`;
}
function Rv(s, t) {
  let e;
  try {
    e = JSON.parse(s);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const n = e, i = n && typeof n == "object" && n.kind === Ia ? n.plan : n;
  if (!i || typeof i != "object" || !Array.isArray(i.blocks) || !Array.isArray(i.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = Jh(typeof i.id == "string" && i.id ? i.id : String(i.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 4 },
    ...i,
    blocks: ya(i.blocks).map(Yc),
    id: La(o, t),
    name: typeof i.name == "string" ? i.name : o,
    rev: 0,
    enabled: !1
  };
}
function Dv(s) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const n of s) {
    const i = String(((e = n.params) == null ? void 0 : e.entity_id) ?? "").trim();
    i.includes(".") && (t.get(i) ?? t.set(i, []).get(i)).push(n.id);
  }
  return t;
}
const Lv = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function Xh(s) {
  return [...s.message ?? [], s.exception ?? ""].join(`
`);
}
function Iv(s, t) {
  const e = Dv(t);
  if (!e.size) return [];
  const n = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${Lv(o)}(?![\\w])`)]), i = [];
  for (const o of s) {
    const a = Xh(o), r = n.filter(([, c]) => c.test(a)).map(([c]) => c);
    r.length && i.push({ entry: o, entities: r, blocks: [...new Set(r.flatMap((c) => e.get(c)))] });
  }
  return i.sort((o, a) => a.entry.timestamp - o.entry.timestamp);
}
function jv(s, t) {
  return s.filter((e) => e.entry.timestamp > t).length;
}
function Hv(s) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const n of s) {
    const i = n.entry.level.toUpperCase();
    (!e || t.indexOf(i) < t.indexOf(e)) && (e = i);
  }
  return e;
}
const Uv = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error"], Zh = 2e3;
function mi(s, t, e = Zh) {
  if (!t.length) return s;
  const n = /* @__PURE__ */ new Map();
  for (const o of s) n.set(o.seq, o);
  for (const o of t) n.set(o.seq, o);
  const i = [...n.values()].sort((o, a) => o.seq - a.seq);
  return i.length > e ? i.slice(i.length - e) : i;
}
const Fv = { plan: "", entity: "", kinds: [] };
function Wv(s, t) {
  const e = new Set(t.kinds), n = [];
  for (let i = s.length - 1; i >= 0; i--) {
    const o = s[i];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || n.push(o);
  }
  return n;
}
function Vv(s) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const n of s)
    n.plan && t.add(n.plan), n.entity && e.add(n.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class Kv {
  constructor(t = Zh) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = mi([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = mi(this.held, t.entries, this.max) : this.entries = mi(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = mi(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function qv(s) {
  return s.kind === "write_failed" || s.kind === "block_error" || s.kind === "plan" && s.text.startsWith("error") ? "error" : s.kind === "write_blocked" || s.kind === "plan" && s.text.startsWith("fallback") ? "warning" : "";
}
function Se(s) {
  return s == null ? "–" : typeof s == "boolean" ? l(s ? "on" : "off") : String(typeof s == "number" ? Math.round(s * 1e3) / 1e3 : s);
}
function Gv(s) {
  const t = s.indexOf(":"), e = t < 0 ? s : s.slice(0, t), n = t < 0 ? "" : s.slice(t + 1);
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
    case "ask":
      return l("answer to question {id}", { id: n });
    case "sheet":
      return l("sheet {id} switched on", { id: n });
    case "sheet_off":
      return l("sheet {id} switched off", { id: n });
    case "":
      return "";
    default:
      return s;
  }
}
function ac(s) {
  switch (s) {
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
      return s;
  }
}
function rc(s) {
  const t = s.indexOf(":"), e = t < 0 ? s : s.slice(0, t), n = t < 0 ? "" : s.slice(t + 1).trim(), o = {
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
function Jv(s) {
  const t = `${Se(s.old)} → ${Se(s.new)}`, e = s.block ? s.port ? `${s.block}.${s.port}` : s.block : "";
  switch (s.kind) {
    case "write":
      return l("{entity}: {change}", { entity: s.entity, change: t });
    case "write_blocked":
      return l("{entity}: {value} not written (write protection)", { entity: s.entity, value: Se(s.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: s.entity, value: Se(s.new), error: s.text });
    case "hand":
      return s.new === null || s.new === void 0 ? l("{target}: manual mode off", { target: e }) : l("{target}: manual {value}", { target: e, value: Se(s.new) });
    case "force":
      return s.new === null || s.new === void 0 ? l("{target}: released", { target: e }) : l("{target}: forced to {value}", { target: e, value: Se(s.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: e, what: s.text, rev: Se(s.new) });
    case "plan":
      return s.new !== null && s.new !== void 0 ? `${rc(s.text)} (rev ${Se(s.new)})` : rc(s.text);
    case "save":
      return s.text === "type" ? l("block type {id} saved (rev {rev})", { id: s.block, rev: Se(s.new) }) : l("saved (rev {rev})", { rev: Se(s.new) });
    case "block_error":
      return l("{target}: {error}", { target: e, error: s.text });
    default:
      return s.text;
  }
}
function lc(s) {
  return s.plan ? { plan: s.plan, block: s.block ? s.block.split("/")[0] : "" } : null;
}
function Mi(s) {
  const t = s.trim();
  return t === De ? "" : t;
}
function Wi(s) {
  var t;
  return ((t = s.group) == null ? void 0 : t.trim()) || De;
}
function cc(s, t) {
  return Wi(s) === (t.trim() || De) ? null : Mi(t);
}
function Xv(s, t, e) {
  return !e.trim() || Wi({ group: e }) === t ? [] : s.filter((n) => Wi(n) === t).map((n) => n.id);
}
function hc(s) {
  var t, e;
  if (s.kind === "plan") {
    const { plan: n, current: i, saved: o, online: a } = s;
    return [
      { action: "open", label: "Open", disabled: i },
      { action: "rename", label: "Rename" },
      { action: "settings", label: "Plan settings…", disabled: a && i },
      o ? { action: "versions", label: "Versions…" } : null,
      null,
      { action: "duplicate", label: "Create copy" },
      { action: "export", label: "Export as JSON", disabled: !o && !i },
      o ? n.enabled ? { action: "disable", label: "Disable" } : { action: "enable", label: "Enable" } : null,
      null,
      { action: "delete", label: o ? "Delete" : "Discard", danger: !0, disabled: a && i }
    ].filter((r, c, h) => r !== null || c > 0 && h[c - 1] !== null);
  }
  if (s.kind === "type") {
    const n = !!((t = s.type.used_by) != null && t.plans.length || (e = s.type.used_by) != null && e.types.length);
    return [
      { action: "open", label: "Open", disabled: s.current },
      { action: "settings", label: "Block type settings…" },
      null,
      { action: "delete", label: "Delete", danger: !0, disabled: n }
    ];
  }
  if (s.kind === "sheet") {
    const { sheet: n, shown: i, editable: o, toggle: a, empty: r, last: c } = s;
    return [
      { action: "open", label: "Show", disabled: i },
      { action: "rename", label: "Rename", disabled: !o },
      n.enabled === !1 ? { action: "sheet-on", label: "Switch sheet on", disabled: !a } : { action: "sheet-off", label: "Switch sheet off", disabled: !a },
      null,
      { action: "delete", label: "Delete empty sheet", danger: !0, disabled: !o || !r || c }
    ];
  }
  return s.kind === "group" ? [
    { action: "new", label: "New plan in this group" },
    { action: "rename-group", label: "Rename group", disabled: s.group === De }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
function ns(s) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").toLocaleLowerCase();
}
function Zv(s, t, e, n = (i) => i.name || i.id) {
  const i = ns(t.trim()), o = /* @__PURE__ */ new Map();
  if (!i) return { tree: s, sheets: o };
  const a = [];
  for (const r of s) {
    const c = ns(r.group).includes(i), h = [];
    for (const u of r.plans) {
      if (c || ns(n(u)).includes(i)) {
        h.push(u), o.set(u.id, null);
        continue;
      }
      const d = e(u).filter((p) => ns(p.name).includes(i));
      d.length && (h.push(u), o.set(u.id, new Set(d.map((p) => p.id))));
    }
    h.length && a.push({ group: r.group, plans: h });
  }
  return { tree: a, sheets: o };
}
const _i = ["auto", "light", "dark"], Yh = "yaac-theme";
function Yv(s, t, e) {
  return s !== "auto" ? s : t ?? e ? "dark" : "light";
}
function Qv(s) {
  return _i[(_i.indexOf(s) + 1) % _i.length];
}
function tb() {
  try {
    const s = localStorage.getItem(Yh);
    return _i.includes(s) ? s : "auto";
  } catch {
    return "auto";
  }
}
function eb(s) {
  try {
    localStorage.setItem(Yh, s);
  } catch {
  }
}
const nb = Ut`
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
    --yaac-bundle: #0891b2;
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
    --yaac-bundle: #22d3ee;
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
`, sb = "0.23.0";
var ib = Object.defineProperty, it = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && ib(t, e, i), i;
};
const Po = (s) => {
  var t;
  return !!((t = window.matchMedia) != null && t.call(window, s).matches);
};
function ob(s) {
  var n, i;
  const t = (n = s == null ? void 0 : s.config) == null ? void 0 : n.latitude, e = (i = s == null ? void 0 : s.config) == null ? void 0 : i.longitude;
  return typeof t == "number" && typeof e == "number" ? { lat: t, lon: e } : null;
}
const Cs = "\0new", ab = /* @__PURE__ */ new Set(), Co = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function gi(s) {
  return s ? s.status === "fallback" && s.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: s.fallback_rev })}
${Qt(s.error ?? "")}` : Qt(s.error ?? "") : "";
}
const dc = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, sr = class sr extends Kt {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = tb(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simStart = Ym(localStorage.getItem("yaac-simstart")), this.starting = null, this.simPending = null, this.onlinePending = null, this.btLimit = um(localStorage.getItem("yaac-btlimit")), this.btScenario = "", this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.layout = gl(window.innerWidth, window.innerHeight), this.navDrawer = !1, this.navFilter = "", this.libDrawer = !1, this.toolMenu = null, this.locked = cg(localStorage.getItem("yaac-lock"), Po("(pointer: coarse)"), Po("(any-pointer: fine)")), this.resizer = new ResizeObserver(() => this.measure()), this.onViewport = () => this.style.setProperty("--yaac-kb", `${lg(window.innerHeight, window.visualViewport)}px`), this.navPress = null, this.dropSheet = "", this.navCtx = null, this.refCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = Fv, this.evVersion = 0, this.tail = new Kv(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate(), this.loadPoller = new Av(
      () => this.api.load(),
      () => this.requestUpdate()
    ), this.syncLoad = () => {
      this.isConnected && this.api && !document.hidden ? this.loadPoller.start() : this.loadPoller.stop();
    }, this.navDown = (e) => {
      var o, a, r;
      if (e.pointerType !== "touch" || (a = (o = e.target).closest) != null && a.call(o, "input")) return;
      const n = e.target, i = { timer: 0, x: e.clientX, y: e.clientY, fired: !1 };
      i.timer = window.setTimeout(() => {
        var c;
        this.navPress === i && (i.fired = !0, (c = navigator.vibrate) == null || c.call(navigator, 15), n.dispatchEvent(new MouseEvent("contextmenu", { bubbles: !0, composed: !0, cancelable: !0, clientX: i.x, clientY: i.y })));
      }, Ih), clearTimeout((r = this.navPress) == null ? void 0 : r.timer), this.navPress = i;
    }, this.navMove = (e) => {
      const n = this.navPress;
      n && !n.fired && ji({ x: n.x, y: n.y }, { x: e.clientX, y: e.clientY }) && (clearTimeout(n.timer), this.navPress = null);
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
        var n, i, o;
        (n = this.navPress) != null && n.fired || (o = (i = e.target).closest) != null && o.call(i, ".sheet, .plan:not(.on)") && (this.navDrawer = !1);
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
    super.connectedCallback(), (t = this.media) == null || t.addEventListener("change", this.onMedia), this.logTimer = window.setInterval(() => void this.loadLog(), 3e4), document.addEventListener("visibilitychange", this.syncLoad), this.syncLoad(), this.resizer.observe(this), (e = window.visualViewport) == null || e.addEventListener("resize", this.onViewport);
  }
  measure() {
    if (!this.clientWidth) return;
    const t = gl(this.clientWidth, this.clientHeight);
    (t.size !== this.layout.size || t.short !== this.layout.short || t.drawers !== this.layout.drawers) && (this.layout = t), t.drawers || (this.navDrawer = this.libDrawer = !1);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), clearInterval(this.logTimer), document.removeEventListener("visibilitychange", this.syncLoad), this.loadPoller.stop(), this.stopEvents(), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia), this.resizer.disconnect(), (e = window.visualViewport) == null || e.removeEventListener("resize", this.onViewport);
  }
  willUpdate(t) {
    var e, n, i, o;
    this.hass && md(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new Gd(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.api && !this.loadPoller.running && this.syncLoad(), this.setAttribute("theme", Yv(this.themeMode, (i = (n = this.hass) == null ? void 0 : n.themes) == null ? void 0 : i.darkMode, !!((o = this.media) != null && o.matches))), this.setAttribute("layout", this.layout.size), this.toggleAttribute("short", this.layout.short), this.toggleAttribute("drawers", this.layout.drawers);
  }
  /** The edit lock is offered on small layouts and touch screens only (a desktop never sees it). */
  get lockable() {
    return this.layout.size !== "full" || Po("(pointer: coarse)");
  }
  /** Online or simulation: blocks can be dragged (positions only). */
  get movable() {
    return hg({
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
    return !this.narrow && ((t = this.hass) == null ? void 0 : t.dockedSidebar) !== "always_hidden" ? "" : customElements.get("ha-menu-button") ? y`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>` : y`<button class="hamenu" title=${l("Menu")}
      @click=${() => this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }))}>${ct("menu", 20)}</button>`;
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
      theme: dc[this.themeMode]
    };
  }
  openToolMenu(t) {
    const e = t.currentTarget.getBoundingClientRect();
    this.toolMenu = this.toolMenu ? null : { x: Math.max(8, Math.min(e.right - 230, window.innerWidth - 238)), y: e.bottom + 4 };
  }
  toolAction(t) {
    const e = this.editor;
    this.toolMenu = null, t === "new" ? this.newPlan() : t === "duplicate" ? this.duplicate() : t === "export" ? this.exportCurrent() : t === "import" ? this.importFile() : t === "delete" ? this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent() : t === "settings" ? this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" } : t === "versions" ? this.dialog = { kind: "history" } : t === "undo" ? this.undoRedo(!1) : t === "redo" ? this.undoRedo(!0) : t === "properties" ? this.editBlock((e == null ? void 0 : e.singleBlock) ?? null) : t === "arrange" ? this.arrange() : t === "untangle" ? this.untangle() : t === "snippet" ? this.saveSnippet() : t === "deleteSelection" ? e == null || e.deleteSelection() : t === "theme" && this.toggleTheme();
  }
  renderToolMenu() {
    const t = this.toolMenu;
    if (!t) return "";
    const e = (n) => {
      n.preventDefault(), this.toolMenu = null;
    };
    return y`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu tools" role="menu" style="left:${t.x}px;top:${t.y}px;max-height:calc(100dvh - ${t.y + 8}px - var(--yaac-sab))"
        @keydown=${(n) => n.key === "Escape" && e(n)}>
        ${og(this.toolState()).map(
      (n) => n ? y`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => this.toolAction(n.action)}>${l(n.label)}</button>` : y`<hr />`
    )}
      </div>`;
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = hr(this.catalog);
    for (const n of this.catalog) (t = this.editor) == null || t.model.catalog.set(n.type, n);
    (e = this.editor) == null || e.syncStale(), this.snippets = so(this.snippets);
  }
  toggleTheme() {
    this.themeMode = Qv(this.themeMode), eb(this.themeMode);
  }
  async init() {
    try {
      this.catalog = hr(await this.api.catalog()), this.loadCodePolicy(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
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
      this.snippets = so(await this.api.snippets());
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
    this.catalog = jp(this.catalog, this.blockTypes);
    const t = (e = this.editor) == null ? void 0 : e.model.catalog;
    if (t) {
      for (const n of [...t.keys()]) ee(n) && t.delete(n);
      for (const n of this.catalog) ee(n.type) && t.set(n.type, n);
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
    const i = this.snippets.find((r) => !r.builtin && r.name.toLowerCase() === n.toLowerCase());
    if (i && !confirm(l("Overwrite snippet “{name}”?", { name: i.name }))) return;
    const o = Uy(t.model, e, n, (i == null ? void 0 : i.id) ?? Fy(n, this.snippets.map((r) => r.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = so(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: n }));
    } catch (r) {
      this.fail(r);
    }
  }
  insertSnippet(t) {
    var a;
    const e = this.editor, n = this.snippets.find((r) => r.id === t);
    if (!e || !n || this.live) return;
    const i = (a = this.renderRoot.querySelector("yaac-canvas")) == null ? void 0 : a.getBoundingClientRect(), o = e.insertSnippet(n, i ? { x: i.width / 3, y: i.height / 3 } : void 0);
    this.snippetInserted(n.name, o);
  }
  /** Toast after inserting a snippet: how many blocks still need an entity. */
  snippetInserted(t, e) {
    const n = this.editor;
    if (!n || !e.length) return;
    const i = e.map((a) => n.model.block(a)).filter((a) => a !== void 0), o = Cp(i, n.model.catalog);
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
    const i = this.editor, o = i == null ? void 0 : i.model.block(t), a = i ? o && cn(o.type) ? sf(i.model.plan, t, i.sheet) : su(i.refs, i.model.plan, t) : [];
    if (!i || !a.length) return this.notify(l("No counterpart for this reference"), "error");
    if (a.length > 1) {
      const r = e ?? window.innerWidth / 2, c = n ?? window.innerHeight / 3, h = (a.length + 1) * 32 + 20;
      this.refCtx = {
        x: Math.max(4, Math.min(r, window.innerWidth - 264)),
        y: c + h > this.viewBottom() - 8 ? Math.max(8, c - h) : c,
        entries: a
      };
      return;
    }
    await this.jumpTo(a[0]);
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
    return y`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu" role="menu" aria-label=${l("Jump to")} style="left:${t.x}px;top:${t.y}px"
        @keydown=${(n) => n.key === "Escape" && e(n)}>
        <div class="ctxhead">${l("Jump to")}</div>
        ${t.entries.map(
      (n) => y`<button role="menuitem" class=${n.current ? "cur" : ""} @click=${() => void this.jumpTo(n)}>${n.label}</button>`
    )}
      </div>`;
  }
  setEditor(t) {
    var e;
    this.typeEdit = null, this.closeRevision(), this.stopLive(), (e = this.unsub) == null || e.call(this), this.dialog = null, t.serverRefs = this.refs;
    try {
      t.history.persist(new pd(t.model.plan.id, localStorage));
    } catch {
    }
    this.editor = t, this.unsub = t.onChange(() => this.requestUpdate(), !1), this.updateComplete.then(() => {
      var n;
      return (n = this.canvas) == null ? void 0 : n.fit();
    });
  }
  async open(t) {
    var i;
    if ((i = this.editor) != null && i.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const e = await this.api.getPlan(t), n = !!this.live && !this.sim;
    this.setEditor(new Ge(e, wn(this.catalog))), this.notify(""), n && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var n;
    (n = this.editor) != null && n.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new Ge(t, wn(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(ic(t.model.toJSON(), this.plans.map((e) => e.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([Cv(t, this.blockTypes)], { type: "application/json" })), n = document.createElement("a");
    n.href = e, n.download = Bv(t), n.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var n;
      const e = (n = t.files) == null ? void 0 : n[0];
      if (e)
        try {
          const i = await e.text(), o = Rv(i, this.plans.map((u) => u.id)), a = Nv(i), r = await this.importTypes(o, a), c = Ir(o.blocks, a), h = r ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: r }) : l("“{name}” imported – save to create it", { name: o.name });
          this.loadUnsaved(o, c.length ? `${h}. ${l("Contains Python code blocks ({ids}) – read their code before you enable the plan.", { ids: c.join(", ") })}` : h);
        } catch (i) {
          this.notify(i.message, "error");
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
    const n = new Map(this.blockTypes.map((r) => [r.id, r])), i = /* @__PURE__ */ new Set([...n.keys(), ...e.map((r) => r.id)]), o = /* @__PURE__ */ new Map(), a = [];
    for (const r of e) {
      const c = n.get(r.id), h = this.blockTypes.find((u) => u.id.startsWith(`${r.id}_`) && /^\d+$/.test(u.id.slice(r.id.length + 1)) && oc(u, r));
      if (!c) a.push(r);
      else {
        if (oc(c, r)) continue;
        if (h) o.set(r.id, h.id);
        else {
          const u = La(r.id, i);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: r.name, id: r.id, copy: u })
          ) && (i.add(u), o.set(r.id, u), a.push(r));
        }
      }
    }
    zv(t, e, o);
    for (const r of a) await this.api.saveType(r, null);
    return a.length && await this.loadTypes(), a.length;
  }
  async deleteCurrent() {
    const t = this.editor;
    if (!t) return;
    const e = t.model.plan.id, n = this.plans.some((i) => i.id === e);
    if (confirm(n ? l("Delete plan “{name}”? It can be restored from “Deleted plans”.", { name: t.model.plan.name || e }) : l("Discard unsaved plan?")))
      try {
        n && await this.api.deletePlan(e), t.history.markSaved(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan(), this.notify(n ? l("Plan deleted") : "");
      } catch (i) {
        this.fail(i);
      }
  }
  newPlan(t = "") {
    var i;
    if ((i = this.editor) != null && i.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const e = `plan_${Date.now().toString(36)}`, n = Mc(e, l("New plan"));
    t && (n.group = t), this.setEditor(new Ge(n, wn(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t) {
      if (this.typeEdit) return this.saveTypeSheet();
      try {
        const e = t.model.toJSON(), n = await this.api.savePlan(e, e.rev);
        t.model.plan.rev = n.rev, t.model.plan.enabled = n.enabled, Wp(t.model.plan, n.plan), t.history.markSaved();
        const i = await this.saveRefRenames(t.model.pendingRefRenames);
        t.model.pendingRefRenames = [], this.notify(
          i ? l("Saved (revision {rev}), {n} linked references renamed in other plans", { rev: n.rev, n: i }) : l("Saved (revision {rev})", { rev: n.rev })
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
        const i = new Ge(n.plan, wn(this.catalog));
        i.serverRefs = this.refs;
        const o = i.onChange(() => this.requestUpdate(), !1);
        this.revView = { info: n, editor: i, changes: My(n.plan, e.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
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
    const n = e.model.plan.id, i = e.model.plan.name || n;
    if (confirm(l("Restore revision {rev} of “{name}”? It is saved as a new revision; the current version stays in the history.", { rev: t, name: i })) && !(e.history.dirty && !confirm(l("Discard unsaved changes?"))))
      try {
        const o = await this.api.restorePlan(n, t, e.model.plan.rev);
        e.history.markSaved(), this.setEditor(new Ge(o.plan, wn(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: t, next: o.rev }));
      } catch (o) {
        this.fail(o);
      }
  }
  /** Bring a deleted plan back (its last revision, disabled) and open it. */
  async restoreDeleted(t) {
    var e, n;
    if (confirm(l("Restore deleted plan “{name}” (revision {rev})? It comes back disabled.", { name: t.name, rev: t.rev })) && !((e = this.editor) != null && e.history.dirty && !confirm(l("Discard unsaved changes?"))))
      try {
        const i = await this.api.restorePlan(t.id);
        (n = this.editor) == null || n.history.markSaved(), await this.refresh(), this.setEditor(new Ge(i.plan, wn(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: i.name || t.id, rev: i.rev }));
      } catch (i) {
        this.fail(i);
      }
  }
  /** Banner of a shown revision: read only, what differs from the current plan, restore and close. */
  renderRevBar() {
    const t = this.revView;
    if (!t) return "";
    const e = t.info;
    return y`<div class="crumbs revbar">
      <b>${l("Revision {rev} — read only", { rev: e.rev })}</b>
      <span class="ro">${Ui(e.ts)}${e.user ? ` · ${e.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${_y(t.changes)}</span>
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
    var i, o, a;
    if (((i = this.typeEdit) == null ? void 0 : i.id) === t || (o = this.editor) != null && o.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const e = this.blockTypes.find((r) => r.id === t);
    if (!e) return this.notify(l("Unknown block type {id}", { id: t }), "error");
    this.setEditor(new Ge(qh(e), wn(this.catalog))), this.typeEdit = e;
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
    const { type: n, problems: i } = Ly(t.model.plan, t.model.catalog, e);
    if (i.length) return this.notify(i.join(" · "), "error");
    try {
      let a;
      try {
        a = await this.api.saveType(n, e.rev);
      } catch (c) {
        if (!(c instanceof ss) || c.code !== "type_impact" || !c.impact) throw c;
        const h = Iy(c.impact, (d) => this.planName(d)), u = `${l("This change breaks:")}
${h}

${l("Save anyway? Plans that no longer run keep running their last working version.")}`;
        if (!confirm(u)) return;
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
    const { type: i, problems: o } = Rl(n.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(i, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: a, id: r } = By(n.model, t, i);
        n.history.run(a), n.selection.set([r]);
      }
      this.notify(
        e.replace ? l("Block type “{name}” saved – the area is now one block, save the plan to keep it", { name: i.name }) : l("Block type “{name}” saved – it is in the library under “My blocks”", { name: i.name })
      );
    } catch (a) {
      this.fail(a);
    }
  }
  /** New name and description of a stored type (saved at once; the open sheet keeps its edits). */
  async setTypeMeta(t, e) {
    var i;
    const n = this.blockTypes.find((o) => o.id === t);
    if (n)
      try {
        const { ports: o, used_by: a, ...r } = n, c = await this.api.saveType({ ...r, name: e.name, desc: e.desc }, n.rev);
        this.closeDialog(), await this.refresh(), ((i = this.typeEdit) == null ? void 0 : i.id) === t && this.editor && (this.typeEdit = { ...this.typeEdit, name: c.name, desc: c.desc, rev: c.rev }, this.editor.model.plan.name = c.name, this.editor.model.plan.rev = c.rev), this.notify(l("Block type “{name}” saved", { name: c.name }));
      } catch (o) {
        this.fail(o);
      }
  }
  /** Delete a block type that nothing uses. */
  async deleteType(t) {
    var i, o, a, r;
    const e = this.blockTypes.find((c) => c.id === t);
    if (!e) return;
    const n = [...(((i = e.used_by) == null ? void 0 : i.plans) ?? []).map((c) => this.planName(c)), ...((o = e.used_by) == null ? void 0 : o.types) ?? []];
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
    for (const n of new Set(t.map((i) => i.plan_id))) {
      const i = await this.api.getPlan(n), o = au(i, t.filter((a) => a.plan_id === n));
      o && await this.api.savePlan(i, i.rev ?? 0), e += o;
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
    const n = new Ji(), i = {};
    this.dialog = null, this.onlinePending = i, this.starting = "online";
    try {
      const o = await this.api.subscribeLive(e, (a) => {
        n.apply(a), this.live === n && (this.liveVersion = n.version, n.deleted && (this.stopLive(), this.notify(l("Plan was deleted"), "error")));
      });
      if (this.onlinePending !== i || this.editor !== t || this.sim || this.backtest) return o();
      this.liveUnsub = o, this.live = n, this.liveVersion = n.version, t.history.dirty ? this.notify(l("Unsaved changes: live values show the saved version"), "error") : n.status === "fallback" ? this.notify(l("This version does not run – live values of the last working version"), "error") : n.status !== "running" && this.notify(l("Plan is not running – no live values"));
    } catch (o) {
      this.onlinePending === i && this.fail(o);
    } finally {
      this.onlinePending === i && (this.onlinePending = null, this.starting === "online" && (this.starting = null));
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
    const t = tg(this.simStart, Date.now() / 1e3);
    return "error" in t ? (this.notify(t.error, "error"), null) : t.start;
  }
  setSimStart(t) {
    this.simStart = { ...this.simStart, ...t }, localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }
  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  async openSim(t, e) {
    var u, d;
    const n = new Zm(), i = {}, o = this.sim;
    this.simPending = i, this.starting = "sim";
    const a = e === "now" ? Qm(this.simStart, this.planRunning(t)) : "fresh", r = Eo(t.model.plan, this.simStart.scenario), c = { plan: t.model.plan, start: e, states: a, speed: 1, playing: !0, ...r ? { scenario: r } : {} }, h = (p) => {
      var x, g, b, w;
      const m = (x = n.info) == null ? void 0 : x.error, v = ((g = n.info) == null ? void 0 : g.block_errors) ?? 0;
      if (n.apply(p), this.sim !== n) return;
      this.liveVersion = n.version, this.requestUpdate();
      const f = (b = n.info) == null ? void 0 : b.last_block_error;
      p.ended ? (this.stopLive(), this.notify(p.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : (w = n.info) != null && w.error && !m ? this.notify(`${l("Simulation stopped with an error")}: ${Qt(n.info.error)}`, "error") : !v && f && this.notify(Pa(f), "error");
    };
    try {
      let p;
      try {
        p = await this.api.subscribeSim(c, h);
      } catch (v) {
        if (!(v instanceof ss && v.code === "too_many_sessions" && o && this.sim === o)) throw v;
        if ((u = this.simUnsub) == null || u.call(this), this.simUnsub = void 0, this.simPending !== i) return;
        p = await this.api.subscribeSim(c, h);
      }
      const m = this.backtest || this.live && this.live !== (o == null ? void 0 : o.live);
      if (this.simPending !== i || this.editor !== t || m) return p();
      (d = this.simUnsub) == null || d.call(this), this.simUnsub = p, this.sim = n, clearInterval(this.simAlive), this.simAlive = setInterval(() => {
        const v = this.sim;
        v && Gm(v, document.visibilityState === "visible") && this.api.simControl(v.session, { action: "keepalive" }).catch(() => {
        });
      }, qm), this.live = n.live, this.drill = [], this.liveVersion = n.version, n.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: n.missing.join(", ") }), "error");
    } catch (p) {
      this.simPending === i && this.fail(p);
    } finally {
      this.simPending === i && (this.simPending = null, this.starting === "sim" && (this.starting = null), this.sim === o && o && !this.simUnsub && this.stopLive());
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
    const i = this.sim;
    if (i)
      try {
        for (const [o, a] of Object.entries(n)) {
          const r = await this.api.simSet(i.session, { action: "set_signal", block_id: o, value: a });
          this.sim === i && i.setInfo(r.sim);
        }
        this.notify(l("Test signals applied in the simulation (save to keep them)"));
      } catch (o) {
        this.fail(o);
      }
    else this.backtest && await this.goBacktest();
  }
  /** Choice of the scenario a simulation start or backtest applies (hidden while the plan has none). */
  scenarioSelect(t, e, n = !1) {
    const i = this.editor, o = i ? Yn(i.model.plan) : [];
    if (!o.length) return "";
    const a = i ? Eo(i.model.plan, t) : "";
    return y`<select title=${l("Scenario: hand changes applied at their time after the start")} ?disabled=${n}
      @change=${(r) => e(r.target.value)}>
      <option value="" ?selected=${!a}>${l("Scenario: none")}</option>
      ${o.map((r) => y`<option value=${r.name} title=${Uh(r)} ?selected=${r.name === a}>${l("Scenario: {name}", { name: r.name })}</option>`)}
    </select>`;
  }
  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  async saveScenario(t) {
    const e = this.editor, n = this.sim;
    if (!(!e || !(n != null && n.session)))
      try {
        const i = await this.api.simScenario(n.session);
        if (this.editor !== e) return;
        e.setScenarios(vy(Yn(e.model.plan), t, i.overrides)), this.closeDialog(), this.requestUpdate(), i.full ? this.notify(l("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name: t, n: i.overrides.length }), "error") : this.notify(l("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name: t, n: i.overrides.length }));
      } catch (i) {
        this.fail(i);
      }
  }
  deleteScenario(t) {
    const e = this.editor;
    e && (e.setScenarios(by(Yn(e.model.plan), t)), this.requestUpdate());
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const t = this.editor;
    if (!t) return "";
    const e = Object.entries(Wo(t.model.plan)), n = e.length, i = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...e.map(([o, a]) => `${o}: ${zm(a)}`)];
    return y`<button class=${n ? "on" : ""} title=${i.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${n ? ` (${n})` : ""}</button>`;
  }
  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  simNotes(t) {
    const e = t.stillMissing(), n = Object.entries(t.assumed), i = [l("Inputs not fed from Home Assistant:"), ...n.map(([o, a]) => `${o}: ${pl(a)}`)].join(`
`);
    return y`${e.length ? y`<span class="chip warn" title=${l("Click an input to set its value")}>${ct("warning", 12)} ${l("No start value: {ids}", { ids: e.join(", ") })}</span>` : ""}
    ${n.length ? y`<span class="chip" title=${i}>${l("Assumed inputs: {n}", { n: n.length })}</span>` : ""}
    ${t.pastHistory && t.historyEnd !== null ? y`<span class="chip warn" title=${l("The recorded history ends at {time}: the inputs hold their last value since", { time: Ko(t.historyEnd) })}>${l("History over")}</span>` : ""}`;
  }
  /** Block states at the start: fresh or taken over from the running plan (start from now only). */
  statesSelect() {
    const t = this.editor, e = !!t && this.simStart.from === "now" && this.planRunning(t), n = l("Block states (timers, counters, latches, ...) at the start: fresh, or where the running plan is now"), i = e && this.simStart.states === "live";
    return y`<select title=${e ? n : `${n}
${l("Only for a start from now while the plan is running")}`} ?disabled=${!e}
      @change=${(o) => this.setSimStart({ states: o.target.value })}>
      <option value="fresh" ?selected=${!i}>${l("States: fresh")}</option>
      <option value="live" ?selected=${i}>${l("States: from the running plan")}</option>
    </select>`;
  }
  renderSimBar() {
    const t = this.sim, e = t == null ? void 0 : t.info;
    if (!t || !e) return "";
    const n = !t.active;
    return y`<div class="sim-bar">
      ${e.playing ? y`<button title=${l("Pause")} ?disabled=${n} @click=${() => this.simControl({ action: "pause" })}>${ct("pause", 14)}</button>` : y`<button title=${l("Play")} ?disabled=${n} @click=${() => this.simControl({ action: "play" })}>${ct("play", 14)}</button>`}
      <button title=${l("Step: to the next timer or input change")} ?disabled=${n} @click=${() => this.simControl({ action: "step" })}>${ct("step", 14)}</button>
      <span class="sep"></span>
      ${Hm.map(
      (i) => y`<button class=${e.speed === i ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: i })}
          @click=${() => this.simControl({ action: "speed", speed: i })}>${i}×</button>`
    )}
      <span class="sep"></span>
      ${Um.map(
      (i) => y`<button title=${l("Jump ahead (clicks while a jump runs add up)")} ?disabled=${n || !Wm(e)} @click=${() => this.simControl({ action: "jump", seconds: i.s })}>${l(i.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${Ko(e.now)}</span>
      <span class="muted">${t.elapsed()}</span>
      ${e.target !== null ? y`<span class="muted" title=${l("Simulated time still to run")}>${l("Running…")} ${Fm(e)}</span>` : ""}
      ${e.slow ? y`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${e.done && !e.error ? y`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${e.error ? y`<span class="chip warn" title=${Qt(e.error)}>${ct("warning", 12)} ${l("Error")}</span>` : ""}
      ${((i) => i ? y`<span class="chip warn" title=${i.title}>${ct("warning", 12)} ${i.label}</span>` : "")(Km(e))}
      ${this.simNotes(t)}
      ${e.overrides_full ? y`<span class="chip warn" title=${l("A scenario saved from this simulation misses the later hand changes")}>${l("Only the first 1000 hand changes recorded")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${l("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => this.dialog = { kind: "scenarios" }}>${l("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(i) => {
      const o = i.target.value;
      this.setSimStart(o === "history" && !this.simStart.at ? { from: o, at: wo(Date.now() / 1e3 - 86400) } : { from: o });
    }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history" ? y`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${wo(Date.now() / 1e3 - rs)} max=${wo(Date.now() / 1e3)} @change=${(i) => this.setSimStart({ at: i.target.value })} />` : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (i) => this.setSimStart({ scenario: i }))}
      <button title=${l("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${l("Restart")}</button>
      ${this.simStarting ? y`<span class="muted">${l("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${Jm(e)}>${l("Writes")}: ${t.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${ct("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(t = ((e) => (e = this.backtest) == null ? void 0 : e.range)() ?? "24 h") {
    var c;
    const n = this.editor;
    if (!n) return;
    this.live && this.stopLive(), this.closeRevision();
    const i = ((c = dl.find((h) => h.id === t)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), a = this.backtest, r = { range: t, loading: !0, keys: (a == null ? void 0 : a.keys) ?? [], cursor: o, result: a == null ? void 0 : a.result };
    this.backtest = r, this.dialog = null;
    try {
      const h = n.model.plan, u = Eo(h, this.btScenario), d = await this.api.replay({ plan: h, t0: o - i, t1: o, points: 1500, max_seconds: this.btLimit, ...u ? { scenario: u } : {} });
      if (this.backtest !== r || this.editor !== n) return;
      const p = r.keys.length ? r.keys.filter((v) => v in d.series) : vm(h, d);
      this.backtest = { ...r, loading: !1, result: d, keys: p, live: ul(d, o) }, this.liveVersion++;
      const m = Vm(d);
      d.error ? this.notify(`${l("Backtest stopped with an error")}: ${Qt(d.error)}`, "error") : d.truncated && d.t_end ? this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(d.t_end), s: this.btLimit }), "error") : m && this.notify(m, "error");
    } catch (h) {
      this.backtest === r && (this.backtest = { ...r, loading: !1 }), this.fail(h);
    }
  }
  setLimit(t) {
    this.btLimit = t, localStorage.setItem("yaac-btlimit", String(t));
  }
  setCursor(t) {
    const e = this.backtest;
    e != null && e.result && (this.backtest = { ...e, cursor: t, live: ul(e.result, t) }, this.liveVersion++);
  }
  pickPort(t, e, n) {
    const i = this.backtest, o = this.editor;
    if (!(i != null && i.result) || !o) return;
    const a = bm(o.model.plan, t, e, n);
    if (!(a in i.result.series)) return this.notify(l("No values recorded for {key}", { key: a }), "error");
    if (!zh(i.result.series[a]) && !i.keys.includes(a))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: a }));
    this.backtest = { ...i, keys: xm(i.keys, a) };
  }
  /** Legend names: block id and port, with the entity of input/output blocks. */
  trendLabels(t) {
    var i;
    const e = this.editor, n = {};
    for (const o of t) {
      const [a] = o.split("."), r = (i = e == null ? void 0 : e.model.block(a)) == null ? void 0 : i.params.entity_id;
      n[o] = typeof r == "string" && r ? `${o} (${r})` : o;
    }
    return n;
  }
  renderTrend() {
    const t = this.backtest;
    if (!t) return "";
    const e = t.result, n = [];
    e != null && e.missing.length && n.push(l("No history: {ids}", { ids: e.missing.join(", ") }));
    for (const [a, r] of Object.entries((e == null ? void 0 : e.assumed) ?? {})) n.push(`${a}: ${pl(r)}`);
    const o = Object.keys((e == null ? void 0 : e.writes) ?? {}).map((a) => `${a}: ${km(e, a)}`).join(" · ");
    return y`<div class="trend">
      <div class="trend-bar">
        ${dl.map(
      (a) => y`<button class=${t.range === a.id ? "on" : ""} ?disabled=${t.loading} @click=${() => this.goBacktest(a.id)}>${a.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${t.loading} @click=${() => this.goBacktest()}>${ct("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${t.loading}
          @change=${(a) => this.setLimit(Number(a.target.value))}>
          ${Nh.map((a) => y`<option value=${a} ?selected=${a === this.btLimit}>${l("max. {s} s", { s: a })}</option>`)}
        </select>
        ${this.signalButton()}
        ${this.scenarioSelect(this.btScenario, (a) => {
      this.btScenario = a, this.goBacktest();
    }, t.loading)}
        ${t.loading ? y`<span class="muted">${l("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${e ? y`<span class="muted" title=${l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${o || "–"}</span>` : ""}
        ${n.length ? y`<span class="chip warn" title=${n.join(`
`)}>${ct("warning", 12)} ${n.length}</span>` : ""}
      </div>
      <yaac-trend .result=${e} .keys=${t.keys} .labels=${this.trendLabels(t.keys)} .cursor=${t.cursor}
        @yaac-cursor=${(a) => this.setCursor(a.detail.t)}></yaac-trend>
    </div>`;
  }
  /** Online: open the inside of instance ``id`` of the shown sheet (read-only, live values). */
  drillInto(t) {
    var u;
    const e = ((u = this.drill.at(-1)) == null ? void 0 : u.editor) ?? this.editor, n = e == null ? void 0 : e.model.block(t);
    if (!this.live || !e || !n || !ee(n.type)) return;
    const i = this.blockTypes.find((d) => ln(d.id) === n.type);
    if (!i) return this.notify(l("Block type {id} not found", { id: n.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, a = new Set(e.model.plan.wires.filter((d) => d.to[0] === t).map((d) => d.to[1])), { plan: r, fed: c } = Dy(i, n, a), h = new Ge(r, new Map(this.editor.model.catalog));
    this.drill = [...this.drill, { id: o, name: i.name, editor: h, fed: c }], this.updateComplete.then(() => {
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
    const i = t.editor.model.plan.blocks.filter((a) => ee(a.type)).map((a) => {
      var r;
      return { id: a.id, outputs: ((r = this.blockTypes.find((c) => ln(c.id) === a.type)) == null ? void 0 : r.outputs) ?? [] };
    }), o = cm(e, t.id, i);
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
    const i = this.editor;
    if (!(!i || !this.live))
      try {
        const a = this.sim;
        let r;
        if (a) {
          const h = await this.api.simSet(a.session, Xm((o = i.model.block(t)) == null ? void 0 : o.type, t, e, n));
          a.setInfo(h.sim), r = h.forces;
        } else r = await this.api.force(i.model.plan.id, t, e, n);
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
    const i = this.editor;
    if (!(!i || this.sim)) {
      if (i.history.dirty) return this.notify(l("Save first: manual mode changes the saved plan"), "error");
      try {
        const c = await this.api.hand(i.model.plan.id, t, e, n), h = i.model.block(t);
        if (i.model.plan.rev = c.rev, h) {
          const u = { ...h.hand };
          c.hand ? u[e] = c.hand : delete u[e], Object.keys(u).length ? h.hand = u : delete h.hand;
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
        } catch (i) {
          e.undo(), this.fail(i);
        }
        this.requestUpdate();
        return;
      }
      try {
        const i = await this.api.tune(
          e.model.plan.id,
          t,
          { params: n.params, comment: n.comment ?? "", expose: n.expose ?? {}, hand: n.hand ?? {}, retain: n.retain !== !1 },
          e.model.plan.rev
        );
        e.model.plan.rev = i.rev, e.history.markSaved(), this.notify(i.live ? l("{id}: applied (live)", { id: t }) : l("{id}: applied, plan restarted", { id: t })), await this.refresh();
      } catch (i) {
        e.undo(), e.history.markSaved(), this.fail(i);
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
    var c, h, u, d, p, m, v, f, x;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "history")
      return y`<yaac-history-dialog .api=${this.api} .planId=${t.model.plan.id} .planName=${t.model.plan.name}
        .viewing=${((c = this.revView) == null ? void 0 : c.info.rev) ?? 0}
        @close=${() => this.closeDialog()}
        @show=${(g) => void this.showRevision(g.detail.rev)}
        @restore=${(g) => void this.restoreRevision(g.detail.rev)}></yaac-history-dialog>`;
    if (e.kind === "refRename")
      return y`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(g) => {
        const b = g.detail.map((w) => ({ plan_id: w.plan_id, block_id: w.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, b), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "signals")
      return y`<yaac-signal-dialog .inputs=${Om(t.model.plan, t.model.catalog)} .signals=${Wo(t.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(g) => this.applySignals(g.detail)}></yaac-signal-dialog>`;
    if (e.kind === "scenarios")
      return y`<yaac-scenario-dialog .scenarios=${Yn(t.model.plan)} ?canSave=${!!((h = this.sim) != null && h.session) && !this.sim.ended}
        @close=${() => this.closeDialog()}
        @save=${(g) => void this.saveScenario(g.detail.name)}
        @delete=${(g) => this.deleteScenario(g.detail.name)}></yaac-scenario-dialog>`;
    if (e.kind === "plan")
      return y`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((g) => g.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((g) => g.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(g) => {
        const { sheetsOn: b, ...w } = g.detail;
        t.setPlanSettings(w), t.setSheetsOn(b), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const g = t.model.block(e.frame), b = ((g == null ? void 0 : g.comment) ?? "").split(/\r?\n/)[0].trim();
      return y`<yaac-type-dialog mode="area" .typeName=${b} .taken=${this.blockTypes.map((w) => w.id)}
        .problems=${(w) => Rl(t.model, e.frame, w).problems}
        @close=${() => this.closeDialog()}
        @apply=${(w) => this.saveAreaAsType(e.frame, w.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const g = this.blockTypes.find((b) => b.id === e.id);
      return g ? y`<yaac-type-dialog mode="edit" .typeId=${g.id} .typeName=${g.name} .desc=${g.desc ?? ""}
        .usedBy=${[...(((u = g.used_by) == null ? void 0 : u.plans) ?? []).map((b) => this.planName(b)), ...((d = g.used_by) == null ? void 0 : d.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(b) => this.setTypeMeta(g.id, b.detail)}></yaac-type-dialog>` : "";
    }
    const n = t.model.block(e.id), i = n && Y(t.model.catalog, n);
    if (!n || !i) return "";
    const o = new Set(t.model.plan.wires.filter((g) => g.to[0] === n.id).map((g) => g.to[1])), a = {}, r = {};
    if (this.live) {
      for (const g of t.model.plan.wires.filter((b) => b.to[0] === n.id)) {
        const b = this.live.value(g.from[0], g.from[1]);
        typeof b == "number" && (a[g.to[1]] = b);
      }
      for (const g of Object.keys(i.outputs)) r[g] = this.live.value(n.id, g);
    }
    return y`<yaac-block-dialog .block=${n} .refNames=${i.category === "jump" ? Zp(t.model.plan) : ru(t.refs)} .entry=${i} .wired=${o} .states=${((p = this.hass) == null ? void 0 : p.states) ?? {}} .baseUrl=${((v = (m = this.hass) == null ? void 0 : m.hassUrl) == null ? void 0 : v.call(m, "")) ?? ""} .liveInputs=${a} .liveOutputs=${r} .site=${ob(this.hass)} .cfgSchema=${i.cfg ? (x = (f = t.model.catalog.get("CFG")) == null ? void 0 : f.schemas) == null ? void 0 : x[i.cfg] : void 0}
      .codePolicy=${this.codePolicy} .codeCheck=${(g) => this.api.codeCheck(g)}
      .idError=${this.live ? void 0 : (g) => dh(t.model, n.id, g)}
      ?typeActions=${!this.live}
      ?typeSheet=${!!this.typeEdit && !this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: n.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(n.type.slice(mn.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(g) => {
      var O;
      const b = String(n.params.name ?? ""), w = String(((O = g.detail.params) == null ? void 0 : O.name) ?? b), $ = w !== b ? iu(t.refs, t.model.plan, n.id, b) : [];
      if ($.length) {
        this.dialog = { kind: "refRename", id: n.id, patch: g.detail, from: b, to: w, links: $ };
        return;
      }
      const E = t.updateBlock(n.id, g.detail, [], g.detail.portMap);
      this.closeDialog(), E && this.live && this.tuneBlock(n.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav(t = !1) {
    const e = this.editor, n = e == null ? void 0 : e.model.plan.id, i = [...this.plans];
    if (e && !this.typeEdit && !i.some((m) => m.id === n) && i.push({ id: n, name: `${e.model.plan.name} (${l("new")})`, group: e.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen && !t)
      return y`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const o = !!this.live, a = !!this.navFilter.trim(), r = Zv(eu(i), this.navFilter, te, (m) => (m.id === n ? e.model.plan.name : m.name) || m.id), c = (m) => !a || ns(m).includes(ns(this.navFilter.trim())), h = this.blockTypes.filter((m) => c(m.name || m.id)), u = this.deleted.filter((m) => c(m.name)), d = i.find((m) => m.id === this.dragPlan), p = (m) => ({
      kind: "plan",
      plan: m,
      current: m.id === n,
      saved: this.plans.some((v) => v.id === m.id),
      online: o
    });
    return y`<nav class="nav ${t ? "drawer" : ""}" @contextmenu=${(m) => this.openNavMenu(m, { kind: "empty" })}
        @click=${t ? this.drawerClick : null}>
      <div class="navhead"><span>${l("Plans")}</span>${t ? y`<button class="navbtn" title=${l("Close")} @click=${() => this.navDrawer = !1}>✕</button>` : y`<button class="navbtn" title=${l("Collapse navigator")} @click=${() => this.toggleNav()}>«</button>`}</div>
      <label class="navsearch">${ct("search", 14)}<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        type="search" placeholder=${l("Search plans")} .value=${this.navFilter}
        @input=${(m) => this.navFilter = m.target.value}
        @keydown=${(m) => {
      m.key === "Escape" && this.navFilter && (m.stopPropagation(), this.navFilter = "");
    }} /></label>
      <div class="navtree" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp} @pointercancel=${this.navUp}
        @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${a && !r.tree.length && !h.length && !u.length ? y`<div class="navnone">${l("No plans found")}</div>` : ""}
      ${r.tree.map(
      (m) => {
        var v;
        return Fd(a, y`<details open class=${this.dropGroup === m.group ? "drop" : ""}
            @dragover=${(f) => {
          !d || cc(d, m.group) === null || (f.preventDefault(), f.dataTransfer.dropEffect = "move", this.dropGroup = m.group);
        }}
            @dragleave=${(f) => {
          !f.currentTarget.contains(f.relatedTarget) && this.dropGroup === m.group && (this.dropGroup = "");
        }}
            @drop=${(f) => {
          f.preventDefault(), this.dropOnGroup(m.group);
        }}>
          <summary @contextmenu=${(f) => this.openNavMenu(f, { kind: "group", group: m.group })}>${((v = this.renaming) == null ? void 0 : v.kind) === "group" && this.renaming.key === m.group ? this.renameInput(m.group, (f) => this.renameGroup(m.group, f)) : l(m.group)}</summary>
          ${m.plans.map((f) => {
          var E;
          const x = f.id === n, g = r.sheets.get(f.id), b = (x ? e.sheets : te(f)).filter((O) => !g || g.has(O.id)), w = (x ? e.model.plan.name : f.name) || f.id, $ = ((E = this.renaming) == null ? void 0 : E.kind) === "plan" && this.renaming.key === f.id;
          return y`<div class="plan ${x ? "on" : ""} ${this.dragPlan === f.id ? "dragging" : ""}" title=${gi(f) || l(Co[f.status] ?? f.status)}
                draggable=${$ || t ? "false" : "true"}
                @dragstart=${(O) => {
            O.dataTransfer.setData("application/x-yaac-plan", f.id), O.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = f.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !x && !$ && this.open(f.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: f.id }}
                @contextmenu=${(O) => this.openNavMenu(O, p(f))}>
                <span class="led ${f.status}"></span>${$ ? this.renameInput(w, (O) => this.renamePlan(f.id, O)) : w}</div>
              ${b.length > 1 || x || g ? b.map(
            (O) => y`<div class="sheet ${x && e.sheet === O.id ? "on" : ""} ${ze(O) ? "" : "off"}"
                      title=${ze(O) ? O.name : `${O.name}: ${l("switched off, stopped")}`}
                      @contextmenu=${(B) => this.openNavMenu(B, x ? this.sheetTarget(e, O) : p(f))}
                      @click=${() => this.gotoSheet(f.id, O.id)}>${O.name}${ze(O) ? "" : y`<span class="offb">${l("off")}</span>`}</div>`
          ) : ""}`;
        })}</details>`);
      }
    )}
      ${h.length ? y`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${h.map((m) => {
      var x, g;
      const v = ((x = this.typeEdit) == null ? void 0 : x.id) === m.id, f = ((g = m.used_by) == null ? void 0 : g.plans.length) ?? 0;
      return y`<div class="plan ${v ? "on" : ""}" title=${`${m.desc || m.id}
${f === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: f })}`}
                @click=${() => !v && this.openType(m.id)}
                @contextmenu=${(b) => this.openNavMenu(b, { kind: "type", type: m, current: v })}>
                <span class="led type"></span>${m.name || m.id}</div>`;
    })}</details>` : ""}
      ${u.length ? y`<details class="deleted">
            <summary>${l("Deleted plans")} (${u.length})</summary>
            ${u.map(
      (m) => y`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: m.rev, time: Ui(m.archived) })}${m.by ? ` (${m.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(m)}><span class="led"></span>${m.name}</div>`
    )}</details>` : ""}
      ${d ? y`<div class="newgroup ${this.dropGroup === Cs ? "drop" : ""}"
            @dragover=${(m) => {
      m.preventDefault(), this.dropGroup = Cs;
    }}
            @dragleave=${() => this.dropGroup === Cs && (this.dropGroup = "")}
            @drop=${(m) => {
      m.preventDefault(), this.dropOnGroup(Cs);
    }}>+ ${l("Drop here for a new group")}</div>` : ""}
      </div>
    </nav>`;
  }
  /** Inline name field in the navigator: Enter or leaving it commits, Escape cancels. */
  renameInput(t, e) {
    let n = !1;
    const i = (o) => {
      n || (n = !0, this.renaming = null, o !== null && o.trim() && o.trim() !== t && e(o.trim()));
    };
    return y`<input class="ren" .value=${t} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
      @click=${(o) => o.stopPropagation()} @dblclick=${(o) => o.stopPropagation()}
      @keydown=${(o) => {
      o.stopPropagation(), o.key === "Enter" ? i(o.target.value) : o.key === "Escape" && i(null);
    }}
      @blur=${(o) => i(o.target.value)} />`;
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
    const n = hc(e).length * 32 + 12, i = Math.max(4, Math.min(t.clientX, window.innerWidth - 204)), o = t.clientY + n > this.viewBottom() - 8 ? Math.max(8, t.clientY - n) : t.clientY;
    this.navCtx = { x: i, y: o, target: e };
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
        ${hc(t.target).map(
      (n) => n ? y`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => void this.navAction(n.action, t.target)}>${l(n.label)}</button>` : y`<hr />`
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
    const i = this.renderRoot.querySelector(".ctxmenu");
    if (!i) return;
    const o = i.getBoundingClientRect();
    o.right > innerWidth - 4 && (i.style.left = `${Math.max(4, innerWidth - o.width - 4)}px`);
    const a = this.viewBottom();
    o.bottom > a - 4 && (i.style.top = `${Math.max(4, a - o.height - 4)}px`), (r = i.querySelector("button:not([disabled])")) == null || r.focus();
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
        const u = c.removeSheet(h);
        u && this.notify(u, "error");
      }
      this.requestUpdate();
      return;
    }
    if (e.kind !== "plan") {
      t === "new" ? this.newPlan(e.kind === "group" ? Mi(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
      return;
    }
    const { plan: n, current: i } = e, o = async () => i ? this.editor.model.toJSON() : await this.api.getPlan(n.id);
    try {
      switch (t) {
        case "open":
          return await this.open(n.id);
        case "rename":
          this.renaming = { kind: "plan", key: n.id };
          return;
        case "settings":
          i || await this.open(n.id), ((a = this.editor) == null ? void 0 : a.model.plan.id) === n.id && (this.dialog = { kind: "plan" });
          return;
        case "versions":
          i || await this.open(n.id), ((r = this.editor) == null ? void 0 : r.model.plan.id) === n.id && (this.dialog = { kind: "history" });
          return;
        case "duplicate":
          return this.loadUnsaved(ic(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
        case "export":
          return this.download(await o());
        case "enable":
        case "disable": {
          const c = await this.api.enablePlan(n.id, t === "enable");
          return i && (this.editor.model.plan.enabled = c.enabled), await this.refresh(), this.notify(c.enabled ? l("Plan enabled") : l("Plan disabled"));
        }
        case "delete":
          return i ? await this.deleteCurrent() : confirm(l("Delete plan “{name}”? It can be restored from “Deleted plans”.", { name: n.name || n.id })) ? (await this.api.deletePlan(n.id), await this.refresh(), this.notify(l("Plan deleted"))) : void 0;
      }
    } catch (c) {
      this.fail(c);
    }
  }
  /** Rename or move a plan: saved plans via the backend (no restart), the open unsaved one in the editor. */
  async setMeta(t, e) {
    const n = this.editor, i = (n == null ? void 0 : n.model.plan.id) === t ? n : void 0;
    if (!this.plans.some((a) => a.id === t)) {
      i == null || i.setPlanSettings(e);
      return;
    }
    const o = await this.api.setPlanMeta(t, e);
    if (i) {
      const a = i.model.plan;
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
    const n = Xv(this.plans, t, e), i = this.editor;
    try {
      for (const o of n) await this.setMeta(o, { group: Mi(e) });
      i && !this.plans.some((o) => o.id === i.model.plan.id) && Wi(i.model.plan) === t && i.setPlanSettings({ group: Mi(e) }), await this.refresh();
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
    if (t === Cs) {
      const r = (a = prompt(l("Name of the new group"))) == null ? void 0 : a.trim();
      if (!r) return;
      t = r;
    }
    const i = cc(n, t);
    if (i !== null)
      try {
        await this.setMeta(e, { group: i }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: n.name || e, group: l(i || De) }));
      } catch (r) {
        this.fail(r);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? Iv(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, n = t.model.plan.id, i = this.logSeen[n] ?? 0, o = jv(e, i), a = Hv(o ? e.filter((h) => h.entry.timestamp > i) : e), r = o ? a === "ERROR" || a === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
    return y`<button class="logbtn ${r}" title=${l("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${ct(o ? "warning" : "list")}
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
            ${c === "events" ? this.renderEvents() : this.renderHaLog(e, i)}
          </div>` : ""}`;
  }
  when(t) {
    const e = new Date(t * 1e3);
    return e.toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? e.toLocaleTimeString() : e.toLocaleString();
  }
  /** YAAC event log: filters and the entries, newest first (click opens the plan at the block). */
  renderEvents() {
    this.evVersion;
    const t = this.evFilter, e = this.tail.entries, { plans: n, entities: i } = Vv(e), o = new Map(this.plans.map((d) => [d.id, d.name || d.id])), a = (d) => o.get(d) ?? d, r = Wv(e, t), c = 300, h = (d) => this.evFilter = { ...t, ...d }, u = (d) => d.target.value;
    return y`<div class="evfilter">
        <select title=${l("Plan")} @change=${(d) => h({ plan: u(d) })}>
          <option value="" ?selected=${!t.plan}>${l("All plans")}</option>
          ${n.map((d) => y`<option value=${d} ?selected=${t.plan === d}>${a(d)}</option>`)}
        </select>
        <select title=${l("Entity")} @change=${(d) => h({ entity: u(d) })}>
          <option value="" ?selected=${!t.entity}>${l("All entities")}</option>
          ${i.map((d) => y`<option value=${d} ?selected=${t.entity === d}>${d}</option>`)}
        </select>
        <select title=${l("Kind")} @change=${(d) => h({ kinds: u(d) ? [u(d)] : [] })}>
          <option value="" ?selected=${!t.kinds.length}>${l("All kinds")}</option>
          ${Uv.map((d) => y`<option value=${d} ?selected=${t.kinds[0] === d}>${ac(d)}</option>`)}
        </select>
      </div>
      ${r.slice(0, c).map((d) => this.renderEvent(d, a))}
      ${r.length > c ? y`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: r.length - c })}</div>` : ""}
      <div class="hint">${e.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const n = qv(t), i = lc(t);
    return y`<div class="logitem ${n}" title=${i != null && i.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${n}">${ac(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? y`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${Jv(t)}${t.trigger ? y`<span class="trg"> ← ${Gv(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const n = (i) => {
      const o = [];
      let a = Xh(i.entry).trim();
      for (; ; ) {
        let r = -1, c = "";
        for (const h of i.entities) {
          const u = a.indexOf(h);
          u >= 0 && (r < 0 || u < r) && ([r, c] = [u, h]);
        }
        if (r < 0) break;
        o.push(a.slice(0, r), y`<mark>${c}</mark>`), a = a.slice(r + c.length);
      }
      return o.push(a), o;
    };
    return y`${t.map(
      (i) => y`<div class="logitem ${i.entry.timestamp > e ? "new" : ""}" title=${l("Click to select the block")}
          @click=${() => this.showLogBlocks(i)}>
          <div class="meta"><span class="lvl ${i.entry.level.toUpperCase()}">${i.entry.level}</span>
            <span>${this.when(i.entry.timestamp)}</span>${(i.entry.count ?? 1) > 1 ? y`<span>${l("{n}×", { n: i.entry.count ?? 1 })}</span>` : ""}
            <span>${i.entry.name}</span></div>
          <div class="msg">${n(i)}</div></div>`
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
    const e = lc(t);
    if (!e || !this.plans.some((r) => r.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const n = this.editor, i = e.block && (n == null ? void 0 : n.model.plan.id) === e.plan ? n.model.block(e.block) : void 0;
    !n || !i || (n.setSheet(Pt(n.model.plan, i)), n.selection.set([i.id]), (a = this.canvas) == null || a.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((n) => n.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, n = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !n) return;
    const i = Pt(e.model.plan, n);
    e.setSheet(i), e.selection.set(t.blocks.filter((a) => {
      const r = e.model.block(a);
      return !!r && Pt(e.model.plan, r) === i;
    })), (o = this.canvas) == null || o.focus();
  }
  toggleNav() {
    this.navOpen = !this.navOpen, localStorage.setItem("yaac-nav", this.navOpen ? "1" : "0");
  }
  async gotoSheet(t, e, n) {
    var o;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== t && await this.open(t);
    const i = this.editor;
    !i || i.model.plan.id !== t || (i.setSheet(e), n && i.selection.set([n]), this.fitSoon());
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
    for (const a of t.model.plan.blocks) n.set(Pt(t.model.plan, a), (n.get(Pt(t.model.plan, a)) ?? 0) + 1);
    const i = !e && !this.starting, o = t === this.editor;
    return y`<div class="tabs" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp}
        @pointercancel=${this.navUp} @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${t.sheets.map((a, r) => {
      const c = Qd(t.model.plan, a.id, t.sheet === a.id, i), h = i ? l("Click: show · double-click: rename · right-click: menu") : a.name;
      return y`<div class="tab ${t.sheet === a.id ? "on" : ""} ${this.dropSheet === a.id ? "drop" : ""} ${ze(a) ? "" : "off"}"
          title=${ze(a) ? h : `${h}
${l("Switched off: the blocks do not run")}`}
          @click=${() => {
        t.setSheet(a.id), this.fitSoon();
      }}
          @contextmenu=${(u) => o && this.openNavMenu(u, this.sheetTarget(t, a))}
          @dblclick=${() => i && this.renameSheet(t, a.id)}>
          ${a.name}${ze(a) ? "" : y`<span class="offb">${l("off")}</span>`}<span class="n">${n.get(a.id) ?? 0}</span>
          ${c.move ? y`<span class="tb" title=${l("Move left")} @click=${(u) => this.sheetOp(u, () => r > 0 && t.moveSheet(a.id, -1))}>‹</span>
                <span class="tb" title=${l("Move right")} @click=${(u) => this.sheetOp(u, () => t.moveSheet(a.id, 1))}>›</span>` : ""}
          ${c.remove ? y`<span class="tb del" title=${l("Delete empty sheet")} @click=${(u) => this.sheetOp(u, () => {
        const d = t.removeSheet(a.id);
        d && this.notify(d, "error");
      })}>×</span>` : ""}</div>`;
    })}
      ${i ? y`<button title=${l("Add sheet")} @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>` : ""}
      ${i && t.selection.size && t.sheets.length > 1 ? y`<select title=${l("Move selection to another sheet")} @change=${(a) => {
      const r = a.target.value;
      a.target.value = "";
      const c = r ? t.crossingCount(r) : 0;
      if (c && !confirm(l("{n} wire(s) would connect sheets. Replace them with jump marks?", { n: c }))) return;
      const h = r && t.moveSelectionToSheet(r, c > 0);
      h && this.notify(h, "error"), this.requestUpdate();
    }}>
            <option value="">${l("Move selection to …")}</option>
            ${t.sheets.filter((a) => a.id !== t.sheet).map((a) => y`<option value=${a.id}>${a.name}</option>`)}
          </select>` : ""}
      ${this.renderLoad(t)}
    </div>`;
  }
  /** Compute load of the open plan and of all plans, right-aligned in the tab bar. */
  renderLoad(t) {
    var r;
    const e = t.model.plan.id, n = t === this.editor && !this.typeEdit && !this.backtest && !this.revView && !this.sim, i = ((r = this.live) == null ? void 0 : r.load) ?? null, o = this.loadPoller.report, a = _v(o, e, n, i);
    return !a || !o ? "" : y`<span class="loadbar ${a.level}" title=${Ev(o, e, n, i)}>
      ${a.plan === null ? "" : y`<span class="lp"><span class="lbl">${l("Plan")}</span> ${a.plan}</span>`}
      <span class="lt"><span class="lbl">${l("Total")}</span> ${a.total}</span><span class="unit">% CPU</span></span>`;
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
      empty: !n.blocks.some((i) => Pt(n, i) === e.id),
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
          const i = await this.api.setSheets(n.model.plan.id, n.sheets, n.model.plan.rev);
          n.model.plan.rev = i.rev, n.history.markSaved(), this.notify(l(e ? "Sheet switched on (live)" : "Sheet switched off (live)")), await this.refresh();
        } catch (i) {
          n.undo(), n.history.markSaved(), this.fail(i);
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
    return !e || ze(e) ? "" : y`<div class="crumbs sheetoff" role="status">
      <span class="offb">${l("off")}</span>
      <span>${l("This sheet is switched off: its blocks do not run, as if the plan were stopped.")}</span>
      <button class="txt" @click=${() => void this.setSheetOn(e.id, !0)}>${l("Switch sheet on")}</button>
    </div>`;
  }
  renameSheet(t, e) {
    const n = t.sheets.find((o) => o.id === e), i = prompt(l("Sheet name"), (n == null ? void 0 : n.name) ?? "");
    i !== null && t.renameSheet(e, i), this.requestUpdate();
  }
  arrange() {
    var n;
    const t = (n = this.editor) == null ? void 0 : n.arrange();
    if (!t) return this.notify(l("Nothing to arrange"), "error");
    const e = t.swapped ? ` · ${l("inputs swapped on {n} blocks", { n: t.swapped })}` : "";
    this.notify(l("Arrangement {i}/{n}: {name}", { i: t.i + 1, n: t.n, name: l(t.name) }) + e), this.fitSoon();
  }
  /** Swap the wires on interchangeable inputs (+ × & ≥1 …) so that they do not cross; nothing moves. */
  untangle() {
    var e;
    const t = (e = this.editor) == null ? void 0 : e.untangle();
    if (t !== void 0) {
      if (!t) return this.notify(l("No crossing wires on interchangeable inputs"));
      this.notify(l("Untangled: inputs swapped on {n} blocks", { n: t }));
    }
  }
  sheetOp(t, e) {
    t.stopPropagation(), e(), this.requestUpdate();
  }
  notify(t, e = "ok") {
    this.message = t, this.messageKind = e, clearTimeout(this.messageTimer), t && (this.messageTimer = window.setTimeout(() => this.message = "", e === "error" ? 8e3 : 3e3));
  }
  fail(t) {
    if (!(t instanceof ss)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : t.errors.length && t.message !== t.errors.join("; ") ? `${Qt(t.message)}: ${t.errors.map(Qt).join("; ")}` : t.errors.length === 1 ? Qt(t.errors[0]) : Qt(t.message);
    this.notify(e, "error");
  }
  render() {
    var m, v, f, x, g, b, w;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, n = this.plans.find(($) => $.id === e), i = (n == null ? void 0 : n.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, a = ((m = this.live) == null ? void 0 : m.forces.size) ?? 0, r = [...(((v = this.live) == null ? void 0 : v.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([$, E]) => `${$} = ${E}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun", h = this.layout.size === "phone", u = this.layout.size !== "full", d = this.layout.drawers, p = y`<button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!t || !!this.revView} @click=${() => this.save()}>
          ${ct("save")}<span class="label">${l("Save")}</span>${t != null && t.history.dirty ? y`<span class="dirty"></span>` : ""}
        </button>`;
    return y`
      <div class="toolbar">
        ${this.renderMenuButton()}
        ${d ? y`<button class="navtoggle ${this.navDrawer ? "on" : ""}" title=${l("Plans")} @click=${() => {
      this.libDrawer = !1, this.navDrawer = !this.navDrawer;
    }}>${ct("list", 20)}</button>` : ""}
        <div class="brand"><span class="logo">${ct("logo", 18)}</span><span>YAAC<span class="version">${sb}</span></span></div>
        <div class="select">
          <select title=${l("Choose plan")} @change=${($) => this.open($.target.value)}>
            ${this.plans.map(
      ($) => y`<option value=${$.id} ?selected=${$.id === e}>${($.id === e ? t.model.plan.name : $.name) || $.id}</option>`
    )}
            ${t && !n ? y`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        ${u ? y`<button class="more ${this.toolMenu ? "on" : ""}" title=${l("More")} @click=${($) => this.openToolMenu($)}>${ct("more", 20)}</button>` : y`<div class="group">
          <button title=${l("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${ct("file")}<span class="label">${l("New")}</span></button>
          <button title=${l("Duplicate")} ?disabled=${!t || o || !!this.typeEdit} @click=${() => this.duplicate()}>${ct("copy")}</button>
          <button title=${l("Export as JSON")} ?disabled=${!t || !!this.typeEdit} @click=${() => this.exportCurrent()}>${ct("download")}</button>
          <button title=${l("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${ct("upload")}</button>
          <button title=${this.typeEdit ? l("Delete block type") : l("Delete plan")} ?disabled=${!t || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${ct("trash")}</button>
          <button title=${this.typeEdit ? l("Block type settings") : l("Plan settings")} ?disabled=${!t || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${ct("gear")}</button>
          <button title=${l("Versions")} ?disabled=${!n || !!this.typeEdit} @click=${() => this.dialog = { kind: "history" }}>${ct("history")}</button>
        </div>
        <div class="group">
          <button title=${l("Undo (Ctrl+Z)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canUndoMove) : !(t != null && t.history.canUndo)}
            @click=${() => this.undoRedo(!1)}>${ct("undo")}</button>
          <button title=${l("Redo (Ctrl+Y)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canRedoMove) : !(t != null && t.history.canRedo)}
            @click=${() => this.undoRedo(!0)}>${ct("redo")}</button>
          <button title=${l("Properties (double-click, Enter)")} ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${ct("sliders")}</button>
          <button title=${l("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !t}
            @click=${() => this.arrange()}>${ct("layout")}<span class="label">${l("Arrange")}</span></button>
          <button title=${l("Untangle inputs (U): swap the wires on interchangeable inputs (+ × & ≥1 MIN MAX …) so that they do not cross; selection or whole sheet")} ?disabled=${o || !t}
            @click=${() => this.untangle()}>${ct("untangle")}</button>
          <button title=${l("Save selection as snippet")} ?disabled=${o || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${ct("snippet")}</button>
          <button title=${l("Delete selection (Del)")} ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${ct("trash")}
          </button>
        </div>`}
        ${h ? y`${p}<span class="break"></span>` : ""}
        <div class="mode">
          <button class=${o ? "" : "on"} title=${l("Edit")} ?disabled=${!t} @click=${() => {
      this.closeRevision(), this.stopLive();
    }}>
            ${ct("edit")}<span class="label">Edit</span></button>
          <button class="${this.backtest ? "on backtest" : ""}" ?disabled=${!t || !!this.typeEdit}
            title=${l("Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them")}
            @click=${() => this.backtest ? void 0 : this.goBacktest()}>${ct("chart")}<span class="label">${l("Backtest")}</span></button>
          <button class="${this.sim ? "on sim" : ""}" ?disabled=${!t || !!this.typeEdit || this.simStarting}
            title=${l("Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)")}
            @click=${() => this.goSim()}>${ct("flask")}<span class="label">${this.simStarting ? l("Starting…") : l("Simulation")}</span><span class="beta" title=${l("Beta: still being tested, may change")}>${l("BETA")}</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" ?disabled=${!t || !n}
            title=${n ? l("Online: live values, click an output to force it, drag blocks to move them") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => this.goOnline()}>${ct("play")}<span class="label">Online</span></button>
        </div>
        ${n && !this.typeEdit ? y`<button title=${n.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${n.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${a ? y`<span class="chip forces" title="${r}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${a === 1 ? l("1 force active") : l("{n} forces active", { n: a })}</span>` : ""}
        ${t ? y`${this.typeEdit ? y`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((f = this.typeEdit.used_by) == null ? void 0 : f.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((x = this.typeEdit.used_by) == null ? void 0 : x.plans.length) ?? 0 })}</span>` : y`<span class="chip status ${i}" title=${gi(n)}
                    @click=${() => h && this.notify(`${l(Co[i] ?? i)}${gi(n) ? ` – ${gi(n)}` : ""}`)}><span class="led"></span><span class="txt">${l(Co[i] ?? i)}</span></span>`}
              ${this.codePolicy && !this.codePolicy.code && Ir(t.model.plan.blocks).length ? y`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        ${this.lockable && !this.backtest && !this.revView ? y`<button class="lock ${this.locked ? "on" : ""}" title=${this.locked ? l("Unlock editing") : l("Lock editing (view only)")}
              @click=${() => this.toggleLock()}>${ct(this.locked ? "lock" : "unlock", 20)}</button>` : ""}
        ${d && !o ? y`<button class="libtoggle ${this.libDrawer ? "on" : ""}" title=${l("Blocks")} @click=${() => {
      this.navDrawer = !1, this.libDrawer = !this.libDrawer;
    }}>${ct("blocks", 20)}</button>` : ""}
        ${u ? "" : y`<button title=${l(dc[this.themeMode])} @click=${() => this.toggleTheme()}>${ct(c)}</button>
          <span class="divider"></span>`}
        ${h ? "" : p}
      </div>
      <div class="main ${this.sim ? "sim" : this.live ? "online" : this.backtest ? "backtest" : ""}" @yaac-port-pick=${($) => this.pickPort($.detail.id, $.detail.port, $.detail.dir)} @yaac-force=${($) => this.setForce($.detail.id, $.detail.port, $.detail.value)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-untangle=${() => this.untangle()}
        @yaac-ref-jump=${($) => this.jumpRef($.detail.id, $.detail.x, $.detail.y)}
        @yaac-tune=${($) => this.tuneBlock($.detail.id)}
        @yaac-hand=${($) => this.setHand($.detail.id, $.detail.port, $.detail.change)} @yaac-edit-block=${($) => this.editBlock($.detail.id)}
        @keydown=${($) => {
      ($.ctrlKey || $.metaKey) && $.key.toLowerCase() === "s" && !this.revView && ($.preventDefault(), this.save()), $.key === "Escape" && this.drill.length ? this.drill = this.drill.slice(0, -1) : $.key === "Escape" && this.revView && this.closeRevision();
    }}
        @yaac-drill=${($) => this.drillInto($.detail.id)}>
        ${d ? "" : this.renderNav()}
        ${o || d && !this.libDrawer ? "" : y`<yaac-library class=${d ? "drawer" : ""} .drawer=${d} .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-drawer-close=${() => this.libDrawer = !1}
          @yaac-block-insert=${($) => {
      var E;
      this.libDrawer = !1, (E = this.canvas) == null || E.insertAtCenter($.detail.type);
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
          <yaac-canvas .editor=${((g = this.revView) == null ? void 0 : g.editor) ?? ((b = this.drill.at(-1)) == null ? void 0 : b.editor) ?? t} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest || !!this.revView} .pick=${!!this.backtest}
            .locked=${this.lockable && this.locked && !o} .sim=${!!this.sim} .movable=${this.movable} .fed=${((w = this.drill.at(-1)) == null ? void 0 : w.fed) ?? ab}
            @yaac-snippet-inserted=${($) => this.snippetInserted($.detail.name, $.detail.ids)}></yaac-canvas>
          ${this.renderTrend()}
          ${this.renderSimBar()}
          ${this.revView ? this.renderTabs(this.revView.editor, !0) : t && !this.drill.length ? this.renderTabs(t, o) : ""}
        </div>
        ${d && (this.navDrawer || this.libDrawer && !o) ? y`<div class="scrim" @click=${() => this.navDrawer = this.libDrawer = !1}></div>` : ""}
        ${d && this.navDrawer ? this.renderNav(!0) : ""}
        ${this.renderDialog()}${this.renderNavMenu()}${this.renderRefMenu()}${this.renderToolMenu()}
        ${this.message ? y`<div class="toast ${this.messageKind}">${this.message}</div>` : ""}
      </div>`;
  }
};
sr.styles = [
  nb,
  Ut`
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
      .nav { width: 210px; flex-shrink: 0; overflow: hidden; padding: 8px 6px 0; font-size: 13px;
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
      .nav .navtree { flex: 1; min-height: 0; overflow-y: auto; padding-bottom: 8px; scrollbar-width: thin; }
      .navsearch { position: relative; flex-shrink: 0; margin: 0 2px 6px; color: var(--yaac-muted); }
      .navsearch .icon { position: absolute; left: 9px; top: 50%; transform: translateY(-50%); }
      .navsearch input { width: 100%; box-sizing: border-box; height: 30px; padding: 0 10px 0 30px; border-radius: 9px;
        border: 1px solid transparent; background: var(--yaac-surface-2); color: var(--yaac-text); font: inherit; outline: none; }
      .navsearch input:focus { border-color: var(--yaac-accent); background: var(--yaac-surface); }
      .navnone { padding: 8px; color: var(--yaac-muted); }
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
      .loadbar { margin-left: auto; padding-left: 12px; display: flex; align-items: baseline; gap: 4px; flex-shrink: 0;
        white-space: nowrap; font-size: 11px; color: var(--yaac-muted); font-variant-numeric: tabular-nums; cursor: default; }
      .loadbar .lp { margin-right: 6px; }
      .loadbar.warn { color: var(--yaac-warn); }
      .loadbar.alarm { color: var(--yaac-error); font-weight: 600; }
      .tab { display: flex; align-items: center; gap: 4px; height: 26px; padding: 0 10px; border-radius: 7px; cursor: pointer;
        white-space: nowrap; color: var(--yaac-muted); user-select: none; }
      @media (max-width: 640px) { .loadbar .lbl { display: none; } .loadbar { padding-left: 6px; } .loadbar .lp::after { content: " ·"; } }
      .tab:hover { background: var(--yaac-surface-2); }
      .tab.on { background: var(--yaac-surface-2); color: var(--yaac-text); font-weight: 600; }
      .tab.drop { outline: 2px dashed var(--yaac-accent); }
      .tab .n { font-size: 11px; opacity: 0.6; }
      .tab .tb { padding: 0 3px; border-radius: 4px; opacity: 0.6; }
      .tab .tb:hover { opacity: 1; background: var(--yaac-surface); }
      .tab .tb.del { margin-left: 8px; }
      .tabs button { height: 26px; min-width: 26px; padding: 0 6px; }
      /* --- phones and small windows (layout attribute from the panel width) --- */
      .toolbar { box-sizing: border-box; flex-wrap: wrap; height: auto; min-height: calc(56px + var(--yaac-sat)); row-gap: 6px;
        padding-top: calc(var(--yaac-sat) + 6px); padding-bottom: 6px; padding-right: calc(12px + var(--yaac-sar)); }
      :host([narrow]) .toolbar { padding-left: calc(12px + var(--yaac-sal)); }
      .sab-probe { position: absolute; width: 0; height: var(--yaac-sab); visibility: hidden; pointer-events: none; }
      .work { padding-bottom: var(--yaac-sab); padding-right: var(--yaac-sar); background: var(--yaac-surface); }
      :host([narrow]) .nav:not(.drawer) { padding-left: calc(6px + var(--yaac-sal)); }
      ha-menu-button { color: var(--yaac-text); margin: 0 -4px 0 -8px; }
      .hamenu { color: var(--yaac-text); }
      .lock.on { color: var(--yaac-accent); background: color-mix(in srgb, var(--yaac-accent) 14%, transparent); }
      .break { display: none; }
      .tools { min-width: 230px; overflow-y: auto; }
      :host(:not([layout="full"])) .toolbar > * { flex-shrink: 0; }
      :host(:not([layout="full"])) .toolbar > .select { flex: 0 1 260px; min-width: 96px; }
      :host(:not([layout="full"])) .toolbar select { width: 100%; max-width: none; text-overflow: ellipsis; }
      :host(:not([layout="full"])) .brand span:last-child, :host(:not([layout="full"])) .mode .label,
      :host(:not([layout="full"])) .beta, :host(:not([layout="full"])) .count { display: none; }
      :host([layout="phone"]) .toolbar { column-gap: 6px;
        padding: calc(6px + var(--yaac-sat)) calc(8px + var(--yaac-sar)) 6px 8px; }
      :host([layout="phone"][narrow]) .toolbar { padding-left: calc(8px + var(--yaac-sal)); }
      :host([layout="phone"]) .toolbar > .select { flex: 1 1 0; }
      :host([layout="phone"]) .break { display: block; flex-basis: 100%; height: 0; }
      :host([layout="phone"]) .brand, :host([layout="phone"]) .label { display: none; }
      :host([layout="phone"]) .chip.status .txt { display: none; }
      :host([layout="phone"]) .chip { padding: 0 9px; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
      :host([layout="phone"]) button.primary { padding: 0 10px; }
      :host([short]) .toolbar { min-height: calc(48px + var(--yaac-sat)); padding-top: calc(var(--yaac-sat) + 3px); padding-bottom: 3px; row-gap: 3px; }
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
let et = sr;
it([
  F({ attribute: !1 })
], et.prototype, "hass");
it([
  F({ type: Boolean, reflect: !0 })
], et.prototype, "narrow");
it([
  F({ attribute: !1 })
], et.prototype, "api");
it([
  R()
], et.prototype, "catalog");
it([
  R()
], et.prototype, "codePolicy");
it([
  R()
], et.prototype, "plans");
it([
  R()
], et.prototype, "editor");
it([
  R()
], et.prototype, "message");
it([
  R()
], et.prototype, "messageKind");
it([
  R()
], et.prototype, "dialog");
it([
  R()
], et.prototype, "revView");
it([
  R()
], et.prototype, "deleted");
it([
  F({ attribute: !1 })
], et.prototype, "themeMode");
it([
  R()
], et.prototype, "live");
it([
  R()
], et.prototype, "liveVersion");
it([
  R()
], et.prototype, "backtest");
it([
  R()
], et.prototype, "sim");
it([
  R()
], et.prototype, "simStart");
it([
  R()
], et.prototype, "starting");
it([
  R()
], et.prototype, "btLimit");
it([
  R()
], et.prototype, "btScenario");
it([
  R()
], et.prototype, "navOpen");
it([
  R()
], et.prototype, "layout");
it([
  R()
], et.prototype, "navDrawer");
it([
  R()
], et.prototype, "navFilter");
it([
  R()
], et.prototype, "libDrawer");
it([
  R()
], et.prototype, "toolMenu");
it([
  R()
], et.prototype, "locked");
it([
  R()
], et.prototype, "dropSheet");
it([
  R()
], et.prototype, "navCtx");
it([
  R()
], et.prototype, "refCtx");
it([
  R()
], et.prototype, "renaming");
it([
  R()
], et.prototype, "dragPlan");
it([
  R()
], et.prototype, "haLog");
it([
  R()
], et.prototype, "logOpen");
it([
  R()
], et.prototype, "logTab");
it([
  R()
], et.prototype, "evFilter");
it([
  R()
], et.prototype, "evVersion");
it([
  R()
], et.prototype, "logSeen");
it([
  R()
], et.prototype, "dropGroup");
it([
  R()
], et.prototype, "snippets");
it([
  R()
], et.prototype, "typeEdit");
it([
  R()
], et.prototype, "drill");
it([
  qd("yaac-canvas")
], et.prototype, "canvas");
Dt("yaac-panel", et);
export {
  et as YaacPanel
};
