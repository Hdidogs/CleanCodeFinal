import { describe, expect, it } from "vitest";
import type { Level } from "../../../src/domain/card/Level.js";
import { nextLevel } from "../../../src/domain/review/levelTransition.js";

describe("nextLevel", () => {
  it.each<[Level, Level]>([
    ["LEVEL_1", "LEVEL_2"],
    ["LEVEL_2", "LEVEL_3"],
    ["LEVEL_3", "LEVEL_4"],
    ["LEVEL_4", "LEVEL_5"],
    ["LEVEL_5", "LEVEL_6"],
    ["LEVEL_6", "STABILIZED"],
  ])("moves conform %s up to %s", (level, expected) => {
    expect(nextLevel(level, "CONFORM", false)).toBe(expected);
  });

  it.each<[Level, Level]>([
    ["LEVEL_1", "LEVEL_1"],
    ["LEVEL_2", "LEVEL_1"],
    ["LEVEL_4", "LEVEL_3"],
    ["LEVEL_6", "LEVEL_5"],
  ])("moves minor deviation %s down to %s", (level, expected) => {
    expect(nextLevel(level, "MINOR_DEVIATION", false)).toBe(expected);
  });

  it.each<Level>(["LEVEL_1", "LEVEL_3", "LEVEL_6"])(
    "sends major deviation %s back to LEVEL_1",
    (level) => {
      expect(nextLevel(level, "MAJOR_DEVIATION", false)).toBe("LEVEL_1");
    },
  );

  it("moves up on a forced major deviation", () => {
    expect(nextLevel("LEVEL_3", "MAJOR_DEVIATION", true)).toBe("LEVEL_4");
  });

  it("moves up on a forced minor deviation", () => {
    expect(nextLevel("LEVEL_1", "MINOR_DEVIATION", true)).toBe("LEVEL_2");
  });

  it("stabilizes a forced LEVEL_6", () => {
    expect(nextLevel("LEVEL_6", "MAJOR_DEVIATION", true)).toBe("STABILIZED");
  });
});
