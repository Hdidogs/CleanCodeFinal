import type { Comparison, Metric } from "../api/types";

export const COMPARISON_SYMBOLS: Record<Comparison, string> = {
  AT_LEAST: "≥",
  AT_MOST: "≤",
};

export function formatThreshold(metric: Metric, threshold: number): string {
  const value = threshold.toLocaleString("fr-FR");
  return metric.unit === "" ? value : `${value} ${metric.unit}`;
}

export function MetricDisplay({
  metric,
  threshold,
}: {
  metric: Metric;
  threshold: number;
}) {
  return (
    <span className="metric-display">
      <span className="metric-display__label">{metric.label}</span>{" "}
      <span className="metric-display__comparison">
        {COMPARISON_SYMBOLS[metric.comparison]}
      </span>{" "}
      <span className="metric-display__threshold">
        {formatThreshold(metric, threshold)}
      </span>
    </span>
  );
}
