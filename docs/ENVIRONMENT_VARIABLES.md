# Environment Variables

This document describes every environment variable the Lumina frontend reads.

## Build-Time Variables (NEXT_PUBLIC_*)

Variables prefixed with `NEXT_PUBLIC_` are **baked into the JavaScript bundle at build time**. Their values are embedded when the build runs, not read from the server's environment at runtime. This is a Next.js feature that allows the browser to access them.

**Deployment constraint**: To change a `NEXT_PUBLIC_` variable, you must **rebuild the application** with the new value. Simply restarting the server or updating the environment variable is not enough — the change won't be visible until a new build is deployed.

### NEXT_PUBLIC_SITE_URL

- **Default**: `http://localhost:3000`
- **Purpose**: The public origin (protocol + domain) of the deployed frontend, used for absolute URLs in sitemaps, canonical links, and social media share images (`og:url`).
- **Must match backend**: No, but it should match the actual deployed URL.
- **Effect**: Used in:
  - Sitemap generation (`app/sitemap.ts`)
  - Metadata builders for canonical links and OG tags
  - Share card images

### NEXT_PUBLIC_GRAPHQL_URL

- **Default**: `http://localhost:4000/graphql`
- **Purpose**: The GraphQL endpoint the browser uses to fetch data. Must be reachable from the user's machine.
- **Must match backend**: Yes — this must point to a running GraphQL server that the frontend can reach.
- **Effect**: All GraphQL queries in the browser use this URL.

### NEXT_PUBLIC_GRAPHQL_WS_URL

- **Default**: Derived from `NEXT_PUBLIC_GRAPHQL_URL` by swapping the scheme (`http://` → `ws://`, `https://` → `wss://`).
- **Purpose**: The WebSocket endpoint for GraphQL subscriptions (live updates). Set this only if the WebSocket server is hosted at a different location than the HTTP GraphQL endpoint.
- **Must match backend**: Yes — this must point to the same GraphQL server's WebSocket handler.
- **Effect**: Live subscriptions (real-time data updates) in components that use `useSubscription()`.

### NEXT_PUBLIC_REGISTRY_CONTRACT_ID

- **Default**: `CAYUDQPV3RKPM3EXDFGI3457FV677JLUCJ4OLKWGCUBPRIHYKXK3WFAZ` (Stellar testnet registry)
- **Purpose**: The Stellar contract ID of the Lumina Registry smart contract, read via Soroban RPC.
- **Must match backend**: Yes — this should be the same contract ID that the backend indexes.
- **Effect**: Used in `lib/registry.ts` to call contract methods like `get_active_profiles`, `get_reputation`, and `get_slashes`.

### NEXT_PUBLIC_SOROBAN_RPC_URL

- **Default**: `https://soroban-testnet.stellar.org`
- **Purpose**: The Soroban RPC endpoint used to read the Registry contract. Must be reachable from the browser.
- **Must match backend**: No, but it should connect to the same Stellar network (mainnet/testnet).
- **Effect**: Used to call Stellar smart contracts and simulate transactions in `lib/registry.ts`.

### NEXT_PUBLIC_NETWORK_PASSPHRASE

- **Default**: `Test SDF Network ; September 2015` (Stellar testnet)
- **Purpose**: The Stellar network identifier. Used when building transactions for contract simulation.
- **Must match backend**: Yes — the frontend and backend must target the same Stellar network.
- **Valid values**:
  - Testnet: `Test SDF Network ; September 2015`
  - Mainnet: `Public Global Stellar Network ; September 2015`
- **Effect**: Used in `lib/registry.ts` to construct and sign transactions for Soroban RPC calls.
- **Not the same thing as the network in the URL**: this variable is baked in
  at build time and says which network a _deployment_ serves. The network a
  reader selects lives in the page URL (`?network=testnet`) and is per-page —
  see [NETWORKS.md](./NETWORKS.md).

### NEXT_PUBLIC_REGISTRY_READ_ACCOUNT

- **Default**: `GBWKFFXZ5CJESIHP2EOID5IOXMF472RO5XOJ36X475D5LJGI3AF5R5KY` (a testnet account)
- **Purpose**: A Stellar account address used for read-only contract simulation. Does not sign or spend anything.
- **Must match backend**: No, any funded account on the target network works.
- **Effect**: Used in `lib/registry.ts` as the source for read-only Soroban RPC transactions.

### NEXT_PUBLIC_ERROR_REPORTING_URL

- **Default**: Unset. Client error reporting is off by default.
- **Purpose**: Receives privacy-scrubbed boundary errors, uncaught errors, and unhandled promise rejections as JSON.
- **Privacy**: Stellar addresses, email addresses, IP addresses, and URL query/hash data are removed before transmission.
- **Effect**: When set, the root reporter and route error boundaries send best-effort reports without affecting recovery UI.

### NEXT_PUBLIC_VAPID_PUBLIC_KEY

- **Default**: Unset. Push notifications are disabled by default.
- **Purpose**: The VAPID public key for Web Push, used to subscribe to browser notifications.
- **Must match backend**: The corresponding private key must be held by your push notification backend service.
- **Effect**: When set, users can enable browser push notifications for watched activity. Without it, the UI still renders but subscriptions fail silently.

### NEXT_PUBLIC_APP_VERSION

- **Default**: The value of `npm_package_version` from `package.json`; falls back to `"unknown"` if not available.
- **Purpose**: The semantic version of the deployed application, displayed in the footer and included in error reports for debugging and tracking.
- **Must match backend**: No.
- **Effect**: Used in:
  - Footer component to show the current app version to users
  - Error reporting payload to identify which release a bug occurred in
  - Source map uploads to correlate browser errors with specific builds

### NEXT_PUBLIC_FEATURE_ANALYTICS

- **Default**: Unset. Analytics are disabled by default.
- **Purpose**: Enables privacy-respecting usage analytics that collect no personal data. When enabled, the browser sends usage signals to track feature adoption and user interactions.
- **Valid values**:
  - `"true"`, `"1"`, or `"yes"` to enable
  - Any other value or unset to disable
- **Privacy**: No personal data (email, addresses, IPs, URLs) is collected. Only feature usage and interaction patterns are tracked.
- **Effect**: When enabled, the analytics feature is activated in the browser. Without it, the app functions normally but feature usage metrics are not collected.

## Server-Side Variables (Runtime)

Variables without the `NEXT_PUBLIC_` prefix are server-side only — they are read at runtime on the server and are not sent to the browser.

### GRAPHQL_URL

- **Default**: `http://localhost:4000/graphql`
- **Purpose**: The GraphQL endpoint the server uses to fetch data. This reaches the `graphql-server` container over the internal Docker network in development.
- **Must match backend**: Yes — this must point to a running GraphQL server.
- **Effect**: Server-side operations like API routes and server-side rendering use this URL. Unlike `NEXT_PUBLIC_GRAPHQL_URL`, this URL does not need to be reachable from the browser — only from the server.

### ERROR_REPORTING_URL

- **Default**: Unset. Production browser source maps are not generated or uploaded.
- **Purpose**: Receives source-map JSON from `scripts/upload-source-maps.mjs` after a successful production build.
- **Effect**: Enabling it turns on Next.js production browser source maps and uploads each generated map with the application release.

### ERROR_REPORTING_TOKEN

- **Default**: Unset.
- **Purpose**: Optional bearer credential sent only by the source-map upload script. It is never included in the client bundle.

## Summary by Network

### Development (Localhost)

```
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:4000/graphql
GRAPHQL_URL=http://localhost:4000/graphql
NEXT_PUBLIC_REGISTRY_CONTRACT_ID=CAYUDQPV3RKPM3EXDFGI3457FV677JLUCJ4OLKWGCUBPRIHYKXK3WFAZ
NEXT_PUBLIC_SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
NEXT_PUBLIC_NETWORK_PASSPHRASE=Test SDF Network ; September 2015
NEXT_PUBLIC_REGISTRY_READ_ACCOUNT=GBWKFFXZ5CJESIHP2EOID5IOXMF472RO5XOJ36X475D5LJGI3AF5R5KY
```

### Testnet Deployment

```
NEXT_PUBLIC_SITE_URL=https://testnet.lumina.example.com
NEXT_PUBLIC_GRAPHQL_URL=https://graphql-testnet.example.com/graphql
GRAPHQL_URL=http://graphql-server:4000/graphql (internal Docker network)
NEXT_PUBLIC_REGISTRY_CONTRACT_ID=CAYUDQPV3RKPM3EXDFGI3457FV677JLUCJ4OLKWGCUBPRIHYKXK3WFAZ
NEXT_PUBLIC_SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
NEXT_PUBLIC_NETWORK_PASSPHRASE=Test SDF Network ; September 2015
NEXT_PUBLIC_REGISTRY_READ_ACCOUNT=GBWKFFXZ5CJESIHP2EOID5IOXMF472RO5XOJ36X475D5LJGI3AF5R5KY
```

### Mainnet Deployment

```
NEXT_PUBLIC_SITE_URL=https://lumina.example.com
NEXT_PUBLIC_GRAPHQL_URL=https://graphql.example.com/graphql
GRAPHQL_URL=http://graphql-server:4000/graphql (internal Docker network)
NEXT_PUBLIC_REGISTRY_CONTRACT_ID=[mainnet registry contract ID]
NEXT_PUBLIC_SOROBAN_RPC_URL=https://soroban-mainnet.stellar.org
NEXT_PUBLIC_NETWORK_PASSPHRASE=Public Global Stellar Network ; September 2015
NEXT_PUBLIC_REGISTRY_READ_ACCOUNT=[mainnet account]
```

## Bundle inventory build flag

`BUNDLE_CONTENTS=true` is set by `npm run build:bundle` to generate browser
source maps for `npm run bundle:contents`. It is build-only instrumentation,
not a browser variable or a deployment setting. Normal builds leave it unset.
See [the contribution guide](../CONTRIBUTING.md#bundle-contents) for the rules.
