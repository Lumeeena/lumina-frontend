// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LanguageSelector from "./LanguageSelector";

afterEach(cleanup);

describe("LanguageSelector", () => {
  it("shows the selected language and reports a new selection", async () => {
    const onChange = vi.fn();
    const languages = [
      { id: "javascript", label: "JavaScript" },
      { id: "python", label: "Python" },
    ];

    render(
      <LanguageSelector selected="javascript" onChange={onChange} languages={languages} />,
    );

    expect(screen.getByRole("group", { name: "Select programming language" })).toBeVisible();
    expect(screen.getByRole("button", { name: "JavaScript" })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("button", { name: "Python" })).not.toHaveAttribute("aria-current");

    await userEvent.setup().click(screen.getByRole("button", { name: "Python" }));

    expect(onChange).toHaveBeenCalledWith("python");
  });

  it("renders safely with no language choices", () => {
    render(<LanguageSelector selected="" onChange={vi.fn()} languages={[]} />);

    expect(screen.getByRole("group", { name: "Select programming language" })).toBeEmptyDOMElement();
  });
});
