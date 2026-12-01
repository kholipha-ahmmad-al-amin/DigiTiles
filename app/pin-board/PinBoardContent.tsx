"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { ListingCard } from "@/components/marketplace/ListingCard";
import { usePins } from "@/lib/pins";
import type { DealerListing } from "@/lib/types";

type SavedListing = DealerListing & {
  organization?: { tradeNameEn: string; tradeNameBn: string } | null;
};

export function PinBoardContent() {
  const { locale } = useApp();
  const { pins } = usePins();
  const [items, setItems] = useState<SavedListing[] | null>(null);

  useEffect(() => {
    if (pins.length === 0) {
      setItems([]);
      return;
    }
    let cancelled = false;
    fetch("/api/listings?pageSize=50", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (cancelled || !json.ok) return;
        const all: SavedListing[] = json.data?.items ?? [];
        setItems(all.filter((item) => pins.includes(item.id)));
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, [pins]);

  return (
    <div className="market-stage">
      <div className="rounded-lg border border-hairline bg-surface p-6">
        <div className="flex items-center gap-3">
          <Bookmark className="h-6 w-6 text-accent" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">
            {locale === "bn" ? "পিন বোর্ড" : "Pin Board"}
          </h1>
        </div>
        <p className="mt-1 text-sm text-secondary">
          {locale === "bn"
            ? "আপনি যে পণ্যগুলো সেভ করেছেন সেগুলো এখানে এক জায়গায় দেখুন।"
            : "Products you saved from the marketplace, kept in one place."}
        </p>
      </div>

      {items === null ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-lg border border-hairline bg-surface" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-hairline bg-surface p-12 text-center">
          <Bookmark className="mx-auto h-8 w-8 text-subtle" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-ink">
            {locale === "bn" ? "পিন বোর্ড খালি" : "Pin board is empty"}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-secondary">
            {locale === "bn"
              ? "মার্কেটপ্লেস থেকে পণ্যের কার্ডে থাকা বুকমার্ক আইকনে ট্যাপ করে সেভ করুন।"
              : "Tap the bookmark icon on any marketplace card to save it here."}
          </p>
          <Link href="/marketplace" className="btn-solid mt-5 inline-flex text-xs">
            <span>{locale === "bn" ? "মার্কেটপ্লেসে যান" : "Browse marketplace"}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <ListingCard key={item.id} listing={item} />
          ))}
        </div>
      )}
    </div>
  );
}
