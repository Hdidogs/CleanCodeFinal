import { InvalidCardError } from "./InvalidCardError.js";

export class Threshold {
  private constructor(readonly value: number) {}

  static from(value: number): Threshold {
    if (!Number.isFinite(value) || value <= 0) {
      throw new InvalidCardError(
        "Le seuil doit être un nombre strictement positif.",
      );
    }
    return new Threshold(value);
  }
}
