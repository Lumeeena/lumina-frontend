// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import { ChartContainer } from "./ChartContainer";

afterEach(cleanup);

describe("ChartContainer", () => {
  it("renders the title", () => {
    render(
      <ChartContainer title="Revenue" description="Monthly revenue over time">
        <div>chart</div>
      </ChartContainer>,
    );
    expect(screen.getByText("Revenue")).toBeTruthy();
  });

  it("sets aria-label on the chart region from description", () => {
    render(
      <ChartContainer title="Revenue" description="Monthly revenue over time">
        <div>chart</div>
      </ChartContainer>,
    );
    expect(screen.getByRole("img", { name: "Monthly revenue over time" })).toBeTruthy();
  });

  it("renders children inside the accessible region", () => {
    render(
      <ChartContainer title="Revenue" description="A chart">
        <div>chart content</div>
      </ChartContainer>,
    );
    expect(screen.getByText("chart content")).toBeTruthy();
  });

  it("renders the action slot when provided", () => {
    render(
      <ChartContainer
        title="Revenue"
        description="A chart"
        action={<button>Filter</button>}
      >
        <div>chart</div>
      </ChartContainer>,
    );
    expect(screen.getByRole("button", { name: "Filter" })).toBeTruthy();
  });

  it("renders the caption when provided", () => {
    render(
      <ChartContainer title="Revenue" description="A chart" caption="Source: Lumina">
        <div>chart</div>
      </ChartContainer>,
    );
    expect(screen.getByText("Source: Lumina")).toBeTruthy();
  });

  it("does not render a caption element when omitted", () => {
    render(
      <ChartContainer title="Revenue" description="A chart">
        <div>chart</div>
      </ChartContainer>,
    );
    expect(screen.queryByText("Source: Lumina")).toBeNull();
  });

  it("applies the height to the chart region", () => {
    render(
      <ChartContainer title="Revenue" description="A chart" height={400}>
        <div>chart</div>
      </ChartContainer>,
    );
    const region = screen.getByRole("img", { name: "A chart" });
    expect((region as HTMLElement).style.height).toBe("400px");
  });

  it("defaults height to 280px", () => {
    render(
      <ChartContainer title="Revenue" description="A chart">
        <div>chart</div>
      </ChartContainer>,
    );
    const region = screen.getByRole("img", { name: "A chart" });
    expect((region as HTMLElement).style.height).toBe("280px");
  });

  it("makes the chart region focusable", () => {
    render(
      <ChartContainer title="Revenue" description="A chart">
        <div>chart</div>
      </ChartContainer>,
    );
    const region = screen.getByRole("img", { name: "A chart" });
    expect(region).toHaveAttribute("tabindex", "0");
  });
});
