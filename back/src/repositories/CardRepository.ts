import type { Card } from "../domain/card/Card.js";

export interface CardRepository {
  save(card: Card): Promise<void>;
  findByOwner(ownerId: string): Promise<Card[]>;
  findById(ownerId: string, id: string): Promise<Card | undefined>;
}
