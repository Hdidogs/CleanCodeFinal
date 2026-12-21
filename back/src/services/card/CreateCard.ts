import { Card, type NewCard } from "../../domain/card/Card.js";
import type { CardRepository } from "../../repositories/CardRepository.js";

export type CreateCardCommand = Omit<NewCard, "id">;

export class CreateCard {
  constructor(
    private readonly cardRepository: CardRepository,
    private readonly generateId: () => string,
  ) {}

  async execute(command: CreateCardCommand): Promise<Card> {
    const card = Card.create({ ...command, id: this.generateId() });
    await this.cardRepository.save(card);
    return card;
  }
}
