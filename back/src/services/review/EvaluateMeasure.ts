import type { Evaluation } from "../../domain/review/evaluate.js";
import { evaluateCard } from "../../domain/review/reviewCard.js";
import { requireCard } from "../../middlewares/cardId.js";
import type { CardRepository } from "../../repositories/CardRepository.js";

export interface EvaluateMeasureCommand {
  readonly ownerId: string;
  readonly cardId: string;
  readonly measuredValue: number;
}

export class EvaluateMeasure {
  constructor(private readonly cardRepository: CardRepository) {}

  async execute(command: EvaluateMeasureCommand): Promise<Evaluation> {
    const card = requireCard(
      await this.cardRepository.findById(command.ownerId, command.cardId),
      command.cardId,
    );
    return evaluateCard(card, command.measuredValue);
  }
}
