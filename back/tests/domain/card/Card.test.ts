import { describe, expect, it } from "vitest";
import { Card, type NewCard } from "../../../src/domain/card/Card.js";
import { InvalidCardError } from "../../../src/domain/card/InvalidCardError.js";

const validCard: NewCard = {
  id: "3f0c8a52-6d0e-4b1a-9a53-0d3b7f5f2c11",
  ownerId: "owner-1",
  module: "src/order/OrderService.ts",
  metricCode: "CYCLOMATIC_COMPLEXITY",
  threshold: 10,
  tags: ["back", "domain"],
};

describe("Card creation", () => {
  it("keeps the submitted information", () => {
    const card = Card.create(validCard);

    expect(card.id).toBe(validCard.id);
    expect(card.ownerId).toBe(validCard.ownerId);
    expect(card.module.value).toBe(validCard.module);
    expect(card.metric.code).toBe(validCard.metricCode);
    expect(card.threshold.value).toBe(validCard.threshold);
    expect(card.tags.values).toEqual(validCard.tags);
  });

  it("starts at level 1", () => {
    expect(Card.create(validCard).level).toBe("LEVEL_1");
  });

  it("has never been reviewed", () => {
    expect(Card.create(validCard).lastReviewDate).toBeNull();
  });

  it.each([
    { reason: "a blank module", invalidField: { module: " " } },
    { reason: "an unknown metric", invalidField: { metricCode: "UNKNOWN" } },
    { reason: "a threshold of zero", invalidField: { threshold: 0 } },
  ])("is rejected with $reason", ({ invalidField }) => {
    expect(() => Card.create({ ...validCard, ...invalidField })).toThrow(
      InvalidCardError,
    );
  });
});

describe("Card restoration", () => {
  it("keeps the stored level and last review date", () => {
    const card = Card.restore({
      ...validCard,
      level: "LEVEL_4",
      lastReviewDate: "2026-12-20",
    });

    expect(card.id).toBe(validCard.id);
    expect(card.metric.code).toBe(validCard.metricCode);
    expect(card.level).toBe("LEVEL_4");
    expect(card.lastReviewDate).toBe("2026-12-20");
  });

  it("rejects an unknown stored metric", () => {
    expect(() =>
      Card.restore({
        ...validCard,
        metricCode: "UNKNOWN",
        level: "LEVEL_1",
        lastReviewDate: null,
      }),
    ).toThrow(InvalidCardError);
  });
});

describe("Card review", () => {
  it("returns a copy with the new level and review date", () => {
    const card = Card.create(validCard);

    const reviewed = card.reviewed("LEVEL_2", "2026-12-22");

    expect(reviewed.level).toBe("LEVEL_2");
    expect(reviewed.lastReviewDate).toBe("2026-12-22");
    expect(reviewed.id).toBe(card.id);
    expect(reviewed.threshold).toBe(card.threshold);
    expect(card.level).toBe("LEVEL_1");
    expect(card.lastReviewDate).toBeNull();
  });
});
