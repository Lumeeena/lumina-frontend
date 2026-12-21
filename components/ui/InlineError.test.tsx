// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { InlineError } from "./InlineError";

afterEach(cleanup);

describe("InlineError — card variant (default)", () => {
  it("renders a role=alert element", () => {
    render(<InlineError message="Data failed to load." />);
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("renders the message", () => {
    render(<InlineError message="Data failed to load." />);
    expect(screen.getByText("Data failed to load.")).toBeTruthy();
  });

  it("renders Try again button when onRetry is provided", () => {
    render(<InlineError message="Oops." onRetry={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  });

  it("calls onRetry when Try again is clicked", () => {
    const onRetry = vi.fn();
    render(<InlineError message="Oops." onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("does not render Try again button when onRetry is omitted", () => {
    render(<InlineError message="Oops." />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("InlineError — banner variant", () => {
  it("renders a role=alert element", () => {
    render(<InlineError variant="banner" message="Sync error." />);
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("renders the message", () => {
    render(<InlineError variant="banner" message="Sync error." />);
    expect(screen.getByText("Sync error.")).toBeTruthy();
  });

  it("renders Try again button when onRetry is provided", () => {
    render(<InlineError variant="banner" message="Sync error." onRetry={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  });

  it("calls onRetry when Try again is clicked", () => {
    const onRetry = vi.fn();
    render(<InlineError variant="banner" message="Sync error." onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});

describe("InlineError — text variant", () => {
  it("renders a role=alert paragraph", () => {
    render(<InlineError variant="text" message="Field error." />);
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("renders the message inline", () => {
    render(<InlineError variant="text" message="Field error." />);
    expect(screen.getByText(/Field error\./)).toBeTruthy();
  });

  it("renders Try again as an inline button when onRetry is provided", () => {
    render(
      <InlineError variant="text" message="Field error." onRetry={vi.fn()} />
    );
    expect(screen.getByRole("button", { name: "Try again." })).toBeTruthy();
  });

  it("calls onRetry when the inline button is clicked", () => {
    const onRetry = vi.fn();
    render(
      <InlineError variant="text" message="Field error." onRetry={onRetry} />
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again." }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
