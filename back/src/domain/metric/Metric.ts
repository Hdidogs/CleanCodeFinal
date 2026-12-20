import type { Comparison } from "./Comparison.js";

export interface Metric {
  readonly code: string;
  readonly label: string;
  readonly unit: string;
  readonly comparison: Comparison;
}
