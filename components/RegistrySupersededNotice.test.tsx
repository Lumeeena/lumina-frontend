// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: ReactNode;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

// The component imports `getSupersededBy` lazily; mocking the module keeps the
// Soroban RPC out of the test.
const getSupersededBy = vi.fn<(contractId: string) => Promise<string | null>>();
vi.mock("@/lib/registry", () => ({
  getSupersededBy: (contractId: string) => getSupersededBy(contractId),
}));

import RegistrySupersededNotice from "./RegistrySupersededNotice";

const OLD_ID = "CAYUDQPV3RKPM3EXDFGI3457FV677JLUCJ4OLKWGCUBPRIHYKXK3WFAZ";
const NEW_ID = "CBQHNAXSI55GX2GN6D67GK7BHVPSLJUGZQEU7WJ5LKR5PNUCGLIMAO4K";

function unavailable() {
  const error = new Error("no get_contract_profile");
  error.name = "RegistryFeatureUnavailableError";
  return error;
}

beforeEach(() => {
  getSupersededBy.mockReset();
});

afterEach(cleanup);

describe("RegistrySupersededNotice", () => {
  it("shows a loading state while the registry is read", async () => {
    let resolve: (value: string | null) => void = () => {};
    getSupersededBy.mockReturnValue(new Promise((r) => (resolve = r)));

    render(<RegistrySupersededNotice contractId={OLD_ID} />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Checking for a replacement…",
    );
    resolve(null);
    expect(
      await screen.findByText("No replacement recorded."),
    ).toBeInTheDocument();
    expect(getSupersededBy).toHaveBeenCalledWith(OLD_ID);
  });

  it("shows the empty state when no replacement is set", async () => {
    getSupersededBy.mockResolvedValue(null);

    render(<RegistrySupersededNotice contractId={OLD_ID} />);

    expect(
      await screen.findByText("No replacement recorded."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Superseded")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("marks the entry superseded and links to the replacement", async () => {
    getSupersededBy.mockResolvedValue(NEW_ID);

    render(<RegistrySupersededNotice contractId={OLD_ID} />);

    const note = await screen.findByRole("note", { name: "Superseded" });
    expect(note).toHaveTextContent("Superseded");
    expect(note).toHaveTextContent("replaced by");
    const link = screen.getByRole("link", { name: `Contract ${NEW_ID}` });
    expect(link).toHaveAttribute("href", `/contracts/${NEW_ID}`);
  });

  it("shows an error with a retry that reads again", async () => {
    getSupersededBy
      .mockRejectedValueOnce(new Error("rpc down"))
      .mockResolvedValueOnce(NEW_ID);
    const user = userEvent.setup();

    render(<RegistrySupersededNotice contractId={OLD_ID} />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Couldn't check whether this entry has been replaced.",
    );
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(
      await screen.findByRole("note", { name: "Superseded" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(getSupersededBy).toHaveBeenCalledTimes(2);
  });

  it("says so quietly when the registry predates replacements", async () => {
    getSupersededBy.mockRejectedValue(unavailable());

    render(<RegistrySupersededNotice contractId={OLD_ID} />);

    expect(
      await screen.findByText(
        "This registry does not record replacements yet.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("reads again for a different entry", async () => {
    getSupersededBy.mockResolvedValueOnce(null).mockResolvedValueOnce(NEW_ID);

    const { rerender } = render(
      <RegistrySupersededNotice contractId={OLD_ID} />,
    );
    await screen.findByText("No replacement recorded.");
    rerender(<RegistrySupersededNotice contractId={NEW_ID} />);

    expect(
      await screen.findByRole("note", { name: "Superseded" }),
    ).toBeInTheDocument();
    expect(getSupersededBy).toHaveBeenLastCalledWith(NEW_ID);
  });
});
