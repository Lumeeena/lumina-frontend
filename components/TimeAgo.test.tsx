// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import TimeAgo from "./TimeAgo";
import { absoluteTime, timeAgo } from "@/lib/formatters";
import { setLocale } from "@/lib/i18n";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  setLocale("en");
});

describe("TimeAgo", () => {
  it("renders a semantic <time> element with relative text, dateTime, title, and aria-label", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-01T12:05:00Z"));
    const iso = "2026-06-01T12:00:00Z";

    const { container } = render(<TimeAgo isoString={iso} />);
    const timeEl = container.querySelector("time");

    expect(timeEl).not.toBeNull();
    expect(timeEl).toHaveAttribute("datetime", iso);

    const expectedRelative = timeAgo(iso);
    const expectedAbsolute = absoluteTime(iso);

    expect(timeEl?.textContent).toBe(expectedRelative);
    expect(timeEl).toHaveAttribute(
      "title",
      `${expectedAbsolute} (your local timezone)`,
    );
    expect(timeEl).toHaveAttribute(
      "aria-label",
      `${expectedRelative}; ${expectedAbsolute} (your local timezone)`,
    );
  });

  it("updates formatted output across seconds, hours, and days when isoString prop changes", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-10T12:00:00Z"));

    const secondsIso = "2026-06-10T11:59:30Z";
    const hoursIso = "2026-06-10T09:00:00Z";
    const daysIso = "2026-06-07T12:00:00Z";

    const { container, rerender } = render(<TimeAgo isoString={secondsIso} />);
    const getTime = () => container.querySelector("time")!;

    expect(getTime().textContent).toBe(timeAgo(secondsIso));
    expect(getTime().getAttribute("datetime")).toBe(secondsIso);

    rerender(<TimeAgo isoString={hoursIso} />);
    expect(getTime().textContent).toBe(timeAgo(hoursIso));
    expect(getTime().getAttribute("datetime")).toBe(hoursIso);

    rerender(<TimeAgo isoString={daysIso} />);
    expect(getTime().textContent).toBe(timeAgo(daysIso));
    expect(getTime().getAttribute("datetime")).toBe(daysIso);
  });

  it("renders the raw ISO timestamp during SSR before client hydration", () => {
    const iso = "2026-06-01T12:00:00Z";
    const html = renderToString(<TimeAgo isoString={iso} />);

    expect(html).toContain(`dateTime="${iso}"`);
    expect(html).toContain(`title="${iso}"`);
    expect(html).toContain(`>${iso}</time>`);
  });
});
