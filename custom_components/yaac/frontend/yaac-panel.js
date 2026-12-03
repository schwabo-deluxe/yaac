function zt(s, t, e = customElements) {
  return e.get(s) ? !1 : (e.define(s, t), !0);
}
const Sa = "yaac-undo:", nh = 720 * 3600 * 1e3, sh = 6e5, ih = 20, oh = /* @__PURE__ */ new Set(["blocks", "wires", "rev", "enabled"]), di = (s) => `${s.from[0]}.${s.from[1]}>${s.to[0]}.${s.to[1]}`;
function Es(s) {
  return Array.isArray(s) ? `[${s.map(Es).join(",")}]` : s && typeof s == "object" ? `{${Object.keys(s).filter((t) => s[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${Es(s[t])}`).join(",")}}` : JSON.stringify(s);
}
function ah(s) {
  let t = 3735928559, e = 1103547991;
  for (let n = 0; n < s.length; n++) {
    const i = s.charCodeAt(n);
    t = Math.imul(t ^ i, 2654435761), e = Math.imul(e ^ i, 1597334677);
  }
  return t = Math.imul(t ^ t >>> 16, 2246822507) ^ Math.imul(e ^ e >>> 13, 3266489909), e = Math.imul(e ^ e >>> 16, 2246822507) ^ Math.imul(t ^ t >>> 13, 3266489909), (e >>> 0).toString(36) + (t >>> 0).toString(36);
}
function uo(s) {
  return Object.fromEntries(Object.entries(s).filter(([t]) => !oh.has(t)));
}
function yl(s) {
  const t = Object.fromEntries(s.blocks.map((n) => [n.id, n])), e = Object.fromEntries(s.wires.map((n) => [di(n), n]));
  return ah(Es({ f: uo(s), b: t, w: e }));
}
function Di(s, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(s), ...Object.keys(t)])) {
    const i = s[n] === void 0 ? null : s[n], o = t[n] === void 0 ? null : t[n];
    Es(i) !== Es(o) && (e[n] = [structuredClone(i), structuredClone(o)]);
  }
  return Object.keys(e).length ? e : void 0;
}
function rh(s, t) {
  const e = {}, n = Di(Object.fromEntries(s.blocks.map((a) => [a.id, a])), Object.fromEntries(t.blocks.map((a) => [a.id, a]))), i = Di(Object.fromEntries(s.wires.map((a) => [di(a), a])), Object.fromEntries(t.wires.map((a) => [di(a), a]))), o = Di(uo(s), uo(t));
  return n && (e.b = n), i && (e.w = i), o && (e.f = o), e;
}
function Ma(s, t, e) {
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
  n(s.blocks, (o) => o.id, t.b), n(s.wires, di, t.w);
  const i = s;
  for (const [o, a] of Object.entries(t.f ?? {})) {
    const r = a[e];
    r === null ? delete i[o] : i[o] = structuredClone(r);
  }
}
class lh {
  constructor(t) {
    this.step = t, this.label = t.label;
  }
  do(t) {
    Ma(t.plan, this.step.d, 1);
  }
  undo(t) {
    Ma(t.plan, this.step.d, 0);
  }
}
class ch {
  constructor(t, e) {
    this.planId = t, this.storage = e;
  }
  get key() {
    return Sa + this.planId;
  }
  /** Steps that lead to ``plan`` (empty if the plan changed elsewhere). */
  load(t) {
    let e;
    try {
      e = JSON.parse(this.storage.getItem(this.key) ?? "null") ?? { steps: [] };
    } catch {
      return [];
    }
    let n = e.steps.map((i) => i.h).lastIndexOf(yl(t)) + 1;
    return !n && e.saved && e.saved.rev === t.rev && (n = e.saved.n), e.steps.slice(0, n);
  }
  /** Store ``steps``; ``saved`` = rev and step count at the last save. */
  save(t, e) {
    const n = Date.now();
    let i = t.filter((r) => n - r.t < nh).slice(-200), o = t.length - i.length;
    const a = () => {
      const r = e && e.n - o > 0 ? { ...e, n: e.n - o } : void 0;
      return JSON.stringify({ steps: i, saved: r });
    };
    for (; i.length && a().length > sh; ) {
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
  prune(t = ih) {
    var n;
    const e = [];
    for (let i = 0; i < this.storage.length; i++) {
      const o = this.storage.key(i);
      if (!(!(o != null && o.startsWith(Sa)) || o === this.key))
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
const hh = {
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
  "DATA with named values (e.g. from a Bundle block), drawn in its own colour": "DATA mit benannten Werten (z. B. von einem Bündeln-Block), in eigener Farbe gezeichnet"
};
let Ze = "en";
function dh(s) {
  const t = s != null && s.toLowerCase().startsWith("de") ? "de" : "en", e = t !== Ze;
  return Ze = t, e;
}
function Ea() {
  return Ze;
}
function l(s, t) {
  const e = Ze === "de" ? hh[s] ?? s : s;
  return t ? e.replace(/\{(\w+)\}/g, (n, i) => i in t ? String(t[i]) : n) : e;
}
function ph() {
  return Ze === "de" ? "de-DE" : "en-US";
}
function uh(s) {
  const t = {};
  for (const e of Object.values(s.i18n ?? {}))
    for (const [n, i] of Object.entries(e.params ?? {})) {
      const o = s.blocks.find((a) => a.id === n);
      if (o)
        for (const a of Object.keys(i)) (t[n] ?? (t[n] = {}))[a] = o.params[a];
    }
  return t;
}
function Ii(s, t = Ze) {
  return s.map((e) => {
    if (!e.i18n) return e;
    const n = e.i18n.en ?? {
      name: e.name,
      desc: e.desc,
      comments: Object.fromEntries(e.blocks.filter((h) => h.comment).map((h) => [h.id, h.comment])),
      expose: Object.fromEntries(
        e.blocks.filter((h) => h.expose && Object.keys(h.expose).length).map((h) => [h.id, Object.values(h.expose)[0].name ?? ""])
      ),
      params: uh(e)
    }, i = t === "en" ? void 0 : e.i18n[t], o = { ...n.comments, ...(i == null ? void 0 : i.comments) ?? {} }, a = { ...n.expose, ...(i == null ? void 0 : i.expose) ?? {} }, r = (h) => {
      var d, u;
      const p = { ...(d = n.params) == null ? void 0 : d[h.id], ...(u = i == null ? void 0 : i.params) == null ? void 0 : u[h.id] };
      return Object.keys(p).length ? { ...h, params: { ...h.params, ...p } } : h;
    }, c = (h) => {
      if (!h.expose || !a[h.id]) return h;
      const p = Object.fromEntries(Object.entries(h.expose).map(([d, u]) => [d, { ...u, name: a[h.id] }]));
      return { ...h, expose: p };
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
function Aa(s, t = Ze) {
  return s.map((e) => {
    var o, a;
    const n = ((o = e.i18n) == null ? void 0 : o.en) ?? { title: e.title, desc: e.desc, port_desc: e.port_desc }, i = t === "en" || (a = e.i18n) == null ? void 0 : a[t];
    return {
      ...e,
      title: (i == null ? void 0 : i.title) || n.title,
      desc: (i == null ? void 0 : i.desc) || n.desc,
      port_desc: { ...n.port_desc, ...(i == null ? void 0 : i.port_desc) ?? {} },
      i18n: { ...e.i18n, en: n },
      ...e.schemas ? { schemas: fh(e.schemas, t) } : {}
    };
  });
}
function fh(s, t) {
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
const mh = [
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
function qt(s) {
  if (Ze === "en") return s;
  for (const [t, e] of mh) {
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
const ni = globalThis, To = ni.ShadowRoot && (ni.ShadyCSS === void 0 || ni.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Po = Symbol(), _a = /* @__PURE__ */ new WeakMap();
let vl = class {
  constructor(t, e, n) {
    if (this._$cssResult$ = !0, n !== Po) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (To && t === void 0) {
      const n = e !== void 0 && e.length === 1;
      n && (t = _a.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), n && _a.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const gh = (s) => new vl(typeof s == "string" ? s : s + "", void 0, Po), It = (s, ...t) => {
  const e = s.length === 1 ? s[0] : t.reduce((n, i, o) => n + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + s[o + 1], s[0]);
  return new vl(e, s, Po);
}, yh = (s, t) => {
  if (To) s.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const n = document.createElement("style"), i = ni.litNonce;
    i !== void 0 && n.setAttribute("nonce", i), n.textContent = e.cssText, s.appendChild(n);
  }
}, Oa = To ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const n of t.cssRules) e += n.cssText;
  return gh(e);
})(s) : s;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: vh, defineProperty: bh, getOwnPropertyDescriptor: xh, getOwnPropertyNames: wh, getOwnPropertySymbols: $h, getPrototypeOf: kh } = Object, qe = globalThis, Ca = qe.trustedTypes, Sh = Ca ? Ca.emptyScript : "", Li = qe.reactiveElementPolyfillSupport, ks = (s, t) => s, pi = { toAttribute(s, t) {
  switch (t) {
    case Boolean:
      s = s ? Sh : null;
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
} }, zo = (s, t) => !vh(s, t), Ta = { attribute: !0, type: String, converter: pi, reflect: !1, useDefault: !1, hasChanged: zo };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), qe.litPropertyMetadata ?? (qe.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let Ln = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = Ta) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const n = Symbol(), i = this.getPropertyDescriptor(t, n, e);
      i !== void 0 && bh(this.prototype, t, i);
    }
  }
  static getPropertyDescriptor(t, e, n) {
    const { get: i, set: o } = xh(this.prototype, t) ?? { get() {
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
    return this.elementProperties.get(t) ?? Ta;
  }
  static _$Ei() {
    if (this.hasOwnProperty(ks("elementProperties"))) return;
    const t = kh(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(ks("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ks("properties"))) {
      const e = this.properties, n = [...wh(e), ...$h(e)];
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
      for (const i of n) e.unshift(Oa(i));
    } else t !== void 0 && e.push(Oa(t));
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
    return yh(t, this.constructor.elementStyles), t;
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
      const a = (((o = n.converter) == null ? void 0 : o.toAttribute) !== void 0 ? n.converter : pi).toAttribute(e, n.type);
      this._$Em = t, a == null ? this.removeAttribute(i) : this.setAttribute(i, a), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, a;
    const n = this.constructor, i = n._$Eh.get(t);
    if (i !== void 0 && this._$Em !== i) {
      const r = n.getPropertyOptions(i), c = typeof r.converter == "function" ? { fromAttribute: r.converter } : ((o = r.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? r.converter : pi;
      this._$Em = i;
      const h = c.fromAttribute(e, r.type);
      this[i] = h ?? ((a = this._$Ej) == null ? void 0 : a.get(i)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(t, e, n, i = !1, o) {
    var a;
    if (t !== void 0) {
      const r = this.constructor;
      if (i === !1 && (o = this[t]), n ?? (n = r.getPropertyOptions(t)), !((n.hasChanged ?? zo)(o, e) || n.useDefault && n.reflect && o === ((a = this._$Ej) == null ? void 0 : a.get(t)) && !this.hasAttribute(r._$Eu(t, n)))) return;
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
Ln.elementStyles = [], Ln.shadowRootOptions = { mode: "open" }, Ln[ks("elementProperties")] = /* @__PURE__ */ new Map(), Ln[ks("finalized")] = /* @__PURE__ */ new Map(), Li == null || Li({ ReactiveElement: Ln }), (qe.reactiveElementVersions ?? (qe.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ss = globalThis, Pa = (s) => s, ui = Ss.trustedTypes, za = ui ? ui.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, bl = "$lit$", Fe = `lit$${Math.random().toFixed(9).slice(2)}$`, xl = "?" + Fe, Mh = `<${xl}>`, Sn = document, As = () => Sn.createComment(""), _s = (s) => s === null || typeof s != "object" && typeof s != "function", No = Array.isArray, Eh = (s) => No(s) || typeof (s == null ? void 0 : s[Symbol.iterator]) == "function", ji = `[ 	
\f\r]`, ps = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Na = /-->/g, Ba = />/g, cn = RegExp(`>|${ji}(?:([^\\s"'>=/]+)(${ji}*=${ji}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ra = /'/g, Da = /"/g, wl = /^(?:script|style|textarea|title)$/i, $l = (s) => (t, ...e) => ({ _$litType$: s, strings: t, values: e }), y = $l(1), I = $l(2), Oe = Symbol.for("lit-noChange"), z = Symbol.for("lit-nothing"), Ia = /* @__PURE__ */ new WeakMap(), mn = Sn.createTreeWalker(Sn, 129);
function kl(s, t) {
  if (!No(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return za !== void 0 ? za.createHTML(t) : t;
}
const Ah = (s, t) => {
  const e = s.length - 1, n = [];
  let i, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", a = ps;
  for (let r = 0; r < e; r++) {
    const c = s[r];
    let h, p, d = -1, u = 0;
    for (; u < c.length && (a.lastIndex = u, p = a.exec(c), p !== null); ) u = a.lastIndex, a === ps ? p[1] === "!--" ? a = Na : p[1] !== void 0 ? a = Ba : p[2] !== void 0 ? (wl.test(p[2]) && (i = RegExp("</" + p[2], "g")), a = cn) : p[3] !== void 0 && (a = cn) : a === cn ? p[0] === ">" ? (a = i ?? ps, d = -1) : p[1] === void 0 ? d = -2 : (d = a.lastIndex - p[2].length, h = p[1], a = p[3] === void 0 ? cn : p[3] === '"' ? Da : Ra) : a === Da || a === Ra ? a = cn : a === Na || a === Ba ? a = ps : (a = cn, i = void 0);
    const m = a === cn && s[r + 1].startsWith("/>") ? " " : "";
    o += a === ps ? c + Mh : d >= 0 ? (n.push(h), c.slice(0, d) + bl + c.slice(d) + Fe + m) : c + Fe + (d === -2 ? r : m);
  }
  return [kl(s, o + (s[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), n];
};
class Os {
  constructor({ strings: t, _$litType$: e }, n) {
    let i;
    this.parts = [];
    let o = 0, a = 0;
    const r = t.length - 1, c = this.parts, [h, p] = Ah(t, e);
    if (this.el = Os.createElement(h, n), mn.currentNode = this.el.content, e === 2 || e === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (i = mn.nextNode()) !== null && c.length < r; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const d of i.getAttributeNames()) if (d.endsWith(bl)) {
          const u = p[a++], m = i.getAttribute(d).split(Fe), b = /([.?@])?(.*)/.exec(u);
          c.push({ type: 1, index: o, name: b[2], strings: m, ctor: b[1] === "." ? Oh : b[1] === "?" ? Ch : b[1] === "@" ? Th : Ai }), i.removeAttribute(d);
        } else d.startsWith(Fe) && (c.push({ type: 6, index: o }), i.removeAttribute(d));
        if (wl.test(i.tagName)) {
          const d = i.textContent.split(Fe), u = d.length - 1;
          if (u > 0) {
            i.textContent = ui ? ui.emptyScript : "";
            for (let m = 0; m < u; m++) i.append(d[m], As()), mn.nextNode(), c.push({ type: 2, index: ++o });
            i.append(d[u], As());
          }
        }
      } else if (i.nodeType === 8) if (i.data === xl) c.push({ type: 2, index: o });
      else {
        let d = -1;
        for (; (d = i.data.indexOf(Fe, d + 1)) !== -1; ) c.push({ type: 7, index: o }), d += Fe.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const n = Sn.createElement("template");
    return n.innerHTML = t, n;
  }
}
function Jn(s, t, e = s, n) {
  var a, r;
  if (t === Oe) return t;
  let i = n !== void 0 ? (a = e._$Co) == null ? void 0 : a[n] : e._$Cl;
  const o = _s(t) ? void 0 : t._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== o && ((r = i == null ? void 0 : i._$AO) == null || r.call(i, !1), o === void 0 ? i = void 0 : (i = new o(s), i._$AT(s, e, n)), n !== void 0 ? (e._$Co ?? (e._$Co = []))[n] = i : e._$Cl = i), i !== void 0 && (t = Jn(s, i._$AS(s, t.values), i, n)), t;
}
let _h = class {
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
    const { el: { content: e }, parts: n } = this._$AD, i = ((t == null ? void 0 : t.creationScope) ?? Sn).importNode(e, !0);
    mn.currentNode = i;
    let o = mn.nextNode(), a = 0, r = 0, c = n[0];
    for (; c !== void 0; ) {
      if (a === c.index) {
        let h;
        c.type === 2 ? h = new ts(o, o.nextSibling, this, t) : c.type === 1 ? h = new c.ctor(o, c.name, c.strings, this, t) : c.type === 6 && (h = new Ph(o, this, t)), this._$AV.push(h), c = n[++r];
      }
      a !== (c == null ? void 0 : c.index) && (o = mn.nextNode(), a++);
    }
    return mn.currentNode = Sn, i;
  }
  p(t) {
    let e = 0;
    for (const n of this._$AV) n !== void 0 && (n.strings !== void 0 ? (n._$AI(t, n, e), e += n.strings.length - 2) : n._$AI(t[e])), e++;
  }
};
class ts {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, n, i) {
    this.type = 2, this._$AH = z, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = n, this.options = i, this._$Cv = (i == null ? void 0 : i.isConnected) ?? !0;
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
    t = Jn(this, t, e), _s(t) ? t === z || t == null || t === "" ? (this._$AH !== z && this._$AR(), this._$AH = z) : t !== this._$AH && t !== Oe && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Eh(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== z && _s(this._$AH) ? this._$AA.nextSibling.data = t : this.T(Sn.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: n } = t, i = typeof n == "number" ? this._$AC(t) : (n.el === void 0 && (n.el = Os.createElement(kl(n.h, n.h[0]), this.options)), n);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === i) this._$AH.p(e);
    else {
      const a = new _h(i, this), r = a.u(this.options);
      a.p(e), this.T(r), this._$AH = a;
    }
  }
  _$AC(t) {
    let e = Ia.get(t.strings);
    return e === void 0 && Ia.set(t.strings, e = new Os(t)), e;
  }
  k(t) {
    No(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let n, i = 0;
    for (const o of t) i === e.length ? e.push(n = new ts(this.O(As()), this.O(As()), this, this.options)) : n = e[i], n._$AI(o), i++;
    i < e.length && (this._$AR(n && n._$AB.nextSibling, i), e.length = i);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var n;
    for ((n = this._$AP) == null ? void 0 : n.call(this, !1, !0, e); t !== this._$AB; ) {
      const i = Pa(t).nextSibling;
      Pa(t).remove(), t = i;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
let Ai = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, n, i, o) {
    this.type = 1, this._$AH = z, this._$AN = void 0, this.element = t, this.name = e, this._$AM = i, this.options = o, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(new String()), this.strings = n) : this._$AH = z;
  }
  _$AI(t, e = this, n, i) {
    const o = this.strings;
    let a = !1;
    if (o === void 0) t = Jn(this, t, e, 0), a = !_s(t) || t !== this._$AH && t !== Oe, a && (this._$AH = t);
    else {
      const r = t;
      let c, h;
      for (t = o[0], c = 0; c < o.length - 1; c++) h = Jn(this, r[n + c], e, c), h === Oe && (h = this._$AH[c]), a || (a = !_s(h) || h !== this._$AH[c]), h === z ? t = z : t !== z && (t += (h ?? "") + o[c + 1]), this._$AH[c] = h;
    }
    a && !i && this.j(t);
  }
  j(t) {
    t === z ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
};
class Oh extends Ai {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === z ? void 0 : t;
  }
}
let Ch = class extends Ai {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== z);
  }
};
class Th extends Ai {
  constructor(t, e, n, i, o) {
    super(t, e, n, i, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = Jn(this, t, e, 0) ?? z) === Oe) return;
    const n = this._$AH, i = t === z && n !== z || t.capture !== n.capture || t.once !== n.once || t.passive !== n.passive, o = t !== z && (n === z || i);
    i && this.element.removeEventListener(this.name, this, n), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Ph {
  constructor(t, e, n) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = n;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    Jn(this, t);
  }
}
const zh = { I: ts }, Hi = Ss.litHtmlPolyfillSupport;
Hi == null || Hi(Os, ts), (Ss.litHtmlVersions ?? (Ss.litHtmlVersions = [])).push("3.3.3");
const Nh = (s, t, e) => {
  const n = (e == null ? void 0 : e.renderBefore) ?? t;
  let i = n._$litPart$;
  if (i === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    n._$litPart$ = i = new ts(t.insertBefore(As(), o), o, void 0, e ?? {});
  }
  return i._$AI(s), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const wn = globalThis;
let Ut = class extends Ln {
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Nh(e, this.renderRoot, this.renderOptions);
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
var gl;
Ut._$litElement$ = !0, Ut.finalized = !0, (gl = wn.litElementHydrateSupport) == null || gl.call(wn, { LitElement: Ut });
const Ui = wn.litElementPolyfillSupport;
Ui == null || Ui({ LitElement: Ut });
(wn.litElementVersions ?? (wn.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Bh = { attribute: !0, type: String, converter: pi, reflect: !1, hasChanged: zo }, Rh = (s = Bh, t, e) => {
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
function W(s) {
  return (t, e) => typeof e == "object" ? Rh(s, t, e) : ((n, i, o) => {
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
  return W({ ...s, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Dh = (s, t, e) => (e.configurable = !0, e.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(s, t, e), e);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Ih(s, t) {
  return (e, n, i) => {
    const o = (a) => {
      var r;
      return ((r = a.renderRoot) == null ? void 0 : r.querySelector(s)) ?? null;
    };
    return Dh(e, n, { get() {
      return o(this);
    } });
  };
}
class Wn extends Error {
  constructor(t, e, n = [], i) {
    super(e), this.code = t, this.errors = n, this.impact = i;
  }
}
class Lh {
  constructor(t) {
    this.hass = t;
  }
  async ws(t) {
    try {
      return await this.hass.callWS(t);
    } catch (e) {
      const n = e;
      throw new Wn(n.code ?? "unknown", n.message ?? String(e), n.errors ?? [], n.impact);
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
    if (!this.hass.connection) throw new Wn("unsupported", "no websocket connection");
    try {
      const n = await this.hass.connection.subscribeMessage(t, e);
      return () => void Promise.resolve(n()).catch(() => {
      });
    } catch (n) {
      const i = n;
      throw new Wn(i.code ?? "unknown", i.message ?? String(n));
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
const jh = { id: "1", name: "Sheet 1" }, _e = "General", Hh = [
  "REF_IN_REAL",
  "REF_IN_BOOL",
  "REF_IN_TEXT",
  "REF_IN_DATA",
  "REF_OUT_REAL",
  "REF_OUT_BOOL",
  "REF_OUT_TEXT",
  "REF_OUT_DATA"
], Sl = (s) => Hh.includes(s), Ml = (s) => s.startsWith("REF_OUT_"), Uh = (s) => Sl(s) && /_(TEXT|DATA)$/.test(s);
function ue(s) {
  var t;
  return (t = s.sheets) != null && t.length ? s.sheets : [jh];
}
function se(s, t) {
  const e = ue(s);
  return t.sheet && e.some((n) => n.id === t.sheet) ? t.sheet : e[0].id;
}
const Ee = (s) => s.enabled !== !1;
function Fh(s, t, e) {
  return s.map((n) => {
    if (n.id !== t) return n;
    const { enabled: i, ...o } = n;
    return e ? o : { ...o, enabled: !1 };
  });
}
function Wh(s, t, e, n) {
  const i = n && e && ue(s).length > 1;
  return { move: i, remove: i && !s.blocks.some((o) => se(s, o) === t) };
}
function Vh(s) {
  const t = new Set(ue(s).map((n) => n.id));
  let e = t.size + 1;
  for (; t.has(String(e)); ) e++;
  return String(e);
}
function Kh(s, t, e) {
  const n = new Map(s.blocks.map((i) => [i.id, t.has(i.id) ? e : se(s, i)]));
  return s.wires.filter((i) => n.get(i.from[0]) !== n.get(i.to[0]));
}
function qh(s) {
  var n;
  const t = /* @__PURE__ */ new Map();
  for (const i of s) {
    const o = ((n = i.group) == null ? void 0 : n.trim()) || _e;
    (t.get(o) ?? t.set(o, []).get(o)).push(i);
  }
  const e = (i) => (i.name || i.id).toLocaleLowerCase();
  return [...t.entries()].sort(([i], [o]) => i === _e ? -1 : o === _e ? 1 : i.localeCompare(o)).map(([i, o]) => ({ group: i, plans: o.sort((a, r) => e(a).localeCompare(e(r))) }));
}
class zn {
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
class La {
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
function Gh(s) {
  const t = ue(s);
  return s.blocks.filter((e) => Sl(e.type)).map((e) => {
    var i;
    const n = se(s, e);
    return {
      name: String(e.params.name ?? ""),
      dir: Ml(e.type) ? "out" : "in",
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
function El(s, t) {
  return [...s.filter((e) => e.plan_id !== t.id), ...Gh(t)];
}
function Al(s, t) {
  const e = /* @__PURE__ */ new Map(), n = (i) => i.plan_id === t.id ? i.sheet_name || i.sheet : `${i.plan_name} / ${i.sheet_name || i.sheet}`;
  for (const i of s) {
    if (i.plan_id !== t.id) continue;
    const o = s.filter((c) => c.name === i.name && c.dir !== i.dir && i.name), a = i.dir === "out" ? "→" : "←";
    let r;
    i.name ? o.length ? o.length === 1 ? r = `${a} ${n(o[0])}` : i.dir === "in" ? r = l("← {n} senders", { n: o.length }) : r = l("{arrow} {n} targets", { arrow: a, n: o.length }) : r = i.dir === "out" ? l("→ (unused)") : l("← no source!") : r = l("no name"), e.set(i.block_id, { label: r, targets: o, ok: !!o.length || i.dir === "out" });
  }
  return e;
}
function Xh(s, t, e) {
  const n = Al(s, t).get(e);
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
function Jh(s, t, e, n) {
  const i = t.blocks.find((o) => o.id === e);
  return !i || !Ml(i.type) || Uh(i.type) || !n ? [] : El(s, t).filter((o) => o.dir === "in" && o.name === n);
}
class Zh {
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
function Yh(s, t) {
  let e = 0;
  for (const n of t) {
    const i = s.blocks.find((o) => o.id === n.block_id && o.params.name === n.from);
    i && (i.params = { ...i.params, name: n.to }, e++);
  }
  return e;
}
function Qh(s) {
  const t = s.filter((e) => e.dir === "out").map((e) => e.name);
  return [.../* @__PURE__ */ new Set([...t, ...s.map((e) => e.name)])].filter(Boolean).sort((e, n) => e.localeCompare(n));
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const td = { CHILD: 2 }, _l = (s) => (...t) => ({ _$litDirective$: s, values: t });
let Ol = class {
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
const ed = {}, Nn = _l(class extends Ol {
  constructor() {
    super(...arguments), this.ot = ed;
  }
  render(s, t) {
    return t();
  }
  update(s, [t, e]) {
    if (Array.isArray(t)) {
      if (Array.isArray(this.ot) && this.ot.length === t.length && t.every((n, i) => n === this.ot[i])) return Oe;
    } else if (this.ot === t) return Oe;
    return this.ot = Array.isArray(t) ? Array.from(t) : t, this.render(t, e);
  }
});
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { I: nd } = zh, ja = (s) => s, Ha = () => document.createComment(""), us = (s, t, e) => {
  var o;
  const n = s._$AA.parentNode, i = t === void 0 ? s._$AB : t._$AA;
  if (e === void 0) {
    const a = n.insertBefore(Ha(), i), r = n.insertBefore(Ha(), i);
    e = new nd(a, r, s, s.options);
  } else {
    const a = e._$AB.nextSibling, r = e._$AM, c = r !== s;
    if (c) {
      let h;
      (o = e._$AQ) == null || o.call(e, s), e._$AM = s, e._$AP !== void 0 && (h = s._$AU) !== r._$AU && e._$AP(h);
    }
    if (a !== i || c) {
      let h = e._$AA;
      for (; h !== a; ) {
        const p = ja(h).nextSibling;
        ja(n).insertBefore(h, i), h = p;
      }
    }
  }
  return e;
}, hn = (s, t, e = s) => (s._$AI(t, e), s), sd = {}, id = (s, t = sd) => s._$AH = t, od = (s) => s._$AH, Fi = (s) => {
  s._$AR(), s._$AA.remove();
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ua = (s, t, e) => {
  const n = /* @__PURE__ */ new Map();
  for (let i = t; i <= e; i++) n.set(s[i], i);
  return n;
}, Wi = _l(class extends Ol {
  constructor(s) {
    if (super(s), s.type !== td.CHILD) throw Error("repeat() can only be used in text expressions");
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
    const i = od(s), { values: o, keys: a } = this.dt(t, e, n);
    if (!Array.isArray(i)) return this.ut = a, o;
    const r = this.ut ?? (this.ut = []), c = [];
    let h, p, d = 0, u = i.length - 1, m = 0, b = o.length - 1;
    for (; d <= u && m <= b; ) if (i[d] === null) d++;
    else if (i[u] === null) u--;
    else if (r[d] === a[m]) c[m] = hn(i[d], o[m]), d++, m++;
    else if (r[u] === a[b]) c[b] = hn(i[u], o[b]), u--, b--;
    else if (r[d] === a[b]) c[b] = hn(i[d], o[b]), us(s, c[b + 1], i[d]), d++, b--;
    else if (r[u] === a[m]) c[m] = hn(i[u], o[m]), us(s, i[d], i[u]), u--, m++;
    else if (h === void 0 && (h = Ua(a, m, b), p = Ua(r, d, u)), h.has(r[d])) if (h.has(r[u])) {
      const f = p.get(a[m]), g = f !== void 0 ? i[f] : null;
      if (g === null) {
        const v = us(s, i[d]);
        hn(v, o[m]), c[m] = v;
      } else c[m] = hn(g, o[m]), us(s, i[d], g), i[f] = null;
      m++;
    } else Fi(i[u]), u--;
    else Fi(i[d]), d++;
    for (; m <= b; ) {
      const f = us(s, c[b + 1]);
      hn(f, o[m]), c[m++] = f;
    }
    for (; d <= u; ) {
      const f = i[d++];
      f !== null && Fi(f);
    }
    return this.ut = a, id(s, c), Oe;
  }
}), Ge = 24, Vn = 16, ad = "M2 15V1M0.8 2.6 2 1l1.2 1.6M2 15H23M21.4 13.8 23 15l-1.6 1.2", rd = {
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
function _i(s) {
  return rd[s];
}
const $n = "n_inputs";
function Cl(s, t = "") {
  return { id: s, name: t, version: 4, mode: "event", cycle_ms: 1e3, enabled: !1, rev: 0, blocks: [], wires: [] };
}
const dt = 10, C = 2 * dt, Qt = 20, jt = 20, fo = 80;
function yt(s, t = dt) {
  return Math.round(s / t) * t;
}
function fi(s, t = {}) {
  const e = s.variadic;
  if (!e) return Object.keys(s.inputs).length;
  const n = t[$n];
  return typeof n == "number" && Number.isInteger(n) ? Math.min(Math.max(n, e.min), e.max) : e.min;
}
function te(s, t = {}) {
  return s ? s.variadic ? Object.fromEntries(Object.entries(s.inputs).slice(0, fi(s, t))) : s.inputs : {};
}
function Lt(s, t) {
  var e;
  return ((e = s == null ? void 0 : s.labels) == null ? void 0 : e[t]) ?? t;
}
function Fa(s, t, e) {
  var i;
  const n = (i = s == null ? void 0 : s.port_desc) == null ? void 0 : i[t];
  return `${Lt(s, t)} (${e})${n ? `: ${n}` : ""}`;
}
const Tl = 14, Ye = "NOTE", kt = "FRAME", Pl = 36;
function Cs(s) {
  const t = (e, n) => typeof e == "number" ? e : n;
  return {
    w: yt(Math.min(4e3, Math.max(80, t(s.width, 400))), dt),
    h: yt(Math.min(4e3, Math.max(60, t(s.height, 240))), dt)
  };
}
const mi = 10, ld = 14, cd = 6.4;
function hd(s) {
  const t = typeof s.width == "number" ? s.width : 200;
  return yt(Math.min(800, Math.max(80, t)), dt);
}
function zl(s = {}) {
  const t = typeof s.font_size == "number" ? s.font_size : 12;
  return Math.min(48, Math.max(8, t));
}
function Nl(s = 12) {
  return Math.round(ld * s / 12);
}
function Bl(s = 12) {
  return mi + Math.round(s * 0.85);
}
function Rl(s, t, e = 12) {
  return Dl(s, Math.max(4, Math.floor((t - 2 * mi) / (cd * e / 12))));
}
function Dl(s, t) {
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
function Il(s, t) {
  const e = hd(s), n = zl(s), i = t ? Rl(t, e, n).length : 1;
  return { w: e, h: yt(i * Nl(n) + 2 * mi + (Bl(n) - mi - 10), dt) };
}
function Ft(s, t = {}, e) {
  if (!s) return { w: fo, h: Qt + jt };
  if (s.box) return { w: s.box.w, h: s.box.h };
  if (s.type === Ye) return Il(t, e);
  if (s.type === kt) return Cs(t);
  if (s.category === "ref") return { w: 6 * dt, h: 2 * jt };
  const n = te(s, t), i = Math.max(Object.keys(n).length, Object.keys(s.outputs).length, 1), o = (p) => Lt(s, p).length, a = Math.max(0, ...Object.keys(n).map(o)) + Math.max(0, ...Object.keys(s.outputs).map(o)), r = _i(s.type) ? Ge + 8 : 0, c = s.labels ? s.symbol.length * 7 + 24 : 0;
  return { w: Math.max(fo, yt(Math.max(a * 7 + 30 + r, c), dt * 2)), h: Qt + i * jt + (s.variadic ? Tl : 0) };
}
function Bo(s) {
  const { w: t, h: e } = Ft(s), n = (r) => r.length ? Math.max(...r.map((c) => c.length)) * 6.2 + 8 : 0, i = n(Object.keys(s.inputs).map((r) => Lt(s, r))), o = t - n(Object.keys(s.outputs).map((r) => Lt(s, r))), a = Math.max(1, Math.min(1.6, (o - i - 8) / Ge, (e - Qt - 8) / Vn));
  return { x: (i + o) / 2, y: (Qt + e) / 2, scale: a };
}
const Qe = /^AREA_IN_/, tn = /^AREA_OUT_/;
function Ll(s) {
  if (Qe.test(s.type) || tn.test(s.type)) return String(s.params.name ?? "");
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
const Wa = 34, Vi = 6;
function jl(s) {
  if (!s) return [];
  const t = Dl(s, Wa);
  if (t.length <= Vi) return t;
  const e = t[Vi - 1].slice(0, Wa - 2);
  return [...t.slice(0, Vi - 1), `${e} …`];
}
function Hl(s, t) {
  const e = Ll(s), n = jl(s.comment), i = Math.max(e.length, ...n.map((o) => o.length), 0) * 5;
  return { ext: Math.max(0, (i - t) / 2), h: (e ? 13 : 0) + n.length * 11 + 8 };
}
function ie(s, t) {
  const { w: e, h: n } = Ft(t, s.params, s.comment);
  return { x: s.x, y: s.y, w: e, h: n };
}
function Ct(s, t) {
  if (!t) return [];
  const { w: e } = Ft(t, s.params);
  if (t.box) return t.box.ports.map((i) => ({ ...i, x: s.x + i.x, y: s.y + i.y }));
  const n = [];
  if (t.category === "ref") {
    const i = s.y + jt;
    for (const o of Object.keys(t.inputs)) n.push({ name: o, x: s.x, y: i, dir: "in" });
    for (const o of Object.keys(t.outputs)) n.push({ name: o, x: s.x + e, y: i, dir: "out" });
    return n;
  }
  return Object.keys(te(t, s.params)).forEach(
    (i, o) => n.push({ name: i, x: s.x, y: s.y + Qt + o * jt + jt / 2, dir: "in" })
  ), Object.keys(t.outputs).forEach(
    (i, o) => n.push({ name: i, x: s.x + e, y: s.y + Qt + o * jt + jt / 2, dir: "out" })
  ), n;
}
function Ul(s, t, e = 15) {
  if (t.x >= s.x + 2 * e) {
    const i = yt((s.x + t.x) / 2);
    return [s, { x: i, y: s.y }, { x: i, y: t.y }, t];
  }
  const n = Math.round((s.y + t.y) / 2);
  return [s, { x: s.x + e, y: s.y }, { x: s.x + e, y: n }, { x: t.x - e, y: n }, { x: t.x - e, y: t.y }, t];
}
function Bn(s, t) {
  const e = Math.round(t.c);
  (s.get(e) ?? s.set(e, []).get(e)).push(t);
}
const gi = Math.ceil(dt / 2) - 1;
function Fl(s, t, e, n, i) {
  const o = Math.round(t);
  for (let a = -gi; a <= gi; a++) {
    const r = s.get(o + a);
    if (r) {
      for (const c of r) if (c.net !== i && c.lo < n - 0.5 && e < c.hi - 0.5) return !0;
    }
  }
  return !1;
}
function Rn(s, t, e, n, i) {
  const o = Math.round(t);
  let a = 0;
  for (let r = -gi; r <= gi; r++) {
    const c = s.get(o + r);
    if (c)
      for (const h of c) {
        const p = Math.min(n, h.hi) - Math.max(e, h.lo);
        h.net !== i && p > 0.5 && (a += ql + p);
      }
  }
  return a;
}
function Ki(s, t, e, n, i) {
  return Fl(s, t, Math.min(e, n), Math.max(e, n), i) ? Kl : 0;
}
const Wl = 300, yi = 120, dd = 60;
function Vl(s, t) {
  if (s.type === kt) return [];
  const { w: e, h: n } = Ft(t, s.params, s.comment), [i, o] = Cn(s, t), a = [{ x: s.x, y: s.y, w: e, h: n, hit: Wl }];
  return i && a.push({ ...i, hit: yi }), o && a.push({ ...o, hit: yi / 2 }), a;
}
const pd = dt;
function Cn(s, t) {
  if (s.type === kt || s.type === Ye) return [void 0, void 0];
  const { w: e, h: n } = Ft(t, s.params, s.comment), i = Hl(s, e), o = pd;
  return [i.h > 8 ? { x: s.x - i.ext - o, y: s.y + n, w: e + 2 * i.ext + 2 * o, h: i.h - 8 + o } : void 0, { x: s.x - o, y: s.y - 14 - o, w: Math.min(e, 60) + 2 * o, h: 12 + o }];
}
const ee = 100;
class ud {
  constructor(t) {
    this.cells = /* @__PURE__ */ new Map();
    const e = t.filter((n) => n.hit === Wl).map((n) => ({ x: n.x - C, y: n.y - C, w: n.w + 2 * C, h: n.h + 2 * C, hit: dd }));
    this.halos = new Set(e), this.list = [...t, ...e];
    for (const n of this.list)
      for (let i = Math.floor(n.x / ee); i <= Math.floor((n.x + n.w) / ee); i++)
        for (let o = Math.floor(n.y / ee); o <= Math.floor((n.y + n.h) / ee); o++) {
          const a = i * 100003 + o;
          (this.cells.get(a) ?? this.cells.set(a, []).get(a)).push(n);
        }
  }
  /** Cost of a horizontal at ``y`` from ``x1`` to ``x2`` crossing obstacles. */
  h(t, e, n) {
    if (!this.list.length) return 0;
    const [i, o] = e < n ? [e, n] : [n, e], a = Math.floor(t / ee), r = Math.floor(i / ee);
    let c = 0;
    for (let h = r; h <= Math.floor(o / ee); h++)
      for (const p of this.cells.get(h * 100003 + a) ?? [])
        Math.max(Math.floor(p.x / ee), r) === h && p.y + 0.5 < t && t < p.y + p.h - 0.5 && p.x + 0.5 < o && i < p.x + p.w - 0.5 && (!this.halos.has(p) || Math.min(o, p.x + p.w) - Math.max(i, p.x) > C + 0.5) && (c += p.hit);
    return c;
  }
  /** Cost of a vertical at ``x`` from ``y1`` to ``y2`` crossing obstacles. */
  v(t, e, n) {
    if (!this.list.length) return 0;
    const [i, o] = e < n ? [e, n] : [n, e], a = Math.floor(t / ee), r = Math.floor(i / ee);
    let c = 0;
    for (let h = r; h <= Math.floor(o / ee); h++)
      for (const p of this.cells.get(a * 100003 + h) ?? [])
        Math.max(Math.floor(p.y / ee), r) === h && p.x + 0.5 < t && t < p.x + p.w - 0.5 && p.y + 0.5 < o && i < p.y + p.h - 0.5 && (!this.halos.has(p) || Math.min(o, p.y + p.h) - Math.max(i, p.y) > C + 0.5) && (c += p.hit);
    return c;
  }
  /** Grid rows just above and below the obstacles between ``x1`` and ``x2`` near ``y1..y2`` (detour lanes). */
  around(t, e, n, i) {
    const o = /* @__PURE__ */ new Set(), [a, r] = [Math.min(n, i) - 200, Math.max(n, i) + 200];
    for (const c of this.list)
      !this.halos.has(c) && c.x < e && t < c.x + c.w && c.y < r && a < c.y + c.h && (o.add(Math.floor(c.y / C) * C - C), o.add(Math.ceil((c.y + c.h) / C) * C + C));
    return [...o].sort((c, h) => Math.abs(c - (n + i) / 2) - Math.abs(h - (n + i) / 2)).slice(0, 12);
  }
}
const fd = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((s) => s * C), Kl = 1e3, Va = [...fd, ...[1, -1, 3, -3, 5, -5, 7, -7].map((s) => s * dt)], ql = 100, md = 30, gd = 50, yd = 25, Ka = 80, qa = 40, vd = 10, bd = 1500, xd = 4, wd = 12, pe = (s) => Math.abs(s % C) > 0.5 ? 1 : 0;
function qi(s, t, e) {
  const n = [];
  for (let i = Math.ceil(s / dt) * dt; i <= t; i += dt) n.push(i);
  return n.sort((i, o) => pe(i) - pe(o) || Math.abs(i - e) - Math.abs(o - e) || o - i);
}
function Ga(s, t, e = 15) {
  return t.x >= s.x + 2 * e;
}
function $d(s, t, e, n = []) {
  const i = [];
  for (const [d, u] of t) {
    const m = u.filter((M) => s[M].y === void 0 && s[M].xa === void 0 && s[M].xb === void 0);
    if (!m.length) continue;
    const b = s[m[0]].a, f = m.map((M) => s[M].b.y), [g, v] = [Math.min(b.y, ...f), Math.max(b.y, ...f)];
    if (v - g < 0.5) continue;
    const x = m.map((M) => s[M].x).find((M) => M !== void 0), w = Math.max(...m.map((M) => s[M].b.x)) - e / 2, S = Math.min(...m.map((M) => s[M].b.x)) - e / 2, $ = b.x + e / 2, B = Math.max($, ...n.filter((M) => M.hit >= yi && M.y < v && g < M.y + M.h && M.x + M.w > $ && M.x + M.w < S).map((M) => M.x + M.w)), D = S - B >= 2 * C ? B : $;
    i.push({ net: d, lo: g, hi: v, minX: D, maxX: S, src: b.y, dst: f, manual: x !== void 0 && x <= w ? x : void 0 });
  }
  const o = i.map((d, u) => u), a = (d) => o[d] === d ? d : o[d] = a(o[d]);
  for (let d = 0; d < i.length; d++)
    for (let u = d + 1; u < i.length; u++) {
      const [m, b] = [i[d], i[u]];
      m.minX < b.maxX && b.minX < m.maxX && m.lo < b.hi && b.lo < m.hi && (o[a(d)] = a(u));
    }
  const r = /* @__PURE__ */ new Map();
  i.forEach((d, u) => (r.get(a(u)) ?? r.set(a(u), []).get(a(u))).push(d));
  const c = (d, u) => d > u.lo + 0.5 && d < u.hi - 0.5, h = (d, u) => d.dst.filter((m) => c(m, u)).length + (c(u.src, d) ? 1 : 0), p = /* @__PURE__ */ new Map();
  for (const d of r.values()) {
    if (d.length < 2) continue;
    d.sort((D, M) => Math.min(...D.dst) - Math.min(...M.dst));
    const u = [];
    for (const D of d) {
      let M = 0, F = 1 / 0;
      for (let G = 0; G <= u.length; G++) {
        const nt = u.slice(0, G).reduce((_t, St) => _t + h(St, D), 0) + u.slice(G).reduce((_t, St) => _t + h(D, St), 0);
        nt < F && ([M, F] = [G, nt]);
      }
      u.splice(M, 0, D);
    }
    const m = Math.min(...u.map((D) => D.maxX));
    let b = Math.min(...u.map((D) => D.minX));
    const [f, g] = [Math.min(...u.map((D) => D.lo)), Math.max(...u.map((D) => D.hi))], v = n.filter((D) => D.hit >= yi && D.y < g && f < D.y + D.h && D.x + D.w > b && D.x + D.w < m).map((D) => D.x + D.w), x = Math.max(b, ...v);
    m - x >= (u.length + 1) * C && (b = x);
    const [w, S] = [Math.ceil(b / C) * C, Math.floor(m / C) * C], $ = Math.max(w, Math.floor(((b + m) / 2 - (u.length - 1) * C / 2) / C) * C), B = [{ k: -1, x: w - C }];
    u.forEach((D, M) => D.manual !== void 0 && B.push({ k: M, x: D.manual })), B.push({ k: u.length, x: S + C });
    for (let D = 0; D < B.length - 1; D++) {
      const [M, F] = [B[D], B[D + 1]], [G, nt] = [Math.floor(M.x / C + 1 + 1e-6) * C, Math.ceil(F.x / C - 1 - 1e-6) * C], _t = G + (F.k - M.k - 2) * C <= nt;
      for (let St = M.k + 1; St < F.k; St++) {
        const wt = $ + St * C;
        p.set(u[St].net, _t ? Math.min(Math.max(wt, G + (St - M.k - 1) * C), nt - (F.k - St - 1) * C) : wt);
      }
    }
    if (B.length === 2) {
      const D = [];
      u.forEach((M, F) => D.push(Math.max(p.get(M.net), M.minX > b ? (Math.floor(M.minX / C + 1e-6) + 1) * C : -1 / 0, F ? D[F - 1] + C : -1 / 0))), D[D.length - 1] <= S && u.forEach((M, F) => p.set(M.net, D[F]));
    }
  }
  return p;
}
function Gl(s, t = 15, e = []) {
  const n = new ud(e), i = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), a = new Array(s.length), r = /* @__PURE__ */ new Map();
  s.forEach((_, O) => {
    Ga(_.a, _.b, t) && (r.get(_.net) ?? r.set(_.net, []).get(_.net)).push(O);
  });
  const c = /* @__PURE__ */ new Map(), h = ns + es - 1, p = (_, O, E) => _ > O + 1 && _ < E - 1, d = (_, O) => {
    let E = 0;
    for (let T = 1; T < O.length - 1; T++) {
      const U = O[T];
      for (const q of [O[T - 1], O[T + 1]]) {
        if (q.y !== U.y || q.x === U.x) continue;
        const ct = Math.sign(q.x - U.x);
        for (let at = 1; at <= h; at++)
          for (const gt of i.get(Math.round(U.x) + ct * at) ?? []) gt.net !== _ && p(U.y, gt.lo, gt.hi) && E++;
      }
    }
    for (let T = 0; T < O.length - 1; T++) {
      const [U, q] = [O[T], O[T + 1]];
      if (U.x !== q.x) continue;
      const [ct, at] = [Math.min(U.y, q.y), Math.max(U.y, q.y)];
      for (let gt = -h; gt <= h; gt++)
        for (const et of c.get(Math.round(U.x) + gt) ?? [])
          et.net !== _ && et.s === Math.sign(U.x - et.x) && p(et.y, ct, at) && E++;
    }
    return E * yd;
  }, u = (_, O) => {
    let E = 0;
    for (let T = 0; T < O.length - 1; T++) {
      const [U, q] = [O[T], O[T + 1]], ct = U.y === q.y, [at, gt, et] = ct ? [U.y, Math.min(U.x, q.x), Math.max(U.x, q.x)] : [U.x, Math.min(U.y, q.y), Math.max(U.y, q.y)];
      for (const [bt, Pt] of ct ? i : o) {
        if (!p(bt, gt, et)) continue;
        let xt, $t;
        for (const Mt of Pt)
          Mt.net === _ || Mt.net === xt || !p(at, Mt.lo, Mt.hi) || $t != null && $t.has(Mt.net) || (xt === void 0 ? xt = Mt.net : ($t ?? ($t = /* @__PURE__ */ new Set())).add(Mt.net), E++);
      }
    }
    return E;
  }, m = (_, O, E) => {
    for (let T = 1; T < _.length - 1; T++) {
      const U = _[T];
      for (const q of [_[T - 1], _[T + 1]])
        if (q.y === U.y && q.x !== U.x) {
          const ct = Math.round(U.x);
          (c.get(ct) ?? c.set(ct, []).get(ct)).push({ x: U.x, y: U.y, s: Math.sign(q.x - U.x), net: O, w: E });
        }
    }
    for (let T = 0; T < _.length - 1; T++) {
      const [U, q] = [_[T], _[T + 1]];
      U.x === q.x ? Bn(i, { c: U.x, lo: Math.min(U.y, q.y), hi: Math.max(U.y, q.y), net: O, w: E }) : Bn(o, { c: U.y, lo: Math.min(U.x, q.x), hi: Math.max(U.x, q.x), net: O, w: E });
    }
  }, b = (_) => {
    for (const O of [i, o]) for (const [E, T] of O) T.some((U) => U.w === _) && O.set(E, T.filter((U) => U.w !== _));
    for (const [O, E] of c) E.some((T) => T.w === _) && c.set(O, E.filter((T) => T.w !== _));
  }, f = (_) => {
    for (const O of s)
      _ !== void 0 && O.net !== _ || (Bn(o, { c: O.a.y, lo: O.a.x, hi: O.a.x + t / 2, net: O.net }), Bn(o, { c: O.b.y, lo: O.b.x - t / 2, hi: O.b.x, net: O.net }));
  };
  f();
  const g = (_) => {
    for (const O of [i, o]) for (const [E, T] of O) O.set(E, T.filter((U) => U.net !== _));
    for (const [O, E] of c) c.set(O, E.filter((T) => T.net !== _));
    f(_);
  }, v = [], x = (_, O) => {
    const [E, T] = [_.x, O.x];
    if (T < _.lo || T > _.hi || E < O.lo || E > O.hi) return !1;
    const U = _.crossings() + O.crossings();
    g(O.net);
    let q = !1;
    return _.fits(T) && (_.place(T), O.fits(E) && (O.place(E), q = _.crossings() + O.crossings() < U)), q || (_.place(E), O.place(T)), q;
  }, w = /* @__PURE__ */ new Map(), S = /* @__PURE__ */ new Set();
  for (const [_, O] of r) {
    const E = s[O[0]].a;
    Bn(w, { c: E.y, lo: E.x, hi: Math.min(...O.map((T) => s[T].b.x)), net: _ });
    for (const T of O) Bn(w, { c: s[T].b.y, lo: E.x, hi: s[T].b.x, net: _ });
  }
  const $ = (_, O, E, T) => {
    const [U, q] = E < T ? [E, T] : [T, E];
    let ct = 0;
    for (const at of w.get(Math.round(O)) ?? []) at.net !== _ && !S.has(at.net) && at.lo < q - 0.5 && U < at.hi - 0.5 && ct++;
    return ct * gd;
  }, B = (_) => Math.min(..._.map((O) => s[O].b.x)) - s[_[0]].a.x, D = /* @__PURE__ */ new Map();
  for (const [_, O] of r) {
    const E = s[O[0]].a, T = O.map((at) => s[at].b.y), [U, q] = [Math.min(E.y, ...T), Math.max(E.y, ...T)];
    let ct = 0;
    if (q - U > 0.5)
      for (let at = Math.ceil((E.x + t / 2 + 0.5) / C) * C; at <= B(O) + E.x - t / 2 - 0.5; at += C)
        n.v(at, U, q) + n.h(E.y, E.x, at) + O.reduce((gt, et) => gt + n.h(s[et].b.y, at, s[et].b.x), 0) === 0 && ct++;
    D.set(_, q - U > 0.5 ? ct : 1 / 0);
  }
  const M = [...r].sort(([_, O], [E, T]) => B(O) - B(T) || D.get(_) - D.get(E)), F = $d(s, r, t, e), G = /* @__PURE__ */ new Map();
  for (const _ of s) {
    if (Ga(_.a, _.b, t) || _.xb !== void 0) continue;
    const O = G.get(_.b.x) ?? G.set(_.b.x, { n: 0, lo: 1 / 0, hi: -1 / 0 }).get(_.b.x);
    [O.n, O.lo, O.hi] = [O.n + 1, Math.min(O.lo, _.a.y, _.b.y), Math.max(O.hi, _.a.y, _.b.y)];
  }
  const nt = (_, O, E) => [...G].some(([T, U]) => _ < T && _ > (Math.floor((T - t) / C) - Math.min(U.n, xd)) * C + dt / 2 && U.lo < E && O < U.hi), _t = (_, O, E, T) => Ki(i, O, E, T, _) + n.v(O, E, T), St = (_, O, E, T) => Rn(o, O, Math.min(E, T), Math.max(E, T), _) + n.h(O, E, T) + $(_, O, E, T), wt = (_, O, E, T, U, q, ct) => {
    const at = T.map((et) => St(E, _.y, _.x, et)), gt = U.map((et) => St(E, O.y, et, O.x));
    for (const et of q) {
      const bt = T.map((xt, $t) => md + at[$t] + _t(E, xt, _.y, et)), Pt = U.map((xt, $t) => gt[$t] + _t(E, xt, et, O.y));
      T.forEach(
        (xt, $t) => U.forEach((Mt, me) => {
          if (Mt <= xt || bt[$t] + Pt[me] >= ct.cost) return;
          let At = bt[$t] + Pt[me] + St(E, et, xt, Mt) + Ka * (pe(et) + pe(xt) + pe(Mt));
          if (At >= ct.cost) return;
          const re = [_, { x: xt, y: _.y }, { x: xt, y: et }, { x: Mt, y: et }, { x: Mt, y: O.y }, O];
          At += d(E, re), At < ct.cost && (ct = { cost: At, pts: re });
        })
      );
    }
    return ct;
  }, on = (_) => {
    const O = (E) => _.slice().sort((T, U) => pe(T) - pe(U) || E * (T - U)).slice(0, 6);
    return [O(1), O(-1)];
  }, Us = (_, O) => {
    const E = Math.round((_.y + O.y) / 2 / C) * C;
    return [...Va.map((T) => E + T), ...n.around(_.x, O.x, _.y, O.y)];
  };
  for (const [_, O] of M) {
    S.add(_);
    const E = s[O[0]].a, T = E.x + t / 2, U = O.filter((A) => s[A].y !== void 0 || s[A].xa !== void 0 || s[A].xb !== void 0);
    for (const A of U) {
      const { b: P, y: j, xa: L, xb: N } = s[A], [V, X] = on(qi(T + 0.5, P.x - t / 2 - 0.5, E.x)), rt = L !== void 0 ? [Math.max(L, T)] : V, K = N !== void 0 ? [Math.min(N, P.x - t / 2)] : X, ht = yt((E.x + P.x) / 2), Z = { cost: 1 / 0, pts: [E, { x: ht, y: E.y }, { x: ht, y: P.y }, P] };
      a[A] = gn(wt(E, P, _, rt, K, j !== void 0 ? [j] : Us(E, P), Z).pts), m(a[A], _);
    }
    const q = O.filter((A) => !U.includes(A));
    if (!q.length) continue;
    const ct = Math.min(...q.map((A) => s[A].b.x)), at = q.map((A) => s[A].b.y), gt = Math.min(E.y, ...at), et = Math.max(E.y, ...at), bt = ct - t / 2, Pt = q.map((A) => s[A].x).find((A) => A !== void 0), xt = (A) => q.map((P) => {
      const j = (N) => Math.floor((s[P].b.x - t / 2) / N) * N, L = A <= s[P].b.x - t / 2 ? A : Math.max(T, j(C) >= T ? j(C) : j(dt));
      return gn([E, { x: L, y: E.y }, { x: L, y: s[P].b.y }, s[P].b]);
    }), $t = (A) => {
      xt(A).forEach((P, j) => {
        a[q[j]] = P, m(P, _);
      });
    }, Mt = Math.max(...q.map((A) => s[A].b.x)) - t / 2;
    if (Pt !== void 0 && Pt <= Mt) {
      $t(Math.max(Pt, T));
      continue;
    }
    const me = yt((E.x + ct) / 2), At = (A) => (Fl(i, A, gt, et, _) ? Kl : 0) + Rn(o, E.y, E.x, A, _) + n.h(E.y, E.x, A) + n.v(A, gt, et) + q.reduce((P, j) => P + Rn(o, s[j].b.y, A, s[j].b.x, _) + n.h(s[j].b.y, A, s[j].b.x), 0), re = () => {
      const A = Pt !== void 0 ? bt : F.get(_) ?? me, P = qi(T + 0.5, bt - 0.5, A).filter((N) => At(N) === 0), j = P.filter((N) => xt(N).every((V) => d(_, V) === 0)), L = (N) => xt(N).reduce((V, X) => V + 1e3 * u(_, X), 0) + q.reduce((V, X) => V + $(_, s[X].b.y, N, s[X].b.x), 0) + $(_, E.y, E.x, N) + (nt(N, gt, et) ? bd : 0);
      return j.length ? j.reduce((N, V) => L(V) < L(N) ? V : N) : P[0];
    }, k = re();
    if (k !== void 0) {
      $t(k);
      const A = {
        net: _,
        x: k,
        lo: T,
        hi: bt,
        crossings: () => q.reduce((P, j) => P + u(_, a[j]), 0),
        fits: (P) => At(P) === 0 && xt(P).every((j) => d(_, j) === 0),
        place: (P) => {
          g(_), $t(P), A.x = P;
        },
        again: () => {
          const P = A.crossings();
          if (!P) return !1;
          const j = re();
          return j === void 0 || xt(j).reduce((L, N) => L + u(_, N), 0) >= P ? !1 : (A.place(j), !0);
        }
      };
      v.push(A);
      continue;
    }
    for (const A of q) {
      const P = s[A].b, j = yt((E.x + P.x) / 2), L = qi(T + 0.5, P.x - t / 2 - 0.5, j);
      let N = { cost: 1 / 0, pts: [E, { x: j, y: E.y }, { x: j, y: P.y }, P] };
      for (const V of L) {
        let X = St(_, E.y, E.x, V) + _t(_, V, E.y, P.y) + St(_, P.y, V, P.x);
        const rt = [E, { x: V, y: E.y }, { x: V, y: P.y }, P];
        if (X < N.cost && (X += d(_, rt)), X < N.cost && (N = { cost: X, pts: rt }), X === 0) break;
      }
      if (N.cost > 0) {
        const [V, X] = on(L);
        if (N = wt(E, P, _, V, X, Us(E, P), N), N.cost >= ql) {
          const rt = [];
          for (let ht = Math.ceil(Math.min(E.y, P.y) / C) * C; ht <= Math.max(E.y, P.y); ht += C) rt.push(ht);
          const K = L.filter((ht) => !pe(ht));
          N = wt(E, P, _, K, K, rt, N);
        }
      }
      a[A] = gn(N.pts), m(a[A], _);
    }
  }
  let ls = 300;
  for (let _ = 0; _ < 3; _++) {
    let O = !1;
    for (const E of v) O = E.again() || O;
    for (const E of v)
      for (const T of v)
        E !== T && ls > 0 && E.crossings() > 0 && T.crossings() > 0 && (ls--, x(E, T) && (O = !0));
    if (!O) break;
  }
  const De = [0, 1, 2, 3], Jt = [];
  let Fs = wd;
  const Wt = (_) => {
    const { a: O, b: E, net: T, y: U, xa: q, xb: ct } = s[_], at = Ul(O, E, t), gt = Math.ceil(at[1].x / C) * C, et = Math.floor(at[3].x / C) * C, bt = Math.round(at[2].y / C) * C, Pt = /* @__PURE__ */ new Set();
    s.forEach((Z, Y) => {
      const ot = a[Y];
      Y !== _ && ot && Z.net === T && ot.length > 3 && ot[1].y === O.y && ot[2].x === ot[1].x && ot[1].x >= O.x + t / 2 && Pt.add(ot[1].x);
    });
    const xt = q !== void 0 ? [Math.max(q, O.x + t / 2)] : [.../* @__PURE__ */ new Set([...De.map((Z) => gt + Z * C), ...Pt])], $t = ct !== void 0 ? [Math.min(ct, E.x - t / 2)] : De.map((Z) => et - Z * C), Mt = U !== void 0 ? [U] : [...Va.map((Z) => bt + Z), ...n.around(Math.min(O.x, E.x) - t, Math.max(O.x, E.x) + t, O.y, E.y)], me = (Z, Y, ot) => [O, { x: Z, y: O.y }, { x: Z, y: ot }, { x: Y, y: ot }, { x: Y, y: E.y }, E];
    let At = { cost: 1 / 0, rank: 1 / 0, n: 0, x1: xt[0], x2: $t[0], y: Mt[0] };
    const re = /* @__PURE__ */ new Map(), k = (Z, Y) => {
      let ot = re.get(Z);
      return ot === void 0 && re.set(Z, ot = Y()), ot;
    }, A = (Z) => k(`h${Z}`, () => Rn(o, O.y, O.x, Z, T) + n.h(O.y, O.x, Z)), P = (Z) => k(`t${Z}`, () => Rn(o, E.y, Z, E.x, T) + n.h(E.y, Z, E.x)), j = (Z, Y) => k(`u${Z}|${Y}`, () => Ki(i, Z, O.y, Y, T) + n.v(Z, O.y, Y)), L = (Z, Y) => k(`d${Z}|${Y}`, () => Ki(i, Z, Y, E.y, T) + n.v(Z, Y, E.y)), N = (Z, Y) => k(`c${Z.x}|${Z.y}|${Y.x}|${Y.y}`, () => u(T, [Z, Y])), [V, X] = [Math.min(...xt, ...$t), Math.max(...xt, ...$t)], rt = /* @__PURE__ */ new Map(), K = (Z, Y, ot) => {
      let Et = rt.get(Z);
      if (!Et) {
        rt.set(Z, Et = []);
        for (const [Ie, rn] of i) {
          if (!p(Ie, V, X)) continue;
          const Le = /* @__PURE__ */ new Set();
          for (const le of rn)
            le.net !== T && !Le.has(le.net) && p(Z, le.lo, le.hi) && (Le.add(le.net), Et.push(Ie));
        }
      }
      const [pt, Bt] = [Math.min(Y, ot), Math.max(Y, ot)];
      let an = 0;
      for (const Ie of Et) p(Ie, pt, Bt) && an++;
      return an;
    }, ht = (Z) => {
      for (const Y of Z)
        for (const ot of xt)
          for (const Et of $t) {
            const pt = A(ot) + j(ot, Y) + Rn(o, Y, Math.min(ot, Et), Math.max(ot, Et), T) + n.h(Y, ot, Et) + L(Et, Y) + P(Et) + Ka * pe(Y);
            if (pt > At.cost) continue;
            const [Bt, an, Ie, rn] = [{ x: ot, y: O.y }, { x: ot, y: Y }, { x: Et, y: Y }, { x: Et, y: E.y }], Le = N(O, Bt) + N(Bt, an) + K(Y, ot, Et) + N(Ie, rn) + N(rn, E);
            if (pt === At.cost && qa * Le >= At.rank) continue;
            const le = qa * Le + d(T, me(ot, Et, Y)) + (Pt.size && !Pt.has(ot) ? vd : 0);
            if ((pt < At.cost || le < At.rank) && (At = { cost: pt, rank: le, n: Le, x1: ot, x2: Et, y: Y }), pt === 0 && le === 0) return !0;
          }
      return !1;
    };
    if (!ht(Mt) && U === void 0 && At.n > 0 && Fs-- > 0) {
      const Z = [];
      for (let Y = Math.ceil((Math.min(O.y, E.y) + C) / C) * C; Y <= Math.max(O.y, E.y) - C; Y += C) Mt.includes(Y) || Z.push(Y);
      ht(Z.sort((Y, ot) => Math.abs(Y - bt) - Math.abs(ot - bt)));
    }
    return a[_] = gn(me(At.x1, At.x2, At.y)), m(a[_], T, _), Jt[_] = At;
  }, ae = [];
  s.forEach((_, O) => {
    a[O] || Wt(O).n > 0 && _.y === void 0 && _.xa === void 0 && _.xb === void 0 && ae.push(O);
  });
  for (let _ = 0, O = ae.length > 0; _ < 2 && O; _++) {
    O = !1;
    for (const E of ae) {
      const T = a[E];
      b(E), Wt(E), O || (O = T.length !== a[E].length || T.some((U, q) => U.x !== a[E][q].x || U.y !== a[E][q].y));
    }
  }
  const Ws = (_, O) => {
    for (let E = 0; E < _.length - 1; E++)
      for (let T = 0; T < O.length - 1; T++) {
        const [U, q, ct, at] = _[E].y === _[E + 1].y ? [_[E], _[E + 1], O[T], O[T + 1]] : [O[T], O[T + 1], _[E], _[E + 1]];
        if (!(U.y !== q.y || ct.x !== at.x) && p(ct.x, Math.min(U.x, q.x), Math.max(U.x, q.x)) && p(U.y, Math.min(ct.y, at.y), Math.max(ct.y, at.y)))
          return !0;
      }
    return !1;
  };
  let cs = 6;
  for (let _ = 0; _ < ae.length; _++)
    for (let O = _ + 1; O < ae.length && cs > 0; O++) {
      const [E, T] = [ae[_], ae[O]];
      if (s[E].net === s[T].net || !Ws(a[E], a[T])) continue;
      cs--;
      const U = () => u(s[E].net, a[E]) + u(s[T].net, a[T]), [q, ct, at, gt, et, bt] = [U(), Jt[E].cost + Jt[T].cost, a[E], a[T], Jt[E], Jt[T]];
      b(E), b(T), Wt(T), Wt(E), !(U() < q && Jt[E].cost + Jt[T].cost <= ct) && ([Jt[E], Jt[T]] = [et, bt], b(E), b(T), a[E] = at, a[T] = gt, m(at, s[E].net, E), m(gt, s[T].net, T));
    }
  return { routes: a, junctions: Ed(s.map((_) => _.net), a) };
}
function Xa(s, t, e = dt / 2) {
  const n = s.flatMap((o, a) => o.slice(1).map((r, c) => ({ net: t[a], p: o[c], q: r }))), i = [];
  for (let o = 0; o < n.length; o++)
    for (let a = o + 1; a < n.length; a++) {
      const [r, c] = [n[o], n[a]];
      if (r.net === c.net) continue;
      const h = r.p.y === r.q.y && c.p.y === c.q.y && Math.abs(r.p.y - c.p.y) < e, p = !h && r.p.x === r.q.x && c.p.x === c.q.x && Math.abs(r.p.x - c.p.x) < e;
      if (!h && !p) continue;
      const d = h ? "x" : "y", u = Math.max(Math.min(r.p[d], r.q[d]), Math.min(c.p[d], c.q[d])), m = Math.min(Math.max(r.p[d], r.q[d]), Math.max(c.p[d], c.q[d]));
      m - u > 0.5 && i.push({ dir: h ? "h" : "v", c: h ? r.p.y : r.p.x, lo: u, hi: m });
    }
  return i;
}
function kd(s, t, e, n, i = dt) {
  const o = /* @__PURE__ */ new Map();
  t.forEach((c, h) => {
    const p = `${c}|${e[h][1]}`;
    (o.get(p) ?? o.set(p, []).get(p)).push(h);
  });
  const a = (c, h, p, d, u, m) => (o.get(`${c}|${h}`) ?? []).some((b) => {
    const f = s[b];
    for (let g = 0; g < f.length - 1; g++) {
      const [v, x] = [f[g], f[g + 1]];
      if (p ? v.y !== x.y || Math.abs(v.y - d) > 0.5 : v.x !== x.x || Math.abs(v.x - d) > 0.5) continue;
      const [w, S] = p ? [Math.min(v.x, x.x), Math.max(v.x, x.x)] : [Math.min(v.y, x.y), Math.max(v.y, x.y)];
      if (w <= u + 0.5 && m - 0.5 <= S) return !0;
    }
    return !1;
  }), r = [];
  for (let c = 0; c < s.length; c++) {
    const h = s[c];
    for (let p = 0; p < h.length - 1; p++) {
      const [d, u] = [h[p], h[p + 1]], m = d.y === u.y;
      for (const { id: b, r: f } of n) {
        if (b === e[c][0] || b === e[c][1]) continue;
        const [g, v, x, w] = [f.x - i, f.x + f.w + i, f.y - i, f.y + f.h + i], [S, $] = m ? [Math.max(Math.min(d.x, u.x), g), Math.min(Math.max(d.x, u.x), v)] : [Math.max(Math.min(d.y, u.y), x), Math.min(Math.max(d.y, u.y), w)];
        (m ? x + 0.5 < d.y && d.y < w - 0.5 : g + 0.5 < d.x && d.x < v - 0.5) && $ - S > i + 0.5 && !a(t[c], b, m, m ? d.y : d.x, S, $) && r.push({ dir: m ? "h" : "v", c: m ? d.y : d.x, r: f, id: b, n: c });
      }
    }
  }
  return r;
}
function Sd(s, t) {
  const e = [];
  return s.forEach((n, i) => {
    for (let o = 0; o < n.length - 1; o++) {
      const [a, r] = [n[o], n[o + 1]], c = a.y === r.y;
      for (const { id: h, r: p } of t)
        (c ? p.y + 0.5 < a.y && a.y < p.y + p.h - 0.5 && Math.max(a.x, r.x) > p.x + 0.5 && Math.min(a.x, r.x) < p.x + p.w - 0.5 : p.x + 0.5 < a.x && a.x < p.x + p.w - 0.5 && Math.max(a.y, r.y) > p.y + 0.5 && Math.min(a.y, r.y) < p.y + p.h - 0.5) && e.push({ dir: c ? "h" : "v", c: c ? a.y : a.x, r: p, id: h, n: i });
    }
  }), e;
}
function Md(s) {
  const t = [];
  for (const e of s)
    for (let n = 0; n < e.length - 1; n++) {
      const [i, o] = [e[n], e[n + 1]];
      i.y === o.y && i.x !== o.x && pe(i.y) ? t.push({ dir: "h", c: i.y }) : i.x === o.x && i.y !== o.y && pe(i.x) && t.push({ dir: "v", c: i.x });
    }
  return t;
}
function Ed(s, t) {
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
        const p = `${h.x},${h.y}`;
        if (r.has(p)) continue;
        r.add(p);
        const d = /* @__PURE__ */ new Set();
        for (const [u, m] of a)
          if (u.x === m.x && Math.abs(u.x - h.x) < 0.5) {
            const b = Math.min(u.y, m.y), f = Math.max(u.y, m.y);
            h.y >= b - 0.5 && h.y <= f + 0.5 && (b < h.y - 0.5 && d.add("u"), f > h.y + 0.5 && d.add("d"));
          } else if (u.y === m.y && Math.abs(u.y - h.y) < 0.5) {
            const b = Math.min(u.x, m.x), f = Math.max(u.x, m.x);
            h.x >= b - 0.5 && h.x <= f + 0.5 && (b < h.x - 0.5 && d.add("l"), f > h.x + 0.5 && d.add("r"));
          }
        d.size >= 3 && n.push({ x: h.x, y: h.y, net: i });
      }
  }
  return n;
}
function Ja(s, t) {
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
function gn(s) {
  return s.filter((t, e) => e === 0 || t.x !== s[e - 1].x || t.y !== s[e - 1].y);
}
const es = 5, ns = 6;
function Xl(s, t = es, e = ns) {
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
      const p = c(h);
      let d = h;
      for (; p && d + 1 < o.length - 1 && c(d + 1) === p; ) d++;
      if (!p) {
        h++;
        continue;
      }
      const [u, m] = [o[h], o[d + 1]], b = (S) => S > 0 && S < o.length - 1 ? _d : e + t, [f, g] = p > 0 ? [h, d + 1] : [d + 1, h], v = Math.min(u.x, m.x) + b(f), x = Math.max(u.x, m.x) - b(g), w = [];
      for (let S = i(v); S < n.length && n[S].x < x; S++) {
        const $ = n[S];
        $.net !== a && u.y > $.y1 + 1 && u.y < $.y2 - 1 && w.push($.x);
      }
      w.sort((S, $) => p * (S - $));
      for (const [S, $] of w.entries()) {
        if (S > 0 && Math.abs($ - w[S - 1]) <= 2 * t) continue;
        let B = h;
        for (; B < d && p * ($ - o[B + 1].x) > 0; ) B++;
        r[B].push($);
      }
      h = d + 1;
    }
    return r;
  });
}
function Ad(s, t, e = es, n = ns) {
  const i = s.map((r, c) => ({ pts: r, net: t[c] })), o = Xl(i, e, n), a = [];
  return i.forEach(
    ({ pts: r }, c) => o[c].forEach((h, p) => {
      const [d, u] = [r[p], r[p + 1]];
      for (const m of h)
        p > 0 && r[p - 1].x === d.x && Math.abs(m - d.x) < n + e ? a.push({ corner: d.x, x: m }) : p + 1 < r.length - 1 && r[p + 2].x === u.x && Math.abs(u.x - m) < n + e && a.push({ corner: u.x, x: m });
    })
  ), a;
}
function Za(s, t = ns, e, n = es, i) {
  const o = gn(s);
  if (o.length < 2) return "";
  const a = Ro(o, e, t, n);
  let r = `M${o[0].x} ${o[0].y}`;
  const c = (p) => {
    for (const d of a.segs[p] ?? []) r += d.lead + d.arc;
  };
  for (let p = 1; p < o.length - 1; p++) {
    c(p - 1);
    const [d, u, m] = [o[p - 1], o[p], o[p + 1]], b = Math.hypot(u.x - d.x, u.y - d.y), f = Math.hypot(m.x - u.x, m.y - u.y), g = Math.min(t, b / 2, f / 2);
    if (d.x === u.x && u.x === m.x || d.y === u.y && u.y === m.y) continue;
    if (g <= 0 || i != null && i.has(`${u.x},${u.y}`) || a.merged.has(p)) {
      r += `L${u.x} ${u.y}`;
      continue;
    }
    const v = u.x - Math.sign(u.x - d.x) * g, x = u.y - Math.sign(u.y - d.y) * g, w = u.x + Math.sign(m.x - u.x) * g, S = u.y + Math.sign(m.y - u.y) * g;
    r += `L${v} ${x}Q${u.x} ${u.y} ${w} ${S}`;
  }
  c(o.length - 2);
  const h = o[o.length - 1];
  return `${r}L${h.x} ${h.y}`;
}
const _d = 3;
function Ro(s, t, e, n) {
  const i = /* @__PURE__ */ new Set();
  return { segs: s.slice(0, -1).map((a, r) => {
    const c = s[r + 1], h = t == null ? void 0 : t[r];
    if (!(h != null && h.length) || a.y !== c.y) return [];
    const p = Math.sign(c.x - a.x), d = (m) => p > 0 === m ? 1 : 0, u = [];
    return h.forEach((m, b) => {
      const f = b === 0 && r > 0 && s[r - 1].x === a.x && Math.abs(m - a.x) < e + n, g = !f && b === h.length - 1 && r + 1 < s.length - 1 && s[r + 2].x === c.x && Math.abs(c.x - m) < e + n;
      if (f) {
        const v = s[r - 1].y > a.y, x = m + p * n;
        i.add(r);
        const w = Math.abs(x - a.x) / 2;
        u.push({ x: m, lead: `L${a.x} ${a.y}`, from: a, rx: w, ry: w, sweep: d(v), arc: `A${w} ${w} 0 0 ${d(v)} ${x} ${a.y}` });
      } else if (g) {
        const v = s[r + 2].y < c.y, x = { x: m - p * n, y: a.y };
        i.add(r + 1);
        const w = Math.abs(c.x - x.x) / 2;
        u.push({ x: m, lead: `L${x.x} ${x.y}`, from: x, rx: w, ry: w, sweep: d(v), arc: `A${w} ${w} 0 0 ${d(v)} ${c.x} ${c.y}` });
      } else {
        const v = { x: m - p * n, y: a.y };
        u.push({ x: m, lead: `L${v.x} ${v.y}`, from: v, rx: n, ry: n, sweep: d(!0), arc: `A${n} ${n} 0 0 ${d(!0)} ${m + p * n} ${a.y}` });
      }
    }), u;
  }), merged: i };
}
function Od(s, t, e = es, n = ns) {
  if (!(t != null && t.some((o) => o == null ? void 0 : o.length))) return "";
  const i = gn(s);
  return Ro(i, t, n, e).segs.flat().map((o) => `M${o.from.x} ${o.from.y}${o.arc}`).join("");
}
function Cd(s, t, e = es, n = 50, i = ns) {
  if (!(t != null && t.some((h) => h == null ? void 0 : h.length))) return "";
  const o = gn(s), a = e * Math.cos(n * Math.PI / 180), r = (h) => +h.toFixed(2);
  let c = "";
  for (const h of Ro(o, t, i, e).segs.flat()) {
    const p = h.sweep === 1 ? 1 : -1, d = Math.sign(h.x - h.from.x) || 1, u = h.from.x + d * h.rx, m = d > 0 == p > 0, b = (v) => {
      const x = Math.max(-1, Math.min(1, (v - u) / h.rx));
      return { x: v, y: h.from.y + (m ? -1 : 1) * h.ry * Math.sqrt(1 - x * x) };
    }, f = b(h.x - d * a), g = b(h.x + d * a);
    c += `M${r(f.x)} ${r(f.y)}A${h.rx} ${h.ry} 0 0 ${h.sweep} ${r(g.x)} ${r(g.y)}`;
  }
  return c;
}
function Ya(s, t, e, n) {
  return { x: Math.min(s, e), y: Math.min(t, n), w: Math.abs(e - s), h: Math.abs(n - t) };
}
function Do(s, t) {
  return t.x >= s.x && t.y >= s.y && t.x + t.w <= s.x + s.w && t.y + t.h <= s.y + s.h;
}
function Jl(s, t) {
  return s.x < t.x + t.w && t.x < s.x + s.w && s.y < t.y + t.h && t.y < s.y + s.h;
}
function Zl(s, t, e, n, i = 1, o = _i(s)) {
  if (!o) return "";
  const a = t - Ge * i / 2, r = e - Vn * i / 2;
  return I`<g class="glyph" transform="translate(${a} ${r}) scale(${i})" fill="none" stroke-linecap="round"
      stroke-linejoin="round" pointer-events="none" style="--glyph-color:${n}">
    ${o.axes ? I`<path class="axes" d=${ad} stroke="currentColor" stroke-width=${0.9 / i} opacity="0.45"></path>` : ""}
    ${o.thin ? I`<path class="thin" d=${o.thin} stroke="currentColor" stroke-width=${1 / i} opacity="0.6"></path>` : ""}
    <path class="main" d=${o.main} stroke=${n} stroke-width=${1.6 / Math.sqrt(i)}></path>
  </g>`;
}
function Td(s, t = 26) {
  if (!_i(s)) return "";
  const e = t * Vn / Ge;
  return I`<svg width=${t} height=${e} viewBox="-1 -1 ${Ge + 2} ${Vn + 2}" aria-hidden="true">
    ${Zl(s, Ge / 2, Vn / 2, "currentColor")}</svg>`;
}
let Ts = null, Ps = null, Qa = null;
const Pd = /^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/, zd = /^(?:yes|Yes|YES|true|True|TRUE|on|On|ON)$/;
function Nd(s) {
  const t = new s.Type("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: (e) => e !== null && Pd.test(e),
    construct: (e) => zd.test(e),
    predicate: (e) => typeof e == "boolean",
    represent: { lowercase: (e) => e ? "true" : "false" },
    defaultStyle: "lowercase"
  });
  return s.CORE_SCHEMA.extend({ implicit: [t] });
}
function Bd() {
  return Qa ?? (Qa = import("./yaac-js-yaml-D_GngZ8w.js").then((s) => Rd(s.default ?? s))), Qa;
}
function Rd(s) {
  Ts = s, Ps = s && Nd(s);
}
function mo(s) {
  return typeof s == "number" ? Number.isFinite(s) : Array.isArray(s) ? s.every(mo) : s && typeof s == "object" ? Object.values(s).every(mo) : !0;
}
function Yl(s) {
  const t = s.trim();
  try {
    return { ok: !0, value: JSON.parse(t) };
  } catch {
    if (!Ts || !Ps) return { ok: !1 };
  }
  try {
    const e = Ts.load(t, { schema: Ps });
    return e !== null && typeof e == "object" && mo(e) ? { ok: !0, value: e } : { ok: !1 };
  } catch {
    return { ok: !1 };
  }
}
function tr(s) {
  return Ts && Ps && s && typeof s == "object" && !Array.isArray(s) && Object.keys(s).length ? Ts.dump(s, { flowLevel: 1, lineWidth: -1, schema: Ps }).trimEnd() : JSON.stringify(s);
}
const Dd = "PACK", Id = /^[A-Za-z_][A-Za-z0-9_]{0,39}$/;
function Ld(s, t) {
  const e = typeof s == "string" ? s.split(",").map((i) => i.trim()) : [], n = [];
  for (let i = 0; i < t; i++) {
    const o = e[i] ?? "";
    n.push(Id.test(o) && !n.includes(o) ? o : `IN${i + 1}`);
  }
  return n;
}
function Ve(s, t, e) {
  var i, o;
  return s ? (t === "in" ? s.inputs[e] : s.outputs[e]) === "DATA" && !!((o = (i = s.bundles) == null ? void 0 : i[t]) != null && o.includes(e)) : !1;
}
function er(s, t, e) {
  return Ve(s, t, e) ? "bundle" : "";
}
function jd(s, t) {
  var o;
  const e = ((o = s.variadic) == null ? void 0 : o.max) ?? Object.keys(s.inputs).length, n = Ld(t.keys, e), i = { ...s.labels ?? {} };
  return n.forEach((a, r) => {
    a !== `IN${r + 1}` && (i[`IN${r + 1}`] = a);
  }), Object.keys(i).length ? { ...s, labels: i } : s;
}
const fn = "CFG", Kt = "kind", Ae = "preset", Hd = "BLIND_CFG";
function Ql(s, t) {
  const e = t == null ? void 0 : t[Kt];
  return typeof e == "string" && e ? e : String(s.params[Kt] ?? "blind");
}
function Io(s, t) {
  var e;
  return (e = s.schemas) == null ? void 0 : e[Ql(s, t ?? s.params)];
}
function tc(s, t) {
  var a;
  const e = Ql(s, t), n = (a = s.schemas) == null ? void 0 : a[e];
  if (!n) return s;
  const i = {}, o = { [Kt]: s.meta[Kt] ?? {} };
  o[Ae] = { options: ["", ...Object.keys(n.presets)], presets: n.presets };
  for (const [r, c] of Object.entries(n.fields)) {
    const { default: h, ...p } = c;
    i[r] = h, o[r] = p;
  }
  return {
    ...s,
    cfgKind: e,
    params: { [Kt]: e, [Ae]: "", ...i },
    meta: o,
    port_desc: { ...s.port_desc, ...n.texts.preset ? { [Ae]: n.texts.preset } : {}, ...n.texts.fields }
  };
}
function Ud(s) {
  const t = Io(s);
  return t ? t.groups.map((e) => ({
    group: e,
    title: t.texts.groups[e] ?? e,
    keys: Object.keys(s.params).filter((n) => {
      var i;
      return ((i = s.meta[n]) == null ? void 0 : i.group) === e;
    })
  })).filter((e) => e.keys.length) : [];
}
function Fd(s, t) {
  var e;
  return ((e = Io(s)) == null ? void 0 : e.texts.presets[t]) ?? t;
}
function Wd(s, t) {
  var e, n;
  return ((n = (e = s.schemas) == null ? void 0 : e[t]) == null ? void 0 : n.texts.title) ?? t;
}
function ec(s, t) {
  var e, n;
  return ((n = (e = s.meta[Ae]) == null ? void 0 : e.presets) == null ? void 0 : n[t]) ?? {};
}
function Vd(s, t, e) {
  const n = ec(s, t);
  return e in n ? n[e] : s.params[e];
}
function nc(s, t, e) {
  const n = s.params[e], i = ec(s, String(t[Ae] ?? ""));
  return Object.prototype.hasOwnProperty.call(t, e) ? t[e] !== n || e in i ? "set" : null : e in i && i[e] !== n ? "preset" : null;
}
function sc(s) {
  return s.cfg ? Object.keys(s.params).filter((t) => {
    var e;
    return (e = s.meta[t]) == null ? void 0 : e.group;
  }) : [];
}
function Kd(s, t) {
  const e = sc(s);
  if (!e.length) return [];
  if (!t) return [{ group: "", title: "", keys: e }];
  const n = [...new Set(e.map((i) => String(s.meta[i].group)))].filter((i) => !t.groups.includes(i));
  return [...t.groups, ...n].map((i) => ({ group: i, title: t.texts.groups[i] ?? i, keys: e.filter((o) => s.meta[o].group === i) })).filter((i) => i.keys.length);
}
function qd(s, t) {
  var e;
  return (e = s == null ? void 0 : s.fields[t]) == null ? void 0 : e.default;
}
function Gd(s, t, e) {
  return e.filter((n) => nc(s, t, n) !== null);
}
function ic(s) {
  return s.type !== Hd ? s : { ...s, type: fn, params: { [Kt]: "blind", ...s.params ?? {} } };
}
const Xd = ["BOOL", "REAL", "INT", "TEXT", "DATA"], Jd = new Set(
  "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ")
);
function oc(s, t) {
  return /^[A-Za-z][A-Za-z0-9_]*$/.test(s) && !Jd.has(s) && !t.includes(s);
}
function go(s, t, e = []) {
  const n = s == null ? void 0 : s.ports, i = n && typeof n == "object" && !Array.isArray(n) ? n[t] : void 0, o = /* @__PURE__ */ new Set(), a = [];
  for (const r of Array.isArray(i) ? i : []) {
    if (!r || typeof r != "object" || Array.isArray(r)) continue;
    const c = r.name, h = r.type ?? "REAL";
    typeof c != "string" || !oc(c, e) || o.has(c) || !Xd.includes(h) || (o.add(c), a.push({ ...r, type: h }));
  }
  return a;
}
const nr = /* @__PURE__ */ new WeakMap();
function vi(s, t) {
  var u;
  const e = t && "ports" in t ? t : s.params, n = e == null ? void 0 : e.ports, i = n && typeof n == "object" ? nr.get(n) : void 0;
  if (i && i.base === s) return i.entry;
  const o = ((u = s.code) == null ? void 0 : u.reserved) ?? [], a = { in: go(e, "in", o), out: go(e, "out", o) }, r = (m) => Object.fromEntries(a[m].map((b) => [b.name, b.type])), c = {};
  for (const m of [...a.in, ...a.out]) typeof m.desc == "string" && m.desc.trim() && (c[m.name] = m.desc.trim());
  const h = (m) => a[m].filter((b) => b.type === "DATA" && b.bundle === !0).map((b) => b.name), p = { in: h("in"), out: h("out") }, d = { ...s, inputs: r("in"), outputs: r("out"), port_desc: c, bundles: p };
  return n && typeof n == "object" && nr.set(n, { base: s, entry: d }), d;
}
const sr = /* @__PURE__ */ new WeakMap();
function Zd(s, t = {}) {
  const e = s.optional_outputs;
  if (!e) return s;
  const n = (r) => {
    const c = t[e[r]] ?? s.params[e[r]];
    return c != null && c !== 0 && c !== "" && c !== !1;
  }, i = Object.keys(e).map((r) => n(r) ? "1" : "0").join("");
  let o = sr.get(s);
  o || sr.set(s, o = /* @__PURE__ */ new Map());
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
  return (e == null ? void 0 : e.type) === Dd ? jd(e, t.params) : (e == null ? void 0 : e.type) === fn ? tc(e, t.params) : e != null && e.optional_outputs ? Zd(e, t.params) : e != null && e.code ? vi(e, t.params) : e;
}
function Yd(s, t) {
  const e = (n) => go(s, n, t).map((i) => ({ ...i, from: i.name }));
  return { in: e("in"), out: e("out") };
}
function Qd(s, t) {
  const e = new Set([...s.in, ...s.out].map((i) => i.name)), n = t === "in" ? "x" : "y";
  if (!e.has(n)) return n;
  for (let i = 2; ; i++) if (!e.has(`${n}${i}`)) return `${n}${i}`;
}
function tp(s, t, e) {
  return s[t].length >= e ? s : { ...s, [t]: [...s[t], { name: Qd(s, t), type: "REAL" }] };
}
function ep(s, t, e) {
  return { ...s, [t]: s[t].filter((n, i) => i !== e) };
}
function ir(s, t, e, n) {
  const i = [...s[t]], o = e + n;
  return o < 0 || o >= i.length ? s : ([i[e], i[o]] = [i[o], i[e]], { ...s, [t]: i });
}
function np(s, t, e, n) {
  return { ...s, [t]: s[t].map((i, o) => o === e ? { ...i, ...n } : i) };
}
function Gi(s, t) {
  const e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const i of [...s.in, ...s.out]) n.set(i.name, (n.get(i.name) ?? 0) + 1);
  for (const i of ["in", "out"])
    s[i].forEach((o, a) => {
      const r = `${i}:${a}`;
      oc(o.name, t) ? (n.get(o.name) ?? 0) > 1 ? e.set(r, "twice") : i === "in" && o.invalid === "default" && o.default !== void 0 && o.default !== null && !sp(o.type, o.default) && e.set(r, "default") : e.set(r, "name");
    });
  return e;
}
function sp(s, t) {
  return s === "BOOL" ? typeof t == "boolean" || typeof t == "number" : s === "REAL" || s === "INT" ? typeof t == "number" || typeof t == "boolean" : s === "TEXT" ? typeof t == "string" : !0;
}
function Dn(s) {
  const t = (e, n) => {
    const i = { name: e.name, type: e.type };
    n && e.invalid && e.invalid !== "skip" && (i.invalid = e.invalid), n && e.invalid === "default" && e.default !== void 0 && e.default !== null && (i.default = e.default);
    const o = typeof e.desc == "string" ? e.desc.trim() : "";
    return o && (i.desc = o), e.type === "DATA" && e.bundle === !0 && (i.bundle = !0), i;
  };
  return { in: s.in.map((e) => t(e, !0)), out: s.out.map((e) => t(e, !1)) };
}
const bi = "BUNDLE";
function Xi(s) {
  return s.type === "DATA" && s.bundle === !0 ? bi : s.type;
}
function ip(s) {
  return s === bi ? { type: "DATA", bundle: !0 } : { type: s, bundle: void 0 };
}
function op(s, t) {
  const e = (n) => {
    const i = {};
    for (const o of t[n]) i[o.name] = null;
    for (const o of s[n]) o.from !== void 0 && o.from in i && (i[o.from] = o.name);
    return i;
  };
  return { in: e("in"), out: e("out") };
}
function ap(s, t) {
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
function rp(s, t) {
  return t == null ? "" : s === "TEXT" && typeof t == "string" ? t : s === "BOOL" ? t ? "1" : "0" : JSON.stringify(t);
}
function Lo(s, t) {
  return s.max[t] === void 0;
}
function ac(s, t) {
  const e = { ...s.limits };
  if (t && typeof t == "object" && !Array.isArray(t))
    for (const [n, i] of Object.entries(t))
      n in e && typeof i == "number" && (e[n] = Math.round(Math.min(Math.max(i, s.min[n]), s.max[n] ?? 1 / 0)));
  return e;
}
function lp(s, t, e) {
  const n = { ...s }, i = Math.max(t.in.length, t.out.length);
  "ports" in n && i > n.ports && (n.ports = i);
  const o = vo(e);
  return "chars" in n && o > n.chars && (n.chars = o), n;
}
function si(s, t) {
  return Object.fromEntries(Object.entries(t).filter(([e, n]) => e in s.limits && n !== s.limits[e]));
}
function or(s, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [n, i] of Object.entries(t)) {
    const o = s.max[n] ?? 1 / 0;
    (!Number.isInteger(i) || i < s.min[n] || i > o) && e.set(n, Lo(s, n) ? "min" : "range");
  }
  return !e.has("off_ms") && t.off_ms < t.time_ms && e.set("off_ms", "below"), e;
}
function yo(s, t) {
  return Object.fromEntries(Object.entries(si(s, t)).filter(([e]) => !Lo(s, e)));
}
function cp(s, t, e) {
  const n = yo(s, ac(s, t)), i = yo(s, e);
  return Object.entries(i).some(([o, a]) => n[o] !== a);
}
function hp(s) {
  return s.map((t) => {
    const e = /^line (\d+): (.*)$/s.exec(t);
    return e ? { line: Number(e[1]), text: e[2] } : { line: 0, text: t };
  });
}
function vo(s) {
  return [...s].length;
}
function ar(s, t = []) {
  return [
    ...s.filter((e) => e.type === rr).map((e) => e.id),
    ...t.flatMap((e) => e.blocks.filter((n) => n.type === rr).map((n) => `${e.id}/${n.id}`))
  ];
}
const rr = "PY";
function lr(s) {
  return s.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return typeof e == "string" && e.includes(`
`) ? { ...t, params: { ...t.params, code: e.split(`
`) } } : t;
  });
}
function jo(s) {
  return s.map((t) => {
    var n;
    const e = (n = t.params) == null ? void 0 : n.code;
    return Array.isArray(e) && e.every((i) => typeof i == "string") ? { ...t, params: { ...t.params, code: e.join(`
`) } } : t;
  });
}
const dp = /^(r|u|f|b|br|rb|fr|rf)$/i;
function rc(s, t) {
  let e = "", n = 0, i = "";
  const o = (a) => a.replace(/(^|[^\w.])([A-Za-z_]\w*)/g, (r, c, h) => c + t(h));
  for (; n < s.length; ) {
    const a = s[n];
    if (a === "#") {
      const h = s.indexOf(`
`, n), p = h < 0 ? s.length : h;
      e += s.slice(n, p), n = p;
      continue;
    }
    let r = "";
    if (/[A-Za-z_]/.test(a)) {
      let h = n + 1;
      for (; h < s.length && /\w/.test(s[h]); ) h++;
      const p = s.slice(n, h);
      if ((s[h] === '"' || s[h] === "'") && dp.test(p))
        r = p, e += p, n = h;
      else {
        e += i === "." ? p : t(p), i = "a", n = h;
        continue;
      }
    }
    const c = s[n];
    if (c === '"' || c === "'") {
      const h = s.startsWith(c.repeat(3), n), p = h ? c.repeat(3) : c;
      let d = n + p.length;
      for (; d < s.length && !s.startsWith(p, d); ) {
        if (s[d] === "\\") d++;
        else if (!h && s[d] === `
`) break;
        d++;
      }
      d = Math.min(d + p.length, s.length);
      let u = s.slice(n, d);
      /f/i.test(r) && (u = u.replace(/\{\{|\}\}|\{([^{}]*)\}/g, (m, b) => b === void 0 ? m : `{${o(b)}}`)), e += u, i = "a", n = d;
      continue;
    }
    e += a, /\s/.test(a) || (i = a), n++;
  }
  return e;
}
function lc(s) {
  const t = /* @__PURE__ */ new Set();
  return rc(s, (e) => (t.add(e), e)), t;
}
function pp(s, t, e) {
  return !t || t === e || lc(s).has(e) ? s : rc(s, (n) => n === t ? e : n);
}
const bo = "# inputs:", Ho = "# outputs:";
function up(s) {
  const t = (n) => n.map((i) => `${i.name} (${i.type})`).join(", ") || "–", e = `${bo} ${t(s.in)}   outputs: ${t(s.out)}`;
  return e.length <= 88 ? [e] : [`${bo} ${t(s.in)}`, `${Ho} ${t(s.out)}`];
}
function cc(s, t, e = !1) {
  var o, a;
  const n = s.split(`
`);
  let i = 0;
  if ((o = n[0]) != null && o.startsWith(bo)) i = (a = n[1]) != null && a.startsWith(Ho) ? 2 : 1;
  else if (!e) return s;
  return [...up(t), ...n.slice(i)].join(`
`);
}
const fp = { BOOL: "False", REAL: "0.0", INT: "0", TEXT: '""', DATA: "{}" };
function mp(s, t, e, n) {
  var c;
  const i = cc(s, t, !0);
  if (e === "in") return i;
  const o = t.out.find((h) => h.name === n);
  if (!o || lc(s).has(n)) return i;
  const a = i.split(`
`), r = (c = a[1]) != null && c.startsWith(Ho) ? 2 : 1;
  return a.splice(r, 0, `${n} = ${fp[o.type]}`), a.join(`
`);
}
const sn = "USER:", gp = "user", yp = "#5c6bc0";
function Gt(s) {
  return s.startsWith(sn);
}
function Mn(s) {
  return sn + s;
}
function vp(s) {
  if (s.ports) return s.ports;
  const t = new Map(s.blocks.map((n) => [n.id, n])), e = (n) => {
    const i = t.get(n), o = i != null && i.type.endsWith("_BOOL") ? "BOOL" : "REAL";
    return { id: n, label: String((i == null ? void 0 : i.params.name) ?? n), type: o };
  };
  return { inputs: s.inputs.map(e), outputs: s.outputs.map(e) };
}
function bp(s) {
  const { inputs: t, outputs: e } = vp(s), n = new Map(s.blocks.map((a) => [a.id, a])), i = (a) => {
    var c;
    const r = (c = n.get(a.id)) == null ? void 0 : c.params.IN;
    return r ?? Oi(a.type);
  }, o = Object.fromEntries([...t, ...e].map((a) => [a.id, a.label]));
  return {
    type: Mn(s.id),
    category: gp,
    symbol: s.name || s.id,
    color: yp,
    doc: "",
    title: s.name || s.id,
    desc: s.desc ?? "",
    port_desc: {},
    labels: o,
    inputs: Object.fromEntries(t.map((a) => [a.id, a.type])),
    outputs: Object.fromEntries(e.map((a) => [a.id, a.type])),
    params: {},
    input_defaults: Object.fromEntries(t.map((a) => [a.id, i(a)])),
    meta: {}
  };
}
function xp(s, t) {
  return [...s.filter((e) => !Gt(e.type)), ...t.map(bp)];
}
function hc(s) {
  if (!Gt(s.type)) return s.symbol;
  const t = s.symbol.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return (t.length > 1 ? t.map((n) => n[0]).join("") : t[0] ?? s.symbol).slice(0, 3).toUpperCase();
}
function wp(s, t, e) {
  var c, h;
  const n = new Set(t.blocks.filter((p) => p.type === s.type).map((p) => p.id));
  if (!n.size) return s;
  const i = (p, d, u) => {
    const m = Q(e, t.blocks.find((b) => b.id === p));
    return (u === "in" ? m == null ? void 0 : m.inputs[d] : m == null ? void 0 : m.outputs[d]) ?? "REAL";
  }, o = {}, a = {};
  for (const p of t.wires)
    n.has(p.to[0]) && !(p.to[1] in s.inputs) && (o[c = p.to[1]] ?? (o[c] = i(p.from[0], p.from[1], "out"))), n.has(p.from[0]) && !(p.from[1] in s.outputs) && (a[h = p.from[1]] ?? (a[h] = i(p.to[0], p.to[1], "in")));
  const r = [...Object.keys(o), ...Object.keys(a)];
  return r.length ? { ...s, inputs: { ...s.inputs, ...o }, outputs: { ...s.outputs, ...a }, stale: r } : s;
}
const zs = "NET_WEBHOOK";
function dc(s = (t) => crypto.getRandomValues(t)) {
  return Array.from(s(new Uint8Array(16)), (t) => t.toString(16).padStart(2, "0")).join("");
}
function $p(s, t) {
  return `${t.replace(/\/+$/, "")}/api/webhook/${encodeURIComponent(s)}`;
}
function kp(s, t = dc) {
  for (const e of s) e.type === zs && (e.params = { ...e.params, webhook_id: t() });
}
function Sp(s, t) {
  var i;
  if (!t) return 0;
  const e = new Map(t.blocks.filter((o) => o.type === zs).map((o) => {
    var a;
    return [o.id, (a = o.params) == null ? void 0 : a.webhook_id];
  }));
  let n = 0;
  for (const o of s.blocks) {
    const a = e.get(o.id);
    o.type !== zs || (i = o.params) != null && i.webhook_id || typeof a != "string" || !a || (o.params = { ...o.params, webhook_id: a }, n++);
  }
  return n;
}
function dn(s) {
  return new Map(s.map((t) => [t.type, t]));
}
class Mp {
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
    const n = Gt(t) ? t.slice(sn.length).toLowerCase().replace(/[^a-z0-9_]/g, "") : t.toLowerCase().replace(/[^a-z0-9]/g, ""), i = /* @__PURE__ */ new Set([...this.plan.blocks.map((a) => a.id), ...e]);
    let o = 1;
    for (; i.has(`${n}${o}`); ) o++;
    return `${n}${o}`;
  }
  /** Default block for a catalog type at a position (params from catalog defaults). */
  createBlock(t, e, n, i) {
    const o = this.catalog.get(t);
    if (!o) throw new Error(`unknown block type ${t}`);
    const a = o.code ? structuredClone(o.params) : {};
    return t === zs && (a.webhook_id = dc()), { id: this.newId(t, i), type: t, x: e, y: n, params: a };
  }
  wiresOf(t) {
    return this.plan.wires.filter((e) => t.has(e.from[0]) || t.has(e.to[0]));
  }
  blocksIn(t) {
    return this.plan.blocks.filter((e) => {
      const n = ie(e, Q(this.catalog, e));
      return e.type === kt ? Do(t, n) : Jl(t, n);
    }).map((e) => e.id);
  }
  bounds(t) {
    const e = t ? this.plan.blocks.filter((r) => t.has(r.id)) : this.plan.blocks;
    if (!e.length) return { x: 0, y: 0, w: 0, h: 0 };
    let n = 1 / 0, i = 1 / 0, o = -1 / 0, a = -1 / 0;
    for (const r of e) {
      const c = ie(r, Q(this.catalog, r));
      n = Math.min(n, c.x), i = Math.min(i, c.y), o = Math.max(o, c.x + c.w), a = Math.max(a, c.y + c.h);
    }
    return { x: n, y: i, w: o - n, h: a - i };
  }
  toJSON() {
    return structuredClone(this.plan);
  }
}
const Ep = /^[A-Za-z0-9_]+$/;
function pc(s, t, e) {
  return Ep.test(e) ? e !== t && s.block(e) ? l("Block id already used") : null : l("Only letters, digits and _");
}
class Ap {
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
class xi {
  constructor(t, e = []) {
    this.blocks = t, this.wires = e, this.label = l("Add blocks");
  }
  do(t) {
    t.plan.blocks.push(...structuredClone(this.blocks)), t.plan.wires.push(...structuredClone(this.wires));
  }
  undo(t) {
    const e = new Set(this.blocks.map((n) => n.id));
    t.plan.blocks = t.plan.blocks.filter((n) => !e.has(n.id)), t.plan.wires = t.plan.wires.filter((n) => !this.wires.some((i) => Xe(i, n)));
  }
}
class uc {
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
class wi {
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
function Xe(s, t) {
  return s.from[0] === t.from[0] && s.from[1] === t.from[1] && s.to[0] === t.to[0] && s.to[1] === t.to[1];
}
class _p {
  constructor(t, e = 200) {
    this.model = t, this.limit = e, this.done = [], this.undone = [], this.steps = /* @__PURE__ */ new WeakMap();
  }
  /** Keep the undo steps in ``store`` and restore the ones that lead to the current plan. */
  persist(t) {
    for (const e of t.load(this.model.plan)) {
      const n = new lh(e);
      this.steps.set(n, e), this.done.push(n);
    }
    this.store = t, this.markSaved();
  }
  run(t) {
    const e = this.store ? structuredClone(this.model.plan) : null;
    t.do(this.model), e && this.steps.set(t, { label: t.label, d: rh(e, this.model.plan), h: yl(this.model.plan), t: Date.now() }), this.done.push(t), this.done.length > this.limit && this.done.shift(), this.undone = [], this.flush(), this.model.changed();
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
    return this.done.at(-1) instanceof wi;
  }
  /** The next redo step is a move of blocks. */
  get canRedoMove() {
    return this.undone.at(-1) instanceof wi;
  }
  /** True when there are changes since the last ``markSaved``. */
  get dirty() {
    return this.done.at(-1) !== this.savedAt;
  }
  markSaved() {
    this.savedAt = this.done.at(-1), this.savedRev = this.model.plan.rev, this.flush();
  }
}
function Uo(s, t) {
  return s === t || (s === "INT" || s === "BOOL") && t === "REAL";
}
function we(s, t, e, n) {
  const i = s.block(t), o = i && Q(s.catalog, i);
  return n === "in" ? i && te(o, i.params)[e] : o == null ? void 0 : o.outputs[e];
}
function Ji(s, t, e, n) {
  const i = s.block(t);
  return Ve(i && Q(s.catalog, i), n, e);
}
function de(s) {
  return `${s.from[0]}.${s.from[1]}>${s.to[0]}.${s.to[1]}`;
}
function Kn(s) {
  return `${s[0]}.${s[1]}`;
}
function fc(s, t) {
  var e;
  return (e = s.plan.wires.find((n) => Kn(n.from) === t && n.x !== void 0)) == null ? void 0 : e.x;
}
function mc(s, t, e) {
  return s.plan.wires.find((n) => n.to[0] === t && n.to[1] === e);
}
function Op(s, t, e, n) {
  const i = /* @__PURE__ */ new Map();
  for (const r of s.plan.wires)
    r.delay || n && Xe(r, n) || (i.get(r.from[0]) ?? i.set(r.from[0], []).get(r.from[0])).push(r.to[0]);
  const o = /* @__PURE__ */ new Set(), a = [e];
  for (; a.length; ) {
    const r = a.pop();
    if (r === t) return !0;
    o.has(r) || (o.add(r), a.push(...i.get(r) ?? []));
  }
  return !1;
}
function qs(s, t, e, n) {
  if (t.dir === e.dir) return { ok: !1, reason: t.dir === "in" ? l("Two inputs") : l("Two outputs") };
  const [i, o] = t.dir === "out" ? [t, e] : [e, t], a = we(s, i.id, i.name, "out"), r = we(s, o.id, o.name, "in");
  if (!a || !r) return { ok: !1, reason: l("Unknown port") };
  const c = (m) => {
    var b, f, g;
    return !!((g = (f = s.catalog.get(((b = s.block(m.id)) == null ? void 0 : b.type) ?? "")) == null ? void 0 : f.stale) != null && g.includes(m.name));
  };
  if (c(i) || c(o)) return { ok: !1, reason: l("no longer in the block type – remove the wire") };
  if (!Uo(a, r)) return { ok: !1, reason: l("{a} → {b} needs a conversion block", { a, b: r }) };
  const h = { from: [i.id, i.name], to: [o.id, o.name] }, p = mc(s, o.id, o.name), d = p && !(n && Xe(p, n)) ? p : void 0;
  if (d && Xe(d, h)) return { ok: !1, reason: l("Already connected") };
  Op(s, i.id, o.id, d ?? n) && (h.delay = !0);
  const u = fc(s, Kn(h.from));
  return u !== void 0 && (h.x = u), { ok: !0, wire: h, replaces: d };
}
class Ue {
  constructor(t, e, n = l("Change wires")) {
    this.remove = t, this.add = e, this.label = n, this.removedAt = [];
  }
  do(t) {
    this.removedAt = [], t.plan.wires.forEach((e, n) => {
      this.remove.some((i) => Xe(i, e)) && this.removedAt.push({ index: n, wire: e });
    }), t.plan.wires = t.plan.wires.filter((e) => !this.remove.some((n) => Xe(n, e))), t.plan.wires.push(...structuredClone(this.add));
  }
  undo(t) {
    t.plan.wires = t.plan.wires.filter((e) => !this.add.some((n) => Xe(n, e)));
    for (const { index: e, wire: n } of this.removedAt) t.plan.wires.splice(e, 0, n);
  }
}
class Zi {
  constructor(t, e) {
    this.net = t, this.x = e, this.label = l("Move junction"), this.prev = [];
  }
  wires(t) {
    return t.plan.wires.filter((e) => Kn(e.from) === this.net);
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
class fs {
  constructor(t, e, n) {
    this.key = t, this.field = e, this.value = n, this.label = l("Move wire");
  }
  wire(t) {
    return t.plan.wires.find((e) => de(e) === this.key);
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
class Cp {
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
class Hn {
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
const Tp = /* @__PURE__ */ new Set(["code", "ports", "limits"]);
function Oi(s) {
  return s === "TEXT" ? "" : s === "DATA" ? {} : s === "BOOL" ? !1 : 0;
}
function Pp(s) {
  return s === "BOOL" ? "bool" : s === "TEXT" ? "text" : s === "DATA" ? "json" : "number";
}
function zp(s, t, e) {
  var n;
  return e.kind === "entity" || s === "entity_id" ? { kind: "entity" } : (n = e.options) != null && n.length ? { kind: "choice" } : e.kind === "json" || t !== null && typeof t == "object" ? { kind: "json", type: "DATA" } : typeof t == "boolean" ? { kind: "bool", type: "BOOL" } : typeof t == "number" ? { kind: "number", type: "REAL" } : t === null && e.kind === "bool" ? { kind: "optional", type: "BOOL" } : t === null ? { kind: "optional" } : { kind: "text" };
}
function gc(s, t) {
  const e = s.meta.entity_domains;
  return e != null && e.length ? e.includes(String(t.entity_id ?? "").trim().split(".")[0]) : !0;
}
function ii(s, t = {}) {
  const e = Object.values(s.inputs)[0] ?? "REAL", n = Object.entries(s.params).filter(([i]) => {
    var o;
    return !Tp.has(((o = s.meta[i]) == null ? void 0 : o.kind) ?? "");
  }).map(([i, o]) => {
    const a = s.meta[i] ?? {}, r = zp(i, o, a);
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
  for (const [i, o] of Object.entries(te(s, t)))
    n.push({
      key: i,
      kind: Pp(o),
      type: o,
      default: s.input_defaults[i] ?? Oi(o),
      meta: s.meta[i] ?? {},
      desc: s.port_desc[i] ?? "",
      input: !0
    });
  return n;
}
function Ht(s) {
  const t = s.trim().replace(",", ".");
  if (!t || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const e = Number(t);
  return Number.isFinite(e) ? e : null;
}
function cr(s, t) {
  let e;
  if (s.kind === "bool") e = !!t;
  else if (s.kind === "entity" || s.kind === "text" && s.type !== "TEXT") e = String(t).trim();
  else if (s.kind === "text") e = String(t);
  else if (s.kind === "json") {
    const n = String(t).trim();
    if (!n) return { ok: !0, value: void 0 };
    const i = Yl(n);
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
      const i = Ht(n);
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
function Np(s, t, e) {
  const n = s.block(t), i = n && Q(s.catalog, n), o = n && te(i, n.params)[e];
  if (!n || !i || !o) return null;
  const a = Object.prototype.hasOwnProperty.call(n.params, e);
  return { value: a ? n.params[e] : i.input_defaults[e] ?? Oi(o), explicit: a, type: o };
}
const hr = 16;
function Fo(s, t, e) {
  if (!t || t.box || t.category === "ref" || s.type === Ye || s.type === kt) return [];
  const n = [];
  return Object.entries(te(t, s.params)).forEach(([i, o], a) => {
    var m;
    if (!e.has(i)) return;
    const r = Object.prototype.hasOwnProperty.call(s.params, i), c = r ? s.params[i] : t.input_defaults[i] ?? Oi(o), h = o === "TEXT" ? JSON.stringify(c) : vt(c), p = h.length > hr ? `${h.slice(0, hr - 1)}…` : h, d = (m = s.neg) != null && m.includes(i) ? -11 : -7, u = p.length * 6 + 6;
    n.push({ name: i, type: o, explicit: r, full: h, text: p, x: d - u, y: Qt + a * jt + jt / 2 - 7, w: u, h: 14 });
  }), n;
}
function Bp(s, t, e) {
  return Math.max(0, ...Fo(s, t, e).map((n) => -n.x));
}
class Ms {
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
function Rp(s, t, e, n) {
  const i = s.block(t);
  if (!i) return null;
  const o = { ...i.params };
  n === void 0 ? delete o[e] : o[e] = n;
  const a = new Ms(t, { params: o });
  return a.label = l("Constant"), a;
}
function Dp(s, t, e) {
  const n = s.block(t), i = n && Q(s.catalog, n), o = i == null ? void 0 : i.variadic;
  if (!n || !i || !o || e < o.min || e > o.max || e === fi(i, n.params)) return null;
  const a = new Set(Object.keys(te(i, { [$n]: e }))), r = (d) => d in i.inputs && !a.has(d), c = Object.fromEntries(Object.entries(n.params).filter(([d]) => !r(d)));
  e === o.min ? delete c[$n] : c[$n] = e;
  const h = [], p = s.plan.wires.filter((d) => d.to[0] === t && r(d.to[1]));
  return p.length && h.push(new Ue(p, [])), h.push(new Ms(t, { params: c, neg: (n.neg ?? []).filter((d) => !r(d)) })), new Hn(h, e > fi(i, n.params) ? l("Add input") : l("Remove input"));
}
class Ip {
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
function dr(s) {
  const t = {};
  return s.name.trim() || (t.name = l("Name missing")), s.mode !== "event" && s.mode !== "cycle" && (t.mode = l("Unknown mode")), (!Number.isInteger(s.cycle_ms) || s.cycle_ms < 10) && (t.cycle_ms = "Ganze Zahl ab 10 ms"), t;
}
function yc(s, t) {
  if (!t || !("entity_id" in t.params)) return !1;
  if (vc(t)) return !String(s.params.service ?? "").includes(".");
  const e = s.params.entity_id;
  return typeof e != "string" || !e.trim();
}
function vc(s) {
  return !!s && s.inputs.IN === "DATA" && "service" in s.params && "entity_id" in s.params;
}
function Lp(s, t) {
  return s.filter((e) => yc(e, Q(t, e))).length;
}
function oi(s, t) {
  if (s.x0 === s.x1) return null;
  let e = s.y0 + (t - s.x0) * (s.y1 - s.y0) / (s.x1 - s.x0);
  return s.clamp && (e = Math.min(Math.max(e, Math.min(s.y0, s.y1)), Math.max(s.y0, s.y1))), e;
}
function jp(s, t) {
  let e = Math.min(s.x0, s.x1), n = Math.max(s.x0, s.x1);
  t !== void 0 && Number.isFinite(t) && (e = Math.min(e, t), n = Math.max(n, t));
  const i = n - e || Math.abs(e) || 1, o = e - i * 0.25, a = n + i * 0.25, r = [o, a, s.x0, s.x1].map((d) => oi(s, d)).filter((d) => d !== null);
  let c = Math.min(...r, s.y0, s.y1), h = Math.max(...r, s.y0, s.y1);
  const p = h - c || Math.abs(c) || 1;
  return c -= p * 0.1, h += p * 0.1, { xmin: o, xmax: a, ymin: c, ymax: h };
}
function Ns(s, t, e = 5) {
  const n = (t - s) / e;
  if (!(n > 0) || !Number.isFinite(n)) return [s];
  const i = 10 ** Math.floor(Math.log10(n)), o = [1, 2, 2.5, 5, 10].map((r) => r * i).find((r) => r >= n), a = [];
  for (let r = Math.ceil(s / o) * o; r <= t + o * 1e-9; r += o) a.push(Math.round(r / o) * o);
  return a;
}
const $i = 2, Bs = 20;
function Wo(s) {
  return s.replace(/\n/g, ";").split(";").map((t) => t.trim()).filter(Boolean).map((t) => {
    const e = t.indexOf(":");
    return e < 0 ? { x: t, y: "" } : { x: t.slice(0, e).trim(), y: t.slice(e + 1).trim() };
  });
}
function bc(s) {
  return s.map((t) => `${t.x.trim()}:${t.y.trim()}`).join("; ");
}
function We(s) {
  return Ht(s);
}
function yn(s) {
  const t = /* @__PURE__ */ new Map();
  s.forEach((r, c) => {
    We(r.x) === null ? t.set(c, "x") : We(r.y) === null && t.set(c, "y");
  });
  const e = /* @__PURE__ */ new Map();
  s.forEach((r, c) => {
    const h = We(r.x);
    h === null || t.has(c) || (e.has(h) ? (t.set(c, "dup"), t.has(e.get(h)) || t.set(e.get(h), "dup")) : e.set(h, c));
  });
  let n = null;
  s.length < $i ? n = l("At least {n} points", { n: $i }) : s.length > Bs ? n = l("At most {n} points", { n: Bs }) : [...t.values()].some((r) => r === "x" || r === "y") ? n = l("Not a number") : t.size && (n = l("Each x value only once"));
  const i = s.map((r) => ({ x: We(r.x) ?? NaN, y: We(r.y) ?? NaN })), o = i.some((r, c) => c > 0 && r.x < i[c - 1].x);
  return { points: n ? null : [...i].sort((r, c) => r.x - c.x), problems: t, error: n, unsorted: o };
}
function vn(s) {
  const t = (e) => We(e.x) ?? 1 / 0;
  return s.map((e, n) => ({ r: e, i: n })).sort((e, n) => t(e.r) - t(n.r) || e.i - n.i).map((e) => e.r);
}
function Hp(s, t) {
  const e = Wo(s), n = yn(e);
  if (n.error) return { ok: !1, error: n.error };
  const i = n.unsorted ? bc(vn(e)) : s.trim();
  return { ok: !0, value: i === t ? void 0 : i };
}
function Rs(s, t, e = !1) {
  const n = s.length;
  if (!e && t <= s[0].x) return s[0].y;
  if (!e && t >= s[n - 1].x) return s[n - 1].y;
  let i = 1;
  for (; i < n - 1 && t > s[i].x; ) i++;
  const o = s[i - 1], a = s[i];
  return o.y + (a.y - o.y) * (t - o.x) / (a.x - o.x);
}
function pr(s, t = !1, e) {
  let n = Math.min(...s.map((u) => u.x)), i = Math.max(...s.map((u) => u.x));
  e !== void 0 && Number.isFinite(e) && (n = Math.min(n, e), i = Math.max(i, e));
  const o = i - n || Math.abs(n) || 1, a = n - o * 0.08, r = i + o * 0.08, c = [...s.map((u) => u.y), Rs(s, a, t), Rs(s, r, t)];
  let h = Math.min(...c), p = Math.max(...c);
  const d = p - h || Math.abs(h) || 1;
  return h -= d * 0.1, p += d * 0.1, { xmin: a, xmax: r, ymin: h, ymax: p };
}
function ur(s, t, e) {
  const n = Ns(s, t, e);
  return n.length > 1 ? n[1] - n[0] : Math.abs(t - s) / e || 1;
}
function Up(s, t, e) {
  return {
    x: t.left + (e.x - s.xmin) / (s.xmax - s.xmin) * (t.w - t.left - t.right),
    y: t.top + (1 - (e.y - s.ymin) / (s.ymax - s.ymin)) * (t.h - t.top - t.bottom)
  };
}
function fr(s, t, e, n) {
  return {
    x: s.xmin + (e - t.left) / (t.w - t.left - t.right) * (s.xmax - s.xmin),
    y: s.ymin + (1 - (n - t.top) / (t.h - t.top - t.bottom)) * (s.ymax - s.ymin)
  };
}
function Gs(s) {
  return { x: ur(s.xmin, s.xmax, 6) / 5, y: ur(s.ymin, s.ymax, 5) / 5 };
}
function Ke(s, t) {
  if (!(t > 0)) return s;
  const e = Math.max(0, -Math.floor(Math.log10(t)) + 1);
  return Number((Math.round(s / t) * t).toFixed(Math.min(e, 10)));
}
function mr(s, t, e, n, i) {
  var p, d;
  const o = i ? n.x : n.x / 100, a = i ? n.y : n.y / 100;
  let r = Ke(e.x, o);
  const c = (p = s[t - 1]) == null ? void 0 : p.x, h = (d = s[t + 1]) == null ? void 0 : d.x;
  return c !== void 0 && r <= c && (r = Ke(c + o, o)), h !== void 0 && r >= h && (r = Ke(h - o, o)), (c !== void 0 && r <= c || h !== void 0 && r >= h) && (r = s[t].x), { x: r, y: Ke(e.y, a) };
}
function gr(s, t, e) {
  return s.map((n, i) => i === t ? { x: vt(e.x), y: vt(e.y) } : n);
}
function Fp(s, t = { x: 1, y: 1 }) {
  if (s.length >= Bs) return null;
  const n = yn(s).points;
  if (!n) {
    const r = s.map((h) => We(h.x)).filter((h) => h !== null), c = r.length ? Math.max(...r) + 1 : 0;
    return [...s, { x: vt(c), y: s.length && s[s.length - 1].y || "0" }];
  }
  let i = 1;
  for (let r = 2; r < n.length; r++) n[r].x - n[r - 1].x > n[i].x - n[i - 1].x && (i = r);
  const o = Ke((n[i].x + n[i - 1].x) / 2, t.x / 100), a = Ke(Rs(n, o), t.y / 100);
  return vn([...s, { x: vt(o), y: vt(a) }]);
}
function Wp(s, t) {
  return s.length >= Bs || s.some((e) => We(e.x) === t.x) ? null : vn([...s, { x: vt(t.x), y: vt(t.y) }]);
}
function yr(s, t) {
  return s.length <= $i ? s : s.filter((e, n) => n !== t);
}
function Vp(s) {
  const t = yn(Wo(s)).points;
  if (!t) return null;
  const e = t[0].x, n = t[t.length - 1].x, i = t.map((p) => p.y), o = Math.min(...i), a = Math.max(...i), r = (p) => 4 + (p - e) / (n - e) * 18, c = (p) => a === o ? 8 : 13 - (p - o) / (a - o) * 10, h = (p) => Math.round(p * 10) / 10;
  return t.map((p, d) => `${d ? "L" : "M"}${h(r(p.x))} ${h(c(p.y))}`).join("");
}
const xc = "COLOR", Ds = "RGBWW", Vo = ["R", "G", "B"], Kp = { R: "RO", G: "GO", B: "BO" }, qp = 255, Gp = [207, 227, 255], Xp = [255, 217, 160];
function Jp(s) {
  const [t, e, n, i, o, a] = s, r = [t, e, n].map((c, h) => Math.min(255, c + i * Gp[h] / 255 + o * Xp[h] / 255) * (a / 100));
  return Is(r);
}
const Be = {
  type: xc,
  channels: Vo,
  outputs: Kp,
  max: { R: 255, G: 255, B: 255 },
  defaults: { R: 255, G: 255, B: 255 },
  swatch: (s) => Is(s),
  label: (s) => Is(s)
}, Zp = {
  type: Ds,
  channels: ["R", "G", "B", "CW", "WW", "BRI"],
  outputs: { R: "RO", G: "GO", B: "BO", CW: "CWO", WW: "WWO", BRI: "BRIO" },
  max: { R: 255, G: 255, B: 255, CW: 255, WW: 255, BRI: 100 },
  defaults: { R: 255, G: 255, B: 255, CW: 0, WW: 0, BRI: 100 },
  swatch: Jp,
  label: (s) => `${s[5]} %`
}, Yp = { [xc]: Be, [Ds]: Zp };
function Je(s) {
  return Yp[s];
}
function Qp(s) {
  return En(s, 255);
}
function En(s, t) {
  return typeof s != "number" || Number.isNaN(s) ? null : Math.round(Math.min(t, Math.max(0, s)));
}
function Ls(s, t = Be) {
  return t.max[s] ?? 255;
}
function Is(s) {
  return `#${s.map((t) => (Qp(t) ?? 0).toString(16).padStart(2, "0")).join("")}`;
}
function Ko(s) {
  let t = s.trim().replace(/^#/, "");
  return /^[0-9a-f]{3}$/i.test(t) && (t = t.replace(/./g, (e) => e + e)), /^[0-9a-f]{6}$/i.test(t) ? [0, 2, 4].map((e) => parseInt(t.slice(e, e + 2), 16)) : null;
}
function tu(s, t, e = /* @__PURE__ */ new Set(), n = Be) {
  return n.channels.map((i) => {
    if (e.has(i)) return null;
    const o = i in s.params ? s.params[i] : (t == null ? void 0 : t.input_defaults[i]) ?? n.defaults[i];
    return En(o, Ls(i, n));
  });
}
function eu(s, t = Be) {
  return t.channels.map((e) => En(s(t.outputs[e]), Ls(e, t)));
}
function wc(s, t) {
  return s.length === t.channels.length && s.every((e) => e !== null);
}
function Ci(s, t = Be) {
  return wc(s, t) ? t.swatch(s) : null;
}
function qo(s, t = Be) {
  return wc(s, t) ? t.label(s) : null;
}
function $c(s) {
  const t = s.slice(0, 3);
  return t.length === 3 && t.every((e) => e !== null) ? Is(t) : null;
}
function kc(s) {
  const t = Ko(s);
  if (!t) return "#000";
  const [e, n, i] = t;
  return 0.299 * e + 0.587 * n + 0.114 * i > 150 ? "#000" : "#fff";
}
function Sc(s) {
  const { h: t } = Ft(s), e = Bo(s), n = Math.round(Ge * e.scale), i = Math.min(n, t - Qt - 12);
  return { x: Math.round(e.x - n / 2), y: Math.round(e.y - i / 2), w: n, h: i };
}
function nu(s, t = qp, e = 255) {
  const n = typeof s == "string" ? s.trim() : "";
  if (!n) return En(t, e);
  const i = Ht(n);
  return i === null ? null : En(i, e);
}
function su(s, t, e = {}, n = {}, i = Be) {
  return i.channels.map((o) => {
    const a = Ls(o, i);
    if (t.has(o)) return En(e[o], a);
    const r = n[o];
    return nu(s[o], typeof r == "number" ? r : i.defaults[o], a);
  });
}
function Go(s, t, e, n, i = Be) {
  if (t.has(e)) return s;
  const o = En(n, Ls(e, i));
  return o === null ? s : { ...s, [e]: String(o) };
}
function iu(s, t, e, n, i = Be) {
  if (t.has(e)) return s;
  const o = Ht(n);
  return o === null ? { ...s, [e]: n } : Go(s, t, e, o, i);
}
function vr(s, t, e) {
  const n = Ko(e);
  if (!n) return null;
  let i = s;
  return Vo.forEach((o, a) => i = Go(i, t, o, n[a])), i;
}
const Dt = 8, Zn = 3.5;
function ou(s, t) {
  const e = Vp(String(s.params.POINTS ?? t.params.POINTS ?? ""));
  return e ? { axes: !0, main: e } : void 0;
}
function Mc(s) {
  return `M0 ${Qt}V${Dt}a${Dt} ${Dt} 0 0 1 ${Dt} -${Dt}H${s - Dt}a${Dt} ${Dt} 0 0 1 ${Dt} ${Dt}V${Qt}Z`;
}
function au(s, t, e) {
  const n = e - Tl + 2, i = (o, a, r, c) => I`
    <g class="vbtn" data-inputs=${a} transform="translate(${o} ${n})">
      <title>${c}</title>
      <rect width="11" height="10" rx="3"></rect>
      <path d=${r ? "M3 5h5M5.5 2.5v5" : "M3 5h5"}></path>
    </g>`;
  return I`${t < s.max ? i(5, t + 1, !0, l("Add input (max. {n})", { n: s.max })) : ""}${t > s.min ? i(t < s.max ? 19 : 5, t - 1, !1, l("Remove last input")) : ""}`;
}
function Ec(s, t, e, n = !1, i = 0, o = 0, a = t) {
  const r = i + s.x, c = o + s.y;
  return I`<g class="swatch ${t ? "" : n ? "invalid" : "unknown"}">
    <title>${e}</title>
    <rect x=${r} y=${c} width=${s.w} height=${s.h} rx="4" style=${t ? `fill:${t}` : ""}></rect>
    ${t ? I`<text x=${r + s.w / 2} y=${c + s.h - 4} style="fill:${kc(t)}">${a ?? t}</text>` : n ? I`<path d="M${r + 4} ${c + 4}L${r + s.w - 4} ${c + s.h - 4}M${r + s.w - 4} ${c + 4}L${r + 4} ${c + s.h - 4}"></path>` : I`<text class="q" x=${r + s.w / 2} y=${c + s.h / 2 + 4}>?</text>`}
  </g>`;
}
function ru(s, t) {
  return t.type !== Ds ? l("Color {hex}", { hex: Ci(s, t) ?? "" }) : l("Light: RGB {hex}, cold white {cw}, warm white {ww}, brightness {bri} %", {
    hex: $c(s) ?? "",
    cw: s[3] ?? "",
    ww: s[4] ?? "",
    bri: s[5] ?? ""
  });
}
function lu(s, t, e, n) {
  const i = new Set(n.channels.filter((c) => !e.has(c))), o = tu(s, t, i, n), a = Ci(o, n), r = a ? ru(o, n) : l("Color from wired inputs (shown online)");
  return Ec(Sc(t), a, r, !1, 0, 0, qo(o, n));
}
function cu(s, t) {
  const { w: e, h: n } = Il(s.params, s.comment), i = zl(s.params), o = s.comment ? Rl(s.comment, e, i) : [l("Note – double-click to edit")], a = Nl(i), r = Bl(i);
  return I`
    <g class="block note ${t ? "selected" : ""} ${s.comment ? "" : "empty-note"}" data-id=${s.id} transform="translate(${s.x} ${s.y})">
      ${t ? I`<rect class="halo" x="-4" y="-4" width=${e + 8} height=${n + 8} rx="8"></rect>` : ""}
      <rect class="note-bg" width=${e} height=${n} rx="4"></rect>
      <text class="note-text" style=${i === 12 ? "" : `font-size:${i}px;font-weight:${i >= 16 ? 600 : 400}`}>${o.map((c, h) => I`<tspan x="10" y=${r + h * a}>${c}</tspan>`)}</text>
    </g>`;
}
function Ac(s, t, e) {
  const { w: n, h: i } = e ?? Cs(s.params), o = (s.comment ?? "").split(/\r?\n/)[0].trim();
  return I`
    <g class="block frame ${t ? "selected" : ""} ${o ? "" : "empty-frame"}" data-id=${s.id} data-type=${kt}
       transform="translate(${s.x} ${s.y})">
      <title>${o || l("Area")} – ${l("drag at the title or border, double-click: edit")}</title>
      <rect class="frame-bg" width=${n} height=${i} rx="10"></rect>
      <rect class="frame-hit" width=${n} height=${i} rx="10"></rect>
      <rect class="frame-title-hit" width=${n} height=${Pl} rx="10"></rect>
      <text class="frame-title" x="34" y="26">${o || l("Area – double-click to name")}</text>
      ${_c(s.id, 10, 10, !1)}
      ${t ? I`<g class="frame-grip" data-frameresize=${s.id}><title>${l("Drag: resize")}</title>
            <rect x=${n - 14} y=${i - 14} width="18" height="18" fill="transparent"></rect>
            <path d="M${n - 10} ${i - 2} L${n - 2} ${i - 10} M${n - 5} ${i - 2} L${n - 2} ${i - 5}"></path></g>` : ""}
    </g>`;
}
function _c(s, t, e, n) {
  return I`<g class="collapse-btn" data-collapse=${s} transform="translate(${t} ${e})">
    <title>${l(n ? "Expand area" : "Collapse area")}</title>
    <rect width="16" height="16" rx="4"></rect>
    <path d=${n ? "M6 4l4 4-4 4" : "M4 6l4 4 4-4"}></path>
  </g>`;
}
function hu(s, t, e) {
  const n = t.box, { w: i, h: o } = n, a = t.symbol || l("Area"), r = (c) => {
    var u;
    const h = (c.dir === "in" ? t.inputs : t.outputs)[c.name], p = ((u = n.labels) == null ? void 0 : u[c.name]) ?? c.name, d = c.dir === "out";
    return I`
      <g class="port ${c.dir} ${h}" data-port=${c.name} data-dir=${c.dir}>
        <title>${p} (${h})</title>
        <circle class="hit" cx=${c.x} cy=${c.y} r="8"></circle>
        <circle class="dot" cx=${c.x} cy=${c.y} r=${Zn}></circle>
        <text x=${d ? c.x - 8 : c.x + 8} y=${c.y + 3.5} text-anchor=${d ? "end" : "start"}>${p}</text>
      </g>`;
  };
  return I`
    <g class="block area ${e ? "selected" : ""}" data-id=${s.id} data-type=${kt} transform="translate(${s.x} ${s.y})">
      <title>${a} – ${l("collapsed area, double-click: edit")}</title>
      ${n.area ? I`<rect class="area-rest" width=${n.area.w} height=${n.area.h} rx="10"></rect>` : ""}
      ${e ? I`<rect class="halo" x="-4" y="-4" width=${i + 8} height=${o + 8} rx=${Dt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${i} height=${o} rx=${Dt}></rect>
      <rect class="body area-body" width=${i} height=${o} rx=${Dt}></rect>
      <path class="header" d=${Mc(i)} fill=${t.color}></path>
      <text class="symbol" x=${i / 2 + 8} y="14.5">${a}</text>
      ${_c(s.id, 2, 2, !0)}
      ${n.ports.map(r)}
    </g>`;
}
function du(s, t, e, n) {
  const { w: i, h: o } = Ft(t, s.params), a = Object.keys(t.inputs).length > 0, r = o / 2, c = 16, h = a ? i - c - 4 : 4, p = `M${h} ${r - 9} L${h + c} ${r} L${h} ${r + 9} Z`, d = a ? `M0 ${r} H${h}` : `M${h + c} ${r} H${i}`, u = `M${h} ${r - 11} V${r + 11}`, [m, b] = Object.entries(a ? t.inputs : t.outputs)[0], f = a ? 0 : i, g = String(s.params.name ?? "") || "?";
  return I`
    <g class="block ref ${e ? "selected" : ""}" data-id=${s.id} transform="translate(${s.x} ${s.y})">
      <title>${t.title} (${s.type}) – ${s.id}
${t.desc}
${l("Double-click: rename · click target: jump")}</title>
      ${e ? I`<rect class="halo" x="-4" y="2" width=${i + 8} height=${o - 4} rx="6"></rect>` : ""}
      <rect class="ref-hit" x="0" y="4" width=${i} height=${o - 8} fill="transparent"></rect>
      <path class="ref-line" d=${d} style="stroke:${t.color}"></path>
      <path class="ref-line" d=${u} style="stroke:${t.color}"></path>
      <path class="body ref-body" d=${p} style="stroke:${t.color};fill:${t.color}"></path>
      <text class="ref-name" x=${a ? 0 : i} y=${r - 12} style="text-anchor:${a ? "start" : "end"}">${g}</text>
      ${n ? I`<g class="ref-jump ${n.ok ? "" : "bad"}" data-refjump="1"><text x=${a ? 0 : i} y=${r + 22} style="text-anchor:${a ? "start" : "end"}">${n.label}</text></g>` : ""}
      <g class="port ${a ? "in" : "out"} ${b}" data-port=${m} data-dir=${a ? "in" : "out"}>
        <title>${m} (${b})</title>
        <circle class="hit" cx=${f} cy=${r} r="8"></circle>
        <circle class="dot" cx=${f} cy=${r} r=${Zn}></circle>
      </g>
    </g>`;
}
function br(s, t, e) {
  const n = Zn * 1.8;
  return e ? I`<rect class="dot" x=${s - n / 2} y=${t - n / 2} width=${n} height=${n} rx="1.5"></rect>` : I`<circle class="dot" cx=${s} cy=${t} r=${Zn}></circle>`;
}
function xr(s, t, e, n = /* @__PURE__ */ new Set(), i) {
  var w;
  if (s.type === Ye) return cu(s, e);
  if (s.type === kt) return Ac(s, e);
  if ((t == null ? void 0 : t.category) === "ref") return du(s, t, e, i);
  if ((w = t == null ? void 0 : t.box) != null && w.collapsed) return hu(s, t, e);
  const { w: o, h: a } = Ft(t, s.params), r = (t == null ? void 0 : t.color) ?? "#9e9e9e", c = Object.entries(te(t, s.params)), h = Object.entries((t == null ? void 0 : t.outputs) ?? {}), p = new Set(s.neg ?? []), d = yc(s, t), u = vc(t), m = d ? l(u ? "no action" : "no entity") : Ll(s), b = l(u ? "No action set yet – double-click to set one" : "No entity chosen yet – double-click to pick one"), f = t ? `${t.title} (${s.type})
${t.desc}${d ? `
${b}` : ""}` : l("Unknown type {type}", { type: s.type }), g = (S) => Qt + S * jt + jt / 2, v = jl(s.comment), x = a + (m ? 26 : 13);
  return I`
    <g class="block ${e ? "selected" : ""} ${t ? "" : "unknown"} ${d ? "noentity" : ""}" data-id=${s.id} data-type=${s.type}
       transform="translate(${s.x} ${s.y})">
      <title>${f}</title>
      ${e ? I`<rect class="halo" x="-4" y="-4" width=${o + 8} height=${a + 8} rx=${Dt + 4}></rect>` : ""}
      <rect class="shadow" y="2" width=${o} height=${a} rx=${Dt}></rect>
      <rect class="body" width=${o} height=${a} rx=${Dt}></rect>
      <path class="header" d=${Mc(o)} fill=${r}></path>
      <text class="symbol" x=${o / 2} y="14.5">${(t == null ? void 0 : t.symbol) ?? s.type}</text>
      ${t && Je(s.type) ? lu(s, t, n, Je(s.type)) : ""}
      ${t && !Je(s.type) ? (() => {
    const S = Bo(t);
    return Zl(s.type, S.x, S.y, r, S.scale, s.type === "INTERP" ? ou(s, t) : void 0);
  })() : ""}
      <text class="id" x="2" y="-5">${s.id}</text>
      ${t != null && t.variadic ? au(t.variadic, fi(t, s.params), a) : ""}
      ${m ? I`<text class="sub" x=${o / 2} y=${a + 13}>${m}</text>` : ""}
      ${v.length ? I`<text class="comment" x=${o / 2} y=${x}>${v.map(
    (S, $) => I`<tspan x=${o / 2} dy=${$ ? 12 : 0}>${S}</tspan>`
  )}</text>` : ""}
      ${Fo(s, t, n).map(
    (S) => I`<g class="const ${S.type} ${S.explicit ? "explicit" : ""}" data-const=${S.name}>
            <title>${l("Constant {name} = {value}", { name: Lt(t, S.name), value: S.full })}${S.explicit ? "" : ` (${l("default")})`}
${S.type === "BOOL" ? l("Click: toggle") : l("Click: change")}</title>
            <rect x=${S.x} y=${S.y} width=${S.w} height=${S.h} rx="4"></rect>
            <text x=${S.x + S.w - 3} y=${S.y + 10.5} text-anchor="end">${S.text}</text>
          </g>`
  )}
      ${c.map(
    ([S, $], B) => {
      var D, M;
      return I`
          <g class="port in ${$} ${er(t, "in", S)} ${(D = t == null ? void 0 : t.stale) != null && D.includes(S) ? "stale" : ""}" data-port=${S} data-dir="in">
            <title>${(M = t == null ? void 0 : t.stale) != null && M.includes(S) ? `${S}: ${l("no longer in the block type – remove the wire")}` : `${Fa(t, S, Ve(t, "in", S) ? l("DATA bundle") : $)}${$ === "BOOL" ? `
${l("Double-click: negate")}` : ""}`}</title>
            <circle class="hit" cx="0" cy=${g(B)} r="8"></circle>
            ${p.has(S) ? I`<circle class="neg" cx=${-Zn - 1} cy=${g(B)} r=${Zn + 0.5}></circle>` : br(0, g(B), Ve(t, "in", S))}
            <text x="8" y=${g(B) + 3.5}>${Lt(t, S)}</text>
          </g>`;
    }
  )}
      ${h.map(
    ([S, $], B) => {
      var D, M;
      return I`
          <g class="port out ${$} ${er(t, "out", S)} ${(D = t == null ? void 0 : t.stale) != null && D.includes(S) ? "stale" : ""}" data-port=${S} data-dir="out">
            <title>${(M = t == null ? void 0 : t.stale) != null && M.includes(S) ? `${S}: ${l("no longer in the block type – remove the wire")}` : Fa(t, S, Ve(t, "out", S) ? l("DATA bundle") : $)}</title>
            <circle class="hit" cx=${o} cy=${g(B)} r="8"></circle>
            ${br(o, g(B), Ve(t, "out", S))}
            <text x=${o - 8} y=${g(B) + 3.5} text-anchor="end">${Lt(t, S)}</text>
          </g>`;
    }
  )}
    </g>`;
}
const pu = 8;
function Oc(s, t, e) {
  var n;
  return (n = Object.entries(te(s, t)).find(([, i]) => Uo(e, i))) == null ? void 0 : n[0];
}
function uu(s, t, e) {
  const n = e.trim().toLowerCase(), i = (o) => !n || o.type.toLowerCase().startsWith(n) || o.symbol.toLowerCase() === n ? 0 : o.title.toLowerCase().startsWith(n) ? 1 : `${o.type} ${o.symbol} ${o.title} ${o.desc}`.toLowerCase().includes(n) ? 2 : 3;
  return s.filter((o) => o.type !== Ye && o.type !== kt && Oc(o, o.params, t) !== void 0).map((o, a) => ({ e: o, r: i(o), i: a })).filter((o) => o.r < 3).sort((o, a) => o.r - a.r || o.i - a.i).slice(0, pu).map((o) => o.e);
}
function fu(s, t, e, n, i, o) {
  const a = Ct({ ...s, x: 0, y: 0 }, t).find((p) => p.dir === "in" && p.name === e), r = Math.ceil((n.x + 3 * C) / C) * C;
  let c = n.y - a.y;
  const h = (p) => !o.some((d) => r < d.x + d.w + dt && d.x < r + i.w + dt && p < d.y + d.h + 2 * dt && d.y < p + i.h + 2 * dt);
  for (let p = 0; p < 50 && !h(c); p++) c += C;
  return { x: r, y: c };
}
const mu = 250, gu = 30;
class yu {
  constructor() {
    this.last = -1 / 0, this.mouse = !1;
  }
  route(t) {
    const e = (a) => t.deltaMode === 1 ? a * gu : t.deltaMode === 2 ? a * 400 : a, n = e(t.deltaX), i = e(t.deltaY), o = t.timeStamp - this.last > mu;
    return this.last = t.timeStamp, t.ctrlKey || t.metaKey ? { kind: "zoom", dy: i } : t.shiftKey ? { kind: "pan", dx: -(n || i), dy: 0 } : (o && (this.mouse = vu(t)), this.mouse ? { kind: "zoom", dy: i } : { kind: "pan", dx: -n, dy: -i });
  }
}
function vu(s) {
  if (s.deltaMode !== 0) return !0;
  if (s.deltaX !== 0) return !1;
  const t = s.wheelDeltaY;
  return t ? Math.abs(t) % 120 === 0 : Number.isInteger(s.deltaY) && Math.abs(s.deltaY) >= 50;
}
function bu(s) {
  const t = s.cpu_pct;
  return `${t >= 1 ? t.toFixed(1) : t >= 0.01 ? t.toFixed(3) : t > 0 ? "<0.01" : "0"} % CPU`;
}
function xu(s) {
  return [
    "Rechenzeit dieses Plans (letzte Minute, Anteil eines CPU-Kerns)",
    `${s.runs_per_min} Auswertungen/min, ${s.ms_per_min} ms/min`,
    `Ø ${s.avg_ms} ms, max ${s.max_ms} ms je Auswertung`
  ].join(`
`);
}
const qn = (s, t) => `${s}.${t}`;
function ai(s) {
  const t = Math.max(0, Math.ceil(s));
  if (t < 60) return `${t} s`;
  const e = Math.floor(t / 3600), n = Math.floor(t % 3600 / 60), i = String(t % 60).padStart(2, "0");
  return e ? `${e}:${String(n).padStart(2, "0")}:${i}` : `${n}:${i}`;
}
class Ti {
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
    return this.values.get(qn(t, e));
  }
  forced(t, e) {
    return this.forces.has(qn(t, e));
  }
  /** Output in persisted manual mode (and not overridden by a live force). */
  hand(t, e) {
    return this.hands.has(qn(t, e)) && !this.forced(t, e);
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
function bn(s, t) {
  if (s == null) return "?";
  if (typeof s == "boolean") return s ? "1" : "0";
  if (typeof s == "number") {
    if (!Number.isFinite(s) || t === "INT" || Number.isInteger(s)) return String(s);
    const e = Math.abs(s), n = e >= 100 ? 1 : e >= 1 ? 2 : 3;
    return String(Number(s.toFixed(n)));
  }
  return Cc(typeof s == "string" ? `"${s}"` : JSON.stringify(s), wu);
}
const wu = 24;
function Cc(s, t) {
  return s.length > t ? `${s.slice(0, t - 1)}…` : s;
}
function Xs(s) {
  return s === !0 ? "on" : s === !1 ? "off" : "";
}
function wr(s, t) {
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
function $u(s, t) {
  const e = typeof s == "boolean" ? Number(s) : typeof s == "number" ? s : Number(s);
  return Number.isFinite(e) ? Math.min(t - 1, Math.max(0, Math.round(e))) : 0;
}
function ku(s, t, e = []) {
  const n = `${t}/`, i = new Ti(), o = (r, c) => {
    for (const [h, p] of r) h.startsWith(n) && c.set(h.slice(n.length), p);
  };
  o(s.values, i.values), o(s.blocks, i.blocks), o(s.forces, i.forces), o(s.hands, i.hands), o(s.timers, i.timers), o(s.errors, i.errors);
  const a = ["error", "invalid", "ok"];
  for (const r of e) {
    for (const p of r.outputs)
      for (const d of [i.values, i.forces, i.hands]) {
        const u = d.get(qn(`${r.id}/${p}`, "OUT"));
        u !== void 0 && !d.has(qn(r.id, p)) && d.set(qn(r.id, p), u);
      }
    let c;
    for (const [p, d] of i.blocks)
      !p.startsWith(`${r.id}/`) || !a.includes(d) || (!c || a.indexOf(d) < a.indexOf(c)) && (c = d);
    c && !i.blocks.has(r.id) && i.blocks.set(r.id, c);
    const h = [...i.errors].find(([p]) => p.startsWith(`${r.id}/`));
    h && !i.errors.has(r.id) && i.errors.set(r.id, h[1]);
  }
  return i.skew = s.skew, i.frozenNow = s.frozenNow, i.status = s.status, i.error = s.error, i.load = s.load, i.version = s.version, i;
}
const Su = {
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
function lt(s, t = 18) {
  return I`<svg class="icon" width=${t} height=${t} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${Su[s] ?? ""}></path></svg>`;
}
const $r = [
  { id: "1 h", s: 3600 },
  { id: "6 h", s: 6 * 3600 },
  { id: "24 h", s: 24 * 3600 },
  { id: "7 d", s: 168 * 3600 }
], Tc = [5, 20, 60, 180], Mu = 20;
function Eu(s) {
  const t = Number(s);
  return Tc.includes(t) ? t : Mu;
}
function Au(s, t) {
  let e = 0, n = s.length - 1, i = -1;
  for (; e <= n; ) {
    const o = e + n >> 1;
    s[o][0] <= t ? (i = o, e = o + 1) : n = o - 1;
  }
  return i;
}
function _u(s, t) {
  if (!s) return;
  const e = Au(s, t);
  return e < 0 ? void 0 : s[e][1];
}
function kr(s, t) {
  const e = new Ti();
  for (const [n, i] of Object.entries(s.series)) {
    const o = _u(i, t);
    o !== void 0 && e.values.set(n, o);
  }
  for (const [n, i] of Object.entries(s.status)) e.blocks.set(n, i);
  return e.status = s.error && s.error_t !== null && t >= s.error_t ? "error" : "running", e.error = e.status === "error" ? s.error : null, e.version = Math.round(t), e;
}
function Pc(s) {
  return !!(s != null && s.length) && s.every(([, t]) => t === null || typeof t == "number" || typeof t == "boolean");
}
function Ou(s) {
  return !!(s != null && s.some(([, t]) => typeof t == "boolean")) && s.every(([, t]) => t === null || typeof t == "boolean");
}
const Xo = /^(IN_|REF_IN|FORECAST|PRICES$|NET_(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$)/, Cu = /^(OUT_|NET_(?!(MQTT_IN|UDP_IN|WEBHOOK|SSE|HTTP_POLL|MODBUS_READ)$))/, Tu = 6;
function Pu(s, t) {
  const e = [];
  for (const n of s.blocks)
    if (Xo.test(n.type))
      for (const i of Object.keys(t.series)) i.startsWith(`${n.id}.`) && e.push(i);
  for (const n of s.blocks) Cu.test(n.type) && e.push(`${n.id}.IN`);
  return e.filter((n) => Pc(t.series[n])).slice(0, Tu);
}
function zu(s, t, e, n) {
  if (n === "in") {
    const i = s.wires.find((o) => o.to[0] === t && o.to[1] === e);
    if (i) return `${i.from[0]}.${i.from[1]}`;
  }
  return `${t}.${e}`;
}
function Nu(s, t) {
  return s.includes(t) ? s.filter((e) => e !== t) : [...s, t];
}
function Bu(s, t) {
  const e = /* @__PURE__ */ new Set([s.t0, s.t1]);
  for (const o of t) for (const [a] of s.series[o] ?? []) a >= s.t0 && a <= s.t1 && e.add(a);
  const n = [...e].sort((o, a) => o - a), i = t.map((o) => {
    const a = s.series[o] ?? [], r = [];
    let c = -1;
    for (const h of n) {
      for (; c + 1 < a.length && a[c + 1][0] <= h; ) c++;
      const p = c < 0 ? null : a[c][1];
      r.push(typeof p == "boolean" ? Number(p) : typeof p == "number" && Number.isFinite(p) ? p : null);
    }
    return r;
  });
  return { x: n, ys: i, bool: t.map((o) => Ou(s.series[o])) };
}
function Ru(s, t, e) {
  const n = (a) => new Date(a * 1e3), i = new Intl.DateTimeFormat(e, { hour: "2-digit", minute: "2-digit" }), o = new Intl.DateTimeFormat(e, { day: "numeric", month: "numeric" });
  return t > 2 * 86400 ? s.map((a) => o.format(n(a))) : s.map((a, r) => {
    const c = n(a), h = c.getHours() === 0 && c.getMinutes() === 0;
    return r === 0 || h ? `${i.format(c)}
${o.format(c)}` : i.format(c);
  });
}
function Du(s, t) {
  var e, n;
  return ((e = s.write_counts) == null ? void 0 : e[t]) ?? ((n = s.writes[t]) == null ? void 0 : n.length) ?? 0;
}
const Iu = ["constant", "step", "ramp", "sine", "pulse"], Lu = ["constant", "step", "pulse"], zc = 86400, Gn = 31 * zc, Yi = 1e-6, An = {
  constant: { value: 0 },
  step: { from: 0, to: 1, at: 3600 },
  ramp: { from: 0, to: 1, start: 0, duration: 3600 },
  sine: { offset: 0, amplitude: 1, period: zc, phase: 0 },
  pulse: { low: 0, high: 1, period: 3600, width: 600 }
}, Jo = /* @__PURE__ */ new Set(["value", "from", "to", "low", "high", "offset", "amplitude"]);
function ju(s) {
  return Jo.has(s) ? "" : s === "phase" ? "°" : "s";
}
function Nc(s) {
  return {
    constant: l("Constant"),
    step: l("Step"),
    ramp: l("Ramp"),
    sine: l("Sine"),
    pulse: l("Pulse")
  }[s] ?? s;
}
function Hu(s) {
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
function Pi(s) {
  return s === "BOOL" ? Lu : s === "REAL" || s === "INT" ? Iu : [];
}
function Uu(s, t, e) {
  const n = { kind: s };
  for (const [i, o] of Object.entries(An[s])) {
    const a = e == null ? void 0 : e[i];
    a !== void 0 && typeof a != "string" ? n[i] = a : n[i] = t === "BOOL" && Jo.has(i) ? o !== 0 : o;
  }
  return n;
}
function Fu(s, t) {
  var n;
  const e = [];
  for (const i of s.blocks) {
    if (!Xo.test(i.type)) continue;
    const o = (n = t.get(i.type)) == null ? void 0 : n.outputs, a = (o == null ? void 0 : o.OUT) ?? (o == null ? void 0 : o.NOW);
    if (!a || !Pi(a).length) continue;
    const r = i.params.entity_id ?? i.params.name ?? "";
    e.push({ id: i.id, type: a, source: typeof r == "string" ? r : "" });
  }
  return e;
}
function xo(s) {
  var t;
  return ((t = s.sim) == null ? void 0 : t.signals) ?? {};
}
const Zo = (s, t) => {
  var n;
  const e = s[t] ?? ((n = An[s.kind]) == null ? void 0 : n[t]) ?? 0;
  return typeof e == "boolean" ? e ? 1 : 0 : Number(e);
};
function Wu(s, t, e = "REAL") {
  const n = (o) => Zo(s, o);
  let i;
  switch (s.kind) {
    case "step":
      i = t >= n("at") - Yi ? n("to") : n("from");
      break;
    case "ramp": {
      const o = n("start"), a = n("duration");
      a <= 0 ? i = t >= o - Yi ? n("to") : n("from") : t <= o ? i = n("from") : t >= o + a ? i = n("to") : i = n("from") + (n("to") - n("from")) * (t - o) / a;
      break;
    }
    case "sine":
      i = n("offset") + n("amplitude") * Math.sin(2 * Math.PI * t / n("period") + n("phase") * Math.PI / 180);
      break;
    case "pulse": {
      const o = n("period");
      i = ((t + Yi) % o + o) % o < n("width") ? n("high") : n("low");
      break;
    }
    default:
      i = n("value");
  }
  return e === "BOOL" ? i >= 0.5 : e === "INT" ? Math.round(i) : Math.round(i * 1e6) / 1e6;
}
function Vu(s, t, e, n = 120) {
  const i = [];
  for (let o = 0; o <= n; o++) {
    const a = e * o / n, r = Wu(s, a, t);
    i.push([a, typeof r == "boolean" ? Number(r) : r]);
  }
  return i;
}
function Qi(s) {
  const t = (n) => Zo(s, n);
  let e = 3600;
  return s.kind === "sine" || s.kind === "pulse" ? e = 2 * t("period") : s.kind === "step" ? e = 2 * Math.max(t("at"), 1) : s.kind === "ramp" && (e = t("start") + t("duration") * 1.5 + 1), Math.min(Gn, Math.max(60, e || 3600));
}
function Ku(s, t, e) {
  if (!s.length) return "";
  const n = s.map((d) => d[0]), i = s.map((d) => d[1]), o = Math.min(...n), a = Math.max(...n) - o || 1, r = Math.min(...i), c = Math.max(...i), h = 2, p = (d) => c === r ? e / 2 : h + (c - d) / (c - r) * (e - 2 * h);
  return s.map((d, u) => `${u ? "L" : "M"}${((d[0] - o) / a * t).toFixed(1)},${p(d[1]).toFixed(1)}`).join("");
}
function Bc(s, t, e) {
  const n = { kind: s }, i = {};
  for (const o of Object.keys(An[s])) {
    const a = e[o];
    if (typeof a == "boolean") {
      n[o] = t === "BOOL" ? a : Number(a);
      continue;
    }
    const r = Ht(a ?? "");
    r === null ? i[o] = l("A number is needed") : n[o] = r;
  }
  return { spec: n, errors: { ...qu(n, t), ...i } };
}
function qu(s, t) {
  const e = {};
  Pi(t).includes(s.kind) || (e.kind = l("Not available for this input"));
  const n = (i) => Zo(s, i);
  (s.kind === "sine" || s.kind === "pulse") && (n("period") >= 2 && n("period") <= Gn || (e.period = l("Between 2 s and 31 days"))), s.kind === "pulse" && !(n("width") >= 0 && n("width") <= n("period")) && (e.width = l("Between 0 and the period")), s.kind === "ramp" && !(n("duration") >= 0 && n("duration") <= Gn) && (e.duration = l("Between 0 and 31 days"));
  for (const i of ["at", "start"])
    i in An[s.kind] && !(Math.abs(n(i)) <= Gn) && (e[i] = l("At most 31 days"));
  return e;
}
function Rc(s) {
  const t = {};
  for (const e of Object.keys(An[s.kind])) {
    const n = s[e] ?? An[s.kind][e];
    t[e] = typeof n == "boolean" ? n : String(n);
  }
  return t;
}
function Gu(s) {
  const t = (e) => {
    var n;
    return String(s[e] ?? ((n = An[s.kind]) == null ? void 0 : n[e]) ?? "");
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
function Xu(s, t) {
  const e = {};
  for (const n of /* @__PURE__ */ new Set([...Object.keys(s), ...Object.keys(t)]))
    JSON.stringify(s[n] ?? null) !== JSON.stringify(t[n] ?? null) && (e[n] = t[n] ?? null);
  return e;
}
class Ju {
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
function Sr(s) {
  return s.startsWith("signal:") ? l("test signal ({kind})", { kind: Nc(s.slice(7)) }) : s.startsWith("ref:") ? l("replayed from plan {id}", { id: s.slice(4) }) : s === "perfect_forecast" ? l("forecast = the measured values (perfect forecast)") : s === "forecast_frozen" ? l("forecast fetched at the start, not refreshed during the simulation") : s;
}
function to(s) {
  const t = new Date(s * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())}T${e(t.getHours())}:${e(t.getMinutes())}`;
}
function Zu(s) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(s)) return null;
  const t = new Date(s).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1e3) : null;
}
function Yu(s, t) {
  return s === null ? l("Choose a date and time") : s >= t ? l("The start must be in the past") : s < t - Gn ? l("The start can be at most 31 days back") : "";
}
function Qu(s, t) {
  const e = {};
  for (const n of s) {
    const i = t[n.id];
    e[n.id] = i && Pi(n.type).includes(i.kind) ? { kind: i.kind, raw: Rc(i) } : { kind: "", raw: {} };
  }
  return e;
}
function tf(s, t, e) {
  if (!t) return { kind: "", raw: {} };
  const n = { kind: t };
  for (const [i, o] of Object.entries(s.raw)) {
    if (!Jo.has(i)) continue;
    const a = typeof o == "boolean" ? o : Ht(o);
    a !== null && (n[i] = a);
  }
  return { kind: t, raw: Rc(Uu(t, e, n)) };
}
function Mr(s, t) {
  const e = {}, n = {};
  for (const i of s) {
    const o = t[i.id];
    if (!(o != null && o.kind)) continue;
    const a = Bc(o.kind, i.type, o.raw);
    e[i.id] = a.spec, Object.keys(a.errors).length && (n[i.id] = a.errors);
  }
  return { signals: e, errors: n };
}
const ef = [1, 10, 60, 600], nf = [
  { label: "+10 min", s: 600 },
  { label: "+1 h", s: 3600 },
  { label: "+1 d", s: 86400 }
];
function sf(s) {
  return s.target === null || s.target <= s.now ? "" : `+${kn(s.target - s.now)}`;
}
function of(s) {
  return !s.done && (s.target ?? s.now) < s.t1;
}
function Yo(s) {
  return l("Block {block} failed at {time}: {text}", { block: s.block, time: $o(s.t), text: s.text });
}
function af(s) {
  var n;
  const t = (n = s.block_errors) == null ? void 0 : n[0];
  if (!t) return null;
  const e = s.block_error_count ?? s.block_errors.length;
  return `${l("Block errors in the backtest: {n}", { n: e })}. ${Yo(t)}`;
}
function rf(s) {
  const t = s.block_errors ?? 0;
  return !t || !s.last_block_error ? null : { label: l("Block errors: {n}", { n: t }), title: Yo(s.last_block_error) };
}
const lf = 6e4;
function cf(s, t) {
  return !!s && s.session !== "" && s.ended === null && t;
}
function hf(s) {
  const t = Object.entries(s.writes).map(([e, n]) => `${e}: ${n}`);
  return t.length || t.push(l("Values the outputs would have written (nothing is written)")), s.write_back && t.push(l("Inputs follow these writes to the entity they read; a value set by hand holds until the next write ({n} updates)", { n: s.fed_back ?? 0 })), s.write_back && s.write_back_from != null && s.now < s.write_back_from && t.push(l("Until the end of the recorded history the inputs play the history")), t.join(`
`);
}
function wo(s) {
  return !!s && Xo.test(s);
}
const Er = { YES: "yes", NO: "no", ALT: "alt" };
function df(s, t, e, n) {
  return s === "ASK" && n === !0 && Er[e] ? { action: "answer", block_id: t, value: Er[e] } : wo(s) && e === "OUT" && n !== null ? { action: "set_input", block_id: t, value: n } : n === null ? { action: "release", block_id: t, port: e } : { action: "force", block_id: t, port: e, value: n };
}
class pf {
  constructor() {
    this.live = new Ti(), this.info = null, this.session = "", this.missing = [], this.assumed = {}, this.ended = null, this.historyEnd = null;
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
    return this.info ? `+${kn(this.info.now - this.info.t0)}` : "";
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
function kn(s) {
  const t = Math.max(0, Math.floor(s)), e = Math.floor(t / 86400), n = t % 86400;
  if (!e) return ai(n);
  const i = Math.floor(n / 3600), o = String(Math.floor(n % 3600 / 60)).padStart(2, "0"), a = String(n % 60).padStart(2, "0");
  return `${e} d ${i}:${o}:${a}`;
}
function $o(s) {
  const t = new Date(s * 1e3), e = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${e(t.getMonth() + 1)}-${e(t.getDate())} ${e(t.getHours())}:${e(t.getMinutes())}:${e(t.getSeconds())}`;
}
function uf(s) {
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
function ff(s, t) {
  return s.from === "now" && s.states === "live" && t ? "live" : "fresh";
}
function mf(s, t) {
  if (s.from === "now") return { start: "now" };
  const e = Zu(s.at), n = Yu(e, t);
  return n ? { error: n } : { start: { at: e } };
}
const gf = 1180, yf = 900, vf = 600, bf = 500;
function Ar(s, t) {
  return { size: s <= vf ? "phone" : s <= gf ? "compact" : "full", short: t > 0 && t <= bf, drawers: s <= yf };
}
function xf(s) {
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
    { action: "snippet", label: "Save selection as snippet", disabled: s.online || !s.selection },
    { action: "deleteSelection", label: "Delete selection", disabled: s.online || !s.selection, danger: !0 },
    null,
    { action: "theme", label: s.theme }
  ];
}
const wf = 0.55;
function $f(s, t) {
  return Math.min(s, t) < 600 ? wf : 0;
}
function kf(s, t) {
  if (!t) return 0;
  const e = Math.round(s - t.height - t.offsetTop);
  return e >= 80 ? e : 0;
}
function Sf(s, t, e) {
  return s === "1" ? !0 : s === "0" ? !1 : t && !e;
}
function Mf(s) {
  return s.live && !s.drill && !s.backtest && !s.revision && !s.locked;
}
const Ef = 10, Dc = 500, Af = 400, _f = 30, Of = 26, Cf = 14;
function ki(s, t, e = Ef) {
  return Math.hypot(t.x - s.x, t.y - s.y) > e;
}
function Tf(s, t, e, n) {
  const i = { x: (s.x + t.x) / 2, y: (s.y + t.y) / 2 }, o = { x: (e.x + n.x) / 2, y: (e.y + n.y) / 2 }, a = Math.hypot(t.x - s.x, t.y - s.y), r = Math.hypot(n.x - e.x, n.y - e.y);
  return { center: o, factor: a > 1 && r > 1 ? r / a : 1, dx: o.x - i.x, dy: o.y - i.y };
}
class Pf {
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
    return this.pts.set(t, e), Tf(a, r, this.pts.get(i), this.pts.get(o));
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
class zf {
  constructor() {
    this.last = null;
  }
  hit(t, e, n) {
    const i = this.last;
    return i && i.key === t && n - i.t < Af && !ki(i.p, e, _f) ? (this.last = null, !0) : (this.last = { key: t, p: e, t: n }, !1);
  }
  reset() {
    this.last = null;
  }
}
function Nf(s, t, e) {
  switch (s.kind) {
    case "block": {
      const n = s.selected && t > 1;
      return [
        { action: "edit", label: "Properties…" },
        { action: "toggleSelect", label: s.selected ? "Remove from selection" : "Add to selection" },
        { action: "copy", label: n ? "Copy selection" : "Copy" },
        { action: "duplicate", label: n ? "Duplicate selection" : "Duplicate" },
        { action: "delete", label: n ? "Delete selection" : "Delete", danger: !0 }
      ];
    }
    case "wire":
      return [{ action: "deleteWire", label: "Delete wire", danger: !0 }];
    case "port":
      return s.dir === "out" ? [{ action: "next", label: "Add next block…" }] : [{ action: "negate", label: "Negate input", disabled: !s.bool }];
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
var Bf = Object.defineProperty, Nt = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Bf(t, e, i), i;
};
const Rf = () => {
  var s;
  return !!((s = window.matchMedia) != null && s.call(window, "(pointer: coarse)").matches);
}, ko = "application/x-yaac-block", So = "application/x-yaac-snippet", aa = class aa extends Ut {
  constructor() {
    super(...arguments), this.liveVersion = 0, this.readonly = !1, this.pick = !1, this.sim = !1, this.fed = /* @__PURE__ */ new Set(), this.locked = !1, this.movable = !1, this.qaText = "", this.qaIndex = 0, this.qaKey = "", this.forceEdit = null, this.frame = 0, this.pinchFrom = null, this.spaceDown = !1, this.pointerId = null, this.autoFit = !1, this.resizer = new ResizeObserver(() => {
      this.autoFit && this.fitNow();
    }), this.lastPortClick = null, this.touch = new Pf(), this.press = null, this.dblTap = new zf(), this.fitCut = !1, this.fitWhole = !1, this.menu = null, this.tip = null, this.tipTimer = 0, this.marqueeNext = !1, this.constEdit = null, this.timerTick = 0, this.onPointerDown = (t) => {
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
      this.editor.tapWiring = e, this.editor.snapPx = e ? Of : Cf;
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
          const d = `b:${n.id}`, u = performance.now();
          if (((r = this.lastPortClick) == null ? void 0 : r.key) === d && u - this.lastPortClick.t < 400) {
            this.lastPortClick = null, this.pointerId = null, this.endPress(), this.live && Gt(((c = this.editor.model.block(n.id)) == null ? void 0 : c.type) ?? "") ? this.dispatchEvent(new CustomEvent("yaac-drill", { detail: { id: n.id }, bubbles: !0, composed: !0 })) : this.readonly || this.requestEdit(n.id);
            return;
          }
          this.lastPortClick = { key: d, t: u };
          const m = t.shiftKey || t.ctrlKey || t.metaKey;
          if (this.sim && !this.readonly && wo((h = this.editor.model.block(n.id)) == null ? void 0 : h.type)) {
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
        if (n.touch && !ki(n.start, e)) return;
        n.moved = ki(n.start, e, 3), n.moved && clearTimeout(n.timer);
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
    }, this.wheelRouter = new yu(), this.onDragOver = (t) => {
      var e, n;
      this.live || ((e = t.dataTransfer) != null && e.types.includes(ko) || (n = t.dataTransfer) != null && n.types.includes(So)) && (t.preventDefault(), t.dataTransfer.dropEffect = "copy");
    }, this.onDrop = (t) => {
      var i, o;
      const e = (i = t.dataTransfer) == null ? void 0 : i.getData(So);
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
      const n = (o = t.dataTransfer) == null ? void 0 : o.getData(ko);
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
          e.shiftBus((t.key === "ArrowLeft" ? -1 : 1) * dt * (t.shiftKey ? 5 : 1));
        else if ((t.key === "ArrowUp" || t.key === "ArrowDown") && !n && !e.selection.size && e.laneHandle())
          e.shiftLane((t.key === "ArrowUp" ? -1 : 1) * dt * (t.shiftKey ? 5 : 1));
        else if (t.key.startsWith("Arrow") && !n) {
          const a = t.shiftKey ? 5 : 1, r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[t.key];
          e.nudge(r[0] * a, r[1] * a);
        } else i === "f" && !n ? this.fit(!0) : i === "a" && !n && !this.live ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : t.key === "Enter" && t.shiftKey && e.singleBlock ? e.openQuickAdd(e.singleBlock) : t.key === "Enter" && e.singleBlock ? this.requestEdit(e.singleBlock) : o = !1;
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
    i && !this.live && !this.locked && t.button === 0 && (o.timer = window.setTimeout(() => this.longPress(o), Dc)), this.press = o;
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
    const i = n.kind === "block" ? { kind: "block", selected: e.selection.has(n.id) } : n.kind === "wire" ? { kind: "wire" } : n.kind === "port" ? { kind: "port", dir: n.dir, bool: n.dir === "out" || we(e.model, ...this.real(n), "in") === "BOOL" } : n.kind === "canvas" ? { kind: "canvas" } : null;
    if (!i) return;
    (c = navigator.vibrate) == null || c.call(navigator, 15);
    const o = Nf(i, e.selection.size, !!this.memo), a = Math.max(8, Math.min(t.start.x, this.clientWidth - 216)), r = Math.max(8, Math.min(t.start.y, this.clientHeight - o.length * 42 - 16));
    this.menu = { x: a, y: r, target: n, items: o, ready: 1 / 0 };
  }
  real(t) {
    const e = this.editor.realPort(t.id, t.port, t.dir);
    return [e.id, e.port];
  }
  menuAction(t, e) {
    const n = this.editor;
    if (this.menu = null, !n) return;
    const i = () => {
      e.kind === "block" && !n.selection.has(e.id) && n.viewSelect(e.id);
    };
    if (t === "edit" && e.kind === "block") this.requestEdit(e.id);
    else if (t === "toggleSelect" && e.kind === "block") n.viewSelect(e.id, !0);
    else if (t === "copy")
      i(), this.copy(!1);
    else if (t === "duplicate") {
      i();
      const o = n.copySelection();
      o && n.paste(o);
    } else t === "delete" ? (i(), n.deleteSelection()) : t === "deleteWire" && e.kind === "wire" ? n.deleteWire(e.key) : t === "negate" && e.kind === "port" ? n.toggleNegation(...this.real(e)) : t === "next" && e.kind === "port" ? n.offerPort(...this.real(e)) : t === "paste" ? this.pasteClip() : t === "selectAll" ? n.selectAll() : t === "marquee" ? this.marqueeNext = !0 : t === "arrange" ? this.dispatchEvent(new CustomEvent("yaac-arrange", { bubbles: !0, composed: !0 })) : t === "fit" && this.fit();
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
        return I`<g class="bus-grip" data-sidegrip=${r.key} data-side=${r.side} transform="translate(${r.x} ${r.y})">
        <title>${l("Drag sideways to move this vertical segment (double-click = automatic)")}</title>
        <rect class="hit" x="-9" y=${-c / 2 - 4} width="18" height=${c + 8}></rect>
        <rect class="pill" x="-4.5" y=${-c / 2} width="9" height=${c} rx="4.5"></rect>
        <path d="M-1.5,-4 V4 M1.5,-4 V4"></path></g>`;
      });
      return I`${a}<g class="bus-grip lane" data-lanegrip=${e.key} transform="translate(${e.x} ${e.y})">
      <title>${l("Drag up or down to move the horizontal segment (arrow keys ↑/↓, Shift = 5 grid steps; double-click = automatic)")}</title>
      <rect class="hit" x=${-o / 2 - 4} y="-9" width=${o + 8} height="18"></rect>
      <rect class="pill" x=${-o / 2} y="-4.5" width=${o} height="9" rx="4.5"></rect>
      <path d="M-4,-1.5 H4 M-4,1.5 H4"></path></g>`;
    }
    const n = t.busHandle();
    if (!n) return "";
    const i = Math.max(14, Math.min(36, n.len - 8));
    return I`<g class="bus-grip" data-busgrip=${n.net} transform="translate(${n.x} ${n.y})">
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
    const n = this.editor, i = Np(n.model, t, e);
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
    const e = t.text.trim(), n = Ht(e);
    return e && n === null ? (this.constEdit = { ...t, error: !0 }, !1) : (this.constEdit = null, this.editor.setConstant(t.id, t.port, e ? n : void 0) && this.requestTune(t.id), this.focus(), !0);
  }
  renderConstEdit() {
    var p;
    const t = this.constEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), i = n && Ct(n, Q(e.model.catalog, n)).find((d) => d.dir === "in" && d.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.scale, a = e.viewport.toScreen({ x: i.x + ((p = n.neg) != null && p.includes(t.port) ? -11 : -7), y: i.y }), r = Math.max(18, Math.round(16 * o)), c = Math.max(56, Math.round(64 * o)), h = `left:${a.x - c}px;top:${a.y - r / 2}px;width:${c}px;height:${r}px;font-size:${Math.max(Rf() ? 16 : 11, 10 * o)}px`;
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
    const e = (n = this.editor) == null ? void 0 : n.fit(t.width, t.height, this.fitWhole ? 0 : $f(t.width, t.height));
    this.fitCut = !!e || this.fitWhole;
  }
  openForce(t, e) {
    var r, c, h;
    const n = this.editor.model.block(t), i = n && ((r = Q(this.editor.model.catalog, n)) == null ? void 0 : r.outputs[e]);
    if (!i) return;
    const o = ((c = this.live) == null ? void 0 : c.forces.get(`${t}.${e}`)) ?? ((h = this.live) == null ? void 0 : h.value(t, e)), a = i === "BOOL" || o === null || o === void 0 ? "" : i === "TEXT" ? String(o) : i === "DATA" ? JSON.stringify(o) : bn(o, i);
    this.forceEdit = { id: t, port: e, type: i, text: a, error: !1 }, i !== "BOOL" && this.updateComplete.then(() => {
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
    return I`${t.shownBlocks.map((e) => {
      const n = Object.entries(e.hand ?? {}).filter(([, a]) => a.on).map(([a]) => a);
      if (!n.length) return "";
      const { w: i } = Ft(Q(t.model.catalog, e), e.params), o = l("MANUAL");
      return I`<g class="hand-badge" pointer-events="none" transform="translate(${e.x + i - 46} ${e.y - 16})">
        <title>${l("Manual mode: {ports}", { ports: n.join(", ") })}</title>
        <rect width="46" height="13" rx="6.5"></rect><text x="23" y="9.5" text-anchor="middle">${o}</text></g>`;
    })}`;
  }
  applyForceText() {
    const t = this.forceEdit, e = wr(t.text, t.type);
    e === null ? this.forceEdit = { ...t, error: !0 } : this.sendForce(e);
  }
  /** Search under an output that was clicked (not dragged): Enter adds the block right of it, wired. */
  renderQuickAdd() {
    const t = this.editor, e = t.quickAdd, n = e && t.model.block(e.id), i = n && Q(t.model.catalog, n), o = i && Ct(n, i).find((f) => f.dir === "out" && f.name === e.port), a = i == null ? void 0 : i.outputs[e.port];
    if (!e || !o || !a)
      return this.qaKey = "", "";
    const r = `${e.id}.${e.port}`;
    this.qaKey !== r && (this.qaKey = r, this.qaText = "", this.qaIndex = 0, this.updateComplete.then(() => {
      var f;
      return (f = this.renderRoot.querySelector(".quick-add input")) == null ? void 0 : f.focus();
    }));
    const c = uu([...t.model.catalog.values()], a, this.qaText), h = Math.min(this.qaIndex, c.length - 1), p = (f) => {
      var g;
      f && (t.addAfter(f.type), t.quickAdd ? (g = this.renderRoot.querySelector(".quick-add input")) == null || g.focus() : this.focus());
    }, d = () => {
      t.closeQuickAdd(), this.focus();
    }, u = t.viewport.toScreen(o), m = Math.max(4, Math.min(u.x + 12, this.clientWidth - 256)), b = Math.max(4, Math.min(u.y + 10, this.clientHeight - 270));
    return y`<div class="quick-add" style="left:${m}px;top:${b}px" @pointerdown=${(f) => f.stopPropagation()}>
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
      ${c.length ? c.map((f, g) => y`<div class="qa-item ${g === h ? "sel" : ""}" @pointerdown=${(v) => v.preventDefault()}
              @click=${() => p(f)} @pointerenter=${() => this.qaIndex = g}>
              <b style="background:${f.color}">${hc(f)}</b><span>${f.title}</span><small>${f.type}</small></div>`) : y`<div class="qa-none">${this.qaText.trim() ? l("No block for {type} matches “{text}”", { type: a, text: this.qaText.trim() }) : l("No block takes {type}", { type: a })}</div>`}
    </div>`;
  }
  renderForcePop() {
    var u, m, b;
    const t = this.forceEdit, e = this.editor, n = t && (e == null ? void 0 : e.model.block(t.id)), i = n && Ct(n, Q(e.model.catalog, n)).find((f) => f.dir === "out" && f.name === t.port);
    if (!t || !i) return "";
    const o = e.viewport.toScreen(i), a = (u = this.live) == null ? void 0 : u.forced(t.id, t.port), r = (m = n.hand) == null ? void 0 : m[t.port], c = this.sim && t.port === "OUT" && wo(n.type), h = l(c ? "Set" : "Force"), p = `${t.id}.${t.port} = ${bn((b = this.live) == null ? void 0 : b.value(t.id, t.port), t.type)}`, d = () => {
      const f = wr(t.text, t.type);
      f === null ? this.forceEdit = { ...t, error: !0 } : this.sendHand({ on: !0, value: f });
    };
    return y`<div class="force-pop" style="left:${o.x + 12}px;top:${o.y + 10}px" @pointerdown=${(f) => f.stopPropagation()}
      @keydown=${(f) => {
      f.stopPropagation(), f.key === "Escape" && (this.forceEdit = null, this.focus());
    }}>
      <span class="t">${p}</span>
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
    return I`${e.shownBlocks.map((o) => {
      const a = Q(e.model.catalog, o);
      if (!a) return "";
      const { w: r, h: c } = Ft(a, o.params), h = t.blockStatus(o.id), d = Object.keys(a.outputs).some((f) => t.forced(o.id, f)) ? "forced" : h === "invalid" || h === "error" ? h : "", u = t.errors.get(o.id), m = u ? Cc(qt(u), 60) : "", b = d === "forced" ? l("Output forced") : d === "invalid" ? l("Invalid: input or output without a valid value") : d === "error" ? u ? qt(u) : l("Error in block") : "";
      return I`<g class="live">
        ${d ? I`<rect class="bstat ${d}" x=${o.x - 3} y=${o.y - 3} width=${r + 6} height=${c + 6} rx="10"><title>${b}</title></rect>` : ""}
        ${u ? I`<g class="block-err" transform="translate(${o.x} ${o.y - 34})"><title>${qt(u)}</title>
            <rect width=${m.length * 5.6 + 10} height="13" rx="4"></rect><text x="5" y="9.5">${m}</text></g>` : ""}
        ${Ct(o, a).filter((f) => f.dir === "out").map((f) => {
        const g = a.outputs[f.name], v = t.value(o.id, f.name), x = t.forced(o.id, f.name), w = t.hand(o.id, f.name), S = `${x ? "F " : w ? "H " : ""}${bn(v, g)}`, $ = S.length * 5.8 + 8, B = `${g} ${g === "BOOL" ? Xs(v) : ""} ${v == null ? "invalid" : ""} ${x ? "forced" : w ? "hand" : ""}`;
        return I`<g class="live-val ${B}" pointer-events="none">
            <rect x=${f.x + 6} y=${f.y - 17} width=${$} height="13" rx="4"></rect>
            <text x=${f.x + 10} y=${f.y - 7.5}>${S}</text></g>`;
      })}
        ${o.type === "SEL" || o.type === "SEL_DATA" ? this.renderSelLive(o, a, t, i) : ""}
        ${Je(o.type) ? this.renderColorLive(o, a, t, Je(o.type)) : ""}
        ${Ct(o, a).filter((f) => f.dir === "in").map((f) => {
        var M;
        const g = i.get(`${o.id}.${f.name}`);
        if (!g) return "";
        const v = a.inputs[f.name] ?? "REAL";
        let x = t.value(g[0], g[1]);
        v === "BOOL" && ((M = o.neg) != null && M.includes(f.name)) && typeof x == "boolean" && (x = !x);
        const w = bn(x, v), S = w.length * 5.8 + 8, $ = n.get(g[0]), B = $ && Ct($, Q(e.model.catalog, $)).find((F) => F.dir === "out" && F.name === g[1]);
        if (B && Math.abs(B.y - f.y) < 1 && f.x - B.x < S + 70) return "";
        const D = `in ${v} ${v === "BOOL" ? Xs(x) : ""} ${x == null ? "invalid" : ""}`;
        return I`<g class="live-val ${D}" pointer-events="none">
            <rect x=${f.x - 6 - S} y=${f.y - 17} width=${S} height="13" rx="4"></rect>
            <text x=${f.x - 2 - S} y=${f.y - 7.5}>${w}</text></g>`;
      })}</g>`;
    })}`;
  }
  /** Running timers (TON/TOF/TP): countdown above the block, progress bar along its bottom edge. */
  renderTimers(t) {
    const e = this.editor, n = Date.now();
    return I`${e.shownBlocks.map((i) => {
      const o = t.timer(i.id, n), a = Q(e.model.catalog, i);
      if (!o || !a) return "";
      const { w: r, h: c } = Ft(a, i.params), h = o.pt > 0 ? Math.min(1, Math.max(0, 1 - o.left / o.pt)) : 1, p = ai(o.left), d = p.length * 5.8 + 20;
      return I`<g class="timer-live" pointer-events="none">
        <title>${l("Timer running: {left} of {pt} left", { left: ai(o.left), pt: ai(o.pt) })}</title>
        <rect class="track" x=${i.x + 3} y=${i.y + c - 4} width=${r - 6} height="2.5" rx="1.25"></rect>
        <rect class="bar" x=${i.x + 3} y=${i.y + c - 4} width=${(r - 6) * h} height="2.5" rx="1.25"></rect>
        <g transform="translate(${i.x + r - d} ${i.y - 17})">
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
  renderColorLive(t, e, n, i) {
    const o = eu((r) => n.value(t.id, r), i), a = Ci(o, i);
    return I`<g class="color-live" pointer-events="none">
      ${Ec(Sc(e), a, "", !a, t.x, t.y, qo(o, i))}</g>`;
  }
  /** SEL online: lever of the pictogram points to the selected input, its label lights up green. */
  renderSelLive(t, e, n, i) {
    const o = Ct(t, e).filter((b) => b.dir === "in" && /^IN\d+$/.test(b.name));
    if (!o.length) return "";
    const a = i.get(`${t.id}.K`), r = a ? n.value(a[0], a[1]) : t.params.K ?? e.input_defaults.K ?? 0, c = $u(r, o.length), h = o[c], p = Bo(e), d = t.x + p.x - Ge * p.scale / 2, u = t.y + p.y - Vn * p.scale / 2, m = o.length > 1 ? 4 + 8 * c / (o.length - 1) : 4;
    return I`<g class="sel-live" pointer-events="none">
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
    const e = this.editor.model, n = (i, o) => {
      var a, r, c;
      return !!((c = (r = e.catalog.get(((a = e.block(i)) == null ? void 0 : a.type) ?? "")) == null ? void 0 : r.stale) != null && c.includes(o));
    };
    return n(t.from[0], t.from[1]) || n(t.to[0], t.to[1]);
  }
  renderWires(t) {
    const e = this.editor, n = this.live, i = Xl(t.lines), o = t.lines.map((h, p) => ({ l: h, d: Od(h.pts, i[p]), gap: Cd(h.pts, i[p]) })).filter((h) => h.d), a = new Set(t.junctions.map((h) => `${h.x},${h.y}`)), r = (h) => e.selection.has(h.from[0]) || e.selection.has(h.to[0]), c = t.lines.map((h, p) => ({ l: h, i: p, flow: r(h.wire) }));
    return c.sort((h, p) => Number(h.flow) - Number(p.flow)), I`${Wi(
      c,
      ({ l: h }) => h.key,
      ({ l: h, i: p, flow: d }) => {
        const u = Za(h.pts, void 0, i[p], void 0, a), m = e.wireSelection.has(h.key), b = !!h.wire.delay, f = n && h.type === "BOOL" ? Xs(n.value(h.wire.from[0], h.wire.from[1])) : "", g = this.staleWire(h.wire) ? "stale" : "";
        return I`<g class="wire-g ${h.type ?? ""} ${h.bundle ? "bundle" : ""} ${m ? "selected" : ""} ${d ? "flow" : ""} ${b ? "delay" : ""} ${f} ${g}" data-wire=${h.key}
          @mouseenter=${() => this.hoverBridge(h.key, !0)} @mouseleave=${() => this.hoverBridge(h.key, !1)}>
          <title>${h.key.replace(">", " → ")}${b ? ` (${l("feedback, delayed by 1 step")})` : ""}
${l("Click: select · drag: branch · Alt+drag: move junction")}</title>
          <path class="wire-hit" d=${u}></path><path class="wire" d=${u}></path></g>`;
      }
    )}
    <g class="bridges" pointer-events="none">
      <path class="bridge-gap" d=${o.map((h) => h.gap).join("")}></path>${o.map(({ l: h, d: p }) => {
      const d = n && h.type === "BOOL" ? Xs(n.value(h.wire.from[0], h.wire.from[1])) : "", u = e.wireSelection.has(h.key);
      return I`<g class="wire-g ${h.type ?? ""} ${h.bundle ? "bundle" : ""} ${u ? "selected" : ""} ${r(h.wire) ? "flow" : ""} ${h.wire.delay ? "delay" : ""} ${d}" data-bridge=${h.key}><path class="wire bridge" d=${p}></path></g>`;
    })}</g>
    ${t.junctions.map(
      (h) => I`<g class="junction ${h.type ?? ""} ${h.bundle ? "bundle" : ""}" data-junction=${h.net}>
        <title>${l("Junction of {net} – drag to move, double-click: automatic", { net: h.net })}</title>
        <circle class="hit" cx=${h.x} cy=${h.y} r="7"></circle><circle class="dot" cx=${h.x} cy=${h.y} r="3.5"></circle></g>`
    )}`;
  }
  renderPreview(t, e) {
    const n = t.b.x >= t.a.x ? Ul(t.a, t.b) : [t.a, t.b];
    return I`
      <g class="targets">
        ${t.targets.map(
      (i) => I`<circle class="target ${i.ok ? "ok" : "bad"}" cx=${i.x} cy=${i.y} r=${7 / Math.min(e, 1.5)}></circle>`
    )}
      </g>
      <path class="preview ${t.type ?? ""} ${t.bundle ? "bundle" : ""} ${t.ok ? "ok" : ""}" d=${Za(n)}></path>`;
  }
  render() {
    var b, f;
    const t = this.editor;
    if (!t) return y``;
    const e = this.pinchFrom ?? t.viewport, n = t.dragOffset, i = t.marquee, o = dt * 2 * e.scale, a = o * 5, r = t.selection.list().join(","), c = t.wireSelection.list().join(","), h = t.layout(), p = t.wirePreview, d = new Set(t.wires.map((g) => `${g.to[0]}.${g.to[1]}`)), u = Al(t.refs, t.model.plan), m = (g) => t.view.stand.has(g.id) ? /* @__PURE__ */ new Set() : new Set(Object.keys(te(Q(t.model.catalog, g), g.params)).filter((v) => !d.has(`${g.id}.${v}`) && !this.fed.has(`${g.id}.${v}`)));
    return y`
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
        ${a >= 40 ? I`<rect width="100%" height="100%" fill="url(#grid-major)"></rect>` : ""}
        <rect width="100%" height="100%" fill="url(#grid)"></rect>
        <g transform=${e.transform}>
          <g class="frames">
            ${Nn([t.model, t.model.version, r, t.sheet, (b = t.frameResize) == null ? void 0 : b.w, (f = t.frameResize) == null ? void 0 : f.h], () => {
      const g = t.frameResize;
      return Wi(
        t.shownBlocks.filter((v) => v.type === kt),
        (v) => v.id,
        (v) => Ac(v, t.selection.has(v.id), g && g.id === v.id ? g : void 0)
      );
    })}
          </g>
          <g class="wires">
            ${Nn([h, c, r, this.live, this.liveVersion], () => this.renderWires(h))}
          </g>
          ${this.live ? "" : this.renderBusGrip()}
          <g class="blocks">
            ${Nn(
      [t.model, t.model.version, r, t.sheet, t.serverRefs],
      () => Wi(
        t.shownBlocks.filter((g) => g.type !== kt),
        (g) => g.id,
        (g) => xr(g, t.entryOf(g), t.selection.has(g.id), m(g), u.get(g.id))
      )
    )}
          </g>
          ${Nn([this.live, this.liveVersion, t.model, t.model.version, t.sheet], () => this.live ? this.renderLive(this.live) : "")}
          ${Nn([this.live, this.liveVersion, this.timerTick, t.model, t.model.version, t.sheet], () => {
      var g;
      return (g = this.live) != null && g.timers.size ? this.renderTimers(this.live) : "";
    })}
          ${Nn([t.model, t.model.version, t.sheet], () => this.renderHandBadges())}
          ${n ? I`<g class="drag" transform="translate(${n.dx} ${n.dy})" opacity="0.6">
                ${t.shownBlocks.filter((g) => n.ids.has(g.id)).map((g) => xr(g, t.entryOf(g), !0, m(g)))}
              </g>` : ""}
          ${p ? this.renderPreview(p, e.scale) : ""}
          ${t.armed ? I`<circle class="armed" cx=${t.armed.x} cy=${t.armed.y} r=${11 / Math.min(e.scale, 1.5)}></circle>` : ""}
          ${i ? I`<rect class="marquee" x=${i.x} y=${i.y} width=${i.w} height=${i.h}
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
        <button title=${l("Zoom out")} @click=${() => this.zoomStep(1 / 1.25)}>${lt("minus", 16)}</button>
        <span class="pct">${Math.round(t.viewport.scale * 100)} %</span>
        <button title=${l("Zoom in")} @click=${() => this.zoomStep(1.25)}>${lt("plus", 16)}</button>
        <span class="sep"></span>
        <button title=${l("Fit (F) – again: whole plan or readable")} @click=${() => this.fit(!0)}>${lt("fit", 16)}</button>
      </div>`;
  }
  zoomStep(t) {
    var n;
    this.autoFit = !1;
    const e = this.getBoundingClientRect();
    (n = this.editor) == null || n.zoomBy(t, { x: e.width / 2, y: e.height / 2 });
  }
};
aa.styles = It`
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
let Ot = aa;
Nt([
  W({ attribute: !1 })
], Ot.prototype, "editor");
Nt([
  W({ attribute: !1 })
], Ot.prototype, "live");
Nt([
  W({ type: Number })
], Ot.prototype, "liveVersion");
Nt([
  W({ type: Boolean })
], Ot.prototype, "readonly");
Nt([
  W({ type: Boolean })
], Ot.prototype, "pick");
Nt([
  W({ type: Boolean })
], Ot.prototype, "sim");
Nt([
  W({ attribute: !1 })
], Ot.prototype, "fed");
Nt([
  W({ type: Boolean })
], Ot.prototype, "locked");
Nt([
  W({ type: Boolean })
], Ot.prototype, "movable");
Nt([
  R()
], Ot.prototype, "qaText");
Nt([
  R()
], Ot.prototype, "qaIndex");
Nt([
  R()
], Ot.prototype, "forceEdit");
Nt([
  R()
], Ot.prototype, "menu");
Nt([
  R()
], Ot.prototype, "tip");
Nt([
  R()
], Ot.prototype, "marqueeNext");
Nt([
  R()
], Ot.prototype, "constEdit");
Nt([
  R()
], Ot.prototype, "timerTick");
zt("yaac-canvas", Ot);
var Df = Object.defineProperty, ss = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Df(t, e, i), i;
};
const Mo = {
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
  code: "Code"
};
function If(s, t = "") {
  const e = t.trim().toLowerCase(), n = /* @__PURE__ */ new Map();
  for (const i of Object.keys(Mo)) n.set(i, []);
  for (const i of s) {
    const o = `${i.type} ${i.symbol} ${i.title} ${i.desc} ${l(Mo[i.category] ?? "")}`;
    e && !o.toLowerCase().includes(e) || (n.has(i.category) || n.set(i.category, []), n.get(i.category).push(i));
  }
  return [...n].filter(([, i]) => i.length);
}
const Lf = ["math_adv", "templates"];
function jf(s, t) {
  const e = t.trim().toLowerCase(), n = s.filter((o) => !e || `${o.name} ${o.desc ?? ""}`.toLowerCase().includes(e)), i = (o, a) => o.name.localeCompare(a.name);
  return { templates: n.filter((o) => o.builtin).sort(i), own: n.filter((o) => !o.builtin) };
}
function eo(s, t, e) {
  return !e.trim() && t.has(s);
}
const ra = class ra extends Ut {
  constructor() {
    super(...arguments), this.collapsed = new Set(Lf), this.catalog = [], this.snippets = [], this.filter = "", this.closed = localStorage.getItem("yaac-lib") === "0", this.drawer = !1;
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
      e.dataTransfer.setData(So, JSON.stringify(t)), e.dataTransfer.effectAllowed = "copy";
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
    const t = If(this.catalog, this.filter), { templates: e, own: n } = jf(this.snippets, this.filter), i = eo("templates", this.collapsed, this.filter);
    return y`
      <div class="top"><label class="search">
        ${lt("search", 16)}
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
              <span class="caret ${eo(o, this.collapsed, this.filter) ? "shut" : ""}">▾</span>${l(Mo[o] ?? o)}<span>${a.length}</span>
            </h4>
            ${(eo(o, this.collapsed, this.filter) ? [] : a).map(
        (r) => y`
                <div class="item" draggable=${this.drawer ? "false" : "true"} title=${`${r.title} (${r.type})
${r.desc}${Gt(r.type) ? `
${l("Double-click: edit block type")}` : ""}`}
                     @click=${() => this.drawer && this.emit("yaac-block-insert", { type: r.type })}
                     @dblclick=${() => Gt(r.type) && this.emit("yaac-type-open", { id: r.type.slice(sn.length) })}
                     @dragstart=${(c) => {
          c.dataTransfer.setData(ko, r.type), c.dataTransfer.effectAllowed = "copy";
        }}>
                  <span class="sym" style="background:${r.color}">${_i(r.type) ? Td(r.type) : hc(r)}</span>
                  <span class="text"><span class="name">${r.title || r.type}</span><span class="type">${r.type}</span></span>
                </div>`
      )}`
    )}
      </div>`;
  }
};
ra.styles = It`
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
let Ce = ra;
ss([
  R()
], Ce.prototype, "collapsed");
ss([
  W({ attribute: !1 })
], Ce.prototype, "catalog");
ss([
  W({ attribute: !1 })
], Ce.prototype, "snippets");
ss([
  R()
], Ce.prototype, "filter");
ss([
  W({ type: Boolean, reflect: !0 })
], Ce.prototype, "closed");
ss([
  W({ type: Boolean, reflect: !0 })
], Ce.prototype, "drawer");
zt("yaac-library", Ce);
const Hf = ["number", "input_number"], Uf = [...Hf, "climate", "light", "cover"], Ff = ["input_boolean", "switch", "light", "fan", "automation", "script", "siren"], Wf = [...Ff, "cover"], Vf = /* @__PURE__ */ new Set([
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
]), Kf = [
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
], qf = ["sensor", "number", "input_number", "counter"], Gf = ["data", "detailedHourly", "detailedForecast", "wh_period", "watts"];
function Xf(s) {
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
function Ic(s, t, e = "") {
  if (s.startsWith("weather.")) return !0;
  const n = (t == null ? void 0 : t.attributes) ?? {};
  return (e ? [e] : Gf).some((i) => Xf(n[i]));
}
function Jf(s, t) {
  const e = String(t.entity_id ?? ""), n = s[e];
  if (!e) return null;
  if (n && !Ic(e, n, String(t.attribute ?? ""))) return l("{id} has no hourly forecast (neither weather.* nor a forecast attribute such as data, detailedHourly or wh_period).", { id: e });
  const i = t.hours_back, o = i === void 0 || i === "" ? 24 : Number(i), a = String(t.field || "temperature");
  return !e.startsWith("weather.") || !n || !(o > 0) || t.history_entity || a in (n.attributes ?? {}) ? null : l("{id} provides “{field}” only as a forecast, not as a state: choose a history_entity for hours_back or set hours_back = 0.", { id: e, field: a });
}
function Zf(s, t = "entity_id") {
  var o, a;
  if (!(t in s.params)) return null;
  if (((o = s.meta[t]) == null ? void 0 : o.filter) === "forecast") return { dir: "in", type: "REAL", forecast: !0 };
  const e = (a = s.meta[t]) == null ? void 0 : a.domains;
  if (e != null && e.length) return { dir: "in", type: "REAL", domains: e };
  if (t !== "entity_id") return { dir: "in", type: "REAL" };
  const n = Object.values(s.outputs), i = Object.values(s.inputs);
  return !i.length && n.length ? { dir: "in", type: n[0] } : i.length ? { dir: "out", type: i[0] } : null;
}
function Yf(s, t, e) {
  const n = s.split(".")[0];
  if (e.forecast) return Ic(s, t);
  if (e.domains) return e.domains.includes(n);
  if (e.dir === "out" && e.type === "DATA") return !0;
  if (e.dir === "out") return (e.type === "BOOL" ? Wf : Uf).includes(n);
  const i = t.state, o = i === "unavailable" || i === "unknown";
  return e.type === "BOOL" ? Kf.includes(n) || Vf.has(i) : n === "cover" ? "current_position" in (t.attributes ?? {}) || o : qf.includes(n) && o || i.trim() !== "" && Number.isFinite(Number(i));
}
function Qf(s, t, e = "", n = !1, i = 100) {
  var r, c;
  const o = e.toLowerCase().split(/\s+/).filter(Boolean), a = [];
  for (const h of Object.keys(s).sort()) {
    const p = s[h];
    if (t && !n && !Yf(h, p, t)) continue;
    const d = String(((r = p.attributes) == null ? void 0 : r.friendly_name) ?? ""), u = `${h} ${d}`.toLowerCase();
    if (o.every((m) => u.includes(m)) && (a.push({ id: h, name: d, state: p.state, unit: String(((c = p.attributes) == null ? void 0 : c.unit_of_measurement) ?? "") }), a.length >= i))
      break;
  }
  return a;
}
function tm(s, t) {
  var e;
  return Object.keys(((e = s[t]) == null ? void 0 : e.attributes) ?? {}).filter((n) => n !== "friendly_name").sort();
}
const Tn = It`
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
`, _r = "yaac-dialog-ghost";
var em = Object.defineProperty, Qo = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && em(t, e, i), i;
};
class Se extends Ut {
  constructor() {
    super(...arguments), this.dx = 0, this.dy = 0, this.ghost = localStorage.getItem(_r) === "1", this.drag = null, this.onHostDown = (t) => {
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
      this.ghost = !this.ghost, localStorage.setItem(_r, this.ghost ? "1" : "0");
    }}>◐</button>`;
  }
}
Qo([
  R()
], Se.prototype, "dx");
Qo([
  R()
], Se.prototype, "dy");
Qo([
  R()
], Se.prototype, "ghost");
var nm = Object.defineProperty, is = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && nm(t, e, i), i;
};
const la = class la extends Ut {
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
    return Qf(this.states, this.entityRole, t, this.all, 100);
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
la.styles = It`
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
let Te = la;
is([
  W()
], Te.prototype, "value");
is([
  W({ attribute: !1 })
], Te.prototype, "states");
is([
  W({ attribute: !1 })
], Te.prototype, "entityRole");
is([
  R()
], Te.prototype, "open");
is([
  R()
], Te.prototype, "all");
is([
  R()
], Te.prototype, "active");
zt("yaac-entity-picker", Te);
function sm(s, t, e) {
  const n = [...new Set(s.map((r) => r.trim()).filter(Boolean))], i = t.trim().toLocaleLowerCase();
  if (!e || !i) return n;
  const o = [], a = [];
  for (const r of n) {
    const c = r.toLocaleLowerCase();
    c.startsWith(i) ? o.push(r) : c.includes(i) && a.push(r);
  }
  return [...o, ...a];
}
var im = Object.defineProperty, os = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && im(t, e, i), i;
};
const ca = class ca extends Ut {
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
    return sm(this.options, this.value, this.typed);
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
ca.styles = It`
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
let Pe = ca;
os([
  W()
], Pe.prototype, "value");
os([
  W({ attribute: !1 })
], Pe.prototype, "options");
os([
  W()
], Pe.prototype, "placeholder");
os([
  W()
], Pe.prototype, "inputClass");
os([
  R()
], Pe.prototype, "open");
os([
  R()
], Pe.prototype, "active");
zt("yaac-combo", Pe);
var om = Object.defineProperty, ta = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && om(t, e, i), i;
};
const ye = 460, Me = 230, ne = 44, je = 12, pn = 10, un = 26, ha = class ha extends Ut {
  constructor() {
    super(...arguments), this.hoverX = null;
  }
  render() {
    const t = this.cfg;
    if (!t || t.x0 === t.x1) return y`<div class="none">${l("IN_MIN and IN_MAX must differ.")}</div>`;
    const e = jp(t, this.live), n = (u) => ne + (u - e.xmin) / (e.xmax - e.xmin) * (ye - ne - je), i = (u) => pn + (1 - (u - e.ymin) / (e.ymax - e.ymin)) * (Me - pn - un), a = [e.xmin, Math.min(t.x0, t.x1), Math.max(t.x0, t.x1), e.xmax].map((u) => `${n(u)},${i(oi(t, u))}`).join(" "), r = (u) => bn(u, "REAL"), c = (u, m, b) => {
      const f = b.length * 6.2 + 10, g = Math.min(Math.max(u + 8, ne), ye - je - f), v = Math.max(m - 22, pn);
      return I`<g class="lbl"><rect x=${g} y=${v} width=${f} height="17" rx="5"></rect><text x=${g + 5} y=${v + 12.5}>${b}</text></g>`;
    }, h = this.hoverX, p = h === null ? null : oi(t, h), d = this.live === void 0 ? null : oi(t, this.live);
    return y`<svg viewBox="0 0 ${ye} ${Me}"
      @pointermove=${(u) => {
      const m = u.currentTarget.getBoundingClientRect(), b = (u.clientX - m.left) / m.width * ye;
      this.hoverX = b < ne || b > ye - je ? null : e.xmin + (b - ne) / (ye - ne - je) * (e.xmax - e.xmin);
    }}
      @pointerleave=${() => this.hoverX = null}>
      ${Ns(e.xmin, e.xmax, 6).map((u) => I`<line class="grid" x1=${n(u)} x2=${n(u)} y1=${pn} y2=${Me - un}></line>
        <text class="tick" x=${n(u)} y=${Me - un + 14} text-anchor="middle">${r(u)}</text>`)}
      ${Ns(e.ymin, e.ymax, 5).map((u) => I`<line class="grid" x1=${ne} x2=${ye - je} y1=${i(u)} y2=${i(u)}></line>
        <text class="tick" x=${ne - 5} y=${i(u) + 3.5} text-anchor="end">${r(u)}</text>`)}
      <line class="axis" x1=${ne} x2=${ye - je} y1=${Me - un} y2=${Me - un}></line>
      <line class="axis" x1=${ne} x2=${ne} y1=${pn} y2=${Me - un}></line>
      <text class="tick" x=${ye - je} y=${Me - 2} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${pn + 8}>OUT</text>
      <polyline class="curve" points=${a}></polyline>
      <circle class="pt" cx=${n(t.x0)} cy=${i(t.y0)} r="4"></circle>
      <circle class="pt" cx=${n(t.x1)} cy=${i(t.y1)} r="4"></circle>
      ${d !== null && this.live !== void 0 ? I`<circle class="live" cx=${n(this.live)} cy=${i(d)} r="5.5"><title>${l("current")}</title></circle>
            ${h === null ? c(n(this.live), i(d), `IN ${r(this.live)} → ${r(d)}`) : ""}` : ""}
      ${h !== null && p !== null ? I`<line class="cross" x1=${n(h)} x2=${n(h)} y1=${pn} y2=${Me - un}></line>
            <line class="cross" x1=${ne} x2=${ye - je} y1=${i(p)} y2=${i(p)}></line>
            <circle class="hit" cx=${n(h)} cy=${i(p)} r="3.5"></circle>
            ${c(n(h), i(p), `${r(h)} → ${r(p)}`)}` : ""}
    </svg>`;
  }
};
ha.styles = It`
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
let Yn = ha;
ta([
  W({ attribute: !1 })
], Yn.prototype, "cfg");
ta([
  W({ attribute: !1 })
], Yn.prototype, "live");
ta([
  R()
], Yn.prototype, "hoverX");
zt("yaac-scale-chart", Yn);
var am = Object.defineProperty, js = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && am(t, e, i), i;
};
const st = { w: 360, h: 230, left: 40, right: 10, top: 10, bottom: 24 }, da = class da extends Ut {
  constructor() {
    super(...arguments), this.value = "", this.outside = "hold", this.snap = !0, this.drag = null;
  }
  emit(t) {
    const e = bc(t);
    e !== this.value && (this.value = e, this.dispatchEvent(new CustomEvent("change", { detail: { value: e } })));
  }
  rows() {
    return Wo(this.value);
  }
  /** viewBox coordinates of a pointer event. */
  local(t) {
    const n = this.renderRoot.querySelector("svg").getBoundingClientRect();
    return { sx: (t.clientX - n.left) / n.width * st.w, sy: (t.clientY - n.top) / n.height * st.h };
  }
  view(t) {
    var e;
    return ((e = this.drag) == null ? void 0 : e.view) ?? pr(t, this.outside === "extrapolate", this.live);
  }
  onDown(t, e, n) {
    var o;
    if (t.button !== 0) return;
    t.preventDefault(), t.stopPropagation();
    const i = this.rows();
    yn(i).unsorted && this.emit(vn(i)), (o = t.currentTarget.closest("svg")) == null || o.setPointerCapture(t.pointerId), this.drag = { i: e, view: n };
  }
  onMove(t) {
    if (!this.drag) return;
    const e = this.rows(), n = yn(e).points;
    if (!n) return;
    const { sx: i, sy: o } = this.local(t), a = this.drag.view, r = mr(n, this.drag.i, fr(a, st, i, o), Gs(a), this.snap);
    this.emit(gr(e, this.drag.i, r));
  }
  onUp() {
    this.drag = null;
  }
  /** Double click on the plot: new point there (on the snap raster). */
  onDbl(t, e) {
    if (t.target.closest(".pt")) return;
    const { sx: n, sy: i } = this.local(t);
    if (n < st.left || n > st.w - st.right || i < st.top || i > st.h - st.bottom) return;
    const o = fr(e, st, n, i), a = Gs(e), r = this.snap ? 1 : 0.01, c = Wp(this.rows(), { x: Ke(o.x, a.x * r), y: Ke(o.y, a.y * r) });
    c && this.emit(c);
  }
  /** Arrow keys move the focused point by one snap step (Shift: five). */
  onKey(t, e, n, i) {
    const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[t.key];
    if (t.key === "Delete" || t.key === "Backspace") {
      t.preventDefault(), this.emit(yr(vn(this.rows()), e));
      return;
    }
    if (!a) return;
    t.preventDefault();
    const r = Gs(i), c = t.shiftKey ? 5 : 1, h = { x: n[e].x + a[0] * r.x * c, y: n[e].y + a[1] * r.y * c };
    this.emit(gr(vn(this.rows()), e, mr(n, e, h, r, !0)));
  }
  renderPlot(t) {
    const e = this.view(t), n = this.outside === "extrapolate", i = (b) => Up(e, st, b), o = (b) => bn(b, "REAL"), a = (b) => i({ x: b, y: Rs(t, b, n) }), r = (b) => b.map((f) => `${f.x},${f.y}`).join(" "), c = t[0], h = t[t.length - 1], p = (b, f, g) => {
      const v = g.length * 6.2 + 10, x = Math.min(Math.max(b + 8, st.left), st.w - st.right - v), w = Math.max(f - 24, st.top);
      return I`<g class="lbl" pointer-events="none"><rect x=${x} y=${w} width=${v} height="17" rx="5"></rect><text x=${x + 5} y=${w + 12.5}>${g}</text></g>`;
    }, d = this.live !== void 0 && Number.isFinite(this.live) ? this.live : null, u = d === null ? null : Rs(t, d, n), m = this.drag;
    return y`<svg viewBox="0 0 ${st.w} ${st.h}" role="img" aria-label=${l("Characteristic")}
      @pointermove=${(b) => this.onMove(b)} @pointerup=${() => this.onUp()} @pointercancel=${() => this.onUp()}
      @dblclick=${(b) => this.onDbl(b, e)}>
      ${Ns(e.xmin, e.xmax, 6).map((b) => {
      const f = i({ x: b, y: e.ymin });
      return I`<line class="grid" x1=${f.x} x2=${f.x} y1=${st.top} y2=${st.h - st.bottom}></line>
          <text class="tick" x=${f.x} y=${st.h - st.bottom + 14} text-anchor="middle">${o(b)}</text>`;
    })}
      ${Ns(e.ymin, e.ymax, 5).map((b) => {
      const f = i({ x: e.xmin, y: b });
      return I`<line class="grid" x1=${st.left} x2=${st.w - st.right} y1=${f.y} y2=${f.y}></line>
          <text class="tick" x=${st.left - 5} y=${f.y + 3.5} text-anchor="end">${o(b)}</text>`;
    })}
      <line class="axis" x1=${st.left} x2=${st.w - st.right} y1=${st.h - st.bottom} y2=${st.h - st.bottom}></line>
      <line class="axis" x1=${st.left} x2=${st.left} y1=${st.top} y2=${st.h - st.bottom}></line>
      <text class="tick" x=${st.w - st.right - 2} y=${st.h - st.bottom - 4} text-anchor="end">IN</text>
      <text class="tick" x="4" y=${st.top + 8}>OUT</text>
      <polyline class="outer" points=${r([a(e.xmin), i(c)])}></polyline>
      <polyline class="outer" points=${r([i(h), a(e.xmax)])}></polyline>
      <polyline class="curve" points=${r(t.map(i))}></polyline>
      ${t.map((b, f) => {
      const g = i(b);
      return I`<g class="pt ${(m == null ? void 0 : m.i) === f ? "on" : ""}" tabindex="0" role="slider" aria-label=${l("Point {n}", { n: f + 1 })}
            aria-valuetext=${`${o(b.x)} → ${o(b.y)}`}
            @pointerdown=${(v) => this.onDown(v, f, e)} @keydown=${(v) => this.onKey(v, f, t, e)}>
          <circle class="hit" cx=${g.x} cy=${g.y} r="13"></circle>
          <circle class="dot" cx=${g.x} cy=${g.y} r="4.5"></circle>
          <title>${o(b.x)} → ${o(b.y)}</title></g>`;
    })}
      ${d !== null && u !== null ? I`<circle class="live" cx=${a(d).x} cy=${a(d).y} r="5.5" pointer-events="none"></circle>
            ${m ? "" : p(a(d).x, a(d).y, `IN ${o(d)} → ${o(u)}`)}` : ""}
      ${m && t[m.i] ? p(i(t[m.i]).x, i(t[m.i]).y, `${o(t[m.i].x)} → ${o(t[m.i].y)}`) : ""}
    </svg>`;
  }
  renderTable(t, e) {
    const n = (a, r, c) => this.emit(t.map((h, p) => p === a ? { ...h, [r]: c } : h)), i = (a, r) => {
      const c = e.get(a) === r || e.get(a) === "dup" && r === "x";
      return y`<input type="text" autocomplete="off" spellcheck="false" data-1p-ignore data-lpignore="true" class=${c ? "bad" : ""}
        aria-label=${`${r} ${a + 1}`} .value=${t[a][r]}
        @input=${(h) => n(a, r, h.target.value)}
        @change=${() => this.emit(vn(this.rows()))} />`;
    }, o = Fp(t, this.stepsFor(t));
    return y`<div class="table">
      <div class="head"><span class="n">#</span><span>x · IN</span><span>y · OUT</span><span></span></div>
      <div class="rows">
        ${t.map(
      (a, r) => y`<div class="prow">
            <span class="n">${r + 1}</span>${i(r, "x")}${i(r, "y")}
            <button type="button" title=${l("Remove point")} aria-label=${l("Remove point")} ?disabled=${t.length <= $i}
              @click=${() => this.emit(yr(t, r))}>✕</button>
          </div>`
    )}
      </div>
      <div class="tools">
        <button type="button" ?disabled=${!o} @click=${() => o && this.emit(o)}>+ ${l("Point")}</button>
        <span class="n">${t.length}/${Bs}</span>
        <label><input type="checkbox" .checked=${this.snap} @change=${(a) => this.snap = a.target.checked} />${l("Snap")}</label>
      </div>
    </div>`;
  }
  stepsFor(t) {
    const e = yn(t).points;
    return e ? Gs(pr(e, this.outside === "extrapolate")) : { x: 1, y: 1 };
  }
  render() {
    const t = this.rows(), e = yn(t);
    return y`<div class="wrap">
        ${e.points ? this.renderPlot(e.points) : y`<div class="none" style="flex:1 1 300px">${l("Fix the points to see the curve.")}</div>`}
        ${this.renderTable(t, e.problems)}
      </div>
      ${e.error ? y`<div class="err">${e.error}</div>` : z}`;
  }
};
da.styles = It`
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
let en = da;
js([
  W()
], en.prototype, "value");
js([
  W()
], en.prototype, "outside");
js([
  W({ attribute: !1 })
], en.prototype, "live");
js([
  R()
], en.prototype, "snap");
js([
  R()
], en.prototype, "drag");
zt("yaac-curve-editor", en);
function rm(s) {
  return s.split(/[;\n]/).map((t) => t.trim()).filter(Boolean).map((t) => {
    const [e, n = ""] = t.split("=", 2), i = e.trim().split(/\s+/), o = i.pop() ?? "";
    return { days: i.join(" "), time: o, value: n.trim() };
  });
}
function no(s) {
  return s.filter((t) => t.time.trim()).map((t) => ({ ...t, key: lm(t.time) })).sort((t, e) => t.key - e.key).map((t) => `${t.days.trim() ? `${t.days.trim()} ` : ""}${t.time.trim()}=${t.value.trim() || "0"}`).join("; ");
}
function lm(s) {
  const [t, e = "0"] = s.split(":"), n = Number(t) * 60 + Number(e);
  return Number.isFinite(n) ? n : 9999;
}
function Si(s) {
  return s === "BOOL" || s === "REAL" || s === "INT";
}
function cm(s, t, e, n) {
  var f;
  const i = s.block(t), o = i && s.catalog.get(i.type);
  if (!i || !(o != null && o.code) || !e.params) return { patch: e, remove: [], add: [] };
  const a = vi(o, e.params), r = (g, v) => v in n[g] ? n[g][v] : v, c = [], h = [];
  for (const g of s.plan.wires) {
    if (g.to[0] !== t && g.from[0] !== t) continue;
    const v = g.to[0] === t ? r("in", g.to[1]) : g.to[1], x = g.from[0] === t ? r("out", g.from[1]) : g.from[1], w = g.from[0] === t ? x === null ? void 0 : a.outputs[x] : we(s, g.from[0], g.from[1], "out"), S = g.to[0] === t ? v === null ? void 0 : a.inputs[v] : we(s, g.to[0], g.to[1], "in");
    v === null || x === null || !w || !S || !Uo(w, S) ? c.push(g) : (v !== g.to[1] || x !== g.from[1]) && (c.push(g), h.push({ ...structuredClone(g), from: [g.from[0], x], to: [g.to[0], v] }));
  }
  const p = { ...e }, d = (e.neg ?? i.neg ?? []).flatMap((g) => {
    const v = r("in", g);
    return v !== null && a.inputs[v] === "BOOL" ? [v] : [];
  });
  (d.length || (f = i.neg) != null && f.length) && (p.neg = d);
  const u = (g, v) => {
    if (!g) return;
    const x = {};
    for (const [w, S] of Object.entries(g)) {
      const $ = r("out", w), B = $ === null ? void 0 : a.outputs[$], D = B && v(B, S);
      $ !== null && D && (x[$] = D);
    }
    return x;
  }, m = u(e.expose ?? i.expose, (g, v) => Si(g) ? v : null);
  m && (p.expose = m);
  const b = u(e.hand ?? i.hand, (g, v) => Si(g) ? v : v.on ? { ...v, ha: !1 } : null);
  return b && (p.hand = b), { patch: p, remove: c, add: h };
}
var hm = Object.defineProperty, zi = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && hm(t, e, i), i;
};
const pa = class pa extends Ut {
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
pa.styles = It`
    :host { display: block; }
    .host { min-height: 160px; }
    textarea { width: 100%; box-sizing: border-box; min-height: 200px; font: 13px ui-monospace, SFMono-Regular, Consolas, monospace;
      tab-size: 4; padding: 8px; border-radius: 8px; border: 1px solid var(--yaac-border); background: var(--yaac-surface-2); color: var(--yaac-text); }
    .loading { font-size: 12px; color: var(--yaac-muted); }
  `;
let _n = pa;
zi([
  W()
], _n.prototype, "value");
zi([
  W({ attribute: !1 })
], _n.prototype, "errors");
zi([
  R()
], _n.prototype, "loaded");
zi([
  R()
], _n.prototype, "failed");
zt("yaac-code-editor", _n);
function dm(s) {
  const t = Math.max(s.inputs.length, s.outputs.length);
  return Array.from({ length: t }, (e, n) => [s.inputs[n] ?? null, s.outputs[n] ?? null]);
}
function pm(s, t = {}, e = /* @__PURE__ */ new Set()) {
  const n = ii(s, t), i = new Map(n.filter((c) => c.input).map((c) => [c.key, c])), o = Object.entries(te(s, t)).map(([c, h]) => {
    const p = i.get(c), d = (p == null ? void 0 : p.default) ?? null, u = c in t ? t[c] : d, m = e.has(c);
    return {
      name: c,
      label: Lt(s, c),
      type: h,
      bundle: Ve(s, "in", c),
      desc: s.port_desc[c] ?? "",
      value: m ? "" : vt(u),
      changed: !m && c in t && vt(t[c]) !== vt(d),
      wired: m
    };
  }), a = Object.entries(s.outputs).map(([c, h]) => ({
    name: c,
    label: Lt(s, c),
    type: h,
    bundle: Ve(s, "out", c),
    desc: s.port_desc[c] ?? "",
    value: "",
    changed: !1,
    wired: !1
  })), r = n.filter((c) => !c.input && gc(c, t)).map((c) => {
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
const um = It`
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
`, ms = "FACADE", Eo = ["ovh_depth", "ovh_height", "wall_l_depth", "wall_l_height", "wall_r_x", "wall_r_depth", "wall_r_height"], Ao = ["win_x", "win_w", "win_bottom", "win_top"], gs = 16, ea = 180, $e = (s) => s * Math.PI / 180, Or = (s) => s * 180 / Math.PI, jn = (s, t) => (s % t + t) % t;
function fm(s, t, e) {
  const n = s / 864e5 + 24405875e-1 - 2451545, i = $e(jn(357.529 + 0.98560028 * n, 360)), o = jn(280.459 + 0.98564736 * n, 360), a = $e(jn(o + 1.915 * Math.sin(i) + 0.02 * Math.sin(2 * i), 360)), r = $e(23.439 - 36e-8 * n), c = Math.atan2(Math.cos(r) * Math.sin(a), Math.cos(a)), h = Math.asin(Math.sin(r) * Math.sin(a)), p = jn(18.697374558 + 24.06570982441908 * n, 24), d = $e(p * 15 + e) - c, u = $e(t), m = Math.sin(u) * Math.sin(h) + Math.cos(u) * Math.cos(h) * Math.cos(d), b = Or(Math.asin(Math.max(-1, Math.min(1, m)))), f = Math.atan2(-Math.sin(d), Math.tan(h) * Math.cos(u) - Math.sin(u) * Math.cos(d));
  return { elev: b, az: jn(Or(f), 360) };
}
function Lc(s, t) {
  return jn(s - t + 180, 360) - 180;
}
function _o(s, t = ea) {
  const e = s.facade_az;
  return typeof e == "number" && Number.isFinite(e) ? e : t;
}
function mm(s, t, e, n, i = ea) {
  const o = (B) => {
    const D = s[B];
    return typeof D == "number" && Number.isFinite(D) ? D : 0;
  }, { win_x: a, win_w: r, win_bottom: c, win_top: h } = t, p = (B, D) => Array.from({ length: gs }, (M, F) => {
    const G = a + (F + 0.5) / gs * r;
    return { x0: a + F / gs * r, x1: a + (F + 1) / gs * r, bot: B(G), top: D };
  }), d = Lc(n, _o(s, i));
  if (e <= 0 || Math.abs(d) >= 89.5) return { lit: 0, strips: p(() => c, c) };
  if (!Object.keys(s).length || h <= c) return { lit: 1, strips: h > c ? p(() => c, h) : [] };
  const u = Math.tan($e(e));
  let m = h;
  o("ovh_depth") > 0 && (m = Math.min(m, (o("ovh_height") || h) - o("ovh_depth") * u / Math.cos($e(d))));
  const b = d < 0 ? "l" : "r", f = o(`wall_${b}_depth`), g = o(`wall_${b}_height`), v = o("wall_r_x"), x = Math.sin($e(Math.abs(d))), S = p((B) => {
    const D = d < 0 ? B : v - B;
    let M = c;
    return f > 0 && (d < 0 || v > 0) && x > 0.01 && D < f * x / Math.cos($e(d)) && (M = Math.max(M, (g || 1 / 0) - Math.max(D, 0) * u / x)), M;
  }, m), $ = S.reduce((B, D) => B + Math.max(0, D.top - D.bot), 0);
  return { lit: Math.min($ / gs / (h - c), 1), strips: S };
}
const bs = (s) => typeof s == "number" && Number.isFinite(s) ? s : 0;
function gm(s) {
  return Array.isArray(s) ? s.filter((t) => !!t && typeof t == "object" && !Array.isArray(t)).map((t) => ({ name: typeof t.name == "string" ? t.name : "", win_x: bs(t.win_x), win_w: bs(t.win_w), win_bottom: bs(t.win_bottom), win_top: bs(t.win_top) })) : [];
}
function Cr(s) {
  const t = s.trim();
  if (!t) return [];
  const e = Yl(t);
  return e.ok && Array.isArray(e.value) ? gm(e.value) : null;
}
function ym(s) {
  return JSON.stringify(s);
}
function vm(s) {
  const t = {};
  for (const n of Eo) t[n] = Ht(String(s[n] ?? "")) ?? 0;
  const e = Ht(String(s.facade_az ?? ""));
  return t.facade_az = e, t;
}
function ri(s, t) {
  const e = s.name.trim();
  return e ? `${t + 1} ${e}` : String(t + 1);
}
function bm(s, t) {
  const e = s[s.length - 1];
  return e ? { name: t, win_x: xm(e.win_x + e.win_w), win_w: e.win_w, win_bottom: e.win_bottom, win_top: e.win_top } : { name: t, win_x: 0, win_w: 1, win_bottom: 0, win_top: 2 };
}
const xm = (s) => Math.round(s * 1e3) / 1e3;
function Tr(s) {
  const t = Ao.filter((e) => !(s[e] >= 0));
  return s.win_top <= s.win_bottom && t.push("top"), t;
}
function so(s, t) {
  const e = (c) => Math.max(0, bs(s[c])), n = t.map((c) => c.win_x + c.win_w), i = Math.min(0, ...t.map((c) => c.win_x)), o = Math.max(i + 1, e("wall_r_x"), ...n), a = Math.max(0.5, e("ovh_depth"), e("wall_l_depth"), e("wall_r_depth")), r = Math.max(2, e("ovh_height"), e("wall_l_height"), e("wall_r_height"), ...t.map((c) => c.win_top));
  return { x0: i, x1: o, depth: a, height: r };
}
function Pr(s, t) {
  const e = $e(s - t);
  return { dx: Math.sin(e), dy: -Math.cos(e) };
}
function wm(s, t) {
  const [e, n, i] = s.split("-").map(Number);
  return new Date(e, (n || 1) - 1, i || 1, Math.floor(t / 60), t % 60).getTime();
}
function $m(s) {
  const t = (e) => String(e).padStart(2, "0");
  return `${s.getFullYear()}-${t(s.getMonth() + 1)}-${t(s.getDate())}`;
}
function km(s) {
  const t = (e) => String(e).padStart(2, "0");
  return `${t(Math.floor(s / 60))}:${t(s % 60)}`;
}
var Sm = Object.defineProperty, Pn = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Sm(t, e, i), i;
};
const ve = 360, Yt = 26, Vt = 0.14, Js = 0.55, he = (s) => (Math.round(s * 10) / 10).toFixed(1), zr = (s) => `${Math.round(s * 100)} %`, Nr = { lat: 48.14, lon: 11.58 }, ua = class ua extends Ut {
  constructor() {
    super(...arguments), this.geo = {}, this.windows = [], this.lat = null, this.lon = null, this.date = $m(/* @__PURE__ */ new Date()), this.minutes = Math.round(((/* @__PURE__ */ new Date()).getHours() * 60 + (/* @__PURE__ */ new Date()).getMinutes()) / 5) * 5, this.view = "front", this.pendingMinutes = null, this.onTime = (t) => {
      const e = this.pendingMinutes === null;
      this.pendingMinutes = Number(t.target.value), e && requestAnimationFrame(() => {
        this.pendingMinutes !== null && (this.minutes = this.pendingMinutes), this.pendingMinutes = null;
      });
    };
  }
  /** Sun position of the preview time. */
  sun() {
    const t = this.lat ?? Nr.lat, e = this.lon ?? Nr.lon, { elev: n, az: i } = fm(wm(this.date, this.minutes), t, e), o = Lc(i, _o(this.geo));
    return { elev: n, az: i, g: o, on: n > 0 && Math.abs(o) < 89.5 };
  }
  render() {
    const t = this.sun(), e = this.windows.map((o) => mm(this.geo, o, t.elev, t.az)), n = [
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
        <label for="ft" class="time">${km(this.minutes)}</label>
        <input id="ft" type="range" min="0" max="1439" step="1" .value=${String(this.minutes)} aria-label=${l("Time")}
          @input=${this.onTime} />
      </div>
      <div class="chips">
        ${this.windows.length ? this.windows.map(
      (o, a) => y`<span class="chip ${e[a].lit > 0 ? "sunny" : ""}" title=${l("sunlit")}>${ri(o, a)} <b>${zr(e[a].lit)}</b></span>`
    ) : y`<span class="readout">${l("Add windows to see the sunlit share of the glass.")}</span>`}
      </div>
      <div class="readout">
        ${l("Sun elevation {elev}°, azimuth {az}°", { elev: he(t.elev), az: he(t.az) })} ·
        ${t.elev <= 0 ? l("below the horizon") : t.on ? `${Math.round(Math.abs(t.g))}° ${n}` : l("not on the facade")}
        ${i ? y` · ${l("facade azimuth empty: preview with {az}°", { az: ea })}` : z}
        ${this.lat === null ? y` · ${l("location unknown: preview for Munich")}` : z}
      </div>
    </div>`;
  }
  // -- top view: x to the right, outward up, room below the glass line ------------------
  topView(t, e) {
    const n = this.geo, i = so(n, this.windows), o = i.x0 - Vt - 0.3, a = i.x1 + Vt + 0.3, r = (ve - 2 * Yt) / (a - o), c = i.depth + 0.4, h = Yt + 26, p = Math.round((c + Js) * r + h + Yt), d = (M) => Yt + (M - o) * r, u = (M) => h + (c - M) * r, m = (M) => Math.max(0, Number(n[M]) || 0), b = m("wall_r_x") || i.x1, f = _o(n), g = (M, F, G, nt) => F > 0 ? I`<rect class="wall ${G > 0 ? "low" : ""}" x=${d(M)} y=${u(F)} width=${Vt * r} height=${F * r} />
          <text class="lbl mid" x=${d(M + Vt / 2)} y=${u(F) - 4}>${nt} ${he(F)} m</text>` : z, v = ve - 12, x = 6, w = Pr(0, f), S = Pr(t.az, f), $ = { x: d((i.x0 + b) / 2), y: u(i.depth / 2) }, B = Math.min(ve, p) / 2 - 16, D = { x: $.x + S.dx * B, y: $.y + S.dy * B };
    return I`<svg viewBox="0 0 ${ve} ${p}" role="img" aria-label=${l("Top view (outside up)")}>
      <rect class="room" x=${d(o)} y=${u(0)} width=${(a - o) * r} height=${Js * r} />
      <text class="lbl" x=${d(o) + 4} y=${u(-Js) - 4}>${l("inside")}</text>
      ${m("ovh_depth") > 0 ? I`<rect class="ceil" x=${d(Math.min(0, i.x0))} y=${u(m("ovh_depth"))} width=${(b - Math.min(0, i.x0)) * r} height=${m("ovh_depth") * r} />
          <text class="lbl end" x=${d(b) - 6} y=${u(m("ovh_depth")) + 12}>${l("ceiling")} ${he(m("ovh_depth"))} m</text>` : z}
      ${t.on ? this.windows.map((M) => {
      const F = d(M.win_x + M.win_w / 2);
      return I`<line class="ray" x1=${F} y1=${u(0)} x2=${F + S.dx * 2 * B} y2=${u(0) + S.dy * 2 * B} />`;
    }) : z}
      ${g(-Vt, m("wall_l_depth"), m("wall_l_height"), l("left"))}
      ${m("wall_r_x") > 0 ? g(m("wall_r_x"), m("wall_r_depth"), m("wall_r_height"), l("right")) : z}
      <line class="glassline" x1=${d(o)} y1=${u(0)} x2=${d(a)} y2=${u(0)} />
      ${this.windows.map((M, F) => {
      const G = d(M.win_x), nt = d(M.win_x + M.win_w);
      return I`<line class="glass-top" x1=${G + 1} y1=${u(0)} x2=${nt - 1} y2=${u(0)} />
          ${e[F].lit > 0 ? I`<line class="glass-top" style="stroke:#facc15" x1=${G + 1} y1=${u(0)} x2=${G + 1 + (nt - G - 2) * e[F].lit} y2=${u(0)} />` : z}
          <text class="lbl mid" x=${(G + nt) / 2} y=${u(0) + 14}>${ri(M, F)}</text>`;
    })}
      <circle cx=${d(0)} cy=${u(0)} r="3" fill="var(--yaac-error)" />
      <g class="compass">
        <circle cx=${v - 10} cy=${x + 10} r="14" />
        <line class="needle" x1=${v - 10} y1=${x + 10} x2=${v - 10 + w.dx * 11} y2=${x + 10 + w.dy * 11} />
        <text class="lbl strong mid" x=${v - 10 + w.dx * 22} y=${x + 13 + w.dy * 22}>N</text>
      </g>
      <text class="lbl strong" x="8" y="18">↑ ${l("facade")} ${Math.round(f)}°</text>
      ${t.elev > 0 ? I`<circle class="sun ${t.on ? "" : "off"}" cx=${Math.min(ve - 8, Math.max(8, D.x))} cy=${Math.min(p - 8, Math.max(8, D.y))} r="7" />` : z}
    </svg>`;
  }
  // -- view from inside: x to the right, height up --------------------------------------
  frontView(t) {
    const e = this.geo, n = so(e, this.windows), i = n.x0 - Vt - 0.3, o = n.x1 + Vt + 0.3, a = (ve - 2 * Yt) / (o - i), r = n.height + 0.35, c = Math.round(r * a + 2 * Yt), h = (f) => Yt + (f - i) * a, p = (f) => Yt + (r - f) * a, d = (f) => Math.max(0, Number(e[f]) || 0), u = d("wall_r_x") || n.x1, m = (f, g, v) => g > 0 ? I`<rect class="wall ${v > 0 ? "low" : ""}" x=${h(f)} y=${p(v || r)} width=${Vt * a} height=${(v || r) * a} />` : z, b = d("ovh_depth") > 0 ? d("ovh_height") || Math.max(0, ...this.windows.map((f) => f.win_top)) : 0;
    return I`<svg viewBox="0 0 ${ve} ${c}" role="img" aria-label=${l("View from inside")}>
      ${b > 0 ? I`<rect class="slab" x=${h(Math.min(0, n.x0))} y=${p(b + Vt)} width=${(u - Math.min(0, n.x0)) * a} height=${Vt * a} />
          <text class="lbl" x=${h(Math.min(0, n.x0)) + 4} y=${p(b + Vt) - 4}>${l("ceiling")} ${he(b)} m</text>` : z}
      ${m(-Vt, d("wall_l_depth"), d("wall_l_height"))}
      ${d("wall_r_x") > 0 ? m(d("wall_r_x"), d("wall_r_depth"), d("wall_r_height")) : z}
      ${d("wall_l_depth") > 0 && d("wall_l_height") > 0 ? I`<text class="lbl" x=${h(0) + 3} y=${p(d("wall_l_height")) - 3}>${he(d("wall_l_height"))} m</text>` : z}
      ${d("wall_r_x") > 0 && d("wall_r_depth") > 0 && d("wall_r_height") > 0 ? I`<text class="lbl end" x=${h(d("wall_r_x")) - 3} y=${p(d("wall_r_height")) - 3}>${he(d("wall_r_height"))} m</text>` : z}
      ${this.windows.map((f, g) => f.win_top > f.win_bottom && f.win_w > 0 ? I`<rect class="glass" x=${h(f.win_x)} y=${p(f.win_top)} width=${f.win_w * a} height=${(f.win_top - f.win_bottom) * a} />
          ${t[g].strips.map((x) => {
      const w = Math.max(x.bot, f.win_bottom), S = Math.min(x.top, f.win_top);
      return S > w ? I`<rect class="lit" x=${h(x.x0)} y=${p(S)} width=${(x.x1 - x.x0) * a + 0.4} height=${(S - w) * a} />` : z;
    })}
          <text class="lbl strong mid" x=${h(f.win_x + f.win_w / 2)} y=${p(f.win_top) + 12}>${ri(f, g)}</text>
          <text class="lbl strong mid" x=${h(f.win_x + f.win_w / 2)} y=${p(f.win_bottom) - 6}>${zr(t[g].lit)}</text>` : z)}
      <line class="floor" x1=${h(i)} y1=${p(0)} x2=${h(o)} y2=${p(0)} />
      <circle cx=${h(0)} cy=${p(0)} r="3" fill="var(--yaac-error)" />
      <text class="lbl" x=${h(0) + 5} y=${p(0) + 13}>x = 0</text>
      ${d("wall_r_x") > 0 ? I`<text class="lbl end" x=${h(d("wall_r_x"))} y=${p(0) + 13}>${he(d("wall_r_x"))} m</text>` : z}
    </svg>`;
  }
  // -- side cut: out from the glass to the right, height up; the sun's profile ray --------
  sideView(t) {
    const e = this.geo, n = so(e, this.windows), i = (w) => Math.max(0, Number(e[w]) || 0), o = n.depth + 0.6, a = -Js, r = n.height + 0.35, c = Math.min((ve - 2 * Yt) / (o - a), 150 / r), h = Math.round(r * c + 2 * Yt), p = (w) => Yt + (w - a) * c + (ve - 2 * Yt - (o - a) * c) / 2, d = (w) => Yt + (r - w) * c, u = Math.max(0, ...this.windows.map((w) => w.win_top)), m = this.windows.length ? Math.min(...this.windows.map((w) => w.win_bottom)) : 0, b = i("ovh_depth"), f = b > 0 ? i("ovh_height") || u : 0, g = t.on ? Math.tan(t.elev * Math.PI / 180) / Math.cos(t.g * Math.PI / 180) : 0, v = b > 0 && t.on ? f - b * g : u, x = Math.min(u, v);
    return I`<svg viewBox="0 0 ${ve} ${h}" role="img" aria-label=${l("Side cut (outside right)")}>
      <rect class="room" x=${p(a)} y=${d(r)} width=${-a * c} height=${r * c} />
      <text class="lbl" x=${p(a) + 4} y=${d(r) + 12}>${l("inside")}</text>
      ${b > 0 ? I`<rect class="slab" x=${p(0)} y=${d(f + Vt)} width=${b * c} height=${Vt * c} />
          <text class="lbl end" x=${p(b)} y=${d(f) + 12}>${he(b)} m · ${he(f)} m</text>` : z}
      ${u > m ? I`<rect class="glass" x=${p(0) - 3} y=${d(u)} width="6" height=${(u - m) * c} />` : z}
      ${t.on && x > m ? I`<rect class="lit" x=${p(0) - 3} y=${d(x)} width="6" height=${(x - m) * c} />` : z}
      ${t.on ? I`<line class="ray" x1=${p(0)} y1=${d(Math.max(m, x))} x2=${p(o)} y2=${d(Math.max(m, x) + (o - 0) * g)} />` : z}
      <line class="floor" x1=${p(a)} y1=${d(0)} x2=${p(o)} y2=${d(0)} />
      ${t.on ? I`<text class="lbl end" x=${p(o) - 2} y=${d(0) - 4}>${l("profile angle {p}°", { p: he(Math.atan(g) * 180 / Math.PI) })}</text>` : z}
    </svg>`;
  }
};
ua.styles = It`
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
let ke = ua;
Pn([
  W({ attribute: !1 })
], ke.prototype, "geo");
Pn([
  W({ attribute: !1 })
], ke.prototype, "windows");
Pn([
  W({ attribute: !1 })
], ke.prototype, "lat");
Pn([
  W({ attribute: !1 })
], ke.prototype, "lon");
Pn([
  R()
], ke.prototype, "date");
Pn([
  R()
], ke.prototype, "minutes");
Pn([
  R()
], ke.prototype, "view");
zt("yaac-facade-view", ke);
var Mm = Object.defineProperty, mt = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Mm(t, e, i), i;
};
const In = {
  time_ms: () => l("Time per run [ms]"),
  strikes: () => l("Slow runs in a row before switching off"),
  off_ms: () => l("Switch off at once above [ms]"),
  loops: () => l("Loop iterations and calls per run"),
  chars: () => l("Code length [characters]"),
  ports: () => l("Inputs and outputs (each)")
}, io = {
  skip: () => l("skip the run (outputs invalid)"),
  none: () => l("run with None"),
  last: () => l("last valid value"),
  default: () => l("default value")
}, oo = {
  name: () => l("A Python name, not starting with _ and not reserved"),
  twice: () => l("Name used twice"),
  default: () => l("Default does not fit the type")
}, fa = class fa extends Se {
  constructor() {
    super(...arguments), this.wired = /* @__PURE__ */ new Set(), this.refNames = [], this.states = {}, this.baseUrl = "", this.liveInputs = {}, this.typeActions = !1, this.codePolicy = null, this.site = null, this.code = "", this.ports = { in: [], out: [] }, this.limits = {}, this.checkErrors = null, this.checking = !1, this.confirmLimits = !1, this.portsBefore = { in: [], out: [] }, this.raw = {}, this.comment = "", this.blockId = "", this.expose = {}, this.hand = {}, this.retain = !0, this.hexDraft = null, this.copied = !1, this.help = !1, this.winDraft = {}, this.descOpen = !1, this.fields = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.close() : t.key === "Enter" && (t.ctrlKey || t.metaKey || !this.multiline(t.composedPath()[0])) && (t.preventDefault(), this.apply());
    }, this.nameBefore = null;
  }
  connectedCallback() {
    super.connectedCallback(), this.fields = ii(this.entry, this.block.params);
    const t = this.block.params, e = this.rawFrom(t);
    this.raw = e;
    const n = this.fields.filter((o) => o.kind === "json" && Object.prototype.hasOwnProperty.call(t, o.key));
    this.fields.some((o) => o.kind === "json") && Bd().then(() => {
      const o = { ...this.raw };
      for (const a of n) o[a.key] === JSON.stringify(t[a.key]) && (o[a.key] = tr(t[a.key]));
      this.raw = o;
    }).catch(() => {
    }), this.comment = this.block.comment ?? "", this.blockId = this.block.id, this.expose = structuredClone(this.block.expose ?? {}), this.hand = structuredClone(this.block.hand ?? {}), this.retain = this.block.retain !== !1;
    const i = this.entry.code;
    if (i) {
      this.code = String(t.code ?? this.entry.params.code ?? ""), this.portsBefore = Yd("ports" in t ? t : this.entry.params, i.reserved), this.ports = this.portsBefore;
      const o = lp(ac(i, t.limits), this.ports, this.code);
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
      n.kind === "bool" ? e[n.key] = !!o : n.kind === "json" ? e[n.key] = i ? tr(o) : "" : n.kind === "optional" ? e[n.key] = o == null ? "" : n.type === "BOOL" ? String(!!o) : vt(o) : n.kind === "number" ? e[n.key] = i ? vt(o) : "" : e[n.key] = String(o ?? "");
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
    if (this.entry.type === fn) {
      const e = String(this.raw[Ae] ?? "");
      return this.fields.map((n) => n.meta.group ? { ...n, default: Vd(this.entry, e, n.key) } : n);
    }
    if (!this.entry.code) return this.fields;
    const t = vi(this.entry, { ports: Dn(this.ports) });
    return ii(t, {}).filter((e) => e.input);
  }
  /** Inputs driven by a wire, by their current (possibly renamed) name. */
  wiredNow() {
    return this.entry.code ? new Set(this.ports.in.filter((t) => t.from !== void 0 && this.wired.has(t.from)).map((t) => t.name)) : this.wired;
  }
  rawConst(t, e) {
    return t.type === "BOOL" ? !!e : e == null ? "" : t.type === "DATA" ? JSON.stringify(e) : t.type === "TEXT" ? String(e) : vt(e);
  }
  parsed() {
    return this.currentFields().map((t) => ({ f: t, r: this.isCurve(t) ? Hp(String(this.rawOf(t)), String(t.default)) : cr(t, this.rawOf(t)) }));
  }
  /** The POINTS text of the characteristic curve (checked like the engine, sorted by x on apply). */
  isCurve(t) {
    return this.entry.type === "INTERP" && t.key === "POINTS";
  }
  apply(t = !1) {
    var p, d;
    const e = this.parsed();
    if (e.some(({ r: u }) => !u.ok) || this.idProblem() || this.codeProblems()) return;
    const n = this.entry.code, i = n ? this.limitValues() : {};
    if (n && !t && cp(n, this.block.params.limits, i)) {
      this.confirmLimits = !0;
      return;
    }
    const o = $n in this.block.params ? { [$n]: this.block.params[$n] } : {};
    n && (o.code = this.code, o.ports = Dn(this.ports), o.limits = si(n, i));
    const a = this.wiredNow();
    for (const { f: u, r: m } of e)
      u.input && a.has(u.key) ? u.key in this.block.params && (o[u.key] = this.block.params[u.key]) : m.ok && m.value !== void 0 && (o[u.key] = m.value);
    const r = {};
    for (const [u, m] of Object.entries(this.expose)) {
      const b = {};
      (p = m.name) != null && p.trim() && (b.name = m.name.trim()), (d = m.unit) != null && d.trim() && (b.unit = m.unit.trim()), r[u] = b;
    }
    const c = {};
    for (const [u, m] of Object.entries(this.hand)) (m.on || m.ha) && (c[u] = { on: m.on, value: m.value, ha: !!m.ha });
    const h = { id: this.blockId.trim(), params: o, comment: this.comment.trim(), expose: r, hand: c };
    this.entry.retain && (h.retain = this.retain), n && (h.portMap = op(this.ports, this.portsBefore)), this.dispatchEvent(new CustomEvent("apply", { detail: h }));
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
    var h;
    const n = this.rawOf(t), i = t.input && this.wiredNow().has(t.key), o = (p) => this.set(t.key, p.target.value), a = (p) => this.set(t.key, p.detail.value);
    if (t.kind === "entity")
      return y`<yaac-entity-picker .value=${String(n)} .states=${this.states} .entityRole=${Zf(this.entry, t.key)}
        @change=${(p) => this.set(t.key, p.detail.value)}></yaac-entity-picker>`;
    if (t.kind === "bool")
      return y`<label class="check"><input type="checkbox" .checked=${!!n} ?disabled=${i}
        @change=${(p) => this.set(t.key, p.target.checked)} />${l(n ? "1 (on)" : "0 (off)")}</label>`;
    if (t.kind === "choice")
      return y`<select .value=${String(n)} @change=${o}>
        ${t.meta.options.map((p) => y`<option value=${p} ?selected=${p === String(n)}>${p}</option>`)}</select>`;
    const r = this.entry.cfg && t.meta.group ? this.cfgPlaceholder(t) : null;
    if (t.kind === "optional" && t.type === "BOOL")
      return y`<select .value=${String(n)} @change=${o}>
        <option value="" ?selected=${n === ""}>${r ?? l("empty: hold last value")}</option>
        <option value="false" ?selected=${n === "false"}>${l("0 (off)")}</option>
        <option value="true" ?selected=${n === "true"}>${l("1 (on)")}</option></select>`;
    if (this.entry.category === "ref" && t.key === "name")
      return y`<yaac-combo placeholder=${l("e.g. setpoint_living")} .value=${String(n)} .options=${this.refNames} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && ((h = t.meta.suggest) != null && h.length))
      return y`<yaac-combo .value=${String(n)} .options=${t.meta.suggest} @change=${a}></yaac-combo>`;
    if (t.kind === "text" && t.key === "PROGRAM") {
      const p = rm(String(n)), d = (m, b, f) => this.set(t.key, no(p.map((g, v) => v === m ? { ...g, [b]: f } : g))), u = (m, b, f, g) => y`<input autocomplete="off" data-1p-ignore data-lpignore="true"
        type="text" style="width:${g}" placeholder=${f} .value=${p[m][b]} @change=${(v) => d(m, b, v.target.value)} />`;
      return y`<div class="program">
        ${p.map(
        (m, b) => y`<div class="prow">
            ${u(b, "days", l("daily"), "7em")} ${u(b, "time", "06:00", "4.5em")} = ${u(b, "value", "0", "4em")}
            <button type="button" title=${l("Delete row")} @click=${() => this.set(t.key, no(p.filter((f, g) => g !== b)))}>✕</button>
          </div>`
      )}
        <button type="button" @click=${() => this.set(t.key, no([...p, { days: "Mo-Fr", time: "12:00", value: "0" }]))}>+ ${l("Switch point")}</button>
        ${e ? y`<input type="text" class="bad" .value=${String(n)} @input=${o} />` : z}
      </div>`;
    }
    if (t.kind === "text" && t.key === "attribute") {
      const p = String(this.raw.entity_id ?? "");
      return y`<yaac-combo .value=${String(n)} placeholder=${l("empty = state")} .options=${tm(this.states, p)} @change=${a}></yaac-combo>`;
    }
    const c = r ?? (t.kind === "optional" ? l("empty: hold last value") : t.kind === "number" || t.kind === "json" ? l("Default {value}", { value: vt(t.default) }) : "");
    return t.kind === "json" ? y`<textarea rows=${Math.min(10, Math.max(2, String(n).split(`
`).length + 1))} spellcheck="false" class=${e ? "bad" : ""} .value=${String(n)} placeholder=${i ? l("wired") : c}
        ?disabled=${i} @input=${o}></textarea>` : y`<input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${e ? "bad" : ""} inputmode=${t.kind === "text" ? "text" : "decimal"}
      .value=${String(n)} placeholder=${i ? l("wired") : c} ?disabled=${i} @input=${o} />`;
  }
  renderField(t, e) {
    const n = t.meta.unit ? y` <span class="unit">[${t.meta.unit}]</span>` : z;
    return y`<div class="row">
      <label title=${t.key}>${Lt(this.entry, t.key)}${n}</label>
      <div>
        ${this.renderInput(t, e)}
        ${e ? y`<div class="err">${e}</div>` : z}
        ${t.desc || t.type === "DATA" || t.type === "TEXT" ? y`<div class="help">${t.desc || (t.type === "DATA" ? l("JSON or YAML value, e.g. brightness_pct: 40") : l("Text"))}${t.input && this.wiredNow().has(t.key) ? ` · ${l("wired")}` : ""}</div>` : z}
        ${this.entry.type === zs && t.key === "webhook_id" ? this.renderWebhookUrl() : z}
      </div>
    </div>`;
  }
  /** Full URL of a webhook block with a copy button (from the id as typed). */
  renderWebhookUrl() {
    const t = String(this.raw.webhook_id ?? "").trim();
    if (!t) return y`<div class="help">${l("The id is made when the plan is saved.")}</div>`;
    const e = $p(t, this.baseUrl || location.origin), n = () => {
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
    const t = Object.entries(this.entry.outputs).filter(([, n]) => Si(n));
    if (!t.length || this.entry.type.startsWith("OUT_")) return z;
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
            @change=${(a) => this.setExpose(n, a.target.checked ? {} : null)} />${Lt(this.entry, n)}</label>
          <div>
            ${o ? y`${e(n, "name", l("Name (empty = plan, block, output)"))}
                  ${i === "BOOL" ? z : e(n, "unit", l("Unit, e.g. °C"))}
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
      <div class="help">${this.retain ? l("Continues where it stopped (time while HA is off does not count)") : l("Starts from scratch after a restart")}</div>` : z;
  }
  /** Manual mode per output: on/off, value and HA control (switch + number/switch). */
  renderHand() {
    const t = Object.entries(this.entry.outputs).filter(([, e]) => Si(e));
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
            @change=${(a) => this.setHand(e, { on: a.target.checked })} />${Lt(this.entry, e)}</label>
          <div>
            ${o}
            <label class="check"><input type="checkbox" .checked=${!!(i != null && i.ha)}
              @change=${(a) => this.setHand(e, { ha: a.target.checked })} />${l("Controllable in HA")}</label>
            <div class="help">${i != null && i.on ? l("Output is at the manual value") : l("Automatic")}${i != null && i.ha ? ` · ${l("switch “… Manual” + {kind} “… Manual value”", { kind: n === "BOOL" ? "switch" : "number" })}` : ""}</div>
          </div>
        </div>`;
    })}` : z;
  }
  /** Current (unsaved) SCALE settings; wired limits use their live value if known. */
  scaleCfg() {
    const t = (e) => {
      const n = this.liveInputs[e];
      if (this.wired.has(e) && typeof n == "number") return n;
      const i = this.fields.find((r) => r.key === e), o = i ? cr(i, this.raw[e]) : null, a = o != null && o.ok && typeof o.value == "number" ? o.value : Number((i == null ? void 0 : i.default) ?? 0);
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
   * COLOR/RGBWW: picker and hex code (R/G/B) and a slider plus number field per channel; all write the raw
   * channel constants. The big swatch shows the mixed colour (RGBWW: the approximated light).
   */
  renderMixer(t, e) {
    const n = this.wiredNow(), i = this.entry.input_defaults, o = su(this.raw, n, this.liveInputs, i, e), a = Ci(o, e), r = qo(o, e), c = Is(o.slice(0, 3).map((f) => f ?? 0)), h = e.channels.every((f) => n.has(f)), p = Vo.every((f) => n.has(f)), d = this.hexDraft ?? $c(o) ?? "", u = this.hexDraft !== null && !Ko(this.hexDraft), m = (f, g = null) => {
      this.hexDraft = g, f && (this.raw = f);
    }, b = (f, g) => {
      const v = n.has(f), x = o[g], w = v ? void 0 : t.get(f);
      return y`<div class="mix-row">
        <label for="mix-${f}" title=${f}>${Lt(this.entry, f)}</label>
        <input id="mix-${f}" type="range" min="0" max=${Ls(f, e)} step="1" class="ch-${f}" .value=${String(x ?? 0)} ?disabled=${v}
          aria-label=${Lt(this.entry, f)} @input=${(S) => m(Go(this.raw, n, f, Number(S.target.value), e))} />
        <input type="text" inputmode="numeric" class="num ${w ? "bad" : ""}" autocomplete="off" data-1p-ignore data-lpignore="true"
          aria-label=${Lt(this.entry, f)} ?disabled=${v}
          .value=${v ? x === null ? "" : String(x) : String(this.raw[f] ?? "")}
          placeholder=${v ? "–" : vt(i[f])} title=${v ? l("wired") : l("Default {value}", { value: vt(i[f]) })}
          @input=${(S) => m(iu(this.raw, n, f, S.target.value, e))} />
        <span class="help">${v ? x === null ? l("wired") : `${l("wired")} · ${l("live")}` : z}</span>
        ${w ? y`<div class="err">${w}</div>` : z}
      </div>`;
    };
    return y`<h3>${l("Color mixer")}</h3>
      <div class="mixer">
        <div class="mix-top">
          <div class="swatch-big ${a ? "" : "unknown"}" style=${a ? `background:${a};color:${kc(a)}` : ""}
            title=${e.type === Ds ? l("Approximation of the light (RGB, white channels and brightness)") : ""}>${r ?? "?"}</div>
          <input type="color" .value=${c} ?disabled=${p} title=${l("Pick a color")} aria-label=${l("Pick a color")}
            @input=${(f) => m(vr(this.raw, n, f.target.value))} />
          <input type="text" class="hex ${u ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Hex code")} placeholder="#rrggbb" .value=${d} ?disabled=${p}
            @input=${(f) => {
      const g = f.target.value;
      m(vr(this.raw, n, g), g);
    }}
            @change=${() => {
      u || (this.hexDraft = null);
    }} />
        </div>
        <div class="mix-rows">${e.channels.map(b)}</div>
        <div class="help">${h ? l("All channels are wired: the color comes from the inputs.") : e.channels.some((f) => n.has(f)) ? l("Only the unwired channels are set here; wired channels follow their wire.") : e.type === Ds ? l("Sets the constants R, G, B, cold white CW, warm white WW (0–255) and the brightness BRI (0–100 %).") : l("Sets the constants R, G and B (0–255).")}</div>
      </div>`;
  }
  // -- Balcony / facade -------------------------------------------------------------
  /** FACADE windows as typed (the raw ``windows`` text; unparseable = none). */
  facadeWindows() {
    return Cr(String(this.raw.windows ?? "")) ?? [];
  }
  setWindows(t, e = {}) {
    this.winDraft = e, this.set("windows", ym(t));
  }
  /** One window cell typed: kept as text, the window takes the number when it parses. */
  typeWindowCell(t, e, n, i) {
    const o = t.map((a) => ({ ...a }));
    if (n === "name") o[e].name = i;
    else {
      const a = Ht(i);
      a !== null && (o[e][n] = a);
    }
    this.setWindows(o, n === "name" ? this.winDraft : { ...this.winDraft, [`${e}:${n}`]: i });
  }
  /** FACADE: a window cell does not parse or a window is not valid (Apply is disabled). */
  facadeProblems() {
    return Object.values(this.winDraft).some((t) => Ht(t) === null || Ht(t) < 0) ? !0 : this.facadeWindows().some((t) => Tr(t).length > 0);
  }
  /** FACADE: facade azimuth, one drawing (tabs) with the sun preview, the window table, the balcony collapsed. */
  renderFacade(t) {
    var u, m;
    const e = this.facadeWindows(), n = Cr(String(this.raw.windows ?? "")) === null, i = new Map(this.fields.map((b) => [b.key, b])), o = (b) => {
      const f = i.get(b);
      if (!f) return z;
      const g = t.get(b);
      return y`<div class="fac-field">
        <label title=${f.desc}>${b}${f.meta.unit ? y` <span class="unit">[${f.meta.unit}]</span>` : z}</label>
        ${this.renderInput(f, g)}
        ${g ? y`<div class="err">${g}</div>` : z}
      </div>`;
    }, a = i.get("facade_az"), r = t.get("facade_az"), c = vm(this.raw), h = (b) => Number(c[b]) || 0, p = [
      h("ovh_depth") > 0 ? `${l("ceiling")} ${vt(h("ovh_depth"))} m` : "",
      h("wall_l_depth") > 0 ? `${l("left")} ${vt(h("wall_l_depth"))} m` : "",
      h("wall_r_x") > 0 && h("wall_r_depth") > 0 ? `${l("right")} ${vt(h("wall_r_depth"))} m` : ""
    ].filter(Boolean), d = Eo.some((b) => t.get(b));
    return y`<h3>${l("Balcony / facade")}</h3>
      ${a ? y`<div class="fac-az">
            <label for="fac-az">facade_az <span class="unit">[°]</span></label>
            <input id="fac-az" type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${r ? "bad" : ""}
              .value=${String(this.raw.facade_az ?? "")} placeholder=${l("empty")} @input=${(b) => this.set("facade_az", b.target.value)} />
            <div class="help">${a.desc}</div>
            ${r ? y`<div class="err">${r}</div>` : z}
          </div>` : z}
      <yaac-facade-view .geo=${c} .windows=${e} .lat=${((u = this.site) == null ? void 0 : u.lat) ?? null} .lon=${((m = this.site) == null ? void 0 : m.lon) ?? null}></yaac-facade-view>
      <details class="grp" ?open=${d}>
        <summary>${l("Balcony: ceiling and side walls")}<span class="sum">${p.length ? p.join(" · ") : l("none")}</span></summary>
        <div class="help">${l("All lengths in metres. Reference point (red dot): the inner face of the left wall at the glass, on the floor, seen from inside looking out; x runs to the right. Depth 0 = no wall or ceiling, wall height 0 = higher than the windows.")}</div>
        <div class="fac-fields">${Eo.map(o)}</div>
      </details>
      ${this.renderFacadeWindows(e, n)}`;
  }
  /** FACADE window table: number, name, the four lengths, delete. */
  renderFacadeWindows(t, e) {
    const n = (i, o, a) => {
      const r = this.winDraft[`${i}:${a}`], c = r !== void 0 && (Ht(r) === null || Ht(r) < 0);
      return y`<input type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${c ? "bad" : ""}
        aria-label="${ri(o, i)} ${a}" .value=${r ?? String(o[a])}
        @input=${(h) => this.typeWindowCell(t, i, a, h.target.value)} />`;
    };
    return y`<h3>${l("Windows")}</h3>
      <div class="fac-win">
        <span class="hd wnum" title=${l("Window number: the window input of the blind template")}>#</span><span class="hd wname">${l("Name")}</span>${Ao.map((i) => y`<span class="hd">${i} [m]</span>`)}<span></span>
        ${t.map((i, o) => {
      const a = Tr(i);
      return y`<span class="wnum" title=${l("Window number: the window input of the blind template")}>${o + 1}</span>
            <input class="wname" type="text" autocomplete="off" data-1p-ignore data-lpignore="true" maxlength="40" .value=${i.name}
              aria-label=${l("Name of window {n}", { n: o + 1 })} @input=${(r) => this.typeWindowCell(t, o, "name", r.target.value)} />
            ${Ao.map((r) => n(o, i, r))}
            <button type="button" title=${l("Delete window")} aria-label=${l("Delete window")} @click=${() => this.setWindows(t.filter((r, c) => c !== o))}>✕</button>
            ${a.length ? y`<div class="err">${a.includes("top") ? l("win_top must be above win_bottom") : l("Lengths must be numbers ≥ 0")}</div>` : z}`;
    })}
      </div>
      ${e ? y`<div class="err">${l("Not valid JSON or YAML")}</div>` : z}
      <div class="fac-win-bar">
        <button type="button" class="port-add" ?disabled=${t.length >= 20}
          @click=${() => this.setWindows([...t, bm(t, "")])}>+ ${l("Window")}</button>
        <div class="help">${l("# = the window input of a blind (1 = first, 0 = none: the sun counts as on the glass). Removing a window renumbers the ones after it.")}</div>
      </div>`;
  }
  // -- Settings block -------------------------------------------------------------------
  /** Settings block: another kind has other settings; values of the old kind are dropped. */
  changeKind(t) {
    t !== this.raw[Kt] && (this.entry = tc(this.entry, { [Kt]: t }), this.fields = ii(this.entry, { [Kt]: t }), this.raw = this.rawFrom({ [Kt]: t }));
  }
  /** Placeholder of an empty settings param of a reading block: from CFG, else the schema default. */
  cfgPlaceholder(t) {
    const e = qd(this.cfgSchema, t.key);
    if (e == null) return l("from CFG");
    const n = typeof e == "boolean" ? l(e ? "1 (on)" : "0 (off)") : vt(e);
    return l("from CFG / default: {value}", { value: n });
  }
  /** Settings params of a block that reads a Settings block: empty = the CFG value, else the default. */
  renderSettings(t) {
    const e = new Map(this.fields.map((n) => [n.key, n]));
    return y`<h3>${l("Settings (override)")}</h3>
      <div class="help">${l("Empty fields take the value of the Settings block at CFG, else the default. A value set here wins.")}</div>
      ${Kd(this.entry, this.cfgSchema).map(({ title: n, keys: i }) => {
      const o = i.filter((a) => this.raw[a] !== "" && this.raw[a] !== void 0);
      return y`<details class="grp cfg-group" ?open=${o.length > 0 || i.some((a) => t.get(a))}>
          <summary>${n || l("Settings")}${o.length ? y`<span class="dev-badge">${l("{n} changed", { n: o.length })}</span>` : z}
            <span class="sum">${o.join(", ")}</span></summary>
          ${i.map((a) => e.get(a)).filter((a) => !!a).map((a) => this.renderField(a, t.get(a.key)))}
        </details>`;
    })}`;
  }
  /** Settings block: kind, preset (if the kind has some), then one collapsible group per topic
   * with its deviations marked. */
  renderCfg(t) {
    var p, d;
    const e = this.entry, n = this.currentParams(), i = String(this.raw[Ae] ?? ""), o = String(this.raw[Kt] ?? ""), a = new Map(this.currentFields().map((u) => [u.key, u])), r = ((p = e.meta[Kt]) == null ? void 0 : p.options) ?? [], c = ((d = e.meta[Ae]) == null ? void 0 : d.options) ?? [""], h = Io(e, { [Kt]: o });
    return y`<h3>${l("Settings")}</h3>
      <div class="cfg-preset">
        <label for="cfg-kind">${l("Kind")}</label>
        <select id="cfg-kind" class=${t.get(Kt) ? "bad" : ""} @change=${(u) => this.changeKind(u.target.value)}>
          ${(r.includes(o) ? r : [...r, o]).map((u) => y`<option value=${u} ?selected=${u === o}>${Wd(e, u)}</option>`)}
        </select>
      </div>
      ${h ? y`<div class="help">${h.texts.text}</div>` : y`<div class="err">${l("Unknown kind {kind}", { kind: o })}</div>`}
      ${c.length > 1 ? y`<div class="cfg-preset">
            <label for="cfg-preset">${(h == null ? void 0 : h.texts.preset) || l("Preset")}</label>
            <select id="cfg-preset" @change=${(u) => this.set(Ae, u.target.value)}>
              ${c.map((u) => y`<option value=${u} ?selected=${u === i}>${Fd(e, u)}</option>`)}
            </select>
          </div>` : z}
      <div class="help">${l("Empty fields use the value shown in grey: the preset's, else the default. Only deviations are stored; a value set on the reading block (a blind's override input, an energy block's own setting) wins over these settings.")}</div>
      ${Ud(e).map(({ title: u, keys: m }) => {
      const b = Gd(e, n, m);
      return y`<details class="grp cfg-group" ?open=${m.some((f) => t.get(f))}>
          <summary>${u}${b.length ? y`<span class="dev-badge">${l("{n} changed", { n: b.length })}</span>` : z}
            <span class="sum">${b.join(", ")}</span></summary>
          <div class="cfg-grid">${m.map((f) => this.renderCfgField(a.get(f), t.get(f), nc(e, n, f)))}</div>
        </details>`;
    })}`;
  }
  renderCfgField(t, e, n) {
    const i = t.meta.unit ? y` <span class="unit">[${t.meta.unit}]</span>` : z, o = `cfg-${t.key}`, a = this.rawOf(t), r = t.kind === "bool" ? y`<input id=${o} type="checkbox" .checked=${!!a} @change=${(h) => this.set(t.key, h.target.checked)} />` : y`<input id=${o} type="text" inputmode="decimal" autocomplete="off" data-1p-ignore data-lpignore="true" class=${e ? "bad" : ""}
            .value=${String(a)} placeholder=${t.default === null ? l("auto") : vt(t.default)}
            @input=${(h) => this.set(t.key, h.target.value)} />`, c = l(n === "set" ? "Changed here" : n === "preset" ? "Changed by the preset" : "Default");
    return y`<div class="cfg-field ${n ?? ""}" title=${c}>
      <label for=${o}>${t.key}${i}</label>
      ${r}
      ${e ? y`<div class="err">${e}</div>` : z}
      ${t.desc ? y`<div class="help">${t.desc}</div>` : z}
    </div>`;
  }
  warning() {
    return this.entry.type === "FORECAST" ? Jf(this.states, this.raw) : null;
  }
  render() {
    const t = this.entry, e = this.parsed(), n = new Map(e.map(({ f: p, r: d }) => [p.key, d.ok ? void 0 : d.error])), i = new Set(sc(t)), o = this.fields.filter((p) => !p.input && !i.has(p.key) && gc(p, this.raw)), a = this.fields.filter((p) => p.input), r = this.idProblem(), c = this.wiredNow(), h = !!r || this.codeProblems() || t.type === ms && this.facadeProblems() || e.some(({ f: p, r: d }) => !d.ok && !(p.input && c.has(p.key)));
    return y`
      <div class="card ${t.code || t.type === ms || t.type === fn || t.type === "INTERP" ? "wide" : ""}" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Properties {id}", { id: this.block.id })} @pointerdown=${(p) => p.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}>
          <span class="badge" style="background:${t.color}">${t.symbol}</span>
          <div><h2>${t.title}</h2><div class="sub">${this.renderId()} · ${t.type}</div></div>
        <span class="grow"></span>
          <button class="ghost-btn ${this.help ? "on" : ""}" title=${l("Help: what the inputs, outputs and parameters do")}
            aria-pressed=${this.help ? "true" : "false"} @click=${() => this.help = !this.help}>?</button>
          ${this.ghostButton()}</header>
        ${this.help ? this.renderHelp() : y`<div class="body">
          ${t.desc ? (t.type === ms || t.type === fn) && !this.descOpen ? y`<p class="desc clamp" title=${l("Show the whole description")} @click=${() => this.descOpen = !0}>${t.desc}</p>` : y`<p class="desc">${t.desc}</p>` : z}
          ${r ? y`<p class="err">${r}</p>` : z}
          ${this.blockId.trim() !== this.block.id && !r && Object.keys(this.block.expose ?? {}).length ? y`<p class="warn">${l("Exposed outputs of this block become new HA entities after renaming.")}</p>` : z}
          ${this.warning() ? y`<p class="warn">${this.warning()}</p>` : z}
          ${t.code ? this.renderCode() : z}
          ${t.type === "INTERP" ? this.renderCurve() : z}
          ${o.length && t.type !== ms && t.type !== fn ? y`<h3>${l("Parameters")}</h3>${o.map((p) => this.renderField(p, n.get(p.key)))}` : z}
          ${t.type === ms ? this.renderFacade(n) : z}
          ${t.type === fn ? this.renderCfg(n) : z}
          ${i.size ? this.renderSettings(n) : z}
          ${Je(t.type) ? this.renderMixer(n, Je(t.type)) : z}
          ${a.length && !Je(t.type) ? y`<h3>${l("Constants at inputs")}</h3>${a.map((p) => this.renderField(p, n.get(p.key)))}` : z}
          ${t.type === "SCALE" ? this.renderScale() : z}
          ${this.renderExpose()}
          ${this.renderHand()}
          ${this.renderRetain()}
          <h3>${t.type === "NOTE" ? l("Text") : t.type === "FRAME" ? l("Title") : l("Comment")}</h3>
          <textarea rows=${t.type === "NOTE" ? 6 : 2}
            placeholder=${t.type === "NOTE" ? l("Text of the note") : t.type === "FRAME" ? l("e.g. Outdoor temperature") : l("Shown below the block")} .value=${this.comment}
            @input=${(p) => this.comment = p.target.value}></textarea>
        </div>`}
        <footer>
          ${this.typeActions && t.type === "FRAME" ? y`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("save-type"))}>${l("Save as block type…")}</button>` : z}
          ${this.typeActions && Gt(t.type) ? y`<button style="margin-right:auto" @click=${() => this.dispatchEvent(new CustomEvent("edit-type"))}>${l("Edit block type")}</button>` : z}
          <button @click=${() => this.close()}>${l("Cancel")}</button>
          <button class="primary" ?disabled=${h} @click=${() => this.apply()}>${l("Apply")}</button>
        </footer>
        ${this.confirmLimits ? this.renderLimitConfirm() : z}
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
        ${t.wired ? y`<span class="bh-val">${l("wired")}${typeof n == "number" ? ` · ${vt(n)}` : ""}</span>` : e === "in" ? y`<span class="bh-val ${t.changed ? "set" : ""}">= ${t.value || "—"}</span>` : z}</div>
      <div class="help">${t.desc || l("No description")}</div></div>`;
  }
  renderHelp() {
    const t = this.entry, e = this.currentParams(), n = t.code ? vi(t, { ports: Dn(this.ports) }) : t, i = pm(n, e, this.wiredNow()), o = dm(i), a = o.length;
    return y`<div class="body bh">
      ${t.desc ? y`<p class="desc">${t.desc}</p>` : z}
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
          </div>` : z}
      ${i.params.length ? y`<h3>${l("Parameters")}</h3>
          <div class="bh-params">
            ${i.params.map((r) => y`<div class="bh-param">
              <div class="bh-name"><b>${r.key}</b>${r.unit ? y` <span class="unit">[${r.unit}]</span>` : z}</div>
              <div><span class="bh-val ${r.changed ? "set" : ""}">= ${r.value || "—"}</span>
                ${r.changed ? y`<span class="help"> · ${l("Default {value}", { value: r.def || "—" })}</span>` : z}
                <div class="help">${r.desc || l("No description")}</div></div></div>`)}
          </div>` : z}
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
    return or(t, e).size || Gi(this.ports, t.reserved).size || this.ports.in.length > e.ports || this.ports.out.length > e.ports ? !0 : vo(this.code) > e.chars;
  }
  /** New port list; the header comment of the code (``# inputs: …``) follows it. */
  setPorts(t) {
    this.ports = t, this.code = cc(this.code, Dn(t));
  }
  /** Add a port: the header lists it, a new output also gets an assignment in the code. */
  addPortTo(t, e) {
    const n = tp(this.ports, t, e);
    n !== this.ports && (this.ports = n, this.code = mp(this.code, Dn(n), t, n[t][n[t].length - 1].name));
  }
  /** Name field left: the code uses the new name too (when it is valid and not taken). */
  finishRename(t, e) {
    var o;
    const n = this.nameBefore;
    this.nameBefore = null;
    const i = (o = this.ports[t][e]) == null ? void 0 : o.name;
    !n || !i || n === i || Gi(this.ports, this.entry.code.reserved).has(`${t}:${e}`) || (this.code = pp(this.code, n, i));
  }
  /** Change one port; the constant of an input moves with its name and is dropped when its type changes. */
  changePort(t, e, n) {
    const i = this.ports[t][e];
    if (t === "in" && i.name in this.raw && (n.name !== void 0 && n.name !== i.name || n.type && n.type !== i.type)) {
      const o = { ...this.raw };
      (!n.type || n.type === i.type) && (o[n.name] = o[i.name]), delete o[i.name], this.raw = o;
    }
    this.setPorts(np(this.ports, t, e, n));
  }
  /** Raw text of a field; inputs added in the dialog have none yet. */
  rawOf(t) {
    return this.raw[t.key] ?? (t.kind === "bool" ? !1 : "");
  }
  async runCheck() {
    if (this.codeCheck) {
      this.checking = !0;
      try {
        const t = { code: this.code, ports: Dn(this.ports), limits: si(this.entry.code, this.limitValues()) };
        this.checkErrors = (await this.codeCheck(t)).errors;
      } catch (t) {
        this.checkErrors = [String(t.message ?? t)];
      } finally {
        this.checking = !1;
      }
    }
  }
  renderPortRow(t, e, n, i) {
    var p;
    const o = this.entry.code, a = this.ports[t], r = (d) => this.changePort(t, n, d), c = t === "in" && e.invalid === "default", h = (d) => {
      const u = ap(e.type, d);
      r({ default: u.ok ? u.value : d });
    };
    return y`<div class="prow port-row">
      <input type="text" class="pname ${i === "name" || i === "twice" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
        aria-label=${l("Name")} .value=${e.name} @input=${(d) => r({ name: d.target.value.trim() })}
        @focus=${() => this.nameBefore = e.name} @change=${() => this.finishRename(t, n)} />
      <select aria-label=${l("Type")} .value=${Xi(e)} @change=${(d) => r(ip(d.target.value))}>
        ${o.types.map((d) => y`<option value=${d} ?selected=${d === Xi(e)}>${d}</option>`)}
        ${o.types.includes("DATA") ? y`<option value=${bi} ?selected=${Xi(e) === bi} title=${l("DATA with named values (e.g. from a Bundle block), drawn in its own colour")}>${l("DATA bundle")}</option>` : z}
      </select>
      ${t === "in" ? y`<select aria-label=${l("Invalid value")} title=${l("What an invalid input value does")} .value=${e.invalid ?? "skip"}
            @change=${(d) => r({ invalid: d.target.value })}>
            ${o.invalid.map((d) => {
      var u;
      return y`<option value=${d} ?selected=${d === (e.invalid ?? "skip")}>${((u = io[d]) == null ? void 0 : u.call(io)) ?? d}</option>`;
    })}
          </select>` : z}
      ${c ? y`<input type="text" class="pdef ${i === "default" ? "bad" : ""}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"
            aria-label=${l("Default value")} placeholder=${l("Default value")} .value=${rp(e.type, e.default)}
            @change=${(d) => h(d.target.value)} />` : z}
      <button type="button" title=${l("Move up")} ?disabled=${n === 0} @click=${() => this.setPorts(ir(this.ports, t, n, -1))}>↑</button>
      <button type="button" title=${l("Move down")} ?disabled=${n === a.length - 1} @click=${() => this.setPorts(ir(this.ports, t, n, 1))}>↓</button>
      <button type="button" title=${l("Remove")} @click=${() => this.setPorts(ep(this.ports, t, n))}>✕</button>
      <input type="text" class="pdesc" autocomplete="off" data-1p-ignore data-lpignore="true" aria-label=${l("Description")}
        placeholder=${l("Description (tooltip)")} .value=${e.desc ?? ""} @change=${(d) => r({ desc: d.target.value })} />
      ${i ? y`<div class="err">${((p = oo[i]) == null ? void 0 : p.call(oo)) ?? i}</div>` : z}
    </div>`;
  }
  renderPorts(t) {
    const e = this.entry.code, n = this.limitValues().ports || e.limits.ports, i = Gi(this.ports, e.reserved), o = this.ports[t];
    return y`<h3>${l(t === "in" ? "Inputs" : "Outputs")}</h3>
      ${o.map((a, r) => this.renderPortRow(t, a, r, i.get(`${t}:${r}`)))}
      ${o.length > n ? y`<div class="err">${l("At most {n}", { n })}</div>` : z}
      <button type="button" class="port-add" ?disabled=${o.length >= n} @click=${() => this.addPortTo(t, n)}>
        + ${l(t === "in" ? "Input" : "Output")}</button>
      ${o.length === n ? y`<div class="help">${l("At most {n}: raise the limit under Limits for more.", { n })}</div>` : z}`;
  }
  renderLimits() {
    const t = this.entry.code, e = this.limitValues(), n = or(t, e), i = Object.keys(si(t, e)).length;
    return y`<details class="limits" ?open=${i > 0 || n.size > 0}>
      <summary>${l("Limits")}${i ? ` (${l("{n} changed", { n: i })})` : ""}</summary>
      ${Object.keys(t.limits).map((o) => {
      var r;
      const a = n.get(o);
      return y`<div class="row">
          <label>${((r = In[o]) == null ? void 0 : r.call(In)) ?? o}</label>
          <div>
            <input type="text" inputmode="numeric" class=${a ? "bad" : ""} autocomplete="off" data-1p-ignore data-lpignore="true" .value=${this.limits[o] ?? ""}
              @input=${(c) => this.limits = { ...this.limits, [o]: c.target.value }} />
            ${a ? y`<div class="err">${this.limitProblemText(o, a)}</div>` : z}
            <div class="help">${l("Default {value}", { value: t.limits[o] })} · ${Lo(t, o) ? l("no maximum") : l("max. {n}", { n: t.max[o] ?? "" })}</div>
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
    const t = this.entry.code, e = this.codePolicy, n = this.limitValues(), i = vo(this.code), o = hp(this.checkErrors ?? []), a = () => this.renderRoot.querySelector("yaac-code-editor");
    return y`
      ${e && !e.code ? y`<p class="warn">${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}</p>` : z}
      ${e != null && e.imports ? y`<p class="warn">${l("Imports are allowed: the code runs with the full rights of Home Assistant.")}</p>` : z}
      <h3>${l("Code")}</h3>
      <yaac-code-editor .value=${this.code} .errors=${o.filter((r) => r.line > 0)}
        @change=${(r) => {
      this.code = r.detail.value, this.checkErrors = null;
    }}></yaac-code-editor>
      <div class="code-bar">
        <span class=${i > (n.chars || t.limits.chars) ? "err" : "help"}>${l("{n} of {max} characters", { n: i, max: n.chars || t.limits.chars })}</span>
        <span class="grow"></span>
        ${this.checkErrors !== null && !this.checkErrors.length ? y`<span class="ok">${l("No problems found")}</span>` : z}
        <button type="button" ?disabled=${this.checking || !this.codeCheck} @click=${() => void this.runCheck()}>${this.checking ? l("Checking…") : l("Check")}</button>
      </div>
      ${o.length ? y`<ul class="code-errors">${o.map(
      (r) => y`<li class="err">${r.line ? y`<a href="#" @click=${(c) => {
        var h;
        c.preventDefault(), (h = a()) == null || h.goto(r.line);
      }}>${l("line {n}", { n: r.line })}</a>: ${qt(r.text)}` : qt(r.text)}</li>`
    )}</ul>` : z}
      ${this.renderPorts("in")}
      ${this.renderPorts("out")}
      ${this.renderLimits()}`;
  }
  renderLimitConfirm() {
    const t = this.entry.code, e = yo(t, this.limitValues()), n = Object.entries(e).map(([i, o]) => {
      var a;
      return `${((a = In[i]) == null ? void 0 : a.call(In)) ?? i}: ${o} (${l("default")} ${t.limits[i]})`;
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
fa.styles = [Tn, um];
let ft = fa;
mt([
  W({ attribute: !1 })
], ft.prototype, "block");
mt([
  W({ attribute: !1 })
], ft.prototype, "entry");
mt([
  W({ attribute: !1 })
], ft.prototype, "wired");
mt([
  W({ attribute: !1 })
], ft.prototype, "refNames");
mt([
  W({ attribute: !1 })
], ft.prototype, "states");
mt([
  W({ attribute: !1 })
], ft.prototype, "baseUrl");
mt([
  W({ attribute: !1 })
], ft.prototype, "idError");
mt([
  W({ attribute: !1 })
], ft.prototype, "liveInputs");
mt([
  W({ type: Boolean })
], ft.prototype, "typeActions");
mt([
  W({ attribute: !1 })
], ft.prototype, "codePolicy");
mt([
  W({ attribute: !1 })
], ft.prototype, "codeCheck");
mt([
  W({ attribute: !1 })
], ft.prototype, "site");
mt([
  W({ attribute: !1 })
], ft.prototype, "cfgSchema");
mt([
  R()
], ft.prototype, "code");
mt([
  R()
], ft.prototype, "ports");
mt([
  R()
], ft.prototype, "limits");
mt([
  R()
], ft.prototype, "checkErrors");
mt([
  R()
], ft.prototype, "checking");
mt([
  R()
], ft.prototype, "confirmLimits");
mt([
  R()
], ft.prototype, "raw");
mt([
  R()
], ft.prototype, "comment");
mt([
  R()
], ft.prototype, "blockId");
mt([
  R()
], ft.prototype, "expose");
mt([
  R()
], ft.prototype, "hand");
mt([
  R()
], ft.prototype, "retain");
mt([
  R()
], ft.prototype, "hexDraft");
mt([
  R()
], ft.prototype, "copied");
mt([
  R()
], ft.prototype, "help");
mt([
  R()
], ft.prototype, "winDraft");
mt([
  R()
], ft.prototype, "descOpen");
zt("yaac-block-dialog", ft);
var Em = Object.defineProperty, Re = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Em(t, e, i), i;
};
const ma = class ma extends Se {
  constructor() {
    super(...arguments), this.saved = !1, this.name = "", this.mode = "event", this.cycle = "", this.enabled = !1, this.group = "", this.sheetsOn = {}, this.groups = [], this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.dispatchEvent(new CustomEvent("close")) : t.key === "Enter" && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.plan.name, this.mode = this.plan.mode, this.cycle = String(this.plan.cycle_ms), this.enabled = this.plan.enabled, this.group = this.plan.group ?? "", this.sheetsOn = Object.fromEntries(ue(this.plan).map((t) => [t.id, Ee(t)])), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  get values() {
    return { name: this.name.trim(), mode: this.mode, cycle_ms: Ht(this.cycle) ?? NaN, enabled: this.enabled, group: this.group.trim() };
  }
  apply() {
    const t = this.values;
    if (Object.keys(dr(t)).length) return;
    const e = { ...t, enabled: this.saved && t.enabled, sheetsOn: { ...this.sheetsOn } };
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  render() {
    const t = dr(this.values), e = (n) => (i) => n(i.target.value);
    return y`
      <div class="card" style=${this.cardStyle()} tabindex="-1" role="dialog" aria-label=${l("Plan settings")} @pointerdown=${(n) => n.stopPropagation()}>
        <header @pointerdown=${this.onHeaderDown}><div><h2>${l("Plan settings")}</h2><div class="sub">${this.plan.id}</div></div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t.name ? "bad" : ""} .value=${this.name} @input=${e((n) => this.name = n)} />
            ${t.name ? y`<div class="err">${t.name}</div>` : z}</div></div>
          <div class="row"><label>${l("Group")}</label><div>
            <yaac-combo placeholder=${l(_e)} .value=${this.group} .options=${this.groups}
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
                ${t.cycle_ms ? y`<div class="err">${t.cycle_ms}</div>` : z}</div></div>` : z}
          <div class="row"><label>${l("Active")}</label><div>
            <label class="check"><input type="checkbox" .checked=${this.saved && this.enabled} ?disabled=${!this.saved}
              @change=${(n) => this.enabled = n.target.checked} />${l("Plan runs in Home Assistant")}</label>
            <div class="help">${this.saved ? l("Takes effect on the next save.") : l("New plans start disabled. Can be enabled after the first save.")}</div></div></div>
          <div class="row"><label>${l("Sheets")}</label><div>
            ${ue(this.plan).map(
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
ma.styles = Tn;
let oe = ma;
Re([
  W({ attribute: !1 })
], oe.prototype, "plan");
Re([
  W({ type: Boolean })
], oe.prototype, "saved");
Re([
  R()
], oe.prototype, "name");
Re([
  R()
], oe.prototype, "mode");
Re([
  R()
], oe.prototype, "cycle");
Re([
  R()
], oe.prototype, "enabled");
Re([
  R()
], oe.prototype, "group");
Re([
  R()
], oe.prototype, "sheetsOn");
Re([
  W({ attribute: !1 })
], oe.prototype, "groups");
zt("yaac-plan-dialog", oe);
var Am = Object.defineProperty, Hs = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Am(t, e, i), i;
};
const ga = class ga extends Se {
  constructor() {
    super(...arguments), this.from = "", this.to = "", this.planId = "", this.links = [], this.picked = /* @__PURE__ */ new Set(), this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && (t.preventDefault(), this.apply(!0));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.picked = new Set(this.links.map(ys)), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  apply(t) {
    const e = t ? this.links.filter((n) => this.picked.has(ys(n))) : [];
    this.dispatchEvent(new CustomEvent("apply", { detail: e }));
  }
  toggle(t, e) {
    const n = new Set(this.picked);
    e ? n.add(ys(t)) : n.delete(ys(t)), this.picked = n;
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
      (t) => y`<label class="check"><input type="checkbox" .checked=${this.picked.has(ys(t))}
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
ga.styles = Tn;
let nn = ga;
Hs([
  W()
], nn.prototype, "from");
Hs([
  W()
], nn.prototype, "to");
Hs([
  W()
], nn.prototype, "planId");
Hs([
  W({ attribute: !1 })
], nn.prototype, "links");
Hs([
  R()
], nn.prototype, "picked");
const ys = (s) => `${s.plan_id}/${s.block_id}`;
zt("yaac-ref-rename-dialog", nn);
var _m = Object.defineProperty, Ni = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && _m(t, e, i), i;
};
const Zs = 140, Ys = 30, ya = class ya extends Se {
  constructor() {
    super(...arguments), this.inputs = [], this.signals = {}, this.mode = "backtest", this.rows = {}, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.rows = Qu(this.inputs, this.signals), this.addEventListener("keydown", this.onKey);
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
    const t = Mr(this.inputs, this.rows);
    Object.keys(t.errors).length || this.dispatchEvent(new CustomEvent("apply", { detail: t.signals }));
  }
  renderInput(t) {
    const e = this.rows[t.id] ?? { kind: "", raw: {} }, n = e.kind ? Bc(e.kind, t.type, e.raw) : null, i = (n == null ? void 0 : n.errors) ?? {}, o = n && !Object.keys(i).length ? Vu(n.spec, t.type, Qi(n.spec)) : null;
    return y`<div class="sig">
      <div class="head">
        <div class="name">${t.id} <span class="src">${t.source ? `(${t.source})` : ""} · ${t.type}</span></div>
        ${o ? y`<svg width=${Zs} height=${Ys} viewBox="0 0 ${Zs} ${Ys}" role="img"
              aria-label=${l("Preview over {span}", { span: kn(Qi(n.spec)) })}>
              <title>${l("Preview over {span}", { span: kn(Qi(n.spec)) })}</title>
              ${I`<rect width=${Zs} height=${Ys} rx="4"></rect><path d=${Ku(o, Zs, Ys)}></path>`}</svg>` : z}
        <select aria-label=${l("Signal of {id}", { id: t.id })}
          @change=${(a) => this.setRow(t.id, tf(e, a.target.value, t.type))}>
          <option value="" ?selected=${!e.kind}>${this.mode === "sim" ? l("No signal (start value)") : l("No signal (history)")}</option>
          ${Pi(t.type).map((a) => y`<option value=${a} ?selected=${e.kind === a}>${Nc(a)}</option>`)}
        </select>
      </div>
      ${e.kind ? y`<div class="fields">
            ${Object.entries(e.raw).map(([a, r]) => {
      const c = ju(a), h = c === "s" && typeof r == "string" ? Number(r.replace(",", ".")) : NaN;
      return y`<label class="field">
                <span>${Hu(a)}${c ? y` <span class="hint">[${c}]</span>` : z}</span>
                ${typeof r == "boolean" ? y`<span class="check"><input type="checkbox" .checked=${r}
                      @change=${(p) => this.setField(t.id, a, p.target.checked)} />${l(r ? "on" : "off")}</span>` : y`<input type="text" inputmode="decimal" autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other"
                      class=${i[a] ? "bad" : ""} .value=${r}
                      @input=${(p) => this.setField(t.id, a, p.target.value)} />`}
                ${i[a] ? y`<span class="err">${i[a]}</span>` : y`<span class="hint">${Number.isFinite(h) && h >= 60 ? kn(h) : ""}</span>`}
              </label>`;
    })}
          </div>` : z}
    </div>`;
  }
  render() {
    const t = Object.keys(Mr(this.inputs, this.rows).errors).length > 0;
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
ya.styles = [
  Tn,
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
let On = ya;
Ni([
  W({ attribute: !1 })
], On.prototype, "inputs");
Ni([
  W({ attribute: !1 })
], On.prototype, "signals");
Ni([
  W()
], On.prototype, "mode");
Ni([
  R()
], On.prototype, "rows");
zt("yaac-signal-dialog", On);
const Br = 50;
function Un(s) {
  var e;
  const t = (e = s.sim) == null ? void 0 : e.scenarios;
  return Array.isArray(t) ? t.filter((n) => n && typeof n.name == "string") : [];
}
function Om(s, t, e) {
  const n = { name: t, overrides: structuredClone(e) }, i = s.findIndex((o) => o.name === t);
  return i < 0 ? [...s, n] : s.map((o, a) => a === i ? n : o);
}
function Cm(s, t) {
  return s.filter((e) => e.name !== t);
}
function Tm(s) {
  const t = new Set(s.map((n) => n.name));
  let e = s.length + 1;
  for (; t.has(l("Scenario {n}", { n: e })); ) e++;
  return l("Scenario {n}", { n: e });
}
function Rr(s, t) {
  return t.trim() ? !s.some((e) => e.name === t) && s.length >= Br ? l("At most {n} scenarios per plan", { n: Br }) : "" : l("Enter a name");
}
function jc(s) {
  const t = s.overrides.length;
  if (!t) return l("No changes");
  const e = Math.max(...s.overrides.map((n) => Number(n.dt) || 0));
  return l("{n} changes within +{time}", { n: t, time: kn(e) });
}
function Pm(s) {
  return s.overrides.map((t) => `+${kn(t.dt)}  ${Dr[t.kind] ? l(Dr[t.kind]) : t.kind} ${t.key}${t.kind === "release" ? "" : ` = ${JSON.stringify(t.value)}`}`);
}
const Dr = {
  input: "input",
  force: "force",
  release: "release",
  params: "parameters",
  signal: "signal",
  answer: "answer"
};
function ao(s, t) {
  return t && Un(s).some((e) => e.name === t) ? t : "";
}
class zm {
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
var Nm = Object.defineProperty, na = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Nm(t, e, i), i;
};
const va = class va extends Se {
  constructor() {
    super(...arguments), this.scenarios = [], this.canSave = !1, this.name = "", this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" && this.requestClose();
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = Tm(this.scenarios), this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  save() {
    const t = this.name.trim();
    !this.canSave || Rr(this.scenarios, t) || this.dispatchEvent(new CustomEvent("save", { detail: { name: t } }));
  }
  render() {
    const t = this.name.trim(), e = Rr(this.scenarios, t), n = this.scenarios.some((i) => i.name === t);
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
      (i) => y`<div class="item" title=${Pm(i).join(`
`)}>
                  <div class="what"><b>${i.name}</b><span>${jc(i)}</span></div>
                  <button title=${l("Delete scenario")} @click=${() => this.dispatchEvent(new CustomEvent("delete", { detail: { name: i.name } }))}>${l("Delete")}</button>
                </div>`
    ) : y`<div class="help">${l("No scenarios yet.")}</div>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
va.styles = [
  Tn,
  It`
      .item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--yaac-border); }
      .item .what { flex: 1; min-width: 0; }
      .item .what b { display: block; font-size: 13px; overflow-wrap: anywhere; }
      .item .what span { font-size: 12px; color: var(--yaac-muted); }
      .save { display: flex; gap: 8px; }
      .save input { flex: 1; }
    `
];
let Qn = va;
na([
  W({ attribute: !1 })
], Qn.prototype, "scenarios");
na([
  W({ type: Boolean })
], Qn.prototype, "canSave");
na([
  R()
], Qn.prototype, "name");
zt("yaac-scenario-dialog", Qn);
function xe(s) {
  return Array.isArray(s) ? `[${s.map(xe).join(",")}]` : s && typeof s == "object" ? `{${Object.keys(s).filter((t) => s[t] !== void 0).sort().map((t) => `${JSON.stringify(t)}:${xe(s[t])}`).join(",")}}` : JSON.stringify(s);
}
const Ir = /* @__PURE__ */ new Set(["x", "y", "sheet"]), Bm = ["name", "group", "mode", "cycle_ms", "sheets"];
function Lr(s, t) {
  return Object.fromEntries(Object.entries(s).filter(([e]) => !t.has(e)));
}
const jr = (s) => `${s.from[0]}.${s.from[1]}>${s.to[0]}.${s.to[1]}${s.delay ? "~" : ""}`;
function Rm(s, t) {
  const e = new Map(s.blocks.map((g) => [g.id, g])), n = new Map(t.blocks.map((g) => [g.id, g])), i = [...n.keys()].filter((g) => !e.has(g)), o = [...e.keys()].filter((g) => !n.has(g)), a = [], r = [];
  for (const [g, v] of e) {
    const x = n.get(g);
    x && (xe(Lr(v, Ir)) !== xe(Lr(x, Ir)) ? a.push(g) : xe(v) !== xe(x) && r.push(g));
  }
  const c = new Map(s.wires.map((g) => [jr(g), g])), h = new Map(t.wires.map((g) => [jr(g), g])), p = [...h.keys()].filter((g) => !c.has(g)).length, d = [...c.keys()].filter((g) => !h.has(g)).length, u = [...c].filter(([g, v]) => h.has(g) && xe(v) !== xe(h.get(g))).length, m = Bm.filter((g) => xe(s[g] ?? (g === "group" ? "" : null)) !== xe(t[g] ?? (g === "group" ? "" : null))), b = i.length + o.length + a.length + p + d + m.length, f = r.length + u;
  return {
    blocksAdded: i,
    blocksRemoved: o,
    blocksChanged: a,
    blocksMoved: r,
    wiresAdded: p,
    wiresRemoved: d,
    wiresRerouted: u,
    settings: m,
    layoutOnly: !b && f > 0,
    same: !b && !f
  };
}
function Dm(s) {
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
function Im(s) {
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
function Lm(s) {
  return s < 1e3 ? `${s} B` : s < 1e6 ? `${(s / 1e3).toFixed(s < 1e4 ? 1 : 0)} kB` : `${(s / 1e6).toFixed(1)} MB`;
}
var jm = Object.defineProperty, as = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && jm(t, e, i), i;
};
function Mi(s) {
  return s ? new Date(s * 1e3).toLocaleString(ph(), { dateStyle: "short", timeStyle: "short" }) : "—";
}
const ba = class ba extends Se {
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
    const e = Im(t.kind);
    return y`${e || "—"}${t.restored_from !== void 0 ? y` <span class="tag">${l("from revision {rev}", { rev: t.restored_from })}</span>` : z}
      ${t.note ? y`<div class="note">${t.note}</div>` : z}`;
  }
  row(t) {
    return y`<tr class=${this.viewing === t.rev ? "on" : ""}>
      <td class="num">${t.rev}</td>
      <td>${Mi(t.ts)}</td>
      <td>${t.user ?? "—"}</td>
      <td class="what">${this.what(t)}</td>
      <td class="num" title=${l("{b} blocks, {w} wires, {s} sheets", { b: t.summary.blocks, w: t.summary.wires, s: t.summary.sheets })}>
        ${t.summary.blocks} / ${t.summary.wires}</td>
      <td class="num">${Lm(t.size)}</td>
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
                    ${e ? y`<tr class="cur"><td class="num">${e.rev}</td><td>${Mi(e.ts)}</td><td>${e.user ?? "—"}</td>
                          <td class="what">${this.what(e)}</td><td></td><td></td><td class="act"><span class="tag">${l("current")}</span></td></tr>` : z}
                    ${t.revisions.map((n) => this.row(n))}
                  </tbody>
                </table>
                ${t.revisions.length ? z : y`<p class="desc">${l("No earlier versions yet. Every save keeps the version it replaces.")}</p>`}
                <p class="desc">${l("Restoring saves the old version as a new revision, so it can be undone.")}</p>` : y`<p class="desc">${l("Loading…")}</p>`}
        </div>
        <footer><button @click=${() => this.requestClose()}>${l("Close")}</button></footer>
      </div>`;
  }
};
ba.styles = [
  Tn,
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
let ze = ba;
as([
  W({ attribute: !1 })
], ze.prototype, "api");
as([
  W()
], ze.prototype, "planId");
as([
  W()
], ze.prototype, "planName");
as([
  W({ type: Number })
], ze.prototype, "viewing");
as([
  R()
], ze.prototype, "data");
as([
  R()
], ze.prototype, "error");
zt("yaac-history-dialog", ze);
function Bi(s, t) {
  const e = s.filter((i) => i.type === kt).map((i) => ({ id: i.id, r: ie(i, Q(t, i)) })).sort((i, o) => i.r.w * i.r.h - o.r.w * o.r.h), n = /* @__PURE__ */ new Map();
  for (const i of s) {
    const o = ie(i, Q(t, i)), a = e.find((r) => r.id !== i.id && Do(r.r, o));
    a && n.set(i.id, a.id);
  }
  return n;
}
function Xn(s, t, e) {
  const n = [...e].map((o) => s.find((a) => a.id === o && a.type === kt)).filter((o) => !!o).map((o) => ({ id: o.id, r: ie(o, Q(t, o)) })), i = /* @__PURE__ */ new Set();
  for (const o of s) {
    const a = ie(o, Q(t, o));
    n.some((r) => r.id !== o.id && Do(r.r, a)) && i.add(o.id);
  }
  return i;
}
const xs = (s) => s.type === kt && s.params.collapsed === !0;
function Hc(s, t, e, n) {
  return {
    type: `${kt}:${s.id}`,
    category: "area",
    symbol: "",
    color: Hm,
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
const Hm = "#78909c", Hr = (s) => (s.comment ?? "").split(/\r?\n/)[0].trim();
function Ur(s, t, e, n) {
  return t.filter((i) => n.test(i.type) && e.get(i.id) === s.id).sort((i, o) => i.y - o.y || i.x - o.x);
}
const Fn = (s, t, e) => `${s}|${t}|${e}`;
function Um(s, t) {
  const e = { hidden: /* @__PURE__ */ new Set(), stand: /* @__PURE__ */ new Map(), shown: /* @__PURE__ */ new Map(), real: /* @__PURE__ */ new Map() }, n = s.filter(xs);
  if (!n.length) return e;
  e.hidden = Xn(s, t, n.map((o) => o.id));
  const i = Bi(s, t);
  for (const o of n) {
    if (e.hidden.has(o.id)) continue;
    const a = Ur(o, s, i, Qe), r = Ur(o, s, i, tn), c = (x) => String(x.params.name ?? "") || x.id, h = (x) => Math.max(0, ...x.map((w) => c(w).length)), p = Cs(o.params), d = Math.max(p.w, fo + 40, yt((h(a) + h(r)) * 7 + 40, C), yt(Hr(o).length * 7 + 50, C)), u = Qt + Math.max(a.length, r.length, 1) * jt, m = (x) => Qt + x * jt + jt / 2, b = [
      ...a.map((x, w) => ({ name: x.id, dir: "in", x: 0, y: m(w) })),
      ...r.map((x, w) => ({ name: x.id, dir: "out", x: d, y: m(w) }))
    ], f = Object.fromEntries([...a, ...r].map((x) => [x.id, c(x)])), g = (x) => {
      var w;
      return ((w = Q(t, x)) == null ? void 0 : w.inputs.IN) ?? "REAL";
    }, v = Hc(
      o,
      a.map((x) => ({ name: x.id, type: g(x) })),
      r.map((x) => ({ name: x.id, type: g(x) })),
      { w: d, h: u, ports: b, labels: f, collapsed: !0, area: p }
    );
    v.symbol = Hr(o), e.stand.set(o.id, { block: { id: o.id, type: v.type, x: o.x, y: o.y, params: {} }, entry: v });
    for (const x of a)
      e.shown.set(Fn(x.id, "IN", "in"), { id: o.id, port: x.id }), e.real.set(Fn(o.id, x.id, "in"), { id: x.id, port: "IN" });
    for (const x of r)
      e.shown.set(Fn(x.id, "OUT", "out"), { id: o.id, port: x.id }), e.real.set(Fn(o.id, x.id, "out"), { id: x.id, port: "OUT" });
  }
  return e;
}
function Fm(s, t, e, n) {
  const i = (c, h) => e.filter((p) => c.test(p.type)).flatMap((p) => {
    const d = Ct(p, Q(n, p)).find((u) => u.dir === h);
    return d ? [{ name: p.id, dir: h, x: h === "in" ? 0 : t.width, y: d.y - s.y, type: Q(n, p).inputs.IN }] : [];
  }).sort((p, d) => p.y - d.y), o = i(Qe, "in"), a = i(tn, "out"), r = Hc(s, o, a, {
    w: t.width,
    h: t.height,
    ports: [...o, ...a].map(({ name: c, dir: h, x: p, y: d }) => ({ name: c, dir: h, x: p, y: d }))
  });
  return { block: { id: s.id, type: r.type, x: s.x, y: s.y, params: {} }, entry: r };
}
const Wm = /^(IN_|OUT_|REF_|NET_)|^(FORECAST|PRICES)$/, Uc = /^[A-Za-z0-9_]+$/, Fr = 2 * C, Fc = (s) => Qe.test(s.type) || tn.test(s.type), Oo = (s, t) => s.y - t.y || s.x - t.x;
function Wr(s, t) {
  const e = s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "block", n = new Set(t);
  if (!n.has(e)) return e;
  let i = 2;
  for (; n.has(`${e}_${i}`); ) i++;
  return `${e}_${i}`;
}
function Wc(s, t, e, n) {
  const i = [];
  for (const o of s)
    Wm.test(o.type) ? i.push(l("{id}: blocks with entities, references or network access cannot be inside a block type – wire them to its connections", { id: o.id })) : !n.has(o.id) && Object.keys(o.expose ?? {}).length ? i.push(l("{id}: outputs inside a block type cannot be sensors", { id: o.id })) : !n.has(o.id) && Object.keys(o.hand ?? {}).length && i.push(l("{id}: no hand values inside a block type", { id: o.id }));
  !t.length && !e.length && i.push(l("A block type needs at least one area input or output"));
  for (const o of [t, e]) {
    const a = o.map((c) => String(c.params.name ?? "").trim());
    a.some((c) => !c) && i.push(l("Every area connection needs a name"));
    const r = [...new Set(a.filter((c, h) => c && a.indexOf(c) !== h))];
    r.length && i.push(l("Connection names used twice: {names}", { names: r.join(", ") }));
  }
  return i;
}
function Vr(s, t, e) {
  const n = structuredClone(s);
  return delete n.sheet, delete n.expose, delete n.hand, n.x += t, n.y += e, n;
}
function Vm(s, t, e) {
  const n = structuredClone(s);
  return n.x != null && (n.x += t), n.xa != null && (n.xa += t), n.xb != null && (n.xb += t), n.y != null && (n.y += e), n;
}
function Kr(s, t, e) {
  var x;
  const n = s.block(t);
  if ((n == null ? void 0 : n.type) !== kt) return { type: { ...e, rev: 0, inputs: [], outputs: [], blocks: [], wires: [] }, problems: [l("Not an area")] };
  const i = s.plan.blocks, o = Xn(i, s.catalog, [t]), a = Bi(i, s.catalog), r = i.filter((w) => a.get(w.id) === t && Fc(w)), c = r.filter((w) => Qe.test(w.type)).sort(Oo), h = r.filter((w) => tn.test(w.type)).sort(Oo), p = new Set(r.map((w) => w.id)), d = i.filter((w) => o.has(w.id)), u = Wc(d, c, h, p), m = new Set(c.map((w) => w.id)), b = new Set(h.map((w) => w.id));
  for (const w of s.plan.wires) {
    const S = o.has(w.from[0]), $ = o.has(w.to[0]);
    S !== $ && ($ && !(m.has(w.to[0]) && w.to[1] === "IN") && u.push(l("Wire {from} → {to} enters the area outside its connections", { from: w.from.join("."), to: w.to.join(".") })), S && !(b.has(w.from[0]) && w.from[1] === "OUT") && u.push(l("Wire {from} → {to} leaves the area outside its connections", { from: w.from.join("."), to: w.to.join(".") })));
  }
  e.name.trim() || u.push(l("Name missing")), Uc.test(e.id) || u.push(l("Id: only letters, digits and _"));
  const f = Fr - Math.round(n.x / C) * C, g = Fr - Math.round(n.y / C) * C;
  return { type: {
    id: e.id,
    name: e.name.trim(),
    desc: ((x = e.desc) == null ? void 0 : x.trim()) ?? "",
    rev: 0,
    inputs: c.map((w) => w.id),
    outputs: h.map((w) => w.id),
    blocks: [Vr(n, f, g), ...d.map((w) => Vr(w, f, g))],
    wires: s.plan.wires.filter((w) => o.has(w.from[0]) && o.has(w.to[0])).map((w) => Vm(w, f, g))
  }, problems: u };
}
function Km(s, t, e) {
  var m, b, f, g;
  const n = s.block(t), i = Xn(s.plan.blocks, s.catalog, [t]), o = /* @__PURE__ */ new Set([t, ...i]), a = s.newId(Mn(e.id)), r = { id: a, type: Mn(e.id), x: n.x, y: n.y, params: {} }, c = [];
  for (const v of e.inputs) (b = (m = s.block(v)) == null ? void 0 : m.neg) != null && b.includes("IN") && c.push(v);
  c.length && (r.neg = c);
  for (const v of e.outputs) {
    const x = s.block(v);
    (f = x == null ? void 0 : x.expose) != null && f.OUT && ((r.expose ?? (r.expose = {}))[v] = structuredClone(x.expose.OUT)), (g = x == null ? void 0 : x.hand) != null && g.OUT && ((r.hand ?? (r.hand = {}))[v] = structuredClone(x.hand.OUT));
  }
  n.sheet && (r.sheet = n.sheet);
  const h = new Set(e.inputs), p = new Set(e.outputs), d = [];
  for (const v of s.plan.wires) {
    const x = o.has(v.from[0]), w = o.has(v.to[0]);
    x !== w && (w && h.has(v.to[0]) && d.push({ from: v.from, to: [a, v.to[0]], ...v.delay ? { delay: !0 } : {} }), x && p.has(v.from[0]) && d.push({ from: [a, v.from[0]], to: v.to, ...v.delay ? { delay: !0 } : {} }));
  }
  const u = s.plan.blocks.filter((v) => o.has(v.id)).map((v) => v.id);
  return { cmd: new Hn([new uc(u), new xi([r], d)], l("Replace area with block")), id: a };
}
const qm = (s) => `${sn}${s}`;
function Vc(s) {
  const t = Cl(qm(s.id), s.name);
  return t.rev = s.rev, t.blocks = structuredClone(s.blocks), t.wires = structuredClone(s.wires), t;
}
function Gm(s, t, e) {
  const n = Vc(s), i = /* @__PURE__ */ new Set();
  for (const o of n.blocks)
    s.inputs.includes(o.id) && (e.has(o.id) ? i.add(`${o.id}.IN`) : Object.prototype.hasOwnProperty.call(t.params, o.id) && (o.params = { ...o.params, IN: t.params[o.id] }));
  return { plan: n, fed: i };
}
function Xm(s, t, e) {
  const n = s.blocks.map((b) => {
    const f = structuredClone(b);
    return delete f.sheet, f;
  }), i = Bi(n, t), o = n.filter((b) => b.type === kt && !i.has(b.id)), a = o.length === 1 ? o[0].id : void 0, r = n.filter((b) => Fc(b) && (!i.has(b.id) || i.get(b.id) === a)), c = (b, f) => {
    const g = new Set(f.map((x) => x.id)), v = b.filter((x) => g.has(x));
    return [...v, ...f.filter((x) => !v.includes(x.id)).sort(Oo).map((x) => x.id)];
  }, h = r.filter((b) => Qe.test(b.type)), p = r.filter((b) => tn.test(b.type)), d = new Set(r.map((b) => b.id)), u = Wc(n, h, p, d);
  n.some((b) => b.type === Mn(e.id)) && u.push(l("A block type cannot contain itself"));
  for (const b of n)
    d.has(b.id) && (delete b.expose, delete b.hand);
  return { type: {
    id: e.id,
    name: s.name.trim() || e.name,
    desc: e.desc ?? "",
    rev: e.rev,
    inputs: c(e.inputs, h),
    outputs: c(e.outputs, p),
    blocks: n,
    wires: structuredClone(s.wires)
  }, problems: u };
}
function Jm(s, t) {
  return [
    ...Object.entries(s.plans).map(([n, i]) => `• ${l("Plan")} ${t(n)}: ${i[0] ?? ""}`),
    ...Object.entries(s.types).map(([n, i]) => `• ${l("Block type")} ${n}: ${i[0] ?? ""}`)
  ].join(`
`);
}
var Zm = Object.defineProperty, fe = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Zm(t, e, i), i;
};
const xa = class xa extends Se {
  constructor() {
    super(...arguments), this.mode = "area", this.typeId = "", this.typeName = "", this.desc = "", this.taken = [], this.problems = () => [], this.usedBy = [], this.name = "", this.newId = "", this.text = "", this.replace = !0, this.idTouched = !1, this.onKey = (t) => {
      t.stopPropagation(), t.key === "Escape" ? this.requestClose() : t.key === "Enter" && !(t.composedPath()[0] instanceof HTMLTextAreaElement) && (t.preventDefault(), this.apply());
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.name = this.typeName, this.text = this.desc, this.newId = this.typeId || Wr(this.typeName, this.taken), this.idTouched = this.mode === "edit", this.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.removeEventListener("keydown", this.onKey);
  }
  idError() {
    return this.mode === "edit" ? null : Uc.test(this.newId) ? this.taken.includes(this.newId) ? l("A block type with this id exists") : null : l("Only letters, digits and _");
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
        <header @pointerdown=${this.onHeaderDown}><div><h2>${i}</h2>${n ? z : y`<div class="sub">${this.typeId}</div>`}</div><span class="grow"></span>${this.ghostButton()}</header>
        <div class="body">
          <div class="row"><label>${l("Name")}</label><div>
            <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" .value=${this.name}
              @input=${(o) => {
      this.name = o.target.value, this.idTouched || (this.newId = Wr(this.name, this.taken));
    }} />
            <div class="help">${l("Shown in the library under “My blocks” and on every instance.")}</div></div></div>
          ${n ? y`<div class="row"><label>${l("Id")}</label><div>
                <input autocomplete="off" data-bwignore data-1p-ignore data-lpignore="true" data-form-type="other" type="text" class=${t ? "bad" : ""} .value=${this.newId}
                  @input=${(o) => {
      this.newId = o.target.value.trim(), this.idTouched = !0;
    }} />
                ${t ? y`<div class="err">${t}</div>` : y`<div class="help">${l("Cannot be changed later.")}</div>`}</div></div>` : z}
          <div class="row"><label>${l("Description")}</label><div>
            <textarea rows="3" .value=${this.text} @input=${(o) => this.text = o.target.value}></textarea></div></div>
          ${n ? y`<div class="row"><label></label><div>
                <label class="check"><input type="checkbox" .checked=${this.replace}
                  @change=${(o) => this.replace = o.target.checked} />${l("Replace the area with the new block")}</label>
                <div class="help">${l("The area's input and output connections become the block's ports.")}</div></div></div>` : this.usedBy.length ? y`<div class="row"><label>${l("Used by")}</label><div class="help">${this.usedBy.join(", ")}</div></div>` : z}
          ${e.length ? y`<div class="err">${e.map((o) => y`<div>• ${o}</div>`)}</div>` : z}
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
xa.styles = Tn;
let Xt = xa;
fe([
  W()
], Xt.prototype, "mode");
fe([
  W()
], Xt.prototype, "typeId");
fe([
  W()
], Xt.prototype, "typeName");
fe([
  W()
], Xt.prototype, "desc");
fe([
  W({ attribute: !1 })
], Xt.prototype, "taken");
fe([
  W({ attribute: !1 })
], Xt.prototype, "problems");
fe([
  W({ attribute: !1 })
], Xt.prototype, "usedBy");
fe([
  R()
], Xt.prototype, "name");
fe([
  R()
], Xt.prototype, "newId");
fe([
  R()
], Xt.prototype, "text");
fe([
  R()
], Xt.prototype, "replace");
zt("yaac-type-dialog", Xt);
function Kc(s, t) {
  const e = new Set(t);
  return {
    yaac: 1,
    blocks: structuredClone(s.plan.blocks.filter((n) => e.has(n.id))),
    wires: structuredClone(s.plan.wires.filter((n) => e.has(n.from[0]) && e.has(n.to[0])))
  };
}
function Ym(s) {
  try {
    const t = JSON.parse(s);
    return t && t.yaac === 1 && Array.isArray(t.blocks) && Array.isArray(t.wires) ? { ...t, blocks: jo(t.blocks) } : null;
  } catch {
    return null;
  }
}
function qr(s, t, e, n) {
  const i = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), a = t.blocks.map(ic).filter((h) => s.catalog.has(h.type)).map((h) => {
    const p = s.newId(h.type, i);
    return i.add(p), o.set(h.id, p), { ...structuredClone(h), id: p, x: h.x + e, y: h.y + n };
  }), r = t.wires.filter((h) => o.has(h.from[0]) && o.has(h.to[0])).map((h) => ({ ...h, from: [o.get(h.from[0]), h.from[1]], to: [o.get(h.to[0]), h.to[1]] }));
  kp(a);
  const c = new xi(a, r);
  return c.label = l("Paste"), c;
}
function Qm(s, t, e, n) {
  const i = Kc(s, t), o = Math.min(...i.blocks.map((r) => r.x)), a = Math.min(...i.blocks.map((r) => r.y));
  for (const r of i.blocks)
    r.x -= o, r.y -= a, delete r.sheet, delete r.hand;
  return { id: n, name: e.trim(), blocks: i.blocks, wires: i.wires };
}
function tg(s, t) {
  const e = `snip_${s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40) || "x"}`, n = new Set(t);
  let i = e;
  for (let o = 2; n.has(i); o++) i = `${e}_${o}`;
  return i;
}
const Gr = 1600, eg = [
  { name: "Signal flow, rows", gap: 90, vgap: 60, skipControl: !0, wrap: !0, centre: !0 },
  { name: "Signal flow", gap: 90, vgap: 60, skipControl: !0, centre: !0 },
  { name: "Signal flow, wide", gap: 150, vgap: 90, skipControl: !0, centre: !0 },
  { name: "Signal flow, compact", gap: 60, vgap: 30, skipControl: !0, centre: !0 },
  { name: "first input straight", gap: 90, vgap: 60, skipControl: !1 }
], ng = 2, sg = C, ig = 2 * C, ro = 4, Xr = 5 * C, og = 2, ag = [1, 3 / 4, 9 / 16], rg = 1.25, lg = 3, cg = 6, hg = 2 * C, dg = 26, pg = /* @__PURE__ */ new Set(["K", "G", "EN", "RESET", "RST", "R", "R1", "PT", "MIN", "MAX"]), Co = /^(OUT_|REF_OUT_|AREA_OUT_)/;
function Jr(s, t, e, n, i = /* @__PURE__ */ new Set(), o = sg) {
  var me, At, re;
  const a = new Map(s.map((k) => [k.id, k])), r = (k) => {
    const A = a.get(k);
    return Ft(Q(e.catalog, A), A.params, A.comment);
  }, c = new Map(s.map((k) => [k.id, Hl(k, r(k.id).w)])), h = (k) => c.get(k).ext, p = (k) => Object.keys(te(Q(e.catalog, a.get(k)), a.get(k).params)), d = new Map(
    s.map((k) => {
      const A = new Set(p(k.id).filter((P) => !i.has(`${k.id}.${P}`)));
      return [k.id, Bp(k, Q(e.catalog, k), A)];
    })
  ), u = (k) => Math.max(h(k), d.get(k)), m = new Map(s.map((k) => [k.id, []])), b = new Map(s.map((k) => [k.id, []]));
  for (const k of t)
    k.from[0] !== k.to[0] && ((me = m.get(k.to[0])) == null || me.push(k), (At = b.get(k.from[0])) == null || At.push(k));
  for (const [k, A] of m) {
    const P = p(k);
    A.sort((j, L) => P.indexOf(j.to[1]) - P.indexOf(L.to[1]));
  }
  const f = (k) => !m.get(k).length, g = (k) => new Set(m.get(k).filter((A) => f(A.from[0])).map((A) => A.from[0])), v = (k) => new Set(b.get(k).map((A) => A.to[0])), x = (k, A) => {
    const P = /* @__PURE__ */ new Set([k]), j = [k];
    for (; j.length; )
      for (const L of v(j.pop())) {
        if (L === A) return !0;
        P.has(L) || P.add(L) && j.push(L);
      }
    return !1;
  }, w = new Set(s.filter((k) => g(k.id).size >= ro).map((k) => k.id)), S = (k, A) => k !== A && w.has(A) && !x(k, A) && !x(A, k), $ = new Set([...w].filter((k) => [...g(k)].some((A) => [...v(A)].some((P) => S(k, P))))), B = new Map(s.map((k) => [k.id, []])), D = /* @__PURE__ */ new Map(), M = (k) => {
    D.set(k, 1);
    for (const A of b.get(k)) {
      const P = A.to[0];
      D.get(P) !== 1 && (B.get(k).includes(P) || B.get(k).push(P), D.has(P) || M(P));
    }
    D.set(k, 2);
  }, F = [...s].sort((k, A) => k.y - A.y || k.x - A.x);
  F.forEach((k) => f(k.id) && !D.has(k.id) && M(k.id)), F.forEach((k) => !D.has(k.id) && M(k.id));
  const G = new Map(s.map((k) => [k.id, /* @__PURE__ */ new Set()]));
  for (const [k, A] of B) for (const P of A) G.get(P).add(k);
  const nt = /* @__PURE__ */ new Map(), _t = /* @__PURE__ */ new Map(), St = /* @__PURE__ */ new Map();
  let wt = 0;
  const on = (k, A) => {
    nt.set(k, A);
    let P = m.get(k).filter((V) => G.get(k).has(V.from[0]));
    const j = P.filter((V) => !nt.has(V.from[0]) && !($.has(k) && f(V.from[0]))), L = (V) => !(n.skipControl && pg.has(V.to[1]));
    let N = j.find((V) => L(V) && !f(V.from[0])) ?? j.find(L) ?? j.find((V) => !f(V.from[0]));
    N && new Set(j.slice(0, j.indexOf(N)).map((V) => V.from[0])).size >= ng && (N = j.find(L) ?? N), N && (_t.set(k, N), on(N.from[0], A)), $.has(k) && (P = [...P.filter((V) => v(V.from[0]).size < 2), ...P.filter((V) => v(V.from[0]).size >= 2)]);
    for (const V of P)
      nt.has(V.from[0]) || (St.set(V.from[0], k), on(V.from[0], wt++));
  }, Us = F.filter((k) => Co.test(k.type) || !b.get(k.id).length && !f(k.id));
  for (const k of Us) nt.has(k.id) || on(k.id, wt++);
  for (const k of F) nt.has(k.id) || on(k.id, wt++);
  const ls = (k) => new Set(m.get(k).filter((A) => f(A.from[0])).map((A) => A.from.join("."))).size, De = [], Jt = /* @__PURE__ */ new Set(), Fs = (k) => {
    Jt.add(k), B.get(k).forEach((A) => !Jt.has(A) && Fs(A)), De.push(k);
  };
  F.forEach((k) => !Jt.has(k.id) && Fs(k.id)), De.reverse();
  const Wt = /* @__PURE__ */ new Map();
  if ((n.fold ?? 1) > 1) {
    for (const k of [...St.keys()].filter(f).sort((A, P) => nt.get(A) - nt.get(P))) {
      const A = St.get(k);
      Wt.set(A, [...Wt.get(A) ?? [], k]);
    }
    for (const [k, A] of Wt) (A.length < ro || $.has(k)) && Wt.delete(k);
  }
  const ae = /* @__PURE__ */ new Map();
  if (n.centre)
    for (let k = 0; k < wt; k++) {
      const A = De.find((P) => nt.get(P) === k && !f(P));
      A && ls(A) >= ro && !Wt.has(A) && !$.has(A) && ae.set(k, A);
    }
  const Ws = new Set(ae.values()), cs = (k) => {
    const A = ls(k), P = Ws.has(k) ? Math.ceil((A - 1) / 2) : A - 1;
    return P >= 3 ? (P - 1) * C + Xr : 0;
  }, _ = (k, A) => Math.ceil((r(k).w + Math.max(n.gap, h(k) + u(A) + 30, cs(A) + (Wt.has(A) ? h(k) : 0))) / C) * C, O = (k) => Co.test(a.get(k).type) && !f(k), E = [], T = /* @__PURE__ */ new Map(), U = (k) => {
    const A = T.get(k);
    return A.run.get(k).back + A.col.get(k) * A.run.get(k).cs;
  }, q = /* @__PURE__ */ new Map();
  for (const [k, A] of Wt) {
    const P = (re = _t.get(k)) == null ? void 0 : re.from[0], j = P !== void 0 && f(P) && nt.get(P) === nt.get(k) ? [P] : [], L = [...j, ...A], N = [], V = (K) => `${r(K).w}x${r(K).h}`;
    for (const K of n.runs ? L : [])
      N.length && V(N[N.length - 1][0]) === V(K) ? N[N.length - 1].push(K) : N.push([K]);
    for (let K = 0; K < N.length && N.length > 1; )
      N[K].length >= lg ? K++ : K ? N.splice(K - 1, 2, [...N[K - 1], ...N[K]]) : N.splice(0, 2, [...N[0], ...N[1]]);
    N.length || N.push(L);
    const X = { to: k, col: /* @__PURE__ */ new Map(), run: /* @__PURE__ */ new Map(), right: 0 };
    E.push(X);
    let rt = 0;
    for (const K of N) {
      const ht = Math.min(n.fold, Math.max(N.length > 1 ? Math.min(2, K.length) : 1, Math.floor(K.length / 2))), Z = Math.max(...K.map(u)) + Math.max(...K.map((pt) => r(pt).w + h(pt))), Y = (pt) => Math.max(n.gap, h(pt) + u(k) + 30, Math.max(Xr, cs(k) - rt * C) + h(pt)), ot = { cs: Math.ceil((Z + hg) / C) * C, back: Math.ceil(Math.max(...K.map((pt) => r(pt).w + Y(pt))) / C) * C, right: 0 }, Et = K.filter((pt) => !j.includes(pt));
      for (const pt of K) {
        const Bt = Et.indexOf(pt);
        X.col.set(pt, Bt < 0 ? 0 : n.farFirst ? ht - 1 - Bt % ht : (Bt + K.length - Et.length) % ht), X.run.set(pt, ot), T.set(pt, X);
      }
      rt += K.length;
    }
    q.set(k, Math.ceil(Math.max(...L.map((K) => U(K) + u(K))) / C) * C);
  }
  const ct = (k, A) => {
    var P;
    return ((P = T.get(k)) == null ? void 0 : P.to) === A ? U(k) : _(k, A);
  }, at = (k) => {
    const A = new Map(s.map((L) => [L.id, 0]));
    for (const L of E) {
      const N = Math.max(...[...L.col.keys()].map(U));
      for (const V of L.col.keys()) A.set(V, N - U(V));
    }
    const P = () => {
      for (const L of De)
        for (const N of B.get(L))
          k.has(`${L}>${N}`) || A.set(N, Math.max(A.get(N), A.get(L) + Math.max(ct(L, N), f(L) ? 0 : q.get(N) ?? 0)));
    };
    P();
    for (let L = 0; !n.ragged && L < 8; L++) {
      const N = [...new Set(A.values())].sort((X, rt) => X - rt), V = /* @__PURE__ */ new Map();
      for (let X = N.length - 1; X >= 0; X--) V.set(N[X], X + 1 < N.length && N[X + 1] - N[X] <= ig ? V.get(N[X + 1]) : N[X]);
      if (N.every((X) => V.get(X) === X)) break;
      for (const [X, rt] of A) A.set(X, V.get(rt));
      P();
    }
    const j = Math.ceil(Math.max(0, ...s.filter((L) => !O(L.id)).map((L) => A.get(L.id) + r(L.id).w + n.gap)) / C) * C;
    for (const L of s) O(L.id) && A.set(L.id, Math.max(A.get(L.id), j));
    return { x: A, width: Math.max(0, ...s.map((L) => A.get(L.id) + r(L.id).w)) };
  };
  let gt = at(/* @__PURE__ */ new Set());
  if (n.wrap && !Wt.size && gt.width > Gr) {
    const k = (j, L) => {
      for (const N of G.get(j)) L.has(N) || (L.add(N), k(N, L));
      return L;
    }, A = /* @__PURE__ */ new Map();
    for (let j = 0; j < wt; j++) {
      const L = /* @__PURE__ */ new Set();
      for (const X of s) nt.get(X.id) === j && k(X.id, L);
      const N = /* @__PURE__ */ new Set([j, ...[...L].filter((X) => !f(X)).map((X) => nt.get(X))]), V = [];
      for (const [X, rt] of B) for (const K of rt) N.has(nt.get(X)) && !N.has(nt.get(K)) && V.push(`${X}>${K}`);
      V.length && A.set([...N].sort().join(","), V);
    }
    const P = /* @__PURE__ */ new Set();
    for (let j = 0; j < 6 && gt.width > Gr; j++) {
      let L = null;
      for (const N of A.values()) {
        if (N.every((rt) => P.has(rt))) continue;
        const V = /* @__PURE__ */ new Set([...P, ...N]);
        if (s.some((rt) => G.get(rt.id).size && [...G.get(rt.id)].every((K) => V.has(`${K}>${rt.id}`)))) continue;
        const X = at(V);
        (!L || X.width < L.c.width) && (L = { links: N, c: X });
      }
      if (!L || L.c.width > gt.width * 0.9) break;
      L.links.forEach((N) => P.add(N)), gt = L.c;
    }
  }
  const et = gt.x;
  for (const k of E) {
    const A = [...k.col.keys()], P = (j) => et.get(k.to) - U(j);
    if (A.every((j) => P(j) >= et.get(j) && B.get(j).every((L) => P(j) + ct(j, L) <= et.get(L)))) for (const j of A) et.set(j, P(j));
    for (const j of A) {
      const L = k.run.get(j);
      L.right = Math.max(L.right, et.get(j) + r(j).w + h(j));
    }
    k.right = Math.max(...A.map((j) => k.run.get(j).right));
  }
  const bt = (k, A, P) => {
    var j;
    return ((j = Ct({ ...a.get(k), x: 0, y: 0 }, Q(e.catalog, a.get(k))).find((L) => L.dir === A && L.name === P)) == null ? void 0 : j.y) ?? 0;
  }, Pt = (k) => {
    const A = new Set(b.get(k).map((P) => P.from[1]));
    return Ct({ ...a.get(k), x: 0, y: 0 }, Q(e.catalog, a.get(k))).filter((P) => P.dir === "out" && A.has(P.name)).map((P) => P.y).sort((P, j) => P - j);
  }, xt = (k) => {
    const A = /* @__PURE__ */ new Map(), P = [], j = /* @__PURE__ */ new Map(), L = /* @__PURE__ */ new Map(), N = (rt, K) => {
      const ht = _t.get(rt), Z = p(rt), Y = Math.min(...m.get(rt).filter((ot) => ot.from[0] === K).map((ot) => Z.indexOf(ot.to[1])));
      return ht && A.has(rt) && Y > Z.indexOf(ht.to[1]) ? A.get(rt).y + bt(rt, "in", ht.to[1]) : -1 / 0;
    };
    let V = 0, X = -1 / 0;
    for (let rt = 0; rt < wt; rt++) {
      const K = De.filter((H) => nt.get(H) === rt);
      if (!K.length) continue;
      const ht = /* @__PURE__ */ new Map();
      for (const H of K) {
        const J = _t.get(H);
        ht.set(H, J && ht.has(J.from[0]) ? ht.get(J.from[0]) + bt(J.from[0], "out", J.from[1]) - bt(H, "in", J.to[1]) : 0);
      }
      for (const H of K) {
        let J = 0;
        for (const Tt of m.get(H)) {
          const Rt = Tt.from[0];
          if (Tt === _t.get(H) || !ht.has(Rt) || Rt === H) continue;
          const Vs = et.get(Rt) + r(Rt).w, Ks = et.get(H), ds = K.filter((ce) => ce !== Rt && ce !== H && et.get(ce) < Ks && et.get(ce) + r(ce).w > Vs);
          if (!ds.length) continue;
          const Ri = ht.get(H) + bt(H, "in", Tt.to[1]), eh = ds.map((ce) => ht.get(ce) - 16), ka = ds.map((ce) => ht.get(ce) + r(ce).h + c.get(ce).h);
          Ri > Math.min(...eh) && Ri < Math.max(...ka) && (J = Math.max(J, Math.max(...ka) + dt - Ri));
        }
        if (!J) continue;
        J = Math.ceil(J / C) * C;
        const ut = /* @__PURE__ */ new Set([H]);
        for (const Tt of K) {
          const Rt = _t.get(Tt);
          Rt && ut.has(Rt.from[0]) && ut.add(Tt);
        }
        for (const Tt of ut) ht.set(Tt, ht.get(Tt) + J);
      }
      const Z = k.get(rt) ?? 0;
      if (Z)
        for (const H of K) f(H) || ht.set(H, ht.get(H) + Z);
      const Y = Math.min(...ht.values()), ot = K.map((H) => {
        const J = r(H);
        return { id: H, x: et.get(H) - u(H), dy: ht.get(H) - Y, w: J.w + u(H) + h(H), h: J.h + c.get(H).h };
      }), Et = K.length === 1 && f(K[0]) ? K : [], pt = Et.length ? T.get(K[0]) : void 0, Bt = pt ? Pt(K[0]) : [];
      if (pt && Bt.length) {
        const H = et.get(K[0]) + r(K[0]).w, J = pt.right;
        J > H && ot.push({ id: "", x: H, dy: Bt[0], w: J - H, h: Bt[Bt.length - 1] - Bt[0] });
      }
      if (!pt)
        for (const H of K)
          for (const J of b.get(H)) {
            const ut = E.find((Rt) => Rt.to === J.to[0]), Tt = et.get(H) + r(H).w;
            ut && nt.get(ut.to) !== rt && ut.right > Tt && ot.push({ id: "", x: Tt, dy: ht.get(H) - Y + bt(H, "out", J.from[1]), w: ut.right - Tt, h: 0 });
          }
      const an = (H) => H.src && Et.length || H.out && ge ? Math.min(o, n.vgap) : n.vgap, Ie = (H, J, ut) => !H.id && ut.wire ? J < ut.y + ut.h + C && ut.y < J + H.h + C : H.id ? ut.wire ? J - 16 - dt < ut.y + ut.h && ut.y < J + H.h + C : J < ut.y + ut.h + Math.max(an(ut), pt && ut.src ? dg : 0) && ut.y < J + H.h : J < ut.y + ut.h + an(ut) && ut.y - dt < J + H.h, rn = (H) => ot.some((J) => P.some((ut) => J.x < ut.x + ut.w + 30 && ut.x < J.x + J.w + 30 && Ie(J, H + J.dy, ut))), Le = pt ? Math.max(L.get(pt) ?? -1 / 0, N(pt.to, K[0])) : 0, le = pt && Math.max(j.get(nt.get(pt.to)) ?? 0, Bt.length ? Math.ceil((Le + C - Bt[0]) / C) * C : 0), ge = K.length === 1 && O(K[0]) ? m.get(K[0])[0] : void 0, Qc = K.some((H) => $.has(H)) ? Math.min(V, Math.max(0, X)) : ge && A.has(ge.from[0]) ? Math.min(V, A.get(ge.from[0]).y) : V;
      let Zt = le ?? Qc;
      const th = (H, J) => A.get(J).x - (et.get(H) + r(H).w) <= _(H, J), ln = (pt || Et.some((H) => [...v(H)].some((J) => $.has(J))) ? [] : Et).flatMap((H) => b.get(H).filter((J) => A.has(J.to[0]) && !Ws.has(J.to[0]) && th(H, J.to[0])).map((J) => ({ id: H, w: J })))[0], hs = ln ? A.get(ln.w.to[0]).y + bt(ln.w.to[0], "in", ln.w.to[1]) - bt(ln.id, "out", ln.w.from[1]) - (ht.get(ln.id) - Y) : (
        // (an output: level with the output feeding it)
        ge && A.has(ge.from[0]) && A.get(ge.from[0]).y + bt(ge.from[0], "out", ge.from[1]) - bt(K[0], "in", ge.to[1])
      );
      if (hs !== void 0 && hs !== !1 && hs >= Zt && !rn(hs)) Zt = hs;
      else for (; rn(Zt); ) Zt += C;
      for (const H of ot) {
        if (!H.id) {
          P.push({ x: H.x, y: Zt + H.dy, w: H.w, h: H.h, src: !0, wire: !0 });
          continue;
        }
        A.set(H.id, { x: H.x + u(H.id), y: Zt + H.dy }), P.push({ x: H.x, y: Zt + H.dy - 16, w: H.w, h: H.h + 16, src: f(H.id), out: O(H.id) });
        const J = T.get(H.id), ut = J ? Pt(H.id) : [];
        J && ut.length && L.set(J, Math.max(L.get(J) ?? -1 / 0, Zt + H.dy + ut[ut.length - 1]));
        const Tt = Wt.has(H.id) ? _t.get(H.id) : void 0;
        if (Tt && ht.has(Tt.from[0])) {
          const Rt = Tt.from[0], Vs = et.get(Rt) + r(Rt).w, Ks = Zt + H.dy + bt(H.id, "in", Tt.to[1]), ds = Zt + ht.get(Rt) - Y + r(Rt).h + c.get(Rt).h;
          P.push({ x: Vs, y: Ks, w: et.get(H.id) - Vs, h: Math.max(0, ds - Ks), src: !0, wire: !0 });
        }
      }
      j.set(rt, Zt), K.some((H) => $.has(H)) && (X = Zt), V = Math.max(V, Zt);
    }
    return A;
  };
  let $t = xt(/* @__PURE__ */ new Map());
  const Mt = /* @__PURE__ */ new Map();
  for (const [k, A] of ae) {
    const P = $t.get(A), j = m.get(A).filter((N) => f(N.from[0]) && $t.has(N.from[0])).map((N) => $t.get(N.from[0]).y + bt(N.from[0], "out", N.from[1]) - P.y - bt(A, "in", N.to[1])).sort((N, V) => N - V), L = Math.round(j[j.length >> 1] / C) * C;
    L >= C && Mt.set(k, L);
  }
  return Mt.size && ($t = xt(Mt)), $t;
}
function Zr(s, t, e) {
  const n = t.flatMap((i) => {
    const o = s.get(i.id);
    if (!o) return [];
    const a = { ...i, ...o }, r = Q(e.catalog, i);
    return [ie(a, r), ...Cn(a, r)].filter((c) => !!c);
  });
  return n.length ? {
    w: Math.max(...n.map((i) => i.x + i.w)) - Math.min(...n.map((i) => i.x)),
    h: Math.max(...n.map((i) => i.y + i.h)) - Math.min(...n.map((i) => i.y))
  } : { w: 0, h: 0 };
}
function lo(s, t, e, n, i, o) {
  const a = (u) => {
    const { w: m, h: b } = Zr(u, s, e);
    return b / Math.max(m, 1);
  }, r = (u) => Math.min(...ag.map((m) => Math.max(u / m, m / u))), c = Jr(s, t, e, n, i, o);
  if (a(c) <= og) return c;
  const h = (u) => {
    const { w: m, h: b } = Zr(u, s, e);
    return (qc(s, t, e, u) + m * b / 1e3) * (1 + (r(b / Math.max(m, 1)) - 1) / 4);
  };
  let p = { pos: c, off: r(a(c)), cost: 1 / 0 };
  const d = /* @__PURE__ */ new Set();
  for (let u = 2; u <= cg; u++)
    for (const m of [!0, !1])
      for (const b of [!1, !0]) {
        const f = Jr(s, t, e, { ...n, fold: u, farFirst: b, runs: m }, i, o), g = sa(f);
        if (d.has(g)) continue;
        d.add(g);
        const v = { pos: f, off: Math.max(r(a(f)), rg), cost: h(f) };
        (v.off < p.off - 1e-6 || v.off < p.off + 1e-6 && v.cost < p.cost) && (p = v);
      }
  return p.pos;
}
function qc(s, t, e, n) {
  const i = new Map(s.map((p) => [p.id, { ...p, ...n.get(p.id) ?? {} }])), o = [];
  let a = 0, r = 0, c = 0;
  for (const p of t) {
    const d = i.get(p.from[0]), u = i.get(p.to[0]);
    if (!d || !u) continue;
    const m = Ct(d, Q(e.catalog, d)).find((f) => f.dir === "out" && f.name === p.from[1]), b = Ct(u, Q(e.catalog, u)).find((f) => f.dir === "in" && f.name === p.to[1]);
    !m || !b || (o.push({ x1: m.x, y1: m.y, x2: b.x, y2: b.y }), a += Math.abs(b.x - m.x) + Math.abs(b.y - m.y), Math.abs(b.y - m.y) > 1 && r++, b.x < m.x && c++);
  }
  let h = 0;
  for (let p = 0; p < o.length; p++)
    for (let d = p + 1; d < o.length; d++) {
      const u = o[p], m = o[d];
      Math.min(u.x2, m.x2) - Math.max(u.x1, m.x1) > 0 && (u.y1 - m.y1) * (u.y2 - m.y2) < 0 && h++;
    }
  return h * 1e3 + c * 500 + r * 40 + a / 10;
}
const Yr = 2 * dt, ug = 6;
function fg(s, t, e, n, i, o, a, r) {
  const c = t.map((M) => Ft(Q(i.catalog, M), M.params, M.comment)), h = Math.max(...c.map((M) => M.w)), p = c.reduce((M, F) => M + F.h, 0) + (t.length - 1) * Yr, d = [], u = [];
  for (const M of e) {
    const F = { ...M, ...s.get(M.id) }, G = Q(i.catalog, F), nt = Cn(F, G).filter((wt) => !!wt), _t = new Set(Object.keys(te(G, F.params)).filter((wt) => !o.has(`${M.id}.${wt}`))), St = Fo(F, G, _t).map((wt) => ({ x: F.x + wt.x, y: F.y + wt.y, w: wt.w, h: wt.h }));
    d.push(ie(F, G), ...nt), u.push(...[ie(F, G), ...St].map((wt) => ({ r: wt, gap: C })), ...nt.map((wt) => ({ r: wt, gap: 0 })));
  }
  for (const M of Gc(s, e, n, i).routes)
    for (let F = 1; F < M.length; F++) {
      const [G, nt] = [M[F - 1], M[F]];
      u.push({ r: { x: Math.min(G.x, nt.x), y: Math.min(G.y, nt.y), w: Math.abs(nt.x - G.x), h: Math.abs(nt.y - G.y) }, gap: C });
    }
  const m = {
    x: Math.min(...d.map((M) => M.x)),
    y: Math.min(...d.map((M) => M.y)),
    r: Math.max(...d.map((M) => M.x + M.w)),
    b: Math.max(...d.map((M) => M.y + M.h))
  }, b = (M) => {
    const F = u.filter(({ r: G }) => G.x < M + h + C && G.x + G.w > M - C);
    return Math.floor(((F.length ? Math.min(...F.map(({ r: G, gap: nt }) => G.y - nt)) : m.y) - p) / C) * C;
  }, f = /* @__PURE__ */ new Map();
  for (const M of n) M.from[0] !== M.to[0] && f.set(M.to[0], (f.get(M.to[0]) ?? /* @__PURE__ */ new Set()).add(M.to[1]));
  const g = e.filter((M) => f.has(M.id) && !Co.test(M.type)).map((M) => ({ id: M.id, ...s.get(M.id) })).sort((M, F) => f.get(F.id).size - f.get(M.id).size || M.x - F.x || M.y - F.y)[0], v = yt(a.x, C), x = [];
  if (g) {
    const M = Math.max(v, Math.floor((m.r - h) / C) * C);
    for (let F = yt(g.x, C); !x.length || F >= M; F -= C) x.push(F);
  }
  const w = [.../* @__PURE__ */ new Set([...x, v])].map((M, F) => {
    const G = b(M);
    return { x: M, y: G, i: F, area: (Math.max(m.r, M + h) - Math.min(m.x, M)) * (m.b - Math.min(m.y, G)) };
  }).sort((M, F) => M.area - F.area || M.i - F.i), S = w.slice(0, ug - 1);
  S.some((M) => M.x === v) || S.push(w.find((M) => M.x === v));
  const $ = (M, F) => {
    let G = F;
    return t.map((nt, _t) => {
      const St = { ...nt, x: M, y: G };
      return G += c[_t].h + Yr, St;
    });
  };
  let B;
  for (const M of S) {
    const F = $(M.x, M.y), G = $s(ws(s, e, n, i, F));
    if ((!B || G < B.left) && (B = { y: M.y, placed: F, left: G }), G <= r) break;
  }
  const D = Math.max(0, yt(a.y, C) - B.y);
  if (D) for (const M of s.values()) M.y += D;
  for (const M of B.placed) s.set(M.id, { x: M.x, y: M.y + D });
  return B.left;
}
function Qr(s, t, e, n = [], i) {
  const o = s.filter((v) => v.type !== Ye);
  if (o.length < 2) return [];
  const a = new Set(o.map((v) => v.id)), r = new Map(o.map((v) => [v.id, v])), c = t.filter((v) => a.has(v.from[0]) && a.has(v.to[0])), h = (i == null ? void 0 : i.x) ?? Math.min(...s.map((v) => v.x)), p = s.filter((v) => v.type === Ye).sort((v, x) => v.y - x.y || v.x - x.x), d = (i == null ? void 0 : i.y) ?? Math.min(...s.map((v) => v.y)), u = Math.ceil((d - dt) / C) * C + dt, m = new Set(t.map((v) => `${v.to[0]}.${v.to[1]}`)), b = /* @__PURE__ */ new Set(), f = [], g = (v) => new Map([...v].map(([x, w]) => [x, li(r.get(x), w.x + h, w.y + u, e)]));
  for (const v of eg) {
    let x = g(lo(o, c, e, v, m));
    const w = sa(x);
    if (b.has(w)) continue;
    b.add(w);
    let S;
    f.push({
      name: v.name,
      result: () => {
        if (!S) {
          let $ = co(x, o, c, e);
          if ($) {
            const B = g(lo(o, c, e, v, m, v.vgap)), D = co(B, o, c, e);
            D < $ && ([x, $] = [B, D]);
          }
          if ($) {
            const B = g(lo(o, c, e, { ...v, ragged: !0 }, m)), D = co(B, o, c, e);
            D < $ && ([x, $] = [B, D]);
          }
          p.length && ($ = fg(x, p, o, c, e, m, { x: h, y: d }, $)), n.length && yg(x, s, n, e), S = { name: v.name, pos: x, score: qc(o, c, e, x), left: $ };
        }
        return S;
      }
    });
  }
  return f;
}
function tl(s, t) {
  if (!s.length || !s[0].result().left) return s;
  const e = s.filter((i) => t <= 60 || !i.name.endsWith("compact"));
  let n = e[0];
  for (const i of e)
    if (i.result().left < n.result().left && (n = i), !n.result().left) break;
  return [n, ...s.filter((i) => i !== n)];
}
const sa = (s) => [...s].map(([t, e]) => `${t}:${e.x},${e.y}`).join(";"), xn = 2 * C;
function mg(s) {
  return { x: Math.ceil((s.x + xn) / C) * C, y: s.y + Pl + C };
}
function gg(s, t, e, n) {
  const i = t.flatMap((r) => {
    const c = e.get(r.id);
    if (!c) return [];
    const h = { ...r, ...c }, p = Q(n.catalog, r);
    return [ie(h, p), ...Cn(h, p)].filter((d) => !!d);
  });
  if (!i.length) return { width: s.params.width, height: s.params.height };
  const o = Math.max(...i.map((r) => r.x + r.w)) + xn, a = Math.max(...i.map((r) => r.y + r.h)) + xn;
  return {
    width: Math.max(80, Math.ceil((o - s.x) / C) * C),
    height: Math.max(60, Math.ceil((a - s.y) / C) * C)
  };
}
function yg(s, t, e, n) {
  const i = (c) => {
    const h = Q(n.catalog, c);
    return [ie(c, h), ...Cn(c, h)].filter((p) => !!p);
  }, o = t.flatMap((c) => s.has(c.id) ? i({ ...c, ...s.get(c.id) }) : []).map((c) => ({ x: c.x - xn, y: c.y - xn, w: c.w + 2 * xn, h: c.h + 2 * xn })), a = e.flatMap(i);
  if (!o.length || !a.length) return;
  const r = (c, h) => !o.some((p) => a.some((d) => Jl({ ...p, x: p.x + c, y: p.y + h }, d)));
  for (let c = 0; c < 400; c++) {
    let h = null;
    for (let p = -c; p <= c; p++)
      for (const [d, u] of [[p, -c], [p, c], [-c, p], [c, p]])
        h && Math.hypot(d, u) >= Math.hypot(...h) || r(d * C, u * C) && (h = [d, u]);
    if (h) {
      for (const p of s.values())
        p.x += h[0] * C, p.y += h[1] * C;
      return;
    }
  }
}
function li(s, t, e, n) {
  const i = Ct({ ...s, x: 0, y: 0 }, Q(n.catalog, s))[0], o = i ? (i.y % C + C) % C : 0;
  return { x: yt(t, C), y: yt(e + o, C) - o };
}
function Gc(s, t, e, n, i = []) {
  const o = new Map([...i, ...t].map((d) => [d.id, { ...d, ...s.get(d.id) }])), a = [], r = [];
  for (const d of e) {
    const u = o.get(d.from[0]), m = o.get(d.to[0]), b = u && Ct(u, Q(n.catalog, u)).find((g) => g.dir === "out" && g.name === d.from[1]), f = m && Ct(m, Q(n.catalog, m)).find((g) => g.dir === "in" && g.name === d.to[1]);
    b && f && (a.push({ a: b, b: f, net: `${d.from[0]}.${d.from[1]}` }), r.push([d.from[0], d.to[0]]));
  }
  const c = [...o.values()].flatMap((d) => Vl(d, Q(n.catalog, d))), h = [...o.values()].map((d) => ({ id: d.id, r: { x: d.x, y: d.y, ...Ft(Q(n.catalog, d), d.params, d.comment) } })), p = [...o.values()].flatMap(
    (d) => Cn(d, Q(n.catalog, d)).flatMap((u) => u ? [{ id: d.id, r: u }] : [])
  );
  return { routes: Gl(a, void 0, c).routes, nets: a.map((d) => d.net), ends: r, bodies: h, texts: p };
}
function ws(s, t, e, n, i = []) {
  const { routes: o, nets: a, ends: r, bodies: c, texts: h } = Gc(s, t, e, n, i), p = new Map(c.map((f) => [f.id, f.r])), d = [], u = (f) => {
    const g = o[f.n], [v, x] = r[f.n], w = g[0].y === f.c ? v : g[g.length - 1].y === f.c ? x : void 0;
    return w === void 0 ? void 0 : p.get(w);
  }, m = (f, g, v, x) => {
    if (f.dir === "v") {
      const [B, D] = [g.x + 0.5, Math.min(f.c, g.x) - 0.5];
      return { axis: "x", at: f.c, from: v ? B : D, why: x, alt: { axis: "x", at: f.c, from: v ? D : B, why: x } };
    }
    const w = u(f), S = Math.min(f.c, g.y), $ = (B) => {
      const D = w.x > g.x === B, M = g.x + (D === B ? 0.5 : -0.5);
      return D ? [M, 1 / 0] : [-1 / 0, M];
    };
    return v ? !w || w.y > g.y + 0.5 ? { axis: "y", at: f.c, from: g.y + 0.5, why: x } : w.y < g.y - 0.5 ? { axis: "y", at: f.c, from: g.y - 0.5, why: x } : { axis: "y", at: f.c, from: w.y - 0.5, xr: $(!0), why: x } : !w || w.y < S - 0.5 ? { axis: "y", at: f.c, from: S - 0.5, why: x } : w.y > g.y + 0.5 ? { axis: "y", at: f.c, from: g.y + 0.5, why: x } : { axis: "y", at: f.c, from: g.y - 0.5, xr: $(!1), why: x };
  }, b = (f, g) => f.dir === "h" ? f.c > g.y + g.h / 2 : f.c > g.x + g.w / 2;
  for (const f of kd(o, a, r, c, C)) d.push(m(f, f.r, b(f, f.r), `near ${f.id}`));
  for (const f of Sd(o, h)) {
    const g = p.get(f.id);
    d.push(m(f, g, f.dir === "h" ? f.r.y >= g.y + g.h - 0.5 : b(f, g), `text ${f.id}`));
  }
  d.push(...vg(o, a));
  for (const f of Md(o)) d.push({ axis: f.dir === "h" ? "y" : "x", at: f.c, from: f.c - 0.5, why: "off raster" });
  if (!d.length)
    for (const f of Ad(o, a)) {
      const g = Math.min(f.corner, f.x) - 0.5;
      d.push({ axis: "x", at: g, from: g, cosmetic: !0, why: "tight" });
    }
  return d;
}
function vg(s, t) {
  const e = (i) => `${i.dir}${i.c}|${i.lo}|${i.hi}`, n = new Set(Xa(s, t).map(e));
  return Xa(s, t, C).map((i) => {
    const o = i.dir === "v" ? i.c : i.lo;
    return { axis: "x", at: o, from: o, why: "overlap", hard: n.has(e(i)) || void 0 };
  });
}
const $s = (s) => s.length + 1e3 * s.filter((t) => t.hard).length, bg = 60, xg = 10;
function co(s, t, e, n, i = []) {
  let o = 3;
  const a = (m) => `${m.axis}|${m.from}|${m.xr ?? ""}`, r = (m) => `${m.why}|${m.axis}`, c = /* @__PURE__ */ new Set(), h = (m) => new Map([...m].map(([b, f]) => [b, { ...f }])), p = /* @__PURE__ */ new Set();
  let d = { n: 1 / 0, pos: h(s), first: "", kind: "" }, u = 0;
  for (let m = 0; m < bg; m++) {
    const b = ($) => [...s.values()].some((B) => B[$.axis] > $.from && (!$.xr || B.x > $.xr[0] && B.x < $.xr[1])), f = ws(s, t, e, n, i).filter(($) => !p.has(a($)) && (b($) || $.alt && b($.alt))), g = f.filter(($) => $.axis === "y").sort(($, B) => $.at - B.at), v = f.filter(($) => $.axis === "x").sort(($, B) => $.at - B.at), x = f.filter(($) => $.hard).sort(($, B) => $.at - B.at)[0] ?? g[0] ?? v[0];
    if (!x) return p.size ? $s(ws(s, t, e, n, i)) : 0;
    const w = f.length + 1e3 * f.filter(($) => $.hard).length;
    if (x.cosmetic && o-- <= 0) {
      if (d.n >= w) return $s(f);
      for (const [$, B] of d.pos) s.set($, B);
      return $s(ws(s, t, e, n, i));
    }
    const S = x.alt && c.has(r(x)) ? x.alt : x;
    if (w < d.n)
      d = { n: w, pos: h(s), first: a(x), kind: x.alt && !c.has(r(x)) ? r(x) : "" }, u = 0;
    else if (++u >= xg) {
      for (const [$, B] of d.pos) s.set($, { ...B });
      d.kind ? c.add(d.kind) : p.add(d.first), d = { n: 1 / 0, pos: h(s), first: "", kind: "" }, u = 0;
      continue;
    }
    for (const $ of s.values()) $[S.axis] > S.from && (!S.xr || $.x > S.xr[0] && $.x < S.xr[1]) && ($[S.axis] += C);
  }
  if (d.n < 1 / 0) for (const [m, b] of d.pos) s.set(m, b);
  return $s(ws(s, t, e, n, i));
}
const Qs = ["x", "y", "xa", "xb"];
class wg {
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
      if (!(!this.pos.has(e.from[0]) || !this.pos.has(e.to[0])) && Qs.some((n) => e[n] !== void 0)) {
        this.prevWires.set(e, Object.fromEntries(Qs.map((n) => [n, e[n]])));
        for (const n of Qs) delete e[n];
      }
  }
  undo(t) {
    for (const [e, n] of this.prev) {
      const i = t.block(e);
      i && Object.assign(i, n);
    }
    for (const [e, n] of this.prevWires) for (const i of Qs) n[i] !== void 0 && (e[i] = n[i]);
  }
}
class el {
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
const nl = 0.2, sl = 4;
class $g {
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
    this.scale = Math.min(sl, Math.max(nl, this.scale * e)), this.x = t.x - n.x * this.scale, this.y = t.y - n.y * this.scale;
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
    const a = (e - 2 * i) / t.w, r = (n - 2 * i) / t.h, c = Math.min(a, r), h = c < o, p = h ? Math.min(1, Math.max(o, Math.max(a, r))) : c;
    this.scale = Math.min(sl, Math.max(nl, Math.min(p, 1.5)));
    const d = (u, m, b) => b * this.scale <= u - 2 * i || !h ? (u - b * this.scale) / 2 - m * this.scale : i - m * this.scale;
    return this.x = d(e, t.x, t.w), this.y = d(n, t.y, t.h), h && (t.w * this.scale > e - 2 * i + 0.5 || t.h * this.scale > n - 2 * i + 0.5);
  }
  get transform() {
    return `translate(${this.x} ${this.y}) scale(${this.scale})`;
  }
}
const kg = 14, Sg = 2 * dt;
class He {
  constructor(t, e) {
    this.selection = new el(), this.wireSelection = new el(), this.hint = "", this.quickAdd = null, this.armed = null, this.tapWiring = !1, this.snapPx = kg, this.viewport = new $g(), this.serverRefs = [], this.gesture = { kind: "none" }, this.pasteCount = 0, this.layoutKey = "", this.layoutCache = { lines: [], junctions: [] }, this.listeners = /* @__PURE__ */ new Set(), this.viewListeners = /* @__PURE__ */ new Set(), this.viewKey = "", this.viewCache = null, this.typeBase = /* @__PURE__ */ new Map(), this.arrangeState = null, this.model = new Mp(t, e), this.history = new _p(this.model), this.sheet = ue(this.model.plan)[0].id, this.syncStale(), this.model.onChange(() => {
      this.syncStale(), ue(this.model.plan).some((n) => n.id === this.sheet) || (this.sheet = ue(this.model.plan)[0].id), this.selection.prune(this.model.plan.blocks.map((n) => n.id)), this.wireSelection.prune(this.model.plan.wires.map(de)), this.emit();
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
    return Ya(e.x, e.y, n.x, n.y);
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
    return (t !== this.viewKey || !this.viewCache) && (this.viewCache = Um(this.blocks, this.model.catalog), this.viewKey = t), this.viewCache;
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
    return this.view.real.get(Fn(t, e, n)) ?? { id: t, port: e };
  }
  /** Where the port ``id.port`` is shown (at its collapsed area), with its real id and name; null when hidden. */
  shownPort(t, e, n, i) {
    var h;
    const o = this.view, a = o.shown.get(Fn(t, e, n)) ?? (o.hidden.has(t) ? null : { id: t, port: e });
    if (!a) return null;
    let r = ((h = o.stand.get(a.id)) == null ? void 0 : h.block) ?? this.model.block(a.id);
    if (!r) return null;
    i != null && i.ids.has(a.id) && (r = { ...r, x: r.x + i.dx, y: r.y + i.dy });
    const c = Ct(r, this.entryOf(r)).find((p) => p.dir === n && p.name === a.port);
    return c ? { ...c, id: t, name: e } : null;
  }
  /** Shown ports (real ids and names), e.g. as wire targets. */
  shownPorts(t) {
    const e = [];
    for (const n of this.shownBlocks)
      for (const i of Ct(n, this.entryOf(n))) {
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
      if (!Gt(e)) continue;
      const i = n.stale ? this.typeBase.get(e) ?? n : n;
      this.typeBase.set(e, i);
      const o = wp(i, this.model.plan, t);
      (o.stale ?? []).join() !== (n.stale ?? []).join() && t.set(e, o);
    }
  }
  /** Collapse or expand an area (FRAME). */
  toggleCollapse(t) {
    const e = this.model.block(t);
    if ((e == null ? void 0 : e.type) !== kt) return;
    const n = { ...e.params, collapsed: !xs(e) }, i = new Ms(t, { params: n });
    i.label = xs(e) ? l("Expand area") : l("Collapse area"), this.history.run(i), this.emit();
  }
  /** References with this plan's unsaved state merged in. */
  get refs() {
    return El(this.serverRefs, this.model.plan);
  }
  get sheets() {
    return ue(this.model.plan);
  }
  /** Show another sheet (selection is cleared). */
  setSheet(t) {
    t === this.sheet || !this.sheets.some((e) => e.id === t) || (this.sheet = t, this.selection.clear(), this.wireSelection.clear(), this.layoutKey = "", this.emit());
  }
  posKey(t) {
    return t.map((e) => {
      const n = this.model.block(e);
      return `${e}:${n == null ? void 0 : n.x},${n == null ? void 0 : n.y}` + ((n == null ? void 0 : n.type) === kt ? `,${n.params.width}x${n.params.height}${xs(n) ? "c" : ""}` : "");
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
    const t = this.blocks.filter((m) => m.type !== kt && this.selection.has(m.id)), e = this.blocks.filter((m) => m.type === kt && this.selection.has(m.id)), n = Bi(this.blocks, this.model.catalog);
    let i, o;
    if (t.length >= 2) {
      const m = this.blocks.filter((b) => b.type !== kt && !this.selection.has(b.id));
      i = t.map((b) => b.id), o = () => this.groupVariants(t, m);
    } else e.length ? (i = [...e.map((m) => m.id), ...Xn(this.blocks, this.model.catalog, e.map((m) => m.id))], o = () => this.areasArranged(e, n)) : (i = this.blocks.map((m) => m.id), o = () => this.areasArranged([void 0], n));
    let a = this.arrangeState;
    if (!a || a.key !== this.posKey(i)) {
      const m = o();
      if (!m.length) return null;
      a = { key: "", variants: m, i: -1, shown: /* @__PURE__ */ new Map() };
    }
    const r = (m, b) => (a.shown.get(b) ?? m) !== m;
    let c = a.variants[(a.i + 1) % a.variants.length], h = c.result();
    for (; a.variants.length > 1 && a.i + 1 < a.variants.length && r(c, h.key); )
      a.variants.splice(a.i + 1, 1), c = a.variants[(a.i + 1) % a.variants.length], h = c.result();
    a.i = (a.i + 1) % a.variants.length, a.shown.set(h.key, c);
    const p = l("Arrange ({name})", { name: l(h.name) }), d = [];
    for (const [m, b] of h.sizes) {
      const f = this.model.block(m);
      f && (f.params.width !== b.width || f.params.height !== b.height) && d.push(new Ms(m, { params: { ...f.params, ...b } }));
    }
    const u = new wg(h.pos, p);
    return this.history.run(d.length ? new Hn([u, ...d], p) : u), a.key = this.posKey(i), this.arrangeState = a, { name: h.name, i: a.i, n: a.variants.length };
  }
  /** Variants of a selection, kept clear of ``others``. */
  groupVariants(t, e) {
    return tl(Qr(t, this.wires, this.model, e), t.length).map((n) => {
      let i;
      return {
        result: () => {
          if (!i) {
            const o = n.result().pos;
            i = { name: n.name, pos: o, sizes: /* @__PURE__ */ new Map(), key: il(o, /* @__PURE__ */ new Map()) };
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
            const c = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
            for (const p of n) {
              const d = p[a % p.length].result();
              d.pos.forEach((u, m) => c.set(m, u)), d.sizes.forEach((u, m) => h.set(m, u));
            }
            r = { name: n[0][a % n[0].length].name, pos: c, sizes: h, key: il(c, h) };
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
    const n = this.model.catalog, i = (v) => e.get(v.id) === (t == null ? void 0 : t.id), o = this.blocks.filter((v) => v.type !== kt && i(v)), a = this.blocks.filter((v) => v.type === kt && i(v)), r = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
    for (const v of a) {
      if (xs(v)) {
        const { w, h: S } = Cs(v.params);
        c.set(v.id, { width: w, height: S });
        continue;
      }
      const x = this.areaVariants(v, e)[0].result();
      x.pos.forEach((w, S) => r.set(S, w)), x.sizes.forEach((w, S) => c.set(S, w));
    }
    const h = /* @__PURE__ */ new Map();
    for (const v of a) for (const x of Xn(this.blocks, n, [v.id])) h.set(x, v.id);
    const p = new Map(n), d = a.map((v) => {
      const x = this.blocks.filter(($) => e.get($.id) === v.id && (Qe.test($.type) || tn.test($.type))).map(($) => ({ ...$, ...r.get($.id) })), w = this.view.stand.get(v.id), S = w ? { ...w, entry: { ...w.entry, box: { ...w.entry.box, h: Math.max(w.entry.box.h, c.get(v.id).height) } } } : Fm(v, c.get(v.id), x, n);
      return p.set(S.entry.type, S.entry), S.block;
    }), u = (v, x) => {
      var w;
      return x.test(((w = this.model.block(v)) == null ? void 0 : w.type) ?? "") && e.get(v) === h.get(v) ? v : "";
    }, m = [];
    for (const v of this.wires) {
      const x = h.get(v.from[0]), w = h.get(v.to[0]);
      x && x === w || m.push({ ...v, from: x ? [x, u(v.from[0], tn)] : v.from, to: w ? [w, u(v.to[0], Qe)] : v.to });
    }
    const b = (v) => {
      const x = /* @__PURE__ */ new Map();
      for (const S of o) {
        const $ = (v == null ? void 0 : v.get(S.id)) ?? S;
        x.set(S.id, { x: $.x, y: $.y });
      }
      for (const S of a) {
        const $ = (v == null ? void 0 : v.get(S.id)) ?? S, B = $.x - S.x, D = $.y - S.y;
        x.set(S.id, { x: S.x + B, y: S.y + D });
        for (const [M, F] of h) {
          if (F !== S.id) continue;
          const G = r.get(M) ?? this.model.block(M);
          x.set(M, { x: G.x + B, y: G.y + D });
        }
      }
      const w = new Map(c);
      if (t) {
        const S = a.map(($) => ({ ...$, params: { ...$.params, ...c.get($.id) } }));
        w.set(t.id, gg(t, [...o, ...S], x, this.model));
      }
      return { pos: x, sizes: w };
    }, f = [...o, ...d], g = tl(Qr(f, m, { catalog: p }, [], t && mg(t)), f.length);
    return g.length ? g.map((v) => {
      let x;
      return { name: v.name, result: () => x ?? (x = b(v.result().pos)) };
    }) : [{ name: "Signal flow", result: () => b() }];
  }
  /** Give every block an explicit sheet, so reordering sheets does not move blocks. */
  pinSheets() {
    var n;
    const t = this.model.plan, e = t.blocks.filter((i) => i.sheet !== se(t, i));
    (n = t.sheets) != null && n.length || this.history.run(new zn(this.sheets)), e.length && this.history.run(new La(e.map((i) => i.id), this.sheets[0].id));
  }
  addSheet(t) {
    this.pinSheets();
    const e = Vh(this.model.plan), n = [...this.sheets, { id: e, name: t || l("Sheet {n}", { n: this.sheets.length + 1 }) }];
    return this.history.run(new zn(n, l("Add sheet"))), this.setSheet(e), e;
  }
  renameSheet(t, e) {
    var i;
    const n = e.trim();
    return !n || ((i = this.sheets.find((o) => o.id === t)) == null ? void 0 : i.name) === n ? !1 : (this.history.run(new zn(this.sheets.map((o) => o.id === t ? { ...o, name: n } : o), l("Rename sheet"))), !0);
  }
  /** Remove an empty sheet; returns a reason when it is not possible. */
  removeSheet(t) {
    var i;
    const e = this.model.plan;
    if (this.sheets.length < 2) return l("The last sheet cannot be deleted");
    if (e.blocks.some((o) => se(e, o) === t)) return l("Sheet is not empty");
    const n = this.sheets[0].id;
    return this.history.run(new zn(this.sheets.filter((o) => o.id !== t), l("Delete sheet"))), this.sheet === t && this.setSheet(((i = this.sheets[0]) == null ? void 0 : i.id) ?? n), null;
  }
  /** Switch a sheet off (its blocks stop) or back on: one undo step; false if unchanged. */
  setSheetOn(t, e) {
    return this.setSheetsOn({ [t]: e });
  }
  /** Switch several sheets (id -> on) in one undo step; false if nothing changes. */
  setSheetsOn(t) {
    let e = this.sheets;
    const n = e.filter((o) => o.id in t && Ee(o) !== t[o.id]);
    if (!n.length) return !1;
    for (const o of n) e = Fh(e, o.id, t[o.id]);
    const i = n.length > 1 ? l("Switch sheets on/off") : t[n[0].id] ? l("Switch sheet on") : l("Switch sheet off");
    return this.history.run(new zn(e, i)), !0;
  }
  /** Move a sheet one step left (-1) or right (+1). */
  moveSheet(t, e) {
    const n = [...this.sheets], i = n.findIndex((a) => a.id === t), o = i + e;
    i < 0 || o < 0 || o >= n.length || ([n[i], n[o]] = [n[o], n[i]], this.pinSheets(), this.history.run(new zn(n, l("Move sheet"))));
  }
  /** Move the selected blocks to another sheet; refuses when wires would cross sheets. */
  moveSelectionToSheet(t) {
    const e = new Set(this.selection.list());
    if (!e.size || t === this.sheet) return null;
    const n = Kh(this.model.plan, e, t);
    return n.length ? l("{n} wire(s) would connect sheets: replace them with page references first or move the other blocks too", { n: n.length }) : (this.pinSheets(), this.history.run(new La([...e], t)), this.setSheet(t), this.selection.set([...e]), this.emit(), null);
  }
  placeOnSheet(t) {
    var e;
    if ((e = this.model.plan.sheets) != null && e.length) for (const n of t) n.sheet = this.sheet;
  }
  layout() {
    const t = this.gesture, e = this.dragOffset, n = this.detachedWire, i = t.kind === "bus" ? t : null, o = t.kind === "lane" ? t : null, a = t.kind === "side" ? t : null, r = [
      this.model.version,
      e ? `${[...e.ids].join(",")}:${e.dx}:${e.dy}` : "",
      n ? de(n) : "",
      i ? `${i.net}:${i.x}` : "",
      o ? `${o.key}:${o.y}` : "",
      a ? `${a.key}:${a.side}:${a.x}` : "",
      this.sheet
    ].join("|");
    if (r === this.layoutKey) return this.layoutCache;
    const c = (f) => e != null && e.ids.has(f.id) ? { ...f, x: f.x + e.dx, y: f.y + e.dy } : f, h = [];
    for (const f of this.wires) {
      if (n && Xe(f, n)) continue;
      const g = this.shownPort(f.from[0], f.from[1], "out", e), v = this.shownPort(f.to[0], f.to[1], "in", e);
      if (!g || !v) continue;
      const x = Kn(f.from);
      h.push({
        wire: f,
        key: de(f),
        net: x,
        type: we(this.model, f.from[0], f.from[1], "out"),
        bundle: Ji(this.model, f.from[0], f.from[1], "out"),
        from: g,
        a: g,
        b: v,
        x: i && i.net === x ? i.x : f.x,
        y: o && o.key === de(f) ? o.y : f.y,
        xa: a && a.side === "a" && a.key === de(f) ? a.x : f.xa,
        xb: a && a.side === "b" && a.key === de(f) ? a.x : f.xb
      });
    }
    const p = this.shownBlocks.flatMap((f) => Vl(c(f), this.entryOf(f))), { routes: d, junctions: u } = Gl(h, void 0, p), m = new Map(h.map((f) => [f.net, f.type])), b = new Set(h.filter((f) => f.bundle).map((f) => f.net));
    return this.layoutKey = r, this.layoutCache = {
      lines: h.map(({ wire: f, key: g, net: v, type: x, bundle: w, from: S }, $) => ({ wire: f, key: g, net: v, type: x, bundle: w, from: S, pts: d[$] })),
      junctions: u.map((f) => ({ ...f, type: m.get(f.net), bundle: b.has(f.net) }))
    }, this.layoutCache;
  }
  get wirePreview() {
    const t = this.gesture, e = this.armed;
    if (e && t.kind !== "wire") {
      const o = we(this.model, e.id, e.name, e.dir);
      return { a: e, b: e, type: o, bundle: Ji(this.model, e.id, e.name, e.dir), ok: !1, targets: this.candidates({ kind: "wire", fixed: e, start: { x: 0, y: 0 }, cursor: { x: 0, y: 0 }, moved: !1 }) };
    }
    if (t.kind !== "wire" || !t.moved) return null;
    const n = this.wireTarget(t), i = n ? qs(this.model, t.fixed, n.port, t.detached) : null;
    return {
      a: t.anchor ?? t.fixed,
      b: (n == null ? void 0 : n.at) ?? this.viewport.toWorld(t.cursor),
      type: we(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
      bundle: Ji(this.model, t.fixed.id, t.fixed.name, t.fixed.dir),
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
      const p = Math.hypot(h.x - n.x, h.y - n.y);
      p <= a && (a = p, o = h);
    }
    if (o) return { port: o, at: o };
    if (e !== "out") return null;
    let r = null, c = i / 2;
    for (const h of this.layout().lines) {
      const { d: p, q: d } = Ja(n, h.pts);
      p <= c && (c = p, r = { port: h.from, at: d });
    }
    return r;
  }
  candidates(t) {
    const e = t.fixed.dir === "out" ? "in" : "out", n = [];
    for (const i of this.shownPorts(e)) n.push({ ...i, ok: qs(this.model, t.fixed, i, t.detached).ok });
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
    const n = this.selection.list(), i = [...Xn(this.blocks, this.model.catalog, n)].filter((o) => !this.selection.has(o));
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
        const { w: a, h: r } = Cs(o.params);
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
    const n = this.gesture, i = e.alt ? dt : C;
    if (n.kind === "pan")
      this.viewport.pan(t.x - n.last.x, t.y - n.last.y), n.last = t;
    else if (n.kind === "move") {
      const o = (t.x - n.start.x) / this.viewport.scale, a = (t.y - n.start.y) / this.viewport.scale, r = this.model.block(n.grab), c = r && !e.alt ? li(r, r.x + o, r.y + a, this.model) : null;
      n.dx = c ? c.x - r.x : yt(o), n.dy = c ? c.y - r.y : yt(a);
    } else if (n.kind === "marquee")
      n.end = t;
    else if (n.kind === "resize")
      n.w = Math.max(80, yt(n.w0 + (t.x - n.start.x) / this.viewport.scale)), n.h = Math.max(60, yt(n.h0 + (t.y - n.start.y) / this.viewport.scale));
    else if (n.kind === "wire")
      n.cursor = t, n.moved || (n.moved = Math.hypot(t.x - n.start.x, t.y - n.start.y) > 3);
    else if (n.kind === "wirePress") {
      if (Math.hypot(t.x - n.start.x, t.y - n.start.y) <= 3) return;
      this.dragFromWire(n, t);
    } else if (n.kind === "bus")
      n.x = yt(n.x0 + (t.x - n.start.x) / this.viewport.scale, i);
    else if (n.kind === "lane")
      n.y = yt(n.y0 + (t.y - n.start.y) / this.viewport.scale, i);
    else if (n.kind === "side")
      n.x = yt(n.x0 + (t.x - n.start.x) / this.viewport.scale, i);
    else
      return;
    this.emitView();
  }
  pointerUp() {
    const t = this.gesture;
    if (this.gesture = { kind: "none" }, t.kind === "wire")
      this.finishWire(t);
    else if (t.kind === "bus")
      t.x !== t.x0 && this.history.run(new Zi(t.net, t.x));
    else if (t.kind === "lane")
      t.y !== t.y0 && this.history.run(new fs(t.key, "y", t.y));
    else if (t.kind === "side")
      t.x !== t.x0 && this.history.run(new fs(t.key, t.side === "a" ? "xa" : "xb", t.x));
    else if (t.kind === "resize") {
      const e = this.model.block(t.id);
      e && (t.w !== t.w0 || t.h !== t.h0) && this.updateBlock(t.id, { params: { ...e.params, width: t.w, height: t.h } });
    } else if (t.kind === "move" && (t.dx || t.dy))
      this.history.run(new wi(t.ids, t.dx, t.dy));
    else if (t.kind === "marquee") {
      const e = this.viewport.toWorld(t.start), n = this.viewport.toWorld(t.end), i = Ya(e.x, e.y, n.x, n.y);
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
    const a = n === "in" ? mc(this.model, t, e) : void 0;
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
      this.gesture = o === null ? { kind: "none" } : { kind: "bus", net: n.net, start: t.start, x0: o, x: o }, this.gesture.kind === "bus" && (this.gesture.x = yt(o + (e.x - t.start.x) / this.viewport.scale, C));
      return;
    }
    this.wireSelection.clear();
    const i = Ja(this.viewport.toWorld(t.start), n.pts).q;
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
    return !e || !t ? !1 : (this.history.run(new Zi(e.net, yt(e.x + t, Math.abs(t) < C ? dt : C))), !0);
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
    return !e || !t ? !1 : (this.history.run(new fs(e.key, "y", yt(e.y + t, Math.abs(t) < C ? dt : C))), !0);
  }
  /** Reset a backward wire's middle segment to automatic placement. */
  resetLane(t) {
    this.model.plan.wires.some((e) => de(e) === t && e.y !== void 0) && this.history.run(new fs(t, "y", void 0));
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
    this.model.plan.wires.some((i) => de(i) === t && i[n] !== void 0) && this.history.run(new fs(t, n, void 0));
  }
  /** Reset a net's bus to automatic placement. */
  resetBus(t) {
    this.model.plan.wires.some((e) => Kn(e.from) === t && e.x !== void 0) && this.history.run(new Zi(t, void 0));
  }
  finishWire(t) {
    if (!t.moved && this.tapWiring) return this.tapPort(t.tapped ?? t.fixed);
    if (this.armed = null, !t.moved) {
      !t.detached && t.fixed.dir === "out" && (this.quickAdd = { id: t.fixed.id, port: t.fixed.name });
      return;
    }
    const e = this.wireTarget(t);
    if (!e) {
      t.detached && this.history.run(new Ue([t.detached], [], l("Delete wire")));
      return;
    }
    const n = qs(this.model, t.fixed, e.port, t.detached);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    const i = [t.detached, n.replaces].filter((o) => !!o);
    this.history.run(new Ue(i, [n.wire], "Verbinden")), this.wireSelection.set([]);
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
    const n = qs(this.model, e, t);
    if (!n.ok) {
      this.hint = n.reason;
      return;
    }
    this.history.run(new Ue(n.replaces ? [n.replaces] : [], [n.wire], "Verbinden")), this.wireSelection.set([]);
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
    return we(this.model, t, e, "in") !== "BOOL" ? !1 : (this.history.run(new Cp(t, e)), !0);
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
    const n = e && this.model.block(e.id), i = this.model.catalog.get(t), o = n && Ct(n, Q(this.model.catalog, n)).find((u) => u.dir === "out" && u.name === e.port), a = n && we(this.model, n.id, e.port, "out"), r = i && a && Oc(i, {}, a);
    if (!o || !i || !r) {
      this.emit();
      return;
    }
    const c = this.model.createBlock(t, 0, 0), h = this.blocks.filter((u) => u.type !== kt).flatMap((u) => [ie(u, Q(this.model.catalog, u)), ...Cn(u, Q(this.model.catalog, u))]).filter((u) => !!u);
    Object.assign(c, fu(c, i, r, o, Ft(i, c.params), h)), this.placeOnSheet([c]);
    const p = { from: [n.id, e.port], to: [c.id, r] }, d = fc(this.model, Kn(p.from));
    return d !== void 0 && (p.x = d), this.history.run(new Hn([new xi([c]), new Ue([], [p])], l("Add block"))), this.selection.set([c.id]), this.wireSelection.clear(), this.offerNext(c.id), this.emit(), c.id;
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
    return Object.assign(i, li(i, n.x, n.y, this.model)), this.placeOnSheet([i]), this.history.run(new xi([i])), this.selection.set([i.id]), this.offerNext(i.id), this.emit(), i.id;
  }
  /** After inserting a block: the quick-add search at its first output (none for blocks without outputs). */
  offerNext(t) {
    var i;
    const e = this.model.block(t), n = e && Object.keys(((i = Q(this.model.catalog, e)) == null ? void 0 : i.outputs) ?? {})[0];
    this.quickAdd = n ? { id: t, port: n } : null;
  }
  deleteSelection() {
    const t = this.wireSelection.ids, e = this.model.plan.wires.filter((i) => t.has(de(i)));
    if (!this.selection.size && !e.length) return;
    const n = [];
    e.length && n.push(new Ue(e, [], l("Delete wires"))), this.selection.size && n.push(new uc(this.selection.list())), this.history.run(n.length === 1 ? n[0] : new Hn(n, l("Delete"))), this.wireSelection.clear();
  }
  /** Delete one wire (double-click on a line), undoable. */
  deleteWire(t) {
    const e = this.model.plan.wires.filter((n) => de(n) === t);
    e.length && (this.history.run(new Ue(e, [], l("Delete wire"))), this.wireSelection.clear());
  }
  /**
   * Change params, comment, id (``patch.id``, wires follow) of a block and rename linked
   * references, all as one undo step (no-op if nothing changes).
   */
  updateBlock(t, e, n = [], i) {
    const o = this.model.block(t);
    if (!o) return !1;
    const a = i ? cm(this.model, t, e, i) : null;
    a && (e = a.patch);
    const r = e.id !== void 0 && e.id !== t ? e.id : void 0;
    if (r !== void 0 && pc(this.model, t, r)) return !1;
    const c = (e.params === void 0 || JSON.stringify(e.params) === JSON.stringify(o.params)) && (e.comment === void 0 || e.comment === (o.comment ?? "")) && (e.expose === void 0 || JSON.stringify(e.expose) === JSON.stringify(o.expose ?? {})) && (e.hand === void 0 || JSON.stringify(e.hand) === JSON.stringify(o.hand ?? {})) && (e.retain === void 0 || e.retain === (o.retain !== !1)) && (e.neg === void 0 || JSON.stringify(e.neg) === JSON.stringify(o.neg ?? [])), h = [];
    if (c || h.push(new Ms(t, e)), a && (a.remove.length || a.add.length) && h.push(new Ue(a.remove, a.add)), r !== void 0 && h.push(new Ap(t, r)), n.length && h.push(new Zh(n)), !h.length) return !1;
    const p = r !== void 0 && this.selection.has(t);
    return this.history.run(h.length === 1 ? h[0] : new Hn(h, n.length ? l("Rename reference") : l("Properties"))), p && this.selection.set([r], !0), !0;
  }
  /** Set (or with ``undefined`` reset to default) the constant of an unwired input. */
  setConstant(t, e, n) {
    const i = this.model.block(t);
    if (!i || (n === void 0 ? !(e in i.params) : i.params[e] === n)) return !1;
    const o = Rp(this.model, t, e, n);
    return o ? (this.history.run(o), !0) : !1;
  }
  /** Change the input count of a variadic block (removed inputs lose wire, constant, negation). */
  setInputCount(t, e) {
    const n = Dp(this.model, t, e);
    return n ? (this.history.run(n), !0) : !1;
  }
  /** Replace the simulation scenarios (``plan.sim.scenarios``) as one undo step; false when nothing changed. */
  setScenarios(t) {
    return JSON.stringify(Un(this.model.plan)) === JSON.stringify(t) ? !1 : (this.history.run(new zm(t)), !0);
  }
  /** Replace the test signals of the inputs (``plan.sim.signals``) as one undo step; returns what changed. */
  setSignals(t) {
    const e = Xu(xo(this.model.plan), t);
    return Object.keys(e).length && this.history.run(new Ju(t)), e;
  }
  /** Change plan name, mode, cycle or enabled flag as one undo step. */
  setPlanSettings(t) {
    const e = this.model.plan, n = Object.fromEntries(Object.entries(t).filter(([i, o]) => i === "group" ? (e[i] ?? "") !== o : e[i] !== o));
    return Object.keys(n).length ? (this.history.run(new Ip(n)), !0) : !1;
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
    this.selection.size && this.history.run(new wi(this.selection.list(), t * dt, e * dt));
  }
  undo() {
    this.history.undo();
  }
  redo() {
    this.history.redo();
  }
  copySelection() {
    return this.selection.size ? (this.pasteCount = 0, Kc(this.model, this.selection.ids)) : null;
  }
  cutSelection() {
    const t = this.copySelection();
    return t && this.deleteSelection(), t;
  }
  /** Insert a snippet with fresh ids; top-left at screen point ``p`` (default: view center). */
  insertSnippet(t, e) {
    const n = this.viewport.toWorld(e ?? { x: 200, y: 150 }), i = qr(this.model, { blocks: t.blocks, wires: t.wires }, yt(n.x), yt(n.y));
    if (!i.blocks.length) return [];
    const o = i.blocks.find((c) => c.type !== kt && c.type !== Ye) ?? i.blocks[0], a = li(o, o.x, o.y, this.model);
    for (const c of i.blocks)
      c.x += a.x - o.x, c.y += a.y - o.y;
    i.label = l("Snippet “{name}”", { name: t.name }), this.placeOnSheet(i.blocks), this.history.run(i);
    const r = i.blocks.map((c) => c.id);
    return this.selection.set(r), this.emit(), r;
  }
  paste(t) {
    const e = typeof t == "string" ? Ym(t) : t;
    if (!e || !e.blocks.length) return !1;
    this.pasteCount++;
    const n = Sg * this.pasteCount, i = qr(this.model, e, n, n);
    return i.blocks.length ? (this.placeOnSheet(i.blocks), this.history.run(i), this.selection.set(i.blocks.map((o) => o.id)), this.emit(), !0) : !1;
  }
  /** Fit this sheet into the view; ``minScale`` keeps it readable on small screens (see ``Viewport.fit``). */
  fit(t, e, n = 0) {
    const i = this.viewport.fit(this.model.bounds(new Set(this.blocks.map((o) => o.id))), t, e, 40, n);
    return this.emit(), i;
  }
}
const il = (s, t) => sa(s) + [...t].map(([e, n]) => `;${e}=${n.width}x${n.height}`).join("");
var Mg = Object.defineProperty, rs = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Mg(t, e, i), i;
};
let ol = null;
function al() {
  return ol ?? (ol = Promise.all([import("./yaac-uPlot.esm--CZlddGF.js"), import("./yaac-uPlot.min-CnxpeCh9.js")]).then(([s, t]) => ({
    uPlot: s.default ?? s,
    css: t.default
  }))), ol;
}
const rl = ["#4e79a7", "#f28e2b", "#59a14f", "#e15759", "#76b7b2", "#c9a800", "#b07aa1", "#ff9da7"], Eg = 0.8, wa = class wa extends Ut {
  constructor() {
    super(...arguments), this.keys = [], this.labels = {}, this.cursor = 0, this.loaded = !1, this.failed = !1, this.frame = 0, this.hovering = !1, this.built = { sig: "" }, this.token = 0;
  }
  connectedCallback() {
    super.connectedCallback(), al().then(() => this.loaded = !0).catch(() => this.failed = !0), this.resize = new ResizeObserver(() => this.fit()), this.resize.observe(this);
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
    var g;
    const t = ++this.token;
    (g = this.plot) == null || g.destroy(), this.plot = void 0;
    const e = this.result, n = this.renderRoot.querySelector(".box");
    if (!e || !this.keys.length || !n || !this.loaded) return;
    const { uPlot: i, css: o } = await al();
    if (t !== this.token) return;
    if (this.sheet !== o) {
      this.sheet = o;
      const v = document.createElement("style");
      v.textContent = o, this.renderRoot.prepend(v);
    }
    const a = Bu(e, this.keys), r = a.bool.filter(Boolean).length;
    let c = 0;
    const h = a.bool.map((v) => v ? c++ : -1), p = [a.x, ...a.ys.map((v, x) => a.bool[x] ? v.map((w) => w === null ? null : w * Eg + h[x]) : v)], d = getComputedStyle(this).getPropertyValue("--yaac-muted").trim() || "#888", u = getComputedStyle(this).getPropertyValue("--yaac-border").trim() || "#8884", m = { stroke: d, grid: { stroke: u, width: 1 }, ticks: { stroke: u, width: 1 } }, b = a.bool.some((v) => !v), f = {
      ...this.size(n),
      scales: { x: { time: !0 }, y: {}, b: { range: [-0.2, Math.max(1, r)] } },
      axes: [
        { ...m, values: (v, x) => Ru(x, (v.scales.x.max ?? 0) - (v.scales.x.min ?? 0), Ea()) },
        { ...m, scale: "y", show: b, size: 50 },
        { ...m, scale: "b", show: !1 }
      ],
      series: [
        { label: l("Time"), value: (v, x) => x === null ? "" : new Date(x * 1e3).toLocaleString(Ea()) },
        ...this.keys.map((v, x) => ({
          label: this.labels[v] ?? v,
          scale: a.bool[x] ? "b" : "y",
          stroke: rl[x % rl.length],
          width: 1.6,
          paths: i.paths.stepped({ align: 1 }),
          value: (w, S, $, B) => B === null ? "–" : bn(a.bool[x] ? a.ys[x][B] === null ? null : a.ys[x][B] === 1 : a.ys[x][B])
        }))
      ],
      cursor: { drag: { x: !0, y: !1 }, points: { size: 6 } },
      legend: { live: !0 },
      hooks: {
        setCursor: [
          (v) => {
            const x = v.cursor.left ?? -1;
            if (this.hovering = x >= 0, x < 0) return;
            const w = v.posToVal(x, "x");
            cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(
              () => this.dispatchEvent(new CustomEvent("yaac-cursor", { detail: { t: w }, bubbles: !0, composed: !0 }))
            );
          }
        ],
        draw: [
          (v) => {
            if (this.hovering || !this.cursor) return;
            const x = v.valToPos(this.cursor, "x", !0);
            if (x < v.bbox.left || x > v.bbox.left + v.bbox.width) return;
            const w = v.ctx;
            w.save(), w.strokeStyle = getComputedStyle(this).getPropertyValue("--yaac-accent").trim() || "#e91e63", w.setLineDash([4, 3]), w.lineWidth = 1.2 * devicePixelRatio, w.beginPath(), w.moveTo(x, v.bbox.top), w.lineTo(x, v.bbox.top + v.bbox.height), w.stroke(), w.restore();
          }
        ]
      }
    };
    this.plot = new i(f, p, n), this.plot.over.addEventListener("dblclick", () => {
      var v;
      return (v = this.plot) == null ? void 0 : v.setScale("x", { min: e.t0, max: e.t1 });
    }), requestAnimationFrame(() => this.fit());
  }
  render() {
    return this.failed ? y`<div class="empty">${l("The chart could not be loaded.")}</div>` : this.keys.length ? y`<div class="box"></div>` : y`<div class="empty">${l("Click outputs or inputs on the canvas to chart them.")}</div>`;
  }
};
wa.styles = It`
    :host { display: block; position: relative; min-height: 120px; }
    .box { width: 100%; height: 100%; }
    .empty { padding: 16px; color: var(--yaac-muted); font-size: 12px; }
    .u-legend { font: 11px var(--yaac-font, system-ui, sans-serif); color: var(--yaac-text); text-align: left; }
    .u-legend .u-marker { border-radius: 3px; }
    .u-legend th { font-weight: 500; }
    .u-legend td { padding: 1px 6px; }
    .u-select { background: color-mix(in srgb, var(--yaac-accent) 18%, transparent); }
  `;
let Ne = wa;
rs([
  W({ attribute: !1 })
], Ne.prototype, "result");
rs([
  W({ attribute: !1 })
], Ne.prototype, "keys");
rs([
  W({ attribute: !1 })
], Ne.prototype, "labels");
rs([
  W({ type: Number })
], Ne.prototype, "cursor");
rs([
  R()
], Ne.prototype, "loaded");
rs([
  R()
], Ne.prototype, "failed");
zt("yaac-trend", Ne);
function Xc(s) {
  return s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "plan";
}
function ia(s, t) {
  const e = new Set(t);
  if (!e.has(s)) return s;
  for (let n = 2; ; n++) if (!e.has(`${s}_${n}`)) return `${s}_${n}`;
}
function ll(s, t) {
  const e = structuredClone(s);
  return e.id = ia(`${s.id}_copy`, t), e.name = l("{name} (copy)", { name: s.name || s.id }), e.rev = 0, e.enabled = !1, e;
}
const oa = "yaac-plan";
function Ag(s, t) {
  const e = new Map(t.map((a) => [a.id, a])), n = [], i = /* @__PURE__ */ new Set(), o = (a) => {
    for (const r of a) {
      if (!Gt(r.type)) continue;
      const c = r.type.slice(sn.length), h = e.get(c);
      !h || i.has(c) || (i.add(c), o(h.blocks), n.push(h));
    }
  };
  return o(s), n;
}
function _g(s, t = []) {
  const { rev: e, enabled: n, ...i } = structuredClone(s);
  i.blocks = lr(i.blocks);
  const o = Ag(s.blocks, t).map(({ id: a, name: r, desc: c, inputs: h, outputs: p, blocks: d, wires: u }) => ({ id: a, name: r, desc: c, inputs: h, outputs: p, blocks: lr(d), wires: u }));
  return JSON.stringify({ kind: oa, plan: i, ...o.length ? { types: o } : {} }, null, 2);
}
function Og(s) {
  try {
    const t = JSON.parse(s);
    return (t == null ? void 0 : t.kind) !== oa || !Array.isArray(t.types) ? [] : t.types.filter((e) => e && typeof e.id == "string" && Array.isArray(e.blocks) && Array.isArray(e.wires)).map((e) => ({ ...e, blocks: jo(e.blocks), desc: e.desc ?? "", rev: 0, inputs: e.inputs ?? [], outputs: e.outputs ?? [] }));
  } catch {
    return [];
  }
}
function cl(s, t) {
  const e = (n) => JSON.stringify([n.inputs, n.outputs, n.blocks, n.wires]);
  return e(s) === e(t);
}
function Cg(s, t, e) {
  const n = (i) => {
    for (const o of i) {
      if (!Gt(o.type)) continue;
      const a = e.get(o.type.slice(sn.length));
      a && (o.type = Mn(a));
    }
  };
  n(s.blocks);
  for (const i of t)
    n(i.blocks), i.id = e.get(i.id) ?? i.id;
}
function Tg(s) {
  return `yaac_${Xc(s.id)}.json`;
}
function Pg(s, t) {
  let e;
  try {
    e = JSON.parse(s);
  } catch {
    throw new Error(l("Not a valid JSON file"));
  }
  const n = e, i = n && typeof n == "object" && n.kind === oa ? n.plan : n;
  if (!i || typeof i != "object" || !Array.isArray(i.blocks) || !Array.isArray(i.wires))
    throw new Error(l("File contains no YAAC plan"));
  const o = Xc(typeof i.id == "string" && i.id ? i.id : String(i.name ?? "plan"));
  return {
    ...{ mode: "event", cycle_ms: 1e3, version: 4 },
    ...i,
    blocks: jo(i.blocks).map(ic),
    id: ia(o, t),
    name: typeof i.name == "string" ? i.name : o,
    rev: 0,
    enabled: !1
  };
}
function zg(s) {
  var e;
  const t = /* @__PURE__ */ new Map();
  for (const n of s) {
    const i = String(((e = n.params) == null ? void 0 : e.entity_id) ?? "").trim();
    i.includes(".") && (t.get(i) ?? t.set(i, []).get(i)).push(n.id);
  }
  return t;
}
const Ng = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function Jc(s) {
  return [...s.message ?? [], s.exception ?? ""].join(`
`);
}
function Bg(s, t) {
  const e = zg(t);
  if (!e.size) return [];
  const n = [...e.keys()].map((o) => [o, new RegExp(`(?<![\\w.])${Ng(o)}(?![\\w])`)]), i = [];
  for (const o of s) {
    const a = Jc(o), r = n.filter(([, c]) => c.test(a)).map(([c]) => c);
    r.length && i.push({ entry: o, entities: r, blocks: [...new Set(r.flatMap((c) => e.get(c)))] });
  }
  return i.sort((o, a) => a.entry.timestamp - o.entry.timestamp);
}
function Rg(s, t) {
  return s.filter((e) => e.entry.timestamp > t).length;
}
function Dg(s) {
  const t = ["CRITICAL", "ERROR", "WARNING", "INFO", "DEBUG"];
  let e = "";
  for (const n of s) {
    const i = n.entry.level.toUpperCase();
    (!e || t.indexOf(i) < t.indexOf(e)) && (e = i);
  }
  return e;
}
const Ig = ["write", "write_blocked", "write_failed", "hand", "force", "tune", "plan", "save", "block_error"], Zc = 2e3;
function ti(s, t, e = Zc) {
  if (!t.length) return s;
  const n = /* @__PURE__ */ new Map();
  for (const o of s) n.set(o.seq, o);
  for (const o of t) n.set(o.seq, o);
  const i = [...n.values()].sort((o, a) => o.seq - a.seq);
  return i.length > e ? i.slice(i.length - e) : i;
}
const Lg = { plan: "", entity: "", kinds: [] };
function jg(s, t) {
  const e = new Set(t.kinds), n = [];
  for (let i = s.length - 1; i >= 0; i--) {
    const o = s[i];
    t.plan && o.plan !== t.plan || t.entity && o.entity !== t.entity || e.size && !e.has(o.kind) || n.push(o);
  }
  return n;
}
function Hg(s) {
  const t = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set();
  for (const n of s)
    n.plan && t.add(n.plan), n.entity && e.add(n.entity);
  return { plans: [...t].sort(), entities: [...e].sort() };
}
class Ug {
  constructor(t = Zc) {
    this.max = t, this.entries = [], this.held = [], this.paused = !1;
  }
  /** Apply a subscription message; the backlog replaces what was there (resubscribe). */
  push(t) {
    if (t.backlog) {
      this.entries = ti([], t.entries, this.max), this.held = [];
      return;
    }
    this.paused ? this.held = ti(this.held, t.entries, this.max) : this.entries = ti(this.entries, t.entries, this.max);
  }
  pause() {
    this.paused = !0;
  }
  resume() {
    this.paused = !1, this.entries = ti(this.entries, this.held, this.max), this.held = [];
  }
  clear() {
    this.entries = [], this.held = [];
  }
  /** Entries waiting while paused. */
  get pending() {
    return this.held.length;
  }
}
function Fg(s) {
  return s.kind === "write_failed" || s.kind === "block_error" || s.kind === "plan" && s.text.startsWith("error") ? "error" : s.kind === "write_blocked" || s.kind === "plan" && s.text.startsWith("fallback") ? "warning" : "";
}
function be(s) {
  return s == null ? "–" : typeof s == "boolean" ? l(s ? "on" : "off") : String(typeof s == "number" ? Math.round(s * 1e3) / 1e3 : s);
}
function Wg(s) {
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
function hl(s) {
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
function dl(s) {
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
function Vg(s) {
  const t = `${be(s.old)} → ${be(s.new)}`, e = s.block ? s.port ? `${s.block}.${s.port}` : s.block : "";
  switch (s.kind) {
    case "write":
      return l("{entity}: {change}", { entity: s.entity, change: t });
    case "write_blocked":
      return l("{entity}: {value} not written (write protection)", { entity: s.entity, value: be(s.new) });
    case "write_failed":
      return l("{entity}: {value} refused: {error}", { entity: s.entity, value: be(s.new), error: s.text });
    case "hand":
      return s.new === null || s.new === void 0 ? l("{target}: manual mode off", { target: e }) : l("{target}: manual {value}", { target: e, value: be(s.new) });
    case "force":
      return s.new === null || s.new === void 0 ? l("{target}: released", { target: e }) : l("{target}: forced to {value}", { target: e, value: be(s.new) });
    case "tune":
      return l("{target}: {what} changed (rev {rev})", { target: e, what: s.text, rev: be(s.new) });
    case "plan":
      return s.new !== null && s.new !== void 0 ? `${dl(s.text)} (rev ${be(s.new)})` : dl(s.text);
    case "save":
      return s.text === "type" ? l("block type {id} saved (rev {rev})", { id: s.block, rev: be(s.new) }) : l("saved (rev {rev})", { rev: be(s.new) });
    case "block_error":
      return l("{target}: {error}", { target: e, error: s.text });
    default:
      return s.text;
  }
}
function pl(s) {
  return s.plan ? { plan: s.plan, block: s.block ? s.block.split("/")[0] : "" } : null;
}
function ci(s) {
  const t = s.trim();
  return t === _e ? "" : t;
}
function Ei(s) {
  var t;
  return ((t = s.group) == null ? void 0 : t.trim()) || _e;
}
function ul(s, t) {
  return Ei(s) === (t.trim() || _e) ? null : ci(t);
}
function Kg(s, t, e) {
  return !e.trim() || Ei({ group: e }) === t ? [] : s.filter((n) => Ei(n) === t).map((n) => n.id);
}
function fl(s) {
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
    { action: "rename-group", label: "Rename group", disabled: s.group === _e }
  ] : [
    { action: "new", label: "New plan" },
    { action: "import", label: "Import JSON…" }
  ];
}
const hi = ["auto", "light", "dark"], Yc = "yaac-theme";
function qg(s, t, e) {
  return s !== "auto" ? s : t ?? e ? "dark" : "light";
}
function Gg(s) {
  return hi[(hi.indexOf(s) + 1) % hi.length];
}
function Xg() {
  try {
    const s = localStorage.getItem(Yc);
    return hi.includes(s) ? s : "auto";
  } catch {
    return "auto";
  }
}
function Jg(s) {
  try {
    localStorage.setItem(Yc, s);
  } catch {
  }
}
const Zg = It`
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
`, Yg = "0.21.0";
var Qg = Object.defineProperty, it = (s, t, e, n) => {
  for (var i = void 0, o = s.length - 1, a; o >= 0; o--)
    (a = s[o]) && (i = a(t, e, i) || i);
  return i && Qg(t, e, i), i;
};
const ho = (s) => {
  var t;
  return !!((t = window.matchMedia) != null && t.call(window, s).matches);
};
function ty(s) {
  var n, i;
  const t = (n = s == null ? void 0 : s.config) == null ? void 0 : n.latitude, e = (i = s == null ? void 0 : s.config) == null ? void 0 : i.longitude;
  return typeof t == "number" && typeof e == "number" ? { lat: t, lon: e } : null;
}
const vs = "\0new", ey = /* @__PURE__ */ new Set(), po = {
  running: "Running",
  stopped: "Stopped",
  error: "Error",
  fallback: "Last working version",
  new: "Not saved"
};
function ei(s) {
  return s ? s.status === "fallback" && s.fallback_rev != null ? `${l("This version fails, version {rev} (the last working one) runs until an edit runs.", { rev: s.fallback_rev })}
${qt(s.error ?? "")}` : qt(s.error ?? "") : "";
}
const ml = { auto: "Theme: automatic", light: "Theme: light", dark: "Theme: dark" }, $a = class $a extends Ut {
  constructor() {
    var t;
    super(...arguments), this.narrow = !1, this.catalog = [], this.codePolicy = null, this.blockTypes = [], this.plans = [], this.message = "", this.messageKind = "ok", this.dialog = null, this.revView = null, this.deleted = [], this.themeMode = Xg(), this.liveVersion = 0, this.backtest = null, this.sim = null, this.simStart = uf(localStorage.getItem("yaac-simstart")), this.starting = null, this.simPending = null, this.onlinePending = null, this.btLimit = Eu(localStorage.getItem("yaac-btlimit")), this.btScenario = "", this.navOpen = localStorage.getItem("yaac-nav") !== "0", this.layout = Ar(window.innerWidth, window.innerHeight), this.navDrawer = !1, this.libDrawer = !1, this.toolMenu = null, this.locked = Sf(localStorage.getItem("yaac-lock"), ho("(pointer: coarse)"), ho("(any-pointer: fine)")), this.resizer = new ResizeObserver(() => this.measure()), this.onViewport = () => this.style.setProperty("--yaac-kb", `${kf(window.innerHeight, window.visualViewport)}px`), this.navPress = null, this.dropSheet = "", this.navCtx = null, this.refCtx = null, this.renaming = null, this.dragPlan = "", this.haLog = [], this.logOpen = !1, this.logTab = localStorage.getItem("yaac-logtab") === "ha" ? "ha" : "events", this.evFilter = Lg, this.evVersion = 0, this.tail = new Ug(), this.logSeen = JSON.parse(localStorage.getItem("yaac-logseen") ?? "{}"), this.logTimer = 0, this.dropGroup = "", this.refs = [], this.snippets = [], this.typeEdit = null, this.drill = [], this.loaded = !1, this.messageTimer = 0, this.media = (t = window.matchMedia) == null ? void 0 : t.call(window, "(prefers-color-scheme: dark)"), this.onMedia = () => this.requestUpdate(), this.navDown = (e) => {
      var o, a, r;
      if (e.pointerType !== "touch" || (a = (o = e.target).closest) != null && a.call(o, "input")) return;
      const n = e.target, i = { timer: 0, x: e.clientX, y: e.clientY, fired: !1 };
      i.timer = window.setTimeout(() => {
        var c;
        this.navPress === i && (i.fired = !0, (c = navigator.vibrate) == null || c.call(navigator, 15), n.dispatchEvent(new MouseEvent("contextmenu", { bubbles: !0, composed: !0, cancelable: !0, clientX: i.x, clientY: i.y })));
      }, Dc), clearTimeout((r = this.navPress) == null ? void 0 : r.timer), this.navPress = i;
    }, this.navMove = (e) => {
      const n = this.navPress;
      n && !n.fired && ki({ x: n.x, y: n.y }, { x: e.clientX, y: e.clientY }) && (clearTimeout(n.timer), this.navPress = null);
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
    super.connectedCallback(), (t = this.media) == null || t.addEventListener("change", this.onMedia), this.logTimer = window.setInterval(() => void this.loadLog(), 3e4), this.resizer.observe(this), (e = window.visualViewport) == null || e.addEventListener("resize", this.onViewport);
  }
  measure() {
    if (!this.clientWidth) return;
    const t = Ar(this.clientWidth, this.clientHeight);
    (t.size !== this.layout.size || t.short !== this.layout.short || t.drawers !== this.layout.drawers) && (this.layout = t), t.drawers || (this.navDrawer = this.libDrawer = !1);
  }
  disconnectedCallback() {
    var t, e;
    super.disconnectedCallback(), clearInterval(this.logTimer), this.stopEvents(), this.stopLive(), (t = this.media) == null || t.removeEventListener("change", this.onMedia), this.resizer.disconnect(), (e = window.visualViewport) == null || e.removeEventListener("resize", this.onViewport);
  }
  willUpdate(t) {
    var e, n, i, o;
    this.hass && dh(((e = this.hass.locale) == null ? void 0 : e.language) ?? this.hass.language) && this.relocalize(), !this.api && this.hass && (this.api = new Lh(this.hass)), this.api && !this.loaded && (this.loaded = !0, this.init()), this.setAttribute("theme", qg(this.themeMode, (i = (n = this.hass) == null ? void 0 : n.themes) == null ? void 0 : i.darkMode, !!((o = this.media) != null && o.matches))), this.setAttribute("layout", this.layout.size), this.toggleAttribute("short", this.layout.short), this.toggleAttribute("drawers", this.layout.drawers);
  }
  /** The edit lock is offered on small layouts and touch screens only (a desktop never sees it). */
  get lockable() {
    return this.layout.size !== "full" || ho("(pointer: coarse)");
  }
  /** Online or simulation: blocks can be dragged (positions only). */
  get movable() {
    return Mf({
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
      @click=${() => this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: !0, composed: !0 }))}>${lt("menu", 20)}</button>`;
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
      theme: ml[this.themeMode]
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
    return y`<div class="ctxback" @pointerdown=${e} @contextmenu=${e}></div>
      <div class="ctxmenu tools" role="menu" style="left:${t.x}px;top:${t.y}px;max-height:calc(100dvh - ${t.y + 8}px - var(--yaac-sab))"
        @keydown=${(n) => n.key === "Escape" && e(n)}>
        ${xf(this.toolState()).map(
      (n) => n ? y`<button role="menuitem" class=${n.danger ? "danger" : ""} ?disabled=${n.disabled}
                @click=${() => this.toolAction(n.action)}>${l(n.label)}</button>` : y`<hr />`
    )}
      </div>`;
  }
  /** Language changed: catalog texts follow (static UI texts follow on the next render). */
  relocalize() {
    var t, e;
    this.catalog = Aa(this.catalog);
    for (const n of this.catalog) (t = this.editor) == null || t.model.catalog.set(n.type, n);
    (e = this.editor) == null || e.syncStale(), this.snippets = Ii(this.snippets);
  }
  toggleTheme() {
    this.themeMode = Gg(this.themeMode), Jg(this.themeMode);
  }
  async init() {
    try {
      this.catalog = Aa(await this.api.catalog()), this.loadCodePolicy(), await this.refresh(), this.plans.length ? await this.open(this.plans[0].id) : this.newPlan();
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
      this.snippets = Ii(await this.api.snippets());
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
    this.catalog = xp(this.catalog, this.blockTypes);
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
    const i = this.snippets.find((r) => !r.builtin && r.name.toLowerCase() === n.toLowerCase());
    if (i && !confirm(l("Overwrite snippet “{name}”?", { name: i.name }))) return;
    const o = Qm(t.model, e, n, (i == null ? void 0 : i.id) ?? tg(n, this.snippets.map((r) => r.id)));
    try {
      await this.api.saveSnippet(o), this.snippets = Ii(await this.api.snippets()), this.notify(l("Snippet “{name}” saved", { name: n }));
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
    const i = e.map((a) => n.model.block(a)).filter((a) => a !== void 0), o = Lp(i, n.model.catalog);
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
    const i = this.editor, o = i ? Xh(i.refs, i.model.plan, t) : [];
    if (!i || !o.length) return this.notify(l("No counterpart for this reference"), "error");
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
      t.history.persist(new ch(t.model.plan.id, localStorage));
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
    this.setEditor(new He(e, dn(this.catalog))), this.notify(""), n && await this.goOnline();
  }
  loadUnsaved(t, e) {
    var n;
    (n = this.editor) != null && n.history.dirty && !confirm(l("Discard unsaved changes?")) || (this.setEditor(new He(t, dn(this.catalog))), this.notify(e));
  }
  duplicate() {
    const t = this.editor;
    t && this.loadUnsaved(ll(t.model.toJSON(), this.plans.map((e) => e.id)), l("Copy created – save to create it"));
  }
  exportCurrent() {
    this.editor && this.download(this.editor.model.toJSON());
  }
  download(t) {
    const e = URL.createObjectURL(new Blob([_g(t, this.blockTypes)], { type: "application/json" })), n = document.createElement("a");
    n.href = e, n.download = Tg(t), n.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
  }
  importFile() {
    const t = document.createElement("input");
    t.type = "file", t.accept = ".json,application/json", t.onchange = async () => {
      var n;
      const e = (n = t.files) == null ? void 0 : n[0];
      if (e)
        try {
          const i = await e.text(), o = Pg(i, this.plans.map((p) => p.id)), a = Og(i), r = await this.importTypes(o, a), c = ar(o.blocks, a), h = r ? l("“{name}” imported with {n} new block types – save to create the plan", { name: o.name, n: r }) : l("“{name}” imported – save to create it", { name: o.name });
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
      const c = n.get(r.id), h = this.blockTypes.find((p) => p.id.startsWith(`${r.id}_`) && /^\d+$/.test(p.id.slice(r.id.length + 1)) && cl(p, r));
      if (!c) a.push(r);
      else {
        if (cl(c, r)) continue;
        if (h) o.set(r.id, h.id);
        else {
          const p = ia(r.id, i);
          confirm(
            l("Block type “{name}” ({id}) already exists with other content. OK: import it as new block type “{copy}”. Cancel: use the existing one.", { name: r.name, id: r.id, copy: p })
          ) && (i.add(p), o.set(r.id, p), a.push(r));
        }
      }
    }
    Cg(t, e, o);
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
    const e = `plan_${Date.now().toString(36)}`, n = Cl(e, l("New plan"));
    t && (n.group = t), this.setEditor(new He(n, dn(this.catalog)));
  }
  async save() {
    const t = this.editor;
    if (t) {
      if (this.typeEdit) return this.saveTypeSheet();
      try {
        const e = t.model.toJSON(), n = await this.api.savePlan(e, e.rev);
        t.model.plan.rev = n.rev, t.model.plan.enabled = n.enabled, Sp(t.model.plan, n.plan), t.history.markSaved();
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
        const i = new He(n.plan, dn(this.catalog));
        i.serverRefs = this.refs;
        const o = i.onChange(() => this.requestUpdate(), !1);
        this.revView = { info: n, editor: i, changes: Rm(n.plan, e.model.toJSON()), unsub: o }, this.dialog = null, this.fitSoon();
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
        e.history.markSaved(), this.setEditor(new He(o.plan, dn(this.catalog))), await this.refresh(), this.notify(l("Revision {rev} restored as revision {next}", { rev: t, next: o.rev }));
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
        (n = this.editor) == null || n.history.markSaved(), await this.refresh(), this.setEditor(new He(i.plan, dn(this.catalog))), this.notify(l("Plan “{name}” restored (revision {rev})", { name: i.name || t.id, rev: i.rev }));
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
      <span class="ro">${Mi(e.ts)}${e.user ? ` · ${e.user}` : ""}</span>
      <span class="ro" title=${l("Changes from this revision to the current plan")}>${l("Since then")}: ${Dm(t.changes)}</span>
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
    this.setEditor(new He(Vc(e), dn(this.catalog))), this.typeEdit = e;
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
    const { type: n, problems: i } = Xm(t.model.plan, t.model.catalog, e);
    if (i.length) return this.notify(i.join(" · "), "error");
    try {
      let a;
      try {
        a = await this.api.saveType(n, e.rev);
      } catch (c) {
        if (!(c instanceof Wn) || c.code !== "type_impact" || !c.impact) throw c;
        const h = Jm(c.impact, (d) => this.planName(d)), p = `${l("This change breaks:")}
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
    const { type: i, problems: o } = Kr(n.model, t, e);
    if (o.length) return this.notify(o.join(" · "), "error");
    try {
      if (await this.api.saveType(i, null), await this.loadTypes(), this.closeDialog(), e.replace) {
        const { cmd: a, id: r } = Km(n.model, t, i);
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
      const i = await this.api.getPlan(n), o = Yh(i, t.filter((a) => a.plan_id === n));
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
    const n = new Ti(), i = {};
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
    const t = mf(this.simStart, Date.now() / 1e3);
    return "error" in t ? (this.notify(t.error, "error"), null) : t.start;
  }
  setSimStart(t) {
    this.simStart = { ...this.simStart, ...t }, localStorage.setItem("yaac-simstart", JSON.stringify(this.simStart));
  }
  /** Start a session; a running one (restart) is replaced only once the new one runs, so a failed
   * start (e.g. history not loadable) keeps it and shows the error. */
  async openSim(t, e) {
    var p, d;
    const n = new pf(), i = {}, o = this.sim;
    this.simPending = i, this.starting = "sim";
    const a = e === "now" ? ff(this.simStart, this.planRunning(t)) : "fresh", r = ao(t.model.plan, this.simStart.scenario), c = { plan: t.model.plan, start: e, states: a, speed: 1, playing: !0, ...r ? { scenario: r } : {} }, h = (u) => {
      var g, v, x, w;
      const m = (g = n.info) == null ? void 0 : g.error, b = ((v = n.info) == null ? void 0 : v.block_errors) ?? 0;
      if (n.apply(u), this.sim !== n) return;
      this.liveVersion = n.version, this.requestUpdate();
      const f = (x = n.info) == null ? void 0 : x.last_block_error;
      u.ended ? (this.stopLive(), this.notify(u.ended === "idle" ? l("Simulation ended after 10 minutes without use") : l("Simulation ended"), "error")) : (w = n.info) != null && w.error && !m ? this.notify(`${l("Simulation stopped with an error")}: ${qt(n.info.error)}`, "error") : !b && f && this.notify(Yo(f), "error");
    };
    try {
      let u;
      try {
        u = await this.api.subscribeSim(c, h);
      } catch (b) {
        if (!(b instanceof Wn && b.code === "too_many_sessions" && o && this.sim === o)) throw b;
        if ((p = this.simUnsub) == null || p.call(this), this.simUnsub = void 0, this.simPending !== i) return;
        u = await this.api.subscribeSim(c, h);
      }
      const m = this.backtest || this.live && this.live !== (o == null ? void 0 : o.live);
      if (this.simPending !== i || this.editor !== t || m) return u();
      (d = this.simUnsub) == null || d.call(this), this.simUnsub = u, this.sim = n, clearInterval(this.simAlive), this.simAlive = setInterval(() => {
        const b = this.sim;
        b && cf(b, document.visibilityState === "visible") && this.api.simControl(b.session, { action: "keepalive" }).catch(() => {
        });
      }, lf), this.live = n.live, this.drill = [], this.liveVersion = n.version, n.missing.length && this.notify(l("No start value for {ids}: click the input to set one", { ids: n.missing.join(", ") }), "error");
    } catch (u) {
      this.simPending === i && this.fail(u);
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
    const i = this.editor, o = i ? Un(i.model.plan) : [];
    if (!o.length) return "";
    const a = i ? ao(i.model.plan, t) : "";
    return y`<select title=${l("Scenario: hand changes applied at their time after the start")} ?disabled=${n}
      @change=${(r) => e(r.target.value)}>
      <option value="" ?selected=${!a}>${l("Scenario: none")}</option>
      ${o.map((r) => y`<option value=${r.name} title=${jc(r)} ?selected=${r.name === a}>${l("Scenario: {name}", { name: r.name })}</option>`)}
    </select>`;
  }
  /** Save the hand changes of the running simulation as scenario ``name`` (one undo step; an existing one is replaced). */
  async saveScenario(t) {
    const e = this.editor, n = this.sim;
    if (!(!e || !(n != null && n.session)))
      try {
        const i = await this.api.simScenario(n.session);
        if (this.editor !== e) return;
        e.setScenarios(Om(Un(e.model.plan), t, i.overrides)), this.closeDialog(), this.requestUpdate(), i.full ? this.notify(l("Scenario “{name}” saved with the first {n} hand changes only (save the plan to keep it)", { name: t, n: i.overrides.length }), "error") : this.notify(l("Scenario “{name}” saved with {n} changes (save the plan to keep it)", { name: t, n: i.overrides.length }));
      } catch (i) {
        this.fail(i);
      }
  }
  deleteScenario(t) {
    const e = this.editor;
    e && (e.setScenarios(Cm(Un(e.model.plan), t)), this.requestUpdate());
  }
  /** Button that opens the test signal dialog; the count of inputs with a signal. */
  signalButton() {
    const t = this.editor;
    if (!t) return "";
    const e = Object.entries(xo(t.model.plan)), n = e.length, i = [l("Test signals: inputs follow a step, ramp, sine or pulse instead of their history"), ...e.map(([o, a]) => `${o}: ${Gu(a)}`)];
    return y`<button class=${n ? "on" : ""} title=${i.join(`
`)}
      @click=${() => this.dialog = { kind: "signals" }}>${l("Signals")}${n ? ` (${n})` : ""}</button>`;
  }
  /** Chips of the simulation bar: inputs still without a value, inputs not fed from HA, history over. */
  simNotes(t) {
    const e = t.stillMissing(), n = Object.entries(t.assumed), i = [l("Inputs not fed from Home Assistant:"), ...n.map(([o, a]) => `${o}: ${Sr(a)}`)].join(`
`);
    return y`${e.length ? y`<span class="chip warn" title=${l("Click an input to set its value")}>${lt("warning", 12)} ${l("No start value: {ids}", { ids: e.join(", ") })}</span>` : ""}
    ${n.length ? y`<span class="chip" title=${i}>${l("Assumed inputs: {n}", { n: n.length })}</span>` : ""}
    ${t.pastHistory && t.historyEnd !== null ? y`<span class="chip warn" title=${l("The recorded history ends at {time}: the inputs hold their last value since", { time: $o(t.historyEnd) })}>${l("History over")}</span>` : ""}`;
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
      ${e.playing ? y`<button title=${l("Pause")} ?disabled=${n} @click=${() => this.simControl({ action: "pause" })}>${lt("pause", 14)}</button>` : y`<button title=${l("Play")} ?disabled=${n} @click=${() => this.simControl({ action: "play" })}>${lt("play", 14)}</button>`}
      <button title=${l("Step: to the next timer or input change")} ?disabled=${n} @click=${() => this.simControl({ action: "step" })}>${lt("step", 14)}</button>
      <span class="sep"></span>
      ${ef.map(
      (i) => y`<button class=${e.speed === i ? "on" : ""} title=${l("Speed: {n} simulated seconds per second", { n: i })}
          @click=${() => this.simControl({ action: "speed", speed: i })}>${i}×</button>`
    )}
      <span class="sep"></span>
      ${nf.map(
      (i) => y`<button title=${l("Jump ahead (clicks while a jump runs add up)")} ?disabled=${n || !of(e)} @click=${() => this.simControl({ action: "jump", seconds: i.s })}>${l(i.label)}</button>`
    )}
      <span class="clock" title=${l("Simulated time")}>${$o(e.now)}</span>
      <span class="muted">${t.elapsed()}</span>
      ${e.target !== null ? y`<span class="muted" title=${l("Simulated time still to run")}>${l("Running…")} ${sf(e)}</span>` : ""}
      ${e.slow ? y`<span class="chip warn" title=${l("The plan cannot keep up with this speed: the simulated time runs slower")}>${l("slow")}</span>` : ""}
      ${e.done && !e.error ? y`<span class="chip warn">${l("End of the simulated span")}</span>` : ""}
      ${e.error ? y`<span class="chip warn" title=${qt(e.error)}>${lt("warning", 12)} ${l("Error")}</span>` : ""}
      ${((i) => i ? y`<span class="chip warn" title=${i.title}>${lt("warning", 12)} ${i.label}</span>` : "")(rf(e))}
      ${this.simNotes(t)}
      ${e.overrides_full ? y`<span class="chip warn" title=${l("A scenario saved from this simulation misses the later hand changes")}>${l("Only the first 1000 hand changes recorded")}</span>` : ""}
      <span class="sep"></span>
      ${this.signalButton()}
      <button title=${l("Save the hand changes of this simulation as a scenario, delete scenarios")} @click=${() => this.dialog = { kind: "scenarios" }}>${l("Scenarios")}</button>
      <span class="spacer"></span>
      <select title=${l("Start of the simulation")} @change=${(i) => {
      const o = i.target.value;
      this.setSimStart(o === "history" && !this.simStart.at ? { from: o, at: to(Date.now() / 1e3 - 86400) } : { from: o });
    }}>
        <option value="now" ?selected=${this.simStart.from === "now"}>${l("Start: now")}</option>
        <option value="history" ?selected=${this.simStart.from === "history"}>${l("Start: history point")}</option>
      </select>
      ${this.simStart.from === "history" ? y`<input type="datetime-local" title=${l("The inputs play their recorded history forward from this time")} .value=${this.simStart.at}
            min=${to(Date.now() / 1e3 - Gn)} max=${to(Date.now() / 1e3)} @change=${(i) => this.setSimStart({ at: i.target.value })} />` : ""}
      ${this.statesSelect()}
      ${this.scenarioSelect(this.simStart.scenario, (i) => this.setSimStart({ scenario: i }))}
      <button title=${l("Start the simulation again from the chosen start")} ?disabled=${this.simStarting} @click=${() => this.restartSim()}>${l("Restart")}</button>
      ${this.simStarting ? y`<span class="muted">${l("Starting…")}</span>` : ""}
      <span class="sep"></span>
      <span class="muted" title=${hf(e)}>${l("Writes")}: ${t.writes()}</span>
      <button title=${l("End the simulation")} @click=${() => this.stopLive()}>${lt("stop", 14)} ${l("Stop")}</button>
    </div>`;
  }
  /** Backtest: replay the shown plan (also unsaved) on the history of its inputs. Writes nothing. */
  async goBacktest(t = ((e) => (e = this.backtest) == null ? void 0 : e.range)() ?? "24 h") {
    var c;
    const n = this.editor;
    if (!n) return;
    this.live && this.stopLive(), this.closeRevision();
    const i = ((c = $r.find((h) => h.id === t)) == null ? void 0 : c.s) ?? 86400, o = Math.floor(Date.now() / 1e3), a = this.backtest, r = { range: t, loading: !0, keys: (a == null ? void 0 : a.keys) ?? [], cursor: o, result: a == null ? void 0 : a.result };
    this.backtest = r, this.dialog = null;
    try {
      const h = n.model.plan, p = ao(h, this.btScenario), d = await this.api.replay({ plan: h, t0: o - i, t1: o, points: 1500, max_seconds: this.btLimit, ...p ? { scenario: p } : {} });
      if (this.backtest !== r || this.editor !== n) return;
      const u = r.keys.length ? r.keys.filter((b) => b in d.series) : Pu(h, d);
      this.backtest = { ...r, loading: !1, result: d, keys: u, live: kr(d, o) }, this.liveVersion++;
      const m = af(d);
      d.error ? this.notify(`${l("Backtest stopped with an error")}: ${qt(d.error)}`, "error") : d.truncated && d.t_end ? this.notify(l("Backtest stopped at {time}: time limit of {s} s reached, choose a longer limit or a shorter range", { time: this.when(d.t_end), s: this.btLimit }), "error") : m && this.notify(m, "error");
    } catch (h) {
      this.backtest === r && (this.backtest = { ...r, loading: !1 }), this.fail(h);
    }
  }
  setLimit(t) {
    this.btLimit = t, localStorage.setItem("yaac-btlimit", String(t));
  }
  setCursor(t) {
    const e = this.backtest;
    e != null && e.result && (this.backtest = { ...e, cursor: t, live: kr(e.result, t) }, this.liveVersion++);
  }
  pickPort(t, e, n) {
    const i = this.backtest, o = this.editor;
    if (!(i != null && i.result) || !o) return;
    const a = zu(o.model.plan, t, e, n);
    if (!(a in i.result.series)) return this.notify(l("No values recorded for {key}", { key: a }), "error");
    if (!Pc(i.result.series[a]) && !i.keys.includes(a))
      return this.notify(l("{key} is text or data: shown on the canvas at the cursor, not in the chart", { key: a }));
    this.backtest = { ...i, keys: Nu(i.keys, a) };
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
    for (const [a, r] of Object.entries((e == null ? void 0 : e.assumed) ?? {})) n.push(`${a}: ${Sr(r)}`);
    const o = Object.keys((e == null ? void 0 : e.writes) ?? {}).map((a) => `${a}: ${Du(e, a)}`).join(" · ");
    return y`<div class="trend">
      <div class="trend-bar">
        ${$r.map(
      (a) => y`<button class=${t.range === a.id ? "on" : ""} ?disabled=${t.loading} @click=${() => this.goBacktest(a.id)}>${a.id}</button>`
    )}
        <button title=${l("Run again (current plan state)")} ?disabled=${t.loading} @click=${() => this.goBacktest()}>${lt("play", 14)}</button>
        <select title=${l("Longest computing time of a backtest; it stops there and shows how far it got")} ?disabled=${t.loading}
          @change=${(a) => this.setLimit(Number(a.target.value))}>
          ${Tc.map((a) => y`<option value=${a} ?selected=${a === this.btLimit}>${l("max. {s} s", { s: a })}</option>`)}
        </select>
        ${this.signalButton()}
        ${this.scenarioSelect(this.btScenario, (a) => {
      this.btScenario = a, this.goBacktest();
    }, t.loading)}
        ${t.loading ? y`<span class="muted">${l("Running…")}</span>` : ""}
        <span class="spacer"></span>
        ${e ? y`<span class="muted" title=${l("Values the outputs would have written (nothing is written)")}>${l("Writes")}: ${o || "–"}</span>` : ""}
        ${n.length ? y`<span class="chip warn" title=${n.join(`
`)}>${lt("warning", 12)} ${n.length}</span>` : ""}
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
    const i = this.blockTypes.find((d) => Mn(d.id) === n.type);
    if (!i) return this.notify(l("Block type {id} not found", { id: n.type }), "error");
    const o = this.drill.length ? `${this.drill.at(-1).id}/${t}` : t, a = new Set(e.model.plan.wires.filter((d) => d.to[0] === t).map((d) => d.to[1])), { plan: r, fed: c } = Gm(i, n, a), h = new He(r, new Map(this.editor.model.catalog));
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
    const i = t.editor.model.plan.blocks.filter((a) => Gt(a.type)).map((a) => {
      var r;
      return { id: a.id, outputs: ((r = this.blockTypes.find((c) => Mn(c.id) === a.type)) == null ? void 0 : r.outputs) ?? [] };
    }), o = ku(e, t.id, i);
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
          const h = await this.api.simSet(a.session, df((o = i.model.block(t)) == null ? void 0 : o.type, t, e, n));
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
    var r, c, h, p, d, u, m, b, f;
    const t = this.editor, e = this.dialog;
    if (!t || !e) return "";
    if (e.kind === "history")
      return y`<yaac-history-dialog .api=${this.api} .planId=${t.model.plan.id} .planName=${t.model.plan.name}
        .viewing=${((r = this.revView) == null ? void 0 : r.info.rev) ?? 0}
        @close=${() => this.closeDialog()}
        @show=${(g) => void this.showRevision(g.detail.rev)}
        @restore=${(g) => void this.restoreRevision(g.detail.rev)}></yaac-history-dialog>`;
    if (e.kind === "refRename")
      return y`<yaac-ref-rename-dialog .from=${e.from} .to=${e.to} .links=${e.links} .planId=${t.model.plan.id}
        @close=${() => this.closeDialog()}
        @apply=${(g) => {
        const v = g.detail.map((x) => ({ plan_id: x.plan_id, block_id: x.block_id, from: e.from, to: e.to }));
        t.updateBlock(e.id, e.patch, v), this.closeDialog();
      }}></yaac-ref-rename-dialog>`;
    if (e.kind === "signals")
      return y`<yaac-signal-dialog .inputs=${Fu(t.model.plan, t.model.catalog)} .signals=${xo(t.model.plan)}
        mode=${this.sim ? "sim" : "backtest"}
        @close=${() => this.closeDialog()}
        @apply=${(g) => this.applySignals(g.detail)}></yaac-signal-dialog>`;
    if (e.kind === "scenarios")
      return y`<yaac-scenario-dialog .scenarios=${Un(t.model.plan)} ?canSave=${!!((c = this.sim) != null && c.session) && !this.sim.ended}
        @close=${() => this.closeDialog()}
        @save=${(g) => void this.saveScenario(g.detail.name)}
        @delete=${(g) => this.deleteScenario(g.detail.name)}></yaac-scenario-dialog>`;
    if (e.kind === "plan")
      return y`<yaac-plan-dialog .plan=${t.model.plan} .groups=${[...new Set(this.plans.map((g) => g.group ?? "").filter(Boolean))]} ?saved=${this.plans.some((g) => g.id === t.model.plan.id)}
        @close=${() => this.closeDialog()}
        @apply=${(g) => {
        const { sheetsOn: v, ...x } = g.detail;
        t.setPlanSettings(x), t.setSheetsOn(v), this.closeDialog();
      }}></yaac-plan-dialog>`;
    if (e.kind === "areaType") {
      const g = t.model.block(e.frame), v = ((g == null ? void 0 : g.comment) ?? "").split(/\r?\n/)[0].trim();
      return y`<yaac-type-dialog mode="area" .typeName=${v} .taken=${this.blockTypes.map((x) => x.id)}
        .problems=${(x) => Kr(t.model, e.frame, x).problems}
        @close=${() => this.closeDialog()}
        @apply=${(x) => this.saveAreaAsType(e.frame, x.detail)}></yaac-type-dialog>`;
    }
    if (e.kind === "typeSettings") {
      const g = this.blockTypes.find((v) => v.id === e.id);
      return g ? y`<yaac-type-dialog mode="edit" .typeId=${g.id} .typeName=${g.name} .desc=${g.desc ?? ""}
        .usedBy=${[...(((h = g.used_by) == null ? void 0 : h.plans) ?? []).map((v) => this.planName(v)), ...((p = g.used_by) == null ? void 0 : p.types) ?? []]}
        @close=${() => this.closeDialog()}
        @apply=${(v) => this.setTypeMeta(g.id, v.detail)}></yaac-type-dialog>` : "";
    }
    const n = t.model.block(e.id), i = n && Q(t.model.catalog, n);
    if (!n || !i) return "";
    const o = new Set(t.model.plan.wires.filter((g) => g.to[0] === n.id).map((g) => g.to[1])), a = {};
    if (this.live)
      for (const g of t.model.plan.wires.filter((v) => v.to[0] === n.id)) {
        const v = this.live.value(g.from[0], g.from[1]);
        typeof v == "number" && (a[g.to[1]] = v);
      }
    return y`<yaac-block-dialog .block=${n} .refNames=${Qh(t.refs)} .entry=${i} .wired=${o} .states=${((d = this.hass) == null ? void 0 : d.states) ?? {}} .baseUrl=${((m = (u = this.hass) == null ? void 0 : u.hassUrl) == null ? void 0 : m.call(u, "")) ?? ""} .liveInputs=${a} .site=${ty(this.hass)} .cfgSchema=${i.cfg ? (f = (b = t.model.catalog.get("CFG")) == null ? void 0 : b.schemas) == null ? void 0 : f[i.cfg] : void 0}
      .codePolicy=${this.codePolicy} .codeCheck=${(g) => this.api.codeCheck(g)}
      .idError=${this.live ? void 0 : (g) => pc(t.model, n.id, g)}
      ?typeActions=${!this.live}
      @save-type=${() => this.dialog = { kind: "areaType", frame: n.id }}
      @edit-type=${() => {
      this.closeDialog(), this.openType(n.type.slice(sn.length));
    }}
      @close=${() => this.closeDialog()}
      @apply=${(g) => {
      var $;
      const v = String(n.params.name ?? ""), x = String((($ = g.detail.params) == null ? void 0 : $.name) ?? v), w = x !== v ? Jh(t.refs, t.model.plan, n.id, v) : [];
      if (w.length) {
        this.dialog = { kind: "refRename", id: n.id, patch: g.detail, from: v, to: x, links: w };
        return;
      }
      const S = t.updateBlock(n.id, g.detail, [], g.detail.portMap);
      this.closeDialog(), S && this.live && this.tuneBlock(n.id);
    }}></yaac-block-dialog>`;
  }
  /** Left navigator: Gruppe > Plan > Blätter. */
  renderNav(t = !1) {
    const e = this.editor, n = e == null ? void 0 : e.model.plan.id, i = [...this.plans];
    if (e && !this.typeEdit && !i.some((c) => c.id === n) && i.push({ id: n, name: `${e.model.plan.name} (${l("new")})`, group: e.model.plan.group, enabled: !1, rev: 0, status: "new", error: null, warnings: [] }), !this.navOpen && !t)
      return y`<nav class="nav closed"><button class="navbtn" title=${l("Show navigator")} @click=${() => this.toggleNav()}>»</button>
        <span class="navlabel">${l("Plans")}</span></nav>`;
    const o = !!this.live, a = i.find((c) => c.id === this.dragPlan), r = (c) => ({
      kind: "plan",
      plan: c,
      current: c.id === n,
      saved: this.plans.some((h) => h.id === c.id),
      online: o
    });
    return y`<nav class="nav ${t ? "drawer" : ""}" @contextmenu=${(c) => this.openNavMenu(c, { kind: "empty" })}
        @click=${t ? this.drawerClick : null}>
      <div class="navhead"><span>${l("Plans")}</span>${t ? y`<button class="navbtn" title=${l("Close")} @click=${() => this.navDrawer = !1}>✕</button>` : y`<button class="navbtn" title=${l("Collapse navigator")} @click=${() => this.toggleNav()}>«</button>`}</div>
      <div class="navtree" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp} @pointercancel=${this.navUp}
        @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${qh(i).map(
      (c) => {
        var h;
        return y`<details open class=${this.dropGroup === c.group ? "drop" : ""}
            @dragover=${(p) => {
          !a || ul(a, c.group) === null || (p.preventDefault(), p.dataTransfer.dropEffect = "move", this.dropGroup = c.group);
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
          const d = p.id === n, u = d ? e.sheets : ue(p), m = (d ? e.model.plan.name : p.name) || p.id, b = ((f = this.renaming) == null ? void 0 : f.kind) === "plan" && this.renaming.key === p.id;
          return y`<div class="plan ${d ? "on" : ""} ${this.dragPlan === p.id ? "dragging" : ""}" title=${ei(p) || l(po[p.status] ?? p.status)}
                draggable=${b || t ? "false" : "true"}
                @dragstart=${(g) => {
            g.dataTransfer.setData("application/x-yaac-plan", p.id), g.dataTransfer.effectAllowed = "move", this.navCtx = null, this.dragPlan = p.id;
          }}
                @dragend=${() => this.dragPlan = this.dropGroup = ""}
                @click=${() => !d && !b && this.open(p.id)}
                @dblclick=${() => this.renaming = { kind: "plan", key: p.id }}
                @contextmenu=${(g) => this.openNavMenu(g, r(p))}>
                <span class="led ${p.status}"></span>${b ? this.renameInput(m, (g) => this.renamePlan(p.id, g)) : m}</div>
              ${u.length > 1 || d ? u.map(
            (g) => y`<div class="sheet ${d && e.sheet === g.id ? "on" : ""} ${Ee(g) ? "" : "off"}"
                      title=${Ee(g) ? g.name : `${g.name}: ${l("switched off, stopped")}`}
                      @contextmenu=${(v) => this.openNavMenu(v, d ? this.sheetTarget(e, g) : r(p))}
                      @click=${() => this.gotoSheet(p.id, g.id)}>${g.name}${Ee(g) ? "" : y`<span class="offb">${l("off")}</span>`}</div>`
          ) : ""}`;
        })}</details>`;
      }
    )}
      ${this.blockTypes.length ? y`<details open class="types">
            <summary>${l("My blocks")}</summary>
            ${this.blockTypes.map((c) => {
      var d, u;
      const h = ((d = this.typeEdit) == null ? void 0 : d.id) === c.id, p = ((u = c.used_by) == null ? void 0 : u.plans.length) ?? 0;
      return y`<div class="plan ${h ? "on" : ""}" title=${`${c.desc || c.id}
${p === 1 ? l("Used by 1 plan") : l("Used by {n} plans", { n: p })}`}
                @click=${() => !h && this.openType(c.id)}
                @contextmenu=${(m) => this.openNavMenu(m, { kind: "type", type: c, current: h })}>
                <span class="led type"></span>${c.name || c.id}</div>`;
    })}</details>` : ""}
      ${this.deleted.length ? y`<details class="deleted">
            <summary>${l("Deleted plans")} (${this.deleted.length})</summary>
            ${this.deleted.map(
      (c) => y`<div class="plan del" title=${`${l("Revision {rev}, deleted {time}", { rev: c.rev, time: Mi(c.archived) })}${c.by ? ` (${c.by})` : ""}
${l("Click to restore")}`}
                @click=${() => this.restoreDeleted(c)}><span class="led"></span>${c.name}</div>`
    )}</details>` : ""}
      ${a ? y`<div class="newgroup ${this.dropGroup === vs ? "drop" : ""}"
            @dragover=${(c) => {
      c.preventDefault(), this.dropGroup = vs;
    }}
            @dragleave=${() => this.dropGroup === vs && (this.dropGroup = "")}
            @drop=${(c) => {
      c.preventDefault(), this.dropOnGroup(vs);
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
    const n = fl(e).length * 32 + 12, i = Math.max(4, Math.min(t.clientX, window.innerWidth - 204)), o = t.clientY + n > this.viewBottom() - 8 ? Math.max(8, t.clientY - n) : t.clientY;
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
        ${fl(t.target).map(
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
        const p = c.removeSheet(h);
        p && this.notify(p, "error");
      }
      this.requestUpdate();
      return;
    }
    if (e.kind !== "plan") {
      t === "new" ? this.newPlan(e.kind === "group" ? ci(e.group) : "") : t === "import" ? this.importFile() : t === "rename-group" && e.kind === "group" && (this.renaming = { kind: "group", key: e.group });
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
          return this.loadUnsaved(ll(await o(), this.plans.map((c) => c.id)), l("Copy created – save to create it"));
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
    const n = Kg(this.plans, t, e), i = this.editor;
    try {
      for (const o of n) await this.setMeta(o, { group: ci(e) });
      i && !this.plans.some((o) => o.id === i.model.plan.id) && Ei(i.model.plan) === t && i.setPlanSettings({ group: ci(e) }), await this.refresh();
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
    if (t === vs) {
      const r = (a = prompt(l("Name of the new group"))) == null ? void 0 : a.trim();
      if (!r) return;
      t = r;
    }
    const i = ul(n, t);
    if (i !== null)
      try {
        await this.setMeta(e, { group: i }), await this.refresh(), this.notify(l("“{name}” moved to {group}", { name: n.name || e, group: l(i || _e) }));
      } catch (r) {
        this.fail(r);
      }
  }
  /** HA log entries naming entities of the open plan (all sheets). */
  get logHits() {
    const t = this.editor;
    return t ? Bg(this.haLog, t.model.plan.blocks) : [];
  }
  /**
   * Console button at the top right of the canvas: a warning sign while the HA log has unread
   * entries about this plan's entities. The console has two tabs: the YAAC event log (live) and
   * the HA log entries of this plan.
   */
  renderLog() {
    const t = this.editor;
    if (!t) return "";
    const e = this.logHits, n = t.model.plan.id, i = this.logSeen[n] ?? 0, o = Rg(e, i), a = Dg(o ? e.filter((h) => h.entry.timestamp > i) : e), r = o ? a === "ERROR" || a === "CRITICAL" ? "error" : "warning" : "seen", c = this.logTab;
    return y`<button class="logbtn ${r}" title=${l("Event log and Home Assistant log")} @click=${() => this.toggleConsole()}>
        ${lt(o ? "warning" : "list")}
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
    const t = this.evFilter, e = this.tail.entries, { plans: n, entities: i } = Hg(e), o = new Map(this.plans.map((d) => [d.id, d.name || d.id])), a = (d) => o.get(d) ?? d, r = jg(e, t), c = 300, h = (d) => this.evFilter = { ...t, ...d }, p = (d) => d.target.value;
    return y`<div class="evfilter">
        <select title=${l("Plan")} @change=${(d) => h({ plan: p(d) })}>
          <option value="" ?selected=${!t.plan}>${l("All plans")}</option>
          ${n.map((d) => y`<option value=${d} ?selected=${t.plan === d}>${a(d)}</option>`)}
        </select>
        <select title=${l("Entity")} @change=${(d) => h({ entity: p(d) })}>
          <option value="" ?selected=${!t.entity}>${l("All entities")}</option>
          ${i.map((d) => y`<option value=${d} ?selected=${t.entity === d}>${d}</option>`)}
        </select>
        <select title=${l("Kind")} @change=${(d) => h({ kinds: p(d) ? [p(d)] : [] })}>
          <option value="" ?selected=${!t.kinds.length}>${l("All kinds")}</option>
          ${Ig.map((d) => y`<option value=${d} ?selected=${t.kinds[0] === d}>${hl(d)}</option>`)}
        </select>
      </div>
      ${r.slice(0, c).map((d) => this.renderEvent(d, a))}
      ${r.length > c ? y`<div class="hint">${l("{n} older entries – narrow the filter to see them.", { n: r.length - c })}</div>` : ""}
      <div class="hint">${e.length ? l("What YAAC wrote and changed, and why (newest first). Click an entry to open the plan at the block.") : l("No entries yet. YAAC records its writes, manual mode, force and plan changes here.")}</div>`;
  }
  renderEvent(t, e) {
    const n = Fg(t), i = pl(t);
    return y`<div class="logitem ${n}" title=${i != null && i.block ? l("Click to open the plan and select the block") : ""}
        @click=${() => void this.showEvent(t)}>
        <div class="meta"><span class="lvl ${n}">${hl(t.kind)}</span><span>${this.when(t.ts)}</span>
          ${t.plan ? y`<span>${e(t.plan)}</span>` : ""}</div>
        <div class="msg">${Vg(t)}${t.trigger ? y`<span class="trg"> ← ${Wg(t.trigger)}</span>` : ""}</div></div>`;
  }
  renderHaLog(t, e) {
    const n = (i) => {
      const o = [];
      let a = Jc(i.entry).trim();
      for (; ; ) {
        let r = -1, c = "";
        for (const h of i.entities) {
          const p = a.indexOf(h);
          p >= 0 && (r < 0 || p < r) && ([r, c] = [p, h]);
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
    const e = pl(t);
    if (!e || !this.plans.some((r) => r.id === e.plan)) return;
    ((o = this.editor) == null ? void 0 : o.model.plan.id) !== e.plan && await this.open(e.plan);
    const n = this.editor, i = e.block && (n == null ? void 0 : n.model.plan.id) === e.plan ? n.model.block(e.block) : void 0;
    !n || !i || (n.setSheet(se(n.model.plan, i)), n.selection.set([i.id]), (a = this.canvas) == null || a.focus());
  }
  markLogSeen(t, e) {
    this.logSeen = { ...this.logSeen, [t]: Math.max(...e.map((n) => n.entry.timestamp)) }, localStorage.setItem("yaac-logseen", JSON.stringify(this.logSeen));
  }
  /** Select the blocks a log entry is about (switching to the sheet of the first one). */
  showLogBlocks(t) {
    var o;
    const e = this.editor, n = e && t.blocks.length ? e.model.block(t.blocks[0]) : void 0;
    if (!e || !n) return;
    const i = se(e.model.plan, n);
    e.setSheet(i), e.selection.set(t.blocks.filter((a) => {
      const r = e.model.block(a);
      return !!r && se(e.model.plan, r) === i;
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
    for (const a of t.model.plan.blocks) n.set(se(t.model.plan, a), (n.get(se(t.model.plan, a)) ?? 0) + 1);
    const i = !e && !this.starting, o = t === this.editor;
    return y`<div class="tabs" @pointerdown=${this.navDown} @pointermove=${this.navMove} @pointerup=${this.navUp}
        @pointercancel=${this.navUp} @click=${this.navClick} @contextmenu=${this.navNativeMenu}>
      ${t.sheets.map((a, r) => {
      const c = Wh(t.model.plan, a.id, t.sheet === a.id, i), h = i ? l("Click: show · double-click: rename · right-click: menu") : a.name;
      return y`<div class="tab ${t.sheet === a.id ? "on" : ""} ${this.dropSheet === a.id ? "drop" : ""} ${Ee(a) ? "" : "off"}"
          title=${Ee(a) ? h : `${h}
${l("Switched off: the blocks do not run")}`}
          @click=${() => {
        t.setSheet(a.id), this.fitSoon();
      }}
          @contextmenu=${(p) => o && this.openNavMenu(p, this.sheetTarget(t, a))}
          @dblclick=${() => i && this.renameSheet(t, a.id)}>
          ${a.name}${Ee(a) ? "" : y`<span class="offb">${l("off")}</span>`}<span class="n">${n.get(a.id) ?? 0}</span>
          ${c.move ? y`<span class="tb" title=${l("Move left")} @click=${(p) => this.sheetOp(p, () => r > 0 && t.moveSheet(a.id, -1))}>‹</span>
                <span class="tb" title=${l("Move right")} @click=${(p) => this.sheetOp(p, () => t.moveSheet(a.id, 1))}>›</span>` : ""}
          ${c.remove ? y`<span class="tb del" title=${l("Delete empty sheet")} @click=${(p) => this.sheetOp(p, () => {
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
      const c = r && t.moveSelectionToSheet(r);
      c && this.notify(c, "error"), this.requestUpdate();
    }}>
            <option value="">${l("Move selection to …")}</option>
            ${t.sheets.filter((a) => a.id !== t.sheet).map((a) => y`<option value=${a.id}>${a.name}</option>`)}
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
      empty: !n.blocks.some((i) => se(n, i) === e.id),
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
    return !e || Ee(e) ? "" : y`<div class="crumbs sheetoff" role="status">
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
    if (!(t instanceof Wn)) return this.notify(String(t), "error");
    const e = t.code === "conflict" ? l("Conflict: the plan was changed elsewhere – please reload") : t.errors.length && t.message !== t.errors.join("; ") ? `${qt(t.message)}: ${t.errors.map(qt).join("; ")}` : t.errors.length === 1 ? qt(t.errors[0]) : qt(t.message);
    this.notify(e, "error");
  }
  render() {
    var m, b, f, g, v, x, w, S;
    const t = this.editor, e = t == null ? void 0 : t.model.plan.id, n = this.plans.find(($) => $.id === e), i = (n == null ? void 0 : n.status) ?? "new", o = !!this.live || !!this.backtest || !!this.revView, a = ((m = this.live) == null ? void 0 : m.forces.size) ?? 0, r = [...(((b = this.live) == null ? void 0 : b.forces) ?? /* @__PURE__ */ new Map()).entries()].map(([$, B]) => `${$} = ${B}`).join(`
`), c = this.themeMode === "auto" ? "auto" : this.themeMode === "dark" ? "moon" : "sun", h = this.layout.size === "phone", p = this.layout.size !== "full", d = this.layout.drawers, u = y`<button class="primary" title=${l("Save (Ctrl+S)")} ?disabled=${!t || !!this.revView} @click=${() => this.save()}>
          ${lt("save")}<span class="label">${l("Save")}</span>${t != null && t.history.dirty ? y`<span class="dirty"></span>` : ""}
        </button>`;
    return y`
      <div class="toolbar">
        ${this.renderMenuButton()}
        ${d ? y`<button class="navtoggle ${this.navDrawer ? "on" : ""}" title=${l("Plans")} @click=${() => {
      this.libDrawer = !1, this.navDrawer = !this.navDrawer;
    }}>${lt("list", 20)}</button>` : ""}
        <div class="brand"><span class="logo">${lt("logo", 18)}</span><span>YAAC<span class="version">${Yg}</span></span></div>
        <div class="select">
          <select title=${l("Choose plan")} @change=${($) => this.open($.target.value)}>
            ${this.plans.map(
      ($) => y`<option value=${$.id} ?selected=${$.id === e}>${($.id === e ? t.model.plan.name : $.name) || $.id}</option>`
    )}
            ${t && !n ? y`<option selected value="">${this.typeEdit ? `${l("Block type")}: ${t.model.plan.name}` : `${t.model.plan.name} (${l("new")})`}</option>` : ""}
          </select>
        </div>
        ${p ? y`<button class="more ${this.toolMenu ? "on" : ""}" title=${l("More")} @click=${($) => this.openToolMenu($)}>${lt("more", 20)}</button>` : y`<div class="group">
          <button title=${l("New plan")} ?disabled=${o} @click=${() => this.newPlan()}>${lt("file")}<span class="label">${l("New")}</span></button>
          <button title=${l("Duplicate")} ?disabled=${!t || o || !!this.typeEdit} @click=${() => this.duplicate()}>${lt("copy")}</button>
          <button title=${l("Export as JSON")} ?disabled=${!t || !!this.typeEdit} @click=${() => this.exportCurrent()}>${lt("download")}</button>
          <button title=${l("Import JSON")} ?disabled=${o} @click=${() => this.importFile()}>${lt("upload")}</button>
          <button title=${this.typeEdit ? l("Delete block type") : l("Delete plan")} ?disabled=${!t || o}
            @click=${() => this.typeEdit ? this.deleteType(this.typeEdit.id) : this.deleteCurrent()}>${lt("trash")}</button>
          <button title=${this.typeEdit ? l("Block type settings") : l("Plan settings")} ?disabled=${!t || o}
            @click=${() => this.dialog = this.typeEdit ? { kind: "typeSettings", id: this.typeEdit.id } : { kind: "plan" }}>${lt("gear")}</button>
          <button title=${l("Versions")} ?disabled=${!n || !!this.typeEdit} @click=${() => this.dialog = { kind: "history" }}>${lt("history")}</button>
        </div>
        <div class="group">
          <button title=${l("Undo (Ctrl+Z)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canUndoMove) : !(t != null && t.history.canUndo)}
            @click=${() => this.undoRedo(!1)}>${lt("undo")}</button>
          <button title=${l("Redo (Ctrl+Y)")} ?disabled=${o ? !this.movable || !(t != null && t.history.canRedoMove) : !(t != null && t.history.canRedo)}
            @click=${() => this.undoRedo(!0)}>${lt("redo")}</button>
          <button title=${l("Properties (double-click, Enter)")} ?disabled=${o || !(t != null && t.singleBlock)}
            @click=${() => this.editBlock((t == null ? void 0 : t.singleBlock) ?? null)}>${lt("sliders")}</button>
          <button title=${l("Arrange (A): selection or whole sheet; click again = next variant")} ?disabled=${o || !t}
            @click=${() => this.arrange()}>${lt("layout")}<span class="label">${l("Arrange")}</span></button>
          <button title=${l("Save selection as snippet")} ?disabled=${o || !(t != null && t.selection.size)}
            @click=${() => this.saveSnippet()}>${lt("snippet")}</button>
          <button title=${l("Delete selection (Del)")} ?disabled=${o || !(t != null && t.selection.size)} @click=${() => t == null ? void 0 : t.deleteSelection()}>
            ${lt("trash")}
          </button>
        </div>`}
        ${h ? y`${u}<span class="break"></span>` : ""}
        <div class="mode">
          <button class=${o ? "" : "on"} title=${l("Edit")} ?disabled=${!t} @click=${() => {
      this.closeRevision(), this.stopLive();
    }}>
            ${lt("edit")}<span class="label">Edit</span></button>
          <button class="${this.backtest ? "on backtest" : ""}" ?disabled=${!t || !!this.typeEdit}
            title=${l("Backtest: run the plan on the history of its inputs (nothing is written); click ports to chart them")}
            @click=${() => this.backtest ? void 0 : this.goBacktest()}>${lt("chart")}<span class="label">${l("Backtest")}</span></button>
          <button class="${this.sim ? "on sim" : ""}" ?disabled=${!t || !!this.typeEdit || this.simStarting}
            title=${l("Simulation: run the plan in a sandbox from the current states or from a point of the history (chosen in the simulation bar), set inputs by hand, play fast (nothing is written)")}
            @click=${() => this.goSim()}>${lt("flask")}<span class="label">${this.simStarting ? l("Starting…") : l("Simulation")}</span><span class="beta" title=${l("Beta: still being tested, may change")}>${l("BETA")}</span></button>
          <button class="${this.live && !this.sim ? "on online" : ""}" ?disabled=${!t || !n}
            title=${n ? l("Online: live values, click an output to force it, drag blocks to move them") : this.typeEdit ? l("A block type runs inside the plans that use it") : l("Save the plan first")}
            @click=${() => this.goOnline()}>${lt("play")}<span class="label">Online</span></button>
        </div>
        ${n && !this.typeEdit ? y`<button title=${n.enabled ? l("Stop plan") : l("Start plan")} @click=${() => this.toggleEnabled()}>
              ${n.enabled ? l("Stop") : l("Start")}</button>` : ""}
        <span class="spacer"></span>
        ${a ? y`<span class="chip forces" title="${r}\n${l("Click: release all")}" @click=${() => this.releaseAll()}>
              F ${a === 1 ? l("1 force active") : l("{n} forces active", { n: a })}</span>` : ""}
        ${t ? y`${this.typeEdit ? y`<span class="chip" title=${this.typeEdit.desc ?? ""}>${l("Block type")} · ${(((f = this.typeEdit.used_by) == null ? void 0 : f.plans.length) ?? 0) === 1 ? l("used by 1 plan") : l("used by {n} plans", { n: ((g = this.typeEdit.used_by) == null ? void 0 : g.plans.length) ?? 0 })}</span>` : y`<span class="chip status ${i}" title=${ei(n)}
                    @click=${() => h && this.notify(`${l(po[i] ?? i)}${ei(n) ? ` – ${ei(n)}` : ""}`)}><span class="led"></span><span class="txt">${l(po[i] ?? i)}</span></span>`}
              ${o && ((v = this.live) != null && v.load) ? y`<span class="chip count" title=${xu(this.live.load)}>${bu(this.live.load)}</span>` : ""}
              ${this.codePolicy && !this.codePolicy.code && ar(t.model.plan.blocks).length ? y`<span class="chip warn" title=${l("Python code blocks are off in the integration options: plans with this block can be saved but not started.")}>${l("Python off")}</span>` : ""}
              <span class="chip count">${l("{n} blocks", { n: t.model.plan.blocks.length })}</span>` : ""}
        ${this.lockable && !this.backtest && !this.revView ? y`<button class="lock ${this.locked ? "on" : ""}" title=${this.locked ? l("Unlock editing") : l("Lock editing (view only)")}
              @click=${() => this.toggleLock()}>${lt(this.locked ? "lock" : "unlock", 20)}</button>` : ""}
        ${d && !o ? y`<button class="libtoggle ${this.libDrawer ? "on" : ""}" title=${l("Blocks")} @click=${() => {
      this.navDrawer = !1, this.libDrawer = !this.libDrawer;
    }}>${lt("blocks", 20)}</button>` : ""}
        ${p ? "" : y`<button title=${l(ml[this.themeMode])} @click=${() => this.toggleTheme()}>${lt(c)}</button>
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
        ${o || d && !this.libDrawer ? "" : y`<yaac-library class=${d ? "drawer" : ""} .drawer=${d} .catalog=${this.catalog} .snippets=${this.snippets}
          @yaac-drawer-close=${() => this.libDrawer = !1}
          @yaac-block-insert=${($) => {
      var B;
      this.libDrawer = !1, (B = this.canvas) == null || B.insertAtCenter($.detail.type);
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
            .locked=${this.lockable && this.locked && !o} .sim=${!!this.sim} .movable=${this.movable} .fed=${((S = this.drill.at(-1)) == null ? void 0 : S.fed) ?? ey}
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
$a.styles = [
  Zg,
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
let tt = $a;
it([
  W({ attribute: !1 })
], tt.prototype, "hass");
it([
  W({ type: Boolean, reflect: !0 })
], tt.prototype, "narrow");
it([
  W({ attribute: !1 })
], tt.prototype, "api");
it([
  R()
], tt.prototype, "catalog");
it([
  R()
], tt.prototype, "codePolicy");
it([
  R()
], tt.prototype, "plans");
it([
  R()
], tt.prototype, "editor");
it([
  R()
], tt.prototype, "message");
it([
  R()
], tt.prototype, "messageKind");
it([
  R()
], tt.prototype, "dialog");
it([
  R()
], tt.prototype, "revView");
it([
  R()
], tt.prototype, "deleted");
it([
  W({ attribute: !1 })
], tt.prototype, "themeMode");
it([
  R()
], tt.prototype, "live");
it([
  R()
], tt.prototype, "liveVersion");
it([
  R()
], tt.prototype, "backtest");
it([
  R()
], tt.prototype, "sim");
it([
  R()
], tt.prototype, "simStart");
it([
  R()
], tt.prototype, "starting");
it([
  R()
], tt.prototype, "btLimit");
it([
  R()
], tt.prototype, "btScenario");
it([
  R()
], tt.prototype, "navOpen");
it([
  R()
], tt.prototype, "layout");
it([
  R()
], tt.prototype, "navDrawer");
it([
  R()
], tt.prototype, "libDrawer");
it([
  R()
], tt.prototype, "toolMenu");
it([
  R()
], tt.prototype, "locked");
it([
  R()
], tt.prototype, "dropSheet");
it([
  R()
], tt.prototype, "navCtx");
it([
  R()
], tt.prototype, "refCtx");
it([
  R()
], tt.prototype, "renaming");
it([
  R()
], tt.prototype, "dragPlan");
it([
  R()
], tt.prototype, "haLog");
it([
  R()
], tt.prototype, "logOpen");
it([
  R()
], tt.prototype, "logTab");
it([
  R()
], tt.prototype, "evFilter");
it([
  R()
], tt.prototype, "evVersion");
it([
  R()
], tt.prototype, "logSeen");
it([
  R()
], tt.prototype, "dropGroup");
it([
  R()
], tt.prototype, "snippets");
it([
  R()
], tt.prototype, "typeEdit");
it([
  R()
], tt.prototype, "drill");
it([
  Ih("yaac-canvas")
], tt.prototype, "canvas");
zt("yaac-panel", tt);
export {
  tt as YaacPanel
};
