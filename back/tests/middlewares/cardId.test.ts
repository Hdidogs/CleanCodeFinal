import express, { Router } from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import {
  parseCardId,
  requireCard,
  validateCardId,
} from "../../src/middlewares/cardId.js";
import { errorHandler } from "../../src/middlewares/errorHandler.js";
import {
  BadRequestError,
  NotFoundError,
} from "../../src/middlewares/httpErrors.js";

const VALID_ID = "3f2b8a1e-9c4d-4e5f-8a6b-7c8d9e0f1a2b";

describe("parseCardId", () => {
  it("returns a valid UUID unchanged", () => {
    expect(parseCardId(VALID_ID)).toBe(VALID_ID);
  });

  it.each(["", "abc", "3f2b8a1e9c4d4e5f8a6b7c8d9e0f1a2b", 42, undefined])(
    "rejects %s with a BadRequestError",
    (value) => {
      expect(() => parseCardId(value)).toThrow(BadRequestError);
    },
  );
});

describe("requireCard", () => {
  it("returns the found card", () => {
    const card = { id: VALID_ID };
    expect(requireCard(card, VALID_ID)).toBe(card);
  });

  it.each([undefined, null])("throws NotFoundError when card is %s", (card) => {
    expect(() => requireCard(card, VALID_ID)).toThrow(NotFoundError);
  });
});

describe("validateCardId param handler", () => {
  const router = Router();
  router.param("cardId", validateCardId);
  router.get("/cards/:cardId", (request, response) => {
    response.json({ id: request.params.cardId });
  });
  const app = express().use(router).use(errorHandler);

  it("lets valid UUIDs through", async () => {
    const response = await request(app).get(`/cards/${VALID_ID}`);

    expect(response.status).toBe(200);
  });

  it("answers 400 with a message for invalid UUIDs", async () => {
    const response = await request(app).get("/cards/not-a-uuid");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "L'identifiant de fiche doit être un UUID.",
    });
  });
});
