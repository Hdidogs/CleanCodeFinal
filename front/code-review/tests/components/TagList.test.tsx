import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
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

describe("TagList with onTagClick", () => {
  it("renders tags as buttons calling the handler", async () => {
    const onTagClick = vi.fn();
    render(<TagList tags={["back", "front"]} onTagClick={onTagClick} />);

    await userEvent.click(screen.getByRole("button", { name: "front" }));

    expect(onTagClick).toHaveBeenCalledWith("front");
  });

  it("renders plain text without handler", () => {
    render(<TagList tags={["back"]} />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
