import type { Card } from "../../../domain/card/Card.js";
import type { Level } from "../../../domain/card/Level.js";

export interface CardResponse {
  readonly id: string;
  readonly module: string;
  readonly metric: string;
  readonly threshold: number;
  readonly tags: readonly string[];
  readonly level: Level;
  readonly lastReviewDate: string | null;
}

export function toCardResponse(card: Card): CardResponse {
  return {
    id: card.id,
    module: card.module.value,
    metric: card.metric.code,
    threshold: card.threshold.value,
    tags: card.tags.values,
    level: card.level,
    lastReviewDate: card.lastReviewDate,
  };
}
