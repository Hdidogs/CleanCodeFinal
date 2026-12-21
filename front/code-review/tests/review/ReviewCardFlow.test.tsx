import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../../src/api/client";
import * as reviewApi from "../../src/api/reviewApi";
import { ToastProvider } from "../../src/notifications/ToastProvider";
import { ReviewCardFlow } from "../../src/review/ReviewCardFlow";
import { card, complexity, evaluation } from "./fixtures";

vi.mock("../../src/api/reviewApi");

const onReviewed = vi.fn();
const onNext = vi.fn();

function renderFlow(position = 1, total = 2) {
  render(
    <ToastProvider>
      <ReviewCardFlow
        card={card("c1", { level: "LEVEL_2" })}
        metric={complexity}
        position={position}
        total={total}
        onReviewed={onReviewed}
        onNext={onNext}
      />
    </ToastProvider>,
  );
}

async function verifyMeasure(value: string) {
  await userEvent.type(screen.getByLabelText("Mesure relevée"), value);
  await userEvent.click(
    screen.getByRole("button", { name: "Vérifier la mesure" }),
  );
}

describe("ReviewCardFlow", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("shows the card being reviewed", () => {
    renderFlow();

    expect(screen.getByText("Fiche 1 / 2")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "src/c1.ts" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Complexité cyclomatique maximale"),
    ).toBeInTheDocument();
    expect(screen.getByText("Niveau 2")).toBeInTheDocument();
  });

  it("evaluates the measure then validates a conform review", async () => {
    vi.mocked(reviewApi.evaluateMeasure).mockResolvedValue(evaluation());
    const outcome = {
      card: card("c1", { level: "LEVEL_3" as const }),
      evaluation: evaluation(),
      previousLevel: "LEVEL_2" as const,
      waived: false,
    };
    vi.mocked(reviewApi.reviewCard).mockResolvedValue(outcome);
    renderFlow();

    await verifyMeasure("8");

    expect(reviewApi.evaluateMeasure).toHaveBeenCalledWith("c1", 8);
    expect(screen.getByText("Conforme")).toBeInTheDocument();
    expect(
      screen.queryByLabelText("Forcer la conformité (dérogation)"),
    ).not.toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Valider la revue" }),
    );

    expect(reviewApi.reviewCard).toHaveBeenCalledWith("c1", {
      measuredValue: 8,
      forceConformity: false,
    });
    expect(onReviewed).toHaveBeenCalledWith(outcome);
    expect(screen.getByLabelText("Récapitulatif")).toHaveTextContent(
      "Niveau 2→Niveau 3",
    );
    expect(screen.getByLabelText("Mesure relevée")).toBeDisabled();

    await userEvent.click(
      screen.getByRole("button", { name: "Fiche suivante" }),
    );
    expect(onNext).toHaveBeenCalled();
  });

  it("shows the deviation and sends the waiver when forced", async () => {
    vi.mocked(reviewApi.evaluateMeasure).mockResolvedValue(
      evaluation({
        measuredValue: 15,
        deviationRate: 0.5,
        conformity: "MAJOR_DEVIATION",
      }),
    );
    vi.mocked(reviewApi.reviewCard).mockResolvedValue({
      card: card("c1", { level: "LEVEL_3" }),
      evaluation: evaluation({ conformity: "MAJOR_DEVIATION" }),
      previousLevel: "LEVEL_2",
      waived: true,
    });
    renderFlow();

    await verifyMeasure("15");
    expect(screen.getByText("50 %")).toBeInTheDocument();
    expect(screen.getByText("retour niveau 1")).toBeInTheDocument();

    await userEvent.click(
      screen.getByLabelText("Forcer la conformité (dérogation)"),
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Valider la revue" }),
    );

    expect(reviewApi.reviewCard).toHaveBeenCalledWith("c1", {
      measuredValue: 15,
      forceConformity: true,
    });
    expect(screen.getByText("Dérogation appliquée")).toBeInTheDocument();
  });

  it("hides the previous evaluation when the measure changes", async () => {
    vi.mocked(reviewApi.evaluateMeasure).mockResolvedValue(evaluation());
    renderFlow();
    await verifyMeasure("8");

    await userEvent.type(screen.getByLabelText("Mesure relevée"), "1");

    expect(screen.queryByText("Conforme")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Valider la revue" }),
    ).not.toBeInTheDocument();
  });

  it("offers to end the session on the last card", async () => {
    vi.mocked(reviewApi.evaluateMeasure).mockResolvedValue(evaluation());
    vi.mocked(reviewApi.reviewCard).mockResolvedValue({
      card: card("c1", { level: "LEVEL_3" }),
      evaluation: evaluation(),
      previousLevel: "LEVEL_2",
      waived: false,
    });
    renderFlow(2, 2);
    await verifyMeasure("8");
    await userEvent.click(
      screen.getByRole("button", { name: "Valider la revue" }),
    );

    expect(
      screen.getByRole("button", { name: "Terminer la session" }),
    ).toBeInTheDocument();
  });

  it("notifies API errors", async () => {
    vi.mocked(reviewApi.evaluateMeasure).mockRejectedValue(
      new ApiError(404, "Fiche introuvable."),
    );
    renderFlow();

    await verifyMeasure("8");

    expect(screen.getByRole("alert")).toHaveTextContent("Fiche introuvable.");
  });
});
