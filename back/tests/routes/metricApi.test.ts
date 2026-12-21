import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { InMemoryCardRepository } from "../../src/repositories/InMemoryCardRepository.js";
import { InMemoryReviewSessionRepository } from "../../src/repositories/InMemoryReviewSessionRepository.js";

describe("GET /metrics", () => {
  it("returns the five metrics of the contract", async () => {
    const response = await request(
      createApp({
        cardRepository: new InMemoryCardRepository(),
        reviewSessionRepository: new InMemoryReviewSessionRepository(),
      }),
    ).get("/metrics");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      {
        code: "TEST_COVERAGE",
        label: "Couverture de test",
        unit: "%",
        comparison: "AT_LEAST",
      },
      {
        code: "CYCLOMATIC_COMPLEXITY",
        label: "Complexité cyclomatique maximale",
        unit: "",
        comparison: "AT_MOST",
      },
      {
        code: "FUNCTION_LENGTH",
        label: "Longueur maximale d'une fonction",
        unit: "lignes",
        comparison: "AT_MOST",
      },
      {
        code: "PARAMETER_COUNT",
        label: "Nombre maximal de paramètres d'une fonction",
        unit: "",
        comparison: "AT_MOST",
      },
      {
        code: "DUPLICATION_RATE",
        label: "Taux de duplication",
        unit: "%",
        comparison: "AT_MOST",
      },
    ]);
  });
});
