import { afterEach, describe, expect, it } from "vitest";
import { setLang } from "../src/i18n";
import {
  FEATURES,
  NO_FILTER,
  centralDomain,
  buildRows,
  coverage,
  diffTargets,
  featureLabel,
  filterRows,
  groupsOf,
  invertRows,
  keyOf,
  linkActive,
  centralJumpTarget,
  linkLines,
  parseTargets,
  removeMissing,
  setRows,
  sortRows,
  targetsText,
  toggleRow,
  type CentralCandidate,
  type CentralLink,
} from "../src/model/central";

const cand = (over: Partial<CentralCandidate>): CentralCandidate => ({
  plan: "p1",
  plan_name: "Living room",
  group: "Ground floor",
  sheet: "s1",
  sheet_name: "Blinds",
  block: "b1",
  type: "BLINDS",
  name: "Window south",
  room: "Living",
  features: ["move", "position", "auto", "shade_now", "shade_off", "lock", "wind"],
  state: "ok",
  also_in: [],
  ...over,
});

const CANDS = [
  cand({}),
  cand({ plan: "p2", plan_name: "Kitchen", group: "Ground floor", block: "b2", name: "Kitchen window", room: "" }),
  cand({ plan: "p3", plan_name: "Bedroom", group: "Upper floor", block: "b3", name: "Bed window", room: "Bedroom", state: "off", features: ["move", "lock"] }),
  cand({ plan: "p4", plan_name: "Bath", group: "Upper floor", block: "b4", name: "Bath window", room: "Bath", also_in: [{ plan: "c", block: "z", name: "South" }] }),
];

afterEach(() => setLang("en"));

describe("targets text", () => {
  it("parses a list, drops invalid entries and doubles", () => {
    const t = parseTargets('[{"plan":"a","block":"b"},{"plan":"a","block":"b"},{"plan":"a"},5,{"plan":"c","block":"d"}]');
    expect(t).toEqual([{ plan: "a", block: "b" }, { plan: "c", block: "d" }]);
    expect(parseTargets("")).toEqual([]);
    expect(parseTargets("{}")).toBeNull();
    expect(parseTargets("[")).toBeNull();
  });

  it("writes the list back as JSON", () => {
    expect(targetsText([{ plan: "a", block: "b" }])).toBe('[{"plan":"a","block":"b"}]');
  });
});

describe("rows", () => {
  it("adds a missing row for a stored link without a block", () => {
    const rows = buildRows(CANDS, [{ plan: "p1", block: "b1" }, { plan: "gone", block: "x" }]);
    expect(rows).toHaveLength(5);
    const gone = rows.find((r) => r.missing)!;
    expect(gone.key).toBe("gone/x");
    expect(gone.state).toBe("missing");
  });

  it("sorts missing rows first, then by the column", () => {
    const rows = buildRows(CANDS, [{ plan: "gone", block: "x" }]);
    expect(sortRows(rows, "name").map((r) => r.name)).toEqual(["x", "Bath window", "Bed window", "Kitchen window", "Window south"]);
    expect(sortRows(rows, "name", true).map((r) => r.name)[0]).toBe("x");
    expect(sortRows(rows, "room").filter((r) => !r.missing).map((r) => r.block)).toEqual(["b4", "b3", "b2", "b1"]);
  });
});

describe("filter", () => {
  const rows = buildRows(CANDS, [{ plan: "gone", block: "x" }]);
  const names = (f: Partial<typeof NO_FILTER>) => filterRows(rows, { ...NO_FILTER, ...f }).filter((r) => !r.missing).map((r) => r.block);

  it("matches words in name, room, plan and sheet; the room falls back to the plan", () => {
    expect(names({ text: "kitchen" })).toEqual(["b2"]);
    expect(names({ text: "living window" })).toEqual(["b1"]);
    expect(names({ text: "blinds" })).toEqual(["b1", "b2", "b3", "b4"]);
  });

  it("filters by group, feature, free and running", () => {
    expect(names({ group: "Upper floor" })).toEqual(["b3", "b4"]);
    expect(names({ feature: "wind" })).toEqual(["b1", "b2", "b4"]);
    expect(names({ onlyFree: true })).toEqual(["b1", "b2", "b3"]);
    expect(names({ onlyRunning: true })).toEqual(["b1", "b2", "b4"]);
  });

  it("always shows missing links", () => {
    expect(filterRows(rows, { ...NO_FILTER, text: "zzz" }).map((r) => r.key)).toEqual(["gone/x"]);
  });

  it("lists the groups", () => {
    expect(groupsOf(rows)).toEqual(["Ground floor", "Upper floor"]);
  });
});

describe("selection", () => {
  const rows = buildRows(CANDS, [{ plan: "gone", block: "x" }]);

  it("toggles one row", () => {
    const r = rows[0];
    const on = toggleRow([], r);
    expect(on).toEqual([{ plan: r.plan, block: r.block }]);
    expect(toggleRow(on, r)).toEqual([]);
  });

  it("selects and clears the visible rows only", () => {
    const vis = filterRows(rows, { ...NO_FILTER, group: "Upper floor" });
    const sel = setRows([{ plan: "p1", block: "b1" }], vis, true);
    expect(sel.map(keyOf).sort()).toEqual(["p1/b1", "p3/b3", "p4/b4"]);
    expect(setRows(sel, vis, false).map(keyOf)).toEqual(["p1/b1"]);
  });

  it("inverts the visible rows and keeps hidden ones", () => {
    const vis = filterRows(rows, { ...NO_FILTER, group: "Upper floor" });
    const sel = invertRows([{ plan: "p1", block: "b1" }, { plan: "p3", block: "b3" }], vis);
    expect(sel.map(keyOf).sort()).toEqual(["p1/b1", "p4/b4"]);
  });

  it("removes links to missing blocks only", () => {
    const sel = [{ plan: "p1", block: "b1" }, { plan: "gone", block: "x" }];
    expect(removeMissing(sel, rows)).toEqual([{ plan: "p1", block: "b1" }]);
  });

  it("diffs old and new targets", () => {
    const d = diffTargets([{ plan: "a", block: "1" }, { plan: "a", block: "2" }], [{ plan: "a", block: "2" }, { plan: "b", block: "3" }]);
    expect(d.added).toEqual([{ plan: "b", block: "3" }]);
    expect(d.removed).toEqual([{ plan: "a", block: "1" }]);
  });
});

describe("coverage", () => {
  it("counts the selected targets that support each function (missing ones do not count)", () => {
    const rows = buildRows(CANDS, [{ plan: "gone", block: "x" }]);
    const sel = new Set(["p1/b1", "p3/b3", "gone/x"]);
    const cov = coverage(rows, sel, ["move", "wind", "lock"]);
    expect(cov).toEqual([
      { feature: "move", have: 2, total: 2 },
      { feature: "wind", have: 1, total: 2 },
      { feature: "lock", have: 2, total: 2 },
    ]);
  });
});

describe("central symbol", () => {
  const link = (over: Partial<CentralLink>): CentralLink => ({ plan: "c", block: "z", sheet: "s1", name: "House", running: true, states: {}, ...over });

  it("lists the central blocks with their active states", () => {
    expect(linkLines([link({ states: { lock: true, wind: false } }), link({ name: "South", running: false })])).toEqual([
      "House: Lock",
      "South: not running",
    ]);
    expect(linkLines([link({})])).toEqual(["House: no state active"]);
  });

  it("is active while a running central block has a state on", () => {
    expect(linkActive([link({ states: { lock: true } })])).toBe(true);
    expect(linkActive([link({ running: false, states: { lock: true } })])).toBe(false);
    expect(linkActive([link({})])).toBe(false);
  });

  it("jumps to the running central block first, else the first one", () => {
    expect(centralJumpTarget([])).toBeNull();
    const a = link({ plan: "a", block: "x", running: false, name: "A" });
    const b = link({ plan: "b", block: "y", sheet: "s9", name: "B" });
    expect(centralJumpTarget([a, b])).toEqual({ plan: "b", block: "y", sheet: "s9", name: "B" });
    expect(centralJumpTarget([a])).toEqual({ plan: "a", block: "x", sheet: "s1", name: "A" });
  });

  it("translates the feature labels", () => {
    setLang("de");
    expect(featureLabel("lock")).toBe("Sperre");
    expect(featureLabel("unknown")).toBe("unknown");
  });
});

describe("heating domain", () => {
  afterEach(() => setLang("en"));

  it("has its own functions and labels", () => {
    expect(FEATURES.heating).toEqual(["offset", "force", "reset"]);
    expect(featureLabel("offset")).toBe("Central offset");
    expect(featureLabel("reset")).toBe("End manual pauses");
    setLang("de");
    expect(featureLabel("force")).toBe("Zentralmodus");
    expect(featureLabel("reset")).toBe("Handpausen beenden");
  });

  it("looks up the domain of the central block type, shading by default", () => {
    expect(centralDomain("heating")).toBe("heating");
    expect(centralDomain(undefined)).toBe("shading");
  });

  it("covers the features of the selected rooms", () => {
    const rows = buildRows(
      [
        cand({ plan: "a", block: "s", features: ["force", "offset"] }),
        cand({ plan: "a", block: "h", features: ["reset"] }),
      ],
      [],
    );
    expect(coverage(rows, new Set(rows.map((r) => r.key)), FEATURES.heating)).toEqual([
      { feature: "offset", have: 1, total: 2 },
      { feature: "force", have: 1, total: 2 },
      { feature: "reset", have: 1, total: 2 },
    ]);
  });

  it("names the heating states in the tooltip of the central symbol", () => {
    const link: CentralLink = { plan: "c", block: "z", sheet: "s", name: "Heat", running: true, states: { ofs: true, force: true } };
    expect(linkLines([link])).toEqual(["Heat: Central offset, Central mode"]);
    expect(linkActive([link])).toBe(true);
  });
});
