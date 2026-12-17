// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import LanguageSelector from "./LanguageSelector";

afterEach(cleanup);

const languages = [
  { id: "js", label: "JavaScript" },
  { id: "py", label: "Python" },
  { id: "curl", label: "curl" },
];

describe("LanguageSelector accessibility", () => {
  it("passes automated accessibility scan in default state", async () => {
    const { container } = render(
      <LanguageSelector selected="js" onChange={() => {}} languages={languages} />
    );
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("all buttons are keyboard accessible", async () => {
    render(
      <LanguageSelector selected="js" onChange={() => {}} languages={languages} />
    );
    const user = userEvent.setup();

    const buttons = screen.getAllByRole("button");
    for (const button of buttons) {
      button.focus();
      expect(button).toHaveFocus();
      await user.keyboard("{Enter}");
    }
  });

  it("selected button is marked with aria-current", () => {
    render(
      <LanguageSelector selected="js" onChange={() => {}} languages={languages} />
    );

    const jsButton = screen.getByRole("button", { name: "JavaScript" });
    const pyButton = screen.getByRole("button", { name: "Python" });

    expect(jsButton).toHaveAttribute("aria-current", "true");
    expect(pyButton).not.toHaveAttribute("aria-current");
  });

  it("selected button state changes correctly", async () => {
    const handleChange = vi.fn();
    const { rerender } = render(
      <LanguageSelector selected="js" onChange={handleChange} languages={languages} />
    );
    const user = userEvent.setup();

    const pyButton = screen.getByRole("button", { name: "Python" });
    await user.click(pyButton);

    expect(handleChange).toHaveBeenCalledWith("py");

    rerender(
      <LanguageSelector selected="py" onChange={handleChange} languages={languages} />
    );

    expect(screen.getByRole("button", { name: "Python" })).toHaveAttribute(
      "aria-current",
      "true"
    );
    expect(screen.getByRole("button", { name: "JavaScript" })).not.toHaveAttribute(
      "aria-current"
    );
  });

  it("buttons have distinct accessible names", () => {
    render(
      <LanguageSelector selected="js" onChange={() => {}} languages={languages} />
    );

    const buttons = screen.getAllByRole("button");
    const names = buttons.map((btn) => btn.textContent);

    expect(names).toContain("JavaScript");
    expect(names).toContain("Python");
    expect(names).toContain("curl");
  });

  it("supports tab navigation between buttons", async () => {
    render(
      <LanguageSelector selected="js" onChange={() => {}} languages={languages} />
    );
    const user = userEvent.setup();

    const buttons = screen.getAllByRole("button");
    const firstButton = buttons[0];

    firstButton.focus();
    expect(firstButton).toHaveFocus();

    await user.keyboard("{Tab}");
    expect(buttons[1]).toHaveFocus();

    await user.keyboard("{Tab}");
    expect(buttons[2]).toHaveFocus();
  });
});
