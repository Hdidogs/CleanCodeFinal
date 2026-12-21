import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  EvaluationResult,
  formatDeviation,
} from "../../src/review/EvaluationResult";
import { complexity, coverage, evaluation } from "./fixtures";

describe("EvaluationResult", () => {
  it("shows a green conform result", () => {
    render(<EvaluationResult evaluation={evaluation()} metric={complexity} />);

    expect(screen.getByText("Conforme")).toHaveClass("evaluation--conform");
  });

  it("compares measure and threshold on a minor deviation", () => {
    const { container } = render(
      <EvaluationResult
        evaluation={evaluation({
          measuredValue: 12,
          deviationRate: 0.2,
          conformity: "MINOR_DEVIATION",
        })}
        metric={complexity}
      />,
    );

    expect(container.firstChild).toHaveClass("evaluation--minor");
    expect(container).toHaveTextContent("Mesure12");
    expect(container).toHaveTextContent("Seuil attendu≤ 10");
    expect(container).toHaveTextContent("Écart20 %");
    expect(container).toHaveTextContent("Impact-1 niveau");
  });

  it("announces a return to level 1 on a major deviation", () => {
    const { container } = render(
      <EvaluationResult
        evaluation={evaluation({
          measuredValue: 50,
          threshold: 80,
          comparison: "AT_LEAST",
          deviationRate: 0.375,
          conformity: "MAJOR_DEVIATION",
        })}
        metric={coverage}
      />,
    );

    expect(container.firstChild).toHaveClass("evaluation--major");
    expect(container).toHaveTextContent("Mesure50 %");
    expect(container).toHaveTextContent("Seuil attendu≥ 80 %");
    expect(container).toHaveTextContent("Écart37,5 %");
    expect(container).toHaveTextContent("Impactretour niveau 1");
  });
});

describe("formatDeviation", () => {
  it.each([
    [0.2, "20 %"],
    [0.375, "37,5 %"],
    [1 / 3, "33,3 %"],
  ])("formats %d as %s", (rate, expected) => {
    expect(formatDeviation(rate)).toBe(expected);
  });
});
