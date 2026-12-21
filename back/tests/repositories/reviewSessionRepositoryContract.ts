import { beforeEach, describe, expect, it } from "vitest";
import { ReviewSession } from "../../src/domain/review/ReviewSession.js";
import type { ReviewSessionRepository } from "../../src/repositories/ReviewSessionRepository.js";

export const CARD_A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
export const CARD_B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

function session(id: string, date: string): ReviewSession {
  return new ReviewSession(id, date, [
    { cardId: CARD_A, reviewed: false },
    { cardId: CARD_B, reviewed: false },
  ]);
}

const FIRST = "11111111-1111-4111-8111-111111111111";
const SECOND = "22222222-2222-4222-8222-222222222222";

export function reviewSessionRepositoryContract(
  name: string,
  setUp: () => Promise<ReviewSessionRepository>,
): void {
  describe(name, () => {
    let repository: ReviewSessionRepository;

    beforeEach(async () => {
      repository = await setUp();
    });

    it("has no session initially", async () => {
      expect(await repository.existsForDate("2026-12-22")).toBe(false);
      expect(await repository.findLatest()).toBeNull();
    });

    it("creates a session with its entries", async () => {
      await repository.create(session(FIRST, "2026-12-22"));

      expect(await repository.existsForDate("2026-12-22")).toBe(true);
      expect(await repository.findLatest()).toEqual(
        session(FIRST, "2026-12-22"),
      );
    });

    it("finds the latest session and the latest before a date", async () => {
      await repository.create(session(SECOND, "2026-12-22"));
      await repository.create(session(FIRST, "2026-12-20"));

      expect((await repository.findLatest())?.id).toBe(SECOND);
      expect((await repository.findLatestBefore("2026-12-22"))?.id).toBe(FIRST);
      expect(await repository.findLatestBefore("2026-12-20")).toBeNull();
    });

    it("marks a card as reviewed in a session", async () => {
      await repository.create(session(FIRST, "2026-12-22"));

      await repository.markReviewed(FIRST, CARD_A);

      const latest = await repository.findLatest();
      expect(latest?.isReviewed(CARD_A)).toBe(true);
      expect(latest?.isReviewed(CARD_B)).toBe(false);
    });
  });
}
