import { beforeEach, describe, expect, it, vi } from "vitest";
import { scValToNative } from "@stellar/stellar-sdk";
import { respondToSlash } from "./slashResponse";
import { REGISTRY_CONTRACT_ID, NETWORK_PASSPHRASE } from "./registry";
import { submitContractCall } from "./sorobanTx";
import { getConnectedAddress, signWithWallet } from "./wallet";

vi.mock("./wallet", () => ({
  getConnectedAddress: vi.fn(),
  signWithWallet: vi.fn(),
}));
vi.mock("./sorobanTx", () => ({
  createStellarDriver: vi.fn(() => ({})),
  submitContractCall: vi.fn(),
}));
vi.mock("./pendingTransactions", () => ({
  trackTransaction: (_label: string, run: (report: () => void) => unknown) =>
    run(() => {}),
}));
const READ_ACCOUNT = "GBWKFFXZ5CJESIHP2EOID5IOXMF472RO5XOJ36X475D5LJGI3AF5R5KY";
const request = {
  owner: READ_ACCOUNT,
  contractId: REGISTRY_CONTRACT_ID,
  slashIndex: 3,
  response: "The issue was corrected.",
};
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(submitContractCall).mockResolvedValue({ hash: "tx" });
  vi.mocked(getConnectedAddress).mockResolvedValue(READ_ACCOUNT);
});
describe("respondToSlash", () => {
  it("uses the registry ABI and existing confirmation pipeline", async () => {
    await expect(respondToSlash(request)).resolves.toEqual({ hash: "tx" });
    const options = vi.mocked(submitContractCall).mock.calls[0][0];
    expect(options.call.contractId).toBe(REGISTRY_CONTRACT_ID);
    expect(options.call.method).toBe("respond_to_slash");
    expect(options.call.args.map(scValToNative)).toEqual([
      READ_ACCOUNT,
      REGISTRY_CONTRACT_ID,
      3,
      request.response,
    ]);
    expect(options.call.args.map((arg) => arg.switch().name)).toEqual([
      "scvAddress",
      "scvAddress",
      "scvU32",
      "scvString",
    ]);
    expect(options.walletAddress).toBe(READ_ACCOUNT);
    expect(options.networkPassphrase).toBe(NETWORK_PASSPHRASE);
    vi.mocked(signWithWallet).mockResolvedValue({ signedTxXdr: "signed" });
    await expect(
      options.sign("unsigned", {
        address: READ_ACCOUNT,
        networkPassphrase: NETWORK_PASSPHRASE,
      }),
    ).resolves.toEqual({ signedTxXdr: "signed" });
  });
  it("checks the connected wallet immediately before signing", async () => {
    await respondToSlash(request);
    vi.mocked(getConnectedAddress).mockResolvedValue("other");
    const options = vi.mocked(submitContractCall).mock.calls[0][0];
    await expect(
      options.sign("unsigned", {
        address: READ_ACCOUNT,
        networkPassphrase: NETWORK_PASSPHRASE,
      }),
    ).rejects.toThrow("wallet changed");
    expect(signWithWallet).not.toHaveBeenCalled();
  });
  it.each([
    { response: " " },
    { response: "é".repeat(1025) },
    { slashIndex: -1 },
    { slashIndex: 1.5 },
  ])("rejects invalid input before building: %j", async (invalid) => {
    await expect(respondToSlash({ ...request, ...invalid })).rejects.toThrow();
    expect(submitContractCall).not.toHaveBeenCalled();
  });
});
