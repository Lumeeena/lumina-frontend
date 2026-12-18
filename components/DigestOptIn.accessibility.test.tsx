// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import DigestOptIn from "./DigestOptIn";
import { type DigestStorage } from "@/lib/digestPreferences";

afterEach(cleanup);

function memoryStorage(seed: Record<string, string> = {}) {
  const data = new Map(Object.entries(seed));
  const storage: DigestStorage & { data: Map<string, string> } = {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
  return storage;
}

describe("DigestOptIn accessibility", () => {
  it("passes automated accessibility scan", async () => {
    const { container } = render(<DigestOptIn storage={memoryStorage()} />);
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("has proper semantic structure with section and heading", () => {
    render(<DigestOptIn storage={memoryStorage()} />);

    const section = screen.getByRole("region");
    expect(section).toHaveAttribute("aria-labelledby", "digest-heading");

    const heading = screen.getByRole("heading", { name: "Email digest" });
    expect(heading).toHaveAttribute("id", "digest-heading");
  });

  it("has accessible radio button group with legend", () => {
    render(<DigestOptIn storage={memoryStorage()} />);

    const fieldset = screen.getByRole("group");
    expect(fieldset).toBeInTheDocument();

    const legend = screen.getByText("How often");
    expect(legend.tagName).toBe("LEGEND");
  });

  it("supports keyboard navigation between radio buttons", async () => {
    const user = userEvent.setup();
    render(<DigestOptIn storage={memoryStorage()} />);

    const offRadio = screen.getByRole("radio", { name: "Off" });
    const dailyRadio = screen.getByRole("radio", { name: "Daily" });

    offRadio.focus();
    expect(offRadio).toHaveFocus();

    await user.tab();
    expect(dailyRadio).toHaveFocus();
  });

  it("displays email input with proper labels when frequency is selected", async () => {
    const user = userEvent.setup();
    render(<DigestOptIn storage={memoryStorage()} />);

    const dailyRadio = screen.getByRole("radio", { name: "Daily" });
    await user.click(dailyRadio);

    const emailInput = screen.getByRole("textbox", { name: "Email address" });
    expect(emailInput).toBeInTheDocument();
    expect(emailInput).toHaveAttribute("type", "email");
    expect(emailInput).toHaveAttribute("autoComplete", "email");
  });

  it("sets aria-invalid on email input when there is an error", async () => {
    const user = userEvent.setup();
    render(<DigestOptIn storage={memoryStorage()} />);

    const dailyRadio = screen.getByRole("radio", { name: "Daily" });
    await user.click(dailyRadio);

    const submitButton = screen.getByRole("button", { name: "Save digest settings" });
    await user.click(submitButton);

    const emailInput = screen.getByRole("textbox", { name: "Email address" });
    expect(emailInput).toHaveAttribute("aria-invalid", "true");

    const alert = screen.getByRole("alert");
    expect(alert).toBeInTheDocument();
  });

  it("announces error messages with role='alert'", async () => {
    const user = userEvent.setup();
    render(<DigestOptIn storage={memoryStorage()} />);

    const dailyRadio = screen.getByRole("radio", { name: "Daily" });
    await user.click(dailyRadio);

    const submitButton = screen.getByRole("button", { name: "Save digest settings" });
    await user.click(submitButton);

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Enter an email address");
  });

  it("announces status messages with role='status'", async () => {
    const user = userEvent.setup();
    render(<DigestOptIn storage={memoryStorage()} />);

    const weeklyRadio = screen.getByRole("radio", { name: "Weekly" });
    await user.click(weeklyRadio);

    const emailInput = screen.getByRole("textbox", { name: "Email address" });
    await user.type(emailInput, "test@example.com");

    const submitButton = screen.getByRole("button", { name: "Save digest settings" });
    await user.click(submitButton);

    const status = screen.getByRole("status");
    expect(status).toBeInTheDocument();
    expect(status).toHaveTextContent("Saved");
  });

  it("hides email input when frequency is set to 'Off'", async () => {
    const user = userEvent.setup();
    render(<DigestOptIn storage={memoryStorage()} />);

    const dailyRadio = screen.getByRole("radio", { name: "Daily" });
    await user.click(dailyRadio);

    let emailInput = screen.getByRole("textbox", { name: "Email address" });
    expect(emailInput).toBeInTheDocument();

    const offRadio = screen.getByRole("radio", { name: "Off" });
    await user.click(offRadio);

    emailInput = screen.queryByRole("textbox", { name: "Email address" });
    expect(emailInput).not.toBeInTheDocument();
  });

  it("has accessible submit button", () => {
    render(<DigestOptIn storage={memoryStorage()} />);

    const button = screen.getByRole("button", { name: "Save digest settings" });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute("type", "submit");
  });

  it("supports form submission with keyboard", async () => {
    const user = userEvent.setup();
    const storage = memoryStorage();
    render(<DigestOptIn storage={storage} />);

    const dailyRadio = screen.getByRole("radio", { name: "Daily" });
    await user.click(dailyRadio);

    const emailInput = screen.getByRole("textbox", { name: "Email address" });
    await user.type(emailInput, "test@example.com");

    const submitButton = screen.getByRole("button", { name: "Save digest settings" });
    submitButton.focus();
    expect(submitButton).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(storage.data.size).toBeGreaterThan(0);
  });
});
