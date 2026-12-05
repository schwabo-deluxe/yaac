function It(s, t, e = customElements) {
  return e.get(s) ? !1 : (e.define(s, t), !0);
}
const Lr = "yaac-undo:", iu = 720 * 3600 * 1e3, ou = 6e5, au = 20, ru = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), Gi = (s) => `${s.from[0]}.${s.from[1]}>${s.to[0]}.${s.to[1]}`;
function Qs(s) {
  return Array.isArray(s) ? `[${s.map(Qs).join(",")}]` : s && typeof s == "object" ? `{${Object.keys(s).filter((t) => s[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Qs(s[t])}`).join(",")}}` : JSON.stringify(s);
}
function lu(s) {
  let t = 3735928559, e = 1103547991;
  for (let n = 0; n < s.length; n++) {
    const i = s.charCodeAt(n);
    t = Math.imul(t ^ i, 2654435761), e = Math.imul(e ^ i, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function la(s) {
  return Object.fromEntries(Object.entries(s).filter(([t]) => !ru.has(t)));
}
function Yc(s) {
  const t = Object.fromEntries(s.blocks.map((n) => [n.id, n])), e = Object.fromEntries(s.wires.map((n) => [Gi(n), n]));
  return lu(Qs({ f: la(s), b: t, w: e }));
}
function To(s, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(s), ...Object.keys(t)])) {
    const i = s[n] === void 0 ? null : s[n], o = t[n] === void 0 ? null : t[n];
    Qs(i) !== Qs(o) && (e[n] = [structuredClone(i), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function cu(s, t) {
  const e = {}, n = To(Object.fromEntries(s.blocks.map((a) => [a.id, a])), Object.fromEntries(t.blocks.map((a) => [a.id, a]))), i = To(Object.fromEntries(s.wires.map((a) => [Gi(a), a])), Object.fromEntries(t.wires.map((a) => [Gi(a), a]))), o = To(la(s), la(t));
  return n && (e.b = n), i && (e.w = i), o && (e.f = o), e;
}
function Ir(s, t, e) {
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
  n(s.blocks, (o) => o.id, t.b), n(s.wires, Gi, t.w);
  const i = s;
  for (const [o, a] of Object.entries(t.f ?? {})) {
    const r = a[e];
    r === null ? delete i[o] : i[o] = structuredClone(r);
  }
}
class hu {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    Ir(t.plan, this.step.d, 1);
  }
  undo(t) {
    Ir(t.plan, this.step.d, 0);
  }
}
class du {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return Lr + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let n = e.steps.map((i) => i.h).lastIndexOf(Yc(t)) + 1;
    return !n && e.saved && e.saved.rev === t.rev && (n = e.saved.n), e.steps.slice(0, n);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const n = Date.now();
    let i = t.filter((r) => n - r.t < iu).slice(-200), o = t.length - i.length;
    const a = () => {
      const r = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: i, saved: r });
    };
    for (; i.length && a().length > ou; ) {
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
  prune(t = au) {
    var n;
    const e = [];
    for (let i = 0; i < this.storage.length; i++) {
      const o = this.storage.key(i);
      if (!(!(o != null && o.startsWith(Lr)) || o === this.key))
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
const uu = {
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
  "Not saved: the plan has no blocks but the stored plan has. Nothing was overwritten.": "Nicht gespeichert: Der Plan hat keine Blöcke, der gespeicherte Plan schon. Nichts wurde überschrieben.",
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
  "Documentation of this block (opens a new tab)": "Dokumentation dieses Bausteins (öffnet einen neuen Tab)",
  "Full documentation of this block": "Vollständige Dokumentation dieses Bausteins",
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
  "Layout was missing; arranged automatically – save to keep": "Layout fehlte; automatisch angeordnet – zum Behalten speichern",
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
  Shelly: "Shelly",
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
  "{src}.{port} → sheet {sheet}": "{src}.{port} → Blatt {sheet}",
  "{src}.{port} from sheet {sheet}": "{src}.{port} von Blatt {sheet}",
  "Replace cross-sheet wires by jump marks": "Blattübergreifende Leitungen durch Sprungmarken ersetzen",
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
  "One row per blind. The name is used in the status (pos_<name>, why_<name>); the order is the order in the block.": "Eine Zeile je Jalousie. Der Name steckt im Status (pos_<name>, why_<name>); die Reihenfolge ist die im Baustein.",
  "Blinds demo…": "Jalousie-Demo…",
  "Blinds demo": "Jalousie-Demo",
  "Blinds demo: a simulated day of the blind automation": "Jalousie-Demo: ein simulierter Tag der Jalousie-Automatik",
  "This plan has no BLINDS block": "Dieser Plan hat keinen BLINDS-Baustein",
  "Runs this block on a simulated day (the plan as saved in the editor; apply changes first).": "Lässt diesen Baustein einen simulierten Tag laufen (der Plan, wie er im Editor steht; Änderungen vorher übernehmen).",
  "Save the plan first: real devices are driven through its outputs": "Plan zuerst speichern: echte Geräte werden über seine Ausgänge angesteuert",
  "The height or slats of this blind reach more than one cover: the demo cannot tell which one to drive": "Höhe oder Lamellen dieser Jalousie erreichen mehr als ein Cover: die Demo kann nicht entscheiden, welches sie fahren soll",
  "No cover entity found behind the status of this blind": "Hinter dem Status dieser Jalousie wurde keine Cover-Entität gefunden",
  "No slats output (OUT_REAL, cover: tilt) found": "Kein Lamellen-Ausgang (OUT_REAL, cover: tilt) gefunden",
  "No position output (OUT_REAL on a cover) found": "Kein Positions-Ausgang (OUT_REAL auf einem Cover) gefunden",
  "Only up to 60×: the motor cannot follow faster": "Nur bis 60×: schneller kann der Motor nicht folgen",
  "{n}° from the left": "{n}° von links",
  "{n}° from the right": "{n}° von rechts",
  "Sun on the sky arc": "Sonne auf dem Himmelsbogen",
  "facade {az}°": "Fassade {az}°",
  "Compass with facade and sun": "Kompass mit Fassade und Sonne",
  "Side section with blind and sun ray": "Seitenschnitt mit Jalousie und Sonnenstrahl",
  outside: "außen",
  "the safety time of 30 minutes ended": "die Sicherheitszeit von 30 Minuten ist abgelaufen",
  "the connection was closed": "die Verbindung wurde geschlossen",
  "Home Assistant stopped": "Home Assistant wurde beendet",
  "YAAC was unloaded": "YAAC wurde entladen",
  "the wind guard wants the blind up": "der Windwächter will die Jalousie oben",
  "Real devices": "Echte Geräte",
  "Drive real slats": "Echte Lamellen ansteuern",
  "Drive real height too": "Auch echte Höhe ansteuern",
  "The live plan does not write to this cover while the demo drives it. Position and slats are set back when you stop, close this window or after 30 minutes.": "Der laufende Plan schreibt nicht auf dieses Cover, solange die Demo es ansteuert. Position und Lamellen werden zurückgesetzt, wenn du stoppst, das Fenster schließt oder nach 30 Minuten.",
  "Time left: {time}": "Restzeit: {time}",
  "Off: only the simulation moves. Slat changes go to the cover at most every 5 seconds.": "Aus: nur die Simulation bewegt sich. Lamellenänderungen gehen höchstens alle 5 Sekunden an das Cover.",
  "The demo of the real devices ended: {reason}. The covers were set back.": "Die Demo der echten Geräte ist beendet: {reason}. Die Covers wurden zurückgesetzt.",
  "No blinds block": "Kein BLINDS-Baustein",
  "The plan's own blind automation runs on a simulated day (nothing is written unless you switch on real devices).": "Die Jalousie-Automatik des Plans läuft über einen simulierten Tag (es wird nichts geschrieben, außer du schaltest echte Geräte ein).",
  "The env input of the BLINDS block has to come from a PACK block (as in the blind template) so the demo can feed the sun and the weather.": "Der Eingang env des BLINDS-Bausteins muss aus einem PACK-Baustein kommen (wie in der Jalousie-Vorlage), damit die Demo Sonne und Wetter einspeisen kann.",
  "These values come from blocks the demo cannot change over the day: {keys}": "Diese Werte kommen aus Bausteinen, die die Demo über den Tag nicht ändern kann: {keys}",
  "Location unknown: the sun is calculated for Munich.": "Standort unbekannt: die Sonne wird für München berechnet.",
  Sun: "Sonne",
  Elevation: "Höhe",
  Azimuth: "Azimut",
  "on the facade: {side}": "auf der Fassade: {side}",
  "From above": "Von oben",
  "Side section": "Seitenschnitt",
  "No direct sun on the facade": "Keine direkte Sonne auf der Fassade",
  "Profile angle": "Profilwinkel",
  Slats: "Lamellen",
  "cut-off": "Abschaltwinkel",
  "sun blocked": "Sonne gesperrt",
  "sun passes": "Sonne kommt durch",
  "sunlit glass": "besonnte Scheibe",
  Day: "Tag",
  Weather: "Wetter",
  "Sunny, hot": "Sonnig, heiß",
  Cloudy: "Bewölkt",
  "Someone at home": "Jemand zu Hause",
  "30 °C maximum, clear sky": "30 °C Höchsttemperatur, klarer Himmel",
  "17 °C maximum, a fifth of the sunshine": "17 °C Höchsttemperatur, ein Fünftel der Sonne",
  "Time of day": "Uhrzeit",
  "Go to": "Springen",
  Timeline: "Zeitleiste",
  Speed: "Geschwindigkeit",
  "a day in {time}": "ein Tag in {time}",
  "runs at {speed}×": "läuft mit {speed}×",
  Shading: "Beschattung",
  Privacy: "Sichtschutz",
  "Wind guard": "Windwächter",
  Height: "Höhe",
  moving: "fährt",
  "Travel time": "Fahrzeit",
  "Travel time (s)": "Fahrzeit (s)",
  "blinds demo": "Jalousie-Demo",
  "blinds demo started": "Jalousie-Demo gestartet",
  "blinds demo ended": "Jalousie-Demo beendet",
  "{entity}: {value} not written (a blinds demo drives the cover)": "{entity}: {value} nicht geschrieben (eine Jalousie-Demo steuert das Cover)",
  "{entity}: {change} (set back after the blinds demo)": "{entity}: {change} (nach der Jalousie-Demo zurückgesetzt)"
};
let bn = "en";
function pu(s) {
  const t = s != null && s.toLowerCase().startsWith("de") ? "de" : "en", e = t !== bn;
  return bn = t, e;
}
function ca() {
  return bn;
}
function l(s, t) {
  const e = bn === "de" ? uu[s] ?? s : s;
  return t ? e.replace(/\{(\w+)\}/g, (n, i) => i in t ? String(t[i]) : n) : e;
}
function fu() {
  return bn === "de" ? "de-DE" : "en-US";
}
function mu(s) {
  const t = {};
  for (const e of Object.values(s.i18n ?? {}))
    for (const [n, i] of Object.entries(e.params ?? {})) {
      const o = s.blocks.find((a) => a.id === n);
      if (o)
        for (const a of Object.keys(i)) (t[n] ?? (t[n] = {}))[a] = o.params[a];
    }
  return t;
}
function Po(s, t = bn) {
  return s.map((e) => {
    if (!e.i18n) return e;
    const n = e.i18n.en ?? {
      name: e.name,
      desc: e.desc,
      comments: Object.fromEntries(e.blocks.filter((h) => h.comment).map((h) => [h.id, h.comment])),
      expose: Object.fromEntries(
        e.blocks.filter((h) => h.expose && Object.keys(h.expose).length).map((h) => [h.id, Object.values(h.expose)[0].name ?? ""])
      ),
      params: mu(e)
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
function jr(s, t = bn) {
  return s.map((e) => {
    var o, a;
    const n = ((o = e.i18n) == null ? void 0 : o.en) ?? { title: e.title, desc: e.desc, port_desc: e.port_desc }, i = t === "en" || (a = e.i18n) == null ? void 0 : a[t];
    return {
      ...e,
      title: (i == null ? void 0 : i.title) || n.title,
      desc: (i == null ? void 0 : i.desc) || n.desc,
      port_desc: { ...n.port_desc, ...(i == null ? void 0 : i.port_desc) ?? {} },
      i18n: { ...e.i18n, en: n },
      ...e.schemas ? { schemas: gu(e.schemas, t) } : {}
    };
  });
}
function gu(s, t) {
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
const yu = [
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
function ae(s) {
  if (bn === "en") return s;
  for (const [t, e] of yu) {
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
const Li = globalThis, Da = Li.ShadowRoot && (Li.ShadyCSS === void 0 || Li.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Ra = Symbol(), Hr = /* @__PURE__ */ new WeakMap();
let Qc = class {
  constructor(t, e, n) {
    if (this._$cssResult$ = !0, n !== Ra) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (Da && t === void 0) {
      const n = e !== void 0 && e.length === 1;
      n && (t = Hr.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), n && Hr.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const bu = (s) => new Qc(typeof s == "string" ? s : s + "", void 0, Ra), Ht = (s, ...t) => {
  const e = s.length === 1 ? s[0] : t.reduce((n, i, o) => n + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + s[o + 1], s[0]);
  return new Qc(e, s, Ra);
}, vu = (s, t) => {
  if (Da) s.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const n = document.createElement("style"), i = Li.litNonce;
    i !== void 0 && n.setAttribute("nonce", i), n.textContent = e.cssText, s.appendChild(n);
  }
}, Ur = Da ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const n of t.cssRules) e += n.cssText;
  return bu(e);
})(s) : s;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: wu, defineProperty: xu, getOwnPropertyDescriptor: $u, getOwnPropertyNames: ku, getOwnPropertySymbols: Su, getPrototypeOf: Mu } = Object, pn = globalThis, Fr = pn.trustedTypes, _u = Fr ? Fr.emptyScript : "", Co = pn.reactiveElementPolyfillSupport, qs = (s, t) => s, Ji = { toAttribute(s, t) {
  switch (t) {
    case Boolean:
      s = s ? _u : null;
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
} }, La = (s, t) => !wu(s, t), Wr = { attribute: !0, type: String, converter: Ji, reflect: !1, useDefault: !1, hasChanged: La };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), pn.litPropertyMetadata ?? (pn.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let rs = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = Wr) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const n = Symbol(), i = this.getPropertyDescriptor(t, n, e);
      i !== void 0 && xu(this.prototype, t, i);
    }
  }
  static getPropertyDescriptor(t, e, n) {
    const { get: i, set: o } = $u(this.prototype, t) ?? { get() {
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
    return this.elementProperties.get(t) ?? Wr;
  }
  static _$Ei() {
    if (this.hasOwnProperty(qs("elementProperties"))) return;
    const t = Mu(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(qs("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(qs("properties"))) {
      const e = this.properties, n = [...ku(e), ...Su(e)];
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
      for (const i of n) e.unshift(Ur(i));
    } else t !== void 0 && e.push(Ur(t));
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
    return vu(t, this.constructor.elementStyles), t;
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
      const a = (((o = n.converter) == null ? void 0 : o.toAttribute) !== void 0 ? n.converter : Ji).toAttribute(e, n.type);
      this._$Em = t, a == null ? this.removeAttribute(i) : this.setAttribute(i, a), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, a;
    const n = this.constructor, i = n._$Eh.get(t);
    if (i !== void 0 && this._$Em !== i) {
      const r = n.getPropertyOptions(i), c = typeof r.converter == "function" ? { fromAttribute: r.converter } : ((o = r.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? r.converter : Ji;
      this._$Em = i;
      const h = c.fromAttribute(e, r.type);
      this[i] = h ?? ((a = this._$Ej) == null ? void 0 : a.get(i)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(t, e, n, i = !1, o) {
    var a;
    if (t !== void 0) {
      const r = this.constructor;
      if (i === !1 && (o = this[t]), n ?? (n = r.getPropertyOptions(t)), !((n.hasChanged ?? La)(o, e) || n.useDefault && n.reflect && o === ((a = this._$Ej) == null ? void 0 : a.get(t)) && !this.hasAttribute(r._$Eu(t, n)))) return;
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
rs.elementStyles = [], rs.shadowRootOptions = { mode: "open" }, rs[qs("elementProperties")] = /* @__PURE__ */ new Map(), rs[qs("finalized")] = /* @__PURE__ */ new Map(), Co == null || Co({ ReactiveElement: rs }), (pn.reactiveElementVersions ?? (pn.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Gs = globalThis, Vr = (s) => s, Xi = Gs.trustedTypes, Kr = Xi ? Xi.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, th = "$lit$", an = `lit$${Math.random().toFixed(9).slice(2)}$`, eh = "?" + an, Eu = `<${eh}>`, Wn = document, ti = () => Wn.createComment(""), ei = (s) => s === null || typeof s != "object" && typeof s != "function", Ia = Array.isArray, Au = (s) => Ia(s) || typeof (s == null ? void 0 : s[Symbol.iterator]) == "function", No = `[ 	
\f\r]`, Ls = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, qr = /-->/g, Gr = />/g, Tn = RegExp(`>|${No}(?:([^\\s"'>=/]+)(${No}*=${No}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Jr = /'/g, Xr = /"/g, nh = /^(?:script|style|textarea|title)$/i, sh = (s) => (t, ...e) => ({ _$litType$: s, strings: t, values: e }), g = sh(1), D = sh(2), Ke = Symbol.for("lit-noChange"), C = Symbol.for("lit-nothing"), Zr = /* @__PURE__ */ new WeakMap(), Dn = Wn.createTreeWalker(Wn, 129);
function ih(s, t) {
  if (!Ia(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Kr !== void 0 ? Kr.createHTML(t) : t;
}
const Ou = (s, t) => {
  const e = s.length - 1, n = [];
  let i, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", a = Ls;
  for (let r = 0; r < e; r++) {
    const c = s[r];
    let h, u, d = -1, p = 0;
    for (; p < c.length && (a.lastIndex = p, u = a.exec(c), u !== null); ) p = a.lastIndex, a === Ls ? u[1] === "!--" ? a = qr : u[1] !== void 0 ? a = Gr : u[2] !== void 0 ? (nh.test(u[2]) && (i = RegExp("</" + u[2], "g")), a = Tn) : u[3] !== void 0 && (a = Tn) : a === Tn ? u[0] === ">" ? (a = i ?? Ls, d = -1) : u[1] === void 0 ? d = -2 : (d = a.lastIndex - u[2].length, h = u[1], a = u[3] === void 0 ? Tn : u[3] === '"' ? Xr : Jr) : a === Xr || a === Jr ? a = Tn : a === qr || a === Gr ? a = Ls : (a = Tn, i = void 0);
    const m = a === Tn && s[r + 1].startsWith("/>") ? " " : "";
    o += a === Ls ? c + Eu : d >= 0 ? (n.push(h), c.slice(0, d) + th + c.slice(d) + an + m) : c + an + (d === -2 ? r : m);
  }
  return [ih(s, o + (s[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), n];
};
class ni {
  constructor({ strings: t, _$litType$: e }, n) {
    let i;
    this.parts = [];
    let o = 0, a = 0;
    const r = t.length - 1, c = this.parts, [h, u] = Ou(t, e);
    if (this.el = ni.createElement(h, n), Dn.currentNode = this.el.content, e === 2 || e === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (i = Dn.nextNode()) !== null && c.length < r; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const d of i.getAttributeNames()) if (d.endsWith(th)) {
          const p = u[a++], m = i.getAttribute(d).split(an), v = /([.?@])?(.*)/.exec(p);
          c.push({ type: 1, index: o, name: v[2], strings: m, ctor: v[1] === "." ? Pu : v[1] === "?" ? Cu : v[1] === "@" ? Nu : bo }), i.removeAttribute(d);
        } else d.startsWith(an) && (c.push({ type: 6, index: o }), i.removeAttribute(d));
        if (nh.test(i.tagName)) {
          const d = i.textContent.split(an), p = d.length - 1;
          if (p > 0) {
            i.textContent = Xi ? Xi.emptyScript : "";
            for (let m = 0; m < p; m++) i.append(d[m], ti()), Dn.nextNode(), c.push({ type: 2, index: ++o });
            i.append(d[p], ti());
          }
        }
      } else if (i.nodeType === 8) if (i.data === eh) c.push({ type: 2, index: o });
      else {
        let d = -1;
        for (; (d = i.data.indexOf(an, d + 1)) !== -1; ) c.push({ type: 7, index: o }), d += an.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const n = Wn.createElement("template");
    return n.innerHTML = t, n;
  }
}
function ks(s, t, e = s, n) {
  var a, r;
  if (t === Ke) return t;
  let i = n !== void 0 ? (a = e._$Co) == null ? void 0 : a[n] : e._$Cl;
  const o = ei(t) ? void 0 : t._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== o && ((r = i == null ? void 0 : i._$AO) == null || r.call(i, !1), o === void 0 ? i = void 0 : (i = new o(s), i._$AT(s, e, n)), n !== void 0 ? (e._$Co ?? (e._$Co = []))[n] = i : e._$Cl = i), i !== void 0 && (t = ks(s, i._$AS(s, t.values), i, n)), t;
}
let Tu = class {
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
    const { el: { content: e }, parts: n } = this._$AD, i = ((t == null ? void 0 : t.creationScope) ?? Wn).importNode(e, !0);
    Dn.currentNode = i;
    let o = Dn.nextNode(), a = 0, r = 0, c = n[0];
    for (; c !== void 0; ) {
      if (a === c.index) {
        let h;
        c.type === 2 ? h = new Es(o, o.nextSibling, this, t) : c.type === 1 ? h = new c.ctor(o, c.name, c.strings, this, t) : c.type === 6 && (h = new zu(o, this, t)), this._$AV.push(h), c = n[++r];
      }
      a !== (c == null ? void 0 : c.index) && (o = Dn.nextNode(), a++);
    }
    return Dn.currentNode = Wn, i;
  }
  p(t) {
    let e = 0;
    for (const n of this._$AV) n !== void 0 && (n.strings !== void 0 ? (n._$AI(t, n, e), e += n.strings.length - 2) : n._$AI(t[e])), e++;
  }
};
class Es {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, n, i) {
    this.type = 2, this._$AH = C, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = n, this.options = i, this._$Cv = (i == null ? void 0 : i.isConnected) ?? !0;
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
    t = ks(this, t, e), ei(t) ? t === C || t == null || t === "" ? (this._$AH !== C && this._$AR(), this._$AH = C) : t !== this._$AH && t !== Ke && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Au(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== C && ei(this._$AH) ? this._$AA.nextSibling.data = t : this.T(Wn.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: n } = t, i = typeof n == "number" ? this._$AC(t) : (n.el === void 0 && (n.el = ni.createElement(ih(n.h, n.h[0]), this.options)), n);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === i) this._$AH.p(e);
    else {
      const a = new Tu(i, this), r = a.u(this.options);
      a.p(e), this.T(r), this._$AH = a;
    }
  }
  _$AC(t) {
    let e = Zr.get(t.strings);
    return e === void 0 && Zr.set(t.strings, e = new ni(t)), e;
  }
  k(t) {
    Ia(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let n, i = 0;
    for (const o of t) i === e.length ? e.push(n = new Es(this.O(ti()), this.O(ti()), this, this.options)) : n = e[i], n._$AI(o), i++;
    i < e.length && (this._$AR(n && n._$AB.nextSibling, i), e.length = i);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var n;
    for ((n = this._$AP) == null ? void 0 : n.call(this, !1, !0, e); t !== this._$AB; ) {
      const i = Vr(t).nextSibling;
      Vr(t).remove(), t = i;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
let bo = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, n, i, o) {
    this.type = 1, this._$AH = C, this._$AN = void 0, this.element = t, this.name = e, this._$AM = i, this.options = o, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(new String()), this.strings = n) : this._$AH = C;
  }
  _$AI(t, e = this, n, i) {
    const o = this.strings;
    let a = !1;
    if (o === void 0) t = ks(this, t, e, 0), a = !ei(t) || t !== this._$AH && t !== Ke, a && (this._$AH = t);
    else {
      const r = t;
      let c, h;
      for (t = o[0], c = 0; c < o.length - 1; c++) h = ks(this, r[n + c], e, c), h === Ke && (h = this._$AH[c]), a || (a = !ei(h) || h !== this._$AH[c]), h === C ? t = C : t !== C && (t += (h ?? "") + o[c + 1]), this._$AH[c] = h;
    }
    a && !i && this.j(t);
  }
  j(t) {
    t === C ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
class Pu extends bo {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === C ? void 0 : t;
  }
}
let Cu = class extends bo {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== C);
  }
};
class Nu extends bo {
  constructor(t, e, n, i, o) {
    super(t, e, n, i, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = ks(this, t, e, 0) ?? C) === Ke) return;
    const n = this._$AH, i = t === C && n !== C || t.capture !== n.capture || t.once !== n.once || t.passive !== n.passive, o = t !== C && (n === C || i);
    i && this.element.removeEventListener(this.name, this, n), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class zu {
  constructor(t, e, n) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = n;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    ks(this, t);
  }
}
const Bu = { I: Es }, zo = Gs.litHtmlPolyfillSupport;
zo == null || zo(ni, Es), (Gs.litHtmlVersions ?? (Gs.litHtmlVersions = [])).push("3.3.3");
const Du = (s, t, e) => {
  const n = (e == null ? void 0 : e.renderBefore) ?? t;
  let i = n._$litPart$;
  if (i === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    n._$litPart$ = i = new Es(t.insertBefore(ti(), o), o, void 0, e ?? {});
  }
  return i._$AI(s), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Hn = globalThis;
let Zt = class extends rs {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Du(e, this.renderRoot, this.renderOptions);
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
    return Ke;
  }
};
var Zc;
Zt._$litElement$ = !0, Zt.finalized = !0, (Zc = Hn.litElementHydrateSupport) == null || Zc.call(Hn, { LitElement: Zt });
const Bo = Hn.litElementPolyfillSupport;
Bo == null || Bo({ LitElement: Zt });
(Hn.litElementVersions ?? (Hn.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ru = { CHILD: 2 }, ja = (s) => (...t) => ({ _$litDirective$: s, values: t });
let Ha = class {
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
const { I: Lu } = Bu, Yr = (s) => s, Qr = () => document.createComment(""), Is = (s, t, e) => {
  var o;
  const n = s._$AA.parentNode, i = t === void 0 ? s._$AB : t._$AA;
  if (e === void 0) {
    const a = n.insertBefore(Qr(), i), r = n.insertBefore(Qr(), i);
    e = new Lu(a, r, s, s.options);
  } else {
    const a = e._$AB.nextSibling, r = e._$AM, c = r !== s;
    if (c) {
      let h;
      (o = e._$AQ) == null || o.call(e, s), e._$AM = s, e._$AP !== void 0 && (h = s._$AU) !== r._$AU && e._$AP(h);
    }
    if (a !== i || c) {
      let h = e._$AA;
      for (; h !== a; ) {
        const u = Yr(h).nextSibling;
        Yr(n).insertBefore(h, i), h = u;
      }
    }
  }
  return e;
}, Pn = (s, t, e = s) => (s._$AI(t, e), s), Iu = {}, oh = (s, t = Iu) => s._$AH = t, ju = (s) => s._$AH, Do = (s) => {
  s._$AR(), s._$AA.remove();
};
/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Hu = ja(class extends Ha {
  constructor() {
    super(...arguments), this.key = C;
  }
  render(s, t) {
    return this.key = s, t;
  }
  update(s, [t, e]) {
    return t !== this.key && (oh(s), this.key = t), e;
  }
});
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Uu = { attribute: !0, type: String, converter: Ji, reflect: !1, hasChanged: La }, Fu = (s = Uu, t, e) => {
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
  return (t, e) => typeof e == "object" ? Fu(s, t, e) : ((n, i, o) => {
    const a = i.hasOwnProperty(o);
    return i.constructor.createProperty(o, n), a ? Object.getOwnPropertyDescriptor(i, o) : void 0;
  })(s, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function L(s) {
  return F({ ...s, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Wu = (s, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(s, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Vu(s, t) {
  return (e, n, i) => {
    const o = (a) => {
      var r;
      return ((r = a.renderRoot) == null ? void 0 : r.querySelector(s)) ?? null;
    };
    return Wu(e, n, { get() {
      return o(this);
    } });
  };
}
class gs extends Error {
  constructor(t, e, n = [], i) {
    super(e), this.code = t, this.errors = n, this.impact = i;
  }
}
class Ku {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const n = e;
      throw new gs(n.code ?? "unknown", n.message ?? String(e), n.errors ?? [], n.impact);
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
    if (!this.hass.connection) throw new gs("unsupported", "no websocket connection");
    try {
      const n = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(n()).catch(() => {
      });
    } catch (n) {
      const i = n;
      throw new gs(i.code ?? "unknown", i.message ?? String(n));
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
  demoStart(t, e) {
    return this.subscribe(e, { type: "yaac/demo/start", ...t });
  }
  demoWrite(t, e, n, i) {
    return this.ws({ type: "yaac/demo/write", demo: t, entity_id: e, kind: n, value: i });
  }
  demoStop(t) {
    return this.ws({ type: "yaac/demo/stop", demo: t });
  }
}
const qu = { id: "1", name: "Sheet 1" }, Ve = "General", Gu = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], ah = (s) => Gu.includes(s), rh = (s) => s.startsWith("REF_OUT_"), Ju = (s) => ah(s) && /_(TEXT|DATA)$/.test(s);
function te(s) {
  var t;
  return (t = s.sheets) != null && t.length ? s.sheets : [qu];
}
function Dt(s, t) {
  const e = te(s);
  return t.sheet && e.some((n) => n.id === t.sheet) ? t.sheet : e[0].id;
}
const Ue = (s) => s.enabled !== !1;
function Xu(s, t, e) {
  return s.map((n) => {
    if (n.id !== t) return n;
    const { enabled: i, ...o } = n;
    return e ? o : { ...o, enabled: !1 };
  });
}
function Zu(s, t, e, n) {
  const i = n && e && te(s).length > 1;
  return { move: i, remove: i && !s.blocks.some((o) => Dt(s, o) === t) };
}
function Yu(s) {
  const t = new Set(te(s).map((n) => n.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function tl(s, t, e) {
  const n = new Map(s.blocks.map((i) => [i.id, t.has(i.id) ? e : Dt(s, i)]));
  return s.wires.filter((i) => n.get(i.from[0]) !== n.get(i.to[0]));
}
function Qu(s) {
  var n;
  const t = /* @__PURE__ */ new Map();
  for (const i of s) {
    const o = ((n = i.group) == null ? void 0 : n.trim()) || Ve;
    (t.get(o) ?? t.set(o, []).get(o)).push(i);
  }
  const e = (i) => (i.name || i.id).toLocaleLowerCase();
  return [...t.entries()].sort(([i], [o]) => i === Ve ? -1 : o === Ve ? 1 : i.localeCompare(o)).map(([i, o]) => ({ group: i, plans: o.sort((a, r) => e(a).localeCompare(e(r))) }));
}
class es {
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
class el {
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
function tp(s) {
  const t = te(s);
  return s.blocks.filter((e) => ah(e.type)).map((e) => {
    var i;
    const n = Dt(s, e);
    return {
      name: String(e.params.name ?? ""),
      dir: rh(e.type) ? "out" : "in",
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
function lh(s, t) {
  return [...s.filter((e) => e.plan_id !== t.id), ...tp(t)];
}
function ch(s, t) {
  const e = /* @__PURE__ */ new Map(), n = (i) => i.plan_id === t.id ? i.sheet_name || i.sheet : `${i.plan_name} / ${i.sheet_name || i.sheet}`;
  for (const i of s) {
    if (i.plan_id !== t.id) continue;
    const o = s.filter((c) => c.name === i.name && c.dir !== i.dir && i.name), a = i.dir === "out" ? "→" : "←";
    let r;
    i.name ? o.length ? o.length === 1 ? r = `${a} ${n(o[0])}` : i.dir === "in" ? r = l("← {n} senders", { n: o.length }) : r = l("{arrow} {n} targets", { arrow: a, n: o.length }) : r = i.dir === "out" ? l("→ (unused)") : l("← no source!") : r = l("no name"), e.set(i.block_id, { label: r, targets: o, ok: !!o.length || i.dir === "out" });
  }
  return e;
}
function ep(s, t, e) {
  const n = ch(s, t).get(e);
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
function np(s, t, e, n) {
  const i = t.blocks.find((o) => o.id === e);
  return !i || !rh(i.type) || Ju(i.type) || !n ? [] : lh(s, t).filter((o) => o.dir === "in" && o.name === n);
}
class sp {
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
function ip(s, t) {
  let e = 0;
  for (const n of t) {
    const i = s.blocks.find((o) => o.id === n.block_id && o.params.name === n.from);
    i && (i.params = { ...i.params, name: n.to }, e++);
  }
  return e;
}
function op(s) {
  const t = s.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...s.map((e) => e.name)])].filter(Boolean).sort((e, n) => e.localeCompare(n));
}
const fn = 24, ys = 16, ap = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", rp = {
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
function vo(s) {
  return rp[s];
}
const Un = "n_inputs";
function hh(s, t = "") {
  return { id: s, name: t, version: 4, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const ut = 10, O = 2 * ut, pe = 20, Nt = 20, ha = 80;
function $t(s, t = ut) {
  return Math.round(s / t) * t;
}
function Zi(s, t = {}) {
  const e = s.variadic;
  if (!e) return Object.keys(s.inputs).length;
  const n = t[Un];
  return typeof n == "number" && Number.isInteger(n) ? Math.min(Math.max(n, e.min), e.max) : e.min;
}
function le(s, t = {}) {
  return s ? s.variadic ? Object.fromEntries(Object.entries(s.inputs).slice(0, Zi(s, t))) : s.inputs : {};
}
function Yt(s, t) {
  var e;
  return ((e = s == null ? void 0 : s.labels) == null ? void 0 : e[t]) ?? t;
}
function nl(s, t, e) {
  var i;
  const n = (i = s == null ? void 0 : s.port_desc) == null ? void 0 : i[t];
  return `${Yt(s, t)} (${e})${n ? `: ${n}` : ""}`;
}
const dh = 14, qe = "NOTE", Mt = "FRAME", uh = 36;
function bs(s) {
  const t = (e, n) => typeof e == "number" ? e : n;
  return {
    w: $t(Math.min(4e3, Math.max(80, t(s.width, 400))), ut),
    h: $t(Math.min(4e3, Math.max(60, t(s.height, 240))), ut)
  };
}
const Yi = 10, lp = 14, cp = 6.4;
function hp(s) {
  const t = typeof s.width == "number" ? s.width : 200;
  return $t(Math.min(800, Math.max(80, t)), ut);
}
function ph(s = {}) {
  const t = typeof s.font_size == "number" ? s.font_size : 12;
  return Math.min(48, Math.max(8, t));
}
function fh(s = 12) {
  return Math.round(lp * s / 12);
}
function mh(s = 12) {
  return Yi + Math.round(s * 0.85);
}
function gh(s, t, e = 12) {
  return yh(s, Math.max(4, Math.floor((t - 2 * Yi) / (cp * e / 12))));
}
function yh(s, t) {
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
function bh(s, t) {
  const e = hp(s), n = ph(s), i = t ? gh(t, e, n).length : 1;
  return { w: e, h: $t(i * fh(n) + 2 * Yi + (mh(n) - Yi - 10), ut) };
}
function Wt(s, t = {}, e) {
  if (!s) return { w: ha, h: pe + Nt };
  if (s.box) return { w: s.box.w, h: s.box.h };
  if (s.type === qe) return bh(t, e);
  if (s.type === Mt) return bs(t);
  if (s.category === "ref" || s.category === "jump") return { w: 6 * ut, h: 2 * Nt };
  const n = le(s, t), i = Math.max(Object.keys(n).length, Object.keys(s.outputs).length, 1), o = (u) => Yt(s, u).length, a = Math.max(0, ...Object.keys(n).map(o)) + Math.max(0, ...Object.keys(s.outputs).map(o)), r = vo(s.type) ? fn + 8 : 0, c = s.labels ? s.symbol.length * 7 + 24 : 0;
  return { w: Math.max(ha, $t(Math.max(a * 7 + 30 + r, c), ut * 2)), h: pe + i * Nt + (s.variadic ? dh : 0) };
}
function Ua(s) {
  const { w: t, h: e } = Wt(s), n = (r) => r.length ? Math.max(...r.map((c) => c.length)) * 6.2 + 8 : 0, i = n(Object.keys(s.inputs).map((r) => Yt(s, r))), o = t - n(Object.keys(s.outputs).map((r) => Yt(s, r))), a = Math.max(1, Math.min(1.6, (o - i - 8) / fn, (e - pe - 8) / ys));
  return { x: (i + o) / 2, y: (pe + e) / 2, scale: a };
}
const vn = /^AREA_IN_/, wn = /^AREA_OUT_/;
function vh(s) {
  if (vn.test(s.type) || wn.test(s.type)) return String(s.params.name ?? "");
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
const sl = 34, Ro = 6;
function wh(s) {
  if (!s) return [];
  const t = yh(s, sl);
  if (t.length <= Ro) return t;
  const e = t[Ro - 1].slice(0, sl - 2);
  return [...t.slice(0, Ro - 1), `${e} …`];
}
function xh(s, t) {
  const e = vh(s), n = wh(s.comment), i = Math.max(e.length, ...n.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (i - t) / 2), h: (e ? 13 : 0) + n.length * 11 + 8 };
}
function Ft(s, t) {
  const { w: e, h: n } = Wt(t, s.params, s.comment);
  return { x: s.x, y: s.y, w: e, h: n };
}
function Tt(s, t) {
  if (!t) return [];
  const { w: e } = Wt(t, s.params);
  if (t.box) return t.box.ports.map((i) => ({ ...i, x: s.x + i.x, y: s.y + i.y }));
  const n = [];
  if (t.category === "ref" || t.category === "jump") {
    const i = s.y + Nt;
    for (const o of Object.keys(t.inputs)) n.push({ name: o, x: s.x, y: i, dir: "in" });
    for (const o of Object.keys(t.outputs)) n.push({ name: o, x: s.x + e, y: i, dir: "out" });
    return n;
  }
  return Object.keys(le(t, s.params)).forEach(
    (i, o) => n.push({ name: i, x: s.x, y: s.y + pe + o * Nt + Nt / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (i, o) => n.push({ name: i, x: s.x + e, y: s.y + pe + o * Nt + Nt / 2, dir: "out" })
  ), n;
}
function $h(s, t, e = 15) {
  if (t.x >= s.x + 2 * e) {
    const i = $t((s.x + t.x) / 2);
    return [s, { x: i, y: s.y }, { x: i, y: t.y }, t];
  }
  const n = Math.round((s.y + t.y) / 2);
  return [s, { x: s.x + e, y: s.y }, { x: s.x + e, y: n }, { x: t.x - e, y: n }, { x: t.x - e, y: t.y }, t];
}
function ns(s, t) {
  const e = Math.round(t.c);
  (s.get(e) ?? s.set(e, []).get(e)).push(t);
}
const Qi = Math.ceil(ut / 2) - 1;
function kh(s, t, e, n, i) {
  const o = Math.round(t);
  for (let a = -Qi; a <= Qi; a++) {
    const r = s.get(o + a);
    if (r) {
      for (const c of r) if (c.net !== i && c.lo < n - 0.5 && e < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function ss(s, t, e, n, i) {
  const o = Math.round(t);
  let a = 0;
  for (let r = -Qi; r <= Qi; r++) {
    const c = s.get(o + r);
    if (c)
      for (const h of c) {
        const u = Math.min(n, h.hi) - Math.max(e, h.lo);
        h.net !== i && u > -0.5 && (a += da + Math.max(u, 0));
      }
  }
  return a;
}
function Lo(s, t, e, n, i) {
  return kh(s, t, Math.min(e, n), Math.max(e, n), i) ? _h : 0;
}
const Sh = 300, to = 120, dp = 60;
function Mh(s, t) {
  if (s.type === Mt) return [];
  const { w: e, h: n } = Wt(t, s.params, s.comment), [i, o] = _n(s, t), a = [{ x: s.x, y: s.y, w: e, h: n, hit: Sh }];
  return i && a.push({ ...i, hit: to }), o && a.push({ ...o, hit: to / 2 }), a;
}
const up = ut;
function _n(s, t) {
  if (s.type === Mt || s.type === qe) return [void 0, void 0];
  const { w: e, h: n } = Wt(t, s.params, s.comment), i = xh(s, e), o = up;
  return [i.h > 8 ? { x: s.x - i.ext - o, y: s.y + n, w: e + 2 * i.ext + 2 * o, h: i.h - 8 + o } : void 0, { x: s.x - o, y: s.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const be = 100;
class pp {
  constructor(t) {
    this.cells = /* @__PURE__ */ new Map();
    const e = t.filter((n) => n.hit === Sh).map((n) => ({ x: n.x - O, y: n.y - O, w: n.w + 2 * O, h: n.h + 2 * O, hit: dp }));
    this.halos = new Set(e), this.list = [...t, ...e];
    for (const n of this.list)
      for (let i = Math.floor(n.x / be); i <= Math.floor((n.x + n.w) / be); i++)
        for (let o = Math.floor(n.y / be); o <= Math.floor((n.y + n.h) / be); o++) {
          const a = i * 100003 + o;
          (this.cells.get(a) ?? this.cells.set(a, []).get(a)).push(n);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, n) {
    if (!this.list.length) return 0;
    const [i, o] = e < n ? [e, n] : [n, e], a = Math.floor(t / be), r = Math.floor(i / be);
    let c = 0;
    for (let h = r; h <= Math.floor(o / be); h++)
      for (const u of this.cells.get(h * 100003 + a) ?? [])
        Math.max(Math.floor(u.x / be), r) === h && u.y + 0.5 < t && t < u.y + u.h - 0.5 && u.x + 0.5 < o && i < u.x + u.w - 0.5 && (!this.halos.has(u) || Math.min(o, u.x + u.w) - Math.max(i, u.x) > O + 0.5) && (c += u.hit);
    return c;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, n) {
    if (!this.list.length) return 0;
    const [i, o] = e < n ? [e, n] : [n, e], a = Math.floor(t / be), r = Math.floor(i / be);
    let c = 0;
    for (let h = r; h <= Math.floor(o / be); h++)
      for (const u of this.cells.get(a * 100003 + h) ?? [])
        Math.max(Math.floor(u.y / be), r) === h && u.x + 0.5 < t && t < u.x + u.w - 0.5 && u.y + 0.5 < o && i < u.y + u.h - 0.5 && (!this.halos.has(u) || Math.min(o, u.y + u.h) - Math.max(i, u.y) > O + 0.5) && (c += u.hit);
    return c;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, n, i) {
    const o = /* @__PURE__ */ new Set(), [a, r] = [Math.min(n, i) - 200, Math.max(n, i) + 200];
    for (const c of this.list)
      !this.halos.has(c) && c.x < e && t < c.x + c.w && c.y < r && a < c.y + c.h && (o.add(Math.floor(c.y / O) * O - O), o.add(Math.ceil((c.y + c.h) / O) * O + O));
    return [...o].sort((c, h) => Math.abs(c - (n + i) / 2) - Math.abs(h - (n + i) / 2)).slice(0, 12);
  }
}
const fp = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((s) => s * O), _h = 1e3, il = [...fp, ...[1, -1, 3, -3, 5, -5, 7, -7].map((s) => s * ut)], da = 100, mp = 30, gp = 50, yp = 25, ol = 80, xi = 40, bp = 10, vp = 1, wp = 1500, xp = 4, $p = 12, kp = 40, Ee = (s) => Math.abs(s % O) > 0.5 ? 1 : 0;
function Io(s, t, e) {
  const n = [];
  for (let i = Math.ceil(s / ut) * ut; i <= t; i += ut) n.push(i);
  return n.sort((i, o) => Ee(i) - Ee(o) || Math.abs(i - e) - Math.abs(o - e) || o - i);
}
function ua(s, t, e = 15) {
  return t.x >= s.x + 2 * e;
}
function Sp(s, t, e, n = []) {
  const i = [];
  for (const [d, p] of t) {
    const m = p.filter(($) => s[$].y === void 0 && s[$].xa === void 0 && s[$].xb === void 0);
    if (!m.length) continue;
    const v = s[m[0]].a, f = m.map(($) => s[$].b.y), [w, y] = [Math.min(v.y, ...f), Math.max(v.y, ...f)];
    if (y - w < 0.5) continue;
    const b = m.map(($) => s[$].x).find(($) => $ !== void 0), x = Math.max(...m.map(($) => s[$].b.x)) - e / 2, k = Math.min(...m.map(($) => s[$].b.x)) - e / 2, M = v.x + e / 2, _ = Math.max(M, ...n.filter(($) => $.hit >= to && $.y < y && w < $.y + $.h && $.x + $.w > M && $.x + $.w < k).map(($) => $.x + $.w)), N = k - _ >= 2 * O ? _ : M;
    i.push({ net: d, lo: w, hi: y, minX: N, maxX: k, src: v.y, dst: f, manual: b !== void 0 && b <= x ? b : void 0 });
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
    d.sort((N, $) => Math.min(...N.dst) - Math.min(...$.dst));
    const p = [];
    for (const N of d) {
      let $ = 0, z = 1 / 0;
      for (let H = 0; H <= p.length; H++) {
        const G = p.slice(0, H).reduce((J, nt) => J + h(nt, N), 0) + p.slice(H).reduce((J, nt) => J + h(N, nt), 0);
        G < z && ([$, z] = [H, G]);
      }
      p.splice($, 0, N);
    }
    const m = Math.min(...p.map((N) => N.maxX));
    let v = Math.min(...p.map((N) => N.minX));
    const [f, w] = [Math.min(...p.map((N) => N.lo)), Math.max(...p.map((N) => N.hi))], y = n.filter((N) => N.hit >= to && N.y < w && f < N.y + N.h && N.x + N.w > v && N.x + N.w < m).map((N) => N.x + N.w), b = Math.max(v, ...y);
    m - b >= (p.length + 1) * O && (v = b);
    const [x, k] = [Math.ceil(v / O) * O, Math.floor(m / O) * O], M = x, _ = [{ k: -1, x: x - O }];
    p.forEach((N, $) => N.manual !== void 0 && _.push({ k: $, x: N.manual })), _.push({ k: p.length, x: k + O });
    for (let N = 0; N < _.length - 1; N++) {
      const [$, z] = [_[N], _[N + 1]], [H, G] = [Math.floor($.x / O + 1 + 1e-6) * O, Math.ceil(z.x / O - 1 - 1e-6) * O], J = H + (z.k - $.k - 2) * O <= G;
      for (let nt = $.k + 1; nt < z.k; nt++) {
        const et = M + nt * O;
        u.set(p[nt].net, J ? Math.min(Math.max(et, H + (nt - $.k - 1) * O), G - (z.k - nt - 1) * O) : et);
      }
    }
    if (_.length === 2) {
      const N = [];
      p.forEach(($, z) => N.push(Math.max(u.get($.net), $.minX > v ? (Math.floor($.minX / O + 1e-6) + 1) * O : -1 / 0, z ? N[z - 1] + O : -1 / 0))), N[N.length - 1] <= k && p.forEach(($, z) => u.set($.net, N[z]));
    }
  }
  return u;
}
function Eh(s, t = 15, e = [], n) {
  const i = new pp(e), o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), r = new Array(s.length), c = /* @__PURE__ */ new Map();
  s.forEach((T, A) => {
    !(n != null && n[A]) && ua(T.a, T.b, t) && (c.get(T.net) ?? c.set(T.net, []).get(T.net)).push(A);
  });
  const h = /* @__PURE__ */ new Map(), u = Os + As - 1, d = (T, A, E) => T > A + 1 && T < E - 1, p = (T, A) => {
    let E = 0;
    for (let B = 1; B < A.length - 1; B++) {
      const V = A[B];
      for (const Z of [A[B - 1], A[B + 1]]) {
        if (Z.y !== V.y || Z.x === V.x) continue;
        const pt = Math.sign(Z.x - V.x);
        for (let ft = 1; ft <= u; ft++)
          for (const Et of o.get(Math.round(V.x) + pt * ft) ?? []) Et.net !== T && d(V.y, Et.lo, Et.hi) && E++;
      }
    }
    for (let B = 0; B < A.length - 1; B++) {
      const [V, Z] = [A[B], A[B + 1]];
      if (V.x !== Z.x) continue;
      const [pt, ft] = [Math.min(V.y, Z.y), Math.max(V.y, Z.y)];
      for (let Et = -u; Et <= u; Et++)
        for (const Pt of h.get(Math.round(V.x) + Et) ?? [])
          Pt.net !== T && Pt.s === Math.sign(V.x - Pt.x) && d(Pt.y, pt, ft) && E++;
    }
    return E * yp;
  }, m = (T, A) => {
    let E = 0;
    for (let B = 0; B < A.length - 1; B++) {
      const [V, Z] = [A[B], A[B + 1]], pt = V.y === Z.y, [ft, Et, Pt] = pt ? [V.y, Math.min(V.x, Z.x), Math.max(V.x, Z.x)] : [V.x, Math.min(V.y, Z.y), Math.max(V.y, Z.y)];
      for (const [xt, yt] of pt ? o : a) {
        if (!d(xt, Et, Pt)) continue;
        let bt, _t;
        for (const Bt of yt)
          Bt.net === T || Bt.net === bt || !d(ft, Bt.lo, Bt.hi) || _t != null && _t.has(Bt.net) || (bt === void 0 ? bt = Bt.net : (_t ?? (_t = /* @__PURE__ */ new Set())).add(Bt.net), E++);
      }
    }
    return E;
  }, v = (T, A, E) => {
    for (let B = 1; B < T.length - 1; B++) {
      const V = T[B];
      for (const Z of [T[B - 1], T[B + 1]])
        if (Z.y === V.y && Z.x !== V.x) {
          const pt = Math.round(V.x);
          (h.get(pt) ?? h.set(pt, []).get(pt)).push({ x: V.x, y: V.y, s: Math.sign(Z.x - V.x), net: A, w: E });
        }
    }
    for (let B = 0; B < T.length - 1; B++) {
      const [V, Z] = [T[B], T[B + 1]];
      V.x === Z.x ? ns(o, { c: V.x, lo: Math.min(V.y, Z.y), hi: Math.max(V.y, Z.y), net: A, w: E }) : ns(a, { c: V.y, lo: Math.min(V.x, Z.x), hi: Math.max(V.x, Z.x), net: A, w: E });
    }
  }, f = (T) => {
    for (const A of [o, a]) for (const [E, B] of A) B.some((V) => V.w === T) && A.set(E, B.filter((V) => V.w !== T));
    for (const [A, E] of h) E.some((B) => B.w === T) && h.set(A, E.filter((B) => B.w !== T));
  }, w = (T) => {
    for (const A of s)
      T !== void 0 && A.net !== T || (ns(a, { c: A.a.y, lo: A.a.x, hi: A.a.x + t / 2, net: A.net }), ns(a, { c: A.b.y, lo: A.b.x - t / 2, hi: A.b.x, net: A.net }));
  };
  w(), n == null || n.forEach((T, A) => {
    T && (r[A] = T, v(T, s[A].net));
  });
  const y = (T) => {
    for (const A of [o, a]) for (const [E, B] of A) A.set(E, B.filter((V) => V.net !== T));
    for (const [A, E] of h) h.set(A, E.filter((B) => B.net !== T));
    w(T);
  }, b = [], x = [], k = (T, A) => {
    const [E, B] = [T.x, A.x];
    if (B < T.lo || B > T.hi || E < A.lo || E > A.hi) return !1;
    const V = T.crossings() + A.crossings();
    y(A.net);
    let Z = !1;
    return T.fits(B) && (T.place(B), A.fits(E) && (A.place(E), Z = T.crossings() + A.crossings() < V)), Z || (T.place(E), A.place(B)), Z;
  }, M = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Set();
  for (const [T, A] of c) {
    const E = s[A[0]].a;
    ns(M, { c: E.y, lo: E.x, hi: Math.min(...A.map((B) => s[B].b.x)), net: T });
    for (const B of A) ns(M, { c: s[B].b.y, lo: E.x, hi: s[B].b.x, net: T });
  }
  const N = (T, A, E, B) => {
    const [V, Z] = E < B ? [E, B] : [B, E];
    let pt = 0;
    for (const ft of M.get(Math.round(A)) ?? []) ft.net !== T && !_.has(ft.net) && ft.lo < Z - 0.5 && V < ft.hi - 0.5 && pt++;
    return pt * gp;
  }, $ = (T) => Math.min(...T.map((A) => s[A].b.x)) - s[T[0]].a.x, z = /* @__PURE__ */ new Map();
  for (const [T, A] of c) {
    const E = s[A[0]].a, B = A.map((ft) => s[ft].b.y), [V, Z] = [Math.min(E.y, ...B), Math.max(E.y, ...B)];
    let pt = 0;
    if (Z - V > 0.5)
      for (let ft = Math.ceil((E.x + t / 2 + 0.5) / O) * O; ft <= $(A) + E.x - t / 2 - 0.5; ft += O)
        i.v(ft, V, Z) + i.h(E.y, E.x, ft) + A.reduce((Et, Pt) => Et + i.h(s[Pt].b.y, ft, s[Pt].b.x), 0) === 0 && pt++;
    z.set(T, Z - V > 0.5 ? pt : 1 / 0);
  }
  const H = [...c].sort(([T, A], [E, B]) => $(A) - $(B) || z.get(T) - z.get(E)), G = Sp(s, c, t, e), J = /* @__PURE__ */ new Map();
  for (const [T, A] of s.entries()) {
    if (ua(A.a, A.b, t) || A.xb !== void 0 || n != null && n[T]) continue;
    const E = J.get(A.b.x) ?? J.set(A.b.x, { n: 0, lo: 1 / 0, hi: -1 / 0 }).get(A.b.x);
    [E.n, E.lo, E.hi] = [E.n + 1, Math.min(E.lo, A.a.y, A.b.y), Math.max(E.hi, A.a.y, A.b.y)];
  }
  const nt = (T, A, E) => [...J].some(([B, V]) => T < B && T > (Math.floor((B - t) / O) - Math.min(V.n, xp)) * O + ut / 2 && V.lo < E && A < V.hi), et = (T, A, E, B) => Lo(o, A, E, B, T) + i.v(A, E, B), at = (T, A, E, B) => ss(a, A, Math.min(E, B), Math.max(E, B), T) + i.h(A, E, B) + N(T, A, E, B), zt = (T, A, E, B, V, Z, pt, ft) => {
    const Et = B.map((xt) => at(E, T.y, T.x, xt)), Pt = V.map((xt) => at(E, A.y, xt, A.x));
    for (const xt of Z) {
      const yt = B.map((_t, Bt) => mp + Et[Bt] + et(E, _t, T.y, xt)), bt = V.map((_t, Bt) => Pt[Bt] + et(E, _t, xt, A.y));
      B.forEach(
        (_t, Bt) => V.forEach((ce, Ct) => {
          if (ce <= _t || yt[Bt] + bt[Ct] >= pt.cost) return;
          let Vt = yt[Bt] + bt[Ct] + at(E, xt, _t, ce) + ol * (Ee(xt) + Ee(_t) + Ee(ce));
          if (Vt >= pt.cost) return;
          const Kt = [T, { x: _t, y: T.y }, { x: _t, y: xt }, { x: ce, y: xt }, { x: ce, y: A.y }, A];
          Vt += p(E, Kt), ft && Vt < pt.cost && (Vt += ft(Kt)), Vt < pt.cost && (pt = { cost: Vt, pts: Kt });
        })
      );
    }
    return pt;
  }, Ne = (T) => {
    const A = (E) => T.slice().sort((B, V) => Ee(B) - Ee(V) || E * (B - V)).slice(0, 6);
    return [A(1), A(-1)];
  }, At = (T, A) => {
    const E = Math.round((T.y + A.y) / 2 / O) * O;
    return [...il.map((B) => E + B), ...i.around(T.x, A.x, T.y, A.y)];
  };
  for (const [T, A] of H) {
    _.add(T);
    const E = s[A[0]].a, B = E.x + t / 2, V = A.filter((st) => s[st].y !== void 0 || s[st].xa !== void 0 || s[st].xb !== void 0);
    for (const st of V) {
      const { b: ot, y: S, xa: P, xb: R } = s[st], [K, U] = Ne(Io(B + 0.5, ot.x - t / 2 - 0.5, E.x)), W = P !== void 0 ? [Math.max(P, B)] : K, Y = R !== void 0 ? [Math.min(R, ot.x - t / 2)] : U, it = $t((E.x + ot.x) / 2), q = { cost: 1 / 0, pts: [E, { x: it, y: E.y }, { x: it, y: ot.y }, ot] };
      r[st] = rn(zt(E, ot, T, W, Y, S !== void 0 ? [S] : At(E, ot), q).pts), v(r[st], T);
    }
    const Z = A.filter((st) => !V.includes(st));
    if (!Z.length) continue;
    const pt = Math.min(...Z.map((st) => s[st].b.x)), ft = Z.map((st) => s[st].b.y), Et = Math.min(E.y, ...ft), Pt = Math.max(E.y, ...ft), xt = pt - t / 2, yt = Z.map((st) => s[st].x).find((st) => st !== void 0), bt = (st) => Z.map((ot) => {
      const S = (R) => Math.floor((s[ot].b.x - t / 2) / R) * R, P = st <= s[ot].b.x - t / 2 ? st : Math.max(B, S(O) >= B ? S(O) : S(ut));
      return rn([E, { x: P, y: E.y }, { x: P, y: s[ot].b.y }, s[ot].b]);
    }), _t = (st) => {
      bt(st).forEach((ot, S) => {
        r[Z[S]] = ot, v(ot, T);
      });
    }, Bt = Math.max(...Z.map((st) => s[st].b.x)) - t / 2;
    if (yt !== void 0 && yt <= Bt) {
      _t(Math.max(yt, B));
      continue;
    }
    const ce = $t((E.x + pt) / 2), Ct = (st) => (kh(o, st, Et, Pt, T) ? _h : 0) + ss(a, E.y, E.x, st, T) + i.h(E.y, E.x, st) + i.v(st, Et, Pt) + Z.reduce((ot, S) => ot + ss(a, s[S].b.y, st, s[S].b.x, T) + i.h(s[S].b.y, st, s[S].b.x), 0), Vt = () => {
      const st = yt !== void 0 ? xt : G.get(T) ?? ce, ot = Io(B + 0.5, xt - 0.5, st).filter((R) => Ct(R) === 0), S = ot.filter((R) => bt(R).every((K) => p(T, K) === 0)), P = (R) => bt(R).reduce((K, U) => K + 1e3 * m(T, U), 0) + Z.reduce((K, U) => K + N(T, s[U].b.y, R, s[U].b.x), 0) + N(T, E.y, E.x, R) + (nt(R, Et, Pt) ? wp : 0);
      return S.length ? S.reduce((R, K) => P(K) < P(R) ? K : R) : ot[0];
    }, Kt = Vt();
    if (Kt !== void 0) {
      _t(Kt);
      const st = {
        net: T,
        x: Kt,
        lo: B,
        hi: xt,
        crossings: () => Z.reduce((ot, S) => ot + m(T, r[S]), 0),
        fits: (ot) => Ct(ot) === 0 && bt(ot).every((S) => p(T, S) === 0),
        place: (ot) => {
          y(T), _t(ot), st.x = ot;
        },
        again: () => {
          const ot = st.crossings();
          if (!ot) return !1;
          const S = Vt();
          return S === void 0 || bt(S).reduce((P, R) => P + m(T, R), 0) >= ot ? !1 : (st.place(S), !0);
        }
      };
      b.push(st);
      continue;
    }
    for (const st of Z) {
      const ot = s[st].b, S = $t((E.x + ot.x) / 2), P = Io(B + 0.5, ot.x - t / 2 - 0.5, S);
      let R = { cost: 1 / 0, pts: [E, { x: S, y: E.y }, { x: S, y: ot.y }, ot] };
      for (const K of P) {
        let U = at(T, E.y, E.x, K) + et(T, K, E.y, ot.y) + at(T, ot.y, K, ot.x);
        const W = [E, { x: K, y: E.y }, { x: K, y: ot.y }, ot];
        if (U < R.cost && (U += p(T, W)), U < R.cost && (R = { cost: U, pts: W }), U === 0) break;
      }
      if (R.cost > 0) {
        const [K, U] = Ne(P);
        if (R = zt(E, ot, T, K, U, At(E, ot), R), R.cost >= da) {
          const W = [];
          for (let it = Math.ceil(Math.min(E.y, ot.y) / O) * O; it <= Math.max(E.y, ot.y); it += O) W.push(it);
          const Y = P.filter((it) => !Ee(it));
          R = zt(E, ot, T, Y, Y, W, R);
        }
      }
      if (r[st] = rn(R.pts), v(r[st], T, st), R.pts.length === 6) {
        const [K, U] = Ne(P);
        x.push(() => {
          const W = r[st], Y = m(T, W);
          if (!Y) return !1;
          f(st);
          const it = (tt) => m(T, tt), q = zt(E, ot, T, K, U, At(E, ot), { cost: 1 / 0, pts: W }, (tt) => xi * it(tt)), I = q.cost < 1 / 0 ? it(q.pts) : Y;
          return I < Y && q.cost - xi * I < da ? (r[st] = rn(q.pts), v(r[st], T, st), !0) : (v(W, T, st), !1);
        });
      }
    }
  }
  for (let T = kp, A = 0, E = !0; A < 2 && E; A++) {
    E = !1;
    for (const B of x) T > 0 && (T--, E = B() || E);
  }
  let fe = 300;
  for (let T = 0; T < 3; T++) {
    let A = !1;
    for (const E of b) A = E.again() || A;
    for (const E of b)
      for (const B of b)
        E !== B && fe > 0 && E.crossings() > 0 && B.crossings() > 0 && (fe--, k(E, B) && (A = !0));
    if (!A) break;
  }
  const ts = [0, 1, 2, 3], $e = [];
  let yi = $p;
  const ze = (T) => {
    const { a: A, b: E, net: B, y: V, xa: Z, xb: pt } = s[T], ft = $h(A, E, t), Et = Math.ceil(ft[1].x / O) * O, Pt = Math.floor(ft[3].x / O) * O, xt = Math.round(ft[2].y / O) * O, yt = /* @__PURE__ */ new Set();
    s.forEach((q, I) => {
      const tt = r[I];
      I !== T && tt && q.net === B && tt.length > 3 && tt[1].y === A.y && tt[2].x === tt[1].x && tt[1].x >= A.x + t / 2 && yt.add(tt[1].x);
    });
    const bt = Z !== void 0 ? [Math.max(Z, A.x + t / 2)] : [.../* @__PURE__ */ new Set([...ts.map((q) => Et + q * O), ...yt])], _t = pt !== void 0 ? [Math.min(pt, E.x - t / 2)] : ts.map((q) => Pt - q * O), Bt = V !== void 0 ? [V] : [...il.map((q) => xt + q), ...i.around(Math.min(A.x, E.x) - t, Math.max(A.x, E.x) + t, A.y, E.y)], ce = (q, I, tt) => [A, { x: q, y: A.y }, { x: q, y: tt }, { x: I, y: tt }, { x: I, y: E.y }, E];
    let Ct = { cost: 1 / 0, rank: 1 / 0, n: 0, x1: bt[0], x2: _t[0], y: Bt[0] };
    const Vt = /* @__PURE__ */ new Map(), Kt = (q, I) => {
      let tt = Vt.get(q);
      return tt === void 0 && Vt.set(q, tt = I()), tt;
    }, st = (q) => Kt(`h${q}`, () => ss(a, A.y, A.x, q, B) + i.h(A.y, A.x, q)), ot = (q) => Kt(`t${q}`, () => ss(a, E.y, q, E.x, B) + i.h(E.y, q, E.x)), S = (q, I) => Kt(`u${q}|${I}`, () => Lo(o, q, A.y, I, B) + i.v(q, A.y, I)), P = (q, I) => Kt(`d${q}|${I}`, () => Lo(o, q, I, E.y, B) + i.v(q, I, E.y)), R = (q, I) => Kt(`c${q.x}|${q.y}|${I.x}|${I.y}`, () => m(B, [q, I])), [K, U] = [Math.min(...bt, ..._t), Math.max(...bt, ..._t)], W = /* @__PURE__ */ new Map(), Y = (q, I, tt) => {
      let Ot = W.get(q);
      if (!Ot) {
        W.set(q, Ot = []);
        for (const [St, Lt] of o) {
          if (!d(St, K, U)) continue;
          const se = /* @__PURE__ */ new Set();
          for (const ge of Lt)
            ge.net !== B && !se.has(ge.net) && d(q, ge.lo, ge.hi) && (se.add(ge.net), Ot.push(St));
        }
      }
      const [ne, qt] = [Math.min(I, tt), Math.max(I, tt)];
      let Gt = 0;
      for (const St of Ot) d(St, ne, qt) && Gt++;
      return Gt;
    }, it = (q) => {
      for (const I of q)
        for (const tt of bt)
          for (const Ot of _t) {
            const ne = st(tt) + S(tt, I) + ss(a, I, Math.min(tt, Ot), Math.max(tt, Ot), B) + i.h(I, tt, Ot) + P(Ot, I) + ot(Ot) + ol * Ee(I);
            if (ne > Ct.cost) continue;
            const [qt, Gt, St, Lt] = [{ x: tt, y: A.y }, { x: tt, y: I }, { x: Ot, y: I }, { x: Ot, y: E.y }], se = R(A, qt) + R(qt, Gt) + Y(I, tt, Ot) + R(St, Lt) + R(Lt, E);
            if (ne === Ct.cost && xi * se >= Ct.rank) continue;
            const ge = xi * se + p(B, ce(tt, Ot, I)) + (yt.size && !yt.has(tt) ? bp : 0) + (Ot === Pt ? vp : 0);
            if ((ne < Ct.cost || ge < Ct.rank) && (Ct = { cost: ne, rank: ge, n: se, x1: tt, x2: Ot, y: I }), ne === 0 && ge === 0) return !0;
          }
      return !1;
    };
    if (!it(Bt) && V === void 0 && Ct.n > 0 && yi-- > 0) {
      const q = [];
      for (let I = Math.ceil((Math.min(A.y, E.y) + O) / O) * O; I <= Math.max(A.y, E.y) - O; I += O) Bt.includes(I) || q.push(I);
      it(q.sort((I, tt) => Math.abs(I - xt) - Math.abs(tt - xt)));
    }
    return r[T] = rn(ce(Ct.x1, Ct.x2, Ct.y)), v(r[T], B, T), $e[T] = Ct;
  }, ke = [];
  s.forEach((T, A) => {
    r[A] || ze(A).n > 0 && T.y === void 0 && T.xa === void 0 && T.xb === void 0 && ke.push(A);
  });
  for (let T = 0, A = ke.length > 0; T < 2 && A; T++) {
    A = !1;
    for (const E of ke) {
      const B = r[E];
      f(E), ze(E), A || (A = B.length !== r[E].length || B.some((V, Z) => V.x !== r[E][Z].x || V.y !== r[E][Z].y));
    }
  }
  const bi = (T, A) => {
    for (let E = 0; E < T.length - 1; E++)
      for (let B = 0; B < A.length - 1; B++) {
        const [V, Z, pt, ft] = T[E].y === T[E + 1].y ? [T[E], T[E + 1], A[B], A[B + 1]] : [A[B], A[B + 1], T[E], T[E + 1]];
        if (!(V.y !== Z.y || pt.x !== ft.x) && d(pt.x, Math.min(V.x, Z.x), Math.max(V.x, Z.x)) && d(V.y, Math.min(pt.y, ft.y), Math.max(pt.y, ft.y)))
          return !0;
      }
    return !1;
  };
  let me = 6;
  for (let T = 0; T < ke.length; T++)
    for (let A = T + 1; A < ke.length && me > 0; A++) {
      const [E, B] = [ke[T], ke[A]];
      if (s[E].net === s[B].net || !bi(r[E], r[B])) continue;
      me--;
      const V = () => m(s[E].net, r[E]) + m(s[B].net, r[B]), [Z, pt, ft, Et, Pt, xt] = [V(), $e[E].cost + $e[B].cost, r[E], r[B], $e[E], $e[B]];
      f(E), f(B), ze(B), ze(E), !(V() < Z && $e[E].cost + $e[B].cost <= pt) && ([$e[E], $e[B]] = [Pt, xt], f(E), f(B), r[E] = ft, r[B] = Et, v(ft, s[E].net, E), v(Et, s[B].net, B));
    }
  return { routes: r, junctions: Ap(s.map((T) => T.net), r) };
}
function pa(s, t, e = ut / 2) {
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
function Mp(s, t, e, n, i = ut) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((c, h) => {
    const u = `${c}|${e[h][1]}`;
    (o.get(u) ?? o.set(u, []).get(u)).push(h);
  });
  const a = (c, h, u, d, p, m) => (o.get(`${c}|${h}`) ?? []).some((v) => {
    const f = s[v];
    for (let w = 0; w < f.length - 1; w++) {
      const [y, b] = [f[w], f[w + 1]];
      if (u ? y.y !== b.y || Math.abs(y.y - d) > 0.5 : y.x !== b.x || Math.abs(y.x - d) > 0.5) continue;
      const [x, k] = u ? [Math.min(y.x, b.x), Math.max(y.x, b.x)] : [Math.min(y.y, b.y), Math.max(y.y, b.y)];
      if (x <= p + 0.5 && m - 0.5 <= k) return !0;
    }
    return !1;
  }), r = [];
  for (let c = 0; c < s.length; c++) {
    const h = s[c];
    for (let u = 0; u < h.length - 1; u++) {
      const [d, p] = [h[u], h[u + 1]], m = d.y === p.y;
      for (const { id: v, r: f } of n) {
        if (v === e[c][0] || v === e[c][1]) continue;
        const [w, y, b, x] = [f.x - i, f.x + f.w + i, f.y - i, f.y + f.h + i], [k, M] = m ? [Math.max(Math.min(d.x, p.x), w), Math.min(Math.max(d.x, p.x), y)] : [Math.max(Math.min(d.y, p.y), b), Math.min(Math.max(d.y, p.y), x)];
        (m ? b + 0.5 < d.y && d.y < x - 0.5 : w + 0.5 < d.x && d.x < y - 0.5) && M - k > i + 0.5 && !a(t[c], v, m, m ? d.y : d.x, k, M) && r.push({ dir: m ? "h" : "v", c: m ? d.y : d.x, r: f, id: v, n: c });
      }
    }
  }
  return r;
}
function _p(s, t) {
  const e = [];
  return s.forEach((n, i) => {
    for (let o = 0; o < n.length - 1; o++) {
      const [a, r] = [n[o], n[o + 1]], c = a.y === r.y;
      for (const { id: h, r: u } of t)
        (c ? u.y + 0.5 < a.y && a.y < u.y + u.h - 0.5 && Math.max(a.x, r.x) > u.x + 0.5 && Math.min(a.x, r.x) < u.x + u.w - 0.5 : u.x + 0.5 < a.x && a.x < u.x + u.w - 0.5 && Math.max(a.y, r.y) > u.y + 0.5 && Math.min(a.y, r.y) < u.y + u.h - 0.5) && e.push({ dir: c ? "h" : "v", c: c ? a.y : a.x, r: u, id: h, n: i });
    }
  }), e;
}
function Ep(s) {
  const t = [];
  for (const e of s)
    for (let n = 0; n < e.length - 1; n++) {
      const [i, o] = [e[n], e[n + 1]];
      i.y === o.y && i.x !== o.x && Ee(i.y) ? t.push({ dir: "h", c: i.y }) : i.x === o.x && i.y !== o.y && Ee(i.x) && t.push({ dir: "v", c: i.x });
    }
  return t;
}
function Ap(s, t) {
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
function al(s, t) {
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
function rn(s) {
  return s.filter((t, e) => e === 0 || t.x !== s[e - 1].x || t.y !== s[e - 1].y);
}
const As = 5, Os = 6;
function Ah(s, t = As, e = Os) {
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
      const [p, m] = [o[h], o[d + 1]], v = (k) => k > 0 && k < o.length - 1 ? Tp : e + t, [f, w] = u > 0 ? [h, d + 1] : [d + 1, h], y = Math.min(p.x, m.x) + v(f), b = Math.max(p.x, m.x) - v(w), x = [];
      for (let k = i(y); k < n.length && n[k].x < b; k++) {
        const M = n[k];
        M.net !== a && p.y > M.y1 + 1 && p.y < M.y2 - 1 && x.push(M.x);
      }
      x.sort((k, M) => u * (k - M));
      for (const [k, M] of x.entries()) {
        if (k > 0 && Math.abs(M - x[k - 1]) <= 2 * t) continue;
        let _ = h;
        for (; _ < d && u * (M - o[_ + 1].x) > 0; ) _++;
        r[_].push(M);
      }
      h = d + 1;
    }
    return r;
  });
}
function Op(s, t, e = As, n = Os) {
  const i = s.map((r, c) => ({ pts: r, net: t[c] })), o = Ah(i, e, n), a = [];
  return i.forEach(
    ({ pts: r }, c) => o[c].forEach((h, u) => {
      const [d, p] = [r[u], r[u + 1]];
      for (const m of h)
        u > 0 && r[u - 1].x === d.x && Math.abs(m - d.x) < n + e ? a.push({ corner: d.x, x: m }) : u + 1 < r.length - 1 && r[u + 2].x === p.x && Math.abs(p.x - m) < n + e && a.push({ corner: p.x, x: m });
    })
  ), a;
}
function Oh(s, t = Os, e, n = As, i) {
  const o = rn(s);
  if (o.length < 2) return "";
  const a = Fa(o, e, t, n);
  let r = `M${o[0].x} ${o[0].y}`;
  const c = (u) => {
    for (const d of a.segs[u] ?? []) r += d.lead + d.arc;
  };
  for (let u = 1; u < o.length - 1; u++) {
    c(u - 1);
    const [d, p, m] = [o[u - 1], o[u], o[u + 1]], v = Math.hypot(p.x - d.x, p.y - d.y), f = Math.hypot(m.x - p.x, m.y - p.y), w = Math.min(t, v / 2, f / 2);
    if (d.x === p.x && p.x === m.x || d.y === p.y && p.y === m.y) continue;
    if (w <= 0 || i != null && i.has(`${p.x},${p.y}`) || a.merged.has(u)) {
      r += `L${p.x} ${p.y}`;
      continue;
    }
    const y = p.x - Math.sign(p.x - d.x) * w, b = p.y - Math.sign(p.y - d.y) * w, x = p.x + Math.sign(m.x - p.x) * w, k = p.y + Math.sign(m.y - p.y) * w;
    r += `L${y} ${b}Q${p.x} ${p.y} ${x} ${k}`;
  }
  c(o.length - 2);
  const h = o[o.length - 1];
  return `${r}L${h.x} ${h.y}`;
}
const Tp = 3;
function Fa(s, t, e, n) {
  const i = /* @__PURE__ */ new Set();
  return { segs: s.slice(0, -1).map((a, r) => {
    const c = s[r + 1], h = t == null ? void 0 : t[r];
    if (!(h != null && h.length) || a.y !== c.y) return [];
    const u = Math.sign(c.x - a.x), d = (m) => u > 0 === m ? 1 : 0, p = [];
    return h.forEach((m, v) => {
      const f = v === 0 && r > 0 && s[r - 1].x === a.x && Math.abs(m - a.x) < e + n, w = !f && v === h.length - 1 && r + 1 < s.length - 1 && s[r + 2].x === c.x && Math.abs(c.x - m) < e + n;
      if (f) {
        const y = s[r - 1].y > a.y, b = m + u * n;
        i.add(r);
        const x = Math.abs(b - a.x) / 2;
        p.push({ x: m, lead: `L${a.x} ${a.y}`, from: a, rx: x, ry: x, sweep: d(y), arc: `A${x} ${x} 0 0 ${d(y)} ${b} ${a.y}` });
      } else if (w) {
        const y = s[r + 2].y < c.y, b = { x: m - u * n, y: a.y };
        i.add(r + 1);
        const x = Math.abs(c.x - b.x) / 2;
        p.push({ x: m, lead: `L${b.x} ${b.y}`, from: b, rx: x, ry: x, sweep: d(y), arc: `A${x} ${x} 0 0 ${d(y)} ${c.x} ${c.y}` });
      } else {
        const y = { x: m - u * n, y: a.y };
        p.push({ x: m, lead: `L${y.x} ${y.y}`, from: y, rx: n, ry: n, sweep: d(!0), arc: `A${n} ${n} 0 0 ${d(!0)} ${m + u * n} ${a.y}` });
      }
    }), p;
  }), merged: i };
}
function Pp(s, t, e = As, n = Os) {
  if (!(t != null && t.some((o) => o == null ? void 0 : o.length))) return "";
  const i = rn(s);
  return Fa(i, t, n, e).segs.flat().map((o) => `M${o.from.x} ${o.from.y}${o.arc}`).join("");
}
function Cp(s, t, e = As, n = 50, i = Os) {
  if (!(t != null && t.some((h) => h == null ? void 0 : h.length))) return "";
  const o = rn(s), a = e * Math.cos(n * Math.PI / 180), r = (h) => +h.toFixed(2);
  let c = "";
  for (const h of Fa(o, t, i, e).segs.flat()) {
    const u = h.sweep === 1 ? 1 : -1, d = Math.sign(h.x - h.from.x) || 1, p = h.from.x + d * h.rx, m = d > 0 == u > 0, v = (y) => {
      const b = Math.max(-1, Math.min(1, (y - p) / h.rx));
      return { x: y, y: h.from.y + (m ? -1 : 1) * h.ry * Math.sqrt(1 - b * b) };
    }, f = v(h.x - d * a), w = v(h.x + d * a);
    c += `M${r(f.x)} ${r(f.y)}A${h.rx} ${h.ry} 0 0 ${h.sweep} ${r(w.x)} ${r(w.y)}`;
  }
  return c;
}
function rl(s, t, e, n) {
  return { x: Math.min(s, e), y: Math.min(t, n), w: Math.abs(e - s), h: Math.abs(n - t) };
}
function Wa(s, t) {
  return t.x >= s.x && t.y >= s.y && t.x + t.w <= s.x + s.w && t.y + t.h <= s.y + s.h;
}
function Va(s, t) {
  return s.x < t.x + t.w && t.x < s.x + s.w && s.y < t.y + t.h && t.y < s.y + s.h;
}
const Np = "PACK", Th = /^[A-Za-z_][A-Za-z0-9_]{0,39}$/;
function zp(s, t) {
  const e = typeof s == "string" ? s.split(",").map((i) => i.trim()) : [], n = [];
  for (let i = 0; i < t; i++) {
    const o = e[i] ?? "";
    n.push(Th.test(o) && !n.includes(o) ? o : `IN${i + 1}`);
  }
  return n;
}
function hn(s, t, e) {
  var i, o;
  return s ? (t === "in" ? s.inputs[e] : s.outputs[e]) === "DATA" && !!((o = (i = s.bundles) == null ? void 0 : i[t]) != null && o.includes(e)) : !1;
}
function ll(s, t, e) {
  return hn(s, t, e) ? "bundle" : "";
}
function Bp(s, t) {
  var o;
  const e = ((o = s.variadic) == null ? void 0 : o.max) ?? Object.keys(s.inputs).length, n = zp(t.keys, e), i = { ...s.labels ?? {} };
  return n.forEach((a, r) => {
    a !== `IN${r + 1}` && (i[`IN${r + 1}`] = a);
  }), Object.keys(i).length ? { ...s, labels: i } : s;
}
const Dp = "UNPACK", Rp = ["REAL", "BOOL", "INT", "TEXT"], Lp = 16;
function Ip(s) {
  if (typeof s != "string") return [];
  const t = [];
  for (const e of s.split(",")) {
    const [n, i = ""] = e.trim().split(":", 2).map((a) => a.trim()), o = i.toUpperCase() || "REAL";
    Th.test(n) && Rp.includes(o) && !t.some(([a]) => a === n) && t.push([n, o]);
  }
  return t.slice(0, Lp);
}
const cl = /* @__PURE__ */ new WeakMap();
function jp(s, t) {
  const e = Ip(t.keys), n = e.map(([a, r]) => `${a}:${r}`).join(",");
  let i = cl.get(s);
  i || cl.set(s, i = /* @__PURE__ */ new Map());
  let o = i.get(n);
  return o || i.set(n, o = { ...s, outputs: Object.fromEntries(e) }), o;
}
const ln = "CFG", oe = "kind", Fe = "preset", Hp = "BLIND_CFG";
function Ka(s, t) {
  const e = t == null ? void 0 : t[oe];
  return typeof e == "string" && e ? e : String(s.params[oe] ?? "blind");
}
function qa(s, t) {
  var e;
  return (e = s.schemas) == null ? void 0 : e[Ka(s, t ?? s.params)];
}
function Ph(s, t) {
  var a;
  const e = Ka(s, t), n = (a = s.schemas) == null ? void 0 : a[e];
  if (!n) return s;
  const i = {}, o = { [oe]: s.meta[oe] ?? {} };
  o[Fe] = { options: ["", ...Object.keys(n.presets)], presets: n.presets };
  for (const [r, c] of Object.entries(n.fields)) {
    const { default: h, ...u } = c;
    i[r] = h, o[r] = u;
  }
  return {
    ...s,
    cfgKind: e,
    params: { [oe]: e, [Fe]: "", ...i },
    meta: o,
    port_desc: { ...s.port_desc, ...n.texts.preset ? { [Fe]: n.texts.preset } : {}, ...n.texts.fields }
  };
}
function Up(s) {
  const t = qa(s);
  return t ? t.groups.map((e) => ({
    group: e,
    title: t.texts.groups[e] ?? e,
    keys: Object.keys(s.params).filter((n) => {
      var i;
      return ((i = s.meta[n]) == null ? void 0 : i.group) === e;
    })
  })).filter((e) => e.keys.length) : [];
}
function Fp(s, t) {
  var e;
  return ((e = qa(s)) == null ? void 0 : e.texts.presets[t]) ?? t;
}
function Wp(s, t) {
  var e, n;
  return ((n = (e = s.schemas) == null ? void 0 : e[t]) == null ? void 0 : n.texts.title) ?? t;
}
function Ch(s, t) {
  var e, n;
  return ((n = (e = s.meta[Fe]) == null ? void 0 : e.presets) == null ? void 0 : n[t]) ?? {};
}
function Vp(s, t, e) {
  const n = Ch(s, t);
  return e in n ? n[e] : s.params[e];
}
function Nh(s, t, e) {
  const n = s.params[e], i = Ch(s, String(t[Fe] ?? ""));
  return Object.prototype.hasOwnProperty.call(t, e) ? t[e] !== n || e in i ? "set" : null : e in i && i[e] !== n ? "preset" : null;
}
function zh(s) {
  return s.cfg ? Object.keys(s.params).filter((t) => {
    var e;
    return (e = s.meta[t]) == null ? void 0 : e.group;
  }) : [];
}
function Kp(s, t) {
  const e = zh(s);
  if (!e.length) return [];
  if (!t) return [{ group: "", title: "", keys: e }];
  const n = [...new Set(e.map((i) => String(s.meta[i].group)))].filter((i) => !t.groups.includes(i));
  return [...t.groups, ...n].map((i) => ({ group: i, title: t.texts.groups[i] ?? i, keys: e.filter((o) => s.meta[o].group === i) })).filter((i) => i.keys.length);
}
function qp(s, t) {
  var e;
  return (e = s == null ? void 0 : s.fields[t]) == null ? void 0 : e.default;
}
function Gp(s, t, e) {
  return e.filter((n) => Nh(s, t, n) !== null);
}
function Bh(s) {
  return s.type !== Hp ? s : { ...s, type: ln, params: { [oe]: "blind", ...s.params ?? {} } };
}
const Jp = ["BOOL", "REAL", "INT", "TEXT", "DATA"], Xp = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function Dh(s, t) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(s) && !Xp.has(s) && !t.includes(s);
}
function fa(s, t, e = []) {
  const n = s == null ? void 0 : s.ports, i = n && typeof n == "object" && !Array.isArray(n) ? n[t] : void 0, o = /* @__PURE__ */ new Set(), a = [];
  for (const r of Array.isArray(i) ? i : []) {
    if (!r || typeof r != "object" || Array.isArray(r)) continue;
    const c = r.name, h = r.type ?? "REAL";
    typeof c != "string" || !Dh(c, e) || o.has(c) || !Jp.includes(h) || (o.add(c), a.push({ ...r, type: h }));
  }
  return a;
}
const hl = /* @__PURE__ */ new WeakMap();
function eo(s, t) {
  var p;
  const e = t && "ports" in t ? t : s.params, n = e == null ? void 0 : e.ports, i = n && typeof n == "object" ? hl.get(n) : void 0;
  if (i && i.base === s) return i.entry;
  const o = ((p = s.code) == null ? void 0 : p.reserved) ?? [], a = { in: fa(e, "in", o), out: fa(e, "out", o) }, r = (m) => Object.fromEntries(a[m].map((v) => [v.name, v.type])), c = {};
  for (const m of [...a.in, ...a.out]) typeof m.desc == "string" && m.desc.trim() && (c[m.name] = m.desc.trim());
  const h = (m) => a[m].filter((v) => v.type === "DATA" && v.bundle === !0).map((v) => v.name), u = { in: h("in"), out: h("out") }, d = { ...s, inputs: r("in"), outputs: r("out"), port_desc: c, bundles: u };
  return n && typeof n == "object" && hl.set(n, { base: s, entry: d }), d;
}
const dl = /* @__PURE__ */ new WeakMap();
function Zp(s, t = {}) {
  const e = s.optional_outputs;
  if (!e) return s;
  const n = (r) => {
    const c = t[e[r]] ?? s.params[e[r]];
    return c != null && c !== 0 && c !== "" && c !== !1;
  }, i = Object.keys(e).map((r) => n(r) ? "1" : "0").join("");
  let o = dl.get(s);
  o || dl.set(s, o = /* @__PURE__ */ new Map());
  let a = o.get(i);
  if (!a) {
    const r = Object.fromEntries(Object.entries(s.outputs).filter(([c]) => !(c in e) || n(c)));
    a = Object.keys(r).length === Object.keys(s.outputs).length ? s : { ...s, outputs: r }, o.set(i, a);
  }
  return a;
}
function Q(s, t) {
  if (!t) return;
  const e = s.get(t.type);
  return (e == null ? void 0 : e.type) === Np ? Bp(e, t.params) : (e == null ? void 0 : e.type) === Dp ? jp(e, t.params) : (e == null ? void 0 : e.type) === ln ? Ph(e, t.params) : e != null && e.optional_outputs ? Zp(e, t.params) : e != null && e.code ? eo(e, t.params) : e;
}
function Yp(s, t) {
  const e = (n) => fa(s, n, t).map((i) => ({ ...i, from: i.name }));
  return { in: e("in"), out: e("out") };
}
function Qp(s, t) {
  const e = new Set([...s.in, ...s.out].map((i) => i.name)), n = t === "in" ? "x" : "y";
  if (!e.has(n)) return n;
  for (let i = 2; ; i++) if (!e.has(`${n}${i}`)) return `${n}${i}`;
}
function tf(s, t, e) {
  return s[t].length >= e ? s : { ...s, [t]: [...s[t], { name: Qp(s, t), type: "REAL" }] };
}
function ef(s, t, e) {
  return { ...s, [t]: s[t].filter((n, i) => i !== e) };
}
function ul(s, t, e, n) {
  const i = [...s[t]], o = e + n;
  return o < 0 || o >= i.length ? s : ([i[e], i[o]] = [i[o], i[e]], { ...s, [t]: i });
}
function nf(s, t, e, n) {
  return { ...s, [t]: s[t].map((i, o) => o === e ? { ...i, ...n } : i) };
}
function jo(s, t) {
  const e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const i of [...s.in, ...s.out]) n.set(i.name, (n.get(i.name) ?? 0) + 1);
  for (const i of ["in", "out"])
    s[i].forEach((o, a) => {
      const r = `${i}:${a}`;
      Dh(o.name, t) ? (n.get(o.name) ?? 0) > 1 ? e.set(r, "twice") : i === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !sf(o.type, o.default) && e.set(r, "default") : e.set(r, "name");
    });
  return e;
}
function sf(s, t) {
  return s === "BOOL" ? typeof t == "boolean" || typeof t == "number" : s === "REAL" || s === "INT" ? typeof t == "number" || typeof t == "boolean" : s === "TEXT" ? typeof t == "string" : !0;
}
function is(s) {
  const t = (e, n) => {
    const i = { name: e.name, type: e.type };
    n && e.invalid && e.invalid !== "skip" && (i.invalid = e.invalid), n && e.invalid === "default" && e.default !== void 0 && e.default !== null && (i.default = e.default);
    const o = typeof e.desc == "string" ? e.desc.trim() : "";
    return o && (i.desc = o), e.type === "DATA" && e.bundle === !0 && (i.bundle = !0), i;
  };
  return { in: s.in.map((e) => t(e, !0)), out: s.out.map((e) => t(e, !1)) };
}
const no = "BUNDLE";
function Ho(s) {
  return s.type === "DATA" && s.bundle === !0 ? no : s.type;
}
function of(s) {
  return s === no ? { type: "DATA", bundle: !0 } : { type: s, bundle: void 0 };
}
function af(s, t) {
  const e = (n) => {
    const i = {};
    for (const o of t[n]) i[o.name] = null;
    for (const o of s[n]) o.from !== void 0 && o.from in i && (i[o.from] = o.name);
    return i;
  };
  return { in: e("in"), out: e("out") };
}
function rf(s, t) {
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
function lf(s, t) {
  return t == null ? "" : s === "TEXT" && typeof t == "string" ? t : s === "BOOL" ? t ? "1" : "0" : JSON.stringify(t);
}
function Ga(s, t) {
  return s.max[t] === void 0;
}
function Rh(s, t) {
  const e = { ...s.limits };
  if (t && typeof t == "object" && !Array.isArray(t))
    for (const [n, i] of Object.entries(t))
      n in e && typeof i == "number" && (e[n] = Math.round(Math.min(Math.max(i, s.min[n]), s.max[n] ?? 1 / 0)));
  return e;
}
function cf(s, t, e) {
  const n = { ...s }, i = Math.max(t.in.length, t.out.length);
  "ports" in n && i > n.ports && (n.ports = i);
  const o = ga(e);
  return "chars" in n && o > n.chars && (n.chars = o), n;
}
function Ii(s, t) {
  return Object.fromEntries(Object.entries(t).filter(([e, n]) => e in s.limits && n !== s.limits[e]));
}
function pl(s, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [n, i] of Object.entries(t)) {
    const o = s.max[n] ?? 1 / 0;
    (!Number.isInteger(i) || i < s.min[n] || i > o) && e.set(n, Ga(s, n) ? "min" : "range");
  }
  return !e.has("off_ms") && t.off_ms < t.time_ms && e.set("off_ms", "below"), e;
}
function ma(s, t) {
  return Object.fromEntries(Object.entries(Ii(s, t)).filter(([e]) => !Ga(s, e)));
}
function hf(s, t, e) {
  const n = ma(s, Rh(s, t)), i = ma(s, e);
  return Object.entries(i).some(([o, a]) => n[o] !== a);
}
function df(s) {
  return s.map((t) => {
    const e = /^line (\d+): (.*)$/s.exec(t);
    return e ? { line: Number(e[1]), text: e[2] } : { line: 0, text: t };
  });
}
function ga(s) {
  return [...s].length;
}
function fl(s, t = []) {
  return [
    ...s.filter((e) => e.type === ml).map((e) => e.id),
    ...t.flatMap((e) => e.blocks.filter((n) => n.type === ml).map((n) => `${e.id}/${n.id}`))
  ];
}
const ml = "PY";
function gl(s) {
  return s.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return typeof e == "string" && e.includes(`
`) ? { ...t, params: { ...t.params, code: e.split(`
`) } } : t;
  });
}
function Ja(s) {
  return s.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return Array.isArray(e) && e.every((i) => typeof i == "string") ? { ...t, params: { ...t.params, code: e.join(`
`) } } : t;
  });
}
const uf = /^(r|u|f|b|br|rb|fr|rf)$/i;
function Lh(s, t) {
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
      if ((s[h] === '"' || s[h] === "'") && uf.test(u))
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
function Ih(s) {
  const t = /* @__PURE__ */ new Set();
  return Lh(s, (e) => (t.add(e), e)), t;
}
function pf(s, t, e) {
  return !t || t === e || Ih(s).has(e) ? s : Lh(s, (n) => n === t ? e : n);
}
const ya = "# inputs:", Xa = "# outputs:";
function ff(s) {
  const t = (n) => n.map((i) => `${i.name} (${i.type})`).join(", ") || "–", e = `${ya} ${t(s.in)}   outputs: ${t(s.out)}`;
  return e.length <= 88 ? [e] : [`${ya} ${t(s.in)}`, `${Xa} ${t(s.out)}`];
}
function jh(s, t, e = !1) {
  var o, a;
  const n = s.split(`
`);
  let i = 0;
  if ((o = n[0]) != null && o.startsWith(ya)) i = (a = n[1]) != null && a.startsWith(Xa) ? 2 : 1;
  else if (!e) return s;
  return [...ff(t), ...n.slice(i)].join(`
`);
}
const mf = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function gf(s, t, e, n) {
  var c;
  const i = jh(s, t, !0);
  if (e === "in") return i;
  const o = t.out.find((h) => h.name === n);
  if (!o || Ih(s).has(n)) return i;
  const a = i.split(`
`), r = (c = a[1]) != null && c.startsWith(Xa) ? 2 : 1;
  return a.splice(r, 0, `${n} = ${mf[o.type]}`), a.join(`
`);
}
let si = null, ii = null, yl = null;
const yf = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, bf = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function vf(s) {
  const t = new s.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (e) => e !== null && yf.test(e),
    construct: (e) => bf.test(e),
    predicate: (e) => typeof e == "boolean",
    represent: { lowercase: (e) => e ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return s.CORE_SCHEMA.extend({ implicit: [t] });
}
function wf() {
  return yl ?? (yl = import("./yaac-js-yaml-D_GngZ8w.js").then((s) => xf(s.default ?? s))), yl;
}
function xf(s) {
  si = s, ii = s && vf(s);
}
function ba(s) {
  return typeof s == "number" ? Number.isFinite(s) : Array.isArray(s) ? s.every(ba) : s && typeof s == "object" ? Object.values(s).every(ba) : !0;
}
function Yn(s) {
  const t = s.trim();
  try {
    return { ok: !0, value: JSON.parse(t) };
  } catch {
    if (!si || !ii) return { ok: !1 };
  }
  try {
    const e = si.load(t, { schema: ii });
    return e !== null && typeof e == "object" && ba(e) ? { ok: !0, value: e } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function Uo(s) {
  return si && ii && s && typeof s == "object" && !Array.isArray(s) && Object.keys(s).length ? si.dump(s, { flowLevel: 1, lineWidth: -1, schema: ii }).trimEnd() : JSON.stringify(s);
}
function Za(s, t) {
  return s === t || (s === "INT" || s === "BOOL") && t === "REAL";
}
function Le(s, t, e, n) {
  const i = s.block(t), o = i && Q(s.catalog, i);
  return n === "in" ? i && le(o, i.params)[e] : o == null ? void 0 : o.outputs[e];
}
function Fo(s, t, e, n) {
  const i = s.block(t);
  return hn(i && Q(s.catalog, i), n, e);
}
function ue(s) {
  return `${s.from[0]}.${s.from[1]}>${s.to[0]}.${s.to[1]}`;
}
function vs(s) {
  return `${s[0]}.${s[1]}`;
}
function Hh(s, t) {
  var e;
  return (e = s.plan.wires.find((n) => vs(n.from) === t && n.x !== void 0)) == null ? void 0 : e.x;
}
function Uh(s, t, e) {
  return s.plan.wires.find((n) => n.to[0] === t && n.to[1] === e);
}
function $f(s, t, e, n) {
  const i = /* @__PURE__ */ new Map();
  for (const r of s.plan.wires)
    r.delay || n && mn(r, n) || (i.get(r.from[0]) ?? i.set(r.from[0], []).get(r.from[0])).push(r.to[0]);
  for (const [r, c] of Yf(s.plan)) (i.get(r) ?? i.set(r, []).get(r)).push(c);
  const o = /* @__PURE__ */ new Set(), a = [e];
  for (; a.length; ) {
    const r = a.pop();
    if (r === t) return !0;
    o.has(r) || (o.add(r), a.push(...i.get(r) ?? []));
  }
  return !1;
}
function $i(s, t, e, n) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [i, o] = t.dir === "out" ? [t, e] : [e, t], a = Le(s, i.id, i.name, "out"), r = Le(s, o.id, o.name, "in");
  if (!a || !r) return { ok: !1, reason: l("Unknown port") };
  const c = (m) => {
    var v, f, w;
    return !!((w = (f = s.catalog.get(((v = s.block(m.id)) == null ? void 0 : v.type) ?? "")) == null ? void 0 : f.stale) != null && w.includes(m.name));
  };
  if (c(i) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!Za(a, r)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a, b: r }) };
  const h = { from: [i.id, i.name], to: [o.id, o.name] }, u = Uh(s, o.id, o.name), d = u && !(n && mn(u, n)) ? u : void 0;
  if (d && mn(d, h)) return { ok: !1, reason: l("Already connected") };
  $f(s, i.id, o.id, d ?? n) && (h.delay = !0);
  const p = Hh(s, vs(h.from));
  return p !== void 0 && (h.x = p), { ok: !0, wire: h, replaces: d };
}
class Ae {
  constructor(t, e, n = l("Change wires")) {
    this.remove = t, this.add = e, this.label = n, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, n) => {
      this.remove.some((i) => mn(i, e)) && this.removedAt.push({ index: n, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((n) => mn(n, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((n) => mn(n, e)));
    for (const { index: e, wire: n } of this.removedAt) t.plan.wires.splice(e, 0, n);
  }
}
class Wo {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = l("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => vs(e.from) === this.net);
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
class js {
  constructor(t, e, n) {
    this.key = t, this.field = e, this.value = n, this.label = l("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => ue(e) === this.key);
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
class kf {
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
class Oe {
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
const Sf = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function wo(s) {
  return s === "TEXT" ? "" : s === "DATA" ? {} : s === "BOOL" ? !1 : 0;
}
function Mf(s) {
  return s === "BOOL" ? "bool" : s === "TEXT" ? "text" : s === "DATA" ? "json" : "number";
}
function _f(s, t, e) {
  var n;
  return e.kind === "entity" || s === "entity_id" ? { kind: "entity" } : (n = e.options) != null && n.length ? { kind: "choice" } : e.kind === "json" || t !== null && typeof t == "object" ? { kind: "json", type: "DATA" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null && e.kind === "bool" ? { kind: "optional", type: "BOOL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function Fh(s, t) {
  const e = s.meta.entity_domains;
  return e != null && e.length ? e.includes(String(t.entity_id ?? "").trim().split(".")[0]) : !0;
}
function ji(s, t = {}) {
  const e = Object.values(s.inputs)[0] ?? "REAL", n = Object.entries(s.params).filter(([i]) => {
    var o;
    return !Sf.has(((o = s.meta[i]) == null ? void 0 : o.kind) ?? "");
  }).map(([i, o]) => {
    const a = s.meta[i] ?? {}, r = _f(i, o, a);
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
  for (const [i, o] of Object.entries(le(s, t)))
    n.push({
      key: i,
      kind: Mf(o),
      type: o,
      default: s.input_defaults[i] ?? wo(o),
      meta: s.meta[i] ?? {},
      desc: s.port_desc[i] ?? "",
      input: !0
    });
  return n;
}
function Qt(s) {
  const t = s.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function bl(s, t) {
  let e;
  if (s.kind === "bool") e = !!t;
  else if (s.kind === "entity" || s.kind === "text" && s.type !== "TEXT") e = String(t).trim();
  else if (s.kind === "text") e = String(t);
  else if (s.kind === "json") {
    const n = String(t).trim();
    if (!n) return { ok: !0, value: void 0 };
    const i = Yn(n);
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
      const i = Qt(n);
      if (i === null) return { ok: !1, error: l("Not a number") };
      if (s.meta.min !== void 0 && i < s.meta.min) return { ok: !1, error: l("At least {n}", { n: s.meta.min }) };
      if (s.meta.max !== void 0 && i > s.meta.max) return { ok: !1, error: l("At most {n}", { n: s.meta.max }) };
      e = i;
    }
  }
  return { ok: !0, value: e === s.default ? void 0 : e };
}
function vt(s) {
  return s == null ? "" : typeof s == "boolean" ? s ? "1" : "0" : typeof s == "number" ? String(Number(s.toPrecision(6))) : typeof s == "string" ? s : JSON.stringify(s);
}
function Ef(s, t, e) {
  const n = s.block(t), i = n && Q(s.catalog, n), o = n && le(i, n.params)[e];
  if (!n || !i || !o) return null;
  const a = Object.prototype.hasOwnProperty.call(n.params, e);
  return { value: a ? n.params[e] : i.input_defaults[e] ?? wo(o), explicit: a, type: o };
}
const vl = 16;
function Ya(s, t, e) {
  if (!t || t.box || t.category === "ref" || t.category === "jump" || s.type === qe || s.type === Mt) return [];
  const n = [];
  return Object.entries(le(t, s.params)).forEach(([i, o], a) => {
    var m;
    if (!e.has(i)) return;
    const r = Object.prototype.hasOwnProperty.call(s.params, i), c = r ? s.params[i] : t.input_defaults[i] ?? wo(o), h = o === "TEXT" ? JSON.stringify(c) : vt(c), u = h.length > vl ? `${h.slice(0, vl - 1)}…` : h, d = (m = s.neg) != null && m.includes(i) ? -11 : -7, p = u.length * 6 + 6;
    n.push({ name: i, type: o, explicit: r, full: h, text: u, x: d - p, y: pe + a * Nt + Nt / 2 - 7, w: p, h: 14 });
  }), n;
}
function Af(s, t, e) {
  return Math.max(0, ...Ya(s, t, e).map((n) => -n.x));
}
class Js {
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
function Of(s, t, e, n) {
  const i = s.block(t);
  if (!i) return null;
  const o = { ...i.params };
  n === void 0 ? delete o[e] : o[e] = n;
  const a = new Js(t, { params: o });
  return a.label = l("Constant"), a;
}
function Tf(s, t, e) {
  const n = s.block(t), i = n && Q(s.catalog, n), o = i == null ? void 0 : i.variadic;
  if (!n || !i || !o || e < o.min || e > o.max || e === Zi(i, n.params)) return null;
  const a = new Set(Object.keys(le(i, { [Un]: e }))), r = (d) => d in i.inputs && !a.has(d), c = Object.fromEntries(Object.entries(n.params).filter(([d]) => !r(d)));
  e === o.min ? delete c[Un] : c[Un] = e;
  const h = [], u = s.plan.wires.filter((d) => d.to[0] === t && r(d.to[1]));
  return u.length && h.push(new Ae(u, [])), h.push(new Js(t, { params: c, neg: (n.neg ?? []).filter((d) => !r(d)) })), new Oe(h, e > Zi(i, n.params) ? l("Add input") : l("Remove input"));
}
class Pf {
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
function wl(s) {
  const t = {};
  return s.name.trim() || (t.name = l("Name missing")), s.mode !== "event" && s.mode !== "cycle" && (t.mode = l("Unknown mode")), (!Number.isInteger(s.cycle_ms) || s.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function Wh(s, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  if (Vh(t)) return !String(s.params.service ?? "").includes(".");
  const e = s.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function Vh(s) {
  return !!s && s.inputs.IN === "DATA" && "service" in s.params && "entity_id" in s.params;
}
function Cf(s, t) {
  return s.filter((e) => Wh(e, Q(t, e))).length;
}
const En = "USER:", Nf = "user", zf = "#5c6bc0";
function ee(s) {
  return s.startsWith(En);
}
function xn(s) {
  return En + s;
}
function Bf(s) {
  if (s.ports) return s.ports;
  const t = new Map(s.blocks.map((n) => [n.id, n])), e = (n) => {
    const i = t.get(n), o = i == null ? void 0 : i.type.slice(i.type.lastIndexOf("_") + 1), a = o === "BOOL" || o === "TEXT" || o === "DATA" ? o : "REAL";
    return { id: n, label: String((i == null ? void 0 : i.params.name) ?? n), type: a };
  };
  return { inputs: s.inputs.map(e), outputs: s.outputs.map(e) };
}
const Df = "@";
function Rf(s) {
  return s.blocks.flatMap(
    (t) => Object.entries(t.tparams ?? {}).map(([e, n]) => ({ id: `${Df}${t.id}.${e}`, block: t.id, param: e, label: n.trim() || e }))
  );
}
function Lf(s, t) {
  const e = { params: {}, meta: {}, port_desc: {}, labels: {} }, n = new Map(s.blocks.map((i) => [i.id, i]));
  for (const i of Rf(s)) {
    const o = n.get(i.block), a = o && (t == null ? void 0 : t.get(o.type)), r = o == null ? void 0 : o.params[i.param];
    e.params[i.id] = r !== void 0 ? r : (a == null ? void 0 : a.params[i.param]) ?? null, e.labels[i.id] = i.label;
    const c = a == null ? void 0 : a.meta[i.param];
    c && (e.meta[i.id] = { ...c });
    const h = a == null ? void 0 : a.port_desc[i.param];
    h && (e.port_desc[i.id] = h);
  }
  return e;
}
function xl(s, t) {
  const { inputs: e, outputs: n } = Bf(s), i = t ? If(s, e, n, t) : void 0, o = new Map(s.blocks.map((h) => [h.id, h])), a = (h) => {
    var d;
    const u = (d = o.get(h.id)) == null ? void 0 : d.params.IN;
    return u ?? wo(h.type);
  }, r = Lf(s, t), c = { ...Object.fromEntries([...e, ...n].map((h) => [h.id, h.label])), ...r.labels };
  return {
    type: xn(s.id),
    category: Nf,
    symbol: s.name || s.id,
    color: zf,
    doc: "",
    title: s.name || s.id,
    desc: s.desc ?? "",
    // the comment of the area connection inside the type describes the port
    port_desc: { ...Object.fromEntries([...e, ...n].flatMap((h) => {
      var d, p;
      const u = (p = (d = o.get(h.id)) == null ? void 0 : d.comment) == null ? void 0 : p.trim();
      return u ? [[h.id, u]] : [];
    })), ...r.port_desc },
    labels: c,
    inputs: Object.fromEntries(e.map((h) => [h.id, h.type])),
    outputs: Object.fromEntries(n.map((h) => [h.id, h.type])),
    params: r.params,
    input_defaults: Object.fromEntries(e.map((h) => [h.id, a(h)])),
    meta: r.meta,
    ...i ? { bundles: i } : {}
  };
}
function If(s, t, e, n) {
  const i = new Map(s.blocks.map((c) => [c.id, c])), o = (c, h, u) => {
    var p, m, v;
    const d = i.get(c);
    return !!(d && ((v = (m = (p = n.get(d.type)) == null ? void 0 : p.bundles) == null ? void 0 : m[h]) != null && v.includes(u)));
  }, a = t.filter((c) => c.type === "DATA" && s.wires.some((h) => h.from[0] === c.id && o(h.to[0], "in", h.to[1]))).map((c) => c.id), r = e.filter((c) => c.type === "DATA" && s.wires.some((h) => h.to[0] === c.id && o(h.from[0], "out", h.from[1]))).map((c) => c.id);
  if (!(!a.length && !r.length))
    return { ...a.length ? { in: a } : {}, ...r.length ? { out: r } : {} };
}
function jf(s, t) {
  const e = new Map(s.map((n) => [n.type, n]));
  for (const n of t) e.set(xn(n.id), xl(n, e));
  return [...s.filter((n) => !ee(n.type)), ...t.map((n) => xl(n, e))];
}
function Kh(s) {
  if (!ee(s.type)) return s.symbol;
  const t = s.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((n) => n[0]).join("") : t[0] ?? s.symbol).slice(0, 3).toUpperCase();
}
function Hf(s, t, e) {
  var c, h;
  const n = new Set(t.blocks.filter((u) => u.type === s.type).map((u) => u.id));
  if (!n.size) return s;
  const i = (u, d, p) => {
    const m = Q(e, t.blocks.find((v) => v.id === u));
    return (p === "in" ? m == null ? void 0 : m.inputs[d] : m == null ? void 0 : m.outputs[d]) ?? "REAL";
  }, o = {}, a = {};
  for (const u of t.wires)
    n.has(u.to[0]) && !(u.to[1] in s.inputs) && (o[c = u.to[1]] ?? (o[c] = i(u.from[0], u.from[1], "out"))), n.has(u.from[0]) && !(u.from[1] in s.outputs) && (a[h = u.from[1]] ?? (a[h] = i(u.to[0], u.to[1], "in")));
  const r = [...Object.keys(o), ...Object.keys(a)];
  return r.length ? { ...s, inputs: { ...s.inputs, ...o }, outputs: { ...s.outputs, ...a }, stale: r } : s;
}
const oi = "NET_WEBHOOK";
function qh(s = (t) => crypto.getRandomValues(t)) {
  return Array.from(s(new Uint8Array(16)), (t) => t.toString(16).padStart(2, "0")).join("");
}
function Uf(s, t) {
  return `${t.replace(/\/+$/, "")}/api/webhook/${encodeURIComponent(s)}`;
}
function Ff(s, t = qh) {
  for (const e of s) e.type === oi && (e.params = { ...e.params, webhook_id: t() });
}
function Wf(s, t) {
  var i;
  if (!t) return 0;
  const e = new Map(t.blocks.filter((o) => o.type === oi).map((o) => {
    var a;
    return [o.id, (a = o.params) == null ? void 0 : a.webhook_id];
  }));
  let n = 0;
  for (const o of s.blocks) {
    const a = e.get(o.id);
    o.type !== oi || (i = o.params) != null && i.webhook_id || typeof a != "string" || !a || (o.params = { ...o.params, webhook_id: a }, n++);
  }
  return n;
}
function Cn(s) {
  return new Map(s.map((t) => [t.type, t]));
}
class Vf {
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
    const n = ee(t) ? t.slice(En.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), i = /* @__PURE__ */ new Set([...this.plan.blocks.map((a) => a.id), ...e]);
    let o = 1;
    for (; i.has(`${n}${o}`); ) o++;
    return `${n}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, n, i) {
    const o = this.catalog.get(t);
    if (!o) throw new Error(`unknown block type ${t}`);
    const a = o.code ? structuredClone(o.params) : {};
    return t === oi && (a.webhook_id = qh()), { id: this.newId(t, i), type: t, x: e, y: n, params: a };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => {
      const n = Ft(e, Q(this.catalog, e));
      return e.type === Mt ? Wa(t, n) : Va(t, n);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((r) => t.has(r.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let n = 1 / 0, i = 1 / 0, o = -1 / 0, a = -1 / 0;
    for (const r of e) {
      const c = Ft(r, Q(this.catalog, r));
      n = Math.min(n, c.x), i = Math.min(i, c.y), o = Math.max(o, c.x + c.w), a = Math.max(a, c.y + c.h);
    }
    return { x: n, y: i, w: o - n, h: a - i };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const Kf = /^[A-Za-z0-9_]+$/;
function Gh(s, t, e) {
  return Kf.test(e) ? e !== t && s.block(e) ? l("Block id already used") : null : l("Only letters, digits and _");
}
class qf {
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
class Ss {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = l("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((n) => n.id));
    t.plan.blocks = t.plan.blocks.filter((n) => !e.has(n.id)), t.plan.wires = t.plan.wires.filter((n) => !this.wires.some((i) => mn(i, n)));
  }
}
class Qa {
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
class so {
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
function mn(s, t) {
  return s.from[0] === t.from[0] && s.from[1] === t.from[1] && s.to[0] === t.to[0] && s.to[1] === t.to[1];
}
class Gf {
  constructor(t, e) {
    this.cmds = t, this.label = e;
  }
  do(t) {
    for (const e of this.cmds) e.do(t);
  }
  undo(t) {
    for (const e of [...this.cmds].reverse()) e.undo(t);
  }
}
class Jf {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const n = new hu(e);
      this.steps.set(n, e), this.done.push(n);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    var i;
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model);
    const n = (i = this.fixup) == null ? void 0 : i.call(this, this.model);
    n && (n.do(this.model), t = new Gf([t, n], t.label)), e && this.steps.set(t, { label: t.label, d: cu(e, this.model.plan), h: Yc(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
    return this.done.at(-1) instanceof so;
  }
  /** The next redo step is a move of blocks. */
  get canRedoMove() {
    return this.undone.at(-1) instanceof so;
  }
  /** True when there are changes since the last ``markSaved``. */
  get dirty() {
    return this.done.at(-1) !== this.savedAt;
  }
  markSaved() {
    this.savedAt = this.done.at(-1), this.savedRev = this.model.plan.rev, this.flush();
  }
}
const Xf = /^JUMP_(IN|OUT)_(REAL|BOOL|TEXT|DATA)$/, $n = (s) => Xf.test(s), Te = (s) => s.startsWith("JUMP_OUT_"), Vn = (s) => s.startsWith("JUMP_IN_"), kt = (s) => String(s.params.name ?? "").trim();
function Jh(s) {
  return s === "BOOL" || s === "TEXT" || s === "DATA" ? s : "REAL";
}
function Zf(s) {
  const t = s.blocks.filter((n) => Te(n.type)).map(kt), e = s.blocks.filter((n) => $n(n.type)).map(kt);
  return [.../* @__PURE__ */ new Set([...t.sort((n, i) => n.localeCompare(i)), ...e])].filter(Boolean);
}
function tr(s, t) {
  const e = s.blocks.find((i) => i.id === t);
  if (!e || !$n(e.type) || !kt(e)) return [];
  const n = Te(e.type) ? Vn : Te;
  return s.blocks.filter((i) => i.id !== t && n(i.type) && kt(i) === kt(e));
}
function Yf(s) {
  const t = /* @__PURE__ */ new Map();
  for (const e of s.blocks) Te(e.type) && kt(e) && !t.has(kt(e)) && t.set(kt(e), e.id);
  return s.blocks.filter((e) => Vn(e.type) && t.has(kt(e))).map((e) => [t.get(kt(e)), e.id]);
}
function Qf(s, t, e) {
  const n = new Map(s.blocks.map((a) => [a.id, a])), i = /* @__PURE__ */ new Set();
  let o = s.wires.find((a) => a.to[0] === t && a.to[1] === e);
  for (; o; ) {
    const a = n.get(o.from[0]);
    if (!a) return;
    if (!Vn(a.type)) return { block: a, port: o.from[1] };
    if (i.has(a.id) || !kt(a)) return;
    i.add(a.id);
    const c = s.blocks.filter((h) => Te(h.type) && kt(h) === kt(a)).find((h) => s.wires.some((u) => u.to[0] === h.id && u.to[1] === "IN"));
    if (!c) return;
    o = s.wires.find((h) => h.to[0] === c.id && h.to[1] === "IN");
  }
}
function $l(s, t, e, n) {
  const i = new Map(s.blocks.map((c) => [c.id, c])), o = [], a = /* @__PURE__ */ new Set(), r = [[t, e]];
  for (; r.length; ) {
    const [c, h] = r.shift();
    if (!a.has(`${c}.${h}`)) {
      a.add(`${c}.${h}`);
      for (const u of s.wires) {
        if (u.from[0] !== c || u.from[1] !== h) continue;
        const d = i.get(u.to[0]);
        if (!d) continue;
        if (Te(d.type)) {
          for (const m of s.blocks) Vn(m.type) && kt(m) === kt(d) && kt(d) && r.push([m.id, "OUT"]);
          continue;
        }
        const p = n == null ? void 0 : n(d, u.to[1]);
        p ? r.push([d.id, p]) : o.push({ block: d, port: u.to[1] });
      }
    }
  }
  return o;
}
function Xh(s, t, e = /* @__PURE__ */ new Set()) {
  const n = /* @__PURE__ */ new Set([...s.blocks.filter((a) => $n(a.type)).map(kt), ...e]), i = t.toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "") || "mark";
  if (!n.has(i)) return i;
  let o = 2;
  for (; n.has(`${i}_${o}`); ) o++;
  return `${i}_${o}`;
}
const kl = (s, t, e, n) => {
  const i = s.block(t);
  return i && Tt(i, Q(s.catalog, i)).find((o) => o.name === e && o.dir === n);
}, tm = (s, t, e, n) => {
  const i = s.block(t), o = i && Q(s.catalog, i);
  return n === "out" ? o == null ? void 0 : o.outputs[e] : o == null ? void 0 : o.inputs[e];
};
function Sl(s, t, e) {
  if (!t.length) return null;
  const n = [], i = [], o = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map();
  for (const c of s.plan.wires) {
    const h = s.block(c.to[0]);
    h && Te(h.type) && kt(h) && r.set(`${c.from[0]}.${c.from[1]}`, kt(h));
  }
  for (const c of t) {
    const h = Jh(tm(s, c.from[0], c.from[1], "out")), u = `${c.from[0]}.${c.from[1]}`;
    let d = r.get(u);
    if (!d) {
      d = Xh(s.plan, `${c.from[0]}_${c.from[1]}`, a), a.add(d), r.set(u, d);
      const w = kl(s, c.from[0], c.from[1], "out"), y = s.createBlock(`JUMP_OUT_${h}`, 0, 0, o);
      o.add(y.id), y.params = { name: d }, y.x = ((w == null ? void 0 : w.x) ?? 0) + 2 * O, y.y = ((w == null ? void 0 : w.y) ?? Nt) - Nt;
      const b = e(c.from[0]);
      b && (y.sheet = b), n.push(y), i.push({ from: [c.from[0], c.from[1]], to: [y.id, "IN"] });
    }
    const p = kl(s, c.to[0], c.to[1], "in"), m = s.createBlock(`JUMP_IN_${h}`, 0, 0, o);
    o.add(m.id), m.params = { name: d };
    const v = s.catalog.get(m.type);
    m.x = ((p == null ? void 0 : p.x) ?? 0) - (v ? Wt(v).w : 60) - 2 * O, m.y = ((p == null ? void 0 : p.y) ?? Nt) - Nt;
    const f = e(c.to[0]);
    f && (m.sheet = f), n.push(m), i.push({ from: [m.id, "OUT"], to: [c.to[0], c.to[1]], ...c.delay ? { delay: !0 } : {} });
  }
  return new Oe([new Ae(t, []), new Ss(n, i)], l("Replace with jump mark"));
}
function em(s, t) {
  const e = (f) => Dt(s.plan, f), n = s.block(t);
  if (!n || !$n(n.type)) return l("Not a jump mark");
  const i = kt(n), o = Te(n.type) ? n : s.plan.blocks.find((f) => Te(f.type) && kt(f) === i), a = o && s.plan.wires.find((f) => f.to[0] === o.id && f.to[1] === "IN");
  if (!o || !a) return l("The jump mark has no wired source");
  const r = s.block(a.from[0]), c = e(r ?? o), h = s.plan.blocks.filter((f) => Vn(f.type) && kt(f) === i), u = h.filter((f) => e(f) === c), d = Vn(n.type) ? u.filter((f) => f.id === n.id) : u;
  if (!d.length) return l("The targets are on other sheets: move them to the sheet of the source first");
  const p = new Set(d.map((f) => f.id)), m = s.plan.wires.filter((f) => p.has(f.from[0])).map((f) => ({ from: [a.from[0], a.from[1]], to: [f.to[0], f.to[1]], ...f.delay || a.delay ? { delay: !0 } : {} })), v = [...p];
  return h.length === d.length && v.push(o.id), new Oe([new Qa(v), new Ae([], m)], l("Wire jump mark"));
}
function nm(s) {
  const t = /* @__PURE__ */ new Map(), e = te(s), n = (i) => {
    var a;
    const o = Dt(s, i);
    return ((a = e.find((r) => r.id === o)) == null ? void 0 : a.name) || o;
  };
  for (const i of s.blocks) {
    if (!$n(i.type)) continue;
    const o = tr(s, i.id), a = Te(i.type), r = a ? "→" : "←", c = (u) => Dt(s, u) === Dt(s, i);
    let h;
    if (!kt(i)) h = l("no name");
    else if (!o.length) h = l(a ? "→ (unused)" : "← no source!");
    else if (a && o.length > 1) h = l("{arrow} {n} targets", { arrow: r, n: o.length });
    else if (!a && o.length > 1) h = l("← {n} senders", { n: o.length });
    else if (!c(o[0])) h = `${r} ${n(o[0])}`;
    else if (a) h = `${r} ${o[0].id}`;
    else {
      const u = s.wires.find((d) => d.to[0] === o[0].id && d.to[1] === "IN");
      h = `${r} ${u ? u.from[0] : o[0].id}`;
    }
    t.set(i.id, { label: h, ok: !!kt(i) && (a || o.length === 1), targets: o });
  }
  return t;
}
function sm(s, t, e) {
  const n = te(s);
  return tr(s, t).map((i) => {
    var a;
    const o = Dt(s, i);
    return { label: `${((a = n.find((r) => r.id === o)) == null ? void 0 : a.name) || o} / ${i.id}`, plan_id: s.id, sheet: o, block_id: i.id, current: o === e };
  }).sort((i, o) => Number(o.current) - Number(i.current) || i.label.localeCompare(o.label, void 0, { numeric: !0 }));
}
function im(s, t) {
  const e = /* @__PURE__ */ new Set();
  for (const n of t) for (const i of tr(s, n)) e.add(i.id);
  return e;
}
function om(s) {
  let t = 0;
  for (const e of s) t = (t * 31 + e.charCodeAt(0)) % 360;
  return t;
}
/**
 * @license
 * Copyright 2018 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const am = {}, os = ja(class extends Ha {
  constructor() {
    super(...arguments), this.ot = am;
  }
  render(s, t) {
    return t();
  }
  update(s, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((n, i) => n === this.ot[i])) return Ke;
    } else if (this.ot === t) return Ke;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ml = (s, t, e) => {
  const n = /* @__PURE__ */ new Map();
  for (let i = t; i <= e; i++) n.set(s[i], i);
  return n;
}, Vo = ja(class extends Ha {
  constructor(s) {
    if (super(s), s.type !== Ru.CHILD) throw Error("repeat() can only be used in text expressions");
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
    const i = ju(s), { values: o, keys: a } = this.dt(t, e, n);
    if (!Array.isArray(i)) return this.ut = a, o;
    const r = this.ut ?? (this.ut = []), c = [];
    let h, u, d = 0, p = i.length - 1, m = 0, v = o.length - 1;
    for (; d <= p && m <= v; ) if (i[d] === null) d++;
    else if (i[p] === null) p--;
    else if (r[d] === a[m]) c[m] = Pn(i[d], o[m]), d++, m++;
    else if (r[p] === a[v]) c[v] = Pn(i[p], o[v]), p--, v--;
    else if (r[d] === a[v]) c[v] = Pn(i[d], o[v]), Is(s, c[v + 1], i[d]), d++, v--;
    else if (r[p] === a[m]) c[m] = Pn(i[p], o[m]), Is(s, i[d], i[p]), p--, m++;
    else if (h === void 0 && (h = Ml(a, m, v), u = Ml(r, d, p)), h.has(r[d])) if (h.has(r[p])) {
      const f = u.get(a[m]), w = f !== void 0 ? i[f] : null;
      if (w === null) {
        const y = Is(s, i[d]);
        Pn(y, o[m]), c[m] = y;
      } else c[m] = Pn(w, o[m]), Is(s, i[d], w), i[f] = null;
      m++;
    } else Do(i[p]), p--;
    else Do(i[d]), d++;
    for (; m <= v; ) {
      const f = Is(s, c[v + 1]);
      Pn(f, o[m]), c[m++] = f;
    }
    for (; d <= p; ) {
      const f = i[d++];
      f !== null && Do(f);
    }
    return this.ut = a, oh(s, c), Ke;
  }
});
function Zh(s, t, e, n, i = 1, o = vo(s)) {
  if (!o) return "";
  const a = t - fn * i / 2, r = e - ys * i / 2;
  return D`<g class="glyph" transform="translate(${a} ${r}) scale(${i})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${n}">
    ${o.axes ? D`<path class="axes" d=${ap} stroke="currentColor" stroke-width=${0.9 / i} opacity="0.45"></path>` : ""}
    ${o.thin ? D`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / i} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${n} stroke-width=${1.6 / Math.sqrt(i)}></path>
  </g>`;
}
function rm(s, t = 26) {
  if (!vo(s)) return "";
  const e = t * ys / fn;
  return D`<svg width=${t} height=${e} viewBox="-1 -1 ${fn + 2} ${ys + 2}" aria-hidden="true">
    ${Zh(s, fn / 2, ys / 2, "currentColor")}</svg>`;
}
function Hi(s, t) {
  if (s.x0 === s.x1) return null;
  let e = s.y0 + (t - s.x0) * (s.y1 - s.y0) / (s.x1 - s.x0);
  return s.clamp && (e = Math.min(Math.max(e, Math.min(s.y0, s.y1)), Math.max(s.y0, s.y1))), e;
}
function lm(s, t) {
  let e = Math.min(s.x0, s.x1), n = Math.max(s.x0, s.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), n = Math.max(n, t));
  const i = n - e || Math.abs(e) || 1, o = e - i * 0.25, a = n + i * 0.25, r = [o, a, s.x0, s.x1].map((d) => Hi(s, d)).filter((d) => d !== null);
  let c = Math.min(...r, s.y0, s.y1), h = Math.max(...r, s.y0, s.y1);
  const u = h - c || Math.abs(c) || 1;
  return c -= u * 0.1, h += u * 0.1, { xmin: o, xmax: a, ymin: c, ymax: h };
}
function ai(s, t, e = 5) {
  const n = (t - s) / e;
  if (!(n > 0) || !Number.isFinite(n)) return [s];
  const i = 10 ** Math.floor(Math.log10(n)), o = [1, 2, 2.5, 5, 10].map((r) => r * i).find((r) => r >= n), a = [];
  for (let r = Math.ceil(s / o) * o; r <= t + o * 1e-9; r += o) a.push(Math.round(r / o) * o);
  return a;
}
const io = 2, ri = 20;
function er(s) {
  return s.replace(/\n/g, ";").split(";").map((t) => t.trim()).filter(Boolean).map((t) => {
    const e = t.indexOf(":");
    return e < 0 ? { x: t, y: "" } : { x: t.slice(0, e).trim(), y: t.slice(e + 1).trim() };
  });
}
function Yh(s) {
  return s.map((t) => `${t.x.trim()}:${t.y.trim()}`).join("; ");
}
function cn(s) {
  return Qt(s);
}
function Rn(s) {
  const t = /* @__PURE__ */ new Map();
  s.forEach((r, c) => {
    cn(r.x) === null ? t.set(c, "x") : cn(r.y) === null && t.set(c, "y");
  });
  const e = /* @__PURE__ */ new Map();
  s.forEach((r, c) => {
    const h = cn(r.x);
    h === null || t.has(c) || (e.has(h) ? (t.set(c, "dup"), t.has(e.get(h)) || t.set(e.get(h), "dup")) : e.set(h, c));
  });
  let n = null;
  s.length < io ? n = l("At least {n} points", { n: io }) : s.length > ri ? n = l("At most {n} points", { n: ri }) : [...t.values()].some((r) => r === "x" || r === "y") ? n = l("Not a number") : t.size && (n = l("Each x value only once"));
  const i = s.map((r) => ({ x: cn(r.x) ?? NaN, y: cn(r.y) ?? NaN })), o = i.some((r, c) => c > 0 && r.x < i[c - 1].x);
  return { points: n ? null : [...i].sort((r, c) => r.x - c.x), problems: t, error: n, unsorted: o };
}
function Ln(s) {
  const t = (e) => cn(e.x) ?? 1 / 0;
  return s.map((e, n) => ({ r: e, i: n })).sort((e, n) => t(e.r) - t(n.r) || e.i - n.i).map((e) => e.r);
}
function Qh(s, t) {
  const e = er(s), n = Rn(e);
  if (n.error) return { ok: !1, error: n.error };
  const i = n.unsorted ? Yh(Ln(e)) : s.trim();
  return { ok: !0, value: i === t ? void 0 : i };
}
function li(s, t, e = !1) {
  const n = s.length;
  if (!e && t <= s[0].x) return s[0].y;
  if (!e && t >= s[n - 1].x) return s[n - 1].y;
  let i = 1;
  for (; i < n - 1 && t > s[i].x; ) i++;
  const o = s[i - 1], a = s[i];
  return o.y + (a.y - o.y) * (t - o.x) / (a.x - o.x);
}
function _l(s, t = !1, e) {
  let n = Math.min(...s.map((p) => p.x)), i = Math.max(...s.map((p) => p.x));
  e !== void 0 && Number.isFinite(e) && (n = Math.min(n, e), i = Math.max(i, e));
  const o = i - n || Math.abs(n) || 1, a = n - o * 0.08, r = i + o * 0.08, c = [...s.map((p) => p.y), li(s, a, t), li(s, r, t)];
  let h = Math.min(...c), u = Math.max(...c);
  const d = u - h || Math.abs(h) || 1;
  return h -= d * 0.1, u += d * 0.1, { xmin: a, xmax: r, ymin: h, ymax: u };
}
function El(s, t, e) {
  const n = ai(s, t, e);
  return n.length > 1 ? n[1] - n[0] : Math.abs(t - s) / e || 1;
}
function cm(s, t, e) {
  return {
    x: t.left + (e.x - s.xmin) / (s.xmax - s.xmin) * (t.w - t.left - t.right),
    y: t.top + (1 - (e.y - s.ymin) / (s.ymax - s.ymin)) * (t.h - t.top - t.bottom)
  };
}
function Al(s, t, e, n) {
  return {
    x: s.xmin + (e - t.left) / (t.w - t.left - t.right) * (s.xmax - s.xmin),
    y: s.ymin + (1 - (n - t.top) / (t.h - t.top - t.bottom)) * (s.ymax - s.ymin)
  };
}
function ki(s) {
  return { x: El(s.xmin, s.xmax, 6) / 5, y: El(s.ymin, s.ymax, 5) / 5 };
}
function dn(s, t) {
  if (!(t > 0)) return s;
  const e = Math.max(0, -Math.floor(Math.log10(t)) + 1);
  return Number((Math.round(s / t) * t).toFixed(Math.min(e, 10)));
}
function Ol(s, t, e, n, i) {
  var u, d;
  const o = i ? n.x : n.x / 100, a = i ? n.y : n.y / 100;
  let r = dn(e.x, o);
  const c = (u = s[t - 1]) == null ? void 0 : u.x, h = (d = s[t + 1]) == null ? void 0 : d.x;
  return c !== void 0 && r <= c && (r = dn(c + o, o)), h !== void 0 && r >= h && (r = dn(h - o, o)), (c !== void 0 && r <= c || h !== void 0 && r >= h) && (r = s[t].x), { x: r, y: dn(e.y, a) };
}
function Tl(s, t, e) {
  return s.map((n, i) => i === t ? { x: vt(e.x), y: vt(e.y) } : n);
}
function hm(s, t = { x: 1, y: 1 }) {
  if (s.length >= ri) return null;
  const n = Rn(s).points;
  if (!n) {
    const r = s.map((h) => cn(h.x)).filter((h) => h !== null), c = r.length ? Math.max(...r) + 1 : 0;
    return [...s, { x: vt(c), y: s.length && s[s.length - 1].y || "0" }];
  }
  let i = 1;
  for (let r = 2; r < n.length; r++) n[r].x - n[r - 1].x > n[i].x - n[i - 1].x && (i = r);
  const o = dn((n[i].x + n[i - 1].x) / 2, t.x / 100), a = dn(li(n, o), t.y / 100);
  return Ln([...s, { x: vt(o), y: vt(a) }]);
}
function dm(s, t) {
  return s.length >= ri || s.some((e) => cn(e.x) === t.x) ? null : Ln([...s, { x: vt(t.x), y: vt(t.y) }]);
}
function Pl(s, t) {
  return s.length <= io ? s : s.filter((e, n) => n !== t);
}
function um(s) {
  const t = Rn(er(s)).points;
  if (!t) return null;
  const e = t[0].x, n = t[t.length - 1].x, i = t.map((u) => u.y), o = Math.min(...i), a = Math.max(...i), r = (u) => 4 + (u - e) / (n - e) * 18, c = (u) => a === o ? 8 : 13 - (u - o) / (a - o) * 10, h = (u) => Math.round(u * 10) / 10;
  return t.map((u, d) => `${d ? "L" : "M"}${h(r(u.x))} ${h(c(u.y))}`).join("");
}
const td = "COLOR", ci = "RGBWW", nr = ["R", "G", "B"], pm = { R: "RO", G: "GO", B: "BO" }, fm = 255, mm = [207, 227, 255], gm = [255, 217, 160];
function ym(s) {
  const [t, e, n, i, o, a] = s, r = [t, e, n].map((c, h) => Math.min(255, c + i * mm[h] / 255 + o * gm[h] / 255) * (a / 100));
  return hi(r);
}
const tn = {
  type: td,
  channels: nr,
  outputs: pm,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (s) => hi(s),
  label: (s) => hi(s)
}, bm = {
  type: ci,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: ym,
  label: (s) => `${s[5]} %`
}, vm = { [td]: tn, [ci]: bm };
function gn(s) {
  return vm[s];
}
function wm(s) {
  return Kn(s, 255);
}
function Kn(s, t) {
  return typeof s != "number" || Number.isNaN(s) ? null : Math.round(Math.min(t, Math.max(0, s)));
}
function fi(s, t = tn) {
  return t.max[s] ?? 255;
}
function hi(s) {
  return `#${s.map((t) => (wm(t) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function sr(s) {
  let t = s.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(t) && (t = t.replace(/./g, (e) => e + e)), /^[0-9a-f]{6}$/i.test(t) ? [0, 2, 4].map((e) => parseInt(t.slice(e, e + 2), 16)) : null;
}
function xm(s, t, e = /* @__PURE__ */ new Set(), n = tn) {
  return n.channels.map((i) => {
    if (e.has(i)) return null;
    const o = i in s.params ? s.params[i] : (t == null ? void 0 : t.input_defaults[i]) ?? n.defaults[i];
    return Kn(o, fi(i, n));
  });
}
function $m(s, t = tn) {
  return t.channels.map((e) => Kn(s(t.outputs[e]), fi(e, t)));
}
function ed(s, t) {
  return s.length === t.channels.length && s.every((e) => e !== null);
}
function xo(s, t = tn) {
  return ed(s, t) ? t.swatch(s) : null;
}
function ir(s, t = tn) {
  return ed(s, t) ? t.label(s) : null;
}
function nd(s) {
  const t = s.slice(0, 3);
  return t.length === 3 && t.every((e) => e !== null) ? hi(t) : null;
}
function sd(s) {
  const t = sr(s);
  if (!t) return "#000";
  const [e, n, i] = t;
  return 0.299 * e + 0.587 * n + 0.114 * i > 150 ? "#000" : "#fff";
}
function id(s) {
  const { h: t } = Wt(s), e = Ua(s), n = Math.round(fn * e.scale), i = Math.min(n, t - pe - 12);
  return { x: Math.round(e.x - n / 2), y: Math.round(e.y - i / 2), w: n, h: i };
}
function km(s, t = fm, e = 255) {
  const n = typeof s == "string" ? s.trim() : "";
  if (!n) return Kn(t, e);
  const i = Qt(n);
  return i === null ? null : Kn(i, e);
}
function Sm(s, t, e = {}, n = {}, i = tn) {
  return i.channels.map((o) => {
    const a = fi(o, i);
    if (t.has(o)) return Kn(e[o], a);
    const r = n[o];
    return km(s[o], typeof r == "number" ? r : i.defaults[o], a);
  });
}
function or(s, t, e, n, i = tn) {
  if (t.has(e)) return s;
  const o = Kn(n, fi(e, i));
  return o === null ? s : { ...s, [e]: String(o) };
}
function Mm(s, t, e, n, i = tn) {
  if (t.has(e)) return s;
  const o = Qt(n);
  return o === null ? { ...s, [e]: n } : or(s, t, e, o, i);
}
function Cl(s, t, e) {
  const n = sr(e);
  if (!n) return null;
  let i = s;
  return nr.forEach((o, a) => i = or(i, t, o, n[a])), i;
}
const Xt = 8, qn = 3.5;
function _m(s, t) {
  const e = um(String(s.params.POINTS ?? t.params.POINTS ?? ""));
  return e ? { axes: !0, main: e } : void 0;
}
function od(s) {
  return `M0 ${pe}V${Xt}a${Xt} ${Xt} 0 0 1 ${Xt} -${Xt}H${s - Xt}a${Xt} ${Xt} 0 0 1 ${Xt} ${Xt}V${pe}Z`;
}
function Em(s, t, e) {
  const n = e - dh + 2, i = (o, a, r, c) => D`
    <g class="vbtn" data-inputs=${a} transform="translate(${o} ${n})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${r ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return D`${t < s.max ? i(5, t + 1, !0, l("Add input (max. {n})", { n: s.max })) : ""}${t > s.min ? i(t < s.max ? 19 : 5, t - 1, !1, l("Remove last input")) : ""}`;
}
function ad(s, t, e, n = !1, i = 0, o = 0, a = t) {
  const r = i + s.x, c = o + s.y;
  return D`<g class="swatch ${t ? "" : n ? "invalid" : "unknown"}">
    <title>${e}</title>
    <rect x=${r} y=${c} width=${s.w} height=${s.h} rx="4" style=${t ? `fill:${t}` : ""}></rect>
    ${t ? D`<text x=${r + s.w / 2} y=${c + s.h - 4} style="fill:${sd(t)}">${a ?? t}</text>` : n ? D`<path d="M${r + 4} ${c + 4}L${r + s.w - 4} ${c + s.h - 4}M${r + s.w - 4} ${c + 4}L${r + 4} ${c + s.h - 4}"></path>` : D`<text class="q" x=${r + s.w / 2} y=${c + s.h / 2 + 4}>?</text>`}
  </g>`;
}
function Am(s, t) {
  return t.type !== ci ? l("Color {hex}", { hex: xo(s, t) ?? "" }) : l("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: nd(s) ?? "",
    cw: s[3] ?? "",
    ww: s[4] ?? "",
    bri: s[5] ?? ""
  });
}
function Om(s, t, e, n) {
  const i = new Set(n.channels.filter((c) => !e.has(c))), o = xm(s, t, i, n), a = xo(o, n), r = a ? Am(o, n) : l("Color from wired inputs (shown online)");
  return ad(id(t), a, r, !1, 0, 0, ir(o, n));
}
function Tm(s, t) {
  const { w: e, h: n } = bh(s.params, s.comment), i = ph(s.params), o = s.comment ? gh(s.comment, e, i) : [l("Note – double-click to edit")], a = fh(i), r = mh(i);
  return D`
    <g class="block note ${t ? "selected" : ""} ${s.comment ? "" : "empty-note"}" data-id=${s.id} transform="translate(${s.x} ${s.y})">
      ${t ? D`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${n + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${n} rx="4"></rect>
      <text class="note-text" style=${i === 12 ? "" : `font-size:${i}px;font-weight:${i >= 16 ? 600 : 400}`}>${o.map((c, h) => D`<tspan x="10" y=${r + h * a}>${c}</tspan>`)}</text>
    </g>`;
}
function rd(s, t, e) {
  const { w: n, h: i } = e ?? bs(s.params), o = (s.comment ?? "").split(/\r?\n/)[0].trim();
  return D`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${s.id} data-type=${Mt}
       transform="translate(${s.x} ${s.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${n} height=${i} rx="10"></rect>
      <rect class="frame-hit" width=${n} height=${i} rx="10"></rect>
      <rect class="frame-title-hit" width=${n} height=${uh} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${ld(s.id, 10, 10, !1)}
      ${t ? D`<g class="frame-grip" data-frameresize=${s.id}><title>${l("Drag: resize")}</title>
            <rect x=${n - 14} y=${i - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${n - 10} ${i - 2} L${n - 2} ${i - 10} M${n - 5} ${i - 2} L${n - 2} ${i - 5}"></path></g>` : ""}
    </g>`;
}
function ld(s, t, e, n) {
  return D`<g class="collapse-btn" data-collapse=${s} transform="translate(${t} ${e})">
    <title>${l(n ? "Expand area" : "Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${n ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function Pm(s, t, e) {
  const n = t.box, { w: i, h: o } = n, a = t.symbol || l("Area"), r = (c) => {
    var p;
    const h = (c.dir === "in" ? t.inputs : t.outputs)[c.name], u = ((p = n.labels) == null ? void 0 : p[c.name]) ?? c.name, d = c.dir === "out";
    return D`
      <g class="port ${c.dir} ${h}" data-port=${c.name} data-dir=${c.dir}>
        <title>${u} (${h})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${qn}></circle>
        <text x=${d ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${d ? "end" : "start"}>${u}</text>
      </g>`;
  };
  return D`
    <g class="block area ${e ? "selected" : ""}" data-id=${s.id} data-type=${Mt} transform="translate(${s.x} ${s.y})">
      <title>${a} – ${l("collapsed area, double-click: edit")}</title>
      ${n.area ? D`<rect class="area-rest" width=${n.area.w} height=${n.area.h} rx="10"></rect>` : ""}
      ${e ? D`<rect class="halo" x="-4" y="-4" width=${i + 8} height=${o + 8} rx=${Xt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${i} height=${o} rx=${Xt}></rect>
      <rect class="body area-body" width=${i} height=${o} rx=${Xt}></rect>
      <path class="header" d=${od(i)} fill=${t.color}></path>
      <text class="symbol" x=${i / 2 + 8} y="14.5">${a}</text>
      ${ld(s.id, 2, 2, !0)}
      ${n.ports.map(r)}
    </g>`;
}
function Cm(s, t, e, n) {
  const { w: i, h: o } = Wt(t, s.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = 16, h = a ? i - c - 4 : 4, u = `M${h} ${r - 9} L${h + c} ${r} L${h} ${r + 9} Z`, d = a ? `M0 ${r} H${h}` : `M${h + c} ${r} H${i}`, p = `M${h} ${r - 11} V${r + 11}`, [m, v] = Object.entries(a ? t.inputs : t.outputs)[0], f = a ? 0 : i, w = String(s.params.name ?? "") || "?";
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
      <text class="ref-name" x=${a ? 0 : i} y=${r - 12} style="text-anchor:${a ? "start" : "end"}">${w}</text>
      ${n ? D`<g class="ref-jump ${n.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : i} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${n.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${v}" data-port=${m} data-dir=${a ? "in" : "out"}>
        <title>${m} (${v})</title>
        <circle class="hit" cx=${f} cy=${r} r="8"></circle>
        <circle class="dot" cx=${f} cy=${r} r=${qn}></circle>
      </g>
    </g>`;
}
function Nm(s, t, e, n) {
  const { w: i, h: o } = Wt(t, s.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = String(s.params.name ?? "").trim(), h = c ? `hsl(${om(c)} 55% 45%)` : t.color, u = 8, d = i - 8, p = 9, m = a ? `M${u} ${r - p} H${d - 8} L${d} ${r} L${d - 8} ${r + p} H${u} Z` : `M${u} ${r - p} H${d} V${r + p} H${u} L${u + 8} ${r} Z`, v = a ? `M0 ${r} H${u}` : `M${d} ${r} H${i}`, [f, w] = Object.entries(a ? t.inputs : t.outputs)[0], y = a ? 0 : i, b = c.length > 9 ? `${c.slice(0, 8)}…` : c || "?";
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
      <g class="port ${a ? "in" : "out"} ${w}" data-port=${f} data-dir=${a ? "in" : "out"}>
        <title>${f} (${w})</title>
        <circle class="hit" cx=${y} cy=${r} r="8"></circle>
        <circle class="dot" cx=${y} cy=${r} r=${qn}></circle>
      </g>
    </g>`;
}
function Nl(s, t, e) {
  const n = qn * 1.8;
  return e ? D`<rect class="dot" x=${s - n / 2} y=${t - n / 2} width=${n} height=${n} rx="1.5"></rect>` : D`<circle class="dot" cx=${s} cy=${t} r=${qn}></circle>`;
}
function zl(s, t, e, n = /* @__PURE__ */ new Set(), i) {
  var x;
  if (s.type === qe) return Tm(s, e);
  if (s.type === Mt) return rd(s, e);
  if ((t == null ? void 0 : t.category) === "ref") return Cm(s, t, e, i);
  if ((t == null ? void 0 : t.category) === "jump") return Nm(s, t, e, i);
  if ((x = t == null ? void 0 : t.box) != null && x.collapsed) return Pm(s, t, e);
  const { w: o, h: a } = Wt(t, s.params), r = (t == null ? void 0 : t.color) ?? "#9e9e9e", c = Object.entries(le(t, s.params)), h = Object.entries((t == null ? void 0 : t.outputs) ?? {}), u = new Set(s.neg ?? []), d = Wh(s, t), p = Vh(t), m = d ? l(p ? "no action" : "no entity") : vh(s), v = l(p ? "No action set yet – double-click to set one" : "No entity chosen yet – double-click to pick one"), f = t ? `${t.title} (${s.type})
${t.desc}${d ? `
${v}` : ""}` : l("Unknown type {type}", { type: s.type }), w = (k) => pe + k * Nt + Nt / 2, y = wh(s.comment), b = a + (m ? 26 : 13);
  return D`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${d ? "noentity" : ""}" data-id=${s.id} data-type=${s.type}
       transform="translate(${s.x} ${s.y})">
      <title>${f}</title>
      ${e ? D`<rect class="halo" x="-4" y="-4" width=${o + 8} height=${a + 8} rx=${Xt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${o} height=${a} rx=${Xt}></rect>
      <rect class="body" width=${o} height=${a} rx=${Xt}></rect>
      <path class="header" d=${od(o)} fill=${r}></path>
      <text class="symbol" x=${o / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? s.type}</text>
      ${t && gn(s.type) ? Om(s, t, n, gn(s.type)) : ""}
      ${t && !gn(s.type) ? (() => {
    const k = Ua(t);
    return Zh(s.type, k.x, k.y, r, k.scale, s.type === "INTERP" ? _m(s, t) : void 0);
  })() : ""}
      <text class="id" x="2" y="-5">${s.id}</text>
      ${t != null && t.variadic ? Em(t.variadic, Zi(t, s.params), a) : ""}
      ${m ? D`<text class="sub" x=${o / 2} y=${a + 13}>${m}</text>` : ""}
      ${y.length ? D`<text class="comment" x=${o / 2} y=${b}>${y.map(
    (k, M) => D`<tspan x=${o / 2} dy=${M ? 12 : 0}>${k}</tspan>`
  )}</text>` : ""}
      ${Ya(s, t, n).map(
    (k) => D`<g class="const ${k.type} ${k.explicit ? "explicit" : ""}" data-const=${k.name}>
            <title>${l("Constant {name} = {value}", { name: Yt(t, k.name), value: k.full })}${k.explicit ? "" : ` (${l("default")})`}
${k.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${k.x} y=${k.y} width=${k.w} height=${k.h} rx="4"></rect>
            <text x=${k.x + k.w - 3} y=${k.y + 10.5} text-anchor="end">${k.text}</text>
          </g>`
  )}
      ${c.map(
    ([k, M], _) => {
      var N, $;
      return D`
          <g class="port in ${M} ${ll(t, "in", k)} ${(N = t == null ? void 0 : t.stale) != null && N.includes(k) ? "stale" : ""}" data-port=${k} data-dir="in">
            <title>${($ = t == null ? void 0 : t.stale) != null && $.includes(k) ? `${k}: ${l("no longer in the block type – remove the wire")}` : `${nl(t, k, hn(t, "in", k) ? l("DATA bundle") : M)}${M === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${w(_)} r="8"></circle>
            ${u.has(k) ? D`<circle class="neg" cx=${-qn - 1} cy=${w(_)} r=${qn + 0.5}></circle>` : Nl(0, w(_), hn(t, "in", k))}
            <text x="8" y=${w(_) + 3.5}>${Yt(t, k)}</text>
          </g>`;
    }
  )}
      ${h.map(
    ([k, M], _) => {
      var N, $;
      return D`
          <g class="port out ${M} ${ll(t, "out", k)} ${(N = t == null ? void 0 : t.stale) != null && N.includes(k) ? "stale" : ""}" data-port=${k} data-dir="out">
            <title>${($ = t == null ? void 0 : t.stale) != null && $.includes(k) ? `${k}: ${l("no longer in the block type – remove the wire")}` : nl(t, k, hn(t, "out", k) ? l("DATA bundle") : M)}</title>
            <circle class="hit" cx=${o} cy=${w(_)} r="8"></circle>
            ${Nl(o, w(_), hn(t, "out", k))}
            <text x=${o - 8} y=${w(_) + 3.5} text-anchor="end">${Yt(t, k)}</text>
          </g>`;
    }
  )}
    </g>`;
}
class zm {
  constructor() {
    this.last = null, this.paths = /* @__PURE__ */ new WeakMap();
  }
  of(t) {
    var r;
    if (((r = this.last) == null ? void 0 : r.layout) === t) return this.last.geo;
    const e = Ah(t.lines), n = t.lines.map((c, h) => ({ l: c, d: Pp(c.pts, e[h]), gap: Cp(c.pts, e[h]) })).filter((c) => c.d), i = new Set(t.junctions.map((c) => `${c.x},${c.y}`)), a = { paths: t.lines.map((c, h) => {
      const u = `${JSON.stringify(e[h])}|${c.pts.filter((m) => i.has(`${m.x},${m.y}`)).map((m) => `${m.x},${m.y}`).join(";")}`, d = this.paths.get(c.pts);
      if (d && d.sig === u) return d.d;
      const p = Oh(c.pts, void 0, e[h], void 0, i);
      return this.paths.set(c.pts, { sig: u, d: p }), p;
    }), bridges: n, gap: n.map((c) => c.gap).join("") };
    return this.last = { layout: t, geo: a }, a;
  }
}
const Bm = 8;
function cd(s, t, e) {
  var n;
  return (n = Object.entries(le(s, t)).find(([, i]) => Za(e, i))) == null ? void 0 : n[0];
}
function Dm(s, t, e) {
  const n = e.trim().toLowerCase(), i = (o) => !n || o.type.toLowerCase().startsWith(n) || o.symbol.toLowerCase() === n ? 0 : o.title.toLowerCase().startsWith(n) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(n) ? 2 : 3;
  return s.filter((o) => o.type !== qe && o.type !== Mt && cd(o, o.params, t) !== void 0).map((o, a) => ({ e: o, r: i(o), i: a })).filter((o) => o.r < 3).sort((o, a) => o.r - a.r || o.i - a.i).slice(0, Bm).map((o) => o.e);
}
function Rm(s, t, e, n, i, o) {
  const a = Tt({ ...s, x: 0, y: 0 }, t).find((u) => u.dir === "in" && u.name === e), r = Math.ceil((n.x + 3 * O) / O) * O;
  let c = n.y - a.y;
  const h = (u) => !o.some((d) => r < d.x + d.w + ut && d.x < r + i.w + ut && u < d.y + d.h + 2 * ut && d.y < u + i.h + 2 * ut);
  for (let u = 0; u < 50 && !h(c); u++) c += O;
  return { x: r, y: c };
}
const Lm = 250, Im = 30;
class jm {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (a) => t.deltaMode === 1 ? a * Im : t.deltaMode === 2 ? a * 400 : a, n = e(t.deltaX), i = e(t.deltaY), o = t.timeStamp - this.last > Lm;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: i } : t.shiftKey ? { kind: "pan", dx: -(n || i), dy: 0 } : (o && (this.mouse = Hm(t)), this.mouse ? { kind: "zoom", dy: i } : { kind: "pan", dx: -n, dy: -i });
  }
}
function Hm(s) {
  if (s.deltaMode !== 0) return !0;
  if (s.deltaX !== 0) return !1;
  const t = s.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(s.deltaY) && Math.abs(s.deltaY) >= 50;
}
const va = "BLINDS", di = 8, hd = /^[A-Za-z][A-Za-z0-9]{0,19}$/, kn = (s) => s !== null && typeof s == "object" && !Array.isArray(s);
function oo(s) {
  const t = s.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = Yn(t);
  if (!e.ok || !Array.isArray(e.value)) return { ok: !1 };
  const n = [];
  for (const i of e.value) {
    if (!kn(i)) return { ok: !1 };
    const o = {
      name: typeof i.name == "string" ? i.name : "",
      window: typeof i.window == "number" ? i.window : 0,
      door: i.door === !0
    };
    kn(i.override) && Object.keys(i.override).length && (o.override = i.override), n.push(o);
  }
  return { ok: !0, rows: n };
}
function Um(s) {
  return s.map((t) => {
    const e = { name: t.name, window: t.window, door: t.door };
    return t.override && Object.keys(t.override).length && (e.override = t.override), e;
  });
}
function dd(s) {
  if (!s.length) return [l("At least one blind is needed.")];
  const t = [];
  s.length > di && t.push(l("At most {n} blinds.", { n: di }));
  const e = /* @__PURE__ */ new Set();
  return s.forEach((n, i) => {
    const o = i + 1;
    hd.test(n.name) ? e.has(n.name) ? t.push(l("Blind {n}: the name {name} is used twice.", { n: o, name: n.name })) : e.add(n.name) : t.push(l("Blind {n}: name with letters and digits, starting with a letter (up to 20).", { n: o })), (!Number.isInteger(n.window) || n.window < 0) && t.push(l("Blind {n}: window must be a whole number from 0.", { n: o }));
  }), t;
}
function Fm(s) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  return s.forEach((n, i) => {
    (!hd.test(n.name) || e.has(n.name)) && t.add(i), e.add(n.name);
  }), t;
}
function Wm(s) {
  if (s.length >= di) return s;
  const t = new Set(s.map((n) => n.name));
  let e = "blind";
  for (let n = 2; t.has(e); n++) e = `blind${n}`;
  return [...s, { name: e, window: 1, door: !1 }];
}
function Vm(s, t) {
  return s.length > 1 ? s.filter((e, n) => n !== t) : s;
}
function Bl(s, t, e) {
  const n = t + e;
  if (t < 0 || t >= s.length || n < 0 || n >= s.length) return s;
  const i = [...s];
  return [i[t], i[n]] = [i[n], i[t]], i;
}
function Si(s, t, e) {
  return s.map((n, i) => {
    if (i !== t) return n;
    const o = { ...n, ...e };
    return (!o.override || !Object.keys(o.override).length) && delete o.override, o;
  });
}
function Km(s) {
  const t = s.trim();
  if (!t) return { ok: !0, value: void 0 };
  const e = Yn(t);
  return e.ok && kn(e.value) ? { ok: !0, value: Object.keys(e.value).length ? e.value : void 0 } : { ok: !1 };
}
function qm(s) {
  const t = s.trim();
  return /^\d+$/.test(t) ? Number(t) : NaN;
}
const ui = 8, Dl = 720;
function ud(s) {
  const t = s.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = Yn(t);
  if (!e.ok || !Array.isArray(e.value)) return { ok: !1 };
  const n = [];
  for (const i of e.value) {
    if (!kn(i)) return { ok: !1 };
    n.push({
      name: typeof i.name == "string" ? i.name : "",
      max_h: typeof i.max_h == "number" ? i.max_h : 0,
      set: kn(i.set) ? i.set : {}
    });
  }
  return { ok: !0, rows: n };
}
function Gm(s) {
  return s.map((t) => ({ name: t.name, max_h: t.max_h, set: t.set }));
}
function pd(s, t, e) {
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
function fd(s, t) {
  const e = [];
  s.length > ui && e.push(l("At most {n} profiles.", { n: ui }));
  const n = /* @__PURE__ */ new Set();
  return s.forEach((i, o) => {
    const a = o + 1;
    !i.name.trim() || i.name.length > 30 ? e.push(l("Profile {n}: a name of 1 to 30 characters.", { n: a })) : n.has(i.name) ? e.push(l("Profile {n}: the name {name} is used twice.", { n: a, name: i.name })) : n.add(i.name), (!Number.isFinite(i.max_h) || i.max_h < 0 || i.max_h > Dl) && e.push(l("Profile {n}: max_h from 0 to {max} hours (0 = unlimited).", { n: a, max: Dl }));
    for (const [r, c] of Object.entries(i.set)) {
      const h = pd(t, r, c);
      h && e.push(l("Profile {n}: {problem}", { n: a, problem: h }));
    }
  }), e;
}
function Jm(s) {
  if (s.length >= ui) return s;
  const t = new Set(s.map((n) => n.name));
  let e = "profile1";
  for (let n = 2; t.has(e); n++) e = `profile${n}`;
  return [...s, { name: e, max_h: 0, set: {} }];
}
function Xm(s, t) {
  return s.filter((e, n) => n !== t);
}
function Rl(s, t, e) {
  const n = t + e;
  if (t < 0 || t >= s.length || n < 0 || n >= s.length) return s;
  const i = [...s];
  return [i[t], i[n]] = [i[n], i[t]], i;
}
function Hs(s, t, e) {
  return s.map((n, i) => i === t ? { ...n, ...e } : n);
}
function Zm(s, t) {
  var o;
  const n = Object.keys((t == null ? void 0 : t.fields) ?? {}).find((a) => !(a in s.set)) ?? "";
  if (!n) return s;
  const i = (o = t == null ? void 0 : t.fields[n]) == null ? void 0 : o.default;
  return { ...s, set: { ...s.set, [n]: i ?? 0 } };
}
function Ym(s, t) {
  const e = { ...s.set };
  return delete e[t], { ...s, set: e };
}
function Qm(s, t, e) {
  const n = e.key ?? t;
  if (n !== t && n in s.set) return s;
  const i = {};
  for (const [o, a] of Object.entries(s.set))
    o === t ? i[n] = e.value !== void 0 ? e.value : a : i[o] = a;
  return { ...s, set: i };
}
function tg(s, t, e) {
  var a;
  const n = s == null ? void 0 : s.fields[t], i = e.trim();
  if ((a = n == null ? void 0 : n.options) != null && a.length || typeof (n == null ? void 0 : n.default) == "string") return { ok: !0, value: e };
  if (i === "true" || i === "false") return { ok: !0, value: i === "true" };
  if (i === "null" || i === "") return { ok: !0, value: null };
  const o = Number(i);
  return Number.isFinite(o) ? { ok: !0, value: o } : { ok: !1 };
}
const ao = [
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
function md(s) {
  const t = s.trim();
  if (!t) return { ok: !0, rows: [] };
  const e = Yn(t);
  if (!e.ok || !kn(e.value)) return { ok: !1 };
  const n = [];
  for (const [i, o] of Object.entries(e.value)) {
    if (typeof o != "string") return { ok: !1 };
    n.push({ key: i, value: o });
  }
  return { ok: !0, rows: n };
}
function eg(s) {
  return Object.fromEntries(s.map((t) => [t.key, t.value]));
}
function gd(s) {
  const t = [], e = /* @__PURE__ */ new Set();
  for (const n of s)
    ao.includes(n.key) ? e.has(n.key) && t.push(l("The text key {key} is used twice.", { key: n.key })) : t.push(l("Unknown text key {key}.", { key: n.key || "?" })), e.add(n.key);
  return t;
}
function ng(s) {
  const t = new Set(s.map((e) => e.key));
  return [...s, { key: ao.find((e) => !t.has(e)) ?? "", value: "" }];
}
function sg(s, t) {
  return s.filter((e, n) => n !== t);
}
function Ll(s, t, e) {
  return s.map((n, i) => i === t ? { ...n, ...e } : n);
}
const Il = 64;
function ig(s, t) {
  if (!kn(t)) return [];
  const e = [];
  if (Array.isArray(s))
    for (const i of s) kn(i) && typeof i.name == "string" && e.push(i.name);
  else e.push("blind");
  const n = [];
  for (const i of e) {
    const o = t[`why_${i}`];
    typeof o == "string" && o && n.push({ name: i, why: o });
  }
  return n;
}
function og(s, t) {
  const e = t ? `${s.name}: ${s.why}` : s.why;
  return e.length > Il ? `${e.slice(0, Il - 1)}…` : e;
}
const ws = (s, t) => `${s}.${t}`;
function Xs(s) {
  const t = Math.max(0, Math.ceil(s));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), n = Math.floor(t % 3600 / 60), i = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(n).padStart(2, "0")}:${i}` : `${n}:${i}`;
}
class $o {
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
    return this.values.get(ws(t, e));
  }
  forced(t, e) {
    return this.forces.has(ws(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(ws(t, e)) && !this.forced(t, e);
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
function In(s, t) {
  if (s == null) return "?";
  if (typeof s == "boolean") return s ? "1" : "0";
  if (typeof s == "number") {
    if (!Number.isFinite(s) || t === "INT" || Number.isInteger(s)) return String(s);
    const e = Math.abs(s), n = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(s.toFixed(n)));
  }
  return yd(typeof s == "string" ? `"${s}"` : JSON.stringify(s), ag);
}
const ag = 24;
function yd(s, t) {
  return s.length > t ? `${s.slice(0, t - 1)}…` : s;
}
function Mi(s) {
  return s === !0 ? "on" : s === !1 ? "off" : "";
}
function jl(s, t) {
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
function rg(s, t) {
  const e = typeof s == "boolean" ? Number(s) : typeof s == "number" ? s : Number(s);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function lg(s, t, e = []) {
  const n = `${t}/`, i = new $o(), o = (r, c) => {
    for (const [h, u] of r) h.startsWith(n) && c.set(h.slice(n.length), u);
  };
  o(s.values, i.values), o(s.blocks, i.blocks), o(s.forces, i.forces), o(s.hands, i.hands), o(s.timers, i.timers), o(s.errors, i.errors);
  const a = ["error", "invalid", "ok"];
  for (const r of e) {
    for (const u of r.outputs)
      for (const d of [i.values, i.forces, i.hands]) {
        const p = d.get(ws(`${r.id}/${u}`, "OUT"));
        p !== void 0 && !d.has(ws(r.id, u)) && d.set(ws(r.id, u), p);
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
const cg = {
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
function dt(s, t = 18) {
  return D`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${cg[s] ?? ""}></path></svg>`;
}
const Hl = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], bd = [5, 20, 60, 180], hg = 20;
function dg(s) {
  const t = Number(s);
  return bd.includes(t) ? t : hg;
}
function ug(s, t) {
  let e = 0, n = s.length - 1, i = -1;
  for (; e <= n; ) {
    const o = e + n >> 1;
    s[o][0] <= t ? (i = o, e = o + 1) : n = o - 1;
  }
  return i;
}
function pg(s, t) {
  if (!s) return;
  const e = ug(s, t);
  return e < 0 ? void 0 : s[e][1];
}
function Ul(s, t) {
  const e = new $o();
  for (const [n, i] of Object.entries(s.series)) {
    const o = pg(i, t);
    o !== void 0 && e.values.set(n, o);
  }
  for (const [n, i] of Object.entries(s.status)) e.blocks.set(n, i);
  return e.status = s.error && s.error_t !== null && t >= s.error_t ? "error" : "running", e.error = e.status === "error" ? s.error : null, e.version = Math.round(t), e;
}
function vd(s) {
  return !!(s != null && s.length) && s.every(([, t]) => t === null || typeof t == "number" || typeof t == "boolean");
}
function fg(s) {
  return !!(s != null && s.some(([, t]) => typeof t == "boolean")) && s.every(([, t]) => t === null || typeof t == "boolean");
}
const ar = /^(IN_|REF_IN|FORECAST|PRICES$|NET_(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$)/, mg = /^(OUT_|NET_(?!(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$))/, gg = 6;
function yg(s, t) {
  const e = [];
  for (const n of s.blocks)
    if (ar.test(n.type))
      for (const i of Object.keys(t.series)) i.startsWith(`${n.id}.`) && e.push(i);
  for (const n of s.blocks) mg.test(n.type) && e.push(`${n.id}.IN`);
  return e.filter((n) => vd(t.series[n])).slice(0, gg);
}
function bg(s, t, e, n) {
  if (n === "in") {
    const i = s.wires.find((o) => o.to[0] === t && o.to[1] === e);
    if (i) return `${i.from[0]}.${i.from[1]}`;
  }
  return `${t}.${e}`;
}
function vg(s, t) {
  return s.includes(t) ? s.filter((e) => e !== t) : [...s, t];
}
function wg(s, t) {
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
  return { x: n, ys: i, bool: t.map((o) => fg(s.series[o])) };
}
function xg(s, t, e) {
  const n = (a) => new Date(a * 1e3), i = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return t > 2 * 86400 ? s.map((a) => o.format(n(a))) : s.map((a, r) => {
    const c = n(a), h = c.getHours() === 0 && c.getMinutes() === 0;
    return r === 0 || h ? `${i.format(c)}
${o.format(c)}` : i.format(c);
  });
}
function $g(s, t) {
  var e, n;
  return ((e = s.write_counts) == null ? void 0 : e[t]) ?? ((n = s.writes[t]) == null ? void 0 : n.length) ?? 0;
}
const kg = ["constant", "step", "ramp", "sine", "pulse"], Sg = ["constant", "step", "pulse"], wd = 86400, xs = 31 * wd, Ko = 1e-6, Gn = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: wd, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, rr = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function Mg(s) {
  return rr.has(s) ? "" : s === "phase" ? "°" : "s";
}
function xd(s) {
  return {
    constant: l("Constant"),
    step: l("Step"),
    ramp: l("Ramp"),
    sine: l("Sine"),
    pulse: l("Pulse")
  }[s] ?? s;
}
function _g(s) {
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
function ko(s) {
  return s === "BOOL" ? Sg : s === "REAL" || s === "INT" ? kg : [];
}
function Eg(s, t, e) {
  const n = { kind: s };
  for (const [i, o] of Object.entries(Gn[s])) {
    const a = e == null ? void 0 : e[i];
    a !== void 0 && typeof a != "string" ? n[i] = a : n[i] = t === "BOOL" && rr.has(i) ? o !== 0 : o;
  }
  return n;
}
function Ag(s, t) {
  var n;
  const e = [];
  for (const i of s.blocks) {
    if (!ar.test(i.type)) continue;
    const o = (n = t.get(i.type)) == null ? void 0 : n.outputs, a = (o == null ? void 0 : o.OUT) ?? (o == null ? void 0 : o.NOW);
    if (!a || !ko(a).length) continue;
    const r = i.params.entity_id ?? i.params.name ?? "";
    e.push({ id: i.id, type: a, source: typeof r == "string" ? r : "" });
  }
  return e;
}
function wa(s) {
  var t;
  return ((t = s.sim) == null ? void 0 : t.signals) ?? {};
}
const lr = (s, t) => {
  var n;
  const e = s[t] ?? ((n = Gn[s.kind]) == null ? void 0 : n[t]) ?? 0;
  return typeof e == "boolean" ? e ? 1 : 0 : Number(e);
};
function Og(s, t, e = "REAL") {
  const n = (o) => lr(s, o);
  let i;
  switch (s.kind) {
    case "step":
      i = t >= n("at") - Ko ? n("to") : n("from");
      break;
    case "ramp": {
      const o = n("start"), a = n("duration");
      a <= 0 ? i = t >= o - Ko ? n("to") : n("from") : t <= o ? i = n("from") : t >= o + a ? i = n("to") : i = n("from") + (n("to") - n("from")) * (t - o) / a;
      break;
    }
    case "sine":
      i = n("offset") + n("amplitude") * Math.sin(2 * Math.PI * t / n("period") + n("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = n("period");
      i = ((t + Ko) % o + o) % o < n("width") ? n("high") : n("low");
      break;
    }
    default:
      i = n("value");
  }
  return e === "BOOL" ? i >= 0.5 : e === "INT" ? Math.round(i) : Math.round(i * 1e6) / 1e6;
}
function Tg(s, t, e, n = 120) {
  const i = [];
  for (let o = 0; o <= n; o++) {
    const a = e * o / n, r = Og(s, a, t);
    i.push([a, typeof r == "boolean" ? Number(r) : r]);
  }
  return i;
}
function qo(s) {
  const t = (n) => lr(s, n);
  let e = 3600;
  return s.kind === "sine" || s.kind === "pulse" ? e = 2 * t("period") : s.kind === "step" ? e = 2 * Math.max(t("at"), 1) : s.kind === "ramp" && (e = t("start") + t("duration") * 1.5 + 1), Math.min(xs, Math.max(60, e || 3600));
}
function Pg(s, t, e) {
  if (!s.length) return "";
  const n = s.map((d) => d[0]), i = s.map((d) => d[1]), o = Math.min(...n), a = Math.max(...n) - o || 1, r = Math.min(...i), c = Math.max(...i), h = 2, u = (d) => c === r ? e / 2 : h + (c - d) / (c - r) * (e - 2 * h);
  return s.map((d, p) => `${p ? "L" : "M"}${((d[0] - o) / a * t).toFixed(1)},${u(d[1]).toFixed(1)}`).join("");
}
function $d(s, t, e) {
  const n = { kind: s }, i = {};
  for (const o of Object.keys(Gn[s])) {
    const a = e[o];
    if (typeof a == "boolean") {
      n[o] = t === "BOOL" ? a : Number(a);
      continue;
    }
    const r = Qt(a ?? "");
    r === null ? i[o] = l("A number is needed") : n[o] = r;
  }
  return { spec: n, errors: { ...Cg(n, t), ...i } };
}
function Cg(s, t) {
  const e = {};
  ko(t).includes(s.kind) || (e.kind = l("Not available for this input"));
  const n = (i) => lr(s, i);
  (s.kind === "sine" || s.kind === "pulse") && (n("period") >= 2 && n("period") <= xs || (e.period = l("Between 2 s and 31 days"))), s.kind === "pulse" && !(n("width") >= 0 && n("width") <= n("period")) && (e.width = l("Between 0 and the period")), s.kind === "ramp" && !(n("duration") >= 0 && n("duration") <= xs) && (e.duration = l("Between 0 and 31 days"));
  for (const i of ["at", "start"])
    i in Gn[s.kind] && !(Math.abs(n(i)) <= xs) && (e[i] = l("At most 31 days"));
  return e;
}
function kd(s) {
  const t = {};
  for (const e of Object.keys(Gn[s.kind])) {
    const n = s[e] ?? Gn[s.kind][e];
    t[e] = typeof n == "boolean" ? n : String(n);
  }
  return t;
}
function Ng(s) {
  const t = (e) => {
    var n;
    return String(s[e] ?? ((n = Gn[s.kind]) == null ? void 0 : n[e]) ?? "");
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
function zg(s, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(s), ...Object.keys(t)]))
    JSON.stringify(s[n] ?? null) !== JSON.stringify(t[n] ?? null) && (e[n] = t[n] ?? null);
  return e;
}
class Bg {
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
function Fl(s) {
  return s.startsWith("signal:") ? l("test signal ({kind})", { kind: xd(s.slice(7)) }) : s.startsWith("ref:") ? l("replayed from plan {id}", { id: s.slice(4) }) : s === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : s === "forecast_frozen" ? l("forecast fetched at the start, not refreshed during the simulation") : s;
}
function Go(s) {
  const t = new Date(s * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())}T${e(t.getHours())}:${e(t.getMinutes())}`;
}
function Dg(s) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(s)) return null;
  const t = new Date(s).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1e3) : null;
}
function Rg(s, t) {
  return s === null ? l("Choose a date and time") : s >= t ? l("The start must be in the past") : s < t - xs ? l("The start can be at most 31 days back") : "";
}
function Lg(s, t) {
  const e = {};
  for (const n of s) {
    const i = t[n.id];
    e[n.id] = i && ko(n.type).includes(i.kind) ? { kind: i.kind, raw: kd(i) } : { kind: "", raw: {} };
  }
  return e;
}
function Ig(s, t, e) {
  if (!t) return { kind: "", raw: {} };
  const n = { kind: t };
  for (const [i, o] of Object.entries(s.raw)) {
    if (!rr.has(i)) continue;
    const a = typeof o == "boolean" ? o : Qt(o);
    a !== null && (n[i] = a);
  }
  return { kind: t, raw: kd(Eg(t, e, n)) };
}
function Wl(s, t) {
  const e = {}, n = {};
  for (const i of s) {
    const o = t[i.id];
    if (!(o != null && o.kind)) continue;
    const a = $d(o.kind, i.type, o.raw);
    e[i.id] = a.spec, Object.keys(a.errors).length && (n[i.id] = a.errors);
  }
  return { signals: e, errors: n };
}
const jg = [1, 10, 60, 600], Hg = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function Ug(s) {
  return s.target === null || s.target <= s.now ? "" : `+${Fn(s.target - s.now)}`;
}
function Fg(s) {
  return !s.done && (s.target ?? s.now) < s.t1;
}
function cr(s) {
  return l("Block {block} failed at {time}: {text}", { block: s.block, time: $a(s.t), text: s.text });
}
function Wg(s) {
  var n;
  const t = (n = s.block_errors) == null ? void 0 : n[0];
  if (!t) return null;
  const e = s.block_error_count ?? s.block_errors.length;
  return `${l("Block errors in the backtest: {n}", { n: e })}. ${cr(t)}`;
}
function Vg(s) {
  const t = s.block_errors ?? 0;
  return !t || !s.last_block_error ? null : { label: l("Block errors: {n}", { n: t }), title: cr(s.last_block_error) };
}
const Kg = 6e4;
function qg(s, t) {
  return !!s && s.session !== "" && s.ended === null && t;
}
function Gg(s) {
  const t = Object.entries(s.writes).map(([e, n]) => `${e}: ${n}`);
  return t.length || t.push(l("Values the outputs would have written (nothing is written)")), s.write_back && t.push(l("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: s.fed_back ?? 0 })), s.write_back && s.write_back_from != null && s.now < s.write_back_from && t.push(l("Until the end of the recorded history the inputs play the history")), t.join(`
`);
}
function ro(s) {
  return !!s && ar.test(s);
}
const Vl = { YES: "yes", NO: "no", ALT: "alt" };
function Jg(s, t, e, n) {
  return s === "ASK" && n === !0 && Vl[e] ? { action: "answer", block_id: t, value: Vl[e] } : ro(s) && e === "OUT" && n !== null ? { action: "set_input", block_id: t, value: n } : n === null ? { action: "release", block_id: t, port: e } : { action: "force", block_id: t, port: e, value: n };
}
class xa {
  constructor() {
    this.live = new $o(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null, this.historyEnd = null;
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
    return this.info ? `+${Fn(this.info.now - this.info.t0)}` : "";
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
function Fn(s) {
  const t = Math.max(0, Math.floor(s)), e = Math.floor(t / 86400), n = t % 86400;
  if (!e) return Xs(n);
  const i = Math.floor(n / 3600), o = String(Math.floor(n % 3600 / 60)).padStart(2, "0"), a = String(n % 60).padStart(2, "0");
  return `${e} d ${i}:${o}:${a}`;
}
function $a(s) {
  const t = new Date(s * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())} ${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}`;
}
function Xg(s) {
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
function Zg(s, t) {
  return s.from === "now" && s.states === "live" && t ? "live" : "fresh";
}
function Yg(s, t) {
  if (s.from === "now") return { start: "now" };
  const e = Dg(s.at), n = Rg(e, t);
  return n ? { error: n } : { start: { at: e } };
}
const Qg = 1180, ty = 900, ey = 600, ny = 500;
function Kl(s, t) {
  return { size: s <= ey ? "phone" : s <= Qg ? "compact" : "full", short: t > 0 && t <= ny, drawers: s <= ty };
}
function sy(s) {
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
    ...s.blinds ? [{ action: "blindsDemo", label: "Blinds demo…", disabled: !s.editor || s.typeEdit }] : [],
    { action: "snippet", label: "Save selection as snippet", disabled: s.online || !s.selection },
    { action: "deleteSelection", label: "Delete selection", disabled: s.online || !s.selection, danger: !0 },
    null,
    { action: "theme", label: s.theme }
  ];
}
const iy = 0.55;
function oy(s, t) {
  return Math.min(s, t) < 600 ? iy : 0;
}
function ay(s, t) {
  if (!t) return 0;
  const e = Math.round(s - t.height - t.offsetTop);
  return e >= 80 ? e : 0;
}
function ry(s, t, e) {
  return s === "1" ? !0 : s === "0" ? !1 : t && !e;
}
function ly(s) {
  return s.live && !s.drill && !s.backtest && !s.revision && !s.locked;
}
const cy = 10, Sd = 500, hy = 400, dy = 30, uy = 26, py = 14;
function lo(s, t, e = cy) {
  return Math.hypot(t.x - s.x, t.y - s.y) > e;
}
function fy(s, t, e, n) {
  const i = { x: (s.x + t.x) / 2, y: (s.y + t.y) / 2 }, o = { x: (e.x + n.x) / 2, y: (e.y + n.y) / 2 }, a = Math.hypot(t.x - s.x, t.y - s.y), r = Math.hypot(n.x - e.x, n.y - e.y);
  return { center: o, factor: a > 1 && r > 1 ? r / a : 1, dx: o.x - i.x, dy: o.y - i.y };
}
class my {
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
    return this.pts.set(t, e), fy(a, r, this.pts.get(i), this.pts.get(o));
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
class gy {
  constructor() {
    this.last = null;
  }
  hit(t, e, n) {
    const i = this.last;
    return i && i.key === t && n - i.t < hy && !lo(i.p, e, dy) ? (this.last = null, !0) : (this.last = { key: t, p: e, t: n }, !1);
  }
  reset() {
    this.last = null;
  }
}
function yy(s, t, e) {
  switch (s.kind) {
    case "block": {
      const n = s.selected && t > 1;
      return [
        { action: "edit", label: "Properties…" },
        ...s.blinds ? [{ action: "blindsDemo", label: "Blinds demo…" }] : [],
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
var by = Object.defineProperty, Ut = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && by(t, e, i), i;
};
const vy = () => {
  var s;
  return !!((s = window.matchMedia) != null && s.call(window, "(pointer: coarse)").matches);
}, ka = "application/x-yaac-block", Sa = "application/x-yaac-snippet", yr = class yr extends Zt {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.locked = !1, this.movable = !1, this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.pinchFrom = null, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.touch = new my(), this.press = null, this.dblTap = new gy(), this.fitCut = !1, this.fitWhole = !1, this.menu = null, this.tip = null, this.tipTimer = 0, this.marqueeNext = !1, this.constEdit = null, this.timerTick = 0, this.hoverJump = "", this.onPointerDown = (t) => {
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
      this.editor.tapWiring = e, this.editor.snapPx = e ? uy : py;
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
          if (this.sim && !this.readonly && ro((h = this.editor.model.block(n.id)) == null ? void 0 : h.type)) {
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
        if (n.touch && !lo(n.start, e)) return;
        n.moved = lo(n.start, e, 3), n.moved && clearTimeout(n.timer);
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
      const e = this.targetOf(t), n = e.kind === "block" || e.kind === "port" || e.kind === "refjump" ? e.id : "", i = n && $n(((a = (o = this.editor) == null ? void 0 : o.model.block(n)) == null ? void 0 : a.type) ?? "") ? n : "";
      i !== this.hoverJump && (this.hoverJump = i);
    }, this.onWheel = (t) => {
      if (!this.editor) return;
      this.autoFit = !1, t.preventDefault();
      const e = this.wheelRouter.route(t);
      e.kind === "zoom" ? this.editor.wheel(this.local(t), e.dy) : this.editor.panBy(e.dx, e.dy);
    }, this.wheelRouter = new jm(), this.onDragOver = (t) => {
      var e, n;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(ka) || (n = t.dataTransfer) != null && n.types.includes(Sa)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var i, o;
      const e = (i = t.dataTransfer) == null ? void 0 : i.getData(Sa);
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
      const n = (o = t.dataTransfer) == null ? void 0 : o.getData(ka);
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
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * ut * (t.shiftKey ? 5 : 1));
        else if ((t.key === "ArrowUp" || t.key === "ArrowDown") && !n && !e.selection.size && e.laneHandle())
          e.shiftLane((t.key === "ArrowUp" ? -1 : 1) * ut * (t.shiftKey ? 5 : 1));
        else if (t.key.startsWith("Arrow") && !n) {
          const a = t.shiftKey ? 5 : 1, r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
          e.nudge(r[0] * a, r[1] * a);
        } else i === "f" && !n ? this.fit(!0) : i === "a" && !n && !this.live ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : i === "u" && !n && !this.live ? this.dispatchEvent(new CustomEvent("yaac-untangle", { bubbles: !0, composed: !0 })) : t.key === "Enter" && t.shiftKey && e.singleBlock ? e.openQuickAdd(e.singleBlock) : t.key === "Enter" && e.singleBlock ? this.requestEdit(e.singleBlock) : o = !1;
        o && t.preventDefault();
      }
    }, this.memo = null, this.onKeyUp = (t) => {
      t.key === " " && (this.spaceDown = !1, this.classList.remove("space"));
    }, this.wireGeo = new zm();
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
    i && !this.live && !this.locked && t.button === 0 && (o.timer = window.setTimeout(() => this.longPress(o), Sd)), this.press = o;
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
    var d, p;
    const i = this.editor;
    if (!i) return !1;
    let o = t;
    (o.kind === "const" || o.kind === "inputs" || o.kind === "refjump" || o.kind === "frameresize") && (o = { kind: "block", id: o.id });
    const a = o.kind === "block" && $n(((d = i.model.block(o.id)) == null ? void 0 : d.type) ?? ""), r = o.kind === "block" ? { kind: "block", selected: i.selection.has(o.id), jump: a, blinds: ((p = i.model.block(o.id)) == null ? void 0 : p.type) === "BLINDS" } : o.kind === "wire" ? { kind: "wire" } : o.kind === "port" ? { kind: "port", dir: o.dir, bool: o.dir === "out" || Le(i.model, ...this.real(o), "in") === "BOOL" } : o.kind === "canvas" ? { kind: "canvas" } : null;
    if (!r) return !1;
    const c = yy(r, i.selection.size, !!this.memo), h = Math.max(8, Math.min(e.x, this.clientWidth - 216)), u = Math.max(8, Math.min(e.y, this.clientHeight - c.length * 42 - 16));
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
    else if (t === "blindsDemo" && e.kind === "block") this.dispatchEvent(new CustomEvent("yaac-blinds-demo", { bubbles: !0, composed: !0, detail: { id: e.id } }));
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
    const n = this.editor, i = Ef(n.model, t, e);
    if (i) {
      if (i.type === "BOOL") {
        n.setConstant(t, e, !i.value) && this.requestTune(t);
        return;
      }
      if (i.type === "TEXT" || i.type === "DATA") return this.requestEdit(t);
      this.constEdit = { id: t, port: e, text: vt(i.value), error: !1 }, this.updateComplete.then(() => {
        const o = this.renderRoot.querySelector(".const-edit");
        o == null || o.focus(), o == null || o.select();
      });
    }
  }
  /** Apply the inline constant; empty resets to the default. Stays open on invalid input. */
  commitConst() {
    const t = this.constEdit;
    if (!t || !this.editor) return !0;
    const e = t.text.trim(), n = Qt(e);
    return e && n === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? n : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var u;
    const t = this.constEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), i = n && Tt(n, Q(e.model.catalog, n)).find((d) => d.dir === "in" && d.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.scale, a = e.viewport.toScreen({ x: i.x + ((u = n.neg) != null && u.includes(t.port) ? -11 : -7), y: i.y }), r = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), h = `left:${a.x - c}px;top:${a.y - r / 2}px;width:${c}px;height:${r}px;font-size:${Math.max(vy() ? 16 : 11, 10 * o)}px`;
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
    const e = (n = this.editor) == null ? void 0 : n.fit(t.width, t.height, this.fitWhole ? 0 : oy(t.width, t.height));
    this.fitCut = !!e || this.fitWhole;
  }
  openForce(t, e) {
    var r, c, h;
    const n = this.editor.model.block(t), i = n && ((r = Q(this.editor.model.catalog, n)) == null ? void 0 : r.outputs[e]);
    if (!i) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${t}.${e}`)) ?? ((h = this.live) == null ? void 0 : h.value(t, e)), a = i === "BOOL" || o === null || o === void 0 ? "" : i === "TEXT" ? String(o) : i === "DATA" ? JSON.stringify(o) : In(o, i);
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
      const { w: i } = Wt(Q(t.model.catalog, e), e.params), o = l("MANUAL");
      return D`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + i - 46} ${e.y - 16})">
        <title>${l("Manual mode: {ports}", { ports: n.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = jl(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const t = this.editor, e = t.quickAdd, n = e && t.model.block(e.id), i = n && Q(t.model.catalog, n), o = i && Tt(n, i).find((f) => f.dir === "out" && f.name === e.port), a = i == null ? void 0 : i.outputs[e.port];
    if (!e || !o || !a)
      return this.qaKey = "", "";
    const r = `${e.id}.${e.port}`;
    this.qaKey !== r && (this.qaKey = r, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var f;
      return (f = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : f.focus();
    }));
    const c = Dm([...t.model.catalog.values()], a, this.qaText), h = Math.min(this.qaIndex, c.length - 1), u = (f) => {
      var w;
      f && (t.addAfter(f.type), t.quickAdd ? (w = this.renderRoot.querySelector(".quick-add input")) == null || w.focus() : this.focus());
    }, d = () => {
      t.closeQuickAdd(), this.focus();
    }, p = t.viewport.toScreen(o), m = Math.max(4, Math.min(p.x + 12, this.clientWidth - 256)), v = Math.max(4, Math.min(p.y + 10, this.clientHeight - 270));
    return g`<div class="quick-add" style="left:${m}px;top:${v}px" @pointerdown=${(f) => f.stopPropagation()}>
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
      ${c.length ? c.map((f, w) => g`<div class="qa-item ${w === h ? "sel" : ""}" @pointerdown=${(y) => y.preventDefault()}
              @click=${() => u(f)} @pointerenter=${() => this.qaIndex = w}>
              <b style="background:${f.color}">${Kh(f)}</b><span>${f.title}</span><small>${f.type}</small></div>`) : g`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: a, text: this.qaText.trim() }) : l("No block takes {type}", { type: a })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var p, m, v;
    const t = this.forceEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), i = n && Tt(n, Q(e.model.catalog, n)).find((f) => f.dir === "out" && f.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.toScreen(i), a = (p = this.live) == null ? void 0 : p.forced(t.id, t.port), r = (m = n.hand) == null ? void 0 : m[t.port], c = this.sim && t.port === "OUT" && ro(n.type), h = l(c ? "Set" : "Force"), u = `${t.id}.${t.port} = ${In((v = this.live) == null ? void 0 : v.value(t.id, t.port), t.type)}`, d = () => {
      const f = jl(t.text, t.type);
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
      ${a ? g`<button title=${l("Remove force")} @click=${() => this.sendForce(null)}>${l("Release")}</button>` : ""}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : g`<span class="sep"></span>`}
      ${t.type === "TEXT" || t.type === "DATA" || this.sim ? "" : t.type === "BOOL" ? g`<button class="h" title=${l("Manual mode with 1 (saved)")} @click=${() => this.sendHand({ on: !0, value: !0 })}>${l("Manual 1")}</button>
            <button class="h" title=${l("Manual mode with 0 (saved)")} @click=${() => this.sendHand({ on: !0, value: !1 })}>${l("Manual 0")}</button>` : g`<button class="h" title=${l("Manual mode with the entered value (saved)")} @click=${d}>${l("Manual")}</button>`}
      ${r != null && r.on && !this.sim ? g`<button title=${l("End manual mode (automatic)")} @click=${() => this.sendHand({ on: !1 })}>${l("Automatic")}</button>` : ""}
    </div>`;
  }
  /** Live values at outputs, force markers and block status outlines. */
  renderLive(t) {
    const e = this.editor, n = new Map(e.blocks.map((o) => [o.id, o])), i = new Map(e.wires.map((o) => [`${o.to[0]}.${o.to[1]}`, o.from]));
    return D`${e.shownBlocks.map((o) => {
      const a = Q(e.model.catalog, o);
      if (!a) return "";
      const { w: r, h: c } = Wt(a, o.params), h = t.blockStatus(o.id), d = Object.keys(a.outputs).some((f) => t.forced(o.id, f)) ? "forced" : h === "invalid" || h === "error" ? h : "", p = t.errors.get(o.id), m = p ? yd(ae(p), 60) : "", v = d === "forced" ? l("Output forced") : d === "invalid" ? l("Invalid: input or output without a valid value") : d === "error" ? p ? ae(p) : l("Error in block") : "";
      return D`<g class="live">
        ${d ? D`<rect class="bstat ${d}" x=${o.x - 3} y=${o.y - 3} width=${r + 6} height=${c + 6} rx="10"><title>${v}</title></rect>` : ""}
        ${p ? D`<g class="block-err" transform="translate(${o.x} ${o.y - 34})"><title>${ae(p)}</title>
            <rect width=${m.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${m}</text></g>` : ""}
        ${o.type === va ? this.renderBlindWhys(o, t, p ? 17 : 0) : ""}
        ${Tt(o, a).filter((f) => f.dir === "out").map((f) => {
        const w = a.outputs[f.name], y = t.value(o.id, f.name), b = t.forced(o.id, f.name), x = t.hand(o.id, f.name), k = `${b ? "F " : x ? "H " : ""}${In(y, w)}`, M = k.length * 5.8 + 8, _ = `${w} ${w === "BOOL" ? Mi(y) : ""} ${y == null ? "invalid" : ""} ${b ? "forced" : x ? "hand" : ""}`;
        return D`<g class="live-val ${_}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${M} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${k}</text></g>`;
      })}
        ${o.type === "SEL" || o.type === "SEL_DATA" ? this.renderSelLive(o, a, t, i) : ""}
        ${gn(o.type) ? this.renderColorLive(o, a, t, gn(o.type)) : ""}
        ${Tt(o, a).filter((f) => f.dir === "in").map((f) => {
        var $;
        const w = i.get(`${o.id}.${f.name}`);
        if (!w) return "";
        const y = a.inputs[f.name] ?? "REAL";
        let b = t.value(w[0], w[1]);
        y === "BOOL" && (($ = o.neg) != null && $.includes(f.name)) && typeof b == "boolean" && (b = !b);
        const x = In(b, y), k = x.length * 5.8 + 8, M = n.get(w[0]), _ = M && Tt(M, Q(e.model.catalog, M)).find((z) => z.dir === "out" && z.name === w[1]);
        if (_ && Math.abs(_.y - f.y) < 1 && f.x - _.x < k + 70) return "";
        const N = `in ${y} ${y === "BOOL" ? Mi(b) : ""} ${b == null ? "invalid" : ""}`;
        return D`<g class="live-val ${N}" pointer-events="none">
            <rect x=${f.x - 6 - k} y=${f.y - 17} width=${k} height="13" rx="4"></rect>
            <text x=${f.x - 2 - k} y=${f.y - 7.5}>${x}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** BLINDS online: the reason (`why_<name>` of the status) of each blind, above the block (its size stays). */
  renderBlindWhys(t, e, n) {
    const i = ig(t.params.blinds ?? [{ name: "blind" }], e.value(t.id, "status"));
    return D`${i.map((o, a) => {
      const r = og(o, i.length > 1), c = t.y - 17 - n - 15 * (i.length - 1 - a);
      return D`<g class="blind-why" pointer-events="none" transform="translate(${t.x} ${c})">
        <title>${o.name}: ${o.why}</title>
        <rect width=${r.length * 5.4 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${r}</text></g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, n = Date.now();
    return D`${e.shownBlocks.map((i) => {
      const o = t.timer(i.id, n), a = Q(e.model.catalog, i);
      if (!o || !a) return "";
      const { w: r, h: c } = Wt(a, i.params), h = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, u = Xs(o.left), d = u.length * 5.8 + 20;
      return D`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: Xs(o.left), pt: Xs(o.pt) })}</title>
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
    const o = $m((r) => n.value(t.id, r), i), a = xo(o, i);
    return D`<g class="color-live" pointer-events="none">
      ${ad(id(e), a, "", !a, t.x, t.y, ir(o, i))}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, n, i) {
    const o = Tt(t, e).filter((v) => v.dir === "in" && /^IN\d+$/.test(v.name));
    if (!o.length) return "";
    const a = i.get(`${t.id}.K`), r = a ? n.value(a[0], a[1]) : t.params.K ?? e.input_defaults.K ?? 0, c = rg(r, o.length), h = o[c], u = Ua(e), d = t.x + u.x - fn * u.scale / 2, p = t.y + u.y - ys * u.scale / 2, m = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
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
    return c.sort((h, u) => Number(h.flow) - Number(u.flow)), D`${Vo(
      c,
      ({ l: h }) => h.key,
      ({ l: h, i: u, flow: d }) => {
        const p = i[u], m = e.wireSelection.has(h.key), v = !!h.wire.delay, f = n && h.type === "BOOL" ? Mi(n.value(h.wire.from[0], h.wire.from[1])) : "", w = this.staleWire(h.wire) ? "stale" : "";
        return D`<g class="wire-g ${h.type ?? ""} ${h.bundle ? "bundle" : ""} ${m ? "selected" : ""} ${d ? "flow" : ""} ${v ? "delay" : ""} ${f} ${w}" data-wire=${h.key}
          @mouseenter=${() => this.hoverBridge(h.key, !0)} @mouseleave=${() => this.hoverBridge(h.key, !1)}>
          <title>${h.key.replace(">", " → ")}${v ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${p}></path><path class="wire" d=${p}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${a}></path>${o.map(({ l: h, d: u }) => {
      const d = n && h.type === "BOOL" ? Mi(n.value(h.wire.from[0], h.wire.from[1])) : "", p = e.wireSelection.has(h.key);
      return D`<g class="wire-g ${h.type ?? ""} ${h.bundle ? "bundle" : ""} ${p ? "selected" : ""} ${r(h.wire) ? "flow" : ""} ${h.wire.delay ? "delay" : ""} ${d}" data-bridge=${h.key}><path class="wire bridge" d=${u}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (h) => D`<g class="junction ${h.type ?? ""} ${h.bundle ? "bundle" : ""}" data-junction=${h.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: h.net })}</title>
        <circle class="hit" cx=${h.x} cy=${h.y} r="7"></circle><circle class="dot" cx=${h.x} cy=${h.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const n = t.b.x >= t.a.x ? $h(t.a, t.b) : [t.a, t.b];
    return D`
      <g class="targets">
        ${t.targets.map(
      (i) => D`<circle class="target ${i.ok ? "ok" : "bad"}" cx=${i.x} cy=${i.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.bundle ? "bundle" : ""} ${t.ok ? "ok" : ""}" d=${Oh(n)}></path>`;
  }
  render() {
    var f, w;
    const t = this.editor;
    if (!t) return g``;
    const e = this.pinchFrom ?? t.viewport, n = t.dragOffset, i = t.marquee, o = ut * 2 * e.scale, a = o * 5, r = t.selection.list().join(","), c = t.wireSelection.list().join(","), h = t.layout(), u = t.wirePreview, d = new Set(t.wires.map((y) => `${y.to[0]}.${y.to[1]}`)), p = new Map(ch(t.refs, t.model.plan)), m = im(t.model.plan, [...t.selection.list(), this.hoverJump]);
    for (const [y, b] of nm(t.model.plan)) p.set(y, { label: b.label, ok: b.ok, hot: m.has(y) });
    const v = (y) => t.view.stand.has(y.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(le(Q(t.model.catalog, y), y.params)).filter((b) => !d.has(`${y.id}.${b}`) && !this.fed.has(`${y.id}.${b}`)));
    return g`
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
            ${os([t.model, t.model.version, r, t.sheet, (f = t.frameResize) == null ? void 0 : f.w, (w = t.frameResize) == null ? void 0 : w.h], () => {
      const y = t.frameResize;
      return Vo(
        t.shownBlocks.filter((b) => b.type === Mt),
        (b) => b.id,
        (b) => rd(b, t.selection.has(b.id), y && y.id === b.id ? y : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${os([h, c, r, this.live, this.liveVersion], () => this.renderWires(h))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks" @pointerover=${this.onBlockOver}>
            ${os(
      [t.model, t.model.version, r, t.sheet, t.serverRefs, this.hoverJump],
      () => Vo(
        t.shownBlocks.filter((y) => y.type !== Mt),
        (y) => y.id,
        (y) => zl(y, t.entryOf(y), t.selection.has(y.id), v(y), p.get(y.id))
      )
    )}
          </g>
          ${os([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${os([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var y;
      return (y = this.live) != null && y.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${os([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${n ? D`<g class="drag" transform="translate(${n.dx} ${n.dy})" opacity="0.6">
                ${t.shownBlocks.filter((y) => n.ids.has(y.id)).map((y) => zl(y, t.entryOf(y), !0, v(y)))}
              </g>` : ""}
          ${u ? this.renderPreview(u, e.scale) : ""}
          ${t.armed ? D`<circle class="armed" cx=${t.armed.x} cy=${t.armed.y} r=${11 / Math.min(e.scale, 1.5)}></circle>` : ""}
          ${i ? D`<rect class="marquee" x=${i.x} y=${i.y} width=${i.w} height=${i.h}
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
        <button title=${l("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${dt("minus", 16)}</button>
        <span class="pct">${Math.round(t.viewport.scale * 100)} %</span>
        <button title=${l("Zoom in")} @click=${() => this.zoomStep(1.25)}>${dt("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${l("Fit (F) – again: whole plan or readable")} @click=${() => this.fit(!0)}>${dt("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var n;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (n = this.editor) == null || n.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
yr.styles = Ht`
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
let Rt = yr;
Ut([
  F({ attribute: !1 })
], Rt.prototype, "editor");
Ut([
  F({ attribute: !1 })
], Rt.prototype, "live");
Ut([
  F({ type: Number })
], Rt.prototype, "liveVersion");
Ut([
  F({ type: Boolean })
], Rt.prototype, "readonly");
Ut([
  F({ type: Boolean })
], Rt.prototype, "pick");
Ut([
  F({ type: Boolean })
], Rt.prototype, "sim");
Ut([
  F({ attribute: !1 })
], Rt.prototype, "fed");
Ut([
  F({ type: Boolean })
], Rt.prototype, "locked");
Ut([
  F({ type: Boolean })
], Rt.prototype, "movable");
Ut([
  L()
], Rt.prototype, "qaText");
Ut([
  L()
], Rt.prototype, "qaIndex");
Ut([
  L()
], Rt.prototype, "forceEdit");
Ut([
  L()
], Rt.prototype, "menu");
Ut([
  L()
], Rt.prototype, "tip");
Ut([
  L()
], Rt.prototype, "marqueeNext");
Ut([
  L()
], Rt.prototype, "constEdit");
Ut([
  L()
], Rt.prototype, "timerTick");
Ut([
  L()
], Rt.prototype, "hoverJump");
It("yaac-canvas", Rt);
const wy = "/yaac_doc";
function Zs(s) {
  return !ee(s);
}
function Md(s, t = ca()) {
  return Zs(s) ? `${wy}/${t}/${encodeURIComponent(s)}` : null;
}
function _d(s, t = (e, n, i) => window.open(e, n, i)) {
  const e = Md(s);
  return e ? (t(e, "_blank", "noopener"), !0) : !1;
}
var xy = Object.defineProperty, Ts = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && xy(t, e, i), i;
};
const Ma = {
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
function $y(s, t = "") {
  const e = t.trim().toLowerCase(), n = /* @__PURE__ */ new Map();
  for (const i of Object.keys(Ma)) n.set(i, []);
  for (const i of s) {
    const o = `${i.type} ${i.symbol} ${i.title} ${i.desc} ${l(Ma[i.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (n.has(i.category) || n.set(i.category, []), n.get(i.category).push(i));
  }
  return [...n].filter(([, i]) => i.length);
}
const ky = ["math_adv", "templates"];
function Sy(s, t) {
  const e = t.trim().toLowerCase(), n = s.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), i = (o, a) => o.name.localeCompare(a.name);
  return { templates: n.filter((o) => o.builtin).sort(i), own: n.filter((o) => !o.builtin) };
}
function Jo(s, t, e) {
  return !e.trim() && t.has(s);
}
const br = class br extends Zt {
  constructor() {
    super(...arguments), this.collapsed = new Set(ky), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0", this.drawer = !1;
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
      e.dataTransfer.setData(Sa, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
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
    const t = $y(this.catalog, this.filter), { templates: e, own: n } = Sy(this.snippets, this.filter), i = Jo("templates", this.collapsed, this.filter);
    return g`
      <div class="top"><label class="search">
        ${dt("search", 16)}
        <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="search" placeholder=${l("Search blocks")} .value=${this.filter}
               @input=${(o) => this.filter = o.target.value} />
      </label>${this.drawer ? g`<button class="fold-btn" title=${l("Close")} @click=${() => this.emit("yaac-drawer-close", null)}>✕</button>` : g`<button class="fold-btn" title=${l("Collapse blocks")} @click=${() => this.toggleOpen()}>«</button>`}</div>
      <div class="list">
        ${e.length ? g`<h4 class="fold" @click=${() => this.toggle("templates")}>
              <span class="caret ${i ? "shut" : ""}">▾</span>${l("Templates")}<span>${e.length}</span>
            </h4>
            ${(i ? [] : e).map((o) => this.snippetItem(o))}` : ""}
        ${n.length ? g`<h4>Snippets<span>${n.length}</span></h4>
            ${n.map((o) => this.snippetItem(o))}` : ""}
        ${t.length || n.length || e.length ? "" : g`<div class="none">${l("Nothing found")}</div>`}
        ${t.map(
      ([o, a]) => g`
            <h4 class="fold" @click=${() => this.toggle(o)}>
              <span class="caret ${Jo(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(Ma[o] ?? o)}<span>${a.length}</span>
            </h4>
            ${(Jo(o, this.collapsed, this.filter) ? [] : a).map(
        (r) => g`
                <div class="item" draggable=${this.drawer ? "false" : "true"} title=${`${r.title} (${r.type})
${r.desc}${ee(r.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @click=${() => this.drawer && this.emit("yaac-block-insert", { type: r.type })}
                     @dblclick=${() => ee(r.type) && this.emit("yaac-type-open", { id: r.type.slice(En.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(ka, r.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${vo(r.type) ? rm(r.type) : Kh(r)}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                  ${Zs(r.type) ? g`<button class="doc" title=${l("Documentation of this block (opens a new tab)")} aria-label=${l("Documentation of this block (opens a new tab)")}
                        draggable="false" @click=${(c) => {
          c.stopPropagation(), _d(r.type);
        }}>?</button>` : ""}
                </div>`
      )}`
    )}
      </div>`;
  }
};
br.styles = Ht`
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
    .item .doc { margin-left: auto; flex: 0 0 auto; width: 20px; height: 20px; padding: 0; border: none; border-radius: 50%;
      background: var(--yaac-surface-2); color: var(--yaac-muted); font: 600 12px/20px var(--yaac-font, system-ui, sans-serif);
      text-align: center; cursor: pointer; opacity: 0; }
    .item:hover .doc, .item .doc:focus-visible { opacity: 1; }
    .item .doc:hover { color: var(--yaac-accent); }
    @media (pointer: coarse) { .item .doc { opacity: 1; width: 28px; height: 28px; font-size: 14px; line-height: 28px; } }
    :host([drawer]) .item .doc { opacity: 1; width: 28px; height: 28px; font-size: 14px; line-height: 28px; }
    .none { padding: 24px 8px; text-align: center; color: var(--yaac-muted); }
    :host([drawer]) .item { padding: 9px 6px; cursor: pointer; }
    :host([drawer]) .item .del { opacity: 1; padding: 4px 10px; }
    :host([drawer]) .fold-btn { height: 36px; min-width: 36px; }
    :host([drawer]) h4.fold { padding: 6px 0; }
    @media (pointer: coarse) { input { font-size: 16px; } }
  `;
let Ge = br;
Ts([
  L()
], Ge.prototype, "collapsed");
Ts([
  F({ attribute: !1 })
], Ge.prototype, "catalog");
Ts([
  F({ attribute: !1 })
], Ge.prototype, "snippets");
Ts([
  L()
], Ge.prototype, "filter");
Ts([
  F({ type: Boolean, reflect: !0 })
], Ge.prototype, "closed");
Ts([
  F({ type: Boolean, reflect: !0 })
], Ge.prototype, "drawer");
It("yaac-library", Ge);
const My = ["number", "input_number"], _y = [...My, "climate", "light", "cover"], Ey = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], Ay = [...Ey, "cover"], Oy = /* @__PURE__ */ new Set([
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
]), Ty = [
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
], Py = ["sensor", "number", "input_number", "counter"], Cy = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function Ny(s) {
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
function Ed(s, t, e = "") {
  if (s.startsWith("weather.")) return !0;
  const n = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : Cy).some((i) => Ny(n[i]));
}
function zy(s, t) {
  const e = String(t.entity_id ?? ""), n = s[e];
  if (!e) return null;
  if (n && !Ed(e, n, String(t.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const i = t.hours_back, o = i === void 0 || i === "" ? 24 : Number(i), a = String(t.field || "temperature");
  return !e.startsWith("weather.") || !n || !(o > 0) || t.history_entity || a in (n.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: a });
}
function By(s, t = "entity_id") {
  var o, a;
  if (!(t in s.params)) return null;
  if (((o = s.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (a = s.meta[t]) == null ? void 0 : a.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const n = Object.values(s.outputs), i = Object.values(s.inputs);
  return !i.length && n.length ? { dir: "in", type: n[0] } : i.length ? { dir: "out", type: i[0] } : null;
}
function Dy(s, t, e) {
  const n = s.split(".")[0];
  if (e.forecast) return Ed(s, t);
  if (e.domains) return e.domains.includes(n);
  if (e.dir === "out" && e.type === "DATA") return !0;
  if (e.dir === "out") return (e.type === "BOOL" ? Ay : _y).includes(n);
  const i = t.state, o = i === "unavailable" || i === "unknown";
  return e.type === "BOOL" ? Ty.includes(n) || Oy.has(i) : n === "cover" ? "current_position" in (t.attributes ?? {}) || o : Py.includes(n) && o || i.trim() !== "" && Number.isFinite(Number(i));
}
function Ry(s, t, e = "", n = !1, i = 100) {
  var r, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), a = [];
  for (const h of Object.keys(s).sort()) {
    const u = s[h];
    if (t && !n && !Dy(h, u, t)) continue;
    const d = String(((r = u.attributes) == null ? void 0 : r.friendly_name) ?? ""), p = `${h} ${d}`.toLowerCase();
    if (o.every((m) => p.includes(m)) && (a.push({ id: h, name: d, state: u.state, unit: String(((c = u.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), a.length >= i))
      break;
  }
  return a;
}
function Ly(s, t) {
  var e;
  return Object.keys(((e = s[t]) == null ? void 0 : e.attributes) ?? {}).filter((n) => n !== "friendly_name").sort();
}
const An = Ht`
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
`, ql = "yaac-dialog-ghost";
var Iy = Object.defineProperty, hr = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Iy(t, e, i), i;
};
class Pe extends Zt {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(ql) === "1", this.drag = null, this.onHostDown = (t) => {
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
    return g`<button class="ghost-btn ${this.ghost ? "on" : ""}" title=${l("Transparency 50 % (plan visible behind)")}
      @click=${() => {
      this.ghost = !this.ghost, localStorage.setItem(ql, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
hr([
  L()
], Pe.prototype, "dx");
hr([
  L()
], Pe.prototype, "dy");
hr([
  L()
], Pe.prototype, "ghost");
var jy = Object.defineProperty, Ps = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && jy(t, e, i), i;
};
const vr = class vr extends Zt {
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
    return Ry(this.states, this.entityRole, t, this.all, 100);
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
      (n, i) => g`<div class="opt ${i === this.active ? "active" : ""}" @click=${() => this.choose(n.id)}>
                    <span class="id">${n.id}</span><span class="state">${n.state}${n.unit ? ` ${n.unit}` : ""}</span>
                    <span class="name">${n.name}</span></div>`
    ) : g`<div class="empty">${l("No matching entity")}</div>`}
            ${this.entityRole ? g`<div class="foot"><span>${t.length >= 100 ? l("First 100 matches") : l("{n} matches", { n: t.length })}</span>
                  <label><input type="checkbox" .checked=${this.all} @change=${(n) => this.all = n.target.checked} />
                    ${l("all entities")}</label></div>` : ""}
          </div>` : ""}`;
  }
};
vr.styles = Ht`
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
let Je = vr;
Ps([
  F()
], Je.prototype, "value");
Ps([
  F({ attribute: !1 })
], Je.prototype, "states");
Ps([
  F({ attribute: !1 })
], Je.prototype, "entityRole");
Ps([
  L()
], Je.prototype, "open");
Ps([
  L()
], Je.prototype, "all");
Ps([
  L()
], Je.prototype, "active");
It("yaac-entity-picker", Je);
function Hy(s, t, e) {
  const n = [...new Set(s.map((r) => r.trim()).filter(Boolean))], i = t.trim().toLocaleLowerCase();
  if (!e || !i) return n;
  const o = [], a = [];
  for (const r of n) {
    const c = r.toLocaleLowerCase();
    c.startsWith(i) ? o.push(r) : c.includes(i) && a.push(r);
  }
  return [...o, ...a];
}
var Uy = Object.defineProperty, Cs = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Uy(t, e, i), i;
};
const wr = class wr extends Zt {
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
    return Hy(this.options, this.value, this.typed);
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
wr.styles = Ht`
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
let Xe = wr;
Cs([
  F()
], Xe.prototype, "value");
Cs([
  F({ attribute: !1 })
], Xe.prototype, "options");
Cs([
  F()
], Xe.prototype, "placeholder");
Cs([
  F()
], Xe.prototype, "inputClass");
Cs([
  L()
], Xe.prototype, "open");
Cs([
  L()
], Xe.prototype, "active");
It("yaac-combo", Xe);
var Fy = Object.defineProperty, dr = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Fy(t, e, i), i;
};
const Be = 460, He = 230, ve = 44, sn = 12, Nn = 10, zn = 26, xr = class xr extends Zt {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return g`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = lm(t, this.live), n = (p) => ve + (p - e.xmin) / (e.xmax - e.xmin) * (Be - ve - sn), i = (p) => Nn + (1 - (p - e.ymin) / (e.ymax - e.ymin)) * (He - Nn - zn), a = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((p) => `${n(p)},${i(Hi(t, p))}`).join(" "), r = (p) => In(p, "REAL"), c = (p, m, v) => {
      const f = v.length * 6.2 + 10, w = Math.min(Math.max(p + 8, ve), Be - sn - f), y = Math.max(m - 22, Nn);
      return D`<g class="lbl"><rect x=${w} y=${y} width=${f} height="17" rx="5"></rect><text x=${w + 5} y=${y + 12.5}>${v}</text></g>`;
    }, h = this.hoverX, u = h === null ? null : Hi(t, h), d = this.live === void 0 ? null : Hi(t, this.live);
    return g`<svg viewBox="0 0 ${Be} ${He}"
      @pointermove=${(p) => {
      const m = p.currentTarget.getBoundingClientRect(), v = (p.clientX - m.left) / m.width * Be;
      this.hoverX = v < ve || v > Be - sn ? null : e.xmin + (v - ve) / (Be - ve - sn) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${ai(e.xmin, e.xmax, 6).map((p) => D`<line class="grid" x1=${n(p)} x2=${n(p)} y1=${Nn} y2=${He - zn}></line>
        <text class="tick" x=${n(p)} y=${He - zn + 14} text-anchor="middle">${r(p)}</text>`)}
      ${ai(e.ymin, e.ymax, 5).map((p) => D`<line class="grid" x1=${ve} x2=${Be - sn} y1=${i(p)} y2=${i(p)}></line>
        <text class="tick" x=${ve - 5} y=${i(p) + 3.5} text-anchor="end">${r(p)}</text>`)}
      <line class="axis" x1=${ve} x2=${Be - sn} y1=${He - zn} y2=${He - zn}></line>
      <line class="axis" x1=${ve} x2=${ve} y1=${Nn} y2=${He - zn}></line>
      <text class="tick" x=${Be - sn} y=${He - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${Nn + 8}>OUT</text>
      <polyline class="curve" points=${a}></polyline>
      <circle class="pt" cx=${n(t.x0)} cy=${i(t.y0)} r="4"></circle>
      <circle class="pt" cx=${n(t.x1)} cy=${i(t.y1)} r="4"></circle>
      ${d !== null && this.live !== void 0 ? D`<circle class="live" cx=${n(this.live)} cy=${i(d)} r="5.5"><title>${l("current")}</title></circle>
            ${h === null ? c(n(this.live), i(d), `IN ${r(this.live)} → ${r(d)}`) : ""}` : ""}
      ${h !== null && u !== null ? D`<line class="cross" x1=${n(h)} x2=${n(h)} y1=${Nn} y2=${He - zn}></line>
            <line class="cross" x1=${ve} x2=${Be - sn} y1=${i(u)} y2=${i(u)}></line>
            <circle class="hit" cx=${n(h)} cy=${i(u)} r="3.5"></circle>
            ${c(n(h), i(u), `${r(h)} → ${r(u)}`)}` : ""}
    </svg>`;
  }
};
xr.styles = Ht`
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
let Ms = xr;
dr([
  F({ attribute: !1 })
], Ms.prototype, "cfg");
dr([
  F({ attribute: !1 })
], Ms.prototype, "live");
dr([
  L()
], Ms.prototype, "hoverX");
It("yaac-scale-chart", Ms);
var Wy = Object.defineProperty, mi = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Wy(t, e, i), i;
};
const ht = { w: 360, h: 230, left: 40, right: 10, top: 10, bottom: 24 }, $r = class $r extends Zt {
  constructor() {
    super(...arguments), this.value = "", this.outside = "hold", this.snap = !0, this.drag = null;
  }
  emit(t) {
    const e = Yh(t);
    e !== this.value && (this.value = e, this.dispatchEvent(new CustomEvent("change", { detail: { value: e } })));
  }
  rows() {
    return er(this.value);
  }
  /** viewBox coordinates of a pointer event. */
  local(t) {
    const n = this.renderRoot.querySelector("svg").getBoundingClientRect();
    return { sx: (t.clientX - n.left) / n.width * ht.w, sy: (t.clientY - n.top) / n.height * ht.h };
  }
  view(t) {
    var e;
    return ((e = this.drag) == null ? void 0 : e.view) ?? _l(t, this.outside === "extrapolate", this.live);
  }
  onDown(t, e, n) {
    var o;
    if (t.button !== 0) return;
    t.preventDefault(), t.stopPropagation();
    const i = this.rows();
    Rn(i).unsorted && this.emit(Ln(i)), (o = t.currentTarget.closest("svg")) == null || o.setPointerCapture(t.pointerId), this.drag = { i: e, view: n };
  }
  onMove(t) {
    if (!this.drag) return;
    const e = this.rows(), n = Rn(e).points;
    if (!n) return;
    const { sx: i, sy: o } = this.local(t), a = this.drag.view, r = Ol(n, this.drag.i, Al(a, ht, i, o), ki(a), this.snap);
    this.emit(Tl(e, this.drag.i, r));
  }
  onUp() {
    this.drag = null;
  }
  /** Double click on the plot: new point there (on the snap raster). */
  onDbl(t, e) {
    if (t.target.closest(".pt")) return;
    const { sx: n, sy: i } = this.local(t);
    if (n < ht.left || n > ht.w - ht.right || i < ht.top || i > ht.h - ht.bottom) return;
    const o = Al(e, ht, n, i), a = ki(e), r = this.snap ? 1 : 0.01, c = dm(this.rows(), { x: dn(o.x, a.x * r), y: dn(o.y, a.y * r) });
    c && this.emit(c);
  }
  /** Arrow keys move the focused point by one snap step (Shift: five). */
  onKey(t, e, n, i) {
    const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[t.key];
    if (t.key === "Delete" || t.key === "Backspace") {
      t.preventDefault(), this.emit(Pl(Ln(this.rows()), e));
      return;
    }
    if (!a) return;
    t.preventDefault();
    const r = ki(i), c = t.shiftKey ? 5 : 1, h = { x: n[e].x + a[0] * r.x * c, y: n[e].y + a[1] * r.y * c };
    this.emit(Tl(Ln(this.rows()), e, Ol(n, e, h, r, !0)));
  }
  renderPlot(t) {
    const e = this.view(t), n = this.outside === "extrapolate", i = (v) => cm(e, ht, v), o = (v) => In(v, "REAL"), a = (v) => i({ x: v, y: li(t, v, n) }), r = (v) => v.map((f) => `${f.x},${f.y}`).join(" "), c = t[0], h = t[t.length - 1], u = (v, f, w) => {
      const y = w.length * 6.2 + 10, b = Math.min(Math.max(v + 8, ht.left), ht.w - ht.right - y), x = Math.max(f - 24, ht.top);
      return D`<g class="lbl" pointer-events="none"><rect x=${b} y=${x} width=${y} height="17" rx="5"></rect><text x=${b + 5} y=${x + 12.5}>${w}</text></g>`;
    }, d = this.live !== void 0 && Number.isFinite(this.live) ? this.live : null, p = d === null ? null : li(t, d, n), m = this.drag;
    return g`<svg viewBox="0 0 ${ht.w} ${ht.h}" role="img" aria-label=${l("Characteristic")}
      @pointermove=${(v) => this.onMove(v)} @pointerup=${() => this.onUp()} @pointercancel=${() => this.onUp()}
      @dblclick=${(v) => this.onDbl(v, e)}>
      ${ai(e.xmin, e.xmax, 6).map((v) => {
      const f = i({ x: v, y: e.ymin });
      return D`<line class="grid" x1=${f.x} x2=${f.x} y1=${ht.top} y2=${ht.h - ht.bottom}></line>
          <text class="tick" x=${f.x} y=${ht.h - ht.bottom + 14} text-anchor="middle">${o(v)}</text>`;
    })}
      ${ai(e.ymin, e.ymax, 5).map((v) => {
      const f = i({ x: e.xmin, y: v });
      return D`<line class="grid" x1=${ht.left} x2=${ht.w - ht.right} y1=${f.y} y2=${f.y}></line>
          <text class="tick" x=${ht.left - 5} y=${f.y + 3.5} text-anchor="end">${o(v)}</text>`;
    })}
      <line class="axis" x1=${ht.left} x2=${ht.w - ht.right} y1=${ht.h - ht.bottom} y2=${ht.h - ht.bottom}></line>
      <line class="axis" x1=${ht.left} x2=${ht.left} y1=${ht.top} y2=${ht.h - ht.bottom}></line>
      <text class="tick" x=${ht.w - ht.right - 2} y=${ht.h - ht.bottom - 4} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${ht.top + 8}>OUT</text>
      <polyline class="outer" points=${r([a(e.xmin), i(c)])}></polyline>
      <polyline class="outer" points=${r([i(h), a(e.xmax)])}></polyline>
      <polyline class="curve" points=${r(t.map(i))}></polyline>
      ${t.map((v, f) => {
      const w = i(v);
      return D`<g class="pt ${(m == null ? void 0 : m.i) === f ? "on" : ""}" tabindex="0" role="slider" aria-label=${l("Point {n}", { n: f + 1 })}
            aria-valuetext=${`${o(v.x)} → ${o(v.y)}`}
            @pointerdown=${(y) => this.onDown(y, f, e)} @keydown=${(y) => this.onKey(y, f, t, e)}>
          <circle class="hit" cx=${w.x} cy=${w.y} r="13"></circle>
          <circle class="dot" cx=${w.x} cy=${w.y} r="4.5"></circle>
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
      return g`<input type="text" autocomplete="off" spellcheck="false" data-1p-ignore data-lpignore="true" class=${c ? "bad" : ""}
        aria-label=${`${r} ${a + 1}`} .value=${t[a][r]}
        @input=${(h) => n(a, r, h.target.value)}
        @change=${() => this.emit(Ln(this.rows()))} />`;
    }, o = hm(t, this.stepsFor(t));
    return g`<div class="table">
      <div class="head"><span class="n">#</span><span>x · IN</span><span>y · OUT</span><span></span></div>
      <div class="rows">
        ${t.map(
      (a, r) => g`<div class="prow">
            <span class="n">${r + 1}</span>${i(r, "x")}${i(r, "y")}
            <button type="button" title=${l("Remove point")} aria-label=${l("Remove point")} ?disabled=${t.length <= io}
              @click=${() => this.emit(Pl(t, r))}>✕</button>
          </div>`
    )}
      </div>
      <div class="tools">
        <button type="button" ?disabled=${!o} @click=${() => o && this.emit(o)}>+ ${l("Point")}</button>
        <span class="n">${t.length}/${ri}</span>
        <label><input type="checkbox" .checked=${this.snap} @change=${(a) => this.snap = a.target.checked} />${l("Snap")}</label>
      </div>
    </div>`;
  }
  stepsFor(t) {
    const e = Rn(t).points;
    return e ? ki(_l(e, this.outside === "extrapolate")) : { x: 1, y: 1 };
  }
  render() {
    const t = this.rows(), e = Rn(t);
    return g`<div class="wrap">
        ${e.points ? this.renderPlot(e.points) : g`<div class="none" style="flex:1 1 300px">${l("Fix the points to see the curve.")}</div>`}
        ${this.renderTable(t, e.problems)}
      </div>
      ${e.error ? g`<div class="err">${e.error}</div>` : C}`;
  }
};
$r.styles = Ht`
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
let Sn = $r;
mi([
  F()
], Sn.prototype, "value");
mi([
  F()
], Sn.prototype, "outside");
mi([
  F({ attribute: !1 })
], Sn.prototype, "live");
mi([
  L()
], Sn.prototype, "snap");
mi([
  L()
], Sn.prototype, "drag");
It("yaac-curve-editor", Sn);
var Vy = Object.defineProperty, Ns = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Vy(t, e, i), i;
};
const kr = class kr extends Zt {
  constructor() {
    super(...arguments), this.blinds = "", this.texts = "", this.profiles = "", this.drafts = {};
  }
  rows() {
    const t = oo(this.blinds);
    if (!t.ok) return null;
    if (t.rows.length || this.blinds.trim()) return t.rows;
    const e = oo(JSON.stringify(this.fallback ?? []));
    return e.ok ? e.rows : [];
  }
  emit(t, e) {
    this.dispatchEvent(new CustomEvent("change", { detail: { key: t, value: JSON.stringify(e) }, bubbles: !0, composed: !0 }));
  }
  putBlinds(t) {
    this.emit("blinds", Um(t));
  }
  putTexts(t) {
    this.emit("texts", eg(t));
  }
  onOverride(t, e, n) {
    const i = Km(n), o = { ...this.drafts };
    i.ok ? (delete o[e], this.drafts = o, this.putBlinds(Si(t, e, { override: i.value }))) : (o[e] = n, this.drafts = o);
  }
  renderBlinds(t) {
    const e = Fm(t), n = dd(t), i = (o) => o.target.value;
    return g`<div class="grid">
        <span></span><span class="head">${l("Name")}</span><span class="head">${l("Window")}</span><span class="head">${l("Door")}</span><span class="head">${l("Own settings (JSON)")}</span><span></span>
        ${t.map((o, a) => {
      const r = this.drafts[a], c = Number.isInteger(o.window) && o.window >= 0;
      return g`<span class="n">${a + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e.has(a) ? "bad" : ""} .value=${o.name} aria-label=${l("Name")}
              @change=${(h) => this.putBlinds(Si(t, a, { name: i(h).trim() }))} />
            <input type="text" inputmode="numeric" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "" : "bad"} .value=${String(o.window)} aria-label=${l("Window")}
              title=${l("Window number in the facade block, 0 = no glass geometry")}
              @change=${(h) => {
        const u = qm(i(h));
        this.putBlinds(Si(t, a, { window: Number.isNaN(u) ? -1 : u }));
      }} />
            <input type="checkbox" .checked=${o.door} aria-label=${l("Door")} title=${l("The door input blocks this blind")}
              @change=${(h) => this.putBlinds(Si(t, a, { door: h.target.checked }))} />
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" spellcheck="false" class=${r !== void 0 ? "bad" : ""} placeholder='{"pos_shade": 20}'
              .value=${r ?? (o.override ? JSON.stringify(o.override) : "")} aria-label=${l("Own settings (JSON)")}
              @input=${(h) => this.onOverride(t, a, i(h))} />
            <span class="acts">
              <button type="button" title=${l("Move up")} ?disabled=${a === 0} @click=${() => this.putBlinds(Bl(t, a, -1))}>↑</button>
              <button type="button" title=${l("Move down")} ?disabled=${a === t.length - 1} @click=${() => this.putBlinds(Bl(t, a, 1))}>↓</button>
              <button type="button" title=${l("Delete row")} ?disabled=${t.length <= 1} @click=${() => this.putBlinds(Vm(t, a))}>✕</button>
            </span>`;
    })}
      </div>
      ${Object.keys(this.drafts).length ? g`<div class="err">${l("Own settings: a JSON object, e.g. pos_shade: 20")}</div>` : C}
      ${n.map((o) => g`<div class="err">${o}</div>`)}
      <div class="tools"><button type="button" ?disabled=${t.length >= di} @click=${() => this.putBlinds(Wm(t))}>+ ${l("Blind")}</button>
        <span>${t.length} / ${di}</span></div>`;
  }
  putProfiles(t) {
    this.emit("profiles", Gm(t));
  }
  renderSetting(t, e, n) {
    var u, d;
    const i = t[e], o = i.set[n], a = (u = this.schema) == null ? void 0 : u.fields[n], r = pd(this.schema, n, o) !== void 0, c = (p) => this.putProfiles(Hs(t, e, { set: Qm(i, n, p).set })), h = typeof (a == null ? void 0 : a.default) == "boolean" ? g`<input type="checkbox" .checked=${o === !0} aria-label=${l("Value")} @change=${(p) => c({ value: p.target.checked })} />` : (d = a == null ? void 0 : a.options) != null && d.length ? g`<select class=${r ? "bad" : ""} aria-label=${l("Value")} @change=${(p) => c({ value: p.target.value })}>
              ${a.options.map((p) => g`<option value=${p} ?selected=${p === o}>${p}</option>`)}
            </select>` : g`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""} .value=${o === null ? "" : String(o)} aria-label=${l("Value")}
              title=${(a == null ? void 0 : a.unit) ?? ""}
              @change=${(p) => {
      const m = tg(this.schema, n, p.target.value);
      m.ok && c({ value: m.value });
    }} />`;
    return g`<div class="srow">
      <input type="text" list="yaac-blind-setting-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${a || !this.schema ? "" : "bad"} .value=${n} aria-label=${l("Setting")}
        @change=${(p) => c({ key: p.target.value.trim() })} />
      ${h}
      <button type="button" title=${l("Delete row")} @click=${() => this.putProfiles(Hs(t, e, Ym(i, n)))}>✕</button>
    </div>`;
  }
  renderProfiles() {
    var i;
    const t = ud(this.profiles);
    if (!t.ok) return g`<div class="err">${l("The profiles are not a valid list; fix them in the field below.")}</div>`;
    const e = t.rows, n = fd(e, this.schema);
    return g`${e.length ? C : g`<div class="none">${l("No profiles: only the base settings apply.")}</div>`}
      ${e.map(
      (o, a) => g`<div class="prof">
          <div class="phead">
            <span class="n" title=${l("Profile index (input profile)")}>${a + 1}</span>
            <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${o.name} aria-label=${l("Name")}
              @change=${(r) => this.putProfiles(Hs(e, a, { name: r.target.value.trim() }))} />
            <input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${String(o.max_h)} aria-label=${l("Max. hours")}
              title=${l("Hours until a manual profile falls back to the automatic one, 0 = unlimited")}
              @change=${(r) => this.putProfiles(Hs(e, a, { max_h: Number(r.target.value.trim() || "0") }))} />
            <span class="acts">
              <button type="button" title=${l("Move up")} ?disabled=${a === 0} @click=${() => this.putProfiles(Rl(e, a, -1))}>↑</button>
              <button type="button" title=${l("Move down")} ?disabled=${a === e.length - 1} @click=${() => this.putProfiles(Rl(e, a, 1))}>↓</button>
              <button type="button" title=${l("Delete row")} @click=${() => this.putProfiles(Xm(e, a))}>✕</button>
            </span>
          </div>
          ${Object.keys(o.set).map((r) => this.renderSetting(e, a, r))}
          <div class="tools"><button type="button" @click=${() => this.putProfiles(Hs(e, a, Zm(o, this.schema)))}>+ ${l("Setting")}</button></div>
        </div>`
    )}
      <datalist id="yaac-blind-setting-keys">${Object.keys(((i = this.schema) == null ? void 0 : i.fields) ?? {}).map((o) => g`<option value=${o}></option>`)}</datalist>
      ${n.map((o) => g`<div class="err">${o}</div>`)}
      <div class="tools"><button type="button" ?disabled=${e.length >= ui} @click=${() => this.putProfiles(Jm(e))}>+ ${l("Profile")}</button>
        <span>${e.length} / ${ui}</span></div>`;
  }
  renderTexts() {
    const t = md(this.texts);
    if (!t.ok) return g`<div class="none">${l("The texts are not valid; fix them in the field below.")}</div>`;
    const e = t.rows, n = gd(e);
    return g`${e.length ? C : g`<div class="none">${l("No own texts: the built-in texts of the language are used.")}</div>`}
      ${e.map(
      (i, o) => g`<div class="trow">
          <input type="text" list="yaac-blind-text-keys" autocomplete="off" data-1p-ignore data-lpignore="true" class=${ao.includes(i.key) ? "" : "bad"} .value=${i.key}
            @change=${(a) => this.putTexts(Ll(e, o, { key: a.target.value.trim() }))} />
          <input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${i.value} placeholder=${l("Text (placeholders in curly braces are filled in)")}
            @change=${(a) => this.putTexts(Ll(e, o, { value: a.target.value }))} />
          <button type="button" title=${l("Delete row")} @click=${() => this.putTexts(sg(e, o))}>✕</button>
        </div>`
    )}
      <datalist id="yaac-blind-text-keys">${ao.map((i) => g`<option value=${i}></option>`)}</datalist>
      ${n.map((i) => g`<div class="err">${i}</div>`)}
      <div class="tools"><button type="button" @click=${() => this.putTexts(ng(e))}>+ ${l("Text")}</button></div>`;
  }
  render() {
    const t = this.rows();
    return g`${t ? this.renderBlinds(t) : g`<div class="err">${l("The blinds are not a valid list; fix them in the field below.")}</div>`}
      <h4>${l("Profiles")}</h4>${this.renderProfiles()}
      <h4>${l("Own texts")}</h4>${this.renderTexts()}`;
  }
};
kr.styles = Ht`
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
let Ze = kr;
Ns([
  F()
], Ze.prototype, "blinds");
Ns([
  F()
], Ze.prototype, "texts");
Ns([
  F()
], Ze.prototype, "profiles");
Ns([
  F({ attribute: !1 })
], Ze.prototype, "schema");
Ns([
  F({ attribute: !1 })
], Ze.prototype, "fallback");
Ns([
  L()
], Ze.prototype, "drafts");
It("yaac-blinds-editor", Ze);
const _a = "SETPOINT_LEARN", Ea = [
  { key: "curve_heat", output: "CURVE_HEAT", ofs: "ofs_heat" },
  { key: "curve_cool", output: "CURVE_COOL", ofs: "ofs_cool" }
];
function Gl(s, t) {
  return s === _a && Ea.some((e) => e.key === t);
}
function Ky(s, t) {
  return s.trim() ? Qh(s, t) : { ok: !0, value: t === "" ? void 0 : "" };
}
function _i(s, t) {
  const e = typeof s == "number" ? s : typeof s == "string" && s.trim() ? Number(s.replace(",", ".")) : NaN;
  return Number.isFinite(e) ? e : t;
}
function qy(s, t, e, n) {
  let i = _i(s, -15), o = _i(t, 25), a = _i(e, 5);
  (!(o > i) || !(a > 0) || Math.floor((o - i) / a + 1e-6) + 1 > 20) && ([i, o, a] = [-15, 25, 5]);
  const r = vt(_i(n, 0)), c = [], h = Math.floor((o - i) / a + 1e-6);
  for (let u = 0; u <= h; u++) c.push(Number((i + u * a).toFixed(6)));
  return o - c[c.length - 1] > 1e-6 && c.push(o), c.map((u) => `${vt(u)}:${r}`).join("; ");
}
function Gy(s) {
  return s.touched ? s.param : typeof s.live == "string" && s.live.trim() ? s.live : s.param.trim() ? s.param : s.flat;
}
function Jy(s) {
  return s.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, n = ""] = t.split("=", 2), i = e.trim().split(/\s+/), o = i.pop() ?? "";
    return { days: i.join(" "), time: o, value: n.trim() };
  });
}
function Xo(s) {
  return s.filter((t) => t.time.trim()).map((t) => ({ ...t, key: Xy(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function Xy(s) {
  const [t, e = "0"] = s.split(":"), n = Number(t) * 60 + Number(e);
  return Number.isFinite(n) ? n : 9999;
}
function co(s) {
  return s === "BOOL" || s === "REAL" || s === "INT";
}
function Zy(s, t, e, n) {
  var f;
  const i = s.block(t), o = i && s.catalog.get(i.type);
  if (!i || !(o != null && o.code) || !e.params) return { patch: e, remove: [], add: [] };
  const a = eo(o, e.params), r = (w, y) => y in n[w] ? n[w][y] : y, c = [], h = [];
  for (const w of s.plan.wires) {
    if (w.to[0] !== t && w.from[0] !== t) continue;
    const y = w.to[0] === t ? r("in", w.to[1]) : w.to[1], b = w.from[0] === t ? r("out", w.from[1]) : w.from[1], x = w.from[0] === t ? b === null ? void 0 : a.outputs[b] : Le(s, w.from[0], w.from[1], "out"), k = w.to[0] === t ? y === null ? void 0 : a.inputs[y] : Le(s, w.to[0], w.to[1], "in");
    y === null || b === null || !x || !k || !Za(x, k) ? c.push(w) : (y !== w.to[1] || b !== w.from[1]) && (c.push(w), h.push({ ...structuredClone(w), from: [w.from[0], b], to: [w.to[0], y] }));
  }
  const u = { ...e }, d = (e.neg ?? i.neg ?? []).flatMap((w) => {
    const y = r("in", w);
    return y !== null && a.inputs[y] === "BOOL" ? [y] : [];
  });
  (d.length || (f = i.neg) != null && f.length) && (u.neg = d);
  const p = (w, y) => {
    if (!w) return;
    const b = {};
    for (const [x, k] of Object.entries(w)) {
      const M = r("out", x), _ = M === null ? void 0 : a.outputs[M], N = _ && y(_, k);
      M !== null && N && (b[M] = N);
    }
    return b;
  }, m = p(e.expose ?? i.expose, (w, y) => co(w) ? y : null);
  m && (u.expose = m);
  const v = p(e.hand ?? i.hand, (w, y) => co(w) ? y : y.on ? { ...y, ha: !1 } : null);
  return v && (u.hand = v), { patch: u, remove: c, add: h };
}
var Yy = Object.defineProperty, So = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Yy(t, e, i), i;
};
const Sr = class Sr extends Zt {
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
Sr.styles = Ht`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let Jn = Sr;
So([
  F()
], Jn.prototype, "value");
So([
  F({ attribute: !1 })
], Jn.prototype, "errors");
So([
  L()
], Jn.prototype, "loaded");
So([
  L()
], Jn.prototype, "failed");
It("yaac-code-editor", Jn);
function Qy(s) {
  const t = Math.max(s.inputs.length, s.outputs.length);
  return Array.from({ length: t }, (e, n) => [s.inputs[n] ?? null, s.outputs[n] ?? null]);
}
function tb(s, t = {}, e = /* @__PURE__ */ new Set()) {
  const n = ji(s, t), i = new Map(n.filter((c) => c.input).map((c) => [c.key, c])), o = Object.entries(le(s, t)).map(([c, h]) => {
    const u = i.get(c), d = (u == null ? void 0 : u.default) ?? null, p = c in t ? t[c] : d, m = e.has(c);
    return {
      name: c,
      label: Yt(s, c),
      type: h,
      bundle: hn(s, "in", c),
      desc: s.port_desc[c] ?? "",
      value: m ? "" : vt(p),
      changed: !m && c in t && vt(t[c]) !== vt(d),
      wired: m
    };
  }), a = Object.entries(s.outputs).map(([c, h]) => ({
    name: c,
    label: Yt(s, c),
    type: h,
    bundle: hn(s, "out", c),
    desc: s.port_desc[c] ?? "",
    value: "",
    changed: !1,
    wired: !1
  })), r = n.filter((c) => !c.input && Fh(c, t)).map((c) => {
    const h = c.key in t ? t[c.key] : c.default;
    return {
      key: c.key,
      desc: c.desc,
      value: vt(h),
      def: vt(c.default),
      unit: c.meta.unit ?? "",
      changed: vt(h) !== vt(c.default)
    };
  });
  return { inputs: o, outputs: a, params: r };
}
const eb = Ht`
  .bh { gap: 10px; container-type: inline-size; }
  .bh-dir { display: none; }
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
  @container (max-width: 560px) {
    .bh-cols, .bh-grid { grid-template-columns: minmax(0, 1fr) 14px minmax(72px, auto) 14px minmax(0, 1fr); }
    .bh-body { padding: 6px 4px 10px; gap: 2px; }
    .bh-body .pn { font-size: 11px; }
    .bh-param { grid-template-columns: 1fr; gap: 2px; }
  }
  /* Long port names (class bh-list, set by the dialog) or a dialog too narrow for the block drawing: inputs list, then outputs list. */
  .bh-list .bh-cols { display: none; }
  .bh-list .bh-grid { grid-template-columns: minmax(0, 1fr); }
  .bh-list .bh-grid > .bh-pin, .bh-list .bh-grid > .bh-body { display: none; }
  .bh-list .bh-txt:empty { display: none; }
  .bh-list .bh-txt.in { order: 1; }
  .bh-list .bh-txt.out { order: 2; }
  .bh-list .bh-txt.in, .bh-list .bh-txt.out { text-align: left; padding: 6px 0 6px 8px; border-left: 3px solid var(--yaac-border, #8884); }
  .bh-list .bh-txt.out { border-left-style: dashed; }
  .bh-list .bh-dir { display: inline-block; margin-right: 6px; font-size: 11px; color: var(--yaac-muted); text-transform: uppercase; }
  @container (max-width: 460px) {
    .bh-cols { display: none; }
    .bh-grid { grid-template-columns: minmax(0, 1fr); }
    .bh-grid > .bh-pin, .bh-grid > .bh-body { display: none; }
    .bh-txt:empty { display: none; }
    .bh-txt.in { order: 1; }
    .bh-txt.out { order: 2; }
    .bh-txt.in, .bh-txt.out { text-align: left; padding: 6px 0 6px 8px; border-left: 3px solid var(--yaac-border, #8884); }
    .bh-txt.out { border-left-style: dashed; }
    .bh-dir { display: inline-block; margin-right: 6px; font-size: 11px; color: var(--yaac-muted); text-transform: uppercase; }
  }
`, ls = "FACADE", ho = ["ovh_depth", "ovh_height", "wall_l_depth", "wall_l_height", "wall_r_x", "wall_r_depth", "wall_r_height"], Aa = ["win_x", "win_w", "win_bottom", "win_top"], Us = 16, Mo = 180, Ie = (s) => s * Math.PI / 180, Jl = (s) => s * 180 / Math.PI, cs = (s, t) => (s % t + t) % t;
function Ad(s, t, e) {
  const n = s / 864e5 + 24405875e-1 - 2451545, i = Ie(cs(357.529 + 0.98560028 * n, 360)), o = cs(280.459 + 0.98564736 * n, 360), a = Ie(cs(o + 1.915 * Math.sin(i) + 0.02 * Math.sin(2 * i), 360)), r = Ie(23.439 - 36e-8 * n), c = Math.atan2(Math.cos(r) * Math.sin(a), Math.cos(a)), h = Math.asin(Math.sin(r) * Math.sin(a)), u = cs(18.697374558 + 24.06570982441908 * n, 24), d = Ie(u * 15 + e) - c, p = Ie(t), m = Math.sin(p) * Math.sin(h) + Math.cos(p) * Math.cos(h) * Math.cos(d), v = Jl(Math.asin(Math.max(-1, Math.min(1, m)))), f = Math.atan2(-Math.sin(d), Math.tan(h) * Math.cos(p) - Math.sin(p) * Math.cos(d));
  return { elev: v, az: cs(Jl(f), 360) };
}
function pi(s, t) {
  return cs(s - t + 180, 360) - 180;
}
function Oa(s, t = Mo) {
  const e = s.facade_az;
  return typeof e == "number" && Number.isFinite(e) ? e : t;
}
function Od(s, t, e, n, i = Mo) {
  const o = (_) => {
    const N = s[_];
    return typeof N == "number" && Number.isFinite(N) ? N : 0;
  }, { win_x: a, win_w: r, win_bottom: c, win_top: h } = t, u = (_, N) => Array.from({ length: Us }, ($, z) => {
    const H = a + (z + 0.5) / Us * r;
    return { x0: a + z / Us * r, x1: a + (z + 1) / Us * r, bot: _(H), top: N };
  }), d = pi(n, Oa(s, i));
  if (e <= 0 || Math.abs(d) >= 89.5) return { lit: 0, strips: u(() => c, c) };
  if (!Object.keys(s).length || h <= c) return { lit: 1, strips: h > c ? u(() => c, h) : [] };
  const p = Math.tan(Ie(e));
  let m = h;
  o("ovh_depth") > 0 && (m = Math.min(m, (o("ovh_height") || h) - o("ovh_depth") * p / Math.cos(Ie(d))));
  const v = d < 0 ? "l" : "r", f = o(`wall_${v}_depth`), w = o(`wall_${v}_height`), y = o("wall_r_x"), b = Math.sin(Ie(Math.abs(d))), k = u((_) => {
    const N = d < 0 ? _ : y - _;
    let $ = c;
    return f > 0 && (d < 0 || y > 0) && b > 0.01 && N < f * b / Math.cos(Ie(d)) && ($ = Math.max($, (w || 1 / 0) - Math.max(N, 0) * p / b)), $;
  }, m), M = k.reduce((_, N) => _ + Math.max(0, N.top - N.bot), 0);
  return { lit: Math.min(M / Us / (h - c), 1), strips: k };
}
function nb(s, t, e, n, i = Mo) {
  return Od(s, t, e, n, i).lit;
}
const Vs = (s) => typeof s == "number" && Number.isFinite(s) ? s : 0;
function Td(s) {
  return Array.isArray(s) ? s.filter((t) => !!t && typeof t == "object" && !Array.isArray(t)).map((t) => ({ name: typeof t.name == "string" ? t.name : "", win_x: Vs(t.win_x), win_w: Vs(t.win_w), win_bottom: Vs(t.win_bottom), win_top: Vs(t.win_top) })) : [];
}
function Xl(s) {
  const t = s.trim();
  if (!t) return [];
  const e = Yn(t);
  return e.ok && Array.isArray(e.value) ? Td(e.value) : null;
}
function sb(s) {
  return JSON.stringify(s);
}
function ib(s) {
  const t = {};
  for (const n of ho) t[n] = Qt(String(s[n] ?? "")) ?? 0;
  const e = Qt(String(s.facade_az ?? ""));
  return t.facade_az = e, t;
}
function Ui(s, t) {
  const e = s.name.trim();
  return e ? `${t + 1} ${e}` : String(t + 1);
}
function ob(s, t) {
  const e = s[s.length - 1];
  return e ? { name: t, win_x: ab(e.win_x + e.win_w), win_w: e.win_w, win_bottom: e.win_bottom, win_top: e.win_top } : { name: t, win_x: 0, win_w: 1, win_bottom: 0, win_top: 2 };
}
const ab = (s) => Math.round(s * 1e3) / 1e3;
function Zl(s) {
  const t = Aa.filter((e) => !(s[e] >= 0));
  return s.win_top <= s.win_bottom && t.push("top"), t;
}
function Zo(s, t) {
  const e = (c) => Math.max(0, Vs(s[c])), n = t.map((c) => c.win_x + c.win_w), i = Math.min(0, ...t.map((c) => c.win_x)), o = Math.max(i + 1, e("wall_r_x"), ...n), a = Math.max(0.5, e("ovh_depth"), e("wall_l_depth"), e("wall_r_depth")), r = Math.max(2, e("ovh_height"), e("wall_l_height"), e("wall_r_height"), ...t.map((c) => c.win_top));
  return { x0: i, x1: o, depth: a, height: r };
}
function Yl(s, t) {
  const e = Ie(s - t);
  return { dx: Math.sin(e), dy: -Math.cos(e) };
}
function Pd(s, t) {
  const [e, n, i] = s.split("-").map(Number);
  return new Date(e, (n || 1) - 1, i || 1, Math.floor(t / 60), t % 60).getTime();
}
function Cd(s) {
  const t = (e) => String(e).padStart(2, "0");
  return `${s.getFullYear()}-${t(s.getMonth() + 1)}-${t(s.getDate())}`;
}
function rb(s) {
  const t = (e) => String(e).padStart(2, "0");
  return `${t(Math.floor(s / 60))}:${t(s % 60)}`;
}
var lb = Object.defineProperty, Qn = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && lb(t, e, i), i;
};
const De = 360, de = 26, ie = 0.14, Ei = 0.55, Me = (s) => (Math.round(s * 10) / 10).toFixed(1), Ql = (s) => `${Math.round(s * 100)} %`, tc = { lat: 48.14, lon: 11.58 }, Mr = class Mr extends Zt {
  constructor() {
    super(...arguments), this.geo = {}, this.windows = [], this.lat = null, this.lon = null, this.date = Cd(/* @__PURE__ */ new Date()), this.minutes = Math.round(((/* @__PURE__ */ new Date()).getHours() * 60 + (/* @__PURE__ */ new Date()).getMinutes()) / 5) * 5, this.view = "front", this.pendingMinutes = null, this.onTime = (t) => {
      const e = this.pendingMinutes === null;
      this.pendingMinutes = Number(t.target.value), e && requestAnimationFrame(() => {
        this.pendingMinutes !== null && (this.minutes = this.pendingMinutes), this.pendingMinutes = null;
      });
    };
  }
  /** Sun position of the preview time. */
  sun() {
    const t = this.lat ?? tc.lat, e = this.lon ?? tc.lon, { elev: n, az: i } = Ad(Pd(this.date, this.minutes), t, e), o = pi(i, Oa(this.geo));
    return { elev: n, az: i, g: o, on: n > 0 && Math.abs(o) < 89.5 };
  }
  render() {
    const t = this.sun(), e = this.windows.map((o) => Od(this.geo, o, t.elev, t.az)), n = [
      ["front", l("Inside"), l("View from inside")],
      ["top", l("Top"), l("Top view (outside up)")],
      ["side", l("Side"), l("Side cut (outside right)")]
    ], i = this.view === "top" ? this.topView(t, e) : this.view === "side" ? this.sideView(t) : this.frontView(e);
    return g`<div class="bar"><div class="tabs" role="tablist" aria-label=${l("Drawing")}>
        ${n.map(
      ([o, a, r]) => g`<button type="button" role="tab" title=${r} aria-selected=${this.view === o ? "true" : "false"}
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
    return g`<div class="preview">
      <div class="when">
        <input id="fd" type="date" aria-label=${l("Date")} .value=${this.date} @change=${(o) => this.date = o.target.value || this.date} />
        <label for="ft" class="time">${rb(this.minutes)}</label>
        <input id="ft" type="range" min="0" max="1439" step="1" .value=${String(this.minutes)} aria-label=${l("Time")}
          @input=${this.onTime} />
      </div>
      <div class="chips">
        ${this.windows.length ? this.windows.map(
      (o, a) => g`<span class="chip ${e[a].lit > 0 ? "sunny" : ""}" title=${l("sunlit")}>${Ui(o, a)} <b>${Ql(e[a].lit)}</b></span>`
    ) : g`<span class="readout">${l("Add windows to see the sunlit share of the glass.")}</span>`}
      </div>
      <div class="readout">
        ${l("Sun elevation {elev}°, azimuth {az}°", { elev: Me(t.elev), az: Me(t.az) })} ·
        ${t.elev <= 0 ? l("below the horizon") : t.on ? `${Math.round(Math.abs(t.g))}° ${n}` : l("not on the facade")}
        ${i ? g` · ${l("facade azimuth empty: preview with {az}°", { az: Mo })}` : C}
        ${this.lat === null ? g` · ${l("location unknown: preview for Munich")}` : C}
      </div>
    </div>`;
  }
  // -- top view: x to the right, outward up, room below the glass line ------------------
  topView(t, e) {
    const n = this.geo, i = Zo(n, this.windows), o = i.x0 - ie - 0.3, a = i.x1 + ie + 0.3, r = (De - 2 * de) / (a - o), c = i.depth + 0.4, h = de + 26, u = Math.round((c + Ei) * r + h + de), d = ($) => de + ($ - o) * r, p = ($) => h + (c - $) * r, m = ($) => Math.max(0, Number(n[$]) || 0), v = m("wall_r_x") || i.x1, f = Oa(n), w = ($, z, H, G) => z > 0 ? D`<rect class="wall ${H > 0 ? "low" : ""}" x=${d($)} y=${p(z)} width=${ie * r} height=${z * r} />
          <text class="lbl mid" x=${d($ + ie / 2)} y=${p(z) - 4}>${G} ${Me(z)} m</text>` : C, y = De - 12, b = 6, x = Yl(0, f), k = Yl(t.az, f), M = { x: d((i.x0 + v) / 2), y: p(i.depth / 2) }, _ = Math.min(De, u) / 2 - 16, N = { x: M.x + k.dx * _, y: M.y + k.dy * _ };
    return D`<svg viewBox="0 0 ${De} ${u}" role="img" aria-label=${l("Top view (outside up)")}>
      <rect class="room" x=${d(o)} y=${p(0)} width=${(a - o) * r} height=${Ei * r} />
      <text class="lbl" x=${d(o) + 4} y=${p(-Ei) - 4}>${l("inside")}</text>
      ${m("ovh_depth") > 0 ? D`<rect class="ceil" x=${d(Math.min(0, i.x0))} y=${p(m("ovh_depth"))} width=${(v - Math.min(0, i.x0)) * r} height=${m("ovh_depth") * r} />
          <text class="lbl end" x=${d(v) - 6} y=${p(m("ovh_depth")) + 12}>${l("ceiling")} ${Me(m("ovh_depth"))} m</text>` : C}
      ${t.on ? this.windows.map(($) => {
      const z = d($.win_x + $.win_w / 2);
      return D`<line class="ray" x1=${z} y1=${p(0)} x2=${z + k.dx * 2 * _} y2=${p(0) + k.dy * 2 * _} />`;
    }) : C}
      ${w(-ie, m("wall_l_depth"), m("wall_l_height"), l("left"))}
      ${m("wall_r_x") > 0 ? w(m("wall_r_x"), m("wall_r_depth"), m("wall_r_height"), l("right")) : C}
      <line class="glassline" x1=${d(o)} y1=${p(0)} x2=${d(a)} y2=${p(0)} />
      ${this.windows.map(($, z) => {
      const H = d($.win_x), G = d($.win_x + $.win_w);
      return D`<line class="glass-top" x1=${H + 1} y1=${p(0)} x2=${G - 1} y2=${p(0)} />
          ${e[z].lit > 0 ? D`<line class="glass-top" style="stroke:#facc15" x1=${H + 1} y1=${p(0)} x2=${H + 1 + (G - H - 2) * e[z].lit} y2=${p(0)} />` : C}
          <text class="lbl mid" x=${(H + G) / 2} y=${p(0) + 14}>${Ui($, z)}</text>`;
    })}
      <circle cx=${d(0)} cy=${p(0)} r="3" fill="var(--yaac-error)" />
      <g class="compass">
        <circle cx=${y - 10} cy=${b + 10} r="14" />
        <line class="needle" x1=${y - 10} y1=${b + 10} x2=${y - 10 + x.dx * 11} y2=${b + 10 + x.dy * 11} />
        <text class="lbl strong mid" x=${y - 10 + x.dx * 22} y=${b + 13 + x.dy * 22}>N</text>
      </g>
      <text class="lbl strong" x="8" y="18">↑ ${l("facade")} ${Math.round(f)}°</text>
      ${t.elev > 0 ? D`<circle class="sun ${t.on ? "" : "off"}" cx=${Math.min(De - 8, Math.max(8, N.x))} cy=${Math.min(u - 8, Math.max(8, N.y))} r="7" />` : C}
    </svg>`;
  }
  // -- view from inside: x to the right, height up --------------------------------------
  frontView(t) {
    const e = this.geo, n = Zo(e, this.windows), i = n.x0 - ie - 0.3, o = n.x1 + ie + 0.3, a = (De - 2 * de) / (o - i), r = n.height + 0.35, c = Math.round(r * a + 2 * de), h = (f) => de + (f - i) * a, u = (f) => de + (r - f) * a, d = (f) => Math.max(0, Number(e[f]) || 0), p = d("wall_r_x") || n.x1, m = (f, w, y) => w > 0 ? D`<rect class="wall ${y > 0 ? "low" : ""}" x=${h(f)} y=${u(y || r)} width=${ie * a} height=${(y || r) * a} />` : C, v = d("ovh_depth") > 0 ? d("ovh_height") || Math.max(0, ...this.windows.map((f) => f.win_top)) : 0;
    return D`<svg viewBox="0 0 ${De} ${c}" role="img" aria-label=${l("View from inside")}>
      ${v > 0 ? D`<rect class="slab" x=${h(Math.min(0, n.x0))} y=${u(v + ie)} width=${(p - Math.min(0, n.x0)) * a} height=${ie * a} />
          <text class="lbl" x=${h(Math.min(0, n.x0)) + 4} y=${u(v + ie) - 4}>${l("ceiling")} ${Me(v)} m</text>` : C}
      ${m(-ie, d("wall_l_depth"), d("wall_l_height"))}
      ${d("wall_r_x") > 0 ? m(d("wall_r_x"), d("wall_r_depth"), d("wall_r_height")) : C}
      ${d("wall_l_depth") > 0 && d("wall_l_height") > 0 ? D`<text class="lbl" x=${h(0) + 3} y=${u(d("wall_l_height")) - 3}>${Me(d("wall_l_height"))} m</text>` : C}
      ${d("wall_r_x") > 0 && d("wall_r_depth") > 0 && d("wall_r_height") > 0 ? D`<text class="lbl end" x=${h(d("wall_r_x")) - 3} y=${u(d("wall_r_height")) - 3}>${Me(d("wall_r_height"))} m</text>` : C}
      ${this.windows.map((f, w) => f.win_top > f.win_bottom && f.win_w > 0 ? D`<rect class="glass" x=${h(f.win_x)} y=${u(f.win_top)} width=${f.win_w * a} height=${(f.win_top - f.win_bottom) * a} />
          ${t[w].strips.map((b) => {
      const x = Math.max(b.bot, f.win_bottom), k = Math.min(b.top, f.win_top);
      return k > x ? D`<rect class="lit" x=${h(b.x0)} y=${u(k)} width=${(b.x1 - b.x0) * a + 0.4} height=${(k - x) * a} />` : C;
    })}
          <text class="lbl strong mid" x=${h(f.win_x + f.win_w / 2)} y=${u(f.win_top) + 12}>${Ui(f, w)}</text>
          <text class="lbl strong mid" x=${h(f.win_x + f.win_w / 2)} y=${u(f.win_bottom) - 6}>${Ql(t[w].lit)}</text>` : C)}
      <line class="floor" x1=${h(i)} y1=${u(0)} x2=${h(o)} y2=${u(0)} />
      <circle cx=${h(0)} cy=${u(0)} r="3" fill="var(--yaac-error)" />
      <text class="lbl" x=${h(0) + 5} y=${u(0) + 13}>x = 0</text>
      ${d("wall_r_x") > 0 ? D`<text class="lbl end" x=${h(d("wall_r_x"))} y=${u(0) + 13}>${Me(d("wall_r_x"))} m</text>` : C}
    </svg>`;
  }
  // -- side cut: out from the glass to the right, height up; the sun's profile ray --------
  sideView(t) {
    const e = this.geo, n = Zo(e, this.windows), i = (x) => Math.max(0, Number(e[x]) || 0), o = n.depth + 0.6, a = -Ei, r = n.height + 0.35, c = Math.min((De - 2 * de) / (o - a), 150 / r), h = Math.round(r * c + 2 * de), u = (x) => de + (x - a) * c + (De - 2 * de - (o - a) * c) / 2, d = (x) => de + (r - x) * c, p = Math.max(0, ...this.windows.map((x) => x.win_top)), m = this.windows.length ? Math.min(...this.windows.map((x) => x.win_bottom)) : 0, v = i("ovh_depth"), f = v > 0 ? i("ovh_height") || p : 0, w = t.on ? Math.tan(t.elev * Math.PI / 180) / Math.cos(t.g * Math.PI / 180) : 0, y = v > 0 && t.on ? f - v * w : p, b = Math.min(p, y);
    return D`<svg viewBox="0 0 ${De} ${h}" role="img" aria-label=${l("Side cut (outside right)")}>
      <rect class="room" x=${u(a)} y=${d(r)} width=${-a * c} height=${r * c} />
      <text class="lbl" x=${u(a) + 4} y=${d(r) + 12}>${l("inside")}</text>
      ${v > 0 ? D`<rect class="slab" x=${u(0)} y=${d(f + ie)} width=${v * c} height=${ie * c} />
          <text class="lbl end" x=${u(v)} y=${d(f) + 12}>${Me(v)} m · ${Me(f)} m</text>` : C}
      ${p > m ? D`<rect class="glass" x=${u(0) - 3} y=${d(p)} width="6" height=${(p - m) * c} />` : C}
      ${t.on && b > m ? D`<rect class="lit" x=${u(0) - 3} y=${d(b)} width="6" height=${(b - m) * c} />` : C}
      ${t.on ? D`<line class="ray" x1=${u(0)} y1=${d(Math.max(m, b))} x2=${u(o)} y2=${d(Math.max(m, b) + (o - 0) * w)} />` : C}
      <line class="floor" x1=${u(a)} y1=${d(0)} x2=${u(o)} y2=${d(0)} />
      ${t.on ? D`<text class="lbl end" x=${u(o) - 2} y=${d(0) - 4}>${l("profile angle {p}°", { p: Me(Math.atan(w) * 180 / Math.PI) })}</text>` : C}
    </svg>`;
  }
};
Mr.styles = Ht`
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
let je = Mr;
Qn([
  F({ attribute: !1 })
], je.prototype, "geo");
Qn([
  F({ attribute: !1 })
], je.prototype, "windows");
Qn([
  F({ attribute: !1 })
], je.prototype, "lat");
Qn([
  F({ attribute: !1 })
], je.prototype, "lon");
Qn([
  L()
], je.prototype, "date");
Qn([
  L()
], je.prototype, "minutes");
Qn([
  L()
], je.prototype, "view");
It("yaac-facade-view", je);
var cb = Object.defineProperty, gt = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && cb(t, e, i), i;
};
const as = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, Yo = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, Qo = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, _r = class _r extends Pe {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.baseUrl = "", this.liveInputs = {}, this.liveOutputs = {}, this.typeActions = !1, this.typeSheet = !1, this.codePolicy = null, this.site = null, this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.touchedCurves = /* @__PURE__ */ new Set(), this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.tp = {}, this.hexDraft = null, this.copied = !1, this.help = !1, this.winDraft = {}, this.descOpen = !1, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !this.multiline(t.composedPath()[0])) && (t.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = ji(this.entry, this.block.params);
    const t = this.block.params, e = this.rawFrom(t);
    this.raw = e;
    const n = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(t, o.key));
    this.fields.some((o) => o.kind === "json") && wf().then(() => {
      const o = { ...this.raw };
      for (const a of n) o[a.key] === JSON.stringify(t[a.key]) && (o[a.key] = Uo(t[a.key]));
      this.raw = o;
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1, this.tp = { ...this.block.tparams ?? {} };
    const i = this.entry.code;
    if (i) {
      this.code = String(t.code ?? this.entry.params.code ?? ""), this.portsBefore = Yp("ports" in t ? t : this.entry.params, i.reserved), this.ports = this.portsBefore;
      const o = cf(Rh(i, t.limits), this.ports, this.code);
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
      n.kind === "bool" ? e[n.key] = !!o : n.kind === "json" ? e[n.key] = i ? Uo(o) : "" : n.kind === "optional" ? e[n.key] = o == null ? "" : n.type === "BOOL" ? String(!!o) : vt(o) : n.kind === "number" ? e[n.key] = i ? vt(o) : "" : e[n.key] = String(o ?? "");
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
    if (this.entry.type === ln) {
      const e = String(this.raw[Fe] ?? "");
      return this.fields.map((n) => n.meta.group ? { ...n, default: Vp(this.entry, e, n.key) } : n);
    }
    if (!this.entry.code) return this.fields;
    const t = eo(this.entry, { ports: is(this.ports) });
    return ji(t, {}).filter((e) => e.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((t) => t.from !== void 0 && this.wired.has(t.from)).map((t) => t.name)) : this.wired;
  }
  rawConst(t, e) {
    return t.type === "BOOL" ? !!e : e == null ? "" : t.type === "DATA" ? JSON.stringify(e) : t.type === "TEXT" ? String(e) : vt(e);
  }
  parsed() {
    return this.currentFields().map((t) => ({ f: t, r: Gl(this.entry.type, t.key) ? Ky(String(this.rawOf(t)), String(t.default ?? "")) : this.isCurve(t) ? Qh(String(this.rawOf(t)), String(t.default)) : this.checkBlinds(t, bl(t, this.rawOf(t))) }));
  }
  /** BLINDS: `blinds` and `texts` are checked like the engine (names, count, text keys). */
  checkBlinds(t, e) {
    if (this.entry.type !== va || !e.ok || e.value === void 0) return e;
    const n = t.key === "blinds" ? (() => {
      const i = oo(JSON.stringify(e.value));
      return i.ok ? dd(i.rows) : [l("Not valid JSON or YAML")];
    })() : t.key === "profiles" ? (() => {
      const i = ud(JSON.stringify(e.value));
      return i.ok ? fd(i.rows, this.cfgSchema) : [l("Not valid JSON or YAML")];
    })() : t.key === "texts" ? (() => {
      const i = md(JSON.stringify(e.value));
      return i.ok ? gd(i.rows) : [l("Not valid JSON or YAML")];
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
    if (n && !t && hf(n, this.block.params.limits, i)) {
      this.confirmLimits = !0;
      return;
    }
    const o = Un in this.block.params ? { [Un]: this.block.params[Un] } : {};
    n && (o.code = this.code, o.ports = is(this.ports), o.limits = Ii(n, i));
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
    this.entry.retain && (h.retain = this.retain), this.typeSheet && (h.tparams = this.tparamsNow()), n && (h.portMap = af(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: h }));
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
    this.raw = { ...this.raw, [t]: e }, Gl(this.entry.type, t) && (this.touchedCurves = /* @__PURE__ */ new Set([...this.touchedCurves, t]));
  }
  renderInput(t, e) {
    var h;
    const n = this.rawOf(t), i = t.input && this.wiredNow().has(t.key), o = (u) => this.set(t.key, u.target.value), a = (u) => this.set(t.key, u.detail.value);
    if (t.kind === "entity")
      return g`<yaac-entity-picker .value=${String(n)} .states=${this.states} .entityRole=${By(this.entry, t.key)}
        @change=${(u) => this.set(t.key, u.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return g`<label class="check"><input type="checkbox" .checked=${!!n} ?disabled=${i}
        @change=${(u) => this.set(t.key, u.target.checked)} />${l(n ? "1 (on)" : "0 (off)")}</label>`;
    if (t.kind === "choice")
      return g`<select .value=${String(n)} @change=${o}>
        ${t.meta.options.map((u) => g`<option value=${u} ?selected=${u === String(n)}>${u}</option>`)}</select>`;
    const r = this.entry.cfg && t.meta.group ? this.cfgPlaceholder(t) : null;
    if (t.kind === "optional" && t.type === "BOOL")
      return g`<select .value=${String(n)} @change=${o}>
        <option value="" ?selected=${n === ""}>${r ?? l("empty: hold last value")}</option>
        <option value="false" ?selected=${n === "false"}>${l("0 (off)")}</option>
        <option value="true" ?selected=${n === "true"}>${l("1 (on)")}</option></select>`;
    if ((this.entry.category === "ref" || this.entry.category === "jump") && t.key === "name")
      return g`<yaac-combo placeholder=${this.entry.category === "jump" ? l("e.g. sun_shading") : l("e.g. setpoint_living")} .value=${String(n)} .options=${this.refNames} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && ((h = t.meta.suggest) != null && h.length))
      return g`<yaac-combo .value=${String(n)} .options=${t.meta.suggest} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const u = Jy(String(n)), d = (m, v, f) => this.set(t.key, Xo(u.map((w, y) => y === m ? { ...w, [v]: f } : w))), p = (m, v, f, w) => g`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${w}" placeholder=${f} .value=${u[m][v]} @change=${(y) => d(m, v, y.target.value)} />`;
      return g`<div class="program">
        ${u.map(
        (m, v) => g`<div class="prow">
            ${p(v, "days", l("daily"), "7em")} ${p(v, "time", "06:00", "4.5em")} = ${p(v, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(t.key, Xo(u.filter((f, w) => w !== v)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, Xo([...u, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${e ? g`<input type="text" class="bad" .value=${String(n)} @input=${o} />` : C}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const u = String(this.raw.entity_id ?? "");
      return g`<yaac-combo .value=${String(n)} placeholder=${l("empty = state")} .options=${Ly(this.states, u)} @change=${a}></yaac-combo>`;
    }
    const c = r ?? (t.kind === "optional" ? l("empty: hold last value") : t.kind === "number" || t.kind === "json" ? l("Default {value}", { value: vt(t.default) }) : "");
    return t.kind === "json" ? g`<textarea rows=${Math.min(10, Math.max(2, String(n).split(`
`).length + 1))} spellcheck="false" class=${e ? "bad" : ""} .value=${String(n)} placeholder=${i ? l("wired") : c}
        ?disabled=${i} @input=${o}></textarea>` : g`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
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
    return g`<div class="tparam">
      <label class="check"><input type="checkbox" .checked=${e}
        @change=${(i) => n(i.target.checked ? "" : null)} />${l("Type parameter")}</label>
      ${e ? g`<input type="text" autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.tp[t.key]}
            placeholder=${l("Label on the block (empty = {name})", { name: t.key })} @input=${(i) => n(i.target.value)} />` : C}
    </div>`;
  }
  renderField(t, e) {
    const n = t.meta.unit ? g` <span class="unit">[${t.meta.unit}]</span>` : C;
    return g`<div class="row">
      <label title=${t.key}>${Yt(this.entry, t.key)}${n}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? g`<div class="err">${e}</div>` : C}
        ${t.desc || t.type === "DATA" || t.type === "TEXT" ? g`<div class="help">${t.desc || (t.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${t.input && this.wiredNow().has(t.key) ? ` · ${l("wired")}` : ""}</div>` : C}
        ${this.entry.type === oi && t.key === "webhook_id" ? this.renderWebhookUrl() : C}
        ${this.typeSheet && !t.input ? this.renderTypeParam(t) : C}
      </div>
    </div>`;
  }
  /** Full URL of a webhook block with a copy button (from the id as typed). */
  renderWebhookUrl() {
    const t = String(this.raw.webhook_id ?? "").trim();
    if (!t) return g`<div class="help">${l("The id is made when the plan is saved.")}</div>`;
    const e = Uf(t, this.baseUrl || location.origin), n = () => {
      var i;
      return void ((i = navigator.clipboard) == null ? void 0 : i.writeText(e).then(() => this.copied = !0).catch(() => {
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
    const t = Object.entries(this.entry.outputs).filter(([, n]) => co(n));
    if (!t.length || this.entry.type.startsWith("OUT_")) return C;
    const e = (n, i, o) => {
      var a;
      return g`<input autocomplete="off" data-1p-ignore data-lpignore="true"
      type="text" .value=${((a = this.expose[n]) == null ? void 0 : a[i]) ?? ""} placeholder=${o}
      @input=${(r) => this.setExpose(n, { ...this.expose[n], [i]: r.target.value })} />`;
    };
    return g`<h3>${l("Expose as HA sensor")}</h3>
      ${t.map(([n, i]) => {
      const o = n in this.expose;
      return g`<div class="row">
          <label class="check"><input type="checkbox" .checked=${o}
            @change=${(a) => this.setExpose(n, a.target.checked ? {} : null)} />${Yt(this.entry, n)}</label>
          <div>
            ${o ? g`${e(n, "name", l("Name (empty = plan, block, output)"))}
                  ${i === "BOOL" ? C : e(n, "unit", l("Unit, e.g. °C"))}
                  <div class="help">${i === "BOOL" ? "binary_sensor" : "sensor"}, ${l("entity ID follows the name")}</div>` : g`<div class="help">${i}</div>`}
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
    return this.entry.retain ? g`<h3>${l("Restart")}</h3>
      <label class="check"><input type="checkbox" .checked=${this.retain}
        @change=${(t) => this.retain = t.target.checked} />${l("Keep state across HA restarts (retain)")}</label>
      <div class="help">${this.retain ? l("Continues where it stopped (time while HA is off does not count)") : l("Starts from scratch after a restart")}</div>` : C;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs).filter(([, e]) => co(e));
    return t.length ? g`<h3>${l("Manual mode")}</h3>
      ${t.map(([e, n]) => {
      const i = this.hand[e], o = n === "BOOL" ? g`<label class="check"><input type="checkbox" .checked=${!!(i != null && i.value)}
                @change=${(a) => this.setHand(e, { value: a.target.checked })} />${l("Manual value 1")}</label>` : g`<input type="number" step="any" autocomplete="off" data-1p-ignore data-lpignore="true"
                .value=${(i == null ? void 0 : i.value) === null || (i == null ? void 0 : i.value) === void 0 ? "" : String(i.value)} placeholder=${l("Manual value")}
                @input=${(a) => {
        const r = parseFloat(a.target.value);
        this.setHand(e, { value: Number.isFinite(r) ? r : 0 });
      }} />`;
      return g`<div class="row">
          <label class="check"><input type="checkbox" .checked=${!!(i != null && i.on)}
            @change=${(a) => this.setHand(e, { on: a.target.checked })} />${Yt(this.entry, e)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(i != null && i.ha)}
              @change=${(a) => this.setHand(e, { ha: a.target.checked })} />${l("Controllable in HA")}</label>
            <div class="help">${i != null && i.on ? l("Output is at the manual value") : l("Automatic")}${i != null && i.ha ? ` · ${l("switch “… Manual” + {kind} “… Manual value”", { kind: n === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : C;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const n = this.liveInputs[e];
      if (this.wired.has(e) && typeof n == "number") return n;
      const i = this.fields.find((r) => r.key === e), o = i ? bl(i, this.raw[e]) : null, a = o != null && o.ok && typeof o.value == "number" ? o.value : Number((i == null ? void 0 : i.default) ?? 0);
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
  /** BLINDS: table of the blinds and the own texts, synced with the two JSON fields below. */
  renderBlinds() {
    const t = this.fields.find((e) => e.key === "blinds");
    return g`<h3>${l("Blinds")}</h3>
      <yaac-blinds-editor .blinds=${String(this.raw.blinds ?? "")} .profiles=${String(this.raw.profiles ?? "")} .schema=${this.cfgSchema} .texts=${String(this.raw.texts ?? "")} .fallback=${t == null ? void 0 : t.default}
        @change=${(e) => {
      const { key: n, value: i } = e.detail, o = Yn(i);
      this.set(n, o.ok ? Uo(o.value) : i);
    }}></yaac-blinds-editor>
      <div class="help">${l("One row per blind. The name is used in the status (pos_<name>, why_<name>); the order is the order in the block.")}</div>
      <div class="tparam"><button type="button" class="link" @click=${() => this.dispatchEvent(new CustomEvent("yaac-blinds-demo", { bubbles: !0, composed: !0, detail: { id: this.block.id } }))}>${l("Blinds demo…")}</button>
        <span class="help">${l("Runs this block on a simulated day (the plan as saved in the editor; apply changes first).")}</span></div>`;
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
   * SETPOINT_LEARN: the heating and cooling offset curves over the outdoor temperature in the
   * curve editor (online the learned ones); an edit goes to ``curve_heat``/``curve_cool`` and the
   * block takes it over.
   */
  renderLearnCurves() {
    const t = this.liveInputs.AT, e = { curve_heat: l("Heating offset curve"), curve_cool: l("Cooling offset curve") }, n = Ea.some((i) => typeof this.liveOutputs[i.output] == "string");
    return g`${Ea.map((i) => {
      const o = Gy({
        param: String(this.raw[i.key] ?? ""),
        touched: this.touchedCurves.has(i.key),
        live: this.liveOutputs[i.output],
        flat: qy(this.raw.at_min, this.raw.at_max, this.raw.at_step, this.raw[i.ofs])
      });
      return g`<h3>${e[i.key]}</h3>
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
    const n = this.wiredNow(), i = this.entry.input_defaults, o = Sm(this.raw, n, this.liveInputs, i, e), a = xo(o, e), r = ir(o, e), c = hi(o.slice(0, 3).map((f) => f ?? 0)), h = e.channels.every((f) => n.has(f)), u = nr.every((f) => n.has(f)), d = this.hexDraft ?? nd(o) ?? "", p = this.hexDraft !== null && !sr(this.hexDraft), m = (f, w = null) => {
      this.hexDraft = w, f && (this.raw = f);
    }, v = (f, w) => {
      const y = n.has(f), b = o[w], x = y ? void 0 : t.get(f);
      return g`<div class="mix-row">
        <label for="mix-${f}" title=${f}>${Yt(this.entry, f)}</label>
        <input id="mix-${f}" type="range" min="0" max=${fi(f, e)} step="1" class="ch-${f}" .value=${String(b ?? 0)} ?disabled=${y}
          aria-label=${Yt(this.entry, f)} @input=${(k) => m(or(this.raw, n, f, Number(k.target.value), e))} />
        <input type="text" inputmode="numeric" class="num ${x ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${Yt(this.entry, f)} ?disabled=${y}
          .value=${y ? b === null ? "" : String(b) : String(this.raw[f] ?? "")}
          placeholder=${y ? "–" : vt(i[f])} title=${y ? l("wired") : l("Default {value}", { value: vt(i[f]) })}
          @input=${(k) => m(Mm(this.raw, n, f, k.target.value, e))} />
        <span class="help">${y ? b === null ? l("wired") : `${l("wired")} · ${l("live")}` : C}</span>
        ${x ? g`<div class="err">${x}</div>` : C}
      </div>`;
    };
    return g`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${a ? "" : "unknown"}" style=${a ? `background:${a};color:${sd(a)}` : ""}
            title=${e.type === ci ? l("Approximation of the light (RGB, white channels and brightness)") : ""}>${r ?? "?"}</div>
          <input type="color" .value=${c} ?disabled=${u} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(f) => m(Cl(this.raw, n, f.target.value))} />
          <input type="text" class="hex ${p ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${d} ?disabled=${u}
            @input=${(f) => {
      const w = f.target.value;
      m(Cl(this.raw, n, w), w);
    }}
            @change=${() => {
      p || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${e.channels.map(v)}</div>
        <div class="help">${h ? l("All channels are wired: the color comes from the inputs.") : e.channels.some((f) => n.has(f)) ? l("Only the unwired channels are set here; wired channels follow their wire.") : e.type === ci ? l("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  // -- Balcony / facade -------------------------------------------------------------
  /** FACADE windows as typed (the raw ``windows`` text; unparseable = none). */
  facadeWindows() {
    return Xl(String(this.raw.windows ?? "")) ?? [];
  }
  setWindows(t, e = {}) {
    this.winDraft = e, this.set("windows", sb(t));
  }
  /** One window cell typed: kept as text, the window takes the number when it parses. */
  typeWindowCell(t, e, n, i) {
    const o = t.map((a) => ({ ...a }));
    if (n === "name") o[e].name = i;
    else {
      const a = Qt(i);
      a !== null && (o[e][n] = a);
    }
    this.setWindows(o, n === "name" ? this.winDraft : { ...this.winDraft, [`${e}:${n}`]: i });
  }
  /** FACADE: a window cell does not parse or a window is not valid (Apply is disabled). */
  facadeProblems() {
    return Object.values(this.winDraft).some((t) => Qt(t) === null || Qt(t) < 0) ? !0 : this.facadeWindows().some((t) => Zl(t).length > 0);
  }
  /** FACADE: facade azimuth, one drawing (tabs) with the sun preview, the window table, the balcony collapsed. */
  renderFacade(t) {
    var p, m;
    const e = this.facadeWindows(), n = Xl(String(this.raw.windows ?? "")) === null, i = new Map(this.fields.map((v) => [v.key, v])), o = (v) => {
      const f = i.get(v);
      if (!f) return C;
      const w = t.get(v);
      return g`<div class="fac-field">
        <label title=${f.desc}>${v}${f.meta.unit ? g` <span class="unit">[${f.meta.unit}]</span>` : C}</label>
        ${this.renderInput(f, w)}
        ${w ? g`<div class="err">${w}</div>` : C}
      </div>`;
    }, a = i.get("facade_az"), r = t.get("facade_az"), c = ib(this.raw), h = (v) => Number(c[v]) || 0, u = [
      h("ovh_depth") > 0 ? `${l("ceiling")} ${vt(h("ovh_depth"))} m` : "",
      h("wall_l_depth") > 0 ? `${l("left")} ${vt(h("wall_l_depth"))} m` : "",
      h("wall_r_x") > 0 && h("wall_r_depth") > 0 ? `${l("right")} ${vt(h("wall_r_depth"))} m` : ""
    ].filter(Boolean), d = ho.some((v) => t.get(v));
    return g`<h3>${l("Balcony / facade")}</h3>
      ${a ? g`<div class="fac-az">
            <label for="fac-az">facade_az <span class="unit">[°]</span></label>
            <input id="fac-az" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""}
              .value=${String(this.raw.facade_az ?? "")} placeholder=${l("empty")} @input=${(v) => this.set("facade_az", v.target.value)} />
            <div class="help">${a.desc}</div>
            ${r ? g`<div class="err">${r}</div>` : C}
          </div>` : C}
      <yaac-facade-view .geo=${c} .windows=${e} .lat=${((p = this.site) == null ? void 0 : p.lat) ?? null} .lon=${((m = this.site) == null ? void 0 : m.lon) ?? null}></yaac-facade-view>
      <details class="grp" ?open=${d}>
        <summary>${l("Balcony: ceiling and side walls")}<span class="sum">${u.length ? u.join(" · ") : l("none")}</span></summary>
        <div class="help">${l("All lengths in metres. Reference point (red dot): the inner face of the left wall at the glass, on the floor, seen from inside looking out; x runs to the right. Depth 0 = no wall or ceiling, wall height 0 = higher than the windows.")}</div>
        <div class="fac-fields">${ho.map(o)}</div>
      </details>
      ${this.renderFacadeWindows(e, n)}`;
  }
  /** FACADE window table: number, name, the four lengths, delete. */
  renderFacadeWindows(t, e) {
    const n = (i, o, a) => {
      const r = this.winDraft[`${i}:${a}`], c = r !== void 0 && (Qt(r) === null || Qt(r) < 0);
      return g`<input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "bad" : ""}
        aria-label="${Ui(o, i)} ${a}" .value=${r ?? String(o[a])}
        @input=${(h) => this.typeWindowCell(t, i, a, h.target.value)} />`;
    };
    return g`<h3>${l("Windows")}</h3>
      <div class="fac-win">
        <span class="hd wnum" title=${l("Window number: the window input of the blind template")}>#</span><span class="hd wname">${l("Name")}</span>${Aa.map((i) => g`<span class="hd">${i} [m]</span>`)}<span></span>
        ${t.map((i, o) => {
      const a = Zl(i);
      return g`<span class="wnum" title=${l("Window number: the window input of the blind template")}>${o + 1}</span>
            <input class="wname" type="text" autocomplete="off" data-1p-ignore data-lpignore="true" maxlength="40" .value=${i.name}
              aria-label=${l("Name of window {n}", { n: o + 1 })} @input=${(r) => this.typeWindowCell(t, o, "name", r.target.value)} />
            ${Aa.map((r) => n(o, i, r))}
            <button type="button" title=${l("Delete window")} aria-label=${l("Delete window")} @click=${() => this.setWindows(t.filter((r, c) => c !== o))}>✕</button>
            ${a.length ? g`<div class="err">${a.includes("top") ? l("win_top must be above win_bottom") : l("Lengths must be numbers ≥ 0")}</div>` : C}`;
    })}
      </div>
      ${e ? g`<div class="err">${l("Not valid JSON or YAML")}</div>` : C}
      <div class="fac-win-bar">
        <button type="button" class="port-add" ?disabled=${t.length >= 20}
          @click=${() => this.setWindows([...t, ob(t, "")])}>+ ${l("Window")}</button>
        <div class="help">${l("# = the window input of a blind (1 = first, 0 = none: the sun counts as on the glass). Removing a window renumbers the ones after it.")}</div>
      </div>`;
  }
  // -- Settings block -------------------------------------------------------------------
  /** Settings block: another kind has other settings; values of the old kind are dropped. */
  changeKind(t) {
    t !== this.raw[oe] && (this.entry = Ph(this.entry, { [oe]: t }), this.fields = ji(this.entry, { [oe]: t }), this.raw = this.rawFrom({ [oe]: t }));
  }
  /** Placeholder of an empty settings param of a reading block: from CFG, else the schema default. */
  cfgPlaceholder(t) {
    const e = qp(this.cfgSchema, t.key);
    if (e == null) return l("from CFG");
    const n = typeof e == "boolean" ? l(e ? "1 (on)" : "0 (off)") : vt(e);
    return l("from CFG / default: {value}", { value: n });
  }
  /** Settings params of a block that reads a Settings block: empty = the CFG value, else the default. */
  renderSettings(t) {
    const e = new Map(this.fields.map((n) => [n.key, n]));
    return g`<h3>${l("Settings (override)")}</h3>
      <div class="help">${l("Empty fields take the value of the Settings block at CFG, else the default. A value set here wins.")}</div>
      ${Kp(this.entry, this.cfgSchema).map(({ title: n, keys: i }) => {
      const o = i.filter((a) => this.raw[a] !== "" && this.raw[a] !== void 0);
      return g`<details class="grp cfg-group" ?open=${o.length > 0 || i.some((a) => t.get(a))}>
          <summary>${n || l("Settings")}${o.length ? g`<span class="dev-badge">${l("{n} changed", { n: o.length })}</span>` : C}
            <span class="sum">${o.join(", ")}</span></summary>
          ${i.map((a) => e.get(a)).filter((a) => !!a).map((a) => this.renderField(a, t.get(a.key)))}
        </details>`;
    })}`;
  }
  /** Settings block: kind, preset (if the kind has some), then one collapsible group per topic
   * with its deviations marked. */
  renderCfg(t) {
    var u, d;
    const e = this.entry, n = this.currentParams(), i = String(this.raw[Fe] ?? ""), o = String(this.raw[oe] ?? ""), a = new Map(this.currentFields().map((p) => [p.key, p])), r = ((u = e.meta[oe]) == null ? void 0 : u.options) ?? [], c = ((d = e.meta[Fe]) == null ? void 0 : d.options) ?? [""], h = qa(e, { [oe]: o });
    return g`<h3>${l("Settings")}</h3>
      <div class="cfg-preset">
        <label for="cfg-kind">${l("Kind")}</label>
        <select id="cfg-kind" class=${t.get(oe) ? "bad" : ""} @change=${(p) => this.changeKind(p.target.value)}>
          ${(r.includes(o) ? r : [...r, o]).map((p) => g`<option value=${p} ?selected=${p === o}>${Wp(e, p)}</option>`)}
        </select>
      </div>
      ${h ? g`<div class="help">${h.texts.text}</div>` : g`<div class="err">${l("Unknown kind {kind}", { kind: o })}</div>`}
      ${c.length > 1 ? g`<div class="cfg-preset">
            <label for="cfg-preset">${(h == null ? void 0 : h.texts.preset) || l("Preset")}</label>
            <select id="cfg-preset" @change=${(p) => this.set(Fe, p.target.value)}>
              ${c.map((p) => g`<option value=${p} ?selected=${p === i}>${Fp(e, p)}</option>`)}
            </select>
          </div>` : C}
      <div class="help">${l("Empty fields use the value shown in grey: the preset's, else the default. Only deviations are stored; a value set on the reading block (a blind's override input, an energy block's own setting) wins over these settings.")}</div>
      ${Up(e).map(({ title: p, keys: m }) => {
      const v = Gp(e, n, m);
      return g`<details class="grp cfg-group" ?open=${m.some((f) => t.get(f))}>
          <summary>${p}${v.length ? g`<span class="dev-badge">${l("{n} changed", { n: v.length })}</span>` : C}
            <span class="sum">${v.join(", ")}</span></summary>
          <div class="cfg-grid">${m.map((f) => this.renderCfgField(a.get(f), t.get(f), Nh(e, n, f)))}</div>
        </details>`;
    })}`;
  }
  renderCfgField(t, e, n) {
    const i = t.meta.unit ? g` <span class="unit">[${t.meta.unit}]</span>` : C, o = `cfg-${t.key}`, a = this.rawOf(t), r = t.kind === "bool" ? g`<input id=${o} type="checkbox" .checked=${!!a} @change=${(h) => this.set(t.key, h.target.checked)} />` : g`<input id=${o} type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e ? "bad" : ""}
            .value=${String(a)} placeholder=${t.default === null ? l("auto") : vt(t.default)}
            @input=${(h) => this.set(t.key, h.target.value)} />`, c = l(n === "set" ? "Changed here" : n === "preset" ? "Changed by the preset" : "Default");
    return g`<div class="cfg-field ${n ?? ""}" title=${c}>
      <label for=${o}>${t.key}${i}</label>
      ${r}
      ${e ? g`<div class="err">${e}</div>` : C}
      ${t.desc ? g`<div class="help">${t.desc}</div>` : C}
    </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? zy(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), n = new Map(e.map(({ f: u, r: d }) => [u.key, d.ok ? void 0 : d.error])), i = new Set(zh(t)), o = this.fields.filter((u) => !u.input && !i.has(u.key) && Fh(u, this.raw)), a = this.fields.filter((u) => u.input), r = this.idProblem(), c = this.wiredNow(), h = !!r || this.codeProblems() || t.type === ls && this.facadeProblems() || e.some(({ f: u, r: d }) => !d.ok && !(u.input && c.has(u.key)));
    return g`
      <div class="card ${t.code || t.type === ls || t.type === ln || t.type === "INTERP" || t.type === _a ? "wide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(u) => u.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>
          ${Zs(t.type) ? g`<button class="ghost-btn" title=${l("Documentation of this block (opens a new tab)")} @click=${() => _d(t.type)}>?</button>` : C}
          <button class="ghost-btn ${this.help ? "on" : ""}" title=${l("Help: what the inputs, outputs and parameters do")}
            aria-pressed=${this.help ? "true" : "false"} @click=${() => this.help = !this.help}>${Zs(t.type) ? "ⓘ" : "?"}</button>
          ${this.ghostButton()}</header>
        ${this.help ? this.renderHelp() : g`<div class="body">
          ${t.desc ? (t.type === ls || t.type === ln) && !this.descOpen ? g`<p class="desc clamp" title=${l("Show the whole description")} @click=${() => this.descOpen = !0}>${t.desc}</p>` : g`<p class="desc">${t.desc}</p>` : C}
          ${r ? g`<p class="err">${r}</p>` : C}
          ${this.blockId.trim() !== this.block.id && !r && Object.keys(this.block.expose ?? {}).length ? g`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : C}
          ${this.warning() ? g`<p class="warn">${this.warning()}</p>` : C}
          ${t.code ? this.renderCode() : C}
          ${t.type === "INTERP" ? this.renderCurve() : C}
          ${t.type === va ? this.renderBlinds() : C}
          ${t.type === _a ? this.renderLearnCurves() : C}
          ${o.length && t.type !== ls && t.type !== ln ? g`<h3>${l("Parameters")}</h3>${o.map((u) => this.renderField(u, n.get(u.key)))}` : C}
          ${t.type === ls ? this.renderFacade(n) : C}
          ${t.type === ln ? this.renderCfg(n) : C}
          ${i.size ? this.renderSettings(n) : C}
          ${gn(t.type) ? this.renderMixer(n, gn(t.type)) : C}
          ${a.length && !gn(t.type) ? g`<h3>${l("Constants at inputs")}</h3>${a.map((u) => this.renderField(u, n.get(u.key)))}` : C}
          ${t.type === "SCALE" ? this.renderScale() : C}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${t.type === "NOTE" ? l("Text") : t.type === "FRAME" ? l("Title") : l("Comment")}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2}
            placeholder=${t.type === "NOTE" ? l("Text of the note") : t.type === "FRAME" ? l("e.g. Outdoor temperature") : l("Shown below the block")} .value=${this.comment}
            @input=${(u) => this.comment = u.target.value}></textarea>
        </div>`}
        <footer>
          ${this.typeActions && t.type === "FRAME" ? g`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : C}
          ${this.typeActions && ee(t.type) ? g`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : C}
          <button @click=${() => this.close()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${h} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
        ${this.confirmLimits ? this.renderLimitConfirm() : C}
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
      <div class="bh-name"><span class="bh-dir">${l(e === "in" ? "Input" : "Output")}</span><b>${t.label}</b> <span class="bh-type t-${t.type} ${t.bundle ? "bundle" : ""}">${t.bundle ? l("DATA bundle") : t.type}</span>
        ${t.wired ? g`<span class="bh-val">${l("wired")}${typeof n == "number" ? ` · ${vt(n)}` : ""}</span>` : e === "in" ? g`<span class="bh-val ${t.changed ? "set" : ""}">= ${t.value || "—"}</span>` : C}</div>
      ${t.desc ? g`<div class="help">${t.desc}</div>` : C}</div>`;
  }
  renderHelp() {
    const t = this.entry, e = this.currentParams(), n = t.code ? eo(t, { ports: is(this.ports) }) : t, i = tb(n, e, this.wiredNow()), o = Qy(i), a = o.length, r = [...i.inputs, ...i.outputs].some((c) => c.label.length > 14);
    return g`<div class="body bh ${r ? "bh-list" : ""}">
      ${t.desc ? g`<p class="desc">${t.desc}</p>` : C}
      ${a ? g`<div class="bh-cols"><h3 class="in">${i.inputs.length ? l("Inputs") : ""}</h3><span></span><span></span><span></span><h3 class="out">${i.outputs.length ? l("Outputs") : ""}</h3></div>
          <div class="bh-grid" style="--bh-color:${t.color}">
            ${o.map(([c, h], u) => g`
              ${this.renderHelpPort(c, "in")}
              <div class="bh-pin in ${c ? `t-${c.type}` : "none"} ${c != null && c.bundle ? "bundle" : ""} ${c != null && c.wired ? "wired" : ""}"></div>
              <div class="bh-body ${u === 0 ? "top" : ""} ${u === a - 1 ? "bottom" : ""}">
                <span class="pn">${(c == null ? void 0 : c.label) ?? ""}</span>
                ${u === 0 ? g`<span class="bh-sym" style="background:${t.color}">${t.symbol}</span>` : g`<span></span>`}
                <span class="pn r">${(h == null ? void 0 : h.label) ?? ""}</span></div>
              <div class="bh-pin out ${h ? `t-${h.type}` : "none"} ${h != null && h.bundle ? "bundle" : ""}"></div>
              ${this.renderHelpPort(h, "out")}`)}
          </div>` : C}
      ${i.params.length ? g`<h3>${l("Parameters")}</h3>
          <div class="bh-params">
            ${i.params.map((c) => g`<div class="bh-param">
              <div class="bh-name"><b>${c.key}</b>${c.unit ? g` <span class="unit">[${c.unit}]</span>` : C}</div>
              <div><span class="bh-val ${c.changed ? "set" : ""}">= ${c.value || "—"}</span>
                ${c.changed ? g`<span class="help"> · ${l("Default {value}", { value: c.def || "—" })}</span>` : C}
                <div class="help">${c.desc || l("No description")}</div></div></div>`)}
          </div>` : C}
      <p class="help">${l("Highlighted values differ from the default. Inputs without a wire use their constant.")}</p>
      ${Zs(t.type) ? g`<p class="help"><a href=${Md(t.type) ?? ""} target="_blank" rel="noopener">${l("Full documentation of this block")} ↗</a></p>` : C}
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
    return pl(t, e).size || jo(this.ports, t.reserved).size || this.ports.in.length > e.ports || this.ports.out.length > e.ports ? !0 : ga(this.code) > e.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(t) {
    this.ports = t, this.code = jh(this.code, is(t));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(t, e) {
    const n = tf(this.ports, t, e);
    n !== this.ports && (this.ports = n, this.code = gf(this.code, is(n), t, n[t][n[t].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(t, e) {
    var o;
    const n = this.nameBefore;
    this.nameBefore = null;
    const i = (o = this.ports[t][e]) == null ? void 0 : o.name;
    !n || !i || n === i || jo(this.ports, this.entry.code.reserved).has(`${t}:${e}`) || (this.code = pf(this.code, n, i));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(t, e, n) {
    const i = this.ports[t][e];
    if (t === "in" && i.name in this.raw && (n.name !== void 0 && n.name !== i.name || n.type && n.type !== i.type)) {
      const o = { ...this.raw };
      (!n.type || n.type === i.type) && (o[n.name] = o[i.name]), delete o[i.name], this.raw = o;
    }
    this.setPorts(nf(this.ports, t, e, n));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(t) {
    return this.raw[t.key] ?? (t.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const t = { code: this.code, ports: is(this.ports), limits: Ii(this.entry.code, this.limitValues()) };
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
      const p = rf(e.type, d);
      r({ default: p.ok ? p.value : d });
    };
    return g`<div class="prow port-row">
      <input type="text" class="pname ${i === "name" || i === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${e.name} @input=${(d) => r({ name: d.target.value.trim() })}
        @focus=${() => this.nameBefore = e.name} @change=${() => this.finishRename(t, n)} />
      <select aria-label=${l("Type")} .value=${Ho(e)} @change=${(d) => r(of(d.target.value))}>
        ${o.types.map((d) => g`<option value=${d} ?selected=${d === Ho(e)}>${d}</option>`)}
        ${o.types.includes("DATA") ? g`<option value=${no} ?selected=${Ho(e) === no} title=${l("DATA with named values (e.g. from a Bundle block), drawn in its own colour")}>${l("DATA bundle")}</option>` : C}
      </select>
      ${t === "in" ? g`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${e.invalid ?? "skip"}
            @change=${(d) => r({ invalid: d.target.value })}>
            ${o.invalid.map((d) => {
      var p;
      return g`<option value=${d} ?selected=${d === (e.invalid ?? "skip")}>${((p = Yo[d]) == null ? void 0 : p.call(Yo)) ?? d}</option>`;
    })}
          </select>` : C}
      ${c ? g`<input type="text" class="pdef ${i === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${lf(e.type, e.default)}
            @change=${(d) => h(d.target.value)} />` : C}
      <button type="button" title=${l("Move up")} ?disabled=${n === 0} @click=${() => this.setPorts(ul(this.ports, t, n, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${n === a.length - 1} @click=${() => this.setPorts(ul(this.ports, t, n, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts(ef(this.ports, t, n))}>✕</button>
      <input type="text" class="pdesc" autocomplete="off" data-1p-ignore data-lpignore="true" aria-label=${l("Description")}
        placeholder=${l("Description (tooltip)")} .value=${e.desc ?? ""} @change=${(d) => r({ desc: d.target.value })} />
      ${i ? g`<div class="err">${((u = Qo[i]) == null ? void 0 : u.call(Qo)) ?? i}</div>` : C}
    </div>`;
  }
  renderPorts(t) {
    const e = this.entry.code, n = this.limitValues().ports || e.limits.ports, i = jo(this.ports, e.reserved), o = this.ports[t];
    return g`<h3>${l(t === "in" ? "Inputs" : "Outputs")}</h3>
      ${o.map((a, r) => this.renderPortRow(t, a, r, i.get(`${t}:${r}`)))}
      ${o.length > n ? g`<div class="err">${l("At most {n}", { n })}</div>` : C}
      <button type="button" class="port-add" ?disabled=${o.length >= n} @click=${() => this.addPortTo(t, n)}>
        + ${l(t === "in" ? "Input" : "Output")}</button>
      ${o.length === n ? g`<div class="help">${l("At most {n}: raise the limit under Limits for more.", { n })}</div>` : C}`;
  }
  renderLimits() {
    const t = this.entry.code, e = this.limitValues(), n = pl(t, e), i = Object.keys(Ii(t, e)).length;
    return g`<details class="limits" ?open=${i > 0 || n.size > 0}>
      <summary>${l("Limits")}${i ? ` (${l("{n} changed", { n: i })})` : ""}</summary>
      ${Object.keys(t.limits).map((o) => {
      var r;
      const a = n.get(o);
      return g`<div class="row">
          <label>${((r = as[o]) == null ? void 0 : r.call(as)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${a ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${a ? g`<div class="err">${this.limitProblemText(o, a)}</div>` : C}
            <div class="help">${l("Default {value}", { value: t.limits[o] })} · ${Ga(t, o) ? l("no maximum") : l("max. {n}", { n: t.max[o] ?? "" })}</div>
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
    const t = this.entry.code, e = this.codePolicy, n = this.limitValues(), i = ga(this.code), o = df(this.checkErrors ?? []), a = () => this.renderRoot.querySelector("yaac-code-editor");
    return g`
      ${e && !e.code ? g`<p class="warn">${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : C}
      ${e != null && e.imports ? g`<p class="warn">${l("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : C}
      <h3>${l("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((r) => r.line > 0)}
        @change=${(r) => {
      this.code = r.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${i > (n.chars || t.limits.chars) ? "err" : "help"}>${l("{n} of {max} characters", { n: i, max: n.chars || t.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? g`<span class="ok">${l("No problems found")}</span>` : C}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? l("Checking…") : l("Check")}</button>
      </div>
      ${o.length ? g`<ul class="code-errors">${o.map(
      (r) => g`<li class="err">${r.line ? g`<a href="#" @click=${(c) => {
        var h;
        c.preventDefault(), (h = a()) == null || h.goto(r.line);
      }}>${l("line {n}", { n: r.line })}</a>: ${ae(r.text)}` : ae(r.text)}</li>`
    )}</ul>` : C}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const t = this.entry.code, e = ma(t, this.limitValues()), n = Object.entries(e).map(([i, o]) => {
      var a;
      return `${((a = as[i]) == null ? void 0 : a.call(as)) ?? i}: ${o} (${l("default")} ${t.limits[i]})`;
    });
    return g`<div class="confirm" role="alertdialog" aria-label=${l("Change the limits?")}>
      <div class="confirm-card">
        <h3>${l("Change the limits?")}</h3>
        <ul>${n.map((i) => g`<li>${i}</li>`)}</ul>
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
_r.styles = [An, eb];
let mt = _r;
gt([
  F({ attribute: !1 })
], mt.prototype, "block");
gt([
  F({ attribute: !1 })
], mt.prototype, "entry");
gt([
  F({ attribute: !1 })
], mt.prototype, "wired");
gt([
  F({ attribute: !1 })
], mt.prototype, "refNames");
gt([
  F({ attribute: !1 })
], mt.prototype, "states");
gt([
  F({ attribute: !1 })
], mt.prototype, "baseUrl");
gt([
  F({ attribute: !1 })
], mt.prototype, "idError");
gt([
  F({ attribute: !1 })
], mt.prototype, "liveInputs");
gt([
  F({ attribute: !1 })
], mt.prototype, "liveOutputs");
gt([
  F({ type: Boolean })
], mt.prototype, "typeActions");
gt([
  F({ type: Boolean })
], mt.prototype, "typeSheet");
gt([
  F({ attribute: !1 })
], mt.prototype, "codePolicy");
gt([
  F({ attribute: !1 })
], mt.prototype, "codeCheck");
gt([
  F({ attribute: !1 })
], mt.prototype, "site");
gt([
  F({ attribute: !1 })
], mt.prototype, "cfgSchema");
gt([
  L()
], mt.prototype, "code");
gt([
  L()
], mt.prototype, "ports");
gt([
  L()
], mt.prototype, "limits");
gt([
  L()
], mt.prototype, "checkErrors");
gt([
  L()
], mt.prototype, "checking");
gt([
  L()
], mt.prototype, "confirmLimits");
gt([
  L()
], mt.prototype, "raw");
gt([
  L()
], mt.prototype, "touchedCurves");
gt([
  L()
], mt.prototype, "comment");
gt([
  L()
], mt.prototype, "blockId");
gt([
  L()
], mt.prototype, "expose");
gt([
  L()
], mt.prototype, "hand");
gt([
  L()
], mt.prototype, "retain");
gt([
  L()
], mt.prototype, "tp");
gt([
  L()
], mt.prototype, "hexDraft");
gt([
  L()
], mt.prototype, "copied");
gt([
  L()
], mt.prototype, "help");
gt([
  L()
], mt.prototype, "winDraft");
gt([
  L()
], mt.prototype, "descOpen");
It("yaac-block-dialog", mt);
var hb = Object.defineProperty, en = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && hb(t, e, i), i;
};
const Er = class Er extends Pe {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.sheetsOn = {}, this.groups = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : t.key === "Enter" && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.sheetsOn = Object.fromEntries(te(this.plan).map((t) => [t.id, Ue(t)])), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: Qt(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(wl(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled, sheetsOn: { ...this.sheetsOn } };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = wl(this.values), e = (n) => (i) => n(i.target.value);
    return g`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((n) => this.name = n)} />
            ${t.name ? g`<div class="err">${t.name}</div>` : C}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(Ve)} .value=${this.group} .options=${this.groups}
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
                ${t.cycle_ms ? g`<div class="err">${t.cycle_ms}</div>` : C}</div></div>` : C}
          <div class="row"><label>${l("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(n) => this.enabled = n.target.checked} />${l("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? l("Takes effect on the next save.") : l("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
          <div class="row"><label>${l("Sheets")}</label><div>
            ${te(this.plan).map(
      (n) => g`<label class="check"><input type="checkbox" .checked=${this.sheetsOn[n.id] !== !1}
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
Er.styles = An;
let we = Er;
en([
  F({ attribute: !1 })
], we.prototype, "plan");
en([
  F({ type: Boolean })
], we.prototype, "saved");
en([
  L()
], we.prototype, "name");
en([
  L()
], we.prototype, "mode");
en([
  L()
], we.prototype, "cycle");
en([
  L()
], we.prototype, "enabled");
en([
  L()
], we.prototype, "group");
en([
  L()
], we.prototype, "sheetsOn");
en([
  F({ attribute: !1 })
], we.prototype, "groups");
It("yaac-plan-dialog", we);
var db = Object.defineProperty, gi = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && db(t, e, i), i;
};
const Ar = class Ar extends Pe {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(Fs)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((n) => this.picked.has(Fs(n))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const n = new Set(this.picked);
    e ? n.add(Fs(t)) : n.delete(Fs(t)), this.picked = n;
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
      (t) => g`<label class="check"><input type="checkbox" .checked=${this.picked.has(Fs(t))}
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
Ar.styles = An;
let Mn = Ar;
gi([
  F()
], Mn.prototype, "from");
gi([
  F()
], Mn.prototype, "to");
gi([
  F()
], Mn.prototype, "planId");
gi([
  F({ attribute: !1 })
], Mn.prototype, "links");
gi([
  L()
], Mn.prototype, "picked");
const Fs = (s) => `${s.plan_id}/${s.block_id}`;
It("yaac-ref-rename-dialog", Mn);
var ub = Object.defineProperty, _o = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && ub(t, e, i), i;
};
const Ai = 140, Oi = 30, Or = class Or extends Pe {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = Lg(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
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
    const t = Wl(this.inputs, this.rows);
    Object.keys(t.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: t.signals }));
  }
  renderInput(t) {
    const e = this.rows[t.id] ?? { kind: "", raw: {} }, n = e.kind ? $d(e.kind, t.type, e.raw) : null, i = (n == null ? void 0 : n.errors) ?? {}, o = n && !Object.keys(i).length ? Tg(n.spec, t.type, qo(n.spec)) : null;
    return g`<div class="sig">
      <div class="head">
        <div class="name">${t.id} <span class="src">${t.source ? `(${t.source})` : ""} · ${t.type}</span></div>
        ${o ? g`<svg width=${Ai} height=${Oi} viewBox="0 0 ${Ai} ${Oi}" role="img"
              aria-label=${l("Preview over {span}", { span: Fn(qo(n.spec)) })}>
              <title>${l("Preview over {span}", { span: Fn(qo(n.spec)) })}</title>
              ${D`<rect width=${Ai} height=${Oi} rx="4"></rect><path d=${Pg(o, Ai, Oi)}></path>`}</svg>` : C}
        <select aria-label=${l("Signal of {id}", { id: t.id })}
          @change=${(a) => this.setRow(t.id, Ig(e, a.target.value, t.type))}>
          <option value="" ?selected=${!e.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${ko(t.type).map((a) => g`<option value=${a} ?selected=${e.kind === a}>${xd(a)}</option>`)}
        </select>
      </div>
      ${e.kind ? g`<div class="fields">
            ${Object.entries(e.raw).map(([a, r]) => {
      const c = Mg(a), h = c === "s" && typeof r == "string" ? Number(r.replace(",", ".")) : NaN;
      return g`<label class="field">
                <span>${_g(a)}${c ? g` <span class="hint">[${c}]</span>` : C}</span>
                ${typeof r == "boolean" ? g`<span class="check"><input type="checkbox" .checked=${r}
                      @change=${(u) => this.setField(t.id, a, u.target.checked)} />${l(r ? "on" : "off")}</span>` : g`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${i[a] ? "bad" : ""} .value=${r}
                      @input=${(u) => this.setField(t.id, a, u.target.value)} />`}
                ${i[a] ? g`<span class="err">${i[a]}</span>` : g`<span class="hint">${Number.isFinite(h) && h >= 60 ? Fn(h) : ""}</span>`}
              </label>`;
    })}
          </div>` : C}
    </div>`;
  }
  render() {
    const t = Object.keys(Wl(this.inputs, this.rows).errors).length > 0;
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
Or.styles = [
  An,
  Ht`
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
let Xn = Or;
_o([
  F({ attribute: !1 })
], Xn.prototype, "inputs");
_o([
  F({ attribute: !1 })
], Xn.prototype, "signals");
_o([
  F()
], Xn.prototype, "mode");
_o([
  L()
], Xn.prototype, "rows");
It("yaac-signal-dialog", Xn);
const ec = 50;
function hs(s) {
  var e;
  const t = (e = s.sim) == null ? void 0 : e.scenarios;
  return Array.isArray(t) ? t.filter((n) => n && typeof n.name == "string") : [];
}
function pb(s, t, e) {
  const n = { name: t, overrides: structuredClone(e) }, i = s.findIndex((o) => o.name === t);
  return i < 0 ? [...s, n] : s.map((o, a) => a === i ? n : o);
}
function fb(s, t) {
  return s.filter((e) => e.name !== t);
}
function mb(s) {
  const t = new Set(s.map((n) => n.name));
  let e = s.length + 1;
  for (; t.has(l("Scenario {n}", { n: e })); ) e++;
  return l("Scenario {n}", { n: e });
}
function nc(s, t) {
  return t.trim() ? !s.some((e) => e.name === t) && s.length >= ec ? l("At most {n} scenarios per plan", { n: ec }) : "" : l("Enter a name");
}
function Nd(s) {
  const t = s.overrides.length;
  if (!t) return l("No changes");
  const e = Math.max(...s.overrides.map((n) => Number(n.dt) || 0));
  return l("{n} changes within +{time}", { n: t, time: Fn(e) });
}
function gb(s) {
  return s.overrides.map((t) => `+${Fn(t.dt)}  ${sc[t.kind] ? l(sc[t.kind]) : t.kind} ${t.key}${t.kind === "release" ? "" : ` = ${JSON.stringify(t.value)}`}`);
}
const sc = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal",
  answer: "answer"
};
function ta(s, t) {
  return t && hs(s).some((e) => e.name === t) ? t : "";
}
class yb {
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
var bb = Object.defineProperty, ur = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && bb(t, e, i), i;
};
const Tr = class Tr extends Pe {
  constructor() {
    super(...arguments), this.scenarios = [], this.canSave = !1, this.name = "", this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = mb(this.scenarios), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  save() {
    const t = this.name.trim();
    !this.canSave || nc(this.scenarios, t) || this.dispatchEvent(new CustomEvent("save", { detail: { name: t } }));
  }
  render() {
    const t = this.name.trim(), e = nc(this.scenarios, t), n = this.scenarios.some((i) => i.name === t);
    return g`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Scenarios")} @pointerdown=${(i) => i.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Scenarios")}</h2>
          <div class="sub">${l("Hand changes a simulation or backtest applies at their time after the start")}</div></div>
          <span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <h3>${l("Save the simulation as a scenario")}</h3>
          ${this.canSave ? g`<div class="save">
                  <input type="text" .value=${this.name} aria-label=${l("Name")} class=${e ? "bad" : ""}
                    @input=${(i) => this.name = i.target.value}
                    @keydown=${(i) => {
      i.key === "Enter" && (i.preventDefault(), this.save());
    }} />
                  <button class="primary" ?disabled=${!!e} @click=${() => this.save()}>${l(n ? "Replace" : "Save")}</button>
                </div>
                ${e ? g`<div class="err">${e}</div>` : ""}
                <div class="help">${l("Takes the hand changes of the running simulation (inputs, forces, parameters, signals) with their time since the start. Save the plan to keep the scenario.")}</div>` : g`<div class="help">${l("Start a simulation and change inputs, forces or parameters by hand to record a scenario.")}</div>`}
          <h3>${l("Scenarios of the plan")}</h3>
          ${this.scenarios.length ? this.scenarios.map(
      (i) => g`<div class="item" title=${gb(i).join(`
`)}>
                  <div class="what"><b>${i.name}</b><span>${Nd(i)}</span></div>
                  <button title=${l("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: i.name } }))}>${l("Delete")}</button>
                </div>`
    ) : g`<div class="help">${l("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
Tr.styles = [
  An,
  Ht`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `
];
let _s = Tr;
ur([
  F({ attribute: !1 })
], _s.prototype, "scenarios");
ur([
  F({ type: Boolean })
], _s.prototype, "canSave");
ur([
  L()
], _s.prototype, "name");
It("yaac-scenario-dialog", _s);
function Re(s) {
  return Array.isArray(s) ? `[${s.map(Re).join(",")}]` : s && typeof s == "object" ? `{${Object.keys(s).filter((t) => s[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Re(s[t])}`).join(",")}}` : JSON.stringify(s);
}
const ic = /* @__PURE__ */ new Set(["x", "y", "sheet"]), vb = ["name", "group", "mode", "cycle_ms", "sheets"];
function oc(s, t) {
  return Object.fromEntries(Object.entries(s).filter(([e]) => !t.has(e)));
}
const ac = (s) => `${s.from[0]}.${s.from[1]}>${s.to[0]}.${s.to[1]}${s.delay ? "~" : ""}`;
function wb(s, t) {
  const e = new Map(s.blocks.map((w) => [w.id, w])), n = new Map(t.blocks.map((w) => [w.id, w])), i = [...n.keys()].filter((w) => !e.has(w)), o = [...e.keys()].filter((w) => !n.has(w)), a = [], r = [];
  for (const [w, y] of e) {
    const b = n.get(w);
    b && (Re(oc(y, ic)) !== Re(oc(b, ic)) ? a.push(w) : Re(y) !== Re(b) && r.push(w));
  }
  const c = new Map(s.wires.map((w) => [ac(w), w])), h = new Map(t.wires.map((w) => [ac(w), w])), u = [...h.keys()].filter((w) => !c.has(w)).length, d = [...c.keys()].filter((w) => !h.has(w)).length, p = [...c].filter(([w, y]) => h.has(w) && Re(y) !== Re(h.get(w))).length, m = vb.filter((w) => Re(s[w] ?? (w === "group" ? "" : null)) !== Re(t[w] ?? (w === "group" ? "" : null))), v = i.length + o.length + a.length + u + d + m.length, f = r.length + p;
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
function xb(s) {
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
function $b(s) {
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
function kb(s) {
  return s < 1e3 ? `${s} B` : s < 1e6 ? `${(s / 1e3).toFixed(s < 1e4 ? 1 : 0)} kB` : `${(s / 1e6).toFixed(1)} MB`;
}
var Sb = Object.defineProperty, zs = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Sb(t, e, i), i;
};
function uo(s) {
  return s ? new Date(s * 1e3).toLocaleString(fu(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const Pr = class Pr extends Pe {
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
    const e = $b(t.kind);
    return g`${e || "—"}${t.restored_from !== void 0 ? g` <span class="tag">${l("from revision {rev}", { rev: t.restored_from })}</span>` : C}
      ${t.note ? g`<div class="note">${t.note}</div>` : C}`;
  }
  row(t) {
    return g`<tr class=${this.viewing === t.rev ? "on" : ""}>
      <td class="num">${t.rev}</td>
      <td>${uo(t.ts)}</td>
      <td>${t.user ?? "—"}</td>
      <td class="what">${this.what(t)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: t.summary.blocks, w: t.summary.wires, s: t.summary.sheets })}>
        ${t.summary.blocks} / ${t.summary.wires}</td>
      <td class="num">${kb(t.size)}</td>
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
                    ${e ? g`<tr class="cur"><td class="num">${e.rev}</td><td>${uo(e.ts)}</td><td>${e.user ?? "—"}</td>
                          <td class="what">${this.what(e)}</td><td></td><td></td><td class="act"><span class="tag">${l("current")}</span></td></tr>` : C}
                    ${t.revisions.map((n) => this.row(n))}
                  </tbody>
                </table>
                ${t.revisions.length ? C : g`<p class="desc">${l("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${l("Restoring saves the old version as a new revision, so it can be undone.")}</p>` : g`<p class="desc">${l("Loading…")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
Pr.styles = [
  An,
  Ht`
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
let Ye = Pr;
zs([
  F({ attribute: !1 })
], Ye.prototype, "api");
zs([
  F()
], Ye.prototype, "planId");
zs([
  F()
], Ye.prototype, "planName");
zs([
  F({ type: Number })
], Ye.prototype, "viewing");
zs([
  L()
], Ye.prototype, "data");
zs([
  L()
], Ye.prototype, "error");
It("yaac-history-dialog", Ye);
function Eo(s, t) {
  const e = s.filter((i) => i.type === Mt).map((i) => ({ id: i.id, r: Ft(i, Q(t, i)) })).sort((i, o) => i.r.w * i.r.h - o.r.w * o.r.h), n = /* @__PURE__ */ new Map();
  for (const i of s) {
    const o = Ft(i, Q(t, i)), a = e.find((r) => r.id !== i.id && Wa(r.r, o));
    a && n.set(i.id, a.id);
  }
  return n;
}
function $s(s, t, e) {
  const n = [...e].map((o) => s.find((a) => a.id === o && a.type === Mt)).filter((o) => !!o).map((o) => ({ id: o.id, r: Ft(o, Q(t, o)) })), i = /* @__PURE__ */ new Set();
  for (const o of s) {
    const a = Ft(o, Q(t, o));
    n.some((r) => r.id !== o.id && Wa(r.r, a)) && i.add(o.id);
  }
  return i;
}
const Ks = (s) => s.type === Mt && s.params.collapsed === !0;
function zd(s, t, e, n) {
  return {
    type: `${Mt}:${s.id}`,
    category: "area",
    symbol: "",
    color: Mb,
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
const Mb = "#78909c", rc = (s) => (s.comment ?? "").split(/\r?\n/)[0].trim();
function lc(s, t, e, n) {
  return t.filter((i) => n.test(i.type) && e.get(i.id) === s.id).sort((i, o) => i.y - o.y || i.x - o.x);
}
const ds = (s, t, e) => `${s}|${t}|${e}`;
function _b(s, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, n = s.filter(Ks);
  if (!n.length) return e;
  e.hidden = $s(s, t, n.map((o) => o.id));
  const i = Eo(s, t);
  for (const o of n) {
    if (e.hidden.has(o.id)) continue;
    const a = lc(o, s, i, vn), r = lc(o, s, i, wn), c = (b) => String(b.params.name ?? "") || b.id, h = (b) => Math.max(0, ...b.map((x) => c(x).length)), u = bs(o.params), d = Math.max(u.w, ha + 40, $t((h(a) + h(r)) * 7 + 40, O), $t(rc(o).length * 7 + 50, O)), p = pe + Math.max(a.length, r.length, 1) * Nt, m = (b) => pe + b * Nt + Nt / 2, v = [
      ...a.map((b, x) => ({ name: b.id, dir: "in", x: 0, y: m(x) })),
      ...r.map((b, x) => ({ name: b.id, dir: "out", x: d, y: m(x) }))
    ], f = Object.fromEntries([...a, ...r].map((b) => [b.id, c(b)])), w = (b) => {
      var x;
      return ((x = Q(t, b)) == null ? void 0 : x.inputs.IN) ?? "REAL";
    }, y = zd(
      o,
      a.map((b) => ({ name: b.id, type: w(b) })),
      r.map((b) => ({ name: b.id, type: w(b) })),
      { w: d, h: p, ports: v, labels: f, collapsed: !0, area: u }
    );
    y.symbol = rc(o), e.stand.set(o.id, { block: { id: o.id, type: y.type, x: o.x, y: o.y, params: {} }, entry: y });
    for (const b of a)
      e.shown.set(ds(b.id, "IN", "in"), { id: o.id, port: b.id }), e.real.set(ds(o.id, b.id, "in"), { id: b.id, port: "IN" });
    for (const b of r)
      e.shown.set(ds(b.id, "OUT", "out"), { id: o.id, port: b.id }), e.real.set(ds(o.id, b.id, "out"), { id: b.id, port: "OUT" });
  }
  return e;
}
function Eb(s, t, e, n) {
  const i = (c, h) => e.filter((u) => c.test(u.type)).flatMap((u) => {
    const d = Tt(u, Q(n, u)).find((p) => p.dir === h);
    return d ? [{ name: u.id, dir: h, x: h === "in" ? 0 : t.width, y: d.y - s.y, type: Q(n, u).inputs.IN }] : [];
  }).sort((u, d) => u.y - d.y), o = i(vn, "in"), a = i(wn, "out"), r = zd(s, o, a, {
    w: t.width,
    h: t.height,
    ports: [...o, ...a].map(({ name: c, dir: h, x: u, y: d }) => ({ name: c, dir: h, x: u, y: d }))
  });
  return { block: { id: s.id, type: r.type, x: s.x, y: s.y, params: {} }, entry: r };
}
const Ab = /^(IN_|OUT_|REF_|NET_|JUMP_)|^(FORECAST|PRICES)$/, Bd = /^[A-Za-z0-9_]+$/, cc = 2 * O, Dd = (s) => vn.test(s.type) || wn.test(s.type), Ta = (s, t) => s.y - t.y || s.x - t.x;
function hc(s, t) {
  const e = s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", n = new Set(t);
  if (!n.has(e)) return e;
  let i = 2;
  for (; n.has(`${e}_${i}`); ) i++;
  return `${e}_${i}`;
}
function Rd(s, t, e, n) {
  const i = [];
  for (const o of s)
    Ab.test(o.type) ? i.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !n.has(o.id) && Object.keys(o.expose ?? {}).length ? i.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !n.has(o.id) && Object.keys(o.hand ?? {}).length && i.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && i.push(l("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const a = o.map((c) => String(c.params.name ?? "").trim());
    a.some((c) => !c) && i.push(l("Every area connection needs a name"));
    const r = [...new Set(a.filter((c, h) => c && a.indexOf(c) !== h))];
    r.length && i.push(l("Connection names used twice: {names}", { names: r.join(", ") }));
  }
  return i;
}
function dc(s, t, e) {
  const n = structuredClone(s);
  return delete n.sheet, delete n.expose, delete n.hand, n.x += t, n.y += e, n;
}
function Ob(s, t, e) {
  const n = structuredClone(s);
  return n.x != null && (n.x += t), n.xa != null && (n.xa += t), n.xb != null && (n.xb += t), n.y != null && (n.y += e), n;
}
function uc(s, t, e) {
  var b;
  const n = s.block(t);
  if ((n == null ? void 0 : n.type) !== Mt) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const i = s.plan.blocks, o = $s(i, s.catalog, [t]), a = Eo(i, s.catalog), r = i.filter((x) => a.get(x.id) === t && Dd(x)), c = r.filter((x) => vn.test(x.type)).sort(Ta), h = r.filter((x) => wn.test(x.type)).sort(Ta), u = new Set(r.map((x) => x.id)), d = i.filter((x) => o.has(x.id)), p = Rd(d, c, h, u), m = new Set(c.map((x) => x.id)), v = new Set(h.map((x) => x.id));
  for (const x of s.plan.wires) {
    const k = o.has(x.from[0]), M = o.has(x.to[0]);
    k !== M && (M && !(m.has(x.to[0]) && x.to[1] === "IN") && p.push(l("Wire {from} → {to} enters the area outside its connections", { from: x.from.join("."), to: x.to.join(".") })), k && !(v.has(x.from[0]) && x.from[1] === "OUT") && p.push(l("Wire {from} → {to} leaves the area outside its connections", { from: x.from.join("."), to: x.to.join(".") })));
  }
  e.name.trim() || p.push(l("Name missing")), Bd.test(e.id) || p.push(l("Id: only letters, digits and _"));
  const f = cc - Math.round(n.x / O) * O, w = cc - Math.round(n.y / O) * O;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((b = e.desc) == null ? void 0 : b.trim()) ?? "",
    rev: 0,
    inputs: c.map((x) => x.id),
    outputs: h.map((x) => x.id),
    blocks: [dc(n, f, w), ...d.map((x) => dc(x, f, w))],
    wires: s.plan.wires.filter((x) => o.has(x.from[0]) && o.has(x.to[0])).map((x) => Ob(x, f, w))
  }, problems: p };
}
function Tb(s, t, e) {
  var m, v, f, w;
  const n = s.block(t), i = $s(s.plan.blocks, s.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...i]), a = s.newId(xn(e.id)), r = { id: a, type: xn(e.id), x: n.x, y: n.y, params: {} }, c = [];
  for (const y of e.inputs) (v = (m = s.block(y)) == null ? void 0 : m.neg) != null && v.includes("IN") && c.push(y);
  c.length && (r.neg = c);
  for (const y of e.outputs) {
    const b = s.block(y);
    (f = b == null ? void 0 : b.expose) != null && f.OUT && ((r.expose ?? (r.expose = {}))[y] = structuredClone(b.expose.OUT)), (w = b == null ? void 0 : b.hand) != null && w.OUT && ((r.hand ?? (r.hand = {}))[y] = structuredClone(b.hand.OUT));
  }
  n.sheet && (r.sheet = n.sheet);
  const h = new Set(e.inputs), u = new Set(e.outputs), d = [];
  for (const y of s.plan.wires) {
    const b = o.has(y.from[0]), x = o.has(y.to[0]);
    b !== x && (x && h.has(y.to[0]) && d.push({ from: y.from, to: [a, y.to[0]], ...y.delay ? { delay: !0 } : {} }), b && u.has(y.from[0]) && d.push({ from: [a, y.from[0]], to: y.to, ...y.delay ? { delay: !0 } : {} }));
  }
  const p = s.plan.blocks.filter((y) => o.has(y.id)).map((y) => y.id);
  return { cmd: new Oe([new Qa(p), new Ss([r], d)], l("Replace area with block")), id: a };
}
const Pb = (s) => `${En}${s}`;
function Ld(s) {
  const t = hh(Pb(s.id), s.name);
  return t.rev = s.rev, t.blocks = structuredClone(s.blocks), t.wires = structuredClone(s.wires), t;
}
function Cb(s, t, e) {
  const n = Ld(s), i = /* @__PURE__ */ new Set();
  for (const o of n.blocks)
    s.inputs.includes(o.id) && (e.has(o.id) ? i.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: n, fed: i };
}
function Nb(s, t, e) {
  const n = s.blocks.map((v) => {
    const f = structuredClone(v);
    return delete f.sheet, f;
  }), i = Eo(n, t), o = n.filter((v) => v.type === Mt && !i.has(v.id)), a = o.length === 1 ? o[0].id : void 0, r = n.filter((v) => Dd(v) && (!i.has(v.id) || i.get(v.id) === a)), c = (v, f) => {
    const w = new Set(f.map((b) => b.id)), y = v.filter((b) => w.has(b));
    return [...y, ...f.filter((b) => !y.includes(b.id)).sort(Ta).map((b) => b.id)];
  }, h = r.filter((v) => vn.test(v.type)), u = r.filter((v) => wn.test(v.type)), d = new Set(r.map((v) => v.id)), p = Rd(n, h, u, d);
  n.some((v) => v.type === xn(e.id)) && p.push(l("A block type cannot contain itself"));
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
function zb(s, t) {
  return [
    ...Object.entries(s.plans).map(([n, i]) => `• ${l("Plan")} ${t(n)}: ${i[0] ?? ""}`),
    ...Object.entries(s.types).map(([n, i]) => `• ${l("Block type")} ${n}: ${i[0] ?? ""}`)
  ].join(`
`);
}
var Bb = Object.defineProperty, Ce = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Bb(t, e, i), i;
};
const Cr = class Cr extends Pe {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || hc(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : Bd.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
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
    return g`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${i} @pointerdown=${(o) => o.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${i}</h2>${n ? C : g`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = hc(this.name, this.taken));
    }} />
            <div class="help">${l("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${n ? g`<div class="row"><label>${l("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? g`<div class="err">${t}</div>` : g`<div class="help">${l("Cannot be changed later.")}</div>`}</div></div>` : C}
          <div class="row"><label>${l("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${n ? g`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${l("Replace the area with the new block")}</label>
                <div class="help">${l("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? g`<div class="row"><label>${l("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : C}
          ${e.length ? g`<div class="err">${e.map((o) => g`<div>• ${o}</div>`)}</div>` : C}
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
Cr.styles = An;
let re = Cr;
Ce([
  F()
], re.prototype, "mode");
Ce([
  F()
], re.prototype, "typeId");
Ce([
  F()
], re.prototype, "typeName");
Ce([
  F()
], re.prototype, "desc");
Ce([
  F({ attribute: !1 })
], re.prototype, "taken");
Ce([
  F({ attribute: !1 })
], re.prototype, "problems");
Ce([
  F({ attribute: !1 })
], re.prototype, "usedBy");
Ce([
  L()
], re.prototype, "name");
Ce([
  L()
], re.prototype, "newId");
Ce([
  L()
], re.prototype, "text");
Ce([
  L()
], re.prototype, "replace");
It("yaac-type-dialog", re);
function Id(s, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(s.plan.blocks.filter((n) => e.has(n.id))),
    wires: structuredClone(s.plan.wires.filter((n) => e.has(n.from[0]) && e.has(n.to[0])))
  };
}
function Db(s) {
  try {
    const t = JSON.parse(s);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? { ...t, blocks: Ja(t.blocks) } : null;
  } catch {
    return null;
  }
}
function pc(s, t, e, n) {
  const i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), a = t.blocks.map(Bh).filter((h) => s.catalog.has(h.type)).map((h) => {
    const u = s.newId(h.type, i);
    return i.add(u), o.set(h.id, u), { ...structuredClone(h), id: u, x: h.x + e, y: h.y + n };
  }), r = t.wires.filter((h) => o.has(h.from[0]) && o.has(h.to[0])).map((h) => ({ ...h, from: [o.get(h.from[0]), h.from[1]], to: [o.get(h.to[0]), h.to[1]] }));
  Ff(a);
  const c = new Ss(a, r);
  return c.label = l("Paste"), c;
}
function Rb(s, t, e, n) {
  const i = Id(s, t), o = Math.min(...i.blocks.map((r) => r.x)), a = Math.min(...i.blocks.map((r) => r.y));
  for (const r of i.blocks)
    r.x -= o, r.y -= a, delete r.sheet, delete r.hand;
  return { id: n, name: e.trim(), blocks: i.blocks, wires: i.wires };
}
function Lb(s, t) {
  const e = `snip_${s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, n = new Set(t);
  let i = e;
  for (let o = 2; n.has(i); o++) i = `${e}_${o}`;
  return i;
}
function Ib(s) {
  const t = s.length;
  return t >= 4 && s[t - 2].x === s[t - 3].x && s[t - 2].y !== s[t - 3].y ? s[t - 3].y : s[t - 1].y;
}
function pr(s, t = {}) {
  if (!(s != null && s.commutative)) return [];
  const e = le(s, t), n = s.commutative.filter((i) => i in e);
  return n.length >= 2 ? n : [];
}
function fc(s, t, e, n) {
  var a, r;
  const i = new Map(s.map((c) => [c.id, Tt({ ...c, ...n == null ? void 0 : n.get(c.id) }, Q(e.catalog, c))])), o = [];
  for (const c of t) {
    const h = (a = i.get(c.from[0])) == null ? void 0 : a.find((d) => d.dir === "out" && d.name === c.from[1]), u = (r = i.get(c.to[0])) == null ? void 0 : r.find((d) => d.dir === "in" && d.name === c.to[1]);
    h && u && o.push({ to: c.to, a: h, b: u });
  }
  return o;
}
function po(s, t, e, n = "source") {
  const i = /* @__PURE__ */ new Map();
  for (const a of e) (i.get(a.to[0]) ?? i.set(a.to[0], []).get(a.to[0])).push(a);
  const o = [];
  for (const a of s) {
    const r = i.get(a.id);
    if (!r || r.length < 2) continue;
    const c = pr(Q(t.catalog, a), a.params);
    if (!c.length || c.some((p) => a.tparams && p in a.tparams)) continue;
    const h = [];
    for (const p of c) {
      const m = r.filter((v) => v.to[1] === p);
      m.length === 1 && ua(m[0].a, m[0].b) && h.push({ port: p, y: n === "approach" ? m[0].via ?? m[0].a.y : m[0].a.y, s: m[0].a.y, i: h.length });
    }
    const u = [...h].sort((p, m) => p.y - m.y || p.s - m.s || p.i - m.i), d = {};
    u.forEach((p, m) => {
      p.port !== h[m].port && (d[p.port] = h[m].port);
    }), Object.keys(d).length && o.push({ id: a.id, map: d });
  }
  return o;
}
function jb(s, t) {
  const e = new Map(t.map((n) => [n.id, n.map]));
  return s.map((n) => {
    var i;
    return { ...n, to: [n.to[0], ((i = e.get(n.to[0])) == null ? void 0 : i[n.to[1]]) ?? n.to[1]] };
  });
}
function mc(s, t) {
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
function Hb(s) {
  return s.map((t) => ({ id: t.id, map: Object.fromEntries(Object.entries(t.map).map(([e, n]) => [n, e])) }));
}
function Ub(s, t, e) {
  const n = new Set(pr(Q(s.catalog, t), t.params)), i = Object.keys(e), o = new Set(Object.values(e));
  return i.every((a) => n.has(a) && o.has(a)) && o.size === i.length;
}
class Ti {
  constructor(t, e = l("Untangle inputs")) {
    this.swaps = t, this.label = e, this.prev = [], this.prevTo = /* @__PURE__ */ new Map();
  }
  do(t) {
    var e;
    this.prev = [], this.prevTo.clear();
    for (const { id: n, map: i } of this.swaps) {
      const o = t.block(n);
      if (!o || !Ub(t, o, i)) continue;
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
function Pi(s) {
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
function Fb(s, t) {
  const e = [], n = (i, o) => {
    if (!i.length) {
      const a = {};
      o.forEach((r, c) => {
        r !== t[c] && (a[t[c]] = r);
      }), Object.keys(a).length && e.push({ id: s, map: a });
      return;
    }
    i.forEach((a, r) => n([...i.slice(0, r), ...i.slice(r + 1)], [...o, a]));
  };
  return n(t, []), e;
}
const gc = 1600, Wb = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0, centre: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0, centre: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0, centre: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0, centre: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], Vb = 2, yc = O, Kb = 2 * O, ea = 4, bc = 5 * O, qb = 2, Gb = [1, 3 / 4, 9 / 16], Jb = 1.25, Xb = 3, Zb = 6, Yb = 2 * O, Qb = 26, tv = 4, ev = 4 * O, nv = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), Pa = /^(OUT_|REF_OUT_|AREA_OUT_|JUMP_OUT_)/;
function sv(s, t, e) {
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
function vc(s, t, e, n, i = /* @__PURE__ */ new Set(), o = yc) {
  var Kt, st, ot;
  const a = new Map(s.map((S) => [S.id, S])), r = (S) => {
    const P = a.get(S);
    return Wt(Q(e.catalog, P), P.params, P.comment);
  }, c = new Map(s.map((S) => [S.id, xh(S, r(S.id).w)])), h = (S) => c.get(S).ext, u = (S) => Object.keys(le(Q(e.catalog, a.get(S)), a.get(S).params)), d = new Map(
    s.map((S) => {
      const P = new Set(u(S.id).filter((R) => !i.has(`${S.id}.${R}`)));
      return [S.id, Af(S, Q(e.catalog, S), P)];
    })
  ), p = (S) => Math.max(h(S), d.get(S)), m = new Map(s.map((S) => [S.id, []])), v = new Map(s.map((S) => [S.id, []]));
  for (const S of t)
    S.from[0] !== S.to[0] && ((Kt = m.get(S.to[0])) == null || Kt.push(S), (st = v.get(S.from[0])) == null || st.push(S));
  for (const [S, P] of m) {
    const R = u(S);
    P.sort((K, U) => R.indexOf(K.to[1]) - R.indexOf(U.to[1]));
  }
  const f = (S) => !m.get(S).length, w = (S) => new Set(m.get(S).filter((P) => f(P.from[0])).map((P) => P.from[0])), y = (S) => new Set(v.get(S).map((P) => P.to[0])), b = (S, P) => {
    const R = /* @__PURE__ */ new Set([S]), K = [S];
    for (; K.length; )
      for (const U of y(K.pop())) {
        if (U === P) return !0;
        R.has(U) || R.add(U) && K.push(U);
      }
    return !1;
  }, x = new Set(s.filter((S) => w(S.id).size >= ea).map((S) => S.id)), k = (S, P) => S !== P && x.has(P) && !b(S, P) && !b(P, S), M = new Set([...x].filter((S) => [...w(S)].some((P) => [...y(P)].some((R) => k(S, R))))), _ = (S) => {
    const P = new Set(m.get(S).map((R) => R.from[0]));
    return P.size === 1 ? [...P][0] : void 0;
  }, N = (S) => {
    var W;
    const P = a.get(_(S)), R = Object.keys(((W = Q(e.catalog, P)) == null ? void 0 : W.outputs) ?? {}), K = Tt({ ...P, x: 0, y: 0 }, Q(e.catalog, P)).filter((Y) => Y.dir === "out"), U = (Y) => {
      var it;
      return ((it = K.find((q) => q.name === Y)) == null ? void 0 : it.y) ?? R.indexOf(Y);
    };
    return Math.min(...m.get(S).map((Y) => U(Y.from[1])));
  }, $ = (S) => Pa.test(a.get(S).type) && !f(S), z = (S) => {
    var P;
    return $(S) || !f(S) && !v.get(S).length && ((P = Q(e.catalog, a.get(S))) == null ? void 0 : P.category) === "io" && !x.has(S);
  }, H = new Map(s.map((S) => [S.id, []])), G = /* @__PURE__ */ new Map(), J = (S) => {
    G.set(S, 1);
    for (const P of v.get(S)) {
      const R = P.to[0];
      G.get(R) !== 1 && (H.get(S).includes(R) || H.get(S).push(R), G.has(R) || J(R));
    }
    G.set(S, 2);
  }, nt = [...s].sort((S, P) => S.y - P.y || S.x - P.x);
  nt.forEach((S) => f(S.id) && !G.has(S.id) && J(S.id)), nt.forEach((S) => !G.has(S.id) && J(S.id));
  const et = new Map(s.map((S) => [S.id, /* @__PURE__ */ new Set()]));
  for (const [S, P] of H) for (const R of P) et.get(R).add(S);
  const at = /* @__PURE__ */ new Map(), zt = /* @__PURE__ */ new Map(), Ne = /* @__PURE__ */ new Map();
  let At = 0;
  const fe = (S, P) => {
    at.set(S, P);
    let R = m.get(S).filter((Y) => et.get(S).has(Y.from[0]));
    const K = R.filter((Y) => !at.has(Y.from[0]) && !(M.has(S) && f(Y.from[0]))), U = (Y) => !(n.skipControl && nv.has(Y.to[1]));
    let W = K.find((Y) => U(Y) && !f(Y.from[0])) ?? K.find(U) ?? K.find((Y) => !f(Y.from[0]));
    W && new Set(K.slice(0, K.indexOf(W)).map((Y) => Y.from[0])).size >= Vb && (W = K.find(U) ?? W), W && (zt.set(S, W), fe(W.from[0], P)), M.has(S) && (R = [...R.filter((Y) => y(Y.from[0]).size < 2), ...R.filter((Y) => y(Y.from[0]).size >= 2)]);
    for (const Y of R)
      at.has(Y.from[0]) || (Ne.set(Y.from[0], S), fe(Y.from[0], At++));
  }, ts = sv(
    nt.filter((S) => Pa.test(S.type) || !v.get(S.id).length && !f(S.id)).map((S) => S.id),
    (S) => v.get(S).length ? void 0 : _(S),
    N
  ).map((S) => a.get(S));
  for (const S of ts) at.has(S.id) || fe(S.id, At++);
  for (const S of nt) at.has(S.id) || fe(S.id, At++);
  const $e = (S) => new Set(m.get(S).filter((P) => P.from[0] !== S && !et.get(S).has(P.from[0])).map((P) => P.from.join("."))).size, yi = (S) => new Set(m.get(S).filter((P) => f(P.from[0])).map((P) => P.from.join("."))).size, ze = [], ke = /* @__PURE__ */ new Set(), bi = (S) => {
    ke.add(S), H.get(S).forEach((P) => !ke.has(P) && bi(P)), ze.push(S);
  };
  nt.forEach((S) => !ke.has(S.id) && bi(S.id)), ze.reverse();
  const me = /* @__PURE__ */ new Map();
  if ((n.fold ?? 1) > 1) {
    for (const S of [...Ne.keys()].filter(f).sort((P, R) => at.get(P) - at.get(R))) {
      const P = Ne.get(S);
      me.set(P, [...me.get(P) ?? [], S]);
    }
    for (const [S, P] of me) (P.length < ea || M.has(S)) && me.delete(S);
  }
  const T = /* @__PURE__ */ new Map();
  if (n.centre)
    for (let S = 0; S < At; S++) {
      const P = ze.find((R) => at.get(R) === S && !f(R));
      P && yi(P) >= ea && !me.has(P) && !M.has(P) && T.set(S, P);
    }
  const A = new Set(T.values()), E = (S) => {
    const P = yi(S), R = A.has(S) ? Math.ceil((P - 1) / 2) : P - 1;
    return R >= 3 ? (R - 1 + $e(S)) * O + bc : 0;
  }, B = (S, P) => Math.ceil((r(S).w + Math.max(n.gap, h(S) + p(P) + 30, E(P) + (me.has(P) ? h(S) : 0))) / O) * O, V = [], Z = /* @__PURE__ */ new Map(), pt = (S) => {
    const P = Z.get(S);
    return P.run.get(S).back + P.col.get(S) * P.run.get(S).cs;
  }, ft = /* @__PURE__ */ new Map();
  for (const [S, P] of me) {
    const R = (ot = zt.get(S)) == null ? void 0 : ot.from[0], K = R !== void 0 && f(R) && at.get(R) === at.get(S) ? [R] : [], U = [...K, ...P], W = [], Y = (I) => `${r(I).w}x${r(I).h}`;
    for (const I of n.runs ? U : [])
      W.length && Y(W[W.length - 1][0]) === Y(I) ? W[W.length - 1].push(I) : W.push([I]);
    for (let I = 0; I < W.length && W.length > 1; )
      W[I].length >= Xb ? I++ : I ? W.splice(I - 1, 2, [...W[I - 1], ...W[I]]) : W.splice(0, 2, [...W[0], ...W[1]]);
    W.length || W.push(U);
    const it = { to: S, col: /* @__PURE__ */ new Map(), run: /* @__PURE__ */ new Map(), right: 0 };
    V.push(it);
    let q = 0;
    for (const I of W) {
      const tt = Math.min(n.fold, Math.max(W.length > 1 ? Math.min(2, I.length) : 1, Math.floor(I.length / 2))), Ot = Math.max(...I.map(p)) + Math.max(...I.map((St) => r(St).w + h(St))), ne = (St) => Math.max(n.gap, h(St) + p(S) + 30, Math.max(bc, E(S) - q * O) + h(St)), qt = { cs: Math.ceil((Ot + Yb) / O) * O, back: Math.ceil(Math.max(...I.map((St) => r(St).w + ne(St))) / O) * O, right: 0 }, Gt = I.filter((St) => !K.includes(St));
      for (const St of I) {
        const Lt = Gt.indexOf(St);
        it.col.set(St, Lt < 0 ? 0 : n.farFirst ? tt - 1 - Lt % tt : (Lt + I.length - Gt.length) % tt), it.run.set(St, qt), Z.set(St, it);
      }
      q += I.length;
    }
    ft.set(S, Math.ceil(Math.max(...U.map((I) => pt(I) + p(I))) / O) * O);
  }
  const Et = (S, P) => {
    var R;
    return ((R = Z.get(S)) == null ? void 0 : R.to) === P ? pt(S) : B(S, P);
  }, Pt = (S) => {
    const P = new Map(s.map((U) => [U.id, 0]));
    for (const U of V) {
      const W = Math.max(...[...U.col.keys()].map(pt));
      for (const Y of U.col.keys()) P.set(Y, W - pt(Y));
    }
    const R = () => {
      for (const U of ze)
        for (const W of H.get(U))
          S.has(`${U}>${W}`) || P.set(W, Math.max(P.get(W), P.get(U) + Math.max(Et(U, W), f(U) ? 0 : ft.get(W) ?? 0)));
    };
    R();
    for (let U = 0; !n.ragged && U < 8; U++) {
      const W = [...new Set(P.values())].sort((it, q) => it - q), Y = /* @__PURE__ */ new Map();
      for (let it = W.length - 1; it >= 0; it--) Y.set(W[it], it + 1 < W.length && W[it + 1] - W[it] <= Kb ? Y.get(W[it + 1]) : W[it]);
      if (W.every((it) => Y.get(it) === it)) break;
      for (const [it, q] of P) P.set(it, Y.get(q));
      R();
    }
    const K = Math.ceil(Math.max(0, ...s.filter((U) => !z(U.id)).map((U) => P.get(U.id) + r(U.id).w + n.gap)) / O) * O;
    for (const U of s) z(U.id) && P.set(U.id, Math.max(P.get(U.id), K));
    return { x: P, width: Math.max(0, ...s.map((U) => P.get(U.id) + r(U.id).w)) };
  };
  let xt = Pt(/* @__PURE__ */ new Set());
  if (n.wrap && !me.size && xt.width > gc) {
    const S = (K, U) => {
      for (const W of et.get(K)) U.has(W) || (U.add(W), S(W, U));
      return U;
    }, P = /* @__PURE__ */ new Map();
    for (let K = 0; K < At; K++) {
      const U = /* @__PURE__ */ new Set();
      for (const it of s) at.get(it.id) === K && S(it.id, U);
      const W = /* @__PURE__ */ new Set([K, ...[...U].filter((it) => !f(it)).map((it) => at.get(it))]), Y = [];
      for (const [it, q] of H) for (const I of q) W.has(at.get(it)) && !W.has(at.get(I)) && Y.push(`${it}>${I}`);
      Y.length && P.set([...W].sort().join(","), Y);
    }
    const R = /* @__PURE__ */ new Set();
    for (let K = 0; K < 6 && xt.width > gc; K++) {
      let U = null;
      for (const W of P.values()) {
        if (W.every((q) => R.has(q))) continue;
        const Y = /* @__PURE__ */ new Set([...R, ...W]);
        if (s.some((q) => et.get(q.id).size && [...et.get(q.id)].every((I) => Y.has(`${I}>${q.id}`)))) continue;
        const it = Pt(Y);
        (!U || it.width < U.c.width) && (U = { links: W, c: it });
      }
      if (!U || U.c.width > xt.width * 0.9) break;
      U.links.forEach((W) => R.add(W)), xt = U.c;
    }
  }
  const yt = xt.x;
  for (const S of V) {
    const P = [...S.col.keys()], R = (K) => yt.get(S.to) - pt(K);
    if (P.every((K) => R(K) >= yt.get(K) && H.get(K).every((U) => R(K) + Et(K, U) <= yt.get(U)))) for (const K of P) yt.set(K, R(K));
    for (const K of P) {
      const U = S.run.get(K);
      U.right = Math.max(U.right, yt.get(K) + r(K).w + h(K));
    }
    S.right = Math.max(...P.map((K) => S.run.get(K).right));
  }
  const bt = (S, P, R) => {
    var K;
    return ((K = Tt({ ...a.get(S), x: 0, y: 0 }, Q(e.catalog, a.get(S))).find((U) => U.dir === P && U.name === R)) == null ? void 0 : K.y) ?? 0;
  }, _t = (S) => {
    const P = new Set(v.get(S).map((R) => R.from[1]));
    return Tt({ ...a.get(S), x: 0, y: 0 }, Q(e.catalog, a.get(S))).filter((R) => R.dir === "out" && P.has(R.name)).map((R) => R.y).sort((R, K) => R - K);
  }, Bt = (S) => {
    var P;
    return ((P = Tt({ ...a.get(S), x: 0, y: 0 }, Q(e.catalog, a.get(S)))[0]) == null ? void 0 : P.y) ?? 0;
  }, ce = (S) => {
    const P = /* @__PURE__ */ new Map(), R = [], K = /* @__PURE__ */ new Map(), U = /* @__PURE__ */ new Map(), W = (q, I) => {
      const tt = zt.get(q), Ot = u(q), ne = Math.min(...m.get(q).filter((qt) => qt.from[0] === I).map((qt) => Ot.indexOf(qt.to[1])));
      return tt && P.has(q) && ne > Ot.indexOf(tt.to[1]) ? P.get(q).y + bt(q, "in", tt.to[1]) : -1 / 0;
    };
    let Y = 0, it = -1 / 0;
    for (let q = 0; q < At; q++) {
      const I = ze.filter((j) => at.get(j) === q);
      if (!I.length) continue;
      const tt = /* @__PURE__ */ new Map();
      for (const j of I) {
        const X = zt.get(j);
        tt.set(j, X && tt.has(X.from[0]) ? tt.get(X.from[0]) + bt(X.from[0], "out", X.from[1]) - bt(j, "in", X.to[1]) : 0);
      }
      for (const j of I) {
        let X = 0;
        for (const jt of m.get(j)) {
          const Jt = jt.from[0];
          if (jt === zt.get(j) || !tt.has(Jt) || Jt === j) continue;
          const vi = yt.get(Jt) + r(Jt).w, wi = yt.get(j), Rs = I.filter((Se) => Se !== Jt && Se !== j && yt.get(Se) < wi && yt.get(Se) + r(Se).w > vi);
          if (!Rs.length) continue;
          const Oo = tt.get(j) + bt(j, "in", jt.to[1]), su = Rs.map((Se) => tt.get(Se) - 16), Rr = Rs.map((Se) => tt.get(Se) + r(Se).h + c.get(Se).h);
          Oo > Math.min(...su) && Oo < Math.max(...Rr) && (X = Math.max(X, Math.max(...Rr) + ut - Oo));
        }
        if (!X) continue;
        X = Math.ceil(X / O) * O;
        const lt = /* @__PURE__ */ new Set([j]);
        for (const jt of I) {
          const Jt = zt.get(jt);
          Jt && lt.has(Jt.from[0]) && lt.add(jt);
        }
        for (const jt of lt) tt.set(jt, tt.get(jt) + X);
      }
      const Ot = S.get(q) ?? 0;
      if (Ot)
        for (const j of I) f(j) || tt.set(j, tt.get(j) + Ot);
      const ne = Math.min(...tt.values()), qt = ne - rv(ut - (tt.get(I[0]) - ne + Bt(I[0])), O), Gt = I.map((j) => {
        const X = r(j);
        return { id: j, x: yt.get(j) - p(j), dy: tt.get(j) - qt, w: X.w + p(j) + h(j), h: X.h + c.get(j).h };
      });
      for (const j of I) {
        const X = zt.get(j);
        if (!X || !tt.has(X.from[0])) continue;
        const lt = yt.get(X.from[0]) + r(X.from[0]).w;
        yt.get(j) > lt && Gt.push({ id: "", x: lt, dy: tt.get(j) - qt + bt(j, "in", X.to[1]), w: yt.get(j) - lt, h: 0, row: !0 });
      }
      const St = I.length === 1 && f(I[0]) ? I : [], Lt = St.length ? Z.get(I[0]) : void 0, se = Lt ? _t(I[0]) : [];
      if (Lt && se.length) {
        const j = yt.get(I[0]) + r(I[0]).w, X = Lt.right;
        X > j && Gt.push({ id: "", x: j, dy: Gt[0].dy + se[0], w: X - j, h: se[se.length - 1] - se[0] });
      }
      if (!Lt)
        for (const j of I)
          for (const X of v.get(j)) {
            const lt = V.find((Jt) => Jt.to === X.to[0]), jt = yt.get(j) + r(j).w;
            lt && at.get(lt.to) !== q && lt.right > jt && Gt.push({ id: "", x: jt, dy: tt.get(j) - qt + bt(j, "out", X.from[1]), w: lt.right - jt, h: 0 });
          }
      const ge = (j, X) => j.src && (St.length || X.id && f(X.id)) || j.out && (ye || X.id && z(X.id)) ? Math.min(j.lines && o === yc ? ut : o, n.vgap) : n.vgap, Zd = (j, X, lt) => j.row ? lt.wire ? X > lt.y - O && X < lt.y + lt.h + O : X > lt.y - ut && X < lt.y + lt.h + ut + 2 : !j.id && lt.wire ? X < lt.y + lt.h + O && lt.y < X + j.h + O : j.id ? lt.wire ? X - 16 - ut < lt.y + lt.h && lt.y < X + j.h + O : X < lt.y + lt.h + Math.max(ge(lt, j), Lt && lt.src ? Qb : 0) && lt.y < X + j.h : X < lt.y + lt.h + ge(lt, j) && lt.y - ut < X + j.h, Dr = (j) => Gt.some((X) => R.some((lt) => X.x < lt.x + lt.w + 30 && lt.x < X.x + X.w + 30 && Zd(X, j + X.dy, lt))), Yd = Lt ? Math.max(U.get(Lt) ?? -1 / 0, W(Lt.to, I[0])) : 0, Qd = Lt && Math.max(K.get(at.get(Lt.to)) ?? 0, se.length ? Math.ceil((Yd + O - se[0] - Gt[0].dy) / O) * O : 0), ye = I.length === 1 && z(I[0]) ? m.get(I[0])[0] : void 0, tu = I.some((j) => M.has(j)) ? Math.min(Y, Math.max(0, it)) : ye && P.has(ye.from[0]) ? Math.min(Y, P.get(ye.from[0]).y) : Y, eu = ye ? [...y(ye.from[0])].filter((j) => j !== I[0] && P.has(j) && z(j)).map((j) => P.get(j).y) : [];
      let he = Qd ?? Math.floor(Math.max(tu, ...eu) / O) * O;
      const nu = (j, X) => P.get(X).x - (yt.get(j) + r(j).w) <= B(j, X), On = (Lt || St.some((j) => [...y(j)].some((X) => M.has(X))) ? [] : St).flatMap((j) => v.get(j).filter((X) => P.has(X.to[0]) && !A.has(X.to[0]) && nu(j, X.to[0])).map((X) => ({ id: j, w: X })))[0], Ds = On ? P.get(On.w.to[0]).y + bt(On.w.to[0], "in", On.w.to[1]) - bt(On.id, "out", On.w.from[1]) - (tt.get(On.id) - qt) : (
        // (an output: level with the output feeding it)
        ye && P.has(ye.from[0]) && P.get(ye.from[0]).y + bt(ye.from[0], "out", ye.from[1]) - bt(I[0], "in", ye.to[1]) - Gt[0].dy
      );
      if (Ds !== void 0 && Ds !== !1 && Ds >= he && !Dr(Ds)) he = Ds;
      else for (; Dr(he); ) he += O;
      for (const j of Gt) {
        if (!j.id) {
          j.row || R.push({ x: j.x, y: he + j.dy, w: j.w, h: j.h, src: !0, wire: !0 });
          continue;
        }
        P.set(j.id, { x: j.x + p(j.id), y: he + j.dy }), R.push({ x: j.x, y: he + j.dy - 16, w: j.w, h: j.h + 16, src: f(j.id), out: z(j.id), lines: c.get(j.id).h > 21 });
        const X = Z.get(j.id), lt = X ? _t(j.id) : [];
        X && lt.length && U.set(X, Math.max(U.get(X) ?? -1 / 0, he + j.dy + lt[lt.length - 1]));
        const jt = me.has(j.id) ? zt.get(j.id) : void 0;
        if (jt && tt.has(jt.from[0])) {
          const Jt = jt.from[0], vi = yt.get(Jt) + r(Jt).w, wi = he + j.dy + bt(j.id, "in", jt.to[1]), Rs = he + tt.get(Jt) - qt + r(Jt).h + c.get(Jt).h;
          R.push({ x: vi, y: wi, w: yt.get(j.id) - vi, h: Math.max(0, Rs - wi), src: !0, wire: !0 });
        }
      }
      K.set(q, he), I.some((j) => M.has(j)) && (it = he), Y = Math.max(Y, he);
    }
    return P;
  };
  let Ct = ce(/* @__PURE__ */ new Map());
  const Vt = /* @__PURE__ */ new Map();
  for (const [S, P] of T) {
    const R = Ct.get(P), K = m.get(P).filter((W) => f(W.from[0]) && Ct.has(W.from[0])).map((W) => Ct.get(W.from[0]).y + bt(W.from[0], "out", W.from[1]) - R.y - bt(P, "in", W.to[1])).sort((W, Y) => W - Y), U = Math.round(K[K.length >> 1] / O) * O;
    U >= O && Vt.set(S, U);
  }
  return Vt.size && (Ct = ce(Vt)), Ct;
}
function wc(s, t, e) {
  const n = t.flatMap((i) => {
    const o = s.get(i.id);
    if (!o) return [];
    const a = { ...i, ...o }, r = Q(e.catalog, i);
    return [Ft(a, r), ..._n(a, r)].filter((c) => !!c);
  });
  return n.length ? {
    w: Math.max(...n.map((i) => i.x + i.w)) - Math.min(...n.map((i) => i.x)),
    h: Math.max(...n.map((i) => i.y + i.h)) - Math.min(...n.map((i) => i.y))
  } : { w: 0, h: 0 };
}
function Ci(s, t, e, n, i, o) {
  const a = (p) => {
    const { w: m, h: v } = wc(p, s, e);
    return v / Math.max(m, 1);
  }, r = (p) => Math.min(...Gb.map((m) => Math.max(p / m, m / p))), c = vc(s, t, e, n, i, o);
  if (a(c) <= qb) return c;
  const h = (p) => {
    const { w: m, h: v } = wc(p, s, e);
    return (Fi(s, t, e, p) + m * v / 1e3) * (1 + (r(v / Math.max(m, 1)) - 1) / 4);
  };
  let u = { pos: c, off: r(a(c)), cost: 1 / 0 };
  const d = /* @__PURE__ */ new Set();
  for (let p = 2; p <= Zb; p++)
    for (const m of [!0, !1])
      for (const v of [!1, !0]) {
        const f = vc(s, t, e, { ...n, fold: p, farFirst: v, runs: m }, i, o), w = fr(f);
        if (d.has(w)) continue;
        d.add(w);
        const y = { pos: f, off: Math.max(r(a(f)), Jb), cost: h(f) };
        (y.off < u.off - 1e-6 || y.off < u.off + 1e-6 && y.cost < u.cost) && (u = y);
      }
  return u.pos;
}
const xc = (s) => s.slice(1, -1).filter((t, e) => s[e].x === t.x != (t.x === s[e + 2].x)).length;
function iv(s, t, e, n, i) {
  const o = new Map(t.map((h) => [h.id, h])), a = /* @__PURE__ */ new Map();
  for (const h of e) for (const u of /* @__PURE__ */ new Set([h.from[0], h.to[0]])) a.set(u, (a.get(u) ?? 0) + 1);
  const r = (h, u) => {
    const d = { ...o.get(h), ...s.get(h) }, p = Q(n.catalog, d);
    return [Ft(d, p), ..._n(d, p)].filter((m) => !!m).map((m) => ({ x: m.x - u, y: m.y - u, w: m.w + 2 * u, h: m.h + 2 * u }));
  };
  let c = fo(s, t, e, n);
  for (let h = 0; h < c.routes.length; h++) {
    const u = c.routes[h], d = xc(u);
    if (!d) continue;
    let p = { y: u[0].y, len: -1 };
    for (let f = 1; f < u.length; f++) u[f].y === u[f - 1].y && Math.abs(u[f].x - u[f - 1].x) > p.len && (p = { y: u[f].y, len: Math.abs(u[f].x - u[f - 1].x) });
    const [m, v] = c.ends[h];
    for (const [f, w] of [[m, p.y - u[0].y], [v, p.y - u[u.length - 1].y]]) {
      if (a.get(f) !== 1 || !w || Math.abs(w) > ev) continue;
      const y = s.get(f);
      y.y += w;
      const b = r(f, tv), k = !t.some((_) => _.id !== f && r(_.id, 0).some((N) => b.some(($) => Va($, N)))) ? fo(s, t, e, n) : void 0, M = k && xc(k.routes[h]) < d ? us(un(s, t, e, n)) : 1 / 0;
      if (M <= i) {
        i = M, c = k;
        break;
      }
      y.y -= w;
    }
  }
  return i;
}
function Fi(s, t, e, n) {
  const i = new Map(s.map((u) => [u.id, { ...u, ...n.get(u.id) ?? {} }])), o = [];
  let a = 0, r = 0, c = 0;
  for (const u of t) {
    const d = i.get(u.from[0]), p = i.get(u.to[0]);
    if (!d || !p) continue;
    const m = Tt(d, Q(e.catalog, d)).find((f) => f.dir === "out" && f.name === u.from[1]), v = Tt(p, Q(e.catalog, p)).find((f) => f.dir === "in" && f.name === u.to[1]);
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
const $c = 2 * ut, ov = 6;
function av(s, t, e, n, i, o, a, r) {
  const c = t.map(($) => Wt(Q(i.catalog, $), $.params, $.comment)), h = Math.max(...c.map(($) => $.w)), u = c.reduce(($, z) => $ + z.h, 0) + (t.length - 1) * $c, d = [], p = [];
  for (const $ of e) {
    const z = { ...$, ...s.get($.id) }, H = Q(i.catalog, z), G = _n(z, H).filter((et) => !!et), J = new Set(Object.keys(le(H, z.params)).filter((et) => !o.has(`${$.id}.${et}`))), nt = Ya(z, H, J).map((et) => ({ x: z.x + et.x, y: z.y + et.y, w: et.w, h: et.h }));
    d.push(Ft(z, H), ...G), p.push(...[Ft(z, H), ...nt].map((et) => ({ r: et, gap: O })), ...G.map((et) => ({ r: et, gap: 0 })));
  }
  for (const $ of fo(s, e, n, i).routes)
    for (let z = 1; z < $.length; z++) {
      const [H, G] = [$[z - 1], $[z]];
      p.push({ r: { x: Math.min(H.x, G.x), y: Math.min(H.y, G.y), w: Math.abs(G.x - H.x), h: Math.abs(G.y - H.y) }, gap: O });
    }
  const m = {
    x: Math.min(...d.map(($) => $.x)),
    y: Math.min(...d.map(($) => $.y)),
    r: Math.max(...d.map(($) => $.x + $.w)),
    b: Math.max(...d.map(($) => $.y + $.h))
  }, v = ($) => {
    const z = p.filter(({ r: H }) => H.x < $ + h + O && H.x + H.w > $ - O);
    return Math.floor(((z.length ? Math.min(...z.map(({ r: H, gap: G }) => H.y - G)) : m.y) - u) / O) * O;
  }, f = /* @__PURE__ */ new Map();
  for (const $ of n) $.from[0] !== $.to[0] && f.set($.to[0], (f.get($.to[0]) ?? /* @__PURE__ */ new Set()).add($.to[1]));
  const w = e.filter(($) => f.has($.id) && !Pa.test($.type)).map(($) => ({ id: $.id, ...s.get($.id) })).sort(($, z) => f.get(z.id).size - f.get($.id).size || $.x - z.x || $.y - z.y)[0], y = $t(a.x, O), b = [];
  if (w) {
    const $ = Math.max(y, Math.floor((m.r - h) / O) * O);
    for (let z = $t(w.x, O); !b.length || z >= $; z -= O) b.push(z);
  }
  const x = [.../* @__PURE__ */ new Set([...b, y])].map(($, z) => {
    const H = v($);
    return { x: $, y: H, i: z, area: (Math.max(m.r, $ + h) - Math.min(m.x, $)) * (m.b - Math.min(m.y, H)) };
  }).sort(($, z) => $.area - z.area || $.i - z.i), k = x.slice(0, ov - 1);
  k.some(($) => $.x === y) || k.push(x.find(($) => $.x === y));
  const M = ($, z) => {
    let H = z;
    return t.map((G, J) => {
      const nt = { ...G, x: $, y: H };
      return H += c[J].h + $c, nt;
    });
  };
  let _;
  for (const $ of k) {
    const z = M($.x, $.y), H = us(un(s, e, n, i, z));
    if ((!_ || H < _.left) && (_ = { y: $.y, placed: z, left: H }), H <= r) break;
  }
  const N = Math.max(0, $t(a.y, O) - _.y);
  if (N) for (const $ of s.values()) $.y += N;
  for (const $ of _.placed) s.set($.id, { x: $.x, y: $.y + N });
  return _.left;
}
function kc(s, t, e, n = [], i) {
  const o = s.filter((y) => y.type !== qe);
  if (o.length < 2) return [];
  const a = new Set(o.map((y) => y.id)), r = new Map(o.map((y) => [y.id, y])), c = t.filter((y) => a.has(y.from[0]) && a.has(y.to[0])).map((y) => ({ ...y, to: [...y.to] })), h = (i == null ? void 0 : i.x) ?? Math.min(...s.map((y) => y.x)), u = s.filter((y) => y.type === qe).sort((y, b) => y.y - b.y || y.x - b.x), d = (i == null ? void 0 : i.y) ?? Math.min(...s.map((y) => y.y)), p = Math.ceil((d - ut) / O) * O + ut, m = new Set(t.map((y) => `${y.to[0]}.${y.to[1]}`)), v = /* @__PURE__ */ new Set(), f = [], w = (y) => new Map([...y].map(([b, x]) => [b, Wi(r.get(b), x.x + h, x.y + p, e)]));
  for (const y of Wb) {
    let b = Ci(o, c, e, y, m), x = c;
    const k = po(o, e, fc(o, c, e, b));
    if (k.length) {
      x = jb(c, k);
      const $ = Ci(o, x, e, y, m);
      !po(o, e, fc(o, x, e, $)).length && Fi(o, x, e, $) <= Fi(o, x, e, b) && (b = $);
    }
    let M = w(b);
    const _ = fr(M) + (k.length ? JSON.stringify(k) : "");
    if (v.has(_)) continue;
    v.add(_);
    let N;
    f.push({
      name: y.name,
      result: () => {
        if (!N) {
          let $ = na(M, o, x, e);
          if ($) {
            const z = w(Ci(o, x, e, y, m, y.vgap)), H = na(z, o, x, e);
            H < $ && ([M, $] = [z, H]);
          }
          if ($) {
            const z = w(Ci(o, x, e, { ...y, ragged: !0 }, m)), H = na(z, o, x, e);
            H < $ && ([M, $] = [z, H]);
          }
          $ = iv(M, o, x, e, $), u.length && ($ = av(M, u, o, x, e, m, { x: h, y: d }, $)), n.length && hv(M, s, n, e), N = { name: y.name, pos: M, score: Fi(o, x, e, M), left: $, swaps: k };
        }
        return N;
      }
    });
  }
  return f;
}
function Sc(s, t) {
  if (!s.length || !s[0].result().left) return s;
  const e = s.filter((i) => t <= 60 || !i.name.endsWith("compact"));
  let n = e[0];
  for (const i of e)
    if (i.result().left < n.result().left && (n = i), !n.result().left) break;
  return [n, ...s.filter((i) => i !== n)];
}
const rv = (s, t) => (s % t + t) % t, fr = (s) => [...s].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), jn = 2 * O;
function lv(s) {
  return { x: Math.ceil((s.x + jn) / O) * O, y: s.y + uh + O };
}
function cv(s, t, e, n) {
  const i = t.flatMap((r) => {
    const c = e.get(r.id);
    if (!c) return [];
    const h = { ...r, ...c }, u = Q(n.catalog, r);
    return [Ft(h, u), ..._n(h, u)].filter((d) => !!d);
  });
  if (!i.length) return { width: s.params.width, height: s.params.height };
  const o = Math.max(...i.map((r) => r.x + r.w)) + jn, a = Math.max(...i.map((r) => r.y + r.h)) + jn;
  return {
    width: Math.max(80, Math.ceil((o - s.x) / O) * O),
    height: Math.max(60, Math.ceil((a - s.y) / O) * O)
  };
}
function hv(s, t, e, n) {
  const i = (c) => {
    const h = Q(n.catalog, c);
    return [Ft(c, h), ..._n(c, h)].filter((u) => !!u);
  }, o = t.flatMap((c) => s.has(c.id) ? i({ ...c, ...s.get(c.id) }) : []).map((c) => ({ x: c.x - jn, y: c.y - jn, w: c.w + 2 * jn, h: c.h + 2 * jn })), a = e.flatMap(i);
  if (!o.length || !a.length) return;
  const r = (c, h) => !o.some((u) => a.some((d) => Va({ ...u, x: u.x + c, y: u.y + h }, d)));
  for (let c = 0; c < 400; c++) {
    let h = null;
    for (let u = -c; u <= c; u++)
      for (const [d, p] of [[u, -c], [u, c], [-c, u], [c, u]])
        h && Math.hypot(d, p) >= Math.hypot(...h) || r(d * O, p * O) && (h = [d, p]);
    if (h) {
      for (const u of s.values())
        u.x += h[0] * O, u.y += h[1] * O;
      return;
    }
  }
}
function Wi(s, t, e, n) {
  const i = Tt({ ...s, x: 0, y: 0 }, Q(n.catalog, s))[0], o = i ? (i.y % O + O) % O : 0;
  return { x: $t(t, O), y: $t(e + o, O) - o };
}
function fo(s, t, e, n, i = []) {
  const o = new Map([...i, ...t].map((d) => [d.id, { ...d, ...s.get(d.id) }])), a = [], r = [];
  for (const d of e) {
    const p = o.get(d.from[0]), m = o.get(d.to[0]), v = p && Tt(p, Q(n.catalog, p)).find((w) => w.dir === "out" && w.name === d.from[1]), f = m && Tt(m, Q(n.catalog, m)).find((w) => w.dir === "in" && w.name === d.to[1]);
    v && f && (a.push({ a: v, b: f, net: `${d.from[0]}.${d.from[1]}` }), r.push([d.from[0], d.to[0]]));
  }
  const c = [...o.values()].flatMap((d) => Mh(d, Q(n.catalog, d))), h = [...o.values()].map((d) => ({ id: d.id, r: { x: d.x, y: d.y, ...Wt(Q(n.catalog, d), d.params, d.comment) } })), u = [...o.values()].flatMap(
    (d) => _n(d, Q(n.catalog, d)).flatMap((p) => p ? [{ id: d.id, r: p }] : [])
  );
  return { routes: Eh(a, void 0, c).routes, nets: a.map((d) => d.net), ends: r, bodies: h, texts: u };
}
function un(s, t, e, n, i = []) {
  const { routes: o, nets: a, ends: r, bodies: c, texts: h } = fo(s, t, e, n, i), u = new Map(c.map((f) => [f.id, f.r])), d = [], p = (f) => {
    const w = o[f.n], [y, b] = r[f.n], x = w[0].y === f.c ? y : w[w.length - 1].y === f.c ? b : void 0;
    return x === void 0 ? void 0 : u.get(x);
  }, m = (f, w, y, b) => {
    if (f.dir === "v") {
      const [_, N] = [w.x + 0.5, Math.min(f.c, w.x) - 0.5];
      return { axis: "x", at: f.c, from: y ? _ : N, why: b, alt: { axis: "x", at: f.c, from: y ? N : _, why: b } };
    }
    const x = p(f), k = Math.min(f.c, w.y), M = (_) => {
      const N = x.x > w.x === _, $ = w.x + (N === _ ? 0.5 : -0.5);
      return N ? [$, 1 / 0] : [-1 / 0, $];
    };
    return y ? !x || x.y > w.y + 0.5 ? { axis: "y", at: f.c, from: w.y + 0.5, why: b } : x.y < w.y - 0.5 ? { axis: "y", at: f.c, from: w.y - 0.5, why: b } : { axis: "y", at: f.c, from: x.y - 0.5, xr: M(!0), why: b } : !x || x.y < k - 0.5 ? { axis: "y", at: f.c, from: k - 0.5, why: b } : x.y > w.y + 0.5 ? { axis: "y", at: f.c, from: w.y + 0.5, why: b } : { axis: "y", at: f.c, from: w.y - 0.5, xr: M(!1), why: b };
  }, v = (f, w) => f.dir === "h" ? f.c > w.y + w.h / 2 : f.c > w.x + w.w / 2;
  for (const f of Mp(o, a, r, c, O)) d.push(m(f, f.r, v(f, f.r), `near ${f.id}`));
  for (const f of _p(o, h)) {
    const w = u.get(f.id);
    d.push(m(f, w, f.dir === "h" ? f.r.y >= w.y + w.h - 0.5 : v(f, w), `text ${f.id}`));
  }
  d.push(...dv(o, a));
  for (const f of Ep(o)) d.push({ axis: f.dir === "h" ? "y" : "x", at: f.c, from: f.c - 0.5, why: "off raster" });
  if (!d.length)
    for (const f of Op(o, a)) {
      const w = Math.min(f.corner, f.x) - 0.5;
      d.push({ axis: "x", at: w, from: w, cosmetic: !0, why: "tight" });
    }
  return d;
}
function dv(s, t) {
  const e = (i) => `${i.dir}${i.c}|${i.lo}|${i.hi}`, n = new Set(pa(s, t).map(e));
  return pa(s, t, O).map((i) => {
    const o = i.dir === "v" ? i.c : i.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: n.has(e(i)) || void 0 };
  });
}
const us = (s) => s.length + 1e3 * s.filter((t) => t.hard).length, uv = 60, pv = 10;
function na(s, t, e, n, i = []) {
  let o = 3;
  const a = (m) => `${m.axis}|${m.from}|${m.xr ?? ""}`, r = (m) => `${m.why}|${m.axis}`, c = /* @__PURE__ */ new Set(), h = (m) => new Map([...m].map(([v, f]) => [v, { ...f }])), u = /* @__PURE__ */ new Set();
  let d = { n: 1 / 0, pos: h(s), first: "", kind: "" }, p = 0;
  for (let m = 0; m < uv; m++) {
    const v = (M) => [...s.values()].some((_) => _[M.axis] > M.from && (!M.xr || _.x > M.xr[0] && _.x < M.xr[1])), f = un(s, t, e, n, i).filter((M) => !u.has(a(M)) && (v(M) || M.alt && v(M.alt))), w = f.filter((M) => M.axis === "y").sort((M, _) => M.at - _.at), y = f.filter((M) => M.axis === "x").sort((M, _) => M.at - _.at), b = f.filter((M) => M.hard).sort((M, _) => M.at - _.at)[0] ?? w[0] ?? y[0];
    if (!b) return u.size ? us(un(s, t, e, n, i)) : 0;
    const x = f.length + 1e3 * f.filter((M) => M.hard).length;
    if (b.cosmetic && o-- <= 0) {
      if (d.n >= x) return us(f);
      for (const [M, _] of d.pos) s.set(M, _);
      return us(un(s, t, e, n, i));
    }
    const k = b.alt && c.has(r(b)) ? b.alt : b;
    if (x < d.n)
      d = { n: x, pos: h(s), first: a(b), kind: b.alt && !c.has(r(b)) ? r(b) : "" }, p = 0;
    else if (++p >= pv) {
      for (const [M, _] of d.pos) s.set(M, { ..._ });
      d.kind ? c.add(d.kind) : u.add(d.first), d = { n: 1 / 0, pos: h(s), first: "", kind: "" }, p = 0;
      continue;
    }
    for (const M of s.values()) M[k.axis] > k.from && (!k.xr || M.x > k.xr[0] && M.x < k.xr[1]) && (M[k.axis] += O);
  }
  if (d.n < 1 / 0) for (const [m, v] of d.pos) s.set(m, v);
  return us(un(s, t, e, n, i));
}
const Ni = ["x", "y", "xa", "xb"];
class Mc {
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
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && Ni.some((n) => e[n] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(Ni.map((n) => [n, e[n]])));
        for (const n of Ni) delete e[n];
      }
  }
  undo(t) {
    for (const [e, n] of this.prev) {
      const i = t.block(e);
      i && Object.assign(i, n);
    }
    for (const [e, n] of this.prevWires) for (const i of Ni) n[i] !== void 0 && (e[i] = n[i]);
  }
}
function fv(s) {
  const t = s.filter((i) => i.type !== qe), e = /* @__PURE__ */ new Map();
  for (const i of t) e.set(`${i.x},${i.y}`, (e.get(`${i.x},${i.y}`) ?? 0) + 1);
  const n = Math.max(0, ...e.values());
  return t.length >= 2 && (n === t.length || n >= 3);
}
class _c {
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
function mv(s) {
  const t = new Map(s.blocks.map((e) => [e.id, Dt(s, e)]));
  return s.wires.filter((e) => {
    const n = t.get(e.from[0]), i = t.get(e.to[0]);
    return n !== void 0 && i !== void 0 && n !== i;
  });
}
function gv(s) {
  var y;
  const t = mv(s.plan);
  if (!t.length) return null;
  const e = s.plan, n = te(e), i = (b) => {
    var x;
    return ((x = n.find((k) => k.id === b)) == null ? void 0 : x.name) || b;
  }, o = new Map(e.blocks.map((b) => [b.id, Dt(e, b)])), a = [], r = [], c = /* @__PURE__ */ new Set(), h = /* @__PURE__ */ new Set(), u = (b) => o.get(b.id) ?? Dt(e, b), d = /* @__PURE__ */ new Map();
  for (const b of e.blocks) {
    const x = u(b);
    d.has(x) || d.set(x, []), d.get(x).push(Ft(b, Q(s.catalog, b)));
  }
  const p = (b, x, k) => {
    const M = d.get(b) ?? [], _ = () => {
      const N = Ft(x, Q(s.catalog, x));
      return M.some(($) => N.x < $.x + $.w + ut && $.x < N.x + N.w + ut && N.y < $.y + $.h && $.y < N.y + N.h);
    };
    for (let N = 0; N < 200 && _(); N++) x.x += k * O;
    M.push(Ft(x, Q(s.catalog, x))), d.set(b, M);
  }, m = (b, x, k) => {
    const M = s.block(b);
    return M && Tt(M, Q(s.catalog, M)).find((_) => _.name === x && _.dir === k);
  }, v = /* @__PURE__ */ new Map();
  for (const b of e.wires) {
    const x = s.block(b.to[0]), k = s.block(b.from[0]);
    x && k && Te(x.type) && kt(x) && u(x) === u(k) && v.set(`${b.from[0]}.${b.from[1]}`, { name: kt(x), src: b.from[0], port: b.from[1] });
  }
  const f = /* @__PURE__ */ new Map();
  for (const b of e.blocks) Vn(b.type) && kt(b) && f.set(`${kt(b)}\0${u(b)}`, b.id);
  const w = /* @__PURE__ */ new Map();
  for (const b of t) {
    const x = s.block(b.from[0]), k = s.block(b.to[0]), M = u(x), _ = u(k), N = `${b.from[0]}.${b.from[1]}`, $ = Jh((y = Q(s.catalog, x)) == null ? void 0 : y.outputs[b.from[1]]);
    let z = v.get(N);
    if (!z) {
      const J = Xh(e, `${b.from[0]}_${b.from[1]}`, h);
      h.add(J);
      const nt = s.createBlock(`JUMP_OUT_${$}`, 0, 0, c);
      c.add(nt.id), nt.params = { name: J };
      const et = m(b.from[0], b.from[1], "out");
      nt.x = Math.ceil((((et == null ? void 0 : et.x) ?? 0) + 2 * O) / O) * O, nt.y = ((et == null ? void 0 : et.y) ?? Nt) - Nt, nt.sheet = M, p(M, nt, 1), a.push(nt), o.set(nt.id, M), r.push({ from: [b.from[0], b.from[1]], to: [nt.id, "IN"] }), z = { name: J, src: b.from[0], port: b.from[1], block: nt }, v.set(N, z), w.set(nt.id, /* @__PURE__ */ new Set());
    }
    z.block && w.get(z.block.id).add(i(_));
    const H = `${z.name}\0${_}`;
    let G = f.get(H);
    if (!G) {
      const J = s.createBlock(`JUMP_IN_${$}`, 0, 0, c);
      c.add(J.id), J.params = { name: z.name };
      const nt = m(b.to[0], b.to[1], "in"), et = Ft(J, Q(s.catalog, J)).w;
      J.x = Math.floor((((nt == null ? void 0 : nt.x) ?? 0) - et - 2 * O) / O) * O, J.y = ((nt == null ? void 0 : nt.y) ?? Nt) - Nt, J.sheet = _, J.comment = l("{src}.{port} from sheet {sheet}", { src: b.from[0], port: b.from[1], sheet: i(M) }), p(_, J, -1), a.push(J), o.set(J.id, _), f.set(H, J.id), G = J.id;
    }
    r.push({ from: [G, "OUT"], to: [b.to[0], b.to[1]], ...b.delay ? { delay: !0 } : {} });
  }
  for (const b of v.values())
    b.block && (b.block.comment = l("{src}.{port} → sheet {sheet}", { src: b.src, port: b.port, sheet: [...w.get(b.block.id)].join(", ") }));
  return new Oe([new Ae(t, []), new Ss(a, r)], l("Replace cross-sheet wires by jump marks"));
}
const Ec = 0.2, Ac = 4;
class yv {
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
    this.scale = Math.min(Ac, Math.max(Ec, this.scale * e)), this.x = t.x - n.x * this.scale, this.y = t.y - n.y * this.scale;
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
    this.scale = Math.min(Ac, Math.max(Ec, Math.min(u, 1.5)));
    const d = (p, m, v) => v * this.scale <= p - 2 * i || !h ? (p - v * this.scale) / 2 - m * this.scale : i - m * this.scale;
    return this.x = d(e, t.x, t.w), this.y = d(n, t.y, t.h), h && (t.w * this.scale > e - 2 * i + 0.5 || t.h * this.scale > n - 2 * i + 0.5);
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const bv = 14, vv = 2 * ut;
class on {
  constructor(t, e) {
    this.selection = new _c(), this.wireSelection = new _c(), this.hint = "", this.quickAdd = null, this.armed = null, this.tapWiring = !1, this.snapPx = bv, this.viewport = new yv(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.staticKey = "", this.staticLayout = null, this.staticEnds = /* @__PURE__ */ new Map(), this.fullRoutes = 0, this.listeners = /* @__PURE__ */ new Set(), this.viewListeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new Vf(t, e), this.history = new Jf(this.model), this.history.fixup = gv, this.sheet = te(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), te(this.model.plan).some((n) => n.id === this.sheet) || (this.sheet = te(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((n) => n.id)), this.wireSelection.prune(this.model.plan.wires.map(ue)), this.emit();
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
    return rl(e.x, e.y, n.x, n.y);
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
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = _b(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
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
    return ((e = this.view.stand.get(t.id)) == null ? void 0 : e.entry) ?? Q(this.model.catalog, t);
  }
  /** The block port behind a shown port (a port of a collapsed area: its area connection's). */
  realPort(t, e, n) {
    return this.view.real.get(ds(t, e, n)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, n, i) {
    var h;
    const o = this.view, a = o.shown.get(ds(t, e, n)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
    if (!a) return null;
    let r = ((h = o.stand.get(a.id)) == null ? void 0 : h.block) ?? this.model.block(a.id);
    if (!r) return null;
    i != null && i.ids.has(a.id) && (r = { ...r, x: r.x + i.dx, y: r.y + i.dy });
    const c = Tt(r, this.entryOf(r)).find((u) => u.dir === n && u.name === a.port);
    return c ? { ...c, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const n of this.shownBlocks)
      for (const i of Tt(n, this.entryOf(n))) {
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
      const o = Hf(i, this.model.plan, t);
      (o.stale ?? []).join() !== (n.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== Mt) return;
    const n = { ...e.params, collapsed: !Ks(e) }, i = new Js(t, { params: n });
    i.label = Ks(e) ? l("Expand area") : l("Collapse area"), this.history.run(i), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return lh(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return te(this.model.plan);
  }
  /**
   * The current sheet has no layout (blocks stacked on identical coordinates): arrange it, unsaved
   * (the change is on the undo stack and marks the plan dirty). True when it arranged.
   */
  arrangeIfMissing() {
    return fv(this.blocks) ? (this.selection.clear(), this.wireSelection.clear(), this.arrange() !== null) : !1;
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit(), this.onLayoutMissing && this.arrangeIfMissing() && this.onLayoutMissing());
  }
  /** Which wire ends where: variants are made for the wires of the moment. */
  wireSig() {
    return this.wires.map(ue).join(";");
  }
  posKey(t) {
    return t.map((e) => {
      const n = this.model.block(e);
      return `${e}:${n == null ? void 0 : n.x},${n == null ? void 0 : n.y}` + ((n == null ? void 0 : n.type) === Mt ? `,${n.params.width}x${n.params.height}${Ks(n) ? "c" : ""}` : "");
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
    const t = this.blocks.filter((f) => f.type !== Mt && this.selection.has(f.id)), e = this.blocks.filter((f) => f.type === Mt && this.selection.has(f.id)), n = Eo(this.blocks, this.model.catalog);
    let i, o;
    if (t.length >= 2) {
      const f = this.blocks.filter((w) => w.type !== Mt && !this.selection.has(w.id));
      i = t.map((w) => w.id), o = () => this.groupVariants(t, f);
    } else e.length ? (i = [...e.map((f) => f.id), ...$s(this.blocks, this.model.catalog, e.map((f) => f.id))], o = () => this.areasArranged(e, n)) : (i = this.blocks.map((f) => f.id), o = () => this.areasArranged([void 0], n));
    let a = this.arrangeState;
    if (!a || a.key !== this.posKey(i) + this.wireSig()) {
      const f = o();
      if (!f.length) return null;
      a = { key: "", variants: f, i: -1, shown: /* @__PURE__ */ new Map(), applied: [] };
    }
    const r = (f, w) => (a.shown.get(w) ?? f) !== f;
    let c = a.variants[(a.i + 1) % a.variants.length], h = c.result();
    for (; a.variants.length > 1 && a.i + 1 < a.variants.length && r(c, h.key); )
      a.variants.splice(a.i + 1, 1), c = a.variants[(a.i + 1) % a.variants.length], h = c.result();
    a.i = (a.i + 1) % a.variants.length, a.shown.set(h.key, c);
    const u = l("Arrange ({name})", { name: l(h.name) }), d = [];
    for (const [f, w] of h.sizes) {
      const y = this.model.block(f);
      y && (y.params.width !== w.width || y.params.height !== w.height) && d.push(new Js(f, { params: { ...y.params, ...w } }));
    }
    const p = new Mc(h.pos, u), m = mc(Hb(a.applied), h.swaps), v = [p, ...d, ...m.length ? [new Ti(m, u)] : []];
    return this.history.run(v.length > 1 ? new Oe(v, u) : p), m.length && this.wireSelection.clear(), a.applied = h.swaps, a.key = this.posKey(i) + this.wireSig(), this.arrangeState = a, { name: h.name, i: a.i, n: a.variants.length, swapped: h.swaps.length };
  }
  /**
   * Swap the wires on interchangeable inputs (+ × & ≥1 MIN MAX …) so that they cross less: for the
   * selected blocks, else the whole sheet. First the wires of each block go in the order of their
   * sources, top down (``inputSwaps``), then in the order they arrive at the block (the row of their
   * last vertical part: detour lanes, trunks); then any two wires of a block change places where the
   * routed sheet has fewer crossings after it (also a wire coming back from the right), and blocks with
   * 3 or 4 wired inputs try every order. Nothing moves; the
   * negation and the stored constant of an input go with its wire, the plan computes the same. A swap
   * that would leave more crossings than before is dropped. One that would bring wires closer than one
   * raster step only stays when moving everything beyond it apart (at most 3 raster steps, areas stay
   * whole) gives them room again, without new wires close to blocks or texts. Returns the number of
   * blocks changed (one undo step).
   */
  untangle() {
    const t = this.view.hidden, e = this.blocks.filter(($) => !t.has($.id)), n = this.selection.size ? e.filter(($) => this.selection.has($.id)) : e, i = ($) => pa($.map((z) => z.pts), $.map((z) => z.net), O).length, o = () => (this.layoutKey = "", this.layout().lines), a = () => new Map(e.map(($) => [$.id, { x: $.x, y: $.y }])), r = () => un(a(), e, this.wires, this.model).filter(($) => $.why.startsWith("near") || $.why.startsWith("text")).length, c = ($, z) => {
      if (t.size) return;
      const H = e.filter((nt) => nt.type === Mt), G = a(), J = () => G.forEach((nt, et) => Object.assign(this.model.block(et), nt));
      try {
        for (let nt = 0; nt < $v; nt++) {
          const at = un(a(), e, this.wires, this.model).filter((At) => At.why === "overlap").sort((At, fe) => +!!fe.hard - +!!At.hard || At.at - fe.at)[0];
          if (!at || H.some((At) => {
            const { w: fe, h: ts } = bs(At.params);
            return at.axis === "x" ? At.x <= at.from && At.x + fe > at.from : At.y <= at.from && At.y + ts > at.from;
          })) return;
          for (const At of e) At[at.axis] > at.from && (At[at.axis] += O);
          const Ne = o();
          if (i(Ne) <= $) return r() <= z ? { pos: a(), n: Pi(Ne) } : void 0;
        }
        return;
      } finally {
        J();
      }
    };
    let h = this.layout().lines, u = i(h), d = Pi(h), p = 0;
    const m = ($) => {
      const z = new Ti($);
      z.do(this.model);
      const H = o(), G = Pi(H);
      let J = { n: G };
      if (i(H) > u)
        if (G >= d) J = { n: 1 / 0 };
        else {
          const nt = c(u, p);
          J = nt ? { n: nt.n, pos: nt.pos } : { n: 1 / 0 };
        }
      return z.undo(), o(), J;
    }, v = [];
    let f = [], w = /* @__PURE__ */ new Set();
    const y = ($, z) => {
      const H = [new Ti($), new Mc(z)];
      for (const G of H) G.do(this.model);
      v.push(...H);
      for (const G of $) w.add(G.id);
      f = [], h = o(), u = i(h), d = Pi(h), p = r();
    };
    p = r();
    const b = () => h.map(($) => ({ to: $.wire.to, a: $.from, b: $.pts.at(-1), via: Ib($.pts) })), x = po(n, this.model, b());
    if (x.length) {
      const $ = m(x);
      if ($.pos) y(x, $.pos);
      else if ($.n <= d) [f, d] = [x, $.n];
      else
        for (const z of x) {
          const H = m([...f, z]);
          H.pos ? y([...f, z], H.pos) : H.n <= d && ([f, d] = [[...f, z], H.n]);
        }
    }
    const k = po(n, this.model, b(), "approach");
    if (k.length && JSON.stringify(k) !== JSON.stringify(x)) {
      const $ = m(k);
      $.pos ? y(k, $.pos) : $.n < d && ([f, d] = [k, $.n]);
    }
    let M = wv;
    for (let $ = !0; $ && d > 0 && M > 0; ) {
      $ = !1;
      const z = /* @__PURE__ */ new Map();
      for (const H of h) (z.get(H.wire.to[0]) ?? z.set(H.wire.to[0], /* @__PURE__ */ new Set()).get(H.wire.to[0])).add(H.wire.to[1]);
      for (const H of [!1, !0]) {
        for (const G of n) {
          const J = pr(Q(this.model.catalog, G), G.params).filter((et) => {
            var at;
            return (at = z.get(G.id)) == null ? void 0 : at.has(et);
          });
          if (J.some((et) => G.tparams && et in G.tparams)) continue;
          const nt = [];
          if (H) J.length >= 3 && J.length <= xv && nt.push(...Fb(G.id, J).map((et) => et.map).filter((et) => Object.keys(et).length > 2));
          else for (let et = 0; et < J.length; et++) for (let at = et + 1; at < J.length; at++) nt.push({ [J[et]]: J[at], [J[at]]: J[et] });
          for (const et of nt) {
            if (d <= 0 || M <= 0) break;
            M--;
            const at = mc(f, [{ id: G.id, map: et }]), zt = m(at);
            zt.pos ? (y(at, zt.pos), $ = !0) : zt.n < d && ([f, d, $] = [at, zt.n, !0]);
          }
        }
        if ($) break;
      }
    }
    const _ = /* @__PURE__ */ new Set([...w, ...f.map(($) => $.id)]);
    if (!_.size) return 0;
    for (const $ of [...v].reverse()) $.undo(this.model);
    o();
    const N = [...v, ...f.length ? [new Ti(f)] : []];
    return this.history.run(N.length > 1 ? new Oe(N, l("Untangle inputs")) : N[0]), this.wireSelection.clear(), _.size;
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return Sc(kc(t, this.wires, this.model, e), t.length).map((n) => {
      let i;
      return {
        result: () => {
          if (!i) {
            const { pos: o, swaps: a } = n.result();
            i = { name: n.name, pos: o, sizes: /* @__PURE__ */ new Map(), swaps: a, key: Oc(o, /* @__PURE__ */ new Map(), a) };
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
            r = { name: n[0][a % n[0].length].name, pos: c, sizes: h, swaps: u, key: Oc(c, h, u) };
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
    const n = this.model.catalog, i = (b) => e.get(b.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((b) => b.type !== Mt && i(b)), a = this.blocks.filter((b) => b.type === Mt && i(b)), r = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), h = [];
    for (const b of a) {
      if (Ks(b)) {
        const { w: k, h: M } = bs(b.params);
        c.set(b.id, { width: k, height: M });
        continue;
      }
      const x = this.areaVariants(b, e)[0].result();
      x.pos.forEach((k, M) => r.set(M, k)), x.sizes.forEach((k, M) => c.set(M, k)), h.push(...x.swaps);
    }
    const u = /* @__PURE__ */ new Map();
    for (const b of a) for (const x of $s(this.blocks, n, [b.id])) u.set(x, b.id);
    const d = new Map(n), p = a.map((b) => {
      const x = this.blocks.filter((_) => e.get(_.id) === b.id && (vn.test(_.type) || wn.test(_.type))).map((_) => ({ ..._, ...r.get(_.id) })), k = this.view.stand.get(b.id), M = k ? { ...k, entry: { ...k.entry, box: { ...k.entry.box, h: Math.max(k.entry.box.h, c.get(b.id).height) } } } : Eb(b, c.get(b.id), x, n);
      return d.set(M.entry.type, M.entry), M.block;
    }), m = (b, x) => {
      var k;
      return x.test(((k = this.model.block(b)) == null ? void 0 : k.type) ?? "") && e.get(b) === u.get(b) ? b : "";
    }, v = [];
    for (const b of this.wires) {
      const x = u.get(b.from[0]), k = u.get(b.to[0]);
      x && x === k || v.push({ ...b, from: x ? [x, m(b.from[0], wn)] : b.from, to: k ? [k, m(b.to[0], vn)] : b.to });
    }
    const f = (b, x = []) => {
      const k = /* @__PURE__ */ new Map();
      for (const _ of o) {
        const N = (b == null ? void 0 : b.get(_.id)) ?? _;
        k.set(_.id, { x: N.x, y: N.y });
      }
      for (const _ of a) {
        const N = (b == null ? void 0 : b.get(_.id)) ?? _, $ = N.x - _.x, z = N.y - _.y;
        k.set(_.id, { x: _.x + $, y: _.y + z });
        for (const [H, G] of u) {
          if (G !== _.id) continue;
          const J = r.get(H) ?? this.model.block(H);
          k.set(H, { x: J.x + $, y: J.y + z });
        }
      }
      const M = new Map(c);
      if (t) {
        const _ = a.map((N) => ({ ...N, params: { ...N.params, ...c.get(N.id) } }));
        M.set(t.id, cv(t, [...o, ..._], k, this.model));
      }
      return { pos: k, sizes: M, swaps: [...h, ...x] };
    }, w = [...o, ...p], y = Sc(kc(w, v, { catalog: d }, [], t && lv(t)), w.length);
    return y.length ? y.map((b) => {
      let x;
      return { name: b.name, result: () => x ?? (x = f(b.result().pos, b.result().swaps)) };
    }) : [{ name: "Signal flow", result: () => f() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var n;
    const t = this.model.plan, e = t.blocks.filter((i) => i.sheet !== Dt(t, i));
    (n = t.sheets) != null && n.length || this.history.run(new es(this.sheets)), e.length && this.history.run(new el(e.map((i) => i.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = Yu(this.model.plan), n = [...this.sheets, { id: e, name: t || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new es(n, l("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var i;
    const n = e.trim();
    return !n || ((i = this.sheets.find((o) => o.id === t)) == null ? void 0 : i.name) === n ? !1 : (this.history.run(new es(this.sheets.map((o) => o.id === t ? { ...o, name: n } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var i;
    const e = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (e.blocks.some((o) => Dt(e, o) === t)) return l("Sheet is not empty");
    const n = this.sheets[0].id;
    return this.history.run(new es(this.sheets.filter((o) => o.id !== t), l("Delete sheet"))), this.sheet === t && this.setSheet(((i = this.sheets[0]) == null ? void 0 : i.id) ?? n), null;
  }
  /** Switch a sheet off (its blocks stop) or back on: one undo step; false if unchanged. */
  setSheetOn(t, e) {
    return this.setSheetsOn({ [t]: e });
  }
  /** Switch several sheets (id -> on) in one undo step; false if nothing changes. */
  setSheetsOn(t) {
    let e = this.sheets;
    const n = e.filter((o) => o.id in t && Ue(o) !== t[o.id]);
    if (!n.length) return !1;
    for (const o of n) e = Xu(e, o.id, t[o.id]);
    const i = n.length > 1 ? l("Switch sheets on/off") : t[n[0].id] ? l("Switch sheet on") : l("Switch sheet off");
    return this.history.run(new es(e, i)), !0;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const n = [...this.sheets], i = n.findIndex((a) => a.id === t), o = i + e;
    i < 0 || o < 0 || o >= n.length || ([n[i], n[o]] = [n[o], n[i]], this.pinSheets(), this.history.run(new es(n, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  /** Wires that would connect sheets if the selection moved to ``target``. */
  crossingCount(t) {
    return tl(this.model.plan, new Set(this.selection.list()), t).length;
  }
  /** Move the selection to another sheet; ``jumps``: wires that would cross sheets become jump marks (one undo step). */
  moveSelectionToSheet(t, e = !1) {
    const n = new Set(this.selection.list());
    if (!n.size || t === this.sheet) return null;
    const i = tl(this.model.plan, n, t);
    if (i.length && !e)
      return l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: i.length });
    this.pinSheets();
    const o = this.model.plan, a = Sl(this.model, i, (c) => n.has(c) ? t : Dt(o, this.model.block(c))), r = new el([...n], t);
    return this.history.run(a ? new Oe([a, r], l("Move to other sheet")) : r), this.setSheet(t), this.selection.set([...n]), this.emit(), null;
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const n of t) n.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, n = this.detachedWire, i = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, a = t.kind === "side" ? t : null, r = [
      this.model.version,
      n ? ue(n) : "",
      i ? `${i.net}:${i.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      a ? `${a.key}:${a.side}:${a.x}` : "",
      this.sheet
    ].join("|"), c = `${e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : ""}|${r}`;
    if (c === this.layoutKey) return this.layoutCache;
    const h = (x) => e != null && e.ids.has(x.id) ? { ...x, x: x.x + e.dx, y: x.y + e.dy } : x, u = [];
    for (const x of this.wires) {
      if (n && mn(x, n)) continue;
      const k = this.shownPort(x.from[0], x.from[1], "out", e), M = this.shownPort(x.to[0], x.to[1], "in", e);
      if (!k || !M) continue;
      const _ = vs(x.from);
      u.push({
        wire: x,
        key: ue(x),
        net: _,
        type: Le(this.model, x.from[0], x.from[1], "out"),
        bundle: Fo(this.model, x.from[0], x.from[1], "out"),
        from: k,
        a: k,
        b: M,
        x: i && i.net === _ ? i.x : x.x,
        y: o && o.key === ue(x) ? o.y : x.y,
        xa: a && a.side === "a" && a.key === ue(x) ? a.x : x.xa,
        xb: a && a.side === "b" && a.key === ue(x) ? a.x : x.xb
      });
    }
    const d = this.shownBlocks.flatMap((x) => Mh(h(x), this.entryOf(x)));
    let p, m;
    const v = this.staticLayout;
    if (e && v && this.staticKey === r) {
      const x = new Map(v.lines.map((M) => [M.key, M])), k = /* @__PURE__ */ new Set();
      for (const M of u) {
        const _ = this.staticEnds.get(M.key);
        (!_ || _[0].x !== M.a.x || _[0].y !== M.a.y || _[1].x !== M.b.x || _[1].y !== M.b.y) && k.add(M.net);
      }
      k.size < u.length && (m = u.map((M) => k.has(M.net) ? void 0 : x.get(M.key)), p = m.map((M) => M == null ? void 0 : M.pts));
    }
    p || this.fullRoutes++;
    const { routes: f, junctions: w } = Eh(u, void 0, d, p), y = new Map(u.map((x) => [x.net, x.type])), b = new Set(u.filter((x) => x.bundle).map((x) => x.net));
    return this.layoutKey = c, this.layoutCache = {
      lines: u.map(({ wire: x, key: k, net: M, type: _, bundle: N, from: $ }, z) => {
        const H = m == null ? void 0 : m[z];
        return H && H.wire === x && H.from.x === $.x && H.from.y === $.y && H.type === _ && H.bundle === N ? H : { wire: x, key: k, net: M, type: _, bundle: N, from: $, pts: f[z] };
      }),
      junctions: w.map((x) => ({ ...x, type: y.get(x.net), bundle: b.has(x.net) }))
    }, e || (this.staticKey = r, this.staticLayout = this.layoutCache, this.staticEnds = new Map(u.map((x) => [x.key, [x.a, x.b]]))), this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture, e = this.armed;
    if (e && t.kind !== "wire") {
      const o = Le(this.model, e.id, e.name, e.dir);
      return { a: e, b: e, type: o, bundle: Fo(this.model, e.id, e.name, e.dir), ok: !1, targets: this.candidates({ kind: "wire", fixed: e, start: { x: 0, y: 0 }, cursor: { x: 0, y: 0 }, moved: !1 }) };
    }
    if (t.kind !== "wire" || !t.moved) return null;
    const n = this.wireTarget(t), i = n ? $i(this.model, t.fixed, n.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (n == null ? void 0 : n.at) ?? this.viewport.toWorld(t.cursor),
      type: Le(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      bundle: Fo(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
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
      const { d: u, q: d } = al(n, h.pts);
      u <= c && (c = u, r = { port: h.from, at: d });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", n = [];
    for (const i of this.shownPorts(e)) n.push({ ...i, ok: $i(this.model, t.fixed, i, t.detached).ok });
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
    const n = this.selection.list(), i = [...$s(this.blocks, this.model.catalog, n)].filter((o) => !this.selection.has(o));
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
        const { w: a, h: r } = bs(o.params);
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
    const n = this.gesture, i = e.alt ? ut : O;
    if (n.kind === "pan")
      this.viewport.pan(t.x - n.last.x, t.y - n.last.y), n.last = t;
    else if (n.kind === "move") {
      const o = (t.x - n.start.x) / this.viewport.scale, a = (t.y - n.start.y) / this.viewport.scale, r = this.model.block(n.grab), c = r && !e.alt ? Wi(r, r.x + o, r.y + a, this.model) : null;
      n.dx = c ? c.x - r.x : $t(o), n.dy = c ? c.y - r.y : $t(a);
    } else if (n.kind === "marquee")
      n.end = t;
    else if (n.kind === "resize")
      n.w = Math.max(80, $t(n.w0 + (t.x - n.start.x) / this.viewport.scale)), n.h = Math.max(60, $t(n.h0 + (t.y - n.start.y) / this.viewport.scale));
    else if (n.kind === "wire")
      n.cursor = t, n.moved || (n.moved = Math.hypot(t.x - n.start.x, t.y - n.start.y) > 3);
    else if (n.kind === "wirePress") {
      if (Math.hypot(t.x - n.start.x, t.y - n.start.y) <= 3) return;
      this.dragFromWire(n, t);
    } else if (n.kind === "bus")
      n.x = $t(n.x0 + (t.x - n.start.x) / this.viewport.scale, i);
    else if (n.kind === "lane")
      n.y = $t(n.y0 + (t.y - n.start.y) / this.viewport.scale, i);
    else if (n.kind === "side")
      n.x = $t(n.x0 + (t.x - n.start.x) / this.viewport.scale, i);
    else
      return;
    this.emitView();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new Wo(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new js(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new js(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new so(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), n = this.viewport.toWorld(t.end), i = rl(e.x, e.y, n.x, n.y);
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
    const a = n === "in" ? Uh(this.model, t, e) : void 0;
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: n.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = $t(o + (e.x - t.start.x) / this.viewport.scale, O));
      return;
    }
    this.wireSelection.clear();
    const i = al(this.viewport.toWorld(t.start), n.pts).q;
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
    return !e || !t ? !1 : (this.history.run(new Wo(e.net, $t(e.x + t, Math.abs(t) < O ? ut : O))), !0);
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
    return !e || !t ? !1 : (this.history.run(new js(e.key, "y", $t(e.y + t, Math.abs(t) < O ? ut : O))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => ue(e) === t && e.y !== void 0) && this.history.run(new js(t, "y", void 0));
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
    this.model.plan.wires.some((i) => ue(i) === t && i[n] !== void 0) && this.history.run(new js(t, n, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => vs(e.from) === t && e.x !== void 0) && this.history.run(new Wo(t, void 0));
  }
  finishWire(t) {
    if (!t.moved && this.tapWiring) return this.tapPort(t.tapped ?? t.fixed);
    if (this.armed = null, !t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new Ae([t.detached], [], l("Delete wire")));
      return;
    }
    const n = $i(this.model, t.fixed, e.port, t.detached);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    const i = [t.detached, n.replaces].filter((o) => !!o);
    this.history.run(new Ae(i, [n.wire], "Verbinden")), this.wireSelection.set([]);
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
    const n = $i(this.model, e, t);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    this.history.run(new Ae(n.replaces ? [n.replaces] : [], [n.wire], "Verbinden")), this.wireSelection.set([]);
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
    return Le(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new kf(t, e)), !0);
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
    const n = e && this.model.block(e.id), i = this.model.catalog.get(t), o = n && Tt(n, Q(this.model.catalog, n)).find((p) => p.dir === "out" && p.name === e.port), a = n && Le(this.model, n.id, e.port, "out"), r = i && a && cd(i, {}, a);
    if (!o || !i || !r) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(t, 0, 0), h = this.blocks.filter((p) => p.type !== Mt).flatMap((p) => [Ft(p, Q(this.model.catalog, p)), ..._n(p, Q(this.model.catalog, p))]).filter((p) => !!p);
    Object.assign(c, Rm(c, i, r, o, Wt(i, c.params), h)), this.placeOnSheet([c]);
    const u = { from: [n.id, e.port], to: [c.id, r] }, d = Hh(this.model, vs(u.from));
    return d !== void 0 && (u.x = d), this.history.run(new Oe([new Ss([c]), new Ae([], [u])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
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
    return Object.assign(i, Wi(i, n.x, n.y, this.model)), this.placeOnSheet([i]), this.history.run(new Ss([i])), this.selection.set([i.id]), this.offerNext(i.id), this.emit(), i.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var i;
    const e = this.model.block(t), n = e && Object.keys(((i = Q(this.model.catalog, e)) == null ? void 0 : i.outputs) ?? {})[0];
    this.quickAdd = n ? { id: t, port: n } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((i) => t.has(ue(i)));
    if (!this.selection.size && !e.length) return;
    const n = [];
    e.length && n.push(new Ae(e, [], l("Delete wires"))), this.selection.size && n.push(new Qa(this.selection.list())), this.history.run(n.length === 1 ? n[0] : new Oe(n, l("Delete"))), this.wireSelection.clear();
  }
  /** Replace a wire (and, for a selected wire, every selected wire) by a jump mark pair; one undo step. */
  wireToJump(t) {
    var r;
    const e = this.wireSelection.ids.has(t) ? this.wireSelection.ids : /* @__PURE__ */ new Set([t]), n = this.model.plan, i = n.wires.filter((c) => e.has(ue(c))), o = !!((r = n.sheets) != null && r.length), a = Sl(this.model, i, (c) => o ? Dt(n, this.model.block(c)) : void 0);
    a && (this.history.run(a), this.wireSelection.clear());
  }
  /** Replace a jump mark by wires again (targets on the sheet of the source). Returns an error text. */
  jumpToWire(t) {
    const e = em(this.model, t);
    return typeof e == "string" ? e : (this.history.run(e), this.selection.clear(), null);
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((n) => ue(n) === t);
    e.length && (this.history.run(new Ae(e, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, n = [], i) {
    const o = this.model.block(t);
    if (!o) return !1;
    const a = i ? Zy(this.model, t, e, i) : null;
    a && (e = a.patch);
    const r = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (r !== void 0 && Gh(this.model, t, r)) return !1;
    const c = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(o.params)) && (e.comment === void 0 || e.comment === (o.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(o.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(o.hand ?? {})) && (e.retain === void 0 || e.retain === (o.retain !== !1)) && (e.tparams === void 0 || JSON.stringify(e.tparams) === JSON.stringify(o.tparams ?? {})) && (e.neg === void 0 || JSON.stringify(e.neg) === JSON.stringify(o.neg ?? [])), h = [];
    if (c || h.push(new Js(t, e)), a && (a.remove.length || a.add.length) && h.push(new Ae(a.remove, a.add)), r !== void 0 && h.push(new qf(t, r)), n.length && h.push(new sp(n)), !h.length) return !1;
    const u = r !== void 0 && this.selection.has(t);
    return this.history.run(h.length === 1 ? h[0] : new Oe(h, n.length ? l("Rename reference") : l("Properties"))), u && this.selection.set([r], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, n) {
    const i = this.model.block(t);
    if (!i || (n === void 0 ? !(e in i.params) : i.params[e] === n)) return !1;
    const o = Of(this.model, t, e, n);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const n = Tf(this.model, t, e);
    return n ? (this.history.run(n), !0) : !1;
  }
  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(t) {
    return JSON.stringify(hs(this.model.plan)) === JSON.stringify(t) ? !1 : (this.history.run(new yb(t)), !0);
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(t) {
    const e = zg(wa(this.model.plan), t);
    return Object.keys(e).length && this.history.run(new Bg(t)), e;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, n = Object.fromEntries(Object.entries(t).filter(([i, o]) => i === "group" ? (e[i] ?? "") !== o : e[i] !== o));
    return Object.keys(n).length ? (this.history.run(new Pf(n)), !0) : !1;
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
    this.selection.size && this.history.run(new so(this.selection.list(), t * ut, e * ut));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, Id(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const n = this.viewport.toWorld(e ?? { x: 200, y: 150 }), i = pc(this.model, { blocks: t.blocks, wires: t.wires }, $t(n.x), $t(n.y));
    if (!i.blocks.length) return [];
    const o = i.blocks.find((c) => c.type !== Mt && c.type !== qe) ?? i.blocks[0], a = Wi(o, o.x, o.y, this.model);
    for (const c of i.blocks)
      c.x += a.x - o.x, c.y += a.y - o.y;
    i.label = l("Snippet “{name}”", { name: t.name }), this.placeOnSheet(i.blocks), this.history.run(i);
    const r = i.blocks.map((c) => c.id);
    return this.selection.set(r), this.emit(), r;
  }
  paste(t) {
    const e = typeof t == "string" ? Db(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const n = vv * this.pasteCount, i = pc(this.model, e, n, n);
    return i.blocks.length ? (this.placeOnSheet(i.blocks), this.history.run(i), this.selection.set(i.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  /** Fit this sheet into the view; ``minScale`` keeps it readable on small screens (see ``Viewport.fit``). */
  fit(t, e, n = 0) {
    const i = this.viewport.fit(this.model.bounds(new Set(this.blocks.map((o) => o.id))), t, e, 40, n);
    return this.emit(), i;
  }
}
const wv = 300, xv = 4, $v = 3, Oc = (s, t, e) => fr(s) + [...t].map(([n, i]) => `;${n}=${i.width}x${i.height}`).join("") + (e.length ? JSON.stringify(e) : ""), kv = 5, Sv = 20, Mv = 1e4;
function Ca(s) {
  return s >= 1 ? s.toFixed(1) : s >= 0.01 ? s.toFixed(3) : s > 0 ? "<0.01" : "0";
}
function _v(s) {
  return s >= Sv ? "alarm" : s >= kv ? "warn" : "ok";
}
function Ev(s, t, e, n) {
  if (!s) return null;
  let i = null;
  if (e && t) {
    const o = n ?? s.plans[t];
    i = o ? Ca(o.cpu_pct) : "–";
  }
  return { plan: i, total: Ca(s.total.cpu_pct), level: _v(s.total.cpu_pct) };
}
function Tc(s, t, e, n, i, o) {
  const a = [s, l("{runs} runs/min, {ms} ms/min, {pct} % of one CPU core", { runs: t, ms: e, pct: Ca(n) })];
  return i !== void 0 && o !== void 0 && a.push(l("Avg {avg} ms, max {max} ms per run", { avg: i, max: o })), a;
}
function Av(s, t, e, n) {
  const i = [l("Compute load, last minute")];
  if (e && t) {
    const a = n ?? s.plans[t];
    a ? i.push("", ...Tc(l("This plan"), a.runs_per_min, a.ms_per_min, a.cpu_pct, a.avg_ms, a.max_ms)) : i.push("", l("This plan"), l("Not running"));
  }
  const o = s.total;
  return i.push("", ...Tc(l("All plans"), o.runs_per_min, o.ms_per_min, o.cpu_pct)), i.join(`
`);
}
class Ov {
  constructor(t, e, n = Mv) {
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
var Tv = Object.defineProperty, Bs = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Tv(t, e, i), i;
};
let Pc = null;
function Cc() {
  return Pc ?? (Pc = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([s, t]) => ({
    uPlot: s.default ?? s,
    css: t.default
  }))), Pc;
}
const Nc = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"], Pv = 0.8, Nr = class Nr extends Zt {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), Cc().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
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
    var w;
    const t = ++this.token;
    (w = this.plot) == null || w.destroy(), this.plot = void 0;
    const e = this.result, n = this.renderRoot.querySelector(".box");
    if (!e || !this.keys.length || !n || !this.loaded) return;
    const { uPlot: i, css: o } = await Cc();
    if (t !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const y = document.createElement("style");
      y.textContent = o, this.renderRoot.prepend(y);
    }
    const a = wg(e, this.keys), r = a.bool.filter(Boolean).length;
    let c = 0;
    const h = a.bool.map((y) => y ? c++ : -1), u = [a.x, ...a.ys.map((y, b) => a.bool[b] ? y.map((x) => x === null ? null : x * Pv + h[b]) : y)], d = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", p = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", m = { stroke: d, grid: { stroke: p, width: 1 }, ticks: { stroke: p, width: 1 } }, v = a.bool.some((y) => !y), f = {
      ...this.size(n),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, r)] } },
      axes: [
        { ...m, values: (y, b) => xg(b, (y.scales.x.max ?? 0) - (y.scales.x.min ?? 0), ca()) },
        { ...m, scale: "y", show: v, size: 50 },
        { ...m, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (y, b) => b === null ? "" : new Date(b * 1e3).toLocaleString(ca()) },
        ...this.keys.map((y, b) => ({
          label: this.labels[y] ?? y,
          scale: a.bool[b] ? "b" : "y",
          stroke: Nc[b % Nc.length],
          width: 1.6,
          paths: i.paths.stepped({ align: 1 }),
          value: (x, k, M, _) => _ === null ? "–" : In(a.bool[b] ? a.ys[b][_] === null ? null : a.ys[b][_] === 1 : a.ys[b][_])
        }))
      ],
      cursor: { drag: { x: !0, y: !1 }, points: { size: 6 } },
      legend: { live: !0 },
      hooks: {
        setCursor: [
          (y) => {
            const b = y.cursor.left ?? -1;
            if (this.hovering = b >= 0, b < 0) return;
            const x = y.posToVal(b, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(
              () => this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: x }, bubbles: !0, composed: !0 }))
            );
          }
        ],
        draw: [
          (y) => {
            if (this.hovering || !this.cursor) return;
            const b = y.valToPos(this.cursor, "x", !0);
            if (b < y.bbox.left || b > y.bbox.left + y.bbox.width) return;
            const x = y.ctx;
            x.save(), x.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63", x.setLineDash([4, 3]), x.lineWidth = 1.2 * devicePixelRatio, x.beginPath(), x.moveTo(b, y.bbox.top), x.lineTo(b, y.bbox.top + y.bbox.height), x.stroke(), x.restore();
          }
        ]
      }
    };
    this.plot = new i(f, u, n), this.plot.over.addEventListener("dblclick", () => {
      var y;
      return (y = this.plot) == null ? void 0 : y.setScale("x", { min: e.t0, max: e.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? g`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? g`<div class="box"></div>` : g`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
Nr.styles = Ht`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let Qe = Nr;
Bs([
  F({ attribute: !1 })
], Qe.prototype, "result");
Bs([
  F({ attribute: !1 })
], Qe.prototype, "keys");
Bs([
  F({ attribute: !1 })
], Qe.prototype, "labels");
Bs([
  F({ type: Number })
], Qe.prototype, "cursor");
Bs([
  L()
], Qe.prototype, "loaded");
Bs([
  L()
], Qe.prototype, "failed");
It("yaac-trend", Qe);
const We = (s) => s * Math.PI / 180, jd = (s) => s * 180 / Math.PI, yn = (s, t, e) => Math.min(e, Math.max(t, s));
function Cv(s = /* @__PURE__ */ new Date()) {
  return Cd(new Date(s.getFullYear(), 5, 21));
}
function Nv(s = /* @__PURE__ */ new Date()) {
  return { date: Cv(s), weather: "sunny", presence: !0 };
}
function Zn(s) {
  return Pd(s, 0) / 1e3;
}
function zv(s, t) {
  return Zn(s) + t * 60;
}
function Bv(s, t) {
  return (t - Zn(s)) / 60;
}
const Hd = 86400;
function zc(s) {
  const t = Math.max(0, Math.min(1440, Math.floor(s)));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}
const Bc = { lat: 48.14, lon: 11.58 };
function Ys(s, t, e) {
  return Ad(zv(s, t) * 1e3, e.lat, e.lon);
}
function Dv(s, t, e = 10) {
  const n = [];
  for (let i = 0; i <= 1440; i += e) n.push({ minutes: i, ...Ys(s, i, t) });
  return n;
}
function Ud(s, t, e) {
  const n = Math.cos(We(t - e));
  return s <= 0 || n <= 0.01 ? null : jd(Math.atan(Math.tan(We(s)) / n));
}
const Rv = {
  slat_ratio: 0.9,
  slat_deg_closed: 80,
  slat_deg_open: -80,
  tilt_max: 50,
  tilt_min: 0,
  tilt_margin: 5,
  facade_az: 180
};
function Lv(s) {
  const t = { ...Rv };
  for (const e of Object.keys(t)) {
    const n = s[e];
    typeof n == "number" && Number.isFinite(n) && (t[e] = n);
  }
  return t;
}
function Fd(s, t) {
  return t.slat_deg_closed + (t.slat_deg_open - t.slat_deg_closed) * yn(s, 0, 100) / 100;
}
function Wd(s, t) {
  const e = t.slat_ratio * Math.cos(We(s));
  return e >= 1 ? t.slat_deg_closed : jd(Math.asin(e)) - s;
}
function Iv(s, t, e) {
  return Fd(t, e) >= Wd(s, e) - 1e-9;
}
const Na = 0.1, jv = (s) => Na * s.slat_ratio * 1.7;
function Hv(s, t, e, n, i, o, a, r, c = 1 / 0) {
  const h = typeof s.facade_az == "number" ? s.facade_az : a.facade_az, u = Math.max(t.win_top - t.win_bottom, 0.1), d = (1 - yn(i, 0, 100) / 100) * u, p = -0.12, m = d > 5e-3 ? { top: t.win_top, bottom: t.win_top - d } : null, v = Fd(o, a), f = [];
  if (m) {
    const M = jv(a), _ = We(v);
    for (let N = m.top - Na / 2; N > m.bottom; N -= Na)
      f.push({ x0: p - M / 2 * Math.cos(_), y0: N - M / 2 * Math.sin(_), x1: p + M / 2 * Math.cos(_), y1: N + M / 2 * Math.sin(_) });
  }
  const w = Ud(e, n, h);
  let y = null, b = !1;
  if (w !== null) {
    const M = m ? (m.top + m.bottom) / 2 : t.win_bottom + u / 2, _ = m ? p : 0, N = Math.max(0.9, Math.min(2.4, (c - M) / Math.sin(We(w))));
    y = { x0: _ - N * Math.cos(We(w)), y0: M + N * Math.sin(We(w)), x1: _, y1: M }, b = m !== null && Iv(w, o, a);
  }
  const x = (M) => {
    const _ = s[M];
    return typeof _ == "number" && Number.isFinite(_) ? _ : 0;
  }, k = pi(n, h) < 0 ? "wall_l" : "wall_r";
  return {
    glass: { bottom: t.win_bottom, top: t.win_top },
    blindX: p,
    blind: m,
    slats: f,
    slatAngle: v,
    ceiling: x("ovh_depth") > 0 ? { depth: x("ovh_depth"), height: x("ovh_height") || t.win_top } : null,
    wall: x(`${k}_depth`) > 0 ? { depth: x(`${k}_depth`), height: x(`${k}_height`) } : null,
    ray: y,
    profile: w,
    blocked: b,
    lit: r
  };
}
function Uv(s) {
  return s > 0 ? 1e3 * Math.sin(We(s)) ** 1.2 : 0;
}
const Fv = {
  sunny: { t_max: 30, cloud: 1, room: 22.5, roomSun: 3.5, gust: 12 },
  cloudy: { t_max: 17, cloud: 0.2, room: 21.5, roomSun: 1, gust: 25 }
};
function Wv(s, t) {
  const e = Fv[s], n = Uv(t);
  return {
    t_max: e.t_max,
    sun: Math.round(n * e.cloud),
    t_room: Math.round((e.room + e.roomSun * n / 1e3) * 10) / 10,
    gust: e.gust
  };
}
function Vv(s, t, e) {
  const n = Ys(s.date, t, e);
  return { ...Wv(s.weather, n.elev), elev: Dc(n.elev, 2), az: Dc(n.az, 1), presence: s.presence, home: s.presence ? 1 : 0 };
}
const Dc = (s, t) => Math.round(s * 10 ** t) / 10 ** t, mo = [1, 2, 5, 10, 20, 30, 60, 120, 240, 360, 600, 720], Kv = [1, 10, 60, 720], Vd = 60;
function qv(s) {
  let t = 0;
  return mo.forEach((e, n) => {
    Math.abs(Math.log(e / s)) < Math.abs(Math.log(mo[t] / s)) && (t = n);
  }), t;
}
function Rc(s) {
  return mo[yn(Math.round(s), 0, mo.length - 1)];
}
function Gv(s) {
  const t = Hd / s;
  return t < 90 ? `${Math.round(t)} s` : t < 5400 ? `${Math.round(t / 60)} min` : `${Math.round(t / 3600 * 10) / 10} h`;
}
const fs = class fs {
  constructor() {
    this.base = 0, this.wall = 0, this.speed = 1, this.playing = !1, this.samples = [];
  }
  update(t, e, n, i, o = !1) {
    if (!n || o || e !== this.speed || t < this.base) this.samples = [];
    else
      for (this.samples.push([i, t]); this.samples.length > 2 && i - this.samples[0][0] > fs.WINDOW_MS; ) this.samples.shift();
    this.base = t, this.wall = i, this.speed = e, this.playing = n;
  }
  /** Simulated seconds per wall second the server achieves while playing (undefined: not enough messages yet). */
  achieved() {
    const t = this.samples[0], e = this.samples[this.samples.length - 1];
    if (!(!this.playing || !t || !e || e[0] - t[0] < 1500))
      return (e[1] - t[1]) / ((e[0] - t[0]) / 1e3);
  }
  estimate(t) {
    return this.playing ? this.base + Math.min(Math.max(t - this.wall, 0), fs.MAX_AHEAD_MS) / 1e3 * this.speed : this.base;
  }
};
fs.MAX_AHEAD_MS = 600, fs.WINDOW_MS = 3e3;
let za = fs;
function Jv(s, t, e) {
  const n = yn(e, 0, 1440) * 60, i = t - Zn(s);
  return Math.abs(n - i) < 1 ? { kind: "none" } : n > i ? { kind: "jump", seconds: n - i } : { kind: "restart", seconds: n };
}
function Lc(s, t) {
  return t - Zn(s) >= Hd - 1;
}
const Xv = 30, Zv = 4;
class Yv {
  constructor(t = 100, e = 50, n = Xv, i = Zv) {
    this.travel = n, this.tiltTravel = i, this.pos = t, this.tilt = e, this.axis = { pos: { from: t, to: t, t0: 0 }, tilt: { from: e, to: e, t0: 0 } };
  }
  /** New targets (null = unchanged) given at simulated time ``now`` (seconds); the blind continues from where it is. */
  command(t, e, n) {
    this.step(t), e !== null && e !== this.axis.pos.to && (this.axis.pos = { from: this.pos, to: yn(e, 0, 100), t0: t }), n !== null && n !== this.axis.tilt.to && (this.axis.tilt = { from: this.tilt, to: yn(n, 0, 100), t0: t });
  }
  /** Position and slats at simulated time ``now`` (never earlier than the last command). */
  step(t) {
    const e = (n, i) => {
      const o = Math.abs(n.to - n.from) / 100 * Math.max(i, 0), a = o <= 0 ? 1 : yn((t - n.t0) / o, 0, 1);
      return n.from + (n.to - n.from) * a;
    };
    return this.pos = e(this.axis.pos, this.travel), this.tilt = e(this.axis.tilt, this.tiltTravel), { pos: this.pos, tilt: this.tilt, moving: this.pos !== this.axis.pos.to || this.tilt !== this.axis.tilt.to };
  }
  /** Where the blind is heading. */
  get target() {
    return { pos: this.axis.pos.to, tilt: this.axis.tilt.to };
  }
  /** The target position was reached at ``now``. */
  arrived(t) {
    return this.step(t).pos === this.axis.pos.to;
  }
}
function Qv(s) {
  const t = s.saved ? !s.hasTilt && !s.hasPos ? l("No cover entity found behind the status of this blind") : "" : l("Save the plan first: real devices are driven through its outputs"), e = t ? { enabled: !1, reason: t } : s.hasTilt ? { enabled: !0, reason: "" } : { enabled: !1, reason: l("No slats output (OUT_REAL, cover: tilt) found") }, n = t ? { enabled: !1, reason: t } : s.hasPos ? s.speed > Vd ? { enabled: !1, reason: l("Only up to 60×: the motor cannot follow faster") } : { enabled: !0, reason: "" } : { enabled: !1, reason: l("No position output (OUT_REAL on a cover) found") };
  return { slats: e, height: n };
}
const ms = class ms {
  constructor() {
    this.slats = !1, this.height = !1, this.lastTilt = null, this.lastPos = null;
  }
  /** ``tilt`` = the tilt as animated now, ``pos`` = the position the logic commands. */
  next(t, e, n) {
    const i = [];
    if (this.slats) {
      const o = this.lastTilt;
      (!o || Math.abs(e - o.value) >= ms.TILT_STEP && t - o.wall >= ms.MIN_WALL_MS) && (i.push({ kind: "tilt", value: Math.round(e) }), this.lastTilt = { value: e, wall: t });
    }
    return this.height && (this.lastPos === null || Math.abs(n - this.lastPos) >= 1) && (i.push({ kind: "position", value: Math.round(n) }), this.lastPos = n), i;
  }
  /** The option was switched on or off (a fresh start sends the current values at once). */
  set(t, e) {
    t !== this.slats && (this.lastTilt = null), e !== this.height && (this.lastPos = null), this.slats = t, this.height = e;
  }
};
ms.TILT_STEP = 2, ms.MIN_WALL_MS = 5e3;
let Ba = ms;
const Ic = 70;
function sa(s, t, e, n = 14) {
  const i = (t % 360 + 360) % 360, o = yn(e, -18, Ic);
  return { x: s.x + i / 360 * s.w, y: s.y - (o >= 0 ? o / Ic * s.h : o / 18 * n) };
}
function tw(s, t, e = 90) {
  const n = ((t - e) % 360 + 360) % 360, i = n + 2 * e, o = (a) => s.x + a / 360 * s.w;
  return i <= 360 ? [[o(n), o(i)]] : [[o(n), o(360)], [o(0), o(i - 360)]];
}
function zi(s, t, e, n) {
  const i = We(n);
  return { x: s + e * Math.sin(i), y: t - e * Math.cos(i) };
}
function jc(s) {
  const t = Math.round(Math.abs(s));
  return s < 0 ? l("{n}° from the left", { n: t }) : l("{n}° from the right", { n: t });
}
const go = (s) => typeof s == "string" ? s : "";
function ew(s, t) {
  const e = go(s.keys).split(",").map((i) => i.trim()), n = [];
  for (let i = 0; i < t; i++) {
    const o = e[i] ?? "";
    n.push(/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(o) && !n.includes(o) ? o : `IN${i + 1}`);
  }
  return n;
}
function ia(s) {
  return s.blocks.filter((t) => t.type === "BLINDS");
}
function nw(s, t) {
  var a, r;
  const e = {}, n = t.get(ln), i = (a = n == null ? void 0 : n.schemas) == null ? void 0 : a.blind;
  if (i) for (const [c, h] of Object.entries(i.fields)) e[c] = h.default;
  if (!s) return e;
  const o = s.params ?? {};
  if (n && Ka(n, o) === "blind") {
    const c = go(o.preset);
    Object.assign(e, ((r = i == null ? void 0 : i.presets) == null ? void 0 : r[c]) ?? {});
    for (const [h, u] of Object.entries(o)) h !== "kind" && h !== "preset" && (e[h] = u);
  }
  return e;
}
function sw(s) {
  if (!s || s.type !== ls) return { geometry: {}, windows: [] };
  const t = {};
  for (const n of ho) {
    const i = s.params[n];
    typeof i == "number" && i > 0 && (t[n] = i);
  }
  const e = s.params.facade_az;
  return typeof e == "number" && (t.facade_az = e), { geometry: t, windows: Td(s.params.windows) };
}
function Hc(s, t) {
  return s.type === "SEL" ? /^IN\d+$/.test(t) ? "OUT" : void 0 : ["ROUND", "LIMIT", "B2R"].includes(s.type) && t === "IN" ? "OUT" : void 0;
}
function iw(s, t) {
  const e = go(s.block.params.entity_id).trim();
  if (!e.startsWith("cover.")) return;
  if (s.block.type === "COVER")
    return s.port !== (t === "tilt" ? "TILT" : "POS") ? void 0 : { block: `${s.block.id}/${t === "tilt" ? "set_tilt" : "set_pos"}`, entity: e };
  if (!(s.block.type !== "OUT_REAL" || s.port !== "IN" || (go(s.block.params.cover) || "position") !== (t === "tilt" ? "tilt" : "position")))
    return { block: s.block.id, entity: e };
}
function ow(s, t, e) {
  var x, k;
  const i = new Map(s.blocks.map((M) => [M.id, M])).get(t);
  if (!i || i.type !== "BLINDS") return null;
  const o = oo(JSON.stringify(i.params.blinds ?? [])), a = o.ok ? o.rows : [], r = (M, _) => Qf(s, M, _), c = (M) => r(t, M), h = c("env");
  let u = { kind: "none" }, d = !1;
  const p = {};
  if (h != null && h.block && h.block.type === "PACK") {
    const M = h.block, _ = typeof M.params.n_inputs == "number" ? M.params.n_inputs : 0, N = Math.max(_, ...s.wires.filter((G) => G.to[0] === M.id).map((G) => {
      var J;
      return Number(((J = /^IN(\d+)$/.exec(G.to[1])) == null ? void 0 : J[1]) ?? 0);
    })), $ = ew(M.params, N), z = [], H = {};
    $.forEach((G, J) => {
      var zt;
      const nt = `IN${J + 1}`, et = r(M.id, nt), at = et == null ? void 0 : et.block;
      et && at ? (z.push({ key: G, block: at.id, port: et.port, type: at.type, ptype: ((zt = e.get(at.type)) == null ? void 0 : zt.outputs[et.port]) ?? "" }), at.type === "SUN" && (G === "elev" || G === "az") && (d = !0)) : H[G] = nt;
    }), u = { kind: "pack", pack: M.id, params: M.params, sources: z, consts: H };
    for (const G of a) p[G.name] = z.find((J) => J.key === `pos_${G.name}`);
  }
  const m = c("facade"), { geometry: v, windows: f } = sw(m == null ? void 0 : m.block), w = nw((x = c("cfg")) == null ? void 0 : x.block, e), y = {}, b = /* @__PURE__ */ new Set();
  for (const M of $l(s, t, "status", Hc)) {
    if (M.block.type !== "UNPACK" || M.port !== "IN") continue;
    const _ = M.block;
    for (const N of new Set(s.wires.filter(($) => $.from[0] === _.id).map(($) => $.from[1]))) {
      const $ = /^(pos|tilt)_(.+)$/.exec(N);
      if (!$) continue;
      const z = $[1], H = $l(s, _.id, N, Hc).map((J) => iw(J, z)).filter((J) => !!J), G = [...new Map(H.map((J) => [J.block, J])).values()];
      G.length > 1 ? b.add($[2]) : G.length === 1 && ((y[k = $[2]] ?? (y[k] = {}))[z] = G[0]);
    }
  }
  for (const M of b) delete y[M];
  return { block: t, blinds: a, env: u, geometry: v, windows: f, settings: w, covers: y, unclear: [...b], sunBlock: d, posIn: p };
}
function aw(s, t) {
  const e = { ...s.settings, ...(t == null ? void 0 : t.override) ?? {} };
  return typeof s.geometry.facade_az == "number" && (e.facade_az = s.geometry.facade_az), Lv(e);
}
function rw(s, t) {
  const e = (t == null ? void 0 : t.window) ?? 0;
  return s.windows[e - 1] ?? { name: "", win_x: 0, win_w: 1.2, win_bottom: 0, win_top: 2.2 };
}
const Ao = (s) => ro(s) || s === "FORECAST";
function Kd(s, t) {
  const e = Zn(s.date), n = { sun: 5, t_room: 5, elev: 2, az: 2 }, i = ["elev", "az", "t_max", "sun", "t_room", "presence", "home", "gust", "heating", "wind_ok", "door", "anyone", "ankunft", "dark"], o = {};
  for (const a of i) {
    const r = n[a] ?? 1440, c = [];
    for (let h = 0; h <= 1440; h += r) {
      const u = Vv(s, h, t), p = { ...u, heating: 0, wind_ok: 1, door: !1, anyone: u.presence, ankunft: !1, dark: u.elev < -3 }[a];
      (!c.length || c[c.length - 1][1] !== p) && c.push([e + h * 60, p]);
    }
    o[a] = c;
  }
  return o;
}
function Vi(s, t) {
  return s[t] ?? (t.startsWith("door_") ? s.door : void 0);
}
function lw(s, t) {
  const e = {};
  if (s.env.kind !== "pack") return e;
  for (const n of s.env.sources) {
    const i = Vi(t, n.key);
    if (!i || n.port !== "OUT" || !Ao(n.type) || e[n.block]) continue;
    const o = n.ptype === "BOOL" || n.type === "IN_BOOL";
    e[n.block] = i.map(([a, r]) => [a, o ? r === !0 || typeof r == "number" && r !== 0 : typeof r == "boolean" ? r ? 1 : 0 : r]);
  }
  return e;
}
function cw(s) {
  return s.env.kind !== "pack" ? [] : s.env.sources.filter((t) => ["elev", "az", "sun", "t_room"].includes(t.key) && t.port !== "VALID" && t.type !== "SUN" && !Ao(t.type)).map((t) => t.key);
}
function hw(s, t, e) {
  if (s.env.kind !== "pack") return [];
  const n = Kd(t, e), i = [], o = { ...s.env.params };
  let a = 0;
  for (const [c, h] of Object.entries(s.env.consts))
    Vi(n, c) && (o[h] = Vi(n, c)[0][1], a++);
  a && i.push({ action: "set_params", block_id: s.env.pack, params: o });
  const r = /* @__PURE__ */ new Set();
  for (const c of s.env.sources) {
    const h = Vi(n, c.key);
    if (!h || Ao(c.type) || c.type === "SUN" || c.port === "VALID" || r.has(`${c.block}.${c.port}`)) continue;
    r.add(`${c.block}.${c.port}`);
    const u = h[0][1], d = c.ptype === "BOOL" ? u === !0 || u === 1 : typeof u == "boolean" ? u ? 1 : 0 : u;
    i.push({ action: "force", block_id: c.block, port: c.port, value: d });
  }
  return i;
}
function dw(s, t) {
  const e = [];
  for (const [n, i] of Object.entries(t)) {
    const o = s.posIn[n];
    o && o.port === "OUT" && Ao(o.type) && e.push({ action: "set_input", block_id: o.block, value: Math.round(i) });
  }
  return e;
}
const uw = 1e3, oa = (s) => typeof s == "number" && Number.isFinite(s) ? s : null, Bi = (s) => (s == null ? void 0 : s.message) ?? String(s);
class pw {
  constructor(t, e, n, i, o, a, r = () => Date.now()) {
    this.api = t, this.plan = e, this.site = o, this.saved = a, this.wallNow = r, this.setup = Nv(), this.selected = 0, this.speed = 10, this.sim = new xa(), this.clock = new za(), this.motion = /* @__PURE__ */ new Map(), this.travel = 30, this.busy = !1, this.error = "", this.slats = !1, this.height = !1, this.realEnded = "", this.demoId = "", this.realRemaining = null, this.driver = new Ba(), this.realBlind = "", this.unsub = null, this.unsubDemo = null, this.token = 0, this.lastFeed = 0, this.sentPos = /* @__PURE__ */ new Map(), this.closed = !1, this.onChange = () => {
    };
    const c = ow(e, n, i);
    if (!c) throw new Error(`${n} is not a BLINDS block`);
    this.wiring = c, this.resetMotion();
  }
  resetMotion() {
    for (const t of this.wiring.blinds) this.motion.set(t.name, new Yv(100, 50, this.travel));
  }
  // -- derived --------------------------------------------------------------------------------
  get blind() {
    return this.wiring.blinds[this.selected];
  }
  get slat() {
    return aw(this.wiring, this.blind);
  }
  get window() {
    return rw(this.wiring, this.blind);
  }
  /** Simulated time now (epoch seconds), smooth between the server's messages. */
  now() {
    return this.sim.info ? this.clock.estimate(this.wallNow()) : Zn(this.setup.date);
  }
  /** Minutes after midnight of the demo day. */
  minutes() {
    return Bv(this.setup.date, this.now());
  }
  get playing() {
    var t;
    return !!((t = this.sim.info) != null && t.playing);
  }
  /** Status values of a blind from the logic's ``status`` bundle. */
  status(t) {
    const e = this.sim.live.value(this.wiring.block, "status"), n = e && typeof e == "object" && !Array.isArray(e) ? e : {}, i = (r) => n[`${r}_${t}`] === !0, o = n[`why_${t}`], a = this.sim.live.value(this.wiring.block, "why");
    return {
      pos: oa(n[`pos_${t}`]),
      tilt: oa(n[`tilt_${t}`]),
      shade: i("shade"),
      privacy: i("privacy"),
      wind: i("wind"),
      hand: i("hand"),
      lit: oa(n[`lit_${t}`]),
      why: typeof o == "string" ? o : typeof a == "string" ? a : ""
    };
  }
  /** The animated state of a blind at the simulated time now (height and slats in percent). */
  blindNow(t) {
    var e;
    return ((e = this.motion.get(t)) == null ? void 0 : e.step(this.now())) ?? { pos: 100, tilt: 50, moving: !1 };
  }
  /** The speed the server really runs at when it falls clearly short of the chosen one (else null). */
  get lagging() {
    var e;
    const t = this.clock.achieved();
    return t !== void 0 && ((e = this.sim.info) != null && e.playing) && t < this.speed * 0.85 ? Math.max(0, Math.round(t)) : null;
  }
  get options() {
    var n, i;
    const t = this.wiring.covers[((n = this.blind) == null ? void 0 : n.name) ?? ""] ?? {}, e = Qv({ speed: this.speed, hasTilt: !!t.tilt, hasPos: !!t.pos, saved: this.saved });
    if (this.wiring.unclear.includes(((i = this.blind) == null ? void 0 : i.name) ?? "")) {
      const o = l("The height or slats of this blind reach more than one cover: the demo cannot tell which one to drive");
      return { slats: { enabled: !1, reason: o }, height: { enabled: !1, reason: o } };
    }
    return e;
  }
  // -- session ----------------------------------------------------------------------------------
  /** Start the session at midnight, run to ``minutes`` of the demo day and play. */
  async start(t = 0) {
    const e = ++this.token;
    this.busy = !0, this.error = "", this.stopSim(), this.sentPos.clear(), this.sim = new xa(), this.resetMotion(), this.onChange();
    try {
      const n = await this.api.subscribeSim(
        {
          plan: this.plan,
          start: "hand",
          t0: Zn(this.setup.date),
          series: lw(this.wiring, Kd(this.setup, this.site)),
          speed: this.speed,
          playing: !1,
          write_back: !1
        },
        (i) => this.onMessage(e, i)
      );
      if (this.token !== e || this.closed) {
        n();
        return;
      }
      this.unsub = n;
      for (const i of hw(this.wiring, this.setup, this.site)) await this.api.simSet(this.sim.session, i);
      t > 0 && await this.control({ action: "jump", seconds: t * 60 }), this.token === e && await this.control({ action: "play" });
    } catch (n) {
      this.token === e && (this.error = Bi(n));
    } finally {
      this.token === e && (this.busy = !1), this.onChange();
    }
  }
  stopSim() {
    var t;
    (t = this.unsub) == null || t.call(this), this.unsub = null;
  }
  onMessage(t, e) {
    if (t !== this.token || this.closed) return;
    this.sim.apply(e);
    const n = this.sim.info;
    n && this.clock.update(n.now, n.speed, n.playing, this.wallNow(), !!n.target), e.ended && (this.error = `ended: ${e.ended}`), this.follow(), this.onChange();
  }
  /** After a message: the animated blinds take the logic's commands, the positions are reported back and real
   * devices follow. */
  follow() {
    var i;
    const t = this.sim.info;
    if (!t) return;
    const e = this.clock.estimate(this.wallNow());
    for (const o of this.wiring.blinds) {
      const a = this.status(o.name);
      (i = this.motion.get(o.name)) == null || i.command(e, a.pos, a.tilt);
    }
    t.playing && Lc(this.setup.date, t.now) && this.control({ action: "pause" });
    const n = this.wallNow();
    this.feedPos(n, e), this.drive(n);
  }
  /** The positions of the animated blinds back into the logic (like a cover reporting its position). */
  async feedPos(t, e) {
    var a;
    if (t - this.lastFeed < uw || !this.sim.session || this.sim.ended) return;
    const n = {};
    for (const r of this.wiring.blinds) {
      const c = Math.round(((a = this.motion.get(r.name)) == null ? void 0 : a.step(e).pos) ?? 100);
      this.sentPos.get(r.name) !== c && (n[r.name] = c);
    }
    const i = dw(this.wiring, n);
    if (!i.length) return;
    this.lastFeed = t;
    for (const [r, c] of Object.entries(n)) this.sentPos.set(r, c);
    const o = this.token;
    for (const r of i) {
      if (o !== this.token) return;
      try {
        await this.api.simSet(this.sim.session, r);
      } catch {
      }
    }
  }
  async control(t) {
    if (this.sim.session) {
      try {
        const e = await this.api.simControl(this.sim.session, t);
        this.sim.setInfo(e), this.clock.update(e.now, e.speed, e.playing, this.wallNow(), !!e.target);
      } catch (e) {
        this.error = Bi(e);
      }
      this.onChange();
    }
  }
  // -- controls -----------------------------------------------------------------------------------
  play() {
    return this.sim.info && Lc(this.setup.date, this.sim.info.now) ? this.start(0) : this.control({ action: "play" });
  }
  pause() {
    return this.control({ action: "pause" });
  }
  /** The height of real devices goes off when the speed gets too fast for the motor. */
  async setSpeed(t) {
    this.speed = t, this.height && t > Vd && await this.setReal(this.slats, !1), await this.control({ action: "speed", speed: t });
  }
  /** Date, weather or presence changed: the day starts again from midnight and runs to where it was. */
  async reconfigure(t) {
    const e = Math.max(0, this.minutes()), n = t.date !== void 0 && t.date !== this.setup.date;
    this.setup = { ...this.setup, ...t }, await this.start(n ? 0 : e);
  }
  /** Go to ``minutes`` of the day: ahead by a jump of the running session, back by starting the day again (the
   * simulation cannot go back; the logic then has run through the morning like on a real day). */
  async seek(t) {
    const e = Jv(this.setup.date, this.now(), t);
    e.kind !== "none" && (e.kind === "restart" ? await this.start(e.seconds / 60) : await this.control({ action: "jump", seconds: e.seconds }));
  }
  setBlind(t) {
    t >= 0 && t < this.wiring.blinds.length && (this.selected = t), this.onChange();
  }
  setTravel(t) {
    this.travel = Math.max(1, Math.min(300, t));
    for (const e of this.motion.values()) e.travel = this.travel;
    this.onChange();
  }
  // -- real devices ------------------------------------------------------------------------------------
  /** Switch the real device options (the slats of the shown blind's cover, its height too). Starts or ends the
   * server side demo session; an option the rules (``options``) refuse stays off. */
  async setReal(t, e) {
    var i, o, a, r;
    const n = this.options;
    if (t = t && n.slats.enabled, e = e && n.height.enabled, this.realEnded = "", (t || e) && !this.demoId) {
      const c = ((i = this.blind) == null ? void 0 : i.name) ?? "", h = this.wiring.covers[c] ?? {}, u = [(o = h.pos) == null ? void 0 : o.block, (a = h.tilt) == null ? void 0 : a.block].filter((d) => !!d);
      this.realBlind = c;
      try {
        this.unsubDemo = await this.api.demoStart({ plan_id: this.plan.id, blocks: u }, (d) => this.onDemo(d));
        for (let d = 0; d < 100 && !this.demoId; d++) await new Promise((p) => setTimeout(p, 20));
        if (!this.demoId) throw new Error("the demo session did not start");
      } catch (d) {
        this.error = Bi(d), (r = this.unsubDemo) == null || r.call(this), this.unsubDemo = null, this.slats = this.height = !1, this.driver.set(!1, !1), this.onChange();
        return;
      }
    }
    this.slats = t, this.height = e, this.driver.set(t, e), !t && !e && this.demoId && await this.endReal(), this.onChange();
  }
  onDemo(t) {
    t.demo && (this.demoId = t.demo), typeof t.remaining == "number" && (this.realRemaining = t.remaining), t.ended && (this.realEnded = t.ended, this.slats = this.height = !1, this.driver.set(!1, !1), this.demoId = "", this.unsubDemo = null, this.realRemaining = null, this.onChange());
  }
  /** Give the covers back (position and tilt as they were) and let the live plan write again. */
  async endReal() {
    var e;
    const t = this.demoId;
    if (this.slats = this.height = !1, this.driver.set(!1, !1), this.demoId = "", this.realRemaining = null, t)
      try {
        await this.api.demoStop(t);
      } catch {
      }
    (e = this.unsubDemo) == null || e.call(this), this.unsubDemo = null;
  }
  drive(t) {
    var o, a;
    if (!this.demoId || !this.slats && !this.height) return;
    const e = this.motion.get(this.realBlind), n = this.wiring.covers[this.realBlind];
    if (!e || !n) return;
    const i = this.driver.next(t, e.step(this.clock.estimate(t)).tilt, e.target.pos);
    for (const r of i) {
      const c = r.kind === "tilt" ? (o = n.tilt) == null ? void 0 : o.entity : (a = n.pos) == null ? void 0 : a.entity;
      c && this.api.demoWrite(this.demoId, c, r.kind, r.value).then((h) => {
        typeof (h == null ? void 0 : h.remaining) == "number" && (this.realRemaining = h.remaining);
      }).catch((h) => {
        this.error = Bi(h), this.onChange();
      });
    }
  }
  /** Leave: end the simulation and give real covers back. */
  async close() {
    this.closed = !0, this.token++, this.stopSim(), await this.endReal();
  }
}
var fw = Object.defineProperty, nn = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && fw(t, e, i), i;
};
const Bn = (s) => (Math.round(s * 10) / 10).toFixed(1), wt = { x: 24, y: 150, w: 472, h: 118 }, zr = class zr extends Pe {
  constructor() {
    super(...arguments), this.blindsId = "", this.site = null, this.saved = !1, this.scrub = null, this.speedPreview = null, this.goTime = "12:00", this.failure = "", this.frame = 0, this.last = 0, this.pathKey = "", this.path = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    }, this.loop = () => {
      const t = performance.now();
      t - this.last >= 33 && (this.last = t, this.requestUpdate()), this.frame = requestAnimationFrame(this.loop);
    }, this.seekFromSlider = (t) => {
      var n;
      const e = Number(t.target.value);
      this.scrub = null, (n = this.demo) == null || n.seek(e);
    }, this.goToTime = () => {
      var n;
      const [t, e] = this.goTime.split(":").map(Number);
      Number.isFinite(t) && Number.isFinite(e) && ((n = this.demo) == null || n.seek(t * 60 + e));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.addEventListener("keydown", this.onKey);
    try {
      this.demo = new pw(this.api, this.plan, this.blindsId, this.catalog, this.site ?? Bc, this.saved), this.demo.onChange = () => this.requestUpdate(), this.demo.wiring.env.kind === "pack" && this.demo.start(0);
    } catch (t) {
      this.failure = t.message;
    }
    this.loop();
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey), cancelAnimationFrame(this.frame), this.frame = 0, (t = this.demo) == null || t.close();
  }
  get loc() {
    return this.site ?? Bc;
  }
  dayPath() {
    const t = this.demo, e = `${t.setup.date}|${this.loc.lat}|${this.loc.lon}`;
    return e !== this.pathKey && (this.pathKey = e, this.path = Dv(t.setup.date, this.loc, 10)), this.path;
  }
  // -- drawings ---------------------------------------------------------------------------------------
  skyView(t, e) {
    const n = this.demo, i = Ys(n.setup.date, t, this.loc), o = this.dayPath().filter((u) => u.elev >= -1).map((u) => sa(wt, u.az, u.elev)), a = this.dayPath().filter((u) => u.minutes % 180 === 0 && u.elev > 1), r = sa(wt, i.az, i.elev), c = i.elev > 0, h = [[0, "N"], [90, "E"], [180, "S"], [270, "W"], [360, "N"]];
    return D`<svg viewBox="0 0 520 188" role="img" aria-label=${l("Sun on the sky arc")}>
      <rect class="sky" x=${wt.x} y=${wt.y - wt.h - 4} width=${wt.w} height=${wt.h + 4} />
      <rect class="night" x=${wt.x} y=${wt.y} width=${wt.w} height="28" />
      ${tw(wt, e).map(([u, d]) => D`<rect class="band" x=${u} y=${wt.y - wt.h - 4} width=${d - u} height=${wt.h + 4} />`)}
      <line class="horizon" x1=${wt.x} y1=${wt.y} x2=${wt.x + wt.w} y2=${wt.y} />
      <polyline class="path" points=${o.map((u) => `${Bn(u.x)},${Bn(u.y)}`).join(" ")} />
      ${a.map((u) => {
      const d = sa(wt, u.az, u.elev);
      return D`<circle cx=${d.x} cy=${d.y} r="2.2" fill="#eab308" /><text class="lbl mid" x=${d.x} y=${d.y - 6}>${zc(u.minutes).slice(0, 2)}</text>`;
    })}
      ${h.map(([u, d]) => D`<text class="lbl strong mid" x=${wt.x + u / 360 * wt.w} y=${wt.y + 14}>${d}</text>`)}
      <path d=${`M${wt.x + e / 360 * wt.w} ${wt.y + 2}l-5 8h10z`} fill="var(--yaac-accent)" />
      <text class="lbl mid" style="fill:var(--yaac-accent)" x=${wt.x + e / 360 * wt.w} y=${wt.y + 24}>${l("facade {az}°", { az: Math.round(e) })}</text>
      ${c ? D`<g>${Array.from({ length: 8 }, (u, d) => {
      const p = d * Math.PI / 4;
      return D`<line class="glow" x1=${r.x + Math.cos(p) * 12} y1=${r.y + Math.sin(p) * 12} x2=${r.x + Math.cos(p) * 17} y2=${r.y + Math.sin(p) * 17} />`;
    })}</g>` : C}
      <circle class="sun ${c ? "" : "off"}" cx=${r.x} cy=${r.y} r=${c ? 9 : 6} />
    </svg>`;
  }
  compassView(t, e) {
    const n = this.demo, i = Ys(n.setup.date, t, this.loc), o = pi(i.az, e), a = i.elev > 0 && Math.abs(o) < 90, r = 100, c = 66, h = zi(r, r, c, i.az), u = zi(r, r, 30, e), d = zi(r, r, 30, i.az), p = o >= 0 ? 1 : 0;
    return D`<svg viewBox="0 0 200 200" role="img" aria-label=${l("Compass with facade and sun")}>
      <circle class="ring" cx=${r} cy=${r} r=${c} />
      ${[0, 90, 180, 270].map((m) => {
      const v = zi(r, r, c + 13, m);
      return D`<text class="lbl strong mid" x=${v.x} y=${v.y + 3.5}>${["N", "E", "S", "W"][m / 90]}</text>`;
    })}
      <g transform=${`rotate(${e} ${r} ${r})`}>
        <rect class="facade" x=${r - 32} y=${r - c - 4} width="64" height="8" rx="2" />
        <path class="normal" d=${`M${r} ${r - c + 6}V${r - c - 26}M${r - 5} ${r - c - 20}L${r} ${r - c - 27}L${r + 5} ${r - c - 20}`} />
      </g>
      ${i.elev > 0 ? D`<line class="ray" x1=${r} y1=${r} x2=${h.x} y2=${h.y} />
          <path class="arc" d=${`M${u.x} ${u.y}A30 30 0 ${Math.abs(o) > 180 ? 1 : 0} ${p} ${d.x} ${d.y}`} />
          <circle class="sun ${a ? "" : "off"}" cx=${h.x} cy=${h.y} r="7" />` : C}
      <circle cx=${r} cy=${r} r="3" fill="var(--yaac-muted)" />
      <text class="lbl strong mid" x=${r} y="196">${i.elev > 0 ? jc(o) : l("below the horizon")}</text>
    </svg>`;
  }
  sideView(t, e) {
    const { top: a, d0: r, d1: c } = e, h = Math.min(332 / (c - r), 230 / a), u = Math.round(a * h + 32), d = (x) => 14 + (-x - r) * h, p = (x) => 16 + (a - x) * h, m = this.demo.window, v = 0.14, f = t.ray ? { x: d(t.ray.x0), y: p(t.ray.y0) } : null, w = t.ray, y = w ? (w.y0 - w.y1) / (w.x1 - w.x0 || 1) : 0, b = w && !t.blocked ? { x: w.x1 + (w.x1 - w.x0) * 0.5, y: w.y1 - y * (w.x1 - w.x0) * 0.5 } : null;
    return D`<svg viewBox="0 0 ${360} ${u}" role="img" aria-label=${l("Side section with blind and sun ray")}>
      <rect class="room" x=${14} y=${p(a)} width=${-r * h} height=${a * h} />
      <rect class="wall" x=${d(0) - v * h} y=${p(t.glass.bottom)} width=${v * h} height=${t.glass.bottom * h} />
      <rect class="wall" x=${d(0) - v * h} y=${p(a)} width=${v * h} height=${(a - t.glass.top) * h} />
      <rect class="glass" x=${d(0) - 3} y=${p(t.glass.top)} width="6" height=${(t.glass.top - t.glass.bottom) * h} />
      ${t.wall ? D`<rect class="sidewall" x=${d(0)} y=${p(t.wall.height || a)} width=${t.wall.depth * h} height=${(t.wall.height || a) * h} />` : C}
      ${t.ceiling ? D`<rect class="slab" x=${d(0)} y=${p(t.ceiling.height + v)} width=${t.ceiling.depth * h} height=${v * h} />
          <text class="lbl" x=${d(0) + 4} y=${p(t.ceiling.height + v) - 4}>${l("ceiling")} ${Bn(t.ceiling.depth)} m</text>` : C}
      <line class="floor" x1=${14} y1=${p(0)} x2=${d(-c)} y2=${p(0)} />
      <rect class="rail" x=${d(t.blindX) - 6} y=${p(m.win_top + 0.1)} width="12" height=${0.1 * h} rx="1" />
      ${t.blind ? D`<line stroke="var(--yaac-muted)" stroke-width="0.8" x1=${d(t.blindX)} y1=${p(t.blind.top)} x2=${d(t.blindX)} y2=${p(t.blind.bottom)} />
          ${t.slats.map((x) => D`<line class="slat" x1=${d(x.x0)} y1=${p(x.y0)} x2=${d(x.x1)} y2=${p(x.y1)} />`)}
          <rect class="rail" x=${d(t.blindX) - 5} y=${p(t.blind.bottom) - 1} width="10" height="3" rx="1" />` : C}
      ${w ? D`<line class="ray" x1=${d(w.x0)} y1=${p(w.y0)} x2=${d(w.x1)} y2=${p(w.y1)} />
          ${b ? D`<line class="ray through" x1=${d(w.x1)} y1=${p(w.y1)} x2=${d(b.x)} y2=${p(b.y)} />` : C}
          <circle class="sun" cx=${f.x} cy=${f.y} r="8" />` : C}
      <text class="lbl" x=${18} y=${p(a) + 12}>${l("inside")}</text>
      <text class="lbl end" x=${354} y=${p(0) - 5}>${l("outside")}</text>
    </svg>`;
  }
  realText(t) {
    return {
      timeout: l("the safety time of 30 minutes ended"),
      disconnect: l("the connection was closed"),
      shutdown: l("Home Assistant stopped"),
      unload: l("YAAC was unloaded"),
      stopped: l("stopped"),
      wind: l("the wind guard wants the blind up")
    }[t] ?? t;
  }
  renderReal(t) {
    const e = t.options, n = t.slats || t.height;
    return g`<div class="panel real">
      <h3>${l("Real devices")}</h3>
      <label class="check"><input type="checkbox" .checked=${t.slats} ?disabled=${!e.slats.enabled || t.busy}
        @change=${(i) => {
      const o = i.target.checked;
      t.setReal(o, o && t.height);
    }} />
        <span>${l("Drive real slats")}</span></label>
      ${e.slats.enabled ? C : g`<p class="why-off">${e.slats.reason}</p>`}
      <label class="check"><input type="checkbox" .checked=${t.height} ?disabled=${!e.height.enabled || t.busy}
        @change=${(i) => {
      const o = i.target.checked;
      t.setReal(o || t.slats, o);
    }} />
        <span>${l("Drive real height too")}</span></label>
      ${e.height.enabled ? C : g`<p class="why-off">${e.height.reason}</p>`}
      ${n ? g`<p class="note warn">${l("The live plan does not write to this cover while the demo drives it. Position and slats are set back when you stop, close this window or after 30 minutes.")}
            ${t.realRemaining !== null ? g` ${l("Time left: {time}", { time: Xs(t.realRemaining) })}` : C}</p>` : g`<p class="note">${l("Off: only the simulation moves. Slat changes go to the cover at most every 5 seconds.")}</p>`}
      ${t.realEnded ? g`<p class="note err">${l("The demo of the real devices ended: {reason}. The covers were set back.", { reason: this.realText(t.realEnded) })}</p>` : C}
    </div>`;
  }
  render() {
    var _, N;
    if (this.failure || !this.demo)
      return g`<div class="card" style=${this.cardStyle()} role="dialog" aria-label=${l("Blinds demo")}>
        <header><div><h2>${l("Blinds demo")}</h2></div></header>
        <div class="body"><p class="note err">${this.failure || l("No blinds block")}</p></div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
    const t = this.demo, e = t.sim.info, n = this.scrub ?? t.minutes(), i = Math.max(0, Math.min(1440, n)), o = t.blind, a = (o == null ? void 0 : o.name) ?? "", r = Ys(t.setup.date, i, this.loc), c = t.slat, h = typeof t.wiring.geometry.facade_az == "number" ? t.wiring.geometry.facade_az : c.facade_az, u = t.blindNow(a), d = t.status(a), p = t.window, m = nb(t.wiring.geometry, p, r.elev, r.az, h), v = d.lit ?? m, f = Math.max(2.6, p.win_top + 0.5, (t.wiring.geometry.ovh_height ?? 0) + 0.4), w = Hv(t.wiring.geometry, p, r.elev, r.az, u.pos, u.tilt, c, v, f - 0.15), y = Ud(r.elev, r.az, h), b = {
      top: f,
      d0: -0.9,
      d1: Math.max(2.8, (((_ = w.ceiling) == null ? void 0 : _.depth) ?? 0) + 1, (((N = w.wall) == null ? void 0 : N.depth) ?? 0) + 0.6)
    }, x = this.speedPreview ?? t.speed, k = cw(t.wiring), M = pi(r.az, h);
    return g`<div class="card" style=${this.cardStyle()} role="dialog" aria-label=${l("Blinds demo")} @pointerdown=${($) => $.stopPropagation()}>
      <header @pointerdown=${this.onHeaderDown}>
        <div><h2>${l("Blinds demo")}</h2>
          <div class="sub">${l("The plan's own blind automation runs on a simulated day (nothing is written unless you switch on real devices).")}</div></div>
        <span class="grow"></span>${this.ghostButton()}
      </header>
      <div class="body">
        ${t.wiring.env.kind !== "pack" ? g`<p class="note err">${l("The env input of the BLINDS block has to come from a PACK block (as in the blind template) so the demo can feed the sun and the weather.")}</p>` : C}
        ${t.error ? g`<p class="note err">${t.error}</p>` : C}
        ${k.length ? g`<p class="note warn">${l("These values come from blocks the demo cannot change over the day: {keys}", { keys: k.join(", ") })}</p>` : C}
        ${this.site === null ? g`<p class="note">${l("Location unknown: the sun is calculated for Munich.")}</p>` : C}
        <div class="grid ${t.busy ? "busy" : ""}">
          <div class="col">
            <div class="panel">
              <h3>${l("Sun")}</h3>
              ${this.skyView(i, h)}
              <div class="readout">${l("Elevation")} <b>${Bn(r.elev)}°</b> · ${l("Azimuth")} <b>${Bn(r.az)}°</b>
                · ${r.elev <= 0 ? l("below the horizon") : Math.abs(M) < 90 ? l("on the facade: {side}", { side: jc(M) }) : l("not on the facade")}</div>
            </div>
            <div class="pair">
              <div class="panel"><h3>${l("From above")}</h3>${this.compassView(i, h)}</div>
              <div class="panel"><h3>${l("Side section")}</h3>${this.sideView(w, b)}
                <div class="readout">${y === null ? l("No direct sun on the facade") : g`${l("Profile angle")} <b>${Bn(y)}°</b>${w.blind ? g` · ${l("Slats")} <b>${Math.round(w.slatAngle)}°</b> (${l("cut-off")} ${Bn(Wd(y, c))}°) · ${w.blocked ? l("sun blocked") : l("sun passes")}` : C}`}
                  · ${l("sunlit glass")} <b>${Math.round(v * 100)} %</b></div>
              </div>
            </div>
          </div>
          <div class="col">
            <div class="panel">
              <h3>${l("Day")}</h3>
              <div class="controls">
                <input type="date" aria-label=${l("Date")} .value=${t.setup.date} @change=${($) => {
      const z = $.target.value;
      z && t.reconfigure({ date: z });
    }} />
                <span class="seg" role="group" aria-label=${l("Weather")}>
                  ${["sunny", "cloudy"].map(
      ($) => g`<button class=${t.setup.weather === $ ? "on" : ""} @click=${() => void t.reconfigure({ weather: $ })}>${l($ === "sunny" ? "Sunny, hot" : "Cloudy")}</button>`
    )}
                </span>
                <label class="check" style="height:30px"><input type="checkbox" .checked=${t.setup.presence}
                  @change=${($) => void t.reconfigure({ presence: $.target.checked })} />${l("Someone at home")}</label>
              </div>
              <div class="readout">${t.setup.weather === "sunny" ? l("30 °C maximum, clear sky") : l("17 °C maximum, a fifth of the sunshine")}</div>
            </div>
            <div class="panel">
              <h3>${l("Time")}</h3>
              <div class="controls">
                ${t.playing ? g`<button title=${l("Pause")} @click=${() => void t.pause()}>${dt("pause", 16)}</button>` : g`<button title=${l("Play")} @click=${() => void t.play()}>${dt("play", 16)}</button>`}
                <span class="clock">${zc(i)}</span>
                <span class="readout" style="margin:0">${e != null && e.target ? l("Running…") : ""} ${t.busy ? l("Starting…") : ""}</span>
                <span style="flex:1"></span>
                <input type="time" aria-label=${l("Time of day")} .value=${this.goTime} @input=${($) => this.goTime = $.target.value} />
                <button @click=${this.goToTime}>${l("Go to")}</button>
              </div>
              <input type="range" min="0" max="1440" step="1" aria-label=${l("Timeline")} .value=${String(Math.round(i))}
                @input=${($) => this.scrub = Number($.target.value)} @change=${this.seekFromSlider} />
              <div class="controls">
                <span class="readout" style="margin:0">${l("Speed")}</span>
                <span class="seg" role="group" aria-label=${l("Speed")}>
                  ${Kv.map(($) => g`<button class=${t.speed === $ ? "on" : ""} @click=${() => void t.setSpeed($)}>${$}×</button>`)}
                </span>
                <b>${x}×</b><span class="readout" style="margin:0">${l("a day in {time}", { time: Gv(x) })}</span>
                ${t.lagging !== null ? g`<span class="readout" style="margin:0;color:var(--warning-color,#d98e04)">${l("runs at {speed}×", { speed: t.lagging })}</span>` : C}
              </div>
              <input type="range" min="0" max="11" step="1" aria-label=${l("Speed")} .value=${String(qv(x))}
                @input=${($) => this.speedPreview = Rc(Number($.target.value))}
                @change=${($) => {
      const z = Rc(Number($.target.value));
      this.speedPreview = null, t.setSpeed(z);
    }} />
            </div>
            <div class="panel">
              <h3>${l("Blind")}${t.wiring.blinds.length > 1 ? g` <select aria-label=${l("Blind")} @change=${($) => t.setBlind(Number($.target.value))}>
                    ${t.wiring.blinds.map(($, z) => g`<option value=${z} ?selected=${z === t.selected}>${$.name}</option>`)}</select>` : g` <span class="readout">${a}</span>`}</h3>
              <div class="why">${d.why || "–"}</div>
              <div class="chips">
                <span class="chip ${d.shade ? "on" : ""}">${l("Shading")}</span>
                <span class="chip ${d.privacy ? "on" : ""}">${l("Privacy")}</span>
                <span class="chip ${d.wind ? "on" : ""}">${l("Wind guard")}</span>
                <span class="chip ${d.hand ? "on" : ""}">${l("Manual")}</span>
              </div>
              <div class="readout">${l("Height")} <b>${Math.round(u.pos)} %</b> · ${l("Slats")} <b>${Math.round(u.tilt)} %</b>
                ${u.moving ? g` · ${l("moving")}` : C}
                · ${l("Travel time")} <input type="number" min="1" max="300" step="1" .value=${String(t.travel)} aria-label=${l("Travel time (s)")}
                  @change=${($) => t.setTravel(Number($.target.value))} /> s</div>
            </div>
            ${this.renderReal(t)}
          </div>
        </div>
      </div>
      <footer><button class="primary" @click=${() => this.requestClose()}>${l("Close")}</button></footer>
    </div>`;
  }
};
zr.styles = [
  An,
  Ht`
      .card { width: min(1020px, calc(100% - 24px)); }
      .grid { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); gap: 14px; align-items: start; }
      @media (max-width: 820px) { .grid { grid-template-columns: minmax(0, 1fr); } }
      .col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
      .panel { padding: 10px 12px; border-radius: 12px; background: var(--yaac-surface-2); border: 1px solid var(--yaac-border); }
      .panel h3 { margin: 0 0 6px; }
      .pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); gap: 10px; }
      @media (max-width: 560px) { .pair { grid-template-columns: minmax(0, 1fr); } }
      svg:not(.icon) { width: 100%; height: auto; display: block; }
      .lbl { fill: var(--yaac-muted); font: 10px var(--yaac-font, system-ui, sans-serif); }
      .lbl.strong { fill: var(--yaac-text); font-weight: 600; }
      .lbl.mid { text-anchor: middle; }
      .lbl.end { text-anchor: end; }
      .sky { fill: color-mix(in srgb, #60a5fa 14%, var(--yaac-surface)); }
      .night { fill: color-mix(in srgb, #1e293b 30%, transparent); }
      .band { fill: color-mix(in srgb, var(--yaac-accent) 16%, transparent); }
      .horizon { stroke: var(--yaac-muted); stroke-width: 1.2; }
      .path { fill: none; stroke: #eab308; stroke-width: 1.4; stroke-dasharray: 4 3; }
      .sun { fill: #facc15; stroke: #eab308; stroke-width: 1.5; }
      .sun.off { fill: var(--yaac-surface); stroke: var(--yaac-muted); }
      .glow { stroke: #eab308; stroke-width: 1.3; stroke-linecap: round; }
      .ring { fill: var(--yaac-surface); stroke: var(--yaac-border); stroke-width: 1.2; }
      .facade { fill: var(--yaac-muted); }
      .normal { stroke: var(--yaac-accent); stroke-width: 1.6; fill: none; }
      .arc { fill: none; stroke: #eab308; stroke-width: 1.5; }
      .ray { stroke: #eab308; stroke-width: 1.6; stroke-dasharray: 5 3; fill: none; }
      .ray.through { stroke-dasharray: none; opacity: 0.55; }
      .room { fill: var(--yaac-surface); }
      .wall { fill: var(--yaac-muted); fill-opacity: 0.55; }
      .slab { fill: var(--yaac-muted); fill-opacity: 0.6; }
      .sidewall { fill: var(--yaac-muted); fill-opacity: 0.12; stroke: var(--yaac-muted); stroke-dasharray: 3 2; }
      .glass { fill: rgba(96, 165, 250, 0.3); stroke: #60a5fa; stroke-width: 1; }
      .slat { stroke: var(--yaac-text); stroke-width: 2; stroke-linecap: round; }
      .rail { fill: var(--yaac-text); }
      .floor { stroke: var(--yaac-muted); stroke-width: 1.5; }
      .readout { margin-top: 4px; font-size: 12px; color: var(--yaac-muted); font-variant-numeric: tabular-nums; }
      .readout b { color: var(--yaac-text); }
      .controls { display: flex; flex-wrap: wrap; gap: 6px 8px; align-items: center; }
      .controls .grow { flex: 1 1 100%; }
      .seg { display: inline-flex; border-radius: 9px; overflow: hidden; border: 1px solid var(--yaac-border); }
      .seg button { height: 30px; border-radius: 0; padding: 0 10px; background: var(--yaac-surface); }
      .seg button.on { background: var(--yaac-accent); color: var(--yaac-accent-text); }
      .clock { font: 600 18px ui-monospace, monospace; font-variant-numeric: tabular-nums; min-width: 5ch; }
      input[type="range"] { width: 100%; margin: 4px 0; accent-color: #eab308; }
      input[type="date"], input[type="time"], input[type="number"] { height: 30px; padding: 0 6px; border-radius: 8px; border: 1px solid var(--yaac-border);
        background: var(--yaac-surface); color: var(--yaac-text); font: 13px var(--yaac-font, system-ui, sans-serif); box-sizing: border-box; }
      input[type="number"] { width: 5em; }
      .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
      .chip { padding: 2px 9px; border-radius: 999px; font-size: 12px; background: var(--yaac-surface); border: 1px solid var(--yaac-border); color: var(--yaac-muted); }
      .chip.on { color: var(--yaac-text); background: rgba(250, 204, 21, 0.28); border-color: #eab308; font-weight: 600; }
      .why { font-size: 13px; line-height: 1.4; overflow-wrap: anywhere; }
      .real label.check { height: auto; padding: 4px 0; align-items: flex-start; }
      .real label.check input { margin-top: 2px; }
      .real .why-off { margin: 0 0 4px 24px; font-size: 12px; color: var(--yaac-muted); }
      .note { font-size: 12px; line-height: 1.4; color: var(--yaac-muted); margin: 4px 0 0; }
      .note.warn { color: var(--yaac-text); background: color-mix(in srgb, var(--yaac-real) 16%, transparent); padding: 6px 10px; border-radius: 8px; }
      .note.err { color: var(--yaac-error); }
      .busy { opacity: 0.6; }
    `
];
let xe = zr;
nn([
  F({ attribute: !1 })
], xe.prototype, "api");
nn([
  F({ attribute: !1 })
], xe.prototype, "plan");
nn([
  F({ attribute: !1 })
], xe.prototype, "blindsId");
nn([
  F({ attribute: !1 })
], xe.prototype, "catalog");
nn([
  F({ attribute: !1 })
], xe.prototype, "site");
nn([
  F({ type: Boolean })
], xe.prototype, "saved");
nn([
  L()
], xe.prototype, "scrub");
nn([
  L()
], xe.prototype, "speedPreview");
nn([
  L()
], xe.prototype, "goTime");
It("yaac-blind-demo", xe);
function qd(s) {
  return s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function mr(s, t) {
  const e = new Set(t);
  if (!e.has(s)) return s;
  for (let n = 2; ; n++) if (!e.has(`${s}_${n}`)) return `${s}_${n}`;
}
function Uc(s, t) {
  const e = structuredClone(s);
  return e.id = mr(`${s.id}_copy`, t), e.name = l("{name} (copy)", { name: s.name || s.id }), e.rev = 0, e.enabled = !1, e;
}
const gr = "yaac-plan";
function mw(s, t) {
  const e = new Map(t.map((a) => [a.id, a])), n = [], i = /* @__PURE__ */ new Set(), o = (a) => {
    for (const r of a) {
      if (!ee(r.type)) continue;
      const c = r.type.slice(En.length), h = e.get(c);
      !h || i.has(c) || (i.add(c), o(h.blocks), n.push(h));
    }
  };
  return o(s), n;
}
function gw(s, t = []) {
  const { rev: e, enabled: n, ...i } = structuredClone(s);
  i.blocks = gl(i.blocks);
  const o = mw(s.blocks, t).map(({ id: a, name: r, desc: c, inputs: h, outputs: u, blocks: d, wires: p }) => ({ id: a, name: r, desc: c, inputs: h, outputs: u, blocks: gl(d), wires: p }));
  return JSON.stringify({ kind: gr, plan: i, ...o.length ? { types: o } : {} }, null, 2);
}
function yw(s) {
  try {
    const t = JSON.parse(s);
    return (t == null ? void 0 : t.kind) !== gr || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, blocks: Ja(e.blocks), desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function Fc(s, t) {
  const e = (n) => JSON.stringify([n.inputs, n.outputs, n.blocks, n.wires]);
  return e(s) === e(t);
}
function bw(s, t, e) {
  const n = (i) => {
    for (const o of i) {
      if (!ee(o.type)) continue;
      const a = e.get(o.type.slice(En.length));
      a && (o.type = xn(a));
    }
  };
  n(s.blocks);
  for (const i of t)
    n(i.blocks), i.id = e.get(i.id) ?? i.id;
}
function vw(s) {
  return `yaac_${qd(s.id)}.json`;
}
function ww(s, t) {
  let e;
  try {
    e = JSON.parse(s);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const n = e, i = n && typeof n == "object" && n.kind === gr ? n.plan : n;
  if (!i || typeof i != "object" || !Array.isArray(i.blocks) || !Array.isArray(i.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = qd(typeof i.id == "string" && i.id ? i.id : String(i.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 4 },
    ...i,
    blocks: Ja(i.blocks).map(Bh),
    id: mr(o, t),
    name: typeof i.name == "string" ? i.name : o,
    rev: 0,
    enabled: !1
  };
}
function xw(s) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const n of s) {
    const i = String(((e = n.params) == null ? void 0 : e.entity_id) ?? "").trim();
    i.includes(".") && (t.get(i) ?? t.set(i, []).get(i)).push(n.id);
  }
  return t;
}
const $w = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function Gd(s) {
  return [...s.message ?? [], s.exception ?? ""].join(`
`);
}
function kw(s, t) {
  const e = xw(t);
  if (!e.size) return [];
  const n = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${$w(o)}(?![\\w])`)]), i = [];
  for (const o of s) {
    const a = Gd(o), r = n.filter(([, c]) => c.test(a)).map(([c]) => c);
    r.length && i.push({ entry: o, entities: r, blocks: [...new Set(r.flatMap((c) => e.get(c)))] });
  }
  return i.sort((o, a) => a.entry.timestamp - o.entry.timestamp);
}
function Sw(s, t) {
  return s.filter((e) => e.entry.timestamp > t).length;
}
function Mw(s) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const n of s) {
    const i = n.entry.level.toUpperCase();
    (!e || t.indexOf(i) < t.indexOf(e)) && (e = i);
  }
  return e;
}
const _w = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error", "shelly"], Jd = 2e3;
function Di(s, t, e = Jd) {
  if (!t.length) return s;
  const n = /* @__PURE__ */ new Map();
  for (const o of s) n.set(o.seq, o);
  for (const o of t) n.set(o.seq, o);
  const i = [...n.values()].sort((o, a) => o.seq - a.seq);
  return i.length > e ? i.slice(i.length - e) : i;
}
const Ew = { plan: "", entity: "", kinds: [] };
function Aw(s, t) {
  const e = new Set(t.kinds), n = [];
  for (let i = s.length - 1; i >= 0; i--) {
    const o = s[i];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || n.push(o);
  }
  return n;
}
function Ow(s) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const n of s)
    n.plan && t.add(n.plan), n.entity && e.add(n.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class Tw {
  constructor(t = Jd) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = Di([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = Di(this.held, t.entries, this.max) : this.entries = Di(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = Di(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function Pw(s) {
  return s.kind === "write_failed" || s.kind === "block_error" || s.kind === "plan" && s.text.startsWith("error") ? "error" : s.kind === "write_blocked" || s.kind === "shelly" && s.text.includes("fallback since") || s.kind === "plan" && s.text.startsWith("fallback") ? "warning" : "";
}
function _e(s) {
  return s == null ? "–" : typeof s == "boolean" ? l(s ? "on" : "off") : String(typeof s == "number" ? Math.round(s * 1e3) / 1e3 : s);
}
function Cw(s) {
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
    case "demo":
      return l("blinds demo");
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
function Wc(s) {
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
    case "shelly":
      return l("Shelly");
    default:
      return s;
  }
}
function Vc(s) {
  const t = s.indexOf(":"), e = t < 0 ? s : s.slice(0, t), n = t < 0 ? "" : s.slice(t + 1).trim(), o = {
    started: l("started"),
    stopped: l("stopped"),
    deleted: l("deleted"),
    promoted: l("now the last working version"),
    error: l("stopped with an error"),
    fallback: l("runs its last working version"),
    "sheet off": l("sheet switched off"),
    "demo started": l("blinds demo started"),
    "demo ended": l("blinds demo ended"),
    "sheet on": l("sheet switched on")
  }[e] ?? e;
  return n ? `${o}: ${n}` : o;
}
function Nw(s) {
  const t = `${_e(s.old)} → ${_e(s.new)}`, e = s.block ? s.port ? `${s.block}.${s.port}` : s.block : "";
  switch (s.kind) {
    case "write":
      return s.text === "restore" ? l("{entity}: {change} (set back after the blinds demo)", { entity: s.entity, change: t }) : l("{entity}: {change}", { entity: s.entity, change: t });
    case "write_blocked":
      return s.text === "demo" ? l("{entity}: {value} not written (a blinds demo drives the cover)", { entity: s.entity, value: _e(s.new) }) : l("{entity}: {value} not written (write protection)", { entity: s.entity, value: _e(s.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: s.entity, value: _e(s.new), error: s.text });
    case "hand":
      return s.new === null || s.new === void 0 ? l("{target}: manual mode off", { target: e }) : l("{target}: manual {value}", { target: e, value: _e(s.new) });
    case "force":
      return s.new === null || s.new === void 0 ? l("{target}: released", { target: e }) : l("{target}: forced to {value}", { target: e, value: _e(s.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: e, what: s.text, rev: _e(s.new) });
    case "plan":
      return s.new !== null && s.new !== void 0 ? `${Vc(s.text)} (rev ${_e(s.new)})` : Vc(s.text);
    case "save":
      return s.text === "type" ? l("block type {id} saved (rev {rev})", { id: s.block, rev: _e(s.new) }) : l("saved (rev {rev})", { rev: _e(s.new) });
    case "block_error":
      return l("{target}: {error}", { target: e, error: s.text });
    default:
      return s.text;
  }
}
function Kc(s) {
  return s.plan ? { plan: s.plan, block: s.block ? s.block.split("/")[0] : "" } : null;
}
function Ki(s) {
  const t = s.trim();
  return t === Ve ? "" : t;
}
function yo(s) {
  var t;
  return ((t = s.group) == null ? void 0 : t.trim()) || Ve;
}
function qc(s, t) {
  return yo(s) === (t.trim() || Ve) ? null : Ki(t);
}
function zw(s, t, e) {
  return !e.trim() || yo({ group: e }) === t ? [] : s.filter((n) => yo(n) === t).map((n) => n.id);
}
function Gc(s) {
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
    { action: "rename-group", label: "Rename group", disabled: s.group === Ve }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
function ps(s) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").toLocaleLowerCase();
}
function Bw(s, t, e, n = (i) => i.name || i.id) {
  const i = ps(t.trim()), o = /* @__PURE__ */ new Map();
  if (!i) return { tree: s, sheets: o };
  const a = [];
  for (const r of s) {
    const c = ps(r.group).includes(i), h = [];
    for (const u of r.plans) {
      if (c || ps(n(u)).includes(i)) {
        h.push(u), o.set(u.id, null);
        continue;
      }
      const d = e(u).filter((p) => ps(p.name).includes(i));
      d.length && (h.push(u), o.set(u.id, new Set(d.map((p) => p.id))));
    }
    h.length && a.push({ group: r.group, plans: h });
  }
  return { tree: a, sheets: o };
}
const qi = ["auto", "light", "dark"], Xd = "yaac-theme";
function Dw(s, t, e) {
  return s !== "auto" ? s : t ?? e ? "dark" : "light";
}
function Rw(s) {
  return qi[(qi.indexOf(s) + 1) % qi.length];
}
function Lw() {
  try {
    const s = localStorage.getItem(Xd);
    return qi.includes(s) ? s : "auto";
  } catch {
    return "auto";
  }
}
function Iw(s) {
  try {
    localStorage.setItem(Xd, s);
  } catch {
  }
}
const jw = Ht`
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
`, Hw = "0.24.0";
var Uw = Object.defineProperty, ct = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Uw(t, e, i), i;
};
const aa = (s) => {
  var t;
  return !!((t = window.matchMedia) != null && t.call(window, s).matches);
};
function Jc(s) {
  var n, i;
  const t = (n = s == null ? void 0 : s.config) == null ? void 0 : n.latitude, e = (i = s == null ? void 0 : s.config) == null ? void 0 : i.longitude;
  return typeof t == "number" && typeof e == "number" ? { lat: t, lon: e } : null;
}
const Ws = "\0new", Fw = /* @__PURE__ */ new Set(), ra = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function Ri(s) {
  return s ? s.status === "fallback" && s.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: s.fallback_rev })}
${ae(s.error ?? "")}` : ae(s.error ?? "") : "";
}
const Xc = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, Br = class Br extends Zt {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = Lw(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simStart = Xg(localStorage.getItem("yaac-simstart")), this.starting = null, this.simPending = null, this.onlinePending = null, this.btLimit = dg(localStorage.getItem("yaac-btlimit")), this.btScenario = "", this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.layout = Kl(window.innerWidth, window.innerHeight), this.navDrawer = !1, this.navFilter = "", this.libDrawer = !1, this.toolMenu = null, this.locked = ry(localStorage.getItem("yaac-lock"), aa("(pointer: coarse)"), aa("(any-pointer: fine)")), this.resizer = new ResizeObserver(() => this.measure()), this.onViewport = () => this.style.setProperty("--yaac-kb", `${ay(window.innerHeight, window.visualViewport)}px`), this.navPress = null, this.dropSheet = "", this.navCtx = null, this.refCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = Ew, this.evVersion = 0, this.tail = new Tw(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate(), this.loadPoller = new Ov(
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
      }, Sd), clearTimeout((r = this.navPress) == null ? void 0 : r.timer), this.navPress = i;
    }, this.navMove = (e) => {
      const n = this.navPress;
      n && !n.fired && lo({ x: n.x, y: n.y }, { x: e.clientX, y: e.clientY }) && (clearTimeout(n.timer), this.navPress = null);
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
    const t = Kl(this.clientWidth, this.clientHeight);
    (t.size !== this.layout.size || t.short !== this.layout.short || t.drawers !== this.layout.drawers) && (this.layout = t), t.drawers || (this.navDrawer = this.libDrawer = !1);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), clearInterval(this.logTimer), document.removeEventListener("visibilitychange", this.syncLoad), this.loadPoller.stop(), this.stopEvents(), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia), this.resizer.disconnect(), (e = window.visualViewport) == null || e.removeEventListener("resize", this.onViewport);
  }
  willUpdate(t) {
    var e, n, i, o;
    this.hass && pu(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new Ku(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.api && !this.loadPoller.running && this.syncLoad(), this.setAttribute("theme", Dw(this.themeMode, (i = (n = this.hass) == null ? void 0 : n.themes) == null ? void 0 : i.darkMode, !!((o = this.media) != null && o.matches))), this.setAttribute("layout", this.layout.size), this.toggleAttribute("short", this.layout.short), this.toggleAttribute("drawers", this.layout.drawers);
  }
  /** The edit lock is offered on small layouts and touch screens only (a desktop never sees it). */
  get lockable() {
    return this.layout.size !== "full" || aa("(pointer: coarse)");
  }
  /** Online or simulation: blocks can be dragged (positions only). */
  get movable() {
    return ly({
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
      @click=${() => this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }))}>${dt("menu", 20)}</button>`;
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
      blinds: t ? ia(t.model.plan).length : 0,
      theme: Xc[this.themeMode]
    };
  }
  openToolMenu(t) {
    const e = t.currentTarget.getBoundingClientRect();
    this.toolMenu = this.toolMenu ? null : { x: Math.max(8, Math.min(e.right - 230, window.innerWidth - 238)), y: e.bottom + 4 };
  }
  toolAction(t) {
    const e = this.editor;
    this.toolMenu = null, t === "new" ? this.newPlan() : t === "duplicate" ? this.duplicate() : t === "export" ? this.exportCurrent() : t === "import" ? this.importFile() : t === "delete" ? this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent() : t === "settings" ? this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" } : t === "versions" ? this.dialog = { kind: "history" } : t === "undo" ? this.undoRedo(!1) : t === "redo" ? this.undoRedo(!0) : t === "properties" ? this.editBlock((e == null ? void 0 : e.singleBlock) ?? null) : t === "blindsDemo" ? this.openBlindsDemo(null) : t === "arrange" ? this.arrange() : t === "untangle" ? this.untangle() : t === "snippet" ? this.saveSnippet() : t === "deleteSelection" ? e == null || e.deleteSelection() : t === "theme" && this.toggleTheme();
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
        ${sy(this.toolState()).map(
      (n) => n ? g`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => this.toolAction(n.action)}>${l(n.label)}</button>` : g`<hr />`
    )}
      </div>`;
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = jr(this.catalog);
    for (const n of this.catalog) (t = this.editor) == null || t.model.catalog.set(n.type, n);
    (e = this.editor) == null || e.syncStale(), this.snippets = Po(this.snippets);
  }
  toggleTheme() {
    this.themeMode = Rw(this.themeMode), Iw(this.themeMode);
  }
  async init() {
    try {
      this.catalog = jr(await this.api.catalog()), this.loadCodePolicy(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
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
      this.snippets = Po(await this.api.snippets());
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
    this.catalog = jf(this.catalog, this.blockTypes);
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
    const o = Rb(t.model, e, n, (i == null ? void 0 : i.id) ?? Lb(n, this.snippets.map((r) => r.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = Po(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: n }));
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
    const i = e.map((a) => n.model.block(a)).filter((a) => a !== void 0), o = Cf(i, n.model.catalog);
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
    const i = this.editor, o = i == null ? void 0 : i.model.block(t), a = i ? o && $n(o.type) ? sm(i.model.plan, t, i.sheet) : ep(i.refs, i.model.plan, t) : [];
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
    var n;
    this.typeEdit = null, this.closeRevision(), this.stopLive(), (n = this.unsub) == null || n.call(this), this.dialog = null, t.serverRefs = this.refs;
    try {
      t.history.persist(new du(t.model.plan.id, localStorage));
    } catch {
    }
    this.editor = t, this.unsub = t.onChange(() => this.requestUpdate(), !1);
    const e = () => this.notify(l("Layout was missing; arranged automatically – save to keep"));
    t.onLayoutMissing = () => {
      e(), this.fitSoon();
    }, this.updateComplete.then(() => {
      var i;
      this.editor === t && t.arrangeIfMissing() && e(), (i = this.canvas) == null || i.fit();
    });
  }
  async open(t) {
    var i;
    if ((i = this.editor) != null && i.history.dirty && !confirm(l("Discard unsaved changes?"))) return;
    const e = await this.api.getPlan(t), n = !!this.live && !this.sim;
    this.setEditor(new on(e, Cn(this.catalog))), this.notify(""), n && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var n;
    (n = this.editor) != null && n.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new on(t, Cn(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(Uc(t.model.toJSON(), this.plans.map((e) => e.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([gw(t, this.blockTypes)], { type: "application/json" })), n = document.createElement("a");
    n.href = e, n.download = vw(t), n.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var n;
      const e = (n = t.files) == null ? void 0 : n[0];
      if (e)
        try {
          const i = await e.text(), o = ww(i, this.plans.map((u) => u.id)), a = yw(i), r = await this.importTypes(o, a), c = fl(o.blocks, a), h = r ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: r }) : l("“{name}” imported – save to create it", { name: o.name });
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
      const c = n.get(r.id), h = this.blockTypes.find((u) => u.id.startsWith(`${r.id}_`) && /^\d+$/.test(u.id.slice(r.id.length + 1)) && Fc(u, r));
      if (!c) a.push(r);
      else {
        if (Fc(c, r)) continue;
        if (h) o.set(r.id, h.id);
        else {
          const u = mr(r.id, i);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: r.name, id: r.id, copy: u })
          ) && (i.add(u), o.set(r.id, u), a.push(r));
        }
      }
    }
    bw(t, e, o);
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
    const e = `plan_${Date.now().toString(36)}`, n = hh(e, l("New plan"));
    t && (n.group = t), this.setEditor(new on(n, Cn(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t) {
      if (this.typeEdit) return this.saveTypeSheet();
      try {
        const e = t.model.toJSON(), n = await this.api.savePlan(e, e.rev);
        t.model.plan.rev = n.rev, t.model.plan.enabled = n.enabled, Wf(t.model.plan, n.plan), t.history.markSaved();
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
        const i = new on(n.plan, Cn(this.catalog));
        i.serverRefs = this.refs;
        const o = i.onChange(() => this.requestUpdate(), !1);
        this.revView = { info: n, editor: i, changes: wb(n.plan, e.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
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
        e.history.markSaved(), this.setEditor(new on(o.plan, Cn(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: t, next: o.rev }));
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
        (n = this.editor) == null || n.history.markSaved(), await this.refresh(), this.setEditor(new on(i.plan, Cn(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: i.name || t.id, rev: i.rev }));
      } catch (i) {
        this.fail(i);
      }
  }
  /** Banner of a shown revision: read only, what differs from the current plan, restore and close. */
  renderRevBar() {
    const t = this.revView;
    if (!t) return "";
    const e = t.info;
    return g`<div class="crumbs revbar">
      <b>${l("Revision {rev} — read only", { rev: e.rev })}</b>
      <span class="ro">${uo(e.ts)}${e.user ? ` · ${e.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${xb(t.changes)}</span>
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
    this.setEditor(new on(Ld(e), Cn(this.catalog))), this.typeEdit = e;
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
    const { type: n, problems: i } = Nb(t.model.plan, t.model.catalog, e);
    if (i.length) return this.notify(i.join(" · "), "error");
    try {
      let a;
      try {
        a = await this.api.saveType(n, e.rev);
      } catch (c) {
        if (!(c instanceof gs) || c.code !== "type_impact" || !c.impact) throw c;
        const h = zb(c.impact, (d) => this.planName(d)), u = `${l("This change breaks:")}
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
    const { type: i, problems: o } = uc(n.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(i, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: a, id: r } = Tb(n.model, t, i);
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
      const i = await this.api.getPlan(n), o = ip(i, t.filter((a) => a.plan_id === n));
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
    const n = new $o(), i = {};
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
    const t = Yg(this.simStart, Date.now() / 1e3);
    return "error" in t ? (this.notify(t.error, "error"), null) : t.start;
  }
  setSimStart(t) {
    this.simStart = { ...this.simStart, ...t }, localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }
  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  async openSim(t, e) {
    var u, d;
    const n = new xa(), i = {}, o = this.sim;
    this.simPending = i, this.starting = "sim";
    const a = e === "now" ? Zg(this.simStart, this.planRunning(t)) : "fresh", r = ta(t.model.plan, this.simStart.scenario), c = { plan: t.model.plan, start: e, states: a, speed: 1, playing: !0, ...r ? { scenario: r } : {} }, h = (p) => {
      var w, y, b, x;
      const m = (w = n.info) == null ? void 0 : w.error, v = ((y = n.info) == null ? void 0 : y.block_errors) ?? 0;
      if (n.apply(p), this.sim !== n) return;
      this.liveVersion = n.version, this.requestUpdate();
      const f = (b = n.info) == null ? void 0 : b.last_block_error;
      p.ended ? (this.stopLive(), this.notify(p.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : (x = n.info) != null && x.error && !m ? this.notify(`${l("Simulation stopped with an error")}: ${ae(n.info.error)}`, "error") : !v && f && this.notify(cr(f), "error");
    };
    try {
      let p;
      try {
        p = await this.api.subscribeSim(c, h);
      } catch (v) {
        if (!(v instanceof gs && v.code === "too_many_sessions" && o && this.sim === o)) throw v;
        if ((u = this.simUnsub) == null || u.call(this), this.simUnsub = void 0, this.simPending !== i) return;
        p = await this.api.subscribeSim(c, h);
      }
      const m = this.backtest || this.live && this.live !== (o == null ? void 0 : o.live);
      if (this.simPending !== i || this.editor !== t || m) return p();
      (d = this.simUnsub) == null || d.call(this), this.simUnsub = p, this.sim = n, clearInterval(this.simAlive), this.simAlive = setInterval(() => {
        const v = this.sim;
        v && qg(v, document.visibilityState === "visible") && this.api.simControl(v.session, { action: "keepalive" }).catch(() => {
        });
      }, Kg), this.live = n.live, this.drill = [], this.liveVersion = n.version, n.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: n.missing.join(", ") }), "error");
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
    const i = this.editor, o = i ? hs(i.model.plan) : [];
    if (!o.length) return "";
    const a = i ? ta(i.model.plan, t) : "";
    return g`<select title=${l("Scenario: hand changes applied at their time after the start")} ?disabled=${n}
      @change=${(r) => e(r.target.value)}>
      <option value="" ?selected=${!a}>${l("Scenario: none")}</option>
      ${o.map((r) => g`<option value=${r.name} title=${Nd(r)} ?selected=${r.name === a}>${l("Scenario: {name}", { name: r.name })}</option>`)}
    </select>`;
  }
  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  async saveScenario(t) {
    const e = this.editor, n = this.sim;
    if (!(!e || !(n != null && n.session)))
      try {
        const i = await this.api.simScenario(n.session);
        if (this.editor !== e) return;
        e.setScenarios(pb(hs(e.model.plan), t, i.overrides)), this.closeDialog(), this.requestUpdate(), i.full ? this.notify(l("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name: t, n: i.overrides.length }), "error") : this.notify(l("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name: t, n: i.overrides.length }));
      } catch (i) {
        this.fail(i);
      }
  }
  deleteScenario(t) {
    const e = this.editor;
    e && (e.setScenarios(fb(hs(e.model.plan), t)), this.requestUpdate());
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const t = this.editor;
    if (!t) return "";
    const e = Object.entries(wa(t.model.plan)), n = e.length, i = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...e.map(([o, a]) => `${o}: ${Ng(a)}`)];
    return g`<button class=${n ? "on" : ""} title=${i.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${n ? ` (${n})` : ""}</button>`;
  }
  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  simNotes(t) {
    const e = t.stillMissing(), n = Object.entries(t.assumed), i = [l("Inputs not fed from Home Assistant:"), ...n.map(([o, a]) => `${o}: ${Fl(a)}`)].join(`
`);
    return g`${e.length ? g`<span class="chip warn" title=${l("Click an input to set its value")}>${dt("warning", 12)} ${l("No start value: {ids}", { ids: e.join(", ") })}</span>` : ""}
    ${n.length ? g`<span class="chip" title=${i}>${l("Assumed inputs: {n}", { n: n.length })}</span>` : ""}
    ${t.pastHistory && t.historyEnd !== null ? g`<span class="chip warn" title=${l("The recorded history ends at {time}: the inputs hold their last value since", { time: $a(t.historyEnd) })}>${l("History over")}</span>` : ""}`;
  }
  /** Block states at the start: fresh or taken over from the running plan (start from now only). */
  statesSelect() {
    const t = this.editor, e = !!t && this.simStart.from === "now" && this.planRunning(t), n = l("Block states (timers, counters, latches, ...) at the start: fresh, or where the running plan is now"), i = e && this.simStart.states === "live";
    return g`<select title=${e ? n : `${n}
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
    return g`<div class="sim-bar">
      ${e.playing ? g`<button title=${l("Pause")} ?disabled=${n} @click=${() => this.simControl({ action: "pause" })}>${dt("pause", 14)}</button>` : g`<button title=${l("Play")} ?disabled=${n} @click=${() => this.simControl({ action: "play" })}>${dt("play", 14)}</button>`}
      <button title=${l("Step: to the next timer or input change")} ?disabled=${n} @click=${() => this.simControl({ action: "step" })}>${dt("step", 14)}</button>
      <span class="sep"></span>
      ${jg.map(
      (i) => g`<button class=${e.speed === i ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: i })}
          @click=${() => this.simControl({ action: "speed", speed: i })}>${i}×</button>`
    )}
      <span class="sep"></span>
      ${Hg.map(
      (i) => g`<button title=${l("Jump ahead (clicks while a jump runs add up)")} ?disabled=${n || !Fg(e)} @click=${() => this.simControl({ action: "jump", seconds: i.s })}>${l(i.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${$a(e.now)}</span>
      <span class="muted">${t.elapsed()}</span>
      ${e.target !== null ? g`<span class="muted" title=${l("Simulated time still to run")}>${l("Running…")} ${Ug(e)}</span>` : ""}
      ${e.slow ? g`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${e.done && !e.error ? g`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${e.error ? g`<span class="chip warn" title=${ae(e.error)}>${dt("warning", 12)} ${l("Error")}</span>` : ""}
      ${((i) => i ? g`<span class="chip warn" title=${i.title}>${dt("warning", 12)} ${i.label}</span>` : "")(Vg(e))}
      ${this.simNotes(t)}
      ${e.overrides_full ? g`<span class="chip warn" title=${l("A scenario saved from this simulation misses the later hand changes")}>${l("Only the first 1000 hand changes recorded")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${l("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => this.dialog = { kind: "scenarios" }}>${l("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(i) => {
      const o = i.target.value;
      this.setSimStart(o === "history" && !this.simStart.at ? { from: o, at: Go(Date.now() / 1e3 - 86400) } : { from: o });
    }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history" ? g`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${Go(Date.now() / 1e3 - xs)} max=${Go(Date.now() / 1e3)} @change=${(i) => this.setSimStart({ at: i.target.value })} />` : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (i) => this.setSimStart({ scenario: i }))}
      <button title=${l("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${l("Restart")}</button>
      ${this.simStarting ? g`<span class="muted">${l("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${Gg(e)}>${l("Writes")}: ${t.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${dt("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(t = ((e) => (e = this.backtest) == null ? void 0 : e.range)() ?? "24 h") {
    var c;
    const n = this.editor;
    if (!n) return;
    this.live && this.stopLive(), this.closeRevision();
    const i = ((c = Hl.find((h) => h.id === t)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), a = this.backtest, r = { range: t, loading: !0, keys: (a == null ? void 0 : a.keys) ?? [], cursor: o, result: a == null ? void 0 : a.result };
    this.backtest = r, this.dialog = null;
    try {
      const h = n.model.plan, u = ta(h, this.btScenario), d = await this.api.replay({ plan: h, t0: o - i, t1: o, points: 1500, max_seconds: this.btLimit, ...u ? { scenario: u } : {} });
      if (this.backtest !== r || this.editor !== n) return;
      const p = r.keys.length ? r.keys.filter((v) => v in d.series) : yg(h, d);
      this.backtest = { ...r, loading: !1, result: d, keys: p, live: Ul(d, o) }, this.liveVersion++;
      const m = Wg(d);
      d.error ? this.notify(`${l("Backtest stopped with an error")}: ${ae(d.error)}`, "error") : d.truncated && d.t_end ? this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(d.t_end), s: this.btLimit }), "error") : m && this.notify(m, "error");
    } catch (h) {
      this.backtest === r && (this.backtest = { ...r, loading: !1 }), this.fail(h);
    }
  }
  setLimit(t) {
    this.btLimit = t, localStorage.setItem("yaac-btlimit", String(t));
  }
  setCursor(t) {
    const e = this.backtest;
    e != null && e.result && (this.backtest = { ...e, cursor: t, live: Ul(e.result, t) }, this.liveVersion++);
  }
  pickPort(t, e, n) {
    const i = this.backtest, o = this.editor;
    if (!(i != null && i.result) || !o) return;
    const a = bg(o.model.plan, t, e, n);
    if (!(a in i.result.series)) return this.notify(l("No values recorded for {key}", { key: a }), "error");
    if (!vd(i.result.series[a]) && !i.keys.includes(a))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: a }));
    this.backtest = { ...i, keys: vg(i.keys, a) };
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
    for (const [a, r] of Object.entries((e == null ? void 0 : e.assumed) ?? {})) n.push(`${a}: ${Fl(r)}`);
    const o = Object.keys((e == null ? void 0 : e.writes) ?? {}).map((a) => `${a}: ${$g(e, a)}`).join(" · ");
    return g`<div class="trend">
      <div class="trend-bar">
        ${Hl.map(
      (a) => g`<button class=${t.range === a.id ? "on" : ""} ?disabled=${t.loading} @click=${() => this.goBacktest(a.id)}>${a.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${t.loading} @click=${() => this.goBacktest()}>${dt("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${t.loading}
          @change=${(a) => this.setLimit(Number(a.target.value))}>
          ${bd.map((a) => g`<option value=${a} ?selected=${a === this.btLimit}>${l("max. {s} s", { s: a })}</option>`)}
        </select>
        ${this.signalButton()}
        ${this.scenarioSelect(this.btScenario, (a) => {
      this.btScenario = a, this.goBacktest();
    }, t.loading)}
        ${t.loading ? g`<span class="muted">${l("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${e ? g`<span class="muted" title=${l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${o || "–"}</span>` : ""}
        ${n.length ? g`<span class="chip warn" title=${n.join(`
`)}>${dt("warning", 12)} ${n.length}</span>` : ""}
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
    const i = this.blockTypes.find((d) => xn(d.id) === n.type);
    if (!i) return this.notify(l("Block type {id} not found", { id: n.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, a = new Set(e.model.plan.wires.filter((d) => d.to[0] === t).map((d) => d.to[1])), { plan: r, fed: c } = Cb(i, n, a), h = new on(r, new Map(this.editor.model.catalog));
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
      return { id: a.id, outputs: ((r = this.blockTypes.find((c) => xn(c.id) === a.type)) == null ? void 0 : r.outputs) ?? [] };
    }), o = lg(e, t.id, i);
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
    const i = this.editor;
    if (!(!i || !this.live))
      try {
        const a = this.sim;
        let r;
        if (a) {
          const h = await this.api.simSet(a.session, Jg((o = i.model.block(t)) == null ? void 0 : o.type, t, e, n));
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
  /** Blinds demo of a BLINDS block (``id``; null: the selected one, else the first of the plan). */
  openBlindsDemo(t) {
    const e = this.editor;
    if (!e || this.typeEdit) return;
    const n = ia(e.model.plan), i = n.find((a) => a.id === t) ?? n.find((a) => a.id === e.singleBlock) ?? n[0];
    if (!i) return this.notify(l("This plan has no BLINDS block"), "error");
    const o = this.plans.some((a) => a.id === e.model.plan.id) && !e.history.dirty;
    this.dialog = { kind: "blindsDemo", id: i.id, plan: structuredClone(e.model.plan), saved: o };
  }
  closeDialog() {
    var t;
    this.dialog = null, (t = this.canvas) == null || t.focus();
  }
  renderDialog() {
    var c, h, u, d, p, m, v, f, w;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "history")
      return g`<yaac-history-dialog .api=${this.api} .planId=${t.model.plan.id} .planName=${t.model.plan.name}
        .viewing=${((c = this.revView) == null ? void 0 : c.info.rev) ?? 0}
        @close=${() => this.closeDialog()}
        @show=${(y) => void this.showRevision(y.detail.rev)}
        @restore=${(y) => void this.restoreRevision(y.detail.rev)}></yaac-history-dialog>`;
    if (e.kind === "blindsDemo")
      return g`<yaac-blind-demo .api=${this.api} .plan=${e.plan} .blindsId=${e.id} .catalog=${t.model.catalog}
        .site=${Jc(this.hass)} ?saved=${e.saved} @close=${() => this.closeDialog()}></yaac-blind-demo>`;
    if (e.kind === "refRename")
      return g`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(y) => {
        const b = y.detail.map((x) => ({ plan_id: x.plan_id, block_id: x.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, b), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "signals")
      return g`<yaac-signal-dialog .inputs=${Ag(t.model.plan, t.model.catalog)} .signals=${wa(t.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(y) => this.applySignals(y.detail)}></yaac-signal-dialog>`;
    if (e.kind === "scenarios")
      return g`<yaac-scenario-dialog .scenarios=${hs(t.model.plan)} ?canSave=${!!((h = this.sim) != null && h.session) && !this.sim.ended}
        @close=${() => this.closeDialog()}
        @save=${(y) => void this.saveScenario(y.detail.name)}
        @delete=${(y) => this.deleteScenario(y.detail.name)}></yaac-scenario-dialog>`;
    if (e.kind === "plan")
      return g`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((y) => y.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((y) => y.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(y) => {
        const { sheetsOn: b, ...x } = y.detail;
        t.setPlanSettings(x), t.setSheetsOn(b), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const y = t.model.block(e.frame), b = ((y == null ? void 0 : y.comment) ?? "").split(/\r?\n/)[0].trim();
      return g`<yaac-type-dialog mode="area" .typeName=${b} .taken=${this.blockTypes.map((x) => x.id)}
        .problems=${(x) => uc(t.model, e.frame, x).problems}
        @close=${() => this.closeDialog()}
        @apply=${(x) => this.saveAreaAsType(e.frame, x.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const y = this.blockTypes.find((b) => b.id === e.id);
      return y ? g`<yaac-type-dialog mode="edit" .typeId=${y.id} .typeName=${y.name} .desc=${y.desc ?? ""}
        .usedBy=${[...(((u = y.used_by) == null ? void 0 : u.plans) ?? []).map((b) => this.planName(b)), ...((d = y.used_by) == null ? void 0 : d.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(b) => this.setTypeMeta(y.id, b.detail)}></yaac-type-dialog>` : "";
    }
    const n = t.model.block(e.id), i = n && Q(t.model.catalog, n);
    if (!n || !i) return "";
    const o = new Set(t.model.plan.wires.filter((y) => y.to[0] === n.id).map((y) => y.to[1])), a = {}, r = {};
    if (this.live) {
      for (const y of t.model.plan.wires.filter((b) => b.to[0] === n.id)) {
        const b = this.live.value(y.from[0], y.from[1]);
        typeof b == "number" && (a[y.to[1]] = b);
      }
      for (const y of Object.keys(i.outputs)) r[y] = this.live.value(n.id, y);
    }
    return g`<yaac-block-dialog .block=${n} .refNames=${i.category === "jump" ? Zf(t.model.plan) : op(t.refs)} .entry=${i} .wired=${o} .states=${((p = this.hass) == null ? void 0 : p.states) ?? {}} .baseUrl=${((v = (m = this.hass) == null ? void 0 : m.hassUrl) == null ? void 0 : v.call(m, "")) ?? ""} .liveInputs=${a} .liveOutputs=${r} .site=${Jc(this.hass)} .cfgSchema=${i.cfg ? (w = (f = t.model.catalog.get("CFG")) == null ? void 0 : f.schemas) == null ? void 0 : w[i.cfg] : void 0}
      .codePolicy=${this.codePolicy} .codeCheck=${(y) => this.api.codeCheck(y)}
      .idError=${this.live ? void 0 : (y) => Gh(t.model, n.id, y)}
      ?typeActions=${!this.live}
      ?typeSheet=${!!this.typeEdit && !this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: n.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(n.type.slice(En.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(y) => {
      var _;
      const b = String(n.params.name ?? ""), x = String(((_ = y.detail.params) == null ? void 0 : _.name) ?? b), k = x !== b ? np(t.refs, t.model.plan, n.id, b) : [];
      if (k.length) {
        this.dialog = { kind: "refRename", id: n.id, patch: y.detail, from: b, to: x, links: k };
        return;
      }
      const M = t.updateBlock(n.id, y.detail, [], y.detail.portMap);
      this.closeDialog(), M && this.live && this.tuneBlock(n.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav(t = !1) {
    const e = this.editor, n = e == null ? void 0 : e.model.plan.id, i = [...this.plans];
    if (e && !this.typeEdit && !i.some((m) => m.id === n) && i.push({ id: n, name: `${e.model.plan.name} (${l("new")})`, group: e.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen && !t)
      return g`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const o = !!this.live, a = !!this.navFilter.trim(), r = Bw(Qu(i), this.navFilter, te, (m) => (m.id === n ? e.model.plan.name : m.name) || m.id), c = (m) => !a || ps(m).includes(ps(this.navFilter.trim())), h = this.blockTypes.filter((m) => c(m.name || m.id)), u = this.deleted.filter((m) => c(m.name)), d = i.find((m) => m.id === this.dragPlan), p = (m) => ({
      kind: "plan",
      plan: m,
      current: m.id === n,
      saved: this.plans.some((v) => v.id === m.id),
      online: o
    });
    return g`<nav class="nav ${t ? "drawer" : ""}" @contextmenu=${(m) => this.openNavMenu(m, { kind: "empty" })}
        @click=${t ? this.drawerClick : null}>
      <div class="navhead"><span>${l("Plans")}</span>${t ? g`<button class="navbtn" title=${l("Close")} @click=${() => this.navDrawer = !1}>✕</button>` : g`<button class="navbtn" title=${l("Collapse navigator")} @click=${() => this.toggleNav()}>«</button>`}</div>
      <label class="navsearch">${dt("search", 14)}<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
        type="search" placeholder=${l("Search plans")} .value=${this.navFilter}
        @input=${(m) => this.navFilter = m.target.value}
        @keydown=${(m) => {
      m.key === "Escape" && this.navFilter && (m.stopPropagation(), this.navFilter = "");
    }} /></label>
      <div class="navtree" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp} @pointercancel=${this.navUp}
        @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${a && !r.tree.length && !h.length && !u.length ? g`<div class="navnone">${l("No plans found")}</div>` : ""}
      ${r.tree.map(
      (m) => {
        var v;
        return Hu(a, g`<details open class=${this.dropGroup === m.group ? "drop" : ""}
            @dragover=${(f) => {
          !d || qc(d, m.group) === null || (f.preventDefault(), f.dataTransfer.dropEffect = "move", this.dropGroup = m.group);
        }}
            @dragleave=${(f) => {
          !f.currentTarget.contains(f.relatedTarget) && this.dropGroup === m.group && (this.dropGroup = "");
        }}
            @drop=${(f) => {
          f.preventDefault(), this.dropOnGroup(m.group);
        }}>
          <summary @contextmenu=${(f) => this.openNavMenu(f, { kind: "group", group: m.group })}>${((v = this.renaming) == null ? void 0 : v.kind) === "group" && this.renaming.key === m.group ? this.renameInput(m.group, (f) => this.renameGroup(m.group, f)) : l(m.group)}</summary>
          ${m.plans.map((f) => {
          var M;
          const w = f.id === n, y = r.sheets.get(f.id), b = (w ? e.sheets : te(f)).filter((_) => !y || y.has(_.id)), x = (w ? e.model.plan.name : f.name) || f.id, k = ((M = this.renaming) == null ? void 0 : M.kind) === "plan" && this.renaming.key === f.id;
          return g`<div class="plan ${w ? "on" : ""} ${this.dragPlan === f.id ? "dragging" : ""}" title=${Ri(f) || l(ra[f.status] ?? f.status)}
                draggable=${k || t ? "false" : "true"}
                @dragstart=${(_) => {
            _.dataTransfer.setData("application/x-yaac-plan", f.id), _.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = f.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !w && !k && this.open(f.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: f.id }}
                @contextmenu=${(_) => this.openNavMenu(_, p(f))}>
                <span class="led ${f.status}"></span>${k ? this.renameInput(x, (_) => this.renamePlan(f.id, _)) : x}</div>
              ${b.length > 1 || w || y ? b.map(
            (_) => g`<div class="sheet ${w && e.sheet === _.id ? "on" : ""} ${Ue(_) ? "" : "off"}"
                      title=${Ue(_) ? _.name : `${_.name}: ${l("switched off, stopped")}`}
                      @contextmenu=${(N) => this.openNavMenu(N, w ? this.sheetTarget(e, _) : p(f))}
                      @click=${() => this.gotoSheet(f.id, _.id)}>${_.name}${Ue(_) ? "" : g`<span class="offb">${l("off")}</span>`}</div>`
          ) : ""}`;
        })}</details>`);
      }
    )}
      ${h.length ? g`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${h.map((m) => {
      var w, y;
      const v = ((w = this.typeEdit) == null ? void 0 : w.id) === m.id, f = ((y = m.used_by) == null ? void 0 : y.plans.length) ?? 0;
      return g`<div class="plan ${v ? "on" : ""}" title=${`${m.desc || m.id}
${f === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: f })}`}
                @click=${() => !v && this.openType(m.id)}
                @contextmenu=${(b) => this.openNavMenu(b, { kind: "type", type: m, current: v })}>
                <span class="led type"></span>${m.name || m.id}</div>`;
    })}</details>` : ""}
      ${u.length ? g`<details class="deleted">
            <summary>${l("Deleted plans")} (${u.length})</summary>
            ${u.map(
      (m) => g`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: m.rev, time: uo(m.archived) })}${m.by ? ` (${m.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(m)}><span class="led"></span>${m.name}</div>`
    )}</details>` : ""}
      ${d ? g`<div class="newgroup ${this.dropGroup === Ws ? "drop" : ""}"
            @dragover=${(m) => {
      m.preventDefault(), this.dropGroup = Ws;
    }}
            @dragleave=${() => this.dropGroup === Ws && (this.dropGroup = "")}
            @drop=${(m) => {
      m.preventDefault(), this.dropOnGroup(Ws);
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
    return g`<input class="ren" .value=${t} spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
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
    const n = Gc(e).length * 32 + 12, i = Math.max(4, Math.min(t.clientX, window.innerWidth - 204)), o = t.clientY + n > this.viewBottom() - 8 ? Math.max(8, t.clientY - n) : t.clientY;
    this.navCtx = { x: i, y: o, target: e };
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
        ${Gc(t.target).map(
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
      t === "new" ? this.newPlan(e.kind === "group" ? Ki(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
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
          return this.loadUnsaved(Uc(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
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
    const n = zw(this.plans, t, e), i = this.editor;
    try {
      for (const o of n) await this.setMeta(o, { group: Ki(e) });
      i && !this.plans.some((o) => o.id === i.model.plan.id) && yo(i.model.plan) === t && i.setPlanSettings({ group: Ki(e) }), await this.refresh();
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
    if (t === Ws) {
      const r = (a = prompt(l("Name of the new group"))) == null ? void 0 : a.trim();
      if (!r) return;
      t = r;
    }
    const i = qc(n, t);
    if (i !== null)
      try {
        await this.setMeta(e, { group: i }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: n.name || e, group: l(i || Ve) }));
      } catch (r) {
        this.fail(r);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? kw(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, n = t.model.plan.id, i = this.logSeen[n] ?? 0, o = Sw(e, i), a = Mw(o ? e.filter((h) => h.entry.timestamp > i) : e), r = o ? a === "ERROR" || a === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
    return g`<button class="logbtn ${r}" title=${l("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${dt(o ? "warning" : "list")}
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
    const t = this.evFilter, e = this.tail.entries, { plans: n, entities: i } = Ow(e), o = new Map(this.plans.map((d) => [d.id, d.name || d.id])), a = (d) => o.get(d) ?? d, r = Aw(e, t), c = 300, h = (d) => this.evFilter = { ...t, ...d }, u = (d) => d.target.value;
    return g`<div class="evfilter">
        <select title=${l("Plan")} @change=${(d) => h({ plan: u(d) })}>
          <option value="" ?selected=${!t.plan}>${l("All plans")}</option>
          ${n.map((d) => g`<option value=${d} ?selected=${t.plan === d}>${a(d)}</option>`)}
        </select>
        <select title=${l("Entity")} @change=${(d) => h({ entity: u(d) })}>
          <option value="" ?selected=${!t.entity}>${l("All entities")}</option>
          ${i.map((d) => g`<option value=${d} ?selected=${t.entity === d}>${d}</option>`)}
        </select>
        <select title=${l("Kind")} @change=${(d) => h({ kinds: u(d) ? [u(d)] : [] })}>
          <option value="" ?selected=${!t.kinds.length}>${l("All kinds")}</option>
          ${_w.map((d) => g`<option value=${d} ?selected=${t.kinds[0] === d}>${Wc(d)}</option>`)}
        </select>
      </div>
      ${r.slice(0, c).map((d) => this.renderEvent(d, a))}
      ${r.length > c ? g`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: r.length - c })}</div>` : ""}
      <div class="hint">${e.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const n = Pw(t), i = Kc(t);
    return g`<div class="logitem ${n}" title=${i != null && i.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${n}">${Wc(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? g`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${Nw(t)}${t.trigger ? g`<span class="trg"> ← ${Cw(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const n = (i) => {
      const o = [];
      let a = Gd(i.entry).trim();
      for (; ; ) {
        let r = -1, c = "";
        for (const h of i.entities) {
          const u = a.indexOf(h);
          u >= 0 && (r < 0 || u < r) && ([r, c] = [u, h]);
        }
        if (r < 0) break;
        o.push(a.slice(0, r), g`<mark>${c}</mark>`), a = a.slice(r + c.length);
      }
      return o.push(a), o;
    };
    return g`${t.map(
      (i) => g`<div class="logitem ${i.entry.timestamp > e ? "new" : ""}" title=${l("Click to select the block")}
          @click=${() => this.showLogBlocks(i)}>
          <div class="meta"><span class="lvl ${i.entry.level.toUpperCase()}">${i.entry.level}</span>
            <span>${this.when(i.entry.timestamp)}</span>${(i.entry.count ?? 1) > 1 ? g`<span>${l("{n}×", { n: i.entry.count ?? 1 })}</span>` : ""}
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
    const e = Kc(t);
    if (!e || !this.plans.some((r) => r.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const n = this.editor, i = e.block && (n == null ? void 0 : n.model.plan.id) === e.plan ? n.model.block(e.block) : void 0;
    !n || !i || (n.setSheet(Dt(n.model.plan, i)), n.selection.set([i.id]), (a = this.canvas) == null || a.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((n) => n.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, n = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !n) return;
    const i = Dt(e.model.plan, n);
    e.setSheet(i), e.selection.set(t.blocks.filter((a) => {
      const r = e.model.block(a);
      return !!r && Dt(e.model.plan, r) === i;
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
    for (const a of t.model.plan.blocks) n.set(Dt(t.model.plan, a), (n.get(Dt(t.model.plan, a)) ?? 0) + 1);
    const i = !e && !this.starting, o = t === this.editor;
    return g`<div class="tabs" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp}
        @pointercancel=${this.navUp} @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${t.sheets.map((a, r) => {
      const c = Zu(t.model.plan, a.id, t.sheet === a.id, i), h = i ? l("Click: show · double-click: rename · right-click: menu") : a.name;
      return g`<div class="tab ${t.sheet === a.id ? "on" : ""} ${this.dropSheet === a.id ? "drop" : ""} ${Ue(a) ? "" : "off"}"
          title=${Ue(a) ? h : `${h}
${l("Switched off: the blocks do not run")}`}
          @click=${() => {
        t.setSheet(a.id), this.fitSoon();
      }}
          @contextmenu=${(u) => o && this.openNavMenu(u, this.sheetTarget(t, a))}
          @dblclick=${() => i && this.renameSheet(t, a.id)}>
          ${a.name}${Ue(a) ? "" : g`<span class="offb">${l("off")}</span>`}<span class="n">${n.get(a.id) ?? 0}</span>
          ${c.move ? g`<span class="tb" title=${l("Move left")} @click=${(u) => this.sheetOp(u, () => r > 0 && t.moveSheet(a.id, -1))}>‹</span>
                <span class="tb" title=${l("Move right")} @click=${(u) => this.sheetOp(u, () => t.moveSheet(a.id, 1))}>›</span>` : ""}
          ${c.remove ? g`<span class="tb del" title=${l("Delete empty sheet")} @click=${(u) => this.sheetOp(u, () => {
        const d = t.removeSheet(a.id);
        d && this.notify(d, "error");
      })}>×</span>` : ""}</div>`;
    })}
      ${i ? g`<button title=${l("Add sheet")} @click=${() => {
      t.addSheet(), this.requestUpdate();
    }}>+</button>` : ""}
      ${i && t.selection.size && t.sheets.length > 1 ? g`<select title=${l("Move selection to another sheet")} @change=${(a) => {
      const r = a.target.value;
      a.target.value = "";
      const c = r ? t.crossingCount(r) : 0;
      if (c && !confirm(l("{n} wire(s) would connect sheets. Replace them with jump marks?", { n: c }))) return;
      const h = r && t.moveSelectionToSheet(r, c > 0);
      h && this.notify(h, "error"), this.requestUpdate();
    }}>
            <option value="">${l("Move selection to …")}</option>
            ${t.sheets.filter((a) => a.id !== t.sheet).map((a) => g`<option value=${a.id}>${a.name}</option>`)}
          </select>` : ""}
      ${this.renderLoad(t)}
    </div>`;
  }
  /** Compute load of the open plan and of all plans, right-aligned in the tab bar. */
  renderLoad(t) {
    var r;
    const e = t.model.plan.id, n = t === this.editor && !this.typeEdit && !this.backtest && !this.revView && !this.sim, i = ((r = this.live) == null ? void 0 : r.load) ?? null, o = this.loadPoller.report, a = Ev(o, e, n, i);
    return !a || !o ? "" : g`<span class="loadbar ${a.level}" title=${Av(o, e, n, i)}>
      ${a.plan === null ? "" : g`<span class="lp"><span class="lbl">${l("Plan")}</span> ${a.plan}</span>`}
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
      empty: !n.blocks.some((i) => Dt(n, i) === e.id),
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
    return !e || Ue(e) ? "" : g`<div class="crumbs sheetoff" role="status">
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
    if (!(t instanceof gs)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : t.code === "empty_plan" ? l("Not saved: the plan has no blocks but the stored plan has. Nothing was overwritten.") : t.errors.length && t.message !== t.errors.join("; ") ? `${ae(t.message)}: ${t.errors.map(ae).join("; ")}` : t.errors.length === 1 ? ae(t.errors[0]) : ae(t.message);
    this.notify(e, "error");
  }
  render() {
    var m, v, f, w, y, b, x;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, n = this.plans.find((k) => k.id === e), i = (n == null ? void 0 : n.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, a = ((m = this.live) == null ? void 0 : m.forces.size) ?? 0, r = [...(((v = this.live) == null ? void 0 : v.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([k, M]) => `${k} = ${M}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun", h = this.layout.size === "phone", u = this.layout.size !== "full", d = this.layout.drawers, p = g`<button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!t || !!this.revView} @click=${() => this.save()}>
          ${dt("save")}<span class="label">${l("Save")}</span>${t != null && t.history.dirty ? g`<span class="dirty"></span>` : ""}
        </button>`;
    return g`
      <div class="toolbar">
        ${this.renderMenuButton()}
        ${d ? g`<button class="navtoggle ${this.navDrawer ? "on" : ""}" title=${l("Plans")} @click=${() => {
      this.libDrawer = !1, this.navDrawer = !this.navDrawer;
    }}>${dt("list", 20)}</button>` : ""}
        <div class="brand"><span class="logo">${dt("logo", 18)}</span><span>YAAC<span class="version">${Hw}</span></span></div>
        <div class="select">
          <select title=${l("Choose plan")} @change=${(k) => this.open(k.target.value)}>
            ${this.plans.map(
      (k) => g`<option value=${k.id} ?selected=${k.id === e}>${(k.id === e ? t.model.plan.name : k.name) || k.id}</option>`
    )}
            ${t && !n ? g`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        ${u ? g`<button class="more ${this.toolMenu ? "on" : ""}" title=${l("More")} @click=${(k) => this.openToolMenu(k)}>${dt("more", 20)}</button>` : g`<div class="group">
          <button title=${l("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${dt("file")}<span class="label">${l("New")}</span></button>
          <button title=${l("Duplicate")} ?disabled=${!t || o || !!this.typeEdit} @click=${() => this.duplicate()}>${dt("copy")}</button>
          <button title=${l("Export as JSON")} ?disabled=${!t || !!this.typeEdit} @click=${() => this.exportCurrent()}>${dt("download")}</button>
          <button title=${l("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${dt("upload")}</button>
          <button title=${this.typeEdit ? l("Delete block type") : l("Delete plan")} ?disabled=${!t || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${dt("trash")}</button>
          <button title=${this.typeEdit ? l("Block type settings") : l("Plan settings")} ?disabled=${!t || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${dt("gear")}</button>
          <button title=${l("Versions")} ?disabled=${!n || !!this.typeEdit} @click=${() => this.dialog = { kind: "history" }}>${dt("history")}</button>
        </div>
        <div class="group">
          <button title=${l("Undo (Ctrl+Z)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canUndoMove) : !(t != null && t.history.canUndo)}
            @click=${() => this.undoRedo(!1)}>${dt("undo")}</button>
          <button title=${l("Redo (Ctrl+Y)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canRedoMove) : !(t != null && t.history.canRedo)}
            @click=${() => this.undoRedo(!0)}>${dt("redo")}</button>
          <button title=${l("Properties (double-click, Enter)")} ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${dt("sliders")}</button>
          <button title=${l("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !t}
            @click=${() => this.arrange()}>${dt("layout")}<span class="label">${l("Arrange")}</span></button>
          <button title=${l("Save selection as snippet")} ?disabled=${o || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${dt("snippet")}</button>
          ${t && !this.typeEdit && ia(t.model.plan).length ? g`<button title=${l("Blinds demo: a simulated day of the blind automation")} ?disabled=${o}
                @click=${() => this.openBlindsDemo(null)}>${dt("sun")}<span class="label">${l("Blinds demo")}</span></button>` : ""}
          <button title=${l("Delete selection (Del)")} ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${dt("trash")}
          </button>
        </div>`}
        ${h ? g`${p}<span class="break"></span>` : ""}
        <div class="mode">
          <button class=${o ? "" : "on"} title=${l("Edit")} ?disabled=${!t} @click=${() => {
      this.closeRevision(), this.stopLive();
    }}>
            ${dt("edit")}<span class="label">Edit</span></button>
          <button class="${this.backtest ? "on backtest" : ""}" ?disabled=${!t || !!this.typeEdit}
            title=${l("Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them")}
            @click=${() => this.backtest ? void 0 : this.goBacktest()}>${dt("chart")}<span class="label">${l("Backtest")}</span></button>
          <button class="${this.sim ? "on sim" : ""}" ?disabled=${!t || !!this.typeEdit || this.simStarting}
            title=${l("Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)")}
            @click=${() => this.goSim()}>${dt("flask")}<span class="label">${this.simStarting ? l("Starting…") : l("Simulation")}</span><span class="beta" title=${l("Beta: still being tested, may change")}>${l("BETA")}</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" ?disabled=${!t || !n}
            title=${n ? l("Online: live values, click an output to force it, drag blocks to move them") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => this.goOnline()}>${dt("play")}<span class="label">Online</span></button>
        </div>
        ${n && !this.typeEdit ? g`<button title=${n.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${n.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${a ? g`<span class="chip forces" title="${r}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${a === 1 ? l("1 force active") : l("{n} forces active", { n: a })}</span>` : ""}
        ${t ? g`${this.typeEdit ? g`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((f = this.typeEdit.used_by) == null ? void 0 : f.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((w = this.typeEdit.used_by) == null ? void 0 : w.plans.length) ?? 0 })}</span>` : g`<span class="chip status ${i}" title=${Ri(n)}
                    @click=${() => h && this.notify(`${l(ra[i] ?? i)}${Ri(n) ? ` – ${Ri(n)}` : ""}`)}><span class="led"></span><span class="txt">${l(ra[i] ?? i)}</span></span>`}
              ${this.codePolicy && !this.codePolicy.code && fl(t.model.plan.blocks).length ? g`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        ${this.lockable && !this.backtest && !this.revView ? g`<button class="lock ${this.locked ? "on" : ""}" title=${this.locked ? l("Unlock editing") : l("Lock editing (view only)")}
              @click=${() => this.toggleLock()}>${dt(this.locked ? "lock" : "unlock", 20)}</button>` : ""}
        ${d && !o ? g`<button class="libtoggle ${this.libDrawer ? "on" : ""}" title=${l("Blocks")} @click=${() => {
      this.navDrawer = !1, this.libDrawer = !this.libDrawer;
    }}>${dt("blocks", 20)}</button>` : ""}
        ${u ? "" : g`<button title=${l(Xc[this.themeMode])} @click=${() => this.toggleTheme()}>${dt(c)}</button>
          <span class="divider"></span>`}
        ${h ? "" : p}
      </div>
      <div class="main ${this.sim ? "sim" : this.live ? "online" : this.backtest ? "backtest" : ""}" @yaac-port-pick=${(k) => this.pickPort(k.detail.id, k.detail.port, k.detail.dir)} @yaac-force=${(k) => this.setForce(k.detail.id, k.detail.port, k.detail.value)}
        @yaac-blinds-demo=${(k) => this.openBlindsDemo(k.detail.id)}
        @yaac-arrange=${() => this.arrange()}
        @yaac-untangle=${() => this.untangle()}
        @yaac-ref-jump=${(k) => this.jumpRef(k.detail.id, k.detail.x, k.detail.y)}
        @yaac-tune=${(k) => this.tuneBlock(k.detail.id)}
        @yaac-hand=${(k) => this.setHand(k.detail.id, k.detail.port, k.detail.change)} @yaac-edit-block=${(k) => this.editBlock(k.detail.id)}
        @keydown=${(k) => {
      (k.ctrlKey || k.metaKey) && k.key.toLowerCase() === "s" && !this.revView && (k.preventDefault(), this.save()), k.key === "Escape" && this.drill.length ? this.drill = this.drill.slice(0, -1) : k.key === "Escape" && this.revView && this.closeRevision();
    }}
        @yaac-drill=${(k) => this.drillInto(k.detail.id)}>
        ${d ? "" : this.renderNav()}
        ${o || d && !this.libDrawer ? "" : g`<yaac-library class=${d ? "drawer" : ""} .drawer=${d} .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-drawer-close=${() => this.libDrawer = !1}
          @yaac-block-insert=${(k) => {
      var M;
      this.libDrawer = !1, (M = this.canvas) == null || M.insertAtCenter(k.detail.type);
    }}
          @yaac-snippet-insert=${(k) => {
      this.libDrawer = !1, this.insertSnippet(k.detail.id);
    }}
          @yaac-snippet-delete=${(k) => this.deleteSnippet(k.detail.id)}
          @yaac-type-open=${(k) => this.openType(k.detail.id)}></yaac-library>`}
        <div class="sab-probe" aria-hidden="true"></div>
        <div class="work">
          ${this.renderLog()}
          ${this.renderCrumbs()}${this.renderRevBar()}${this.renderSheetOff()}
          <yaac-canvas .editor=${((y = this.revView) == null ? void 0 : y.editor) ?? ((b = this.drill.at(-1)) == null ? void 0 : b.editor) ?? t} .live=${this.backtest ? this.backtest.live : this.drillLive()} .liveVersion=${this.liveVersion}
            .readonly=${this.drill.length > 0 || !!this.backtest || !!this.revView} .pick=${!!this.backtest}
            .locked=${this.lockable && this.locked && !o} .sim=${!!this.sim} .movable=${this.movable} .fed=${((x = this.drill.at(-1)) == null ? void 0 : x.fed) ?? Fw}
            @yaac-snippet-inserted=${(k) => this.snippetInserted(k.detail.name, k.detail.ids)}></yaac-canvas>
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
Br.styles = [
  jw,
  Ht`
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
let rt = Br;
ct([
  F({ attribute: !1 })
], rt.prototype, "hass");
ct([
  F({ type: Boolean, reflect: !0 })
], rt.prototype, "narrow");
ct([
  F({ attribute: !1 })
], rt.prototype, "api");
ct([
  L()
], rt.prototype, "catalog");
ct([
  L()
], rt.prototype, "codePolicy");
ct([
  L()
], rt.prototype, "plans");
ct([
  L()
], rt.prototype, "editor");
ct([
  L()
], rt.prototype, "message");
ct([
  L()
], rt.prototype, "messageKind");
ct([
  L()
], rt.prototype, "dialog");
ct([
  L()
], rt.prototype, "revView");
ct([
  L()
], rt.prototype, "deleted");
ct([
  F({ attribute: !1 })
], rt.prototype, "themeMode");
ct([
  L()
], rt.prototype, "live");
ct([
  L()
], rt.prototype, "liveVersion");
ct([
  L()
], rt.prototype, "backtest");
ct([
  L()
], rt.prototype, "sim");
ct([
  L()
], rt.prototype, "simStart");
ct([
  L()
], rt.prototype, "starting");
ct([
  L()
], rt.prototype, "btLimit");
ct([
  L()
], rt.prototype, "btScenario");
ct([
  L()
], rt.prototype, "navOpen");
ct([
  L()
], rt.prototype, "layout");
ct([
  L()
], rt.prototype, "navDrawer");
ct([
  L()
], rt.prototype, "navFilter");
ct([
  L()
], rt.prototype, "libDrawer");
ct([
  L()
], rt.prototype, "toolMenu");
ct([
  L()
], rt.prototype, "locked");
ct([
  L()
], rt.prototype, "dropSheet");
ct([
  L()
], rt.prototype, "navCtx");
ct([
  L()
], rt.prototype, "refCtx");
ct([
  L()
], rt.prototype, "renaming");
ct([
  L()
], rt.prototype, "dragPlan");
ct([
  L()
], rt.prototype, "haLog");
ct([
  L()
], rt.prototype, "logOpen");
ct([
  L()
], rt.prototype, "logTab");
ct([
  L()
], rt.prototype, "evFilter");
ct([
  L()
], rt.prototype, "evVersion");
ct([
  L()
], rt.prototype, "logSeen");
ct([
  L()
], rt.prototype, "dropGroup");
ct([
  L()
], rt.prototype, "snippets");
ct([
  L()
], rt.prototype, "typeEdit");
ct([
  L()
], rt.prototype, "drill");
ct([
  Vu("yaac-canvas")
], rt.prototype, "canvas");
It("yaac-panel", rt);
export {
  rt as YaacPanel
};
