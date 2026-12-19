import { afterEach, describe, expect, it } from "vitest";
import { setLang } from "../src/i18n";
import { deleteConfirm, ledLegend, lockLabel, restoreConfirm, sheetLabel } from "../src/model/panel-ux";

afterEach(() => setLang("en"));

describe("panel-ux", () => {
  it("localises only default sheet names", () => {
    expect(sheetLabel("Sheet 2")).toBe("Sheet 2");
    setLang("de");
    expect(sheetLabel("Sheet 2")).toBe("Blatt 2");
    expect(sheetLabel("Temperature")).toBe("Temperature");
    expect(sheetLabel("My Sheet 2")).toBe("My Sheet 2");
  });

  it("restore confirm names running state and the kept history", () => {
    const run = restoreConfirm(3, "Living", true);
    expect(run.body).toContain("running and switches");
    expect(run.body).toContain("stays in the history");
    expect(restoreConfirm(3, "Living", false).body).toContain("not running");
    setLang("de");
    expect(restoreConfirm(3, "Living", true).body).toContain("läuft");
  });

  it("delete confirm names running state and the deleted list", () => {
    expect(deleteConfirm("X", true).body).toContain("stops");
    expect(deleteConfirm("X", false).body).toContain("Deleted plans");
    setLang("de");
    expect(deleteConfirm("X", true).title).toContain("löschen");
  });

  it("has lock and legend texts in both languages", () => {
    expect(lockLabel(true)).toContain("locked");
    setLang("de");
    expect(lockLabel(false)).toContain("entsperrt");
    expect(ledLegend()).toContain("Grüner");
  });
});
