import { describe, expect, it } from "vitest";
import {
  addBlind,
  addProfile,
  addSetting,
  changeSetting,
  moveProfile,
  parseSettingText,
  profileProblems,
  profileRows,
  profilesValue,
  settingProblem,
  addText,
  badNames,
  blindProblems,
  blindRows,
  blindsValue,
  blindWhys,
  MAX_BLINDS,
  moveBlind,
  overrideResult,
  removeBlind,
  setBlind,
  setText,
  textProblems,
  textRows,
  TEXT_KEYS,
  textsValue,
  whyLine,
  windowNumber,
  WHY_CHARS,
  type BlindRow,
} from "../src/model/blinds";

const two: BlindRow[] = [
  { name: "left", window: 1, door: false },
  { name: "door", window: 2, door: true, override: { pos_shade: 20 } },
];

describe("blind rows", () => {
  it("reads and writes the param", () => {
    const r = blindRows(JSON.stringify(blindsValue(two)));
    expect(r).toEqual({ ok: true, rows: two });
    expect(blindRows("")).toEqual({ ok: true, rows: [] });
    expect(blindRows("{}").ok).toBe(false);
    expect(blindRows("[1]").ok).toBe(false);
    expect(blindRows("nonsense [").ok).toBe(false);
  });

  it("leaves an empty override out", () => {
    const rows = setBlind(two, 1, { override: {} });
    expect(rows[1].override).toBeUndefined();
    expect(blindsValue(rows)).toEqual([
      { name: "left", window: 1, door: false },
      { name: "door", window: 2, door: true },
    ]);
  });

  it("adds with a free name up to the limit and keeps one row", () => {
    let rows: BlindRow[] = [{ name: "blind", window: 1, door: false }];
    rows = addBlind(rows);
    expect(rows.map((r) => r.name)).toEqual(["blind", "blind2"]);
    rows = removeBlind(rows, 0);
    expect(rows.map((r) => r.name)).toEqual(["blind2"]);
    expect(removeBlind(rows, 0)).toBe(rows);
    for (let i = 0; i < 12; i++) rows = addBlind(rows);
    expect(rows).toHaveLength(MAX_BLINDS);
    expect(new Set(rows.map((r) => r.name)).size).toBe(MAX_BLINDS);
  });

  it("reorders", () => {
    expect(moveBlind(two, 0, 1).map((r) => r.name)).toEqual(["door", "left"]);
    expect(moveBlind(two, 1, -1).map((r) => r.name)).toEqual(["door", "left"]);
    expect(moveBlind(two, 0, -1)).toBe(two);
    expect(moveBlind(two, 1, 1)).toBe(two);
  });
});

describe("blind validation (like the engine)", () => {
  it("accepts good rows", () => {
    expect(blindProblems(two)).toEqual([]);
  });

  it("wants 1 to 8 rows", () => {
    expect(blindProblems([])).toHaveLength(1);
    const nine = Array.from({ length: 9 }, (_, i) => ({ name: `b${i}`, window: 0, door: false }));
    expect(blindProblems(nine)).toEqual(["At most 8 blinds."]);
  });

  it("wants unique names of letters and digits", () => {
    const rows: BlindRow[] = [
      { name: "a", window: 1, door: false },
      { name: "a", window: 1, door: false },
      { name: "9x", window: 1, door: false },
      { name: "", window: 1, door: false },
      { name: "x".repeat(21), window: 1, door: false },
      { name: "ok", window: 1, door: false },
    ];
    expect(blindProblems(rows)).toHaveLength(4);
    expect([...badNames(rows)]).toEqual([1, 2, 3, 4]);
  });

  it("wants a whole window number from 0", () => {
    expect(blindProblems([{ name: "a", window: -1, door: false }])).toHaveLength(1);
    expect(blindProblems([{ name: "a", window: 1.5, door: false }])).toHaveLength(1);
    expect(blindProblems([{ name: "a", window: 0, door: false }])).toEqual([]);
    expect(windowNumber(" 3 ")).toBe(3);
    expect(windowNumber("x")).toBeNaN();
    expect(windowNumber("-1")).toBeNaN();
    expect(windowNumber("")).toBeNaN();
  });
});

describe("override cell", () => {
  it("parses an object, empty means none, the rest is an error", () => {
    expect(overrideResult("")).toEqual({ ok: true, value: undefined });
    expect(overrideResult("{}")).toEqual({ ok: true, value: undefined });
    expect(overrideResult('{"pos_shade": 20}')).toEqual({ ok: true, value: { pos_shade: 20 } });
    expect(overrideResult("[1]").ok).toBe(false);
    expect(overrideResult("{oops").ok).toBe(false);
  });
});

describe("own texts", () => {
  it("round-trips and checks the keys", () => {
    const r = textRows('{"privacy": "hi", "why_door": "up"}');
    expect(r.ok && r.rows).toEqual([
      { key: "privacy", value: "hi" },
      { key: "why_door", value: "up" },
    ]);
    if (r.ok) expect(textsValue(r.rows)).toEqual({ privacy: "hi", why_door: "up" });
    expect(textRows("").ok).toBe(true);
    expect(textRows('{"privacy": 3}').ok).toBe(false);
    expect(textProblems([{ key: "nope", value: "x" }])).toHaveLength(1);
    expect(textProblems([{ key: "wind", value: "x" }, { key: "wind", value: "y" }])).toHaveLength(1);
    expect(textProblems([{ key: "wind", value: "x" }])).toEqual([]);
  });

  it("adds the first free key, sets and removes", () => {
    let rows = addText([]);
    expect(rows[0].key).toBe(TEXT_KEYS[0]);
    rows = addText(rows);
    expect(rows[1].key).toBe(TEXT_KEYS[1]);
    rows = setText(rows, 1, { value: "x" });
    expect(rows[1]).toEqual({ key: TEXT_KEYS[1], value: "x" });
  });
});

describe("why texts in the online view", () => {
  const status = { why_left: "Shading, slats 40 %", why_door: "Door: up", pos_left: 10 };

  it("picks the reasons in the order of the blinds param", () => {
    expect(blindWhys(blindsValue(two), status)).toEqual([
      { name: "left", why: "Shading, slats 40 %" },
      { name: "door", why: "Door: up" },
    ]);
  });

  it("leaves out blinds without a text and works without a status", () => {
    expect(blindWhys(blindsValue(two), { why_door: "x" })).toEqual([{ name: "door", why: "x" }]);
    expect(blindWhys(blindsValue(two), undefined)).toEqual([]);
    expect(blindWhys(blindsValue(two), null)).toEqual([]);
    expect(blindWhys(blindsValue(two), { why_left: "" })).toEqual([]);
  });

  it("uses the default blind when the param is not set", () => {
    expect(blindWhys(undefined, { why_blind: "Sun too low" })).toEqual([{ name: "blind", why: "Sun too low" }]);
  });

  it("names the blind only when there are several and clips long lines", () => {
    expect(whyLine({ name: "a", why: "x" }, false)).toBe("x");
    expect(whyLine({ name: "a", why: "x" }, true)).toBe("a: x");
    const long = whyLine({ name: "a", why: "y".repeat(200) }, false);
    expect(long).toHaveLength(WHY_CHARS);
    expect(long.endsWith("…")).toBe(true);
  });
});

describe("profiles", () => {
  const schema = {
    groups: [],
    presets: {},
    texts: {},
    fields: {
      t_max_min: { default: 25, min: -50, max: 60 },
      hold_closed: { default: false },
      tilt_track: { default: true },
      az_from: { default: null, min: 0, max: 360 },
    },
  } as never;

  it("reads and writes the list", () => {
    const text = JSON.stringify([{ name: "cinema", max_h: 4, set: { hold_closed: true } }]);
    const r = profileRows(text);
    expect(r.ok && r.rows).toEqual([{ name: "cinema", max_h: 4, set: { hold_closed: true } }]);
    expect(profileRows("[1]").ok).toBe(false);
    expect(profilesValue(r.ok ? r.rows : [])).toEqual(JSON.parse(text));
  });

  it("checks names, hours and settings against the schema", () => {
    const row = (p: object) => ({ name: "a", max_h: 0, set: {}, ...p });
    expect(profileProblems([row({})], schema)).toEqual([]);
    expect(profileProblems([row({}), row({})], schema)).toHaveLength(1);
    expect(profileProblems([row({ name: "" })], schema)).toHaveLength(1);
    expect(profileProblems([row({ max_h: -1 })], schema)).toHaveLength(1);
    expect(profileProblems([row({ set: { nope: 1 } })], schema)).toHaveLength(1);
    expect(profileProblems([row({ set: { t_max_min: 99 } })], schema)).toHaveLength(1);
    expect(profileProblems([row({ set: { hold_closed: 1 } })], schema)).toHaveLength(1);
    expect(settingProblem(schema, "az_from", null)).toBeUndefined();
    expect(settingProblem(undefined, "x", 1)).toBeUndefined();
  });

  it("adds, moves and edits rows and settings", () => {
    let rows = addProfile(addProfile([]));
    expect(rows.map((r) => r.name)).toEqual(["profile1", "profile2"]);
    rows = moveProfile(rows, 1, -1);
    expect(rows[0].name).toBe("profile2");
    let row = addSetting(rows[0], schema);
    expect(row.set).toEqual({ t_max_min: 25 });
    row = changeSetting(row, "t_max_min", { key: "hold_closed", value: true });
    expect(row.set).toEqual({ hold_closed: true });
    expect(changeSetting(row, "hold_closed", { key: "hold_closed" })).toEqual(row);
    expect(parseSettingText(schema, "t_max_min", "12.5")).toEqual({ ok: true, value: 12.5 });
    expect(parseSettingText(schema, "t_max_min", "x").ok).toBe(false);
    expect(parseSettingText(schema, "hold_closed", "true")).toEqual({ ok: true, value: true });
  });
});
