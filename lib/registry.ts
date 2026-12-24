/**
 * Reads from the Lumina Registry contract via Soroban RPC simulateTransaction
 * (read-only — no signing/secret key needed). Same pattern as
 * lumina-backend/indexer/src/registry.ts, reimplemented here since the two
 * repos don't share code, and extended to return full entries (not just
 * contract IDs) for display.
 *
 * Reputation (stake, verification, slash history) is read through the same
 * plumbing: `get_active_profiles` attaches it to every entry in one call, and
 * `get_reputation` / `get_slashes` read it for a single contract. The single
 * reads are the tolerant views — the contract returns zeroed values for an
 * unregistered address rather than erroring, which is the truth for a contract
 * that was never registered.
 */
import {
  Contract,
  nativeToScVal,
  scValToNative,
  TransactionBuilder,
  xdr,
} from "@stellar/stellar-sdk/base";
import { Api, Server } from "@stellar/stellar-sdk/rpc";

export const REGISTRY_CONTRACT_ID =
  process.env.NEXT_PUBLIC_REGISTRY_CONTRACT_ID ??
  "CAYUDQPV3RKPM3EXDFGI3457FV677JLUCJ4OLKWGCUBPRIHYKXK3WFAZ";
export const SOROBAN_RPC_URL =
  process.env.NEXT_PUBLIC_SOROBAN_RPC_URL ??
  "https://soroban-testnet.stellar.org";
export const NETWORK_PASSPHRASE =
  process.env.NEXT_PUBLIC_NETWORK_PASSPHRASE ??
  "Test SDF Network ; September 2015";
// Any funded testnet account works here — simulation doesn't sign or spend.
const DEFAULT_READ_ACCOUNT =
  process.env.NEXT_PUBLIC_REGISTRY_READ_ACCOUNT ??
  "GBWKFFXZ5CJESIHP2EOID5IOXMF472RO5XOJ36X475D5LJGI3AF5R5KY";

export interface RegistryEntry {
  contractId: string;
  owner: string;
  name: string;
  description: string;
  active: boolean;
  registeredAt: number;
  /** Absent until read; empty for registrations that predate the taxonomy. */
  categories?: Category[];
  /** Free-form tags stored on-chain; absent when the registry does not expose them. */
  tags?: string[];
}

export interface RegistryReputation {
  stake: bigint;
  verified: boolean;
  slashedTotal: bigint;
  withdrawLockedUntil: number;
}

export interface SlashRecord {
  /** Permanent owner reply, absent for unanswered or older records. */
  response?: string;
  amount: bigint;
  reason: string;
  slashedAt: number;
}

interface ReputationScVal {
  stake: bigint;
  verified: boolean;
  slashed_total: bigint;
  withdraw_locked_until: number;
}

/** The contract's `Category` vocabulary, in declaration order. */
export const CATEGORIES = [
  "DeFi",
  "Nft",
  "Gaming",
  "Identity",
  "Infrastructure",
  "Payments",
  "Oracle",
  "Dao",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  DeFi: "DeFi",
  Nft: "NFT",
  Gaming: "Gaming",
  Identity: "Identity",
  Infrastructure: "Infrastructure",
  Payments: "Payments",
  Oracle: "Oracle",
  Dao: "DAO",
  Other: "Other",
};

export function isCategory(
  value: string | null | undefined,
): value is Category {
  return CATEGORIES.some((c) => c === value);
}

export function normalizeTag(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const tag = value.trim().toLowerCase();
  return tag.length > 0 ? tag : null;
}

export function normalizeTags(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const value of values) {
    const tag = normalizeTag(typeof value === "string" ? value : String(value ?? ""));
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    tags.push(tag);
  }
  return tags;
}

/** A unit-variant `#[contracttype]` enum crosses the wire as `ScVec[Symbol]`. */
const categoryToScVal = (category: Category) =>
  xdr.ScVal.scvVec([xdr.ScVal.scvSymbol(category)]);

interface ContractEntryScVal {
  active: boolean;
  contract_id: string;
  description: string;
  name: string;
  owner: string;
  registered_at: number;
  reputation?: ReputationScVal;
}

interface ReputationScVal {
  /** i128 on-chain, so it crosses the wire as a bigint. */
  stake: bigint;
  verified: boolean;
  slashed_total: bigint;
  withdraw_locked_until: number;
}

interface SlashRecordScVal {
  response?: string | null;
  amount: bigint;
  reason: string;
  slashed_at: number;
}

const PAGE_LIMIT = 50;
const MAX_PAGES = 20;

/** Registry reads that take the same trailing `(offset, limit)` pagination pair. */
interface RegistryView {
  method: string;
  leadingArgs: xdr.ScVal[];
  decode: (entry: ContractEntryScVal) => unknown;
}

/**
 * One simulated read against the registry contract.
 *
 * Every view goes through here: the transaction is built identically for a
 * paged list and a single-value read, and a failed simulation is always an
 * error worth surfacing rather than data.
 */
async function simulate(
  method: string,
  args: xdr.ScVal[],
  registryContractId: string,
  rpcUrl: string,
  readAccount: string,
  networkPassphrase: string,
): Promise<xdr.ScVal> {
  const server = new Server(rpcUrl);
  const account = await server.getAccount(readAccount);
  const contract = new Contract(registryContractId);
  const tx = new TransactionBuilder(account, { fee: "100", networkPassphrase })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (Api.isSimulationError(sim)) {
    throw new Error(`Registry simulation failed: ${sim.error}`);
  }
  return sim.result!.retval;
}

/**
 * Page through any registry view that takes trailing `(offset, limit)` and
 * returns a vec — `get_active_contracts`, `get_active_profiles` and
 * `get_contracts_by_owner` share exactly that shape.
 *
 * `leadingArgs` are whatever the method takes *before* the pagination pair.
 */
async function readEntryPages<T>(
  {
    method,
    leadingArgs,
    decode,
  }: RegistryView & { decode: (entry: ContractEntryScVal) => T },
  registryContractId: string,
  rpcUrl: string,
  readAccount: string,
  networkPassphrase: string,
): Promise<T[]> {
  const entries: T[] = [];

  for (let page = 0; page < MAX_PAGES; page++) {
    const offset = page * PAGE_LIMIT;
    const retval = await simulate(
      method,
      [
        ...leadingArgs,
        nativeToScVal(offset, { type: "u32" }),
        nativeToScVal(PAGE_LIMIT, { type: "u32" }),
      ],
      registryContractId,
      rpcUrl,
      readAccount,
      networkPassphrase,
    );

    const batch = scValToNative(retval) as ContractEntryScVal[];
    entries.push(...batch.map(decode));

    if (batch.length < PAGE_LIMIT) break;
  }

  return entries;
}

/**
 * Every contract `owner` has registered, **including deactivated ones**.
 *
 * That difference from {@link getActiveContracts} is the whole point of the
 * owner dashboard: an owner has to be able to see what they took down, not
 * just what is currently live. The contract's `get_contracts_by_owner`
 * deliberately does not filter on `active` for the same reason.
 */
export async function getContractsByOwner(
  owner: string,
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<RegistryEntry[]> {
  return readEntryPages(
    {
      method: "get_contracts_by_owner",
      leadingArgs: [nativeToScVal(owner, { type: "address" })],
      decode: toRegistryEntry,
    },
    registryContractId,
    rpcUrl,
    readAccount,
    networkPassphrase,
  );
}

export async function getActiveContracts(
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<RegistryEntry[]> {
  return readEntryPages(
    {
      method: "get_active_contracts",
      leadingArgs: [],
      decode: toRegistryEntry,
    },
    registryContractId,
    rpcUrl,
    readAccount,
    networkPassphrase,
  );
}

/**
 * Active registrations in one category, filtered by the contract rather than
 * client-side so paging stays correct.
 */
export async function getActiveContractsByCategory(
  category: Category,
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<RegistryEntry[]> {
  return readEntryPages(
    {
      method: "get_active_contracts_by_category",
      leadingArgs: [categoryToScVal(category)],
      decode: toRegistryEntry,
    },
    registryContractId,
    rpcUrl,
    readAccount,
    networkPassphrase,
  );
}

async function readStringList(
  method: string,
  contractId: string,
  registryContractId: string,
  rpcUrl: string,
  readAccount: string,
  networkPassphrase: string,
): Promise<string[] | null> {
  try {
    const retval = await simulate(
      method,
      [nativeToScVal(contractId, { type: "address" })],
      registryContractId,
      rpcUrl,
      readAccount,
      networkPassphrase,
    );
    const raw = scValToNative(retval);
    if (!Array.isArray(raw)) return [];
    return raw.map((value) =>
      typeof value === "string" ? value : String(value ?? ""),
    );
  } catch {
    return null;
  }
}

/**
 * Attach each entry's categories via `get_categories`. Categories are
 * decoration, so a failed read leaves the entries as they were rather than
 * failing the listing.
 */
export async function withCategories<T extends RegistryEntry>(
  entries: T[],
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<T[]> {
  if (entries.length === 0) return entries;
  try {
    const server = new Server(rpcUrl);
    const account = await server.getAccount(readAccount);
    const contract = new Contract(registryContractId);

    return await Promise.all(
      entries.map(async (entry) => {
        const tx = new TransactionBuilder(account, {
          fee: "100",
          networkPassphrase,
        })
          .addOperation(
            contract.call(
              "get_categories",
              nativeToScVal(entry.contractId, { type: "address" }),
            ),
          )
          .setTimeout(30)
          .build();
        const sim = await server.simulateTransaction(tx);
        if (Api.isSimulationError(sim)) return entry;
        const raw = scValToNative(sim.result!.retval) as (string | string[])[];
        const categories = raw
          .map((c) => (Array.isArray(c) ? c[0] : c))
          .filter(isCategory);
        return { ...entry, categories };
      }),
    );
  } catch {
    return entries;
  }
}

/**
 * Attach free-form tags when the deployed registry exposes them.
 * Missing support or read failures leave entries unchanged.
 */
export async function withTags<T extends RegistryEntry>(
  entries: T[],
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<T[]> {
  if (entries.length === 0) return entries;
  return Promise.all(
    entries.map(async (entry) => {
      if (entry.tags) return entry;
      const raw = await readStringList(
        "get_tags",
        entry.contractId,
        registryContractId,
        rpcUrl,
        readAccount,
        networkPassphrase,
      );
      if (raw === null) return entry;
      return { ...entry, tags: normalizeTags(raw) };
    }),
  );
}

/** What an owner has staked on a registration and when it can come out. */
export interface StakeInfo {
  /** Staked balance in the stake token's base units. */
  stake: bigint;
  /** Ledger before which `withdraw_stake` is refused; 0 once clear. */
  withdrawLockedUntil: number;
  /** The network's current ledger, to compare the lock against. */
  currentLedger: number;
}

/** A registration's standing, as the contract's `get_reputation` reports it. */
export interface RegistryReputation {
  /** Staked balance in the stake token's base units. */
  stake: bigint;
  /** Whether the contract considers the registration verified. */
  verified: boolean;
  /** Total ever slashed from this registration, in base units. */
  slashedTotal: bigint;
  /** Ledger before which `withdraw_stake` is refused; 0 once clear. */
  withdrawLockedUntil: number;
}

/** One slash on record: what was taken, why, and at which ledger. */
export interface SlashRecord {
  /** Permanent owner reply, absent for unanswered or older records. */
  response?: string;
  /** Slashed amount in the stake token's base units. */
  amount: bigint;
  reason: string;
  slashedAt: number;
}

/**
 * A registry entry with its standing attached — what `get_active_profiles`
 * returns, which is the one call a list view needs to show a row in full.
 */
export type RegistryProfile = RegistryEntry & {
  reputation: RegistryReputation;
};

export async function getStakeInfo(
  contractId: string,
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<StakeInfo> {
  const server = new Server(rpcUrl);
  const account = await server.getAccount(readAccount);
  const tx = new TransactionBuilder(account, { fee: "100", networkPassphrase })
    .addOperation(
      new Contract(registryContractId).call(
        "get_reputation",
        nativeToScVal(contractId, { type: "address" }),
      ),
    )
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (Api.isSimulationError(sim)) {
    throw new Error(`Registry simulation failed: ${sim.error}`);
  }
  const rep = scValToNative(sim.result!.retval) as {
    stake: bigint;
    withdraw_locked_until: number;
  };
  const { sequence } = await server.getLatestLedger();

  return {
    stake: BigInt(rep.stake),
    withdrawLockedUntil: rep.withdraw_locked_until,
    currentLedger: sequence,
  };
}

/**
 * Page through any registry view that takes trailing `(offset, limit)` and
 * returns `ContractEntry`s — `get_active_contracts`,
 * `get_active_contracts_by_category` and `get_contracts_by_owner` share
 * exactly that shape.
 *
 * `leadingArgs` are whatever the method takes *before* the pagination pair.
 */
export async function getActiveProfiles(
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<RegistryProfile[]> {
  return readEntryPages(
    {
      method: "get_active_profiles",
      leadingArgs: [],
      decode: toRegistryProfile,
    },
    registryContractId,
    rpcUrl,
    readAccount,
    networkPassphrase,
  );
}

/**
 * The reputation signal for one registration.
 *
 * `get_reputation` returns zeroed values rather than erroring for an
 * unregistered address, so this never throws for a well-formed contract ID —
 * a contract that was never registered simply has no stake, no attestation
 * and no slashes, which is the truth.
 */
export async function getReputation(
  contractId: string,
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<RegistryReputation> {
  const retval = await simulate(
    "get_reputation",
    [nativeToScVal(contractId, { type: "address" })],
    registryContractId,
    rpcUrl,
    readAccount,
    networkPassphrase,
  );
  return toReputation(scValToNative(retval) as ReputationScVal);
}

/**
 * Every slash levied against a registration, oldest first.
 *
 * `get_slashes` is likewise tolerant of an unregistered address — an empty
 * vec is the truth there, not an error.
 */
export async function getSlashes(
  contractId: string,
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<SlashRecord[]> {
  const retval = await simulate(
    "get_slashes",
    [nativeToScVal(contractId, { type: "address" })],
    registryContractId,
    rpcUrl,
    readAccount,
    networkPassphrase,
  );
  return (scValToNative(retval) as SlashRecordScVal[]).map(toSlashRecord);
}

/**
 * Thrown when the deployed registry predates a view this frontend wants to
 * call. Soroban reports a call to an export the Wasm does not have as
 * `Error(WasmVm, MissingValue)`, which is not the same thing as a failed read.
 */
export class RegistryFeatureUnavailableError extends Error {
  name = "RegistryFeatureUnavailableError";
}

const MISSING_EXPORT = /Error\(WasmVm, MissingValue\)/;

/**
 * Registries already known to lack `get_contract_profile`, so a page of cards
 * makes one failing call per registry rather than one per card.
 */
const registriesWithoutProfiles = new Set<string>();

/**
 * The registration that replaces `contractId`, or `null` when the owner has
 * not pointed it at one.
 *
 * Owners set this with `set_superseded_by`; the contract surfaces it as
 * `superseded_by` on `get_contract_profile`. Registries deployed before that
 * view existed throw {@link RegistryFeatureUnavailableError}; any other
 * failure (network, RPC, unknown contract) is rethrown as-is.
 */
export async function getSupersededBy(
  contractId: string,
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<string | null> {
  const unavailable = () =>
    new RegistryFeatureUnavailableError(
      "This registry does not expose get_contract_profile, so it cannot report replacements.",
    );
  if (registriesWithoutProfiles.has(registryContractId)) throw unavailable();

  let retval: xdr.ScVal;
  try {
    retval = await simulate(
      "get_contract_profile",
      [nativeToScVal(contractId, { type: "address" })],
      registryContractId,
      rpcUrl,
      readAccount,
      networkPassphrase,
    );
  } catch (error) {
    if (error instanceof Error && MISSING_EXPORT.test(error.message)) {
      registriesWithoutProfiles.add(registryContractId);
      throw unavailable();
    }
    throw error;
  }

  const profile = scValToNative(retval) as { superseded_by?: string | null };
  return profile.superseded_by ?? null;
}

/**
 * The registry build this frontend is written against: the first one whose
 * `register_contract` takes the categories vector. Bump it together with the
 * contract when its interface changes, so `get_version()` and this constant
 * move as one.
 */
export const EXPECTED_REGISTRY_VERSION = 2;

export interface RegistryConfig {
  admin: string;
  feeReceiver: string;
  registerFee: bigint;
  minStake: bigint;
  slashTimelockLedgers: number;
}

interface RegistryConfigScVal {
  admin: string;
  fee_receiver: string;
  register_fee: bigint;
  min_stake: bigint;
  slash_timelock_ledgers: number;
}

function toRegistryConfig(c: RegistryConfigScVal): RegistryConfig {
  return {
    admin: c.admin,
    feeReceiver: c.fee_receiver,
    registerFee: BigInt(c.register_fee),
    minStake: BigInt(c.min_stake),
    slashTimelockLedgers: Number(c.slash_timelock_ledgers),
  };
}

/**
 * Public registry configuration. Read-only; the contract exposes this so users
 * can see fees, minimum stake, timelock and the admin/fee-receiver addresses.
 */
export async function getRegistryConfig(
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<RegistryConfig> {
  const retval = await simulate(
    "get_config",
    [],
    registryContractId,
    rpcUrl,
    readAccount,
    networkPassphrase,
  );
  return toRegistryConfig(scValToNative(retval) as RegistryConfigScVal);
}

/**
 * Whether writes are paused. When true, mutating actions fail on-chain, so the
 * UI should warn before the user attempts them.
 */
export async function isRegistryPaused(
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<boolean> {
  const retval = await simulate(
    "is_paused",
    [],
    registryContractId,
    rpcUrl,
    readAccount,
    networkPassphrase,
  );
  return Boolean(scValToNative(retval));
}

/** One third-party attestation on a registration. */
export interface Attestation {
  /** Address of the account that made the attestation. */
  attester: string;
  /** Short free-text label describing the basis of the claim (e.g. "audited"). */
  label: string;
  /** Ledger at which the attestation was recorded. */
  createdAt: number;
}

interface AttestationScVal {
  attester: string;
  label: string;
  created_at: number;
}

function toAttestation(a: AttestationScVal): Attestation {
  return {
    attester: a.attester,
    label: a.label,
    createdAt: a.created_at,
  };
}

/**
 * Every third-party attestation on a registration, oldest first.
 *
 * Returns an empty array for a contract that has no attestations. Throws if
 * the RPC call itself fails — the caller should surface the error rather than
 * silently treating it as an empty list.
 */
export async function getAttestations(
  contractId: string,
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<Attestation[]> {
  const retval = await simulate(
    "get_attestations",
    [nativeToScVal(contractId, { type: "address" })],
    registryContractId,
    rpcUrl,
    readAccount,
    networkPassphrase,
  );
  return (scValToNative(retval) as AttestationScVal[]).map(toAttestation);
}


export class RegistryVersionError extends Error {
  name = "RegistryVersionError";
}

/**
 * How long a registration lasts, in ledgers (~1 year at 6s/ledger).
 * Matches the on-chain `EXPIRY_LEDGERS` constant.
 */
export const REGISTRY_EXPIRY_LEDGERS = 5_256_000;

/** Consider a registration "about to expire" within this many ledgers (~30 days). */
export const REGISTRY_RENEW_SOON_LEDGERS = 432_000;

export type ExpiryStatus = "ok" | "expiring-soon" | "expired";

export interface ExpiryInfo {
  expiresAtLedger: number;
  ledgersRemaining: number;
  status: ExpiryStatus;
}

/** Derive registration expiry from a known expiry ledger. */
export function getExpiryInfo(
  expiresAtLedger: number,
  currentLedger: number,
): ExpiryInfo {
  const ledgersRemaining = expiresAtLedger - currentLedger;
  const status: ExpiryStatus =
    ledgersRemaining <= 0
      ? "expired"
      : ledgersRemaining <= REGISTRY_RENEW_SOON_LEDGERS
        ? "expiring-soon"
        : "ok";
  return { expiresAtLedger, ledgersRemaining, status };
}

/** Fallback expiry when no renew event has been observed. */
export function initialExpiryLedger(registeredAt: number): number {
  return registeredAt + REGISTRY_EXPIRY_LEDGERS;
}

export type RegistryVersionStatus =
  | { status: "match" }
  | { status: "newer"; onChain: number; expected: number }
  | { status: "older"; onChain: number; expected: number };

/** The build number the deployed registry reports from `get_version()`. */
export async function getRegistryVersion(
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<number> {
  const retval = await simulate(
    "get_version",
    [],
    registryContractId,
    rpcUrl,
    readAccount,
    networkPassphrase,
  );
  return Number(scValToNative(retval));
}

/** Compare the on-chain build with the one this frontend expects. */
export function checkRegistryVersion(
  onChain: number,
  expected: number = EXPECTED_REGISTRY_VERSION,
): RegistryVersionStatus {
  if (onChain === expected) return { status: "match" };
  return onChain > expected
    ? { status: "newer", onChain, expected }
    : { status: "older", onChain, expected };
}

/**
 * Refuse to build a write the deployed registry cannot accept.
 *
 * A mismatch is explained here rather than left to surface as an opaque
 * simulation failure. A registry that predates `get_version()` fails the read
 * itself, which is also reported as a mismatch: it is older than anything this
 * frontend targets.
 */
export async function assertRegistryVersion(
  registryContractId: string = REGISTRY_CONTRACT_ID,
  rpcUrl: string = SOROBAN_RPC_URL,
  readAccount: string = DEFAULT_READ_ACCOUNT,
  networkPassphrase: string = NETWORK_PASSPHRASE,
): Promise<void> {
  let onChain: number;
  try {
    onChain = await getRegistryVersion(
      registryContractId,
      rpcUrl,
      readAccount,
      networkPassphrase,
    );
  } catch {
    throw new RegistryVersionError(
      `This registry does not report a version (get_version failed), so it is older than version ${EXPECTED_REGISTRY_VERSION}, which this frontend expects. Registering here would fail. Use a registry deployed at version ${EXPECTED_REGISTRY_VERSION} or later.`,
    );
  }

  const result = checkRegistryVersion(onChain);
  if (result.status === "match") return;
  if (result.status === "newer") {
    throw new RegistryVersionError(
      `The registry contract is version ${onChain}, newer than the version ${EXPECTED_REGISTRY_VERSION} this frontend expects. Its interface may have changed, so registering could fail. Update the frontend before registering.`,
    );
  }
  throw new RegistryVersionError(
    `The registry contract is version ${onChain}, older than the version ${EXPECTED_REGISTRY_VERSION} this frontend expects. Registering would send a call this contract does not accept. Wait for the registry upgrade to deploy.`,
  );
}

export function toRegistryEntry(e: ContractEntryScVal): RegistryEntry {
  return {
    contractId: e.contract_id,
    owner: e.owner,
    name: e.name,
    description: e.description,
    active: e.active,
    registeredAt: e.registered_at,
  };
}

export function toRegistryProfile(e: ContractEntryScVal): RegistryProfile {
  return {
    ...toRegistryEntry(e),
    reputation: toReputation(e.reputation ?? zeroReputation()),
  };
}

export function toReputation(r: ReputationScVal): RegistryReputation {
  return {
    stake: r.stake,
    verified: r.verified,
    slashedTotal: r.slashed_total,
    withdrawLockedUntil: r.withdraw_locked_until,
  };
}

export function toSlashRecord(s: SlashRecordScVal): SlashRecord {
  return {
    amount: s.amount,
    reason: s.reason,
    slashedAt: s.slashed_at,
    ...(typeof s.response === "string" ? { response: s.response } : {}),
  };
}

/** What the contract stores for a registration that has no reputation record yet. */
function zeroReputation(): ReputationScVal {
  // BigInt literals need an ES2020 target; this project builds for ES2017.
  return {
    stake: BigInt(0),
    verified: false,
    slashed_total: BigInt(0),
    withdraw_locked_until: 0,
  };
}
