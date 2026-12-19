// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const refreshRegistry = vi.fn();
vi.mock("@/app/registry/actions", () => ({ refreshRegistry }));

import RegistryRefresh from "./RegistryRefresh";

beforeEach(() => {
  refreshRegistry.mockReset().mockResolvedValue(undefined);
});

afterEach(cleanup);

describe("RegistryRefresh", () => {
  it("renders a Retry button", () => {
    render(<RegistryRefresh />);

    expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
  });

  it("calls refreshRegistry when clicked", async () => {
    const user = userEvent.setup();
    render(<RegistryRefresh />);

    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(refreshRegistry).toHaveBeenCalledTimes(1);
  });
});
