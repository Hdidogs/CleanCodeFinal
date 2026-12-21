export abstract class HttpError extends Error {
  abstract readonly status: number;
}

export class BadRequestError extends HttpError {
  override readonly name = "BadRequestError";
  readonly status = 400;
}

export class NotFoundError extends HttpError {
  override readonly name = "NotFoundError";
  readonly status = 404;
}

export class ConflictError extends HttpError {
  override readonly name = "ConflictError";
  readonly status = 409;
}
