import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TagFilter } from "../../src/cards/TagFilter";

describe("TagFilter", () => {
  it("marks selected tags as pressed", () => {
    render(
      <TagFilter
        availableTags={["back", "front"]}
        selectedTags={["front"]}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "back" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getByRole("button", { name: "front" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("adds and removes tags from the selection", async () => {
    const onChange = vi.fn();
    render(
      <TagFilter
        availableTags={["back", "front"]}
        selectedTags={["front"]}
        onChange={onChange}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "back" }));
    await userEvent.click(screen.getByRole("button", { name: "front" }));

    expect(onChange).toHaveBeenNthCalledWith(1, ["front", "back"]);
    expect(onChange).toHaveBeenNthCalledWith(2, []);
  });

  it("resets the filter", async () => {
    const onChange = vi.fn();
    render(
      <TagFilter
        availableTags={["back"]}
        selectedTags={["back"]}
        onChange={onChange}
      />,
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Réinitialiser le filtre" }),
    );

    expect(onChange).toHaveBeenCalledWith([]);
  });

  it("hides the reset button without selection and renders nothing without tags", () => {
    const { rerender, container } = render(
      <TagFilter
        availableTags={["back"]}
        selectedTags={[]}
        onChange={vi.fn()}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Réinitialiser le filtre" }),
    ).not.toBeInTheDocument();

    rerender(
      <TagFilter availableTags={[]} selectedTags={[]} onChange={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
