// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { WebhookForm } from "./WebhookForm";

afterEach(cleanup);

const availableEvents = ["transfer", "mint", "burn"];

describe("WebhookForm", () => {
  it("renders the URL input and submit button", () => {
    render(<WebhookForm onSubmit={vi.fn()} availableEvents={availableEvents} />);
    expect(screen.getByLabelText(/Webhook URL/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Register Webhook/i })).toBeTruthy();
  });

  it("renders available events as checkboxes", () => {
    render(<WebhookForm onSubmit={vi.fn()} availableEvents={availableEvents} />);
    for (const event of availableEvents) {
      expect(screen.getByText(event)).toBeTruthy();
    }
  });

  it("shows an empty-events message when availableEvents is empty", () => {
    render(<WebhookForm onSubmit={vi.fn()} availableEvents={[]} />);
    expect(screen.getByText(/No events available/i)).toBeTruthy();
  });

  it("shows a validation error when submitted without a URL", async () => {
    const user = userEvent.setup();
    render(<WebhookForm onSubmit={vi.fn()} availableEvents={availableEvents} />);
    // Check an event first so only the URL validation triggers
    await user.click(screen.getByText("transfer"));
    await user.click(screen.getByRole("button", { name: /Register Webhook/i }));
    expect(screen.getByText(/Webhook URL is required/i)).toBeTruthy();
  });

  it("calls onSubmit with url and events on valid submission", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<WebhookForm onSubmit={onSubmit} availableEvents={availableEvents} />);

    await user.type(screen.getByLabelText(/Webhook URL/i), "https://example.com/hook");
    await user.click(screen.getByText("transfer"));
    await user.click(screen.getByRole("button", { name: /Register Webhook/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      url: "https://example.com/hook",
      events: ["transfer"],
    });
  });
});
