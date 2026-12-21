import type { Card } from "../card/Card.js";
import type { Level } from "../card/Level.js";
import { type Evaluation, evaluate } from "./evaluate.js";
import { nextLevel } from "./levelTransition.js";

export interface ReviewOutcome {
  readonly card: Card;
  readonly evaluation: Evaluation;
  readonly previousLevel: Level;
  readonly waived: boolean;
}

export function evaluateCard(card: Card, measuredValue: number): Evaluation {
  return evaluate(measuredValue, card.threshold.value, card.metric.comparison);
}

export function reviewCard(
  card: Card,
  measuredValue: number,
  forceConformity: boolean,
  reviewDate: string,
): ReviewOutcome {
  const evaluation = evaluateCard(card, measuredValue);
  const level = nextLevel(card.level, evaluation.conformity, forceConformity);
  return {
    card: card.reviewed(level, reviewDate),
    evaluation,
    previousLevel: card.level,
    waived: forceConformity,
  };
}
