import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { Card } from "../../src/domain/card/Card.js";
import { PostgresCardRepository } from "../../src/repositories/PostgresCardRepository.js";
import { createTestPool, resetDatabase } from "./testDatabase.js";

const pool = createTestPool();
const repository = new PostgresCardRepository(pool);

const newCard = {
  id: "3f0c8a52-6d0e-4b1a-9a53-0d3b7f5f2c11",
  ownerId: "anonymous",
  module: "src/order/OrderService.ts",
  metricCode: "TEST_COVERAGE",
  threshold: 80.5,
  tags: ["back", "domain"],
};

describe("PostgresCardRepository", () => {
  beforeEach(async () => {
    await resetDatabase(pool);
  });

  afterAll(async () => {
    await pool.end();
  });

  it("finds nothing in an empty database", async () => {
    expect(await repository.findByOwner("anonymous")).toEqual([]);
  });

  it("saves and finds a new card", async () => {
    await repository.save(Card.create(newCard));

    const [found] = await repository.findByOwner("anonymous");

    expect(found).toEqual(Card.create(newCard));
  });

  it("updates an existing card on save", async () => {
    await repository.save(Card.create(newCard));
    const reviewed = Card.restore({
      ...newCard,
      level: "LEVEL_2",
      lastReviewDate: "2026-12-21",
    });

    await repository.save(reviewed);

    expect(await repository.findByOwner("anonymous")).toEqual([reviewed]);
  });

  it("returns last review dates as YYYY-MM-DD strings", async () => {
    await repository.save(
      Card.restore({
        ...newCard,
        level: "LEVEL_3",
        lastReviewDate: "2026-01-31",
      }),
    );

    const [found] = await repository.findByOwner("anonymous");

    expect(found?.lastReviewDate).toBe("2026-01-31");
  });

  it("finds a card by id", async () => {
    await repository.save(Card.create(newCard));

    expect(await repository.findById("anonymous", newCard.id)).toEqual(
      Card.create(newCard),
    );
    expect(
      await repository.findById(
        "anonymous",
        "11111111-1111-4111-8111-111111111111",
      ),
    ).toBeUndefined();
  });
});
