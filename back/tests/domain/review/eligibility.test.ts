import { describe, expect, it } from "vitest";
import type { Level } from "../../../src/domain/card/Level.js";
import { isEligible } from "../../../src/domain/review/eligibility.js";

describe("isEligible", () => {
  it("accepts never-reviewed cards immediately", () => {
    expect(isEligible("LEVEL_1", null, "2026-12-22")).toBe(true);
  });

  it.each<Level>(["STABILIZED"])("never accepts %s cards", (level) => {
    expect(isEligible(level, null, "2026-12-22")).toBe(false);
    expect(isEligible(level, "2020-01-01", "2026-12-22")).toBe(false);
  });

  it.each<[Level, number]>([
    ["LEVEL_1", 1],
    ["LEVEL_2", 2],
    ["LEVEL_3", 3],
    ["LEVEL_4", 5],
    ["LEVEL_5", 8],
    ["LEVEL_6", 13],
  ])("waits for %s interval of %i days", (level, interval) => {
    const sessionDate = "2026-12-22";
    const lastReview = (daysAgo: number) =>
      new Date(Date.parse(`${sessionDate}T00:00:00Z`) - daysAgo * 86_400_000)
        .toISOString()
        .slice(0, 10);

    expect(isEligible(level, lastReview(interval - 1), sessionDate)).toBe(
      false,
    );
    expect(isEligible(level, lastReview(interval), sessionDate)).toBe(true);
    expect(isEligible(level, lastReview(interval + 1), sessionDate)).toBe(true);
  });

  it("does not accept a card reviewed on the session day", () => {
    expect(isEligible("LEVEL_1", "2026-12-22", "2026-12-22")).toBe(false);
  });
});
