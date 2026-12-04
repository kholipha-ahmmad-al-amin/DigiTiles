import type { Metadata } from "next";
import { getVerifiedServices } from "@/lib/service-store";
import { listPublicProfessionals, loadDatabase } from "@/lib/store";
import { ProfessionalsContent } from "./ProfessionalsContent";
import { pageMetadata, SITE } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/professionals",
  title: `Professional Directory | ${SITE.name}`,
  description: "Find verified tile installers, civil engineers, contractors and skilled crews across Bangladesh.",
});

export const dynamic = "force-dynamic";

export default function ProfessionalsPage() {
  const directory = getVerifiedServices(loadDatabase());
  const professionals = listPublicProfessionals(loadDatabase());
  return <ProfessionalsContent crews={directory.crews} professionals={professionals} />;
}
