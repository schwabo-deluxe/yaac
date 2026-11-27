import { describe, expect, it } from "vitest";
import { formatProgram, parseProgram } from "../src/model/program";

describe("schedule program", () => {
  it("round-trips and sorts by time", () => {
    const rows = parseProgram("Mo-Fr 22:00=18; Mo-Fr 06:30=21;\n08:00=19");
    expect(rows).toEqual([
      { days: "Mo-Fr", time: "22:00", value: "18" },
      { days: "Mo-Fr", time: "06:30", value: "21" },
      { days: "", time: "08:00", value: "19" },
    ]);
    expect(formatProgram(rows)).toBe("Mo-Fr 06:30=21; 08:00=19; Mo-Fr 22:00=18");
  });

  it("drops rows without time and defaults the value", () => {
    expect(formatProgram([{ days: "Sa", time: "", value: "1" }, { days: "Sa,So", time: "9:00", value: "" }])).toBe("Sa,So 9:00=0");
  });
});
