// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ToastProvider, useToast } from "./Toast";

afterEach(cleanup);

function TestComponent() {
  const { addToast, clearAll } = useToast();

  return (
    <div>
      <button onClick={() => addToast({ type: "success", title: "Success", message: "Operation completed" })}>
        Add Success
      </button>
      <button onClick={() => addToast({ type: "error", title: "Error", message: "Something went wrong" })}>
        Add Error
      </button>
      <button onClick={() => addToast({ type: "warning", title: "Warning", message: "Be careful" })}>
        Add Warning
      </button>
      <button onClick={() => addToast({ type: "info", title: "Info", message: "FYI" })}>
        Add Info
      </button>
      <button onClick={() => addToast({ type: "success", title: "No Message" })}>
        Add No Message
      </button>
      <button onClick={clearAll}>Clear All</button>
    </div>
  );
}

describe("Toast", () => {
  it("renders success toast", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    await user.click(screen.getByRole("button", { name: "Add Success" }));
    expect(screen.getByText("Success")).toBeTruthy();
    expect(screen.getByText("Operation completed")).toBeTruthy();
  });

  it("renders error toast", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    await user.click(screen.getByRole("button", { name: "Add Error" }));
    expect(screen.getByText("Error")).toBeTruthy();
    expect(screen.getByText("Something went wrong")).toBeTruthy();
  });

  it("renders warning toast", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    await user.click(screen.getByRole("button", { name: "Add Warning" }));
    expect(screen.getByText("Warning")).toBeTruthy();
    expect(screen.getByText("Be careful")).toBeTruthy();
  });

  it("renders info toast", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    await user.click(screen.getByRole("button", { name: "Add Info" }));
    expect(screen.getByText("Info")).toBeTruthy();
    expect(screen.getByText("FYI")).toBeTruthy();
  });

  it("renders toast without message", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    await user.click(screen.getByRole("button", { name: "Add No Message" }));
    expect(screen.getByText("No Message")).toBeTruthy();
  });

  it("dismisses toast on button click", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    await user.click(screen.getByRole("button", { name: "Add Success" }));
    expect(screen.getByText("Success")).toBeTruthy();

    const dismissButton = screen.getByRole("button", { name: "Dismiss notification" });
    await user.click(dismissButton);

    await waitFor(() => {
      expect(screen.queryByText("Success")).toBeNull();
    });
  });

  it("auto-dismisses toast after duration", async () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Add Success" }));
    expect(screen.getByText("Success")).toBeTruthy();

    // Default duration is 5000ms
    await waitFor(
      () => {
        expect(screen.queryByText("Success")).toBeNull();
      },
      { timeout: 6000 }
    );
  });

  it("clears all toasts", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    await user.click(screen.getByRole("button", { name: "Add Success" }));
    await user.click(screen.getByRole("button", { name: "Add Error" }));
    expect(screen.getByText("Success")).toBeTruthy();
    expect(screen.getByText("Error")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Clear All" }));

    await waitFor(() => {
      expect(screen.queryByText("Success")).toBeNull();
      expect(screen.queryByText("Error")).toBeNull();
    });
  });

  it("dismisses all toasts on Escape key", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    await user.click(screen.getByRole("button", { name: "Add Success" }));
    await user.click(screen.getByRole("button", { name: "Add Error" }));
    expect(screen.getByText("Success")).toBeTruthy();
    expect(screen.getByText("Error")).toBeTruthy();

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByText("Success")).toBeNull();
      expect(screen.queryByText("Error")).toBeNull();
    });
  });

  it("renders live region with polite politeness", () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    const liveRegion = screen.getByLabelText("Notifications");
    expect(liveRegion).toHaveAttribute("role", "alert");
    expect(liveRegion).toHaveAttribute("aria-live", "polite");
  });
});
