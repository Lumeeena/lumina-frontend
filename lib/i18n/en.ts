import type { MessageCatalogue } from "./types";

const en: MessageCatalogue = {
  // ── Route errors ──────────────────────────────────────────────────────
  "error.failedToLoadRoute": "Failed to load {route}",
  "error.routeRecoveryHint":
    "This is usually a temporary issue reaching the Stellar network. The rest of the app is still available.",
  "error.tryAgain": "Try again",
  "error.errorDigest": "Error digest: {digest}",

  // ── Backend unavailable ───────────────────────────────────────────────
  "error.backendUnavailableTitle": "Lumina data is temporarily unavailable",
  "error.backendUnavailableBody":
    "We couldn't reach the indexer. Check your connection or try again in a moment; your request has not been lost.",
  "error.retry": "Retry",
  "error.retrying": "Retrying\u2026",

  // ── 404 ───────────────────────────────────────────────────────────────
  "notFound.code": "404",
  "notFound.title": "Page not found",
  "notFound.body":
    "That address, hash, or route doesn't exist. Double-check the URL or use the Explorer to look up an account or transaction.",
  "notFound.openExplorer": "Open Explorer",
  "notFound.orGoTo": "Or go to",

  // ── Connection indicator ──────────────────────────────────────────────
  "connection.idle": "IDLE",
  "connection.connecting": "CONNECTING",
  "connection.live": "LIVE",
  "connection.reconnecting": "RECONNECTING",
  "connection.polling": "POLLING",
  "connection.explainIdle":
    "The feed is waiting to connect. The displayed data may not be current yet.",
  "connection.explainConnecting":
    "A live connection is opening. The feed shows the most recently loaded data until it connects.",
  "connection.explainConnected":
    "Transactions arrive as soon as the server publishes them, so the feed stays current.",
  "connection.explainReconnecting":
    "The live connection was interrupted. Existing data remains visible while Lumina reconnects.",
  "connection.explainDisconnected":
    "Live updates are unavailable. The feed refreshes every 30 seconds, so data may be up to 30 seconds old.",
  "connection.explainUnsupported":
    "This browser cannot receive live updates. The feed refreshes every 30 seconds, so data may be up to 30 seconds old.",
  "connection.reasonUnsupported": "live updates not supported here",
  "connection.reasonUnreachable": "server unreachable",
  "connection.reasonRefused": "server refused the connection",
  "connection.whatDoesMean": "What does {label} mean?",

  // ── Transaction explorer ──────────────────────────────────────────────
  "explorer.couldNotLoad": "Could not load more transactions.",
  "explorer.noTransactionsYet": "No transactions indexed yet.",
  "explorer.noMatchingFilters": "No transactions match these filters.",
  "explorer.filteredCount": "{filtered} of {total} loaded",
  "explorer.loadedCount": "{count} loaded",
  "explorer.loading": "Loading\u2026",
  "explorer.loadMore": "Load more",
  "explorer.endOfResults": "End of results",

  // ── Live feed ─────────────────────────────────────────────────────────
  "liveFeed.fetching": "Fetching live data...",
  "liveFeed.noTransactions": "No transactions found.",
  "liveFeed.updated": "Updated {time}",
  "liveFeed.pauseFeed": "Pause feed",
  "liveFeed.resumeFeed": "Resume feed",
  "liveFeed.resumeFeedCount": "Resume feed ({count})",
  "liveFeed.updatesWaiting":
    "{count} {count, plural, one {update} other {updates}} waiting",
  "liveFeed.updatesArrived":
    "{count} {count, plural, one {update} other {updates}} arrived while paused",
  "liveFeed.newTransactions":
    "{count} new {count, plural, one {transaction} other {transactions}}",

  // ── Account operations ────────────────────────────────────────────────
  "accountOps.noOperations": "No operations yet.",
  "accountOps.showingRecent": "Showing {count} of your recent operations",
  "accountOps.allOperations": "All {count} operations",
  "accountOps.couldNotLoad": "Could not load more operations.",
  "accountOps.endOfResults": "End of results",

  // ── Account transactions ──────────────────────────────────────────────
  "accountTxs.noTransactions": "No transactions yet.",
  "accountTxs.showingRecent": "Showing the {count} most recent transactions",
  "accountTxs.allTransactions": "All {count} transactions",
  "accountTxs.couldNotLoad": "Could not load more transactions.",
  "accountTxs.endOfResults": "End of results",

  // ── Account detail page ───────────────────────────────────────────────
  "account.breadcrumbExplorer": "Explorer",
  "account.breadcrumbAccounts": "Accounts",
  "account.notFoundTitle": "Account Not Found",
  "account.notFoundBody":
    "The address {address} does not exist on Stellar Mainnet, or has never been funded. Check the address and network, or fund the account before looking it up again.",
  "account.merged": "Merged",
  "account.lastModifiedLedger": "Last modified at ledger {ledger}",
  "account.statSequence": "Sequence",
  "account.statSubentries": "Subentries",
  "account.statSponsoring": "Sponsoring",
  "account.statSponsored": "Sponsored",
  "account.flagAuthRequired": "Auth Required",
  "account.flagAuthRevocable": "Auth Revocable",
  "account.flagAuthImmutable": "Auth Immutable",
  "account.flagAuthClawbackEnabled": "Clawback Enabled",
  "account.flagNone": "No Special Flags",
  "account.balancesTitle": "Balances",
  "account.balancesAriaLabel": "Account balances",
  "account.balanceAsset": "Asset",
  "account.balanceIssuer": "Issuer",
  "account.balanceBalance": "Balance",
  "account.balanceLimit": "Limit",
  "account.recentTransactions": "Recent Transactions",
  "account.tradesTitle": "Trades",
  "account.tradesUnavailable":
    "Trade history is unavailable. Check your connection and refresh this page to try again.",
  "account.recentOperations": "Recent Operations",
  "account.trustlinesTitle": "Trustline History",
  "account.trustlinesUnavailable":
    "Trustline history is unavailable. Check your connection and refresh this page to try again.",

  // ── Assets ────────────────────────────────────────────────────────────
  "assets.noAssetsYet":
    "No assets indexed yet. Once the indexer sees a balance or a transfer for an asset, it appears here.",
  "assets.searchPlaceholder": "Search loaded assets by code or issuer",
  "assets.orderBy": "Order by",
  "assets.holders": "Holders",
  "assets.volume": "Volume",
  "assets.couldNotLoad": "Could not load more assets.",
  "assets.noMatch": "No loaded asset matches \u201c{query}\u201d.",
  "assets.searchCoversLoaded":
    "That search covers the {count} {noun} loaded so far. Load more to widen it.",
  "assets.endOfAssets": "End of assets",
  "assets.thAsset": "Asset",
  "assets.thIssuer": "Issuer",
  "assets.thSupply": "Supply",
  "assets.thHolders": "Holders",

  // ── Copy button ───────────────────────────────────────────────────────
  "copy.copy": "Copy",
  "copy.copied": "Copied!",
  "copy.failed": "Failed",
  "copy.copyAddress": "Copy address to clipboard",
  "copy.copiedAddress": "Address copied to clipboard",
  "copy.copyHash": "Copy transaction hash to clipboard",
  "copy.copiedHash": "Transaction hash copied to clipboard",

  // ── Load more footer ──────────────────────────────────────────────────
  "loadMore.loadMore": "Load more",
  "loadMore.loading": "Loading\u2026",
  "loadMore.retry": "Retry",

  // ── Watch feed ────────────────────────────────────────────────────────
  "watch.liveActivity": "Live activity",
  "watch.emptyTitle": "You are not watching any addresses yet",
  "watch.emptyBody":
    "Use the bookmark next to any address to follow its activity here, and get an alert when something happens on it.",
  "watch.waiting": "Waiting for activity on your watched addresses\u2026",
  "watch.watchedAddresses":
    "{count} watched {count, plural, one {address} other {addresses}}",
  "watch.matchingAlerts":
    "{count} matching {count, plural, one {alert} other {alerts}} this session",
  "watch.alert": "alert",

  // ── Register contract form ────────────────────────────────────────────
  "register.contractId": "Contract ID",
  "register.projectName": "Project Name",
  "register.description": "Description",
  "register.categoriesLabel": "Categories",
  "register.categoriesHint": "(pick at least one)",
  "register.selectCategory": "Select at least one category.",
  "register.registerContract": "Register Contract",
  "register.preparingTransaction": "Preparing transaction\u2026",
  "register.approveInWallet": "Approve in your wallet\u2026",
  "register.submitting": "Submitting\u2026",
  "register.confirming": "Confirming\u2026",
  "register.successMessage":
    "{name} registered \u2014 Lumina will begin indexing shortly.",
  "register.registrationFailed": "Registration failed.",
  "register.estimatedFee": "Estimated fee: {fee} XLM",

  // ── Owner contracts ───────────────────────────────────────────────────
  "owner.loadingContracts": "Loading your contracts\u2026",
  "owner.noContracts": "You haven't registered any contracts yet.",
  "owner.noContractsHint":
    "Register one with the form to opt it into Lumina indexing.",
  "owner.deactivate": "Deactivate",
  "owner.deregister": "Deregister",
  "owner.deregistering": "Deregistering\u2026",
  "owner.deregisterConfirm":
    "Permanently remove {name} from the registry? This cannot be undone.",
  "owner.deregistrationFailed": "Deregistration failed.",
  "owner.pendingDeregister": "Deregister {contract}",
  "owner.preparing": "Preparing\u2026",
  "owner.approveInWallet": "Approve in wallet\u2026",
  "owner.active": "Active",
  "owner.deactivated": "Deactivated",
  "owner.staking": "Staking\u2026",
  "owner.stake": "Stake",
  "owner.stakeAnyway": "Stake anyway",
  "owner.reserveWarningTitle":
    "This stake would take your account below its minimum balance.",
  "owner.reserveExplanation":
    "Stellar keeps a minimum amount of XLM in every account, called the reserve. It is 1 XLM for an account with nothing else in it, plus 0.5 XLM for each trustline, offer or other entry it owns, and that part cannot be spent. After this stake your account would hold {remaining} XLM, below the {minimum} XLM reserve. An account under its reserve can still receive XLM but cannot send transactions until it is topped up.",
  "owner.withdrawing": "Withdrawing\u2026",
  "owner.withdrawStake": "Withdraw stake",
  "owner.stakeAmountLabel": "Stake amount for {name}",
  "owner.stakeAmountPlaceholder": "Amount (base units)",
  "owner.invalidStakeAmount":
    "Enter a whole amount greater than zero, in the stake token's base units.",
  "owner.stakingFailed": "Staking failed.",
  "owner.withdrawalFailed": "Withdrawal failed.",
  "owner.deactivationFailed": "Deactivation failed.",
  "owner.hideHistory": "Hide history",
  "owner.historyCount": "History ({count})",
  "owner.noRegistryEvents": "No registry events indexed for this contract yet.",
  "owner.slashHistory": "Slash history",
  "owner.lifetimeSlashed": "Lifetime slashed: {amount} XLM",
  "owner.loadingSlashHistory": "Loading slash history\u2026",
  "owner.couldNotLoadSlashHistory": "Could not load slash history.",
  "owner.noSlashes": "No slashes recorded.",
  "owner.withdrawBlockerActive":
    "Deactivate this registration first; stake can only be withdrawn once it is deactivated.",
  "owner.withdrawBlockerLocked":
    "A slash landed recently, so withdrawal is locked until ledger {until} (currently {current}, {remaining} to go).",
  "owner.withdrawBlockerNoStake": "There is no stake to withdraw.",
  "owner.staked": "Staked",
  "owner.ledgerPrefix": "ledger",
  "owner.slashHistoryRetryHint": "Check your connection, then retry.",
  "owner.retrySlashHistory": "Retry slash history",

  // ── Registry event labels ─────────────────────────────────────────────
  "registryEvent.registered": "Registered",
  "registryEvent.deactivated": "Deactivated",
  "registryEvent.metadataUpdated": "Metadata updated",
  "registryEvent.ownershipTransferred": "Ownership transferred",
  "registryEvent.unknown": "Registry event",
  "registry.configTitle": "Registry configuration",
  "registry.admin": "Admin",
  "registry.feeReceiver": "Fee receiver",
  "registry.registerFee": "Register fee",
  "registry.minimumStake": "Minimum stake",
  "registry.slashTimelock": "Slash timelock",
  "registry.writesPaused": "Writes paused",
  "registry.pauseBanner":
    "Registry writes are paused. Registration and other write actions may fail until the registry is unpaused.",
  "registry.configLoading": "Loading registry configuration\u2026",
  "registry.configUnavailable":
    "Registry configuration is unavailable right now.",
  "registry.unknown": "Unknown",
  "registry.yes": "Yes",
  "registry.no": "No",
  "accounts.topTitle": "Top accounts",
  "accounts.topDescription":
    "Accounts ranked by native XLM balance. This ranking reflects accounts indexed by this Lumina deployment and the balances the indexer has recorded.",
  "accounts.topLoading": "Loading top accounts\u2026",

  // ── Soroban transaction pipeline ──────────────────────────────────────
  "soroban.couldNotPrepare": "Could not prepare the transaction.",
  "soroban.signatureDeclined": "Signature was declined in your wallet.",
  "soroban.couldNotSign":
    "Could not sign the transaction. Check your wallet and try again.",
  "soroban.retrySignature": "Retry signature",
  "soroban.prepareAgain":
    "The saved transaction is no longer usable. Submit again to prepare a fresh transaction; your inputs are saved.",
  "soroban.rejectionPreserved":
    "Signature declined. Your inputs and prepared transaction are saved. You can retry when ready.",
  "soroban.networkRejected": "The network rejected the transaction.",
  "soroban.pendingConfirmation":
    "The transaction was submitted but has not confirmed yet. Check again in a moment.",
  "soroban.transactionFailed":
    "The transaction did not succeed (status: {status}).",

  // ── Registry contract errors (codes 1–50, see lumina-contracts RegistryError) ──
  "registryError.alreadyInitialized": "The registry is already initialized.",
  "registryError.unauthorized": "You are not allowed to do this. Use the owner's wallet or the governance flow.",
  "registryError.alreadyRegistered": "This contract is already registered.",
  "registryError.contractNotFound": "This contract is not registered.",
  "registryError.invalidMetadata": "The contract details are invalid. Check the name and description.",
  "registryError.notOwner": "Only the registered owner can do this. Switch to the owner's wallet.",
  "registryError.notInitialized": "The registry has not been initialized yet.",
  "registryError.proposalNotFound": "That proposal does not exist.",
  "registryError.thresholdNotMet": "The proposal does not have enough approvals yet.",
  "registryError.timelockNotElapsed": "The proposal's waiting period has not ended yet.",
  "registryError.alreadyApproved": "You have already approved this proposal.",
  "registryError.notAdmin": "Only registry admins can do this.",
  "registryError.invalidThreshold": "The approval threshold does not fit the admin set.",
  "registryError.alreadyExecuted": "This proposal has already been executed.",
  "registryError.stakingNotConfigured": "Staking is not open on this registry yet.",
  "registryError.invalidAmount": "The amount must be greater than zero.",
  "registryError.insufficientStake": "The stake on this contract is smaller than the requested amount.",
  "registryError.stakeLocked": "The stake is still locked. Try again after the lock period ends.",
  "registryError.registrationActive": "The contract is still active. Deactivate it first.",
  "registryError.noCategories": "Choose at least one category.",
  "registryError.stakeNotEmpty": "Withdraw the remaining stake before deregistering.",
  "registryError.invalidRateLimit": "The rate limit settings are invalid.",
  "registryError.notAllowlisted": "Your address is not on the registration allowlist.",
  "registryError.registrationRateLimited": "Too many requests in a short time. Wait and try again.",
  "registryError.insufficientFee": "The registration fee was not paid. Check your token balance.",
  "registryError.invalidTags": "Use at most 10 tags, each up to 16 characters.",
  "registryError.invalidAttestation": "The attestation label is empty or too long, or the attestation limit is reached.",
  "registryError.attestationNotFound": "You have no attestation to revoke on this contract.",
  "registryError.overlappingAddress": "The token or treasury address is itself a registered contract.",
  "registryError.adminSetTooSmall": "The registry must keep at least two admins.",
  "registryError.alreadyAdmin": "That address is already an admin.",
  "registryError.adminNotFound": "That address is not an admin.",
  "registryError.thresholdAlreadySet": "That is already the current threshold.",
  "registryError.alreadyVerified": "The contract already has this verification status.",
  "registryError.stakingAlreadyConfigured": "Staking is already configured with these settings.",
  "registryError.invalidInput": "One of the values is invalid. Check your input.",
  "registryError.slashNotFound": "That slash record does not exist.",
  "registryError.responseAlreadyExists": "This slash already has a response.",
  "registryError.contractBalanceInsufficient": "The registry's token balance is too low to complete this safely.",
  "registryError.stakeOverflow": "The amount is too large.",
  "registryError.invalidUri": "The metadata link must use http, https, ipfs or ipns and be at most 2048 characters.",
  "registryError.invalidBatchSize": "A batch must contain between 1 and 10 actions.",
  "registryError.nestedBatch": "A batch cannot contain another batch.",
  "registryError.selfRegistration": "The registry cannot register itself.",
  "registryError.paused": "The registry is paused. Try again later.",
  "registryError.invalidAdminWeight": "Admin weight must be at least 1.",
  "registryError.reentrantCall": "Another registry call is still in progress. Try again.",
  "registryError.noPendingTransfer": "There is no pending ownership transfer.",
  "registryError.invalidProposalDeposit": "The proposal deposit cannot be negative.",
  "registryError.proposalDepositNotForfeitable": "This deposit cannot be forfeited yet.",
  "registryError.unknown": "The registry rejected the transaction (error #{code}).",
  "registryError.withCode": "{message} (registry error #{code})",

  // ── Pending transactions ──────────────────────────────────────────────
  "pending.title": "Transactions",
  "pending.register": "Register {name}",
  "pending.deactivate": "Deactivate {contract}",
  "pending.stake": "Stake on {contract}",
  "pending.withdraw": "Withdraw stake from {contract}",
  "pending.building": "Preparing",
  "pending.awaitingSignature": "Waiting for your wallet",
  "pending.submitting": "Submitting",
  "pending.confirming": "Confirming on the network",
  "pending.succeeded": "Confirmed",
  "pending.failed": "Failed",
  "pending.failedFallback": "The transaction did not complete.",
  "pending.dismiss": "Dismiss",

  // ── Stats ─────────────────────────────────────────────────────────────
  "stats.noOperationsYet": "No operations indexed yet.",

  // ── Events ────────────────────────────────────────────────────────────
  "events.noEventsYet":
    "No events indexed for this contract yet. Event indexing is opt-in on the indexer (INDEXED_CONTRACT_IDS/REGISTRY_CONTRACT_ID) \u2014 see the lumina-backend README.",

  // ── Search ────────────────────────────────────────────────────────────
  "search.noMemoMatch":
    "No transactions carry anything like this memo. Memo search matches order references and short codes \u2014 try a few characters of it.",

  // ── Activity labels ───────────────────────────────────────────────────
  "activity.indexed": "Indexed activity",
  "activity.noEvents": "No events yet",
  "activity.unknown": "Activity unknown",

  // ── Table headers ─────────────────────────────────────────────────────
  "table.hash": "Hash",
  "table.ledger": "Ledger",
  "table.ops": "Ops",
  "table.time": "Time",
  "table.type": "Type",
  "table.transaction": "Transaction",
  "table.detail": "Detail",
  "table.source": "Source",
  "table.operations": "Operations",
  "table.fee": "Fee",
  "table.contract": "Contract",
  "table.topic": "Topic",
  "table.value": "Value",

  // ── Common UI ─────────────────────────────────────────────────────────
  "common.search": "Search",
  "common.close": "Close",
  "common.clear": "Clear",
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.loading": "Loading\u2026",
  "common.error": "Error",
  "common.retry": "Retry",
  "common.connect": "Connect Wallet",
  "common.disconnect": "Disconnect",
  "common.copy": "Copy",
  "common.copied": "Copied!",
  "common.xlm": "XLM",

  // ── Skip link ─────────────────────────────────────────────────────────
  "skipLink.skipToMain": "Skip to main content",

  // ── Theme toggle ──────────────────────────────────────────────────────
  "theme.system": "System theme",
  "theme.light": "Light theme",
  "theme.dark": "Dark theme",

  // ── Keyboard shortcuts ────────────────────────────────────────────────
  "shortcuts.title": "Keyboard shortcuts",
  "shortcuts.search": "Search",
  "shortcuts.showList": "Show this list",
  "shortcuts.description":
    "Shortcuts never use Ctrl, Cmd or Alt and are ignored while you type in a field.",
  "shortcuts.enable": "Enable keyboard shortcuts",
  "shortcuts.sequence": "{start} then {key}",
  "shortcuts.route.home": "Home",
  "shortcuts.route.explorer": "Explorer",
  "shortcuts.route.transactions": "Transactions",
  "shortcuts.route.events": "Contract Events",
  "shortcuts.route.graphql": "GraphQL",
  "shortcuts.route.registry": "Registry",
  "shortcuts.route.stats": "Stats",

  // ── Search page ───────────────────────────────────────────────────────
  "search.heading": "Search",
  "search.description":
    "One box for everything on the network. Type what you have \u2014 no need to say what it is.",
  "search.accountAddress": "Account address",
  "search.contractId": "Contract id \u2014 its events",
  "search.transactionHash": "Transaction hash",
  "search.memoSearch": "Memo search, ranked by the backend",
  "search.searching": "Searching the index\u2026",
  "search.resultsCount":
    "{count} transaction{count, plural, one {} other {s}} matching",
  "search.rankedByMemo": ", ranked by memo relevance.",
  "search.helpText":
    "Looking for an account or contract? Paste its full address \u2014 the explorer takes you straight there.",

  // ── Transactions page ─────────────────────────────────────────────────
  "transactions.heading": "Transactions",
  "transactions.loading": "Loading transactions\u2026",

  // ── Transaction detail page ───────────────────────────────────────────
  "transaction.backToTransactions": "\u2190 Back to Transactions",
  "transaction.notFoundTitle": "Transaction Not Found",
  "transaction.notFoundBody":
    "The transaction {hash} is not in the index \u2014 it may be too new, or it may never have been included in a ledger. Check the hash and network, then look it up again after the transaction has confirmed.",
  "transaction.includedInLedger": "Included in ledger {ledger}",
  "transaction.statStatus": "Status",
  "transaction.statFee": "Fee",
  "transaction.statOperations": "Operations",
  "transaction.statTime": "Time",
  "transaction.statusSuccessful": "Successful",
  "transaction.statusFailed": "Failed",
  "transaction.detailsHeading": "Details",
  "transaction.sourceAccount": "Source account",
  "transaction.viewSourceAtLedger": "View source account at ledger {ledger}",
  "transaction.memoType": "Memo type",
  "transaction.memoTypeNone": "none",
  "transaction.memo": "Memo",
  "transaction.preconditionsHeading": "Preconditions",
  "transaction.operationsHeading": "Operations",
  "transaction.operationsCaption": "Transaction operations",
  "transaction.opColType": "Type",
  "transaction.opColFrom": "From",
  "transaction.opColTo": "To",
  "transaction.opColAmount": "Amount",
  "transaction.opColTime": "Time",
  "transaction.noOperations":
    "No operations were indexed for this transaction.",

  // ── Stats page ────────────────────────────────────────────────────────
  "stats.heading": "Network Stats",
  "stats.description":
    "Indexer health and Stellar network throughput at a glance.",
  "stats.latestLedger": "Latest Ledger",
  "stats.stellarMainnet": "Stellar Mainnet",
  "stats.txsLastLedger": "Txs (last ledger)",
  "stats.successfulFailed": "Successful + failed",
  "stats.contractsRegistered": "Contracts Registered",
  "stats.viaLumina": "Via Lumina Registry",
  "stats.avgLedgerTime": "Avg Ledger Time",
  "stats.protocolTarget": "~5s",
  "stats.protocolTargetHint": "Protocol target, not a live average",
  "stats.operationBreakdown": "Operation Type Breakdown",
  "stats.basedOnRecent": "Based on the most recent {count} indexed operations.",

  // ── Registry page ─────────────────────────────────────────────────────
  "registry.loading": "Loading registry\u2026",
  "registry.sessionRestoreFailed": "Your saved wallet session could not be restored.",
  "registry.networkMismatchTitle": "Network Mismatch",
  "registry.networkMismatch": "Your wallet is on {walletNetwork}, but this app uses {appNetwork}. Switch your wallet to the Stellar testnet before trying again.",
  "registry.connectFailed": "Could not connect to your wallet.",
  "registry.disconnectFailed": "Could not disconnect your wallet. Disconnect in the wallet extension, then refresh this page.",
  "registry.walletRetry": "{error} Open your wallet and choose Connect Wallet to try again.",
  "registry.category.DeFi": "DeFi",
  "registry.category.Nft": "NFT",
  "registry.category.Gaming": "Gaming",
  "registry.category.Identity": "Identity",
  "registry.category.Infrastructure": "Infrastructure",
  "registry.category.Payments": "Payments",
  "registry.category.Oracle": "Oracle",
  "registry.category.Dao": "DAO",
  "registry.category.Other": "Other",
  "registry.heading": "Lumina Registry",
  "registry.description":
    "An on-chain Soroban manifest of contracts Lumina indexes. Register your contract to opt into priority indexing \u2014 permissionless, on Stellar/Soroban testnet.",
  "registry.registerContract": "Register a Contract",
  "registry.connecting": "Connecting\u2026",
  "registry.connectPrompt":
    "Connect a wallet to register and manage contracts.",
  "registry.walletLocked": "Your wallet is locked",
  "registry.unlockHint": "Unlock your wallet extension and try again.",
  "registry.myContracts": "My Contracts",
  "registry.recentlyRegistered": "Recently Registered",
  "registry.all": "All",
  "registry.filterByCategory": "Filter by category",
  "registry.connectToSee":
    "Connect a wallet to see the contracts you registered.",
  "registry.loadingEntries": "Loading registry entries\u2026",
  "registry.noActiveContracts": "No active {category} contracts.",
  "registry.noContractsYet": "No contracts registered yet.",
  "registry.couldNotReach": "Couldn't reach the registry contract.",

  // ── GraphQL page ──────────────────────────────────────────────────────
  "graphql.heading": "GraphQL Playground",
  "graphql.endpoint": "Lumina GraphQL endpoint:",
  "graphql.queryExamples": "Query Examples",
  "graphql.recentQueries": "Recent Queries",
  "graphql.noHistory": "Edited queries will appear here.",
  "graphql.queryEditor": "Query Editor",
  "graphql.running": "Running\u2026",
  "graphql.runQuery": "Run Query",
  "graphql.response": "Response",
  "graphql.clickToRun": "Click \u201cRun Query\u201d to see the response.",

  // ── Explorer page ─────────────────────────────────────────────────────
  "explorer.heading": "Explorer",
  "explorer.description":
    "Search any Stellar account or browse recent transactions in real time.",
  "explorer.searchPlaceholder":
    "Search an account, transaction, contract or memo\u2026",
  "explorer.recentTransactions": "Recent Transactions",

  // ── Events page ───────────────────────────────────────────────────────
  "events.heading": "Contract Events",
  "events.description":
    "Soroban contract events indexed via RPC, newest first.",
  "events.contractIdPlaceholder": "Contract ID (C...)",
  "events.filter": "Filter",

  // ── Assets page ───────────────────────────────────────────────────────
  "assets.heading": "Assets",
  "assets.description":
    "Every asset Lumina indexes, with the supply and holder counts behind it.",

  // ── Asset detail page ─────────────────────────────────────────────────
  "assetDetail.backToAssets": "\u2190 Back to Assets",
  "assetDetail.eyebrow": "Asset",
  "assetDetail.nativeAsset": "Native asset",
  "assetDetail.customAsset": "Custom asset",
  "assetDetail.nativeStellarAsset": "Native Stellar asset",
  "assetDetail.statSupply": "Supply",
  "assetDetail.statHolders": "Holders",
  "assetDetail.stat30dVolume": "30d Volume",
  "assetDetail.detailsAriaLabel": "Asset details",
  "assetDetail.rowAssetCode": "Asset code",
  "assetDetail.rowIssuer": "Issuer",
  "assetDetail.transferVolumeHeading": "Transfer Volume",
  "assetDetail.noActivityTitle": "No activity in the last 30 days",
  "assetDetail.noActivityBody":
    "Transfer volume for {asset} will appear here once this asset is sent or received.",
  "assetDetail.chartTitle": "{asset} transfer volume",
  "assetDetail.chartDescription":
    "Daily transfer volume for {asset} over the last 30 days.",
  "assetDetail.chartCaption":
    "Transfer volume (sent + received) per day \u00b7 last 30 days \u00b7 daily buckets",

  // ── Watch page ────────────────────────────────────────────────────────
  "watch.backgroundNotifications": "Background notifications",
  "watch.notificationDescription":
    "In-app alerts work everywhere in Lumina. This is the separate opt-in for an operating-system notification when the tab is not in front of you.",

  // ── Footer ────────────────────────────────────────────────────────────
  "footer.version": "Lumina frontend v{version}",
  "footer.copyVersion": "Copy version for bug reports",

  // ── SearchBar ─────────────────────────────────────────────────────────
  "searchBar.placeholder": "Search an account, transaction, contract or memo\u2026",

  // ── Developer portal ──────────────────────────────────────────────────
  "devPortal.heading": "Lumina Developer Portal",
  "devPortal.description":
    "Everything you need to integrate Lumina's Stellar API into your application. From your first query to production monitoring.",
  "devPortal.gettingStarted.title": "Getting Started",
  "devPortal.gettingStarted.description":
    "Step-by-step guide to making your first API request. Learn about authentication, pagination, and error handling with copy-paste code examples.",
  "devPortal.gettingStarted.cta": "Get started →",
  "devPortal.apiDocs.title": "API Documentation",
  "devPortal.apiDocs.description":
    "Explore the GraphQL schema with worked examples you can run live. Understand pagination patterns and error handling in depth.",
  "devPortal.apiDocs.cta": "Explore docs →",
  "devPortal.playground.title": "Query Playground",
  "devPortal.playground.description":
    "Write GraphQL queries and generate client code in JavaScript and Python. Test your queries live against the real API.",
  "devPortal.playground.cta": "Open playground →",
  "devPortal.usage.title": "Usage Dashboard",
  "devPortal.usage.description":
    "Monitor your API key usage and quota consumption. See request counts and trends over time.",
  "devPortal.usage.cta": "View dashboard →",
  "devPortal.webhooks.title": "Webhooks",
  "devPortal.webhooks.description":
    "Register webhooks for real-time event notifications. Monitor delivery attempts and test your endpoints.",
  "devPortal.webhooks.cta": "Manage webhooks →",
  "devPortal.quickStart.title": "Quick Start",
  "devPortal.quickStart.before": "New to Lumina? Head over to our",
  "devPortal.quickStart.link": "getting started guide",
  "devPortal.quickStart.after":
    "to learn the basics. You'll be querying the Stellar blockchain in minutes.",
  "devPortal.step1.action": "Make a request",
  "devPortal.step1.rest": "using our playground or your preferred language",
  "devPortal.step2.action": "Generate code",
  "devPortal.step2.rest": "in JavaScript or Python for your application",
  "devPortal.step3.action": "Monitor usage",
  "devPortal.step3.rest": "from your dashboard",

  // ── Getting started guide ─────────────────────────────────────────────
  "guide.heading": "Getting Started with Lumina",
  "guide.subtitle":
    "Learn how to make your first GraphQL query in just a few minutes.",
  "guide.step1.title": "Make Your First Request",
  "guide.step1.before": "The Lumina GraphQL API is available at",
  "guide.step1.after":
    ". Start with this simple query that fetches the latest ledger:",
  "guide.step1.hint":
    "Copy the code above and run it in your terminal. You should see the latest Stellar ledger information.",
  "guide.example.firstRequest": "First Request",
  "guide.example.pagination": "Query with Pagination",
  "guide.step2.title": "Work with Pagination",
  "guide.step2.intro":
    "For queries that return multiple items, we use cursor-based pagination.",
  "guide.step2.response":
    "The response includes a pageInfo object with hasNextPage and cursor fields:",
  "guide.step2.nextTitle": "How to fetch the next page:",
  "guide.step2.nextBefore": "To get the next page of results, pass the",
  "guide.step2.nextAfter": "from the previous response to the next query:",
  "guide.step3.title": "Handle Errors Gracefully",
  "guide.step3.before":
    "The GraphQL API returns HTTP 200 even when there are errors — check the",
  "guide.step3.after": "array in the response:",
  "guide.errors.title": "Common Errors:",
  "guide.errors.invalidQuery": "Invalid Query",
  "guide.errors.invalidQueryBefore":
    "Your GraphQL syntax is invalid. Check the",
  "guide.errors.invalidQueryLink": "playground",
  "guide.errors.invalidQueryAfter": "for the correct schema.",
  "guide.errors.notFound": "Not Found",
  "guide.errors.notFoundDesc":
    "The resource doesn't exist (e.g., an account that hasn't been funded on Stellar).",
  "guide.errors.serverError": "Server Error",
  "guide.errors.serverErrorDesc":
    "Our backend is temporarily unavailable. Retry with exponential backoff.",
  "guide.errorHandling.title": "Error Handling Pattern",
  "guide.step4.title": "Explore the Schema",
  "guide.step4.before": "Visit the",
  "guide.step4.link": "GraphQL Playground",
  "guide.step4.after":
    "to explore all available queries and data types. The playground includes worked examples you can run live against the API.",
  "guide.step4.popularLabel": "Popular queries:",
  "guide.step4.popularItems":
    "Recent transactions, Account balances, Contract events, Asset information, Payment history",
  "guide.next.title": "What's Next?",
  "guide.next.tryPlayground.label": "Try the playground:",
  "guide.next.tryPlayground.link": "Run live queries",
  "guide.next.readDocs.label": "Read the docs:",
  "guide.next.readDocs.link": "Dive deeper into pagination and error handling",
  "guide.next.generateCode.label": "Generate code:",
  "guide.next.generateCode.text":
    "Use the playground to write a query, then generate production-ready code in JavaScript or Python",
  "guide.next.monitorUsage.label": "Monitor usage:",
  "guide.next.monitorUsage.link": "Track your API consumption",

  // ── API documentation ─────────────────────────────────────────────────
  "apiDocs.heading": "API Documentation",
  "apiDocs.subtitleBefore":
    "Explore the GraphQL schema with worked examples you can run live against the API. All examples below are runnable in the",
  "apiDocs.subtitleLink": "GraphQL Playground",
  "apiDocs.pagination.title": "Pagination Guide",
  "apiDocs.pagination.intro":
    "All list queries in Lumina use cursor-based pagination. This approach is ideal for large datasets because it's:",
  "apiDocs.pagination.bulletScalable.label": "Scalable:",
  "apiDocs.pagination.bulletScalable.desc":
    "Cursors don't require offset calculations",
  "apiDocs.pagination.bulletStable.label": "Stable:",
  "apiDocs.pagination.bulletStable.desc":
    "Results don't shift if items are added/removed",
  "apiDocs.pagination.bulletEfficient.label": "Efficient:",
  "apiDocs.pagination.bulletEfficient.desc":
    "No need to fetch and skip earlier items",
  "apiDocs.pagination.returns": "Every list query returns:",
  "apiDocs.pagination.next":
    "To fetch the next page, pass the cursor from the previous response:",
  "apiDocs.errors.title": "Error Handling",
  "apiDocs.errors.before": "GraphQL always returns HTTP 200. Check the",
  "apiDocs.errors.after": "array for problems:",
  "apiDocs.errors.success": "Successful Response",
  "apiDocs.errors.error": "Error Response",
  "apiDocs.errors.checkBefore": "Always check for",
  "apiDocs.errors.checkMiddle": "before accessing",
  "apiDocs.errors.checkAfter": ".",
  "apiDocs.examples.title": "Worked Examples",
  "apiDocs.example.recentTransactions.name": "Recent Transactions",
  "apiDocs.example.recentTransactions.description":
    "Fetch the last 5 transactions on the network",
  "apiDocs.example.accountBalances.name": "Account Balances",
  "apiDocs.example.accountBalances.description":
    "Get all asset balances for an account (edit the address below)",
  "apiDocs.example.paymentHistory.name": "Payment History",
  "apiDocs.example.paymentHistory.description":
    "Fetch payment operations for an account (edit the address below)",
  "apiDocs.example.contractEvents.name": "Contract Events",
  "apiDocs.example.contractEvents.description":
    "Query Soroban contract events by contract address (edit the contract ID below)",
  "apiDocs.tryInPlayground": "Try in Playground",
  "apiDocs.viewDocs": "View Docs",
  "apiDocs.next.title": "Next Steps",
  "apiDocs.next.runExample.label": "Run an example:",
  "apiDocs.next.runExample.text":
    'Click "{button}" to run any of the examples above against the live API',
  "apiDocs.next.modify.label": "Modify and test:",
  "apiDocs.next.modify.text":
    "Edit the query in the playground to explore different fields and filters",
  "apiDocs.next.generate.label": "Generate code:",
  "apiDocs.next.generate.text":
    "Once your query works, generate JavaScript or Python code to integrate into your app",

  // ── Usage dashboard ───────────────────────────────────────────────────
  "usage.heading": "Usage Dashboard",
  "usage.subtitle":
    "Monitor your API key usage and quota consumption, protected by wallet ownership.",
  "usage.connectedOwner": "Connected Owner Account",
  "usage.walletRequired.title": "Wallet Ownership Required",
  "usage.walletRequired.body":
    "Key management is tied strictly to wallet ownership. Connect your Stellar wallet to view, create, and manage your private API keys.",
  "usage.connecting": "Connecting Wallet…",
  "usage.connectCta": "Connect Wallet to Access Keys",
  "usage.requestsThisWeek": "Requests This Week",
  "usage.peakDay": "Peak day: {count} requests",
  "usage.quotaRemaining": "Quota Remaining",
  "usage.quotaOfTotal": "of {total} total",
  "usage.quotaUsage": "Quota Usage",
  "usage.warning": "Warning",
  "usage.requestsOverTime": "Requests Over Time (Last 7 Days)",
  "usage.byApiKey": "Usage by API Key",
  "usage.keyManagement": "API Key Management",
  "usage.keyNamePlaceholder": "Key name (e.g. Staging Key)",
  "usage.createKey": "Create API Key",
  "usage.thKeyName": "Key Name",
  "usage.thApiKey": "API Key",
  "usage.thCreated": "Created",
  "usage.thUsage": "Usage",
  "usage.thAction": "Action",
  "usage.percentUsed": "{percent}% used",
  "usage.revoke": "Revoke",
  "usage.aboutKeys.title": "About Wallet-Protected Keys",
  "usage.aboutKeys.body":
    "API keys are associated 1:1 with your wallet address as your identity. Disconnecting your wallet protects your keys from display without deleting them.",

  // ── Code snippet ──────────────────────────────────────────────────────
  "codeSnippet.copy": "Copy",
  "codeSnippet.copied": "✓ Copied",
  "codeSnippet.copiedAria": "Code copied",
  "codeSnippet.copiedStatus": "Code copied to clipboard",
  "codeSnippet.copyError":
    "Clipboard access failed. Select the code and copy it manually.",

  // ── CommandPalette ────────────────────────────────────────────────────
  "commandPalette.placeholder": "Search routes and actions...",
  "commandPalette.noResults": "No results found",
  "commandPalette.selectHint": "Select",
  "commandPalette.navigateHint": "Navigate",
  "commandPalette.searchAction": "Search",
  "commandPalette.searchActionDescription":
    "Search Stellar addresses and transactions",
  "commandPalette.route.explorer.label": "Explorer",
  "commandPalette.route.explorer.description":
    "Search any Stellar account or browse recent transactions, updated live over a GraphQL subscription.",
  "commandPalette.route.transactions.label": "Transactions",
  "commandPalette.route.transactions.description":
    "Every indexed Stellar transaction, with filters, saved presets and cursor pagination.",
  "commandPalette.route.ledgers.label": "Ledgers",
  "commandPalette.route.ledgers.description":
    "Indexed Stellar ledgers, newest first: close time, transaction and operation counts, and any gaps in the index.",
  "commandPalette.route.search.label": "Search",
  "commandPalette.route.search.description":
    "Memo search across every indexed transaction \u2014 order references and short codes, ranked by the backend's trigram similarity.",
  "commandPalette.route.events.label": "Contract Events",
  "commandPalette.route.events.description":
    "Soroban contract events indexed by Lumina, filterable by contract id.",
  "commandPalette.route.assets.label": "Assets",
  "commandPalette.route.assets.description":
    "Every Stellar asset Lumina indexes \u2014 supply and holder counts, ordered by holders or by transfer volume.",
  "commandPalette.route.graphql.label": "GraphQL",
  "commandPalette.route.graphql.description":
    "Run queries against the Lumina GraphQL API from the browser, with worked examples.",
  "commandPalette.route.developers.label": "Developers",
  "commandPalette.route.developers.description":
    "API documentation, getting-started guide, and usage dashboard for developers building with Lumina.",
  "commandPalette.route.registry.label": "Registry",
  "commandPalette.route.registry.description":
    "An on-chain Soroban manifest of contracts Lumina indexes \u2014 register a contract to opt into indexing.",
  "commandPalette.route.stats.label": "Stats",
  "commandPalette.route.stats.description":
    "Indexer health and Stellar network throughput: latest ledger, transaction volume and the mix of operation types.",
  "commandPalette.route.watch.label": "Watch",
  "commandPalette.route.watch.description":
    "Follow Stellar addresses: one live feed of activity across everything you watch, with per-address alert filters.",

  // ── AddressLabelManager ───────────────────────────────────────────────
  "addressLabelManager.labels": "Labels",
  "addressLabelManager.manageLabels": "Manage address labels",
  "addressLabelManager.title": "Address Labels",
  "addressLabelManager.addNewLabel": "Add New Label",
  "addressLabelManager.addressPlaceholder": "Stellar address",
  "addressLabelManager.labelPlaceholder": "Label",
  "addressLabelManager.addLabel": "Add Label",
  "addressLabelManager.yourLabels": "Your Labels",
  "addressLabelManager.save": "Save",
  "addressLabelManager.edit": "Edit",
  "addressLabelManager.deleteLabel": "Delete label",
  "addressLabelManager.invalidFormat": "Invalid label format",
  "addressLabelManager.failedToRead": "Failed to read file",
  "addressLabelManager.export": "Export",
  "addressLabelManager.import": "Import",
  "addressLabelManager.exportTitle": "Export labels as JSON",
  "addressLabelManager.importTitle": "Import labels from JSON",
  "addressLabelManager.importFile": "Import labels file",

  // ── accountActivity ──
  "accountActivity.liveActivity": "Live Activity",
  "accountActivity.waitingForActivity": "Waiting for new activity on this account\u2026",
  "accountActivity.latestActivity": "Latest account activity",
  "accountActivity.viewTransactionLabel": "View {type} transaction {hash} on Stellar Expert (opens in a new tab)",
  // ── trustline ──
  "trustline.removed": "Removed",
  "trustline.set": "Set",
  "trustline.unknown": "Unknown",
  "trustline.couldNotLoadMore": "Could not load more trustline history.",
  "trustline.noChanges": "No trustline changes recorded for this account.",
  "trustline.showingRecent": "Showing {count} of recent trustline changes",
  "trustline.allChanges": "All {count} trustline {count, plural, one {change} other {changes}}",
  "trustline.limit": "Limit",
  "trustline.onStellarExpert": "on stellar.expert (opens in new tab)",
  "trustline.endOfHistory": "End of trustline history",
  // ── portfolio ──
  "portfolio.heading": "Portfolio Activity",
  "portfolio.selectAsset": "Select asset to view",
  "portfolio.couldNotLoad": "Could not load activity data.",
  "portfolio.noActivity": "No activity in the last 30 days",
  "portfolio.noActivityDescription": "Transfer volume for {asset} will appear here once this account sends or receives a payment.",
  "portfolio.transferVolume": "{asset} transfer volume",
  "portfolio.transferVolumeDescription": "Daily transfer volume for {asset} over the last 30 days, measured in {asset}.",
  "portfolio.caption": "Transfer volume (sent + received) per day \u00b7 last 30 days \u00b7 daily buckets",
  "portfolio.showLess": "Show less",
  "portfolio.showMore": "+{count} more",
  "portfolio.loadingVolume": "Loading transfer volume",
  // ── footer ──
  "footer.copied": "Copied!",
  "footer.copy": "Copy",
  "footer.reportProblem": "Report a problem",
  "footer.statusChangelog": "Status & Changelog",
  // ── watchAlertSettings ──
  "watchAlertSettings.alertFilter": "Alert filter for {address}",
  "watchAlertSettings.operation": "Operation",
  "watchAlertSettings.anyOperation": "Any operation",
  "watchAlertSettings.minimumAmount": "Minimum amount",
  "watchAlertSettings.any": "Any",
  "watchAlertSettings.asset": "Asset",
  "watchAlertSettings.noFilter": "No filter — every operation alerts.",
  "watchAlertSettings.filtersActive": "{count} {count, plural, one {filter} other {filters}} active.",
  "watchAlertSettings.resetDefault": "Reset to default",
  // ── registrySlashHistory ──
  "registrySlashHistory.slashHistory": "Slash history",
  "registrySlashHistory.hideSlashHistory": "Hide slash history",
  "registrySlashHistory.loadingSlashHistory": "Loading slash history…",
  "registrySlashHistory.couldNotReadHistory": "Couldn't read the slash history. Close and reopen to retry.",
  "registrySlashHistory.noSlashes": "No slashes recorded.",
  "registrySlashHistory.ledger": "ledger {ledger}",
  // ── registryEntryCard ──
  "registryEntryCard.categories": "Categories",
  "registryEntryCard.hideSlashHistory": "Hide slash history",
  "registryEntryCard.slashHistory": "Slash history",
  "registryEntryCard.loadingSlashHistory": "Loading slash history…",
  "registryEntryCard.couldNotReadHistory": "Couldn't read the slash history. Check your connection, then try again.",
  "registryEntryCard.retryHistory": "Retry history",
  "registryEntryCard.noSlashes": "No slashes recorded.",
  "registryEntryCard.ledger": "ledger {ledger}",
  // ── registrySupersededNotice ──
  "registrySupersededNotice.checking": "Checking for a replacement…",
  "registrySupersededNotice.current": "No replacement recorded.",
  "registrySupersededNotice.superseded": "Superseded",
  "registrySupersededNotice.replacedBy": "replaced by",
  "registrySupersededNotice.unavailable": "This registry does not record replacements yet.",
  "registrySupersededNotice.couldNotRead": "Couldn't check whether this entry has been replaced.",
  "registrySupersededNotice.retry": "Retry",
  // ── searchBar ──
  "searchBar.searchKindAccount": "Account",
  "searchBar.searchKindContract": "Contract",
  "searchBar.searchKindMuxed": "Muxed account",
  "searchBar.searchKindTransaction": "Transaction",
  "searchBar.searchKindMemo": "Memo search",
  // ── breadcrumbs ──
  "breadcrumbs.ariaLabel": "Breadcrumb",
  // ── pushOptIn ──
  "pushOptIn.unsupported": "This browser cannot deliver notifications for watched activity. The in-app alerts still work.",
  "pushOptIn.denied": "Notifications are blocked for this site. Re-enable them in your browser's site settings to get alerts while this tab is in the background. The in-app alerts are unaffected.",
  "pushOptIn.subscribed": "Browser notifications are on. You will be notified when a watched address is active and this tab is in the background.",
  "pushOptIn.turnOff": "Turn off",
  "pushOptIn.description": "Get a browser notification when a watched address is active and this tab is in the background.",
  "pushOptIn.noVapidKey": "Browser notifications need a VAPID public key. Set NEXT_PUBLIC_VAPID_PUBLIC_KEY to enable them — the in-app alerts work without it.",
  "pushOptIn.enable": "Enable notifications",
  "pushOptIn.enabling": "Enabling…",
  // ── navbar ──
  "navbar.home": "Lumina home",
  "navbar.mainNav": "Main navigation",
  // ── networkStats ──
  "networkStats.activeAccounts": "Active Accounts",
  "networkStats.inSampledData": "In sampled data",
  "networkStats.inSampledTransactions": "In sampled transactions",
  "networkStats.mostRecent": "Most recent",
  "networkStats.noOperationData": "No operation data available",
  "networkStats.noTransactionData": "No transaction data available",
  "networkStats.operationsCaption": "Based on the most recent indexed operations",
  "networkStats.operationsDescription": "Hourly operation volume from recent indexed data",
  "networkStats.operationsOverTime": "Operations Over Time",
  "networkStats.operationsUnit": " ops",
  "networkStats.sampledOperations": "Sampled Operations",
  "networkStats.sampledTransactions": "Sampled Transactions",
  "networkStats.successRate": "Success Rate",
  "networkStats.transactionsCaption": "Based on the most recent indexed transactions",
  "networkStats.transactionsDescription": "Hourly transaction volume from recent indexed data",
  "networkStats.transactionsOverTime": "Transactions Over Time",
  "networkStats.transactionsUnit": " txs",
  // ── onTour ──
  "onTour.closeTour": "Close tour",
  "onTour.done": "Done",
  "onTour.next": "Next",
  "onTour.skip": "Skip",
  "onTour.stepPosition": "{current} of {total}",
  "onTour.welcomeSubtitle": "Let's explore what makes Lumina unique",
  "onTour.welcomeTitle": "Welcome to Lumina",
  // ── search ──
  "search.explorerLink": "the explorer",
  "search.helpTextAfterLink": " takes you straight there.",
  "search.helpTextBeforeLink": "Looking for an account or contract? Paste its full address — ",
  // ── transactionFilters ──
  "transactionFilters.applyPreset": "Apply preset {name}",
  "transactionFilters.clearFilters": "Clear filters ({count})",
  "transactionFilters.deletePreset": "Delete preset {name}",
  "transactionFilters.from": "From",
  "transactionFilters.maxFee": "Max fee (XLM)",
  "transactionFilters.minOperations": "Min operations",
  "transactionFilters.presetNameLabel": "Preset name",
  "transactionFilters.presetNamePlaceholder": "Name this filter",
  "transactionFilters.savePreset": "Save preset",
  "transactionFilters.savedPresets": "Saved filter presets",
  "transactionFilters.sourceAccount": "Source account",
  "transactionFilters.statusFilter": "Transaction status filter",
  "transactionFilters.to": "To",
  // ── walletInfo ──
  "walletInfo.disconnect": "Disconnect",
  "walletInfo.disconnectLabel": "Disconnect wallet",
  "walletInfo.disconnecting": "Disconnecting…",
  // ── watchList ──
  "watchList.addWatch": "Add watch",
  "watchList.addressLabel": "Stellar address to watch",
  "watchList.cancel": "Cancel",
  "watchList.confirmImport": "Confirm Import",
  "watchList.emptyState":
    "Nothing watched yet. Add an address above, or use the bookmark icon next to any account on the site.",
  "watchList.errorDuplicate":
    "That address is already on your watch list. Choose a different address or remove the existing one first.",
  "watchList.errorEmpty": "Enter an address to watch.",
  "watchList.errorInvalid": "That is not a Stellar account ID: {hint}.",
  "watchList.exportList": "Export List",
  "watchList.filtersCount":
    "{count} {count, plural, one {filter} other {filters}}",
  "watchList.heading": "Watched addresses",
  "watchList.importFailed":
    "{error} Check the file format and select a valid watch list to try again.",
  "watchList.importFailedFallback": "Failed to import watch list.",
  "watchList.importFileLabel": "Import watch list file",
  "watchList.importList": "Import List",
  "watchList.importPrompt":
    "Choose how to apply the imported addresses to your current watch list:",
  "watchList.importTitle": "Import Watch List",
  "watchList.listFull":
    "The list is capped at {count} addresses. Remove one to add another.",
  "watchList.mergeOption": "Merge (combine with existing)",
  "watchList.remove": "Remove",
  "watchList.replaceOption": "Replace (overwrite current list)",
  "watchList.unwatch": "Unwatch {address}",
};

export default en;
