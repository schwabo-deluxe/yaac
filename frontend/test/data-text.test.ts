import { afterEach, describe, expect, it } from "vitest";
import * as jsYaml from "js-yaml";
import { CATALOG } from "../src/api/mock";
import { dataText, loadYaml, parseData, setYaml } from "../src/model/data-text";
import { subtitle } from "../src/model/geometry";
import { paramFields, parseField } from "../src/model/params";
import { catalogMap } from "../src/model/plan-model";

const cat = catalogMap(CATALOG);
const SCENE = { rgb_color: [255, 120, 0], brightness_pct: 35 };

describe("DATA as JSON or YAML", () => {
  afterEach(() => setYaml(null));

  it("accepts only JSON until the YAML parser is loaded", () => {
    expect(parseData('{"a": [1, 2]}')).toEqual({ ok: true, value: { a: [1, 2] } });
    expect(parseData("a: 1").ok).toBe(false);
    expect(dataText(SCENE)).toBe(JSON.stringify(SCENE));
  });

  it("parses YAML and shows dicts as YAML", async () => {
    await loadYaml();
    expect(parseData("rgb_color: [255, 120, 0]\nbrightness_pct: 35")).toEqual({ ok: true, value: SCENE });
    // booleans like Home Assistant (YAML 1.1), no dates
    expect(parseData("a: on\nb: Off\nc: yes\nd: NO\ne: True\nf: y\nwhen: 2026-11-29")).toEqual({
      ok: true,
      value: { a: true, b: false, c: true, d: false, e: true, f: "y", when: "2026-11-29" },
    });
    expect(parseData('a: "on"')).toEqual({ ok: true, value: { a: "on" } });
    expect(dataText({ a: "on", b: true, c: "yes" })).toBe("a: 'on'\nb: true\nc: 'yes'"); // strings stay strings
    expect(parseData("a: [1, 2").ok).toBe(false);
    expect(parseData("brightness_pct:40").ok).toBe(false); // typo: a plain string, no dict
    expect(parseData("brightness_pct = 40").ok).toBe(false);
    expect(parseData("a: .inf").ok).toBe(false);
    expect(parseData("[1, .nan]").ok).toBe(false);
    expect(parseData('"text"')).toEqual({ ok: true, value: "text" }); // JSON scalars stay possible
    expect(parseData("").ok).toBe(false);
    expect(dataText(SCENE)).toBe("rgb_color: [255, 120, 0]\nbrightness_pct: 35");
    expect(dataText([1, 2])).toBe("[1,2]");
    expect(dataText({})).toBe("{}");
    expect(parseData(dataText({ a: { b: [1, "x: y"] } }))).toEqual({ ok: true, value: { a: { b: [1, "x: y"] } } });
  });

  it("CONST_DATA and SEL_DATA edit their values as DATA fields", () => {
    setYaml(jsYaml);
    const value = paramFields(cat.get("CONST_DATA")!).find((f) => f.key === "value")!;
    expect([value.kind, value.type]).toEqual(["json", "DATA"]);
    expect(parseField(value, "brightness_pct: 40")).toEqual({ ok: true, value: { brightness_pct: 40 } });
    expect(parseField(value, "{}")).toEqual({ ok: true, value: undefined }); // the default
    expect(parseField(value, "a: [")).toMatchObject({ ok: false });
    const sel = paramFields(cat.get("SEL_DATA")!, { n_inputs: 4 }).filter((f) => f.input);
    expect(sel.map((f) => `${f.key}:${f.kind}`)).toEqual(["K:number", "IN0:json", "IN1:json", "IN2:json"]);
    expect(subtitle({ id: "c", type: "CONST_DATA", x: 0, y: 0, params: { value: SCENE } })).toBe('{"rgb_color":[255,120,0],…');
  });
});
