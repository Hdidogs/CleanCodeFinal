import { beforeEach, describe, expect, it } from "vitest";
import { ConflictError } from "../../../src/middlewares/httpErrors.js";
import { InMemoryCardRepository } from "../../../src/repositories/InMemoryCardRepository.js";
import { InMemoryReviewSessionRepository } from "../../../src/repositories/InMemoryReviewSessionRepository.js";
import { StartReviewSession } from "../../../src/services/review/StartReviewSession.js";
import { OWNER, complexityCard } from "./fixtures.js";

describe("StartReviewSession", () => {
  let cardRepository: InMemoryCardRepository;
  let sessionRepository: InMemoryReviewSessionRepository;
  let startReviewSession: StartReviewSession;
  let nextId: number;

  beforeEach(async () => {
    cardRepository = new InMemoryCardRepository();
    sessionRepository = new InMemoryReviewSessionRepository();
    nextId = 0;
    startReviewSession = new StartReviewSession(
      cardRepository,
      sessionRepository,
      () => `session-${++nextId}`,
    );
    await cardRepository.save(complexityCard("new"));
    await cardRepository.save(
      complexityCard("not-due", "LEVEL_4", "2026-12-20"),
    );
    await cardRepository.save(
      complexityCard("stabilized", "STABILIZED", "2026-01-01"),
    );
  });

  function start(date: string) {
    return startReviewSession.execute({ ownerId: OWNER, date });
  }

  it("returns and persists the eligible cards", async () => {
    const started = await start("2026-12-22");

    expect(started.date).toBe("2026-12-22");
    expect(started.cards.map((card) => card.id)).toEqual(["new"]);
    const session = await sessionRepository.findLatest();
    expect(session?.id).toBe("session-1");
    expect(session?.unreviewedCardIds()).toEqual(["new"]);
  });

  it("refuses a second session on the same date", async () => {
    await start("2026-12-22");

    await expect(start("2026-12-22")).rejects.toThrow(ConflictError);
  });

  it("carries over unreviewed cards to the next session", async () => {
    await start("2026-12-22");

    const next = await start("2026-12-23");

    expect(next.cards.map((card) => card.id)).toEqual(["new"]);
  });
});
