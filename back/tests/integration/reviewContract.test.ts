import type { Express } from "express";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createContractApp } from "./contractApp.js";
import { createTestPool, resetDatabase } from "./testDatabase.js";

const pool = createTestPool();
const UNKNOWN_ID = "11111111-1111-4111-8111-111111111111";
const DAY_ZERO = "2026-12-01";

function addDays(date: string, days: number): string {
  const time = Date.parse(`${date}T00:00:00Z`) + days * 86_400_000;
  return new Date(time).toISOString().slice(0, 10);
}

describe("OpenAPI contract — review", () => {
  let app: Express;

  beforeEach(async () => {
    await resetDatabase(pool);
    app = createContractApp(pool, () => DAY_ZERO);
  });

  afterAll(async () => {
    await pool.end();
  });

  async function createCard(threshold = 10): Promise<string> {
    const response = await request(app)
      .post("/cards")
      .send({
        module: "src/order/OrderService.ts",
        metric: "CYCLOMATIC_COMPLEXITY",
        threshold,
        tags: ["back"],
      });
    return response.body.id;
  }

  async function startSession(date: string): Promise<string[]> {
    const response = await request(app).post("/review-sessions").send({ date });
    expect(response.status).toBe(201);
    return response.body.cards.map((card: { id: string }) => card.id);
  }

  function review(
    cardId: string,
    measuredValue: number,
    forceConformity?: boolean,
  ) {
    return request(app)
      .patch(`/cards/${cardId}/review`)
      .send(
        forceConformity === undefined
          ? { measuredValue }
          : { measuredValue, forceConformity },
      );
  }

  async function cardLevel(
    cardId: string,
  ): Promise<{ level: string; lastReviewDate: string | null }> {
    const response = await request(app).get("/cards");
    const card = response.body.find(
      (candidate: { id: string }) => candidate.id === cardId,
    );
    return { level: card.level, lastReviewDate: card.lastReviewDate };
  }

  describe("POST /review-sessions", () => {
    it("answers 201 with today's cards, then 409 on the same day", async () => {
      const cardId = await createCard();

      const first = await request(app).post("/review-sessions");
      const second = await request(app).post("/review-sessions");

      expect(first.status).toBe(201);
      expect(first.body.date).toBe(DAY_ZERO);
      expect(first.body.cards.map((card: { id: string }) => card.id)).toEqual([
        cardId,
      ]);
      expect(second.status).toBe(409);
      expect(Object.keys(second.body)).toEqual(["message"]);
    });

    it("answers 201 with an empty list when nothing is due", async () => {
      const response = await request(app)
        .post("/review-sessions")
        .send({ date: DAY_ZERO });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ date: DAY_ZERO, cards: [] });
    });
  });

  describe("POST /cards/{cardId}/evaluation", () => {
    it("answers 200 without changing the card", async () => {
      const cardId = await createCard();

      const response = await request(app)
        .post(`/cards/${cardId}/evaluation`)
        .send({ measuredValue: 12 });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        measuredValue: 12,
        threshold: 10,
        comparison: "AT_MOST",
        deviationRate: 0.2,
        conformity: "MINOR_DEVIATION",
      });
      expect(await cardLevel(cardId)).toEqual({
        level: "LEVEL_1",
        lastReviewDate: null,
      });
    });

    it("answers 400 on an invalid measure and 404 on an unknown card", async () => {
      const cardId = await createCard();

      const invalid = await request(app)
        .post(`/cards/${cardId}/evaluation`)
        .send({ measuredValue: -1 });
      const unknown = await request(app)
        .post(`/cards/${UNKNOWN_ID}/evaluation`)
        .send({ measuredValue: 1 });

      expect(invalid.status).toBe(400);
      expect(Object.keys(invalid.body)).toEqual(["message"]);
      expect(unknown.status).toBe(404);
    });
  });

  describe("PATCH /cards/{cardId}/review", () => {
    it("promotes a conform card", async () => {
      const cardId = await createCard();
      await startSession(DAY_ZERO);

      const response = await review(cardId, 10);

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        card: { id: cardId, level: "LEVEL_2", lastReviewDate: DAY_ZERO },
        evaluation: { conformity: "CONFORM", deviationRate: 0 },
        previousLevel: "LEVEL_1",
        waived: false,
      });
    });

    it("moves a minor deviation (<= 20%) down one level, floored at LEVEL_1", async () => {
      const cardId = await createCard();
      await startSession(DAY_ZERO);
      await review(cardId, 10);
      await startSession(addDays(DAY_ZERO, 2));

      const response = await review(cardId, 12);

      expect(response.body).toMatchObject({
        card: { level: "LEVEL_1" },
        evaluation: { conformity: "MINOR_DEVIATION", deviationRate: 0.2 },
        previousLevel: "LEVEL_2",
      });
    });

    it("sends a major deviation (> 20%) back to LEVEL_1", async () => {
      const cardId = await createCard();
      await startSession(DAY_ZERO);
      await review(cardId, 10);
      await startSession(addDays(DAY_ZERO, 2));
      await review(cardId, 10);
      await startSession(addDays(DAY_ZERO, 5));

      const response = await review(cardId, 13);

      expect(response.body).toMatchObject({
        card: { level: "LEVEL_1" },
        evaluation: { conformity: "MAJOR_DEVIATION" },
        previousLevel: "LEVEL_3",
      });
    });

    it("promotes a waived major deviation", async () => {
      const cardId = await createCard();
      await startSession(DAY_ZERO);

      const response = await review(cardId, 50, true);

      expect(response.body).toMatchObject({
        card: { level: "LEVEL_2" },
        evaluation: { conformity: "MAJOR_DEVIATION" },
        waived: true,
      });
    });

    it("answers 400 for a card outside the session or already reviewed", async () => {
      const cardId = await createCard();

      const outside = await review(cardId, 10);
      await startSession(DAY_ZERO);
      await review(cardId, 10);
      const again = await review(cardId, 10);

      expect(outside.status).toBe(400);
      expect(again.status).toBe(400);
      expect(Object.keys(again.body)).toEqual(["message"]);
    });

    it("answers 404 for an unknown card", async () => {
      const response = await review(UNKNOWN_ID, 10);

      expect(response.status).toBe(404);
    });
  });

  describe("spaced repetition", () => {
    it("respects the [1, 2, 3, 5, 8, 13] intervals up to STABILIZED", async () => {
      const cardId = await createCard();
      let date = DAY_ZERO;
      expect(await startSession(date)).toEqual([cardId]);
      expect((await review(cardId, 10)).body.card.level).toBe("LEVEL_2");

      for (const [interval, expectedLevel] of [
        [2, "LEVEL_3"],
        [3, "LEVEL_4"],
        [5, "LEVEL_5"],
        [8, "LEVEL_6"],
        [13, "STABILIZED"],
      ] as const) {
        expect(await startSession(addDays(date, interval - 1))).toEqual([]);
        date = addDays(date, interval);
        expect(await startSession(date)).toEqual([cardId]);
        expect((await review(cardId, 10)).body.card.level).toBe(expectedLevel);
      }

      expect(await startSession(addDays(date, 100))).toEqual([]);
    });

    it("proposes a LEVEL_1 card again one day later", async () => {
      const cardId = await createCard();
      await startSession(DAY_ZERO);
      await review(cardId, 13);

      expect(await startSession(addDays(DAY_ZERO, 1))).toEqual([cardId]);
    });

    it("carries over unreviewed cards to the next session (J+1)", async () => {
      const reviewed = await createCard();
      const skipped = await createCard();
      expect((await startSession(DAY_ZERO)).sort()).toEqual(
        [reviewed, skipped].sort(),
      );
      await review(reviewed, 10);

      expect(await startSession(addDays(DAY_ZERO, 1))).toEqual([skipped]);
    });
  });
});
