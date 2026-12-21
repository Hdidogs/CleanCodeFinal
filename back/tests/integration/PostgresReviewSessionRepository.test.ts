import { afterAll } from "vitest";
import { Card } from "../../src/domain/card/Card.js";
import { PostgresCardRepository } from "../../src/repositories/PostgresCardRepository.js";
import { PostgresReviewSessionRepository } from "../../src/repositories/PostgresReviewSessionRepository.js";
import {
  CARD_A,
  CARD_B,
  reviewSessionRepositoryContract,
} from "../repositories/reviewSessionRepositoryContract.js";
import { createTestPool, resetDatabase } from "./testDatabase.js";

const pool = createTestPool();

afterAll(async () => {
  await pool.end();
});

reviewSessionRepositoryContract("PostgresReviewSessionRepository", async () => {
  await resetDatabase(pool);
  const cards = new PostgresCardRepository(pool);
  for (const id of [CARD_A, CARD_B]) {
    await cards.save(
      Card.create({
        id,
        ownerId: "anonymous",
        module: "src/a.ts",
        metricCode: "TEST_COVERAGE",
        threshold: 80,
        tags: [],
      }),
    );
  }
  return new PostgresReviewSessionRepository(pool);
});
