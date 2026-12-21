import type { CreateCardCommand } from "../../services/card/CreateCard.js";
import { InvalidRequestError } from "../../middlewares/InvalidRequestError.js";

type CardUserData = Omit<CreateCardCommand, "ownerId">;

export function parseCardUserData(body: unknown): CardUserData {
  if (!isObject(body)) {
    throw new InvalidRequestError(
      "Le corps de la requête doit être un objet JSON.",
    );
  }
  return {
    module: parseString(body.module, "module"),
    metricCode: parseString(body.metric, "metric"),
    threshold: parseNumber(body.threshold, "threshold"),
    tags: parseOptionalStrings(body.tags, "tags"),
  };
}

export function parseSearchedTags(tags: unknown): string[] {
  return [tags].flat().filter(isString);
}

function parseString(value: unknown, field: string): string {
  if (!isString(value)) {
    throw new InvalidRequestError(
      `Le champ « ${field} » doit être une chaîne de caractères.`,
    );
  }
  return value;
}

function parseNumber(value: unknown, field: string): number {
  if (typeof value !== "number") {
    throw new InvalidRequestError(`Le champ « ${field} » doit être un nombre.`);
  }
  return value;
}

function parseOptionalStrings(value: unknown, field: string): string[] {
  if (value === undefined) {
    return [];
  }
  if (!Array.isArray(value) || !value.every(isString)) {
    throw new InvalidRequestError(
      `Le champ « ${field} » doit être une liste de chaînes de caractères.`,
    );
  }
  return value;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}
