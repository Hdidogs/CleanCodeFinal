import { describe, expect, it } from "vitest";
import { Card } from "../../../src/domain/card/Card.js";
import type { Level } from "../../../src/domain/card/Level.js";
import {
  evaluateCard,
  reviewCard,
} from "../../../src/domain/review/reviewCard.js";

function complexityCard(level: Level): Card {
  return Card.restore({
    id: "3f0c8a52-6d0e-4b1a-9a53-0d3b7f5f2c11",
    ownerId: "anonymous",
    module: "src/a.ts",
    metricCode: "CYCLOMATIC_COMPLEXITY",
    threshold: 10,
    tags: [],
    level,
    lastReviewDate: "2026-12-01",
  });
}

describe("evaluateCard", () => {
  it("uses the card threshold and metric comparison", () => {
    expect(evaluateCard(complexityCard("LEVEL_2"), 12)).toEqual({
      measuredValue: 12,
      threshold: 10,
      comparison: "AT_MOST",
      deviationRate: 0.2,
      conformity: "MINOR_DEVIATION",
    });
  });
});

describe("reviewCard", () => {
  it("promotes a conform card and records the review date", () => {
    const outcome = reviewCard(
      complexityCard("LEVEL_2"),
      8,
      false,
      "2026-12-22",
    );

    expect(outcome.previousLevel).toBe("LEVEL_2");
    expect(outcome.card.level).toBe("LEVEL_3");
    expect(outcome.card.lastReviewDate).toBe("2026-12-22");
    expect(outcome.evaluation.conformity).toBe("CONFORM");
    expect(outcome.waived).toBe(false);
  });

  it("keeps LEVEL_1 on a minor deviation", () => {
    const outcome = reviewCard(
      complexityCard("LEVEL_1"),
      12,
      false,
      "2026-12-22",
    );

    expect(outcome.card.level).toBe("LEVEL_1");
  });

  it("stabilizes a conform LEVEL_6", () => {
    const outcome = reviewCard(
      complexityCard("LEVEL_6"),
      10,
      false,
      "2026-12-22",
    );

    expect(outcome.card.level).toBe("STABILIZED");
  });

  it("promotes a waived major deviation and keeps its evaluation", () => {
    const outcome = reviewCard(
      complexityCard("LEVEL_3"),
      20,
      true,
      "2026-12-22",
    );

    expect(outcome.card.level).toBe("LEVEL_4");
    expect(outcome.evaluation.conformity).toBe("MAJOR_DEVIATION");
    expect(outcome.waived).toBe(true);
  });
});
