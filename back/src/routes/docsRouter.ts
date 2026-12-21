import { Router } from "express";
import swaggerUi from "swagger-ui-express";

export function createDocsRouter(apiDocument: object): Router {
  const router = Router();

  router.use("/docs", swaggerUi.serve, swaggerUi.setup(apiDocument));

  return router;
}
