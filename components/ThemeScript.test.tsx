// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";

import ThemeScript from "./ThemeScript";

afterEach(cleanup);

describe("ThemeScript", () => {
  it("renders a script element", () => {
    const { container } = render(<ThemeScript />);
    const script = container.querySelector("script");
    expect(script).not.toBeNull();
  });

  it("script contains inline JavaScript", () => {
    const { container } = render(<ThemeScript />);
    const script = container.querySelector("script");
    expect(script?.innerHTML.length).toBeGreaterThan(0);
  });
});
