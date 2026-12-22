// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const copyAsJSON = vi.hoisted(() => vi.fn(async () => true));
const exportToCSV = vi.hoisted(() => vi.fn());

vi.mock("@/lib/exportUtils", () => ({
  copyAsJSON,
  exportToCSV,
  getExportLimitNote: vi.fn(() => ""),
}));

vi.mock("./AddressQRCode", () => ({
  AddressQRCode: ({ address }: { address: string }) => (
    <div>QR for {address}</div>
  ),
}));

import { EntityActions } from "./EntityActions";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("EntityActions", () => {
  it("copies the entity and shows confirmation", async () => {
    const user = userEvent.setup();
    const entity = { id: "tx-1" };
    render(<EntityActions entity={entity} entityType="transaction" />);

    await user.click(
      screen.getByRole("button", { name: "Copy transaction as JSON" }),
    );

    expect(copyAsJSON).toHaveBeenCalledWith(entity, "transaction");
    expect(await screen.findByText("Copied!")).toBeInTheDocument();
  });

  it("exports rows when CSV props are present", async () => {
    const user = userEvent.setup();
    const data = [{ id: "1", amount: "100" }];
    render(
      <EntityActions
        entity={{ id: "tx-1" }}
        entityType="transaction"
        data={data}
        columns={["id", "amount"]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Export as CSV" }));
    expect(exportToCSV).toHaveBeenCalledWith(
      data,
      ["id", "amount"],
      "transaction-export.csv",
    );
  });

  it("toggles the QR code for an addressed entity", async () => {
    const user = userEvent.setup();
    render(
      <EntityActions
        entity={{ id: "account-1" }}
        entityType="account"
        address="GACCOUNT"
      />,
    );

    const qrButton = screen.getByRole("button", { name: "Toggle QR code" });
    expect(qrButton).toHaveAttribute("aria-expanded", "false");
    await user.click(qrButton);
    expect(qrButton).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("QR for GACCOUNT")).toBeInTheDocument();
  });

  it("omits unavailable optional actions", () => {
    render(<EntityActions entity={{ id: "tx-1" }} entityType="transaction" />);

    expect(
      screen.queryByRole("button", { name: "Export as CSV" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Toggle QR code" }),
    ).not.toBeInTheDocument();
  });
});
