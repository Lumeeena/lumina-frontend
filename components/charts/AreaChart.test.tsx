// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Recharts uses SVG APIs unavailable in jsdom; stub the chart primitives so
// the tests cover AreaChart's own logic without layout errors.
vi.mock("recharts", () => ({
  AreaChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="recharts-area-chart">{children}</div>
  ),
  Area: () => null,
  CartesianGrid: () => null,
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  Tooltip: () => null,
  XAxis: () => null,
  YAxis: () => null,
}));

import { AreaChart } from "./AreaChart";

afterEach(cleanup);

const DATA = [
  { label: "Jan", value: 100 },
  { label: "Feb", value: 200 },
  { label: "Mar", value: 150 },
];

describe("AreaChart", () => {
  it("renders the chart title", () => {
    render(<AreaChart title="Revenue" description="Monthly revenue" data={DATA} />);
    expect(screen.getByText("Revenue")).toBeTruthy();
  });

  it("renders the accessible label from description", () => {
    render(<AreaChart title="Revenue" description="Monthly revenue" data={DATA} />);
    expect(screen.getByRole("img", { name: "Monthly revenue" })).toBeTruthy();
  });

  it("renders the recharts chart when data is sufficient", () => {
    render(<AreaChart title="Revenue" description="Monthly revenue" data={DATA} />);
    expect(screen.getByTestId("recharts-area-chart")).toBeTruthy();
  });

  it("shows the empty message when data is empty", () => {
    render(
      <AreaChart
        title="Revenue"
        description="Monthly revenue"
        data={[]}
        emptyMessage="No revenue data"
      />,
    );
    expect(screen.getByText("No revenue data")).toBeTruthy();
    expect(screen.queryByTestId("recharts-area-chart")).toBeNull();
  });

  it("shows the insufficient data message when only one point is provided", () => {
    render(
      <AreaChart
        title="Revenue"
        description="Monthly revenue"
        data={[{ label: "Jan", value: 100 }]}
        insufficientDataMessage="Not enough data"
      />,
    );
    expect(screen.getByText("Not enough data")).toBeTruthy();
    expect(screen.queryByTestId("recharts-area-chart")).toBeNull();
  });

  it("shows a loading skeleton when loading is true", () => {
    render(<AreaChart title="Revenue" description="Monthly revenue" data={DATA} loading />);
    // Loading state passes "Loading chart data..." as the accessible label
    expect(screen.getByRole("img", { name: "Loading chart data..." })).toBeTruthy();
    expect(screen.queryByTestId("recharts-area-chart")).toBeNull();
  });

  it("renders a hidden text summary for screen readers", () => {
    render(<AreaChart title="Revenue" description="Monthly revenue" data={DATA} />);
    // The sr-only div contains a summary text with data length
    const summary = screen.getByText(/Shows 3 data points/);
    expect(summary).toBeTruthy();
  });

  it("includes min and max values in the screen reader summary", () => {
    render(<AreaChart title="Revenue" description="Monthly revenue" data={DATA} />);
    expect(screen.getByText(/Maximum value: 200/)).toBeTruthy();
    expect(screen.getByText(/Minimum value: 100/)).toBeTruthy();
  });

  it("toggles to a data table on button click", async () => {
    const user = userEvent.setup();
    render(<AreaChart title="Revenue" description="Monthly revenue" data={DATA} />);

    await user.click(screen.getByRole("button", { name: "Show data table" }));
    expect(screen.getByRole("table")).toBeTruthy();
    expect(screen.queryByTestId("recharts-area-chart")).toBeNull();
  });

  it("toggles back to the chart from table view", async () => {
    const user = userEvent.setup();
    render(<AreaChart title="Revenue" description="Monthly revenue" data={DATA} />);

    await user.click(screen.getByRole("button", { name: "Show data table" }));
    await user.click(screen.getByRole("button", { name: "Hide data table" }));
    expect(screen.getByTestId("recharts-area-chart")).toBeTruthy();
  });

  it("renders data rows in the table", async () => {
    const user = userEvent.setup();
    render(<AreaChart title="Revenue" description="Monthly revenue" data={DATA} />);

    await user.click(screen.getByRole("button", { name: "Show data table" }));
    expect(screen.getByText("Jan")).toBeTruthy();
    expect(screen.getByText("Feb")).toBeTruthy();
    expect(screen.getByText("Mar")).toBeTruthy();
  });

  it("renders the caption when provided", () => {
    render(
      <AreaChart
        title="Revenue"
        description="Monthly revenue"
        data={DATA}
        caption="Source: Lumina"
      />,
    );
    expect(screen.getByText("Source: Lumina")).toBeTruthy();
  });
});
