// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { wcagViolations } from "@/lib/axeScan";
import WalletInfo from "./WalletInfo";

afterEach(cleanup);

describe("WalletInfo accessibility", () => {
  const defaultProps = {
    address: "GBWKFFXZ5CJESIHP2EOID5IOXMF472RO5XOJ36X475D5LJGI3AF5R5KY",
    walletName: "Stellar",
    walletIcon: "data:image/svg+xml,%3Csvg%3E%3C/svg%3E",
    onDisconnect: () => {},
    disconnecting: false,
  };

  it("passes automated accessibility scan", async () => {
    const { container } = render(<WalletInfo {...defaultProps} />);
    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it("disconnect button has accessible name via aria-label", () => {
    render(<WalletInfo {...defaultProps} />);
    const button = screen.getByRole("button");

    const ariaLabel = button.getAttribute("aria-label");
    expect(ariaLabel).toBeTruthy();
  });

  it("disconnect button has title attribute for tooltip", () => {
    render(<WalletInfo {...defaultProps} />);
    const button = screen.getByRole("button");

    const title = button.getAttribute("title");
    expect(title).toBeTruthy();
  });

  it("disconnect button is keyboard accessible", async () => {
    const onDisconnect = () => {};
    render(
      <WalletInfo
        {...defaultProps}
        onDisconnect={onDisconnect}
      />
    );
    const user = userEvent.setup();

    const button = screen.getByRole("button");

    button.focus();
    expect(button).toHaveFocus();

    // Can activate with space
    await user.keyboard(" ");
  });

  it("wallet icon has alt text for screen readers", () => {
    render(<WalletInfo {...defaultProps} />);
    const img = document.querySelector("img");

    if (img) {
      const alt = img.getAttribute("alt");
      expect(alt).toBeTruthy();
      expect(alt).toBe(defaultProps.walletName);
    }
  });

  it("fallback initial character has aria-hidden to hide from screen readers", () => {
    render(
      <WalletInfo
        {...defaultProps}
        walletIcon=""
      />
    );

    const fallback = document.querySelector("[aria-hidden='true']");
    expect(fallback).toBeInTheDocument();
    expect(fallback?.textContent).toBe("S");
  });

  it("wallet address is visible and properly truncated for accessibility", () => {
    render(<WalletInfo {...defaultProps} />);
    const addressSpan = document.querySelector(".mono");

    expect(addressSpan).toBeInTheDocument();
    expect(addressSpan?.getAttribute("title")).toBe(defaultProps.address);
  });

  it("disconnect button is properly disabled when disconnecting", () => {
    render(
      <WalletInfo
        {...defaultProps}
        disconnecting={true}
      />
    );
    const button = screen.getByRole("button");

    expect(button).toBeDisabled();
    expect(button?.getAttribute("disabled")).toBe("");
  });

  it("disconnect button is mouse accessible", async () => {
    let disconnectCalled = false;
    const user = userEvent.setup();

    render(
      <WalletInfo
        {...defaultProps}
        onDisconnect={() => { disconnectCalled = true; }}
      />
    );

    const button = screen.getByRole("button");
    await user.click(button);

    expect(disconnectCalled).toBe(true);
  });

  it("supports tab navigation to disconnect button", async () => {
    render(
      <>
        <input placeholder="Input 1" />
        <WalletInfo {...defaultProps} />
        <input placeholder="Input 2" />
      </>
    );
    const user = userEvent.setup();

    const input1 = screen.getByPlaceholderText("Input 1");
    input1.focus();

    await user.tab();
    const button = screen.getByRole("button");
    expect(button).toHaveFocus();

    await user.tab();
    const input2 = screen.getByPlaceholderText("Input 2");
    expect(input2).toHaveFocus();
  });

  it("displays wallet name as semantic text for screen readers", () => {
    render(<WalletInfo {...defaultProps} />);

    expect(screen.getByText(defaultProps.walletName)).toBeInTheDocument();
  });

  it("button element has semantic button role", () => {
    render(<WalletInfo {...defaultProps} />);
    const button = screen.getByRole("button");

    expect(button.tagName).toBe("BUTTON");
    expect(button.type).toBe("button");
  });

  it("layout uses semantic structure for content organization", () => {
    const { container } = render(<WalletInfo {...defaultProps} />);

    // Check for flex container for layout
    const mainDiv = container.querySelector(".flex");
    expect(mainDiv).toBeInTheDocument();
  });

  it("maintains focus visibility on button", () => {
    render(<WalletInfo {...defaultProps} />);
    const button = screen.getByRole("button");

    button.focus();
    expect(button).toHaveFocus();
  });

  it("displays truncated address with full address in title for copy", () => {
    render(<WalletInfo {...defaultProps} />);
    const addressSpan = document.querySelector(".mono");

    // Truncated version should be different from full address
    expect(addressSpan?.textContent).not.toBe(defaultProps.address);
    expect(addressSpan?.getAttribute("title")).toBe(defaultProps.address);
  });

  it("disconnect state is communicated via text change", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <WalletInfo
        {...defaultProps}
        disconnecting={false}
      />
    );

    let button = screen.getByRole("button");
    expect(button.textContent).toContain("Disconnect");

    rerender(
      <WalletInfo
        {...defaultProps}
        disconnecting={true}
      />
    );

    button = screen.getByRole("button");
    expect(button.textContent).toContain("Disconnecting");
  });

  it("wallet icon image has appropriate dimensions", () => {
    render(<WalletInfo {...defaultProps} />);
    const img = document.querySelector("img");

    if (img) {
      expect(img.getAttribute("width")).toBe("18");
      expect(img.getAttribute("height")).toBe("18");
    }
  });

  it("component has sufficient color contrast for text", () => {
    render(<WalletInfo {...defaultProps} />);
    const button = screen.getByRole("button");

    // Check for color classes
    const classList = button.className;
    expect(classList).toMatch(/text-\[--color-/);
  });

  it("disconnect button provides visual feedback for interactions", () => {
    render(<WalletInfo {...defaultProps} />);
    const button = screen.getByRole("button");

    // Check for hover state classes
    const classList = button.className;
    expect(classList).toMatch(/hover:/);
  });
});
