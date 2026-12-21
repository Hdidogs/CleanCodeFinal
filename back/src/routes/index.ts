import { randomUUID } from "node:crypto";
import { Router } from "express";
import type { CardRepository } from "../repositories/CardRepository.js";
import { CreateCard } from "../services/card/CreateCard.js";
import { ListCards } from "../services/card/ListCards.js";
import { ListMetrics } from "../services/metric/ListMetrics.js";
import { createCardRouter } from "./card/cardRouter.js";
import { createMetricRouter } from "./metric/metricRouter.js";

export interface AppDependencies {
  readonly cardRepository: CardRepository;
}

export function createRoutes(dependencies: AppDependencies): Router {
  const router = Router();

  router.use(createMetricRouter(new ListMetrics()));
  router.use(
    createCardRouter(
      new CreateCard(dependencies.cardRepository, randomUUID),
      new ListCards(dependencies.cardRepository),
    ),
  );

  return router;
}
