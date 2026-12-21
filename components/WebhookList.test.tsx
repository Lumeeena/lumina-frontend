// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { WebhookList, type Webhook } from "./WebhookList";

afterEach(cleanup);

const webhook: Webhook = {
  id: "wh-1",
  url: "https://example.com/webhook",
  events: ["transfer", "mint"],
  active: true,
  createdAt: "2024-01-01T00:00:00Z",
};

describe("WebhookList", () => {
  it("shows an empty state when there are no webhooks", () => {
    render(
      <WebhookList webhooks={[]} onDelete={vi.fn()} onTest={vi.fn()} onToggle={vi.fn()} />,
    );
    expect(screen.getByText(/No webhooks configured/i)).toBeTruthy();
  });

  it("renders webhook URL and event tags", () => {
    render(
      <WebhookList
        webhooks={[webhook]}
        onDelete={vi.fn()}
        onTest={vi.fn()}
        onToggle={vi.fn()}
      />,
    );
    expect(screen.getByText("https://example.com/webhook")).toBeTruthy();
    expect(screen.getByText("transfer")).toBeTruthy();
    expect(screen.getByText("mint")).toBeTruthy();
  });

  it("calls onToggle when the Disable button is clicked", async () => {
    const onToggle = vi.fn();
    const user = userEvent.setup();
    render(
      <WebhookList
        webhooks={[webhook]}
        onDelete={vi.fn()}
        onTest={vi.fn()}
        onToggle={onToggle}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Disable webhook/i }));
    expect(onToggle).toHaveBeenCalledWith("wh-1", false);
  });
});
