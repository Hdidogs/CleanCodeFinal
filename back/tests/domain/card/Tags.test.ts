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

  it("is empty without any usable label", () => {
    expect(Tags.from([" "]).isEmpty()).toBe(true);
  });

  it("is not empty with a label", () => {
    expect(Tags.from(["back"]).isEmpty()).toBe(false);
  });

  it("matches tags sharing at least one label", () => {
    const tags = Tags.from(["back", "domain"]);

    expect(tags.hasAnyOf(Tags.from(["front", "domain"]))).toBe(true);
  });

  it("does not match tags without a shared label", () => {
    expect(Tags.from(["back"]).hasAnyOf(Tags.from(["front"]))).toBe(false);
  });
});
