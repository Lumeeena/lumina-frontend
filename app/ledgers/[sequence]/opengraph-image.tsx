import { ImageResponse } from "next/og";
import FallbackOgCard from "@/components/FallbackOgCard";
import OgCard from "@/components/OgCard";
import { GRAPHQL_URL, gqlFetch } from "@/lib/graphql";
import { formatXLM } from "@/lib/formatters";
import { OG_IMAGE_SIZE } from "@/lib/metadata";
import { TypedDocumentString } from "@/lib/generated/graphql";

const LEDGER_SHARE_QUERY = new TypedDocumentString<
  {
    ledger: {
      sequence: number;
      closedAt: string;
      transactionCount: number;
      operationCount: number;
      baseFee: string;
      baseReserve: string;
    } | null;
  },
  { sequence: number }
>(`
  query LedgerShare($sequence: Int!) {
    ledger(sequence: $sequence) {
      sequence
      closedAt
      transactionCount
      operationCount
      baseFee
      baseReserve
    }
  }
`);

export const alt = "A Stellar ledger on Lumina";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;

export default async function LedgerOpengraphImage({
  params,
}: {
  params: Promise<{ sequence: string }>;
}) {
  const { sequence } = await params;
  const sequenceNum = parseInt(sequence, 10);

  try {
    const data = await gqlFetch(GRAPHQL_URL, LEDGER_SHARE_QUERY, { sequence: sequenceNum });
    const ledger = data.ledger;
    if (!ledger) {
      return new ImageResponse(<FallbackOgCard />, { ...size });
    }

    const baseFee = formatXLM((parseInt(ledger.baseFee) / 1e7).toFixed(7));
    const transactions = `${ledger.transactionCount} ${ledger.transactionCount === 1 ? "transaction" : "transactions"}`;
    const operations = `${ledger.operationCount} ${ledger.operationCount === 1 ? "operation" : "operations"}`;

    return new ImageResponse(
      (
        <OgCard
          eyebrow="Stellar ledger"
          title={`Ledger ${sequence}`}
          subtitle={`${transactions} · ${operations} · base fee ${baseFee} XLM`}
        />
      ),
      { ...size }
    );
  } catch {
    return new ImageResponse(<FallbackOgCard />, { ...size });
  }
}
