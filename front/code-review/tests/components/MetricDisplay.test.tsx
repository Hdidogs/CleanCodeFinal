import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Metric } from "../../src/api/types";
import { MetricDisplay } from "../../src/components/MetricDisplay";

const coverage: Metric = {
  code: "TEST_COVERAGE",
  label: "Couverture de test",
  unit: "%",
  comparison: "AT_LEAST",
};

const complexity: Metric = {
  code: "CYCLOMATIC_COMPLEXITY",
  label: "Complexité cyclomatique maximale",
  unit: "",
  comparison: "AT_MOST",
};

describe("MetricDisplay", () => {
  it("formats AT_LEAST metrics with ≥ and their unit", () => {
    const { container } = render(
      <MetricDisplay metric={coverage} threshold={80} />,
    );

    expect(container).toHaveTextContent("Couverture de test ≥ 80 %");
  });

  it("formats AT_MOST metrics with ≤ and no unit when empty", () => {
    const { container } = render(
      <MetricDisplay metric={complexity} threshold={10} />,
    );

    expect(container.textContent).toBe("Complexité cyclomatique maximale ≤ 10");
  });

  it("formats decimal thresholds in French", () => {
    const { container } = render(
      <MetricDisplay metric={coverage} threshold={80.5} />,
    );

    expect(container).toHaveTextContent("≥ 80,5 %");
  });
});
