// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import LabeledAddress from "./LabeledAddress";
import { ADDRESS_LABELS_KEY } from "@/lib/addressLabels";

const ADDRESS = "GABCDEFGHIJKLMNOPQRSTUVWXYZ234567ABCDEFGHIJKLMNOPQRS";
beforeEach(() => {
  window.localStorage.clear();
});

afterEach(cleanup);

describe("LabeledAddress", () => {
  it("renders a saved label and reveals address details on hover", async () => {
    window.localStorage.setItem(
      ADDRESS_LABELS_KEY,
      JSON.stringify({ [ADDRESS]: "Treasury" }),
    );
    render(
      <LabeledAddress address={ADDRESS} copyable linkTo="/accounts/test" />,
    );

    const label = await screen.findByRole("button", { name: "Treasury" });
    expect(label).toHaveAttribute("title", ADDRESS);
    expect(label.closest("a")).toHaveAttribute("href", "/accounts/test");

    fireEvent.mouseEnter(label);
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
  });

  it("falls back to a truncated address and supports the link interaction", () => {
    render(<LabeledAddress address={ADDRESS} linkTo="/accounts/test" />);

    const address = screen.getByRole("button", { name: "GABCD...PQRS" });
    expect(address).toBeInTheDocument();
    expect(address.closest("a")).toHaveAttribute("href", "/accounts/test");
  });
});
