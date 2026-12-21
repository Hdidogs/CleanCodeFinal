import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as cardApi from "../../src/api/cardApi";
import { ApiError } from "../../src/api/client";
import * as metricApi from "../../src/api/metricApi";
import type { Card } from "../../src/api/types";
import { ToastProvider } from "../../src/notifications/ToastProvider";
import { CardsPage } from "../../src/pages/CardsPage";
import { card, complexity, coverage } from "../review/fixtures";

vi.mock("../../src/api/cardApi");
vi.mock("../../src/api/metricApi");

const backCard = card("a", { tags: ["back"] });
const frontCard = card("b", { tags: ["front"], level: "LEVEL_4" });

function renderPage() {
  render(
    <MemoryRouter>
      <ToastProvider>
        <CardsPage />
      </ToastProvider>
    </MemoryRouter>,
  );
}

function shownModules(): string[] {
  const list = screen.queryByRole("list", { name: "Fiches" });
  if (list === null) {
    return [];
  }
  return within(list)
    .getAllByRole("listitem")
    .filter((item) => item.classList.contains("card-list__item"))
    .map((item) => item.querySelector("strong")?.textContent ?? "");
}

function serveCards(all: Card[]) {
  vi.mocked(cardApi.listCards).mockImplementation(async (tags = []) =>
    tags.length === 0
      ? all
      : all.filter((candidate) =>
          candidate.tags?.some((tag) => tags.includes(tag)),
        ),
  );
}

describe("CardsPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(metricApi.getMetrics).mockResolvedValue([coverage, complexity]);
    serveCards([backCard, frontCard]);
  });

  it("loads metrics for the form and lists every card", async () => {
    renderPage();

    await waitFor(() =>
      expect(shownModules()).toEqual(["src/a.ts", "src/b.ts"]),
    );
    expect(screen.getAllByRole("option")).toHaveLength(2);
    expect(screen.getByText("Niveau 4")).toBeInTheDocument();
  });

  it("filters by several tags from the filter bar and resets", async () => {
    renderPage();
    const filter = await screen.findByRole("group", {
      name: "Filtrer par tags",
    });

    await userEvent.click(within(filter).getByRole("button", { name: "back" }));
    await waitFor(() => expect(shownModules()).toEqual(["src/a.ts"]));
    expect(cardApi.listCards).toHaveBeenLastCalledWith(["back"]);

    await userEvent.click(
      within(filter).getByRole("button", { name: "front" }),
    );
    await waitFor(() =>
      expect(shownModules()).toEqual(["src/a.ts", "src/b.ts"]),
    );
    expect(cardApi.listCards).toHaveBeenLastCalledWith(["back", "front"]);

    await userEvent.click(
      within(filter).getByRole("button", { name: "Réinitialiser le filtre" }),
    );
    await waitFor(() =>
      expect(shownModules()).toEqual(["src/a.ts", "src/b.ts"]),
    );
    expect(
      within(filter).queryByRole("button", { name: "Réinitialiser le filtre" }),
    ).not.toBeInTheDocument();
  });

  it("filters by clicking a tag of a card", async () => {
    renderPage();
    const list = await screen.findByRole("list", { name: "Fiches" });

    await userEvent.click(within(list).getByRole("button", { name: "front" }));

    await waitFor(() => expect(shownModules()).toEqual(["src/b.ts"]));
    expect(
      within(screen.getByRole("group", { name: "Filtrer par tags" })).getByRole(
        "button",
        { name: "front" },
      ),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("shows a created card immediately with its LEVEL_1 badge", async () => {
    const created = card("c", { tags: [], level: "LEVEL_1" });
    vi.mocked(cardApi.createCard).mockImplementation(async () => {
      serveCards([backCard, frontCard, created]);
      return created;
    });
    renderPage();
    await waitFor(() => expect(shownModules()).toHaveLength(2));

    await userEvent.type(screen.getByLabelText("Module"), "src/c.ts");
    await userEvent.type(screen.getByRole("spinbutton"), "10");
    await userEvent.click(
      screen.getByRole("button", { name: "Créer la fiche" }),
    );

    await waitFor(() =>
      expect(shownModules()).toEqual(["src/a.ts", "src/b.ts", "src/c.ts"]),
    );
    const items = within(screen.getByRole("list", { name: "Fiches" }))
      .getAllByRole("listitem")
      .filter((item) => item.classList.contains("card-list__item"));
    expect(items[2]).toHaveTextContent("Niveau 1");
  });

  it("notifies loading errors", async () => {
    vi.mocked(cardApi.listCards).mockRejectedValue(
      new ApiError(0, "Impossible de joindre le serveur."),
    );
    renderPage();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Impossible de joindre le serveur.",
    );
  });
});
