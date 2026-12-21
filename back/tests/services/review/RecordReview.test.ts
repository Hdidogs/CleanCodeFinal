import { beforeEach, describe, expect, it } from "vitest";
import { ReviewSession } from "../../../src/domain/review/ReviewSession.js";
import {
  BadRequestError,
  NotFoundError,
} from "../../../src/middlewares/httpErrors.js";
import { InMemoryCardRepository } from "../../../src/repositories/InMemoryCardRepository.js";
import { InMemoryReviewSessionRepository } from "../../../src/repositories/InMemoryReviewSessionRepository.js";
import { RecordReview } from "../../../src/services/review/RecordReview.js";
import { OWNER, complexityCard } from "./fixtures.js";

describe("RecordReview", () => {
  let cardRepository: InMemoryCardRepository;
  let sessionRepository: InMemoryReviewSessionRepository;
  let recordReview: RecordReview;

  beforeEach(async () => {
    cardRepository = new InMemoryCardRepository();
    sessionRepository = new InMemoryReviewSessionRepository();
    recordReview = new RecordReview(cardRepository, sessionRepository);
    await cardRepository.save(
      complexityCard("in-session", "LEVEL_2", "2026-12-20"),
    );
    await cardRepository.save(
      complexityCard("outside", "LEVEL_2", "2026-12-20"),
    );
    await sessionRepository.create(
      new ReviewSession("old", "2026-12-21", [
        { cardId: "outside", reviewed: false },
      ]),
    );
    await sessionRepository.create(
      new ReviewSession("today", "2026-12-22", [
        { cardId: "in-session", reviewed: false },
      ]),
    );
  });

  function review(
    cardId: string,
    measuredValue: number,
    forceConformity = false,
  ) {
    return recordReview.execute({
      ownerId: OWNER,
      cardId,
      measuredValue,
      forceConformity,
    });
  }

  it("promotes a conform card and dates it with the session", async () => {
    const outcome = await review("in-session", 9);

    expect(outcome.previousLevel).toBe("LEVEL_2");
    expect(outcome.card.level).toBe("LEVEL_3");
    expect(outcome.card.lastReviewDate).toBe("2026-12-22");
    expect(outcome.waived).toBe(false);
    expect(await cardRepository.findById(OWNER, "in-session")).toEqual(
      outcome.card,
    );
    expect(
      (await sessionRepository.findLatest())?.isReviewed("in-session"),
    ).toBe(true);
  });

  it("applies a waiver on a major deviation", async () => {
    const outcome = await review("in-session", 50, true);

    expect(outcome.card.level).toBe("LEVEL_3");
    expect(outcome.evaluation.conformity).toBe("MAJOR_DEVIATION");
    expect(outcome.waived).toBe(true);
  });

  it("fails with NotFoundError on unknown cards", async () => {
    await expect(review("missing", 1)).rejects.toThrow(NotFoundError);
  });

  it("refuses cards not proposed in the latest session", async () => {
    await expect(review("outside", 1)).rejects.toThrow(BadRequestError);
    expect((await cardRepository.findById(OWNER, "outside"))?.level).toBe(
      "LEVEL_2",
    );
  });

  it("refuses a second review in the same session", async () => {
    await review("in-session", 9);

    await expect(review("in-session", 9)).rejects.toThrow(
      "La fiche a déjà été évaluée dans la session de revue du jour.",
    );
  });

  it("refuses reviews when no session exists", async () => {
    const empty = new RecordReview(
      cardRepository,
      new InMemoryReviewSessionRepository(),
    );

    await expect(
      empty.execute({
        ownerId: OWNER,
        cardId: "in-session",
        measuredValue: 1,
        forceConformity: false,
      }),
    ).rejects.toThrow(BadRequestError);
  });
});
