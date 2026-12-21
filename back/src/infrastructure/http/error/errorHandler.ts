import type { ErrorRequestHandler } from "express";
import { InvalidCardError } from "../../../domain/card/InvalidCardError.js";
import { InvalidRequestError } from "./InvalidRequestError.js";

export const errorHandler: ErrorRequestHandler = (
  error,
  _request,
  response,
  _next,
) => {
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
