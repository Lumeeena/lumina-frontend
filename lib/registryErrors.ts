/**
 * Readable messages for Lumina Registry contract errors.
 *
 * A failed simulation surfaces the contract's `RegistryError` as a raw host
 * error such as `HostError: Error(Contract, #3)`, which tells a user nothing.
 * The codes below mirror `RegistryError` in lumina-contracts
 * (`registry/src/lib.rs`); keep them in step when the contract adds a variant.
 */
import { t } from '@/lib/i18n';
import type { MessageKey } from '@/lib/i18n/types';

export const REGISTRY_ERROR_KEYS: Readonly<Record<number, MessageKey>> = {
  1: 'registryError.alreadyInitialized',
  2: 'registryError.unauthorized',
  3: 'registryError.alreadyRegistered',
  4: 'registryError.contractNotFound',
  5: 'registryError.invalidMetadata',
  6: 'registryError.notOwner',
  7: 'registryError.notInitialized',
  8: 'registryError.proposalNotFound',
  9: 'registryError.thresholdNotMet',
  10: 'registryError.timelockNotElapsed',
  11: 'registryError.alreadyApproved',
  12: 'registryError.notAdmin',
  13: 'registryError.invalidThreshold',
  14: 'registryError.alreadyExecuted',
  15: 'registryError.stakingNotConfigured',
  16: 'registryError.invalidAmount',
  17: 'registryError.insufficientStake',
  18: 'registryError.stakeLocked',
  19: 'registryError.registrationActive',
  20: 'registryError.noCategories',
  21: 'registryError.stakeNotEmpty',
  22: 'registryError.invalidRateLimit',
  23: 'registryError.notAllowlisted',
  24: 'registryError.registrationRateLimited',
  25: 'registryError.insufficientFee',
  26: 'registryError.invalidTags',
  27: 'registryError.invalidAttestation',
  28: 'registryError.attestationNotFound',
  29: 'registryError.overlappingAddress',
  30: 'registryError.adminSetTooSmall',
  31: 'registryError.alreadyAdmin',
  32: 'registryError.adminNotFound',
  33: 'registryError.thresholdAlreadySet',
  34: 'registryError.alreadyVerified',
  35: 'registryError.stakingAlreadyConfigured',
  36: 'registryError.invalidInput',
  37: 'registryError.slashNotFound',
  38: 'registryError.responseAlreadyExists',
  39: 'registryError.contractBalanceInsufficient',
  40: 'registryError.stakeOverflow',
  41: 'registryError.invalidUri',
  42: 'registryError.invalidBatchSize',
  43: 'registryError.nestedBatch',
  44: 'registryError.selfRegistration',
  45: 'registryError.paused',
  46: 'registryError.invalidAdminWeight',
  47: 'registryError.reentrantCall',
  48: 'registryError.noPendingTransfer',
  49: 'registryError.invalidProposalDeposit',
  50: 'registryError.proposalDepositNotForfeitable',
};

const CONTRACT_ERROR = /Error\(\s*Contract\s*,\s*#(\d+)\s*\)/;

/** The contract error code in a host error message, or `null` if there is none. */
export function parseContractErrorCode(message: string): number | null {
  const match = CONTRACT_ERROR.exec(message);
  return match ? Number(match[1]) : null;
}

/**
 * A translated message for a registry contract error, keeping the numeric code
 * for support requests. Returns `null` when the message carries no contract
 * error code, so callers can fall back to their own text.
 */
export function describeRegistryError(message: string): string | null {
  const code = parseContractErrorCode(message);
  if (code === null) return null;
  const key = REGISTRY_ERROR_KEYS[code];
  if (!key) return t('registryError.unknown', { code });
  return t('registryError.withCode', { message: t(key), code });
}
