import type { Express } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { InMemoryCardRepository } from "../../src/repositories/InMemoryCardRepository.js";
import { InMemoryReviewSessionRepository } from "../../src/repositories/InMemoryReviewSessionRepository.js";

const UNKNOWN_ID = "11111111-1111-4111-8111-111111111111";

describe("Review API", () => {
  let app: Express;
  let cardId: string;

  beforeEach(async () => {
    app = createApp({
      cardRepository: new InMemoryCardRepository(),
      reviewSessionRepository: new InMemoryReviewSessionRepository(),
      today: () => "2026-12-22",
    });
    const created = await request(app).post("/cards").send({
      module: "src/a.ts",
      metric: "CYCLOMATIC_COMPLEXITY",
      threshold: 10,
    });
    cardId = created.body.id;
  });

  describe("POST /review-sessions", () => {
    it("starts today's session by default", async () => {
      const response = await request(app).post("/review-sessions");

      expect(response.status).toBe(201);
      expect(response.body.date).toBe("2026-12-22");
      expect(
        response.body.cards.map((card: { id: string }) => card.id),
      ).toEqual([cardId]);
    });

    it("uses the date of the body", async () => {
      const response = await request(app)
        .post("/review-sessions")
        .send({ date: "2026-12-25" });

      expect(response.body.date).toBe("2026-12-25");
    });

    it("answers 409 for a second session on the same date", async () => {
      await request(app).post("/review-sessions");

      const response = await request(app).post("/review-sessions").send({});

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        message: "Une session de revue a déjà été réalisée pour le 2026-12-22.",
      });
    });

    it.each([
      { date: "22/12/2026" },
      { date: "2026-02-30" },
      { date: 20261222 },
      [1],
    ])("answers 400 for body %o", async (body) => {
      const response = await request(app).post("/review-sessions").send(body);

      expect(response.status).toBe(400);
      expect(Object.keys(response.body)).toEqual(["message"]);
    });
  });

  describe("POST /cards/:cardId/evaluation", () => {
    it("answers 200 with the evaluation", async () => {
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
    });

    it.each([
      {},
      { measuredValue: -1 },
      { measuredValue: "12" },
      { measuredValue: null },
    ])("answers 400 for body %o", async (body) => {
      const response = await request(app)
        .post(`/cards/${cardId}/evaluation`)
        .send(body);

      expect(response.status).toBe(400);
      expect(Object.keys(response.body)).toEqual(["message"]);
    });

    it("answers 400 for an invalid cardId", async () => {
      const response = await request(app)
        .post("/cards/abc/evaluation")
        .send({ measuredValue: 1 });

      expect(response.status).toBe(400);
    });

    it("answers 404 for an unknown card", async () => {
      const response = await request(app)
        .post(`/cards/${UNKNOWN_ID}/evaluation`)
        .send({ measuredValue: 1 });

      expect(response.status).toBe(404);
      expect(Object.keys(response.body)).toEqual(["message"]);
    });
  });

  describe("PATCH /cards/:cardId/review", () => {
    it("answers 200 with the review outcome", async () => {
      await request(app).post("/review-sessions");

      const response = await request(app)
        .patch(`/cards/${cardId}/review`)
        .send({ measuredValue: 8 });

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        card: { id: cardId, level: "LEVEL_2", lastReviewDate: "2026-12-22" },
        evaluation: { conformity: "CONFORM", deviationRate: 0 },
        previousLevel: "LEVEL_1",
        waived: false,
      });
    });

    it("reports waived only when forceConformity is true", async () => {
      await request(app).post("/review-sessions");

      const response = await request(app)
        .patch(`/cards/${cardId}/review`)
        .send({ measuredValue: 30, forceConformity: true });

      expect(response.body).toMatchObject({
        card: { level: "LEVEL_2" },
        waived: true,
      });
    });

    it.each([
      { measuredValue: -1 },
      { measuredValue: 1, forceConformity: "yes" },
    ])("answers 400 for body %o", async (body) => {
      await request(app).post("/review-sessions");

      const response = await request(app)
        .patch(`/cards/${cardId}/review`)
        .send(body);

      expect(response.status).toBe(400);
    });

    it("answers 400 when the card is not in the session", async () => {
      const response = await request(app)
        .patch(`/cards/${cardId}/review`)
        .send({ measuredValue: 8 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        message: "La fiche ne fait pas partie de la session de revue du jour.",
      });
    });

    it("answers 404 for an unknown card", async () => {
      const response = await request(app)
        .patch(`/cards/${UNKNOWN_ID}/review`)
        .send({ measuredValue: 8 });

      expect(response.status).toBe(404);
    });
  });
});
