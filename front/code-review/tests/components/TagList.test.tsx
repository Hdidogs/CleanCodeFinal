import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TagList } from "../../src/components/TagList";

describe("TagList", () => {
  it("lists every tag in order", () => {
    render(<TagList tags={["back", "domain"]} />);

    const items = within(
      screen.getByRole("list", { name: "Tags" }),
    ).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual(["back", "domain"]);
  });

  it.each([[[]], [undefined]])("renders nothing for %o", (tags) => {
    const { container } = render(<TagList tags={tags} />);

    expect(container).toBeEmptyDOMElement();
  });
});
