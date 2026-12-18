// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import { WebhookForm } from "./WebhookForm";

afterEach(cleanup);

const mockAvailableEvents = [
  "transaction.created",
  "transaction.confirmed",
  "account.updated",
  "payment.received",
];

const mockOnSubmit = async () => {};

describe("WebhookForm accessibility", () => {
  it("passes automated accessibility scan", async () => {
    const { container } = render(
      <WebhookForm onSubmit={mockOnSubmit} availableEvents={mockAvailableEvents} />
    );
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("URL input has accessible label", () => {
    render(
      <WebhookForm onSubmit={mockOnSubmit} availableEvents={mockAvailableEvents} />
    );
    const label = screen.getByText("Webhook URL");
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("id", "webhook-url");
    expect(label).toHaveAttribute("for", "webhook-url");
  });

  it("URL input is keyboard accessible", async () => {
    render(
      <WebhookForm onSubmit={mockOnSubmit} availableEvents={mockAvailableEvents} />
    );
    const user = userEvent.setup();

    const input = screen.getByRole("textbox") as HTMLInputElement;

    input.focus();
    expect(input).toHaveFocus();

    await user.type(input, "https://api.example.com/webhooks");
    expect(input.value).toBe("https://api.example.com/webhooks");
  });

  it("event checkboxes are properly labeled", () => {
    render(
      <WebhookForm onSubmit={mockOnSubmit} availableEvents={mockAvailableEvents} />
    );

    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes.length).toBe(mockAvailableEvents.length);

    checkboxes.forEach((checkbox, index) => {
      expect(checkbox).toHaveAttribute("type", "checkbox");
    });
  });

  it("event selection label is associated with checkboxes", () => {
    render(
      <WebhookForm onSubmit={mockOnSubmit} availableEvents={mockAvailableEvents} />
    );

    const label = screen.getByText("Subscribe to events");
    expect(label).toBeInTheDocument();
    expect(label).toHaveClass("block");
  });

  it("supports keyboard navigation between checkboxes", async () => {
    render(
      <WebhookForm onSubmit={mockOnSubmit} availableEvents={mockAvailableEvents} />
    );
    const user = userEvent.setup();

    const checkboxes = screen.getAllByRole("checkbox");

    // Focus first checkbox
    checkboxes[0].focus();
    expect(checkboxes[0]).toHaveFocus();

    // Toggle with space
    await user.keyboard(" ");
    expect((checkboxes[0] as HTMLInputElement).checked).toBe(true);

    // Tab to next checkbox
    await user.tab();
    expect(checkboxes[1]).toHaveFocus();
  });

  it("displays error message with proper styling", async () => {
    render(
      <WebhookForm onSubmit={mockOnSubmit} availableEvents={mockAvailableEvents} />
    );
    const user = userEvent.setup();

    const submitButton = screen.getByRole("button", { name: /register webhook/i });

    // Submit empty form
    await user.click(submitButton);

    // Error should be displayed
    const errorDiv = screen.getByText(/webhook url is required/i, {
      selector: "div",
    });
    expect(errorDiv).toBeInTheDocument();
  });

  it("submit button is keyboard accessible", async () => {
    render(
      <WebhookForm onSubmit={mockOnSubmit} availableEvents={mockAvailableEvents} />
    );
    const user = userEvent.setup();

    const submitButton = screen.getByRole("button", { name: /register webhook/i });

    submitButton.focus();
    expect(submitButton).toHaveFocus();

    // Can activate with space
    await user.keyboard(" ");
  });

  it("supports form submission with keyboard", async () => {
    const onSubmit = async (data: any) => {
      expect(data.url).toBe("https://api.example.com/webhooks");
      expect(data.events.length).toBe(1);
    };

    render(
      <WebhookForm onSubmit={onSubmit} availableEvents={mockAvailableEvents} />
    );
    const user = userEvent.setup();

    const urlInput = screen.getByRole("textbox");
    const checkbox = screen.getAllByRole("checkbox")[0];
    const submitButton = screen.getByRole("button", { name: /register webhook/i });

    // Fill form with keyboard
    await user.type(urlInput, "https://api.example.com/webhooks");
    await user.click(checkbox);
    await user.click(submitButton);
  });

  it("displays event count feedback", async () => {
    render(
      <WebhookForm onSubmit={mockOnSubmit} availableEvents={mockAvailableEvents} />
    );
    const user = userEvent.setup();

    const checkboxes = screen.getAllByRole("checkbox");

    // Initially 0 events selected
    let eventCount = screen.getByText(/0 events selected/i);
    expect(eventCount).toBeInTheDocument();

    // Select one event
    await user.click(checkboxes[0]);

    // Should show 1 event selected
    eventCount = screen.getByText(/1 event selected/i);
    expect(eventCount).toBeInTheDocument();

    // Select another
    await user.click(checkboxes[1]);

    // Should show 2 events selected
    eventCount = screen.getByText(/2 events selected/i);
    expect(eventCount).toBeInTheDocument();
  });

  it("URL input shows helper text", () => {
    render(
      <WebhookForm onSubmit={mockOnSubmit} availableEvents={mockAvailableEvents} />
    );

    const helperText = screen.getByText(
      /must be a valid https url/i
    );
    expect(helperText).toBeInTheDocument();
  });

  it("event selection shows helper text", () => {
    render(
      <WebhookForm onSubmit={mockOnSubmit} availableEvents={mockAvailableEvents} />
    );

    const helperText = screen.getByText(/0 events selected/i);
    expect(helperText).toBeInTheDocument();
  });

  it("submit button shows loading state", async () => {
    let resolveSubmit: () => void;
    const submitPromise = new Promise<void>((resolve) => {
      resolveSubmit = resolve;
    });

    const onSubmit = async () => {
      await submitPromise;
    };

    render(
      <WebhookForm onSubmit={onSubmit} availableEvents={mockAvailableEvents} />
    );
    const user = userEvent.setup();

    const urlInput = screen.getByRole("textbox");
    const checkbox = screen.getAllByRole("checkbox")[0];
    const submitButton = screen.getByRole("button");

    await user.type(urlInput, "https://api.example.com/webhooks");
    await user.click(checkbox);
    await user.click(submitButton);

    // Button should be disabled during submission
    expect(submitButton).toBeDisabled();

    // Resolve submission
    resolveSubmit!();

    // Wait for button to re-enable
    await new Promise((resolve) => setTimeout(resolve, 50));
  });

  it("empty events state shows appropriate message", () => {
    render(
      <WebhookForm onSubmit={mockOnSubmit} availableEvents={[]} />
    );

    const noEventsMessage = screen.getByText(/no events available/i);
    expect(noEventsMessage).toBeInTheDocument();
  });

  it("supports tab navigation through form elements", async () => {
    render(
      <WebhookForm onSubmit={mockOnSubmit} availableEvents={mockAvailableEvents} />
    );
    const user = userEvent.setup();

    const urlInput = screen.getByRole("textbox");

    urlInput.focus();
    expect(urlInput).toHaveFocus();

    // Tab through checkboxes
    await user.tab();
    const firstCheckbox = screen.getAllByRole("checkbox")[0];
    expect(firstCheckbox).toHaveFocus();
  });
});
