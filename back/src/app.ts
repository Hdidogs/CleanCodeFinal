import { randomUUID } from "node:crypto";
import cors from "cors";
import express, { type Express } from "express";
import type { CardRepository } from "./repositories/CardRepository.js";
import { CreateCard } from "./services/card/CreateCard.js";
import { ListCards } from "./services/card/ListCards.js";
import { ListMetrics } from "./services/metric/ListMetrics.js";
import { createCardRouter } from "./routes/card/cardRouter.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { createMetricRouter } from "./routes/metric/metricRouter.js";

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
