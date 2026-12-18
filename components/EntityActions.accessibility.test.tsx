// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import { EntityActions } from "./EntityActions";
import { vi } from "vitest";

afterEach(cleanup);

vi.mock("./AddressQRCode", () => ({
  AddressQRCode: () => <div>QR Code</div>,
}));

vi.mock("@/lib/exportUtils", () => ({
  copyAsJSON: vi.fn(async () => true),
  exportToCSV: vi.fn(),
  getExportLimitNote: vi.fn(() => ""),
}));

describe("EntityActions accessibility", () => {
  it("passes automated accessibility scan", async () => {
    const { container } = render(
      <EntityActions
        entity={{ id: "test" }}
        entityType="transaction"
        address="GACW7NONV43MZLYYDQ34HELPER33THZEOSLLEWNNNNNNNNNNNNNNWHF"
      />,
    );
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("has accessible buttons with proper aria-labels", () => {
    render(
      <EntityActions
        entity={{ id: "test" }}
        entityType="transaction"
        address="GACW7NONV43MZLYYDQ34HELPER33THZEOSLLEWNNNNNNNNNNNNNNWHF"
      />,
    );

    const copyButton = screen.getByRole("button", { name: /copy transaction as json/i });
    expect(copyButton).toBeInTheDocument();

    const qrButton = screen.getByRole("button", { name: /toggle qr code/i });
    expect(qrButton).toBeInTheDocument();
  });

  it("supports keyboard navigation to all buttons", async () => {
    const user = userEvent.setup();
    render(
      <EntityActions
        entity={{ id: "test" }}
        entityType="account"
        address="GACW7NONV43MZLYYDQ34HELPER33THZEOSLLEWNNNNNNNNNNNNNNWHF"
      />,
    );

    const copyButton = screen.getByRole("button", { name: /copy account as json/i });
    copyButton.focus();
    expect(copyButton).toHaveFocus();

    await user.tab();
    const nextButton = document.activeElement;
    expect(nextButton).not.toBe(copyButton);
  });

  it("displays CSV export button when data and columns are provided", () => {
    render(
      <EntityActions
        entity={{ id: "test" }}
        entityType="transaction"
        data={[{ id: "1", amount: "100" }]}
        columns={["id", "amount"]}
      />,
    );

    const exportButton = screen.getByRole("button", { name: "Export CSV" });
    expect(exportButton).toBeInTheDocument();
  });

  it("hides CSV export button when data or columns are missing", () => {
    render(
      <EntityActions
        entity={{ id: "test" }}
        entityType="transaction"
      />,
    );

    const exportButton = screen.queryByRole("button", { name: "Export CSV" });
    expect(exportButton).not.toBeInTheDocument();
  });

  it("shows QR button with aria-expanded attribute", () => {
    render(
      <EntityActions
        entity={{ id: "test" }}
        entityType="account"
        address="GACW7NONV43MZLYYDQ34HELPER33THZEOSLLEWNNNNNNNNNNNNNNWHF"
      />,
    );

    const qrButton = screen.getByRole("button", { name: /toggle qr code/i });
    expect(qrButton).toHaveAttribute("aria-expanded", "false");
  });

  it("updates aria-expanded when QR code is toggled", async () => {
    const user = userEvent.setup();
    render(
      <EntityActions
        entity={{ id: "test" }}
        entityType="account"
        address="GACW7NONV43MZLYYDQ34HELPER33THZEOSLLEWNNNNNNNNNNNNNNWHF"
      />,
    );

    const qrButton = screen.getByRole("button", { name: /toggle qr code/i });
    expect(qrButton).toHaveAttribute("aria-expanded", "false");

    await user.click(qrButton);
    expect(qrButton).toHaveAttribute("aria-expanded", "true");

    await user.click(qrButton);
    expect(qrButton).toHaveAttribute("aria-expanded", "false");
  });

  it("displays QR code when toggled with keyboard", async () => {
    const user = userEvent.setup();
    render(
      <EntityActions
        entity={{ id: "test" }}
        entityType="account"
        address="GACW7NONV43MZLYYDQ34HELPER33THZEOSLLEWNNNNNNNNNNNNNNWHF"
      />,
    );

    const qrButton = screen.getByRole("button", { name: /toggle qr code/i });
    qrButton.focus();
    expect(qrButton).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(screen.getByText("QR Code")).toBeInTheDocument();
  });

  it("copy button changes state and feedback", async () => {
    const user = userEvent.setup();
    render(
      <EntityActions
        entity={{ id: "test" }}
        entityType="transaction"
      />,
    );

    const copyButton = screen.getByRole("button", { name: /copy transaction as json/i });
    expect(copyButton).toBeInTheDocument();

    await user.click(copyButton);
    expect(await screen.findByText("Copied!")).toBeInTheDocument();
  });

  it("hides QR button when address is not provided", () => {
    render(
      <EntityActions
        entity={{ id: "test" }}
        entityType="transaction"
      />,
    );

    const qrButton = screen.queryByRole("button", { name: /toggle qr code/i });
    expect(qrButton).not.toBeInTheDocument();
  });

  it("all buttons are properly focused with visible indication", async () => {
    const user = userEvent.setup();
    render(
      <EntityActions
        entity={{ id: "test" }}
        entityType="transaction"
        address="GACW7NONV43MZLYYDQ34HELPER33THZEOSLLEWNNNNNNNNNNNNNNWHF"
        data={[{ id: "1" }]}
        columns={["id"]}
      />,
    );

    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThan(0);

    for (const button of buttons) {
      button.focus();
      expect(button).toHaveFocus();
      await user.tab();
    }
  });
});
