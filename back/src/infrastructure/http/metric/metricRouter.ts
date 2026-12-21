import { Router } from "express";
import type { ListMetrics } from "../../../application/metric/ListMetrics.js";
import { toMetricResponse } from "./metricResponse.js";

export function createMetricRouter(listMetrics: ListMetrics): Router {
  const router = Router();

  router.get("/metrics", (_request, response) => {
    response.json(listMetrics.execute().map(toMetricResponse));
  });

  return router;
}
