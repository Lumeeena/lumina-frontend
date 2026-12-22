// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ColumnVisibilityMenu } from "./ColumnVisibilityMenu";

afterEach(cleanup);

describe("ColumnVisibilityMenu", () => {
  it("shows the column list and toggles a selected column", async () => {
    const user = userEvent.setup();
    const toggleColumn = vi.fn();
    render(
      <ColumnVisibilityMenu
        columns={[
          { key: "date", label: "Date" },
          { key: "amount", label: "Amount" },
        ]}
        isVisible={(key) => key === "date"}
        toggleColumn={toggleColumn}
        visibleCount={1}
      />,
    );

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Toggle column visibility" }),
    );

    expect(screen.getByText("Show columns (1/2)")).toBeInTheDocument();
    const amount = screen.getByRole("menuitemcheckbox", { name: "Amount" });
    expect(amount).not.toBeChecked();
    await user.click(amount);
    expect(toggleColumn).toHaveBeenCalledWith("amount");

    const date = screen.getByRole("menuitemcheckbox", { name: "Date" });
    expect(date).toBeChecked();
  });

  it("renders an empty menu with a zero-column count", async () => {
    const user = userEvent.setup();
    render(
      <ColumnVisibilityMenu
        columns={[]}
        isVisible={() => false}
        toggleColumn={vi.fn()}
        visibleCount={0}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Toggle column visibility" }),
    );
    expect(screen.getByText("Show columns (0/0)")).toBeInTheDocument();
  });
});
