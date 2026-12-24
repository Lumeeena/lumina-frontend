import { nativeToScVal } from "@stellar/stellar-sdk";
import {
  NETWORK_PASSPHRASE,
  REGISTRY_CONTRACT_ID,
  SOROBAN_RPC_URL,
} from "@/lib/registry";
import {
  createStellarDriver,
  submitContractCall,
  type TxPhase,
} from "@/lib/sorobanTx";
import { trackTransaction } from "@/lib/pendingTransactions";
import { t } from "@/lib/i18n";

/** UI limit, measured in UTF-8 bytes; not a claim about the contract's limit. */
export const MAX_RESPONSE_BYTES = 2048;
export const responseBytes = (text: string) =>
  new TextEncoder().encode(text).length;

export interface SlashResponseRequest {
  owner: string;
  contractId: string;
  slashIndex: number;
  response: string;
  onPhase?: (phase: TxPhase) => void;
  onFeeEstimated?: (fee: string) => void;
}

/** The registry stores a one-time reply. This does not undo the slash. */
export async function respondToSlash(
  request: SlashResponseRequest,
): Promise<{ hash: string }> {
  const { owner, contractId, slashIndex, response, onPhase, onFeeEstimated } =
    request;
  if (!response.trim() || responseBytes(response) > MAX_RESPONSE_BYTES) {
    throw new Error(t("slashResponse.invalid"));
  }
  if (
    !Number.isInteger(slashIndex) ||
    slashIndex < 0 ||
    slashIndex > 0xffffffff
  ) {
    throw new Error(t("slashResponse.failed"));
  }
  const { getConnectedAddress, signWithWallet } = await import("@/lib/wallet");
  return trackTransaction(t("slashResponse.submit"), (report) =>
    submitContractCall({
      driver: createStellarDriver({
        rpcUrl: SOROBAN_RPC_URL,
        networkPassphrase: NETWORK_PASSPHRASE,
        walletAddress: owner,
      }),
      call: {
        contractId: REGISTRY_CONTRACT_ID,
        method: "respond_to_slash",
        args: [
          nativeToScVal(owner, { type: "address" }),
          nativeToScVal(contractId, { type: "address" }),
          nativeToScVal(slashIndex, { type: "u32" }),
          nativeToScVal(response, { type: "string" }),
        ],
      },
      walletAddress: owner,
      networkPassphrase: NETWORK_PASSPHRASE,
      sign: async (transaction, options) => {
        if ((await getConnectedAddress()) !== owner)
          throw new Error(t("slashResponse.walletChanged"));
        const result = await signWithWallet(transaction, options);
        if ("error" in result) throw new Error(result.error);
        return result;
      },
      onPhase: (phase) => {
        report(phase);
        onPhase?.(phase);
      },
      onFeeEstimated,
    }),
  );
}
