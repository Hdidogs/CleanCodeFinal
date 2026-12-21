import { isIsoDate } from "../../domain/review/calendar.js";
import { BadRequestError } from "../../middlewares/httpErrors.js";

export interface ReviewRequest {
  readonly measuredValue: number;
  readonly forceConformity: boolean;
}

export function parseMeasuredValue(body: unknown): number {
  const value = isObject(body) ? body.measuredValue : undefined;
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new BadRequestError(
      "Le champ « measuredValue » doit être un nombre positif ou nul.",
    );
  }
  return value;
}

export function parseReviewRequest(body: unknown): ReviewRequest {
  const measuredValue = parseMeasuredValue(body);
  const forceConformity = isObject(body) ? body.forceConformity : undefined;
  if (forceConformity !== undefined && typeof forceConformity !== "boolean") {
    throw new BadRequestError(
      "Le champ « forceConformity » doit être un booléen.",
    );
  }
  return { measuredValue, forceConformity: forceConformity === true };
}

export function parseSessionDate(body: unknown, today: string): string {
  if (body === undefined || body === null) {
    return today;
  }
  if (!isObject(body)) {
    throw new BadRequestError(
      "Le corps de la requête doit être un objet JSON.",
    );
  }
  if (body.date === undefined) {
    return today;
  }
  if (typeof body.date !== "string" || !isIsoDate(body.date)) {
    throw new BadRequestError(
      "Le champ « date » doit être une date au format AAAA-MM-JJ.",
    );
  }
  return body.date;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
