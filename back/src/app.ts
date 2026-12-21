import cors from "cors";
import express, { type Express } from "express";
import { errorHandler } from "./middlewares/errorHandler.js";
import { createDocsRouter } from "./routes/docsRouter.js";
import { createHealthRouter } from "./routes/healthRouter.js";
import { type AppDependencies, createRoutes } from "./routes/index.js";

export function createApp(
  dependencies: AppDependencies,
  apiDocument?: object,
): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(createHealthRouter());
  if (apiDocument !== undefined) {
    app.use(createDocsRouter(apiDocument));
  }
  app.use(createRoutes(dependencies));
  app.use(errorHandler);

  return app;
}
