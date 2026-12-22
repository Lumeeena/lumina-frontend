import { afterEach, describe, expect, it } from 'vitest';
import { setLocale } from '@/lib/i18n';
import en from '@/lib/i18n/en';
import {
  REGISTRY_ERROR_KEYS,
  describeRegistryError,
  parseContractErrorCode,
} from './registryErrors';

afterEach(() => setLocale('en'));

describe('parseContractErrorCode', () => {
  it('reads the code from a simulation host error', () => {
    expect(parseContractErrorCode('HostError: Error(Contract, #3)')).toBe(3);
    expect(
      parseContractErrorCode(
        'HostError: Error(Contract, #45)\n\nEvent log (newest first):\n   0: [Diagnostic Event] ...',
      ),
    ).toBe(45);
  });

  it('tolerates spacing differences', () => {
    expect(parseContractErrorCode('Error( Contract ,#12 )')).toBe(12);
  });

  it('returns null for messages without a contract error', () => {
    expect(parseContractErrorCode('The network rejected the transaction.')).toBeNull();
    expect(parseContractErrorCode('HostError: Error(WasmVm, InvalidAction)')).toBeNull();
    expect(parseContractErrorCode('')).toBeNull();
  });
});

describe('describeRegistryError', () => {
  it('maps a known code to a readable message and keeps the code', () => {
    expect(describeRegistryError('HostError: Error(Contract, #3)')).toBe(
      'This contract is already registered. (registry error #3)',
    );
    expect(describeRegistryError('HostError: Error(Contract, #45)')).toBe(
      'The registry is paused. Try again later. (registry error #45)',
    );
  });

  it('falls back to a generic message for codes the frontend does not know', () => {
    expect(describeRegistryError('HostError: Error(Contract, #999)')).toBe(
      'The registry rejected the transaction (error #999).',
    );
  });

  it('returns null when there is no contract error code', () => {
    expect(describeRegistryError('Account not found')).toBeNull();
  });

  it('translates with the active locale', () => {
    setLocale('de');
    expect(describeRegistryError('HostError: Error(Contract, #3)')).toBe(
      'Dieser Vertrag ist bereits registriert. (Registry-Fehler #3)',
    );
  });

  it('covers every RegistryError code 1–50 with an English message', () => {
    for (let code = 1; code <= 50; code++) {
      const key = REGISTRY_ERROR_KEYS[code];
      expect(key, `code ${code}`).toBeDefined();
      expect(en[key].trim(), `code ${code}`).not.toBe('');
    }
    expect(new Set(Object.values(REGISTRY_ERROR_KEYS)).size).toBe(50);
  });
});
