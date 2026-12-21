export const METRIC_CODES = [
  "TEST_COVERAGE",
  "CYCLOMATIC_COMPLEXITY",
  "FUNCTION_LENGTH",
  "PARAMETER_COUNT",
  "DUPLICATION_RATE",
] as const;

export type MetricCode = (typeof METRIC_CODES)[number];

export const COMPARISONS = ["AT_LEAST", "AT_MOST"] as const;

export type Comparison = (typeof COMPARISONS)[number];

export const LEVELS = [
  "LEVEL_1",
  "LEVEL_2",
  "LEVEL_3",
  "LEVEL_4",
  "LEVEL_5",
  "LEVEL_6",
  "STABILIZED",
] as const;

export type Level = (typeof LEVELS)[number];

export const CONFORMITIES = [
  "CONFORM",
  "MINOR_DEVIATION",
  "MAJOR_DEVIATION",
] as const;

export type Conformity = (typeof CONFORMITIES)[number];

export interface Metric {
  code: MetricCode;
  label: string;
  unit: string;
  comparison: Comparison;
}

export interface CardUserData {
  module: string;
  metric: MetricCode;
  threshold: number;
  tags?: string[];
}

export interface Card extends CardUserData {
  id: string;
  level: Level;
  lastReviewDate?: string | null;
}

export interface ReviewSessionRequest {
  date?: string;
}

export interface ReviewSession {
  date: string;
  cards: Card[];
}

export interface MeasureRequest {
  measuredValue: number;
}

export interface Evaluation {
  measuredValue: number;
  threshold: number;
  comparison: Comparison;
  deviationRate: number;
  conformity: Conformity;
}

export interface ReviewRequest {
  measuredValue: number;
  forceConformity?: boolean;
}

export interface ReviewOutcome {
  card: Card;
  evaluation: Evaluation;
  previousLevel: Level;
  waived: boolean;
}

export interface Error {
  message: string;
}
