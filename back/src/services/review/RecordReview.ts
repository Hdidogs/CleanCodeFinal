import {
  type ReviewOutcome,
  reviewCard,
} from "../../domain/review/reviewCard.js";
import { requireCard } from "../../middlewares/cardId.js";
import { BadRequestError } from "../../middlewares/httpErrors.js";
import type { CardRepository } from "../../repositories/CardRepository.js";
import type { ReviewSessionRepository } from "../../repositories/ReviewSessionRepository.js";

export interface RecordReviewCommand {
  readonly ownerId: string;
  readonly cardId: string;
  readonly measuredValue: number;
  readonly forceConformity: boolean;
}

export class RecordReview {
  constructor(
    private readonly cardRepository: CardRepository,
    private readonly reviewSessionRepository: ReviewSessionRepository,
  ) {}

  async execute(command: RecordReviewCommand): Promise<ReviewOutcome> {
    const card = requireCard(
      await this.cardRepository.findById(command.ownerId, command.cardId),
      command.cardId,
    );
    const session = await this.reviewSessionRepository.findLatest();
    if (session === null || !session.contains(card.id)) {
      throw new BadRequestError(
        "La fiche ne fait pas partie de la session de revue du jour.",
      );
    }
    if (session.isReviewed(card.id)) {
      throw new BadRequestError(
        "La fiche a déjà été évaluée dans la session de revue du jour.",
      );
    }
    const outcome = reviewCard(
      card,
      command.measuredValue,
      command.forceConformity,
      session.date,
    );
    await this.cardRepository.save(outcome.card);
    await this.reviewSessionRepository.markReviewed(session.id, card.id);
    return outcome;
  }
}
