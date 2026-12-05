import { afterEach, describe, expect, it } from "vitest";
import { setLang } from "../src/i18n";
import { docIndexUrl, docUrl, hasDoc, openDoc } from "../src/model/block-doc";

afterEach(() => setLang("en"));

describe("block documentation links", () => {
  it("builds the page URL from the type and the panel language", () => {
    expect(docUrl("TON")).toBe("/yaac_doc/en/TON");
    setLang("de-DE");
    expect(docUrl("BLINDS")).toBe("/yaac_doc/de/BLINDS");
    expect(docUrl("TON", "en")).toBe("/yaac_doc/en/TON");
    expect(docIndexUrl()).toBe("/yaac_doc/de/");
    expect(docIndexUrl("en")).toBe("/yaac_doc/en/");
  });

  it("has no page for the block types of the user", () => {
    expect(hasDoc("TON")).toBe(true);
    expect(hasDoc("USER:my_block")).toBe(false);
    expect(docUrl("USER:my_block")).toBeNull();
  });

  it("opens a new tab without handing it the opener, or does nothing", () => {
    const calls: string[][] = [];
    const open = (...args: string[]) => calls.push(args);
    expect(openDoc("PID", open)).toBe(true);
    expect(calls).toEqual([["/yaac_doc/en/PID", "_blank", "noopener"]]);
    expect(openDoc("USER:x", open)).toBe(false);
    expect(calls).toHaveLength(1);
  });
});
