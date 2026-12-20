import type { Card } from "../../domain/card/Card.js";

export interface CardRepository {
  save(card: Card): Promise<void>;
  findByOwner(ownerId: string): Promise<Card[]>;
}
