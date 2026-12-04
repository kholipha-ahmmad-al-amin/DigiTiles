"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  FileSpreadsheet,
  Layers,
  MapPin,
  Search,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";
import { Settle } from "@lucasmarkes/hairline/react";
import { useApp } from "@/components/providers/AppProvider";
import { ListingCard } from "@/components/marketplace/ListingCard";
import { GUIDE_COPY } from "@/lib/i18n";
import type { discoverCatalogue } from "@/lib/public-catalogue";

export function HomeContent({ items: featuredListings, verifiedShowrooms }: ReturnType<typeof discoverCatalogue>) {
  const router = useRouter();
  const { locale } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const convertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const footer = document.querySelector("footer");
    const node = convertRef.current;
    if (!footer || !node) return;
    const observer = new IntersectionObserver(([entry]) => {
      node.hidden = entry.isIntersecting;
    });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = searchQuery.trim()
      ? `/marketplace?q=${encodeURIComponent(searchQuery.trim())}`
      : "/marketplace";
    router.push(target);
  };

  return (
    <div className="home-stage">
      <section className="home-hero reveal space-y-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(300px,0.95fr)] lg:items-center desktop:gap-14">
        <div className="min-w-0 space-y-6">
              <p className="eyebrow">
                <span>{locale === "bn" ? "বাংলাদেশ" : "Bangladesh"}</span>
                <span className="pipe text-accent" aria-hidden="true">|</span>
                <span>{locale === "bn" ? "মূল্য BDT" : "Prices in BDT"}</span>
              </p>

              <h1 className="display-title text-ink">
                {locale === "bn"
                  ? "নির্মাণের সব সমাধান, এক জায়গায়"
                  : "Every construction solution, in one place"}
              </h1>

              <p className="text-base sm:text-lg text-secondary leading-relaxed max-w-2xl">
                {locale === "bn"
                  ? "টাইলস খুঁজুন, কোটেশন নিন, ডিজাইন দেখুন এবং নির্ভরযোগ্য সেবা পান।"
                  : "Find tiles, request quotations, preview designs, and get reliable services."}
              </p>

              {/* Direct Search Bar (FR-07) */}
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-col sm:flex-row gap-2.5 pt-2 max-w-2xl"
              >
                <div className="relative flex-1">
                  <label htmlFor="hero-search-input" className="sr-only">
                    {locale === "bn"
                      ? "টাইলস, ব্র্যান্ড বা সাইজ খুঁজুন"
                      : "Search tiles, brands, or dimensions"}
                  </label>
                  <Search className="w-4 h-4 text-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="hero-search-input"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      locale === "bn"
                        ? "কী খুঁজছেন? যেমন: 600×600 টাইলস, RAK, ইঞ্জিনিয়ার"
                        : "What are you looking for? e.g. 600x600 tiles, RAK, engineer"
                    }
                    className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded border border-hairline bg-canvas text-ink text-sm focus:bg-surface"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-solid"
                >
                  <span>
                    {locale === "bn"
                      ? "ক্যাটালগ খুঁজুন"
                      : "Explore Catalogue"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Quick Action Links */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/marketplace"
                  className="btn-line text-xs"
                >
                  {locale === "bn" ? "মার্কেটপ্লেস" : "Marketplace"}
                </Link>
                <Link
                  href="/visualizer"
                  className="btn-line text-xs"
                >
                  {locale === "bn" ? "ডিজাইন ভিজ্যুয়ালাইজ" : "Design visualizer"}
                </Link>
                <Link
                  href="/professionals"
                  className="btn-line text-xs"
                >
                  {locale === "bn" ? "পেশাজীবী খুঁজুন" : "Find professionals"}
                </Link>
                <Link
                  href="/dealers"
                  className="btn-line text-xs"
                >
                  {locale === "bn" ? "ডিলার খুঁজুন" : "Find dealers"}
                </Link>
              </div>
        </div>

        <figure className="hairline-hero min-w-0">
          <Settle
            intensity={0.55}
            theme="auto"
            label={
              locale === "bn"
                ? "টাইলের সমতল, পয়েন্টার চালালে টাইলগুলো ঠিক জায়গায় বসে যায়"
                : "An isometric tile field. Move your pointer across it and the tiles settle into place."
            }
            className="h-[280px] w-full sm:h-[340px] lg:h-[400px]"
          />
          <figcaption className="mt-2 text-xs text-subtle">
            {locale === "bn"
              ? "ইজোমেট্রিক টাইল ফিল্ড, পয়েন্টার নাড়লে টাইল সাজিয়ে যায়"
              : "Isometric tile field, tiles settle as you move"}
          </figcaption>
        </figure>
        </div>

              {/* Kit CTA band */}
              <div className="max-w-2xl rounded-lg border border-hairline bg-surface p-5">
                <h2 className="text-lg font-bold text-ink">
                  {locale === "bn"
                    ? "আপনার নির্মাণযাত্রা শুরু হোক DigiTiles-এর সাথে"
                    : "Start your construction journey with DigiTiles"}
                </h2>
                <p className="mt-1 text-sm text-secondary">
                  {locale === "bn"
                    ? "পণ্য, বিক্রেতা ও নির্মাণ পেশাজীবী, সবকিছু এক সংযুক্ত পরিবেশে।"
                    : "Products, sellers and construction professionals, all in one connected environment."}
                </p>
              </div>
      </section>

      <aside className="home-loop reveal space-y-5" aria-label="Transaction loop">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                <div>
                  <h2 className="text-lg font-bold text-ink">
                    {locale === "bn" ? "কিভাবে কাজ করে" : "How it works"}
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="p-4 rounded bg-canvas border border-hairline text-center space-y-1.5">
                  <div className="font-mono text-lg font-bold text-accent tabular-nums">১</div>
                  <div className="text-sm font-bold text-ink">
                    {locale === "bn" ? "খুঁজুন" : "Discover"}
                  </div>
                  <p className="text-[11px] text-secondary leading-relaxed">
                    {locale === "bn"
                      ? "পণ্য, ডিলার ও সেবা আবিষ্কার"
                      : "Find products, dealers and services"}
                  </p>
                </div>
                <div className="p-4 rounded bg-canvas border border-hairline text-center space-y-1.5">
                  <div className="font-mono text-lg font-bold text-accent tabular-nums">২</div>
                  <div className="text-sm font-bold text-ink">
                    {locale === "bn" ? "যাচাই করুন" : "Verify"}
                  </div>
                  <p className="text-[11px] text-secondary leading-relaxed">
                    {locale === "bn"
                      ? "তথ্য ও কোটেশন তুলনা"
                      : "Compare details and quotations"}
                  </p>
                </div>
                <div className="p-4 rounded bg-canvas border border-hairline text-center space-y-1.5">
                  <div className="font-mono text-lg font-bold text-accent tabular-nums">৩</div>
                  <div className="text-sm font-bold text-ink">
                    {locale === "bn" ? "এগিয়ে যান" : "Move forward"}
                  </div>
                  <p className="text-[11px] text-secondary leading-relaxed">
                    {locale === "bn"
                      ? "অর্ডার, ডেলিভারি ও পেশাজীবী"
                      : "Order, delivery and professionals"}
                  </p>
                </div>
              </div>

              <div className="space-y-3.5 text-sm">
                <div className="p-3.5 rounded bg-surface border border-hairline flex items-start gap-3">
                  <Search className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-ink">
                      {locale === "bn" ? "পণ্য বেছে নিন ও বক্স হিসাব করুন" : "Choose products and estimate boxes"}
                    </div>
                    <p className="text-xs text-secondary mt-0.5">
                      {locale === "bn"
                        ? "ভেরিফায়েড শোরুমের টাইলসের সাইজ, ফিনিশ, গ্রেড ও প্রতি বক্সের বর্গফুট হিসাব করে চাহিদা নির্ধারণ।"
                        : "Compare verified showroom listings by mm dimensions, finish, water absorption, and calculate exact box requirements."}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded bg-surface border border-hairline flex items-start gap-3">
                  <FileSpreadsheet className="w-5 h-5 text-accent-teal shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-ink">
                      {locale === "bn" ? "RFQ পাঠান, কোটেশন পান" : "Request a quote"}
                    </div>
                    <p className="text-xs text-secondary mt-0.5">
                      {locale === "bn"
                        ? "ক্রেতা কোটেশন রিকোয়েস্ট পাঠালে ডিলার আইটেমভিত্তিক দাম, পরিবহন খরচ ও মেয়াদসহ আনুষ্ঠানিক কোটেশন পাঠান।"
                        : "Submit multi-item RFQs. Dealers respond with versioned, immutable BDT quotations detailing unit price, transport fee, and validity."}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded bg-surface border border-hairline flex items-start gap-3">
                  <Truck className="w-5 h-5 text-accent-teal shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-ink">
                      {locale === "bn" ? "অর্ডার ও ডেলিভারি ট্র্যাক করুন" : "Track orders and delivery"}
                    </div>
                    <p className="text-xs text-secondary mt-0.5">
                      {locale === "bn"
                        ? "পিকআপ/কাভার্ড ভ্যানের তথ্য, প্যাকেজিং যাচাই এবং ডিসপ্যাচ থেকে সাইটে পৌঁছানো পর্যন্ত প্রতিটি ধাপ ট্র্যাক করা হয়।"
                        : "Track every state from Seller Confirmation and Packaging to Vehicle Dispatch and Customer Completion."}
                    </p>
                  </div>
                </div>
              </div>
      </aside>

      <section className="home-evidence reveal">
          <div className="max-w-3xl space-y-2 mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-ink">
              {locale === "bn" ? "বাজারের চিত্র" : "Market context"}
            </h2>
            <p className="text-sm sm:text-base text-secondary leading-relaxed">
              {locale === "bn"
                ? "তরুণ প্রজন্ম এখন সনাতন পদ্ধতির বদলে ঘরে বসে মোবাইলের মাধ্যমে পণ্য যাচাই, একাধিক দোকানের দাম তুলনা এবং কম সময়ে কেনাকাটা থেকে ডেলিভারি পর্যন্ত সম্পূর্ণ সমাধান চায়।"
                : "A young, mobile-first population is replacing traditional middleman-dependent material sourcing with transparent, verifiable digital workflows."}
            </p>
          </div>

          <div className="stat-grid">
            <div className="p-5 rounded bg-canvas border border-hairline">
              <div className="text-3xl font-mono font-bold text-ink tabular-nums">
                66%
              </div>
              <div className="text-sm font-semibold text-ink mt-1">
                {locale === "bn" ? "নগর জনসংখ্যা" : "Urban population"}
              </div>
              <p className="text-xs text-secondary mt-2 leading-relaxed">
                {locale === "bn"
                  ? "UNFPA (2025) অনুযায়ী বাংলাদেশের প্রধান কর্মক্ষম জনগোষ্ঠী আবাসন ও নির্মাণের মূল ক্রেতা।"
                  : "Per UNFPA (2025), two-thirds of Bangladesh's population is in the active home-building and commercial working age bracket."}
              </p>
            </div>

            <div className="p-5 rounded bg-canvas border border-hairline">
              <div className="text-3xl font-mono font-bold text-accent tabular-nums">
                26 yrs
              </div>
              <div className="text-sm font-semibold text-ink mt-1">
                {locale === "bn" ? "তরুণ বাজার" : "Young market"}
              </div>
              <p className="text-xs text-secondary mt-2 leading-relaxed">
                {locale === "bn"
                  ? "মোট জনসংখ্যার প্রায় অর্ধেকই তরুণ, যারা সনাতন পদ্ধতি ছেড়ে ডিজিটাল প্ল্যাটফর্মে অভ্যস্ত হচ্ছে।"
                  : "Nearly half the population belongs to a digital-native generation shifting away from opaque traditional purchasing."}
              </p>
            </div>

            <div className="p-5 rounded bg-canvas border border-hairline">
              <div className="text-3xl font-mono font-bold text-ink tabular-nums">
                98.9%
              </div>
              <div className="text-sm font-semibold text-ink mt-1">
                {locale === "bn" ? "মোবাইল সংযোগ" : "Mobile connectivity"}
              </div>
              <p className="text-xs text-secondary mt-2 leading-relaxed">
                {locale === "bn"
                  ? "BBS (2025) এর তথ্য অনুযায়ী প্রায় প্রতিটি পরিবার মোবাইল ও ডিজিটাল যোগাযোগের আওতায়।"
                  : "Per BBS (2025), 98.9% of households have mobile access, making mobile-first digital purchasing practical across all districts."}
              </p>
            </div>

            <div className="p-5 rounded bg-canvas border border-hairline">
              <div className="text-3xl font-mono font-bold text-accent-teal tabular-nums">
                72.4%
              </div>
              <div className="text-sm font-semibold text-ink mt-1">
                {locale === "bn" ? "স্মার্টফোন পরিবার" : "Smartphone households"}
              </div>
              <p className="text-xs text-secondary mt-2 leading-relaxed">
                {locale === "bn"
                  ? "BBS (2025) অনুযায়ী ৭২.৪% পরিবারে স্মার্টফোন রয়েছে, যা ঘরে বসে ক্যাটালগ দেখা ও অর্ডারের মূল ভিত্তি।"
                  : "Per BBS (2025), 72.4% of households use smartphones, creating massive readiness for mobile catalogue browsing and RFQs."}
              </p>
            </div>
          </div>
      </section>

      <section className="home-catalogue reveal space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-ink">
              {locale === "bn" ? "বৈশিষ্ট্যযুক্ত পণ্য" : "Featured listings"}
            </h2>
          </div>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
          >
            <span>
              {locale === "bn" ? "সম্পূর্ণ মার্কেটপ্লেস" : "All listings"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="catalogue-grid">
          {featuredListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>

      {/* Verified Showrooms & Role Workspaces */}
      <section className="home-showrooms reveal space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-hairline">
            <div>
              <h2 className="text-2xl font-bold text-ink">
                {locale === "bn" ? "ভেরিফায়েড শোরুম" : "Verified showrooms"}
              </h2>
            </div>
            <Link
              href="/auth"
              className="btn-line text-xs"
            >
              {locale === "bn"
                ? "আপনার শোরুম যুক্ত করুন"
                : "Onboard Your Showroom"}
            </Link>
          </div>

          <div className="showroom-grid pt-6">
            {verifiedShowrooms.map((org) => (
              <div
                key={org.id}
                className="p-5 rounded bg-canvas border border-hairline flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200 text-xs font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{locale === "bn" ? "ভেরিফায়েড" : "Verified"}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-subtle">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{org.primaryDistrict}</span>
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-ink">
                    {locale === "bn" ? org.tradeNameBn : org.tradeNameEn}
                  </h3>
                  <p className="text-xs text-secondary leading-relaxed">
                    {locale === "bn" ? org.descriptionBn : org.descriptionEn}
                  </p>
                </div>

                <div className="pt-3 border-t border-hairline flex items-center justify-end text-xs">
                  <Link
                    href={`/marketplace?organizationId=${org.id}`}
                    className="font-semibold text-accent hover:underline"
                  >
                    {locale === "bn" ? "পণ্য দেখুন" : "View Catalogue"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
      </section>

      <section className="home-roadmap reveal">
        <div className="roadmap-grid">
          <div className="p-6 rounded-lg bg-surface border-2 border-accent space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded bg-accent text-white text-xs font-semibold">
                {locale === "bn" ? "চালু আছে" : "Available now"}
              </span>
              <Layers className="w-5 h-5 text-accent" />
            </div>
            <h3 className="text-lg font-bold text-ink pt-1">
              {locale === "bn" ? "মার্কেটপ্লেস, RFQ ও অর্ডার" : "Marketplace, quotes, and orders"}
            </h3>
            <p className="text-xs text-secondary leading-relaxed">
              {locale === "bn"
                ? "কাস্টমার, ভেরিফায়েড ডিলার/শোরুম, মাল্টি-ব্রাঞ্চ ক্যাটালগ, আইটেমভিত্তিক কোটেশন, অ্যাটমিক অর্ডার এবং ডেলিভারি সমন্বয় ও অ্যাডমিন মডারেশন।"
                : "Customer & Dealer workspaces, multi-branch inventory, formal RFQ & versioned quotations, atomic order creation, delivery coordination, and admin audit."}
            </p>
          </div>

          <div className="p-6 rounded-lg bg-surface border border-hairline space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded bg-muted border border-hairline text-ink text-xs font-mono font-semibold">
                {GUIDE_COPY.visualizer[locale]}
              </span>
              <Building2 className="w-5 h-5 text-accent-teal" />
            </div>
            <h3 className="text-lg font-bold text-ink pt-1">
              <Link href="/visualizer" className="text-accent hover:underline">{GUIDE_COPY.visualizer[locale]}</Link>
            </h3>
            <p className="text-xs text-secondary leading-relaxed">
              {GUIDE_COPY.visualizerIntro[locale]}
            </p>
          </div>

          <div className="p-6 rounded-lg bg-surface border border-hairline space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded bg-muted border border-hairline text-ink text-xs font-mono font-semibold">
                {GUIDE_COPY.services[locale]}
              </span>
              <Users className="w-5 h-5 text-secondary" />
            </div>
            <h3 className="text-lg font-bold text-ink pt-1">
              <Link href="/services" className="text-accent hover:underline">{GUIDE_COPY.services[locale]}</Link>
            </h3>
            <p className="text-xs text-secondary leading-relaxed">
              {GUIDE_COPY.servicesIntro[locale]}
            </p>
          </div>
        </div>
      </section>
      <section className="home-guides reveal space-y-3">
        <h2 className="text-xl font-bold text-ink">{GUIDE_COPY.title[locale]}</h2>
        <p className="max-w-prose text-secondary">{GUIDE_COPY.intro[locale]}</p>
        <Link href="/guides" className="inline-flex min-h-11 items-center gap-2 font-semibold text-accent underline">
          {GUIDE_COPY.read[locale]} <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </section>
      <div className="mobile-convert" ref={convertRef}>
        <Link href="/marketplace" className="btn-solid">
          {locale === "bn" ? "ক্যাটালগ খুঁজুন" : "Explore Catalogue"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
