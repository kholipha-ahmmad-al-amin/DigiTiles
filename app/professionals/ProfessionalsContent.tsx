"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { HardHat, MapPin, Search, ShieldCheck, UserCheck } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatBdt, SERVICE_COPY as copy } from "@/lib/i18n";
import { crewSpecialties, serviceDistricts } from "@/lib/service-directory";
import type { ConstructionCrew } from "@/lib/service-directory";
import type { ProfessionalProfile, ProfessionalTrade } from "@/lib/types";

const TRADE_LABELS: Record<ProfessionalTrade, { en: string; bn: string }> = {
  ENGINEER: { en: "Engineer", bn: "ইঞ্জিনিয়ার" },
  ARCHITECT: { en: "Architect", bn: "আর্কিটেক্ট" },
  CONTRACTOR: { en: "Contractor", bn: "ঠিকাদার" },
  INTERIOR_DESIGNER: { en: "Interior Designer", bn: "ইন্টেরিয়র ডিজাইনার" },
  SKILLED_WORKER: { en: "Skilled Worker", bn: "দক্ষ শ্রমিক" },
};

export function ProfessionalsContent({
  crews,
  professionals = [],
}: {
  crews: ConstructionCrew[];
  professionals?: ProfessionalProfile[];
}) {
  const { locale } = useApp();
  const [q, setQ] = useState("");
  const [district, setDistrict] = useState("ALL");
  const [specialty, setSpecialty] = useState("");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return crews.filter((crew) => {
      if (district !== "ALL" && !crew.districts.includes(district as ConstructionCrew["districts"][number])) return false;
      if (specialty && !crew.specialties.includes(specialty as ConstructionCrew["specialties"][number])) return false;
      if (!query) return true;
      const name = locale === "bn" ? crew.nameBn : crew.nameEn;
      return (
        name.toLowerCase().includes(query) ||
        crew.specialties.some((item) =>
          (copy.specialties[item][locale] as string).toLowerCase().includes(query)
        )
      );
    });
  }, [crews, q, district, specialty, locale]);

  return (
    <div className="market-stage">
      <div className="rounded-lg border border-hairline bg-surface p-6">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          {locale === "bn" ? "পেশাজীবী খুঁজুন" : "Find professionals"}
        </h1>
        <p className="mt-1 text-sm text-secondary">
          {locale === "bn"
            ? "ইঞ্জিনিয়ার, কন্ট্রাক্টর, টাইল মিস্ত্রি ও দক্ষ কর্মী।"
            : "Engineers, contractors, tile masons and skilled crews."}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden="true" />
            <input
              type="text"
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder={locale === "bn" ? "পেশা, দক্ষতা বা লোকেশন লিখুন" : "Search trade, skill, or location"}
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
            {serviceDistricts.map((d) => (
              <option key={d} value={d}>{copy.districts[d][locale]}</option>
            ))}
          </select>
          <select
            value={specialty}
            onChange={(event) => setSpecialty(event.target.value)}
            className="min-h-11 rounded border border-hairline bg-canvas px-3 text-sm text-ink"
            aria-label={locale === "bn" ? "দক্ষতা" : "Specialty"}
          >
            <option value="">{locale === "bn" ? "সকল দক্ষতা" : "All specialties"}</option>
            {crewSpecialties.map((item) => (
              <option key={item} value={item}>{copy.specialties[item][locale]}</option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-sm text-secondary" aria-live="polite">
        {locale === "bn" ? `ফলাফল: ${filtered.length}জন পেশাজীবী` : `Results: ${filtered.length} professionals`}
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-hairline bg-surface p-12 text-center">
          <UserCheck className="mx-auto h-8 w-8 text-subtle" aria-hidden="true" />
          <p className="mt-3 text-sm text-secondary">
            {locale === "bn" ? "কোনো পেশাজীবী পাওয়া যায়নি।" : "No professionals found."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((crew) => (
            <article key={crew.id} className="flex flex-col justify-between gap-4 rounded-lg border border-hairline bg-surface p-5">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locale === "bn" ? "যাচাইকৃত প্রোফাইল" : "Verified profile"}</span>
                </span>
                <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                  <HardHat className="h-4 w-4 text-accent" aria-hidden="true" />
                  {locale === "bn" ? crew.nameBn : crew.nameEn}
                </h2>
                <p className="text-xs font-medium text-secondary">
                  {crew.specialties.map((item) => copy.specialties[item][locale]).join(" • ")}
                </p>
                <p className="inline-flex items-center gap-1 font-mono text-xs text-subtle">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {locale === "bn" ? "কাজের এলাকা:" : "Area:"}{" "}
                    {crew.districts.map((d) => copy.districts[d][locale]).join(", ")}
                  </span>
                </p>
              </div>
              <div className="flex items-end justify-between border-t border-hairline pt-3">
                <div>
                  <div className="text-[11px] text-subtle">
                    {locale === "bn" ? "রেট" : "Rate"}
                  </div>
                  <div className="text-sm font-bold font-mono tabular-nums text-ink">
                    {formatBdt(crew.rateBdt, locale)}{" "}
                    <span className="text-xs font-normal text-secondary">
                      {copy[crew.rateUnit === "DAY" ? "day" : "sqft"][locale]}
                    </span>
                  </div>
                  <div className="text-[11px] text-subtle">
                    {copy.projects[locale]}: {crew.completedProjects.toLocaleString(locale === "bn" ? "bn-BD" : "en-BD")}
                  </div>
                </div>
                <a href="/services" className="btn-line px-3 text-xs">
                  <span>{locale === "bn" ? "বিস্তারিত" : "Details"}</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {professionals.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <h2 className="text-lg font-bold text-ink flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-accent-teal" aria-hidden="true" />
              {locale === "bn" ? "যাচাইকৃত পেশাজীবী" : "Verified professionals"}
            </h2>
            <span className="text-xs font-mono text-subtle">
              {professionals.length}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {professionals.map((prof) => (
              <article key={prof.id} className="flex flex-col justify-between gap-4 rounded-lg border border-hairline bg-surface p-5">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{locale === "bn" ? "যাচাইকৃত প্রোফাইল" : "Verified profile"}</span>
                  </span>
                  <h3 className="text-base font-bold text-ink">
                    {locale === "bn" ? prof.titleBn || prof.titleEn : prof.titleEn}
                  </h3>
                  <p className="text-xs font-medium text-accent">
                    {TRADE_LABELS[prof.trade]?.[locale] ?? prof.trade}
                    {prof.yearsExperience > 0 &&
                      ` • ${prof.yearsExperience} ${locale === "bn" ? "বছর" : "yrs"}`}
                  </p>
                  {(locale === "bn" ? prof.bioBn : prof.bioEn) && (
                    <p className="text-xs text-secondary line-clamp-3">
                      {locale === "bn" ? prof.bioBn : prof.bioEn}
                    </p>
                  )}
                  <p className="inline-flex items-center gap-1 font-mono text-xs text-subtle">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{prof.districts.join(", ") || "-"}</span>
                  </p>
                </div>
                <div className="flex items-end justify-between border-t border-hairline pt-3">
                  <div>
                    {prof.rateBdt ? (
                      <>
                        <div className="text-[11px] text-subtle">
                          {locale === "bn" ? "রেট" : "Rate"}
                        </div>
                        <div className="text-sm font-bold font-mono tabular-nums text-ink">
                          {formatBdt(prof.rateBdt, locale)}{" "}
                          <span className="text-xs font-normal text-secondary">
                            {prof.rateUnit === "SQFT"
                              ? copy.sqft[locale]
                              : prof.rateUnit === "PROJECT"
                                ? (locale === "bn" ? "প্রকল্প" : "project")
                                : copy.day[locale]}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="text-xs text-subtle">
                        {locale === "bn" ? "মূল্য শেয়ার অন রিকোয়েস্ট" : "Rate on request"}
                      </div>
                    )}
                  </div>
                  <Link href="/auth" className="btn-line px-3 text-xs">
                    <span>{locale === "bn" ? "যোগাযোগ" : "Contact"}</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
