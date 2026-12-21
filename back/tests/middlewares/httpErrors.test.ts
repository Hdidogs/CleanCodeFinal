import { describe, expect, it } from "vitest";
import {
  BadRequestError,
  ConflictError,
  HttpError,
  NotFoundError,
} from "../../src/middlewares/httpErrors.js";

describe("HTTP errors", () => {
  it.each([
    [new BadRequestError("invalide"), 400, "BadRequestError"],
    [new NotFoundError("introuvable"), 404, "NotFoundError"],
    [new ConflictError("conflit"), 409, "ConflictError"],
  ])("%s carries status %i", (error, status, name) => {
    expect(error).toBeInstanceOf(HttpError);
    expect(error).toBeInstanceOf(Error);
    expect(error.status).toBe(status);
    expect(error.name).toBe(name);
  });

  it("keeps the given message", () => {
    expect(new NotFoundError("Fiche introuvable.").message).toBe(
      "Fiche introuvable.",
    );
  });
});
