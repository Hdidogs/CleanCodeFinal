import type { Card } from "../card/Card.js";
import { isEligible } from "./eligibility.js";

export interface SessionEntry {
  readonly cardId: string;
  readonly reviewed: boolean;
}

export class ReviewSession {
  constructor(
    readonly id: string,
    readonly date: string,
    readonly entries: readonly SessionEntry[],
  ) {}

  static start(
    id: string,
    date: string,
    cards: readonly Card[],
    previousSession: ReviewSession | null,
  ): { session: ReviewSession; cards: Card[] } {
    const carriedOver = new Set(previousSession?.unreviewedCardIds() ?? []);
    const selected = cards.filter(
      (card) =>
        card.level !== "STABILIZED" &&
        (carriedOver.has(card.id) ||
          isEligible(card.level, card.lastReviewDate, date)),
    );
    const entries = selected.map((card) => ({
      cardId: card.id,
      reviewed: false,
    }));
    return { session: new ReviewSession(id, date, entries), cards: selected };
  }

  contains(cardId: string): boolean {
    return this.entries.some((entry) => entry.cardId === cardId);
  }

  isReviewed(cardId: string): boolean {
    return this.entries.some(
      (entry) => entry.cardId === cardId && entry.reviewed,
    );
  }

  unreviewedCardIds(): string[] {
    return this.entries
      .filter((entry) => !entry.reviewed)
      .map((entry) => entry.cardId);
  }

  markReviewed(cardId: string): ReviewSession {
    return new ReviewSession(
      this.id,
      this.date,
      this.entries.map((entry) =>
        entry.cardId === cardId ? { ...entry, reviewed: true } : entry,
      ),
    );
  }
}
