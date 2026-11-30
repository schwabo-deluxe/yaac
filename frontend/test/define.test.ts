import { describe, expect, it } from "vitest";
import { defineOnce } from "../src/define";

class Registry {
  names = new Map<string, CustomElementConstructor>();
  get(name: string): CustomElementConstructor | undefined {
    return this.names.get(name);
  }
  define(name: string, cls: CustomElementConstructor): void {
    if (this.names.has(name)) throw new Error(`${name} has already been defined`);
    this.names.set(name, cls);
  }
}

describe("defineOnce", () => {
  it("defines a name once; a second load of the bundle does not throw", () => {
    const reg = new Registry() as unknown as CustomElementRegistry;
    const first = class {} as unknown as CustomElementConstructor;
    const second = class {} as unknown as CustomElementConstructor;
    expect(defineOnce("yaac-canvas", first, reg)).toBe(true);
    expect(defineOnce("yaac-canvas", second, reg)).toBe(false);
    expect(reg.get("yaac-canvas")).toBe(first);
  });
});
