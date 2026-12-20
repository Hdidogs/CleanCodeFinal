import { describe, expect, it } from "vitest";
import { Tags } from "../../../src/domain/card/Tags.js";

describe("Tags", () => {
  it("removes surrounding spaces", () => {
    expect(Tags.from([" back "]).values).toEqual(["back"]);
  });

  it("ignores blank labels", () => {
    expect(Tags.from(["back", "", "  "]).values).toEqual(["back"]);
  });

  it("keeps the first occurrence of labels identical once trimmed", () => {
    expect(Tags.from(["back", "domain", " back"]).values).toEqual([
      "back",
      "domain",
    ]);
  });

  it("can be empty", () => {
    expect(Tags.from([]).values).toEqual([]);
  });
});
