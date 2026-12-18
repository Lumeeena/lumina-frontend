/**
 * Route metadata coverage tests.
 *
 * Verifies that routes added over time have their own distinct titles and
 * descriptions rather than inheriting the root layout's defaults, which would
 * make browser tabs and link previews read identically.
 *
 * Related GitHub issues: #296, #297, #299, #300, #671, #672, #673, #674
 */
import type { Metadata } from "next";
import { beforeAll, describe, expect, it } from "vitest";
import { metadata as homeMetadata } from "@/app/page";
import { metadata as explorerMetadata } from "@/app/explorer/page";
import { metadata as transactionsMetadata } from "@/app/transactions/page";
import { metadata as graphqlMetadata } from "@/app/graphql/layout";
import { metadata as ledgersMetadata } from "@/app/ledgers/page";
import { generateMetadata as generateLedgerMetadata } from "@/app/ledgers/[sequence]/page";
import { generateMetadata as generateStatusMetadata } from "@/app/status/page";
import { generateMetadata as generateWebhooksMetadata } from "@/app/developers/webhooks/layout";
import { SITE_TITLE, DEFAULT_DESCRIPTION } from "@/lib/site";
import {
  EXPLORER,
  TRANSACTIONS,
  GRAPHQL,
  LEDGERS,
  STATUS,
  DEVELOPER_WEBHOOKS,
} from "@/lib/routes";

const statusMetadata = generateStatusMetadata();
const webhooksMetadata = generateWebhooksMetadata();

const LEDGER_SEQUENCE = "51234567";
let ledgerMetadata: Metadata;

beforeAll(async () => {
  ledgerMetadata = await generateLedgerMetadata({
    params: Promise.resolve({ sequence: LEDGER_SEQUENCE }),
  });
});

describe("Route metadata coverage", () => {
  describe("Home route (/)", () => {
    it("has a distinct title and description", () => {
      expect(homeMetadata.title).toEqual({ absolute: SITE_TITLE });
      expect(homeMetadata.description).toBe(DEFAULT_DESCRIPTION);
    });

    it("includes share card metadata", () => {
      expect(homeMetadata.openGraph).toBeDefined();
      expect(homeMetadata.openGraph?.title).toBe(SITE_TITLE);
      expect(homeMetadata.openGraph?.description).toBe(DEFAULT_DESCRIPTION);
      expect(homeMetadata.openGraph?.url).toBe("/");

      expect(homeMetadata.twitter).toBeDefined();
      expect(homeMetadata.twitter?.card).toBe("summary_large_image");
      expect(homeMetadata.twitter?.title).toBe(SITE_TITLE);
      expect(homeMetadata.twitter?.description).toBe(DEFAULT_DESCRIPTION);
    });

    it("includes canonical URL", () => {
      expect(homeMetadata.alternates?.canonical).toBe("/");
    });
  });

  describe("Explorer route (/explorer)", () => {
    it("has a distinct title and description", () => {
      expect(explorerMetadata.title).toBe(EXPLORER.label);
      expect(explorerMetadata.title).not.toBe(SITE_TITLE);
      expect(explorerMetadata.description).toBe(EXPLORER.description);
      expect(explorerMetadata.description).not.toBe(DEFAULT_DESCRIPTION);
    });

    it("includes share card metadata", () => {
      expect(explorerMetadata.openGraph).toBeDefined();
      expect(explorerMetadata.openGraph?.title).toBe(EXPLORER.label);
      expect(explorerMetadata.openGraph?.description).toBe(
        EXPLORER.description,
      );
      expect(explorerMetadata.openGraph?.url).toBe(EXPLORER.path);

      expect(explorerMetadata.twitter).toBeDefined();
      expect(explorerMetadata.twitter?.card).toBe("summary_large_image");
      expect(explorerMetadata.twitter?.title).toBe(EXPLORER.label);
      expect(explorerMetadata.twitter?.description).toBe(EXPLORER.description);
    });

    it("includes canonical URL", () => {
      expect(explorerMetadata.alternates?.canonical).toBe(EXPLORER.path);
    });
  });

  describe("Transactions route (/transactions)", () => {
    it("has a distinct title and description", () => {
      expect(transactionsMetadata.title).toBe(TRANSACTIONS.label);
      expect(transactionsMetadata.title).not.toBe(SITE_TITLE);
      expect(transactionsMetadata.description).toBe(TRANSACTIONS.description);
      expect(transactionsMetadata.description).not.toBe(DEFAULT_DESCRIPTION);
    });

    it("includes share card metadata", () => {
      expect(transactionsMetadata.openGraph).toBeDefined();
      expect(transactionsMetadata.openGraph?.title).toBe(TRANSACTIONS.label);
      expect(transactionsMetadata.openGraph?.description).toBe(
        TRANSACTIONS.description,
      );
      expect(transactionsMetadata.openGraph?.url).toBe(TRANSACTIONS.path);

      expect(transactionsMetadata.twitter).toBeDefined();
      expect(transactionsMetadata.twitter?.card).toBe("summary_large_image");
      expect(transactionsMetadata.twitter?.title).toBe(TRANSACTIONS.label);
      expect(transactionsMetadata.twitter?.description).toBe(
        TRANSACTIONS.description,
      );
    });

    it("includes canonical URL", () => {
      expect(transactionsMetadata.alternates?.canonical).toBe(
        TRANSACTIONS.path,
      );
    });
  });

  describe("GraphQL route (/graphql)", () => {
    it("has a distinct title and description", () => {
      expect(graphqlMetadata.title).toBe(GRAPHQL.label);
      expect(graphqlMetadata.title).not.toBe(SITE_TITLE);
      expect(graphqlMetadata.description).toBe(GRAPHQL.description);
      expect(graphqlMetadata.description).not.toBe(DEFAULT_DESCRIPTION);
    });

    it("includes share card metadata", () => {
      expect(graphqlMetadata.openGraph).toBeDefined();
      expect(graphqlMetadata.openGraph?.title).toBe(GRAPHQL.label);
      expect(graphqlMetadata.openGraph?.description).toBe(GRAPHQL.description);
      expect(graphqlMetadata.openGraph?.url).toBe(GRAPHQL.path);

      expect(graphqlMetadata.twitter).toBeDefined();
      expect(graphqlMetadata.twitter?.card).toBe("summary_large_image");
      expect(graphqlMetadata.twitter?.title).toBe(GRAPHQL.label);
      expect(graphqlMetadata.twitter?.description).toBe(GRAPHQL.description);
    });

    it("includes canonical URL", () => {
      expect(graphqlMetadata.alternates?.canonical).toBe(GRAPHQL.path);
    });
  });

  describe("Ledgers route (/ledgers)", () => {
    it("has a distinct title and description", () => {
      expect(ledgersMetadata.title).toBe(LEDGERS.label);
      expect(ledgersMetadata.title).not.toBe(SITE_TITLE);
      expect(ledgersMetadata.description).toBe(LEDGERS.description);
      expect(ledgersMetadata.description).not.toBe(DEFAULT_DESCRIPTION);
    });

    it("includes share card metadata", () => {
      expect(ledgersMetadata.openGraph?.title).toBe(LEDGERS.label);
      expect(ledgersMetadata.openGraph?.description).toBe(LEDGERS.description);
      expect(ledgersMetadata.openGraph?.url).toBe(LEDGERS.path);
      expect(ledgersMetadata.twitter?.card).toBe("summary_large_image");
      expect(ledgersMetadata.twitter?.title).toBe(LEDGERS.label);
      expect(ledgersMetadata.twitter?.description).toBe(LEDGERS.description);
    });

    it("includes canonical URL", () => {
      expect(ledgersMetadata.alternates?.canonical).toBe(LEDGERS.path);
    });
  });

  describe("Ledger detail route (/ledgers/[sequence])", () => {
    const path = `/ledgers/${LEDGER_SEQUENCE}`;

    it("has a distinct title and description naming the ledger", () => {
      expect(ledgerMetadata.title).toBe(`Ledger ${LEDGER_SEQUENCE}`);
      expect(ledgerMetadata.title).not.toBe(SITE_TITLE);
      expect(ledgerMetadata.description).toContain(LEDGER_SEQUENCE);
      expect(ledgerMetadata.description).not.toBe(DEFAULT_DESCRIPTION);
    });

    it("gives different ledgers different titles", async () => {
      const other = await generateLedgerMetadata({
        params: Promise.resolve({ sequence: "1" }),
      });
      expect(other.title).not.toBe(ledgerMetadata.title);
      expect(other.description).not.toBe(ledgerMetadata.description);
    });

    it("includes share card metadata", () => {
      expect(ledgerMetadata.openGraph?.title).toBe(ledgerMetadata.title);
      expect(ledgerMetadata.openGraph?.description).toBe(
        ledgerMetadata.description,
      );
      expect(ledgerMetadata.openGraph?.url).toBe(path);
      expect(ledgerMetadata.twitter?.card).toBe("summary_large_image");
      expect(ledgerMetadata.twitter?.title).toBe(ledgerMetadata.title);
    });

    it("includes canonical URL", () => {
      expect(ledgerMetadata.alternates?.canonical).toBe(path);
    });
  });

  describe("Status route (/status)", () => {
    it("has a distinct title and description", () => {
      expect(statusMetadata.title).toBe(STATUS.label);
      expect(statusMetadata.title).not.toBe(SITE_TITLE);
      expect(statusMetadata.description).toBe(STATUS.description);
      expect(statusMetadata.description).not.toBe(DEFAULT_DESCRIPTION);
    });

    it("includes share card metadata", () => {
      expect(statusMetadata.openGraph?.title).toBe(STATUS.label);
      expect(statusMetadata.openGraph?.description).toBe(STATUS.description);
      expect(statusMetadata.openGraph?.url).toBe(STATUS.path);
      expect(statusMetadata.twitter?.card).toBe("summary_large_image");
      expect(statusMetadata.twitter?.title).toBe(STATUS.label);
      expect(statusMetadata.twitter?.description).toBe(STATUS.description);
    });

    it("includes canonical URL", () => {
      expect(statusMetadata.alternates?.canonical).toBe(STATUS.path);
    });
  });

  describe("Developer webhooks route (/developers/webhooks)", () => {
    it("has a distinct title and description", () => {
      expect(webhooksMetadata.title).toBe(DEVELOPER_WEBHOOKS.label);
      expect(webhooksMetadata.title).not.toBe(SITE_TITLE);
      expect(webhooksMetadata.description).toBe(DEVELOPER_WEBHOOKS.description);
      expect(webhooksMetadata.description).not.toBe(DEFAULT_DESCRIPTION);
    });

    it("includes share card metadata", () => {
      expect(webhooksMetadata.openGraph?.title).toBe(DEVELOPER_WEBHOOKS.label);
      expect(webhooksMetadata.openGraph?.description).toBe(
        DEVELOPER_WEBHOOKS.description,
      );
      expect(webhooksMetadata.openGraph?.url).toBe(DEVELOPER_WEBHOOKS.path);
      expect(webhooksMetadata.twitter?.card).toBe("summary_large_image");
      expect(webhooksMetadata.twitter?.title).toBe(DEVELOPER_WEBHOOKS.label);
      expect(webhooksMetadata.twitter?.description).toBe(
        DEVELOPER_WEBHOOKS.description,
      );
    });

    it("includes canonical URL", () => {
      expect(webhooksMetadata.alternates?.canonical).toBe(
        DEVELOPER_WEBHOOKS.path,
      );
    });
  });

  describe("Metadata uniqueness", () => {
    it("each route has a unique title", () => {
      const titles = [
        homeMetadata.title,
        explorerMetadata.title,
        transactionsMetadata.title,
        graphqlMetadata.title,
        ledgersMetadata.title,
        ledgerMetadata.title,
        statusMetadata.title,
        webhooksMetadata.title,
      ];

      const uniqueTitles = new Set(
        titles.map((t) => (typeof t === "string" ? t : JSON.stringify(t))),
      );
      expect(uniqueTitles.size).toBe(titles.length);
    });

    it("each route has a unique description", () => {
      const descriptions = [
        homeMetadata.description,
        explorerMetadata.description,
        transactionsMetadata.description,
        graphqlMetadata.description,
        ledgersMetadata.description,
        ledgerMetadata.description,
        statusMetadata.description,
        webhooksMetadata.description,
      ];

      const uniqueDescriptions = new Set(descriptions);
      expect(uniqueDescriptions.size).toBe(descriptions.length);
    });
  });
});
