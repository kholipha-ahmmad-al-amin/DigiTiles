import type { Metadata } from "next";
import { PinBoardContent } from "./PinBoardContent";
import { pageMetadata, SITE } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/pin-board",
  title: `Pin Board | ${SITE.name}`,
  description: "Saved tile and material listings from verified DigiTiles showrooms.",
});

export const dynamic = "force-dynamic";

export default function PinBoardPage() {
  return <PinBoardContent />;
}
