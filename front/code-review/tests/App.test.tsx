import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/App";
import * as cardApi from "../src/api/cardApi";
import * as metricApi from "../src/api/metricApi";

vi.mock("../src/api/cardApi");
vi.mock("../src/api/metricApi");

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("App routes", () => {
  beforeEach(() => {
    vi.mocked(cardApi.listCards).mockResolvedValue([]);
    vi.mocked(metricApi.getMetrics).mockResolvedValue([]);
  });

  it("shows the cards catalogue on /", () => {
    renderAt("/");

    expect(
      screen.getByRole("heading", { name: "Catalogue des fiches" }),
    ).toBeInTheDocument();
  });

  it("shows the review session on /review-sessions", () => {
    renderAt("/review-sessions");

    expect(
      screen.getByRole("heading", { name: "Session de revue" }),
    ).toBeInTheDocument();
  });

  it("navigates between both views from the header", async () => {
    renderAt("/");

    await userEvent.click(screen.getByRole("link", { name: "Session" }));
    expect(
      screen.getByRole("heading", { name: "Session de revue" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Session" })).toHaveClass("active");

    await userEvent.click(screen.getByRole("link", { name: "Mes Fiches" }));
    expect(
      screen.getByRole("heading", { name: "Catalogue des fiches" }),
    ).toBeInTheDocument();
  });

  it("redirects unknown paths to the catalogue", () => {
    renderAt("/inconnu");

    expect(
      screen.getByRole("heading", { name: "Catalogue des fiches" }),
    ).toBeInTheDocument();
  });

  it("links the catalogue to today's session", async () => {
    renderAt("/");

    await userEvent.click(
      screen.getByRole("link", { name: "Démarrer la session du jour" }),
    );

    expect(
      screen.getByRole("heading", { name: "Session de revue" }),
    ).toBeInTheDocument();
  });
});
