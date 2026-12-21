import type { ErrorRequestHandler } from "express";
import { InvalidCardError } from "../domain/card/InvalidCardError.js";
import { HttpError } from "./httpErrors.js";
import { InvalidRequestError } from "./InvalidRequestError.js";

const UNIQUE_VIOLATION = "23505";

export const errorHandler: ErrorRequestHandler = (
  error,
  _request,
  response,
  _next,
) => {
  if (error instanceof HttpError) {
    response.status(error.status).json({ message: error.message });
    return;
  }
  if (isInvalidInput(error)) {
    response.status(400).json({ message: error.message });
    return;
  }
  if (isMalformedJson(error)) {
    response
      .status(400)
      .json({ message: "Le corps de la requête n'est pas un JSON valide." });
    return;
  }
  if (isUniqueViolation(error)) {
    response
      .status(409)
      .json({ message: "La ressource existe déjà." });
    return;
  }
  console.error(error);
  response.status(500).json({ message: "Une erreur interne est survenue." });
};

function isInvalidInput(error: unknown): error is Error {
  return (
    error instanceof InvalidCardError || error instanceof InvalidRequestError
  );
}

function isMalformedJson(error: unknown): boolean {
  return error instanceof SyntaxError && "body" in error;
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === UNIQUE_VIOLATION
  );
}
