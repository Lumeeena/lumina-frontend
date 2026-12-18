import { ImageResponse } from "next/og";
import OgCard from "@/components/OgCard";
import { truncateAddress } from "@/lib/formatters";
import { OG_IMAGE_SIZE } from "@/lib/metadata";

export const alt = "A Stellar Soroban contract on Lumina";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function ContractOpengraphImage({
  params,
}: {
  params: Promise<{ contractId: string }>;
}) {
  const { contractId } = await params;
  const short = truncateAddress(contractId, 6);

  return new ImageResponse(
    (
      <OgCard
        eyebrow="Stellar Soroban contract"
        title={short}
        subtitle="Storage entries and deployment history, indexed on Lumina."
      />
    ),
    { ...size }
  );
}
