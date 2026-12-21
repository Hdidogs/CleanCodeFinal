import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ReviewOutcome } from "../../src/api/types";
import { ReviewSummary } from "../../src/review/ReviewSummary";
import { card, evaluation } from "./fixtures";

function outcome(overrides: Partial<ReviewOutcome>): ReviewOutcome {
  return {
    card: card("c1", { level: "LEVEL_3" }),
    evaluation: evaluation(),
    previousLevel: "LEVEL_2",
    waived: false,
    ...overrides,
  };
}

describe("ReviewSummary", () => {
  it("shows the level change", () => {
    render(<ReviewSummary outcome={outcome({})} />);

    const summary = screen.getByLabelText("Récapitulatif");
    expect(summary).toHaveTextContent("Niveau 2→Niveau 3");
    expect(summary).not.toHaveClass("review-summary--stabilized");
    expect(screen.queryByText("Dérogation appliquée")).not.toBeInTheDocument();
  });

  it("highlights a card leaving the system", () => {
    render(
      <ReviewSummary
        outcome={outcome({
          card: card("c1", { level: "STABILIZED" }),
          previousLevel: "LEVEL_6",
        })}
      />,
    );

    expect(screen.getByLabelText("Récapitulatif")).toHaveClass(
      "review-summary--stabilized",
    );
    expect(
      screen.getByText("Stabilisée / Sortie du système"),
    ).toBeInTheDocument();
  });

  it("shows the waiver badge", () => {
    render(<ReviewSummary outcome={outcome({ waived: true })} />);

    expect(screen.getByText("Dérogation appliquée")).toBeInTheDocument();
  });
});
