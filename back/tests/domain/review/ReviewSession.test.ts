import { describe, expect, it } from "vitest";
import { Card } from "../../../src/domain/card/Card.js";
import type { Level } from "../../../src/domain/card/Level.js";
import { ReviewSession } from "../../../src/domain/review/ReviewSession.js";

function card(id: string, level: Level, lastReviewDate: string | null): Card {
  return Card.restore({
    id,
    ownerId: "anonymous",
    module: `src/${id}.ts`,
    metricCode: "TEST_COVERAGE",
    threshold: 80,
    tags: [],
    level,
    lastReviewDate,
  });
}

const fresh = card("fresh", "LEVEL_1", null);
const due = card("due", "LEVEL_2", "2026-12-20");
const notDue = card("not-due", "LEVEL_4", "2026-12-20");
const stabilized = card("stabilized", "STABILIZED", "2026-01-01");

describe("ReviewSession.start", () => {
  it("selects new and due cards, never stabilized ones", () => {
    const { session, cards } = ReviewSession.start(
      "s1",
      "2026-12-22",
      [fresh, due, notDue, stabilized],
      null,
    );

    expect(cards).toEqual([fresh, due]);
    expect(session.date).toBe("2026-12-22");
    expect(session.entries).toEqual([
      { cardId: "fresh", reviewed: false },
      { cardId: "due", reviewed: false },
    ]);
  });

  it("carries over unreviewed cards of the previous session", () => {
    const previous = new ReviewSession("s0", "2026-12-21", [
      { cardId: "not-due", reviewed: false },
      { cardId: "due", reviewed: true },
    ]);

    const { cards } = ReviewSession.start(
      "s1",
      "2026-12-22",
      [notDue],
      previous,
    );

    expect(cards).toEqual([notDue]);
  });

  it("does not carry over stabilized cards", () => {
    const previous = new ReviewSession("s0", "2026-12-21", [
      { cardId: "stabilized", reviewed: false },
    ]);

    const { cards } = ReviewSession.start(
      "s1",
      "2026-12-22",
      [stabilized],
      previous,
    );

    expect(cards).toEqual([]);
  });
});

describe("ReviewSession entries", () => {
  const session = new ReviewSession("s1", "2026-12-22", [
    { cardId: "a", reviewed: false },
    { cardId: "b", reviewed: true },
  ]);

  it("knows which cards it contains", () => {
    expect(session.contains("a")).toBe(true);
    expect(session.contains("z")).toBe(false);
  });

  it("knows which cards are reviewed", () => {
    expect(session.isReviewed("a")).toBe(false);
    expect(session.isReviewed("b")).toBe(true);
    expect(session.unreviewedCardIds()).toEqual(["a"]);
  });

  it("marks a card as reviewed without mutating the session", () => {
    const updated = session.markReviewed("a");

    expect(updated.isReviewed("a")).toBe(true);
    expect(session.isReviewed("a")).toBe(false);
  });
});
