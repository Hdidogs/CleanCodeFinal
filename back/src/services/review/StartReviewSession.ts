import type { Card } from "../../domain/card/Card.js";
import { ReviewSession } from "../../domain/review/ReviewSession.js";
import { ConflictError } from "../../middlewares/httpErrors.js";
import type { CardRepository } from "../../repositories/CardRepository.js";
import type { ReviewSessionRepository } from "../../repositories/ReviewSessionRepository.js";

export interface StartReviewSessionCommand {
  readonly ownerId: string;
  readonly date: string;
}

export interface StartedReviewSession {
  readonly date: string;
  readonly cards: readonly Card[];
}

export class StartReviewSession {
  constructor(
    private readonly cardRepository: CardRepository,
    private readonly reviewSessionRepository: ReviewSessionRepository,
    private readonly generateId: () => string,
  ) {}

  async execute(
    command: StartReviewSessionCommand,
  ): Promise<StartedReviewSession> {
    if (await this.reviewSessionRepository.existsForDate(command.date)) {
      throw new ConflictError(
        `Une session de revue a déjà été réalisée pour le ${command.date}.`,
      );
    }
    const { session, cards } = ReviewSession.start(
      this.generateId(),
      command.date,
      await this.cardRepository.findByOwner(command.ownerId),
      await this.reviewSessionRepository.findLatestBefore(command.date),
    );
    await this.reviewSessionRepository.create(session);
    return { date: session.date, cards };
  }
}
