import { describe, expect, it } from "vitest";
import { DE } from "../src/i18n-de";
import { comboOptions } from "../src/model/combo";
import { dropTarget, filterPlanTree, foldText, groupRenameIds, navMenu, shownGroup, storedGroup, type NavTarget } from "../src/model/nav";
import type { PlanSummary } from "../src/model/types";

const plan = (id: string, group?: string, enabled = false): PlanSummary => ({
  id, name: id, group, enabled, rev: 1, status: "stopped", error: null, warnings: [],
});

describe("combo options", () => {
  const opts = ["Heizung", "Licht", "heizung", "", " Bad ", "Fußbodenheizung"];
  it("shows everything until the user types, without empties and duplicates", () => {
    expect(comboOptions(opts, "Licht", false)).toEqual(["Heizung", "Licht", "heizung", "Bad", "Fußbodenheizung"]);
  });
  it("filters case-insensitively, prefix matches first", () => {
    expect(comboOptions(opts, "hei", true)).toEqual(["Heizung", "heizung", "Fußbodenheizung"]);
    expect(comboOptions(opts, "xyz", true)).toEqual([]);
    expect(comboOptions(opts, "  ", true)).toHaveLength(5);
  });
});

describe("navigator", () => {
  it("maps the default group to an empty stored group", () => {
    expect(storedGroup("General")).toBe("");
    expect(storedGroup(" Bad ")).toBe("Bad");
    expect(shownGroup({ group: "" })).toBe("General");
    expect(shownGroup({})).toBe("General");
  });

  it("drop target: null when the group does not change", () => {
    expect(dropTarget(plan("a"), "General")).toBeNull();
    expect(dropTarget(plan("a", "Bad"), "Bad")).toBeNull();
    expect(dropTarget(plan("a"), "Bad")).toBe("Bad");
    expect(dropTarget(plan("a", "Bad"), "General")).toBe("");
  });

  it("group rename moves all plans of the group", () => {
    const plans = [plan("a", "Bad"), plan("b", "Bad"), plan("c"), plan("d", "Küche")];
    expect(groupRenameIds(plans, "Bad", "Badezimmer")).toEqual(["a", "b"]);
    expect(groupRenameIds(plans, "General", "Allgemein")).toEqual(["c"]);
    expect(groupRenameIds(plans, "Bad", "Bad")).toEqual([]);
    expect(groupRenameIds(plans, "Bad", " ")).toEqual([]);
  });

  it("context menu entries depend on the target", () => {
    const actions = (t: NavTarget) => navMenu(t).map((i) => i?.action ?? "-");
    const saved: NavTarget = { kind: "plan", plan: plan("a", "", true), current: false, saved: true, online: false };
    expect(actions(saved)).toEqual(["open", "rename", "settings", "versions", "-", "duplicate", "export", "disable", "-", "delete"]);
    const unsaved: NavTarget = { kind: "plan", plan: plan("n"), current: true, saved: false, online: false };
    expect(actions(unsaved)).toEqual(["open", "rename", "settings", "-", "duplicate", "export", "-", "delete"]);
    expect(navMenu(unsaved).find((i) => i?.action === "delete")!.label).toBe("Discard");
    const online: NavTarget = { ...saved, current: true, online: true };
    expect(navMenu(online).filter((i) => i?.disabled).map((i) => i!.action)).toEqual(["open", "settings", "delete"]);
    expect(actions({ kind: "group", group: "Bad" })).toEqual(["new", "rename-group"]);
    expect(navMenu({ kind: "group", group: "General" })[1]!.disabled).toBe(true);
    expect(actions({ kind: "empty" })).toEqual(["new", "import"]);
  });

  it("every menu label has a German translation", () => {
    const targets: NavTarget[] = [
      { kind: "plan", plan: plan("a", "", true), current: false, saved: true, online: false },
      { kind: "plan", plan: plan("a"), current: false, saved: true, online: false },
      { kind: "plan", plan: plan("a"), current: true, saved: false, online: false },
      { kind: "group", group: "Bad" },
      { kind: "empty" },
    ];
    for (const tg of targets) for (const i of navMenu(tg)) if (i) expect(DE, i.label).toHaveProperty([i.label]);
  });
});

describe("navigator filter", () => {
  const mk = (id: string, name: string, group: string): PlanSummary => ({ ...plan(id, group), name });
  const tree = [
    { group: "Haus", plans: [mk("a", "Küche", "Haus"), mk("b", "Bad", "Haus")] },
    { group: "Garten", plans: [mk("c", "Licht", "Garten")] },
  ];
  const sheets = (p: PlanSummary) => (p.id === "c" ? [{ id: "s1", name: "Terrasse" }, { id: "s2", name: "Weg" }] : [{ id: "main", name: "Main" }]);
  it("folds case and umlauts", () => {
    expect(foldText("Küche Straße")).toBe("kuche strasse");
  });
  it("empty query keeps everything", () => {
    expect(filterPlanTree(tree, "  ", sheets).tree).toBe(tree);
  });
  it("finds plans without umlaut, drops empty groups", () => {
    const r = filterPlanTree(tree, "kuche", sheets);
    expect(r.tree.map((g) => [g.group, g.plans.map((p) => p.id)])).toEqual([["Haus", ["a"]]]);
    expect(r.sheets.get("a")).toBeNull();
  });
  it("matches sheets and lists only those", () => {
    const r = filterPlanTree(tree, "TERR", sheets);
    expect(r.tree.map((g) => g.group)).toEqual(["Garten"]);
    expect([...r.sheets.get("c")!]).toEqual(["s1"]);
  });
  it("group name matches all its plans", () => {
    expect(filterPlanTree(tree, "garten", sheets).tree[0].plans.map((p) => p.id)).toEqual(["c"]);
    expect(filterPlanTree(tree, "haus", sheets).tree[0].plans).toHaveLength(2);
  });
  it("no hit gives empty tree", () => {
    expect(filterPlanTree(tree, "zzz", sheets).tree).toEqual([]);
  });
});

describe("navMenu enable entry", () => {
  it("a running plan offers Disable, a stopped one Enable", () => {
    const running = { ...plan("r"), status: "running" };
    const t = (p: PlanSummary): NavTarget => ({ kind: "plan", plan: p, current: false, saved: true, online: false });
    expect(navMenu(t(running)).some((i) => i?.action === "disable")).toBe(true);
    expect(navMenu(t(running)).some((i) => i?.action === "enable")).toBe(false);
    expect(navMenu(t(plan("s"))).some((i) => i?.action === "enable")).toBe(true);
  });
});
