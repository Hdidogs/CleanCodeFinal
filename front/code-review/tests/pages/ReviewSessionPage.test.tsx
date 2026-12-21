import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../../src/api/client";
import * as metricApi from "../../src/api/metricApi";
import * as reviewApi from "../../src/api/reviewApi";
import { ToastProvider } from "../../src/notifications/ToastProvider";
import { ReviewSessionPage } from "../../src/pages/ReviewSessionPage";
import { card, complexity, evaluation } from "../review/fixtures";

vi.mock("../../src/api/metricApi");
vi.mock("../../src/api/reviewApi");

function renderPage() {
  render(
    <ToastProvider>
      <ReviewSessionPage />
    </ToastProvider>,
  );
}

async function launch() {
  await userEvent.click(
    screen.getByRole("button", { name: "Lancer la session" }),
  );
}

async function reviewCurrentCard(nextLevel: "LEVEL_2" | "LEVEL_3") {
  vi.mocked(reviewApi.reviewCard).mockResolvedValueOnce({
    card: card("x", { level: nextLevel }),
    evaluation: evaluation(),
    previousLevel: "LEVEL_1",
    waived: false,
  });
  await userEvent.type(screen.getByLabelText("Mesure relevée"), "8");
  await userEvent.click(
    screen.getByRole("button", { name: "Vérifier la mesure" }),
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Valider la revue" }),
  );
}

describe("ReviewSessionPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(metricApi.getMetrics).mockResolvedValue([complexity]);
    vi.mocked(reviewApi.evaluateMeasure).mockResolvedValue(evaluation());
  });

  it("explains that today's session was already done on 409", async () => {
    vi.mocked(reviewApi.startReviewSession).mockRejectedValue(
      new ApiError(
        409,
        "Une session de revue a déjà été réalisée pour le 2026-12-22.",
      ),
    );
    renderPage();

    await launch();

    expect(
      screen.getByText("Une session a déjà été réalisée aujourd'hui"),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Lancer la session" }),
    ).not.toBeInTheDocument();
  });

  it("explains that nothing is due on an empty session", async () => {
    vi.mocked(reviewApi.startReviewSession).mockResolvedValue({
      date: "2026-12-22",
      cards: [],
    });
    renderPage();

    await launch();

    expect(
      screen.getByText("Aucune fiche à revoir aujourd'hui"),
    ).toBeInTheDocument();
  });

  it("notifies other errors and lets the user retry", async () => {
    vi.mocked(metricApi.getMetrics).mockRejectedValue(
      new ApiError(0, "Impossible de joindre le serveur."),
    );
    renderPage();

    await launch();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Impossible de joindre le serveur.",
    );
    expect(reviewApi.startReviewSession).not.toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Lancer la session" }),
    ).toBeEnabled();
  });

  it("walks through every card then ends the session", async () => {
    vi.mocked(reviewApi.startReviewSession).mockResolvedValue({
      date: "2026-12-22",
      cards: [card("a"), card("b")],
    });
    renderPage();
    await launch();

    expect(screen.getByText("Fiche 1 / 2")).toBeInTheDocument();
    await reviewCurrentCard("LEVEL_2");
    await userEvent.click(
      screen.getByRole("button", { name: "Fiche suivante" }),
    );

    expect(screen.getByText("Fiche 2 / 2")).toBeInTheDocument();
    expect(screen.getByLabelText("Mesure relevée")).toHaveValue(null);
    await reviewCurrentCard("LEVEL_2");
    await userEvent.click(
      screen.getByRole("button", { name: "Terminer la session" }),
    );

    expect(
      screen.getByText("Session terminée : 2 fiche(s) revue(s) sur 2"),
    ).toBeInTheDocument();
  });

  it("lets the user quit while keeping completed reviews", async () => {
    vi.mocked(reviewApi.startReviewSession).mockResolvedValue({
      date: "2026-12-22",
      cards: [card("a"), card("b"), card("c")],
    });
    renderPage();
    await launch();
    await reviewCurrentCard("LEVEL_2");

    await userEvent.click(
      screen.getByRole("button", { name: "Quitter la session" }),
    );

    expect(
      screen.getByText("Session terminée : 1 fiche(s) revue(s) sur 3"),
    ).toBeInTheDocument();
    expect(reviewApi.reviewCard).toHaveBeenCalledTimes(1);
  });
});
