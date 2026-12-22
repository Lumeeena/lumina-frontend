// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import FallbackOgCard from "./FallbackOgCard";
import { DEFAULT_DESCRIPTION } from "@/lib/site";

afterEach(cleanup);

describe("FallbackOgCard", () => {
  it("renders the fallback share-card content", () => {
    render(<FallbackOgCard />);

    expect(screen.getByText("Lumina")).toBeInTheDocument();
    expect(screen.getByText("Stellar data layer")).toBeInTheDocument();
    expect(
      screen.getByText("Stellar network data, illuminated."),
    ).toBeInTheDocument();
    expect(screen.getByText(DEFAULT_DESCRIPTION)).toBeInTheDocument();
  });
});
