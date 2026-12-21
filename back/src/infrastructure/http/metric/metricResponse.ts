import type { Comparison } from "../../../domain/metric/Comparison.js";
import type { Metric } from "../../../domain/metric/Metric.js";

export interface MetricResponse {
  readonly code: string;
  readonly label: string;
  readonly unit: string;
  readonly comparison: Comparison;
}

export function toMetricResponse(metric: Metric): MetricResponse {
  return {
    code: metric.code,
    label: metric.label,
    unit: metric.unit,
    comparison: metric.comparison,
  };
}
