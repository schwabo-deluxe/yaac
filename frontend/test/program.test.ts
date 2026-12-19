import { describe, expect, it } from "vitest";
import { formatProgram, parseProgram, sortProgram, timeInputValue, valueHint } from "../src/model/program";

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

  it("keeps the row order while typing and sorts on demand", () => {
    const rows = [{ days: "", time: "22:00", value: "1" }, { days: "", time: "06:00", value: "0" }];
    expect(formatProgram(rows, false)).toBe("22:00=1; 06:00=0");
    expect(sortProgram("22:00=1; 06:00=0")).toBe("06:00=0; 22:00=1");
  });

  it("hints values and time input values", () => {
    expect(valueHint("1")).toBe("on");
    expect(valueHint("0")).toBe("off");
    expect(valueHint("21")).toBeNull();
    expect(timeInputValue("6:30")).toBe("06:30");
    expect(timeInputValue("sunrise")).toBeNull();
    expect(timeInputValue("24:00")).toBeNull();
  });
});
