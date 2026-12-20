import { beforeEach, describe, expect, it } from "vitest";
import {
  CreateCard,
  type CreateCardCommand,
} from "../../../src/application/card/CreateCard.js";
import { InvalidCardError } from "../../../src/domain/card/InvalidCardError.js";
import { InMemoryCardRepository } from "../../../src/infrastructure/persistence/InMemoryCardRepository.js";

const command: CreateCardCommand = {
  ownerId: "owner-1",
  module: "src/order/OrderService.ts",
  metricCode: "CYCLOMATIC_COMPLEXITY",
  threshold: 10,
  tags: ["back"],
};

describe("CreateCard", () => {
  let cardRepository: InMemoryCardRepository;
  let createCard: CreateCard;

  beforeEach(() => {
    cardRepository = new InMemoryCardRepository();
    createCard = new CreateCard(cardRepository, () => "generated-id");
  });

  it("identifies the card with a generated id", async () => {
    const card = await createCard.execute(command);

    expect(card.id).toBe("generated-id");
  });

  it("saves the created card", async () => {
    const card = await createCard.execute(command);

    expect(await cardRepository.findByOwner("owner-1")).toEqual([card]);
  });

  it("saves nothing when the card is invalid", async () => {
    const invalidCommand = { ...command, threshold: 0 };

    await expect(createCard.execute(invalidCommand)).rejects.toThrow(
      InvalidCardError,
    );
    expect(await cardRepository.findByOwner("owner-1")).toEqual([]);
  });
});
