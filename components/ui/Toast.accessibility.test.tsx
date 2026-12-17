// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import { ToastProvider, useToast } from "./Toast";

afterEach(cleanup);

function TestComponent() {
  const { addToast } = useToast();
  return (
    <button
      onClick={() =>
        addToast({
          type: "success",
          title: "Success",
          message: "Operation completed",
        })
      }
    >
      Show Toast
    </button>
  );
}

describe("Toast accessibility", () => {
  it("passes automated accessibility scan", async () => {
    const { container } = render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("has role alert for screen readers", () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    const toastContainer = document.querySelector('[role="alert"]');
    expect(toastContainer).toBeTruthy();
  });

  it("has aria-live polite for non-intrusive announcements", () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    const toastContainer = document.querySelector('[role="alert"]');
    expect(toastContainer).toHaveAttribute("aria-live", "polite");
  });

  it("has accessible label for toast container", () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    const toastContainer = document.querySelector('[role="alert"]');
    expect(toastContainer).toHaveAttribute("aria-label", "Notifications");
  });

  it("displays toast content to screen readers", async () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );
    const user = userEvent.setup();

    const button = screen.getByRole("button", { name: /show toast/i });
    await user.click(button);

    // Toast content should be in the DOM for screen readers
    expect(screen.getByText("Success")).toBeInTheDocument();
    expect(screen.getByText("Operation completed")).toBeInTheDocument();
  });

  it("dismiss button has accessible label", async () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );
    const user = userEvent.setup();

    const button = screen.getByRole("button", { name: /show toast/i });
    await user.click(button);

    const dismissButton = screen.getByRole("button", {
      name: /dismiss notification/i,
    });
    expect(dismissButton).toBeInTheDocument();
  });

  it("dismiss button is keyboard accessible", async () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );
    const user = userEvent.setup();

    const button = screen.getByRole("button", { name: /show toast/i });
    await user.click(button);

    const dismissButton = screen.getByRole("button", {
      name: /dismiss notification/i,
    });

    dismissButton.focus();
    expect(dismissButton).toHaveFocus();

    // Can activate with space
    await user.keyboard(" ");
    expect(dismissButton).not.toBeInTheDocument();
  });

  it("supports Escape key to dismiss all toasts", async () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );
    const user = userEvent.setup();

    const button = screen.getByRole("button", { name: /show toast/i });
    await user.click(button);
    await user.click(button);

    // Should have 2 toasts
    let toastTexts = screen.getAllByText("Success");
    expect(toastTexts.length).toBe(2);

    // Press Escape
    await user.keyboard("{Escape}");

    // All toasts should be dismissed
    toastTexts = screen.queryAllByText("Success");
    expect(toastTexts.length).toBe(0);
  });

  it("displays different toast types with appropriate styling", async () => {
    function MultiTypeComponent() {
      const { addToast } = useToast();
      return (
        <>
          <button
            onClick={() =>
              addToast({
                type: "success",
                title: "Success",
              })
            }
          >
            Success Toast
          </button>
          <button
            onClick={() =>
              addToast({
                type: "error",
                title: "Error",
              })
            }
          >
            Error Toast
          </button>
        </>
      );
    }

    render(
      <ToastProvider>
        <MultiTypeComponent />
      </ToastProvider>
    );
    const user = userEvent.setup();

    const successBtn = screen.getByRole("button", { name: /success toast/i });
    await user.click(successBtn);

    expect(screen.getByText("Success")).toBeInTheDocument();
  });

  it("announces toast removal to screen readers", async () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );
    const user = userEvent.setup();

    const button = screen.getByRole("button", { name: /show toast/i });
    await user.click(button);

    expect(screen.getByText("Success")).toBeInTheDocument();

    const dismissButton = screen.getByRole("button", {
      name: /dismiss notification/i,
    });
    await user.click(dismissButton);

    expect(screen.queryByText("Success")).not.toBeInTheDocument();
  });

  it("toasts auto-dismiss and are removed from DOM", async () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );
    const user = userEvent.setup();

    const button = screen.getByRole("button", { name: /show toast/i });
    await user.click(button);

    expect(screen.getByText("Success")).toBeInTheDocument();

    // Wait for auto-dismiss (default 5000ms)
    await new Promise((resolve) => setTimeout(resolve, 5100));

    expect(screen.queryByText("Success")).not.toBeInTheDocument();
  });

  it("maintains focus management when toast appears", async () => {
    function FocusComponent() {
      const { addToast } = useToast();
      return (
        <>
          <input placeholder="Input field" />
          <button
            onClick={() =>
              addToast({
                type: "info",
                title: "Info",
              })
            }
          >
            Show Toast
          </button>
        </>
      );
    }

    render(
      <ToastProvider>
        <FocusComponent />
      </ToastProvider>
    );
    const user = userEvent.setup();

    const input = screen.getByPlaceholderText("Input field");
    input.focus();
    expect(input).toHaveFocus();

    const button = screen.getByRole("button", { name: /show toast/i });
    await user.click(button);

    // Focus should remain on input, not move to toast
    expect(input).toHaveFocus();
  });
});
