// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const readPersistedSession = vi.hoisted(() => vi.fn());
const getConnectedWallet = vi.hoisted(() => vi.fn());
const connectWallet = vi.hoisted(() => vi.fn());
const checkNetworkMismatch = vi.hoisted(() => vi.fn());

vi.mock("@/lib/wallet", () => ({
  readPersistedSession,
  getConnectedWallet,
  connectWallet,
  checkNetworkMismatch,
  disconnectWallet: vi.fn(),
}));

vi.mock("@/app/registry/actions", () => ({ refreshRegistry: vi.fn() }));

// Dynamic imports used by RegistryWorkspace — keep them simple in tests.
vi.mock("./RegisterContractForm", () => ({
  default: () => <div data-testid="register-form" />,
}));
vi.mock("./OwnerContracts", () => ({
  default: ({ walletAddress }: { walletAddress: string }) => (
    <div data-testid="owner-contracts">{walletAddress}</div>
  ),
}));
vi.mock("./WalletInfo", () => ({
  default: ({
    onDisconnect,
    walletName,
  }: {
    onDisconnect: () => void;
    walletName: string;
  }) => (
    <div>
      <span>{walletName}</span>
      <button onClick={onDisconnect}>Disconnect wallet</button>
    </div>
  ),
}));

import { setLocale } from "@/lib/i18n";
import RegistryWorkspace from "./RegistryWorkspace";

const OWNER = "GOWNERAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
const session = () => ({
  address: OWNER,
  walletId: "freighter",
  walletName: "Freighter",
  walletIcon: "freighter.svg",
});

beforeEach(() => {
  vi.clearAllMocks();
  readPersistedSession.mockReturnValue(null);
  getConnectedWallet.mockResolvedValue(null);
  connectWallet.mockResolvedValue({ address: OWNER });
  checkNetworkMismatch.mockResolvedValue(null);
});

afterEach(() => {
  cleanup();
  setLocale("en");
});

const listing = <div data-testid="listing">Listing</div>;

describe("RegistryWorkspace", () => {
  it("shows Connect Wallet and the global listing when no wallet is connected", async () => {
    render(<RegistryWorkspace listing={listing} />);

    expect(await screen.findByRole("button", { name: /connect wallet/i })).toBeTruthy();
    expect(screen.getByTestId("listing")).toBeTruthy();
  });

  it("disables My Contracts tab until a wallet connects", async () => {
    render(<RegistryWorkspace listing={listing} />);

    await screen.findByRole("button", { name: /connect wallet/i });
    expect(
      screen.getByRole("tab", { name: /my contracts/i }).hasAttribute("disabled"),
    ).toBe(true);
  });

  it("shows the owner dashboard after a successful wallet connection", async () => {
    getConnectedWallet.mockResolvedValue(session());
    render(<RegistryWorkspace listing={listing} />);

    await userEvent.click(await screen.findByRole("button", { name: /connect wallet/i }));

    expect(await screen.findByTestId("owner-contracts")).toBeTruthy();
  });

  it("shows a connect error when the wallet refuses", async () => {
    connectWallet.mockResolvedValue({ error: "User rejected" });
    render(<RegistryWorkspace listing={listing} />);

    await userEvent.click(await screen.findByRole("button", { name: /connect wallet/i }));

    expect((await screen.findByRole("alert")).textContent).toContain("User rejected");
  });

  it("restores a persisted wallet session without calling connectWallet", async () => {
    readPersistedSession.mockReturnValue({ address: OWNER, walletId: "freighter" });
    getConnectedWallet.mockResolvedValue(session());
    render(<RegistryWorkspace listing={listing} />);

    expect(await screen.findByText("Freighter")).toBeTruthy();
    expect(connectWallet).not.toHaveBeenCalled();
  });

  it("translates labels, tabs and connect failures into the active locale", async () => {
    setLocale("de");
    connectWallet.mockRejectedValue(new Error("boom"));
    render(<RegistryWorkspace listing={listing} />);

    expect(
      await screen.findByRole("heading", { name: "Vertrag registrieren" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("tab", { name: "Meine Verträge" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("tab", { name: "Kürzlich registriert" }),
    ).toBeTruthy();
    await userEvent.click(
      screen.getByRole("button", { name: "Wallet verbinden" }),
    );

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Verbindung mit Ihrem Wallet konnte nicht hergestellt werden.",
    );
  });
});
