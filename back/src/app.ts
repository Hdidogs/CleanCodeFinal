import { randomUUID } from "node:crypto";
import cors from "cors";
import express, { type Express } from "express";
import type { CardRepository } from "./application/card/CardRepository.js";
import { CreateCard } from "./application/card/CreateCard.js";
import { ListCards } from "./application/card/ListCards.js";
import { ListMetrics } from "./application/metric/ListMetrics.js";
import { createCardRouter } from "./infrastructure/http/card/cardRouter.js";
import { errorHandler } from "./infrastructure/http/error/errorHandler.js";
import { createMetricRouter } from "./infrastructure/http/metric/metricRouter.js";

export function createApp(cardRepository: CardRepository): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(createMetricRouter(new ListMetrics()));
  app.use(
    createCardRouter(
      new CreateCard(cardRepository, randomUUID),
      new ListCards(cardRepository),
    ),
  );
  app.use(errorHandler);

  return app;
}
