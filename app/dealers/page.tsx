import type { Metadata } from "next";
import { discoverCatalogue } from "@/lib/public-catalogue";
import { DealersContent } from "./DealersContent";
import { pageMetadata, SITE } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/dealers",
  title: `Dealer Directory | ${SITE.name}`,
  description: "Browse verified tile showrooms and construction material dealers across Bangladesh.",
});

export const dynamic = "force-dynamic";

export default function DealersPage() {
  const { verifiedShowrooms } = discoverCatalogue({ pageSize: 1 });
  return <DealersContent showrooms={verifiedShowrooms} />;
}
