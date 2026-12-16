import type { Metadata } from "next";
import { routeMetadata } from "@/lib/metadata";
import { DEVELOPER_WEBHOOKS } from "@/lib/routes";

// The webhooks page is a client component, and metadata can only come from a
// server component, so the route's title and description live in this
// segment layout instead.
export function generateMetadata(): Metadata {
  return routeMetadata(DEVELOPER_WEBHOOKS);
}

export default function WebhooksLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
