import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CardList, formatReviewDate } from "../../src/cards/CardList";
import { card, complexity } from "../review/fixtures";

describe("CardList", () => {
  it("shows module, metric, level, review date and tags of each card", () => {
    render(
      <CardList
        cards={[
          card("a", {
            level: "LEVEL_3",
            lastReviewDate: "2026-12-21",
            tags: ["back"],
          }),
          card("b", { level: "STABILIZED", tags: [] }),
        ]}
        metrics={[complexity]}
        onTagClick={vi.fn()}
      />,
    );

    const [first, second] = within(screen.getByRole("list", { name: "Fiches" }))
      .getAllByRole("listitem")
      .filter((item) => item.classList.contains("card-list__item"));
    expect(first).toHaveTextContent("src/a.ts");
    expect(first).toHaveTextContent("Niveau 3");
    expect(first).toHaveTextContent("Complexité cyclomatique maximale ≤ 10");
    expect(first).toHaveTextContent("Dernière revue : 21/12/2026");
    expect(first).toHaveTextContent("back");
    expect(second).toHaveTextContent("Stabilisée / Sortie du système");
    expect(second).toHaveTextContent("Jamais revue");
  });

  it("forwards tag clicks", async () => {
    const onTagClick = vi.fn();
    render(
      <CardList
        cards={[card("a", { tags: ["back"] })]}
        metrics={[complexity]}
        onTagClick={onTagClick}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "back" }));

    expect(onTagClick).toHaveBeenCalledWith("back");
  });

  it("explains when there is no card", () => {
    render(<CardList cards={[]} metrics={[complexity]} onTagClick={vi.fn()} />);

    expect(screen.getByText("Aucune fiche")).toBeInTheDocument();
  });
});

describe("formatReviewDate", () => {
  it.each([
    ["2026-01-05", "Dernière revue : 05/01/2026"],
    [null, "Jamais revue"],
    [undefined, "Jamais revue"],
  ])("formats %o", (date, expected) => {
    expect(formatReviewDate(date)).toBe(expected);
  });
});
