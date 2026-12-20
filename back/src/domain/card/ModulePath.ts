import { InvalidCardError } from "./InvalidCardError.js";

export class ModulePath {
  private constructor(readonly value: string) {}

  static from(path: string): ModulePath {
    const trimmedPath = path.trim();
    if (trimmedPath === "") {
      throw new InvalidCardError("Le module ne doit pas être vide.");
    }
    return new ModulePath(trimmedPath);
  }
}
