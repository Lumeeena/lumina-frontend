'use client';

/**
 * The registration form, lifted out of `app/registry/page.tsx`.
 *
 * It moved for two reasons: the submit pipeline is now shared with the
 * deactivate flow (see `lib/sorobanTx.ts`), and the issue calls out that this
 * form has never had a test. As a component taking an injectable `register`, it
 * can have one.
 */
import { useEffect, useState } from 'react';
import { nativeToScVal } from '@stellar/stellar-sdk/base';
import { REGISTRY_CATEGORIES, type RegistryCategory } from '@/lib/categories';
import { CATEGORY_MESSAGE_KEYS, NETWORK_PASSPHRASE, REGISTRY_CONTRACT_ID, SOROBAN_RPC_URL } from '@/lib/registry';
import { createStellarDriver, submitContractCall, WalletRejectedError, type TxPhase } from '@/lib/sorobanTx';
import { trackTransaction } from '@/lib/pendingTransactions';
import { formatStroops } from '@/lib/formatters';
import { Button } from '@/components/ui/Button';
import { Fieldset, TextField, TextareaField } from '@/components/ui/FormField';
import { t } from '@/lib/i18n';
import { transactionRecovery } from '@/lib/errorRecovery';
import { useToast } from '@/components/ui/Toast';


export interface RegistrationInput {
  contractId: string;
  name: string;
  description: string;
  categories: RegistryCategory[];
}

export interface RegisterContractFormProps {
  walletAddress: string;
  register?: (
    input: RegistrationInput,
    owner: string,
    onPhase: (p: TxPhase) => void,
    wait?: (ms: number) => Promise<void>,
    onFeeEstimated?: (fee: string) => void
  ) => Promise<{ hash: string } | void>;
  /** Overrides transaction polling delay in integration tests. */
  transactionWait?: (ms: number) => Promise<void>;
  onRegistered?: () => void;
}

const defaultRegister = async (
  input: RegistrationInput,
  owner: string,
  onPhase: (p: TxPhase) => void,
  wait?: (ms: number) => Promise<void>,
  onFeeEstimated?: (fee: string) => void
) => {
  // Checked before the wallet is asked to sign: a registry the call does not
  // match should be explained here, not fail as an opaque simulation error.
  await assertRegistryVersion();

  // Lazy so the browser-only wallet kit stays out of this module's import
  // graph — see the matching note in OwnerContracts.
  const { signWithWallet } = await import('@/lib/wallet');

  // Tracked so the write's progress survives the user leaving this page; the
  // form's own phase state is lost on navigation. See `lib/pendingTransactions.ts`.
  return trackTransaction(t('pending.register', { name: input.name }), async report => {
    const result = await submitContractCall({
      driver: createStellarDriver({
        rpcUrl: SOROBAN_RPC_URL,
        networkPassphrase: NETWORK_PASSPHRASE,
        walletAddress: owner,
      }),
      call: {
        contractId: REGISTRY_CONTRACT_ID,
        method: 'register_contract',
        args: [
          nativeToScVal(owner, { type: 'address' }),
          nativeToScVal(input.contractId, { type: 'address' }),
          nativeToScVal(input.name, { type: 'string' }),
          nativeToScVal(input.description, { type: 'string' }),
          // The contract's fifth argument: a vec of category symbols. The
          // per-element type spec is what makes nativeToScVal emit symbols
          // rather than strings — a Soroban fieldless enum variant is a
          // symbol on the wire. The contract rejects an empty list
          // (`NoCategories`), which the form enforces before this runs.
          //
          // Ships with the contract upgrade that adds the argument: against the
          // pre-categories build this invocation fails simulation, so the two
          // releases are one deploy, not two (see the contract's DEPLOY.md).
          nativeToScVal(input.categories, { type: input.categories.map(() => 'symbol') }),
        ],
      },
      sign: async (xdr, opts) => {
        const signResult = await signWithWallet(xdr, opts);
        if ('error' in signResult) {
          throw new Error(signResult.error);
        }
        return { signedTxXdr: signResult.signedTxXdr };
      },
      walletAddress: owner,
      networkPassphrase: NETWORK_PASSPHRASE,
      onPhase: phase => {
        report(phase);
        onPhase(phase);
      },
      onFeeEstimated,
      wait,
    });
    return { hash: result.hash };
  });
};

const SUBMIT_LABEL_KEYS: Record<TxPhase, Parameters<typeof t>[0]> = {
  idle: 'register.registerContract',
  building: 'register.preparingTransaction',
  'awaiting-signature': 'register.approveInWallet',
  submitting: 'register.submitting',
  confirming: 'register.confirming',
  success: 'register.registerContract',
  error: 'register.registerContract',
};
const SUBMIT_LABELS = new Proxy({} as Record<TxPhase, string>, {
  get(_target, prop: TxPhase) {
    return t(SUBMIT_LABEL_KEYS[prop]);
  },
});

export default function RegisterContractForm({
  walletAddress,
  register = defaultRegister,
  transactionWait,
  onRegistered,
}: RegisterContractFormProps) {
  const { addToast } = useToast();
  const [contractId, setContractId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categories, setCategories] = useState<RegistryCategory[]>([]);
  const [categoryError, setCategoryError] = useState('');
  const [phase, setPhase] = useState<TxPhase>('idle');
  const [message, setMessage] = useState('');
  const [transactionHash, setTransactionHash] = useState<string | null>(null);
  const [estimatedFee, setEstimatedFee] = useState<string | null>(null);
  const [rejected, setRejected] = useState<{ key: string; error: WalletRejectedError } | null>(null);
  const inputKey = JSON.stringify([walletAddress, contractId, name, description, categories]);
  const canRetry = rejected?.key === inputKey;

  const busy = phase === 'building' || phase === 'awaiting-signature' || phase === 'submitting' || phase === 'confirming';

  useEffect(() => {
    if (!busy) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [busy]);

  function toggleCategory(category: RegistryCategory) {
    setCategoryError('');
    setCategories(prev =>
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;

    const input: RegistrationInput = {
      contractId: contractId.trim(),
      name: name.trim(),
      description: description.trim() || t('register.noDescription'),
      categories,
    };
    if (!input.contractId || !input.name) return;
    // The contract rejects an empty category list (`NoCategories`), and a
    // silent no-op submit would leave the user wondering why nothing happened.
    if (input.categories.length === 0) {
      setCategoryError(t('register.selectCategory'));
      return;
    }

    setMessage('');
    if (!canRetry) setEstimatedFee(null);
    setPhase('building');
    try {
      const result = canRetry
        ? await rejected.error.retry()
        : await register(input, walletAddress, setPhase, transactionWait, setEstimatedFee);
      setRejected(null);
      if (result?.hash) {
        setTransactionHash(result.hash);
        sessionStorage.setItem(`tx-${Date.now()}`, result.hash);
      }
      setPhase('success');
      setMessage(t('register.successMessage', { name: input.name }));
      addToast({
        type: 'success',
        title: t('register.successMessage', { name: input.name }),
      });
      setContractId('');
      setName('');
      setDescription('');
      setCategories([]);
      setTransactionHash(null);
      setEstimatedFee(null);
      onRegistered?.();
    } catch (err) {
      setPhase('error');
      setRejected(err instanceof WalletRejectedError ? { key: inputKey, error: err } : null);
      const errorMessage = err instanceof Error ? err.message : t('register.registrationFailed');
      setMessage(errorMessage);
      addToast({
        type: 'error',
        title: t('register.registrationFailed'),
        message: errorMessage,
      });
      if (transactionHash) {
        sessionStorage.setItem(`tx-${Date.now()}`, transactionHash);
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">

      <TextField
        id="reg-contract-id"
        label={t('register.contractId')}
        value={contractId}
        onChange={e => setContractId(e.target.value)}
        placeholder={t('register.contractIdPlaceholder')}
        inputClassName="mono"
        required
      />

      <TextField
        id="reg-name"
        label={t('register.projectName')}
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder={t('register.namePlaceholder')}
        required
      />

      <TextareaField
        id="reg-description"
        label={t('register.description')}
        value={description}
        onChange={e => setDescription(e.target.value)}
        rows={3}
        placeholder={t('register.descriptionPlaceholder')}
        inputClassName="resize-y"
      />

      <Fieldset
        legend={
          <>
            {t('register.categoriesLabel')}{' '}
            <span className="text-[var(--color-text-muted)] font-normal">{t('register.categoriesHint')}</span>
          </>
        }
        error={categoryError || undefined}
      >
        <div className="flex flex-wrap gap-1.5">
          {REGISTRY_CATEGORIES.map(category => {
            const selected = categories.includes(category);
            return (
              <button
                key={category}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleCategory(category)}
                className={`text-xs font-semibold px-2.5 py-1.5 rounded-full border transition-colors ${
                  selected
                    ? 'bg-[var(--color-accent-surface)] text-[var(--color-accent-text)] border-[var(--color-border-strong)]'
                    : 'bg-[var(--color-bg-base)] text-[var(--color-text-secondary)] border-[var(--color-border-default)] hover:border-[var(--color-border-strong)]'
                }`}
              >
                {t(CATEGORY_MESSAGE_KEYS[category])}
              </button>
            );
          })}
        </div>
      </Fieldset>

      <Button
        type="submit"
        variant="primary"
        size="md"
        loading={busy}
        loadingText={SUBMIT_LABELS[phase]}
        className="mt-1 w-full"
      >
        {canRetry && !busy ? t('soroban.retrySignature') : SUBMIT_LABELS[phase]}
      </Button>

      {estimatedFee && phase !== 'idle' && phase !== 'success' && (
        <p className="text-xs text-[var(--color-text-muted)] text-center">
          {t("register.estimatedFee", { fee: formatStroops(estimatedFee) })}
        </p>
      )}

      {phase === 'success' && (
        <div role="status" className="text-xs text-[var(--color-success-text)] bg-[var(--color-success-bg)] rounded-lg px-3 py-2.5">
          {message}
        </div>
      )}
      {phase === 'error' && canRetry && (
        <div role="status" className="text-xs text-[var(--color-text-secondary)] bg-[var(--color-bg-subtle)] rounded-lg px-3 py-2.5">
          {t('soroban.rejectionPreserved')}
        </div>
      )}
      {phase === 'error' && !canRetry && (
        <div role="alert" className="text-xs text-[var(--color-error-text)] bg-[var(--color-error-bg)] rounded-lg px-3 py-2.5">
          <p>{message}</p>
          <p className="mt-1">{transactionRecovery(message)}</p>
        </div>
      )}
    </form>
  );
}
