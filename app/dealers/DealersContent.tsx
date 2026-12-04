"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Search, ShieldCheck, Store } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { BANGLADESH_DISTRICTS } from "@/lib/seed-data";

interface Showroom {
  id: string;
  slug: string;
  tradeNameEn: string;
  tradeNameBn: string;
  descriptionEn?: string;
  descriptionBn?: string;
  primaryDistrict: string;
  contactPhone?: string;
  verificationStatus: string;
}

export function DealersContent({ showrooms }: { showrooms: Showroom[] }) {
  const { locale } = useApp();
  const [q, setQ] = useState("");
  const [district, setDistrict] = useState("ALL");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return showrooms.filter((org) => {
      if (district !== "ALL" && org.primaryDistrict !== district) return false;
      if (!query) return true;
      return (
        org.tradeNameEn.toLowerCase().includes(query) ||
        org.tradeNameBn.toLowerCase().includes(query) ||
        org.primaryDistrict.toLowerCase().includes(query)
      );
    });
  }, [showrooms, q, district]);

  return (
    <div className="market-stage">
      <div className="rounded-lg border border-hairline bg-surface p-6">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          {locale === "bn" ? "ডিলার ও শোরুম খুঁজুন" : "Find dealers and showrooms"}
        </h1>
        <p className="mt-1 text-sm text-secondary">
          {locale === "bn"
            ? "লোকেশন ও পণ্যের ধরন অনুযায়ী যাচাইকৃত ব্যবসা আবিষ্কার করুন।"
            : "Discover verified businesses by location and product category."}
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden="true" />
            <input
              type="text"
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder={locale === "bn" ? "শোরুম, ডিলার বা জেলা দিয়ে খুঁজুন" : "Search showroom, dealer, or district"}
              className="min-h-11 w-full rounded border border-hairline bg-canvas pl-9 pr-3 text-sm text-ink"
            />
          </div>
          <select
            value={district}
            onChange={(event) => setDistrict(event.target.value)}
            className="min-h-11 rounded border border-hairline bg-canvas px-3 text-sm text-ink"
            aria-label={locale === "bn" ? "জেলা" : "District"}
          >
            <option value="ALL">{locale === "bn" ? "সকল জেলা" : "All districts"}</option>
            {BANGLADESH_DISTRICTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-sm text-secondary" aria-live="polite">
        {locale === "bn" ? `ফলাফল: ${filtered.length}টি ব্যবসা` : `Results: ${filtered.length} businesses`}
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-hairline bg-surface p-12 text-center">
          <Store className="mx-auto h-8 w-8 text-subtle" aria-hidden="true" />
          <p className="mt-3 text-sm text-secondary">
            {locale === "bn" ? "কোনো যাচাইকৃত ব্যবসা পাওয়া যায়নি।" : "No verified businesses found."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((org) => (
            <article key={org.id} className="flex flex-col justify-between gap-4 rounded-lg border border-hairline bg-surface p-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{locale === "bn" ? "ভেরিফায়েড" : "Verified"}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-subtle">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{org.primaryDistrict}</span>
                  </span>
                </div>
                <h2 className="text-base font-bold text-ink">
                  {locale === "bn" ? org.tradeNameBn : org.tradeNameEn}
                </h2>
                <p className="line-clamp-2 text-xs leading-relaxed text-secondary">
                  {locale === "bn" ? org.descriptionBn : org.descriptionEn}
                </p>
                {org.contactPhone && (
                  <p className="font-mono text-xs text-subtle">{org.contactPhone}</p>
                )}
              </div>
              <Link
                href={`/marketplace?organizationId=${org.id}`}
                className="btn-line w-full text-xs"
              >
                <span>{locale === "bn" ? "পণ্য দেখুন" : "View products"}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
