import type { Comparison } from "../metric/Comparison.js";

export type Conformity = "CONFORM" | "MINOR_DEVIATION" | "MAJOR_DEVIATION";

export interface Evaluation {
  readonly measuredValue: number;
  readonly threshold: number;
  readonly comparison: Comparison;
  readonly deviationRate: number;
  readonly conformity: Conformity;
}

export const MINOR_DEVIATION_LIMIT = 0.2;

export function evaluate(
  measuredValue: number,
  threshold: number,
  comparison: Comparison,
): Evaluation {
  if (isConform(measuredValue, threshold, comparison)) {
    return {
      measuredValue,
      threshold,
      comparison,
      deviationRate: 0,
      conformity: "CONFORM",
    };
  }
  const deviationRate = Math.abs(measuredValue - threshold) / threshold;
  return {
    measuredValue,
    threshold,
    comparison,
    deviationRate,
    conformity:
      deviationRate <= MINOR_DEVIATION_LIMIT
        ? "MINOR_DEVIATION"
        : "MAJOR_DEVIATION",
  };
}

function isConform(
  measuredValue: number,
  threshold: number,
  comparison: Comparison,
): boolean {
  return comparison === "AT_LEAST"
    ? measuredValue >= threshold
    : measuredValue <= threshold;
}
