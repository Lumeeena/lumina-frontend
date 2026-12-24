// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { submitContractCall, type TxPhase } from "@/lib/sorobanTx";
import RegisterContractForm, {
  type RegistrationInput,
} from "./RegisterContractForm";

const OWNER = "GOWNERAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
const TARGET = "CCONTRACTAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

async function fillForm(
  description = "A DeFi protocol",
  categories: string[] = ["DeFi"],
) {
  await userEvent.type(screen.getByLabelText(/contract id/i), TARGET);
  await userEvent.type(screen.getByLabelText(/project name/i), "My Protocol");
  if (description) {
    await userEvent.type(screen.getByLabelText(/description/i), description);
  }
  for (const category of categories) {
    await userEvent.click(screen.getByRole("button", { name: category }));
  }
}

afterEach(cleanup);

describe("RegisterContractForm", () => {
  it("submits the trimmed field values with the connected wallet as owner", async () => {
    const register = vi.fn(async () => {});
    render(<RegisterContractForm walletAddress={OWNER} register={register} />);

    await userEvent.type(
      screen.getByLabelText(/contract id/i),
      `  ${TARGET}  `,
    );
    await userEvent.type(
      screen.getByLabelText(/project name/i),
      "  My Protocol  ",
    );
    await userEvent.click(screen.getByRole("button", { name: "DeFi" }));
    await userEvent.click(
      screen.getByRole("button", { name: /register contract/i }),
    );

    await waitFor(() => expect(register).toHaveBeenCalled());
    const [input, owner] = register.mock.calls[0] as unknown as [
      RegistrationInput,
      string,
    ];
    expect(input).toMatchObject({
      contractId: TARGET,
      name: "My Protocol",
      categories: ["DeFi"],
    });
    expect(owner).toBe(OWNER);
  });

  it("substitutes a placeholder description rather than sending an empty one", async () => {
    const register = vi.fn(async () => {});
    render(<RegisterContractForm walletAddress={OWNER} register={register} />);

    await fillForm("");
    await userEvent.click(
      screen.getByRole("button", { name: /register contract/i }),
    );

    await waitFor(() => expect(register).toHaveBeenCalled());
    const [input] = register.mock.calls[0] as unknown as [RegistrationInput];
    expect(input.description).toBe("No description provided.");
  });

  it("sends every selected category, not just the first", async () => {
    const register = vi.fn(async () => {});
    render(<RegisterContractForm walletAddress={OWNER} register={register} />);

    await fillForm("A DeFi protocol", ["DeFi", "Infrastructure"]);
    await userEvent.click(
      screen.getByRole("button", { name: /register contract/i }),
    );

    await waitFor(() => expect(register).toHaveBeenCalled());
    const [input] = register.mock.calls[0] as unknown as [RegistrationInput];
    expect(input.categories).toEqual(["DeFi", "Infrastructure"]);
  });

  it("toggles a category off when clicked twice", async () => {
    const register = vi.fn(async () => {});
    render(<RegisterContractForm walletAddress={OWNER} register={register} />);

    await fillForm("A DeFi protocol", ["DeFi"]);
    await userEvent.click(screen.getByRole("button", { name: "DeFi" }));
    await userEvent.click(
      screen.getByRole("button", { name: /register contract/i }),
    );

    // Clicking the only category off leaves the list empty, which the contract
    // rejects — the form must say so rather than submit nothing.
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(register).not.toHaveBeenCalled();
  });

  it("refuses to submit without a category and says why", async () => {
    const register = vi.fn(async () => {});
    render(<RegisterContractForm walletAddress={OWNER} register={register} />);

    await userEvent.type(screen.getByLabelText(/contract id/i), TARGET);
    await userEvent.type(screen.getByLabelText(/project name/i), "My Protocol");
    await userEvent.click(
      screen.getByRole("button", { name: /register contract/i }),
    );

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Select at least one category");
    expect(register).not.toHaveBeenCalled();
  });

  it("clears the selected categories after a successful registration", async () => {
    render(
      <RegisterContractForm walletAddress={OWNER} register={async () => {}} />,
    );

    await fillForm();
    await userEvent.click(
      screen.getByRole("button", { name: /register contract/i }),
    );

    await screen.findByRole('status');
    expect(screen.getByRole('button', { name: 'DeFi' }).getAttribute('aria-pressed')).toBe('false');
  });

  it("reports progress through the wallet phases", async () => {
    let advance: (p: TxPhase) => void = () => {};
    const register = vi.fn(
      (
        _input: RegistrationInput,
        _owner: string,
        onPhase: (p: TxPhase) => void,
      ) => {
        advance = onPhase;
        return new Promise<void>(() => {});
      },
    );
    render(<RegisterContractForm walletAddress={OWNER} register={register} />);

    await fillForm();
    await userEvent.click(
      screen.getByRole("button", { name: /register contract/i }),
    );

    await waitFor(() => expect(register).toHaveBeenCalled());

    advance("awaiting-signature");
    expect(
      await screen.findByRole("button", { name: /approve in your wallet/i }),
    ).toBeTruthy();

    advance("confirming");
    expect(
      await screen.findByRole("button", { name: /confirming/i }),
    ).toBeTruthy();
  });

  it("clears the form and reports success once confirmed", async () => {
    const onRegistered = vi.fn();
    render(
      <RegisterContractForm
        walletAddress={OWNER}
        register={async () => {}}
        onRegistered={onRegistered}
      />,
    );

    await fillForm();
    await userEvent.click(
      screen.getByRole("button", { name: /register contract/i }),
    );

    const status = await screen.findByRole("status");
    expect(status.textContent).toContain("My Protocol registered");
    expect(
      (screen.getByLabelText(/contract id/i) as HTMLInputElement).value,
    ).toBe("");
    expect(onRegistered).toHaveBeenCalled();
  });

  it("shows the failure and keeps what the user typed", async () => {
    const register = vi.fn(async () => {
      throw new Error("Signature was declined in your wallet.");
    });
    render(<RegisterContractForm walletAddress={OWNER} register={register} />);

    await fillForm();
    await userEvent.click(
      screen.getByRole("button", { name: /register contract/i }),
    );

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain(
      "Signature was declined in your wallet.",
    );
    // Retyping a contract ID after a declined signature would be miserable.
    expect(
      (screen.getByLabelText(/contract id/i) as HTMLInputElement).value,
    ).toBe(TARGET);
  });

  it("does not submit twice while a submission is in flight", async () => {
    const register = vi.fn(() => new Promise<void>(() => {}));
    render(<RegisterContractForm walletAddress={OWNER} register={register} />);

    await fillForm();
    const button = screen.getByRole("button", { name: /register contract/i });
    await userEvent.click(button);
    await waitFor(() => expect(register).toHaveBeenCalledTimes(1));

    // The button disables itself while the signature is pending, so a second
    // click has nothing left to submit.
    expect((button as HTMLButtonElement).disabled).toBe(true);
    await userEvent.click(button);
    expect(register).toHaveBeenCalledTimes(1);
  });

  it("explains a registry contract error instead of showing the raw code", async () => {
    const register = vi.fn(async (_input: RegistrationInput, owner: string) => {
      await submitContractCall({
        driver: {
          prepare: async () => {
            throw new Error("HostError: Error(Contract, #3)");
          },
          send: async () => "HASH",
          status: async () => "SUCCESS",
        },
        call: { contractId: "CREGISTRY", method: "register_contract", args: [] },
        sign: async () => ({ signedTxXdr: "SIGNED" }),
        walletAddress: owner,
        networkPassphrase: "Test SDF Network ; September 2015",
        wait: async () => {},
      });
    });
    render(<RegisterContractForm walletAddress={OWNER} register={register} />);

    await fillForm();
    await userEvent.click(
      screen.getByRole("button", { name: /register contract/i }),
    );

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("This contract is already registered.");
    expect(alert.textContent).toContain("registry error #3");
    expect(alert.textContent).not.toContain("Error(Contract");
  });
});
