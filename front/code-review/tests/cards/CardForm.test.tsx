import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as cardApi from "../../src/api/cardApi";
import { ApiError } from "../../src/api/client";
import { CardForm, validateCard } from "../../src/cards/CardForm";
import { ToastProvider } from "../../src/notifications/ToastProvider";
import { card, complexity, coverage } from "../review/fixtures";

vi.mock("../../src/api/cardApi");

const onCreated = vi.fn();

function renderForm() {
  render(
    <ToastProvider>
      <CardForm metrics={[coverage, complexity]} onCreated={onCreated} />
    </ToastProvider>,
  );
}

async function fill(module: string, threshold: string) {
  if (module !== "") {
    await userEvent.type(screen.getByLabelText("Module"), module);
  }
  if (threshold !== "") {
    await userEvent.type(screen.getByRole("spinbutton"), threshold);
  }
}

function submit() {
  return userEvent.click(
    screen.getByRole("button", { name: "Créer la fiche" }),
  );
}

describe("CardForm", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("offers every metric and shows the rule and unit of the selection", async () => {
    renderForm();

    expect(
      screen.getAllByRole("option").map((option) => option.textContent),
    ).toEqual(["Couverture de test", "Complexité cyclomatique maximale"]);
    expect(screen.getByLabelText("Règle")).toHaveTextContent("mesure ≥ seuil");
    expect(screen.getByLabelText("Unité")).toHaveTextContent("%");

    await userEvent.selectOptions(
      screen.getByLabelText("Métrique"),
      "CYCLOMATIC_COMPLEXITY",
    );

    expect(screen.getByLabelText("Règle")).toHaveTextContent("mesure ≤ seuil");
    expect(screen.queryByLabelText("Unité")).not.toBeInTheDocument();
  });

  it("creates the card, notifies and resets the form", async () => {
    const created = card("new", { metric: "TEST_COVERAGE", threshold: 80 });
    vi.mocked(cardApi.createCard).mockResolvedValue(created);
    renderForm();

    await fill("  src/a.ts ", "80");
    await userEvent.type(screen.getByLabelText("Nouveau tag"), "back{Enter}");
    await submit();

    expect(cardApi.createCard).toHaveBeenCalledWith({
      module: "src/a.ts",
      metric: "TEST_COVERAGE",
      threshold: 80,
      tags: ["back"],
    });
    expect(onCreated).toHaveBeenCalledWith(created);
    expect(screen.getByRole("status")).toHaveTextContent("Fiche créée.");
    expect(screen.getByLabelText("Module")).toHaveValue("");
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it.each([
    ["   ", "10", "Le module ne doit pas être vide."],
    ["src/a.ts", "0", "Le seuil doit être un nombre strictement positif."],
    ["src/a.ts", "", "Le seuil doit être un nombre strictement positif."],
  ])(
    "refuses module %o with threshold %o",
    async (module, threshold, message) => {
      renderForm();

      await fill(module, threshold);
      await submit();

      expect(screen.getByText(message)).toBeInTheDocument();
      expect(cardApi.createCard).not.toHaveBeenCalled();
    },
  );

  it("shows API errors", async () => {
    vi.mocked(cardApi.createCard).mockRejectedValue(
      new ApiError(400, "La métrique « X » est inconnue."),
    );
    renderForm();

    await fill("src/a.ts", "10");
    await submit();

    expect(screen.getByRole("alert")).toHaveTextContent(
      "La métrique « X » est inconnue.",
    );
    expect(onCreated).not.toHaveBeenCalled();
  });
});

describe("validateCard", () => {
  it.each([
    ["src/a.ts", "0.5", []],
    [
      "",
      "-1",
      [
        "Le module ne doit pas être vide.",
        "Le seuil doit être un nombre strictement positif.",
      ],
    ],
  ])("validates %o / %o", (module, threshold, expected) => {
    expect(validateCard(module, threshold)).toEqual(expected);
  });
});
