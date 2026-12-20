import { describe, expect, it } from "vitest";
import { Card } from "../../../src/domain/card/Card.js";
import { InMemoryCardRepository } from "../../../src/infrastructure/persistence/InMemoryCardRepository.js";

function cardWith(id: string, ownerId: string, threshold = 80): Card {
  return Card.create({
    id,
    ownerId,
    module: "src/order/OrderService.ts",
    metricCode: "TEST_COVERAGE",
    threshold,
    tags: [],
  });
}

describe("InMemoryCardRepository", () => {
  it("finds only the cards of the given owner", async () => {
    const cardRepository = new InMemoryCardRepository();
    const ownedCard = cardWith("card-1", "owner-1");
    await cardRepository.save(ownedCard);
    await cardRepository.save(cardWith("card-2", "owner-2"));

    expect(await cardRepository.findByOwner("owner-1")).toEqual([ownedCard]);
  });

  it("replaces a card already saved with the same id", async () => {
    const cardRepository = new InMemoryCardRepository();
    const updatedCard = cardWith("card-1", "owner-1", 90);
    await cardRepository.save(cardWith("card-1", "owner-1"));
    await cardRepository.save(updatedCard);

    expect(await cardRepository.findByOwner("owner-1")).toEqual([updatedCard]);
  });
});
