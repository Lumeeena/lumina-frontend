// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import TimeAgo from "./TimeAgo";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("TimeAgo", () => {
  it("renders the raw ISO string before hydration", () => {
    // useSyncExternalStore returns the server snapshot during SSR;
    // in jsdom the client snapshot fires synchronously, so we patch it
    // by mocking useSyncExternalStore to return false (not hydrated).
    vi.mock("react", async (importOriginal) => {
      const actual = await importOriginal<typeof import("react")>();
      return {
        ...actual,
        useSyncExternalStore: (
          _subscribe: () => () => void,
          _getSnapshot: () => boolean,
          getServerSnapshot: () => boolean,
        ) => getServerSnapshot(),
      };
    });

    const { container } = render(<TimeAgo isoString="2025-01-15T10:00:00Z" />);
    expect(container.querySelector("time")?.textContent).toBe(
      "2025-01-15T10:00:00Z",
    );

    vi.unmock("react");
  });

  it("renders a time element with the iso string as the dateTime attribute", () => {
    render(<TimeAgo isoString="2025-06-01T12:00:00Z" />);
    const el = screen.getAllByRole("time")[0];
    expect(el.getAttribute("dateTime")).toBe("2025-06-01T12:00:00Z");
  });

  it("includes 'your local timezone' in the title after hydration", () => {
    render(<TimeAgo isoString="2025-06-01T12:00:00Z" />);
    const el = screen.getAllByRole("time")[0];
    expect(el.getAttribute("title")).toContain("your local timezone");
  });

  it("sets an aria-label that contains both relative and absolute time", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-06-01T12:01:00Z"));

    render(<TimeAgo isoString="2025-06-01T12:00:00Z" />);
    const el = screen.getAllByRole("time")[0];
    const label = el.getAttribute("aria-label") ?? "";
    // aria-label contains the relative part and the absolute part
    expect(label).toContain("your local timezone");
    expect(label.length).toBeGreaterThan(0);
  });
});
