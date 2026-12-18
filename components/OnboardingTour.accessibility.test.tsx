// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";

const MESSAGES: Record<string, string> = {
  "onTour.welcomeTitle": "Welcome to Lumina",
  "onTour.welcomeSubtitle": "A quick look around",
  "onTour.closeTour": "Close tour",
  "onTour.skip": "Skip",
  "onTour.next": "Next",
  "onTour.done": "Done",
  "onTour.stepPosition": "Step {current} of {total}",
  "onTour.stepExplorerTitle": "Explorer",
  "onTour.stepExplorerBody": "Look up any account or transaction.",
  "onTour.stepTransactionsTitle": "Transactions",
  "onTour.stepTransactionsBody": "Follow payments as they settle.",
  "onTour.stepEventsTitle": "Events",
  "onTour.stepEventsBody": "Watch contract events live.",
  "onTour.stepGraphqlTitle": "GraphQL",
  "onTour.stepGraphqlBody": "Query the indexer directly.",
  "onTour.stepRegistryTitle": "Registry",
  "onTour.stepRegistryBody": "Find verified contracts.",
};

vi.mock("@/lib/i18n", () => ({
  t: vi.fn((key: string, values?: Record<string, string | number>) =>
    (MESSAGES[key] ?? key).replace(/\{(\w+)\}/g, (_, name: string) =>
      String(values?.[name] ?? ""),
    ),
  ),
}));

import OnboardingTour from "./OnboardingTour";

const STORAGE_KEY = "lumina_onboarding_completed";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(cleanup);

describe("OnboardingTour accessibility", () => {
  it("passes automated accessibility scan", async () => {
    const { container } = render(<OnboardingTour />);
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("has proper dialog semantics", () => {
    render(<OnboardingTour />);
    const dialog = document.querySelector('[role="alertdialog"]');
    expect(dialog).toBeInTheDocument();
  });

  it("dialog has accessible title", () => {
    render(<OnboardingTour />);
    const title = screen.getByRole("heading", { name: "Welcome to Lumina" });
    expect(title).toBeInTheDocument();
  });

  it("all buttons are keyboard accessible", async () => {
    render(<OnboardingTour />);
    const user = userEvent.setup();

    const buttons = screen.getAllByRole("button");
    for (const button of buttons) {
      button.focus();
      expect(button).toHaveFocus();
    }
  });

  it("close button has accessible label", () => {
    render(<OnboardingTour />);
    const closeButton = screen.getByRole("button", { name: "Close tour" });
    expect(closeButton).toHaveAttribute("aria-label");
  });

  it("next and skip buttons have clear labels", () => {
    render(<OnboardingTour />);
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skip" })).toBeInTheDocument();
  });

  it("progress indicator has accessible label", () => {
    render(<OnboardingTour />);
    const progressBar = document.querySelector('[role="progressbar"]');
    expect(progressBar).toBeInTheDocument();
    expect(progressBar).toHaveAttribute("aria-valuenow");
    expect(progressBar).toHaveAttribute("aria-valuemin");
    expect(progressBar).toHaveAttribute("aria-valuemax");
  });

  it("step position text is in live region", () => {
    render(<OnboardingTour />);
    const liveRegion = document.querySelector('[aria-live="polite"]');
    expect(liveRegion).toBeInTheDocument();
    expect(liveRegion).toHaveTextContent(/Step 1 of 5/);
  });

  it("escape key closes the dialog", async () => {
    render(<OnboardingTour />);
    expect(screen.getByRole("heading", { name: "Welcome to Lumina" })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("heading", { name: "Welcome to Lumina" })).not.toBeInTheDocument();
  });

  it("step content is announced on change", async () => {
    render(<OnboardingTour />);
    const user = userEvent.setup();

    const stepTitle1 = screen.getByText("Explorer");
    expect(stepTitle1).toBeInTheDocument();

    const nextButton = screen.getByRole("button", { name: "Next" });
    await user.click(nextButton);

    const stepTitle2 = screen.getByText("Transactions");
    expect(stepTitle2).toBeInTheDocument();
  });

  it("focus is managed within the dialog", () => {
    render(<OnboardingTour />);

    const buttons = screen.getAllByRole("button");
    // All buttons should be focusable within the dialog
    for (const button of buttons) {
      button.focus();
      expect(button).toHaveFocus();
    }
  });

  it("last step button is labeled 'Done'", async () => {
    render(<OnboardingTour />);
    const user = userEvent.setup();

    const nextButton = screen.getByRole("button", { name: "Next" });
    for (let i = 0; i < 4; i++) {
      await user.click(nextButton);
    }

    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
  });
});
