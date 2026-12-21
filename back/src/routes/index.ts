import { randomUUID } from "node:crypto";
import { Router } from "express";
import { localIsoDate } from "../domain/review/calendar.js";
import type { CardRepository } from "../repositories/CardRepository.js";
import type { ReviewSessionRepository } from "../repositories/ReviewSessionRepository.js";
import { CreateCard } from "../services/card/CreateCard.js";
import { ListCards } from "../services/card/ListCards.js";
import { ListMetrics } from "../services/metric/ListMetrics.js";
import { EvaluateMeasure } from "../services/review/EvaluateMeasure.js";
import { RecordReview } from "../services/review/RecordReview.js";
import { StartReviewSession } from "../services/review/StartReviewSession.js";
import { createCardRouter } from "./card/cardRouter.js";
import { createMetricRouter } from "./metric/metricRouter.js";
import { createReviewRouter } from "./review/reviewRouter.js";

export interface AppDependencies {
  readonly cardRepository: CardRepository;
  readonly reviewSessionRepository: ReviewSessionRepository;
  readonly today?: () => string;
}

export function createRoutes(dependencies: AppDependencies): Router {
  const { cardRepository, reviewSessionRepository } = dependencies;
  const router = Router();

  router.use(createMetricRouter(new ListMetrics()));
  router.use(
    createCardRouter(
      new CreateCard(cardRepository, randomUUID),
      new ListCards(cardRepository),
    ),
  );
  router.use(
    createReviewRouter(
      {
        startReviewSession: new StartReviewSession(
          cardRepository,
          reviewSessionRepository,
          randomUUID,
        ),
        evaluateMeasure: new EvaluateMeasure(cardRepository),
        recordReview: new RecordReview(cardRepository, reviewSessionRepository),
      },
      dependencies.today ?? (() => localIsoDate(new Date())),
    ),
  );

  return router;
}
