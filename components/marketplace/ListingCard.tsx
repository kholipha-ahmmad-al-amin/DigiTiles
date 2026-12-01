"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { TileSwatchPreview } from "@/components/ui/TileSwatchPreview";
import { PinButton } from "@/components/ui/PinButton";
import { formatBdt } from "@/lib/i18n";
import type { DealerListing } from "@/lib/types";

type Listing = DealerListing & {
  organization?: {
    tradeNameEn: string;
    tradeNameBn: string;
    verificationStatus?: string;
  } | null;
};

export function ListingCard({ listing, children, showSqftPrice = false }: {
  listing: Listing;
  children?: React.ReactNode;
  showSqftPrice?: boolean;
}) {
  const { locale } = useApp();
  const inStock = listing.stockBoxes > 0;

  return (
    <article className="relative flex flex-col overflow-hidden rounded-lg border border-hairline bg-surface transition-colors hover:border-ink">
      <PinButton listingId={listing.id} className="absolute right-2 top-2 z-10 bg-surface/90" />
      <TileSwatchPreview
        pattern={listing.swatchPattern}
        dimensionsMm={listing.dimensionsMm}
        surfaceFinish={listing.surfaceFinish}
        brand={listing.brand}
      />
      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-subtle">
            <span>{listing.dimensionsMm}</span>
            <span aria-hidden="true">•</span>
            <span>{listing.brand}</span>
          </div>
          <h3 className="text-sm font-bold leading-snug text-ink">
            <Link
              href={`/marketplace/${listing.id}`}
              className="transition-colors hover:text-accent"
            >
              {locale === "bn" ? listing.titleBn : listing.titleEn}
            </Link>
          </h3>
          <p className="inline-flex items-center gap-1 text-[11px] font-medium text-secondary">
            <CheckCircle2 className="h-3 w-3 text-accent-teal" aria-hidden="true" />
            <span>
              {locale === "bn" ? "ভেরিফায়েড বিক্রেতা" : "Verified seller"}
            </span>
            <span aria-hidden="true">•</span>
            <span>
              {inStock
                ? locale === "bn" ? "স্টক উপলব্ধ" : "In stock"
                : locale === "bn" ? "স্টক চেক করুন" : "Check stock"}
            </span>
          </p>
          <p className="text-[11px] font-mono text-subtle">
            {locale === "bn"
              ? `১ বক্স = ${listing.sqftPerBox} sq.ft`
              : `1 box = ${listing.sqftPerBox} sq.ft`}
          </p>
        </div>
        <div className="flex items-end justify-between gap-3 border-t border-hairline pt-3">
          <div>
            <div className="text-lg font-bold font-mono tabular-nums text-ink">
              {formatBdt(listing.pricePerBoxBdt, locale)}
            </div>
            <div className="text-[11px] text-subtle">
              {locale === "bn" ? "প্রতি বক্স" : "per box"}
            </div>
            {showSqftPrice && (
              <div className="mt-1 font-mono text-[11px] tabular-nums text-secondary">
                {formatBdt(listing.pricePerSqftBdt, locale)}{" "}
                <span className="text-subtle">
                  {locale === "bn" ? "/ প্রতি বর্গফুট" : "/ sq.ft"}
                </span>
              </div>
            )}
          </div>
          <Link
            href={`/marketplace/${listing.id}`}
            className="btn-solid px-3 text-xs"
          >
            <span>{locale === "bn" ? "কোটেশন চান" : "Request quote"}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
      {children}
    </article>
  );
}
