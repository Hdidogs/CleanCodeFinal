import type { Card, Evaluation, Metric } from "../../src/api/types";

export const complexity: Metric = {
  code: "CYCLOMATIC_COMPLEXITY",
  label: "Complexité cyclomatique maximale",
  unit: "",
  comparison: "AT_MOST",
};

export const coverage: Metric = {
  code: "TEST_COVERAGE",
  label: "Couverture de test",
  unit: "%",
  comparison: "AT_LEAST",
};

export function card(id: string, overrides: Partial<Card> = {}): Card {
  return {
    id,
    module: `src/${id}.ts`,
    metric: "CYCLOMATIC_COMPLEXITY",
    threshold: 10,
    tags: ["back"],
    level: "LEVEL_1",
    lastReviewDate: null,
    ...overrides,
  };
}

export function evaluation(overrides: Partial<Evaluation> = {}): Evaluation {
  return {
    measuredValue: 8,
    threshold: 10,
    comparison: "AT_MOST",
    deviationRate: 0,
    conformity: "CONFORM",
    ...overrides,
  };
}
