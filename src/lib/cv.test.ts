import { describe, expect, it } from "vitest";
import { defaults, isDefault, parseOptions } from "./cv";

describe("CV options", () => {
  it("starts from the version in the ready-made PDF", () => {
    expect(isDefault("academic", parseOptions("academic", null))).toBe(true);
    expect(defaults("academic").hidden).toEqual(["references"]);
  });

  it("restores what was saved", () => {
    const mine = { ...defaults("academic"), hidden: ["award"], phone: "123" };
    expect(parseOptions("academic", JSON.stringify(mine))).toEqual(mine);
  });

  it("goes back to the ready-made version when a change is undone", () => {
    const restored = parseOptions("academic", JSON.stringify({ ...defaults("academic"), phone: "" }));
    expect(isDefault("academic", restored)).toBe(true);
  });

  it.each(["not json", "null", "[]", '{"hidden":[1,"nope"],"phone":7,"emails":[null]}'])("survives broken data: %s", (saved) => {
    const o = parseOptions("industry", saved);
    expect(o.phone).toBe("");
    expect(o.emails).toEqual(["", ""]);
    expect(o.hidden.every((h) => h === "projects")).toBe(true);
  });
});
