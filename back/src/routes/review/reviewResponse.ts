import type { Level } from "../../domain/card/Level.js";
import type { Evaluation } from "../../domain/review/evaluate.js";
import type { ReviewOutcome } from "../../domain/review/reviewCard.js";
import type { StartedReviewSession } from "../../services/review/StartReviewSession.js";
import { type CardResponse, toCardResponse } from "../card/cardResponse.js";

export interface ReviewSessionResponse {
  readonly date: string;
  readonly cards: readonly CardResponse[];
}

export interface ReviewOutcomeResponse {
  readonly card: CardResponse;
  readonly evaluation: Evaluation;
  readonly previousLevel: Level;
  readonly waived: boolean;
}

export function toEvaluationResponse(evaluation: Evaluation): Evaluation {
  return {
    measuredValue: evaluation.measuredValue,
    threshold: evaluation.threshold,
    comparison: evaluation.comparison,
    deviationRate: evaluation.deviationRate,
    conformity: evaluation.conformity,
  };
}

export function toReviewSessionResponse(
  session: StartedReviewSession,
): ReviewSessionResponse {
  return { date: session.date, cards: session.cards.map(toCardResponse) };
}

export function toReviewOutcomeResponse(
  outcome: ReviewOutcome,
): ReviewOutcomeResponse {
  return {
    card: toCardResponse(outcome.card),
    evaluation: toEvaluationResponse(outcome.evaluation),
    previousLevel: outcome.previousLevel,
    waived: outcome.waived,
  };
}
