import { beforeEach, describe, expect, it } from "vitest";
import { NotFoundError } from "../../../src/middlewares/httpErrors.js";
import { InMemoryCardRepository } from "../../../src/repositories/InMemoryCardRepository.js";
import { EvaluateMeasure } from "../../../src/services/review/EvaluateMeasure.js";
import { OWNER, complexityCard } from "./fixtures.js";

describe("EvaluateMeasure", () => {
  let cardRepository: InMemoryCardRepository;
  let evaluateMeasure: EvaluateMeasure;

  beforeEach(async () => {
    cardRepository = new InMemoryCardRepository();
    evaluateMeasure = new EvaluateMeasure(cardRepository);
    await cardRepository.save(
      complexityCard("card-1", "LEVEL_3", "2026-12-01"),
    );
  });

  it("evaluates the measure against the card", async () => {
    expect(
      await evaluateMeasure.execute({
        ownerId: OWNER,
        cardId: "card-1",
        measuredValue: 12,
      }),
    ).toEqual({
      measuredValue: 12,
      threshold: 10,
      comparison: "AT_MOST",
      deviationRate: 0.2,
      conformity: "MINOR_DEVIATION",
    });
  });

  it("does not change the card", async () => {
    await evaluateMeasure.execute({
      ownerId: OWNER,
      cardId: "card-1",
      measuredValue: 50,
    });

    const card = await cardRepository.findById(OWNER, "card-1");
    expect(card?.level).toBe("LEVEL_3");
    expect(card?.lastReviewDate).toBe("2026-12-01");
  });

  it("fails with NotFoundError on unknown cards", async () => {
    await expect(
      evaluateMeasure.execute({
        ownerId: OWNER,
        cardId: "missing",
        measuredValue: 1,
      }),
    ).rejects.toThrow(NotFoundError);
  });
});
