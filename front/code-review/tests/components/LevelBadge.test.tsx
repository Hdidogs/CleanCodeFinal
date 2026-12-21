import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Level } from "../../src/api/types";
import { LevelBadge } from "../../src/components/LevelBadge";

function doneSteps(container: HTMLElement): number {
  return container.querySelectorAll(".level-badge__step--done").length;
}

describe("LevelBadge", () => {
  it.each([1, 2, 3, 4, 5, 6])(
    "shows level %i with matching progression",
    (rank) => {
      const { container } = render(
        <LevelBadge level={`LEVEL_${rank}` as Level} />,
      );

      expect(screen.getByText(`Niveau ${rank}`)).toBeInTheDocument();
      expect(container.querySelectorAll(".level-badge__step")).toHaveLength(6);
      expect(doneSteps(container)).toBe(rank);
    },
  );

  it("shows STABILIZED with a distinct style and no progression", () => {
    const { container } = render(<LevelBadge level="STABILIZED" />);

    const badge = screen.getByText("Stabilisée / Sortie du système");
    expect(badge).toHaveClass("level-badge--stabilized");
    expect(container.querySelectorAll(".level-badge__step")).toHaveLength(0);
  });
});
