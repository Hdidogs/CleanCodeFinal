import { beforeEach, describe, expect, it } from "vitest";
import { ListCards } from "../../../src/application/card/ListCards.js";
import { Card } from "../../../src/domain/card/Card.js";
import { InMemoryCardRepository } from "../../../src/infrastructure/persistence/InMemoryCardRepository.js";

const OWNER_ID = "owner-1";

function cardWith(id: string, tags: string[], ownerId = OWNER_ID): Card {
  return Card.create({
    id,
    ownerId,
    module: "src/order/OrderService.ts",
    metricCode: "TEST_COVERAGE",
    threshold: 80,
    tags,
  });
}

describe("ListCards", () => {
  let listCards: ListCards;

  beforeEach(async () => {
    const cardRepository = new InMemoryCardRepository();
    await cardRepository.save(cardWith("back-card", ["back", "domain"]));
    await cardRepository.save(cardWith("front-card", ["front"]));
    await cardRepository.save(cardWith("untagged-card", []));
    await cardRepository.save(cardWith("other-card", ["back"], "owner-2"));
    listCards = new ListCards(cardRepository);
  });

  async function listedIds(tags: string[]): Promise<string[]> {
    const cards = await listCards.execute({ ownerId: OWNER_ID, tags });
    return cards.map((card) => card.id);
  }

  it("lists every card of the owner without a tag filter", async () => {
    expect(await listedIds([])).toEqual([
      "back-card",
      "front-card",
      "untagged-card",
    ]);
  });

  it("lists the cards having the searched tag", async () => {
    expect(await listedIds(["domain"])).toEqual(["back-card"]);
  });

  it("lists the cards having at least one of the searched tags", async () => {
    expect(await listedIds(["back", "front"])).toEqual([
      "back-card",
      "front-card",
    ]);
  });

  it("lists nothing when no card has the searched tag", async () => {
    expect(await listedIds(["unknown"])).toEqual([]);
  });

  it("ignores blank searched tags", async () => {
    expect(await listedIds([" "])).toHaveLength(3);
  });
});
