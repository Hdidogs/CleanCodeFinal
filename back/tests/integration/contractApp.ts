import { fileURLToPath } from "node:url";
import express, { type Express } from "express";
import * as OpenApiValidator from "express-openapi-validator";
import type { Pool } from "pg";
import { createApp } from "../../src/app.js";
import { PostgresCardRepository } from "../../src/repositories/PostgresCardRepository.js";

export const SWAGGER_PATH = fileURLToPath(
  new URL("../../../Swagger.yaml", import.meta.url),
);

export function createContractApp(pool: Pool): Express {
  const app = express();
  app.use(
    OpenApiValidator.middleware({
      apiSpec: SWAGGER_PATH,
      validateRequests: false,
      validateResponses: true,
      ignoreUndocumented: true,
    }),
  );
  app.use(createApp({ cardRepository: new PostgresCardRepository(pool) }));
  return app;
}
