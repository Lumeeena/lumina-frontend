// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mockCurrentPushState = vi.hoisted(() => vi.fn());
const mockEnablePush = vi.hoisted(() => vi.fn());
const mockDisablePush = vi.hoisted(() => vi.fn());

vi.mock("@/lib/pushNotifications", () => ({
  VAPID_PUBLIC_KEY: "test-vapid-key",
  currentPushState: mockCurrentPushState,
  enablePush: mockEnablePush,
  disablePush: mockDisablePush,
}));

vi.mock("@/lib/i18n", () => ({
  t: (key: string) => key,
}));

import PushOptIn from "./PushOptIn";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("PushOptIn", () => {
  it("shows the enable button in the default state", async () => {
    mockCurrentPushState.mockResolvedValue("default");
    render(<PushOptIn />);

    const el = await screen.findByTestId("push-state");
    expect(el).toBeInTheDocument();
    expect(screen.getByTestId("push-enable")).toBeInTheDocument();
  });

  it("shows the unsupported message when push is not available", async () => {
    mockCurrentPushState.mockResolvedValue("unsupported");
    render(<PushOptIn />);

    const el = await screen.findByTestId("push-state");
    expect(el.textContent).toBe("pushOptIn.unsupported");
  });

  it("shows the denied message when permission was refused", async () => {
    mockCurrentPushState.mockResolvedValue("denied");
    render(<PushOptIn />);

    const el = await screen.findByTestId("push-state");
    expect(el.textContent).toBe("pushOptIn.denied");
  });

  it("shows a turn-off button when already subscribed", async () => {
    mockCurrentPushState.mockResolvedValue("subscribed");
    render(<PushOptIn />);

    await screen.findByTestId("push-state");
    expect(screen.getByRole("button", { name: "pushOptIn.turnOff" })).toBeInTheDocument();
  });

  it("calls enablePush when the enable button is clicked", async () => {
    mockCurrentPushState.mockResolvedValue("default");
    mockEnablePush.mockResolvedValue("subscribed");
    const user = userEvent.setup();
    render(<PushOptIn />);

    await user.click(await screen.findByTestId("push-enable"));

    expect(mockEnablePush).toHaveBeenCalledTimes(1);
  });

  it("calls disablePush when the turn-off button is clicked", async () => {
    mockCurrentPushState.mockResolvedValue("subscribed");
    mockDisablePush.mockResolvedValue("default");
    const user = userEvent.setup();
    render(<PushOptIn />);

    await user.click(await screen.findByRole("button", { name: "pushOptIn.turnOff" }));

    expect(mockDisablePush).toHaveBeenCalledTimes(1);
  });
});
