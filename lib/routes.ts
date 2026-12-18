/**
 * The route inventory, in one place.
 *
 * Three things have to agree about which routes exist and which of them are
 * worth a crawler's time: the nav, the sitemap and robots.txt. Listing them
 * separately in each is how they drift — a new page ships, the sitemap does
 * not mention it, and nobody notices for months. So the nav reads its labels
 * from here, the sitemap lists `STABLE_ROUTES`, and `app/robots.test.ts` fails
 * if a route appears in one and not the other.
 */

export interface RouteInfo {
  /** The path as it appears in the URL, e.g. `/explorer`. */
  path: string;
  /** The name shown in the nav and used as the page's title. */
  label: string;
  /** One sentence about the page, used for its meta description and social card. */
  description: string;
  /** Prefetch only the destinations users reach most often from the nav. */
  prefetch?: boolean;
  /**
   * Whether the sitemap should list this route. Defaults to true.
   *
   * False is for a route that exists but has nothing for a crawler: `/watch`
   * renders from the visitor's own localStorage, so an anonymous request gets an
   * empty page. It is still a real page and still in the nav — a watch list
   * cannot be in anyone's bookmarks if it is not linked from anywhere.
   */
  indexable?: boolean;
}

export const HOME: RouteInfo = {
  path: "/",
  label: "Home",
  description:
    "Lumina indexes Stellar into Postgres and serves it over a typed GraphQL API: ledgers, transactions, operations, accounts and Soroban contract events.",
  prefetch: true,
};

export const EXPLORER: RouteInfo = {
  path: "/explorer",
  label: "Explorer",
  description:
    "Search any Stellar account or browse recent transactions, updated live over a GraphQL subscription.",
  prefetch: true,
};

export const TRANSACTIONS: RouteInfo = {
  path: "/transactions",
  label: "Transactions",
  description:
    "Every indexed Stellar transaction, with filters, saved presets and cursor pagination.",
  prefetch: true,
};

export const LEDGERS: RouteInfo = {
  path: "/ledgers",
  label: "Ledgers",
  description:
    "Indexed Stellar ledgers, newest first: close time, transaction and operation counts, and any gaps in the index.",
};

export const SEARCH: RouteInfo = {
  path: "/search",
  label: "Search",
  description:
    "Memo search across every indexed transaction — order references and short codes, ranked by the backend's trigram similarity.",
};

export const EVENTS: RouteInfo = {
  path: "/events",
  label: "Contract Events",
  description:
    "Soroban contract events indexed by Lumina, filterable by contract id.",
};

export const ASSETS: RouteInfo = {
  path: "/assets",
  label: "Assets",
  description:
    "Every Stellar asset Lumina indexes — supply and holder counts, ordered by holders or by transfer volume.",
};

export const GRAPHQL: RouteInfo = {
  path: "/graphql",
  label: "GraphQL",
  description:
    "Run queries against the Lumina GraphQL API from the browser, with worked examples.",
};

export const DEVELOPERS: RouteInfo = {
  path: "/developers",
  label: "Developers",
  description:
    "API documentation, getting-started guide, and usage dashboard for developers building with Lumina.",
};

export const REGISTRY: RouteInfo = {
  path: "/registry",
  label: "Registry",
  description:
    "An on-chain Soroban manifest of contracts Lumina indexes — register a contract to opt into indexing.",
};

export const STATS: RouteInfo = {
  path: "/stats",
  label: "Stats",
  description:
    "Indexer health and Stellar network throughput: latest ledger, transaction volume and the mix of operation types.",
  prefetch: true,
};

export const WATCHES: RouteInfo = {
  path: "/watch",
  label: "Watch",
  description:
    "Follow Stellar addresses: one live feed of activity across everything you watch, with per-address alert filters.",
  // Every byte of this page comes from the visitor's own localStorage, so a
  // crawler fetching it sees the empty state and nothing else.
  indexable: false,
};

/**
 * Routes that have their own page metadata but are deliberately not in
 * `STABLE_ROUTES`: they are not nav destinations, so the nav, sitemap and
 * shortcut inventories leave them out. Keeping their identity here still gives
 * each one a single source for its title and description.
 */
export const STATUS: RouteInfo = {
  path: "/status",
  label: "Status & Changelog",
  description:
    "Live health of the Lumina GraphQL API and indexer, plus a changelog of recent features and fixes.",
};

export const DEVELOPER_WEBHOOKS: RouteInfo = {
  path: "/developers/webhooks",
  label: "Webhooks",
  description:
    "Register, test and manage webhooks that notify your service of Stellar transactions, payments and account updates indexed by Lumina.",
};

/**
 * The routes a crawler should be pointed at, in the order the sitemap lists
 * them — most important first, which is also the order Google's docs suggest
 * for a flat list of equally important pages.
 *
 * Deliberately absent: `/accounts/[address]`. It is one page per Stellar
 * address, so the set is unbounded — see `CRAWL_EXCLUDED`.
 */
export const STABLE_ROUTES: readonly RouteInfo[] = [
  HOME,
  EXPLORER,
  TRANSACTIONS,
  LEDGERS,
  SEARCH,
  EVENTS,
  ASSETS,
  GRAPHQL,
  DEVELOPERS,
  REGISTRY,
  STATS,
  WATCHES,
];

/** The sitemap lists the indexable subset of the inventory. */
export const INDEXABLE_ROUTES: readonly RouteInfo[] = STABLE_ROUTES.filter(
  (route) => route.indexable !== false,
);

/** The nav shows every route except the home page, which the wordmark links to. */
export const NAV_ROUTES: readonly RouteInfo[] = STABLE_ROUTES.filter(
  (route) => route.path !== HOME.path,
);

export interface CrawlExclusion {
  /** A robots.txt path prefix; the trailing `*` is a Google/Bing wildcard. */
  pattern: string;
  /** Why it is excluded, so the rule can be argued with rather than just obeyed. */
  reason: string;
}

/**
 * Paths robots.txt keeps crawlers away from.
 *
 * The reasoning is the same for both: the URL is not a page a person would
 * ever find, and the space they cover is large enough to crowd out the routes
 * that are. A crawler that spends its budget walking account pages never
 * reaches the stats page.
 */
export const CRAWL_EXCLUDED: readonly CrawlExclusion[] = [
  {
    pattern: "/accounts/",
    reason:
      "one page per Stellar address — an unbounded set, and none of them is a route anyone arrives on directly",
  },
  {
    pattern: "/transactions/",
    reason:
      "one page per transaction hash — an unbounded set for the same reason as account pages",
  },
  {
    pattern: "/ledgers/",
    reason:
      "one page per ledger sequence — an unbounded set that grows with every new ledger, none of them a route anyone arrives on directly",
  },
  {
    pattern: "/*?",
    reason:
      "filter and search permutations (?contractId=, ?category=, ?status=, ?q=…) are the same content as the canonical route, so they multiply the URL space without adding anything to crawl",
  },
];
