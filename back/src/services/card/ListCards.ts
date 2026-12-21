import type { Card } from "../../domain/card/Card.js";
import { Tags } from "../../domain/card/Tags.js";
import type { CardRepository } from "../../repositories/CardRepository.js";

export interface ListCardsQuery {
  readonly ownerId: string;
  readonly tags: readonly string[];
}

export class ListCards {
  constructor(private readonly cardRepository: CardRepository) {}

  async execute(query: ListCardsQuery): Promise<Card[]> {
    const cards = await this.cardRepository.findByOwner(query.ownerId);
    const searchedTags = Tags.from(query.tags);
    if (searchedTags.isEmpty()) {
      return cards;
    }
    return cards.filter((card) => card.tags.hasAnyOf(searchedTags));
  }
}
