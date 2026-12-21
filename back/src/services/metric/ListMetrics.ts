import type { Metric } from "../../domain/metric/Metric.js";
import { METRIC_CATALOG } from "../../domain/metric/metricCatalog.js";

export class ListMetrics {
  execute(): readonly Metric[] {
    return METRIC_CATALOG;
  }
}
