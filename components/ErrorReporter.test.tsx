// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";

const reportError = vi.fn<(error: unknown, source: string) => Promise<void>>();
vi.mock("@/lib/errorReporting", () => ({
  reportError: (error: unknown, source: string) => reportError(error, source),
}));

import ErrorReporter from "./ErrorReporter";

beforeEach(() => {
  reportError.mockReset().mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("ErrorReporter", () => {
  it("reports browser errors and unhandled promise rejections when reporting is configured", () => {
    vi.stubEnv(
      "NEXT_PUBLIC_ERROR_REPORTING_URL",
      "https://errors.example.test",
    );
    render(<ErrorReporter />);

    const error = new Error("boom");
    window.dispatchEvent(new ErrorEvent("error", { message: "boom", error }));

    const rejection = new Error("rejected");
    const rejectionEvent = new Event("unhandledrejection") as Event & {
      reason: unknown;
    };
    rejectionEvent.reason = rejection;
    window.dispatchEvent(rejectionEvent);

    expect(reportError).toHaveBeenCalledWith(error, "error");
    expect(reportError).toHaveBeenCalledWith(rejection, "unhandledrejection");
  });

  it("does not install reporters or report events when reporting is unconfigured", () => {
    vi.stubEnv("NEXT_PUBLIC_ERROR_REPORTING_URL", "");
    render(<ErrorReporter />);

    window.dispatchEvent(new ErrorEvent("error", { message: "ignored" }));

    expect(reportError).not.toHaveBeenCalled();
  });
});
