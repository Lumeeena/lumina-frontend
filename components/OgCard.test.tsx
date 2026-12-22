// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import OgCard from "./OgCard";

afterEach(cleanup);

describe("OgCard", () => {
  it("renders the brand and representative card content", () => {
    const { container } = render(
      <OgCard
        eyebrow="Stellar account"
        title={<span>GABC...1234</span>}
        subtitle="Account overview"
      />,
    );

    expect(screen.getByText("Lumina")).toBeVisible();
    expect(screen.getByText("Stellar account")).toBeVisible();
    expect(screen.getByText("GABC...1234")).toBeVisible();
    expect(screen.getByText("Account overview")).toBeVisible();
    expect(container.firstElementChild).toHaveStyle({
      width: "100%",
      height: "100%",
      display: "flex",
    });
  });
});
