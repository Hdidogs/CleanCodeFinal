import { apiClient } from "./client";
import type { Metric } from "./types";

export function getMetrics(): Promise<Metric[]> {
  return apiClient.get<Metric[]>("/metrics");
}
