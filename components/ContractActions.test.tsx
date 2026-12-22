// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ContractActions } from "./ContractActions";
import { EntityActions } from "./EntityActions";

vi.mock("./EntityActions", () => ({
  EntityActions: vi.fn(
    ({
      entity,
      entityType,
      address,
    }: {
      entity: Record<string, unknown>;
      entityType: string;
      address?: string;
    }) => (
      <div>
        <span>{entityType}</span>
        <span>{address}</span>
        <span>{String(entity.name)}</span>
      </div>
    ),
  ),
}));

afterEach(cleanup);

describe("ContractActions", () => {
  it("renders contract entity actions with the contract address", () => {
    render(
      <ContractActions
        contract={{ name: "Token" }}
        contractId="C123CONTRACT"
      />,
    );

    expect(screen.getByText("contract")).toBeInTheDocument();
    expect(screen.getByText("C123CONTRACT")).toBeInTheDocument();
    expect(screen.getByText("Token")).toBeInTheDocument();
    expect(EntityActions).toHaveBeenCalledWith(
      expect.objectContaining({
        entity: { name: "Token" },
        entityType: "contract",
        address: "C123CONTRACT",
      }),
      undefined,
    );
  });
});
