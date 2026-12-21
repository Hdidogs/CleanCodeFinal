import express, { type Express } from "express";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InvalidCardError } from "../../src/domain/card/InvalidCardError.js";
import { errorHandler } from "../../src/middlewares/errorHandler.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../../src/middlewares/httpErrors.js";

function appThrowing(error: unknown): Express {
  const app = express();
  app.use(express.json());
  app.post("/boom", () => {
    throw error;
  });
  app.use(errorHandler);
  return app;
}

describe("errorHandler", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    [new BadRequestError("Mesure invalide."), 400],
    [new NotFoundError("Fiche introuvable."), 404],
    [new ConflictError("Session déjà réalisée."), 409],
    [new InvalidCardError("Le module ne doit pas être vide."), 400],
  ])("answers %s with status %i and its message only", async (error, status) => {
    const response = await request(appThrowing(error)).post("/boom");

    expect(response.status).toBe(status);
    expect(response.body).toEqual({ message: (error as Error).message });
  });

  it("answers 400 on malformed JSON", async () => {
    const response = await request(appThrowing(new Error()))
      .post("/boom")
      .set("Content-Type", "application/json")
      .send("{ invalide");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Le corps de la requête n'est pas un JSON valide.",
    });
  });

  it("answers 409 on SQL unique violation", async () => {
    const sqlError = Object.assign(new Error("duplicate key value"), {
      code: "23505",
    });

    const response = await request(appThrowing(sqlError)).post("/boom");

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: "La ressource existe déjà." });
  });

  it("never exposes the stack trace of unexpected errors", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await request(
      appThrowing(new Error("secret interne")),
    ).post("/boom");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      message: "Une erreur interne est survenue.",
    });
    expect(response.text).not.toContain("secret interne");
  });
});
