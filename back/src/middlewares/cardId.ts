import type { RequestParamHandler } from "express";
import { BadRequestError, NotFoundError } from "./httpErrors.js";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseCardId(value: unknown): string {
  if (typeof value !== "string" || !UUID_PATTERN.test(value)) {
    throw new BadRequestError("L'identifiant de fiche doit être un UUID.");
  }
  return value;
}

export function requireCard<T>(card: T | undefined | null, cardId: string): T {
  if (card === undefined || card === null) {
    throw new NotFoundError(`La fiche « ${cardId} » est introuvable.`);
  }
  return card;
}

export const validateCardId: RequestParamHandler = (
  _request,
  _response,
  next,
  value,
) => {
  parseCardId(value);
  next();
};
