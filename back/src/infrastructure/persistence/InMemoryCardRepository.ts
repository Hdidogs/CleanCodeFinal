import type { CardRepository } from "../../application/card/CardRepository.js";
import type { Card } from "../../domain/card/Card.js";

export class InMemoryCardRepository implements CardRepository {
  private readonly cardsById = new Map<string, Card>();

  async save(card: Card): Promise<void> {
    this.cardsById.set(card.id, card);
  }

  async findByOwner(ownerId: string): Promise<Card[]> {
    return [...this.cardsById.values()].filter(
      (card) => card.ownerId === ownerId,
    );
  }
}
