import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/api/mock";
import { groupCatalog } from "../src/canvas/yaac-library";

describe("library grouping", () => {
  it("groups by category in fixed order and filters by German text", () => {
    const groups = groupCatalog(CATALOG);
    expect(groups[0][0]).toBe("io");
    expect(groups.flatMap(([, l]) => l)).toHaveLength(CATALOG.length);
    const hits = groupCatalog(CATALOG, "verzögerung").flatMap(([, l]) => l.map((e) => e.type));
    expect(hits).toEqual(expect.arrayContaining(["TON", "TOF", "PT1"]));
    expect(groupCatalog(CATALOG, "xyz123")).toEqual([]);
  });
});
