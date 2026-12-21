import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { TagInput } from "../../src/cards/TagInput";

function Harness({ initial = [] }: { initial?: string[] }) {
  const [tags, setTags] = useState(initial);
  return <TagInput tags={tags} onChange={setTags} />;
}

function chips(): string[] {
  return screen
    .queryAllByRole("listitem")
    .map((item) => item.textContent?.replace("×", "") ?? "");
}

describe("TagInput", () => {
  it("adds a trimmed tag on Enter", async () => {
    render(<Harness />);

    await userEvent.type(
      screen.getByLabelText("Nouveau tag"),
      "  back {Enter}",
    );

    expect(chips()).toEqual(["back"]);
    expect(screen.getByLabelText("Nouveau tag")).toHaveValue("");
  });

  it("adds tags on comma and with the button", async () => {
    render(<Harness />);

    await userEvent.type(screen.getByLabelText("Nouveau tag"), "back,front");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));

    expect(chips()).toEqual(["back", "front"]);
  });

  it("ignores empty and duplicate tags", async () => {
    render(<Harness initial={["back"]} />);

    await userEvent.type(
      screen.getByLabelText("Nouveau tag"),
      "   {Enter}back{Enter}",
    );

    expect(chips()).toEqual(["back"]);
  });

  it("removes a tag", async () => {
    render(<Harness initial={["back", "front"]} />);

    await userEvent.click(screen.getByRole("button", { name: "Retirer back" }));

    expect(chips()).toEqual(["front"]);
  });
});
